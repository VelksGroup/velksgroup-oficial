import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const projectId = 'prj_c1QeBTHJfH7eDU5TA9H5OjEXpjic';
const projectName = 'velksgroup-rebranding-preview';
const project = JSON.parse(await readFile('.vercel/project.json', 'utf8'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
if (git('branch', '--show-current').trim() !== 'codex/velks-f1-preview' ||
    project.projectId !== projectId || project.projectName !== projectName || !project.orgId) {
  throw new Error('Unexpected worktree or linked Preview project');
}

await mkdir('.npm-cache', { recursive: true });
const folder = await mkdtemp(path.resolve('.npm-cache/f1-c01-upload-'));
const files = [...git('ls-files', '-z').split('\0').filter(Boolean), 'docs/VELKS_F2_LANDING_MATRIX.md'];
for (const file of files) {
  if (/^(?:\.vercel|\.codex-assets|\.npm-cache|dist(?:-international|-production)?|public\/rebranding\/refs)(?:\/|$)/.test(file)
    || /(^|\/)\.env(?:\.|$)/.test(file)) continue;
  const output = path.join(folder, file);
  await mkdir(path.dirname(output), { recursive: true });
  await copyFile(file, output);
}

const config = JSON.parse(await readFile('vercel.json', 'utf8'));
if (config.proxy.entrypoint !== 'proxy.ts') throw new Error('Unexpected configured proxy entrypoint');
// Keep entrypoint names so the Vercel builders discover the same routes.
async function bundleEntrypoint(entrypoint) {
  const outfile = path.join(folder, entrypoint);
  const result = await build({
    entryPoints: [entrypoint],
    outfile,
    bundle: true,
    platform: 'node',
    target: 'node24',
    format: 'esm',
    metafile: true,
    legalComments: 'none',
  });
  if (Object.values(result.metafile.outputs).some(output => output.imports.some(dependency => !dependency.path.startsWith('node:')))) {
    throw new Error('Unbundled dependency in ' + entrypoint);
  }
  return outfile;
}
const bundlePath = await bundleEntrypoint(config.proxy.entrypoint);
const editorialPath = await bundleEntrypoint('api/editorial.ts');
const entries = (await readdir(folder)).filter(file => /^(proxy|middleware)\.(js|ts)$/.test(file));
if (entries.join(',') !== 'proxy.ts') throw new Error('Expected exactly one middleware entrypoint');
await copyFile('.npm-cache/insights-shells-preview.json',path.join(folder,'server/editorial/shells-preview.json'));
await mkdir(path.join(folder, '.vercel'));
await writeFile(path.join(folder, '.vercel/project.json'),
  JSON.stringify({ projectId, projectName, orgId: project.orgId }));

const { default: proxy } = await import(pathToFileURL(bundlePath));
const headers = { Cookie: 'velks-lab-locale=fr', 'x-vercel-ip-country': 'PT' };
const request = new Request('https://example.test/rebranding-preview?utm_source=qa', { headers });
const response = proxy(request);
if (response.status !== 307 || response.headers.get('location') !== '/rebranding-preview/fr/?utm_source=qa' ||
    response.headers.get('cache-control') !== 'private, no-store' ||
    proxy(new Request(request, { headers: { 'User-Agent': 'Googlebot' } })).headers.get('x-middleware-next') !== '1') {
  throw new Error('Packaged proxy validation failed');
}
const commonJSLoader = createRequire(import.meta.url);
if (commonJSLoader(bundlePath).default(request).status !== 307) {
  throw new Error('Packaged proxy failed to load through Node require');
}
const { default: editorial } = await import(pathToFileURL(editorialPath));
if (typeof editorial !== 'function' || typeof commonJSLoader(editorialPath).default !== 'function') {
  throw new Error('Packaged editorial function failed to load on Node');
}
console.log(folder);

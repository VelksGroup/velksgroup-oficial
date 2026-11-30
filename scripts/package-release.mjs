import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { copyFile, cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const out = resolve('dist-international');
const sitemap = await readFile(join(out,'sitemap.xml'),'utf8');
if (!sitemap.includes('<loc>https://velksgroup.com/en/faq/</loc>') || sitemap.includes('/rebranding-preview')) {
  throw new Error('Build the international release artefact first.');
}
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim();
const localAudit = process.argv.includes('--local-audit');
const commitOption = process.argv.indexOf('--release-commit');
const head = git('rev-parse','HEAD');
const revision = commitOption < 0 ? head : process.argv[commitOption + 1];
if (!revision || !/^[a-f0-9]{40}$/.test(revision) ||
    git('rev-parse',revision+'^{tree}') !== git('rev-parse',head+'^{tree}')) {
  throw new Error('The release commit must identify the tree used for the local build.');
}
const origin = git('remote','get-url','origin');
if (!/^(https:\/\/github\.com\/|git@github\.com:)velksgroup\/velksgroup-oficial(?:\.git)?$/i.test(origin)) {
  throw new Error('Unexpected official repository.');
}
if (!localAudit && git('status','--porcelain','--untracked-files=normal').split('\n').some(line=>line && !['?? public/rebranding/refs/','?? docs/VELKS_F4_B_AUDIT.md'].includes(line))) {
  throw new Error('Commit the tested candidate before creating a release hand-off.');
}

await mkdir('.npm-cache',{recursive:true});
const folder = await mkdtemp(resolve('.npm-cache/f4-release-'));
const site = join(folder,'site');
await cp(out,site,{recursive:true});
await copyFile('.npm-cache/insights-shells-release.json',join(folder,'insights-shells.json'));
for (const locale of ['pt','en','fr','es']) {
  // The read-only function handles the index and its search, category and pagination parameters.
  await rm(join(site,locale,'blog','index.html'));
}
for (const [entry,outfile] of [['release/proxy.ts','proxy.ts'],['release/insights.ts','api/insights.js'],['api/zaask-widget.ts','api/zaask-widget.js']]) {
  await build({entryPoints:[entry],outfile:join(folder,outfile),bundle:true,platform:'node',target:'node24',format:'esm',legalComments:'none'});
}
const config = JSON.parse(await readFile('vercel.json','utf8'));
const allowedPaths = [...sitemap.matchAll(/<loc>https:\/\/velksgroup\.com(\/[^<]*)<\/loc>/g)].map(([,path])=>path);
const rewrites = allowedPaths.map(path => ({
  source:path.slice(0,-1)+'{/}?',
  destination:/^\/(pt|en|fr|es)\/blog\/$/.test(path)
    ? '/api/insights?_locale='+path.split('/')[1] : path+'index.html',
}));
const release = {
  framework:null, outputDirectory:'site',
  installCommand:'', buildCommand:'',
  headers:config.headers.map(group=>({...group,headers:group.headers.filter(h=>h.key!=='X-Robots-Tag')})),
  rewrites, proxy:{entrypoint:'proxy.ts',matcher:['/']},
  functions:{'api/insights.js':{includeFiles:'insights-shells.json'}},
};
await writeFile(join(folder,'package.json'),JSON.stringify({name:'velks-release-artifact',private:true,type:'module',engines:{node:'24.x'}},null,2)+'\n');
await writeFile(join(folder,'vercel.json'),JSON.stringify(release,null,2)+'\n');
if (!localAudit) await writeFile(join(folder,'RELEASE_COMMIT'),revision+'\n');
console.log(folder);

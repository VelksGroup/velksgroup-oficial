import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defaultLocale, locales, previewBase, productionOrigin } from '../src/rebranding/international';
import { headFor } from '../src/rebranding/routeMetadata';
import { faqStructuredData } from '../src/rebranding/faqSchema';
import { articlePath, localizedPath, legacyPath, prerenderRouteKey, routesFor, type Route } from '../src/rebranding/routes';

import { seededState } from '../server/editorial/seed';
import { renderInsights, sitemapDocument } from '../server/editorial/render';
import { documentFor, type Shells } from '../server/editorial/document';

const templatePath = previewBase.slice(1) + '/index.html';

export function internationalBuild(root: string, release: boolean, previewConversion: boolean): Plugin {
  return {
    name: 'velks-international-html',
    apply: 'build',
    enforce: 'post',
    async writeBundle({ dir }, bundle) {
      if (!dir) throw new Error('The international pages require a build output directory.');
      const templateFile = path.join(dir, templatePath);
      const template = await readFile(templateFile, 'utf8');
      const modules = { home: 'HomePage', faq:'FaqPage', about:'AboutPage', blog:'EditorialPage', studio: 'CustomStudio', academyPrivacy: 'AcademyPrivacy', 'service:receptionist': 'ReceptionistPage', 'service:stock': 'StockPage', 'service:management': 'ManagementPage', 'service:visualizer': 'VisualizerPage', 'service:custom': 'CustomApplicationPage', 'service:menus': 'MenusPage', 'service:web': 'WebsitesPage', 'service:ecommerce':'ServiceFamilyPages', 'service:web3d':'ServiceFamilyPages', 'service:profile':'ServiceFamilyPages', 'service:paid':'AcquisitionPages', 'service:social':'AcquisitionPages', 'service:brand':'AcquisitionPages' };
      const stylesAndPreloads = (id: Route['id']) => {
        const components = id === 'home' || id === 'blog' || id === 'faq' || id === 'about' || id.startsWith('service:') ? [modules[id], 'VelksSignature'] : [modules[id]];
        const roots = Object.values(bundle).flatMap(chunk => {
          const file = chunk.type === 'chunk' ? chunk.facadeModuleId?.replaceAll('\\', '/').split('/').at(-1) : null;
          return file && components.some(component => file === component + '.tsx') ? [chunk.fileName] : [];
        });
        const css = new Set<string>();
        const visited = new Set<string>();
        function collect(file: string) {
          if (visited.has(file)) return;
          visited.add(file);
          const chunk = bundle[file];
          if (!chunk || chunk.type !== 'chunk') return;
          chunk.imports.forEach(collect);
          chunk.viteMetadata?.importedCss.forEach(name => css.add(name));
        }
        roots.forEach(collect);
        return [
          ...Array.from(css, file => '<link rel="stylesheet" href="/' + file + '">'),
          ...roots.map(file => '<link rel="modulepreload" href="/' + file + '">'),
        ].join('\n    ');
      };
      const temp = await mkdtemp(path.join(tmpdir(), 'velks-prerender-'));
      try {
        const renderer = path.join(temp, 'pages.cjs');
        await build({
          absWorkingDir: root,
          entryPoints: ['scripts/prerender-pages.tsx'],
          outfile: renderer,
          platform: 'node',
          target: 'node24',
          bundle: true,
          jsx: 'automatic',
          define: {
            'process.env.NODE_ENV': '"production"',
            __VELKS_OPERATIONAL__: 'false',
            __VELKS_PREVIEW_CONVERSION__: JSON.stringify(previewConversion),
          },
          loader: { '.css': 'empty' },
          plugins: [{
            name: 'skip-client-styles',
            setup(build) {
              build.onResolve({ filter: /\.css\?inline$/ }, args => ({ path: args.path, namespace: 'client-style' }));
              build.onLoad({ filter: /.*/, namespace: 'client-style' }, () => ({ contents: 'export default "";' }));
            },
          }],
        });
        const { renderPage } = createRequire(import.meta.url)(renderer) as { renderPage: (route: Route) => string };
        const generated = routesFor(release).filter(route=>route.id!=='blog');
        const entry = { id: 'home', locale: defaultLocale, release } as const;
        const host=process.env.VERCEL_URL;
        const origin=release ? productionOrigin : host && /^velksgroup-rebranding-preview-[a-z0-9-]+\.vercel\.app$/.test(host)
          ? 'https://'+host : 'http://localhost:4173';
        async function writePage(filename: string, route: Route) {
          const document = template
            .replace('<html lang="en">', '<html lang="' + route.locale + '">')
            .replace('<!--velks-head-->', () => headFor(route,origin,route.id==='faq' ? faqStructuredData(route.locale,release,origin) : undefined) + '\n    ' + stylesAndPreloads(route.id))
            .replace('<div id="lab-root"></div>', () => '<div id="lab-root" data-prerender-route="' + prerenderRouteKey(route) + '">' + renderPage(route) + '</div>');
          await mkdir(path.dirname(filename), { recursive: true });
          await writeFile(filename, document);
        }
        await Promise.all(generated.map(route => writePage(path.join(dir, route.path.slice(1), 'index.html'), route)));

        const scripts = [...template.matchAll(/<script\b[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g)];
        if (scripts.length!==1) throw new Error('Expected one lab browser entry');
        const keepBase = template
          .replace(scripts[0][0],'<script type="module" src="/insights/boot.js"></script>')
          .replace(/<link\b[^>]*rel="(?:modulepreload|stylesheet)"[^>]*href="\/assets\/[^"]+"[^>]*>/g,'')
          .replace(/<meta\b[^>]*name="robots"[^>]*>/g,'');
        const blogStyles = stylesAndPreloads('blog');
        const css = new Set([...template.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+)"[^>]*>/g),
          ...blogStyles.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+)"[^>]*>/g)].map(match=>match[1]));
        if (!css.size) throw new Error('Expected shared lab styles for Insights');
        await mkdir(path.join(dir,'insights'),{recursive:true});
        await writeFile(path.join(dir,'insights','boot.js'),'import '+JSON.stringify(scripts[0][1])+';\n');
        await writeFile(path.join(dir,'insights','base.css'),[...css].map(href=>'@import url('+JSON.stringify(href)+');').join('\n')+'\n');
        const shells = Object.fromEntries(locales.map(locale=>{
          const route = {id:'blog',locale,release} as const;
          return [locale,keepBase.replace('<html lang="en">','<html lang="'+locale+'">')
            .replace('<!--velks-head-->','<!--insights-head-->\n<link rel="stylesheet" href="/insights/base.css"><link rel="stylesheet" href="/insights/ui.css">')
            .replace('<div id="lab-root"></div>',()=>'<div id="lab-root" data-prerender-route="'+prerenderRouteKey(route)+'">'+renderPage(route)+'</div>')];
        })) as Shells;
        if (Object.values(shells).some(shell=>!shell.includes('<!--insights-body-->') || !shell.includes('<!--insights-head-->'))) {
          throw new Error('Insights layout slots missing');
        }
        await mkdir(path.join(root,'.npm-cache'),{recursive:true});
        await writeFile(path.join(root,'.npm-cache','insights-shells-'+(release?'release':'preview')+'.json'),JSON.stringify(shells));
        const state = seededState();
        // The international build is a local-only release candidate.
        state.policy.releaseEnabled = release;
        const editorialRoutes:Route[] = [
          ...locales.map(locale=>({id:'blog' as const,locale,release})),
          ...state.articles.map(article=>({id:'blog' as const,locale:article.locale,articleSlug:article.slug,release})),
        ];
        // On Vercel the function owns article URLs, including removals after publication.
        if (!process.env.VERCEL) await Promise.all(editorialRoutes.map(async route=>{
          const page = renderInsights(state,route,new URLSearchParams(),origin);
          const url = route.articleSlug ? articlePath(route.locale,route.articleSlug,release)! : localizedPath('blog',route.locale,release)!;
          const filename = path.join(dir,url.slice(1),'index.html');
          await mkdir(path.dirname(filename),{recursive:true});
          await writeFile(filename,documentFor(shells,route,page));
        }));
        await writePage(release ? path.join(dir, 'index.html') : templateFile, entry);
        if (release) {
          await rm(templateFile);
          await writeFile(path.join(dir,'404.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Page unavailable | VELKS Group</title></head><body><main><h1>Page unavailable</h1><nav aria-label="VELKS Group"><a href="/pt/" lang="pt-PT">Português</a> · <a href="/en/">English</a> · <a href="/fr/" lang="fr">Français</a> · <a href="/es/" lang="es">Español</a></nav></main></body></html>\n');
          await writeFile(path.join(dir, 'llms.txt'), await readFile(path.join(root,'release','llms.txt')));
          await writeFile(path.join(dir, 'sitemap.xml'), sitemapDocument(state));
          await writeFile(path.join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + productionOrigin + '/sitemap.xml\n');
        } else {
          for (const id of ['studio', 'academyPrivacy'] as const) {
            await writePage(path.join(dir, legacyPath(id).slice(1), 'index.html'), { id, locale: 'pt-PT', release });
          }
        }
      } finally {
        await rm(temp, { recursive: true, force: true });
      }
    },
  };
}

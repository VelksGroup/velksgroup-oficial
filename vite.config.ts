import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import { internationalBuild } from './scripts/internationalBuild';
import { previewBase } from './src/rebranding/international';
import { localeRedirect } from './src/rebranding/localeRedirect';
import { resolveRoute } from './src/rebranding/routes';
import { headFor } from './src/rebranding/routeMetadata';
import { themeBootstrap } from './src/rebranding/theme';
import { zaaskWidgetPath } from './src/rebranding/zaaskWidget';
import zaaskWidget from './api/zaask-widget';
import { createEditorialHandler, isEditorialPath } from './server/editorial/handler';
import { localStore, previewSeedStore } from './server/editorial/store';
import type { Shells } from './server/editorial/document';

const previewHeaders = { 'X-Robots-Tag': 'noindex, nofollow' };
const previewRobots = 'User-agent: *\nDisallow: /\n';
const productionCrawlPath = /^\/(?:sitemap\.xml|google[0-9a-f]+\.html)$/i;

const localReferencePath = /^\/(?:rebranding\/refs|\.codex-assets)(?:\/|$)/i;

function labRoutes(development: boolean, release: boolean): Connect.NextHandleFunction {
  return (request, response, next) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const { pathname } = url;
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    const redirect = localeRedirect(new Request(url, { method: request.method, headers }),release);
    if (redirect) {
      response.writeHead(redirect.status, Object.fromEntries(redirect.headers)).end();
      return;
    }
    if (!release) {
      if (productionCrawlPath.test(pathname) || localReferencePath.test(pathname) || (pathname === '/orion/api' || pathname.startsWith('/orion/api/'))) {
        response.writeHead(404, previewHeaders).end();
        return;
      }
      if (pathname === '/robots.txt') {
        response.writeHead(200, { ...previewHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
        response.end(previewRobots);
        return;
      }
    }
    const route = resolveRoute(pathname, release);
    if (route) {
      const folder = pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
      request.url = (development ? previewBase : folder) + '/index.html' + url.search;
    } else if (pathname === previewBase || pathname.startsWith(previewBase + '/')) {
      response.writeHead(404, previewHeaders).end('Not found');
      return;
    }
    next();
  };
}

function editorialPreview(root:string,release:boolean):Connect.NextHandleFunction {
  let handler:ReturnType<typeof createEditorialHandler>|undefined;
  return (request,response,next)=>{
    const pathname = new URL(request.url ?? '/','http://localhost').pathname;
    if (!isEditorialPath(pathname,release)) { next(); return; }
    try {
      if (!handler) {
        const local = process.env.VELKS_EDITORIAL_LOCAL_EMAIL && (process.env.VELKS_EDITORIAL_LOCAL_PASSWORD?.length ?? 0)>=16
          ? {email:process.env.VELKS_EDITORIAL_LOCAL_EMAIL,password:process.env.VELKS_EDITORIAL_LOCAL_PASSWORD!} : undefined;
        const label = process.env.VELKS_EDITORIAL_LOCAL_DATABASE ?? 'editorial-local';
        if (!/^[a-z0-9-]{1,48}$/.test(label)) throw new Error('Invalid local database name');
        const port = request.socket.localPort;
        const origin = 'http://127.0.0.1:'+port;
        const shells = JSON.parse(readFileSync(path.join(root,'.npm-cache','insights-shells-'+(release?'release':'preview')+'.json'),'utf8')) as Shells;
        const seed = release ? {...previewSeedStore,read:async()=>{
          const state=await previewSeedStore.read();
          state.policy.releaseEnabled=true;
          return state;
        }} : previewSeedStore;
        handler=createEditorialHandler({shells,origin,release,local,store:local?localStore(path.join(root,'.npm-cache',label+'.sqlite')):seed});
      }
      if (process.env.VELKS_EDITORIAL_LOCAL_EMAIL && !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) {
        response.writeHead(403,previewHeaders).end('Local test only');
        return;
      }
      void handler(request,response);
    } catch {
      response.writeHead(503,previewHeaders).end('Build the appropriate Insights candidate first');
    }
  };
}

function isolatePreview(release: boolean): Plugin {
  return {
    name: 'velks-preview-isolation',
    configureServer(server) {
      server.middlewares.use(zaaskWidgetPath, zaaskWidget);
      server.middlewares.use(labRoutes(true, release));
    },
    configurePreviewServer(server) {
      server.middlewares.use(zaaskWidgetPath, zaaskWidget);
      server.middlewares.use(editorialPreview(server.config.root,release));
      server.middlewares.use(labRoutes(false, release));
    },
    transformIndexHtml(html, context) {
      if (context.filename.replaceAll('\\\\', '/').endsWith(previewBase + '/index.html')) {
        const route = context.server && resolveRoute((context.originalUrl ?? context.path).split('?')[0], release);
        return html
          .replace('/*velks-theme-bootstrap*/', () => themeBootstrap)
          .replace('<!--velks-robots-->', release ? '' : '<meta name="robots" content="noindex, nofollow" />')
          .replace('<!--velks-head-->', route ? headFor(route) : '<!--velks-head-->');
      }
      return html
        .replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex, nofollow" />')
        .replace('<link rel="canonical" href="https://velksgroup.com" />', '<meta name="format-detection" content="telephone=no, email=no" />');
    },
    generateBundle() {
      // Copy the existing visual assets without publishing production crawl files.
      const publicDir = path.resolve(__dirname, 'public');
      for (const entry of readdirSync(publicDir, { recursive: true, withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const assetPath = path.join(entry.parentPath, entry.name);
        const fileName = path.relative(publicDir, assetPath).split(path.sep).join('/');
        if ((productionCrawlPath.test('/' + fileName) && !(release && /^google[0-9a-f]+\.html$/i.test(fileName))) || (release && (fileName === 'llms.txt' || /^insights\/editor\.(?:css|js)$/.test(fileName))) || localReferencePath.test('/' + fileName) || fileName === 'robots.txt' || /(^|\/)\.env(?:\.|$)/.test(fileName)) continue;
        this.emitFile({ type: 'asset', fileName, source: readFileSync(assetPath) });
      }
      if (!release) this.emitFile({ type: 'asset', fileName: 'robots.txt', source: previewRobots });
    },
  };
}

function academyWhatsAppPhone(operational: boolean) {
  if (!operational || process.env.ACADEMY_LEAD_MODE !== 'whatsapp'
    || process.env.ACADEMY_WHATSAPP_AUTHORIZED !== 'true') return null;

  const target = process.env.ACADEMY_WHATSAPP_DESTINATION?.trim();
  if (!target) return null;
  if (/^\+?[1-9]\d{6,14}$/.test(target)) return target.replace(/^\+/, '');

  try {
    const url = new URL(target);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
    const phone = url.hostname === 'wa.me' ? url.pathname.replace(/^\//, '')
      : url.hostname === 'api.whatsapp.com' && url.pathname === '/send' ? url.searchParams.get('phone') : null;
    return phone && /^[1-9]\d{6,14}$/.test(phone) ? phone : null;
  } catch {
    return null;
  }
}

export default defineConfig(({ mode }) => {
  const operational = mode === 'velks-production'
    && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production');

  const release = mode === 'velks-international-rc';
  if (release && process.env.VERCEL) throw new Error('The international release candidate is local only.');
  const previewConversion = mode === 'velks-preview' || release;
  const legal = loadEnv('velks-legal', __dirname, 'VELKS_LEGAL_');
  const legalAddress = legal.VELKS_LEGAL_ADDRESS?.trim() ?? '';
  const legalTaxId = legal.VELKS_LEGAL_TAX_ID?.trim() ?? '';
  if (release && (!legalAddress || !/^\d{9}$/.test(legalTaxId))) {
    throw new Error('The international release requires the confirmed professional address and tax number.');
  }
  return {
    plugins: [react(), tailwindcss(), ...(operational ? [] : [isolatePreview(release), internationalBuild(__dirname, release, previewConversion)])],
    appType: operational ? 'spa' : 'mpa',
    define: {
      __VELKS_PREVIEW_CONVERSION__: JSON.stringify(previewConversion),
      __VELKS_OPERATIONAL__: JSON.stringify(operational),
      __VELKS_LEGAL_ADDRESS__: JSON.stringify(legalAddress),
      __VELKS_LEGAL_TAX_ID__: JSON.stringify(legalTaxId),
      __VELKS_ACADEMY_WHATSAPP_PHONE__: JSON.stringify(academyWhatsAppPhone(operational)),
    },
    envDir: operational ? undefined : false,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      headers: operational || release ? undefined : previewHeaders,
      proxy: operational ? {
        '/orion/api': {
          target: 'https://orion-capture-widget.vercel.app',
          changeOrigin: true,
          rewrite: (requestPath) => requestPath.replace(/^\/orion\/api/, '/api'),
        },
      } : undefined,
    },
    preview: {
      headers: operational || release ? undefined : previewHeaders,
    },
    build: {
      outDir: operational ? 'dist-production' : release ? 'dist-international' : 'dist',
      copyPublicDir: operational,
      rollupOptions: {
        input: operational ? undefined : {
          ...(!release && { home: path.resolve(__dirname, 'index.html') }),
          rebranding: path.resolve(__dirname, 'rebranding-preview/index.html'),
        },
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            three: ['three'],
            motion: ['motion/react'],
            gsap: ['gsap'],
          },
        },
      },
    },
  };
});

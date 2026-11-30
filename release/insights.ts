import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { productionOrigin } from '../src/rebranding/international.ts';
import { resolveRoute } from '../src/rebranding/routes.ts';
import { seededState } from '../server/editorial/seed.ts';
import { documentFor, type Shells } from '../server/editorial/document.ts';
import { renderInsights } from '../server/editorial/render.ts';

const state = seededState();
state.policy.releaseEnabled = true;
let shells: Shells | undefined;

export default function insights(request:IncomingMessage,response:ServerResponse) {
  const method = request.method ?? 'GET';
  const url = new URL(request.url ?? '/',productionOrigin);
  const locale = url.searchParams.get('_locale') ?? '';
  const route = resolveRoute('/'+locale+'/blog/',true);
  if (!route || route.id!=='blog' || !/^(pt|en|fr|es)$/.test(locale) || !['GET','HEAD'].includes(method)) {
    response.writeHead(404,{'X-Robots-Tag':'noindex, nofollow'}).end();
    return;
  }
  try {
    shells ??= JSON.parse(readFileSync(join(process.cwd(),'insights-shells.json'),'utf8')) as Shells;
    const page = renderInsights(state,route,url.searchParams,productionOrigin);
    const indexable = page.status===200 && !url.searchParams.get('q')?.trim() && !url.searchParams.get('category');
    response.writeHead(page.status,{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':indexable ? 'public, max-age=0, s-maxage=60' : 'private, no-store',
      ...(!indexable && {'X-Robots-Tag':'noindex, nofollow'}),
    }).end(method==='HEAD' ? '' : documentFor(shells,route,page));
  } catch {
    response.writeHead(503,{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'private, no-store'}).end();
  }
}

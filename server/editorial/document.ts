import { articlePath, localizedPath, prerenderRouteKey, type Route } from '../../src/rebranding/routes.ts';
import { locales, type Locale } from '../../src/rebranding/international.ts';
import { escape, type InsightResponse } from './render.ts';

export type Shells = Record<Locale,string>;
export function documentFor(shells:Shells, route:Route, page:InsightResponse) {
  let html = shells[route.locale]
    .replace('<!--insights-head-->',()=>page.head)
    .replace('<!--insights-body-->',()=>page.html);
  if (route.articleSlug) {
    html = html.replace('data-prerender-route="'+prerenderRouteKey({...route,articleSlug:undefined})+'"',
      'data-prerender-route="'+prerenderRouteKey(route)+'"');
    for (const locale of locales) {
      const index = localizedPath('blog',locale,route.release)!;
      const slug = page.alternatives[locale];
      const href = slug && articlePath(locale,slug,route.release);
      if (href) html = html.replace('lang="'+locale+'" hrefLang="'+locale+'" href="'+index+'"',
        'lang="'+locale+'" hrefLang="'+locale+'" href="'+escape(href)+'"');
    }
  }
  return html;
}

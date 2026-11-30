import { editorialCopy, newEditorialCTA } from '../../src/rebranding/editorialCopy.ts';
import { defaultLocale, formatLocale, localeInfo, locales, productionOrigin, type Locale } from '../../src/rebranding/international.ts';
import { alternatesFor, articlePath, canonicalFor, catalogueDestination, localizedPath, routesFor, type Route } from '../../src/rebranding/routes.ts';
import { getShowroom } from '../../src/rebranding/showroomContent.ts';
import { institutionalImage, institutionalImageAlt } from '../../src/rebranding/shareIdentity.ts';
import { categories, safeHttps, visibleArticles, words, type EditorialState } from './model.ts';

export const escape = (value:string|number) => String(value).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]!);
const json = (value:unknown) => JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
const ogLocales:Record<Locale,string> = {'pt-PT':'pt_PT',en:'en_GB',fr:'fr_FR',es:'es_ES'};
type PublicArticle = ReturnType<typeof visibleArticles>[number];
export type InsightResponse = {status:number; html:string; head:string; alternatives:Partial<Record<Locale,string>>};

function inline(value:string, route:Route) {
  let result = '', cursor = 0;
  for (const match of value.matchAll(/\[([^\]\n]{1,160})\]\(([^)\s]{1,700})\)|\*\*([^*\n]{1,220})\*\*/g)) {
    result += escape(value.slice(cursor,match.index));
    if (match[3]) result += '<strong>'+escape(match[3])+'</strong>';
    else {
      const [,label,destination] = match;
      const id = destination.startsWith('service:') ? destination.slice(8) : '';
      const page = destination==='page:faq' ? 'faq' : destination==='page:blog' ? 'blog' : undefined;
      const svc = getShowroom(route.locale).services.find(item=>item.id===id);
      const link = svc ? catalogueDestination(svc.id,route.locale,route.release)?.href
        : /^home:(?:produtos|contacto|solucoes)$/.test(destination)
          ? localizedPath('home',route.locale,route.release)+'#'+destination.slice(5) : page ? localizedPath(page,route.locale,route.release) : safeHttps(destination);
      result += link ? '<a href="'+escape(link)+'">'+escape(label)+'</a>' : escape(label);
    }
    cursor = match.index + match[0].length;
  }
  return result + escape(value.slice(cursor));
}

export function markdown(body:string, route:Route) {
  return body.trim().split(/\r?\n\s*\r?\n/).map(block=>{
    const head = /^(##|###) ([^\n]+)$/.exec(block);
    if (head) return '<h'+head[1].length+'>'+inline(head[2],route)+'</h'+head[1].length+'>';
    const lines = block.split(/\r?\n/);
    if (lines.every(line=>line.startsWith('- '))) return '<ul>'+lines.map(line=>'<li>'+inline(line.slice(2),route)+'</li>').join('')+'</ul>';
    return '<p>'+inline(lines.join(' '),route)+'</p>';
  }).join('');
}

function cover(article:PublicArticle, eager=false) {
  const {src,small,alt} = article.cover;
  return '<img width="1600" height="900" src="'+escape(src)+'"'
    +(small ? ' srcset="'+escape(small)+' 640w, '+escape(src)+' 1600w" sizes="(max-width: 700px) 92vw, 1050px"' : '')
    +' alt="'+escape(alt)+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async">';
}
const reading = (article:PublicArticle) => Math.max(1,Math.ceil(words(article.body)/220));
const date = (value:string, locale:Locale) => new Intl.DateTimeFormat(formatLocale(locale),{dateStyle:'medium',timeZone:'Europe/Lisbon'}).format(new Date(value));
const author = 'VELKS Group';

function details(article:PublicArticle) {
  const {locale,publishedAt} = article;
  return '<p class="insights-meta"><span>'+escape(editorialCopy[locale].categories[article.category])+'</span><time datetime="'+escape(publishedAt)+'">'
    +escape(date(publishedAt,locale))+'</time><span>'+reading(article)+' '+editorialCopy[locale].reading+'</span></p>';
}

function card(article:PublicArticle, release:boolean, featured=false) {
  return '<a class="insights-card'+(featured?' insights-feature':'')+'" href="'+articlePath(article.locale,article.slug,release)+'">'
    +'<div class="insights-card-art">'+cover(article,featured)+'</div><div class="insights-card-text">'+details(article)
    +'<h3>'+escape(article.title)+'</h3><p>'+escape(article.excerpt)+'</p></div></a>';
}

function normalise(value:string) {
  return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
}
export function listParameters(search:URLSearchParams) {
  const query = (search.get('q') ?? '').trim().slice(0,110);
  const category = categories.find(value=>value===search.get('category'));
  const parameter = search.get('page');
  return {query,category,page:parameter && /^\d{1,5}$/.test(parameter) ? Math.max(1,Number(parameter)) : 1};
}

function indexPage(all:PublicArticle[], route:Route, search:URLSearchParams) {
  const copy = editorialCopy[route.locale], base = localizedPath('blog',route.locale,route.release)!;
  const {query,category,page} = listParameters(search);
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  const selection = all.filter(a=>(!category || a.category===category) && terms.every(term=>
    normalise([a.title,a.excerpt,a.body,...a.tags].join(' ')).includes(term)));
  const featured = page===1 && !query && !category ? selection.find(a=>a.groupId==='website-social') ?? selection[0] : undefined;
  const following = featured ? selection.filter(a=>a!==featured) : selection;
  // Reserve the first position on each unfiltered page for the editorial highlight.
  // Keeping its slot out of the following page avoids duplicates.
  const unfiltered = !query && !category;
  const items = unfiltered ? selection.filter(a=>a!==(selection.find(row=>row.groupId==='website-social') ?? selection[0])) : following;
  const pageSize = 6;
  const max = Math.max(1,Math.ceil(items.length/pageSize));
  if (page>max) return null;
  const href = (target:number) => {
    const params = new URLSearchParams();
    if (query) params.set('q',query);
    if (category) params.set('category',category);
    if (target>1) params.set('page',String(target));
    return base+(params.size?'?'+params.toString():'');
  };
  const options = categories.filter(id=>all.some(a=>a.category===id)).map(id=>
    '<option value="'+id+'"'+(category===id?' selected':'')+'>'+escape(copy.categories[id])+'</option>').join('');
  return '<section class="insights-frame insights-index"><div class="insights-intro"><h1>VELKS Insights</h1><p>'+escape(copy.description)+'</p></div>'
    +(featured ? '<section class="insights-highlight"><h2>'+copy.featured+'</h2>'+card(featured,route.release,true)+'</section>' : '')
    +'<section class="insights-results"><h2>'+copy.recent+'</h2><form action="'+base+'" method="get" class="insights-filters">'
    +'<label>'+copy.search+'<input name="q" type="search" value="'+escape(query)+'" maxlength="110"></label>'
    +'<label>'+copy.filter+'<select name="category"><option value="">'+copy.all+'</option>'+options+'</select></label>'
    +'<button type="submit">'+copy.filter+'</button>'+((query||category)?'<a href="'+base+'">'+copy.clear+'</a>':'')+'</form>'
    +(items.length ? '<div class="insights-grid">'+items.slice((page-1)*pageSize,page*pageSize).map(item=>card(item,route.release)).join('')+'</div>'
      : !featured ? '<p class="insights-empty">'+copy.empty+'</p>' : '')
    +(max>1 ? '<nav class="insights-pagination" aria-label="'+copy.page+'">'
      +(page>1?'<a href="'+escape(href(page-1))+'" rel="prev">'+copy.previous+'</a>':'')
      +'<span>'+copy.page+' '+page+' / '+max+'</span>'+(page<max?'<a href="'+escape(href(page+1))+'" rel="next">'+copy.next+'</a>':'')+'</nav>' : '')
    +'</section></section>';
}

function articlePage(article:PublicArticle, all:PublicArticle[], route:Route) {
  const copy = editorialCopy[route.locale], services = getShowroom(route.locale).services;
  const option = article.cta;
  const specialised = newEditorialCTA[route.locale];
  const cta = option==='receptionist' || option==='nfc' || option==='management' || option==='signage' ? specialised[option]
    : option==='apparel' ? copy.quote : copy.project;
  const links = article.serviceIds.slice(0,4).flatMap(id=>{
    const service = services.find(item=>item.id===id), destination = catalogueDestination(id,route.locale,route.release);
    return service && destination ? ['<li><a href="'+escape(destination.href)+'">'+escape(service.name)+'</a></li>'] : [];
  });
  const nearby = all.filter(other=>other.groupId!==article.groupId)
    .sort((a,b)=>Number(b.category===article.category)-Number(a.category===article.category)
      || b.serviceIds.filter(id=>article.serviceIds.includes(id)).length-a.serviceIds.filter(id=>article.serviceIds.includes(id)).length).slice(0,3);
  return '<article class="insights-frame insights-article"><header class="insights-intro">'+details(article)
    +'<h1>'+escape(article.title)+'</h1><p>'+escape(article.excerpt)+'</p><p class="insights-byline">'+author+'</p></header>'
    +'<figure class="insights-hero">'+cover(article,true)+'</figure><div class="insights-prose">'
    +markdown(article.body,route)+'</div><section class="insights-sources"><h2>'+copy.sources+'</h2><ul>'
    +article.sources.map(({url,title,accessedAt})=>'<li><a href="'+escape(safeHttps(url)!)+'" target="_blank" rel="noopener noreferrer">'+escape(title)
      +'</a> <time datetime="'+escape(accessedAt)+'">'+escape(date(accessedAt+'T12:00:00Z',route.locale))+'</time></li>').join('')
    +'</ul></section><div class="insights-action"><a href="'+localizedPath('home',route.locale,route.release)+'#'+(option==='apparel'||option==='nfc'||option==='signage'?'produtos':'contacto')
    +'" data-insights-project="'+article.cta+'">'+cta+' <span aria-hidden="true">↗</span></a></div>'
    +(links.length?'<section class="insights-related-links"><h2>'+copy.services+'</h2><ul>'+links.join('')+'</ul></section>':'')
    +(nearby.length?'<section><h2>'+copy.articles+'</h2><div class="insights-grid">'+nearby.map(a=>card(a,route.release)).join('')+'</div></section>':'')
    +'<a class="insights-back" href="'+localizedPath('blog',route.locale,route.release)+'">'+copy.back+'</a></article>';
}

function meta(route:Route, article:PublicArticle|undefined, alternatives:InsightResponse['alternatives'],
  origin:string, indexed:boolean, status:number, page:number) {
  const copy = editorialCopy[route.locale], title = status===404 ? copy.notFound : article?.metaTitle ?? 'VELKS Insights | VELKS Group';
  const description = article?.metaDescription ?? copy.description;
  const path = article ? articlePath(route.locale,article.slug,route.release)! : localizedPath('blog',route.locale,route.release)!;
  const canonical = new URL(path+(page>1?'?page='+page:''),productionOrigin).href;
  const featured = article?.cover.src ?? institutionalImage;
  const imageAlt = article?.cover.alt ?? institutionalImageAlt[route.locale];
  const image = new URL(featured,route.release ? productionOrigin : origin).href;
  const socialUrl = indexed ? canonical : new URL(path,origin).href;
  const coverDimensions = !article ? [1200,630] : /^\/insights\/covers\//.test(featured) ? [1600,900] : undefined;
  const tags = [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(description)+'">',
    '<meta name="robots" content="'+(indexed?'index, follow':'noindex, nofollow')+'">',
    '<meta property="og:type" content="'+(article?'article':'website')+'">',
    '<meta property="og:title" content="'+escape(title)+'">',
    '<meta property="og:description" content="'+escape(description)+'">',
    '<meta property="og:image" content="'+escape(image)+'">',
    '<meta property="og:image:alt" content="'+escape(imageAlt)+'">',
    '<meta property="og:site_name" content="VELKS Group">',
    '<meta property="og:url" content="'+escape(socialUrl)+'">',
    ...(coverDimensions ? ['<meta property="og:image:width" content="'+coverDimensions[0]+'">','<meta property="og:image:height" content="'+coverDimensions[1]+'">'] : []),
    '<meta property="og:locale" content="'+ogLocales[route.locale]+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="'+escape(title)+'">',
    '<meta name="twitter:description" content="'+escape(description)+'">',
    '<meta name="twitter:image" content="'+escape(image)+'">',
    '<meta name="twitter:image:alt" content="'+escape(imageAlt)+'">',
  ];
  if (indexed) {
    tags.push('<link rel="canonical" href="'+escape(canonical)+'">');
    if (page===1) for (const [locale,href] of alternativeUrls(route,alternatives)) tags.push('<link rel="alternate" hreflang="'+locale+'" href="'+escape(href)+'">');
  }
  if (article) {
    const organization = {'@id':productionOrigin+'/#organization'};
    const schema = {'@context':'https://schema.org','@graph':[
      {...organization,'@type':'Organization',name:author,url:productionOrigin+'/'},
      {'@type':'BlogPosting',inLanguage:route.locale,headline:article.title,description:article.excerpt,image,
        author:organization,publisher:organization,datePublished:article.publishedAt,dateModified:article.updatedAt,
        mainEntityOfPage:indexed ? canonical : new URL(path,origin).href},
    ]};
    tags.push('<script id="insights-structured-data" type="application/ld+json">'+json(schema)+'</script>');
  }
  tags.push('<script id="insights-alternates" type="application/json">'+json(alternatives)+'</script>');
  return tags.join('\n');
}

function alternativeUrls(route:Route, alternatives:InsightResponse['alternatives']) {
  if (!route.articleSlug) return alternatesFor('blog').map(({lang,href}) => [lang,href] as const);
  const variants = locales.flatMap(locale=>{
    const slug = alternatives[locale];
    const path = slug && articlePath(locale,slug,true);
    return path ? [[locale,new URL(path,productionOrigin).href] as const] : [];
  });
  const fallback = variants.find(([locale])=>locale===defaultLocale) ?? variants[0];
  return fallback ? [...variants,['x-default',fallback[1]] as const] : variants;
}

export function renderInsights(state:EditorialState, route:Route, search:URLSearchParams, origin:string, now=Date.now()):InsightResponse {
  const visible = visibleArticles(state,now,route.release);
  const all = visible.filter(article=>article.locale===route.locale);
  const article = route.articleSlug ? all.find(item=>item.slug===route.articleSlug) : undefined;
  const alternatives = article ? Object.fromEntries(visible.filter(sibling=>sibling.groupId===article.groupId).map(sibling=>[sibling.locale,sibling.slug])) : {};
  const html = route.articleSlug ? (article && articlePage(article,all,route)) : indexPage(all,route,search);
  const status = html ? 200 : 404;
  const {query, category, page} = listParameters(search);
  const indexed = route.release && status===200 && !query && !category && state.policy.releaseEnabled;
  return {status, alternatives, head:meta(route,article,alternatives,origin,indexed,status,page), html:html || '<section class="insights-frame insights-intro"><h1>'
    +editorialCopy[route.locale].notFound+'</h1><a href="'+localizedPath('blog',route.locale,route.release)+'">'+editorialCopy[route.locale].back+'</a></section>'};
}

export function sitemap(state:EditorialState, now=Date.now()) {
  return visibleArticles(state,now,true).map(article=>{
    const route:Route = {id:'blog',locale:article.locale,release:true,articleSlug:article.slug};
    const alternates = Object.fromEntries(visibleArticles(state,now,true).filter(a=>a.groupId===article.groupId).map(a=>[a.locale,a.slug]));
    const canonical = new URL(articlePath(article.locale,article.slug,true)!,productionOrigin).href;
    return '<url><loc>'+escape(canonical)+'</loc><lastmod>'+escape(article.updatedAt.slice(0,10))+'</lastmod>'
      +alternativeUrls(route,alternates).map(([locale,url])=>'<xhtml:link rel="alternate" hreflang="'+locale+'" href="'+escape(url)+'"/>').join('')+'</url>';
  }).join('\n');
}

export function sitemapDocument(state:EditorialState, now=Date.now(), includeSite=true) {
  const pages = includeSite ? routesFor(true).flatMap(route=>{
    if (route.id==='blog' && !state.policy.releaseEnabled) return [];
    const url=canonicalFor(route.id,route.locale);
    if (!url) return [];
    return ['<url><loc>'+escape(url)+'</loc>'+alternatesFor(route.id).map(({lang,href})=>
      '<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+escape(href)+'"/>').join('')+'</url>'];
  }) : [];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    +[...pages,sitemap(state,now)].join('\n')+'\n</urlset>\n';
}

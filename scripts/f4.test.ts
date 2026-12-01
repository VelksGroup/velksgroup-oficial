import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { localeRedirect } from '../src/rebranding/localeRedirect.ts';
import { locales, productionOrigin } from '../src/rebranding/international.ts';
import { seedArticles } from '../server/editorial/seed';
import { alternatesFor, localizedPath, resolveRoute, routesFor } from '../src/rebranding/routes.ts';
import { faqGroups, faqQuestionCount } from '../src/rebranding/faqContent.ts';
import { faqStructuredData } from '../src/rebranding/faqSchema.ts';

test('legacy language URLs map directly, preserving queries and explicit localized URLs',()=>{
  for(const segment of ['pt','fr','en','es']){
    const redirect=localeRedirect(new Request(productionOrigin+'/?lang='+segment+'&utm_source=qa',{headers:{'User-Agent':'Googlebot','Cookie':'velks-lab-locale=fr'}}),true);
    assert.equal(redirect?.status,308);
    assert.equal(redirect.headers.get('location'),'/'+segment+'/?utm_source=qa');
    assert.equal(localeRedirect(new Request(productionOrigin+redirect.headers.get('location')),true),null);
  }
  for(const legacy of ['it','de']) assert.equal(localeRedirect(new Request(productionOrigin+'/?lang='+legacy),true),null);
  assert.equal(localeRedirect(new Request(productionOrigin+'/',{headers:{'Accept-Language':'es'}}),true)?.headers.get('location'),'/es/');
  assert.equal(localeRedirect(new Request(productionOrigin+'/?lang=//example.org'),true)?.headers.get('location'),'/en/?lang=//example.org');
});

test('all 45 FAQ answers are equivalent in structure and match the public JSON-LD',()=>{
  assert.equal(faqQuestionCount,45);
  const ids = faqGroups('pt-PT',true).flatMap(group=>group.entries.map(question=>question.id));
  for(const locale of locales) {
    const faq = faqGroups(locale,true).flatMap(group=>group.entries);
    assert.deepEqual(faq.map(question=>question.id),ids);
    const graph=faqStructuredData(locale,true,productionOrigin)['@graph'];
    const node=graph.find(x=>x['@type']==='FAQPage') as {mainEntity:{name:string;acceptedAnswer:{text:string}}[]};
    assert.deepEqual(node.mainEntity.map(({name,acceptedAnswer})=>[name,acceptedAnswer.text]),faq.map(({question,answer})=>[question,answer]));
    for(const {links} of faq) for(const {href} of links) {
      if (href.startsWith('/')) assert(resolveRoute(href.split('#')[0],true),href);
      else assert.match(href,/^(?:https:\/\/|mailto:|tel:)/);
    }
  }
});

test('the international HTML and sitemap form a closed, reciprocal indexable set',{skip:process.env.VELKS_TEST_BUILD!=='1'},()=>{
  const root='dist-international';
  const xml=readFileSync(root+'/sitemap.xml','utf8');
  const paths=[...xml.matchAll(/<loc>(https:\/\/velksgroup\.com[^<]+)<\/loc>/g)].map(([,href])=>new URL(href).pathname);
  assert.equal(paths.length,routesFor(true).length + seedArticles.length);
  assert.equal(new Set(paths).size,paths.length);
  const titles=new Set<string>();
  for(const path of paths) {
    const html=readFileSync(root+path+'index.html','utf8');
    assert.equal(html.match(/<h1(?:[ >])/g)?.length,1,path);
    assert(!/noindex|\/rebranding-preview\/|localhost|velksgroups-projects\.vercel\.app/.test(html),path);
    assert(html.includes('rel="canonical" href="'+productionOrigin+path+'"'),path);
    assert(html.includes('property="og:image:alt"'),path);
    const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert(title);
    const tags=[...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([,lang,href])=>({lang,href}));
    const sitemapEntry=xml.split('<url>').find(entry=>entry.startsWith('<loc>'+productionOrigin+path+'</loc>'))!;
    const sitemapTags=[...sitemapEntry.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([,lang,href])=>({lang,href}));
    assert.deepEqual(tags,sitemapTags,path);
    if (path.endsWith('/blog/')) assert.deepEqual(tags,alternatesFor('blog'),path);
    else assert(!titles.has(title),path);
    titles.add(title);
    for(const [,lang,url] of html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)) {
      assert(paths.includes(new URL(url).pathname),url);
      if (lang==='x-default') continue;
      const peer=readFileSync(root+new URL(url).pathname+'index.html','utf8');
      assert(peer.includes('href="'+productionOrigin+path+'"'),url);
    }
    for(const [,href] of html.matchAll(/href="(\/[^"#?]+\/)(?:#[^"]*)?"/g)) assert(paths.includes(href),path+' → '+href);
  }
  for(const locale of locales) {
    const path=localizedPath('faq',locale,true)!;
    const html=readFileSync(root+path+'index.html','utf8');
    assert.equal(html.match(/<details id="faq-/g)?.length,45);
    const home=readFileSync(root+localizedPath('home',locale,true)+'index.html','utf8');
    assert(home.includes('slot="legal-knowledge" href="'+path+'"'));
  }
  assert(existsSync(root+'/googlefd52d6dbcc27681e.html'));
  assert(!existsSync(root+'/insights/editor.js'));
  assert(!existsSync(root+'/rebranding-preview/index.html'));
});

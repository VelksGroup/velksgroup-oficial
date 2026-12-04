import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { defaultLocale, locales, productionOrigin } from '../src/rebranding/international';
import { articlePath, localizedPath } from '../src/rebranding/routes';
import { createEditorialHandler } from '../server/editorial/handler';
import { december04Articles } from '../server/editorial/seed/december-04';
import { seededState, seedArticles } from '../server/editorial/seed';
import { applyMutation, imageType, lisbonTime, localStore } from '../server/editorial/store';
import { validateArticle, visibleArticles, words } from '../server/editorial/model';
import { markdown, renderInsights, sitemap, sitemapDocument } from '../server/editorial/render';
import type { Shells } from '../server/editorial/document';

const locale = 'pt-PT';
const route = {id:'blog' as const,locale,release:false} as const;
const edition = Date.parse('2026-11-28T19:00:00Z');

test('Complete localized seed versions have related links, unique slugs, sources and reusable covers',()=>{
  assert.equal(seedArticles.length,60);
  assert.equal(new Set(seedArticles.map(a=>a.locale+':'+a.slug)).size,seedArticles.length);
  for(const language of locales) assert.equal(seedArticles.filter(a=>a.locale===language).length,15);
  for(const article of seedArticles){
    if (december04Articles.some(row=>row.idempotencyKey===article.idempotencyKey)) {
      const opening=article.body.split('\n\n',1)[0];
      assert(words(opening)>=40 && words(opening)<=80,article.slug+' direct answer');
      assert(article.metaTitle.length<=65 && article.metaDescription.length<=165,article.slug+' metadata');
      assert.match(article.body,/^### /m,article.slug);
    } else assert(words(article.body)>=540,article.slug+' words '+words(article.body));
    assert(article.sources.length && article.cover.alt.length>20);
    assert(readFileSync('public'+article.cover.src).length>50_000);
    const response=renderInsights(seededState(),{...route,locale:article.locale,articleSlug:article.slug},new URLSearchParams(),productionOrigin,Date.parse(article.publishedAt!));
    assert.equal(response.status,200);
    assert(response.html.includes('data-insights-project') && response.html.includes('<h2>'));
    assert(response.head.includes('"BlogPosting"'));
    assert.equal(Object.keys(response.alternatives).length,4);
    assert(!response.head.includes('rel="canonical"'));
  }
});

test('search and category filtering, pagination, 404 and published translations drive the public graph',()=>{
  const state=seededState();
  const search=renderInsights(state,route,new URLSearchParams('q=fardamento&category=brand'),productionOrigin,edition);
  assert(search.html.includes('/fardamento-personalizado/') && !search.html.includes('website-ou-redes-sociais/'));
  assert.equal(renderInsights(state,route,new URLSearchParams('page=2'),productionOrigin,edition).status,404);
  assert.equal(renderInsights(state,{...route,articleSlug:'missing'},new URLSearchParams(),productionOrigin,edition).status,404);
  assert.equal(sitemap(state,edition),'');
  state.policy.releaseEnabled=true;
  state.articles.find(a=>a.locale==='es'&&a.groupId==='website-social')!.status='draft';
  const article=renderInsights(state,{...route,release:true,articleSlug:'website-ou-redes-sociais'},new URLSearchParams(),productionOrigin,edition);
  assert(!article.head.includes('hreflang="es"'));
  assert(article.head.includes('hreflang="x-default"'));
  assert(article.head.includes('rel="canonical" href="https://velksgroup.com/pt/blog/website-ou-redes-sociais/"'));
  assert(!sitemap(state,edition).includes('sitio-web-o-redes-sociales'));
  for(let i=0;i<8;i++) state.articles.push({...seedArticles.find(a=>a.locale===locale)!,groupId:'test-'+i,slug:'test-'+i,idempotencyKey:'test:'+i});
  const paged=renderInsights(state,route,new URLSearchParams(),productionOrigin,edition);
  assert(paged.html.includes('page=2" rel="next"'));
  assert.equal(renderInsights(state,route,new URLSearchParams('page=2'),productionOrigin,edition).status,200);
});

test('Localized articles, localized queries, import batches and commercial destinations',()=>{
  const state=seededState();
  const now=Math.max(...state.articles.map(article=>Date.parse(article.publishedAt!)));
  const names=['after-hours-calls','nfc-reviews','small-business-ai','website-cost','shopfront-signage','search-discoverability','local-service-area','business-cards-nfc-paper','appointment-rescheduling','ads-qualified-enquiries','workwear-logo-techniques','freelance-ai-prospecting'];
  const byKey=new Map(seedArticles.map(a=>[a.idempotencyKey,a]));
  const exported=new Set<string>();
  for(const part of [1,2,3,4,5]) {
    const {articles}=JSON.parse(readFileSync('docs/VELKS_EDITORIAL_EXPORT_'+part+'.json','utf8'));
    assert.equal(articles.length,12);
    for(const entry of articles) {
      const article=validateArticle(entry);
      assert.deepEqual(article,validateArticle(byKey.get(article.idempotencyKey)));
      exported.add(article.idempotencyKey);
    }
  }
  assert.equal(exported.size,seedArticles.length);
  for(const language of locales){
    const current={...route,locale:language};
    const index=renderInsights(state,current,new URLSearchParams(),productionOrigin,now);
    assert.equal(index.html.match(/class="insights-card(?: |")/g)?.length,7);
    for(const id of names){
      const row=state.articles.find(a=>a.locale===language&&a.groupId===id)!;
      const response=renderInsights(state,{...current,articleSlug:row.slug},new URLSearchParams(),productionOrigin,now);
      assert.equal(response.status,200);
      assert(response.html.includes('data-insights-project="'+row.cta+'"'));
      assert(response.html.includes(row.cover.small!));
      assert.equal(response.html.match(/class="insights-card(?: |")/g)?.length,3);
      assert(response.html.includes('<h3>'));
    }
    const nfc=state.articles.find(a=>a.locale===language&&a.groupId==='nfc-reviews')!;
    const params=new URLSearchParams({category:'brand',q:nfc.title});
    const second=renderInsights(state,current,new URLSearchParams('page=2'),productionOrigin,now);
    assert.equal(second.status,200);
    assert.equal(second.html.match(/class="insights-card(?: |")/g)?.length,6);
    const result=renderInsights(state,current,params,productionOrigin,now);
    assert.equal(result.html.match(/class="insights-card"/g)?.length,1);
    assert(result.html.includes(nfc.slug));
  }
});

test('sitemap and public HTML follow publication, revision and withdrawal from the same state',()=>{
  let state=seededState();
  state.policy.releaseEnabled=true;
  const publisher={actor:'test',role:'publisher'} as const;
  const groupId='sitemap-fixture';
  const variants=state.articles.filter(a=>a.groupId==='website-social').map(a=>({
    ...validateArticle(a), groupId, slug:'sitemap-fixture-'+a.locale.toLowerCase(), idempotencyKey:'test:sitemap:'+a.locale,
  }));
  const time=Date.parse('2026-12-01T22:00:00Z');
  const next=Date.parse('2026-12-02T10:00:00Z');
  const paths=variants.map(a=>articlePath(a.locale,a.slug,true)!);
  const publicRoute={...route,release:true,articleSlug:variants[0].slug};
  const page=(now:number)=>renderInsights(state,publicRoute,new URLSearchParams(),productionOrigin,now);
  const entry=(xml:string,path:string)=>xml.split('<url>').find(row=>row.startsWith('<loc>'+productionOrigin+path+'</loc>'));

  state=applyMutation(state,{action:'save',articles:variants},publisher,time);
  assert.throws(()=>applyMutation(state,{action:'save',articles:[{...variants[0],groupId:'duplicate',idempotencyKey:'test:duplicate'}]},publisher,time),/Slug already exists/);
  const drafts=sitemapDocument(state,time);
  for(const path of paths) assert.equal(entry(drafts,path),undefined);
  assert.equal(page(time).status,404);

  for(const a of variants) state=applyMutation(state,{action:'publish',groupId,locale:a.locale,revision:1},publisher,time);
  const published=sitemapDocument(state,time);
  const alternates=variants.map((a,i)=>[a.locale,productionOrigin+paths[i]]);
  alternates.push(['x-default',productionOrigin+paths[variants.findIndex(a=>a.locale===defaultLocale)]]);
  for(const path of paths){
    const row=entry(published,path);
    assert(row);
    assert.match(row,/<lastmod>2026-12-01<\/lastmod>/);
    assert.deepEqual([...row.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([,lang,href])=>[lang,href]),alternates);
  }
  assert.equal(page(time).status,200);
  const locations=[...published.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,location])=>location);
  assert.equal(new Set(locations).size,locations.length);
  assert(!locations.some(location=>/\/admin\/|\/api\/|\/rebranding-preview\/|[?#]/.test(location)));
  assert(!sitemapDocument(state,time,false).includes('<loc>'+productionOrigin+'/pt/</loc>'));

  const update={...variants[0],body:variants[0].body+'\n\nExample of a substantial correction to the operating procedure.'};
  state=applyMutation(state,{action:'save',articles:[update],revisions:{[groupId+':'+locale]:2}},publisher,next);
  const updated=sitemapDocument(state,next);
  assert.match(entry(updated,paths[0])!,/<lastmod>2026-12-02<\/lastmod>/);
  assert.match(entry(updated,paths[1])!,/<lastmod>2026-12-01<\/lastmod>/);
  assert(page(next).head.includes('"datePublished":"2026-12-01T22:00:00.000Z"'));
  state=applyMutation(state,{action:'unpublish',groupId,locale,revision:3},publisher,next);
  const withdrawn=sitemapDocument(state,next);
  assert.equal(entry(withdrawn,paths[0]),undefined);
  assert(!withdrawn.includes('href="'+productionOrigin+paths[0]+'"'));
  assert.equal(page(next).status,404);
});

test('HTML is escaped and only safe Markdown link schemes are rendered',()=>{
  const html=markdown('<script>alert(1)</script>\n\n[click](javascript:alert) [learn](service:web) [bad](data:text/html,h)\n\n## A & B',route);
  assert(!html.includes('<script>') && !html.includes('href="javascript:') && !html.includes('href="data:'));
  assert(html.includes('&lt;script&gt;') && html.includes('href="/rebranding-preview/pt/servicos/websites/"') && html.includes('<h2>A &amp; B</h2>'));
});

test('Lisbon scheduling is UTC-aware and rejects ambiguous and nonexistent wall times',()=>{
  assert.equal(new Date(lisbonTime('2026-07-15T09:00')).toISOString(),'2026-07-15T08:00:00.000Z');
  assert.equal(new Date(lisbonTime('2026-11-29T09:00')).toISOString(),'2026-11-29T09:00:00.000Z');
  assert.throws(()=>lisbonTime('2026-03-29T01:30'),/ambiguous/);
  assert.throws(()=>lisbonTime('2026-10-25T01:30'),/ambiguous/);
  assert.throws(()=>lisbonTime('2026-11-31T01:30'),/ambiguous/);
});

test('workflow preserves release gate and rejects publisher actions from an editor',()=>{
  const state=seededState();
  const actor={actor:'test',role:'editor'} as const;
  assert.throws(()=>applyMutation(state,{action:'publish',groupId:seedArticles[0].groupId,locale,revision:1},actor,edition),/Publisher/);
  assert.throws(()=>applyMutation(state,{action:'policy',policy:{releaseEnabled:true,autopublish:true}},actor,edition),/Publisher/);
  assert.equal(visibleArticles(state,edition,true).length,0);
  const publisher={actor:'test',role:'publisher'} as const;
  const current={...state,policy:{releaseEnabled:false,autopublish:true}};
  current.articles[0]={...current.articles[0],status:'scheduled',scheduledAt:new Date(edition+100).toISOString(),publishedAt:null};
  const paused=applyMutation(current,{action:'policy',policy:{releaseEnabled:false,autopublish:false}},publisher,edition+120);
  assert.equal(paused.articles[0].status,'published');
  assert.equal(visibleArticles(paused,edition+120).length,12);
});

test('SQLite and HTTP workflow imports, schedules, uploads, publishes, updates and unpublishes without a build',async t=>{
  const shells = Object.fromEntries(locales.map(lang=>[lang,'<html lang="'+lang+'"><head><!--insights-head--></head><body><!--insights-body--></body></html>'])) as Shells;
  const dir=mkdtempSync(join(tmpdir(),'velks-editorial-test-'));
  const dbFile=join(dir,'test.sqlite');
  const email='publisher@example.invalid',password=randomBytes(24).toString('hex');
  let now=edition;
  const server=createServer((req,res)=>void handle(req,res));
  server.listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await once(server,'listening');
  const addr=server.address();
  assert(addr && typeof addr!=='string');
  const origin='http://127.0.0.1:'+addr.port;
  const store=localStore(dbFile);
  const handle=createEditorialHandler({shells,store,origin,local:{email,password},now:()=>now});
  const base=origin+'/rebranding-preview/admin/editorial/';
  const post=(action:string,body:unknown,cookie='',from=origin)=>fetch(base+action,{
    method:'POST',headers:{'Content-Type':'application/json',Origin:from,Cookie:cookie},body:JSON.stringify(body),
  });
  const login=await post('login',{email,password});
  assert.equal(login.status,200);
  assert.match(login.headers.get('set-cookie') ?? '',/HttpOnly; SameSite=Strict/);
  let cookie=login.headers.get('set-cookie')!.split(';')[0];
  assert.equal((await fetch(base+'state')).status,401);
  assert.equal((await post('mutate',{},cookie,'https://example.invalid')).status,403);
  assert.equal((await fetch(base,{headers:{Cookie:cookie}})).status,200);

  const bytes=readFileSync('public/insights/covers/acquisition-640.webp');
  assert.throws(()=>imageType(bytes,'image/png'),/MIME/);
  assert.throws(()=>imageType(Buffer.alloc(2_000_001),'image/webp'),/2 MB/);
  const upload=await fetch(base+'upload',{method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'image/webp'},body:new Uint8Array(bytes)});
  assert.equal(upload.status,200);
  const {cover}=await upload.json();
  assert.equal((await fetch(origin+cover)).status,404);
  assert.equal((await fetch(origin+cover,{headers:{Cookie:cookie}})).status,200);
  const example={...seedArticles[0],groupId:'http-proof',slug:'http-proof',idempotencyKey:'test:http:pt',title:'Prova editorial isolada',cover:{src:cover,alt:'Fotografia de teste editorial'}};
  const article=origin+articlePath(locale,example.slug);
  const save={action:'save',articles:[example]};
  assert.equal((await post('mutate',save,cookie)).status,200);
  assert.equal((await post('mutate',save,cookie)).status,200);
  assert.equal((await fetch(article)).status,404);
  const changed={...example,title:'Revisão concorrente'};
  assert.equal((await post('mutate',{action:'save',articles:[changed]},cookie)).status,409);
  const state=await localStore(dbFile).read();
  assert.equal(state.articles.filter(a=>a.slug===example.slug).length,1);
  assert.equal(state.articles.find(a=>a.slug===example.slug)?.revision,1);
  const update=(action:string,revision:number,schedule?:string)=>post('mutate',{action,groupId:example.groupId,locale,revision,schedule},cookie);
  assert.equal((await update('schedule',1,'2026-11-29T09:00')).status,200);
  assert.equal((await post('mutate',{action:'policy',policy:{releaseEnabled:true,autopublish:true}},cookie)).status,403);
  assert.equal((await post('mutate',{action:'policy',policy:{releaseEnabled:false,autopublish:true}},cookie)).status,200);
  assert.equal((await fetch(article)).status,404);
  now=Date.parse('2026-11-29T09:01:00Z');
  assert.equal((await fetch(base+'state',{headers:{Cookie:cookie}})).status,401);
  const renewed=await post('login',{email,password});
  assert.equal(renewed.status,200);
  cookie=renewed.headers.get('set-cookie')!.split(';')[0];
  const published=await fetch(article);
  assert.equal(published.status,200);
  assert.match(await published.text(),/Prova editorial isolada/);
  assert.equal(published.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal((await fetch(origin+cover)).status,200);
  assert.equal((await update('unpublish',2)).status,200);
  assert.equal((await fetch(article)).status,404);
  assert.equal((await update('publish',3)).status,200);
  assert.equal((await post('mutate',{action:'save',articles:[changed],revisions:{'http-proof:pt-PT':4}},cookie)).status,200);
  assert.match(await (await fetch(article)).text(),/Revisão concorrente/);
  assert.equal((await update('archive',5)).status,200);
  assert.equal((await fetch(article)).status,404);
  assert.equal((await fetch(base+'state',{headers:{Cookie:cookie}})).headers.get('cache-control'),'private, no-store');
});

test('builds produce full server HTML, language equivalents, media and release-only metadata', {skip:process.env.VELKS_TEST_BUILD!=='1'},()=>{
  for(const release of [false,true]){
    const output=release?'dist-international':'dist';
    for(const article of seedArticles){
      const html=readFileSync(output+articlePath(article.locale,article.slug,release)+'index.html','utf8');
      assert(html.includes('<html lang="'+article.locale+'">') && html.includes('insights-prose'));
      assert.equal(html.match(/<h1[ >]/g)?.length,1);
      assert.equal(html.includes('rel="canonical"'),release);
      assert(html.includes('application/ld+json') && html.includes('width="1600" height="900"'));
      assert(html.includes('hrefLang="'+article.locale+'" href="'+articlePath(article.locale,article.slug,release)+'"'));
      assert(!html.includes('<script type="module" src="/src/'));
    }
    if(release){
      const map=readFileSync(output+'/sitemap.xml','utf8');
      for(const article of seedArticles) assert(map.includes(productionOrigin+articlePath(article.locale,article.slug,true)));
    }
    for(const locale of locales) assert(readFileSync(output+localizedPath('blog',locale,release)+'index.html','utf8').includes('VELKS Insights'));
  }
});

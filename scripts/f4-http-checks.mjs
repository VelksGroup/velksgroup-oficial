import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { seedArticles } from '../server/editorial/seed.ts';
import { articlePath, localizedPath, routesFor } from '../src/rebranding/routes.ts';
import { escape } from '../server/editorial/render.ts';
import { defaultLocale, locales, productionOrigin } from '../src/rebranding/international.ts';

const original = process.cwd();
const target = process.env.VELKS_RELEASE_ARTIFACT;
const preview = process.env.VELKS_WEBSITES_PREVIEW;
const staged = process.env.VELKS_F4_STAGED_RELEASE;
const live = process.env.VELKS_F4_PUBLIC_RELEASE === '1' ? 'https://velksgroup.com' : undefined;
assert([preview,staged,live].filter(Boolean).length <= 1, 'Choose one HTTP audit target');
const remote = preview ?? staged ?? live;
const protectedTarget = preview ?? staged;
const token = process.env.VERCEL_OIDC_TOKEN;
let server;
let origin=remote;
let config;
if(remote){
  if(preview) assert.match(preview,/^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  if(staged) assert.match(staged,/^https:\/\/velksgroup-oficial-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  if(protectedTarget) assert(token,'Run through the linked Vercel CLI');
}else{
  assert(target,'Point VELKS_RELEASE_ARTIFACT to the prepared package');
  const folder=resolve(target);
  config=JSON.parse(await readFile(join(folder,'vercel.json'),'utf8'));
  const redirect=(await import(pathToFileURL(join(folder,'proxy.ts')).href)).default;
  const insights=(await import(pathToFileURL(join(folder,'api','insights.js')).href)).default;
  const rewrites=new Map(config.rewrites.map(rule=>[rule.source.split('{')[0],rule.destination]));
  process.chdir(folder);
  server=createServer(async (req,res)=>{
    const request=new URL(req.url,'http://localhost');
    const bare=request.pathname.replace(/\/$/,'');
    if(request.pathname==='/'){
      const decision=redirect(new Request(request,{headers:req.headers}));
      if(decision.status===308 || decision.status===307){
        res.writeHead(decision.status,Object.fromEntries(decision.headers)).end();
        return;
      }
    }
    const destination=rewrites.get(bare);
    if(destination?.startsWith('/api/insights?')){
      const link=new URL(destination,request);
      for(const [key,val] of request.searchParams) if(key!=='_locale') link.searchParams.append(key,val);
      req.url=link.pathname+link.search;
      insights(req,res);
      return;
    }
    try {
      if (request.pathname.startsWith('/api/') || /(?:^|\/)(?:\.\.|\.git)(?:\/|$)/.test(request.pathname)) throw Error('Not found');
      const file=destination ?? (request.pathname==='/' ? '/index.html' : request.pathname);
      const bytes=await readFile(join(folder,'site',file));
      const match=file.match(/\.(\w+)$/)?.[1];
      const type={html:'text/html',xml:'application/xml',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',ico:'image/x-icon',txt:'text/plain'}[match]??'application/octet-stream';
      res.writeHead(200,{'Content-Type':type}).end(req.method==='HEAD'?'':bytes);
    }catch{
      const page=await readFile(join(folder,'site','404.html'));
      res.writeHead(404,{'Content-Type':'text/html','X-Robots-Tag':'noindex, nofollow'}).end(page);
    }
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  origin='http://127.0.0.1:'+server.address().port;
}

const results={origin,pages:[],queries:[],media:[],other:[]};
const get=(path,h={})=>fetch(new URL(path,origin),{redirect:'manual',headers:{...h,...(protectedTarget && {'x-vercel-trusted-oidc-idp-token':token})}});
try{
  const release=!preview;
  if(protectedTarget){
    const guarded=await fetch(new URL(preview ? '/rebranding-preview/en/' : '/en/',origin),{redirect:'manual'});
    assert([302,401,403].includes(guarded.status),guarded.status);
    await guarded.body?.cancel();
    results.other.push({check:'Vercel Authentication',status:guarded.status});
  }else if(config){
    assert.equal(config.rewrites.length,routesFor(true).length + seedArticles.length);
    assert(config.headers.every(g=>g.headers.every(h=>h.key!=='X-Robots-Tag')));
  }
  const entries=[
    ...routesFor(release).map(r=>({path:r.path,locale:r.locale,id:r.id})),
    ...seedArticles.map(a=>({path:articlePath(a.locale,a.slug,release),locale:a.locale,id:a.groupId,article:a})),
  ];
  for(const row of entries){
    const response=await get(row.path);
    assert.equal(response.status,200,row.path);
    const html=await response.text();
    assert(html.includes('<html lang="'+row.locale+'">'),row.path);
    assert.equal(html.match(/<h1[ >]/g)?.length,1,row.path);
    const robotsHeader=response.headers.get('x-robots-tag') ?? '';
    assert.equal(/noindex, nofollow/.test(html),Boolean(preview),row.path);
    if(preview) assert.match(robotsHeader,/noindex, nofollow/);
    if(release) {
      assert(!html.includes('/rebranding-preview/'),row.path);
      assert(html.includes('rel="canonical" href="https://velksgroup.com'+row.path+'"'),row.path);
      if(live) assert.doesNotMatch(robotsHeader,/noindex/i,row.path);
    }
    if(row.article){
      const article=row.article;
      assert(html.includes('<h1>'+escape(article.title)+'</h1>'),row.path);
      assert(html.includes('<meta name="description" content="'+escape(article.metaDescription)+'">'),row.path);
      assert(html.includes('property="og:image" content="'+(preview ?? productionOrigin)+article.cover.src+'"'),row.path);
      assert(html.includes('alt="'+escape(article.cover.alt)+'"'),row.path);
      const match=html.match(/<script id="insights-structured-data" type="application\/ld\+json">([^<]+)<\/script>/);
      assert(match,row.path);
      const posting=JSON.parse(match[1])['@graph'].find(node=>node['@type']==='BlogPosting');
      assert.deepEqual([posting.headline,posting.inLanguage,posting.datePublished,posting.dateModified],
        [article.title,article.locale,article.publishedAt,article.updatedAt],row.path);
      if(release){
        const variants=seedArticles.filter(item=>item.groupId===article.groupId);
        const expected=variants.map(item=>[item.locale,productionOrigin+articlePath(item.locale,item.slug,true)]);
        expected.push(['x-default',expected.find(([locale])=>locale===defaultLocale)[1]]);
        assert.deepEqual([...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)]
          .map(([,lang,href])=>[lang,href]),expected,row.path);
      }
    }
    if(row.id==='faq') assert.equal(html.match(/<details id="faq-/g)?.length,45);
    if(row.id==='about') assert(html.includes('/brand/founders/velks-founders-social.jpg') && html.includes('"@type":"AboutPage"'),row.path);
    if(row.id==='faq'||row.id==='home'||row.id==='blog'){
      assert(html.includes('property="og:image:width" content="1200"'),row.path);
      assert(html.includes('property="og:image" content="'+(preview ?? 'https://velksgroup.com')+'/brand/velks-group-share.jpg"'),row.path);
    }
    results.pages.push({path:row.path,locale:row.locale,id:row.id,status:200});
  }
  for(const locale of locales){
    const base=localizedPath('blog',locale,release);
    const article=seedArticles.find(x=>x.groupId==='shopfront-signage'&&x.locale===locale);
    for(const [path,expected,count] of [
      [base+'?page=2',200,6],
      [base+'?category=brand&q='+encodeURIComponent(article.tags[0]),200,null],
      [base+'?q=velks-no-results-anywhere',200,0],
      [base+'?page=37',404,0],
      [base+'inexistente-f4/',404,0],
    ]){
      const r=await get(path);
      assert.equal(r.status,expected,path);
      const html=await r.text();
      if(count!==null) assert.equal([...html.matchAll(/class="insights-card(?: |")/g)].length,count,path);
      if(path.includes('category=brand')) assert(html.includes(article.slug),path);
      if(path.endsWith('/inexistente-f4/') && release) assert.match(html,/<meta name="robots" content="noindex, nofollow">/,path);
      else if(!path.endsWith('page=2')) assert.match(r.headers.get('x-robots-tag')??'',/noindex, nofollow/,path);
      results.queries.push({path,status:r.status});
    }
  }
  const manifest=JSON.parse(await readFile(join(original,'docs','VELKS_EDITORIAL_EXPORT_MANIFEST.json'),'utf8'));
  for(const asset of [
    ...manifest.assets,
    ...[440,720,1120].map(size=>'/brand/founders/velks-founders-'+size+'.webp'),'/brand/founders/velks-founders-social.jpg',
    '/brand/velks-group-share.jpg','/brand/favicon.svg','/brand/favicon.ico','/brand/favicon-16.png','/brand/favicon-32.png','/brand/apple-touch-icon.png',
  ]){
    const r=await get(asset);
    assert.equal(r.status,200,asset);
    assert.match(r.headers.get('content-type')??'',/image\//);
    results.media.push({asset,bytes:(await r.arrayBuffer()).byteLength});
  }
  const redirects=release ? [
    ['/?lang=pt&utm_source=qa',308,'/pt/?utm_source=qa'],
    ['/?lang=de',200,null],['/?lang=it',200,null],
    ['/rebranding-preview/',404,null],['/rebranding-preview/admin/editorial/',404,null],
    ['/insights/editor.js',404,null],['/brand/founders/velks-founders-original.jpeg',404,null],['/googlefd52d6dbcc27681e.html',200,null],
    ['/sitemap.xml',200,null],
  ] : [
    ['/rebranding-preview?utm_source=qa',307,'/rebranding-preview/fr/?utm_source=qa'],
    ['/rebranding-preview/admin/editorial/',503,null],['/sitemap.xml',404,null],
    ['/googlefd52d6dbcc27681e.html',404,null],['/brand/founders/velks-founders-original.jpeg',404,null],
  ];
  for(const [path,status,location] of redirects){
    const r=await get(path,{Cookie:'velks-lab-locale=fr'});
    assert.equal(r.status,status,path);
    if(location) assert.equal(r.headers.get('location'),location,path);
    if(path==='/sitemap.xml'&&release) assert.equal((await r.text()).match(/<loc>/g)?.length,entries.length);
    else await r.body?.cancel();
    results.other.push({path,status});
  }
  const robots=await get('/robots.txt');
  assert.equal(robots.status,200);
  assert.match(await robots.text(),release?/Allow: \/\nSitemap: https:\/\/velksgroup.com\/sitemap.xml/:/Disallow: \//);
  const reportPrefix=process.env.VELKS_F4_HTTP_PREFIX ?? 'f4-http';
  assert.match(reportPrefix,/^[a-z0-9-]+$/);
  const report=join(original,'.npm-cache',reportPrefix+'-'+(preview?'preview':staged?'staged':live?'public':'release')+'.json');
  await writeFile(report,JSON.stringify(results,null,2));
  console.log(JSON.stringify({pages:results.pages.length,queries:results.queries.length,media:results.media.length,other:results.other.length,report}));
}finally{
  process.chdir(original);
  server?.close();
}

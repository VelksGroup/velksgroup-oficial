import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { localeFromSegment, previewBase, productionOrigin } from '../../src/rebranding/international.ts';
import { resolveRoute } from '../../src/rebranding/routes.ts';
import { documentFor, type Shells } from './document.ts';
import { validateArticle, visibleArticles } from './model.ts';
import { escape, markdown, renderInsights, sitemapDocument } from './render.ts';
import { panelDocument, panelPath } from './panel.ts';
import { authenticateRemote, remoteSettings, signInRemote } from './remote.ts';
import type { Identity, Store } from './store.ts';

type Options = {
  shells:Shells; store:Store; origin:string; release?:boolean; now?:()=>number;
  remote?:NonNullable<ReturnType<typeof remoteSettings>>;
  local?:{email:string; password:string};
};
const cookieName = 'velks_editorial_session';
const keyPattern = /^[a-f0-9]{64}\.(?:webp|jpg|png)$/;
const hash = (value:string) => createHash('sha256').update(value).digest();
const equal = (a:string,b:string) => timingSafeEqual(hash(a),hash(b));

function send(response:ServerResponse,status:number,body:string|Buffer,type='text/html; charset=utf-8',cache='private, no-store',indexable=false) {
  response.writeHead(status,{
    'Content-Type':type, 'Cache-Control':cache, 'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'strict-origin-when-cross-origin',
    ...(!indexable ? {'X-Robots-Tag':'noindex, nofollow'} : {}),
  });
  response.end(body);
}

function asJSON(response:ServerResponse,status:number,value:unknown) {
  send(response,status,JSON.stringify(value),'application/json; charset=utf-8');
}

async function readBytes(request:IncomingMessage, maximum:number) {
  if (Number(request.headers['content-length'])>maximum) throw new Error('Payload too large');
  const chunks:Buffer[] = [];
  let size=0;
  for await (const chunk of request) {
    const part = Buffer.from(chunk);
    size += part.length;
    if (size>maximum) throw new Error('Payload too large');
    chunks.push(part);
  }
  return Buffer.concat(chunks);
}

async function readJSON(request:IncomingMessage) {
  if (request.headers['content-type']?.split(';')[0]!=='application/json') throw new Error('Send JSON');
  return JSON.parse((await readBytes(request,800_000)).toString('utf8'));
}

export function requestPath(url:URL) {
  if (url.pathname!=='/api/editorial') return url.pathname;
  const kind = url.searchParams.get('_insights');
  if (kind==='panel') return panelPath+(url.searchParams.get('_action') ?? '');
  if (kind==='media') return '/insights-media/'+(url.searchParams.get('_asset') ?? '');
  if (kind==='blog') {
    const locale = url.searchParams.get('_locale') ?? '';
    if (!localeFromSegment(locale)) return '';
    const slug = url.searchParams.get('_slug');
    return previewBase+'/'+locale+'/blog/'+(slug ? slug+'/' : '');
  }
  return '';
}

export function isEditorialPath(path:string, release=false) {
  const prefix = release ? '' : previewBase;
  return path===panelPath.slice(0,-1) || path.startsWith(panelPath) || path.startsWith('/insights-media/')
    || path===prefix+'/insights-sitemap.xml' || (release && path==='/sitemap.xml')
    || (path.startsWith(prefix+'/') && /^\/(?:pt|en|fr|es)\/blog(?:\/|$)/.test(path.slice(prefix.length)));
}

export function createEditorialHandler(options:Options) {
  const {shells,store,origin,release=false,now=Date.now,remote,local} = options;
  const signingKey = randomBytes(32);
  const canWrite = store.available && Boolean(remote||local);
  const localHash = local && hash(local.password);
  const rates = new Map<string,{start:number,count:number}>();
  const secure = origin.startsWith('https:');
  const mac = (text:string) => createHmac('sha256',signingKey).update(text).digest('base64url');
  const privateCookie = (value:string,maxAge:number) => cookieName+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(secure?'; Secure':'');
  const throttled = (key:string,max:number) => {
    const time=now();
    for (const [id,rec] of rates) if (time-rec.start>=60_000) rates.delete(id);
    const rec=rates.get(key) ?? {start:time,count:0};
    if (rates.size>500 || rec.count>=max) return true;
    rec.count++;
    rates.set(key,rec);
    return false;
  };
  const authenticate = async (request:IncomingMessage):Promise<Identity|null> => {
    const token = (request.headers.cookie ?? '').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1);
    if (!token || !canWrite) return null;
    if (remote) return authenticateRemote(remote,token);
    const [timestamp,nonce,signature,...extra] = token.split('.');
    if (extra.length || !/^\d{13}$/.test(timestamp) || !nonce || !signature
      || Number(timestamp)<=now() || !equal(mac(timestamp+'.'+nonce),signature)) return null;
    return local ? {actor:local.email,role:'publisher'} : null;
  };
  return async function handle(request:IncomingMessage,response:ServerResponse) {
    const started = Date.now();
    const url = new URL(request.url ?? '/',origin);
    const path = requestPath(url);
    const method = request.method ?? 'GET';
    try {
      if (path===panelPath.slice(0,-1)) {
        response.writeHead(308,{Location:panelPath,'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}).end();
        return;
      }
      if (path.startsWith(panelPath)) {
        const action = path.slice(panelPath.length);
        if (!action && method==='GET') {
          const identity = await authenticate(request);
          send(response,!canWrite ? 503 : identity ? 200 : 401,panelDocument(canWrite,identity ?? undefined));
          return;
        }
        if (!canWrite) { asJSON(response,503,{error:'Armazenamento editorial de teste indisponível.'}); return; }
        if (method==='POST' && request.headers.origin!==origin) {
          asJSON(response,403,{error:'Origem não autorizada.'}); return;
        }
        if (action==='login' && method==='POST') {
          if (throttled('login:'+(request.socket.remoteAddress ?? 'unknown'),8)) {
            asJSON(response,429,{error:'Aguarde antes de tentar novamente.'}); return;
          }
          const {email,password} = await readJSON(request) ?? {};
          if (typeof email!=='string'||typeof password!=='string'||email.length>254||password.length>256) {
            asJSON(response,400,{error:'Credenciais inválidas.'}); return;
          }
          const remoteLogin = remote ? await signInRemote(remote,email,password) : null;
          let session = remoteLogin;
          if (!remote && local && localHash && equal(local.email,email) && timingSafeEqual(localHash,hash(password))) {
            const fields=(now()+1800_000)+'.'+randomBytes(16).toString('hex');
            session={token:fields+'.'+mac(fields),maxAge:1800};
          }
          if (!session) { asJSON(response,401,{error:'Sessão editorial inválida.'}); return; }
          response.setHeader('Set-Cookie',privateCookie(session.token,session.maxAge));
          asJSON(response,200,{ok:true});
          return;
        }
        if (action==='logout' && method==='POST') {
          response.setHeader('Set-Cookie',privateCookie('',0)); asJSON(response,200,{ok:true}); return;
        }
        const identity = await authenticate(request);
        if (!identity) { asJSON(response,401,{error:'Autenticação editorial necessária.'}); return; }
        if (method==='GET' && action==='state') { asJSON(response,200,await store.read(identity)); return; }
        if (method!=='POST') { asJSON(response,405,{error:'Método indisponível.'}); return; }
        if (throttled('editor:'+identity.actor,40)) { asJSON(response,429,{error:'Limite temporário.'}); return; }
        if (action==='mutate') {
          const data=await readJSON(request);
          if (data?.action==='policy' && data.policy?.releaseEnabled) { asJSON(response,403,{error:'A release pública está bloqueada no ambiente de teste.'}); return; }
          await store.apply(data,identity,now());
          asJSON(response,200,{ok:true}); return;
        }
        if (action==='upload') {
          const bytes=await readBytes(request,2_000_000);
          const cover=await store.upload(bytes,request.headers['content-type'] ?? '',identity);
          asJSON(response,200,{cover}); return;
        }
        if (action==='sample') {
          const article=validateArticle(await readJSON(request),true);
          const route={id:'blog',locale:article.locale,release:false} as const;
          const image=article.cover.src ? '<img width="640" height="360" style="max-width:100%;height:auto" src="'+escape(article.cover.src)+'" alt="'+escape(article.cover.alt)+'">' : '';
          asJSON(response,200,{html:'<!doctype html><html lang="'+article.locale+'"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><article><h1>'
            +escape(article.title)+'</h1>'+image+'<p>'+escape(article.excerpt)+'</p>'+markdown(article.body,route)+'</article></html>'});
          return;
        }
        asJSON(response,404,{error:'Ação desconhecida.'}); return;
      }
      if (!['GET','HEAD'].includes(method)) { send(response,405,'Method not allowed','text/plain; charset=utf-8'); return; }
      if (path.startsWith('/insights-media/')) {
        const key = path.slice('/insights-media/'.length);
        if (!keyPattern.test(key)) { send(response,404,'Not found'); return; }
        const state = await store.read();
        const isVisible = visibleArticles(state,now(),release).some(a=>[a.cover.src,a.cover.small].includes(path));
        const identity = isVisible ? undefined : (await authenticate(request) ?? undefined);
        const asset = isVisible || identity ? await store.media(key,identity) : null;
        if (!asset || !['image/png','image/jpeg','image/webp'].includes(asset.type)) { send(response,404,'Not found'); return; }
        send(response,200,method==='HEAD'?'':asset.bytes,asset.type);
        return;
      }
      if (path===(release?'':previewBase)+'/insights-sitemap.xml' || (release && path==='/sitemap.xml')) {
        if (!release) { send(response,404,'Not found'); return; }
        const state = await store.read();
        send(response,200,sitemapDocument(state,now(),path==='/sitemap.xml'),
          'application/xml; charset=utf-8','public, max-age=0, s-maxage=30',state.policy.releaseEnabled);
        return;
      }
      const route = resolveRoute(path,release);
      if (!route || route.id!=='blog') { send(response,404,'Not found'); return; }
      const state = await store.read();
      const page = renderInsights(state,route,url.searchParams,release?productionOrigin:origin,now());
      const indexable = release && state.policy.releaseEnabled && page.status===200 && !url.searchParams.has('q') && !url.searchParams.has('category');
      send(response,page.status,method==='HEAD'?'':documentFor(shells,route,page),undefined,
        indexable?'public, max-age=0, s-maxage=30':'private, no-store',indexable);
    } catch (error) {
      const message=error instanceof Error ? error.message : '';
      const known = /^(?:Invalid|Article is incomplete|Publisher role required|Revision conflict|Idempotency key|Slug already exists|Upload cover|Choose a future|Nonexistent or ambiguous|Image must|Send JSON|Payload too large|Unexpected token|Unexpected end)/.test(message);
      const status = message==='Payload too large' ? 413 : message.startsWith('Publisher role') ? 403
        : message.startsWith('Revision conflict') ? 409 : known ? 400 : 503;
      if (path.startsWith(panelPath)) asJSON(response,status,{error:known ? message : 'Serviço editorial indisponível.'});
      else send(response,503,'Editorial service unavailable','text/plain; charset=utf-8');
    } finally {
      if (process.env.VERCEL && process.env.VELKS_EDITORIAL_STRUCTURED_LOGS==='1')
        console.info(JSON.stringify({event:'editorial_request',area:path.startsWith(panelPath)?'panel':'reading',status:response.statusCode,ms:Date.now()-started}));
    }
  };
}

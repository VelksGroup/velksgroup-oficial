import { validateArticle, type EditorialState } from './model.ts';
import { applyMutation, imageType, type Identity, type Store } from './store.ts';

type Settings = { origin:string; key:string; readerEmail:string; readerPassword:string };
export function remoteSettings(env=process.env):Settings|null {
  const ref = env.VELKS_EDITORIAL_SUPABASE_TEST_REF;
  const key = env.VELKS_EDITORIAL_SUPABASE_PUBLISHABLE_KEY;
  const readerEmail = env.VELKS_EDITORIAL_READER_EMAIL;
  const readerPassword = env.VELKS_EDITORIAL_READER_PASSWORD;
  if (env.VELKS_EDITORIAL_ENVIRONMENT!=='test' || !ref || !/^[a-z0-9]{20}$/.test(ref) || !key || !readerEmail || !readerPassword) return null;
  const settings = {origin:'https://'+ref+'.supabase.co',key,readerEmail,readerPassword};
  if (key.startsWith('sb_publishable_')) return settings;
  try {
    const data = JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString('utf8'));
    return data.role==='anon' && data.ref===ref ? settings : null;
  } catch { return null; }
}

async function call(settings:Settings,path:string,token?:string,options:RequestInit={}) {
  const headers = new Headers(options.headers);
  headers.set('apikey',settings.key);
  if (token) headers.set('Authorization','Bearer '+token);
  return fetch(settings.origin+path,{...options,headers,redirect:'error',signal:AbortSignal.timeout(7000)});
}

async function rpc(settings:Settings,name:string,token?:string,body:unknown={}) {
  const response = await call(settings,'/rest/v1/rpc/'+name,token,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  });
  if (!response.ok) throw new Error('Editorial database rejected the request');
  return response.json();
}

export async function authenticateRemote(settings:Settings, token:string):Promise<Identity|null> {
  if (!token || token.length>7500) return null;
  const response = await call(settings,'/auth/v1/user',token);
  if (!response.ok) return null;
  const user = await response.json();
  const role = await rpc(settings,'velks_editorial_role',token);
  return typeof user.id==='string' && (role==='editor'||role==='publisher') ? {actor:user.id,role,token} : null;
}

async function passwordToken(settings:Settings,email:string,password:string) {
  const response = await call(settings,'/auth/v1/token?grant_type=password',undefined,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password}),
  });
  if (!response.ok) return null;
  const result = await response.json();
  const token = typeof result.access_token==='string' ? result.access_token : '';
  return token ? {token,maxAge:Math.min(Number(result.expires_in)||900,1800)} : null;
}

export async function signInRemote(settings:Settings,email:string,password:string) {
  const session = await passwordToken(settings,email,password);
  return session && await authenticateRemote(settings,session.token) ? session : null;
}

export function remoteStore(settings:Settings):Store {
  let reader:{token:string;expires:number}|undefined;
  let signingIn:Promise<string>|undefined;
  async function readerToken() {
    if (reader && reader.expires>Date.now()) return reader.token;
    signingIn ??= (async()=>{
      const session=await passwordToken(settings,settings.readerEmail,settings.readerPassword);
      if (!session || await rpc(settings,'velks_editorial_role',session.token)!=='reader') throw new Error('Editorial reader role required');
      reader={token:session.token,expires:Date.now()+Math.max(10,session.maxAge-60)*1000};
      return reader.token;
    })().finally(()=>{ signingIn=undefined; });
    return signingIn;
  }
  async function row(identity?:Identity) {
    const value = await rpc(settings,'velks_editorial_read',identity?.token ?? await readerToken());
    if (!value || !Array.isArray(value.state?.articles)) throw new Error('Invalid editorial data');
    for (const article of value.state.articles) validateArticle(article,article.status==='draft'||article.status==='archived');
    return value as {version:number;state:EditorialState};
  }
  return {
    available:true,
    read:async identity=>(await row(identity)).state,
    apply:async(request,identity,now)=>{
      const {version,state} = await row(identity);
      const next = applyMutation(state,request,identity,now);
      if (JSON.stringify(next)===JSON.stringify(state)) return next;
      const audit = next.audit.slice(state.audit.length);
      await rpc(settings,'velks_editorial_commit',identity.token,{expected:version,article_data:next.articles,
        next_policy:next.policy,events:audit.map(({action,groupId,locale,revision})=>({action,groupId,locale,revision}))});
      return (await row(identity)).state;
    },
    media:async(key,identity)=>{
      const response = await call(settings,'/storage/v1/object/authenticated/velks-editorial/'+key,identity?.token ?? await readerToken());
      if (response.status===400 || response.status===404 || response.status===403) return null;
      if (!response.ok) throw new Error('Editorial storage unavailable');
      return {type:response.headers.get('content-type') ?? '',bytes:Buffer.from(await response.arrayBuffer())};
    },
    upload:async(bytes,mime,identity)=>{
      const {key,type} = imageType(bytes,mime);
      const response = await call(settings,'/storage/v1/object/velks-editorial/'+key,identity.token,{
        method:'POST',headers:{'Content-Type':type,'x-upsert':'false'},body:new Uint8Array(bytes),
      });
      if (!response.ok && response.status!==409) throw new Error('Editorial upload failed');
      return '/insights-media/'+key;
    },
  };
}

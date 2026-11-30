import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { editorialPolicy, validateArticle, type Article, type EditorialState, type Policy } from './model.ts';
import { seededState } from './seed.ts';

export type Identity = { actor:string; role:'editor'|'publisher'; token?:string };
export type Media = {bytes:Buffer; type:string};
export type Store = {
  read:(identity?:Identity)=>Promise<EditorialState>;
  apply:(request:unknown, identity:Identity, now:number)=>Promise<EditorialState>;
  media:(key:string, identity?:Identity)=>Promise<Media|null>;
  upload:(bytes:Buffer, mime:string, identity:Identity)=>Promise<string>;
  available:boolean;
};

export type Mutation = { action:'save'; articles:unknown[]; revisions?:Record<string,number> }
  | { action:'schedule'|'publish'|'unpublish'|'archive'; groupId:string; locale:Article['locale']; revision:number; schedule?:string }
  | { action:'policy'; policy:Policy };
export const articleKey = (row:Pick<Article,'groupId'|'locale'>) => row.groupId+':'+row.locale;

export function lisbonTime(value:string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) throw new Error('Invalid Lisbon date');
  const nominal = Date.parse(value+'Z');
  if (!Number.isFinite(nominal)) throw new Error('Invalid Lisbon date');
  const fmt = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
  const matches = [-2,-1,0,1,2].map(offset=>nominal+offset*3600000).filter(ts=>fmt.format(ts).replace(' ','T')===value);
  if (matches.length!==1) throw new Error('Nonexistent or ambiguous Lisbon time');
  return matches[0];
}

export function imageType(bytes:Buffer, claimed:string) {
  if (bytes.length<32 || bytes.length>2_000_000) throw new Error('Image must be between 32 bytes and 2 MB');
  const png = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    && bytes.toString('ascii',12,16)==='IHDR' && bytes.readUInt32BE(16)>0 && bytes.readUInt32BE(16)<=8192
    && bytes.readUInt32BE(20)>0 && bytes.readUInt32BE(20)<=8192;
  const jpg = bytes[0]===255 && bytes[1]===216 && bytes[2]===255 && bytes.at(-2)===255 && bytes.at(-1)===217;
  const webp = bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP'
    && bytes.readUInt32LE(4)+8===bytes.length && ['VP8 ','VP8L','VP8X'].includes(bytes.toString('ascii',12,16));
  const understood = png ? ['image/png','png'] : jpg ? ['image/jpeg','jpg'] : webp ? ['image/webp','webp'] : null;
  if (!understood || claimed!==understood[0]) throw new Error('Image must match PNG, JPEG or WebP MIME');
  return {type:understood[0],key:createHash('sha256').update(bytes).digest('hex')+'.'+understood[1]};
}

export function applyMutation(previous:EditorialState, raw:unknown, identity:Identity, now:number):EditorialState {
  if (!raw || typeof raw!=='object') throw new Error('Invalid action');
  const request = raw as Mutation;
  const state = structuredClone(previous);
  const at = new Date(now).toISOString();
  const audit = (action:string, row?:Article) => state.audit.push({
    at,actor:identity.actor,action,...(row ? {groupId:row.groupId,locale:row.locale,revision:row.revision} : {}),
  });
  if (request.action==='policy') {
    if (identity.role!=='publisher') throw new Error('Publisher role required');
    if (typeof request.policy?.autopublish!=='boolean' || typeof request.policy?.releaseEnabled!=='boolean') throw new Error('Invalid policy');
    if (request.policy.autopublish!==state.policy.autopublish) {
      for (const row of state.articles) {
        if (row.status!=='scheduled' || !row.scheduledAt || Date.parse(row.scheduledAt)>now) continue;
        if (state.policy.autopublish) {
          row.publishedAt=row.scheduledAt;
          row.status='published';
          row.updatedAt=row.publishedAt;
        } else {
          row.status='draft';
          row.updatedAt=at;
        }
        row.revision++;
        row.scheduledAt=null;
        audit(row.status==='published'?'auto-publish':'expired-schedule',row);
      }
    }
    state.policy = {autopublish:request.policy.autopublish,releaseEnabled:request.policy.releaseEnabled};
    audit('policy');
    return state;
  }
  if (request.action==='save') {
    if (!Array.isArray(request.articles) || !request.articles.length || request.articles.length>12) throw new Error('Invalid import batch');
    for (const input of request.articles) {
      const row = validateArticle(input,true);
      const key = articleKey(row);
      const current = state.articles.find(item=>articleKey(item)===key);
      const sameRequest = state.articles.find(item=>item.idempotencyKey===row.idempotencyKey);
      if (sameRequest && articleKey(sameRequest)!==key) throw new Error('Idempotency key already used');
      if (current && JSON.stringify(row)===JSON.stringify(validateArticle(current,true))) continue;
      if (state.articles.some(item=>item.locale===row.locale && item.slug===row.slug && articleKey(item)!==key)) throw new Error('Slug already exists');
      if (current && current.slug!==row.slug && (current.publishedAt || current.status==='scheduled')) throw new Error('Invalid slug change for an article with a published or scheduled address');
      if (current && request.revisions?.[key]!==current.revision) throw new Error('Revision conflict. Reopen the article.');
      if (current && (current.status==='published' || current.status==='scheduled') && identity.role!=='publisher') throw new Error('Publisher role required');
      if (current && (current.status==='published' || current.status==='scheduled')) validateArticle(row);
      const updated:Article = {...row,status:current?.status ?? 'draft',scheduledAt:current?.scheduledAt ?? null,
        publishedAt:current?.publishedAt ?? null,updatedAt:at,revision:(current?.revision ?? 0)+1};
      if (current) state.articles[state.articles.indexOf(current)] = updated; else state.articles.push(updated);
      audit('save',updated);
    }
    return state;
  }
  if (!['schedule','publish','unpublish','archive'].includes(request.action)) throw new Error('Invalid action');
  if (identity.role!=='publisher') throw new Error('Publisher role required');
  const row = state.articles.find(item=>item.groupId===request.groupId && item.locale===request.locale);
  if (!row || row.revision!==request.revision) throw new Error('Revision conflict. Reopen the article.');
  if (request.action==='publish' || request.action==='schedule') validateArticle(row);
  if (request.action==='schedule') {
    const due=lisbonTime(request.schedule ?? '');
    if (due<=now) throw new Error('Choose a future Lisbon time');
    row.scheduledAt = new Date(due).toISOString();
    row.status='scheduled';
  } else {
    row.scheduledAt=null;
    if (request.action==='publish') row.publishedAt=row.publishedAt ?? at;
    row.status=request.action==='publish'?'published':request.action==='archive'?'archived':'draft';
  }
  row.updatedAt=at;
  row.revision++;
  audit(request.action,row);
  return state;
}

export function localStore(filename:string):Store {
  mkdirSync(dirname(filename),{recursive:true});
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS editorial (id INTEGER PRIMARY KEY CHECK(id=1), document TEXT NOT NULL); CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL)');
  db.prepare('insert or ignore into editorial values(1, ?)').run(JSON.stringify(seededState()));
  const read = ():EditorialState => JSON.parse(String(db.prepare('select document from editorial where id=1').get()?.document));
  return {
    available:true,
    read:async()=>read(),
    apply:async(request,identity,now)=>{
      db.exec('BEGIN IMMEDIATE');
      try {
        const next=applyMutation(read(),request,identity,now);
        if (next.articles.some(row=>(row.status==='published'||row.status==='scheduled')
          && [row.cover.src,row.cover.small].some(value=>value?.startsWith('/insights-media/') && !db.prepare('select 1 from media where id=?').get(value.slice('/insights-media/'.length))))) throw new Error('Upload cover before publication');
        db.prepare('update editorial set document=? where id=1').run(JSON.stringify(next));
        db.exec('COMMIT');
        return next;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    media:async key=>{
      const row = db.prepare('select mime,bytes from media where id=?').get(key);
      return row ? {type:String(row.mime),bytes:Buffer.from(row.bytes as Uint8Array)} : null;
    },
    upload:async(bytes,mime)=>{
      const {key,type} = imageType(bytes,mime);
      db.prepare('insert or ignore into media values(?,?,?)').run(key,type,bytes);
      return '/insights-media/'+key;
    },
  };
}

export const previewSeedStore:Store = {
  available:false,
  read:async()=>({...seededState(),policy:{...editorialPolicy}}),
  apply:async()=>{throw new Error('Editorial storage is not configured');},
  media:async()=>null,
  upload:async()=>{throw new Error('Editorial storage is not configured');},
};

import { locales, type Locale } from '../../src/rebranding/international.ts';
import { catalogue } from '../../src/rebranding/showroomContent.ts';
import { editorialSlugPattern } from '../../src/rebranding/routes.ts';
import type { ServiceId } from '../../src/rebranding/showroomContent.ts';
import { editorialProjectOptions, type EditorialProjectOption } from '../../src/rebranding/editorialCopy.ts';
import type { ProductId } from '../../src/rebranding/productContent.ts';

export const categories = ['web','marketing','ai','software','brand','strategy'] as const;
export type Category = typeof categories[number];
export const statuses = ['draft','scheduled','published','archived'] as const;
export type Status = typeof statuses[number];
export type Source = { title:string; url:string; accessedAt:string };
export type Cover = { src:string; small?:string; alt:string };
export type ArticleInput = {
  groupId:string; locale:Locale; slug:string; title:string; excerpt:string; body:string;
  category:Category; tags:string[]; author:'velks-editorial'; cover:Cover;
  metaTitle:string; metaDescription:string; sources:Source[];
  serviceIds:ServiceId[]; productIds:ProductId[]; cta:EditorialProjectOption;
  idempotencyKey:string;
};
export type Article = ArticleInput & {
  status:Status; scheduledAt:string|null; publishedAt:string|null; updatedAt:string; revision:number;
};
export type Policy = { releaseEnabled:boolean; autopublish:boolean };
export type EditorialState = {
  articles:Article[]; policy:Policy; audit:{at:string; actor:string; action:string; groupId?:string; locale?:Locale; revision?:number}[];
};

export const editorialPolicy:Policy = { releaseEnabled:false, autopublish:false };
export const dateTime = (value:unknown) => typeof value==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)
  && Number.isFinite(Date.parse(value));
export const coverPath = (value:unknown):value is string => typeof value==='string'
  && /^(?:\/insights\/covers\/(?:website-social|workwear|acquisition|after-hours-calls|nfc-reviews|small-business-ai|website-cost|shopfront-signage|search-discoverability|local-service-area|business-cards-nfc-paper|appointment-rescheduling|ads-qualified-enquiries|workwear-logo-techniques|freelance-ai-prospecting)-(?:640|1600)\.webp|\/insights-media\/[a-f0-9]{64}\.(?:webp|jpg|png))$/.test(value);

export function safeHttps(value:string) {
  try {
    const url = new URL(value);
    return url.protocol==='https:' && !url.username && !url.password && !url.port ? url.href : null;
  } catch { return null; }
}

function contentText(value:unknown, limit:number) {
  return typeof value==='string' && value.trim().length>0 && value.length<=limit
    && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
}

const knownProducts:readonly ProductId[] = ['tshirt','sweatshirt','jacket','apparelEnquiry','workTrousers','headwear','reviewPlate','nfcCard','businessCard','banner','windowVinyl','indoorSignage'];

export function validateArticle(value:unknown, allowIncomplete = false): ArticleInput {
  if (!value || typeof value!=='object') throw new Error('Invalid article');
  const row = value as ArticleInput;
  const field = (key:keyof ArticleInput, limit:number) => contentText(row[key],limit);
  const locale = locales.includes(row.locale);
  const slug = typeof row.slug==='string' && row.slug.length<=96 && editorialSlugPattern.test(row.slug);
  if (!locale || !slug || !field('groupId',96) || !editorialSlugPattern.test(row.groupId)
    || !field('title',160) || !field('excerpt',380) || !field('body',50000)
    || !field('metaTitle',160) || !field('metaDescription',320) || !field('idempotencyKey',180)
    || !/^[a-z0-9][a-z0-9:._-]*$/i.test(row.idempotencyKey) || row.author!=='velks-editorial'
    || !categories.includes(row.category) || !editorialProjectOptions.includes(row.cta)) throw new Error('Invalid article fields');
  const cover = row.cover;
  const draftCover = allowIncomplete && cover?.src==='' && !cover.small;
  if (!cover || (!draftCover && (!coverPath(cover.src) || !contentText(cover.alt,240)))
    || (cover.small && !coverPath(cover.small))) throw new Error('Invalid cover');
  const tags = row.tags;
  if (!Array.isArray(tags) || tags.length>8 || !tags.every(value=>contentText(value,55))) throw new Error('Invalid tags');
  if (!Array.isArray(row.sources) || row.sources.length>16 || (!allowIncomplete && !row.sources.length)
    || !row.sources.every(item=>item && contentText(item.title,200) && contentText(item.url,700) && safeHttps(item.url) && /^\d{4}-\d\d-\d\d$/.test(item.accessedAt)
      && Number.isFinite(Date.parse(item.accessedAt)) && new Date(item.accessedAt).toISOString().slice(0,10)===item.accessedAt)) throw new Error('Invalid sources');
  if (!Array.isArray(row.serviceIds) || row.serviceIds.length>8 || !row.serviceIds.every(id=>Object.hasOwn(catalogue,id))
    || !Array.isArray(row.productIds) || row.productIds.length>8 || !row.productIds.every(id=>knownProducts.includes(id))) throw new Error('Invalid catalogue references');
  if (!allowIncomplete && (!/^## /m.test(row.body) || words(row.body)<180)) throw new Error('Article is incomplete');
  return {
    groupId:row.groupId, locale:row.locale, slug:row.slug, title:row.title.trim(), excerpt:row.excerpt.trim(),
    body:row.body.trim(), category:row.category, tags:row.tags, author:row.author,
    cover:{src:cover.src, ...(cover.small ? {small:cover.small} : {}), alt:String(cover.alt ?? '').trim()},
    metaTitle:row.metaTitle.trim(), metaDescription:row.metaDescription.trim(),
    sources:row.sources.map(({title,url,accessedAt})=>({title,url,accessedAt})), serviceIds:row.serviceIds,
    productIds:row.productIds, cta:row.cta, idempotencyKey:row.idempotencyKey,
  };
}

export function words(body:string) {
  return body.replace(/\[(.*?)\]\([^)]+\)/g,'$1').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export function visibleArticles(state:EditorialState, now:number, release = false) {
  if (release && !state.policy.releaseEnabled) return [];
  return state.articles.flatMap(article=>{
    const when = article.status==='published' ? article.publishedAt
      : article.status==='scheduled' && state.policy.autopublish ? article.scheduledAt : null;
    return when && Date.parse(when)<=now ? [{...article,publishedAt:when,updatedAt:article.updatedAt>when?article.updatedAt:when}] : [];
  }).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

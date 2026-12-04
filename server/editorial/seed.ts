import { locales } from '../../src/rebranding/international.ts';
import { editorialPolicy, validateArticle, type Article, type ArticleInput, type EditorialState } from './model.ts';
import { websiteCopy } from './seed/website.ts';
import { workwearCopy } from './seed/workwear.ts';
import { acquisitionCopy } from './seed/acquisition.ts';
import { callsArticles } from './seed/after-hours-calls.ts';
import { nfcArticles } from './seed/nfc-reviews.ts';
import { automationArticles } from './seed/small-business-ai.ts';
import { december04Articles, december04Edition } from './seed/december-04.ts';
import { december01Articles, december01Edition } from './seed/december-01.ts';
import { releaseArticles, releaseEdition } from './seed/release.ts';

const edition = '2026-11-28T00:00:00.000Z';
const sources = {
  search:'https://developers.google.com/search/docs/fundamentals/seo-starter-guide',
  textiles:'https://europa.eu/youreurope/business/product-rules-compliance/textiles-and-footwear/textile-label/index_en.htm',
  protection:'https://single-market-economy.ec.europa.eu/sectors/mechanical-engineering/personal-protective-equipment-ppe_en',
  zaask:'https://www.zaask.pt/prestadores-de-servico',
  maps:'https://support.google.com/business/answer/2721884?hl=en',
};
const references = {
  'pt-PT':['Google Search Central: Guia de SEO','Your Europe: Etiquetagem têxtil','Comissão Europeia: Equipamentos de proteção individual','Zaask: Funcionamento para profissionais','Google: Informações nos perfis de empresa'],
  en:['Google Search Central: SEO Starter Guide','Your Europe: Textile labels','European Commission: Personal protective equipment','Zaask: How it works for professionals','Google: Information in business profiles'],
  fr:['Google Search Central : Guide SEO','Your Europe : Étiquetage des textiles','Commission européenne : Équipements de protection individuelle','Zaask : Fonctionnement pour les professionnels','Google : Informations des fiches d’établissement'],
  es:['Google Search Central: Guía de SEO','Your Europe: Etiquetado textil','Comisión Europea: Equipos de protección individual','Zaask: Funcionamiento para profesionales','Google: Información en los perfiles de empresa'],
} as const;

const topics = [
  {groupId:'website-social', category:'web', copy:websiteCopy, links:[0], serviceIds:['web','social'], productIds:[], cta:'web'},
  {groupId:'workwear', category:'brand', copy:workwearCopy, links:[1,2], serviceIds:['brand'], productIds:['apparelEnquiry','tshirt'], cta:'apparel'},
  {groupId:'acquisition', category:'strategy', copy:acquisitionCopy, links:[3,4,0], serviceIds:['profile','web'], productIds:[], cta:'profile'},
] as const;

const firstEdition:Article[] = topics.flatMap(topic=>locales.map(locale=>{
  const {alt,...copy} = topic.copy[locale];
  const row:ArticleInput = {
    ...copy, groupId:topic.groupId, locale, category:topic.category, tags:[],
    author:'velks-editorial', idempotencyKey:'seed:' + topic.groupId + ':' + locale,
    cover:{src:'/insights/covers/'+topic.groupId+'-1600.webp',small:'/insights/covers/'+topic.groupId+'-640.webp',alt},
    metaTitle:copy.title + ' | VELKS Insights', metaDescription:copy.excerpt,
    sources:topic.links.map(index=>({ title:references[locale][index], url:Object.values(sources)[index], accessedAt:edition.slice(0,10) })),
    serviceIds:[...topic.serviceIds], productIds:[...topic.productIds], cta:topic.cta,
  };
  return {...validateArticle(row),status:'published',publishedAt:edition,updatedAt:edition,scheduledAt:null,revision:1};
}));

const expansionDate = '2026-11-28T22:22:00.000Z';
export const seedArticles:Article[] = [
  ...firstEdition,
  ...[...callsArticles, ...nfcArticles, ...automationArticles].map(row=>({
    ...validateArticle(row), status:'published' as const, publishedAt:expansionDate,
    updatedAt:expansionDate, scheduledAt:null, revision:1,
  })),
  ...releaseArticles.map(row=>({
    ...validateArticle(row), status:'published' as const, publishedAt:releaseEdition,
    updatedAt:releaseEdition, scheduledAt:null, revision:1,
  })),
  ...december01Articles.map(row=>({
    ...validateArticle(row), status:'published' as const, publishedAt:december01Edition,
    updatedAt:december01Edition, scheduledAt:null, revision:1,
  })),
  ...december04Articles.map(row=>({
    ...validateArticle(row), status:'published' as const, publishedAt:december04Edition,
    updatedAt:december04Edition, scheduledAt:null, revision:1,
  })),
];

export function seededState():EditorialState {
  return {articles:structuredClone(seedArticles),policy:{...editorialPolicy},audit:[]};
}

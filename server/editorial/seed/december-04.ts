import { locales, type Locale } from '../../../src/rebranding/international.ts';
import type { ArticleInput } from '../model.ts';
import { dailyDrafts as pt } from './december-04.pt.ts';
import { dailyDrafts as en } from './december-04.en.ts';
import { dailyDrafts as fr } from './december-04.fr.ts';
import { dailyDrafts as es } from './december-04.es.ts';

export const december04Edition = '2026-12-04T13:19:06.000Z';
const drafts = { 'pt-PT': pt, en, fr, es };
const localProspectingSources: Record<Locale, readonly [string, string]> = {
  'pt-PT': ['Diário da República · Lei n.º 41/2004, artigo 13.º-A', 'https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2004-106523049-183878511'],
  en: ['UK ICO · Plan direct marketing', 'https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/direct-marketing-guidance/plan-direct-marketing/'],
  fr: ['CNIL · Prospection et automate d’appel', 'https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel'],
  es: ['AEPD · Publicidad no deseada y llamadas comerciales', 'https://www.aepd.es/preguntas-frecuentes/5-publicidad-no-deseada'],
};

const topics = [
  {
    id: 'ads-qualified-enquiries', category: 'marketing', cta: 'web',
    serviceIds: ['paid', 'web', 'management'], productIds: [],
    sources: [
      ['Google Ads Help · Search terms report', 'https://support.google.com/google-ads/answer/2472708'],
      ['Google Ads Help · Qualified and converted lead goals', 'https://support.google.com/google-ads/answer/11021502'],
    ],
  },
  {
    id: 'workwear-logo-techniques', category: 'brand', cta: 'apparel',
    serviceIds: ['brand'], productIds: ['apparelEnquiry', 'tshirt', 'sweatshirt'],
    sources: [
      ['STAHLS’ · Dye migration handbook', 'https://assets.stahls.com/stahls/content/pdf/ebooks/Stahls-Dye-Migration-Handbook.pdf'],
      ['Madeira · Embroidering functional wear', 'https://www.madeira.com/fileadmin/user_upload/Content_Images/PRESSE/Challenges_embroidering_functional_wear_EMB_DECO_World_2020.pdf'],
      ['STAHLS’ · Screen printed transfers', 'https://www.stahls.com/inktra-screen-printed-transfers'],
    ],
  },
  {
    id: 'freelance-ai-prospecting', category: 'strategy', cta: 'management',
    serviceIds: ['management'], productIds: [],
    sources: [
      ['EUR-Lex · GDPR, Articles 5 and 21', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679'],
      ['EUR-Lex · AI Act, Article 50', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32024R1689'],
    ],
  },
] as const;

export const december04Articles: ArticleInput[] = topics.flatMap((topic,index) => locales.map(locale => {
  const { alt, ...copy } = drafts[locale][index];
  const base = '/insights/covers/' + topic.id;
  const sources = topic.id === 'freelance-ai-prospecting'
    ? [localProspectingSources[locale], ...topic.sources]
    : topic.sources;
  return {
    ...copy, locale, groupId:topic.id, category:topic.category, cta:topic.cta,
    serviceIds:[...topic.serviceIds], productIds:[...topic.productIds],
    author:'velks-editorial', idempotencyKey:'seed:'+topic.id+':'+locale,
    cover:{src:base+'-1600.webp',small:base+'-640.webp',alt},
    metaDescription:copy.excerpt,
    sources:sources.map(([title,url])=>({title,url,accessedAt:december04Edition.slice(0,10)})),
  };
}));

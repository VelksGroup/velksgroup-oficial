import { locales } from '../../../src/rebranding/international.ts';
import type { ArticleInput } from '../model.ts';
import { releaseDrafts as pt } from './release.pt.ts';
import { releaseDrafts as en } from './release.en.ts';
import { releaseDrafts as fr } from './release.fr.ts';
import { releaseDrafts as es } from './release.es.ts';

export const releaseEdition = '2026-11-29T20:20:00.000Z';
const drafts = { 'pt-PT': pt, en, fr, es };
const topics = [
  {
    id: 'website-cost', category: 'web', cta: 'web',
    serviceIds: ['web','ecommerce','web3d'], productIds: [],
    sources: [
      ['W3C WAI · Introduction to Web Accessibility','https://www.w3.org/WAI/fundamentals/accessibility-intro/'],
      ['MDN · Why web performance is important','https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/why_web_performance'],
    ],
  },
  {
    id: 'shopfront-signage', category: 'brand', cta: 'signage',
    serviceIds: ['brand'], productIds: ['banner','windowVinyl','indoorSignage'],
    sources: [
      ['3M · Window and Glass Graphics','https://www.3m.com/3M/en_US/graphics-signage-us/applications/windows-and-glass/'],
      ['3M · Application: Signage','https://multimedia.3m.com/mws/media/2419610O/3m-instruction-bulletin-application-signage-ra-pdf.pdf'],
    ],
  },
  {
    id: 'search-discoverability', category: 'strategy', cta: 'web',
    serviceIds: ['web','profile','social'], productIds: [],
    sources: [
      ['Google Search Central · SEO Starter Guide','https://developers.google.com/search/docs/fundamentals/seo-starter-guide'],
      ['Google Search Central · AI features and your website','https://developers.google.com/search/docs/appearance/ai-features'],
      ['Google Search Central · Google-Extended','https://developers.google.com/crawling/docs/google-extended'],
      ['Google Search Console · Get started','https://support.google.com/webmasters/answer/9008080'],
      ['OpenAI · Overview of bots','https://developers.openai.com/api/docs/bots'],
    ],
  },
] as const;

export const releaseArticles: ArticleInput[] = topics.flatMap((topic,index) => locales.map(locale => {
  const { alt, ...copy } = drafts[locale][index];
  const base = '/insights/covers/'+topic.id;
  return {
    ...copy, locale, groupId:topic.id, category:topic.category, cta:topic.cta,
    serviceIds:[...topic.serviceIds], productIds:[...topic.productIds],
    author:'velks-editorial', idempotencyKey:'seed:'+topic.id+':'+locale,
    cover:{src:base+'-1600.webp',small:base+'-640.webp',alt},
    metaTitle: copy.title+' | VELKS Insights', metaDescription:copy.excerpt,
    sources:topic.sources.map(([title,url])=>({title,url,accessedAt:releaseEdition.slice(0,10)})),
  };
}));

import { locales } from '../../../src/rebranding/international.ts';
import type { ArticleInput } from '../model.ts';
import { dailyDrafts as pt } from './december-01.pt.ts';
import { dailyDrafts as en } from './december-01.en.ts';
import { dailyDrafts as fr } from './december-01.fr.ts';
import { dailyDrafts as es } from './december-01.es.ts';

export const december01Edition = '2026-12-01T16:32:33.000Z';
const drafts = { 'pt-PT': pt, en, fr, es };
const topics = [
  {
    id: 'local-service-area', category: 'marketing', cta: 'profile',
    serviceIds: ['profile', 'web'], productIds: [],
    sources: [
      ['Google Business Profile · Service areas', 'https://support.google.com/business/answer/9157481'],
      ['Google Business Profile · Edit your profile', 'https://support.google.com/business/answer/3039617'],
    ],
  },
  {
    id: 'business-cards-nfc-paper', category: 'brand', cta: 'stationery',
    serviceIds: ['brand'], productIds: ['businessCard', 'nfcCard', 'reviewPlate'],
    sources: [
      ['NFC Forum · NFC Technology', 'https://nfc-forum.org/learn/NFC-technology/'],
      ['NFC Forum · Cross-platform NFC Tag UX', 'https://nfc-forum.org/uploads/specifications/NFCForum-AD-CPUX-1.1.pdf#page=23'],
    ],
  },
  {
    id: 'appointment-rescheduling', category: 'strategy', cta: 'management',
    serviceIds: ['management', 'receptionist'], productIds: [],
    sources: [
      ['Microsoft Learn · Shared Bookings scheduling policies', 'https://learn.microsoft.com/en-us/microsoft-365/bookings/set-scheduling-policies?view=o365-worldwide'],
      ['Microsoft Learn · Allowing customers to manage bookings', 'https://learn.microsoft.com/en-us/microsoft-365/bookings/customers-manage-booking?view=o365-worldwide'],
    ],
  },
] as const;

export const december01Articles: ArticleInput[] = topics.flatMap((topic,index) => locales.map(locale => {
  const { alt, ...copy } = drafts[locale][index];
  const base = '/insights/covers/' + topic.id;
  return {
    ...copy, locale, groupId:topic.id, category:topic.category, cta:topic.cta, tags:[],
    serviceIds:[...topic.serviceIds], productIds:[...topic.productIds],
    author:'velks-editorial', idempotencyKey:'seed:'+topic.id+':'+locale,
    cover:{src:base+'-1600.webp',small:base+'-640.webp',alt},
    metaTitle:copy.title+' | VELKS Insights', metaDescription:copy.excerpt,
    sources:topic.sources.map(([title,url])=>({title,url,accessedAt:december01Edition.slice(0,10)})),
  };
}));

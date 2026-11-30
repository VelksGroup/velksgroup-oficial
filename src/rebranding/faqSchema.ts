import type { Locale } from './international';
import { productionOrigin } from './international';
import { localizedPath } from './routes';
import { faqGroups } from './faqContent';
import { faqMeta, faqUpdated } from './faqMetadata';
import { organization } from './routeMetadata';

export function faqStructuredData(locale:Locale, release:boolean, origin:string) {
  const url=new URL(localizedPath('faq',locale,release)!,release ? productionOrigin : origin).href;
  const publisher=organization(locale);
  const website={ '@type':'WebSite', '@id':productionOrigin+'/#website', url:productionOrigin+'/', name:'VELKS Group', publisher:{'@id':publisher['@id']} };
  const copy=faqMeta[locale];
  return {
    '@context':'https://schema.org',
    '@graph':[
      { ...publisher, '@context':undefined }, website,
      { '@type':'FAQPage', '@id':url+'#webpage', url, name:copy.title, description:copy.description,
        inLanguage:locale, dateModified:faqUpdated, isPartOf:{'@id':website['@id']}, about:{'@id':publisher['@id']},
        mainEntity:faqGroups(locale,release).flatMap(({entries})=>entries.map(item=>({
          '@type':'Question', name:item.question, acceptedAnswer:{'@type':'Answer',text:item.answer},
        }))),
      },
    ],
  };
}

import { academyPrivacy } from './academyPrivacyCopy';
import { footerIdentity } from './footerIdentity';
import { faqMeta } from './faqMetadata';
import { aboutMeta, aboutSocialImage, aboutSocialWidth, aboutSocialHeight } from './aboutMetadata';
import { institutionalImage, institutionalImageAlt } from './shareIdentity';
import { velksProfiles } from './velksProfiles';
import { productionOrigin } from './international';
import { homeMetadata } from './previewMetadata';
import { editorialCopy } from './editorialCopy';
import { isOperation, operationsDescription } from './operations/operationsMeta';
import { acquisitionMetadata, isAcquisitionService } from './acquisitionMeta';
import { getShowroom } from './showroomContent';
import { familyMeta } from './serviceFamilyMeta';
import { websitesCopy } from './websitesCopy';
import { studioCopy } from './studioCopy';
import { velksContacts } from '../velksContacts';
import { pages, alternatesFor, canonicalFor, localizedPath, type Route } from './routes';

const technicalTitles = {
  'pt-PT': { stock:'App Estoque AI para gestão de stock', visualizer:'VELKS AI Visualizer 3D para empresas' },
  en: { stock:'App Estoque AI for inventory management', visualizer:'VELKS AI Visualizer 3D for businesses' },
  fr: { stock:'App Estoque AI pour la gestion des stocks', visualizer:'VELKS AI Visualizer 3D pour les entreprises' },
  es: { stock:'App Estoque AI para gestión de existencias', visualizer:'VELKS AI Visualizer 3D para empresas y profesionales' },
} as const;

export function metadataFor({ id, locale }: Route) {
  const home = homeMetadata[locale];
  const key = pages[id].metadata;
  if (key === 'about') return { ...home, title:aboutMeta[locale].title+' | VELKS Group', description:aboutMeta[locale].description };
  if (key === 'faq') return { ...home, title:faqMeta[locale].title+' | VELKS Group', description:faqMeta[locale].description };
  if (key === 'blog') return { ...home, title:'VELKS Insights | VELKS Group', description:editorialCopy[locale].description };
  if (key === 'websites') {
    const { title, description } = websitesCopy[locale];
    return { ...home, title, description };
  }
  if (key === 'studio') return { ...home, title: 'VELKS Custom Studio | VELKS Group', description: studioCopy[locale].intro };
  if (key === 'academyPrivacy') return { ...home, title: academyPrivacy[locale].title, description: academyPrivacy[locale].intro };
  if (key === 'ecommerce' || key === 'web3d' || key === 'profile') return { ...home, ...familyMeta[locale][key] };
  if (isAcquisitionService(key)) return { ...home, ...acquisitionMetadata(locale,key) };
  if (isOperation(key)) {
    const service=getShowroom(locale).services.find(item=>item.id===key)!;
    const label = key==='stock' || key==='visualizer' ? technicalTitles[locale][key] : service.name;
    return { ...home, title:label+' | VELKS Group', description:operationsDescription(locale,key) };
  }
  return home;
}

export function organization(locale: Route['locale']) {
  const { offices, representatives, email } = velksContacts;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': productionOrigin + '/#organization',
    name: 'VELKS Group',
    url: productionOrigin + '/',
    logo: productionOrigin + '/logo-oficial.png',
    description: footerIdentity[locale].description,
    address: [
      { '@type': 'PostalAddress', ...offices.main.postalAddress, addressCountry: offices.main.country },
      { '@type': 'PostalAddress', ...offices.secondary.postalAddress, addressCountry: offices.secondary.country },
    ],
    areaServed: ['Worldwide', 'European Union', 'South America', 'Brazil'],
    contactPoint: [
      { '@type': 'ContactPoint', contactType: 'office', telephone: '+' + offices.secondary.whatsapp.number, areaServed: offices.secondary.country },
      { '@type': 'ContactPoint', contactType: 'sales', telephone: '+' + representatives.spain.whatsapp.number, areaServed: representatives.spain.areaServed },
      { '@type': 'ContactPoint', contactType: 'sales', telephone: representatives.portugal.telephone.number, areaServed: representatives.portugal.areaServed },
      { '@type': 'ContactPoint', contactType: 'general enquiries', email },
    ],
    sameAs: [velksProfiles.linkedin],
    founder: velksProfiles.founders.map(person=>({
      '@type':'Person', '@id':productionOrigin+'/#'+person.id, name:person.name, jobTitle:person.role, sameAs:[person.linkedin],
    })),
  };
}

export function structuredDataFor(route: Route, origin = productionOrigin) {
  if (route.id === 'home') return organization(route.locale);
  if (route.id === 'about') {
    const publisher = organization(route.locale);
    const url = new URL(localizedPath('about',route.locale,route.release)!,route.release ? productionOrigin : origin).href;
    const { title, description } = aboutMeta[route.locale];
    return {
      '@context':'https://schema.org',
      '@graph':[
        { ...publisher, '@context':undefined },
        { '@type':'AboutPage', '@id':url+'#webpage', url, name:title, description, inLanguage:route.locale,
          mainEntity:{'@id':publisher['@id']}, about:publisher.founder.map(person=>({'@id':person['@id']})),
          primaryImageOfPage:{'@type':'ImageObject',url:new URL(aboutSocialImage,url).href,width:aboutSocialWidth,height:aboutSocialHeight},
        },
      ],
    };
  }
  if (!route.id.startsWith('service:')) return null;
  const { locale, release } = route;
  const url = (release ? canonicalFor(route.id, locale) : null) ?? localizedPath(route.id, locale, release)!;
  const home = (release ? canonicalFor('home', locale) : null) ?? localizedPath('home', locale, release)!;
  const key = pages[route.id].metadata;
  const family = key === 'ecommerce' || key === 'web3d' || key === 'profile' ? familyMeta[locale][key] : null;
  let copy: Pick<typeof websitesCopy[typeof locale], 'service'|'intro'|'home'|'title'|'description'> = websitesCopy[locale];
  if (family) copy = { ...family, intro:family.description, home:copy.home };
  if (isAcquisitionService(key)) {
    const info = acquisitionMetadata(locale,key);
    const service = getShowroom(locale).services.find(item=>item.id===key)!;
    copy = { ...info, intro:info.description, home:copy.home, service:service.name };
  }
  if (isOperation(key)) {
    const {title,description}=metadataFor(route);
    const service=getShowroom(locale).services.find(item=>item.id===key)!;
    copy={ title, description, intro:description, service:service.name, home:copy.home };
  }
  const provider = organization(locale);
  return {
    '@context':'https://schema.org',
    '@graph': [
      { ...provider, '@context':undefined },
      {
        '@type':'Service', '@id':url + '#service', url,
        name:copy.service, description:copy.intro, serviceType:copy.service,
        provider:{ '@id':provider['@id'] }, areaServed:provider.areaServed,
        availableChannel:{ '@type':'ServiceChannel', serviceUrl:url, availableLanguage:locale },
      },
      {
        '@type':'WebPage', '@id':url + '#webpage', url, name:copy.title,
        description:copy.description, inLanguage:locale, mainEntity:{ '@id':url + '#service' },
        breadcrumb:{ '@id':url + '#breadcrumbs' },
      },
      {
        '@type':'BreadcrumbList', '@id':url + '#breadcrumbs',
        itemListElement:[
          { '@type':'ListItem', position:1, name:copy.home, item:home },
          { '@type':'ListItem', position:2, name:copy.service, item:url },
        ],
      },
    ],
  };
}

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]!);

export function shareImageFor({ id, locale }: Route) {
  if (id==='about') return { path:aboutSocialImage, alt:aboutMeta[locale].alt, size:[aboutSocialWidth,aboutSocialHeight] as const };
  if (id==='home' || id==='faq') return { path:institutionalImage, alt:institutionalImageAlt[locale], size:[1200,630] as const };
  return { path:'/logo-oficial.png', alt:'VELKS Group' };
}

export function headFor(route: Route, origin = route.release ? productionOrigin : 'http://localhost:4173', structured?: unknown) {
  const { title, description, ogLocale } = metadataFor(route);
  const canonical = route.release ? canonicalFor(route.id, route.locale) : null;
  const path = localizedPath(route.id, route.locale, route.release)!;
  const { path:sharePath, alt, size } = shareImageFor(route);
  const image = new URL(sharePath,origin).href;
  const social = (key:string,value:string) => '<meta property="og:'+key+'" content="'+escapeHtml(value)+'">';
  const twitter = (key:string,value:string) => '<meta name="twitter:'+key+'" content="'+escapeHtml(value)+'">';
  const tags = [
    '<title>' + escapeHtml(title) + '</title>',
    '<meta name="description" content="' + escapeHtml(description) + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + escapeHtml(title) + '">',
    '<meta property="og:description" content="' + escapeHtml(description) + '">',
    '<meta property="og:locale" content="' + ogLocale + '">',
    social('url', canonical ?? new URL(path,origin).href),
    social('site_name','VELKS Group'),
    social('image',image),
    social('image:alt',alt),
    ...(size ? [social('image:width',String(size[0])),social('image:height',String(size[1]))] : []),
    twitter('card',size ? 'summary_large_image' : 'summary'),
    twitter('title',title), twitter('description',description), twitter('image',image), twitter('image:alt',alt),
  ];
  if (canonical) {
    tags.push('<link rel="canonical" href="' + canonical + '">');
    for (const { lang, href } of alternatesFor(route.id)) {
      tags.push('<link rel="alternate" hreflang="' + lang + '" href="' + href + '">');
    }
  }
  const schema = structured ?? structuredDataFor(route,origin);
  if (schema) {
    tags.push('<script type="application/ld+json" id="' + (route.id === 'home' ? 'lab-organization' : 'lab-structured-data') + '">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>');
  }
  return tags.join('\n    ');
}

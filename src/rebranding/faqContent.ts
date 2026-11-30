import { questions as portuguese } from './faq.pt';
import { questions as english } from './faq.en';
import { questions as french } from './faq.fr';
import { questions as spanish } from './faq.es';
import { localizedPath, type LivePage } from './routes';
import { getShowroom, type ServiceId } from './showroomContent';
import { whatsappUrl, type Locale } from './international';
import { velksContacts } from '../velksContacts';
import { velksProfiles } from './velksProfiles';

const groups = [
  ['identity',['velks','history','registration']],
  ['founders',['founders','mission','vision','values']],
  ['presence',['headquarters','secondary','markets','representatives','remote']],
  ['digital',['services','sectors','web','ecommerce','web3d','google','marketing']],
  ['software',['custom','saas','stock','voice','visualizer','menus']],
  ['products',['branding','products','uniform','nfc']],
  ['contract',['quote','payment','maintenance','licensing','start']],
  ['privacy',['data-sale','protection','providers','rights']],
  ['ethics',['responsible','ai-data','eu-ai-act','inclusion']],
  ['trust',['verify','reviews','portfolio']],
] as const;

type TopicId = typeof groups[number][1][number];
const questions = {'pt-PT':portuguese,en:english,fr:french,es:spanish} satisfies Record<Locale, readonly (readonly [string,string])[]>;

const headings = {
  'pt-PT':['Identidade e história','Fundadores, missão e visão','Presença internacional','Serviços digitais','Software, SaaS e IA','Branding e produtos físicos','Contratação e pagamentos','Segurança e proteção de dados','Ética e inclusão','Credibilidade e reputação'],
  en:['Identity and history','Founders, mission and vision','International presence','Digital services','Software, SaaS and AI','Branding and physical products','Proposals and payments','Security and data protection','Ethics and inclusion','Credibility and reputation'],
  fr:['Identité et histoire','Fondateurs, mission et vision','Présence internationale','Services numériques','Logiciels, SaaS et IA','Identité visuelle et produits physiques','Devis et paiements','Sécurité et protection des données','Éthique et inclusion','Crédibilité et réputation'],
  es:['Identidad e historia','Fundadores, misión y visión','Presencia internacional','Servicios digitales','Software, SaaS e IA','Identidad visual y productos físicos','Contratación y pagos','Seguridad y protección de datos','Ética e inclusión','Credibilidad y reputación'],
} as const;

const labels = {
  'pt-PT':{services:'Soluções digitais',products:'Catálogo de produtos',portfolio:'Portfólio',footer:'Contactos e políticas no rodapé',blog:'VELKS Insights',main:'Localização no Luxemburgo',secondary:'Localização em França'},
  en:{services:'Digital solutions',products:'Product catalogue',portfolio:'Portfolio',footer:'Contacts and policies in the footer',blog:'VELKS Insights',main:'Luxembourg location',secondary:'France location'},
  fr:{services:'Solutions numériques',products:'Catalogue de produits',portfolio:'Portfolio',footer:'Coordonnées et politiques dans le pied de page',blog:'VELKS Insights',main:'Adresse au Luxembourg',secondary:'Adresse en France'},
  es:{services:'Soluciones digitales',products:'Catálogo de productos',portfolio:'Portafolio',footer:'Contactos y políticas en el pie de página',blog:'VELKS Insights',main:'Ubicación en Luxemburgo',secondary:'Ubicación en Francia'},
} as const;

const {offices,representatives,email}=velksContacts;
const contacts = {
  mainAddress:offices.main.address, secondaryAddress:offices.secondary.address,
  france:offices.secondary.whatsapp.display, spain:representatives.spain.whatsapp.display,
  portugal:representatives.portugal.telephone.display, email,
};

export const normalizeQuestion = (text:string) => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const faqQuestionCount = groups.reduce((count,[, ids])=>count+ids.length,0);

function topicLinks(locale:Locale, release:boolean) {
  const copy=labels[locale];
  const home=localizedPath('home',locale,release)!;
  const link=(label:string,href:string)=>({label,href});
  const path=(id:LivePage)=>localizedPath(id,locale,release)!;
  const service=(id:Exclude<ServiceId,'orion'>)=>link(getShowroom(locale).services.find(item=>item.id===id)!.name,path(`service:${id}`));
  const products=link(copy.products,home+'#produtos');
  const footer=link(copy.footer,home+'#rodape');
  const emailLink=link(email,'mailto:'+email);
  const gdpr=link('RGPD / GDPR','https://eur-lex.europa.eu/eli/reg/2016/679/oj');
  return {
    registration:[footer],
    founders:velksProfiles.founders.map(person=>link(person.name,person.linkedin)),
    headquarters:[link(copy.main,offices.main.map)],
    secondary:[link(copy.secondary,offices.secondary.map),link(contacts.france,whatsappUrl(offices.secondary.whatsapp.number,'')!)],
    representatives:[link(contacts.portugal,'tel:'+representatives.portugal.telephone.number),link(contacts.spain,whatsappUrl(representatives.spain.whatsapp.number,'')!)],
    services:[link(copy.services,home+'#solucoes')],
    web:[service('web')], ecommerce:[service('ecommerce')], web3d:[service('web3d')],
    google:[service('profile')], marketing:[service('paid'),service('social')],
    custom:[service('custom')], saas:[service('stock'),service('management')],
    stock:[service('management'),service('stock')], voice:[service('receptionist')],
    visualizer:[service('visualizer')], menus:[service('menus')],
    branding:[service('brand'),products], products:[products], uniform:[products], nfc:[products,service('profile')],
    maintenance:[service('web'),service('custom')], licensing:[service('management'),service('visualizer')],
    start:[emailLink,link(copy.blog,path('blog'))],
    'data-sale':[footer], protection:[footer,gdpr], providers:[footer], rights:[emailLink,gdpr],
    'eu-ai-act':[link('EU AI Act','https://eur-lex.europa.eu/eli/reg/2024/1689/oj')],
    verify:[link('LinkedIn',velksProfiles.linkedin),footer],
    reviews:[link('Google Maps',offices.secondary.map),link('Zaask',velksProfiles.zaask)],
    portfolio:[link(copy.portfolio,home+'#portfolio')],
  } satisfies Partial<Record<TopicId, readonly {label:string; href:string}[]>>;
}

export function faqGroups(locale:Locale, release:boolean) {
  const translations=questions[locale];
  if (translations.length!==faqQuestionCount) throw new Error('Incomplete FAQ locale '+locale);
  const links:Partial<Record<TopicId,readonly {label:string; href:string}[]>>=topicLinks(locale,release);
  let index=0;
  return groups.map(([id,ids],groupIndex)=>({
    id, title:headings[locale][groupIndex],
    entries:ids.map(key=>{
      const [question,answer]=translations[index++];
      return { id:key, question, answer:answer.replace(/\{(\w+)\}/g,(_, name:keyof typeof contacts)=>contacts[name]), links:links[key] ?? [] };
    }),
  }));
}

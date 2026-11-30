import { formatLocale as projectDateLocale, type Locale } from './international';
export { formatLocale as projectDateLocale, whatsappUrl } from './international';
import type { OrderDraft } from './studioModel';
import { conversionWhatsApp } from '../velksContacts';

export const digitalOptions = ['web', 'ecommerce', 'web3d', 'brand', 'receptionist', 'paid', 'profile', 'social', 'stock', 'management', 'visualizer', 'custom', 'menus', 'other-digital'] as const;
export const physicalOptions = ['nfc', 'apparel', 'stationery', 'vehicle', 'signage', 'gifts', 'other-physical'] as const;
export const projectIntents = ['meeting', 'project'] as const;
export type ProjectOption = typeof digitalOptions[number] | typeof physicalOptions[number];
export type ProjectIntent = typeof projectIntents[number];

export const budgetAmounts = [
  ...Array.from({ length: 48 }, (_, index) => 30 + index * 10),
  ...Array.from({ length: 30 }, (_, index) => 550 + index * 50),
  ...Array.from({ length: 30 }, (_, index) => 2_100 + index * 100),
  ...Array.from({ length: 20 }, (_, index) => 5_250 + index * 250),
];
export const initialBudgetIndex = budgetAmounts.indexOf(300);

export function localISODate(date = new Date()) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function formatProjectDate(locale: Locale, date: string) {
  return new Intl.DateTimeFormat(projectDateLocale(locale), { dateStyle: 'long' }).format(new Date(date + 'T12:00:00'));
}
export type ProjectContext = { option: ProjectOption; detail: (locale: Locale) => string };
export type OpenProject = (options?: readonly ProjectOption[], source?: HTMLElement | null, studioDraft?: OrderDraft, context?: ProjectContext) => void;

type ProjectCopy = {
  open: string; close: string; digital: string; physical: string; timing: string; budget: string; budgetHint: string;
  intentLabel: string; dateLabel: string; dateUnset: string; name: string; notes: string; submit: string; required: string;
  nameError: string; interestError: string; dateError: string; noNotes: string; external: string;
  demo: string; messageTitle: string; greeting: string; closing: string; client: string; notesLabel: string;
  choices: readonly string[]; intents: Record<ProjectIntent, string>; contact: string; contactMessage: string;
  phoenix: { before: string; word: string; intro: string; note: string }; nav: readonly [string, string];
};

export const projectCopy: Record<Locale, ProjectCopy> = {
  'pt-PT': {
    open:'Configurar projeto', close:'Fechar', digital:'Digital & IA', physical:'Produtos físicos', timing:'Quando pretende avançar?',
    budget:'Orçamento desejado', budgetHint:'Valor indicativo. Não constitui uma proposta comercial.', intentLabel:'Pretende', dateLabel:'Data preferencial', dateUnset:'Por definir',
    name:'Nome ou empresa', notes:'Notas adicionais', submit:'Enviar pedido no WhatsApp', required:'Obrigatório',
    nameError:'Indique o seu nome ou o da empresa.', interestError:'Selecione pelo menos um interesse.', dateError:'Escolha uma data válida a partir de hoje.',
    noNotes:'Sem notas', external:'Abre o WhatsApp com os dados deste pedido. Pode rever a mensagem antes de a enviar.',
    demo:'Modo de demonstração. A mensagem ficou apenas no seu navegador.', messageTitle:'Mensagem preparada',
    greeting:'Olá VELKS Group! Montei este pedido no website:', closing:'Aguardo a vossa proposta!', client:'Cliente / Empresa', notesLabel:'Notas',
    choices:['Website','Loja online','Website 3D','Branding e identidade visual','Rececionista IA','Tráfego pago','Google e posicionamento','Gestão de Redes Sociais','App Estoque AI','Apps de Gestão','VELKS AI Visualizer 3D','Apps Personalizados','Menus Digitais 3D','Outra solução digital','Placas e tecnologia NFC','Fardamento e vestuário','Cartões e papelaria','Design para viaturas','Lonas, montras e sinalética','Brindes e kits de empresa','Outros produtos personalizados'],
    intents:{ meeting:'Reunião', project:'Projeto' }, contact:'Falar no WhatsApp', contactMessage:'Olá, VELKS Group! Estive a conhecer as vossas soluções através do website e gostaria de falar com a vossa equipa sobre um projeto.',
    phoenix:{before:'Pronto para fazer crescer a sua',word:'empresa',intro:'Configure o seu projeto em menos de 1 minuto ou fale diretamente com a nossa equipa de especialistas.',note:'24/7 · Sem compromisso · Orçamento gratuito'},
    nav:['Produtos','Portfólio'],
  },
  en: {
    open:'Configure a project',close:'Close',digital:'Digital & AI',physical:'Physical products',timing:'When would you like to move forward?',
    budget:'Desired budget', budgetHint:'Indicative amount. This is not a quote.', intentLabel:'Interested in', dateLabel:'Preferred date', dateUnset:'To be decided',
    name:'Name or company',notes:'Additional notes',submit:'Send request on WhatsApp',required:'Required',
    nameError:'Enter your name or company name.',interestError:'Select at least one interest.',dateError:'Choose a valid date from today onwards.',
    noNotes:'No notes',external:'Opens WhatsApp with the details of this request. You can review the message before sending it.',
    demo:'Demo mode. Your message is only in your browser.',messageTitle:'Message ready',
    greeting:'Hello VELKS Group! I put together this request on your website:',closing:'I look forward to your proposal!',client:'Customer / Company', notesLabel:'Notes',
    choices:['Website','Online store','3D website','Branding and visual identity','AI receptionist','Paid advertising','Google visibility','Social media management','App Estoque AI','Management Apps','VELKS AI Visualizer 3D','Custom Applications','3D Digital Menus','Another digital solution','NFC signs and technology','Uniforms and clothing','Cards and stationery','Vehicle graphics design','Banners, windows and signage','Gifts and company kits','Other custom products'],
    intents:{ meeting:'Meeting', project:'Project' },contact:'Talk on WhatsApp',contactMessage:'Hello, VELKS Group! I’ve been exploring your solutions on your website and would like to talk to your team about a project.',
    phoenix:{before:'Ready to grow your',word:'business',intro:'Configure your project in under a minute or speak directly with our team of specialists.',note:'24/7 · No obligation · Free quote'},
    nav:['Products','Portfolio'],
  },
  fr: {
    open:'Configurer un projet',close:'Fermer',digital:'Digital & IA',physical:'Produits personnalisés',timing:'Quand souhaitez-vous avancer ?',
    budget:'Budget souhaité', budgetHint:'Montant indicatif. Il ne constitue pas un devis.', intentLabel:'Souhaite', dateLabel:'Date souhaitée', dateUnset:'À définir',
    name:'Nom ou entreprise',notes:'Notes complémentaires',submit:'Envoyer la demande sur WhatsApp',required:'Obligatoire',
    nameError:'Indiquez votre nom ou celui de votre entreprise.',interestError:'Sélectionnez au moins un besoin.',dateError:'Choisissez une date valide à partir d’aujourd’hui.',
    noNotes:'Aucune note',external:'Ouvre WhatsApp avec les détails de cette demande. Vous pouvez relire le message avant de l’envoyer.',
    demo:'Mode démonstration. Le message reste dans votre navigateur.',messageTitle:'Message préparé',
    greeting:'Bonjour VELKS Group ! J’ai préparé cette demande sur votre site :',closing:'Dans l’attente de votre proposition !',client:'Client / Entreprise', notesLabel:'Notes',
    choices:['Site web','Boutique en ligne','Site web 3D','Identité visuelle et branding','Réceptionniste IA','Publicité payante','Visibilité sur Google','Gestion des réseaux sociaux','App Estoque AI','Applications de gestion','VELKS AI Visualizer 3D','Applications sur mesure','Menus numériques 3D','Autre solution digitale','Plaques et technologie NFC','Uniformes et vêtements','Cartes et papeterie','Design pour véhicules','Bâches, vitrines et signalétique','Cadeaux et kits d’entreprise','Autres produits personnalisés'],
    intents:{ meeting:'Rendez-vous', project:'Projet' },contact:'Parler sur WhatsApp',contactMessage:'Bonjour, VELKS Group ! J’ai découvert vos solutions sur votre site et j’aimerais parler d’un projet avec votre équipe.',
    phoenix:{before:'Prêt à faire grandir votre',word:'entreprise',intro:'Configurez votre projet en moins d’une minute ou échangez directement avec notre équipe de spécialistes.',note:'24 h/24 · Sans engagement · Devis gratuit'},
    nav:['Produits','Réalisations'],
  },
  es: {
    open:'Configurar proyecto',close:'Cerrar',digital:'Digital e IA',physical:'Productos físicos',timing:'¿Cuándo quiere avanzar?',
    budget:'Presupuesto deseado', budgetHint:'Importe orientativo. No constituye una oferta comercial.', intentLabel:'Le interesa', dateLabel:'Fecha preferida', dateUnset:'Por definir',
    name:'Nombre o empresa',notes:'Notas adicionales',submit:'Enviar solicitud por WhatsApp',required:'Obligatorio',
    nameError:'Indica tu nombre o el de tu empresa.',interestError:'Selecciona al menos un interés.',dateError:'Elija una fecha válida a partir de hoy.',
    noNotes:'Sin notas',external:'Abre WhatsApp con los datos de esta solicitud. Puedes revisar el mensaje antes de enviarlo.',
    demo:'Modo de demostración. El mensaje permanece en tu navegador.',messageTitle:'Mensaje preparado',
    greeting:'¡Hola VELKS Group! He preparado esta solicitud en vuestra web:',closing:'¡Quedo a la espera de vuestra propuesta!',client:'Cliente / Empresa', notesLabel:'Notas',
    choices:['Sitio web','Tienda online','Sitio web 3D','Branding e identidad visual','Recepcionista IA','Publicidad de pago','Visibilidad en Google','Gestión de redes sociales','App Estoque AI','Apps de Gestión','VELKS AI Visualizer 3D','Aplicaciones Personalizadas','Menús Digitales 3D','Otra solución digital','Placas y tecnología NFC','Uniformes y ropa','Tarjetas y papelería','Diseño para vehículos','Lonas, escaparates y señalética','Regalos y kits de empresa','Otros productos personalizados'],
    intents:{ meeting:'Reunión', project:'Proyecto' },contact:'Hablar por WhatsApp',contactMessage:'¡Hola, VELKS Group! He estado conociendo vuestras soluciones en la web y me gustaría hablar con vuestro equipo sobre un proyecto.',
    phoenix:{before:'¿Todo listo para hacer crecer tu',word:'empresa',intro:'Configura tu proyecto en menos de un minuto o habla directamente con nuestro equipo de especialistas.',note:'24/7 · Sin compromiso · Presupuesto gratis'},
    nav:['Productos','Portafolio'],
  },
};

export function optionLabel(copy: ProjectCopy, id: ProjectOption) {
  return copy.choices[[...digitalOptions, ...physicalOptions].indexOf(id)];
}

export function budgetLabel(locale: Locale, value: number) {
  return new Intl.NumberFormat(projectDateLocale(locale), { style:'currency', currency:'EUR', maximumFractionDigits:0 }).format(value);
}

export function projectMessage(locale: Locale, name: string, notes: string, chosen: readonly ProjectOption[], intent: ProjectIntent, date: string, budget: number) {
  const c = projectCopy[locale];
  const labels = (options: readonly ProjectOption[]) => options.filter(id => chosen.includes(id)).map(id => optionLabel(c,id)).join(', ') || '—';
  return [
    c.greeting, '', '👤 *' + c.client + ':* ' + name.trim(), '💻 *' + c.digital + ':* ' + labels(digitalOptions),
    '📦 *' + (locale === 'pt-PT' ? 'Produtos Físicos' : c.physical) + ':* ' + labels(physicalOptions), '📅 *' + c.intentLabel + ':* ' + c.intents[intent],
    '📆 *' + c.dateLabel + ':* ' + (date ? formatProjectDate(locale, date) : c.dateUnset),
    '💰 *' + c.budget + ':* ' + budgetLabel(locale,budget), '📝 *' + c.notesLabel + ':* ' + (notes.trim() || c.noNotes), '', c.closing,
  ].join('\n');
}

export const previewWhatsApp = __VELKS_PREVIEW_CONVERSION__ && conversionWhatsApp.enabled ? conversionWhatsApp.recipient.number : null;

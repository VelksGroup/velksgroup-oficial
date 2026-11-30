import type { Locale } from './international';

export const paymentConditions = {
  CUSTOM_PROJECT: { steps:[{ kind:'award', share:50 }, { kind:'delivery', share:50 }] },
  SAAS_SUBSCRIPTION: { steps:[{ kind:'setup' }, { kind:'recurring' }] },
  LICENSING: { steps:[{ kind:'licence' }] },
  MANAGED_SOLUTION: { steps:[{ kind:'development' }, { kind:'licence' }, { kind:'hosting' }, { kind:'maintenance' }, { kind:'management' }] },
} as const;

export const commercialPolicy = {
  instalments: { provider:'Klarna', enabled:false, count:3, validation:['merchant', 'country', 'amount', 'customer', 'providerTerms'] },
  tax: { exemption: { jurisdiction:'PT', provision:'CIVA, art. 53.º', invoiceMention:'IVA – regime de isenção' } },
} as const;

type CommercialCopy = {
  heading: string; body: string; note: string; payment: string;
  milestones: Record<'award' | 'delivery', string>;
  flexibility: string; billing: string; fiscal: string;
};
export const serviceCommercialCopy: Record<Locale, CommercialCopy> = {
  'pt-PT': {
    heading:'O seu investimento. As suas prioridades.',
    body:'Compreendemos os desafios de iniciar e desenvolver uma empresa. Por isso, ajustamos cada proposta às suas necessidades e ao orçamento disponível, com condições flexíveis e negociáveis.',
    note:'Sem compromisso. Sem soluções desnecessárias. Ao ritmo do seu negócio.',
    payment:'Pagamento', milestones:{ award:'Na adjudicação', delivery:'Na entrega' },
    flexibility:'Condições de pagamento flexíveis, mediante acordo.',
    billing:'Faturação e valor final sem surpresas.',
    fiscal:'O valor depende do âmbito, da modalidade e das funcionalidades. Os valores apresentados incluem IVA, quando aplicável, salvo indicação expressa em contrário.',
  },
  en: {
    heading:'Your investment. Your priorities.',
    body:'We know what it takes to start and grow a business. We tailor each proposal to what you need and what you can invest, with flexible terms we can discuss together.',
    note:'No obligation. No unnecessary extras. At your pace.',
    payment:'Payment', milestones:{ award:'On acceptance', delivery:'On delivery' },
    flexibility:'Flexible payment terms by agreement.',
    billing:'Clear invoicing and a clear final amount.',
    fiscal:'The amount depends on the scope, option and features. Displayed amounts include VAT where applicable, unless expressly stated otherwise.',
  },
  fr: {
    heading:'Votre investissement. Vos priorités.',
    body:'Nous connaissons les défis liés à la création et au développement d’une entreprise. Chaque proposition tient compte de vos besoins et de votre budget, avec des conditions souples à définir ensemble.',
    note:'Sans engagement. Sans prestations superflues. Au rythme de votre entreprise.',
    payment:'Paiement', milestones:{ award:'À la commande', delivery:'À la livraison' },
    flexibility:'Modalités de paiement flexibles, d’un commun accord.',
    billing:'Une facturation et un montant final clairs.',
    fiscal:'Le montant dépend du périmètre, de la formule et des fonctionnalités. Les montants affichés incluent la TVA lorsqu’elle est applicable, sauf indication expresse contraire.',
  },
  es: {
    heading:'Tu inversión. Tus prioridades.',
    body:'Entendemos los retos de crear y hacer crecer una empresa. Ajustamos cada propuesta a tus necesidades y a tu presupuesto, con condiciones flexibles que podemos acordar juntos.',
    note:'Sin compromiso. Sin servicios innecesarios. Al ritmo de tu negocio.',
    payment:'Pago', milestones:{ award:'Al aceptar la propuesta', delivery:'En la entrega' },
    flexibility:'Condiciones de pago flexibles, previo acuerdo.',
    billing:'Facturación e importe final sin sorpresas.',
    fiscal:'El importe depende del alcance, la modalidad y las funcionalidades. Los importes indicados incluyen el IVA cuando corresponda, salvo indicación expresa en contrario.',
  },
};

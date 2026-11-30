import type { Locale } from './messages';

type PortfolioEntry = {
  id: string; slug: string; name: string; legalSuffix?: string; url: string; publication: 'public';
  composition: string;
};

const projects = [
  { id:'vm-geral', slug:'vm-portal', name:'VM Portal', legalSuffix:'Unipessoal Lda.', url:'https://vmgeral.com/', publication:'public',
    composition:'vm-portal' },
  { id:'palete-destilo', slug:'palete-destilo', name:'Palete D’Estilo', legalSuffix:'Lda.', url:'https://palete-destilo.vercel.app/', publication:'public',
    composition:'palete' },
  { id:'amaral-transportes', slug:'amaral-transportes', name:'ATL — Amaral Transportes', url:'https://atl-transportes.vercel.app/', publication:'public',
    composition:'atl' },
  { id:'franconstroi', slug:'franconstroi', name:'Franconstrói', legalSuffix:'Unipessoal Lda.', url:'https://franconstroi.vercel.app/', publication:'public',
    composition:'franconstroi' },
] as const satisfies readonly PortfolioEntry[];

type ProjectId = typeof projects[number]['id'];
const content = {
  'pt-PT': {
    title:'Portfólio', intro:'Empresas que confiaram na engenharia digital e no design da VELKS Group para transformar a sua presença online.',
    progressText:'Projeto', visit:'Visitar website', newTab:'abre num novo separador', skip:'Saltar portfólio',
    descriptions:{
      'vm-geral':'Loja multilingue à medida, com configuração de medidas e acabamentos, cálculo de preços e pedidos personalizados por WhatsApp.',
      'palete-destilo':'Website à medida para construção civil e remodelações, com galeria de obras, páginas orientadas à pesquisa em Viseu e pedidos de orçamento.',
      'amaral-transportes':'Website para transportes nacionais e internacionais, com mapa interativo de destinos europeus e formulário de orçamento por WhatsApp.',
      'franconstroi':'Website de construção e remodelações em Portugal e Espanha, com serviços de obra e pedidos de orçamento por WhatsApp.',
    },
  },
  en: {
    title:'Portfolio', intro:'Businesses that chose VELKS Group’s digital engineering and design to transform their online presence.',
    progressText:'Project', visit:'Visit website', newTab:'opens in a new tab', skip:'Skip portfolio',
    descriptions:{
      'vm-geral':'A custom multilingual shop with configurable dimensions and finishes, price calculations and made-to-order requests via WhatsApp.',
      'palete-destilo':'A custom construction and renovation website with a project gallery, pages geared to local search in Viseu and quote requests.',
      'amaral-transportes':'A website for domestic and international transport, with an interactive map of European destinations and a WhatsApp quote form.',
      'franconstroi':'A construction and renovation website for Portugal and Spain, with a service overview and quote requests via WhatsApp.',
    },
  },
  fr: {
    title:'Réalisations', intro:'Des entreprises ont confié à VELKS Group le design et l’ingénierie numérique de leur présence en ligne.',
    progressText:'Projet', visit:'Visiter le site', newTab:'ouvre un nouvel onglet', skip:'Passer le portfolio',
    descriptions:{
      'vm-geral':'Une boutique multilingue sur mesure, avec dimensions et finitions configurables, calcul des prix et demandes personnalisées sur WhatsApp.',
      'palete-destilo':'Un site sur mesure pour le bâtiment et la rénovation, avec galerie de chantiers, pages ciblant les recherches à Viseu et demandes de devis.',
      'amaral-transportes':'Un site de transport national et international, avec carte interactive des destinations européennes et demandes de devis sur WhatsApp.',
      'franconstroi':'Un site de construction et de rénovation au Portugal et en Espagne, avec présentation des services et demandes de devis sur WhatsApp.',
    },
  },
  es: {
    title:'Portafolio', intro:'Empresas que confiaron en la ingeniería digital y el diseño de VELKS Group para transformar su presencia en línea.',
    progressText:'Proyecto', visit:'Visitar sitio web', newTab:'abre una pestaña nueva', skip:'Saltar portafolio',
    descriptions:{
      'vm-geral':'Una tienda multilingüe a medida, con dimensiones y acabados configurables, cálculo de precios y solicitudes personalizadas por WhatsApp.',
      'palete-destilo':'Un sitio a medida para construcción y reformas, con galería de obras, páginas orientadas a búsquedas en Viseu y solicitudes de presupuesto.',
      'amaral-transportes':'Un sitio de transporte nacional e internacional con mapa interactivo de destinos europeos y formulario de presupuesto por WhatsApp.',
      'franconstroi':'Un sitio de construcción y reformas en Portugal y España, con presentación de servicios y solicitudes de presupuesto por WhatsApp.',
    },
  },
} satisfies Record<Locale, { title:string; intro:string; progressText:string; visit:string; newTab:string; skip:string; descriptions:Record<ProjectId,string> }>;

export function getPortfolio(locale: Locale) {
  const copy = content[locale];
  return {
    copy,
    projects: projects.map((entry): PortfolioEntry & { description: string; image:{desktop:string;mobile:string} } => ({
      ...entry,
      description:copy.descriptions[entry.id],
      image:{
        desktop:'/rebranding/portfolio/' + entry.id + '-desktop.webp',
        mobile:'/rebranding/portfolio/' + entry.id + '-mobile.webp',
      },
    })),
  };
}

export type PortfolioProject = ReturnType<typeof getPortfolio>['projects'][number];

import type { Locale } from './international';

export const footerIdentity = {
  'pt-PT': { social: 'PRESENÇA DIGITAL', description: 'Design, marketing digital, websites, tecnologia, IA e produtos personalizados para empresas. Atuamos no mundo todo.' },
  en: { social: 'DIGITAL PRESENCE', description: 'Design, digital marketing, websites, technology, AI and custom products for businesses. We work worldwide.' },
  fr: { social: 'PRÉSENCE NUMÉRIQUE', description: 'Design, marketing digital, création de sites web, technologie, IA et produits personnalisés pour les entreprises. Nous intervenons dans le monde entier.' },
  es: { social: 'PRESENCIA DIGITAL', description: 'Diseño, marketing digital, sitios web, tecnología, IA y productos personalizados para empresas. Trabajamos en todo el mundo.' },
} satisfies Record<Locale, { social: string; description: string }>;

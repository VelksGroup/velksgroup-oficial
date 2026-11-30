import type { Locale } from './messages';

export const homeMetadata = {
  'pt-PT': {
    title: 'VELKS Group | Websites, Marketing Digital e IA para Empresas',
    description: 'Criação de websites, lojas online, marketing digital, branding e soluções de inteligência artificial para empresas. Conheça a VELKS Group e peça um orçamento.',
    ogLocale: 'pt_PT',
  },
  en: {
    title: 'VELKS Group | Web Design, Digital Marketing and AI for Business',
    description: 'Web design, ecommerce, digital marketing, branding and AI solutions for growing businesses. Explore VELKS Group’s services and request a quote.',
    ogLocale: 'en_GB',
  },
  fr: {
    title: 'VELKS Group | Création de sites web, marketing digital et IA',
    description: 'Création de sites web et de boutiques en ligne, marketing digital, identité visuelle et solutions d’intelligence artificielle pour les entreprises. Demandez un devis à VELKS Group.',
    ogLocale: 'fr_FR',
  },
  es: {
    title: 'VELKS Group | Diseño web, marketing digital e IA para empresas',
    description: 'Creamos sitios web, tiendas online y soluciones de marketing digital, branding e inteligencia artificial para empresas. Conoce VELKS Group y solicita presupuesto.',
    ogLocale: 'es_ES',
  },
} satisfies Record<Locale, { title: string; description: string; ogLocale: string }>;

export function setPreviewMetadata(title: string, description: string, locale: Locale) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', homeMetadata[locale].ogLocale);
}

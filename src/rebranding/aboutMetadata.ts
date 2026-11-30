import type { Locale } from './international';

export const aboutPortrait = '/brand/founders/velks-founders';
export const aboutSocialImage = aboutPortrait + '-social.jpg';
export const aboutSocialWidth = 1200;
export const aboutSocialHeight = 630;

export const aboutMeta = {
  'pt-PT': {
    nav: 'Sobre', title: 'Sobre a VELKS',
    description: 'Conheça Sofia Marques e Lucca Gagliardi, os fundadores da VELKS Group. Descubra a sua trajetória, forma de trabalhar e presença internacional.',
    alt: 'Retrato conjunto de Sofia Marques e Lucca Gagliardi.',
  },
  en: {
    nav: 'About', title: 'About VELKS',
    description: 'Meet Sofia Marques and Lucca Gagliardi, the founders of VELKS Group. Learn about their journey, how they work and where VELKS operates.',
    alt: 'Portrait of Sofia Marques and Lucca Gagliardi together.',
  },
  fr: {
    nav: 'À propos', title: 'À propos de VELKS',
    description: 'Rencontrez Sofia Marques et Lucca Gagliardi, les fondateurs de VELKS Group. Découvrez leur parcours, leur approche et leur présence internationale.',
    alt: 'Portrait de Sofia Marques et Lucca Gagliardi réunis.',
  },
  es: {
    nav: 'Nosotros', title: 'Sobre VELKS',
    description: 'Conoce a Sofia Marques y Lucca Gagliardi, fundadores de VELKS Group. Descubre su trayectoria, su forma de trabajar y su presencia internacional.',
    alt: 'Retrato conjunto de Sofia Marques y Lucca Gagliardi.',
  },
} satisfies Record<Locale, { nav:string; title:string; description:string; alt:string }>;

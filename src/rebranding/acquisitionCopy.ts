import type { Locale } from './international';
import { pt } from './acquisitionCopy.pt';
import { en } from './acquisitionCopy.en';
import { fr } from './acquisitionCopy.fr';
import { es } from './acquisitionCopy.es';

import type { AcquisitionService } from './acquisitionMeta';
export type { AcquisitionService } from './acquisitionMeta';
type Pair = readonly [title: string, description: string];

export type AcquisitionEditorial = {
  h1: string;
  intro: string;
  alt: string;
  benefits: readonly [string, string, string];
  compare: string;
  scenes: readonly [Pair, Pair];
  channels: readonly [string, string, string];
  flowHeading: string;
  flow: readonly Pair[];
  loop: readonly [string, string, string];
  investment?: readonly [string, string, string];
  modes: readonly [Pair, Pair, Pair];
  terms?: string;
  whatsapp: string;
};

export const acquisitionCopy: Record<Locale, Record<AcquisitionService, AcquisitionEditorial>> = { 'pt-PT':pt, en, fr, es };

export const acquisitionLanguage = {
  'pt-PT': { explore:'Explorar o serviço', comparison:'Comparar abordagens', modes:'Escolha como avançar', mode:'Modalidade', convert:'Vamos preparar a sua proposta?', intro:'Conte-nos o que pretende alcançar. Adaptamos a proposta aos seus objetivos e ao seu investimento.', configure:'Configurar o meu projeto', contact:'Falar com a VELKS', related:'Serviços que se complementam' },
  en: { explore:'Explore the service', comparison:'Compare approaches', modes:'Choose how to get started', mode:'Option', convert:'Shall we put together a proposal?', intro:'Tell us what you want to achieve. We’ll shape the proposal around your goals and budget.', configure:'Configure my project', contact:'Talk to VELKS', related:'Services that work well together' },
  fr: { explore:'Découvrir la prestation', comparison:'Comparer les approches', modes:'Choisissez comment avancer', mode:'Formule', convert:'Préparons votre proposition', intro:'Parlez-nous de vos objectifs. Nous adaptons la proposition à votre projet et à votre budget.', configure:'Configurer mon projet', contact:'Parler à VELKS', related:'Des prestations complémentaires' },
  es: { explore:'Explorar el servicio', comparison:'Comparar enfoques', modes:'Elige cómo avanzar', mode:'Modalidad', convert:'¿Preparamos tu propuesta?', intro:'Cuéntanos qué quieres conseguir. Adaptamos la propuesta a tus objetivos y a tu presupuesto.', configure:'Configurar mi proyecto', contact:'Hablar con VELKS', related:'Servicios que se complementan' },
} satisfies Record<Locale, Record<string,string>>;

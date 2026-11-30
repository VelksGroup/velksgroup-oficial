import type { Locale } from '../international';
import type { OperationId } from './operationsMeta';

export type Pair = readonly [string, string];
export type OperationCopy = {
  title: string; intro: string; alt: string;
  benefits: readonly [string, string, string];
  compare: string; scenes: readonly [Pair, Pair];
  flowHeading: string; flow: readonly Pair[];
  modes: readonly [Pair, Pair, Pair]; terms: string; whatsapp: string;
};
export type DemoProps = { locale: Locale; stage: number; choose: (stage: number) => void };
export type OperationLanguage = Record<Locale, OperationCopy>;

export const operationUI = {
  'pt-PT': { explore:'Explorar o serviço', compare:'Comparar abordagens', modes:'Escolha como avançar', mode:'Modalidade', convert:'Vamos preparar a sua proposta?', intro:'Conte-nos como trabalha hoje e o que gostaria de melhorar. Adaptamos a proposta à sua operação.', configure:'Configurar o meu projeto', contact:'Falar com a VELKS', related:'Serviços que se complementam', demo:'Demonstração', reset:'Repor exemplo', next:'Avançar', before:'Antes', after:'Depois' },
  en: { explore:'Explore the service', compare:'Compare approaches', modes:'Choose how to get started', mode:'Option', convert:'Shall we put together a proposal?', intro:'Tell us how you work today and what you would like to improve. We’ll shape the proposal around your operation.', configure:'Configure my project', contact:'Talk to VELKS', related:'Services that work well together', demo:'Demo', reset:'Reset example', next:'Next', before:'Before', after:'After' },
  fr: { explore:'Découvrir la prestation', compare:'Comparer les approches', modes:'Choisissez comment avancer', mode:'Formule', convert:'Préparons votre proposition', intro:'Parlez-nous de votre organisation actuelle et de ce que vous souhaitez améliorer. Nous adaptons la proposition à votre activité.', configure:'Configurer mon projet', contact:'Parler à VELKS', related:'Des prestations complémentaires', demo:'Démonstration', reset:'Réinitialiser l’exemple', next:'Continuer', before:'Avant', after:'Après' },
  es: { explore:'Explorar el servicio', compare:'Comparar enfoques', modes:'Elige cómo avanzar', mode:'Modalidad', convert:'¿Preparamos tu propuesta?', intro:'Cuéntanos cómo trabajas hoy y qué te gustaría mejorar. Adaptamos la propuesta a tu operativa.', configure:'Configurar mi proyecto', contact:'Hablar con VELKS', related:'Servicios que se complementan', demo:'Demostración', reset:'Reiniciar ejemplo', next:'Continuar', before:'Antes', after:'Después' },
} satisfies Record<Locale, Record<string,string>>;

export const photoDirectory = '/rebranding/operations/';
export type OperationPhoto = OperationId | 'renovated' | 'menufood';

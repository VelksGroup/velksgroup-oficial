import type { Locale } from './international';

export const acquisitionServices = ['paid', 'social', 'brand'] as const;
export type AcquisitionService = typeof acquisitionServices[number];
export function isAcquisitionService(id: string | undefined): id is AcquisitionService {
  return acquisitionServices.some(service => service === id);
}

const metadata: Record<Locale, Record<AcquisitionService, readonly [string, string]>> = {
  'pt-PT': {
    paid:['Gestão de Tráfego Pago e Campanhas','Planeamento e gestão de campanhas para empresas, com públicos, criativos, gestão e investimento publicitário definidos na proposta.'],
    social:['Gestão de Redes Sociais para Empresas','Planeamento editorial, criação de conteúdos e publicação alinhados com a identidade da sua empresa e o âmbito acordado.'],
    brand:['Branding e Identidade Visual para Empresas','Desenvolvimento de identidade visual, paleta, tipografia e orientações para manter a marca coerente do website à papelaria.'],
  },
  en: {
    paid:['Paid Advertising and Campaign Management','Plan and manage digital ad campaigns around your business goals with an agreed audience, creative scope and separate advertising budget.'],
    social:['Social Media Management for Businesses','Editorial planning, content and publishing that fit your brand, with channels, formats and responsibilities agreed in advance.'],
    brand:['Branding and Visual Identity for Businesses','Create a recognisable visual identity with colour, typography, a brand mark and practical guidelines for print and digital.'],
  },
  fr: {
    paid:['Gestion de la publicité en ligne','Planification et gestion de campagnes pour entreprises. Audiences, créations et budget publicitaire sont définis avec vous.'],
    social:['Gestion des réseaux sociaux pour entreprises','Planification éditoriale, création de contenus et publication selon votre identité, vos canaux et le périmètre convenu.'],
    brand:['Branding et identité visuelle pour entreprises','Création d’une identité visuelle, avec palette, typographie, signe et règles pratiques pour vos supports imprimés et numériques.'],
  },
  es: {
    paid:['Gestión de publicidad digital y campañas','Planificación y gestión de campañas para empresas, con público, creatividades, honorarios e inversión publicitaria definidos en la propuesta.'],
    social:['Gestión de redes sociales para empresas','Planificación editorial, contenidos y publicación acordes con tu marca, tus canales y el alcance acordado.'],
    brand:['Branding e identidad visual para empresas','Diseño de identidad visual, paleta, tipografía y pautas para mantener una marca coherente entre soportes impresos y digitales.'],
  },
};

export function acquisitionMetadata(locale: Locale, id: AcquisitionService) {
  const [title,description]=metadata[locale][id];
  return { title:title + ' | VELKS Group', description };
}

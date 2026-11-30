import type { Product, ProductId, ProductTranslation } from './productContent';

type MerchandisingGroup = {
  id: Product['category'];
  title: ProductTranslation;
  families: readonly (readonly [ProductTranslation, readonly ProductId[]])[];
  extras?: readonly ProductId[];
};

export const productGroups: readonly MerchandisingGroup[] = [
  { id: 'nfc', title: ["Tecnologia & Avaliações (NFC)","NFC Technology & Reviews","Technologie NFC & avis","Tecnología NFC y reseñas"], families: [
    [["Placas de avaliações Google com NFC","Google review NFC signs","Plaques NFC pour avis Google","Placas NFC para reseñas de Google"], ["reviewPlate"]],
    [["Cartões de visita digitais (NFC)","Digital business cards (NFC)","Cartes de visite numériques (NFC)","Tarjetas de visita digitales (NFC)"], ["nfcCard"]],
    [["Expositores de balcão personalizados","Custom counter displays","Présentoirs de comptoir personnalisés","Expositores de mostrador personalizados"], ["counterDisplay"]],
  ] },
  { id: 'apparel', title: ["Fardamento & Vestuário Corporativo","Uniforms & Corporate Clothing","Uniformes & vêtements d’entreprise","Uniformes y ropa corporativa"], families: [
    [["T-shirts e pólos personalizados","Custom T-shirts and polos","T-shirts et polos personnalisés","Camisetas y polos personalizados"], ["tshirt"]],
    [["Sweatshirts e casacos corporativos","Corporate sweatshirts and jackets","Sweats et vestes d’entreprise","Sudaderas y chaquetas corporativas"], ["sweatshirt","jacket"]],
    [["Calças de trabalho personalizadas","Custom work trousers","Pantalons de travail personnalisés","Pantalones de trabajo personalizados"], ["workTrousers"]],
    [["Gorros, bonés e chapéus personalizados","Custom beanies, caps and hats","Bonnets, casquettes et chapeaux personnalisés","Gorros, gorras y sombreros personalizados"], ["headwear"]],
    [["Fardamento técnico","Technical workwear","Vêtements techniques","Ropa técnica"], ["apparelEnquiry"]],
  ] },
  { id: 'stationery', title: ["Papelaria & Comunicação Impressa","Stationery & Print","Papeterie & communication imprimée","Papelería y comunicación impresa"], families: [
    [["Cartões de visita premium","Premium business cards","Cartes de visite premium","Tarjetas de visita premium"], ["businessCard"]],
    [["Flyers, desdobráveis e catálogos","Flyers, folded leaflets and catalogues","Flyers, dépliants et catalogues","Flyers, folletos plegados y catálogos"], ["flyer","folder","printCatalogue"]],
    [["Papel timbrado e envelopes corporativos","Corporate letterheads and envelopes","Papier à en-tête et enveloppes d’entreprise","Papel con membrete y sobres corporativos"], ["letterhead","envelope"]],
    [["Etiquetas, autocolantes e selos de embalagem","Labels, stickers and packaging seals","Étiquettes, autocollants et scellés d’emballage","Etiquetas, adhesivos y sellos para embalajes"], ["label"]],
  ] },
  { id: 'signage', title: ["Sinalética Exterior & Grande Formato","Outdoor Signage & Large Format","Signalétique extérieure & grand format","Señalética exterior y gran formato"], families: [
    [["Lonas e banners de fachada","Façade banners","Bâches et banderoles de façade","Lonas y pancartas de fachada"], ["banner"]],
    [["Vinil e decoração para montras","Shop window vinyl and graphics","Vinyle et décoration de vitrine","Vinilo y decoración de escaparates"], ["windowVinyl"]],
    [["Placas informativas e sinalética interior","Information signs and indoor signage","Plaques d’information et signalétique intérieure","Placas informativas y señalética interior"], ["indoorSignage"]],
  ] },
  { id: 'gifts', title: ["Brindes & Kits de Empresa","Corporate Gifts & Kits","Cadeaux & kits d’entreprise","Regalos y kits de empresa"], families: [
    [["Canecas, garrafas térmicas e copos","Mugs, insulated bottles and tumblers","Mugs, bouteilles isothermes et gobelets","Tazas, botellas térmicas y vasos"], ["mug","bottle"]],
    [["Canetas e blocos de notas executivos","Executive pens and notepads","Stylos et blocs-notes professionnels","Bolígrafos y blocs de notas ejecutivos"], ["pen","notepad"]],
    [["Sacos, mochilas e tote bags","Bags, backpacks and totes","Sacs, sacs à dos et cabas","Bolsas, mochilas y tote bags"], ["bags"]],
    [["Toalhas e têxteis para hotelaria/estética","Towels and textiles for hospitality and salons","Serviettes et textiles pour l’hôtellerie et les instituts","Toallas y textiles para hostelería y estética"], ["towels","bedding"]],
    [["Quadros decorativos para escritórios","Decorative wall art for offices","Tableaux décoratifs pour bureaux","Cuadros decorativos para oficinas"], ["wallArt"]],
  ], extras: ["accessories"] },
  { id: 'external', title: ["Design para Aplicação Externa","Design for Third-Party Application","Design pour pose par un tiers","Diseño para aplicación externa"], families: [
    [["Decoração de viaturas e carrinhas","Car and van graphics","Habillage graphique pour véhicules et utilitaires","Rotulación de vehículos y furgonetas"], ["vanDesign"]],
    [["Personalização de capacetes e equipamentos","Helmet and equipment graphics","Personnalisation graphique de casques et équipements","Personalización de cascos y equipos"], ["helmetDesign"]],
    [["Maquetes para suportes físicos","Artwork for physical surfaces","Maquettes pour supports physiques","Maquetas para soportes físicos"], ["otherDesign"]],
  ] },
];

export const productSpotlights = [
  ["reviewPlate", "personalize", ["Tecnologia & Reputação Google","Google Reviews & NFC","Avis Google & NFC","Tecnología y reputación en Google"], ["Placas de Avaliações Google NFC","Google Review NFC Signs","Plaques NFC pour avis Google","Placas NFC para reseñas de Google"], ["Facilite o acesso à sua página de avaliações Google com um simples toque no telemóvel. Ideal para balcões, clínicas e restaurantes.","Make your Google review page easy to find with a tap. Designed for counters, clinics and restaurants.","Facilitez l’accès à votre page d’avis Google d’un simple geste. Idéal pour les comptoirs, cabinets et restaurants.","Facilita el acceso a tu página de reseñas de Google con un toque. Ideal para mostradores, clínicas y restaurantes."]],
  ["tshirt", "personalize", ["Vestuário Corporativo","Corporate Clothing","Vêtements d’entreprise","Ropa corporativa"], ["Fardamento & T-shirts Personalizadas","Uniforms & Custom T-shirts","Uniformes & T-shirts personnalisés","Uniformes y camisetas personalizadas"], ["Personalize t-shirts, pólos, sweatshirts, casacos e roupa de trabalho com a identidade da sua empresa, através de bordado ou estampagem conforme o produto.","Put your brand on T-shirts, polos, sweatshirts, jackets and workwear. Embroidery or printing options depend on the garment.","Habillez vos équipes à vos couleurs, du polo à la veste. Broderie ou impression selon le vêtement et sa compatibilité.","Personaliza camisetas, polos, sudaderas, chaquetas y ropa de trabajo. Las opciones de bordado o estampación dependen de la prenda."]],
  ["vanDesign", "quote", ["Publicidade Móvel","Mobile Advertising","Publicité mobile","Publicidad móvil"], ["Design para Viaturas & Carrinhas","Car & Van Graphics Design","Design pour véhicules & utilitaires","Diseño para vehículos y furgonetas"], ["Criamos o design para personalizar carros e carrinhas comerciais, com ficheiros técnicos preparados para aplicação por um parceiro especializado.","We design commercial car and van graphics and prepare production artwork for a specialist installer.","Nous créons l’habillage de voitures et utilitaires et préparons les fichiers techniques pour une pose par un spécialiste.","Diseñamos la rotulación de coches y furgonetas comerciales y preparamos archivos técnicos para su aplicación por un especialista."]],
  ["businessCard", "personalize", ["Impressão & Papelaria","Print & Stationery","Impression & papeterie","Impresión y papelería"], ["Cartões de Visita & Papelaria Premium","Premium Business Cards & Stationery","Cartes de visite & papeterie premium","Tarjetas de visita y papelería premium"], ["Apresente a sua marca com cartões de visita, flyers, etiquetas e materiais impressos personalizados para a sua empresa.","Present your brand with custom business cards, flyers, labels and other printed materials.","Présentez votre marque avec des cartes de visite, flyers, étiquettes et supports imprimés personnalisés.","Presenta tu marca con tarjetas de visita, flyers, etiquetas y otros materiales impresos personalizados."]],
  ["banner", "quote", ["Grande Formato & Exterior","Large Format & Outdoor","Grand format & extérieur","Gran formato y exterior"], ["Lonas, Montras & Sinalética de Loja","Banners, Shop Windows & Retail Signage","Bâches, vitrines & signalétique de magasin","Lonas, escaparates y señalética comercial"], ["Destaque o seu espaço com soluções personalizadas para lonas publicitárias, vinil de montra e sinalética comercial.","Give your premises a distinctive look with custom options for banners, window vinyl and retail signage. Specifications are subject to review.","Mettez votre espace en valeur avec des solutions sur mesure pour bâches, vinyles de vitrine et signalétique commerciale. Les spécifications restent à valider.","Destaca tu espacio con soluciones personalizadas para lonas, vinilo de escaparate y señalética comercial. Las especificaciones quedan por confirmar."]],
] as const satisfies readonly (readonly [ProductId, 'personalize' | 'quote', ProductTranslation, ProductTranslation, ProductTranslation])[];


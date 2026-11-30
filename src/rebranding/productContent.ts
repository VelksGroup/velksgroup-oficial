import type { Locale } from './messages';
import { productGroups, productSpotlights } from './productMerchandising';

const localeIndex: Record<Locale, number> = { 'pt-PT': 0, en: 1, fr: 2, es: 3 };
const categoryIds = ['nfc', 'apparel', 'stationery', 'signage', 'gifts', 'external'] as const;
type Category = typeof categoryIds[number];
export type ProductTranslation = readonly [string, string, string, string];
type Method = 'partner' | 'pod' | 'design';

const definitions = [
  ["nfc","reviewPlate","placas-avaliacoes-google-nfc","partner","Placas de avaliações Google com NFC","Google review NFC signs","Plaques NFC pour avis Google","Placas NFC para reseñas de Google"],
  ["nfc","nfcCard","cartoes-nfc-google","partner","Cartões NFC Google","Google NFC cards","Cartes NFC Google","Tarjetas NFC Google"],
  ["stationery","businessCard","cartoes-de-visita","partner","Cartões de visita","Business cards","Cartes de visite","Tarjetas de visita"],
  ["stationery","flyer","flyers","partner","Flyers","Flyers","Flyers","Flyers"],
  ["stationery","folder","folders","partner","Folders","Presentation folders","Chemises de présentation","Carpetas de presentación"],
  ["stationery","letterhead","papel-timbrado","partner","Papel timbrado","Letterheads","Papier à en-tête","Papel con membrete"],
  ["stationery","envelope","envelopes","partner","Envelopes","Envelopes","Enveloppes","Sobres"],
  ["stationery","label","etiquetas","partner","Etiquetas","Labels","Étiquettes","Etiquetas"],
  ["signage","banner","lonas-banners","partner","Lonas e banners grandes","Large banners","Bâches et grandes banderoles","Lonas y pancartas grandes"],
  ["apparel","tshirt","t-shirts-personalizadas","pod","T-shirts personalizadas","Custom T-shirts","T-shirts personnalisés","Camisetas personalizadas"],
  ["apparel","sweatshirt","moletons-personalizados","pod","Moletons personalizados","Custom sweatshirts","Sweatshirts personnalisés","Sudaderas personalizadas"],
  ["apparel","jacket","casacos-personalizados","pod","Casacos personalizados","Custom jackets","Vestes personnalisées","Chaquetas personalizadas"],
  ["apparel","apparelEnquiry","vestuario-sob-consulta","partner","Vestuário personalizado","Custom clothing","Vêtements personnalisés","Ropa personalizada"],
  ["gifts","mug","canecas-personalizadas","pod","Canecas personalizadas","Custom mugs","Mugs personnalisés","Tazas personalizadas"],
  ["gifts","bottle","garrafas-personalizadas","partner","Garrafas personalizadas","Custom bottles","Gourdes personnalisées","Botellas personalizadas"],
  ["gifts","pen","canetas-personalizadas","partner","Canetas personalizadas","Custom pens","Stylos personnalisés","Bolígrafos personalizados"],
  ["gifts","wallArt","quadros-personalizados","pod","Quadros personalizados","Custom wall art","Tableaux personnalisés","Cuadros personalizados"],
  ["gifts","bags","malas-sacos-personalizados","pod","Malas e sacos personalizados","Custom bags and totes","Sacs et cabas personnalisés","Bolsos y bolsas personalizados"],
  ["gifts","towels","toalhas-personalizadas","pod","Toalhas personalizadas","Custom towels","Serviettes personnalisées","Toallas personalizadas"],
  ["gifts","bedding","cobertas-lencois-personalizados","partner","Cobertas e lençóis personalizados","Custom blankets and sheets","Couvertures et draps personnalisés","Mantas y sábanas personalizadas"],
  ["gifts","accessories","acessorios-sob-consulta","partner","Acessórios personalizados","Custom accessories","Accessoires personnalisés","Accesorios personalizados"],
  ["external","vanDesign","design-para-carrinhas","design","Design para carrinhas","Van graphics design","Design pour utilitaires","Diseño para furgonetas"],
  ["external","helmetDesign","design-para-capacetes","design","Design para capacetes","Helmet graphics design","Design pour casques","Diseño para cascos"],
  ["external","otherDesign","design-para-suportes-fisicos","design","Design para suportes físicos","Design for physical surfaces","Design pour supports physiques","Diseño para soportes físicos"],
  ["nfc","counterDisplay","expositores-de-balcao","partner","Expositores de balcão","Counter displays","Présentoirs de comptoir","Expositores de mostrador"],
  ["apparel","workTrousers","calcas-de-trabalho-personalizadas","partner","Calças de trabalho","Work trousers","Pantalons de travail","Pantalones de trabajo"],
  ["apparel","headwear","gorros-bones-chapeus","partner","Gorros, bonés e chapéus","Beanies, caps and hats","Bonnets, casquettes et chapeaux","Gorros, gorras y sombreros"],
  ["stationery","printCatalogue","catalogos-impressos","partner","Catálogos impressos","Printed catalogues","Catalogues imprimés","Catálogos impresos"],
  ["signage","windowVinyl","vinil-para-montras","partner","Vinil de montra","Shop window vinyl","Vinyle de vitrine","Vinilo de escaparate"],
  ["signage","indoorSignage","sinaletica-interior","partner","Sinalética interior","Indoor signage","Signalétique intérieure","Señalética interior"],
  ["gifts","notepad","blocos-notas-executivos","partner","Blocos de notas executivos","Executive notepads","Blocs-notes professionnels","Blocs de notas ejecutivos"],
] as const satisfies readonly (readonly [Category, string, string, Method, ...ProductTranslation])[];

export type ProductId = typeof definitions[number][1];
type FulfillmentType = 'print-partner' | 'print-on-demand' | 'design-only';
type SupplierCandidate = 'printful' | 'gelato';

const fulfillment: Record<Method, FulfillmentType> = {
  partner: 'print-partner',
  pod: 'print-on-demand',
  design: 'design-only',
};

const candidates: Partial<Record<ProductId, readonly SupplierCandidate[]>> = {
  tshirt: ['printful', 'gelato'],
  sweatshirt: ['printful', 'gelato'],
  jacket: ['printful'],
  mug: ['printful', 'gelato'],
  wallArt: ['printful', 'gelato'],
  bags: ['printful', 'gelato'],
  towels: ['printful'],
  businessCard: ['gelato'],
  flyer: ['gelato'],
};

const ui = [
  {
    title: "Produtos & Equipamento para Empresas",
    intro: "Da roupa de trabalho aos cartões NFC de avaliações Google. Personalizamos cada detalhe com a marca da sua empresa, pronto a usar.",
    catalogue: "Ver catálogo completo",
    personalize: "Personalizar",
    quote: "Pedir orçamento",
    details: "Saber mais",
    customization: "Opções de personalização",
    order: "Como preparar um pedido",
    close: "Fechar",
    back: "Voltar ao catálogo",
    skip: "Saltar montra de produtos",
    extras: "Outros artigos",
    orderPhysical: "Indique a quantidade, o formato e onde pretende utilizar o produto.",
    orderDesign: "Partilhe o suporte, as medidas e os requisitos do impressor.",
    designOptions: "Arte, cobertura e acabamentos a definir com base no suporte.",
  },
  {
    title: "Products & Equipment for Businesses",
    intro: "From workwear to Google review NFC cards, we personalise every detail with your company’s brand, ready to use.",
    catalogue: "View the full catalogue",
    personalize: "Personalise",
    quote: "Request a quote",
    details: "Learn more",
    customization: "Personalisation options",
    order: "How to prepare a request",
    close: "Close",
    back: "Back to catalogue",
    skip: "Skip product showroom",
    extras: "Other items",
    orderPhysical: "Specify the quantity, format and intended use.",
    orderDesign: "Share the surface, measurements and printer requirements.",
    designOptions: "Artwork, coverage and finishes depend on the surface.",
  },
  {
    title: "Produits & équipements pour entreprises",
    intro: "Des vêtements de travail aux cartes NFC pour les avis Google, nous personnalisons chaque détail à vos couleurs, prêt à l’emploi.",
    catalogue: "Voir le catalogue complet",
    personalize: "Personnaliser",
    quote: "Demander un devis",
    details: "En savoir plus",
    customization: "Options de personnalisation",
    order: "Préparer une demande",
    close: "Fermer",
    back: "Retour au catalogue",
    skip: "Passer la sélection de produits",
    extras: "Autres articles",
    orderPhysical: "Précisez la quantité, le format et l’usage prévu.",
    orderDesign: "Transmettez le support, les dimensions et les exigences de l’imprimeur.",
    designOptions: "Visuel, couverture et finitions à définir selon le support.",
  },
  {
    title: "Productos y equipamiento para empresas",
    intro: "De la ropa de trabajo a las tarjetas NFC para reseñas de Google, personalizamos cada detalle con tu marca, listo para usar.",
    catalogue: "Ver catálogo completo",
    personalize: "Personalizar",
    quote: "Pedir presupuesto",
    details: "Saber más",
    customization: "Opciones de personalización",
    order: "Cómo preparar una solicitud",
    close: "Cerrar",
    back: "Volver al catálogo",
    skip: "Saltar selección de productos",
    extras: "Otros artículos",
    orderPhysical: "Indica la cantidad, el formato y el uso previsto.",
    orderDesign: "Comparte el soporte, las medidas y los requisitos de la imprenta.",
    designOptions: "Diseño, cobertura y acabados según el soporte.",
  },
] as const;

const catalogueDescriptions = [
  ["reviewPlate",["Placa de balcão para facilitar o acesso às avaliações.","A countertop sign for easy access to reviews.","Un support de comptoir pour accéder facilement aux avis.","Un expositor de mostrador para facilitar el acceso a las reseñas."]],
  ["nfcCard",["Cartões com NFC para abrir avaliações, links ou um contacto.","NFC cards that open reviews, links or contact details.","Des cartes NFC pour ouvrir des avis, des liens ou un contact.","Tarjetas NFC para abrir reseñas, enlaces o datos de contacto."]],
  ["businessCard",["Cartões com a sua identidade visual, para partilhar os seus contactos.","Cards in your visual identity for sharing contact details.","Des cartes à votre image pour partager vos coordonnées.","Tarjetas con tu identidad visual para compartir tus datos de contacto."]],
  ["tshirt",["Peças de vestuário personalizadas para marcas, equipas e empresas.","Custom clothing for brands, teams and businesses.","Des vêtements personnalisés pour les marques, les équipes et les entreprises.","Ropa personalizada para marcas, equipos y empresas."]],
  ["mug",["Canecas e acessórios com personalização para ofertas ou venda.","Custom mugs and accessories for gifting or resale.","Des mugs et accessoires personnalisés à offrir ou à vendre.","Tazas y accesorios personalizados para regalar o vender."]],
] as const satisfies readonly (readonly [ProductId, ProductTranslation])[];

const specificOptions: Partial<Record<ProductId, ProductTranslation>> = {
  banner: ["Formato, suporte e arte final para eventos ou sinalética.","Size, material and artwork for events or signage.","Format, support et fichier pour les événements ou la signalétique.","Formato, soporte y diseño para eventos o señalización."],
  sweatshirt: ["Cor, arte e posição da personalização no moletom.","Sweatshirt colour, artwork and placement.","Couleur, visuel et emplacement sur le sweatshirt.","Color, diseño y posición en la sudadera."],
  jacket: ["Modelo, cor e zonas de aplicação da marca.","Jacket style, colour and branding areas.","Modèle, couleur et zones de marquage de la veste.","Modelo, color y zonas de aplicación de marca."],
  apparelEnquiry: ["Tipo de peça, tamanhos e aplicação a estudar.","Garment type, sizes and branding to review.","Type de vêtement, tailles et marquage à étudier.","Tipo de prenda, tallas y personalización por evaluar."],
  pen: ["Cor e área de marcação a definir com o formato da caneta.","Colour and branding area to suit the pen format.","Couleur et zone de marquage à définir selon le stylo.","Color y zona de marcaje según el formato del bolígrafo."],
  wallArt: ["Dimensões, imagem e suporte a escolher.","Dimensions, image and mounting material to choose.","Dimensions, image et support à choisir.","Dimensiones, imagen y soporte por elegir."],
  bags: ["Formato, material e aplicação da marca.","Format, material and branding placement.","Format, matière et emplacement du marquage.","Formato, material y ubicación de la marca."],
  towels: ["Formato, cor e área de personalização.","Size, colour and personalisation area.","Format, couleur et zone de personnalisation.","Formato, color y zona de personalización."],
  bedding: ["Dimensões do tecido e composição gráfica.","Fabric dimensions and artwork layout.","Dimensions du tissu et composition du visuel.","Dimensiones del tejido y composición gráfica."],
  accessories: ["Objeto, material e acabamento definidos caso a caso.","Item, material and finish agreed case by case.","Objet, matière et finition à définir au cas par cas.","Objeto, material y acabado definidos caso por caso."],
  vanDesign: ["Grafismo para as superfícies da carrinha, preparado à escala do suporte.","Van graphics artwork prepared to match the vehicle panels.","Création graphique adaptée aux panneaux du véhicule.","Diseño gráfico adaptado a los paneles de la furgoneta."],
  helmetDesign: ["Grafismo para o capacete, tendo em conta a forma e a área aplicável.","Helmet artwork designed around its shape and usable area.","Création graphique adaptée à la forme et à la zone utilisable du casque.","Diseño adaptado a la forma y al área disponible del casco."],
  otherDesign: ["Arte final para um suporte físico a definir com o cliente.","Print-ready artwork for a physical surface agreed with the client.","Fichier prêt à imprimer pour un support physique défini avec le client.","Archivo listo para imprimir en un soporte físico definido con el cliente."],
};

const carriedOptions: Record<Locale, Partial<Record<ProductId, readonly [string, string, string]>>> = {
  "pt-PT": {
    reviewPlate: ["Uma placa de balcão para facilitar o acesso à página de avaliações.","Identidade visual, mensagem e endereço de destino da aproximação NFC.","Indicar os locais de utilização, a quantidade e o endereço do perfil."],
    nfcCard: ["Um cartão físico para partilhar uma apresentação ou um contacto por aproximação.","Arte da frente e verso e endereço de destino.","Definir o destino digital, o grafismo e a quantidade pretendida."],
    tshirt: ["Vestuário para equipas, eventos ou coleções de marca.","Cor, posicionamento da arte e composição gráfica.","Indicar tamanhos, quantidades e áreas de impressão a avaliar."],
    mug: ["Uma peça de uso diário para integrar a identidade da marca.","Grafismo, mensagem e área de impressão.","Partilhar a arte e a quantidade pretendida."],
    bottle: ["Garrafas reutilizáveis para equipas, eventos ou ações de marca.","Grafismo, formato e material a avaliar.","Indicar o formato, o uso previsto e a quantidade."],
    businessCard: ["Papelaria de contacto com a identidade visual da empresa.","Frente e verso, papel e acabamento a avaliar.","Definir os dados a imprimir, a arte e a quantidade."],
    flyer: ["Materiais impressos para divulgar uma oferta, evento ou serviço.","Formato, grafismo e impressão numa ou nas duas faces.","Indicar as dimensões desejadas, o ficheiro e a quantidade."],
    folder: ["Pastas para organizar propostas e materiais comerciais.","Formato, grafismo e configuração interior a avaliar.","Indicar os documentos a acomodar e a quantidade."],
    letterhead: ["Folhas com identidade visual para comunicação comercial.","Cabeçalho, rodapé e tipo de papel a avaliar.","Definir o formato, a arte final e a quantidade."],
    envelope: ["Correspondência comercial com identidade visual própria.","Formato, posição da marca e áreas de impressão.","Indicar o conteúdo previsto, as dimensões e a quantidade."],
    label: ["Elementos impressos para identificar produtos ou embalagens.","Forma, dimensões, superfície e grafismo a avaliar.","Descrever a superfície de aplicação e a quantidade desejada."],
  },
  "en": {
    reviewPlate: ["A countertop sign providing quick access to your review page.","Brand artwork, message and NFC destination.","Specify the placement, quantity and profile address."],
    nfcCard: ["A physical card for sharing a profile or contact with a tap.","Front and back artwork and the destination address.","Specify the digital destination, artwork and quantity."],
    tshirt: ["Clothing for teams, events or branded collections.","Colour, artwork placement and design.","Specify sizes, quantities and print areas for review."],
    mug: ["An everyday item carrying your brand identity.","Artwork, wording and print area for review.","Share the artwork and desired quantity."],
    bottle: ["Reusable bottles for teams, events or brand activities.","Artwork, format and material for review.","Describe the format, intended use and quantity."],
    businessCard: ["Printed contact details designed around your brand.","Front and back, paper and finish for review.","Specify the print details, artwork and quantity."],
    flyer: ["Printed materials for sharing an offer, event or service.","Format, design and single- or double-sided printing.","Specify the dimensions, artwork file and quantity."],
    folder: ["Folders for organising proposals and sales materials.","Size, artwork and internal layout for review.","Specify the documents to hold and the required quantity."],
    letterhead: ["Branded sheets for business correspondence.","Header, footer and paper type for review.","Specify the format, final artwork and quantity."],
    envelope: ["Branded envelopes for business correspondence.","Format, logo placement and print areas.","Specify the intended contents, dimensions and quantity."],
    label: ["Printed pieces for identifying products or packaging.","Shape, dimensions, surface and artwork for review.","Describe the application surface and required quantity."],
  },
  "fr": {
    reviewPlate: ["Un support de comptoir qui facilite l’accès à votre page d’avis.","Identité visuelle, message et adresse de destination NFC.","Précisez les emplacements, la quantité et l’adresse du profil."],
    nfcCard: ["Une carte physique pour partager un profil ou un contact par simple approche.","Visuels recto verso et adresse de destination.","Précisez la destination numérique, le visuel et la quantité."],
    tshirt: ["Des vêtements pour les équipes, les événements ou les collections de marque.","Couleur, emplacement et composition du visuel.","Précisez les tailles, les quantités et les zones à imprimer."],
    mug: ["Un objet du quotidien aux couleurs de votre marque.","Visuel, message et zone d’impression à valider.","Partagez le visuel et la quantité souhaitée."],
    bottle: ["Des gourdes réutilisables pour les équipes et les événements.","Visuel, format et matière à étudier.","Indiquez le format, l’usage prévu et la quantité."],
    businessCard: ["Des coordonnées imprimées dans l’univers graphique de votre entreprise.","Recto verso, papier et finition à étudier.","Précisez les informations, le visuel et la quantité."],
    flyer: ["Des supports imprimés pour présenter une offre, un événement ou un service.","Format, visuel et impression recto ou recto verso.","Indiquez les dimensions, le fichier et la quantité."],
    folder: ["Des pochettes pour classer vos propositions et supports commerciaux.","Format, visuel et configuration intérieure à étudier.","Précisez les documents à ranger et la quantité."],
    letterhead: ["Des feuilles aux couleurs de la marque pour votre correspondance.","En-tête, pied de page et type de papier à étudier.","Précisez le format, le fichier final et la quantité."],
    envelope: ["Des enveloppes aux couleurs de votre entreprise.","Format, position du logo et zones d’impression.","Indiquez le contenu, les dimensions et la quantité."],
    label: ["Des supports imprimés pour identifier produits ou emballages.","Forme, dimensions, surface et visuel à étudier.","Décrivez la surface de pose et la quantité souhaitée."],
  },
  "es": {
    reviewPlate: ["Un expositor de mostrador que facilita el acceso a tu página de reseñas.","Identidad visual, mensaje y dirección de destino NFC.","Indica dónde se usará, la cantidad y la dirección del perfil."],
    nfcCard: ["Una tarjeta física para compartir un perfil o un contacto por proximidad.","Diseño de ambas caras y dirección de destino.","Define el destino digital, el diseño y la cantidad."],
    tshirt: ["Ropa para equipos, eventos o colecciones de marca.","Color, posición y composición del diseño.","Indica tallas, cantidades y zonas de impresión para revisar."],
    mug: ["Un objeto de uso diario con la identidad de tu marca.","Diseño, mensaje y zona de impresión por validar.","Comparte el diseño y la cantidad deseada."],
    bottle: ["Botellas reutilizables para equipos, eventos o acciones de marca.","Diseño, formato y material por evaluar.","Indica el formato, el uso previsto y la cantidad."],
    businessCard: ["Datos de contacto impresos con la identidad de la empresa.","Anverso y reverso, papel y acabado por evaluar.","Indica los datos a imprimir, el diseño y la cantidad."],
    flyer: ["Material impreso para difundir una oferta, evento o servicio.","Formato, diseño e impresión a una o dos caras.","Indica las dimensiones, el archivo y la cantidad."],
    folder: ["Carpetas para organizar propuestas y material comercial.","Formato, diseño y configuración interior por evaluar.","Indica los documentos que deben caber y la cantidad."],
    letterhead: ["Hojas con identidad visual para correspondencia comercial.","Encabezado, pie y tipo de papel por evaluar.","Indica el formato, el diseño final y la cantidad."],
    envelope: ["Correspondencia comercial con identidad visual propia.","Formato, posición de marca y zonas de impresión.","Indica el contenido previsto, las dimensiones y la cantidad."],
    label: ["Piezas impresas para identificar productos o envases.","Forma, dimensiones, superficie y diseño por evaluar.","Describe la superficie de aplicación y la cantidad."],
  },
};

export type ProductImage = { src: string; mobile?: { src: string; width: number }; width: number; height: number };
export type Product = {
  id: ProductId;
  slug: string;
  title: string;
  shortTitle: string;
  category: Category;
  audience: 'both';
  fulfillmentType: FulfillmentType;
  candidateSuppliers: readonly SupplierCandidate[];
  customizable: boolean;
  status: 'pending-validation' | 'by-enquiry';
  image?: ProductImage;
  description: string;
  highlights: readonly [string, string];
};

function productPhoto(stem: string, width: number, height: number, mobileWidth?: number): ProductImage {
  const base = '/rebranding/products/' + stem;
  return {
    src: base + '.webp',
    mobile: mobileWidth === undefined ? undefined : { src: base + '-' + mobileWidth + '.webp', width: mobileWidth },
    width,
    height,
  };
}

function spotlightPhoto(stem: string): ProductImage {
  const base = '/rebranding/products/velks-' + stem;
  return { src: base + '-928.webp', mobile: { src: base + '-464.webp', width: 464 }, width: 928, height: 1152 };
}

const spotlightImages = {
  reviewPlate: spotlightPhoto('nfc-plate'),
  tshirt: spotlightPhoto('corporate-wear'),
  vanDesign: spotlightPhoto('vehicle-graphics'),
  businessCard: spotlightPhoto('business-stationery'),
  banner: spotlightPhoto('storefront-signage'),
} satisfies Record<typeof productSpotlights[number][0], ProductImage>;

const productImages: Partial<Record<ProductId, ProductImage>> = {
  ...spotlightImages,
  nfcCard: productPhoto('google-nfc-card', 500, 500),
  mug: productPhoto('custom-mug', 610, 610, 480),
};

export function getProductShowroom(locale: Locale) {
  const language = localeIndex[locale];
  const copy = ui[language];
  const products: Product[] = definitions.map(([category, id, slug, method, ...names]) => {
    const previous = carriedOptions[locale][id];
    const feature = catalogueDescriptions.find(([featureId]) => featureId === id);
    const custom = specificOptions[id]?.[language] ?? previous?.[1] ?? copy.designOptions;
    return {
      id, slug, title: names[language], shortTitle: names[language], category,
      audience: 'both', fulfillmentType: fulfillment[method], candidateSuppliers: candidates[id] ?? [],
      customizable: true, status: id.endsWith('Enquiry') || id === 'accessories' || method === 'design' ? 'by-enquiry' : 'pending-validation',
      image: productImages[id],
      description: feature && id !== 'tshirt' && id !== 'mug' ? feature[1][language] : previous?.[0] ?? custom,
      highlights: [custom, previous?.[2] ?? (method === 'design' ? copy.orderDesign : copy.orderPhysical)],
    };
  });

  const productsById = new Map(products.map(product => [product.id, product]));
  const featured = productSpotlights.map(([id, action, tag, title, description]) => ({
    ...productsById.get(id)!,
    image: spotlightImages[id],
    action,
    tag: tag[language],
    title: title[language],
    description: description[language],
  }));

  return {
    copy,
    products,
    featured,
    categories: productGroups.map(group => ({
      id: group.id,
      name: group.title[language],
      families: group.families.map(([title, ids]) => ({
        title: title[language],
        products: ids.map(id => productsById.get(id)!),
      })),
      extras: group.extras?.map(id => productsById.get(id)!) ?? [],
    })),
  };
}

export type FeaturedProduct = ReturnType<typeof getProductShowroom>['featured'][number];

import type { Locale } from './messages';

export const catalogue = {
  web: { slug: 'websites', conversion: 'quote' },
  ecommerce: { slug: 'e-commerce', conversion: 'quote' },
  web3d: { slug: 'websites-3d', conversion: 'quote' },
  brand: { slug: 'branding-identidade-visual', conversion: 'quote' },
  profile: { slug: 'google-business-profile', conversion: 'hire' },
  paid: { slug: 'gestao-trafego-pago', conversion: 'quote' },
  social: { slug: 'gestao-redes-sociais', conversion: 'quote' },
  receptionist: { slug: 'rececionista-ia', conversion: 'demo', status: 'validation' },
  orion: { slug: 'orion-ai', conversion: 'visit', status: 'validation', href: 'https://www.velks.space/' },
  stock: { slug: 'app-estoque-ai', conversion: 'demo', status: 'validation' },
  management: { slug: 'apps-de-gestao', conversion: 'quote' },
  visualizer: { slug: 'velks-ai-visualizer-3d', conversion: 'demo', status: 'preparation' },
  custom: { slug: 'apps-personalizados', conversion: 'quote' },
  menus: { slug: 'menus-digitais-3d', conversion: 'demo', status: 'preparation' },
} as const;

export type ServiceId = keyof typeof catalogue;
export const spotlights: readonly ServiceId[] = ['web', 'web3d', 'brand', 'paid', 'receptionist'];

type OfferText = readonly [name: string, benefit: string, description: string];
const offers: Record<Locale, Record<ServiceId, OfferText>> = {
  'pt-PT': {
    web: ['Websites', 'Uma presença profissional que facilita pedidos de contacto.', 'Estrutura, conteúdos e formulários adaptados ao negócio, com navegação pensada para telemóvel.'],
    ecommerce: ['E-commerce', 'Ajude os clientes a encontrar e escolher os seus produtos.', 'Organização do catálogo, fichas de produto e percurso de compra, definidos com a equipa.'],
    web3d: ['Websites 3D', 'Mostre produtos e espaços a partir de ângulos impossíveis numa fotografia.', 'Experiências 3D integradas no website, com alternativa visual para dispositivos sem WebGL.'],
    brand: ['Branding e Identidade Visual', 'Apresente uma marca reconhecível, da montra ao ecrã.', 'Identidade, tipografia, paleta e orientações para aplicar a marca nos diferentes canais.'],
    profile: ['Google Business Profile', 'Facilite a descoberta do negócio e o contacto na sua área.', 'Revisão de horários, categorias, serviços e conteúdos do perfil na Pesquisa Google e no Maps.'],
    paid: ['Tráfego Pago', 'Coloque os seus serviços diante de pessoas que os procuram.', 'Planeamento de campanhas, públicos, criativos e medição de ações relevantes.'],
    social: ['Gestão de Redes Sociais', 'Mantenha uma presença regular com conteúdos alinhados com a marca.', 'Planeamento editorial, formatos por canal e calendário de publicação acordado.'],
    receptionist: ['Rececionista IA', 'Explore como recolher pedidos por telefone fora do horário.', "Avalie com a nossa equipa um atendimento telefónico que recolha pedidos e os encaminhe segundo as suas regras."],
    orion: ['ORION AI', 'Explore como organizar pedidos de diferentes pontos de entrada.', "Brief para centralizar pedidos de vários canais e os encaminhar para a equipa comercial."],
    stock: ['App Estoque AI', 'Consulte entradas, saídas e quantidades num só lugar.', "Defina os movimentos de stock e a informação de disponibilidade que a sua equipa precisa de consultar."],
    management: ['Apps de Gestão', 'Reúna tarefas, pedidos e informação operacional num só local.', 'Definição de fluxos, permissões e ecrãs de gestão adaptados à equipa.'],
    visualizer: ['VELKS AI Visualizer 3D', 'Experimente diferentes opções visuais antes de decidir.', "Discuta como apresentar variações de materiais e acabamentos antes da escolha do cliente."],
    menus: ['Menus Digitais 3D', 'Explore como apresentar pratos e opções num menu digital interativo.', "Planeie um menu móvel com elementos 3D e uma alternativa visual."],
    custom: ['Apps Personalizados', 'Adapte a ferramenta ao processo que a sua equipa já conhece.', 'Mapeamento, prototipagem e desenvolvimento de fluxos específicos do negócio.'],
  },
  en: {
    web: ['Websites', 'Give potential customers a clear way to contact you.', 'Site structure, content and forms tailored to your business, with mobile-first navigation.'],
    ecommerce: ['E-commerce', 'Help customers find and choose the right products.', 'Catalogue structure, product pages and the buying journey, agreed with your team.'],
    web3d: ['3D Websites', 'Show products and spaces from angles a photograph cannot capture.', 'Interactive website scenes with a visual fallback for devices without WebGL.'],
    brand: ['Branding and Visual Identity', 'Make your brand recognisable from storefront to screen.', 'Identity, typography, colour and practical guidance for brand use across channels.'],
    profile: ['Google Business Profile', 'Help nearby customers find and contact your business.', 'Review of opening hours, categories, services and content on Google Search and Maps.'],
    paid: ['Paid Advertising Management', 'Put your services in front of people looking for them.', 'Campaign planning, audiences, creatives and measurement of relevant actions.'],
    social: ['Social Media Management', 'Keep a regular presence with content that fits your brand.', 'Editorial planning, channel-specific formats and an agreed publishing schedule.'],
    receptionist: ['AI Receptionist', 'Explore ways to capture phone enquiries outside business hours.', "Discuss a phone workflow that captures enquiries and routes them according to your team's rules."],
    orion: ['ORION AI', 'Explore how to organise enquiries from different entry points.', "Scope a workflow to collect leads from different channels and route them to sales."],
    stock: ['App Estoque AI', 'See stock in, stock out and availability in one place.', "Define the inventory movements and availability your team needs to track by item."],
    management: ['Management Apps', 'Bring tasks, requests and operational information into one place.', 'Design of workflows, permissions and management screens around your team.'],
    visualizer: ['VELKS AI Visualizer 3D', 'Explore visual options before making a decision.', "Discuss how to show customers variations in materials and finishes before they choose."],
    menus: ['3D Digital Menus', 'Explore how to present dishes and options in an interactive digital menu.', "Plan a mobile menu with interactive 3D elements and an alternative visual view."],
    custom: ['Custom Applications', 'Match the tool to the process your team already knows.', 'Mapping, prototyping and development for business-specific workflows.'],
  },
  fr: {
    web: ['Sites web', 'Facilitez la prise de contact avec votre entreprise.', 'Structure, contenus et formulaires adaptés à votre activité, avec une navigation pensée pour le mobile.'],
    ecommerce: ['E-commerce', 'Aidez vos clients à trouver et à choisir leurs produits.', 'Organisation du catalogue, fiches produits et parcours d’achat définis avec votre équipe.'],
    web3d: ['Sites web 3D', 'Présentez vos produits sous des angles inaccessibles en photo.', 'Scènes 3D intégrées au site, avec une alternative visuelle sans WebGL.'],
    brand: ['Branding et Identité Visuelle', 'Rendez votre marque reconnaissable de la vitrine à l’écran.', 'Identité, typographie, palette et guide pour appliquer la marque sur chaque support.'],
    profile: ['Google Business Profile', 'Aidez vos clients proches à vous trouver et à vous contacter.', 'Révision des horaires, catégories, services et contenus sur Google et Maps.'],
    paid: ['Gestion des Campagnes Payantes', 'Présentez vos services aux personnes qui les recherchent.', 'Planification des campagnes, des audiences, des créations et de la mesure.'],
    social: ['Gestion des Réseaux Sociaux', 'Publiez régulièrement des contenus cohérents avec votre marque.', 'Planification éditoriale, formats par canal et calendrier de publication convenu.'],
    receptionist: ['Réceptionniste IA', 'Explorez la prise de demandes téléphoniques hors horaires.', "Étudiez un accueil téléphonique qui recueille les demandes et les achemine selon vos règles."],
    orion: ['ORION AI', 'Explorez comment organiser des demandes de différentes sources.', "Cadrez la collecte des contacts de différents canaux et leur transmission à l’équipe commerciale."],
    stock: ['App Estoque AI', 'Consultez entrées, sorties et disponibilités au même endroit.', "Définissez les mouvements de stock et les disponibilités à suivre par article."],
    management: ['Applications de gestion', 'Réunissez tâches, demandes et informations opérationnelles au même endroit.', 'Définition des flux, des droits et des écrans de gestion adaptés à votre équipe.'],
    visualizer: ['VELKS AI Visualizer 3D', 'Explorez plusieurs options visuelles avant de choisir.', "Étudiez comment présenter des variantes de matériaux et de finitions avant la décision du client."],
    menus: ['Menus numériques 3D', 'Explorez la présentation de plats et d’options dans un menu numérique interactif.', "Préparez un menu mobile avec des éléments 3D et une alternative visuelle."],
    custom: ['Applications Sur Mesure', 'Adaptez l’outil au processus que votre équipe connaît déjà.', 'Cartographie, prototypage et développement de flux propres à votre activité.'],
  },
  es: {
    web: ['Sitios web', 'Facilita el contacto con tu empresa desde la primera visita.', 'Estructura, contenidos y formularios adaptados al negocio, con navegación pensada para móviles.'],
    ecommerce: ['E-commerce', 'Ayuda a tus clientes a encontrar y elegir los productos.', 'Organización del catálogo, fichas de producto y recorrido de compra definidos con el equipo.'],
    web3d: ['Sitios web 3D', 'Muestra productos y espacios desde ángulos que una foto no ofrece.', 'Escenas 3D integradas en el sitio web, con una alternativa visual sin WebGL.'],
    brand: ['Branding e Identidad Visual', 'Haz que tu marca sea reconocible del escaparate a la pantalla.', 'Identidad, tipografía, paleta y pautas para aplicar la marca en distintos soportes.'],
    profile: ['Google Business Profile', 'Facilita que las personas de tu zona te encuentren y contacten.', 'Revisión de horarios, categorías, servicios y contenidos en Google y Maps.'],
    paid: ['Gestión de Publicidad de Pago', 'Muestra tus servicios a personas que ya los están buscando.', 'Planificación de campañas, audiencias, creatividades y medición de acciones relevantes.'],
    social: ['Gestión de Redes Sociales', 'Publica con regularidad contenidos que encajen con tu marca.', 'Planificación editorial, formatos por canal y calendario de publicación acordado.'],
    receptionist: ['Recepcionista IA', 'Explora cómo recoger solicitudes telefónicas fuera de horario.', "Estudia un flujo telefónico que recoja solicitudes y las derive según las reglas de tu equipo."],
    orion: ['ORION AI', 'Explora cómo organizar solicitudes de distintos puntos de entrada.', "Define cómo reunir contactos de distintos canales y derivarlos al equipo comercial."],
    stock: ['App Estoque AI', 'Consulta entradas, salidas y disponibilidad en un solo lugar.', "Define los movimientos de inventario y la disponibilidad que tu equipo necesita consultar por artículo."],
    management: ['Apps de Gestión', 'Reúne tareas, solicitudes e información operativa en un solo lugar.', 'Definición de flujos, permisos y pantallas de gestión adaptados al equipo.'],
    visualizer: ['VELKS AI Visualizer 3D', 'Explora opciones visuales antes de tomar una decisión.', "Estudia cómo presentar variantes de materiales y acabados antes de que el cliente elija."],
    menus: ['Menús Digitales 3D', 'Explora cómo presentar platos y opciones en un menú digital interactivo.', "Planifica un menú móvil con elementos 3D y una alternativa visual."],
    custom: ['Aplicaciones Personalizadas', 'Adapta la herramienta al proceso que tu equipo ya conoce.', 'Mapeo, prototipado y desarrollo de flujos específicos del negocio.'],
  },
};

const ui = {
  'pt-PT': { portfolio:'Trabalhos realizados', visit:'Visitar website', quote:'Pedir orçamento', hire:'Contratar', demo:'Solicitar demonstração', catalogue:'Ver catálogo completo', close:'Fechar', skip:'Saltar showroom' },
  en: { portfolio:'Portfolio', visit:'Visit website', quote:'Request a quote', hire:'Get started', demo:'Request a demo', catalogue:'Explore the full catalogue', close:'Close', skip:'Skip showroom' },
  fr: { portfolio:'Réalisations', visit:'Visiter le site', quote:'Demander un devis', hire:'Choisir ce service', demo:'Demander une démo', catalogue:'Voir le catalogue complet', close:'Fermer', skip:'Passer la sélection' },
  es: { portfolio:'Portafolio', visit:'Visitar sitio web', quote:'Pedir presupuesto', hire:'Contratar', demo:'Solicitar demostración', catalogue:'Ver catálogo completo', close:'Cerrar', skip:'Saltar selección' },
} satisfies Record<Locale, Record<string,string>>;

const editorial = {
  'pt-PT': { title: 'Soluções Digitais & IA', intro: 'Engenharia web, posicionamento e inteligência artificial desenhados para escalar a sua empresa.', quote: 'Solicitar orçamento', book: 'Pedir demonstração', catalogue: 'Ver todas as soluções digitais', cards: [
    ['Websites & E-commerce', 'Plataformas rápidas e orientadas para conversão que transformam visitas em oportunidades de contacto e pedidos de orçamento.'],
    ['Websites 3D', 'Apresente produtos e espaços com experiências tridimensionais interativas, muito além das possibilidades de uma fotografia convencional.'],
    ['Branding e Identidade Visual', 'Construa uma marca sólida e reconhecível, preparada para se destacar da montra ao ecrã.'],
    ['Tráfego Pago & Google', 'Ganhe visibilidade nas pesquisas relevantes e apresente a sua empresa a potenciais clientes com campanhas digitais orientadas por dados.'],
    ['Rececionista IA', 'Atendimento inteligente 24/7 para receber contactos, qualificar pedidos e apoiar agendamentos mesmo fora do horário.'],
  ] },
  'en': { title: 'Digital & AI Solutions', intro: 'Web engineering, brand positioning and artificial intelligence built around your business goals.', quote: 'Request a quote', book: 'Request a demo', catalogue: 'Explore all digital solutions', cards: [
    ['Websites & Ecommerce', 'Fast, conversion-focused websites and online stores that give visitors a clear way to get in touch or request a quote.'],
    ['3D Websites', 'Showcase products and spaces through interactive 3D experiences that go beyond conventional photography.'],
    ['Branding & Visual Identity', 'Build a distinctive brand that customers recognise from the shop window to the screen.'],
    ['Paid Media & Google', 'Reach people searching for your services with data-led digital campaigns.'],
    ['AI Receptionist', 'An AI receptionist designed to capture enquiries, qualify requests and assist with bookings around the clock.'],
  ] },
  'fr': { title: 'Solutions digitales & IA', intro: 'Développement web, positionnement et intelligence artificielle au service de la croissance de votre entreprise.', quote: 'Demander un devis', book: 'Demander une démo', catalogue: 'Voir toutes les solutions digitales', cards: [
    ['Sites web & e-commerce', 'Des sites rapides et conçus pour faciliter les prises de contact et les demandes de devis.'],
    ['Sites web 3D', 'Présentez vos produits et vos espaces grâce à des expériences 3D interactives qui vont au-delà de la photographie.'],
    ['Branding et identité visuelle', 'Construisez une marque reconnaissable et cohérente, de la vitrine à l’écran.'],
    ['Publicité digitale & Google', 'Touchez les personnes qui recherchent vos services grâce à des campagnes guidées par les données.'],
    ['Réceptionniste IA', 'Un accueil conçu pour recueillir et qualifier les demandes et faciliter les rendez-vous, même hors horaires.'],
  ] },
  'es': { title: 'Soluciones digitales e IA', intro: 'Ingeniería web, posicionamiento e inteligencia artificial para impulsar el crecimiento de tu empresa.', quote: 'Solicitar presupuesto', book: 'Solicitar una demostración', catalogue: 'Ver todas las soluciones digitales', cards: [
    ['Sitios web y e-commerce', 'Sitios rápidos y orientados a la conversión que facilitan el contacto y las solicitudes de presupuesto.'],
    ['Sitios web 3D', 'Presenta productos y espacios mediante experiencias 3D interactivas que van más allá de la fotografía convencional.'],
    ['Branding e identidad visual', 'Construye una marca sólida que tus clientes reconozcan del escaparate a la pantalla.'],
    ['Publicidad digital y Google', 'Llega a quienes buscan tus servicios con campañas digitales basadas en datos.'],
    ['Recepcionista con IA', 'Atención diseñada para recoger y cualificar solicitudes y facilitar citas incluso fuera del horario habitual.'],
  ] },
} as const;

export function getShowroom(locale: Locale) {
  const { cards, ...headings } = editorial[locale];
  const copy = { ...ui[locale], ...headings };
  const services = (Object.keys(catalogue) as ServiceId[]).map(id => {
    const meta = catalogue[id];
    const [name, benefit, description] = offers[locale][id];
    return {
      id, ...meta, name, benefit, description,
      primary: copy[meta.conversion],
      href: 'href' in meta ? meta.href : undefined,
    };
  });
  const featured = spotlights.map((id, index) => {
    const offer = services.find(item => item.id === id)!;
    const [name, benefit] = cards[index];
    return { ...offer, name, benefit, primary: id === 'receptionist' ? copy.book : copy.quote };
  });
  return { copy, services, featured };
}

export type ShowroomOffer = ReturnType<typeof getShowroom>['services'][number];
export type ShowroomCopy = ReturnType<typeof getShowroom>['copy'];
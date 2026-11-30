import type { Locale } from './international';

export const websiteModalities = ['essential', 'complete', 'custom'] as const;
export type WebsiteModality = typeof websiteModalities[number];

type WebsitesCopy = {
  service: string; h1: string; intro: string; demo: string;
  benefits: readonly [string, string, string]; explore: string;
  compareTitle: string; compareLabel: string;
  physical: readonly [string, string, string]; digital: readonly [string, string, string];
  flowTitle: string; flowIntro: string; opportunity: string;
  flow: readonly [string, string][];
  modesTitle: string; modesIntro: string; modeLabel: string;
  modes: Record<WebsiteModality, readonly [string, string, string]>;
  screen: readonly [string, string, string, string];
  modules: readonly [string, string, string, string];
  convertTitle: string; convertIntro: string; configure: string; contact: string; whatsapp: string;
  related: string; home: string; title: string; description: string;
};

export const websitesCopy: Record<Locale, WebsitesCopy> = {
  'pt-PT': {
    service:'Websites profissionais', h1:'A sua empresa merece ser encontrada.',
    intro:'Criamos websites à medida que apresentam o seu negócio, reforçam a confiança e facilitam a chegada de novos clientes.',
    demo:'Demonstração de website em portátil e smartphone', benefits:['Visibilidade','Credibilidade','Novos clientes'], explore:'Descobrir a experiência',
    compareTitle:'O seu próximo escritório não precisa de portas.', compareLabel:'Comparar formas de presença',
    physical:['Escritório físico','Uma localização. Um horário.','O alcance do espaço físico depende da localização, dos horários e da circulação de pessoas.'],
    digital:['Presença digital','Acessível 24 horas por dia.','Um website permite apresentar o seu negócio a potenciais clientes, mesmo quando a sua empresa está encerrada.'],
    flowTitle:'Da pesquisa ao pedido de orçamento.', flowIntro:'O seu website é o centro de um ecossistema digital.',
    opportunity:'Quando um potencial cliente procura os seus serviços e encontra pouca informação, pode acabar por contactar outra empresa.',
    flow:[
      ['SEO','Ajuda os motores de pesquisa a descobrir os serviços da empresa.'],
      ['Google Maps','Um perfil Google Business atualizado facilita a descoberta local.'],
      ['Redes sociais','Despertam interesse e reforçam a presença da marca.'],
      ['Tráfego pago','Pode acelerar a descoberta junto de públicos relevantes.'],
      ['Website','Apresenta o negócio num espaço próprio e facilita o contacto.'],
      ['Contactos e orçamentos','WhatsApp, formulários e telefone dão ao visitante formas de entrar em contacto.'],
    ],
    modesTitle:'Comece com o que precisa. Evolua quando estiver preparado.',
    modesIntro:'Adaptamos o projeto à fase atual da sua empresa, às suas prioridades e ao investimento disponível.',
    modeLabel:'Modalidade de website',
    modes:{
      essential:['Essencial','Landing page profissional','Uma página completa para apresentar serviços, trabalhos e contactos. Ideal para começar com um investimento mais controlado.'],
      complete:['Completo','Website multipágina','Páginas individuais por serviço, portfólio e estrutura de navegação preparada para acompanhar o crescimento da empresa.'],
      custom:['À medida','Plataforma personalizada','Funcionalidades específicas, integrações, áreas de cliente e sistemas desenvolvidos conforme as necessidades do negócio.'],
    },
    screen:['Apresentação','Serviços','Trabalhos','Contactos'], modules:['Integrações','Área de cliente','Formulários','Processos'],
    convertTitle:'Conte-nos o que pretende alcançar.', convertIntro:'Não precisa de ter tudo definido. Começamos por compreender o seu negócio.',
    configure:'Configurar o meu projeto', contact:'Falar com a VELKS',
    whatsapp:'Olá, VELKS Group! Gostaria de falar com a vossa equipa sobre a criação de um website para a minha empresa.',
    related:'Potencie o seu website.', home:'Início',
    title:'Criação de Websites Profissionais à Medida | VELKS Group',
    description:'Criamos websites profissionais, landing pages e plataformas à medida. Soluções adaptadas ao seu negócio e orçamento. Peça uma proposta personalizada à VELKS Group.',
  },
  en: {
    service:'Professional websites', h1:'Your business deserves to be found.',
    intro:'We build bespoke websites that showcase your business, earn trust and make it easier for new customers to get in touch.',
    demo:'Website demonstration on a laptop and smartphone', benefits:['Visibility','Credibility','New customers'], explore:'Explore the experience',
    compareTitle:'Your next office doesn’t need doors.', compareLabel:'Compare ways to reach customers',
    physical:['Physical office','One location. Set opening hours.','A physical location’s reach depends on where it is, when it opens and who passes by.'],
    digital:['Online presence','Accessible around the clock.','A website can introduce your business to potential customers even when your premises are closed.'],
    flowTitle:'From search to quote request.', flowIntro:'Your website connects the channels people use to find you.',
    opportunity:'When potential customers find little information about your services, they may end up contacting another business.',
    flow:[
      ['SEO','Helps search engines discover the services your business offers.'],
      ['Google Maps','An up-to-date Google Business Profile helps local customers find you.'],
      ['Social media','Builds interest and keeps your brand visible.'],
      ['Paid advertising','Can help you reach relevant audiences sooner.'],
      ['Website','Gives your business a home online and makes it easy to get in touch.'],
      ['Enquiries and quotes','Visitors can get in touch through WhatsApp, a form or by phone.'],
    ],
    modesTitle:'Start with what you need. Expand when you’re ready.',
    modesIntro:'We shape the project around where your business is today, what matters most and what you want to invest.',
    modeLabel:'Website format',
    modes:{
      essential:['Essential','Professional landing page','One complete page for your services, work and contact details. A practical place to start with a smaller investment.'],
      complete:['Complete','Multi-page website','Individual service pages, a portfolio and navigation designed to grow with your business.'],
      custom:['Bespoke','Custom platform','Features, integrations, customer portals and workflows built around the needs of your business.'],
    },
    screen:['Overview','Services','Work','Contact'], modules:['Integrations','Customer portal','Forms','Workflows'],
    convertTitle:'Tell us what you’d like to achieve.', convertIntro:'You don’t need to have it all worked out. We start by getting to know your business.',
    configure:'Configure my project', contact:'Talk to VELKS',
    whatsapp:'Hello, VELKS Group! I’d like to speak to your team about creating a website for my business.',
    related:'Get more from your website.', home:'Home',
    title:'Bespoke Web Design for Businesses | VELKS Group',
    description:'Professional web design for businesses, from landing pages to bespoke platforms. Tell VELKS Group what you need and request a tailored proposal.',
  },
  fr: {
    service:'Sites web professionnels', h1:'Votre entreprise mérite d’être trouvée.',
    intro:'Nous créons des sites web sur mesure qui présentent votre activité, inspirent confiance et facilitent le premier contact avec vos futurs clients.',
    demo:'Démonstration de site web sur ordinateur portable et smartphone', benefits:['Visibilité','Crédibilité','Nouveaux clients'], explore:'Découvrir l’expérience',
    compareTitle:'Votre prochain bureau n’a pas besoin de portes.', compareLabel:'Comparer les façons de présenter votre activité',
    physical:['Bureau physique','Une adresse. Des horaires.','La portée d’un établissement dépend de son emplacement, de ses horaires et du passage.'],
    digital:['Présence en ligne','Accessible 24 heures sur 24.','Un site web présente votre activité à de futurs clients, même lorsque votre établissement est fermé.'],
    flowTitle:'De la recherche à la demande de devis.', flowIntro:'Votre site web relie les canaux par lesquels vos clients vous découvrent.',
    opportunity:'Un prospect qui trouve peu d’informations sur vos services peut se tourner vers une autre entreprise.',
    flow:[
      ['Référencement naturel','Aide les moteurs de recherche à découvrir les services de votre entreprise.'],
      ['Google Maps','Une fiche Google Business Profile à jour facilite la recherche locale.'],
      ['Réseaux sociaux','Suscitent l’intérêt et renforcent la visibilité de votre marque.'],
      ['Publicité en ligne','Peut vous aider à toucher plus vite les publics qui vous intéressent.'],
      ['Site web','Présente votre activité sur un espace qui vous appartient et facilite la prise de contact.'],
      ['Contacts et devis','Les visiteurs peuvent vous joindre sur WhatsApp, par formulaire ou par téléphone.'],
    ],
    modesTitle:'Commencez par l’essentiel. Évoluez à votre rythme.',
    modesIntro:'Nous adaptons le projet à la situation de votre entreprise, à vos priorités et à votre budget.',
    modeLabel:'Format du site web',
    modes:{
      essential:['Essentiel','Page de présentation professionnelle','Une page complète pour présenter vos services, vos réalisations et vos coordonnées. Un point de départ avec un investissement maîtrisé.'],
      complete:['Complet','Site web multipage','Des pages dédiées à vos services, un portfolio et une navigation conçue pour accompagner la croissance de votre entreprise.'],
      custom:['Sur mesure','Plateforme personnalisée','Des fonctionnalités, intégrations, espaces clients et processus conçus selon vos besoins.'],
    },
    screen:['Présentation','Services','Réalisations','Contact'], modules:['Intégrations','Espace client','Formulaires','Processus'],
    convertTitle:'Parlez-nous de vos objectifs.', convertIntro:'Vous n’avez pas besoin d’avoir tout défini. Commençons par comprendre votre activité.',
    configure:'Configurer mon projet', contact:'Parler à VELKS',
    whatsapp:'Bonjour VELKS Group ! J’aimerais échanger avec votre équipe sur la création d’un site web pour mon entreprise.',
    related:'Tirez le meilleur parti de votre site.', home:'Accueil',
    title:'Création de sites web professionnels sur mesure | VELKS Group',
    description:'VELKS Group crée des sites web professionnels, des pages de présentation et des plateformes sur mesure. Demandez une proposition adaptée à votre activité.',
  },
  es: {
    service:'Sitios web profesionales', h1:'Tu empresa merece que la encuentren.',
    intro:'Creamos sitios web a medida que presentan tu negocio, transmiten confianza y facilitan el contacto con nuevos clientes.',
    demo:'Demostración de un sitio web en un portátil y un móvil', benefits:['Visibilidad','Credibilidad','Nuevos clientes'], explore:'Explorar la experiencia',
    compareTitle:'Tu próxima oficina no necesita puertas.', compareLabel:'Comparar formas de dar a conocer tu empresa',
    physical:['Oficina física','Una ubicación. Un horario.','El alcance de un local depende de su ubicación, su horario y de quién pase por delante.'],
    digital:['Presencia digital','Accesible las 24 horas.','Un sitio web presenta tu empresa a clientes potenciales incluso cuando el local está cerrado.'],
    flowTitle:'De la búsqueda a la solicitud de presupuesto.', flowIntro:'Tu sitio web conecta los canales que ayudan a descubrir tu empresa.',
    opportunity:'Si un posible cliente encuentra poca información sobre tus servicios, puede acabar contactando con otra empresa.',
    flow:[
      ['SEO','Ayuda a los buscadores a descubrir los servicios de tu empresa.'],
      ['Google Maps','Una ficha de Google Business Profile actualizada facilita que te encuentren en tu zona.'],
      ['Redes sociales','Despiertan interés y refuerzan la presencia de tu marca.'],
      ['Publicidad de pago','Puede ayudarte a llegar antes a públicos relevantes.'],
      ['Sitio web','Presenta tu negocio en un espacio propio y facilita el contacto.'],
      ['Contactos y presupuestos','Los visitantes pueden escribir por WhatsApp, usar un formulario o llamar.'],
    ],
    modesTitle:'Empieza por lo que necesitas. Amplía cuando estés preparado.',
    modesIntro:'Adaptamos el proyecto a la etapa de tu empresa, a tus prioridades y a la inversión disponible.',
    modeLabel:'Formato del sitio web',
    modes:{
      essential:['Esencial','Página web de presentación','Una sola página para mostrar servicios, trabajos y datos de contacto. Una forma de empezar con una inversión más ajustada.'],
      complete:['Completo','Sitio web multipágina','Páginas por servicio, un portafolio y una navegación pensada para acompañar el crecimiento de tu empresa.'],
      custom:['A medida','Plataforma personalizada','Funcionalidades, integraciones, áreas de cliente y procesos desarrollados según las necesidades de tu negocio.'],
    },
    screen:['Presentación','Servicios','Trabajos','Contacto'], modules:['Integraciones','Área de cliente','Formularios','Procesos'],
    convertTitle:'Cuéntanos qué quieres conseguir.', convertIntro:'No hace falta que lo tengas todo decidido. Empezamos por entender tu negocio.',
    configure:'Configurar mi proyecto', contact:'Hablar con VELKS',
    whatsapp:'¡Hola, VELKS Group! Me gustaría hablar con vuestro equipo sobre la creación de un sitio web para mi empresa.',
    related:'Saca más partido a tu sitio web.', home:'Inicio',
    title:'Diseño de sitios web profesionales a medida | VELKS Group',
    description:'Diseñamos sitios web profesionales, páginas de presentación y plataformas a medida. Solicita a VELKS Group una propuesta adaptada a tu negocio.',
  },
};

import type { Locale } from './international';
import { familyMeta, type FamilyService } from './serviceFamilyMeta';

const editorial = {
  "pt-PT": {
    "common": [
      "Descobrir a experiência",
      "Configurar o meu projeto",
      "Falar com a VELKS",
      "Formato do projeto",
      "Conte-nos o que pretende alcançar.",
      "Começamos por conhecer o seu negócio e definir consigo um âmbito viável.",
      "Soluções que complementam este serviço",
      "Comparar as duas experiências",
      "Essencial",
      "Completo",
      "À medida",
      "Auditoria",
      "Otimização",
      "Acompanhamento",
      "Rodar o objeto",
      "Zoom do modelo",
      "Acabamento",
      "Carvalho",
      "Nogueira",
      "Rode por toque ou arrasto",
      "Modelo ilustrativo. Os acabamentos dependem do projeto."
    ],
    "ecommerce": [
      "A sua loja pode continuar aberta, mesmo quando fecha as portas.",
      "Criamos lojas online à medida do seu negócio, preparadas para apresentar produtos, receber encomendas e facilitar pagamentos.",
      "Disponibilidade|Alcance comercial|Facilidade de compra",
      "Do balcão à loja online.",
      "Loja física|A localização e o horário definem quando os clientes podem conhecer e comprar os produtos.",
      "Loja online|O catálogo pode receber encomendas a qualquer hora, com zonas de entrega definidas pela sua operação.",
      "Do primeiro olhar à entrega.",
      "Descoberta do produto|Uma pesquisa ou recomendação apresenta o produto.~Página de produto|Fotografias e opções ajudam a decidir.~Carrinho|O cliente revê artigos e quantidades.~Pagamento|Os métodos dependem dos prestadores acordados.~Encomenda|A loja regista o pedido para o comerciante.~Preparação e entrega|Stock e expedição podem ser integrados segundo o âmbito.",
      "Uma loja preparada para a sua operação.",
      "Definimos consigo o catálogo, os pagamentos e a expedição antes de propor o âmbito e o investimento.",
      "Loja para começar|Catálogo e percurso de compra definidos para o lançamento.~Operação comercial|Gestão de catálogo e encomendas, com integrações adequadas à operação.~Comércio personalizado|Configuradores, automatizações e integrações conforme os requisitos.",
      "Catálogo|Artigos|Encomendas|Expedição",
      "Alojamento, manutenção e gestão podem ser acordados à parte."
    ],
    "web3d": [
      "Mostre mais do que uma imagem. Deixe os seus clientes explorar.",
      "Desenvolvemos experiências web tridimensionais que permitem explorar produtos, espaços e projetos de forma interativa.",
      "Interatividade|Compreensão visual|Diferenciação",
      "Do enquadramento fixo ao produto explorável.",
      "Fotografia|Uma imagem destaca o produto num ângulo preparado, com materiais e detalhes selecionados.",
      "Modelo interativo|Rode a poltrona, aproxime-se e experimente dois acabamentos.",
      "Como uma experiência 3D chega ao cliente.",
      "Produto ou espaço|Reunimos medidas e referências.~Modelação|Preparamos geometria e materiais para a web.~Experiência web|Integramos o modelo com carregamento progressivo e alternativa fotográfica.~Exploração|O visitante escolhe ângulos e detalhes.~Contacto|Uma ação relevante permite pedir mais informação.",
      "Escolha a profundidade da experiência.",
      "O investimento depende da modelação, da interatividade, das integrações e da dimensão do projeto.",
      "Um objeto interativo|Rotação e detalhe para um único produto.~Website com 3D|Experiências integradas no conteúdo comercial.~Visualização personalizada|Configuradores, espaços navegáveis e outros recursos à medida.",
      "Objeto|Materiais|Cena|Controlos",
      ""
    ],
    "profile": [
      "Ajude os clientes da sua zona a encontrar a sua empresa.",
      "Organizamos o seu Google Business Profile para que morada, horários e serviços sejam mais fáceis de encontrar na Pesquisa Google e no Maps.",
      "Descoberta local|Informação atualizada|Contactos mais claros",
      "Da pesquisa local a uma visita bem informada.",
      "Pesquisa na zona|A relevância, a distância e a informação disponível influenciam o que uma pessoa encontra.",
      "Perfil organizado|Morada, horários e serviços coerentes ajudam a decidir se faz sentido visitar, ligar ou pedir indicações.",
      "O percurso de uma pesquisa local.",
      "Pesquisa local|Uma pessoa procura um serviço numa zona relevante.~Perfil empresarial|Consulta os dados para saber se correspondem ao que procura.~Google Maps|Verifica a morada e a distância.~Decisão|Confirma horários e serviços.~Contacto ou visita|Pode ligar, abrir o website ou pedir indicações.",
      "Escolha como trabalhar a presença local.",
      "O âmbito depende do estado do perfil, dos dados disponíveis e da frequência de acompanhamento.",
      "Avaliação do perfil|Revemos categorias, informação e dados publicados.~Organização e atualização|Estruturamos serviços, horários, fotografias e contactos.~Acompanhamento|Apoiamos atualizações e revisões com a frequência acordada.",
      "Morada|Horários|Serviços|Fotografias",
      "Pode contratar serviços pontuais por um valor definido em orçamento ou optar pela gestão mensal do seu perfil empresarial."
    ]
  },
  "en": {
    "common": [
      "Explore the experience",
      "Configure my project",
      "Talk to VELKS",
      "Project format",
      "Tell us what you’d like to achieve.",
      "We start by getting to know your business and agreeing a workable scope.",
      "Services that complement this project",
      "Compare both experiences",
      "Essential",
      "Complete",
      "Bespoke",
      "Audit",
      "Optimisation",
      "Ongoing support",
      "Rotate the object",
      "Model zoom",
      "Finish",
      "Oak",
      "Walnut",
      "Rotate by touch or dragging",
      "Illustrative model. Finishes depend on the project."
    ],
    "ecommerce": [
      "Your shop can stay open after you close the doors.",
      "We build online shops around your business so you can showcase products, take orders and accept payments.",
      "Availability|Wider reach|Easier shopping",
      "From the counter to the online shop.",
      "Physical shop|Location and hours determine when customers can explore and buy your products.",
      "Online shop|Customers can browse and order at any time within the delivery areas you define.",
      "From discovery to delivery.",
      "Product discovery|A search or recommendation introduces the product.~Product page|Photography and options help people choose.~Basket|The customer checks items and quantities.~Payment|Methods depend on the agreed providers.~Order|The shop records the order for the merchant.~Fulfilment and delivery|Stock and dispatch can be integrated within the agreed scope.",
      "A shop built around your operation.",
      "We agree on the catalogue, payments and delivery process before proposing scope and investment.",
      "Launch-ready shop|A catalogue and purchasing journey defined for launch.~Commerce operations|Catalogue and order management with suitable integrations.~Bespoke ecommerce|Configurators, automation and integrations for specific requirements.",
      "Catalogue|Products|Orders|Dispatch",
      "Hosting, maintenance and ongoing management can be agreed separately."
    ],
    "web3d": [
      "Show more than a picture. Let your customers explore.",
      "We build 3D web experiences that let people explore products, spaces and projects interactively.",
      "Interactivity|Visual understanding|Distinctive presentation",
      "From a fixed viewpoint to a product you can explore.",
      "Photography|A picture presents a prepared angle and highlights selected materials and details.",
      "Interactive model|Rotate the chair, zoom in and try two finishes.",
      "How a 3D experience reaches your customers.",
      "Product or space|We gather measurements and references.~Modelling|We prepare geometry and materials for the web.~Web experience|We integrate the model with progressive loading and a photographic alternative.~Exploration|Visitors choose the angles and details they want to see.~Enquiry|A relevant action lets visitors ask for more information.",
      "Choose the depth of the experience.",
      "Investment depends on modelling, interactivity, integrations and project size.",
      "One interactive object|Rotation and detail for a single product.~Website with 3D|Experiences integrated into commercial content.~Custom visualisation|Configurators, explorable spaces and other bespoke features.",
      "Object|Materials|Scene|Controls",
      ""
    ],
    "profile": [
      "Help customers nearby discover your business.",
      "We organise your Google Business Profile so people can find your address, hours and services more easily in Google Search and Maps.",
      "Local discovery|Current information|Clearer contact options",
      "From a local search to an informed visit.",
      "Nearby search|Relevance, distance and available information influence what customers find.",
      "Organised profile|Consistent address, hours and services help people decide whether to visit, call or ask for directions.",
      "The journey from a local search.",
      "Local search|Someone looks for a service in a relevant area.~Business profile|They assess whether the business meets their needs.~Google Maps|They check the address and the distance.~Decision|They confirm opening hours or services.~Contact or visit|They can call, open your website or get directions.",
      "Choose how to improve your local presence.",
      "Scope depends on the state of the profile, available data and frequency of support.",
      "Profile audit|We review published information, categories and consistency.~Organisation and updates|We structure service, hours, photo and contact information.~Ongoing support|We support updates and reviews at an agreed frequency.",
      "Address|Hours|Services|Photos",
      "You can commission one-off services at a quoted price or opt for monthly management of your business profile."
    ]
  },
  "fr": {
    "common": [
      "Découvrir l’expérience",
      "Configurer mon projet",
      "Parler à VELKS",
      "Format du projet",
      "Parlez-nous de vos objectifs.",
      "Nous commençons par définir ensemble un périmètre adapté à votre activité.",
      "Les services qui complètent ce projet",
      "Comparer les deux expériences",
      "Essentiel",
      "Complet",
      "Sur mesure",
      "Audit",
      "Optimisation",
      "Suivi",
      "Faire pivoter l’objet",
      "Zoom du modèle",
      "Finition",
      "Chêne",
      "Noyer",
      "Faites pivoter le modèle au toucher ou par glissement",
      "Modèle illustratif. Les finitions dépendent du projet."
    ],
    "ecommerce": [
      "Votre boutique peut rester ouverte après avoir fermé ses portes.",
      "Nous créons des boutiques en ligne adaptées à votre activité pour présenter vos produits, recevoir des commandes et faciliter le paiement.",
      "Disponibilité|Portée commerciale|Achat simplifié",
      "Du comptoir à la boutique en ligne.",
      "Boutique physique|L’emplacement et les horaires déterminent quand les clients peuvent découvrir et acheter vos produits.",
      "Boutique en ligne|Le catalogue est accessible à tout moment, dans les zones de livraison définies.",
      "De la découverte à la livraison.",
      "Découverte du produit|Une recherche ou une recommandation présente le produit.~Fiche produit|Photos et options éclairent le choix.~Panier|Le client vérifie les articles et les quantités.~Paiement|Les moyens dépendent des prestataires retenus.~Commande|La boutique enregistre la commande pour le marchand.~Préparation et livraison|Le stock et l’expédition peuvent être intégrés selon le périmètre.",
      "Une boutique adaptée à votre activité.",
      "Nous définissons le catalogue, le paiement et l’expédition avant de proposer un périmètre et un budget.",
      "Boutique de lancement|Catalogue et parcours d’achat définis pour lancer la boutique.~Gestion commerciale|Gestion du catalogue et des commandes avec des intégrations adaptées.~E-commerce sur mesure|Configurateurs, automatisations et intégrations selon vos besoins.",
      "Catalogue|Produits|Commandes|Expédition",
      "L’hébergement, la maintenance et la gestion peuvent faire l’objet d’un accord distinct."
    ],
    "web3d": [
      "Montrez plus qu’une image. Laissez vos clients explorer.",
      "Nous développons des expériences web en trois dimensions pour explorer produits, espaces et projets de façon interactive.",
      "Interactivité|Compréhension visuelle|Présentation distinctive",
      "Du cadrage fixe au produit à explorer.",
      "Photographie|Une image présente un angle choisi et met en valeur certains matériaux et détails.",
      "Modèle interactif|Faites pivoter le fauteuil, zoomez et essayez deux finitions.",
      "Comment une expérience 3D arrive jusqu’à vos clients.",
      "Produit ou espace|Nous réunissons dimensions et références.~Modélisation|Nous préparons la géométrie et les matériaux pour le web.~Expérience web|Nous intégrons un modèle à chargement progressif et une alternative photo.~Exploration|Le visiteur choisit les angles et les détails.~Contact|Une action permet de demander des renseignements.",
      "Choisissez le niveau d’exploration.",
      "Le budget dépend de la modélisation, des interactions, des intégrations et de l’ampleur du projet.",
      "Un objet interactif|Rotation et détails pour un seul produit.~Site web avec 3D|Expériences intégrées au contenu commercial.~Visualisation personnalisée|Configurateurs, espaces explorables et fonctions sur mesure.",
      "Objet|Matériaux|Scène|Contrôles",
      ""
    ],
    "profile": [
      "Aidez les clients de votre secteur à trouver votre entreprise.",
      "Nous organisons votre fiche Google Business Profile pour faciliter l’accès à votre adresse, vos horaires et vos services dans Google et Maps.",
      "Découverte locale|Informations à jour|Accès au contact",
      "De la recherche locale à une visite bien préparée.",
      "Recherche à proximité|La pertinence, la distance et les informations disponibles influencent les résultats.",
      "Fiche organisée|Une adresse, des horaires et des services cohérents aident à décider de se déplacer ou d’appeler.",
      "Le parcours d’une recherche locale.",
      "Recherche locale|Un client cherche un service dans un secteur.~Fiche d’établissement|Il vérifie si l’entreprise répond à ses besoins.~Google Maps|Il consulte l’adresse et la distance.~Décision|Il confirme les horaires ou les services.~Contact ou visite|Il peut appeler, ouvrir le site ou demander un itinéraire.",
      "Choisissez comment travailler votre présence locale.",
      "Le périmètre dépend de l’état de la fiche, des données disponibles et de la fréquence du suivi.",
      "Audit de la fiche|Nous vérifions les catégories et la cohérence des données.~Organisation et mise à jour|Nous structurons les services, horaires, images et contacts.~Suivi|Nous accompagnons les mises à jour selon le rythme convenu.",
      "Adresse|Horaires|Services|Photos",
      "Vous pouvez commander des prestations ponctuelles sur devis ou opter pour la gestion mensuelle de votre fiche d’établissement."
    ]
  },
  "es": {
    "common": [
      "Explorar la experiencia",
      "Configurar mi proyecto",
      "Hablar con VELKS",
      "Formato del proyecto",
      "Cuéntanos qué quieres conseguir.",
      "Empezamos por conocer tu negocio y definir contigo un alcance viable.",
      "Servicios que complementan este proyecto",
      "Comparar las dos experiencias",
      "Esencial",
      "Completo",
      "A medida",
      "Auditoría",
      "Optimización",
      "Seguimiento",
      "Girar el objeto",
      "Zoom del modelo",
      "Acabado",
      "Roble",
      "Nogal",
      "Gira con un gesto táctil o arrastrando",
      "Modelo ilustrativo. Los acabados dependen del proyecto."
    ],
    "ecommerce": [
      "Tu tienda puede seguir abierta cuando cierras las puertas.",
      "Creamos tiendas online a medida de tu negocio para mostrar productos, recibir pedidos y facilitar los pagos.",
      "Disponibilidad|Alcance comercial|Facilidad de compra",
      "Del mostrador a la tienda online.",
      "Tienda física|La ubicación y el horario determinan cuándo los clientes pueden ver y comprar tus productos.",
      "Tienda online|Los clientes pueden consultar el catálogo y pedir a cualquier hora dentro de las zonas de entrega definidas.",
      "Del descubrimiento a la entrega.",
      "Descubrimiento del producto|Una búsqueda o recomendación presenta el producto.~Ficha de producto|Fotos y opciones ayudan a elegir.~Carrito|El cliente revisa los artículos y las cantidades.~Pago|Los métodos dependen de los proveedores acordados.~Pedido|La tienda registra el pedido para el comercio.~Preparación y entrega|El stock y el envío pueden integrarse según el alcance.",
      "Una tienda adaptada a tu operación.",
      "Definimos contigo el catálogo, el pago y el envío antes de proponer un alcance y una inversión.",
      "Tienda para empezar|Catálogo y recorrido de compra definidos para el lanzamiento.~Operación comercial|Gestión del catálogo y de pedidos con integraciones pertinentes.~Comercio a medida|Configuradores, automatizaciones e integraciones para necesidades concretas.",
      "Catálogo|Artículos|Pedidos|Envío",
      "El alojamiento, el mantenimiento y la gestión pueden acordarse aparte."
    ],
    "web3d": [
      "Muestra más que una imagen. Deja que tus clientes exploren.",
      "Desarrollamos experiencias web tridimensionales para explorar productos, espacios y proyectos de forma interactiva.",
      "Interactividad|Comprensión visual|Diferenciación",
      "De un encuadre fijo a un producto que puedes explorar.",
      "Fotografía|Una imagen presenta un ángulo elegido y destaca determinados materiales y detalles.",
      "Modelo interactivo|Gira el sillón, acércate y prueba dos acabados.",
      "Cómo llega una experiencia 3D a tus clientes.",
      "Producto o espacio|Reunimos medidas y referencias.~Modelado|Preparamos la geometría y los materiales para la web.~Experiencia web|Integramos el modelo con carga progresiva y alternativa fotográfica.~Exploración|Cada visitante escoge ángulos y detalles.~Contacto|Una acción permite pedir más información.",
      "Elige el nivel de exploración.",
      "La inversión depende del modelado, la interactividad, las integraciones y el tamaño del proyecto.",
      "Un objeto interactivo|Rotación y detalle para un solo producto.~Sitio web con 3D|Experiencias integradas en el contenido comercial.~Visualización personalizada|Configuradores, espacios explorables y funciones a medida.",
      "Objeto|Materiales|Escena|Controles",
      ""
    ],
    "profile": [
      "Ayuda a los clientes de tu zona a encontrar tu empresa.",
      "Organizamos tu Google Business Profile para que sea más fácil consultar la dirección, los horarios y los servicios en Google y Maps.",
      "Descubrimiento local|Información actualizada|Contacto más claro",
      "De una búsqueda local a una visita informada.",
      "Búsqueda cercana|La relevancia, la distancia y la información disponible influyen en lo que se encuentra.",
      "Ficha organizada|Una dirección, unos horarios y unos servicios coherentes ayudan a decidir si visitar o llamar.",
      "El recorrido de una búsqueda local.",
      "Búsqueda local|Un posible cliente busca un servicio en una zona.~Ficha de empresa|Comprueba si los datos encajan con lo que necesita.~Google Maps|Revisa la dirección y la distancia.~Decisión|Confirma horarios o servicios.~Contacto o visita|Puede llamar, abrir la web o pedir indicaciones.",
      "Elige cómo trabajar tu presencia local.",
      "El alcance depende del estado de la ficha, los datos disponibles y la frecuencia del seguimiento.",
      "Auditoría de la ficha|Revisamos categorías y coherencia de los datos.~Organización y actualización|Estructuramos servicios, horarios, imágenes y contacto.~Seguimiento|Apoyamos las actualizaciones con la frecuencia acordada.",
      "Dirección|Horarios|Servicios|Fotos",
      "Puedes contratar servicios puntuales según presupuesto u optar por la gestión mensual de tu Perfil de Empresa."
    ]
  }
} as const;

function pair(value: string): [string,string] {
  const [title,description] = value.split('|');
  return [title,description];
}

export function serviceFamilyCopy(locale: Locale, service: FamilyService) {
  const data = editorial[locale];
  const [explore,configure,contact,format,convertTitle,convertIntro,related,compareLabel,
    essential,complete,bespoke,audit,optimisation,ongoing,rotate,zoom,finish,oak,walnut,drag,modelNote] = data.common;
  const [h1,intro,benefits,compareTitle,before,after,flowTitle,flow,modesTitle,modesIntro,modes,facets,conditions] = data[service];
  const labels = service === 'profile' ? [audit,optimisation,ongoing] : [essential,complete,bespoke];
  const name = familyMeta[locale][service].service;
  const whatsapp = {
    'pt-PT': 'Olá, VELKS Group! Gostaria de falar com a vossa equipa sobre o serviço de ' + name + ' para a minha empresa.',
    en: 'Hello, VELKS Group! I’d like to speak to your team about ' + name + ' for my business.',
    fr: 'Bonjour VELKS Group ! J’aimerais échanger avec votre équipe sur le service ' + name + ' pour mon entreprise.',
    es: '¡Hola, VELKS Group! Me gustaría hablar con vuestro equipo sobre el servicio de ' + name + ' para mi empresa.',
  }[locale];
  return {
    explore,configure,contact,format,convertTitle,convertIntro,related,compareLabel,whatsapp,
    h1,intro,benefits:benefits.split('|'),compareTitle,comparison:[pair(before),pair(after)],flowTitle,flow:flow.split('~').map(pair),
    modesTitle,modesIntro,modes:modes.split('~').map((row,index)=>({ label:labels[index], details:pair(row) })),
    facets:facets.split('|'),conditions,viewer:{rotate,zoom,finish,oak,walnut,drag,modelNote},
  };
}
export type FamilyCopy = ReturnType<typeof serviceFamilyCopy>;

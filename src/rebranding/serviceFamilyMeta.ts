import type { Locale } from './international';
export const familyServices = ['ecommerce','web3d','profile'] as const;
export type FamilyService = typeof familyServices[number];
export const familyMeta: Record<Locale,Record<FamilyService,{service:string;title:string;description:string}>> = {
  "pt-PT": {
    "ecommerce": {
      "service": "E-commerce",
      "title": "Criação de Lojas Online | VELKS Group",
      "description": "Criamos lojas online à medida do seu negócio, preparadas para apresentar produtos, receber encomendas e facilitar pagamentos."
    },
    "web3d": {
      "service": "Websites 3D",
      "title": "Desenvolvimento de Websites 3D | VELKS Group",
      "description": "Desenvolvemos experiências web tridimensionais que permitem explorar produtos, espaços e projetos de forma interativa."
    },
    "profile": {
      "service": "Google Business Profile",
      "title": "Google Business Profile e Presença Local | VELKS Group",
      "description": "Organizamos o seu Google Business Profile para que morada, horários e serviços sejam mais fáceis de encontrar na Pesquisa Google e no Maps."
    }
  },
  "en": {
    "ecommerce": {
      "service": "E-commerce",
      "title": "Online Shop Development | VELKS Group",
      "description": "We build online shops around your business so you can showcase products, take orders and accept payments."
    },
    "web3d": {
      "service": "3D Websites",
      "title": "Interactive 3D Website Development | VELKS Group",
      "description": "We build 3D web experiences that let people explore products, spaces and projects interactively."
    },
    "profile": {
      "service": "Google Business Profile",
      "title": "Google Business Profile and Local Discovery | VELKS Group",
      "description": "We organise your Google Business Profile so people can find your address, hours and services more easily in Google Search and Maps."
    }
  },
  "fr": {
    "ecommerce": {
      "service": "E-commerce",
      "title": "Création de boutiques en ligne | VELKS Group",
      "description": "Nous créons des boutiques en ligne adaptées à votre activité pour présenter vos produits, recevoir des commandes et faciliter le paiement."
    },
    "web3d": {
      "service": "Sites web 3D",
      "title": "Création de sites web 3D | VELKS Group",
      "description": "Nous développons des expériences web en trois dimensions pour explorer produits, espaces et projets de façon interactive."
    },
    "profile": {
      "service": "Google Business Profile",
      "title": "Google Business Profile et visibilité locale | VELKS Group",
      "description": "Nous organisons votre fiche Google Business Profile pour faciliter l’accès à votre adresse, vos horaires et vos services dans Google et Maps."
    }
  },
  "es": {
    "ecommerce": {
      "service": "E-commerce",
      "title": "Diseño de tiendas online | VELKS Group",
      "description": "Creamos tiendas online a medida de tu negocio para mostrar productos, recibir pedidos y facilitar los pagos."
    },
    "web3d": {
      "service": "Sitios web 3D",
      "title": "Desarrollo de sitios web 3D | VELKS Group",
      "description": "Desarrollamos experiencias web tridimensionales para explorar productos, espacios y proyectos de forma interactiva."
    },
    "profile": {
      "service": "Google Business Profile",
      "title": "Google Business Profile y presencia local | VELKS Group",
      "description": "Organizamos tu Google Business Profile para que sea más fácil consultar la dirección, los horarios y los servicios en Google y Maps."
    }
  }
};

import type { Locale } from './international';

export type MaintenanceService = 'web' | 'ecommerce' | 'web3d';

export const optionalMaintenance = {
  "pt-PT": {
    "title": "Manutenção opcional.",
    "web": "Pode contratar apenas o desenvolvimento e a entrega do seu website ou incluir a gestão e manutenção pela VELKS.",
    "ecommerce": "Pode contratar apenas a criação e entrega da sua loja online ou incluir a manutenção e o acompanhamento técnico pela VELKS.",
    "web3d": "Pode optar pelo desenvolvimento e entrega da experiência 3D ou incluir a manutenção pela VELKS."
  },
  "en": {
    "title": "Optional maintenance.",
    "web": "You can commission the development and delivery of your website or include management and maintenance by VELKS.",
    "ecommerce": "You can commission the creation and delivery of your online store or include maintenance and technical support from VELKS.",
    "web3d": "You can commission the development and delivery of the 3D experience or include maintenance by VELKS."
  },
  "fr": {
    "title": "Maintenance facultative.",
    "web": "Vous pouvez commander le développement et la livraison de votre site ou y ajouter la gestion et la maintenance par VELKS.",
    "ecommerce": "Vous pouvez commander la création et la livraison de votre boutique en ligne ou y ajouter la maintenance et l’assistance technique de VELKS.",
    "web3d": "Vous pouvez choisir le développement et la livraison de l’expérience 3D ou y ajouter la maintenance par VELKS."
  },
  "es": {
    "title": "Mantenimiento opcional.",
    "web": "Puedes contratar el desarrollo y la entrega de tu sitio web o incluir la gestión y el mantenimiento por parte de VELKS.",
    "ecommerce": "Puedes contratar la creación y la entrega de tu tienda online o incluir el mantenimiento y la asistencia técnica de VELKS.",
    "web3d": "Puedes optar por el desarrollo y la entrega de la experiencia 3D o incluir el mantenimiento por parte de VELKS."
  }
} satisfies Record<Locale, Record<'title' | MaintenanceService, string>>;

export const recurringPayment = {
  "pt-PT": {
    "setup": [
      "Setup",
      "Pago uma única vez"
    ],
    "recurring": [
      "Mensal",
      "Conforme a modalidade escolhida"
    ],
    "note": "O setup corresponde à configuração e personalização inicial da solução."
  },
  "en": {
    "setup": [
      "Setup",
      "Paid once"
    ],
    "recurring": [
      "Monthly",
      "Based on the chosen plan"
    ],
    "note": "Setup covers the initial configuration and customisation of the solution."
  },
  "fr": {
    "setup": [
      "Configuration",
      "Payée une seule fois"
    ],
    "recurring": [
      "Mensualité",
      "Selon la formule choisie"
    ],
    "note": "La configuration couvre la mise en place et la personnalisation initiales de la solution."
  },
  "es": {
    "setup": [
      "Configuración",
      "Se paga una sola vez"
    ],
    "recurring": [
      "Mensualidad",
      "Según la modalidad elegida"
    ],
    "note": "La configuración cubre la puesta en marcha y la personalización inicial de la solución."
  }
} satisfies Record<Locale, { setup: [string, string]; recurring: [string, string]; note: string }>;

export const menuInformation = {
  "pt-PT": "O estabelecimento fornece e valida a informação alimentar.",
  "en": "Your venue provides and verifies the food information.",
  "fr": "L’établissement fournit et valide les informations alimentaires.",
  "es": "El establecimiento facilita y valida la información alimentaria."
} satisfies Record<Locale, string>;

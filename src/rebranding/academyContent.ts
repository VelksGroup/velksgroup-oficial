import type { Locale } from './messages';

import { formatLocale } from './international';

export const academyCampaign = {
  expectedLaunchDate: '2026-12-20',
  discountProposal: { percent: 40, status: 'pending-approval' },
} as const;

export const academyCopy = {
  'pt-PT': {
    title: 'A VELKS Academy está a chegar.',
    schedule: 'Lançamento previsto',
    intro: 'Aprenda tecnologia e inteligência artificial com quem desenvolve websites, aplicações e automatizações para empresas.',
    seasonal: 'Este Natal, invista numa competência que pode transformar o seu 2027.',
    panel: 'Acesso antecipado',
    invitation: 'Entre na lista antecipada e receba uma condição exclusiva de lançamento, antes da abertura ao público.',
    submit: 'Quero a minha oferta de lançamento',
    privacy: 'Privacidade da Academy',
    demo: 'Demonstração — inscrição ainda não disponível. Nenhum contacto foi enviado ou registado.',
    channelNotice: 'O WhatsApp vai abrir com a sua mensagem. O contacto só será enviado quando confirmar o envio na aplicação.',
    message: 'Olá! Vim do website da VELKS e quero receber novidades sobre o lançamento da VELKS Academy e conhecer a oferta exclusiva para interessados antecipados.',
  },
  en: {
    title: 'VELKS Academy is coming.',
    schedule: 'Expected launch',
    intro: 'Learn technology and artificial intelligence from the people who build websites, apps and automations for businesses.',
    seasonal: 'This Christmas, invest in a skill that could transform your 2027.',
    panel: 'Early access',
    invitation: 'Join the early interest list for an exclusive launch offer before it opens to the public.',
    submit: 'I want my launch offer',
    privacy: 'Academy privacy',
    demo: 'Demo — registration is not available yet. No contact was sent or registered.',
    channelNotice: 'WhatsApp will open with your message. It will only be sent when you confirm in the app.',
    message: 'Hello! I came from the VELKS website and would like updates on the VELKS Academy launch and details of the exclusive offer for early interest.',
  },
  fr: {
    title: 'La VELKS Academy arrive.',
    schedule: 'Lancement prévu',
    intro: 'Apprenez la technologie et l’intelligence artificielle avec celles et ceux qui créent des sites, des applications et des automatisations pour les entreprises.',
    seasonal: 'Ce Noël, investissez dans une compétence qui pourrait transformer votre année 2027.',
    panel: 'Accès anticipé',
    invitation: 'Inscrivez-vous sur la liste d’intérêt pour découvrir une offre exclusive avant l’ouverture au public.',
    submit: 'Je veux mon offre de lancement',
    privacy: 'Confidentialité de l’Academy',
    demo: 'Démonstration — inscription indisponible. Aucun contact n’a été envoyé ni enregistré.',
    channelNotice: 'WhatsApp s’ouvrira avec votre message. Il ne sera envoyé qu’après votre confirmation dans l’application.',
    message: 'Bonjour ! Je viens du site de VELKS et je souhaite recevoir des nouvelles du lancement de la VELKS Academy et découvrir l’offre exclusive réservée aux premiers intéressés.',
  },
  es: {
    title: 'VELKS Academy está por llegar.',
    schedule: 'Lanzamiento previsto',
    intro: 'Aprende tecnología e inteligencia artificial con quienes desarrollan sitios web, aplicaciones y automatizaciones para empresas.',
    seasonal: 'Esta Navidad, invierte en una habilidad que puede transformar tu 2027.',
    panel: 'Acceso anticipado',
    invitation: 'Únete a la lista de interés para recibir una oferta exclusiva de lanzamiento antes de la apertura al público.',
    submit: 'Quiero mi oferta de lanzamiento',
    privacy: 'Privacidad de la Academy',
    demo: 'Demostración — la inscripción aún no está disponible. No se ha enviado ni registrado ningún contacto.',
    channelNotice: 'WhatsApp se abrirá con tu mensaje. Solo se enviará cuando confirmes el envío en la aplicación.',
    message: '¡Hola! Vengo del sitio web de VELKS y quiero recibir noticias sobre el lanzamiento de VELKS Academy y conocer la oferta exclusiva para las primeras personas interesadas.',
  },
} satisfies Record<Locale, Record<string, string>>;

export function academyLaunchDate(locale: Locale) {
  return new Intl.DateTimeFormat(formatLocale(locale), {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(academyCampaign.expectedLaunchDate));
}

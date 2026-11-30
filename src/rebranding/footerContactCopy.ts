import type { Locale } from './messages';

export const footerContactCopy = {
  'pt-PT': {
    representatives: 'Representantes comerciais', spain: 'Espanha', portugal: 'Portugal Continental', email: 'E-mail geral',
    franceMessage: 'Olá, VELKS Group! Encontrei o contacto da vossa sede em França através do website e gostaria de obter mais informações sobre as vossas soluções.',
    spainMessage: 'Olá, VELKS Group! Encontrei o contacto da vossa representação comercial em Espanha através do website e gostaria de conhecer melhor as vossas soluções.',
    call: 'Ligar para',
  },
  en: {
    representatives: 'Sales representatives', spain: 'Spain', portugal: 'Mainland Portugal', email: 'General email',
    franceMessage: 'Hello, VELKS Group! I found your French office contact on your website and would like more information about your solutions.',
    spainMessage: 'Hello, VELKS Group! I found your sales representative in Spain on your website and would like to learn more about your solutions.',
    call: 'Call',
  },
  fr: {
    representatives: 'Représentants commerciaux', spain: 'Espagne', portugal: 'Portugal continental', email: 'E-mail général',
    franceMessage: 'Bonjour, VELKS Group ! J’ai trouvé les coordonnées de votre bureau en France sur votre site et je souhaiterais en savoir plus sur vos solutions.',
    spainMessage: 'Bonjour, VELKS Group ! J’ai trouvé les coordonnées de votre représentation commerciale en Espagne sur votre site et je souhaiterais en savoir plus sur vos solutions.',
    call: 'Appeler le',
  },
  es: {
    representatives: 'Representantes comerciales', spain: 'España', portugal: 'Portugal continental', email: 'Correo general',
    franceMessage: '¡Hola, VELKS Group! Encontré el contacto de vuestra sede en Francia en la web y me gustaría obtener más información sobre vuestras soluciones.',
    spainMessage: '¡Hola, VELKS Group! Encontré el contacto de vuestra representación comercial en España en la web y me gustaría conocer mejor vuestras soluciones.',
    call: 'Llamar al',
  },
} satisfies Record<Locale, { representatives: string; spain: string; portugal: string; email: string; franceMessage: string; spainMessage: string; call: string }>;

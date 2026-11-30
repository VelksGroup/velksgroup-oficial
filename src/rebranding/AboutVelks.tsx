import { ArrowUpRight } from 'lucide-react';
import { emblemContours, emblemStones, emblemViewBox } from './emblem';
import { messages, type Locale } from './messages';
import './about.css';

const aboutCopy = {
  'pt-PT': {
    headline: ['Da identidade', 'à operação.'],
    body: 'Na VELKS, design e desenvolvimento trabalham juntos. Criamos identidades, websites e lojas online, e desenvolvemos automações com inteligência artificial e ferramentas à medida dos processos de cada empresa.',
  },
  en: {
    headline: ['From identity', 'to operations.'],
    body: 'At VELKS, design and development work together. We create brand identities, websites and online shops, and build AI automations and tools around the way each business works.',
  },
  fr: {
    headline: ['De l’identité', 'aux opérations.'],
    body: 'Chez VELKS, design et développement travaillent ensemble. Nous créons des identités, des sites et des boutiques en ligne, puis concevons des automatisations par l’IA et des outils adaptés aux processus de chaque entreprise.',
  },
  es: {
    headline: ['De la identidad', 'a la operación.'],
    body: 'En VELKS, diseño y desarrollo trabajan juntos. Creamos identidades, sitios web y tiendas online, y desarrollamos automatizaciones con inteligencia artificial y herramientas adaptadas a los procesos de cada empresa.',
  },
} satisfies Record<Locale, { headline: [string, string]; body: string }>;

export function AboutVelks({ locale }: { locale: Locale }) {
  const { about, contact, demo } = messages[locale];
  const { headline, body } = aboutCopy[locale];

  return (
    <section id="sobre" className="lab-content lab-about" aria-labelledby="lab-about-title">
      <div className="about-copy about-intro">
        <h2 id="lab-about-title">{about}</h2>
        <p className="about-headline">{headline[0]} <span>{headline[1]}</span></p>
      </div>

      <div className="about-mark-stage" aria-hidden="true">
        <svg className="about-mark" viewBox="0 0 430 350" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="about-mark-violet">
              <stop stopColor="var(--about-emblem-glow)" stopOpacity=".42" />
              <stop offset="1" stopColor="var(--about-emblem-glow)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="about-mark-gold">
              <stop stopColor="var(--about-emblem-glint)" stopOpacity=".31" />
              <stop offset="1" stopColor="var(--about-emblem-glint)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="about-mark-face" x1="8%" y1="4%" x2="88%" y2="96%">
              <stop stopColor="var(--about-emblem-sheen)" />
              <stop offset=".36" stopColor="var(--about-emblem-face)" />
              <stop offset=".66" stopColor="var(--about-emblem-depth)" />
              <stop offset="1" stopColor="var(--about-emblem-face)" />
            </linearGradient>
            <linearGradient id="about-mark-edge" x1="2%" y1="0%" x2="91%" y2="100%">
              <stop stopColor="var(--about-emblem-sheen)" />
              <stop offset=".35" stopColor="var(--about-emblem-glint)" />
              <stop offset=".75" stopColor="var(--about-emblem-sheen)" />
              <stop offset="1" stopColor="var(--about-emblem-glint)" />
            </linearGradient>
            <linearGradient id="about-mark-reflection" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop stopColor="var(--about-emblem-glint)" stopOpacity="0" />
              <stop offset=".54" stopColor="var(--about-emblem-glint)" stopOpacity=".62" />
              <stop offset="1" stopColor="var(--about-emblem-glint)" stopOpacity="0" />
            </linearGradient>
            <path id="about-mark-contours" d={emblemContours.join(' ')} />
          </defs>

          <ellipse cx="210" cy="178" rx="206" ry="167" fill="url(#about-mark-violet)" />
          <ellipse cx="255" cy="120" rx="145" ry="95" fill="url(#about-mark-gold)" />
          <svg className="about-mark-symbol" x="104" y="31" width="222" height="280" viewBox={emblemViewBox} overflow="visible">
            <use href="#about-mark-contours" transform="translate(9 15)" fill="var(--about-emblem-depth)" />
            <use href="#about-mark-contours" className="about-emblem-face"
              fill="url(#about-mark-face)" stroke="url(#about-mark-edge)" strokeWidth="5" strokeLinejoin="round" />
            <use href="#about-mark-contours" className="about-mark-reflection" fill="url(#about-mark-reflection)" opacity=".24" />
            {emblemStones.map(({ x, y, w, h, turn }) => (
              <path key={x + '-' + y} d={'M0 ' + -h + ' ' + w + ' 0 0 ' + h + ' ' + -w + ' 0z'}
                transform={'translate(' + x + ' ' + y + ') rotate(' + turn + ')'} fill="url(#about-mark-edge)" />
            ))}
          </svg>
        </svg>
      </div>

      <div className="about-copy about-details">
        <p className="about-description">{body}</p>
        <a className="about-contact-button" href="#contacto">
          {contact}<ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <p id="contacto" className="about-contact-note" tabIndex={-1}>{demo}</p>
      </div>
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { ArrowUpRight, Compass, Globe2, Handshake, MapPin, Sparkles } from 'lucide-react';
import { velksContacts } from '../velksContacts';
import { aboutCopy } from './aboutCopy';
import { aboutMeta, aboutPortrait } from './aboutMetadata';
import { BrandEmblem } from './BrandEmblem';
import { whatsappUrl, type Locale } from './international';
import { messages } from './messages';
import { previewWhatsApp, projectCopy, type OpenProject } from './projectBrief';
import { QuantumField } from './QuantumField';
import { localizedPath } from './routes';
import { velksProfiles } from './velksProfiles';
import { WhatsAppMark } from './WhatsAppMark';
import './phoenix.css';
import './about.css';

const valueIcons = [Sparkles, Compass, Handshake, Globe2] as const;
const portraitWidths = [440, 720, 1120] as const;

export function AboutPage({locale, release, openProject}: {
  locale:Locale; release:boolean; openProject:OpenProject;
}) {
  const copy = aboutCopy[locale];
  const contact = whatsappUrl(previewWhatsApp, projectCopy[locale].contactMessage);
  const home = localizedPath('home',locale,release)!;
  const related = [home+'#solucoes', home+'#portfolio',
    localizedPath('faq',locale,release)!, localizedPath('blog',locale,release)!];
  const junction = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = junction.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      element.dataset.entered = '';
      observer.disconnect();
    }, { threshold:.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const actions = () => <div className="phoenix-actions about-actions">
    <button type="button" className="phoenix-primary" aria-haspopup="dialog" aria-controls="project-configurator"
      onClick={event => openProject([], event.currentTarget)}>
      {projectCopy[locale].open}<ArrowUpRight size={17} aria-hidden="true" />
    </button>
    {contact && <a className="phoenix-whatsapp" href={contact} target="_blank" rel="noopener noreferrer">
      <WhatsAppMark size={20} />{messages[locale].contact}<ArrowUpRight size={17} aria-hidden="true" />
    </a>}
  </div>;

  return <article className="velks-about" aria-labelledby="about-title">
    <QuantumField />
    <section className="about-shell about-hero">
      <div className="about-hero-copy">
        <h1 id="about-title">{copy.hero[0]} <span>{copy.hero[1]}</span></h1>
        <p>{copy.intro}</p>
        {actions()}
      </div>
      <figure className="about-portrait">
        <img src={aboutPortrait+'-720.webp'}
          srcSet={portraitWidths.map(size => aboutPortrait+'-'+size+'.webp '+size+'w').join(', ')}
          sizes="(max-width: 520px) 88vw, (max-width: 800px) 480px, (max-width: 1240px) 44vw, 528px"
          width="1120" height="1120" alt={aboutMeta[locale].alt} fetchPriority="high" decoding="async" />
      </figure>
    </section>

    <section className="about-shell about-story" aria-labelledby="about-story-title">
      <h2 id="about-story-title">{copy.story}</h2>
      <ol className="about-timeline">
        <li>
          <time dateTime="2021">2021</time>
          <p>{copy.timeline[0]}</p>
        </li>
        <li>
          <span className="about-timeline-label">VELKS Group</span>
          <p>{copy.timeline[1]}</p>
        </li>
      </ol>
    </section>

    <section className="about-shell about-founders" aria-labelledby="about-founders-title">
      <h2 id="about-founders-title">{copy.founders}</h2>
      <div className="about-people">
        {velksProfiles.founders.map(person => {
          const [discipline, role, approach] = copy.people[person.id];
          return <section key={person.id} id={person.id} aria-labelledby={person.id+'-name'}>
            <h3 id={person.id+'-name'}>{person.name}</h3>
            <p className="about-role">{person.role}</p>
            <p className="about-discipline">{discipline}</p>
            <p>{role}</p>
            <p>{approach}</p>
            <a className="about-text-link" href={person.linkedin} target="_blank" rel="noopener noreferrer"
              aria-label={person.name+' · LinkedIn'}>LinkedIn<ArrowUpRight size={15} aria-hidden="true" /></a>
          </section>;
        })}
      </div>
    </section>

    <section className="about-shell about-shared" aria-labelledby="about-shared-title">
      <h2 id="about-shared-title">{copy.shared}</h2>
      <p>{copy.sharedBody[0]}</p>
      <div className="about-junction" ref={junction}>
        <span className="about-junction-strategy">{copy.disciplines[0]}</span>
        <div className="about-junction-mark"><BrandEmblem/><span>VELKS Group</span></div>
        <span className="about-junction-tech">{copy.disciplines[1]}</span>
      </div>
      <p>{copy.sharedBody[1]}</p>
    </section>

    <section className="about-shell about-beliefs" aria-labelledby="about-beliefs-title">
      <h2 id="about-beliefs-title">{copy.beliefs}</h2>
      <ul className="about-values">
        {copy.values.map(([title,body], index) => {
          const Icon = valueIcons[index];
          return <li key={title}><Icon size={23} aria-hidden="true" /><h3>{title}</h3><p>{body}</p></li>;
        })}
      </ul>
    </section>

    <section className="about-shell about-presence" aria-labelledby="about-presence-title">
      <div>
        <h2 id="about-presence-title">{copy.presence}</h2>
        <p>{copy.presenceBody}</p>
      </div>
      <div className="about-locations">
        <ul>
          {([velksContacts.offices.main,velksContacts.offices.secondary] as const).map((office,index) =>
            <li key={office.country}>
              <a href={office.map} target="_blank" rel="noopener noreferrer">
                <MapPin size={19} aria-hidden="true" />
                <span><strong>{copy.offices[index]}</strong><small>{office.address}</small></span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          )}
        </ul>
        <dl><dt>{copy.representation}</dt><dd>{copy.markets.join(' · ')}</dd></dl>
      </div>
    </section>

    <section className="about-shell about-approach" aria-labelledby="about-approach-title">
      <h2 id="about-approach-title">{copy.approach}</h2>
      <p>{copy.approachBody}</p>
    </section>

    <section className="about-shell about-close" aria-labelledby="about-close-title">
      <h2 id="about-close-title">{copy.close[0]} <span>{copy.close[1]}</span></h2>
      <p>{copy.closeBody}</p>
      {actions()}
    </section>

    <nav className="about-shell about-related" aria-labelledby="about-related-title">
      <h2 id="about-related-title">{copy.recommendations}</h2>
      <ul>{related.map((href,index) => <li key={href}>
        <a href={href}>{copy.links[index]}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </li>)}</ul>
    </nav>
  </article>;
}

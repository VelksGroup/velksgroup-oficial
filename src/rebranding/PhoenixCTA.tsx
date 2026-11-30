import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import type { Locale } from './messages';
import { messages } from './messages';
import { WhatsAppMark } from './WhatsAppMark';
import { previewWhatsApp, whatsappUrl, projectCopy, type OpenProject } from './projectBrief';
import './phoenix.css';

type PhoenixMedia = {
  rest?: { src: string; width: number; height: number; gripX: number; gripY: number };
  flight?: { webm: string; hevc?: string; gripX: number; gripY: number };
};

// This entry is populated from approved transparent animation masters.
const media: PhoenixMedia = { rest: { src:'/rebranding/phoenix-front.webp', width:512, height:512, gripX:50, gripY:95.5 } };

function PhoenixFlight({ anchor, locale }: { anchor: RefObject<HTMLSpanElement | null>; locale: Locale }) {
  const plane = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const played = useRef(false);

  useLayoutEffect(() => {
    const canvas = plane.current;
    const glyph = anchor.current;
    if (!canvas || !glyph) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const respectMotion = () => setReduced(motion.matches);
    let available = true;
    const measure = () => {
      if (!available) return;
      const offset = canvas.getBoundingClientRect();
      const rect = glyph.getBoundingClientRect();
      canvas.style.setProperty('--phoenix-x', (rect.left - offset.left + rect.width * .53) + 'px');
      canvas.style.setProperty('--phoenix-y', (rect.top - offset.top + rect.height * .18) + 'px');
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(canvas);
    if (glyph.closest('h2')) sizes.observe(glyph.closest('h2')!);
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        preload.disconnect();
      }
    }, { rootMargin:'320px' });
    preload.observe(canvas);
    document.fonts.ready.then(measure);
    window.visualViewport?.addEventListener('resize',measure);
    respectMotion();
    motion.addEventListener('change',respectMotion);
    measure();
    return () => {
      available = false;
      preload.disconnect();
      sizes.disconnect();
      motion.removeEventListener('change',respectMotion);
      window.visualViewport?.removeEventListener('resize',measure);
    };
  }, [anchor,locale]);

  useLayoutEffect(() => {
    const field = plane.current;
    const actor = video.current;
    if (!field || !actor || reduced || !near || played.current) return;
    let visible = false;
    let fixed = false;
    let trajectory: Animation | undefined;
    function finish() {
      fixed = true;
      played.current = true;
      trajectory?.cancel();
      setPlaying(false);
    }
    function run() {
      if (fixed) return;
      if (!visible || document.hidden) {
        actor!.pause();
        trajectory?.pause();
        return;
      }
      if (trajectory) {
        trajectory.play();
        void actor!.play().catch(finish);
        return;
      }
      if (actor!.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
      const compact = field!.clientWidth < 650;
      trajectory = actor!.animate([
        { transform: compact ? 'translate(-64vw, -10vh) scale(.43) rotate(-12deg)' : 'translate(-67vw, 5vh) scale(.56) rotate(-12deg)', offset:0 },
        { transform: compact ? 'translate(-37vw, -94px) scale(1.12) rotate(-5deg)' : 'translate(-24vw, -22vh) scale(1.55) rotate(-6deg)', offset:.44 },
        { transform: compact ? 'translate(5vw, -48px) scale(.82) rotate(8deg)' : 'translate(6vw, -13vh) scale(1.14) rotate(9deg)', offset:.71 },
        { transform:'translate(0, 0) scale(1) rotate(0)', offset:1 },
      ], { duration: actor!.duration * 1000, easing:'cubic-bezier(.3,.02,.24,1)', fill:'both' });
      setPlaying(true);
      void actor!.play().catch(finish);
    }
    const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { threshold:.22 });
    viewport.observe(field);
    actor.addEventListener('canplay',run);
    actor.addEventListener('ended',finish);
    actor.addEventListener('error',finish);
    document.addEventListener('visibilitychange',run);
    return () => {
      actor.pause();
      trajectory?.cancel();
      viewport.disconnect();
      actor.removeEventListener('canplay',run);
      actor.removeEventListener('ended',finish);
      actor.removeEventListener('error',finish);
      document.removeEventListener('visibilitychange',run);
    };
  }, [near,reduced]);

  return <div ref={plane} className="phoenix-flight" aria-hidden="true" data-playing={playing && !reduced ? '' : undefined}>
    {near && media.rest && <img className="phoenix-rest" src={media.rest.src} width={media.rest.width} height={media.rest.height}
      style={{ translate: -media.rest.gripX + '% ' + -media.rest.gripY + '%' }} alt="" decoding="async" />}
    {near && !reduced && media.flight && <video className="phoenix-video" ref={video} muted playsInline preload="auto"
      style={{ translate: -media.flight.gripX + '% ' + -media.flight.gripY + '%' }}>
      {media.flight.hevc && <source src={media.flight.hevc} type={'video/mp4; codecs="hvc1"'} />}
      <source src={media.flight.webm} type="video/webm" />
    </video>}
  </div>;
}

export function PhoenixCTA({ locale, openProject }: { locale: Locale; openProject: OpenProject }) {
  const c = projectCopy[locale];
  const contact = whatsappUrl(previewWhatsApp, c.contactMessage);
  const anchor = useRef<HTMLSpanElement>(null);
  const initial = c.phoenix.before.search(/\p{L}/u);
  return <section className="lab-content lab-phoenix" id="contacto" aria-labelledby="phoenix-title" tabIndex={-1}>
    <div className="phoenix-copy">
      <h2 id="phoenix-title">{c.phoenix.before.slice(0,initial)}<span ref={anchor} data-phoenix-grip>{c.phoenix.before.charAt(initial)}</span>{c.phoenix.before.slice(initial+1)}{' '}<span className="phoenix-word">{c.phoenix.word}</span>{locale === 'fr' ? ' ?' : '?'}</h2>
      <p>{c.phoenix.intro}</p>
      <div className="phoenix-actions">
        <button className="phoenix-primary" type="button" aria-haspopup="dialog" aria-controls="project-configurator"
          onClick={event => openProject([],event.currentTarget)}><SlidersHorizontal size={17} aria-hidden="true" />{c.open}</button>
        {contact && <a className="phoenix-whatsapp" href={contact} target="_blank" rel="noopener noreferrer">
          <WhatsAppMark size={20} />{messages[locale].contact}<ArrowUpRight size={17} aria-hidden="true" />
        </a>}
      </div>
      <p className="phoenix-note">{c.phoenix.note}</p>
    </div>
    <PhoenixFlight anchor={anchor} locale={locale} />
  </section>;
}

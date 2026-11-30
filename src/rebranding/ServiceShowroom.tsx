import { catalogueDestination } from './routes';
import type { Locale } from './messages';
import type { OpenProject, ProjectOption } from './projectBrief';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ServiceId, ShowroomCopy, ShowroomOffer } from './showroomContent';
import './showroom.css';

function ServiceArtwork({ service }: { service: ServiceId }) {
  let drawing;
  switch (service) {
    case 'ecommerce':
      drawing = <><path className="art-guide" d="M38 211h244M61 232h198M74 77l86-43 86 43-86 43z" />
        <path className="art-frame" d="M79 105l81 41 81-41v87l-81 41-81-41zM160 146v87M79 105l81-41 81 41" />
        <path className="art-gold" d="M119 85l81 41v45l-21 11v-45m35 37 16-8m-16 17 16-8" /><path className="art-solid" d="m94 167 30 15v11l-30-15z" /></>;
      break;
    case 'web3d':
      drawing = <><ellipse className="art-guide" cx="160" cy="146" rx="135" ry="55" transform="rotate(-23 160 146)" />
        <path className="art-frame" d="M160 45l82 47v96l-82 47-82-47V92zM160 45v95m82-48-82 48-82-48m82 48v95m-62-8 62 36 62-36" />
        <path className="art-gold" d="m120 116 40-24 41 24v48l-41 24-40-24zm40-24v48l41 24m-41-24-40 24" />
        <circle className="art-solid" cx="160" cy="140" r="8" /></>;
      break;
    case 'social':
      drawing = <><path className="art-guide" d="M47 183l84-101 73 68 61-61M47 183l111 47 107-141" />
        <rect className="art-frame" x="53" y="72" width="112" height="86" rx="17" /><rect className="art-frame" x="145" y="127" width="112" height="86" rx="17" />
        <path className="art-gold" d="M77 99h65m-65 19h48m44 39h66m-66 19h42m-140 13 19-15m48 46 12 9" /><circle className="art-solid" cx="263" cy="87" r="10" /></>;
      break;
    case 'receptionist':
      drawing = <><circle className="art-guide" cx="160" cy="143" r="107" /><circle className="art-guide" cx="160" cy="143" r="80" />
        <path className="art-frame" d="M82 148h24l15-38 18 61 21-84 17 92 18-60 14 29h29" />
        <path className="art-gold" d="M99 98a76 76 0 0 1 121 0m0 94a76 76 0 0 1-121 0m15 14v15h92v-15" />
        <circle className="art-solid" cx="82" cy="148" r="5" /><circle className="art-solid" cx="238" cy="148" r="5" /></>;
      break;
    case 'orion':
      drawing = <><ellipse className="art-guide" cx="160" cy="143" rx="121" ry="64" transform="rotate(-34 160 143)" />
        <ellipse className="art-guide" cx="160" cy="143" rx="121" ry="64" transform="rotate(34 160 143)" /><path className="art-frame" d="m71 162 89-78 88 77-88 56z" />
        <path className="art-gold" d="m71 162 89-19 88 18m-88-77v133m-50-88 50 14 49-15" /><circle className="art-solid" cx="160" cy="143" r="12" /></>;
      break;
    case 'stock':
      drawing = <><path className="art-guide" d="M35 199l125 49 125-49M35 218l125 49 125-49" />
        <path className="art-frame" d="M60 111l100 39 100-39v79l-100 40-100-40zM160 150v80M60 111l100-40 100 40" />
        <path className="art-gold" d="m108 92 100 39m-29 46 58-23m-58 40 33-13m-137-34 60 24v21l-60-24z" /></>;
      break;
    case 'visualizer':
      drawing = <><path className="art-guide" d="M41 220h238M49 65v147m224-147v147" />
        <rect className="art-frame" x="62" y="69" width="196" height="140" rx="18" />
        <path className="art-gold" d="m82 181 47-63 36 41 35-58 36 80zm44-60 39 60m0-22 35 22" />
        <circle className="art-solid" cx="110" cy="103" r="12" /><path className="art-guide" d="M158 70v138" /></>;
      break;
    case 'web':
      drawing = <>
        <path className="art-guide" d="M26 87 190 30l105 62-164 62zM26 139l105 67 164-61M26 191l105 65 164-60" />
        <path className="art-frame" d="M43 110 191 59l83 48-148 54zM43 110v64l83 51 148-54v-64M126 161v64" />
        <path className="art-gold" d="m64 119 149-53m-79 117 115-42m-115 62 78-28" />
        <path className="art-solid" d="m156 110 55-20 36 20-55 21z" />
      </>;
      break;
    case 'brand':
      drawing = <>
        <circle className="art-guide" cx="160" cy="145" r="116" />
        <path className="art-guide" d="M160 22v246M36 145h248M75 60l170 170M75 230 245 60" />
        <path className="art-frame" d="M160 47 257 145 160 243 63 145zM160 47v196M63 145h194m-168-27 71 71 71-71m-142 54 71-71 71 71" />
        <path className="art-gold" d="M160 75 229 145 160 215 91 145z" />
        <path className="art-solid" d="m160 103 42 42-42 42-42-42z" />
      </>;
      break;
    case 'profile':
      drawing = <>
        <path className="art-guide" d="m25 176 121-57 149 69-121 57zM25 202l149 69 121-57M91 145l149 69m-154-10 121-57m-30-15L55 190" />
        <circle className="art-guide" cx="163" cy="110" r="81" />
        <path className="art-frame" d="M211 103c0 25-48 79-48 79s-48-54-48-79a48 48 0 1 1 96 0Z" />
        <circle className="art-gold" cx="163" cy="103" r="19" /><path className="art-gold" d="M163 187v12m-39 6h-15m108 0h-15" />
        <ellipse className="art-solid" cx="163" cy="205" rx="28" ry="7" />
      </>;
      break;
    case 'paid':
      drawing = <>
        <circle className="art-guide" cx="167" cy="142" r="112" />
        <circle className="art-guide" cx="167" cy="142" r="85" />
        <circle className="art-frame" cx="167" cy="142" r="53" />
        <path className="art-guide" d="M46 142h242M167 21v242M82 57l170 170M82 227 252 57" />
        <path className="art-gold" d="M76 193 123 163l44-21 43-50 37-29m-25 1 25-1-4 26m-76 53 52 83" />
        <circle className="art-solid" cx="167" cy="142" r="12" /><circle className="art-solid" cx="247" cy="63" r="5" />
        <circle className="art-solid" cx="76" cy="193" r="5" /><circle className="art-solid" cx="219" cy="225" r="5" />
      </>;
      break;
    case 'management':
      drawing = <>
        <path className="art-guide" d="M40 71h240M40 148h240M40 226h240M62 48v202m196-202v202" />
        <rect className="art-frame" x="65" y="62" width="190" height="171" rx="15" />
        <path className="art-frame" d="M65 97h190m-131 0v136" />
        <path className="art-gold" d="m143 128 6 6 13-15m-19 46 6 6 13-15m-19 46 6 6 13-15M178 130h52m-52 36h38m-38 36h44" />
        <path className="art-solid" d="M82 119h30v13H82zm0 29h30v13H82zm0 29h19v13H82z" />
      </>;
      break;
    case 'menus':
      drawing = <>
        <path className="art-guide" d="M44 204l116 57 115-57m-231-29 116 57 115-57" />
        <path className="art-frame" d="m55 117 105-57 105 57-105 59zm0 0v50l105 58 105-58v-50m-105 59v49" />
        <ellipse className="art-gold" cx="160" cy="116" rx="49" ry="25" />
        <path className="art-gold" d="M132 116c18-21 39-21 56 0-17 22-38 22-56 0zm60 67 56-30" />
        <circle className="art-solid" cx="160" cy="116" r="6" />
      </>;
      break;
    case 'custom':
      drawing = <>
        <path className="art-guide" d="M30 172 160 109l130 63-130 64zM30 202l130 64 130-64" />
        <path className="art-frame" d="M54 118 160 66l106 52-106 51zM54 118v42l106 51 106-51v-42M160 169v42" />
        <path className="art-gold" d="M160 117V38m0 79L99 89m61 28 61-28m-61 28-51 44m51-44 51 44m-102 0v29m102-29v29" />
        <circle className="art-solid" cx="160" cy="117" r="13" /><circle className="art-solid" cx="160" cy="38" r="5" />
        <circle className="art-solid" cx="99" cy="89" r="5" /><circle className="art-solid" cx="221" cy="89" r="5" />
      </>;
      break;
  }
  return <svg className="showroom-art" viewBox="0 0 320 285" fill="none" aria-hidden="true" focusable="false">{drawing}</svg>;
}

const briefOptions: Partial<Record<ServiceId, ProjectOption>> = {
  web:'web', ecommerce:'ecommerce', web3d:'web3d', brand:'brand', profile:'profile', paid:'paid', receptionist:'receptionist',
};

type ShowroomProps = {
  openProject: OpenProject;
  locale: Locale;
  release: boolean;
  copy: ShowroomCopy;
  services: readonly ShowroomOffer[];
  highlights: readonly ShowroomOffer[];
};

export function ServiceShowroom({ locale, release, copy, services, highlights, openProject }: ShowroomProps) {
  const track = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const count = highlights.length;

  useLayoutEffect(() => {
    const trackNode = track.current;
    const reelNode = reel.current;
    const sceneNode = scene.current;
    if (!trackNode || !reelNode || !sceneNode || !count) return;

    const ovals = Array.from<HTMLElement>(sceneNode.querySelectorAll('.showroom-oval'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-width: 899px) and (max-height: 540px)');
    let start = 0;
    let travel = 0;
    let frame = 0;
    let lastProgress = -1;
    let lastPinned = false;
    let lastActive = -1;

    function paint() {
      frame = 0;
      const position = window.scrollY - start;
      const pinned = travel > 0 && position >= 0 && position < travel;
      const progress = travel > 0 ? Math.max(0, Math.min(1, position / travel)) * (count - 1) : 0;

      if (pinned !== lastPinned) {
        trackNode!.toggleAttribute('data-pinned', pinned);
        lastPinned = pinned;
      }
      if (progress === lastProgress) return;
      lastProgress = progress;
      const selected = Math.round(progress);
      if (selected !== lastActive) {
        lastActive = selected;
        setActive(selected);
      }

      // The ovals are purely decorative. Only their depth and position follow each frame.
      ovals.forEach((oval, index) => {
        const offset = (index - progress + count * 1.5) % count - count / 2;
        const distance = Math.abs(offset);
        const depth = Math.min(distance, 2);
        oval.style.setProperty('--offset', String(offset));
        oval.style.setProperty('--depth', String(depth));
        oval.style.setProperty('--visibility', String(Math.max(0, 1 - distance * .54)));
        oval.style.zIndex = String(20 - Math.round(distance * 6));
      });
    }

    function measure() {
      const style = getComputedStyle(reelNode!);
      const stickyTop = Number.parseFloat(style.top) || 0;
      start = window.scrollY + trackNode!.getBoundingClientRect().top - stickyTop;
      travel = style.position === 'sticky' ? Math.max(0, trackNode!.offsetHeight - reelNode!.offsetHeight) : 0;
      cancelAnimationFrame(frame);
      paint();
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(trackNode);
    resize.observe(reelNode);
    const main = trackNode.closest('main');
    if (main) resize.observe(main);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    reduced.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      reduced.removeEventListener('change', measure);
      trackNode.removeAttribute('data-pinned');
    };
  }, [count, locale]);

  useEffect(() => {
    if (!catalogueOpen) {
      dialog.current?.close();
      return;
    }
    if (!dialog.current?.open) dialog.current?.showModal();
    closeButton.current?.focus();
  }, [catalogueOpen]);

  const current = highlights[active];
  if (!current) return null;
  function serviceCard(offer: ShowroomOffer, isActive: boolean) {
    return <article key={isActive ? 'active' : offer.id} className={isActive ? 'showroom-active' : undefined} data-service={offer.id}
      aria-labelledby={isActive ? 'showroom-active-title' : undefined}>
      <div className="showroom-copy" aria-live={isActive ? 'polite' : undefined}>
        <h3 id={isActive ? 'showroom-active-title' : undefined}>{offer.name}</h3>
        <p>{offer.benefit}</p>
      </div>
      <div className="showroom-actions">
        <button type="button" className="showroom-primary" aria-haspopup="dialog" onClick={event => {
          const selection: ProjectOption[] = offer.id === 'web' ? ['web', 'ecommerce'] : [briefOptions[offer.id] ?? 'other-digital'];
          openProject(selection, event.currentTarget);
        }}>{offer.primary}</button>
      </div>
    </article>;
  }

  return (
    <section className="lab-content lab-showroom" id="solucoes" aria-labelledby="showroom-title">
      <a className="showroom-skip" href="#produtos">{copy.skip}</a>
      <div ref={track} className="showroom-track" style={{ '--showroom-intervals': Math.min(count - 1, 4) } as CSSProperties}>
        <div ref={reel} className="showroom-reel">
          <h2 id="showroom-title">{copy.title}</h2>
          <p className="showroom-intro">{copy.intro}</p>
          <div ref={scene} className="showroom-stage" aria-hidden="true">
            {highlights.map(({ id }) => (
              <div key={id} className="showroom-oval" data-service={id}>
                <ServiceArtwork service={id} />
              </div>
            ))}
          </div>
          {serviceCard(current, true)}
          <div className="showroom-static">{highlights.map(offer => serviceCard(offer, false))}</div>
          <button type="button" id="software" className="showroom-catalogue-link" aria-haspopup="dialog"
            onClick={() => setCatalogueOpen(true)}>{copy.catalogue}<ArrowUpRight size={15} aria-hidden="true" /></button>
        </div>
      </div>

      <dialog ref={dialog} className="showroom-dialog" aria-label={copy.catalogue}
        onCancel={() => setCatalogueOpen(false)}>
        {catalogueOpen && (
          <div className="showroom-dialog-content">
            <button ref={closeButton} type="button" className="showroom-close" aria-label={copy.close}
              onClick={() => setCatalogueOpen(false)}><X size={20} aria-hidden="true" /></button>
            <ul className="showroom-offers">
              {services.map(service => {
                const destination = catalogueDestination(service.id, locale, release);
                const label = <><span>{service.name}</span><ArrowUpRight size={16} aria-hidden="true" /></>;
                return <li key={service.id} data-service-id={service.id}>
                  {destination
                    ? <a className="showroom-offer" href={destination.href}
                        target={destination.kind === 'external' ? '_blank' : undefined}
                        rel={destination.kind === 'external' ? 'noopener noreferrer' : undefined}>{label}</a>
                    : <span className="showroom-offer">{label}</span>}
                </li>;
              })}
              <li className="showroom-portfolio">
                <a className="showroom-offer" href="#portfolio" onClick={() => { dialog.current?.close(); setCatalogueOpen(false); }}>
                  <span>{copy.portfolio}</span><ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        )}
      </dialog>
    </section>
  );
}

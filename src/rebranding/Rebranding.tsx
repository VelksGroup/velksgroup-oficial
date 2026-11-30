import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { messages, type Locale } from './messages';
import { LanguageControl } from './LanguageControl';
import { BrandEmblem } from './BrandEmblem';
import { ProjectConfigurator } from './ProjectConfigurator';
import { projectCopy, type OpenProject, type ProjectContext, type ProjectOption } from './projectBrief';
import { LabTrustFooter } from './LabTrustFooter';
import { canonicalFor, localizedPath, resolveRoute, type Route } from './routes';
import { metadataFor, shareImageFor, structuredDataFor } from './routeMetadata';
import { aboutMeta } from './aboutMetadata';
import { setPreviewMetadata } from './previewMetadata';
import { effectiveTheme, themeMediaQuery, themePreferenceKey } from './theme';
import type { OrderDraft } from './studioModel';

type Props = {
  route: Route;
  Page: ComponentType<{ locale: Locale; openProject: OpenProject; release: boolean }>;
  Signature?: ComponentType;
};

const routeChange = 'velks:routechange';

function subscribeToLocation(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(routeChange, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(routeChange, onChange);
  };
}

const browserPathname = () => window.location.pathname;
const serverPathname = () => null;

export function Rebranding({ route: initialRoute, Page, Signature }: Props) {
  const pathname = useSyncExternalStore<string | null>(subscribeToLocation, browserPathname, serverPathname);
  const route = useMemo(() => {
    const current = pathname && resolveRoute(pathname, initialRoute.release);
    return initialRoute.id!=='blog' && current && current.id === initialRoute.id ? current : initialRoute;
  }, [pathname, initialRoute]);
  const { id, locale, release } = route;
  const [light, setLight] = useState(false);
  const manualTheme = useRef<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [choices, setChoices] = useState<ProjectOption[]>([]);
  const [projectContext, setProjectContext] = useState<ProjectContext | null>(null);
  const [studioDraft, setStudioDraft] = useState<OrderDraft | null>(null);
  const projectOpener = useRef<HTMLElement | null>(null);
  const config = projectCopy[locale];
  const t = messages[locale];
  const privacyPage = id === 'academyPrivacy';
  const isHome = id === 'home';
  const home = isHome ? '' : localizedPath('home', locale, release)!;

  useLayoutEffect(() => {
    const media = matchMedia(themeMediaQuery);
    try { manualTheme.current = localStorage.getItem(themePreferenceKey); } catch { /* Use the system preference. */ }
    const apply = () => {
      const theme = effectiveTheme(manualTheme.current, media.matches);
      document.documentElement.dataset.velksTheme = theme;
      setLight(theme === 'light');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);

  useLayoutEffect(() => {
    const bar = header.current;
    const root = bar?.parentElement;
    if (!bar || !root || !isHome) return;
    const definitions = [
      ['#solucoes', '.showroom-track', 'SERVICES_LOCKED'],
      ['#produtos', '.product-track', 'PRODUCTS_LOCKED'],
      ['#portfolio', '.portfolio-track', 'PORTFOLIO_LOCKED'],
    ] as const;
    type Context = 'HERO' | 'TRANSITION' | 'FINAL_HIDDEN' | typeof definitions[number][2];
    const showrooms = definitions.flatMap(([selector, trackSelector, state]) => {
      const section = root.querySelector<HTMLElement>(selector);
      const track = section?.querySelector<HTMLElement>(trackSelector);
      const reel = track?.firstElementChild;
      return section && track && reel instanceof HTMLElement
        ? [{ section, track, reel, state, enter: 0, leave: 0, pinStart: 0, pinEnd: 0 }]
        : [];
    });
    const main = showrooms[0]?.section.closest('main');
    const phoenix = root.querySelector('#contacto');
    if (!main || !phoenix || showrooms.length !== definitions.length) return;

    const boundaryMargin = 12;
    let frame = 0, heroEnd = 0, finalStart = 0, clearance = 0;
    let previous = bar.dataset.headerContext as Context | undefined;

    function paint() {
      frame = 0;
      const y = scrollY;
      // The pin publishes its state independently of the active card. Cached bounds
      // also cover the approach, release and restored scroll positions.
      const pinned = showrooms.find(({ track, pinStart, pinEnd }) =>
        track.hasAttribute('data-pinned') && y >= pinStart - 1 && y <= pinEnd + 1);
      const current = showrooms.find(({ state, enter, leave }) =>
        state === previous && y >= enter - boundaryMargin && y <= leave + boundaryMargin);
      const approaching = showrooms.find(({ enter, leave }) => y >= enter && y <= leave);
      const pastPortfolio = y >= finalStart + boundaryMargin ||
        (y >= finalStart - boundaryMargin && phoenix!.getBoundingClientRect().top <= clearance + 1);
      const next = pastPortfolio ? 'FINAL_HIDDEN'
        : (pinned ?? current ?? approaching)?.state ?? (y <= heroEnd ? 'HERO' : 'TRANSITION');
      if (next === previous) return;

      // The hero's in-flow header already left the viewport. Skip a second exit
      // animation when it becomes the hidden header for the first time.
      const retracted = next === 'TRANSITION' || next === 'FINAL_HIDDEN';
      bar!.toggleAttribute('data-header-natural-exit', retracted && (!previous || previous === 'HERO'));
      bar!.dataset.headerContext = next;
      bar!.toggleAttribute('data-header-retracted', retracted);
      previous = next;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function measure() {
      const height = bar!.getBoundingClientRect().height;
      clearance = Math.ceil(height + 5);
      root!.style.setProperty('--lab-header-clearance', clearance + 'px');
      heroEnd = height + 2;
      const y = scrollY;
      for (const showroom of showrooms) {
        const { section, track, reel } = showroom;
        const box = section.getBoundingClientRect();
        const inset = Number.parseFloat(getComputedStyle(reel).top);
        const travel = track.offsetHeight - reel.offsetHeight;
        const hasPinTravel = Number.isFinite(inset) && travel > 0;
        showroom.enter = box.top + y - clearance - boundaryMargin;
        showroom.pinStart = hasPinTravel ? track.getBoundingClientRect().top + y - inset : Infinity;
        showroom.pinEnd = hasPinTravel ? showroom.pinStart + travel : -Infinity;
        const sectionEnd = box.bottom + y - clearance;
        showroom.leave = hasPinTravel ? Math.min(sectionEnd, showroom.pinEnd + 2 * boundaryMargin) : sectionEnd;
      }
      finalStart = phoenix!.getBoundingClientRect().top + y - clearance;
      schedule();
    }

    const layout = new ResizeObserver(measure);
    const pins = new MutationObserver(schedule);
    layout.observe(bar);
    layout.observe(main);
    for (const { section, track, reel } of showrooms) {
      layout.observe(section);
      layout.observe(reel);
      pins.observe(track, { attributes: true, attributeFilter: ['data-pinned'] });
    }
    measure();
    addEventListener('scroll', schedule, { passive: true });
    return () => {
      layout.disconnect();
      pins.disconnect();
      removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
      root.style.removeProperty('--lab-header-clearance');
    };
  }, [isHome, locale]);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    if (id==='blog') return;
    const metadata = metadataFor(route);
    setPreviewMetadata(metadata.title, metadata.description, locale);
    const { alt } = shareImageFor(route);
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute('content',alt);
    document.querySelector('meta[name="twitter:image:alt"]')?.setAttribute('content',alt);
    if (!release) {
      document.querySelector('meta[property="og:url"]')?.setAttribute('content',new URL(localizedPath(id,locale,false)!,location.origin).href);
    }
    if (release) {
      const canonical = canonicalFor(id, locale);
      if (canonical) {
        document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
        document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
      }
    }
    const schema = id==='faq' ? null : document.getElementById('lab-organization') ?? document.getElementById('lab-structured-data');
    if (schema) schema.textContent = JSON.stringify(structuredDataFor(route,location.origin));
  }, [id, locale, release, route]);

  function navigate(path: string) {
    const url = new URL(path, location.origin);
    const next = resolveRoute(url.pathname, release);
    if (id==='blog' || url.origin !== location.origin || next?.id !== id) return false;
    if (url.href !== location.href) {
      history.pushState(null, '', url);
      window.dispatchEvent(new Event(routeChange));
    }
    return true;
  }

  const openProject: OpenProject = (selection = [], source, draft, context) => {
    if (context) setProjectContext(context);
    if (draft) setStudioDraft(draft);
    projectOpener.current = source ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    if (selection.length) setChoices(previous => [...new Set([...previous, ...selection])]);
    setMenuOpen(false);
    setConfigOpen(true);
  };

  function closeProject() {
    setConfigOpen(false);
    requestAnimationFrame(() => {
      const source = projectOpener.current;
      const visible = source?.isConnected && source.getClientRects().length && getComputedStyle(source).visibility === 'visible';
      (visible ? source : document.querySelector<HTMLElement>('.lab-actions .lab-primary'))?.focus({ preventScroll:true });
    });
  }

  function toggleTheme() {
    const next = light ? 'dark' : 'light';
    document.documentElement.dataset.velksTheme = next;
    manualTheme.current = next;
    try { localStorage.setItem(themePreferenceKey, next); } catch { /* Keep the choice for this visit. */ }
    setLight(!light);
  }

  return (
    <>
      <a className="lab-skip" href="#conteudo">{t.skip}</a>
      <header ref={header} className="lab-header" data-menu-open={menuOpen ? '' : undefined} onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}>
        <div className="lab-header-inner">
          <a className="lab-brand" href={home + "#conteudo"} aria-label="VELKS Group">
            <BrandEmblem className="lab-brand-mark" />
            <span>VELKS<small>GROUP</small></span>
          </a>
          <nav id="lab-nav" className={'lab-nav' + (menuOpen ? ' is-open' : '')} aria-label={t.nav}>
            <a href={home + "#solucoes"} onClick={() => setMenuOpen(false)}>{t.services}</a>
            <a href={home + "#produtos"} onClick={() => setMenuOpen(false)}>{config.nav[0]}</a>
            <a href={home + "#portfolio"} onClick={() => setMenuOpen(false)}>{config.nav[1]}</a>
            <a href={localizedPath('blog',locale,release)!} aria-current={id==='blog' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{t.blog}</a>
            <a href={localizedPath('about',locale,release)!} aria-current={id==='about' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{aboutMeta[locale].nav}</a>
            <button type="button" className="lab-mobile-contact" aria-haspopup="dialog" aria-controls="project-configurator" onClick={event => openProject([],event.currentTarget)}>{t.contact}<ArrowUpRight size={16} aria-hidden="true" /></button>
          </nav>
          <div className="lab-controls">
            <LanguageControl route={route} label={t.language} navigate={navigate} />
            <button className="lab-theme-switch" type="button" role="switch" aria-label={t.theme} aria-checked={light} onClick={event => {
              toggleTheme();
              if (event.detail > 0) event.currentTarget.blur();
            }}>
              <Sun size={17} className="lab-theme-sun" aria-hidden="true" />
              <Moon size={17} className="lab-theme-moon" aria-hidden="true" />
            </button>
            <button type="button" className="lab-header-contact" aria-haspopup="dialog" aria-controls="project-configurator" onClick={event => openProject([],event.currentTarget)}>{t.contact}<ArrowUpRight size={15} aria-hidden="true" /></button>
            <button className="lab-icon-button lab-menu-toggle" type="button" ref={menuButton} aria-label={t.menu} aria-controls="lab-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <Page locale={locale} openProject={openProject} release={release} />
        {!privacyPage && <LabTrustFooter locale={locale} light={light} release={release} />}
        {Signature && <Signature />}
      </main>
      <ProjectConfigurator locale={locale} open={configOpen} choices={choices} projectContext={projectContext}
        setChoices={next => {
          setChoices(next);
          if (projectContext && !next.includes(projectContext.option)) setProjectContext(null);
        }}
        onClose={closeProject} studioDraft={studioDraft} clearStudioDraft={() => setStudioDraft(null)} />
    </>
  );
}

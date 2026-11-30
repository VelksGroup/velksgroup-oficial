import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Locale } from './messages';
import { getPortfolio, type PortfolioProject } from './portfolioContent';
import './portfolio.css';

export function Portfolio({ locale }: { locale: Locale }) {
  const { copy, projects } = getPortfolio(locale);
  const track = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = projects.length;

  useLayoutEffect(() => {
    const target = track.current;
    const pin = reel.current;
    const cards = Array.from<HTMLElement>(stage.current?.querySelectorAll<HTMLElement>('.portfolio-squircle') ?? []);
    if (!target || !pin || cards.length !== total) return;
    const staticMode = matchMedia('(prefers-reduced-motion: reduce), (max-width: 899px) and (max-height: 540px)');
    let frame = 0;
    let start = 0;
    let travel = 0;
    let previous = -1;
    let current = -1;

    function paint() {
      frame = 0;
      const offset = scrollY - start;
      const progress = travel > 0 ? Math.min(1, Math.max(0, offset / travel)) * (total - 1) : 0;
      target!.toggleAttribute('data-pinned', travel > 0 && offset >= 0 && offset < travel);
      if (previous === progress) return;
      previous = progress;
      const next = Math.round(progress);
      if (next !== current) {
        current = next;
        setActive(next);
      }
      cards.forEach((card,index) => {
        const relative = index - progress;
        const distance = Math.min(2,Math.abs(relative));
        card.style.setProperty('--portfolio-x',String(relative));
        card.style.setProperty('--portfolio-depth',String(distance));
        card.style.setProperty('--portfolio-visibility',String(Math.max(0,1-distance*.57)));
        card.style.zIndex = String(10 - Math.round(distance*3));
      });
    }

    function measure() {
      const style = getComputedStyle(pin!);
      const inset = parseFloat(style.top) || 0;
      start = scrollY + target!.getBoundingClientRect().top - inset;
      travel = style.position === 'sticky' ? target!.offsetHeight - pin!.offsetHeight : 0;
      cancelAnimationFrame(frame);
      paint();
    }

    function scroll() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(target);
    resize.observe(pin);
    const main = target.closest('main');
    if (main) resize.observe(main);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive:true });
    staticMode.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
      staticMode.removeEventListener('change', measure);
      target.removeAttribute('data-pinned');
    };
  }, [locale,total]);

  function mark(project: PortfolioProject) {
    const path = '/rebranding/portfolio/composition-' + project.composition;
    return <img className="portfolio-composition" src={path + '-900.webp'}
      srcSet={path + '-480.webp 480w, ' + path + '-900.webp 900w'}
      sizes="(max-width: 899px) 300px, 385px" alt="" width="900" height="900" loading="lazy" decoding="async" />;
  }

  function detail(project: PortfolioProject,index: number) {
    return <div className="portfolio-information" data-project={project.id}>
      <div className="portfolio-caption">
        <span className="lab-sr-only portfolio-progress" aria-live="polite">{copy.progressText} {index+1} / {total}</span>
        {/* Keep company names intact and replace the heading as a unit if a translator has edited its descendants. */}
        <h3 key={project.id} translate="no">{project.name}{project.legalSuffix && <>, <span>{project.legalSuffix}</span></>}</h3>
        <p>{project.description}</p>
      </div>
      <a className="portfolio-visit" href={project.url} target="_blank" rel="noopener noreferrer"
        aria-label={copy.visit + ' — ' + project.name + ' (' + copy.newTab + ')'}>
        {copy.visit}<ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </div>;
  }

  return <section className="lab-content lab-portfolio" id="portfolio" aria-labelledby="portfolio-title">
    <a className="portfolio-skip lab-sr-only" href="#contacto">{copy.skip}</a>
    <div className="portfolio-track" ref={track} style={{ '--portfolio-intervals':total-1 } as CSSProperties}>
      <div className="portfolio-reel" ref={reel}>
        <h2 id="portfolio-title">{copy.title}</h2>
        <p className="portfolio-intro">{copy.intro}</p>
        <div className="portfolio-stage" ref={stage} aria-hidden="true">
          {projects.map(project => <div className="portfolio-squircle" key={project.id} data-project={project.id}>{mark(project)}</div>)}
        </div>
        <div className="portfolio-active">{detail(projects[active],active)}</div>
        <div className="portfolio-static">
          {projects.map((project,index) => <article key={project.id}>
            <div className="portfolio-static-mark" aria-hidden="true">{mark(project)}</div>
            {detail(project,index)}
          </article>)}
        </div>
      </div>
    </div>
  </section>;
}

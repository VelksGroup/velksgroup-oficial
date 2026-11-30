import { useEffect } from 'react';
import './cinematicFlow.css';

const chapters = ['.lab-hero', '#solucoes', '#produtos', '#portfolio', '#contacto', '#rodape'];
const approaches = [
  [.96, .39],
  [.91, .35],
  [.95, .31],
  [.87, .36],
  [.94, .30],
] as const;

function smoothProgress(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export function CinematicFlow() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
    const main = document.querySelector<HTMLElement>('#lab-root > main');
    if (!main) return;
    const sections = chapters.flatMap(selector => {
      const section = main.querySelector<HTMLElement>(selector);
      return section ? [section] : [];
    });
    if (sections.length !== chapters.length) return;
    const nodes = sections;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const nearby = new Set<Element>();
    const previous = new Map<HTMLElement, Record<string, number>>();
    let tops: number[] = [];
    let height = 1;
    let frame = 0;

    function write(node: HTMLElement, name: string, value: number) {
      const rounded = Math.round(value * 1000) / 1000;
      const values = previous.get(node) ?? {};
      if (values[name] === rounded) return;
      values[name] = rounded;
      previous.set(node, values);
      node.style.setProperty(name, String(rounded));
    }

    function paint() {
      frame = 0;
      if (reduced.matches || document.hidden) return;
      const y = scrollY;
      const at = (top: number, from: number, to: number) =>
        smoothProgress((y + height * from - top) / (height * (from - to)));

      for (let index = 1; index < sections.length; index++) {
        const [start, end] = approaches[index - 1];
        const progress = at(tops[index], start, end);
        write(sections[index], '--flow-approach', progress);
        write(sections[index - 1], '--flow-departure', progress);
      }
    }

    function schedule() {
      if (!frame && !reduced.matches && !document.hidden && nearby.size) frame = requestAnimationFrame(paint);
    }

    function measure() {
      const y = scrollY;
      height = Math.max(1, innerHeight);
      tops = nodes.map(node => node.getBoundingClientRect().top + y);
      cancelAnimationFrame(frame);
      paint();
    }


    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      main!.toggleAttribute('data-flow', !reduced.matches);
      if (!reduced.matches && !document.hidden) measure();
    }

    const viewport = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      schedule();
    });
    const resize = new ResizeObserver(measure);
    for (const node of nodes) {
      viewport.observe(node);
      resize.observe(node);
    }
    resize.observe(main);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      viewport.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      main.removeAttribute('data-flow');
      for (const [node, values] of previous) {
        for (const name of Object.keys(values)) node.style.removeProperty(name);
      }
    };
  }, []);

  return null;
}

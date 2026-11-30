import { useLayoutEffect, useRef } from 'react';
import type { Locale } from './messages';
import './desktopShowroomFit.css';

const desktopQuery = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';
const trackSelector = '.showroom-track, .product-track, .portfolio-track';
const stageSelector = '.showroom-stage, .product-stage, .portfolio-stage';
const copySelector = '.showroom-copy, .product-description, .portfolio-caption';
const staticSelector = '.showroom-static, .product-static, .portfolio-static';
const minStage = 144;
const bottomClearance = 12;

export function DesktopShowroomFit({ locale }: { locale: Locale }) {
  const refreshLocale = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const root = document.getElementById('lab-root');
    const header = root?.querySelector<HTMLElement>('.lab-header');
    if (!root || !header) return;

    const media = matchMedia(desktopQuery);
    const showrooms = Array.from(root.querySelectorAll<HTMLElement>(trackSelector)).flatMap(track => {
      const reel = track.firstElementChild;
      const stage = reel?.querySelector<HTMLElement>(stageSelector);
      const intro = reel?.querySelector<HTMLElement>('h2 + p');
      const copy = reel?.querySelector<HTMLElement>(copySelector);
      const samples = reel?.querySelector(staticSelector)?.querySelectorAll<HTMLElement>(copySelector);
      return reel instanceof HTMLElement && stage && intro && copy && samples
        ? [{ track, reel, stage, intro, copy, samples }]
        : [];
    });
    const viewport = window.visualViewport;
    let frame = 0;
    let environment = '';
    let viewportSignature = '';
    let refresh = false;
    let intervals: Array<{ track: HTMLElement; start: number; travel: number }> = [];
    let anchor: { track: HTMLElement; progress: number; y: number } | undefined;

    function dimensions() {
      const height = Math.min(document.documentElement.clientHeight, viewport ? viewport.height + viewport.offsetTop : innerHeight);
      const clearance = Math.ceil(header!.offsetHeight + 5);
      return { height, clearance, size: [document.documentElement.clientWidth, height, clearance].join(':') };
    }

    function viewportKey() {
      return [innerWidth, innerHeight, viewport?.height, viewport?.offsetTop].join(':');
    }

    function rememberScroll() {
      if (!media.matches || refresh || viewportKey() !== viewportSignature) return;
      const y = scrollY;
      const pinned = intervals.find(({ start, travel }) => y >= start && y < start + travel);
      anchor = pinned && { track: pinned.track, progress: (y - pinned.start) / pinned.travel, y };
    }

    function updateIntervals(restore: typeof anchor) {
      const y = scrollY;
      intervals = showrooms.flatMap(({ track, reel }) => {
        const style = getComputedStyle(reel);
        const travel = track.offsetHeight - reel.offsetHeight;
        if (style.position !== 'sticky' || travel <= 0) return [];
        return [{ track, start: track.getBoundingClientRect().top + y - parseFloat(style.top), travel }];
      });

      if (restore) {
        const next = intervals.find(item => item.track === restore.track);
        if (next) {
          const target = next.start + restore.progress * next.travel;
          if (Math.abs(target - y) > 1) window.scrollTo({ top: target, behavior: 'instant' });
        } else if (restore.track.dataset.desktopFit === 'static') {
          const list = restore.track.querySelector(staticSelector);
          const cards = list ? Array.from(list.children) : [];
          const card = cards[Math.round(restore.progress * (cards.length - 1))];
          if (card) window.scrollTo({ top: card.getBoundingClientRect().top + y - dimensions().clearance, behavior: 'instant' });
        }
      }
      rememberScroll();
    }

    function clear(track: HTMLElement) {
      delete track.dataset.desktopFit;
      track.style.removeProperty('--desktop-stage-budget');
      track.style.removeProperty('--desktop-stage-scale');
      track.style.removeProperty('--desktop-copy-reserve');
    }

    function measure() {
      frame = 0;
      if (!media.matches) return;
      const { height, clearance, size } = dimensions();
      const reflow = refresh || size !== environment;
      const restore = reflow && anchor && Math.abs(scrollY - anchor.y) <= 2 ? anchor : undefined;
      if (reflow) {
        for (const { track } of showrooms) clear(track);
        environment = size;
        viewportSignature = viewportKey();
        refresh = false;
      }

      const options = showrooms.flatMap(({ track, reel, stage, intro, copy, samples }) => {
        if (track.dataset.desktopFit === 'static') return [];
        const inset = Math.max(clearance, Number.parseFloat(getComputedStyle(reel).top) || 0);
        const available = Math.floor(height - inset - bottomClearance);
        const preferred = Number.parseFloat(getComputedStyle(stage, '::after').blockSize);
        if (!(preferred > 0)) return [];

        const copyHeight = copy.getBoundingClientRect().height;
        const longestCopy = Math.max(copyHeight, ...Array.from(samples, sample => sample.getBoundingClientRect().height));
        const extraCopy = longestCopy - copyHeight;
        const base = { track, reel, intro, samples, available, preferred };

        // Reserve room for the longest card at the current width and locale.
        // The stage can then retain its size as the active copy changes.
        if (track.dataset.desktopFit === 'split') return [{ ...base, mode: 'split', limit: 0 }];
        const nonVisual = reel.getBoundingClientRect().height - stage.offsetHeight + extraCopy;
        const limit = Math.floor(available - nonVisual);
        const mode = limit >= preferred ? '' : limit >= minStage ? 'compact' : 'split';
        return [{ ...base, mode, limit }];
      });

      for (const option of options) {
        const { track, mode, limit, preferred } = option;
        if (!mode) { clear(track); continue; }
        if (track.dataset.desktopFit !== mode) track.dataset.desktopFit = mode;
        if (mode === 'compact') constrain(track, limit, preferred);
      }

      // Read the actual wrapped intro in the split arrangement before sizing its stage.
      const splits = options.filter(({ mode }) => mode === 'split').map(option => {
        const { intro } = option;
        const introBottom = intro.getBoundingClientRect().bottom - option.reel.getBoundingClientRect().top;
        const introGap = Number.parseFloat(getComputedStyle(intro).marginBottom) || 0;
        const limit = Math.floor(option.available - introBottom - introGap);
        const longest = Math.max(...Array.from(option.samples, sample => sample.getBoundingClientRect().height));
        return { ...option, limit, copyReserve: Math.ceil(longest) + 'px' };
      });
      for (const { track, limit, preferred, copyReserve } of splits) {
        constrain(track, limit, preferred);
        if (track.style.getPropertyValue('--desktop-copy-reserve') !== copyReserve) {
          track.style.setProperty('--desktop-copy-reserve', copyReserve);
        }
      }

      const needsNaturalScroll = splits.filter(({ reel, limit, available }) => limit < minStage || reel.offsetHeight > available);
      for (const { track } of needsNaturalScroll) {
        clear(track);
        track.dataset.desktopFit = 'static';
      }

      updateIntervals(restore);
    }

    function constrain(track: HTMLElement, limit: number, preferred: number) {
      const budget = Math.min(preferred, Math.max(0, limit));
      const properties = {
        '--desktop-stage-budget': budget + 'px',
        '--desktop-stage-scale': (budget / preferred).toFixed(4),
      };
      for (const [name, value] of Object.entries(properties)) {
        if (track.style.getPropertyValue(name) !== value) track.style.setProperty(name, value);
      }
    }

    function schedule() {
      if (media.matches && !frame) frame = requestAnimationFrame(measure);
    }

    function refreshLayout() {
      if (!media.matches) return;
      refresh = true;
      schedule();
    }

    refreshLocale.current = refreshLayout;

    const resize = new ResizeObserver(schedule);
    function connect() {
      cancelAnimationFrame(frame);
      frame = 0;
      resize.disconnect();
      for (const { track } of showrooms) clear(track);
      if (!media.matches) {
        anchor = undefined;
        intervals = [];
        return;
      }
      refresh = true;
      measure();
      resize.observe(header!);
      for (const { reel } of showrooms) {
        resize.observe(reel);
        for (const element of Array.from(reel.children)) resize.observe(element);
      }
    }

    connect();
    media.addEventListener('change', connect);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', rememberScroll, { passive: true });
    viewport?.addEventListener('resize', schedule);
    document.fonts?.addEventListener('loadingdone', refreshLayout);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      media.removeEventListener('change', connect);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', rememberScroll);
      viewport?.removeEventListener('resize', schedule);
      document.fonts?.removeEventListener('loadingdone', refreshLayout);
      for (const { track } of showrooms) clear(track);
      refreshLocale.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    refreshLocale.current?.();
  }, [locale]);

  return null;
}

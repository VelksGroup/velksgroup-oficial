import { useEffect, useRef, useState } from 'react';

const minimumInset = 16;

function progression(value: number, pause: number) {
  // Reserve native scroll distance at each end of the sticky section.
  return Math.min(1, Math.max(0, (value - pause) / (1 - 2 * pause)));
}

export function useServiceReel(count: 2 | 3, pause = .19) {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const manual = useRef<{ at: number; index: number } | null>(null);
  const update = useRef<(value: number) => void>(() => {});
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const reel = track.current;
    const content = panel.current;
    if (!reel || !content) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const viewport = window.visualViewport;
    let frame = 0;
    let travel = 0;
    let pinTop = minimumInset;
    let fit: boolean | undefined;

    function display(value: number) {
      reel!.style.setProperty('--reel-progress', String(value));
      setStage(Math.round(value * (count - 1)));
    }
    update.current = display;

    function paint() {
      frame = 0;
      if (!fit || travel <= 0) return;
      const current = scrollY;
      if (manual.current && Math.abs(manual.current.at - current) < 42) {
        display(manual.current.index / (count - 1));
        return;
      }
      manual.current = null;
      display(progression((pinTop - reel!.getBoundingClientRect().top) / travel,pause));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function measure() {
      const bounds = viewport?.height ?? innerHeight;
      const height = content!.offsetHeight;
      // Hysteresis prevents pin/unpin flicker while the mobile chrome resizes.
      const next = !reduced.matches && height + minimumInset + (fit ? 12 : 24) <= bounds;
      if (fit !== next) {
        fit = next;
        reel!.toggleAttribute('data-fit', next);
      }
      const inset = next ? Math.round(Math.max(minimumInset, Math.min(104, (bounds - height) * .37))) : minimumInset;
      if (inset !== pinTop) {
        pinTop = inset;
        reel!.style.setProperty('--reel-top', pinTop + 'px');
      }
      travel = next ? Math.max(0, reel!.offsetHeight - height) : 0;
      schedule();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(content);
    measure();
    addEventListener('scroll', schedule, { passive:true });
    addEventListener('resize', measure);
    viewport?.addEventListener('resize', measure);
    reduced.addEventListener('change', measure);
    return () => {
      observer.disconnect();
      removeEventListener('scroll', schedule);
      removeEventListener('resize', measure);
      viewport?.removeEventListener('resize', measure);
      reduced.removeEventListener('change', measure);
      cancelAnimationFrame(frame);
      update.current = () => {};
    };
  }, [count,pause]);

  function choose(index: number) {
    manual.current = { at:scrollY, index };
    update.current(index / (count - 1));
    setStage(index);
  }

  return { track, panel, stage, choose };
}

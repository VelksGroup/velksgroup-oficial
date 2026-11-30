import { useEffect, useRef } from 'react';
import './quantumField.css';

const palettes = {
  dark: ['#a47be5', '#bf97ff', '#c8a46c', '#e4c998'],
  light: ['#4d287c', '#633890', '#926226', '#79501d'],
};
const strengths = { dark: [.31, .43, .36, .43], light: [.55, .66, .56, .67] };

function drawField(ctx: CanvasRenderingContext2D, width: number, height: number, top: number, bottom: number,
  phase: number, travel: number, tier: number, light: boolean) {
  const columns = tier > 0 ? 33 : 46;
  const rows = tier > 0 ? 25 : 31;
  const envelope = Math.min(1, (bottom - top) / (height * .38));
  const appearance = light ? 'light' : 'dark';
  const colors = palettes[appearance];
  const bands: Array<Array<[number, number, number]>> = [[], [], [], []];
  ctx.clearRect(0, 0, width, height);

  for (let row = 0; row < rows; row++) {
    const v = row / (rows - 1);
    const depth = .14 + v * .98;
    const drift = Math.sin(phase * .64 + v * 5.2);
    const ridge = Math.sin(v * 6.6 - phase * .29 + travel * 4.1);
    for (let column = 0; column < columns; column++) {
      const u = column / (columns - 1) - .5;
      const bend = Math.sin(u * 8 + v * 4 + phase * .55 - travel * 3.6);
      const fold = Math.sin(u * 12 - v * 7 + phase * .44);
      const x = width * (.5 + u * (.83 + depth * .41) + .045 * ridge + .0038 * drift * depth);
      const y = height * (.19 + v * .72 + (.135 * bend + .063 * fold) * depth + u * .15 + .0035 * (.56 * fold + .44 * drift) * depth);
      const contour = (.58 * bend + .42 * fold);
      const rim = Math.min(1, (y - top) / (height * .12), (bottom - y) / (height * .16));
      if (x < 3 || x > width - 3 || rim <= 0 || (Math.abs(u) < .19 && contour < .20)) continue;
      const metal = contour > .61;
      const highlight = Math.abs(u) > .23 || contour > .44;
      const radius = .81 * (.62 + depth * .69) * (.52 + rim * .48) * (1 + drift * .045);
      if (y - radius < top || y + radius > bottom) continue;
      bands[(metal ? 2 : 0) + Number(highlight)].push([x, y, radius]);
    }
  }

  bands.forEach((points, index) => {
    ctx.beginPath();
    for (const [x, y, radius] of points) {
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
    ctx.fillStyle = colors[index];
    ctx.globalAlpha = envelope * strengths[appearance][index] * (.97 + .03 * Math.sin(phase * .83 + index));
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// The mobile field uses the same lattice and ink as the approved static tiles.
function drawMobileField(ctx: CanvasRenderingContext2D, width: number, height: number, top: number, bottom: number,
  phase: number, scroll: number, light: boolean) {
  const tile = Math.min(height * .88, 780);
  const offset = ((scroll % tile) + tile) % tile;
  const inks = light ? ['#572e85', '#805213'] : ['#aa85ed', '#c6a06d'];
  const points: [Array<[number, number]>, Array<[number, number]>] = [[], []];
  ctx.clearRect(0, 0, width, height);
  for (let row = 0; row < 23; row++) {
    const v = row / 22;
    const depth = .26 + v * .51;
    const drift = Math.sin(phase * .69 + v * 5.2);
    for (let column = 0; column < 18; column++) {
      const u = column / 17 - .5;
      const bend = Math.sin(u * 8 + v * 4);
      const fold = Math.sin(u * 12 - v * 7);
      const x = width * (.5 + u * (.88 + v * .22) + .038 * Math.sin(v * 6) + .012 * drift * depth);
      const y = .11 + v * .78 + (bend * .098 + fold * .052) * depth;
      if (x < 1 || x > width - 1 || y < .014 || y > .986 || (Math.abs(u) < .19 && bend < .36)) continue;
      const rise = Math.sin(phase * (.65 + .8 * v) + u * 6 + v * 3) * .023 * depth;
      const color = bend + fold > 1.02 ? 1 : 0;
      for (let base = -offset; base < bottom; base += tile) {
        const py = base + (y + rise) * tile;
        if (py >= top && py + 2 <= bottom) points[color].push([x, py]);
      }
    }
  }
  points.forEach((band, index) => {
    ctx.fillStyle = inks[index];
    ctx.globalAlpha = (light ? [.65, .69] : [.51, .56])[index] * (.96 + .04 * Math.sin(phase * .85 + index));
    ctx.beginPath();
    for (const [x, y] of band) ctx.rect(x, y, 1.25, 1.25);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

export function QuantumField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const still = fallback.current;
    const main = canvas?.closest('main');
    const footer = main?.querySelector('#rodape');
    if (!canvas || !still || !main || !footer) return;
    let context: CanvasRenderingContext2D | null = null;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const economical = (device.hardwareConcurrency || 8) <= 4 || (device.deviceMemory ?? 8) <= 4 || !!device.connection?.saveData;
    const root = document.documentElement;
    let frame = 0, width = 0, height = 0, start = 0, end = 0;
    let ready = false, repaint = true;
    let lastDraw = 0, lateFrames = 0, tier = economical ? 2 : 0;
    let mobile = false, phase = 0, unavailable = false;
    const staticMode = () => reduced.matches || unavailable;
    function showStill() {
      still!.hidden = false;
      canvas!.setAttribute('data-offscreen', '');
      canvas!.dataset.quantumMode = 'static';
    }

    function request() {
      if (ready && !frame && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function tick(now: number) {
      frame = 0;
      const light = root.dataset.velksTheme === 'light';
      if (staticMode()) { lastDraw = 0; showStill(); return; }
      if (!context) {
        context = canvas!.getContext('2d');
        if (!context) { unavailable = true; showStill(); return; }
        resizeSurface();
      }
      const y = scrollY;
      const top = Math.max(0, start - y);
      const bottom = Math.min(height, end - y);
      const visible = bottom - top > 1;
      canvas!.toggleAttribute('data-offscreen', !visible);
      if (!visible) { lastDraw = 0; return; }
      still!.hidden = true;
      const elapsed = now - lastDraw;
      const interval = tier === 2 ? 63 : mobile || tier === 1 ? 46 : 32;
      if (repaint || elapsed >= interval) {
        if (lastDraw) phase += elapsed / 500;
        if (lastDraw) {
          lateFrames = elapsed > 72 ? lateFrames + 1 : Math.max(0, lateFrames - 1);
          if (lateFrames >= 8 && tier < 2) {
            tier++;
            lateFrames = 0;
            resizeSurface();
          }
        }
        const progress = Math.min(1, Math.max(0, (y - start + height * .2) / Math.max(1, end - start)));
        if (mobile) drawMobileField(context, width, height, top, bottom, phase, y - start, light);
        else drawField(context, width, height, top, bottom, phase, progress, tier, light);
        lastDraw = now;
        repaint = false;
        canvas!.dataset.quantumMode = 'animated';
      }
      request();
    }

    function resizeSurface() {
      const budget = tier === 2 ? 80_000 : mobile ? 145_000 : tier === 1 ? 155_000 : 310_000;
      const ratio = Math.min(devicePixelRatio || 1, 1, Math.sqrt(budget / (width * height)));
      canvas!.width = Math.max(1, Math.round(width * ratio));
      canvas!.height = Math.max(1, Math.round(height * ratio));
      context?.setTransform(canvas!.width / width, 0, 0, canvas!.height / height, 0, 0);
    }

    function measure() {
      const nextWidth = root.clientWidth;
      const nextHeight = innerHeight;
      start = main!.getBoundingClientRect().top + scrollY;
      end = footer!.getBoundingClientRect().top + scrollY;
      still!.style.height = Math.max(0,end-start) + 'px';
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        mobile = width < 700;
        if (!staticMode() && context) resizeSurface();
      }
      if (staticMode()) showStill();
      refresh();
    }

    function refresh() { repaint = true; request(); }
    function scroll() { if (!staticMode()) request(); }
    function visibility() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        lastDraw = 0;
        refresh();
      }
    }

    const observer = new ResizeObserver(measure);
    const theme = new MutationObserver(refresh);
    const delay = window.setTimeout(() => {
      ready = true;
      refresh();
    }, 850);
    observer.observe(main);
    observer.observe(footer);
    theme.observe(root, { attributes: true, attributeFilter: ['data-velks-theme'] });
    measure();
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', measure);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', refresh);
    return () => {
      clearTimeout(delay);
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      removeEventListener('scroll', scroll);
      removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', refresh);
    };
  }, []);

  return <>
    <canvas ref={ref} className="lab-quantum" aria-hidden="true" data-offscreen="" />
    <div ref={fallback} className="lab-quantum-still" aria-hidden="true" hidden />
  </>;
}

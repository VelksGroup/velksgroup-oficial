type Point = { x: number; y: number };
const layers = 43;
const segments = 96;

export function mountSignatureField(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const compact = matchMedia('(max-width: 620px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: .58, y: .52, strength: 0 };
  let ambient = 0;
  let reaction = 0;
  let pulseTime = -Infinity;
  let visible = false;
  let frame = 0;
  let lastFrame = 0;
  let width = 1;
  let height = 1;
  let surfaceGlow: CanvasGradient;

  function field(u: number, depth: number, time: number): Point {
    const x = u * width;
    const sweep = Math.sin(u * 7.6 - depth * 4.6 - time * .34);
    const crest = Math.cos(u * 12.4 + depth * 3.8 + time * .22);
    const fold = Math.sin(u * 4.85 + depth * 7.2 - time * .17);
    const envelope = .59 + .4 * Math.sin(Math.PI * u);
    const rest = .3 + Math.pow(depth, 1.29) * .73;
    const relief = (sweep * .088 + crest * .049 + fold * .07) * envelope * (.65 + depth * .42);
    const distance = Math.hypot((u - pointer.x) * 1.2, rest + relief - pointer.y);
    const lens = reaction * Math.exp(-distance * distance * 35) * Math.cos(distance * 19 - time * 2.3);
    return { x, y: (rest + relief - lens * .062) * height };
  }

  function draw(time: number) {
    if (!context || !surfaceGlow) return;
    context.clearRect(0, 0, width, height);
    context.fillStyle = surfaceGlow;
    context.fillRect(0, 0, width, height);

    const paths: Point[][] = [];
    for (let layer = 0; layer <= layers; layer++) {
      const depth = layer / layers;
      const points: Point[] = [];
      for (let segment = 0; segment <= segments; segment++) {
        points.push(field(segment / segments, depth, time));
      }
      paths.push(points);
    }

    for (let layer = 1; layer <= layers; layer++) {
      const back = paths[layer - 1];
      const front = paths[layer];
      const depth = layer / layers;
      const highlight = (Math.sin(depth * 24 - time * .56) + 1) * .5;
      const gold = Math.max(0, 1 - Math.abs(depth - .45) * 1.45);

      if (layer % 3 === 0) {
        context.beginPath();
        back.forEach(({ x, y }, index) => index === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
        for (let index = front.length - 1; index >= 0; index--) {
          context.lineTo(front[index].x, front[index].y);
        }
        context.closePath();
        context.fillStyle = `rgba(100,54,151,${.018 + highlight * .041})`;
        context.fill();
      }

      const stroke = context.createLinearGradient(0, 0, width, 0);
      stroke.addColorStop(0, 'rgba(99,58,164,.025)');
      stroke.addColorStop(.19, `rgba(161,111,232,${.13 + (1 - gold) * .16})`);
      stroke.addColorStop(.46, `rgba(146,91,203,${.21 + highlight * .23})`);
      stroke.addColorStop(.69, `rgba(232,170,106,${.18 + highlight * .23 + gold * .1})`);
      stroke.addColorStop(.89, `rgba(200,134,124,${.13 + highlight * .12})`);
      stroke.addColorStop(1, 'rgba(123,70,160,.03)');
      context.lineWidth = layer % 7 === 0 ? 1.3 : .65;
      context.strokeStyle = stroke;
      context.beginPath();
      front.forEach(({ x, y }, index) => index === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
      context.stroke();

      if (layer % 4 === 0) {
        for (let index = (layer * 7) % 11 + 9; index < segments - 7; index += 8) {
          const { x, y } = front[index];
          context.fillStyle = `rgba(255,213,160,${.12 + gold * highlight * .42})`;
          context.fillRect(x - .4, y - .4, layer % 8 === 0 ? 1.45 : .8, .85);
        }
      }
    }
  }

  function resize() {
    if (!context) return;
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(devicePixelRatio || 1, compact.matches ? 1.35 : 1.55);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    surfaceGlow = context.createRadialGradient(width * .7, height * .55, 0, width * .67, height * .56, width * .55);
    surfaceGlow.addColorStop(0, '#ad674138');
    surfaceGlow.addColorStop(.46, '#62396222');
    surfaceGlow.addColorStop(1, '#160c2300');
    draw(reduced.matches ? 0 : ambient);
  }

  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden || reduced.matches) return;
    const elapsed = now - lastFrame;
    if (elapsed >= (compact.matches ? 30 : 23)) {
      lastFrame = now;
      ambient += Math.min(85, elapsed) / 1000;
      const age = now - pulseTime;
      const target = age < 1150 ? Math.sin(age / 1150 * Math.PI) : pointer.strength;
      reaction += (target - reaction) * (1 - Math.exp(-elapsed / 210));
      draw(ambient);
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    stage.toggleAttribute('data-moving', visible && !document.hidden && !reduced.matches);
    if (reduced.matches) {
      reaction = 0;
      draw(0);
    } else if (visible && !document.hidden) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function track(event: PointerEvent) {
    const bounds = stage.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left) / bounds.width;
    pointer.y = (event.clientY - bounds.top) / bounds.height;
  }

  function hover(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    track(event);
    pointer.strength = .58;
  }

  function leave() { pointer.strength = 0; }

  function touch(event: PointerEvent) {
    if (event.pointerType === 'mouse') return;
    track(event);
    pulseTime = performance.now();
  }

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  viewport.observe(stage);
  size.observe(canvas);
  resize();
  stage.addEventListener('pointermove', hover, { passive: true });
  stage.addEventListener('pointerleave', leave);
  stage.addEventListener('pointerdown', touch, { passive: true });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);

  return () => {
    cancelAnimationFrame(frame);
    viewport.disconnect();
    size.disconnect();
    stage.removeEventListener('pointermove', hover);
    stage.removeEventListener('pointerleave', leave);
    stage.removeEventListener('pointerdown', touch);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
  };
}

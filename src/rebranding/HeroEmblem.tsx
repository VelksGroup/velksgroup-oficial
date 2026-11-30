import { useEffect, useRef } from 'react';
import {
  AmbientLight, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh,
  MeshPhysicalMaterial, OctahedronGeometry, PerspectiveCamera, PMREMGenerator,
  Scene, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { emblemContours, emblemOrigin, emblemStones } from './emblem';

const contourMarkup = '<svg xmlns="http://www.w3.org/2000/svg">' +
  emblemContours.map(outline => '<path d="' + outline + '"/>').join('') + '</svg>';

export default function HeroEmblem() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    const hero = stage?.closest('section');
    if (!canvas || !stage || !hero) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let disposeScene = () => {};

    function syncMotion() {
      disposeScene();
      disposeScene = () => {};
      if (reducedMotion.matches) return;

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      } catch {
        return;
      }

      const scene = new Scene();
      const camera = new PerspectiveCamera(37, 1, .1, 25);
      const sculpture = new Group();
      const emblem = new Group();
      const unit = .00275;
      emblem.scale.set(unit, -unit, unit);
      emblem.position.set(-emblemOrigin.x * unit, emblemOrigin.y * unit, -.028);
      sculpture.add(emblem);
      scene.add(sculpture, new AmbientLight(0xbba2dd, .9));

      const reflectionRoom = new RoomEnvironment();
      const generator = new PMREMGenerator(renderer);
      const reflection = generator.fromScene(reflectionRoom, .06);
      scene.environment = reflection.texture;
      scene.environmentIntensity = .54;
      reflectionRoom.dispose();
      generator.dispose();

      const violet = new DirectionalLight(0x8350ff, 3.35);
      violet.position.set(-3, 0, 1.6);
      const gold = new DirectionalLight(0xffcc82, 4.35);
      gold.position.set(2, 2.5, 2);
      const edge = new DirectionalLight(0xce9aff, 2.3);
      edge.position.set(-2, -1, 2);
      scene.add(violet, gold, edge);

      const face = new MeshPhysicalMaterial({
        color: 0x291937, metalness: .65, roughness: .26, clearcoat: .64, clearcoatRoughness: .22,
        emissive: 0x150b24, emissiveIntensity: .25,
      });
      const bevel = new MeshPhysicalMaterial({
        color: 0xd2a151, metalness: .65, roughness: .24, clearcoat: .48,
        emissive: 0x24142f, emissiveIntensity: .27,
      });
      const facets = new MeshPhysicalMaterial({
        color: 0xcaa278, metalness: .48, roughness: .2, flatShading: true,
      });

      const outlines = new SVGLoader().parse(contourMarkup).paths.flatMap(path => SVGLoader.createShapes(path));
      const bodies = outlines.map(shape => {
        const geometry = new ExtrudeGeometry(shape, {
          depth: 31, bevelThickness: 10, bevelSize: 4.4, bevelSegments: 3, curveSegments: 14, steps: 1,
        });
        emblem.add(new Mesh(geometry, [face, bevel]));
        return geometry;
      });
      const stoneGeometry = new OctahedronGeometry(1);
      for (const { x, y, w, h, turn } of emblemStones) {
        const stone = new Mesh(stoneGeometry, facets);
        stone.position.set(x, y, 12);
        stone.scale.set(w, h, Math.min(w * .52, 19));
        stone.rotation.z = MathUtils.degToRad(turn);
        emblem.add(stone);
      }

      let frame = 0;
      let visible = true;
      let lost = false;
      let compact = false;
      let scrollTarget = 0;
      let scrollProgress = 0;
      let lastTime = 0;
      let idleTime = 0;
      let lastPresence = -1;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

      function measureScroll() {
        const { top, height } = hero!.getBoundingClientRect();
        scrollTarget = MathUtils.clamp(-top / Math.max(height * .7, 1), 0, 1);
      }

      function resize() {
        const { clientWidth: width, clientHeight: height } = stage!;
        if (!width || !height) return;
        compact = width < 540;
        camera.aspect = width / height;
        camera.position.z = compact ? 7.08 : 6.48;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        measureScroll();
      }

      function render(time: number) {
        frame = 0;
        const delta = lastTime ? Math.min((time - lastTime) / 1000, .045) : 0;
        lastTime = time;
        idleTime += delta;
        scrollProgress = MathUtils.damp(scrollProgress, scrollTarget, 5, delta);
        sculpture.position.set(scrollProgress * (compact ? .63 : 1.16), -.05 + scrollProgress * .11, 0);
        sculpture.rotation.set(
          -.115 + Math.sin(idleTime * .78) * .06,
          -.31 + Math.cos(idleTime * .67) * .11 + scrollProgress * .52,
          -.028 + Math.sin(idleTime * .48) * .024 - scrollProgress * .12,
        );
        sculpture.scale.setScalar(1 - scrollProgress * .125);
        const presence = 1 - scrollProgress * .27;
        if (Math.abs(presence - lastPresence) > .002) {
          canvas!.style.setProperty('--lab-emblem-presence', presence.toFixed(3));
          lastPresence = presence;
        }

        renderer.render(scene, camera);
        if (!canvas!.hasAttribute('data-ready')) canvas!.dataset.ready = '';
        update();
      }

      function update() {
        if (!visible || document.hidden || lost) {
          cancelAnimationFrame(frame);
          frame = 0;
          lastTime = 0;
        } else if (!frame) {
          frame = requestAnimationFrame(render);
        }
      }

      function contextLost() {
        lost = true;
        delete canvas!.dataset.ready;
        update();
      }

      const sizeObserver = new ResizeObserver(resize);
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      });
      sizeObserver.observe(stage);
      visibilityObserver.observe(stage);
      window.addEventListener('scroll', measureScroll, { passive: true });
      canvas.addEventListener('webglcontextlost', contextLost);
      document.addEventListener('visibilitychange', update);
      resize();
      scrollProgress = scrollTarget;
      update();

      disposeScene = () => {
        cancelAnimationFrame(frame);
        sizeObserver.disconnect();
        visibilityObserver.disconnect();
        window.removeEventListener('scroll', measureScroll);
        canvas.removeEventListener('webglcontextlost', contextLost);
        document.removeEventListener('visibilitychange', update);
        bodies.forEach(geometry => geometry.dispose());
        stoneGeometry.dispose();
        face.dispose();
        bevel.dispose();
        facets.dispose();
        reflection.dispose();
        renderer.dispose();
        delete canvas.dataset.ready;
        canvas.style.removeProperty('--lab-emblem-presence');
      };
    }

    syncMotion();
    reducedMotion.addEventListener('change', syncMotion);
    return () => {
      reducedMotion.removeEventListener('change', syncMotion);
      disposeScene();
    };
  }, []);

  return <canvas ref={canvasRef} />;
}

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import * as Three from 'three';
import { createTastingDish } from './tastingDish';

export type DishLabels = { view:string; left:string; right:string; pause:string; resume:string };

export default function MenuDishViewer({ labels }: { labels: DishLabels }) {
  const target=useRef<HTMLCanvasElement>(null);
  const wrap=useRef<HTMLDivElement>(null);
  const paint=useRef<(change:number)=>void>(()=>{});
  const automatic=useRef(true);
  const pointer=useRef<{id:number; x:number} | null>(null);
  const [available,setAvailable]=useState(false);
  const [paused,setPaused]=useState(false);
  const [motionAllowed,setMotionAllowed]=useState(false);

  useEffect(()=>{
    const canvas=target.current;
    const box=wrap.current;
    if(!canvas || !box) return;
    const options = {alpha:true,antialias:true,powerPreference:'low-power'} as const;
    let renderer:Three.WebGLRenderer;
    try {
      const context=canvas.getContext('webgl2',options);
      if (!context) return;
      renderer=new Three.WebGLRenderer({canvas,context,...options});
    } catch { return; }
    const scene=new Three.Scene();
    const dish=createTastingDish();
    scene.add(dish);
    const camera=new Three.PerspectiveCamera(34,1,.1,30);
    camera.position.set(2.75,3.25,4.15);
    camera.lookAt(0,-.16,0);
    scene.add(new Three.HemisphereLight('#fff2dc','#79645c',1.65));
    const area=new Three.DirectionalLight('#fff1dc',2.45);
    area.position.set(1.5,5,3);
    area.castShadow=true;
    area.shadow.mapSize.set(512,512);
    Object.assign(area.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:9});
    area.shadow.normalBias=.016;
    scene.add(area);
    const rim=new Three.DirectionalLight('#b6acdf',1.05);
    rim.position.set(-3,2,-2.5);
    scene.add(rim);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=Three.PCFShadowMap;
    renderer.toneMapping=Three.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.04;

    const reduced=matchMedia('(prefers-reduced-motion:reduce)');
    let angle=.28;
    let visible=false;
    let lost=false;
    let frame=0;
    let last=0;
    let sized=false;

    function draw() {
      if (lost || !sized) return;
      dish.rotation.y=angle;
      renderer.render(scene,camera);
      canvas!.dataset.angle=String(Math.round(Three.MathUtils.radToDeg(angle)));
    }
    const canAnimate=()=>visible && !lost && !document.hidden && !reduced.matches && automatic.current && !pointer.current;
    function loop(now:number) {
      frame=0;
      if(!canAnimate()) return;
      if (!last) last=now;
      if(now-last>=33) {
        angle=(angle + (Math.min(95,now-last)/1000)*.33) % (Math.PI*2);
        last=now;
        draw();
      }
      requestNext();
    }
    function requestNext() {
      if (canAnimate() && !frame) frame=requestAnimationFrame(loop);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame=0;
      last=0;
      requestNext();
    }
    paint.current=change=>{
      if (change) {
        angle+=Three.MathUtils.degToRad(change);
        draw();
      }
      sync();
    };
    function measure() {
      const width=box!.clientWidth,height=box!.clientHeight;
      if(!width || !height || lost) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio,width<420 ? 1.35 : 1.6));
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      sized=true;
      draw();
    }
    const resize=new ResizeObserver(measure);
    resize.observe(box);
    function observeMotion() { setMotionAllowed(!reduced.matches); sync(); }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>.05;
      sync();
    },{threshold:[0,.06]});
    observer.observe(box);
    function contextLost(event:Event) {
      event.preventDefault();
      lost=true;
      setAvailable(false);
      sync();
    }
    function contextRestored() { lost=false; measure(); setAvailable(true); sync(); }
    canvas.addEventListener('webglcontextlost',contextLost);
    canvas.addEventListener('webglcontextrestored',contextRestored);
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',observeMotion);
    observeMotion();
    measure();
    setAvailable(true);
    return ()=>{
      lost=true;
      sync();
      reduced.removeEventListener('change',observeMotion);
      document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('webglcontextlost',contextLost);
      canvas.removeEventListener('webglcontextrestored',contextRestored);
      resize.disconnect();
      observer.disconnect();
      const materials=new Set<Three.Material>();
      const geometries=new Set<Three.BufferGeometry>();
      scene.traverse(node=>{
        if(!(node instanceof Three.Mesh)) return;
        geometries.add(node.geometry);
        for(const material of [node.material].flat()) materials.add(material);
      });
      for(const geometry of geometries) geometry.dispose();
      const maps=new Set<Three.Texture>();
      for(const material of materials) {
        if(material instanceof Three.MeshStandardMaterial && material.map) maps.add(material.map);
        material.dispose();
      }
      for(const map of maps) map.dispose();
      area.shadow.dispose();
      renderer.dispose();
      paint.current=()=>{};
    };
  },[]);

  function toggle() {
    automatic.current=paused;
    setPaused(!paused);
    paint.current(0);
  }

  return <div ref={wrap} className="menu-viewer" data-model={available ? 'active' : 'static'}>
    <canvas ref={target} aria-hidden="true" onPointerDown={event=>{
      if(!available || !event.isPrimary) return;
      pointer.current={id:event.pointerId,x:event.clientX};
      event.currentTarget.setPointerCapture(event.pointerId);
      paint.current(0);
    }} onPointerMove={event=>{
      const drag=pointer.current;
      if(drag?.id!==event.pointerId) return;
      const dx=event.clientX-drag.x;
      drag.x=event.clientX;
      paint.current(dx*1.15);
    }} onLostPointerCapture={()=>{
      pointer.current=null;
      paint.current(0);
    }}/>
    {available && <div className="menu-model-controls" role="group" aria-label={labels.view}>
      <button type="button" aria-label={labels.left} onClick={()=>paint.current(-28)}><ArrowLeft size={16}/></button>
      {motionAllowed && <button type="button" aria-label={paused ? labels.resume : labels.pause} aria-pressed={paused} onClick={toggle}>
        {paused ? <Play size={16}/> : <Pause size={16}/>}
      </button>}
      <button type="button" aria-label={labels.right} onClick={()=>paint.current(28)}><ArrowRight size={16}/></button>
    </div>}
  </div>;
}

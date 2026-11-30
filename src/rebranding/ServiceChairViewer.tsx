import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Three from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { FamilyCopy } from './serviceFamilyCopy';

export default function ServiceChairViewer({ active, labels, fallback }: {
  active:boolean; labels:FamilyCopy['viewer']; fallback:ReactNode;
}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const render=useRef<(angle:number, zoom:number, finish:string)=>void>(()=>{});
  const drag=useRef<{ id:number; start:number; angle:number } | null>(null);
  const [available,setAvailable]=useState(false);
  const [angle,setAngle]=useState(27);
  const [zoom,setZoom]=useState(100);
  const [finish,setFinish]=useState('oak');

  useEffect(()=>{
    if (!canvas.current) return;
    const target=canvas.current;
    let renderer:Three.WebGLRenderer;
    try { renderer=new Three.WebGLRenderer({canvas:target,alpha:true,antialias:true}); }
    catch { return; }
    renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));
    const scene=new Three.Scene();
    const camera=new Three.PerspectiveCamera(33,1,.1,50);
    camera.position.set(3.1,2.15,4.2);
    camera.lookAt(0,.85,0);
    scene.add(new Three.HemisphereLight('#fbecff','#775247',2.4));
    const key=new Three.DirectionalLight('#ffd4ad',3.2);
    key.position.set(3,5,4); scene.add(key);
    const rim=new Three.DirectionalLight('#b6a1ff',2.2);
    rim.position.set(-3,3,-4); scene.add(rim);
    const pivot=new Three.Group();
    scene.add(pivot);
    const wood=new Three.MeshStandardMaterial({color:'#806043',roughness:.48});
    const linen=new Three.MeshStandardMaterial({color:'#e2d3b8',roughness:.86});
    const plinth=new Three.MeshStandardMaterial({color:'#252332',roughness:.67,metalness:.23});
    function piece(w:number,h:number,d:number,x:number,y:number,z:number, material:Three.Material, rounding=.05) {
      const mesh=new Three.Mesh(new RoundedBoxGeometry(w,h,d,3,rounding),material);
      mesh.position.set(x,y,z); pivot.add(mesh); return mesh;
    }
    for (const side of [-1,1]) {
      for(const front of [-1,1]){
        const leg=piece(.11,.55,.11,side*.59,.29,front*.48,wood); leg.rotation.z=-side*.17; leg.rotation.x=front*.12;
      }
      piece(.12,.14,1.1,side*.55,.62,0,wood);
      const support=piece(.1,.68,.12,side*.59,.93,-.45,wood);
      support.rotation.x=-.20;
      piece(.14,.12,1.05,side*.62,1.02,.02,wood);
    }
    piece(1.05,.2,1.03,0,.72,.03,linen,.09);
    const back=piece(1.1,.75,.22,0,1.21,-.40,linen,.09);
    back.rotation.x=-.20;
    const base=new Three.Mesh(new Three.CylinderGeometry(1.22,1.29,.10,64),plinth);
    base.position.y=-.04; scene.add(base);
    let current:[number,number,string]=[27,100,'oak'];
    const paint=(nextAngle:number,nextZoom:number,nextFinish:string)=>{
      current=[nextAngle,nextZoom,nextFinish];
      pivot.rotation.y=Three.MathUtils.degToRad(nextAngle);
      camera.zoom=nextZoom/100;
      wood.color.set(nextFinish==='oak' ? '#806043' : '#44271f');
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    };
    render.current=paint;
    const resize=new ResizeObserver(()=>{
      const width=target.clientWidth, height=target.clientHeight;
      if(!width || !height) return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      paint(...current);
    });
    resize.observe(target);
    const lost=(event:Event)=>{event.preventDefault();setAvailable(false);};
    target.addEventListener('webglcontextlost',lost);
    setAvailable(true);
    return ()=>{
      resize.disconnect();
      target.removeEventListener('webglcontextlost',lost);
      scene.traverse(node=>{if(node instanceof Three.Mesh) node.geometry.dispose();});
      wood.dispose(); linen.dispose(); plinth.dispose();
      renderer.dispose();
      render.current=()=>{};
    };
  },[]);

  useEffect(()=>{if(active) render.current(angle,zoom,finish);},[active,angle,zoom,finish]);

  return <div className="family-chair" data-model={available?'active':'static'}>
    {!available && <div className="family-chair-fallback">{fallback}</div>}
    <canvas ref={canvas} aria-hidden="true" className="family-chair-canvas" style={{visibility:available?'visible':'hidden'}}
      onPointerDown={event=>{
        if(!available || !active) return;
        drag.current={id:event.pointerId,start:event.clientX,angle};
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event=>{
        if(drag.current?.id===event.pointerId)
          setAngle(((drag.current.angle+(event.clientX-drag.current.start)*1.2)%360+360)%360);
      }}
      onLostPointerCapture={()=>{drag.current=null;}} />
    {available && <div className="family-chair-controls">
      <label>{labels.rotate}<input type="range" min="0" max="360" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>
      <label>{labels.zoom}<input type="range" min="75" max="125" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
      <label>{labels.finish}<select value={finish} onChange={e=>setFinish(e.target.value)}><option value="oak">{labels.oak}</option><option value="walnut">{labels.walnut}</option></select></label>
    </div>}
    <span className="lab-sr-only">{labels.modelNote}</span>
  </div>;
}

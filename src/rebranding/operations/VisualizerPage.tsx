import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import { OperationPage, OperationPhoto, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { visualizerCopy } from './visualizerCopy';

const labels = {
  'pt-PT':['Divisor da comparação','Espaço original com paredes por acabar e chão em betão.','Visualizações de referência.'],
  en:['Comparison divider','Original room with unfinished walls and a concrete floor.','Reference visualisations.'],
  fr:['Séparateur de comparaison','Pièce d’origine avec des murs bruts et un sol en béton.','Visuels de référence.'],
  es:['Divisor de la comparación','Espacio original con paredes sin rematar y suelo de hormigón.','Visualizaciones de referencia.'],
} as const;

function RoomDemo({ locale, stage }:DemoProps) {
  const [position,setPosition]=useState<number|null>(null);
  const [label, original, reference]=labels[locale];
  const ui=operationUI[locale];
  const gesture=useRef<{ id:number; x:number; y:number }|null>(null);
  const control=useRef<HTMLInputElement>(null);
  useEffect(()=>{if(!gesture.current)setPosition(null);},[stage]);

  function reveal(event:PointerEvent<HTMLDivElement>) {
    const box=event.currentTarget.getBoundingClientRect();
    const amount=(event.clientX-box.left)/box.width;
    setPosition(Math.round(Math.max(0,Math.min(1,amount))*100));
  }

  return <figure className="operation-reveal">
    <div className="reveal-stage" style={position===null?undefined:{'--manual-reveal':position+'%'} as CSSProperties}
      onPointerDown={event=>{
        if(!event.isPrimary || event.button!==0) return;
        gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY};
        event.currentTarget.setPointerCapture(event.pointerId);
        if(event.pointerType==='mouse'){control.current?.focus({preventScroll:true});reveal(event);}
      }}
      onPointerMove={event=>{
        const start=gesture.current;
        if(start?.id!==event.pointerId) return;
        if(event.pointerType==='mouse' || Math.abs(event.clientX-start.x)>Math.abs(event.clientY-start.y)+5) reveal(event);
      }}
      onPointerUp={event=>{
        if(gesture.current?.id!==event.pointerId) return;
        gesture.current=null;
        reveal(event);
      }}
      onPointerCancel={()=>{gesture.current=null;}} onDragStart={event=>event.preventDefault()}>
      <OperationPhoto name="visualizer" alt={original}/>
      <OperationPhoto name="renovated" alt={visualizerCopy[locale].alt} className="reveal-after"/>
      <div className="reveal-divider" aria-hidden="true"><ChevronsLeftRight size={21}/></div>
      <input ref={control} type="range" min="0" max="100" value={position??stage*100} aria-label={label}
        onChange={event=>setPosition(event.target.valueAsNumber)}/>
    </div>
    <figcaption><span>{ui.after}</span><span>{reference}</span><span>{ui.before}</span></figcaption>
  </figure>;
}

export default function VisualizerPage(props:OperationProps) {
  return <OperationPage {...props} id="visualizer" language={visualizerCopy} Demo={RoomDemo}/>;
}

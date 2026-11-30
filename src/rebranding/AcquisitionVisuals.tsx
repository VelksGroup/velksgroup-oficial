import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowDownRight, ArrowRight, Brush, CalendarDays, ChartNoAxesCombined, Compass, Contact,
  FileText, Globe2, Image, Layers3, MessagesSquare, Palette, Radio, Search, Send, Target, Type, Users, Wallet,
} from 'lucide-react';
import { type AcquisitionEditorial, type AcquisitionService } from './acquisitionCopy';
import { useServiceReel } from './useServiceReel';
import { BrandEmblem } from './BrandEmblem';

const layouts = {
  paid: {
    icons:[Target, Wallet, Image, Radio, Globe2, Users, Contact],
    coordinates:[[72,55],[220,55],[368,55],[516,55],[460,150],[292,150],[124,150]],
    joins:['M72 55H220','M220 55H368','M368 55H516','M516 55Q580 105 460 150','M460 150H292','M292 150H124'],
    loop:'M124 151C-24 208 38 241 290 234S578 177 516 55',
  },
  social: {
    icons:[Compass, MessagesSquare, CalendarDays, Image, Users, ChartNoAxesCombined],
    coordinates:[[94,54],[295,99],[496,54],[496,212],[295,256],[94,212]],
    joins:['M94 54C174 54 212 99 295 99','M295 99C370 99 422 54 496 54','M496 54C576 54 576 212 496 212','M496 212C419 212 369 256 295 256','M295 256C212 256 174 212 94 212'],
    loop:'M94 212C22 212 22 54 94 54',
  },
  brand: {
    icons:[Compass, Brush, Palette, Layers3, FileText],
    coordinates:[[295,47],[475,118],[408,249],[182,249],[115,118]],
    joins:['M295 47L475 118','M475 118L408 249','M408 249H182','M182 249L115 118'],
    loop:'M115 118L295 47',
  },
} as const;

export function AcquisitionArt({ name, hero = false, alt = '', className = '' }: {
  name: AcquisitionService | 'creative' | 'editorial'; hero?: boolean; alt?: string; className?: string;
}) {
  const path = '/rebranding/acquisition/' + name;
  return <img className={'acquisition-art ' + className} src={path + '-1080.webp'}
    srcSet={path + '-540.webp 540w, ' + path + '-1080.webp 1080w'}
    sizes={hero ? '(max-width: 799px) 90vw, 620px' : '(max-width: 720px) 84vw, 515px'}
    width={1080} height={720} alt={alt} decoding="async" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />;
}

function CampaignScene({ channels }: { channels: AcquisitionEditorial['channels'] }) {
  const icons = [Search, Radio, Send];
  return <div className="acquisition-campaign" aria-hidden="true">
    <svg className="acquisition-campaign-lines" viewBox="0 0 520 255" preserveAspectRatio="none" fill="none">
      <g className="acquisition-scatter">
        <path d="M24 39L170 84M11 152L155 144M338 127L491 40M342 167L479 224M168 179L112 238"/>
        <circle cx="24" cy="39" r="4"/><circle cx="11" cy="152" r="4"/><circle cx="491" cy="40" r="4"/><circle cx="479" cy="224" r="4"/><circle cx="112" cy="238" r="4"/>
      </g>
      <g className="acquisition-focus">
        <path d="M220 114Q273 43 331 44M220 128Q276 128 331 128M220 141Q273 212 331 212" pathLength="100"/>
      </g>
    </svg>
    <AcquisitionArt name="creative" className="acquisition-ad-frame"/>
    {channels.map((name, index) => {
      const Icon = icons[index];
      return <div key={name} className="acquisition-placement" style={{ '--order':index } as CSSProperties}>
        <Icon size={17}/><span>{name}</span>
      </div>;
    })}
  </div>;
}

function EditorialScene({ channels }: { channels: AcquisitionEditorial['channels'] }) {
  return <div className="acquisition-editorial" aria-hidden="true">
    <AcquisitionArt name="editorial" className="acquisition-editorial-image" />
    {channels.map((name,index)=><div key={name} className="acquisition-editorial-piece" data-order={index}>
      <span>{name}</span>
      {index===1 && <div className="acquisition-palette"><i/><i/><i/><i/></div>}
    </div>)}
  </div>;
}

function IdentityScene({ channels }: { channels: AcquisitionEditorial['channels'] }) {
  const marks = [<span className="acquisition-palette"><i/><i/><i/><i/></span>, <Type size={34}/>,
    <svg viewBox="0 0 46 46" width="42" height="42" fill="none"><path d="M7 35C7 21 21 7 35 7M11 7c14 0 28 14 28 28" stroke="currentColor" strokeWidth="2"/></svg>];
  return <div className="acquisition-identity" aria-hidden="true">
    <AcquisitionArt name="brand" />
    {channels.map((channel,index)=><div key={channel} className="acquisition-identity-swatch" data-order={index}>
      {marks[index]}<span>{channel}</span>
    </div>)}
  </div>;
}

export function AcquisitionComparison({ service, copy, label }: { service:AcquisitionService; copy:AcquisitionEditorial; label:string }) {
  const { track,panel,stage,choose } = useServiceReel(2);
  const scene = { paid:CampaignScene, social:EditorialScene, brand:IdentityScene }[service];
  const Scene = scene;
  return <div id="family-comparison" className="service-reel family-compare acquisition-comparison" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="acquisition-compare-title">{copy.compare}</h2>
      <div className="family-explainer">
        <div className="acquisition-scene"><Scene channels={copy.channels}/></div>
        <div className="family-compare-copy" role="group" aria-label={label}>
          {copy.scenes.map(([title,description],index)=><div key={index}>
            <button type="button" aria-pressed={stage===index} onClick={()=>choose(index)}>
              {index===0 ? <Compass size={17} aria-hidden="true"/> : <Target size={17} aria-hidden="true"/>}{title}
            </button>
            <p>{description}</p>
          </div>)}
        </div>
      </div>
    </div>
  </div>;
}

type FlowLayout = {
  icons: readonly import('lucide-react').LucideIcon[];
  coordinates: readonly (readonly [number, number])[];
  joins: readonly string[];
  loop: string;
};

const compactIdentity = {
  coordinates: [[150,42],[229,126],[222,282],[78,282],[71,126]],
  joins: ['M150 42Q211 52 229 126','M229 126Q262 203 222 282','M222 282H78','M78 282Q38 203 71 126','M71 126Q84 53 150 42'],
} as const;

function IdentityConnections() {
  return <svg className="acquisition-mobile-orbit" viewBox="0 0 300 330" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <g className="acquisition-spokes">
      <ellipse cx="150" cy="174" rx="56" ry="46"/>
      {compactIdentity.coordinates.map(([x,y])=><path key={x+'-'+y} d={'M150 174L'+x+' '+y}/>)}
    </g>
    {compactIdentity.joins.map((path,index)=><g key={path} style={{ '--step':index } as CSSProperties}>
      <path d={path} className="acquisition-wire-base" />
      <path d={path} pathLength="100" className="acquisition-wire-pulse" />
    </g>)}
  </svg>;
}

export function AcquisitionFlow({ service, copy }: { service:AcquisitionService; copy:AcquisitionEditorial }) {
  return <ServiceFlowDiagram layout={layouts[service]} copy={copy} presentation={service==='paid' ? undefined : service} />;
}

export function ServiceFlowDiagram({ layout, copy, presentation }: {
  layout:FlowLayout; copy:Pick<AcquisitionEditorial, 'flowHeading'|'flow'> & {loop?:readonly string[]};
  presentation?:'brand'|'social'|'custom'|'menus';
}) {
  const diagram=useRef<HTMLDivElement>(null);
  const [selected,setSelected]=useState(0);
  const {icons,coordinates,joins,loop}=layout;
  useEffect(()=>{
    const element=diagram.current;
    if(!element || !('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(([entry])=>element.toggleAttribute('data-running',entry.isIntersecting),{threshold:.18});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  return <section className="family-flow acquisition-flow" data-flow-presentation={presentation} aria-labelledby="acquisition-flow-heading">
    <h2 id="acquisition-flow-heading">{copy.flowHeading}</h2>
    <div ref={diagram} className="acquisition-diagram">
      <svg className="acquisition-wire" viewBox={presentation==='brand' || presentation==='social' ? '0 0 590 310' : '0 0 590 245'} preserveAspectRatio="none" fill="none" aria-hidden="true">
        {presentation==='brand' && <g className="acquisition-spokes">
          <ellipse cx="295" cy="157" rx="117" ry="69" />
          {coordinates.map(([x,y])=><path key={x+'-'+y} d={'M295 157L'+x+' '+y}/>)}
        </g>}
        {joins.map((path,index)=><g key={path} style={{ '--step':index } as CSSProperties} data-related={index===selected || index===selected-1}>
          <path d={path} className="acquisition-wire-base"/>
          <path d={path} pathLength="100" className="acquisition-wire-pulse"/>
        </g>)}
        <path d={loop} className="acquisition-wire-loop" />
        <path d={loop} pathLength="100" className="acquisition-wire-pulse acquisition-loop-pulse" />
      </svg>
      {presentation==='brand' && <>
        <IdentityConnections />
        <div className="acquisition-orbit-mark" aria-hidden="true"><BrandEmblem /></div>
      </>}
      <ol className="acquisition-nodes" aria-labelledby="acquisition-flow-heading">
        {copy.flow.map(([title],index)=>{
          const Icon=icons[index];
          const [x,y]=coordinates[index];
          const [mobileX,mobileY] = compactIdentity.coordinates[index] ?? [0,0];
          return <li key={title} style={{
            '--left':x/5.9+'%', '--top':y/(presentation==='brand' || presentation==='social' ? 3.1 : 2.45)+'%',
            '--mobile-x':mobileX/3+'%', '--mobile-y':mobileY/3.3+'%', '--step':index,
          } as CSSProperties}>
            <button type="button" aria-pressed={selected===index} aria-controls={'acquisition-detail-'+index} onClick={()=>setSelected(index)}>
              <Icon size={21} aria-hidden="true"/><span>{title}</span>
            </button>
            {presentation!=='brand' && index<joins.length && <span className="acquisition-mobile-wire" aria-hidden="true" />}
          </li>;
        })}
      </ol>
    </div>
    {copy.loop && <ol className="acquisition-cycle" aria-label={copy.loop.join(' · ')}>
      {copy.loop.map((item,index)=><li key={item}>
        {index>0 && <ArrowRight size={13} aria-hidden="true"/>}{item}
      </li>)}
    </ol>}
    <div className="acquisition-flow-detail" aria-live="polite">
      {copy.flow.map(([title,description],index)=><p key={index} id={'acquisition-detail-'+index} hidden={selected!==index}>
        <strong>{title}</strong> {description}
      </p>)}
    </div>
  </section>;
}

export function AcquisitionModes({ copy, title, label, service, onCommit }: {
  copy:AcquisitionEditorial; title:string; label:string; service:AcquisitionService; onCommit:(index:number)=>void;
}) {
  const { track,panel,stage,choose }=useServiceReel(3, service==='brand' ? .24 : undefined);
  const icons=service==='brand' ? [Palette, Layers3, FileText] : service==='social' ? [Image, CalendarDays, MessagesSquare] : [Target, Radio, ChartNoAxesCombined];
  return <div className="service-reel service-mode-reel family-modes acquisition-modes" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="acquisition-modes-title">{title}</h2>
      <fieldset className="website-mode-selector">
        <legend className="lab-sr-only">{label}</legend>
        {copy.modes.map(([mode],index)=><label key={index}>
          <input type="radio" name="family-mode" value={index} checked={stage===index}
            onClick={()=>{choose(index);onCommit(index);}}
            onChange={event=>{if(event.target.checked){choose(index);onCommit(index);}}}/>
          <span>{mode}</span>
        </label>)}
      </fieldset>
      <div className="acquisition-mode-layout">
        <div className="acquisition-mode-visual" aria-hidden="true">
          {icons.map((Icon,index)=><span key={index} data-chosen={index===stage}><Icon size={26}/></span>)}
        </div>
        <div className="website-mode-copy" aria-live="polite">
          {copy.modes.map(([mode,description],index)=><div key={index} hidden={stage!==index}>
            <h3>{mode}</h3><p>{description}</p>
          </div>)}
        </div>
      </div>
      {copy.investment && <div className="acquisition-investment">
        <div><Wallet size={18} aria-hidden="true"/><strong>{copy.investment[0]}</strong><span aria-hidden="true">+</span><strong>{copy.investment[1]}</strong><ArrowDownRight size={18} aria-hidden="true"/></div>
        <p>{copy.investment[2]}</p>
      </div>}
    </div>
  </div>;
}

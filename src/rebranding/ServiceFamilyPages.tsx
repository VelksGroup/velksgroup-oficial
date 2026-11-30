import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Box, Camera, Check, Clock, Compass, CreditCard, Globe2, Layers3, MapPin, Monitor, Package, Radio, Radar, Search, ShoppingBag, Truck, Zap } from 'lucide-react';
import { CommercialFlexibility, RelatedServices, ServiceConversion, ServiceExperienceLayout, ServiceHero } from './ServiceExperience';
import { serviceFamilyCopy, type FamilyCopy } from './serviceFamilyCopy';
import { type FamilyService } from './serviceFamilyMeta';
import { useServiceReel } from './useServiceReel';
import type { Locale } from './international';
import type { OpenProject } from './projectBrief';
import { ProfileMicroConversion } from './CommercialMicroConversions';
import './serviceFamily.css';

const ChairViewer = lazy(() => import('./ServiceChairViewer'));
type Props = { locale:Locale; openProject:OpenProject; release:boolean };
type Art = 'shop' | 'store' | 'form' | 'local';

const configurations = {
  ecommerce: {
    art:'shop',
    benefits:[Clock, Globe2, ShoppingBag],
    flow:[Search, Monitor, ShoppingBag, CreditCard, Package, Truck],
    recommendations:[{ id:'brand',icon:Layers3 },{ id:'profile',icon:MapPin },{ id:'paid',icon:Zap },{ id:'stock',icon:Package }],
  },
  web3d: {
    art:'form',
    benefits:[Compass, Layers3, Box],
    flow:[Box, Layers3, Monitor, Compass, Radio],
    recommendations:[{ id:'web',icon:Monitor },{ id:'ecommerce',icon:ShoppingBag },{ id:'brand',icon:Layers3 },{ id:'visualizer',icon:Box }],
  },
  profile: {
    art:'local',
    benefits:[MapPin, Clock, Radar],
    flow:[Search, Monitor, MapPin, Clock, Radio],
    recommendations:[{ id:'web',icon:Monitor },{ id:'ecommerce',icon:ShoppingBag },{ id:'paid',icon:Zap },{ id:'social',icon:Radio }],
  },
} as const;

function Artwork({ name, hero = false, alt = '' }: { name: Art; hero?: boolean; alt?:string }) {
  const path = '/rebranding/service-family/' + name;
  return <img className="family-art" src={path + '-1040.webp'}
    srcSet={path + '-520.webp 520w, ' + path + '-1040.webp 1040w'}
    sizes={hero ? '(max-width: 799px) 90vw, 610px' : '(max-width: 650px) 85vw, 570px'}
    width={1536} height={1024} alt={alt} decoding="async" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} />;
}

function DiscoveryScene({ facets, finished }: { facets: string[]; finished: boolean }) {
  return <div className="family-local-scene" aria-hidden="true">
    <svg viewBox="0 0 420 230" fill="none">
      <path className="family-street" d="M-20 88c77 2 119 22 190 5s134-24 272-48M61-16c9 98 33 199 49 275M286-19c-17 91 2 185 80 269M-13 181c88-29 167-32 252-13s151 15 218 9"/>
      <path className="family-guide" d="M39 165c87-28 145-25 206-2s72 18 81-8 7-48-24-73" />
    </svg>
    <MapPin className="family-local-pin" size={48} />
    <div className="family-local-data">
      {facets.map((facet,index)=><span key={facet}><Check size={15}/>{facet}<i style={{ inlineSize: (90-index*12) + '%' }} /></span>)}
    </div>
    <div className="family-local-search"><Search size={26} />{finished && <Check size={20} />}</div>
  </div>;
}

function Comparison({ service, copy }: { service:FamilyService; copy:FamilyCopy }) {
  const { track,panel,stage,choose } = useServiceReel(2);
  const [viewer, setViewer] = useState(false);
  useEffect(()=>{if(service==='web3d' && stage===1) setViewer(true);},[service,stage]);
  const photo = <Artwork name="form" alt={copy.comparison[0][1]} />;
  return <div id="family-comparison" className="service-reel family-compare" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="family-compare-title">{copy.compareTitle}</h2>
      <div className="family-explainer">
        <div className="family-scenes">
          {service === 'ecommerce' && <>
            <div className="family-scene family-before"><Artwork name="store" /></div>
            <div className="family-scene family-after"><Artwork name="shop" /></div>
          </>}
          {service === 'profile' && <DiscoveryScene facets={copy.facets} finished={stage===1} />}
          {service === 'web3d' && <>
            <div className="family-scene family-before" aria-hidden={stage===1}>{photo}</div>
            <div className="family-scene family-after family-viewer-scene" aria-hidden={stage===0} inert={stage===0}>
              {viewer ? <Suspense fallback={photo}>
                <ChairViewer active={stage===1} labels={copy.viewer} fallback={photo} />
              </Suspense> : photo}
            </div>
          </>}
        </div>
        <div className="family-compare-copy" role="group" aria-label={copy.compareLabel}>
          {copy.comparison.map(([title,description],index)=><div key={index}>
            <button type="button" aria-pressed={stage===index} onClick={() => {
              if (index===1 && service==='web3d') setViewer(true);
              choose(index);
            }}>{index===0 ? <Camera size={17} aria-hidden="true"/> : <Compass size={17} aria-hidden="true"/>}{title}</button>
            <p>{description}</p>
          </div>)}
          {service === 'web3d' && stage===1 && !viewer && <button className="family-open-model" type="button" onClick={()=>setViewer(true)}>
            <Box size={16} aria-hidden="true"/>{copy.comparison[1][0]}
          </button>}
        </div>
      </div>
    </div>
  </div>;
}

function FamilyFlow({ service, copy }: { service:FamilyService; copy:FamilyCopy }) {
  const icons = configurations[service].flow;
  const flow = useRef<HTMLOListElement>(null);
  const [active,setActive] = useState(0);
  useEffect(() => {
    const el=flow.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry])=>el.toggleAttribute('data-running',entry.isIntersecting),{ threshold:.25 });
    observer.observe(el);
    return ()=>observer.disconnect();
  },[]);
  return <section className="family-flow" aria-labelledby="family-flow-title">
    <h2 id="family-flow-title">{copy.flowTitle}</h2>
    <ol ref={flow} className="family-flow-links">
      {copy.flow.map(([title],index)=>{
        const Icon=icons[index];
        return <li key={index} style={{ '--node': index } as CSSProperties}>
          <button type="button" aria-pressed={active===index} aria-controls={'family-flow-'+index} onClick={()=>setActive(index)}>
            <Icon size={25} aria-hidden="true" /><span>{title}</span>
          </button>
          {index<copy.flow.length-1 && <span className="family-flow-connector" aria-hidden="true"><ArrowRight size={15}/></span>}
        </li>;
      })}
    </ol>
    <div className="family-flow-description" aria-live="polite">
      {copy.flow.map(([title,description],index)=><p key={index} id={'family-flow-'+index} hidden={active!==index}><strong>{title}</strong> {description}</p>)}
    </div>
  </section>;
}

function Architecture({ service, stage, facets }: { service:FamilyService; stage:number; facets:string[] }) {
  const icons = configurations[service].flow;
  return <div className="family-architecture" data-architecture={stage} aria-hidden="true">
    <span className="family-architecture-line" />
    {facets.map((facet,index)=>{
      const Icon=icons[index];
      return <div className="family-architecture-piece" data-enabled={index<=stage+1} key={index}>
        <Icon size={21}/><span>{facet}</span>
      </div>;
    })}
  </div>;
}

function Modalities({ service, copy, onChoose }: { service:FamilyService; copy:FamilyCopy; onChoose:(index:number)=>void }) {
  const { track,panel,stage,choose } = useServiceReel(3);
  return <div className="service-reel service-mode-reel family-modes" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="family-modes-title">{copy.modesTitle}</h2>
      <p className="service-lead">{copy.modesIntro}</p>
      <fieldset className="website-mode-selector">
        <legend className="lab-sr-only">{copy.format}</legend>
        {copy.modes.map(({ label },index)=><label key={index}>
          <input type="radio" name="family-mode" value={index} checked={stage===index}
            onClick={()=>{choose(index); onChoose(index);}} onChange={e=>{if(e.target.checked){choose(index);onChoose(index);}}} />
          <span>{label}</span>
        </label>)}
      </fieldset>
      <div className="family-mode-layout">
        <Architecture service={service} stage={stage} facets={copy.facets}/>
        <div className="website-mode-copy" aria-live="polite">
          {copy.modes.map(({ details:[title,description] },index)=><div key={index} hidden={stage!==index}><h3>{title}</h3><p>{description}</p></div>)}
        </div>
      </div>
    </div>
  </div>;
}

function FamilyPage({ service, locale, openProject, release }: Props & { service:FamilyService }) {
  const [intention,setIntention]=useState<number | null>(null);
  const copy=serviceFamilyCopy(locale,service);
  const visual=configurations[service];
  const maintenance = service==='profile' ? undefined : service;
  return <ServiceExperienceLayout>
    <div className="service-family" data-service={service}>
      <ServiceHero title={copy.h1} intro={copy.intro} label={copy.explore} href="#family-comparison">
        <figure className="family-hero-art">
          <Artwork name={visual.art} hero alt={copy.comparison[1][0]} />
          <ul>{copy.benefits.map((benefit,index)=>{
            const Icon=visual.benefits[index];
            return <li key={index}><Icon size={16} aria-hidden="true"/>{benefit}</li>;
          })}</ul>
        </figure>
      </ServiceHero>
      <section className="service-shell family-understanding" aria-labelledby="family-compare-title">
        <Comparison service={service} copy={copy}/>
        <FamilyFlow service={service} copy={copy}/>
      </section>
      <section className="service-shell family-commercial" aria-labelledby="family-modes-title">
        <Modalities service={service} copy={copy} onChoose={setIntention}/>
        <CommercialFlexibility locale={locale} conditions={service==='profile' ? 'MANAGED_SOLUTION' : undefined} maintenance={maintenance} />
        {copy.conditions && <p className="family-terms-note">{copy.conditions}</p>}
        {service==='profile' && <ProfileMicroConversion locale={locale}/> }
      </section>
      <div className="service-outro">
        <ServiceConversion title={copy.convertTitle} intro={copy.convertIntro} configure={copy.configure}
          contact={copy.contact} message={copy.whatsapp} openProject={openProject} option={service}
          context={intention===null ? undefined : { option:service, detail:language=>{
            const translated=serviceFamilyCopy(language,service);
            return translated.format + ': ' + translated.modes[intention].label;
          } }} />
        <RelatedServices locale={locale} release={release} title={copy.related} recommendations={visual.recommendations}/>
      </div>
    </div>
  </ServiceExperienceLayout>;
}
export const EcommercePage = (props:Props) => <FamilyPage {...props} service="ecommerce"/>;
export const Web3DPage = (props:Props) => <FamilyPage {...props} service="web3d"/>;
export const ProfilePage = (props:Props) => <FamilyPage {...props} service="profile"/>;

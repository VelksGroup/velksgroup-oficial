import { useState, type ComponentType } from 'react';
import {
  Activity, ArrowDownUp, Box, CalendarDays, Check, ClipboardCheck, Compass, FileText, GitBranch,
  Globe2, Headphones, Image, Layers3, ListChecks, MessageSquare, Package, Palette, Phone,
  ScanLine, Send, Settings2, ShoppingBag, Sparkles, Users, Utensils, Zap, type LucideIcon,
} from 'lucide-react';
import { CommercialFlexibility, RelatedServices, ServiceConversion, ServiceExperienceLayout, ServiceHero } from '../ServiceExperience';
import { ServiceFlowDiagram } from '../AcquisitionVisuals';
import { ApplicationContract, applicationContractMessage, supportsContractSelection, type ContractModel } from '../ApplicationContract';
import { applicationContractCopy } from '../applicationContractCopy';
import { menuInformation } from '../refinementCopy';
import { useServiceReel } from '../useServiceReel';
import type { OpenProject } from '../projectBrief';
import type { Locale } from '../international';
import type { ServiceId } from '../showroomContent';
import { operationUI, photoDirectory, type DemoProps, type OperationLanguage, type OperationPhoto } from './operationsCore';
import type { OperationId } from './operationsMeta';
import '../serviceFamily.css';
import '../acquisition.css';
import './operations.css';

export type OperationProps = { locale:Locale; openProject:OpenProject; release:boolean };
type Point = readonly [number, number];
type Design = {
  icons: readonly LucideIcon[];
  points: readonly Point[];
  joins: readonly string[];
  loop: string;
  recommendations: readonly { id:ServiceId; icon:LucideIcon }[];
  benefits: readonly [LucideIcon, LucideIcon, LucideIcon];
};

const designs: Record<OperationId, Design> = {
  receptionist:{
    icons:[Phone,Headphones,MessageSquare,ClipboardCheck,Send,Users],
    points:[[72,55],[220,55],[368,55],[518,55],[464,151],[294,151]],
    joins:['M72 55H220','M220 55H368','M368 55H518','M518 55Q567 105 464 151','M464 151H294'],
    loop:'M294 151Q190 202 76 156L35 109Q21 73 72 55',
    recommendations:[{id:'web',icon:Globe2},{id:'paid',icon:Zap},{id:'management',icon:ListChecks},{id:'orion',icon:Sparkles}],
    benefits:[Phone,ClipboardCheck,Users],
  },
  stock:{
    icons:[Box,FileText,ArrowDownUp,Package,Activity,ShoppingBag],
    points:[[72,103],[219,103],[366,103],[514,103],[417,195],[200,195]],
    joins:['M72 103H219','M219 103H366','M366 103H514','M514 103Q563 173 417 195','M417 195H200'],
    loop:'M200 195Q90 207 72 103',
    recommendations:[{id:'ecommerce',icon:ShoppingBag},{id:'management',icon:ListChecks},{id:'custom',icon:GitBranch},{id:'receptionist',icon:Phone}],
    benefits:[Package,ArrowDownUp,Activity],
  },
  management:{
    icons:[FileText,Layers3,ListChecks,Activity,Compass],
    points:[[72,150],[220,60],[368,150],[518,60],[518,190]],
    joins:['M72 150Q137 60 220 60','M220 60Q297 60 368 150','M368 150Q452 70 518 60','M518 60V190'],
    loop:'M518 190Q305 243 72 150',
    recommendations:[{id:'stock',icon:Package},{id:'receptionist',icon:Phone},{id:'custom',icon:GitBranch},{id:'orion',icon:Sparkles}],
    benefits:[Layers3,ListChecks,Users],
  },
  visualizer:{
    icons:[Image,Palette,Sparkles,ScanLine,Users,Compass],
    points:[[72,72],[219,72],[366,72],[514,72],[423,178],[205,178]],
    joins:['M72 72H219','M219 72H366','M366 72H514','M514 72Q562 142 423 178','M423 178H205'],
    loop:'M205 178Q130 192 72 72',
    recommendations:[{id:'web3d',icon:Box},{id:'web',icon:Globe2},{id:'ecommerce',icon:ShoppingBag},{id:'custom',icon:GitBranch}],
    benefits:[ScanLine,Image,Compass],
  },
  custom:{
    icons:[MessageSquare,Compass,GitBranch,Settings2,ClipboardCheck,Activity],
    points:[[73,55],[218,55],[365,55],[513,55],[513,163],[288,163]],
    joins:['M73 55H218','M218 55H365','M365 55H513','M513 55V163','M513 163H288'],
    loop:'M288 163C170 220 67 185 73 55',
    recommendations:[{id:'management',icon:ListChecks},{id:'stock',icon:Package},{id:'receptionist',icon:Phone},{id:'web3d',icon:Box}],
    benefits:[Settings2,Zap,Layers3],
  },
  menus:{
    icons:[ScanLine,ListChecks,Image,Check,MessageSquare],
    points:[[74,125],[221,60],[366,60],[513,125],[295,195]],
    joins:['M74 125Q126 61 221 60','M221 60H366','M366 60Q472 63 513 125','M513 125Q462 192 295 195'],
    loop:'M295 195Q160 194 74 125',
    recommendations:[{id:'brand',icon:Palette},{id:'web',icon:Globe2},{id:'profile',icon:Compass},{id:'social',icon:Utensils}],
    benefits:[ScanLine,Image,CalendarDays],
  },
};

export function OperationPhoto({ name, alt='', hero=false, className='' }: {
  name:OperationPhoto; alt?:string; hero?:boolean; className?:string;
}) {
  const p=photoDirectory+name;
  return <img className={'operation-photo '+className} src={p+'-1080.webp'}
    srcSet={p+'-540.webp 540w, '+p+'-1080.webp 1080w'}
    sizes={hero?'(max-width:799px) 90vw, 625px':'(max-width:740px) 90vw, 570px'}
    width={1080} height={720} alt={alt} loading={hero?'eager':'lazy'} fetchPriority={hero?'high':undefined} decoding="async" />;
}

export function OperationPage({ id, language, Demo, locale, openProject, release }: OperationProps & {
  id:OperationId; language:OperationLanguage; Demo:ComponentType<DemoProps>;
}) {
  const copy=language[locale];
  const ui=operationUI[locale];
  const design=designs[id];
  const comparison=useServiceReel(2);
  const modes=useServiceReel(3);
  const [confirmed,setConfirmed]=useState<number|null>(null);
  const [chosenContract,setChosenContract]=useState<ContractModel|null>(null);
  const contractService = supportsContractSelection(id) ? id : null;
  const contract = chosenContract ?? (id==='visualizer' ? 'subscription' : 'licence');
  const payment = contractService && contract==='licence' ? undefined : 'SAAS_SUBSCRIPTION';
  const setupNote = id==='stock' ? applicationContractCopy[locale].stockSetup
    : id==='menus' ? applicationContractCopy[locale].menusSetup : undefined;
  const functionalMode = (languageCode:Locale) => confirmed===null ? undefined
    : operationUI[languageCode].mode + ': ' + language[languageCode].modes[confirmed][0];
  const context = confirmed!==null || chosenContract ? {option:id, detail:(languageCode:Locale)=>{
    const commercial = chosenContract ? applicationContractCopy[languageCode][chosenContract].label : undefined;
    return [functionalMode(languageCode), commercial].filter(Boolean).join(' · ');
  }} : undefined;
  const message = contractService && chosenContract
    ? applicationContractMessage(contractService,locale,chosenContract,functionalMode(locale)) : copy.whatsapp;
  const selectMode=(index:number)=>{ modes.choose(index); setConfirmed(index); };

  return <ServiceExperienceLayout>
    <div className="service-family operation-page" data-service={id}>
      <ServiceHero title={copy.title} intro={copy.intro} label={ui.explore} href="#family-comparison">
        <figure className="family-hero-art">
          <OperationPhoto name={id==='visualizer'?'renovated':id} hero alt={copy.alt} />
          <ul>{copy.benefits.map((text,index)=>{
            const Icon=design.benefits[index];
            return <li key={text}><Icon size={16} aria-hidden="true"/>{text}</li>;
          })}</ul>
        </figure>
      </ServiceHero>
      <section className="service-shell family-understanding" aria-labelledby="operation-compare-title">
        <div ref={comparison.track} id="family-comparison" className="service-reel family-compare operation-compare acquisition-comparison" data-stage={comparison.stage}>
          <div ref={comparison.panel} className="service-reel-panel">
            <h2 id="operation-compare-title">{copy.compare}</h2>
            <div className="family-explainer">
              <Demo locale={locale} stage={comparison.stage} choose={comparison.choose}/>
              <div className="family-compare-copy" role="group" aria-label={ui.compare}>
                {copy.scenes.map(([title,text],index)=><div key={index}>
                  <button type="button" aria-pressed={comparison.stage===index} onClick={()=>comparison.choose(index)}>
                    {index===0?<Compass size={17} aria-hidden="true"/>:<Check size={17} aria-hidden="true"/>}{title}
                  </button>
                  <p>{text}</p>
                </div>)}
              </div>
            </div>
          </div>
        </div>
        <ServiceFlowDiagram layout={{ icons:design.icons, coordinates:design.points, joins:design.joins, loop:design.loop }}
          copy={{flowHeading:copy.flowHeading,flow:copy.flow}} presentation={id==='custom' || id==='menus' ? id : undefined}/>
      </section>
      <section className="service-shell family-commercial" aria-labelledby="operation-modes-title">
        <div ref={modes.track} className="service-reel service-mode-reel family-modes" data-stage={modes.stage}>
          <div ref={modes.panel} className="service-reel-panel">
            <h2 id="operation-modes-title">{ui.modes}</h2>
            <fieldset className="website-mode-selector">
              <legend className="lab-sr-only">{ui.mode}</legend>
              {copy.modes.map(([title],index)=><label key={index}>
                <input type="radio" name="family-mode" value={index} checked={modes.stage===index}
                  onClick={()=>selectMode(index)} onChange={event=>{if(event.target.checked)selectMode(index);}}/>
                <span>{title}</span>
              </label>)}
            </fieldset>
            <div className="acquisition-mode-layout">
              <div className="acquisition-mode-visual" aria-hidden="true">
                {design.benefits.map((Icon,index)=><span key={index} data-chosen={index===modes.stage}><Icon size={26}/></span>)}
              </div>
              <div className="website-mode-copy" aria-live="polite">
                {copy.modes.map(([name,text],index)=><div key={index} hidden={index!==modes.stage}><h3>{name}</h3><p>{text}</p></div>)}
              </div>
            </div>
          </div>
        </div>
        {contractService ? <div className="operation-contract-chapter">
          <ApplicationContract locale={locale} service={contractService} model={contract}
            onChange={setChosenContract} functionalMode={functionalMode(locale)}/>
          <CommercialFlexibility locale={locale} conditions={payment} setupNote={setupNote}/>
        </div> : <CommercialFlexibility locale={locale} conditions={payment} setupNote={setupNote}/>}
        <p className="family-terms-note">{copy.terms}{id==='menus' && ' ' + menuInformation[locale]}</p>
      </section>
      <div className="service-outro">
        <ServiceConversion title={ui.convert} intro={ui.intro} configure={ui.configure} contact={ui.contact} message={message}
          option={id} openProject={openProject} context={context}/>
        <RelatedServices locale={locale} release={release} title={ui.related} recommendations={design.recommendations} includeExternal/>
      </div>
    </div>
  </ServiceExperienceLayout>;
}

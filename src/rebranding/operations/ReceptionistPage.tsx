import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ClipboardCheck, FileCheck2, Headphones, Phone, RotateCcw, Send, UserRound } from 'lucide-react';
import { OperationPage, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { receptionistCopy } from './receptionistCopy';

const dialogue = {
  'pt-PT':['Chamada de exemplo','Simular atendimento','Cliente','Gostaria de pedir um orçamento.','Rececionista IA','Claro. Pode indicar-me o serviço de que necessita?','Um website para a minha empresa.','Pedido encaminhado à equipa','Orçamento para website'],
  en:['Sample call','Simulate reception','Caller','I’d like to request a quote.','AI Receptionist','Of course. What service are you looking for?','A website for my business.','Enquiry routed to the team','Website quote'],
  fr:['Exemple d’appel','Simuler l’accueil','Client','Je voudrais demander un devis.','Réceptionniste IA','Bien sûr. Pour quel service souhaitez-vous un devis ?','Un site web pour mon entreprise.','Demande transmise à l’équipe','Devis pour un site web'],
  es:['Ejemplo de llamada','Simular atención','Cliente','Quisiera pedir un presupuesto.','Recepcionista IA','Claro. ¿Qué servicio necesitas?','Una web para mi empresa.','Solicitud derivada al equipo','Presupuesto para una web'],
} as const;

const callUI = {
  'pt-PT': { incoming:'Chamada recebida', answering:'Atendimento em curso', transcript:'Transcrição do exemplo', service:'Serviço pretendido', handoff:'Encaminhamento', team:'Equipa comercial' },
  en: { incoming:'Incoming call', answering:'Call in progress', transcript:'Sample transcript', service:'Service requested', handoff:'Routing', team:'Sales team' },
  fr: { incoming:'Appel entrant', answering:'Appel en cours', transcript:'Transcription de l’exemple', service:'Prestation demandée', handoff:'Transmission', team:'Équipe commerciale' },
  es: { incoming:'Llamada entrante', answering:'Llamada en curso', transcript:'Transcripción del ejemplo', service:'Servicio solicitado', handoff:'Derivación', team:'Equipo comercial' },
} as const;

const waveform = [16,22,28,13,42,65,27,72,89,33,51,28,75,36,53,24,15,29,18];

function CallDemo({ locale, stage, choose }:DemoProps) {
  const [step,setStep]=useState(0);
  const demo=useRef<HTMLDivElement>(null);
  const [call,simulate,caller,request,ai,reply,answer,routed,summary]=dialogue[locale];
  const ui=operationUI[locale];
  const labels=callUI[locale];
  const ended=step===4;

  useEffect(()=>{
    const element=demo.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(([entry])=>element.toggleAttribute('data-visible',entry.isIntersecting));
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);

  const advance=()=>{
    setStep(ended ? 0 : step+1);
    choose(ended ? 0 : 1);
  };

  return <div ref={demo} className="operation-demo call-demo" data-step={step} data-active={stage===1}>
    <header><Phone size={19} aria-hidden="true"/><strong>{call}</strong><span>{ui.demo}</span></header>
    <div className="call-console">
      <div className="call-console-status">
        <span className="call-live-light" aria-hidden="true" />
        <span>{step===0 ? labels.incoming : ended ? routed : labels.answering}</span>
      </div>
      <div className="call-wave" aria-hidden="true">{waveform.map((height,index)=>
        <i key={index} style={{height:height+'%','--bar':index} as CSSProperties}/>
      )}</div>
      <ol className="call-route" aria-hidden="true">
        {[Phone,Headphones,ClipboardCheck,Send].map((Icon,index)=><li key={index} data-reached={step>index}>
          <Icon size={16} />
        </li>)}
      </ol>
    </div>
    <div className="call-dialogue" aria-live="polite" aria-atomic="false">
      {step===0 && <p>{receptionistCopy[locale].scenes[stage][0]}</p>}
      {!!step && <ol className="call-transcript" aria-label={labels.transcript}>
        <li><UserRound size={15} aria-hidden="true"/><p><strong>{caller}</strong>{request}</p></li>
        {step>=2 && <li><Headphones size={15} aria-hidden="true"/><p><strong>{ai}</strong>{reply}</p></li>}
        {step>=3 && <li><UserRound size={15} aria-hidden="true"/><p><strong>{caller}</strong>{answer}</p></li>}
      </ol>}
      {ended && <div className="call-handoff">
        <FileCheck2 size={22} aria-hidden="true"/>
        <div><strong>{routed}</strong><dl><dt>{labels.service}</dt><dd>{summary}</dd><dt>{labels.handoff}</dt><dd>{labels.team}</dd></dl></div>
      </div>}
    </div>
    <div className="operation-controls">
      <button type="button" data-demo-action={ended ? undefined : true} className={ended ? 'operation-reset' : undefined} onClick={advance}>
        {ended ? <RotateCcw size={15}/> : <ArrowRight size={15}/>} {ended ? ui.reset : step===0 ? simulate : ui.next}
      </button>
      {step>0 && !ended && <button type="button" className="operation-reset" onClick={event=>{
        const main=event.currentTarget.previousElementSibling;
        if (main instanceof HTMLButtonElement) main.focus({preventScroll:true});
        setStep(0);
        choose(0);
      }}><RotateCcw size={15}/>{ui.reset}</button>}
    </div>
  </div>;
}

export default function ReceptionistPage(props:OperationProps) {
  return <OperationPage {...props} id="receptionist" language={receptionistCopy} Demo={CallDemo} />;
}

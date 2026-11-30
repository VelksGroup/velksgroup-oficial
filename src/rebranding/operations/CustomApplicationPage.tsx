import { useState } from 'react';
import { ArrowRight, Check, FileStack, Inbox, RotateCcw, Workflow } from 'lucide-react';
import { OperationPage, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { customCopy } from './customCopy';

const labels = {
  'pt-PT':['Pedido de instalação','Recebido','Dados organizados','Pronto para rever','Organizar pedido','Atualizar estado','Local e material definidos'],
  en:['Installation request','Received','Details organised','Ready for review','Organise request','Update status','Location and material specified'],
  fr:['Demande d’installation','Reçue','Informations classées','Prête à être examinée','Organiser la demande','Mettre à jour le statut','Lieu et matériau définis'],
  es:['Solicitud de instalación','Recibida','Datos organizados','Lista para revisar','Organizar solicitud','Actualizar estado','Ubicación y material definidos'],
} as const;

function WorkflowDemo({ locale, stage, choose }:DemoProps) {
  const [step,setStep]=useState(0);
  const [title,received,sorted,ready,organise,update,details]=labels[locale];
  const ui=operationUI[locale];
  return <div className="operation-demo custom-demo" data-step={step} data-active={stage===1}>
    <header><Workflow size={20} aria-hidden="true"/><strong>{title}</strong><span>{ui.demo}</span></header>
    <ol className="custom-sequence">
      {[received,sorted,ready].map((label,index)=>{
        const Icon=[Inbox,FileStack,Check][index];
        return <li key={label} aria-current={step===index?'step':undefined} data-passed={index<=step}>
          {index>0 && <ArrowRight size={14} aria-hidden="true"/>}<span><Icon size={18} aria-hidden="true"/>{label}</span>
        </li>;
      })}
    </ol>
    <p className="custom-ticket" aria-live="polite"><strong>{[received,sorted,ready][step]}</strong>{step>0 && ' · '+details}</p>
    <div className="operation-controls">
      <button type="button" data-demo-action={step<2?true:undefined} className={step===2?'operation-reset':undefined}
        onClick={()=>{setStep(step===2?0:step+1);choose(step===2?0:1);}}>
        {step===2 && <RotateCcw size={15} aria-hidden="true"/>} {step===2?ui.reset:step===0?organise:update}
      </button>
    </div>
  </div>;
}

export default function CustomApplicationPage(props:OperationProps) {
  return <OperationPage {...props} id="custom" language={customCopy} Demo={WorkflowDemo}/>;
}

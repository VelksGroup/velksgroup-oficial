import { useState } from 'react';
import { CheckCircle2, Clipboard, FileText, GitMerge, ListTodo, RotateCcw } from 'lucide-react';
import { OperationPage, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { managementCopy } from './managementCopy';

const labels = {
  'pt-PT':['Pedido de materiais','Por tratar','Em análise','Concluído','Passar para análise','Concluir tarefa'],
  en:['Materials request','To do','In review','Done','Move to review','Complete task'],
  fr:['Demande de matériel','À traiter','En cours d’examen','Terminé','Mettre à l’étude','Terminer la tâche'],
  es:['Solicitud de materiales','Pendiente','En revisión','Completada','Pasar a revisión','Completar tarea'],
} as const;

function ManagementDemo({ locale, stage, choose }:DemoProps) {
  const [step,setStep]=useState(0);
  const [title,...status]=labels[locale];
  const ui=operationUI[locale];
  const icons=[ListTodo,Clipboard,CheckCircle2];
  return <div className="operation-demo management-demo" data-step={step} data-active={stage===1}>
    <header><GitMerge size={20}/><strong>{title}</strong><span>{ui.demo}</span></header>
    <ol className="management-board">
      {icons.map((Icon,index)=><li key={index} aria-current={step===index?'step':undefined} data-current={step===index}>
        <Icon size={24} aria-hidden="true" />{status[index]}
      </li>)}
    </ol>
    <p className="management-ticket" aria-live="polite"><FileText size={18} aria-hidden="true"/>{title} · <strong>{status[step]}</strong></p>
    <div className="operation-controls">
      <button type="button" data-demo-action={step<2?true:undefined} className={step===2?'operation-reset':undefined}
        onClick={()=>{setStep(step===2?0:step+1);choose(step===2?0:1);}}>
        {step===2 && <RotateCcw size={15}/>} {step===2?ui.reset:status[3+step]}
      </button>
    </div>
  </div>;
}

export default function ManagementPage(props:OperationProps) {
  return <OperationPage {...props} id="management" language={managementCopy} Demo={ManagementDemo} />;
}

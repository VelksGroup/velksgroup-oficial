import { useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Box, ClipboardList, RotateCcw } from 'lucide-react';
import { OperationPage, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { stockCopy } from './stockCopy';

const labels = {
  'pt-PT':['Inventário de exemplo','Caixa de arquivo','Unidades disponíveis','Registar entrada','Registar saída','Último movimento','Sem movimentos'],
  en:['Sample inventory','Archive box','Units available','Record stock in','Record stock out','Last movement','No movements'],
  fr:['Exemple d’inventaire','Boîte d’archives','Unités disponibles','Enregistrer une entrée','Enregistrer une sortie','Dernier mouvement','Aucun mouvement'],
  es:['Inventario de ejemplo','Caja de archivo','Unidades disponibles','Registrar entrada','Registrar salida','Último movimiento','Sin movimientos'],
} as const;

function StockDemo({ locale, stage, choose }:DemoProps) {
  const [qty,setQty]=useState(12);
  const [movement,setMovement]=useState(-1);
  const [title,product,units,incoming,outgoing,last,empty]=labels[locale];
  const ui=operationUI[locale];
  const move=(delta:1|-1)=>{setQty(value=>value+delta);setMovement(delta>0?3:4);choose(1);};
  return <div className="operation-demo stock-demo" data-active={stage===1}>
    <i className="stock-record stock-record-one" aria-hidden="true"/><i className="stock-record stock-record-two" aria-hidden="true"/>
    <header><ClipboardList size={20}/><strong>{title}</strong><span>{ui.demo}</span></header>
    <div className="stock-product">
      <Box size={33}/><span><strong>{product}</strong><small>{units}</small></span>
      <output aria-live="polite" aria-label={units}>{qty}</output>
    </div>
    <div className="operation-controls">
      <button type="button" data-demo-action onClick={()=>move(1)} disabled={qty>=99}><ArrowDownToLine size={15}/>{incoming}</button>
      <button type="button" onClick={()=>move(-1)} disabled={qty<=0}><ArrowUpFromLine size={15}/>{outgoing}</button>
      <button type="button" className="operation-reset operation-icon-reset" aria-label={ui.reset} onClick={()=>{setQty(12);setMovement(-1);choose(0);}}><RotateCcw size={15}/></button>
    </div>
    <p className="stock-movement" aria-live="polite">{last} · {movement===-1?empty:labels[locale][movement]}</p>
  </div>;
}

export default function StockPage(props:OperationProps) {
  return <OperationPage {...props} id="stock" language={stockCopy} Demo={StockDemo} />;
}

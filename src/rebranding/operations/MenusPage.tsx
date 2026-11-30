import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, Coffee, Croissant, Utensils } from 'lucide-react';
import { OperationPage, OperationPhoto, type OperationProps } from './OperationPage';
import { operationUI, type DemoProps } from './operationsCore';
import { menusCopy } from './menusCopy';

type MenuExample = { title:string; categories:string; food:readonly (readonly [string,string,string])[] };
const examples: Record<DemoProps['locale'], MenuExample> = {
  'pt-PT': { title:'Ementa de degustação', categories:'Categorias da ementa', food:[['Entradas','Pão tostado com tomate','Tomate assado, manjericão e azeite.'],['Sobremesas','Bolo de limão e amêndoa','Fatia com creme de limão e amêndoa laminada.'],['Bebidas','Café expresso','Café curto, servido em chávena de cerâmica.']] },
  en: { title:'Tasting menu', categories:'Menu categories', food:[['Starters','Toast with tomatoes','Roasted tomatoes, basil and olive oil.'],['Desserts','Lemon and almond cake','A slice with lemon cream and flaked almonds.'],['Drinks','Espresso','A short coffee served in a ceramic cup.']] },
  fr: { title:'Carte de dégustation', categories:'Catégories de la carte', food:[['Entrées','Tartine aux tomates','Tomates rôties, basilic et huile d’olive.'],['Desserts','Gâteau citron et amande','Une part, crème au citron et amandes effilées.'],['Boissons','Expresso','Café court servi dans une tasse en céramique.']] },
  es: { title:'Carta de degustación', categories:'Categorías de la carta', food:[['Entrantes','Tostada con tomate','Tomate asado, albahaca y aceite de oliva.'],['Postres','Tarta de limón y almendra','Porción con crema de limón y almendra laminada.'],['Bebidas','Café expreso','Café corto servido en taza de cerámica.']] },
} as const;

const MenuDishViewer=lazy(()=>import('./MenuDishViewer'));

const dishLabels = {
  'pt-PT': {view:'Rodar o prato em 3D',left:'Rodar para a esquerda',right:'Rodar para a direita',pause:'Pausar a rotação',resume:'Retomar a rotação'},
  en: {view:'Rotate the dish in 3D',left:'Rotate left',right:'Rotate right',pause:'Pause rotation',resume:'Resume rotation'},
  fr: {view:'Tourner le plat en 3D',left:'Tourner à gauche',right:'Tourner à droite',pause:'Mettre la rotation en pause',resume:'Reprendre la rotation'},
  es: {view:'Girar el plato en 3D',left:'Girar a la izquierda',right:'Girar a la derecha',pause:'Pausar la rotación',resume:'Reanudar la rotación'},
} as const;

function MenuDemo({ locale, stage, choose }:DemoProps) {
  const [item,setItem]=useState(0);
  const [loadModel,setLoadModel]=useState(false);
  const dish=useRef<HTMLDivElement>(null);
  const labels=dishLabels[locale];
  useEffect(()=>{
    const element=dish.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) return;
      setLoadModel(true);
      observer.disconnect();
    },{rootMargin:'90px'});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  const copy=examples[locale];
  const [,name,description]=copy.food[item];
  const ui=operationUI[locale];
  const icons=[Utensils,Croissant,Coffee];
  return <div className="operation-demo menu-demo" data-item={item} data-active={stage===1}>
    <header><BookOpen size={20} aria-hidden="true"/><strong>{copy.title}</strong><span>{ui.demo}</span></header>
    <div className="menu-categories" role="group" aria-label={copy.categories}>
      {copy.food.map(([label],index)=>{
        const Icon=icons[index];
        return <button type="button" key={label} aria-pressed={index===item} onClick={()=>{setItem(index);choose(1);}}>
          <Icon size={15} aria-hidden="true"/>{label}
        </button>;
      })}
    </div>
    <div ref={dish} className="menu-dish" data-three-dish={item===0 ? '' : undefined}>
      <div className="menu-dish-photo" style={{'--dish':item} as CSSProperties}>
        <OperationPhoto name="menufood"/>
        {item===0 && loadModel && <Suspense fallback={null}><MenuDishViewer labels={labels}/></Suspense>}
      </div>
      <div aria-live="polite"><h3>{name}</h3><p>{description}</p></div>
    </div>
  </div>;
}

export default function MenusPage(props:OperationProps) {
  return <OperationPage {...props} id="menus" language={menusCopy} Demo={MenuDemo}/>;
}

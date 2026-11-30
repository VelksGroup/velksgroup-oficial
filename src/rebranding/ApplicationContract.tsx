import { useEffect, useRef } from 'react';
import { Check, Fingerprint, RadioTower } from 'lucide-react';
import type { Locale } from './international';
import { getShowroom } from './showroomContent';
import { CommercialWhatsApp } from './CommercialMicroConversions';
import { applicationContractCopy } from './applicationContractCopy';
import { recurringPayment } from './refinementCopy';
import { serviceCommercialCopy } from './serviceCommercial';

const models = ['licence', 'subscription'] as const;
export type ContractModel = typeof models[number];
export type ContractService = 'stock' | 'management' | 'visualizer' | 'custom';

export function supportsContractSelection(service:string):service is ContractService {
  return service==='stock' || service==='management' || service==='visualizer' || service==='custom';
}

export function applicationContractMessage(service:ContractService, locale:Locale, model:ContractModel, functionalMode?:string) {
  const copy = applicationContractCopy[locale];
  const name = getShowroom(locale).services.find(item=>item.id===service)!.name;
  const message = copy[model].message.replace('{service}', name);
  const feasibility = service==='visualizer' && model==='licence' ? copy.visualizerMessage : undefined;
  return [message, feasibility, functionalMode].filter(Boolean).join('\n\n');
}

export function ApplicationContract({ locale, service, model, onChange, functionalMode }: {
  locale:Locale; service:ContractService; model:ContractModel;
  onChange:(model:ContractModel)=>void; functionalMode?:string;
}) {
  const copy = applicationContractCopy[locale];
  const chapter = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = chapter.current;
    if (!section || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-entered', entry.isIntersecting);
    }, { rootMargin:'-8% 0px -12%' });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  return <section ref={chapter} className="commercial-contract" aria-labelledby="application-contract-title" data-contract={model}>
    <h3 id="application-contract-title">{copy.heading}</h3>
    <fieldset className="contract-selector">
      <legend className="lab-sr-only">{copy.model}</legend>
      {models.map(option=>{
        const Icon = option==='licence' ? Fingerprint : RadioTower;
        return <label key={option} data-option={option}>
          <input type="radio" name="application-contract" value={option} checked={model===option}
            onClick={()=>onChange(option)} onChange={event=>{ if (event.target.checked) onChange(option); }}/>
          <span className="contract-option-visual" aria-hidden="true"><Icon /><i /></span>
          <span className="contract-option-label">{copy[option].label}</span>
          <span className="contract-option-state" aria-hidden="true"><Check size={13}/></span>
        </label>;
      })}
    </fieldset>
    <div className="commercial-contract-copy" aria-live="polite">
      {models.map(option=>{
        const plan = copy[option];
        const body = service==='custom' && option==='subscription' ? copy.custom : plan.body;
        return <div key={option} hidden={model!==option}>
          <h4>{plan.title}</h4>
          {service==='visualizer' && option==='licence' && <p>{copy.visualizer}</p>}
          <p>{body}</p>
          <ul>{plan.benefits.map(benefit=><li key={benefit}><Check size={15} aria-hidden="true"/>{benefit}</li>)}</ul>
          <p>{plan.note}</p>
        </div>;
      })}
    </div>
    <noscript>
      <p>{model==='licence'
        ? copy.subscription.label + ' · ' + recurringPayment[locale].setup.join(' — ') + ' · ' + recurringPayment[locale].recurring.join(' — ')
        : copy.licence.label + ' · ' + copy.visualizer + ' 50% ' + serviceCommercialCopy[locale].milestones.award + ' · 50% ' + serviceCommercialCopy[locale].milestones.delivery}
      </p>
    </noscript>
    <CommercialWhatsApp label={copy[model].cta} message={applicationContractMessage(service,locale,model,functionalMode)}/>
  </section>;
}

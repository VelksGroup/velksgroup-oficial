import { useState } from 'react';
import { Box, CircleDollarSign, Compass, Globe2, Layers3, MapPin, Monitor, Palette, Radio, ScanEye, ShoppingBag, Target, Users, Zap } from 'lucide-react';
import { CommercialFlexibility, RelatedServices, ServiceConversion, ServiceExperienceLayout, ServiceHero } from './ServiceExperience';
import { AcquisitionArt, AcquisitionComparison, AcquisitionFlow, AcquisitionModes } from './AcquisitionVisuals';
import { acquisitionCopy, acquisitionLanguage, type AcquisitionService } from './acquisitionCopy';
import type { Locale } from './international';
import type { OpenProject } from './projectBrief';
import { BrandMicroConversion, SocialMicroConversion } from './CommercialMicroConversions';
import './serviceFamily.css';
import './acquisition.css';

type Props = { locale:Locale; openProject:OpenProject; release:boolean };
const presentation = {
  paid: {
    benefits:[Target, CircleDollarSign, Users],
    recommendations:[{ id:'web',icon:Monitor },{ id:'ecommerce',icon:ShoppingBag },{ id:'social',icon:Radio },{ id:'profile',icon:MapPin }],
  },
  social: {
    benefits:[ScanEye, Layers3, Users],
    recommendations:[{ id:'brand',icon:Palette },{ id:'paid',icon:Zap },{ id:'web',icon:Globe2 },{ id:'ecommerce',icon:ShoppingBag }],
  },
  brand: {
    benefits:[ScanEye, Compass, Palette],
    recommendations:[{ id:'social',icon:Radio },{ id:'ecommerce',icon:ShoppingBag },{ id:'web3d',icon:Box },{ id:'web',icon:Monitor }],
  },
} as const;

function AcquisitionPage({ service, locale, openProject, release }: Props & { service:AcquisitionService }) {
  const [chosen,setChosen]=useState<number | null>(null);
  const copy=acquisitionCopy[locale][service];
  const ui=acquisitionLanguage[locale];
  const {benefits,recommendations}=presentation[service];
  return <ServiceExperienceLayout>
    <div className="service-family acquisition-service" data-service={service}>
      <ServiceHero title={copy.h1} intro={copy.intro} label={ui.explore} href="#family-comparison">
        <figure className="family-hero-art">
          <AcquisitionArt name={service} hero alt={copy.alt}/>
          <ul>{copy.benefits.map((benefit,index)=>{
            const Icon=benefits[index];
            return <li key={benefit}><Icon size={16} aria-hidden="true"/>{benefit}</li>;
          })}</ul>
        </figure>
      </ServiceHero>
      <section className="service-shell family-understanding" aria-labelledby="acquisition-compare-title">
        <AcquisitionComparison service={service} copy={copy} label={ui.comparison}/>
        <AcquisitionFlow service={service} copy={copy}/>
      </section>
      <section className="service-shell family-commercial" aria-labelledby="acquisition-modes-title">
        <AcquisitionModes service={service} copy={copy} title={ui.modes} label={ui.mode} onCommit={setChosen}/>
        <CommercialFlexibility locale={locale} conditions={service==='brand' ? undefined : 'MANAGED_SOLUTION'}/>
        {copy.terms && <p className="family-terms-note">{copy.terms}</p>}
        {service==='brand' && <BrandMicroConversion locale={locale}/>}
        {service==='social' && <SocialMicroConversion locale={locale}/>}
      </section>
      <div className="service-outro">
        <ServiceConversion title={ui.convert} intro={ui.intro} configure={ui.configure} contact={ui.contact}
          message={copy.whatsapp} option={service} openProject={openProject}
          context={chosen===null ? undefined : { option:service, detail:language=>
            acquisitionLanguage[language].mode + ': ' + acquisitionCopy[language][service].modes[chosen][0] }}/>
        <RelatedServices locale={locale} release={release} title={ui.related} recommendations={recommendations}/>
      </div>
    </div>
  </ServiceExperienceLayout>;
}

export const PaidPage = (props:Props) => <AcquisitionPage {...props} service="paid"/>;
export const SocialPage = (props:Props) => <AcquisitionPage {...props} service="social"/>;
export const BrandPage = (props:Props) => <AcquisitionPage {...props} service="brand"/>;

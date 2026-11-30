import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDown, ArrowDownRight } from 'lucide-react';
import { messages, type Locale } from './messages';
import { EmblemFallback } from './EmblemFallback';
import { ServiceShowroom } from './ServiceShowroom';
import { ProductShowroom } from './ProductShowroom';
import { Portfolio } from './Portfolio';
import { PhoenixCTA } from './PhoenixCTA';
import { projectCopy, type OpenProject } from './projectBrief';
import { QuantumField } from './QuantumField';
import { Atmosphere } from './Atmosphere';
import { CinematicFlow } from './CinematicFlow';
import { DesktopShowroomFit } from './DesktopShowroomFit';
import { VelksSignature } from './VelksSignature';
import { getShowroom } from './showroomContent';

const HeroEmblem = lazy(() => import('./HeroEmblem'));

export function HomePage({ locale, openProject, release }: { locale: Locale; openProject: OpenProject; release: boolean }) {
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const t = messages[locale];
  const showroom = getShowroom(locale);

  return <>
    <QuantumField />
    <Atmosphere />
    <CinematicFlow />
    <DesktopShowroomFit locale={locale} />
    <section className="lab-hero" aria-labelledby="lab-title">
      <div className="lab-stage" aria-hidden="true">
        <EmblemFallback />
        {interactive && <Suspense fallback={null}><HeroEmblem /></Suspense>}
      </div>
      <div className="lab-hero-copy">
        <h1 id="lab-title">{t.title[0]}{' '}<span>{t.title[1]}</span></h1>
        <p>{t.intro}</p>
        <div className="lab-actions">
          <button className="lab-primary" type="button" aria-haspopup="dialog" aria-controls="project-configurator"
            onClick={event => openProject([],event.currentTarget)}>{projectCopy[locale].open}<ArrowDownRight size={17} aria-hidden="true" /></button>
          <a className="lab-secondary" href="#solucoes">{t.explore}<ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
    <ServiceShowroom locale={locale} release={release} copy={showroom.copy} services={showroom.services} highlights={showroom.featured} openProject={openProject} />
    <ProductShowroom locale={locale} openProject={openProject} release={release} />
    <Portfolio locale={locale} />
    <PhoenixCTA locale={locale} openProject={openProject} />
  </>;
}

export { VelksSignature };

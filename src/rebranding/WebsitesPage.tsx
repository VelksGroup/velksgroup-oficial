import { useState } from 'react';
import { MapPin, MessagesSquare, Radio, Zap } from 'lucide-react';
import { CommercialFlexibility, RelatedServices, ServiceConversion, ServiceExperienceLayout, ServiceHero } from './ServiceExperience';
import { WebsiteComparison, WebsiteDevices, WebsiteFlow, WebsiteModalities } from './WebsiteVisuals';
import { websitesCopy, type WebsiteModality } from './websitesCopy';
import type { Locale } from './international';
import type { OpenProject } from './projectBrief';

const related = [
  { id:'profile', icon:MapPin }, { id:'paid', icon:Zap }, { id:'social', icon:Radio }, { id:'receptionist', icon:MessagesSquare },
] as const;

export function WebsitesPage({ locale, openProject, release }: { locale: Locale; openProject: OpenProject; release: boolean }) {
  const [intent, setIntent] = useState<WebsiteModality | null>(null);
  const copy = websitesCopy[locale];
  return <ServiceExperienceLayout>
    <ServiceHero title={copy.h1} intro={copy.intro} label={copy.explore} href="#website-comparison">
      <WebsiteDevices copy={copy} />
    </ServiceHero>
    <section className="service-shell website-understanding" aria-labelledby="website-comparison-title">
      <WebsiteComparison copy={copy} />
      <WebsiteFlow copy={copy} />
    </section>
    <section className="service-shell service-modalities" aria-labelledby="service-modalities-title">
      <WebsiteModalities copy={copy} onCommit={setIntent} />
      <CommercialFlexibility locale={locale} maintenance="web" />
    </section>
    <div className="service-outro">
      <ServiceConversion title={copy.convertTitle} intro={copy.convertIntro} configure={copy.configure}
        contact={copy.contact} message={copy.whatsapp} openProject={openProject} option="web"
        context={intent ? { option:'web', detail:language => {
          const translation = websitesCopy[language];
          return translation.modeLabel + ': ' + translation.modes[intent][0];
        }} : undefined} />
      <RelatedServices locale={locale} release={release} title={copy.related} recommendations={related} />
    </div>
  </ServiceExperienceLayout>;
}

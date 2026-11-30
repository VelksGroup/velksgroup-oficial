import { ArrowDown, ArrowUpRight, Check, ReceiptText, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Locale } from './international';
import { formatLocale, whatsappUrl } from './international';
import { QuantumField } from './QuantumField';
import { WhatsAppMark } from './WhatsAppMark';
import { previewWhatsApp, type OpenProject, type ProjectContext, type ProjectOption } from './projectBrief';
import { catalogueDestination } from './routes';
import { getShowroom, type ServiceId } from './showroomContent';
import { paymentConditions, serviceCommercialCopy } from './serviceCommercial';
import './phoenix.css';
import './serviceExperience.css';
import './commercialRefinement.css';
import { optionalMaintenance, recurringPayment, type MaintenanceService } from './refinementCopy';

export const commercialProjectId = 'service-conversion';

export function ServiceExperienceLayout({ children }: { children: ReactNode }) {
  return <article className="service-experience" aria-labelledby="service-title">
    <QuantumField />
    {children}
  </article>;
}

export function ServiceHero({ title, intro, label, href, children }: {
  title: string; intro: string; label: string; href: string; children: ReactNode;
}) {
  return <section className="service-shell service-hero">
    <div className="service-hero-copy">
      <h1 id="service-title">{title}</h1>
      <p className="service-lead">{intro}</p>
      <a className="service-scroll-link" href={href}>{label}<ArrowDown size={18} aria-hidden="true" /></a>
    </div>
    {children}
  </section>;
}

export function CommercialFlexibility({ locale, conditions, maintenance, setupNote }: {
  locale: Locale; conditions?: 'MANAGED_SOLUTION' | 'SAAS_SUBSCRIPTION'; maintenance?: MaintenanceService; setupNote?: string;
}) {
  const copy = serviceCommercialCopy[locale];
  return <div className="service-commercial">
    <div>
      <h3>{copy.heading}</h3>
      <p>{copy.body}</p>
      <p className="service-commercial-note"><Check size={18} aria-hidden="true" />{copy.note}</p>
    </div>
    <PaymentConditions locale={locale} conditions={conditions} setupNote={setupNote} />
    {maintenance && <p className="service-maintenance"><strong>{optionalMaintenance[locale].title}</strong> {optionalMaintenance[locale][maintenance]}</p>}
  </div>;
}

function PaymentConditions({ locale, conditions, setupNote }: {
  locale: Locale; conditions?: 'MANAGED_SOLUTION' | 'SAAS_SUBSCRIPTION'; setupNote?: string;
}) {
  const copy = serviceCommercialCopy[locale];
  const percent = new Intl.NumberFormat(formatLocale(locale), { style:'percent' });
  const recurring = recurringPayment[locale];
  return <div className="service-terms" data-payment={conditions ?? 'CUSTOM_PROJECT'}>
    {conditions!=='MANAGED_SOLUTION' && <p className="service-terms-heading"><strong>{copy.payment}</strong></p>}
    {!conditions &&
    <ol className="service-payment">
      {paymentConditions.CUSTOM_PROJECT.steps.map(({ kind, share }) => <li key={kind}>
        <strong>{percent.format(share / 100)}</strong><span>{copy.milestones[kind]}</span>
      </li>)}
    </ol>}
    {conditions==='SAAS_SUBSCRIPTION' && <>
      <ul className="service-payment service-payment-subscription">
        {paymentConditions.SAAS_SUBSCRIPTION.steps.map(({kind})=><li key={kind}>
          <strong>{recurring[kind][0]}</strong><span>{recurring[kind][1]}</span>
        </li>)}
      </ul>
      <p>{setupNote ?? recurring.note}</p>
    </>}
    <p>{copy.flexibility}</p>
    <p className="service-invoice"><ReceiptText size={20} aria-hidden="true" /><span><strong>{copy.billing}</strong>{copy.fiscal}</span></p>
  </div>;
}

export function ServiceConversion({ title, intro, configure, contact, message, option, context, openProject }: {
  title: string; intro: string; configure: string; contact: string; message: string;
  option: ProjectOption; context?: ProjectContext; openProject: OpenProject;
}) {
  const direct = whatsappUrl(previewWhatsApp, message);
  return <section id={commercialProjectId} className="service-shell service-conversion" aria-labelledby="service-conversion-title">
    <h2 id="service-conversion-title">{title}</h2>
    <p>{intro}</p>
    <div className="phoenix-actions">
      <button type="button" className="phoenix-primary" aria-haspopup="dialog" aria-controls="project-configurator"
        onClick={event => openProject([option], event.currentTarget, undefined, context)}>
        <SlidersHorizontal size={17} aria-hidden="true" />{configure}
      </button>
      {direct && <a className="phoenix-whatsapp" href={direct} target="_blank" rel="noopener noreferrer">
        <WhatsAppMark size={20} />{contact}<ArrowUpRight size={17} aria-hidden="true" />
      </a>}
    </div>
  </section>;
}

type Recommendation = { id: ServiceId; icon: LucideIcon };

export function RelatedServices({ locale, release, title, recommendations, includeExternal = false }: {
  locale: Locale; release: boolean; title: string; recommendations: readonly Recommendation[]; includeExternal?:boolean;
}) {
  const { services } = getShowroom(locale);
  const items = recommendations.flatMap(({ id, icon }) => {
    const service = services.find(item => item.id === id);
    const destination = catalogueDestination(id, locale, release);
    const external = includeExternal && destination?.kind === 'external';
    const href = external || destination?.kind === 'internal' ? destination?.href : undefined;
    return service && (href || !release) ? [{ id, icon, name:service.name, benefit:service.benefit, href, external }] : [];
  });
  if (!items.length) return null;
  return <section className="service-shell service-related" aria-labelledby="service-related-title">
    <h2 id="service-related-title">{title}</h2>
    <ul>{items.map(({ id, icon:Icon, href, external, name, benefit }) => {
      const Entry = href ? 'a' : 'div';
      return <li key={id}>
        <Entry className="service-recommendation" href={href} target={external?'_blank':undefined} rel={external?'noopener noreferrer':undefined}>
          <span className={'service-recommendation-mark service-recommendation-' + id} aria-hidden="true"><Icon size={24} /></span>
          <h3>{name}</h3><p>{benefit}</p>
          {href && <ArrowUpRight className="service-recommendation-arrow" size={18} aria-hidden="true" />}
        </Entry>
      </li>;
    })}</ul>
  </section>;
}

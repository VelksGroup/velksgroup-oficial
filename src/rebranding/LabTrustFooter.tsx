import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { LegalDialogBody } from '../components/LegalDialogBody';
import { SiteFooter } from '../components/SiteFooter';
import type { LegalDocumentType } from '../legalContent';
import { translations } from '../translations';
import originalStyles from '../index.css?inline';
import localStyles from './labTrustFooter.css?inline';
import { messages, type Locale } from './messages';
import { BrandEmblem } from './BrandEmblem';
import { whatsappUrl } from './projectBrief';
import { velksContacts } from '../velksContacts';
import { footerIdentity } from './footerIdentity';
import { footerContactCopy } from './footerContactCopy';
import { localizedPath, type PageId } from './routes';
import { faqMeta } from './faqMetadata';
import { aboutMeta } from './aboutMetadata';
import { velksProfiles } from './velksProfiles';
import { siteLegalDocument, siteZaaskCopy, zaaskPreferenceKey } from './siteLegalContent';

const desktopFooter = '(min-width: 64rem)';
const LegalProviderDetails = lazy(() => import('./LegalProviderDetails'));

function subscribeToDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopFooter);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

type FooterNavigation = {
  release: boolean;
  label: string;
  links: readonly { page: PageId; label: string }[];
};

const officeCopy = {
  'pt-PT': { main: 'Sede Principal', secondary: 'Sede Secundária' },
  en: { main: 'Main Headquarters', secondary: 'Secondary Office' },
  fr: { main: 'Siège principal', secondary: 'Bureau secondaire' },
  es: { main: 'Sede Principal', secondary: 'Sede Secundaria' },
} satisfies Record<Locale, { main: string; secondary: string }>;

const zaaskProfileAlt = {
  'pt-PT': 'Perfil da VELKS Group na Zaask',
  en: 'VELKS Group profile on Zaask',
  fr: 'Profil de VELKS Group sur Zaask',
  es: 'Perfil de VELKS Group en Zaask',
} satisfies Record<Locale, string>;

function OfficeDetails({ locale }: { locale: Locale }) {
  const { main, secondary } = officeCopy[locale];
  const { main: mainOffice, secondary: secondaryOffice } = velksContacts.offices;
  const phone = secondaryOffice.whatsapp;
  const href = whatsappUrl(phone.number, footerContactCopy[locale].franceMessage);
  return (
    <dl className="lab-footer-offices">
      <div>
        <dt><MapPin size={15} aria-hidden="true" />{main}</dt>
        <dd>
          <a className="lab-main-office-link" href={mainOffice.map} target="_blank" rel="noopener noreferrer">
            {mainOffice.address}<ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </dd>
      </div>
      <div>
        <dt><MapPin size={15} aria-hidden="true" />{secondary}</dt>
        <dd>
          <a href={secondaryOffice.map} target="_blank" rel="noopener noreferrer">
            {secondaryOffice.address}<ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </dd>
        <dd className="lab-secondary-office-contact">
          <a href={href ?? undefined} target="_blank" rel="noopener noreferrer" aria-label={'WhatsApp ' + phone.display}>
            <Phone size={14} aria-hidden="true" />
            <span>{phone.display}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </dd>
      </div>
    </dl>
  );
}

function CommercialContacts({ locale }: { locale: Locale }) {
  const copy = footerContactCopy[locale];
  const { representatives: { spain, portugal }, email } = velksContacts;
  const arrow = <ArrowUpRight size={13} aria-hidden="true" />;
  return <>
    <div className="lab-footer-commercial">
      <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">{copy.representatives}</h4>
      <div className="lab-footer-market">
        <span><MapPin className="lab-footer-market-pin" size={15} aria-hidden="true" />{spain.city}<svg width="31" height="10" viewBox="0 0 31 10" fill="none" aria-hidden="true">
          <path d="M1 5h28m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>{copy.spain}</span>
        <a href={whatsappUrl(spain.whatsapp.number, copy.spainMessage) ?? undefined} target="_blank" rel="noopener noreferrer"
          aria-label={'WhatsApp ' + spain.whatsapp.display}>
          <img src="/rebranding/contact-icons/whatsapp.svg" width="16" height="16" alt="" />
          {spain.whatsapp.display}{arrow}
        </a>
      </div>
      <div className="lab-footer-market">
        <span><MapPin className="lab-footer-market-pin" size={15} aria-hidden="true" />{copy.portugal}</span>
        <a href={'tel:' + portugal.telephone.number} aria-label={copy.call + ' ' + portugal.telephone.display}>
          <Phone size={14} aria-hidden="true" />{portugal.telephone.display}{arrow}
        </a>
      </div>
    </div>
    <div className="lab-footer-general-email">
      <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">{copy.email}</h4>
      <a href={'mailto:' + email}><img src="/rebranding/contact-icons/gmail.svg" width="16" height="16" alt="" />{email}{arrow}</a>
    </div>
  </>;
}

function CardMark() {
  return (
    <svg className="lab-footer-card-icon" width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="22" height="16" rx="3" fill="currentColor" fillOpacity=".15" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.8 6h20.4" stroke="currentColor" strokeWidth="1.4" />
      <rect x="5" y="10" width="4.5" height="3.5" rx="1" fill="currentColor" />
      <path d="M13 12h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function LabTrustFooter({ locale, light, release = false, privacyRequest = 0, navigation }: {
  locale: Locale; light: boolean; release?: boolean; privacyRequest?: number; navigation?: FooterNavigation;
}) {
  const desktop = useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(desktopFooter).matches, () => false);
  const navigationLinks = navigation?.links.flatMap(({ page, label }) => {
    const href = localizedPath(page, locale, navigation.release);
    return href ? [<a key={page} href={href}>{label}</a>] : [];
  });
  const language = locale === 'pt-PT' ? 'pt' : locale;
  const host = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const [documentType, setDocumentType] = useState<LegalDocumentType | null>(null);
  const [demoContact, setDemoContact] = useState(false);
  const [zaaskAllowed, setZaaskAllowed] = useState(false);
  const zaaskCopy = siteZaaskCopy(locale);

  useEffect(() => {
    try { setZaaskAllowed(localStorage.getItem(zaaskPreferenceKey) === 'allow'); } catch { /* Leave the badge disabled. */ }
  }, []);

  function updateZaaskPreference(allow: boolean) {
    setZaaskAllowed(allow);
    try {
      if (allow) localStorage.setItem(zaaskPreferenceKey, 'allow');
      else localStorage.removeItem(zaaskPreferenceKey);
    } catch { /* Apply the selection in this tab. */ }
  }

  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: 'open' }));
  }, []);

  useLayoutEffect(() => {
    if (documentType && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [documentType]);

  useEffect(() => {
    if (privacyRequest) setDocumentType('privacy');
  }, [privacyRequest]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function closeDocument() {
    dialog.current?.close();
    setDocumentType(null);
  }

  function showDemoContact() {
    setDemoContact(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDemoContact(false), 4500);
  }

  return (
    <div id="rodape" ref={host} data-footer-theme={light ? 'light' : 'dark'}>
      <a className="lab-footer-faq-link" slot="legal-knowledge" href={localizedPath('faq',locale,release)!}>
        {faqMeta[locale].title}<ArrowUpRight size={11} aria-hidden="true"/>
      </a>
      <a className="lab-footer-about-link" slot="legal-knowledge" href={localizedPath('about',locale,release)!}>
        {aboutMeta[locale].title}<ArrowUpRight size={11} aria-hidden="true"/>
      </a>
      {root && createPortal(
        <>
          <style>{originalStyles}</style>
          <style>{localStyles}</style>
          <SiteFooter language={language} copy={{ ...translations[language].footer, logoDesc: footerIdentity[locale].description }} institutionalHref="https://velksgroup.com"
            socialHeading={footerIdentity[locale].social} showReputation={false}
            desktopInstitutional={desktop}
            institutionalNavigation={navigation && navigationLinks?.length ? (
              <nav className="lab-footer-navigation" aria-label={navigation.label}>{navigationLinks}</nav>
            ) : undefined}
            legalNavigation={<slot name="legal-knowledge" />}
            brandMark={<BrandEmblem className="lab-footer-brand-mark" />}
            trustBadge={zaaskAllowed ? (
              <a className="lab-footer-zaask" href={velksProfiles.zaask} target="_blank" rel="noopener noreferrer">
                <img src="https://www.zaask.pt/widget?user=1097706&widget=pro-findme" width={141} height={45}
                  decoding="async" fetchPriority="low" alt={zaaskProfileAlt[locale]} />
              </a>
            ) : (
              <div className="lab-footer-zaask lab-footer-zaask-options">
                <button type="button" onClick={() => setDocumentType('cookies')}>{zaaskCopy.load}</button>
                <a href={velksProfiles.zaask} target="_blank" rel="noopener noreferrer">{zaaskCopy.profile}</a>
              </div>
            )}
            extraPaymentMark={<img className="lab-footer-mb-way" src="/payment-icons/mb-way.svg" width="80" height="39" alt="MB WAY" />}
            cardMark={<CardMark />}
            commercialContacts={<CommercialContacts locale={locale} />}
            officeDetails={<OfficeDetails locale={locale} />}
            operatingCountries={(
              <div className="lab-footer-countries">
                <span className="lab-footer-country-luxembourg">LUXEMBOURG</span>
                <span>•</span>
                <span className="lab-footer-country-france">FRANCE</span>
                <span aria-hidden="true">•</span>
                <span className="lab-footer-country-portugal">PORTUGAL</span>
                <span aria-hidden="true">•</span>
                <span className="lab-footer-country-spain">ESPAÑA</span>
              </div>
            )}
            landmark onOpenLegal={setDocumentType} onDemoContact={showDemoContact} />
          <div role="status" className="footer-demo-contact">{demoContact && messages[locale].demo}</div>
          {documentType && (
            <dialog ref={dialog} aria-labelledby="legal-modal-title"
              onCancel={event => { event.preventDefault(); closeDocument(); }}
              className="footer-legal-dialog glass-premium max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-3xl border border-gold/30 p-6 md:p-8 flex flex-col gap-6">
              <LegalDialogBody language={language} type={documentType} onClose={closeDocument} document={siteLegalDocument(locale, documentType)}>
                {documentType === 'legal' && <Suspense fallback={null}><LegalProviderDetails locale={locale} /></Suspense>}
                {documentType === 'cookies' && <label className="lab-footer-zaask-preference">
                  <input type="checkbox" checked={zaaskAllowed} onChange={event => updateZaaskPreference(event.currentTarget.checked)} />
                  <span>{zaaskCopy.preference}</span>
                </label>}
              </LegalDialogBody>
            </dialog>
          )}
        </>,
        root,
      )}
    </div>
  );
}

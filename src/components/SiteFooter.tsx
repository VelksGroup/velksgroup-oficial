import type { ReactNode } from 'react';
import { ArrowUpRight, Lock, Mail, MapPin, Phone } from 'lucide-react';
import type { Language, TranslationSchema } from '../translations';
import type { LegalDocumentType } from '../legalContent';
import { TrustFooter } from './TrustFooter';

type SiteFooterProps = {
  language: Language;
  copy: TranslationSchema['footer'];
  onDemoContact: () => void;
  onOpenLegal: (type: LegalDocumentType) => void;
  institutionalHref?: string;
  landmark?: boolean;
  brandMark?: ReactNode;
  trustBadge?: ReactNode;
  extraPaymentMark?: ReactNode;
  cardMark?: ReactNode;
  officeDetails?: ReactNode;
  contactIndicator?: ReactNode;
  commercialContacts?: ReactNode;
  operatingCountries?: ReactNode;
  socialHeading?: string;
  showReputation?: boolean;
  desktopInstitutional?: boolean;
  institutionalNavigation?: ReactNode;
  legalNavigation?: ReactNode;
};

export function SiteFooter({ language, copy, onDemoContact, onOpenLegal, landmark, brandMark, extraPaymentMark, cardMark, officeDetails, operatingCountries, contactIndicator,
  socialHeading, commercialContacts, trustBadge, showReputation = true, desktopInstitutional = false, institutionalNavigation, legalNavigation,
  institutionalHref = __VELKS_OPERATIONAL__ ? 'https://velksgroup.com' : '/',
}: SiteFooterProps) {
  const network = (
    <div className="mt-10 flex flex-col gap-4 text-xs font-light">
      <h4 className="font-display font-bold text-white uppercase tracking-wider text-[11px]">
        {copy.velksNetworkTitle}
      </h4>

      <div className="flex flex-col gap-3">

        <a
          href={institutionalHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col relative"
        >
          <span className="text-gray-200 group-hover:text-white transition-colors font-medium">
            {copy.velksNetworkInstitutional}
          </span>

          <span className="text-[#3b82f6] font-semibold flex items-center gap-1.5 tracking-wider mt-0.5 text-[11px]">
            VELKSGROUP.COM
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              className="opacity-80 group-hover:opacity-100 transition-all duration-300 -ml-0.5"
            />
          </span>
        </a>

        <a
          href="https://velksgroup.cloud"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col relative"
        >
          <span className="text-gray-200 group-hover:text-white transition-colors font-medium">
            {copy.velksNetworkAIInfrastructure}
          </span>

          <span className="text-[#3b82f6] font-semibold flex items-center gap-1.5 tracking-wider mt-0.5 text-[11px]">
            VELKSGROUP.CLOUD
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              className="opacity-80 group-hover:opacity-100 transition-all duration-300 -ml-0.5"
            />
          </span>
        </a>

        <a
          href="https://velks.space"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col relative"
        >
          <span className="text-gray-200 group-hover:text-white transition-colors font-medium">
            {copy.velksNetworkCommercialAutomation}
          </span>

          <span className="text-[#3b82f6] font-semibold flex items-center gap-1.5 tracking-wider mt-0.5 text-[11px]">
            VELKS.SPACE
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              className="opacity-80 group-hover:opacity-100 transition-all duration-300 -ml-0.5"
            />
          </span>
        </a>

        <a
          href="https://vgroup.space"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col relative"
        >
          <span className="text-gray-200 group-hover:text-white transition-colors font-medium">
            {copy.velksNetworkDigitalExperiences}
          </span>

          <span className="text-[#3b82f6] font-semibold flex items-center gap-1.5 tracking-wider mt-0.5 text-[11px]">
            VGROUP.SPACE
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              className="opacity-80 group-hover:opacity-100 transition-all duration-300 -ml-0.5"
            />
          </span>
        </a>

      </div>
    </div>
  );
  const presence = (
    <div className="mt-6 flex flex-col gap-2 text-xs font-light">
      {socialHeading ? (
        <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">{socialHeading}</h4>
      ) : (
        <h4 className="font-display font-bold text-white tracking-wider text-[11px]">LinkedIn</h4>
      )}
      <a href="https://www.linkedin.com/company/velks-group/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-gray-200 hover:text-white transition-colors">
        <img src="/linkedin.png" alt="" aria-hidden="true" width={24} height={24} className="h-6 w-6 shrink-0" />
        <span>{copy.followLinkedIn}</span>
        <ArrowUpRight size={14} aria-hidden="true" className="text-[#3b82f6] shrink-0" />
      </a>
      {trustBadge}
    </div>
  );

  return (
  <footer data-institutional-desktop={desktopInstitutional ? '' : undefined} role={landmark ? 'contentinfo' : undefined} className="bg-obsidian-dark text-gray-400 py-16 px-4 md:px-8 border-t border-white/5 relative z-10">
    <div className="max-w-7xl mx-auto flex flex-col gap-12">

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

        {/* Logo brand */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8 flex items-center justify-center bg-transparent">
              {brandMark ?? <img src="/logo-oficial.png" alt="VELKS Logo" className="w-full h-full object-contain z-10" />}
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold tracking-widest text-white text-sm leading-none">VELKS</span>
              <span className="text-[8px] font-mono tracking-[4px] text-gold uppercase leading-none mt-0.5">GROUP</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 font-light leading-relaxed max-w-sm">
            {copy.logoDesc}
          </p>
          {desktopInstitutional && presence}
          {showReputation && (
            <div className="flex items-center gap-2 text-xs mt-2">
              <svg viewBox="0 0 24 24" width="14" height="14" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-gold text-[13px] tracking-widest leading-none mt-[-2px]">★★★★★</span>
              <span className="text-gray-400 font-medium">Excelência Europeia</span>
            </div>
          )}
        </div>

        {/* Address Columns */}
        <div className="md:col-span-4 flex flex-col gap-3 text-xs font-light">
          <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">{language === 'pt' ? 'ESCRITÓRIOS CENTRAIS' : language === 'es' ? 'OFICINAS CENTRALES' : language === 'it' ? 'UFFICI CENTRALI' : language === 'fr' ? 'BUREAUX CENTRAUX' : language === 'de' ? 'ZENTRALBÜROS' : 'HQ LOCATIONS'}</h4>
          {officeDetails ?? <>
          <p className="flex items-start gap-2">
            <MapPin size={14} className="text-gold shrink-0 mt-0.5" />
            <span>{copy.hqMain}</span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin size={14} className="text-gray-500 shrink-0 mt-0.5" />
            <span>{copy.hqSec}</span>
          </p>
          </>}
        </div>

        {/* Contacts Column */}
        <div className="md:col-span-3 flex flex-col gap-3 text-xs font-light">
          {commercialContacts ?? <>
          <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">{copy.directContacts}</h4>
          <p className="flex items-center gap-2">
            <Mail size={14} className="text-gold shrink-0" />
            {__VELKS_OPERATIONAL__ ? (
              <a href="mailto:velksgroup@gmail.com" className="hover:text-gold transition-colors">velksgroup@gmail.com{contactIndicator}</a>
            ) : (
              <button type="button" onClick={onDemoContact} className="hover:text-gold transition-colors cursor-pointer">velksgroup@gmail.com{contactIndicator}</button>
            )}
          </p>
          <p className="flex items-center gap-2">
            <Phone size={14} className="text-gold shrink-0" />
            {__VELKS_OPERATIONAL__ ? (
              <a href="tel:+33761569686" className="hover:text-gold transition-colors">+33 761 56 96 86{contactIndicator}</a>
            ) : (
              <button type="button" onClick={onDemoContact} className="hover:text-gold transition-colors cursor-pointer">+33 761 56 96 86{contactIndicator}</button>
            )}
          </p>
          </>}
          {!desktopInstitutional && (operatingCountries ?? (
            <div className="flex gap-3 mt-2 text-[10px] font-mono text-gold font-semibold uppercase">
              <span>PORTUGAL • LUXEMBURGO</span>
            </div>
          ))}

          {!desktopInstitutional && network}
          {!desktopInstitutional && presence}
        </div>

        {desktopInstitutional && <div className="lab-footer-network">{network}</div>}
      </div>

      {desktopInstitutional && (
        <>
          <div className="lab-footer-country-band">{operatingCountries}</div>
          {institutionalNavigation}
        </>
      )}

      <TrustFooter key={language} className={desktopInstitutional ? 'lab-footer-trust' : undefined} t={copy.trust} extraPaymentMark={extraPaymentMark} cardMark={cardMark} />

      {/* Compact copyright and legal documents */}
      <div className="footer-legal border-t border-white/5 pt-8 mt-8 flex flex-col items-center sm:items-start gap-4 text-xs font-light text-gray-500">
        <p className="text-center sm:text-left">{copy.rights}</p>
        <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-3 text-gray-400 font-mono text-[10px] uppercase tracking-wider">
          {([
            ['privacy', copy.policyPrivacy],
            ['cookies', copy.policyCookies],
            ['terms', copy.terms],
            ['compliance', copy.compliance],
            ['legal', copy.legal],
            ['corporate', copy.corporate],
          ] as const).map(([type, label]) => (
            <button key={type} onClick={() => onOpenLegal(type)} className="inline-flex items-center gap-1 hover:text-gold transition-colors cursor-pointer">
              {label}<ArrowUpRight size={11} aria-hidden="true" className="shrink-0" />
            </button>
          ))}
          {legalNavigation}
        </div>
      </div>

      {/* RGPD declaration stamp */}
      <div className="footer-gdpr flex justify-center md:justify-end lg:justify-center gap-2 items-center text-[9px] font-mono text-gray-600 tracking-widest uppercase">
        <Lock size={10} />
        <span>{copy.gdpr}</span>
        <img src="/eu-flag.svg" alt="" aria-hidden="true" className="h-3 w-auto shrink-0" />
      </div>

    </div>
  </footer>
  );
}

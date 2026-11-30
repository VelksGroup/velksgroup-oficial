import type { Locale } from './international';

declare const __VELKS_LEGAL_ADDRESS__: string;
declare const __VELKS_LEGAL_TAX_ID__: string;

const labels = {
  'pt-PT': { address: 'Morada profissional', taxId: 'Número de identificação fiscal' },
  en: { address: 'Professional address', taxId: 'Tax identification number' },
  fr: { address: 'Adresse professionnelle', taxId: 'Numéro d’identification fiscale' },
  es: { address: 'Domicilio profesional', taxId: 'Número de identificación fiscal' },
} satisfies Record<Locale, { address: string; taxId: string }>;

export default function LegalProviderDetails({ locale }: { locale: Locale }) {
  if (!__VELKS_LEGAL_ADDRESS__ || !__VELKS_LEGAL_TAX_ID__) return null;
  const label = labels[locale];
  return <dl className="text-xs leading-relaxed text-gray-300">
    <div><dt className="font-semibold">{label.address}</dt><dd>{__VELKS_LEGAL_ADDRESS__}</dd></div>
    <div><dt className="font-semibold">{label.taxId}</dt><dd>{__VELKS_LEGAL_TAX_ID__}</dd></div>
  </dl>;
}

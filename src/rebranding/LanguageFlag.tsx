import type { Locale } from './international';

export function LanguageFlag({ locale }: { locale: Locale }) {
  return (
    <svg className="lab-flag" data-locale={locale} viewBox="0 0 30 20" aria-hidden="true" focusable="false">
      {locale === 'pt-PT' && <>
        <path fill="#d82231" d="M0 0h30v20H0z" /><path fill="#006b3f" d="M0 0h12v20H0z" />
        <circle cx="12" cy="10" r="4.3" fill="#f8d447" />
        <path fill="#b51d2a" d="M9.3 7.3h5.4v4.1l-2.7 2-2.7-2z" /><path fill="#fff" d="M11 8.7h2v2.8l-1 .7-1-.7z" />
      </>}
      {locale === 'en' && <>
        <path fill="#17345d" d="M0 0h30v20H0z" /><path stroke="#fff" strokeWidth="4" d="m0 0 30 20M30 0 0 20" />
        <path stroke="#cb2441" strokeWidth="1.5" d="m0 0 30 20M30 0 0 20" />
        <path stroke="#fff" strokeWidth="6" d="M15 0v20M0 10h30" /><path stroke="#cb2441" strokeWidth="3.5" d="M15 0v20M0 10h30" />
      </>}
      {locale === 'fr' && <><path fill="#183d83" d="M0 0h10v20H0z" /><path fill="#fff" d="M10 0h10v20H10z" /><path fill="#df263d" d="M20 0h10v20H20z" /></>}
      {locale === 'es' && <><path fill="#bb1729" d="M0 0h30v20H0z" /><path fill="#ffd454" d="M0 5h30v10H0z" />
        <path fill="#bd2432" d="M8 8h5v4l-2.5 1.6L8 12z" /><path stroke="#fff1b5" d="M10.5 8v4.5M8 10h5" /></>}
    </svg>
  );
}

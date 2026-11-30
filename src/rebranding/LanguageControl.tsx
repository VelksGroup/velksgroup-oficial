import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { localeCookie, localeInfo, locales, rememberLocale } from './international';
import { equivalentPath, type Route } from './routes';
import { LanguageFlag } from './LanguageFlag';

export function LanguageControl({ route, label, navigate }: {
  route: Route; label: string; navigate: (path: string) => boolean;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    function closeOutside(event: PointerEvent | WheelEvent) {
      const control = details.current;
      const button = summary.current;
      if (!control || !(event.target instanceof Node) || control.contains(event.target)) return;
      if (event.type === 'pointerdown') control.open = false;
      if (!control.open && button && document.activeElement === button) button.blur();
    }
    // Carry a manually saved pre-F1-C0 choice into the cookie on the first visit.
    // The explicit URL remains authoritative for the current page.
    try {
      const saved = localStorage.getItem(localeCookie);
      const legacy = locales.find(locale => locale === saved);
      if (legacy && !document.cookie.split(';').some(row => row.trim().startsWith(localeCookie + '='))) {
        document.cookie = rememberLocale(legacy, location.protocol === 'https:', route.release);
      }
    } catch { /* Navigation works without preference storage. */ }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('wheel', closeOutside, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('wheel', closeOutside);
    };
  }, [route.release]);

  return <details ref={details} className="lab-language" onKeyDown={event => {
    if (event.key === 'Escape' && details.current?.open) {
      event.stopPropagation();
      details.current.open = false;
      summary.current?.focus();
    }
  }}>
    <summary ref={summary} aria-label={label + ' · ' + localeInfo[route.locale].label}>
      <LanguageFlag locale={route.locale} />
      <ChevronDown size={12} aria-hidden="true" />
    </summary>
    <ul onFocus={event => {
      if (event.target instanceof HTMLAnchorElement) {
        const locale = locales.find(value => value === event.target.lang);
        if (locale) event.target.href = equivalentPath(route, locale, location.search, location.hash);
      }
    }}>
      {locales.map(locale => <li key={locale}>
        <a lang={locale} hrefLang={locale} href={equivalentPath(route, locale)} aria-current={route.locale === locale ? 'page' : undefined}
          onClick={event => {
            try {
              document.cookie = rememberLocale(locale, location.protocol === 'https:', route.release);
              if (localStorage.getItem(localeCookie)) localStorage.setItem(localeCookie, locale);
            } catch { /* Navigation still works if storage is blocked. */ }
            event.currentTarget.href = equivalentPath(route, locale, location.search, location.hash);
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (navigate(event.currentTarget.getAttribute('href')!)) {
              event.preventDefault();
              if (details.current) details.current.open = false;
              // Keep keyboard navigation in the header, while pointer activation
              // should leave it free to retract as the visitor scrolls.
              if (event.detail === 0) {
                summary.current?.focus({ preventScroll: true });
              } else if (document.activeElement instanceof HTMLElement && details.current?.contains(document.activeElement)) {
                document.activeElement.blur();
              }
            }
          }}>
          {localeInfo[locale].label}
        </a>
      </li>)}
    </ul>
  </details>;
}

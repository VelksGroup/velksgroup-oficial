export const localeInfo = {
  'pt-PT': { segment: 'pt', label: 'Português', format: 'pt-PT', alternates: ['pt', 'pt-PT', 'pt-BR'] },
  en: { segment: 'en', label: 'English', format: 'en-GB', alternates: ['en'] },
  fr: { segment: 'fr', label: 'Français', format: 'fr', alternates: ['fr', 'fr-LU', 'fr-FR'] },
  es: { segment: 'es', label: 'Español', format: 'es', alternates: ['es'] },
} as const;

export type Locale = keyof typeof localeInfo;
export const locales = Object.keys(localeInfo) as Locale[];
export const defaultLocale: Locale = 'en';
export const localeCookie = 'velks-lab-locale';
export const previewBase = '/rebranding-preview';
export const productionOrigin = 'https://velksgroup.com';

export function localizedHomePath(locale: Locale, release = false) {
  return (release ? '' : previewBase) + '/' + localeInfo[locale].segment + '/';
}

export function localeFromSegment(segment: string) {
  return locales.find(locale => localeInfo[locale].segment === segment);
}

export function rememberLocale(locale: Locale, secure: boolean, release: boolean) {
  return localeCookie + '=' + localeInfo[locale].segment
    + '; Path=' + (release ? '/' : previewBase) + '; Max-Age=15552000; SameSite=Lax' + (secure ? '; Secure' : '');
}

export function formatLocale(locale: Locale) {
  return localeInfo[locale].format;
}

export function whatsappUrl(destination: string | null, message: string) {
  return destination && /^[1-9]\d{7,14}$/.test(destination)
    ? 'https://wa.me/' + destination + '?text=' + encodeURIComponent(message)
    : null;
}

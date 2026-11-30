import { defaultLocale, localeCookie, localeFromSegment, localizedHomePath, previewBase, type Locale } from './international.ts';

// Countries with no explicit mapping use English, even if a browser requests another locale.
const spanish = new Set('ES AR BO CL CO CR CU DO EC SV GQ GT HN MX NI PA PY PE UY VE PR'.split(' '));
const crawler = /(?:googlebot|google-inspectiontool|googleother|bingbot|bingpreview|msnbot|duckduckbot|yandexbot|baiduspider|applebot|slurp|gptbot|oai-searchbot|perplexitybot)/i;

export function acceptLanguage(value: string): Locale {
  const ranges = value.split(',').map(item => {
    const [range, quality] = item.trim().split(';').map(part => part.trim());
    const match = /^(?:[a-z]{2,8})(?:-[a-z0-9]{1,8})*$/i.test(range);
    const q = quality === undefined ? 1 : /^q=(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/i.test(quality) ? Number(quality.slice(2)) : 0;
    return { locale: match ? localeFromSegment(range.toLowerCase().split('-')[0]) : undefined, q };
  });
  return ranges.filter(item => item.locale && item.q > 0).sort((a, b) => b.q - a.q)[0]?.locale ?? defaultLocale;
}

export function preferredLocale(headers: Headers): Locale {
  const cookie = (headers.get('cookie') ?? '').split(';').map(item => item.trim()).find(item => item.startsWith(localeCookie + '='));
  const manual = cookie && localeFromSegment(cookie.slice(localeCookie.length + 1));
  if (manual) return manual;
  const country = headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  if (country === 'PT' || country === 'BR') return 'pt-PT';
  if (country && spanish.has(country)) return 'es';
  if (country === 'FR' || country === 'LU' || country === 'BE') return 'fr';
  if (country && /^[A-Z]{2}$/.test(country) && !['XX', 'ZZ'].includes(country)) return defaultLocale;
  return acceptLanguage(headers.get('accept-language') ?? '');
}

export function localeRedirect(request: Request, release = false) {
  const url = new URL(request.url);
  const root = release ? '/' : previewBase;
  if ((request.method !== 'GET' && request.method !== 'HEAD') ||
      (url.pathname !== root && (release || url.pathname !== root + '/'))) return null;

  if (release && url.searchParams.has('lang')) {
    const legacy = url.searchParams.get('lang');
    const explicit = legacy && localeFromSegment(legacy.toLowerCase());
    if (explicit) {
      url.searchParams.delete('lang');
      return new Response(null,{status:308,headers:{Location:localizedHomePath(explicit,true)+url.search}});
    }
    // The previous Italian and German variants have no equivalent release URLs.
    // The root presents English and the language selector for those old URLs.
    if (legacy==='it' || legacy==='de') return null;
  }
  if (crawler.test(request.headers.get('user-agent') ?? '')) return null;

  return new Response(null, {
    status: 307,
    headers: {
      Location: localizedHomePath(preferredLocale(request.headers), release) + url.search,
      'Cache-Control': 'private, no-store',
      Vary: 'Cookie, Accept-Language, X-Vercel-IP-Country, User-Agent',
      ...(!release && { 'X-Robots-Tag': 'noindex, nofollow' }),
    },
  });
}

import { defaultLocale, localeInfo, locales, previewBase, productionOrigin, localizedHomePath, type Locale } from './international.ts';

import type { OperationId } from './operations/operationsMeta.ts';
import type { AcquisitionService } from './acquisitionMeta.ts';
import type { FamilyService } from './serviceFamilyMeta.ts';
import { catalogue, type ServiceId } from './showroomContent.ts';

type RouteDefinition = {
  slugs: Partial<Record<Locale, string>>;
  publication: 'release-candidate' | 'preview' | 'planned';
  metadata?: 'home' | 'blog' | 'faq' | 'about' | 'studio' | 'academyPrivacy' | 'websites' | FamilyService | AcquisitionService | OperationId;
  structuredData?: 'Organization' | 'Service';
  publishedLocales?: readonly Locale[];
  indexable: boolean;
  navigation: boolean;
  legacyPath?: string;
};

// Reserved slugs describe the future structure. Only published locales resolve to links.
const serviceSlugs = {
  web: ['websites', 'sites-web', 'sitios-web'],
  ecommerce: ['ecommerce', 'e-commerce', 'e-commerce'],
  web3d: ['3d-websites', 'sites-web-3d', 'sitios-web-3d'],
  brand: ['branding-visual-identity', 'branding-identite-visuelle', 'branding-identidad-visual'],
  profile: ['google-business-profile', 'google-business-profile', 'google-business-profile'],
  paid: ['paid-advertising', 'publicite-digitale', 'publicidad-digital'],
  social: ['social-media-management', 'gestion-reseaux-sociaux', 'gestion-redes-sociales'],
  receptionist: ['ai-receptionist', 'receptionniste-ia', 'recepcionista-ia'],
  stock: ['app-estoque-ai', 'app-estoque-ai', 'app-estoque-ai'],
  management: ['management-apps', 'applications-de-gestion', 'aplicaciones-de-gestion'],
  visualizer: ['velks-ai-visualizer-3d', 'velks-ai-visualizer-3d', 'velks-ai-visualizer-3d'],
  custom: ['custom-applications', 'applications-sur-mesure', 'aplicaciones-personalizadas'],
  menus: ['3d-digital-menus', 'menus-numeriques-3d', 'menus-digitales-3d'],
} satisfies Record<Exclude<ServiceId, 'orion'>, [string, string, string]>;

const servicesSlugs = { 'pt-PT': 'servicos', en: 'services', fr: 'services', es: 'servicios' } as const;
type ServicePageId = `service:${keyof typeof serviceSlugs}`;
const servicePages = Object.fromEntries(Object.entries(serviceSlugs).map(([service, [en, fr, es]]) => {
  const id = service as keyof typeof serviceSlugs;
  return ['service:' + id, {
    slugs: { 'pt-PT': servicesSlugs['pt-PT'] + '/' + catalogue[id].slug,
      en: servicesSlugs.en + '/' + en, fr: servicesSlugs.fr + '/' + fr, es: servicesSlugs.es + '/' + es },
    publication: 'planned', publishedLocales: [], indexable: false, navigation: false,
  } satisfies RouteDefinition];
})) as Partial<Record<ServicePageId, RouteDefinition & { publication: 'planned' }>> as Record<ServicePageId, RouteDefinition & { publication: 'planned' }>;

export const pages = {
  home: { slugs: { 'pt-PT': '', en: '', fr: '', es: '' }, publication: 'release-candidate', metadata: 'home', structuredData: 'Organization', indexable: true, navigation: true },
  blog: { slugs: { 'pt-PT':'blog', en:'blog', fr:'blog', es:'blog' }, publication:'release-candidate', metadata:'blog', indexable:true, navigation:true },
  faq: { slugs: { 'pt-PT':'perguntas-frequentes', en:'faq', fr:'questions-frequentes', es:'preguntas-frecuentes' }, publication:'release-candidate', metadata:'faq', indexable:true, navigation:false },
  studio: { slugs: { 'pt-PT': 'personalizar', en: 'customize', fr: 'personnaliser', es: 'personalizar' }, publication: 'preview', metadata: 'studio', indexable: false, navigation: false, legacyPath: 'personalizar' },
  academyPrivacy: { slugs: { 'pt-PT': 'academy/privacidade', en: 'academy/privacy', fr: 'academy/confidentialite', es: 'academy/privacidad' }, publication: 'preview', metadata: 'academyPrivacy', indexable: false, navigation: false, legacyPath: 'academy/privacidade' },
  services: { slugs: servicesSlugs, publication: 'planned', indexable: false, navigation: false },
  ...servicePages,
  'service:ecommerce': { ...servicePages['service:ecommerce'], publication:'release-candidate', publishedLocales:locales, metadata:'ecommerce', structuredData:'Service', indexable:true },
  'service:web3d': { ...servicePages['service:web3d'], publication:'release-candidate', publishedLocales:locales, metadata:'web3d', structuredData:'Service', indexable:true },
  'service:profile': { ...servicePages['service:profile'], publication:'release-candidate', publishedLocales:locales, metadata:'profile', structuredData:'Service', indexable:true },
  'service:paid': { ...servicePages['service:paid'], publication:'release-candidate', publishedLocales:locales, metadata:'paid', structuredData:'Service', indexable:true },
  'service:social': { ...servicePages['service:social'], publication:'release-candidate', publishedLocales:locales, metadata:'social', structuredData:'Service', indexable:true },
  'service:brand': { ...servicePages['service:brand'], publication:'release-candidate', publishedLocales:locales, metadata:'brand', structuredData:'Service', indexable:true },
  'service:receptionist': { ...servicePages['service:receptionist'], publication:'release-candidate', publishedLocales:locales, metadata:'receptionist', structuredData:'Service', indexable:true },
  'service:stock': { ...servicePages['service:stock'], publication:'release-candidate', publishedLocales:locales, metadata:'stock', structuredData:'Service', indexable:true },
  'service:management': { ...servicePages['service:management'], publication:'release-candidate', publishedLocales:locales, metadata:'management', structuredData:'Service', indexable:true },
  'service:visualizer': { ...servicePages['service:visualizer'], publication:'release-candidate', publishedLocales:locales, metadata:'visualizer', structuredData:'Service', indexable:true },
  'service:custom': { ...servicePages['service:custom'], publication:'release-candidate', publishedLocales:locales, metadata:'custom', structuredData:'Service', indexable:true },
  'service:menus': { ...servicePages['service:menus'], publication:'release-candidate', publishedLocales:locales, metadata:'menus', structuredData:'Service', indexable:true },
  'service:web': { ...servicePages['service:web'], publication:'release-candidate', publishedLocales:locales, metadata:'websites', structuredData:'Service', indexable:true },
  products: { slugs: { 'pt-PT': 'produtos', en: 'products', fr: 'produits', es: 'productos' }, publication: 'planned', indexable: false, navigation: false },
  product: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  productCategory: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  portfolio: { slugs: { 'pt-PT': 'portfolio', en: 'portfolio', fr: 'portfolio', es: 'portafolio' }, publication: 'planned', indexable: false, navigation: false },
  caseStudy: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  about: { slugs: { 'pt-PT': 'sobre', en: 'about', fr: 'a-propos', es: 'nosotros' }, publication: 'release-candidate', metadata: 'about', indexable: true, navigation: true },
  academy: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  contact: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  legal: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
  account: { slugs: {}, publication: 'planned', indexable: false, navigation: false },
} satisfies Record<string, RouteDefinition>;

export type PageId = keyof typeof pages;
export type LivePage = { [Id in PageId]: typeof pages[Id]['publication'] extends 'planned' ? never : Id }[PageId];
const definitions: Record<PageId, RouteDefinition> = pages;

export type Route = { id: LivePage; locale: Locale; release: boolean; articleSlug?:string; articleAlternates?:Partial<Record<Locale,string>> };

export const editorialSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function articlePath(locale:Locale, slug:string, release = false) {
  if (slug.length>96 || !editorialSlugPattern.test(slug)) return null;
  return localizedPath('blog',locale,release)! + slug + '/';
}

export function prerenderRouteKey({ id, locale, release, articleSlug }: Route) {
  return [release ? 'release' : 'preview', id, locale, ...(articleSlug ? [articleSlug] : [])].join(':');
}

export function localizedPath(id: PageId, locale: Locale, release = false) {
  const page = definitions[id];
  const slug = page.slugs[locale];
  if (slug === undefined || page.publication === 'planned' ||
      (page.publishedLocales && !page.publishedLocales.includes(locale)) ||
      (release && page.publication !== 'release-candidate')) return null;
  return localizedHomePath(locale, release) + (slug ? slug + '/' : '');
}

export function catalogueDestination(service: ServiceId, locale: Locale, release = false) {
  const entry = catalogue[service];
  if ('href' in entry) return { kind: 'external', href: entry.href } as const;
  const href = localizedPath('service:' + service as ServicePageId, locale, release);
  return href ? { kind: 'internal', href } as const : null;
}

export function legacyPath(id: 'studio' | 'academyPrivacy') {
  return previewBase + '/' + pages[id].legacyPath;
}

export function routesFor(release: boolean) {
  const livePages = (Object.keys(pages) as PageId[]).filter((id): id is LivePage => pages[id].publication !== 'planned');
  return livePages.flatMap(id => locales.flatMap(locale => {
    const path = localizedPath(id, locale, release);
    return path ? [{ id, locale, release, path }] : [];
  }));
}

function normalize(pathname: string) {
  return pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
}

export function resolveRoute(pathname: string, release: boolean): Route | null {
  const path = normalize(pathname);
  if (path === (release ? '' : previewBase)) return { id: 'home', locale: defaultLocale, release };
  if (!release) {
    for (const id of ['studio', 'academyPrivacy'] as const) {
      if (path === legacyPath(id)) return { id, locale: 'pt-PT', release };
    }
  }
  for (const locale of locales) {
    const base = localizedPath('blog',locale,release)!;
    if (path.startsWith(base)) {
      const slug = path.slice(base.length);
      if (articlePath(locale,slug,release)) return { id:'blog', locale, release, articleSlug:slug };
    }
  }
  return routesFor(release).find(route => normalize(route.path) === path) ?? null;
}

export function equivalentPath(route: Route, locale: Locale, search = '', hash = '') {
  const targetSlug = route.articleAlternates?.[locale] ?? (locale===route.locale ? route.articleSlug : undefined);
  const equivalent = targetSlug ? articlePath(locale,targetSlug,route.release) : localizedPath(route.id, locale, route.release);
  const params = new URLSearchParams(search);
  params.delete('lang');
  if (route.id==='blog' && locale!==route.locale) params.delete('page');
  if (!equivalent || route.id !== 'studio') params.delete('produto');
  const query = params.toString();
  const anchor = equivalent && route.id === 'home' && /^#(?:conteudo|solucoes|produtos|portfolio|contacto|rodape|software)$/.test(hash) ? hash : '';
  return (equivalent ?? localizedPath('home', locale, route.release)!) + (query ? '?' + query : '') + anchor;
}

export function canonicalFor(id: PageId, locale: Locale) {
  const path = definitions[id].indexable && localizedPath(id, locale, true);
  return path ? new URL(path, productionOrigin).href : null;
}

export function alternatesFor(id: PageId) {
  const variants = locales.flatMap(locale => {
    const href = canonicalFor(id, locale);
    return href ? localeInfo[locale].alternates.map(lang => ({ lang, href })) : [];
  });
  const fallback = canonicalFor(id, defaultLocale);
  return fallback ? [...variants, { lang: 'x-default', href: fallback }] : variants;
}

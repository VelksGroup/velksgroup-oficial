import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import proxy from '../proxy';
import { localeRedirect, preferredLocale } from '../src/rebranding/localeRedirect';
import { localeInfo, localeCookie, locales, rememberLocale } from '../src/rebranding/international';
import { seedArticles } from '../server/editorial/seed';
import { alternatesFor, canonicalFor, catalogueDestination, pages, equivalentPath, localizedPath, prerenderRouteKey, resolveRoute, routesFor } from '../src/rebranding/routes';
import { messages } from '../src/rebranding/messages';
import { escapeHtml, metadataFor } from '../src/rebranding/routeMetadata';
import { websitesCopy } from '../src/rebranding/websitesCopy';
import { serviceCommercialCopy } from '../src/rebranding/serviceCommercial';
import { optionalMaintenance } from '../src/rebranding/refinementCopy';
import { applicationContractCopy } from '../src/rebranding/applicationContractCopy';
import { microConversionCopy } from '../src/rebranding/microConversionCopy';
import { homeMetadata } from '../src/rebranding/previewMetadata';
import { getShowroom } from '../src/rebranding/showroomContent';
import { getProductShowroom } from '../src/rebranding/productContent';
import { effectiveTheme, themeBootstrap } from '../src/rebranding/theme';

const base = 'https://example.test';
const root = '/rebranding-preview';
const previewDirectory = process.env.VELKS_FAMILY_DIST ?? 'dist';
const request = (path = root, headers?: HeadersInit) => new Request(base + path, { headers });

describe('International routes and redirect', () => {
  it('loads the proxy in Node without a TypeScript bundler or resolver', () => {
    const code = "import proxy from './proxy.ts';"
      + "const response = proxy(new Request('https://example.test/rebranding-preview', { headers: { Cookie: 'velks-lab-locale=fr' } }));"
      + "if (response.status !== 307 || response.headers.get('location') !== '/rebranding-preview/fr/') process.exit(1);";
    execFileSync(process.execPath, ['--input-type=module', '-e', code]);
  });

  for (const [country, locale] of Object.entries({ PT: 'pt', BR: 'pt', ES: 'es', MX: 'es', FR: 'fr', LU: 'fr', BE: 'fr', US: 'en' })) {
    it('maps simulated ' + country + ' geolocation to ' + locale, () => {
      const response = localeRedirect(request(root + '?utm_campaign=velks', { 'x-vercel-ip-country': country, 'accept-language': 'it' }));
      assert.equal(response?.status, 307);
      assert.equal(response.headers.get('location'), root + '/' + locale + '/?utm_campaign=velks');
      assert.equal(response.headers.get('cache-control'), 'private, no-store');
    });
  }

  it('uses valid manual preferences before geography and Accept-Language', () => {
    const cookie = localeCookie + '=fr';
    assert.equal(proxy(request(root, { cookie, 'x-vercel-ip-country': 'PT' })).headers.get('location'), root + '/fr/');
    assert.equal(rememberLocale('fr', true, false), cookie + '; Path=/rebranding-preview; Max-Age=15552000; SameSite=Lax; Secure');
  });

  it('uses supported Accept-Language ranges and q-values without geolocation', () => {
    assert.equal(preferredLocale(new Headers({ 'accept-language': 'fr;q=0.3, pt-BR;q=0.9, es;q=0' })), 'pt-PT');
    assert.equal(preferredLocale(new Headers({ 'accept-language': 'es-MX, fr;q=0.9', 'x-vercel-ip-country': 'ZZ' })), 'es');
    assert.equal(preferredLocale(new Headers({ 'accept-language': 'es;q=0, fr;q=bogus, *' })), 'en');
    assert.equal(preferredLocale(new Headers()), 'en');
    assert.equal(preferredLocale(new Headers({ 'accept-language': 'fr', cookie: localeCookie + '=de' })), 'fr');
  });

  it('leaves explicit URLs, assets, APIs and crawlers untouched', () => {
    const french = { 'x-vercel-ip-country': 'FR', cookie: localeCookie + '=pt' };
    for (const path of ['/', root + '/es/', root + '/invalid/', root + '/pt/servicos/', '/robots.txt', '/sitemap.xml', '/assets/a.js', '/api/a']) {
      assert.equal(localeRedirect(request(path, french)), null);
    }
    assert.equal(resolveRoute(root + '/es/', false)?.locale, 'es');
    for (const agent of ['Mozilla/5.0 (compatible; Googlebot/2.1)', 'bingbot/2.0']) {
      assert.equal(localeRedirect(request(root, { ...french, 'user-agent': agent })), null);
    }
  });

  it('rejects forged locales and never uses query parameters as destinations', () => {
    const response = localeRedirect(request(root + '?next=https%3A%2F%2Fexample.com&lang=xx', { cookie: localeCookie + '=//example.com' }));
    assert.equal(response?.headers.get('location'), root + '/en/?next=https%3A%2F%2Fexample.com&lang=xx');
    assert.equal(resolveRoute(root + '/xx/', false), null);
    assert.equal(localizedPath('services', 'en', false), null);
    assert.equal(localeRedirect(request(response.headers.get('location')!)), null);
  });

  it('keeps prerender identities distinct across locales, pages and build targets', () => {
    for (const release of [false, true]) {
      const paths = routesFor(release);
      assert.equal(new Set(paths.map(prerenderRouteKey)).size, paths.length);
      for (const route of paths) {
        const legacyQueryFreePath = route.path.replace(/\/$/, '');
        assert.equal(prerenderRouteKey(resolveRoute(route.path, release)!), prerenderRouteKey(route));
        assert.equal(prerenderRouteKey(resolveRoute(legacyQueryFreePath, release)!), prerenderRouteKey(route));
      }
    }
    assert.notEqual(prerenderRouteKey(resolveRoute(root + '/fr/', false)!),
      prerenderRouteKey(resolveRoute('/fr/', true)!));
  });

  it('switches to equivalent routes and retains relevant query parameters and anchors', () => {
    const studio = resolveRoute(root + '/fr/personnaliser/', false)!;
    const home = resolveRoute(root + '/es/', false)!;
    assert.equal(equivalentPath(studio, 'en', '?produto=tshirt&utm_source=mail&lang=fr', '#portfolio'),
      root + '/en/customize/?produto=tshirt&utm_source=mail');
    assert.equal(equivalentPath(home, 'pt-PT', '?utm_source=mail', '#portfolio'), root + '/pt/?utm_source=mail#portfolio');
    assert.equal(equivalentPath(home, 'fr', '?produto=tshirt', '#unknown'), root + '/fr/');
    assert.equal(resolveRoute(root + '/academy/privacidade', false)?.id, 'academyPrivacy');
  });
});

describe('Theme', () => {
  it('chooses manual overrides before the system preference', () => {
    assert.equal(effectiveTheme(null, false), 'light');
    assert.equal(effectiveTheme(null, true), 'dark');
    assert.equal(effectiveTheme('light', true), 'light');
    assert.equal(effectiveTheme('dark', false), 'dark');
    assert.equal(effectiveTheme('invalid', false), 'light');
  });

  it('allows the exact first-paint script through CSP', () => {
    const csp = readFileSync('vercel.json', 'utf8');
    const hash = createHash('sha256').update(themeBootstrap).digest('base64');
    assert(csp.includes("'sha256-" + hash + "'"));
  });
});

describe('HTML from the builds', () => {
  const buildRequired = process.env.VELKS_TEST_BUILD === '1';
  it('serves a single semantic H1 and localized metadata on each Preview page', { skip: !buildRequired }, () => {
    assert.equal(routesFor(false).length, 76);
    for (const route of routesFor(false)) {
      const html = readFileSync(previewDirectory + route.path + 'index.html', 'utf8');
      assert(html.includes('<html lang="' + route.locale + '">'));
      assert.equal(html.match(/<h1(?:\s|>)/g)?.length, 1);
      assert(html.includes('name="robots" content="noindex, nofollow"'));
      assert(html.includes('property="og:title"'));
      assert(!html.includes('rel="canonical"') && !html.includes('hreflang="x-default"'));
      if (route.id === 'home') {
        assert(html.includes(homeMetadata[route.locale].title));
        assert(html.includes('application/ld+json'));
        for (const hash of ['solucoes', 'produtos', 'portfolio']) assert(html.includes('href="#' + hash + '"'));
      }
      for (const locale of locales) assert(html.includes('href="' + localizedPath(route.id, locale) + '"'));
    }
    assert(!existsSync(previewDirectory + '/sitemap.xml'));
    assert(!existsSync(previewDirectory + '/rebranding/refs'));
    assert.equal(readFileSync(previewDirectory + '/robots.txt', 'utf8'), 'User-agent: *\nDisallow: /\n');
    assert(!existsSync(previewDirectory + '/rebranding-preview/pt/servicos/index.html'));
  });

  it('renders the locale of the URL in the initial menus, headings, selectors and metadata', { skip: !buildRequired }, () => {
    for (const release of [false, true]) {
      const output = release ? 'dist-international' : previewDirectory;
      for (const locale of locales) {
        const path = localizedPath('home', locale, release)!;
        const route = resolveRoute(path, release)!;
        const html = readFileSync(output + path + 'index.html', 'utf8');
        const metadata = homeMetadata[locale];
        assert(html.includes('data-prerender-route="' + prerenderRouteKey(route) + '"'));
        assert(html.includes('<html lang="' + locale + '">'));
        assert(html.includes('<h1 id="lab-title">' + escapeHtml(messages[locale].title[0])));
        assert(html.includes(escapeHtml(messages[locale].intro)));
        assert(html.includes('href="'+localizedPath('blog',locale,release)+'">Blog</a>'));
        assert(html.includes('aria-label="' + escapeHtml(messages[locale].nav) + '"'));
        assert(html.includes('<h2 id="showroom-title">' + escapeHtml(getShowroom(locale).copy.title) + '</h2>'));
        assert(html.includes('<h2 id="products-title">' + escapeHtml(getProductShowroom(locale).copy.title) + '</h2>'));
        assert(html.includes('hrefLang="' + locale + '" href="' + path + '" aria-current="page"'));
        assert(html.includes('<title>' + escapeHtml(metadata.title) + '</title>'));
        assert(html.includes('<meta name="description" content="' + escapeHtml(metadata.description) + '">'));
        assert(html.includes('<meta property="og:locale" content="' + metadata.ogLocale + '">'));
      }
    }
  });

  it('generates the isolated RC with reciprocal hreflang, valid canonicals and the approved organization', { skip: !buildRequired }, () => {
    const alternates = alternatesFor('home');
    assert.equal(alternates.length, 9);
    const sitemap = readFileSync('dist-international/sitemap.xml', 'utf8');
    const robots = readFileSync('dist-international/robots.txt', 'utf8');
    assert.equal(sitemap.match(/<loc>/g)?.length, routesFor(true).length + seedArticles.length);
    assert(!sitemap.includes('rebranding-preview'));
    assert(robots.includes('Sitemap: https://velksgroup.com/sitemap.xml'));
    assert.match(readFileSync('dist-international/index.html', 'utf8'), /<html lang="en">/);
    for (const locale of locales) {
      const html = readFileSync('dist-international/' + localeInfo[locale].segment + '/index.html', 'utf8');
      assert(html.includes('<link rel="canonical" href="' + canonicalFor('home', locale) + '">'));
      assert(!html.includes('noindex'));
      for (const { lang, href } of alternates) assert(html.includes('hreflang="' + lang + '" href="' + href + '"'));
      const org = JSON.parse(html.match(/<script type="application\/ld\+json" id="lab-organization">(.*?)<\/script>/)![1]);
      assert.equal(org['@type'], 'Organization');
      assert.equal(org['@id'], 'https://velksgroup.com/#organization');
      assert.deepEqual(org.address.map((item: { addressCountry: string }) => item.addressCountry), ['LU', 'FR']);
      assert.equal(org.contactPoint[1].telephone, '+34632626550');
    }
  });
});

describe('Commercial catalogue routing', () => {
  it('exposes all thirteen internal services and the official ORION destination in both builds', () => {
    for (const locale of locales) {
      const { services } = getShowroom(locale);
      assert.equal(services.length, 14);
      for (const release of [false, true]) {
        const destinations = services.flatMap(service => {
          const destination = catalogueDestination(service.id, locale, release);
          return destination ? [{ id: service.id, ...destination }] : [];
        });
        assert.deepEqual(destinations, [
          { id: 'web', kind: 'internal', href: localizedPath('service:web', locale, release) },
          ...(['ecommerce','web3d','brand','profile','paid','social','receptionist'] as const).map(id=>({id,kind:'internal',href:localizedPath(`service:${id}` as const,locale,release)})),
          { id: 'orion', kind: 'external', href: 'https://www.velks.space/' },
          ...(['stock','management','visualizer','custom','menus'] as const).map(id=>({id,kind:'internal',href:localizedPath(`service:${id}` as const,locale,release)})),
        ]);
      }
    }
  });

  it('activates an internal link only for its published locale and target build', () => {
    const entry = pages['service:web'];
    const before = { ...entry };
    try {
      Object.assign(entry, { publication: 'preview', publishedLocales: ['fr'] });
      assert.deepEqual(catalogueDestination('web', 'fr'), { kind: 'internal', href: root + '/fr/services/sites-web/' });
      assert.equal(catalogueDestination('web', 'en'), null);
      assert.equal(catalogueDestination('web', 'fr', true), null);
      assert.equal(resolveRoute(root + '/fr/services/sites-web/', false)?.id, 'service:web');
      assert.equal(canonicalFor('service:web', 'fr'), null);
      Object.assign(entry, { publication: 'release-candidate', indexable: true });
      assert.equal(canonicalFor('service:web', 'fr'), 'https://velksgroup.com/fr/services/sites-web/');
      assert.equal(catalogueDestination('web', 'pt-PT'), null);
      assert.equal(alternatesFor('service:web').find(ref => ref.lang === 'x-default'), undefined);
    } finally { Object.assign(entry, before); }
  });

  it('keeps six product categories, all 31 IDs and their operational data in each language', () => {
    for (const locale of locales) {
      const { categories, products, copy } = getProductShowroom(locale);
      assert.equal(categories.length, 6);
      assert.equal(new Set(products.map(product => product.id)).size, 31);
      assert(!('physical' in copy) && !('design' in copy) && !('audience' in copy));
      const labels = [...products.map(product => product.title), ...categories.flatMap(category => category.families.map(family => family.title))];
      assert(!labels.some(title => /sob consulta|by enquiry|sur demande|bajo consulta/i.test(title)));
      const vehicle = products.find(product => product.id === 'vanDesign');
      assert.equal(vehicle?.fulfillmentType, 'design-only');
      assert.equal(vehicle?.status, 'by-enquiry');
    }
  });
});

describe('Websites experience build', () => {
  const slugs = { 'pt-PT':'servicos/websites', en:'services/websites', fr:'services/sites-web', es:'servicios/sitios-web' } as const;
  it('uses only the four approved route pairs, with localized equivalents', () => {
    for (const locale of locales) {
      const slug = slugs[locale];
      const preview = root + '/' + localeInfo[locale].segment + '/' + slug + '/';
      assert.equal(localizedPath('service:web', locale), preview);
      assert.equal(resolveRoute(preview, false)?.id, 'service:web');
      assert.equal(resolveRoute(preview.replace(slug, slug + '-unknown'), false), null);
      assert.equal(equivalentPath({ id:'service:web', locale, release:false }, 'fr'), root + '/fr/services/sites-web/');
      assert.equal(canonicalFor('service:web', locale), 'https://velksgroup.com/' + localeInfo[locale].segment + '/' + slug + '/');
    }
    assert.equal(resolveRoute(root + '/es/servicos/websites/', false), null);
  });

  it('prerenders the localized experience, commercial copy and service schema', { skip:process.env.VELKS_TEST_BUILD !== '1' }, () => {
    for (const locale of locales) for (const release of [false,true]) {
      const target = release ? 'dist-international' : previewDirectory;
      const html = readFileSync(target + localizedPath('service:web', locale, release)! + 'index.html', 'utf8');
      const copy = websitesCopy[locale];
      assert(html.includes('<h1 id="service-title">' + escapeHtml(copy.h1) + '</h1>'));
      assert(html.includes('<title>' + escapeHtml(copy.title) + '</title>'));
      assert(html.includes(escapeHtml(copy.physical[2])) && html.includes(escapeHtml(copy.digital[2])));
      for (const [, description] of copy.flow) assert(html.includes(escapeHtml(description)));
      assert(html.includes('website-mode-selector') && html.includes('lab-quantum') && html.includes('lab-signature'));
      assert(!html.includes('class="service-crumb"') && !html.includes('website-demo-label'));
      assert.equal(html.match(/class="service-recommendation"/g)?.length ?? 0,4);
      assert(!html.includes('class="lab-hero"') && !html.includes('class="showroom-track"'));
      assert(!html.includes('href="/assets/three-'));
      const graph = JSON.parse(html.match(/id="lab-structured-data">(.*?)<\/script>/)![1])['@graph'];
      assert.deepEqual(graph.map(item => item['@type']), ['Organization','Service','WebPage','BreadcrumbList']);
      assert.equal(graph[1].provider['@id'], graph[0]['@id']);
      assert.equal(graph[2].inLanguage, locale);
      assert.equal(graph[2].url, release ? canonicalFor('service:web', locale) : localizedPath('service:web', locale));
      assert.equal(graph[1].offers, undefined);
      if (release) {
        for (const { lang, href } of alternatesFor('service:web')) assert(html.includes('hreflang="' + lang + '" href="' + href + '"'));
        assert(html.includes('rel="canonical" href="' + canonicalFor('service:web', locale) + '"'));
      } else assert(!html.includes('rel="canonical"'));
    }
  });
});

describe('F2-B.1 service family', () => {
  const family = {
    ecommerce:['servicos/e-commerce','services/ecommerce','services/e-commerce','servicios/e-commerce'],
    web3d:['servicos/websites-3d','services/3d-websites','services/sites-web-3d','servicios/sitios-web-3d'],
    profile:['servicos/google-business-profile','services/google-business-profile','services/google-business-profile','servicios/google-business-profile'],
  } as const;
  it('uses the twelve reserved paths with the right locale and active catalogue destination', () => {
    for(const [id,paths] of Object.entries(family)) locales.forEach((locale,index)=>{
      const page = ('service:'+id) as 'service:ecommerce'|'service:web3d'|'service:profile';
      const path = root+'/'+localeInfo[locale].segment+'/'+paths[index]+'/';
      assert.equal(localizedPath(page,locale),path);
      assert.equal(resolveRoute(path,false)?.id,page);
      assert.deepEqual(catalogueDestination(id as keyof typeof family,locale),{kind:'internal',href:path});
      assert.equal(alternatesFor(page).at(-1)?.lang,'x-default');
    });
  });
  it('prerenders content and service-specific schema without invalid related links', {skip:process.env.VELKS_TEST_BUILD!=='1'}, () => {
    for(const id of Object.keys(family)) for(const locale of locales) for (const release of [false,true]){
      const page = ('service:'+id) as 'service:ecommerce'|'service:web3d'|'service:profile';
      const route = {id:page,locale,release};
      const html=readFileSync((release?'dist-international':previewDirectory)+localizedPath(page,locale,release)+'index.html','utf8');
      const metadata=metadataFor(route);
      assert(html.includes('<title>'+escapeHtml(metadata.title)+'</title>'));
      assert(html.includes('data-service="'+id+'"') && html.includes('class="family-flow"'));
      assert.equal(html.includes('class="service-payment"'),id!=='profile');
      assert.equal(html.includes('rel="canonical"'),release);
      assert(!html.includes('/assets/three-'));
      const graph=JSON.parse(html.match(/id="lab-structured-data">(.*?)<\/script>/)![1])['@graph'];
      assert.equal(graph[1].provider['@id'],'https://velksgroup.com/#organization');
      assert.equal(graph[2].inLanguage,locale);
      assert.equal(graph[2].name,metadata.title);
      for(const match of html.matchAll(/class="service-recommendation" href="([^"]+)"/g))
        assert(resolveRoute(match[1],release));
    }
  });
});

describe('F2-B.2 acquisition and brand services', () => {
  const registered = {
    paid:['servicos/gestao-trafego-pago','services/paid-advertising','services/publicite-digitale','servicios/publicidad-digital'],
    social:['servicos/gestao-redes-sociais','services/social-media-management','services/gestion-reseaux-sociaux','servicios/gestion-redes-sociales'],
    brand:['servicos/branding-identidade-visual','services/branding-visual-identity','services/branding-identite-visuelle','servicios/branding-identidad-visual'],
  } as const;

  it('activates only the reserved paths and shares the official locale equivalents', () => {
    for(const service of ['paid','social','brand'] as const) locales.forEach((locale,index)=>{
      const id = `service:${service}` as const;
      const path = root+'/'+localeInfo[locale].segment+'/'+registered[service][index]+'/';
      assert.equal(localizedPath(id,locale),path);
      assert.deepEqual(resolveRoute(path,false),{ id, locale, release:false, path });
      assert.deepEqual(catalogueDestination(service,locale),{kind:'internal',href:path});
      assert.equal(equivalentPath({id,locale,release:false},'fr'),root+'/fr/'+registered[service][2]+'/');
      assert.equal(alternatesFor(id).at(-1)?.href,canonicalFor(id,'en'));
    });
    for(const locale of locales) assert.equal(resolveRoute(root+'/'+localeInfo[locale].segment+'/seo/',false),null);
  });

  it('prerenders each localized experience and all valid links, commercial terms and SEO', {skip:process.env.VELKS_TEST_BUILD!=='1'}, () => {
    const sitemap = readFileSync('dist-international/sitemap.xml','utf8');
    for(const service of ['paid','social','brand'] as const) for(const locale of locales) for(const release of [false,true]){
      const id = `service:${service}` as const;
      const route = {id,locale,release};
      const path = localizedPath(id,locale,release)!;
      const html=readFileSync((release?'dist-international':previewDirectory)+path+'index.html','utf8');
      const metadata=metadataFor(route);
      assert(html.includes('<html lang="'+locale+'"') && html.includes('<title>'+escapeHtml(metadata.title)+'</title>'));
      assert(html.includes('<meta property="og:locale" content="'+metadata.ogLocale+'">'));
      assert.equal(html.match(/<h1\b/g)?.length,1);
      assert(html.includes('data-service="'+service+'"') && html.includes('acquisition-diagram'));
      assert(html.includes('/rebranding/acquisition/'+service+'-540.webp'));
      assert(!html.includes('service-crumb') && !html.includes('href="/assets/three-'));
      assert.equal(html.includes('class="service-payment"'),service==='brand');
      assert.equal(html.includes('acquisition-investment'),service==='paid');
      assert.equal(html.includes('rel="canonical"'),release);
      if(release){
        assert(sitemap.includes('<loc>'+canonicalFor(id,locale)+'</loc>'));
        for(const {lang,href} of alternatesFor(id)) assert(html.includes('hreflang="'+lang+'" href="'+href+'"'));
      } else assert(html.includes('noindex, nofollow'));
      const graph=JSON.parse(html.match(/id="lab-structured-data">(.*?)<\/script>/)![1])['@graph'];
      assert.equal(graph[1].provider['@id'],'https://velksgroup.com/#organization');
      assert.equal(graph[2].inLanguage,locale);
      assert.equal(graph[2].name,metadata.title);
      const links = [...html.matchAll(/class="service-recommendation" href="([^"]+)"/g)];
      assert.equal(links.length,4);
      for(const match of links) assert.equal(resolveRoute(match[1],release)?.locale,locale);
    }
  });
});

describe('F2-B.3 operations pages', () => {
  const slugs = {
    receptionist:['rececionista-ia','ai-receptionist','receptionniste-ia','recepcionista-ia'],
    stock:['app-estoque-ai','app-estoque-ai','app-estoque-ai','app-estoque-ai'],
    management:['apps-de-gestao','management-apps','applications-de-gestion','aplicaciones-de-gestion'],
    visualizer:['velks-ai-visualizer-3d','velks-ai-visualizer-3d','velks-ai-visualizer-3d','velks-ai-visualizer-3d'],
    custom:['apps-personalizados','custom-applications','applications-sur-mesure','aplicaciones-personalizadas'],
    menus:['menus-digitais-3d','3d-digital-menus','menus-numeriques-3d','menus-digitales-3d'],
  } as const;
  const ids = ['receptionist','stock','management','visualizer','custom','menus'] as const;
  const prefixes = ['servicos','services','services','servicios'];
  it('keeps all twenty-four requested reserved paths, localized SEO and catalogue links', () => {
    for (const service of ids) locales.forEach((locale,index) => {
      const id = `service:${service}` as const;
      const releasePath = '/'+localeInfo[locale].segment+'/'+prefixes[index]+'/'+slugs[service][index]+'/';
      assert.equal(localizedPath(id,locale),root+releasePath);
      assert.equal(resolveRoute(root+releasePath,false)?.id,id);
      assert.equal(canonicalFor(id,locale),'https://velksgroup.com'+releasePath);
      assert.deepEqual(catalogueDestination(service,locale),{kind:'internal',href:root+releasePath});
      assert.equal(alternatesFor(id).at(-1)?.href,canonicalFor(id,'en'));
    });
  });

  it('renders each local interaction and distinguishes subscription, managed and bespoke terms', {skip:process.env.VELKS_TEST_BUILD!=='1'}, () => {
    const sitemap = readFileSync('dist-international/sitemap.xml','utf8');
    const demo = ['call-demo','stock-demo','management-demo','reveal-stage','custom-demo','menu-demo'];
    for (const [index,service] of ids.entries()) for(const locale of locales) for(const release of [false,true]){
      const id = `service:${service}` as const;
      const path=localizedPath(id,locale,release)!;
      const html=readFileSync((release?'dist-international':previewDirectory)+path+'index.html','utf8');
      const metadata=metadataFor({id,locale,release});
      assert(html.includes('<html lang="'+locale+'"') && html.includes('<title>'+escapeHtml(metadata.title)+'</title>'));
      assert(html.includes('<meta property="og:locale" content="'+metadata.ogLocale+'">'));
      assert.equal(html.match(/<h1\b/g)?.length,1);
      assert(html.includes('data-service="'+service+'"') && html.includes(demo[index]));
      assert(!html.includes('website format'));
      assert(!html.includes('service-crumb') && !html.includes('href="/assets/three-'));
      assert.equal(html.includes('class="service-payment"'),['stock','management','custom'].includes(service));
      assert.equal(html.includes('service-payment-subscription'),['receptionist','visualizer','menus'].includes(service));
      if(release) {
        assert(sitemap.includes('<loc>'+canonicalFor(id,locale)+'</loc>'));
        for(const {lang,href} of alternatesFor(id)) assert(html.includes('hreflang="'+lang+'" href="'+href+'"'));
      } else assert(html.includes('noindex, nofollow') && !html.includes('rel="canonical"'));
      const graph=JSON.parse(html.match(/id="lab-structured-data">(.*?)<\/script>/)![1])['@graph'];
      assert.equal(graph[1].provider['@id'],'https://velksgroup.com/#organization');
      assert.equal(graph[2].inLanguage,locale);
      assert.equal(graph[2].name,metadata.title);
      const links = [...html.matchAll(/class="service-recommendation" href="([^"]+)"/g)];
      assert.equal(links.length,4);
      if(service==='stock') assert(links.some(([,href])=>href===localizedPath('service:receptionist',locale,release)));
      for(const [,href] of links) {
        if(href.startsWith('https:')) assert.equal(href,'https://www.velks.space/');
        else assert.equal(resolveRoute(href,release)?.locale,locale);
      }
    }
  });
});

describe('F2-C.1 commercial acceptance', () => {
  it('prerenders new billing and commercial choices across all 52 service routes', {skip:process.env.VELKS_TEST_BUILD!=='1'}, () => {
    const routes = routesFor(false).filter(route=>route.id.startsWith('service:'));
    assert.equal(routes.length,52);
    for (const {id,locale} of routes) for (const release of [false,true]) {
      const html = readFileSync((release?'dist-international':previewDirectory)+localizedPath(id,locale,release)+'index.html','utf8');
      const service=id.slice('service:'.length);
      const at = html.indexOf('class="service-invoice"');
      assert(at>0,id);
      const invoice = html.slice(at,at+1200);
      assert(invoice.includes(escapeHtml(serviceCommercialCopy[locale].billing)));
      assert(invoice.includes(escapeHtml(serviceCommercialCopy[locale].fiscal)));
      assert(!/regime fiscal aplicável|applicable tax treatment|régime fiscal applicable|régimen fiscal aplicable/.test(invoice));
      assert(!/Pagamento faseado|Staged payments|Paiement échelonné|Pago por etapas|Condições habituais|Typical terms|Conditions habituelles|Condiciones habituales/.test(html));
      const maintenance=['web','ecommerce','web3d'].includes(service);
      assert.equal(html.includes('class="service-maintenance"'),maintenance);
      if (maintenance) assert(html.includes(escapeHtml(optionalMaintenance[locale].title)));
      if (service==='brand' || service==='profile' || service==='social') {
        assert(html.includes('data-micro="'+service+'"'));
        assert(html.includes(escapeHtml(microConversionCopy[locale][service].cta)));
      }
      if (['stock','management','visualizer','custom'].includes(service)) {
        for (const option of ['licence','subscription'] as const) {
          assert(html.includes(escapeHtml(applicationContractCopy[locale][option].label)));
          assert(html.includes(escapeHtml(applicationContractCopy[locale][option].title)));
        }
      }
      if (service==='receptionist' || service==='menus') assert(html.includes('data-payment="SAAS_SUBSCRIPTION"'));
    }
  });
});

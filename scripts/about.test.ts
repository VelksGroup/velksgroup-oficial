import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { aboutCopy } from '../src/rebranding/aboutCopy';
import { aboutMeta, aboutSocialImage } from '../src/rebranding/aboutMetadata';
import { locales, productionOrigin } from '../src/rebranding/international';
import { alternatesFor, canonicalFor, localizedPath, resolveRoute } from '../src/rebranding/routes';
import { escapeHtml, headFor } from '../src/rebranding/routeMetadata';
import { institutionalImage } from '../src/rebranding/shareIdentity';
import { velksProfiles } from '../src/rebranding/velksProfiles';

test('About uses published localized routes, a dedicated social image and the established founder graph', () => {
  const slugs=['sobre','about','a-propos','nosotros'];
  for (const [index,locale] of locales.entries()) {
    for (const release of [false,true]) {
      const url=localizedPath('about',locale,release)!;
      assert(url.endsWith('/'+slugs[index]+'/'));
      const route=resolveRoute(url,release)!;
      assert.equal(route.id,'about');
      assert.equal(route.locale,locale);
      const origin=release?productionOrigin:'https://preview.example.test';
      const head=headFor(route,origin);
      assert(head.includes('property="og:image" content="'+origin+aboutSocialImage+'"'));
      assert(head.includes('name="twitter:card" content="summary_large_image"'));
      assert(head.includes(escapeHtml(aboutMeta[locale].description)));
      assert.equal(head.includes('rel="canonical"'),release);
      if (release) for (const {lang,href} of alternatesFor('about')) assert(head.includes('hreflang="'+lang+'" href="'+href+'"'));
      const schema=JSON.parse(head.match(/<script type="application\/ld\+json" id="lab-structured-data">(.*?)<\/script>/s)![1]);
      const [group,page]=schema['@graph'];
      assert.equal(group['@id'],productionOrigin+'/#organization');
      assert.deepEqual(group.founder.map(x=>[x.name,x.jobTitle]),velksProfiles.founders.map(x=>[x.name,x.role]));
      assert.equal(page['@type'],'AboutPage');
      assert.equal(page.url,origin+url);
      assert.equal(page.mainEntity['@id'],group['@id']);
      assert.deepEqual(page.about.map(x=>x['@id']),group.founder.map(x=>x['@id']));
    }
    const home=headFor(resolveRoute(localizedPath('home',locale,true)!,true)!);
    assert(home.includes(productionOrigin+institutionalImage));
  }
});

test('localized About content and links exist in initial HTML and only derivatives are served', {skip:process.env.VELKS_TEST_BUILD!=='1'},()=>{
  for(const release of [false,true]){
    const output=release?'dist-international':'dist';
    for (const locale of locales) {
      const page=localizedPath('about',locale,release)!;
      const home=localizedPath('home',locale,release)!;
      const html=readFileSync(output+page+'index.html','utf8');
      assert.equal(html.match(/<h1\b/g)?.length,1);
      assert(html.includes('<html lang="'+locale+'">'));
      assert(html.includes(escapeHtml(aboutCopy[locale].hero[0])));
      assert.match(html, /dateTime="2021"/i);
      assert.doesNotMatch(html, /dateTime="2026"|Sàrl-S/i);
      assert(html.includes(escapeHtml(aboutCopy[locale].timeline[1])));
      for(const {id,name,role} of velksProfiles.founders) {
        assert(html.includes('id="'+id+'"')&&html.includes(name)&&html.includes(escapeHtml(role)));
      }
      for(const href of [home+'#solucoes',home+'#portfolio',localizedPath('faq',locale,release),localizedPath('blog',locale,release)]) {
        assert(html.includes('href="'+href+'"'),locale+' '+href);
      }
      assert(html.includes('class="lab-footer-about-link" slot="legal-knowledge" href="'+page+'"'));
      assert(html.includes('class="lab-footer-faq-link"'));
      assert.equal(html.includes('name="robots" content="noindex, nofollow"'),!release);
      if(release){
        assert(html.includes('rel="canonical" href="'+canonicalFor('about',locale)+'"'));
        assert(readFileSync(output+'/sitemap.xml','utf8').includes('<loc>'+canonicalFor('about',locale)+'</loc>'));
      }
    }
    assert(existsSync(output+aboutSocialImage));
    assert.equal(readdirSync(output+'/brand/founders').length,4);
    assert(!readdirSync(output+'/brand/founders').some(name=>/original|proof/i.test(name)));
  }
});

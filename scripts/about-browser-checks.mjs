import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { aboutCopy } from '../src/rebranding/aboutCopy.ts';
import { aboutMeta } from '../src/rebranding/aboutMetadata.ts';
import { locales } from '../src/rebranding/international.ts';
import { localizedPath } from '../src/rebranding/routes.ts';

export async function runAboutAudit({send,call,evaluate,until,go,click,screenshot,setTouch,origin,artifact,sizes,errors}) {
  const rows=[];
  const ready=()=>until('Object.keys(document.querySelector(".lab-header") ?? {}).some(key=>key.startsWith("__reactFiber"))','shared layout hydration');
  const dismiss=async()=>{
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  };
  const align=selector=>call(async sel=>{
    const node=document.querySelector(sel);
    window.scrollTo({top:scrollY+node.getBoundingClientRect().top-28,behavior:'instant'});
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  },selector);
  const media=(theme,motion='no-preference')=>send('Emulation.setEmulatedMedia',{features:[
    {name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:motion},
  ]});

  for(const [width,height] of sizes){
    const touch=width<600;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
    setTouch(touch);
    for(const theme of ['dark','light']){
      await media(theme);
      for(const locale of locales){
        const before=errors.length;
        const proof=locale==='pt-PT' && [390,1440].includes(width);
        const suffix=width+'-'+theme+'-'+locale;
        const path=localizedPath('about',locale);
        await go(origin+localizedPath('home',locale));
        await ready();
        if(width<1000) await click('.lab-menu-toggle');
        const layout=await call((page,blog)=>{
          const links=[...document.querySelectorAll('#lab-nav > a')];
          const last=links.at(-1).getBoundingClientRect();
          const first=links[0].getBoundingClientRect();
          const controls=document.querySelector('.lab-controls').getBoundingClientRect();
          const brand=document.querySelector('.lab-brand').getBoundingClientRect();
          return {hrefs:links.map(a=>a.getAttribute('href')),about:links[4].textContent,
            fit:last.left>=0&&last.right<=innerWidth&&last.bottom<=innerHeight,
            clear:innerWidth<1000 || (last.right<controls.left && first.left>brand.right),
            endpoints:links[3].getAttribute('href')===blog&&links[4].getAttribute('href')===page};
        },path,localizedPath('blog',locale));
        assert.equal(layout.about,aboutMeta[locale].nav);
        assert.deepEqual(layout.hrefs.slice(0,3),['#solucoes','#produtos','#portfolio']);
        assert(layout.fit&&layout.clear&&layout.endpoints,JSON.stringify(layout));
        if(proof&&touch) await screenshot('menu-'+suffix);
        await click('#lab-nav > a:nth-child(5)');
        await until('location.pathname==='+JSON.stringify(path),'About destination');
        await ready();
        await evaluate('document.fonts.ready.then(()=>true)');
        await until('document.querySelector(".about-portrait img")?.naturalWidth>0','portrait decoded');
        assert.equal(await evaluate('document.documentElement.lang'),locale);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        assert.equal(await evaluate('document.querySelector("h1").textContent'),aboutCopy[locale].hero.join(' '));
        assert.equal(await evaluate('document.querySelectorAll("h1").length'),1);
        assert.equal(await evaluate('document.querySelector("#lab-nav a[aria-current=page]").getAttribute("href")'),path);
        assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
        const image=await call(()=>{
          const photo=document.querySelector('.about-portrait img');
          const meta=JSON.parse(document.getElementById('lab-structured-data').textContent)['@graph'];
          return {src:photo.currentSrc,alt:photo.alt,ratio:photo.naturalWidth/photo.naturalHeight,
            shared:meta[1].url,type:meta[1]['@type']};
        });
        assert.match(image.src,/velks-founders-(440|720|1120)\.webp$/);
        assert.equal(image.alt,aboutMeta[locale].alt);
        assert.equal(image.ratio,1);
        assert.equal(image.shared,origin+path);
        assert.equal(image.type,'AboutPage');
        if(proof) await screenshot('sobre-hero-'+suffix);

        await click('.about-hero .phoenix-primary');
        await until('document.querySelector("#project-configurator")?.open','About hero opens Conversion Center');
        await dismiss();
        await until('!document.querySelector("#project-configurator")?.open','hero dialog closes');
        await click('.about-close .phoenix-primary');
        await until('document.querySelector("#project-configurator")?.open','About closing action opens Conversion Center');
        await dismiss();
        await until('document.activeElement===document.querySelector(".about-close .phoenix-primary")','focus returns to closing action');
        const destinations=await call(()=>[...document.querySelectorAll('.about-actions .phoenix-whatsapp')].map(a=>({
          href:a.href,target:a.target,rel:a.rel,hasIcon:!!a.querySelector('.lab-whatsapp-mark'),
        })));
        assert.equal(destinations.length,2);
        for(const link of destinations){
          assert.match(link.href,/^https:\/\/wa\.me\/34632626550\?text=/);
          assert.equal(link.target,'_blank');
          assert(link.hasIcon && link.rel.includes('noopener'));
        }
        const rel=await call(()=>[...document.querySelectorAll('.about-related a')].map(a=>a.getAttribute('href')));
        const home=localizedPath('home',locale);
        assert.deepEqual(rel,[home+'#solucoes',home+'#portfolio',localizedPath('faq',locale),localizedPath('blog',locale)]);
        await until('!!document.querySelector(".lab-footer-about-link").assignedSlot && !!document.querySelector(".lab-footer-faq-link").assignedSlot','footer links render in existing slot');

        await align('.about-junction');
        await until('document.querySelector(".about-junction").hasAttribute("data-entered")','complementarity motion is activated on entry');
        await media(theme,'reduce');
        await until('document.querySelector(".lab-quantum").dataset.quantumMode==="static"','reduced motion Quantum Field');
        assert.equal(await evaluate('getComputedStyle(document.querySelector(".about-junction-mark"),"::before").animationName'),'none');
        await media(theme);
        if(proof){
          await align('.about-founders');
          await screenshot('sobre-fundadores-'+suffix);
          await align('.about-presence');
          await screenshot('sobre-presenca-'+suffix);
        }
        if(locale==='pt-PT'){
          await align('.lab-header');
          const time=await evaluate('performance.timeOrigin');
          await click('.lab-language summary');
          await click('.lab-language a[lang="fr"]');
          await until('location.pathname==='+JSON.stringify(localizedPath('about','fr')),'localized About URL');
          assert.equal(await evaluate('window.performance.timeOrigin'),time);
          assert.equal(await evaluate('document.querySelector("h1").textContent'),aboutCopy.fr.hero.join(' '));
          assert.equal(await evaluate('document.querySelector("meta[property=\'og:image:alt\']").content'),aboutMeta.fr.alt);
        }
        assert.deepEqual(errors.slice(before),[],suffix);
        rows.push({width,height,locale,theme,route:path,portrait:image.src});
      }
      await writeFile(join(artifact,'about-report.json'),JSON.stringify(rows,null,2));
      console.log(width,theme,rows.length,'About groups passed');
    }
  }
}

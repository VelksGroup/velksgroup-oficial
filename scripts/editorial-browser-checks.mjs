import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { locales } from '../src/rebranding/international.ts';
import { articlePath, localizedPath } from '../src/rebranding/routes.ts';
import { seedArticles } from '../server/editorial/seed.ts';

export async function runEditorialAudit({send,call,evaluate,until,go,click,screenshot,setTouch,origin,artifact,sizes,remote,errors}) {
  const results=[];
  const settled=()=>until('Object.keys(document.querySelector(".lab-header") ?? {}).some(key=>key.startsWith("__reactFiber"))','shared layout hydration');
  const check=(width,locale,theme)=>call((viewport,language,mode)=>{
    const root=document.querySelector('#lab-root');
    return Boolean(root && document.documentElement.scrollWidth<=viewport && document.documentElement.lang===language
      && document.documentElement.dataset.velksTheme===mode && document.querySelectorAll('h1').length===1);
  },width,locale,theme);
  const capture=process.env.VELKS_EDITORIAL_CAPTURE==='1';
  const suffix=process.env.VELKS_EDITORIAL_VIEW==='1';
  for(const [width,height] of sizes){
    const touch=width<600;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
    setTouch(touch);
    for(const theme of ['dark','light']){
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'reduce'}]});
      for(const locale of locales){
        const base=localizedPath('blog',locale);
        const name=width+'-'+theme+'-'+locale;
        const saved=capture && locale==='pt-PT' && [390,1440].includes(width);
        const count=errors.length;
        if(suffix) {
          await go(origin+localizedPath('home',locale));
          await settled();
          if(saved) await screenshot('home-'+name);
          if(width<1000) await click('.lab-menu-toggle');
          assert.equal(await call(()=>{
            const a=[...document.querySelectorAll('#lab-nav > a')];
            return a[3].textContent.trim()==='Blog' && a[2].hash==='#portfolio' && a[3].getBoundingClientRect().bottom<=innerHeight;
          }),true);
          if(saved && width<1000) await screenshot('menu-'+name);
          await click('#lab-nav > a:nth-child(4)');
          await until('location.pathname.endsWith("/blog/")','localized header navigation');
        }else await go(origin+base);
        await settled();
        assert(await check(width,locale,theme));
        assert.equal(await evaluate('document.querySelector(".insights-intro h1").textContent'),'VELKS Insights');
        assert.equal(await evaluate('document.querySelectorAll(".insights-card").length'),7);
        await until('document.querySelector(".insights-feature img").naturalWidth>0','feature cover');
        if(saved) await screenshot('blog-'+name);
        if(locale==='pt-PT' && width===390){
          await click('.insights-filters input[name=q]');
          await send('Input.insertText',{text:'fardamento'});
          await call(()=>{document.querySelector('.insights-filters select').value='brand';});
          const searchDocument=await evaluate('performance.timeOrigin');
          await click('.insights-filters button');
          await until('performance.timeOrigin !== '+searchDocument+' && document.readyState !== "loading" && location.search.includes("fardamento")','server-side search document');
          const matches=await evaluate('[...document.querySelectorAll(".insights-card")].map(card=>card.getAttribute("href"))');
          assert.deepEqual(matches.toSorted(),[
            articlePath(locale,'fardamento-personalizado'),
            articlePath(locale,'bordado-estampagem-logotipo-fardamento'),
          ].toSorted());
          await go(origin+base+'?q=velks-no-matching-result');
          assert.equal(await evaluate('!!document.querySelector(".insights-empty")'),true);
        }
        for(const article of seedArticles.filter(a=>a.locale===locale)){
          const path=articlePath(locale,article.slug);
          await go(origin+path);
          await settled();
          assert(await check(width,locale,theme));
          await until('document.querySelector(".insights-hero img").naturalWidth>0','article cover');
          assert.equal(await evaluate('document.querySelector(".insights-article h1").textContent'),article.title);
          assert.equal(await evaluate('document.querySelectorAll(".insights-sources li").length'),article.sources.length);
          assert.equal(await evaluate('document.querySelectorAll(".insights-grid a").length'),3);
          assert.equal(await evaluate('performance.getEntriesByType("resource").some(x=>/HeroEmblem|ServiceFamilyPages|\\/three-|\\/rebranding\\/operations\\//.test(x.name))'),false);
          const translated=seedArticles.find(a=>a.groupId===article.groupId && a.locale==='fr');
          assert.equal(await evaluate('document.querySelector(".lab-language a[lang=fr]").getAttribute("href")'),articlePath('fr',translated.slug));
          if(saved) {
            await screenshot(article.groupId+'-'+name);
            await click('.insights-action a');
            await until('document.querySelector("#project-configurator")?.open','contextual Conversion Center');
            if (['profile','management'].includes(article.cta)) await evaluate('document.querySelector("#project-configurator [aria-controls=project-digital]").click()');
            if (['signage','stationery'].includes(article.cta)) await evaluate('document.querySelector("#project-configurator [aria-controls=project-physical]").click()');
            assert.equal(await call(id=>document.querySelector('#project-configurator input[value="'+id+'"]')?.checked,article.cta),true);
          }
        }
        assert.deepEqual(errors.slice(count),[],name);
        results.push({width,height,theme,locale,pages:1+seedArticles.filter(article=>article.locale===locale).length});
        await writeFile(join(artifact,'report.json'),JSON.stringify(results,null,2));
      }
      console.log(width,theme,results.length,'Insights groups OK');
    }
  }
  if (process.env.VELKS_EDITORIAL_PANEL_PROOF==='1' && !remote) {
    await go(origin+'/rebranding-preview/admin/editorial/');
    const assign=(selector,value)=>call((sel,content)=>{document.querySelector(sel).value=content;},selector,value);
    await assign('#editorial-login input[name=email]',process.env.VELKS_EDITORIAL_LOCAL_EMAIL);
    await assign('#editorial-login input[name=password]',process.env.VELKS_EDITORIAL_LOCAL_PASSWORD);
    await click('#editorial-login button');
    await until('!!document.querySelector("#editorial-editor") && document.querySelectorAll("#editorial-articles button").length>=12','protected publisher login');
    await assign('#editorial-import textarea',await readFile('docs/VELKS_EDITORIAL_IMPORT.example.json','utf8'));
    await click('#editorial-import button:not([type])');
    await until('document.querySelector("#editorial-message")?.textContent==="Importação validada."','protected import');
    const draft=await evaluate('[...document.querySelectorAll("#editorial-articles button")].find(b=>b.textContent.includes("Registo de teste editorial"))?.textContent');
    assert(draft.includes('draft'));
    assert.equal((await fetch(origin+'/rebranding-preview/pt/blog/piloto-editorial/')).status,404);
    await assign('[name=find]','Registo de teste editorial');
    await call(()=>document.querySelector('[name=find]').dispatchEvent(new Event('input')));
    await screenshot('panel-policy');
    await call(async()=>{scrollTo(0,0);await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));});
    await screenshot('panel-draft');
  }
  if (remote) {
    await go(origin+'/rebranding-preview/pt/blog/artigo-inexistente/');
    assert.equal(await evaluate('document.querySelector(".insights h1")?.textContent'),'Artigo não encontrado');
  }
}

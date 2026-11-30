import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { locales } from '../src/rebranding/international.ts';
import { localizedPath } from '../src/rebranding/routes.ts';

export async function runReleaseAudit({send,call,evaluate,until,go,click,screenshot,setTouch,origin,artifact,sizes,errors}) {
  const rows=[];
  const ready=()=>until('Object.keys(document.querySelector(".lab-header") ?? {}).some(key=>key.startsWith("__reactFiber"))','hydration');
  const close=async()=>{
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await until('!document.querySelector("#project-configurator")?.open','clear Conversion Center');
  };
  for(const [width,height] of sizes) {
    const touch=width<600;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
    setTouch(touch);
    for(const theme of ['dark','light']) {
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for(const locale of locales) {
        const before=errors.length;
        const suffix=width+'-'+theme+'-'+locale;
        const proof=locale==='pt-PT' && [390,1440].includes(width);
        await go(origin+localizedPath('home',locale));
        await ready();
        if(width<1000) await click('.lab-menu-toggle');
        const cta=width<1000 ? '.lab-mobile-contact' : '.lab-header-contact';
        const style=await call(selector=>{
          const button=document.querySelector(selector);
          const style=getComputedStyle(button);
          return {gradient:style.backgroundImage,icons:button.querySelectorAll('svg').length,
            arrow:!!button.querySelector('.lucide-arrow-up-right'),
            sweep:getComputedStyle(button,'::before').animationName,href:button.hasAttribute('href')};
        },cta);
        assert.match(style.gradient,/6, 117, 76/);
        assert.equal(style.icons,1);
        assert(style.arrow && !style.href);
        assert.equal(style.sweep,'velks-cta-sweep');
        if(proof) await screenshot('header-'+suffix);
        await click(cta);
        await until('document.querySelector("#project-configurator")?.open','green header CTA opens Conversion Center');
        await close();

        await go(origin+localizedPath('service:social',locale));
        await ready();
        for(let index=0;index<6;index++){
          await click('.acquisition-flow[data-flow-presentation=social] .acquisition-nodes li:nth-child('+(index+1)+') button');
          const position=await call(i=>{
            const flow=document.querySelector('.acquisition-flow[data-flow-presentation=social]');
            const nodes=[...flow.querySelectorAll('.acquisition-nodes li')].map(node=>node.getBoundingClientRect());
            const diagram=flow.querySelector('.acquisition-diagram').getBoundingClientRect();
            const text=document.querySelector('#acquisition-detail-'+i);
            const detail=text.getBoundingClientRect();
            return {nodes:nodes.length,hidden:text.hidden,bottom:Math.max(diagram.bottom,...nodes.map(rect=>rect.bottom)),
              top:detail.top,end:detail.bottom,next:document.querySelector('.acquisition-modes').getBoundingClientRect().top,wide:document.documentElement.scrollWidth};
          },index);
          assert.equal(position.nodes,6);
          assert.equal(position.hidden,false);
          if(width<=700) assert(position.top>=position.bottom-1 && position.end<=position.next,JSON.stringify({suffix,index,position}));
          assert(position.wide<=width);
        }
        if(proof) {
          await call(async ()=>{
            const target=document.querySelector('.acquisition-flow');
            scrollTo({top:scrollY+target.getBoundingClientRect().top-18,behavior:'instant'});
            await new Promise(resolve=>setTimeout(resolve,480));
          });
          await screenshot('redes-sociais-'+suffix);
        }

        await go(origin+localizedPath('faq',locale));
        await ready();
        assert.equal(await evaluate('document.querySelectorAll(".velks-faq details").length'),45);
        assert.equal(await evaluate('document.querySelectorAll("h1").length'),1);
        assert.equal(await evaluate('document.documentElement.lang'),locale);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
        if(proof) await screenshot('faq-'+suffix);
        await click('#faq-velks summary');
        assert.equal(await evaluate('document.querySelector("#faq-velks").open'),true);
        const category = async value => {
          if(width>740) {
            await click('.velks-faq-categories button:'+(value==='all'?'first-child':'nth-child(2)'));
            return;
          }
          await call(index=>{
            const select=document.querySelector('.velks-faq-category-select');
            if (getComputedStyle(select).display==='none') throw Error('Mobile category unavailable');
            select.selectedIndex=index;
            select.dispatchEvent(new Event('change',{bubbles:true}));
          },value==='all'?0:1);
        };
        await category('identity');
        await until('document.querySelectorAll(".velks-faq details").length===3','FAQ category filters results');
        await category('all');
        await click('.velks-faq input');
        await send('Input.insertText',{text:'zzvelkssemresultadozz'});
        await until('document.querySelectorAll(".velks-faq details").length===0','FAQ search is live');
        assert.equal(await evaluate('document.querySelector(".lab-footer-faq-link").getAttribute("href")'),localizedPath('faq',locale));
        await until('!!document.querySelector(".lab-footer-faq-link")?.assignedSlot','FAQ is placed with legal navigation');
        const footer=await call(()=>{
          const root=document.querySelector('#rodape').shadowRoot;
          const badge=root.querySelector('a.lab-footer-zaask');
          const links=[...root.querySelectorAll('a')].map(a=>a.href);
          const legal=[...root.querySelectorAll('.footer-legal button')];
          return { profile: badge.href, target: badge.target, rel: badge.rel, links, legal: legal.length,
            afterLinkedIn: badge.previousElementSibling?.href?.includes('linkedin.com/company/') };
        });
        assert.equal(footer.profile,'https://www.zaask.pt/user/grupovelks');
        assert.equal(footer.target,'_blank');
        assert.equal(footer.rel,'noopener noreferrer');
        assert.equal(footer.afterLinkedIn,true);
        const footerRoot='document.querySelector("#rodape").shadowRoot';
        const widget=footerRoot+'.querySelector(".lab-footer-zaask img")';
        await until(widget + '?.naturalWidth > 0','official Zaask image renders without consent');
        const badge=await evaluate('['+widget+'.src,new URL('+widget+'.currentSrc).pathname,'+widget+'.width,'+widget+'.height,'+widget+'.alt]');
        assert.deepEqual(badge.slice(0,4),['https://www.zaask.pt/widget?user=1097706&widget=pro-findme','/api/zaask-widget',141,45]);
        assert.match(badge[4],/VELKS Group.*Zaask/);
        assert.equal(await evaluate('performance.getEntriesByType("resource").some(r=>new URL(r.name).hostname==="www.zaask.pt")'),false);
        if (proof && process.env.VELKS_ZAASK_VISUAL === '1') {
          await evaluate(widget+'.scrollIntoView({block:"center",behavior:"instant"})');
          await screenshot('zaask-'+suffix);
        }
        assert(footer.links.includes('tel:+351920539008') && footer.links.includes('mailto:velksgroup@gmail.com'));
        assert(footer.links.some(href=>href.startsWith('https://wa.me/33761569686?text=')));
        assert(footer.links.some(href=>href.startsWith('https://wa.me/34632626550?text=')));
        assert.equal(footer.legal,6);
        for(let i=0;i<6;i++) {
          await call(index=>{
            const root=document.querySelector('#rodape').shadowRoot;
            [...root.querySelectorAll('.footer-legal button')][index].click();
          },i);
          await until('document.querySelector("#rodape").shadowRoot.querySelector(".footer-legal-dialog")?.open','localized legal dialog');
          const content=await evaluate('(()=>{const dialog='+footerRoot+'.querySelector(".footer-legal-dialog");return [dialog.textContent.trim(),!!dialog.querySelector("input[type=checkbox]"),dialog.scrollWidth-dialog.clientWidth]})()');
          assert(content[0].length>150);
          assert.equal(content[1],false);
          assert(content[2]<=1,suffix+' legal dialog clips horizontally');
          if (i===0) assert.match(content[0],/12/);
          if (i===1) assert.match(content[0],/180.*Zaask/s);
          if (i===2) assert.match(content[0],/SaaS/);
          if (i===4) assert.match(content[0],/Lucca Farias Gagliardi/);
          if (i===5) assert.match(content[0],/2021.*CEO & Founder.*CTO & Co-Founder/s);
          await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
          await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
          await until('!document.querySelector("#rodape").shadowRoot.querySelector(".footer-legal-dialog")?.open','legal dialog closes');
        }
        assert.deepEqual(errors.slice(before),[],suffix);
        rows.push({width,height,theme,locale,socialSteps:6,header:'green Conversion Center',faq:45});
      }
      await writeFile(join(artifact,'report.json'),JSON.stringify(rows,null,2));
      console.log(width,theme,rows.length,'F4 release groups');
    }
  }
}

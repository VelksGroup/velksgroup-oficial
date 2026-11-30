import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { locales } from '../src/rebranding/international.ts';
import { localizedPath } from '../src/rebranding/routes.ts';
import { microConversionCopy } from '../src/rebranding/microConversionCopy.ts';

const targets = [
  ['home', [
    ['homepage-hero', '.lab-actions'],
    ['homepage-phoenix', '.lab-phoenix .phoenix-actions'],
  ]],
  ['service:brand', [
    ['landing-cta', '.service-conversion .phoenix-actions'],
    ['branding-fluxo', '.acquisition-flow'],
    ['branding-modalidades', '.acquisition-modes > .service-reel-panel'],
    ['branding-materiais', '[data-micro="brand"]'],
  ]],
  ['service:social', [
    ['social-fluxo', '.acquisition-flow'],
    ['social-configurador', '[data-micro="social"]'],
  ]],
  ['service:profile', [['perfil-mensal', '[data-micro="profile"]']]],
];

export async function runCTAWaveAudit({ send, call, evaluate, until, go, click, screenshot, setTouch, origin, artifact, sizes, errors }) {
  const baseline = process.env.VELKS_CTA_WAVE_BASELINE==='1';
  const results=[];
  const position = selector => call(async sel=>{
    const node=document.querySelector(sel);
    if(!node) throw new Error('Missing '+sel);
    const rect=node.getBoundingClientRect();
    window.scrollTo({top:window.scrollY+rect.top-(innerWidth<600?63:90),behavior:'instant'});
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    return node.getBoundingClientRect().top;
  },selector);
  for (const [width,height] of sizes) {
    const touch=width<600;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
    setTouch(touch);
    for(const theme of ['dark','light']){
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for(const locale of (baseline || process.env.VELKS_CTA_WAVE_CAPTURE_ONLY==='1' ? ['pt-PT'] : locales)){
        for(const [id,sections] of targets){
          const errorsBefore=errors.length;
          await go(origin+localizedPath(id,locale));
          await until('Object.keys(document.querySelector(".lab-header") ?? {}).some(key=>key.startsWith("__reactFiber"))','shared layout hydration '+id);
          assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
          assert.equal(await evaluate('document.documentElement.scrollWidth'),width,id+' '+locale);
          for(const [name,selector] of sections){
            await position(selector);
            const fit = await call(sel=>{
              const el=document.querySelector(sel);
              const boxes=[el,...el.querySelectorAll('button,a,label,select')].map(n=>n.getBoundingClientRect());
              return boxes.every(b=>b.left>=-1&&b.right<=innerWidth+1);
            },selector);
            assert(fit,name+' '+width+' '+locale);
            if(locale==='pt-PT' && [390,1440].includes(width)) await screenshot(name+'-'+width+'-'+theme);
          }
          if (!baseline) {
            await verifyWave({id,width,theme,locale,send,call,evaluate,until,click,position,screenshot});
            assert.deepEqual(errors.slice(errorsBefore),[],id+' '+locale+' '+theme);
          }
        }
        results.push({width,height,theme,locale,pages:targets.length});
      }
      await writeFile(join(artifact,'report.json'),JSON.stringify(results,null,2));
      console.log(width,theme,results.length,'CTA wave groups');
    }
  }
}



async function verifyWave({id,width,theme,locale,send,call,evaluate,until,click,position,screenshot}) {
  const main = id==='home' ? '.lab-actions .lab-primary' : '.service-conversion .phoenix-primary';
  const direct = id==='home' ? '.lab-phoenix .phoenix-whatsapp' : '.service-conversion .phoenix-whatsapp';
  const secondary = id==='home' ? '.lab-actions .lab-secondary' : '.service-scroll-link';
  const action = await call((primary,secondaryAction,whatsapp)=>{
    const one=document.querySelector(primary);
    const two=document.querySelector(secondaryAction);
    const three=document.querySelector(whatsapp);
    const styles=[one,two,three].map(el=>{
      const s=getComputedStyle(el), rect=el.getBoundingClientRect();
      const range=document.createRange();
      range.selectNodeContents(el);
      return {height:el.offsetHeight,width:rect.width,gradient:s.backgroundImage,radius:parseFloat(s.borderTopLeftRadius),
        lines:s.whiteSpace,contentFits:[...range.getClientRects()].every(b=>b.left>=rect.left-1 && b.right<=rect.right+1)};
    });
    return {styles,primaryMotion:getComputedStyle(one,'::before').animationName,
      secondaryMotion:getComputedStyle(two,'::before').animationName,
      directMotion:getComputedStyle(three,'::before').animationName,direct:three.href,
      headerBackground:getComputedStyle(document.querySelector('.lab-header-contact')).backgroundImage};
  },main,secondary,direct);
  for(const style of action.styles){
    assert(style.height>=51.5 && style.radius>=style.height/2 && style.width<=width && style.contentFits, JSON.stringify({id,locale,width,style}));
    assert.equal(style.lines,'normal');
  }
  assert.match(action.styles[0].gradient,/255, 240, 184/);
  assert.match(action.styles[1].gradient,/121, 68, 223/);
  assert.match(action.styles[2].gradient,/6, 117, 76/);
  assert.match(action.headerBackground,/6, 117, 76/);
  assert.match(action.direct,/^https:\/\/wa\.me\/34632626550\?text=/);
  assert.equal(action.primaryMotion,'velks-cta-sweep');
  assert.equal(action.secondaryMotion,'none');
  assert.equal(action.directMotion,'velks-cta-sweep');

  const checkMotion=locale==='pt-PT' && width===390 && theme==='dark' && id==='home';
  if(checkMotion){
    await position('.lab-actions');
    const phases=[0,360,700,1060,1380];
    const states=[];
    for(const phase of phases){
      const state=await call(async time=>{
        const element=document.querySelector('.lab-actions .lab-primary');
        const sweep=element.getAnimations({subtree:true}).find(animation=>animation.animationName==='velks-cta-sweep');
        if(!sweep) throw new Error('No active CTA sweep');
        sweep.pause();
        sweep.currentTime=time;
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        return {transform:getComputedStyle(element,'::before').transform,width:element.offsetWidth,height:element.offsetHeight};
      },phase);
      states.push(state);
      await screenshot('brilho-'+String(phase).padStart(4,'0'));
    }
    assert(new Set(states.map(x=>x.transform)).size>=4);
    assert(new Set(states.map(x=>x.width+'-'+x.height)).size===1);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'reduce'}]});
    await until('getComputedStyle(document.querySelector(".lab-actions .lab-primary"),"::before").animationName==="none"','reduced motion CTA');
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
  }
  if(id==='home'){
    await click(main);
    await until('document.querySelector("#project-configurator")?.open','home opens Conversion Center');
    assert.equal(await evaluate('document.querySelector(".project-submit").disabled'),true);
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await until('!document.querySelector("#project-configurator")?.open','escape closes Conversion Center');
    return;
  }
  if(id==='service:brand'||id==='service:social'){
    const presentation=id.slice(8);
    const buttons='[data-flow-presentation="'+presentation+'"] .acquisition-nodes button';
    assert.equal(await evaluate('document.querySelectorAll('+JSON.stringify(buttons)+').length'),presentation==='brand'?5:6);
    await click('[data-flow-presentation="'+presentation+'"] .acquisition-nodes li:nth-child(3) button');
    assert.equal(await evaluate('document.querySelector("#acquisition-detail-2").hidden'),false);
    assert.equal(await evaluate('document.querySelectorAll(".acquisition-flow-detail p:not([hidden])").length'),1);
    if(locale==='pt-PT' && [390,1440].includes(width)){
      await position('.acquisition-flow');
      await screenshot(presentation+'-fluxo-selecionado-'+width+'-'+theme);
    }
  }
  if(id==='service:brand'){
    const selector='.acquisition-modes';
    const sticky=await call(sel=>document.querySelector(sel).hasAttribute('data-fit'),selector);
    if(sticky){
      for(const [ratio,stage] of [[.05,0],[.52,1],[.94,2],[.1,0]]){
        await call((sel,fraction)=>{
          const track=document.querySelector(sel);
          const panel=track.firstElementChild;
          const pin=parseFloat(getComputedStyle(panel).top);
          const start=scrollY+track.getBoundingClientRect().top-pin;
          scrollTo({top:start+(track.offsetHeight-panel.offsetHeight)*fraction,behavior:'instant'});
        },selector,ratio);
        try {
          await until('Number(document.querySelector(".acquisition-modes").dataset.stage)==='+stage,'reversible Branding reel '+width+' '+locale);
        } catch(error) {
          const bounds=await call(sel=>{
            const track=document.querySelector(sel);
            const panel=track.firstElementChild;
            return { y:scrollY,top:track.getBoundingClientRect().top,pin:getComputedStyle(panel).top,travel:track.offsetHeight-panel.offsetHeight,fit:track.hasAttribute('data-fit'),stage:track.dataset.stage };
          },selector);
          throw Error(error.message+' '+JSON.stringify(bounds));
        }
        if(locale==='pt-PT' && [390,1440].includes(width)) await screenshot('branding-reel-'+stage+'-'+width+'-'+theme);
      }
    }
    const card='[name="brand-material"][value="other"]';
    await click(card);
    assert(await evaluate('document.querySelector("[name=brand-other]")?.type==="text"'));
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});
    assert.equal(await evaluate('document.querySelectorAll("[name=brand-material]:checked").length'),1);
  }
  if(id==='service:social'){
    assert.equal(await evaluate('document.querySelectorAll(".commercial-channels label").length'),6);
    assert.equal(await evaluate('document.querySelectorAll(".commercial-channels input:checked").length'),0);
    await click('.commercial-channels input[value="Instagram"]');
    await click('.commercial-channels input[value="TikTok"]');
    await click('[name="social-frequency"][value="4"]');
    assert.equal(await evaluate('document.querySelectorAll(".commercial-channels input:checked").length'),2);
    assert(await evaluate('document.querySelector("[name=social-other]")?.type==="text"'));
    await until('[...document.querySelectorAll(".channel-mark img")].every(img=>img.complete&&img.naturalWidth>0)','channel mark assets');
    assert.equal(await evaluate('document.querySelectorAll(".channel-mark img").length'),6);
    assert.equal(await evaluate('getComputedStyle(document.querySelector("input[value=X] + .channel-mark")).backgroundColor'),'rgb(20, 19, 24)');
  }
  if(id==='service:profile'){
    await click('.profile-care-options button:nth-child(3)');
    assert.equal(await evaluate('document.querySelector(".profile-care-visual").dataset.detail'),'2');
    assert.equal(await evaluate('document.querySelectorAll(".profile-care-options [aria-pressed=true]").length'),1);
    const href=await evaluate('document.querySelector("[data-micro=profile] .commercial-whatsapp").href');
    assert.equal(new URL(href).searchParams.get('text'),microConversionCopy[locale].profile.message);
  }
}

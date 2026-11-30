import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { routesFor } from '../src/rebranding/routes.ts';

const flowSelector = '.website-flow-map,.family-flow-links,.acquisition-diagram';
const flowRoutes = routesFor(false).filter(route => route.id.startsWith('service:'));
const sizes = [[320,568],[360,640],[390,844],[393,852],[412,915],[430,932],[768,1024],[844,390],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]];

async function checkDemonstration({ id,width,evidence,prefix,touch,click,until,evaluate,call,send,screenshot }) {
  if (id==='menus') {
    await call(()=>document.querySelector('.menu-dish-photo').scrollIntoView({block:'center',behavior:'instant'}));
    if (process.env.VELKS_DISABLE_WEBGL==='1') {
      await until('document.querySelector(".menu-viewer")?.dataset.model==="static"','WebGL fallback');
      await until('document.querySelector(".menu-dish-photo img").naturalWidth>0','fallback image');
      assert.equal(await evaluate('getComputedStyle(document.querySelector(".menu-dish-photo img")).visibility'),'visible');
      return 'photographic fallback';
    }
    const active='.menu-viewer[data-model="active"] canvas';
    const angle=()=>evaluate('Number(document.querySelector('+JSON.stringify(active)+')?.dataset.angle)');
    await until('document.querySelector('+JSON.stringify(active)+')?.dataset.angle!==undefined','visible WebGL model '+prefix);
    const first=await angle();
    await until('Number(document.querySelector('+JSON.stringify(active)+').dataset.angle)!=='+first,'automatic dish rotation');
    if(evidence) await screenshot(prefix+'-dish-a');
    await click('.menu-model-controls button:nth-child(2)');
    const paused=await angle();
    await delay(220);
    assert.equal(await angle(),paused,'pause stops dish');
    await click('.menu-model-controls button:last-child');
    await until('Math.abs(Number(document.querySelector('+JSON.stringify(active)+').dataset.angle)-'+paused+')>20','manual dish rotation');
    if(evidence) await screenshot(prefix+'-dish-b');
    if (touch && [390,844].includes(width)) {
      const {x,y}=await call(selector=>{
        const rect=document.querySelector(selector).getBoundingClientRect();
        return {x:rect.x+rect.width*.32,y:rect.y+rect.height*.37};
      },active);
      const beforeDrag=await angle();
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(const dx of [12,25,43,62]) await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y}]});
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert(Math.abs((await angle())-beforeDrag)>35,'touch rotates dish manually');
      await delay(100);
      const beforeScroll=await evaluate('scrollY');
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(const dy of [14,29,47,66]) await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-dy}]});
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await until('scrollY>'+ (beforeScroll+10),'vertical pan over 3D dish');
      // A tap during a fling stops the inertial scroll before activating a control.
      await call(async()=>{
        const started=performance.now();
        let previous=scrollY;
        let stableSince=started;
        while(performance.now()-started<4000){
          const now=await new Promise(requestAnimationFrame);
          if(scrollY!==previous){
            previous=scrollY;
            stableSince=now;
          }
          if(now-stableSince>=200) return;
        }
        throw Error('Touch scroll did not settle');
      });
    }
    await click('.menu-model-controls button:nth-child(2)');
    await until('document.querySelector(".menu-model-controls button:nth-child(2)").getAttribute("aria-pressed")==="false"','playback enabled before leaving the model');
    await call(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    await delay(220);
    const offscreen=await angle();
    await delay(220);
    assert.equal(await angle(),offscreen,'rotation pauses offscreen');
    await call(()=>document.querySelector('.menu-dish-photo').scrollIntoView({block:'center',behavior:'instant'}));
    await until('Number(document.querySelector('+JSON.stringify(active)+').dataset.angle)!=='+offscreen,'rotation resumes after scrolling back');
    return 'automatic rotation, pause, reverse scroll and manual controls';
  }
  if (id==='receptionist' && evidence) {
    for(let step=1;step<=4;step++) {
      await click('.call-demo [data-demo-action]');
      await until('document.querySelector(".call-demo").dataset.step==="'+step+'"','call demonstration progress');
      if(step===2) {
        assert(await evaluate('[...document.querySelector(".call-wave").getAnimations({subtree:true})].some(a=>a.playState==="running")'));
        await screenshot(prefix+'-call-dialogue');
      }
    }
    assert.equal(await evaluate('document.querySelectorAll(".call-transcript li").length'),3);
    assert.equal(await evaluate('document.querySelectorAll(".call-handoff dd").length'),2);
    await screenshot(prefix+'-call-handoff');
    await click('.call-demo .operation-reset');
    await until('document.querySelector(".call-demo").dataset.step==="0"','example can be replayed');
    return 'four demonstration stages and replay';
  }
  return null;
}

export async function runMobileParity({send,call,evaluate,until,go,click,screenshot,setTouch,origin,artifact,errors}) {
  const baseline = process.env.VELKS_MOBILE_PARITY_BASELINE === '1';
  const exhaustive = process.env.VELKS_MOBILE_PARITY_MATRIX === '1';
  const widths = process.env.VELKS_FAMILY_WIDTH?.split(',').map(Number) ?? (baseline ? [390,1440] : [320,390,1440]);
  const ids = process.env.VELKS_FAMILY_ID?.split(',');
  const languages = process.env.VELKS_MOBILE_PARITY_LOCALES?.split(',');
  const captures = process.env.VELKS_MOBILE_PARITY_CAPTURE !== '0';
  const routes = flowRoutes.filter(route => (!ids || ids.includes(route.id.slice(8))) &&
    (languages ? languages.includes(route.locale) : exhaustive || route.locale === 'pt-PT'));
  const reportPath = join(artifact,'mobile-parity.json');
  const result = process.env.VELKS_MOBILE_PARITY_RESUME === '1'
    ? JSON.parse(await readFile(reportPath,'utf8')) : [];
  const keyOf = row => [row.service,row.width,row.height,row.theme,row.locale].join(':');
  const completed = new Set(result.map(keyOf));
  for (const [width,height] of sizes.filter(([width])=>widths.includes(width))) {
    const touch = width <= 844;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:touch ? 2 : 1,mobile:touch});
    await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
    setTouch(touch);
    for (const theme of baseline ? ['light'] : ['dark','light']) {
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for (const route of routes) {
        const id = route.id.slice(8);
        if (completed.has(keyOf({service:id,width,height,theme,locale:route.locale}))) continue;
        const prefix = [id,width,theme,route.locale].join('-');
        await go(origin + route.path);
        await until('document.querySelector(".lab-quantum")?.dataset.quantumMode==="animated"','hydrated ' + prefix);
        assert.equal(await evaluate('document.documentElement.lang'),route.locale);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        const pageWidth=await evaluate('document.documentElement.scrollWidth');
        if (pageWidth!==width) {
          const overflowing=await call(expected=>{
            return [...document.querySelectorAll('#lab-root *')].filter(element=>{
              const box=element.getBoundingClientRect();
              return box.width>10 && (box.right>expected+1 || element.scrollWidth>element.clientWidth+8) && getComputedStyle(element).position!=='fixed';
            }).map(element=>[element.tagName,element.getAttribute('class'),Math.round(element.getBoundingClientRect().right),element.scrollWidth,element.clientWidth])
              .sort((a,b)=>b[2]-a[2]).slice(0,10);
          },width);
          assert.equal(pageWidth,width,prefix+' document overflow '+JSON.stringify(overflowing));
        }
        if (touch) assert.equal(await evaluate('matchMedia("(pointer: coarse) and (hover: none)").matches'),true,prefix);
        await evaluate('document.fonts.ready.then(()=>true)');
        if (id==='menus' && !baseline) {
          const startup=await call(()=>({
            atTop:scrollY<1, below:document.querySelector('.menu-dish').getBoundingClientRect().top>innerHeight+92,
            requested:performance.getEntriesByType('resource').some(e=>/MenuDishViewer-/.test(e.name)),
          }));
          if (startup.atTop && startup.below) assert.equal(startup.requested,false,'3D viewer deferred until its block '+prefix);
        }
        const initial = await call(async selector=>{
          const flow = document.querySelector(selector);
          for (let y=0; y<flow.getBoundingClientRect().top+scrollY-innerHeight; y+=innerHeight*.68) {
            scrollTo({top:y,behavior:'instant'});
            await new Promise(resolve=>requestAnimationFrame(resolve));
          }
          flow.scrollIntoView({block:'center',behavior:'instant'});
          return { nodes:flow.querySelectorAll('button').length, heading:flow.closest('.family-flow,.website-flow').querySelector('h2').textContent };
        },flowSelector);
        await until('document.querySelector('+JSON.stringify(flowSelector)+')?.hasAttribute("data-running")','flow enters viewport '+prefix);
        const inspect = ()=>call(selector=>{
          const flow=document.querySelector(selector);
          const nodes=[...flow.querySelectorAll('button')].map(element=>{
            const rect=element.getBoundingClientRect();
            const css=getComputedStyle(element);
            return rect.width>=36 && rect.height>=40 && rect.left>=-1 && rect.right<=innerWidth+1 &&
              css.display!=='none' && css.visibility==='visible' && +css.opacity>.5;
          });
          const svg=flow.querySelector('.acquisition-wire');
          const lines=[...flow.querySelectorAll('.acquisition-wire-base,.acquisition-mobile-wire,.family-flow-connector,.website-connection-base')]
            .filter(el=>{
              const rect=el.getBoundingClientRect();
              const shape=el instanceof SVGPathElement;
              return (shape ? (rect.width>0 || rect.height>0) && el.getTotalLength()>0 : rect.width>0 && rect.height>0) &&
                getComputedStyle(el).visibility==='visible' && el.getClientRects().length>0;
            });
          const rect=flow.getBoundingClientRect();
          const animations=flow.getAnimations({subtree:true}).filter(a=>a.playState==='running');
          const landing=document.querySelector('.service-experience');
          const scriptBytes=performance.getEntriesByType('resource')
            .filter(entry=>new URL(entry.name).origin===location.origin && entry.name.endsWith('.js'))
            .reduce((total,entry)=>total+entry.encodedBodySize,0);
          const visibleErrors=landing.scrollWidth>innerWidth+1;
          return { nodes, svg:svg && getComputedStyle(svg).display, links:lines.length,
            width:Math.round(rect.width), height:Math.round(rect.height), top:Math.round(rect.top),
            left:rect.left, right:rect.right, bottom:rect.bottom, lcp:window.auditMetrics.lcp, cls:window.auditMetrics.cls, scriptBytes, visibleErrors,
            animations:animations.map(a=>[a.animationName,Math.round(a.currentTime)]), presses:flow.querySelectorAll('[aria-pressed=true]').length };
        },flowSelector);
        if(!baseline) await until('document.querySelector('+JSON.stringify(flowSelector)+').getAnimations({subtree:true}).some(a=>a.playState==="running" && a.currentTime>34)','flow paints an animation frame '+prefix);
        const first=await inspect();
        const evidence=captures && route.locale==='pt-PT' && [390,1440].includes(width);
        const crop = evidence ? await call(box=>{
          const x=Math.max(0,Math.floor(box.left)), y=Math.max(0,Math.floor(box.top));
          return {x,y:y+scrollY,width:Math.min(innerWidth,Math.ceil(box.right))-x,height:Math.min(innerHeight,Math.ceil(box.bottom))-y,scale:1};
        },first) : undefined;
        const firstImage=evidence ? await screenshot(prefix+'-a',crop) : null;
        if(evidence) await delay(880);
        if(!baseline) {
          const clocks=JSON.stringify(first.animations);
          const selector=JSON.stringify(flowSelector);
          await until('document.querySelector('+selector+').getAnimations({subtree:true}).some(a=>'+clocks+
            '.some(([name,ms])=>name===a.animationName && a.currentTime>ms+24))','flow animation advances '+prefix);
        }
        const second=await inspect();
        if(evidence) {
          const secondImage=await screenshot(prefix+'-b',crop);
          if(!baseline) assert.notEqual(firstImage,secondImage,prefix+' frames have changed pixels');
        }
        if(!baseline) {
          assert(initial.nodes>=4,prefix);
          assert(first.nodes.every(Boolean) && !first.visibleErrors,prefix+' node size, overflow or visibility');
          assert(first.links>=initial.nodes-1,prefix+' disconnected paths');
          assert(first.top<height && first.top+first.height>0,prefix+' outside screen');
          assert(first.animations.some(([name,time])=>second.animations.some(([other,now])=>name===other && now>time)),prefix+' flow clock');
          const last=flowSelector.split(',').map(selector=>selector+' button[aria-controls]').join(',');
          const target=await call(selector=>[...document.querySelectorAll(selector)].find(node=>node.getAttribute('aria-pressed')==='false').getAttribute('aria-controls'),last);
          const button='button[aria-controls="'+target+'"]';
          await click(button);
          await until('document.querySelector('+JSON.stringify(button)+').getAttribute("aria-pressed")==="true"','flow is interactive '+prefix);
          assert(await call(id=>!document.getElementById(id).hidden,target),prefix+' selected detail visible');
          assert.equal((await inspect()).presses,1,prefix);
          await call(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
          await until('!document.querySelector('+JSON.stringify(flowSelector)+').hasAttribute("data-running")','flow exits '+prefix);
          await call(selector=>document.querySelector(selector).scrollIntoView({block:'center',behavior:'instant'}),flowSelector);
          await until('document.querySelector('+JSON.stringify(flowSelector)+').hasAttribute("data-running")','flow restarts '+prefix);
        }
        const extras=evidence || process.env.VELKS_DISABLE_WEBGL==='1';
        const demo=!baseline && extras ? await checkDemonstration({id,width,evidence,prefix,touch,click,until,evaluate,call,send,screenshot}) : null;
        if (!baseline && extras) {
          const direct = await call(()=>[...document.querySelectorAll('.service-experience a[href^="https://wa.me/"]')].map(anchor=>{
            const url=new URL(anchor.href);
            const style=getComputedStyle(anchor);
            return { destination:url.pathname, message:url.searchParams.get('text'), fill:style.backgroundImage,
              sweep:getComputedStyle(anchor,'::before').animationDuration, mark:!!anchor.querySelector('img,svg') };
          }));
          assert(direct.length>=1,prefix+' WhatsApp action');
          assert(direct.every(action=>action.destination==='/34632626550' && action.message &&
            action.fill.includes('rgb(6, 117, 76)') && action.sweep==='2.8s' && action.mark),prefix+' direct green WhatsApp');
          if(id==='stock') {
            assert.equal(await evaluate('document.querySelectorAll(".service-related li a").length'),4,prefix+' four published recommendations');
            if(evidence) {
              await call(()=>document.querySelector('.service-related').scrollIntoView({block:'start',behavior:'instant'}));
              await screenshot(prefix+'-referencias');
            }
          }
        }
        result.push({ service:id,url:origin+route.path,width,height,theme,locale:route.locale,touch,...initial,first,second,demo });
        await writeFile(reportPath,JSON.stringify(result,null,2));
        console.log(prefix, 'nodes',initial.nodes,'visible paths',first.links,'animations',first.animations.length);
      }
    }
  }
  if(!baseline) {
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'},{name:'prefers-reduced-motion',value:'reduce'}]});
    for(const route of routes.filter(route=>route.locale==='pt-PT')) {
      await go(origin+route.path);
      await call(selector=>document.querySelector(selector).scrollIntoView({block:'center',behavior:'instant'}),flowSelector);
      assert.equal(await call(selector=>document.querySelector(selector).getAnimations({subtree:true}).length,flowSelector),0,route.id+' reduced motion');
      assert(await call(selector=>!!document.querySelector(selector).querySelector('[aria-pressed="true"]'),flowSelector));
    }
  }
  assert.deepEqual(errors,[]);
}

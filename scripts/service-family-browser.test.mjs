import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';
import { runCommercialAudit } from './commercial-browser-checks.mjs';
import { runEditorialAudit } from './editorial-browser-checks.mjs';
import { runCTAWaveAudit } from './cta-wave-browser-checks.mjs';
import { runReleaseAudit } from './f4-browser-checks.mjs';
import { runAboutAudit } from './about-browser-checks.mjs';

import { runMobileParity } from './mobile-parity-browser-checks.mjs';

const remote = process.env.VELKS_WEBSITES_PREVIEW;
const token = process.env.VERCEL_OIDC_TOKEN;
if (remote) {
  assert.match(remote, /^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  assert(token, 'Use the linked Vercel CLI for authenticated tests');
}
const artifact = resolve(process.env.VELKS_WEBSITES_ARTIFACT ?? '.npm-cache/f2-b1-family');
const wave=process.env.VELKS_FAMILY_SUITE==='cta-wave';
const about=process.env.VELKS_FAMILY_SUITE==='about';
const sizes = (remote ? [[390,844],[1440,900]] : wave || about ? [[360,800],[390,844],[430,932],[768,1024],[1024,768],[1280,600],[1366,768],[1440,900],[1920,1080]] : [[360,800],[390,844],[768,1024],[1280,600],[1366,625],[1440,900],[1920,1080]])
  .filter(([width]) => !process.env.VELKS_FAMILY_WIDTH || process.env.VELKS_FAMILY_WIDTH.split(',').includes(String(width)));
await mkdir(artifact, { recursive:true });
const profile = await mkdtemp(join(artifact,'chrome-'));
const outDir = process.env.VELKS_FAMILY_DIST;
const server = remote ? null : await preview({
  mode:'velks-preview',
  build:outDir ? {outDir} : undefined,
  preview:{ host:'127.0.0.1',port:0 },
});
const origin = remote ?? 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = spawn(process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new','--remote-debugging-port=0','--no-first-run','--hide-scrollbars','--disable-background-networking','--enable-unsafe-swiftshader',
  '--user-data-dir=' + profile,'about:blank',
  ...(process.env.VELKS_DISABLE_WEBGL==='1' ? ['--disable-webgl'] : []),
], { windowsHide:true,stdio:'ignore' });
let socket;
const pending = new Map();
const report = [], errors = [];
let frameLog;
let touchInput = false;
let id = 0;
function send(method, params = {}) {
  return new Promise((resolve,reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(new Error('Chrome timeout ' + method)); }, 30000);
    pending.set(key, entry => {
      clearTimeout(timer);
      if (entry.error) reject(new Error(method + ': ' + entry.error.message));
      else resolve(entry.result);
    });
    socket.send(JSON.stringify({ id:key,method,params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise:true, returnByValue:true });
  assert(!result.exceptionDetails, result.exceptionDetails?.exception?.description ?? 'Runtime.evaluate error');
  return result.result.value;
}
const call = (fn, ...args) => evaluate('(' + fn.toString() + ')(' + args.map(arg => JSON.stringify(arg)).join(',') + ')');
async function until(expression, label) {
  for (let i = 0; i < 125; i++) {
    if (await evaluate(expression)) return;
    await delay(55);
  }
  throw Error('Timed out: ' + label);
}
async function go(url) {
  const previous = await evaluate('performance.timeOrigin');
  await send('Page.navigate',{ url });
  await until('document.readyState !== "loading" && performance.timeOrigin !== ' + previous,'navigation');
}
async function point(selector) {
  return call(async sel => {
    const node = document.querySelector(sel);
    if (!node) throw Error(sel);
    node.scrollIntoView({ block:'center',behavior:'instant' });
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    const box = node.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x,y);
    return { x, y, fit:box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth,
      unblocked:hit === node || node.contains(hit), hit:hit?.tagName + '.' + hit?.className };
  },selector);
}
async function click(selector) {
  const { x,y,fit,unblocked,hit } = await point(selector);
  assert(fit, 'Visible target ' + selector);
  assert(unblocked, 'Blocked tap on ' + selector + ' by ' + hit);
  if (touchInput) {
    await send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{x,y}] });
    await send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] });
    return;
  }
  await send('Input.dispatchMouseEvent',{ type:'mousePressed',x,y,button:'left',clickCount:1 });
  await send('Input.dispatchMouseEvent',{ type:'mouseReleased',x,y,button:'left',clickCount:1 });
}
async function screenshot(name, clip) {
  const shot = await send('Page.captureScreenshot',{ format:'png',fromSurface:true, clip });
  await writeFile(join(artifact,name + '.png'),Buffer.from(shot.data,'base64'));
  return shot.data;
}

async function dragDivider(filename) {
  await click('.reveal-stage');
  const track=await call(()=>{
    const box=document.querySelector('.reveal-stage').getBoundingClientRect();
    return {x:box.left+box.width/2,y:box.top+box.height/2,delta:box.width*.22};
  });
  if(touchInput){
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:track.x,y:track.y}]});
    await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:track.x+track.delta,y:track.y}]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x:track.x,y:track.y,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:track.x+track.delta,y:track.y,buttons:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:track.x+track.delta,y:track.y,button:'left',clickCount:1});
  }
  await until('Number(document.querySelector(".reveal-stage input").value)>56 && Number(document.querySelector(".reveal-stage input").value)<99','dragging the comparison divider');
  await screenshot(filename+'-comparison');
}

async function verticalComparisonScroll(){
  const {x,y,fit,unblocked}=await point('.reveal-stage');
  assert(fit && unblocked);
  const start=await evaluate('scrollY');
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(const dy of [16,32,48,64,80,96]){
    await delay(30);
    await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-dy}]});
  }
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until('scrollY > '+(start+15),'native vertical scroll over comparison');
}

try {
  let port;
  for (let i = 0; !port && i < 100; i++) {
    port = await readFile(join(profile,'DevToolsActivePort'),'utf8').then(s => s.split(/\s+/)[0], () => delay(100));
  }
  assert(port, 'Chrome did not start');
  const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok,bad) => {
    socket.addEventListener('open',ok,{once:true});
    socket.addEventListener('error',bad,{once:true});
  });
  socket.addEventListener('message', ({ data }) => {
    const event = JSON.parse(data);
    if (event.id) { pending.get(event.id)?.(event); pending.delete(event.id); }
    if (event.method === 'Fetch.requestPaused') {
      const { requestId, request } = event.params;
      const headers = Object.entries({ ...request.headers,'x-vercel-trusted-oidc-idp-token':token }).map(([name,value]) => ({ name,value }));
      void send('Fetch.continueRequest',{ requestId,headers }).catch(error => {
        if (!error.message.includes('Invalid InterceptionId')) errors.push(error.message);
      });
    }
    if (event.method === 'Runtime.exceptionThrown') errors.push(event.params.exceptionDetails.exception?.description ?? event.params.exceptionDetails.text);
    if (event.method === 'Runtime.consoleAPICalled' && event.params.type==='error') {
      errors.push(event.params.args.map(arg=>arg.value ?? arg.description).join(' '));
    }
    if (event.method === 'Network.loadingFailed' && !event.params.canceled && event.params.type === 'Script') errors.push(event.params.errorText);
    if (event.method === 'Page.screencastFrame') {
      frameLog?.push({ jpeg:event.params.data,time:event.params.metadata.timestamp });
      void send('Page.screencastFrameAck',{ sessionId:event.params.sessionId }).catch(()=>{});
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  if (remote) await send('Fetch.enable',{ patterns:[{ urlPattern:origin + '/*' }] });
  await send('Page.addScriptToEvaluateOnNewDocument',{ source:`window.auditMetrics = { lcp:null,cls:0,interaction:null };
    const watch = (type, use, options = {}) => {
      if (PerformanceObserver.supportedEntryTypes.includes(type)) new PerformanceObserver(list => list.getEntries().forEach(use)).observe({type,buffered:true,...options});
    };
    watch('largest-contentful-paint', entry => auditMetrics.lcp = entry.startTime);
    watch('layout-shift', entry => { if (!entry.hadRecentInput) auditMetrics.cls += entry.value; });
    watch('event', entry => { if (entry.interactionId) auditMetrics.interaction = Math.max(auditMetrics.interaction ?? 0, entry.duration); },{durationThreshold:16});` });

  if (process.env.VELKS_FAMILY_SUITE==='mobile-parity') {
    await runMobileParity({send,call,evaluate,until,go,click,screenshot,setTouch:enabled=>{touchInput=enabled;},origin,artifact,errors});

  } else {

  const finalRelease=process.env.VELKS_FAMILY_SUITE==='f4-release';
  if (finalRelease) await runReleaseAudit({send,call,evaluate,until,go,click,screenshot,setTouch:enabled=>{touchInput=enabled;},origin,artifact,sizes,errors});

  if (about) await runAboutAudit({send,call,evaluate,until,go,click,screenshot,
    setTouch:enabled=>{touchInput=enabled;},origin,artifact,sizes,errors});

  if (wave) await runCTAWaveAudit({send,call,evaluate,until,go,click,screenshot,
    setTouch:enabled=>{touchInput=enabled;},origin,artifact,sizes,errors});

  const editorial=process.env.VELKS_FAMILY_SUITE==='editorial';
  if (editorial) await runEditorialAudit({send,call,evaluate,until,go,click,screenshot,
    setTouch:enabled=>{touchInput=enabled;},origin,artifact,sizes,remote,errors});

  const commercial=process.env.VELKS_FAMILY_SUITE==='commercial';
  if (commercial) await runCommercialAudit({ send, call, evaluate, until, go, point,
    click, screenshot, setTouch:enabled=>{ touchInput=enabled; },
    origin, artifact, sizes, remote, errors });

  const acquisition=process.env.VELKS_FAMILY_SUITE==='acquisition';
  const operations=process.env.VELKS_FAMILY_SUITE==='operations';
  const diagrams=acquisition || operations;
  const specifications=operations ? {
    receptionist:['servicos/rececionista-ia','services/ai-receptionist','services/receptionniste-ia','servicios/recepcionista-ia'],
    stock:['servicos/app-estoque-ai','services/app-estoque-ai','services/app-estoque-ai','servicios/app-estoque-ai'],
    management:['servicos/apps-de-gestao','services/management-apps','services/applications-de-gestion','servicios/aplicaciones-de-gestion'],
    visualizer:['servicos/velks-ai-visualizer-3d','services/velks-ai-visualizer-3d','services/velks-ai-visualizer-3d','servicios/velks-ai-visualizer-3d'],
    custom:['servicos/apps-personalizados','services/custom-applications','services/applications-sur-mesure','servicios/aplicaciones-personalizadas'],
    menus:['servicos/menus-digitais-3d','services/3d-digital-menus','services/menus-numeriques-3d','servicios/menus-digitales-3d'],
  } : acquisition ? {
    paid:['servicos/gestao-trafego-pago','services/paid-advertising','services/publicite-digitale','servicios/publicidad-digital'],
    social:['servicos/gestao-redes-sociais','services/social-media-management','services/gestion-reseaux-sociaux','servicios/gestion-redes-sociales'],
    brand:['servicos/branding-identidade-visual','services/branding-visual-identity','services/branding-identite-visuelle','servicios/branding-identidad-visual'],
  } : {
    ecommerce:['servicos/e-commerce','services/ecommerce','services/e-commerce','servicios/e-commerce'],
    web3d:['servicos/websites-3d','services/3d-websites','services/sites-web-3d','servicios/sitios-web-3d'],
    profile:['servicos/google-business-profile','services/google-business-profile','services/google-business-profile','servicios/google-business-profile'],
  };
  const language=['pt-PT','en','fr','es'];
  const segments=['pt','en','fr','es'];
  const routeOf=(id,index)=>'/rebranding-preview/'+segments[index]+'/'+specifications[id][index]+'/';
  const ids=Object.keys(specifications).filter(x=>!process.env.VELKS_FAMILY_ID || process.env.VELKS_FAMILY_ID.split(',').includes(x));
  const capture=process.env.VELKS_WEBSITES_RECORD==='1';
  const close=async()=>{
    await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await until('!document.querySelector("#project-configurator").open','dialog closed');
  };
  const catalogueOnly = process.env.VELKS_FAMILY_CATALOGUE_ONLY === '1';
  if (!about && !finalRelease && !wave && !editorial && !commercial && !catalogueOnly) for(const [width,height] of sizes){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<600,maxTouchPoints:1});
    touchInput = diagrams && width < 600 && process.env.VELKS_FAMILY_NATIVE_TOUCH === '1';
    for(const theme of ['dark','light']){
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for (const service of ids) for(let index=0;index<language.length;index++){
        await go(origin+routeOf(service,index));
        await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "animated"','hydrated layout');
        await evaluate('document.fonts.ready.then(()=>true)');
        assert.equal(await evaluate('document.documentElement?.lang'),language[index]);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        assert.equal(await evaluate('document.querySelector(".service-family").dataset.service'),service);
        assert.equal(await evaluate('document.querySelectorAll("h1").length'),1);
        assert.equal(await evaluate('document.documentElement.scrollWidth'),width);
        await until('document.querySelector(".family-hero-art img").naturalWidth>0','responsive hero');
        const hardware=await call(()=>{
          const viewer=document.querySelector('.menu-dish');
          return {loaded:performance.getEntriesByType('resource').some(entry=>/three-/.test(entry.name)),
            dishNearby:viewer && viewer.getBoundingClientRect().top<=innerHeight+92};
        });
        if(service!=='menus' || !hardware.dishNearby) assert.equal(hardware.loaded,false,'viewer should be lazy');
        const evidence=index===0 && [390,1440].includes(width);
        const filename=service+'-'+width+'-'+theme;
        if(evidence) await screenshot(filename+'-hero');
        const recording=capture && evidence && width===1440 && theme==='dark';
        if(recording){
          frameLog=[];
          await send('Page.startScreencast',{format:'jpeg',quality:70,maxWidth:900,maxHeight:700,everyNthFrame:2});
        }
        const traversal=await call(async (recording, full)=>{
          const footer=document.querySelector('#rodape');
          const end=recording || full ? document.documentElement.scrollHeight-innerHeight : footer.getBoundingClientRect().top+scrollY;
          const frames=recording?100:full?24:12;
          const begin=performance.now();
          let bad=0;
          for(let i=0;i<=frames;i++){
            scrollTo({top:end*i/frames,behavior:'instant'});
            await new Promise(resolve=>requestAnimationFrame(resolve));
            if(document.documentElement.scrollWidth>innerWidth+1 || !document.elementsFromPoint(innerWidth/2,innerHeight/2).length)bad++;
            if(recording)await new Promise(resolve=>setTimeout(resolve,40));
          }
          return {bad,meanFrameMs:(performance.now()-begin)/frames};
        },recording,operations);
        assert.equal(traversal.bad,0);
        const traces=await call(async()=>{
          const results=[];
          for(const selector of ['.family-compare','.family-modes']){
            const reel=document.querySelector(selector);
            const panel=reel.firstElementChild;
            const states=[];
            if(reel.hasAttribute('data-fit')){
              for(const f of [-.13,.10,.56,.89,.56,.10]){
                const target=()=>reel.getBoundingClientRect().top+scrollY-Number.parseFloat(getComputedStyle(panel).top)
                  +(reel.offsetHeight-panel.offsetHeight)*f;
                const expected=f<.19?0:f>.81?(selector==='.family-compare'?1:2):1;
                for(let attempt=0;attempt<4;attempt++){
                  const y=target();
                  scrollTo({top:y,behavior:'instant'});
                  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
                  if(Math.abs(scrollY-target())<3 && Number(reel.dataset.stage)===expected)break;
                }
                const box=panel.getBoundingClientRect();
                if(f>=0)states.push([Number(reel.dataset.stage),box.y>=0 && box.bottom<=innerHeight+1]);
              }
            }
            results.push({pinned:reel.hasAttribute('data-fit'),states});
          }
          return results;
        });
        for(const [kind,row] of traces.entries()){
          if(row.pinned){
            assert.deepEqual(row.states.map(x=>x[0]),kind===0?[0,1,1,1,0]:[0,1,2,1,0]);
            assert(row.states.every(x=>x[1]));
          }
        }
        await click('.family-compare-copy > div:nth-child(2) button');
        await until('document.querySelector(".family-compare").dataset.stage === "1"','manual comparison');
        if(service==='web3d' && index===0 && width===1440){
          await until('!!document.querySelector(".family-chair[data-model=active] canvas")','real WebGL model');
          await call(()=>{
            const [rotation,zoom]=document.querySelectorAll('.family-chair-controls input');
            const assign=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
            for(const [element,value] of [[rotation,125],[zoom,110]]){
              assign.call(element,value);element.dispatchEvent(new Event('input',{bubbles:true}));
            }
            const finish=document.querySelector('.family-chair-controls select');
            finish.value='walnut';finish.dispatchEvent(new Event('change',{bubbles:true}));
          });
          assert.equal(await evaluate('document.querySelector(".family-chair-controls select").value'),'walnut');
        }
        if(operations){
          if(service==='visualizer'){
            await click('.reveal-stage');
            const changed=await call(()=>{
              const input=document.querySelector('.reveal-stage input');
              input.focus();
              return !input.disabled;
            });
            assert(changed);
            await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'End',code:'End',windowsVirtualKeyCode:35});
            await send('Input.dispatchKeyEvent',{type:'keyUp',key:'End',code:'End',windowsVirtualKeyCode:35});
            await until('document.querySelector(".reveal-stage input").value==="100"','image comparison moved');
          } else if(service==='menus'){
            await click('.menu-categories button:nth-child(2)');
            await until('document.querySelector(".menu-demo").dataset.item==="1"','menu category');
          } else {
            await click('[data-demo-action]');
            if(service==='stock') {
              await until('document.querySelector(".stock-demo output").value==="13"','stock in');
              await click('.stock-demo .operation-controls button:nth-child(2)');
              await until('document.querySelector(".stock-demo output").value==="12"','stock out');
            } else {
              const steps=service==='receptionist'?4:2;
              for(let i=1;i<steps;i++) await click('[data-demo-action]');
              await until('document.querySelector(".operation-demo").dataset.step==="'+steps+'"','example completed');
            }
          }
        }
        if(evidence){await delay(270);await screenshot(filename+'-comparison');}
        if(diagrams) {
          const count = operations ? (['management','menus'].includes(service)?5:6) : service==='paid' ? 7 : service==='social' ? 6 : 5;
          assert.equal(await evaluate('document.querySelectorAll(".acquisition-nodes li").length'),count);
          const separated = await call(()=>{
            const boxes=[...document.querySelectorAll('.acquisition-nodes button')].map(button=>button.getBoundingClientRect());
            return boxes.every((a,index)=>boxes.slice(index+1).every(b=>
              a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top));
          });
          assert(separated,'Flow steps must have separate click targets');
          await click('.acquisition-nodes li:nth-child('+count+') button');
          await until('document.querySelector(".acquisition-flow-detail p:not([hidden])").id==="acquisition-detail-'+(count-1)+'"','flow explanation');
          assert.equal(await evaluate('!!document.querySelector(".acquisition-investment")'),service==='paid');
          await click('.family-compare-copy > div:first-child button');
          await until('document.querySelector(".family-compare").dataset.stage === "0"','reverse manual comparison');
          await click('.acquisition-nodes li:nth-child(2) button');
        } else {
          await click('.family-flow-links li:nth-child(2) button');
          await until('document.querySelector(".family-flow-description p:not([hidden])").id==="family-flow-1"','flow description');
        }
        if(evidence)await screenshot(filename+'-flow');
        await click('.service-conversion .phoenix-primary');
        await until('document.querySelector("#project-configurator").open','conversion');
        if(['web3d','profile','social','stock','management','visualizer','custom','menus'].includes(service)) await evaluate('document.querySelector("#project-configurator [aria-controls=project-digital]").click()');
        await until('document.querySelector("#project-digital input[value='+service+']")?.checked','service preselected');

        assert.equal(await evaluate('!!document.querySelector(".project-mode-summary")'),false,'scroll must not commit a mode');
        await close();
        await click('input[name=family-mode][value="1"]');
        await until('document.querySelector(".family-modes").dataset.stage==="1"','manual commercial mode');
        if(evidence)await screenshot(filename+'-mode');
        if(diagrams && index===0 && width===1440 && theme==='light'){
          await call(()=>document.querySelector('input[name="family-mode"][value="2"]').focus({preventScroll:true}));
          await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
          await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
          await until('document.querySelector(".family-modes").dataset.stage==="2"','keyboard modality');
        }
        await click('.service-conversion .phoenix-primary');
        await until('document.querySelector("#project-configurator").open && !!document.querySelector(".project-mode-summary")','intent persisted');
        if(diagrams && index===0 && width===390 && theme==='dark') {
          await call(()=>{
            window.open = url => { window.auditRequest = String(url); return null; };
            const input=document.querySelector('#project-configurator input[name="project-name"]');
            const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
            set.call(input,'Ateliê Saúde & Co');
            input.dispatchEvent(new Event('input',{bubbles:true}));
          });
          await click('.project-submit');
          const lead=new URL(await evaluate('window.auditRequest'));
          assert.equal(lead.origin+lead.pathname,'https://wa.me/34632626550');
          assert.match(lead.searchParams.get('text'),/Ateliê Saúde & Co/);
          assert.match(lead.searchParams.get('text'),/Modalidade: /);
          const display=await evaluate('document.querySelector(".project-mode-summary").textContent');
          assert(lead.searchParams.get('text').includes(display.trim()));
        }
        await close();
        const whatsapp=new URL(await evaluate('document.querySelector(".service-conversion .phoenix-whatsapp").href'));
        assert.equal(whatsapp.origin+whatsapp.pathname,'https://wa.me/34632626550');
        assert.match(whatsapp.searchParams.get('text'),/VELKS Group/);
        assert.equal(await evaluate('document.querySelectorAll(".service-payment li").length'),['profile','paid','social'].includes(service)?0:2);
        const links=await evaluate('[...document.querySelectorAll(".service-recommendation[href]")].map(a=>a.getAttribute("href"))');
        assert(links.length>0 && links.every(href=>href.startsWith('/rebranding-preview/'+segments[index]+'/') || (operations && href==='https://www.velks.space/')));
        if(operations) {
          assert.equal(links.length,service==='stock' && process.env.VELKS_OPERATION_WAVE==='a' ? 2 : 4);
          assert.equal(await evaluate('document.querySelectorAll(".operation-page .service-recommendation[href^=https][target=_blank]").length'),['receptionist','management'].includes(service)?1:0);
          const localPhotos=await evaluate('performance.getEntriesByType("resource").map(r=>r.name).filter(path=>path.includes("/rebranding/operations/"))');
          assert(localPhotos.every(path=>path.includes('/'+service+'-') || (service==='visualizer' && path.includes('/renovated-')) || (service==='menus' && path.includes('/menufood-'))));
        }
        if(acquisition) {
          assert.equal(links.length,4);
          assert.equal(await evaluate('document.querySelector(".service-conversion .phoenix-whatsapp").target'),'_blank');
          assert.equal(await evaluate('document.querySelectorAll(".acquisition-scene img").length'),1);
          const art = await evaluate('[...document.querySelectorAll(".acquisition-service img")].map(img=>img.currentSrc).filter(src=>src.includes("/acquisition/"))');
          assert(art.every(href=>href.includes('/'+service+'-') || href.includes(service==='social'?'/editorial-':'/creative-')));
        }
        if(evidence){
          await call(()=>document.querySelector('.service-related').scrollIntoView({block:'center',behavior:'instant'}));
          await screenshot(filename+'-outro');
        }
        if(operations && service==='visualizer' && evidence && !touchInput) await dragDivider(filename);
        if(recording){
          await send('Page.stopScreencast');
          await writeFile(join(artifact,service+'-frames.json'),JSON.stringify(frameLog));
          frameLog=undefined;
        }
        if(index===0 && width===390 && theme==='light'){
          const instance=await evaluate('performance.timeOrigin');
          await click('.lab-language summary');
          await click('.lab-language a[lang=fr]');
          await until('document.documentElement?.lang === "fr"','localized navigation');
          assert.equal(await evaluate('performance.timeOrigin'),instance);
          assert.equal(await evaluate('location.pathname'),routeOf(service,2));
          await evaluate('history.back()');
          await until('document.documentElement?.lang==="pt-PT" && location.pathname==='+JSON.stringify(routeOf(service,0)),'back');
          await send('Page.reload');
          await until('document.documentElement?.lang==="pt-PT" && performance.timeOrigin !== '+instance,'reload');
          await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'reduce'}]});
          await until('document.querySelector(".lab-quantum")?.dataset.quantumMode==="static" && !document.querySelector(".service-reel[data-fit]")','reduced motion');
          await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
        }
        const metrics=await evaluate('window.auditMetrics');
        if(operations && service==='visualizer' && evidence && touchInput) {
          // Isolate gestures so Chrome's emulation cannot suppress a subsequent tap.
          const openComparison=async()=>{
            await go(origin+routeOf(service,index));
            await until('document.querySelector(".lab-quantum")?.dataset.quantumMode==="animated"','visualizer pointer tests');
          };
          await openComparison();
          await verticalComparisonScroll();
          await openComparison();
          await dragDivider(filename);
        }
        report.push({service,index,width,height,theme,traces,traversal,metrics});
        await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2));
        console.log(filename,language[index],'OK');
      }
    }
  }
  if(catalogueOnly) await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  if(!wave && !editorial && !commercial && (sizes.length || catalogueOnly)){
    for(let index=0;index<language.length;index++){
      await go(origin+'/rebranding-preview/'+segments[index]+'/');
      await until('!!document.querySelector(".lab-header")?.dataset.headerContext','home');
      await click('.showroom-catalogue-link');
      if(operations && !process.env.VELKS_OPERATION_WAVE){
        const destinations=await evaluate('[...document.querySelectorAll("dialog[open] [data-service-id] > a.showroom-offer")].map(link=>[link.getAttribute("href"),link.target,getComputedStyle(link.querySelector("svg:last-child")).color])');
        assert.equal(destinations.length,14);
        assert.equal(new Set(destinations.map(([href])=>href)).size,14);
        assert.deepEqual(destinations.filter(([href])=>href.startsWith("https:")).map(([href,target])=>[href,target]),[["https://www.velks.space/","_blank"]]);
        assert(destinations.every(([, ,colour])=>/rgb\((64, 156, 255|0, 95, 204)\)/.test(colour)));
        assert.equal(await evaluate('document.querySelector("dialog[open] .showroom-portfolio a").getAttribute("href")'),'#portfolio');
        assert.equal(destinations.filter(([href])=>href.startsWith('/rebranding-preview/'+segments[index]+'/')).length,13);
      }
      for(const service of ids){
        const selector='dialog[open] a.showroom-offer[href="'+routeOf(service,index)+'"]';
        await until('!!document.querySelector('+JSON.stringify(selector)+')','blue catalogue arrow');
        const colour=await call(sel=>getComputedStyle(document.querySelector(sel+' svg:last-child')).color,selector);
        assert.match(colour,/rgb\((64, 156, 255|0, 95, 204)\)/);
      }
      const path=routeOf(ids[0],index);
      await click('dialog[open] a.showroom-offer[href="'+path+'"]');
      await until('location.pathname==='+JSON.stringify(path)+' && !!document.querySelector(".service-family")','catalogue to service');
    }
  }
  assert.deepEqual(errors,[]);
  }
} finally {
  socket?.close();
  browser.kill();
  await server?.close();
}

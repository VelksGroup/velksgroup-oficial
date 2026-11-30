import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

const remote = process.env.VELKS_WEBSITES_PREVIEW;
const token = process.env.VERCEL_OIDC_TOKEN;
if (remote) {
  assert.match(remote, /^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  assert(token, 'Use the linked Vercel CLI for authenticated tests');
}
const artifact = resolve(process.env.VELKS_WEBSITES_ARTIFACT ?? '.npm-cache/f2-a-websites');
const capture = process.env.VELKS_WEBSITES_RECORD === '1';
const routes = [
  ['pt-PT','pt','servicos/websites', 'A sua empresa merece ser encontrada.'],
  ['en','en','services/websites', 'Your business deserves to be found.'],
  ['fr','fr','services/sites-web', 'Votre entreprise mérite d’être trouvée.'],
  ['es','es','servicios/sitios-web', 'Tu empresa merece que la encuentren.'],
];
const pathFor = ([, segment, slug]) => '/rebranding-preview/' + segment + '/' + slug + '/';
const sizes = (remote ? [[390,844],[1440,900]] : [[360,800],[390,844],[768,1024],[1280,600],[1366,625],[1440,900],[1920,1080]])
  .filter(([width]) => !process.env.VELKS_WEBSITES_WIDTH || process.env.VELKS_WEBSITES_WIDTH.split(',').includes(String(width)));
await mkdir(artifact, { recursive:true });
const profile = await mkdtemp(join(artifact,'chrome-'));
const server = remote ? null : await preview({ mode:'velks-preview', preview:{ host:'127.0.0.1',port:0 } });
const origin = remote ?? 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = spawn(process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new','--remote-debugging-port=0','--no-first-run','--hide-scrollbars','--disable-background-networking',
  '--user-data-dir=' + profile,'about:blank',
], { windowsHide:true,stdio:'ignore' });
let socket;
const pending = new Map();
const report = [], errors = [];
let frameLog;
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
  await send('Input.dispatchMouseEvent',{ type:'mousePressed',x,y,button:'left',clickCount:1 });
  await send('Input.dispatchMouseEvent',{ type:'mouseReleased',x,y,button:'left',clickCount:1 });
}
async function screenshot(name) {
  const shot = await send('Page.captureScreenshot',{ format:'png',fromSurface:true });
  await writeFile(join(artifact,name + '.png'),Buffer.from(shot.data,'base64'));
}
const activeFlow = '.website-flow-current p:not([hidden])';
const body = '.service-experience';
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
  for (const [width,height] of sizes) {
    await send('Emulation.setDeviceMetricsOverride',{ width,height,deviceScaleFactor:1,mobile:width<600 });
    await send('Emulation.setTouchEmulationEnabled',{ enabled:width<600,maxTouchPoints:1 });
    for (const theme of ['dark','light']) {
      await send('Emulation.setEmulatedMedia',{ features:[{ name:'prefers-color-scheme',value:theme },{ name:'prefers-reduced-motion',value:'no-preference' }] });
      for (const route of routes) {
        const [lang,segment,,heading] = route;
        await go(origin + pathFor(route));
        await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "animated"', 'hydration and Quantum Field');
        assert.equal(await evaluate('document.documentElement?.lang'),lang);
        assert.equal(await evaluate('document.querySelector("h1").textContent'),heading);
        assert.equal(await evaluate('document.querySelectorAll("h1").length'),1);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        assert.equal(await evaluate('document.documentElement.scrollWidth'),width);
        await evaluate('document.fonts.ready.then(()=>true)');
        await until('document.querySelector(".website-device-scene img").naturalWidth > 0','hero WebP');
        assert.equal(await evaluate('document.querySelector(".service-crumb, .service-hero .service-kicker, .website-demo-label")'),null);
        assert.equal(await evaluate('document.querySelectorAll(".service-recommendation").length'),4);
        assert.equal(await evaluate('document.querySelectorAll(".service-recommendation[href]").length'),4);
        assert((await evaluate('document.querySelector(".lab-brand").getAttribute("href")')).startsWith('/rebranding-preview/' + segment + '/'));
        assert.equal(await evaluate('document.querySelectorAll(".service-payment li").length'),2);
        const evidence = segment === 'pt' && [390,1440].includes(width);
        if (evidence) await screenshot('hero-' + width + '-' + theme);
        const record = capture && evidence && theme === 'dark';
        if (record) {
          frameLog = [];
          await send('Page.startScreencast',{ format:'jpeg',quality:72,maxWidth:width<600?390:960,maxHeight:height,everyNthFrame:2 });
          await delay(350);
        }
        const traversal = await call(async record => {
          const main = document.querySelector('.service-experience');
          const target = document.querySelector('#rodape');
          const end = record ? document.documentElement.scrollHeight - innerHeight : target.getBoundingClientRect().top + scrollY;
          const observations = [], frames = [];
          const steps = record ? 110 : 12;
          for (let index = 0; index <= steps; index++) {
            scrollTo({ top:end * index / steps,behavior:'instant' });
            await new Promise(done => requestAnimationFrame(done));
            const midpoint = document.elementsFromPoint(innerWidth / 2, innerHeight / 2);
            if (!main.isConnected || !midpoint.length || document.documentElement.scrollWidth > innerWidth + 1) observations.push(index);
            frames.push(performance.now());
            if (record) await new Promise(done => setTimeout(done,48));
          }
          scrollTo({ top:0,behavior:'instant' });
          return { observations, meanFrameMs:(frames.at(-1)-frames[0])/steps, progressRange:end };
        },!!record);
        assert.deepEqual(traversal.observations,[]);
        assert(traversal.progressRange > height);
        assert.equal(await evaluate('getComputedStyle(document.querySelector(".service-experience")).visibility'),'visible');

        await click('.service-scroll-link');
        await until('location.hash === "#website-comparison" && document.querySelector("#website-comparison").getBoundingClientRect().top <= 125','hero arrival at comparison');
        assert.equal(await evaluate('document.querySelector("#website-comparison").dataset.stage'),'0');
        const traces = await call(async () => {
          const traces = [];
          for (const selector of ['#website-comparison','.service-mode-reel']) {
            const reel = document.querySelector(selector);
            const panel = reel.querySelector('.service-reel-panel');
            const top = reel.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(panel).top);
            const travel = reel.offsetHeight - panel.offsetHeight;
            const positions = [-.14,.12,.55,.89,1.08,.55,.12];
            const samples = [];
            for (const fraction of positions) {
              scrollTo({top:top+fraction*travel,behavior:'instant'});
              await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
              const box = panel.getBoundingClientRect();
              samples.push({ stage:Number(reel.dataset.stage), progress:Number(reel.style.getPropertyValue('--reel-progress')),
                top:Math.round(box.top), bottom:Math.round(box.bottom) });
            }
            traces.push({ selector, fit:reel.hasAttribute('data-fit'), samples, travel });
          }
          return traces;
        });
        for (const [index,trace] of traces.entries()) {
          assert(trace.fit && trace.travel > 200, JSON.stringify(trace));
          const expected = index === 0 ? [0,0,1,1,1,1,0] : [0,0,1,2,2,1,0];
          assert.deepEqual(trace.samples.map(sample=>sample.stage),expected,JSON.stringify(trace));
          for (const sample of trace.samples.slice(1,4)) {
            assert(sample.top >= 0 && sample.bottom <= height,JSON.stringify(trace));
          }
        }
        const progressSamples = traces.map(({ samples }) => samples.map(({ progress }) => progress));
        assert.equal(progressSamples[0][0],0);
        assert.equal(progressSamples[0][3],1);
        await call(() => {
          const reel = document.querySelector('#website-comparison');
          scrollTo({top:reel.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(reel).scrollMarginTop),behavior:'instant'});
        });
        await until('document.querySelector("#website-comparison").dataset.stage === "0"','return to physical office');
        await until('[...document.querySelectorAll(".website-composite img")].every(img => img.naturalWidth > 0)','both responsive scenes');
        if (evidence && theme === 'dark') { await delay(250); await screenshot('comparison-physical-' + width); }
        await click('.website-compare-labels > div:nth-child(2) button');
        await until('document.querySelector("#website-comparison").style.getPropertyValue("--reel-progress") === "1"','manual digital selection');
        if (evidence && theme === 'dark') { await delay(230); await screenshot('comparison-digital-' + width); }
        await click('.website-node-1');
        assert.equal(await evaluate('document.querySelector("' + activeFlow + '").id'),'website-channel-1');
        if (evidence && theme === 'dark') await screenshot('flow-' + width);
        await until('document.querySelector(".website-flow-map").hasAttribute("data-running")','visible flow sequence');
        assert(await evaluate('getComputedStyle(document.querySelector(".website-outbound")).animationName.includes("service-outbound")'));
        await click('.service-conversion .phoenix-primary');
        await until('document.querySelector("#project-configurator").open','Conversion Center without explicit format');
        assert(await evaluate('document.querySelector("#project-digital input[value=web]").checked'));
        assert.equal(await evaluate('document.querySelector(".project-mode-summary")'),null,'Scroll selection is not commercial intent');
        await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await until('!document.querySelector("#project-configurator").open','close initial brief');
        for (const mode of ['essential','complete','custom']) {
          await click('.website-mode-selector input[value=' + mode + ']');
          assert.equal(await evaluate('document.querySelector(".website-mode-diagram").dataset.mode'),mode);
          if (evidence && theme === 'dark') { await delay(450); await screenshot('mode-' + mode + '-' + width); }
        }
        if (evidence && theme === 'dark') { await delay(360); await screenshot('modalities-' + width); }
        if (evidence) {
          await call(() => {
            document.querySelector('.service-commercial').scrollIntoView({block:'center',behavior:'instant'});
          });
          await screenshot('commercial-' + width + '-' + theme);
          await call(() => {
            const footer = document.querySelector('#rodape');
            scrollTo({top:footer.getBoundingClientRect().top + scrollY - innerHeight*.65,behavior:'instant'});
          });
          await screenshot('footer-seam-' + width + '-' + theme);
        }
        const direct = await evaluate('document.querySelector("#service-conversion .phoenix-whatsapp").href');
        const whatsapp = new URL(direct);
        assert.equal(whatsapp.origin + whatsapp.pathname,'https://wa.me/34632626550');
        assert.match(whatsapp.searchParams.get('text'),/VELKS Group/);

        await call(() => { window.open = url => { window.auditWhatsApp = url; return null; }; });
        await click('.service-conversion .phoenix-primary');
        await until('document.querySelector("#project-configurator").open','Conversion Center');
        assert(await evaluate('document.querySelector("#project-digital input[value=web]").checked'));
        const modality = await evaluate('document.querySelector(".project-mode-summary").textContent');
        assert(modality.length > 8);
        await call(() => {
          const form = document.querySelector('#project-configurator form');
          const name = form.querySelector('[name=project-name]');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(name,'VELKS QA');
          name.dispatchEvent(new Event('input',{bubbles:true}));
          form.querySelector('[aria-controls=project-extra-notes]').click();
        });
        await call(() => {
          const notes = document.querySelector('[name=project-notes]');
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(notes,'QA note with accents · ação');
          notes.dispatchEvent(new Event('input',{bubbles:true}));
        });
        await until('!document.querySelector("#project-configurator button[type=submit]").disabled','valid brief');
        await call(() => document.querySelector('#project-configurator form').requestSubmit());
        const prepared = new URL(await evaluate('window.auditWhatsApp'));
        assert.equal(prepared.origin + prepared.pathname,'https://wa.me/34632626550');
        assert(prepared.searchParams.get('text').includes(modality));
        assert(prepared.searchParams.get('text').includes('VELKS QA'));
        assert(prepared.searchParams.get('text').includes('QA note with accents · ação'));
        if (evidence && theme === 'dark') await screenshot('conversion-' + width);
        await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await until('!document.querySelector("#project-configurator").open','Escape');
        await until('document.activeElement.matches(".service-conversion .phoenix-primary")','focus restored');
        if (record) {
          await delay(350);
          await send('Page.stopScreencast');
          await writeFile(join(artifact,'experience-' + width + '-frames.json'),JSON.stringify(frameLog));
          frameLog = undefined;
        }

        const themeTest = segment === 'pt' && [390,1440].includes(width) && theme === 'light';
        const metrics = await evaluate('({ ...window.auditMetrics, heapMB:performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null, three:performance.getEntriesByType("resource").some(e => /(?:three|HeroEmblem)-/.test(e.name)) })');
        assert.equal(metrics.three,false,'Homepage Three.js and emblem not loaded');
        assert(metrics.cls < .15,'Layout stability');
        if (themeTest) {
          await click('.lab-theme-switch');
          assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),'dark');
          const timeOrigin = await evaluate('performance.timeOrigin');
          for (const [next] of [routes[2],routes[1],routes[3],routes[0]]) {
            await click('.lab-language summary');
            await click('.lab-language a[lang="' + next + '"]');
            await until('document.documentElement?.lang === ' + JSON.stringify(next),'language switch');
            assert.equal(await evaluate('performance.timeOrigin'),timeOrigin,'no reload');
            const expectedFormat = { 'pt-PT':'Modalidade de website: À medida', en:'Website format: Bespoke', fr:'Format du site web: Sur mesure', es:'Formato del sitio web: A medida' };
            assert.equal(await evaluate('document.querySelector(".project-mode-summary").textContent'),expectedFormat[next]);
            const expectedTitle = routes.find(row => row[0] === next)[3];
            assert.equal(await evaluate('document.querySelector("h1").textContent'),expectedTitle);
          }
          await evaluate('history.back()');
          await until('document.documentElement?.lang === "es"','history back');
          await evaluate('history.forward()');
          await until('document.documentElement?.lang === "pt-PT"','history forward');
          await send('Page.reload');
          await until('document.documentElement?.lang === "pt-PT" && performance.timeOrigin !== ' + timeOrigin,'language after reload');
          await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "animated"','reload hydration');
          assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),'dark');
          await click('.lab-theme-switch');
          await evaluate('localStorage.removeItem("velks-lab-theme")');
          await send('Emulation.setEmulatedMedia',{ features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'reduce'}] });
          await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "static"','Reduced motion');
          await until('document.querySelectorAll(".service-reel[data-fit]").length === 0','both reels release on reduced motion');
          await until('[...document.querySelectorAll(".website-composite > div")].every(e => getComputedStyle(e).opacity === "1")','both comparisons visible with reduced motion');
          await send('Emulation.setEmulatedMedia',{ features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}] });
        }
        report.push({ width,height,segment,theme,metrics,traversal,progressSamples });
        await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2));
        console.log(width + 'x' + height, theme, segment, 'OK');
      }
    }
  }
  if (sizes.length) {
    if (!remote) {
      await send('Emulation.setDeviceMetricsOverride',{width:1024,height:320,deviceScaleFactor:1,mobile:false});
      await go(origin + pathFor(routes[0]));
      await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "animated"','short desktop initialized');
      assert.equal(await evaluate('document.querySelectorAll(".service-reel[data-fit]").length'),0,'Short viewport falls back to natural scroll');
      await click('.website-mode-selector input[value=complete]');
      assert.equal(await evaluate('document.querySelector(".website-mode-diagram").dataset.mode'),'complete');
      await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
      await until('document.querySelectorAll(".service-reel[data-fit]").length === 2','Re-enable pin after resizing');
    }
    for (const route of routes) {
      const [lang,segment] = route;
      await go(origin + '/rebranding-preview/' + segment + '/');
      await until('!!document.querySelector(".lab-header")?.dataset.headerContext','homepage hydration');
      await click('.showroom-catalogue-link');
      const path = pathFor(route);
      const selector = 'dialog[open] a.showroom-offer[href="' + path + '"]';
      await until('!!document.querySelector(' + JSON.stringify(selector) + ')','localized Websites link');
      const colour = await call(sel => getComputedStyle(document.querySelector(sel + ' svg:last-child')).color,selector);
      assert.match(colour,/rgb\((64, 156, 255|0, 95, 204)\)/);
      assert(await evaluate('!!document.querySelector(\'dialog[open] a[href="https://www.velks.space/"][target="_blank"]\')'));
      await click(selector);
      await until('location.pathname === ' + JSON.stringify(path) + ' && document.documentElement?.lang === ' + JSON.stringify(lang),'catalogue to landing');
      await until('document.querySelector(".lab-quantum")?.dataset.quantumMode === "animated"','landing hydration');
      await click('.service-conversion .phoenix-primary');
      assert(await evaluate('document.querySelector("#project-digital input[value=web]").checked'));
    }
  }
  assert.deepEqual(errors,[]);
} finally {
  socket?.close();
  browser.kill();
  await server?.close();
}

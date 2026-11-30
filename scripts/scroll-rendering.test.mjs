import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

// Build with npm run build:preview, then run this script. Width, theme and locale
// filters can be supplied through VELKS_SCROLL_WIDTH/THEME/LOCALES.

const origin = process.env.VELKS_SCROLL_PREVIEW;
const token = process.env.VERCEL_OIDC_TOKEN;
if (origin) {
  assert.match(origin, /^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  assert(token, 'Use the linked Vercel CLI to provide authorization for this Preview.');
}
const nativeScroll = process.env.VELKS_SCROLL_NATIVE === '1';
const stressed = process.env.VELKS_SCROLL_STRESS === '1';
const widthFilter = process.env.VELKS_SCROLL_WIDTH?.split(',').map(Number);
const themeFilter = process.env.VELKS_SCROLL_THEME?.split(',');
const langFilter = process.env.VELKS_SCROLL_LOCALES?.split(',');
const layouts = [[390, 844], [360, 780], [768, 1024], [1440, 900]].filter(([w]) => !widthFilter || widthFilter.includes(w));
const themes = ['dark', 'light'].filter(theme => !themeFilter || themeFilter.includes(theme));
const locales = Object.entries({ en:'en', es:'es', pt:'pt-PT', fr:'fr' }).filter(([lang]) => !langFilter || langFilter.includes(lang));
const artifact = resolve(process.env.VELKS_SCROLL_ARTIFACT ?? '.npm-cache/f1-c02-scroll');
await mkdir(artifact, { recursive: true });
const profile = await mkdtemp(join(artifact, 'chrome-'));
const server = origin ? null : await preview({ mode:'velks-preview', preview:{ host:'127.0.0.1', port:0 } });
const base = (origin ?? 'http://127.0.0.1:' + server.httpServer.address().port) + '/rebranding-preview/';
const chrome = spawn(process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  ...(nativeScroll ? ['--window-position=-22000,-22000','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'] : ['--headless=new']),
  '--remote-debugging-port=0', '--user-data-dir=' + profile,
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--enable-unsafe-swiftshader',
], { windowsHide:true, stdio:'ignore' });
let socket;
let active;
const results = [];
try {
  let port;
  for (let attempt = 0; !port && attempt < 100; attempt++) {
    port = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').then(text => text.trim().split(/\s+/)[0], () => delay(100));
  }
  assert(port, 'Chrome startup');
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((done, fail) => {
    socket.addEventListener('open', done, { once:true });
    socket.addEventListener('error', fail, { once:true });
  });
  let counter = 0;
  const pending = new Map();
  const requests = new Map();
  function send(method, params = {}) {
    const id = ++counter;
    return new Promise((done, fail) => {
      const timer = setTimeout(() => { pending.delete(id); fail(new Error('Chrome timeout: ' + method)); }, 26000);
      pending.set(id, message => {
        clearTimeout(timer);
        if (message.error) fail(new Error(method + ': ' + message.error.message));
        else done(message.result);
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  socket.addEventListener('message', ({ data }) => {
    const event = JSON.parse(data);
    if (event.id) {
      pending.get(event.id)?.(event);
      pending.delete(event.id);
    }
    const p = event.params;
    if (event.method === 'Fetch.requestPaused') {
      if (new URL(p.request.url).origin !== origin) return;
      const headers = Object.entries({ ...p.request.headers, 'x-vercel-trusted-oidc-idp-token': token }).map(([name, value]) => ({ name, value }));
      void send('Fetch.continueRequest', { requestId:p.requestId, headers }).catch(error => {
        if (!/Invalid InterceptionId/.test(error.message)) active?.errors.push(error.message);
      });
    }
    if (event.method === 'Page.screencastFrame') {
      if (active) active.frames.push({ data:p.data, y:p.metadata.scrollOffsetY, time:p.metadata.timestamp });
      void send('Page.screencastFrameAck', { sessionId:p.sessionId }).catch(() => {});
    }
    if (event.method === 'Runtime.exceptionThrown' && active) active.errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (event.method === 'Runtime.consoleAPICalled' && ['error','warning'].includes(p.type) && active) {
      active.console.push(p.args.map(arg => arg.description ?? arg.value).join(' '));
    }
    if (event.method === 'Inspector.targetCrashed' && active) active.errors.push('Chrome renderer crashed');
    if (event.method === 'Network.requestWillBeSent') requests.set(p.requestId, p.request.url);
    if (event.method === 'Network.responseReceived' && p.response.status >= 400 && active) {
      active.network.push([p.response.status, p.type, p.response.url]);
    }
    if (event.method === 'Network.loadingFailed' && !p.canceled && active) {
      active.network.push([p.errorText, p.type, requests.get(p.requestId)]);
    }
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise:true, returnByValue:true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };
  async function until(expression, label) {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await delay(80);
    }
    throw new Error('Missing ' + label);
  }
  function observe() {
    const chapters = ['.lab-hero', '#solucoes', '#produtos', '#portfolio', '#contacto', '#rodape', '.lab-signature'];
    const cards = [
      ['.showroom-track', '.showroom-active', 'service'],
      ['.product-track', '.product-summary', 'product'],
      ['.portfolio-track', '.portfolio-active [data-project]', 'project'],
    ];
    const visual = ['.lab-hero-copy', '.showroom-reel', '.product-reel', '.portfolio-reel', '.phoenix-copy', '#rodape', '.lab-signature-wordmark'];
    const seen = new Set();
    const ids = cards.map(() => new Set());
    const faults = [];
    const observations = [];
    let count = 0;
    function view(node) {
      if (!node) return false;
      const r = node.getBoundingClientRect();
      if (r.right < 0 || r.left >= innerWidth || Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) < 12) return false;
      for (let current = node; current; current = current.parentElement) {
        const style = getComputedStyle(current);
        if (style.opacity < .05 || style.display === 'none' || style.visibility !== 'visible' || style.contentVisibility === 'hidden') return false;
      }
      return true;
    }
    function sample() {
      const root = document.getElementById('lab-root');
      const y = scrollY;
      const header = document.querySelector('.lab-header')?.dataset.headerContext;
      const mode = document.querySelector('.lab-quantum')?.dataset.quantumMode;
      const style = root?.getAttribute('style') ?? '';
      const pin = cards.map(([track, caption, key], index) => {
        const element = document.querySelector(track);
        const label = document.querySelector(caption);
        if (!element?.hasAttribute('data-pinned')) return null;
        if (label?.dataset[key]) ids[index].add(label.dataset[key]);
        return label?.dataset[key] ?? 'missing';
      });
      const sections = chapters.filter(selector => view(document.querySelector(selector)));
      sections.forEach(section => seen.add(section));
      const actual = visual.filter(selector => view(document.querySelector(selector)));
      if (observations.length < 3000) observations.push({ y, sections, actual, header, pin, mode });
      if (!root?.querySelector('main') || sections.length === 0 || actual.length === 0 || /(?:NaN|Infinity)/.test(style) ||
        pin.includes('missing') || innerWidth < document.documentElement.scrollWidth - 1 ||
        [...document.querySelectorAll('main [style]')].some(node => /(?::\s*|[(,]\s*)(?:NaN|Infinity)(?:px|deg|[;,\s)]|$)/.test(node.getAttribute('style')))) {
        if (faults.length < 30) faults.push(observations.at(-1));
      }
      count++;
    }
    async function traverse(to, duration) {
      const from = scrollY;
      const step = Math.sign(to - from);
      let last = performance.now();
      let position = from;
      await new Promise(resolve => {
        function frame(now) {
          position += step * Math.min(40, Math.abs(to - position), Math.abs(to - from) / duration * Math.max(1,now - last));
          last = now;
          const finished = Math.abs(to - position) < 1;
          window.scrollTo({ top:finished ? to : Math.round(position), behavior:'instant' });
          sample();
          if (!finished) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      sample();
    }
    return { sample, traverse, report:() => ({ count, sections:[...seen], cards:ids.map(set => [...set]), faults, observations }) };
  }

  async function seekProject(fraction, id) {
    await evaluate('(' + ((position) => {
      const track = document.querySelector('.portfolio-track');
      const reel = track.firstElementChild;
      const inset = parseFloat(getComputedStyle(reel).top);
      const start = track.getBoundingClientRect().top + scrollY - inset;
      scrollTo({top: Math.round(start + (track.offsetHeight - reel.offsetHeight) * position), behavior:'instant'});
    }).toString() + ')(' + fraction + ')');
    await until('document.querySelector(".portfolio-active [data-project]")?.dataset.project === ' + JSON.stringify(id), id);
  }

  async function verifyPortfolioTranslation() {
    await seekProject(.41, 'palete-destilo');
    await evaluate('(' + (() => {
      const heading = document.querySelector('.portfolio-active h3');
      // Model the shape of an already translated DOM, even if the heading now opts out.
      for (const text of [...heading.childNodes].filter(node => node.nodeType === Node.TEXT_NODE)) {
        const outer = document.createElement('font');
        const inner = document.createElement('font');
        inner.textContent = text.textContent;
        outer.append(inner);
        heading.replaceChild(outer, text);
      }
    }).toString() + ')()');
    await seekProject(.69, 'amaral-transportes');
    await until('document.querySelector(".portfolio-active h3")?.textContent === "ATL — Amaral Transportes"', 'unmodified ATL name');
    assert.equal(await evaluate('document.querySelector(".portfolio-active h3").translate'), false);
    await seekProject(.94, 'franconstroi');
    await seekProject(.41, 'palete-destilo');
    await until('document.querySelector(".portfolio-active h3")?.textContent === "Palete D’Estilo, Lda."', 'legal suffix on reverse scroll');
    assert(await evaluate('!!document.querySelector("#rodape").shadowRoot && !!document.querySelector(".lab-hero h1")'), 'Homepage stays mounted');
  }

  async function listeners() {
    const { result } = await send('Runtime.evaluate', { expression:'window' });
    try {
      const { listeners } = await send('DOMDebugger.getEventListeners', { objectId:result.objectId });
      return listeners.filter(listener => ['scroll','resize'].includes(listener.type)).map(listener => listener.type).sort();
    } finally {
      await send('Runtime.releaseObject', { objectId:result.objectId });
    }
  }

  async function verifyNavigation(lang, htmlLang, theme) {
    const initialListeners = await listeners();
    const origin = await evaluate('performance.timeOrigin');
    const next = { pt:'en', en:'es', es:'fr', fr:'pt' }[lang];
    const nextHtml = next === 'pt' ? 'pt-PT' : next;
    await until('document.querySelector(".lab-header").dataset.headerContext === "PORTFOLIO_LOCKED"', 'header during scroll');
    const option = '.lab-language a[lang="' + nextHtml + '"]';
    await evaluate('document.querySelector(".lab-language summary").click(); const link=document.querySelector(' +
      JSON.stringify(option) + '); link.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,detail:1}));');
    await until('document.documentElement.lang === ' + JSON.stringify(nextHtml), 'select ' + next);
    assert.equal(await evaluate('performance.timeOrigin'), origin, 'Language change does not reload');
    await seekProject(.69, 'amaral-transportes');
    await until('document.querySelector(".lab-header").dataset.headerContext === "PORTFOLIO_LOCKED"', 'header after language change');
    await evaluate('history.back()');
    await until('document.documentElement.lang === ' + JSON.stringify(htmlLang), 'back restores locale');
    await evaluate('history.forward()');
    await until('document.documentElement.lang === ' + JSON.stringify(nextHtml), 'forward restores locale');
    await evaluate('history.back()');
    await until('document.documentElement.lang === ' + JSON.stringify(htmlLang), 'back restores initial locale');
    assert.deepEqual(await listeners(), initialListeners, 'Locale navigation keeps one set of scroll and resize listeners');
    await evaluate('document.querySelector(".lab-theme-switch").click()');
    const other = theme === 'dark' ? 'light' : 'dark';
    await until('document.documentElement.dataset.velksTheme === ' + JSON.stringify(other), 'theme switched');
    await evaluate('document.querySelector(".lab-theme-switch").click(); localStorage.removeItem("velks-lab-theme")');
    await until('document.documentElement.dataset.velksTheme === ' + JSON.stringify(theme), 'theme restored');
    await send('Page.reload');
    await until('performance.timeOrigin !== '+origin+' && document.documentElement?.lang === '+JSON.stringify(htmlLang) +
      ' && !!document.querySelector(".lab-header")?.dataset.headerContext','reload hydrates the explicit locale');
  }

  const pixelSample = async data => {
    const image = await createImageBitmap(new Blob([Uint8Array.from(atob(data), value => value.charCodeAt(0))], {type:'image/jpeg'}));
    const canvas = new OffscreenCanvas(128,128);
    const context = canvas.getContext('2d', { willReadFrequently:true });
    context.drawImage(image,0,0,128,128);
    image.close();
    const rgba = context.getImageData(0,0,128,128).data;
    const luma = new Uint8Array(128*128);
    let black = 0, white = 0, edges = 0;
    for (let i = 0; i < luma.length; i++) {
      luma[i] = Math.round(.2126*rgba[4*i] + .7152*rgba[4*i+1] + .0722*rgba[4*i+2]);
      if (luma[i] < 30) black++;
      if (luma[i] > 221) white++;
      if (i%128 && Math.abs(luma[i] - luma[i-1]) >= 18) edges++;
    }
    return [black/luma.length,white/luma.length,edges/luma.length];
  };

  for (const domain of ['Page', 'Runtime', 'Network', 'Inspector']) await send(domain + '.enable');
  if (origin) await send('Fetch.enable',{patterns:[{urlPattern:origin + '/*'}]});
  if (stressed) {
    await send('Emulation.setCPUThrottlingRate',{rate:3});
    await send('Network.emulateNetworkConditions',{offline:false,latency:110,downloadThroughput:240000,uploadThroughput:90000,connectionType:'cellular4g'});
  }
  for (const [width, height] of layouts) {
    await send('Emulation.setDeviceMetricsOverride',{ width,height,deviceScaleFactor:1,mobile:width<600 });
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<600,maxTouchPoints:1});
    for (const theme of themes) {
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for (const [lang,htmlLang] of locales) {
        const name = [width,theme,lang].join('-');
        active = { name, frames:[], errors:[], console:[], network:[] };
        requests.clear();
        console.log('Start',name);
        const before = await evaluate('performance.timeOrigin');
        await send('Page.navigate',{url:base + lang + (nativeScroll ? '' : '/')});
        await until('performance.timeOrigin !== ' + before + ' && document.documentElement?.lang === ' + JSON.stringify(htmlLang) +
          ' && !!document.querySelector(".lab-header")?.dataset.headerContext && !!document.querySelector("#rodape")?.shadowRoot', name+' hydrated');
        await until('document.documentElement?.dataset.velksTheme === "' + theme + '"',theme);
        await evaluate('Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2000))]).then(()=>true)');
        if (nativeScroll) {
          await evaluate('new Promise(done => {const start=performance.now(); const wait=()=>{ if(document.querySelector(".lab-stage canvas[data-ready]") || performance.now()-start>4200) done(true); else requestAnimationFrame(wait); }; wait(); })');
        }
        await evaluate('window.__scrollAudit = (' + observe.toString() + ')()');
        await evaluate('__scrollAudit.sample()');
        await send('Page.startScreencast',{format:'jpeg', quality:70,maxWidth:width<600?390:640,maxHeight:844,everyNthFrame:2});
        const heights = await evaluate('({ end:document.documentElement.scrollHeight - innerHeight, view:innerHeight })');
        if (nativeScroll) {
          await evaluate('window.__probe = setInterval(__scrollAudit.sample, 45)');
          const portfolio = await evaluate('Math.round(document.querySelector("#portfolio").getBoundingClientRect().top + scrollY)');
          const wheel = (distance,speed) => send('Input.synthesizeScrollGesture', {
            x:Math.round(width*.55), y:Math.round(height*.6), yDistance:-distance, speed, gestureSourceType:'mouse', preventFling:true
          });
          await wheel(portfolio-560,560);
          await delay(220);
          await wheel(1030,270);
          await delay(350);
          await wheel(heights.end - await evaluate('scrollY'),900);
          await delay(260);
          active.forwardFrames = active.frames.length;
          await wheel(-(await evaluate('scrollY')),1450);
          await delay(250);
          await evaluate('clearInterval(window.__probe)');
        } else {
          await evaluate('__scrollAudit.traverse(' + heights.end + ',' + Math.max(6300,heights.end*1.25) + ')');
          active.forwardFrames = active.frames.length;
          await evaluate('__scrollAudit.traverse(0,3100)');
        }
        await send('Page.stopScreencast');
        const raw = await evaluate('__scrollAudit.report()');
        const pixelFaults = [];
        for (let index = 0; index < active.frames.length; index += 35) {
          const group = active.frames.slice(index,index+35);
          const pixels = await evaluate('Promise.all(' + JSON.stringify(group.map(frame=>frame.data)) + '.map(' + pixelSample.toString() + '))');
          for (let frame = 0; frame < group.length; frame++) {
            const [dark, light, edges] = pixels[frame];
            if (Math.max(dark, light) > .995 && edges < .00018) {
              const item = group[frame];
              const closest = raw.observations.reduce((best,next) => Math.abs(next.y-item.y) < Math.abs(best.y-item.y) ? next : best, raw.observations[0]);
              if (pixelFaults.length < 30) {
                const file = name + '-blank-' + (index+frame) + '.jpg';
                pixelFaults.push({ y:item.y, dark, light, edges, closest, file });
                await writeFile(join(artifact,file),Buffer.from(item.data,'base64'));
              }
            }
          }
        }
        let translationRegression = 'passed';
        let navigation = 'passed';
        try { await verifyPortfolioTranslation(); }
        catch (error) { translationRegression = error.message; active.errors.push(error.message); }
        if (translationRegression === 'passed') {
          try { await verifyNavigation(lang, htmlLang, theme); }
          catch (error) { navigation = error.message; active.errors.push(error.message); }
        } else navigation = 'skipped after rendering failure';
        const { observations, ...dom } = raw;
        const {frames, ...summary} = active;
        const report = { ...summary, ...dom, frameCount:frames.length, pixelFaults, translationRegression, navigation };
        results.push(report);
        console.log(name, '·', dom.sections.length, 'chapters', dom.cards.map(ids=>ids.length).join('/'),
          'cards ·', frames.length, 'frames ·', pixelFaults.length, 'blank ·',
          dom.faults.length, 'DOM faults ·', active.errors.length, 'runtime errors ·', active.network.length, 'network faults');
        await writeFile(join(artifact,'report.json'),JSON.stringify(results,null,2));
        if (pixelFaults.length || dom.faults.length || active.errors.length) {
          await writeFile(join(artifact,name+'-observations.json'),JSON.stringify(observations));
        }
        if (width === 390 && theme === 'dark' && process.env.VELKS_SCROLL_RECORD !== '0') {
          await writeFile(join(artifact,name+'-frames.json'),JSON.stringify(frames.slice(0,active.forwardFrames)));
        }
        active = undefined;
      }
    }
  }
  for (const result of results) {
    assert.equal(result.sections.length,7,result.name+' · seven chapters');
    assert.deepEqual(result.cards.map(items=>items.length),[5,5,4],result.name+' · all cards');
    assert(result.frameCount >= 18,result.name+' · visual evidence');
    assert.deepEqual(result.faults,[],result.name+' · live DOM');
    assert.deepEqual(result.errors,[],result.name+' · runtime');
    assert.deepEqual(result.pixelFaults,[],result.name+' · background-only frames');
    assert(!result.console.some(message => /Hydration failed|Minified React error|ResizeObserver loop/i.test(message)), result.name+' · React/observer console errors');
    assert(!result.network.some(([,type,url]) => ['Document','Script','Stylesheet','Image'].includes(type) && url?.startsWith(base.replace('/rebranding-preview/','/'))), result.name+' · critical network failures');
  }
} finally {
  socket?.close();
  chrome.kill();
  await server?.close();
}


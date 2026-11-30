import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

// Run after npm run build:preview. Set CHROME_BIN to override the local Chrome path.
const cache = '.npm-cache';
const recordingPath = process.env.VELKS_HEADER_RECORDING;
const chromeBin = process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const layouts = [[360, 780], [390, 844], [768, 1024], [1440, 900]];
const locales = { pt: 'pt-PT', en: 'en', fr: 'fr', es: 'es' };
const tracks = [
  ['.showroom-track', '.showroom-active', 'service', 5, 'SERVICES_LOCKED'],
  ['.product-track', '.product-summary', 'product', 5, 'PRODUCTS_LOCKED'],
  ['.portfolio-track', '.portfolio-active [data-project]', 'project', 4, 'PORTFOLIO_LOCKED'],
];
const query = selector => 'document.querySelector(' + JSON.stringify(selector) + ')';
const header = query('.lab-header');
const language = query('.lab-language');
const frames = [];

await mkdir(cache, { recursive: true });
const profile = await mkdtemp(resolve(cache, 'header-chrome-'));
const server = await preview({ mode: 'velks-preview', preview: { host: '127.0.0.1', port: 0, strictPort: true } });
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/rebranding-preview/';
const chrome = spawn(chromeBin, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
  '--hide-scrollbars', '--disable-webgl', '--disable-background-networking', '--disable-component-update',
  '--no-first-run', '--no-default-browser-check', 'about:blank'],
{ stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let attempt = 0; !port && attempt < 100; attempt++) {
    port = await readFile(join(profile, 'DevToolsActivePort'), 'utf8')
      .then(value => value.split(/\r?\n/)[0], () => delay(100));
  }
  assert(port, 'Chrome did not start');
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') {
      exceptions.push(message.params.exceptionDetails.text);
    }
    if (!pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert(!result.exceptionDetails, result.exceptionDetails?.exception?.description);
    return result.result.value;
  };
  const until = async (expression, label) => {
    for (let attempt = 0; attempt < 80; attempt++) {
      if (await evaluate(expression)) return;
      await delay(60);
    }
    throw new Error(label + ' · ' + JSON.stringify(await evaluate('({ path: location.pathname, y: scrollY, context: ' +
      header + '?.dataset.headerContext, focus: document.activeElement?.tagName })')));
  };
  const scroll = y => evaluate('scrollTo({ top: ' + y + ', behavior: "instant" }); dispatchEvent(new Event("scroll"))');
  const scrollPast = selector => scroll(query(selector) + '.getBoundingClientRect().top + scrollY + 90');
  const state = (name, visible = true) => until(header + '?.dataset.headerContext === ' + JSON.stringify(name) +
    ' && getComputedStyle(' + header + ').visibility === ' + JSON.stringify(visible ? 'visible' : 'hidden') +
    (visible ? ' && Number(getComputedStyle(' + header + ').opacity) > .99' : ''), name);
  const viewport = (width, height) => send('Emulation.setDeviceMetricsOverride',
    { width, height, deviceScaleFactor: 1, mobile: width <= 768 });
  const theme = (value, motion = 'no-preference') => send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value },
    { name: 'prefers-reduced-motion', value: motion },
  ] });
  const verifyLocale = locale => until('location.pathname.endsWith("/' + locale +
    '/") && document.documentElement.lang === ' + JSON.stringify(locales[locale]) +
    ' && ' + query('.lab-language [aria-current="page"]') + '?.lang === ' + JSON.stringify(locales[locale]), 'Locale ' + locale);
  async function open(locale) {
    const origin = await evaluate('performance.timeOrigin');
    await send('Page.navigate', { url: base + locale + '/' });
    await until('performance.timeOrigin !== ' + origin + ' && !!' + header + '?.dataset.headerContext', 'Header hydrated');
    await verifyLocale(locale);
    await scroll(0);
    await state('HERO');
  }
  async function approach() {
    await scroll(header + '.offsetHeight + 50');
    await state('TRANSITION', false);
  }
  async function capture() {
    if (!recordingPath) return;
    const image = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: false });
    frames.push(image.data);
  }
  async function click(selector, touch) {
    const position = await evaluate('(() => { const r = ' + query(selector) +
      '.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()');
    if (touch) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [position] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...position, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...position, button: 'left', clickCount: 1 });
    }
  }
  async function change(locale, source = 'mouse', record = false) {
    const origin = await evaluate('performance.timeOrigin');
    const selector = '.lab-language a[lang="' + locales[locale] + '"]';
    const touch = source === 'touch';
    await click('.lab-language summary', touch);
    await until(language + '.open', 'Language selector opened');
    if (record) await capture();
    if (source === 'keyboard') {
      await evaluate(query(selector) + '.focus()');
      const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 };
      await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...enter });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
    } else {
      await click(selector, touch);
    }
    await verifyLocale(locale);
    assert.equal(await evaluate('performance.timeOrigin'), origin, 'Language navigation stays in the document');
    assert.equal(await evaluate('document.activeElement === ' + query('.lab-language summary')), source === 'keyboard');
    if (record) await capture();
  }
  async function cards(definition, full = false, reverse = false, record = false) {
    const [selector, caption, attribute, count, context] = definition;
    const track = query(selector);
    const points = full ? Array.from({ length: count }, (_, index) => (index + .5) / count) : [.5];
    if (reverse) points.reverse();
    const ids = new Set();
    for (const point of points) {
      await scroll('(() => { const t = ' + track + ', r = t.firstElementChild; return Math.round(t.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(r).top) + (t.offsetHeight - r.offsetHeight) * ' + point + '); })()');
      await state(context);
      await until(track + '.hasAttribute("data-pinned")', context + ' pinned');
      if (full) await delay(110);
      ids.add(await evaluate(query(caption) + '.dataset.' + attribute));
      if (record) await capture();
    }
    if (full) assert.equal(ids.size, count, context + ' visits every card');
  }
  async function finalAndReverse() {
    await scrollPast('#contacto');
    await state('FINAL_HIDDEN', false);
    await scrollPast('#rodape');
    await state('FINAL_HIDDEN', false);
    for (const track of [...tracks].reverse()) await cards(track);
  }

  await send('Page.enable');
  await send('Runtime.enable');
  if (!recordingPath) {
    for (const [width, height] of layouts) {
      await viewport(width, height);
      for (const mode of ['dark', 'light']) {
        await theme(mode);
        for (const locale of Object.keys(locales)) {
          await open(locale);
          await until('document.documentElement.dataset.velksTheme === "' + mode + '"', 'Theme ' + mode);
          await approach();
          for (const track of tracks) await cards(track);
          await finalAndReverse();
          assert(await evaluate('document.documentElement.scrollWidth === innerWidth'), 'No horizontal overflow');
        }
      }
      console.log(width + ' px · both themes and four direct locales');
    }

    await viewport(390, 844);
    for (const [first, ...rest] of [['pt', 'fr', 'pt'], ['pt', 'en', 'pt'], ['pt', 'es', 'pt'], ['en', 'fr', 'es', 'pt']]) {
      await open(first);
      for (const [index, locale] of rest.entries()) {
        await cards(tracks[index]);
        await change(locale);
        for (const track of tracks) await cards(track, true);
        await finalAndReverse();
      }
      console.log([first, ...rest].join(' → ') + ' · 14 cards after each language switch');
    }
    for (const [selector, , , , context] of tracks) {
      const element = query(selector);
      const bounds = await evaluate('(() => { const track = ' + element + ', reel = track.firstElementChild; return [Math.ceil(track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(reel).top)), track.offsetHeight - reel.offsetHeight]; })()');
      await scroll(bounds[0] + 8);
      await state(context);
      await evaluate('window.headerStates = []; window.headerProbe = new MutationObserver(() => window.headerStates.push(' + header + '.dataset.headerContext)); window.headerProbe.observe(' + header + ', { attributes: true, attributeFilter: ["data-header-context"] })');
      for (const fraction of [.1, .15, .2, .25, .3, .5, .8, .95, .9, .6, .25]) {
        await scroll(Math.round(bounds[0] + fraction * bounds[1]));
        await delay(45);
      }
      assert.deepEqual(await evaluate('window.headerProbe.disconnect(); window.headerStates'), [], context + ' has no internal transitions');
    }

    await evaluate('history.back()');
    await verifyLocale('es');
    await finalAndReverse();
    await evaluate('history.forward()');
    await verifyLocale('pt');
    await finalAndReverse();
    const origin = await evaluate('performance.timeOrigin');
    await send('Page.reload');
    await until('performance.timeOrigin !== ' + origin + ' && !!' + header + '?.dataset.headerContext', 'Reloaded document');
    await verifyLocale('pt');
    await finalAndReverse();

    await cards(tracks[0]);
    await change('fr', 'keyboard');
    await scrollPast('#contacto');
    await until(header + '.hasAttribute("data-header-retracted") && getComputedStyle(' + header +
      ').visibility === "visible"', 'Keyboard focus keeps the header accessible');
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 180, y: 590, deltaY: 40, deltaX: 0 });
    await state('FINAL_HIDDEN', false);
    await cards(tracks[0]);
    await click('.lab-menu-toggle', false);
    await until(header + '.hasAttribute("data-menu-open")', 'Hamburger opens');
    await click('.lab-menu-toggle', false);
    await until('!' + header + '.hasAttribute("data-menu-open")', 'Hamburger closes');
    await click('.lab-theme-switch', false);
    await until('document.documentElement.dataset.velksTheme === "dark"', 'Theme toggle');
    await finalAndReverse();
    await cards(tracks[0]);
    await evaluate(query('.showroom-primary') + '.click()');
    const configurator = query('#project-configurator');
    await until(configurator + '.open', 'Service opens the Conversion Center');
    const choices = 'Array.from(' + configurator + '.querySelectorAll("input[type=checkbox]:checked"), input => input.value)';
    const selected = await evaluate(choices);
    assert(selected.length > 0, 'The service is preselected');
    await evaluate(query('.project-close') + '.click()');
    await until('!' + configurator + '.open', 'Conversion Center closed');
    await change('en');
    await scroll(0);
    await state('HERO');
    await evaluate(query('.lab-actions .lab-primary') + '.click()');
    await until(configurator + '.open', 'Reopen the Conversion Center from the hero');
    assert.deepEqual(await evaluate(choices), selected, 'The same draft survives language navigation');
    await evaluate(query('.project-close') + '.click()');
    console.log('Service preselection survived language change');
    await theme('dark', 'reduce');
    await open('fr');
    await approach();
    await scrollPast('#contacto');
    await state('FINAL_HIDDEN', false);
    console.log('History, reload, keyboard, wheel, hamburger, theme and reduced motion');
  } else {
    await viewport(390, 844);
    await theme('dark');
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await open('pt');
    await capture();
    for (const [index, locale] of ['fr', 'en', 'es', 'pt'].entries()) {
      const track = tracks[index % tracks.length];
      await cards(track, true, false, true);
      await change(locale, 'touch', true);
      await cards(track, true, true, true);
    }
    await scrollPast('#contacto');
    await state('FINAL_HIDDEN', false);
    await capture();
    await scrollPast('#rodape');
    await state('FINAL_HIDDEN', false);
    await capture();
    await send('Page.navigate', { url: 'about:blank' });
    await until('location.href === "about:blank"', 'Recording canvas');
    const video = await evaluate('(' + (async images => {
      const canvas = document.createElement('canvas');
      canvas.width = 390;
      canvas.height = 844;
      const context = canvas.getContext('2d');
      const stream = canvas.captureStream(20);
      const encoder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1500000 });
      const chunks = [];
      encoder.ondataavailable = event => chunks.push(event.data);
      const stopped = new Promise(resolve => { encoder.onstop = resolve; });
      encoder.start();
      for (const image of images) {
        const bytes = Uint8Array.from(atob(image), value => value.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
        context.drawImage(bitmap, 0, 0);
        bitmap.close();
        await new Promise(resolve => setTimeout(resolve, 360));
      }
      encoder.stop();
      await stopped;
      stream.getTracks().forEach(track => track.stop());
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(new Blob(chunks, { type: 'video/webm' }));
      });
    }).toString() + ')(' + JSON.stringify(frames) + ')');
    await writeFile(recordingPath, Buffer.from(video, 'base64'));
    console.log(recordingPath + ' · ' + frames.length + ' Chrome frames');
  }
  assert.deepEqual(exceptions, []);
} finally {
  socket?.close();
  chrome.kill();
  await server.close();
}


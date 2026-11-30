import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { localizedPath, routesFor } from '../src/rebranding/routes.ts';
import { formatLocale } from '../src/rebranding/international.ts';
import { serviceCommercialCopy } from '../src/rebranding/serviceCommercial.ts';
import { optionalMaintenance, recurringPayment, menuInformation } from '../src/rebranding/refinementCopy.ts';
import { microConversionCopy } from '../src/rebranding/microConversionCopy.ts';
import { applicationContractCopy } from '../src/rebranding/applicationContractCopy.ts';
import { getShowroom } from '../src/rebranding/showroomContent.ts';

const contracts = ['stock', 'management', 'visualizer', 'custom'];
const maintenance = ['web', 'ecommerce', 'web3d'];
const operation = ['receptionist', 'stock', 'management', 'visualizer', 'custom', 'menus'];

export async function runCommercialAudit({
  send, call, evaluate, until, go, point, click, screenshot, setTouch, origin, artifact, sizes, remote, errors,
}) {
  const report = [];
  const ids = process.env.VELKS_FAMILY_ID?.split(',');
  const routes = routesFor(false).filter(({id}) => id.startsWith('service:') && (!ids || ids.includes(id.slice(8))));
  const text = selector => call(sel => document.querySelector(sel)?.textContent.trim(), selector);
  const choice = (selector, value) => call((sel, next) => {
    const target = document.querySelector(sel);
    const proto = target instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(target, next);
    target.dispatchEvent(new Event(target instanceof HTMLSelectElement ? 'change' : 'input', {bubbles:true}));
  }, selector, value);
  const whatsapp = async selector => {
    const href = await call(sel => {
      const anchor = document.querySelector(sel);
      return [anchor.href,anchor.target,anchor.rel];
    }, selector);
    const url = new URL(href[0]);
    assert.equal(url.origin + url.pathname, 'https://wa.me/34632626550');
    assert.equal(href[1], '_blank');
    assert.match(href[2], /noopener noreferrer/);
    const message = url.searchParams.get('text');
    assert.equal(url.search, '?text=' + encodeURIComponent(message));
    assert(!/\b(undefined|null)\b/.test(message));
    return message;
  };
  const capture = async (selector, filename) => {
    await call(async sel => {
      const node = document.querySelector(sel);
      if (!node) throw Error(sel);
      scrollTo({top:scrollY+node.getBoundingClientRect().top-54,behavior:'instant'});
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    }, selector);
    await screenshot(filename);
  };
  for (const [width,height] of sizes) {
    const mobile = width < 600;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
    await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:1});
    setTouch(mobile);
    const themes=process.env.VELKS_COMMERCIAL_THEME?.split(',') ?? ['dark','light'];
    for (const theme of themes) {
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
      for (const {id,path,locale} of routes) {
        const service = id.slice(8);
        const errorsBefore = errors.length;
        await go(origin+path);
        await until('document.querySelector(".lab-quantum")?.dataset.quantumMode==="animated"','hydrated commercial page');
        assert.equal(await evaluate('document.documentElement.lang'),locale);
        assert.equal(await evaluate('document.documentElement.dataset.velksTheme'),theme);
        assert.equal(await evaluate('document.documentElement.scrollWidth'),width);
        const commercial = serviceCommercialCopy[locale];
        assert((await text('.service-invoice')).includes(commercial.fiscal));
        assert((await text('.service-invoice')).includes(commercial.billing));
        assert(!/regime fiscal aplicável|applicable tax treatment|régime fiscal applicable|régimen fiscal aplicable/i.test(await text('.service-invoice')));
        const visibleTargets = await call(()=>[...document.querySelectorAll('.commercial-micro input,.commercial-micro select,.commercial-whatsapp,.commercial-contract fieldset label')]
          .map(node=>({width:node.getBoundingClientRect().width,left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right})));
        assert(visibleTargets.every(box=>box.width>0 && box.left>=-1 && box.right<=width+1),'new controls fit the viewport');
        const evidence = (remote || process.env.VELKS_COMMERCIAL_CAPTURE==='1') && locale==='pt-PT' && [390,1440].includes(width);
        const prefix = [service,width,theme].join('-');
        const form = '[data-micro="'+service+'"]';
        const microLink = form+' a.commercial-whatsapp';
        if (maintenance.includes(service)) {
          assert((await text('.service-maintenance')).includes(optionalMaintenance[locale][service]));
        } else assert.equal(await evaluate('!!document.querySelector(".service-maintenance")'),false);
        if (service==='brand' || service==='social') {
          const copy = microConversionCopy[locale][service];
          const blank = await whatsapp(microLink);
          assert(blank.startsWith(copy.message+'\n\n') && blank.includes(microConversionCopy[locale].empty));
          assert.notEqual(blank,await whatsapp('.service-conversion .phoenix-whatsapp'));
          if (service==='brand') {
            await click(form+' input[name="brand-material"][value="other"]');
            await choice(form+' input[type=text]','Etiquetas & sinalização');
            await choice(form+' input[type=number][step="1"]','240');
            await choice(form+' input[name="commercial-budget"]','850.50');
            const message = await whatsapp(microLink);
            assert(message.includes('Etiquetas & sinalização') && message.includes('240'));
            assert(message.includes(new Intl.NumberFormat(formatLocale(locale),{style:'currency',currency:'EUR'}).format(850.5)));
          } else {
            assert.equal(await evaluate('document.querySelectorAll(".commercial-channels input:checked").length'),0);
            await click('.commercial-channels label:nth-child(1) input');
            await click('.commercial-channels label:nth-child(4) input');
            await click(form+' input[name="social-frequency"][value="2"]');
            await choice(form+' select[name="social-distribution"]','1');
            await choice(form+' input[name="commercial-budget"]','700');
            let message = await whatsapp(microLink);
            assert(message.includes('Instagram, LinkedIn') && message.includes(copy.frequencies[2]) && message.includes(copy.distributions[1]));
            assert(message.includes(new Intl.NumberFormat(formatLocale(locale),{style:'currency',currency:'EUR'}).format(700)));
            await click(form+' input[name="social-frequency"][value="4"]');
            await choice(form+' input[type=text]','4 / semaine — &');
            message = await whatsapp(microLink);
            assert(message.includes('4 / semaine — &'));
            await click(form+' input[name="social-frequency"][value="2"]');
            assert(!(await whatsapp(microLink)).includes('4 / semaine — &'));
            assert(!/pontual|one-off|ponctuel|puntual/i.test(await text('.family-terms-note')));
            assert(!/pontual|one-off|ponctuel|puntual/i.test(await text('.family-modes .website-mode-copy')));
          }
          assert((await point(microLink)).unblocked);
          if (evidence) await capture(form,prefix+'-micro');
        }
        if (service==='profile') {
          assert.equal(await whatsapp(microLink),microConversionCopy[locale].profile.message);
          assert.notEqual(await whatsapp(microLink),await whatsapp('.service-conversion .phoenix-whatsapp'));
          assert((await point(microLink)).unblocked);
          if (evidence) await capture(form,prefix+'-micro');
        }
        if (contracts.includes(service)) {
          const copy = applicationContractCopy[locale];
          const functional = 'input[name="family-mode"][value="1"]';
          await click(functional);
          const mode = await call(sel=>document.querySelector(sel).labels[0].textContent.trim(),functional);
          for (const [turn, model] of ['licence','subscription','licence','subscription'].entries()) {
            const selector = 'input[name="application-contract"][value="'+model+'"]';
            await click(selector);
            await until('document.querySelector(".commercial-contract").dataset.contract==='+JSON.stringify(model),'contract selection');
            assert((await text('.commercial-contract-copy > div:not([hidden])')).includes(copy[model].title));
            assert.equal(await text('.commercial-whatsapp'),copy[model].cta);
            const message = await whatsapp('.commercial-whatsapp');
            const name = getShowroom(locale).services.find(item=>item.id===service).name;
            assert(message.startsWith(copy[model].message.replace('{service}',name)) && message.includes(mode));
            assert.equal(await whatsapp('.service-conversion .phoenix-whatsapp'),message);
            assert.equal(await evaluate('document.querySelector(".service-terms").dataset.payment'),model==='licence'?'CUSTOM_PROJECT':'SAAS_SUBSCRIPTION');
            const terms = await text('.service-payment');
            if (model==='licence') {
              assert.equal((terms.match(/50\s*%/g)??[]).length,2);
              assert((await text('.commercial-contract-copy')).includes(copy.licence.note));
            } else {
              assert(!terms.includes('%'));
              assert(terms.includes(recurringPayment[locale].setup[1]) && terms.includes(recurringPayment[locale].recurring[1]));
            }
            if (evidence && turn<2) {
              await capture('.commercial-contract',prefix+'-'+model);
              await capture('.service-terms',prefix+'-'+model+'-pagamento');
            }
          }
          if (width===390 || width===1440) {
            await click('.service-conversion .phoenix-primary');
            await until('document.querySelector("#project-configurator").open','conversion opens');
            const detail = await text('.project-mode-summary');
            assert(detail.includes(mode) && detail.includes(copy.subscription.label));
            await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
            await until('!document.querySelector("#project-configurator").open','conversion closes');
          }
          if (width===1440 && locale==='pt-PT' && theme==='light') {
            await call(()=>document.querySelector('input[name=application-contract][value=subscription]').focus());
            for (const type of ['rawKeyDown','keyUp']) await send('Input.dispatchKeyEvent',{type,key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});
            await until('document.querySelector(".commercial-contract").dataset.contract==="licence"','keyboard toggles the contract');
          }
        } else {
          const payment = ['receptionist','menus'].includes(service) ? 'SAAS_SUBSCRIPTION'
            : ['profile','paid','social'].includes(service) ? 'MANAGED_SOLUTION' : 'CUSTOM_PROJECT';
          assert.equal(await evaluate('document.querySelector(".service-terms").dataset.payment'),payment);
          if (payment==='CUSTOM_PROJECT') assert.equal(((await text('.service-payment')).match(/50\s*%/g)??[]).length,2);
          if (payment==='SAAS_SUBSCRIPTION') {
            const terms = await text('.service-payment');
            assert(!terms.includes('%') && terms.includes(recurringPayment[locale].setup[1]) && terms.includes(recurringPayment[locale].recurring[1]));
          }
          if (evidence && !['brand','profile','social'].includes(service)) await capture('.service-commercial',prefix+'-pagamento');
        }
        if (service==='menus') {
          const titles = [];
          for (let index=0;index<3;index++){
            await click('input[name=family-mode][value="'+index+'"]');
            await until('document.querySelector(".family-modes").dataset.stage==="'+index+'"','menu modality');
            titles.push(await text('.website-mode-copy > div:not([hidden])'));
            if (evidence) await capture('.family-modes .website-mode-copy',prefix+'-menu-'+index);
          }
          assert.match(titles[0],/QR/i);
          assert.match(titles[1],/YouTube/i);
          assert.match(titles[2],/3D.*(AR|RA)|AR.*3D/i);
          assert((await text('.family-terms-note')).includes(menuInformation[locale]));
        }
        if (service==='paid') assert(await evaluate('!!document.querySelector(".acquisition-investment")'));
        if (operation.includes(service)) assert(await evaluate('!!document.querySelector(".operation-demo,.operation-reveal,.menu-demo")'));
        assert.equal(await evaluate('document.documentElement.scrollWidth'),width);
        assert.deepEqual(errors.slice(errorsBefore),[],id+' '+locale);
        report.push({service,locale,width,height,theme});
        await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2));
      }
      console.log(width+'x'+height,theme,report.length,'commercial checks OK');
    }
  }
}

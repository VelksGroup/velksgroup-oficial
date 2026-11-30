import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { preview } from 'vite';

const remote = process.env.VELKS_CTA_PREVIEW;
const token = process.env.VERCEL_OIDC_TOKEN;
const evidence = process.env.VELKS_CTA_EVIDENCE;
const artifact = resolve(process.env.VELKS_CTA_ARTIFACT ?? '.npm-cache/f1-c03-cta');
const widths = process.env.VELKS_CTA_WIDTH?.split(',').map(Number);
const zoomAudit = process.env.VELKS_CTA_ZOOM === '1';
const extremeAudit = process.env.VELKS_CTA_EXTREME === '1';
const desktopSizes = [[1024,600],[1280,600],[1280,720],[1366,625],[1366,768],[1440,700],[1440,900],[1536,864],[1920,900],[1920,1080]];
const baseline = process.env.VELKS_CTA_BASELINE === '1';
const showrooms = [
  { key:'servicos', track:'.showroom-track', visual:'.showroom-stage', image:'.showroom-oval', caption:'.showroom-active', copy:'.showroom-copy', attr:'service', count:5, buttons:['.showroom-primary','.showroom-catalogue-link'], state:'SERVICES_LOCKED', staticCards:'.showroom-static article' },
  { key:'produtos', track:'.product-track', visual:'.product-stage', image:'.product-frame', caption:'.product-summary', copy:'.product-description', attr:'product', count:5, buttons:['.product-primary','.product-catalogue'], state:'PRODUCTS_LOCKED', staticCards:'.product-static article' },
  { key:'portfolio', track:'.portfolio-track', visual:'.portfolio-stage', image:'.portfolio-squircle', caption:'.portfolio-active [data-project]', copy:'.portfolio-caption', attr:'project', count:4, buttons:['.portfolio-visit'], state:'PORTFOLIO_LOCKED', staticCards:'.portfolio-static article' },
];
const locales = evidence ? [['pt','pt-PT']] : [['pt','pt-PT'],['en','en'],['fr','fr'],['es','es']];
const themes = evidence ? ['light'] : ['light','dark'];
const sizes = evidence ? [[1366,625],[1920,1080],[390,844],[360,780]]
  : extremeAudit ? [[1024,300]] : zoomAudit ? [[1366,625],[1920,900]] : desktopSizes.filter(([w])=>!widths || widths.includes(w));

if (remote) {
  assert.match(remote, /^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/);
  assert(token, 'Use the linked Vercel CLI for the protected Preview');
}

await mkdir(artifact,{recursive:true});
const profile = await mkdtemp(join(artifact,'chrome-'));
const server = remote ? null : await preview({mode:'velks-preview',preview:{host:'127.0.0.1',port:0}});
const origin = remote ?? 'http://127.0.0.1:' + server.httpServer.address().port;
const chrome = spawn(process.env.CHROME_BIN ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--hide-scrollbars',
  '--disable-webgl','--disable-background-networking','--no-first-run','--no-default-browser-check','about:blank'
],{stdio:'ignore',windowsHide:true});
let socket;
let evidenceFrames;
const failures = [], results = [];
try {
  let port;
  for(let i=0; !port && i<100; i++) port=await readFile(join(profile,'DevToolsActivePort'),'utf8').then(s=>s.trim().split(/\s+/)[0],()=>delay(100));
  assert(port,'Chrome start');
  const tabs=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
  await new Promise((ok,bad)=>{
    socket.addEventListener('open',ok,{once:true});
    socket.addEventListener('error',bad,{once:true});
  });
  let id=0;
  const pending=new Map();
  const runtime=[];
  function send(method,params={}) {
    return new Promise((ok,bad)=>{
      const sequence=++id;
      const timer=setTimeout(()=>{pending.delete(sequence);bad(new Error(method+' timed out'));},25000);
      pending.set(sequence,event=>{clearTimeout(timer);if(event.error)bad(new Error(event.error.message));else ok(event.result);});
      socket.send(JSON.stringify({id:sequence,method,params}));
    });
  }
  socket.addEventListener('message',({data})=>{
    const e=JSON.parse(data);
    if(e.id) {
      pending.get(e.id)?.(e);
      pending.delete(e.id);
    }
    if(e.method==='Fetch.requestPaused') {
      const p=e.params;
      if(new URL(p.request.url).origin!==remote)return;
      const headers=Object.entries({...p.request.headers,'x-vercel-trusted-oidc-idp-token':token}).map(([name,value])=>({name,value}));
      void send('Fetch.continueRequest',{requestId:p.requestId,headers}).catch(error=>{
        if(!/Invalid InterceptionId/.test(error.message))runtime.push(error.message);
      });
    }
    if(e.method==='Runtime.exceptionThrown')runtime.push(e.params.exceptionDetails.exception?.description ?? e.params.exceptionDetails.text);
    if(e.method==='Page.screencastFrame') {
      evidenceFrames?.push({data:e.params.data,time:e.params.metadata.timestamp});
      void send('Page.screencastFrameAck',{sessionId:e.params.sessionId}).catch(()=>{});
    }
  });
  async function evaluate(expression) {
    const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  }
  async function until(expression,label) {
    for(let i=0;i<120;i++) {
      if(await evaluate(expression))return;
      await delay(50);
    }
    throw new Error('Timeout '+label);
  }
  const query = selector => 'document.querySelector('+JSON.stringify(selector)+')';
  const call = (fn,...args) => evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
  await send('Page.enable');
  await send('Runtime.enable');
  if(remote)await send('Fetch.enable',{patterns:[{urlPattern:remote+'/*'}]});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"addEventListener('click',e=>{const a=e.target.closest('.portfolio-visit');if(a){e.preventDefault();window.lastPortfolioLink=a.href}},true)"});

  async function load(locale,lang,theme) {
    const before=await evaluate('performance.timeOrigin');
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme},{name:'prefers-reduced-motion',value:'no-preference'}]});
    await send('Page.navigate',{url:origin+'/rebranding-preview/'+locale+'/'});
    await until('performance.timeOrigin!=='+before+' && document.documentElement?.lang==='+JSON.stringify(lang)+
      ' && document.documentElement.dataset.velksTheme==='+JSON.stringify(theme)+' && !!document.querySelector(".lab-header")?.dataset.headerContext','localized homepage');
    await evaluate('Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1300))]).then(()=>true)');
  }

  function measure(showroom,index) {
    const track=document.querySelector(showroom.track), reel=track.firstElementChild;
    const visual=track.querySelector(showroom.visual);
    const caption=track.querySelector(showroom.caption);
    const chapter=track.parentElement;
    const header=document.querySelector('.lab-header');
    const vv=visualViewport;
    const bottom=vv ? vv.height+vv.offsetTop : innerHeight;
    const left=vv?.offsetLeft ?? 0, right=left+(vv?.width ?? innerWidth);
    const position=getComputedStyle(reel).position;
    const stage=visual.getBoundingClientRect();
    const h=header.getBoundingClientRect();
    const top=Math.max(vv?.offsetTop ?? 0,h.bottom);
    const box=el=>{
      if(!el)return null;
      const b=el.getBoundingClientRect();
      const round=n=>Math.round(n*10)/10;
      return [b.x,b.y,b.width,b.height].map(round);
    };
    const controls=showroom.buttons.map(selector=>{
      const el=track.querySelector(selector), b=el?.getBoundingClientRect();
      if(!el || !b)return null;
      const hit=[.25,.5,.75].every(x=>[.2,.5,.8].every(y=>el.contains(document.elementFromPoint(b.left+b.width*x,b.top+b.height*y))));
      return {selector,text:el.textContent.trim(),box:box(el),hit,inside:b.width>0&&b.height>=43.5&&b.left>=left-.5&&b.right<=right+.5&&b.top>=top-.5&&b.bottom<=bottom+.5};
    });
    const copy=track.querySelector(showroom.copy);
    const title=track.querySelector('h2');
    const intro=title.nextElementSibling;
    return {
      index,card:caption?.dataset[showroom.attr],mode:track.dataset.desktopFit ?? '',position,
      pinned:track.hasAttribute('data-pinned'),header:header.dataset.headerContext,
      headerVisible:getComputedStyle(header).visibility==='visible'&&Number(getComputedStyle(header).opacity)>.95,
      inset:Math.round(h.bottom*10)/10,bottom,scrollY,
      caption:box(caption),stage:box(visual),title:box(title),intro:box(intro),copy:box(copy),
      inside:[title,intro,copy,visual].every(el=>{
        const b=el?.getBoundingClientRect();
        return b && b.height>0 && b.top>=top-.75 && b.bottom<=bottom+.75;
      }),
      text:copy?.textContent?.trim(), presentation:[getComputedStyle(title).fontSize,getComputedStyle(copy.querySelector('h3')).fontSize,getComputedStyle(copy.querySelector('p')).fontSize],
      controls, approval:[track.offsetHeight,reel.offsetHeight,getComputedStyle(reel).top,getComputedStyle(chapter).paddingTop,getComputedStyle(chapter).paddingBottom,
        Math.round(stage.height*10)/10,Math.round(stage.width*10)/10],
      staticCards:track.querySelectorAll(showroom.staticCards).length,
    };
  }

  async function seek(showroom,index) {
    for(let attempt=0;attempt<6;attempt++) {
        const expected=await call((s,i)=>{
      const track=document.querySelector(s.track),reel=track.firstElementChild;
      const inset=parseFloat(getComputedStyle(reel).top);
      const ids=[...track.querySelectorAll(s.image)].map(node=>node.dataset[s.attr]);
      if(!Number.isFinite(inset) || getComputedStyle(reel).position!=='sticky')return null;
      const travel=track.offsetHeight-reel.offsetHeight;
      const y=Math.round(scrollY+track.getBoundingClientRect().top-inset+travel*(i===0?.06:i===s.count-1?.94:i/(s.count-1)));
      scrollTo({top:y,behavior:'instant'});
      return ids[i];
    },showroom,index);
      if(!expected)return false;
      await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
      const steady=query(showroom.caption)+'?.dataset.'+showroom.attr+'==='+JSON.stringify(expected)+
        ' && '+query('.lab-header')+'.dataset.headerContext==='+JSON.stringify(showroom.state);
      if(!await evaluate(steady))continue;
      await until('Number(getComputedStyle('+query('.lab-header')+').opacity)>.98',showroom.state);
      if(await evaluate(steady))return true;
    }
    throw new Error('Could not stabilize '+showroom.key+' card '+index+' '+JSON.stringify(await call(measure,showroom,index)));
  }

  async function verifyNatural(showroom) {
    return call(async (s)=>{
      const track=document.querySelector(s.track);
      const cards=[...track.querySelectorAll(s.staticCards)];
      const links=cards.map(card=>card.querySelector(s.buttons[0]));
      if(s.buttons.length>1)links.push(track.querySelector(s.buttons[1]));
      if(cards.length!==s.count)return false;
      for(const link of links) {
        if(!link?.checkVisibility({visibilityProperty:true,opacityProperty:true}))return false;
        link.scrollIntoView({block:'center',behavior:'instant'});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const b=link.getBoundingClientRect();
        const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
        if(b.height<43.5 || b.top<0 || b.bottom>innerHeight+.5 || !link.contains(hit))return false;
      }
      return true;
    },showroom);
  }

  async function screenshot(file) {
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(join(artifact,file),Buffer.from(shot.data,'base64'));
  }

  async function clickAt(button) {
    const [x,y,w,h]=button.box;
    const pos={x:x+w/2,y:y+h/2,button:'left',clickCount:1};
    await send('Input.dispatchMouseEvent',{type:'mousePressed',...pos});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',...pos});
  }

  async function exercise(showroom,record) {
    if(showroom.key==='portfolio') {
      await evaluate('window.lastPortfolioLink=null');
      const selector=query('.portfolio-active .portfolio-visit');
      const link=await evaluate(selector+'.href');
      assert.equal(await evaluate(selector+'.target'),'_blank');
      assert.match(await evaluate(selector+'.rel'),/noopener/);
      await clickAt(record.controls[0]);
      await until('window.lastPortfolioLink==='+JSON.stringify(link),'customer website click');
      return;
    }
    await clickAt(record.controls[0]);
    await until(query('#project-configurator')+'.open','quotation opens the Conversion Center');
    const interest=showroom.key==='servicos'
      ? {web:'web',web3d:'web3d',brand:'brand',paid:'paid',receptionist:'receptionist'}[record.card]
      : {reviewPlate:'nfc',tshirt:'apparel',vanDesign:'vehicle',businessCard:'stationery',banner:'signage'}[record.card];
    assert(interest,'A known project interest');
    const option='input[type=checkbox][value='+JSON.stringify(interest)+']';
    await call(selector=>{
      const dialog=document.querySelector('#project-configurator');
      if(!dialog.querySelector(selector)) {
        dialog.querySelectorAll('.project-more[aria-expanded=false]').forEach(button=>button.click());
      }
    },option);
    await until(query('#project-configurator '+option)+'?.checked',interest+' preselection');
    await evaluate(query('.project-close')+'.click()');
    await until('!'+query('#project-configurator')+'.open','close Conversion Center');
    const cat=showroom.key==='servicos'?'.showroom-dialog':'.product-dialog';
    const current=await call(measure,showroom,record.index);
    await clickAt(current.controls[1]);
    await until(query(cat)+'.open','catalogue click');
    await evaluate(query(cat+' button[class$="-close"]')+'.click()');
    await until('!'+query(cat)+'.open','close catalogue');
  }

  async function recordShowrooms() {
    const start=await call(()=>{
      const first=document.getElementById('solucoes');
      return Math.max(0,first.getBoundingClientRect().top+scrollY-90);
    });
    const finish=await call(()=>{
      const portfolio=document.getElementById('portfolio');
      return portfolio.getBoundingClientRect().bottom+scrollY-85;
    });
    await evaluate('scrollTo({top:'+start+',behavior:"instant"})');
    await delay(230);
    evidenceFrames=[];
    await send('Page.startScreencast',{format:'jpeg',quality:81,maxWidth:1366,maxHeight:625,everyNthFrame:2});
    await call(async (from,to)=>{
      const start=performance.now();
      await new Promise(resolve=>{
        function frame(now) {
          const phase=Math.min(1,(now-start)/11600);
          scrollTo({top:from+(to-from)*phase,behavior:'instant'});
          if(phase<1)requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
    },start,finish);
    await send('Page.stopScreencast');
    assert(evidenceFrames.length>45,'Continuous compact-desktop recording');
    await writeFile(join(artifact,'desktop-frames.json'),JSON.stringify(evidenceFrames));
    evidenceFrames=undefined;
  }

  for(const [physicalWidth,physicalHeight] of sizes) {
    for(const zoom of (zoomAudit?[1.1,1.25,1.5]:[1])) {
      const width=Math.floor(physicalWidth/zoom),height=Math.floor(physicalHeight/zoom);
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:zoom,mobile:width<=390});
      for(const theme of themes)for(const [locale,lang] of locales) {
        const label=[physicalWidth,physicalHeight,Math.round(zoom*100),theme,locale].join('-');
        await load(locale,lang,theme);
        const chapters=[];
        for(const showroom of showrooms) {
          const cards=[];
          const indices=Array.from({length:showroom.count},(_,i)=>i);
          for(const index of indices) {
            const sticky=await seek(showroom,index);
            const record=await call(measure,showroom,index);
            cards.push(record);
            if(evidence && index===(showroom.key==='servicos'?1:0))await screenshot(label+'-'+showroom.key+'.png');
            if(baseline || width<900)continue;
            if(!sticky) {
              if(!await verifyNatural(showroom))failures.push([label,showroom.key,'missing accessible natural fallback',record]);
              break;
            }
            const invalid=!record.pinned || !record.inside || !record.headerVisible || record.controls.some(b=>!b?.inside || !b.hit);
            if(invalid)failures.push([label,showroom.key,index,record]);
            if(!invalid && !evidence && physicalWidth===1366 && physicalHeight===625 && theme==='light' && locale==='pt')await exercise(showroom,record);
          }
          chapters.push({showroom:showroom.key,cards});
        }
        if (evidence && !baseline && width===1366) await recordShowrooms();
        results.push({label,width,height,zoom,chapters});
        await writeFile(join(artifact,'report.json'),JSON.stringify({results,failures,runtime},null,2));
        console.log(label, 'viewport',width+'×'+height,'·',chapters.map(c=>c.cards.length).join('/'),'cards ·',failures.length,'failures');
      }
    }
  }
  if(!baseline) {
    assert.equal(runtime.length,0,runtime.slice(0,3).join('\n'));
    assert.equal(failures.length,0,JSON.stringify(failures.slice(0,2)));
  }
} finally {
  socket?.close();
  chrome.kill();
  await server?.close();
}

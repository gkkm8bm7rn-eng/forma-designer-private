import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
// Isolated A/B fixtures: identical checked-out HTML, JS, data and photos. Only CSS bytes differ.
const cleanCommit='b8fb8e9a5f8a14bc0feaf5ed7128f6593313a1d6';
execFileSync('git',['fetch','--depth=1','origin',cleanCommit],{stdio:'inherit'});
const cleanCss=execFileSync('git',['show',cleanCommit+':storefront.css'],{maxBuffer:2e6});
const originalCommit='f408b27e5487f224d23fd80e1b35827b8e1caf5d';
execFileSync('git',['fetch','--depth=1','origin',originalCommit],{stdio:'inherit'});
const originalCss=execFileSync('git',['show',originalCommit+':storefront.css'],{maxBuffer:2e6});
assert.equal(createHash('sha256').update(originalCss).digest('hex'),'1a4e498086313557d3bb0382b796c7d41661916c4be00490c5abea74403afa61');
assert.equal(originalCss.length,160442);assert.equal(cleanCss.length,121184);
assert.equal(createHash('sha256').update(cleanCss).digest('hex'),'008d8779cb285ac25236536617241e8bcafb6b7e949415df4a80cf804a346b6c');
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const root=process.cwd();const cache=new Map();
const server=createServer(async(req,res)=>{try{
 const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);const match=p.match(/^\/(original|clean)\/(.*)$/);if(!match){res.writeHead(404).end();return;}
 const [,mode,relative]=match;const file=relative||'index.html';const absolute=path.resolve(root,file);if(!absolute.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 const key=file==='storefront.css'?mode+':'+file:file;let entry=cache.get(key);
 if(!entry){const raw=file==='storefront.css'?(mode==='clean'?cleanCss:originalCss):await fs.readFile(absolute);const type=mime[path.extname(file)]||'application/octet-stream';const zipped=/^(text\/|application\/(javascript|json))/.test(type);entry={data:zipped?gzipSync(raw,{level:6}):raw,type,zipped};if(zipped)cache.set(key,entry);}
 res.writeHead(200,{'Content-Type':entry.type,'Content-Length':entry.data.length,'Cache-Control':'no-store',...(entry.zipped?{'Content-Encoding':'gzip'}:{})});res.end(entry.data);
 }catch(e){res.writeHead(404).end();}});
await new Promise(r=>server.listen(8765,'127.0.0.1',r));
const browser=await chromium.launch();
const samples={original:[],clean:[],live:[]};
try{
  for(let trial=0;trial<5;trial++){
    // Rotate order to avoid systematic runner warm-up effects.
    for(const mode of (trial<3?['original','clean','live']:['original','clean']).map((_,i,a)=>a[(i+trial)%a.length])){
      const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
      const page=await context.newPage();
      const session=await context.newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled',{cacheDisabled:true});
      await session.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
      await session.send('Emulation.setCPUThrottlingRate',{rate:4});
      await page.addInitScript(()=>{
        window.firstPerf={cards:null,photos:null,veil:null,ready:null};
        function frame(){
          const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
          if(imgs.length===2&&window.firstPerf.cards===null)window.firstPerf.cards=performance.now();
          if(imgs.length===2&&imgs.every(i=>i.complete&&i.naturalWidth>0)&&window.firstPerf.photos===null)window.firstPerf.photos=performance.now();
          const loader=document.getElementById('siteLoader');
          if((!loader||loader.classList.contains('is-done'))&&window.firstPerf.cards!==null&&window.firstPerf.veil===null)window.firstPerf.veil={time:performance.now(),reason:loader?.dataset.releaseReason||'detached'};
          if(window.firstPerf.photos!==null&&window.firstPerf.veil!==null&&window.firstPerf.ready===null)window.firstPerf.ready=performance.now();
          if(window.firstPerf.ready===null)requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      await page.goto(mode==='live'?'https://gkkm8bm7rn-eng.github.io/forma-designer-private/?tetopt_internal=on':'http://127.0.0.1:8765/'+mode+'/?tetopt_internal=on',{waitUntil:'domcontentloaded',timeout:60000});
      await page.waitForFunction(()=>window.firstPerf.ready!==null,null,{timeout:60000});
      const result=await page.evaluate(()=>{
        const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
        const timing=performance.getEntriesByType('resource');
        const image=imgs.map(i=>{const r=timing.find(e=>e.name===i.currentSrc);return{url:i.currentSrc,width:i.naturalWidth,bytes:r?.encodedBodySize,start:r?.startTime,end:r?.responseEnd}});
        const data=timing.filter(e=>/catalog-index\.json|storefront\.css|\/app\.js/.test(e.name)).map(e=>({path:new URL(e.name).pathname.split('/').pop(),encoded:e.encodedBodySize,decoded:e.decodedBodySize,start:e.startTime,end:e.responseEnd})); return {...window.firstPerf,image,data,analyticsMode:document.documentElement.dataset.analyticsMode,release:document.querySelector('link[href^="storefront.css"]')?.href,count:document.querySelectorAll('#productGrid .product-card').length,networkBeforeRow:timing.filter(e=>e.startTime<=window.firstPerf.photos).length};
      });
      assert.equal(result.analyticsMode,'internal','Analytics suppression must be active');
      assert.equal(result.count,24);
      const css=result.data.find(x=>x.path==='storefront.css');assert.equal(css?.decoded,mode==='original'?160442:121184,'Wrong CSS version in A/B');
      if(mode==='live')assert.ok(result.release.includes('cssclean1'),'Public site still stale');
      assert.ok(result.image.every(x=>x.width>0&&x.bytes>0),'Missing image timing');
      assert.ok(result.image.every(x=>x.url.includes('/assets/products/')),'Unexpected first-row photo');
      samples[mode].push(result);
      console.log('PERF',trial,mode,JSON.stringify(result));
      await context.close();
    }
  }
  for(const [mode,series] of Object.entries(samples)){
    const median=(values)=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
    console.log('MEDIAN',mode,JSON.stringify({n:series.length,cardsMs:Math.round(median(series.map(x=>x.cards))),cssBytes:median(series.map(x=>x.data.find(y=>y.path==='storefront.css').encoded)),firstTwoMs:Math.round(median(series.map(x=>x.photos))),visibleReadyMs:Math.round(median(series.map(x=>x.ready))),photoBytes:median(series.map(x=>x.image.reduce((a,b)=>a+b.bytes,0))),imageRequestStartMs:Math.round(median(series.map(x=>Math.min(...x.image.map(i=>i.start)))))}));
  }
}finally{await browser.close();await new Promise(r=>server.close(r))}

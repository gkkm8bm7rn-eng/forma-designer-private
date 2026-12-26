import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
const browser=await chromium.launch();
const samples={forma:[],tetopt:[]};
try{
  for(let trial=0;trial<3;trial++){
    // Rotate order to avoid systematic runner warm-up effects.
    for(const mode of ['forma','tetopt'].map((_,i,a)=>a[(i+trial)%a.length])){
      const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
      const page=await context.newPage();
      const session=await context.newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled',{cacheDisabled:true});
      await session.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
      await session.send('Emulation.setCPUThrottlingRate',{rate:4});
      await page.addInitScript(()=>{
        window.firstPerf={cards:null,photos:null,veil:null};
        function frame(){
          const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
          if(imgs.length===2&&window.firstPerf.cards===null)window.firstPerf.cards=performance.now();
          if(imgs.length===2&&imgs.every(i=>i.complete&&i.naturalWidth>0)&&window.firstPerf.photos===null)window.firstPerf.photos=performance.now();
          const loader=document.getElementById('siteLoader');
          if(loader?.classList.contains('is-done')&&window.firstPerf.veil===null)window.firstPerf.veil={time:performance.now(),reason:loader.dataset.releaseReason};
          if(window.firstPerf.photos===null||window.firstPerf.veil===null)requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      await page.goto('https://gkkm8bm7rn-eng.github.io/'+(mode==='forma'?'forma-designer-private':'tetopt')+'/?tetopt_internal=on',{waitUntil:'domcontentloaded',timeout:60000});
      await page.waitForFunction(()=>window.firstPerf.photos!==null,null,{timeout:60000});
      const result=await page.evaluate(()=>{
        const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
        const timing=performance.getEntriesByType('resource');
        const image=imgs.map(i=>{const r=timing.find(e=>e.name===i.currentSrc);return{url:i.currentSrc,width:i.naturalWidth,bytes:r?.encodedBodySize,start:r?.startTime,end:r?.responseEnd}});
        const data=timing.filter(e=>/catalog-index\.json|storefront\.css|\/app\.js/.test(e.name)).map(e=>({path:new URL(e.name).pathname.split('/').pop(),encoded:e.encodedBodySize,decoded:e.decodedBodySize,start:e.startTime,end:e.responseEnd})); return {...window.firstPerf,image,data,analyticsMode:document.documentElement.dataset.analyticsMode,release:document.querySelector('link[href^="storefront.css"]')?.href,count:document.querySelectorAll('#productGrid .product-card').length,networkBeforeRow:timing.filter(e=>e.startTime<=window.firstPerf.photos).length};
      });
      assert.equal(result.analyticsMode,'internal','Analytics suppression must be active');
      assert.equal(result.count,24);
      assert.ok(result.image.every(x=>x.width>0&&x.bytes>0),'Missing image timing');
      assert.ok(result.image.every(x=>x.url.includes('/assets/products/')),'Unexpected first-row photo');
      samples[mode].push(result);
      console.log('PERF',trial,mode,JSON.stringify(result));
      await context.close();
    }
  }
  for(const [mode,series] of Object.entries(samples)){
    const median=(values)=>values.sort((a,b)=>a-b)[1];
    console.log('MEDIAN',mode,JSON.stringify({cardsMs:Math.round(median(series.map(x=>x.cards))),firstTwoMs:Math.round(median(series.map(x=>x.photos))),photoBytes:median(series.map(x=>x.image.reduce((a,b)=>a+b.bytes,0))),imageRequestStartMs:Math.round(median(series.map(x=>Math.min(...x.image.map(i=>i.start)))))}));
  }
}finally{await browser.close()}

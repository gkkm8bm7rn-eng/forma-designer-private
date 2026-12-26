import assert from 'node:assert/strict';
import { webkit, devices } from 'playwright';

const browser=await webkit.launch({headless:true});
const errors=[];
try {
  const context=await browser.newContext({...devices['iPhone 13'], serviceWorkers:'allow'});
  // Record exactly when the startup veil lets a real visitor see the catalog.
  await context.addInitScript(()=>{
    window.__photoLoaderRelease=null;
    window.__swStarts=[];
    if(navigator.serviceWorker){
      const original=navigator.serviceWorker.register.bind(navigator.serviceWorker);
      navigator.serviceWorker.register=function(...args){
        const images=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
        window.__swStarts.push({loaded:images.filter(img=>img.complete&&img.naturalWidth>0).length,elapsed:performance.now()});
        return original(...args);
      };
    }
    new MutationObserver(()=>{
      const loader=document.getElementById('siteLoader');
      if(!loader?.classList.contains('is-done')||window.__photoLoaderRelease)return;
      const images=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2);
      window.__photoLoaderRelease={reason:loader.dataset.releaseReason,loaded:images.filter(img=>img.complete&&img.naturalWidth>0).length};
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  });
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  const url='http://127.0.0.1:8765/?tetopt_internal=on';
  // Controlled latency on a clean first visit (not a real cellular speed test).
  const delayPhoto=async route=>{await new Promise(resolve=>setTimeout(resolve,700));await route.continue()};
  await page.route('**/assets/products/**',delayPhoto);
  for (let visit=1;visit<=2;visit++){
    if(visit===1) await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
    else await page.reload({waitUntil:'domcontentloaded',timeout:45000});
    await page.locator('#productGrid .product-card').first().waitFor({timeout:45000});
    await page.waitForFunction(()=>document.querySelectorAll('#productGrid .product-card').length===24,null,{timeout:30000});
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('#productGrid .product-image-stage img')).slice(0,2).every(img=>img.complete&&img.naturalWidth>0),null,{timeout:30000});
    const check=await page.evaluate(()=>({
      count:document.querySelectorAll('#productGrid .product-card').length,
      deferred:document.querySelectorAll('#productGrid img[data-deferred-src]').length,
      firstImages:Array.from(document.querySelectorAll('#productGrid .product-image-stage img')).slice(0,2).map(img=>({url:img.currentSrc,loaded:img.naturalWidth>0,priority:img.getAttribute('fetchpriority'),decoding:img.getAttribute('decoding')})),
      viewport:innerWidth,
      scrollWidth:document.documentElement.scrollWidth,
      gridHeight:document.getElementById('productGrid').getBoundingClientRect().height
    }));
    await page.waitForFunction(()=>window.__photoLoaderRelease!==null,null,{timeout:10000});
    const veil=await page.evaluate(()=>window.__photoLoaderRelease);
    assert.deepEqual(veil,{reason:'photos-ready',loaded:2},'Loader released before first photos: '+JSON.stringify(veil));
    await page.locator('#siteLoader').waitFor({state:'hidden',timeout:10000});
    console.log('PASS: startup animation waited for both first-row images');
    assert.ok(check.firstImages.every(img=>img.priority==='high'&&img.decoding==='sync'),'First-row priorities were overwritten');
    await page.waitForFunction(()=>window.__swStarts.length>0,null,{timeout:15000});
    const backgroundStart=await page.evaluate(()=>window.__swStarts[0]);
    assert.equal(backgroundStart.loaded,2,'Offline-cache setup competed with first-row photos');
    console.log('PASS: offline setup started only after first-row images; '+JSON.stringify(backgroundStart));
    if(visit===1)await page.unroute('**/assets/products/**',delayPhoto);
    assert.equal(check.count,24);
    assert.ok(check.deferred>0,'Offscreen mobile photos must remain deferred before scrolling');
    assert.ok(check.firstImages.every(img=>img.loaded&&img.url.startsWith(locationOrigin(url))), 'First photo must load from local site');
    assert.ok(check.gridHeight>400,'Catalog layout height is unexpectedly small');
    assert.ok(check.scrollWidth<=check.viewport+2,'Mobile layout overflows horizontally');
    console.log('PASS: iPhone WebKit visit '+visit+'; '+JSON.stringify(check));
  }
  const target=page.locator('#productGrid .product-image-stage').first();
  console.log('Before tapping product: '+JSON.stringify(await page.evaluate(()=>{
    const el=document.querySelector('#productGrid .product-image-stage');
    const r=el.getBoundingClientRect();
    return {scrollY,top:r.top,height:r.height,scrollBehavior:getComputedStyle(document.documentElement).scrollBehavior};
  })));
  await page.evaluate(()=>{
    document.documentElement.style.scrollBehavior='auto';
    document.querySelector('#productGrid .product-image-stage')?.scrollIntoView({behavior:'instant',block:'center'});
  });
  console.log('After direct scroll: '+JSON.stringify(await page.evaluate(()=>{
    const el=document.querySelector('#productGrid .product-image-stage');
    const r=el.getBoundingClientRect();
    return {scrollY,top:r.top,height:r.height};
  })));
  const point=await page.evaluate(()=>{
    const stage=document.querySelector('#productGrid .product-image-stage');
    const rect=stage.getBoundingClientRect();
    const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    const element=document.elementFromPoint(x,y);
    return {x,y,hitMatches:!!element&&(element===stage||stage.contains(element)),hitTag:element?.tagName};
  });
  assert.ok(point.hitMatches,'First product image is blocked by another element: '+JSON.stringify(point));
  await page.touchscreen.tap(point.x,point.y);
  await page.locator('.product-dialog[open]').waitFor({timeout:30000});
  assert.ok(await page.locator('#productDetail').textContent(),'Product details are empty');
  await page.waitForFunction(()=>document.querySelector('#galleryMain')?.naturalWidth>0,null,{timeout:30000});
  const galleryCount=await page.locator('#productDialog .thumbnail').count();
  assert.ok(await page.locator('#productDialog .thumbnail img').evaluateAll(imgs=>imgs.every(img=>img.getAttribute('loading')==='eager'&&img.getAttribute('fetchpriority')==='low')),'Thumbnail priorities were overwritten');
  assert.ok(galleryCount>=2,'Expected multi-photo fixture');
  await page.waitForFunction(()=>[...document.querySelectorAll('#productDialog .thumbnail img')].every(img=>img.complete&&img.naturalWidth>0),null,{timeout:30000});
  const initial=await page.locator('#galleryMain').getAttribute('src');
  await page.locator('#productDialog .thumbnail').nth(1).click();
  await page.waitForFunction(before=>{const img=document.querySelector('#galleryMain');return img?.complete&&img.naturalWidth>0&&img.getAttribute('src')!==before},initial,{timeout:30000});
  console.log('PASS: all product thumbnails loaded and second frame switched');
  assert.deepEqual(errors,[],'JavaScript page errors');
  console.log('PASS: product dialog, no uncaught JavaScript exceptions');
  await page.locator('#productDialog .dialog-close').click();
  await page.locator('#productDialog').waitFor({state:'hidden'});
  const widths=[320,350,351,359,360,375,380,381,390,394,395,414,415,430,431,440,520,521,568,640,641,768,820,844,900,901,1024,1280,1366,1920,2560];
  const issues=[];
  async function measure(stage){
    const row=await page.evaluate(()=>{
      const w=document.documentElement.clientWidth;
      const diff={};
      for(const selector of ['.site-header','#cartButton','#cartCount','#searchForm','#productGrid','#productDialog[open]','#productDetail','.detail-scroll','.detail-copy h2','.detail-sticky-actions']){
        const el=document.querySelector(selector);
        if(!el||!el.offsetWidth)continue;
        const r=el.getBoundingClientRect();
        const over=Math.max(0,Math.round(r.right-w),Math.round(-r.left),selector==='#cartButton'?0:el.scrollWidth-el.clientWidth);
        if(over>2)diff[selector]=over;
      }
      return {w,extra:document.documentElement.scrollWidth-w,search:parseFloat(getComputedStyle(document.querySelector('#searchInput')).fontSize),diff};
    });
    console.log('Layout',stage,JSON.stringify(row));
    if(row.extra>2||Object.keys(row.diff).length||row.search<16)issues.push([stage,row]);
  }
  for(const width of widths){
    await page.setViewportSize({width,height:width===844?390:width===568?320:width<500?844:900});
    await page.locator('#searchInput').fill('');
    await measure('catalog');
    await page.locator('#searchInput').fill('M-24226');
    await page.locator('#searchForm .search-submit').click();
    await measure('search');
    await page.locator('#productGrid .product-image-stage').first().click();
    await page.locator('#productDialog[open] h2').filter({hasText:'M-24226'}).waitFor({timeout:8000});
    await measure('dialog');
    await page.locator('#productDialog .dialog-close').click();
    await page.locator('#productDialog').waitFor({state:'hidden'});
    await measure('closed');
  }
  assert.deepEqual(issues,[],'Viewport overflow or small search input');
  await context.close();
} finally {
  await browser.close();
}
function locationOrigin(value){return new URL(value).origin;}

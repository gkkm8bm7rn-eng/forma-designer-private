// Build and verify the fast viewport candidate from authoritative catalog data. Run only on a development branch.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chromium, webkit, devices } from 'playwright';
const root=process.cwd(),tmp=await fs.mkdtemp(path.join(os.tmpdir(),'forma-first-view-'));
const baseline={index:await fs.readFile('index.html','utf8'),app:await fs.readFile('app.js','utf8'),variants:await fs.readFile('variants.js','utf8'),cart:await fs.readFile('cart-feedback.js','utf8'),loader:await fs.readFile('media-policy.js','utf8')};
const overrides={baseline:{},preview:{}};
const MIME={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const compressed=new Map();
const server=createServer(async(req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const m=pathname.match(/^\/(baseline|preview)\/(.*)$/);if(!m){res.writeHead(404).end();return}
 const mode=m[1],file=m[2]||'index.html',dir=file.startsWith('assets/card-previews/')?tmp:root,abs=path.resolve(dir,file);
 if(!abs.startsWith(dir+path.sep)){res.writeHead(403).end();return}
 const type=MIME[path.extname(file)]||'application/octet-stream',zip=/^(text\/|application\/(javascript|json))/.test(type);
 const key=mode+'|'+file;let bytes=compressed.get(key);
 if(!bytes){const raw=overrides[mode][file]!==undefined?Buffer.from(overrides[mode][file]):await fs.readFile(abs);bytes=zip?gzipSync(raw,{level:6}):raw;if(zip)compressed.set(key,bytes)}
 res.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,'Cache-Control':'no-store',...(zip?{'Content-Encoding':'gzip'}:{})});res.end(bytes)
}catch(e){res.writeHead(404).end()}});
await new Promise(r=>server.listen(8765,'127.0.0.1',r));
const url=(mode,hash='')=>'http://127.0.0.1:8765/'+mode+'/?tetopt_internal=on'+hash;
const browser=await chromium.launch();
const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,'Unexpected patch anchor '+a.slice(0,100));return s.replace(a,b)};
let media;
const snapshot=async(page)=>page.evaluate(()=>{
 const list=state.filtered.slice(0,24);
 return {cards:list.map((p,i)=>cardTemplate(p,i)).join(''),images:list.map(p=>currentVariant(p,p._selected).primaryImage),ids:list.map(p=>p.id),sources:list.map(p=>currentVariant(p,p._selected).sourceId),articles:list.map(p=>currentVariant(p,p._selected).article),categories:els.categories.innerHTML,count:els.count.textContent,title:els.title.textContent,pages:els.pages.innerHTML};
});
async function openReady(engine,mode,width,hash=''){
 const context=await engine.newContext({...(width<=640?devices['iPhone 13']:devices['Desktop Chrome']),viewport:{width,height:width<=640?844:900},serviceWorkers:'block'});
 const page=await context.newPage();await page.goto(url(mode,hash),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{try{return state.products.length>0&&history.state!==null&&!document.querySelector('#productGrid').inert}catch{return false}},null,{timeout:45000});
 return {context,page};
}
try{
 const seeds={};
 for(const width of [320,390]){
  const {context,page}=await openReady(browser,'baseline',width);
  seeds[width]=await snapshot(page);assert.equal(seeds[width].ids.length,24);await context.close()
 }
 assert.deepEqual(seeds[320].ids,seeds[390].ids);assert.deepEqual(seeds[320].sources,seeds[390].sources);
 // Use real canonical primary photo paths, never filenames guessed from SKU.
 const images=[...new Set(seeds[390].images)];assert.equal(images.length,24);
 const py="from PIL import Image,ImageOps,ImageChops,ImageStat\nfrom pathlib import Path\nimport sys,json,hashlib,math\nroot,tmp=map(Path,sys.argv[1:3])\nout=tmp/'assets/card-previews';out.mkdir(parents=True)\nresult={}\nfor p in json.loads(sys.argv[3]):\n src=root/p\n assert src.is_file(),p\n with Image.open(src) as orig:\n  im=ImageOps.exif_transpose(orig).convert('RGB');icc=orig.info.get('icc_profile')\n  row={'originalBytes':src.stat().st_size,'originalWidth':im.width,'originalHeight':im.height}\n  for label,width in [('small',480),('large',720)]:\n   preview=im.copy();preview.thumbnail((width,width),Image.Resampling.LANCZOS)\n   stem=hashlib.sha256(src.read_bytes()).hexdigest()[:16]+'-'+str(width)+'.webp';dest=out/stem\n   preview.save(dest,'WEBP',quality=86,method=6,**({'icc_profile':icc} if icc else {}))\n   with Image.open(dest) as encoded:\n    sq=ImageStat.Stat(ImageChops.difference(preview,encoded.convert('RGB'))).rms\n    mse=sum(x*x for x in sq)/3\n   row[label]='assets/card-previews/'+stem;row[label+'Bytes']=dest.stat().st_size;row[label+'Size']=list(preview.size);row[label+'PSNR']=round(10*math.log10(255**2/max(mse,1e-10)),2)\n  result[p]=row\nprint(json.dumps(result,ensure_ascii=False))";
 media=JSON.parse(execFileSync('python3',['-c',py,root,tmp,JSON.stringify(images)],{encoding:'utf8',maxBuffer:2e6}));
 assert.equal(Object.keys(media).length,24);console.log('PREVIEW_QUALITY',JSON.stringify(media));
 const dataBase=baseline.app.match(/const DATA_BASE='([^']+)'/)[1];
 const photoVersion=baseline.app.match(/'\?catalog=([^']+)'/)[1];
 // Generate preview paths from the actual current catalog and canonical ranking.
 // Inline JSON is escaped to prevent markup in product fields from terminating a script.
 const safe=v=>JSON.stringify(v).replace(/</g,'\\u003c');
 const paths=Object.fromEntries(Object.entries(media).map(([p,v])=>[p,{small:v.small,large:v.large}]));
 const head=''+
'<script>(function(){const media='+safe(paths)+';const version='+safe(photoVersion)+';'+
'window.__criticalCardCount=()=>innerWidth>=1900?7:innerWidth>=1500?6:innerWidth>=1250?5:innerWidth>1000?4:2;'+
'window.__previewPath=function(p,base){if(base&&base!=='+safe(dataBase)+')return p;const v=media[p];if(!v)return p;const width=(innerWidth/window.__criticalCardCount())*(devicePixelRatio||1);return width<=480?v.small:width<=720?v.large:p};'+
'window.__previewMediaUrl=p=>new URL(window.__previewPath(p),document.baseURI).href+"?catalog="+version;'+
'let fresh=location.hash===""||location.hash==="#catalog";try{for(const k of ["forma:favorites","forma:recent","forma-designer-private:cart:v2"]){const v=JSON.parse(localStorage.getItem(k)||"null");if(v&&Object.keys(v).length)fresh=false}}catch{fresh=false}window.__freshViewport=fresh;'+
'if(fresh){const n=window.__criticalCardCount();for(const p of '+safe(seeds[390].images.slice(0,7))+'.slice(0,n)){const l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.href=window.__previewMediaUrl(p);document.head.append(l)}}'+
'window.__earlyCatalogBase='+safe(dataBase)+';window.__earlyCatalog=Promise.all(["catalog-index.json","category-assignments.json","catalog-routing.json"].map(p=>fetch('+safe(dataBase)+'+p,{cache:"no-cache"})));window.__earlyCatalog.catch(()=>{});'+
'const nav=performance.getEntriesByType("navigation")[0];if(location.hash===""&&nav?.type==="navigate"&&scrollY===0){const prev=document.documentElement.style.overflowAnchor;document.documentElement.style.overflowAnchor="none";let userInput=false,finished=false;const events=["wheel","touchstart","pointerdown","keydown"];const input=()=>{userInput=true};for(const name of events)addEventListener(name,input,{passive:true,capture:true});window.__finishFastViewport=()=>{if(finished)return;finished=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!userInput&&(location.hash===""||location.hash==="#catalog"))window.scrollTo({top:0,left:0,behavior:"instant"});document.documentElement.style.overflowAnchor=prev;for(const name of events)removeEventListener(name,input,true)}))};setTimeout(window.__finishFastViewport,7000)}'+
'const originals=new Map();for(const [p,v] of Object.entries(media)){for(const key of ["small","large"]){originals.set(new URL(v[key],document.baseURI).pathname,new URL(p,document.baseURI).href+"?catalog="+version)}}document.addEventListener("error",e=>{const img=e.target;if(!(img instanceof HTMLImageElement)||!(img.currentSrc||img.src))return;const original=originals.get(new URL(img.currentSrc||img.src).pathname);if(original){img.removeAttribute("srcset");img.src=original}},true);})()</script>';
 const mediaPatch=patch(patch(baseline.variants,'imageUrl(variant.primaryImage))}" alt=','imageUrl(window.__previewPath?.(variant.primaryImage,DATA_BASE)||variant.primaryImage))}" alt='),'firstScreenImage=priorityIndex<(mobileWebKitSafe?2:4)','firstScreenImage=priorityIndex<(window.__criticalCardCount?.()??(mobileWebKitSafe?2:4))');
 const loaderPatch=patch(patch(patch(baseline.loader,"cards.slice(0,window.matchMedia('(max-width:640px)').matches?2:4)","cards.slice(0,window.__criticalCardCount?.()??(window.matchMedia('(max-width:640px)').matches?2:4))"),"loader.remove();return}","loader.remove();window.__finishFastViewport?.();return}"),"window.setTimeout(()=>loader.remove(),420);","window.setTimeout(()=>{loader.remove();window.__finishFastViewport?.()},420);");
 const cartPatch=patch(baseline.cart,"var highCount=weak?(mobile?2:3):(mobile?4:6);","var highCount=window.__criticalCardCount();").replace("img.setAttribute('loading',mobile||high?'eager':'lazy');","img.setAttribute('loading',high||img.hasAttribute('data-deferred-src')?'eager':'lazy');").replace("img.setAttribute('fetchpriority',high?'high':'low');","img.setAttribute('fetchpriority',high?'high':mobile?'auto':'low');");
 // Only initial catalogue fetch starts in the head; detail shards remain on demand.
 let app=patch(baseline.app,"await Promise.all([fetch(DATA_BASE+'catalog-index.json',{cache:'no-cache'}),fetch(DATA_BASE+'category-assignments.json',{cache:'no-cache'}),fetch(DATA_BASE+'catalog-routing.json',{cache:'no-cache'})])","await ((window.__earlyCatalogBase===DATA_BASE&&window.__earlyCatalog)||Promise.all([fetch(DATA_BASE+'catalog-index.json',{cache:'no-cache'}),fetch(DATA_BASE+'category-assignments.json',{cache:'no-cache'}),fetch(DATA_BASE+'catalog-routing.json',{cache:'no-cache'})]))");
 app=patch(app,"window.auditVariantPresentation?.(state.products);","(window.requestIdleCallback||((fn)=>setTimeout(fn,1000)))(()=>window.auditVariantPresentation?.(state.products),{timeout:2000});");
 let previewIndex=baseline.index.replace('<link rel="stylesheet" href="storefront.css',head+'<link rel="stylesheet" href="storefront.css');
 overrides.preview={'index.html':previewIndex,'variants.js':mediaPatch,'cart-feedback.js':cartPatch,'app.js':app,'media-policy.js':loaderPatch};
 // The release shell references immutable versioned resources. Update every shell reference and checksum.
 const sw=await fs.readFile('sw.js','utf8');
 const oldVersion=sw.match(/const SHELL_VERSION="([^"]+)"/)[1],newVersion=oldVersion+'-fastview1';
 previewIndex=previewIndex.replaceAll(oldVersion,newVersion);
 overrides.preview['index.html']=previewIndex;
 const resources=JSON.parse(sw.match(/const RESOURCES=(\[[\s\S]*?\]);/)[1]);
 for(const entry of resources){
   const file=entry.url.split('?')[0];entry.url=entry.url.replaceAll(oldVersion,newVersion);
   if(Object.hasOwn(overrides.preview,file))entry.sha256=createHash('sha256').update(overrides.preview[file]).digest('hex');
 }
 overrides.preview['sw.js']=sw.replace(oldVersion,newVersion).replace(/const RESOURCES=\[[\s\S]*?\];/,'const RESOURCES='+JSON.stringify(resources,null,2)+';');
 // Functional readback on both engines, default and deep links, mobile/narrow/desktop.
 for(const [name,engine] of [['Chromium',browser],['WebKit',await webkit.launch()]]){
 try{
 for(const width of [320,390,768,1024,1440,1920]){
  const old=await openReady(engine,'baseline',width),next=await openReady(engine,'preview',width);
  const a=await snapshot(old.page),b=await snapshot(next.page);
  assert.deepEqual(b.ids,a.ids);assert.deepEqual(b.sources,a.sources);assert.deepEqual(b.articles,a.articles);
  const geometry=page=>page.evaluate(()=>({scrollY,boxes:[...document.querySelectorAll('#productGrid .product-card')].slice(0,6).map(e=>{const r=e.getBoundingClientRect();return [r.x+scrollX,r.y+scrollY,r.width,r.height].map(v=>Math.round(v*10)/10)})}));
  await old.page.evaluate(()=>document.fonts.ready);await next.page.evaluate(()=>document.fonts.ready);await next.page.waitForTimeout(500);await old.page.waitForTimeout(500);
  const ga=await geometry(old.page),gb=await geometry(next.page);console.log('GEOMETRY',name,width,JSON.stringify({baseline:ga,preview:gb}));assert.deepEqual(gb.boxes,ga.boxes,'Card document geometry differs');assert.equal(gb.scrollY,0,'Unexpected automatic scroll on a fresh entrance');assert.equal(await next.page.evaluate(()=>getComputedStyle(document.querySelector('#productGrid')).gridTemplateColumns.split(/\s+/).length),await next.page.evaluate(()=>window.__criticalCardCount()),'First row count must follow actual CSS grid');
  assert.deepEqual(await next.page.locator('#productGrid .product-card').allTextContents(),await old.page.locator('#productGrid .product-card').allTextContents(),'Catalog content differs');
  const price=page=>page.locator('.product-card').first().locator('.product-price').textContent();
  assert.equal(await price(next.page),await price(old.page));
  await next.page.locator('.product-card').first().locator('.product-image-stage').click();
  await next.page.locator('#galleryMain').waitFor();
  await next.page.waitForFunction(()=>document.querySelector('#galleryMain')?.naturalWidth>0);
  assert.ok((await next.page.locator('#galleryMain').getAttribute('src')).includes('/assets/products/'),'Detail must retain original photo');
  const thumbnails=next.page.locator('#productDialog .thumbnail');if(await thumbnails.count()>1){const before=await next.page.locator('#galleryMain').getAttribute('src');await thumbnails.nth(1).click();await next.page.waitForFunction(before=>{const i=document.querySelector('#galleryMain');return i?.getAttribute('src')!==before&&i.naturalWidth>0},before);assert.ok((await next.page.locator('#galleryMain').getAttribute('src')).includes('/assets/products/'))}
  await next.page.locator('#productDialog .dialog-close').click();
  await next.page.locator('.product-card').first().locator('[data-favorite]').click();await next.page.locator('#favoritesButton').click();await next.page.waitForFunction(()=>state.view==='favorites'&&state.filtered.length===1);await next.page.evaluate(()=>resetFilters());await next.page.waitForFunction(()=>state.view!=='favorites');
  await next.page.locator('.product-card').first().locator('[data-add]').click();
  await next.page.locator('#cartButton').click();await next.page.locator('#cartDialog[open] .cart-item').first().waitFor();
  await next.page.locator('#cartDialog [data-close-cart]').click();
  await next.page.locator('#searchInput').fill(String(a.articles[0]));await next.page.waitForFunction(()=>state.filtered.length===1);
  assert.equal(await next.page.locator('.product-card [data-add]').first().getAttribute('data-source'),String(a.sources[0]));
  const direct=await openReady(engine,'preview',width,'#product='+a.ids[0]+'&variant='+a.sources[0]);
  await direct.page.locator('#productDialog[open] #galleryMain').waitFor();
  assert.ok(!(await direct.page.evaluate(()=>window.__freshViewport)),'Direct links must skip default photo preload');
  assert.equal(await direct.page.locator('[data-detail-id]').getAttribute('data-detail-id'),a.ids[0]);
  console.log('FUNCTIONAL_PASS',name,width,a.ids[0],a.sources[0]);
  await old.context.close();await next.context.close();await direct.context.close()
 }
 }finally{if(engine!==browser)await engine.close()}
 }
 const report={baseline:[],preview:[]};
 for(let trial=0;trial<5;trial++){
  for(const mode of ['baseline','preview'].map((_,i,a)=>a[(i+trial)%a.length])){
   const context=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
   const page=await context.newPage(),cdp=await context.newCDPSession(page);
   await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.addInitScript(()=>{window.perf={cards:null,photos:null,reveal:null,visible:null,interactive:null};function tick(){const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2),loader=document.querySelector('#siteLoader');if(imgs.length===2&&window.perf.cards===null)window.perf.cards=performance.now();if(imgs.length===2&&imgs.every(i=>i.complete&&i.naturalWidth>0)&&window.perf.photos===null)window.perf.photos=performance.now();if(window.perf.photos!==null&&(!loader||loader.classList.contains('is-done'))&&window.perf.reveal===null)window.perf.reveal=performance.now();if(window.perf.photos!==null&&!loader&&window.perf.visible===null)window.perf.visible=performance.now();try{if(state.products.length&&history.state?.view==='catalog'&&!document.querySelector('#catalog').inert&&window.perf.interactive===null)window.perf.interactive=performance.now()}catch{}if(Object.values(window.perf).some(v=>v===null))requestAnimationFrame(tick)}requestAnimationFrame(tick)});
   await page.goto(url(mode),{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>Object.values(window.perf).every(v=>v!==null),null,{timeout:60000});
   const result=await page.evaluate(()=>{const imgs=[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2),entries=performance.getEntriesByType('resource');return {...window.perf,images:imgs.map(i=>({width:i.naturalWidth,bytes:entries.find(e=>e.name===i.currentSrc)?.encodedBodySize,src:i.currentSrc})),reconciled:window.__seedReconciled??null,analytics:document.documentElement.dataset.analyticsMode,count:document.querySelectorAll('#productGrid .product-card').length}});
   assert.equal(result.analytics,'internal');assert.equal(result.count,24);assert.ok(result.images.every(x=>x.bytes>0&&x.width>0));
   report[mode].push(result);console.log('FIRST_VIEW',trial,mode,JSON.stringify(result));await context.close()
  }
 }
 const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
 for(const [mode,series] of Object.entries(report))console.log('FIRST_VIEW_MEDIAN',mode,JSON.stringify(Object.fromEntries(['cards','photos','reveal','visible','interactive'].map(k=>[k,Math.round(median(series.map(x=>x[k])))]))));
 // Explicitly check missing lightweight photo recovery, and a real SW install with verified checksums.
 const fallback=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const fp=await fallback.newPage();
 await fp.route('**/assets/card-previews/**',r=>r.abort());
 await fp.goto(url('preview'));await fp.locator('#productGrid .product-card').first().waitFor();
 await fp.waitForFunction(()=>{const i=document.querySelector('#productGrid img');return i?.naturalWidth>0&&i.currentSrc.includes('/assets/products/')},null,{timeout:30000});
 await fallback.close();console.log('ORIGINAL_FALLBACK_PASS');
 const swctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'allow'}),swp=await swctx.newPage();
 await swp.goto(url('preview'));await swp.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:90000});
 const cacheNames=await swp.evaluate(()=>caches.keys());assert.ok(cacheNames.some(k=>k.endsWith('-fastview1')));
 await swp.reload();await swp.locator('#productGrid .product-card').first().waitFor();
 await swp.waitForFunction(()=>!!document.querySelector('#productGrid img')?.naturalWidth,null,{timeout:30000});await swctx.close();console.log('SW_INSTALL_RELOAD_PASS');
 // Persist only after the controlled regression checks passed. Original images, data, CSS remain untouched.
 for(const [file,content] of Object.entries(overrides.preview))await fs.writeFile(path.join(root,file),content);
 await fs.mkdir(path.join(root,'assets/card-previews'),{recursive:true});
 await fs.cp(path.join(tmp,'assets/card-previews'),path.join(root,'assets/card-previews'),{recursive:true});
 console.log('CANDIDATE_GENERATED',Object.keys(overrides.preview),Object.keys(media).length);
}finally{await browser.close();await new Promise(r=>server.close(r));await fs.rm(tmp,{recursive:true,force:true})}

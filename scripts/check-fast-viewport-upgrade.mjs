// Verification of a cached old HTML/new script combination and a real SW upgrade.
// The baseline is the approved release immediately preceding fastview1.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium,webkit,devices} from 'playwright';
const root=process.cwd(),revision='b8fb8e9a5f8a14bc0feaf5ed7128f6593313a1d6';
const files=['index.html','app.js','variants.js','media-policy.js','cart-feedback.js','sw.js'];
const old=Object.fromEntries(files.map(p=>[p,execFileSync('git',['show',revision+':'+p],{maxBuffer:2e6})]));
const current=Object.fromEntries(await Promise.all(files.map(async p=>[p,await fs.readFile(p)])));
const resourceList=JSON.parse(current['sw.js'].toString().match(/const RESOURCES=(\[[\s\S]*?\]);/)[1]);
for(const r of resourceList){
 const p=r.url.split('?')[0];assert.equal(createHash('sha256').update(await fs.readFile(p)).digest('hex'),r.sha256,p+' checksum');
}
console.log('ALL_SHELL_CHECKSUMS_PASS',resourceList.length);
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
let release='old';
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1'),match=u.pathname.match(/^\/(legacy|catalog)\/(.*)$/);
 if(!match){res.writeHead(404).end();return}
 let p=decodeURIComponent(match[2])||'index.html';if(p.endsWith('/'))p+='index.html';
 const local=path.resolve(root,p);if(!local.startsWith(root+path.sep)){res.writeHead(403).end();return}
 const set=match[1]==='legacy'?{...current,'index.html':old['index.html']}:release==='old'?old:current;
 const data=set[p]??await fs.readFile(local);res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':data.length});res.end(data)
 }catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(8765,'127.0.0.1',r));
const url='http://127.0.0.1:8765/';
const ready=async p=>{await p.waitForFunction(()=>{try{return state.products.length>0&&document.querySelector('#productGrid img')?.naturalWidth>0}catch{return false}},null,{timeout:45000});await p.locator('#siteLoader').waitFor({state:'detached',timeout:30000})};
try{
 for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
  const browser=await engine.launch();try{
   const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await ctx.newPage();
   await p.goto(url+'legacy/?tetopt_internal=on');await ready(p);
   assert.ok(await p.locator('#productGrid img').first().getAttribute('src').then(v=>v.includes('/assets/products/')));
   assert.equal(await p.locator('#productGrid .product-card').count(),24);
   await ctx.close();console.log('LEGACY_HTML_NEW_SCRIPTS_PASS',name);
  }finally{await browser.close()}
 }
 const browser=await chromium.launch();
 try{
  const ctx=await browser.newContext({...devices['iPhone 13'],serviceWorkers:'allow'}),p=await ctx.newPage();
  await p.goto(url+'catalog/?tetopt_internal=on');await ready(p);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});
  const first=p.locator('#productGrid .product-card').first();
  const id=await first.locator('[data-card-gallery]').getAttribute('data-card-gallery'),source=await first.locator('[data-add]').getAttribute('data-source');
  await first.locator('[data-favorite]').click();await first.locator('[data-add]').click();
  assert.equal(await p.locator('#favoritesCount').textContent(),'1');assert.equal(await p.locator('#cartCount').textContent(),'1');
  release='new';
  await p.evaluate(async()=>{window.__previousController=navigator.serviceWorker.controller;const registration=await navigator.serviceWorker.getRegistration();await registration.update()});
  await p.waitForFunction(async()=>{const k=(await caches.keys()).find(n=>n.endsWith('-fastview1'));if(!k)return false;const c=await caches.open(k);return !!(await c.match(new URL('index.html',location.href)))},null,{timeout:90000});
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&navigator.serviceWorker.controller!==window.__previousController,null,{timeout:90000});
  console.log('NEW_CONTROLLER_ACTIVATED');
  await p.reload();await ready(p);
  assert.ok(await p.evaluate(()=>typeof window.__previewPath==='function'));
  assert.equal(await p.locator('#favoritesCount').textContent(),'1');assert.equal(await p.locator('#cartCount').textContent(),'1');
  const same=await p.locator('#productGrid .product-card').first().locator('[data-card-gallery]').getAttribute('data-card-gallery');assert.equal(same,id);
  await p.goto(url+'catalog/?tetopt_internal=on#product='+id+'&variant='+source);await p.locator('#productDialog[open] #galleryMain').waitFor({timeout:45000});
  assert.ok((await p.locator('#galleryMain').getAttribute('src')).includes('/assets/products/'));
  const journal=await p.request.get(url+'catalog/journal/');assert.equal(journal.status(),200);
  console.log('OLD_SW_NEW_SW_CART_FAVORITES_DEEP_LINK_JOURNAL_PASS');
  await ctx.close();
 }finally{await browser.close()}
}finally{await new Promise(r=>server.close(r))}

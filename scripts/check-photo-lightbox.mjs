import assert from 'node:assert/strict';
import { webkit, chromium, devices } from 'playwright';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const resources=JSON.parse(readFileSync('sw.js','utf8').match(/const RESOURCES=(\[[\s\S]*?\]);/)[1]);
for(const r of resources){const p=r.url.split('?')[0];assert.equal(createHash('sha256').update(readFileSync(p)).digest('hex'),r.sha256,p+' checksum mismatch')}
console.log('PASS shell checksums',resources.length);
for(const [name,engine,device] of [['WebKit',webkit,devices['iPhone 13']],['Chromium',chromium,devices['Desktop Chrome']]]){
  const browser=await engine.launch({headless:true});
  try{
    const context=await browser.newContext({...device,serviceWorkers:'allow'});
    const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/?tetopt_internal=on',{waitUntil:'domcontentloaded'});
    await page.locator('#productGrid .product-image-stage').first().waitFor({timeout:30000});
    await page.locator('#siteLoader').waitFor({state:'detached',timeout:30000});
    assert.equal(await page.locator('#photoLightbox').count(),0,'Viewer must be created only on demand');
    const first=page.locator('#productGrid .product-image-stage img').first();await page.waitForFunction(()=>document.querySelector('#productGrid img')?.naturalWidth>0);
    assert.ok((await first.evaluate(img=>img.currentSrc)).includes('/assets/card-previews/'),'Fast first-view preview was lost');
    await page.locator('#productGrid .product-image-stage').first().click();
    await page.locator('#productDialog[open] #galleryMain').waitFor({timeout:30000});
    await page.waitForFunction(()=>document.querySelector('#galleryMain')?.naturalWidth>0);
    const link=page.url(),gallery=page.locator('#galleryMain');
    assert.ok(await page.locator('#productDialog .thumbnail').count()>1);
    await page.locator('#productDialog .thumbnail').nth(1).click();
    await page.waitForFunction(()=>{const img=document.querySelector('#galleryMain');return img?.complete&&img.naturalWidth>0&&img.getAttribute('src')===document.querySelector('#productDialog .thumbnail.active')?.dataset.image});
    const selected=await gallery.evaluate(img=>img.currentSrc||img.src);
    await gallery.click();
    await page.locator('#photoLightbox[open]').waitFor();
    await page.waitForFunction(()=>document.querySelector('#photoLightbox img')?.naturalWidth>0);
    assert.equal(await page.locator('#photoLightbox img').evaluate(img=>img.currentSrc||img.src),selected,'Viewer did not use selected full-quality original');
    assert.equal(page.url(),link,'Opening photo must not change link');
    assert.ok(selected.includes('/assets/products/'),'Full-size image must be original, never preview');
    assert.equal(await page.locator('#productDialog[open]').count(),1);
    const fit=await page.locator('#photoLightbox').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,viewport:innerWidth,viewportHeight:innerHeight}));
    assert.ok(fit.width<=fit.viewport+1&&fit.height<=fit.viewportHeight+1);
    await page.locator('#photoLightbox [data-lightbox-magnify]').click();
    await page.waitForFunction(()=>{const c=document.querySelector('#photoLightbox .photo-lightbox-canvas');return c.scrollWidth>c.clientWidth&&c.scrollHeight>c.clientHeight});
    assert.equal(await page.locator('[data-lightbox-magnify]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-lightbox-magnify]').click();
    assert.equal(await page.locator('[data-lightbox-magnify]').getAttribute('aria-pressed'),'false');
    await page.locator('[data-lightbox-close]').click();
    await page.locator('#photoLightbox').waitFor({state:'hidden'});
    assert.equal(await page.locator('#productDialog[open]').count(),1);
    assert.equal(await gallery.evaluate(img=>img.currentSrc||img.src),selected);
    assert.equal(page.url(),link);
    await gallery.focus();await page.keyboard.press('Enter');
    await page.locator('#photoLightbox[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#photoLightbox').waitFor({state:'hidden'});
    assert.equal(await page.locator('#productDialog[open]').count(),1);
    assert.equal(await gallery.evaluate(img=>document.activeElement===img),true);
    const deep=await context.newPage();await deep.goto(link,{waitUntil:'domcontentloaded'});await deep.locator('#productDialog[open] #galleryMain').waitFor({timeout:30000});await deep.waitForFunction(()=>document.querySelector('#galleryMain')?.naturalWidth>0);await deep.locator('#galleryMain').click();await deep.locator('#photoLightbox[open]').waitFor();await deep.locator('[data-lightbox-close]').click();assert.equal(deep.url(),link);await deep.close();
    assert.deepEqual(errors,[]);
    console.log('PASS',name,'selected full-resolution original, enlargement, close, keyboard, same underlying product and URL');
  }finally{await browser.close()}
}
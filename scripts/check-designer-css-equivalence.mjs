import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium, webkit, devices } from 'playwright';
import { PNG } from 'pngjs';

const baseline=execFileSync('git',['show','f408b27e5487f224d23fd80e1b35827b8e1caf5d:storefront.css'],{encoding:'utf8',maxBuffer:2e6});
const candidate=fs.readFileSync('storefront.css','utf8');
const parts=JSON.parse(fs.readFileSync('styles/manifest.json','utf8')).sources;
assert.equal(parts.map(n=>'/* Source: '+n+' */\n'+fs.readFileSync(n,'utf8')).join('\n'),candidate,'CSS source manifest differs from compiled CSS');
assert.ok(Buffer.byteLength(candidate)<Buffer.byteLength(baseline)*0.8,'Expected at least 20% CSS reduction');
const covers=JSON.parse(fs.readFileSync('scripts/css-cleanup-coverage.json','utf8'));
const props=['display','visibility','position','color','background-color','background-image','background-size','background-repeat','background-attachment','background-position','border-top-color','border-right-color','border-bottom-color','border-left-color','border-top-width','border-right-width','border-bottom-width','border-left-width','border-radius','box-shadow','font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-align','text-decoration-line','text-transform','padding','margin','gap','width','height','min-width','min-height','max-width','max-height','overflow-x','overflow-y','opacity','filter','backdrop-filter','transform','content','object-fit','flex-direction','grid-template-columns','grid-template-rows'];
async function style(page,css) {
  await page.evaluate(css=>{
    let s=document.querySelector('#cssComparison');
    if(!s){const link=document.querySelector('link[href^="storefront.css"]');s=document.createElement('style');s.id='cssComparison';link.before(s);link.disabled=true;}
    s.textContent=css;
  },css);
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
  await page.waitForTimeout(300);
}
async function capture(page){
  return page.evaluate(props=>{
    const nodes=[document.documentElement,document.body,...document.body.querySelectorAll('*')].filter(el=>el.getClientRects().length);
    return nodes.map(el=>{
      const s=getComputedStyle(el),b=el.getBoundingClientRect();
      let values=Object.fromEntries([...new Set([...props,...Array.from(s)])].map(p=>[p,s.getPropertyValue(p)]));
      for(const pseudo of ['::before','::after']){
        const ps=getComputedStyle(el,pseudo);
        if(ps.content!=='none'&&ps.content!=='normal')for(const p of new Set([...props,...Array.from(ps)]))values[pseudo+p]=ps.getPropertyValue(p);
      }
      return {id:el.tagName+'#'+el.id+'.'+(typeof el.className==='string'?el.className:''),rect:[b.x,b.y,b.width,b.height].map(x=>Math.round(x*100)/100),image:el instanceof HTMLImageElement?[el.currentSrc,el.naturalWidth,el.naturalHeight]:null,values};
    });
  },props);
}
const pixelIssues=[];
async function compare(page,label){
  await style(page,baseline);const old=await capture(page);await page.evaluate(()=>{window.__fullOriginal=[document.documentElement,document.body,...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length).map(e=>{const s=getComputedStyle(e);return Array.from(s).map(p=>[p,s.getPropertyValue(p)])})});let a=PNG.sync.read(await page.screenshot({animations:'disabled',caret:'hide'}));
  await style(page,candidate);const next=await capture(page);let b=PNG.sync.read(await page.screenshot({animations:'disabled',caret:'hide'}));
  if(next.length!==old.length){console.log('NODE COUNT DIFF',label,old.filter(e=>!next.some(n=>n.id===e.id)).map(e=>e.id),next.filter(e=>!old.some(n=>n.id===e.id)).map(e=>e.id))}
  assert.equal(next.length,old.length,label+' visible node count');
  for(let i=0;i<old.length;i++) {
    if(JSON.stringify(old[i])!==JSON.stringify(next[i])){
      console.log('DIFF',label,i,old[i].id,JSON.stringify({rectOld:old[i].rect,rectNew:next[i].rect,styles:Object.fromEntries(Object.keys(old[i].values).filter(p=>old[i].values[p]!==next[i].values[p]).map(p=>[p,[old[i].values[p],next[i].values[p]]]))}));
      throw new Error(label+' computed style mismatch');
    }
  }
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);
  const pixelDiff=(x,y)=>{let n=0,coords=[];for(let i=0;i<x.data.length;i+=4)if(x.data[i]!==y.data[i]||x.data[i+1]!==y.data[i+1]||x.data[i+2]!==y.data[i+2]||x.data[i+3]!==y.data[i+3]){n++;if(coords.length<21)coords.push([i/4%x.width,Math.floor(i/4/x.width),Array.from(x.data.subarray(i,i+4)),Array.from(y.data.subarray(i,i+4))])}return {n,coords}};
  let different=pixelDiff(a,b).n;
  if(different){console.log('Initial pixel diff',label,JSON.stringify(pixelDiff(a,b)));await style(page,baseline);const a2=PNG.sync.read(await page.screenshot({animations:'disabled',caret:'hide'}));await style(page,candidate);const b2=PNG.sync.read(await page.screenshot({animations:'disabled',caret:'hide'}));console.log('Repeat stability',label,JSON.stringify({baseline:pixelDiff(a,a2),candidate:pixelDiff(b,b2),comparison:pixelDiff(a2,b2)}));a=a2;b=b2;different=pixelDiff(a,b).n;}
  let fullStyleEquivalent=true, roundedEdgesOnly=false;
  if(different){
    const points=pixelDiff(a,b).coords.map(c=>c.slice(0,2));
    const diagnostic=await page.evaluate(points=>{
      const els=[document.documentElement,document.body,...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length);
      const diffs=[];
      for(let i=0;i<els.length;i++){
        const e=els[i],s=getComputedStyle(e);
        for(const [p,old] of window.__fullOriginal[i]??[]){
          const value=s.getPropertyValue(p);if(value!==old&&diffs.length<100)diffs.push([e.tagName,e.id,String(e.className).slice(0,100),p,old,value]);
        }
      }
      // A tiny raster difference is acceptable only on a real rounded corner arc.
      // Measure distance from the PNG pixel centre to the outer border arc,
      // not merely whether the pixel lies inside a broad corner rectangle.
      const distanceToArc=(x,y,r,s)=>{
        const w=r.width,h=r.height;
        if(!w||!h)return Infinity;
        const names=['top-left','top-right','bottom-right','bottom-left'];
        const sizes=names.map(n=>{
          const t=s.getPropertyValue('border-'+n+'-radius').trim().split(/\s+/);
          const length=(v,b)=>v.endsWith('%')?parseFloat(v)*b/100:parseFloat(v);
          return [length(t[0]||'0',w),length(t[1]||t[0]||'0',h)];
        });
        if(sizes.some(a=>a.some(v=>!Number.isFinite(v)||v<0)))return Infinity;
        // Zero-radius sums do not constrain the proportional scale.
        const ratios=[1];for(const [limit,v] of [[w,sizes[0][0]+sizes[1][0]],[w,sizes[3][0]+sizes[2][0]],[h,sizes[0][1]+sizes[3][1]],[h,sizes[1][1]+sizes[2][1]]])if(v>0)ratios.push(limit/v);
        const scale=Math.min(...ratios);
        let best=Infinity;
        for(let i=0;i<4;i++){
          const [rx,ry]=sizes[i].map(v=>v*scale);
          if(rx<=0||ry<=0)continue;
          const left=i===0||i===3,top=i===0||i===1;
          const cx=left?r.left+rx:r.right-rx,cy=top?r.top+ry:r.bottom-ry;
          const sx=left?-1:1,sy=top?-1:1;
          // Outer border curve. A 1.5 CSS-pixel band covers rasterization at DPR 1.
          for(let k=0;k<=128;k++){
            const angle=k*Math.PI/256;
            best=Math.min(best,Math.hypot(x-(cx+sx*rx*Math.cos(angle)),y-(cy+sy*ry*Math.sin(angle))));
          }
        }
        return best;
      };
      return {differences:diffs,points:points.map(([x,y])=>{
        const hits=document.elementsFromPoint(x+.5,y+.5);
        const matches=els.filter(e=>{
          const r=e.getBoundingClientRect();
          if(x+.5<r.left-1.5||x+.5>r.right+1.5||y+.5<r.top-1.5||y+.5>r.bottom+1.5)return false;
          // Require a relevant painted element or its ancestor/descendant, not an unrelated obscured corner.
          if(!hits.includes(e)&&!hits.some(h=>h!==document.body&&h!==document.documentElement&&h.contains(e)&&e.parentElement===h))return false;
          return distanceToArc(x+.5,y+.5,r,getComputedStyle(e))<=1.5;
        }).map(e=>[e.tagName,e.id,String(e.className).slice(0,100)]);
        return {x,y,hits:hits.map(e=>[e.tagName,e.id,String(e.className).slice(0,100)]),roundedBoundary:matches};
      })};
    },points);console.log('Full computed style and rounded-edge diagnostic',JSON.stringify(diagnostic));
    fullStyleEquivalent=diagnostic.differences.length===0;
    roundedEdgesOnly=diagnostic.points.every(p=>p.roundedBoundary.length>0);
  }
  // Owner approved a universal exception for <=20 pixels per screenshot, each
  // <=3/255 per channel, only within the rounded-corner raster edge band.
  // All computed style, geometry, and image-source checks remain mandatory.
  const allowed=fullStyleEquivalent&&roundedEdgesOnly&&different<=20&&pixelDiff(a,b).coords.every(([x,y,p,q])=>p.every((v,i)=>Math.abs(v-q[i])<=3));
  if(different&&!allowed){pixelIssues.push({label,different});console.log('PIXEL ISSUE:',label,different,'pixels; computed styles checked');}
  else if(different)console.log('PASS APPROVED RASTER EXCEPTION:',label,different,'pixels, delta <=3/255, rounded edges only, all computed styles identical');
  else console.log('PASS:',label,old.length,'rendered nodes, 0 differing pixels');
}
for(const [name,engine] of [['WebKit',webkit],['Chromium',chromium]]){
  const browser=await engine.launch({headless:true});
  try {
    for(const width of [320,390,768,1440]){
      const mobile=width<=640;
      const context=await browser.newContext({...mobile?devices['iPhone 13']:devices['Desktop Chrome'],viewport:{width,height:mobile?844:900},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
      const page=await context.newPage();
      const unsupported=await page.evaluate(pairs=>pairs.filter(([property,previous,replacement])=>CSS.supports(property,previous)&&!CSS.supports(property,replacement)),covers);
      assert.deepEqual(unsupported,[],name+' replacement values unsupported');
      await page.goto('http://127.0.0.1:8765/?tetopt_internal=on',{waitUntil:'domcontentloaded',timeout:45000});
      await page.locator('#productGrid .product-card').first().waitFor({timeout:45000});
      await page.locator('#siteLoader').waitFor({state:'detached',timeout:30000});
      await page.waitForFunction(()=>[...document.querySelectorAll('#productGrid .product-image-stage img')].slice(0,2).every(e=>e.complete&&e.naturalWidth>0),null,{timeout:30000});
      // Compare identical fully settled photo states. Cold loading is tested separately by mobile smoke.
      await page.evaluate(()=>{for(const img of document.querySelectorAll('#productGrid .product-image-stage img')){img.loading='eager';const deferred=img.getAttribute('data-deferred-src');if(deferred){img.src=deferred;img.removeAttribute('data-deferred-src')}}});
      await page.waitForFunction(()=>[...document.querySelectorAll('#productGrid .product-image-stage img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:45000});
      await page.waitForTimeout(1000);
      await compare(page,name+' '+width+' initial view');
      const card=page.locator('#productGrid .product-image-stage').first();
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await compare(page,name+' '+width+' catalog cards');
      await card.click();
      await page.locator('#productDialog[open]').waitFor({timeout:30000});
      await page.waitForFunction(()=>document.querySelector('#galleryMain')?.naturalWidth>0&&[...document.querySelectorAll('#productDialog .thumbnail img')].every(e=>e.complete&&e.naturalWidth>0),null,{timeout:30000});
      await compare(page,name+' '+width+' product dialog');
      await page.locator('#productDialog .dialog-close').click();
      await page.locator('#productDialog').waitFor({state:'hidden'});
      await page.locator('#cartButton').click();
      await page.locator('#cartDialog[open]').waitFor({timeout:15000});
      await compare(page,name+' '+width+' cart drawer');
      await context.close();
    }
  }finally{await browser.close()}
}

// Explicit regression: old selected/open hover gradients must never override the final palette.
for(const [name,engine] of [['WebKit',webkit],['Chromium',chromium]]){
  const browser=await engine.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.setContent('<main id="top"><div class="mobile-category-shell"><div class="mobile-category-accordion"><div class="mobile-category-section"><button class="mobile-category-trigger" aria-expanded="false"><span class="mobile-category-icon"></span><span class="mobile-category-name">HoReCa</span><small>109</small></button></div></div></div></main>');
    await page.addStyleTag({content:candidate});
    const trigger=page.locator('.mobile-category-trigger');
    for(const state of ['open','selected','open selected']){
      await page.evaluate(state=>{document.querySelector('.mobile-category-section').className='mobile-category-section '+state;document.querySelector('.mobile-category-trigger').setAttribute('aria-expanded',state.includes('open')?'true':'false')},state);
      await page.mouse.move(388,840);
      assert.equal(await trigger.evaluate(e=>getComputedStyle(e).backgroundImage),'none',name+' '+state+' normal background');
      await trigger.hover();
      assert.equal(await trigger.evaluate(e=>getComputedStyle(e).backgroundImage),'none',name+' '+state+' hover background');
      assert.equal(await trigger.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(221, 216, 210)',name+' '+state+' hover palette');
    }
    console.log('PASS:',name,'mobile opened/selected category hover palette');
  }finally{await browser.close()}
}
console.log('FINAL PIXEL ISSUES',JSON.stringify(pixelIssues));
assert.deepEqual(pixelIssues,[],'Strict visual differences remain');

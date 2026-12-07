const { chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4177/';
const upstream = 'https://gkkm8bm7rn-eng.github.io/forma-designer-private/';
const normalize = (s) => String(s).replace(/[^0-9]/g, '');
(async () => {
  const pack = process.env.PACKAGED_CHROMIUM ? (await import(process.env.PACKAGED_CHROMIUM)).default : null;
  const b = await chromium.launch(pack ? {executablePath:await pack.executablePath(),args:pack.args.filter(a=>a !== '--single-process')} : {args:['--no-sandbox']});
  try {
    const fresh = await b.newPage({ ...devices['iPhone 13'], defaultTimeout:15000 });
    const dataResponse = await fetch(upstream + 'data/releases/20261205-97b87afe8996c0bb-five-photos-v1/catalog-index.json');
    assert(dataResponse.ok);
    const {products} = await dataResponse.json();
    const real = products.flatMap(p => p.variants).find(v => String(v.article)==='25271');
    assert(real && real.designerPrice > 0);
    for (const inTelegram of (process.env.ONLY_TG ? [true] : [false,true])) {
      const page = await b.newPage({ ...devices['iPhone 13'], defaultTimeout:15000 });
      // The packaged test browser does not inherit the shell's internet proxy.
      // Route only the public catalog origin to the verbatim upstream response.
      if(process.env.CATALOG_TEST_PROXY==='1') await page.route(upstream+'**',async(route)=>{
        const u=new URL(route.request().url()); const upstreamResult=await fetch(u,{redirect:'follow'});
        await route.fulfill({status:upstreamResult.status,body:Buffer.from(await upstreamResult.arrayBuffer()),
          headers:{'content-type':upstreamResult.headers.get('content-type')||'application/octet-stream','access-control-allow-origin':'*'}});
      });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      if(inTelegram) await page.route('https://telegram.org/js/telegram-web-app.js', r=>r.fulfill({
        contentType:'application/javascript',body:`window.tgTest={ready:0,expanded:0,backVisible:false};
        window.Telegram={WebApp:{platform:'ios',initData:'',safeAreaInset:{top:0,bottom:3},
        contentSafeAreaInset:{top:0,bottom:7},ready(){tgTest.ready++},expand(){tgTest.expanded++},
        onEvent(){},setHeaderColor(){},setBackgroundColor(){},BackButton:{show(){tgTest.backVisible=true},
        hide(){tgTest.backVisible=false},onClick(f){tgTest.pressBack=f}},
        openTelegramLink(url){tgTest.shared=url}}};`}));
      else await page.route('https://telegram.org/js/telegram-web-app.js', r=>r.fulfill({
        contentType:'application/javascript',body:"window.Telegram={WebApp:{platform:'unknown',initData:'',ready(){throw new Error('SDK unexpectedly used outside Telegram')}}};"}));
      await page.goto(base, {waitUntil:'domcontentloaded'});
      await page.locator('.product-card').first().waitFor();
      assert.equal(await page.locator('h1').innerText(),'Магазин для дизайнеров');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true);
      if(inTelegram) {
        assert.equal(await page.evaluate(()=>tgTest.ready),1);
        assert.equal(await page.evaluate(()=>tgTest.expanded),1);
      }
      await page.locator('#searchInput').fill('25271');
      await page.locator('#productGrid .product-card').first().waitFor();
      await page.waitForFunction(()=>document.querySelectorAll('#productGrid .product-card').length===1);
      const card = page.locator('#productGrid .product-card').first();
      await card.locator('[data-open]').first().click();
      await page.locator('#productDialog[open] [data-detail-id]').waitFor();
      assert.match(await page.locator('#productDetail').innerText(),/25271/);
      await page.waitForFunction(()=>{const i=document.querySelector('#galleryMain');return i?.complete&&i.naturalWidth>0;},null,{timeout:12000}).catch(async e=>{console.error(await page.locator('#productDetail img').evaluateAll(imgs=>imgs.slice(0,3).map(i=>({src:i.getAttribute('src'),complete:i.complete,naturalWidth:i.naturalWidth}))));throw e;});
      if(inTelegram) {
        assert(await page.evaluate(()=>tgTest.backVisible));
        await page.evaluate(()=>tgTest.pressBack());
      } else await page.locator('[data-close-dialog]').click();
      await page.locator('#productDialog[open]').waitFor({state:'hidden'});
      const add=card.locator('[data-add]').first();
      await add.click();
      await page.locator('#cartButton').click();
      await page.locator('#cartDialog[open] .cart-total').waitFor();
      const sum0=await page.locator('.cart-total span').last().innerText();
      assert.equal(normalize(sum0),String(real.designerPrice));
      await page.locator('#cartDialog [data-delta="1"]').click();
      const sum1=await page.locator('.cart-total span').last().innerText();
      assert.equal(normalize(sum1),String(real.designerPrice*2));
      await page.waitForFunction(()=>document.querySelector('.checkout-actions a')?.getAttribute('href')?.startsWith('mailto:'));
      const href=await page.locator('.checkout-actions a').first().getAttribute('href');
      assert.match(href,/^mailto:[^?]+\?subject=/);
      const body=new URL(href).searchParams.get('body');
      assert.match(body,/25271/); assert.match(body,/2 шт\./);
      if(inTelegram) {
        const sharing=page.locator('#cartFooter a[data-direct-channel="telegram"]');
        assert.equal(await sharing.textContent({timeout:3000}),'Открыть заявку в Telegram');
        await sharing.click();
        const opened = new URL(await page.evaluate(()=>tgTest.shared));
        assert.equal(opened.hostname,'t.me');
        assert.match(opened.pathname,/^\/\+\d{10,15}$/);
        assert.match(opened.searchParams.get('text'),/25271/);
        await page.evaluate(()=>tgTest.pressBack());
      } else await page.locator('[data-close-cart]').click();
      await page.locator('#cartDialog[open]').waitFor({state:'hidden'});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('.product-card').first().waitFor();
      assert.equal((await page.locator('#cartCount').innerText()).trim(),'2');
      if(inTelegram && base.startsWith('http://127.0.0.1')) {
        await page.locator('#searchInput').fill('');
        await page.locator('#productGrid .product-card').first().waitFor();
        await page.screenshot({path:'FORMA_telegram_preview.png'});
      }
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({inTelegram,article:'25271',unitPrice:real.designerPrice,totalForTwo:real.designerPrice*2,photo:true,preservedCart:true,telegramBack:inTelegram,externalOrderDraftOnly:true,layoutWidth:await page.evaluate(()=>innerWidth)}));
      await page.close();
    }
    const blocked=await fresh.request.get(new URL('/data/internal.json',base).href);
    assert.equal(blocked.status(),404);
    console.log(JSON.stringify({models:products.length,variants:products.reduce((a,p)=>a+p.variants.length,0),nonPublicPathBlocked:true}));
  } finally { await b.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});

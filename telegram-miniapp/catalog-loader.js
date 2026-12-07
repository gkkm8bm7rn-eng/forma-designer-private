(async () => {
  'use strict';
  const base = new URL('https://gkkm8bm7rn-eng.github.io/forma-designer-private/');
  const names = ['media-policy.js','variants.js','app.js','search-fallback.js','cart-feedback.js'];
  const count = document.getElementById('resultCount');
  const message = (text) => { if (count) { count.hidden = false; count.textContent = text; } };
  const makeUrl = (value, file) => {
    const url = new URL(value,base);
    if (url.origin !== base.origin || url.pathname !== base.pathname + file || url.hash) return null;
    return url;
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    const url = new URL(location.href);
    url.hash = a.getAttribute('href');
    a.href = url.href;
  });
  const inject = (url) => new Promise((resolve,reject) => {
    const s = document.createElement('script');
    s.src = url.href;
    s.onload = resolve;
    s.onerror = () => reject(new Error('Каталог: не удалось загрузить файл'));
    document.body.append(s);
  });
  try {
    message('Загружаем каталог…');
    const page = await fetch(new URL('index.html',base),{cache:'no-cache',credentials:'omit'});
    if (!page.ok) throw new Error('Витрина временно недоступна');
    const html = await page.text();
    // Read only stylesheet/script URLs from the official document; do not insert its HTML.
    const all = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)=(["'])([^"']+)\1/gi)].map(x=>x[2]);
    const stylesheet=all.map(s=>makeUrl(s,'storefront.css')).find(Boolean);
    if (stylesheet) document.getElementById('formaStorefrontCss').href = stylesheet.href;
    for (const name of names) {
      const url = all.map(s=>makeUrl(s,name)).find(Boolean);
      if (!url) throw new Error('Изменилась структура витрины');
      await inject(url);
    }
  } catch {
    message('Каталог временно недоступен. Обновите страницу или откройте витрину FORMA.');
    const link=document.createElement('a');
    link.href=base.href;link.textContent='Открыть витрину';link.className='secondary-button';
    document.querySelector('.mini-intro')?.append(link);
  }
})();

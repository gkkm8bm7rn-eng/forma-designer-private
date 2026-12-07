const catalog = 'https://gkkm8bm7rn-eng.github.io/forma-designer-private/';
function replaceOnce(html, needle, replacement) {
  if (!html.match(needle)) throw new Error('Production template changed: ' + needle);
  return html.replace(needle, replacement);
}
export function generateTelegramPage(html) {
  html = replaceOnce(html, /<meta name="viewport" content="[^"]+">/,
    '<base href="' + catalog + '">\n  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n  <meta name="robots" content="noindex, nofollow">');
  html = replaceOnce(html, /<title>[^<]+<\/title>/, '<title>FORMA HOME · Магазин для дизайнеров</title>');
  html = replaceOnce(html, /<link rel="stylesheet" href="storefront\.css[^"]*">/,
    '<link rel="stylesheet" id="formaStorefrontCss" href="storefront.css">');
  html = replaceOnce(html, /<\/head>/,
    '  <link rel="stylesheet" id="formaMiniCss" href="__MINI_ORIGIN__/telegram-miniapp.css?v=3">\n  <script defer src="https://telegram.org/js/telegram-web-app.js"></script>\n</head>');
  html = replaceOnce(html, /<body>/, '<body class="forma-miniapp">');
  html = replaceOnce(html, /<div class="trade-note">[^<]*<\/div>\s*/, '');
  html = replaceOnce(html, /<section class="hero"[\s\S]*?<\/section>/,
    '<section class="mini-intro" aria-labelledby="miniTitle"><h1 id="miniTitle">Магазин для дизайнеров</h1><p>Мебель и предметы интерьера для ваших проектов</p></section>');
  html = replaceOnce(html, /<h2 id="catalogTitle">[^<]*<\/h2>/, '<h2 id="catalogTitle">Каталог</h2>');
  html = html.replace(/<script src="(?:media-policy|variants|app|search-fallback|cart-feedback)\.js[^"]*"><\/script>\s*/g,'');
  html = html.replace(/<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->/, '');
  return replaceOnce(html, /<\/body>/, '<script defer src="__MINI_ORIGIN__/telegram-miniapp.js?v=3"></script>\n<script defer src="__MINI_ORIGIN__/catalog-loader.js?v=3"></script>\n</body>');
}

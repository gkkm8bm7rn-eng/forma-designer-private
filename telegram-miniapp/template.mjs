const revision = '1';
function replaceOnce(html, needle, replacement) {
  const match = html.match(needle);
  if (!match) throw new Error('Production template changed: ' + needle);
  return html.replace(needle, replacement);
}
export function generateTelegramPage(html) {
  html = replaceOnce(html, /<meta name="viewport" content="[^"]+">/,
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n  <meta name="robots" content="noindex, nofollow">');
  html = replaceOnce(html, /<title>[^<]+<\/title>/, '<title>FORMA HOME · Магазин для дизайнеров</title>');
  html = replaceOnce(html, /<\/head>/,
    '  <link rel="stylesheet" href="telegram-miniapp.css?v=' + revision + '">\n  <script defer src="https://telegram.org/js/telegram-web-app.js"></script>\n</head>');
  html = replaceOnce(html, /<body>/, '<body class="forma-miniapp">');
  html = replaceOnce(html, /<div class="trade-note">[^<]*<\/div>\s*/, '');
  html = replaceOnce(html, /<section class="hero"[\s\S]*?<\/section>/,
    '<section class="mini-intro" aria-labelledby="miniTitle"><h1 id="miniTitle">Магазин для дизайнеров</h1><p>Мебель, свет и декор для ваших проектов</p></section>');
  html = replaceOnce(html, /<h2 id="catalogTitle">[^<]*<\/h2>/, '<h2 id="catalogTitle">Каталог</h2>');
  html = html.replace(/<!-- Cloudflare Web Analytics -->[\s\S]*?<!-- End Cloudflare Web Analytics -->/, '');
  return replaceOnce(html, /<\/body>/, '<script defer src="telegram-miniapp.js?v=' + revision + '"></script>\n</body>');
}


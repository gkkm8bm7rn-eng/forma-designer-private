import { generateTelegramPage } from './template.mjs';
import { ACCESSORIES } from './accessories.mjs';

// Only this exact published catalog is mirrored. No user/account data or
// credentials are accepted, forwarded, or stored.
const UPSTREAM = new URL('https://gkkm8bm7rn-eng.github.io/forma-designer-private/');
const SCRIPTS = new Set(['app.js', 'variants.js', 'media-policy.js', 'search-fallback.js', 'cart-feedback.js', 'storefront.css']);
const HEADERS = { 'x-robots-tag': 'noindex, nofollow', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const assetPath = /^assets\/(?:[A-Za-z0-9._%~-]+\/)*[A-Za-z0-9._%~-]+\.(?:webp|png|jpe?g|gif|avif|svg|woff2?)$/i;
const dataPath = /^data\/releases\/[a-zA-Z0-9_-]+\/(?:catalog-index|category-assignments|catalog-routing|details\/[0-9]+)\.json$/;

function response(body, status, extra = {}) {
  return new Response(body, { status, headers: { ...HEADERS, ...extra } });
}
function requestUpstream(url, request) {
  // Do not forward request headers, cookies, or Telegram launch parameters.
  return fetch(url.href, { method: request.method, redirect: 'error' });
}

export default {
  async fetch(request) {
    if (!['GET', 'HEAD'].includes(request.method)) return response('Method not allowed', 405, {Allow:'GET, HEAD'});
    const url = new URL(request.url);
    const path = url.pathname.slice(1);
    if (path === 'robots.txt') return response(request.method === 'HEAD' ? null : 'User-agent: *\nDisallow: /\n', 200, {'content-type':'text/plain; charset=utf-8'});
    if (Object.hasOwn(ACCESSORIES, path)) {
      const [contents,type]=ACCESSORIES[path];
      return response(request.method === 'HEAD' ? null : contents, 200, {'content-type':type,'cache-control':'public, max-age=300'});
    }
    const root = path === '' || path === 'telegram.html';
    if (!root && !SCRIPTS.has(path) && !dataPath.test(path) && !assetPath.test(path)) return response('Not found', 404);
    if (assetPath.test(path)) {
      const destination = new URL(path, UPSTREAM);
      if (!destination.href.startsWith(UPSTREAM.href + 'assets/')) return response('Not found', 404);
      // Keep catalog pictures on the already-published host.
      return response(null, 302, {location: destination.href, 'cache-control':'public, max-age=3600'});
    }
    try {
      const target = new URL(root ? 'index.html' : path, UPSTREAM);
      if (!target.href.startsWith(UPSTREAM.href)) return response('Not found', 404);
      // Release and module paths supply their own version; preserve only these cache keys.
      for (const key of ['v','rev','catalog']) {
        const val=url.searchParams.get(key);
        if (val && /^[\w.-]{1,140}$/.test(val)) target.searchParams.set(key,val);
      }
      const upstream = await requestUpstream(target, request);
      if (!upstream.ok) return response(upstream.status === 404 ? 'Not found' : 'Каталог временно недоступен', upstream.status === 404 ? 404 : 502);
      if (root) return response(request.method === 'HEAD' ? null : generateTelegramPage(await upstream.text()), 200, {
        'content-type':'text/html; charset=utf-8','cache-control':'no-cache',
        'content-security-policy': "default-src 'self'; script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; connect-src 'self' https://telegram.org https://web.telegram.org; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri 'self'; form-action 'self'; object-src 'none'"
      });
      return response(upstream.body,200,{
        'content-type':upstream.headers.get('content-type') || 'application/octet-stream',
        'cache-control':dataPath.test(path)?'public, max-age=300':'public, max-age=120'
      });
    } catch (e) {
      return response('Каталог FORMA временно недоступен. Попробуйте ещё раз позже.',502,{'content-type':'text/plain; charset=utf-8'});
    }
  }
};

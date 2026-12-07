import { generateTelegramPage } from './template.mjs';
import { ACCESSORIES, LIVE_SHELL } from './accessories.mjs';
const catalogOrigin = 'https://gkkm8bm7rn-eng.github.io';
const common = {
  'x-robots-tag':'noindex, nofollow',
  'x-content-type-options':'nosniff',
  'referrer-policy':'no-referrer'
};
function response(body, status, extra = {}) {
  return new Response(body, { status, headers: { ...common, ...extra } });
}
export default {
  async fetch(request) {
    if (!['GET','HEAD'].includes(request.method)) return response('Method not allowed',405,{Allow:'GET, HEAD'});
    const url = new URL(request.url);
    const path = url.pathname.slice(1);
    const origin = url.hostname === '127.0.0.1' ? url.origin : 'https://forma-telegram-miniapp-preview.gkkm8bm7rn.workers.dev';
    const head = request.method === 'HEAD';
    if (path === 'robots.txt') return response(head ? null : 'User-agent: *\nDisallow: /\n',200,{'content-type':'text/plain; charset=utf-8'});
    if (Object.hasOwn(ACCESSORIES,path)) {
      const [contents,type]=ACCESSORIES[path];
      return response(head ? null : contents,200,{'content-type':type,'cache-control':'public, max-age=120'});
    }
    if (path !== '' && path !== 'telegram.html') return response(head ? null : 'Not found',404);
    return response(head ? null : generateTelegramPage(LIVE_SHELL).replaceAll('__MINI_ORIGIN__',origin),200,{
      'content-type':'text/html; charset=utf-8', 'cache-control':'no-cache',
      'content-security-policy': `default-src 'self'; script-src 'self' https://telegram.org ${catalogOrigin}; style-src 'self' 'unsafe-inline' ${catalogOrigin}; img-src 'self' https: data:; connect-src 'self' ${catalogOrigin}; font-src 'self' ${catalogOrigin}; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org; base-uri ${catalogOrigin}; form-action 'self'; object-src 'none'`
    });
  }
};

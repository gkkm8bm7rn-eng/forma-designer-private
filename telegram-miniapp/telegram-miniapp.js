(() => {
  'use strict';
  const webApp = window.Telegram?.WebApp;
  const isTelegram = Boolean(webApp && (webApp.initData || (webApp.platform && webApp.platform !== 'unknown')));
  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const on = (name, fn) => { try { webApp?.onEvent?.(name, fn); } catch {} };
  const safe = (fn) => { try { fn(); } catch {} };
  const dialogs = ['productDialog', 'cartDialog'];
  const checkout = byId('cartFooter');
  const cartCount = byId('cartCount');

  // Keep the published storefront's recipient and prepared text. A direct
  // link opens a draft, whereas a share link asks the customer for a recipient.
  function adaptCheckout() {
    const actions = checkout?.querySelector('.checkout-actions');
    if (!actions) return;
    const anchors = [...actions.querySelectorAll('a')];
    const byText = (pattern) => anchors.find(link => pattern.test(link.textContent));
    const telegram = byText(/telegram/i);
    const whatsapp = byText(/whatsapp/i);
    const email = anchors.find(a=>a.getAttribute('href')?.startsWith('mailto:'));
    const label=(node,text)=>{if(node.textContent!==text) node.textContent=text;};
    if (email) {
      email.className = 'primary-button';
      label(email,'Отправить заявку по e-mail');
      if (actions.firstElementChild !== email) actions.prepend(email);
    }
    if (telegram) {
      const href=telegram.getAttribute('href') || '';
      label(telegram, /^tg:\/\/resolve\?|^https:\/\/t\.me\/\+/i.test(href) ?
        'Открыть заявку в Telegram' : 'Поделиться заказом в Telegram');
    }
    if (whatsapp) {
      whatsapp.className = 'messenger-button';
      label(whatsapp, /^https:\/\/wa\.me\/\d+\?/i.test(whatsapp.getAttribute('href') || '') ?
        'Открыть заявку в WhatsApp' : 'Поделиться заказом в WhatsApp');
    }
    const note = checkout.querySelector('.availability-note');
    if (note) label(note,'Это заявка без оплаты. Наличие и срок отгрузки подтвердит менеджер после получения.');
  }
  if (checkout) new MutationObserver(adaptCheckout).observe(checkout, { childList:true, subtree:true, attributes:true, attributeFilter:['href'] });
  adaptCheckout();
  if (!isTelegram) return;
  document.addEventListener('click',(event)=>{
    const anchor=event.target instanceof Element && event.target.closest('#cartFooter a');
    if (!anchor || typeof webApp.openTelegramLink !== 'function') return;
    const raw=anchor.getAttribute('href') || '';
    try {
      let target = null;
      if (raw.startsWith('tg://resolve?')) {
        const link=new URL(raw);
        const phone=link.searchParams.get('phone') || '';
        if (/^\d{10,15}$/.test(phone)) {
          target=new URL('https://t.me/+'+phone);
          target.searchParams.set('text',link.searchParams.get('text') || '');
        }
      } else if (raw.startsWith('https://t.me/share/url?')) target=new URL(raw);
      if (target) {
        webApp.openTelegramLink(target.href);
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    } catch { /* Let the existing storefront action remain available. */ }
  },true);
  root.dataset.telegramMiniapp = 'true';

  function updateInsets() {
    const safeTop = Number(webApp.safeAreaInset?.top) || 0;
    const contentTop = Number(webApp.contentSafeAreaInset?.top) || 0;
    const safeBottom = Number(webApp.safeAreaInset?.bottom) || 0;
    const contentBottom = Number(webApp.contentSafeAreaInset?.bottom) || 0;
    root.style.setProperty('--mini-tg-top', Math.max(0, safeTop + contentTop) + 'px');
    root.style.setProperty('--mini-tg-bottom', Math.max(0, safeBottom + contentBottom) + 'px');
  }
  function topDialog() {
    return dialogs.map(byId).filter((dialog) => dialog?.open).at(-1);
  }
  function syncBack() {
    if (topDialog()) safe(() => webApp.BackButton?.show());
    else safe(() => webApp.BackButton?.hide());
  }
  safe(() => webApp.BackButton?.onClick(() => {
    const dialog = topDialog();
    if (dialog) dialog.querySelector('.dialog-close')?.click();
  }));
  for (const id of dialogs) {
    const dialog = byId(id);
    if (dialog) new MutationObserver(syncBack).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  }
  if (cartCount) {
    let count = Number(cartCount.textContent) || 0;
    let primed = false;
    window.addEventListener('load', () => { primed = true; }, { once: true });
    new MutationObserver(() => {
      const current = Number(cartCount.textContent) || 0;
      if (primed && current > count) safe(() => webApp.HapticFeedback?.selectionChanged());
      count = current;
    }).observe(cartCount, { childList: true, subtree: true, characterData: true });
  }
  on('safeAreaChanged', updateInsets);
  on('contentSafeAreaChanged', updateInsets);
  updateInsets();
  syncBack();
  safe(() => webApp.ready());
  safe(() => webApp.expand());
  safe(() => webApp.setHeaderColor?.('#F0EDE9'));
  safe(() => webApp.setBackgroundColor?.('#F0EDE9'));
})();

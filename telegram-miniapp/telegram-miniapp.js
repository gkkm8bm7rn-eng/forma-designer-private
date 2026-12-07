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

  // The storefront remains the single source of prices, cart and order text.
  // The Telegram share composer never implies the message was sent to FORMA.
  function adaptCheckout() {
    if (!checkout) return;
    const actions = checkout.querySelector('.checkout-actions');
    if (!actions || actions.dataset.miniappCheckout) return;
    actions.dataset.miniappCheckout = '1';
    const telegram = actions.querySelector('a[href^="https://t.me/share/url?"]');
    const whatsapp = actions.querySelector('a[href^="https://wa.me/?"]');
    const email = actions.querySelector('a[href^="mailto:"]');
    if (email) {
      email.className = 'primary-button';
      email.textContent = 'Отправить заявку по e-mail';
      actions.prepend(email);
    }
    if (telegram) {
      telegram.textContent = 'Поделиться заказом в Telegram';
      if (isTelegram && typeof webApp.openTelegramLink === 'function') {
        telegram.addEventListener('click', (event) => {
          try { webApp.openTelegramLink(telegram.href); event.preventDefault(); } catch {}
        });
      }
    }
    if (whatsapp) {
      whatsapp.className = 'messenger-button';
      whatsapp.textContent = 'Поделиться заказом в WhatsApp';
    }
    const note = checkout.querySelector('.availability-note');
    if (note) note.textContent = 'Это заявка без оплаты. Наличие и срок отгрузки подтвердит менеджер после получения.';
  }
  if (checkout) new MutationObserver(adaptCheckout).observe(checkout, { childList: true });
  adaptCheckout();
  if (!isTelegram) return;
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

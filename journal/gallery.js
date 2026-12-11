(() => {
  const box = document.querySelector('#photo-viewer');
  if (!box || typeof box.showModal !== 'function') return;
  const items = [...document.querySelectorAll('[data-gallery]')];
  const photo = box.querySelector('img');
  const label = box.querySelector('#photo-name');
  const count = box.querySelector('[data-count]');
  const closer = box.querySelector('[data-close]');
  let current = 0, returnFocus = null, start = null;
  const show = index => {
    current = (index + items.length) % items.length;
    const item = items[current];
    const thumb = item.querySelector('img');
    photo.alt = thumb.alt;
    photo.src = item.href;
    label.textContent = item.dataset.gallery;
    count.textContent = (current + 1) + ' / ' + items.length;
  };
  items.forEach((item, index) => {
    item.setAttribute('aria-haspopup', 'dialog');
    item.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      returnFocus = item;
      box.showModal();
      document.documentElement.classList.add('viewer-open');
      show(index);
      closer.focus({preventScroll: true});
    });
  });
  const step = delta => show(current + delta);
  box.querySelector('[data-prev]').addEventListener('click', () => step(-1));
  box.querySelector('[data-next]').addEventListener('click', () => step(1));
  closer.addEventListener('click', () => box.close());
  box.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    returnFocus?.focus({preventScroll:true});
  });
  box.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  const swipe = box.querySelector('.viewer-stage');
  swipe.addEventListener('touchstart', event => {
    const t = event.touches[0];
    start = event.touches.length === 1 ? [t.clientX,t.clientY] : null;
  }, {passive:true});
  swipe.addEventListener('touchend', event => {
    if (!start) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - start[0], dy = t.clientY - start[1];
    start = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  }, {passive:true});
  swipe.addEventListener('touchcancel', () => {start = null;}, {passive:true});
})();

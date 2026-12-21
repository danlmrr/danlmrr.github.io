(() => {
  const zoom = document.querySelector('.market-zoom');
  if (!zoom || !zoom.showModal) return;
  const cards = [...document.querySelectorAll('.market-item')];
  const image = zoom.querySelector('img');
  const label = zoom.querySelector('[aria-live]');
  let current = 0;
  function display(index) {
    current = (index + cards.length) % cards.length;
    const card = cards[current];
    image.src = card.href;
    image.alt = card.querySelector('img').alt;
    label.textContent = card.querySelector('h2').textContent;
  }
  cards.forEach((card, i) => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      display(i);
      zoom.showModal();
    });
  });
  zoom.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (btn?.dataset.step) display(current + Number(btn.dataset.step));
    else if (e.target === zoom || btn) zoom.close();
  });
  zoom.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') display(current + 1);
    if (e.key === 'ArrowLeft') display(current - 1);
  });
  let start;
  image.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  image.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
      display(current + (dx < 0 ? 1 : -1));
    }
    start = null;
  });
})();

(() => {
  const ru = document.documentElement.lang === 'ru';
  const slides = [
    ['house', ru ? 'Фасад' : 'Facade', 'center', 1],
    ['inside', ru ? 'Гостиная' : 'Living room', 'center', 1],
    ['house', ru ? 'Ритм остекления' : 'Window detail', '65% 55%', 1.94]
  ];
  const deck = document.querySelector('#scenes');
  const image = deck.querySelector('img');
  const caption = document.querySelector('#caption');
  let at = 0, start;
  function move(step) {
    at = (at + step + slides.length) % slides.length;
    const [src, label, anchor, zoom] = slides[at];
    image.src = '/assets/folio/' + src + '.webp';
    image.alt = label;
    image.style.transformOrigin = anchor;
    image.style.transform = 'scale(' + zoom + ')';
    caption.textContent = '0' + (at + 1) + ' / 03  ' + label;
  }
  document.querySelectorAll('[data-dir]').forEach(btn => btn.addEventListener('click', () => move(Number(btn.dataset.dir))));
  deck.addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
  deck.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) move(dx<0?1:-1);
    start = null;
  });
  document.querySelector('.studio').addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'ArrowLeft') move(-1);
  });
})();

(() => {
  const label = (ru, en) => document.documentElement.lang === 'en' ? en : ru;
  const deck = document.querySelector('[data-deck]');
  if (deck) {
    const panels = [...deck.querySelectorAll('[data-slide]')];
    const choices = [...deck.querySelectorAll('[data-project]')];
    const page = deck.querySelector('[data-page]');
    let selected = 0;
    function show(index) {
      selected = (index + panels.length) % panels.length;
      panels.forEach((panel, n) => panel.hidden = n !== selected);
      choices.forEach((btn, n) => btn.setAttribute('aria-pressed', String(n === selected)));
      if (page) page.textContent = '0' + (selected + 1) + ' / 03';
    }
    deck.querySelectorAll('[data-step]').forEach(btn => {
      btn.onclick = () => show(selected + Number(btn.dataset.step));
    });
    choices.forEach((btn, n) => btn.onclick = () => {
      show(n);
      const top = deck.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({top: top - 84, behavior: 'instant'});
    });
    let start;
    deck.addEventListener('touchstart', e => {
      start = e.target.closest('[data-slide]') && e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    deck.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) show(selected + (dx < 0 ? 1 : -1));
    });
    const dialog = deck.querySelector('dialog');
    deck.onkeydown = e => {
      if (dialog?.open) return;
      if (e.key === 'ArrowRight') show(selected+1);
      if (e.key === 'ArrowLeft') show(selected-1);
    };
    if (dialog) {
      deck.querySelectorAll('.enlarge').forEach(btn => btn.onclick = () => {
        const photo = panels[selected].querySelector('img');
        const full = dialog.querySelector('img');
        full.src = photo.src;
        full.alt = photo.alt;
        dialog.showModal();
      });
      dialog.onclick = () => dialog.close();
      const swap = deck.querySelector('.inside');
      const house = swap.closest('.la-photo').querySelector('img');
      const outside = house.alt;
      swap.onclick = () => {
        const inside = swap.getAttribute('aria-pressed') !== 'true';
        house.src = inside ? '/assets/folio/inside.webp' : '/assets/folio/house.webp';
        house.alt = inside ? label('Гостиная с видом на озеро','Living room overlooking the lake') : outside;
        swap.textContent = inside ? label('Фасад','Exterior') : label('Интерьер','Interior');
        swap.setAttribute('aria-pressed', String(inside));
      };
    }
  }

  const app = document.querySelector('.pa');
  if (!app) return;
  const play = app.querySelector('#pa-play');
  const sound = app.querySelector('#pa-sound');
  const display = app.querySelector('[role=timer]');
  const status = app.querySelector('[role=status]');
  const options = app.querySelectorAll('[data-min]');
  let length = 25 * 60000, remaining = length, deadline = 0, tick, audio;
  function silence() {
    if (audio) audio.close();
    audio = null;
    sound.setAttribute('aria-pressed', 'false');
  }
  sound.onclick = async () => {
    if (audio) return silence();
    try {
      const ctx = audio = new (window.AudioContext || window.webkitAudioContext)();
      const noise = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const data = noise.getChannelData(channel);
        for (let i=0; i<data.length; i++) data[i] = Math.random()*2 - 1;
      }
      const waves = ctx.createBufferSource();
      waves.buffer = noise;
      waves.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = 740;
      const level = ctx.createGain();
      level.gain.value = .14;
      const tide = ctx.createOscillator();
      tide.frequency.value = .112;
      const swell = ctx.createGain();
      swell.gain.value = .09;
      tide.connect(swell).connect(level.gain);
      waves.connect(filter).connect(level).connect(ctx.destination);
      tide.start();
      waves.start();
      await ctx.resume();
      if (audio === ctx) sound.setAttribute('aria-pressed','true');
    } catch {
      silence();
      status.textContent = label('Звук недоступен','Audio unavailable');
    }
  };
  function render() {
    const seconds = Math.ceil(remaining / 1000);
    display.textContent = [Math.floor(seconds/60), seconds%60].map(n => String(n).padStart(2,'0')).join(':');
    const progress = 100 * (1 - remaining / length);
    app.style.setProperty('--set', progress * .67 + '%');
    app.style.setProperty('--done', progress + '%');
    app.querySelector('#pa-percent').textContent = Math.floor(progress) + '%';
    play.textContent = deadline ? label('Пауза','Pause') : remaining && remaining < length ? label('Продолжить','Resume') : label('Начать','Start');
    status.textContent = !remaining ? label('Готово. Время отдохнуть','Done. Time for a break') : deadline ? label('В фокусе','Focusing') : remaining < length ? label('На паузе','Paused') : label('Время для фокуса','Time to focus');
  }
  function stop() {
    clearInterval(tick);
    deadline = 0;
  }
  function update() {
    if (!deadline) return;
    remaining = Math.max(0, deadline - Date.now());
    if (!remaining) {
      stop();
      silence();
    }
    render();
  }
  play.onclick = () => {
    if (deadline) {
      update();
      stop();
    } else {
      deadline = Date.now() + (remaining || length);
      tick = setInterval(update, 250);
      update();
    }
    render();
  };
  function reset() {
    stop();
    remaining = length;
    render();
  }
  app.querySelector('#pa-reset').onclick = reset;
  options.forEach(btn => btn.onclick = () => {
    length = Number(btn.dataset.min)*60000;
    options.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    reset();
  });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide',silence);
})();

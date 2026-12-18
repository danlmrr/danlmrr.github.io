const media = document.querySelector('.player video');
const control = document.querySelector('.player button');
control.hidden = false;
control.addEventListener('click', () => {
  media.play().catch(() => { control.hidden = true; });
});
media.addEventListener('play', () => { control.hidden = true; });
media.addEventListener('pause', () => { control.hidden = false; });

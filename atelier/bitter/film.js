const film = document.querySelector('video');
const chapters = document.querySelector('.chapters');
const buttons = [...chapters.querySelectorAll('button')];
let requestedTime = null;
chapters.hidden = false;
function showChapter() {
  const active = buttons.filter(button => Number(button.dataset.time) <= film.currentTime + 0.02).pop();
  for (const button of buttons) {
    if (button === active) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  }
}
chapters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  requestedTime = Number(button.dataset.time);
  if (film.readyState >= 1) seekToChapter();
  film.play().catch(() => film.focus());
  film.scrollIntoView({block:'nearest'});
});
function seekToChapter() {
  if (requestedTime === null) return;
  film.currentTime = requestedTime;
  requestedTime = null;
}
film.addEventListener('loadedmetadata',seekToChapter);
film.addEventListener('timeupdate',showChapter);
film.addEventListener('seeked',showChapter);
showChapter();

'use strict';
const root = document.documentElement;
const modes = document.querySelector('.modes');
function setMode(mode) {
  root.dataset.mode = mode;
  for (const button of modes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  document.querySelector('meta[name="theme-color"]').content = mode === 'dark' ? '#111110' : '#f4f2ec';
}
try { if (localStorage.getItem('bitter.atelier.mode') === 'light') setMode('light'); } catch {}
modes.hidden = false;
modes.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  setMode(button.dataset.mode);
  try { localStorage.setItem('bitter.atelier.mode', button.dataset.mode); } catch {}
});
const menu = document.querySelector('.menu');
document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('.menu a')) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
const featured = document.querySelector('.featured');
const projects = [{url:'bitter/',image:'bitter/film-art.webp',title:'از طرح تا رسید',field:'فیلم بیتر'},
  ...Array.from(document.querySelectorAll('.projects article a'), link => ({
    url:link.href, image:link.querySelector('img').src,
    title:link.querySelector('h3').textContent, field:link.querySelector('span').textContent.replace(' ↖','')
  }))];
let index = 0;
const next = featured.querySelector('button');
next.hidden = false;
next.addEventListener('click', () => {
  index = (index + 1) % projects.length;
  const project = projects[index];
  featured.querySelector('a').href = project.url;
  featured.querySelector('img').src = project.image;
  featured.querySelector('strong').textContent = project.title;
  featured.querySelector('small').textContent = project.field;
  featured.querySelector('[aria-live]').textContent = project.title;
});
const stage = document.querySelector('.stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!navigator.connection?.saveData && 'IntersectionObserver' in window) {
  let started=false;
  const loadScene=()=>{
    if(started || reduced.matches)return;
    started=true;
    import('./ribbon.js').then(module => module.mount(stage, reduced)).catch(() => {});
  };
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    loadScene();
    reduced.addEventListener('change',loadScene);
  });
  observer.observe(stage);
}

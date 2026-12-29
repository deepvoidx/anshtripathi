const select = s => document.querySelector(s);
const nav = select('nav');
const menu = select('.menu');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

function toggleMenu(show) {
  menu.setAttribute('aria-expanded', String(show));
  menu.setAttribute('aria-label', show ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', show);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.documentElement.classList.add('enhanced');
select('#year').textContent = Math.max(2026, new Date().getFullYear());

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      if (motion.matches) target.classList.add('shown');
      reveal.unobserve(target);
    }
  }, {threshold:.1});
  document.querySelectorAll('h2, .strip, .services article, .story, .metrics, .channels').forEach(el => reveal.observe(el));
  const current = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const link = nav.querySelector('a[href="#' + target.id + '"]');
      if (isIntersecting) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }, {rootMargin:'-20% 0px -65%'});
  nav.querySelectorAll('a').forEach(link => current.observe(select(link.hash)));
}

// Keep the selected step in view when the preceding disclosure collapses.
document.querySelectorAll('summary').forEach(summary => {
  summary.addEventListener('click', () => {
    requestAnimationFrame(() => {
      if (summary.getBoundingClientRect().top < 74) summary.scrollIntoView({block:'start'});
    });
  });
});

const modal = select('dialog');
const player = select('.player');
const original = select('#original');
const titles = [...document.querySelectorAll('.projects .frame')];
let index = 0;
function showMedia(newIndex) {
  index = (newIndex + titles.length) % titles.length;
  const source = titles[index];
  const {film, reel} = source.dataset;
  const name = source.getAttribute('aria-label');
  let frame;
  if (reel) {
    // Keep the public Reel accessible even when third-party embeds are blocked.
    frame = document.createElement('a');
    frame.className = 'cover';
    frame.href = source.href;
    frame.target = '_blank';
    frame.rel = 'noopener';
    frame.setAttribute('aria-label', 'Watch ' + name + ' on Instagram');
    const title = document.createElement('strong');
    title.textContent = name;
    const stats = document.createElement('span');
    stats.textContent = source.querySelector('small').textContent;
    const action = document.createElement('span');
    action.className = 'btn primary';
    action.textContent = 'Watch on Instagram';
    action.append(select('.nav-cta svg').cloneNode(true));
    frame.append(source.querySelector('img').cloneNode(), title, stats, action);
  } else {
    frame = document.createElement('iframe');
    frame.title = name;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + film + '?autoplay=1&playsinline=1&rel=0';
    frame.style.background = 'center / cover url("' + source.querySelector('img').src + '")';
  }
  modal.classList.toggle('reel', Boolean(reel));
  original.href = reel ? 'https://www.instagram.com/downtown_vines/' : source.href;
  original.querySelector('span').textContent = reel ? 'Downtown Vines' : 'Open YouTube';
  select('#player-name').textContent = name;
  player.replaceChildren(frame);
  if (motion.matches) player.animate([{opacity:.25},{opacity:1}], {duration:320});
  if (!modal.open) modal.showModal();
}
if (typeof modal.showModal === 'function') {
  document.querySelectorAll('.frame').forEach(link => {
    link.addEventListener('click', event => {
      if (link.dataset.film && location.protocol === 'file:') return;
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      showMedia(titles.findIndex(el => el.href === link.href));
    });
  });
  select('.previous').onclick = () => showMedia(index - 1);
  select('.next').onclick = () => showMedia(index + 1);
  select('.player-head button').onclick = () => modal.close();
  modal.addEventListener('close', () => player.replaceChildren());
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showMedia(index + 1);
    if (e.key === 'ArrowLeft') showMedia(index - 1);
  });
}

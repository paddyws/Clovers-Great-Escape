'use strict';

const menu = document.querySelector('#menu');
const projects = document.querySelector('#projects');
const sections = [...document.querySelectorAll('.chapter')];
const links = [...projects.querySelectorAll('a')];

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  projects.classList.toggle('open', open);
}

menu.addEventListener('click', () => toggleMenu(!projects.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && projects.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast')) toggleMenu(false);
});
document.documentElement.classList.add('enhanced');

function highlightSection() {
  let current = sections.find(section => {
    const rect = section.getBoundingClientRect();
    const line = innerHeight * 0.42;
    return rect.top <= line && rect.bottom > line;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    current = sections.at(-1);
  }
  links.forEach(link => {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
highlightSection();
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

// The hero stays still for visitors who prefer reduced motion.
const embers = document.querySelector('.embers');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (let n = 0; n < 26; n++) {
    const fleck = document.createElement('i');
    fleck.style.cssText = [
      'width:' + (1 + Math.random() * 2.2) + 'px',
      'top:' + (12 + Math.random() * 89) + '%',
      'left:' + (Math.random() * 99) + '%',
      '--drift:' + (Math.random() * 90 - 45) + 'px',
      'animation-delay:-' + (Math.random() * 12) + 's',
      'animation-duration:' + (5 + Math.random() * 7) + 's'
    ].join(';');
    embers.append(fleck);
  }
  const observer = new IntersectionObserver(([entry]) => {
    for (const child of embers.children) child.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
  });
  observer.observe(embers);
}

// Play the two original responses from the branching script.
const choice = document.querySelector('.choice');
const responses = [...choice.querySelectorAll('button')];
const endings = {
  yes: 'Hearts burst around Clover. “You feel warm and fuzzy inside.” A figure appears in the distance.',
  no: 'Clover walks away on her own. One word fills the screen. FREEDOM.'
};
choice.hidden = false;
for (const response of responses) {
  response.addEventListener('click', () => {
    for (const item of responses) item.setAttribute('aria-pressed', String(item === response));
    choice.querySelector('[role="status"]').textContent = endings[response.dataset.choice];
  });
}

// A plain link to each original file remains usable without dialog support.
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const theater = document.querySelector('#theater');
  const film = theater.querySelector('video');
  const status = theater.querySelector('#film-status');
  const gallery = document.querySelector('#gallery');
  const cards = [...document.querySelectorAll('.deck a')];
  const image = document.querySelector('#card-image');
  let cardIndex = 0;

  for (const dialog of [theater, gallery]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }

  const modified = event => event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0;
  for (const link of document.querySelectorAll('[data-watch], [data-movie]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      const source = link.dataset.watch ? document.querySelector('[data-movie="reel"]') : link;
      theater.dataset.format = source.dataset.movie;
      theater.querySelector('h3').textContent = source.dataset.title;
      theater.querySelector('#download').href = source.href;
      film.setAttribute('aria-label', source.dataset.title);
      film.poster = source.querySelector('img').src;
      film.src = source.href;
      status.textContent = 'Loading…';
      theater.showModal();
      film.play().catch(error => {
        if (error.name === 'NotAllowedError') status.textContent = 'Press play to start.';
      });
    });
  }
  film.addEventListener('canplay', () => { status.textContent = ''; });
  film.addEventListener('error', () => {
    if (theater.open) status.textContent = 'Playback failed. Try the download.';
  });
  theater.addEventListener('close', () => {
    film.pause();
    film.removeAttribute('src');
    film.load();
  });

  function showCard(index) {
    cardIndex = (index + cards.length) % cards.length;
    const selected = cards[cardIndex];
    const name = selected.querySelector('img').alt;
    image.src = selected.href;
    image.alt = name;
    gallery.querySelector('h3').textContent = name;
    gallery.querySelector('#original').href = selected.href;
    gallery.querySelector('#full-size').href = selected.href;
  }
  cards.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', 'Inspect ' + link.querySelector('img').alt);
    link.addEventListener('click', event => {
      if (modified(event)) return;
      event.preventDefault();
      showCard(index);
      gallery.showModal();
    });
  });
  gallery.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showCard(cardIndex + Number(button.dataset.step)));
  });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showCard(cardIndex - 1);
    if (event.key === 'ArrowRight') showCard(cardIndex + 1);
  });
  let start;
  image.addEventListener('touchstart', event => { start = event.touches.length === 1 ? event.touches[0] : null; }, {passive:true});
  image.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) > 50 && Math.abs(distance) > Math.abs(end.clientY - start.clientY) * 2) {
      event.preventDefault();
      showCard(cardIndex + (distance > 0 ? -1 : 1));
    }
    start = null;
  });
}

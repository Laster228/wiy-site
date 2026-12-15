/*
 * Page navigation: a glass pill at the bottom centre of the screen with the QWI mark and links to the
 * sections of the current page. It appears once the hero is scrolled past (first the mark, then it
 * widens to show the links) and goes away when the hero comes back under it. Styles: header.css (.pnav).
 *
 * Links come from the sections marked data-pnav="Label" (product pages and the contact block get it from main.js).
 * Hidden sections are skipped.
 * Needs a hero: the first of .ct-hero, .hero, .phero, .phead.
 */
(function () {
  const hero = document.querySelector('.ct-hero, .hero, .phero, .phead');
  const items = [...document.querySelectorAll('[data-pnav][id]')].map((s) => [s.dataset.pnav, '#' + s.id])
    .map(([t, h]) => [t, h, document.querySelector(h)])
    .filter(([, , el]) => el && !el.hidden && !el.closest('[hidden]'));
  if (!hero || items.length < 2) return;

  // the call to action: the same text and target as the button in the site bar (Talk to sales / Request specifications)
  const cta = document.querySelector('.hdr__cta');
  const nav = document.createElement('nav');
  nav.className = 'pnav';
  nav.setAttribute('aria-label', 'On this page');
  nav.innerHTML = `
    <a class="pnav__logo" href="#top" aria-label="Back to top"><img src="assets/img/logo-qwi-white.svg" alt="" width="22" height="15"></a>
    <div class="pnav__links"><div class="pnav__inner">
      <div class="pnav__track">${items.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div>
      ${cta ? `<a class="pnav__cta" href="${cta.getAttribute('href')}">${cta.textContent.trim()}</a>` : ''}
    </div></div>`;
  document.body.appendChild(nav);
  const links = [...nav.querySelectorAll('.pnav__track a')];
  const track = nav.querySelector('.pnav__track');
  const hdr = document.querySelector('.hdr');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // the highlight of the active link is one shape that slides and resizes from link to link
  const glider = document.createElement('span');
  glider.className = 'pnav__glider';
  glider.setAttribute('aria-hidden', 'true');
  track.prepend(glider);
  let active = null;
  const place = (instant) => {
    if (!active) { glider.style.opacity = '0'; return; }
    if (instant) glider.style.transition = 'none';
    glider.style.width = active.offsetWidth + 'px';
    glider.style.transform = `translateX(${active.offsetLeft}px)`;
    glider.style.opacity = '1';
    if (instant) { glider.offsetWidth; glider.style.transition = ''; }
  };
  const setActive = (l) => {
    if (l === active) return;
    const first = !active;
    links.forEach((x) => {
      x.classList.toggle('is-active', x === l);
      if (x === l) x.setAttribute('aria-current', 'location'); else x.removeAttribute('aria-current');
    });
    active = l;
    place(first);
    // on a narrow screen the active link is scrolled into the pill's view
    track.scrollTo({ left: l.offsetLeft - (track.clientWidth - l.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
  };
  new ResizeObserver(() => place(true)).observe(track);

  // a click scrolls to the section quickly and smoothly: a short ease-in-out whose length grows only a little
  // with the distance; the target is measured again every frame, so content that loads on the way does not
  // throw it off. A wheel, touch or key press hands the page back to the reader at once.
  let flight = null;
  const land = () => {
    if (!flight) return;
    cancelAnimationFrame(flight.raf);
    flight = null;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((t) => removeEventListener(t, land, { capture: true }));
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const goTo = (el) => {
    land();
    const from = scrollY;
    // going up, the site bar comes back and covers the top of the section, so stop below it
    const up = el.getBoundingClientRect().top < 0;
    const end = () => Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - (up && hdr ? hdr.offsetHeight : 0), document.documentElement.scrollHeight - innerHeight));
    const dist = Math.abs(end() - from);
    if (still.matches || dist < 2) { scrollTo(0, end()); return; }
    const dur = Math.min(750, 380 + dist / innerHeight * 70);
    const t0 = performance.now();
    flight = { raf: 0, el };
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + (end() - from) * ease(t));
      if (t < 1) flight.raf = requestAnimationFrame(step); else land();
    };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((t) => addEventListener(t, land, { capture: true, passive: true }));
    flight.raf = requestAnimationFrame(step);
  };

  links.forEach((l) => l.addEventListener('click', (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.querySelector(l.hash);
    if (!el) return;
    e.preventDefault();
    setActive(l);              // the highlight goes straight to the link, not through every section on the way
    goTo(el);
    history.replaceState(null, '', l.hash);
  }));

  nav.querySelector('.pnav__logo').addEventListener('click', (e) => { e.preventDefault(); land(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); });

  // shown while the hero is entirely above the pill; a state change with its own transition, not tied to scroll position
  let queued = false;
  const update = () => {
    queued = false;
    const show = hero.getBoundingClientRect().bottom < innerHeight - nav.offsetHeight - 40 && !document.documentElement.classList.contains('is-nav-open');
    if (show !== nav.classList.contains('is-in')) {
      nav.classList.toggle('is-in', show);
      nav.inert = !show;
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  nav.inert = true;
  update();
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  // the section being read is marked (while a click's scroll is under way, the target section stays marked)
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || flight) return;
    const l = links.find((x) => x.hash === '#' + e.target.id);
    if (l) setActive(l);
  }), { rootMargin: '-45% 0px -50% 0px' });
  items.forEach(([, , el]) => io.observe(el));
})();

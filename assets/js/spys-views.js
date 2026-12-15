/* SPYS views: one large render on a light stage. Drag the picture (or the bar under it) to turn the drone.
   pos runs continuously from 0 to n-1; every render fades and slides by its distance from pos, so dragging reads
   as turning the drone. On release it settles on the nearest view. Arrow keys, Home and End work on the bar.
   Later a 3D model replaces the renders: the stage gets a canvas and pos maps to the model's yaw. */
(() => {
  const root = document.getElementById('views');
  if (!root) return;
  const stage = root.querySelector('.views__stage');
  const imgs = [...stage.querySelectorAll('img')];
  const track = root.querySelector('.views__track');
  const btns = [...root.querySelectorAll('.views__labels button')];
  const num = root.querySelector('.views__n b');
  const max = imgs.length - 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let pos = 0, anim = 0, cur = -1;

  function render() {
    imgs.forEach((im, i) => {
      const d = i - pos, a = Math.abs(d);
      const o = clamp((1 - a - 0.15) / 0.7, 0, 1); // a short hold around each view, a cross-fade between them
      im.style.opacity = o;
      im.style.visibility = o ? '' : 'hidden';
      im.style.transform = `translateX(${d * 14}%) scale(${1 - Math.min(a, 1) * 0.06})`;
    });
    root.style.setProperty('--p', (pos / max) * 100 + '%');
    const k = Math.round(pos);
    if (k === cur) return;
    cur = k;
    btns.forEach((b, i) => b.setAttribute('aria-current', i === k ? 'true' : 'false'));
    num.textContent = String(k + 1).padStart(2, '0');
    track.setAttribute('aria-valuenow', k);
    track.setAttribute('aria-valuetext', btns[k].textContent);
  }

  function go(to) {
    cancelAnimationFrame(anim);
    to = clamp(to, 0, max);
    if (reduce) { pos = to; render(); return; }
    const from = pos, t0 = performance.now(), dur = 260 + 160 * Math.min(Math.abs(to - from), 3);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      pos = from + (to - from) * (1 - Math.pow(1 - k, 3));
      render();
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  const used = () => root.classList.add('is-used'); // hides the "drag" hint after the first turn

  /* the picture: one step per ~22 % of the stage width; a quick flick moves one more view */
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(anim);
    drag = { x: e.clientX, p: pos, w: stage.clientWidth * 0.22, lx: e.clientX, lt: performance.now(), v: 0 };
    stage.setPointerCapture(e.pointerId);
    root.classList.add('is-drag');
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, now = performance.now();
    if (Math.abs(dx) > 3) used();
    pos = clamp(drag.p - dx / drag.w, 0, max);
    drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.lt);
    drag.lx = e.clientX; drag.lt = now;
    render();
  });
  const dragEnd = () => {
    if (!drag) return;
    const fling = clamp((-drag.v * 120) / drag.w, -0.6, 0.6);
    drag = null;
    root.classList.remove('is-drag');
    go(Math.round(pos + fling));
  };
  stage.addEventListener('pointerup', dragEnd);
  stage.addEventListener('pointercancel', dragEnd);

  /* the bar: press or drag along it */
  let scrub = false;
  const fromX = (x) => { const r = track.getBoundingClientRect(); return clamp((x - r.left) / r.width, 0, 1) * max; };
  track.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(anim);
    scrub = true; used();
    track.setPointerCapture(e.pointerId);
    root.classList.add('is-drag');
    pos = fromX(e.clientX); render();
  });
  track.addEventListener('pointermove', (e) => { if (scrub) { pos = fromX(e.clientX); render(); } });
  const scrubEnd = () => { if (!scrub) return; scrub = false; root.classList.remove('is-drag'); go(Math.round(pos)); };
  track.addEventListener('pointerup', scrubEnd);
  track.addEventListener('pointercancel', scrubEnd);
  track.addEventListener('keydown', (e) => {
    const k = Math.round(pos);
    const to = { ArrowRight: k + 1, ArrowUp: k + 1, ArrowLeft: k - 1, ArrowDown: k - 1, Home: 0, End: max }[e.key];
    if (to === undefined) return;
    e.preventDefault(); used(); go(to);
  });
  btns.forEach((b, i) => b.addEventListener('click', () => { used(); go(i); }));

  render();
})();

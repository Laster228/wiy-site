// SPYS product page hero: stage on the left, glass cards on the right.
// Slide 0 is the product, slides 1-7 are feature scenes. Slides change on a timer
// (olive bar along the bottom edge of the hero) and never stop on hover. A card is selected by pressing it,
// by focusing it, or by keeping the pointer on it for DWELL ms (a line fills along the card's lower edge meanwhile).
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var fnum = document.getElementById('fnum'), bar = document.getElementById('bar');
  var cards = [].slice.call(hero.querySelectorAll('.tile'));   // in slide order, data-f = slide index
  var scenes = [].slice.call(hero.querySelectorAll('.sc'));    // scene .sN belongs to slide N
  var N = cards.length;
  var DUR = { 0: 4000, 1: 10000, 2: 5200, 3: 11000, 4: 6000, 5: 6000, 6: 5800 };   // time each slide stays, ms
  var DWELL = 500;                                                                // hover-and-hold before a card takes over, ms
  function dur() { return DUR[active] || 6000; }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var active = -1, elapsed = 0, visible = true;
  var paused = reduce;   // the slideshow can be stopped; with reduced motion it starts stopped
  var pause = document.getElementById('pause');
  function setPaused(p) { paused = p; pause.setAttribute('aria-pressed', String(p)); pause.setAttribute('aria-label', p ? 'Play the slideshow' : 'Pause the slideshow'); hero.classList.toggle('is-paused', p); }
  pause.addEventListener('click', function () { setPaused(!paused); });
  setPaused(paused);


  function show(i) {
    i = (i + N) % N;
    if (i === active) return;
    active = i; elapsed = 0;
    hero.dataset.f = i;
    cards.forEach(function (c) { var on = +c.dataset.f === i; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
    if (i) { fnum.textContent = '0' + i; document.getElementById('fnumT').textContent = '0' + i; }
    // toggling .on restarts the scene's CSS animations
    scenes.forEach(function (s) {   // a scene shared by neighbouring slides keeps playing, others restart
      var want = i > 0 && s.classList.contains('s' + i);
      if (want && s.classList.contains('on')) return;
      s.classList.remove('on'); if (want) { void s.offsetWidth; s.classList.add('on'); }
    });
  }

  cards.forEach(function (c) {
    var i = +c.dataset.f;
    var arm = 0;
    function disarm() { clearTimeout(arm); c.classList.remove('arm'); }
    c.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || i === active) return;
      c.classList.add('arm'); arm = setTimeout(function () { disarm(); show(i); }, DWELL);
    });
    c.addEventListener('pointerleave', disarm);
    c.addEventListener('focus', function () { show(i); });
    c.addEventListener('click', function () { disarm(); show(i); });
  });

  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(hero);

  show(0);

  var last = performance.now();
  (function loop(now) {
    var dt = Math.min(50, now - last); last = now;
    if (visible && !paused && !document.hidden) {
      elapsed += dt;
      if (elapsed >= dur()) show(active + 1);
    }
    bar.style.transform = 'scaleX(' + Math.min(1, elapsed / dur()) + ')';
    hero._dur = dur();
    hero._left = Math.max(0, dur() - elapsed);                   // ms left on the current slide, read by the step 01 countdown
    requestAnimationFrame(loop);
  })(last);
})();

// Scene 06: outline terrain under the horizon that scrolls towards the viewer, so the feed reads as flight.
// Drawn on a canvas only while the scene is shown. Rows live at whole world steps and heights come from a hash
// of (column, row), so the motion is endless and has no seam.
[].forEach.call(document.querySelectorAll('.osd__terr'), function (cv) {
  var scene = cv.closest('.sc'), ctx = cv.getContext('2d'), hero = document.getElementById('hero'), only = cv.dataset.f;
  // the small camera picture on the map (data-f) runs only on its own slide
  function live() { return scene.classList.contains('on') && (!only || only.indexOf(hero.dataset.f) >= 0); }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var F = 34, CAM = 1, HOR = 62, TOP = 60, SPAN = 40;      // same 100-unit view as the horizon svg; canvas covers y 60..100
  var COLS = 16, STEP = 2, ZN = 0.55, ROWS = 15, SPEED = 2.6; // world units per second
  function hash(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  function size() {
    var r = cv.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1);
    var w = Math.round(cv.offsetWidth * d), hgt = Math.round(cv.offsetHeight * d);
    if (cv.width !== w || cv.height !== hgt) { cv.width = w; cv.height = hgt; }
  }
  function pt(c, row, z, k) {            // k = px per view unit
    var X = c * STEP + (hash(c, row) - .5) * 1.1, H = (hash(c + 40, row) - .5) * .9 * Math.min(1, z / 3);
    return [(50 + X * F / z) * k, (HOR + (CAM - H) * F / z - TOP) * k];
  }
  function draw(t) {
    size();
    var k = cv.width / 100, off = t * SPEED, base = Math.floor(off), frac = off - base;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, cv.width / 1700);
    for (var r = 0; r < ROWS; r++) {
      var z0 = ZN + r - frac, z1 = z0 + 1, row = base + r; if (z0 <= .2) continue;
      ctx.globalAlpha = .3 * Math.min(1, (ROWS - 1 - r + frac) / 6) * Math.min(1, (z0 - .2) / .6);
      ctx.beginPath();
      for (var c = -COLS; c <= COLS; c++) {
        var a = pt(c, row, z0, k), b = pt(c + 1, row, z0, k), d = pt(c, row + 1, z1, k);
        if (c < COLS) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
        if (r < ROWS - 1) {
          ctx.moveTo(a[0], a[1]); ctx.lineTo(d[0], d[1]);
          if (c < COLS && ((c + row) & 1) === 0) { var e = pt(c + 1, row + 1, z1, k); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); }
        }
      }
      ctx.stroke();
    }
  }
  var t0 = performance.now(), running = false;
  function loop(now) {
    if (!live() || document.hidden) { running = false; return; }
    draw((now - t0) / 1000); requestAnimationFrame(loop);
  }
  draw(0);
  if (reduce) return;
  function start() { if (live() && !running && !document.hidden) { running = true; requestAnimationFrame(loop); } }
  new MutationObserver(start).observe(scene, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(start).observe(hero, { attributes: true, attributeFilter: ['data-f'] });
  document.addEventListener('visibilitychange', start);
});

// Step 01: live speed and altitude in the target label. The values are sampled along the same 30 s flight loop
// that the CSS keyframes play (slower in turns and on the climb, faster on straights and in descent).
(function () {
  var el = document.getElementById('trkData'), hero = document.getElementById('hero'); if (!el || !hero) return;
  var V = el.dataset.v.split(',').map(Number), A = el.dataset.a.split(',').map(Number), PER = +el.dataset.per * 1000, n = V.length - 1;
  var t0 = 0, on = false, last = '';
  var ato = document.getElementById('atoT');
  function fmt(m) { return m >= 1000 ? Math.floor(m / 1000) + ' ' + ('00' + (m % 1000)).slice(-3) : '' + m; }
  function tick(now) {
    if (hero.dataset.f !== '1') { on = false; return; }
    var x = ((now - t0) % PER) / PER * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
    var s = Math.round(V[i] + (V[i + 1] - V[i]) * f) + ' km/h · ' + fmt(Math.round((A[i] + (A[i + 1] - A[i]) * f) / 10) * 10) + ' m';
    if (s !== last) { el.textContent = s; last = s; }
    if (ato) { var ms = Math.round(hero._left || 0); ato.textContent = '00:' + ('0' + Math.floor(ms / 1000)).slice(-2) + '.' + ('00' + (ms % 1000)).slice(-3); }
    requestAnimationFrame(tick);
  }
  new MutationObserver(function () {
    if (hero.dataset.f === '1' && !on) { on = true; t0 = performance.now(); requestAnimationFrame(tick); }
  }).observe(hero, { attributes: true, attributeFilter: ['data-f'] });
})();

// Step 03: dynamic interception point. The flight is precomputed (target course with two deviations, the point where
// SPYS meets it, SPYS steering to that point) and sampled every 0.1 s; this only plays the table back.
// Step 04 holds the last sample.
(function () {
  var g = document.getElementById('m3d'), hero = document.getElementById('hero'); if (!g || !hero) return;
  var K = JSON.parse(g.dataset.k), D = +g.dataset.d, DT = +g.dataset.dt, BC = JSON.parse(g.dataset.b), VS = +g.dataset.vs, TL = +g.dataset.tl, CX = 72, CY = 108;
  var map = g.closest('.map'), tgt = map.querySelector('.map__tgt'), spin = map.querySelector('.map__spin');
  var spys = document.getElementById('m3s'), arrow = spys.querySelector('path'), meet = document.getElementById('m3m'), mtxt = meet.querySelector('text');
  var tti = document.getElementById('m3c'), lab = document.getElementById('trkData');
  var NS = 'http://www.w3.org/2000/svg', SC = +g.dataset.s || 1, GAP = 2.9 * SC, R = 6.4 * SC, pools = [[], []];
  for (var p = 0; p < 2; p++) for (var i = 0; i < 34; i++) {
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', (.55 * SC).toFixed(2)); c.setAttribute('class', 'map__dot' + (p ? ' map__dot--s' : ''));
    g.appendChild(c); pools[p].push(c);
  }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  // dots from (ax,ay) up to the edge of the sector around (bx,by), phase anchored at b; only the first `rev` units from a are shown
  function line(pool, ax, ay, bx, by, rev, gap) {
    var L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, n = 0;
    for (var d = R + .9; d <= L - gap && n < pool.length; d += GAP) {
      if (L - d > rev) continue;
      var c = pool[n++]; c.setAttribute('cx', (bx - ux * d).toFixed(2)); c.setAttribute('cy', (by - uy * d).toFixed(2)); c.style.display = '';
    }
    for (; n < pool.length; n++) pool[n].style.display = 'none';
  }
  var lastM = '', lastL = '';
  function draw(t) {
    var x = cl(t / DT) * (K.length - 1), i = Math.min(K.length - 2, Math.floor(x)), f = x - i, a = K[i], b = K[i + 1];
    function v(k) { return a[k] + (b[k] - a[k]) * f; }
    var tx = v(0), ty = v(1), sx = v(3), sy = v(4), mx = v(6), my = v(7), up = t >= TL;
    tgt.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px)';
    spin.style.transform = 'rotate(' + v(2).toFixed(1) + 'deg)';
    spys.style.transform = 'translate(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px) scale(' + SC + ')'; spys.style.opacity = up ? 1 : 0;
    arrow.setAttribute('transform', 'rotate(' + v(5).toFixed(1) + ')');
    meet.setAttribute('transform', 'translate(' + mx.toFixed(2) + ' ' + my.toFixed(2) + ') scale(' + SC + ')'); meet.style.opacity = cl((t - 3) / .4);
    var Lt = Math.hypot(mx - tx, my - ty), Ls = Math.hypot(mx - sx, my - sy);
    line(pools[0], tx, ty, mx, my, cl((t - .4) / 1.6) * Lt, 6.2 * SC);
    line(pools[1], sx, sy, mx, my, cl((t - 1.5) / 1.5) * Ls, 3.4 * SC);
    if (tti) { var ms = Math.round(Math.max(0, Ls - R) / VS * 6200); tti.textContent = ('0' + Math.floor(ms / 60000)).slice(-2) + ':' + ('0' + Math.floor(ms / 1000) % 60).slice(-2) + '.' + ('00' + ms % 1000).slice(-3); }
    beacons(t > D ? sx : null, sy);
    var s = Math.round(v(9)) + ' km/h \u00b7 1 200 m'; if (lab && s !== lastL) { lab.textContent = s; lastL = s; }
  }
  // Step 04: the three nearest Sine Link beacons fix the position: thin lines to SPYS and a triangle between them
  var bcs = [].slice.call(map.querySelectorAll('.map__bc')), m4 = document.getElementById('m4l'), tri = m4.querySelector('path'), lns = [].slice.call(m4.querySelectorAll('line'));
  function beacons(sx, sy) {
    if (sx === null) { bcs.forEach(function (b) { b.classList.remove('on'); }); return; }
    var near = BC.map(function (b, i) { return [Math.hypot(b[0] - sx, b[1] - sy), i]; }).sort(function (p, q) { return p[0] - q[0]; }).slice(0, 3).map(function (p) { return p[1]; });
    bcs.forEach(function (b, i) { b.classList.toggle('on', near.indexOf(i) >= 0); });
    tri.setAttribute('d', 'M' + near.map(function (i) { return BC[i][0] + ' ' + BC[i][1]; }).join('L') + 'Z');
    near.forEach(function (i, n) { var l = lns[n]; l.setAttribute('x1', BC[i][0]); l.setAttribute('y1', BC[i][1]); l.setAttribute('x2', sx.toFixed(2)); l.setAttribute('y2', sy.toFixed(2)); });
  }
  function clear() { beacons(null); map.classList.remove('full'); hero.classList.remove('camfull'); tgt.style.transform = spin.style.transform = spys.style.transform = spys.style.opacity = ''; lastL = ''; }
  var t0 = 0, on = false, mode = '', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FULL = 900;     // ms before the end of step 04 when the camera picture opens to the whole stage                  // step 04 plays the rest of the flight over its 7 s
  function tick(now) {
    var f = hero.dataset.f;
    if (f !== '3' && f !== '4') { on = false; return; }
    var full = f === '4' && hero._left > 0 && hero._left < FULL; map.classList.toggle('full', full); hero.classList.toggle('camfull', full);
    var p = Math.min(1, (now - t0) / (hero._dur || 7000));        // each step plays its part of the flight over its own slide time
    draw(f === '3' ? p * D : D + .001 + p * (DT - D - .001));
    requestAnimationFrame(tick);
  }
  function sync() {
    var f = hero.dataset.f; if (f === mode) return; mode = f;
    if (f === '3' || f === '4') {
      if (reduce) { draw(f === '3' ? D : DT); return; }
      t0 = performance.now(); if (!on) { on = true; requestAnimationFrame(tick); }
    } else clear();
  }
  new MutationObserver(sync).observe(hero, { attributes: true, attributeFilter: ['data-f'] });
  sync();
})();

// "Show demo" card in Capabilities: a smooth trip back up to the hero (the hero is the top of the page)
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href="#hero"]');
  if (!a) return;
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

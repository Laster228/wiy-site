// SPYS page — three.js scene for the "Speed" square.
// Association: "A Formula 1 car would watch it leave."
// Storyboard (plays only while the square is active, loops every LOOP seconds):
//   Shot 1, 0–1.7 s  "From the cockpit": camera sits on the car at 370 km/h; the interceptor comes over
//                     the shoulder and shrinks towards the horizon (real closing speed: 80 km/h = 22 m/s).
//   Shot 2, 1.7–4.4 s "Left behind": camera flies just ahead of the interceptor at 450 km/h and looks back;
//                     the car drops away behind it at the same 22 m/s.
// The drone and the car are built from primitives: placeholders until real 3D models (GLB) are available.
import * as THREE from './vendor/three.module.min.js';

const V_CAR = 370 / 3.6, V_DRONE = 450 / 3.6, DV = V_DRONE - V_CAR;
const CUT = 1.7, LOOP = 4.4;

const tile = document.querySelector('.tile[data-f="2"]');
const host = tile && tile.querySelector('.sc');
if (host) init();

function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return; } // no WebGL: the 2D scene stays
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'sc__gl';
  host.appendChild(canvas);
  tile.classList.add('has3d');
  const read = document.createElement('span');
  read.className = 'tile__read';
  read.setAttribute('aria-hidden', 'true');
  tile.appendChild(read);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 25, 170);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 6, -2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.9); rim.position.set(-4, 2, 5); scene.add(rim);

  const drone = buildDrone(); scene.add(drone.group);
  const car = buildCar(); scene.add(car);
  const track = buildTrack(); scene.add(track.group);
  const streaks = buildStreaks(); scene.add(streaks.mesh);

  function size() {
    const w = host.clientWidth || 300, h = host.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // integrated graphics at 4K: cap the fill rate
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(host); size();

  let raf = 0, t = 0, last = 0, playing = false, frozen = false;
  const tmp = new THREE.Vector3();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!frozen) t = (t + dt) % LOOP;
    const s1 = t < CUT, u = s1 ? t / CUT : (t - CUT) / (LOOP - CUT);
    const world = s1 ? V_CAR : V_DRONE; // speed of the ground past the camera's reference object
    track.move(world * dt); streaks.move(world, dt);
    drone.spin(dt);
    const bob = Math.sin(now / 130) * 0.012;

    if (s1) {
      // car frame: car at the origin, drone passes and leaves
      car.position.set(0, 0, 0);
      const z = 1.6 - DV * t * 0.62; // slowed a little so the pass stays readable in a small square
      drone.group.position.set(0.95 - 0.8 * ease(u), 1.75 - 0.45 * ease(u) + bob, z);
      drone.group.rotation.set(0.04, 0, -0.5 * (1 - ease(Math.min(1, u * 2.2))));
      cam.fov = 58; cam.position.set(0, 1.12, 0.55); tmp.set(0, 0.95, -30); cam.lookAt(tmp);
      read.textContent = '370 km/h';
    } else {
      // drone frame: drone near the origin, car falls behind
      drone.group.position.set(0, 1.3 + bob, 0);
      drone.group.rotation.set(0.03, 0, Math.sin(now / 700) * 0.05);
      car.position.set(0.5, 0, 6 + DV * (t - CUT));
      const a = -0.55 + 1.0 * ease(u);
      cam.fov = 44 + 8 * ease(Math.min(1, u * 3));
      cam.position.set(a, 1.36 + 0.14 * u, -1.25 + Math.sin(now / 37) * 0.004);
      tmp.set(0, 1.24, 0.7); cam.lookAt(tmp);
      read.textContent = Math.round(370 + 80 * ease(Math.min(1, u * 2.5))) + ' km/h';
    }
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    if (playing) raf = requestAnimationFrame(frame);
  }
  function play() { if (playing) return; playing = true; frozen = false; t = 0; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { playing = false; cancelAnimationFrame(raf); }

  // the square's own script toggles .on; follow it
  new MutationObserver(function () { tile.classList.contains('on') ? play() : stop(); }).observe(tile, { attributes: true, attributeFilter: ['class'] });
  if (tile.classList.contains('on')) play();
  window.__speed3d = { seek: function (x) { play(); frozen = true; t = x; } }; // hold one moment, for screenshots
}

function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

// --- interceptor: nose towards -Z, metres ---
function buildDrone() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.45, metalness: 0.05 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.6 });
  const prof = [[0, 0.30], [0.018, 0.29], [0.034, 0.26], [0.045, 0.21], [0.05, 0.14], [0.05, -0.08], [0.042, -0.17], [0.028, -0.235], [0, -0.24]]
    .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), white);
  body.rotation.x = -Math.PI / 2; g.add(body);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), dark); eye.position.set(0, -0.02, -0.265); g.add(eye);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0508, 0.0508, 0.012, 28), dark); band.rotation.x = Math.PI / 2; band.position.z = 0.05; g.add(band);
  const props = [];
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function (s, i) {
    const ex = s[0] * 0.17, ey = s[1] * 0.17, len = Math.hypot(ex, ey);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, len, 10), white);
    arm.position.set(ex / 2, ey / 2, 0.06); arm.rotation.z = Math.atan2(ey, ex) - Math.PI / 2; g.add(arm);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.08, 14), white);
    pod.rotation.x = Math.PI / 2; pod.position.set(ex, ey, 0.04); g.add(pod);
    const prop = new THREE.Group(); prop.position.set(ex, ey, -0.006);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.003), dark); prop.add(blade);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    prop.add(disc); prop.userData.dir = i % 2 ? 1 : -1; g.add(prop); props.push(prop);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), dark);
    leg.rotation.x = Math.PI / 2; leg.position.set(ex, ey, 0.17); g.add(leg);
  });
  [0, 1, 2, 3].forEach(function (i) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.07, 0.08), white);
    const a = i * Math.PI / 2; fin.position.set(Math.sin(a) * 0.06, Math.cos(a) * 0.06, 0.19); fin.rotation.z = -a; g.add(fin);
  });
  return { group: g, spin: function (dt) { props.forEach(function (p) { p.rotation.z += p.userData.dir * dt * 55; }); } };
}

// --- reference car: a stylised single-seater, nose towards -Z ---
function buildCar() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.55, metalness: 0.2 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.9 });
  const edge = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  function box(w, h, l, x, y, z) {
    const geo = new THREE.BoxGeometry(w, h, l), b = new THREE.Mesh(geo, m);
    b.position.set(x, y, z); b.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge)); g.add(b); return b;
  }
  box(0.75, 0.42, 2.9, 0, 0.42, 0.55);        // tub and engine cover
  box(0.34, 0.2, 1.9, 0, 0.36, -1.75);        // nose
  box(1.9, 0.05, 0.48, 0, 0.12, -2.55);       // front wing
  box(1.5, 0.06, 0.4, 0, 1.0, 2.25);          // rear wing
  box(0.05, 0.5, 0.4, 0.7, 0.78, 2.25); box(0.05, 0.5, 0.4, -0.7, 0.78, 2.25);
  box(1.45, 0.3, 1.5, 0, 0.3, 0.5);           // side pods
  [[0.82, -1.75], [-0.82, -1.75], [0.82, 1.75], [-0.82, 1.75]].forEach(function (p) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.38, 20), tyre);
    w.rotation.z = Math.PI / 2; w.position.set(p[0], 0.36, p[1]); g.add(w);
  });
  // label above the car
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const x = c.getContext('2d'); x.font = '500 34px Montserrat, sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('Formula 1 · 370 km/h', 256, 34);
  const tex = new THREE.CanvasTexture(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85, depthTest: false, fog: false }));
  sp.scale.set(4.4, 0.55, 1); sp.position.set(0, 1.9, 0.5); g.add(sp);
  return g;
}

// --- track: transverse lines rushing past, two edges ---
function buildTrack() {
  const g = new THREE.Group(), STEP = 9, N = 24, FAR = -170;
  const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
  const cross = [];
  for (let i = 0; i < N; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, 0), new THREE.Vector3(6, 0, 0)]);
    const l = new THREE.Line(geo, mat); l.position.z = FAR + i * STEP; g.add(l); cross.push(l);
  }
  [-6, 6].forEach(function (x) {
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0, FAR), new THREE.Vector3(x, 0, 60)]),
      new THREE.LineBasicMaterial({ color: 0x9f9f00, transparent: true, opacity: 0.9 })));
  });
  return { group: g, move: function (d) { cross.forEach(function (l) { l.position.z += d; if (l.position.z > FAR + N * STEP) l.position.z -= N * STEP; }); } };
}

// --- air streaks ---
function buildStreaks() {
  const N = 150, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.008, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }), N);
  const p = [], o = new THREE.Object3D();
  for (let i = 0; i < N; i++) p.push({ x: -8 + Math.random() * 16, y: 0.15 + Math.random() * 4.5, z: -120 + Math.random() * 150, k: 0.6 + Math.random() * 0.8 });
  mesh.frustumCulled = false;
  return { mesh: mesh, move: function (v, dt) {
    for (let i = 0; i < N; i++) { const s = p[i]; s.z += v * s.k * dt; if (s.z > 30) { s.z -= 150; s.x = -8 + Math.random() * 16; }
      o.position.set(s.x, s.y, s.z); o.scale.set(1, 1, 0.6 + v * 0.035 * s.k); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
    mesh.instanceMatrix.needsUpdate = true; } };
}

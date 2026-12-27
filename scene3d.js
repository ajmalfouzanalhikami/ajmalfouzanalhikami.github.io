/* The persistent 3D world: one canvas behind the page, the camera travelling a road of
   Iznik arches as the page scrolls. Built from code, no external models.
   Falls back to the flat page if WebGL is unavailable or motion is reduced. */
import * as THREE from './vendor/three.module.js';

const canvas = document.getElementById('bg3d');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia('(pointer: coarse)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 700;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

var CFG = (window.SITE_CONFIG && window.SITE_CONFIG.features) || {};
if (CFG.world3d === false || !hasWebGL()) {
  document.body.classList.add('no3d');
} else {
  init();
}

function init() {
  const DPR_CAP = small || coarse ? 1.6 : 2;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x0b1c44, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b1c44, 0.026);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 240);
  camera.position.set(0, 0.4, 9);

  /* ---------- palette ---------- */
  const COBALT = 0x1b3f8f, COBALT_L = 0x2f6fb5, TURQ = 0x0f8b86, TERRA = 0xb4462a, CREAM = 0xfaf3e3;

  /* ---------- lights ---------- */
  scene.add(new THREE.AmbientLight(0x8fb4ff, 0.55));
  const key = new THREE.DirectionalLight(0xfff1d0, 1.15); key.position.set(4, 8, 6); scene.add(key);
  const turq = new THREE.PointLight(TURQ, 26, 60); turq.position.set(-6, -2, -18); scene.add(turq);
  const terra = new THREE.PointLight(TERRA, 20, 55); terra.position.set(7, 3, -40); scene.add(terra);
  const rim = new THREE.PointLight(COBALT_L, 22, 70); rim.position.set(0, 6, -70); scene.add(rim);

  /* ---------- an Iznik arch, extruded from a shape ---------- */
  function archGeometry(w = 3, h = 4.4, depth = 0.36) {
    const s = new THREE.Shape();
    const r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(-r, h - r);
    s.absarc(0, h - r, r, Math.PI, 0, true);
    s.lineTo(r, 0);
    s.lineTo(r - 0.22, 0);
    s.lineTo(r - 0.22, h - r);
    s.absarc(0, h - r, r - 0.22, 0, Math.PI, false);
    s.lineTo(-r + 0.22, 0);
    s.lineTo(-r, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.045, bevelSegments: 2, curveSegments: 24 });
    g.center();
    return g;
  }

  function starGeometry(r = 1) {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.52;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
    }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
  }

  /* ---------- the road: a curve the camera travels ---------- */
  const road = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 6),
    new THREE.Vector3(1.2, -0.6, -10),
    new THREE.Vector3(-2.2, 0.8, -26),
    new THREE.Vector3(1.6, -0.9, -42),
    new THREE.Vector3(-1.4, 0.6, -58),
    new THREE.Vector3(0.4, -0.4, -74),
    new THREE.Vector3(0, 0.2, -90)
  ]);

  /* the glowing line of the road */
  const roadPts = road.getPoints(220);
  const roadGeo = new THREE.BufferGeometry().setFromPoints(roadPts);
  const roadLine = new THREE.Line(roadGeo, new THREE.LineBasicMaterial({ color: TURQ, transparent: true, opacity: 0.5 }));
  roadLine.position.y = -2.6;
  scene.add(roadLine);

  /* arches along the road, alternating colour */
  const archGeo = archGeometry();
  const mats = [
    new THREE.MeshStandardMaterial({ color: COBALT_L, roughness: 0.42, metalness: 0.35, emissive: 0x0a1c44, emissiveIntensity: 0.6 }),
    new THREE.MeshStandardMaterial({ color: TURQ, roughness: 0.4, metalness: 0.3, emissive: 0x04302e, emissiveIntensity: 0.7 }),
    new THREE.MeshStandardMaterial({ color: TERRA, roughness: 0.5, metalness: 0.25, emissive: 0x2a0b04, emissiveIntensity: 0.6 })
  ];
  const arches = [];
  const N_ARCH = coarse ? 9 : 13;
  for (let i = 0; i < N_ARCH; i++) {
    const t = 0.2 + (i / N_ARCH) * 0.76;
    const p = road.getPointAt(t);
    const m = new THREE.Mesh(archGeo, mats[i % 3]);
    if (i === 0) { m.material = new THREE.MeshStandardMaterial({ color: TURQ, roughness: 0.3, metalness: 0.4, emissive: 0x0b5d57, emissiveIntensity: 1.3 });
      m.position.x += 5.2; m.position.z -= 2.2; m.scale.setScalar(1.05); }
    const scale = i === 0 ? 1.5 : 1;
    m.scale.setScalar(scale);
    m.position.set(p.x, p.y, p.z);
    m.lookAt(camera.position.x, p.y, camera.position.z + 30);
    m.rotation.z = (i % 2 ? 1 : -1) * 0.05;
    m.userData.spin = (i % 2 ? 1 : -1) * 0.04;
    scene.add(m);
    arches.push(m);
  }

  /* the hero object: a big eight-point star tile, slowly turning, following the pointer */
  const heroStar = new THREE.Mesh(starGeometry(1.5), new THREE.MeshStandardMaterial({
    color: TURQ, roughness: 0.28, metalness: 0.55, emissive: 0x07403c, emissiveIntensity: 0.9
  }));
  heroStar.position.set(4.6, 0.5, 1.4);
  heroStar.scale.setScalar(1.15);
  scene.add(heroStar);
  const heroRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: CREAM, transparent: true, opacity: 0.45 }));
  heroRing.position.copy(heroStar.position);
  heroRing.rotation.x = Math.PI / 2.6;
  scene.add(heroRing);

  /* dust: the particles that also gather in the preloader */
  const COUNT = coarse || small ? 620 : 1500;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 2] = 8 - Math.random() * 100;
    seed[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xf7e3bb, size: 0.045, transparent: true, opacity: 0.75, sizeAttenuation: true, depthWrite: false });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);


  /* ---------- milestones along the road: a marker and a year at each stop ---------- */
  const MILESTONES = ['2016', '2018', '2019', '2021', '2022', '2025', '2026'];
  function yearSprite(text) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 128);
    g.font = '600 64px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(247,227,187,0.95)';
    g.fillText(text, 128, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
    m.scale.set(2.6, 1.3, 1);
    return m;
  }
  const milestones = [];
  MILESTONES.forEach(function (year, i) {
    const t = 0.14 + (i / (MILESTONES.length - 1)) * 0.72;
    const p = road.getPointAt(t);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.035, 8, 40),
      new THREE.MeshStandardMaterial({ color: i % 2 ? TURQ : TERRA, emissive: i % 2 ? 0x07403c : 0x2a0b04, emissiveIntensity: 1.1, roughness: 0.4 })
    );
    ring.position.set(p.x, p.y - 1.1, p.z);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
    const sp = yearSprite(year);
    sp.position.set(p.x, p.y - 0.35, p.z);
    scene.add(sp);
    milestones.push({ ring: ring, sprite: sp, t: t });
  });

  /* ---------- pointer and tilt ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  let tilt = { x: 0, y: 0 };
  function enableTilt() {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      tilt.x = Math.max(-1, Math.min(1, e.gamma / 45));
      tilt.y = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
    }, { passive: true });
  }
  if (coarse && typeof DeviceOrientationEvent !== 'undefined') {
    const ask = () => {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') enableTilt(); }).catch(() => {});
      } else enableTilt();
      window.removeEventListener('pointerdown', ask);
    };
    window.addEventListener('pointerdown', ask, { once: true });
  }

  /* ---------- scroll -> camera along the road ---------- */
  let progress = 0, smooth = 0;
  function readScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP));
    readScroll();
  });
  readScroll();


  /* ---------- hero: an open book and a reed pen, built from code ---------- */
  const book = new THREE.Group();
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf7efdc, roughness: 0.85, metalness: 0.02, emissive: 0x1a2440, emissiveIntensity: 0.25 });
  const coverMat = new THREE.MeshStandardMaterial({ color: COBALT, roughness: 0.55, metalness: 0.25, emissive: 0x0a1c44, emissiveIntensity: 0.5 });
  const gildMat = new THREE.MeshStandardMaterial({ color: TURQ, roughness: 0.3, metalness: 0.6, emissive: 0x07403c, emissiveIntensity: 0.7 });
  for (const side of [-1, 1]) {
    const pages = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.05, 1, 1, 1), pageMat);
    pages.position.set(side * 0.79, 0, 0);
    pages.rotation.z = side * 0.16;
    book.add(pages);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 1.12), coverMat);
    cover.position.set(side * 0.79, -0.1, 0);
    cover.rotation.z = side * 0.16;
    book.add(cover);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 0.03), gildMat);
    edge.position.set(side * 0.79, 0.072, 0.52);
    edge.rotation.z = side * 0.16;
    book.add(edge);
  }
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.06, 12, 1, true), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.y = -0.03;
  book.add(spine);
  book.position.set(3.1, 0.15, 2.4);
  book.rotation.set(-0.35, -0.5, 0.06);
  scene.add(book);

  const pen = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.055, 1.5, 14), new THREE.MeshStandardMaterial({ color: 0x8f331c, roughness: 0.65, metalness: 0.15 }));
  pen.add(shaft);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 14), new THREE.MeshStandardMaterial({ color: 0xc9a13a, roughness: 0.35, metalness: 0.7 }));
  nib.position.y = -0.9;
  nib.rotation.x = Math.PI;
  pen.add(nib);
  pen.position.set(2.05, 0.95, 2.9);
  pen.rotation.set(0.2, 0.1, 0.55);
  scene.add(pen);

  /* ---------- preloader: particles gather into his name ---------- */
  function sampleName() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 92px Georgia, "Times New Roman", serif';
    g.fillText('AJMAL FOUZAN', 512, 78);
    g.font = 'italic 700 92px Georgia, "Times New Roman", serif';
    g.fillText('ALHIKAMI', 512, 176);
    const d = g.getImageData(0, 0, 1024, 256).data;
    const pts = [];
    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 1024; x += 3) {
        if (d[(y * 1024 + x) * 4 + 3] > 130) pts.push([(x / 1024 - 0.5) * 3.2, -(y / 256 - 0.5) * 0.9, 4.4]);
      }
    }
    return pts;
  }
  let namePts = null, nameGeo = null, namePtsMesh = null;
  if (!reduce && !coarse) {
    const pts = sampleName();
    const n = pts.length;
    const start = new Float32Array(n * 3), target = new Float32Array(n * 3), cur = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 12 + Math.random() * 10, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      start[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      start[i * 3 + 1] = Math.sin(ph) * Math.sin(th) * r * 0.6;
      start[i * 3 + 2] = 4.4 + Math.cos(ph) * r * 0.4;
      target[i * 3] = pts[i][0]; target[i * 3 + 1] = pts[i][1]; target[i * 3 + 2] = pts[i][2];
      cur[i * 3] = start[i * 3]; cur[i * 3 + 1] = start[i * 3 + 1]; cur[i * 3 + 2] = start[i * 3 + 2];
    }
    nameGeo = new THREE.BufferGeometry();
    nameGeo.setAttribute('position', new THREE.BufferAttribute(cur, 3));
    namePtsMesh = new THREE.Points(nameGeo, new THREE.PointsMaterial({ color: 0xfdf6e6, size: 0.035, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
    namePtsMesh.position.set(0, 0.95, 0);
    scene.add(namePtsMesh);
    namePts = { start: start, target: target, cur: cur, n: n, phase: 0, t0: performance.now() };
  }
  const PRE_MS = 1500, HOLD_MS = 900, DISP_MS = 800;
  function stepName(now) {
    if (!namePts) return;
    const el = now - namePts.t0;
    const arr = nameGeo.attributes.position.array;
    if (el < PRE_MS) {
      const p = 1 - Math.pow(1 - el / PRE_MS, 3);
      for (let i = 0; i < namePts.n; i++) {
        arr[i * 3] = namePts.start[i * 3] + (namePts.target[i * 3] - namePts.start[i * 3]) * p;
        arr[i * 3 + 1] = namePts.start[i * 3 + 1] + (namePts.target[i * 3 + 1] - namePts.start[i * 3 + 1]) * p;
        arr[i * 3 + 2] = namePts.start[i * 3 + 2] + (namePts.target[i * 3 + 2] - namePts.start[i * 3 + 2]) * p;
      }
    } else if (el < PRE_MS + HOLD_MS) {
      for (let i = 0; i < namePts.n; i++) {
        arr[i * 3] = namePts.target[i * 3];
        arr[i * 3 + 1] = namePts.target[i * 3 + 1] + Math.sin(now * 0.002 + i) * 0.004;
        arr[i * 3 + 2] = namePts.target[i * 3 + 2];
      }
    } else if (el < PRE_MS + HOLD_MS + DISP_MS) {
      const p = (el - PRE_MS - HOLD_MS) / DISP_MS;
      for (let i = 0; i < namePts.n; i++) {
        arr[i * 3] = namePts.target[i * 3] + namePts.start[i * 3] * 0.06 * p;
        arr[i * 3 + 1] = namePts.target[i * 3 + 1] + p * p * 2.4;
        arr[i * 3 + 2] = namePts.target[i * 3 + 2] - p * 6;
      }
      namePtsMesh.material.opacity = 0.95 * (1 - p);
    } else if (namePtsMesh.visible) {
      namePtsMesh.visible = false;
    }
    nameGeo.attributes.position.needsUpdate = true;
  }

  /* the HTML curtain over the canvas: real progress, then it lifts */
  function curtain() {
    const pre = document.createElement('div');
    pre.id = 'pre';
    pre.innerHTML = '<div class="pre-in"><span class="pre-pct">0</span><span class="pre-pc">%</span></div><div class="pre-bar"><i></i></div>';
    document.body.appendChild(pre);
    document.documentElement.classList.add('preloading');
    const pctEl = pre.querySelector('.pre-pct'), barEl = pre.querySelector('.pre-bar i');
    let pct = 0, done = false;
    const imgs = Array.prototype.slice.call(document.images).filter((im) => im.loading !== 'lazy');
    let loaded = 0;
    imgs.forEach((im) => { if (im.complete) loaded++; else { im.addEventListener('load', () => loaded++, { once: true }); im.addEventListener('error', () => loaded++, { once: true }); } });
    const t0 = performance.now();
    function tick() {
      const real = imgs.length ? loaded / imgs.length : 1;
      const time = Math.min(1, (performance.now() - t0) / 600);
      const goal = Math.min(real, time) * 100;
      pct += (goal - pct) * 0.4;
      const shown = Math.min(99, Math.round(pct));
      pctEl.textContent = String(shown);
      barEl.style.transform = 'scaleX(' + (shown / 100).toFixed(3) + ')';
      const elapsed = performance.now() - t0;
      if (!done && (shown >= 99 && (real > 0.98 || elapsed > 650) || elapsed > 900)) {
        done = true;
        pctEl.textContent = '100';
        barEl.style.transform = 'scaleX(1)';
        setTimeout(() => {
          pre.classList.add('gone');
          document.documentElement.classList.remove('preloading');
          document.body.classList.add('pre-done');
          setTimeout(() => pre.remove(), 900);
        }, 140);
      }
      if (!done) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (!reduce && window.innerWidth > 860) curtain();

  const lookAt = new THREE.Vector3();
  const clock = new THREE.Clock();
  let running = true, raf = 0;

  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    smooth += (progress - smooth) * (reduce ? 1 : 0.06);

    const camT = 0.02 + smooth * 0.9;
    const cp = road.getPointAt(Math.min(0.995, camT));
    const ahead = road.getPointAt(Math.min(0.999, camT + 0.06));
    camera.position.set(
      cp.x + pointer.x * 0.9 + tilt.x * 0.6,
      cp.y + 0.5 - pointer.y * 0.5 - tilt.y * 0.35,
      cp.z + 5.5
    );
    lookAt.set(ahead.x + pointer.x * 0.5, ahead.y + 0.1, ahead.z - 6);
    camera.lookAt(lookAt);

    book.rotation.y = -0.5 + pointer.x * 0.28 + Math.sin(t * 0.5) * 0.06;
    book.rotation.x = -0.35 + pointer.y * 0.18;
    book.position.y = 0.15 + Math.sin(t * 0.7) * 0.09;
    pen.rotation.z = 0.55 + pointer.x * 0.25 + Math.sin(t * 0.9) * 0.05;
    pen.rotation.x = 0.2 + pointer.y * 0.2;
    pen.position.y = 0.95 + Math.sin(t * 0.8 + 1) * 0.1;
    if (namePts) stepName(performance.now());
    heroStar.rotation.y = t * 0.35 + pointer.x * 0.5;
    heroStar.rotation.x = pointer.y * 0.28;
    heroStar.position.y = 0.3 + Math.sin(t * 0.8) * 0.18;
    heroRing.rotation.z = t * 0.2;
    heroRing.position.copy(heroStar.position);

    arches.forEach((m, i) => {
      m.rotation.y += m.userData.spin * 0.004;
      m.position.y += Math.sin(t * 0.6 + i) * 0.0012;
    });

    milestones.forEach(function (m, i) {
      m.ring.rotation.z = t * 0.5 + i;
      var near = Math.abs(camT - m.t);
      m.sprite.material.opacity = Math.max(0, 0.95 - near * 4.2);
      m.ring.material.emissiveIntensity = 0.7 + Math.max(0, 1 - near * 3) * 1.4;
    });
    dust.rotation.y = pointer.x * 0.06;
    dust.position.y = Math.sin(t * 0.25) * 0.25 - smooth * 1.2;

    turq.position.x = -6 + Math.sin(t * 0.3) * 2;
    terra.position.z = -40 + Math.cos(t * 0.24) * 4;

    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; clock.getDelta(); frame(); }
  });

  frame();
  document.body.classList.add('has3d');
}

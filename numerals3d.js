/* Extruded numerals in WebGL, built from the site's own Newsreader outlines.
   No font loader: glyph paths go straight into THREE.ShapePath, then ExtrudeGeometry.
   Off until verified: SITE_CONFIG.features.numeral3d */
import * as THREE from './vendor/three.module.js';

function maybe() {
  const F = (window.SITE_CONFIG && window.SITE_CONFIG.features) || {};
  if (F.numeral3d) boot();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybe);
else maybe();

function waitForStats(tries) {
  return new Promise(resolve => {
    let n = 0;
    (function look() {
      const found = [...document.querySelectorAll('.stat b')];
      if (found.length) return resolve(found);
      if (++n > 120) return resolve([]);
      requestAnimationFrame(look);
    })();
  });
}
async function boot() {
  const targets = await waitForStats();
  if (!targets.length) return;
  const typeface = await fetch('assets/typeface-digits.json').then(r => r.json()).catch(() => null);
  if (!typeface) return;
  const font = makeFont(typeface);
  targets.forEach(el => {
    let value = el.dataset.final || el.dataset.count || '0';
    const suf = el.dataset.suffix || '';
    if (suf && value.indexOf(suf) === -1) value += suf;
    try { mount(el, font, value); } catch (e) { /* keep the plain number if WebGL refuses */; }
  });
}

function makeFont(data) {
  return {
    data,
    shapes(text) {
      const size = 1, out = [];
      let x = 0;
      for (const ch of text) {
        const g = data.glyphs[ch];
        if (!g) { x += 0.4; continue; }
        const path = new THREE.ShapePath();
        const tokens = g.o.split(' ').filter(Boolean);
        let i = 0;
        const num = () => parseFloat(tokens[i++]);
        while (i < tokens.length) {
          const a = tokens[i++];
          if (a === 'm') { const px = num(), py = num(); path.moveTo(px / 1000 * size + x, py / 1000 * size); }
          else if (a === 'l') { const px = num(), py = num(); path.lineTo(px / 1000 * size + x, py / 1000 * size); }
          else if (a === 'q') { const c1x = num(), c1y = num(), px = num(), py = num(); path.quadraticCurveTo(c1x / 1000 * size + x, c1y / 1000 * size, px / 1000 * size + x, py / 1000 * size); }
          else if (a === 'b') { const c1x = num(), c1y = num(), c2x = num(), c2y = num(), px = num(), py = num(); path.bezierCurveTo(c1x / 1000 * size + x, c1y / 1000 * size, c2x / 1000 * size + x, c2y / 1000 * size, px / 1000 * size + x, py / 1000 * size); }
          else i++;
        }
        out.push(...path.toShapes(false));
        x += (g.ha || 500) / 1000 * size;
      }
      return { shapes: out, width: x };
    }
  };
}

function mount(el, font, text) {
  const { shapes, width } = font.shapes(text);
  if (!shapes.length) return;
  const rect = el.getBoundingClientRect();
  const w = Math.max(120, Math.round(rect.width || 120));
  const h = Math.max(60, Math.round(rect.height || 70));
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  const cv = renderer.domElement;
  cv.style.cssText = 'width:100%;height:100%;display:block';
  cv.setAttribute('aria-hidden', 'true');
  el.textContent = '';
  el.appendChild(cv);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, w / h, 0.1, 100);
  cam.position.set(0, 0.25, 3.4);
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.16, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 6 });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({ color: 0xfaf3e3, metalness: 0.18, roughness: 0.38 });
  const mesh = new THREE.Mesh(geo, mat);
  const box = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3());
  const scale = Math.min(1.15 / Math.max(box.x, 0.001), 0.72 / Math.max(box.y, 0.001));
  mesh.scale.setScalar(scale);
  scene.add(mesh);
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const key = new THREE.DirectionalLight(0xfff4dd, 1.5); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x2aa0a8, 0.8); rim.position.set(3, -1, 2); scene.add(rim);
  let t = 0, live = false;
  function draw() { mesh.rotation.y = Math.sin(t * 0.6) * 0.16; mesh.rotation.x = Math.sin(t * 0.4) * 0.06; renderer.render(scene, cam); }
  draw();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = reduce;
  if (!reduce) {
    const vio = new IntersectionObserver(es => {
      es.forEach(e => { running = e.isIntersecting; if (running) loop(); });
    }, { threshold: 0.15 });
    vio.observe(cv);
  }
  function loop() {
    if (!running) return;
    t += 0.012; draw(); requestAnimationFrame(loop);
  }
  return {
    dispose() {
      running = false;
      try { geo.dispose(); mat.dispose(); renderer.dispose(); } catch (e) {}
      cv.remove();
      el.textContent = String(text);
    }
  };
}

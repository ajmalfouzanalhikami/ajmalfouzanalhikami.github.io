/* Extras layer: command menu, radial nav, name ring, cursor trail, particle wave,
   physics stickers, before/after, sound, haptics, confetti, 3D numerals, edit panel.
   Every piece is optional and every piece fails quietly. */
(function () {
  'use strict';
  var F = (window.SITE_CONFIG && window.SITE_CONFIG.features) || {};
  var on = function (k) { return F[k] !== false; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = new URLSearchParams(location.search);
  var PAL = ['#12306f', '#1d6b7a', '#b4562f', '#f7e3bb'];
  function el(t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function txt(n) { return (n && n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function lang() { return document.documentElement.getAttribute('lang') || 'en'; }
  function label(node) {
    if (!node) return '';
    var l = lang(), s = node.querySelector('.' + l);
    if (s) return txt(s);
    s = node.querySelector('.en');
    return s ? txt(s) : txt(node);
  }

  /* ---------- 1. command menu ---------- */
  function commandMenu() {
    var sections = [];
    Array.prototype.forEach.call(document.querySelectorAll('section[id]'), function (s) {
      var h = s.querySelector('h1,h2');
      var name = label(h) || s.id;
      if (!name) return;
      sections.push({ label: name, hint: 'Section', run: function () { s.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    });
    var LANGS = [['en', 'English'], ['ml', 'Malayalam'], ['ar', 'Arabic'], ['ur', 'Urdu'], ['ta', 'Tamil'], ['fr', 'French'], ['es', 'Spanish']];
    var acts = [];
    LANGS.forEach(function (l) {
      acts.push({ label: l[1], hint: 'Language', run: function () { if (window.applyLang) window.applyLang(l[0]); } });
    });
    var simpleBtn = document.querySelector('[data-simple], #simple, #simplebtn');
    if (simpleBtn) acts.push({ label: 'Simple view', hint: 'Toggle', run: function () { simpleBtn.click(); } });
    var pauseBtn = document.querySelector('#pause, #pausebtn, [data-pause]');
    if (pauseBtn) acts.push({ label: 'Pause motion', hint: 'Toggle', run: function () { pauseBtn.click(); } });
    var mail = document.querySelector('a[href^="mailto:"]');
    if (mail) acts.push({ label: 'Copy email address', hint: 'Copy', run: function () {
      var a = mail.getAttribute('href').replace('mailto:', '').split('?')[0];
      if (navigator.clipboard) navigator.clipboard.writeText(a); confetti(); } });
    acts.push({ label: 'Back to top', hint: 'Go', run: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); } });

    var wrap = el('div', 'x-cmdk'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Jump to');
    wrap.innerHTML = '<div class="panel"><input type="text" placeholder="Jump to a section, switch language..." aria-label="Search"><ul role="listbox"></ul><div class="hint"><span>Enter to open</span><span>Esc to close</span><span>&#8984;K</span></div></div>';
    document.body.appendChild(wrap);
    var input = wrap.querySelector('input'), list = wrap.querySelector('ul'), items = [], sel = 0;

    function draw() {
      var v = input.value.toLowerCase().trim();
      var all = sections.concat(acts).filter(function (i) { return !v || i.label.toLowerCase().indexOf(v) !== -1 || i.hint.toLowerCase().indexOf(v) !== -1; });
      items = all; sel = 0;
      list.innerHTML = '';
      all.forEach(function (i, k) {
        var li = el('li', null, '<span>' + i.label + '</span><small>' + i.hint + '</small>');
        li.setAttribute('role', 'option'); li.setAttribute('aria-selected', k === 0 ? 'true' : 'false');
        li.addEventListener('mousemove', function () { setSel(k); });
        li.addEventListener('click', function () { run(k); });
        list.appendChild(li);
      });
    }
    function setSel(k) {
      sel = k;
      Array.prototype.forEach.call(list.children, function (li, i) { li.setAttribute('aria-selected', i === k ? 'true' : 'false'); });
      var cur = list.children[k]; if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
    function run(k) { var i = items[k]; if (!i) return; close(); try { i.run(); } catch (e) {} }
    function open() { wrap.classList.add('on'); input.value = ''; draw(); input.focus(); }
    function close() { wrap.classList.remove('on'); }
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    input.addEventListener('input', draw);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(items.length - 1, sel + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(0, sel - 1)); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      else if (e.key === 'Escape') { close(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); wrap.classList.contains('on') ? close() : open(); }
      else if (e.key === 'Escape' && wrap.classList.contains('on')) close();
    });
    var btn = el('button', 'x-cmdbtn', '&#8984;K &nbsp;Menu'); btn.type = 'button';
    btn.addEventListener('click', open); document.body.appendChild(btn);
    draw();
  }

  /* ---------- 2. radial mobile menu ---------- */
  function radialMenu() {
    var stops = Array.prototype.slice.call(document.querySelectorAll('section[id]')).slice(0, 5);
    if (stops.length < 3) return;
    var rad = el('div', 'x-rad');
    var hub = el('button', 'hub', '<span></span>'); hub.type = 'button';
    hub.setAttribute('aria-label', 'Open menu'); hub.setAttribute('aria-expanded', 'false');
    rad.appendChild(hub);
    stops.forEach(function (s, i) {
      var h = s.querySelector('h1,h2');
      var nm = label(h) || s.id;
      var a = el('a', null, nm.slice(0, 1) || String(i + 1));
      a.href = '#' + s.id; a.title = nm; a.setAttribute('aria-label', nm);
      var ang = (-90 - i * (360 / (stops.length + 1))) * Math.PI / 180;
      var R = 96;
      a.style.transform = 'translate(' + (Math.cos(ang) * R) + 'px,' + (Math.sin(ang) * R) + 'px)';
      a.addEventListener('click', function () { rad.classList.remove('open'); hub.setAttribute('aria-expanded', 'false'); });
      rad.appendChild(a);
    });
    hub.addEventListener('click', function () {
      var o = rad.classList.toggle('open');
      hub.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    document.body.appendChild(rad);
  }

  /* ---------- 3. rotating name ring ---------- */
  function ring() {
    var host = document.querySelector('#contact .wrap, #contact') || document.querySelector('footer');
    if (!host) return;
    var d = el('div', 'x-ring');
    d.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="xringpath" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>' +
      '<g class="spin"><text><textPath href="#xringpath" startOffset="0">AJMAL FOUZAN ALHIKAMI &#183; WRITER &#183; TEACHER &#183; AJMAL FOUZAN ALHIKAMI &#183; MADINAH &#183; </textPath></text></g>' +
      '<g transform="translate(100,100)"><path d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="#1d6b7a" opacity=".85"/></g></svg>';
    host.appendChild(d);
  }

  /* ---------- 4. outline-to-fill headings ---------- */
  function fillHead() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var heads = Array.prototype.slice.call(document.querySelectorAll('.sec-head h2')).slice(0, 3);
    heads.forEach(function (h) {
      h.classList.add('xfill');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { h.classList.add('xin'); io.unobserve(h); } });
      }, { threshold: 0.4 });
      io.observe(h);
      setTimeout(function () { if (!h.classList.contains('xin')) { var r = h.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) h.classList.add('xin'); } }, 1600);
    });
  }

  /* ---------- 5. extruded numerals ---------- */
  function extrude() {
    Array.prototype.forEach.call(document.querySelectorAll('.stat b'), function (b) { b.classList.add('x3d'); });
  }

  /* ---------- 6. glass panels ---------- */
  function glass() {
    Array.prototype.forEach.call(document.querySelectorAll('#talks figure, .talk'), function (f) { f.classList.add('x-glass'); });
  }

  /* ---------- 7. cursor trail ---------- */
  function trail() {
    if (reduce || !window.matchMedia('(pointer:fine)').matches) return;
    var cv = el('canvas', 'x-trail'); document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W, H, pts = [];
    function size() { var dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var last = 0;
    addEventListener('pointermove', function (e) {
      var t = performance.now(); if (t - last < 22) return; last = t;
      pts.push({ x: e.clientX, y: e.clientY, r: 2 + Math.random() * 2.4, c: PAL[(Math.random() * PAL.length) | 0], a: 1, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 });
      if (pts.length > 90) pts.shift();
    }, { passive: true });
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      for (var i = pts.length - 1; i >= 0; i--) {
        var p = pts[i]; p.a -= .022; p.x += p.vx; p.y += p.vy;
        if (p.a <= 0) { pts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.a) * .5; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1; requestAnimationFrame(loop);
    })();
  }

  /* ---------- 8. particle wave behind the contact band ---------- */
  function wave() {
    var host = document.getElementById('contact'); if (!host) return;
    var cv = el('canvas', 'x-wave'); host.appendChild(cv);
    var ctx = cv.getContext('2d'), W, H, dpr;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = host.clientWidth; H = 150; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var t = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var row = 0; row < 5; row++) {
        for (var x = 0; x < W; x += 14) {
          var y = H * .5 + Math.sin((x * .012) + t * .9 + row * .6) * (10 + row * 5) + row * 16 - 20;
          var al = .12 + row * .05;
          ctx.fillStyle = 'rgba(18,48,111,' + al.toFixed(3) + ')';
          ctx.fillRect(x, y, 2.2, 2.2);
        }
      }
      t += 0.006; requestAnimationFrame(draw);
    }
    if (reduce) { draw(); return; }
    draw();
  }

  /* ---------- 9. physics stickers ---------- */
  function stickers() {
    var host = document.getElementById('contact'); if (!host) return;
    var cv = el('canvas', 'x-stk'); cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    var ctx = cv.getContext('2d'), W, H, dpr, balls = [], drag = null, raf = 0;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth || host.clientWidth; H = 260; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function build() {
      size(); balls = [];
      var n = 7, cols = ['#12306f', '#1d6b7a', '#b4562f', '#12306f', '#1d6b7a', '#b4562f', '#12306f'];
      for (var i = 0; i < n; i++) {
        var r = 20 + Math.random() * 12;
        balls.push({ x: 60 + (W - 120) * (i / (n - 1)), y: 60 + Math.random() * 80, vx: (Math.random() - .5) * 1.4, vy: 0, r: r, c: cols[i % cols.length] });
      }
    }
    function step() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i];
        if (drag !== b) { b.vy += 0.42; b.x += b.vx; b.y += b.vy; b.vx *= .995; }
        if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -.62; b.vx *= .96; }
        if (b.x - b.r < 0) { b.x = b.r; b.vx *= -.7; }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -.7; }
        for (var j = i + 1; j < balls.length; j++) {
          var o = balls[j], dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, min = b.r + o.r;
          if (d < min) {
            var nx = dx / d, ny = dy / d, push = (min - d) / 2;
            b.x -= nx * push; b.y -= ny * push; o.x += nx * push; o.y += ny * push;
            var p = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny;
            if (p > 0) { b.vx -= p * nx * .8; b.vy -= p * ny * .8; o.vx += p * nx * .8; o.vy += p * ny * .8; }
          }
        }
        ctx.save(); ctx.translate(b.x, b.y);
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#faf3e3'; ctx.beginPath();
        for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4, rr = k % 2 ? b.r * .18 : b.r * .42; k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      raf = requestAnimationFrame(step);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) {
      var p = pos(e); drag = null;
      balls.forEach(function (b) { if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 6) drag = b; });
      if (drag) { cv.setPointerCapture(e.pointerId); drag.vx = 0; drag.vy = 0; }
    });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var p = pos(e); drag.x = p.x; drag.y = p.y; });
    cv.addEventListener('pointerup', function () { drag = null; });
    build(); addEventListener('resize', build);
    if (reduce) { /* one static frame */ step(); cancelAnimationFrame(raf); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !raf) step(); }); });
    io.observe(cv);
  }

  /* ---------- 10. before / after ---------- */
  function beforeAfter() {
    var host = document.querySelector('#gallery .gallery') || document.querySelector('#gallery');
    if (!host) return;
    var src = 'assets/img/library.jpg';
    var box = el('div', 'x-ba');
    box.innerHTML = '<div class="before"><img src="' + src + '" alt="The library shelf, untreated scan" loading="lazy"></div>' +
      '<div class="after"><img src="' + src + '" alt="The same photograph with the gallery treatment" loading="lazy"></div>' +
      '<span class="tag l">Untreated</span><span class="tag r">Gallery treatment</span>' +
      '<input type="range" min="0" max="100" value="50" aria-label="Compare untreated and treated">';
    host.parentNode.insertBefore(box, host.nextSibling);
    var after = box.querySelector('.after'), rng = box.querySelector('input');
    function set(v) { after.style.clipPath = 'inset(0 0 0 ' + v + '%)'; }
    rng.addEventListener('input', function () { set(rng.value); });
    set(50);
  }

  /* ---------- 11. sound ---------- */
  function sound() {
    var ac = null;
    function ctx() { if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } return ac; }
    function blip(f) {
      var a = ctx(); if (!a) return;
      if (a.state === 'suspended') a.resume();
      var o = a.createOscillator(), g = a.createGain();
      o.type = 'triangle'; o.frequency.value = f || 520;
      g.gain.value = 0; o.connect(g); g.connect(a.destination);
      var t = a.currentTime;
      g.gain.linearRampToValueAtTime(0.05, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.start(t); o.stop(t + 0.16);
    }
    var muted = true;
    var b = el('button', 'x-snd'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Sound');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="wv" d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';
    document.body.appendChild(b);
    b.addEventListener('click', function () {
      muted = !muted; b.setAttribute('aria-pressed', muted ? 'false' : 'true');
      b.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
      if (!muted) blip(660);
      try { localStorage.setItem('x-sound', muted ? '0' : '1'); } catch (e) {}
    });
    try { if (localStorage.getItem('x-sound') === '1') { muted = false; b.setAttribute('aria-pressed', 'true'); } } catch (e) {}
    document.addEventListener('pointerdown', function (e) {
      if (muted) return;
      var t = e.target.closest && e.target.closest('a,button');
      if (t) blip(t.classList.contains('hub') ? 620 : 480);
    }, true);
  }

  /* ---------- 12. haptics ---------- */
  function haptics() {
    if (!navigator.vibrate) return;
    document.addEventListener('pointerup', function (e) {
      var t = e.target.closest && e.target.closest('a.btn,button.btn,.hub');
      if (t) { try { navigator.vibrate(7); } catch (err) {} }
    }, { passive: true });
  }

  /* ---------- 13. confetti ---------- */
  var conf = null;
  function confetti() {
    if (reduce) return;
    if (!conf) { conf = el('canvas', 'x-conf'); document.body.appendChild(conf); }
    var ctx = conf.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    conf.width = W * dpr; conf.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ps = [];
    for (var i = 0; i < 90; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 120, y: H * .55, vx: (Math.random() - .5) * 11, vy: -6 - Math.random() * 9, r: 3 + Math.random() * 4, c: PAL[(Math.random() * PAL.length) | 0], a: 1, rot: Math.random() * 6 });
    var t0 = performance.now();
    (function loop(ts) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += .28; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.rot += .12; p.a -= .008;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.a); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); ctx.restore(); });
      if (ts - t0 < 2600) requestAnimationFrame(loop); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }
  window.__confetti = confetti;

  /* ---------- 14. in-page editing panel (?edit=1) ---------- */
  function editPanel() {
    if (q.get('edit') !== '1') return;
    document.documentElement.classList.add('x-edit');
    var targets = [];
    Array.prototype.forEach.call(document.querySelectorAll('main [data-k], main h1, main h2, main h3, main p, main figcaption, main li'), function (n) {
      if (n.querySelector('[data-k],p,h1,h2,h3')) return;
      n.setAttribute('contenteditable', 'true'); targets.push(n);
    });
    var bar = el('div', 'x-editbar', '<span>Editing ' + targets.length + ' blocks</span><button class="primary" type="button">Export JSON</button><button type="button">Reset</button><button type="button">Done</button>');
    document.body.appendChild(bar);
    var btns = bar.querySelectorAll('button');
    btns[0].addEventListener('click', function () {
      var out = {};
      targets.forEach(function (n, i) { out[n.getAttribute('data-k') || ('block-' + i)] = txt(n); });
      var blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'site-copy-edits.json'; a.click();
      confetti();
    });
    btns[1].addEventListener('click', function () { location.reload(); });
    btns[2].addEventListener('click', function () {
      document.documentElement.classList.remove('x-edit');
      targets.forEach(function (n) { n.removeAttribute('contenteditable'); });
      bar.remove();
    });
  }


  /* ---------- 15. the gallery in the round ---------- */
  function cylinder() {
    var gal = document.querySelector('#gallery .gallery');
    if (!gal || !window.matchMedia('(min-width:861px)').matches) return;
    var figs = Array.prototype.slice.call(gal.querySelectorAll('figure'));
    if (figs.length < 6) return;
    var n = figs.length, radius = Math.round(230 / (2 * Math.tan(Math.PI / n)) + 120);
    var stage = el('div', 'x-cyl');
    var inner = el('div', 'stage');
    stage.appendChild(inner);
    gal.parentNode.insertBefore(stage, gal);
    gal.style.display = 'none';
    figs.forEach(function (f, i) {
      var a = (360 / n) * i;
      f.style.transform = 'translate(-50%,-50%) rotateY(' + a + 'deg) translateZ(' + radius + 'px)';
      inner.appendChild(f);
    });
    var rot = 0, target = 0, live = false;
    function frame() {
      rot += (target - rot) * 0.08;
      inner.style.transform = 'translateZ(' + (-radius) + 'px) rotateY(' + rot + 'deg)';
      if (Math.abs(target - rot) > 0.05) requestAnimationFrame(frame); else live = false;
    }
    function turn(d) { target += d; if (!live) { live = true; requestAnimationFrame(frame); } }
    stage.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) < 8) return;
      var r = stage.getBoundingClientRect();
      if (e.clientY < r.top + 40 || e.clientY > r.bottom - 40) return;
      turn(e.deltaY > 0 ? 36 : -36);
    }, { passive: true });
    var dragX = null;
    stage.addEventListener('pointerdown', function (e) { dragX = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (dragX == null) return;
      var d = e.clientX - dragX; dragX = null;
      if (Math.abs(d) > 30) turn(d > 0 ? -36 : 36);
    });
    /* keyboard and a button, so it is usable without a wheel */
    var btn = el('button', 'x-cylbtn', 'Turn the ring &#8594;'); btn.type = 'button';
    stage.parentNode.insertBefore(btn, stage.nextSibling);
    btn.addEventListener('click', function () { turn(36); });
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', 'Photographs in the round, use arrow keys');
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); turn(36); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-36); }
    });
    turn(0.01);
  }

  function boot() {
    var steps = [
      [on('commandMenu'), commandMenu],
      [on('radialMenu'), radialMenu],
      [on('nameRing'), ring],
      [on('fillHead'), fillHead],
      [on('extrude'), extrude],
      [on('glass'), glass],
      [on('cursorTrail'), trail],
      [on('particleWave'), wave],
      [on('stickers'), stickers],
      [on('beforeAfter'), beforeAfter],
      [on('sound'), sound],
      [on('haptics'), haptics],
      [on('editPanel'), editPanel],
      [on('galleryCylinder'), cylinder]
    ];
    steps.forEach(function (s) { if (!s[0]) return; try { s[1](); } catch (e) { /* a missing slot never breaks the page */ } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();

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
    var l = lang();
    if (node.classList && node.classList.contains(l)) return txt(node);
    var s = node.querySelector('.' + l);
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
    btn.addEventListener('click', open); document.body.insertBefore(btn, anchor());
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
      var a = el('a', null, String(i + 1));
      a.href = '#' + s.id; a.title = nm; a.setAttribute('aria-label', nm);
      a.style.transform = 'translateY(' + (-56 * (i + 1)) + 'px)';
      a.addEventListener('click', function () { rad.classList.remove('open'); hub.setAttribute('aria-expanded', 'false'); });
      rad.appendChild(a);
    });
    hub.addEventListener('click', function () {
      var o = rad.classList.toggle('open');
      hub.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    document.body.insertBefore(rad, anchor());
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
    var cv = null, ctx = null, W, H, pts = [];
    function size() { if (!cv) return; var dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function ensure() { if (cv) return; cv = el('canvas', 'x-trail'); document.body.appendChild(cv); ctx = cv.getContext('2d'); size(); }
    addEventListener('resize', size);
    var last = 0;
    addEventListener('pointermove', function (e) {
      ensure();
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
    if (!('IntersectionObserver' in window)) return;
    var io0 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io0.disconnect(); build(); } });
    }, { rootMargin: '400px 0px' });
    io0.observe(host);
    function build() {
    var cv = el('canvas', 'x-wave'); host.appendChild(cv);
    var ctx = cv.getContext('2d'), W, H, dpr;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = host.clientWidth; H = 200; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var t = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var cols = ['18,48,111', '29,107,122', '180,86,47'];
      for (var row = 0; row < 7; row++) {
        for (var x = 0; x < W; x += 11) {
          var y = H * .55 + Math.sin((x * .011) + t * .9 + row * .55) * (12 + row * 4) + row * 14 - 40;
          var al = .10 + row * .03;
          ctx.fillStyle = 'rgba(' + cols[row % 3] + ',' + al.toFixed(3) + ')';
          ctx.fillRect(x, y, 2.4, 2.4);
        }
      }
      t += 0.006; requestAnimationFrame(draw);
    }
    if (reduce) { draw(); return; }
    draw();
    }
  }

  /* ---------- 9. physics stickers ---------- */
  function stickers() {
    var host = document.getElementById('contact'); if (!host) return;
    if (!('IntersectionObserver' in window)) return;
    var io0 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io0.disconnect(); build(); } });
    }, { rootMargin: '400px 0px' });
    io0.observe(host);
    function build() {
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
    /* one frame straight away, so the discs are on screen even if the observer is slow */
    (function once() {
      var t = 0;
      (function settle() { step(); cancelAnimationFrame(raf); t++; if (t < 40) requestAnimationFrame(settle); })();
    })();
    if (reduce) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !raf) step(); }); });
    io.observe(cv);
    }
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
    document.body.insertBefore(b, anchor());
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
      f.classList.remove('rv', 'in', 'pop-card');
      f.style.setProperty('opacity', '1', 'important');
      f.style.setProperty('transform', 'translate(-50%,-50%) rotateY(' + a + 'deg) translateZ(' + radius + 'px)', 'important');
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


  /* ---------- 16. projects carousel with case-study sheets ----------
     Every word comes from the sections themselves, so the cards follow the
     language switch instead of carrying a second copy of the copy. */
  function projects() {
    var host = document.getElementById('gallery');
    var ids = ['rushd', 'journal', 'teaching', 'writing', 'talks', 'channels'];
    var items = ids.map(function (id) {
      var sec = document.getElementById(id); if (!sec) return null;
      var h = sec.querySelector('h2'); if (!h) return null;
      var all = Array.prototype.slice.call(sec.querySelectorAll('p')).filter(function (p) { return txt(p).length > 40; });
      var l = lang(), mine = all.filter(function (p) { return (p.classList && p.classList.contains(l)) || p.querySelector('.' + l); });
      if (!mine.length) mine = all.filter(function (p) { return (p.classList && p.classList.contains('en')) || p.querySelector('.en'); });
      var ps = mine.length ? mine : all;
      return { id: id, sec: sec, title: label(h) || id, lede: label(ps[0] || h), body: ps.slice(0, 3) };
    }).filter(Boolean);
    if (items.length < 3 || !host) return;
    var wrap = el('div', 'x-proj');
    wrap.innerHTML = '';
    var rail = el('div', 'x-rail'); rail.setAttribute('role', 'list');
    wrap.appendChild(rail);
    var col = el('div', 'wrap'); col.appendChild(wrap);
    host.parentNode.insertBefore(col, host);
    var sheet = el('div', 'x-sheet'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML = '<div class="panel"><button class="close" aria-label="Close">&times;</button><div class="kicker"></div><h3></h3><div class="body"></div><a class="jump" href="#"></a></div>';
    document.body.appendChild(sheet);
    var closeBtn = sheet.querySelector('.close');
    function openSheet(it) {
      sheet.querySelector('.kicker').textContent = it.title;
      sheet.querySelector('h3').textContent = it.title;
      var b = sheet.querySelector('.body'); b.innerHTML = '';
      (it.body.length ? it.body : []).forEach(function (p) { var n = el('p'); n.textContent = label(p); b.appendChild(n); });
      var j = sheet.querySelector('.jump'); j.href = '#' + it.id; j.textContent = it.title;
      j.addEventListener('click', function () { sheet.classList.remove('on'); });
      sheet.classList.add('on'); closeBtn.focus();
    }
    closeBtn.addEventListener('click', function () { sheet.classList.remove('on'); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheet.classList.remove('on'); });
    function render() {
      rail.innerHTML = '';
      items.forEach(function (it, i) {
        var card = el('button', 'x-card');
        card.type = 'button'; card.setAttribute('role', 'listitem');
        card.innerHTML = '<span class="n">' + String(i + 1).padStart(2, '0') + '</span><h3></h3><p></p><span class="go">&#8594;</span>';
        card.querySelector('h3').textContent = it.title;
        card.querySelector('p').textContent = it.lede.length > 130 ? it.lede.slice(0, 128).replace(/\s+\S*$/, '') + '\u2026' : it.lede;
        card.addEventListener('click', function () { openSheet(it); });
        rail.appendChild(card);
      });
    }
    render(); setTimeout(render, 700); setTimeout(render, 1600);
    /* rebuild the cards after a language switch */
    var orig = window.applyLang;
    if (typeof orig === 'function' && !orig.__xwrapped) {
      var wrapped = function (l) { var r = orig.apply(this, arguments); try { render(); setTimeout(render, 500); setTimeout(render, 1200); setTimeout(function(){ try { window.__relabel && window.__relabel(); } catch (e) {} }, 600); try { var u = (l === 'en') ? '/' : '/' + l + '/'; if (location.pathname !== u) history.replaceState(null, '', u); } catch (e) {} } catch (e) {} return r; };
      wrapped.__xwrapped = true; window.applyLang = wrapped;
    }
    /* arrows for anyone who would rather not scroll sideways */
    var bar = el('div', 'x-railnav');
    bar.innerHTML = '<button type="button" aria-label="Previous">&#8249;</button><button type="button" aria-label="Next">&#8250;</button>';
    wrap.appendChild(bar);
    var bs = bar.querySelectorAll('button');
    bs[0].addEventListener('click', function () { rail.scrollBy({ left: -340, behavior: 'smooth' }); });
    bs[1].addEventListener('click', function () { rail.scrollBy({ left: 340, behavior: 'smooth' }); });
  }


  /* ---------- 17. ripple distortion on the gallery photographs ----------
     An SVG turbulence-displacement filter, animated only while the pointer is
     on a frame, so nothing runs when nobody is looking. */
  function ripple() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = '<defs><filter id="xRipple" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>';
    document.body.appendChild(svg);
    var turb = svg.querySelector('feTurbulence'), disp = svg.querySelector('feDisplacementMap');
    var imgs = function () { return Array.prototype.slice.call(document.querySelectorAll('.x-cyl figure')); };
    var raf = 0, target = 0, cur = 0, host = null, t = 0;
    function tick() {
      cur += (target - cur) * 0.12;
      if (host) host.style.filter = cur > 0.4 ? 'url(#xRipple)' : '';
      disp.setAttribute('scale', String(cur));
      turb.setAttribute('baseFrequency', (0.008 + Math.sin(t) * 0.003) + ' ' + (0.012 + Math.cos(t * 0.7) * 0.004));
      t += 0.05;
      if (Math.abs(target - cur) > 0.3 || cur > 0.3) raf = requestAnimationFrame(tick);
      else { if (host) host.style.filter = ''; cur = 0; raf = 0; }
    }
    function start(img) {
      if (reduce) return;
      host = img; target = 26;
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function stop() { target = 0; }
    function bind() {
      imgs().forEach(function (fig) {
        if (fig.dataset.rip) return;
        fig.dataset.rip = '1';
        var img = fig.querySelector('img');
        if (!img) return;
        fig.addEventListener('pointerenter', function () { start(img); });
        fig.addEventListener('pointerleave', stop);
        fig.addEventListener('touchstart', function () { start(img); setTimeout(stop, 700); }, { passive: true });
      });
    }
    bind();
    /* the cylinder builds its frames later, so bind again when it does */
    var mo = new MutationObserver(function () { bind(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }


  /* ---------- 18. bento grid: the subjects orbit and the numbers, side by side ---------- */
  function bento() {
    var orbit = document.querySelector('[data-orbit]');
    var stats = document.querySelector('.stats');
    if (!orbit || !stats) return;
    var host = orbit.parentNode;
    var grid = el('div', 'x-bento');
    host.insertBefore(grid, orbit);
    grid.appendChild(orbit);
    grid.appendChild(stats);
    orbit.classList.add('x-bento-orbit');
  }


  /* ---------- 19. the reel: one talk that opens up as the page scrolls ---------- */
  function reel() {
    if (reduce || innerWidth < 861) return;
    var host = document.querySelector('[data-videos]');
    var talks = document.getElementById('talks');
    if (!host || !talks) return;
    var tries = 0;
    (function wait() {
      if (!host.firstElementChild) { if (++tries < 200) return requestAnimationFrame(wait); return; }
      build(host, talks);
    })();
  }
  function build(host, talks) {
    var src = host.firstElementChild;
    var band = el('div', 'x-reel');
    var stick = el('div', 'stick');
    var frame = el('div', 'fr');
    var clone = src.cloneNode(true);
    clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    var im = clone.querySelector('img');
    if (im) { im.loading = 'eager'; }
    frame.appendChild(clone);
    frame.setAttribute('role', 'button');
    frame.setAttribute('tabindex', '0');
    frame.setAttribute('aria-label', 'Play the first talk');
    var hint = el('div', 'hint', '&#8595;');
    stick.appendChild(frame); stick.appendChild(hint);
    band.appendChild(stick);
    talks.parentNode.insertBefore(band, talks);
    function open() {
      var play = host.firstElementChild.querySelector('button, .play, [role="button"]') || host.firstElementChild;
      try { play.click(); } catch (e) {}
      talks.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    frame.addEventListener('click', open);
    frame.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    function onScroll() {
      var r = band.getBoundingClientRect();
      var total = r.height - innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      var scale = 0.62 + p * 0.5;
      var radius = 18 - p * 18;
      frame.style.transform = 'scale(' + scale.toFixed(3) + ')';
      frame.style.borderRadius = Math.max(0, radius).toFixed(1) + 'px';
      hint.style.opacity = String(0.85 * (1 - p));
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  }


  /* ---------- 20. time of day, availability, mesh, morph, easter egg ---------- */
  function timeOfDay() {
    var host = document.querySelector('[data-localtime]');
    var now = new Date();
    var h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Riyadh' }).format(now));
    var cls = h < 6 ? 'tod-night' : h < 9 ? 'tod-dawn' : h < 16 ? 'tod-day' : h < 19 ? 'tod-dusk' : 'tod-night';
    document.documentElement.classList.add(cls);
    if (!host) return;
    var LABEL = { en: 'Available', ml: 'ലഭ്യം', ar: 'متاح', ur: 'دستیاب', ta: 'கிடைக்கிறது', fr: 'Disponible', es: 'Disponible' };
    var lang = document.documentElement.getAttribute('lang') || 'en';
    var badge = host.querySelector('.x-tod');
    if (!badge) { badge = el('span', 'x-tod', '<i></i><span class="x-tod-t"></span>'); host.appendChild(badge); }
    badge.querySelector('.x-tod-t').textContent = LABEL[lang] || LABEL.en;
    badge.title = LABEL[lang] || LABEL.en;
    badge.setAttribute('data-x-tod', '1');
  }
  function mesh() {
    if (reduce) return;
    if (document.querySelector('.x-mesh')) return;
    var m = el('div', 'x-mesh'); m.setAttribute('aria-hidden', 'true');
    document.body.appendChild(m);
  }
  function morph() {
    var badge = document.querySelector('.star-badge svg');
    if (!badge) return;
    var rects = badge.querySelectorAll('rect');
    if (!rects.length) return;
    function onScroll() {
      var p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, innerHeight)));
      var a = 45 + p * 45, s = 1 + p * 0.12;
      if (rects[1]) rects[1].setAttribute('transform', 'rotate(' + a.toFixed(1) + ' 32 32) scale(' + s.toFixed(3) + ') translate(' + ((1 - s) * 32 / s).toFixed(2) + ' ' + ((1 - s) * 32 / s).toFixed(2) + ')');
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  function easter() {
    var seq = 'hikami', buf = '';
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      buf = (buf + (e.key || '')).slice(-seq.length);
      if (buf.toLowerCase() !== seq) return;
      buf = '';
      confetti();
      var note = document.getElementById('x-egg');
      if (!note) {
        note = el('div', 'x-egg');
        note.id = 'x-egg';
        note.innerHTML = '<span class="x-egg-star">&#10022;</span>';
        note.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.9);z-index:9400;background:#12306f;color:#faf3e3;padding:22px 30px;border-radius:16px;box-shadow:0 30px 70px rgba(9,24,58,.4);font-size:15px;letter-spacing:.04em;text-align:center;opacity:0;transition:opacity .4s ease,transform .4s ease';
        document.body.appendChild(note);
        requestAnimationFrame(function () { note.style.opacity = '1'; note.style.transform = 'translate(-50%,-50%) scale(1)'; });
        setTimeout(function () { note.style.opacity = '0'; setTimeout(function () { note.remove(); }, 500); }, 3200);
      }
    });
  }


  /* ---------- 21. the card you can scan ---------- */
  function qrCard() {
    var host = document.querySelector('#contact .wrap') || document.getElementById('contact');
    if (!host || document.querySelector('.x-qr')) return;
    var url = (window.SITE_CONFIG && window.SITE_CONFIG.siteUrl) || 'https://ajmalfouzanalhikami.github.io/';
    var card = el('div', 'x-qr');
    card.innerHTML = '<img src="assets/qr.svg" alt="QR code for this site" width="96" height="96">' +
      '<a class="u" href="' + url + '"><b></b></a>';
    card.querySelector('.u b').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    host.appendChild(card);
  }


  /* ---------- 22. latest posts, fetched at build time and shipped as JSON ---------- */
  function feeds() {
    var host = document.querySelector('#writing .wrap') || document.getElementById('writing');
    if (!host || document.querySelector('.x-feed')) return;
    fetch('assets/feeds.json').then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.posts || !d.posts.length) return;
      var ul = el('ul', 'x-feed');
      d.posts.forEach(function (p) {
        var li = el('li');
        var a = el('a');
        a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        var t = el('span'); t.textContent = p.title;
        var tm = el('time'); tm.dateTime = p.published; tm.textContent = p.published;
        a.appendChild(t); a.appendChild(tm); li.appendChild(a); ul.appendChild(li);
      });
      host.appendChild(ul);
    }).catch(function () { /* no feed, no list */ });
  }


  /* ---------- 23. a dissolve of particles where one section hands over to the next ---------- */
  function dissolve() {
    if (reduce) return;
    var cv = null, ctx = null, W = 0, H = 0, dpr = 1, ps = [], raf = 0;
    function ensure() {
      if (cv) return;
      cv = el('canvas', 'x-diss');
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      ctx = cv.getContext('2d');
      size();
    }
    function size() { if (!cv) return; dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    addEventListener('resize', size);
    function burst(y) {
      ensure();
      var n = innerWidth < 700 ? 40 : 90;
      for (var i = 0; i < n; i++) {
        ps.push({ x: Math.random() * W, y: y + (Math.random() - 0.5) * 60, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.1, r: 1 + Math.random() * 2.2, a: 0.55 + Math.random() * 0.4, c: PAL[(Math.random() * PAL.length) | 0] });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function loop() {
      ctx.clearRect(0, 0, W, H);
      for (var i = ps.length - 1; i >= 0; i--) {
        var p = ps[i];
        p.x += p.vx; p.y += p.vy; p.a -= 0.006;
        if (p.a <= 0) { ps.splice(i, 1); continue; }
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (ps.length) raf = requestAnimationFrame(loop); else { raf = 0; ctx.clearRect(0, 0, W, H); }
    }
    var seen = new WeakMap();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var now = e.isIntersecting;
        if (seen.get(e.target) === true && now === false) {
          var r = e.target.getBoundingClientRect();
          burst(Math.min(H - 40, Math.max(40, r.top)));
        }
        seen.set(e.target, now);
      });
    }, { threshold: 0.02 });
    Array.prototype.forEach.call(document.querySelectorAll('main section[id], section[id]'), function (s) { io.observe(s); });
  }


  /* ---------- 24. the control labels I added, in all seven languages ---------- */
  var LBL = {
    en: { sound: 'Sound', menu: 'Menu', pause: 'Pause motion', simple: 'Simple view', install: 'Install app', simpleOn: 'Simple view is on', simpleOff: 'Turn effects back on', jump: 'Jump to a section', turn: 'Turn the ring', prev: 'Previous', next: 'Next', close: 'Close', untreated: 'Untreated', treated: 'Gallery treatment', qr: 'QR code for this site', play: 'Play the first talk', subj: 'Subjects' },
    ml: { sound: 'ശബ്ദം', menu: 'മെനു', pause: 'ചലനം നിർത്തുക', simple: 'ലളിത ദൃശ്യം', install: 'ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക', simpleOn: 'ലളിത ദൃശ്യം ഓൺ ആണ്', simpleOff: 'ഇഫക്ടുകൾ തിരികെ വയ്ക്കുക', jump: 'ഒരു ഭാഗത്തേക്ക് പോകുക', turn: 'വളയം തിരിക്കുക', prev: 'മുമ്പത്തേത്', next: 'അടുത്തത്', close: 'അടയ്ക്കുക', untreated: 'യഥാർത്ഥ ചിത്രം', treated: 'ഗാലറി രൂപം', qr: 'ഈ സൈറ്റിന്റെ QR കോഡ്', play: 'ആദ്യ പ്രഭാഷണം കാണുക', subj: 'വിഷയങ്ങൾ' },
    ar: { sound: 'الصوت', menu: 'القائمة', pause: 'إيقاف الحركة', simple: 'عرض مبسّط', install: 'تثبيت التطبيق', simpleOn: 'العرض المبسّط مفعّل', simpleOff: 'أعد تشغيل التأثيرات', jump: 'انتقل إلى قسم', turn: 'أدر الحلقة', prev: 'السابق', next: 'التالي', close: 'إغلاق', untreated: 'الصورة الأصلية', treated: 'معالجة المعرض', qr: 'رمز QR لهذا الموقع', play: 'شاهد أول محاضرة', subj: 'المواد' },
    ur: { sound: 'آواز', menu: 'مینو', pause: 'حرکت روکیں', simple: 'سادہ منظر', install: 'ایپ انسٹال کریں', simpleOn: 'سادہ منظر فعال ہے', simpleOff: 'اثرات واپس لائیں', jump: 'کسی حصے پر جائیں', turn: 'حلقہ گھمائیں', prev: 'پچھلا', next: 'اگلا', close: 'بند کریں', untreated: 'اصل تصویر', treated: 'گیلری شکل', qr: 'اس سائٹ کا QR کوڈ', play: 'پہلا لیکچر دیکھیں', subj: 'موضوعات' },
    ta: { sound: 'ஒலி', menu: 'பட்டி', pause: 'இயக்கத்தை நிறுத்து', simple: 'எளிய காட்சி', install: 'செயலியை நிறுவு', simpleOn: 'எளிய காட்சி இயக்கத்தில்', simpleOff: 'விளைவுகளை மீண்டும் இயக்கு', jump: 'ஒரு பகுதிக்கு செல்', turn: 'வளையத்தை சுழற்று', prev: 'முந்தைய', next: 'அடுத்த', close: 'மூடு', untreated: 'அசல் படம்', treated: 'காட்சி வடிவம்', qr: 'இந்த தளத்தின் QR குறியீடு', play: 'முதல் உரையைப் பார்', subj: 'பாடங்கள்' },
    fr: { sound: 'Son', menu: 'Menu', pause: 'Mettre en pause', simple: 'Vue simple', install: 'Installer l\u2019app', simpleOn: 'Vue simple activée', simpleOff: 'Réactiver les effets', jump: 'Aller à une section', turn: 'Tourner l\u2019anneau', prev: 'Précédent', next: 'Suivant', close: 'Fermer', untreated: 'Photo d\u2019origine', treated: 'Traitement galerie', qr: 'Code QR de ce site', play: 'Voir la première intervention', subj: 'Sujets' },
    es: { sound: 'Sonido', menu: 'Menú', pause: 'Pausar movimiento', simple: 'Vista simple', install: 'Instalar la app', simpleOn: 'Vista simple activada', simpleOff: 'Reactivar los efectos', jump: 'Ir a una sección', turn: 'Girar el anillo', prev: 'Anterior', next: 'Siguiente', close: 'Cerrar', untreated: 'Foto original', treated: 'Tratamiento de galería', qr: 'Código QR de este sitio', play: 'Ver la primera charla', subj: 'Materias' }
  };
  function labelFor(k) {
    var l = document.documentElement.getAttribute('lang') || 'en';
    return (LBL[l] && LBL[l][k]) || LBL.en[k];
  }
  function relabel() {
    try { navTools(); } catch (e) {}
    var q = function (s) { return document.querySelector(s); };
    var cmd = q('.x-cmdbtn'); if (cmd) cmd.innerHTML = '&#8984;K &nbsp;' + labelFor('menu');
    var turn = q('.x-cylbtn'); if (turn) turn.innerHTML = labelFor('turn') + ' &#8594;';
    var nav = document.querySelectorAll('.x-railnav button');
    if (nav[0]) nav[0].setAttribute('aria-label', labelFor('prev'));
    if (nav[1]) nav[1].setAttribute('aria-label', labelFor('next'));
    var cl = q('.x-sheet .close'); if (cl) cl.setAttribute('aria-label', labelFor('close'));
    var tags = document.querySelectorAll('.x-ba .tag');
    if (tags[0]) tags[0].textContent = labelFor('untreated');
    if (tags[1]) tags[1].textContent = labelFor('treated');
    var qr = q('.x-qr img'); if (qr) qr.alt = labelFor('qr');
    var reel = q('.x-reel .fr'); if (reel) reel.setAttribute('aria-label', labelFor('play'));
    var orb = q('.x-bento .orbit'); if (orb) orb.setAttribute('aria-label', labelFor('subj'));
    var pm = q('.pause-motion:not(.simple-toggle):not(.install-app) .pm-txt'); if (pm) pm.textContent = labelFor('pause');
    var st = q('.simple-toggle .pm-txt'); if (st) st.textContent = labelFor('simple');
    var ia = q('.install-app .pm-txt'); if (ia) ia.textContent = labelFor('install');
    var nt = document.querySelectorAll('.x-navtools button');
    if (nt[0]) nt[0].textContent = labelFor('simple');
    if (nt[1]) nt[1].textContent = labelFor('pause');
    var l2 = document.documentElement.getAttribute('lang') || 'en';
    if (document.body) { var bb = document.body; bb.className = bb.className.replace(/\blang-[a-z]{2}\b/g, '').trim(); bb.classList.add('lang-' + l2); }
    var tod = q('.x-tod'); if (tod) { var t = tod.querySelector('.x-tod-t'); if (t) { var l = document.documentElement.getAttribute('lang') || 'en'; var A = { en: 'Available', ml: 'ലഭ്യം', ar: 'متاح', ur: 'دستیاب', ta: 'கிடைக்கிறது', fr: 'Disponible', es: 'Disponible' }; t.textContent = A[l] || A.en; } }
  }

  window.__relabel = relabel;

  /* ---------- 25. reading progress ---------- */
  function progress() {
    var bar = el('div', 'x-progress');
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var supported = CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
    if (supported) return;
    function onScroll() {
      var h = document.documentElement.scrollHeight - innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  }

  function anchor() {
    /* after the skip link, so the skip link stays the first thing a keyboard meets */
    var sk = document.querySelector('.skip, a[href^="#main"], a[href^="#content"]');
    return sk && sk.parentNode === document.body ? sk.nextSibling : document.body.firstChild;
  }

  /* ---------- 26. nothing stays invisible ----------
     The reveal observer is good when it fires, but a phone that scrolls fast,
     or a browser that throttles the observer, can leave whole sections at
     opacity 0. This walks the page on scroll and hands every element that has
     reached the viewport its visible state, whatever the observer did. */
  function revealSafety() {
    var rvs = Array.prototype.slice.call(document.querySelectorAll('.rv, .pop-item'));
    if (!rvs.length) return;
    var queued = false;
    function check() {
      queued = false;
      var h = innerHeight;
      for (var i = rvs.length - 1; i >= 0; i--) {
        var el = rvs[i];
        if (el.classList.contains('in')) { rvs.splice(i, 1); continue; }
        var r = el.getBoundingClientRect();
        if (r.top < h * 0.94 && r.bottom > -40) { el.classList.add('in'); rvs.splice(i, 1); }
      }
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(check); } }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    addEventListener('orientationchange', onScroll);
    check();
    /* and one sweep after the first paint, in case nothing scrolled yet */
    setTimeout(check, 400);
    setTimeout(check, 1600);
  }


  /* ---------- 27. the two switches live in the menu on a phone ---------- */
  function navTools() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var old = nav.querySelector('.x-navtools');
    if (old) old.remove();
    var box = el('div', 'x-navtools');
    function closeMenu() {
      nav.classList.remove('open');
      document.documentElement.classList.remove('nav-open');
      var mb = document.getElementById('menu');
      if (mb) mb.setAttribute('aria-expanded', 'false');
    }
    function row(key, toggle, act) {
      var b = el('button'); b.type = 'button';
      if (toggle) b.setAttribute('data-toggle', '');
      b.setAttribute('aria-pressed', toggle ? 'false' : 'false');
      b.textContent = labelFor(key) || key;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var state = act();
        if (state === 'close') { closeMenu(); return; }
        if (toggle && typeof state === 'boolean') b.setAttribute('aria-pressed', state ? 'true' : 'false');
      });
      box.appendChild(b);
      return b;
    }
    row('jump', false, function () {
      var c = document.querySelector('.x-cmdbtn');
      if (c) c.click(); else { var k = document.querySelector('.x-cmdk'); if (k) k.classList.add('on'); }
      return 'close';
    });
    var simpleRow = row('simple', true, function () {
      var t = document.querySelector('.simple-toggle');
      if (t) t.click();
      else {
        var v = !document.documentElement.classList.contains('simple');
        document.documentElement.classList.toggle('simple', v);
        try { localStorage.setItem('simple', v ? '1' : '0'); } catch (e) {}
        window.dispatchEvent(new Event('motionpref'));
      }
      return document.documentElement.classList.contains('simple');
    });
    simpleRow.setAttribute('aria-pressed', document.documentElement.classList.contains('simple') ? 'true' : 'false');
    var pauseRow = row('pause', true, function () {
      var pb = document.querySelector('.pause-motion:not(.simple-toggle):not(.install-app)');
      if (pb) pb.click();
      else {
        var v = !document.documentElement.classList.contains('motion-paused');
        document.documentElement.classList.toggle('motion-paused', v);
        if (window.__lenis) { v ? window.__lenis.stop() : window.__lenis.start(); }
        window.dispatchEvent(new Event('motionpref'));
      }
      return document.documentElement.classList.contains('motion-paused');
    });
    pauseRow.setAttribute('aria-pressed', document.documentElement.classList.contains('motion-paused') ? 'true' : 'false');
    var soundRow = row('sound', true, function () {
      var sb = document.querySelector('.x-snd');
      if (sb) sb.click();
      return sb ? sb.getAttribute('aria-pressed') === 'true' : false;
    });
    var sb0 = document.querySelector('.x-snd');
    soundRow.setAttribute('aria-pressed', sb0 && sb0.getAttribute('aria-pressed') === 'true' ? 'true' : 'false');
    nav.appendChild(box);
  }


  /* ---------- 28. simple view announces itself ---------- */
  function simpleNotice() {
    if (!window.__simpleWatch) {
      window.__simpleWatch = true;
      new MutationObserver(function () { simpleNotice(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    if (!document.documentElement.classList.contains('simple')) { var old = document.querySelector('.x-simplebar'); if (old) old.remove(); return; }
    if (document.querySelector('.x-simplebar')) return;
    var bar = el('div', 'x-simplebar');
    var txt = el('span'); txt.textContent = labelFor('simpleOn');
    var btn = el('button'); btn.type = 'button'; btn.textContent = labelFor('simpleOff');
    btn.addEventListener('click', function () {
      var t = document.querySelector('.simple-toggle');
      if (t) t.click(); else { document.documentElement.classList.remove('simple'); try { localStorage.setItem('simple', '0'); } catch (e) {} }
      bar.remove();
    });
    bar.appendChild(txt); bar.appendChild(btn);
    document.body.appendChild(bar);
  }

  function boot() {
    /* the persistent controls sit first in the tab order, not after the whole page */
    setTimeout(function () {
      ['pause-motion', 'install-app'].forEach(function (c) {
        var n = document.querySelector('.' + c);
        if (n && n.parentNode === document.body) document.body.insertBefore(n, anchor());
      });
    }, 300);
    var steps = [
      [on('commandMenu'), commandMenu],
      [on('radialMenu'), radialMenu],
      [on('nameRing'), ring],
      [on('fillHead'), fillHead],
      [on('extrude'), extrude],
      [on('glass'), glass],
      [on('cursorTrail'), trail],
      [on('stickers'), stickers],
      [on('particleWave'), wave],
      [on('beforeAfter'), beforeAfter],
      [on('sound'), sound],
      [on('haptics'), haptics],
      [on('editPanel'), editPanel],
      [on('galleryCylinder'), cylinder],
      [on('projects'), projects],
      [on('ripple'), ripple],
      [on('bento'), bento],
      [on('reel'), reel],
      [on('timeOfDay'), timeOfDay],
      [on('mesh'), mesh],
      [on('morph'), morph],
      [on('easter'), easter],
      [on('qr'), qrCard],
      [on('feeds'), feeds],
      [on('dissolve'), dissolve],
      [true, relabel],
      [on('progress'), progress],
      [on('reveals'), revealSafety],
      [true, navTools],
      [true, simpleNotice]
    ];
    steps.forEach(function (s) { if (!s[0]) return; try { s[1](); } catch (e) { /* a missing slot never breaks the page */ } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();

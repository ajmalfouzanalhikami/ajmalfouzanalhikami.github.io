/* Motion layer: the journey road, staged arrivals, odometers, drawn infographics.
   Transform and opacity only. Everything degrades to static under reduced motion. */
(function () {
  'use strict';
  window.__motion = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. the journey road: a fixed rail of stops down the left edge ---------- */
  function buildSpine() {
    var stops = $$('#top, main section[id], section[id]');
    stops = stops.filter(function (s, i, a) { return a.indexOf(s) === i; });
    if (stops.length < 3) return;
    var rail = document.createElement('div');
    rail.className = 'spine';
    rail.setAttribute('aria-hidden', 'true');
    rail.innerHTML = '<span class="spine-fill"></span><span class="spine-head"></span><span class="spine-dots"></span>';
    document.body.appendChild(rail);
    var dots = $('.spine-dots', rail);
    stops.forEach(function (sec, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'spine-dot';
      b.style.top = (i / (stops.length - 1)) * 100 + '%';
      b.dataset.i = i;
      var h = $('h1, h2', sec);
      b.setAttribute('aria-label', h ? h.textContent.trim() : 'Section ' + (i + 1));
      b.addEventListener('click', function () {
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
      dots.appendChild(b);
    });
    var fill = $('.spine-fill', rail), head = $('.spine-head', rail);
    var dotEls = $$('.spine-dot', rail);
    var ticking = false;
    function paint() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      head.style.transform = 'translateY(' + (p * 100).toFixed(2) + '%)';
      var mid = window.scrollY + window.innerHeight * 0.42;
      var active = 0;
      stops.forEach(function (s, i) { if (s.offsetTop <= mid) active = i; });
      dotEls.forEach(function (d, i) { d.classList.toggle('on', i <= active); d.classList.toggle('now', i === active); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }

  /* ---------- 2. staged arrivals: each child lands after the one before ---------- */
  var VARIANTS = ['rise', 'left', 'right', 'unfold', 'zoom'];
  function choreograph() {
    $$('main section, section').forEach(function (sec) {
      var items = $$('.rv', sec);
      items.forEach(function (el, i) {
        if (!el.dataset.anim) el.dataset.anim = VARIANTS[i % VARIANTS.length];
        el.style.setProperty('--d', (i * 0.075).toFixed(3) + 's');
      });
      /* groups pop one by one rather than all at once */
      $$('.cards, .chans, .duo, .gallery, .rows, .tiles, .feed, .acc', sec).forEach(function (g) {
        $$(':scope > *', g).forEach(function (c, i) {
          c.style.setProperty('--gd', (0.09 * i).toFixed(3) + 's');
          c.classList.add('pop-item');
        });
      });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    $$('.rv, .pop-item').forEach(function (el) { io.observe(el); });
  }

  /* ---------- 3. odometers: the digits roll, they do not just fade in ---------- */
  function odometer(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var digits = String(target).split('');
    el.innerHTML = '';
    el.classList.add('odo');
    var cols = digits.map(function (d) {
      var col = document.createElement('span');
      col.className = 'odo-col';
      col.style.cssText = 'display:inline-block;height:1em;overflow:hidden;vertical-align:bottom';
      var strip = document.createElement('span');
      strip.className = 'odo-strip';
      strip.style.cssText = 'display:block;transition:transform 1.7s cubic-bezier(.16,1,.3,1)';
      for (var c2 = 0; c2 < 3; c2++) {
        for (var i = 0; i <= 9; i++) {
          var n = document.createElement('span');
          n.textContent = String(i);
          n.style.cssText = 'display:block;height:1em;line-height:1';
          strip.appendChild(n);
        }
      }
      col.appendChild(strip);
      el.appendChild(col);
      return { strip: strip, d: +d };
    });
    if (suffix) {
      var s = document.createElement('span');
      s.className = 'odo-suf';
      s.textContent = suffix;
      el.appendChild(s);
    }
    el.removeAttribute('data-count');
    el.setAttribute('data-final', target + suffix);
    return function run() {
      if (reduce) { el.textContent = target + suffix; return; }
      cols.forEach(function (c, i) {
        var y = 20 + c.d;
        c.strip.style.transitionDelay = (i * 0.09) + 's';
        var t = -(y / 30) * 100;
        requestAnimationFrame(function () { c.strip.style.transform = 'translateY(' + t.toFixed(3) + '%)'; });
      });
    };
  }
  function counters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    var runners = els.map(function (el) { return { el: el, run: odometer(el) }; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var r = runners.filter(function (x) { return x.el === e.target; })[0];
        if (r) r.run();
        io.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    runners.forEach(function (r) { io.observe(r.el); });
  }

  /* ---------- 4. drawn route: Kerala to Madinah, the trail drawing itself ---------- */
  function route() {
    var host = $('[data-route]');
    if (!host) return;
    host.innerHTML =
      '<svg class="route-svg" viewBox="0 0 640 260" role="img" aria-labelledby="route-t">' +
      '<title id="route-t">Kerala to Madinah</title>' +
      '<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#0f8b86"/><stop offset=".55" stop-color="#2f6fb5"/><stop offset="1" stop-color="#b4462a"/></linearGradient></defs>' +
      '<path class="route-ghost" d="M70 205 C 190 205, 220 60, 350 60 S 520 120, 570 62" fill="none"/>' +
      '<path class="route-line" d="M70 205 C 190 205, 220 60, 350 60 S 520 120, 570 62" fill="none"/>' +
      '<g class="route-stop s1"><circle cx="70" cy="205" r="7"/><circle class="ring" cx="70" cy="205" r="7"/></g>' +
      '<g class="route-stop s2"><circle cx="570" cy="62" r="7"/><circle class="ring" cx="570" cy="62" r="7"/></g>' +
      '<g class="route-mark"><circle cx="0" cy="0" r="5"/></g>' +
      '<text class="route-lab" x="70" y="236" text-anchor="middle"><tspan data-k="mq-9"><tspan class="en">Kerala</tspan><tspan class="ml">കേരളം</tspan></tspan></text>' +
      '<text class="route-lab" x="570" y="38" text-anchor="middle"><tspan data-k="mq-8"><tspan class="en">Madinah</tspan><tspan class="ml">മദീന</tspan></tspan></text>' +
      '</svg>';
    var line = $('.route-line', host), mark = $('.route-mark', host);
    var len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = reduce ? 0 : len;
    var p = 0, raf = null;
    function setP(v) {
      p = Math.min(1, Math.max(0, v));
      if (!reduce) line.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      var pt = line.getPointAtLength(len * p);
      mark.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
      host.classList.toggle('done', p > 0.98);
    }
    setP(reduce ? 1 : 0);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { host.classList.add('drawing'); start(); }
      });
    }, { threshold: 0.35 });
    io.observe(host);
    function start() {
      if (reduce) { setP(1); return; }
      var t0 = null, dur = 2600;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        setP(1 - Math.pow(1 - k, 3));
        if (k < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    /* on scroll, the trail keeps pace with the section passing */
    if (!reduce) {
      window.addEventListener('scroll', function () {
        var r = host.getBoundingClientRect();
        var vh = window.innerHeight;
        if (r.top > vh || r.bottom < 0) return;
        var q = (vh - r.top) / (vh + r.height);
        if (q > p) setP(q);
      }, { passive: true });
    }
  }

  /* ---------- 5. the 103 classes, drawn as a bar field ---------- */
  function chart() {
    var host = $('[data-chart]');
    if (!host) return;
    var n = 103, bars = '';
    for (var i = 0; i < n; i++) {
      var h = 24 + Math.round(46 * Math.abs(Math.sin(i * 0.7)) + 10 * Math.sin(i * 0.21));
      bars += '<i style="--h:' + h + '%;--i:' + i + '"></i>';
    }
    host.innerHTML = '<div class="chart-bars">' + bars + '</div>' +
      '<p class="chart-cap"><span class="en" data-k="x-17">Seerah classes taught</span><span class="ml">സീറ ക്ലാസുകൾ</span></p>';
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { host.classList.add('in'); io.unobserve(host); } });
    }, { threshold: 0.3 });
    io.observe(host);
  }

  /* ---------- 6. pop-ups: small cards that fly in, and a floating name card ---------- */
  function pops() {
    var figs = $$('.fig, .portrait, .aside-card');
    figs.forEach(function (f) { f.classList.add('pop-card'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    figs.forEach(function (f) { io.observe(f); });
  }


  /* ---------- 7. skills orbit: his subjects, on a draggable 3D ring ---------- */
  function orbit() {
    var host = $('[data-orbit]');
    if (!host) return;
    var src = $$('.marquee .track > span').slice(0, 9);
    if (!src.length) return;
    var inner = document.createElement('div');
    inner.className = 'orbit-inner';
    host.appendChild(inner);
    var items = src.map(function (s) {
      var el = document.createElement('span');
      el.className = 'orbit-label';
      el.innerHTML = s.innerHTML;
      if (s.getAttribute('data-k')) el.setAttribute('data-k', s.getAttribute('data-k'));
      inner.appendChild(el);
      return el;
    });
    var R = Math.min(270, Math.max(150, host.clientWidth * 0.34)), rot = 0, vel = 0.0016, drag = false, lastX = 0, t0 = performance.now();
    function place() {
      var n = items.length;
      items.forEach(function (el, i) {
        var a = rot + (i / n) * Math.PI * 2;
        var x = Math.sin(a) * R;
        var z = Math.cos(a) * R;
        var y = Math.sin(a * 2) * 38;
        var s = (z + R) / (2 * R);
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) scale(' + (0.58 + s * 0.5).toFixed(3) + ')';
        el.style.opacity = (0.35 + s * 0.65).toFixed(3);
        el.style.zIndex = String(Math.round(z));
      });
    }
    function loop(now) {
      if (!reduce) { rot += drag ? 0 : vel; place(); requestAnimationFrame(loop); }
    }
    host.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; host.setPointerCapture(e.pointerId); });
    host.addEventListener('pointermove', function (e) {
      if (!drag) return;
      rot += (e.clientX - lastX) * 0.008;
      lastX = e.clientX;
      place();
    });
    host.addEventListener('pointerup', function () { drag = false; });
    host.addEventListener('pointercancel', function () { drag = false; });
    place();
    if (!reduce) requestAnimationFrame(loop);
  }


  /* ---------- 8. pause motion: one control, keyboard reachable ---------- */
  function pauseButton() {
    if (document.querySelector('.pause-motion')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pause-motion';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="pm-on" aria-hidden="true">&#10073;&#10073;</span><span class="pm-off" aria-hidden="true">&#9654;</span><span class="pm-txt">Pause motion</span>';
    document.body.appendChild(b);
    var stopped = false;
    b.addEventListener('click', function () {
      stopped = !stopped;
      document.documentElement.classList.toggle('motion-paused', stopped);
      b.setAttribute('aria-pressed', stopped ? 'true' : 'false');
      var t = b.querySelector('.pm-txt');
      if (t) t.textContent = stopped ? (t.getAttribute('data-off') || 'Resume motion') : (t.getAttribute('data-on') || 'Pause motion');
      if (window.__lenis) stopped ? window.__lenis.stop() : window.__lenis.start();
      window.dispatchEvent(new Event('motionpref'));
    });
    var lab = b.querySelector('.pm-txt');
    lab.setAttribute('data-on', 'Pause motion');
    lab.setAttribute('data-off', 'Resume motion');
  }


  /* ---------- 9. about: the prose lights up word by word as it is read ---------- */
  function wordLight() {
    if (!on('reveals') || reduce) return;
    /* unwrap first, so a language switch cannot nest the spans */
    $$('#about .w').forEach(function (w) {
      var parent = w.parentNode;
      parent.replaceChild(document.createTextNode(w.textContent), w);
      parent.normalize();
    });
    var ps = $$('#about .prose p');
    ps.forEach(function (p) {
      if (p.dataset.lit && $$('.w', p).length) return;
      var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
      nodes.forEach(function (tn) {
        var parts = tn.nodeValue.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span');
          s.className = 'w';
          s.textContent = part;
          frag.appendChild(s);
        });
        tn.parentNode.replaceChild(frag, tn);
      });
      p.dataset.lit = '1';
    });
    var words = $$('#about .prose .w');
    if (!words.length) return;
    var ticking = false;
    function paint() {
      ticking = false;
      var host = $('#about');
      var r = host.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = r.height + vh * 0.6;
      var p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (total * 0.75)));
      var upto = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('lit', i < upto); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    document.addEventListener('langchange', function () { setTimeout(function () { $$('#about .prose p').forEach(function (p) { delete p.dataset.lit; }); wordLight(); paint(); }, 30); });
    paint();
  }


  /* ---------- 10. Madinah local time ---------- */
  function localTime() {
    var host = $('[data-localtime]');
    if (!host) return;
    var el = $('.lt-time', host);
    function tick() {
      try {
        el.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
      } catch (e) { el.textContent = ''; }
    }
    tick();
    setInterval(tick, 20000);
  }


  /* ---------- 11. recruiter mode: one click to a plain, fast page ---------- */
  function simpleMode() {
    if (!on('recruiterMode')) return;
    var saved = null;
    try { saved = localStorage.getItem('simple'); } catch (e) {}
    var simple = saved === '1' || /[?&]simple=1/.test(location.search);
    function apply(v) {
      document.documentElement.classList.toggle('simple', v);
      var b = document.querySelector('.simple-toggle');
      if (b) b.setAttribute('aria-pressed', v ? 'true' : 'false');
    }
    apply(simple);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'simple-toggle pause-motion';
    b.style.insetInlineEnd = 'auto';
    b.style.insetInlineStart = '16px';
    b.setAttribute('aria-pressed', simple ? 'true' : 'false');
    b.innerHTML = '<span class="pm-txt">Simple view</span>';
    document.body.appendChild(b);
    b.addEventListener('click', function () {
      simple = !simple;
      try { localStorage.setItem('simple', simple ? '1' : '0'); } catch (e) {}
      apply(simple);
      if (simple && window.__lenis) window.__lenis.start();
    });
  }

  var F = (window.SITE_CONFIG && window.SITE_CONFIG.features) || {};
  function on(k) { return F[k] !== false; }
  function smooth() {
    if (!on('smoothScroll') || reduce || !window.Lenis) return;
    var lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.6 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    window.__lenis = lenis;
  }
  function boot() {
    smooth();
    if (!on('reveals') || !on('popCards')) document.documentElement.classList.add('no-reveals');
    if (on('spine')) buildSpine();
    if (on('reveals')) choreograph();
    if (on('odometers')) counters();
    if (on('routeMap')) route();
    if (on('classChart')) chart();
    if (on('popCards')) pops();
    if (on('skillsOrbit')) orbit();
    pauseButton();
    wordLight();
    localTime();
    simpleMode();
    if (window.applyLang) window.applyLang(document.documentElement.getAttribute('lang') || 'en');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

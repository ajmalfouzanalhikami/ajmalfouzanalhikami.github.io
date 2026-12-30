/* Ajmal Fouzan Alhikami — interactions */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- language ---------- */
  var LANGS = ['en','ml','ar','ur','ta','fr','es'];
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  function setLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'en';
    d.body.classList.toggle('lang-en', l !== 'ml');
    d.body.classList.toggle('lang-ml', l === 'ml');
    d.body.classList.toggle('rtl', l === 'ar' || l === 'ur');
    if (window.applyLang) window.applyLang(l);
    var sel = $('#lang');
    if (sel && sel.value !== l) sel.value = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  /* Each language is its own page at its own URL, so the switcher navigates
     instead of swapping text. That lets every page load only the font faces
     its own script needs. The choice is remembered, and a visitor who lands
     on the root page gets the language they picked last time. */
  function urlFor(l) { return l === 'en' ? '/' : '/' + l + '/'; }
  var PAGE_LANG = (d.documentElement.getAttribute('lang') || 'en').toLowerCase();
  if (LANGS.indexOf(PAGE_LANG) < 0) PAGE_LANG = 'en';
  var here = location.pathname.replace(/\/$/, '/');
  var atRoot = here === '/' || here === '/index.html';
  if (atRoot && saved && LANGS.indexOf(saved) >= 0 && saved !== PAGE_LANG) {
    location.replace(urlFor(saved) + location.hash);
    return;
  }
  setLang(PAGE_LANG);
  var sel = $('#lang');
  if (sel) sel.addEventListener('change', function () {
    var l = sel.value;
    if (LANGS.indexOf(l) < 0) l = 'en';
    try { localStorage.setItem('lang', l); } catch (e) {}
    if (l === PAGE_LANG) return;
    location.href = urlFor(l) + location.hash;
  });

  /* ---------- intro curtain ---------- */
  function openCurtain() {
    var c = $('#curtain');
    if (c) { c.classList.add('done'); setTimeout(function () { c.remove(); }, 800); }
    d.body.classList.remove('locked');
    d.body.classList.add('ready');
  }
  if (reduce) { var cc = $('#curtain'); if (cc) cc.remove(); d.body.classList.add('ready'); }
  else { setTimeout(openCurtain, 1500); }

  /* ---------- progress bar + header + back to top ---------- */
  var bar = $('#bar'), head = $('.site-head'), top = $('#totop');
  function onScroll() {
    var h = d.documentElement, sc = h.scrollTop || d.body.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (sc / max) * 100 : 0) + '%';
    if (head) head.classList.toggle('stuck', sc > 12);
    if (top) top.classList.toggle('show', sc > h.clientHeight * 0.8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- pointer glow ---------- */
  if (window.matchMedia('(pointer:fine)').matches) {
    d.body.classList.add('has-pointer');
    window.addEventListener('pointermove', function (e) {
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  /* ---------- reveals ---------- */
  var rvs = $$('.rv, .rv-l');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- stagger children inside revealed blocks ---------- */
  $$('.cards, .chans, .duo, .gallery').forEach(function (g) {
    $$(':scope > *', g).forEach(function (child, i) {
      if (!child.style.getPropertyValue('--d')) child.style.setProperty('--d', (i * 0.07) + 's');
    });
  });

  /* ---------- counters ---------- */
  var counters = $$('[data-count]');
  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = target + suffix; return; }
    var t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  } else { counters.forEach(runCount); }

  /* ---------- hero parallax ---------- */
  var art = $('.hero-art');
  if (art && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) art.style.transform = 'translateY(' + (y * 0.07) + 'px)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- active nav ---------- */
  var links = $$('.nav a');
  var secs = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var act = links.filter(function (a) { return a.getAttribute('href') === '#' + en.target.id; })[0];
          if (act) act.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { nio.observe(s); });
  }

  /* ---------- mobile menu ---------- */
  var mb = $('#menu'), nav = $('.nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      document.documentElement.classList.toggle('nav-open', open);
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); document.documentElement.classList.remove('nav-open'); mb.setAttribute('aria-expanded', 'false'); }); });
    new MutationObserver(function () {
      var open = nav.classList.contains('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('nav-open', open);
    }).observe(nav, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- filters ---------- */
  $$('.tabs').forEach(function (tabs) {
    var group = tabs.parentNode;
    var items = $$('.feed li', group);
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', tabs).forEach(function (c) { c.setAttribute('aria-selected', c === b ? 'true' : 'false'); });
      var f = b.getAttribute('data-filter');
      items.forEach(function (li) {
        var show = f === 'all' || li.getAttribute('data-cat') === f;
        li.classList.toggle('hide', !show);
      });
    });
  });

  /* ---------- gallery lightbox ---------- */
  var figs = $$('.gallery figure');
  var lb = $('#lightbox');
  if (figs.length && lb) {
    var lbImg = $('img', lb), lbCap = $('figcaption', lb), idx = 0;
    function show(i) {
      idx = (i + figs.length) % figs.length;
      var img = $('img', figs[idx]);
      lbImg.src = img.getAttribute('data-full') || img.src;
      lbImg.alt = img.alt;
      var capEl = $('figcaption', figs[idx]);
      var en = capEl.querySelector('.en');
      lbCap.textContent = (en ? en.textContent : capEl.textContent).trim();
    }
    figs.forEach(function (f, i) {
      f.setAttribute('tabindex', '0');
      f.addEventListener('click', function () { show(i); lb.classList.add('open'); d.body.classList.add('locked'); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); lb.classList.add('open'); d.body.classList.add('locked'); } });
    });
    function close() { lb.classList.remove('open'); d.body.classList.remove('locked'); }
    $('.x', lb).addEventListener('click', close);
    $('.prev', lb).addEventListener('click', function () { show(idx - 1); });
    $('.next', lb).addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

})();

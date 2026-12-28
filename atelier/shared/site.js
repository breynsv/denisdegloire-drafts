(function () {
  'use strict';
  /* Teksten die de scripts zelf tonen, in drie talen. De taal volgt <html lang>. NL is de sleutel. */
  var LANG = (document.documentElement.lang || 'nl').slice(0, 2);
  var DICT = {
    'Nu open': ['Ouvert maintenant', 'Open now'],
    'Nu gesloten': ['Fermé maintenant', 'Closed now'],
    'tot 18 uur': ['jusqu’à 18 h', 'until 6 pm'],
    'opent vandaag om 14 uur': ['ouvre aujourd’hui à 14 h', 'opens today at 2 pm'],
    'volgende opening zondag 14 uur': ['prochaine ouverture dimanche à 14 h', 'next opening Sunday at 2 pm'],
    'volgende opening zaterdag 14 uur': ['prochaine ouverture samedi à 14 h', 'next opening Saturday at 2 pm'],
    'Pauzeer': ['Pause', 'Pause'],
    'Speel af': ['Lecture', 'Play'],
    'Pauzeer de wisselende werken': ['Mettre en pause les œuvres qui défilent', 'Pause the rotating works'],
    'Speel de wisselende werken af': ['Faire défiler les œuvres', 'Play the rotating works'],
    'Geluid aan': ['Activer le son', 'Sound on'],
    'Geluid uit': ['Couper le son', 'Sound off'],
    'Sluiten': ['Fermer', 'Close'],
    'Vorige': ['Précédent', 'Previous'],
    'Volgende': ['Suivant', 'Next'],
    'Bij mensen thuis': ['Chez les collectionneurs', 'In people’s homes'],
    'Afbeelding': ['Image', 'Image'],
    ' — groot bekijken': [' — agrandir', ' — view large'],
    'Werk in het groot': ['Œuvre en grand', 'Work in large view']
  };
  /* Taalwissel: blijf bij de sectie die in beeld is (ids zijn in alle talen gelijk) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.lang'); if (!a) return;
    var secs = document.querySelectorAll('main section[id], section[id]'), cur = '';
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= window.innerHeight * 0.35) cur = secs[i].id; }
    if (cur && cur !== 'top') { e.preventDefault(); window.location.href = a.getAttribute('href').split('#')[0] + '#' + cur; }
  });
  window.ddgT = function (nl) { var r = DICT[nl], t = r && LANG === 'fr' ? r[0] : r && LANG === 'en' ? r[1] : nl; return t.replace(/(\d) (uur|h|pm|am)\b/g, '$1\u00a0$2'); };
})();
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Open of dicht, op Brusselse tijd */
  function status() {
    var els = document.querySelectorAll('[data-status]');
    if (!els.length) return;
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    } catch (e) { return; }
    var day = parts.weekday; // Mon..Sun
    var mins = (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10);
    var weekend = day === 'Sat' || day === 'Sun';
    var open = weekend && mins >= 840 && mins < 1080;
    var text, sub;
    if (open) { text = ddgT('Nu open'); sub = ddgT('tot 18 uur'); }
    else if (weekend && mins < 840) { text = ddgT('Nu gesloten'); sub = ddgT('opent vandaag om 14 uur'); }
    else if (day === 'Sat') { text = ddgT('Nu gesloten'); sub = ddgT('volgende opening zondag 14 uur'); }
    else { text = ddgT('Nu gesloten'); sub = ddgT('volgende opening zaterdag 14 uur'); }
    els.forEach(function (el) {
      el.setAttribute('data-open', open ? 'yes' : 'no');
      var t = el.querySelector('[data-status-text]'); if (t) t.textContent = text;
      var s = el.querySelector('[data-status-sub]'); if (s) s.textContent = sub;
    });
  }

  /* Carrousel met scroll-snap */
  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.car-track');
    var prev = c.querySelector('[data-prev]');
    var next = c.querySelector('[data-next]');
    var count = c.querySelector('[data-count]');
    var items = track.children;
    function step() { return Math.max(track.clientWidth * 0.8, 200); }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
      if (count) {
        var left = track.getBoundingClientRect().left, idx = 0;
        for (var i = 0; i < items.length; i++) {
          if (items[i].getBoundingClientRect().right > left + 40) { idx = i; break; }
        }
        count.textContent = (idx + 1) + ' / ' + items.length;
      }
    }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* Hero met wisselende werken */
  var hero = document.querySelector('[data-hero-slides]');
  if (hero) {
    var slides = hero.querySelectorAll('.slide');
    var btn = hero.querySelector('[data-pause]');
    var cap = hero.querySelector('[data-caption]');
    var num = hero.querySelector('[data-slide-num]');
    var i = 0, timer = null, playing = !reduce;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      if (cap) cap.textContent = slides[i].getAttribute('data-title') || '';
      if (num) num.textContent = (i + 1) + ' / ' + slides.length;
    }
    function play() { stop(); timer = window.setInterval(function () { show(i + 1); }, 6000); }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function label() {
      if (!btn) return;
      btn.setAttribute('aria-pressed', playing ? 'false' : 'true');
      btn.setAttribute('aria-label', playing ? ddgT('Pauzeer de wisselende werken') : ddgT('Speel de wisselende werken af'));
      btn.querySelector('span').textContent = playing ? ddgT('Pauzeer') : ddgT('Speel af');
      btn.setAttribute('data-state', playing ? 'playing' : 'paused');
    }
    if (btn) btn.addEventListener('click', function () { playing = !playing; playing ? play() : stop(); label(); });
    var pv = hero.querySelector('[data-hprev]'), nx = hero.querySelector('[data-hnext]');
    if (pv) pv.addEventListener('click', function () { show(i - 1); if (playing) play(); });
    if (nx) nx.addEventListener('click', function () { show(i + 1); if (playing) play(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (playing) play(); });
    show(0); label(); if (playing) play();
  }

  /* Route-knop op gsm: pas na de hero */
  var fab = document.querySelector('.fab');
  var heroEl = document.querySelector('.hero');
  if (fab && heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { fab.classList.toggle('on', !e[0].isIntersecting); }, { threshold: 0.05 }).observe(heroEl);
  }

  /* Kaart pas laden na een klik */
  var mapBtn = document.querySelector('[data-map-load]');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var box = document.querySelector('[data-map]');
    var f = document.createElement('iframe');
    f.src = 'https://www.google.com/maps?q=Stormestraat+120,+8790+Waregem&output=embed&hl=' + ({fr: 'fr', en: 'en'}[(document.documentElement.lang || 'nl').slice(0, 2)] || 'nl');
    f.title = 'Kaart: Stormestraat 120, Waregem'; f.loading = 'lazy'; f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    box.innerHTML = ''; box.appendChild(f);
  });

  /* Navigatie: naam pas na de hero, menu sluit bij een klik */
  var nav = document.getElementById('nav');
  if (nav && heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { nav.classList.toggle('past', !e[0].isIntersecting); }, { threshold: 0.6 }).observe(heroEl);
  }
  var menu = document.querySelector('.nav-menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('.nav-drop a')) menu.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.removeAttribute('open'); });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.removeAttribute('open'); });
  }

  /* Reeksen: Drippings / Geometrics */
  document.querySelectorAll('[data-series]').forEach(function (w) {
    var tabs = w.querySelectorAll('[role=tab]');
    function pick(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowLeft' ? tabs.length - 1 : 1)) % tabs.length]; n.focus(); pick(n); }
      });
    });
    pick(tabs[0]);
  });

  /* Quotes: een tegelijk, fade, pauze */
  document.querySelectorAll('[data-quotes]').forEach(function (st) {
    var qs = st.querySelectorAll('.q'), num = st.querySelector('[data-qnum]'), pb = st.querySelector('[data-qpause]');
    var k = 0, tm = null, auto = !reduce;
    st.classList.add('is-js');
    function show(n) {
      k = (n + qs.length) % qs.length;
      qs.forEach(function (q, j) { q.classList.toggle('is-active', j === k); q.setAttribute('aria-hidden', j === k ? 'false' : 'true'); });
      if (num) num.textContent = (k + 1) + ' / ' + qs.length;
    }
    function go() { stop(); tm = window.setInterval(function () { show(k + 1); }, 9000); }
    function stop() { if (tm) { window.clearInterval(tm); tm = null; } }
    function lab() { if (!pb) return; pb.setAttribute('aria-pressed', auto ? 'false' : 'true'); pb.querySelector('span').textContent = auto ? ddgT('Pauzeer') : ddgT('Speel af'); }
    st.querySelector('[data-qprev]').addEventListener('click', function () { show(k - 1); if (auto) go(); });
    st.querySelector('[data-qnext]').addEventListener('click', function () { show(k + 1); if (auto) go(); });
    if (pb) pb.addEventListener('click', function () { auto = !auto; auto ? go() : stop(); lab(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (auto) go(); });
    show(0); lab(); if (auto) go();
  });

  status();
  window.setInterval(status, 60000);
})();

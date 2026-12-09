(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var beh = reduce ? 'auto' : 'smooth';

  /* Interieurcarrousel: een foto per keer */
  document.querySelectorAll('[data-ecar]').forEach(function (c) {
    var tr = c.querySelector('.ec-track'), pv = c.querySelector('[data-eprev]'), nx = c.querySelector('[data-enext]'), num = c.querySelector('[data-enum]');
    var n = tr.children.length;
    function idx() { return Math.max(0, Math.min(n - 1, Math.round(tr.scrollLeft / tr.clientWidth))); }
    function upd() {
      var i = idx();
      pv.disabled = i === 0; nx.disabled = i === n - 1;
      num.textContent = (i + 1) + ' / ' + n;
    }
    function go(i) { i = Math.max(0, Math.min(n - 1, i)); tr.scrollTo({ left: i * tr.clientWidth, behavior: beh }); }
    pv.addEventListener('click', function () { go(idx() - 1); });
    nx.addEventListener('click', function () { go(idx() + 1); });
    tr.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    tr.addEventListener('scroll', function () { window.requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd);
    upd();

    /* Portretten bij Over Denis: schuiven elke 3 s door en beginnen weer vooraan; geen pauzeknop,
       wel pauze bij hover, focus, aanraking, buiten beeld en bij een verborgen tab; bij reduced motion wisselt hij direct, zonder animatie. */
    if (c.classList.contains('ec-portrait') && n > 1) {
      var tm = null, held = false, inView = false, back = null;
      function stop() { if (tm) { window.clearInterval(tm); tm = null; } }
      function run() { stop(); if (!held && inView && !document.hidden) tm = window.setInterval(function () { var i = idx(); go(i >= n - 1 ? 0 : i + 1); }, 3000); }
      function hold() { held = true; stop(); window.clearTimeout(back); }
      function free() { held = false; run(); }
      var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      var bar = c.querySelector('.ed-bar') || c;
      if (fine) { bar.addEventListener('mouseenter', hold); bar.addEventListener('mouseleave', free); }
      c.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) hold(); }); c.addEventListener('focusout', free);
      c.addEventListener('touchstart', hold, { passive: true });
      c.addEventListener('touchend', function () { window.clearTimeout(back); back = window.setTimeout(free, 6000); }, { passive: true });
      c.addEventListener('touchend', function () { window.clearTimeout(back); back = window.setTimeout(free, 6000); }, { passive: true });
      pv.addEventListener('click', run); nx.addEventListener('click', run);
      document.addEventListener('visibilitychange', run);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { inView = e[0].isIntersecting; run(); }, { threshold: 0.3 }).observe(c);
    }
  });

  /* Quotes: een tegelijk, wisselt elke 9 s, pauzeerbaar; bij reduced motion gepauzeerd */
  document.querySelectorAll('[data-equotes]').forEach(function (st) {
    var qs = st.querySelectorAll('.eq'), num = st.querySelector('[data-eqnum]');
    var k = 0, tm = null, auto = !reduce, held = false;
    st.classList.add('is-js');
    function show(i) {
      k = (i + qs.length) % qs.length;
      qs.forEach(function (q, j) { q.classList.toggle('is-active', j === k); q.setAttribute('aria-hidden', j === k ? 'false' : 'true'); });
      num.textContent = (k + 1) + ' / ' + qs.length;
      fit();
    }
    function fit() { var box = st.querySelector('.eqs'); box.style.height = qs[k].offsetHeight + 'px'; }
    window.addEventListener('resize', fit);
    function stop() { if (tm) { window.clearInterval(tm); tm = null; } }
    function go() { stop(); tm = window.setInterval(function () { show(k + 1); }, 9000); }
    st.querySelector('[data-eqprev]').addEventListener('click', function () { show(k - 1); if (auto && !held) go(); });
    st.querySelector('[data-eqnext]').addEventListener('click', function () { show(k + 1); if (auto && !held) go(); });
    /* Geen pauzeknop: wissel pauzeert bij hover, focus en aanraking, en loopt niet bij reduced motion (WCAG 2.2.2). */
    function hold() { held = true; stop(); }
    function free() { held = false; if (auto && !document.hidden) go(); }
    var fineq = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fineq) { st.addEventListener('mouseenter', hold); st.addEventListener('mouseleave', free); }
    st.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) hold(); }); st.addEventListener('focusout', free);
    st.addEventListener('touchstart', hold, { passive: true }); st.addEventListener('touchend', function () { window.setTimeout(free, 6000); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (auto && !held) go(); });
    show(0); if (auto) go();
  });
})();

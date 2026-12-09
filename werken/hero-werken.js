(function () {
  'use strict';
  var h = document.querySelector('[data-wk]');
  if (!h) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sl = h.querySelectorAll('.slide'), cap = h.querySelector('[data-wkcap]'), num = h.querySelector('[data-wknum]');
  var i = 0, tm = null, playing = !reduce, held = false;
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function show(n) {
    i = (n + sl.length) % sl.length;
    sl.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    cap.textContent = sl[i].getAttribute('data-title');
    num.textContent = p2(i + 1) + ' / ' + p2(sl.length);
  }
  function stop() { if (tm) { window.clearInterval(tm); tm = null; } }
  function go() { stop(); tm = window.setInterval(function () { show(i + 1); }, 3000); }
  h.querySelector('[data-wkprev]').addEventListener('click', function () { show(i - 1); if (playing && !held) go(); });
  h.querySelector('[data-wknext]').addEventListener('click', function () { show(i + 1); if (playing && !held) go(); });
  /* Pauze alleen bij de bediening (pijltjes): hover, focus en aanraking daar. De hero vult het scherm, dus pauze bij hover
     of aanraking van de hele hero hield hem bijna altijd stil. Geen autoplay bij reduced motion (WCAG 2.2.2). */
  function hold() { held = true; stop(); }
  function free() { held = false; if (playing && !document.hidden) go(); }
  var ctl = h.querySelector('.wk-ctl') || h, tt = null;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) { ctl.addEventListener('mouseenter', hold); ctl.addEventListener('mouseleave', free); }
  ctl.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) hold(); }); ctl.addEventListener('focusout', free);
  ctl.addEventListener('touchstart', function () { window.clearTimeout(tt); hold(); }, { passive: true });
  ctl.addEventListener('touchend', function () { window.clearTimeout(tt); tt = window.setTimeout(free, 6000); }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (playing && !held) go(); });
  show(0); if (playing) go();
})();

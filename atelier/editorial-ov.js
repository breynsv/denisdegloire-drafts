(function () {
  'use strict';
  /* Een foto wordt donker met tekst zodra hij voor minstens 60 % in beeld is en zijn midden in de middelste band van het scherm staat. */
  var tiles = [].slice.call(document.querySelectorAll('.has-ov'));
  if (!tiles.length || !('IntersectionObserver' in window)) return;
  var vis = new Map(), ticking = false;
  function pick() {
    ticking = false;
    var vh = window.innerHeight, mid = vh / 2, band = vh * 0.2;
    tiles.forEach(function (el) {
      var on = false;
      if ((vis.get(el) || 0) >= 0.6) {
        var r = el.getBoundingClientRect();
        on = Math.abs(r.top + r.height / 2 - mid) <= band;
      }
      el.classList.toggle('is-ov', on);
    });
  }
  function req() { if (!ticking) { ticking = true; window.requestAnimationFrame(pick); } }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { vis.set(e.target, e.intersectionRatio); });
    req();
  }, { threshold: [0, 0.3, 0.6, 0.8, 1] });
  tiles.forEach(function (t) { io.observe(t); });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
})();

(function () {
  'use strict';
  /* Mobiel: de vaste pillen (Menu, Bezoek) vallen weg zolang de naam in de hero door hun strook scrolt. */
  var nav = document.getElementById('nav'), title = document.querySelector('.hero-title');
  if (!nav || !title || !window.matchMedia) return;
  var mq = window.matchMedia('(max-width: 1179px)'), tick = false;
  function upd() {
    tick = false;
    if (!mq.matches) { nav.classList.remove('nav-clear'); return; }
    var r = title.getBoundingClientRect();
    nav.classList.toggle('nav-clear', r.bottom > 76 && r.top < 76 && window.scrollY > 4);
  }
  function req() { if (!tick) { tick = true; window.requestAnimationFrame(upd); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  upd();
})();

(function () {
  'use strict';
  /* Zwevende WhatsApp-knop: pas na een stuk scrollen, niet boven de footer en de video, en niet in de lightbox. */
  function init() {
  var fab = document.querySelector('.wa-fab');
  if (!fab) return;
  var zones = [].slice.call(document.querySelectorAll('.bz-video, .ed-foot')), inZone = new Map(), tick = false;
  function upd() {
    tick = false;
    var hide = false; inZone.forEach(function (v) { if (v) hide = true; });
    var modal = !!document.querySelector('dialog[open]');
    fab.classList.toggle('on', window.scrollY > window.innerHeight * 0.6 && !hide && !modal);
  }
  function req() { if (!tick) { tick = true; window.requestAnimationFrame(upd); } }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { inZone.set(e.target, e.isIntersecting); }); req(); });
    zones.forEach(function (z) { io.observe(z); });
  }
  window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req);
  document.addEventListener('close', req, true);
  req();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

(function () {
  'use strict';
  /* Inkleuring: start pas als alle kleurbeelden gedecodeerd zijn, zodat er tijdens de animatie niets nog hoeft te decoderen. */
  var hero = document.querySelector('.hero-kleur');
  if (!hero) return;
  var imgs = [].slice.call(hero.querySelectorAll('img'));
  var done = false;
  function go() { if (done) return; done = true; window.requestAnimationFrame(function () { hero.classList.add('is-ready'); }); }
  window.setTimeout(go, 4000);
  Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); })).then(go);
})();

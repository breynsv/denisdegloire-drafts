(function () {
  'use strict';
  /* Volgorde van de Drippings: de enige plek waar ze vastligt. Afwisselend in formaat, type en kleur
     (zie DESIGNPLAN.md); Geometrics blijft zoals het was. */
  var DRIPPINGS = [
    'b-pink',
    'new-black-line',
    'languages-l',
    'ligne-rouge',
    'seascape',
    'stars-in-spring',
    'languages-ll',
    'orange-lover',
    'on-cotton',
    'so-blue-so-black',
    'middle-hill',
    'traveling-in-time',
    'languages-lll',
    'here-i-am',
    'mountain-trip',
    'lipstick',
    'languages-lv',
    'strip-green',
    'this-has-to-be-spring',
    'unconditional-red',
    'weekend-colours'
  ];
  var drip = document.querySelector('#serie-drip .ed-works');
  if (drip) {
    var by = {};
    [].slice.call(drip.children).forEach(function (f) { var b = f.querySelector('[data-ar]'); if (b) by[b.dataset.ar] = f; });
    DRIPPINGS.forEach(function (slug) { if (by[slug]) drip.appendChild(by[slug]); });
  }
})();
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.series-panel').forEach(function (p) {
    var row = p.querySelector('.ed-works'), prev = p.querySelector('[data-rprev]'), next = p.querySelector('[data-rnext]'), num = p.querySelector('[data-rnum]');
    if (!row || !prev) return;
    var items = row.children;
    function upd() {
      if (!row.clientWidth) return;
      var left = row.getBoundingClientRect().left + 16, idx = 0;
      for (var i = 0; i < items.length; i++) { if (items[i].getBoundingClientRect().right > left + 40) { idx = i; break; } }
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft >= row.scrollWidth - row.clientWidth - 2;
      num.textContent = (idx + 1) + ' / ' + items.length;
    }
    function go(dir) { row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    row.addEventListener('scroll', function () { window.requestAnimationFrame(upd); }, { passive: true });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', upd);
    document.querySelectorAll('[role=tab]').forEach(function (t) { t.addEventListener('click', function () { window.setTimeout(upd, 30); }); });
    upd();
  });
})();

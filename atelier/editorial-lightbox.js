(function () {
  'use strict';
  var ddgT = window.ddgT || function (s) { return s; };
  /* Klik op een werk of interieurfoto: het groot bekijken. <dialog> met focus-trap, Escape, pijltjes en swipe. */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SELECTORS = '.ed-works figure > img, #thuis .ec-slide > img';
  var imgs = [].slice.call(document.querySelectorAll(SELECTORS));
  if (!imgs.length || typeof HTMLDialogElement === 'undefined') return;

  /* maak elke afbeelding bedienbaar met toetsenbord: een knop eromheen */
  imgs.forEach(function (img) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'lb-open';
    b.setAttribute('aria-label', (img.alt || ddgT('Afbeelding')) + ddgT(' — groot bekijken'));
    img.parentNode.insertBefore(b, img); b.appendChild(img);
  });

  var dlg = document.createElement('dialog');
  dlg.className = 'lb'; dlg.setAttribute('aria-label', ddgT('Werk in het groot'));
  dlg.innerHTML =
    '<button type="button" class="lb-x" aria-label="' + ddgT('Sluiten') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<div class="lb-stage"><button type="button" class="lb-nav lb-prev" aria-label="' + ddgT('Vorige') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>' +
    '<img class="lb-img" alt="" decoding="async">' +
    '<button type="button" class="lb-nav lb-next" aria-label="' + ddgT('Volgende') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div>' +
    '<div class="lb-cap"><p class="lb-t"></p><p class="lb-m"></p></div>';
  document.body.appendChild(dlg);
  var im = dlg.querySelector('.lb-img'), tt = dlg.querySelector('.lb-t'), mm = dlg.querySelector('.lb-m'), arb = dlg.querySelector('.lb-ar');
  var list = [], k = 0, opener = null, scrollY = 0, token = 0;

  function big(src) { return src.replace(/w_\d+(%2C|,)h_\d+(%2C|,)q_\d+/, 'w_2400,h_2400,q_90'); }
  function describe(img, i, n) {
    var fig = img.closest('figure'), row = img.closest('.ed-works');
    if (row) {
      var ar = fig.querySelector('.ar-btn');
      return { img: img, title: (fig.querySelector('.tt') || {}).textContent || '', meta: (row.getAttribute('aria-label') || '') + ' · ' + ((fig.querySelector('.sz') || {}).textContent || '') + ' · ' + (i + 1) + ' / ' + n, ar: ar ? { glb: ar.dataset.glb, usdz: ar.dataset.usdz, alt: ar.dataset.alt } : null };
    }
    return { img: img, title: ddgT('Bij mensen thuis'), meta: (i + 1) + ' / ' + n, ar: null };
  }
  function show(i) {
    k = (i + list.length) % list.length;
    var it = list[k], my = ++token, src = it.img.currentSrc || it.img.src;
    im.alt = it.img.alt; im.src = src; dlg.classList.add('is-loading');
    var hi = new Image(); hi.onload = function () { if (my === token) { im.src = hi.src; dlg.classList.remove('is-loading'); } }; hi.src = it.img.dataset.big || big(it.img.src);
    tt.textContent = it.title; mm.textContent = it.meta;
    var multi = list.length > 1; dlg.querySelector('.lb-prev').hidden = dlg.querySelector('.lb-next').hidden = !multi;
    [1, -1].forEach(function (d) { var n = list[(k + d + list.length) % list.length]; if (n) (new Image()).src = n.img.dataset.big || big(n.img.src); });
  }
  function lock() { scrollY = window.scrollY; document.documentElement.classList.add('lb-lock'); document.body.style.top = (-scrollY) + 'px'; }
  function unlock() {
    document.documentElement.classList.remove('lb-lock'); document.body.style.top = '';
    var de = document.documentElement, prev = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; window.scrollTo(0, scrollY); de.style.scrollBehavior = prev;
  }
  function open(img) {
    var group = img.closest('.ed-works') ? [].slice.call(img.closest('.ed-works').querySelectorAll('figure > button > img'))
      : [].slice.call(img.closest('#thuis').querySelectorAll('.ec-slide > button > img'));
    list = group.map(function (g, i) { return describe(g, i, group.length); });
    opener = img.parentNode; lock(); dlg.showModal(); show(group.indexOf(img));
  }
  imgs.forEach(function (img) { img.parentNode.addEventListener('click', function () { open(img); }); });

  dlg.addEventListener('close', function () { unlock(); token++; var pop = document.querySelector('.ar-pop'); if (pop) { pop.hidden = true; document.body.appendChild(pop); } if (opener) opener.focus({ preventScroll: true }); });
  dlg.querySelector('.lb-x').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(k - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(k + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(k - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(k + 1); }
  });
  /* swipe: links/rechts = vorige/volgende, omlaag = sluiten */
  var sx = 0, sy = 0, st = false;
  dlg.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { st = false; return; } st = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (!st) return; st = false; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(k + (dx < 0 ? 1 : -1));
    else if (dy > 90 && dy > Math.abs(dx) * 1.5) dlg.close();
  }, { passive: true });
})();

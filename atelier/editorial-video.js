(function () {
  'use strict';
  document.querySelectorAll('[data-gvideo]').forEach(function (box) {
    var v = box.querySelector('video'), pb = box.querySelector('[data-gvplay]'), sb = box.querySelector('[data-gvsound]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var held = reduce; /* door de bezoeker gepauzeerd, of nooit gestart */
    function lab() {
      var playing = !v.paused;
      pb.setAttribute('aria-pressed', playing ? 'false' : 'true');
      pb.querySelector('span').textContent = playing ? 'Pauzeer' : 'Speel af';
      sb.setAttribute('aria-pressed', v.muted ? 'false' : 'true');
      sb.querySelector('span').textContent = v.muted ? 'Geluid aan' : 'Geluid uit';
    }
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    pb.addEventListener('click', function () { if (v.paused) { held = false; play(); } else { held = true; v.pause(); } lab(); });
    sb.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.paused) { held = false; play(); } lab(); });
    ['play', 'pause', 'volumechange'].forEach(function (e) { v.addEventListener(e, lab); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (!held && v.paused) play(); } else if (!v.paused) { v.pause(); }
      }, { threshold: 0.25 }).observe(box);
    }
    if (reduce) v.pause();
    lab();
  });
})();

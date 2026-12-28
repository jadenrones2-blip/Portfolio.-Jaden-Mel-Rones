/* Hero ocean video: picks the wide or tall clip for the screen, keeps the still frame for reduced motion. */
(function () {
  var v = document.querySelector('.cv-hero-vid');
  if (!v) return;
  var tall = window.matchMedia('(max-aspect-ratio: 4/5)').matches;
  var base = 'assets/ocean/ocean-' + (tall ? 'tall' : 'wide');
  v.poster = base + '.jpg';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  v.src = base + '.mp4';
  v.muted = true;
  var p = v.play(); if (p && p.catch) p.catch(function () {});
  // pause while the hero is off screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { var q = v.play(); if (q && q.catch) q.catch(function () {}); } else v.pause();
    }).observe(v);
  }
})();

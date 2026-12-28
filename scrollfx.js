/* Scroll effects: headings rise in word by word; the product-thinking intro fills in as you scroll. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  function wrapWords(el, cls) {
    var out = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var parts = node.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = cls;
        if (cls === 'wr') { var i = document.createElement('span'); i.className = 'wr-i'; i.textContent = p; s.appendChild(i); }
        else s.textContent = p;
        frag.appendChild(s); out.push(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return out;
  }

  /* 1. Headings: words rise into place when the heading scrolls into view */
  var heads = document.querySelectorAll('main h2.cv-two');
  heads.forEach(function (h) {
    if (h.closest('.cv-hero')) return;
    var words = wrapWords(h, 'wr');
    words.forEach(function (w, i) { w.style.setProperty('--i', i); });
    h.classList.add('wr-ready');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('wr-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.wr-ready').forEach(function (h) { io.observe(h); });
  } else {
    document.querySelectorAll('.wr-ready').forEach(function (h) { h.classList.add('wr-in'); });
  }

  /* 2. Text fill: words darken one by one as the paragraph moves up the screen */
  var lead = document.querySelector('.cv-think-lead');
  if (!lead) return;
  var tw = wrapWords(lead, 'tf');
  lead.classList.add('tf-ready');
  var last = -1, ticking = false;
  function update() {
    ticking = false;
    var r = lead.getBoundingClientRect(), vh = window.innerHeight;
    var start = vh * 0.88, end = vh * 0.38;                       // fill runs while the top moves from 88% to 38% of the screen
    var p = (start - r.top) / (start - end + r.height * 0.5);
    p = Math.max(0, Math.min(1, p));
    var k = Math.round(p * tw.length);
    if (k === last) return;
    for (var i = 0; i < tw.length; i++) tw[i].classList.toggle('on', i < k);
    last = k;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

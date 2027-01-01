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

})();

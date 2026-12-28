/* Animated La Jolla at sunset: drawn live on a canvas over the hero photo (the photo stays as the fallback). */
(function () {
  var img = document.querySelector('.cv-hero-img');
  if (!img) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  cv.className = 'cv-hero-img cv-hero-gl';
  cv.setAttribute('aria-hidden', 'true');
  var g = cv.getContext('2d');
  if (!g) return;
  img.parentNode.insertBefore(cv, img.nextSibling);
  img.style.visibility = 'hidden';

  var W = 0, H = 0, dpr = 1, HZ = 0;
  function size() {
    var r = cv.parentNode.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    HZ = H * (W / H < 0.9 ? 0.36 : 0.44);
    buildStatic();
  }

  // deterministic noise so shapes don't jitter
  function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  // sky, sun, headlands and cliffs don't move: draw them once
  var bg = document.createElement('canvas'), bgc = bg.getContext('2d');
  var SUNX = 0, SUNY = 0, SUNR = 0;
  function buildStatic() {
    bg.width = cv.width; bg.height = cv.height; bgc.setTransform(dpr, 0, 0, dpr, 0, 0);
    var c = bgc;
    var sky = c.createLinearGradient(0, 0, 0, HZ);
    sky.addColorStop(0, '#5d79ad'); sky.addColorStop(.45, '#a99bbd'); sky.addColorStop(.78, '#eab79d'); sky.addColorStop(1, '#ffd2a1');
    c.fillStyle = sky; c.fillRect(0, 0, W, HZ + 2);
    SUNX = W * (W / H < 0.9 ? 0.42 : 0.34); SUNY = HZ - H * 0.035; SUNR = Math.max(14, H * 0.03);
    var glow = c.createRadialGradient(SUNX, SUNY, 0, SUNX, SUNY, H * 0.42);
    glow.addColorStop(0, 'rgba(255,236,200,.85)'); glow.addColorStop(.12, 'rgba(255,214,160,.45)'); glow.addColorStop(1, 'rgba(255,200,150,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, HZ);
    c.fillStyle = '#fff3dc'; c.beginPath(); c.arc(SUNX, SUNY, SUNR, 0, Math.PI * 2); c.fill();
    // long sunset cloud streaks
    for (var i = 0; i < 7; i++) {
      var y = HZ * (0.18 + hash(i + 3) * 0.55), x = W * hash(i + 11), w = W * (0.25 + hash(i + 7) * 0.35), h = H * (0.006 + hash(i) * 0.01);
      var cg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      var col = y > HZ * 0.55 ? '255,190,160' : '235,200,215';
      cg.addColorStop(0, 'rgba(' + col + ',0)'); cg.addColorStop(.5, 'rgba(' + col + ',.55)'); cg.addColorStop(1, 'rgba(' + col + ',0)');
      c.fillStyle = cg; c.beginPath(); c.ellipse(x, y, w / 2, h, 0, 0, Math.PI * 2); c.fill();
    }
    // far headland haze on the left, the La Jolla bluffs on the right
    c.fillStyle = 'rgba(140,128,160,.55)';
    c.beginPath(); c.moveTo(W * 0.02, HZ); c.bezierCurveTo(W * .08, HZ - H * .012, W * .16, HZ - H * .016, W * .24, HZ - H * .004); c.lineTo(W * .26, HZ); c.fill();
    var cliffTop = HZ - H * (W / H < 0.9 ? 0.05 : 0.075);
    var cl = c.createLinearGradient(0, cliffTop, 0, HZ + H * .02);
    cl.addColorStop(0, '#6e5e72'); cl.addColorStop(1, '#4a4258');
    c.fillStyle = cl; c.beginPath(); c.moveTo(W * .56, HZ + 1);
    var pts = [[.6, .3], [.64, .55], [.7, .62], [.74, .8], [.8, .86], [.86, .92], [.92, 1], [1, 1.02]];
    pts.forEach(function (p) { c.lineTo(W * p[0], HZ - (HZ - cliffTop) * p[1] + Math.sin(p[0] * 60) * 1.5); });
    c.lineTo(W, HZ + 1); c.closePath(); c.fill();
    // houses dotting the bluff top, catching the light
    for (var k = 0; k < 26; k++) {
      var hx = W * (0.7 + hash(k + 40) * 0.29), hy = HZ - (HZ - cliffTop) * (0.82 + hash(k + 60) * 0.16);
      c.fillStyle = hash(k + 80) > .55 ? 'rgba(255,214,170,.85)' : 'rgba(240,226,230,.6)';
      c.fillRect(hx, hy, 2 + hash(k) * 4, 1.5 + hash(k + 1) * 2.5);
    }
  }

  // swells roll from the horizon toward the beach and break
  var SW = 5, PERIOD = 9.5;
  function yAt(s) { return HZ + (H * 0.97 - HZ) * Math.pow(s, 1.9); }
  function line(fn, x0, x1, step) { g.beginPath(); for (var x = x0; x <= x1; x += step) { var y = fn(x); x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); } }

  function draw(t) {
    g.drawImage(bg, 0, 0, W, H);
    // ocean body
    var sea = g.createLinearGradient(0, HZ, 0, H);
    sea.addColorStop(0, '#a9a3b8'); sea.addColorStop(.08, '#7f8ea8'); sea.addColorStop(.35, '#3f6b80'); sea.addColorStop(1, '#173f50');
    g.fillStyle = sea; g.fillRect(0, HZ, W, H - HZ);

    // sun glitter path: widens toward the viewer and flickers
    var rows = 70;
    for (var i = 0; i < rows; i++) {
      var p = i / rows, y = HZ + (H - HZ) * Math.pow(p, 1.6) + 2;
      var spread = W * (0.015 + p * 0.16), n = 2 + Math.floor(p * 5);
      for (var j = 0; j < n; j++) {
        var seed = i * 13.7 + j * 3.1 + Math.floor(t * 4 + hash(i + j) * 4);
        var x = SUNX + (hash(seed) - 0.5) * spread * 2, w = (4 + hash(seed + 1) * 22) * (0.4 + p);
        g.fillStyle = 'rgba(255,226,180,' + (0.55 * (1 - p) * hash(seed + 2)).toFixed(3) + ')';
        g.fillRect(x - w / 2, y, w, 1 + p * 1.6);
      }
    }

    // fine surface ripples drifting toward shore
    g.lineWidth = 1;
    for (var r = 0; r < 34; r++) {
      var rp = ((r / 34) + t * 0.012) % 1, ry = yAt(rp);
      g.strokeStyle = 'rgba(200,220,235,' + (0.05 + 0.08 * rp).toFixed(3) + ')';
      line(function (x) { return ry + Math.sin(x * 0.012 + r * 2 + t * 0.8) * (1 + rp * 3); }, 0, W + 24, 24); g.stroke();
    }

    // shore: wet sand at the bottom
    var shoreY = H * 0.93;
    var sand = g.createLinearGradient(0, shoreY, 0, H);
    sand.addColorStop(0, '#6f6a6b'); sand.addColorStop(1, '#8a7466');
    g.fillStyle = sand; g.fillRect(0, shoreY, W, H - shoreY);

    // swells, far to near so near ones paint over
    for (var k = SW - 1; k >= 0; k--) {
      var s = ((t / PERIOD) + k / SW) % 1;
      var y0 = yAt(s), thick = 2 + s * s * H * 0.11;
      var wob = (function (k, s) { return function (x) { return Math.sin(x * 0.006 + k * 1.7 + t * 0.35) * (1 + s * 6) + Math.sin(x * 0.017 + k) * s * 3; }; })(k, s);
      // wave face: a darker glassy band below the crest
      var face = g.createLinearGradient(0, y0, 0, y0 + thick);
      face.addColorStop(0, 'rgba(88,150,165,' + (0.25 + s * 0.5).toFixed(3) + ')');
      face.addColorStop(1, 'rgba(20,60,75,' + (0.15 + s * 0.35).toFixed(3) + ')');
      g.fillStyle = face; g.beginPath();
      for (var x3 = -20; x3 <= W + 20; x3 += 20) g.lineTo(x3, y0 + wob(x3));
      for (var x4 = W + 20; x4 >= -20; x4 -= 20) g.lineTo(x4, y0 + thick + wob(x4) * 0.6);
      g.closePath(); g.fill();
      // crest catching the sunset
      g.strokeStyle = 'rgba(255,220,190,' + (0.12 + s * 0.35).toFixed(3) + ')';
      g.lineWidth = 1 + s * 2;
      line(function (x) { return y0 + wob(x); }, -20, W + 20, 20); g.stroke();
      // breaking: white water peels along the crest, then rolls in as a foam band
      if (s > 0.5) {
        var b = Math.min(1, (s - 0.5) / 0.22);
        var fromRight = hash(k + Math.floor((t / PERIOD) + k / SW) * 7) > 0.5;
        var x0 = fromRight ? W * (1.05 - b * 1.15) : -W * 0.05, x1 = fromRight ? W * 1.05 : W * (b * 1.15 - 0.05);
        var foamH = thick * (0.35 + 0.9 * Math.max(0, s - 0.6));
        var fade = s > 0.9 ? (1 - s) / 0.1 : 1;
        // solid white water along the broken part of the crest
        var top = function (x) { return y0 + wob(x) - foamH * 0.25 + Math.sin(x * 0.05 + k * 3 + t * 2) * foamH * 0.12; };
        var bot = function (x) { return y0 + wob(x) + foamH * (0.55 + 0.35 * hash(Math.floor(x / 30) + k)) ; };
        var fg = g.createLinearGradient(0, y0 - foamH * 0.3, 0, y0 + foamH);
        fg.addColorStop(0, 'rgba(255,255,255,' + (0.92 * fade).toFixed(3) + ')');
        fg.addColorStop(1, 'rgba(210,235,240,' + (0.35 * fade).toFixed(3) + ')');
        g.fillStyle = fg; g.beginPath();
        var xa = Math.max(-20, x0), xb = Math.min(W + 20, x1);
        for (var xf = xa; xf <= xb; xf += 12) g.lineTo(xf, top(xf));
        for (var xg = xb; xg >= xa; xg -= 12) g.lineTo(xg, bot(xg));
        g.closePath(); g.fill();
        // streaky texture trailing behind the foam
        g.lineWidth = 1;
        for (var f = 0; f < 70; f++) {
          var fx = xa + (xb - xa) * hash(f + k * 31), fy = bot(fx) + hash(f + 9) * foamH * 0.9;
          var fw = (20 + hash(f + 5) * 70) * (0.4 + s);
          g.strokeStyle = 'rgba(235,248,250,' + ((0.15 + hash(f + 2) * 0.35) * fade).toFixed(3) + ')';
          g.beginPath(); g.moveTo(fx - fw / 2, fy); g.lineTo(fx + fw / 2, fy + Math.sin(fx) * 1.5); g.stroke();
        }
        // spray thrown up where the lip is breaking
        if (b < 1) {
          var lip = fromRight ? x0 : x1, tt = Math.floor(t * 12);
          for (var q = 0; q < 22; q++) {
            var sx = lip + (hash(q + tt * 1.3) - 0.5) * 70, sy = y0 - hash(q + 1 + tt) * thick * 0.7;
            g.fillStyle = 'rgba(255,255,255,' + (0.3 * hash(q + 4)).toFixed(3) + ')';
            g.beginPath(); g.arc(sx, sy, 1 + hash(q + 2) * 2.5, 0, Math.PI * 2); g.fill();
          }
        }
      }
    }

    // swash: a thin sheet of water sliding up the sand and back
    var swv = 0.5 - 0.5 * Math.cos((t / PERIOD) * Math.PI * 2 * SW);
    var reach = shoreY - H * 0.01 + swv * (H - shoreY) * 0.7;
    var edge = function (x) { return reach + Math.sin(x * 0.01 + t * 0.5) * 6; };
    g.fillStyle = 'rgba(120,170,180,.45)';
    g.beginPath(); g.moveTo(-20, shoreY - 4);
    for (var x6 = -20; x6 <= W + 20; x6 += 20) g.lineTo(x6, edge(x6));
    g.lineTo(W + 20, shoreY - 4); g.fill();
    g.strokeStyle = 'rgba(250,252,255,.7)'; g.lineWidth = 2; line(edge, -20, W + 20, 20); g.stroke();

    // foreground rocks
    g.fillStyle = '#2b2733';
    g.beginPath(); g.moveTo(W * .78, H); g.quadraticCurveTo(W * .82, H * .9, W * .88, H * .905); g.quadraticCurveTo(W * .95, H * .86, W, H * .875); g.lineTo(W, H); g.fill();
    g.beginPath(); g.moveTo(0, H * .92); g.quadraticCurveTo(W * .04, H * .9, W * .07, H * .95); g.quadraticCurveTo(W * .09, H * .97, W * .1, H); g.lineTo(0, H); g.fill();

    // pelicans gliding along the coast
    var loopT = 38, pt = (t % loopT) / loopT;
    if (pt < 0.55) {
      var bx = W * (-0.1 + pt / 0.55 * 1.2), by = HZ * 0.62 + Math.sin(t * 0.4) * 6;
      g.strokeStyle = 'rgba(55,45,65,.75)'; g.lineWidth = 1.6;
      for (var pb = 0; pb < 4; pb++) {
        var px = bx - pb * 26, py = by + pb * 7 + Math.sin(t * 0.6 + pb) * 2, flap = Math.sin(t * 3 + pb) * 2.5;
        g.beginPath(); g.moveTo(px - 8, py + flap); g.quadraticCurveTo(px - 3, py - 3, px, py); g.quadraticCurveTo(px + 3, py - 3, px + 8, py + flap); g.stroke();
      }
    }
  }

  size();
  window.addEventListener('resize', size);
  var t0 = performance.now(), raf = 0, vis = true;
  if (reduce) { draw(14); return; }
  function frame(now) { draw((now - t0) / 1000 + 14); raf = vis && !document.hidden ? requestAnimationFrame(frame) : 0; }
  function wake() { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(frame); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; wake(); }).observe(cv);
  document.addEventListener('visibilitychange', wake);
  frame(t0);
})();

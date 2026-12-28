/* Moving ocean: redraws the hero photo with gently animated water below the horizon. */
(function () {
  var img = document.querySelector('.cv-hero-img');
  if (!img) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var HORIZON = 0.402; // horizon line in the photo, 0 = top, 1 = bottom

  function start() {
    var canvas = document.createElement('canvas');
    canvas.className = 'cv-hero-img cv-hero-gl';
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    var vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision mediump float;',
      'varying vec2 v;uniform sampler2D tex;uniform float t;uniform vec2 scale;uniform vec2 off;uniform float hz;',
      'float water(vec4 c,float y){return smoothstep(.004,.03,y-hz)*smoothstep(4.,22.,(c.b-c.r)*255.);}',
      'float foam(vec4 c,float y){float m=min(c.r,min(c.g,c.b));return smoothstep(.004,.03,y-hz)*smoothstep(.62,.82,m)*(1.-smoothstep(.12,.25,max(c.r,max(c.g,c.b))-m));}',
      'void main(){',
      '  vec2 uv=v*scale+off;',
      '  vec4 base=texture2D(tex,uv);',
      '  float d=clamp((uv.y-hz)/(1.-hz),0.,1.);',
      '  float wm=water(base,uv.y), fm=foam(base,uv.y);',
      '  float z=log(d*6.+.15);',            /* perspective depth: rows near horizon are far away */
      '  float ph=z*7.-t*1.25+sin(uv.x*3.+t*.2)*.6;', /* swells rolling toward the viewer */
      '  float sw=sin(ph);',
      '  float f=1./(d+.2);',
      '  float w1=sin(uv.y*f*38.-t*1.1+sin(uv.x*9.+t*.35)*1.4);',
      '  float w2=sin(uv.y*f*61.+uv.x*14.-t*1.7);',
      '  float amp=(.0005+.006*d);',
      '  vec2 o=vec2(w2*.35*amp, (sw*1.6+w1*.6)*amp);',
      '  float surge=.5+.5*sin(t*.9+uv.x*2.5);',          /* foam surges forward and pulls back */
      '  o+=vec2(sin(t*.7+uv.y*40.)*.004, -surge*.008)*fm*(.4+d);',
      '  float m=max(wm,fm);',
      '  vec4 c=texture2D(tex,uv+o*m);',
      '  float crest=smoothstep(.55,1.,sw)*wm*(.06+.10*d);',   /* light catching each swell */
      '  float glint=max(0.,w1*w2)*wm*(.03+.05*d);',
      '  float fz=foam(c,uv.y)*(.08+.14*surge);',             /* foam brightens as it crashes */
      '  gl_FragColor=vec4(c.rgb+(crest+glint)*vec3(1.,.96,.88)+fz,1.);',
      '}'
    ].join('\n');

    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return;
    var prog = gl.createProgram(); gl.attachShader(prog, a); gl.attachShader(prog, b); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    var uT = gl.getUniformLocation(prog, 't'), uS = gl.getUniformLocation(prog, 'scale'),
        uO = gl.getUniformLocation(prog, 'off');
    gl.uniform1f(gl.getUniformLocation(prog, 'hz'), HORIZON);

    var iw = img.naturalWidth, ih = img.naturalHeight;
    function resize() {
      var r = img.getBoundingClientRect();
      var w = img.offsetWidth || r.width, h = img.offsetHeight || r.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      // match object-fit: cover; object-position: 50% 60%
      var s = Math.max(w / iw, h / ih), vw = w / (iw * s), vh = h / (ih * s);
      gl.uniform2f(uS, vw, vh); gl.uniform2f(uO, (1 - vw) * .5, (1 - vh) * .6);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.style.animationDelay = (-performance.now() / 1000) + 's'; // stay in step with the photo's intro zoom
    img.parentNode.insertBefore(canvas, img.nextSibling);
    img.style.visibility = 'hidden';

    var visible = true, t0 = performance.now(), raf = 0;
    function frame(now) {
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    }
    function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(canvas);
    }
    document.addEventListener('visibilitychange', wake);
    canvas.addEventListener('webglcontextlost', function () { img.style.visibility = ''; canvas.remove(); });
    frame(t0);
  }

  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start);
})();

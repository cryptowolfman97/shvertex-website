/**
 * SH Vertex — Homepage morphing background (optional theme)
 * Active only when site_settings.home_theme = 'morph' (set from admin).
 * Preview any time with  /?theme=morph  or  /?theme=classic
 */
(function () {
  var root = document.documentElement;
  var cfg = window.SHV_SUPABASE || {};
  var q = null;
  try { q = new URLSearchParams(location.search).get('theme'); } catch (e) {}
  var cached = null;
  try { cached = localStorage.getItem('shv_home_theme'); } catch (e) {}

  var cv = null, x = null, W, H, D, N, cur, T, idx = 0, ay = 0, px = 0, py = 0;
  var running = false, built = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLS = [[74,222,128],[34,211,238],[167,139,250],[251,191,36],[96,165,250],[74,222,128]];
  var SHAPE = [0, 1, 2, 3, 4, 0];
  var IDS = ['home', 'services', 'cyber', 'why-us', 'engineering-core', 'contact'];
  var col = COLS[0].slice();

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function build() {
    if (built) return; built = true;
    var old = document.getElementById('cv');
    cv = document.createElement('canvas');
    cv.id = 'shvfx';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.6';
    if (old && old.parentNode) old.parentNode.insertBefore(cv, old.nextSibling);
    else document.body.insertBefore(cv, document.body.firstChild);
    x = cv.getContext('2d');
    size();
    window.addEventListener('resize', size);
    N = W < 700 ? 700 : 1300;
    var G = Math.ceil(Math.sqrt(N));
    var gen = [
      function (i) { var k = i + .5, p = Math.acos(1 - 2 * k / N), t = Math.PI * (1 + Math.sqrt(5)) * k; return [Math.cos(t) * Math.sin(p), Math.sin(t) * Math.sin(p), Math.cos(p)]; },
      function () { var u = rnd(0, 6.2832), v = rnd(0, 6.2832), R = .74, r = .3; return [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]; },
      function () { var f = Math.floor(rnd(0, 6)), a = rnd(-.72, .72), b = rnd(-.72, .72), s = f % 2 ? .72 : -.72; return f < 2 ? [s, a, b] : f < 4 ? [a, s, b] : [a, b, s]; },
      function (i) { var t = i / N, a = t * 20 + (i % 2) * Math.PI; return [Math.cos(a) * .55, (t - .5) * 1.9, Math.sin(a) * .55]; },
      function (i) { var u = (i % G) / G, v = Math.floor(i / G) / G; return [(u - .5) * 1.9, Math.sin(u * 9) * Math.cos(v * 9) * .2, (v - .5) * 1.9]; }
    ];
    T = gen.map(function (g) { var a = []; for (var i = 0; i < N; i++) a.push(g(i)); return a; });
    cur = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) { cur[i*3] = rnd(-3, 3); cur[i*3+1] = rnd(-3, 3); cur[i*3+2] = rnd(-3, 3); }
    window.addEventListener('pointermove', function (e) { px = e.clientX / W - .5; py = e.clientY / H - .5; }, { passive: true });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { var k = IDS.indexOf(e.target.id); if (k > -1) idx = k; } });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
      IDS.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }
  }

  function size() {
    D = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * D; cv.height = H * D;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    x.setTransform(D, 0, 0, D, 0, 0);
  }

  function frame(ts) {
    if (!running) return;
    if (!root.classList.contains('shv-morph')) { running = false; return; }
    var t = ts * .001, k = reduce ? 1 : .05, tg = T[SHAPE[idx]], tc = COLS[idx];
    if (!reduce) ay += .004;
    for (var i = 0; i < N; i++) {
      var j = i * 3, p = tg[i];
      cur[j] += (p[0] - cur[j]) * k; cur[j+1] += (p[1] - cur[j+1]) * k; cur[j+2] += (p[2] - cur[j+2]) * k;
    }
    for (var q2 = 0; q2 < 3; q2++) col[q2] += (tc[q2] - col[q2]) * .05;
    x.clearRect(0, 0, W, H);
    var m = W < 900, cx = m ? W / 2 : W * .72, cy = H * .5, R = Math.min(W, H) * (m ? .34 : .36);
    var ry = ay + px * 1.0, rx = .5 + py * .6, c1 = Math.cos(ry), s1 = Math.sin(ry), c2 = Math.cos(rx), s2 = Math.sin(rx);
    x.fillStyle = 'rgb(' + Math.round(col[0]) + ',' + Math.round(col[1]) + ',' + Math.round(col[2]) + ')';
    for (var n = 0; n < N; n++) {
      var o = n * 3, X = cur[o] + Math.sin(t + n) * .008, Y = cur[o+1] + Math.cos(t * 1.2 + n) * .008, Z = cur[o+2];
      var x1 = X * c1 + Z * s1, z1 = -X * s1 + Z * c1, y1 = Y * c2 - z1 * s2, z2 = Y * s2 + z1 * c2;
      var s = 2.8 / (2.8 + z2), sz = .7 + s * 1.4;
      x.globalAlpha = Math.max(.12, Math.min(.9, .2 + s * .5));
      x.fillRect(cx + x1 * R * s, cy + y1 * R * s, sz, sz);
    }
    x.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  function apply(t) {
    if (t === 'morph') {
      root.classList.add('shv-morph');
      build();
      if (cv) cv.style.display = 'block';
      if (!running) { running = true; requestAnimationFrame(frame); }
    } else {
      root.classList.remove('shv-morph');
      running = false;
      if (cv) cv.style.display = 'none';
    }
  }

  apply(q || cached || 'classic');

  if (!q && cfg.url && cfg.publishableKey) {
    fetch(cfg.url + '/rest/v1/site_settings?select=value&key=eq.home_theme&limit=1', { headers: { apikey: cfg.publishableKey } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) {
        var v = (d && d[0] && d[0].value) === 'morph' ? 'morph' : 'classic';
        try { localStorage.setItem('shv_home_theme', v); } catch (e) {}
        if (v !== (cached || 'classic')) apply(v);
      })
      .catch(function () {});
  }
})();

/* FIT WEAR — interactive 3D globe (delivery section).
   WebGL sphere + a 2D overlay for routes and labels. No library.
   Mouse: moving over it steers the spin and tilts it, dragging grabs it.
   Finger: swipe sideways to spin; vertical swipes still scroll the page. */
(function () {
  'use strict';
  const root = document.querySelector('#globe'); if (!root) return;
  const gl0 = root.querySelector('.g-earth'), ov = root.querySelector('.g-over');
  const gl = gl0.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) { root.classList.add('no-gl'); return; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180, SPHERE = 0.76;            // sphere radius as a share of the half canvas (room for the glow)

  const HOME = { n: 'DOUALA', lon: 9.70, lat: 4.05 };
  // where Fit Wear ships. dx, dy: where the name sits; far names get a thin line back to their dot. lift: height of the flight, side: how far it swings out
  const CITIES = [
    { n: 'CANADA', lon: -73.57, lat: 45.50, dx: -10, dy: -14, al: 'right', lift: .22, side: .05, speed: .25 },
    { n: 'USA', lon: -74.01, lat: 40.71, dx: -12, dy: 16, al: 'right', lift: .16, side: -.05, speed: .22 },
    { n: 'ANGLETERRE', en: 'ENGLAND', lon: -0.13, lat: 51.51, dx: -30, dy: -20, al: 'right', lift: .14, side: .16, speed: .34 },
    { n: 'FRANCE', lon: 2.35, lat: 48.86, dx: -36, dy: 14, al: 'right', lift: .09, side: .06, speed: .37 },
    { n: 'BELGIQUE', en: 'BELGIUM', lon: 4.35, lat: 50.85, dx: 6, dy: -44, lift: .11, side: -.05, speed: .31 },
    { n: 'ESPAGNE', en: 'SPAIN', lon: -3.70, lat: 40.42, dx: -11, dy: 9, al: 'right', lift: .07, side: .24, speed: .40 },
    { n: 'ALLEMAGNE', en: 'GERMANY', lon: 13.40, lat: 52.52, dx: 22, dy: -10, lift: .13, side: -.16, speed: .28 }
  ];

  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `#extension GL_OES_standard_derivatives : enable
  precision highp float; varying vec2 v; uniform sampler2D map; uniform vec2 rot; uniform float R, hot, px;
  const float PI = 3.14159265;
  float grid(float a, float w){ float d = abs(fract(a - .5) - .5); return 1. - smoothstep(0., w, d); }
  void main(){
    vec2 q = v / R; float r = length(q);
    float aa = px / R;
    // atmosphere
    float halo = exp(-max(r - 1., 0.) * 9.) * smoothstep(1.31, 1.05, r) * (.34 + .22 * hot);
    vec3 glow = vec3(.894, .341, .180) * halo;
    if (r > 1. + aa) { gl_FragColor = vec4(glow, halo * .8); return; }
    float z = sqrt(max(0., 1. - r * r)); vec3 n = vec3(q, z);
    // undo tilt (x axis) then spin (y axis)
    float cl = cos(rot.y), sl = sin(rot.y);
    vec3 m = vec3(n.x, n.y * cl + n.z * sl, -n.y * sl + n.z * cl);
    float lat = asin(clamp(m.y, -1., 1.)), lon = atan(m.x, m.z) + rot.x;
    vec2 uv = vec2(fract(lon / (2. * PI) + .5), .5 - lat / PI);
    float d = texture2D(map, uv).r;
    float w = clamp(.035 / max(z, .12), .03, .16);
    float land = smoothstep(.5 - w, .5 + w, d);
    float coast = smoothstep(.5 - w * 2.6, .5, d) * (1. - smoothstep(.5, .5 + w * 2.6, d));
    float light = clamp(dot(n, normalize(vec3(-.45, .55, .75))), 0., 1.);
    vec3 sea = mix(vec3(.035, .036, .046), vec3(.115, .115, .140), light);
    vec3 soil = mix(vec3(.120, .098, .086), vec3(.345, .275, .235), light);
    vec3 c = mix(sea, soil, land);
    // graticule every 15 degrees, like the original artwork
    float gw = .012 / max(z, .2);
    float g = max(grid(lat / (PI / 12.), gw * 1.6), grid(lon / (PI / 12.), gw * 1.6 / max(cos(lat), .15)) * step(abs(lat), 1.4));
    c += vec3(.95, .91, .86) * g * .085 * (1. - land * .55);
    c += vec3(.894, .341, .180) * coast * (.50 + .35 * hot) * (.45 + .55 * light);
    // rim light and glossy highlight
    c += vec3(.95, .40, .20) * pow(1. - z, 3.2) * (.55 + .30 * hot);
    float gloss = smoothstep(1., .55, length((q - vec2(-.06, .56)) / vec2(.62, .36)));
    c += vec3(1., .96, .92) * gloss * .070 * smoothstep(.1, .9, q.y);
    float a = 1. - smoothstep(1. - aa, 1. + aa, r);
    gl_FragColor = vec4(mix(glow, c, a), mix(halo * .8, 1., a));
  }`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  gl.getExtension('OES_standard_derivatives');
  let prog;
  try {
    prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS.replace(/^#extension.*\n/, ''))); gl.linkProgram(prog); gl.useProgram(prog);
  } catch (e) { console.warn('globe', e); root.classList.add('no-gl'); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(prog, k), uRot = U('rot'), uR = U('R'), uHot = U('hot'), uPx = U('px');

  /* ---- vectors ---- */
  const vec = (lon, lat) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
  const slerp = (a, b, t) => { const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), s = Math.sin(w), x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s; return [0, 1, 2].map(i => a[i] * x + b[i] * y); };
  const home = vec(HOME.lon, HOME.lat), N = 64;
  CITIES.forEach((c, i) => {
    c.v = vec(c.lon, c.lat); c.t = i * .37;
    // sideways direction: square to the route, so neighbours fan out instead of sharing one line
    const s = [home[1] * c.v[2] - home[2] * c.v[1], home[2] * c.v[0] - home[0] * c.v[2], home[0] * c.v[1] - home[1] * c.v[0]], sl = Math.hypot(...s);
    c.arc = Array.from({ length: N + 1 }, (_, k) => { const t = k / N, w = Math.sin(Math.PI * t), p = slerp(home, c.v, t).map((x, q) => x + s[q] / sl * w * c.side), l = Math.hypot(...p); return p.map(x => x / l * (1 + w * c.lift)); });
  });

  /* ---- state ---- */
  let lon = -26 * RAD, lat = 20 * RAD, vLon = 0, tilt = 20 * RAD, hot = 0, hotT = 0, mx = 0, drag = null, S = 0, dpr = 1, on = false, raf = 0, last = 0, clock = 0;
  const ctx = ov.getContext('2d');
  function size() {
    const css = root.clientWidth; dpr = Math.min(2, devicePixelRatio || 1); S = Math.min(1200, Math.round(css * dpr)); dpr = S / css;
    [gl0, ov].forEach(c => { c.width = c.height = S; }); gl.viewport(0, 0, S, S); draw();
  }
  function project(p) {
    const cx = Math.cos(lon), sx = Math.sin(lon), x = p[0] * cx - p[2] * sx, z0 = p[0] * sx + p[2] * cx, cy = Math.cos(lat), sy = Math.sin(lat);
    const y = p[1] * cy - z0 * sy, z = p[1] * sy + z0 * cy, k = S / 2 * SPHERE;
    return { x: S / 2 + x * k, y: S / 2 - y * k, z, vis: z > 0 || x * x + y * y > 1 };
  }
  function label(txt, x, y, px, a, al) {
    ctx.textAlign = al || 'left';
    ctx.globalAlpha = a; ctx.font = `${px * dpr}px Anton, Impact, sans-serif`; try { ctx.letterSpacing = `${dpr}px`; } catch (e) { /* older browsers */ }
    ctx.lineJoin = 'round'; ctx.lineWidth = 4 * dpr; ctx.strokeStyle = 'rgba(12,12,14,.85)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#F5EFE6'; ctx.fillText(txt, x, y); ctx.globalAlpha = 1;
  }
  function draw() {
    if (!S) return;
    gl.uniform2f(uRot, lon, lat); gl.uniform1f(uR, SPHERE); gl.uniform1f(uHot, hot); gl.uniform1f(uPx, 2 / S); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.clearRect(0, 0, S, S); ctx.lineCap = 'round';
    const small = root.clientWidth < 420, en = document.documentElement.lang === 'en', near = small ? .8 : 1;
    CITIES.forEach(c => {
      const pts = c.arc.map(project);
      [['rgba(12,12,14,.55)', 5, []], ['#FFB08F', 2.2, [6, 7]]].forEach(([col, w, dash]) => {
        ctx.strokeStyle = col; ctx.lineWidth = w * dpr; ctx.setLineDash(dash.map(d => d * dpr)); ctx.lineDashOffset = -clock * 22 * dpr; ctx.beginPath(); let pen = false;
        pts.forEach(p => { if (p.vis) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }); ctx.stroke();
      });
      ctx.setLineDash([]);
      const f = (c.t % 1) * N, k = Math.floor(f), a = c.arc[k], b = c.arc[Math.min(N, k + 1)], pr = project([0, 1, 2].map(i => a[i] + (b[i] - a[i]) * (f - k)));
      if (pr.vis) {      // the parcel: an arrowhead pointing where it flies
        const q = project(b), d = Math.hypot(q.x - pr.x, q.y - pr.y) > .01 ? q : project(c.v), an = Math.atan2(d.y - pr.y, d.x - pr.x), u = 1.15 * dpr;
        ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(8 * u, 0); ctx.lineTo(-5.5 * u, 5.6 * u); ctx.lineTo(-2.6 * u, 0); ctx.lineTo(-5.5 * u, -5.6 * u); ctx.closePath();
        ctx.lineJoin = 'round'; ctx.fillStyle = '#E4572E'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6 * dpr; ctx.stroke(); ctx.fill(); ctx.restore();
      }
      const e = project(c.v), al = Math.max(0, Math.min(1, e.z * 5));
      if (al > 0) { ctx.globalAlpha = al; ctx.fillStyle = '#0C0C0E'; ctx.strokeStyle = '#FFB08F'; ctx.lineWidth = 2.2 * dpr; ctx.beginPath(); ctx.arc(e.x, e.y, 3.6 * dpr, 0, 7); ctx.fill(); ctx.stroke();
        const lx = e.x + c.dx * near * dpr, ly = e.y + c.dy * near * dpr; if (Math.hypot(c.dx, c.dy) > 21) { const g = 5 / Math.hypot(c.dx, c.dy); ctx.globalAlpha = al * .8; ctx.lineWidth = 1.1 * dpr; ctx.beginPath(); ctx.moveTo(e.x + (lx - e.x) * g, e.y + (ly - e.y) * g); ctx.lineTo(lx + (c.al ? 3 : -3) * dpr, ly - 4 * dpr); ctx.stroke(); }
        label(en && c.en || c.n, lx, ly, small ? 11 : 13, al, c.al); }
    });
    const h = project(home), al = Math.max(0, Math.min(1, h.z * 5));
    if (al > 0) {
      const p = (clock * .55) % 1; ctx.strokeStyle = '#E4572E'; ctx.lineWidth = 2 * dpr; ctx.globalAlpha = al * (1 - p); ctx.beginPath(); ctx.arc(h.x, h.y, (8 + p * 24) * dpr, 0, 7); ctx.stroke();
      ctx.globalAlpha = al; ctx.fillStyle = '#E4572E'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 * dpr; ctx.beginPath(); ctx.arc(h.x, h.y, 7 * dpr, 0, 7); ctx.fill(); ctx.stroke();
      label(HOME.n, h.x + 14 * dpr, h.y + 20 * dpr, small ? 16 : 20, al);
    }
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.documentElement.classList.contains('locked')) { last = now; return; }
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000 || 0)); last = now;
    if (!reduced) clock += dt;
    hot += (hotT - hot) * Math.min(1, dt * 6);
    if (!drag) {
      // slow down while the delivery routes face the visitor, move on quicker over the Pacific
      const face = (1 + Math.cos(lon + 30 * RAD)) / 2, idle = reduced ? 0 : .42 - .27 * face;
      const want = hotT && !reduced ? mx * 1.5 : idle;
      vLon += (want - vLon) * Math.min(1, dt * (hotT ? 3.5 : 1.6));
      lon += vLon * dt; lat += (tilt - lat) * Math.min(1, dt * 3);
    }
    if (!reduced) CITIES.forEach(c => { c.t += dt * c.speed; });
    draw();
  }
  function run(v) { if (v === on) return; on = v; cancelAnimationFrame(raf); if (v) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---- mouse and finger ---- */
  root.addEventListener('pointermove', e => {
    const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
    if (drag && drag.id === e.pointerId) {
      const k = 2 / (r.width * SPHERE), dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k, dt = Math.max(8, e.timeStamp - drag.t) / 1000;
      lon -= dx; lat = Math.max(-1.1, Math.min(1.1, lat + dy)); tilt = lat; vLon = Math.max(-6, Math.min(6, vLon * .5 - dx / dt * .5)); drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
    } else if (e.pointerType === 'mouse') { hotT = x * x + y * y < 1 ? 1 : 0; mx = x; tilt = (20 - y * 26) * RAD; }
  });
  root.addEventListener('pointerdown', e => { if (e.button) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; hotT = 1; vLon = 0; root.classList.add('is-held'); try { root.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
  const up = e => { if (!drag || drag.id !== e.pointerId) return; drag = null; root.classList.remove('is-held'); if (e.pointerType !== 'mouse') hotT = 0; if (e.pointerType !== 'mouse') setTimeout(() => { if (!drag) tilt = 20 * RAD; }, 1500); };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  root.addEventListener('pointerleave', () => { if (!drag) { hotT = 0; tilt = 20 * RAD; } });
  root.addEventListener('keydown', e => { const s = { ArrowLeft: -2.4, ArrowRight: 2.4 }[e.key]; if (s) { vLon = s; if (reduced) { lon += s * .1; } e.preventDefault(); } });

  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    root.classList.add('ready'); size(); new ResizeObserver(size).observe(root);
    new IntersectionObserver(es => run(es[es.length - 1].isIntersecting && !document.hidden), { rootMargin: '80px' }).observe(root);
  };
  img.onerror = () => root.classList.add('no-gl');
  gl0.addEventListener('webglcontextlost', () => { run(false); root.classList.add('no-gl'); });
  // only download the map when the visitor gets near the section
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); img.src = 'img/world.webp'; } }, { rootMargin: '900px' }); near.observe(root);
  window.FWGlobe = { get state() { return { lon: lon / RAD, lat: lat / RAD, vLon, on }; } };
})();

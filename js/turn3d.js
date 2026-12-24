/* FIT WEAR — jerseys that really turn.
   Each jersey has a small 3D body (img/products/3d/<id>.bin, made from its own front and back cutouts):
   the front photo is wrapped on one side, the back photo with the customer's name and number on the other.
   The canvas only covers the page while the jersey moves; at rest the normal, sharp picture is shown.
   No library. window.FW3D = { ok, stage(), can(p) } */
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI = Math.PI, base = 'img/products/';
  const probe = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  const ok = probe && !reduced;
  const can = p => ok && !!p && p.type === 'jersey' && !p.variants && !!(window.FWBacks || {})[p.id];

  /* ---------- what a jersey needs: body, two photos, fold map ---------- */
  const drawing = src => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = src; });
  const image = src => window.FWArt.pic(src);          // same loader as the page: nothing is fetched or decoded twice
  const store = new Map();
  function assets(p) {
    if (!store.has(p.id)) {
      const a = Promise.all([
        fetch(`${base}3d/${p.id}.bin`).then(r => { if (!r.ok) throw new Error('no body'); return r.arrayBuffer(); }).then(read),
        image(p.img), image(`${base}${p.id}-back.webp`), image(`${base}${p.id}-shade.webp`).then(shadeOf).catch(() => null),
        ...(p.scene ? ['f', 'b'].map(k => image(`${base}3d/${p.id}-${k}.webp`).then(shadeOf)) : [])          // photos with a room behind: what belongs to the figure
      ]).then(([mesh, front, back, shade, ...cut]) => ({ mesh, front, back, shade, cut }));
      a.catch(() => store.delete(p.id)); store.set(p.id, a);
      if (store.size > 14) store.delete(store.keys().next().value);
    }
    return store.get(p.id);
  }
  function read(buf) {
    const [nv, nt, fw, fh, bw, bh] = new Uint16Array(buf, 0, 6), d = new DataView(buf), v = new Float32Array(nv * 7);
    for (let i = 0, o = 12; i < nv; i++, o += 12) {
      for (let k = 0; k < 5; k++) v[i * 7 + k] = d.getUint16(o + k * 2, true) / 16;
      v[i * 7 + 5] = d.getInt8(o + 10) / 127; v[i * 7 + 6] = d.getInt8(o + 11) / 127;
    }
    return wall({ nv, nt, fw, fh, bw, bh, v, t: new Uint16Array(buf.slice(12 + nv * 12, 12 + nv * 12 + nt * 6)) });
  }
  /** a dark wall down the middle, inside the body: looking into one sleeve you must not see out of the other */
  function wall(m) {
    let top = 1e9, low = 0, x0 = 1e9, x1 = 0; const at = i => m.v.subarray(i * 7, i * 7 + 7);
    for (let i = 0; i < m.nv; i++) { const a = at(i); top = Math.min(top, a[1]); low = Math.max(low, a[1]); }
    for (let i = 0; i < m.nv; i++) { const a = at(i); if (a[1] > low - (low - top) * .25) { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); } }
    const cx = (x0 + x1) / 2, n = 22, rows = [];
    for (let r = 0; r <= n; r++) {
      const y = top + (low - top) * (.10 + .87 * r / n); let w = 0, s = [0, 0, 0, 0, 0];
      for (let i = 0; i < m.nv; i++) { const a = at(i), d = ((a[0] - cx) ** 2 + (a[1] - y) ** 2) / 1600; if (d < 9) { const k = Math.exp(-d) + 1e-4; w += k; for (let j = 0; j < 5; j++) s[j] += a[j] * k; } }
      if (w) rows.push(s.map(q => q / w));
    }
    const v = new Float32Array((m.nv + rows.length * 2) * 7), t = new Uint16Array((m.nt + (rows.length - 1) * 2) * 3); v.set(m.v); t.set(m.t);
    rows.forEach((r, i) => { const o = (m.nv + i * 2) * 7; v.set([r[0], r[1], r[2], r[3], 0, 3, 0], o); v.set([r[0], r[1], r[2], r[3], r[4] * .9, 3, 0], o + 7); if (i) { const a = m.nv + i * 2; t.set([a - 2, a - 1, a, a - 1, a + 1, a], (m.nt + (i - 1) * 2) * 3); } });
    m.nt += (rows.length - 1) * 2; m.v = v; m.t = t; return m;
  }
  // the fold map is a grey picture; the print needs it as transparency
  function shadeOf(img) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i]; x.putImageData(d, 0, 0); return c;
  }

  /* ---------- the print, as a picture ---------- */
  // an svg used as a picture cannot see the page's fonts, so the one it needs travels inside it
  const faces = {};
  function face(name, weight, query) {
    const k = name + weight;
    return faces[k] || (faces[k] = fetch(query).then(r => r.text()).then(async css => {
      const u = (css.match(/url\((https:[^)]+)\)/) || [])[1]; if (!u) return '';
      const b = await fetch(u).then(r => r.blob()); const data = await new Promise(y => { const f = new FileReader(); f.onload = () => y(f.result); f.readAsDataURL(b); });
      return `@font-face{font-family:"${name}";font-weight:${weight};src:url(${data})}`;
    }).catch(() => { delete faces[k]; return ''; }));
  }
  const fontFor = p => {
    const pr = window.FWPrint, n = pr && pr.fontOf && pr.fontOf(p.id);
    if (n) return face(n.f, n.w, pr.fontURL(n));
    if (p.print === 'psg-cup') return face('Bodoni Moda', 900, `https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@96,900&text=${encodeURIComponent(pr.CHARS)}`);
    return Promise.resolve('');
  };
  let bench = null;
  async function letters(p, side, name, num, fade) {
    const Art = window.FWArt;
    if (!bench) { bench = document.createElement('div'); bench.setAttribute('aria-hidden', 'true'); bench.style.cssText = 'position:fixed;left:-3000px;top:0;width:600px;height:700px;visibility:hidden;pointer-events:none'; document.body.appendChild(bench); }
    const box = document.createElement('div'); bench.appendChild(box);
    try {
      let css = '';
      if (side) {
        css = await fontFor(p); box.innerHTML = Art.printed(p) || '';
        if (window.FWPrint) await Promise.race([new Promise(y => { const n = window.FWPrint.fontOf(p.id); if (!n) return y(); window.FWPrint.loadFont(p.id, y); }), new Promise(y => setTimeout(y, 2500))]);
        Art.setPrint(box, name, num);
      } else { box.innerHTML = Art.front(p) || ''; Art.setFront(box, num); }
      const svg = box.querySelector('svg'); if (!svg) return null;
      if (fade) { const n = svg.querySelector('.pn'), k = svg.querySelector('.pk'); if (n) n.style.opacity = fade[0]; if (k) k.style.opacity = fade[1]; }
      const s = svg.cloneNode(true), pic = svg.querySelector('image'), w = +pic.getAttribute('width'), h = +pic.getAttribute('height');
      s.querySelectorAll('image,mask').forEach(n => n.remove()); s.querySelectorAll('[mask]').forEach(n => n.removeAttribute('mask'));
      s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h); s.removeAttribute('class');
      if (css) { const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; s.prepend(st); }
      const img = await drawing('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)));
      return { img, late: !!css };
    } finally { box.remove(); }
  }
  async function paint(p, a, side, name, num, fade) {
    const pic = side ? a.back : a.front, w = pic.naturalWidth, h = pic.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const print = (side ? (name || num !== '') : (num !== '' && num != null && window.FWArt.frontOf(p))) ? await letters(p, side, name, num, fade).catch(() => null) : null;
    const draw = () => {
      const x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(pic, 0, 0);
      const trim = () => { if (a.cut[side]) { x.globalCompositeOperation = 'destination-in'; x.drawImage(a.cut[side], 0, 0, w, h); x.globalCompositeOperation = 'source-over'; } };
      if (!print) { trim(); return; }
      if (!(side && a.shade)) { x.drawImage(print.img, 0, 0, w, h); trim(); return; }
      const l = document.createElement('canvas'); l.width = w; l.height = h; const y = l.getContext('2d'); y.drawImage(print.img, 0, 0, w, h); y.globalCompositeOperation = 'destination-in'; y.drawImage(a.shade, 0, 0, w, h); x.drawImage(l, 0, 0); trim();
    };
    draw(); return { c, draw, late: !!(print && print.late) };
  }

  /* ---------- drawing ---------- */
  const VS = `attribute vec2 f,b,n; attribute float z;
  uniform vec4 F,B; uniform vec4 size; uniform vec2 res; uniform vec4 cam; uniform float side,ang,lag,w,flare,H;
  varying vec2 uv, uo; varying vec3 N; varying float seam, deep;
  void main(){
    deep = step(2., n.x); vec2 q = mix(f*F.x+F.yz, b*B.x+B.yz, w); float d = clamp((q.y-F.w)/H, 0., 1.);
    float fl = 1. + flare*d*d; q.x *= fl; float Z = z*F.x*side*fl;
    float a = ang - lag*(.12+.88*d*d) - lag*.35*smoothstep(.45,1.1,abs(q.x)/H*2.);
    float c = cos(a), s = sin(a); vec3 m = vec3(n*(1.-deep), side*sqrt(max(0., 1.-dot(n,n))));
    N = vec3(m.x*c + m.z*s, m.y, -m.x*s + m.z*c);
    float X = q.x*c + Z*s, D = -q.x*s + Z*c, k = 1./(1. - D*cam.x);
    vec2 o = vec2(cam.y + X*k, cam.z + (q.y-cam.z)*k);
    gl_Position = vec4((o+cam.w)/res*vec2(2.,-2.)+vec2(-1.,1.), -D/(res.x*1.5), 1.);
    vec2 a1 = f/size.xy, a2 = vec2(1.-b.x/size.z, b.y/size.w); uv = side > 0. ? a1 : a2; uo = side > 0. ? a2 : a1;
    seam = 1. - smoothstep(0., .11*H*.62, z*F.x);
  }`;
  const FS = `precision highp float; varying vec2 uv, uo; varying vec3 N; varying float seam, deep; uniform sampler2D tex, oth; uniform float m;
  void main(){
    // where the two photos meet, each one fades into the other
    if (deep > .5) { vec3 b = texture2D(tex, uv, 7.).rgb; gl_FragColor = vec4(b*.10, 1.); return; }
    float k = seam*seam*m, inn = smoothstep(.10, .30, -N.z)*m; vec4 t = texture2D(tex, uv, k*2.6), o = texture2D(oth, uo, k*2.6); t = mix(t, o, .5*k*step(.6, o.a)); if (t.a < .04) discard;
    t = mix(t, vec4(t.rgb/max(t.a,.25), 1.), m);          // edge pixels of a cutout are half see-through: solid while it turns
    vec3 n = normalize(N), L = normalize(vec3(-.42,-.5,.76));
    float d = dot(n, L), l = (.52 + .62*max(d,0.) + .10*min(d,0.))/(.52 + .62*L.z);
    l *= mix(.74, 1., smoothstep(0., .62, abs(n.z)));
    float g = pow(max(dot(n, normalize(L+vec3(0.,0.,1.))), 0.), 20.);
    if (inn > 0.) t.rgb = mix(t.rgb, texture2D(tex, uv, 7.).rgb*.22, inn);      // the inside of the shirt: shadow, no print
    vec3 c = t.rgb*mix(1., l, m) + t.a*vec3(1.,.97,.92)*g*.075*m;
    gl_FragColor = vec4(c, t.a);
  }`;
  function engine() {
    const canvas = document.createElement('canvas'); canvas.className = 't3d'; canvas.setAttribute('aria-hidden', 'true');
    const o = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, powerPreference: 'high-performance' };
    const gl = canvas.getContext('webgl2', o) || canvas.getContext('webgl', o); if (!gl) return null;
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = {}; ['F', 'B', 'size', 'res', 'cam', 'side', 'ang', 'lag', 'w', 'flare', 'H', 'm', 'tex', 'oth'].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
    const vb = gl.createBuffer(), ib = gl.createBuffer(), tx = [gl.createTexture(), gl.createTexture()], an = gl.getExtension('EXT_texture_filter_anisotropic');
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    let mesh = null;
    return {
      canvas, gl,
      body(m) {
        mesh = m; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.t, gl.STATIC_DRAW);
        [['f', 2, 0], ['b', 2, 8], ['z', 1, 16], ['n', 2, 20]].forEach(([k, n, at]) => { const l = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, at); });
      },
      picture(i, c) {
        gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (two) { gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      },
      draw(s) {
        const M = mesh, turn = Math.abs(Math.sin(s.ang)), half = (1 - Math.cos(s.ang)) / 2, w = Math.min(1, Math.max(0, (half - .12) / .76));
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform4f(U.F, s.f.s, s.f.x, s.f.y, s.f.y); gl.uniform4f(U.B, s.b.s, -s.b.s * M.bw - s.b.x, s.b.y, 0); gl.uniform4f(U.size, M.fw, M.fh, M.bw, M.bh);
        gl.uniform2f(U.res, s.cw, s.ch); gl.uniform4f(U.cam, turn * turn * (3 - 2 * turn) / (s.W * 3.1), s.W / 2, s.f.y + M.fh * s.f.s * .46, s.pad);
        gl.uniform1f(U.ang, s.ang); gl.uniform1f(U.lag, s.lag); gl.uniform1f(U.w, w * w * (3 - 2 * w)); gl.uniform1f(U.flare, s.flare); gl.uniform1f(U.H, M.fh * s.f.s);
        gl.uniform1f(U.m, Math.min(1, turn / .4)); gl.uniform1i(U.tex, 0); gl.uniform1i(U.oth, 1);
        for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx[1 - i]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.uniform1f(U.side, i ? -1 : 1); gl.drawElements(gl.TRIANGLES, M.nt * 3, gl.UNSIGNED_SHORT, 0); }
      }
    };
  }

  /* ---------- a stage: one canvas that borrows the place of a picture ---------- */
  // where a photo of w x h really sits inside its box (css object-fit / svg preserveAspectRatio)
  const place = (w, h, W, H, cover, z = 1) => { const s = (cover ? Math.max : Math.min)(W / w, H / h) * z; return { s, x: -w * s / 2, y: cover ? (H - h * s) / 2 : 0 }; };
  function stage() {
    let en = null, cur = null, raf = 0, last = 0, job = 0, has = {}, slow = 0, frames = 0, sharp = Math.min(2, window.devicePixelRatio || 1);
    const S = { ang: 0, vel: 0, hem: 0, hv: 0, goal: null, from: 0, t: 0, T: 1, sway: 0 };
    const lead = (goal, T, sway = 0) => { S.goal = goal; S.from = S.ang; S.t = 0; S.T = T || .45 + .85 * Math.min(1.2, Math.abs(goal - S.ang) / PI); S.sway = sway; };
    const side = () => (Math.round(S.ang / PI) % 2 + 2) % 2;
    function measure() {
      const o = cur, a = o.box.getBoundingClientRect(), h = o.host.getBoundingClientRect(), z = o.host.offsetWidth ? h.width / o.host.offsetWidth : 1, M = o.a.mesh, c = en.canvas;
      const W = o.box.offsetWidth, H = o.box.offsetHeight, pad = o.cover ? 0 : Math.round(Math.max(W, H) * .09);
      o.v = { W, H, pad, cw: W + pad * 2, ch: H + pad * 2, f: place(M.fw, M.fh, W, H, o.cover), b: place(M.bw, M.bh, W, H, o.cover, window.FWArt.backSize(o.p)) };
      const L = o.at ? o.at(o.box, o.host) : { x: (a.left - h.left) / z + o.host.scrollLeft, y: (a.top - h.top) / z + o.host.scrollTop };
      c.style.left = L.x - o.host.clientLeft - pad + 'px'; c.style.top = L.y - o.host.clientTop - pad + 'px'; c.style.width = o.v.cw + 'px'; c.style.height = o.v.ch + 'px';
      const w = Math.round(o.v.cw * sharp), g = Math.round(o.v.ch * sharp); if (c.width !== w || c.height !== g) { c.width = w; c.height = g; }
    }
    function render() { const lag = S.ang - S.hem; en.draw({ ...cur.v, ang: S.ang, lag: Math.max(-.62, Math.min(.62, lag)), flare: Math.min(.05, Math.abs(S.vel) * .009) }); }
    function step(dt) {
      if (S.goal == null) S.vel *= Math.exp(-dt * 7);
      else {
        // the shirt is led along a soft path (slow start, slow landing) and follows it like something with weight
        S.t += dt; const u = Math.min(1, S.t / S.T), aim = S.sway ? S.goal + S.sway * Math.exp(-1.9 * S.t) * Math.sin(3.7 * S.t) * Math.min(1, (S.T - Math.min(S.T, S.t)) * 3) : S.from + (S.goal - S.from) * u * u * (3 - 2 * u);
        S.vel += ((aim - S.ang) * 130 - S.vel * 21) * dt; S.ang += S.vel * dt;
      }
      S.hv += ((S.ang - S.hem) * 95 - S.hv * 8.5) * dt; S.hem += S.hv * dt;      // the bottom of the shirt follows a little late and swings
    }
    function tick(now) {
      raf = 0; if (!cur) return;
      let dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
      if (dt > .03 && ++slow > 14 && sharp > 1 && frames > 10) { sharp = 1; slow = 0; en.canvas.classList.add('lite'); measure(); }
      frames++;
      for (; dt > 0; dt -= .008) step(Math.min(.008, dt));
      render();
      if (S.goal != null && S.t >= S.T && Math.abs(S.goal - S.ang) < .0025 && Math.abs(S.vel) < .03 && Math.abs(S.ang - S.hem) < .006 && Math.abs(S.hv) < .06) { rest(); return; }
      raf = requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden && cur && cur.live && S.goal != null) { S.ang = S.goal; rest(); } });
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function rest() {
      S.ang = S.hem = side() * PI; S.vel = S.hv = 0; S.goal = null; render(); const o = cur, flat = o.onrest ? o.onrest(side()) : 0;
      // the canvas stays until the still picture under it is whole
      if (!o.stay) Promise.race([Promise.resolve(flat).catch(() => 0), new Promise(r => setTimeout(r, 4000))]).then(() => { if (cur === o && !raf && S.goal == null) end(true); });
    }
    function end(soft) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; } job++; const o = cur; cur = null; if (!o) return;
      o.host.classList.remove('t3d-on'); const c = en.canvas; if (!o.live || !soft) { c.remove(); return; }
      c.classList.add('bye'); setTimeout(() => { if (!cur || !cur.live) c.remove(); c.classList.remove('bye'); }, 180);
    }
    async function texts(o) {
      const j = ++o.tj, fk = [o.p.id, o.fnum, o.fnum ? o.fade[1] : 1].join('|'), bk = [o.p.id, o.name, o.num, o.fade].join('|');      // pictures already on the card are not painted again
      const [f, b] = await Promise.all([has.f === fk ? null : paint(o.p, o.a, 0, '', o.fnum, o.fade), has.b === bk ? null : paint(o.p, o.a, 1, o.name, o.num, o.fade)]);
      if (cur !== o || j !== o.tj || !en) return false;
      if (f) { en.picture(0, f.c); has.f = fk; } if (b) { en.picture(1, b.c); has.b = bk; }
      if (b && b.late) setTimeout(() => { if (cur === o && j === o.tj) { b.draw(); en.picture(1, b.c); } }, 90);   // Safari paints an embedded font on the second go
      return true;
    }
    return {
      get active() { return !!cur; }, get side() { return side(); }, get moving() { return !!raf; }, get shown() { return !!(cur && cur.live); }, prepare: p => (can(p) ? (fontFor(p), assets(p).catch(() => 0)) : 0), S,
      /** take over a picture. o: host (positioned parent), box (where the picture sits), p, side, name, num, fnum, cover, bg, onrest(side), stay */
      async start(o) {
        const j = ++job; let a; try { a = await assets(o.p); } catch (e) { return false; }
        if (j !== job) return false;
        if (!en) { try { en = engine(); has = {}; } catch (e) { en = null; } if (!en) return false; en.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); const o = cur; end(); en = null; has = {}; if (o && o.onlost) o.onlost(); }); }
        if (cur) end();
        cur = Object.assign({ tj: 0, name: '', num: '', fnum: '', fade: [1, 1] }, o, { a }); const me = cur; en.body(a.mesh);
        // a name typed meanwhile starts the painting again: wait for the latest one
        try { while (!(await texts(me))) if (cur !== me) return false; } catch (e) { if (cur === me) end(); return false; }
        if (cur !== me || !en) return false;
        S.ang = S.hem = (o.side ? 1 : 0) * PI; S.vel = S.hv = 0; S.goal = null; const c = en.canvas; c.className = 't3d ' + (o.cls || ''); c.style.backgroundImage = o.bg ? `url(${o.bg})` : '';
        o.host.appendChild(c); measure(); render(); o.host.classList.add('t3d-on'); me.live = true; return true;
      },
      /** turn to a side; keeps going the same way round when it is standing still */
      turn(to) {
        if (!cur) return; const now = S.goal != null ? S.goal : S.ang, n = Math.round(now / PI);
        let g = n * PI; if (((n % 2) + 2) % 2 !== to) { const still = Math.abs(S.vel) < .2; g = (still ? Math.round(S.ang / PI) : n) * PI + ((still || S.vel > 0) ? PI : -PI); if (((Math.round(g / PI) % 2) + 2) % 2 !== to) g += PI; }
        lead(g); run();
      },
      hold() { if (!cur) return; S.goal = null; S.vel = 0; run(); },
      by(d, dt) { if (!cur) return; S.ang += d; const v = d / Math.max(.008, dt); S.vel += (Math.max(-9, Math.min(9, v)) - S.vel) * .35; run(); },
      drop() { if (!cur) return; lead(Math.round((S.ang + S.vel * .22) / PI) * PI); run(); },
      text(name, num, fnum, fade) { if (!cur) return; cur.name = name; cur.num = num; if (fnum != null) cur.fnum = fnum; if (fade) cur.fade = fade; texts(cur).catch(() => 0); },
      /** a little push: the shirt swings on its hanger and comes back */
      nudge(a) { if (!cur) return; lead(Math.round(S.ang / PI) * PI, 2.3, a); run(); },
      /** let go: turn back to the front, then hand the place back */
      leave() { if (!cur) return; cur.stay = false; this.turn(0); },
      get host() { return cur && cur.host; },
      /** finish at once (the jersey left the screen) */
      settle() { if (!cur) return; if (!cur.live) { end(); return; } if (raf) { cancelAnimationFrame(raf); raf = 0; } if (S.goal != null) S.ang = S.goal; rest(); },
      at(angle) { if (!cur) return; if (raf) { cancelAnimationFrame(raf); raf = 0; } S.goal = null; S.vel = S.hv = 0; S.ang = S.hem = angle; render(); },
      end
    };
  }
  window.FW3D = { ok, can, stage, assets };
})();

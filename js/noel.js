/* FIT WEAR — falling snow. One small canvas, about 30 images a second, asleep whenever nobody can see it */
(function () {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('xmas') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'); if (!x) return;
  c.className = 'nx-snow'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  let W = 0, H = 0, flakes = [], last = 0, y0 = scrollY, raf = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  function size() {
    const w = innerWidth, h = innerHeight; if (w === W && h <= H) return;       // the phone's address bar coming and going is not a new screen
    W = c.width = w; H = c.height = h; const n = w < 700 ? 38 : 80;
    flakes = Array.from({ length: n }, () => { const z = Math.random(); return { x: R(0, W), y: R(0, H), r: .9 + z * 2.3, v: 22 + z * 46, s: R(.4, 1.1), p: R(0, 6.3), z }; });
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); if (now - last < 30) return;
    const dt = Math.min(.08, (now - last) / 1000); last = now;
    const dy = Math.max(-80, Math.min(80, scrollY - y0)); y0 = scrollY;
    if (root.classList.contains('locked')) return;           // a product or the cart is open
    x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; x.strokeStyle = 'rgba(70,90,110,.25)'; x.lineWidth = .6;
    for (const f of flakes) {
      f.p += dt * f.s; f.y += f.v * dt - dy * (.12 + f.z * .3); f.x += Math.sin(f.p) * 14 * dt;      // scrolling carries the snow along, near flakes more
      if (f.y > H + 6) { f.y = -6; f.x = R(0, W); } else if (f.y < -8) { f.y = H + 4; f.x = R(0, W); }
      x.globalAlpha = .35 + f.z * .5; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.3); x.fill(); x.stroke();
    }
  }
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', run); run();
})();

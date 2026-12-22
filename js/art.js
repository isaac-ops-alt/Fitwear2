/* =========================================================
   FIT WEAR — product art engine
   Draws jerseys, boots and gear as crisp SVG from a few colours,
   so every product has a consistent visual until real photos exist.
   A product can also carry `img` / `imgBack` (photo paths) — the shop
   uses the photo instead of the drawing when present.
   ========================================================= */
(function () {
  let uid = 0;

  const BODY = 'M112,18 C124,38 176,38 188,18 L236,32 C252,50 270,72 284,96 L250,128 L218,108 L220,296 C190,306 110,306 80,296 L82,108 L50,128 L16,96 C30,72 48,50 64,32 Z';
  const BODY_SL = 'M112,18 C124,38 176,38 188,18 L222,28 C212,54 212,84 222,110 L220,296 C190,306 110,306 80,296 L78,110 C88,84 88,54 78,28 Z';
  const SLV_L = 'M64,32 C48,50 30,72 16,96 L50,128 L84,106 C86,80 82,52 74,30 Z';
  const SLV_R = 'M236,32 C252,50 270,72 284,96 L250,128 L216,106 C214,80 218,52 226,30 Z';

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lum(h) {
    const [r, g, b] = hexToRgb(h).map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function shade(h, amt) {
    const [r, g, b] = hexToRgb(h);
    const f = c => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const ink = h => (lum(h) > 0.45 ? '#141414' : '#FFFFFF');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function pattern(a, id) {
    const c1 = a.c1, c2 = a.c2 || shade(a.c1, -0.25), c3 = a.c3 || ink(a.c1);
    let s = `<rect width="300" height="320" fill="${c1}"/>`;
    switch (a.p) {
      case 'stripes': {
        const w = a.w || 26;
        for (let x = 150 - w / 2 - 6 * w; x < 300; x += 2 * w) s += `<rect x="${x}" y="0" width="${w}" height="320" fill="${c2}"/>`;
        break;
      }
      case 'thin':
        for (let x = 6; x < 300; x += 16) s += `<rect x="${x}" y="0" width="3" height="320" fill="${c2}"/>`;
        break;
      case 'hoops':
        for (let y = 40; y < 320; y += 52) s += `<rect x="0" y="${y}" width="300" height="26" fill="${c2}"/>`;
        break;
      case 'halves':
        s += `<rect x="150" y="0" width="150" height="320" fill="${c2}"/>`;
        break;
      case 'diag':
        s += `<polygon points="0,330 310,0 310,330" fill="${c2}"/>`;
        break;
      case 'sash':
        s += `<rect x="-60" y="138" width="440" height="46" fill="${c2}" transform="rotate(48 150 160)"/>`;
        break;
      case 'band':
        s += `<rect x="114" y="0" width="72" height="320" fill="${c3}"/><rect x="120" y="0" width="60" height="320" fill="${c2}"/>`;
        break;
      case 'chest':
        s += `<rect x="0" y="96" width="300" height="34" fill="${c2}"/><rect x="0" y="134" width="300" height="6" fill="${c3}"/>`;
        break;
      case 'checker': {
        const q = 26;
        for (let y = 0; y < 320; y += q) for (let x = 0; x < 300; x += q)
          if (((x / q) + (y / q)) % 2 === 0) s += `<rect x="${x}" y="${y}" width="${q}" height="${q}" fill="${c2}"/>`;
        break;
      }
      case 'gradient':
        s = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="300" height="320" fill="url(#g${id})"/>`;
        break;
      case 'shards':
        s += `<g fill="${c2}" opacity=".9"><polygon points="0,140 92,92 150,170 58,236 0,214"/><polygon points="150,58 262,18 300,112 206,176"/><polygon points="118,246 224,188 300,262 300,330 150,330"/></g>`;
        break;
      case 'sides':
        s += `<rect x="80" y="100" width="20" height="220" fill="${c2}"/><rect x="200" y="100" width="20" height="220" fill="${c2}"/>`;
        break;
      case 'waves':
        for (let y = 30; y < 330; y += 40) s += `<path d="M0,${y} C50,${y - 18} 100,${y + 18} 150,${y} S250,${y - 18} 300,${y} L300,${y + 14} C250,${y + 32} 200,${y - 4} 150,${y + 14} S50,${y + 32} 0,${y + 14} Z" fill="${c2}" opacity=".85"/>`;
        break;
    }
    return s;
  }

  /** jersey(art, {view:'front'|'back', name, number, abbr}) */
  function jersey(a, o = {}) {
    const id = ++uid;
    const view = o.view || 'front';
    const body = a.sl ? BODY_SL : BODY;
    const c3 = a.c3 || ink(a.c1);
    const numCol = a.n || ink(a.c1);
    let g = '';
    g += `<defs>
      <clipPath id="c${id}"><path d="${body}"/></clipPath>
      <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".30"/><stop offset=".22" stop-color="#000" stop-opacity="0"/>
        <stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/>
      </linearGradient>
      <radialGradient id="hl${id}" cx=".5" cy=".18" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <pattern id="m${id}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#000" opacity=".07"/></pattern>
    </defs>`;
    g += `<g clip-path="url(#c${id})">${pattern(a, id)}`;
    if (a.s && !a.sl) g += `<path d="${SLV_L}" fill="${a.s}"/><path d="${SLV_R}" fill="${a.s}"/>`;
    if (!a.sl) g += `<path d="M18,97 L49,126" stroke="${c3}" stroke-width="8"/><path d="M282,97 L251,126" stroke="${c3}" stroke-width="8"/>`;
    else g += `<path d="M78,28 C88,54 88,84 78,110" fill="none" stroke="${c3}" stroke-width="8"/><path d="M222,28 C212,54 212,84 222,110" fill="none" stroke="${c3}" stroke-width="8"/>`;
    g += `<rect width="300" height="320" fill="url(#m${id})"/>`;
    g += `<path d="M150,46 C140,120 160,200 148,300" stroke="#000" stroke-opacity=".06" stroke-width="10" fill="none"/>`;
    g += `<rect width="300" height="320" fill="url(#sh${id})"/><rect width="300" height="320" fill="url(#hl${id})"/>`;
    g += `</g>`;
    // collar
    if (view === 'front') g += `<path d="M112,18 C124,38 176,38 188,18" fill="none" stroke="${c3}" stroke-width="7" stroke-linecap="round"/>`;
    else g += `<path d="M112,18 C126,27 174,27 188,18" fill="none" stroke="${c3}" stroke-width="7" stroke-linecap="round"/>`;
    g += `<path d="${body}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/>`;

    if (view === 'front') {
      const crest = a.crest || c3;
      g += `<g transform="translate(178,62)"><path d="M0,0 H26 V14 C26,24 13,31 13,31 C13,31 0,24 0,14 Z" fill="${crest}" stroke="#000" stroke-opacity=".25"/>`;
      if (o.abbr) g += `<text x="13" y="16" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-weight="800" font-size="7.5" fill="${ink(crest)}">${esc(o.abbr)}</text>`;
      if (a.star) g += `<path d="M13,-12 l2.4,5 5.4,.6 -4,3.7 1.1,5.3 -4.9,-2.7 -4.9,2.7 1.1,-5.3 -4,-3.7 5.4,-.6 Z" fill="${a.star}"/>`;
      g += `</g>`;
      g += `<path d="M98,76 l8,-8 8,8" fill="none" stroke="${c3}" stroke-width="3.2" stroke-linejoin="round"/>`;
      if (a.front) g += `<text x="150" y="${a.sl ? 196 : 190}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" letter-spacing="3" fill="${c3}" opacity=".9">${esc(a.front)}</text>`;
    } else {
      const name = (o.name || '').toUpperCase().slice(0, 14);
      const num = String(o.number ?? '').slice(0, 2);
      const stroke = lum(numCol) > 0.45 ? shade(a.c1, -0.45) : shade(a.c1, 0.35);
      if (name) {
        const tl = name.length > 9 ? ` textLength="${Math.min(170, name.length * 15)}" lengthAdjust="spacingAndGlyphs"` : '';
        g += `<text x="150" y="88" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="25" letter-spacing="3" fill="${numCol}" stroke="${stroke}" stroke-width="1.2" paint-order="stroke"${tl}>${esc(name)}</text>`;
      }
      if (num !== '') g += `<text x="150" y="232" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="128" fill="${numCol}" stroke="${stroke}" stroke-width="3" paint-order="stroke">${esc(num)}</text>`;
    }
    return `<svg class="art art-jersey" viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${g}</svg>`;
  }

  /** boot(art) — side profile, toe right */
  function boot(a, o = {}) {
    const id = ++uid;
    const c1 = a.c1, c2 = a.c2 || '#fff', c3 = a.c3 || shade(c1, -0.5), sole = a.sole || c2;
    const studs = a.tf
      ? Array.from({ length: 22 }, (_, i) => `<rect x="${44 + i * 11.2}" y="146" width="6" height="7" rx="2.5" fill="${shade(sole, -0.15)}"/>`).join('')
      : [52, 84, 128, 186, 218, 250, 278].map(x => `<path d="M${x - 7},146 L${x + 7},146 L${x + 4},${a.sg ? 162 : 158} L${x - 4},${a.sg ? 162 : 158} Z" fill="${shade(sole, -0.12)}"/>`).join('');
    const g = `<defs>
      <linearGradient id="bg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c1, 0.18)}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${shade(c1, -0.3)}"/></linearGradient>
      <pattern id="bt${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="7" height="7" fill="none"/><circle cx="3.5" cy="3.5" r="1.1" fill="#000" opacity=".1"/></pattern>
      <clipPath id="bc${id}"><path d="M30,120 C28,96 40,70 70,60 L110,52 C122,40 140,30 160,34 L176,40 C200,60 240,78 276,92 C296,100 304,112 300,124 C298,130 290,134 280,134 L40,136 C34,134 30,128 30,120 Z"/></clipPath>
    </defs>
    <ellipse cx="166" cy="170" rx="138" ry="9" fill="#000" opacity=".22"/>
    <path d="M70,60 C64,40 72,22 92,18 L148,20 C154,24 158,30 160,34 C140,30 122,40 110,52 Z" fill="${c3}"/>
    <path d="M78,26 L146,24" stroke="#fff" stroke-opacity=".15" stroke-width="3"/>
    <g clip-path="url(#bc${id})">
      <rect width="320" height="180" fill="url(#bg${id})"/><rect width="320" height="180" fill="url(#bt${id})"/>
      <path d="M50,128 C110,110 196,82 276,98 C210,102 140,124 64,140 Z" fill="${c2}"/>
      <path d="M28,124 C26,100 34,80 52,70 L64,124 Z" fill="${shade(c1, -0.35)}"/>
      ${a.laces === false ? '' : [0, 1, 2, 3, 4].map(i => `<path d="M${172 + i * 15},${46 + i * 7} l9,-6" stroke="${c3}" stroke-width="3.2" stroke-linecap="round"/>`).join('')}
    </g>
    <path d="M30,120 C28,96 40,70 70,60 L110,52 C122,40 140,30 160,34 L176,40 C200,60 240,78 276,92 C296,100 304,112 300,124 C298,130 290,134 280,134 L40,136 C34,134 30,128 30,120 Z" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
    <path d="M34,134 L292,132 C296,138 290,145 280,145 L44,147 C36,147 32,140 34,134 Z" fill="${sole}"/>
    ${studs}`;
    return `<svg class="art art-boot" viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${g}</svg>`;
  }

  function gear(a) {
    const id = ++uid;
    const c1 = a.c1, c2 = a.c2 || '#fff', c3 = a.c3 || '#111';
    let g = '';
    switch (a.kind) {
      case 'shin': {
        const one = (tx, rot) => `<g transform="translate(${tx},26) rotate(${rot} 50 80)">
          <path d="M8,14 C8,2 92,2 92,14 L94,118 C94,156 6,156 6,118 Z" fill="url(#sg${id})" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
          <path d="M22,40 L78,40 L70,128 C60,140 40,140 30,128 Z" fill="${c2}" opacity=".9"/>
          <path d="M8,22 L92,22" stroke="${c3}" stroke-width="9"/>
          <circle cx="50" cy="84" r="11" fill="${c1}" stroke="${c3}" stroke-width="3"/>
          <path d="M45,78 h10 M45,78 v13 M45,84 h8" stroke="${c3}" stroke-width="3" stroke-linecap="round"/>
        </g>`;
        g = `<defs><linearGradient id="sg${id}" x1="0" x2="1"><stop offset="0" stop-color="${shade(c1, -0.25)}"/><stop offset=".5" stop-color="${shade(c1, 0.15)}"/><stop offset="1" stop-color="${shade(c1, -0.3)}"/></linearGradient></defs>
        <ellipse cx="160" cy="190" rx="110" ry="8" fill="#000" opacity=".2"/>${one(58, -7)}${one(160, 7)}`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
      case 'gloves': {
        const hand = `<path d="M30,176 L30,112 C26,100 20,72 22,52 C23,42 36,42 37,52 L41,92 L43,36 C44,25 58,25 59,36 L60,88 L64,30 C65,19 79,19 80,30 L81,88 L85,40 C86,29 100,29 101,40 L102,104 L112,84 C119,73 132,80 127,92 L108,136 C104,150 102,160 102,176 Z" fill="url(#gg${id})" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
          <path d="M42,96 L100,96" stroke="${c2}" stroke-width="10" opacity=".95"/>
          <rect x="26" y="150" width="80" height="34" rx="6" fill="${c3}"/><rect x="26" y="158" width="80" height="6" fill="${c2}"/>`;
        g = `<defs><linearGradient id="gg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c1, 0.15)}"/><stop offset="1" stop-color="${shade(c1, -0.2)}"/></linearGradient></defs>
        <ellipse cx="160" cy="194" rx="110" ry="6" fill="#000" opacity=".2"/>
        <g transform="translate(36,4) rotate(-8 66 100)">${hand}</g><g transform="translate(284,4) scale(-1,1) rotate(-8 66 100)">${hand}</g>`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
      case 'socks': {
        const sock = `<path d="M20,0 L76,0 L76,128 C76,140 84,146 104,150 C126,154 132,170 126,184 C122,194 110,196 96,194 L36,186 C22,184 20,170 20,160 Z" fill="${c1}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
          <rect x="20" y="0" width="56" height="20" fill="${c2}"/><rect x="20" y="26" width="56" height="7" fill="${c2}"/><rect x="20" y="38" width="56" height="4" fill="${c3}"/>
          <path d="M96,152 C122,154 132,170 126,184 C122,194 110,196 96,194 C102,182 102,164 96,152 Z" fill="${c2}"/>
          ${a.grip ? [0, 1, 2, 3].map(i => `<circle cx="${44 + i * 14}" cy="${178 + (i % 2) * 4}" r="3" fill="${c2}"/>`).join('') : ''}`;
        g = `<ellipse cx="160" cy="196" rx="110" ry="5" fill="#000" opacity=".2"/><g transform="translate(70,-2)">${sock}</g><g transform="translate(140,4)" opacity=".96">${sock}</g>`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
      case 'ball': {
        const pent = (cx, cy, r, rot) => {
          let p = '';
          for (let i = 0; i < 5; i++) { const t = (rot + i * 72) * Math.PI / 180; p += `${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)} `; }
          return `<polygon points="${p}" fill="${c2}"/>`;
        };
        g = `<defs><radialGradient id="bl${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${shade(c1, -0.45)}"/></radialGradient><clipPath id="bk${id}"><circle cx="160" cy="98" r="84"/></clipPath></defs>
        <ellipse cx="160" cy="192" rx="80" ry="7" fill="#000" opacity=".25"/>
        <circle cx="160" cy="98" r="84" fill="url(#bl${id})"/>
        <g clip-path="url(#bk${id})">${pent(160, 98, 26, -90)}${pent(92, 62, 24, 0)}${pent(228, 62, 24, 180)}${pent(108, 162, 24, -40)}${pent(214, 162, 24, 220)}
          <path d="M160,72 L160,30 M137,90 L104,74 M183,90 L216,74 M146,118 L120,150 M174,118 L200,150" stroke="${c3}" stroke-width="3" opacity=".7"/>
          <path d="M76,98 C120,140 200,140 244,98" stroke="${c3}" stroke-opacity=".25" stroke-width="2" fill="none"/></g>
        <circle cx="160" cy="98" r="84" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
      case 'slides': {
        const one = (tx, rot) => `<g transform="translate(${tx},34) rotate(${rot} 55 70)">
          <path d="M10,40 C10,8 100,8 100,40 L104,120 C104,146 6,146 6,120 Z" fill="${c1}" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
          <path d="M18,44 C18,20 92,20 92,44 L94,112 C94,132 16,132 16,112 Z" fill="${shade(c1, 0.12)}"/>
          <path d="M4,36 C30,16 80,16 106,36 L108,74 C80,60 30,60 2,74 Z" fill="${c2}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
          <path d="M30,44 h50" stroke="${c3}" stroke-width="5" stroke-linecap="round"/>
        </g>`;
        g = `<ellipse cx="160" cy="186" rx="120" ry="8" fill="#000" opacity=".22"/>${one(46, -8)}${one(164, 8)}`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
      case 'bag':
      default: {
        g = `<defs><linearGradient id="bb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c1, 0.12)}"/><stop offset="1" stop-color="${shade(c1, -0.25)}"/></linearGradient></defs>
        <ellipse cx="160" cy="186" rx="130" ry="8" fill="#000" opacity=".22"/>
        <path d="M110,70 C110,30 210,30 210,70" fill="none" stroke="${c3}" stroke-width="12" stroke-linecap="round"/>
        <rect x="40" y="66" width="240" height="114" rx="40" fill="url(#bb${id})" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
        <rect x="40" y="110" width="240" height="10" fill="${c2}"/>
        <path d="M70,82 L250,82" stroke="${c3}" stroke-width="3" stroke-dasharray="7 6" opacity=".6"/>
        <circle cx="160" cy="146" r="17" fill="none" stroke="${c2}" stroke-width="3"/>
        <path d="M154,138 h12 M154,138 v16 M154,146 h10" stroke="${c2}" stroke-width="3.4" stroke-linecap="round"/>`;
        return `<svg class="art art-gear" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
      }
    }
  }

  /** Fit Wear mark: broken ring + F */
  function logoMark(cls = '') {
    return `<svg class="fw-mark ${cls}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path class="fw-ring" d="M32,4 A28,28 0 0 1 60,32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <path class="fw-ring" d="M60,32 A28,28 0 0 1 32,60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
      <path class="fw-ring" d="M32,60 A28,28 0 0 1 4,32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <path class="fw-ring" d="M4,32 A28,28 0 0 1 32,4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
      <path class="fw-f" d="M24,18 H42 V24 H31 V30 H40 V36 H31 V46 H24 Z" fill="var(--ember)"/>
    </svg>`;
  }

  /** Real-photo back with a live name/number print. null when we have no photo back for this product.
      The fold map (…-shade.webp) masks the print so it dips into the fabric's creases. */
  const patterned = ['ars-a', 'bar-h', 'mil-h', 'int-h', 'atm-h', 'liv-3', 'psg-3'];
  function printed(p, o = {}) {
    const m = (window.FWBacks || {})[p.id];
    if (!m) return null;
    const [w, h, cx, off] = m, id = ++uid, x = (w * cx).toFixed(1), body = h * (1 - off);
    const col = p.art.n || ink(p.art.c1), y0 = h * off;
    const edge = patterned.includes(p.id) ? ` stroke="${lum(col) > .4 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.75)'}" stroke-width="${(h * .005).toFixed(1)}" paint-order="stroke" stroke-linejoin="round"` : '';
    const base = `img/products/${p.id}`;
    return `<svg class="art art-photo art-print" data-print="${p.id}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
      <defs><mask id="pm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" style="mask-type:luminance"><rect width="${w}" height="${h}" fill="#fff"/><image href="${base}-shade.webp" width="${w}" height="${h}" preserveAspectRatio="none"/></mask></defs>
      <image href="${base}-back.webp" width="${w}" height="${h}"/>
      <g mask="url(#pm${id})" fill="${col}" text-anchor="middle" font-family="Anton,Impact,sans-serif"${edge}>
        <text class="pn" x="${x}" y="${(y0 + body * .205).toFixed(1)}" data-max="${(w * .42).toFixed(1)}" font-size="${(body * .072).toFixed(1)}" letter-spacing="${(body * .006).toFixed(1)}"></text>
        <text class="pk" x="${x}" y="${(y0 + body * .53).toFixed(1)}" font-size="${(body * .35).toFixed(1)}"></text>
      </g></svg>`;
  }
  function setPrint(root, name, number) {
    const svg = root && root.querySelector('.art-print'); if (!svg) return false;
    const n = svg.querySelector('.pn'), k = svg.querySelector('.pk');
    n.textContent = (name || '').toUpperCase(); k.textContent = number == null ? '' : String(number);
    n.removeAttribute('textLength'); n.removeAttribute('lengthAdjust');
    const max = +n.dataset.max; let len = 0; try { len = n.getComputedTextLength(); } catch (e) { /* not rendered yet */ }
    if (len > max || (!len && n.textContent.length > 9)) { n.setAttribute('textLength', max); n.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    return true;
  }

  /** Product art (photo if provided, otherwise drawn) */
  function product(p, o = {}) {
    const back = o.view === 'back';
    const photo = back ? p.imgBack : (p.variantImg && p.variantImg[o.variant || 0]) || p.img;
    if (photo) return `<img class="art art-photo" src="${esc(photo)}" alt="" loading="lazy" decoding="async">`;
    if (p.type === 'jersey') return jersey(p.art, { view: o.view, name: o.name, number: o.number, abbr: p.abbr });
    if (p.type === 'boots') return boot(p.art, o);
    return gear(p.art);
  }

  window.FWArt = { jersey, boot, gear, logoMark, product, printed, setPrint, shade, lum, ink };
})();

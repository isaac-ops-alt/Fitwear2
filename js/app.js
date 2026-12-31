/* =========================================================
   FIT WEAR — app
   ========================================================= */
(function () {
  'use strict';
  const { store, products, leagues, sizes: SIZES } = window.FW;
  const Art = window.FWArt;
  const I18N = window.FWi18n;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- storage (never trusted to exist) ---------- */
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  /* ---------- state ---------- */
  let lang = ls.get('fw-lang', 'fr'); // French first — EN via the toggle
  if (!I18N[lang]) lang = 'fr';
  let cart = [];   // read and checked by readCart() at boot
  const readFavs = () => { const v = ls.get('fw-favs', []); return Array.isArray(v) ? [...new Set(v)].filter(id => byId(id)) : []; };
  let favs = readFavs();
  const filt = { type: 'all', league: 'all', sub: 'all', q: '', sort: 'pop', shown: 0 };
  const PAGE = () => (innerWidth < 700 ? 10 : 16);

  function byId(id) { return products.find(p => p.id === id); }
  const t = (k, ...a) => { const v = (I18N[lang] && I18N[lang][k]) ?? I18N.fr[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
  const tx = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] ?? v.fr) : v);
  const money = n => (cur === 'XAF' ? fcfa(n) : foreign(n));
  /* currency by country: Cameroon FCFA, Schengen euro, UK pound, Canada its dollar, China yuan, everywhere else US dollar.
     The host tells the country (/api/geo); until it answers, last visit's country or the device's clock is used. The visitor's own choice always wins.
     To see another country's prices: ?pays=FR (two letters) at the end of the address */
  const CUR = { XAF: 'FCFA', EUR: '€', GBP: '£', USD: '$', CAD: 'CA$', CNY: 'CN¥' };
  // Schengen, then the other places that use the euro every day
  const EURO = 'AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH IE CY MC AD SM VA GP MQ GF RE YT PM BL MF'.split(' ');
  const curOf = c => (c === 'CM' ? 'XAF' : c === 'CA' ? 'CAD' : c === 'CN' ? 'CNY' : ['GB', 'GG', 'JE', 'IM'].includes(c) ? 'GBP' : EURO.includes(c) ? 'EUR' : 'USD');
  const country2 = c => { const v = String(c || '').toUpperCase(); return /^[A-Z]{2}$/.test(v) ? v : ''; };
  function clockCountry() {
    let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }
    if (!z || /^(UTC|Etc\/.*|Africa\/(Douala|Lagos))$/.test(z)) return 'CM';       // some phones write Cameroon's time as Lagos
    if (/^Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)$|^GB/.test(z)) return 'GB';
    if (/^Europe\/(Moscow|Istanbul|Kiev|Kyiv|Minsk|Belgrade|Sarajevo|Skopje|Tirane|Podgorica|Chisinau|Samara|Volgograd|Saratov|Kaliningrad|Kirov|Astrakhan|Ulyanovsk|Simferopol|Uzhgorod|Zaporozhye)$/.test(z)) return 'US';
    if (/^Europe\/|^Atlantic\/(Canary|Madeira|Azores|Reykjavik)$/.test(z)) return 'FR';
    if (/^Canada\/|^America\/(Toronto|Montreal|Vancouver|Edmonton|Calgary|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Yellowknife|Inuvik|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Thunder_Bay|Nipigon|Rainy_River|Swift_Current|Atikokan|Blanc-Sablon|Pangnirtung)$/.test(z)) return 'CA';
    return /^Asia\/(Shanghai|Urumqi|Chongqing|Harbin|Kashgar)$|^PRC$/.test(z) ? 'CN' : 'US';
  }
  /** A VPN or a roaming line can show another country: a phone set to China's or Cameroon's own time is believed first */
  function trueCountry(c) {
    if (!c) return c;
    let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* ignore */ }
    if (/^Asia\/(Shanghai|Urumqi|Chongqing|Harbin|Kashgar)$|^PRC$/.test(z)) return 'CN';
    if (z === 'Africa/Douala') return 'CM';
    if (z === 'Africa/Lagos' && !['NG', 'BJ', 'NE', 'TD', 'CF', 'GA', 'CG', 'CD', 'GQ', 'AO'].includes(c)) return 'CM';
    return c;
  }
  const askedFor = country2(new URLSearchParams(location.search).get('pays'));
  const known = askedFor || trueCountry(country2(ls.get('fw-geo', '')));
  let land = known || clockCountry(), sure = !!known;                                      // sure = a real country, not a guess from the clock
  let picked = askedFor ? '' : ls.get('fw-pick', ''); if (!CUR[picked]) picked = '';       // chosen by hand
  let cur = picked || curOf(land);
  // the price list follows the visitor's country, not the currency picked by hand. Prices are kept in FCFA inside the page
  const isAbroad = () => land !== 'CM', zoneCur = () => (!isAbroad() ? 'XAF' : store.abroad[curOf(land)] ? curOf(land) : 'USD');
  const abroad = k => store.abroad[zoneCur()][k] * store.fx[zoneCur()];
  let zoneWas = zoneCur();
  const listPrice = p => (p.price == null || !isAbroad() ? p.price : p.type === 'jersey' ? abroad(p.kit === 'retro' ? 'retro' : 'jersey') : p.type === 'boots' ? abroad('boots') : p.price);
  const playerPlus = () => (isAbroad() ? abroad('player') : store.playerUpcharge), printPlus = () => (isAbroad() ? abroad('print') : store.flocagePrice);
  /** money in the WhatsApp order: the currency of the price list used */
  const deal = n => { const z = zoneCur(); if (z === 'XAF') return fcfa(n); const v = (n / store.fx[z]).toFixed(2).replace(/\.00$/, ''); return z === 'EUR' ? `${v} €` : CUR[z] + v; };
  const inCur = n => { const v = (n / store.fx[cur]).toFixed(2).replace(/\.00$/, ''); return lang === 'fr' ? v.replace('.', ',') : v; };
  const foreign = n => (cur === 'EUR' ? `${inCur(n)} €` : CUR[cur] + inCur(n));
  /** price as big figures + small currency */
  const priceHTML = n => (cur === 'XAF' ? `${num(n)}<small>FCFA</small>` : foreign(n));
  const fcfa = n => Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' FCFA';
  const num = n => Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const wa = text => `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`;

  const leagueLabel = id => { const l = leagues.find(x => x.id === id); return l ? tx(l.label) : ''; };
  function pName(p) {
    if (p.name) return tx(p.name);
    if (p.kit === 'retro') return `${tx(p.team)} ${t('kit_retro')} ${p.season}`;
    return `${tx(p.team)} ${t('kit_' + p.kit)} ${p.season}`;
  }
  function pMeta(p) {
    if (p.type === 'jersey' && p.variants) return `${leagueLabel(p.league)} · ${t('colours', p.variants.length)}`;
    if (p.type === 'jersey') return p.kit === 'retro' ? `${t('kit_retro')} · ${p.season}` : `${leagueLabel(p.league)} · ${t('kit_' + p.kit)}`;
    if (p.type === 'boots') return `${p.brand ? p.brand : t('boots')} · ${p.surface}${p.junior ? ' · ' + t('junior') : ''}`;
    return `${t('gear')} · ${t('cat_' + p.cat)}`;
  }
  const isPlayerable = p => p.type === 'jersey', hasPlayer = p => isPlayerable(p) && p.kit !== 'retro';      // retro shirts only exist in the fan version (partner, 31 Dec 2026)
  const sizeLabel = s => (s === 'U' ? t('oneSize') : s === '?' ? t('sizeAsk') : s);
  const sizesOf = p => (Array.isArray(p.sizes) ? p.sizes : SIZES[p.sizes] || SIZES.one);
  const hasPrint = p => p.type === 'jersey' && !!(window.FWBacks || {})[p.id];
  // how complete an item's photo set is: front, real back, then every gallery shot
  const rich = p => (p.img ? 1 : 0) + (hasPrint(p) || p.imgBack ? 1 : 0) + (p.gal || []).length;
  const onAsk = p => p.price == null;
  function unitPrice(p, o = {}) {
    if (onAsk(p)) return 0;
    let v = listPrice(p);
    if (o.ver === 'player' && hasPlayer(p)) v += playerPlus();
    if (o.name || o.num) v += printPlus();
    return v;
  }
  const tint = p => (p.art && p.art.c1) || '#444';

  const ALIASES = {
    BAR: 'barca barça blaugrana barcelona', CMR: 'lions indomptables cameroun cameroon kmer', PSG: 'paris', RMA: 'real madrid merengue', MUN: 'man utd united red devils',
    MCI: 'man city citizens', BVB: 'dortmund', NAS: 'al nassr alnassr al-nassr cristiano ronaldo cr7 arabie saoudite saudi', NAP: 'naples napoli partenopei', LOS: 'lille losc dogues', GAL: 'galatasaray gala istanbul turquie', LAZ: 'lazio rome biancocelesti', FIO: 'fiorentina florence viola', B04: 'leverkusen', RBL: 'leipzig red bull', AJA: 'ajax amsterdam', BHA: 'brighton hove albion seagulls', SLB: 'benfica lisbonne lisbon', FCP: 'porto dragons', INT: 'inter internazionale', MIL: 'milan rossoneri', OM: 'marseille', BRA: 'selecao seleção bresil', ARG: 'albiceleste',
    SEN: 'lions de la teranga', CIV: 'elephants éléphants ivory', NGA: 'super eagles', MAR: 'lions de l atlas', FRA: 'les bleus', FCB: 'bayern munchen', JUV: 'juve', LIV: 'reds', ARS: 'gunners', CHE: 'blues', ESP: 'la roja', NED: 'oranje holland', GER: 'mannschaft',
    AVL: 'villa villans', WHU: 'hammers west ham', LEE: 'leeds', ROM: 'roma rome giallorossi', COM: 'como come', RCL: 'lens sang et or', OL: 'lyon ol',
    PFC: 'paris fc', RIV: 'river plate millonarios argentine', MIA: 'inter miami messi mls', TOT: 'spurs tottenham', NEW: 'magpies newcastle'
  };
  const artOf = (p, v) => (p.variantArt && p.variantArt[v || 0]) || p.art;
  const hay = p => norm([
    p.type === 'jersey' ? 'maillot jersey shirt kit' : '',
    p.type === 'boots' ? 'crampons chaussures boots cleats shoes' : '',
    p.cat === 'shin' ? 'protege tibia protège-tibias shin guards' : '',
    p.cat === 'gloves' ? 'gants gardien gloves goalkeeper' : '', p.cat === 'balls' ? 'ballon ball' : '', p.cat === 'base' ? 'compression sous maillot legging collant caleçon cuissard baselayer' : '', p.cat === 'acc' ? 'accessoires strap bande tape brassard capitaine' : '', p.cat === 'socks' ? 'chaussettes socks bas' : '', p.cat === 'bags' ? 'sac a chaussures sacs crampons bag boot' : '',
    p.cat === 'slides' ? 'babouches sandales claquettes slides nike adidas' : '', p.type === 'boots' ? 'godasses godass predator personnalisees' : '',
    p.team ? p.team.fr + ' ' + p.team.en : '', p.name ? p.name.fr + ' ' + p.name.en : '',
    p.abbr || '', ALIASES[p.abbr] || '', p.league ? Object.values([leagues.find(l => l.id === p.league).label].flatMap(l => (typeof l === 'string' ? [l] : Object.values(l)))).join(' ') : '', p.kit ? I18N.fr['kit_' + p.kit] + ' ' + I18N.en['kit_' + p.kit] : '', p.kit === 'retro' ? 'vintage classique classic ancien old' : '',
    p.brand || '', p.note ? p.note.fr + ' ' + p.note.en : '',
    p.season || '', p.surface || '', p.junior ? 'junior enfant kids' : '', (p.tags || []).join(' ')
  ].join(' '));
  products.forEach(p => { p._hay = hay(p); });

  /* ---------- i18n apply ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.innerHTML = v; });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    const lb = $('#langBtn');
    lb.innerHTML = lang === 'fr' ? '<b>FR</b><span>EN</span>' : '<span>FR</span><b>EN</b>';
    $$('[data-wa]').forEach(a => { a.href = wa(t('waHi')); });
    $$('[data-wa-group]').forEach(a => { a.href = store.whatsappGroup; });
    $$('[data-ig]').forEach(a => { a.href = store.instagram; });
    splitHeadings();
    renderChips(); renderGrid(true); renderRail(); renderZones(); renderPacks(); renderKit(); renderFaq(); renderStudio(); renderCart();
    if (sheet.p) renderSheet();
    moveInk();
  }

  /* ---------- headings: word reveal ---------- */
  function splitHeadings() {
    $$('.h2').forEach(h => {
      const parts = h.innerHTML.split(/<br\s*\/?>/i);
      let wi = 0;
      h.innerHTML = parts.map(line => line.trim().split(/\s+/).map(w => `<span class="w"><span style="--wi:${wi++}">${w}</span></span>`).join(' ')).join('<br>');
    });
  }
  function splitHero() {
    let i = 0;
    $$('[data-split]').forEach(line => {
      line.innerHTML = [...line.textContent].map(c => c === ' ' ? ' ' : `<span class="ch" style="--i:${i++}">${c}</span>`).join('');
    });
  }

  /* ---------- logos ---------- */
  $$('[data-logo]').forEach(el => { el.innerHTML = Art.logoMark(); });

  /* ---------- hero + tiles art ---------- */
  function heroArt() {
    const P = id => byId(id);
    const ph = id => Art.product(P(id)), hi = id => Art.product(P(id), { eager: true });
    $('#hjC').innerHTML = hi('bar-h');
    $('#hjL').innerHTML = hi('ars-h');
    $('#hjR').innerHTML = hi('rma-h');
    $('#tileClubs').innerHTML = ['psg-a', 'int-h', 'mun-h'].map(ph).join('');
    $('#tileNat').innerHTML = ph('cmr-g');
    $('#tileRetro').innerHTML = ph('liv-h');
    $('#tileBoots').innerHTML = ph('sf11-kobe');
    $('#tileGear').innerHTML = ['bag-adidas-box', 'sock-perf'].map(ph).join('');
    $$('.hj').forEach(h => h.style.setProperty('--d', h.dataset.depth));
    $$('.hero-tag').forEach(h => h.style.setProperty('--d', h.dataset.depth));
  }

  /* ---------- cards ---------- */
  function cardHTML(p, i = 0) {
    const fav = favs.includes(p.id);
    const tags = (p.tags || []).filter(x => x !== 'featured').slice(0, 2).map(x => {
      if (x === 'promo' && p.oldPrice) return `<span class="tag promo">-${Math.round((1 - p.price / p.oldPrice) * 100)}%</span>`;
      return `<span class="tag ${x}">${t('tag_' + x)}</span>`;
    }).join('');
    const live = hasPrint(p);
    const flip = live || !!p.imgBack || (p.type === 'jersey' && !p.img);
    const pl = p.player || ['FIT WEAR', 10];
    const name = pName(p);
    const back = live ? '' : p.imgBack ? Art.product(p, { view: 'back' }) : Art.jersey(artOf(p), { view: 'back', name: pl[0], number: pl[1] });
    return `<article class="card${p.img ? ' photo' : ''}${p.type === 'boots' && p.img ? (p.imgBack && !p.flat ? ' shelf tilt' : ' shelf') : ''}${p.type === 'gear' && p.img ? ' studio-bg' : ''}${p.scene ? ' scene' : ''}" data-id="${p.id}" style="--tint:${tint(p)};--i:${i % PAGE()}" ${flip ? 'data-flip' : ''}>
      <div class="card-media" data-open role="button" tabindex="0" aria-label="${esc(name)}">
        <div class="card-tags">${tags}</div>
        <button class="fav ${fav ? 'on' : ''}" data-fav aria-pressed="${fav}" aria-label="${t('favs')}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg></button>
        <div class="face front">${Art.product(p)}</div>
        ${flip ? `<div class="face back${live && Art.isWorn(p) ? ' worn' : ''}"${live ? ' data-live' : ''}>${back}</div>` : ''}
      </div>
      <div class="card-body">
        <p class="card-meta">${esc(pMeta(p))}</p>
        <h3 class="card-name" data-open>${esc(name)}</h3>
        <div class="card-row">
          ${onAsk(p) ? `<span class="price ask">${t('onRequest')}</span>
          <a class="add wa" href="${wa(t('waAsk', name))}" target="_blank" rel="noopener" aria-label="${t('askPrice')} — ${esc(name)}"><svg viewBox="0 0 24 24" class="wa-ico"><use href="#i-wa"/></svg></a>` : `
          <span class="price">${priceHTML(listPrice(p))}${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ''}</span>
          <button class="add" data-quick aria-label="${t('addCart')} — ${esc(name)}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`}
        </div>
      </div>
    </article>`;
  }

  // with a mouse, a jersey card turns round in 3D under the pointer and comes back when it leaves
  if (window.FW3D && window.FW3D.ok && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let on = null, wait = 0;
    const off = () => { clearTimeout(wait); const c = on; on = null; if (c && card3.active && c.contains(card3.host)) { if (card3.shown) card3.leave(); else card3.end(); } };
    document.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse') return; const c = (e.target.closest && e.target.closest('.card[data-flip]')) || null; if (c === on) return;
      off(); on = c; const p = c && byId(c.dataset.id); if (!p || !turns(p)) return;
      c.classList.add('turns'); D3.assets(p).catch(() => c.classList.remove('turns'));
      wait = setTimeout(async () => {
        const pl = p.player || ['FIT WEAR', 10], ok = await card3.start({ host: c.querySelector('.card-media'), box: c.querySelector('.face.front'), p, side: 0, name: pl[0], num: String(pl[1]), stay: true, at: b => ({ x: b.offsetLeft, y: b.offsetTop }), ...backdrop(p) });
        if (on !== c) { if (ok) card3.leave(); return; }
        if (ok) card3.turn(1); else c.classList.remove('turns');
      }, 110);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', off);
  }

  // real backs are only fetched when someone actually points at (or focuses) the card
  ['pointerover', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
    if (e.pointerType === 'touch') return; const card = e.target.closest && e.target.closest('.card'); if (card && card.classList.contains('turns')) return; const f = card && card.querySelector('.face.back[data-live]');
    if (!f || f.firstChild) return;
    const p = byId(card.dataset.id), pl = p.player || ['FIT WEAR', 10];
    Art.mount(f, p.id, () => Art.printed(p), { set: el => Art.setPrint(el, pl[0], pl[1]) });
  }, { passive: true }));

  /* ---------- rail ---------- */
  function renderRail() {
    const first = ['rma-h', 'bar-h', 'ars-h', 'int-h'];   // Fit Wear's chosen order, the rest follow
    const list = [...first.map(byId), ...products.filter(p => (p.tags || []).includes('featured') && !first.includes(p.id))
      .sort((a, b) => (b.type === 'jersey') - (a.type === 'jersey') || rich(b) - rich(a))].filter(Boolean);
    $('#rail').innerHTML = list.map(cardHTML).join('');
  }
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => {
    const r = $('#rail'); const c = r.querySelector('.card');
    r.scrollBy({ left: (c ? c.offsetWidth + 14 : 300) * 2 * +b.dataset.rail, behavior: 'smooth' });
  }));

  /* ---------- chips ---------- */
  function chipDefs() {
    if (filt.type === 'boots') return [['all', t('allGear')], ...[...new Set(products.filter(p => p.brand).map(p => p.brand))].map(b => [b, b]), ...[...new Set(products.filter(p => p.type === 'boots').map(p => p.surface))].map(s => [s, s])];
    if (filt.type === 'gear') return [['all', t('allGear')], ...[...new Set(products.filter(p => p.type === 'gear').map(p => p.cat))].map(c => [c, t('cat_' + c)])];
    if (filt.type === 'fav') return [];
    return [['all', t('allLeagues')], ['club', t('tileClubs')], ...(products.some(p => p.kit === 'retro') ? [['retro', t('kit_retro')]] : []), ...leagues.filter(l => products.some(p => p.league === l.id)).map(l => [l.id, tx(l.label)])];
  }
  function renderChips() {
    const cur = (filt.type === 'all' || filt.type === 'jersey') ? filt.league : filt.sub;
    $('#chips').innerHTML = chipDefs().map(([v, l]) => `<button class="chip" data-chip="${v}" aria-pressed="${v === cur}">${esc(l)}</button>`).join('');
    const row = $('#chips'), on = row.querySelector('[aria-pressed="true"]');       // keep the chosen one in sight on phones
    if (on) row.scrollLeft += on.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - on.offsetWidth) / 2;
  }
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-chip]'); if (!b) return;
    if (filt.type === 'all' || filt.type === 'jersey') filt.league = b.dataset.chip; else filt.sub = b.dataset.chip;
    renderChips(); renderGrid(true);
  });

  /* ---------- tabs ---------- */
  function setType(type, opts = {}) {
    filt.type = type; filt.sub = 'all';
    filt.league = opts.league || 'all';
    if (opts.sub) filt.sub = opts.sub;
    $$('#typeTabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.type === type));
    moveInk(); renderChips(); renderGrid(true);
  }
  function moveInk() {
    const tabs = $('#typeTabs'); const on = tabs.querySelector('[aria-selected="true"]'); const ink = tabs.querySelector('.tab-ink');
    if (!on || !ink) return;
    ink.style.width = on.offsetWidth + 'px';
    ink.style.transform = `translateX(${on.offsetLeft}px)`;
  }
  $('#typeTabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) { setType(b.dataset.type); b.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' }); } });
  addEventListener('resize', () => moveInk());

  /* ---------- filtering ---------- */
  function filtered() {
    const tokens = norm(filt.q).split(/\s+/).filter(Boolean);
    let list = products.filter(p => {
      if (filt.type === 'fav' && !favs.includes(p.id)) return false;
      if (['jersey', 'boots', 'gear'].includes(filt.type) && p.type !== filt.type) return false;
      if ((filt.type === 'all' || filt.type === 'jersey') && filt.league !== 'all') {
        if (p.type !== 'jersey') return false;
        if (filt.league === 'club') { if (p.league === 'nat') return false; }
        else if (filt.league === 'retro') { if (p.kit !== 'retro') return false; }      // retro shirts also stay in their own league
        else if (p.league !== filt.league) return false;
      }
      if (filt.type === 'boots' && filt.sub !== 'all') { if (filt.sub === 'junior' ? !p.junior : p.surface !== filt.sub && p.brand !== filt.sub) return false; }
      if (filt.type === 'gear' && filt.sub !== 'all' && p.cat !== filt.sub) return false;
      return tokens.every(tk => p._hay.includes(tk));
    });
    const idx = p => products.indexOf(p);
    const pop = p => ((p.tags || []).includes('best') ? 0 : 1) * 1000 + idx(p);
    const fresh = p => ((p.tags || []).includes('new') ? 0 : 1) * 1000 + idx(p);
    if (filt.sort === 'pop') list.sort((a, b) => rich(b) - rich(a) || pop(a) - pop(b));
    if (filt.sort === 'new') list.sort((a, b) => fresh(a) - fresh(b));
    const pr = (p, d) => (onAsk(p) ? d : listPrice(p));
    if (filt.sort === 'asc') list.sort((a, b) => pr(a, 1e9) - pr(b, 1e9) || idx(a) - idx(b));
    if (filt.sort === 'desc') list.sort((a, b) => pr(b, -1) - pr(a, -1) || idx(a) - idx(b));
    return list;
  }
  function renderGrid(reset) {
    const list = filtered();
    if (reset) filt.shown = PAGE();
    const show = list.slice(0, filt.shown);
    const grid = $('#grid');
    grid.innerHTML = show.map(cardHTML).join('');
    $('#resultCount').textContent = t('results', list.length);
    const empty = $('#empty');
    empty.hidden = list.length > 0;
    if (!list.length) {
      empty.querySelector('p').textContent = filt.type === 'fav' ? t('emptyFavP') : t('emptyP');
      empty.querySelector('[data-wa-ask]').hidden = filt.type === 'fav';
      empty.querySelector('[data-wa-ask]').href = wa(filt.q ? t('waAsk', filt.q) : t('waHi'));
    }
    $('#moreBtn').hidden = list.length <= filt.shown;
    $('#favTabCount').textContent = favs.length ? favs.length : '';
  }
  $('#moreBtn').addEventListener('click', () => {
    const before = filt.shown; filt.shown += PAGE();
    const list = filtered().slice(before, filt.shown);
    $('#grid').insertAdjacentHTML('beforeend', list.map((p, i) => cardHTML(p, i)).join(''));
    $('#moreBtn').hidden = filtered().length <= filt.shown;
  });
  let qT;
  $('#q').addEventListener('input', e => {
    filt.q = e.target.value.trim();
    $('#qClear').hidden = !filt.q;
    clearTimeout(qT); qT = setTimeout(() => {
      // nothing in this tab but the shop has it: search everywhere instead of showing "offside"
      if (filt.q && filt.type !== 'fav' && !filtered().length) {
        const was = [filt.type, filt.league, filt.sub]; filt.type = 'all'; filt.league = filt.sub = 'all';
        const hit = filtered().length; [filt.type, filt.league, filt.sub] = was;
        if (hit) { setType('all'); return; }
      }
      renderGrid(true);
    }, 120);
  });
  $('#qClear').addEventListener('click', () => { $('#q').value = ''; filt.q = ''; $('#qClear').hidden = true; renderGrid(true); $('#q').focus(); });
  $('#sort').addEventListener('change', e => { filt.sort = e.target.value; renderGrid(true); });

  const clearSearch = () => { clearTimeout(qT); $('#q').value = filt.q = ''; $('#qClear').hidden = true; };
  function goShop(fn) {
    if (fn) fn();
    const target = $('#boutique');
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-nav]');
    if (n) { e.preventDefault(); closeAll(); goShop(() => { clearSearch(); setType(n.dataset.nav); }); return; }
    const g = e.target.closest('[data-go]');
    if (g) {
      e.preventDefault();
      const [type, league] = g.dataset.go.split(':');
      goShop(() => { clearSearch(); setType(type, { league }); });
      return;
    }
    const fq = e.target.closest('[data-find]');
    if (fq) { e.preventDefault(); $('#q').value = filt.q = fq.dataset.find; $('#qClear').hidden = false; goShop(() => setType('jersey')); return; }
    const lg = e.target.closest('[data-league]');
    if (lg) { goShop(() => { clearSearch(); setType('jersey', { league: lg.dataset.league }); }); }
  });
  $('#searchBtn').addEventListener('click', () => { goShop(); setTimeout(() => $('#q').focus({ preventScroll: true }), reduced ? 0 : 600); });
  $('#favBtn').addEventListener('click', () => goShop(() => { clearSearch(); setType('fav'); }));

  /* ---------- favourites ---------- */
  function toggleFav(id) {
    const on = !favs.includes(id);
    favs = on ? [...favs, id] : favs.filter(x => x !== id);
    ls.set('fw-favs', favs);
    $$(`.card[data-id="${id}"] .fav`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (sheet.p && sheet.p.id === id) $('#pFav').classList.toggle('on', on);
    updateBadges();
    toast(on ? t('favAdd') : t('favRm'));
    if (filt.type === 'fav') renderGrid(true);
  }

  /* ---------- delegated card actions ---------- */
  document.addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    const p = byId(card.dataset.id);
    if (e.target.closest('[data-fav]')) { e.stopPropagation(); toggleFav(p.id); return; }
    if (e.target.closest('[data-quick]')) {
      if (sizesOf(p).length === 1 && !p.variants) { addToCart(p, { size: sizesOf(p)[0], ver: 'fan', qty: 1 }, card.querySelector('.face.front')); }
      else openSheet(p, { needSize: true });
      return;
    }
    if (e.target.closest('[data-open]')) openSheet(p);
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card-media[data-open]')) { e.preventDefault(); openSheet(byId(e.target.closest('.card').dataset.id)); }
  });

  /* ---------- card tilt ---------- */
  if (finePointer && !reduced) {
    let was = null, at = null, due = 0;      // at most once per frame
    document.addEventListener('pointermove', e => { at = e; if (!due) due = requestAnimationFrame(tilt); }, { passive: true });
    const tilt = () => {
      due = 0; const e = at, c = (e.target.closest && e.target.closest('.card')) || null;
      if (was && was !== c) { was.classList.remove('tilting'); was.style.transform = ''; }
      was = c; if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.classList.add('tilting');
      c.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    };
    document.documentElement.addEventListener('pointerleave', () => { cancelAnimationFrame(due); due = 0; $$('.card.tilting').forEach(x => { x.classList.remove('tilting'); x.style.transform = ''; }); });
  }

  /* ---------- layers (sheet / drawer) ---------- */
  const layers = [];
  let lastFocus = null;
  // the phone's Back button closes the open panel instead of leaving the site
  let staleEntry = false;
  const onLayerEntry = s => !!(s && s.fwLayer);
  function pushEntry() { staleEntry = false; try { if (!onLayerEntry(history.state)) history.pushState({ fwLayer: 1 }, ''); } catch (e) { /* ignore */ } }
  addEventListener('popstate', e => {
    if (layers.length) { if (!onLayerEntry(e.state)) { closeLayer(layers[layers.length - 1]); if (layers.length) pushEntry(); } return; }
    if (onLayerEntry(e.state)) { staleEntry = false; history.back(); }
    else if (staleEntry) { staleEntry = false; history.back(); }
  });
  // looping animations behind an open panel rest until it closes
  let resting = [];
  function restBackground(on) {
    if (!document.getAnimations) return;
    if (on) {
      const main = $('main');
      resting = document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity && main.contains(a.effect.target));
      resting.forEach(a => a.pause());
    } else { resting.forEach(a => a.play()); resting = []; }
  }
  function openLayer(el) {
    if (layers.includes(el)) return;
    if (!layers.length) { lastFocus = document.activeElement; restBackground(true); }
    pushEntry();
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    layers.push(el); document.documentElement.classList.add('locked');
    setTimeout(() => { const f = el.querySelector('.sheet-x, .drawer-head [data-close]'); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(el) {
    if (!layers.includes(el)) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    const panel = el.querySelector('.sheet-panel'); if (panel) panel.style.removeProperty('--drag');
    const i = layers.indexOf(el); if (i > -1) layers.splice(i, 1);
    if (!layers.length) { restBackground(false); staleEntry = onLayerEntry(history.state); document.documentElement.classList.remove('locked'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
    if (el.id === 'pSheet') { sheet.p = null; sheet.busy = false; lifting = null; if (main3) main3.end(); }
    updateTabbar();
  }
  function closeAll() { [...layers].forEach(closeLayer); }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-close]'); if (!c) return;
    const layer = c.closest('.sheet, .drawer'); if (layer) closeLayer(layer);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && layers.length) closeLayer(layers[layers.length - 1]);
    if (e.key === 'Tab' && layers.length) {
      const top = layers[layers.length - 1];
      const f = $$('a[href], button:not([disabled]), input, select, [tabindex="0"]', top).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // swipe-down to close on mobile sheets
  $$('.sheet-panel').forEach(panel => {
    let y0 = null, dy = 0;
    panel.addEventListener('touchstart', e => { if (panel.scrollTop <= 0 && innerWidth < 900) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
    panel.addEventListener('touchmove', e => {
      if (y0 == null) return;
      dy = panel.querySelector('.spinning') ? 0 : e.touches[0].clientY - y0;   // turning the jersey sideways is not a swipe down
      if (dy > 0 && panel.scrollTop <= 0) { panel.classList.add('dragging'); panel.style.setProperty('--drag', dy + 'px'); }
      else { panel.classList.remove('dragging'); panel.style.removeProperty('--drag'); }
    }, { passive: true });
    panel.addEventListener('touchend', () => {
      if (y0 == null) return;
      panel.classList.remove('dragging');
      if (dy > 110) closeLayer(panel.closest('.sheet')); else panel.style.removeProperty('--drag');
      y0 = null;
    });
  });
  $('#menuBtn').addEventListener('click', () => openLayer($('#menuDrawer')));
  $('#menuDrawer').addEventListener('click', e => { if (e.target.closest('.menu-links a')) closeLayer($('#menuDrawer')); });
  document.addEventListener('click', e => { if (e.target.closest('[data-open-sizes]')) { e.preventDefault(); openLayer($('#sizeSheet')); } });

  /* ---------- jerseys turn in 3D (js/turn3d.js) ---------- */
  const D3 = window.FW3D && window.FW3D.ok ? window.FW3D : null;
  const main3 = D3 && D3.stage(), card3 = D3 && D3.stage();        // one for the product page and the studio, one for the cards
  const turns = p => !!(D3 && p && p.img && D3.can(p));
  const backdrop = p => (p.scene ? { cover: true, cls: 'scene', bg: `img/products/3d/${p.id}-bg.webp` } : {});
  const press = v => $$('#pViews button').forEach(x => x.setAttribute('aria-pressed', x.dataset.view === v));
  const sheetPrint = () => { const p = sheet.p, pl = p.player || ['FIT WEAR', 10], f = sheet.floc; return { name: f ? sheet.name : pl[0], num: String(f ? sheet.num : pl[1]), fnum: f && Art.frontOf(p) ? String(sheet.num) : '' }; };
  const inTime = (job, ms) => Promise.race([job, new Promise(r => setTimeout(() => r(false), ms))]);
  /** put the 3D jersey in place of the picture, showing the same side. Everyone who asks at the same time shares one start */
  let lifting = null, asked = 0, inView = true;
  function lift() {
    const p = sheet.p, host = $('#pSheet .p-view'); if (!turns(p) || sheet.gal != null || !inView) return Promise.resolve(false);
    if (main3.shown && main3.host === host) return Promise.resolve(true);
    if (lifting && lifting.p === p) return lifting.job;
    const me = lifting = { p };
    me.job = inTime(main3.start({ host, box: $('#pArt'), p, side: sheet.shown === 'back' ? 1 : 0, ...sheetPrint(), ...backdrop(p),
      onlost: () => { if (sheet.p === p) redraw(); },
      onrest: s => { if (sheet.p !== p) return; sheet.view = s ? 'back' : 'front'; press(sheet.view); return sheetArt(false, true); } }), 2500).catch(() => false).then(up => {
      if (lifting !== me) return false; lifting = null;
      if (!up || sheet.p !== p || sheet.gal != null || !inView) { main3.end(); return false; }
      const k = sheetPrint(); main3.text(k.name, k.num, k.fnum); return true;       // typed while it was getting ready
    });
    return me.job;
  }
  async function showSide(v) {
    const p = sheet.p; if (!p) return; const photo = sheet.gal != null, me = ++asked; sheet.gal = null; press(v);
    if (sheet.view === v && !photo && !(main3 && (main3.active || lifting))) { sheetArt(false); return; }
    sheet.view = v;
    if (photo || !turns(p)) { sheetArt(!photo || !turns(p)); return; }
    const up = await lift(); if (sheet.p !== p || me !== asked || sheet.gal != null) return;
    if (up) main3.turn(sheet.view === 'back' ? 1 : 0); else sheetArt(true);
  }
  /** draw the still picture again from scratch; the old one stays until the new one is ready */
  function redraw() { if (!sheet.p) return; Art.unmount($('#pArt')); sheetArt(false); }
  /** name or number changed: the print follows, also while the jersey is turning */
  function typed(v) {
    const busy = main3 && ((main3.active && main3.host === $('#pSheet .p-view')) || !!lifting);
    if (sheet.gal != null || (sheet.view !== v && !turns(sheet.p))) { sheet.gal = null; sheet.view = v; press(v); sheetArt(false); return; }
    if (busy) { const k = sheetPrint(); main3.text(k.name, k.num, k.fnum); }
    if (sheet.view !== v) showSide(v); else if (!busy) sheetArt(false);
  }
  /** first look: the shirt swings a little, so people see it can turn */
  let spun = false; try { spun = !!localStorage.getItem('fw_spun'); } catch (e) { /* private mode */ }
  function hello(p) {
    setTimeout(async () => { if (sheet.p !== p || sheet.gal != null || sheet.view !== 'front' || sheet.floc || main3.active) return; if (await lift()) { if (sheet.view === 'front' && !sheet.floc && !main3.moving) main3.nudge(1.05); } }, 620);
  }
  /** drag sideways to turn; up and down still scrolls the page */
  function draggable(area, o) {
    let d = null; const go = (x, now) => { main3.by((x - d.last) / o.width() * Math.PI * 1.1, (now - d.t) / 1000); d.last = x; d.t = now; };
    area.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a,.p-thumbs') || !o.can()) return; d = { x: e.clientX, y: e.clientY, last: e.clientX, id: e.pointerId, t: performance.now() }; });
    addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { d = null; return; }
        if (Math.abs(dx) < 6) return;
        d.on = true; const me = d; o.start(); area.classList.add('spinning');
        o.lift().then(ok => {
          if (!ok) { if (d === me) d = null; area.classList.remove('spinning'); return; }
          if (d !== me) { if (Math.abs(me.now - me.x) > 40) o.flick(); else main3.drop(); return; }
          me.live = true; main3.hold(); me.t = performance.now(); me.last = me.now;
        });
      }
      d.now = e.clientX; if (d.live) go(e.clientX, performance.now());
    }, { passive: true });
    const up = e => { if (!d || e.pointerId !== d.id) return; const me = d; d = null; area.classList.remove('spinning'); if (me.live) { if (performance.now() - me.t > 90) main3.hold(); main3.drop(); o.end(); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ---------- product sheet ---------- */
  const sheet = { p: null, view: 'front', ver: 'fan', size: null, floc: false, name: '', num: '', qty: 1, variant: 0 };
  function openSheet(p, o = {}) {
    lifting = null; asked++; sheet.shown = 'front'; inView = true; Art.unmount($('#pArt'), true);
    if (main3) { main3.end(); if (turns(p)) { main3.prepare(p); hello(p); } }
    Object.assign(sheet, { p, busy: false, gal: null, view: 'front', ver: 'fan', variant: 0, size: sizesOf(p).length === 1 ? sizesOf(p)[0] : null, floc: false, name: '', num: '', qty: 1 });
    $('#pFlocOn').checked = false; $('#pName').value = ''; $('#pNum').value = '';
    $('#pHint').textContent = o.needSize ? t('pickSize') : '';
    renderSheet();
    $('#pSheet .sheet-panel').scrollTop = 0;
    $('#pSheet .p-info').scrollTop = 0;
    if (!layers.includes($('#pSheet'))) openLayer($('#pSheet'));
  }
  function sheetArt(swap, landed) {
    if (!sheet.p) return;
    if (main3 && !landed && main3.host === $('#pSheet .p-view')) main3.end();
    const p = sheet.p, box = $('#pArt'), pv = $('#pSheet .p-view');
    const pl = p.player || ['FIT WEAR', 10], f = sheet.floc, back = sheet.view === 'back', full = sheet.gal != null || /\/more\//.test((p.variantImg || [])[sheet.variant] || '');
    $$('#pThumbs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.gal === (sheet.gal == null ? '' : String(sheet.gal))));
    const drawing = () => { const q = p.player || ['', '']; return Art.jersey(artOf(p, sheet.variant), { view: 'back', name: f ? sheet.name : q[0], number: f ? sheet.num : q[1] }); };
    let key, make, o = {}, drawnBack = false, drawnFront = false;
    if (sheet.gal != null) { key = 'gal' + sheet.gal; make = () => `<img class="art-full" src="${esc(p.gal[sheet.gal])}" alt="${esc(pName(p))}">`; }
    else if (hasPrint(p) && back) { key = 'back'; make = () => Art.printed(p); o.set = el => Art.setPrint(el, f ? sheet.name : pl[0], f ? sheet.num : pl[1]); o.fallback = drawing; drawnBack = true; }
    else if (p.type === 'jersey' && back && !(p.imgBack && !f)) { key = ['drawn', sheet.variant, f, sheet.name, sheet.num].join('|'); make = drawing; drawnBack = true; }
    else if (f && Art.frontOf(p)) { key = 'front'; make = () => Art.front(p); o.set = el => Art.setFront(el, sheet.num); drawnFront = true; }
    else { key = ['photo', sheet.view, sheet.variant].join('|'); make = () => Art.product(p, { view: sheet.view, variant: sheet.variant }); }
    const view = sheet.view, gal = sheet.gal, can3 = turns(p) && gal == null; pv.classList.toggle('can3', can3); $('#pHint3').hidden = !can3 || spun;
    // the frame around the picture changes at the same moment as the picture
    o.done = (el, fresh) => {
      if (sheet.p !== p) return; sheet.shown = view;
      const worn = gal == null && drawnBack && Art.isWorn(p) && !p.scene, scene = gal == null && !!p.scene;
      const set = { full, 'studio-bg': p.type === 'gear' && !!p.img, worn, scene, shelf: p.type === 'boots' && !!p.img, wardrobe: !worn && !scene && gal == null && el.matches('.art-photo') && !p.variants && p.type === 'jersey' };
      Object.keys(set).forEach(k => pv.classList.toggle(k, set[k]));
      $('#pPrev').hidden = !((drawnBack || drawnFront) && p.img);
      if (swap && fresh && !reduced) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); }
    };
    if (!box.firstElementChild) o.done(Object.assign(document.createElement('i'), { className: p.img ? 'art-photo' : '' }), false);     // first look: the wardrobe is there before the shirt
    return Art.mount(box, p.id + '|' + key, make, o);
  }
  function renderSheet() {
    const p = sheet.p; if (!p) return;
    const isJ = p.type === 'jersey';
    $('#pSheet .sheet-panel').style.setProperty('--tint', tint(p));
    $('#pSheet .p-view').style.setProperty('--tint', tint(p));
    $('#pMeta').textContent = pMeta(p);
    $('#pTitle').textContent = pName(p);
    $('#pNote').textContent = p.note ? tx(p.note) : (p.type === 'boots' ? t('surf_' + p.surface) : '');
    $('#pViews').hidden = !isJ && !p.imgBack;
    $('#pThumbs').hidden = !p.gal;
    $('#pThumbs').innerHTML = p.gal ? `<button data-gal="" aria-label="1">${p.img ? Art.thumb(p.img) : Art.product(p)}</button>` + p.gal.map((g, i) => `<button data-gal="${i}" aria-label="${i + 2}">${Art.thumb(g).replace('class="art art-photo" ', '')}</button>`).join('') : '';
    $('#pViews [data-view="front"]').textContent = t(isJ ? 'vFront' : 'vSide');
    $('#pViews [data-view="back"]').textContent = t(isJ ? 'vBack' : 'vSole');
    $$('#pViews button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === sheet.view));
    $('#pVersion').hidden = !isJ; $('#pVersion [data-ver="player"]').hidden = !hasPlayer(p);
    $('#pVariant').hidden = !p.variants;
    $('#pVariants').innerHTML = (p.variants || []).map((v, i) => `<button class="size" role="radio" aria-checked="${i === sheet.variant}" data-variant="${i}">${esc(tx(v))}</button>`).join('');
    $('#pFloc').hidden = !isJ;
    $('#vPlayerP').textContent = `+${cur === 'XAF' ? num(playerPlus()) : foreign(playerPlus())}${store.included && !isAbroad() ? ' · ' + tx(store.included.player) : ''}`;
    $('#pVersion [data-ver="fan"] span').textContent = isAbroad() ? money(listPrice(p)) : store.included ? tx(store.included.fan) : t('vFanP');
    $$('#pVersion [data-ver]').forEach(b => b.setAttribute('aria-checked', b.dataset.ver === sheet.ver));
    $('#pFlocPrice').textContent = printPlus() ? t('flocP', money(printPlus())) : `· ${t('included')}`;
    $('#pAdd').hidden = onAsk(p);
    $('#pSheet .qty').hidden = onAsk(p);
    $('#pFlocFields').classList.toggle('on', sheet.floc);
    const pl = p.player;
    $('#pStar').textContent = pl ? t('flocTry', pl[0], pl[1]) : '';
    $('#pSizes').innerHTML = sizesOf(p).map(s => `<button class="size" role="radio" aria-checked="${s === sheet.size}" data-size="${s}">${sizeLabel(s)}</button>`).join('');
    $('#pFav').classList.toggle('on', favs.includes(p.id));
    sheetArt(false);
    updateSheetPrice();
  }
  function updateSheetPrice() {
    const p = sheet.p; if (!p) return;
    const o = { ver: sheet.ver, name: sheet.floc && sheet.name, num: sheet.floc && sheet.num };
    const u = unitPrice(p, o);
    $('#pPrice').textContent = onAsk(p) ? t('onRequest') : money(u * sheet.qty);
    $('#pOld').textContent = p.oldPrice ? money(p.oldPrice * sheet.qty) : '';
    $('#pQty').textContent = sheet.qty;
    $('#pSheet [data-q="-1"]').disabled = sheet.qty <= 1; $('#pSheet [data-q="1"]').disabled = sheet.qty >= 20;
    const lineTxt = describe(p, { size: sheet.size, ver: sheet.ver, name: o.name, num: o.num, qty: sheet.qty, variant: p.variants ? sheet.variant : null });
    $('#pDirect').href = wa(`${t('waDirect')}\n\n${lineTxt}\n${t('waThanks')}`);
  }
  if (D3) draggable($('#pSheet .p-view'), {
    can: () => turns(sheet.p) && sheet.gal == null, width: () => $('#pArt').offsetWidth || 320, lift,
    start: () => { spun = true; $('#pHint3').hidden = true; try { localStorage.setItem('fw_spun', '1'); } catch (e) { /* private mode */ } },
    flick: () => showSide(sheet.view === 'back' ? 'front' : 'back'), end: () => { }
  });
  // scrolled away (to type a name, say): no 3D off screen. On the way back the picture is drawn again before it is seen:
  // phones may throw away pictures that are off screen, and would show an empty hanger
  new IntersectionObserver(es => {
    const now = es[es.length - 1].isIntersecting; if (now === inView) return; inView = now; if (!sheet.p) return;
    if (!now) { if (main3 && main3.host === $('#pSheet .p-view')) main3.settle(); } else if (sheet.view === 'back' || sheet.floc) redraw();
  }, { root: $('#pSheet .sheet-panel'), rootMargin: '160px 0px' }).observe($('#pArt'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && sheet.p && !(main3 && main3.active)) redraw(); });
  const p_ = () => sheet.p || {};
  $('#pThumbs').addEventListener('click', e => { const b = e.target.closest('[data-gal]'); if (!b) return; sheet.gal = b.dataset.gal === '' ? null : +b.dataset.gal; sheetArt(true); });
  $('#pViews').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; showSide(b.dataset.view); });
  $('#pVersion').addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if (!b) return; sheet.ver = b.dataset.ver; $$('#pVersion [data-ver]').forEach(x => x.setAttribute('aria-checked', x === b)); updateSheetPrice(); });
  $('#pVariants').addEventListener('click', e => {
    const b = e.target.closest('[data-variant]'); if (!b) return;
    sheet.variant = +b.dataset.variant;
    $$('#pVariants .size').forEach(x => x.setAttribute('aria-checked', x === b));
    sheet.gal = null;
    if (sheet.view === 'back' || p_().variantImg) sheetArt(true);
    updateSheetPrice();
  });
  $('#pSizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (!b) return; sheet.size = b.dataset.size; $$('#pSizes .size').forEach(x => x.setAttribute('aria-checked', x === b)); $('#pHint').textContent = ''; updateSheetPrice(); });
  $('#pFlocOn').addEventListener('change', e => {
    sheet.gal = null; sheet.floc = e.target.checked; $('#pFlocFields').classList.toggle('on', sheet.floc);
    if (sheet.floc) { showSide('back'); setTimeout(() => $('#pName').focus({ preventScroll: true }), 250); }
    else sheetArt(false);
    updateSheetPrice();
  });
  const cleanName = v => v.toUpperCase().replace(/[^A-ZÀ-ÖØ-ÝĆČĐĞİŁŃŌŒŘŚŞŠŽŻŹ0-9 .'\-]/g, '').slice(0, 12);
  const cleanNum = v => v.replace(/\D/g, '').slice(0, 2);
  $('#pName').addEventListener('input', e => { e.target.value = cleanName(e.target.value); sheet.name = e.target.value.trim(); typed('back'); updateSheetPrice(); });
  $('#pNum').addEventListener('input', e => { e.target.value = cleanNum(e.target.value); sheet.num = e.target.value; typed(Art.frontOf(sheet.p) ? sheet.view : 'back'); updateSheetPrice(); });
  $('#pStar').addEventListener('click', () => { const pl = p_().player; if (!pl) return; $('#pHint').textContent = ''; $('#pName').value = pl[0]; $('#pNum').value = pl[1]; sheet.name = pl[0]; sheet.num = String(pl[1]); sheetArt(true); updateSheetPrice(); });
  $('#pSheet .qty').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; sheet.qty = Math.max(1, Math.min(20, sheet.qty + +b.dataset.q)); updateSheetPrice(); });
  $('#pFav').addEventListener('click', () => sheet.p && toggleFav(sheet.p.id));
  function sheetReady() {
    if (!sheet.size) { $('#pHint').textContent = t('pickSize'); shake($('#pSizes')); $('#pSizes').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }); return false; }
    if (sheet.floc && !sheet.name && !sheet.num) { $('#pHint').textContent = t('flocEmpty'); shake($('#pFlocFields')); $('#pName').focus(); return false; }
    return true;
  }
  $('#pDirect').addEventListener('click', e => { if (!sheet.p || !sheetReady()) e.preventDefault(); });
  $('#pAdd').addEventListener('click', () => {
    const p = sheet.p;
    if (!p || sheet.busy || !sheetReady()) return;   // busy: a double tap must not add the shirt twice
    sheet.busy = true;
    addToCart(p, { size: sheet.size, ver: hasPlayer(p) ? sheet.ver : 'fan', name: sheet.floc ? sheet.name : '', num: sheet.floc ? sheet.num : '', qty: sheet.qty, variant: p.variants ? sheet.variant : null }, $('#pArt'));
    setTimeout(() => closeLayer($('#pSheet')), 120);
  });
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ---------- cart ---------- */
  const keyOf = (id, o) => [id, o.size, o.ver, o.name || '', o.num || '', o.variant ?? ''].join('|');
  function addToCart(p, o, fromEl) {
    const key = keyOf(p.id, o);
    const ex = cart.find(l => l.key === key);
    if (ex) ex.qty = Math.min(20, ex.qty + (o.qty || 1));
    else cart.push({ key, id: p.id, size: o.size, ver: o.ver || 'fan', name: o.name || '', num: o.num || '', qty: o.qty || 1, variant: o.variant ?? null });
    freshKey = key; saveCart();
    fly(fromEl, () => { updateBadges(true); });
    toast(o.name || o.num ? t('flocAdded') : t('added'), t('view'), openCart);
    renderCart();
  }
  function saveCart() { ls.set('fw-cart', cart); }
  /** Saved cart, checked line by line: an old or damaged entry is repaired or dropped, never shown broken */
  function readCart() {
    const saved = ls.get('fw-cart', []), out = [];
    (Array.isArray(saved) ? saved : []).forEach(l => {
      if (l && l.pack) { const k = readPack(l); if (k) out.push(k); return; }
      const p = l && byId(l.id); if (!p || onAsk(p)) return;
      const sz = sizesOf(p), size = sz.includes(l.size) ? l.size : sz.length === 1 ? sz[0] : null; if (!size) return;
      const jersey = isPlayerable(p), v = Math.trunc(+l.variant);
      const o = { size, ver: hasPlayer(p) && l.ver === 'player' ? 'player' : 'fan', name: jersey ? cleanName(String(l.name || '')).trim() : '', num: jersey ? cleanNum(String(l.num || '')) : '', variant: p.variants ? (v >= 0 && v < p.variants.length ? v : 0) : null };
      const qty = Math.max(1, Math.min(20, Math.trunc(+l.qty) || 1)), key = keyOf(p.id, o), same = out.find(x => x.key === key);
      if (same) same.qty = Math.min(20, same.qty + qty); else out.push({ key, id: p.id, ...o, qty });
    });
    return out;
  }
  const cartSig = () => cart.map(l => l.key + 'x' + l.qty).join(';');
  function describe(p, o) {
    const bits = [];
    if (p.variants && o.variant != null) bits.push(`${t('opts_var')} ${tx(p.variants[o.variant])}`);
    if (o.size && o.size !== 'U') bits.push(`${t('opts_size')} ${sizeLabel(o.size)}`);
    if (p.type === 'jersey') bits.push(`${t('opts_ver')} ${o.ver === 'player' ? t('opts_player') : t('opts_fan')}`);
    if (o.name || o.num) bits.push(`${t('opts_floc')} ${[o.name, o.num].filter(Boolean).join(' ')}`);
    const u = unitPrice(p, o);
    if (onAsk(p)) return `• ${pName(p)}\n   ${bits.join(' · ')}\n   ${o.qty} × (${t('onRequest')})`;
    return `• ${pName(p)}\n   ${bits.join(' · ')}\n   ${o.qty} × ${deal(u)} = ${deal(u * o.qty)}`;
  }
  const lineUnit = l => (l.pack ? packPrice(packOf(l.pack), l.sel) : unitPrice(byId(l.id), l));
  const subtotal = () => cart.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  const co = (() => {
    const s = ls.get('fw-checkout', null) || {}, str = v => (typeof v === 'string' ? v : '');
    const o = { place: s.place === 'cm' || s.place === 'intl' ? s.place : '' };
    ['name', 'city', 'cityOther', 'area', 'spot', 'country', 'town', 'street', 'zip', 'region', 'phone'].forEach(k => { o[k] = str(s[k]); }); o.how = s.how === 'pick' ? 'pick' : 'home';
    return o;
  })();
  const ZICON = {
    dla: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    cmr: '<svg viewBox="0 0 24 24"><path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/><path d="M9 4v13M15 7v13"/></svg>',
    intl: '<svg viewBox="0 0 24 24"><path d="M2.5 14.5l19-7-3.5-1.5-6 2.2L6 4.5 4 5.5l4.2 4.5-3.7 1.4L2.8 10 1.5 10.7z"/><path d="M3 20h18"/></svg>'
  };
  // first visit: open the form on the visitor's own country. Anything already filled in is left alone
  if (!store.countries.some(c => c[0] === co.country)) co.country = '';      // a country picked before the list changed
  let coTouched = !!co.place;
  function coGuess() {
    if (coTouched) return;
    co.place = land === 'CM' ? 'cm' : 'intl';
    co.country = land !== 'CM' && (sure || land === 'GB' || land === 'CA') && store.countries.some(c => c[0] === land) ? land : '';
  }
  coGuess();
  /* ---------- delivery form: Cameroon and International ask for different things ---------- */
  const OTHER = '__other';
  // [key, label, hint, options for the input]; `opt` = may stay empty
  function coFields() {
    const wide = { wide: 1 }, name = ['name', t('coName'), '', { auto: 'name', wide: 1 }];
    if (co.place === 'cm') return [name,
      ['city', t('coCity'), t('coPick'), { list: [...store.cities.map(c => [c, c]), [OTHER, t('coCityOther')]] }],
      ...(co.city === OTHER ? [['cityOther', t('coCityName'), t('coCityHint'), {}]] : []),
      ['area', t('coArea'), t('coAreaHint'), co.city === OTHER ? wide : {}],
      ['spot', t('coSpot'), t('coSpotHint'), wide]];
    const state = ['US', 'CA'].includes(co.country), pick = co.how === 'pick';      // picked up: the town is enough
    return [name,
      ['country', t('coCountry'), t('coPick'), { list: store.countries.map(c => [c[0], lang === 'fr' ? c[1] : c[2]]), wide: 1 }],
      ['how', t('coHow'), '', { list: [['home', t('coHome')], ['pick', t('coPickup')]], wide: 1 }],
      ...(pick ? [] : [['street', t('coStreet'), t('coStreetHint'), { auto: 'street-address', wide: 1 }]]),
      ['town', t('coTown'), '', { auto: 'address-level2', wide: pick }], ...(pick ? [] : [['zip', t('coZip'), '', { auto: 'postal-code' }]]),
      ...(state ? [['region', t('coRegion'), '', { auto: 'address-level1', wide: 1 }]] : []),
      ['phone', t('coPhone'), t('coPhoneHint'), { auto: 'tel', type: 'tel', wide: 1 }]];
  }
  const coOk = f => (f[0] === 'phone' ? co.phone.replace(/\D/g, '').length >= 7 : !!co[f[0]].trim()) || (f[3] && f[3].opt);
  const coMissing = () => coFields().filter(f => !coOk(f));
  const coCity = () => (co.place === 'cm' ? (co.city === OTHER ? co.cityOther.trim() : co.city) : co.town.trim());
  const coCountry = () => { const c = store.countries.find(x => x[0] === co.country); return c ? (lang === 'fr' ? c[1] : c[2]) : ''; };
  const coZone = () => store.zones.find(z => z.id === (co.place === 'intl' ? 'intl' : co.city && co.city !== 'Douala' ? 'cmr' : 'dla'));
  const coKilo = () => { const c = co.place === 'intl' && store.countries.find(x => x[0] === co.country); return (c && c[4]) || 0; };      // delivery abroad is paid by weight
  let coDrawn = '';
  function renderCo() {
    const key = [lang, co.place, co.city === OTHER, ['US', 'CA'].includes(co.country), co.how].join(), box = $('#coForm');
    if (key !== coDrawn) {
      const was = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.co : ''; coDrawn = key;
      box.innerHTML = `<div class="co-place" role="radiogroup" aria-label="${esc(t('coZone'))}">${[['cm', t('coCm'), ZICON.cmr], ['intl', t('coIntl'), ZICON.intl]].map(([v, l, i]) => `<button type="button" role="radio" data-place="${v}" aria-checked="${co.place === v}">${i}<span>${esc(l)}</span></button>`).join('')}</div>
        <div class="co-grid">${coFields().map(([k, label, hint, o]) => `<label class="field${o.wide ? ' co-wide' : ''}"><span class="label">${esc(label)}${o.opt ? ` <i>${esc(t('coOpt'))}</i>` : ''}</span>${o.list
          ? `<select data-co="${k}">${hint ? `<option value="">${esc(hint)}</option>` : ''}${o.list.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`
          : `<input data-co="${k}" type="${o.type || 'text'}" maxlength="120" placeholder="${esc(hint)}" autocomplete="${o.auto || 'off'}" enterkeyhint="next">`}</label>`).join('')}</div>
        <p class="co-eta" id="coEta"></p>`;
      const f = was && box.querySelector(`[data-co="${was}"]`); if (f) f.focus({ preventScroll: true });
    }
    $$('[data-co]', box).forEach(el => { if (el !== document.activeElement || el.value !== co[el.dataset.co]) el.value = co[el.dataset.co]; });
    const to = co.place === 'intl' && store.countries.find(c => c[0] === co.country);
    $('#coEta').textContent = co.place === 'cm' ? tx(coZone().eta) : `${to ? (to[3] ? t('coDays', to[3]) : t('coDaysAsk')) + ' ' : ''}${to && to[4] ? t('kgNote', money(to[4])) + ' ' : ''}${t('coElse')}`;
  }
  // "complete your kit": cheap add-ons that are not in the cart yet
  function crossSell() {
    const has = c => cart.some(l => (l.sel || [l]).some(x => (byId(x.id) || {}).cat === c));
    const list = ['sock-perf', 'shin', 'bag-adidas-box'].map(byId).filter(p => p && !has(p.cat));
    if (!list.length) return '';
    return `<div class="cross"><h4>${t('cross')}</h4><div>${list.map(p => `<button data-cross="${p.id}"><span class="cross-art">${Art.product(p)}</span><b>${esc(pName(p))}</b><i>${money(listPrice(p))}</i></button>`).join('')}</div></div>`;
  }
  const BIN = '<svg viewBox="0 0 24 24"><path class="lid" d="M4 7h16M9.5 7V4.5h5V7"/><path d="M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"/></svg>';
  /** Money that counts to its new value; the final text is always set, even if the page is in the background */
  const shown = new WeakMap();
  function countTo(el, to, suffix = '') {
    const from = shown.get(el) || 0, id = {}; el._run = id; shown.set(el, to);
    const put = v => { el.textContent = cur === 'XAF' ? num(Math.round(v)) + suffix : foreign(v); };
    if (from === to || reduced || document.hidden || !layers.includes($('#cart'))) { put(to); return; }
    const t0 = performance.now(), D = 520;
    const step = now => {
      if (el._run !== id) return;
      const k = Math.max(0, Math.min(1, (now - t0) / D)); put(k < 1 ? from + (to - from) * (1 - Math.pow(1 - k, 3)) : to);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (el._run === id) { el._run = null; put(to); } }, D + 40);   // slow phone: never leave a half-counted price
  }
  const move = (el, frames, ms, easing = 'cubic-bezier(.16,1,.3,1)') => (el && el.animate && !reduced ? el.animate(frames, { duration: ms, easing }) : null);
  let freshKey = null;   // the line that was just added: it lights up when the cart shows it
  function renderCart(intro) {
    const body = $('#cartBody');
    body.classList.toggle('still', intro !== true);   // no entrance animation when only refreshing
    if (!cart.length) {
      body.innerHTML = `<div class="cart-empty"><div class="ce-art">${Art.jersey({ p: 'solid', c1: '#26262C', c3: '#E4572E', n: '#E4572E' }, { view: 'back', name: 'FIT WEAR', number: 0 })}</div>
        <h4>${t('cartEmptyT')}</h4><p>${t('cartEmptyP')}</p><a href="#boutique" class="btn btn-primary" data-close-cart>${t('cartEmptyCta')}</a></div>`;
      $('#cartFoot').hidden = $('#cartMore').hidden = true;
    } else {
      $('#cartFoot').hidden = $('#cartMore').hidden = false;
      body.innerHTML = (ls.get('fw-sent', '') === cartSig() ? `<div class="sent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><p>${t('sentQ')}</p><button data-empty>${t('sentClear')}</button></div>` : '') + cart.map((l, i) => {
        if (l.pack) return packLine(l, i);
        const p = byId(l.id); const u = unitPrice(p, l);
        const opts = [];
        if (p.variants && l.variant != null) opts.push(`<span>${esc(tx(p.variants[l.variant]))}</span>`);
        if (l.size && l.size !== 'U') opts.push(`<span>${t('opts_size')} <b>${esc(sizeLabel(l.size))}</b></span>`);
        if (p.type === 'jersey') opts.push(`<span>${l.ver === 'player' ? t('opts_player') : t('opts_fan')}</span>`);
        if (l.name || l.num) opts.push(`<span class="floc">${esc([l.name, l.num].filter(Boolean).join(' '))}</span>`);
        const back = (l.name || l.num) && Art.printed(p);   // a printed shirt shows its real back
        return `<div class="line" data-key="${esc(l.key)}" style="--tint:${tint(p)};--i:${i}">
          <span class="line-bin" aria-hidden="true">${BIN}</span>
          <div class="line-card">
            <div class="line-art${back ? ' is-back' : ''}">${back || Art.product(p, { variant: l.variant })}</div>
            <div class="line-top"><h4>${esc(pName(p))}</h4><button class="rm" data-rm aria-label="${esc(t('remove') + ' : ' + pName(p))}">${BIN}</button></div>
            <p class="opts">${opts.join('')}</p>
            <div class="line-end"><div class="qty sm"><button data-lq="-1" aria-label="−"${l.qty <= 1 ? ' disabled' : ''}>−</button><output>${l.qty}</output><button data-lq="1" aria-label="+"${l.qty >= 20 ? ' disabled' : ''}>+</button></div>
              <span class="price"><b>${cur === 'XAF' ? num(u * l.qty) : foreign(u * l.qty)}</b>${cur === 'XAF' ? '<small>FCFA</small>' : ''}</span></div>
          </div>
        </div>`;
      }).join('') + crossSell();
      $$('.line-art.is-back', body).forEach((a, i) => { const l = cart.filter(x => (x.name || x.num) && Art.printed(byId(x.id)))[i]; if (l) { Art.setPrint(a, l.name, l.num); Art.reveal(a); } });
      $$('.line-art[data-packart]', body).forEach(a => { const l = cart.find(x => x.key === a.closest('.line').dataset.key), k = l && packPrint(l); if (k) { Art.setPrint(a, k.name, k.num); Art.reveal(a); } });
      const f = freshKey && $$('.line', body).find(x => x.dataset.key === freshKey);
      if (f && layers.includes($('#cart'))) { f.classList.add('fresh'); freshKey = null; }
    }
    // checkout
    renderCo();
    renderTotals();
  }
  function renderTotals() {
    const hc = $('#cartHeadCount'), n = String(count()); hc.hidden = !count();
    if (hc.textContent !== n) { hc.textContent = n; move(hc, [{ transform: 'scale(1.45)' }, { transform: 'none' }], 500); }
    const zone = coZone(), sub = subtotal();
    $('#cSub').textContent = money(sub);
    $('#coSum').textContent = [co.name.trim(), coCity(), co.place === 'cm' ? t('coCm') : coCountry() || t('coIntl')].filter(Boolean).join(' · ');
    $('#cShip').textContent = coKilo() ? t('perKg', money(coKilo())) : zone.fee == null ? t('feeWa') : zone.fee === 0 ? t('feeFree') : money(zone.fee);
    countTo($('#cTotal'), sub + (zone.fee || 0), ' FCFA'); $('#cExcl').hidden = zone.fee != null; $('#cFx').hidden = cur === 'XAF' || isAbroad(); $('#cFx').textContent = cur === 'XAF' ? '' : t('fxNote', fcfa(sub + (zone.fee || 0)));
    $('#cOrder').href = wa(orderMsg());
    updateBadges();
  }
  function orderMsg() {
    const zone = coZone();
    const lines = cart.map(l => (l.pack ? describePack(l) : describe(byId(l.id), l))).join('\n');
    const fee = coKilo() ? `${t('perKg', deal(coKilo()))}, ${t('kgAsk')}` : zone.fee == null ? t('feeWa') : fcfa(zone.fee);
    return [t('waHello'), '', lines, '', `${t('waSub')} : ${deal(subtotal())}${cur === zoneCur() ? '' : ` (≈ ${money(subtotal())})`}`, `${t('waShip')} : ${co.place === 'cm' ? t('coCm') : t('coIntl')} (${fee})`, '',
      `*${t('coTitle')}*`, ...coFields().filter(f => f[0] !== 'cityOther').map(([k, label]) => { const v = k === 'city' ? coCity() : k === 'country' ? coCountry() : k === 'how' ? t(co.how === 'pick' ? 'coPickup' : 'coHome') : co[k].trim(); return v ? `${label} : ${v}` : null; }).filter(Boolean), '', t('waThanks')].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
  }
  // packaging photos: a tap opens one large, a second tap closes it
  $('#packRow').addEventListener('click', e => {
    const b = e.target.closest('[data-pack]'); if (!b) return; const box = b.closest('.packed'), old = box.querySelector('.packed-big'), src = `img/packaging/${b.dataset.pack}.webp`, same = old && old.getAttribute('src') === src;
    if (old) old.remove(); if (same) return;
    $('#packRow').insertAdjacentHTML('beforebegin', `<img class="packed-big" src="${src}" width="810" height="1080" alt="${esc(t('packAlt'))}">`);
  });
  $('#cartMore').addEventListener('click', e => { if (e.target.matches('.packed-big')) e.target.remove(); });
  $('#cartBody').addEventListener('click', e => {
    const x = e.target.closest('[data-cross]');
    if (x) { closeLayer($('#cart')); openSheet(byId(x.dataset.cross), { needSize: sizesOf(byId(x.dataset.cross)).length > 1 }); return; }
    if (e.target.closest('[data-empty]')) { const old = cart; cart = []; saveCart(); renderCart(); toast(t('emptied'), t('undo'), () => { cart = [...old, ...cart.filter(l => !old.some(x => x.key === l.key))]; saveCart(); renderCart(); }); return; }
    if (e.target.closest('[data-close-cart]')) { e.preventDefault(); closeLayer($('#cart')); goShop(); return; }
    const line = e.target.closest('.line'); if (!line) return;
    const l = cart.find(x => x.key === line.dataset.key); if (!l) return;
    const q = e.target.closest('[data-lq]');
    if (q) {   // update the line in place: no flicker, focus and scroll stay put
      l.qty = Math.max(1, Math.min(20, l.qty + +q.dataset.lq)); saveCart();
      const o = line.querySelector('output'), up = +q.dataset.lq > 0; o.textContent = l.qty;
      move(o, [{ transform: `translateY(${up ? 14 : -14}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 320);
      const b = line.querySelector('.price b'), u = lineUnit(l); shown.set(b, u * (l.qty - +q.dataset.lq)); countTo(b, u * l.qty);
      line.querySelector('[data-lq="-1"]').disabled = l.qty <= 1; line.querySelector('[data-lq="1"]').disabled = l.qty >= 20;
      const sent = $('#cartBody .sent'); if (sent) sent.remove();
      renderTotals();
    }
    if (e.target.closest('[data-kedit]')) { closeLayer($('#cart')); openKit(l.pack, l); return; }
    if (e.target.closest('[data-rm]')) removeLine(line, l);
  });
  function removeLine(line, l, dir = 1) {
    const i = cart.indexOf(l); if (i < 0) return;
    const hadFocus = line.contains(document.activeElement);
    cart.splice(i, 1); saveCart(); line.classList.add('leaving'); renderTotals();
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      line.remove(); if (!$('#cartBody .leaving')) renderCart();
      if (hadFocus) ($('#cartBody .rm') || $('#cartHead [data-close]')).focus({ preventScroll: true });
    };
    const card = line.querySelector('.line-card'), h = line.offsetHeight;
    move(card, [{ transform: getComputedStyle(card).transform, opacity: 1 }, { transform: `translateX(${dir * 110}%) rotate(${dir * 4}deg)`, opacity: 0 }], 300, 'cubic-bezier(.5,0,.8,.4)');
    if (!reduced) { card.style.opacity = 0; line.animate([{ height: h + 'px', offset: 0 }, { height: h + 'px', offset: .45 }, { height: 0, marginBottom: 0, offset: 1 }], { duration: 560, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }); }
    setTimeout(finish, reduced ? 0 : 560);
    toast(t('removed'), t('undo'), () => {
      const same = cart.find(x => x.key === l.key);   // added again in the meantime
      if (same) same.qty = Math.min(20, same.qty + l.qty); else cart.splice(i, 0, l);
      freshKey = l.key; done = true; saveCart(); renderCart();
    });
  }
  // swipe a line to the left to remove it (touch screens)
  (() => {
    const body = $('#cartBody'); let g = null, block = false;
    body.addEventListener('pointerdown', e => {
      block = false;
      const line = e.pointerType !== 'mouse' && e.isPrimary && !e.target.closest('button') && e.target.closest('.line:not(.leaving)');
      g = line ? { line, card: line.querySelector('.line-card'), id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, on: false } : null;
    });
    body.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.on) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) return; g.on = block = true; g.line.classList.add('swiping'); try { g.card.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
      g.dx = dx > 0 ? dx * .18 : dx; g.card.style.transform = `translateX(${g.dx}px)`;
      g.line.classList.toggle('armed', g.dx < -96);
    });
    const end = e => {
      if (!g || e.pointerId !== g.id) return;
      const { line, card, dx, on } = g; g = null; if (!on) return;
      setTimeout(() => { block = false; }, 60);   // only the click born from this swipe is ignored
      const l = cart.find(x => x.key === line.dataset.key);
      if (e.type === 'pointerup' && dx < -96 && l) { removeLine(line, l, -1); return; }
      move(card, [{ transform: card.style.transform }, { transform: 'none' }], 420, 'cubic-bezier(.34,1.56,.64,1)');
      card.style.transform = ''; line.classList.remove('swiping', 'armed');
    };
    body.addEventListener('pointerup', end); body.addEventListener('pointercancel', end);
    body.addEventListener('click', e => { if (block) { block = false; e.preventDefault(); e.stopPropagation(); } }, true);
  })();
  // phone: pull the cart down by its header to close it
  (() => {
    const head = $('#cartHead'), panel = head.parentElement; let y0 = null, dy = 0, t0 = 0;
    head.addEventListener('touchstart', e => { if (innerWidth >= 600) return; y0 = e.touches[0].clientY; dy = 0; t0 = e.timeStamp; }, { passive: true });
    head.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 4) { panel.classList.add('dragging'); panel.style.setProperty('--drag', dy + 'px'); } }, { passive: true });
    const end = e => {
      if (y0 == null) return; y0 = null; panel.classList.remove('dragging');
      if (e.type === 'touchend' && (dy > 120 || (dy > 40 && dy / Math.max(1, e.timeStamp - t0) > .6))) closeLayer($('#cart'));
      panel.style.removeProperty('--drag');
    };
    head.addEventListener('touchend', end); head.addEventListener('touchcancel', end);
  })();
  $('#coForm').addEventListener('input', e => {
    const k = e.target.dataset.co; if (!k) return;
    co[k] = e.target.value; coTouched = true; ls.set('fw-checkout', co);
    const f = coFields().find(x => x[0] === k); if (f && coOk(f)) e.target.parentElement.classList.remove('err');
    renderCo(); renderTotals();
    if (co[k] === OTHER) { const n = $(`#coForm [data-co="${k}Other"]`); if (n) n.focus(); }      // "other": straight to typing the name
  });
  $('#coForm').addEventListener('click', e => {
    const b = e.target.closest('[data-place]'); if (!b || co.place === b.dataset.place) return;
    co.place = b.dataset.place; coTouched = true; ls.set('fw-checkout', co); renderCo(); renderTotals();
  });
  $('#cOrder').addEventListener('click', e => {
    const miss = coMissing();
    if (miss.length) {
      e.preventDefault();
      $('#checkout').open = true;
      miss.forEach(f => $(`#coForm [data-co="${f[0]}"]`).parentElement.classList.add('err'));
      const f = $(`#coForm [data-co="${miss[0][0]}"]`); f.focus({ preventScroll: true }); f.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      toast(miss.length > 1 ? t('needDel') : t('needOne', miss[0][1]));
      shake(f.parentElement);
      return;
    }
    ls.set('fw-sent', cartSig()); setTimeout(renderCart, 800);   // next time the cart opens, offer to empty it
  });
  addEventListener('storage', e => {   // same shop open in two tabs: keep both in step
    if (e.key === 'fw-cart') { cart = readCart(); renderCart(); }
    if (e.key === 'fw-favs') { favs = readFavs(); updateBadges(); renderGrid(true); }
  });
  function openCart() {
    const el = $('#cart'), first = !layers.includes(el);
    if (first) { shown.delete($('#cTotal')); $('#checkout').open = coMissing().length > 0; $('#cartScroll').scrollTop = 0; }
    openLayer(el); renderCart(first); updateTabbar();
    const f = $('#cartBody .fresh'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
  }
  $('#cartBtn').addEventListener('click', openCart);
  $('#tabCart').addEventListener('click', openCart);

  function updateBadges(bump) {
    const c = count();
    [['#cartCount', c], ['#tabCartCount', c], ['#favCount', favs.length]].forEach(([s, v]) => {
      const b = $(s); if (!b) return;
      b.hidden = !v; b.textContent = v;
      if (bump && s !== '#favCount') { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
    if (bump) move($('#cartBtn svg'), [{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '10deg' }, { rotate: '0deg' }], 520, 'ease-out');
    $('#favTabCount').textContent = favs.length ? favs.length : '';
  }

  /* ---------- packs: choose what goes in, item by item ----------
     A pack is one cart line: { pack, sel: [one choice per item], qty }. Items and kinds are in js/data.js */
  const packOf = id => (window.FW.packs || []).find(x => x.id === id && x.slots);
  const kindOf = (pk, i) => window.FW.packKinds[pk.slots[i]];
  const extraOf = (k, p) => (k.max && p && p.price > k.max ? k.extra || 0 : 0);                       // a retro shirt costs a little more in a pack
  const packPrice = (pk, sel) => sel.reduce((n, s, i) => n + extraOf(kindOf(pk, i), byId(s.id)), pk.price);
  // flags for the personalised boots: every country, plus England, Scotland and Wales
  const FLAGS = 'CM AF ZA AL DZ DE AD AO AG SA AR AM AU AT AZ BS BH BD BB BE BZ BJ BT BY BO BA BW BR BN BG BF BI KH CA CV CL CN CY CO KM CG CD KP KR CR CI HR CU CW DK DJ DM EG AE EC ER ES EE SZ US ET FJ FI FR GA GM GE GH GR GD GP GT GN GQ GW GY GF HT HN HU IN ID IQ IR IE IS IL IT JM JP JO KZ KE KG KI XK KW LA LS LV LB LR LY LI LT LU MK MG MY MW MV ML MT MA MH MQ MU MR MX FM MD MC MN ME MZ MM NA NR NP NI NE NG NO NZ OM UG UZ PK PW PS PA PG PY NL PE PH PL PR PT QA RE CF DO CZ RO GB RU RW KN SM VC LC SB SV WS ST SN RS SC SL SG SK SI SO SD SS LK SE CH SR SY TJ TW TZ TD TH TL TG TO TT TN TM TR TV UA UY VU VA VE VN YE ZM ZW'.split(' ').concat('ENG', 'SCO', 'WAL');
  const UK = { ENG: ['Angleterre', 'England', 'gbeng'], SCO: ['Écosse', 'Scotland', 'gbsct'], WAL: ['Pays de Galles', 'Wales', 'gbwls'] };
  let flagNames = null, flagLang = '';
  const flagName = c => {
    if (flagLang !== lang) { flagLang = lang; try { flagNames = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) { flagNames = null; } }
    return UK[c] ? UK[c][lang === 'fr' ? 0 : 1] : (flagNames && flagNames.of(c)) || c;
  };
  const flagIcon = c => (UK[c] ? '🏴' + [...UK[c][2]].map(x => String.fromCodePoint(0xE0000 + x.charCodeAt(0))).join('') + String.fromCodePoint(0xE007F) : String.fromCodePoint(...[...c].map(x => 0x1F1A5 + x.charCodeAt(0))));
  const flagList = () => FLAGS.map(c => [c, flagName(c)]).sort((a, b) => (b[0] === 'CM') - (a[0] === 'CM') || a[1].localeCompare(b[1], lang));
  const packName = (pk, f = money) => `${t('kPack')} ${f(pk.price)}${pk.opt ? ` · ${t('packOpt')} ${pk.opt}` : ''}`;
  const itemName = (pk, i) => tx(pk.items)[i].replace(/^1 | au choix$| of your choice$/g, '').replace(/^./, c => c.toUpperCase());
  const poolOf = k => products.filter(p => p.price != null && (k.ids ? k.ids.includes(p.id) : k.cat ? p.cat === k.cat : p.type === k.type && !p.junior && (k.ver !== 'player' || hasPlayer(p))));
  const shirtsOf = pk => pk.slots.map((s, i) => i).filter(i => kindOf(pk, i).type === 'jersey');
  const blank = (pk, i) => { const k = kindOf(pk, i), only = !k.print && poolOf(k); return k.print ? { on: shirtsOf(pk)[0], name: '', num: '', none: false } : { id: only.length === 1 ? only[0].id : null, variant: null, size: null, text: '', flag: '' }; };
  /** what is still missing in one item: '' when it is complete */
  function lacks(pk, sel, i) {
    const s = sel[i]; if (kindOf(pk, i).print) return !sel[s.on].id ? 'kFirst' : s.none || s.name || s.num ? '' : 'kNeedPrint';
    const p = byId(s.id); return !p ? 'kNeedItem' : p.variants && s.variant == null ? 'kNeedVar' : !s.size && sizesOf(p).length > 1 ? 'pickSize' : '';
  }
  /** choices from the form or a saved cart, cleaned; anything that no longer exists is asked again */
  function tidy(pk, list) {
    return pk.slots.map((x, i) => {
      const k = kindOf(pk, i), b = blank(pk, i), s = (Array.isArray(list) && list[i]) || {};
      if (k.print) { const none = !!s.none; return { on: shirtsOf(pk).includes(s.on) ? s.on : b.on, name: none ? '' : cleanName(String(s.name || '')).trim(), num: none ? '' : cleanNum(String(s.num ?? '')), none }; }
      const p = poolOf(k).find(q => q.id === s.id) || byId(b.id); if (!p) return b;
      const sz = sizesOf(p), v = s.variant;
      return { id: p.id, variant: p.variants && Number.isInteger(v) && p.variants[v] ? v : null, size: sz.length === 1 ? sz[0] : sz.includes(s.size) ? s.size : null, text: k.text ? cleanBoot(String(s.text || '')).trim() : '', flag: k.text && FLAGS.includes(s.flag) ? s.flag : '' };
    });
  }
  const BOOT_MAX = 8, cleanBoot = s => [...s].slice(0, BOOT_MAX).join('');                          // what fits on a boot (partner, 25 Dec 2026)
  const packKey = (id, sel) => 'pack|' + id + '|' + JSON.stringify(sel);
  function readPack(l) {
    const pk = packOf(l.pack); if (!pk) return null; const sel = tidy(pk, l.sel);
    if (sel.some((s, i) => lacks(pk, sel, i))) return null;
    return { key: packKey(pk.id, sel), pack: pk.id, sel, qty: Math.max(1, Math.min(20, Math.trunc(+l.qty) || 1)) };
  }
  /** one item in words, for the steps, the cart and the WhatsApp message */
  function choice(pk, sel, i, full) {
    const s = sel[i]; if (lacks(pk, sel, i)) return '';
    if (kindOf(pk, i).print) return s.none ? t('kNoPrint') : [s.name, s.num].filter(Boolean).join(' ') + (full || shirtsOf(pk).length > 1 ? ` ${t('kFor')} ${pName(byId(sel[s.on].id))}${shirtsOf(pk).length > 1 ? ` (${itemName(pk, s.on).toLowerCase()})` : ''}` : '');
    const p = byId(s.id), k = kindOf(pk, i);
    return [k.ids ? '' : pName(p), p.variants ? tx(p.variants[s.variant]) : '', s.size && s.size !== 'U' ? `${t('opts_size')} ${sizeLabel(s.size)}` : '', s.text.trim() ? `${t('kTextS')} : ${s.text.trim()}` : '', s.flag ? `${t('kFlagS')} : ${flagName(s.flag)} ${flagIcon(s.flag)}` : '', extraOf(k, p) ? `${t('kExtra')} +${(full ? fcfa : money)(extraOf(k, p))}` : ''].filter(Boolean).join(' · ');
  }
  function describePack(l) {
    const pk = packOf(l.pack);
    return `🎁 *${packName(pk, fcfa).toUpperCase()}*\n${l.sel.map((s, i) => `   ${i + 1}. ${itemName(pk, i)} : ${choice(pk, l.sel, i, true)}`).join('\n')}\n   ${l.qty} × ${deal(packPrice(pk, l.sel))} = ${deal(packPrice(pk, l.sel) * l.qty)}`;
  }
  /** the shirt that shows the pack in the cart, from the back with its print */
  function packPrint(l) { const pk = packOf(l.pack), s = l.sel.find((x, i) => kindOf(pk, i).print); return s && !s.none && hasPrint(byId(l.sel[s.on].id)) ? { p: byId(l.sel[s.on].id), name: s.name, num: s.num } : null; }
  function packLine(l, i) {
    const pk = packOf(l.pack), pr = packPrint(l), first = l.sel[0], p = pr ? pr.p : byId(first.id), v = packPrice(pk, l.sel) * l.qty;
    return `<div class="line is-pack" data-key="${esc(l.key)}" style="--tint:${tint(p)};--i:${i}">
      <span class="line-bin" aria-hidden="true">${BIN}</span>
      <div class="line-card">
        <div class="line-art"${pr ? ' data-packart' : ''}>${pr ? Art.printed(p) : Art.product(p, { variant: first.variant })}</div>
        <div class="line-top"><h4>${esc(packName(pk))}</h4><button class="rm" data-rm aria-label="${esc(t('remove') + ' : ' + packName(pk))}">${BIN}</button></div>
        <ul class="k-list">${l.sel.map((s, n) => `<li><b>${esc(itemName(pk, n))}</b> ${esc(choice(pk, l.sel, n))}</li>`).join('')}</ul>
        <button class="link" data-kedit>${t('kEdit')}</button>
        <div class="line-end"><div class="qty sm"><button data-lq="-1" aria-label="−"${l.qty <= 1 ? ' disabled' : ''}>−</button><output>${l.qty}</output><button data-lq="1" aria-label="+"${l.qty >= 20 ? ' disabled' : ''}>+</button></div>
          <span class="price"><b>${cur === 'XAF' ? num(v) : foreign(v)}</b>${cur === 'XAF' ? '<small>FCFA</small>' : ''}</span></div>
      </div>
    </div>`;
  }

  const kit = { pk: null, sel: [], at: 0, q: '', more: 0, edit: null };
  const kAll = () => kit.sel.every((s, i) => !lacks(kit.pk, kit.sel, i));
  function openKit(id, line) {
    const pk = packOf(id); if (!pk) return;
    if (line) Object.assign(kit, { pk, sel: tidy(pk, line.sel), at: 0, edit: line.key });
    else if (kit.pk !== pk || kit.edit) Object.assign(kit, { pk, sel: tidy(pk, []), at: 0, edit: null });       // the same pack opened again: the choices are still there
    kit.q = ''; kit.more = 0; renderKit(); $('#kSheet .sheet-panel').scrollTop = 0; openLayer($('#kSheet'));
  }
  const kSmall = src => Art.thumb(src);
  function kResults(i) {
    const k = kindOf(kit.pk, i), words = norm(kit.q).split(/\s+/).filter(Boolean), step = innerWidth < 700 ? 12 : 15;
    const best = p => ((p.tags || []).includes('best') ? 0 : 1);
    const list = poolOf(k).filter(p => words.every(w => p._hay.includes(w))).sort((a, b) => best(a) - best(b)), n = step * (kit.more + 1);
    return (list.some(p => extraOf(k, p)) ? `<p class="fine k-note">${t('kRetro', money(k.extra))}</p>` : '') + `<div class="k-grid">${list.slice(0, n).map(p => `<button data-kpick="${p.id}">${p.img ? kSmall(p.img) : Art.product(p)}<span>${esc(pName(p))}${extraOf(k, p) ? `<em class="k-plus">+${money(extraOf(k, p))}</em>` : ''}</span></button>`).join('')}</div>`
      + (list.length ? '' : `<p class="fine">${t('kNone')}</p>`) + (list.length > n ? `<button class="btn btn-ghost btn-block" data-kmore>${t('kMore', list.length - n)}</button>` : '');
  }
  function kBody(i) {
    const pk = kit.pk, k = kindOf(pk, i), s = kit.sel[i];
    if (k.print) {
      const on = shirtsOf(pk).filter(n => kit.sel[n].id), p = byId(kit.sel[s.on].id); if (!p) return `<p class="fine">${t('kFirst')}</p>`; const pl = p.player;
      return `${on.length > 1 ? `<p class="label">${t('kOn')}</p><div class="sizes">${on.map(n => `<button class="size" aria-pressed="${n === s.on}" role="radio" aria-checked="${n === s.on}" data-kon="${n}">${esc(pName(byId(kit.sel[n].id)))}</button>`).join('')}</div>` : ''}
        <div class="k-print"><div class="k-art" id="kArt" style="--tint:${tint(p)}"></div><div>
          <div class="floc-fields on"><input id="kName" maxlength="12" placeholder="${esc(t('namePh'))}" aria-label="${esc(t('namePh'))}" autocomplete="off" value="${esc(s.name)}"${s.none ? ' disabled' : ''}><input id="kNum" maxlength="2" inputmode="numeric" placeholder="N°" aria-label="N°" autocomplete="off" value="${esc(s.num)}"${s.none ? ' disabled' : ''}>
          ${pl ? `<button class="link" data-kstar>${esc(t('flocTry', pl[0], pl[1]))}</button>` : ''}</div>
          <label class="switch"><input type="checkbox" id="kNone"${s.none ? ' checked' : ''}><span class="sw"></span><span><b>${t('kNoPrint')}</b></span></label></div></div>`;
    }
    const p = byId(s.id), many = poolOf(k).length > 1;
    if (!p) return `${poolOf(k).length > 8 ? `<input class="k-find" id="kFind" type="search" placeholder="${esc(t(k.type === 'jersey' ? 'kFind' : 'kFindB'))}" aria-label="${esc(t(k.type === 'jersey' ? 'kFind' : 'kFindB'))}" value="${esc(kit.q)}" autocomplete="off">` : ''}<div id="kResults">${kResults(i)}</div>`;
    const sz = sizesOf(p);
    return (many ? `<div class="k-chosen">${p.img ? kSmall((p.variantImg && p.variantImg[s.variant || 0]) || p.img) : Art.product(p)}<b>${esc(pName(p))}</b><button class="link" data-kchange>${t('kChange')}</button></div>` : '')
      + (p.variants ? `<p class="label">${t('variant')}</p><div class="k-grid small">${p.variants.map((v, n) => `<button data-kvar="${n}" aria-pressed="${n === s.variant}">${kSmall((p.variantImg && p.variantImg[n]) || p.img)}<span>${esc(tx(v))}</span></button>`).join('')}</div>` : '')
      + (sz.length > 1 ? `<div class="label-row"><p class="label">${t('size')}</p>${k.type === 'jersey' ? `<button class="link" data-open-sizes>${t('sizeGuide')}</button>` : ''}</div><div class="sizes">${sz.map(z => `<button class="size" role="radio" aria-checked="${z === s.size}" data-ksize="${z}">${sizeLabel(z)}</button>`).join('')}</div>` : '')
      + (k.text ? `<label class="field"><span class="fine">${t('kText')}</span><input id="kText" maxlength="${BOOT_MAX}" value="${esc(s.text)}" autocomplete="off"></label>
        <label class="field"><span class="fine">${t('kFlag')}</span><select id="kFlag"><option value="">${t('kNoFlag')}</option>${flagList().map(([c, n]) => `<option value="${c}"${c === s.flag ? ' selected' : ''}>${flagIcon(c)} ${esc(n)}</option>`).join('')}</select></label>` : '');
  }
  function renderKit() {
    const pk = kit.pk; if (!pk) return;
    $('#kTitle').textContent = packName(pk); $('#kPrice').textContent = money(packPrice(pk, kit.sel));
    $('#kSteps').innerHTML = pk.slots.map((x, i) => { const ok = !lacks(pk, kit.sel, i), on = i === kit.at;
      return `<section class="k-step${ok ? ' ok' : ''}${on ? ' on' : ''}"><button class="k-top" data-kstep="${i}" aria-expanded="${on}"><i>${ok ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : i + 1}</i><span><b>${esc(itemName(pk, i))}</b><em>${esc(choice(pk, kit.sel, i))}</em></span></button>${on ? `<div class="k-body">${kBody(i)}</div>` : ''}</section>`; }).join('');
    kArt(); kFoot();
  }
  function kArt() {
    const box = $('#kArt'); if (!box) return; const s = kit.sel[kit.at], p = byId(kit.sel[s.on].id);
    if (hasPrint(p)) Art.mount(box, p.id, () => Art.printed(p), { set: el => Art.setPrint(el, s.name, s.num) });
    else Art.mount(box, [p.id, s.name, s.num].join('|'), () => Art.jersey(artOf(p), { view: 'back', name: s.name, number: s.num }));
  }
  function kFoot() {
    const n = kit.sel.filter((s, i) => !lacks(kit.pk, kit.sel, i)).length;
    $('#kCount').textContent = t('kDone', n, kit.sel.length); $('#kGo').textContent = t(kAll() ? (kit.edit ? 'kSave' : 'kAdd') : 'kNext'); $('#kHint').textContent = '';
    const top = $(`#kSteps [data-kstep="${kit.at}"]`); if (top) top.querySelector('em').textContent = choice(kit.pk, kit.sel, kit.at);
  }
  function kStep(i) {
    kit.at = i; kit.q = ''; kit.more = 0; renderKit();
    const el = $$('#kSteps .k-step')[i], panel = $('#kSheet .sheet-panel'); if (el) panel.scrollTo({ top: Math.max(0, el.offsetTop - 12), behavior: reduced ? 'auto' : 'smooth' });
  }
  $('#packGrid').addEventListener('click', e => { const b = e.target.closest('[data-kit]'); if (b) openKit(b.dataset.kit); });
  $('#kSteps').addEventListener('click', e => {
    const at = q => e.target.closest(q), s = kit.sel[kit.at]; let b;
    if ((b = at('[data-kstep]'))) { if (+b.dataset.kstep !== kit.at) kStep(+b.dataset.kstep); return; }
    if ((b = at('[data-kpick]'))) { const p = byId(b.dataset.kpick), sz = sizesOf(p); s.id = p.id; s.variant = null; s.size = sz.length === 1 ? sz[0] : sz.includes(s.size) ? s.size : null; kStep(kit.at); return; }
    if (at('[data-kchange]')) { s.id = null; kStep(kit.at); return; }
    if (at('[data-kmore]')) { kit.more++; $('#kResults').innerHTML = kResults(kit.at); return; }
    if ((b = at('[data-kvar]'))) s.variant = +b.dataset.kvar; else if ((b = at('[data-ksize]'))) s.size = b.dataset.ksize; else if ((b = at('[data-kon]'))) s.on = +b.dataset.kon;
    else if (at('[data-kstar]')) { const pl = byId(kit.sel[s.on].id).player; s.none = false; s.name = pl[0]; s.num = String(pl[1]); } else return;
    renderKit();
  });
  $('#kSteps').addEventListener('input', e => {
    const el = e.target, s = kit.sel[kit.at];
    if (el.id === 'kFind') { kit.q = el.value; kit.more = 0; $('#kResults').innerHTML = kResults(kit.at); return; }
    if (el.id === 'kNone') { s.none = el.checked; if (s.none) s.name = s.num = ''; renderKit(); return; }
    if (el.id === 'kName') { el.value = cleanName(el.value); s.name = el.value.trim(); kArt(); }
    if (el.id === 'kNum') { el.value = cleanNum(el.value); s.num = el.value; kArt(); }
    if (el.id === 'kText') s.text = el.value = cleanBoot(el.value);
    if (el.id === 'kFlag') s.flag = el.value;
    kFoot();
  });
  $('#kGo').addEventListener('click', () => {
    const pk = kit.pk; if (!pk) return; const gap = i => lacks(pk, kit.sel, i);
    if (gap(kit.at)) { $('#kHint').textContent = t(gap(kit.at)); const b = $('#kSteps .k-body'); shake(b); return; }
    if (!kAll()) { const n = pk.slots.length; let i = kit.at; do i = (i + 1) % n; while (!gap(i)); kStep(i); return; }
    const sel = tidy(pk, kit.sel), key = packKey(pk.id, sel), old = kit.edit ? cart.findIndex(l => l.key === kit.edit) : -1, was = old > -1 ? cart.splice(old, 1)[0] : null, same = cart.find(l => l.key === key);
    if (same) same.qty = Math.min(20, same.qty + (was ? was.qty : 1)); else cart.splice(old > -1 ? old : cart.length, 0, { key, pack: pk.id, sel, qty: was ? was.qty : 1 });
    const edited = !!kit.edit; kit.pk = kit.edit = null; freshKey = key; saveCart(); closeLayer($('#kSheet')); openCart(); updateBadges(true); toast(t(edited ? 'kSaved' : 'kAdded'));
  });

  /* ---------- fly to cart ---------- */
  function fly(fromEl, done) {
    const target = innerWidth < 900 ? $('#tabCart') : $('#cartBtn');
    if (!fromEl || reduced || !target) { done && done(); return; }
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'flyer';
    const svg = fromEl.querySelector('svg, img'); f.innerHTML = svg ? svg.outerHTML : '';
    const size = Math.min(a.width, 160);
    f.style.width = f.style.height = size + 'px';
    f.style.left = (a.left + a.width / 2 - size / 2) + 'px'; f.style.top = (a.top + a.height / 2 - size / 2) + 'px';
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    f.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * .5}px, ${dy * .5 - 120}px) scale(.6) rotate(-14deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-30deg)`, opacity: .6 }
    ], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); done && done(); };
  }

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg, action, fn) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button>${esc(action)}</button>` : '');
    if (action) el.querySelector('button').onclick = () => { el.classList.remove('show'); fn && fn(); };
    el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3400);
  }

  /* ---------- studio ---------- */
  const ST_PICKS = ['ars-h', 'mun-h', 'bar-h', 'rma-h', 'psg-a', 'liv-h', 'cmr-wc-h', 'cmr-wc-a', 'rma-3', 'rma-a', 'ars-a', 'ars-3', 'mil-h', 'int-h', 'che-h', 'psg-3', 'mci-h', 'mci-a', 'bar-3', 'om-a', 'liv-3', 'bay-a', 'atm-h', 'om-h', 'rcl-h'].filter(id => byId(id) && hasPrint(byId(id)));
  const st = { id: ST_PICKS[0], name: '', num: '', size: null, turned: true };
  function renderStudio() {
    $('#stPicks').innerHTML = ST_PICKS.map(id => {
      const p = byId(id);
      return `<button class="st-pick" data-pick="${id}" aria-pressed="${id === st.id}" title="${esc(pName(p))}">${Art.thumb(p.img)}<span>${p.abbr}${p.variants ? '' : ' · ' + t('kit_' + p.kit).slice(0, 3)}</span></button>`;
    }).join('');
    $('#stSizes').innerHTML = SIZES.jersey.map(s => `<button class="size" role="radio" aria-checked="${s === st.size}" data-size="${s}">${s}</button>`).join('');
    studioDraw(); studioPrice();
  }
  function studioDraw() {
    const p = byId(st.id);
    if (!stNear) return;
    // both sides change together, when both are whole
    const k0 = st.num === '' ? '10' : st.num, dim = el => { const n = el.querySelector('.pn'), k = el.querySelector('.pk'); if (n) n.style.opacity = st.name ? 1 : .4; if (k) k.style.opacity = st.num === '' ? .4 : 1; };
    const flip = $('#stFlip'), frame = () => { if (byId(st.id) === p) { flip.classList.toggle('scene', !!p.scene); flip.classList.toggle('worn', Art.isWorn(p) && !p.scene); } };
    const jobs = [Art.mount($('#stFront'), p.id, () => Art.front(p) || Art.product(p), { set: el => { if (Art.setFront(el, k0)) dim(el); } }),
      Art.mount($('#stBack'), p.id, () => Art.printed(p), { set: el => { Art.setPrint(el, st.name || t('stNamePh'), k0); dim(el); }, done: frame })];
    $('#stLabel').textContent = pName(p);
    const on3 = main3 && main3.active && main3.host === stage3();
    if (on3) { const k = studioPrint(); main3.text(k.name, k.num, k.fnum, k.fade); }
    if (st.was !== st.turned && turns(p) && st.was != null) studioTurn(); else if (!on3) $('#stFlip').classList.toggle('turned', st.turned);
    st.was = st.turned; return Promise.all(jobs);
  }
  let stNear = false;       // the studio is far down the page: its photos wait until the visitor gets close
  const stage3 = () => $('.studio-stage');
  const studioPrint = () => { const p = byId(st.id), k = st.num === '' ? '10' : st.num; return { name: st.name || t('stNamePh'), num: k, fnum: Art.frontOf(p) ? k : '', fade: [st.name ? 1 : .4, st.num === '' ? .4 : 1] }; };
  let stLifting = null, stSeen = true;
  function studioLift() {
    const p = byId(st.id), flip = $('#stFlip'); if (!turns(p) || !stSeen) return Promise.resolve(false);
    if (main3.shown && main3.host === stage3()) return Promise.resolve(true);
    if (stLifting && stLifting.p === p) return stLifting.job;
    const me = stLifting = { p };
    me.job = inTime(main3.start({ host: stage3(), box: flip, p, side: flip.classList.contains('turned') ? 1 : 0, ...studioPrint(), ...backdrop(p), at: b => ({ x: b.offsetLeft, y: b.offsetTop }),
      onlost: () => flip.classList.toggle('turned', st.turned),
      onrest: s => { st.turned = st.was = !!s; flip.classList.toggle('turned', st.turned); return studioDraw(); } }), 2500).catch(() => false).then(up => {
      if (stLifting !== me) return false; stLifting = null;
      if (!up || byId(st.id) !== p) { main3.end(); return false; }
      const k = studioPrint(); main3.text(k.name, k.num, k.fnum, k.fade); return true;
    });
    return me.job;
  }
  async function studioTurn() {
    st.was = st.turned;
    if (await studioLift()) main3.turn(st.turned ? 1 : 0); else $('#stFlip').classList.toggle('turned', st.turned);
  }
  function studioPrice() {
    const p = byId(st.id);
    $('#stPrice').textContent = money(unitPrice(p, { name: st.name, num: st.num }));
  }
  $('#stPicks').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    st.id = b.dataset.pick; stLifting = null; if (main3) { main3.end(); $('#stFlip').classList.toggle('turned', st.turned); main3.prepare(byId(st.id)); }
    $$('#stPicks .st-pick').forEach(x => x.setAttribute('aria-pressed', x === b));
    const flip = $('#stFlip');
    if (!reduced) flip.animate([{ transform: `rotateY(${st.turned ? 180 : 0}deg) scale(1)` }, { transform: `rotateY(${st.turned ? 180 : 0}deg) scale(.92)` }, { transform: `rotateY(${st.turned ? 180 : 0}deg) scale(1)` }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
    setTimeout(() => { studioDraw(); studioPrice(); }, reduced ? 0 : 160);
  });
  $('#stName').addEventListener('input', e => { e.target.value = cleanName(e.target.value); st.name = e.target.value.trim(); if (!st.turned) { st.turned = true; } studioDraw(); studioPrice(); $('#stHint').textContent = ''; });
  $('#stNum').addEventListener('input', e => { e.target.value = cleanNum(e.target.value); st.num = e.target.value; if (!st.turned && !Art.frontOf(byId(st.id))) st.turned = true; studioDraw(); studioPrice(); $('#stHint').textContent = ''; });
  $('#stTurn').addEventListener('click', () => { st.turned = !st.turned; studioTurn(); });
  $('#stSizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (!b) return; st.size = b.dataset.size; $$('#stSizes .size').forEach(x => x.setAttribute('aria-checked', x === b)); $('#stHint').textContent = ''; });
  $('#stAdd').addEventListener('click', () => {
    if (!st.size) { $('#stHint').textContent = t('pickSize'); shake($('#stSizes')); return; }
    addToCart(byId(st.id), { size: st.size, ver: 'fan', name: st.name, num: st.num, qty: 1 }, $('#stBack'));
  });
  // drag to rotate the studio shirt
  (function () {
    const stage = $('.studio-stage'); let x0 = null;
    new IntersectionObserver((es, ob) => { if (es.some(x => x.isIntersecting)) { ob.disconnect(); stNear = true; studioDraw(); } }, { rootMargin: '1000px' }).observe(stage);
    let away = false;       // same care as on the product page when it comes back on screen
    new IntersectionObserver(es => {
      const now = es[es.length - 1].isIntersecting; stSeen = now;
      if (!now) { away = true; if (main3 && main3.host === stage) main3.settle(); } else if (away && stNear) { away = false; Art.unmount($('#stBack')); studioDraw(); }
    }, { rootMargin: '160px 0px' }).observe(stage);
    if (D3) {
      $('#stFlip').classList.add('still');
      draggable(stage, { can: () => turns(byId(st.id)), width: () => $('#stFlip').offsetWidth || 320, lift: studioLift, start: () => { }, end: () => { }, flick: () => { st.turned = !st.turned; studioTurn(); } });
      new IntersectionObserver((es, ob) => { if (es.some(x => x.isIntersecting)) { ob.disconnect(); main3.prepare(byId(st.id)); } }, { rootMargin: '300px' }).observe(stage);
      return;
    }
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; });
    addEventListener('pointerup', e => {
      if (x0 == null) return;
      if (Math.abs(e.clientX - x0) > 40) { st.turned = !st.turned; $('#stFlip').classList.toggle('turned', st.turned); }
      x0 = null;
    });
    addEventListener('pointercancel', () => { x0 = null; });
  })();

  /* ---------- zones / faq / gallery ---------- */
  function renderZones() {
    $('#zones').innerHTML = store.zones.map(z => `<div class="zone"><span class="zone-ico">${ZICON[z.id] || ZICON.cmr}</span>
      <div><b>${esc(tx(z.label))}</b><span>${esc(tx(z.eta))}</span></div>
      <em>${z.fee == null ? '' : z.fee === 0 ? t('feeFree') : money(z.fee)}</em></div>`).join('');
  }
  function renderPacks() {
    const grid = $('#packGrid'); if (!grid || !window.FW.packs) return;
    const off = isAbroad() && !store.packsAbroad; $('#packs').hidden = off; $$('a[href="#packs"]').forEach(a => { a.style.display = off ? 'none' : ''; });
    grid.innerHTML = window.FW.packs.map((pk, i) => {
      const items = tx(pk.items);
      return `<article class="pack${pk.hot ? ' hot' : ''}" data-reveal style="--rd:${(i % 4) * 0.07}s">
        ${pk.hot ? `<span class="pack-badge">${t('packHot')}</span>` : ''}
        ${pk.opt ? `<span class="pack-opt">${t('packOpt')} ${pk.opt}</span>` : ''}
        <p class="pack-price">${priceHTML(pk.price)}</p>
        <ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <button class="btn ${pk.hot ? 'btn-primary' : 'btn-ghost'} btn-block" data-kit="${pk.id}">${t('packCta')}</button>
      </article>`;
    }).join('');
    $$('#packGrid [data-reveal]').forEach(el => io.observe(el));
  }
  function renderFaq() {
    $('#faqList').innerHTML = t('faq').map(([q, a], i) => `<details class="qa" ${i === 0 ? 'open' : ''}><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('');
  }
  function renderGallery() {
    const g = $('#gallery');
    const shots = [1, 20, ...Array.from({ length: 18 }, (_, i) => i + 2)];   // newest right after the wide one
    g.innerHTML = shots.map((n, i) => `<a class="shot${i ? '' : ' wide'}" href="${store.instagram}" target="_blank" rel="noopener" draggable="false" aria-label="Instagram ${store.instagramHandle}"><img src="img/community/team-${String(n).padStart(2, '0')}.webp" width="${i ? 720 : 900}" height="${i ? 884 : 900}" alt="" loading="lazy" decoding="async"></a>`).join('');
  }

  /* ---------- marquees (scroll-reactive, draggable) ---------- */
  let scrollVel = 0, lastY = scrollY;
  function setupMarquee(el) {
    const speed = +el.dataset.marquee || 40;
    const originals = Array.from(el.children);
    const n = originals.length;
    let guard = 0;
    while (el.scrollWidth < innerWidth * 1.2 && guard++ < 8) originals.forEach(c => el.appendChild(markClone(c.cloneNode(true))));
    const unit = el.children.length;
    Array.from(el.children).slice(0, unit).forEach(c => el.appendChild(markClone(c.cloneNode(true))));
    const period = () => el.children[unit].offsetLeft - el.children[0].offsetLeft;
    let x = 0, P = period(), dragging = false, dx0 = 0, x0 = 0, moved = 0, hover = false;
    new ResizeObserver(() => { P = period(); }).observe(el);   // fonts, language and screen changes
    let seen = true, running = false;
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }, { rootMargin: '120px' }).observe(el.parentElement);
    if ('drag' in el.dataset) {
      el.addEventListener('pointerdown', e => { dragging = true; moved = 0; dx0 = e.clientX; x0 = x; });
      el.addEventListener('pointermove', e => { if (!dragging) return; moved = Math.max(moved, Math.abs(e.clientX - dx0)); if (moved > 6 && !el.classList.contains('dragging')) { el.classList.add('dragging'); el.setPointerCapture(e.pointerId); } x = x0 + (e.clientX - dx0); });
      const end = () => { dragging = false; el.classList.remove('dragging'); };
      addEventListener('pointerup', end); addEventListener('pointercancel', end);
      el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
      el.addEventListener('pointerleave', () => { hover = false; });
    }
    let last = performance.now();
    function tick(now) {
      if (!seen) { running = false; return; }
      const dt = Math.max(0, Math.min(64, now - last)) / 1000; last = now;
      if (layers.length) { requestAnimationFrame(tick); return; }   // still background behind an open panel: the blur is free
      if (!dragging && !reduced) {
        const boost = 'scrollboost' in el.dataset ? Math.min(12, Math.abs(scrollVel) * 0.6) : 0;
        x -= speed * dt * (hover ? 0.25 : 1) * (1 + boost);
      }
      if (P > 0) { while (x <= -P) x += P; while (x > 0) x -= P; }
      el.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    }
    running = true; requestAnimationFrame(tick);
    return n;
  }
  function markClone(c) {
    c.setAttribute('aria-hidden', 'true');
    if (c.matches('button, a')) c.tabIndex = -1;
    c.querySelectorAll('button, a').forEach(x => (x.tabIndex = -1));
    return c;
  }

  /* ---------- header / scroll ---------- */
  const header = $('#header');
  let ticking = false;
  function onScroll() {
    const y = scrollY;
    scrollVel = scrollVel * 0.8 + (y - lastY) * 0.2;
    header.classList.toggle('scrolled', y > 10);
    const goingDown = y > lastY + 2, goingUp = y < lastY - 2;
    if (goingDown && y > 400 && !layers.length) header.classList.add('hide');
    if (goingUp || y < 200) header.classList.remove('hide');
    document.body.classList.toggle('header-shown', !header.classList.contains('hide'));
    lastY = y;
    // hero scroll spread
    const hs = $('#heroStage'); if (hs) hs.style.setProperty('--sp', Math.min(1, y / innerHeight).toFixed(3));
    // footer big text
    const big = $('#bigText'); const fr = big.parentElement.getBoundingClientRect();
    if (fr.top < innerHeight) big.style.transform = `translate3d(${(fr.top - innerHeight) * 0.35}px,0,0)`;
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  // decay scroll velocity when idle
  setInterval(() => { scrollVel *= 0.7; }, 100);

  /* ---------- tab bar active state ---------- */
  const secMap = [['#hero', 'home'], ['#boutique', 'shop'], ['#flocage', 'studio']];
  let activeTab = 'home';
  const io2 = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { activeTab = secMap.find(([s]) => $(s) === e.target)[1]; updateTabbar(); } });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secMap.forEach(([s]) => io2.observe($(s)));
  function updateTabbar() {
    const cartOpen = layers.includes($('#cart'));
    $$('.tabbar [data-tab]').forEach(a => a.classList.toggle('on', cartOpen ? a.dataset.tab === 'cart' : a.dataset.tab === activeTab));
  }

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  function setupReveal() {
    $$('[data-reveal]').forEach(el => {
      const sibs = $$(':scope > [data-reveal]', el.parentElement);
      el.style.setProperty('--rd', (sibs.indexOf(el) * 0.08).toFixed(2) + 's');
      io.observe(el);
    });
  }

  /* ---------- hero parallax + magnetic ---------- */
  if (finePointer && !reduced) {
    const hs = $('#heroStage');
    addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
      hs.style.setProperty('--mx', x.toFixed(3)); hs.style.setProperty('--my', y.toFixed(3));
    }, { passive: true });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- lang toggle ---------- */
  const curName = c => (c === 'XAF' ? 'FCFA' : `${CUR[c]} ${c}`);
  function curMenus() {
    $$('[data-cur]').forEach(s => { s.innerHTML = `<option value="">Auto · ${curName(curOf(land))}</option>` + Object.keys(CUR).map(c => `<option value="${c}">${curName(c)}</option>`).join(''); s.value = picked; });
  }
  function setCur() { const c = picked || curOf(land), change = c !== cur || zoneWas !== zoneCur(); cur = c; zoneWas = zoneCur(); curMenus(); if (change) applyLang(); }
  $$('[data-cur]').forEach(s => s.addEventListener('change', () => { picked = s.value; ls.set('fw-pick', picked); setCur(); }));
  curMenus();
  // where the visitor really is (the clock can be wrong, or the phone may have travelled)
  if (!askedFor) fetch('api/geo', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(g => {
    const c = trueCountry(g && country2(g.country)); if (!c) return;
    ls.set('fw-geo', c); if (c === land && sure) return;
    land = c; sure = true; coGuess(); renderCo(); renderTotals(); setCur();
  }).catch(() => { /* offline or no answer: keep the first guess */ });
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr'; ls.set('fw-lang', lang);
    applyLang();
    $$('[data-reveal]').forEach(el => el.classList.add('in'));
    $$('.h2').forEach(h => h.closest('[data-reveal]') || h.classList.add('in'));
  });

  /* ---------- boot ---------- */
  $('#yr').textContent = new Date().getFullYear();
  cart = readCart();
  heroArt();
  renderGallery();
  applyLang();
  splitHero();
  setupReveal();
  $$('[data-marquee]').forEach(setupMarquee);
  onScroll(); updateTabbar(); updateBadges();

  const intro = $('#intro');
  let seen = false; try { seen = sessionStorage.getItem('fw-intro') === '1'; } catch (e) { /* ignore */ }
  function start() { intro.classList.add('out'); document.body.classList.add('ready'); try { sessionStorage.setItem('fw-intro', '1'); } catch (e) { /* ignore */ } }
  if (seen || reduced) { intro.style.display = 'none'; document.body.classList.add('ready'); }
  else {
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([Promise.all([fontsReady, new Promise(r => setTimeout(r, 1300))]), new Promise(r => setTimeout(r, 2600))]).then(start);
  }
  // fonts may change tab widths
  if (document.fonts) document.fonts.ready.then(() => { moveInk(); studioDraw(); });
})();

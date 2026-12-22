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
  let cart = ls.get('fw-cart', []).filter(l => byId(l.id));
  let favs = ls.get('fw-favs', []).filter(id => byId(id));
  const filt = { type: 'all', league: 'all', sub: 'all', q: '', sort: 'pop', shown: 0 };
  const PAGE = () => (innerWidth < 700 ? 10 : 16);

  function byId(id) { return products.find(p => p.id === id); }
  const t = (k, ...a) => { const v = (I18N[lang] && I18N[lang][k]) ?? I18N.fr[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
  const tx = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] ?? v.fr) : v);
  const money = n => n.toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' FCFA';
  const num = n => n.toLocaleString('fr-FR').replace(/[  ]/g, ' ');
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
  const isPlayerable = p => p.type === 'jersey';
  const sizesOf = p => (Array.isArray(p.sizes) ? p.sizes : SIZES[p.sizes] || SIZES.one);
  const hasPrint = p => p.type === 'jersey' && !!(window.FWBacks || {})[p.id];
  // how complete an item's photo set is: front, real back, then every gallery shot
  const rich = p => (p.img ? 1 : 0) + (hasPrint(p) || p.imgBack ? 1 : 0) + (p.gal || []).length;
  const onAsk = p => p.price == null;
  function unitPrice(p, o = {}) {
    if (onAsk(p)) return 0;
    let v = p.price;
    if (o.ver === 'player') v += store.playerUpcharge;
    if (o.name || o.num) v += store.flocagePrice;
    return v;
  }
  const tint = p => (p.art && p.art.c1) || '#444';

  const ALIASES = {
    BAR: 'barca barça blaugrana barcelona', CMR: 'lions indomptables cameroun cameroon kmer', PSG: 'paris', RMA: 'real madrid merengue', MUN: 'man utd united red devils',
    MCI: 'man city citizens', BVB: 'dortmund', INT: 'inter internazionale', MIL: 'milan rossoneri', OM: 'marseille', BRA: 'selecao seleção bresil', ARG: 'albiceleste',
    SEN: 'lions de la teranga', CIV: 'elephants éléphants ivory', NGA: 'super eagles', MAR: 'lions de l atlas', FRA: 'les bleus', FCB: 'bayern munchen', JUV: 'juve', LIV: 'reds', ARS: 'gunners', CHE: 'blues', ESP: 'la roja', NED: 'oranje holland', GER: 'mannschaft',
    AVL: 'villa villans', WHU: 'hammers west ham', LEE: 'leeds', ROM: 'roma rome giallorossi', COM: 'como come', RCL: 'lens sang et or', OL: 'lyon ol',
    PFC: 'paris fc', RIV: 'river plate millonarios argentine', MIA: 'inter miami messi mls', TOT: 'spurs tottenham', NEW: 'magpies newcastle'
  };
  const artOf = (p, v) => (p.variantArt && p.variantArt[v || 0]) || p.art;
  const hay = p => norm([
    p.type === 'jersey' ? 'maillot jersey shirt kit' : '',
    p.type === 'boots' ? 'crampons chaussures boots cleats shoes' : '',
    p.cat === 'shin' ? 'protege tibia protège-tibias shin guards' : '',
    p.cat === 'gloves' ? 'gants gardien gloves goalkeeper' : '', p.cat === 'balls' ? 'ballon ball' : '', p.cat === 'socks' ? 'chaussettes socks bas' : '', p.cat === 'bags' ? 'sac a chaussures sacs crampons bag boot' : '',
    p.cat === 'slides' ? 'babouches sandales claquettes slides nike adidas' : '', p.type === 'boots' ? 'godasses godass predator personnalisees' : '',
    p.team ? p.team.fr + ' ' + p.team.en : '', p.name ? p.name.fr + ' ' + p.name.en : '',
    p.abbr || '', ALIASES[p.abbr] || '', p.league ? leagueLabel(p.league) : '', p.kit ? I18N.fr['kit_' + p.kit] + ' ' + I18N.en['kit_' + p.kit] : '',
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
    renderChips(); renderGrid(true); renderRail(); renderZones(); renderPacks(); renderFaq(); renderStudio(); renderCart();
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
    const ph = id => Art.product(P(id));
    $('#hjC').innerHTML = ph('bar-h');
    $('#hjL').innerHTML = ph('ars-h');
    $('#hjR').innerHTML = ph('rma-h');
    $('#tileClubs').innerHTML = ['psg-a', 'int-h', 'mun-h'].map(ph).join('');
    $('#tileNat').innerHTML = ph('cmr-26');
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
    return `<article class="card${p.img ? ' photo' : ''}${p.type === 'boots' && p.img ? (p.imgBack ? ' shelf tilt' : ' shelf') : ''}${p.type === 'gear' && p.img ? ' studio-bg' : ''}${p.scene ? ' scene' : ''}" data-id="${p.id}" style="--tint:${tint(p)};--i:${i % PAGE()}" ${flip ? 'data-flip' : ''}>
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
          <span class="price">${num(p.price)}<small>FCFA</small>${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ''}</span>
          <button class="add" data-quick aria-label="${t('addCart')} — ${esc(name)}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`}
        </div>
      </div>
    </article>`;
  }

  // real backs are only fetched when someone actually points at (or focuses) the card
  ['pointerover', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
    const card = e.target.closest && e.target.closest('.card'); const f = card && card.querySelector('.face.back[data-live]');
    if (!f || f.firstChild) return;
    const p = byId(card.dataset.id), pl = p.player || ['FIT WEAR', 10];
    f.innerHTML = Art.printed(p); Art.setPrint(f, pl[0], pl[1]);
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
    return [['all', t('allLeagues')], ['club', t('tileClubs')], ...leagues.filter(l => products.some(p => p.league === l.id)).map(l => [l.id, tx(l.label)])];
  }
  function renderChips() {
    const cur = (filt.type === 'all' || filt.type === 'jersey') ? filt.league : filt.sub;
    $('#chips').innerHTML = chipDefs().map(([v, l]) => `<button class="chip" data-chip="${v}" aria-pressed="${v === cur}">${esc(l)}</button>`).join('');
  }
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-chip]'); if (!b) return;
    if (filt.type === 'all' || filt.type === 'jersey') filt.league = b.dataset.chip; else filt.sub = b.dataset.chip;
    renderChips(); renderGrid(true);
    b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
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
        if (filt.league === 'club') { if (p.league === 'nat' || p.league === 'retro') return false; }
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
    const pr = (p, d) => (onAsk(p) ? d : p.price);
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
    clearTimeout(qT); qT = setTimeout(() => renderGrid(true), 120);
  });
  $('#qClear').addEventListener('click', () => { $('#q').value = ''; filt.q = ''; $('#qClear').hidden = true; renderGrid(true); $('#q').focus(); });
  $('#sort').addEventListener('change', e => { filt.sort = e.target.value; renderGrid(true); });

  function goShop(fn) {
    if (fn) fn();
    const target = $('#boutique');
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-nav]');
    if (n) { e.preventDefault(); closeAll(); goShop(() => setType(n.dataset.nav)); return; }
    const g = e.target.closest('[data-go]');
    if (g) {
      e.preventDefault();
      const [type, league] = g.dataset.go.split(':');
      goShop(() => setType(type, { league }));
      return;
    }
    const fq = e.target.closest('[data-find]');
    if (fq) { e.preventDefault(); $('#q').value = filt.q = fq.dataset.find; $('#qClear').hidden = false; goShop(() => setType('jersey')); return; }
    const lg = e.target.closest('[data-league]');
    if (lg) { goShop(() => setType('jersey', { league: lg.dataset.league })); }
  });
  $('#searchBtn').addEventListener('click', () => { goShop(); setTimeout(() => $('#q').focus({ preventScroll: true }), reduced ? 0 : 600); });
  $('#favBtn').addEventListener('click', () => goShop(() => setType('fav')));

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
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.card');
      $$('.card.tilting').forEach(x => { if (x !== c) { x.classList.remove('tilting'); x.style.transform = ''; } });
      if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.classList.add('tilting');
      c.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    }, { passive: true });
  }

  /* ---------- layers (sheet / drawer) ---------- */
  const layers = [];
  let lastFocus = null;
  function openLayer(el) {
    if (!layers.length) lastFocus = document.activeElement;
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
    layers.push(el); document.body.classList.add('locked');
    setTimeout(() => { const f = el.querySelector('.sheet-x, .drawer-head [data-close]'); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(el) {
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    const panel = el.querySelector('.sheet-panel'); if (panel) panel.style.removeProperty('--drag');
    const i = layers.indexOf(el); if (i > -1) layers.splice(i, 1);
    if (!layers.length) { document.body.classList.remove('locked'); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
    if (el.id === 'pSheet') sheet.p = null;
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
      dy = e.touches[0].clientY - y0;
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

  /* ---------- product sheet ---------- */
  const sheet = { p: null, view: 'front', ver: 'fan', size: null, floc: false, name: '', num: '', qty: 1, variant: 0 };
  function openSheet(p, o = {}) {
    Object.assign(sheet, { p, gal: null, view: 'front', ver: 'fan', variant: 0, size: sizesOf(p).length === 1 ? sizesOf(p)[0] : null, floc: false, name: '', num: '', qty: 1 });
    $('#pFlocOn').checked = false; $('#pName').value = ''; $('#pNum').value = '';
    $('#pHint').textContent = o.needSize ? t('pickSize') : '';
    renderSheet();
    $('#pSheet .sheet-panel').scrollTop = 0;
    $('#pSheet .p-info').scrollTop = 0;
    if (!layers.includes($('#pSheet'))) openLayer($('#pSheet'));
  }
  function sheetArt(swap) {
    const p = sheet.p, box = $('#pArt'), pv = $('#pSheet .p-view');
    let drawnBack = false;
    pv.classList.toggle('full', sheet.gal != null || /\/more\//.test((p.variantImg || [])[sheet.variant] || ''));
    pv.classList.toggle('studio-bg', p.type === 'gear' && !!p.img);
    $$('#pThumbs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.gal === (sheet.gal == null ? '' : String(sheet.gal))));
    if (sheet.gal != null) box.innerHTML = `<img class="art-full" src="${esc(p.gal[sheet.gal])}" alt="${esc(pName(p))}">`;
    else if (hasPrint(p) && sheet.view === 'back') {
      const pl = p.player || ['FIT WEAR', 10];
      const cur = box.querySelector('.art-print');
      if (!cur || cur.dataset.print !== p.id) box.innerHTML = Art.printed(p); else swap = false;
      Art.setPrint(box, sheet.floc ? sheet.name : pl[0], sheet.floc ? sheet.num : pl[1]);
      drawnBack = true;
    } else if (p.type === 'jersey' && sheet.view === 'back' && !(p.imgBack && !sheet.floc)) {
      const pl = p.player || ['', ''];
      const nm = sheet.floc ? (sheet.name || '') : '';
      const nb = sheet.floc ? (sheet.num || '') : '';
      box.innerHTML = Art.jersey(artOf(p, sheet.variant), { view: 'back', name: sheet.floc ? nm : pl[0], number: sheet.floc ? nb : pl[1] });
      drawnBack = true;
    } else box.innerHTML = Art.product(p, { view: sheet.view, variant: sheet.variant });
    const worn = sheet.gal == null && sheet.view === 'back' && drawnBack && Art.isWorn(p) && !p.scene, scene = sheet.gal == null && !!p.scene;
    pv.classList.toggle('worn', worn); pv.classList.toggle('scene', scene);
    $('#pSheet .p-view').classList.toggle('wardrobe', !worn && !scene && sheet.gal == null && !!box.querySelector('.art-photo') && !p.variants && p.type === 'jersey');
    $('#pSheet .p-view').classList.toggle('shelf', p.type === 'boots' && !!p.img);
    $('#pPrev').hidden = !(drawnBack && p.img);
    if (swap && !reduced) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); }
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
    $('#pThumbs').innerHTML = p.gal ? `<button data-gal="" aria-label="1">${Art.product(p)}</button>` + p.gal.map((g, i) => `<button data-gal="${i}" aria-label="${i + 2}"><img src="${esc(g)}" alt="" loading="lazy"></button>`).join('') : '';
    $('#pViews [data-view="front"]').textContent = t(isJ ? 'vFront' : 'vSide');
    $('#pViews [data-view="back"]').textContent = t(isJ ? 'vBack' : 'vSole');
    $$('#pViews button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === sheet.view));
    $('#pVersion').hidden = !isJ;
    $('#pVariant').hidden = !p.variants;
    $('#pVariants').innerHTML = (p.variants || []).map((v, i) => `<button class="size" role="radio" aria-checked="${i === sheet.variant}" data-variant="${i}">${esc(tx(v))}</button>`).join('');
    $('#pFloc').hidden = !isJ;
    $('#vPlayerP').textContent = `+${num(store.playerUpcharge)} · ${store.included ? tx(store.included.player) : ''}`;
    $('#pVersion [data-ver="fan"] span').textContent = store.included ? tx(store.included.fan) : t('vFanP');
    $$('#pVersion [data-ver]').forEach(b => b.setAttribute('aria-checked', b.dataset.ver === sheet.ver));
    $('#pFlocPrice').textContent = store.flocagePrice ? t('flocP', money(store.flocagePrice)) : `· ${t('included')}`;
    $('#pAdd').hidden = onAsk(p);
    $('#pSheet .qty').hidden = onAsk(p);
    $('#pFlocFields').classList.toggle('on', sheet.floc);
    const pl = p.player;
    $('#pStar').textContent = pl ? t('flocTry', pl[0], pl[1]) : '';
    $('#pSizes').innerHTML = sizesOf(p).map(s => `<button class="size" role="radio" aria-checked="${s === sheet.size}" data-size="${s}">${s === 'U' ? (lang === 'fr' ? 'Unique' : 'One size') : s}</button>`).join('');
    $('#pFav').classList.toggle('on', favs.includes(p.id));
    sheetArt(false);
    updateSheetPrice();
  }
  function updateSheetPrice() {
    const p = sheet.p;
    const o = { ver: sheet.ver, name: sheet.floc && sheet.name, num: sheet.floc && sheet.num };
    const u = unitPrice(p, o);
    $('#pPrice').textContent = onAsk(p) ? t('onRequest') : money(u * sheet.qty);
    $('#pOld').textContent = p.oldPrice ? money(p.oldPrice * sheet.qty) : '';
    $('#pQty').textContent = sheet.qty;
    const lineTxt = describe(p, { size: sheet.size, ver: sheet.ver, name: o.name, num: o.num, qty: sheet.qty, variant: p.variants ? sheet.variant : null });
    $('#pDirect').href = wa(`${t('waDirect')}\n\n${lineTxt}\n${t('waThanks')}`);
  }
  const p_ = () => sheet.p || {};
  $('#pThumbs').addEventListener('click', e => { const b = e.target.closest('[data-gal]'); if (!b) return; sheet.gal = b.dataset.gal === '' ? null : +b.dataset.gal; sheetArt(true); });
  $('#pViews').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; sheet.gal = null; sheet.view = b.dataset.view; $$('#pViews button').forEach(x => x.setAttribute('aria-pressed', x === b)); sheetArt(true); });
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
    if (sheet.floc) { sheet.view = 'back'; $$('#pViews button').forEach(x => x.setAttribute('aria-pressed', x.dataset.view === 'back')); sheetArt(true); setTimeout(() => $('#pName').focus({ preventScroll: true }), 250); }
    else sheetArt(false);
    updateSheetPrice();
  });
  const cleanName = v => v.toUpperCase().replace(/[^A-ZÀ-ÖØ-Ý0-9 .'\-]/g, '').slice(0, 12);
  const cleanNum = v => v.replace(/\D/g, '').slice(0, 2);
  $('#pName').addEventListener('input', e => { e.target.value = cleanName(e.target.value); sheet.name = e.target.value.trim(); if (sheet.view !== 'back') { sheet.view = 'back'; $$('#pViews button').forEach(x => x.setAttribute('aria-pressed', x.dataset.view === 'back')); } sheetArt(false); updateSheetPrice(); });
  $('#pNum').addEventListener('input', e => { e.target.value = cleanNum(e.target.value); sheet.num = e.target.value; if (sheet.view !== 'back') { sheet.view = 'back'; $$('#pViews button').forEach(x => x.setAttribute('aria-pressed', x.dataset.view === 'back')); } sheetArt(false); updateSheetPrice(); });
  $('#pStar').addEventListener('click', () => { const pl = sheet.p.player; if (!pl) return; $('#pName').value = pl[0]; $('#pNum').value = pl[1]; sheet.name = pl[0]; sheet.num = String(pl[1]); sheetArt(true); updateSheetPrice(); });
  $('#pSheet .qty').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; sheet.qty = Math.max(1, Math.min(20, sheet.qty + +b.dataset.q)); updateSheetPrice(); });
  $('#pFav').addEventListener('click', () => toggleFav(sheet.p.id));
  $('#pAdd').addEventListener('click', () => {
    if (!sheet.size) { $('#pHint').textContent = t('pickSize'); shake($('#pSizes')); return; }
    const p = sheet.p;
    addToCart(p, { size: sheet.size, ver: isPlayerable(p) ? sheet.ver : 'fan', name: sheet.floc ? sheet.name : '', num: sheet.floc ? sheet.num : '', qty: sheet.qty, variant: p.variants ? sheet.variant : null }, $('#pArt'));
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
    saveCart();
    fly(fromEl, () => { updateBadges(true); });
    toast(o.name || o.num ? t('flocAdded') : t('added'), t('view'), openCart);
    renderCart();
  }
  function saveCart() { ls.set('fw-cart', cart); }
  function describe(p, o) {
    const bits = [];
    if (p.variants && o.variant != null) bits.push(`${t('opts_var')} ${tx(p.variants[o.variant])}`);
    if (o.size && o.size !== 'U') bits.push(`${t('opts_size')} ${o.size}`);
    if (p.type === 'jersey') bits.push(`${t('opts_ver')} ${o.ver === 'player' ? t('opts_player') : t('opts_fan')}`);
    if (o.name || o.num) bits.push(`${t('opts_floc')} ${[o.name, o.num].filter(Boolean).join(' ')}`);
    const u = unitPrice(p, o);
    if (onAsk(p)) return `• ${pName(p)}\n   ${bits.join(' · ')}\n   ${o.qty} × (${t('onRequest')})`;
    return `• ${pName(p)}\n   ${bits.join(' · ')}\n   ${o.qty} × ${money(u)} = ${money(u * o.qty)}`;
  }
  const subtotal = () => cart.reduce((s, l) => s + unitPrice(byId(l.id), l) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  const co = ls.get('fw-checkout', { name: '', addr: '', zone: 'dla' });
  // "complete your kit": cheap add-ons that are not in the cart yet
  function crossSell() {
    const has = c => cart.some(l => (byId(l.id) || {}).cat === c);
    const list = ['sock-perf', 'shin', 'bag-adidas-box'].map(byId).filter(p => p && !has(p.cat));
    if (!list.length) return '';
    return `<div class="cross"><h4>${t('cross')}</h4><div>${list.map(p => `<button data-cross="${p.id}"><span class="cross-art">${Art.product(p)}</span><b>${esc(pName(p))}</b><i>${money(p.price)}</i></button>`).join('')}</div></div>`;
  }
  function renderCart() {
    const body = $('#cartBody');
    $('#cartHeadCount').textContent = count() ? `(${count()})` : '';
    if (!cart.length) {
      body.innerHTML = `<div class="cart-empty">${Art.jersey({ p: 'solid', c1: '#26262C', c3: '#E4572E', n: '#E4572E' }, { view: 'back', name: 'FIT WEAR', number: 0 })}
        <h4>${t('cartEmptyT')}</h4><p>${t('cartEmptyP')}</p><a href="#boutique" class="btn btn-primary" data-close-cart>${t('cartEmptyCta')}</a></div>`;
      $('#cartFoot').hidden = true;
    } else {
      $('#cartFoot').hidden = false;
      body.innerHTML = cart.map(l => {
        const p = byId(l.id); const u = unitPrice(p, l);
        const opts = [];
        if (p.variants && l.variant != null) opts.push(`<b>${esc(tx(p.variants[l.variant]))}</b>`);
        if (l.size && l.size !== 'U') opts.push(`${t('opts_size')} <b>${esc(l.size)}</b>`);
        if (p.type === 'jersey') opts.push(`<b>${l.ver === 'player' ? t('opts_player') : t('opts_fan')}</b>`);
        if (l.name || l.num) opts.push(`${t('opts_floc')} <b>${esc([l.name, l.num].filter(Boolean).join(' '))}</b>`);
        const art = Art.product(p, { variant: l.variant });
        return `<div class="line" data-key="${esc(l.key)}">
          <div class="line-art" style="--tint:${tint(p)}">${art}</div>
          <div class="line-l"><h4>${esc(pName(p))}</h4><p class="opts">${opts.join(' · ')}</p>
            <div class="qty sm"><button data-lq="-1" aria-label="−">−</button><output>${l.qty}</output><button data-lq="1" aria-label="+">+</button></div></div>
          <div class="line-r"><span class="price">${num(u * l.qty)}<small>FCFA</small></span><button class="rm" data-rm>${lang === 'fr' ? 'Retirer' : 'Remove'}</button></div>
        </div>`;
      }).join('') + crossSell();
    }
    // checkout
    const zs = $('#coZone');
    zs.innerHTML = store.zones.map(z => `<option value="${z.id}">${esc(tx(z.label))}</option>`).join('');
    zs.value = co.zone; $('#coName').value = co.name; $('#coAddr').value = co.addr;
    const zone = store.zones.find(z => z.id === co.zone) || store.zones[0];
    const sub = subtotal();
    $('#cSub').textContent = money(sub);
    $('#cShip').textContent = zone.fee == null ? t('feeWa') : zone.fee === 0 ? t('feeFree') : money(zone.fee);
    $('#cTotal').textContent = money(sub + (zone.fee || 0)) + (zone.fee == null ? ' +' : '');
    $('#cOrder').href = wa(orderMsg());
    updateBadges();
  }
  function orderMsg() {
    const zone = store.zones.find(z => z.id === co.zone) || store.zones[0];
    const lines = cart.map(l => describe(byId(l.id), l)).join('\n');
    const fee = zone.fee == null ? t('feeWa') : money(zone.fee);
    return [t('waHello'), '', lines, '', `${t('waSub')} : ${money(subtotal())}`, `${t('waShip')} : ${tx(zone.label)} (${fee})`,
      co.name ? `${t('waName')} : ${co.name}` : '', co.addr ? `${t('waAddr')} : ${co.addr}` : '', '', t('waThanks')].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
  }
  $('#cartBody').addEventListener('click', e => {
    const x = e.target.closest('[data-cross]');
    if (x) { closeLayer($('#cart')); openSheet(byId(x.dataset.cross), { needSize: sizesOf(byId(x.dataset.cross)).length > 1 }); return; }
    if (e.target.closest('[data-close-cart]')) { e.preventDefault(); closeLayer($('#cart')); goShop(); return; }
    const line = e.target.closest('.line'); if (!line) return;
    const l = cart.find(x => x.key === line.dataset.key); if (!l) return;
    const q = e.target.closest('[data-lq]');
    if (q) { l.qty = Math.max(1, Math.min(20, l.qty + +q.dataset.lq)); saveCart(); renderCart(); }
    if (e.target.closest('[data-rm]')) {
      const i = cart.indexOf(l); cart.splice(i, 1); saveCart();
      line.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(40px)' }], { duration: reduced ? 1 : 280, easing: 'ease-in' }).onfinish = renderCart;
      toast(t('removed'), t('undo'), () => { cart.splice(i, 0, l); saveCart(); renderCart(); });
    }
  });
  ['coName', 'coAddr', 'coZone'].forEach(id => $('#' + id).addEventListener(id === 'coZone' ? 'change' : 'input', e => {
    co[{ coName: 'name', coAddr: 'addr', coZone: 'zone' }[id]] = e.target.value;
    ls.set('fw-checkout', co);
    if (id === 'coZone') renderCart(); else $('#cOrder').href = wa(orderMsg());
  }));
  $('#cOrder').addEventListener('click', e => {
    if (!co.name.trim()) {
      e.preventDefault();
      $('#checkout').open = true;
      const f = $('#coName'); f.focus(); f.parentElement.classList.add('err');
      toast(t('needName'));
      shake(f.parentElement);
    }
  });
  function openCart() { renderCart(); openLayer($('#cart')); updateTabbar(); }
  $('#cartBtn').addEventListener('click', openCart);
  $('#tabCart').addEventListener('click', openCart);

  function updateBadges(bump) {
    const c = count();
    [['#cartCount', c], ['#tabCartCount', c], ['#favCount', favs.length]].forEach(([s, v]) => {
      const b = $(s); if (!b) return;
      b.hidden = !v; b.textContent = v;
      if (bump && s !== '#favCount') { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    });
    $('#favTabCount').textContent = favs.length ? favs.length : '';
  }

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
      return `<button class="st-pick" data-pick="${id}" aria-pressed="${id === st.id}" title="${esc(pName(p))}">${Art.product(p)}<span>${p.abbr}${p.variants ? '' : ' · ' + t('kit_' + p.kit).slice(0, 3)}</span></button>`;
    }).join('');
    $('#stSizes').innerHTML = SIZES.jersey.map(s => `<button class="size" role="radio" aria-checked="${s === st.size}" data-size="${s}">${s}</button>`).join('');
    studioDraw(); studioPrice();
  }
  function studioDraw() {
    const p = byId(st.id);
    const sb = $('#stBack'), cur = sb.querySelector('.art-print');
    if (!cur || cur.dataset.print !== p.id) { $('#stFront').innerHTML = Art.product(p); sb.innerHTML = Art.printed(p); }
    Art.setPrint(sb, st.name || t('stNamePh'), st.num === '' ? '10' : st.num);
    sb.querySelector('.pn').style.opacity = st.name ? 1 : .4; sb.querySelector('.pk').style.opacity = st.num === '' ? .4 : 1;
    $('#stFlip').classList.toggle('scene', !!p.scene); $('#stFlip').classList.toggle('worn', Art.isWorn(p) && !p.scene);
    $('#stLabel').textContent = pName(p);
    $('#stFlip').classList.toggle('turned', st.turned);
  }
  function studioPrice() {
    const p = byId(st.id);
    $('#stPrice').textContent = money(unitPrice(p, { name: st.name, num: st.num }));
  }
  $('#stPicks').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    st.id = b.dataset.pick;
    $$('#stPicks .st-pick').forEach(x => x.setAttribute('aria-pressed', x === b));
    const flip = $('#stFlip');
    if (!reduced) flip.animate([{ transform: `rotateY(${st.turned ? 180 : 0}deg) scale(1)` }, { transform: `rotateY(${st.turned ? 180 : 0}deg) scale(.92)` }, { transform: `rotateY(${st.turned ? 180 : 0}deg) scale(1)` }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' });
    setTimeout(() => { studioDraw(); studioPrice(); }, reduced ? 0 : 160);
  });
  $('#stName').addEventListener('input', e => { e.target.value = cleanName(e.target.value); st.name = e.target.value.trim(); if (!st.turned) { st.turned = true; } studioDraw(); studioPrice(); $('#stHint').textContent = ''; });
  $('#stNum').addEventListener('input', e => { e.target.value = cleanNum(e.target.value); st.num = e.target.value; if (!st.turned) st.turned = true; studioDraw(); studioPrice(); $('#stHint').textContent = ''; });
  $('#stTurn').addEventListener('click', () => { st.turned = !st.turned; $('#stFlip').classList.toggle('turned', st.turned); });
  $('#stSizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (!b) return; st.size = b.dataset.size; $$('#stSizes .size').forEach(x => x.setAttribute('aria-checked', x === b)); $('#stHint').textContent = ''; });
  $('#stAdd').addEventListener('click', () => {
    if (!st.size) { $('#stHint').textContent = t('pickSize'); shake($('#stSizes')); return; }
    addToCart(byId(st.id), { size: st.size, ver: 'fan', name: st.name, num: st.num, qty: 1 }, $('#stBack'));
  });
  // drag to rotate the studio shirt
  (function () {
    const stage = $('.studio-stage'); let x0 = null;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; });
    addEventListener('pointerup', e => {
      if (x0 == null) return;
      if (Math.abs(e.clientX - x0) > 40) { st.turned = !st.turned; $('#stFlip').classList.toggle('turned', st.turned); }
      x0 = null;
    });
  })();

  /* ---------- zones / faq / gallery ---------- */
  const ZICON = {
    dla: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    cmr: '<svg viewBox="0 0 24 24"><path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/><path d="M9 4v13M15 7v13"/></svg>',
    intl: '<svg viewBox="0 0 24 24"><path d="M2.5 14.5l19-7-3.5-1.5-6 2.2L6 4.5 4 5.5l4.2 4.5-3.7 1.4L2.8 10 1.5 10.7z"/><path d="M3 20h18"/></svg>'
  };
  function renderZones() {
    $('#zones').innerHTML = store.zones.map(z => `<div class="zone"><span class="zone-ico">${ZICON[z.id] || ZICON.cmr}</span>
      <div><b>${esc(tx(z.label))}</b><span>${esc(tx(z.eta))}</span></div>
      <em>${z.fee == null ? '' : z.fee === 0 ? t('feeFree') : money(z.fee)}</em></div>`).join('');
  }
  function renderPacks() {
    const grid = $('#packGrid'); if (!grid || !window.FW.packs) return;
    grid.innerHTML = window.FW.packs.map((pk, i) => {
      const items = tx(pk.items);
      const msg = `${t('waHi')}\n${t('waPack', money(pk.price))}\n${items.map(x => '• ' + x).join('\n')}\n\n${t('waPackMore')}`;
      return `<article class="pack${pk.hot ? ' hot' : ''}" data-reveal style="--rd:${(i % 4) * 0.07}s">
        ${pk.hot ? `<span class="pack-badge">${t('packHot')}</span>` : ''}
        ${pk.opt ? `<span class="pack-opt">${t('packOpt')} ${pk.opt}</span>` : ''}
        <p class="pack-price">${num(pk.price)}<small>FCFA</small></p>
        <ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <a class="btn ${pk.hot ? 'btn-primary' : 'btn-ghost'} btn-block" href="${wa(msg)}" target="_blank" rel="noopener">${t('packCta')}</a>
      </article>`;
    }).join('');
    $$('#packGrid [data-reveal]').forEach(el => io.observe(el));
  }
  function renderFaq() {
    $('#faqList').innerHTML = t('faq').map(([q, a], i) => `<details class="qa" ${i === 0 ? 'open' : ''}><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(a)}</p></div></details>`).join('');
  }
  function renderGallery() {
    const g = $('#gallery');
    g.innerHTML = Array.from({ length: 19 }, (_, i) => `<a class="shot${i ? '' : ' wide'}" href="${store.instagram}" target="_blank" rel="noopener" draggable="false" aria-label="Instagram ${store.instagramHandle}"><img src="img/community/team-${String(i + 1).padStart(2, '0')}.webp" width="${i ? 720 : 900}" height="${i ? 884 : 900}" alt="" loading="lazy" decoding="async"></a>`).join('');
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
    addEventListener('resize', () => { P = period(); });
    if ('drag' in el.dataset) {
      el.addEventListener('pointerdown', e => { dragging = true; moved = 0; dx0 = e.clientX; x0 = x; el.classList.add('dragging'); el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => { if (!dragging) return; moved = Math.abs(e.clientX - dx0); x = x0 + (e.clientX - dx0); });
      const end = () => { dragging = false; el.classList.remove('dragging'); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
      el.addEventListener('pointerleave', () => { hover = false; });
    }
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(64, now - last) / 1000; last = now;
      if (!dragging && !reduced) {
        const boost = 'scrollboost' in el.dataset ? Math.min(12, Math.abs(scrollVel) * 0.6) : 0;
        x -= speed * dt * (hover ? 0.25 : 1) * (1 + boost);
      }
      if (P > 0) { while (x <= -P) x += P; while (x > 0) x -= P; }
      el.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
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
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr'; ls.set('fw-lang', lang);
    applyLang();
    $$('[data-reveal]').forEach(el => el.classList.add('in'));
    $$('.h2').forEach(h => h.closest('[data-reveal]') || h.classList.add('in'));
  });

  /* ---------- boot ---------- */
  $('#yr').textContent = new Date().getFullYear();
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

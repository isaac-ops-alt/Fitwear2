/* =========================================================
   FIT WEAR — store settings & catalogue
   ---------------------------------------------------------
   EDIT THIS FILE to change prices, products, contact details.
   • Prices are in FCFA.
   • To use a real photo for a product, add  img: 'img/products/xxx.jpg'
     (and optionally imgBack: 'img/products/xxx-back.jpg').
   • art colours only matter when there is no photo.
   ========================================================= */
window.FW = {
  store: {
    name: 'Fit Wear',
    tagline: 'Gear up, go beyond',
    city: 'Douala',
    phoneDisplay: '+237 653 61 37 51',
    whatsapp: '237653613751',                       // wa.me number for orders
    whatsappGroup: 'https://chat.whatsapp.com/HEa6CiWr2NKKpgtEHPBkrc',
    instagram: 'https://www.instagram.com/fit_wear_cmr/',
    instagramHandle: '@fit_wear_cmr',
    flocagePrice: 2000,        // name + number printing
    playerUpcharge: 3000,      // "Version joueur" vs "Version fan"
    payments: ['MTN MoMo', 'Orange Money'],
    // fee: null  => "confirmed on WhatsApp"
    zones: [
      { id: 'dla',  fee: null, label: { fr: 'Douala', en: 'Douala' }, eta: { fr: '24 – 48 h', en: '24 – 48 h' } },
      { id: 'cmr',  fee: null, label: { fr: 'Autres villes du Cameroun', en: 'Other cities in Cameroon' }, eta: { fr: '2 – 5 jours', en: '2 – 5 days' } },
      { id: 'intl', fee: null, label: { fr: 'International', en: 'International' }, eta: { fr: '7 – 14 jours ouvrés', en: '7 – 14 working days' } }
    ]
  },

  leagues: [
    { id: 'pl',     label: 'Premier League', short: 'PL' },
    { id: 'liga',   label: 'LaLiga',         short: 'LL' },
    { id: 'seriea', label: 'Serie A',        short: 'SA' },
    { id: 'bundes', label: 'Bundesliga',     short: 'BL' },
    { id: 'l1',     label: 'Ligue 1',        short: 'L1' },
    { id: 'nat',    label: { fr: 'Sélections', en: 'National teams' }, short: 'NAT' },
    { id: 'world',  label: { fr: 'Reste du monde', en: 'Rest of the world' }, short: 'RDM' }
  ],

  sizes: {
    jersey: ['S', 'M', 'L', 'XL', 'XXL'],
    boots: ['38', '39', '40', '41', '42', '43', '44', '45', '46'],
    bootsJunior: ['32', '33', '34', '35', '36', '37', '38'],
    shin: ['S', 'M', 'L'],
    gloves: ['7', '8', '9', '10', '11'],
    one: ['U']
  },

  products: []
};

/* ---------- catalogue ---------- */
(function () {
  const P = window.FW.products;
  const S = '26/27';
  const T = (fr, en) => ({ fr, en: en || fr });

  // jersey(id, team, abbr, league, kit, price, art, extra)
  function J(id, team, abbr, league, kit, price, art, extra = {}) {
    P.push(Object.assign({ id, type: 'jersey', team, abbr, league, kit, season: S, price, art, sizes: 'jersey' }, extra));
  }

  // Real product photos live in img/products/<id>.webp (background removed).
  // `art` colours are only used for the name/number print preview (back view).
  const ph = (id, back) => Object.assign({ img: `img/products/${id}.webp` }, back ? { imgBack: `img/products/${id}-back.webp` } : {});

  // ——— Premier League
  J('ars-h', T('Arsenal'), 'ARS', 'pl', 'home', 12000, { p: 'solid', c1: '#D5001C', s: '#FFFFFF', c3: '#FFFFFF' }, Object.assign(ph('ars-h'), { tags: ['best', 'featured'], player: ['SAKA', 7] }));
  J('ars-a', T('Arsenal'), 'ARS', 'pl', 'away', 12000, { p: 'solid', c1: '#1F3FA8', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('ars-a'), { player: ['ØDEGAARD', 8] }));
  J('ars-3', T('Arsenal'), 'ARS', 'pl', 'third', 12000, { p: 'solid', c1: '#F3E9B5', c3: '#6B1E2B', n: '#6B1E2B' }, Object.assign(ph('ars-3'), { tags: ['new'], player: ['RICE', 41] }));
  J('che-h', T('Chelsea'), 'CHE', 'pl', 'home', 12000, { p: 'solid', c1: '#0A4AA0', c3: '#F2C14E', n: '#FFFFFF' }, Object.assign(ph('che-h'), { tags: ['best'], player: ['PALMER', 10] }));
  J('che-a', T('Chelsea'), 'CHE', 'pl', 'away', 12000, { p: 'thin', c1: '#FFFFFF', c2: '#F1C9CC', c3: '#3B3BB8', n: '#1E2A5A' }, Object.assign(ph('che-a'), { player: ['PALMER', 10] }));
  J('mun-h', T('Manchester United'), 'MUN', 'pl', 'home', 12000, { p: 'solid', c1: '#D8101A', c3: '#FFFFFF' }, Object.assign(ph('mun-h'), { tags: ['best', 'featured'], player: ['BRUNO', 8] }));
  J('mun-a', T('Manchester United'), 'MUN', 'pl', 'away', 12000, { p: 'solid', c1: '#1E4FD0', c3: '#FFFFFF' }, Object.assign(ph('mun-a'), { player: ['MBEUMO', 19] }));
  J('mun-3', T('Manchester United'), 'MUN', 'pl', 'third', 12000, { p: 'solid', c1: '#F4EFE6', c3: '#7A1B2B', n: '#7A1B2B' }, Object.assign(ph('mun-3'), { tags: ['new'], player: ['MBEUMO', 19] }));
  J('mci-h', T('Manchester City'), 'MCI', 'pl', 'home', 12000, { p: 'solid', c1: '#8EC5F0', c3: '#FFFFFF', n: '#1C2C5B' }, Object.assign(ph('mci-h'), { player: ['HAALAND', 9] }));
  J('mci-a', T('Manchester City'), 'MCI', 'pl', 'away', 12000, { p: 'solid', c1: '#151A2E', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('mci-a'), { player: ['HAALAND', 9] }));
  J('liv-h', T('Liverpool'), 'LIV', 'pl', 'home', 12000, { p: 'solid', c1: '#C8102E', c3: '#FFFFFF' }, Object.assign(ph('liv-h'), { tags: ['best', 'featured'], player: ['SALAH', 11] }));
  J('liv-a', T('Liverpool'), 'LIV', 'pl', 'away', 12000, { p: 'shards', c1: '#7A1430', c2: '#2A0F18', c3: '#FFFFFF' }, Object.assign(ph('liv-a'), { player: ['SALAH', 11] }));
  J('liv-3', T('Liverpool'), 'LIV', 'pl', 'third', 12000, { p: 'shards', c1: '#2A1B3D', c2: '#7B2D86', c3: '#FFFFFF' }, Object.assign(ph('liv-3'), { tags: ['new'], player: ['WIRTZ', 7] }));
  J('tot-a', T('Tottenham'), 'TOT', 'pl', 'away', 12000, { p: 'thin', c1: '#5B3FD9', c2: '#6E55E6', c3: '#FFFFFF' }, ph('tot-a'));
  J('tot-3', T('Tottenham'), 'TOT', 'pl', 'third', 12000, { p: 'solid', c1: '#2B2B2B', c3: '#FFFFFF' }, ph('tot-3'));
  J('new-h', T('Newcastle'), 'NEW', 'pl', 'home', 12000, { p: 'stripes', c1: '#111111', c2: '#F4F4F4', w: 22, c3: '#111111', n: '#1E7BD8' }, ph('new-h'));
  J('avl-h', T('Aston Villa'), 'AVL', 'pl', 'home', 12000, { p: 'solid', c1: '#6B1E3A', s: '#95BFE5', c3: '#95BFE5', n: '#F2C14E' }, ph('avl-h'));
  J('whu-h', T('West Ham'), 'WHU', 'pl', 'home', 12000, { p: 'solid', c1: '#7A2340', s: '#6FB7E6', c3: '#6FB7E6' }, ph('whu-h'));
  J('lee-h', T('Leeds United'), 'LEE', 'pl', 'home', 12000, { p: 'thin', c1: '#FFFFFF', c2: '#DCEAF7', c3: '#1D428A', n: '#1D428A' }, ph('lee-h'));

  // ——— LaLiga
  J('rma-h', T('Real Madrid'), 'RMA', 'liga', 'home', 12000, { p: 'solid', c1: '#F6F6F4', c3: '#1B1B1B', n: '#1B1B1B' }, Object.assign(ph('rma-h'), { tags: ['best', 'featured'], player: ['MBAPPÉ', 10] }));
  J('rma-a', T('Real Madrid'), 'RMA', 'liga', 'away', 12000, { p: 'solid', c1: '#B0306A', c3: '#FFFFFF' }, Object.assign(ph('rma-a'), { tags: ['new'], player: ['VINI JR', 7] }));
  J('bar-h', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'home', 12000, { p: 'stripes', c1: '#A50044', c2: '#004D98', w: 34, c3: '#EDBB00', n: '#EDBB00' }, Object.assign(ph('bar-h'), { tags: ['best', 'featured'], player: ['YAMAL', 10] }));
  J('bar-a', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'away', 12000, { p: 'band', c1: '#F1E6CF', c2: '#7A1F3D', c3: '#7A1F3D', n: '#7A1F3D' }, Object.assign(ph('bar-a'), { player: ['YAMAL', 10] }));
  J('bar-3', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'third', 12000, { p: 'solid', c1: '#3FC6D9', c3: '#1B2F7A', n: '#1B2F7A' }, Object.assign(ph('bar-3'), { tags: ['new'], player: ['RAPHINHA', 11] }));
  J('atm-h', T('Atlético Madrid'), 'ATM', 'liga', 'home', 12000, { p: 'stripes', c1: '#FFFFFF', c2: '#D8202A', w: 24, c3: '#272E61', n: '#272E61' }, Object.assign(ph('atm-h'), { player: ['ÁLVAREZ', 19] }));
  J('atm-a', T('Atlético Madrid'), 'ATM', 'liga', 'away', 12000, { p: 'thin', c1: '#F0F0EE', c2: '#F2B9C0', c3: '#272E61', n: '#272E61' }, ph('atm-a'));
  J('atm-3', T('Atlético Madrid'), 'ATM', 'liga', 'third', 12000, { p: 'solid', c1: '#1E2226', c3: '#C6F432', n: '#C6F432' }, ph('atm-3'));

  // ——— Serie A
  J('int-h', T('Inter Milan'), 'INT', 'seriea', 'home', 12000, { p: 'stripes', c1: '#0A0A0A', c2: '#0068A8', w: 30, c3: '#FFFFFF', n: '#F2C14E' }, Object.assign(ph('int-h'), { tags: ['featured'], player: ['LAUTARO', 10] }));
  J('int-3', T('Inter Milan'), 'INT', 'seriea', 'third', 12000, { p: 'solid', c1: '#5B5E45', c3: '#4AA3E8', n: '#F2C14E' }, ph('int-3'));
  J('mil-h', T('AC Milan'), 'MIL', 'seriea', 'home', 12000, { p: 'stripes', c1: '#0A0A0A', c2: '#E3051B', w: 30, c3: '#FFFFFF' }, Object.assign(ph('mil-h'), { player: ['LEÃO', 10] }));
  J('mil-a', T('AC Milan'), 'MIL', 'seriea', 'away', 12000, { p: 'solid', c1: '#F4EEDC', c3: '#B8913A', n: '#B8913A' }, ph('mil-a'));
  J('juv-a', T('Juventus'), 'JUV', 'seriea', 'away', 12000, { p: 'solid', c1: '#F4B6CD', c3: '#111111', n: '#111111' }, Object.assign(ph('juv-a'), { tags: ['new'] }));
  J('rom-h', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'home', 12000, { p: 'solid', c1: '#9E1B2A', c3: '#F2A93B', n: '#F2A93B' }, Object.assign(ph('rom-h'), { player: ['DYBALA', 21] }));
  J('rom-a', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'away', 12000, { p: 'chest', c1: '#F4F1EC', c2: '#8B1E2E', c3: '#E9A23B', n: '#8B1E2E' }, ph('rom-a'));

  // ——— Bundesliga
  J('bay-a', T('Bayern Munich'), 'FCB', 'bundes', 'away', 12000, { p: 'solid', c1: '#F7F7F7', c3: '#0F2A5C', n: '#0F2A5C' }, Object.assign(ph('bay-a'), { player: ['KANE', 9] }));
  J('bay-3', T('Bayern Munich'), 'FCB', 'bundes', 'third', 12000, { p: 'shards', c1: '#1A1A1A', c2: '#3A6B4F', c3: '#FFFFFF' }, Object.assign(ph('bay-3'), { tags: ['new'], player: ['KANE', 9] }));

  // ——— Ligue 1
  J('psg-a', T('Paris Saint-Germain'), 'PSG', 'l1', 'away', 12000, { p: 'band', c1: '#F7F7F7', c2: '#DA291C', c3: '#0F1E44', n: '#0F1E44' }, Object.assign(ph('psg-a'), { tags: ['best', 'featured'], player: ['DEMBÉLÉ', 10] }));
  J('psg-3', T('Paris Saint-Germain'), 'PSG', 'l1', 'third', 12000, { p: 'band', c1: '#1F2A44', c2: '#3E8E5A', c3: '#FFFFFF' }, Object.assign(ph('psg-3'), { player: ['DEMBÉLÉ', 10] }));
  J('om-h', T('Olympique de Marseille'), 'OM', 'l1', 'home', 12000, { p: 'solid', c1: '#FFFFFF', c3: '#2FAEE0', n: '#2FAEE0' }, Object.assign(ph('om-h', true), { player: ['GREENWOOD', 10] }));
  J('om-a', T('Olympique de Marseille'), 'OM', 'l1', 'away', 12000, { p: 'solid', c1: '#1F3561', c3: '#7CC8F0' }, ph('om-a'));
  J('rcl-h', T('RC Lens'), 'RCL', 'l1', 'home', 12000, { p: 'solid', c1: '#FFD400', c3: '#D4202A', n: '#D4202A' }, ph('rcl-h'));
  J('rcl-a', T('RC Lens'), 'RCL', 'l1', 'away', 12000, { p: 'shards', c1: '#2C3138', c2: '#3B424B', c3: '#F2C14E' }, ph('rcl-a'));
  J('ol-a', T('Olympique Lyonnais'), 'OL', 'l1', 'away', 12000, { p: 'solid', c1: '#D3212E', c3: '#FFFFFF' }, ph('ol-a'));
  J('pfc-h', T('Paris FC'), 'PFC', 'l1', 'home', 12000, { p: 'solid', c1: '#7CC2EC', c3: '#1E2A5A', n: '#1E2A5A' }, ph('pfc-h'));
  J('pfc-a', T('Paris FC'), 'PFC', 'l1', 'away', 12000, { p: 'solid', c1: '#23439A', c3: '#7CC2EC' }, ph('pfc-a'));

  // ——— Rest of the world
  J('riv-h', T('River Plate'), 'RIV', 'world', 'home', 12000, { p: 'sash', c1: '#F7F7F7', c2: '#E1231C', c3: '#111111', n: '#111111' }, ph('riv-h'));
  J('mia-a', T('Inter Miami'), 'MIA', 'world', 'away', 12000, { p: 'solid', c1: '#ECEDED', c3: '#F17BB5', n: '#F17BB5' }, Object.assign(ph('mia-a'), { player: ['MESSI', 10] }));

  // ——— National teams
  J('cmr-26', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'home', 12000, { p: 'solid', c1: '#0B7A3E', c3: '#FCD116', n: '#FCD116' },
    Object.assign(ph('cmr-26'), {
      name: T('Cameroun — Maillots 26/27', 'Cameroon — 26/27 shirts'),
      tags: ['best', 'featured'], player: ['MBEUMO', 10],
      variants: [T('Vert', 'Green'), T('Blanc', 'White'), T('Rouge', 'Red')],
      variantArt: [
        { p: 'solid', c1: '#0B7A3E', c3: '#FCD116', n: '#FCD116' },
        { p: 'solid', c1: '#F4F4F2', c3: '#0B7A3E', n: '#0B7A3E' },
        { p: 'solid', c1: '#B3121F', c3: '#FCD116', n: '#FCD116' }
      ],
      note: T('Les Lions Indomptables : choisis ton coloris.', 'The Indomitable Lions: pick your colour.')
    }));

  // ——— Boots
  const B = (id, name, price, art, extra = {}) => P.push(Object.assign({ id, type: 'boots', name, price, art, sizes: 'boots', cat: 'boots' }, extra));
  B('vel-red', T('Velocity Elite FG — Rouge Feu', 'Velocity Elite FG — Fire Red'), 38000, { c1: '#E3202B', c2: '#FFFFFF', c3: '#1A1A1A', sole: '#FFFFFF', laces: false }, { tags: ['best', 'featured'], surface: 'FG' });
  B('vel-blk', T('Velocity Elite FG — Noir & Or', 'Velocity Elite FG — Black & Gold'), 38000, { c1: '#18181A', c2: '#E8B64C', c3: '#18181A', sole: '#E8B64C', laces: false }, { surface: 'FG' });
  B('apx-wht', T('Apex Control FG — Blanc Ember', 'Apex Control FG — White Ember'), 32000, { c1: '#F2F2F0', c2: '#E4572E', c3: '#222222', sole: '#E4572E' }, { tags: ['new'], surface: 'FG' });
  B('apx-tf', T('Apex Control TF — Bleu Turf', 'Apex Control TF — Turf Blue'), 26000, { c1: '#1C4BD8', c2: '#8DE1FF', c3: '#0C1B4D', sole: '#F4F4F4', tf: true }, { surface: 'TF', oldPrice: 30000, tags: ['promo'] });
  B('str-sg', T('Striker Pro SG — Vert Pitch', 'Striker Pro SG — Pitch Green'), 42000, { c1: '#18A35B', c2: '#F3E9DC', c3: '#0E3B26', sole: '#151515', sg: true }, { surface: 'SG' });
  B('jr-yel', T('Junior Speed FG — Jaune', 'Junior Speed FG — Yellow'), 20000, { c1: '#FFD000', c2: '#151515', c3: '#151515', sole: '#151515' }, { sizes: 'bootsJunior', surface: 'FG', junior: true });

  // ——— Gear
  const G = (id, name, cat, price, art, sizes, extra = {}) => P.push(Object.assign({ id, type: 'gear', name, cat, price, art, sizes }, extra));
  G('shin-pro', T('Protège-tibias Shield Pro', 'Shield Pro shin guards'), 'shin', 8000, { kind: 'shin', c1: '#E4572E', c2: '#1A1A1A', c3: '#F3E9DC' }, 'shin', { tags: ['best', 'featured'] });
  G('shin-carbon', T('Protège-tibias Light Carbon', 'Light Carbon shin guards'), 'shin', 6500, { kind: 'shin', c1: '#2A2A2E', c2: '#55555C', c3: '#E4572E' }, 'shin');
  G('shin-jr', T('Protège-tibias Junior', 'Junior shin guards'), 'shin', 4500, { kind: 'shin', c1: '#2B7BE4', c2: '#FFFFFF', c3: '#0C1B4D' }, 'shin', { junior: true });
  G('glv-pro', T('Gants de gardien Grip Pro', 'Grip Pro goalkeeper gloves'), 'gloves', 15000, { kind: 'gloves', c1: '#F2F2F0', c2: '#E4572E', c3: '#1A1A1A' }, 'gloves', { tags: ['new'] });
  G('glv-neo', T('Gants de gardien Grip Neo', 'Grip Neo goalkeeper gloves'), 'gloves', 12000, { kind: 'gloves', c1: '#1A1A1A', c2: '#FFD000', c3: '#2A2A2A' }, 'gloves');
  G('sock-match', T('Chaussettes de match', 'Match socks'), 'socks', 3000, { kind: 'socks', c1: '#F4F4F2', c2: '#E4572E', c3: '#1A1A1A' }, 'one');
  G('sock-grip', T('Chaussettes antidérapantes', 'Grip socks'), 'socks', 4000, { kind: 'socks', c1: '#1A1A1A', c2: '#E4572E', c3: '#F3E9DC', grip: true }, 'one', { tags: ['new'] });
  G('ball-pro', T('Ballon Match Pro (T5)', 'Match Pro ball (size 5)'), 'balls', 15000, { kind: 'ball', c1: '#F4F4F2', c2: '#E4572E', c3: '#1A1A1A' }, 'one');
  G('ball-trn', T('Ballon Training (T5)', 'Training ball (size 5)'), 'balls', 10000, { kind: 'ball', c1: '#FFD000', c2: '#151515', c3: '#151515' }, 'one', { oldPrice: 12000, tags: ['promo'] });
  G('bag-fw', T('Sac de sport Fit Wear', 'Fit Wear kit bag'), 'bags', 12000, { kind: 'bag', c1: '#18181A', c2: '#E4572E', c3: '#2E2E33' }, 'one');
})();

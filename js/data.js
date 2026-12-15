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
    phoneDisplay: '+237 653 61 37 51',             // WhatsApp
    callDisplay: '+237 659 55 73 76',               // phone calls (from the Instagram price card)
    call: '+237659557376',
    whatsapp: '237653613751',                       // wa.me number for orders
    whatsappGroup: 'https://chat.whatsapp.com/HEa6CiWr2NKKpgtEHPBkrc',
    instagram: 'https://www.instagram.com/fit_wear_cmr/',
    instagramHandle: '@fit_wear_cmr',
    // Prices follow Fit Wear's published offer (Instagram, Dec 2026):
    // fan jersey + flocage pro + socks = 10 000 ; player jersey + flocage pro + performance socks = 15 000
    flocagePrice: 0,           // flocage pro included in the jersey price
    playerUpcharge: 5000,      // "Version joueur" vs "Version fan"
    included: {
      fan: { fr: 'Flocage pro + chaussettes inclus', en: 'Pro printing + socks included' },
      player: { fr: 'Flocage pro + chaussettes de performance inclus', en: 'Pro printing + performance socks included' }
    },
    payments: ['MTN MoMo', 'Orange Money'],
    // fee: null  => "confirmed on WhatsApp"
    zones: [
      { id: 'dla',  fee: null, label: { fr: 'Douala', en: 'Douala' }, eta: { fr: 'Livraison en ville', en: 'Delivered across the city' } },
      { id: 'cmr',  fee: null, label: { fr: 'Autres villes du Cameroun', en: 'Other cities in Cameroon' }, eta: { fr: 'Expédition par agence de voyage (Yaoundé et partout ailleurs)', en: 'Shipped by coach agency (Yaoundé and everywhere else)' } },
      { id: 'intl', fee: null, label: { fr: 'International', en: 'International' }, eta: { fr: 'France 7 – 10 j · Canada & USA 10 – 14 j ouvrés · suivi du colis', en: 'France 7 – 10 · Canada & USA 10 – 14 working days · tracked' } }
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

  // Packs from the "Packages Nouvel an" price card on Instagram (Dec 2026)
  packs: [
    { id: 'pk10', price: 10000, items: { fr: ['Maillot fan au choix', 'Flocage pro', 'Chaussettes'], en: ['Fan jersey of your choice', 'Pro printing', 'Socks'] } },
    { id: 'pk15', price: 15000, hot: true, items: { fr: ['Maillot player au choix', 'Flocage pro', 'Chaussettes de performance'], en: ['Player jersey of your choice', 'Pro printing', 'Performance socks'] } },
    { id: 'pk20', price: 20000, items: { fr: ['1 maillot pro', '1 maillot fan', '1 flocage pro'], en: ['1 pro jersey', '1 fan jersey', '1 pro printing'] } },
    { id: 'pk30', price: 30000, items: { fr: ['Godasses pro personnalisées', 'Chaussettes de performance', 'Protège-tibia'], en: ['Personalised pro boots', 'Performance socks', 'Shin guards'] } },
    { id: 'pk37a', price: 37000, opt: 1, items: { fr: ['Godasses pro personnalisées', 'Chaussettes de performance', 'Protège-tibia', 'Bas coupés', 'Babouches Nike/Adidas'], en: ['Personalised pro boots', 'Performance socks', 'Shin guards', 'Cut socks', 'Nike/Adidas slides'] } },
    { id: 'pk37b', price: 37000, opt: 2, items: { fr: ['Maillot fan au choix', 'Flocage pro', 'Godasses pro', 'Chaussettes de performance'], en: ['Fan jersey of your choice', 'Pro printing', 'Pro boots', 'Performance socks'] } },
    { id: 'pk40', price: 40000, hot: true, items: { fr: ['Maillot player au choix', 'Flocage pro', 'Godasses pro', 'Chaussettes de performance', 'Protège-tibia'], en: ['Player jersey of your choice', 'Pro printing', 'Pro boots', 'Performance socks', 'Shin guards'] } }
  ],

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
  J('ars-h', T('Arsenal'), 'ARS', 'pl', 'home', 10000, { p: 'solid', c1: '#D5001C', s: '#FFFFFF', c3: '#FFFFFF' }, Object.assign(ph('ars-h'), { tags: ['best', 'featured'], player: ['SAKA', 7] }));
  J('ars-a', T('Arsenal'), 'ARS', 'pl', 'away', 10000, { p: 'solid', c1: '#1F3FA8', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('ars-a'), { player: ['ØDEGAARD', 8] }));
  J('ars-3', T('Arsenal'), 'ARS', 'pl', 'third', 10000, { p: 'solid', c1: '#F3E9B5', c3: '#6B1E2B', n: '#6B1E2B' }, Object.assign(ph('ars-3'), { tags: ['new'], player: ['RICE', 41] }));
  J('che-h', T('Chelsea'), 'CHE', 'pl', 'home', 10000, { p: 'solid', c1: '#0A4AA0', c3: '#F2C14E', n: '#FFFFFF' }, Object.assign(ph('che-h'), { tags: ['best'], player: ['PALMER', 10] }));
  J('che-a', T('Chelsea'), 'CHE', 'pl', 'away', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#F1C9CC', c3: '#3B3BB8', n: '#1E2A5A' }, Object.assign(ph('che-a'), { player: ['PALMER', 10] }));
  J('mun-h', T('Manchester United'), 'MUN', 'pl', 'home', 10000, { p: 'solid', c1: '#D8101A', c3: '#FFFFFF' }, Object.assign(ph('mun-h'), { tags: ['best', 'featured'], player: ['BRUNO', 8] }));
  J('mun-a', T('Manchester United'), 'MUN', 'pl', 'away', 10000, { p: 'solid', c1: '#1E4FD0', c3: '#FFFFFF' }, Object.assign(ph('mun-a'), { player: ['MBEUMO', 19] }));
  J('mun-3', T('Manchester United'), 'MUN', 'pl', 'third', 10000, { p: 'solid', c1: '#F4EFE6', c3: '#7A1B2B', n: '#7A1B2B' }, Object.assign(ph('mun-3'), { tags: ['new'], player: ['MBEUMO', 19] }));
  J('mci-h', T('Manchester City'), 'MCI', 'pl', 'home', 10000, { p: 'solid', c1: '#8EC5F0', c3: '#FFFFFF', n: '#1C2C5B' }, Object.assign(ph('mci-h'), { player: ['HAALAND', 9] }));
  J('mci-a', T('Manchester City'), 'MCI', 'pl', 'away', 10000, { p: 'solid', c1: '#151A2E', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('mci-a'), { player: ['HAALAND', 9] }));
  J('liv-h', T('Liverpool'), 'LIV', 'pl', 'home', 10000, { p: 'solid', c1: '#C8102E', c3: '#FFFFFF' }, Object.assign(ph('liv-h'), { tags: ['best', 'featured'], player: ['SALAH', 11] }));
  J('liv-a', T('Liverpool'), 'LIV', 'pl', 'away', 10000, { p: 'shards', c1: '#7A1430', c2: '#2A0F18', c3: '#FFFFFF' }, Object.assign(ph('liv-a'), { player: ['SALAH', 11] }));
  J('liv-3', T('Liverpool'), 'LIV', 'pl', 'third', 10000, { p: 'shards', c1: '#2A1B3D', c2: '#7B2D86', c3: '#FFFFFF' }, Object.assign(ph('liv-3'), { tags: ['new'], player: ['WIRTZ', 7] }));
  J('tot-a', T('Tottenham'), 'TOT', 'pl', 'away', 10000, { p: 'thin', c1: '#5B3FD9', c2: '#6E55E6', c3: '#FFFFFF' }, ph('tot-a'));
  J('tot-3', T('Tottenham'), 'TOT', 'pl', 'third', 10000, { p: 'solid', c1: '#2B2B2B', c3: '#FFFFFF' }, ph('tot-3'));
  J('new-h', T('Newcastle'), 'NEW', 'pl', 'home', 10000, { p: 'stripes', c1: '#111111', c2: '#F4F4F4', w: 22, c3: '#111111', n: '#1E7BD8' }, ph('new-h'));
  J('avl-h', T('Aston Villa'), 'AVL', 'pl', 'home', 10000, { p: 'solid', c1: '#6B1E3A', s: '#95BFE5', c3: '#95BFE5', n: '#F2C14E' }, ph('avl-h'));
  J('whu-h', T('West Ham'), 'WHU', 'pl', 'home', 10000, { p: 'solid', c1: '#7A2340', s: '#6FB7E6', c3: '#6FB7E6' }, ph('whu-h'));
  J('lee-h', T('Leeds United'), 'LEE', 'pl', 'home', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#DCEAF7', c3: '#1D428A', n: '#1D428A' }, ph('lee-h'));

  // ——— LaLiga
  J('rma-h', T('Real Madrid'), 'RMA', 'liga', 'home', 10000, { p: 'solid', c1: '#F6F6F4', c3: '#1B1B1B', n: '#1B1B1B' }, Object.assign(ph('rma-h'), { tags: ['best', 'featured'], player: ['MBAPPÉ', 10] }));
  J('rma-a', T('Real Madrid'), 'RMA', 'liga', 'away', 10000, { p: 'solid', c1: '#B0306A', c3: '#FFFFFF' }, Object.assign(ph('rma-a'), { tags: ['new'], player: ['VINI JR', 7] }));
  J('bar-h', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'home', 10000, { p: 'stripes', c1: '#A50044', c2: '#004D98', w: 34, c3: '#EDBB00', n: '#EDBB00' }, Object.assign(ph('bar-h'), { tags: ['best', 'featured'], player: ['YAMAL', 10] }));
  J('bar-a', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'away', 10000, { p: 'band', c1: '#F1E6CF', c2: '#7A1F3D', c3: '#7A1F3D', n: '#7A1F3D' }, Object.assign(ph('bar-a'), { player: ['YAMAL', 10] }));
  J('bar-3', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'third', 10000, { p: 'solid', c1: '#3FC6D9', c3: '#1B2F7A', n: '#1B2F7A' }, Object.assign(ph('bar-3'), { tags: ['new'], player: ['RAPHINHA', 11] }));
  J('atm-h', T('Atlético Madrid'), 'ATM', 'liga', 'home', 10000, { p: 'stripes', c1: '#FFFFFF', c2: '#D8202A', w: 24, c3: '#272E61', n: '#272E61' }, Object.assign(ph('atm-h'), { player: ['ÁLVAREZ', 19] }));
  J('atm-a', T('Atlético Madrid'), 'ATM', 'liga', 'away', 10000, { p: 'thin', c1: '#F0F0EE', c2: '#F2B9C0', c3: '#272E61', n: '#272E61' }, ph('atm-a'));
  J('atm-3', T('Atlético Madrid'), 'ATM', 'liga', 'third', 10000, { p: 'solid', c1: '#1E2226', c3: '#C6F432', n: '#C6F432' }, ph('atm-3'));

  // ——— Serie A
  J('int-h', T('Inter Milan'), 'INT', 'seriea', 'home', 10000, { p: 'stripes', c1: '#0A0A0A', c2: '#0068A8', w: 30, c3: '#FFFFFF', n: '#F2C14E' }, Object.assign(ph('int-h'), { tags: ['featured'], player: ['LAUTARO', 10] }));
  J('int-3', T('Inter Milan'), 'INT', 'seriea', 'third', 10000, { p: 'solid', c1: '#5B5E45', c3: '#4AA3E8', n: '#F2C14E' }, ph('int-3'));
  J('mil-h', T('AC Milan'), 'MIL', 'seriea', 'home', 10000, { p: 'stripes', c1: '#0A0A0A', c2: '#E3051B', w: 30, c3: '#FFFFFF' }, Object.assign(ph('mil-h'), { player: ['LEÃO', 10] }));
  J('mil-a', T('AC Milan'), 'MIL', 'seriea', 'away', 10000, { p: 'solid', c1: '#F4EEDC', c3: '#B8913A', n: '#B8913A' }, ph('mil-a'));
  J('juv-a', T('Juventus'), 'JUV', 'seriea', 'away', 10000, { p: 'solid', c1: '#F4B6CD', c3: '#111111', n: '#111111' }, Object.assign(ph('juv-a'), { tags: ['new'] }));
  J('rom-h', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'home', 10000, { p: 'solid', c1: '#9E1B2A', c3: '#F2A93B', n: '#F2A93B' }, Object.assign(ph('rom-h'), { player: ['DYBALA', 21] }));
  J('rom-a', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'away', 10000, { p: 'chest', c1: '#F4F1EC', c2: '#8B1E2E', c3: '#E9A23B', n: '#8B1E2E' }, ph('rom-a'));

  // ——— Bundesliga
  J('bay-a', T('Bayern Munich'), 'FCB', 'bundes', 'away', 10000, { p: 'solid', c1: '#F7F7F7', c3: '#0F2A5C', n: '#0F2A5C' }, Object.assign(ph('bay-a'), { player: ['KANE', 9] }));
  J('bay-3', T('Bayern Munich'), 'FCB', 'bundes', 'third', 10000, { p: 'shards', c1: '#1A1A1A', c2: '#3A6B4F', c3: '#FFFFFF' }, Object.assign(ph('bay-3'), { tags: ['new'], player: ['KANE', 9] }));

  // ——— Ligue 1
  J('psg-a', T('Paris Saint-Germain'), 'PSG', 'l1', 'away', 10000, { p: 'band', c1: '#F7F7F7', c2: '#DA291C', c3: '#0F1E44', n: '#0F1E44' }, Object.assign(ph('psg-a'), { tags: ['best', 'featured'], player: ['DEMBÉLÉ', 10] }));
  J('psg-3', T('Paris Saint-Germain'), 'PSG', 'l1', 'third', 10000, { p: 'band', c1: '#1F2A44', c2: '#3E8E5A', c3: '#FFFFFF' }, Object.assign(ph('psg-3'), { player: ['DEMBÉLÉ', 10] }));
  J('om-h', T('Olympique de Marseille'), 'OM', 'l1', 'home', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#2FAEE0', n: '#2FAEE0' }, Object.assign(ph('om-h', true), { player: ['GREENWOOD', 10] }));
  J('om-a', T('Olympique de Marseille'), 'OM', 'l1', 'away', 10000, { p: 'solid', c1: '#1F3561', c3: '#7CC8F0' }, ph('om-a'));
  J('rcl-h', T('RC Lens'), 'RCL', 'l1', 'home', 10000, { p: 'solid', c1: '#FFD400', c3: '#D4202A', n: '#D4202A' }, ph('rcl-h'));
  J('rcl-a', T('RC Lens'), 'RCL', 'l1', 'away', 10000, { p: 'shards', c1: '#2C3138', c2: '#3B424B', c3: '#F2C14E' }, ph('rcl-a'));
  J('ol-a', T('Olympique Lyonnais'), 'OL', 'l1', 'away', 10000, { p: 'solid', c1: '#D3212E', c3: '#FFFFFF' }, ph('ol-a'));
  J('pfc-h', T('Paris FC'), 'PFC', 'l1', 'home', 10000, { p: 'solid', c1: '#7CC2EC', c3: '#1E2A5A', n: '#1E2A5A' }, ph('pfc-h'));
  J('pfc-a', T('Paris FC'), 'PFC', 'l1', 'away', 10000, { p: 'solid', c1: '#23439A', c3: '#7CC2EC' }, ph('pfc-a'));

  // ——— Rest of the world
  J('riv-h', T('River Plate'), 'RIV', 'world', 'home', 10000, { p: 'sash', c1: '#F7F7F7', c2: '#E1231C', c3: '#111111', n: '#111111' }, ph('riv-h'));
  J('mia-a', T('Inter Miami'), 'MIA', 'world', 'away', 10000, { p: 'solid', c1: '#ECEDED', c3: '#F17BB5', n: '#F17BB5' }, Object.assign(ph('mia-a'), { player: ['MESSI', 10] }));

  // ——— National teams
  J('cmr-26', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'home', 10000, { p: 'solid', c1: '#0B7A3E', c3: '#FCD116', n: '#FCD116' },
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

  // ——— Boots (from Instagram: personalised pro boots — name, number or initials)
  const B = (id, name, price, art, extra = {}) => P.push(Object.assign({ id, type: 'boots', name, price, art, sizes: 'boots', cat: 'boots' }, extra));
  B('godasses-pro', T('Godasses pro personnalisées', 'Personalised pro boots'), 30000, { c1: '#E3202B', c2: '#FFFFFF', c3: '#1A1A1A', sole: '#FFFFFF', laces: false }, {
    tags: ['best', 'featured'], surface: 'FG',
    variants: [T('Rouge (Predator 2025)', 'Red (Predator 2025)'), T('Rose', 'Pink'), T('Autre modèle — à préciser', 'Other model — tell us')],
    note: T('Pack : godasses pro + chaussettes de performance + protège-tibia. Personnalisation nom, numéro ou initiales.', 'Pack: pro boots + performance socks + shin guards. Personalised with a name, number or initials.')
  });

  // ——— Gear seen on Fit Wear's Instagram — price on request (null)
  const G = (id, name, cat, art, sizes, extra = {}) => P.push(Object.assign({ id, type: 'gear', name, cat, price: null, art, sizes }, extra));
  G('sock-perf', T('Chaussettes de performance', 'Performance socks'), 'socks', { kind: 'socks', c1: '#F4F4F2', c2: '#E4572E', c3: '#1A1A1A', grip: true }, 'one');
  G('shin', T('Protège-tibia', 'Shin guards'), 'shin', { kind: 'shin', c1: '#E4572E', c2: '#1A1A1A', c3: '#F3E9DC' }, 'shin');
  G('bas-coupes', T('Bas coupés', 'Cut socks'), 'socks', { kind: 'socks', c1: '#1A1A1A', c2: '#E4572E', c3: '#F3E9DC' }, 'one');
  G('babouches', T('Babouches Nike / Adidas', 'Nike / Adidas slides'), 'slides', { kind: 'slides', c1: '#151515', c2: '#F4F4F2', c3: '#E4572E' }, 'boots');
  G('ballon', T('Ballon de match', 'Match ball'), 'balls', { kind: 'ball', c1: '#F4F4F2', c2: '#E4572E', c3: '#1A1A1A' }, 'one');
})();

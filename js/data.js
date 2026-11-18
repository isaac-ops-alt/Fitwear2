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
    { id: 'retro',  label: { fr: 'Rétro', en: 'Retro' }, short: 'RET' }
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
  function R(id, team, abbr, year, price, art, extra = {}) {
    P.push(Object.assign({ id, type: 'jersey', team, abbr, league: 'retro', kit: 'retro', season: year, price, art, sizes: 'jersey' }, extra));
  }

  // ——— Premier League
  J('ars-h', T('Arsenal'), 'ARS', 'pl', 'home', 12000, { p: 'solid', c1: '#D5001C', s: '#FFFFFF', c3: '#FFFFFF', crest: '#F2C14E' }, { tags: ['best', 'featured'], player: ['SAKA', 7] });
  J('ars-a', T('Arsenal'), 'ARS', 'pl', 'away', 12000, { p: 'shards', c1: '#1D2340', c2: '#283158', c3: '#E9C46A', n: '#E9C46A' }, { player: ['ØDEGAARD', 8] });
  J('mun-h', T('Manchester United'), 'MUN', 'pl', 'home', 12000, { p: 'solid', c1: '#D8101A', c3: '#111111', crest: '#F2C14E' }, { tags: ['best'], player: ['BRUNO', 8] });
  J('liv-h', T('Liverpool'), 'LIV', 'pl', 'home', 12000, { p: 'solid', c1: '#C8102E', c3: '#F6EB61' }, { tags: ['featured'], player: ['SALAH', 11] });
  J('che-h', T('Chelsea'), 'CHE', 'pl', 'home', 12000, { p: 'solid', c1: '#0A4AA0', c3: '#FFFFFF' }, { player: ['PALMER', 10] });
  J('mci-h', T('Manchester City'), 'MCI', 'pl', 'home', 12000, { p: 'solid', c1: '#6CABDD', c3: '#1C2C5B', n: '#1C2C5B' }, { player: ['HAALAND', 9] });
  J('tot-h', T('Tottenham'), 'TOT', 'pl', 'home', 12000, { p: 'solid', c1: '#F7F7F7', c3: '#132257', n: '#132257' });
  J('new-h', T('Newcastle'), 'NEW', 'pl', 'home', 12000, { p: 'stripes', c1: '#111111', c2: '#F4F4F4', w: 24, c3: '#111111', n: '#1E7BD8' });

  // ——— LaLiga
  J('rma-h', T('Real Madrid'), 'RMA', 'liga', 'home', 12000, { p: 'solid', c1: '#F6F6F4', c3: '#C9A227', n: '#1B1B1B' }, { tags: ['best', 'featured'], player: ['MBAPPÉ', 9] });
  J('rma-a', T('Real Madrid'), 'RMA', 'liga', 'away', 12000, { p: 'waves', c1: '#1A1A1D', c2: '#24242A', c3: '#E9B44C', n: '#E9B44C' }, { tags: ['new'], player: ['VINI JR', 7] });
  J('bar-h', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'home', 12000, { p: 'stripes', c1: '#A50044', c2: '#004D98', w: 34, c3: '#EDBB00', n: '#EDBB00' }, { tags: ['best', 'featured'], player: ['YAMAL', 19] });
  J('atm-h', T('Atlético Madrid'), 'ATM', 'liga', 'home', 12000, { p: 'stripes', c1: '#FFFFFF', c2: '#CB3524', w: 26, c3: '#272E61', n: '#272E61' });

  // ——— Serie A
  J('int-h', T('Inter Milan'), 'INT', 'seriea', 'home', 12000, { p: 'stripes', c1: '#0A0A0A', c2: '#0068A8', w: 30, c3: '#FFFFFF', n: '#F2C14E' }, { player: ['LAUTARO', 10] });
  J('mil-h', T('AC Milan'), 'MIL', 'seriea', 'home', 12000, { p: 'stripes', c1: '#0A0A0A', c2: '#E3051B', w: 30, c3: '#FFFFFF' }, { player: ['LEÃO', 10] });
  J('juv-h', T('Juventus'), 'JUV', 'seriea', 'home', 12000, { p: 'stripes', c1: '#111111', c2: '#FFFFFF', w: 34, c3: '#111111', n: '#F2C14E' });
  J('nap-h', T('SSC Naples', 'SSC Napoli'), 'NAP', 'seriea', 'home', 12000, { p: 'solid', c1: '#12A0D7', c3: '#FFFFFF' }, { tags: ['new'] });

  // ——— Bundesliga
  J('bay-h', T('Bayern Munich'), 'FCB', 'bundes', 'home', 12000, { p: 'thin', c1: '#DC052D', c2: '#C30427', c3: '#FFFFFF' }, { player: ['KANE', 9] });
  J('bvb-h', T('Borussia Dortmund'), 'BVB', 'bundes', 'home', 12000, { p: 'shards', c1: '#FDE100', c2: '#F2D300', c3: '#111111', n: '#111111' });

  // ——— Ligue 1
  J('psg-h', T('Paris Saint-Germain'), 'PSG', 'l1', 'home', 12000, { p: 'band', c1: '#0F1E44', c2: '#DA291C', c3: '#FFFFFF' }, { tags: ['best', 'featured'], player: ['DEMBÉLÉ', 10] });
  J('om-h', T('Olympique de Marseille'), 'OM', 'l1', 'home', 12000, { p: 'solid', c1: '#FFFFFF', c3: '#2FAEE0', n: '#2FAEE0' });
  J('asm-h', T('AS Monaco'), 'ASM', 'l1', 'home', 12000, { p: 'diag', c1: '#E7262C', c2: '#FFFFFF', c3: '#111111', n: '#111111' }, { tags: ['new'] });

  // ——— National teams
  J('cmr-h', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'home', 12000, { p: 'shards', c1: '#0B7A3E', c2: '#0E8A47', c3: '#FCD116', n: '#FCD116', crest: '#CE1126', star: '#FCD116' }, { tags: ['best', 'featured'], player: ['MBEUMO', 10], region: 'afr' });
  J('cmr-a', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'away', 12000, { p: 'solid', c1: '#CE1126', c3: '#FCD116', n: '#FCD116', crest: '#0B7A3E', star: '#FCD116' }, { player: ['ABOUBAKAR', 10], region: 'afr' });
  J('sen-h', T('Sénégal', 'Senegal'), 'SEN', 'nat', 'home', 12000, { p: 'solid', c1: '#FFFFFF', c3: '#00853F', n: '#00853F', star: '#FDEF42' }, { player: ['MANÉ', 10], region: 'afr' });
  J('civ-h', T("Côte d'Ivoire", 'Ivory Coast'), 'CIV', 'nat', 'home', 12000, { p: 'shards', c1: '#F77F00', c2: '#FF922B', c3: '#009E60', n: '#FFFFFF', star: '#FFFFFF' }, { tags: ['new'], region: 'afr' });
  J('nga-h', T('Nigeria'), 'NGA', 'nat', 'home', 12000, { p: 'waves', c1: '#008751', c2: '#16A266', c3: '#FFFFFF' }, { region: 'afr' });
  J('mar-h', T('Maroc', 'Morocco'), 'MAR', 'nat', 'home', 12000, { p: 'solid', c1: '#C1272D', c3: '#006233', n: '#FFFFFF' }, { player: ['HAKIMI', 2], region: 'afr' });
  J('bra-h', T('Brésil', 'Brazil'), 'BRA', 'nat', 'home', 12000, { p: 'solid', c1: '#FEDD00', c3: '#009C3B', n: '#009C3B', crest: '#0A3D91', star: '#009C3B' }, { tags: ['best', 'featured'], player: ['VINI JR', 10], region: 'ame' });
  J('arg-h', T('Argentine', 'Argentina'), 'ARG', 'nat', 'home', 12000, { p: 'stripes', c1: '#FFFFFF', c2: '#75AADB', w: 32, c3: '#111111', n: '#111111', star: '#F2C14E' }, { player: ['MESSI', 10], region: 'ame' });
  J('fra-h', T('France'), 'FRA', 'nat', 'home', 12000, { p: 'solid', c1: '#1E2A5A', c3: '#FFFFFF', crest: '#C9A227', star: '#C9A227' }, { player: ['MBAPPÉ', 10], region: 'eur' });
  J('ger-h', T('Allemagne', 'Germany'), 'GER', 'nat', 'home', 12000, { p: 'chest', c1: '#FFFFFF', c2: '#F1F1F1', c3: '#111111', n: '#111111' }, { region: 'eur' });
  J('por-h', T('Portugal'), 'POR', 'nat', 'home', 12000, { p: 'solid', c1: '#C8102E', c3: '#046A38', n: '#F2C14E' }, { player: ['RONALDO', 7], region: 'eur' });
  J('esp-h', T('Espagne', 'Spain'), 'ESP', 'nat', 'home', 12000, { p: 'solid', c1: '#C60B1E', c3: '#FFC400', n: '#FFC400' }, { region: 'eur' });
  J('cro-h', T('Croatie', 'Croatia'), 'CRO', 'nat', 'home', 12000, { p: 'checker', c1: '#FFFFFF', c2: '#D52B1E', c3: '#1E2A5A', n: '#1E2A5A' }, { region: 'eur' });
  J('eng-h', T('Angleterre', 'England'), 'ENG', 'nat', 'home', 12000, { p: 'solid', c1: '#FFFFFF', c3: '#1E2A5A', n: '#1E2A5A' }, { player: ['BELLINGHAM', 10], region: 'eur' });

  // ——— Retro
  R('cmr-02', T('Cameroun', 'Cameroon'), 'CMR', '2002', 15000, { p: 'chest', sl: true, c1: '#0B7A3E', c2: '#0B7A3E', c3: '#FCD116', n: '#FCD116', crest: '#CE1126' }, { tags: ['best', 'featured'], player: ["ETO'O", 9], note: T('Le maillot sans manches légendaire.', 'The legendary sleeveless shirt.') });
  R('bra-70', T('Brésil', 'Brazil'), 'BRA', '1970', 15000, { p: 'solid', c1: '#FFDF00', c3: '#009C3B', n: '#009C3B', crest: '#0A3D91' }, { player: ['PELÉ', 10] });
  R('mil-90', T('AC Milan'), 'MIL', '1990', 15000, { p: 'stripes', c1: '#0A0A0A', c2: '#E3051B', w: 22, c3: '#FFFFFF' }, { player: ['VAN BASTEN', 9] });
  R('mun-99', T('Manchester United'), 'MUN', '1999', 15000, { p: 'solid', c1: '#D8101A', c3: '#FFFFFF' }, { player: ['BECKHAM', 7] });
  R('ned-88', T('Pays-Bas', 'Netherlands'), 'NED', '1988', 15000, { p: 'shards', c1: '#F36C21', c2: '#E2560E', c3: '#FFFFFF' }, { tags: ['new'], player: ['GULLIT', 10] });
  R('cmr-90', T('Cameroun', 'Cameroon'), 'CMR', '1990', 15000, { p: 'sides', c1: '#0B7A3E', c2: '#CE1126', c3: '#FCD116', n: '#FCD116' }, { player: ['MILLA', 9] });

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

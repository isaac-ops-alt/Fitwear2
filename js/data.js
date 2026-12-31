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
    // price lists abroad, by the currency of the visitor's country (partner, 30 and 31 Dec 2026); any other country uses the dollar list.
    // player and print are added to the shirt. Equipment has no price abroad yet: it stays converted from FCFA
    abroad: {
      USD: { jersey: 50, retro: 75, boots: 80, player: 15, print: 15 },
      EUR: { jersey: 47, retro: 71, boots: 76, player: 14, print: 14 },
      GBP: { jersey: 39, retro: 59, boots: 63, player: 12, print: 12 },
      CAD: { jersey: 60, retro: 100, boots: 115, player: 20, print: 22 }
    },
    packsAbroad: false,        // packs have no price abroad yet, so they are only offered in Cameroon
    playerUpcharge: 5000,      // "Version joueur" vs "Version fan"
    included: {
      fan: { fr: 'Flocage pro + chaussettes de performance inclus', en: 'Pro printing + performance socks included' },
      player: { fr: 'Flocage pro + chaussettes de performance inclus', en: 'Pro printing + performance socks included' }
    },
    payments: ['MTN MoMo', 'Orange Money'],
    // prices for visitors abroad. FCFA per unit: the euro is fixed for good; the others are the European Central Bank's rates of 24 Dec 2026, to refresh now and then
    fx: { EUR: 655.957, GBP: 783.53, USD: 613.33, CAD: 427, CNY: 91.83 },
    // delivery form. Cameroon: Douala and Yaoundé first, then the other big towns from A to Z; anything else is typed by the customer
    cities: ['Douala', 'Yaoundé', 'Bafang', 'Bafia', 'Bafoussam', 'Bamenda', 'Bangangté', 'Batouri', 'Bertoua', 'Buea', 'Dschang', 'Ebolowa', 'Edéa', 'Eséka', 'Foumban', 'Garoua', 'Guider', 'Kousséri', 'Kribi', 'Kumba', 'Limbe', 'Loum', 'Maroua', 'Mbalmayo', 'Mbouda', 'Meiganga', 'Mokolo', 'Ngaoundéré', 'Nkongsamba', 'Obala', 'Sangmélima', 'Tiko', 'Yagoua'],
    // the seven countries Fit Wear ships to: code, French, English, working days, FCFA per kilo (empty / null = confirmed on WhatsApp)
    countries: [
      ['US', 'États-Unis (USA)', 'United States (USA)', '10 – 14', 16000], ['CA', 'Canada', 'Canada', '10 – 14', 15000], ['FR', 'France', 'France', '7 – 10', 10000],
      ['BE', 'Belgique', 'Belgium', '14', 12500], ['DE', 'Allemagne', 'Germany', '14', 12500], ['ES', 'Espagne', 'Spain', '14', 12500], ['GB', 'Angleterre', 'England', '14', 15000]
    ],
    // fee: null  => "confirmed on WhatsApp"
    zones: [
      { id: 'dla',  fee: null, label: { fr: 'Douala', en: 'Douala' }, eta: { fr: 'Livraison en ville', en: 'Delivered across the city' } },
      { id: 'cmr',  fee: null, label: { fr: 'Autres villes du Cameroun', en: 'Other cities in Cameroon' }, eta: { fr: 'Expédition par agence de voyage (Yaoundé et partout ailleurs)', en: 'Shipped by coach agency (Yaoundé and everywhere else)' } },
      { id: 'intl', fee: null, label: { fr: 'International', en: 'International' }, eta: { fr: 'USA, Canada, France, Belgique, Allemagne, Espagne, Angleterre · à domicile ou en point de retrait · suivi du colis', en: 'USA, Canada, France, Belgium, Germany, Spain, England · home or pick-up point · tracked' } }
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
    boots: ['40', '41', '42', '43', '44', '45'],        // every boot (owner, 24 Dec 2026)
    base: ['M', 'L', 'XL', 'XXL'],                       // compression shorts, tights and tops (partner, 25 Dec 2026)
    slides: ['39', '40', '41', '42', '43', '44', '45'],
    bootsJunior: ['32', '33', '34', '35', '36', '37', '38'],
    shin: ['S', 'M', 'L'],
    gloves: ['7', '8', '9', '10', '11'],
    one: ['U']
  },

  // Packs from the "Packages Nouvel an" price card on Instagram (Dec 2026)
  // slots: what the customer chooses, one per item and in the same order (kinds below)
  packKinds: {
    fan: { ver: 'fan', type: 'jersey', max: 10000, extra: 3500 }, player: { ver: 'player', type: 'jersey' },      // a shirt dearer than max (retro) adds `extra` to the pack (partner, 25 Dec 2026); there is no retro in player version
    print: { print: true }, boots: { type: 'boots' }, bootsp: { type: 'boots', text: true },                    // text: personalised boots, the customer writes what goes on them
    socks: { ids: ['sock-perf'] }, sockp: { ids: ['sock-perf'] }, cut: { ids: ['bas-coupes'] }, shin: { ids: ['shin'] }, slides: { cat: 'slides' }
  },
  packs: [
    { id: 'pk10', slots: ['fan', 'print', 'socks'], price: 10000, items: { fr: ['Maillot fan au choix', 'Flocage pro', 'Chaussettes de performance'], en: ['Fan jersey of your choice', 'Pro printing', 'Performance socks'] } },
    { id: 'pk15', slots: ['player', 'print', 'sockp'], price: 15000, hot: true, items: { fr: ['Maillot player au choix', 'Flocage pro', 'Chaussettes de performance'], en: ['Player jersey of your choice', 'Pro printing', 'Performance socks'] } },
    { id: 'pk20', slots: ['player', 'fan', 'print'], price: 20000, items: { fr: ['1 maillot pro', '1 maillot fan', '1 flocage pro'], en: ['1 pro jersey', '1 fan jersey', '1 pro printing'] } },
    { id: 'pk30', slots: ['bootsp', 'sockp', 'shin'], price: 30000, items: { fr: ['Godasses pro personnalisées', 'Chaussettes de performance', 'Protège-tibia'], en: ['Personalised pro boots', 'Performance socks', 'Shin guards'] } },
    { id: 'pk37a', slots: ['bootsp', 'sockp', 'shin', 'cut', 'slides'], price: 37000, opt: 1, items: { fr: ['Godasses pro personnalisées', 'Chaussettes de performance', 'Protège-tibia', 'Bas coupés', 'Babouches Nike/Adidas'], en: ['Personalised pro boots', 'Performance socks', 'Shin guards', 'Cut socks', 'Nike/Adidas slides'] } },
    { id: 'pk37b', slots: ['fan', 'print', 'boots', 'sockp'], price: 37000, opt: 2, items: { fr: ['Maillot fan au choix', 'Flocage pro', 'Godasses pro', 'Chaussettes de performance'], en: ['Fan jersey of your choice', 'Pro printing', 'Pro boots', 'Performance socks'] } },
    { id: 'pk40', slots: ['player', 'print', 'boots', 'sockp', 'shin'], price: 40000, hot: true, items: { fr: ['Maillot player au choix', 'Flocage pro', 'Godasses pro', 'Chaussettes de performance', 'Protège-tibia'], en: ['Player jersey of your choice', 'Pro printing', 'Pro boots', 'Performance socks', 'Shin guards'] } }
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
  J('ars-h', T('Arsenal'), 'ARS', 'pl', 'home', 10000, { p: 'solid', c1: '#D5001C', s: '#FFFFFF', c3: '#FFFFFF' }, Object.assign(ph('ars-h'), { gal: ['img/products/more/ars-h-1.webp', 'img/products/more/ars-h-2.webp', 'img/products/more/ars-h-3.webp'], tags: ['best', 'featured'], player: ['SAKA', 7] }));
  J('ars-a', T('Arsenal'), 'ARS', 'pl', 'away', 10000, { p: 'solid', c1: '#1F3FA8', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('ars-a'), { gal: ['img/products/more/ars-a-1.webp', 'img/products/more/ars-a-2.webp', 'img/products/more/ars-a-3.webp'], player: ['ØDEGAARD', 8] }));
  J('ars-3', T('Arsenal'), 'ARS', 'pl', 'third', 10000, { p: 'solid', c1: '#F3E9B5', c3: '#6B1E2B', n: '#6B1E2B' }, Object.assign(ph('ars-3'), { gal: ['img/products/more/ars-3-1.webp'], tags: ['new'], player: ['RICE', 41] }));
  J('che-h', T('Chelsea'), 'CHE', 'pl', 'home', 10000, { p: 'solid', c1: '#1534C8', c3: '#F2C14E', n: '#F2C14E' }, Object.assign(ph('che-h'), { gal: ['img/products/more/che-h-1.webp', 'img/products/more/che-h-2.webp'], tags: ['best'], player: ['PALMER', 10] }));
  J('che-a', T('Chelsea'), 'CHE', 'pl', 'away', 10000, { p: 'solid', c1: '#17171A', c3: '#F5D93A', n: '#F5D93A' }, Object.assign(ph('che-a'), { gal: ['img/products/more/che-a-1.webp', 'img/products/more/che-a-2.webp', 'img/products/more/che-a-3.webp'], tags: ['new'], player: ['PALMER', 10] }));
  J('che-3', T('Chelsea'), 'CHE', 'pl', 'third', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#E58A90', c3: '#2A3FB0', n: '#1E2A6A' }, Object.assign(ph('che-3'), { gal: ['img/products/more/che-3-1.webp', 'img/products/more/che-3-2.webp', 'img/products/more/che-3-3.webp', 'img/products/more/che-3-4.webp', 'img/products/more/che-3-5.webp'], tags: ['new'], player: ['PALMER', 10] }));
  J('mun-h', T('Manchester United'), 'MUN', 'pl', 'home', 10000, { p: 'solid', c1: '#D8101A', c3: '#FFFFFF' }, Object.assign(ph('mun-h'), { gal: ['img/products/more/mun-h-1.webp', 'img/products/more/mun-h-2.webp'], tags: ['best', 'featured'], player: ['BRUNO', 8] }));
  J('mun-a', T('Manchester United'), 'MUN', 'pl', 'away', 10000, { p: 'solid', c1: '#1E4FD0', c3: '#FFFFFF' }, Object.assign(ph('mun-a'), { gal: ['img/products/more/mun-a-1.webp', 'img/products/more/mun-a-2.webp'], player: ['MBEUMO', 19] }));
  J('mun-3', T('Manchester United'), 'MUN', 'pl', 'third', 10000, { p: 'solid', c1: '#F4EFE6', c3: '#7A1B2B', n: '#7A1B2B' }, Object.assign(ph('mun-3'), { gal: ['img/products/more/mun-3-1.webp', 'img/products/more/mun-3-2.webp'], tags: ['new'], player: ['MBEUMO', 19] }));
  J('mci-h', T('Manchester City'), 'MCI', 'pl', 'home', 10000, { p: 'solid', c1: '#8EC5F0', c3: '#FFFFFF', n: '#1C2C5B' }, Object.assign(ph('mci-h'), { gal: ['img/products/more/mci-h-1.webp', 'img/products/more/mci-h-2.webp', 'img/products/more/mci-h-3.webp'], player: ['HAALAND', 9] }));
  J('mci-a', T('Manchester City'), 'MCI', 'pl', 'away', 10000, { p: 'solid', c1: '#131313', c3: '#F6E48F', n: '#F6E48F' }, Object.assign(ph('mci-a'), { player: ['HAALAND', 9] }));
  J('mci-3', T('Manchester City'), 'MCI', 'pl', 'third', 10000, { p: 'band', c1: '#F7F7F7', c2: '#8FCDF5', c3: '#1C2C5B', n: '#1C2C5B' }, Object.assign(ph('mci-3'), { gal: ['img/products/more/mci-3-1.webp', 'img/products/more/mci-3-2.webp', 'img/products/more/mci-3-3.webp'], tags: ['new'], player: ['HAALAND', 9] }));
  J('mci-4', T('Manchester City'), 'MCI', 'pl', 'fourth', 10000, { p: 'solid', c1: '#26393F', c3: '#BFEB9A', n: '#D5ECEE' }, Object.assign(ph('mci-4'), { name: T('Manchester City Quatrième 25/26 EA Sports', 'Manchester City Fourth 25/26 EA Sports'), season: '25/26', gal: ['img/products/more/mci-4-1.webp', 'img/products/more/mci-4-2.webp', 'img/products/more/mci-4-3.webp', 'img/products/more/mci-4-4.webp'], tags: ['new'], player: ['HAALAND', 9] }));
  J('liv-h', T('Liverpool'), 'LIV', 'pl', 'home', 10000, { p: 'solid', c1: '#C8102E', c3: '#FFFFFF' }, Object.assign(ph('liv-h'), { gal: ['img/products/more/liv-h-1.webp', 'img/products/more/liv-h-2.webp', 'img/products/more/liv-h-3.webp'], tags: ['best', 'featured'], player: ['ISAK', 9] }));
  J('liv-3', T('Liverpool'), 'LIV', 'pl', 'third', 10000, { p: 'shards', c1: '#16120F', c2: '#5E1730', c3: '#D3D7DC', n: '#D3D7DC' }, Object.assign(ph('liv-3'), { tags: ['new'], player: ['WIRTZ', 7] }));
  J('liv-w', T('Liverpool'), 'LIV', 'pl', 'away', 10000, { p: 'solid', c1: '#F7F6F4', c3: '#B5172F', n: '#B5172F' }, Object.assign(ph('liv-w'), { gal: ['img/products/more/liv-w-1.webp', 'img/products/more/liv-w-2.webp'], tags: ['new'], player: ['WIRTZ', 7] }));
  J('tot-h', T('Tottenham'), 'TOT', 'pl', 'home', 10000, { p: 'solid', c1: '#F6F6F6', c3: '#16245A', n: '#16245A' }, Object.assign(ph('tot-h'), { gal: ['img/products/more/tot-h-1.webp', 'img/products/more/tot-h-2.webp', 'img/products/more/tot-h-3.webp'], tags: ['new'] }));
  J('tot-a', T('Tottenham'), 'TOT', 'pl', 'away', 10000, { p: 'shards', c1: '#141C33', c2: '#8A3F9E', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('tot-a'), { gal: ['img/products/more/tot-a-1.webp', 'img/products/more/tot-a-2.webp', 'img/products/more/tot-a-3.webp', 'img/products/more/tot-a-4.webp'], tags: ['new'] }));
  J('tot-3', T('Tottenham'), 'TOT', 'pl', 'third', 10000, { p: 'thin', c1: '#7B4CC4', c2: '#4A2A86', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('tot-3'), { gal: ['img/products/more/tot-3-1.webp'], tags: ['new'] }));
  J('tot-b', T('Tottenham'), 'TOT', 'pl', 'special', 10000, { p: 'solid', c1: '#2B2B2B', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('tot-b'), { name: T('Tottenham Noir Édition spéciale', 'Tottenham Black Special Edition') }));
  J('new-h', T('Newcastle'), 'NEW', 'pl', 'home', 10000, { p: 'stripes', c1: '#111111', c2: '#F4F4F4', w: 22, c3: '#111111', n: '#111111' }, Object.assign(ph('new-h'), { gal: ['img/products/more/new-h-1.webp', 'img/products/more/new-h-2.webp', 'img/products/more/new-h-3.webp'] }));
  J('new-a', T('Newcastle'), 'NEW', 'pl', 'away', 10000, { p: 'solid', c1: '#1C2C4E', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('new-a'), { gal: ['img/products/more/new-a-1.webp', 'img/products/more/new-a-2.webp'], tags: ['new'] }));
  J('bha-h', T('Brighton'), 'BHA', 'pl', 'home', 10000, { p: 'thin', c1: '#1546C0', c2: '#5D83E0', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('bha-h'), { tags: ['new'] }));
  J('bha-a', T('Brighton'), 'BHA', 'pl', 'away', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#6F9AE6', c3: '#1F56C8', n: '#1F56C8' }, Object.assign(ph('bha-a'), { tags: ['new'] }));
  J('avl-h', T('Aston Villa'), 'AVL', 'pl', 'home', 10000, { p: 'solid', c1: '#6B1E3A', s: '#95BFE5', c3: '#95BFE5', n: '#FFFFFF' }, Object.assign(ph('avl-h'), { gal: ['img/products/more/avl-h-1.webp', 'img/products/more/avl-h-2.webp'] }));
  J('whu-h', T('West Ham'), 'WHU', 'pl', 'home', 10000, { p: 'solid', c1: '#7A2340', s: '#6FB7E6', c3: '#6FB7E6' }, Object.assign(ph('whu-h'), { gal: ['img/products/more/whu-h-1.webp'] }));
  J('lee-h', T('Leeds United'), 'LEE', 'pl', 'home', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#DCEAF7', c3: '#1D428A', n: '#1D428A' }, ph('lee-h'));

  // ——— LaLiga
  J('rma-h', T('Real Madrid'), 'RMA', 'liga', 'home', 10000, { p: 'solid', c1: '#F6F6F4', c3: '#143C3B', n: '#143C3B' }, Object.assign(ph('rma-h'), { gal: ['img/products/more/rma-h-1.webp', 'img/products/more/rma-h-2.webp', 'img/products/more/rma-h-3.webp'], tags: ['best', 'featured'], player: ['MBAPPÉ', 10] }));
  J('rma-a', T('Real Madrid'), 'RMA', 'liga', 'away', 10000, { p: 'solid', c1: '#B0306A', c3: '#FFFFFF', n: '#FBF3E6' }, Object.assign(ph('rma-a'), { gal: ['img/products/more/rma-a-1.webp', 'img/products/more/rma-a-2.webp'], tags: ['new'], player: ['VINI JR', 7] }));
  J('rma-3', T('Real Madrid'), 'RMA', 'liga', 'third', 10000, { p: 'solid', c1: '#0F5A57', c3: '#F3E9DC', n: '#F3EBDD' }, Object.assign(ph('rma-3'), { gal: ['img/products/more/rma-3-1.webp', 'img/products/more/rma-3-2.webp', 'img/products/more/rma-3-3.webp'], tags: ['new', 'featured'], player: ['BELLINGHAM', 5], note: T('Photos : version joueur.', 'Photos: player version.') }));
  J('bar-h', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'home', 10000, { p: 'stripes', c1: '#A50044', c2: '#004D98', w: 34, c3: '#EDBB00', n: '#EDBB00' }, Object.assign(ph('bar-h'), { gal: ['img/products/more/bar-h-1.webp', 'img/products/more/bar-h-2.webp', 'img/products/more/bar-h-3.webp', 'img/products/more/bar-h-4.webp', 'img/products/more/bar-h-5.webp'], tags: ['best', 'featured'], player: ['YAMAL', 10] }));
  J('bar-a', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'fourth', 10000, { p: 'band', c1: '#F1E6CF', c2: '#8A1533', c3: '#1B2455', n: '#1B2455' }, Object.assign(ph('bar-a'), { name: T('FC Barcelone « Sant Jordi » 26/27', 'FC Barcelona “Sant Jordi” 26/27'), gal: ['img/products/more/bar-a-1.webp', 'img/products/more/bar-a-2.webp'], player: ['YAMAL', 10] }));
  J('bar-3', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'third', 10000, { p: 'solid', c1: '#4FCFC2', c3: '#2A2F78', n: '#2A2F78' }, Object.assign(ph('bar-3'), { gal: ['img/products/more/bar-3-1.webp', 'img/products/more/bar-3-2.webp', 'img/products/more/bar-3-3.webp', 'img/products/more/bar-3-4.webp'], tags: ['new'], player: ['RAPHINHA', 11] }));
  J('bar-k', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'away', 10000, { p: 'solid', c1: '#17131F', c3: '#5B3A9E', n: '#D9A85B' }, Object.assign(ph('bar-k'), { name: T('FC Barcelone Extérieur « Kobe » 26/27', 'FC Barcelona Away “Kobe” 26/27'), gal: ['img/products/more/bar-k-1.webp', 'img/products/more/bar-k-2.webp', 'img/products/more/bar-k-3.webp', 'img/products/more/bar-k-4.webp'], tags: ['new'], player: ['YAMAL', 10] }));
  J('atm-h', T('Atlético Madrid'), 'ATM', 'liga', 'home', 10000, { p: 'stripes', c1: '#FFFFFF', c2: '#D8202A', w: 24, c3: '#272E61', n: '#FFFFFF' }, Object.assign(ph('atm-h'), { gal: ['img/products/more/atm-h-1.webp', 'img/products/more/atm-h-2.webp'], player: ['ÁLVAREZ', 19] }));
  J('atm-a', T('Atlético Madrid'), 'ATM', 'liga', 'third', 10000, { p: 'thin', c1: '#C6CFD4', c2: '#D8203A', c3: '#1C2348', n: '#12489C' }, Object.assign(ph('atm-a'), { gal: ['img/products/more/atm-a-1.webp'], player: ['ÁLVAREZ', 19] }));
  J('atm-3', T('Atlético Madrid'), 'ATM', 'liga', 'away', 10000, { p: 'solid', c1: '#121317', c3: '#B9F53C', n: '#E8FF00' }, Object.assign(ph('atm-3'), { gal: ['img/products/more/atm-3-1.webp', 'img/products/more/atm-3-2.webp'], player: ['ÁLVAREZ', 19] }));
  // retro shirts sent on 24 Dec 2026, 15 000 each (chat, 24 Dec 19:06)
  J('rma-98', T('Real Madrid'), 'RMA', 'liga', 'retro', 15000, { p: 'solid', c1: '#F5F5F5', c3: '#14182F', n: '#14182F' }, Object.assign(ph('rma-98'), { season: '98/00', gal: ['img/products/more/rma-98-1.webp', 'img/products/more/rma-98-2.webp', 'img/products/more/rma-98-3.webp', 'img/products/more/rma-98-4.webp'], tags: ['new'], player: ['RAÚL', 7] }));
  J('bar-99', T('FC Barcelone', 'FC Barcelona'), 'BAR', 'liga', 'retro', 15000, { p: 'half', c1: '#D8241F', c2: '#1B3FA8', c3: '#1B2450', n: '#F3E2A6' }, Object.assign(ph('bar-99'), { name: T('FC Barcelone Rétro Centenaire 1999', 'FC Barcelona Retro Centenary 1999'), season: '1999', gal: ['img/products/more/bar-99-1.webp', 'img/products/more/bar-99-2.webp', 'img/products/more/bar-99-3.webp'], tags: ['new'], player: ['RIVALDO', 11] }));

  // ——— Serie A
  J('int-h', T('Inter Milan'), 'INT', 'seriea', 'home', 10000, { p: 'stripes', c1: '#0A0A0A', c2: '#0068A8', w: 30, c3: '#FFFFFF', n: '#F2C14E' }, Object.assign(ph('int-h'), { gal: ['img/products/more/int-h-1.webp', 'img/products/more/int-h-2.webp', 'img/products/more/int-h-3.webp', 'img/products/more/int-h-4.webp'], tags: ['featured'], player: ['LAUTARO', 10] }));
  J('int-3', T('Inter Milan'), 'INT', 'seriea', 'third', 10000, { p: 'solid', c1: '#5C5C5B', c3: '#1E8FE0', n: '#FBDD2B' }, Object.assign(ph('int-3'), { gal: ['img/products/more/int-3-1.webp'], player: ['LAUTARO', 10] }));
  J('int-a', T('Inter Milan'), 'INT', 'seriea', 'away', 10000, { p: 'thin', c1: '#FFFFFF', c2: '#8DB4E2', c3: '#1C2A5E', n: '#1C2A5E' }, Object.assign(ph('int-a'), { gal: ['img/products/more/int-a-1.webp', 'img/products/more/int-a-2.webp', 'img/products/more/int-a-3.webp'], tags: ['new'], player: ['LAUTARO', 10] }));
  J('mil-h', T('AC Milan'), 'MIL', 'seriea', 'home', 10000, { p: 'stripes', c1: '#0A0A0A', c2: '#E3051B', w: 30, c3: '#FFFFFF' }, Object.assign(ph('mil-h'), { gal: ['img/products/more/mil-h-1.webp', 'img/products/more/mil-h-2.webp', 'img/products/more/mil-h-3.webp'], player: ['PULISIC', 11] }));
  J('mil-a', T('AC Milan'), 'MIL', 'seriea', 'away', 10000, { p: 'solid', c1: '#F5F6F8', c3: '#D8262B', n: '#15120F' }, Object.assign(ph('mil-a'), { gal: ['img/products/more/mil-a-1.webp', 'img/products/more/mil-a-2.webp'], tags: ['new'], player: ['MODRIĆ', 14] }));
  J('mil-g', T('AC Milan'), 'MIL', 'seriea', 'special', 10000, { p: 'solid', c1: '#F4EEDC', c3: '#B8913A', n: '#B8913A' }, Object.assign(ph('mil-g'), { name: T('AC Milan Blanc & Or Édition spéciale 26/27', 'AC Milan White & Gold Special Edition 26/27'), player: ['PULISIC', 11] }));
  J('mil-3', T('AC Milan'), 'MIL', 'seriea', 'third', 10000, { p: 'solid', c1: '#2B2A33', c3: '#FF5A45', n: '#FF5A45' }, Object.assign(ph('mil-3'), { gal: ['img/products/more/mil-3-1.webp', 'img/products/more/mil-3-2.webp', 'img/products/more/mil-3-3.webp'], tags: ['new'], player: ['PULISIC', 11] }));
  J('juv-h', T('Juventus'), 'JUV', 'seriea', 'home', 10000, { p: 'stripes', c1: '#FFFFFF', c2: '#151515', c3: '#C9A24A', n: '#151515' }, Object.assign(ph('juv-h'), { gal: ['img/products/more/juv-h-1.webp', 'img/products/more/juv-h-2.webp', 'img/products/more/juv-h-3.webp', 'img/products/more/juv-h-4.webp'], tags: ['new'], player: ['YILDIZ', 10] }));
  J('juv-a', T('Juventus'), 'JUV', 'seriea', 'away', 10000, { p: 'solid', c1: '#F4B6CD', c3: '#111111', n: '#111111' }, Object.assign(ph('juv-a'), { gal: ['img/products/more/juv-a-1.webp', 'img/products/more/juv-a-2.webp', 'img/products/more/juv-a-3.webp', 'img/products/more/juv-a-4.webp'], tags: ['new'], player: ['YILDIZ', 10] }));
  J('juv-3', T('Juventus'), 'JUV', 'seriea', 'third', 10000, { p: 'solid', c1: '#151515', c3: '#C9A24A', n: '#C9A24A' }, Object.assign(ph('juv-3'), { gal: ['img/products/more/juv-3-1.webp'], tags: ['new'], player: ['YILDIZ', 10] }));
  J('rom-h', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'home', 10000, { p: 'solid', c1: '#8E0F1C', c3: '#F6E22E', n: '#F6E22E' }, Object.assign(ph('rom-h'), { player: ['DYBALA', 21] }));
  J('rom-a', T('AS Rome', 'AS Roma'), 'ROM', 'seriea', 'away', 10000, { p: 'chest', c1: '#F4F1EC', c2: '#8B1E2E', c3: '#E9A23B', n: '#8B1E2E' }, ph('rom-a'));
  J('nap-h', T('Naples', 'Napoli'), 'NAP', 'seriea', 'home', 10000, { p: 'solid', c1: '#5B96D6', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('nap-h'), { gal: ['img/products/more/nap-h-1.webp', 'img/products/more/nap-h-2.webp', 'img/products/more/nap-h-3.webp'], tags: ['new'] }));
  J('nap-a', T('Naples', 'Napoli'), 'NAP', 'seriea', 'away', 10000, { p: 'thin', c1: '#F4F4F2', c2: '#1B84C4', c3: '#1B84C4', n: '#1B84C4' }, Object.assign(ph('nap-a'), { gal: ['img/products/more/nap-a-1.webp'], tags: ['new'] }));
  J('com-h', T('Como'), 'COM', 'seriea', 'home', 10000, { p: 'thin', c1: '#1B4F80', c2: '#153F68', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('com-h'), { gal: ['img/products/more/com-h-1.webp', 'img/products/more/com-h-2.webp', 'img/products/more/com-h-3.webp', 'img/products/more/com-h-4.webp', 'img/products/more/com-h-5.webp'], tags: ['new'], player: ['NICO PAZ', 10] }));
  J('com-a', T('Como'), 'COM', 'seriea', 'away', 10000, { p: 'solid', c1: '#F6F5F8', c3: '#131B3A', n: '#131B3A' }, Object.assign(ph('com-a'), { gal: ['img/products/more/com-a-1.webp', 'img/products/more/com-a-2.webp', 'img/products/more/com-a-3.webp', 'img/products/more/com-a-4.webp'], tags: ['new'], player: ['NICO PAZ', 10] }));
  J('laz-h', T('Lazio'), 'LAZ', 'seriea', 'home', 10000, { p: 'solid', c1: '#86B6EA', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('laz-h'), { tags: ['new'] }));
  J('laz-a', T('Lazio'), 'LAZ', 'seriea', 'away', 10000, { p: 'thin', c1: '#F6F6F4', c2: '#8FB4E6', c3: '#5B8FD0', n: '#16233F' }, Object.assign(ph('laz-a'), { tags: ['new'] }));
  J('fio-h', T('Fiorentina'), 'FIO', 'seriea', 'home', 10000, { p: 'solid', c1: '#4B1FA8', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('fio-h'), { gal: ['img/products/more/fio-h-1.webp', 'img/products/more/fio-h-2.webp', 'img/products/more/fio-h-3.webp'], tags: ['new'] }));
  J('fio-a', T('Fiorentina'), 'FIO', 'seriea', 'away', 10000, { p: 'solid', c1: '#EEF1F2', c3: '#4B2A9A', n: '#4B2A9A' }, Object.assign(ph('fio-a'), { tags: ['new'] }));

  // ——— Bundesliga
  J('bay-h', T('Bayern Munich'), 'FCB', 'bundes', 'home', 10000, { p: 'thin', c1: '#D3101F', c2: '#A80C18', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('bay-h'), { gal: ['img/products/more/bay-h-1.webp', 'img/products/more/bay-h-2.webp', 'img/products/more/bay-h-3.webp'], tags: ['new'], player: ['KANE', 9] }));
  J('bay-a', T('Bayern Munich'), 'FCB', 'bundes', 'away', 10000, { p: 'solid', c1: '#F7F7F7', c3: '#0F2A5C', n: '#0F2A5C' }, Object.assign(ph('bay-a'), { gal: ['img/products/more/bay-a-1.webp', 'img/products/more/bay-a-2.webp', 'img/products/more/bay-a-3.webp'], player: ['KANE', 9] }));
  J('bay-3', T('Bayern Munich'), 'FCB', 'bundes', 'fourth', 10000, { p: 'shards', c1: '#1A1A1A', c2: '#3A6B4F', c3: '#FFFFFF', n: '#F8F6E2' }, Object.assign(ph('bay-3'), { name: T('Bayern Munich « Oktoberfest » 26/27', 'Bayern Munich “Oktoberfest” 26/27'), gal: ['img/products/more/bay-3-1.webp', 'img/products/more/bay-3-2.webp', 'img/products/more/bay-3-3.webp'], tags: ['new'], player: ['KANE', 9] }));
  J('bay-u', T('Bayern Munich'), 'FCB', 'bundes', 'third', 10000, { p: 'shards', c1: '#33243F', c2: '#8E2A5C', c3: '#FF5A4F', n: '#FF5A4F' }, Object.assign(ph('bay-u'), { name: T('Bayern Munich Ligue des champions 26/27', 'Bayern Munich Champions League 26/27'), gal: ['img/products/more/bay-u-1.webp'], tags: ['new'], player: ['KANE', 9] }));
  J('bvb-h', T('Borussia Dortmund'), 'BVB', 'bundes', 'home', 10000, { p: 'solid', c1: '#FFDD3C', c3: '#111111', n: '#111111' }, Object.assign(ph('bvb-h'), { gal: ['img/products/more/bvb-h-1.webp', 'img/products/more/bvb-h-2.webp', 'img/products/more/bvb-h-3.webp'], tags: ['new'] }));
  J('bvb-a', T('Borussia Dortmund'), 'BVB', 'bundes', 'away', 10000, { p: 'solid', c1: '#1D1B19', c3: '#F5E23B', n: '#F5E23B' }, Object.assign(ph('bvb-a'), { gal: ['img/products/more/bvb-a-1.webp', 'img/products/more/bvb-a-2.webp', 'img/products/more/bvb-a-3.webp'], tags: ['new'] }));
  J('bvb-3', T('Borussia Dortmund'), 'BVB', 'bundes', 'third', 10000, { p: 'solid', c1: '#8A5FD0', c3: '#DDF23A', n: '#E6F03A' }, Object.assign(ph('bvb-3'), { tags: ['new'] }));
  J('b04-h', T('Bayer Leverkusen'), 'B04', 'bundes', 'home', 10000, { p: 'stripes', c1: '#14151C', c2: '#B5343A', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('b04-h'), { tags: ['new'] }));
  J('b04-a', T('Bayer Leverkusen'), 'B04', 'bundes', 'away', 10000, { p: 'solid', c1: '#A9CDE4', c3: '#173A63', n: '#14263F' }, Object.assign(ph('b04-a'), { tags: ['new'] }));
  J('rbl-h', T('RB Leipzig'), 'RBL', 'bundes', 'home', 10000, { p: 'thin', c1: '#F6F5F2', c2: '#C23A43', c3: '#B0202B', n: '#B0202B' }, Object.assign(ph('rbl-h'), { tags: ['new'] }));
  J('rbl-3', T('RB Leipzig'), 'RBL', 'bundes', 'third', 10000, { p: 'shards', c1: '#1B2F78', c2: '#3E9BE0', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('rbl-3'), { tags: ['new'] }));
  // retro shirts sent on 24 Dec 2026, 15 000 each (chat, 24 Dec 19:06)
  J('bay-99', T('Bayern Munich'), 'BAY', 'bundes', 'retro', 15000, { p: 'solid', c1: '#AEB6BB', c3: '#6E1020', n: '#14182F' }, Object.assign(ph('bay-99'), { season: '98/99', gal: ['img/products/more/bay-99-1.webp', 'img/products/more/bay-99-2.webp', 'img/products/more/bay-99-3.webp', 'img/products/more/bay-99-4.webp'], tags: ['new'], player: ['EFFENBERG', 11] }));

  // ——— Ligue 1
  J('psg-h', T('Paris Saint-Germain'), 'PSG', 'l1', 'home', 10000, { p: 'band', c1: '#1B45B4', c2: '#E0202E', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('psg-h'), { gal: ['img/products/more/psg-h-1.webp', 'img/products/more/psg-h-2.webp', 'img/products/more/psg-h-3.webp'], tags: ['new'], player: ['O.DEMBÉLÉ', 10] }));
  J('psg-a', T('Paris Saint-Germain'), 'PSG', 'l1', 'away', 10000, { p: 'band', c1: '#F7F7F7', c2: '#DA291C', c3: '#0F1E44', n: '#0F1E44' }, Object.assign(ph('psg-a'), { print: 'psg-cup', gal: ['img/products/more/psg-a-1.webp', 'img/products/more/psg-a-2.webp', 'img/products/more/psg-a-3.webp', 'img/products/more/psg-a-4.webp'], tags: ['best', 'featured'], player: ['O.DEMBÉLÉ', 10] }));
  J('psg-3', T('Paris Saint-Germain'), 'PSG', 'l1', 'third', 10000, { p: 'band', c1: '#1E2119', c2: '#4C5B2C', c3: '#FFFFFF' }, Object.assign(ph('psg-3'), { gal: ['img/products/more/psg-3-1.webp', 'img/products/more/psg-3-2.webp'], player: ['DEMBÉLÉ', 10] }));
  J('om-h', T('Olympique de Marseille'), 'OM', 'l1', 'home', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#2FAEE0', n: '#1A4FC4' }, Object.assign(ph('om-h'), { gal: ['img/products/more/om-h-1.webp', 'img/products/more/om-h-2.webp'], player: ['GOUIRI', 9] }));
  J('om-a', T('Olympique de Marseille'), 'OM', 'l1', 'away', 10000, { p: 'solid', c1: '#1B1A33', c3: '#8CC3E6' }, Object.assign(ph('om-a'), { gal: ['img/products/more/om-a-1.webp', 'img/products/more/om-a-2.webp'] }));
  J('om-3', T('Olympique de Marseille'), 'OM', 'l1', 'third', 10000, { p: 'solid', c1: '#8FA6F0', c3: '#1A1E3C', n: '#1A1E3C' }, Object.assign(ph('om-3'), { gal: ['img/products/more/om-3-1.webp', 'img/products/more/om-3-2.webp'], tags: ['new'] }));
  J('rcl-h', T('RC Lens'), 'RCL', 'l1', 'home', 10000, { p: 'solid', c1: '#FFD400', c3: '#D4202A', n: '#D4202A' }, ph('rcl-h'));
  J('rcl-a', T('RC Lens'), 'RCL', 'l1', 'away', 10000, { p: 'shards', c1: '#2C3138', c2: '#3B424B', c3: '#F2C14E' }, ph('rcl-a'));
  J('ol-h', T('Olympique Lyonnais'), 'OL', 'l1', 'home', 10000, { p: 'band', c1: '#F5F5F5', c2: '#D3212E', c3: '#1F3FA0', n: '#1F3FA0' }, Object.assign(ph('ol-h'), { gal: ['img/products/more/ol-h-1.webp', 'img/products/more/ol-h-2.webp', 'img/products/more/ol-h-3.webp'], tags: ['new'] }));
  J('ol-a', T('Olympique Lyonnais'), 'OL', 'l1', 'away', 10000, { p: 'solid', c1: '#D3212E', c3: '#FFFFFF' }, ph('ol-a'));
  J('ol-3', T('Olympique Lyonnais'), 'OL', 'l1', 'third', 10000, { p: 'solid', c1: '#17171A', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('ol-3'), { tags: ['new'] }));
  J('pfc-h', T('Paris FC'), 'PFC', 'l1', 'home', 10000, { p: 'solid', c1: '#22386B', c3: '#8FD3E8', n: '#FFFFFF' }, Object.assign(ph('pfc-h'), { gal: ['img/products/more/pfc-h-1.webp', 'img/products/more/pfc-h-2.webp', 'img/products/more/pfc-h-3.webp'], tags: [] }));
  J('pfc-a', T('Paris FC'), 'PFC', 'l1', 'away', 10000, { p: 'solid', c1: '#B4E0EC', c3: '#1E2A5A', n: '#1E2A5A' }, Object.assign(ph('pfc-a'), { gal: ['img/products/more/pfc-a-1.webp'], tags: [] }));
  J('los-h', T('LOSC Lille'), 'LOS', 'l1', 'home', 10000, { p: 'chest', c1: '#D71F33', c2: '#25294F', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('los-h'), { gal: ['img/products/more/los-h-1.webp', 'img/products/more/los-h-2.webp'], tags: ['new'] }));
  J('los-a', T('LOSC Lille'), 'LOS', 'l1', 'away', 10000, { p: 'solid', c1: '#EDEDE9', c3: '#1F3F9A', n: '#A3202F' }, Object.assign(ph('los-a'), { gal: ['img/products/more/los-a-1.webp'], tags: ['new'] }));

  // ——— Rest of the world
  J('riv-h', T('River Plate'), 'RIV', 'world', 'home', 10000, { p: 'sash', c1: '#F7F7F7', c2: '#E1231C', c3: '#111111', n: '#111111' }, Object.assign(ph('riv-h'), { gal: ['img/products/more/riv-h-1.webp'], tags: ['new'], player: ['MORENO', 6] }));
  J('mia-h', T('Inter Miami'), 'MIA', 'world', 'home', 10000, { p: 'stripes', c1: '#F67FA0', c2: '#FBA9BF', c3: '#111111', n: '#111111' }, Object.assign(ph('mia-h'), { gal: ['img/products/more/mia-h-1.webp', 'img/products/more/mia-h-2.webp', 'img/products/more/mia-h-3.webp'], tags: ['new'], player: ['MESSI', 10] }));
  J('mia-b', T('Inter Miami'), 'MIA', 'world', 'away', 10000, { p: 'solid', c1: '#1A191D', c3: '#F6A6C1', n: '#F6CBD8' }, Object.assign(ph('mia-b'), { gal: ['img/products/more/mia-b-1.webp', 'img/products/more/mia-b-2.webp', 'img/products/more/mia-b-3.webp'], tags: ['new'], player: ['MESSI', 10] }));
  J('mia-a', T('Inter Miami'), 'MIA', 'world', 'third', 10000, { p: 'solid', c1: '#F4F3F8', c3: '#F17BB5', n: '#8FD9DB' }, Object.assign(ph('mia-a'), { gal: ['img/products/more/mia-a-1.webp', 'img/products/more/mia-a-2.webp', 'img/products/more/mia-a-3.webp'], tags: ['new'], player: ['MESSI', 10] }));
  J('gal-h', T('Galatasaray'), 'GAL', 'world', 'home', 10000, { p: 'solid', c1: '#C5101C', c2: '#F9A825', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('gal-h'), { gal: ['img/products/more/gal-h-1.webp', 'img/products/more/gal-h-2.webp', 'img/products/more/gal-h-3.webp', 'img/products/more/gal-h-4.webp'], tags: ['new'], player: ['OSIMHEN', 45] }));
  J('gal-a', T('Galatasaray'), 'GAL', 'world', 'away', 10000, { p: 'solid', c1: '#F7F7F7', c3: '#B0152A', n: '#B0152A' }, Object.assign(ph('gal-a'), { tags: ['new'], player: ['OSIMHEN', 45] }));
  J('aja-h', T('Ajax'), 'AJA', 'world', 'home', 10000, { p: 'band', c1: '#FFFFFF', c2: '#D2122E', c3: '#D2122E', n: '#FFFFFF' }, Object.assign(ph('aja-h'), { gal: ['img/products/more/aja-h-1.webp', 'img/products/more/aja-h-2.webp'], tags: ['new'] }));
  J('aja-a', T('Ajax'), 'AJA', 'world', 'away', 10000, { p: 'solid', c1: '#232124', c3: '#F5A94A', n: '#F5A94A' }, Object.assign(ph('aja-a'), { gal: ['img/products/more/aja-a-1.webp', 'img/products/more/aja-a-2.webp'], tags: ['new'] }));
  J('aja-3', T('Ajax'), 'AJA', 'world', 'third', 10000, { p: 'solid', c1: '#A9C3F0', c3: '#1A2450', n: '#1A2450' }, Object.assign(ph('aja-3'), { gal: ['img/products/more/aja-3-1.webp', 'img/products/more/aja-3-2.webp'], tags: ['new'] }));
  J('ben-h', T('Benfica'), 'SLB', 'world', 'home', 10000, { p: 'solid', c1: '#E3242B', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('ben-h'), { gal: ['img/products/more/ben-h-1.webp', 'img/products/more/ben-h-2.webp', 'img/products/more/ben-h-3.webp'], tags: ['new'] }));
  J('ben-a', T('Benfica'), 'SLB', 'world', 'away', 10000, { p: 'solid', c1: '#F4F2F3', c3: '#E0161E', n: '#E0161E' }, Object.assign(ph('ben-a'), { tags: ['new'] }));
  J('por-a', T('FC Porto'), 'FCP', 'world', 'away', 10000, { p: 'solid', c1: '#45203F', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('por-a'), { gal: ['img/products/more/por-a-1.webp', 'img/products/more/por-a-2.webp'], tags: ['new'] }));
  J('nas-h', T('Al-Nassr'), 'NAS', 'world', 'home', 10000, { p: 'solid', c1: '#F4EA5B', c3: '#241F45', n: '#241F45' }, Object.assign(ph('nas-h'), { gal: ['img/products/more/nas-h-1.webp', 'img/products/more/nas-h-2.webp'], tags: ['new'], player: ['RONALDO', 7] }));
  J('nas-3', T('Al-Nassr'), 'NAS', 'world', 'third', 10000, { p: 'solid', c1: '#F7F6F1', c3: '#B99A4E', n: '#5C4513' }, Object.assign(ph('nas-3'), { gal: ['img/products/more/nas-3-1.webp', 'img/products/more/nas-3-2.webp', 'img/products/more/nas-3-3.webp'], tags: ['new'], player: ['RONALDO', 7] }));

  // ——— National teams
  J('cmr-wc-h', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'home', 10000, { p: 'solid', c1: '#0B5A3C', c3: '#FCD116', n: '#FCD116' },
    Object.assign(ph('cmr-wc-h'), { scene: true, name: T('Cameroun Domicile Coupe du Monde 2026', 'Cameroon Home World Cup 2026'), tags: ['new', 'featured'], player: ['MBEUMO', 20] }));
  J('cmr-wc-a', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'away', 10000, { p: 'solid', c1: '#F4F4F6', c3: '#0B7A3E', n: '#0B6B3A' },
    Object.assign(ph('cmr-wc-a'), { scene: true, name: T('Cameroun Extérieur Coupe du Monde 2026', 'Cameroon Away World Cup 2026'), tags: ['new'], player: ['MBEUMO', 20] }));
  J('cmr-g', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'home', 10000, { p: 'solid', c1: '#3F9A4B', c3: '#FCD116', n: '#FCD116' }, Object.assign(ph('cmr-g'), { name: T('Cameroun Vert 26/27', 'Cameroon Green 26/27'), tags: ['best', 'featured'], player: ['MBEUMO', 20] }));
  J('cmr-w', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'away', 10000, { p: 'solid', c1: '#F4F4F2', c3: '#1F7A33', n: '#1F7A33' }, Object.assign(ph('cmr-w'), { name: T('Cameroun Blanc 26/27', 'Cameroon White 26/27'), tags: ['new'], player: ['MBEUMO', 20] }));
  J('cmr-r', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'third', 10000, { p: 'solid', c1: '#E02A33', c3: '#FCD116', n: '#FCD116' }, Object.assign(ph('cmr-r'), { name: T('Cameroun Rouge 26/27', 'Cameroon Red 26/27'), tags: ['new'], player: ['MBEUMO', 20] }));
  J('cmr-wc-3', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'third', 10000, { p: 'solid', c1: '#20262F', c3: '#FCD116', n: '#FCD116' }, Object.assign(ph('cmr-wc-3'), { name: T('Cameroun Noir Coupe du Monde 2026', 'Cameroon Black World Cup 2026'), tags: ['new'], player: ['MBEUMO', 20] }));
  // national teams 2026, photos sent on 24 Dec 2026
  J('bra-h', T('Brésil', 'Brazil'), 'BRA', 'nat', 'home', 10000, { p: 'solid', c1: '#F6E24A', c3: '#0C5C43', n: '#0C5C43' }, Object.assign(ph('bra-h'), { season: '2026', gal: ['img/products/more/bra-h-1.webp', 'img/products/more/bra-h-2.webp', 'img/products/more/bra-h-3.webp', 'img/products/more/bra-h-4.webp'], tags: ['new'], player: ['NEYMAR JR', 10] }));
  J('bra-a', T('Brésil', 'Brazil'), 'BRA', 'nat', 'away', 10000, { p: 'solid', c1: '#0E1B33', c3: '#1F3FA8', n: '#FFFFFF' }, Object.assign(ph('bra-a'), { season: '2026', gal: ['img/products/more/bra-a-1.webp', 'img/products/more/bra-a-2.webp'], tags: ['new'], player: ['NEYMAR JR', 10] }));
  J('arg-h', T('Argentine', 'Argentina'), 'ARG', 'nat', 'home', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#74B8E4', n: '#15203B' }, Object.assign(ph('arg-h'), { season: '2026', gal: ['img/products/more/arg-h-1.webp', 'img/products/more/arg-h-2.webp', 'img/products/more/arg-h-3.webp'], tags: ['new'], player: ['MESSI', 10] }));
  J('arg-a', T('Argentine', 'Argentina'), 'ARG', 'nat', 'away', 10000, { p: 'solid', c1: '#14151C', c3: '#3E7BE0', n: '#FFFFFF' }, Object.assign(ph('arg-a'), { season: '2026', gal: ['img/products/more/arg-a-1.webp', 'img/products/more/arg-a-2.webp', 'img/products/more/arg-a-3.webp'], tags: ['new'], player: ['MESSI', 10] }));
  J('fra-h', T('France'), 'FRA', 'nat', 'home', 10000, { p: 'solid', c1: '#1B2F6B', c3: '#FFFFFF', n: '#EBA284' }, Object.assign(ph('fra-h'), { season: '2026', gal: ['img/products/more/fra-h-1.webp', 'img/products/more/fra-h-2.webp', 'img/products/more/fra-h-3.webp', 'img/products/more/fra-h-4.webp'], tags: ['new'], player: ['MBAPPÉ', 10] }));
  J('fra-a', T('France'), 'FRA', 'nat', 'away', 10000, { p: 'solid', c1: '#CFEADF', c3: '#E08A3C', n: '#A8662F' }, Object.assign(ph('fra-a'), { season: '2026', gal: ['img/products/more/fra-a-1.webp', 'img/products/more/fra-a-2.webp', 'img/products/more/fra-a-3.webp', 'img/products/more/fra-a-4.webp'], tags: ['new'], player: ['MBAPPÉ', 10] }));
  J('prt-h', T('Portugal'), 'POR', 'nat', 'home', 10000, { p: 'solid', c1: '#A8313A', c3: '#1E7A5A', n: '#FFFFFF' }, Object.assign(ph('prt-h'), { season: '2026', gal: ['img/products/more/prt-h-1.webp', 'img/products/more/prt-h-2.webp', 'img/products/more/prt-h-3.webp', 'img/products/more/prt-h-4.webp'], tags: ['new'], player: ['RONALDO', 7] }));
  J('prt-a', T('Portugal'), 'POR', 'nat', 'away', 10000, { p: 'solid', c1: '#DDF3EC', c3: '#4DBBA8', n: '#7A1B2E' }, Object.assign(ph('prt-a'), { season: '2026', gal: ['img/products/more/prt-a-1.webp', 'img/products/more/prt-a-2.webp'], tags: ['new'], player: ['RONALDO', 7] }));
  J('esp-h', T('Espagne', 'Spain'), 'ESP', 'nat', 'home', 10000, { p: 'solid', c1: '#D8232A', c3: '#1F2A6B', n: '#F9B233' }, Object.assign(ph('esp-h'), { season: '2026', gal: ['img/products/more/esp-h-1.webp', 'img/products/more/esp-h-2.webp'], tags: ['new'], player: ['LAMINE YAMAL', 19] }));
  J('esp-a', T('Espagne', 'Spain'), 'ESP', 'nat', 'away', 10000, { p: 'solid', c1: '#F3F1E8', c3: '#7A1230', n: '#7A1230' }, Object.assign(ph('esp-a'), { season: '2026', gal: ['img/products/more/esp-a-1.webp', 'img/products/more/esp-a-2.webp'], tags: ['new'], player: ['LAMINE YAMAL', 19] }));
  J('eng-h', T('Angleterre', 'England'), 'ENG', 'nat', 'home', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#101B3F', n: '#D8152B' }, Object.assign(ph('eng-h'), { season: '2026', gal: ['img/products/more/eng-h-1.webp', 'img/products/more/eng-h-2.webp', 'img/products/more/eng-h-3.webp', 'img/products/more/eng-h-4.webp'], tags: ['new'], player: ['KANE', 9] }));
  J('eng-a', T('Angleterre', 'England'), 'ENG', 'nat', 'away', 10000, { p: 'solid', c1: '#D5061E', c3: '#101B3F', n: '#FFFFFF' }, Object.assign(ph('eng-a'), { season: '2026', gal: ['img/products/more/eng-a-1.webp', 'img/products/more/eng-a-2.webp', 'img/products/more/eng-a-3.webp', 'img/products/more/eng-a-4.webp'], tags: ['new'], player: ['KANE', 9] }));
  J('bel-h', T('Belgique', 'Belgium'), 'BEL', 'nat', 'home', 10000, { p: 'solid', c1: '#C40F1C', c3: '#F6A81C', n: '#F6A81C' }, Object.assign(ph('bel-h'), { season: '2026', gal: ['img/products/more/bel-h-1.webp', 'img/products/more/bel-h-2.webp', 'img/products/more/bel-h-3.webp'], tags: ['new'], player: ['DE BRUYNE', 7] }));
  J('bel-a', T('Belgique', 'Belgium'), 'BEL', 'nat', 'away', 10000, { p: 'solid', c1: '#F3B9CB', c3: '#17171A', n: '#17171A' }, Object.assign(ph('bel-a'), { season: '2026', gal: ['img/products/more/bel-a-1.webp', 'img/products/more/bel-a-2.webp', 'img/products/more/bel-a-3.webp'], tags: ['new'], player: ['DE BRUYNE', 7] }));
  J('ger-h', T('Allemagne', 'Germany'), 'GER', 'nat', 'home', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#17171A', n: '#17171A' }, Object.assign(ph('ger-h'), { season: '2026', gal: ['img/products/more/ger-h-1.webp', 'img/products/more/ger-h-2.webp', 'img/products/more/ger-h-3.webp'], tags: ['new'], player: ['HAVERTZ', 7] }));
  J('ger-a', T('Allemagne', 'Germany'), 'GER', 'nat', 'away', 10000, { p: 'solid', c1: '#16233F', c3: '#7FE0DC', n: '#FFFFFF' }, Object.assign(ph('ger-a'), { season: '2026', gal: ['img/products/more/ger-a-1.webp', 'img/products/more/ger-a-2.webp', 'img/products/more/ger-a-3.webp', 'img/products/more/ger-a-4.webp'], tags: ['new'], player: ['WIRTZ', 17] }));
  J('cod-h', T('RD Congo', 'DR Congo'), 'RDC', 'nat', 'home', 10000, { p: 'solid', c1: '#2B82D0', c3: '#C8202B', n: '#FFFFFF' }, Object.assign(ph('cod-h'), { season: '2026', tags: ['new'], player: ['MBEMBA', 22] }));
  J('cod-a', T('RD Congo', 'DR Congo'), 'RDC', 'nat', 'away', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#1B5FBE', n: '#1B5FBE' }, Object.assign(ph('cod-a'), { season: '2026', gal: ['img/products/more/cod-a-1.webp'], tags: ['new'], player: ['MBEMBA', 22] }));
  J('ned-h', T('Pays-Bas', 'Netherlands'), 'NED', 'nat', 'home', 10000, { p: 'solid', c1: '#F9532F', c3: '#17120F', n: '#17120F' }, Object.assign(ph('ned-h'), { season: '2026', gal: ['img/products/more/ned-h-1.webp', 'img/products/more/ned-h-2.webp'], tags: ['new'], player: ['XAVI', 7] }));
  J('ned-a', T('Pays-Bas', 'Netherlands'), 'NED', 'nat', 'away', 10000, { p: 'solid', c1: '#FFFFFF', c3: '#EE4B23', n: '#EE4B23' }, Object.assign(ph('ned-a'), { season: '2026', gal: ['img/products/more/ned-a-1.webp', 'img/products/more/ned-a-2.webp', 'img/products/more/ned-a-3.webp'], tags: ['new'], player: ['XAVI', 7] }));
  J('kor-a', T('Corée du Sud', 'South Korea'), 'KOR', 'nat', 'away', 10000, { p: 'solid', c1: '#B9A0E6', c3: '#1B2A57', n: '#CFE59A' }, Object.assign(ph('kor-a'), { season: '2026', gal: ['img/products/more/kor-a-1.webp', 'img/products/more/kor-a-2.webp', 'img/products/more/kor-a-3.webp'], tags: ['new'], player: ['HEUNGMIN', 7] }));
  J('nga-h', T('Nigeria'), 'NGA', 'nat', 'home', 10000, { p: 'solid', c1: '#2FA84C', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('nga-h'), { season: '2026', gal: ['img/products/more/nga-h-1.webp', 'img/products/more/nga-h-2.webp', 'img/products/more/nga-h-3.webp', 'img/products/more/nga-h-4.webp'], tags: ['new'], player: ['OSIMHEN', 9] }));
  J('sen-h', T('Sénégal', 'Senegal'), 'SEN', 'nat', 'home', 10000, { p: 'solid', c1: '#F4F1F2', c3: '#0E7055', n: '#0E7055' }, Object.assign(ph('sen-h'), { season: '2026', gal: ['img/products/more/sen-h-1.webp', 'img/products/more/sen-h-2.webp'], tags: ['new'], player: ['MANÉ', 10] }));
  J('sen-a', T('Sénégal', 'Senegal'), 'SEN', 'nat', 'away', 10000, { p: 'solid', c1: '#17694F', c3: '#F6E63C', n: '#F6E63C' }, Object.assign(ph('sen-a'), { season: '2026', gal: ['img/products/more/sen-a-1.webp'], tags: ['new'], player: ['MANÉ', 10] }));
  // Cameroon 1990 and the white 2002 (photos of 24 Dec 20:42, prices of the same kinds of shirt)
  J('cmr-90', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'retro', 15000, { p: 'solid', c1: '#2A8A26', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('cmr-90'), { name: T('Cameroun Rétro Coupe du Monde 90', 'Cameroon Retro World Cup 90'), season: '1990', gal: ['img/products/more/cmr-90-1.webp', 'img/products/more/cmr-90-2.webp', 'img/products/more/cmr-90-3.webp', 'img/products/more/cmr-90-4.webp'], tags: ['new'], player: ['MILLA', 9] }));
  J('cmr-02-w', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'retro', 12500, { p: 'solid', c1: '#F4F2F0', c3: '#1F7A4B', n: '#D3123A' }, Object.assign(ph('cmr-02-w'), { name: T('Cameroun Rétro 2002 blanc sans manches', 'Cameroon Retro 2002 white sleeveless'), season: '2002', gal: ['img/products/more/cmr-02-w-1.webp', 'img/products/more/cmr-02-w-2.webp', 'img/products/more/cmr-02-w-3.webp', 'img/products/more/cmr-02-w-4.webp'], tags: ['new'], player: ["ETO'O", 9] }));
  // retro Cameroon: 1998 at the retro price, the sleeveless 2002 at its own (chat, 24 Dec 19:49)
  J('cmr-98', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'retro', 15000, { p: 'solid', c1: '#0F7158', c3: '#F2C21B', n: '#F5D11E' }, Object.assign(ph('cmr-98'), { name: T('Cameroun Rétro Coupe du Monde 98', 'Cameroon Retro World Cup 98'), season: '1998', tags: ['new'], player: ['MBOMA', 10] }));
  J('cmr-02', T('Cameroun', 'Cameroon'), 'CMR', 'nat', 'retro', 12500, { p: 'solid', c1: '#2F9A62', c3: '#F7DC2E', n: '#F7DC2E' }, Object.assign(ph('cmr-02'), { name: T('Cameroun Rétro 2002 sans manches', 'Cameroon Retro 2002 sleeveless'), season: '2002', gal: ['img/products/more/cmr-02-1.webp', 'img/products/more/cmr-02-2.webp', 'img/products/more/cmr-02-3.webp'], tags: ['new'], player: ["ETO'O", 9] }));
  // retro shirts sent on 24 Dec 2026, 15 000 each (chat, 24 Dec 19:06)
  J('fra-98', T('France'), 'FRA', 'nat', 'retro', 15000, { p: 'solid', c1: '#1B3FA8', c3: '#FFFFFF', n: '#FFFFFF' }, Object.assign(ph('fra-98'), { name: T('France Rétro Coupe du Monde 98', 'France Retro World Cup 98'), season: '1998', gal: ['img/products/more/fra-98-1.webp', 'img/products/more/fra-98-2.webp', 'img/products/more/fra-98-3.webp', 'img/products/more/fra-98-4.webp'], tags: ['new'], player: ['ZIDANE', 10] }));

  // ——— Boots (from Instagram: personalised pro boots — name, number or initials)
  const B = (id, name, price, art, extra = {}) => P.push(Object.assign({ id, type: 'boots', name, price, art, sizes: 'boots', cat: 'boots' }, extra));
  // Names read from the markings on each pair; sizes from the labels on Fit Wear's photos.
  // 30 000 FCFA = pro boots pack (performance socks + shin guards included).
  const PK = T('Pack à 30 000 : chaussettes de performance et protège-tibia inclus.', '30 000 pack: performance socks and shin guards included.');
  B('sf11-kobe', T("Nike Mercurial Superfly 11 Elite « Kobe »", "Nike Mercurial Superfly 11 Elite “Kobe”"), 30000, { c1: '#E0148C' }, { tags: ['best', 'featured'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/sf11-kobe.webp', imgBack: 'img/products/shoes/sf11-kobe-back.webp', note: T("Violet, rose et volt, logo Kobe. Tige Flyweave Ultra, Air Zoom apparent." + ' ' + PK.fr, "Purple, pink and volt with the Kobe logo. Flyweave Ultra upper, visible Air Zoom." + ' ' + PK.en) });
  B('puma-grass', T("Puma Ultra 6 Carbon V1.26 « Grass »", "Puma Ultra 6 Carbon V1.26 “Grass”"), 30000, { c1: '#3DB54A' }, { tags: ['new', 'featured'], brand: 'Puma', surface: 'FG', img: 'img/products/shoes/puma-grass.webp', imgBack: 'img/products/shoes/puma-grass-back.webp', note: T("Hommage aux 20 ans de la V1.06 portée par Samuel Eto'o. Imprimé gazon, semelle noire." + ' ' + PK.fr, "20th-anniversary tribute to the V1.06 worn by Samuel Eto'o. Grass print, black sole." + ' ' + PK.en) });
  B('predator-pink', T("adidas Predator Elite sans lacets — Rose & Noir", "adidas Predator Elite Laceless — Pink & Black"), 30000, { c1: '#FF2D63' }, { tags: ['best', 'featured'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-pink.webp', imgBack: 'img/products/shoes/predator-pink-back.webp', note: T("Zone de frappe Nanostrike, semelle irisée avec Powerspine doré." + ' ' + PK.fr, "Nanostrike strike zone, iridescent sole with gold Powerspine." + ' ' + PK.en) });
  B('sf11-kerr', T("Nike Mercurial Superfly 11 Elite « Sam Kerr »", "Nike Mercurial Superfly 11 Elite “Sam Kerr”"), 30000, { c1: '#5FE0B0' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/sf11-kerr.webp', imgBack: 'img/products/shoes/sf11-kerr-back.webp', note: T("Édition signature Sam Kerr : vert menthe irisé, swoosh noir." + ' ' + PK.fr, "Sam Kerr signature edition: iridescent mint, black swoosh." + ' ' + PK.en) });
  B('sf11-pink', T("Nike Mercurial Superfly 11 Elite — Rose & Blanc", "Nike Mercurial Superfly 11 Elite — Pink & White"), 30000, { c1: '#FF3C86' }, { brand: 'Nike', surface: 'FG', img: 'img/products/shoes/sf11-pink.webp', imgBack: 'img/products/shoes/sf11-pink-back.webp', note: T("Tige Flyweave Ultra, Air Zoom volt apparent." + ' ' + PK.fr, "Flyweave Ultra upper, visible volt Air Zoom." + ' ' + PK.en) });
  B('sf11-scorpion', T("Nike Mercurial Superfly 11 Elite « Scorpion »", "Nike Mercurial Superfly 11 Elite “Scorpion”"), 30000, { c1: '#FF3A4A' }, { brand: 'Nike', surface: 'FG', img: 'img/products/shoes/sf11-scorpion.webp', imgBack: 'img/products/shoes/sf11-scorpion-back.webp', note: T("Rouge et noir, swoosh argent, scorpion brodé sur la languette." + ' ' + PK.fr, "Red and black, silver swoosh, scorpion on the tongue." + ' ' + PK.en) });
  B('vapor17-red', T("Nike Mercurial Vapor 17 Elite — Rouge & Or", "Nike Mercurial Vapor 17 Elite — Red & Gold"), 30000, { c1: '#FF1F38' }, { tags: ['best'], brand: 'Nike', surface: 'FG', flat: true, img: 'img/products/shoes/vapor17-red-side.webp', imgBack: 'img/products/shoes/vapor17-red-back.webp', gal: ['img/products/shoes/vapor17-red.webp'], note: T("Tige Atomknit ultra légère, swoosh doré." + ' ' + PK.fr, "Ultra-light Atomknit upper, gold swoosh." + ' ' + PK.en) });
  B('vapor16-red', T("Nike Mercurial Vapor 16 Elite — Rouge & Blanc", "Nike Mercurial Vapor 16 Elite — Red & White"), 30000, { c1: '#F0141E' }, { brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor16-red.webp', imgBack: 'img/products/shoes/vapor16-red-back.webp', note: T("Semelle chromée dorée, Air Zoom volt." + ' ' + PK.fr, "Gold-chrome sole, volt Air Zoom." + ' ' + PK.en) });
  B('f50h-white', T("adidas F50 Hyperfast sans lacets — Blanc & Violet", "adidas F50 Hyperfast Laceless — White & Purple"), 30000, { c1: '#7A4BD0' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/f50h-white.webp', imgBack: 'img/products/shoes/f50h-white-back.webp', note: T("Tige Sprintweb, talon rose, semelle irisée." + ' ' + PK.fr, "Sprintweb upper, pink heel, iridescent sole." + ' ' + PK.en) });
  B('f50h-white2', T("adidas F50 Hyperfast sans lacets — Blanc & Corail", "adidas F50 Hyperfast Laceless — White & Coral"), 30000, { c1: '#FF6A50' }, { brand: 'adidas', surface: 'FG', img: 'img/products/shoes/f50h-white2.webp', note: T("Tige Sprintweb, bandes bleues, semelle orange chromée." + ' ' + PK.fr, "Sprintweb upper, blue stripes, orange chrome sole." + ' ' + PK.en) });
  B('f50h-black', T("adidas F50 Hyperfast sans lacets — Noir & Bleu", "adidas F50 Hyperfast Laceless — Black & Blue"), 30000, { c1: '#2B78D0' }, { tags: ['featured'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/f50h-black.webp', note: T("Tige Sprintweb noire, détails bleus." + ' ' + PK.fr, "Black Sprintweb upper, blue details." + ' ' + PK.en) });
  B('f50h-pink', T("adidas F50 Hyperfast sans lacets — Rose & Or", "adidas F50 Hyperfast Laceless — Pink & Gold"), 30000, { c1: '#FF6076' }, { brand: 'adidas', surface: 'FG', img: 'img/products/shoes/f50h-pink.webp', note: T("Tige Sprintweb, bandes noires, semelle dorée." + ' ' + PK.fr, "Sprintweb upper, black stripes, gold sole." + ' ' + PK.en) });
  B('f50-red', T("adidas F50 Elite — Rouge Solaire & Noir", "adidas F50 Elite — Solar Red & Black"), 30000, { c1: '#FF3324' }, { brand: 'adidas', surface: 'FG', img: 'img/products/shoes/f50-red.webp', imgBack: 'img/products/shoes/f50-red-back.webp', note: T("Légère, à lacets, bout noir texturé." + ' ' + PK.fr, "Lightweight, laced, textured black toe." + ' ' + PK.en) });
  B('puma-showtime', T("Puma Ultra « Showtime » — paire dépareillée", "Puma Ultra “Showtime” — mismatched pair"), 30000, { c1: '#F246B0' }, { brand: 'Puma', surface: 'FG', img: 'img/products/shoes/puma-showtime.webp', note: T("Un pied rose et bleu, un pied rose et jaune." + ' ' + PK.fr, "One foot pink and blue, one pink and yellow." + ' ' + PK.en) });
  B('vapor17-tf', T("Nike Mercurial Vapor 17 TF — Rose & Blanc", "Nike Mercurial Vapor 17 TF — Pink & White"), 30000, { c1: '#FF2FA0' }, { tags: ['new'], brand: 'Nike', surface: 'TF', img: 'img/products/shoes/vapor17-tf.webp', imgBack: 'img/products/shoes/vapor17-tf-back.webp', note: T("Pour synthétique et five. Tige Atomknit." + ' ' + PK.fr, "For turf and five-a-side. Atomknit upper." + ' ' + PK.en) });
  B('predator-tf', T("adidas Predator sans lacets TF — Rose & Noir", "adidas Predator Laceless TF — Pink & Black"), 30000, { c1: '#FF5A72' }, { brand: 'adidas', surface: 'TF', img: 'img/products/shoes/predator-tf.webp', imgBack: 'img/products/shoes/predator-tf-back.webp', note: T("Pour synthétique et five. Zone Nanostrike, semelle blanche." + ' ' + PK.fr, "For turf and five-a-side. Nanostrike zone, white sole." + ' ' + PK.en) });

  // boots sent on 24 Dec 2026, 30 000 each (owner)
  B('vapor17-kobe', T("Nike Mercurial Vapor 17 Elite « Kobe »", "Nike Mercurial Vapor 17 Elite “Kobe”"), 30000, { c1: '#E4169B' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-kobe.webp', imgBack: 'img/products/shoes/vapor17-kobe-back.webp', note: T("Tige Atomknit ultra légère. Violet, rose et volt, logo Kobe.", "Ultra-light Atomknit upper. Purple, pink and volt, Kobe logo.") });
  B('vapor17-scorpion', T("Nike Mercurial Vapor 17 Elite « Scorpion »", "Nike Mercurial Vapor 17 Elite “Scorpion”"), 30000, { c1: '#F0304A' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-scorpion.webp', imgBack: 'img/products/shoes/vapor17-scorpion-back.webp', gal: ['img/products/shoes/vapor17-scorpion-side.webp'], note: T("Tige Atomknit ultra légère. Rouge et noir tigré, swoosh argent.", "Ultra-light Atomknit upper. Tiger red and black, silver swoosh.") });
  B('vapor17-ice', T("Nike Mercurial Vapor 17 Elite — Bleu Glacier & Orange", "Nike Mercurial Vapor 17 Elite — Ice Blue & Orange"), 30000, { c1: '#9CC7EA' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-ice.webp', note: T("Tige Atomknit ultra légère. Bleu clair, swoosh orange.", "Ultra-light Atomknit upper. Light blue, orange swoosh.") });
  B('vapor17-volt', T("Nike Mercurial Vapor 17 Elite — Volt & Blanc", "Nike Mercurial Vapor 17 Elite — Volt & White"), 30000, { c1: '#D9F01A' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-volt.webp', note: T("Tige Atomknit ultra légère. Jaune fluo et blanc, swoosh noir.", "Ultra-light Atomknit upper. Neon yellow and white, black swoosh.") });
  B('vapor17-peach', T("Nike Mercurial Vapor 17 Elite — Pêche & Bleu", "Nike Mercurial Vapor 17 Elite — Peach & Blue"), 30000, { c1: '#FFC2A0' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-peach.webp', note: T("Tige Atomknit ultra légère. Pêche et blanc, swoosh bleu.", "Ultra-light Atomknit upper. Peach and white, blue swoosh.") });
  B('vapor17-orange', T("Nike Mercurial Vapor 17 Elite — Orange & Noir", "Nike Mercurial Vapor 17 Elite — Orange & Black"), 30000, { c1: '#FF7A3C' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-orange.webp', imgBack: 'img/products/shoes/vapor17-orange-back.webp', note: T("Tige Atomknit ultra légère. Orange et doré, swoosh noir, semelle irisée.", "Ultra-light Atomknit upper. Orange and gold, black swoosh, iridescent sole.") });
  B('vapor17-black', T("Nike Mercurial Vapor 17 Elite — Noir & Vert", "Nike Mercurial Vapor 17 Elite — Black & Green"), 30000, { c1: '#6BE06A' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/vapor17-black.webp', imgBack: 'img/products/shoes/vapor17-black-back.webp', note: T("Tige Atomknit ultra légère. Noire, swoosh vert fluo.", "Ultra-light Atomknit upper. Black, neon green swoosh.") });
  B('vapor16-peach', T("Nike Mercurial Vapor 16 Elite — Pêche & Marine", "Nike Mercurial Vapor 16 Elite — Peach & Navy"), 30000, { c1: '#F6B79A' }, { tags: ['new'], brand: 'Nike', surface: 'FG', flat: true, img: 'img/products/shoes/vapor16-peach.webp', imgBack: 'img/products/shoes/vapor16-peach-back.webp', note: T("Semelle orange, Air Zoom bleu.", "Orange sole, blue Air Zoom.") });
  B('sf11-km', T("Nike Mercurial Superfly 11 Elite « Kylian Mbappé »", "Nike Mercurial Superfly 11 Elite “Kylian Mbappé”"), 30000, { c1: '#5FD9C0' }, { tags: ['new'], brand: 'Nike', surface: 'FG', img: 'img/products/shoes/sf11-km.webp', imgBack: 'img/products/shoes/sf11-km-back.webp', note: T("Édition signature : gris métallisé, swoosh turquoise, Air Zoom vert.", "Signature edition: metallic grey, turquoise swoosh, green Air Zoom.") });
  B('predator-flame', T("adidas Predator à languette — Noir & Flammes", "adidas Predator Fold-over — Black & Flames"), 30000, { c1: '#E0B040' }, { tags: ['new'], brand: 'adidas', surface: 'FG', flat: true, img: 'img/products/shoes/predator-flame.webp', imgBack: 'img/products/shoes/predator-flame-back.webp', note: T("Languette rabattue, flammes dorées et bleues, semelle irisée.", "Fold-over tongue, gold and blue flames, iridescent sole.") });
  B('predator-1994', T("adidas Predator à languette « 1994 » — Noir & Rouge", "adidas Predator Fold-over “1994” — Black & Red"), 30000, { c1: '#E8433F' }, { tags: ['new'], brand: 'adidas', surface: 'FG', flat: true, img: 'img/products/shoes/predator-1994.webp', imgBack: 'img/products/shoes/predator-1994-back.webp', note: T("Languette rouge rabattue, comme la première Predator.", "Red fold-over tongue, like the first Predator.") });
  B('predator-red', T("adidas Predator à languette — Blanc & Rouge", "adidas Predator Fold-over — White & Red"), 30000, { c1: '#F0444A' }, { tags: ['new'], brand: 'adidas', surface: 'FG', flat: true, img: 'img/products/shoes/predator-red.webp', imgBack: 'img/products/shoes/predator-red-back.webp', note: T("Languette noire rabattue, bandes rouge et violet.", "Black fold-over tongue, red and purple stripes.") });
  B('predator-volt', T("adidas Predator sans lacets — Blanc & Volt", "adidas Predator Laceless — White & Volt"), 30000, { c1: '#C6EE1E' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-volt.webp', note: T("Blanche et jaune fluo, bandes noires.", "White and neon yellow, black stripes.") });
  B('predator-blue', T("adidas Predator sans lacets — Bleu & Blanc", "adidas Predator Laceless — Blue & White"), 30000, { c1: '#2F7FD6' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-blue.webp', note: T("Bleue, bandes blanches et argent.", "Blue, white and silver stripes.") });
  B('predator-white', T("adidas Predator sans lacets — Noir & Blanc", "adidas Predator Laceless — Black & White"), 30000, { c1: '#F0F0F2' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-white.webp', note: T("Noire et blanche, semelle rose.", "Black and white, pink sole.") });
  B('predator-silver', T("adidas Predator sans lacets — Noir & Argent", "adidas Predator Laceless — Black & Silver"), 30000, { c1: '#C9CCD2' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-silver.webp', gal: ['img/products/more/predator-silver-1.webp'], note: T("Bandes argentées en relief, semelle rouge.", "Raised silver stripes, red sole.") });
  B('predator-silver-lace', T("adidas Predator à lacets — Noir & Argent", "adidas Predator Laced — Black & Silver"), 30000, { c1: '#C9CCD2' }, { tags: ['new'], brand: 'adidas', surface: 'FG', img: 'img/products/shoes/predator-silver-lace.webp', note: T("La même en version à lacets.", "The same boot with laces.") });

  // ——— Gear: photos and prices sent by Fit Wear (WhatsApp, 22 Dec 2026)
  const G = (id, name, cat, price, sizes, extra = {}) => P.push(Object.assign({ id, type: 'gear', name, cat, price, art: { c1: '#C9BCA8' }, sizes }, extra));
  const gi = n => `img/products/gear/${n}.webp`, mi = n => `img/products/more/${n}.webp`;
  const C = { black: T('Noir', 'Black'), white: T('Blanc', 'White'), red: T('Rouge', 'Red'), blue: T('Bleu', 'Blue'), green: T('Vert', 'Green'), yellow: T('Jaune', 'Yellow') };
  G('sock-perf', T('Chaussettes antidérapantes', 'Grip socks'), 'socks', 2000, 'one', {
    tags: ['best', 'featured'], img: gi('sock-white'), variants: [C.white, C.black, C.red, C.yellow, C.blue],
    variantImg: [gi('sock-white'), gi('sock-black'), gi('sock-red'), gi('sock-yellow'), gi('sock-blue')], gal: [mi('sock-colours')],
    note: T('Picots en caoutchouc sous le pied : zéro glisse dans la chaussure.', 'Rubber grips under the foot: no slipping inside the boot.') });
  G('shin', T('Protège-tibias', 'Shin guards'), 'shin', 3000, 'shin', {
    tags: ['best', 'featured'], img: gi('shin-adidas-black'), variants: [T('adidas noir', 'adidas black'), T('adidas blanc', 'adidas white'), T('Nike noir', 'Nike black'), T('Nike blanc', 'Nike white')],
    variantImg: [gi('shin-adidas-black'), gi('shin-adidas-white'), gi('shin-nike-black'), gi('shin-nike-white')], gal: [mi('shin-group')],
    note: T('Mini protège-tibias légers, vendus par paire. Tailles S, M, L.', 'Light mini shin guards, sold as a pair. Sizes S, M, L.') });
  const bag = (id, fr, en, img, extra) => G(id, T('Sac à chaussures ' + fr, en + ' boot bag'), 'bags', 6000, 'one', Object.assign({ img: gi(img), note: T('Garde tes crampons à part, propres et prêts pour le match.', 'Keeps your boots apart, clean and match-ready.') }, extra));
  bag('bag-adidas-box', 'adidas 3 bandes', 'adidas 3-stripes', 'bag-adidas-box', { tags: ['new', 'featured'], variants: [C.blue, C.black, C.red], variantImg: [gi('bag-adidas-box'), mi('bag-mix-group'), mi('bag-mix-group')], gal: [mi('bag-mix-group')] });
  bag('bag-nike-zip', 'Nike à poignée', 'Nike handle', 'bag-nike-zip-blue', { variants: [C.blue, C.black, C.red, C.green], variantImg: [gi('bag-nike-zip-blue'), gi('bag-nike-zip-black'), mi('bag-nike-group'), mi('bag-nike-group')], gal: [mi('bag-nike-group')] });
  bag('bag-adidas-mesh', 'adidas mesh', 'adidas mesh', 'bag-adidas-mesh-green', { variants: [C.green, C.black], variantImg: [gi('bag-adidas-mesh-green'), gi('bag-adidas-mesh-black')] });
  bag('bag-nike-box', 'Nike boîte', 'Nike shoebox', 'bag-nike-box', { tags: ['best'], variants: [C.black, C.red], variantImg: [gi('bag-nike-box'), mi('bag-mix-group')], gal: [mi('bag-mix-group')] });
  bag('bag-puma', 'Puma', 'Puma', 'bag-puma', {});
  bag('bag-adidas-trefoil', 'adidas Originals', 'adidas Originals', 'bag-adidas-trefoil', {});
  bag('bag-nike-pouch', 'Nike pochette', 'Nike pouch', 'bag-nike-pouch', { variants: [C.green, C.black], variantImg: [gi('bag-nike-pouch'), mi('bag-nike-group')], gal: [mi('bag-nike-group')] });
  // photos sent by Fit Wear on WhatsApp (22 Dec 2026); ball prices from the chat, 23 Dec. No price = on request
  const ball = (id, name, n, extra) => G(id, name, 'balls', null, 'one', Object.assign({ img: gi(id) }, n ? { gal: Array.from({ length: n }, (_, k) => mi(`${id}-${k + 1}`)) } : {}, extra));
  ball('ball-ucl-finale', T('Ballon adidas Ligue des champions « Budapest 26 »', 'adidas Champions League ball “Budapest 26”'), 3, { price: 20000, tags: ['new'] });
  ball('ball-ucl-star', T('Ballon adidas Ligue des champions — Blanc & Multicolore', 'adidas Champions League ball — White & Multicolour'), 3, { price: 20000, tags: ['new'] });
  ball('ball-cwc', T('Ballon adidas Mondial des Clubs 25', 'adidas Club World Cup 25 ball'), 3, { price: 17000, tags: ['new'] });
  ball('ball-puma-pl', T('Ballon Puma Premier League', 'Puma Premier League ball'), 0, { price: 17000, tags: ['new'] });
  ball('ball-flight', T('Ballon Nike Flight 24/25', 'Nike Flight 24/25 ball'), 2, { price: 17000 });
  ball('ball-mls', T('Ballon adidas MLS Pro', 'adidas MLS Pro ball'), 3, { price: 17000 });
  ball('ball-tiro', T('Ballon adidas Tiro Pro', 'adidas Tiro Pro ball'), 2, { price: 15000 });
  ball('ball-nike-star', T('Ballon Nike étoiles', 'Nike star ball'), 0, { price: 17000, img: gi('ball-nike-star-green'), variants: [C.green, T('Orange', 'Orange')], variantImg: [gi('ball-nike-star-green'), gi('ball-nike-star-orange')] });
  G('bas-coupes', T('Bas coupés', 'Cut socks'), 'socks', 2000, 'one', {
    tags: ['new'], img: gi('cut-blue'), variants: [C.blue, C.white, C.red, C.black, C.yellow, T('Orange', 'Orange'), T('Vert fluo', 'Neon green')],
    variantImg: ['blue', 'white', 'red', 'black', 'yellow', 'orange', 'lime'].map(c => gi('cut-' + c)), gal: [mi('cut-group')],
    note: T('Bas sans pied, à porter avec tes chaussettes antidérapantes.', 'Footless socks, worn over your grip socks.') });
  G('brassard', T('Brassard de capitaine', 'Captain armband'), 'acc', 1500, 'one', { tags: ['new'], img: gi('armband'), gal: [mi('armband-group')], note: T('Plusieurs coloris : dis-nous le tien sur WhatsApp.', 'Several colours: tell us yours on WhatsApp.') });
  G('strap-cohesif', T('Bande de maintien autocollante', 'Self-adhesive support bandage'), 'acc', 5000, 'one', { tags: ['new'], img: gi('strap'), gal: [mi('strap-colours')], note: T('Pour tenir la cheville et les protège-tibias. Plusieurs coloris.', 'Holds ankles and shin guards in place. Several colours.') });
  G('kinesio', T('Bande de kinésiologie', 'Kinesiology tape'), 'acc', 5000, 'one', { tags: ['new'], img: gi('kinesio'), gal: [mi('kinesio-use')], note: T('Vendue au rouleau. Bande élastique pour le sport. Plusieurs coloris.', 'Sold by the roll. Elastic sports tape. Several colours.') });
  // base layers sent on 24 Dec 2026, prices from the chat
  const baseNote = T('Se porte sous la tenue. Tailles M à XXL.', 'Worn under your kit. Sizes M to XXL.');
  G('nike-pro-short', T('Short de compression Nike Pro', 'Nike Pro compression shorts'), 'base', 4000, 'base', { tags: ['new'], img: gi('base-short-black'), variants: [C.black, C.white], variantImg: [gi('base-short-black'), gi('base-short-white')], note: baseNote });
  G('nike-pro-tights', T('Collant Nike Pro', 'Nike Pro tights'), 'base', 5000, 'base', { tags: ['new'], img: gi('base-tights-black'), variants: [C.black, C.white], variantImg: [gi('base-tights-black'), gi('base-tights-white')], note: baseNote });
  G('adidas-base-top', T('Haut de compression adidas manches longues', 'adidas long-sleeve compression top'), 'base', 4000, 'base', { tags: ['new'], img: gi('base-top'), note: baseNote });
  G('adidas-thermal', T('Collant thermique adidas', 'adidas thermal tights'), 'base', 6000, 'base', { tags: ['new'], img: gi('base-thermal'), note: T('Doublé, pour jouer au chaud. Tailles M à XXL.', 'Lined, to play warm. Sizes M to XXL.') });
  // slides: photos and price (6 000) sent on 24 Dec 2026
  const slide = (id, name, n, extra) => G(id, name, 'slides', 6000, 'slides', Object.assign({ tags: ['new'], gal: Array.from({ length: n }, (_, k) => mi(`${id}-${k + 1}`)) }, extra));
  slide('slide-adilette', T('Babouches adidas Adilette', 'adidas Adilette slides'), 6, { img: gi('slide-adilette-blue'), variants: [C.blue, C.black], variantImg: [gi('slide-adilette-blue'), gi('slide-adilette-black')] });
  slide('slide-victori', T('Babouches Nike Victori One', 'Nike Victori One slides'), 4, { img: gi('slide-victori-black'), variants: [C.black, T('Noir & Blanc', 'Black & White')], variantImg: [gi('slide-victori-black'), gi('slide-victori-white')] });
  slide('slide-benassi', T('Babouches Nike Benassi', 'Nike Benassi slides'), 2, { img: gi('slide-benassi-2') });
})();

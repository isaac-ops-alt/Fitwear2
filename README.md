# Fit Wear: football jerseys and gear

Static storefront for **Fit Wear CMR** (Douala, Cameroon): club, national-team and retro jerseys, boots and gear. Customers can add name/number printing (flocage), and checkout sends a pre-written order to WhatsApp.

No build step. Deploy the folder as-is (Vercel, Netlify, GitHub Pages).

## Files

| Path | What it does |
|---|---|
| `index.html` | Page structure |
| `css/style.css` | All styles, mobile and desktop |
| `js/data.js` | **Store settings and the product catalogue. Edit this one.** |
| `js/art.js` | Draws jerseys, boots and gear as SVG when there's no product photo |
| `js/i18n.js` | French / English text |
| `js/app.js` | Shop, filters, product sheet, cart, WhatsApp checkout, print studio, animations |
| `img/community/` | Photos from Instagram for the community strip |

## Common edits (all in `js/data.js`)

- **WhatsApp number / Instagram:** `store.whatsapp`, `store.instagram`
- **Prices:** each product's `price` (FCFA). Optional `oldPrice` shows a crossed-out price.
- **Printing / player-version surcharge:** `store.flocagePrice`, `store.playerUpcharge`
- **Delivery fees:** `store.zones[].fee` (`null` = "to confirm on WhatsApp", `0` = free)
- **Badges:** `tags: ['new' | 'best' | 'promo' | 'featured']`. `featured` puts the item in the "Top du vestiaire" carousel.
- **Real photos:** add `img: 'img/products/arsenal-home.jpg'` (and optionally `imgBack`) to a product. The photo replaces the drawing.
- **New jersey:** copy a `J(...)` line and change the id, team, league, kit, price and colours.

After editing CSS/JS, bump the `?v=` number in `index.html` so browsers fetch the new files.

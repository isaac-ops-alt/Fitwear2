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
- **Real photos:** jerseys use `img/products/<id>.webp`, transparent cut-outs shown hanging on a wardrobe rail. To add one, shoot the shirt on a hanger against a plain wall, remove the background (any remover that outputs transparent PNG/WebP works), trim it to the shirt, and save it as `img/products/<id>.webp`. Then add a `J(...)` line with `ph('<id>')`. A back photo named `<id>-back.webp` plus `ph('<id>', true)` makes the card flip to it on hover.
- **New jersey:** copy a `J(...)` line and change the id, team, league, kit, price and colours.

After editing CSS/JS, bump the `?v=` number in `index.html` so browsers fetch the new files.

## Boots and live printing

- **Boots:** one `B(...)` line each in `js/data.js`; side view in `img/products/shoes/<id>.webp`, sole in `<id>-back.webp`. `sizes` is the exact list in stock.
- **Real-back printing:** jerseys listed in `js/backs.js` print the customer's name and number on `img/products/<id>-back.webp`; `<id>-shade.webp` is the fold map that makes the print follow the creases. Backs were rebuilt from the front photos (logos removed), so replace them with a real back photo of the same size whenever you have one.

## Speed

- **Small copies:** `img/products/t/` holds ~200 px versions for thumbnails. If one is missing the site uses the full photo. When you replace a photo, delete its copy in `t/` (or make a new one), otherwise the thumbnail stays old.
- **Caching:** `vercel.json` lets browsers keep CSS/JS/fonts for a year (so always bump `?v=`) and photos for a day.
- **Pictures arrive whole:** put printed jerseys on a page with `Art.mount()` / `Art.reveal()` (`js/art.js`), never with plain `innerHTML`, so the name never shows without its shirt.

## Currency

- The visitor's country picks the currency (`curOf` in `js/app.js`). `api/geo.js` runs on Vercel and returns the country; locally it does not exist, so the device's clock is used.
- Try a country: `/?pays=CN`. Rates: `store.fx` in `js/data.js` (FCFA per unit), refresh them now and then.

## Christmas

Snow, lights, Santa hat and greetings live in `css/noel.css`, `js/noel.js` and the `nx` blocks of `index.html`. They switch on by themselves from 1 December to 5 January; the dates are in the small script at the top of `index.html`.

## Packs

`packs` in `js/data.js`: `items` is the text, `slots` says what the customer chooses for each item (same order; kinds in `packKinds`). A pack goes in the cart as one line at the pack's price, and the WhatsApp message lists every choice.

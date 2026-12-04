# AYAAN ZOHEB — Concept Store

Premium fashion e-commerce **concept preview** for AYAAN ZOHEB, *Born to Become.*
Drop 001 — The Beginning. Inspired by 10.29.2025.

> Demonstration only. There are no payments, no backend, and no data collection. Products, prices, fabrics and sizes are placeholders, and the images are AI concept renders, not real product photography.

## Run locally
This is a static site, so there is nothing to install. You can:
- Open `index.html` in a browser, or
- Run `npx serve .` (or `python -m http.server`) and visit the local URL.

## Deploy (GitHub + Vercel)
```bash
git init
git add .
git commit -m "AYAAN ZOHEB concept store"
git branch -M main
git remote add origin https://github.com/zohebashraf2019-kingzaddy/ayaanzoheb.git
git push -u origin main
```
In Vercel: **Add New → Project → import `AyaanZoheb`**. Set Framework Preset to **Other**, leave the build command empty, and use `./` as the output directory, then deploy.

## Features
- Pages: Home, Men, Women, Unisex, New Arrivals, Shop All, Collections (Drop 001, Legacy, 1029), Product pages, Our Story, Packaging, FAQ, Contact, Wishlist, Demo Checkout, Order Confirmation
- 10 demo products with color, size and quantity selection, a size guide, image gallery with zoom, related items and recently viewed
- Shop filters (gender, category, size, color, max price), sorting and search, plus a header search overlay
- Bag drawer with quantity controls, removal, subtotal and simulated promo codes (`BEGINNING10`, `LEGACY1029`)
- Bag, wishlist and recently viewed are saved in localStorage
- Demo checkout with no card or personal fields, and a simulated order number
- Responsive mobile menu, keyboard-accessible overlays (Esc closes), reduced-motion support

## Structure
```
index.html          App shell (header, footer, drawer, modals)
css/styles.css      All styles (brand palette in :root)
js/data.js          Product catalog, colors, sizes, promo codes (edit products here)
js/app.js           Router, views, cart and wishlist logic
assets/img/         Concept imagery and OG image
assets/brand-logo.svg  Supplied vector logo (unchanged)
favicon.svg         AZ monogram favicon
docs/               Original brief files
```

## Asset mapping
| File | Source / Use |
|---|---|
| hero.webp | Supplied campaign crop: home hero, matching set |
| tee.webp, crewneck.webp, hoodie.webp | Supplied product crops |
| model-black-tee / model-ivory-crewneck / model-black-hoodie / model-ivory-hoodie | Cropped from the lookbook concept board |
| neck-label, hang-tag, box, sweatpants | Cropped from the campaign concept board |
| hang-tags.webp | Cropped from the lookbook concept board |
| campaign-board / lookbook-board | Full concept boards |
| brand-reference.webp | Supplied logo reference |
| og-image.jpg | Social share preview (from campaign board) |

## Before launch
Replace the concept images with real product photography. Confirm prices, fabrics, sizing, shipping and returns. Connect Stripe or Shopify, and replace the demo forms with real endpoints.

Brand palette: Onyx #161616 · Champagne #CBB17E · Ivory #F5F0E8 · Mocha #786052 · Olive #454C3C

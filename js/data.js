/* AYAAN ZOHEB — demonstration catalog.
   All products, prices, colors, fabrics and fits are PLACEHOLDERS for concept testing.
   Images are AI concept renders, not real merchandise photography. */

window.AZ_COLORS = {
  'Onyx Black':  '#161616',
  'Ivory Cream': '#EFE7D6',
  'Mocha Brown': '#786052',
  'Forest Olive':'#454C3C',
  'Stone Gray':  '#9A968F',
  'Pure White':  '#FFFFFF'
};

window.AZ_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

window.AZ_PRODUCTS = [
  {
    id: 'classic-signature-tee', name: 'AZ Classic Signature Tee', price: 29.99,
    gender: ['men', 'women', 'unisex'], category: 'Tees', collection: 'drop-001', isNew: true,
    colors: ['Pure White', 'Onyx Black', 'Ivory Cream', 'Stone Gray'],
    images: ['tee.webp', 'model-black-tee.webp', 'neck-label.webp'],
    desc: 'The everyday foundation. A clean, regular-fit tee with the AZ monogram and AYAAN ZOHEB wordmark across the chest.',
    fabric: 'Proposed: 100% combed cotton jersey, mid-weight.',
  },
  {
    id: 'premium-oversized-tee', name: 'AZ Premium Oversized Tee', price: 39.99,
    gender: ['men', 'unisex'], category: 'Tees', collection: 'drop-001', isNew: true, featured: true,
    colors: ['Onyx Black', 'Pure White', 'Mocha Brown', 'Forest Olive'],
    images: ['model-black-tee.webp', 'tee.webp', 'neck-label.webp'],
    desc: 'Dropped shoulders, a relaxed body and a heavier hand. Finished with a tonal AZ chest mark.',
    fabric: 'Proposed: heavyweight cotton jersey, boxy oversized fit.',
  },
  {
    id: 'essential-crewneck', name: 'AZ Essential Crewneck', price: 54.99,
    gender: ['men', 'women', 'unisex'], category: 'Crewnecks', collection: 'drop-001', featured: true,
    colors: ['Mocha Brown', 'Ivory Cream', 'Onyx Black', 'Stone Gray'],
    images: ['crewneck.webp', 'model-ivory-crewneck.webp', 'neck-label.webp'],
    desc: 'A minimalist crewneck sweatshirt with ribbed trims, a woven AZ hem label and the signature chest logo.',
    fabric: 'Proposed: brushed-back cotton blend fleece.',
  },
  {
    id: 'legacy-heavyweight-hoodie', name: 'AZ Legacy Heavyweight Hoodie', price: 69.99,
    gender: ['men', 'unisex'], category: 'Hoodies', collection: 'legacy', featured: true,
    colors: ['Onyx Black', 'Mocha Brown', 'Forest Olive', 'Ivory Cream'],
    images: ['hoodie.webp', 'model-black-hoodie.webp', 'hang-tag.webp'],
    desc: 'Built to last. A structured heavyweight hoodie with embroidered AZ mark, kangaroo pocket and woven hem label.',
    fabric: 'Proposed: heavyweight cotton-rich fleece, double-lined hood.',
  },
  {
    id: 'womens-cropped-hoodie', name: "AZ Women's Cropped Hoodie", price: 59.99,
    gender: ['women'], category: 'Hoodies', collection: 'drop-001', isNew: true,
    colors: ['Ivory Cream', 'Onyx Black', 'Stone Gray', 'Mocha Brown'],
    images: ['model-ivory-hoodie.webp', 'hang-tags.webp', 'neck-label.webp'], sizes: ['XS', 'S', 'M', 'L', 'XL'],
    desc: 'A relaxed cropped silhouette with a soft hood and a small AZ chest embroidery.',
    fabric: 'Proposed: midweight cotton blend fleece.',
  },
  {
    id: '1029-limited-edition-hoodie', name: 'AZ 1029 Limited Edition Hoodie', price: 89.99,
    gender: ['men', 'women', 'unisex'], category: 'Hoodies', collection: '1029', isNew: true, featured: true, limited: true,
    colors: ['Onyx Black', 'Ivory Cream'],
    images: ['model-black-hoodie.webp', 'hoodie.webp', 'box.webp'], sizes: ['S', 'M', 'L', 'XL'],
    desc: 'A concept piece for THE 1029 COLLECTION. Champagne-gold details with subtle 1029 and X.XXIX.MMXXV markings, intended for an annual October 29 release.',
    fabric: 'Proposed: premium heavyweight fleece with tonal gold embroidery.',
  },
  {
    id: 'signature-womens-tee', name: "AZ Signature Women's Tee", price: 34.99,
    gender: ['women'], category: 'Tees', collection: 'drop-001',
    colors: ['Pure White', 'Ivory Cream', 'Onyx Black', 'Mocha Brown'],
    images: ['tee.webp', 'neck-label.webp', 'hang-tags.webp'], sizes: ['XS', 'S', 'M', 'L', 'XL'],
    desc: 'A softer, slightly fitted take on the signature tee, with the AZ monogram and wordmark.',
    fabric: 'Proposed: soft cotton jersey, regular fit.',
  },
  {
    id: 'unisex-essential-hoodie', name: 'AZ Unisex Essential Hoodie', price: 64.99,
    gender: ['men', 'women', 'unisex'], category: 'Hoodies', collection: 'drop-001',
    colors: ['Ivory Cream', 'Onyx Black', 'Stone Gray', 'Forest Olive'],
    images: ['model-ivory-hoodie.webp', 'model-black-hoodie.webp', 'hang-tag.webp'],
    desc: 'One hoodie, every wardrobe. Relaxed unisex fit with a small embroidered AZ chest mark.',
    fabric: 'Proposed: midweight cotton blend fleece.',
  },
  {
    id: 'signature-sweatpants', name: 'AZ Signature Sweatpants', price: 49.99,
    gender: ['men', 'women', 'unisex'], category: 'Bottoms', collection: 'drop-001',
    colors: ['Ivory Cream', 'Onyx Black', 'Stone Gray', 'Mocha Brown'],
    images: ['sweatpants.webp', 'model-matching-set.webp', 'neck-label.webp'],
    desc: 'Relaxed straight-leg sweatpants with an elastic waist, drawcord and side pockets.',
    fabric: 'Proposed: brushed-back cotton blend fleece.',
  },
  {
    id: 'essential-matching-set', name: 'AZ Essential Matching Set', price: 109.99,
    gender: ['men', 'women', 'unisex'], category: 'Sets', collection: 'legacy', featured: true,
    colors: ['Ivory Cream', 'Onyx Black', 'Mocha Brown'],
    images: ['hero.webp', 'model-matching-set.webp', 'sweatpants.webp'], sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    desc: 'The Essential Crewneck paired with the Signature Sweatpants in one tonal colorway.',
    fabric: 'Proposed: matching brushed-back cotton blend fleece.',
  }
];

window.AZ_CARE = [
  'Machine wash cold, inside out, with like colors',
  'Tumble dry low or hang dry',
  'Do not iron directly on embroidery',
  'Do not bleach'
];

/* Simulated promo codes — no real discounts exist */
window.AZ_PROMOS = {
  BEGINNING10: { pct: 10, label: '10% off — Drop 001 demo code' },
  LEGACY1029:  { pct: 15, label: '15% off — 1029 demo code' }
};

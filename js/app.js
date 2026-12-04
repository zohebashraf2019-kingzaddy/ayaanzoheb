/* AYAAN ZOHEB — concept store app (vanilla JS, hash routing, localStorage).
   Demonstration only: no payments, no personal data collection, no network requests. */
(() => {
  'use strict';

  const P = window.AZ_PRODUCTS, COLORS = window.AZ_COLORS, SIZES = window.AZ_SIZES, PROMOS = window.AZ_PROMOS;
  const IMG = 'assets/img/';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const money = n => '$' + n.toFixed(2);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = id => P.find(p => p.id === id);
  const sizesOf = p => p.sizes || SIZES;

  const MONO = '<svg viewBox="108 12 108 98" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-width="3"><path d="M113 105 L158 18 L203 105 M128 77 H188"/><path d="M147 36 H207 L143 105 H211"/></g></svg>';
  const MONO_GOLD = MONO.replace('currentColor', '#cbb17e');
  const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z"/></svg>';
  const CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const CONCEPT = '<span class="concept-tag">Concept image</span>';

  /* ---------- Storage ---------- */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('az-' + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('az-' + k, JSON.stringify(v)); } catch {} }
  };
  let cart = store.get('cart', []).filter(i => byId(i.id));
  let wish = store.get('wish', []).filter(byId);
  let recent = store.get('recent', []).filter(byId);
  let promo = store.get('promo', null);
  let lastOrder = null;

  const saveCart = () => { store.set('cart', cart); updateBadges(); };
  const saveWish = () => { store.set('wish', wish); updateBadges(); };

  function updateBadges() {
    const n = cart.reduce((s, i) => s + i.qty, 0);
    $('#bagCount').textContent = n || ''; $('#bagCount').dataset.n = n;
    $('#wishCount').textContent = wish.length || ''; $('#wishCount').dataset.n = wish.length;
  }

  function totals() {
    const sub = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
    const pct = promo && PROMOS[promo] ? PROMOS[promo].pct : 0;
    const disc = Math.round(sub * pct) / 100;
    return { sub, disc, total: Math.max(0, sub - disc), pct };
  }

  /* ---------- Toast ---------- */
  let toastT;
  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Cart & wishlist actions ---------- */
  function addToCart(id, color, size, qty = 1) {
    const p = byId(id); if (!p) return;
    const ex = cart.find(i => i.id === id && i.color === color && i.size === size);
    if (ex) ex.qty = Math.min(10, ex.qty + qty); else cart.push({ id, color, size, qty });
    saveCart(); renderDrawer(); openDrawer();
  }
  function toggleWish(id) {
    const i = wish.indexOf(id);
    if (i > -1) { wish.splice(i, 1); toast('Removed from wishlist'); }
    else { wish.push(id); toast('Saved to <b>wishlist</b>'); }
    saveWish();
    $$(`[data-wish="${id}"]`).forEach(b => b.setAttribute('aria-pressed', wish.includes(id)));
    if (location.hash.startsWith('#/wishlist')) route();
  }

  /* ---------- Overlays ---------- */
  let lastFocus = null;
  function lock(on) { document.body.style.overflow = on ? 'hidden' : ''; }
  function openDrawer() {
    lastFocus = document.activeElement;
    $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false');
    $('#scrim').classList.add('open'); lock(true); $('#drawerClose').focus();
  }
  function closeAll() {
    ['#drawer', '#searchOv', '#modal', '#mobileMenu'].forEach(s => { $(s).classList.remove('open'); $(s).setAttribute('aria-hidden', 'true'); });
    $('#scrim').classList.remove('open');
    const f = $('.filters.open'); if (f) f.classList.remove('open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    lock(false);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function openModal(html) {
    lastFocus = document.activeElement;
    $('#modalCard').innerHTML = `<button class="icon-btn modal-close" data-close aria-label="Close">${CLOSE}</button>` + html;
    $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false');
    $('#scrim').classList.add('open'); lock(true);
    $('#modalCard [data-close]').focus();
  }

  function renderDrawer() {
    const body = $('#drawerBody'), foot = $('#drawerFoot');
    if (!cart.length) {
      body.innerHTML = `<div class="empty" style="margin-top:24px;border:0"><h3>Your bag is empty</h3><p class="muted">Every legacy has a beginning. Start with Drop 001.</p><a class="btn" href="#/shop" data-close>Shop the collection</a></div>`;
      foot.innerHTML = ''; return;
    }
    body.innerHTML = cart.map((i, k) => {
      const p = byId(i.id);
      return `<div class="line-item">
        <a href="#/product/${p.id}" data-close><img src="${IMG + p.images[0]}" alt="${esc(p.name)} concept image"></a>
        <div>
          <h4>${esc(p.name)}</h4>
          <div class="li-meta">${esc(i.color)} · Size ${i.size}</div>
          <div class="li-row">
            <div class="qty" aria-label="Quantity">
              <button data-q="${k}" data-d="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-q="${k}" data-d="1" aria-label="Increase quantity">+</button>
            </div>
            <strong>${money(p.price * i.qty)}</strong>
          </div>
          <button class="rm" data-rm="${k}">Remove</button>
        </div></div>`;
    }).join('');
    const t = totals();
    foot.innerHTML = `
      <form class="promo" id="promoForm"><input name="code" placeholder="Demo promo code" aria-label="Promo code" value="${promo || ''}"><button>Apply</button></form>
      <div class="promo-msg" id="promoMsg">${promo ? esc(PROMOS[promo].label) : 'Try BEGINNING10 or LEGACY1029 (demo only)'}</div>
      <div class="totals">
        <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
        ${t.disc ? `<div><span>Promo (${t.pct}%)</span><span>−${money(t.disc)}</span></div>` : ''}
        <div><span>Shipping</span><span class="muted">TBD at launch</span></div>
        <div class="grand"><span>Estimated total</span><span>${money(t.total)}</span></div>
      </div>
      <a class="btn block" href="#/checkout" data-close style="margin-top:16px">Demo checkout</a>
      <p class="fine" style="margin:10px 0 0;text-align:center">Sample prices · No payment is collected</p>`;
  }

  function applyPromo(code) {
    code = (code || '').trim().toUpperCase();
    if (!code) { promo = null; store.set('promo', null); return 'Promo removed'; }
    if (PROMOS[code]) { promo = code; store.set('promo', code); return null; }
    return 'That code isn’t valid in this demo';
  }

  /* ---------- Components ---------- */
  function card(p) {
    const chip = p.limited ? '<span class="chip gold">Limited · 1029</span>' : p.isNew ? '<span class="chip">New</span>' : '';
    const alt = p.images[1] ? `<img class="alt" src="${IMG + p.images[1]}" alt="" loading="lazy">` : '';
    return `<article class="card reveal">
      <a class="card-media" href="#/product/${p.id}" aria-label="${esc(p.name)}">
        ${chip}<img class="main" src="${IMG + p.images[0]}" alt="${esc(p.name)} — concept image" loading="lazy">${alt}
      </a>
      <button class="wish" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${HEART}</button>
      <button class="btn gold quick" data-quick="${p.id}">Quick add</button>
      <div class="card-info"><h3><a href="#/product/${p.id}">${esc(p.name)}</a></h3><span class="price">${money(p.price)}</span></div>
      <div class="swatches" aria-label="Available colors">${p.colors.map(c => `<span class="sw" style="background:${COLORS[c]}" title="${c}"></span>`).join('')}</div>
    </article>`;
  }
  const grid = (list, cls = '') => `<div class="grid ${cls}">${list.map(card).join('')}</div>`;

  function quickAdd(id) {
    const p = byId(id);
    openModal(`<div style="display:grid;grid-template-columns:120px 1fr;gap:20px;align-items:start">
      <img src="${IMG + p.images[0]}" alt="" style="border-radius:10px;aspect-ratio:4/5;object-fit:cover">
      <div><span class="eyebrow">Quick add</span><h2 style="font-size:30px;margin-top:6px">${esc(p.name)}</h2><p>${money(p.price)}</p>
      <div class="opt-label"><span>Color: <span id="qaColor">${p.colors[0]}</span></span></div>
      <div class="color-opts" style="margin-bottom:18px">${p.colors.map((c, i) => `<button data-qacolor="${c}" aria-pressed="${i === 0}" aria-label="${c}" style="background:${COLORS[c]}"></button>`).join('')}</div>
      <div class="opt-label"><span>Select size</span></div>
      <div class="size-opts">${sizesOf(p).map(s => `<button data-qasize="${s}" data-id="${p.id}">${s}</button>`).join('')}</div>
      <p class="fine" style="margin-top:14px">Concept image shown in one colorway.</p></div></div>`);
  }

  function sizeGuide() {
    const rows = [['XS', '34–36', '27', '18'], ['S', '36–38', '28', '19'], ['M', '38–41', '29', '20.5'], ['L', '41–44', '30', '22'], ['XL', '44–47', '31', '23.5'], ['XXL', '47–50', '32', '25']];
    openModal(`<span class="eyebrow">Size guide <span class="prov">Provisional</span></span><h2 style="font-size:34px;margin-top:8px">Find your fit</h2>
      <p class="muted">Placeholder measurements in inches for concept testing. Final specs will be confirmed with the manufacturer before launch.</p>
      <table class="sg"><thead><tr><th>Size</th><th>Chest (body)</th><th>Garment length</th><th>Shoulder</th></tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="fine">Oversized styles are cut roomier by design — choose your usual size for the intended relaxed fit, or size down for a closer fit.</p>`);
  }

  /* ---------- Views ---------- */
  function home() {
    const feat = P.filter(p => p.featured);
    const uni = P.filter(p => p.gender.includes('unisex')).slice(0, 4);
    return `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow gold">Drop 001 / The Beginning</span>
        <h1>Every legacy has a <em>beginning.</em></h1>
        <p>Modern essentials. Timeless identity. Inspired by something greater.</p>
        <div class="hero-ctas">
          <a class="btn gold" href="#/shop/men">Explore Men’s Collection</a>
          <a class="btn ghost" href="#/shop/women">Explore Women’s Collection</a>
        </div>
        <a class="link" href="#/collection/drop-001" style="margin-top:28px;color:var(--gold)">Discover Drop 001</a>
      </div>
      <div class="hero-media"><img src="${IMG}hero.webp" alt="Man in a black AZ hoodie and woman in an ivory AZ crewneck — concept campaign image">${CONCEPT}</div>
    </section>

    <section class="drop-band"><div class="wrap">
      <div><span class="eyebrow gold">New collection announcement</span><h3>DROP 001 — THE BEGINNING</h3></div>
      <p class="muted" style="margin:0;max-width:480px">Ten foundational pieces — tees, crewnecks, hoodies and sets — designed to be worn for years. Currently a concept preview.</p>
      <a class="btn ghost" href="#/collection/drop-001">View the drop</a>
    </div></section>

    <div class="marquee" aria-hidden="true"><div>${'BORN TO BECOME · AYAAN ZOHEB · EVERY LEGACY HAS A BEGINNING · X.XXIX.MMXXV · '.repeat(6)}</div></div>

    <section class="section"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Shop by category</span><h2>Find your essentials</h2></div><a class="link" href="#/shop">Shop all</a></div>
      <div class="cats">
        <a class="cat reveal" href="#/shop/men"><img src="${IMG}model-black-hoodie.webp" alt="Men’s concept look" loading="lazy"><span>Men<small>Shop now</small></span></a>
        <a class="cat reveal" href="#/shop/women"><img src="${IMG}model-ivory-crewneck.webp" alt="Women’s concept look" loading="lazy"><span>Women<small>Shop now</small></span></a>
        <a class="cat reveal" href="#/shop/unisex"><img src="${IMG}model-ivory-hoodie.webp" alt="Unisex concept look" loading="lazy"><span>Unisex<small>Shop now</small></span></a>
        <a class="cat reveal" href="#/collection/1029"><img src="${IMG}box.webp" alt="Black and gold AZ packaging concept" loading="lazy"><span>The 1029<small>Coming soon</small></span></a>
      </div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Featured products</span><h2>The first collection</h2></div><a class="link" href="#/shop">View all ${P.length}</a></div>
      ${grid(feat.slice(0, 4), 'four')}
    </div></section>

    <section class="section dark"><div class="wrap split">
      <div class="split-media reveal" style="aspect-ratio:4/5"><img src="${IMG}model-black-tee.webp" alt="Man wearing the AZ Premium Oversized Tee — concept image" loading="lazy">${CONCEPT}</div>
      <div class="reveal">
        <span class="eyebrow">Men’s essentials</span>
        <h2>Built in black. Finished in gold.</h2>
        <p class="muted">Heavyweight hoodies, oversized tees and clean crewnecks — the uniform for everything that comes next.</p>
        <div class="mini-grid">${['premium-oversized-tee', 'legacy-heavyweight-hoodie', 'essential-crewneck'].map(id => { const p = byId(id); return `<a href="#/product/${id}" style="display:block"><img src="${IMG + p.images[0]}" alt="${esc(p.name)}" style="border-radius:10px;aspect-ratio:4/5;object-fit:cover" loading="lazy"><small style="display:block;margin-top:8px;font-size:12px">${esc(p.name.replace('AZ ', ''))}</small></a>`; }).join('')}</div>
        <a class="btn gold" href="#/shop/men" style="margin-top:30px">Shop men</a>
      </div>
    </div></section>

    <section class="section"><div class="wrap split rev">
      <div class="split-media reveal" style="aspect-ratio:4/5"><img src="${IMG}model-ivory-crewneck.webp" alt="Woman wearing the AZ Essential Crewneck in ivory — concept image" loading="lazy">${CONCEPT}</div>
      <div class="reveal">
        <span class="eyebrow">Women’s essentials</span>
        <h2>Soft ivory. Quiet confidence.</h2>
        <p class="muted">Cropped hoodies, relaxed crewnecks and signature tees in warm neutrals, made to layer and live in.</p>
        <div class="mini-grid">${['womens-cropped-hoodie', 'signature-womens-tee', 'signature-sweatpants'].map(id => { const p = byId(id); return `<a href="#/product/${id}" style="display:block"><img src="${IMG + p.images[0]}" alt="${esc(p.name)}" style="border-radius:10px;aspect-ratio:4/5;object-fit:cover" loading="lazy"><small style="display:block;margin-top:8px;font-size:12px">${esc(p.name.replace('AZ ', ''))}</small></a>`; }).join('')}</div>
        <a class="btn" href="#/shop/women" style="margin-top:30px">Shop women</a>
      </div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">The unisex collection</span><h2>Made for everyone</h2></div><a class="link" href="#/shop/unisex">Shop unisex</a></div>
      ${grid(uni, 'four')}
    </div></section>

    <section class="section" style="background:var(--ivory-2)"><div class="wrap split">
      <div class="reveal">
        <span class="eyebrow">The Legacy Collection</span>
        <h2>Pieces meant to be passed down.</h2>
        <p class="muted">The Legacy Heavyweight Hoodie and the Essential Matching Set — our most considered pieces, built around weight, structure and longevity.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px"><a class="btn" href="#/collection/legacy">Explore Legacy</a><a class="btn ghost" href="#/product/essential-matching-set">The Matching Set</a></div>
      </div>
      <div class="split-media reveal" style="aspect-ratio:4/5"><img src="${IMG}hoodie.webp" alt="AZ Legacy Heavyweight Hoodie in black — concept image" loading="lazy">${CONCEPT}</div>
    </div></section>

    <section class="section ten29"><div class="wrap split">
      <div class="reveal">
        <span class="eyebrow">Future collection concept</span>
        <h2 style="font-size:clamp(40px,5vw,70px)">THE 1029 COLLECTION</h2>
        <p class="muted">A limited-edition capsule inspired by October 29, 2025 — imagined as an annual release every October 29.</p>
        <div class="marks"><span>1029</span><span>AZ</span><span>MMXXV</span><span>X.XXIX.MMXXV</span><span>BUILT FOR GENERATIONS</span></div>
        <a class="btn gold" href="#/collection/1029">Discover 1029</a>
      </div>
      <div class="big reveal" aria-hidden="true">1029</div>
    </div></section>

    <section class="section story-band"><div class="wrap">
      <div class="mono" style="color:var(--gold)">${MONO}</div>
      <span class="eyebrow">Our brand story</span>
      <blockquote>“More than a clothing brand — it represents ambition, purpose, family and the legacy we create for the next generation.”</blockquote>
      <a class="link" href="#/story" style="color:var(--gold)">Read our story</a>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="sec-head center" style="display:block;text-align:center"><span class="eyebrow">@ayaanzoheb · Concept gallery</span><h2>Worn with intention</h2></div>
      <div class="gallery">
        ${['model-black-tee', 'model-ivory-crewneck', 'neck-label', 'model-black-hoodie', 'hang-tags', 'model-ivory-hoodie'].map(n => `<a href="#/shop" class="reveal"><img src="${IMG + n}.webp" alt="AYAAN ZOHEB concept image" loading="lazy"></a>`).join('')}
      </div>
      <p class="fine center" style="margin-top:14px">Instagram-inspired preview · AI concept imagery, not real product photography</p>
    </div></section>

    <section class="section newsletter center"><div class="wrap">
      <span class="eyebrow">Newsletter preview</span>
      <h2 style="font-size:clamp(32px,4vw,52px)">Be part of the beginning.</h2>
      <p class="muted">Early access to Drop 001 and the 1029 Collection.</p>
      <form class="nl-form" data-demo-form="newsletter"><input type="email" required placeholder="Email address" aria-label="Email address"><button>Join</button></form>
      <p class="fine">Demo only — your email is not sent or stored anywhere.</p>
    </div></section>`;
  }

  /* Shop */
  const shopState = { gender: 'all', cats: new Set(), sizes: new Set(), colors: new Set(), max: 120, sort: 'featured', q: '', newOnly: false, collection: null };
  const SHOP_META = {
    all: ['Shop all', 'The complete Drop 001 concept lineup.'],
    men: ['Men', 'Everyday essentials, built in black and gold.'],
    women: ['Women', 'Soft neutrals, relaxed silhouettes, quiet confidence.'],
    unisex: ['Unisex', 'One fit, every wardrobe.'],
    new: ['New Arrivals', 'The latest additions to the concept collection.']
  };
  const COLL_META = {
    'drop-001': ['Drop 001 — The Beginning', 'Every legacy has a beginning.'],
    'legacy': ['The Legacy Collection', 'Pieces meant to be passed down.']
  };

  function filtered() {
    const s = shopState, q = s.q.trim().toLowerCase();
    let list = P.filter(p =>
      (s.gender === 'all' || p.gender.includes(s.gender)) &&
      (!s.newOnly || p.isNew) &&
      (!s.collection || p.collection === s.collection) &&
      (!s.cats.size || s.cats.has(p.category)) &&
      (!s.sizes.size || sizesOf(p).some(z => s.sizes.has(z))) &&
      (!s.colors.size || p.colors.some(c => s.colors.has(c))) &&
      p.price <= s.max &&
      (!q || (p.name + ' ' + p.category + ' ' + p.desc + ' ' + p.colors.join(' ')).toLowerCase().includes(q)));
    const sorts = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, 'name': (a, b) => a.name.localeCompare(b.name), 'new': (a, b) => (b.isNew | 0) - (a.isNew | 0) };
    if (sorts[s.sort]) list = [...list].sort(sorts[s.sort]);
    else list = [...list].sort((a, b) => (b.featured | 0) - (a.featured | 0));
    return list;
  }

  function shop(key, collection) {
    shopState.gender = ['men', 'women', 'unisex'].includes(key) ? key : 'all';
    shopState.newOnly = key === 'new';
    shopState.collection = collection || null;
    const [title, sub] = collection ? COLL_META[collection] : (SHOP_META[key] || SHOP_META.all);
    const cats = [...new Set(P.map(p => p.category))];
    const pill = (group, v, label = v, extra = '') => `<button class="pill ${extra}" data-f="${group}" data-v="${esc(v)}" aria-pressed="${shopState[group].has(v)}">${label}</button>`;
    return `
    <section class="page-head"><div class="wrap">
      <div class="crumbs"><a href="#/">Home</a> / ${collection ? '<a href="#/collections">Collections</a> / ' : ''}${esc(title)}</div>
      <span class="eyebrow gold">${collection ? 'Collection' : 'Drop 001'}</span>
      <h1>${esc(title)}</h1><p>${esc(sub)}</p>
    </div></section>
    <div class="wrap shop">
      <aside class="filters" id="filters" aria-label="Filters">
        <div style="display:flex;justify-content:space-between;align-items:center"><span class="eyebrow">Refine</span><button class="rm" id="clearF">Clear all</button></div>
        <div class="f-group"><h4>Shop for</h4><div class="f-opts">
          ${['all', 'men', 'women', 'unisex'].map(g => `<button class="pill" data-g="${g}" aria-pressed="${shopState.gender === g}">${g[0].toUpperCase() + g.slice(1)}</button>`).join('')}
        </div></div>
        <div class="f-group"><h4>Category</h4><div class="f-opts">${cats.map(c => pill('cats', c)).join('')}</div></div>
        <div class="f-group"><h4>Size</h4><div class="f-opts">${SIZES.map(z => pill('sizes', z)).join('')}</div></div>
        <div class="f-group"><h4>Color</h4><div class="f-opts">${Object.keys(COLORS).map(c => pill('colors', c, `<span class="sw" style="background:${COLORS[c]}"></span>${c}`, 'sw-pill')).join('')}</div></div>
        <div class="f-group"><h4>Max price: <span id="maxOut">${money(shopState.max)}</span></h4><input class="range" type="range" id="maxPrice" min="30" max="120" step="5" value="${shopState.max}" aria-label="Maximum price"></div>
        <button class="btn block filter-toggle" data-close style="margin-top:18px">Show results</button>
      </aside>
      <div>
        <div class="toolbar">
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <button class="pill filter-toggle" id="openFilters">Filters</button>
            <input type="search" id="shopSearch" placeholder="Search products" value="${esc(shopState.q)}" aria-label="Search products">
          </div>
          <div style="display:flex;gap:12px;align-items:center"><span class="muted" id="resultCount" style="font-size:13px"></span>
            <select class="sel" id="sort" aria-label="Sort products">
              ${[['featured', 'Featured'], ['new', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name A–Z']].map(([v, l]) => `<option value="${v}" ${shopState.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
            </select></div>
        </div>
        <div id="results"></div>
        <p class="fine" style="margin-top:30px">All products, prices and availability are demonstration placeholders. Images are AI concept renders.</p>
      </div>
    </div>`;
  }
  function renderResults() {
    const list = filtered(), box = $('#results'); if (!box) return;
    $('#resultCount').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    box.innerHTML = list.length ? grid(list) : `<div class="empty"><h3>No matches</h3><p class="muted">Try removing a filter or searching for something else.</p><button class="btn" id="clearF2">Clear filters</button></div>`;
    observe();
  }
  function resetFilters() { shopState.cats.clear(); shopState.sizes.clear(); shopState.colors.clear(); shopState.max = 120; shopState.q = ''; shopState.sort = 'featured'; }

  /* Product detail */
  function product(id) {
    const p = byId(id); if (!p) return notFound();
    recent = [id, ...recent.filter(r => r !== id)].slice(0, 8); store.set('recent', recent);
    document.title = `${p.name} | AYAAN ZOHEB`;
    const related = P.filter(x => x.id !== id && (x.category === p.category || x.collection === p.collection)).slice(0, 4);
    const rv = recent.filter(r => r !== id).slice(0, 4).map(byId);
    return `
    <div class="wrap"><div class="crumbs" style="padding-top:26px"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / ${esc(p.name)}</div></div>
    <div class="wrap pdp" data-pid="${p.id}">
      <div class="gal">
        <div class="thumbs">${p.images.map((im, i) => `<button data-thumb="${i}" aria-current="${i === 0}" aria-label="View image ${i + 1}"><img src="${IMG + im}" alt=""></button>`).join('')}</div>
        <div class="zoom" id="zoom" tabindex="0" aria-label="Product image, click to zoom"><img id="mainImg" src="${IMG + p.images[0]}" alt="${esc(p.name)} — concept image">${CONCEPT}</div>
      </div>
      <div>
        <span class="eyebrow">${p.limited ? 'The 1029 Collection · Limited concept' : p.collection === 'legacy' ? 'The Legacy Collection' : 'Drop 001 — The Beginning'}</span>
        <h1>${esc(p.name)}</h1>
        <div class="price">${money(p.price)} <span class="fine">sample price</span></div>
        <p style="margin-top:16px">${esc(p.desc)}</p>
        <div class="opt">
          <div class="opt-label"><span>Color: <span id="colorName">${p.colors[0]}</span></span></div>
          <div class="color-opts">${p.colors.map((c, i) => `<button data-color="${c}" aria-pressed="${i === 0}" aria-label="${c}" title="${c}" style="background:${COLORS[c]}"></button>`).join('')}</div>
        </div>
        <div class="opt">
          <div class="opt-label"><span>Size: <span id="sizeName">Select</span></span><button id="sgBtn">Size guide</button></div>
          <div class="size-opts">${sizesOf(p).map(s => `<button data-size="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
        </div>
        <div class="opt" style="display:flex;align-items:center;gap:16px">
          <span class="opt-label" style="margin:0">Quantity</span>
          <div class="qty"><button id="qMinus" aria-label="Decrease quantity">−</button><span id="qVal">1</span><button id="qPlus" aria-label="Increase quantity">+</button></div>
        </div>
        <div class="buy-row">
          <button class="btn" id="addBtn">Select a size</button>
          <button class="wish-lg" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Add to wishlist">${HEART}</button>
        </div>
        <div class="note">Concept preview — this item is not yet manufactured. The image shows one concept colorway; color selection is illustrative.</div>
        <div style="margin-top:26px">
          <details class="acc" open><summary>Description</summary><div class="acc-b">${esc(p.desc)} Finished with the AYAAN ZOHEB woven label.</div></details>
          <details class="acc"><summary>Fabric <span class="prov">Proposed</span></summary><div class="acc-b">${esc(p.fabric)}<br><span class="fine">Final composition to be confirmed with the manufacturer. No certifications are claimed.</span></div></details>
          <details class="acc"><summary>Care <span class="prov">Proposed</span></summary><div class="acc-b"><ul>${window.AZ_CARE.map(c => `<li>${c}</li>`).join('')}</ul></div></details>
          <details class="acc"><summary>Shipping &amp; returns</summary><div class="acc-b">Shipping, returns and production timelines are to be determined before launch. <a href="#/faq" style="text-decoration:underline">Read the FAQ</a>.</div></details>
        </div>
      </div>
    </div>
    ${related.length ? `<section class="section tight" style="border-top:1px solid var(--line)"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">You may also like</span><h2>Related pieces</h2></div></div>${grid(related, 'four')}</div></section>` : ''}
    ${rv.length ? `<section class="section tight" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">Recently viewed</span><h2>Pick up where you left off</h2></div></div>${grid(rv, 'four')}</div></section>` : ''}`;
  }
  function initProduct() {
    const root = $('.pdp'); if (!root) return;
    const p = byId(root.dataset.pid);
    let color = p.colors[0], size = null, qty = 1;
    const addBtn = $('#addBtn');
    const sync = () => { addBtn.textContent = size ? `Add to bag — ${money(p.price * qty)}` : 'Select a size'; $('#qVal').textContent = qty; };
    $$('[data-color]', root).forEach(b => b.onclick = () => { color = b.dataset.color; $$('[data-color]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#colorName').textContent = color; });
    $$('[data-size]', root).forEach(b => b.onclick = () => { size = b.dataset.size; $$('[data-size]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#sizeName').textContent = size; sync(); });
    $('#qMinus').onclick = () => { qty = Math.max(1, qty - 1); sync(); };
    $('#qPlus').onclick = () => { qty = Math.min(10, qty + 1); sync(); };
    addBtn.onclick = () => {
      if (!size) { toast('Please select a <b>size</b>'); $('.size-opts', root).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
      addToCart(p.id, color, size, qty);
    };
    $('#sgBtn').onclick = sizeGuide;
    $$('[data-thumb]', root).forEach(b => b.onclick = () => {
      $('#mainImg').src = IMG + p.images[+b.dataset.thumb];
      $$('[data-thumb]', root).forEach(x => x.setAttribute('aria-current', x === b));
    });
    const z = $('#zoom'), zi = $('#mainImg');
    const toggle = () => z.classList.toggle('on');
    z.onclick = toggle; z.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
    z.onmousemove = e => { const r = z.getBoundingClientRect(); zi.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; };
    z.onmouseleave = () => z.classList.remove('on');
  }

  function collections() {
    const tiles = [
      ['drop-001', 'Drop 001 — The Beginning', 'The first concept collection. Ten foundational pieces.', 'lookbook-board.webp'],
      ['legacy', 'The Legacy Collection', 'Heavyweight pieces built to be passed down.', 'hoodie.webp'],
      ['1029', 'The 1029 Collection', 'A future limited edition, released each October 29.', 'box.webp']
    ];
    return `
    <section class="page-head"><div class="wrap"><span class="eyebrow gold">Collections</span><h1>Chapters of a legacy</h1><p>Each collection marks a moment. This is where it begins.</p></div></section>
    <section class="section"><div class="wrap" style="display:grid;gap:clamp(40px,6vw,80px)">
      ${tiles.map(([id, t, d, img], i) => `<div class="split ${i % 2 ? 'rev' : ''}">
        <a href="#/collection/${id}" class="split-media reveal" style="aspect-ratio:${i === 0 ? '3/2' : '4/3'}"><img src="${IMG + img}" alt="${esc(t)} concept image" loading="lazy">${CONCEPT}</a>
        <div class="reveal"><span class="eyebrow">Collection 0${i + 1}</span><h2>${t}</h2><p class="muted">${d}</p><a class="btn" href="#/collection/${id}" style="margin-top:14px">Explore</a></div>
      </div>`).join('')}
    </div></section>
    ${packagingSection()}`;
  }

  function ten29() {
    const lim = P.filter(p => p.collection === '1029');
    return `
    <section class="section ten29" style="padding-bottom:40px"><div class="wrap">
      <div class="crumbs"><a href="#/">Home</a> / <a href="#/collections">Collections</a> / The 1029 Collection</div>
      <div class="split">
        <div>
          <span class="eyebrow">Future limited edition · Concept</span>
          <h1 style="font-size:clamp(48px,7vw,104px);font-weight:400;margin:14px 0">THE 1029<br>COLLECTION</h1>
          <p class="muted" style="font-size:18px;max-width:500px">Inspired by October 29, 2025. A limited-edition premium capsule, designed to be released once a year — every October 29.</p>
          <div class="marks"><span>1029</span><span>AZ</span><span>MMXXV</span><span>X.XXIX.MMXXV</span><span>BORN TO BECOME</span><span>BUILT FOR GENERATIONS</span></div>
        </div>
        <div class="big" aria-hidden="true" style="text-align:right">1029</div>
      </div>
    </div></section>
    <section class="section dark" style="padding-top:40px"><div class="wrap">
      <div class="split">
        <div class="split-media" style="aspect-ratio:1"><img src="${IMG}box.webp" alt="Black box with champagne-gold AZ foil — concept" loading="lazy">${CONCEPT}</div>
        <div>
          <span class="eyebrow">Design language</span>
          <h2>Subtle. Numbered. Personal.</h2>
          <p class="muted">Tonal embroidery, champagne-gold foil and quiet Roman numerals — X.XXIX.MMXXV — placed where only the wearer notices: inside the neck, on the hem label, along the cuff.</p>
          <ul class="muted" style="padding-left:18px;line-height:2">
            <li>Gold “1029” hem embroidery</li><li>X.XXIX.MMXXV inner neck print</li><li>Numbered hang tag per release year</li><li>Black and gold presentation box</li>
          </ul>
        </div>
      </div>
      <div class="sec-head" style="margin-top:70px"><div><span class="eyebrow">First 1029 concept</span><h2>The Limited Edition Hoodie</h2></div></div>
      ${grid(lim, 'four')}
      <p class="fine" style="color:#9d958a;margin-top:24px">Concept only. Release dates, quantities and pricing are not confirmed.</p>
    </div></section>`;
  }

  function packagingSection() {
    return `<section class="section" style="background:var(--ivory-2)"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">Packaging &amp; brand experience</span><h2>Unboxing the beginning</h2></div><span class="fine">Visual concepts — not final packaging</span></div>
      <div class="pack">
        <figure class="reveal"><div class="pm"><img src="${IMG}box.webp" alt="Black luxury box with gold foil AZ logo" loading="lazy"></div><figcaption>Black shipping box · gold foil</figcaption></figure>
        <figure class="reveal"><div class="pm"><img src="${IMG}hang-tag.webp" alt="Custom black AZ hang tag" loading="lazy"></div><figcaption>Custom clothing tags</figcaption></figure>
        <figure class="reveal"><div class="pm"><img src="${IMG}neck-label.webp" alt="Woven AZ neck label" loading="lazy"></div><figcaption>Woven neck labels</figcaption></figure>
        <figure class="reveal"><div class="thanks-card"><div style="color:var(--gold)">${MONO}</div><p>Thank you for being part of our beginning.<br>Every legacy starts somewhere. Welcome to ours.</p><small>AYAAN ZOHEB | BORN TO BECOME.</small></div><figcaption>Branded thank-you card</figcaption></figure>
        <figure class="reveal"><div class="pm"><img src="${IMG}hang-tags.webp" alt="Black and ivory hang tags on fabric" loading="lazy"></div><figcaption>Ivory &amp; black tag set</figcaption></figure>
        <figure class="reveal"><div class="sticker"><div style="color:var(--onyx)">${MONO}</div></div><figcaption>Packaging stickers</figcaption></figure>
        <figure class="reveal"><div class="pm" style="display:grid;place-items:center;background:var(--ivory)"><div style="width:70%;aspect-ratio:3/4;background:var(--onyx);border-radius:4px 4px 8px 8px;position:relative;display:grid;place-items:center;box-shadow:0 20px 40px rgba(0,0,0,.2)"><div style="position:absolute;top:-16%;width:40%;height:22%;border:3px solid var(--gold);border-bottom:0;border-radius:40px 40px 0 0"></div><div style="width:34%;color:var(--gold)">${MONO}</div></div></div><figcaption>Premium shopping bag</figcaption></figure>
        <figure class="reveal"><div class="pm" style="background:linear-gradient(135deg,#f7f2ea,#e9dfcf);display:grid;place-items:center"><div style="width:38%;color:var(--gold);opacity:.7">${MONO}</div></div><figcaption>Ivory tissue paper</figcaption></figure>
      </div>
    </div></section>`;
  }

  function story() {
    return `
    <section class="page-head" style="padding-bottom:80px"><div class="wrap">
      <div style="width:84px;margin:0 auto 20px;color:var(--gold)">${MONO}</div>
      <span class="eyebrow gold">Our story</span><h1>Born to Become.</h1><p>Inspired by 10.29.2025</p>
    </div></section>
    <section class="section"><div class="wrap prose">
      <p class="lead reveal">AYAAN ZOHEB was inspired by the birth of my son, Ayaan Zoheb, on October 29, 2025.</p>
      <p class="reveal">More than a clothing brand, it represents ambition, purpose, family and the legacy we create for the next generation.</p>
      <p class="reveal">Our vision is to bring together timeless design, premium comfort and modern fashion through thoughtfully crafted everyday essentials for men and women.</p>
      <p class="reveal">We believe that greatness begins somewhere, and every generation deserves the opportunity to build something meaningful.</p>
      <p class="lead reveal">This is more than a name. This is the beginning of a legacy.</p>
      <p class="reveal" style="font:500 22px/1.4 var(--serif);letter-spacing:.24em;margin-top:40px">AYAAN ZOHEB.<br>BORN TO BECOME.</p>
    </div></section>
    <section class="section dark"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow">What we stand for</span><h2>Our values</h2></div></div>
      <div class="values">
        ${[['Family', 'Everything starts at home. The name on every piece is a reminder of who we build for.'], ['Ambition', 'Born to become — a promise to keep growing, improving and reaching further.'], ['Purpose', 'Fewer, better essentials designed with intention rather than trend.'], ['Legacy', 'Clothing built to last long enough to mean something to the next generation.']].map(([t, d]) => `<div class="value reveal"><h3>${t}</h3><p class="muted">${d}</p></div>`).join('')}
      </div>
    </div></section>
    <section class="section"><div class="wrap split">
      <div class="split-media reveal" style="aspect-ratio:4/5"><img src="${IMG}hero.webp" alt="AYAAN ZOHEB concept campaign" loading="lazy">${CONCEPT}</div>
      <div class="reveal"><span class="eyebrow">Where it begins</span><h2>Drop 001 — The Beginning</h2><p class="muted">Our first collection is a concept preview — a way to shape the brand together before the first piece is made.</p><a class="btn" href="#/collection/drop-001" style="margin-top:12px">Explore Drop 001</a></div>
    </div></section>
    ${packagingSection()}`;
  }

  function faq() {
    const qs = [
      ['Is this a real store?', 'Not yet. AYAAN ZOHEB is currently a concept preview created to test branding, clothing concepts, pricing and the shopping experience before any merchandise is manufactured. No orders are placed and no payments are collected.'],
      ['Are the products and prices final?', 'No. All products, colors, sizes and prices are illustrative placeholders and may change before launch.'],
      ['Are the photos real products?', 'No. Product and campaign images are AI-generated concept renders. They will be replaced with real product photography before launch.'],
      ['What fabrics will you use?', 'Fabric and care details shown on product pages are proposals only. Final composition will be confirmed with the manufacturer, and no certifications are claimed.'],
      ['What about shipping and returns?', 'Shipping methods, costs, delivery times and the returns policy are still to be determined and will be published before launch.'],
      ['When will production start?', 'Production timelines are to be determined. Join the newsletter preview to follow along.'],
      ['What is the 1029 Collection?', 'A future limited-edition capsule inspired by October 29, 2025, imagined as an annual release every October 29. It is a concept today.'],
      ['Does my bag or wishlist go anywhere?', 'Your bag and wishlist are saved only in this browser (local storage) so the demo feels real. Nothing is sent to a server.']
    ];
    return `<section class="page-head"><div class="wrap"><span class="eyebrow gold">Help</span><h1>Frequently asked</h1><p>Everything about this concept preview.</p></div></section>
    <section class="section"><div class="wrap faq" style="max-width:860px">${qs.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
  }

  function contact() {
    return `<section class="page-head"><div class="wrap"><span class="eyebrow gold">Contact</span><h1>Get in touch</h1><p>Questions about the brand, collaborations or Drop 001.</p></div></section>
    <section class="section"><div class="wrap split" style="align-items:start">
      <div>
        <span class="eyebrow">Concept preview</span><h2>Let’s build something meaningful.</h2>
        <p class="muted">Contact details will be published at launch. In the meantime, this form is a demonstration of the experience.</p>
        <div style="display:grid;gap:18px;margin-top:30px">
          <div><span class="eyebrow">Email</span><p style="margin:6px 0 0">To be announced</p></div>
          <div><span class="eyebrow">Social</span><p style="margin:6px 0 0">@ayaanzoheb (placeholder)</p></div>
          <div><span class="eyebrow">Based in</span><p style="margin:6px 0 0">United States</p></div>
        </div>
      </div>
      <form class="form panel" data-demo-form="contact">
        <label>Name<input required autocomplete="off"></label>
        <label>Email<input type="email" required autocomplete="off"></label>
        <label>Topic<select><option>General question</option><option>Collaborations</option><option>Press</option><option>Drop 001</option></select></label>
        <label>Message<textarea rows="5" required></textarea></label>
        <button class="btn">Send message</button>
        <p class="fine" style="margin:0">Demo only — messages are not sent or stored.</p>
      </form>
    </div></section>`;
  }

  function wishlist() {
    const list = wish.map(byId);
    return `<section class="page-head"><div class="wrap"><span class="eyebrow gold">Saved</span><h1>Your wishlist</h1><p>${list.length} saved piece${list.length === 1 ? '' : 's'} · stored in this browser</p></div></section>
    <section class="section"><div class="wrap">${list.length ? grid(list) : `<div class="empty"><h3>Nothing saved yet</h3><p class="muted">Tap the heart on any piece to save it here.</p><a class="btn" href="#/shop">Explore the collection</a></div>`}</div></section>`;
  }

  function checkout() {
    if (!cart.length) return `<section class="confirm wrap"><h1 style="font-size:48px">Your bag is empty</h1><p class="muted">Add a piece to try the demo checkout.</p><a class="btn" href="#/shop">Shop Drop 001</a></section>`;
    const t = totals();
    return `<div class="wrap"><div class="crumbs" style="padding-top:26px"><a href="#/">Home</a> / Demo checkout</div></div>
    <div class="wrap checkout">
      <div>
        <span class="eyebrow">Demonstration checkout</span><h1 style="font-size:clamp(40px,5vw,64px);font-weight:400">Review your order</h1>
        <div class="note" style="margin-bottom:28px">This is a simulated checkout. There are no payment or personal information fields, and no order will be submitted.</div>
        <h3 style="font-size:26px">Delivery preference <span class="prov">Demo</span></h3>
        <div class="radio-list" style="margin:14px 0 30px">
          <label><input type="radio" name="ship" checked> Standard shipping — rates TBD at launch</label>
          <label><input type="radio" name="ship"> Express shipping — rates TBD at launch</label>
        </div>
        <h3 style="font-size:26px">Packaging <span class="prov">Demo</span></h3>
        <div class="radio-list" style="margin:14px 0 30px">
          <label><input type="radio" name="pack" checked> Signature black box with ivory tissue</label>
          <label><input type="radio" name="pack"> Gift presentation with thank-you card</label>
        </div>
        <button class="btn gold block" id="placeOrder" style="padding:20px">Place demo order — ${money(t.total)}</button>
        <p class="fine" style="text-align:center;margin-top:10px">No payment is collected. No real order is placed.</p>
      </div>
      <aside class="panel" style="align-self:start">
        <h3 style="font-size:26px">Order summary</h3>
        ${cart.map(i => { const p = byId(i.id); return `<div class="line-item" style="grid-template-columns:64px 1fr"><img src="${IMG + p.images[0]}" alt="" style="width:64px"><div><h4>${esc(p.name)}</h4><div class="li-meta">${esc(i.color)} · ${i.size} · Qty ${i.qty}</div><strong style="font-size:14px">${money(p.price * i.qty)}</strong></div></div>`; }).join('')}
        <form class="promo" id="promoForm2"><input name="code" placeholder="Demo promo code" aria-label="Promo code" value="${promo || ''}"><button>Apply</button></form>
        <div class="promo-msg" id="promoMsg2">${promo ? esc(PROMOS[promo].label) : 'Try BEGINNING10 or LEGACY1029'}</div>
        <div class="totals" style="margin-top:10px">
          <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
          ${t.disc ? `<div><span>Promo (${t.pct}%)</span><span>−${money(t.disc)}</span></div>` : ''}
          <div><span>Shipping</span><span class="muted">TBD</span></div>
          <div><span>Tax</span><span class="muted">TBD</span></div>
          <div class="grand"><span>Total</span><span>${money(t.total)}</span></div>
        </div>
      </aside>
    </div>`;
  }

  function confirmation() {
    if (!lastOrder) return `<section class="confirm wrap"><h1 style="font-size:48px">No recent demo order</h1><a class="btn" href="#/shop">Shop Drop 001</a></section>`;
    return `<section class="confirm wrap">
      <div class="seal" style="color:var(--gold)">${MONO}</div>
      <span class="eyebrow">Simulated order confirmation</span>
      <h1 style="font-size:clamp(40px,6vw,72px);font-weight:400;margin-top:10px">Thank you for being part of our beginning.</h1>
      <div class="order-no">${lastOrder.no}</div>
      <p class="muted">${lastOrder.count} item${lastOrder.count === 1 ? '' : 's'} · ${money(lastOrder.total)} (demo total)</p>
      <p>Every legacy starts somewhere. Welcome to ours.</p>
      <p class="fine">This was a demonstration. No order was placed, no payment was taken and no personal information was collected.</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px"><a class="btn" href="#/">Back to home</a><a class="btn ghost" href="#/collection/1029">Discover 1029</a></div>
    </section>`;
  }

  function notFound() {
    return `<section class="confirm wrap"><span class="eyebrow">404</span><h1 style="font-size:56px;font-weight:400">This page hasn’t begun yet.</h1><a class="btn" href="#/">Return home</a></section>`;
  }

  /* ---------- Router ---------- */
  const TITLES = { '': 'Born to Become', shop: 'Shop', collections: 'Collections', story: 'Our Story', faq: 'FAQ', contact: 'Contact', wishlist: 'Wishlist', checkout: 'Demo Checkout', confirmation: 'Order Confirmation', packaging: 'Packaging' };
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const [a = '', b] = parts;
    let html;
    switch (a) {
      case '': html = home(); break;
      case 'shop': if (b !== shopState._last) { resetFilters(); shopState._last = b; } html = shop(b || 'all'); break;
      case 'product': html = product(b); break;
      case 'collections': html = collections(); break;
      case 'collection':
        if (b === '1029') html = ten29();
        else if (COLL_META[b]) { if ('c' + b !== shopState._last) { resetFilters(); shopState._last = 'c' + b; } html = shop('all', b); }
        else html = notFound();
        break;
      case 'packaging': html = `<section class="page-head"><div class="wrap"><span class="eyebrow gold">Brand experience</span><h1>Packaging</h1><p>Visual concepts for the AYAAN ZOHEB unboxing.</p></div></section>` + packagingSection(); break;
      case 'story': html = story(); break;
      case 'faq': html = faq(); break;
      case 'contact': html = contact(); break;
      case 'wishlist': html = wishlist(); break;
      case 'checkout': html = checkout(); break;
      case 'confirmation': html = confirmation(); break;
      default: html = notFound();
    }
    if (a !== 'product') document.title = `${TITLES[a] || (a === 'collection' ? 'Collection' : 'AYAAN ZOHEB')} | AYAAN ZOHEB`.replace('Born to Become | AYAAN ZOHEB', 'AYAAN ZOHEB | Born to Become');
    app.innerHTML = `<div class="page">${html}</div>`;
    window.scrollTo(0, 0);
    // nav state
    const cur = '#/' + parts.slice(0, 2).join('/');
    $$('.main-nav a').forEach(l => l.toggleAttribute('aria-current', l.getAttribute('href') === cur || (cur === '#/' && l.getAttribute('href') === '#/')));
    $$('.main-nav a[aria-current]').forEach(l => l.setAttribute('aria-current', 'page'));
    if (a === 'shop' || (a === 'collection' && COLL_META[b])) renderResults();
    if (a === 'product') initProduct();
    observe();
  }

  /* ---------- Reveal on scroll ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  function observe() { $$('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

  /* ---------- Search overlay ---------- */
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    const list = q ? P.filter(p => (p.name + ' ' + p.category + ' ' + p.collection + ' ' + p.desc).toLowerCase().includes(q)) : P.filter(p => p.featured);
    $('#searchResults').innerHTML = (q ? '' : '<p class="eyebrow" style="grid-column:1/-1;margin:0">Popular</p>') +
      (list.length ? list.map(p => `<a class="s-res" href="#/product/${p.id}" data-close><img src="${IMG + p.images[0]}" alt=""><span>${esc(p.name)}<small>${money(p.price)}</small></span></a>`).join('') : '<p class="muted">No results. Try “hoodie” or “tee”.</p>');
  }

  /* ---------- Global events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a, [data-close]'); if (!t) return;
    if (t.matches('[data-close]')) { closeAll(); }
    if (t.dataset.wish) { e.preventDefault(); toggleWish(t.dataset.wish); return; }
    if (t.dataset.quick) { quickAdd(t.dataset.quick); return; }
    if (t.dataset.qacolor) { $$('[data-qacolor]').forEach(x => x.setAttribute('aria-pressed', x === t)); $('#qaColor').textContent = t.dataset.qacolor; return; }
    if (t.dataset.qasize) { const c = $('[data-qacolor][aria-pressed="true"]').dataset.qacolor; closeAll(); addToCart(t.dataset.id, c, t.dataset.qasize); return; }
    if (t.dataset.q !== undefined) { const i = cart[+t.dataset.q]; i.qty = Math.max(1, Math.min(10, i.qty + +t.dataset.d)); saveCart(); renderDrawer(); return; }
    if (t.dataset.rm !== undefined) { cart.splice(+t.dataset.rm, 1); saveCart(); renderDrawer(); if (location.hash === '#/checkout') route(); return; }
    if (t.hasAttribute('data-open-search')) { lastFocus = t; $('#searchOv').classList.add('open'); $('#searchOv').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('open'); lock(true); renderSearch($('#searchInput').value); setTimeout(() => $('#searchInput').focus(), 60); return; }
    // shop filters
    if (t.dataset.g) { shopState.gender = t.dataset.g; $$('[data-g]').forEach(x => x.setAttribute('aria-pressed', x === t)); renderResults(); return; }
    if (t.dataset.f) { const s = shopState[t.dataset.f], v = t.dataset.v; s.has(v) ? s.delete(v) : s.add(v); t.setAttribute('aria-pressed', s.has(v)); renderResults(); return; }
    if (t.id === 'clearF' || t.id === 'clearF2') { resetFilters(); shopState.gender = 'all'; route(); return; }
    if (t.id === 'openFilters') { $('#filters').classList.add('open'); $('#scrim').classList.add('open'); lock(true); return; }
    if (t.id === 'placeOrder') {
      const tt = totals();
      lastOrder = { no: 'AZ-DEMO-' + Math.floor(100000 + Math.random() * 900000), total: tt.total, count: cart.reduce((s, i) => s + i.qty, 0) };
      cart = []; promo = null; store.set('promo', null); saveCart(); renderDrawer();
      location.hash = '#/confirmation'; return;
    }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'shopSearch') { shopState.q = e.target.value; renderResults(); }
    if (e.target.id === 'maxPrice') { shopState.max = +e.target.value; $('#maxOut').textContent = money(shopState.max); renderResults(); }
    if (e.target.id === 'searchInput') renderSearch(e.target.value);
  });
  document.addEventListener('change', e => { if (e.target.id === 'sort') { shopState.sort = e.target.value; renderResults(); } });
  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.id === 'promoForm' || f.id === 'promoForm2') {
      e.preventDefault();
      const err = applyPromo(f.code.value);
      renderDrawer(); if (location.hash === '#/checkout') route();
      if (err) { const m = $(f.id === 'promoForm' ? '#promoMsg' : '#promoMsg2'); if (m) m.textContent = err; }
      else if (promo) toast(`Demo code <b>${promo}</b> applied`);
      return;
    }
    if (f.dataset.demoForm) {
      e.preventDefault(); f.reset();
      toast(f.dataset.demoForm === 'newsletter' ? 'Thanks! <b>Demo only</b> — nothing was sent.' : 'Message received — <b>demo only</b>, nothing was sent.');
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  $('#scrim').onclick = closeAll;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeAll(); });
  $('#drawerClose').onclick = closeAll;
  $('#searchClose').onclick = closeAll;
  $('#bagBtn').onclick = () => { renderDrawer(); openDrawer(); };
  $('#menuBtn').onclick = () => { lastFocus = $('#menuBtn'); $('#mobileMenu').classList.add('open'); $('#mobileMenu').setAttribute('aria-hidden', 'false'); $('#menuBtn').setAttribute('aria-expanded', 'true'); lock(true); $('#menuClose').focus(); };
  $('#menuClose').onclick = closeAll;
  $$('#mobileMenu nav a').forEach(a => a.addEventListener('click', closeAll));
  window.addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 10), { passive: true });
  window.addEventListener('hashchange', () => { closeAll(); route(); });

  $('#year').textContent = new Date().getFullYear();
  updateBadges(); renderDrawer(); route();
})();

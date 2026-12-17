/* Mad Square — shared pieces every page uses:
   the header with the year ribbon, the footer, the bag, seasons and product cards. */
(function () {
  const MS = window.MS;
  const SEASONS = ['winter', 'spring', 'summer', 'fall'];

  // ---------- small helpers ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = (p) => (p == null ? 'Price on request' : '$' + Number(p).toLocaleString('en-US'));
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage can be off; the bag then lasts for this page only */ } }
  };
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- seasons ----------
  function todaySeason() {
    const m = new Date().getMonth();
    return [11, 0, 1].includes(m) ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall';
  }
  function currentSeason() { return document.documentElement.dataset.season || todaySeason(); }
  function setSeason(s) {
    document.documentElement.dataset.season = s;
    try { sessionStorage.setItem('ms-season', s); } catch (e) { /* fine */ }
    document.querySelectorAll('.sky-layer').forEach((l) => l.classList.toggle('on', l.dataset.s === s));
    document.dispatchEvent(new CustomEvent('ms:season', { detail: s }));
  }
  const inSeason = (p, s) => p.seasons === 'all' || p.seasons.includes(s || currentSeason());
  const nextSeasonFor = (p) => {
    if (p.seasons === 'all') return null;
    const i = SEASONS.indexOf(currentSeason());
    for (let k = 1; k <= 4; k++) { const s = SEASONS[(i + k) % 4]; if (p.seasons.includes(s)) return MS.seasons[s].label; }
    return null;
  };
  function yearPct() {
    const t = new Date(); const start = new Date(t.getFullYear(), 0, 1);
    return Math.min(99.5, (t - start) / 86400000 / 365 * 100).toFixed(1) + '%';
  }

  // ---------- lookups ----------
  const product = (id) => MS.products.find((p) => p.id === id);
  const corner = (id) => (id === 'holiday' ? MS.holiday : MS.corners.find((c) => c.id === id));

  // ---------- bag ----------
  const BAG = 'madsquare-bag';
  const bag = {
    items() { return store.get(BAG, []).filter((i) => product(i.id)); },
    count() { return bag.items().reduce((n, i) => n + i.qty, 0); },
    add(id, size) {
      const items = bag.items();
      const found = items.find((i) => i.id === id && (i.size || '') === (size || ''));
      if (found) found.qty += 1; else items.push({ id, size: size || '', qty: 1 });
      store.set(BAG, items); bag.refresh(true);
    },
    remove(index) { const items = bag.items(); items.splice(index, 1); store.set(BAG, items); bag.refresh(false); },
    clear() { store.set(BAG, []); bag.refresh(false); },
    linePrice(i) {
      const p = product(i.id);
      if (p.sizes && i.size) { const s = p.sizes.find((x) => x[0] === i.size); return s ? s[1] : p.price; }
      return p.price;
    },
    refresh(bump) {
      const link = document.querySelector('.bag-link');
      if (!link) return;
      const n = bag.count();
      link.querySelector('.bag-count').textContent = 'Bag (' + n + ')';
      link.classList.toggle('has-items', n > 0);
      if (bump && !reduceMotion()) { link.classList.remove('bump'); void link.offsetWidth; link.classList.add('bump'); }
    }
  };

  // ---------- logo ----------
  const markSVG = (fill, hole, size) =>
    `<svg viewBox="20 20 260 360" width="${size || 22}" height="${Math.round((size || 22) * 1.385)}" aria-hidden="true"><path d="M30 30H270V370H90L30 250Z" fill="${fill}"/><circle cx="88" cy="312" r="24" fill="${hole}"/></svg>`;

  // ---------- park map ----------
  const parkSVG = (opts) => {
    const o = Object.assign({ fill: '#FFFFFF', stroke: '#0E4D2E', paths: '#E4E9E2', streets: false }, opts || {});
    const streets = o.streets ? `<g font-family="Instrument Sans, sans-serif" font-size="9" fill="#5A6B60"><text x="150" y="22" text-anchor="middle">East 26th Street</text><text x="180" y="391" text-anchor="middle">East 23rd Street</text><text x="12" y="140" transform="rotate(-90 12 140)" text-anchor="middle">Fifth Avenue</text><text x="288" y="200" transform="rotate(90 288 200)" text-anchor="middle">Madison Avenue</text><text x="40" y="330" transform="rotate(63 40 330)" text-anchor="middle">Broadway</text></g>` : '';
    return `<svg class="base" viewBox="0 0 300 400" aria-hidden="true"><path d="M30 30H270V370H90L30 250Z" fill="${o.fill}" stroke="${o.stroke}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="153" cy="205" rx="98" ry="138" fill="none" stroke="${o.paths}" stroke-width="7"/><path d="M30 30 L92 110 M270 30 L214 110 M30 250 L80 260 M270 330 L232 290 M153 67 L153 30 M153 343 L153 370" stroke="${o.paths}" stroke-width="7" fill="none"/>${streets}</svg>`;
  };

  // ---------- product cards ----------
  function media(p, eager) {
    if (p.img) return `<img src="assets/img/products/${p.img}.jpg" alt="${esc(p.title)}" loading="${eager ? 'eager' : 'lazy'}" width="600" height="750">`;
    const [words, from, to, ink] = p.tile;
    return `<div class="tile" style="background:linear-gradient(160deg,${from},${to});color:${ink}">${esc(words)}</div>`;
  }
  function card(p) {
    const c = corner(p.corner);
    const on = inSeason(p);
    const badge = on ? (p.seasons === 'all' ? '' : '<span class="badge">In season</span>') : `<span class="badge off">Back in ${esc((nextSeasonFor(p) || '').toLowerCase())}</span>`;
    return `<a class="card${on ? '' : ' off-season'}" href="product.html?id=${encodeURIComponent(p.id)}"><div class="card-media">${media(p)}${badge}</div><div class="card-row"><span>${esc(p.title)}</span><span>${price(p.price)}</span></div><div class="card-seller">${esc(c ? c.seller : '')}</div></a>`;
  }

  // ---------- header and footer ----------
  const NAV = [['shop', 'shop.html', 'Shop'], ['corners', 'corner.html', 'Corners'], ['sound', 'sound-map.html', 'Sound map'], ['screen', 'on-screen.html', 'On screen'], ['about', 'about.html', 'About']];
  function renderHeader() {
    const el = document.getElementById('site-header');
    if (!el) return;
    const page = document.body.dataset.page;
    el.outerHTML = `<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href="index.html" aria-label="Mad Square home">${markSVG('#0E4D2E', '#FFFFFF', 22)}<span class="brand-word">Mad Square</span></a>
    <nav class="main-nav" aria-label="Main">${NAV.map(([k, href, label]) => `<a href="${href}"${k === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="header-tools">
      <a class="icon-link" href="shop.html" aria-label="Browse all listings"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></a>
      <a class="bag-link" href="bag.html"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg><span class="bag-count">Bag (0)</span></a>
    </div>
  </div>
  <div class="year-ribbon" title="The year in the park. The dot is today."><span class="today" style="left:${yearPct()}"></span></div>
</header>`;
    bag.refresh(false);
  }
  function renderFooter() {
    const el = document.getElementById('site-footer');
    if (!el) return;
    el.outerHTML = `<footer class="site-footer">
  <div class="wrap">
    <div class="cols">
      <div style="max-width:380px;display:flex;flex-direction:column;gap:16px">
        <a class="brand" href="index.html" style="color:#fff">${markSVG('#F5C6D6', '#0C2318', 20)}<span class="brand-word" style="font-size:24px">Mad Square</span></a>
        <p style="margin:0;font-size:15px">Madison Square Park, sold piece by piece by the people in it. Nothing is actually for sale.</p>
      </div>
      <div class="footer-links">
        <nav aria-label="Shop links"><strong>Shop</strong><a href="shop.html">All listings</a><a href="corner.html">Corners</a><a href="sound-map.html">Sound map</a><a href="bag.html">Your bag</a></nav>
        <nav aria-label="Help links"><strong>Help</strong><a href="shipping.html">Shipping and pickup</a><a href="returns.html">Returns</a><a href="faq.html">Questions</a><a href="terms.html">Terms and privacy</a></nav>
        <nav aria-label="Project links"><strong>Project</strong><a href="about.html">About</a><a href="on-screen.html">On screen</a><a href="sudoku.html">Shade Sudoku</a></nav>
      </div>
    </div>
    <p class="legal">Mad Square is an independent art project by Cara Kwon. It isn't affiliated with Madison Square Park, its conservancy or the City of New York.</p>
  </div>
</footer>`;
  }

  window.MSite = { esc, price, store, reduceMotion, todaySeason, currentSeason, setSeason, inSeason, nextSeasonFor, product, corner, bag, markSVG, parkSVG, media, card, SEASONS };

  renderHeader();
  renderFooter();
  document.querySelectorAll('.sky-layer').forEach((l) => l.classList.toggle('on', l.dataset.s === currentSeason()));
  window.addEventListener('storage', (e) => { if (e.key === BAG) bag.refresh(false); });
})();

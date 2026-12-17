/* Product page: one listing, its sizes, add to bag and the bag drawer. */
(function () {
  const { esc, price, product, corner, inSeason, nextSeasonFor, bag, card, media } = window.MSite;
  const MS = window.MS;
  const main = document.getElementById('product');
  const p = product(new URLSearchParams(location.search).get('id'));

  if (!p) {
    main.innerHTML = `<div style="padding:80px 0;display:flex;flex-direction:column;gap:20px;align-items:flex-start"><h1>This listing has left the park.</h1><p class="lead">It may have been bought, blown away or reclaimed by pigeons.</p><a class="btn btn-primary" href="shop.html">Browse all listings</a></div>`;
    return;
  }

  const c = corner(p.corner);
  const on = inSeason(p);
  let size = p.sizes ? p.sizes[0][0] : '';
  document.title = p.title + ' — Mad Square';

  const crops = ['50% 50%', '0% 30%', '100% 80%'];
  const gallery = p.img
    ? `<img id="main-img" src="assets/img/products/${p.img}.jpg" alt="${esc(p.title)}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px">
       <div style="display:flex;gap:12px">${crops.map((pos, i) => `<button type="button" class="thumb" data-pos="${pos}" aria-label="Show photo ${i + 1}" aria-pressed="${i === 0}" style="flex:1;padding:0;border:2px solid ${i === 0 ? 'var(--green)' : 'transparent'};border-radius:14px;overflow:hidden;cursor:pointer;background:none"><img src="assets/img/products/${p.img}.jpg" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;object-position:${pos}"></button>`).join('')}</div>`
    : `<div style="aspect-ratio:1;border-radius:18px;overflow:hidden">${media(p)}</div>`;

  const sizeLabel = () => (p.sizes ? p.sizes.find((s) => s[0] === size) : null);
  const currentPrice = () => (sizeLabel() ? sizeLabel()[1] : p.price);
  const addLabel = () => {
    if (!on) return 'Back in ' + (nextSeasonFor(p) || '').toLowerCase();
    if (currentPrice() == null) return 'Ask ' + c.seller.replace(/^The /, 'the ');
    return 'Add to bag';
  };

  const others = MS.products.filter((o) => o.id !== p.id && o.corner !== p.corner && inSeason(o)).slice(0, 4);

  main.innerHTML = `
  <nav aria-label="Breadcrumb" class="small muted" style="display:flex;gap:8px;flex-wrap:wrap"><a href="shop.html" style="color:var(--stone)">Shop</a><span aria-hidden="true">/</span><a href="${p.corner === 'holiday' ? 'shop.html?c=holiday' : 'corner.html?c=' + p.corner}" style="color:var(--stone)">${esc(c.name)}</a><span aria-hidden="true">/</span><span>${esc(p.title)}</span></nav>
  <div style="display:flex;flex-wrap:wrap;gap:56px;align-items:flex-start;margin-top:28px">
    <div style="flex:1 1 480px;min-width:0;display:flex;flex-direction:column;gap:12px">${gallery}</div>
    <div style="flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:20px">
      <a href="${p.corner === 'holiday' ? 'shop.html?c=holiday' : 'corner.html?c=' + p.corner}" style="display:flex;align-items:center;gap:10px;font-weight:600;font-size:15px;text-decoration:none"><span class="dot" style="background:${c.color || '#FFD27A'}"></span>${esc(c.seller)}</a>
      <h1 style="font-size:clamp(40px,4.5vw,56px)">${esc(p.title)}</h1>
      <span class="serif" style="font-size:32px" id="price">${price(currentPrice())}</span>
      <p class="lead" style="font-size:17px">${esc(p.blurb)}</p>
      ${p.sizes ? `<fieldset style="border:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px"><legend style="font-weight:600;font-size:15px;margin-bottom:10px">Size</legend>${p.sizes.map((s, i) => `<button type="button" class="size" data-size="${esc(s[0])}" aria-pressed="${i === 0}" style="display:flex;justify-content:space-between;align-items:center;min-height:52px;padding:0 18px;border-radius:12px;border:${i === 0 ? '2px solid var(--green)' : '1px solid #C9D3CB'};background:${i === 0 ? 'var(--fog)' : '#fff'};cursor:pointer;font-size:16px;text-align:left"><span>${esc(s[0])}</span><span class="muted">${price(s[1])}</span></button>`).join('')}</fieldset>` : ''}
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary" id="add" style="flex:2 1 220px" ${on ? '' : 'disabled'}>${addLabel()}</button>
        <button type="button" class="btn btn-outline" id="offer" style="flex:1 1 160px">Make an offer</button>
      </div>
      <p class="small muted" id="offer-note" aria-live="polite" style="margin:0"></p>
      ${p.corner === 'holiday' ? '' : `<a href="sound-map.html?c=${p.corner}" style="display:flex;align-items:center;gap:14px;background:var(--fog);border-radius:16px;padding:12px 18px 12px 12px;text-decoration:none;color:var(--ink)"><span style="width:44px;height:44px;border-radius:50%;background:var(--green);display:flex;align-items:center;justify-content:center;flex:none"><svg width="14" height="14" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span><span style="display:flex;flex-direction:column"><strong style="font-size:15px">Hear where it's from</strong><span class="small muted">${esc(c.name)}, on the sound map</span></span></a>`}
      <div style="border-top:1px solid var(--line)">
        <details open><summary style="font-size:20px">Details<svg class="pm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><p style="margin:12px 0 0;color:var(--ink-soft);font-size:16px;line-height:1.7">${esc(p.description)}</p></details>
        <details><summary style="font-size:20px">Pickup<svg class="pm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><p style="margin:12px 0 0;color:var(--ink-soft);font-size:16px">Pickup only, at ${esc(c.name === 'The Holiday Tree' ? 'the holiday tree' : 'the ' + c.name.replace(/^The /, ''))}. <a href="shipping.html">How pickup works</a></p></details>
        <details><summary style="font-size:20px">Returns<svg class="pm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><p style="margin:12px 0 0;color:var(--ink-soft);font-size:16px">Return it to the exact spot you found it. <a href="returns.html">Read the returns policy</a></p></details>
      </div>
    </div>
  </div>
  <section style="margin-top:80px;display:flex;flex-direction:column;gap:24px" aria-labelledby="also-title">
    <h2 id="also-title" style="font-size:40px">Goes well with</h2>
    <div class="grid">${others.map(card).join('')}</div>
  </section>`;

  // Photo crops
  main.querySelectorAll('.thumb').forEach((t) => t.addEventListener('click', () => {
    main.querySelectorAll('.thumb').forEach((x) => { x.setAttribute('aria-pressed', 'false'); x.style.borderColor = 'transparent'; });
    t.setAttribute('aria-pressed', 'true'); t.style.borderColor = 'var(--green)';
    document.getElementById('main-img').style.objectPosition = t.dataset.pos;
  }));

  // Sizes
  main.querySelectorAll('.size').forEach((b) => b.addEventListener('click', () => {
    size = b.dataset.size;
    main.querySelectorAll('.size').forEach((x) => { const sel = x === b; x.setAttribute('aria-pressed', String(sel)); x.style.border = sel ? '2px solid var(--green)' : '1px solid #C9D3CB'; x.style.background = sel ? 'var(--fog)' : '#fff'; });
    document.getElementById('price').textContent = price(currentPrice());
    document.getElementById('add').textContent = addLabel();
  }));

  // Offers are always "being considered"
  document.getElementById('offer').addEventListener('click', () => {
    document.getElementById('offer-note').textContent = 'Your offer went to ' + c.seller.replace(/^The /, 'the ') + '. They are thinking about it. They will be thinking about it for a while.';
  });

  // Add to bag + drawer
  const drawer = document.getElementById('drawer');
  const scrim = document.getElementById('scrim');
  const openDrawer = (open) => {
    drawer.classList.toggle('open', open); scrim.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) document.getElementById('close-drawer').focus();
  };
  document.getElementById('add').addEventListener('click', () => {
    if (!on) return;
    if (currentPrice() == null) { document.getElementById('offer-note').textContent = 'Some things only have a price if you have to ask. ' + c.seller + ' will get back to you.'; return; }
    bag.add(p.id, size);
    const qty = bag.items().filter((i) => i.id === p.id && i.size === size).reduce((n, i) => n + i.qty, 0);
    document.getElementById('drawer-line').innerHTML = `<div style="width:88px;height:88px;border-radius:12px;overflow:hidden;flex:none">${media(p)}</div><div style="flex:1;display:flex;flex-direction:column;gap:4px"><strong>${esc(p.title)}</strong><span class="small muted">${esc((size ? size + ', ' : '') + 'quantity ' + qty)}</span></div><span class="serif" style="font-size:22px">${price(currentPrice())}</span>`;
    document.getElementById('drawer-note').textContent = 'Pickup only, in the park. Bring a blanket.';
    document.getElementById('add').textContent = 'Add another';
    openDrawer(true);
  });
  ['close-drawer', 'keep-shopping'].forEach((id) => document.getElementById(id).addEventListener('click', () => openDrawer(false)));
  scrim.addEventListener('click', () => openDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) openDrawer(false); });
})();

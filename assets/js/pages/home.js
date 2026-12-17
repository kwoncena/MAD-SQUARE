/* Homepage: logo intro, season switch, in-season shelf, corners. */
(function () {
  const { esc, setSeason, currentSeason, inSeason, card, parkSVG, reduceMotion, SEASONS } = window.MSite;
  const MS = window.MS;

  // Logo intro: once per visit, never with Reduce Motion on.
  const intro = document.getElementById('intro');
  let seen = false;
  try { seen = sessionStorage.getItem('ms-intro') === '1'; } catch (e) { /* fine */ }
  if (!seen && !reduceMotion()) {
    const t = new Date(); const start = new Date(t.getFullYear(), 0, 1);
    document.getElementById('intro-today').style.left = Math.min(99.5, (t - start) / 86400000 / 365 * 100).toFixed(1) + '%';
    intro.hidden = false;
    document.body.style.overflow = 'hidden';
    // Counted as seen as soon as it starts, so leaving or refreshing mid-way never replays it.
    try { sessionStorage.setItem('ms-intro', '1'); } catch (e) { /* fine */ }
    const finish = () => {
      intro.classList.add('done');
      document.body.style.overflow = '';
      setTimeout(() => { intro.hidden = true; }, 520);
    };
    const timer = setTimeout(finish, 4300);
    document.getElementById('skip-intro').addEventListener('click', () => { clearTimeout(timer); finish(); });
  }

  const ART = {
    spring: ['assets/img/products/redbud.jpg', 'A redbud tree in bloom, cut into the shape of the park'],
    summer: ['assets/img/products/grass.jpg', 'Park grass, cut into the shape of the park'],
    fall: ['assets/img/products/fallen-leaf.jpg', 'A fallen leaf, cut into the shape of the park']
  };
  const LIGHTS = [[150, 80, 5], [135, 115, 4], [165, 115, 4], [120, 150, 4], [150, 150, 5], [180, 150, 4], [105, 185, 4], [135, 185, 4], [165, 185, 4], [195, 185, 4], [90, 220, 4], [120, 220, 5], [150, 220, 4], [180, 220, 5], [210, 220, 4], [150, 262, 6]];

  function renderHero() {
    const s = currentSeason();
    const d = MS.seasons[s];
    document.getElementById('hero-title').textContent = d.headline;
    document.getElementById('hero-sub').textContent = d.sub;
    document.getElementById('hero-cta').textContent = 'Shop ' + d.label.toLowerCase();
    document.getElementById('season-switch').innerHTML = SEASONS.map((k) => `<button type="button" data-s="${k}" aria-pressed="${k === s}">${MS.seasons[k].label}</button>`).join('');
    const art = s === 'winter'
      ? `<svg viewBox="20 20 260 360" role="img" aria-label="The park's outline as a price tag, strung with lights" style="display:block;width:100%;height:auto"><path d="M30 30H270V370H90L30 250Z" fill="#0A1626" stroke="#FFD27A" stroke-width="2"/><g fill="#FFD27A">${LIGHTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="88" cy="312" r="22" fill="#12233A" stroke="#FFD27A" stroke-width="2"/></svg>`
      : `<img class="tag-photo" src="${ART[s][0]}" alt="${ART[s][1]}">`;
    document.getElementById('hero-art').innerHTML = art + `<div class="price-tag-label"><span>Madison Square Park, ${d.label.toLowerCase()} edition</span><span>Price on request</span></div>`;
    document.getElementById('season-shelf-title').textContent = 'In season: ' + d.label.toLowerCase();
    const seasonal = MS.products.filter((p) => p.seasons !== 'all' && inSeason(p, s));
    const always = MS.products.filter((p) => p.seasons === 'all');
    document.getElementById('season-shelf').innerHTML = seasonal.concat(always).slice(0, 4).map(card).join('');
    document.getElementById('sound-note').textContent = d.sound + ' Walk a little figure through the park and each crowd gets louder as you get close.';
  }

  document.getElementById('season-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (b) { setSeason(b.dataset.s); renderHero(); }
  });

  // Corners: a small map with a colored dot per corner, and the list of shops.
  document.getElementById('corner-map').innerHTML = parkSVG() + MS.corners.map((c) =>
    `<span class="dot" style="position:absolute;left:${c.x / 3}%;top:${c.y / 4}%;width:${c.id === 'oval' ? 70 : 44}px;height:${c.id === 'oval' ? 70 : 44}px;transform:translate(-50%,-50%);background:${c.color}"></span>`).join('');
  document.getElementById('corner-list').innerHTML = MS.corners.map((c) => {
    const items = MS.products.filter((p) => p.corner === c.id).slice(0, 2).map((p) => p.title.replace(', forever', '')).join(', ');
    return `<li><span class="dot" style="background:${c.color}"></span><div style="flex:1;display:flex;flex-direction:column;gap:4px"><span class="serif" style="font-size:28px">${esc(c.name)}</span><span class="small muted">Sold by ${esc(c.seller.replace(/^The /, 'the '))}. ${esc(items)}.</span></div><a href="corner.html?c=${c.id}" style="font-weight:600;font-size:15px">Visit shop</a></li>`;
  }).join('');

  renderHero();
})();

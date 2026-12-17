/* Corner shop: one crowd's storefront. */
(function () {
  const { esc, corner, card, parkSVG, currentSeason } = window.MSite;
  const MS = window.MS;
  const id = new URLSearchParams(location.search).get('c') || 'dog';
  const c = corner(id) || MS.corners[0];
  const list = MS.products.filter((p) => p.corner === c.id);
  document.title = c.seller + ' — Mad Square';

  const nav = MS.corners.map((k) => [k.id, k.name]);
  if (currentSeason() === 'winter' || c.id === 'holiday') nav.push(['holiday', 'Holiday pop-up']);
  document.getElementById('corner-nav').innerHTML = nav.map(([k, name]) =>
    `<a class="chip" href="corner.html?c=${k}"${k === c.id ? ' aria-current="page"' : ''}>${esc(name)}</a>`).join('');

  const map = c.x == null ? '' : `<div class="map" style="width:210px;flex:none" role="img" aria-label="${esc(c.name)}, highlighted on the park map">${parkSVG({ stroke: '#0C2318', paths: '#EEDDE3' })}<span style="position:absolute;left:${c.x / 3}%;top:${c.y / 4}%;width:46px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:var(--green)"></span></div>`;
  document.getElementById('banner').innerHTML = `<div style="background:${c.id === 'holiday' ? 'linear-gradient(160deg,#12233A,#2E4A66)' : 'var(--petal)'};color:${c.id === 'holiday' ? '#fff' : 'var(--ink)'};border-radius:28px;padding:clamp(28px,5vw,56px);display:flex;flex-wrap:wrap;gap:48px;align-items:center">
    <div style="flex:1 1 420px;min-width:0;display:flex;flex-direction:column;gap:20px">
      <span style="font-weight:500;font-size:15px">${esc(c.where)}</span>
      <h1 style="font-size:clamp(48px,6vw,80px)">${esc(c.seller)}</h1>
      <p style="margin:0;font-size:18px;max-width:520px">${esc(c.blurb)}</p>
      ${c.x == null ? '' : `<a class="btn" href="sound-map.html?c=${c.id}" style="align-self:flex-start;background:var(--ink);color:#fff;padding-left:8px"><span style="width:40px;height:40px;border-radius:50%;background:var(--petal);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="var(--ink)" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span>Listen to ${esc(c.name.replace(/^The /, 'the '))}</a>`}
    </div>${map}</div>`;
  document.getElementById('list-title').textContent = 'For sale at ' + c.name.replace(/^The /, 'the ');
  document.getElementById('list-count').textContent = list.length === 1 ? '1 listing' : list.length + ' listings';
  document.getElementById('list').innerHTML = list.map(card).join('');
  document.getElementById('hear').textContent = c.hear + (c.x == null ? '' : ' Walk closer on the sound map and it gets louder.');
})();

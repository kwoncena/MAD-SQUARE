/* Shop: every listing, filtered by corner and season. */
(function () {
  const { inSeason, card, currentSeason } = window.MSite;
  const MS = window.MS;
  const params = new URLSearchParams(location.search);
  const state = {
    corner: params.get('c') || 'all',
    seasonOnly: params.get('season') === 'now',
    sort: 'featured'
  };
  const corners = [['all', 'All corners']].concat(MS.corners.map((c) => [c.id, c.name]));
  if (currentSeason() === 'winter') corners.push(['holiday', 'Holiday pop-up']);

  function render() {
    document.getElementById('corner-chips').innerHTML = corners.map(([id, name]) =>
      `<button type="button" class="chip" data-c="${id}" aria-pressed="${state.corner === id}">${name}</button>`).join('');
    const label = MS.seasons[currentSeason()].label.toLowerCase();
    const seasonBtn = document.getElementById('season-only');
    seasonBtn.textContent = 'Only what is in season this ' + label;
    seasonBtn.setAttribute('aria-pressed', String(state.seasonOnly));

    let list = MS.products.filter((p) => (state.corner === 'all' || p.corner === state.corner) && (!state.seasonOnly || inSeason(p)));
    const val = (p) => (p.price == null ? Infinity : p.price);
    if (state.sort === 'low') list.sort((a, b) => val(a) - val(b));
    else if (state.sort === 'high') list.sort((a, b) => val(b) - val(a));
    else list.sort((a, b) => Number(inSeason(b)) - Number(inSeason(a)));
    document.getElementById('count').textContent = list.length === 1 ? '1 listing' : list.length + ' listings';
    document.getElementById('results').innerHTML = list.length ? list.map(card).join('') : '<p class="lead">Nothing here this season. Try another corner, or check back when the season turns.</p>';
  }

  document.getElementById('corner-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) { state.corner = b.dataset.c; render(); }
  });
  document.getElementById('season-only').addEventListener('click', () => { state.seasonOnly = !state.seasonOnly; render(); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  render();
})();

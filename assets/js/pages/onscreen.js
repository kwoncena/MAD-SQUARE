/* The park on screen: pins for real film and TV scenes, each linking to the sound map at that spot. */
(function () {
  const { esc, parkSVG } = window.MSite;
  const MS = window.MS;
  let sel = MS.films[0].id;
  const map = document.getElementById('film-map');

  function render() {
    map.innerHTML = parkSVG({ streets: true }) + MS.films.map((f) =>
      `<button type="button" class="pin" data-id="${f.id}" aria-pressed="${f.id === sel}" aria-label="${esc(f.title + ', ' + f.year)}" style="left:${f.x / 3}%;top:${f.y / 4}%"><span style="border-radius:${f.kind === 'Film' ? '50%' : '6px'}"><svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span></button>`).join('');
    const f = MS.films.find((x) => x.id === sel);
    document.getElementById('film-meta').textContent = f.kind + ', ' + f.year;
    document.getElementById('film-title').textContent = f.title;
    document.getElementById('film-scene').textContent = f.scene;
    document.getElementById('film-where').textContent = f.where;
    document.getElementById('film-listen').href = 'sound-map.html?x=' + f.x + '&y=' + f.y;
  }
  map.addEventListener('click', (e) => {
    const b = e.target.closest('.pin');
    if (b) { sel = b.dataset.id; render(); map.querySelector(`.pin[data-id="${sel}"]`).focus(); }
  });
  document.getElementById('titles').innerHTML = MS.films.concat(MS.extraTitles).map((f) =>
    `<li><span class="serif" style="font-size:22px">${esc(f.title)}</span><span>${f.year}</span><span class="muted">${esc(f.kind)}</span><span style="color:var(--ink-soft)">${esc(f.where)}</span></li>`).join('');
  render();
})();

/* Sound map: walk a figure through the park; each recording gets louder as you get close.
   Recordings sit where MS.sounds says (assets/js/data.js). Nothing plays until you press Start. */
(function () {
  const { esc, parkSVG, currentSeason } = window.MSite;
  const MS = window.MS;
  const R = 62; // how far (in map units) a recording carries
  const mix = MS.seasons[currentSeason()].mix || {};
  const params = new URLSearchParams(location.search);
  const startCorner = MS.corners.find((c) => c.id === params.get('c'));
  const pos = {
    x: Number(params.get('x')) || (startCorner ? startCorner.x + 12 : 84),
    y: Number(params.get('y')) || (startCorner ? startCorner.y + 12 : 226)
  };
  let soundOn = false;

  // Build the map: park, a glow per corner, faint dots for each recording, the walker.
  const map = document.getElementById('map');
  map.innerHTML = parkSVG({ fill: '#0A3D24', stroke: '#5E8C6E', paths: '#1F6140' })
    + MS.corners.map((c) => `<span class="zone-glow" data-c="${c.id}" style="left:${c.x / 3}%;top:${c.y / 4}%;opacity:.08"></span><span class="zone-label" style="left:${c.x / 3}%;top:${c.y / 4}%">${esc(c.name)}</span>`).join('')
    + MS.sounds.map((s) => `<span class="rec-dot" style="left:${s.x / 3}%;top:${s.y / 4}%"></span>`).join('')
    + '<span class="walker" id="walker"></span>';
  const walker = document.getElementById('walker');

  // One audio element per recording, created only when sound is switched on.
  const voices = MS.sounds.map((s) => ({ s, audio: null, vol: 0, target: 0 }));
  function ensureAudio(v) {
    if (!v.audio) { v.audio = new Audio('assets/sounds/' + v.s.file); v.audio.loop = true; v.audio.preload = 'none'; v.audio.volume = 0; }
    return v.audio;
  }

  function levels() {
    const zone = {};
    voices.forEach((v) => {
      const lv = Math.max(0, 1 - Math.hypot(v.s.x - pos.x, v.s.y - pos.y) / R) * (mix[v.s.corner] || 1);
      v.target = Math.min(1, lv);
      zone[v.s.corner] = Math.max(zone[v.s.corner] || 0, v.target);
    });
    return zone;
  }

  function render() {
    walker.style.left = pos.x / 3 + '%';
    walker.style.top = pos.y / 4 + '%';
    const zone = levels();
    document.querySelectorAll('.zone-glow').forEach((g) => { g.style.opacity = (0.08 + (zone[g.dataset.c] || 0) * 0.62).toFixed(2); });
    const top = MS.corners.reduce((a, c) => ((zone[c.id] || 0) > (zone[a.id] || 0) ? c : a), MS.corners[0]);
    const quiet = (zone[top.id] || 0) < 0.05;
    document.getElementById('now-name').textContent = quiet ? 'Just the city' : top.name;
    document.getElementById('now-desc').textContent = quiet ? 'Traffic on Fifth Avenue and a bus braking on 23rd Street. Walk toward a corner.' : top.seller + ': ' + top.hear.charAt(0).toLowerCase() + top.hear.slice(1);
    const shop = document.getElementById('now-shop');
    shop.hidden = quiet; shop.href = 'corner.html?c=' + top.id;
    document.getElementById('mix').innerHTML = MS.corners.map((c) => {
      const pct = Math.round((zone[c.id] || 0) * 100);
      return `<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 44px;gap:14px;align-items:center;font-size:14px"><span>${esc(c.name)}</span><span class="meter"><span style="width:${pct}%"></span></span><span style="text-align:right;color:#D3E2D7">${pct ? pct + '%' : 'far'}</span></div>`;
    }).join('');
    document.getElementById('eq').classList.toggle('paused', !soundOn || quiet);
    if (soundOn) voices.forEach((v) => { if (v.target > 0.01) { const a = ensureAudio(v); if (a.paused) a.play().catch(() => {}); } });
  }

  // Fade each recording toward its target volume, then pause the silent ones.
  function tick() {
    voices.forEach((v) => {
      const goal = soundOn ? v.target : 0;
      v.vol += (goal - v.vol) * 0.12;
      if (Math.abs(goal - v.vol) < 0.002) v.vol = goal;
      if (v.audio) {
        v.audio.volume = Math.max(0, Math.min(1, v.vol));
        if (v.vol === 0 && !v.audio.paused) v.audio.pause();
      }
    });
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function walkTo(x, y) { pos.x = Math.max(36, Math.min(264, x)); pos.y = Math.max(36, Math.min(364, y)); render(); }
  map.addEventListener('click', (e) => {
    if (e.detail === 0) return; // keyboard "click": arrow keys move instead
    const r = map.getBoundingClientRect();
    walkTo((e.clientX - r.left) / r.width * 300, (e.clientY - r.top) / r.height * 400);
  });
  // Walking: the on-screen keys, the arrow keys and W A S D all do the same thing, anywhere on the page.
  const STEP = { up: [0, -20], down: [0, 20], left: [-20, 0], right: [20, 0] };
  // Keys are read by where they sit on the keyboard (e.code), so W A S D works on any layout or input language.
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyA: 'left', KeyS: 'down', KeyD: 'right' };
  const BY_LETTER = { w: 'up', a: 'left', s: 'down', d: 'right', arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right' };
  const dirOf = (e) => KEYS[e.code] || BY_LETTER[(e.key || '').toLowerCase()];
  const step = (dir) => walkTo(pos.x + STEP[dir][0], pos.y + STEP[dir][1]);
  const capFor = (dir) => document.querySelector(`.key[data-dir="${dir}"]`);
  document.querySelectorAll('.key').forEach((b) => b.addEventListener('click', () => step(b.dataset.dir)));
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    const dir = dirOf(e);
    if (!dir) return;
    e.preventDefault();
    step(dir);
    capFor(dir).classList.add('down');
  });
  document.addEventListener('keyup', (e) => {
    const dir = dirOf(e);
    if (dir) capFor(dir).classList.remove('down');
  });
  window.addEventListener('blur', () => document.querySelectorAll('.key.down').forEach((c) => c.classList.remove('down')));

  const toggle = document.getElementById('sound-toggle');
  toggle.addEventListener('click', () => {
    soundOn = !soundOn;
    toggle.setAttribute('aria-pressed', String(soundOn));
    toggle.textContent = soundOn ? 'Stop listening' : 'Start listening';
    render();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && soundOn) toggle.click(); });

  const s = MS.seasons[currentSeason()];
  document.getElementById('season-note').textContent = s.label + ' on the map: ' + s.sound;
  render();
})();

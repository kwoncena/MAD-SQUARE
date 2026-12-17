/* Shade Sudoku: Cara's original palettes, now with real puzzles and clash checking. */
(function () {
  const LEVELS = {
    park: { label: 'The park (easier)', givens: 40, colors: [['#3BA34C', 'Grass Area'], ['#5C82B1', 'Sky Reflection'], ['#EEA6CA', 'Flowerbed'], ['#E4B434', 'Sunlit Path'], ['#221512', 'Park Bench'], ['#8B295E', 'Floral'], ['#9C6C50', 'Dirt Path'], ['#5F5C5B', 'Shadowed Area'], ['#A38DA8', 'Stone Pavement']] },
    canopy: { label: 'Canopy (hard)', givens: 34, colors: [['#7E8A2D', 'Forest Green'], ['#839147', 'Mossy Stone'], ['#627A22', 'Fern Leaves'], ['#3E5910', 'Tree Bark'], ['#5C6E3A', 'Olive Shade'], ['#6F7F41', 'Green Canopy'], ['#8B9A63', 'Lichen Rock'], ['#9BA977', 'Dappled Light'], ['#A9B891', 'Soft Grass']] },
    blossom: { label: 'Blossom (hard)', givens: 34, colors: [['#A55B71', 'Petal Pink'], ['#C28699', 'Blossom Blush'], ['#AB6B82', 'Rose Haze'], ['#945269', 'Cherry Bloom'], ['#BC8999', 'Sunset Rose'], ['#CA9DA8', 'Dusty Pink'], ['#D8B1B7', 'Soft Plum'], ['#C295A4', 'Gentle Blush'], ['#B1798F', 'Vintage Pink']] }
  };
  let level = 'park', pick = 0, erasing = false, solution = [], board = [], given = [];

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function makeSolution() {
    const base = (r, c) => (3 * (r % 3) + Math.floor(r / 3) + c) % 9;
    const groups = () => shuffle([0, 1, 2]).flatMap((g) => shuffle([0, 1, 2]).map((i) => g * 3 + i));
    const rows = groups(), cols = groups(), nums = shuffle([...Array(9).keys()]);
    return rows.map((r) => cols.map((c) => nums[base(r, c)]));
  }
  function newGame() {
    solution = makeSolution();
    const keep = new Set(shuffle([...Array(81).keys()]).slice(0, LEVELS[level].givens));
    board = solution.flat().map((v, i) => (keep.has(i) ? v : null));
    given = board.map((v) => v !== null);
    document.getElementById('status').textContent = '';
    renderAll();
  }
  function clashes() {
    const bad = new Set();
    const units = [];
    for (let i = 0; i < 9; i++) {
      units.push([...Array(9).keys()].map((k) => i * 9 + k));
      units.push([...Array(9).keys()].map((k) => k * 9 + i));
      const br = Math.floor(i / 3) * 3, bc = (i % 3) * 3;
      units.push([...Array(9).keys()].map((k) => (br + Math.floor(k / 3)) * 9 + bc + (k % 3)));
    }
    units.forEach((u) => {
      const seen = {};
      u.forEach((idx) => { const v = board[idx]; if (v === null) return; (seen[v] = seen[v] || []).push(idx); });
      Object.values(seen).forEach((list) => { if (list.length > 1) list.forEach((i) => bad.add(i)); });
    });
    return bad;
  }
  function renderBoard() {
    const colors = LEVELS[level].colors;
    const bad = clashes();
    document.getElementById('board').innerHTML = board.map((v, i) => {
      const name = v === null ? 'empty' : colors[v][1];
      return `<button type="button" data-i="${i}" class="${given[i] ? 'given' : ''}${bad.has(i) ? ' clash' : ''}" style="background:${v === null ? '#fff' : colors[v][0]}" aria-label="Row ${Math.floor(i / 9) + 1}, column ${(i % 9) + 1}: ${name}${given[i] ? ', fixed' : ''}${bad.has(i) ? ', repeats' : ''}"></button>`;
    }).join('');
    const done = board.every((v) => v !== null) && bad.size === 0;
    document.getElementById('status').textContent = done ? 'Solved. The park is in balance.' : '';
  }
  function renderPalette() {
    const colors = LEVELS[level].colors;
    document.getElementById('levels').innerHTML = Object.entries(LEVELS).map(([k, l]) => `<button type="button" class="chip" data-level="${k}" aria-pressed="${k === level}">${l.label}</button>`).join('');
    document.getElementById('palette').innerHTML = colors.map(([hex, name], i) => `<button type="button" class="swatch" data-c="${i}" aria-pressed="${!erasing && i === pick}" aria-label="${name}" title="${name}" style="background:${hex}"></button>`).join('');
    document.getElementById('picked').textContent = erasing ? 'Eraser on' : 'Painting with ' + colors[pick][1];
    document.getElementById('eraser').setAttribute('aria-pressed', String(erasing));
  }
  function renderAll() { renderPalette(); renderBoard(); }

  document.getElementById('board').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const i = Number(b.dataset.i);
    if (given[i]) return;
    board[i] = erasing ? null : pick;
    renderBoard();
    document.querySelector(`#board button[data-i="${i}"]`).focus();
  });
  document.getElementById('palette').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) { pick = Number(b.dataset.c); erasing = false; renderPalette(); }
  });
  document.getElementById('levels').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-level]');
    if (b) { level = b.dataset.level; pick = 0; erasing = false; newGame(); }
  });
  document.getElementById('eraser').addEventListener('click', () => { erasing = !erasing; renderPalette(); });
  document.getElementById('new-game').addEventListener('click', newGame);
  newGame();
})();

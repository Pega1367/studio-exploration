const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

let seedCounter = 1;
let tiles = [];
let introHasRun = false;
const revealedCache = new Map(); // tile index → cached image src url

const grid        = document.getElementById('grid');
const introLayer  = document.getElementById('intro-layer');
const subtitle    = document.getElementById('subtitle');
console.log('subtitle element:', subtitle);

// ── Grid builder ──────────────────────────────────────────────────────

function buildGrid() {
  const vw     = window.innerWidth;
  const vh     = window.innerHeight;
  const target = clamp(vw * 0.19, 130, 250);
  const cols   = Math.max(3, Math.round(vw / target));
  const size   = vw / cols;
  const rows   = Math.ceil(vh / size) + 1;

  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  grid.style.gridAutoRows        = `${size}px`;
  grid.innerHTML = '';
  tiles = [];

  for (let i = 0; i < cols * rows; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    grid.appendChild(tile);
    tiles.push(tile);
  }

  // Restore revealed tiles instantly from cached urls — no network re-fetch
  revealedCache.forEach((url, idx) => {
    if (idx < tiles.length) applyReveal(tiles[idx], url);
  });
}

// ── Reveal ────────────────────────────────────────────────────────────

function applyReveal(tile, url) {
  tile.classList.add('revealed');
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  tile.appendChild(img);
}

function revealTile(tile) {
  if (tile.classList.contains('revealed')) return;
  const idx = tiles.indexOf(tile);
  const w   = Math.round(tile.offsetWidth)  || 200;
  const h   = Math.round(tile.offsetHeight) || 200;
  const url = `https://picsum.photos/seed/${seedCounter++}/${w}/${h}`;
  revealedCache.set(idx, url);
  applyReveal(tile, url);
}

// ── Intro sequence — three images fade in then out, then subtitle ─────

function introSequence() {
  if (introHasRun) return;
  introHasRun = true;

  const vw   = window.innerWidth;
  const imgW = Math.round(clamp(vw * 0.22, 140, 300));
  const imgH = Math.round(imgW * 2 / 3);

  // Positions are defined entirely in CSS via nth-child — no inline styles here
  const elems = [0, 1, 2].map(() => {
    const wrap = document.createElement('div');
    wrap.className = 'intro-img';

    const img = document.createElement('img');
    img.src = `https://picsum.photos/seed/${seedCounter++}/${imgW}/${imgH}`;
    img.alt = '';
    wrap.appendChild(img);
    introLayer.appendChild(wrap);
    return wrap;
  });

  // Staggered fade-in — title finishes at ~1.7 s, first image shortly after
  elems.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 2000 + i * 700);
  });

  // All fade out together: last image appears at 2000 + 2*700 = 3400 ms, hold 800 ms
  const fadeOutAt = 2000 + (elems.length - 1) * 700 + 800;
  setTimeout(() => {
    elems.forEach(el => el.classList.remove('visible'));
    setTimeout(() => elems.forEach(el => el.remove()), 650);
  }, fadeOutAt);

  // Subtitle appears after images are gone
  setTimeout(() => subtitle.classList.add('visible'), fadeOutAt + 650 + 300);
}

// ── Click to reveal ───────────────────────────────────────────────────

grid.addEventListener('click', e => {
  const tile = e.target.closest('.tile');
  if (tile) revealTile(tile);
});

// ── Resize — rebuild grid only, leave intro/subtitle state alone ──────

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildGrid, 150);
});

// ── Init ──────────────────────────────────────────────────────────────

buildGrid();
introSequence();

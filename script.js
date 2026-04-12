const iranPhotos = [
  'LPo30vLe9DQ', 'zFSUhqGual8', 'fVdQ8UHERzk', 'VMkGvOogLYg',
  'L45JVcMegCg', 'DUWnANsBhGo', 'dWGJEgG8nX0', 'B8pEt0caJ6w',
  'rSWgHvCzyeA', 'BRVpzGwNzzI', 'xLTbaVPHs3Q', 'WP0kIfxhdw4',
  'OCe-rQtqbOs', 'eSOST-WeOqo', 'eXrNoft3Hhs', 'a1b5GcNrRLE',
  'PL8aEEmgSFg', 'cO1t2rQ6wMU', 'kbZ6PxpSbgE', 'kVACg-kVKA0',
  '9wRvpImyBL4', 'dw_Gd-PSczk', '7NMwJHRXvus', 'TQFATBuU1eM',
  'ZLhl2S271Mw', 'Z4YEWYlD-tY', 'JnSMS6M4IE4', 'sIK7RfwsDzQ',
  'dtcQi829xq4', '5xQhD1vOvHM', 'rezgH0V3fZc', 'TaaDqw1xN7Y',
  'MTjmx6UKkuc', 'dDHSvy1ACY8'
];

// Fisher-Yates shuffle
for (let i = iranPhotos.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [iranPhotos[i], iranPhotos[j]] = [iranPhotos[j], iranPhotos[i]];
}

let photoCounter = 0;

function nextPhotoUrl() {
  const id = iranPhotos[photoCounter % iranPhotos.length];
  photoCounter++;
  return `https://unsplash.com/photos/${id}/download?force=true&w=800`;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

// ── State ─────────────────────────────────────────────────────────────

let tiles = [];
let introHasRun = false;
const revealedCache = new Map(); // tile index → cached image src url

const grid       = document.getElementById('grid');
const introLayer = document.getElementById('intro-layer');
const subtitle   = document.getElementById('subtitle');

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
  tile.classList.remove('pending');
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  tile.appendChild(img);
}

function revealTile(tile) {
  if (tile.classList.contains('revealed')) return;
  if (tile.classList.contains('pending')) return;
  tile.classList.add('pending');

  const idx = tiles.indexOf(tile);
  const url = nextPhotoUrl();

  if (!tile.isConnected) return;
  revealedCache.set(idx, url);
  applyReveal(tile, url);
}

// ── Intro sequence — three images fade in then out, then subtitle ─────

function introSequence() {
  if (introHasRun) return;
  introHasRun = true;

  // Pull 3 images from the shuffled array
  const urls = [nextPhotoUrl(), nextPhotoUrl(), nextPhotoUrl()];

  // Positions are defined entirely in CSS via nth-child — no inline styles here
  const elems = urls.map(url => {
    const wrap = document.createElement('div');
    wrap.className = 'intro-img';

    const img = document.createElement('img');
    img.src = url;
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

// ── Click / touch to reveal ───────────────────────────────────────────

grid.addEventListener('click', e => {
  const tile = e.target.closest('.tile');
  if (tile) revealTile(tile);
});

// Prevent touchend from also firing click (double-reveal) on touch devices
grid.addEventListener('touchend', e => {
  const tile = e.target.closest('.tile');
  if (tile) { e.preventDefault(); revealTile(tile); }
}, { passive: false });

// ── Resize — rebuild grid only, leave intro/subtitle state alone ──────

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildGrid, 150);
});

// ── Custom cursor ─────────────────────────────────────────────────────

const cursor = document.getElementById('cursor');
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
document.addEventListener('mouseleave', () => cursor.style.opacity = '0');

// ── Init ──────────────────────────────────────────────────────────────

subtitle.textContent = isTouchDevice()
  ? 'Tap to uncover Iran\'s beauty'
  : 'Click to uncover Iran\'s beauty';

buildGrid();
introSequence();

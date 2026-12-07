(function () {
  'use strict';

  const STORAGE_KEY = 'rex_editography_darkroom_v3';

  const PLATES = [
    {
      id: 'plate-01',
      title: 'Dusk Boulevard Study',
      src: 'img1.jpg',
      genre: 'cinema',
      focal: '35mm',
      lut: 'Kodak 2383 Warm',
      camera: 'Sony A7R V',
      aperture: 'f/1.8',
      shutter: '1/250s',
      iso: 'ISO 400',
      swatches: ['#1c1f2b', '#d4a373', '#7f4f24', '#e9d8a6'],
      caption: 'Captured during blue-hour sodium vapor transition with custom warm halation curve.',
    },
    {
      id: 'plate-02',
      title: 'Monochrome Silhouette',
      src: 'img2.jpeg',
      genre: 'portrait',
      focal: '85mm',
      lut: 'Silver Gelatin 04',
      camera: 'Leica SL2-S',
      aperture: 'f/1.4',
      shutter: '1/500s',
      iso: 'ISO 160',
      swatches: ['#18181b', '#52525b', '#a1a1aa', '#e4e4e7'],
      caption: 'Natural north-window key light shaped with negative fill on the shadow side.',
    },
    {
      id: 'plate-03',
      title: 'Amber Horizon Frame',
      src: 'img3.jpeg',
      genre: 'editorial',
      focal: '50mm',
      lut: 'Portra 400 Push+1',
      camera: 'Fujifilm GFX 100 II',
      aperture: 'f/2.0',
      shutter: '1/640s',
      iso: 'ISO 200',
      swatches: ['#2b2118', '#b08968', '#ddb892', '#f3e5d8'],
      caption: 'Medium-format tonal rolloff preserving delicate highlight detail in overcast glare.',
    },
    {
      id: 'plate-04',
      title: 'Studio Geometry IV',
      src: 'img4.png',
      genre: 'editorial',
      focal: '50mm',
      lut: 'Archival Neutral',
      camera: 'Sony A7R V',
      aperture: 'f/2.8',
      shutter: '1/320s',
      iso: 'ISO 100',
      swatches: ['#0f172a', '#334155', '#94a3b8', '#f8fafc'],
      caption: 'Controlled strobe specular ratios calibrated for architectural print reproduction.',
    },
    {
      id: 'plate-05',
      title: 'Neon Reflection Plate',
      src: 'img5.png',
      genre: 'cinema',
      focal: '35mm',
      lut: 'CineStill 800T',
      camera: 'RED V-Raptor 8K',
      aperture: 'T1.5',
      shutter: '1/120s',
      iso: 'ISO 800',
      swatches: ['#0c1220', '#2563eb', '#ec4899', '#f59e0b'],
      caption: 'Tungsten-balanced cinema frame retaining cyan shadow separation under rain reflections.',
    },
    {
      id: 'plate-06',
      title: 'Nocturne Backdrop Study',
      src: 'BGimg.jpg',
      genre: 'portrait',
      focal: '85mm',
      lut: 'Darkroom Matte',
      camera: 'Leica SL2-S',
      aperture: 'f/1.4',
      shutter: '1/200s',
      iso: 'ISO 320',
      swatches: ['#111317', '#3f3f46', '#c8a97e', '#e5e5e5'],
      caption: 'Low-key atmospheric portrait study graded for deep matte baryta paper.',
    },
  ];

  const defaults = { genre: 'all', focal: 'all', muted: false, savedQuotes: [] };
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  }
  const state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }

  // Synthesized Mechanical Camera Shutter SFX
  let audioCtx = null;
  function playShutter() {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const bufferSize = audioCtx.sampleRate * 0.045;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.09;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  // DOM References
  const masonryGrid = document.getElementById('masonryGrid');
  const filterChips = Array.from(document.querySelectorAll('.filter-chip'));
  const focalFilter = document.getElementById('focalFilter');
  const shutterSfxBtn = document.getElementById('shutterSfxBtn');

  // EXIF Drawer
  const exifDrawer = document.getElementById('exifDrawer');
  const closeExifBtn = document.getElementById('closeExifBtn');
  const exifTag = document.getElementById('exifTag');
  const exifTitle = document.getElementById('exifTitle');
  const gradeAfterImg = document.getElementById('gradeAfterImg');
  const gradeBeforeImg = document.getElementById('gradeBeforeImg');
  const compareBeforeWrap = document.getElementById('compareBeforeWrap');
  const compareDivider = document.getElementById('compareDivider');
  const gradeSlider = document.getElementById('gradeSlider');
  const gradePct = document.getElementById('gradePct');
  const exifSpecs = document.getElementById('exifSpecs');
  const swatchRow = document.getElementById('swatchRow');
  const printSize = document.getElementById('printSize');
  const printFrame = document.getElementById('printFrame');
  const printTotal = document.getElementById('printTotal');
  const reservePrintBtn = document.getElementById('reservePrintBtn');
  const launchLightboxBtn = document.getElementById('launchLightboxBtn');

  // Lightbox
  const lightboxOverlay = document.getElementById('lightboxOverlay');
  const lbCounter = document.getElementById('lbCounter');
  const lbMeta = document.getElementById('lbMeta');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbInspectBtn = document.getElementById('lbInspectBtn');
  const lbCloseBtn = document.getElementById('lbCloseBtn');
  const toast = document.getElementById('toast');

  let activeIdx = 0;
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function filteredPlates() {
    return PLATES.filter((p) => {
      if (state.genre !== 'all' && p.genre !== state.genre) return false;
      if (state.focal !== 'all' && p.focal !== state.focal) return false;
      return true;
    });
  }

  function renderGrid() {
    const list = filteredPlates();
    masonryGrid.innerHTML = '';
    if (list.length === 0) {
      masonryGrid.innerHTML = '<p class="mono" style="color:#a1a1aa;">No plates match this lens and genre combination.</p>';
      return;
    }

    list.forEach((p) => {
      const globalIdx = PLATES.findIndex((x) => x.id === p.id);
      const card = document.createElement('article');
      card.className = 'plate-card';
      card.innerHTML = `
        <div class="plate-thumb">
          <img src="${p.src}" alt="${p.title}" loading="lazy">
          <span class="mono plate-lens-badge">${p.focal} · ${p.aperture}</span>
        </div>
        <div class="plate-body">
          <div class="plate-top">
            <h2>${p.title}</h2>
            <span class="mono plate-lut">${p.lut}</span>
          </div>
          <div class="plate-mini-swatches">
            ${p.swatches.map((hex) => `<span class="mini-dot" style="background:${hex}" title="${hex}"></span>`).join('')}
          </div>
          <div class="plate-actions">
            <button type="button" class="btn-accent" data-exif="${globalIdx}">EXIF &amp; Grade</button>
            <button type="button" class="btn-outline" data-lb="${globalIdx}">Lightbox</button>
          </div>
        </div>
      `;

      card.querySelector('.plate-thumb').addEventListener('click', () => openLightbox(globalIdx));
      card.querySelector('[data-exif]').addEventListener('click', () => openExif(globalIdx));
      card.querySelector('[data-lb]').addEventListener('click', () => openLightbox(globalIdx));
      masonryGrid.appendChild(card);
    });
  }

  function updateGradeSlider(val) {
    const pct = Number(val);
    compareBeforeWrap.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    compareDivider.style.left = `${pct}%`;
    gradePct.textContent = `${pct}%`;
  }

  function updatePrintQuote() {
    const total = Number(printSize.value) + Number(printFrame.value);
    printTotal.textContent = `$${total}`;
  }

  function openExif(idx) {
    activeIdx = idx;
    const p = PLATES[idx];
    exifTag.textContent = `PLATE 0${idx + 1} · ${p.genre.toUpperCase()}`;
    exifTitle.textContent = p.title;
    gradeAfterImg.src = p.src;
    gradeBeforeImg.src = p.src;
    gradeSlider.value = '50';
    updateGradeSlider(50);

    exifSpecs.innerHTML = `
      <div class="exif-cell"><span>CAMERA</span><strong>${p.camera}</strong></div>
      <div class="exif-cell"><span>FOCAL LENGTH</span><strong>${p.focal}</strong></div>
      <div class="exif-cell"><span>APERTURE / SHUTTER</span><strong>${p.aperture} · ${p.shutter}</strong></div>
      <div class="exif-cell"><span>SENSITIVITY / LUT</span><strong>${p.iso} · ${p.lut}</strong></div>
    `;

    swatchRow.innerHTML = '';
    p.swatches.forEach((hex) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.innerHTML = `<span class="swatch-chip" style="background:${hex}"></span><span>${hex}</span>`;
      btn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(hex).catch(() => {});
        }
        showToast(`Copied LUT swatch ${hex}`);
      });
      swatchRow.appendChild(btn);
    });

    updatePrintQuote();
    lightboxOverlay.hidden = true;
    exifDrawer.hidden = false;
    closeExifBtn.focus();
  }

  function openLightbox(idx) {
    activeIdx = (idx + PLATES.length) % PLATES.length;
    const p = PLATES[activeIdx];
    lbCounter.textContent = `0${activeIdx + 1} / 0${PLATES.length}`;
    lbMeta.textContent = `${p.camera} · ${p.focal} · ${p.aperture} · ${p.shutter} · ${p.iso}`;
    lbImage.src = p.src;
    lbImage.alt = p.title;
    lbCaption.textContent = `${p.title} — ${p.caption}`;
    exifDrawer.hidden = true;
    lightboxOverlay.hidden = false;
    playShutter();
  }

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.genre = chip.dataset.genre;
      filterChips.forEach((c) => {
        c.classList.toggle('is-active', c === chip);
        c.setAttribute('aria-selected', String(c === chip));
      });
      saveState();
      renderGrid();
    });
  });

  focalFilter.value = state.focal;
  focalFilter.addEventListener('change', () => {
    state.focal = focalFilter.value;
    saveState();
    renderGrid();
  });

  gradeSlider.addEventListener('input', (e) => updateGradeSlider(e.target.value));
  printSize.addEventListener('change', updatePrintQuote);
  printFrame.addEventListener('change', updatePrintQuote);

  reservePrintBtn.addEventListener('click', () => {
    const p = PLATES[activeIdx];
    const total = Number(printSize.value) + Number(printFrame.value);
    state.savedQuotes.push({
      plate: p.title,
      size: printSize.options[printSize.selectedIndex].text,
      frame: printFrame.options[printFrame.selectedIndex].text,
      total,
      date: new Date().toISOString().slice(0, 10),
    });
    saveState();
    playShutter();
    showToast(`Saved archival print quote ($${total}) for ${p.title}`);
  });

  launchLightboxBtn.addEventListener('click', () => openLightbox(activeIdx));
  closeExifBtn.addEventListener('click', () => (exifDrawer.hidden = true));
  exifDrawer.addEventListener('click', (e) => {
    if (e.target === exifDrawer) exifDrawer.hidden = true;
  });

  lbPrev.addEventListener('click', () => openLightbox(activeIdx - 1));
  lbNext.addEventListener('click', () => openLightbox(activeIdx + 1));
  lbInspectBtn.addEventListener('click', () => openExif(activeIdx));
  lbCloseBtn.addEventListener('click', () => (lightboxOverlay.hidden = true));

  function syncAudioUI() {
    shutterSfxBtn.setAttribute('aria-pressed', String(state.muted));
    shutterSfxBtn.textContent = state.muted ? 'Shutter Muted' : 'Shutter On';
  }

  shutterSfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playShutter();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      exifDrawer.hidden = true;
      lightboxOverlay.hidden = true;
      return;
    }
    if (!lightboxOverlay.hidden) {
      if (e.key === 'ArrowRight') openLightbox(activeIdx + 1);
      else if (e.key === 'ArrowLeft') openLightbox(activeIdx - 1);
      else if (e.key.toLowerCase() === 'i') openExif(activeIdx);
    } else if (e.key.toLowerCase() === 'm') {
      shutterSfxBtn.click();
    }
  });

  syncAudioUI();
  renderGrid();
})();

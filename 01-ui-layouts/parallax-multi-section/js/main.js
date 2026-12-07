(function () {
  'use strict';

  const STORAGE_KEY = 'spatial_monograph_v2';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PLATES = [
    {
      id: 'plate-1',
      code: 'PLATE 01 / 06',
      src: 'img/img2.jpg',
      title: 'Atrium Concrete Monolith',
      ratio: 'RATIO 1:1.618',
      material: 'CAST CONCRETE & CEDAR',
      copy: 'Full-height monolithic pier separating circulation from quiet reading bays with natural zenithal daylighting.',
      specs: {
        'Soffit Height': '4.60 m',
        'Daylight Factor': '3.4% Avg',
        'Acoustic RT60': '0.58 sec',
        'Thermal Mass': '280 mm Cast Concrete',
        'Location Study': 'Oslo Civic Annex',
      },
    },
    {
      id: 'plate-2',
      code: 'PLATE 02 / 06',
      src: 'img/img3.jpg',
      title: 'Zenithal Clerestory Light Scoop',
      ratio: 'RATIO 1:1.414',
      material: 'LIME PLASTER & GLASS',
      copy: 'Indirect north-light baffles diffuse midday luminance into an even reading wash across gallery benches.',
      specs: {
        'Aperture Tilt': '38° North',
        'Daylight Factor': '3.8% Uniform',
        'Glare Index (UGR)': '< 16',
        'Finish': 'Hand-Troweled Lime',
        'Location Study': 'Kyoto Reading Hall',
      },
    },
    {
      id: 'plate-3',
      code: 'PLATE 03 / 06',
      src: 'img/img4.jpg',
      title: 'Slatted Cedar Acoustic Envelope',
      ratio: 'RATIO 1:1.500',
      material: 'WESTERN RED CEDAR',
      copy: '28mm vertical timber battens over mineral wool absorb footfall resonance while framing courtyard views.',
      specs: {
        'Batten Pitch': '28 mm / 14 mm gap',
        'NRC Rating': '0.85',
        'Acoustic RT60': '0.55 sec',
        'Timber Finish': 'Matte Soap Oil',
        'Location Study': 'Zurich Study Pavilion',
      },
    },
    {
      id: 'plate-4',
      code: 'PLATE 04 / 06',
      src: 'img/img%20(2).jpg',
      title: 'Cantilevered Limestone Threshold',
      ratio: 'RATIO 1:1.732',
      material: 'HONED LIMESTONE',
      copy: 'Deep entry overhang transitions visitors from street brightness into calibrated interior shadow.',
      specs: {
        'Cantilever Span': '3.20 m',
        'Stone Thickness': '65 mm Honed',
        'Entry Luminance': '240 lux',
        'Drainage': 'Concealed Slot',
        'Location Study': 'Basel Kunsthalle Wing',
      },
    },
    {
      id: 'plate-5',
      code: 'PLATE 05 / 06',
      src: 'img/img%20(6).jpg',
      title: 'Courtyard Water Reflection Court',
      ratio: 'RATIO 1:1.250',
      material: 'BASALT & WATER BASIN',
      copy: 'A 40mm black basalt reflecting pool bounces gentle caustic ripples onto the gallery soffit.',
      specs: {
        'Basin Depth': '40 mm',
        'Evaporative Cooling': '-2.4 °C Passive',
        'Stone Surface': 'Flamed Basalt',
        'Perimeter': '24.0 m',
        'Location Study': 'Naoshima Court',
      },
    },
    {
      id: 'plate-6',
      code: 'PLATE 06 / 06',
      src: 'img/img%20(7).jpg',
      title: 'Reading Room Structural Truss',
      ratio: 'RATIO 1:1.618',
      material: 'GLULAM SPRUCE & STEEL',
      copy: 'Exposed engineered timber spans 18 meters without interior columns, preserving uninterrupted horizon sightlines.',
      specs: {
        'Clear Span': '18.4 m',
        'Truss Depth': '920 mm',
        'Steel Tie Rods': '18 mm Tension',
        'Embodied Carbon': '-38% vs Steel',
        'Location Study': 'Helsinki Archive',
      },
    },
  ];

  const SCALES = [
    { label: 'Compact (0.94×)', value: '0.94rem' },
    { label: 'Editorial (1.0×)', value: '1rem' },
    { label: 'Large (1.12×)', value: '1.12rem' },
  ];

  const defaults = {
    paper: 'light',
    scaleIdx: 1,
    muted: false,
    activePlate: 0,
    bookmarks: [],
    order: null,
  };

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

  // Synthesized subtle paper-turn cues
  let audioCtx = null;
  function playCue(freq = 320, dur = 0.06) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {
      // ignore
    }
  }

  // DOM References
  const progressFill = document.getElementById('progressFill');
  const pctReadout = document.getElementById('pctReadout');
  const paperToggle = document.getElementById('paperToggle');
  const typeScaleBtn = document.getElementById('typeScaleBtn');
  const audioToggle = document.getElementById('audioToggle');
  const chapBtns = Array.from(document.querySelectorAll('.chap-btn'));
  const sections = Array.from(document.querySelectorAll('.monograph-section'));
  const bookmarkBtns = Array.from(document.querySelectorAll('.bookmark-btn'));
  const bookmarkCounter = document.getElementById('bookmarkCounter');

  // Plate Scrubber
  const activePlateImg = document.getElementById('activePlateImg');
  const plateCode = document.getElementById('plateCode');
  const plateRatio = document.getElementById('plateRatio');
  const plateMaterial = document.getElementById('plateMaterial');
  const plateDetailTitle = document.getElementById('plateDetailTitle');
  const plateDetailCopy = document.getElementById('plateDetailCopy');
  const plateScrubber = document.getElementById('plateScrubber');
  const plateThumbs = document.getElementById('plateThumbs');
  const inspectCurrentPlateBtn = document.getElementById('inspectCurrentPlateBtn');
  const bookmarkPlateBtn = document.getElementById('bookmarkPlateBtn');

  // Spec Drawer
  const specDrawer = document.getElementById('specDrawer');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const drawerPlateTag = document.getElementById('drawerPlateTag');
  const drawerTitle = document.getElementById('drawerTitle');
  const drawerDesc = document.getElementById('drawerDesc');
  const drawerSpecs = document.getElementById('drawerSpecs');
  const drawerBookmarkBtn = document.getElementById('drawerBookmarkBtn');

  // Edition Manifest
  const manPaper = document.getElementById('manPaper');
  const manBookmarks = document.getElementById('manBookmarks');
  const manScale = document.getElementById('manScale');
  const editionForm = document.getElementById('editionForm');
  const editionError = document.getElementById('editionError');
  const editionReceipt = document.getElementById('editionReceipt');
  const receiptId = document.getElementById('receiptId');
  const receiptFormat = document.getElementById('receiptFormat');
  const receiptSummary = document.getElementById('receiptSummary');
  const exportManifestBtn = document.getElementById('exportManifestBtn');
  const printMonographBtn = document.getElementById('printMonographBtn');
  const resetOrderBtn = document.getElementById('resetOrderBtn');
  const statusToast = document.getElementById('statusToast');

  let drawerPlateIdx = 0;
  let toastTimer = null;

  function showToast(msg) {
    statusToast.textContent = msg;
    statusToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => statusToast.classList.remove('is-visible'), 2500);
  }

  function applyPreferences() {
    const isDark = state.paper === 'dark';
    document.body.classList.toggle('dark-reading', isDark);
    paperToggle.textContent = isDark ? 'Light' : 'Dark';
    manPaper.textContent = isDark ? 'Dark Slate' : 'Archival Light';

    const scaleObj = SCALES[state.scaleIdx] || SCALES[1];
    document.documentElement.style.setProperty('--body-scale', scaleObj.value);
    manScale.textContent = scaleObj.label;

    audioToggle.setAttribute('aria-pressed', String(state.muted));
    audioToggle.textContent = state.muted ? 'Muted' : 'SFX';
  }

  function renderBookmarksUI() {
    const count = state.bookmarks.length;
    bookmarkCounter.textContent = `${count} Plate${count === 1 ? '' : 's'} Bookmarked`;
    manBookmarks.textContent = `${count} saved`;

    bookmarkBtns.forEach((btn) => {
      const saved = state.bookmarks.includes(btn.dataset.bookmark);
      btn.classList.toggle('is-saved', saved);
      btn.textContent = saved ? 'Saved ✓' : 'Save Chapter';
    });

    const curPlate = PLATES[state.activePlate];
    const curSaved = state.bookmarks.includes(curPlate.id);
    bookmarkPlateBtn.textContent = curSaved ? 'Bookmarked ✓' : 'Bookmark Plate';

    const drwPlate = PLATES[drawerPlateIdx];
    drawerBookmarkBtn.textContent = state.bookmarks.includes(drwPlate.id)
      ? 'Remove Plate Bookmark'
      : 'Add Plate to Edition Manifest';
  }

  function toggleBookmark(id) {
    const idx = state.bookmarks.indexOf(id);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
      showToast('Removed from edition bookmarks');
    } else {
      state.bookmarks.push(id);
      showToast('Bookmarked for edition manifest');
    }
    saveState();
    renderBookmarksUI();
    playCue(idx >= 0 ? 280 : 480, 0.07);
  }

  // Build Thumbnail Strip
  function buildThumbs() {
    plateThumbs.innerHTML = '';
    PLATES.forEach((plate, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', plate.title);
      const img = document.createElement('img');
      img.src = plate.src;
      img.alt = plate.title;
      btn.appendChild(img);
      btn.addEventListener('click', () => selectPlate(idx));
      plateThumbs.appendChild(btn);
    });
  }

  function selectPlate(idx) {
    state.activePlate = Math.max(0, Math.min(PLATES.length - 1, idx));
    const p = PLATES[state.activePlate];
    activePlateImg.src = p.src;
    activePlateImg.alt = p.title;
    plateCode.textContent = p.code;
    plateRatio.textContent = p.ratio;
    plateMaterial.textContent = p.material;
    plateDetailTitle.textContent = p.title;
    plateDetailCopy.textContent = p.copy;
    plateScrubber.value = String(state.activePlate);

    Array.from(plateThumbs.children).forEach((el, i) => {
      el.classList.toggle('is-active', i === state.activePlate);
      el.setAttribute('aria-selected', String(i === state.activePlate));
    });

    saveState();
    renderBookmarksUI();
  }

  function openSpecDrawer(idx) {
    drawerPlateIdx = idx;
    const p = PLATES[idx];
    drawerPlateTag.textContent = p.code;
    drawerTitle.textContent = p.title;
    drawerDesc.textContent = p.copy;
    drawerSpecs.innerHTML = '';
    Object.entries(p.specs).forEach(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'spec-row';
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      row.append(dt, dd);
      drawerSpecs.appendChild(row);
    });
    renderBookmarksUI();
    specDrawer.hidden = false;
    closeDrawerBtn.focus();
    playCue(420, 0.07);
  }

  function closeSpecDrawer() {
    specDrawer.hidden = true;
  }

  // Reading Progress + IntersectionObserver
  function updateProgress() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / h) * 100))) : 0;
    progressFill.style.width = `${pct}%`;
    pctReadout.textContent = `${pct}%`;
  }

  window.addEventListener('scroll', updateProgress, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          chapBtns.forEach((btn) => {
            const active = btn.dataset.chapter === id;
            btn.classList.toggle('is-active', active);
            if (active) btn.setAttribute('aria-current', 'true');
            else btn.removeAttribute('aria-current');
          });
        }
      });
    },
    { rootMargin: '-30% 0px -50% 0px', threshold: 0.05 }
  );
  sections.forEach((sec) => observer.observe(sec));

  function jumpTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
    playCue(360, 0.06);
  }

  document.querySelectorAll('[data-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => jumpTo(btn.dataset.chapter));
  });

  document.querySelectorAll('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => openSpecDrawer(Number(btn.dataset.inspect)));
  });

  bookmarkBtns.forEach((btn) => {
    btn.addEventListener('click', () => toggleBookmark(btn.dataset.bookmark));
  });

  plateScrubber.addEventListener('input', (e) => {
    selectPlate(Number(e.target.value));
    playCue(300 + Number(e.target.value) * 35, 0.04);
  });

  inspectCurrentPlateBtn.addEventListener('click', () => openSpecDrawer(state.activePlate));
  bookmarkPlateBtn.addEventListener('click', () => toggleBookmark(PLATES[state.activePlate].id));
  drawerBookmarkBtn.addEventListener('click', () => toggleBookmark(PLATES[drawerPlateIdx].id));
  closeDrawerBtn.addEventListener('click', closeSpecDrawer);
  specDrawer.addEventListener('click', (e) => {
    if (e.target === specDrawer) closeSpecDrawer();
  });

  paperToggle.addEventListener('click', () => {
    state.paper = state.paper === 'light' ? 'dark' : 'light';
    applyPreferences();
    saveState();
    playCue(state.paper === 'dark' ? 300 : 460, 0.06);
    showToast(`Switched to ${state.paper === 'dark' ? 'Dark Slate' : 'Archival Light'} paper`);
  });

  typeScaleBtn.addEventListener('click', () => {
    state.scaleIdx = (state.scaleIdx + 1) % SCALES.length;
    applyPreferences();
    saveState();
    playCue(400, 0.05);
    showToast(`Typography: ${SCALES[state.scaleIdx].label}`);
  });

  audioToggle.addEventListener('click', () => {
    state.muted = !state.muted;
    applyPreferences();
    saveState();
    if (!state.muted) playCue(440, 0.06);
    showToast(state.muted ? 'Reading audio cues muted' : 'Reading audio cues enabled');
  });

  // Stage 3: Edition Order & Manifest Export
  function renderOrder() {
    if (!state.order) {
      editionForm.hidden = false;
      editionReceipt.hidden = true;
      return;
    }
    editionForm.hidden = true;
    editionReceipt.hidden = false;
    receiptId.textContent = state.order.id;
    receiptFormat.textContent = state.order.format;
    receiptSummary.textContent = `Reserved for ${state.order.name} (${state.order.email}) · ${state.order.bookmarks.length} bookmarked plates included · ${state.order.paper} reading profile.`;
  }

  editionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const format = document.getElementById('editionFormat').value;
    const name = document.getElementById('collectorName').value.trim();
    const email = document.getElementById('collectorEmail').value.trim();

    if (name.length < 2) {
      editionError.textContent = 'Please enter a recipient or studio name.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      editionError.textContent = 'Please enter a valid delivery email.';
      return;
    }

    editionError.textContent = '';
    state.order = {
      id: `MONO-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      format,
      name,
      email,
      paper: state.paper,
      bookmarks: [...state.bookmarks],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    saveState();
    renderOrder();
    playCue(540, 0.12);
    showToast(`Edition manifest ${state.order.id} saved`);
  });

  exportManifestBtn.addEventListener('click', () => {
    if (!state.order) return;
    const bookmarkedTitles = state.order.bookmarks.map((id) => {
      const found = PLATES.find((p) => p.id === id);
      return found ? `- ${found.code}: ${found.title} (${found.material})` : `- ${id}`;
    });
    const text = [
      'SPATIAL ARCHITECTURE MONOGRAPH — ISSUE NO. 04',
      '=============================================',
      `Manifest ID : ${state.order.id}`,
      `Format      : ${state.order.format}`,
      `Recipient   : ${state.order.name} <${state.order.email}>`,
      `Paper Mode  : ${state.order.paper}`,
      `Date        : ${state.order.createdAt}`,
      '',
      'BOOKMARKED PLATES:',
      bookmarkedTitles.length ? bookmarkedTitles.join('\n') : '- Complete 6-plate default sequence',
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    playCue(600, 0.08);
    showToast('Edition manifest downloaded');
  });

  printMonographBtn.addEventListener('click', () => window.print());

  resetOrderBtn.addEventListener('click', () => {
    if (state.order) {
      document.getElementById('collectorName').value = state.order.name;
      document.getElementById('collectorEmail').value = state.order.email;
      document.getElementById('editionFormat').value = state.order.format;
    }
    editionForm.hidden = false;
    editionReceipt.hidden = true;
  });

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !specDrawer.hidden) {
      closeSpecDrawer();
      return;
    }
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const map = { '1': 'plate-1', '2': 'plate-2', '3': 'plate-3', '4': 'plate-4', '5': 'edition-section' };
    if (map[e.key]) jumpTo(map[e.key]);
    else if (e.key.toLowerCase() === 't') paperToggle.click();
    else if (e.key.toLowerCase() === 'm') audioToggle.click();
  });

  buildThumbs();
  applyPreferences();
  selectPlate(state.activePlate || 0);
  renderBookmarksUI();
  renderOrder();
  updateProgress();
})();

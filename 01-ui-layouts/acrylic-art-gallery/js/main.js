(() => {
  'use strict';

  const STORAGE_KEY = 'acrylic_exhibition_v3';
  const ARTWORKS = [
    { id: 'w1', title: 'Chromatic Drift No. 04', style: 'Abstract', size: 'Large', dims: '36×48 in', price: 1800, status: 'Available', img: 'img/img1.jpg', note: 'Layered Prussian blue and warm ochre acrylic pours sealed in archival satin varnish.' },
    { id: 'w2', title: 'Mineral Tide', style: 'Fluid Pour', size: 'Medium', dims: '24×30 in', price: 1250, status: 'Available', img: 'img/img2.jpg', note: 'Cell-structured fluid pigments capturing coastal mineral currents on birch panel.' },
    { id: 'w3', title: 'Ochre Horizon Study', style: 'Impasto', size: 'Large', dims: '36×48 in', price: 2150, status: 'Available', img: 'img/img3.jpg', note: 'Sculpted palette-knife ridges built over six drying coats of heavy-body acrylic.' },
    { id: 'w4', title: 'Quiet Indigo Field', style: 'Abstract', size: 'Medium', dims: '24×30 in', price: 1380, status: 'Collector Hold', img: 'img/img4.jpg', note: 'Atmospheric cobalt glazes over raw gesso linen with soft vertical brushwork.' },
    { id: 'w5', title: 'Amber Current', style: 'Fluid Pour', size: 'Large', dims: '36×48 in', price: 1950, status: 'Available', img: 'img/img5.jpg', note: 'Translucent burnt sienna ribbons suspended across high-gloss resin-free acrylic.' },
    { id: 'w6', title: 'Monolith Relief III', style: 'Impasto', size: 'Medium', dims: '24×30 in', price: 1490, status: 'Available', img: 'img/img6.jpg', note: 'High-relief neutral limestone texture mixed with fine marble dust medium.' },
    { id: 'w7', title: 'Solstice Fragment', style: 'Abstract', size: 'Large', dims: '36×48 in', price: 2300, status: 'Available', img: 'img/img7.jpg', note: 'Bold terracotta and slate geometric tension on gallery-wrapped museum cotton.' }
  ];

  const FRAMES = {
    unframed: { label: 'Unframed Gallery Wrap', cls: 'frame-unframed', delta: 0 },
    black: { label: 'Matte Black Float Frame', cls: 'frame-black', delta: 240 },
    oak: { label: 'Natural Oak Float Frame', cls: 'frame-oak', delta: 290 }
  };

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        style: 'all',
        size: 'all',
        avail: 'all',
        selectedId: p.selectedId || 'w1',
        frame: FRAMES[p.frame] ? p.frame : 'oak',
        wall: p.wall || 'wall-chalk',
        light: p.light || 'light-daylight',
        sfx: p.sfx !== false,
        certs: Array.isArray(p.certs) ? p.certs : []
      };
    } catch {
      return { style: 'all', size: 'all', avail: 'all', selectedId: 'w1', frame: 'oak', wall: 'wall-chalk', light: 'light-daylight', sfx: true, certs: [] };
    }
  }

  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ } }

  let audioCtx = null;
  function playChime(freq = 560) {
    if (!state.sfx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.05);
    } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  function renderCatalog() {
    const grid = document.getElementById('artGrid');
    const items = ARTWORKS.filter((w) =>
      (state.style === 'all' || w.style === state.style) &&
      (state.size === 'all' || w.size === state.size) &&
      (state.avail === 'all' || w.status === state.avail)
    );
    if (!items.length) {
      grid.innerHTML = `<div class="empty-box">No artworks match your active filters. Reset a filter to explore the collection.</div>`;
      return;
    }
    grid.innerHTML = items.map((w) => `
      <article class="art-card${w.id === state.selectedId ? ' active-work' : ''}">
        <div class="art-thumb"><img src="${w.img}" alt="${w.title}"></div>
        <div class="art-body">
          <span class="meta-line mono-num">${w.style} · ${w.dims} · ${w.status}</span>
          <h3>${w.title}</h3>
          <div class="art-foot">
            <strong class="mono-num">$${w.price.toLocaleString('en-US')}</strong>
            <button type="button" class="btn btn-outline btn-sm" data-inspect-art="${w.id}">Preview on Wall →</button>
          </div>
        </div>
      </article>`).join('');

    grid.querySelectorAll('[data-inspect-art]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedId = b.getAttribute('data-inspect-art');
        saveState();
        playChime(620);
        renderCatalog();
        renderWallStudio();
        document.getElementById('wall-studio').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function renderWallStudio() {
    const art = ARTWORKS.find((w) => w.id === state.selectedId) || ARTWORKS[0];
    const fr = FRAMES[state.frame];
    const total = art.price + fr.delta;

    const wall = document.getElementById('wallCanvas');
    wall.className = `wall-canvas ${state.wall} ${state.light}`;
    const frameOuter = document.getElementById('frameOuter');
    frameOuter.className = `frame-outer ${fr.cls}`;

    document.getElementById('studioArtImg').src = art.img;
    document.getElementById('studioArtImg').alt = art.title;
    document.getElementById('studioArtTitle').textContent = art.title;
    document.getElementById('studioArtMeta').textContent = `${art.style} · ${art.dims} · ${art.status}`;
    document.getElementById('studioArtNote').textContent = art.note;
    document.getElementById('studioTotalPrice').textContent = `$${total.toLocaleString('en-US')}`;

    document.querySelectorAll('#frameSelector [data-frame]').forEach((b) => b.classList.toggle('active', b.dataset.frame === state.frame));
    document.querySelectorAll('#wallSelector [data-wall]').forEach((b) => b.classList.toggle('active', b.dataset.wall === state.wall));
    document.querySelectorAll('#lightSelector [data-light]').forEach((b) => b.classList.toggle('active', b.dataset.light === state.light));
  }

  document.querySelectorAll('[data-style]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-style]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active'); state.style = b.dataset.style; playChime(520); renderCatalog();
    });
  });
  document.getElementById('sizeFilter').addEventListener('change', (e) => { state.size = e.target.value; renderCatalog(); });
  document.getElementById('availFilter').addEventListener('change', (e) => { state.avail = e.target.value; renderCatalog(); });

  document.querySelectorAll('#frameSelector [data-frame]').forEach((b) => {
    b.addEventListener('click', () => { state.frame = b.dataset.frame; saveState(); playChime(580); renderWallStudio(); });
  });
  document.querySelectorAll('#wallSelector [data-wall]').forEach((b) => {
    b.addEventListener('click', () => { state.wall = b.dataset.wall; saveState(); playChime(500); renderWallStudio(); });
  });
  document.querySelectorAll('#lightSelector [data-light]').forEach((b) => {
    b.addEventListener('click', () => { state.light = b.dataset.light; saveState(); playChime(540); renderWallStudio(); });
  });

  // Stage 3: Collector Acquisition & COA Generator
  const coaModal = document.getElementById('coaModal');
  const acquireForm = document.getElementById('acquireForm');
  const coaResultBox = document.getElementById('coaResultBox');

  document.getElementById('openAcquireBtn').addEventListener('click', () => {
    acquireForm.hidden = false;
    coaResultBox.hidden = true;
    document.getElementById('colErr').textContent = '';
    coaModal.hidden = false;
    playChime(600);
  });
  const closeCoa = () => { coaModal.hidden = true; };
  document.getElementById('closeCoaBtn').addEventListener('click', closeCoa);
  document.getElementById('cancelCoaBtn').addEventListener('click', closeCoa);

  acquireForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const collector = document.getElementById('colName').value.trim();
    const city = document.getElementById('colCity').value.trim();
    const err = document.getElementById('colErr');
    if (!collector || !city) { err.textContent = 'Enter collector name and delivery city/email.'; return; }
    err.textContent = '';

    const art = ARTWORKS.find((w) => w.id === state.selectedId) || ARTWORKS[0];
    const fr = FRAMES[state.frame];
    const cert = {
      code: 'CERT-ACG-2026-' + Math.floor(1000 + Math.random() * 9000),
      artwork: art.title,
      dims: art.dims,
      frame: fr.label,
      collector,
      city,
      total: art.price + fr.delta,
      date: new Date().toLocaleDateString()
    };
    state.certs.unshift(cert);
    saveState();
    playChime(780);

    acquireForm.hidden = true;
    coaResultBox.hidden = false;
    coaResultBox.innerHTML = `
      <p class="kicker">Certificate of Authenticity · Original 1/1</p>
      <h3>${cert.artwork}</h3>
      <div class="coa-meta mono-num">
        Certificate No: <strong>${cert.code}</strong><br>
        Collector: <strong>${cert.collector}</strong> (${cert.city})<br>
        Specification: ${cert.dims} · ${cert.frame}<br>
        Acquisition Value: <strong>$${cert.total.toLocaleString('en-US')}</strong> · Issued ${cert.date}
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">Print COA</button>
        <button type="button" class="btn btn-primary btn-sm" id="coaDoneBtn">Done</button>
      </div>`;
    document.getElementById('coaDoneBtn').addEventListener('click', closeCoa);
    renderLedger();
    showToast(`Issued Certificate ${cert.code}`);
  });

  function renderLedger() {
    document.getElementById('certCount').textContent = String(state.certs.length);
    const ledger = document.getElementById('certLedger');
    if (!state.certs.length) {
      ledger.innerHTML = `<div class="empty-box">No certificates issued yet. Select an artwork, frame it in Stage 2, and acquire it to record its Certificate of Authenticity here.</div>`;
      return;
    }
    ledger.innerHTML = state.certs.map((c) => `
      <article class="cert-card">
        <div class="meta-line mono-num">${c.code} · ${c.date}</div>
        <h3 style="margin:4px 0">${c.artwork}</h3>
        <p style="color:var(--muted);margin-bottom:8px">${c.frame} · ${c.dims}</p>
        <div class="art-foot"><span>Collector: <strong>${c.collector}</strong></span><strong class="mono-num">$${c.total.toLocaleString('en-US')}</strong></div>
      </article>`).join('');
  }

  const sfxBtn = document.getElementById('sfxToggleBtn');
  const syncSfx = () => { sfxBtn.textContent = state.sfx ? 'Sound: On' : 'Sound: Off'; sfxBtn.setAttribute('aria-pressed', String(state.sfx)); };
  sfxBtn.addEventListener('click', () => { state.sfx = !state.sfx; saveState(); syncSfx(); if (state.sfx) playChime(640); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCoa(); });

  syncSfx();
  renderCatalog();
  renderWallStudio();
  renderLedger();
})();
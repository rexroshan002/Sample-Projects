(() => {
  'use strict';

  const STORAGE_KEY = 'roshan_media_optical_v3';
  const LENS_MODES = {
    hover: { cls: 'mode-hover', label: 'Hover Reveal', ap: 'f/1.4', fl: '50mm Prime', focus: 'Interactive Hover' },
    sharp: { cls: 'mode-sharp', label: 'Sharp Lock', ap: 'f/5.6', fl: '35mm Cinema', focus: 'Infinity Crisp' },
    bokeh: { cls: 'mode-bokeh', label: 'Soft Bokeh', ap: 'f/1.2', fl: '85mm Anamorphic', focus: 'Shallow Bokeh' }
  };

  const REELS = [
    { cat: 'Commercial', title: 'Polestar Dawn Meridian', runtime: '01:30', desc: 'Twilight automotive spot shot across misty coastal switchbacks with zero CGI reflections.', cam: 'ARRI Alexa 35', lens: 'Cooke Anamorphic/i 40mm', light: 'Aputure 1200d + Haze' },
    { cat: 'Documentary', title: 'Hands of Terracotta', runtime: '14:20', desc: 'Intimate 4K portrait of third-generation architectural ceramicists in Rajasthan.', cam: 'RED V-Raptor 8K VV', lens: 'Zeiss Supreme Prime 50mm', light: 'Natural Window + Negative Fill' },
    { cat: 'Music Video', title: 'Neon Rain Reverie', runtime: '03:48', desc: 'Single-take Steadicam performance lit with custom tungsten rain towers.', cam: 'Sony VENICE 2', lens: 'Atlas Orion 65mm T2', light: 'Astera Titan + 4K HMI' },
    { cat: 'Commercial', title: 'Kova Espresso Ritual', runtime: '00:45', desc: 'High-speed 120fps macro tabletop study of crema physics and brushed steel.', cam: 'Phantom Flex4K', lens: 'Laowa 24mm Probe + 100mm Macro', light: 'Overhead Chimera Softbox' },
    { cat: 'Documentary', title: 'Sound of the Shipyard', runtime: '09:15', desc: 'Binaural acoustic documentary capturing maritime engineering at dawn.', cam: 'ARRI Alexa Mini LF', lens: 'Leica Summilux-C 35mm', light: 'Available Sodium Vapor' },
    { cat: 'Music Video', title: 'Glass Horizon Live', runtime: '04:12', desc: 'Live architectural string quartet captured inside a concrete brutalist hall.', cam: 'RED V-Raptor 8K VV', lens: 'Cooke Panchro/i Classic 75mm', light: 'Dual SkyPanel S60-C' }
  ];

  const defaultDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        lens: LENS_MODES[p.lens] ? p.lens : 'hover',
        reelCat: 'all',
        shootDate: p.shootDate || defaultDate,
        shootType: p.shootType || 'commercial',
        shootDays: Number(p.shootDays) || 2,
        deliverables: Array.isArray(p.deliverables) ? p.deliverables : ['master4k', 'grade'],
        sfx: p.sfx !== false,
        bookings: Array.isArray(p.bookings) ? p.bookings : []
      };
    } catch {
      return { lens: 'hover', reelCat: 'all', shootDate: defaultDate, shootType: 'commercial', shootDays: 2, deliverables: ['master4k', 'grade'], sfx: true, bookings: [] };
    }
  }

  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ } }

  let audioCtx = null;
  function playShutter(freq = 720) {
    if (!state.sfx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.035);
      g.gain.setValueAtTime(0.03, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.035);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.035);
    } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // Stage 1: Optical Lens Mode
  function renderLens() {
    const m = LENS_MODES[state.lens];
    const hero = document.getElementById('optical');
    hero.className = `optical-hero ${m.cls}`;
    document.querySelectorAll('[data-lens]').forEach((b) => {
      const act = b.dataset.lens === state.lens;
      b.classList.toggle('active', act);
      b.setAttribute('aria-checked', String(act));
    });
    document.getElementById('lensTelemetry').innerHTML =
      `<span>Aperture: <strong>${m.ap}</strong></span><span>·</span>` +
      `<span>Focal Length: <strong>${m.fl}</strong></span><span>·</span>` +
      `<span>Focus Plane: <strong>${m.focus}</strong></span>`;
    renderQuote();
  }

  document.querySelectorAll('[data-lens]').forEach((b) => {
    b.addEventListener('click', () => { state.lens = b.dataset.lens; saveState(); playShutter(780); renderLens(); });
  });

  // Stage 2: Reels & Gear Breakdown
  function renderReels() {
    const grid = document.getElementById('reelGrid');
    const items = state.reelCat === 'all' ? REELS : REELS.filter((r) => r.cat === state.reelCat);
    grid.innerHTML = items.map((r) => `
      <article class="reel-card">
        <div class="reel-top mono-num"><span>${r.cat}</span><span>${r.runtime}</span></div>
        <h3>${r.title}</h3>
        <p>${r.desc}</p>
        <div class="gear-box mono-num">
          <div>Camera: <strong>${r.cam}</strong></div>
          <div>Optics: <strong>${r.lens}</strong></div>
          <div>Lighting: <strong>${r.light}</strong></div>
        </div>
      </article>`).join('');
  }

  document.querySelectorAll('[data-reel-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-reel-cat]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active'); state.reelCat = b.dataset.reelCat; playShutter(620); renderReels();
    });
  });

  // Stage 3: Shoot Booking & Instant Quote
  const dateEl = document.getElementById('shootDate');
  const typeEl = document.getElementById('shootType');
  const daysEl = document.getElementById('shootDays');

  function calcQuote() {
    const opt = typeEl.selectedOptions[0];
    const dayRate = Number(opt?.dataset.rate || 2800);
    const shootCost = dayRate * state.shootDays;
    const delivNodes = [...document.querySelectorAll('#delivGrid input:checked')];
    const delivCost = delivNodes.reduce((s, n) => s + Number(n.dataset.cost || 0), 0);
    return { typeLabel: opt?.textContent.split(' (')[0] || 'Commercial', dayRate, shootCost, delivCost, total: shootCost + delivCost };
  }

  function renderQuote() {
    dateEl.value = state.shootDate;
    typeEl.value = state.shootType;
    daysEl.value = String(state.shootDays);
    document.querySelectorAll('#delivGrid input').forEach((cb) => { cb.checked = state.deliverables.includes(cb.value); });

    const q = calcQuote();
    document.getElementById('quoteTotal').textContent = `$${q.total.toLocaleString('en-US')}`;
    document.getElementById('quoteMeta').textContent = `${q.typeLabel} · ${state.shootDays}d · Preferred Look: ${LENS_MODES[state.lens].label}`;
    document.getElementById('quoteBreakdown').innerHTML =
      `<div class="q-row"><span>Production (${state.shootDays}d × $${q.dayRate})</span><strong>$${q.shootCost.toLocaleString('en-US')}</strong></div>` +
      `<div class="q-row"><span>Post Deliverables (${state.deliverables.length})</span><strong>$${q.delivCost.toLocaleString('en-US')}</strong></div>`;

    document.getElementById('bookingCount').textContent = String(state.bookings.length);
    document.getElementById('savedBookingsList').innerHTML = state.bookings.map((b) =>
      `<div class="saved-item mono-num"><strong>${b.id}</strong> · ${b.type} (${b.date}) · <strong>$${b.total.toLocaleString('en-US')}</strong></div>`
    ).join('');
  }

  dateEl.addEventListener('change', () => { state.shootDate = dateEl.value; saveState(); renderQuote(); });
  typeEl.addEventListener('change', () => { state.shootType = typeEl.value; saveState(); playShutter(640); renderQuote(); });
  daysEl.addEventListener('change', () => { state.shootDays = Number(daysEl.value); saveState(); playShutter(660); renderQuote(); });
  document.getElementById('delivGrid').addEventListener('change', () => {
    state.deliverables = [...document.querySelectorAll('#delivGrid input:checked')].map((i) => i.value);
    saveState(); playShutter(580); renderQuote();
  });

  document.getElementById('shootForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('prodName').value.trim();
    const email = document.getElementById('prodEmail').value.trim();
    const err = document.getElementById('shootErr');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = 'Enter producer name and a valid email address.'; return;
    }
    err.textContent = '';
    const q = calcQuote();
    const rec = { id: 'RM-' + Math.floor(1000 + Math.random() * 9000), name, type: q.typeLabel, date: state.shootDate, total: q.total };
    state.bookings.unshift(rec);
    saveState();
    playShutter(880);
    renderQuote();
    showToast(`Locked studio quote ${rec.id} for ${name}.`);
  });

  const sfxBtn = document.getElementById('sfxToggleBtn');
  const syncSfx = () => { sfxBtn.textContent = state.sfx ? 'Shutter: On' : 'Shutter: Off'; sfxBtn.setAttribute('aria-pressed', String(state.sfx)); };
  sfxBtn.addEventListener('click', () => { state.sfx = !state.sfx; saveState(); syncSfx(); if (state.sfx) playShutter(760); });

  syncSfx();
  renderLens();
  renderReels();
  renderQuote();
})();

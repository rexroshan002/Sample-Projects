(() => {
  'use strict';

  const STORAGE_KEY = 'river_coastal_retreat_v3';
  const SEASONS = {
    dry: {
      desc: 'Calm morning glass seas with 28m coral visibility and crisp trade-wind evenings.',
      stats: [['27°C', 'Water Temp'], ['06:40 Low', 'Tide Window'], ['28 m', 'Reef Visibility']],
      exps: ['• Dawn glass-bottom mangrove drift', '• Outer coral wall free-diving', '• Starlight sandbar supper']
    },
    bloom: {
      desc: 'Peak bioluminescent plankton blooms inside the protected estuary cove.',
      stats: [['29°C', 'Water Temp'], ['19:15 High', 'Tide Window'], ['22 m', 'Reef Visibility']],
      exps: ['• Bioluminescent night kayaking', '• Manta ray cleaning station excursion', '• Botanical coastal foraging walk']
    },
    monsoon: {
      desc: 'Lush emerald rainforest canopy, dramatic swell breaks, and secluded wellness rates.',
      stats: [['26°C', 'Water Temp'], ['11:20 High', 'Tide Window'], ['14 m', 'Reef Visibility']],
      exps: ['• Guided rainforest waterfall hike', '• Wood-fired coastal sauna & cold plunge', '• Private chef spice-harvest tasting']
    }
  };

  const VILLAS = {
    lagoon: { name: 'Lagoon Pavilion', rate: 320 },
    cliff: { name: 'Cliffside Pool Villa', rate: 490 },
    estuary: { name: 'Estuary Reserve', rate: 680 }
  };

  const ADDONS = {
    kayak: { name: 'Bioluminescent Kayaking', price: 95 },
    reef: { name: 'Outer Reef Dive Charter', price: 160 },
    dining: { name: 'Private Tide-Line Dining', price: 140 }
  };

  const today = new Date();
  const fmtDate = (d) => d.toISOString().slice(0, 10);
  const defIn = fmtDate(new Date(today.getTime() + 7 * 86400000));
  const defOut = fmtDate(new Date(today.getTime() + 10 * 86400000));

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        season: SEASONS[p.season] ? p.season : 'dry',
        checkIn: p.checkIn || defIn,
        checkOut: p.checkOut || defOut,
        guests: Number(p.guests) || 2,
        villa: VILLAS[p.villa] ? p.villa : 'lagoon',
        addons: Array.isArray(p.addons) ? p.addons : ['kayak'],
        sfx: p.sfx !== false,
        trips: Array.isArray(p.trips) ? p.trips : []
      };
    } catch {
      return { season: 'dry', checkIn: defIn, checkOut: defOut, guests: 2, villa: 'lagoon', addons: ['kayak'], sfx: true, trips: [] };
    }
  }

  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ } }

  let audioCtx = null;
  function playChime(freq = 500) {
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

  // Stage 1: Seasonal Tide Widget
  function renderSeason() {
    const s = SEASONS[state.season];
    document.getElementById('seasonDesc').textContent = s.desc;
    document.getElementById('tideStats').innerHTML = s.stats.map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join('');
    document.getElementById('seasonExperiences').innerHTML = s.exps.map((e) => `<span>${e}</span>`).join('');
    document.querySelectorAll('[data-season]').forEach((b) => b.classList.toggle('active', b.dataset.season === state.season));
  }

  document.querySelectorAll('[data-season]').forEach((b) => {
    b.addEventListener('click', () => { state.season = b.dataset.season; saveState(); playChime(540); renderSeason(); });
  });

  // Stage 2: Villa & Expedition Tariff Builder
  const inEl = document.getElementById('checkInDate');
  const outEl = document.getElementById('checkOutDate');
  const guestsEl = document.getElementById('guestCount');

  function calcTariff() {
    const d1 = new Date(state.checkIn);
    const d2 = new Date(state.checkOut);
    const nights = Math.max(1, Math.min(21, Math.round((d2 - d1) / 86400000) || 3));
    const villa = VILLAS[state.villa];
    const stayCost = villa.rate * nights;
    const extraGuestFee = state.guests > 2 ? (state.guests - 2) * 45 * nights : 0;
    const addonCost = state.addons.reduce((s, id) => s + (ADDONS[id]?.price || 0), 0);
    const ecoLevy = Math.round((stayCost + addonCost) * 0.08);
    const grandTotal = stayCost + extraGuestFee + addonCost + ecoLevy;
    return { nights, villa, stayCost, extraGuestFee, addonCost, ecoLevy, grandTotal };
  }

  function renderBuilder() {
    inEl.value = state.checkIn;
    outEl.value = state.checkOut;
    guestsEl.value = String(state.guests);

    document.querySelectorAll('[data-villa]').forEach((b) => b.classList.toggle('active', b.dataset.villa === state.villa));
    document.querySelectorAll('#addonGrid input').forEach((cb) => { cb.checked = state.addons.includes(cb.value); });

    const t = calcTariff();
    document.getElementById('tariffVillaTitle').textContent = t.villa.name;
    document.getElementById('tariffStayMeta').textContent = `${t.nights} ${t.nights === 1 ? 'night' : 'nights'} · ${state.guests} guests (${state.checkIn} → ${state.checkOut})`;

    const lines = [
      [`${t.villa.name} × ${t.nights} nights`, `$${t.stayCost}`],
      ...(t.extraGuestFee ? [[`Additional guest supplement`, `$${t.extraGuestFee}`]] : []),
      ...state.addons.map((id) => [ADDONS[id].name, `$${ADDONS[id].price}`]),
      ['Coral & Eco Sanctuary Levy (8%)', `$${t.ecoLevy}`]
    ];
    document.getElementById('tariffLines').innerHTML = lines.map(([l, v]) => `<div class="t-line"><span>${l}</span><strong>${v}</strong></div>`).join('');
    document.getElementById('tariffGrandTotal').textContent = `$${t.grandTotal.toLocaleString('en-US')}`;
  }

  inEl.addEventListener('change', () => { state.checkIn = inEl.value; saveState(); renderBuilder(); });
  outEl.addEventListener('change', () => { state.checkOut = outEl.value; saveState(); renderBuilder(); });
  guestsEl.addEventListener('change', () => { state.guests = Number(guestsEl.value); saveState(); playChime(520); renderBuilder(); });
  document.querySelectorAll('[data-villa]').forEach((b) => {
    b.addEventListener('click', () => { state.villa = b.dataset.villa; saveState(); playChime(600); renderBuilder(); });
  });
  document.getElementById('addonGrid').addEventListener('change', () => {
    state.addons = [...document.querySelectorAll('#addonGrid input:checked')].map((i) => i.value);
    saveState(); playChime(560); renderBuilder();
  });

  // Stage 3: Itinerary Confirmation & Persistence
  document.getElementById('reserveForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const guest = document.getElementById('guestName').value.trim();
    const email = document.getElementById('guestEmail').value.trim();
    const err = document.getElementById('reserveErr');
    if (!guest || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = 'Enter lead guest name and a valid confirmation email.'; return;
    }
    err.textContent = '';
    const t = calcTariff();
    const trip = {
      id: 'RVR-' + Math.floor(10000 + Math.random() * 90000),
      guest,
      email,
      villa: t.villa.name,
      dates: `${state.checkIn} to ${state.checkOut} (${t.nights} nights)`,
      guests: state.guests,
      addons: state.addons.map((id) => ADDONS[id].name),
      total: t.grandTotal
    };
    state.trips.unshift(trip);
    saveState();
    playChime(760);
    renderItineraries();
    e.target.reset();
    showToast(`Confirmed stay ${trip.id}!`);
    document.getElementById('itineraries').scrollIntoView({ behavior: 'smooth' });
  });

  function renderItineraries() {
    document.getElementById('savedTripsCount').textContent = String(state.trips.length);
    const wrap = document.getElementById('itineraryList');
    if (!state.trips.length) {
      wrap.innerHTML = `<div class="empty-box">No coastal stays reserved yet. Complete Stage 2 above to generate and save a day-by-day printable itinerary.</div>`;
      return;
    }
    wrap.innerHTML = state.trips.map((tr) => `
      <article class="itin-card">
        <div class="itin-head">
          <strong class="mono-num">${tr.id} · ${tr.villa}</strong>
          <strong class="mono-num">$${tr.total.toLocaleString('en-US')}</strong>
        </div>
        <p style="font-size:0.86rem;margin-bottom:10px"><strong>${tr.guest}</strong> (${tr.guests} guests) · ${tr.dates}</p>
        <ul class="itin-days">
          <li><strong>Day 1:</strong> Private speedboat transfer &amp; sunset welcome check-in</li>
          <li><strong>Day 2:</strong> ${tr.addons.length ? tr.addons.join(' + ') : 'Leisure lagoon paddle & coral snorkel'}</li>
          <li><strong>Departure:</strong> Sunrise coastal breakfast &amp; hydro-transfer</li>
        </ul>
      </article>`).join('');
  }

  document.getElementById('printItineraryBtn').addEventListener('click', () => window.print());
  const sfxBtn = document.getElementById('sfxToggleBtn');
  const syncSfx = () => { sfxBtn.textContent = state.sfx ? 'Sound: On' : 'Sound: Off'; sfxBtn.setAttribute('aria-pressed', String(state.sfx)); };
  sfxBtn.addEventListener('click', () => { state.sfx = !state.sfx; saveState(); syncSfx(); if (state.sfx) playChime(620); });

  syncSfx();
  renderSeason();
  renderBuilder();
  renderItineraries();
})();
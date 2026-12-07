(() => {
  'use strict';

  const STORAGE_KEY = 'aerox_sneaker_studio_v3';
  const COLORWAYS = {
    red: { name: 'Crimson Nitro', img: 'img/red.webp', accent: '#ef4444', glow: 'rgba(239,68,68,0.32)', price: 185, stockByUs: { 7: 4, 8: 5, 9: 6, 10: 3, 11: 2, 12: 4 } },
    blue: { name: 'Cobalt Pulse', img: 'img/blue.png', accent: '#3b82f6', glow: 'rgba(59,130,246,0.32)', price: 190, stockByUs: { 7: 3, 8: 6, 9: 4, 10: 5, 11: 3, 12: 2 } },
    green: { name: 'Volt Apex', img: 'img/green.webp', accent: '#10b981', glow: 'rgba(16,185,129,0.32)', price: 195, stockByUs: { 7: 2, 8: 4, 9: 5, 10: 4, 11: 1, 12: 3 } }
  };

  const SIZES = [
    { us: 7, uk: 6, eu: 40 },
    { us: 8, uk: 7, eu: 41 },
    { us: 9, uk: 8, eu: 42.5 },
    { us: 10, uk: 9, eu: 44 },
    { us: 11, uk: 10, eu: 45 },
    { us: 12, uk: 11, eu: 46 }
  ];

  const DENSITIES = {
    race: { name: 'Featherlight Race', delta: 15, desc: 'Carbon-plated PEBA foam tuned for marathon race pace and explosive toe-off.', ret: 94, cush: 76, stab: 72, stack: '38 mm', weight: '192 g', drop: '8 mm' },
    daily: { name: 'Balanced Daily', delta: 0, desc: 'Dual-density nitrogen midsole balancing responsive energy return with daily durability.', ret: 86, cush: 86, stab: 88, stack: '35 mm', weight: '224 g', drop: '8 mm' },
    recovery: { name: 'Max Recovery', delta: 10, desc: 'Plush 42mm nitrogen geometry engineered for high-mileage impact protection.', ret: 79, cush: 96, stab: 91, stack: '42 mm', weight: '248 g', drop: '6 mm' }
  };

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        color: COLORWAYS[p.color] ? p.color : 'red',
        unit: p.unit || 'US',
        sizeUs: Number(p.sizeUs) || 9,
        density: DENSITIES[p.density] ? p.density : 'daily',
        light: Boolean(p.light),
        sfx: p.sfx !== false,
        bag: Array.isArray(p.bag) ? p.bag : [],
        promo: p.promo || '',
        reservations: Array.isArray(p.reservations) ? p.reservations : []
      };
    } catch {
      return { color: 'red', unit: 'US', sizeUs: 9, density: 'daily', light: false, sfx: true, bag: [], promo: '', reservations: [] };
    }
  }

  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ } }

  let audioCtx = null;
  function playTick(freq = 560) {
    if (!state.sfx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.04, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.045);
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

  // Stage 1: Cursor-Tracking 3D Tilt
  const tiltCard = document.getElementById('tiltCard');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    tiltCard.addEventListener('pointermove', (e) => {
      const r = tiltCard.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tiltCard.style.transform = `rotateY(${(x * 20).toFixed(2)}deg) rotateX(${(-y * 16).toFixed(2)}deg)`;
    });
    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  function getStockLeft(colorKey, sizeUs) {
    const base = COLORWAYS[colorKey].stockByUs[sizeUs] || 0;
    const used = state.bag.filter((i) => i.color === colorKey && i.sizeUs === sizeUs).length;
    return Math.max(0, base - used);
  }

  function renderStudio() {
    const cw = COLORWAYS[state.color];
    const dens = DENSITIES[state.density];
    const sizeObj = SIZES.find((s) => s.us === state.sizeUs) || SIZES[2];
    const stockLeft = getStockLeft(state.color, state.sizeUs);
    const unitPrice = cw.price + dens.delta;

    document.documentElement.style.setProperty('--accent', cw.accent);
    document.body.classList.toggle('light-theme', state.light);
    document.getElementById('themeToggleBtn').textContent = state.light ? 'Dark Mode' : 'Light Mode';
    document.getElementById('sfxToggleBtn').textContent = state.sfx ? 'SFX: On' : 'SFX: Off';

    document.getElementById('shoeImg').src = cw.img;
    document.getElementById('tiltGlow').style.background = `radial-gradient(circle, ${cw.glow}, transparent 70%)`;
    document.getElementById('colorName').textContent = cw.name;
    document.getElementById('colorwayTag').textContent = `${cw.name} · $${unitPrice}`;
    document.getElementById('stockTag').textContent = `${stockLeft} left in US ${sizeObj.us}`;

    document.querySelectorAll('[data-color]').forEach((b) => {
      const act = b.dataset.color === state.color;
      b.classList.toggle('active', act);
      b.setAttribute('aria-checked', String(act));
    });

    // Stage 2: Size Grid & Telemetry
    document.getElementById('sizeConversionReadout').textContent = `US ${sizeObj.us} / UK ${sizeObj.uk} / EU ${sizeObj.eu}`;
    const sizeGrid = document.getElementById('sizeGrid');
    sizeGrid.innerHTML = SIZES.map((s) => {
      const val = state.unit === 'US' ? `US ${s.us}` : state.unit === 'UK' ? `UK ${s.uk}` : `EU ${s.eu}`;
      const left = getStockLeft(state.color, s.us);
      return `<button type="button" class="size-btn${s.us === state.sizeUs ? ' active' : ''}" data-size-us="${s.us}" ${left <= 0 ? 'disabled' : ''}>${val}</button>`;
    }).join('');
    sizeGrid.querySelectorAll('[data-size-us]').forEach((b) => {
      b.addEventListener('click', () => {
        state.sizeUs = Number(b.getAttribute('data-size-us'));
        saveState();
        playTick(620);
        renderStudio();
      });
    });

    document.querySelectorAll('[data-density]').forEach((b) => b.classList.toggle('active', b.dataset.density === state.density));
    document.getElementById('configuredPrice').textContent = `$${unitPrice}`;
    document.getElementById('addToBagBtn').disabled = stockLeft <= 0;

    document.getElementById('densitySummary').textContent = dens.desc;
    document.getElementById('telemetryMeters').innerHTML = [
      ['Energy Return', dens.ret],
      ['Impact Cushioning', dens.cush],
      ['Lateral Stability', dens.stab]
    ].map(([label, pct]) => `
      <div>
        <div class="meter-row-top"><span>${label}</span><strong class="mono-num">${pct}%</strong></div>
        <div class="meter-track"><div class="meter-fill" style="width:${pct}%"></div></div>
      </div>`).join('');

    document.getElementById('telemetrySpecs').innerHTML = `
      <div><strong>${dens.stack}</strong><span>Stack Height</span></div>
      <div><strong>${dens.weight}</strong><span>Shoe Weight</span></div>
      <div><strong>${dens.drop}</strong><span>Heel Drop</span></div>`;
  }

  document.querySelectorAll('[data-color]').forEach((b) => {
    b.addEventListener('click', () => { state.color = b.dataset.color; saveState(); playTick(580); renderStudio(); });
  });
  document.querySelectorAll('[data-unit]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-unit]').forEach((x) => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('active'); b.setAttribute('aria-selected', 'true');
      state.unit = b.dataset.unit; saveState(); playTick(520); renderStudio();
    });
  });
  document.querySelectorAll('[data-density]').forEach((b) => {
    b.addEventListener('click', () => { state.density = b.dataset.density; saveState(); playTick(640); renderStudio(); });
  });
  document.getElementById('themeToggleBtn').addEventListener('click', () => { state.light = !state.light; saveState(); playTick(500); renderStudio(); });
  document.getElementById('sfxToggleBtn').addEventListener('click', () => { state.sfx = !state.sfx; saveState(); renderStudio(); if (state.sfx) playTick(660); });

  // Stage 3: Quick-Bag & Reservation Checkout
  const bagBackdrop = document.getElementById('bagBackdrop');
  const bagDrawer = document.getElementById('bagDrawer');
  const bagStep1 = document.getElementById('bagStep1');
  const bagStep2 = document.getElementById('bagStep2');

  function calcTotals() {
    const sub = state.bag.reduce((s, i) => s + i.price, 0);
    let disc = 0;
    if (state.promo === 'AERO15') disc = Math.round(sub * 0.15);
    if (state.promo === 'RUNFREE') disc = Math.min(sub, 25);
    return { sub, disc, tot: Math.max(0, sub - disc) };
  }

  function renderBag() {
    document.getElementById('bagCount').textContent = String(state.bag.length);
    const list = document.getElementById('bagItemsList');
    if (!state.bag.length) {
      list.innerHTML = `<div class="empty-box">Your bag is empty. Configure your size and foam density in Stage 2.</div>`;
    } else {
      list.innerHTML = state.bag.map((item, idx) => `
        <div class="bag-item">
          <div><strong>${item.name}</strong><br><span class="mono-num">US ${item.sizeUs} · ${item.densityName}</span></div>
          <div style="text-align:right"><strong class="mono-num">$${item.price}</strong><br><button type="button" data-rm-bag="${idx}">Remove</button></div>
        </div>`).join('');
      list.querySelectorAll('[data-rm-bag]').forEach((b) => {
        b.addEventListener('click', () => {
          state.bag.splice(Number(b.getAttribute('data-rm-bag')), 1);
          saveState(); playTick(380); renderStudio(); renderBag();
        });
      });
    }
    const { sub, disc, tot } = calcTotals();
    document.getElementById('bagSub').textContent = `$${sub}`;
    document.getElementById('bagDisc').textContent = `-$${disc}`;
    document.getElementById('bagTot').textContent = `$${tot}`;
    document.getElementById('toCheckoutStepBtn').disabled = state.bag.length === 0;
  }

  function openBag() {
    bagStep1.classList.add('active');
    bagStep2.classList.remove('active');
    bagBackdrop.hidden = false;
    bagDrawer.hidden = false;
    renderBag();
  }
  function closeBag() { bagBackdrop.hidden = true; bagDrawer.hidden = true; }

  document.getElementById('openBagBtn').addEventListener('click', openBag);
  document.getElementById('closeBagBtn').addEventListener('click', closeBag);
  bagBackdrop.addEventListener('click', closeBag);

  document.getElementById('addToBagBtn').addEventListener('click', () => {
    if (getStockLeft(state.color, state.sizeUs) <= 0) { showToast('Size out of stock.'); return; }
    const cw = COLORWAYS[state.color];
    const dens = DENSITIES[state.density];
    state.bag.push({ color: state.color, name: `AERO-X ${cw.name}`, sizeUs: state.sizeUs, densityName: dens.name, price: cw.price + dens.delta });
    saveState(); playTick(740); renderStudio(); openBag();
    showToast(`Locked ${cw.name} (US ${state.sizeUs}) in Bag.`);
  });

  document.getElementById('applyPromoBtn').addEventListener('click', () => {
    const code = document.getElementById('promoCodeInput').value.trim().toUpperCase();
    const msg = document.getElementById('promoMsg');
    if (code === 'AERO15' || code === 'RUNFREE') {
      state.promo = code; saveState();
      msg.textContent = code === 'AERO15' ? '15% runner discount applied.' : '$25 flat discount applied.';
      playTick(720); renderBag();
    } else {
      state.promo = ''; saveState();
      msg.textContent = 'Invalid promo code. Try AERO15 or RUNFREE.';
      renderBag();
    }
  });

  document.getElementById('toCheckoutStepBtn').addEventListener('click', () => {
    bagStep1.classList.remove('active');
    bagStep2.classList.add('active');
    playTick(600);
  });
  document.getElementById('backBagBtn').addEventListener('click', () => {
    bagStep2.classList.remove('active');
    bagStep1.classList.add('active');
  });

  bagStep2.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('chkName').value.trim();
    const email = document.getElementById('chkEmail').value.trim();
    const addr = document.getElementById('chkAddr').value.trim();
    const err = document.getElementById('chkErr');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !addr) {
      err.textContent = 'Complete your name, valid email, and shipping address.';
      return;
    }
    err.textContent = '';
    const { tot } = calcTotals();
    state.reservations.unshift({
      id: 'AX-' + Math.floor(10000 + Math.random() * 90000),
      name,
      items: state.bag.map((i) => `${i.name} (US ${i.sizeUs})`).join(', '),
      total: tot,
      date: new Date().toLocaleDateString()
    });
    state.bag = []; state.promo = '';
    saveState();
    playTick(820);
    closeBag();
    renderStudio();
    renderBag();
    renderReservations();
    showToast('Sneaker drop reserved and saved!');
  });

  function renderReservations() {
    document.getElementById('savedDropsCount').textContent = String(state.reservations.length);
    const grid = document.getElementById('reservationsGrid');
    if (!state.reservations.length) {
      grid.innerHTML = `<div class="empty-box">No confirmed reservations yet. Lock a size and complete Quick-Bag checkout to save your drop receipt here.</div>`;
      return;
    }
    grid.innerHTML = state.reservations.map((r) => `
      <article class="res-card">
        <div class="t-row"><strong class="mono-num">${r.id}</strong><span class="mono-num">${r.date}</span></div>
        <p style="margin:6px 0;color:var(--muted)">${r.items}</p>
        <div class="t-row"><span>${r.name}</span><strong class="mono-num">$${r.total}</strong></div>
      </article>`).join('');
  }

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBag(); });

  renderStudio();
  renderBag();
  renderReservations();
})();
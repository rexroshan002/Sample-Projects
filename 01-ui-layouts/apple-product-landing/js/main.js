(() => {
  'use strict';

  const STORAGE_KEY = 'rex_store_india_v3';
  const PRODUCTS = [
    {
      id: 'iphone-17-pro',
      name: 'iPhone 17 Pro',
      cat: 'iphone',
      catLabel: 'iPhone',
      basePrice: 134900,
      stock: 9,
      chip: 'A19 Pro · 6-core GPU',
      display: '6.3" ProMotion OLED 120Hz',
      battery: 'Up to 31 hrs video',
      weight: '198 g Titanium',
      desc: 'Grade-5 titanium chassis with 48MP tetraprism zoom and on-device spatial video.',
      finishes: [
        { name: 'Desert Titanium', hex: '#c5b49b' },
        { name: 'Natural Titanium', hex: '#9c9b97' },
        { name: 'Obsidian Black', hex: '#26272a' }
      ],
      storages: [
        { label: '256 GB', delta: 0 },
        { label: '512 GB', delta: 20000 },
        { label: '1 TB', delta: 40000 }
      ]
    },
    {
      id: 'macbook-pro-m4',
      name: 'MacBook Pro 14" M4 Pro',
      cat: 'mac',
      catLabel: 'Mac',
      basePrice: 199900,
      stock: 6,
      chip: 'M4 Pro · 14-core CPU',
      display: '14.2" Liquid Retina XDR',
      battery: 'Up to 24 hrs battery',
      weight: '1.60 kg Aluminum',
      desc: 'Sustained workstation power with 24GB unified memory, Thunderbolt 5, and nano-texture glass.',
      finishes: [
        { name: 'Space Black', hex: '#242629' },
        { name: 'Silver', hex: '#d4d6da' }
      ],
      storages: [
        { label: '512 GB SSD', delta: 0 },
        { label: '1 TB SSD', delta: 20000 },
        { label: '2 TB SSD', delta: 60000 }
      ]
    },
    {
      id: 'macbook-air-m4',
      name: 'MacBook Air 15" M4',
      cat: 'mac',
      catLabel: 'Mac',
      basePrice: 134900,
      stock: 11,
      chip: 'M4 · 10-core CPU',
      display: '15.3" Liquid Retina',
      battery: 'Up to 18 hrs battery',
      weight: '1.51 kg Fanless',
      desc: 'Silent fanless 15-inch canvas with dual external display support and 16GB baseline RAM.',
      finishes: [
        { name: 'Midnight', hex: '#232a36' },
        { name: 'Starlight', hex: '#dfd7c8' },
        { name: 'Sky Silver', hex: '#cfd5dd' }
      ],
      storages: [
        { label: '256 GB SSD', delta: 0 },
        { label: '512 GB SSD', delta: 20000 },
        { label: '1 TB SSD', delta: 40000 }
      ]
    },
    {
      id: 'ipad-pro-m4',
      name: 'iPad Pro 13" Tandem OLED',
      cat: 'ipad',
      catLabel: 'iPad',
      basePrice: 129900,
      stock: 7,
      chip: 'M4 · Neural Engine',
      display: '13" Ultra Retina XDR',
      battery: 'Up to 10 hrs active',
      weight: '579 g (5.1 mm)',
      desc: 'Ultra-thin 5.1 mm aluminum enclosure paired with Tandem OLED and Apple Pencil Pro haptics.',
      finishes: [
        { name: 'Space Black', hex: '#26282b' },
        { name: 'Silver', hex: '#d6d8dc' }
      ],
      storages: [
        { label: '256 GB', delta: 0 },
        { label: '512 GB', delta: 20000 },
        { label: '1 TB', delta: 60000 }
      ]
    },
    {
      id: 'airpods-max-usb',
      name: 'AirPods Max Studio',
      cat: 'audio',
      catLabel: 'Audio & Watch',
      basePrice: 59900,
      stock: 8,
      chip: 'Dual H2 Acoustic DSP',
      display: 'Anodized Aluminum Cups',
      battery: 'Up to 24 hrs ANC',
      weight: '384 g Knit Mesh',
      desc: 'Lossless USB-C studio monitoring with adaptive noise cancellation and head-tracked spatial audio.',
      finishes: [
        { name: 'Midnight', hex: '#272c38' },
        { name: 'Starlight', hex: '#dcd3c5' },
        { name: 'Cobalt Blue', hex: '#4b6687' }
      ],
      storages: [
        { label: 'USB-C Lossless', delta: 0 },
        { label: 'With Studio Cable', delta: 3500 }
      ]
    },
    {
      id: 'watch-ultra-3',
      name: 'Watch Ultra 3 Titanium',
      cat: 'audio',
      catLabel: 'Audio & Watch',
      basePrice: 89900,
      stock: 5,
      chip: 'S10 Dual-Core SiP',
      display: '49mm 3000-nit Sapphire',
      battery: 'Up to 72 hrs Low Power',
      weight: '61 g Satin Titanium',
      desc: 'Dual-frequency GPS, depth gauge to 40m, and satellite SOS in a corrosion-proof titanium case.',
      finishes: [
        { name: 'Satin Black', hex: '#262729' },
        { name: 'Natural Titanium', hex: '#a6a49f' }
      ],
      storages: [
        { label: 'Alpine Loop', delta: 0 },
        { label: 'Titanium Milanese', delta: 10000 }
      ]
    }
  ];

  const PROMOS = {
    REX2026: { type: 'flat', value: 5000, label: '₹5,000 Launch Privilege applied' },
    STUDENT10: { type: 'pct', value: 0.10, label: '10% Education Savings applied' }
  };

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        category: 'all',
        compareIds: Array.isArray(parsed.compareIds) && parsed.compareIds.length >= 2 ? parsed.compareIds : ['iphone-17-pro', 'macbook-pro-m4'],
        bag: Array.isArray(parsed.bag) ? parsed.bag : [],
        promoCode: parsed.promoCode || '',
        pincode: parsed.pincode || '',
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        sfxEnabled: parsed.sfxEnabled !== false,
        cfg: parsed.cfg || { modelId: 'iphone-17-pro', finishIdx: 0, storageIdx: 0, care: 'none', tradeIn: 0 }
      };
    } catch {
      return {
        category: 'all',
        compareIds: ['iphone-17-pro', 'macbook-pro-m4'],
        bag: [],
        promoCode: '',
        pincode: '',
        orders: [],
        sfxEnabled: true,
        cfg: { modelId: 'iphone-17-pro', finishIdx: 0, storageIdx: 0, care: 'none', tradeIn: 0 }
      };
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ }
  }

  const fmtInr = (n) => '₹' + Math.max(0, Math.round(n)).toLocaleString('en-IN');

  let audioCtx = null;
  function playChime(freq = 640, dur = 0.05) {
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function renderDeviceSvg(cat, accentHex) {
    const stroke = '#1d1d1f';
    if (cat === 'iphone') {
      return `<svg width="96" height="156" viewBox="0 0 96 156" aria-hidden="true">
        <rect x="8" y="6" width="80" height="144" rx="18" fill="${accentHex}" stroke="${stroke}" stroke-width="2.5"/>
        <rect x="14" y="12" width="68" height="132" rx="13" fill="#101216"/>
        <rect x="34" y="18" width="28" height="7" rx="3.5" fill="#27272a"/>
        <circle cx="30" cy="40" r="8" fill="#1f2937" stroke="#52525b" stroke-width="1.5"/>
        <circle cx="30" cy="60" r="8" fill="#1f2937" stroke="#52525b" stroke-width="1.5"/>
        <circle cx="50" cy="50" r="8" fill="#1f2937" stroke="#52525b" stroke-width="1.5"/>
      </svg>`;
    }
    if (cat === 'mac') {
      return `<svg width="180" height="122" viewBox="0 0 180 122" aria-hidden="true">
        <rect x="20" y="12" width="140" height="88" rx="9" fill="${accentHex}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="26" y="18" width="128" height="76" rx="5" fill="#111827"/>
        <path d="M6 102 H174 L166 112 H14 Z" fill="${accentHex}" stroke="${stroke}" stroke-width="2"/>
        <rect x="74" y="102" width="32" height="4" rx="2" fill="#6b7280"/>
      </svg>`;
    }
    if (cat === 'ipad') {
      return `<svg width="148" height="114" viewBox="0 0 148 114" aria-hidden="true">
        <rect x="10" y="10" width="128" height="94" rx="12" fill="${accentHex}" stroke="${stroke}" stroke-width="2.2"/>
        <rect x="16" y="16" width="116" height="82" rx="7" fill="#0f172a"/>
        <circle cx="74" cy="13" r="1.5" fill="#94a3b8"/>
      </svg>`;
    }
    return `<svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M26 62 C26 30 94 30 94 62" fill="none" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/>
      <rect x="18" y="54" width="22" height="40" rx="10" fill="${accentHex}" stroke="${stroke}" stroke-width="2.2"/>
      <rect x="80" y="54" width="22" height="40" rx="10" fill="${accentHex}" stroke="${stroke}" stroke-width="2.2"/>
    </svg>`;
  }

  function getStockLeft(productId) {
    const p = PRODUCTS.find((x) => x.id === productId);
    if (!p) return 0;
    const inBag = state.bag.filter((i) => i.productId === productId).reduce((s, i) => s + i.qty, 0);
    return Math.max(0, p.stock - inBag);
  }

  // Stage 1: Storefront Grid
  function renderCatalog() {
    const grid = document.getElementById('productGrid');
    const items = state.category === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === state.category);
    grid.innerHTML = items.map((p) => {
      const left = getStockLeft(p.id);
      const compared = state.compareIds.includes(p.id);
      return `
        <article class="p-card">
          <div class="p-art">${renderDeviceSvg(p.cat, p.finishes[0].hex)}</div>
          <span class="p-cat">${p.catLabel} · ${p.chip}</span>
          <h3>${p.name}</h3>
          <p class="p-desc">${p.desc}</p>
          <div class="p-price-row">
            <span class="p-price mono-num">From ${fmtInr(p.basePrice)}</span>
            <span class="p-stock mono-num${left <= 3 ? ' low' : ''}">${left > 0 ? `${left} in stock` : 'Out of stock'}</span>
          </div>
          <div class="p-actions">
            <button type="button" class="btn btn-primary btn-sm" data-configure-id="${p.id}">Configure</button>
            <button type="button" class="btn btn-outline btn-sm btn-compare${compared ? ' active' : ''}" data-compare-id="${p.id}">
              ${compared ? 'Comparing' : 'Compare'}
            </button>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-configure-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-configure-id');
        state.cfg = { modelId: id, finishIdx: 0, storageIdx: 0, care: 'none', tradeIn: 0 };
        saveState();
        playChime(660, 0.05);
        renderConfigurator();
        document.getElementById('configurator').scrollIntoView({ behavior: 'smooth' });
      });
    });

    grid.querySelectorAll('[data-compare-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-compare-id');
        if (state.compareIds.includes(id)) {
          if (state.compareIds.length <= 2) {
            showToast('Keep at least 2 devices in the comparison matrix.');
            return;
          }
          state.compareIds = state.compareIds.filter((x) => x !== id);
        } else {
          if (state.compareIds.length >= 3) state.compareIds.shift();
          state.compareIds.push(id);
        }
        saveState();
        playChime(580, 0.04);
        renderCatalog();
        renderCompareMatrix();
      });
    });
  }

  // Stage 1B: Side-by-Side Spec Matrix
  function renderCompareMatrix() {
    const wrap = document.getElementById('compareMatrix');
    const selected = state.compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    document.getElementById('compareNavCount').textContent = String(selected.length);

    wrap.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Specification</th>
            ${selected.map((p) => `<th>${p.name}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr><th>Starting Price</th>${selected.map((p) => `<td class="mono-num"><strong>${fmtInr(p.basePrice)}</strong></td>`).join('')}</tr>
          <tr><th>Silicon / Audio Chip</th>${selected.map((p) => `<td>${p.chip}</td>`).join('')}</tr>
          <tr><th>Display / Build</th>${selected.map((p) => `<td>${p.display}</td>`).join('')}</tr>
          <tr><th>Battery Life</th>${selected.map((p) => `<td class="mono-num">${p.battery}</td>`).join('')}</tr>
          <tr><th>Weight &amp; Enclosure</th>${selected.map((p) => `<td class="mono-num">${p.weight}</td>`).join('')}</tr>
          <tr><th>Action</th>${selected.map((p) => `<td><button type="button" class="btn btn-outline btn-sm" data-cfg-jump="${p.id}">Load in Configurator →</button></td>`).join('')}</tr>
        </tbody>
      </table>`;

    wrap.querySelectorAll('[data-cfg-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cfg = { modelId: btn.getAttribute('data-cfg-jump'), finishIdx: 0, storageIdx: 0, care: 'none', tradeIn: 0 };
        saveState();
        playChime(660, 0.05);
        renderConfigurator();
        document.getElementById('configurator').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // Stage 2: Deep Hardware Configurator
  const cfgModelSelect = document.getElementById('cfgModelSelect');
  const cfgTradeSelect = document.getElementById('cfgTradeSelect');
  cfgModelSelect.innerHTML = PRODUCTS.map((p) => `<option value="${p.id}">${p.name} — From ${fmtInr(p.basePrice)}</option>`).join('');

  function getConfiguredSpecs() {
    const product = PRODUCTS.find((p) => p.id === state.cfg.modelId) || PRODUCTS[0];
    const finish = product.finishes[state.cfg.finishIdx] || product.finishes[0];
    const storage = product.storages[state.cfg.storageIdx] || product.storages[0];
    const careCost = state.cfg.care === 'plus' ? 18900 : 0;
    const tradeIn = Number(state.cfg.tradeIn) || 0;
    const netPrice = Math.max(15000, product.basePrice + storage.delta + careCost - tradeIn);
    return { product, finish, storage, careCost, tradeIn, netPrice };
  }

  function renderConfigurator() {
    const { product, finish, storage, careCost, tradeIn, netPrice } = getConfiguredSpecs();
    cfgModelSelect.value = product.id;
    cfgTradeSelect.value = String(tradeIn);

    document.getElementById('cfgSvgStage').innerHTML = renderDeviceSvg(product.cat, finish.hex);
    document.getElementById('cfgDisplayTitle').textContent = product.name;
    document.getElementById('cfgDisplaySummary').textContent =
      `${finish.name} · ${storage.label}${careCost ? ' · AppleCare+' : ''}${tradeIn ? ` · -${fmtInr(tradeIn)} Trade-In` : ''}`;

    const stockLeft = getStockLeft(product.id);
    const stockNote = document.getElementById('cfgStockNote');
    stockNote.textContent = stockLeft > 0 ? `${stockLeft} units ready · Dispatch in 24h` : 'Currently out of stock';

    const finishRow = document.getElementById('cfgFinishRow');
    finishRow.innerHTML = product.finishes.map((f, idx) => `
      <button type="button" class="swatch-btn${idx === state.cfg.finishIdx ? ' active' : ''}" data-finish-idx="${idx}">
        <span class="swatch-dot" style="background:${f.hex}"></span>${f.name}
      </button>`).join('');
    finishRow.querySelectorAll('[data-finish-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cfg.finishIdx = Number(btn.getAttribute('data-finish-idx'));
        saveState();
        playChime(600, 0.04);
        renderConfigurator();
      });
    });

    const storageGrid = document.getElementById('cfgStorageGrid');
    storageGrid.innerHTML = product.storages.map((s, idx) => `
      <button type="button" class="opt-btn${idx === state.cfg.storageIdx ? ' active' : ''}" data-storage-idx="${idx}">
        ${s.label}<span class="mono-num">${s.delta ? `+${fmtInr(s.delta)}` : 'Included'}</span>
      </button>`).join('');
    storageGrid.querySelectorAll('[data-storage-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cfg.storageIdx = Number(btn.getAttribute('data-storage-idx'));
        saveState();
        playChime(620, 0.04);
        renderConfigurator();
      });
    });

    document.querySelectorAll('#cfgCareGrid [data-care]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-care') === state.cfg.care);
    });

    document.getElementById('cfgTotalPrice').textContent = fmtInr(netPrice);
    document.getElementById('cfgEmiNote').textContent = `From ${fmtInr(Math.round(netPrice / 12))}/mo with 12-mo No-Cost EMI`;
    document.getElementById('addConfiguredBtn').disabled = stockLeft <= 0;
  }

  cfgModelSelect.addEventListener('change', () => {
    state.cfg = { modelId: cfgModelSelect.value, finishIdx: 0, storageIdx: 0, care: state.cfg.care, tradeIn: state.cfg.tradeIn };
    saveState();
    playChime(580, 0.04);
    renderConfigurator();
  });

  cfgTradeSelect.addEventListener('change', () => {
    state.cfg.tradeIn = Number(cfgTradeSelect.value);
    saveState();
    playChime(540, 0.04);
    renderConfigurator();
  });

  document.querySelectorAll('#cfgCareGrid [data-care]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cfg.care = btn.getAttribute('data-care');
      saveState();
      playChime(620, 0.04);
      renderConfigurator();
    });
  });

  document.getElementById('addConfiguredBtn').addEventListener('click', () => {
    const { product, finish, storage, careCost, tradeIn, netPrice } = getConfiguredSpecs();
    if (getStockLeft(product.id) <= 0) {
      showToast('This device is currently out of stock.');
      return;
    }
    const skuKey = `${product.id}|${finish.name}|${storage.label}|${careCost}|${tradeIn}`;
    const existing = state.bag.find((i) => i.skuKey === skuKey);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({
        skuKey,
        productId: product.id,
        name: product.name,
        meta: `${finish.name} · ${storage.label}${careCost ? ' · AppleCare+' : ''}${tradeIn ? ` · Trade-In -${fmtInr(tradeIn)}` : ''}`,
        unitPrice: netPrice,
        qty: 1
      });
    }
    saveState();
    playChime(780, 0.07);
    renderCatalog();
    renderConfigurator();
    renderBag();
    openBagDrawer();
    showToast(`Added ${product.name} to Bag.`);
  });

  // Stage 3: Bag Drawer, GST, Pincode & Promo Logic
  const bagBackdrop = document.getElementById('bagBackdrop');
  const bagDrawer = document.getElementById('bagDrawer');

  function calcBagTotals() {
    const subtotal = state.bag.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const promo = PROMOS[state.promoCode];
    let discount = 0;
    if (promo && subtotal > 0) {
      discount = promo.type === 'flat' ? Math.min(subtotal, promo.value) : Math.round(subtotal * promo.value);
    }
    const taxable = Math.max(0, subtotal - discount);
    const gst = Math.round(taxable * 0.18);
    const grandTotal = taxable + gst;
    return { subtotal, discount, gst, grandTotal };
  }

  function renderBag() {
    const totalQty = state.bag.reduce((s, i) => s + i.qty, 0);
    document.getElementById('bagCount').textContent = String(totalQty);
    const list = document.getElementById('bagItemsList');

    if (!state.bag.length) {
      list.innerHTML = `<div class="empty-box">Your bag is empty. Configure a device in Stage 2 to add it here.</div>`;
    } else {
      list.innerHTML = state.bag.map((item, idx) => `
        <div class="bag-row">
          <div>
            <h4>${item.name}</h4>
            <p>${item.meta}</p>
            <div class="qty-wrap">
              <button type="button" class="qty-btn" data-qty-delta="-1" data-idx="${idx}" aria-label="Decrease quantity">−</button>
              <span class="mono-num">${item.qty}</span>
              <button type="button" class="qty-btn" data-qty-delta="1" data-idx="${idx}" aria-label="Increase quantity">+</button>
              <button type="button" class="remove-link" data-remove-idx="${idx}">Remove</button>
            </div>
          </div>
          <strong class="mono-num">${fmtInr(item.unitPrice * item.qty)}</strong>
        </div>`).join('');

      list.querySelectorAll('[data-qty-delta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-idx'));
          const delta = Number(btn.getAttribute('data-qty-delta'));
          const item = state.bag[idx];
          if (!item) return;
          if (delta > 0 && getStockLeft(item.productId) <= 0) {
            showToast('Maximum available inventory reached for this model.');
            return;
          }
          item.qty += delta;
          if (item.qty <= 0) state.bag.splice(idx, 1);
          saveState();
          playChime(520, 0.04);
          renderCatalog();
          renderConfigurator();
          renderBag();
        });
      });

      list.querySelectorAll('[data-remove-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.bag.splice(Number(btn.getAttribute('data-remove-idx')), 1);
          saveState();
          playChime(360, 0.05);
          renderCatalog();
          renderConfigurator();
          renderBag();
        });
      });
    }

    const { subtotal, discount, gst, grandTotal } = calcBagTotals();
    document.getElementById('bagSubtotal').textContent = fmtInr(subtotal);
    document.getElementById('bagDiscount').textContent = `-${fmtInr(discount)}`;
    document.getElementById('bagGst').textContent = fmtInr(gst);
    document.getElementById('bagGrandTotal').textContent = fmtInr(grandTotal);
    document.getElementById('proceedCheckoutBtn').disabled = state.bag.length === 0;

    if (state.promoCode && PROMOS[state.promoCode]) {
      document.getElementById('promoInput').value = state.promoCode;
      const ps = document.getElementById('promoStatus');
      ps.textContent = PROMOS[state.promoCode].label;
      ps.className = 'tool-note ok';
    }
  }

  function openBagDrawer() {
    bagBackdrop.hidden = false;
    bagDrawer.hidden = false;
    renderBag();
  }
  function closeBagDrawer() {
    bagBackdrop.hidden = true;
    bagDrawer.hidden = true;
  }

  document.getElementById('openBagBtn').addEventListener('click', () => { playChime(580, 0.04); openBagDrawer(); });
  document.getElementById('closeBagBtn').addEventListener('click', closeBagDrawer);
  bagBackdrop.addEventListener('click', closeBagDrawer);

  document.getElementById('checkPinBtn').addEventListener('click', () => {
    const pin = document.getElementById('pincodeInput').value.trim();
    const out = document.getElementById('pincodeStatus');
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      out.textContent = 'Enter a valid 6-digit Indian pincode (e.g. 560001).';
      out.className = 'tool-note err';
      return;
    }
    state.pincode = pin;
    saveState();
    const metro = /^[14567]/.test(pin);
    out.textContent = metro
      ? `Express delivery to ${pin}: Arrives tomorrow by 6 PM (Free insured courier).`
      : `Standard insured delivery to ${pin}: Arrives in 2–3 business days (Free).`;
    out.className = 'tool-note ok';
    playChime(680, 0.05);
  });

  document.getElementById('applyPromoBtn').addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();
    const out = document.getElementById('promoStatus');
    if (!PROMOS[code]) {
      state.promoCode = '';
      saveState();
      out.textContent = 'Invalid code. Try REX2026 or STUDENT10.';
      out.className = 'tool-note err';
      renderBag();
      return;
    }
    state.promoCode = code;
    saveState();
    out.textContent = PROMOS[code].label;
    out.className = 'tool-note ok';
    playChime(760, 0.06);
    renderBag();
  });

  // Stage 4: Multi-Step Checkout & Tax Invoice
  const checkoutModal = document.getElementById('checkoutModal');
  function setCheckoutStep(step) {
    document.querySelectorAll('[data-cstep]').forEach((s) => s.classList.toggle('active', Number(s.getAttribute('data-cstep')) === step));
    document.querySelectorAll('[data-cpanel]').forEach((p) => p.classList.toggle('active', Number(p.getAttribute('data-cpanel')) === step));
  }

  document.getElementById('proceedCheckoutBtn').addEventListener('click', () => {
    closeBagDrawer();
    if (state.pincode) document.getElementById('shipPin').value = state.pincode;
    const { grandTotal } = calcBagTotals();
    document.getElementById('payTotalReadout').textContent = fmtInr(grandTotal);
    document.getElementById('payEmiDetail').textContent = `${fmtInr(Math.round(grandTotal / 12))}/mo × 12 months · 0% interest`;
    setCheckoutStep(1);
    checkoutModal.hidden = false;
    playChime(620, 0.05);
  });

  function closeCheckout() { checkoutModal.hidden = true; }
  document.getElementById('closeCheckoutBtn').addEventListener('click', closeCheckout);
  document.getElementById('cancelCheckoutBtn').addEventListener('click', closeCheckout);

  document.getElementById('toPaymentBtn').addEventListener('click', () => {
    const name = document.getElementById('shipName').value.trim();
    const phone = document.getElementById('shipPhone').value.trim();
    const addr = document.getElementById('shipAddress').value.trim();
    const city = document.getElementById('shipCity').value.trim();
    const pin = document.getElementById('shipPin').value.trim();
    const err = document.getElementById('shipError');
    if (!name || !phone || !addr || !city || !/^[1-9][0-9]{5}$/.test(pin)) {
      err.textContent = 'Complete all shipping fields with a valid 6-digit Indian pincode.';
      return;
    }
    err.textContent = '';
    playChime(660, 0.05);
    setCheckoutStep(2);
  });

  document.getElementById('backToShipBtn').addEventListener('click', () => setCheckoutStep(1));

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const totals = calcBagTotals();
    const payMethod = document.querySelector('input[name="payMethod"]:checked')?.value || 'UPI Instant Pay';
    const order = {
      id: 'REX-IN-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      customer: document.getElementById('shipName').value.trim(),
      address: `${document.getElementById('shipAddress').value.trim()}, ${document.getElementById('shipCity').value.trim()} - ${document.getElementById('shipPin').value.trim()}`,
      payMethod,
      items: state.bag.map((i) => ({ ...i })),
      ...totals
    };

    state.orders.unshift(order);
    state.bag = [];
    state.promoCode = '';
    saveState();

    document.getElementById('invoicePreview').innerHTML = `
      <div class="inv-head">
        <div><strong>Tax Invoice · ${order.id}</strong><br><span>${order.date} · GSTIN 29AABCR4026M1Z8</span></div>
        <div class="mono-num"><strong>PAID</strong></div>
      </div>
      <p style="margin-bottom:10px"><strong>Ship To:</strong> ${order.customer} — ${order.address}<br><strong>Payment:</strong> ${order.payMethod}</p>
      ${order.items.map((i) => `<div class="inv-line"><span>${i.name} × ${i.qty} (${i.meta})</span><span class="mono-num">${fmtInr(i.unitPrice * i.qty)}</span></div>`).join('')}
      <div class="inv-line"><span>Promo Discount</span><span class="mono-num">-${fmtInr(order.discount)}</span></div>
      <div class="inv-line"><span>IGST (18%)</span><span class="mono-num">${fmtInr(order.gst)}</span></div>
      <div class="inv-line inv-total"><span>Total Paid</span><span class="mono-num">${fmtInr(order.grandTotal)}</span></div>`;

    setCheckoutStep(3);
    playChime(880, 0.09);
    renderCatalog();
    renderConfigurator();
    renderBag();
    renderOrders();
  });

  document.getElementById('printInvoiceBtn').addEventListener('click', () => window.print());
  document.getElementById('finishCheckoutBtn').addEventListener('click', () => {
    closeCheckout();
    showToast('Tax invoice saved to your local order history.');
  });

  function renderOrders() {
    document.getElementById('ordersNavCount').textContent = String(state.orders.length);
    const wrap = document.getElementById('ordersHistoryList');
    if (!state.orders.length) {
      wrap.innerHTML = `<div class="empty-box" style="grid-column:1/-1">No orders placed yet. Complete checkout to generate and persist a GST tax invoice here.</div>`;
      return;
    }
    wrap.innerHTML = state.orders.map((o) => `
      <article class="order-card">
        <div class="order-head">
          <strong class="mono-num">${o.id}</strong>
          <span class="mono-num">${o.date} · ${o.payMethod}</span>
        </div>
        <p class="order-items-mini">${o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
        <div class="order-head" style="margin-bottom:0">
          <span>${o.customer}</span>
          <strong class="mono-num">${fmtInr(o.grandTotal)} (incl. 18% GST)</strong>
        </div>
      </article>`).join('');
  }

  document.getElementById('clearOrdersBtn').addEventListener('click', () => {
    state.orders = [];
    saveState();
    renderOrders();
    showToast('Cleared local invoice records.');
  });

  // Filters, Reset Compare, Sound Toggle & Shortcuts
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.category = btn.dataset.cat || 'all';
      playChime(540, 0.04);
      renderCatalog();
    });
  });

  document.getElementById('resetCompareBtn').addEventListener('click', () => {
    state.compareIds = ['iphone-17-pro', 'macbook-pro-m4'];
    saveState();
    playChime(520, 0.04);
    renderCatalog();
    renderCompareMatrix();
  });

  const sfxBtn = document.getElementById('sfxToggleBtn');
  function syncSfxBtn() {
    sfxBtn.textContent = state.sfxEnabled ? 'Sound: On' : 'Sound: Off';
    sfxBtn.setAttribute('aria-pressed', String(state.sfxEnabled));
  }
  sfxBtn.addEventListener('click', () => {
    state.sfxEnabled = !state.sfxEnabled;
    saveState();
    syncSfxBtn();
    if (state.sfxEnabled) playChime(660, 0.05);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeBagDrawer(); closeCheckout(); }
    if (e.key.toLowerCase() === 'm' && !['INPUT', 'SELECT'].includes(document.activeElement?.tagName)) {
      state.sfxEnabled = !state.sfxEnabled;
      saveState();
      syncSfxBtn();
    }
  });

  syncSfxBtn();
  renderCatalog();
  renderCompareMatrix();
  renderConfigurator();
  renderBag();
  renderOrders();
})();
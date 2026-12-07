(function () {
  'use strict';

  const STORAGE_KEY = 'ms_fluent2_flagship_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PRODUCTS = [
    {
      id: 'surface-laptop',
      group: 'consumer',
      cat: 'COPILOT+ PC',
      name: 'Surface Laptop 7',
      price: 1299,
      img: 'img/card1.png',
      desc: '13.8" PixelSense Flow 120Hz display with 45 TOPS NPU and all-day battery.',
      specs: { Processor: 'Snapdragon X Elite', NPU: '45 TOPS', Battery: '22 Hours', Weight: '1.34 kg' },
    },
    {
      id: 'surface-pro',
      group: 'consumer',
      cat: '2-IN-1 OLED',
      name: 'Surface Pro 11 Flex',
      price: 1199,
      img: 'img/card2.png',
      desc: 'OLED HDR touch display paired with detachable wireless Flex Keyboard.',
      specs: { Processor: 'Snapdragon X Elite', NPU: '45 TOPS', Battery: '14 Hours', Weight: '0.89 kg' },
    },
    {
      id: 'surface-studio',
      group: 'consumer',
      cat: 'CREATOR WORKSTATION',
      name: 'Surface Studio Book',
      price: 2199,
      img: 'img/card3.png',
      desc: 'Pull-forward canvas hinge with RTX 4070 Studio GPU and tactile Slim Pen 2.',
      specs: { Processor: 'Core Ultra 9', NPU: '48 TOPS', Battery: '18 Hours', Weight: '1.89 kg' },
    },
    {
      id: 'xbox-series-x',
      group: 'consumer',
      cat: 'GAMING CONSOLE',
      name: 'Xbox Series X Galaxy',
      price: 599,
      img: 'img/card4.png',
      desc: '2TB NVMe console delivering native 4K 120fps and Quick Resume.',
      specs: { Processor: 'Custom Zen 2', NPU: '12 TFLOPS GPU', Battery: 'AC Mains', Weight: '4.45 kg' },
    },
    {
      id: 'm365-copilot',
      group: 'enterprise',
      cat: 'AI PRODUCTIVITY',
      name: 'Microsoft 365 Copilot',
      price: 360,
      img: 'img/card5.png',
      desc: 'Grounded enterprise AI across Teams, Word, Excel, and Outlook.',
      specs: { Processor: 'Cloud Grounded', NPU: 'Azure OpenAI', Battery: 'SaaS Seat/Yr', Weight: 'Zero Install' },
    },
    {
      id: 'azure-foundry',
      group: 'enterprise',
      cat: 'CLOUD AI',
      name: 'Azure AI Foundry Pack',
      price: 890,
      img: 'img/card6.jpg',
      desc: 'Production model routing, evaluation pipelines, and sovereign compliance.',
      specs: { Processor: 'H200 Clusters', NPU: '99.99% SLA', Battery: 'Global Edge', Weight: 'Cloud Tier' },
    },
    {
      id: 'surface-hub',
      group: 'enterprise',
      cat: 'HYBRID WORK',
      name: 'Surface Hub 3 (50")',
      price: 3499,
      img: 'img/card7.png',
      desc: 'Rotatable 4K smartboard running native Microsoft Teams Rooms.',
      specs: { Processor: 'Modular Compute', NPU: 'AI Framing', Battery: 'Mobile Stand', Weight: '28 kg' },
    },
    {
      id: 'defender-suite',
      group: 'enterprise',
      cat: 'ZERO TRUST',
      name: 'Microsoft Defender XDR',
      price: 499,
      img: 'img/card8.png',
      desc: 'Automated endpoint, identity, and cloud threat hunting in real time.',
      specs: { Processor: 'Security Copilot', NPU: '24/7 SOC', Battery: 'Annual Pack', Weight: 'Enterprise' },
    },
  ];

  const SLIDES = [
    {
      id: 'surface-laptop',
      label: 'Surface Laptop 7',
      kicker: 'NEW · COPILOT+ PC ARCHITECTURE',
      title: 'Surface Laptop 7 with 45 TOPS Neural Engine.',
      copy: '22-hour battery life, haptic precision glass trackpad, and on-device Studio Effects.',
      img: 'img/slide1.png',
    },
    {
      id: 'surface-pro',
      label: 'Surface Pro 11 OLED',
      kicker: 'ULTRA-FLEXIBLE · OLED HDR',
      title: 'Surface Pro 11 with detached Flex Keyboard.',
      copy: 'Shift effortlessly from tablet sketching to full desktop engineering anywhere.',
      img: 'img/showcase.jpeg',
    },
    {
      id: 'xbox-series-x',
      label: 'Xbox Series X 2TB',
      kicker: 'XBOX 2026 · 4K 120FPS',
      title: 'Power your dreams on console and Cloud.',
      copy: '2TB Special Edition console bundled with 3 months of Game Pass Ultimate.',
      img: 'img/xbox.png',
    },
  ];

  const FINISHES = ['Sapphire', 'Dune', 'Graphite'];
  const RAM_OPTS = [{ label: '16 GB', add: 0 }, { label: '32 GB', add: 250 }, { label: '64 GB', add: 550 }];
  const SSD_OPTS = [{ label: '512 GB', add: 0 }, { label: '1 TB', add: 200 }, { label: '2 TB', add: 480 }];

  const defaults = { bag: [], compare: ['surface-laptop', 'surface-pro'], account: 'personal', muted: false };
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : structuredClone(defaults);
    } catch {
      return structuredClone(defaults);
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

  let audioCtx = null;
  function playCue(freq = 500) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(0.03, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch {
      // ignore
    }
  }

  // DOM References
  const megaMenuBtn = document.getElementById('megaMenuBtn');
  const megaMenu = document.getElementById('megaMenu');
  const searchOpenBtn = document.getElementById('searchOpenBtn');
  const compareOpenBtn = document.getElementById('compareOpenBtn');
  const compareCount = document.getElementById('compareCount');
  const bagOpenBtn = document.getElementById('bagOpenBtn');
  const bagCount = document.getElementById('bagCount');
  const sfxBtn = document.getElementById('sfxBtn');

  const heroImg = document.getElementById('heroImg');
  const heroKicker = document.getElementById('heroKicker');
  const heroTitle = document.getElementById('heroTitle');
  const heroCopy = document.getElementById('heroCopy');
  const heroPrimaryCta = document.getElementById('heroPrimaryCta');
  const heroCompareCta = document.getElementById('heroCompareCta');
  const heroPlayToggle = document.getElementById('heroPlayToggle');
  const slideRails = document.getElementById('slideRails');

  const consumerGrid = document.getElementById('consumerGrid');
  const enterpriseGrid = document.getElementById('enterpriseGrid');

  const searchOverlay = document.getElementById('searchOverlay');
  const globalSearchInput = document.getElementById('globalSearchInput');
  const searchResults = document.getElementById('searchResults');
  const closeSearchBtn = document.getElementById('closeSearchBtn');

  const compareOverlay = document.getElementById('compareOverlay');
  const compareBody = document.getElementById('compareBody');
  const closeCompareBtn = document.getElementById('closeCompareBtn');

  const configDrawer = document.getElementById('configDrawer');
  const closeCfgBtn = document.getElementById('closeCfgBtn');
  const cfgTitle = document.getElementById('cfgTitle');
  const cfgImg = document.getElementById('cfgImg');
  const cfgFinishRow = document.getElementById('cfgFinishRow');
  const cfgRamRow = document.getElementById('cfgRamRow');
  const cfgSsdRow = document.getElementById('cfgSsdRow');
  const cfgCopilotCheck = document.getElementById('cfgCopilotCheck');
  const cfgTotalPrice = document.getElementById('cfgTotalPrice');
  const addToBagBtn = document.getElementById('addToBagBtn');

  const bagDrawer = document.getElementById('bagDrawer');
  const closeBagBtn = document.getElementById('closeBagBtn');
  const acctBtns = Array.from(document.querySelectorAll('.acct-btn'));
  const bagItemsList = document.getElementById('bagItemsList');
  const bagSummary = document.getElementById('bagSummary');
  const checkoutForm = document.getElementById('checkoutForm');
  const buyerEmail = document.getElementById('buyerEmail');
  const orderReceipt = document.getElementById('orderReceipt');
  const receiptCode = document.getElementById('receiptCode');
  const receiptText = document.getElementById('receiptText');
  const toast = document.getElementById('toast');

  let slideIdx = 0;
  let slideProgress = 0;
  let slidePlaying = !REDUCED_MOTION;
  let activeCfg = { product: PRODUCTS[0], finish: FINISHES[0], ram: RAM_OPTS[0], ssd: SSD_OPTS[0], copilot: false };
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  // Stage 1: Hero Carousel
  function buildRails() {
    slideRails.innerHTML = '';
    SLIDES.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-tab';
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `<strong>${s.label}</strong><div class="rail-bar"><div class="rail-progress" data-rp="${i}"></div></div>`;
      btn.addEventListener('click', () => {
        slideIdx = i;
        slideProgress = 0;
        renderSlide();
        playCue(460);
      });
      slideRails.appendChild(btn);
    });
  }

  function renderSlide() {
    const s = SLIDES[slideIdx];
    heroImg.src = s.img;
    heroImg.alt = s.label;
    heroKicker.textContent = s.kicker;
    heroTitle.textContent = s.title;
    heroCopy.textContent = s.copy;
    Array.from(slideRails.children).forEach((el, i) => {
      el.classList.toggle('is-active', i === slideIdx);
      el.setAttribute('aria-selected', String(i === slideIdx));
      const rp = el.querySelector('.rail-progress');
      if (rp) rp.style.width = i === slideIdx ? `${slideProgress}%` : '0%';
    });
  }

  setInterval(() => {
    if (!slidePlaying) return;
    slideProgress += 2;
    const rp = document.querySelector(`[data-rp="${slideIdx}"]`);
    if (rp) rp.style.width = `${Math.min(100, slideProgress)}%`;
    if (slideProgress >= 100) {
      slideIdx = (slideIdx + 1) % SLIDES.length;
      slideProgress = 0;
      renderSlide();
    }
  }, 110);

  heroPlayToggle.addEventListener('click', () => {
    slidePlaying = !slidePlaying;
    heroPlayToggle.setAttribute('aria-pressed', String(!slidePlaying));
    heroPlayToggle.textContent = slidePlaying ? 'Pause' : 'Play';
  });

  heroPrimaryCta.addEventListener('click', () => openConfigurator(SLIDES[slideIdx].id));
  heroCompareCta.addEventListener('click', () => toggleCompare(SLIDES[slideIdx].id));

  // Product Cards
  function renderCatalog() {
    consumerGrid.innerHTML = '';
    enterpriseGrid.innerHTML = '';
    PRODUCTS.forEach((p) => {
      const inCmp = state.compare.includes(p.id);
      const card = document.createElement('article');
      card.className = 'prod-card';
      card.innerHTML = `
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <div class="prod-body">
          <span class="mono prod-cat">${p.cat}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
          <span class="mono prod-price">From $${p.price.toLocaleString()}</span>
          <div class="prod-actions">
            <button type="button" class="btn-fluent" data-cfg="${p.id}">Configure</button>
            <button type="button" class="util-btn" data-cmp="${p.id}">${inCmp ? 'Compared ✓' : 'Compare'}</button>
          </div>
        </div>
      `;
      card.querySelector('[data-cfg]').addEventListener('click', () => openConfigurator(p.id));
      card.querySelector('[data-cmp]').addEventListener('click', () => toggleCompare(p.id));
      (p.group === 'consumer' ? consumerGrid : enterpriseGrid).appendChild(card);
    });
    compareCount.textContent = String(state.compare.length);
    bagCount.textContent = String(state.bag.reduce((s, i) => s + i.qty, 0));
  }

  // Stage 2: Search & Compare
  function renderSearch() {
    const q = globalSearchInput.value.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => !q || `${p.name} ${p.cat} ${p.desc}`.toLowerCase().includes(q));
    searchResults.innerHTML = '';
    list.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'sr-row';
      row.innerHTML = `
        <div><strong>${p.name}</strong><div class="mono" style="font-size:0.74rem;color:#4e5663;">${p.cat} · From $${p.price.toLocaleString()}</div></div>
        <button type="button" class="btn-fluent">Configure</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        searchOverlay.hidden = true;
        openConfigurator(p.id);
      });
      searchResults.appendChild(row);
    });
  }

  function toggleCompare(id) {
    const idx = state.compare.indexOf(id);
    if (idx >= 0) {
      state.compare.splice(idx, 1);
      showToast('Removed from comparison matrix');
    } else {
      if (state.compare.length >= 3) {
        showToast('Compare up to 3 devices at once');
        return;
      }
      state.compare.push(id);
      showToast('Added to comparison matrix');
    }
    saveState();
    renderCatalog();
    playCue(520);
  }

  function renderCompare() {
    const items = state.compare.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    if (!items.length) {
      compareBody.innerHTML = '<p>Pin up to 3 products from the catalog to compare hardware specs.</p>';
      return;
    }
    const specKeys = ['Processor', 'NPU', 'Battery', 'Weight'];
    compareBody.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr><th>Specification</th>${items.map((p) => `<th>${p.name}</th>`).join('')}</tr>
        </thead>
        <tbody>
          <tr><td>Base Price</td>${items.map((p) => `<td class="mono">$${p.price.toLocaleString()}</td>`).join('')}</tr>
          ${specKeys.map((k) => `<tr><td>${k}</td>${items.map((p) => `<td class="mono">${p.specs[k]}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  // Stage 3: Hardware Configurator
  function calcCfgTotal() {
    return activeCfg.product.price + activeCfg.ram.add + activeCfg.ssd.add + (activeCfg.copilot ? 199 : 0);
  }

  function renderConfigurator() {
    cfgTitle.textContent = activeCfg.product.name;
    cfgImg.src = activeCfg.product.img;
    cfgCopilotCheck.checked = activeCfg.copilot;

    cfgFinishRow.innerHTML = '';
    FINISHES.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `opt-btn${activeCfg.finish === f ? ' is-active' : ''}`;
      b.textContent = f;
      b.addEventListener('click', () => {
        activeCfg.finish = f;
        renderConfigurator();
        playCue(460);
      });
      cfgFinishRow.appendChild(b);
    });

    cfgRamRow.innerHTML = '';
    RAM_OPTS.forEach((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `opt-btn${activeCfg.ram.label === r.label ? ' is-active' : ''}`;
      b.textContent = r.add ? `${r.label} (+$${r.add})` : r.label;
      b.addEventListener('click', () => {
        activeCfg.ram = r;
        renderConfigurator();
        playCue(500);
      });
      cfgRamRow.appendChild(b);
    });

    cfgSsdRow.innerHTML = '';
    SSD_OPTS.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `opt-btn${activeCfg.ssd.label === s.label ? ' is-active' : ''}`;
      b.textContent = s.add ? `${s.label} (+$${s.add})` : s.label;
      b.addEventListener('click', () => {
        activeCfg.ssd = s;
        renderConfigurator();
        playCue(520);
      });
      cfgSsdRow.appendChild(b);
    });

    cfgTotalPrice.textContent = `$${calcCfgTotal().toLocaleString()}`;
  }

  function openConfigurator(id) {
    const p = PRODUCTS.find((x) => x.id === id) || PRODUCTS[0];
    activeCfg = { product: p, finish: FINISHES[0], ram: RAM_OPTS[0], ssd: SSD_OPTS[0], copilot: false };
    megaMenu.hidden = true;
    renderConfigurator();
    configDrawer.hidden = false;
    closeCfgBtn.focus();
  }

  cfgCopilotCheck.addEventListener('change', () => {
    activeCfg.copilot = cfgCopilotCheck.checked;
    cfgTotalPrice.textContent = `$${calcCfgTotal().toLocaleString()}`;
  });

  addToBagBtn.addEventListener('click', () => {
    const unitPrice = calcCfgTotal();
    const specLabel = `${activeCfg.finish} · ${activeCfg.ram.label} · ${activeCfg.ssd.label}${activeCfg.copilot ? ' + Copilot Pro' : ''}`;
    state.bag.push({
      id: Date.now().toString(36),
      name: activeCfg.product.name,
      spec: specLabel,
      price: unitPrice,
      qty: 1,
    });
    saveState();
    renderCatalog();
    configDrawer.hidden = true;
    renderBag();
    bagDrawer.hidden = false;
    playCue(640);
    showToast(`Added ${activeCfg.product.name} to Bag`);
  });

  // Stage 4: Bag & Enterprise/Personal Checkout
  function renderBag() {
    acctBtns.forEach((b) => {
      const active = b.dataset.acct === state.account;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    bagItemsList.innerHTML = '';
    if (state.bag.length === 0) {
      bagItemsList.innerHTML = '<p style="color:#4e5663;font-size:0.88rem;">Your Microsoft Bag is empty.</p>';
      bagSummary.innerHTML = '<div>Subtotal: $0</div>';
      return;
    }

    let sub = 0;
    state.bag.forEach((item) => {
      sub += item.price * item.qty;
      const row = document.createElement('div');
      row.className = 'bag-row';
      row.innerHTML = `
        <div><strong>${item.name}</strong><div style="font-size:0.74rem;color:#4e5663;">${item.spec}</div></div>
        <div class="mono" style="text-align:right;">
          <strong>$${(item.price * item.qty).toLocaleString()}</strong><br>
          <button type="button" class="util-btn" data-rm="${item.id}" style="margin-top:4px;padding:3px 7px;">Remove</button>
        </div>
      `;
      row.querySelector('[data-rm]').addEventListener('click', () => {
        state.bag = state.bag.filter((x) => x.id !== item.id);
        saveState();
        renderCatalog();
        renderBag();
      });
      bagItemsList.appendChild(row);
    });

    const discount = state.account === 'enterprise' ? Math.round(sub * 0.08) : 0;
    const total = sub - discount;
    bagSummary.innerHTML = `
      <div>Subtotal: $${sub.toLocaleString()}</div>
      ${discount ? `<div style="color:#0067b8;">Enterprise Volume (-8%): -$${discount.toLocaleString()}</div>` : ''}
      <div><strong>Total Due: $${total.toLocaleString()}</strong></div>
    `;
  }

  acctBtns.forEach((b) => {
    b.addEventListener('click', () => {
      state.account = b.dataset.acct;
      saveState();
      renderBag();
      playCue(480);
    });
  });

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.bag.length) {
      showToast('Add a device before checking out');
      return;
    }
    const email = buyerEmail.value.trim();
    if (!email.includes('@')) {
      showToast('Enter a valid receipt email');
      return;
    }
    const code = `MS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const count = state.bag.length;
    state.bag = [];
    saveState();
    renderCatalog();
    renderBag();
    orderReceipt.hidden = false;
    receiptCode.textContent = code;
    receiptText.textContent = `Confirmed ${count} item(s) under ${state.account.toUpperCase()} account. Order summary sent to ${email}.`;
    playCue(740);
    showToast(`Order ${code} confirmed`);
  });

  // Chrome & Shortcuts
  megaMenuBtn.addEventListener('click', () => {
    const next = !megaMenu.hidden;
    megaMenu.hidden = next;
    megaMenuBtn.setAttribute('aria-expanded', String(!next));
  });

  document.querySelectorAll('[data-quick-cfg],[data-open-cfg]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openConfigurator(el.dataset.quickCfg || el.dataset.openCfg);
    });
  });

  searchOpenBtn.addEventListener('click', () => {
    renderSearch();
    searchOverlay.hidden = false;
    globalSearchInput.focus();
  });
  closeSearchBtn.addEventListener('click', () => (searchOverlay.hidden = true));
  globalSearchInput.addEventListener('input', renderSearch);

  compareOpenBtn.addEventListener('click', () => {
    renderCompare();
    compareOverlay.hidden = false;
    closeCompareBtn.focus();
  });
  closeCompareBtn.addEventListener('click', () => (compareOverlay.hidden = true));

  closeCfgBtn.addEventListener('click', () => (configDrawer.hidden = true));
  bagOpenBtn.addEventListener('click', () => {
    orderReceipt.hidden = true;
    renderBag();
    bagDrawer.hidden = false;
    closeBagBtn.focus();
  });
  closeBagBtn.addEventListener('click', () => (bagDrawer.hidden = true));

  [searchOverlay, compareOverlay, configDrawer, bagDrawer].forEach((ov) => {
    ov.addEventListener('click', (e) => {
      if (e.target === ov) ov.hidden = true;
    });
  });

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'Muted' : 'SFX';
  }
  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playCue(500);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchOpenBtn.click();
    } else if (e.key === 'Escape') {
      megaMenu.hidden = true;
      searchOverlay.hidden = true;
      compareOverlay.hidden = true;
      configDrawer.hidden = true;
      bagDrawer.hidden = true;
    }
  });

  buildRails();
  renderSlide();
  syncAudioUI();
  renderCatalog();
})();
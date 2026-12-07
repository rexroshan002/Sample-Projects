(() => {
  const STORAGE_KEY = 'gridbizz_agency_v3';

  const TIERS = {
    pro: {
      id: 'pro',
      name: 'Studio Pro',
      monthly: 2990,
      annual: 2390
    },
    enterprise: {
      id: 'enterprise',
      name: 'Enterprise Grid',
      monthly: 5990,
      annual: 4790
    }
  };

  const CAPABILITIES = [
    {
      id: 'analytics',
      icon: '01',
      title: 'Analytics & Telemetry',
      short: 'Funnel attribution, Core Web Vitals dashboards, and cohort conversion tracking.',
      sla: 'Weekly Growth Report',
      turnaround: 'Sprint Week 1',
      lead: 'Data & CRO Strategist',
      addonPrice: 450,
      deliverables: [
        'Privacy-first event taxonomy & conversion funnel map',
        'Live LCP / INP / CLS performance alerting',
        'Monthly A/B experiment roadmap & statistical readout'
      ]
    },
    {
      id: 'marketing',
      icon: '02',
      title: 'Growth & Brand Ops',
      short: 'High-contrast campaign landing systems, messaging architecture, and SEO schema.',
      sla: '48h Campaign Turnaround',
      turnaround: 'Ongoing Weekly',
      lead: 'Creative Director',
      addonPrice: 600,
      deliverables: [
        'Modular landing page templates built on CSS Grid',
        'Technical SEO metadata, OpenGraph cards & structured JSON-LD',
        'Editorial art direction and typography guidelines'
      ]
    },
    {
      id: 'development',
      icon: '03',
      title: 'Full-Stack Engineering',
      short: 'Accessible frontend architecture, API integrations, and sub-second static/edge builds.',
      sla: 'Daily PR Reviews',
      turnaround: '5-Day Sprints',
      lead: 'Principal Frontend Architect',
      addonPrice: 850,
      deliverables: [
        'Component library with WCAG 2.2 AA focus & keyboard parity',
        'Zero-bloat CSS custom property token architecture',
        'End-to-end automated regression & deployment pipeline'
      ]
    },
    {
      id: 'support',
      icon: '04',
      title: 'Dedicated Release Support',
      short: 'Priority incident triage, launch war-rooms, and continuous accessibility monitoring.',
      sla: '4h Priority SLA',
      turnaround: 'Always On',
      lead: 'Technical Producer',
      addonPrice: 350,
      deliverables: [
        'Dedicated Slack channel with senior engineering access',
        'Pre-launch QA sweeps across mobile & desktop viewports',
        'Quarterly architecture health & dependency audit'
      ]
    }
  ];

  const PORTFOLIO = [
    {
      id: 'w1',
      title: 'Atelier Workspace System',
      category: 'BRAND ARCHITECTURE',
      metrics: 'LCP 0.64s · +41% Leads',
      desc: 'Full editorial grid redesign and hardware showcase studio built for an industrial design collective.',
      img: 'img/pexels-designecologist-1779487.jpg'
    },
    {
      id: 'w2',
      title: 'Red Sea Coastal Expedition',
      category: 'DIGITAL FLAGSHIP',
      metrics: '99 Lighthouse · 2.4x Dwell',
      desc: 'Spatial storytelling platform pairing atmospheric landscape photography with instant itinerary quoting.',
      img: 'img/neom-StbFt6TU1xs-unsplash.jpg'
    },
    {
      id: 'w3',
      title: 'Kinetix Botanical Commerce',
      category: 'EDITORIAL E-COMMERCE',
      metrics: '+34% Checkout Speed',
      desc: 'Tactile product catalog with sub-second collection filtering and transparent subscription configurators.',
      img: 'img/pexels-michaela-295826.jpg'
    },
    {
      id: 'w4',
      title: 'Monolith Swiss Grid Spec',
      category: 'DESIGN SYSTEM',
      metrics: '48 Primitives · 14 KB CSS',
      desc: 'Asymmetric 12-column design token framework powering six international fintech storefronts.',
      svgPalette: ['#16181c', '#d94e28', '#f4f2ec'],
      svgCode: 'GRID // 12-COL'
    },
    {
      id: 'w5',
      title: 'Vektor Spatial Analytics',
      category: 'PRODUCT INTERFACE',
      metrics: '24ms INP · WCAG AA',
      desc: 'Real-time operational telemetry suite designed for low-fatigue long-session analysts.',
      svgPalette: ['#1e262f', '#38bdf8', '#e2e8f0'],
      svgCode: 'TELEMETRY // 05'
    },
    {
      id: 'w6',
      title: 'Solstice Architectural Index',
      category: 'PUBLISHING ENGINE',
      metrics: '100 SEO · Zero CLS',
      desc: 'Multi-issue interactive monograph built for structural architects and urban planners.',
      svgPalette: ['#241e1a', '#eab308', '#f7f3eb'],
      svgCode: 'INDEX // 2026'
    }
  ];

  function loadState() {
    const defaults = {
      cycle: 'annual',
      muted: false,
      bookings: []
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        cycle: parsed.cycle === 'monthly' ? 'monthly' : 'annual',
        muted: Boolean(parsed.muted),
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : []
      };
    } catch {
      return defaults;
    }
  }

  let state = loadState();
  let audioCtx = null;
  let activeLightboxIndex = 0;
  let activeDrawerCapability = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage failure
    }
  }

  function playCue(kind = 'tick') {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'confirm') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.12);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'nav' ? 420 : 580, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // audio optional
    }
  }

  function toast(msg) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = msg;
    stack.appendChild(node);
    window.setTimeout(() => node.remove(), 3000);
  }

  function money(n) {
    return '$' + Number(n).toLocaleString('en-US');
  }

  function makeEditorialSvg(item) {
    const [bg, accent, fg] = item.svgPalette;
    return `
      <svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${item.title}">
        <rect width="640" height="420" fill="${bg}"/>
        <g stroke="${fg}" stroke-opacity="0.14" stroke-width="1">
          <line x1="160" y1="0" x2="160" y2="420"/>
          <line x1="320" y1="0" x2="320" y2="420"/>
          <line x1="480" y1="0" x2="480" y2="420"/>
          <line x1="0" y1="140" x2="640" y2="140"/>
          <line x1="0" y1="280" x2="640" y2="280"/>
        </g>
        <rect x="44" y="44" width="220" height="190" rx="10" fill="${accent}" fill-opacity="0.92"/>
        <rect x="292" y="44" width="304" height="86" rx="8" fill="${fg}" fill-opacity="0.12"/>
        <rect x="292" y="150" width="180" height="84" rx="8" fill="${fg}" fill-opacity="0.22"/>
        <circle cx="534" cy="192" r="42" fill="none" stroke="${accent}" stroke-width="4"/>
        <text x="44" y="340" fill="${fg}" font-family="monospace" font-size="22" font-weight="600">${item.svgCode}</text>
        <text x="44" y="374" fill="${fg}" fill-opacity="0.7" font-family="sans-serif" font-size="16">${item.title}</text>
      </svg>`;
  }

  function renderPricing() {
    document.querySelectorAll('[data-cycle]').forEach((btn) => {
      const active = btn.dataset.cycle === state.cycle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const proPrice = TIERS.pro[state.cycle];
    const entPrice = TIERS.enterprise[state.cycle];
    document.getElementById('pricePro').textContent = money(proPrice);
    document.getElementById('priceEnterprise').textContent = money(entPrice);

    const proSave = (TIERS.pro.monthly - TIERS.pro.annual) * 12;
    const entSave = (TIERS.enterprise.monthly - TIERS.enterprise.annual) * 12;

    document.getElementById('subPro').textContent =
      state.cycle === 'annual' ? `Billed annually · saves ${money(proSave)}/yr` : 'Flexible month-to-month · pause anytime';
    document.getElementById('subEnterprise').textContent =
      state.cycle === 'annual' ? `Billed annually · saves ${money(entSave)}/yr` : 'Flexible month-to-month · dedicated pod';
  }

  function renderCapabilities() {
    const grid = document.getElementById('capabilitiesGrid');
    grid.innerHTML = CAPABILITIES.map(
      (c) => `
        <button type="button" class="cap-card" data-cap-id="${c.id}">
          <span class="cap-icon mono">${c.icon}</span>
          <h3>${c.title}</h3>
          <p>${c.short}</p>
          <span class="cap-cta mono">Inspect deliverables →</span>
        </button>`
    ).join('');
  }

  function renderPortfolio() {
    const grid = document.getElementById('portfolioGrid');
    grid.innerHTML = PORTFOLIO.map((item, idx) => {
      const media = item.img
        ? `<img src="${item.img}" alt="${item.title}" loading="lazy" />`
        : makeEditorialSvg(item);
      return `
        <button type="button" class="work-card" data-lb-index="${idx}" aria-label="Open ${item.title} in lightbox">
          <div class="work-thumb">${media}</div>
          <div class="work-meta">
            <div>
              <h3>${item.title}</h3>
              <span class="mono">${item.category}</span>
            </div>
            <span class="mono">${item.metrics}</span>
          </div>
        </button>`;
    }).join('');
  }

  function renderBookings() {
    const container = document.getElementById('bookingsContainer');
    const chip = document.getElementById('bookingCountChip');
    chip.textContent = String(state.bookings.length);

    if (!state.bookings.length) {
      container.innerHTML = `
        <div class="empty-vault">
          No plan reservations saved yet. Click <strong>Configure Studio Pro</strong> or <strong>Enterprise Grid</strong> above to build a custom retainer brief.
        </div>`;
      return;
    }

    container.innerHTML = state.bookings
      .map(
        (b) => `
        <article class="booking-receipt">
          <div class="receipt-head">
            <span class="mono receipt-id">${b.ref}</span>
            <span class="mono">${b.date}</span>
          </div>
          <h3 class="receipt-title">${b.company} — ${b.tierName} (${b.cycle})</h3>
          <p class="receipt-details">Contact: ${b.name} (${b.email})</p>
          <p class="receipt-details">Accelerators: ${b.addons.length ? b.addons.join(', ') : 'Standard Core Retainer'}</p>
          <strong class="mono">${b.totalLabel}</strong>
        </article>`
      )
      .join('');
  }

  /* Drawer Logic */
  const drawer = document.getElementById('deliverableDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function openDrawer(capId) {
    const cap = CAPABILITIES.find((c) => c.id === capId);
    if (!cap) return;
    activeDrawerCapability = cap;
    document.getElementById('drawerKicker').textContent = `DISCIPLINE ${cap.icon} // DELIVERABLES`;
    document.getElementById('drawerHeading').textContent = cap.title;
    document.getElementById('drawerContent').innerHTML = `
      <p>${cap.short}</p>
      <dl class="sla-box">
        <dt>Service SLA</dt><dd>${cap.sla}</dd>
        <dt>Sprint Cadence</dt><dd>${cap.turnaround}</dd>
        <dt>Assigned Lead</dt><dd>${cap.lead}</dd>
        <dt>Accelerator Rate</dt><dd>+${money(cap.addonPrice)}/mo</dd>
      </dl>
      <div>
        <h3>Included Sprint Artifacts</h3>
        <ul class="drawer-list">
          ${cap.deliverables.map((d) => `<li>${d}</li>`).join('')}
        </ul>
      </div>`;
    drawer.hidden = false;
    drawerBackdrop.hidden = false;
    document.getElementById('closeDrawerBtn').focus();
    playCue('nav');
  }

  function closeDrawer() {
    drawer.hidden = true;
    drawerBackdrop.hidden = true;
  }

  /* Lightbox Logic */
  const lightbox = document.getElementById('lightboxModal');

  function renderLightboxSlide(index) {
    activeLightboxIndex = (index + PORTFOLIO.length) % PORTFOLIO.length;
    const item = PORTFOLIO[activeLightboxIndex];
    document.getElementById('lightboxCounter').textContent =
      `${String(activeLightboxIndex + 1).padStart(2, '0')} / ${String(PORTFOLIO.length).padStart(2, '0')}`;
    document.getElementById('lightboxCat').textContent = item.category;
    document.getElementById('lightboxTitle').textContent = item.title;
    document.getElementById('lightboxDesc').textContent = item.desc;
    document.getElementById('lightboxMetrics').textContent = item.metrics;
    document.getElementById('lbMediaWrap').innerHTML = item.img
      ? `<img src="${item.img}" alt="${item.title}" />`
      : makeEditorialSvg(item);
  }

  function openLightbox(index) {
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.getElementById('closeLightboxBtn').focus();
    playCue('nav');
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  /* Stage 3 Booking Modal */
  const bookingModal = document.getElementById('bookingModal');
  const bmTier = document.getElementById('bmTier');
  const bmCycle = document.getElementById('bmCycle');
  const modalAddonChecks = document.getElementById('modalAddonChecks');

  function buildModalAddons(precheckId) {
    modalAddonChecks.innerHTML = CAPABILITIES.map(
      (c) => `
        <div class="addon-row">
          <label>
            <input type="checkbox" name="addon" value="${c.id}" ${c.id === precheckId ? 'checked' : ''} />
            <span>${c.title}</span>
          </label>
          <span class="mono">+${money(c.addonPrice)}/mo</span>
        </div>`
    ).join('');
  }

  function updateModalTotal() {
    const tier = TIERS[bmTier.value] || TIERS.pro;
    const cycle = bmCycle.value === 'monthly' ? 'monthly' : 'annual';
    const checked = Array.from(modalAddonChecks.querySelectorAll('input:checked')).map((el) => el.value);
    const addonSum = checked.reduce((sum, id) => {
      const cap = CAPABILITIES.find((c) => c.id === id);
      return sum + (cap ? cap.addonPrice : 0);
    }, 0);
    const total = tier[cycle] + addonSum;
    document.getElementById('modalLiveTotal').textContent = `${money(total)}/mo`;
  }

  function openBookingModal(tierId = 'pro', precheckCapId = null) {
    bmTier.value = TIERS[tierId] ? tierId : 'pro';
    bmCycle.value = state.cycle;
    buildModalAddons(precheckCapId);
    updateModalTotal();
    document.getElementById('bookingFormError').textContent = '';
    bookingModal.hidden = false;
    document.getElementById('bmName').focus();
    playCue('nav');
  }

  function closeBookingModal() {
    bookingModal.hidden = true;
  }

  /* Bind Events */
  document.querySelectorAll('[data-cycle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cycle = btn.dataset.cycle;
      saveState();
      playCue('tick');
      renderPricing();
    });
  });

  document.getElementById('capabilitiesGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-cap-id]');
    if (card) openDrawer(card.dataset.capId);
  });

  document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);
  document.getElementById('drawerBookBtn').addEventListener('click', () => {
    const capId = activeDrawerCapability ? activeDrawerCapability.id : null;
    closeDrawer();
    openBookingModal('pro', capId);
  });

  document.getElementById('portfolioGrid').addEventListener('click', (e) => {
    const card = e.target.closest('[data-lb-index]');
    if (card) openLightbox(Number(card.dataset.lbIndex));
  });

  document.getElementById('launchLightboxHero').addEventListener('click', () => openLightbox(0));
  document.getElementById('closeLightboxBtn').addEventListener('click', closeLightbox);
  document.getElementById('lbPrevBtn').addEventListener('click', () => {
    playCue('tick');
    renderLightboxSlide(activeLightboxIndex - 1);
  });
  document.getElementById('lbNextBtn').addEventListener('click', () => {
    playCue('tick');
    renderLightboxSlide(activeLightboxIndex + 1);
  });

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => openBookingModal(btn.dataset.openBooking));
  });

  document.getElementById('closeBookingBtn').addEventListener('click', closeBookingModal);
  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) closeBookingModal();
  });

  bmTier.addEventListener('change', () => {
    playCue('tick');
    updateModalTotal();
  });
  bmCycle.addEventListener('change', () => {
    playCue('tick');
    updateModalTotal();
  });
  modalAddonChecks.addEventListener('change', () => {
    playCue('tick');
    updateModalTotal();
  });

  document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('bmName').value.trim();
    const email = document.getElementById('bmEmail').value.trim();
    const company = document.getElementById('bmCompany').value.trim();
    const errEl = document.getElementById('bookingFormError');

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || company.length < 2) {
      errEl.textContent = 'Please provide your name, a valid work email, and your brand/project name.';
      playCue('tick');
      return;
    }

    const tier = TIERS[bmTier.value] || TIERS.pro;
    const cycle = bmCycle.value === 'monthly' ? 'monthly' : 'annual';
    const checkedIds = Array.from(modalAddonChecks.querySelectorAll('input:checked')).map((el) => el.value);
    const selectedCaps = CAPABILITIES.filter((c) => checkedIds.includes(c.id));
    const total = tier[cycle] + selectedCaps.reduce((s, c) => s + c.addonPrice, 0);

    const record = {
      ref: `GRID-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      email,
      company,
      tierName: tier.name,
      cycle,
      addons: selectedCaps.map((c) => c.title),
      totalLabel: `${money(total)}/mo (${cycle})`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    state.bookings = [record, ...state.bookings].slice(0, 8);
    state.cycle = cycle;
    saveState();
    renderPricing();
    renderBookings();
    closeBookingModal();
    e.target.reset();
    playCue('confirm');
    toast(`Reservation ${record.ref} confirmed and saved.`);
    document.getElementById('bookings').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('clearBookingsBtn').addEventListener('click', () => {
    state.bookings = [];
    saveState();
    renderBookings();
    playCue('tick');
    toast('Saved booking history cleared.');
  });

  const audioBtn = document.getElementById('audioMuteBtn');
  const syncMuteBtn = () => {
    audioBtn.classList.toggle('is-muted', state.muted);
    audioBtn.setAttribute('aria-pressed', String(state.muted));
  };
  audioBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncMuteBtn();
    if (!state.muted) playCue('tick');
    toast(state.muted ? 'UI audio muted' : 'UI audio enabled');
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (e.key === 'Escape') {
      if (!lightbox.hidden) closeLightbox();
      else if (!bookingModal.hidden) closeBookingModal();
      else if (!drawer.hidden) closeDrawer();
      return;
    }
    if (!lightbox.hidden) {
      if (e.key === 'ArrowRight') {
        playCue('tick');
        renderLightboxSlide(activeLightboxIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        playCue('tick');
        renderLightboxSlide(activeLightboxIndex - 1);
      }
      return;
    }
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && e.key.toLowerCase() === 'm') {
      audioBtn.click();
    }
  });

  /* Init */
  syncMuteBtn();
  renderPricing();
  renderCapabilities();
  renderPortfolio();
  renderBookings();
})();

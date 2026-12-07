(() => {
  const STORAGE_KEY = 'apptheme_studio_state_v3';

  const PLANS = {
    starter: {
      id: 'starter',
      name: 'Starter Foundation',
      badge: 'Core System',
      tagline: 'Token foundation and responsive UI kit for seed & Series A teams.',
      monthly: 3200,
      annual: 2560,
      recommendedFor: 'design',
      features: [
        'Complete CSS custom property token library',
        '18 accessible responsive UI primitives',
        'WCAG 2.2 AA contrast & keyboard audit',
        'Bi-weekly async engineering reviews'
      ],
      specs: {
        sla: '24h async response',
        delivery: '3 weeks to v1.0 release',
        engineers: '1 Principal Architect',
        stack: 'HTML/CSS, React, TypeScript, Figma Tokens',
        deliverables: [
          'Canonical theme & spacing token JSON + CSS output',
          'Responsive navigation, modal, drawer, and form primitives',
          'Automated Lighthouse & contrast CI workflow'
        ]
      }
    },
    growth: {
      id: 'growth',
      name: 'Growth Studio',
      badge: 'Most Popular',
      tagline: 'Dedicated design system & frontend velocity pod for scaling products.',
      monthly: 6500,
      annual: 5200,
      recommendedFor: 'runtime',
      features: [
        'Everything in Starter Foundation',
        '42 production interactive components & drawers',
        'Edge performance tuning (sub-1s LCP target)',
        'Weekly live architecture pairing & PR reviews'
      ],
      specs: {
        sla: 'Same-day Slack & Linear triage',
        delivery: 'Continuous weekly production PRs',
        engineers: '1 Principal Architect + 1 Motion Engineer',
        stack: 'React / Next.js / Vite, Tailwind / CSS Tokens, Playwright',
        deliverables: [
          'Multi-brand theme tokens with dark/light runtime switching',
          'Playwright visual regression + reduced-motion verification suite',
          'Telemetry dashboard for Core Web Vitals & bundle budgets'
        ]
      }
    },
    enterprise: {
      id: 'enterprise',
      name: 'Enterprise System',
      badge: 'Multi-Squad',
      tagline: 'Embedded frontend platform leadership across multiple product lines.',
      monthly: 11500,
      annual: 9200,
      recommendedFor: 'motion',
      features: [
        'Everything in Growth Studio',
        'Multi-repo token compiler & versioning pipeline',
        'Custom WebGL / motion choreography guidelines',
        'Dedicated quarterly accessibility compliance sign-off'
      ],
      specs: {
        sla: '4h priority incident & release SLA',
        delivery: 'Embedded squad cadence + executive roadmap',
        engineers: '2 Principal Engineers + Design Systems Lead',
        stack: 'Monorepo Packages, CI Pipelines, Custom Design Tooling',
        deliverables: [
          'Cross-platform web + mobile token distribution packages',
          'Executive performance & governance scorecard',
          'On-site or remote architecture enablement workshops'
        ]
      }
    }
  };

  const ADDONS = [
    {
      id: 'audit',
      name: 'Performance Audit Sprint',
      price: 1200,
      desc: 'Deep trace of bundle payloads, LCP bottlenecks, and layout shift hotspots.'
    },
    {
      id: 'a11y',
      name: 'WCAG 2.2 AA Certification Pack',
      price: 950,
      desc: 'Screen-reader scripts, focus-trap validation, and VPAT readiness checklist.'
    },
    {
      id: 'motion',
      name: 'Motion & Micro-Feedback Spec',
      price: 1100,
      desc: 'Bespoke easing curves, reduced-motion fallbacks, and subtle audio cues.'
    }
  ];

  const TOUR_TABS = {
    design: {
      code: 'MODULE 01 // DESIGN TOKENS',
      title: 'Semantic Token Foundations & Accessible Component Kits',
      desc: 'We codify typography ramps, fluid spacing scales, contrast-verified dark/light surfaces, and keyboard-first primitives into versioned packages consumed seamlessly across product squads.',
      checklist: [
        'WCAG 2.2 AA contrast audit automated on every pull request',
        'Zero-runtime CSS custom property architecture with fluid grids',
        'Interactive documentation & Figma variable synchronization'
      ],
      ctaLabel: 'Compare Plans for Design Systems →',
      recommendedPlan: 'starter',
      specTag: 'SPEC // APPTHEME-DS-V4',
      metrics: [
        { label: 'Token Parity Across Surfaces', value: '99.4%', pct: 99 },
        { label: 'Keyboard & Focus Trap Pass Rate', value: '100%', pct: 100 },
        { label: 'CSS Payload Reduction', value: '-42%', pct: 86 }
      ],
      snippet: `:root {\n  --surface-canvas: #0c0f14;\n  --accent-signal: #38d9a9;\n  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);\n}`
    },
    runtime: {
      code: 'MODULE 02 // CLOUD RUNTIME',
      title: 'Edge-Ready Hydration & Sub-Second Delivery Budgets',
      desc: 'Eliminate main-thread jank and layout shifts with strict asset budgets, deterministic state persistence, and modular client architecture tuned for real-world hardware.',
      checklist: [
        'Sub-800ms Largest Contentful Paint verified on throttled mobile',
        'Zero external runtime bloat with native browser primitives',
        'Automated CI telemetry gates blocking bundle regressions'
      ],
      ctaLabel: 'Compare Plans for Cloud Runtime →',
      recommendedPlan: 'growth',
      specTag: 'SPEC // EDGE-RUNTIME-V3',
      metrics: [
        { label: 'Median LCP (4G Mobile)', value: '0.72s', pct: 95 },
        { label: 'Cumulative Layout Shift', value: '0.002', pct: 99 },
        { label: 'Interaction to Next Paint', value: '28ms', pct: 97 }
      ],
      snippet: `export const budget = {\n  maxCssGzipKb: 16,\n  targetLcpMs: 800,\n  enforceReducedMotion: true\n};`
    },
    motion: {
      code: 'MODULE 03 // MOTION QA',
      title: 'Choreographed Physics with Reduced-Motion Respect',
      desc: 'Motion communicates hierarchy and confirmation. Every drawer, tab transition, and tactile cue runs on GPU-composited transforms with automatic instant-state fallbacks.',
      checklist: [
        'GPU-only transform and opacity transitions locked at 60/120fps',
        'First-class prefers-reduced-motion media query coverage',
        'Optional synthesized Web Audio cues with instant mute persistence'
      ],
      ctaLabel: 'Compare Plans for Motion QA →',
      recommendedPlan: 'enterprise',
      specTag: 'SPEC // MOTION-PHYSICS-V2',
      metrics: [
        { label: 'Frame Stability (120Hz Displays)', value: '99.8%', pct: 99 },
        { label: 'Reduced-Motion Fallback Coverage', value: '100%', pct: 100 },
        { label: 'Perceived Speed Uplift', value: '+34%', pct: 90 }
      ],
      snippet: `@media (prefers-reduced-motion: reduce) {\n  * { transition-duration: 0.01ms !important; }\n}`
    }
  };

  function loadState() {
    const fallback = {
      planId: 'growth',
      billing: 'annual',
      addons: [],
      muted: false,
      receipts: []
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        planId: PLANS[parsed.planId] ? parsed.planId : 'growth',
        billing: parsed.billing === 'monthly' ? 'monthly' : 'annual',
        addons: Array.isArray(parsed.addons) ? parsed.addons : [],
        muted: Boolean(parsed.muted),
        receipts: Array.isArray(parsed.receipts) ? parsed.receipts : []
      };
    } catch {
      return fallback;
    }
  }

  let state = loadState();
  let audioCtx = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota issues
    }
    syncHeaderPill();
  }

  function playTone(type = 'tick') {
    if (state.muted) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'confirm') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(type === 'tab' ? 460 : 620, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      }
    } catch {
      // audio optional
    }
  }

  function showToast(message) {
    const region = document.getElementById('toastRegion');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }

  function formatMoney(num) {
    return '$' + Number(num).toLocaleString('en-US');
  }

  function getPlanRate(planId, billing) {
    const plan = PLANS[planId] || PLANS.growth;
    return billing === 'annual' ? plan.annual : plan.monthly;
  }

  function getAddonTotal() {
    return state.addons.reduce((sum, id) => {
      const found = ADDONS.find((a) => a.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
  }

  function syncHeaderPill() {
    const label = document.getElementById('headerPlanLabel');
    const pill = document.getElementById('headerPlanPill');
    const plan = PLANS[state.planId] || PLANS.growth;
    if (label) {
      label.textContent = `${plan.name} · ${state.billing === 'annual' ? 'Annual' : 'Monthly'}`;
    }
    if (pill && document.body.dataset.page !== 'contact') {
      pill.setAttribute('href', `contact.html?plan=${state.planId}&billing=${state.billing}`);
    }
  }

  function initAudioToggle() {
    const btn = document.getElementById('audioToggle');
    if (!btn) return;
    const renderBtn = () => {
      btn.classList.toggle('is-muted', state.muted);
      btn.setAttribute('aria-pressed', String(state.muted));
      btn.title = state.muted ? 'Unmute UI audio (M)' : 'Mute UI audio (M)';
    };
    renderBtn();
    btn.addEventListener('click', () => {
      state.muted = !state.muted;
      saveState();
      renderBtn();
      if (!state.muted) playTone('tick');
      showToast(state.muted ? 'UI audio muted' : 'UI audio enabled');
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'm') {
        btn.click();
      }
    });
  }

  /* STAGE 1: Home Product Tour */
  function initHomePage() {
    const tabs = document.querySelectorAll('[data-tour-tab]');
    if (!tabs.length) return;
    let activeKey = 'design';

    const renderTour = (key) => {
      const data = TOUR_TABS[key];
      if (!data) return;
      activeKey = key;

      tabs.forEach((t) => {
        const match = t.dataset.tourTab === key;
        t.classList.toggle('is-active', match);
        t.setAttribute('aria-selected', String(match));
      });

      document.getElementById('tourCode').textContent = data.code;
      document.getElementById('tourTitle').textContent = data.title;
      document.getElementById('tourDesc').textContent = data.desc;
      document.getElementById('tourSpecTag').textContent = data.specTag;
      document.getElementById('tourSnippet').textContent = data.snippet;

      const checklist = document.getElementById('tourChecklist');
      checklist.innerHTML = data.checklist.map((item) => `<li>${item}</li>`).join('');

      const metricsEl = document.getElementById('tourMetrics');
      metricsEl.innerHTML = data.metrics
        .map(
          (m) => `
          <div>
            <div class="bar-meta">
              <span>${m.label}</span>
              <strong class="mono">${m.value}</strong>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${m.pct}%"></div></div>
          </div>`
        )
        .join('');

      const cta = document.getElementById('tourCta');
      cta.textContent = data.ctaLabel;
      cta.href = `services.html?highlight=${data.recommendedPlan}`;
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        playTone('tab');
        renderTour(tab.dataset.tourTab);
      });
    });

    const presetBtn = document.getElementById('tourSelectPreset');
    if (presetBtn) {
      presetBtn.addEventListener('click', () => {
        const data = TOUR_TABS[activeKey];
        state.planId = data.recommendedPlan;
        saveState();
        playTone('confirm');
        showToast(`${PLANS[state.planId].name} pre-selected for Stage 2 & 3.`);
      });
    }

    renderTour('design');
  }

  /* STAGE 2: Services Plan Configurator & Spec Drawer */
  function initServicesPage() {
    const plansGrid = document.getElementById('plansGrid');
    const addonsGrid = document.getElementById('addonsGrid');
    if (!plansGrid || !addonsGrid) return;

    const params = new URLSearchParams(window.location.search);
    const highlighted = params.get('highlight');
    if (highlighted && PLANS[highlighted]) {
      state.planId = highlighted;
      saveState();
    }

    const drawer = document.getElementById('specDrawer');
    const backdrop = document.getElementById('specDrawerBackdrop');
    const closeBtn = document.getElementById('closeDrawerBtn');
    const drawerSelectBtn = document.getElementById('drawerSelectBtn');
    let drawerPlanId = state.planId;

    const openDrawer = (planId) => {
      const plan = PLANS[planId];
      if (!plan) return;
      drawerPlanId = planId;
      document.getElementById('drawerTag').textContent = `SPEC // ${plan.id.toUpperCase()}-2026`;
      document.getElementById('drawerTitle').textContent = plan.name;
      document.getElementById('drawerPrice').textContent = `${formatMoney(getPlanRate(planId, state.billing))}/mo`;

      document.getElementById('drawerBody').innerHTML = `
        <div class="spec-block">
          <h3>Engagement Architecture</h3>
          <dl class="spec-kv">
            <dt>Response SLA</dt><dd>${plan.specs.sla}</dd>
            <dt>Delivery Rhythm</dt><dd>${plan.specs.delivery}</dd>
            <dt>Assigned Pod</dt><dd>${plan.specs.engineers}</dd>
            <dt>Core Stack</dt><dd>${plan.specs.stack}</dd>
          </dl>
        </div>
        <div class="spec-block">
          <h3>Verified Deliverables</h3>
          <ul class="check-list">
            ${plan.specs.deliverables.map((d) => `<li>${d}</li>`).join('')}
          </ul>
        </div>
      `;

      drawer.hidden = false;
      backdrop.hidden = false;
      closeBtn.focus();
      playTone('tab');
    };

    const closeDrawer = () => {
      drawer.hidden = true;
      backdrop.hidden = true;
    };

    closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
    });

    drawerSelectBtn.addEventListener('click', () => {
      state.planId = drawerPlanId;
      saveState();
      playTone('confirm');
      window.location.href = `contact.html?plan=${state.planId}&billing=${state.billing}`;
    });

    const renderServices = () => {
      document.querySelectorAll('[data-billing]').forEach((btn) => {
        const active = btn.dataset.billing === state.billing;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      plansGrid.innerHTML = Object.values(PLANS)
        .map((plan) => {
          const price = getPlanRate(plan.id, state.billing);
          const annualSavings = (plan.monthly - plan.annual) * 12;
          const selected = state.planId === plan.id;
          return `
            <article class="plan-card ${selected ? 'is-selected' : ''}">
              <span class="plan-badge">${plan.badge}</span>
              <h2>${plan.name}</h2>
              <p class="plan-tagline">${plan.tagline}</p>
              <div class="plan-price-row">
                <span class="mono plan-price">${formatMoney(price)}</span>
                <span class="plan-period">/month</span>
              </div>
              <p class="mono plan-annual-note">${state.billing === 'annual' ? `Saves ${formatMoney(annualSavings)}/yr on annual` : 'Switch to annual for 20% off'}</p>
              <ul class="plan-features">
                ${plan.features.map((f) => `<li>${f}</li>`).join('')}
              </ul>
              <div class="plan-card-actions">
                <button type="button" class="btn ${selected ? 'btn-primary' : 'btn-ghost'}" data-select-plan="${plan.id}">
                  ${selected ? '✓ Active Plan' : `Select ${plan.name}`}
                </button>
                <button type="button" class="btn btn-outline btn-sm" data-inspect-plan="${plan.id}">
                  Inspect Technical Specs
                </button>
              </div>
            </article>
          `;
        })
        .join('');

      addonsGrid.innerHTML = ADDONS.map((addon) => {
        const active = state.addons.includes(addon.id);
        return `
          <button type="button" class="addon-card ${active ? 'is-active' : ''}" data-toggle-addon="${addon.id}" aria-pressed="${active}">
            <div class="addon-top">
              <span>${active ? '✓ ' : '+ '}${addon.name}</span>
              <span class="mono addon-price">+${formatMoney(addon.price)}</span>
            </div>
            <span class="addon-desc">${addon.desc}</span>
          </button>
        `;
      }).join('');

      const baseRate = getPlanRate(state.planId, state.billing);
      const addonCost = getAddonTotal();
      document.getElementById('configuratorTotal').textContent =
        addonCost > 0
          ? `${formatMoney(baseRate)}/mo + ${formatMoney(addonCost)} sprints`
          : `${formatMoney(baseRate)}/mo`;

      const proceedBtn = document.getElementById('proceedKickoffBtn');
      proceedBtn.href = `contact.html?plan=${state.planId}&billing=${state.billing}`;
    };

    document.querySelectorAll('[data-billing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.billing = btn.dataset.billing;
        saveState();
        playTone('tick');
        renderServices();
      });
    });

    plansGrid.addEventListener('click', (e) => {
      const selectBtn = e.target.closest('[data-select-plan]');
      if (selectBtn) {
        state.planId = selectBtn.dataset.selectPlan;
        saveState();
        playTone('confirm');
        renderServices();
        showToast(`Selected ${PLANS[state.planId].name} (${state.billing}).`);
        return;
      }
      const inspectBtn = e.target.closest('[data-inspect-plan]');
      if (inspectBtn) {
        openDrawer(inspectBtn.dataset.inspectPlan);
      }
    });

    addonsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-toggle-addon]');
      if (!btn) return;
      const id = btn.dataset.toggleAddon;
      if (state.addons.includes(id)) {
        state.addons = state.addons.filter((a) => a !== id);
      } else {
        state.addons = [...state.addons, id];
      }
      saveState();
      playTone('tick');
      renderServices();
    });

    renderServices();
  }

  /* STAGE 3: Contact Kickoff & Printable Receipt */
  function initContactPage() {
    const form = document.getElementById('kickoffForm');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const qPlan = params.get('plan');
    const qBilling = params.get('billing');
    let importedViaQuery = false;

    if (qPlan && PLANS[qPlan]) {
      state.planId = qPlan;
      importedViaQuery = true;
    }
    if (qBilling === 'monthly' || qBilling === 'annual') {
      state.billing = qBilling;
      importedViaQuery = true;
    }
    if (importedViaQuery) saveState();

    const planSelect = document.getElementById('planSelect');
    const billingSelect = document.getElementById('billingSelect');
    planSelect.value = state.planId;
    billingSelect.value = state.billing;

    const sourceTag = document.getElementById('summarySourceTag');
    sourceTag.textContent = importedViaQuery ? 'IMPORTED FROM STAGE 2' : 'SYNCED LOCAL';

    const renderSummary = () => {
      const plan = PLANS[state.planId] || PLANS.growth;
      const rate = getPlanRate(plan.id, state.billing);
      const addonItems = ADDONS.filter((a) => state.addons.includes(a.id));
      const addonTotal = getAddonTotal();

      document.getElementById('summaryPlanName').textContent = plan.name;
      document.getElementById('summaryPlanTagline').textContent = plan.tagline;

      const rows = [
        `<dt>${plan.name} (${state.billing})</dt><dd>${formatMoney(rate)}/mo</dd>`
      ];
      addonItems.forEach((a) => {
        rows.push(`<dt>Sprint: ${a.name}</dt><dd>+${formatMoney(a.price)}</dd>`);
      });
      if (!addonItems.length) {
        rows.push(`<dt>Optional Sprints</dt><dd>None attached</dd>`);
      }

      document.getElementById('summaryBreakdown').innerHTML = rows.join('');
      document.getElementById('summaryTotalPrice').textContent =
        addonTotal > 0 ? `${formatMoney(rate)}/mo + ${formatMoney(addonTotal)}` : `${formatMoney(rate)}/mo`;

      const savings = (plan.monthly - plan.annual) * 12;
      document.getElementById('summarySavingsNote').textContent =
        state.billing === 'annual'
          ? `Annual billing saves ${formatMoney(savings)}/year vs monthly.`
          : `Switch to Annual to save ${formatMoney(savings)}/year.`;
    };

    const renderReceipt = (receipt) => {
      const card = document.getElementById('receiptCard');
      if (!receipt) {
        card.hidden = true;
        return;
      }
      card.hidden = false;
      document.getElementById('receiptRef').textContent = receipt.ref;
      document.getElementById('receiptMeta').innerHTML = `
        <dt>Client</dt><dd>${receipt.name} (${receipt.company})</dd>
        <dt>Work Email</dt><dd>${receipt.email}</dd>
        <dt>Configured Tier</dt><dd>${receipt.planName} · ${receipt.billing}</dd>
        <dt>Sprint Add-ons</dt><dd>${receipt.addons.length ? receipt.addons.join(', ') : 'None'}</dd>
        <dt>Target Start</dt><dd>${receipt.startWindow}</dd>
        <dt>Retainer Estimate</dt><dd>${receipt.totalLabel}</dd>
        <dt>Timestamp</dt><dd>${receipt.createdAt}</dd>
      `;
    };

    const renderHistory = () => {
      const historyCard = document.getElementById('historyCard');
      const historyList = document.getElementById('historyList');
      if (!state.receipts.length) {
        historyCard.hidden = true;
        return;
      }
      historyCard.hidden = false;
      historyList.innerHTML = state.receipts
        .slice(0, 5)
        .map(
          (r) => `
          <li class="history-item">
            <span class="mono">${r.ref}</span>
            <span>${r.planName} · ${r.company}</span>
          </li>`
        )
        .join('');
    };

    planSelect.addEventListener('change', () => {
      state.planId = planSelect.value;
      saveState();
      playTone('tick');
      renderSummary();
    });

    billingSelect.addEventListener('change', () => {
      state.billing = billingSelect.value;
      saveState();
      playTone('tick');
      renderSummary();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const email = document.getElementById('clientEmail').value.trim();
      const company = document.getElementById('companyName').value.trim();
      const brief = document.getElementById('projectBrief').value.trim();
      const startWindow = document.getElementById('startWindow').value;

      let valid = true;
      const setErr = (id, msg) => {
        document.getElementById(id).textContent = msg;
        if (msg) valid = false;
      };

      setErr('errClientName', name.length < 2 ? 'Please enter your name.' : '');
      setErr('errClientEmail', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Enter a valid work email.' : '');
      setErr('errCompanyName', company.length < 2 ? 'Enter your organization or product name.' : '');
      setErr('errProjectBrief', brief.length < 12 ? 'Share at least a short sentence about your scope.' : '');

      if (!valid) {
        playTone('tick');
        return;
      }

      const plan = PLANS[state.planId] || PLANS.growth;
      const rate = getPlanRate(plan.id, state.billing);
      const addonTotal = getAddonTotal();
      const addonNames = ADDONS.filter((a) => state.addons.includes(a.id)).map((a) => a.name);
      const code = Math.floor(1000 + Math.random() * 9000);

      const receipt = {
        ref: `LUME-2026-${code}`,
        name,
        email,
        company,
        startWindow,
        planName: plan.name,
        billing: state.billing,
        addons: addonNames,
        totalLabel: addonTotal > 0 ? `${formatMoney(rate)}/mo + ${formatMoney(addonTotal)}` : `${formatMoney(rate)}/mo`,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };

      state.receipts = [receipt, ...state.receipts].slice(0, 8);
      saveState();
      playTone('confirm');
      renderReceipt(receipt);
      renderHistory();
      showToast(`Kickoff dossier ${receipt.ref} saved.`);
    });

    document.getElementById('printReceiptBtn').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('copyReceiptBtn').addEventListener('click', async () => {
      const ref = document.getElementById('receiptRef').textContent;
      try {
        await navigator.clipboard.writeText(ref);
        showToast(`Copied ${ref} to clipboard.`);
      } catch {
        showToast(`Reference: ${ref}`);
      }
      playTone('tick');
    });

    document.getElementById('newBriefBtn').addEventListener('click', () => {
      form.reset();
      planSelect.value = state.planId;
      billingSelect.value = state.billing;
      document.getElementById('clientName').focus();
      playTone('tick');
    });

    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      state.receipts = [];
      saveState();
      renderReceipt(null);
      renderHistory();
      showToast('Saved kickoff history cleared.');
    });

    renderSummary();
    if (state.receipts.length) {
      renderReceipt(state.receipts[0]);
      renderHistory();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncHeaderPill();
    initAudioToggle();
    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    if (page === 'services') initServicesPage();
    if (page === 'contact') initContactPage();
  });
})();
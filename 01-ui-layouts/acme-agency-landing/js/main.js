(() => {
  'use strict';

  const STORAGE_KEY = 'acme_studio_scope_v3';
  const DELIVERABLE_META = {
    'design-system': { label: 'Design System & Tokens', cost: 12000, weeks: 3 },
    'web-app': { label: 'Full-Stack Web Platform', cost: 18000, weeks: 5 },
    commerce: { label: 'Headless Commerce Engine', cost: 14000, weeks: 4 },
    'perf-audit': { label: 'Core Web Vitals & A11y Audit', cost: 6500, weeks: 2 },
    'brand-motion': { label: 'Brand Identity & Motion Kit', cost: 8500, weeks: 2 },
    retainer: { label: 'Monthly Evolution Retainer', cost: 9000, weeks: 4 }
  };

  const CASES = [
    { cat: 'systems', catLabel: 'Design Systems', title: 'Kestrel FinTech Multi-Brand Tokens', metric: '-64% UI build time across 6 squads', img: 'images/1.jpg', desc: 'Unified 140 accessible components across web and mobile with automated Figma token pipelines.' },
    { cat: 'engineering', catLabel: 'Web Engineering', title: 'Helios Telemetry Cloud Portal', metric: '99/100 Lighthouse · 420ms LCP', img: 'images/3.jpg', desc: 'Re-architected an enterprise energy dashboard handling 80,000 live sensors without main-thread jank.' },
    { cat: 'commerce', catLabel: 'Commerce', title: 'Verona Bespoke Lighting Store', metric: '+148% qualified checkout conversion', img: 'images/4.jpg', desc: 'Built an edge-rendered headless storefront with real-time finish configurators and instant tax quotes.' }
  ];

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        deliverables: Array.isArray(p.deliverables) && p.deliverables.length ? p.deliverables : ['design-system', 'web-app'],
        urgency: p.urgency || 'standard',
        teamSize: Number(p.teamSize) || 3,
        sfx: p.sfx !== false,
        proposals: Array.isArray(p.proposals) ? p.proposals : []
      };
    } catch {
      return { deliverables: ['design-system', 'web-app'], urgency: 'standard', teamSize: 3, sfx: true, proposals: [] };
    }
  }

  let state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ } }

  let audioCtx = null;
  function playTick(freq = 540) {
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
      g.gain.setValueAtTime(0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.045);
    } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  function calcEstimate() {
    const items = state.deliverables.map((id) => DELIVERABLE_META[id]).filter(Boolean);
    const baseCost = items.reduce((s, i) => s + i.cost, 0);
    const baseWeeks = items.reduce((s, i) => s + i.weeks, 0);
    const urgMult = state.urgency === 'rush' ? 1.35 : state.urgency === 'accelerated' ? 1.2 : 1.0;
    const squadFactor = 1 + (state.teamSize - 2) * 0.14;
    const budget = Math.round(baseCost * urgMult * squadFactor);
    const weeks = Math.max(2, Math.round((baseWeeks / (1 + (state.teamSize - 2) * 0.18)) / (urgMult > 1 ? 1.15 : 1)));
    const sprints = Math.max(1, Math.ceil(weeks / 2));
    return { items, budget, weeks, sprints };
  }

  function renderRibbon() {
    const bar = document.getElementById('savedScopeBar');
    const est = calcEstimate();
    if (bar) {
      bar.textContent = `Saved Scope: ${est.items.length} deliverables · $${est.budget.toLocaleString('en-US')} · ${est.weeks} wks (${state.teamSize} specialists)`;
    }
    const sfxBtn = document.getElementById('sfxToggleBtn');
    if (sfxBtn) {
      sfxBtn.textContent = state.sfx ? 'SFX: On' : 'SFX: Off';
      sfxBtn.setAttribute('aria-pressed', String(state.sfx));
    }
  }

  document.getElementById('sfxToggleBtn')?.addEventListener('click', () => {
    state.sfx = !state.sfx; saveState(); renderRibbon(); if (state.sfx) playTick(640);
  });

  // Stage 1: Case Studies & Newsletter
  const caseGrid = document.getElementById('caseGrid');
  function renderCases(cat = 'all') {
    if (!caseGrid) return;
    const list = cat === 'all' ? CASES : CASES.filter((c) => c.cat === cat);
    caseGrid.innerHTML = list.map((c) => `
      <article class="case-card">
        <img src="${c.img}" alt="${c.title}">
        <div class="case-body">
          <span class="case-meta">${c.catLabel}</span>
          <h3>${c.title}</h3>
          <div class="case-metric mono-num">${c.metric}</div>
          <p>${c.desc}</p>
          <a href="services.html" class="ribbon-link">Estimate similar project →</a>
        </div>
      </article>`).join('');
  }

  document.querySelectorAll('[data-case-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-case-cat]').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      playTick(560);
      renderCases(btn.dataset.caseCat);
    });
  });

  document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsEmail').value.trim();
    const fb = document.getElementById('newsFeedback');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fb.textContent = 'Enter a valid work email address.'; fb.className = 'form-feedback err'; return;
    }
    fb.textContent = `Subscribed ${email} to the quarterly engineering dispatch.`; fb.className = 'form-feedback ok';
    playTick(720);
    e.target.reset();
  });

  // Stage 2: Scope Estimator
  const delGrid = document.getElementById('deliverablesGrid');
  const teamSlider = document.getElementById('teamSizeSlider');

  function renderEstimator() {
    if (!delGrid) return;
    delGrid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = state.deliverables.includes(cb.value);
    });
    if (teamSlider) teamSlider.value = String(state.teamSize);
    document.getElementById('teamSizeReadout').textContent = `${state.teamSize} Specialists`;
    document.querySelectorAll('[data-urgency]').forEach((b) => b.classList.toggle('active', b.dataset.urgency === state.urgency));

    const est = calcEstimate();
    document.getElementById('estBudget').textContent = `$${est.budget.toLocaleString('en-US')}`;
    document.getElementById('estTimeline').textContent = `${est.weeks} weeks · ${est.sprints} two-week sprints · ${state.teamSize} specialists (${state.urgency})`;

    const roadmap = document.getElementById('sprintRoadmap');
    roadmap.innerHTML = [
      ['Sprint 1', 'Discovery, Architecture & Token Spec'],
      ['Sprints 2–' + Math.max(2, est.sprints - 1), est.items.map((i) => i.label).slice(0, 2).join(' + ') || 'Core Delivery'],
      ['Final Sprint', 'QA Hardening, Performance Budget & Handoff']
    ].map(([s, desc]) => `<div class="sprint-row"><strong class="mono-num">${s}</strong><span>${desc}</span></div>`).join('');
    renderRibbon();
  }

  if (delGrid) {
    delGrid.addEventListener('change', () => {
      const checked = [...delGrid.querySelectorAll('input:checked')].map((i) => i.value);
      if (!checked.length) {
        showToast('Select at least one deliverable.');
        renderEstimator();
        return;
      }
      state.deliverables = checked;
      saveState(); playTick(580); renderEstimator();
    });
    document.querySelectorAll('[data-urgency]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.urgency = btn.dataset.urgency; saveState(); playTick(620); renderEstimator();
      });
    });
    teamSlider?.addEventListener('input', () => {
      state.teamSize = Number(teamSlider.value); saveState(); playTick(480 + state.teamSize * 30); renderEstimator();
    });
    document.getElementById('resetEstBtn')?.addEventListener('click', () => {
      state.deliverables = ['design-system', 'web-app']; state.urgency = 'standard'; state.teamSize = 3;
      saveState(); playTick(500); renderEstimator(); showToast('Reset to baseline scope.');
    });
    renderEstimator();
  }

  // Stage 3: Pre-Populated Proposal Generator
  const proposalPreviewBox = document.getElementById('proposalPreviewBox');
  function renderProposalPreview() {
    if (!proposalPreviewBox) return;
    const est = calcEstimate();
    proposalPreviewBox.innerHTML =
      `<strong>Statement of Work Draft</strong><br>` +
      `Deliverables: ${est.items.map((i) => i.label).join(', ')}<br>` +
      `Schedule: ${est.weeks} weeks (${est.sprints} sprints · ${state.urgency})<br>` +
      `Dedicated Squad: ${state.teamSize} senior specialists<br>` +
      `Estimated Investment: <strong>$${est.budget.toLocaleString('en-US')}</strong>`;

    const list = document.getElementById('savedProposalsList');
    if (list) {
      list.innerHTML = state.proposals.map((p) =>
        `<div class="prop-item"><strong class="mono-num">${p.id}</strong> · ${p.org} ($${p.budget.toLocaleString('en-US')} · ${p.weeks} wks)</div>`
      ).join('');
    }
  }

  document.getElementById('proposalForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const org = document.getElementById('clientOrg').value.trim();
    const email = document.getElementById('clientEmail').value.trim();
    const fb = document.getElementById('proposalFeedback');
    if (!name || !org || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fb.textContent = 'Enter your name, company, and a valid work email.'; fb.className = 'form-feedback err'; return;
    }
    const est = calcEstimate();
    const prop = { id: 'ACME-' + Math.floor(1000 + Math.random() * 9000), name, org, budget: est.budget, weeks: est.weeks };
    state.proposals.unshift(prop);
    saveState();
    fb.textContent = `Proposal ${prop.id} generated for ${org} and saved locally. Copy dispatched to ${email}.`;
    fb.className = 'form-feedback ok';
    playTick(760);
    renderProposalPreview();
    showToast(`Saved Proposal ${prop.id}`);
  });

  renderRibbon();
  renderCases();
  renderProposalPreview();
})();
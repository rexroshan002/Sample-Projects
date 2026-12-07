(function () {
  'use strict';

  const STORAGE_KEY = 'rex_portfolio_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CASE_STUDIES = [
    {
      id: 'phono-dsp',
      title: 'Phono Studio One — Real-Time Web Audio DSP',
      stacks: ['TypeScript', 'WebGL'],
      img: 'img/Screenshot%20(97).png',
      summary: 'Hardware product launch with live 3-band BiquadFilter EQ, ANC simulator, and 60fps Canvas spectrum.',
      kpis: { 'Lighthouse': '100 / 100', 'Audio Latency': '8.4 ms', 'Conversion Lift': '+34%' },
      challenge: 'Conventional headphone landing pages rely on static videos that cannot demonstrate acoustic EQ response.',
      solution: 'Engineered a zero-dependency Web Audio signal chain with interactive 3-band parametric filters and real-time laser engraving preview.',
    },
    {
      id: 'showcase-hub',
      title: 'Frontend Engineering Lab & Design Rules Engine',
      stacks: ['React', 'TypeScript', 'Automation'],
      img: 'img/Screenshot%20(100).png',
      summary: 'Multi-track developer showcase with static AST/CSS token extraction and live compliance auditing.',
      kpis: { 'Projects Indexed': '27 Apps', 'Build Time': '1.2 sec', 'Audit Pass': '100%' },
      challenge: 'Maintaining consistent design tokens, ARIA compliance, and reduced-motion standards across 27 standalone demos.',
      solution: 'Built an Express + TypeScript analyzer that extracts live CSS custom properties, swatches, and craft checks directly from project source.',
    },
    {
      id: 'kinetic-commerce',
      title: 'AERO-X 3D Sneaker Studio & Fit Configurator',
      stacks: ['React', 'WebGL'],
      img: 'img/Screenshot%20(98).png',
      summary: 'Pointer-tracking 3D perspective commerce studio with US/UK/EU fit conversion and midsole cushioning telemetry.',
      kpis: { 'Frame Rate': '120 FPS', 'Median INP': '24 ms', 'Bag Completion': '+28%' },
      challenge: '3D product viewers often ship heavy 15MB models that stall mobile rendering and hurt checkout speed.',
      solution: 'Replaced heavy meshes with GPU-composited 3D CSS perspective transforms, pointer inertia, and lightweight WebP colorways.',
    },
    {
      id: 'cloud-cli',
      title: 'Loruki Cloud Platform & Automated CLI Sandbox',
      stacks: ['TypeScript', 'Automation'],
      img: 'img/Screenshot%20(83).png',
      summary: '4-stage cloud platform featuring streaming CLI deployment logs, 5-region latency tester, and SDK sandbox.',
      kpis: { 'Regions Tested': '5 Global', 'Zero Alerts': '100%', 'State Sync': '4 Pages' },
      challenge: 'Developer platforms frequently bury actual CLI ergonomics behind marketing copy.',
      solution: 'Brought runnable CLI streams, resource pricing sliders, and a multi-language API response inspector directly onto the first screen.',
    },
  ];

  const defaults = { theme: 'dark', muted: false, stack: 'all', lastBrief: null };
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

  let audioCtx = null;
  function playClick(freq = 520) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(0.032, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.055);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.055);
    } catch {
      // ignore
    }
  }

  // DOM References
  const themeBtn = document.getElementById('themeBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const stackBtns = Array.from(document.querySelectorAll('.stack-btn'));
  const projectsGrid = document.getElementById('projectsGrid');

  const caseModal = document.getElementById('caseModal');
  const caseMeta = document.getElementById('caseMeta');
  const caseTitle = document.getElementById('caseTitle');
  const caseImg = document.getElementById('caseImg');
  const caseKpis = document.getElementById('caseKpis');
  const caseChallenge = document.getElementById('caseChallenge');
  const caseSolution = document.getElementById('caseSolution');
  const closeCaseBtn = document.getElementById('closeCaseBtn');
  const closeCaseFootBtn = document.getElementById('closeCaseFootBtn');
  const caseScopeBtn = document.getElementById('caseScopeBtn');

  const openInquiryBtn = document.getElementById('openInquiryBtn');
  const heroInquiryBtn = document.getElementById('heroInquiryBtn');
  const inquiryDrawer = document.getElementById('inquiryDrawer');
  const closeInquiryBtn = document.getElementById('closeInquiryBtn');
  const inquiryForm = document.getElementById('inquiryForm');
  const inqErr = document.getElementById('inqErr');
  const inqReceipt = document.getElementById('inqReceipt');
  const recCode = document.getElementById('recCode');
  const recType = document.getElementById('recType');
  const recBody = document.getElementById('recBody');
  const printRecBtn = document.getElementById('printRecBtn');
  const newRecBtn = document.getElementById('newRecBtn');
  const toast = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function applyTheme() {
    const isLight = state.theme === 'light';
    document.body.classList.toggle('light-theme', isLight);
    themeBtn.textContent = isLight ? 'Dark' : 'Light';
  }

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  function renderProjects() {
    const list =
      state.stack === 'all'
        ? CASE_STUDIES
        : CASE_STUDIES.filter((p) => p.stacks.includes(state.stack));
    projectsGrid.innerHTML = '';

    list.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'proj-card';
      card.innerHTML = `
        <img src="${p.img}" alt="${p.title}" loading="lazy">
        <div class="proj-body">
          <div class="proj-tags mono">${p.stacks.map((s) => `<span class="p-tag">${s}</span>`).join('')}</div>
          <h3>${p.title}</h3>
          <p>${p.summary}</p>
          <div class="proj-foot">
            <span class="mono" style="font-size:0.74rem;color:var(--ink-secondary);">${Object.entries(p.kpis)[0].join(': ')}</span>
            <button type="button" class="btn-outline" data-case="${p.id}">Open Dossier →</button>
          </div>
        </div>
      `;
      card.querySelector('[data-case]').addEventListener('click', () => openCase(p.id));
      projectsGrid.appendChild(card);
    });
  }

  function openCase(id) {
    const p = CASE_STUDIES.find((x) => x.id === id);
    if (!p) return;
    caseMeta.textContent = `CASE STUDY · ${p.stacks.join(' / ').toUpperCase()}`;
    caseTitle.textContent = p.title;
    caseImg.src = p.img;
    caseImg.alt = p.title;
    caseChallenge.textContent = p.challenge;
    caseSolution.textContent = p.solution;
    caseKpis.innerHTML = '';
    Object.entries(p.kpis).forEach(([k, v]) => {
      const div = document.createElement('div');
      div.className = 'kpi-tile';
      div.innerHTML = `<span>${k.toUpperCase()}</span><strong>${v}</strong>`;
      caseKpis.appendChild(div);
    });
    caseModal.hidden = false;
    closeCaseBtn.focus();
    playClick(540);
  }

  function renderReceipt() {
    if (!state.lastBrief) {
      inquiryForm.hidden = false;
      inqReceipt.hidden = true;
      return;
    }
    inquiryForm.hidden = true;
    inqReceipt.hidden = false;
    recCode.textContent = state.lastBrief.code;
    recType.textContent = state.lastBrief.type;
    recBody.textContent = `Received from ${state.lastBrief.name} (${state.lastBrief.email}) · ${state.lastBrief.timeline} · ${state.lastBrief.budget}. Saved in local session.`;
  }

  function openInquiry() {
    renderReceipt();
    inquiryDrawer.hidden = false;
    closeInquiryBtn.focus();
    playClick(480);
  }

  // Magnetic cursor effect (reduced-motion safe)
  if (!REDUCED_MOTION) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.14;
        const dy = (e.clientY - r.top - r.height / 2) * 0.14;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  stackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stack = btn.dataset.stack;
      stackBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      saveState();
      renderProjects();
      playClick(440);
    });
  });

  themeBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    playClick(state.theme === 'light' ? 580 : 380);
  });

  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playClick(520);
  });

  closeCaseBtn.addEventListener('click', () => (caseModal.hidden = true));
  closeCaseFootBtn.addEventListener('click', () => (caseModal.hidden = true));
  caseModal.addEventListener('click', (e) => {
    if (e.target === caseModal) caseModal.hidden = true;
  });
  caseScopeBtn.addEventListener('click', () => {
    caseModal.hidden = true;
    openInquiry();
  });

  openInquiryBtn.addEventListener('click', openInquiry);
  heroInquiryBtn.addEventListener('click', openInquiry);
  closeInquiryBtn.addEventListener('click', () => (inquiryDrawer.hidden = true));
  inquiryDrawer.addEventListener('click', (e) => {
    if (e.target === inquiryDrawer) inquiryDrawer.hidden = true;
  });

  inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inqName').value.trim();
    const email = document.getElementById('inqEmail').value.trim();
    if (name.length < 2 || !email.includes('@')) {
      inqErr.textContent = 'Enter your name and a valid work email.';
      return;
    }
    inqErr.textContent = '';
    state.lastBrief = {
      code: `BRIEF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      type: document.getElementById('inqType').value,
      timeline: document.getElementById('inqTimeline').value,
      budget: document.getElementById('inqBudget').value,
      name,
      email,
    };
    saveState();
    renderReceipt();
    playClick(660);
    showToast(`Project brief ${state.lastBrief.code} saved`);
  });

  printRecBtn.addEventListener('click', () => window.print());
  newRecBtn.addEventListener('click', () => {
    inquiryForm.hidden = false;
    inqReceipt.hidden = true;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      caseModal.hidden = true;
      inquiryDrawer.hidden = true;
      return;
    }
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key.toLowerCase() === 't') themeBtn.click();
    else if (e.key.toLowerCase() === 'm') sfxBtn.click();
  });

  applyTheme();
  syncAudioUI();
  renderProjects();
})();
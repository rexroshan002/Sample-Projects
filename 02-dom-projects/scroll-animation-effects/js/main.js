(function () {
  'use strict';

  const STORAGE_KEY = 'creator_network_studio_v3';

  const CREATORS = [
    {
      id: 'rex-roshan',
      name: 'Rex Roshan',
      handle: '@rexroshan.dev',
      category: 'code',
      img: 'img/img.png',
      tagline: 'Principal UI engineer shipping interactive motion systems, Web Audio tools, and live frontend breakdowns.',
      reach: 185000,
      engagement: 6.4,
      demographics: '74% Staff/Senior Engineers · US/IN/EU',
      rate: 3200,
      deliverables: [
        { item: 'Deep-Dive Architecture Video (12m)', price: '$3,200' },
        { item: 'Interactive CodePen / Sandbox Demo', price: '$1,800' },
        { item: 'Newsletter Spotlight (42k subs)', price: '$1,100' },
      ],
    },
    {
      id: 'maya-lin',
      name: 'Maya Lin Studio',
      handle: '@mayalin.motion',
      category: 'creator',
      img: 'img/img2.jpg',
      tagline: 'Design technologist documenting tactile micro-interactions, spatial typography, and design token craft.',
      reach: 240000,
      engagement: 7.2,
      demographics: '68% Product Designers · Global',
      rate: 3800,
      deliverables: [
        { item: 'Flagship Product Launch Reel', price: '$3,800' },
        { item: 'Design System Teardown Thread', price: '$1,450' },
        { item: 'Live Figma-to-Code Workshop', price: '$2,600' },
      ],
    },
    {
      id: 'devpulse-net',
      name: 'DevPulse Collective',
      handle: '@devpulse.network',
      category: 'network',
      img: 'img/img3.jpg',
      tagline: 'Multi-host developer media network covering cloud runtimes, TypeScript tooling, and engineering leadership.',
      reach: 410000,
      engagement: 5.1,
      demographics: '81% Engineering Leads & Founders',
      rate: 5400,
      deliverables: [
        { item: 'Podcast Mid-Roll + Video Read', price: '$5,400' },
        { item: 'Dedicated Launch Documentary', price: '$7,200' },
        { item: 'Discord AMA Takeover', price: '$2,100' },
      ],
    },
    {
      id: 'kiran-systems',
      name: 'Kiran Rao',
      handle: '@kiran.systems',
      category: 'code',
      img: 'img/img2.jpg',
      tagline: 'Browser performance specialist profiling Core Web Vitals, GPU shaders, and zero-dependency web apps.',
      reach: 128000,
      engagement: 8.1,
      demographics: '86% Frontend & Perf Engineers',
      rate: 2500,
      deliverables: [
        { item: 'Performance Audit Case Study', price: '$2,500' },
        { item: 'Short-Form Benchmark Series (3×)', price: '$1,900' },
        { item: 'GitHub Starter Repo Sponsorship', price: '$1,200' },
      ],
    },
    {
      id: 'frame-syndicate',
      name: 'Frame Syndicate',
      handle: '@framesyndicate',
      category: 'network',
      img: 'img/img3.jpg',
      tagline: 'Editorial creative collective amplifying independent indie tools and developer-first product launches.',
      reach: 315000,
      engagement: 5.8,
      demographics: '71% Indie Makers & Creative Devs',
      rate: 4200,
      deliverables: [
        { item: 'Launch Week Multi-Channel Push', price: '$4,200' },
        { item: 'Editorial Essay & Interactive Embed', price: '$2,300' },
        { item: 'Creator Roundtable Feature', price: '$1,750' },
      ],
    },
  ];

  const defaults = { filter: 'all', activeId: 'rex-roshan', roster: ['rex-roshan'], muted: false };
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
  function playSnap(freq = 460) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch {
      // ignore
    }
  }

  const expandingDeck = document.getElementById('expandingDeck');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const rosterOpenBtn = document.getElementById('rosterOpenBtn');
  const rosterCount = document.getElementById('rosterCount');
  const sfxBtn = document.getElementById('sfxBtn');

  // Kit Drawer
  const kitDrawer = document.getElementById('kitDrawer');
  const closeKitBtn = document.getElementById('closeKitBtn');
  const kitCategory = document.getElementById('kitCategory');
  const kitTitle = document.getElementById('kitTitle');
  const kitHandle = document.getElementById('kitHandle');
  const kitCopyHandleBtn = document.getElementById('kitCopyHandleBtn');
  const kitBio = document.getElementById('kitBio');
  const kitMetrics = document.getElementById('kitMetrics');
  const kitRates = document.getElementById('kitRates');
  const kitRosterBtn = document.getElementById('kitRosterBtn');

  // Roster Drawer
  const rosterDrawer = document.getElementById('rosterDrawer');
  const closeRosterBtn = document.getElementById('closeRosterBtn');
  const rollupCount = document.getElementById('rollupCount');
  const rollupReach = document.getElementById('rollupReach');
  const rollupEng = document.getElementById('rollupEng');
  const rollupBudget = document.getElementById('rollupBudget');
  const rosterList = document.getElementById('rosterList');
  const exportRosterBtn = document.getElementById('exportRosterBtn');
  const clearRosterBtn = document.getElementById('clearRosterBtn');
  const toast = document.getElementById('toast');

  let kitCreatorId = 'rex-roshan';
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function copyHandle(handle) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(handle).catch(() => {});
    }
    playSnap(620);
    showToast(`Copied ${handle} to clipboard`);
  }

  function visibleCreators() {
    if (state.filter === 'all') return CREATORS;
    return CREATORS.filter((c) => c.category === state.filter);
  }

  function toggleRoster(id) {
    const idx = state.roster.indexOf(id);
    const c = CREATORS.find((x) => x.id === id);
    if (idx >= 0) {
      state.roster.splice(idx, 1);
      showToast(`Removed ${c.name} from shortlist`);
    } else {
      state.roster.push(id);
      showToast(`Added ${c.name} to campaign shortlist`);
    }
    saveState();
    rosterCount.textContent = String(state.roster.length);
    renderDeck();
    renderRoster();
    if (!kitDrawer.hidden && kitCreatorId === id) {
      kitRosterBtn.textContent = state.roster.includes(id)
        ? 'Remove from Campaign Shortlist'
        : 'Add Creator to Campaign Shortlist';
    }
    playSnap(520);
  }

  function openKit(id) {
    kitCreatorId = id;
    const c = CREATORS.find((x) => x.id === id);
    if (!c) return;
    kitCategory.textContent = `${c.category.toUpperCase()} · MEDIA KIT`;
    kitTitle.textContent = c.name;
    kitHandle.textContent = c.handle;
    kitBio.textContent = c.tagline;

    kitMetrics.innerHTML = `
      <div class="m-box"><span>MONTHLY REACH</span><strong>${(c.reach / 1000).toFixed(0)}K</strong></div>
      <div class="m-box"><span>ENGAGEMENT</span><strong>${c.engagement}%</strong></div>
      <div class="m-box"><span>BASE PACKAGE</span><strong>$${c.rate.toLocaleString()}</strong></div>
      <div class="m-box"><span>AUDIENCE</span><strong>${c.demographics.split('·')[0].trim()}</strong></div>
    `;

    kitRates.innerHTML = '';
    c.deliverables.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'rate-row';
      row.innerHTML = `<span>${d.item}</span><strong>${d.price}</strong>`;
      kitRates.appendChild(row);
    });

    kitRosterBtn.textContent = state.roster.includes(c.id)
      ? 'Remove from Campaign Shortlist'
      : 'Add Creator to Campaign Shortlist';
    kitDrawer.hidden = false;
    closeKitBtn.focus();
  }

  function renderDeck() {
    const list = visibleCreators();
    if (!list.some((c) => c.id === state.activeId) && list[0]) {
      state.activeId = list[0].id;
    }

    expandingDeck.innerHTML = '';
    list.forEach((c) => {
      const isActive = c.id === state.activeId;
      const inRoster = state.roster.includes(c.id);
      const panel = document.createElement('article');
      panel.className = `creator-panel${isActive ? ' is-active' : ''}`;
      panel.tabIndex = 0;
      panel.innerHTML = `
        <img src="${c.img}" alt="${c.name}" class="panel-bg">
        <div class="panel-scrim"></div>
        <div class="panel-content">
          <span class="mono panel-cat">${c.category.toUpperCase()} · ${(c.reach / 1000).toFixed(0)}K REACH</span>
          <h2 class="panel-name">${c.name}</h2>
          <div class="panel-expand-body">
            <p class="panel-tagline">${c.tagline}</p>
            <div class="panel-stats mono">
              <span>${c.handle}</span>
              <span>${c.engagement}% Eng.</span>
              <span>$${c.rate.toLocaleString()} Base</span>
            </div>
            <div class="panel-actions">
              <button type="button" class="btn-primary" data-kit="${c.id}">Media Kit &amp; Rates</button>
              <button type="button" class="btn-outline" data-roster="${c.id}">${inRoster ? 'Shortlisted ✓' : '+ Shortlist'}</button>
              <button type="button" class="btn-outline mono" data-copy="${c.handle}">Copy Handle</button>
            </div>
          </div>
        </div>
      `;

      panel.addEventListener('click', (e) => {
        const kitBtn = e.target.closest('[data-kit]');
        const rosBtn = e.target.closest('[data-roster]');
        const cpyBtn = e.target.closest('[data-copy]');
        if (kitBtn) {
          e.stopPropagation();
          openKit(kitBtn.dataset.kit);
          return;
        }
        if (rosBtn) {
          e.stopPropagation();
          toggleRoster(rosBtn.dataset.roster);
          return;
        }
        if (cpyBtn) {
          e.stopPropagation();
          copyHandle(cpyBtn.dataset.copy);
          return;
        }
        if (state.activeId !== c.id) {
          state.activeId = c.id;
          saveState();
          renderDeck();
          playSnap(380);
        }
      });

      expandingDeck.appendChild(panel);
    });
  }

  function renderRoster() {
    const members = state.roster.map((id) => CREATORS.find((c) => c.id === id)).filter(Boolean);
    rosterCount.textContent = String(members.length);
    const totalReach = members.reduce((s, m) => s + m.reach, 0);
    const totalBudget = members.reduce((s, m) => s + m.rate, 0);
    const avgEng = members.length
      ? (members.reduce((s, m) => s + m.engagement, 0) / members.length).toFixed(1)
      : '0.0';

    rollupCount.textContent = `${members.length} Creator${members.length === 1 ? '' : 's'}`;
    rollupReach.textContent = totalReach >= 1000 ? `${(totalReach / 1000).toFixed(0)}K` : '0';
    rollupEng.textContent = `${avgEng}%`;
    rollupBudget.textContent = `$${totalBudget.toLocaleString()}`;

    rosterList.innerHTML = '';
    if (members.length === 0) {
      rosterList.innerHTML = '<p class="kit-bio">No creators shortlisted yet. Click "+ Shortlist" on any card.</p>';
      return;
    }
    members.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'roster-item';
      row.innerHTML = `
        <div>
          <strong>${m.name}</strong>
          <small class="mono">${m.handle} · ${(m.reach / 1000).toFixed(0)}K · $${m.rate.toLocaleString()}</small>
        </div>
      `;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'tool-btn';
      rm.textContent = 'Remove';
      rm.addEventListener('click', () => toggleRoster(m.id));
      row.appendChild(rm);
      rosterList.appendChild(row);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.cat;
      filterBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      saveState();
      renderDeck();
      playSnap(420);
    });
  });

  kitCopyHandleBtn.addEventListener('click', () => copyHandle(kitHandle.textContent));
  kitRosterBtn.addEventListener('click', () => toggleRoster(kitCreatorId));
  closeKitBtn.addEventListener('click', () => (kitDrawer.hidden = true));
  kitDrawer.addEventListener('click', (e) => {
    if (e.target === kitDrawer) kitDrawer.hidden = true;
  });

  rosterOpenBtn.addEventListener('click', () => {
    renderRoster();
    rosterDrawer.hidden = false;
    closeRosterBtn.focus();
  });
  closeRosterBtn.addEventListener('click', () => (rosterDrawer.hidden = true));
  rosterDrawer.addEventListener('click', (e) => {
    if (e.target === rosterDrawer) rosterDrawer.hidden = true;
  });

  clearRosterBtn.addEventListener('click', () => {
    state.roster = [];
    saveState();
    renderDeck();
    renderRoster();
    showToast('Campaign shortlist cleared');
  });

  exportRosterBtn.addEventListener('click', () => {
    const members = state.roster.map((id) => CREATORS.find((c) => c.id === id)).filter(Boolean);
    if (!members.length) {
      showToast('Add creators before exporting brief');
      return;
    }
    const totalBudget = members.reduce((s, m) => s + m.rate, 0);
    const totalReach = members.reduce((s, m) => s + m.reach, 0);
    const lines = [
      'CREATOR NETWORK STUDIO — 2026 CAMPAIGN BRIEF',
      '============================================',
      ...members.map((m, i) => `${i + 1}. ${m.name} (${m.handle}) · ${(m.reach / 1000).toFixed(0)}K reach · $${m.rate.toLocaleString()}`),
      '',
      `Combined Reach : ${totalReach.toLocaleString()}`,
      `Est. Budget    : $${totalBudget.toLocaleString()}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaign-roster-brief.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Campaign brief exported');
  });

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playSnap(460);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      kitDrawer.hidden = true;
      rosterDrawer.hidden = true;
      return;
    }
    const list = visibleCreators();
    const idx = list.findIndex((c) => c.id === state.activeId);
    if (e.key === 'ArrowRight' && list.length) {
      state.activeId = list[(idx + 1) % list.length].id;
      saveState();
      renderDeck();
      playSnap(400);
    } else if (e.key === 'ArrowLeft' && list.length) {
      state.activeId = list[(idx - 1 + list.length) % list.length].id;
      saveState();
      renderDeck();
      playSnap(360);
    } else if (e.key.toLowerCase() === 'm') {
      sfxBtn.click();
    }
  });

  syncAudioUI();
  renderRoster();
  renderDeck();
})();
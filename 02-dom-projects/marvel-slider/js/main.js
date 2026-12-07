(function () {
  'use strict';

  const STORAGE_KEY = 'marvel_tactical_deck_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HEROES = [
    {
      id: 'iron-man',
      code: 'FILE #616-01',
      name: 'IRON MAN · MARK LXXXV',
      short: 'Iron Man',
      alias: 'TONY STARK · EARTH-616',
      role: 'Tactician',
      roleTag: 'TECH VANGUARD · AIR SUPERIORITY',
      accent: '#ef4444',
      img: 'img/img--1.jpg',
      bio: 'Nanotech exosuit engineered for rapid energy redistribution, orbital interception, and real-time battlefield telemetry.',
      stats: { Combat: 84, Intel: 98, Speed: 86, Tech: 100, Durability: 88 },
      equipment: [
        'Mark LXXXV Bleeding-Edge Nanotech Armor',
        'F.R.I.D.A.Y. Predictive Combat HUD',
        'Arc Reactor Zero-Point Repulsor Array',
      ],
      timeline: 'Upgraded after Titan telemetry analysis to absorb high-yield cosmic discharges without thermal failure.',
    },
    {
      id: 'captain-america',
      code: 'FILE #616-02',
      name: 'CAPTAIN AMERICA',
      short: 'Capt. America',
      alias: 'STEVE ROGERS · COMMAND LEAD',
      role: 'Commander',
      roleTag: 'FIELD COMMANDER · CLOSE QUARTERS',
      accent: '#3b82f6',
      img: 'img/img--2.jpg',
      bio: 'Peak-human strategist wielding a Wakandan vibranium alloy shield capable of kinetic absorption and ricochet trajectory strikes.',
      stats: { Combat: 97, Intel: 85, Speed: 76, Tech: 62, Durability: 84 },
      equipment: [
        'Proto-Adamantium / Vibranium Concave Shield',
        'Reinforced Scale-Weave Tactical Suit',
        'Encrypted Avengers Comms Relay',
      ],
      timeline: 'Leads coordinated multi-vector assaults with unmatched morale amplification across mixed-ability squads.',
    },
    {
      id: 'thor',
      code: 'FILE #616-03',
      name: 'THOR ODINSON',
      short: 'Thor',
      alias: 'ASGARDIAN HEAVY · STORMBRINGER',
      role: 'Heavy',
      roleTag: 'MYTHIC HEAVY · BIFROST BREAKER',
      accent: '#06b6d4',
      img: 'img/img--3.jpg',
      bio: 'Channels atmospheric lightning and Bifrost spatial bridging through Nidavellir-forged Uru weaponry for planetary-scale defense.',
      stats: { Combat: 95, Intel: 74, Speed: 89, Tech: 70, Durability: 98 },
      equipment: [
        'Stormbreaker Uru Battleaxe (Bifrost Summon)',
        'Asgardian Scale Battle Plate',
        'Storm-Force Electrostatic Aura',
      ],
      timeline: 'Forged Stormbreaker at the dying star of Nidavellir, unlocking direct realm-to-realm tactical deployment.',
    },
    {
      id: 'black-panther',
      code: 'FILE #616-04',
      name: 'BLACK PANTHER',
      short: 'Black Panther',
      alias: 'T’CHALLA · WAKANDA PRIME',
      role: 'Infiltrator',
      roleTag: 'STEALTH STRIKER · KINETIC WEAVE',
      accent: '#a855f7',
      img: 'img/img--4.jpg',
      bio: 'Kinetic-pulse vibranium habit stores incoming impact energy and releases localized shockwaves during silent recon missions.',
      stats: { Combat: 96, Intel: 94, Speed: 91, Tech: 95, Durability: 86 },
      equipment: [
        'Shuri-Gen Kinetic Vibranium Panther Habit',
        'Kimoyo Bead Holographic Comms & EMP',
        'Anti-Metal Vibranium Claws',
      ],
      timeline: 'Integrates Wakandan acoustic-dampening soles with full kinetic redistribution for zero-signature infiltration.',
    },
  ];

  const defaults = { activeIdx: 0, squad: ['iron-man'], muted: false, autoplay: !REDUCED_MOTION };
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
  function playSwoosh(freq = 360) {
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
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, audioCtx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.11);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.11);
    } catch {
      // ignore
    }
  }

  // DOM References
  const heroIndex = document.getElementById('heroIndex');
  const heroRole = document.getElementById('heroRole');
  const heroName = document.getElementById('heroName');
  const heroAlias = document.getElementById('heroAlias');
  const heroBio = document.getElementById('heroBio');
  const quickStats = document.getElementById('quickStats');
  const clipShell = document.getElementById('clipShell');
  const heroPortrait = document.getElementById('heroPortrait');
  const progressRail = document.getElementById('progressRail');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const openDossierBtn = document.getElementById('openDossierBtn');
  const pinSquadBtn = document.getElementById('pinSquadBtn');
  const squadDrawerBtn = document.getElementById('squadDrawerBtn');
  const squadCount = document.getElementById('squadCount');
  const autoplayBtn = document.getElementById('autoplayBtn');
  const sfxBtn = document.getElementById('sfxBtn');

  // Dossier Drawer
  const dossierDrawer = document.getElementById('dossierDrawer');
  const closeDossierBtn = document.getElementById('closeDossierBtn');
  const dossierCode = document.getElementById('dossierCode');
  const dossierTitle = document.getElementById('dossierTitle');
  const dossierSummary = document.getElementById('dossierSummary');
  const powerBars = document.getElementById('powerBars');
  const equipmentList = document.getElementById('equipmentList');
  const timelineNote = document.getElementById('timelineNote');
  const drawerPinBtn = document.getElementById('drawerPinBtn');

  // Squad Drawer
  const squadDrawer = document.getElementById('squadDrawer');
  const closeSquadBtn = document.getElementById('closeSquadBtn');
  const synergyScore = document.getElementById('synergyScore');
  const synergyBar = document.getElementById('synergyBar');
  const synergyNote = document.getElementById('synergyNote');
  const squadSlots = document.getElementById('squadSlots');
  const squadBalance = document.getElementById('squadBalance');
  const clearSquadBtn = document.getElementById('clearSquadBtn');
  const toast = document.getElementById('toast');

  let progressPct = 0;
  let toastTimer = null;
  let wheelLock = false;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function buildRail() {
    progressRail.innerHTML = '';
    HEROES.forEach((h, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-item';
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `
        <span class="mono">0${i + 1} · ${h.role.toUpperCase()}</span>
        <strong>${h.short}</strong>
        <div class="rail-track"><div class="rail-fill" data-rail-fill="${i}"></div></div>
      `;
      btn.addEventListener('click', () => goTo(i));
      progressRail.appendChild(btn);
    });
  }

  function renderHero() {
    const h = HEROES[state.activeIdx];
    document.documentElement.style.setProperty('--hero-accent', h.accent);
    heroIndex.textContent = `0${state.activeIdx + 1} / 0${HEROES.length}`;
    heroRole.textContent = h.roleTag;
    heroName.textContent = h.name;
    heroAlias.textContent = h.alias;
    heroBio.textContent = h.bio;

    clipShell.classList.add('is-switching');
    setTimeout(() => {
      heroPortrait.src = h.img;
      heroPortrait.alt = h.name;
      clipShell.classList.remove('is-switching');
    }, 90);

    quickStats.innerHTML = '';
    ['Combat', 'Intel', 'Tech'].forEach((k) => {
      const d = document.createElement('div');
      d.className = 'q-stat';
      d.innerHTML = `<span>${k.toUpperCase()}</span><strong>${h.stats[k]}</strong>`;
      quickStats.appendChild(d);
    });

    Array.from(progressRail.children).forEach((el, i) => {
      el.classList.toggle('is-active', i === state.activeIdx);
      el.setAttribute('aria-selected', String(i === state.activeIdx));
      const fill = el.querySelector('.rail-fill');
      if (fill) fill.style.width = i === state.activeIdx ? `${progressPct}%` : '0%';
    });

    syncSquadButtons();
  }

  function syncSquadButtons() {
    const h = HEROES[state.activeIdx];
    const inSquad = state.squad.includes(h.id);
    squadCount.textContent = String(state.squad.length);
    const label = inSquad ? 'Remove from Strike Squad' : 'Add to Strike Squad';
    pinSquadBtn.textContent = label;
    drawerPinBtn.textContent = label;
  }

  function goTo(idx) {
    state.activeIdx = (idx + HEROES.length) % HEROES.length;
    progressPct = 0;
    saveState();
    renderHero();
    playSwoosh(320 + state.activeIdx * 65);
  }

  function toggleSquad(heroId) {
    const idx = state.squad.indexOf(heroId);
    const hero = HEROES.find((h) => h.id === heroId);
    if (idx >= 0) {
      state.squad.splice(idx, 1);
      showToast(`Removed ${hero.short} from Strike Squad`);
    } else {
      if (state.squad.length >= 3) {
        showToast('Strike Squad full (3/3) — remove a hero first');
        return;
      }
      state.squad.push(heroId);
      showToast(`Assigned ${hero.short} to Strike Squad`);
    }
    saveState();
    syncSquadButtons();
    renderSquadDrawer();
    playSwoosh(480);
  }

  function openDossier() {
    const h = HEROES[state.activeIdx];
    dossierCode.textContent = h.code;
    dossierTitle.textContent = h.name;
    dossierSummary.textContent = h.bio;
    timelineNote.textContent = h.timeline;

    powerBars.innerHTML = '';
    Object.entries(h.stats).forEach(([k, v]) => {
      const row = document.createElement('div');
      row.className = 'p-row mono';
      row.innerHTML = `
        <div class="p-top"><span>${k.toUpperCase()}</span><span>${v}/100</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${v}%"></div></div>
      `;
      powerBars.appendChild(row);
    });

    equipmentList.innerHTML = '';
    h.equipment.forEach((eq) => {
      const li = document.createElement('li');
      li.textContent = eq;
      equipmentList.appendChild(li);
    });

    syncSquadButtons();
    dossierDrawer.hidden = false;
    closeDossierBtn.focus();
  }

  function renderSquadDrawer() {
    const members = state.squad.map((id) => HEROES.find((h) => h.id === id)).filter(Boolean);
    squadSlots.innerHTML = '';

    if (members.length === 0) {
      squadSlots.innerHTML = '<p class="dossier-summary">No heroes assigned yet. Pin up to 3 heroes from the tactical deck.</p>';
      synergyScore.textContent = '0 / 100';
      synergyBar.style.width = '0%';
      synergyNote.textContent = 'Add heroes to evaluate team synergy.';
      squadBalance.innerHTML = '';
      return;
    }

    members.forEach((m) => {
      const card = document.createElement('div');
      card.className = 'slot-card';
      card.innerHTML = `
        <img src="${m.img}" alt="${m.short}">
        <div class="slot-info">
          <strong>${m.short}</strong>
          <small class="mono">${m.role.toUpperCase()} · COMBAT ${m.stats.Combat}</small>
        </div>
      `;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'ctrl-btn';
      rm.textContent = 'Remove';
      rm.addEventListener('click', () => toggleSquad(m.id));
      card.appendChild(rm);
      squadSlots.appendChild(card);
    });

    const statKeys = ['Combat', 'Intel', 'Speed', 'Tech', 'Durability'];
    const avgs = {};
    statKeys.forEach((k) => {
      avgs[k] = Math.round(members.reduce((sum, m) => sum + m.stats[k], 0) / members.length);
    });
    const uniqueRoles = new Set(members.map((m) => m.role)).size;
    const baseMean = Object.values(avgs).reduce((a, b) => a + b, 0) / statKeys.length;
    const synergy = Math.min(100, Math.round(baseMean * 0.72 + uniqueRoles * 9 + members.length * 3));

    synergyScore.textContent = `${synergy} / 100`;
    synergyBar.style.width = `${synergy}%`;
    synergyNote.textContent =
      members.length === 3
        ? `Full 3-hero strike team · ${uniqueRoles} distinct tactical roles active.`
        : `${members.length}/3 slots filled — add ${3 - members.length} more hero for maximum synergy.`;

    squadBalance.innerHTML = '';
    statKeys.forEach((k) => {
      const chip = document.createElement('div');
      chip.className = 'bal-chip';
      chip.innerHTML = `<span>${k}</span><strong>${avgs[k]}</strong>`;
      squadBalance.appendChild(chip);
    });
  }

  function syncChrome() {
    autoplayBtn.setAttribute('aria-pressed', String(!state.autoplay));
    autoplayBtn.textContent = state.autoplay ? 'Pause Auto' : 'Resume Auto';
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  // Auto-progress loop
  setInterval(() => {
    if (!state.autoplay || !dossierDrawer.hidden || !squadDrawer.hidden) return;
    progressPct += 2;
    const fill = document.querySelector(`[data-rail-fill="${state.activeIdx}"]`);
    if (fill) fill.style.width = `${Math.min(100, progressPct)}%`;
    if (progressPct >= 100) goTo(state.activeIdx + 1);
  }, 120);

  // Events
  prevBtn.addEventListener('click', () => goTo(state.activeIdx - 1));
  nextBtn.addEventListener('click', () => goTo(state.activeIdx + 1));
  openDossierBtn.addEventListener('click', openDossier);
  closeDossierBtn.addEventListener('click', () => (dossierDrawer.hidden = true));
  dossierDrawer.addEventListener('click', (e) => {
    if (e.target === dossierDrawer) dossierDrawer.hidden = true;
  });

  pinSquadBtn.addEventListener('click', () => toggleSquad(HEROES[state.activeIdx].id));
  drawerPinBtn.addEventListener('click', () => toggleSquad(HEROES[state.activeIdx].id));

  squadDrawerBtn.addEventListener('click', () => {
    renderSquadDrawer();
    squadDrawer.hidden = false;
    closeSquadBtn.focus();
  });
  closeSquadBtn.addEventListener('click', () => (squadDrawer.hidden = true));
  squadDrawer.addEventListener('click', (e) => {
    if (e.target === squadDrawer) squadDrawer.hidden = true;
  });

  clearSquadBtn.addEventListener('click', () => {
    state.squad = [];
    saveState();
    syncSquadButtons();
    renderSquadDrawer();
    showToast('Strike Squad disbanded');
  });

  autoplayBtn.addEventListener('click', () => {
    state.autoplay = !state.autoplay;
    saveState();
    syncChrome();
  });

  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncChrome();
    if (!state.muted) playSwoosh(440);
  });

  window.addEventListener(
    'wheel',
    (e) => {
      if (!dossierDrawer.hidden || !squadDrawer.hidden || wheelLock) return;
      if (Math.abs(e.deltaY) < 28) return;
      wheelLock = true;
      goTo(state.activeIdx + (e.deltaY > 0 ? 1 : -1));
      setTimeout(() => (wheelLock = false), 420);
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dossierDrawer.hidden = true;
      squadDrawer.hidden = true;
      return;
    }
    if (e.key === 'ArrowRight') goTo(state.activeIdx + 1);
    else if (e.key === 'ArrowLeft') goTo(state.activeIdx - 1);
    else if (e.key.toLowerCase() === 'i') openDossier();
    else if (e.key.toLowerCase() === 'm') sfxBtn.click();
  });

  buildRail();
  syncChrome();
  renderHero();
})();
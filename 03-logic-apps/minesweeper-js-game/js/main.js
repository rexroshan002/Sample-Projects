(function () {
  'use strict';

  const STORAGE_KEY = 'minesweeper_pro_vault_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PRESETS = {
    beginner: { cols: 9, rows: 9, mines: 10, label: 'Beginner' },
    intermediate: { cols: 14, rows: 14, mines: 30, label: 'Intermediate' },
    expert: { cols: 18, rows: 14, mines: 50, label: 'Expert' },
  };

  // Mulberry32 deterministic PRNG from string seed
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomSeedCode() {
    return 'MS-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  }

  const defaults = {
    muted: false,
    records: { beginner: [], intermediate: [], expert: [], custom: [] },
    lastRun: null,
  };

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : structuredClone(defaults);
    } catch {
      return structuredClone(defaults);
    }
  }

  const store = loadStore();
  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore
    }
  }

  // Synthesized Web Audio SFX
  let audioCtx = null;
  function getAudio() {
    if (store.muted) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, dur = 0.06, type = 'triangle', vol = 0.045) {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // ignore
    }
  }

  function playExplosion() {
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const bufSize = ctx.sampleRate * 0.32;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      const gain = ctx.createGain();
      gain.gain.value = 0.16;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  // Canvas Detonation Particles
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  function resizeFx() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  resizeFx();
  window.addEventListener('resize', resizeFx);

  function spawnBurst(x, y, color = '#f43f5e', count = 28) {
    if (REDUCED_MOTION) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2 + Math.random() * 6;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
        r: 2 + Math.random() * 3,
      });
    }
  }

  function loopFx() {
    if (particles.length > 0) {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      particles = particles.filter((p) => p.life > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life *= 0.93;
        fxCtx.globalAlpha = p.life;
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;
    } else {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
    requestAnimationFrame(loopFx);
  }
  requestAnimationFrame(loopFx);

  // DOM References
  const seedInput = document.getElementById('seedInput');
  const applySeedBtn = document.getElementById('applySeedBtn');
  const copySeedBtn = document.getElementById('copySeedBtn');
  const vaultBtn = document.getElementById('vaultBtn');
  const sfxToggle = document.getElementById('sfxToggle');
  const diffBtns = Array.from(document.querySelectorAll('.diff-btn'));
  const customInputs = document.getElementById('customInputs');
  const buildCustomBtn = document.getElementById('buildCustomBtn');
  const flagModeBtn = document.getElementById('flagModeBtn');
  const scannerBtn = document.getElementById('scannerBtn');
  const hintsLeftEl = document.getElementById('hintsLeft');
  const newBoardBtn = document.getElementById('newBoardBtn');
  const boardShell = document.getElementById('boardShell');
  const minesCounter = document.getElementById('minesCounter');
  const statusBadge = document.getElementById('statusBadge');
  const activeSeedReadout = document.getElementById('activeSeedReadout');
  const timerDisplay = document.getElementById('timerDisplay');
  const mineGrid = document.getElementById('mineGrid');
  const liveCps = document.getElementById('liveCps');

  // Vault Drawer
  const vaultDrawer = document.getElementById('vaultDrawer');
  const closeVaultBtn = document.getElementById('closeVaultBtn');
  const tel3bv = document.getElementById('tel3bv');
  const telCps = document.getElementById('telCps');
  const telEff = document.getElementById('telEff');
  const telSeed = document.getElementById('telSeed');
  const replayLastSeedBtn = document.getElementById('replayLastSeedBtn');
  const clearRecordsBtn = document.getElementById('clearRecordsBtn');
  const recordsList = document.getElementById('recordsList');
  const toast = document.getElementById('toast');

  const FLAG_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3v18h2v-7h11l-2.5-4L18 6H7V3H5z"/></svg>`;
  const MINE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

  let game = {
    diff: 'beginner',
    cols: 9,
    rows: 9,
    mines: 10,
    seed: randomSeedCode(),
    cells: [],
    placed: false,
    over: false,
    won: false,
    flags: 0,
    revealed: 0,
    hints: 3,
    clicks: 0,
    flagMode: false,
    startTime: null,
    elapsed: 0,
    timerId: null,
  };

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function neighbors(idx) {
    const r = Math.floor(idx / game.cols);
    const c = idx % game.cols;
    const out = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < game.rows && nc >= 0 && nc < game.cols) out.push(nr * game.cols + nc);
      }
    }
    return out;
  }

  function estimate3BV() {
    const visited = new Set();
    let score = 0;
    for (let i = 0; i < game.cells.length; i++) {
      if (game.cells[i].mine || game.cells[i].adj !== 0 || visited.has(i)) continue;
      score++;
      const q = [i];
      visited.add(i);
      while (q.length) {
        const cur = q.shift();
        for (const n of neighbors(cur)) {
          if (!visited.has(n) && !game.cells[n].mine) {
            visited.add(n);
            if (game.cells[n].adj === 0) q.push(n);
          }
        }
      }
    }
    for (let i = 0; i < game.cells.length; i++) {
      if (!game.cells[i].mine && !visited.has(i)) score++;
    }
    return Math.max(1, score);
  }

  function placeMinesSafe(safeIdx) {
    const blocked = new Set([safeIdx, ...neighbors(safeIdx)]);
    const pool = [];
    for (let i = 0; i < game.cells.length; i++) {
      if (!blocked.has(i)) pool.push(i);
    }
    const rng = mulberry32(hashSeed(`${game.seed}:${safeIdx}`));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = Math.min(game.mines, pool.length);
    for (let i = 0; i < count; i++) game.cells[pool[i]].mine = true;
    for (let i = 0; i < game.cells.length; i++) {
      if (!game.cells[i].mine) {
        game.cells[i].adj = neighbors(i).filter((n) => game.cells[n].mine).length;
      }
    }
    game.placed = true;
  }

  function startTimer() {
    if (game.timerId) return;
    game.startTime = performance.now();
    game.timerId = setInterval(() => {
      game.elapsed = (performance.now() - game.startTime) / 1000;
      timerDisplay.textContent = `${game.elapsed.toFixed(1).padStart(5, '0')}s`;
      const cps = game.elapsed > 0 ? (game.clicks / game.elapsed).toFixed(2) : '0.00';
      liveCps.textContent = `Clicks: ${game.clicks} · ${cps}/s`;
    }, 100);
  }

  function stopTimer() {
    if (game.timerId) {
      clearInterval(game.timerId);
      game.timerId = null;
    }
  }

  function updateCellDom(idx) {
    const cell = game.cells[idx];
    const el = mineGrid.children[idx];
    if (!el) return;
    el.className = 'cell';
    el.innerHTML = '';
    if (cell.revealed) {
      el.classList.add('is-revealed');
      if (cell.mine) {
        el.classList.add('is-mine');
        el.innerHTML = MINE_SVG;
      } else if (cell.adj > 0) {
        el.classList.add(`n${cell.adj}`);
        el.textContent = String(cell.adj);
      }
    } else if (cell.flagged) {
      el.classList.add('is-flagged');
      el.innerHTML = FLAG_SVG;
    }
  }

  function updateCounters() {
    const rem = Math.max(0, game.mines - game.flags);
    minesCounter.textContent = String(rem).padStart(3, '0');
    hintsLeftEl.textContent = String(game.hints);
  }

  function initBoard(diff = game.diff, seed = randomSeedCode()) {
    stopTimer();
    game.diff = diff;
    if (PRESETS[diff]) {
      game.cols = PRESETS[diff].cols;
      game.rows = PRESETS[diff].rows;
      game.mines = PRESETS[diff].mines;
    }
    game.seed = seed.trim() || randomSeedCode();
    game.cells = Array.from({ length: game.cols * game.rows }, () => ({
      mine: false,
      adj: 0,
      revealed: false,
      flagged: false,
    }));
    game.placed = false;
    game.over = false;
    game.won = false;
    game.flags = 0;
    game.revealed = 0;
    game.hints = 3;
    game.clicks = 0;
    game.elapsed = 0;

    seedInput.value = game.seed;
    activeSeedReadout.textContent = `SEED: ${game.seed}`;
    timerDisplay.textContent = '000.0s';
    liveCps.textContent = 'Clicks: 0 · 0.00/s';
    statusBadge.className = 'status-pill';
    statusBadge.textContent = 'SAFE FIRST CLICK READY';

    mineGrid.style.setProperty('--cols', String(game.cols));
    mineGrid.innerHTML = '';
    for (let i = 0; i < game.cells.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.setAttribute('aria-label', `Tile ${i + 1}`);
      btn.addEventListener('click', (e) => {
        if (game.flagMode) toggleFlag(i);
        else handleReveal(i, e);
      });
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        toggleFlag(i);
      });
      mineGrid.appendChild(btn);
    }
    updateCounters();
  }

  function toggleFlag(idx) {
    if (game.over || game.cells[idx].revealed) return;
    game.clicks++;
    game.cells[idx].flagged = !game.cells[idx].flagged;
    game.flags += game.cells[idx].flagged ? 1 : -1;
    updateCellDom(idx);
    updateCounters();
    playTone(game.cells[idx].flagged ? 280 : 210, 0.05, 'square', 0.03);
  }

  function handleReveal(idx, event) {
    if (game.over) return;
    const cell = game.cells[idx];
    if (cell.flagged) return;

    // Chord Reveal on already-revealed number
    if (cell.revealed && cell.adj > 0) {
      const nbs = neighbors(idx);
      const adjFlags = nbs.filter((n) => game.cells[n].flagged).length;
      if (adjFlags === cell.adj) {
        game.clicks++;
        nbs.forEach((n) => {
          if (!game.cells[n].revealed && !game.cells[n].flagged) handleReveal(n, event);
        });
      }
      return;
    }
    if (cell.revealed) return;

    game.clicks++;
    if (!game.placed) {
      placeMinesSafe(idx);
      startTimer();
      statusBadge.textContent = 'SWEEP IN PROGRESS';
    }

    if (cell.mine) {
      cell.revealed = true;
      updateCellDom(idx);
      triggerLoss(event);
      return;
    }

    // BFS Flood-Fill with harmonic sweep
    const queue = [{ idx, dist: 0 }];
    const visited = new Set([idx]);
    let batch = [];
    while (queue.length) {
      const cur = queue.shift();
      const cObj = game.cells[cur.idx];
      if (cObj.revealed || cObj.flagged) continue;
      cObj.revealed = true;
      game.revealed++;
      batch.push(cur);
      if (cObj.adj === 0) {
        for (const n of neighbors(cur.idx)) {
          if (!visited.has(n) && !game.cells[n].mine && !game.cells[n].revealed) {
            visited.add(n);
            queue.push({ idx: n, dist: cur.dist + 1 });
          }
        }
      }
    }

    batch.forEach((item, order) => {
      if (REDUCED_MOTION || batch.length === 1) {
        updateCellDom(item.idx);
      } else {
        setTimeout(() => updateCellDom(item.idx), Math.min(180, item.dist * 22));
      }
      if (order === 0 || (order % 6 === 0 && order < 24)) {
        playTone(380 + Math.min(480, item.dist * 45), 0.055, 'triangle', 0.035);
      }
    });

    checkWin(event);
  }

  function triggerLoss(event) {
    game.over = true;
    stopTimer();
    game.cells.forEach((c, i) => {
      if (c.mine) {
        c.revealed = true;
        updateCellDom(i);
      }
    });
    statusBadge.className = 'status-pill loss';
    statusBadge.textContent = 'DETONATION · BOARD LOCKED';
    playExplosion();
    if (!REDUCED_MOTION) {
      boardShell.classList.remove('is-shaking');
      void boardShell.offsetWidth;
      boardShell.classList.add('is-shaking');
      const rect = event && event.currentTarget ? event.currentTarget.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2 };
      spawnBurst(rect.left + 18, rect.top + 18, '#f43f5e', 34);
    }
    showToast('Mine triggered — click New Board or press R to retry');
  }

  function checkWin(event) {
    const safeTotal = game.cells.length - game.mines;
    if (game.revealed < safeTotal) return;
    game.over = true;
    game.won = true;
    stopTimer();

    statusBadge.className = 'status-pill win';
    statusBadge.textContent = `SECTOR CLEARED IN ${game.elapsed.toFixed(1)}s`;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.14, 'triangle', 0.05), i * 85);
    });
    const rect = event && event.currentTarget ? event.currentTarget.getBoundingClientRect() : { left: window.innerWidth / 2, top: 240 };
    spawnBurst(rect.left + 18, rect.top + 18, '#10b981', 36);

    const bvv = estimate3BV();
    const cps = game.elapsed > 0 ? Number((game.clicks / game.elapsed).toFixed(2)) : 0;
    const eff = game.clicks > 0 ? Math.min(100, Math.round((bvv / game.clicks) * 100)) : 100;

    store.lastRun = {
      diff: game.diff,
      time: Number(game.elapsed.toFixed(1)),
      bvv,
      cps,
      eff,
      seed: game.seed,
      date: new Date().toISOString().slice(0, 10),
    };
    const bucket = store.records[game.diff] || (store.records[game.diff] = []);
    bucket.push({ time: store.lastRun.time, seed: game.seed, bvv, eff });
    bucket.sort((a, b) => a.time - b.time);
    store.records[game.diff] = bucket.slice(0, 5);
    saveStore();
    renderVault();
    showToast(`Victory! ${store.lastRun.time}s · 3BV ${bvv} saved to Vault`);
  }

  // Tactical 3-Hint Scanner
  function useScanner() {
    if (game.over) return;
    if (game.hints <= 0) {
      showToast('Tactical Scanner depleted (0/3 remaining)');
      return;
    }
    if (!game.placed) {
      handleReveal(Math.floor(game.cells.length / 2));
      return;
    }
    // Prefer revealing a guaranteed safe tile adjacent to a revealed tile
    let target = -1;
    for (let i = 0; i < game.cells.length; i++) {
      if (!game.cells[i].revealed && !game.cells[i].mine && !game.cells[i].flagged) {
        if (neighbors(i).some((n) => game.cells[n].revealed)) {
          target = i;
          break;
        }
      }
    }
    if (target === -1) {
      target = game.cells.findIndex((c) => !c.revealed && !c.mine && !c.flagged);
    }
    if (target >= 0) {
      game.hints--;
      updateCounters();
      const el = mineGrid.children[target];
      if (el) el.classList.add('is-hinted');
      playTone(880, 0.1, 'sine', 0.04);
      handleReveal(target);
      showToast(`Scanner cleared safe tile (${game.hints} scans left)`);
    }
  }

  function renderVault() {
    if (store.lastRun) {
      tel3bv.textContent = String(store.lastRun.bvv);
      telCps.textContent = `${store.lastRun.cps}/s`;
      telEff.textContent = `${store.lastRun.eff}%`;
      telSeed.textContent = store.lastRun.seed;
    }
    recordsList.innerHTML = '';
    ['beginner', 'intermediate', 'expert', 'custom'].forEach((k) => {
      const list = store.records[k] || [];
      const best = list[0];
      const row = document.createElement('div');
      row.className = 'rec-row';
      row.innerHTML = `
        <span>${k.toUpperCase()} ${best ? `(${best.seed} · 3BV ${best.bvv})` : ''}</span>
        <span class="rec-time">${best ? `${best.time.toFixed(1)}s` : 'No record'}</span>
      `;
      recordsList.appendChild(row);
    });
  }

  // Controls
  diffBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.dataset.diff;
      diffBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      customInputs.hidden = d !== 'custom';
      if (d !== 'custom') initBoard(d, randomSeedCode());
    });
  });

  buildCustomBtn.addEventListener('click', () => {
    const c = Math.max(6, Math.min(22, Number(document.getElementById('customCols').value) || 12));
    const r = Math.max(6, Math.min(18, Number(document.getElementById('customRows').value) || 12));
    const maxM = Math.floor(c * r * 0.45);
    const m = Math.max(5, Math.min(maxM, Number(document.getElementById('customMines').value) || 20));
    game.cols = c;
    game.rows = r;
    game.mines = m;
    initBoard('custom', randomSeedCode());
    showToast(`Built ${c}×${r} grid with ${m} mines`);
  });

  applySeedBtn.addEventListener('click', () => {
    const s = seedInput.value.trim();
    if (!s) return;
    initBoard(game.diff, s);
    showToast(`Loaded deterministic seed ${s}`);
  });

  copySeedBtn.addEventListener('click', () => {
    const url = `${window.location.origin}${window.location.pathname}?seed=${encodeURIComponent(game.seed)}&d=${game.diff}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast(`Copied seed link (${game.seed})`);
  });

  flagModeBtn.addEventListener('click', () => {
    game.flagMode = !game.flagMode;
    flagModeBtn.classList.toggle('is-flag-on', game.flagMode);
    flagModeBtn.setAttribute('aria-pressed', String(game.flagMode));
    flagModeBtn.textContent = game.flagMode ? 'Flag Mode' : 'Dig Mode';
    playTone(game.flagMode ? 320 : 420, 0.05);
  });

  scannerBtn.addEventListener('click', useScanner);
  newBoardBtn.addEventListener('click', () => initBoard(game.diff, randomSeedCode()));

  vaultBtn.addEventListener('click', () => {
    renderVault();
    vaultDrawer.hidden = false;
    closeVaultBtn.focus();
  });
  closeVaultBtn.addEventListener('click', () => (vaultDrawer.hidden = true));
  vaultDrawer.addEventListener('click', (e) => {
    if (e.target === vaultDrawer) vaultDrawer.hidden = true;
  });

  replayLastSeedBtn.addEventListener('click', () => {
    if (!store.lastRun) {
      showToast('Complete a game first to replay its seed');
      return;
    }
    initBoard(store.lastRun.diff, store.lastRun.seed);
    vaultDrawer.hidden = true;
    showToast(`Replaying seed ${store.lastRun.seed}`);
  });

  clearRecordsBtn.addEventListener('click', () => {
    store.records = { beginner: [], intermediate: [], expert: [], custom: [] };
    store.lastRun = null;
    saveStore();
    renderVault();
    showToast('Vault records cleared');
  });

  function syncAudioUI() {
    sfxToggle.setAttribute('aria-pressed', String(store.muted));
    sfxToggle.textContent = store.muted ? 'SFX Muted' : 'SFX On';
  }
  sfxToggle.addEventListener('click', () => {
    store.muted = !store.muted;
    saveStore();
    syncAudioUI();
    if (!store.muted) playTone(520, 0.06);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !vaultDrawer.hidden) {
      vaultDrawer.hidden = true;
      return;
    }
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'r') initBoard(game.diff, randomSeedCode());
    else if (k === 'f') flagModeBtn.click();
    else if (k === 'h') useScanner();
    else if (k === 'm') sfxToggle.click();
    else if (k === 'v') vaultDrawer.hidden ? vaultBtn.click() : closeVaultBtn.click();
  });

  // Check URL seed params
  const params = new URLSearchParams(window.location.search);
  const urlDiff = PRESETS[params.get('d')] ? params.get('d') : 'beginner';
  const urlSeed = params.get('seed') || randomSeedCode();
  diffBtns.forEach((b) => {
    b.classList.toggle('is-active', b.dataset.diff === urlDiff);
    b.setAttribute('aria-selected', String(b.dataset.diff === urlDiff));
  });

  syncAudioUI();
  renderVault();
  initBoard(urlDiff, urlSeed);
})();
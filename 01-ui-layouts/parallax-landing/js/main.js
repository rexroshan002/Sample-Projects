(function () {
  'use strict';

  const STORAGE_KEY = 'streamline_depth_v2';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const REELS = [
    {
      title: 'REEL 01 · SPATIAL DEPTH PLANES',
      caption: 'Demonstrates counter-phased depth rings and horizon framing synced to scroll-velocity easing curves.',
      accent: '#d4b07c',
      secondary: '#38bdf8',
      baseFreq: 220,
    },
    {
      title: 'REEL 02 · SPRING HARMONIC GRID',
      caption: 'Evaluates damped cubic-bezier grid propagation across 48 spatial nodes with zero layout thrash.',
      accent: '#38bdf8',
      secondary: '#a78bfa',
      baseFreq: 261.63,
    },
    {
      title: 'REEL 03 · HORIZON LIGHT SWEEP',
      caption: 'Simulates atmospheric horizon light gradients shifting dynamically between nocturnal and archival modes.',
      accent: '#f59e0b',
      secondary: '#34d399',
      baseFreq: 196,
    },
  ];

  const defaultState = {
    theme: 'dark',
    muted: false,
    gain: REDUCED_MOTION ? 0 : 1.0,
    activeReel: 0,
    watchedReels: [],
    pass: null,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
    } catch {
      return { ...defaultState };
    }
  }

  const state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }

  // Synthesized Web Audio Cues
  let audioCtx = null;
  function playTone(freq, duration = 0.08, type = 'sine', vol = 0.05) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio blocked before gesture
    }
  }

  // DOM References
  const readProgressBar = document.getElementById('readProgressBar');
  const readPct = document.getElementById('readPct');
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const soundToggle = document.getElementById('soundToggle');
  const soundLabel = document.getElementById('soundLabel');
  const heroDepthVal = document.getElementById('heroDepthVal');
  const watchedCount = document.getElementById('watchedCount');
  const motionModeVal = document.getElementById('motionModeVal');
  const parallaxLayers = Array.from(document.querySelectorAll('.parallax-layer'));
  const railLinks = Array.from(document.querySelectorAll('.rail-link'));
  const sections = Array.from(document.querySelectorAll('.chapter-section'));
  const parallaxGain = document.getElementById('parallaxGain');
  const parallaxGainOut = document.getElementById('parallaxGainOut');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
  const heroPlayBtn = document.getElementById('heroPlayBtn');

  // Showreel Elements
  const canvas = document.getElementById('showreelCanvas');
  const ctx = canvas.getContext('2d');
  const reelTabs = Array.from(document.querySelectorAll('.reel-tab'));
  const reelHudTitle = document.getElementById('reelHudTitle');
  const reelHudFps = document.getElementById('reelHudFps');
  const reelPlayPause = document.getElementById('reelPlayPause');
  const reelScrubber = document.getElementById('reelScrubber');
  const reelTimecode = document.getElementById('reelTimecode');
  const reelCaption = document.getElementById('reelCaption');
  const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));

  // Dossier Elements
  const sumTheme = document.getElementById('sumTheme');
  const sumGain = document.getElementById('sumGain');
  const sumReels = document.getElementById('sumReels');
  const dossierForm = document.getElementById('dossierForm');
  const formError = document.getElementById('formError');
  const passReceipt = document.getElementById('passReceipt');
  const passCode = document.getElementById('passCode');
  const passEdition = document.getElementById('passEdition');
  const passMeta = document.getElementById('passMeta');
  const downloadSpecBtn = document.getElementById('downloadSpecBtn');
  const printPassBtn = document.getElementById('printPassBtn');
  const editPassBtn = document.getElementById('editPassBtn');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function applyTheme() {
    const isLight = state.theme === 'light';
    document.body.classList.toggle('light-theme', isLight);
    themeIcon.textContent = isLight ? 'Dark' : 'Light';
    sumTheme.textContent = isLight ? 'Light Paper' : 'Dark Cinema';
  }

  function applySoundUI() {
    soundToggle.setAttribute('aria-pressed', String(state.muted));
    soundLabel.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  function applyGainUI() {
    const g = Number(state.gain);
    parallaxGain.value = String(g);
    parallaxGainOut.textContent = `${g.toFixed(1)}×`;
    sumGain.textContent = `${g.toFixed(1)}×`;
    motionModeVal.textContent = REDUCED_MOTION || g === 0 ? 'Reduced Static' : 'GPU Transform';
    presetBtns.forEach((btn) => {
      btn.classList.toggle('is-active', Math.abs(Number(btn.dataset.gain) - g) < 0.05);
    });
    updateScrollEffects();
  }

  function updateWatchedUI() {
    const count = state.watchedReels.length;
    watchedCount.textContent = `${count} / ${REELS.length}`;
    sumReels.textContent = `${count} / ${REELS.length}`;
  }

  function markReelWatched(idx) {
    if (!state.watchedReels.includes(idx)) {
      state.watchedReels.push(idx);
      saveState();
      updateWatchedUI();
    }
  }

  // Smooth Parallax & Scroll Progress
  let ticking = false;
  function updateScrollEffects() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollY / docHeight) * 100))) : 0;

    readProgressBar.style.width = `${pct}%`;
    readPct.textContent = `${pct}%`;

    const effectiveGain = REDUCED_MOTION ? 0 : Number(state.gain);
    const offsetPx = Math.round(scrollY * 0.34 * effectiveGain);
    heroDepthVal.textContent = `${offsetPx.toFixed(0)} px`;

    parallaxLayers.forEach((layer) => {
      const depth = Number(layer.dataset.depth || 0.2);
      const y = scrollY * depth * effectiveGain;
      layer.style.transform = effectiveGain === 0 ? 'none' : `translate3d(0, ${y.toFixed(1)}px, 0)`;
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          updateScrollEffects();
          ticking = false;
        });
      }
    },
    { passive: true }
  );

  // IntersectionObserver for Chapter Progress Rail
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          railLinks.forEach((link) => {
            const active = link.dataset.jump === id;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        }
      });
    },
    { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
  );
  sections.forEach((s) => chapterObserver.observe(s));

  function jumpToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
    playTone(392, 0.06, 'triangle', 0.04);
  }

  document.querySelectorAll('[data-jump]').forEach((el) => {
    el.addEventListener('click', () => jumpToSection(el.dataset.jump));
  });

  // Theme & Sound Controls
  themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
    playTone(state.theme === 'light' ? 520 : 340, 0.07, 'sine', 0.04);
    showToast(`Switched to ${state.theme === 'light' ? 'Light Paper' : 'Dark Cinema'} mode`);
  });

  soundToggle.addEventListener('click', () => {
    state.muted = !state.muted;
    applySoundUI();
    saveState();
    if (!state.muted) playTone(440, 0.07, 'sine', 0.04);
    showToast(state.muted ? 'Audio cues muted' : 'Web Audio cues enabled');
  });

  parallaxGain.addEventListener('input', (e) => {
    state.gain = Number(e.target.value);
    applyGainUI();
    saveState();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gain = Number(btn.dataset.gain);
      applyGainUI();
      saveState();
      playTone(360 + state.gain * 120, 0.06, 'triangle', 0.04);
      showToast(`Depth calibrated: ${btn.dataset.label}`);
    });
  });

  // Stage 2: Interactive Showreel Canvas & Scrubber
  let reelPlaying = false;
  let reelProgress = 0; // 0..1800 (18.00 seconds)
  let playbackSpeed = 1;
  let lastFrameTime = performance.now();

  function formatTime(centis) {
    const totalSec = Math.floor(centis / 100);
    const secs = String(totalSec % 60).padStart(2, '0');
    return `00:${secs}`;
  }

  function renderShowreelFrame() {
    const w = canvas.width;
    const h = canvas.height;
    const t = reelProgress / 100; // seconds 0..18
    const reel = REELS[state.activeReel];

    ctx.fillStyle = '#080b12';
    ctx.fillRect(0, 0, w, h);

    // Ambient radial wash
    const grad = ctx.createRadialGradient(
      w * (0.3 + 0.4 * Math.sin(t * 0.45)),
      h * 0.5,
      20,
      w * 0.5,
      h * 0.5,
      w * 0.65
    );
    grad.addColorStop(0, `${reel.accent}33`);
    grad.addColorStop(0.55, `${reel.secondary}18`);
    grad.addColorStop(1, 'rgba(8,11,18,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (state.activeReel === 0) {
      // Spatial depth concentric frames
      for (let i = 0; i < 7; i++) {
        const depth = (i + 1) / 7;
        const shiftX = Math.sin(t * 0.8 + i * 0.6) * 52 * depth;
        const shiftY = Math.cos(t * 0.65 + i * 0.5) * 24 * depth;
        const rw = 160 + i * 88;
        const rh = 90 + i * 42;
        ctx.strokeStyle = i % 2 === 0 ? reel.accent : reel.secondary;
        ctx.globalAlpha = 0.2 + depth * 0.65;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w / 2 - rw / 2 + shiftX, h / 2 - rh / 2 + shiftY, rw, rh);
      }
      ctx.globalAlpha = 1;
    } else if (state.activeReel === 1) {
      // Spring Harmonic Grid
      const cols = 12;
      const rows = 5;
      const padX = 90;
      const padY = 76;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wave = Math.sin(t * 2.1 - c * 0.42 + r * 0.55);
          const x = padX + c * stepX;
          const y = padY + r * stepY + wave * 18;
          const rad = 3.5 + (wave + 1) * 2.6;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fillStyle = wave > 0 ? reel.accent : reel.secondary;
          ctx.fill();
        }
      }
    } else {
      // Horizon Light Sweep
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const y =
            h * (0.34 + k * 0.11) +
            Math.sin(x * 0.008 + t * (1.1 + k * 0.2) + k) * (24 + k * 5);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = k % 2 === 0 ? reel.accent : reel.secondary;
        ctx.globalAlpha = 0.35 + k * 0.12;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Playhead ruler
    const barW = (reelProgress / 1800) * (w - 48);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(24, h - 22, w - 48, 3);
    ctx.fillStyle = reel.accent;
    ctx.fillRect(24, h - 22, barW, 3);

    reelScrubber.value = String(Math.round(reelProgress));
    reelTimecode.textContent = `${formatTime(reelProgress)} / 00:18`;
  }

  function selectReel(idx, autoPlay = false) {
    state.activeReel = idx;
    reelProgress = 0;
    const reel = REELS[idx];
    reelHudTitle.textContent = reel.title;
    reelCaption.textContent = reel.caption;
    reelTabs.forEach((tab, i) => {
      const active = i === idx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    markReelWatched(idx);
    playTone(reel.baseFreq, 0.12, 'triangle', 0.05);
    if (autoPlay) setPlaying(true);
    renderShowreelFrame();
    saveState();
  }

  function setPlaying(next) {
    reelPlaying = next;
    reelPlayPause.textContent = reelPlaying ? 'Pause Reel' : 'Play Reel';
    if (reelPlaying) {
      markReelWatched(state.activeReel);
      lastFrameTime = performance.now();
      playTone(REELS[state.activeReel].baseFreq * 1.25, 0.09, 'sine', 0.04);
    }
  }

  function tickShowreel(now) {
    const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    if (reelPlaying) {
      reelProgress += dt * 100 * playbackSpeed;
      if (reelProgress >= 1800) {
        reelProgress = 0;
        const nextIdx = (state.activeReel + 1) % REELS.length;
        selectReel(nextIdx, true);
      } else {
        renderShowreelFrame();
      }
    }
    requestAnimationFrame(tickShowreel);
  }

  reelTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectReel(Number(tab.dataset.reel), true));
  });

  reelPlayPause.addEventListener('click', () => setPlaying(!reelPlaying));

  reelScrubber.addEventListener('input', (e) => {
    reelProgress = Number(e.target.value);
    markReelWatched(state.activeReel);
    renderShowreelFrame();
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      playbackSpeed = Number(btn.dataset.speed);
      speedBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      reelHudFps.textContent = `60 FPS · ${playbackSpeed.toFixed(1)}×`;
      playTone(460 + playbackSpeed * 60, 0.05, 'sine', 0.03);
    });
  });

  heroPlayBtn.addEventListener('click', () => {
    jumpToSection('chapter-3');
    setPlaying(true);
  });

  // Stage 3: Dossier & Waitlist Persistence
  function renderPass() {
    if (!state.pass) {
      dossierForm.hidden = false;
      passReceipt.hidden = true;
      return;
    }
    dossierForm.hidden = true;
    passReceipt.hidden = false;
    passCode.textContent = state.pass.code;
    passEdition.textContent = state.pass.edition;
    passMeta.textContent = `Issued to ${state.pass.name} (${state.pass.role}) · ${state.pass.email} · Calibrated at ${state.pass.gain}× (${state.pass.theme} paper).`;
  }

  dossierForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const edition = document.getElementById('editionSelect').value;
    const name = document.getElementById('readerName').value.trim();
    const email = document.getElementById('readerEmail').value.trim();
    const role = document.getElementById('readerRole').value;

    if (name.length < 2) {
      formError.textContent = 'Please enter your full name (at least 2 characters).';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formError.textContent = 'Please enter a valid work email address.';
      return;
    }

    formError.textContent = '';
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    state.pass = {
      code: `STR-2026-${rand}`,
      edition,
      name,
      email,
      role,
      gain: Number(state.gain).toFixed(1),
      theme: state.theme,
      watched: state.watchedReels.length,
      issuedAt: new Date().toISOString().slice(0, 10),
    };
    saveState();
    renderPass();
    playTone(587.33, 0.14, 'triangle', 0.05);
    showToast(`Access pass ${state.pass.code} saved`);
  });

  downloadSpecBtn.addEventListener('click', () => {
    if (!state.pass) return;
    const content = [
      'STREAMLINE DEPTH — 2026 MOTION SPECIFICATION PASS',
      '=================================================',
      `Access Code   : ${state.pass.code}`,
      `Edition       : ${state.pass.edition}`,
      `Holder        : ${state.pass.name} (${state.pass.role})`,
      `Email         : ${state.pass.email}`,
      `Paper Theme   : ${state.pass.theme}`,
      `Parallax Gain : ${state.pass.gain}x`,
      `Reels Watched : ${state.watchedReels.length} / ${REELS.length}`,
      `Issued Date   : ${state.pass.issuedAt}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.pass.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    playTone(660, 0.08, 'sine', 0.04);
    showToast('Motion Dossier downloaded');
  });

  printPassBtn.addEventListener('click', () => {
    window.print();
  });

  editPassBtn.addEventListener('click', () => {
    if (state.pass) {
      document.getElementById('readerName').value = state.pass.name;
      document.getElementById('readerEmail').value = state.pass.email;
      document.getElementById('editionSelect').value = state.pass.edition;
      document.getElementById('readerRole').value = state.pass.role;
    }
    dossierForm.hidden = false;
    passReceipt.hidden = true;
  });

  // Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key >= '1' && e.key <= '4') {
      jumpToSection(`chapter-${e.key}`);
    } else if (e.key === ' ' && !e.repeat) {
      e.preventDefault();
      setPlaying(!reelPlaying);
    } else if (e.key.toLowerCase() === 't') {
      themeToggle.click();
    } else if (e.key.toLowerCase() === 'm') {
      soundToggle.click();
    }
  });

  // Initialize
  applyTheme();
  applySoundUI();
  applyGainUI();
  updateWatchedUI();
  selectReel(state.activeReel || 0, false);
  renderPass();
  requestAnimationFrame(tickShowreel);
})();

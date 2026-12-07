(function () {
  'use strict';

  const STORAGE_KEY = 'devconnect_command_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makePresets() {
    const now = Date.now();
    const nextYear = new Date().getFullYear() + 1;
    return [
      {
        id: 'preset-launch',
        title: 'DevConnect 2026 Global Launch',
        category: 'PRODUCT LAUNCH · +30D',
        targetISO: new Date(now + 30 * 86400 * 1000).toISOString(),
        venue: 'Bengaluru + Global Stream',
        custom: false,
      },
      {
        id: 'preset-hack',
        title: '48-Hour Systems Hackathon Freeze',
        category: 'HACKATHON SPRINT · +48H',
        targetISO: new Date(now + 48 * 3600 * 1000).toISOString(),
        venue: 'Discord Stage · Track A',
        custom: false,
      },
      {
        id: 'preset-ny',
        title: `New Year ${nextYear} Countdown`,
        category: 'GLOBAL MILESTONE',
        targetISO: new Date(`${nextYear}-01-01T00:00:00Z`).toISOString(),
        venue: 'Worldwide Synchronized',
        custom: false,
      },
    ];
  }

  const defaults = {
    activeId: 'preset-launch',
    tz: 'Asia/Kolkata',
    tickEnabled: false,
    focusMode: false,
    customEvents: [],
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  }

  const state = loadState();
  const presets = makePresets();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }

  function allEvents() {
    return [...presets, ...state.customEvents];
  }

  function getActiveEvent() {
    const list = allEvents();
    return list.find((e) => e.id === state.activeId) || list[0];
  }

  // Synthesized Web Audio Ticks & Chimes
  let audioCtx = null;
  function playTick(freq = 780, dur = 0.025, vol = 0.025) {
    if (!state.tickEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {
      // ignore
    }
  }

  // DOM Elements
  const eventTabs = document.getElementById('eventTabs');
  const tzSelect = document.getElementById('tzSelect');
  const activeCategory = document.getElementById('activeCategory');
  const activeTitle = document.getElementById('activeTitle');
  const activeTargetMeta = document.getElementById('activeTargetMeta');
  const activeVenue = document.getElementById('activeVenue');
  const tzClockNow = document.getElementById('tzClockNow');
  const totalHoursLeft = document.getElementById('totalHoursLeft');

  const vals = {
    days: document.getElementById('valDays'),
    hours: document.getElementById('valHours'),
    minutes: document.getElementById('valMinutes'),
    seconds: document.getElementById('valSeconds'),
  };
  const cards = {
    days: document.getElementById('cardDays'),
    hours: document.getElementById('cardHours'),
    minutes: document.getElementById('cardMinutes'),
    seconds: document.getElementById('cardSeconds'),
  };

  const builderBtn = document.getElementById('builderBtn');
  const icsExportBtn = document.getElementById('icsExportBtn');
  const focusBtn = document.getElementById('focusBtn');
  const tickSoundBtn = document.getElementById('tickSoundBtn');
  const builderDrawer = document.getElementById('builderDrawer');
  const closeBuilderBtn = document.getElementById('closeBuilderBtn');
  const eventForm = document.getElementById('eventForm');
  const formErr = document.getElementById('formErr');
  const customList = document.getElementById('customList');
  const toast = document.getElementById('toast');

  let prevDigits = { days: '', hours: '', minutes: '', seconds: '' };
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  function formatInTz(iso, tz) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        dateStyle: 'medium',
        timeStyle: 'medium',
      }).format(new Date(iso));
    } catch {
      return new Date(iso).toUTCString();
    }
  }

  function renderTabs() {
    eventTabs.innerHTML = '';
    allEvents().forEach((ev) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `radar-tab${ev.id === state.activeId ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(ev.id === state.activeId));
      btn.textContent = ev.title;
      btn.addEventListener('click', () => {
        state.activeId = ev.id;
        saveState();
        renderTabs();
        renderActiveMeta();
        updateClock(true);
      });
      eventTabs.appendChild(btn);
    });
  }

  function renderActiveMeta() {
    const ev = getActiveEvent();
    activeCategory.textContent = ev.category;
    activeTitle.textContent = ev.title;
    activeVenue.textContent = ev.venue || 'Global Live Stream';
    activeTargetMeta.textContent = `Target (${state.tz}): ${formatInTz(ev.targetISO, state.tz)}`;
  }

  function setFlipDigit(key, nextText, skipAnim) {
    if (prevDigits[key] === nextText) return;
    prevDigits[key] = nextText;
    vals[key].textContent = nextText;
    if (!skipAnim && !REDUCED_MOTION) {
      cards[key].classList.remove('is-flipping');
      void cards[key].offsetWidth;
      cards[key].classList.add('is-flipping');
    }
  }

  function updateClock(skipAnim = false) {
    const ev = getActiveEvent();
    const now = Date.now();
    const diff = Math.max(0, new Date(ev.targetISO).getTime() - now);

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    setFlipDigit('days', String(days).padStart(2, '0'), skipAnim);
    setFlipDigit('hours', String(hours).padStart(2, '0'), skipAnim);
    setFlipDigit('minutes', String(minutes).padStart(2, '0'), skipAnim);
    setFlipDigit('seconds', String(seconds).padStart(2, '0'), skipAnim);

    totalHoursLeft.textContent = `${Math.floor(diff / 3600000).toLocaleString()} hrs`;
    try {
      tzClockNow.textContent = new Intl.DateTimeFormat('en-GB', {
        timeZone: state.tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(now));
    } catch {
      tzClockNow.textContent = new Date(now).toTimeString().slice(0, 8);
    }

    if (!skipAnim && diff > 0) playTick(seconds === 0 ? 1046 : 760, 0.025);
  }

  function renderCustomList() {
    customList.innerHTML = '';
    if (state.customEvents.length === 0) {
      customList.innerHTML = '<div class="custom-row"><span>No custom milestones saved yet.</span></div>';
      return;
    }
    state.customEvents.forEach((ev) => {
      const row = document.createElement('div');
      row.className = 'custom-row';
      const label = document.createElement('span');
      label.textContent = `${ev.title} (${ev.targetISO.slice(0, 10)})`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'del-btn';
      del.textContent = 'Remove';
      del.addEventListener('click', () => {
        state.customEvents = state.customEvents.filter((c) => c.id !== ev.id);
        if (state.activeId === ev.id) state.activeId = presets[0].id;
        saveState();
        renderTabs();
        renderActiveMeta();
        renderCustomList();
        updateClock(true);
        showToast('Custom milestone removed');
      });
      row.append(label, del);
      customList.appendChild(row);
    });
  }

  // ICS Calendar Generator
  function downloadICS() {
    const ev = getActiveEvent();
    const start = new Date(ev.targetISO);
    const end = new Date(start.getTime() + 3600 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DevConnect Command//Countdown//EN',
      'BEGIN:VEVENT',
      `UID:${ev.id}@devconnect.local`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${ev.title}`,
      `LOCATION:${ev.venue || 'Online'}`,
      `DESCRIPTION:${ev.category} — Exported from DevConnect Command Center`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${ev.id}.ics calendar invite`);
  }

  // Controls
  tzSelect.value = state.tz;
  tzSelect.addEventListener('change', () => {
    state.tz = tzSelect.value;
    saveState();
    renderActiveMeta();
    updateClock(true);
    showToast(`Synced to ${state.tz}`);
  });

  function syncButtons() {
    document.body.classList.toggle('focus-mode', state.focusMode);
    focusBtn.setAttribute('aria-pressed', String(state.focusMode));
    focusBtn.textContent = state.focusMode ? 'Exit Focus' : 'Focus';
    tickSoundBtn.setAttribute('aria-pressed', String(!state.tickEnabled));
    tickSoundBtn.textContent = state.tickEnabled ? 'Tick On' : 'Tick Off';
  }

  focusBtn.addEventListener('click', () => {
    state.focusMode = !state.focusMode;
    saveState();
    syncButtons();
  });

  tickSoundBtn.addEventListener('click', () => {
    state.tickEnabled = !state.tickEnabled;
    saveState();
    syncButtons();
    if (state.tickEnabled) playTick(880, 0.05, 0.04);
    showToast(state.tickEnabled ? 'Web Audio second ticks enabled' : 'Audio ticks muted');
  });

  icsExportBtn.addEventListener('click', downloadICS);

  builderBtn.addEventListener('click', () => {
    renderCustomList();
    builderDrawer.hidden = false;
    document.getElementById('evName').focus();
  });

  closeBuilderBtn.addEventListener('click', () => (builderDrawer.hidden = true));
  builderDrawer.addEventListener('click', (e) => {
    if (e.target === builderDrawer) builderDrawer.hidden = true;
  });

  eventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('evName').value.trim();
    const category = document.getElementById('evCategory').value.trim() || 'CUSTOM MILESTONE';
    const dateVal = document.getElementById('evDate').value;
    const venue = document.getElementById('evVenue').value.trim() || 'Global Live Stream';

    if (title.length < 3) {
      formErr.textContent = 'Enter a milestone title (at least 3 characters).';
      return;
    }
    const parsed = new Date(dateVal);
    if (!dateVal || Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      formErr.textContent = 'Select a future target date and time.';
      return;
    }

    formErr.textContent = '';
    const item = {
      id: `custom-${Date.now().toString(36)}`,
      title,
      category: category.toUpperCase(),
      targetISO: parsed.toISOString(),
      venue,
      custom: true,
    };
    state.customEvents.push(item);
    state.activeId = item.id;
    saveState();
    eventForm.reset();
    renderTabs();
    renderActiveMeta();
    renderCustomList();
    updateClock(true);
    builderDrawer.hidden = true;
    showToast(`Added "${item.title}" to Event Radar`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !builderDrawer.hidden) {
      builderDrawer.hidden = true;
      return;
    }
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    const list = allEvents();
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (list[idx]) {
        state.activeId = list[idx].id;
        saveState();
        renderTabs();
        renderActiveMeta();
        updateClock(true);
      }
    } else if (e.key.toLowerCase() === 'f') {
      focusBtn.click();
    } else if (e.key.toLowerCase() === 'm') {
      tickSoundBtn.click();
    } else if (e.key.toLowerCase() === 'e') {
      builderBtn.click();
    }
  });

  // Ambient Canvas Particle Field
  if (!REDUCED_MOTION) {
    const canvas = document.getElementById('particleField');
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      a: 0.18 + Math.random() * 0.45,
    }));

    function drawParticles() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${p.a})`;
        ctx.fill();
      }
      requestAnimationFrame(drawParticles);
    }
    requestAnimationFrame(drawParticles);
  }

  syncButtons();
  renderTabs();
  renderActiveMeta();
  updateClock(true);
  setInterval(() => updateClock(false), 1000);
})();
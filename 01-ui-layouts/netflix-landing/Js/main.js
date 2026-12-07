(() => {
  'use strict';

  const STORAGE_KEY = 'streamvault_2026_state_v2';
  const CURRENCIES = {
    INR: { symbol: '₹', ads: 199, std: 499, ultra: 649 },
    USD: { symbol: '$', ads: 6.99, std: 15.49, ultra: 22.99 },
    EUR: { symbol: '€', ads: 5.99, std: 13.99, ultra: 19.99 },
    GBP: { symbol: '£', ads: 4.99, std: 10.99, ultra: 17.99 }
  };

  const PLANS = [
    { id: 'ads', name: 'Ad-Supported', tag: '1080p HD · 2 streams', perks: ['Full 1080p streaming', '2 simultaneous devices', '15 offline downloads'] },
    { id: 'std', name: 'Standard 1080p', tag: 'Ad-free · 5.1 audio', perks: ['Zero ad breaks', '2 simultaneous devices', '50 offline downloads'] },
    { id: 'ultra', name: 'Ultra 4K HDR', tag: 'Dolby Vision + Atmos', perks: ['4K Ultra HD + Dolby Vision', '4 simultaneous devices', 'Spatial Audio + 100 downloads'] }
  ];

  const TITLES = [
    { id: 'orbital-zero', title: 'Orbital Zero', genre: 'Sci-Fi', year: 2026, rating: 'U/A 16+', duration: '2h 14m', palette: ['#1e3a8a', '#0f172a'], desc: 'A deep-space relay crew intercepts a signal broadcast from Earth twelve years in the future.' },
    { id: 'monsoon-protocol', title: 'Monsoon Protocol', genre: 'Thriller', year: 2026, rating: 'U/A 16+', duration: '8 Episodes', palette: ['#7f1d1d', '#18181b'], desc: 'A forensic cryptographer in Mumbai races a 48-hour power blackout to uncover a central bank heist.' },
    { id: 'abyssal-light', title: 'Abyssal Light', genre: 'Documentary', year: 2026, rating: 'U', duration: '1h 48m', palette: ['#065f46', '#0c1424'], desc: 'Filmed in 8K low-light across the Mariana Trench, revealing bioluminescent ecosystems never recorded before.' },
    { id: 'glass-meridian', title: 'Glass Meridian', genre: 'Sci-Fi', year: 2026, rating: 'U/A 13+', duration: '10 Episodes', palette: ['#312e81', '#09090b'], desc: 'Architects of an orbital elevator discover a quiet sabotage ring embedded inside their own AI telemetry.' },
    { id: 'silent-ledger', title: 'The Silent Ledger', genre: 'Thriller', year: 2025, rating: 'A', duration: '2h 06m', palette: ['#78350f', '#111827'], desc: 'An investigative journalist inherits an encrypted ledger connecting three sovereign shipping cartels.' },
    { id: 'silicon-monsoon', title: 'Silicon & Craft', genre: 'Documentary', year: 2026, rating: 'U', duration: '4 Episodes', palette: ['#1e293b', '#020617'], desc: 'Inside the cleanrooms and independent studios building next-generation spatial audio and cinema optics.' }
  ];

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        currency: CURRENCIES[p.currency] ? p.currency : 'INR',
        selectedPlan: p.selectedPlan || 'ultra',
        genre: 'all',
        myList: Array.isArray(p.myList) ? p.myList : ['orbital-zero'],
        member: p.member || null,
        sfxEnabled: p.sfxEnabled !== false
      };
    } catch {
      return { currency: 'INR', selectedPlan: 'ultra', genre: 'all', myList: ['orbital-zero'], member: null, sfxEnabled: true };
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ }
  }

  const fmtPlanPrice = (planId) => {
    const c = CURRENCIES[state.currency];
    return `${c.symbol}${c[planId]}`;
  };

  let audioCtx = null;
  function playUiTone(freq = 520, dur = 0.05) {
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  // Stage 1: Plans & Multi-Currency Matrix
  function renderPlans() {
    document.getElementById('mRateAds').textContent = fmtPlanPrice('ads');
    document.getElementById('mRateStd').textContent = fmtPlanPrice('std');
    document.getElementById('mRateUltra').textContent = fmtPlanPrice('ultra');
    document.getElementById('onbCurrLabel').textContent = state.currency;

    const grid = document.getElementById('plansGrid');
    grid.innerHTML = PLANS.map((p) => {
      const active = state.selectedPlan === p.id;
      return `
        <article class="plan-card${active ? ' selected' : ''}">
          <h3>${p.name}</h3>
          <p class="plan-sub">${p.tag}</p>
          <div class="plan-price mono-num">${fmtPlanPrice(p.id)} <span>/ month</span></div>
          <ul>${p.perks.map((x) => `<li>${x}</li>`).join('')}</ul>
          <button type="button" class="btn ${active ? 'btn-primary' : 'btn-ghost'} full" data-pick-plan="${p.id}">
            ${active ? 'Selected · Continue to Onboarding' : `Select ${p.name}`}
          </button>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-pick-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedPlan = btn.getAttribute('data-pick-plan');
        saveState();
        playUiTone(620, 0.05);
        renderPlans();
        renderOnboardingPlanChoices();
        renderMemberBar();
        document.getElementById('onboarding').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  document.querySelectorAll('[data-curr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-curr]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.currency = btn.dataset.curr;
      saveState();
      playUiTone(560, 0.04);
      renderPlans();
      renderOnboardingPlanChoices();
      renderMemberBar();
    });
  });

  // Stage 2: Interactive Catalog & My List
  function renderCatalog() {
    document.getElementById('myListCount').textContent = String(state.myList.length);
    const grid = document.getElementById('catalogGrid');
    const items = state.genre === 'all'
      ? TITLES
      : state.genre === 'mylist'
        ? TITLES.filter((t) => state.myList.includes(t.id))
        : TITLES.filter((t) => t.genre === state.genre);

    if (!items.length) {
      grid.innerHTML = `<div class="empty-cat">Your Watchlist is empty. Browse All titles and click "+ My List" to save them here.</div>`;
      return;
    }

    grid.innerHTML = items.map((t) => {
      const saved = state.myList.includes(t.id);
      return `
        <article class="title-card">
          <div class="poster-art" style="background:linear-gradient(145deg, ${t.palette[0]}, ${t.palette[1]})">
            <span class="poster-meta mono-num">${t.genre} · ${t.year} · ${t.rating} · ${t.duration}</span>
            <h3>${t.title}</h3>
          </div>
          <div class="title-body">
            <p>${t.desc}</p>
            <div class="title-actions">
              <button type="button" class="btn btn-primary btn-sm" data-play-trailer="${t.id}">▶ Preview Trailer</button>
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-list="${t.id}">${saved ? '✓ Saved' : '+ My List'}</button>
            </div>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-play-trailer]').forEach((btn) => {
      btn.addEventListener('click', () => openTrailerModal(btn.getAttribute('data-play-trailer')));
    });
    grid.querySelectorAll('[data-toggle-list]').forEach((btn) => {
      btn.addEventListener('click', () => toggleMyList(btn.getAttribute('data-toggle-list')));
    });
  }

  function toggleMyList(titleId) {
    if (state.myList.includes(titleId)) {
      state.myList = state.myList.filter((x) => x !== titleId);
      showToast('Removed from My List.');
    } else {
      state.myList.push(titleId);
      showToast('Saved to My List.');
    }
    saveState();
    playUiTone(680, 0.05);
    renderCatalog();
    renderMemberBar();
  }

  document.querySelectorAll('[data-genre]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-genre]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.genre = btn.dataset.genre;
      playUiTone(500, 0.04);
      renderCatalog();
    });
  });

  // Canvas + Web Audio Synthetic Trailer Player
  const trailerModal = document.getElementById('trailerModal');
  const trailerCanvas = document.getElementById('trailerCanvas');
  const ctx2d = trailerCanvas.getContext('2d');
  const scrubber = document.getElementById('trailerScrubber');
  const timeEl = document.getElementById('trailerTime');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const trailerListBtn = document.getElementById('trailerListBtn');

  let activeTrailer = null;
  let playing = false;
  let progress = 0;
  let rafId = null;
  let droneOsc = null;
  let droneGain = null;

  function startTrailerAudio() {
    stopTrailerAudio();
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      droneOsc = audioCtx.createOscillator();
      droneGain = audioCtx.createGain();
      droneOsc.type = 'sine';
      droneOsc.frequency.setValueAtTime(110, audioCtx.currentTime);
      droneGain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      droneOsc.connect(droneGain);
      droneGain.connect(audioCtx.destination);
      droneOsc.start();
    } catch { /* noop */ }
  }

  function stopTrailerAudio() {
    try {
      if (droneOsc) { droneOsc.stop(); droneOsc.disconnect(); droneOsc = null; }
      if (droneGain) { droneGain.disconnect(); droneGain = null; }
    } catch { /* noop */ }
  }

  function drawTrailerFrame() {
    if (!activeTrailer) return;
    const w = trailerCanvas.width;
    const h = trailerCanvas.height;
    const grad = ctx2d.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, activeTrailer.palette[0]);
    grad.addColorStop(1, '#050608');
    ctx2d.fillStyle = grad;
    ctx2d.fillRect(0, 0, w, h);

    // Subtle kinetic light bars
    const t = progress * 0.12;
    ctx2d.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx2d.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = ((i * 64 + t * 28) % (h + 40)) - 20;
      ctx2d.beginPath();
      ctx2d.moveTo(0, y);
      ctx2d.lineTo(w, y - 35);
      ctx2d.stroke();
    }

    ctx2d.fillStyle = 'rgba(255,255,255,0.75)';
    ctx2d.font = '600 13px "JetBrains Mono", monospace';
    ctx2d.fillText(`STREAMVAULT ORIGINAL · 4K HDR · ${activeTrailer.genre.toUpperCase()}`, 44, h - 108);

    ctx2d.fillStyle = '#ffffff';
    ctx2d.font = '800 44px "Outfit", sans-serif';
    ctx2d.fillText(activeTrailer.title, 44, h - 56);

    const secs = Math.round((progress / 100) * 30);
    timeEl.textContent = `00:${String(secs).padStart(2, '0')} / 00:30`;
    scrubber.value = String(Math.round(progress));

    if (playing) {
      progress += 0.18;
      if (progress >= 100) progress = 0;
      rafId = requestAnimationFrame(drawTrailerFrame);
    }
  }

  function openTrailerModal(titleId) {
    activeTrailer = TITLES.find((t) => t.id === titleId) || TITLES[0];
    document.getElementById('trailerTitle').textContent = activeTrailer.title;
    document.getElementById('trailerMeta').textContent = `${activeTrailer.genre} · ${activeTrailer.year} · ${activeTrailer.duration}`;
    trailerListBtn.textContent = state.myList.includes(activeTrailer.id) ? '✓ In My List' : '+ My List';
    progress = 0;
    playing = true;
    playPauseBtn.textContent = 'Pause';
    trailerModal.hidden = false;
    startTrailerAudio();
    cancelAnimationFrame(rafId);
    drawTrailerFrame();
  }

  function closeTrailerModal() {
    playing = false;
    cancelAnimationFrame(rafId);
    stopTrailerAudio();
    trailerModal.hidden = true;
  }

  document.getElementById('closeTrailerBtn').addEventListener('click', closeTrailerModal);
  playPauseBtn.addEventListener('click', () => {
    playing = !playing;
    playPauseBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) { startTrailerAudio(); drawTrailerFrame(); } else { stopTrailerAudio(); }
  });
  scrubber.addEventListener('input', () => {
    progress = Number(scrubber.value);
    if (!playing) drawTrailerFrame();
  });
  trailerListBtn.addEventListener('click', () => {
    if (!activeTrailer) return;
    toggleMyList(activeTrailer.id);
    trailerListBtn.textContent = state.myList.includes(activeTrailer.id) ? '✓ In My List' : '+ My List';
  });

  // Stage 3: 3-Step Member Onboarding
  let selectedAvatar = '#e50914';
  function setOnbStep(step) {
    document.querySelectorAll('[data-onb-ind]').forEach((el) => el.classList.toggle('active', Number(el.getAttribute('data-onb-ind')) === step));
    document.querySelectorAll('[data-onb-panel]').forEach((p) => p.classList.toggle('active', Number(p.getAttribute('data-onb-panel')) === step));
  }

  function renderOnboardingPlanChoices() {
    const wrap = document.getElementById('onbPlanChoices');
    wrap.innerHTML = PLANS.map((p) => `
      <label class="onb-plan-opt${state.selectedPlan === p.id ? ' active' : ''}">
        <div><input type="radio" name="onbPlan" value="${p.id}" ${state.selectedPlan === p.id ? 'checked' : ''}> <strong>${p.name}</strong></div>
        <span class="mono-num">${fmtPlanPrice(p.id)}/mo</span>
      </label>`).join('');
    wrap.querySelectorAll('input[name="onbPlan"]').forEach((inp) => {
      inp.addEventListener('change', () => {
        state.selectedPlan = inp.value;
        saveState();
        renderPlans();
        renderOnboardingPlanChoices();
      });
    });
  }

  document.getElementById('heroEmailForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('heroEmailInput').value.trim();
    if (val) document.getElementById('onbEmail').value = val;
    playUiTone(620, 0.05);
    document.getElementById('onboarding').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('onbEmail').focus();
  });

  document.getElementById('openOnboardingBtn').addEventListener('click', () => {
    document.getElementById('onboarding').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('onbNext1').addEventListener('click', () => {
    const email = document.getElementById('onbEmail').value.trim();
    const pw = document.getElementById('onbPassword').value;
    const err = document.getElementById('onbErr1');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || pw.length < 6) {
      err.textContent = 'Enter a valid email and a password of at least 6 characters.';
      return;
    }
    err.textContent = '';
    playUiTone(600, 0.05);
    setOnbStep(2);
  });

  document.getElementById('onbNext2').addEventListener('click', () => {
    playUiTone(640, 0.05);
    setOnbStep(3);
  });

  document.querySelectorAll('[data-onb-back]').forEach((btn) => {
    btn.addEventListener('click', () => setOnbStep(Number(btn.getAttribute('data-onb-back'))));
  });

  document.querySelectorAll('.avatar-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.avatar-choice').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedAvatar = btn.dataset.avatar;
      playUiTone(540, 0.04);
    });
  });

  document.getElementById('onboardingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('onbProfileName').value.trim();
    const err = document.getElementById('onbErr3');
    if (!name) {
      err.textContent = 'Enter a profile name to unlock Browse Preview.';
      return;
    }
    err.textContent = '';
    state.member = {
      name,
      email: document.getElementById('onbEmail').value.trim(),
      avatar: selectedAvatar
    };
    saveState();
    playUiTone(780, 0.08);
    renderMemberBar();
    showToast(`Browse Preview unlocked for ${name}!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function renderMemberBar() {
    const bar = document.getElementById('memberBar');
    if (!state.member) {
      bar.hidden = true;
      return;
    }
    const planObj = PLANS.find((p) => p.id === state.selectedPlan) || PLANS[2];
    document.getElementById('memberAvatarDot').style.background = state.member.avatar;
    document.getElementById('memberGreeting').textContent = `Welcome, ${state.member.name} · Browse Preview`;
    document.getElementById('memberPlanSummary').textContent = `${planObj.name} (${fmtPlanPrice(planObj.id)}/mo) · My List (${state.myList.length})`;
    bar.hidden = false;
  }

  document.getElementById('jumpMyListBtn').addEventListener('click', () => {
    state.genre = 'mylist';
    document.querySelectorAll('[data-genre]').forEach((b) => b.classList.toggle('active', b.dataset.genre === 'mylist'));
    renderCatalog();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('signOutMemberBtn').addEventListener('click', () => {
    state.member = null;
    saveState();
    renderMemberBar();
    setOnbStep(1);
    showToast('Signed out of Browse Preview.');
  });

  // Sound toggle + Esc key
  const sfxBtn = document.getElementById('sfxToggleBtn');
  function syncSfx() {
    sfxBtn.textContent = state.sfxEnabled ? 'Audio Cues: On' : 'Audio Cues: Off';
    sfxBtn.setAttribute('aria-pressed', String(state.sfxEnabled));
  }
  sfxBtn.addEventListener('click', () => {
    state.sfxEnabled = !state.sfxEnabled;
    if (!state.sfxEnabled) stopTrailerAudio();
    saveState();
    syncSfx();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !trailerModal.hidden) closeTrailerModal();
  });

  syncSfx();
  renderPlans();
  renderOnboardingPlanChoices();
  renderCatalog();
  renderMemberBar();
})();

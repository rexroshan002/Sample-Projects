(() => {
  'use strict';

  const STORAGE_KEY = 'mytunes_spatial_v3';
  const TIERS = {
    desktop: {
      title: 'Desktop Studio Tier',
      img: 'img/mockup1.png',
      desc: 'Bit-perfect 192 kHz / 24-bit DAC passthrough with native macOS, Windows, and Linux mixer routing.',
      specs: ['24-bit / 192 kHz', 'WASAPI & CoreAudio', 'Zero Resampling']
    },
    mobile: {
      title: 'Mobile Hi-Res Tier',
      img: 'img/mockup2.png',
      desc: 'Adaptive offline lossless caching with head-tracked spatial binaural rendering on iOS and Android.',
      specs: ['Offline ALAC/FLAC', 'Head Tracking', 'CarPlay + Android Auto']
    },
    home: {
      title: 'Spatial Home Tier',
      img: 'img/cards.png',
      desc: 'Multi-room AirPlay and Atmos receiver sync for up to 6 listeners across living spaces.',
      specs: ['Dolby Atmos 7.1.4', '6 Family Profiles', 'Room Acoustic Calibration']
    }
  };

  const DEFAULT_TRACKS = [
    { id: 't1', title: 'Solstice Overdrive', artist: 'K. Takahashi', baseFreq: 130.81, chord: [130.81, 164.81, 196.0, 246.94], bpm: 112 },
    { id: 't2', title: 'Glass Harbor', artist: 'Nora Veld', baseFreq: 146.83, chord: [146.83, 174.61, 220.0, 261.63], bpm: 96 },
    { id: 't3', title: 'Monsoon Echoes', artist: 'Arjun & Co.', baseFreq: 110.0, chord: [110.0, 130.81, 164.81, 220.0], bpm: 120 },
    { id: 't4', title: 'Midnight Horizon', artist: 'Studio 04', baseFreq: 164.81, chord: [164.81, 196.0, 246.94, 329.63], bpm: 104 }
  ];

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        tier: TIERS[p.tier] ? p.tier : 'desktop',
        eq: p.eq || 'flat',
        queue: Array.isArray(p.queue) && p.queue.length ? p.queue : DEFAULT_TRACKS.map((t) => ({ ...t })),
        activeIdx: Number.isInteger(p.activeIdx) ? p.activeIdx : 0,
        wallet: Number(p.wallet) || 0,
        issuedCodes: Array.isArray(p.issuedCodes) ? p.issuedCodes : [],
        giftAmt: Number(p.giftAmt) || 50,
        familySeats: Number(p.familySeats) || 4,
        muted: Boolean(p.muted)
      };
    } catch {
      return { tier: 'desktop', eq: 'flat', queue: DEFAULT_TRACKS.map((t) => ({ ...t })), activeIdx: 0, wallet: 0, issuedCodes: [], giftAmt: 50, familySeats: 4, muted: false };
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ }
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // Stage 1: Device Tier Comparison
  function renderTier() {
    const t = TIERS[state.tier];
    document.getElementById('tierImg').src = t.img;
    document.getElementById('tierTitle').textContent = t.title;
    document.getElementById('tierDesc').textContent = t.desc;
    document.getElementById('tierSpecs').innerHTML = t.specs.map((s) => `<span>${s}</span>`).join('<span>·</span>');
    document.querySelectorAll('.tier-tab').forEach((b) => {
      const act = b.dataset.tier === state.tier;
      b.classList.toggle('active', act);
      b.setAttribute('aria-selected', String(act));
    });
  }

  document.querySelectorAll('.tier-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tier = btn.dataset.tier;
      saveState();
      renderTier();
    });
  });

  // Stage 2: Live Web Audio Deck, EQ Presets & Queue Manager
  const canvas = document.getElementById('visCanvas');
  const ctx2d = canvas.getContext('2d');
  const seekBar = document.getElementById('seekBar');
  const playToggleBtn = document.getElementById('playToggleBtn');
  const sfxMuteBtn = document.getElementById('sfxMuteBtn');

  let audioCtx = null;
  let masterGain = null;
  let filterNode = null;
  let analyser = null;
  let oscs = [];
  let isPlaying = false;
  let elapsed = 0;
  let tickTimer = null;
  let rafId = null;

  function applyEq() {
    if (!filterNode) return;
    if (state.eq === 'vinyl') {
      filterNode.type = 'lowpass';
      filterNode.frequency.value = 1800;
    } else if (state.eq === 'spatial') {
      filterNode.type = 'peaking';
      filterNode.frequency.value = 1200;
      filterNode.gain.value = 7;
    } else {
      filterNode.type = 'allpass';
    }
  }

  function startTrackAudio() {
    stopTrackAudio(false);
    const track = state.queue[state.activeIdx] || state.queue[0];
    if (!track) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    filterNode = audioCtx.createBiquadFilter();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    masterGain = audioCtx.createGain();
    masterGain.gain.value = state.muted ? 0 : 0.14;

    filterNode.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    applyEq();

    oscs = track.chord.map((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      g.gain.value = 0.22;
      osc.connect(g);
      g.connect(filterNode);
      osc.start();
      return osc;
    });

    isPlaying = true;
    playToggleBtn.textContent = '■ Pause Spatial Deck';
    clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      elapsed += 1;
      if (elapsed >= 45) {
        elapsed = 0;
        state.activeIdx = (state.activeIdx + 1) % state.queue.length;
        saveState();
        renderQueue();
        startTrackAudio();
        return;
      }
      syncClock();
    }, 1000);
    drawVisualizer();
  }

  function stopTrackAudio(resetText = true) {
    oscs.forEach((o) => { try { o.stop(); o.disconnect(); } catch { /* noop */ } });
    oscs = [];
    isPlaying = false;
    clearInterval(tickTimer);
    cancelAnimationFrame(rafId);
    if (resetText) playToggleBtn.textContent = '▶ Play Spatial Deck';
    drawIdleVis();
  }

  function syncClock() {
    seekBar.value = String(elapsed);
    document.getElementById('trackClock').textContent = `00:${String(elapsed).padStart(2, '0')} / 00:45`;
  }

  function drawIdleVis() {
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.fillStyle = '#07090d';
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.fillStyle = 'rgba(239,68,68,0.35)';
    for (let i = 0; i < 36; i++) {
      const bh = 14 + Math.sin(i * 0.6) * 8;
      ctx2d.fillRect(18 + i * ((w - 36) / 36), h - 22 - bh, 10, bh);
    }
  }

  function drawVisualizer() {
    if (!isPlaying || !analyser) return;
    const w = canvas.width;
    const h = canvas.height;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    ctx2d.fillStyle = '#07090d';
    ctx2d.fillRect(0, 0, w, h);
    const step = (w - 32) / data.length;
    for (let i = 0; i < data.length; i++) {
      const bh = Math.max(6, (data[i] / 255) * (h - 32));
      ctx2d.fillStyle = state.eq === 'spatial' ? '#38bdf8' : '#ef4444';
      ctx2d.fillRect(16 + i * step, h - 16 - bh, step - 3, bh);
    }
    rafId = requestAnimationFrame(drawVisualizer);
  }

  function renderQueue() {
    if (state.activeIdx >= state.queue.length) state.activeIdx = 0;
    const current = state.queue[state.activeIdx];
    document.getElementById('trackTitle').textContent = current ? `${current.title} — ${current.artist}` : 'Queue Empty';
    document.getElementById('trackMeta').textContent = `24-bit / 96 kHz · EQ: ${state.eq.toUpperCase()} · ${current ? current.bpm + ' BPM' : ''}`;
    document.getElementById('queueCount').textContent = String(state.queue.length);

    const list = document.getElementById('queueList');
    list.innerHTML = state.queue.map((t, idx) => `
      <div class="q-item${idx === state.activeIdx ? ' active' : ''}">
        <button type="button" class="q-title" data-play-idx="${idx}">
          ${t.title}
          <span class="q-sub mono-num">${t.artist} · ${t.bpm} BPM</span>
        </button>
        <div class="q-btns">
          <button type="button" class="btn-mini" data-move-up="${idx}" aria-label="Move up">↑</button>
          <button type="button" class="btn-mini" data-remove-track="${idx}" aria-label="Remove">×</button>
        </div>
      </div>`).join('');

    list.querySelectorAll('[data-play-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeIdx = Number(b.getAttribute('data-play-idx'));
        elapsed = 0;
        saveState();
        renderQueue();
        syncClock();
        startTrackAudio();
      });
    });

    list.querySelectorAll('[data-move-up]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.getAttribute('data-move-up'));
        if (i <= 0) return;
        const tmp = state.queue[i - 1];
        state.queue[i - 1] = state.queue[i];
        state.queue[i] = tmp;
        saveState();
        renderQueue();
      });
    });

    list.querySelectorAll('[data-remove-track]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.queue.length <= 1) { showToast('Keep at least one track in queue.'); return; }
        state.queue.splice(Number(b.getAttribute('data-remove-track')), 1);
        saveState();
        renderQueue();
      });
    });
  }

  playToggleBtn.addEventListener('click', () => (isPlaying ? stopTrackAudio() : startTrackAudio()));
  document.getElementById('prevTrackBtn').addEventListener('click', () => {
    state.activeIdx = (state.activeIdx - 1 + state.queue.length) % state.queue.length;
    elapsed = 0; saveState(); renderQueue(); syncClock(); if (isPlaying) startTrackAudio();
  });
  document.getElementById('nextTrackBtn').addEventListener('click', () => {
    state.activeIdx = (state.activeIdx + 1) % state.queue.length;
    elapsed = 0; saveState(); renderQueue(); syncClock(); if (isPlaying) startTrackAudio();
  });
  seekBar.addEventListener('input', () => { elapsed = Number(seekBar.value); syncClock(); });
  document.getElementById('resetQueueBtn').addEventListener('click', () => {
    state.queue = DEFAULT_TRACKS.map((t) => ({ ...t }));
    state.activeIdx = 0;
    saveState();
    renderQueue();
    showToast('Playlist queue restored.');
  });

  document.querySelectorAll('[data-eq]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-eq]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.eq = b.dataset.eq;
      saveState();
      applyEq();
      renderQueue();
    });
  });

  function syncMuteUI() {
    sfxMuteBtn.textContent = state.muted ? 'Audio: Muted' : 'Audio: Unmuted';
    sfxMuteBtn.setAttribute('aria-pressed', String(!state.muted));
    if (masterGain) masterGain.gain.value = state.muted ? 0 : 0.14;
  }
  sfxMuteBtn.addEventListener('click', () => { state.muted = !state.muted; saveState(); syncMuteUI(); });

  // Stage 3: Gift Card & Family Plan Builder + Redemption Simulator
  const familySize = document.getElementById('familySize');
  const giftRecipient = document.getElementById('giftRecipient');
  const giftSender = document.getElementById('giftSender');
  const giftNote = document.getElementById('giftNote');

  function syncGiftUI() {
    familySize.value = String(state.familySeats);
    const individual = state.familySeats * 11;
    const planCost = state.familySeats === 1 ? 11 : 18;
    const savings = Math.max(0, individual - planCost);
    document.getElementById('familySizeVal').textContent = `${state.familySeats} ${state.familySeats === 1 ? 'seat' : 'seats'}`;
    document.getElementById('familySavingsNote').textContent =
      `Spatial Plan: $${planCost}/mo vs $${individual}/mo individual (Save $${savings}/mo)`;

    document.getElementById('gcAmtPreview').textContent = `$${state.giftAmt}`;
    document.getElementById('gcToPreview').textContent = giftRecipient.value.trim() || 'Friend';
    document.getElementById('gcFromPreview').textContent = `From: ${giftSender.value.trim() || 'You'}`;
    document.getElementById('gcMsgPreview').textContent = giftNote.value.trim() || 'Lossless spatial audio pass.';

    document.getElementById('walletBalance').textContent = `$${state.wallet}`;
    document.getElementById('walletNavBalance').textContent = `$${state.wallet}`;
    document.getElementById('issuedCount').textContent = String(state.issuedCodes.length);

    document.querySelectorAll('.denom-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.amt) === state.giftAmt));
  }

  familySize.addEventListener('input', () => { state.familySeats = Number(familySize.value); saveState(); syncGiftUI(); });
  [giftRecipient, giftSender, giftNote].forEach((el) => el.addEventListener('input', syncGiftUI));
  document.querySelectorAll('.denom-btn').forEach((b) => {
    b.addEventListener('click', () => { state.giftAmt = Number(b.dataset.amt); saveState(); syncGiftUI(); });
  });

  document.getElementById('issueCardBtn').addEventListener('click', () => {
    const code = 'MYT-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    state.issuedCodes.push({ code, amount: state.giftAmt, redeemed: false });
    saveState();
    document.getElementById('gcCodePreview').textContent = code;
    document.getElementById('redeemInput').value = code;
    syncGiftUI();
    showToast(`Issued $${state.giftAmt} pass: ${code}`);
  });

  document.getElementById('redeemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('redeemInput').value.trim().toUpperCase();
    const fb = document.getElementById('redeemFeedback');
    const found = state.issuedCodes.find((c) => c.code === code);
    if (!found) {
      fb.textContent = 'Code not found. Generate a Gift Card Code on the left first.';
      fb.className = 'form-feedback err';
      return;
    }
    if (found.redeemed) {
      fb.textContent = `Code ${code} has already been redeemed.`;
      fb.className = 'form-feedback err';
      return;
    }
    found.redeemed = true;
    state.wallet += found.amount;
    saveState();
    fb.textContent = `Redeemed $${found.amount} into your myTunes Spatial wallet!`;
    fb.className = 'form-feedback ok';
    syncGiftUI();
    showToast(`+$${found.amount} added to Spatial Wallet.`);
  });

  syncMuteUI();
  renderTier();
  renderQueue();
  syncClock();
  drawIdleVis();
  syncGiftUI();
})();
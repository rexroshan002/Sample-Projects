(() => {
  'use strict';

  const STORAGE_KEY = 'phono_studio_one_v3';
  const FINISHES = {
    obsidian: {
      name: 'Obsidian Black',
      filter: 'contrast(1.08) saturate(0.85) brightness(0.92)',
      cupBg: 'linear-gradient(145deg, #2b2e36, #141519)',
      textColor: 'rgba(255,255,255,0.88)'
    },
    titanium: {
      name: 'Brushed Titanium',
      filter: 'contrast(1.04) saturate(0.25) brightness(1.06)',
      cupBg: 'linear-gradient(145deg, #9ca3af, #525866)',
      textColor: '#111827'
    },
    sand: {
      name: 'Warm Sand',
      filter: 'sepia(0.24) saturate(1.1) brightness(1.02)',
      cupBg: 'linear-gradient(145deg, #d6c7ae, #8c7b65)',
      textColor: '#1c1917'
    }
  };

  const ANGLES = [
    { src: 'img/laura-chouette-cbrnASza8ZQ-unsplash.jpg', label: '0° · Front Studio Profile' },
    { src: 'img/sheldon-rQVtkgvo43Q-unsplash.jpg', label: '90° · Memory Foam Earcup' },
    { src: 'img/brett-jordan-yBBrTuOwhNA-unsplash.jpg', label: '180° · Planar Acoustic Chamber' },
    { src: 'img/andrey-matveev-UgM8JMcU9K8-unsplash.jpg', label: '270° · Studio Desk Flat-Lay' }
  ];

  function loadState() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        finish: FINISHES[p.finish] ? p.finish : 'obsidian',
        angleIdx: Number.isInteger(p.angleIdx) ? p.angleIdx : 0,
        eq: p.eq || { low: 0, mid: 0, high: 0 },
        anc: p.anc || 'isolation',
        engraving: typeof p.engraving === 'string' ? p.engraving : 'STUDIO 01',
        qty: Number(p.qty) || 1,
        cable: Number(p.cable) || 0,
        muted: Boolean(p.muted)
      };
    } catch {
      return { finish: 'obsidian', angleIdx: 0, eq: { low: 0, mid: 0, high: 0 }, anc: 'isolation', engraving: 'STUDIO 01', qty: 1, cable: 0, muted: false };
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  // Stage 1: Finish & 360 Angle Studio
  const studioImg = document.getElementById('studioHeroImg');
  const angleCaption = document.getElementById('angleCaption');
  const activeFinishName = document.getElementById('activeFinishName');
  const earcupShell = document.getElementById('earcupShell');
  const earcupTextPreview = document.getElementById('earcupTextPreview');
  const earcupMeta = document.getElementById('earcupMeta');

  function renderStudioVisuals() {
    const fin = FINISHES[state.finish];
    const ang = ANGLES[state.angleIdx] || ANGLES[0];
    studioImg.src = ang.src;
    studioImg.style.filter = fin.filter;
    angleCaption.textContent = `${ang.label} · ${fin.name}`;
    activeFinishName.textContent = fin.name;

    document.querySelectorAll('[data-finish]').forEach((b) => {
      const act = b.dataset.finish === state.finish;
      b.classList.toggle('active', act);
      b.setAttribute('aria-checked', String(act));
    });
    document.querySelectorAll('[data-angle]').forEach((b) => {
      const act = Number(b.dataset.angle) === state.angleIdx;
      b.classList.toggle('active', act);
      b.setAttribute('aria-selected', String(act));
    });

    // Sync Stage 3 earcup shell preview
    earcupShell.style.background = fin.cupBg;
    earcupTextPreview.style.color = fin.textColor;
    earcupTextPreview.textContent = (state.engraving || 'PHONO').toUpperCase();
    earcupMeta.textContent = `${fin.name.toUpperCase()} · 50MM PLANAR`;
  }

  document.querySelectorAll('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.finish = btn.dataset.finish;
      saveState();
      renderStudioVisuals();
      showToast(`Finish switched to ${FINISHES[state.finish].name}`);
    });
  });
  document.querySelectorAll('[data-angle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.angleIdx = Number(btn.dataset.angle);
      saveState();
      renderStudioVisuals();
    });
  });

  // Stage 2: Real-Time Web Audio 3-Band BiquadFilterNode EQ + ANC + AnalyserNode Spectrum
  let audioCtx = null;
  let masterGain = null;
  let lowFilter = null;
  let midFilter = null;
  let highFilter = null;
  let ancFilter = null;
  let analyser = null;
  let noiseGain = null;
  let oscNodes = [];
  let isPlaying = false;
  let rafId = null;

  const canvas = document.getElementById('spectrumCanvas');
  const ctx2d = canvas.getContext('2d');
  const dspPlayBtn = document.getElementById('dspPlayBtn');
  const dspReadout = document.getElementById('dspReadout');
  const ancReadout = document.getElementById('ancReadout');
  const sfxMuteBtn = document.getElementById('sfxMuteBtn');

  function applyAudioParams() {
    if (lowFilter) lowFilter.gain.value = state.eq.low;
    if (midFilter) midFilter.gain.value = state.eq.mid;
    if (highFilter) highFilter.gain.value = state.eq.high;
    if (masterGain) masterGain.gain.value = state.muted ? 0 : 0.16;

    if (ancFilter && noiseGain) {
      if (state.anc === 'isolation') {
        ancFilter.frequency.value = 16000;
        noiseGain.gain.value = 0.002;
      } else if (state.anc === 'transparency') {
        ancFilter.frequency.value = 18000;
        noiseGain.gain.value = 0.032;
      } else {
        ancFilter.frequency.value = 9500;
        noiseGain.gain.value = 0.012;
      }
    }
    const labels = { isolation: 'ANC: Deep Isolation (-46 dB)', transparency: 'ANC: Transparency Pass-Through', off: 'ANC: Passive Off' };
    ancReadout.textContent = labels[state.anc];
    sfxMuteBtn.textContent = state.muted ? 'Audio: Muted' : (isPlaying ? 'Audio: Live' : 'Audio: Ready');
    sfxMuteBtn.setAttribute('aria-pressed', String(!state.muted));
  }

  function startDsp() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      showToast('Web Audio API unavailable in this browser.');
      return;
    }
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    lowFilter = audioCtx.createBiquadFilter();
    lowFilter.type = 'lowshelf';
    lowFilter.frequency.value = 80;

    midFilter = audioCtx.createBiquadFilter();
    midFilter.type = 'peaking';
    midFilter.frequency.value = 2400;
    midFilter.Q.value = 1.2;

    highFilter = audioCtx.createBiquadFilter();
    highFilter.type = 'highshelf';
    highFilter.frequency.value = 10000;

    ancFilter = audioCtx.createBiquadFilter();
    ancFilter.type = 'lowpass';
    ancFilter.frequency.value = 16000;

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = state.muted ? 0 : 0.16;

    lowFilter.connect(midFilter);
    midFilter.connect(highFilter);
    highFilter.connect(ancFilter);
    ancFilter.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    // Warm harmonic studio chord (C2, G2, D3, E3, B3)
    const freqs = [65.41, 98.0, 146.83, 164.81, 246.94];
    oscNodes = freqs.map((f, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = idx === 0 ? 0.25 : 0.18;
      osc.connect(g);
      g.connect(lowFilter);
      osc.start();
      return osc;
    });

    // Subtle ambient room noise generator for ANC Transparency contrast
    const bufSize = audioCtx.sampleRate * 2;
    const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const out = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) out[i] = Math.random() * 2 - 1;
    const noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;
    noiseGain = audioCtx.createGain();
    noiseSrc.connect(noiseGain);
    noiseGain.connect(lowFilter);
    noiseSrc.start();
    oscNodes.push(noiseSrc);

    isPlaying = true;
    applyAudioParams();
    dspPlayBtn.textContent = '■ Stop Acoustic Signal';
    dspReadout.textContent = 'Live 3-Band BiquadFilterNode + FFT Spectrum Active';
    drawSpectrum();
  }

  function stopDsp() {
    oscNodes.forEach((n) => { try { n.stop(); n.disconnect(); } catch { /* noop */ } });
    oscNodes = [];
    isPlaying = false;
    cancelAnimationFrame(rafId);
    dspPlayBtn.textContent = '▶ Start Acoustic Test Signal';
    dspReadout.textContent = 'Idle · Click Start to synthesize reference chord & live FFT';
    drawIdleSpectrum();
    applyAudioParams();
  }

  function drawIdleSpectrum() {
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.fillStyle = '#07080c';
    ctx2d.fillRect(0, 0, w, h);
    ctx2d.strokeStyle = 'rgba(224,159,62,0.35)';
    ctx2d.lineWidth = 2;
    ctx2d.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const norm = x / w;
      const eqBoost = norm < 0.33 ? state.eq.low : norm < 0.66 ? state.eq.mid : state.eq.high;
      const y = h * 0.58 - eqBoost * 4.5 + Math.sin(x * 0.04) * 5;
      if (x === 0) ctx2d.moveTo(x, y);
      else ctx2d.lineTo(x, y);
    }
    ctx2d.stroke();
  }

  function drawSpectrum() {
    if (!isPlaying || !analyser) return;
    const w = canvas.width;
    const h = canvas.height;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);

    ctx2d.fillStyle = '#07080c';
    ctx2d.fillRect(0, 0, w, h);

    const barW = (w - 32) / data.length;
    for (let i = 0; i < data.length; i++) {
      const val = data[i] / 255;
      const barH = Math.max(4, val * (h - 36));
      ctx2d.fillStyle = state.anc === 'transparency' ? '#38bdf8' : '#e09f3e';
      ctx2d.fillRect(16 + i * barW, h - 18 - barH, barW - 3, barH);
    }
    rafId = requestAnimationFrame(drawSpectrum);
  }

  dspPlayBtn.addEventListener('click', () => (isPlaying ? stopDsp() : startDsp()));
  sfxMuteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    applyAudioParams();
  });

  const eqLow = document.getElementById('eqLow');
  const eqMid = document.getElementById('eqMid');
  const eqHigh = document.getElementById('eqHigh');

  function syncEqUI() {
    eqLow.value = String(state.eq.low);
    eqMid.value = String(state.eq.mid);
    eqHigh.value = String(state.eq.high);
    document.getElementById('eqLowVal').textContent = `${state.eq.low > 0 ? '+' : ''}${state.eq.low} dB`;
    document.getElementById('eqMidVal').textContent = `${state.eq.mid > 0 ? '+' : ''}${state.eq.mid} dB`;
    document.getElementById('eqHighVal').textContent = `${state.eq.high > 0 ? '+' : ''}${state.eq.high} dB`;
    applyAudioParams();
    if (!isPlaying) drawIdleSpectrum();
  }

  [eqLow, eqMid, eqHigh].forEach((inp) => {
    inp.addEventListener('input', () => {
      state.eq = { low: Number(eqLow.value), mid: Number(eqMid.value), high: Number(eqHigh.value) };
      saveState();
      syncEqUI();
    });
  });

  const EQ_PRESETS = {
    flat: { low: 0, mid: 0, high: 0 },
    bass: { low: 8, mid: -1, high: 2 },
    vocal: { low: -2, mid: 6, high: 5 }
  };
  document.querySelectorAll('[data-eq-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-eq-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.eq = { ...EQ_PRESETS[btn.dataset.eqPreset] };
      saveState();
      syncEqUI();
    });
  });

  document.querySelectorAll('[data-anc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-anc]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      state.anc = btn.dataset.anc;
      saveState();
      applyAudioParams();
    });
  });

  // Stage 3: Engraving & Pre-Order
  const engraveInput = document.getElementById('engraveInput');
  const preorderQty = document.getElementById('preorderQty');
  const cableOption = document.getElementById('cableOption');
  const preorderModal = document.getElementById('preorderModal');

  function syncPreorderUI() {
    engraveInput.value = state.engraving;
    preorderQty.value = String(state.qty);
    cableOption.value = String(state.cable);
    const total = state.qty * (449 + state.cable);
    document.getElementById('preorderTotal').textContent = `$${total.toLocaleString('en-US')}`;
    document.getElementById('cartQtyBadge').textContent = String(state.qty);
    renderStudioVisuals();
  }

  engraveInput.addEventListener('input', () => {
    state.engraving = engraveInput.value.slice(0, 14);
    saveState();
    renderStudioVisuals();
  });
  preorderQty.addEventListener('change', () => { state.qty = Number(preorderQty.value); saveState(); syncPreorderUI(); });
  cableOption.addEventListener('change', () => { state.cable = Number(cableOption.value); saveState(); syncPreorderUI(); });

  function openPreorderModal() {
    const fin = FINISHES[state.finish];
    const total = state.qty * (449 + state.cable);
    document.getElementById('preorderRecap').innerHTML =
      `Finish: <strong>${fin.name}</strong><br>` +
      `Laser Engraving: <strong>${(state.engraving || 'None').toUpperCase()}</strong><br>` +
      `Saved EQ Profile: <strong>${state.eq.low} / ${state.eq.mid} / ${state.eq.high} dB (${state.anc})</strong><br>` +
      `Quantity: <strong>${state.qty}</strong> · Total: <strong>$${total}</strong>`;
    document.getElementById('poFeedback').textContent = '';
    preorderModal.hidden = false;
  }

  document.getElementById('openOrderBtn').addEventListener('click', openPreorderModal);
  document.getElementById('launchCheckoutBtn').addEventListener('click', openPreorderModal);
  document.getElementById('closePreorderBtn').addEventListener('click', () => (preorderModal.hidden = true));
  document.getElementById('cancelPreorderBtn').addEventListener('click', () => (preorderModal.hidden = true));

  document.getElementById('preorderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('poName').value.trim();
    const email = document.getElementById('poEmail').value.trim();
    const fb = document.getElementById('poFeedback');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fb.textContent = 'Enter your name and a valid dispatch email.';
      fb.className = 'form-feedback err';
      return;
    }
    const orderId = 'PHN-' + Math.floor(10000 + Math.random() * 90000);
    fb.textContent = `Reservation ${orderId} confirmed for ${name}. Dispatch details sent to ${email}.`;
    fb.className = 'form-feedback ok';
    showToast(`Reserved Phono Studio One (${orderId})`);
  });

  // Gallery Lightbox
  const lbModal = document.getElementById('lightboxModal');
  let lbIdx = 0;
  function showLb(idx) {
    lbIdx = (idx + ANGLES.length) % ANGLES.length;
    document.getElementById('lbImg').src = ANGLES[lbIdx].src;
    document.getElementById('lbCounter').textContent = `${lbIdx + 1} / ${ANGLES.length}`;
    lbModal.hidden = false;
  }
  document.querySelectorAll('[data-lb-idx]').forEach((b) => b.addEventListener('click', () => showLb(Number(b.dataset.lbIdx))));
  document.getElementById('closeLbBtn').addEventListener('click', () => (lbModal.hidden = true));
  document.getElementById('lbPrevBtn').addEventListener('click', () => showLb(lbIdx - 1));
  document.getElementById('lbNextBtn').addEventListener('click', () => showLb(lbIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { preorderModal.hidden = true; lbModal.hidden = true; }
    if (!lbModal.hidden && e.key === 'ArrowRight') showLb(lbIdx + 1);
    if (!lbModal.hidden && e.key === 'ArrowLeft') showLb(lbIdx - 1);
  });

  syncEqUI();
  syncPreorderUI();
})();

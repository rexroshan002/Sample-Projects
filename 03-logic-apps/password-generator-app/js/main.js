(function () {
  'use strict';

  const STORAGE_KEY = 'keyforge_crypto_vault_v3';

  const WORDLIST = [
    'amber', 'anchor', 'atlas', 'aurora', 'basalt', 'beacon', 'breeze', 'canyon',
    'cedar', 'cipher', 'cobalt', 'comet', 'copper', 'coral', 'crater', 'crystal',
    'delta', 'drift', 'eclipse', 'ember', 'falcon', 'fjord', 'flint', 'forest',
    'glacier', 'granite', 'harbor', 'helium', 'horizon', 'indigo', 'ivory', 'jasper',
    'kepler', 'kinetic', 'lagoon', 'lantern', 'lumen', 'magnet', 'marble', 'meadow',
    'mercury', 'monolith', 'nebula', 'nickel', 'obsidian', 'onyx', 'orbit', 'osprey',
    'parsec', 'pebble', 'photon', 'pine', 'plasma', 'prism', 'pulsar', 'quartz',
    'quiver', 'radian', 'raven', 'redwood', 'ridge', 'ripple', 'saffron', 'saturn',
    'sequoia', 'shadow', 'sierra', 'silver', 'solstice', 'sonar', 'spark', 'spectrum',
    'spruce', 'stellar', 'summit', 'timber', 'titan', 'tundra', 'umber', 'valkyrie',
    'vector', 'velvet', 'vertex', 'voyager', 'willow', 'xenon', 'zenith', 'zephyr',
  ];

  const CHARSETS = {
    upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    lower: 'abcdefghijkmnopqrstuvwxyz',
    num: '23456789',
    sym: '!@#$%^&*-_=+?',
  };

  function secureRand(max) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }

  const defaults = { mode: 'random', muted: false, vault: [] };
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

  // Mechanical Key-Switch Web Audio Tick
  let audioCtx = null;
  function playClick(freq = 920) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.025);
      g.gain.setValueAtTime(0.03, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.03);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.03);
    } catch {
      // ignore
    }
  }

  // DOM References
  const modeBtns = Array.from(document.querySelectorAll('[data-gen-mode]'));
  const credentialOutput = document.getElementById('credentialOutput');
  const copyBtn = document.getElementById('copyBtn');
  const regenBtn = document.getElementById('regenBtn');
  const randomControls = document.getElementById('randomControls');
  const passphraseControls = document.getElementById('passphraseControls');

  const lengthRange = document.getElementById('lengthRange');
  const lengthVal = document.getElementById('lengthVal');
  const optUpper = document.getElementById('optUpper');
  const optLower = document.getElementById('optLower');
  const optNum = document.getElementById('optNum');
  const optSym = document.getElementById('optSym');

  const wordCountRange = document.getElementById('wordCountRange');
  const wordCountVal = document.getElementById('wordCountVal');
  const wordSep = document.getElementById('wordSep');
  const optCapWords = document.getElementById('optCapWords');
  const optAppendNum = document.getElementById('optAppendNum');

  const entropyBitsEl = document.getElementById('entropyBits');
  const strengthGrade = document.getElementById('strengthGrade');
  const crackTime = document.getElementById('crackTime');
  const poolSummary = document.getElementById('poolSummary');
  const barUpper = document.getElementById('barUpper');
  const barLower = document.getElementById('barLower');
  const barNum = document.getElementById('barNum');
  const barSym = document.getElementById('barSym');
  const auditList = document.getElementById('auditList');

  const vaultCount = document.getElementById('vaultCount');
  const saveVaultForm = document.getElementById('saveVaultForm');
  const vaultLabelInput = document.getElementById('vaultLabelInput');
  const vaultTagSelect = document.getElementById('vaultTagSelect');
  const vaultSearchInput = document.getElementById('vaultSearchInput');
  const vaultList = document.getElementById('vaultList');
  const exportVaultBtn = document.getElementById('exportVaultBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const clipTimer = document.getElementById('clipTimer');
  const toast = document.getElementById('toast');

  let currentSecret = '';
  let clipCountdown = null;
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function formatCrackTime(bits) {
    // 100 billion guesses/sec (1e11)
    const guesses = Math.pow(2, bits) / 2;
    const secs = guesses / 1e11;
    if (secs < 1) return 'Instant';
    if (secs < 60) return `${Math.round(secs)} sec`;
    if (secs < 3600) return `${Math.round(secs / 60)} min`;
    if (secs < 86400) return `${Math.round(secs / 3600)} hrs`;
    if (secs < 31536000) return `${Math.round(secs / 86400)} days`;
    const yrs = secs / 31536000;
    if (yrs < 1e3) return `${Math.round(yrs)} yrs`;
    if (yrs < 1e6) return `${(yrs / 1e3).toFixed(1)}k yrs`;
    if (yrs < 1e9) return `${(yrs / 1e6).toFixed(1)}M yrs`;
    return 'Centuries+';
  }

  function generate() {
    if (state.mode === 'random') {
      const len = Number(lengthRange.value);
      lengthVal.textContent = `${len} chars`;
      const activePools = [];
      if (optUpper.checked) activePools.push(CHARSETS.upper);
      if (optLower.checked) activePools.push(CHARSETS.lower);
      if (optNum.checked) activePools.push(CHARSETS.num);
      if (optSym.checked) activePools.push(CHARSETS.sym);
      if (activePools.length === 0) {
        optLower.checked = true;
        activePools.push(CHARSETS.lower);
      }

      const fullPool = activePools.join('');
      const chars = [];
      activePools.forEach((p) => chars.push(p[secureRand(p.length)]));
      while (chars.length < len) chars.push(fullPool[secureRand(fullPool.length)]);
      for (let i = chars.length - 1; i > 0; i--) {
        const j = secureRand(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      currentSecret = chars.join('');
    } else {
      const count = Number(wordCountRange.value);
      wordCountVal.textContent = `${count} words`;
      const words = [];
      for (let i = 0; i < count; i++) {
        let w = WORDLIST[secureRand(WORDLIST.length)];
        if (optCapWords.checked) w = w[0].toUpperCase() + w.slice(1);
        words.push(w);
      }
      if (optAppendNum.checked) words[words.length - 1] += String(10 + secureRand(90));
      currentSecret = words.join(wordSep.value);
    }

    credentialOutput.textContent = currentSecret;
    analyze(currentSecret);
  }

  function analyze(secret) {
    let u = 0, l = 0, n = 0, s = 0;
    for (const ch of secret) {
      if (/[A-Z]/.test(ch)) u++;
      else if (/[a-z]/.test(ch)) l++;
      else if (/[0-9]/.test(ch)) n++;
      else s++;
    }
    const len = Math.max(1, secret.length);
    const pool = (u ? 26 : 0) + (l ? 26 : 0) + (n ? 10 : 0) + (s ? 32 : 0);
    const bits =
      state.mode === 'passphrase'
        ? Math.round(Number(wordCountRange.value) * Math.log2(WORDLIST.length) + (optAppendNum.checked ? 6.6 : 0))
        : Math.round(secret.length * Math.log2(Math.max(pool, 1)));

    entropyBitsEl.textContent = `${bits} bits`;
    crackTime.textContent = formatCrackTime(bits);

    let grade = 'Weak';
    let color = '#f43f5e';
    if (bits >= 95) {
      grade = 'Quantum-Safe';
      color = '#10b981';
    } else if (bits >= 72) {
      grade = 'Fortress';
      color = '#22d3ee';
    } else if (bits >= 52) {
      grade = 'Strong';
      color = '#f59e0b';
    }
    strengthGrade.textContent = grade;
    strengthGrade.style.color = color;

    const pu = Math.round((u / len) * 100);
    const pl = Math.round((l / len) * 100);
    const pn = Math.round((n / len) * 100);
    const ps = Math.max(0, 100 - pu - pl - pn);
    barUpper.style.width = `${pu}%`;
    barLower.style.width = `${pl}%`;
    barNum.style.width = `${pn}%`;
    barSym.style.width = `${ps}%`;
    poolSummary.textContent = `A-Z ${pu}% · a-z ${pl}% · 0-9 ${pn}% · Sym ${ps}%`;

    const checks = [
      { ok: secret.length >= 16, msg: secret.length >= 16 ? '✓ Length ≥ 16 characters' : '⚠ Short credential (< 16 chars)' },
      { ok: !/(.)\1\1/.test(secret), msg: !/(.)\1\1/.test(secret) ? '✓ Zero triple-repeat patterns' : '⚠ Repeated character sequence found' },
      { ok: bits >= 72, msg: bits >= 72 ? '✓ Exceeds 72-bit enterprise threshold' : '⚠ Increase length or word count for ≥ 72 bits' },
    ];
    auditList.innerHTML = '';
    checks.forEach((c) => {
      const li = document.createElement('li');
      li.className = c.ok ? 'audit-ok' : 'audit-warn';
      li.textContent = c.msg;
      auditList.appendChild(li);
    });
  }

  function copyWithAutoClear(text, label = 'Credential') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    playClick(1100);
    showToast(`${label} copied — auto-clearing clipboard in 15s`);
    clearInterval(clipCountdown);
    let secs = 15;
    clipTimer.hidden = false;
    clipTimer.textContent = `Clipboard clear: ${secs}s`;
    clipCountdown = setInterval(() => {
      secs--;
      if (secs <= 0) {
        clearInterval(clipCountdown);
        clipTimer.hidden = true;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
        showToast('Clipboard hygiene timer cleared');
      } else {
        clipTimer.textContent = `Clipboard clear: ${secs}s`;
      }
    }, 1000);
  }

  function renderVault() {
    const q = vaultSearchInput.value.trim().toLowerCase();
    const list = state.vault.filter(
      (item) => !q || item.label.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
    );
    vaultCount.textContent = `${state.vault.length} saved`;
    vaultList.innerHTML = '';
    if (list.length === 0) {
      vaultList.innerHTML = '<p class="v-secret">No vault entries match yet. Save a generated secret above.</p>';
      return;
    }

    list.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'vault-item';
      const masked = '•'.repeat(Math.min(18, item.secret.length));
      card.innerHTML = `
        <div class="v-top">
          <strong>${item.label}</strong>
          <span class="mono v-tag">${item.tag}</span>
        </div>
        <div class="mono v-secret" data-masked="true">${masked}</div>
        <div class="v-actions">
          <button type="button" class="v-btn" data-act="copy">Copy</button>
          <button type="button" class="v-btn" data-act="reveal">Reveal</button>
          <button type="button" class="v-btn del" data-act="del">Delete</button>
        </div>
      `;
      const secretEl = card.querySelector('.v-secret');
      card.querySelector('[data-act="copy"]').addEventListener('click', () => copyWithAutoClear(item.secret, item.label));
      card.querySelector('[data-act="reveal"]').addEventListener('click', (e) => {
        const isMasked = secretEl.dataset.masked === 'true';
        secretEl.dataset.masked = String(!isMasked);
        secretEl.textContent = isMasked ? item.secret : masked;
        e.target.textContent = isMasked ? 'Hide' : 'Reveal';
        playClick(760);
      });
      card.querySelector('[data-act="del"]').addEventListener('click', () => {
        state.vault = state.vault.filter((x) => x.id !== item.id);
        saveState();
        renderVault();
        showToast(`Deleted "${item.label}" from vault`);
      });
      vaultList.appendChild(card);
    });
  }

  function setMode(mode) {
    state.mode = mode;
    saveState();
    modeBtns.forEach((b) => {
      const active = b.dataset.genMode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    randomControls.hidden = mode !== 'random';
    passphraseControls.hidden = mode !== 'passphrase';
    playClick(820);
    generate();
  }

  modeBtns.forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.genMode)));
  [lengthRange, optUpper, optLower, optNum, optSym, wordCountRange, wordSep, optCapWords, optAppendNum].forEach((el) => {
    el.addEventListener('input', () => {
      playClick(700);
      generate();
    });
  });

  regenBtn.addEventListener('click', () => {
    playClick(980);
    generate();
  });
  copyBtn.addEventListener('click', () => copyWithAutoClear(currentSecret));

  saveVaultForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = vaultLabelInput.value.trim();
    if (label.length < 2) {
      showToast('Enter a label for this vault entry');
      return;
    }
    state.vault.unshift({
      id: Date.now().toString(36),
      label,
      tag: vaultTagSelect.value,
      secret: currentSecret,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    saveState();
    vaultLabelInput.value = '';
    renderVault();
    playClick(1040);
    showToast(`Saved "${label}" to local vault`);
  });

  vaultSearchInput.addEventListener('input', renderVault);

  exportVaultBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.vault, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keyforge-vault-export.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Vault exported as JSON');
  });

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'Clicks Muted' : 'Clicks On';
  }
  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playClick(920);
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === ' ') {
      e.preventDefault();
      regenBtn.click();
    } else if (e.key.toLowerCase() === 'm') {
      sfxBtn.click();
    }
  });

  syncAudioUI();
  setMode(state.mode || 'random');
  renderVault();
})();
(function () {
  'use strict';

  const STORAGE_KEY = 'rps_tactical_arena_v3';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOVES = ['rock', 'paper', 'scissors'];
  const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
  const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };

  const SVGS = {
    rock: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 32V22a4 4 0 0 1 8 0v8M26 26v-7a4 4 0 0 1 8 0v9M34 28v-6a4 4 0 0 1 8 0v8M42 30v-3a4 4 0 0 1 8 0v12c0 10-7 16-16 16h-4c-8 0-14-6-14-14v-9a4 4 0 0 1 2-3.5"/></svg>`,
    paper: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 34V14a3.5 3.5 0 0 1 7 0v16M27 30V10a3.5 3.5 0 0 1 7 0v20M34 30V12a3.5 3.5 0 0 1 7 0v18M41 30V18a3.5 3.5 0 0 1 7 0v21c0 10-7 17-16 17h-3c-8 0-15-6-15-15V28a3.5 3.5 0 0 1 6-2.4"/></svg>`,
    scissors: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 34L17 12a3.5 3.5 0 0 1 6.8-1.5L28 29M30 29l5-18.5A3.5 3.5 0 0 1 41.8 12L36 33M36 33v-2a4 4 0 0 1 8 0v9c0 10-7 16-16 16h-2c-8 0-14-6-14-14v-8a4 4 0 0 1 8 0v4"/></svg>`,
    idle: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 4" aria-hidden="true"><circle cx="32" cy="32" r="22"/><path d="M24 32h16M32 24v16"/></svg>`,
  };

  const defaults = {
    mode: 'bo5',
    ai: 'markov',
    muted: false,
    stats: {
      total: 0,
      wins: 0,
      aiPredictions: 0,
      aiCorrect: 0,
      bestStreak: 0,
      byMove: {
        rock: { played: 0, won: 0 },
        paper: { played: 0, won: 0 },
        scissors: { played: 0, won: 0 },
      },
      transitions: {
        rock: { rock: 1, paper: 1, scissors: 1 },
        paper: { rock: 1, paper: 1, scissors: 1 },
        scissors: { rock: 1, paper: 1, scissors: 1 },
      },
    },
    leaderboard: [],
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaults);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaults),
        ...parsed,
        stats: { ...structuredClone(defaults.stats), ...(parsed.stats || {}) },
      };
    } catch {
      return structuredClone(defaults);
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

  // Synthesized Web Audio SFX
  let audioCtx = null;
  function playTone(freq, dur = 0.08, type = 'triangle', vol = 0.05) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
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

  // Session match state
  let match = {
    playerScore: 0,
    cpuScore: 0,
    round: 1,
    streak: 0,
    points: 0,
    lastPlayerMove: null,
    history: [],
    busy: false,
    over: false,
  };

  // DOM References
  const hudMode = document.getElementById('hudMode');
  const hudAi = document.getElementById('hudAi');
  const hudMultiplier = document.getElementById('hudMultiplier');
  const aiTag = document.getElementById('aiTag');
  const soundBtn = document.getElementById('soundBtn');
  const telemetryBtn = document.getElementById('telemetryBtn');
  const resetMatchBtn = document.getElementById('resetMatchBtn');
  const modeBtns = Array.from(document.querySelectorAll('[data-mode]'));
  const aiBtns = Array.from(document.querySelectorAll('[data-ai]'));
  const moveBtns = Array.from(document.querySelectorAll('.move-btn'));

  const playerScoreEl = document.getElementById('playerScore');
  const cpuScoreEl = document.getElementById('cpuScore');
  const roundBanner = document.getElementById('roundBanner');
  const pointsDisplay = document.getElementById('pointsDisplay');
  const playerCard = document.getElementById('playerCard');
  const cpuCard = document.getElementById('cpuCard');
  const playerHand = document.getElementById('playerHand');
  const cpuHand = document.getElementById('cpuHand');
  const playerMoveName = document.getElementById('playerMoveName');
  const cpuMoveName = document.getElementById('cpuMoveName');
  const countdownOrb = document.getElementById('countdownOrb');
  const verdictBanner = document.getElementById('verdictBanner');
  const aiInsight = document.getElementById('aiInsight');
  const historyLog = document.getElementById('historyLog');
  const streakDetail = document.getElementById('streakDetail');

  // Drawer Elements
  const telemetryDrawer = document.getElementById('telemetryDrawer');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const statWinRate = document.getElementById('statWinRate');
  const statAiAcc = document.getElementById('statAiAcc');
  const statTotalDuels = document.getElementById('statTotalDuels');
  const statPeakStreak = document.getElementById('statPeakStreak');
  const moveBars = document.getElementById('moveBars');
  const leaderboardList = document.getElementById('leaderboardList');
  const clearRecordsBtn = document.getElementById('clearRecordsBtn');
  const toast = document.getElementById('toast');

  document.getElementById('iconRock').innerHTML = SVGS.rock;
  document.getElementById('iconPaper').innerHTML = SVGS.paper;
  document.getElementById('iconScissors').innerHTML = SVGS.scissors;

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  function modeTargetWins() {
    if (state.mode === 'bo3') return 2;
    if (state.mode === 'bo5') return 3;
    return Infinity;
  }

  function modeLabel(m) {
    return m === 'bo3' ? 'Best of 3' : m === 'bo5' ? 'Best of 5' : 'Endless Streak';
  }

  function aiLabel(a) {
    return a === 'random' ? 'Random Bot' : a === 'markov' ? 'Markov AI' : 'Counter-Bot';
  }

  function predictPlayerMove() {
    if (state.ai === 'random') {
      return { predicted: MOVES[Math.floor(Math.random() * 3)], note: 'Pure uniform RNG (33.3% split).' };
    }
    if (state.ai === 'counter') {
      const target = match.lastPlayerMove || MOVES[Math.floor(Math.random() * 3)];
      return {
        predicted: target,
        note: match.lastPlayerMove
          ? `Counter-Bot anticipates repeat of ${target.toUpperCase()}.`
          : 'Counter-Bot probing opening move.',
      };
    }
    // Markov transition prediction
    if (!match.lastPlayerMove) {
      const counts = state.stats.byMove;
      const fav = MOVES.reduce((a, b) => (counts[a].played >= counts[b].played ? a : b));
      return { predicted: fav, note: `Markov prior favors your most-used opener (${fav.toUpperCase()}).` };
    }
    const row = state.stats.transitions[match.lastPlayerMove];
    const total = row.rock + row.paper + row.scissors;
    const likely = MOVES.reduce((a, b) => (row[a] >= row[b] ? a : b));
    const conf = Math.round((row[likely] / total) * 100);
    return {
      predicted: likely,
      note: `Markov model gave ${conf}% probability to ${likely.toUpperCase()} after ${match.lastPlayerMove.toUpperCase()}.`,
    };
  }

  function syncLoadoutUI() {
    hudMode.textContent = modeLabel(state.mode);
    hudAi.textContent = aiLabel(state.ai);
    aiTag.textContent = aiLabel(state.ai).toUpperCase();
    modeBtns.forEach((b) => {
      const active = b.dataset.mode === state.mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    aiBtns.forEach((b) => {
      const active = b.dataset.ai === state.ai;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    soundBtn.setAttribute('aria-pressed', String(state.muted));
    soundBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  function updateHUD() {
    const mult = Math.min(5, Math.max(1, match.streak + 1));
    hudMultiplier.textContent = `×${mult} STREAK`;
    playerScoreEl.textContent = String(match.playerScore);
    cpuScoreEl.textContent = String(match.cpuScore);
    pointsDisplay.textContent = `${match.points.toLocaleString()} PTS`;
    streakDetail.textContent = `Current Streak: ${match.streak} · Peak: ${state.stats.bestStreak}`;

    if (match.history.length === 0) {
      historyLog.innerHTML = '<span class="empty-log">No rounds played yet.</span>';
    } else {
      historyLog.innerHTML = '';
      match.history.slice(0, 10).forEach((item) => {
        const span = document.createElement('span');
        span.className = `log-chip ${item.outcome}`;
        span.textContent = `R${item.round}: ${item.player[0].toUpperCase()} vs ${item.cpu[0].toUpperCase()} (${item.outcome.toUpperCase()})`;
        historyLog.appendChild(span);
      });
    }
  }

  function recordHighScore(reason) {
    if (match.points <= 0) return;
    state.leaderboard.push({
      points: match.points,
      mode: modeLabel(state.mode),
      ai: aiLabel(state.ai),
      record: `${match.playerScore}-${match.cpuScore}`,
      reason,
      date: new Date().toISOString().slice(0, 10),
    });
    state.leaderboard.sort((a, b) => b.points - a.points);
    state.leaderboard = state.leaderboard.slice(0, 8);
    saveState();
  }

  function resetMatch(announce = true) {
    match = {
      playerScore: 0,
      cpuScore: 0,
      round: 1,
      streak: 0,
      points: 0,
      lastPlayerMove: null,
      history: [],
      busy: false,
      over: false,
    };
    playerCard.classList.remove('is-win', 'is-loss');
    cpuCard.classList.remove('is-win', 'is-loss');
    playerHand.innerHTML = SVGS.idle;
    cpuHand.innerHTML = SVGS.idle;
    playerMoveName.textContent = 'Awaiting Input';
    cpuMoveName.textContent = 'Locked';
    countdownOrb.textContent = 'VS';
    roundBanner.textContent = `ROUND 1 · ${modeLabel(state.mode).toUpperCase()}`;
    verdictBanner.className = 'verdict-banner';
    verdictBanner.textContent = 'Select Rock, Paper, or Scissors — or press R / P / S';
    moveBtns.forEach((b) => (b.disabled = false));
    updateHUD();
    if (announce) {
      playTone(420, 0.06);
      showToast(`Started ${modeLabel(state.mode)} vs ${aiLabel(state.ai)}`);
    }
  }

  async function playRound(playerMove) {
    if (match.busy) return;
    if (match.over) resetMatch(false);

    match.busy = true;
    moveBtns.forEach((b) => (b.disabled = true));
    playerCard.classList.remove('is-win', 'is-loss');
    cpuCard.classList.remove('is-win', 'is-loss');

    const { predicted, note } = predictPlayerMove();
    const cpuMove = state.ai === 'random' ? predicted : COUNTER[predicted];

    // 3-2-1 Shake Countdown
    playerHand.innerHTML = SVGS.rock;
    cpuHand.innerHTML = SVGS.rock;
    if (!REDUCED_MOTION) {
      playerHand.classList.add('is-shaking');
      cpuHand.classList.add('is-shaking');
      for (const beat of ['3', '2', '1']) {
        countdownOrb.textContent = beat;
        playTone(beat === '1' ? 520 : 330, 0.06, 'square', 0.03);
        await new Promise((r) => setTimeout(r, 175));
      }
      playerHand.classList.remove('is-shaking');
      cpuHand.classList.remove('is-shaking');
    }

    // Reveal Hands
    playerHand.innerHTML = SVGS[playerMove];
    cpuHand.innerHTML = SVGS[cpuMove];
    playerMoveName.textContent = playerMove.toUpperCase();
    cpuMoveName.textContent = cpuMove.toUpperCase();
    aiInsight.textContent = note;

    // Update Markov & Telemetry
    state.stats.total++;
    state.stats.byMove[playerMove].played++;
    if (state.ai !== 'random') {
      state.stats.aiPredictions++;
      if (predicted === playerMove) state.stats.aiCorrect++;
    }
    if (match.lastPlayerMove) {
      state.stats.transitions[match.lastPlayerMove][playerMove]++;
    }
    match.lastPlayerMove = playerMove;

    let outcome = 'draw';
    if (playerMove === cpuMove) {
      outcome = 'draw';
      countdownOrb.textContent = '=';
      verdictBanner.className = 'verdict-banner draw';
      verdictBanner.textContent = 'Stalemate — No Streak Lost';
      playTone(392, 0.1, 'sine', 0.04);
    } else if (BEATS[playerMove] === cpuMove) {
      outcome = 'win';
      match.playerScore++;
      match.streak++;
      state.stats.wins++;
      state.stats.byMove[playerMove].won++;
      if (match.streak > state.stats.bestStreak) state.stats.bestStreak = match.streak;
      const mult = Math.min(5, match.streak);
      const earned = 100 * mult;
      match.points += earned;
      playerCard.classList.add('is-win');
      cpuCard.classList.add('is-loss');
      countdownOrb.textContent = 'WIN';
      verdictBanner.className = 'verdict-banner win';
      verdictBanner.textContent = `Victory! +${earned} PTS (×${mult} Multiplier)`;
      playTone(587.33, 0.09, 'triangle', 0.05);
      setTimeout(() => playTone(880, 0.14, 'triangle', 0.05), 75);
    } else {
      outcome = 'loss';
      match.cpuScore++;
      if (state.mode === 'endless' && match.points > 0) {
        recordHighScore('Streak Ended');
      }
      match.streak = 0;
      playerCard.classList.add('is-loss');
      cpuCard.classList.add('is-win');
      countdownOrb.textContent = 'KO';
      verdictBanner.className = 'verdict-banner loss';
      verdictBanner.textContent = `${cpuMove.toUpperCase()} counters ${playerMove.toUpperCase()}`;
      playTone(175, 0.16, 'sawtooth', 0.04);
    }

    match.history.unshift({ round: match.round, player: playerMove, cpu: cpuMove, outcome });
    match.round++;

    const target = modeTargetWins();
    if (match.playerScore >= target || match.cpuScore >= target) {
      match.over = true;
      const wonSeries = match.playerScore >= target;
      roundBanner.textContent = wonSeries ? 'SERIES VICTORY' : 'SERIES DEFEAT';
      if (wonSeries) {
        match.points += 250;
        recordHighScore('Series Win');
        showToast(`Series won! Final score: ${match.points} PTS saved`);
      } else {
        recordHighScore('Series Loss');
        showToast('Series complete — press any move to start rematch');
      }
    } else {
      roundBanner.textContent = `ROUND ${match.round} · ${modeLabel(state.mode).toUpperCase()}`;
    }

    saveState();
    updateHUD();
    renderTelemetry();
    match.busy = false;
    moveBtns.forEach((b) => (b.disabled = false));
  }

  function renderTelemetry() {
    const s = state.stats;
    const winPct = s.total ? Math.round((s.wins / s.total) * 100) : 0;
    const aiAcc = s.aiPredictions ? Math.round((s.aiCorrect / s.aiPredictions) * 100) : 0;
    statWinRate.textContent = `${winPct}%`;
    statAiAcc.textContent = `${aiAcc}%`;
    statTotalDuels.textContent = String(s.total);
    statPeakStreak.textContent = String(s.bestStreak);

    moveBars.innerHTML = '';
    MOVES.forEach((m) => {
      const info = s.byMove[m];
      const pct = info.played ? Math.round((info.won / info.played) * 100) : 0;
      const el = document.createElement('div');
      el.className = 'bar-item mono';
      el.innerHTML = `
        <div class="bar-top"><span>${m.toUpperCase()} (${info.won}/${info.played})</span><span>${pct}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
      `;
      moveBars.appendChild(el);
    });

    leaderboardList.innerHTML = '';
    if (state.leaderboard.length === 0) {
      leaderboardList.innerHTML = '<div class="lb-row"><span>No matches recorded yet</span><span>—</span></div>';
    } else {
      state.leaderboard.forEach((row, idx) => {
        const div = document.createElement('div');
        div.className = 'lb-row';
        div.innerHTML = `
          <span>#${idx + 1} · ${row.mode} vs ${row.ai} (${row.record})</span>
          <span class="lb-score">${row.points.toLocaleString()} PTS</span>
        `;
        leaderboardList.appendChild(div);
      });
    }
  }

  // Event Listeners
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      saveState();
      syncLoadoutUI();
      resetMatch(true);
    });
  });

  aiBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ai = btn.dataset.ai;
      saveState();
      syncLoadoutUI();
      resetMatch(true);
    });
  });

  moveBtns.forEach((btn) => btn.addEventListener('click', () => playRound(btn.dataset.move)));
  resetMatchBtn.addEventListener('click', () => resetMatch(true));

  soundBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncLoadoutUI();
    if (!state.muted) playTone(440, 0.06);
  });

  function openDrawer() {
    renderTelemetry();
    telemetryDrawer.hidden = false;
    closeDrawerBtn.focus();
  }

  function closeDrawer() {
    telemetryDrawer.hidden = true;
  }

  telemetryBtn.addEventListener('click', openDrawer);
  closeDrawerBtn.addEventListener('click', closeDrawer);
  telemetryDrawer.addEventListener('click', (e) => {
    if (e.target === telemetryDrawer) closeDrawer();
  });

  clearRecordsBtn.addEventListener('click', () => {
    state.leaderboard = [];
    state.stats = structuredClone(defaults.stats);
    saveState();
    renderTelemetry();
    updateHUD();
    showToast('Telemetry and leaderboard cleared');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !telemetryDrawer.hidden) {
      closeDrawer();
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'r') playRound('rock');
    else if (k === 'p') playRound('paper');
    else if (k === 's') playRound('scissors');
    else if (k === 'm') soundBtn.click();
    else if (k === 'l') telemetryDrawer.hidden ? openDrawer() : closeDrawer();
  });

  syncLoadoutUI();
  resetMatch(false);
  renderTelemetry();
})();

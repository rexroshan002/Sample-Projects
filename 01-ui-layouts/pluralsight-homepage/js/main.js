(function () {
  'use strict';

  const STORAGE_KEY = 'sluralpright_portal_v2';

  const COURSES = [
    {
      id: 'fe-arch',
      category: 'ARCHITECTURE',
      title: 'Frontend Systems Architecture',
      modules: [
        { id: 'fe-1', label: 'Design Token Pipelines & CSS Layers', dur: '18m' },
        { id: 'fe-2', label: 'Compositor-Only Motion Choreography', dur: '24m' },
        { id: 'fe-3', label: 'Accessible Focus Traps & ARIA Dialogs', dur: '21m' },
        { id: 'fe-4', label: 'Resilient State Persistence Patterns', dur: '19m' },
      ],
    },
    {
      id: 'ts-types',
      category: 'TYPESCRIPT',
      title: 'TypeScript Type-Level Patterns',
      modules: [
        { id: 'ts-1', label: 'Discriminated Unions for Finite States', dur: '16m' },
        { id: 'ts-2', label: 'Mapped & Conditional Utility Types', dur: '22m' },
        { id: 'ts-3', label: 'Strict API Boundary Validation', dur: '20m' },
        { id: 'ts-4', label: 'Zero-Cost Branded Primitives', dur: '15m' },
      ],
    },
    {
      id: 'web-perf',
      category: 'PERFORMANCE',
      title: 'Web Performance & Core Vitals',
      modules: [
        { id: 'wp-1', label: 'Eliminating Cumulative Layout Shift', dur: '17m' },
        { id: 'wp-2', label: 'INP Profiling & Main-Thread Yielding', dur: '26m' },
        { id: 'wp-3', label: 'Responsive Image Decoding & Preload', dur: '14m' },
        { id: 'wp-4', label: 'Canvas & Web Audio Frame Budgets', dur: '23m' },
      ],
    },
    {
      id: 'cloud-rel',
      category: 'CLOUD SYSTEMS',
      title: 'Distributed Cloud Reliability',
      modules: [
        { id: 'cl-1', label: 'Edge Caching & Stale-While-Revalidate', dur: '19m' },
        { id: 'cl-2', label: 'Idempotent API Retries & Backoff', dur: '25m' },
        { id: 'cl-3', label: 'Structured Telemetry & SLO Budgets', dur: '21m' },
        { id: 'cl-4', label: 'Zero-Downtime Schema Migrations', dur: '28m' },
      ],
    },
  ];

  const QUIZ_QUESTIONS = [
    {
      q: 'Which CSS properties can browsers animate exclusively on the GPU compositor thread without triggering Layout or Paint?',
      options: [
        'transform and opacity',
        'top, left, and height',
        'margin-top and border-width',
        'box-shadow and background-position',
      ],
      answer: 0,
      explain: 'transform and opacity bypass layout and paint stages, sustaining smooth 60–120fps frames.',
    },
    {
      q: 'What is the primary purpose of aria-live="polite" on an inline status container?',
      options: [
        'To force immediate keyboard focus onto the container',
        'To announce dynamic updates to screen readers at the next natural pause',
        'To hide decorative elements from the accessibility tree',
        'To prevent form submission until validation completes',
      ],
      answer: 1,
      explain: 'aria-live="polite" notifies assistive technologies of changes without interrupting current speech.',
    },
    {
      q: 'Why does Interaction to Next Paint (INP) degrade when running synchronous loops inside an input handler?',
      options: [
        'It blocks the browser from parsing external stylesheets',
        'It stalls the main thread before the next visual frame can commit',
        'It invalidates all cached localStorage keys',
        'It disables hardware acceleration on SVG elements',
      ],
      answer: 1,
      explain: 'Long synchronous tasks delay visual paint commitment after user interaction, raising INP latency.',
    },
    {
      q: 'In TypeScript, what makes discriminated unions safer than optional boolean flags for multi-step UI state?',
      options: [
        'They compile to smaller JSON payloads automatically',
        'They make impossible state combinations unrepresentable at compile time',
        'They replace the need for runtime input validation',
        'They automatically persist state to sessionStorage',
      ],
      answer: 1,
      explain: 'Each union branch narrows exact fields for that phase, eliminating conflicting flags.',
    },
    {
      q: 'When implementing a client-side password strength estimator, what does Shannon entropy measure?',
      options: [
        'The hash latency of SHA-256 in milliseconds',
        'The estimated unpredictability (bits) based on character pool size and length',
        'The number of TLS handshakes required to authenticate',
        'Whether the password contains a dictionary word on the server',
      ],
      answer: 1,
      explain: 'Entropy estimates bits of keyspace complexity: length × log2(character pool size).',
    },
  ];

  const defaults = {
    muted: false,
    user: null,
    completedModules: ['fe-1', 'ts-1'],
    skillIQ: null,
    trackFilter: 'all',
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
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }

  // Synthesized Web Audio SFX
  let audioCtx = null;
  function playTone(freq, dur = 0.07, type = 'sine', vol = 0.04) {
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

  // Stage Containers
  const authStage = document.getElementById('authStage');
  const dashboardStage = document.getElementById('dashboardStage');
  const portalToast = document.getElementById('portalToast');

  // Stage 1 Elements
  const authTabs = Array.from(document.querySelectorAll('.auth-tab'));
  const authHeading = document.getElementById('authHeading');
  const authSub = document.getElementById('authSub');
  const authForm = document.getElementById('authForm');
  const nameGroup = document.getElementById('nameGroup');
  const fullNameInput = document.getElementById('fullNameInput');
  const emailGroup = document.getElementById('emailGroup');
  const emailLabel = document.getElementById('emailLabel');
  const emailInput = document.getElementById('emailInput');
  const orgGroup = document.getElementById('orgGroup');
  const orgInput = document.getElementById('orgInput');
  const passwordGroup = document.getElementById('passwordGroup');
  const passwordInput = document.getElementById('passwordInput');
  const togglePwdBtn = document.getElementById('togglePwdBtn');
  const meterSegs = Array.from(document.querySelectorAll('.meter-seg'));
  const strengthLabel = document.getElementById('strengthLabel');
  const entropyBits = document.getElementById('entropyBits');
  const authError = document.getElementById('authError');
  const authSubmitBtn = document.getElementById('authSubmitBtn');
  const demoAutofillBtn = document.getElementById('demoAutofillBtn');
  const authSoundBtn = document.getElementById('authSoundBtn');

  // Stage 2 Elements
  const dashSoundBtn = document.getElementById('dashSoundBtn');
  const dashTabs = Array.from(document.querySelectorAll('.dash-tab'));
  const viewPaths = document.getElementById('viewPaths');
  const viewAssessment = document.getElementById('viewAssessment');
  const dashUserName = document.getElementById('dashUserName');
  const dashUserRole = document.getElementById('dashUserRole');
  const signOutBtn = document.getElementById('signOutBtn');
  const kpiSkillScore = document.getElementById('kpiSkillScore');
  const kpiTierBadge = document.getElementById('kpiTierBadge');
  const kpiPercentile = document.getElementById('kpiPercentile');
  const kpiModulesDone = document.getElementById('kpiModulesDone');
  const kpiOverallPct = document.getElementById('kpiOverallPct');
  const kpiOverallBar = document.getElementById('kpiOverallBar');
  const kpiXp = document.getElementById('kpiXp');
  const kpiLevel = document.getElementById('kpiLevel');
  const kpiAuthMode = document.getElementById('kpiAuthMode');
  const kpiEmailDisplay = document.getElementById('kpiEmailDisplay');
  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const coursesGrid = document.getElementById('coursesGrid');

  // Quiz Elements
  const quizStepLabel = document.getElementById('quizStepLabel');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizBody = document.getElementById('quizBody');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptions = document.getElementById('quizOptions');
  const quizFeedback = document.getElementById('quizFeedback');
  const quizNextBtn = document.getElementById('quizNextBtn');
  const quizResult = document.getElementById('quizResult');
  const resultScoreNum = document.getElementById('resultScoreNum');
  const resultTierLabel = document.getElementById('resultTierLabel');
  const resultSummary = document.getElementById('resultSummary');
  const retakeQuizBtn = document.getElementById('retakeQuizBtn');
  const backToPathsBtn = document.getElementById('backToPathsBtn');

  let authMode = 'signin';
  let quizIdx = 0;
  let quizCorrect = 0;
  let quizAnswered = false;
  let toastTimer = null;

  function showToast(msg) {
    portalToast.textContent = msg;
    portalToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => portalToast.classList.remove('is-visible'), 2500);
  }

  function syncSoundUI() {
    [authSoundBtn, dashSoundBtn].forEach((btn) => {
      btn.setAttribute('aria-pressed', String(state.muted));
      btn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
    });
  }

  function toggleMute() {
    state.muted = !state.muted;
    syncSoundUI();
    saveState();
    if (!state.muted) playTone(440, 0.06);
    showToast(state.muted ? 'Audio muted' : 'Web Audio SFX enabled');
  }

  authSoundBtn.addEventListener('click', toggleMute);
  dashSoundBtn.addEventListener('click', toggleMute);

  // ── STAGE 1: AUTH MODE & PASSWORD ENTROPY ──
  function setAuthMode(mode) {
    authMode = mode;
    authError.textContent = '';
    authTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    nameGroup.hidden = mode !== 'signup';
    orgGroup.hidden = mode !== 'sso';
    passwordGroup.hidden = mode === 'sso';
    emailGroup.hidden = false;

    if (mode === 'signin') {
      authHeading.textContent = 'Welcome back, engineer.';
      authSub.textContent = 'Sign in to resume your Skill IQ paths and interactive lab checklists.';
      emailLabel.textContent = 'Email or Username';
      authSubmitBtn.textContent = 'Sign In to Workspace';
    } else if (mode === 'signup') {
      authHeading.textContent = 'Create your developer account.';
      authSub.textContent = 'Start tracking architecture modules and earn your verified Skill IQ score.';
      emailLabel.textContent = 'Work Email';
      authSubmitBtn.textContent = 'Create Account & Launch';
    } else {
      authHeading.textContent = 'Enterprise Single Sign-On';
      authSub.textContent = 'Authenticate via SAML 2.0 / OIDC with your organization identity provider.';
      emailLabel.textContent = 'Corporate Email';
      authSubmitBtn.textContent = 'Continue with Enterprise SSO';
    }
    playTone(380, 0.05, 'triangle', 0.03);
  }

  authTabs.forEach((tab) => tab.addEventListener('click', () => setAuthMode(tab.dataset.mode)));

  function evaluateEntropy(pwd) {
    if (!pwd) return { bits: 0, level: 0, label: 'Idle', cls: '' };
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) pool += 32;
    const bits = Math.round(pwd.length * Math.log2(Math.max(pool, 1)));
    if (bits < 36) return { bits, level: 1, label: 'Weak', cls: 'weak' };
    if (bits < 56) return { bits, level: 2, label: 'Fair', cls: 'fair' };
    if (bits < 78) return { bits, level: 3, label: 'Strong', cls: 'strong' };
    return { bits, level: 4, label: 'Fortress', cls: 'fortress' };
  }

  function updatePasswordMeter() {
    const res = evaluateEntropy(passwordInput.value);
    strengthLabel.textContent = `Strength: ${res.label}`;
    entropyBits.textContent = `${res.bits} bits`;
    meterSegs.forEach((seg, idx) => {
      seg.className = 'meter-seg';
      if (idx < res.level) seg.classList.add(res.cls);
    });
  }

  passwordInput.addEventListener('input', updatePasswordMeter);

  togglePwdBtn.addEventListener('click', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePwdBtn.textContent = isHidden ? 'Hide' : 'Show';
    playTone(isHidden ? 480 : 340, 0.04);
  });

  demoAutofillBtn.addEventListener('click', () => {
    if (authMode === 'signup') fullNameInput.value = 'Alex Rivera';
    emailInput.value = 'alex.rivera@sluralpright.dev';
    if (authMode === 'sso') {
      orgInput.value = 'sluralpright-eng.okta.com';
    } else {
      passwordInput.value = 'Arch!2026#SkillIQ';
      updatePasswordMeter();
    }
    authError.textContent = '';
    playTone(523.25, 0.08, 'triangle', 0.04);
    showToast('Demo developer credentials populated');
  });

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();
    const pwd = passwordInput.value;
    const fullName = fullNameInput.value.trim();
    const org = orgInput.value.trim();

    if (!email || !email.includes('@')) {
      authError.textContent = 'Please enter a valid developer email address.';
      playTone(190, 0.1, 'sawtooth', 0.03);
      return;
    }

    if (authMode === 'signup' && fullName.length < 2) {
      authError.textContent = 'Please provide your developer name.';
      return;
    }

    if (authMode === 'sso' && org.length < 4) {
      authError.textContent = 'Enter your company SSO domain (e.g. acme.okta.com).';
      return;
    }

    if (authMode !== 'sso' && pwd.length < 8) {
      authError.textContent = 'Password must be at least 8 characters long.';
      playTone(190, 0.1, 'sawtooth', 0.03);
      return;
    }

    authError.textContent = '';
    const derivedName =
      fullName ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    state.user = {
      name: derivedName,
      email,
      role: authMode === 'sso' ? `SSO · ${org}` : 'Staff Frontend Engineer',
      mode: authMode === 'sso' ? 'Enterprise SSO' : authMode === 'signup' ? 'New Account' : 'Verified Password',
    };
    saveState();
    playTone(659.25, 0.14, 'triangle', 0.05);
    renderStage();
    showToast(`Signed in as ${state.user.name}`);
  });

  // ── STAGE 2: DASHBOARD & SKILL PATH TRACKER ──
  function switchDashView(viewName) {
    dashTabs.forEach((t) => {
      const active = t.dataset.dashView === viewName;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    viewPaths.hidden = viewName !== 'paths';
    viewAssessment.hidden = viewName !== 'assessment';
    playTone(410, 0.05, 'triangle', 0.03);
  }

  dashTabs.forEach((tab) => tab.addEventListener('click', () => switchDashView(tab.dataset.dashView)));

  function renderKPIs() {
    if (!state.user) return;
    dashUserName.textContent = state.user.name;
    dashUserRole.textContent = state.user.role;
    kpiAuthMode.textContent = state.user.mode;
    kpiEmailDisplay.textContent = state.user.email;

    const totalModules = COURSES.reduce((acc, c) => acc + c.modules.length, 0);
    const doneCount = state.completedModules.length;
    const pct = Math.round((doneCount / totalModules) * 100);
    kpiModulesDone.textContent = `${doneCount} / ${totalModules}`;
    kpiOverallPct.textContent = `${pct}%`;
    kpiOverallBar.style.width = `${pct}%`;

    const xp = doneCount * 120 + (state.skillIQ ? 250 : 0);
    const level = Math.floor(xp / 450) + 1;
    kpiXp.textContent = `${xp.toLocaleString()} XP`;
    kpiLevel.textContent = `Level ${level}`;

    if (state.skillIQ) {
      kpiSkillScore.textContent = String(state.skillIQ.score);
      kpiTierBadge.textContent = state.skillIQ.tier;
      kpiTierBadge.className = `tier-badge ${state.skillIQ.tier.toLowerCase()}`;
      kpiPercentile.textContent = `Top ${100 - state.skillIQ.percentile}% · ${state.skillIQ.correct}/5 verified`;
    } else {
      kpiSkillScore.textContent = '—';
      kpiTierBadge.textContent = 'Not Taken';
      kpiTierBadge.className = 'tier-badge';
      kpiPercentile.textContent = 'Take the 5-question Skill IQ diagnostic';
    }
  }

  function renderCourses() {
    coursesGrid.innerHTML = '';
    const filtered = COURSES.filter((course) => {
      const doneInCourse = course.modules.filter((m) => state.completedModules.includes(m.id)).length;
      if (state.trackFilter === 'completed') return doneInCourse === course.modules.length;
      if (state.trackFilter === 'in-progress') return doneInCourse < course.modules.length;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'No tracks match this filter yet. Check off modules to progress.';
      coursesGrid.appendChild(empty);
      return;
    }

    filtered.forEach((course) => {
      const doneInCourse = course.modules.filter((m) => state.completedModules.includes(m.id)).length;
      const pct = Math.round((doneInCourse / course.modules.length) * 100);

      const card = document.createElement('article');
      card.className = 'course-card';

      const top = document.createElement('div');
      top.className = 'course-top';
      top.innerHTML = `
        <div>
          <span class="mono course-cat">${course.category}</span>
          <h3>${course.title}</h3>
        </div>
        <span class="mono course-pct">${pct}%</span>
      `;

      const bar = document.createElement('div');
      bar.className = 'mini-bar';
      const fill = document.createElement('div');
      fill.className = 'mini-bar-fill';
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);

      const ul = document.createElement('ul');
      ul.className = 'module-list';

      course.modules.forEach((mod) => {
        const isDone = state.completedModules.includes(mod.id);
        const li = document.createElement('li');
        const label = document.createElement('label');
        label.className = `module-item${isDone ? ' is-done' : ''}`;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = isDone;
        cb.addEventListener('change', () => {
          if (cb.checked) {
            if (!state.completedModules.includes(mod.id)) state.completedModules.push(mod.id);
            playTone(587.33, 0.08, 'triangle', 0.04);
          } else {
            state.completedModules = state.completedModules.filter((id) => id !== mod.id);
            playTone(320, 0.06, 'sine', 0.03);
          }
          saveState();
          renderKPIs();
          renderCourses();
        });

        const text = document.createElement('span');
        text.textContent = mod.label;

        const dur = document.createElement('small');
        dur.className = 'mono module-dur';
        dur.textContent = mod.dur;

        label.append(cb, text, dur);
        li.appendChild(label);
        ul.appendChild(li);
      });

      card.append(top, bar, ul);
      coursesGrid.appendChild(card);
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.trackFilter = pill.dataset.trackFilter;
      filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      saveState();
      renderCourses();
      playTone(390, 0.04);
    });
  });

  // ── INTERACTIVE SKILL IQ ASSESSMENT ──
  function renderQuizQuestion() {
    quizBody.hidden = false;
    quizResult.hidden = true;
    quizAnswered = false;
    quizNextBtn.disabled = true;
    quizFeedback.textContent = '';

    const item = QUIZ_QUESTIONS[quizIdx];
    quizStepLabel.textContent = `Question ${quizIdx + 1} / ${QUIZ_QUESTIONS.length}`;
    quizProgressFill.style.width = `${((quizIdx + 1) / QUIZ_QUESTIONS.length) * 100}%`;
    quizQuestionText.textContent = item.q;
    quizNextBtn.textContent = quizIdx === QUIZ_QUESTIONS.length - 1 ? 'Compute Skill IQ' : 'Next Question';

    quizOptions.innerHTML = '';
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.textContent = optText;
      btn.addEventListener('click', () => handleQuizSelect(idx, btn));
      quizOptions.appendChild(btn);
    });
  }

  function handleQuizSelect(selectedIdx, clickedBtn) {
    if (quizAnswered) return;
    quizAnswered = true;
    const item = QUIZ_QUESTIONS[quizIdx];
    const buttons = Array.from(quizOptions.children);
    buttons.forEach((b) => (b.disabled = true));

    if (selectedIdx === item.answer) {
      quizCorrect++;
      clickedBtn.classList.add('is-correct');
      quizFeedback.textContent = `Correct — ${item.explain}`;
      playTone(659.25, 0.1, 'triangle', 0.05);
    } else {
      clickedBtn.classList.add('is-wrong');
      buttons[item.answer].classList.add('is-correct');
      quizFeedback.textContent = `Not quite — ${item.explain}`;
      playTone(220, 0.12, 'sawtooth', 0.03);
    }
    quizNextBtn.disabled = false;
  }

  function finishQuiz() {
    const score = Math.round(70 + (quizCorrect / QUIZ_QUESTIONS.length) * 215);
    let tier = 'Novice';
    let percentile = 38;
    if (score >= 210) {
      tier = 'Expert';
      percentile = 92;
    } else if (score >= 145) {
      tier = 'Proficient';
      percentile = 74;
    }

    state.skillIQ = { score, tier, percentile, correct: quizCorrect };
    saveState();
    renderKPIs();

    quizBody.hidden = true;
    quizResult.hidden = false;
    resultScoreNum.textContent = String(score);
    resultTierLabel.textContent = tier;
    resultTierLabel.className = `tier-badge lg ${tier.toLowerCase()}`;
    resultSummary.textContent = `You answered ${quizCorrect} of ${QUIZ_QUESTIONS.length} architectural questions correctly, placing you in the ${percentile}th percentile (${tier} band). +250 XP credited to your workspace.`;
    playTone(784, 0.16, 'triangle', 0.05);
    showToast(`Skill IQ calibrated: ${score} (${tier})`);
  }

  quizNextBtn.addEventListener('click', () => {
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      quizIdx++;
      renderQuizQuestion();
    } else {
      finishQuiz();
    }
  });

  retakeQuizBtn.addEventListener('click', () => {
    quizIdx = 0;
    quizCorrect = 0;
    renderQuizQuestion();
  });

  backToPathsBtn.addEventListener('click', () => switchDashView('paths'));

  signOutBtn.addEventListener('click', () => {
    state.user = null;
    saveState();
    playTone(300, 0.08);
    renderStage();
    showToast('Signed out of workspace');
  });

  function renderStage() {
    const authed = Boolean(state.user);
    authStage.hidden = authed;
    dashboardStage.hidden = !authed;
    if (authed) {
      renderKPIs();
      filterPills.forEach((p) => p.classList.toggle('is-active', p.dataset.trackFilter === state.trackFilter));
      renderCourses();
      renderQuizQuestion();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (e.key.toLowerCase() === 'm') toggleMute();
  });

  syncSoundUI();
  setAuthMode('signin');
  renderStage();
})();

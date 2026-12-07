(() => {
  'use strict';

  const STORAGE_KEY = 'loruki_cloud_workspace_v2';
  const DEFAULT_STATE = {
    region: 'us-east-iad',
    cpu: 8,
    ram: 16,
    bw: 2,
    billing: 'monthly',
    sfxEnabled: true,
    deployments: [
      { id: 'svc-core', name: 'edge-gateway', runtime: 'Go 1.24', region: 'us-east-iad', tier: 'Pro Cluster', status: 'Live' }
    ]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        deployments: Array.isArray(parsed.deployments) && parsed.deployments.length ? parsed.deployments : DEFAULT_STATE.deployments
      };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* noop */ }
  }

  // Synthesized Web Audio micro-feedback
  let audioCtx = null;
  function playTone(freq = 540, dur = 0.045, type = 'triangle', gainVal = 0.04) {
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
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
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function computePricing(cpu, ram, bw, billing) {
    const cpuCost = cpu * 4;
    const ramCost = ram * 1.5;
    const bwCost = bw * 10;
    const monthlyRaw = Math.round(cpuCost + ramCost + bwCost);
    const total = billing === 'annual' ? Math.round(monthlyRaw * 0.8) : monthlyRaw;

    let tier = 'Pro Cluster';
    let desc = 'Multi-region microVM cluster with zero-downtime blue/green deploys and DDoS shield.';
    if (cpu <= 2 && ram <= 4 && bw <= 1) {
      tier = 'Hobby Edge';
      desc = 'Lightweight single-region sandbox ideal for prototypes, staging APIs, and personal tools.';
    } else if (cpu >= 24 || ram >= 96 || bw >= 10) {
      tier = 'Enterprise VPC';
      desc = 'Dedicated bare-metal cluster with WireGuard VPC peering, SOC2 audit logs, and 99.99% SLA.';
    }
    return { cpuCost: Math.round(cpuCost), ramCost: Math.round(ramCost), bwCost: Math.round(bwCost), total, tier, desc };
  }

  // Persistent Active Deployments Bar + Mute Toggle
  function renderDeployBar() {
    const summaryEl = document.getElementById('activeServicesSummary');
    const listEl = document.getElementById('activeServicesList');
    const sfxBtn = document.getElementById('sfxToggleBtn');
    const pricing = computePricing(state.cpu, state.ram, state.bw, state.billing);

    if (summaryEl) {
      summaryEl.textContent = `${state.deployments.length} live · ${state.region} · ${pricing.tier}`;
    }
    if (listEl) {
      listEl.innerHTML = state.deployments.slice(0, 4).map((d) => (
        `<span class="svc-chip">${d.name} (${d.region}) <button type="button" data-remove-svc="${d.id}" aria-label="Remove ${d.name}">&times;</button></span>`
      )).join('');
      listEl.querySelectorAll('[data-remove-svc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-remove-svc');
          state.deployments = state.deployments.filter((item) => item.id !== id);
          saveState();
          playTone(320, 0.05);
          renderDeployBar();
          showToast('Service removed from active workspace.');
        });
      });
    }
    if (sfxBtn) {
      sfxBtn.textContent = state.sfxEnabled ? 'Sound: On' : 'Sound: Off';
      sfxBtn.setAttribute('aria-pressed', String(state.sfxEnabled));
    }

    const heroRegion = document.getElementById('heroSelectedRegion');
    const heroPlan = document.getElementById('heroSavedPlan');
    if (heroRegion) heroRegion.textContent = state.region;
    if (heroPlan) heroPlan.textContent = `${pricing.tier} ($${pricing.total}/mo)`;

    const docsSpec = document.getElementById('docsWorkspaceSpec');
    if (docsSpec) docsSpec.textContent = `${state.region} · ${state.cpu} vCPU · ${state.ram} GB · ${state.bw} TB`;
  }

  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      state.sfxEnabled = !state.sfxEnabled;
      saveState();
      renderDeployBar();
      if (state.sfxEnabled) playTone(620, 0.05);
    });
  }

  // Stage 1: Streaming CLI Simulator
  const CLI_STREAMS = {
    init: {
      cmd: 'loruki init --edge-auto',
      lines: [
        '$ loruki init --edge-auto',
        '→ Scanning repository structure…',
        '✓ Detected Node.js 22 + TypeScript workspace',
        '✓ Generated loruki.toml (zero-config microVM manifest)',
        '✓ Bound default edge zone: {{REGION}}',
        'Ready. Run `loruki deploy --prod` to ship globally.'
      ]
    },
    deploy: {
      cmd: 'loruki deploy --prod',
      lines: [
        '$ loruki deploy --prod',
        '→ Building immutable OCI layer (cached 89%)…',
        '→ Signing artifact digest sha256:9f24c8a1…',
        '→ Propagating snapshot to 34 edge POPs (primary: {{REGION}})…',
        '✓ Health check HTTP 200 OK across all nodes (14 ms)',
        '✓ Atomic cutover complete in 1.9s → https://edge-app.loruki.run'
      ]
    },
    scale: {
      cmd: 'loruki scale --replicas 4 --cpu {{CPU}}',
      lines: [
        '$ loruki scale --replicas 4 --cpu {{CPU}}',
        '→ Provisioning 4 isolated Firecracker microVMs in {{REGION}}…',
        '→ Allocating {{CPU}} vCPU / {{RAM}} GB RAM pool…',
        '✓ Anycast BGP routes updated with zero dropped connections',
        '✓ Cluster steady: 4/4 replicas active'
      ]
    },
    logs: {
      cmd: 'loruki logs --tail --region {{REGION}}',
      lines: [
        '$ loruki logs --tail --region {{REGION}}',
        '[08:42:01.104] INFO  GET /api/health 200 4ms ({{REGION}})',
        '[08:42:01.842] INFO  POST /v4/checkout 201 18ms (eu-central-fra)',
        '[08:42:02.419] INFO  CACHE HIT /assets/bundle.js 304 1ms',
        '[08:42:03.005] INFO  AUTOSCALE pool healthy · 19% CPU load'
      ]
    }
  };

  let activeCmdKey = 'init';
  let streamTimers = [];
  function runCliStream(cmdKey) {
    const out = document.getElementById('terminalOutput');
    const badge = document.getElementById('terminalState');
    if (!out) return;
    streamTimers.forEach(clearTimeout);
    streamTimers = [];
    activeCmdKey = cmdKey;

    const spec = CLI_STREAMS[cmdKey] || CLI_STREAMS.init;
    out.textContent = '';
    if (badge) badge.textContent = 'Streaming…';

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    spec.lines.forEach((rawLine, idx) => {
      const line = rawLine
        .replace(/\{\{REGION\}\}/g, state.region)
        .replace(/\{\{CPU\}\}/g, String(state.cpu))
        .replace(/\{\{RAM\}\}/g, String(state.ram));
      const delay = reduced ? 0 : idx * 210;
      const t = setTimeout(() => {
        out.textContent += (idx > 0 ? '\n' : '') + line;
        out.scrollTop = out.scrollHeight;
        if (idx === spec.lines.length - 1 && badge) {
          badge.textContent = 'Exit 0';
          playTone(740, 0.06);
        }
      }, delay);
      streamTimers.push(t);
    });
  }

  document.querySelectorAll('.cmd-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cmd-chip').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      playTone(520, 0.04);
      runCliStream(btn.dataset.cmd || 'init');
    });
  });

  const replayCmdBtn = document.getElementById('replayCmdBtn');
  if (replayCmdBtn) {
    replayCmdBtn.addEventListener('click', () => {
      playTone(580, 0.04);
      runCliStream(activeCmdKey);
    });
  }

  const copyCmdBtn = document.getElementById('copyCmdBtn');
  if (copyCmdBtn) {
    copyCmdBtn.addEventListener('click', () => {
      const cmd = (CLI_STREAMS[activeCmdKey]?.cmd || 'loruki init')
        .replace(/\{\{REGION\}\}/g, state.region)
        .replace(/\{\{CPU\}\}/g, String(state.cpu));
      navigator.clipboard?.writeText(cmd).catch(() => {});
      playTone(660, 0.05);
      showToast(`Copied: ${cmd}`);
    });
  }

  // Stage 1: 5-Region Latency Tester
  const REGIONS = [
    { code: 'us-east-iad', label: 'US East · Virginia', base: 18 },
    { code: 'eu-central-fra', label: 'EU Central · Frankfurt', base: 34 },
    { code: 'ap-south-bom', label: 'Asia South · Mumbai', base: 24 },
    { code: 'ap-northeast-nrt', label: 'Asia East · Tokyo', base: 46 },
    { code: 'sa-east-gru', label: 'South America · Sao Paulo', base: 68 }
  ];

  function renderLatencyBenchmark() {
    const listEl = document.getElementById('latencyList');
    const fastestEl = document.getElementById('fastestRegion');
    if (!listEl) return;

    const measured = REGIONS.map((r) => ({
      ...r,
      ms: Math.max(9, r.base + Math.floor(Math.random() * 14 - 5))
    }));
    const fastest = measured.reduce((min, item) => (item.ms < min.ms ? item : min), measured[0]);

    listEl.innerHTML = measured.map((r) => {
      const pct = Math.min(100, Math.round((r.ms / 90) * 100));
      const isSelected = state.region === r.code;
      return `
        <button type="button" class="latency-row${isSelected ? ' selected' : ''}" role="radio" aria-checked="${isSelected}" data-region-pick="${r.code}">
          <div class="lat-meta">
            <span class="lat-name">${r.label}</span>
            <span class="lat-code mono-num">${r.code}${isSelected ? ' · Selected' : ''}</span>
            <div class="lat-bar-track"><div class="lat-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <span class="lat-ms mono-num">${r.ms} ms</span>
        </button>`;
    }).join('');

    listEl.querySelectorAll('[data-region-pick]').forEach((row) => {
      row.addEventListener('click', () => {
        state.region = row.getAttribute('data-region-pick');
        saveState();
        playTone(600, 0.04);
        renderLatencyBenchmark();
        renderDeployBar();
        runCliStream(activeCmdKey);
        showToast(`Pinned deployment edge: ${state.region}`);
      });
    });

    if (fastestEl) {
      fastestEl.innerHTML = `Lowest latency: <strong class="mono-num">${fastest.code} (${fastest.ms} ms)</strong>`;
    }
  }

  const runPingBtn = document.getElementById('runPingBtn');
  if (runPingBtn) {
    runPingBtn.addEventListener('click', () => {
      playTone(480, 0.05);
      renderLatencyBenchmark();
      showToast('Re-benchmarked all 5 edge regions.');
    });
  }

  // Stage 1: Sandbox Form
  const demoForm = document.getElementById('demoForm');
  if (demoForm) {
    demoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('demoName').value.trim();
      const company = document.getElementById('demoCompany').value.trim();
      const email = document.getElementById('demoEmail').value.trim();
      const fb = document.getElementById('demoFeedback');
      if (!name || !company || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fb.textContent = 'Enter your name, team, and a valid work email.';
        fb.className = 'form-feedback err';
        playTone(220, 0.08, 'sawtooth');
        return;
      }
      fb.textContent = `Sandbox provisioned for ${company} in ${state.region}. Credentials sent to ${email}.`;
      fb.className = 'form-feedback ok';
      playTone(760, 0.07);
      demoForm.reset();
    });
  }

  // Quick runtime launch buttons on index
  document.querySelectorAll('[data-quick-runtime]').forEach((card) => {
    card.addEventListener('click', () => {
      const rt = card.getAttribute('data-quick-runtime');
      openDeployWizard(rt);
    });
  });

  // Stage 2: Resource & Pricing Calculator
  const calcCpu = document.getElementById('calcCpu');
  const calcRam = document.getElementById('calcRam');
  const calcBw = document.getElementById('calcBw');

  function syncCalculatorUI() {
    if (!calcCpu || !calcRam || !calcBw) return;
    calcCpu.value = String(state.cpu);
    calcRam.value = String(state.ram);
    calcBw.value = String(state.bw);

    const p = computePricing(state.cpu, state.ram, state.bw, state.billing);
    document.getElementById('calcCpuVal').textContent = `${state.cpu} vCPU`;
    document.getElementById('calcRamVal').textContent = `${state.ram} GB`;
    document.getElementById('calcBwVal').textContent = `${state.bw} TB`;

    document.getElementById('calcTierName').textContent = p.tier;
    document.getElementById('calcTierDesc').textContent = p.desc;
    document.getElementById('calcTotalPrice').textContent = `$${p.total}`;
    document.getElementById('calcCadence').textContent = state.billing === 'annual' ? '/ month · billed annually (-20%)' : '/ month · billed monthly';
    document.getElementById('bCpuText').textContent = `${state.cpu} vCPU`;
    document.getElementById('bRamText').textContent = `${state.ram} GB`;
    document.getElementById('bBwText').textContent = `${state.bw} TB`;
    document.getElementById('bCpuCost').textContent = `$${p.cpuCost}`;
    document.getElementById('bRamCost').textContent = `$${p.ramCost}`;
    document.getElementById('bBwCost').textContent = `$${p.bwCost}`;
    document.getElementById('calcRegionReadout').textContent = state.region;

    document.querySelectorAll('.bill-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.bill === state.billing);
    });
    document.querySelectorAll('.p-val').forEach((el) => {
      el.textContent = state.billing === 'annual' ? el.dataset.annual : el.dataset.monthly;
    });
    document.querySelectorAll('[data-tier-card]').forEach((card) => {
      card.classList.toggle('recommended', card.getAttribute('data-tier-card') === p.tier);
    });
    renderDeployBar();
  }

  if (calcCpu && calcRam && calcBw) {
    const onSlider = () => {
      state.cpu = Number(calcCpu.value);
      state.ram = Number(calcRam.value);
      state.bw = Number(calcBw.value);
      saveState();
      playTone(460 + state.cpu * 3, 0.025);
      syncCalculatorUI();
    };
    calcCpu.addEventListener('input', onSlider);
    calcRam.addEventListener('input', onSlider);
    calcBw.addEventListener('input', onSlider);

    document.querySelectorAll('.bill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.billing = btn.dataset.bill || 'monthly';
        saveState();
        playTone(580, 0.04);
        syncCalculatorUI();
      });
    });

    const PRESETS = {
      hobby: { cpu: 2, ram: 4, bw: 1 },
      pro: { cpu: 8, ram: 16, bw: 2 },
      enterprise: { cpu: 32, ram: 128, bw: 12 }
    };
    document.querySelectorAll('[data-preset], [data-select-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.preset || btn.dataset.selectTier;
        if (!PRESETS[key]) return;
        state.cpu = PRESETS[key].cpu;
        state.ram = PRESETS[key].ram;
        state.bw = PRESETS[key].bw;
        saveState();
        playTone(660, 0.05);
        syncCalculatorUI();
        showToast(`Applied ${key} cluster sizing preset.`);
      });
    });

    syncCalculatorUI();
  }

  // Stage 3: Interactive API & SDK Sandbox + Searchable Docs Sidebar
  const sdkCodeBox = document.getElementById('sdkCodeBox');
  const apiResponseBox = document.getElementById('apiResponseBox');
  const apiEndpointSelect = document.getElementById('apiEndpointSelect');
  let activeSdk = 'node';

  function buildSdkSnippet(lang, endpoint) {
    const region = state.region;
    const cpu = state.cpu;
    const ram = state.ram;
    const map = {
      node: {
        file: 'loruki-client.mjs',
        deploy: `import { Loruki } from '@loruki/sdk';\n\nconst client = new Loruki({ token: process.env.LORUKI_TOKEN });\nconst rollout = await client.deployments.create({\n  service: 'checkout-api',\n  region: '${region}',\n  compute: { vcpu: ${cpu}, ramGb: ${ram} }\n});\nconsole.log(rollout.url);`,
        scale: `import { Loruki } from '@loruki/sdk';\n\nconst client = new Loruki({ token: process.env.LORUKI_TOKEN });\nconst cluster = await client.clusters.scale({\n  region: '${region}',\n  vcpu: ${cpu},\n  ramGb: ${ram},\n  replicas: 4\n});`,
        regions: `import { Loruki } from '@loruki/sdk';\n\nconst client = new Loruki({ token: process.env.LORUKI_TOKEN });\nconst health = await client.regions.health({ preferred: '${region}' });`
      },
      python: {
        file: 'deploy.py',
        deploy: `from loruki import LorukiClient\n\nclient = LorukiClient()\nrollout = client.deployments.create(\n    service="checkout-api",\n    region="${region}",\n    vcpu=${cpu},\n    ram_gb=${ram}\n)\nprint(rollout.url)`,
        scale: `from loruki import LorukiClient\n\nclient = LorukiClient()\nclient.clusters.scale(region="${region}", vcpu=${cpu}, ram_gb=${ram}, replicas=4)`,
        regions: `from loruki import LorukiClient\n\nclient = LorukiClient()\nprint(client.regions.health(preferred="${region}"))`
      },
      go: {
        file: 'main.go',
        deploy: `package main\n\nimport "github.com/loruki/sdk-go"\n\nfunc main() {\n\tc := loruki.NewClient()\n\tc.Deployments.Create(loruki.DeploySpec{\n\t\tService: "checkout-api",\n\t\tRegion:  "${region}",\n\t\tVCPU:    ${cpu},\n\t\tRamGB:   ${ram},\n\t})\n}`,
        scale: `c.Clusters.Scale(loruki.ScaleSpec{\n\tRegion:   "${region}",\n\tVCPU:     ${cpu},\n\tRamGB:    ${ram},\n\tReplicas: 4,\n})`,
        regions: `health, _ := c.Regions.Health("${region}")\nfmt.Println(health.ActivePops)`
      },
      rust: {
        file: 'src/main.rs',
        deploy: `use loruki_sdk::{Client, DeployRequest};\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std::error::Error>> {\n    let client = Client::from_env()?;\n    let res = client.deploy(DeployRequest::new("checkout-api", "${region}")\n        .compute(${cpu}, ${ram})).await?;\n    println!("{}", res.url);\n    Ok(())\n}`,
        scale: `client.scale_cluster("${region}", ${cpu}, ${ram}, 4).await?;`,
        regions: `let status = client.region_health("${region}").await?;\nprintln!("{:?}", status);`
      }
    };
    return { file: map[lang].file, code: map[lang][endpoint] };
  }

  function renderSdkSandbox() {
    if (!sdkCodeBox || !apiEndpointSelect) return;
    const ep = apiEndpointSelect.value;
    const snippet = buildSdkSnippet(activeSdk, ep);
    sdkCodeBox.textContent = snippet.code;
    const fileLabel = document.getElementById('sdkFileLabel');
    if (fileLabel) fileLabel.textContent = snippet.file;
  }

  if (sdkCodeBox && apiEndpointSelect) {
    document.querySelectorAll('.seg-btn[data-sdk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.seg-btn[data-sdk]').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        activeSdk = btn.dataset.sdk || 'node';
        playTone(540, 0.04);
        renderSdkSandbox();
      });
    });

    apiEndpointSelect.addEventListener('change', () => {
      playTone(500, 0.04);
      renderSdkSandbox();
    });

    document.getElementById('copySdkBtn')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(sdkCodeBox.textContent).catch(() => {});
      playTone(680, 0.05);
      showToast('Copied SDK snippet to clipboard.');
    });

    document.getElementById('runApiBtn')?.addEventListener('click', () => {
      const ep = apiEndpointSelect.value;
      const statusLabel = document.getElementById('apiStatusLabel');
      const pricing = computePricing(state.cpu, state.ram, state.bw, state.billing);
      const latency = 14 + Math.floor(Math.random() * 19);
      const payloads = {
        deploy: {
          status: 'deployed',
          deploymentId: 'dep_' + Math.random().toString(36).slice(2, 9),
          region: state.region,
          compute: { vcpu: state.cpu, ramGb: state.ram, bandwidthTb: state.bw },
          recommendedTier: pricing.tier,
          url: `https://checkout-api.${state.region}.loruki.run`
        },
        scale: {
          status: 'scaled',
          region: state.region,
          activeReplicas: 4,
          allocatedPool: `${state.cpu} vCPU / ${state.ram} GB`,
          estimatedMonthlyUsd: pricing.total
        },
        regions: {
          preferredRegion: state.region,
          healthyPops: 34,
          globalSla: '99.99%',
          medianCutoverMs: 1850
        }
      };
      if (statusLabel) statusLabel.textContent = `200 OK · ${latency} ms`;
      if (apiResponseBox) apiResponseBox.textContent = JSON.stringify(payloads[ep], null, 2);
      playTone(720, 0.06);
      showToast(`Executed ${ep.toUpperCase()} request (${latency} ms).`);
    });

    renderSdkSandbox();
  }

  // Docs Search Filter
  const docsSearchInput = document.getElementById('docsSearchInput');
  if (docsSearchInput) {
    docsSearchInput.addEventListener('input', () => {
      const q = docsSearchInput.value.trim().toLowerCase();
      let visible = 0;
      document.querySelectorAll('.doc-section').forEach((sec) => {
        const text = (sec.textContent + ' ' + (sec.dataset.keywords || '')).toLowerCase();
        const show = !q || text.includes(q);
        sec.hidden = !show;
        if (show) visible++;
      });
      const emptyEl = document.getElementById('docsEmptyState');
      if (emptyEl) emptyEl.hidden = visible > 0;
    });
  }

  // Copy buttons on Docs
  document.querySelectorAll('.copy-code').forEach((btn) => {
    btn.addEventListener('click', () => {
      const txt = btn.getAttribute('data-copy') || '';
      navigator.clipboard?.writeText(txt).catch(() => {});
      playTone(640, 0.04);
      showToast('Copied CLI command.');
    });
  });

  // Stage 4: Deploy Wizard Modal (Shared Across All Pages)
  const deployModal = document.getElementById('deployModal');
  const deployWizardForm = document.getElementById('deployWizardForm');
  let wizStep = 1;

  function setWizardStep(step) {
    wizStep = step;
    document.querySelectorAll('[data-step-ind]').forEach((el) => {
      el.classList.toggle('active', Number(el.getAttribute('data-step-ind')) === step);
    });
    document.querySelectorAll('[data-step-panel]').forEach((panel) => {
      panel.classList.toggle('active', Number(panel.getAttribute('data-step-panel')) === step);
    });
  }

  function openDeployWizard(presetRuntime) {
    if (!deployModal) return;
    const pricing = computePricing(state.cpu, state.ram, state.bw, state.billing);
    const regionSel = document.getElementById('wizRegion');
    const rtSel = document.getElementById('wizRuntime');
    if (regionSel) regionSel.value = state.region;
    if (rtSel && presetRuntime) {
      const match = [...rtSel.options].find((o) => o.value === presetRuntime);
      if (match) rtSel.value = presetRuntime;
    }
    const specComp = document.getElementById('wizSpecCompute');
    const specBw = document.getElementById('wizSpecBw');
    const specTier = document.getElementById('wizSpecTier');
    if (specComp) specComp.textContent = `${state.cpu} vCPU · ${state.ram} GB RAM`;
    if (specBw) specBw.textContent = `${state.bw} TB / mo`;
    if (specTier) specTier.textContent = `${pricing.tier} ($${pricing.total}/mo)`;

    setWizardStep(1);
    deployModal.hidden = false;
    playTone(540, 0.05);
    document.getElementById('wizServiceName')?.focus();
  }

  function closeDeployWizard() {
    if (!deployModal) return;
    deployModal.hidden = true;
    playTone(380, 0.04);
  }

  document.querySelectorAll('[data-open-deploy]').forEach((btn) => {
    btn.addEventListener('click', () => openDeployWizard());
  });
  document.querySelectorAll('[data-close-deploy]').forEach((btn) => {
    btn.addEventListener('click', closeDeployWizard);
  });
  document.querySelectorAll('[data-wiz-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nameInput = document.getElementById('wizServiceName');
      if (wizStep === 1 && nameInput && !nameInput.value.trim()) {
        nameInput.value = 'edge-service-' + (state.deployments.length + 1);
      }
      playTone(580, 0.04);
      setWizardStep(Number(btn.getAttribute('data-wiz-next')));
    });
  });
  document.querySelectorAll('[data-wiz-prev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTone(440, 0.04);
      setWizardStep(Number(btn.getAttribute('data-wiz-prev')));
    });
  });

  if (deployWizardForm) {
    deployWizardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('wizServiceName').value.trim() || 'edge-service').toLowerCase().replace(/[^a-z0-9-]/g, '-');
      const runtime = document.getElementById('wizRuntime').value;
      const region = document.getElementById('wizRegion').value;
      state.region = region;
      const pricing = computePricing(state.cpu, state.ram, state.bw, state.billing);

      setWizardStep(3);
      const logEl = document.getElementById('wizDeployLog');
      const doneBtn = document.getElementById('wizDoneBtn');
      if (doneBtn) {
        doneBtn.disabled = true;
        doneBtn.textContent = 'Streaming Deployment…';
      }
      if (logEl) logEl.textContent = '';

      const lines = [
        `→ Cloning repository for ${name} (${runtime})…`,
        `→ Compiling microVM image (${state.cpu} vCPU / ${state.ram} GB)…`,
        `→ Publishing to primary region ${region}…`,
        `✓ TLS certificate issued for https://${name}.loruki.run`,
        `✓ Deployment LIVE on ${pricing.tier}!`
      ];

      lines.forEach((line, i) => {
        setTimeout(() => {
          if (logEl) logEl.textContent += (i > 0 ? '\n' : '') + line;
          playTone(520 + i * 70, 0.04);
          if (i === lines.length - 1) {
            state.deployments.unshift({
              id: 'svc-' + Date.now(),
              name,
              runtime,
              region,
              tier: pricing.tier,
              status: 'Live'
            });
            saveState();
            renderDeployBar();
            if (doneBtn) {
              doneBtn.disabled = false;
              doneBtn.textContent = 'Done · View in Active Services';
              doneBtn.onclick = () => {
                closeDeployWizard();
                showToast(`${name} is now live in ${region}.`);
              };
            }
          }
        }, i * 260);
      });
    });
  }

  // Global keyboard shortcuts (Esc closes modal, M toggles sound)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && deployModal && !deployModal.hidden) closeDeployWizard();
    if (e.key.toLowerCase() === 'm' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      state.sfxEnabled = !state.sfxEnabled;
      saveState();
      renderDeployBar();
      showToast(state.sfxEnabled ? 'Sound enabled' : 'Sound muted');
    }
  });

  // Init
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  renderDeployBar();
  renderLatencyBenchmark();
  runCliStream('init');
})();

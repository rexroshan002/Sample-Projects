(function () {
  'use strict';

  const STORAGE_KEY = 'travel_coverflow_atlas_v3';

  const DESTINATIONS = [
    {
      id: 'kyoto',
      city: 'Kyoto, Japan',
      region: 'EAST ASIA',
      coords: '35.0116° N · 135.7681° E',
      tagline: 'Cedar shrines, dawn lantern alleys, and Uji matcha terraces.',
      accent: '#f472b6',
      skyTop: '#2e1065',
      skyBot: '#be185d',
      mountain: '#1e1b4b',
      flight: 880,
      nightly: 210,
      currency: 'JPY (¥)',
      visa: '90-Day Visa-Free',
      bestMonths: 'Mar–May · Oct–Nov',
      weather: { Spring: '18°C Sakura', Summer: '31°C Humid', Autumn: '19°C Maple', Winter: '6°C Crisp' },
      waypoints: ['Fushimi Inari Dawn Ridge', 'Arashiyama Bamboo Grove', 'Philosopher’s Path Canal'],
    },
    {
      id: 'reykjavik',
      city: 'Reykjavik, Iceland',
      region: 'NORTH ATLANTIC',
      coords: '64.1466° N · 21.9426° W',
      tagline: 'Geothermal lagoons, basalt cliffs, and aurora borealis skies.',
      accent: '#34d399',
      skyTop: '#064e3b',
      skyBot: '#0f766e',
      mountain: '#0f172a',
      flight: 640,
      nightly: 245,
      currency: 'ISK (kr)',
      visa: 'Schengen 90 Days',
      bestMonths: 'Feb–Mar · Sep–Oct',
      weather: { Spring: '5°C Clear', Summer: '13°C Midnight Sun', Autumn: '6°C Aurora', Winter: '0°C Snow' },
      waypoints: ['Reynisfjara Black Sand Beach', 'Sky Lagoon Geothermal Edge', 'Thingvellir Rift Valley'],
    },
    {
      id: 'amalfi',
      city: 'Amalfi Coast, Italy',
      region: 'MEDITERRANEAN',
      coords: '40.6340° N · 14.6027° E',
      tagline: 'Cliffside lemon groves suspended above Tyrrhenian cobalt water.',
      accent: '#fbbf24',
      skyTop: '#0c4a6e',
      skyBot: '#f59e0b',
      mountain: '#1e293b',
      flight: 720,
      nightly: 290,
      currency: 'EUR (€)',
      visa: 'Schengen 90 Days',
      bestMonths: 'May–Jun · Sep–Oct',
      weather: { Spring: '21°C Breeze', Summer: '30°C Sunny', Autumn: '23°C Warm Sea', Winter: '13°C Mild' },
      waypoints: ['Path of the Gods Ridge Trail', 'Ravello Villa Cimbrone', 'Positano Marina Steps'],
    },
    {
      id: 'banff',
      city: 'Banff, Canada',
      region: 'ROCKY MOUNTAINS',
      coords: '51.1784° N · 115.5708° W',
      tagline: 'Glacial turquoise lakes framed by limestone alpine spires.',
      accent: '#38bdf8',
      skyTop: '#0f172a',
      skyBot: '#0284c7',
      mountain: '#1e293b',
      flight: 510,
      nightly: 230,
      currency: 'CAD ($)',
      visa: 'eTA Online',
      bestMonths: 'Jun–Sep · Jan–Feb',
      weather: { Spring: '9°C Thaw', Summer: '22°C Alpine', Autumn: '10°C Larch Gold', Winter: '-8°C Powder' },
      waypoints: ['Moraine Lake Sunrise Rockpile', 'Icefields Parkway Overlook', 'Johnston Canyon Falls'],
    },
    {
      id: 'santorini',
      city: 'Santorini, Greece',
      region: 'AEGEAN SEA',
      coords: '36.3932° N · 25.4615° E',
      tagline: 'Volcanic caldera rim villages bathed in late-afternoon apricot light.',
      accent: '#fb923c',
      skyTop: '#1e3a8a',
      skyBot: '#ea580c',
      mountain: '#1e1b4b',
      flight: 760,
      nightly: 265,
      currency: 'EUR (€)',
      visa: 'Schengen 90 Days',
      bestMonths: 'Apr–Jun · Sep–Oct',
      weather: { Spring: '20°C Mild', Summer: '29°C Meltemi', Autumn: '24°C Calm', Winter: '14°C Quiet' },
      waypoints: ['Fira to Oia Caldera Walk', 'Amoudi Bay Cliff Swim', 'Akrotiri Lighthouse Sunset'],
    },
    {
      id: 'queenstown',
      city: 'Queenstown, NZ',
      region: 'SOUTH ISLAND',
      coords: '45.0312° S · 168.6626° E',
      tagline: 'Fjordland peaks mirroring across Lake Wakatipu’s deep alpine basin.',
      accent: '#a78bfa',
      skyTop: '#1e1b4b',
      skyBot: '#6d28d9',
      mountain: '#0f172a',
      flight: 1120,
      nightly: 225,
      currency: 'NZD ($)',
      visa: 'NZeTA Required',
      bestMonths: 'Nov–Mar · Jul–Aug',
      weather: { Spring: '14°C Bloom', Summer: '23°C Long Days', Autumn: '15°C Golden', Winter: '5°C Ski' },
      waypoints: ['Milford Sound Boat Crossing', 'Ben Lomond Alpine Saddle', 'Glenorchy Wharf Mist'],
    },
  ];

  function makeArtSVG(d) {
    return `<svg viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="sky-${d.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${d.skyTop}"/>
          <stop offset="100%" stop-color="${d.skyBot}"/>
        </linearGradient>
      </defs>
      <rect width="320" height="260" fill="url(#sky-${d.id})"/>
      <circle cx="242" cy="64" r="28" fill="${d.accent}" opacity="0.88"/>
      <path d="M0 190 L78 122 L152 174 L228 106 L320 176 L320 260 L0 260 Z" fill="${d.mountain}" opacity="0.82"/>
      <path d="M0 218 L112 162 L198 202 L276 156 L320 196 L320 260 L0 260 Z" fill="#090c12" opacity="0.92"/>
      <text x="16" y="28" fill="#ffffff" opacity="0.78" font-family="monospace" font-size="10">${d.region}</text>
    </svg>`;
  }

  const defaults = { activeIdx: 0, muted: false, route: [{ id: 'kyoto', nights: 4 }] };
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

  let audioCtx = null;
  function playTick(freq = 440) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.055);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.055);
    } catch {
      // ignore
    }
  }

  // DOM References
  const coverflowViewport = document.getElementById('coverflowViewport');
  const coverflowTrack = document.getElementById('coverflowTrack');
  const dotRail = document.getElementById('dotRail');
  const activeCoords = document.getElementById('activeCoords');
  const activeCity = document.getElementById('activeCity');
  const activeTagline = document.getElementById('activeTagline');
  const prevDest = document.getElementById('prevDest');
  const nextDest = document.getElementById('nextDest');
  const openGuideBtn = document.getElementById('openGuideBtn');
  const toggleRouteBtn = document.getElementById('toggleRouteBtn');
  const plannerOpenBtn = document.getElementById('plannerOpenBtn');
  const routeCount = document.getElementById('routeCount');
  const sfxToggle = document.getElementById('sfxToggle');

  // Guide Drawer
  const guideDrawer = document.getElementById('guideDrawer');
  const closeGuideBtn = document.getElementById('closeGuideBtn');
  const guideRegion = document.getElementById('guideRegion');
  const guideTitle = document.getElementById('guideTitle');
  const guideTelemetry = document.getElementById('guideTelemetry');
  const seasonGrid = document.getElementById('seasonGrid');
  const waypointList = document.getElementById('waypointList');
  const guideRouteBtn = document.getElementById('guideRouteBtn');

  // Planner Drawer
  const plannerDrawer = document.getElementById('plannerDrawer');
  const closePlannerBtn = document.getElementById('closePlannerBtn');
  const planStops = document.getElementById('planStops');
  const planNights = document.getElementById('planNights');
  const planTotal = document.getElementById('planTotal');
  const routeList = document.getElementById('routeList');
  const exportRouteBtn = document.getElementById('exportRouteBtn');
  const clearRouteBtn = document.getElementById('clearRouteBtn');
  const toast = document.getElementById('toast');

  let toastTimer = null;
  let dragStartX = null;
  let wheelLock = false;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function buildCards() {
    coverflowTrack.innerHTML = '';
    dotRail.innerHTML = '';
    DESTINATIONS.forEach((d, idx) => {
      const card = document.createElement('article');
      card.className = 'cf-card';
      card.innerHTML = `
        <div class="cf-art">${makeArtSVG(d)}</div>
        <div class="cf-caption">
          <div>
            <strong>${d.city}</strong>
            <small class="mono">${d.bestMonths}</small>
          </div>
          <span class="mono cf-price">$${d.nightly}/nt</span>
        </div>
      `;
      card.addEventListener('click', () => {
        if (idx === state.activeIdx) openGuide();
        else goTo(idx);
      });
      coverflowTrack.appendChild(card);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot-btn';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', d.city);
      dot.addEventListener('click', () => goTo(idx));
      dotRail.appendChild(dot);
    });
  }

  function renderCoverflow() {
    const active = DESTINATIONS[state.activeIdx];
    document.documentElement.style.setProperty('--dest-accent', active.accent);
    activeCoords.textContent = active.coords;
    activeCity.textContent = active.city;
    activeTagline.textContent = active.tagline;

    Array.from(coverflowTrack.children).forEach((card, i) => {
      let offset = i - state.activeIdx;
      const half = Math.floor(DESTINATIONS.length / 2);
      if (offset > half) offset -= DESTINATIONS.length;
      if (offset < -half) offset += DESTINATIONS.length;

      const abs = Math.abs(offset);
      const tx = offset * 215;
      const tz = -abs * 135;
      const ry = offset * -28;
      const sc = Math.max(0.72, 1 - abs * 0.12);
      card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      card.style.opacity = abs > 2 ? '0' : String(Math.max(0.32, 1 - abs * 0.28));
      card.style.zIndex = String(20 - abs);
      card.classList.toggle('is-active', offset === 0);
    });

    Array.from(dotRail.children).forEach((dot, i) => {
      dot.classList.toggle('is-active', i === state.activeIdx);
      dot.setAttribute('aria-selected', String(i === state.activeIdx));
    });

    syncRouteButtons();
  }

  function syncRouteButtons() {
    const active = DESTINATIONS[state.activeIdx];
    const inRoute = state.route.some((r) => r.id === active.id);
    routeCount.textContent = String(state.route.length);
    const label = inRoute ? 'Remove Stop from Trip Planner' : 'Add Stop to Trip Planner';
    toggleRouteBtn.textContent = label;
    guideRouteBtn.textContent = label;
  }

  function goTo(idx) {
    state.activeIdx = (idx + DESTINATIONS.length) % DESTINATIONS.length;
    saveState();
    renderCoverflow();
    playTick(360 + state.activeIdx * 45);
  }

  function openGuide() {
    const d = DESTINATIONS[state.activeIdx];
    guideRegion.textContent = `${d.region} · FIELD GUIDE`;
    guideTitle.textContent = d.city;

    guideTelemetry.innerHTML = `
      <div class="tel-cell"><span>CURRENCY</span><strong>${d.currency}</strong></div>
      <div class="tel-cell"><span>VISA POLICY</span><strong>${d.visa}</strong></div>
      <div class="tel-cell"><span>EST. FLIGHT</span><strong>$${d.flight}</strong></div>
      <div class="tel-cell"><span>BOUTIQUE STAY</span><strong>$${d.nightly}/night</strong></div>
    `;

    seasonGrid.innerHTML = '';
    Object.entries(d.weather).forEach(([k, v]) => {
      const cell = document.createElement('div');
      cell.className = 'tel-cell';
      cell.innerHTML = `<span>${k.toUpperCase()}</span><strong>${v}</strong>`;
      seasonGrid.appendChild(cell);
    });

    waypointList.innerHTML = '';
    d.waypoints.forEach((wp) => {
      const li = document.createElement('li');
      li.textContent = wp;
      waypointList.appendChild(li);
    });

    syncRouteButtons();
    guideDrawer.hidden = false;
    closeGuideBtn.focus();
  }

  function toggleStop(id) {
    const idx = state.route.findIndex((r) => r.id === id);
    const dest = DESTINATIONS.find((d) => d.id === id);
    if (idx >= 0) {
      state.route.splice(idx, 1);
      showToast(`Removed ${dest.city} from route`);
    } else {
      state.route.push({ id, nights: 3 });
      showToast(`Added ${dest.city} (3 nights) to route`);
    }
    saveState();
    syncRouteButtons();
    renderPlanner();
    playTick(540);
  }

  function renderPlanner() {
    routeList.innerHTML = '';
    let nightsSum = 0;
    let totalCost = 0;

    if (state.route.length === 0) {
      routeList.innerHTML = '<p class="mono" style="font-size:0.8rem;color:#94a3b8;">No stops added yet. Bookmark cities from the 3D Coverflow.</p>';
    } else {
      state.route.forEach((stop) => {
        const d = DESTINATIONS.find((x) => x.id === stop.id);
        if (!d) return;
        const stopCost = d.flight + d.nightly * stop.nights;
        nightsSum += stop.nights;
        totalCost += stopCost;

        const row = document.createElement('div');
        row.className = 'route-item';
        row.innerHTML = `
          <div>
            <strong>${d.city}</strong>
            <small class="mono">$${d.flight} flight + ${stop.nights}nt × $${d.nightly} = $${stopCost.toLocaleString()}</small>
          </div>
          <div class="night-ctrl mono">
            <button type="button" class="night-btn" data-delta="-1" aria-label="Fewer nights">−</button>
            <span>${stop.nights}n</span>
            <button type="button" class="night-btn" data-delta="1" aria-label="More nights">+</button>
          </div>
        `;
        row.querySelectorAll('.night-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = stop.nights + Number(btn.dataset.delta);
            if (next <= 0) {
              toggleStop(stop.id);
            } else {
              stop.nights = Math.min(14, next);
              saveState();
              renderPlanner();
              playTick(480);
            }
          });
        });
        routeList.appendChild(row);
      });
    }

    planStops.textContent = `${state.route.length} Cit${state.route.length === 1 ? 'y' : 'ies'}`;
    planNights.textContent = `${nightsSum} Nights`;
    planTotal.textContent = `$${totalCost.toLocaleString()}`;
  }

  // Controls
  prevDest.addEventListener('click', () => goTo(state.activeIdx - 1));
  nextDest.addEventListener('click', () => goTo(state.activeIdx + 1));
  openGuideBtn.addEventListener('click', openGuide);
  closeGuideBtn.addEventListener('click', () => (guideDrawer.hidden = true));
  guideDrawer.addEventListener('click', (e) => {
    if (e.target === guideDrawer) guideDrawer.hidden = true;
  });

  toggleRouteBtn.addEventListener('click', () => toggleStop(DESTINATIONS[state.activeIdx].id));
  guideRouteBtn.addEventListener('click', () => toggleStop(DESTINATIONS[state.activeIdx].id));

  plannerOpenBtn.addEventListener('click', () => {
    renderPlanner();
    plannerDrawer.hidden = false;
    closePlannerBtn.focus();
  });
  closePlannerBtn.addEventListener('click', () => (plannerDrawer.hidden = true));
  plannerDrawer.addEventListener('click', (e) => {
    if (e.target === plannerDrawer) plannerDrawer.hidden = true;
  });

  clearRouteBtn.addEventListener('click', () => {
    state.route = [];
    saveState();
    syncRouteButtons();
    renderPlanner();
    showToast('Trip route cleared');
  });

  exportRouteBtn.addEventListener('click', () => {
    if (state.route.length === 0) {
      showToast('Add at least one destination before exporting');
      return;
    }
    const lines = ['ATLAS 3D MULTI-STOP TRIP ITINERARY', '=================================='];
    let sum = 0;
    state.route.forEach((s, idx) => {
      const d = DESTINATIONS.find((x) => x.id === s.id);
      if (!d) return;
      const cost = d.flight + d.nightly * s.nights;
      sum += cost;
      lines.push(`${idx + 1}. ${d.city} — ${s.nights} nights ($${cost.toLocaleString()} est.) · Visa: ${d.visa}`);
    });
    lines.push('', `Estimated Total Budget: $${sum.toLocaleString()}`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atlas-trip-route.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Trip itinerary exported');
  });

  function syncAudioUI() {
    sfxToggle.setAttribute('aria-pressed', String(state.muted));
    sfxToggle.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }

  sfxToggle.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playTick(440);
  });

  // Drag & Wheel
  coverflowViewport.addEventListener('pointerdown', (e) => {
    dragStartX = e.clientX;
  });
  window.addEventListener('pointerup', (e) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = null;
    if (Math.abs(dx) > 42) goTo(state.activeIdx + (dx < 0 ? 1 : -1));
  });

  coverflowViewport.addEventListener(
    'wheel',
    (e) => {
      if (wheelLock) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 24) return;
      e.preventDefault();
      wheelLock = true;
      goTo(state.activeIdx + (delta > 0 ? 1 : -1));
      setTimeout(() => (wheelLock = false), 320);
    },
    { passive: false }
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      guideDrawer.hidden = true;
      plannerDrawer.hidden = true;
      return;
    }
    if (e.key === 'ArrowRight') goTo(state.activeIdx + 1);
    else if (e.key === 'ArrowLeft') goTo(state.activeIdx - 1);
    else if (e.key.toLowerCase() === 'm') sfxToggle.click();
  });

  buildCards();
  syncAudioUI();
  renderCoverflow();
})();
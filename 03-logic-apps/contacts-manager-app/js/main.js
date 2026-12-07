(function () {
  'use strict';

  const STORAGE_KEY = 'pulse_crm_contacts_v3';

  const SEED_CONTACTS = [
    {
      id: 'ct-1',
      name: 'Ananya Verma',
      role: 'VP Engineering',
      company: 'Helios Cloud',
      email: 'ananya@helios.dev',
      phone: '+91 98450 22190',
      tags: ['Engineering', 'VIP'],
      favorite: true,
      notes: [{ at: '2026-11-28', text: 'Reviewed Q1 design-system migration roadmap.' }],
    },
    {
      id: 'ct-2',
      name: 'Carlos Mendez',
      role: 'Design Director',
      company: 'Studio Norte',
      email: 'carlos@studionorte.co',
      phone: '+1 415 555 0194',
      tags: ['Design', 'Client'],
      favorite: true,
      notes: [{ at: '2026-12-01', text: 'Approved brand typography & motion tokens.' }],
    },
    {
      id: 'ct-3',
      name: 'Elena Rostova',
      role: 'Staff Frontend Architect',
      company: 'Lattice Systems',
      email: 'elena@lattice.io',
      phone: '+44 20 7946 0821',
      tags: ['Engineering'],
      favorite: false,
      notes: [{ at: '2026-11-19', text: 'Shared Web Audio DSP latency benchmarks.' }],
    },
    {
      id: 'ct-4',
      name: 'Kenji Takahashi',
      role: 'Head of Product',
      company: 'Koto Labs',
      email: 'kenji@kotolabs.jp',
      phone: '+81 3 5555 0142',
      tags: ['Client', 'VIP'],
      favorite: false,
      notes: [{ at: '2026-12-03', text: 'Requested multi-currency checkout prototype.' }],
    },
    {
      id: 'ct-5',
      name: 'Nadia Al-Mansoor',
      role: 'Principal Product Designer',
      company: 'Meridian UX',
      email: 'nadia@meridian.design',
      phone: '+971 50 555 0188',
      tags: ['Design'],
      favorite: false,
      notes: [],
    },
    {
      id: 'ct-6',
      name: 'Rohan Kulkarni',
      role: 'Solutions Architect',
      company: 'Verve Infra',
      email: 'rohan@verveinfra.in',
      phone: '+91 98201 44510',
      tags: ['Engineering', 'Client'],
      favorite: false,
      notes: [],
    },
  ];

  const defaults = { activeTag: 'all', muted: false, contacts: SEED_CONTACTS };
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaults, ...JSON.parse(raw) } : structuredClone(defaults);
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

  let audioCtx = null;
  function playTick(freq = 460) {
    if (state.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(0.03, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.055);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.055);
    } catch {
      // ignore
    }
  }

  // DOM References
  const filterInput = document.getElementById('filterInput');
  const newContactBtn = document.getElementById('newContactBtn');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const exportJsonBtn = document.getElementById('exportJsonBtn');
  const sfxBtn = document.getElementById('sfxBtn');
  const tagPills = Array.from(document.querySelectorAll('.tag-pill'));
  const bulkBar = document.getElementById('bulkBar');
  const bulkCount = document.getElementById('bulkCount');
  const bulkTagSelect = document.getElementById('bulkTagSelect');
  const bulkApplyTagBtn = document.getElementById('bulkApplyTagBtn');
  const bulkDeleteBtn = document.getElementById('bulkDeleteBtn');
  const directoryList = document.getElementById('directoryList');
  const azRail = document.getElementById('azRail');

  // Drawer
  const contactDrawer = document.getElementById('contactDrawer');
  const drawerTitle = document.getElementById('drawerTitle');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const contactForm = document.getElementById('contactForm');
  const cId = document.getElementById('cId');
  const cName = document.getElementById('cName');
  const cRole = document.getElementById('cRole');
  const cCompany = document.getElementById('cCompany');
  const cEmail = document.getElementById('cEmail');
  const cPhone = document.getElementById('cPhone');
  const cTags = document.getElementById('cTags');
  const cFormErr = document.getElementById('cFormErr');
  const vcardBtn = document.getElementById('vcardBtn');
  const deleteContactBtn = document.getElementById('deleteContactBtn');
  const timelineSection = document.getElementById('timelineSection');
  const noteForm = document.getElementById('noteForm');
  const noteInput = document.getElementById('noteInput');
  const timelineList = document.getElementById('timelineList');

  const undoToast = document.getElementById('undoToast');
  const undoMsg = document.getElementById('undoMsg');
  const undoBtn = document.getElementById('undoBtn');

  let selectedIds = new Set();
  let undoSnapshot = null;
  let undoTimer = null;

  function showToast(msg, snapshot = null) {
    undoSnapshot = snapshot;
    undoMsg.textContent = msg;
    undoBtn.hidden = !snapshot;
    undoToast.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      undoToast.hidden = true;
      undoSnapshot = null;
    }, 5000);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function highlightMatch(text, q) {
    const safe = escapeHtml(text);
    if (!q) return safe;
    const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escQ})`, 'ig'), '<mark>$1</mark>');
  }

  function filteredContacts() {
    const q = filterInput.value.trim().toLowerCase();
    return state.contacts
      .filter((c) => {
        if (state.activeTag === 'favorites' && !c.favorite) return false;
        if (state.activeTag !== 'all' && state.activeTag !== 'favorites' && !c.tags.includes(state.activeTag)) return false;
        if (q && !`${c.name} ${c.role} ${c.company} ${c.email} ${c.tags.join(' ')}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));
  }

  function updateBulkUI() {
    bulkBar.hidden = selectedIds.size === 0;
    bulkCount.textContent = `${selectedIds.size} selected`;
  }

  function renderDirectory() {
    const q = filterInput.value.trim();
    const list = filteredContacts();
    directoryList.innerHTML = '';

    const groups = new Map();
    list.forEach((c) => {
      const letter = (c.name[0] || '#').toUpperCase();
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter).push(c);
    });

    // Build A-Z Rail
    azRail.innerHTML = '';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((ltr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `az-btn${groups.has(ltr) ? ' has-items' : ''}`;
      btn.textContent = ltr;
      btn.disabled = !groups.has(ltr);
      btn.addEventListener('click', () => {
        const target = document.getElementById(`grp-${ltr}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        playTick(520);
      });
      azRail.appendChild(btn);
    });

    if (list.length === 0) {
      directoryList.innerHTML = '<p class="c-sub">No contacts found. Adjust search or add a new contact.</p>';
      return;
    }

    Array.from(groups.keys())
      .sort()
      .forEach((ltr) => {
        const sec = document.createElement('section');
        sec.className = 'letter-group';
        sec.id = `grp-${ltr}`;
        sec.innerHTML = `<div class="letter-head mono">${ltr}</div>`;

        groups.get(ltr).forEach((c) => {
          const initials = c.name
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0] || '')
            .join('')
            .toUpperCase();
          const row = document.createElement('article');
          row.className = 'contact-row';
          row.innerHTML = `
            <input type="checkbox" class="row-check" aria-label="Select ${escapeHtml(c.name)}" ${selectedIds.has(c.id) ? 'checked' : ''}>
            <div class="avatar-circle">${escapeHtml(initials)}</div>
            <div class="c-info">
              <div class="c-name">${highlightMatch(c.name, q)}</div>
              <div class="c-sub">${highlightMatch(`${c.role} · ${c.company}`, q)} · <span class="mono">${highlightMatch(c.email, q)}</span></div>
            </div>
            <div class="c-tags mono">${c.tags.map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('')}</div>
            <button type="button" class="fav-btn${c.favorite ? ' is-fav' : ''}" aria-label="Toggle favorite">★</button>
          `;

          row.querySelector('.row-check').addEventListener('change', (e) => {
            if (e.target.checked) selectedIds.add(c.id);
            else selectedIds.delete(c.id);
            updateBulkUI();
          });

          row.querySelector('.c-info').addEventListener('click', () => openDrawer(c));

          row.querySelector('.fav-btn').addEventListener('click', () => {
            c.favorite = !c.favorite;
            saveState();
            renderDirectory();
            playTick(c.favorite ? 620 : 380);
          });

          sec.appendChild(row);
        });

        directoryList.appendChild(sec);
      });
    updateBulkUI();
  }

  function renderTimeline(contact) {
    timelineList.innerHTML = '';
    const notes = contact.notes || [];
    if (notes.length === 0) {
      timelineList.innerHTML = '<p class="c-sub">No activity notes logged yet.</p>';
      return;
    }
    notes.forEach((n) => {
      const div = document.createElement('div');
      div.className = 'note-item';
      div.innerHTML = `<small class="mono">${escapeHtml(n.at)}</small><div>${escapeHtml(n.text)}</div>`;
      timelineList.appendChild(div);
    });
  }

  function openDrawer(contact = null) {
    cFormErr.textContent = '';
    if (contact) {
      drawerTitle.textContent = contact.name;
      cId.value = contact.id;
      cName.value = contact.name;
      cRole.value = contact.role || '';
      cCompany.value = contact.company || '';
      cEmail.value = contact.email || '';
      cPhone.value = contact.phone || '';
      cTags.value = (contact.tags || []).join(', ');
      vcardBtn.hidden = false;
      deleteContactBtn.hidden = false;
      timelineSection.hidden = false;
      renderTimeline(contact);
    } else {
      drawerTitle.textContent = 'New Contact';
      contactForm.reset();
      cId.value = '';
      vcardBtn.hidden = true;
      deleteContactBtn.hidden = true;
      timelineSection.hidden = true;
    }
    contactDrawer.hidden = false;
    cName.focus();
  }

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = cName.value.trim();
    if (name.length < 2) {
      cFormErr.textContent = 'Full name is required.';
      return;
    }
    const tags = cTags.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const existing = state.contacts.find((c) => c.id === cId.value);
    const record = {
      id: cId.value || `ct-${Date.now().toString(36)}`,
      name,
      role: cRole.value.trim() || 'Contact',
      company: cCompany.value.trim() || 'Independent',
      email: cEmail.value.trim(),
      phone: cPhone.value.trim(),
      tags: tags.length ? tags : ['Client'],
      favorite: existing ? existing.favorite : false,
      notes: existing ? existing.notes : [],
    };
    if (existing) {
      Object.assign(existing, record);
    } else {
      state.contacts.push(record);
    }
    saveState();
    contactDrawer.hidden = true;
    renderDirectory();
    playTick(560);
    showToast(`Saved ${record.name}`);
  });

  noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = noteInput.value.trim();
    const target = state.contacts.find((c) => c.id === cId.value);
    if (!text || !target) return;
    target.notes = target.notes || [];
    target.notes.unshift({ at: new Date().toISOString().slice(0, 10), text });
    saveState();
    noteInput.value = '';
    renderTimeline(target);
    playTick(600);
  });

  vcardBtn.addEventListener('click', () => {
    const c = state.contacts.find((x) => x.id === cId.value);
    if (!c) return;
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${c.name}`,
      `ORG:${c.company}`,
      `TITLE:${c.role}`,
      `EMAIL:${c.email}`,
      `TEL:${c.phone}`,
      'END:VCARD',
    ].join('\r\n');
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.name.toLowerCase().replace(/\s+/g, '-')}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded vCard for ${c.name}`);
  });

  deleteContactBtn.addEventListener('click', () => {
    const snapshot = structuredClone(state.contacts);
    const target = state.contacts.find((x) => x.id === cId.value);
    state.contacts = state.contacts.filter((x) => x.id !== cId.value);
    selectedIds.delete(cId.value);
    saveState();
    contactDrawer.hidden = true;
    renderDirectory();
    showToast(`Deleted ${target ? target.name : 'contact'}`, snapshot);
  });

  // Bulk Actions
  bulkApplyTagBtn.addEventListener('click', () => {
    const tag = bulkTagSelect.value;
    state.contacts.forEach((c) => {
      if (selectedIds.has(c.id) && !c.tags.includes(tag)) c.tags.push(tag);
    });
    saveState();
    renderDirectory();
    showToast(`Applied "${tag}" to ${selectedIds.size} contacts`);
  });

  bulkDeleteBtn.addEventListener('click', () => {
    const snapshot = structuredClone(state.contacts);
    const count = selectedIds.size;
    state.contacts = state.contacts.filter((c) => !selectedIds.has(c.id));
    selectedIds.clear();
    saveState();
    renderDirectory();
    showToast(`Deleted ${count} contacts`, snapshot);
  });

  undoBtn.addEventListener('click', () => {
    if (!undoSnapshot) return;
    state.contacts = undoSnapshot;
    saveState();
    renderDirectory();
    undoToast.hidden = true;
    undoSnapshot = null;
  });

  // Export CSV / JSON
  exportCsvBtn.addEventListener('click', () => {
    const rows = [
      ['Name', 'Role', 'Company', 'Email', 'Phone', 'Tags'],
      ...state.contacts.map((c) => [c.name, c.role, c.company, c.email, c.phone, c.tags.join('|')]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pulse-crm-contacts.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported contacts as CSV');
  });

  exportJsonBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.contacts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pulse-crm-contacts.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported contacts as JSON');
  });

  tagPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.activeTag = pill.dataset.tag;
      tagPills.forEach((p) => {
        p.classList.toggle('is-active', p === pill);
        p.setAttribute('aria-selected', String(p === pill));
      });
      saveState();
      renderDirectory();
      playTick(440);
    });
  });

  filterInput.addEventListener('input', renderDirectory);
  newContactBtn.addEventListener('click', () => openDrawer(null));
  closeDrawerBtn.addEventListener('click', () => (contactDrawer.hidden = true));
  contactDrawer.addEventListener('click', (e) => {
    if (e.target === contactDrawer) contactDrawer.hidden = true;
  });

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }
  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playTick(480);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      contactDrawer.hidden = true;
      return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      filterInput.focus();
    }
  });

  syncAudioUI();
  renderDirectory();
})();
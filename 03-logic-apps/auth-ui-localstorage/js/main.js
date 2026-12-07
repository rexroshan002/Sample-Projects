(function () {
  'use strict';

  const STORAGE_KEY = 'frost_pages_reading_os_v3';

  const SEED_BOOKS = [
    {
      id: 'bk-1',
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      status: 'reading',
      rating: 5,
      page: 412,
      total: 616,
      pace: 24,
      notes: 'Log-structured storage engines and consensus trade-offs remain timeless.',
      updatedAt: Date.now() - 10000,
    },
    {
      id: 'bk-2',
      title: 'The Design of Everyday Things',
      author: 'Don Norman',
      isbn: '978-0465050659',
      status: 'completed',
      rating: 5,
      page: 368,
      total: 368,
      pace: 30,
      notes: 'Signifiers communicate where the action should take place.',
      updatedAt: Date.now() - 40000,
    },
    {
      id: 'bk-3',
      title: 'Crafting Interpreters',
      author: 'Robert Nystrom',
      isbn: '978-0990582939',
      status: 'reading',
      rating: 5,
      page: 280,
      total: 640,
      pace: 20,
      notes: 'Clean Pratt parsing walkthrough with zero hand-waving.',
      updatedAt: Date.now() - 25000,
    },
    {
      id: 'bk-4',
      title: 'A Philosophy of Software Design',
      author: 'John Ousterhout',
      isbn: '978-1732102217',
      status: 'completed',
      rating: 4,
      page: 190,
      total: 190,
      pace: 28,
      notes: 'Deep modules hide complexity behind simple interfaces.',
      updatedAt: Date.now() - 60000,
    },
    {
      id: 'bk-5',
      title: 'Systems Performance (2nd Edition)',
      author: 'Brendan Gregg',
      isbn: '978-0136820154',
      status: 'wishlist',
      rating: 4,
      page: 0,
      total: 928,
      pace: 25,
      notes: 'eBPF flame graphs and kernel observability methodology.',
      updatedAt: Date.now() - 80000,
    },
  ];

  const defaults = {
    status: 'all',
    sort: 'updated',
    view: 'grid',
    goal: 12,
    muted: false,
    books: SEED_BOOKS,
  };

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
  function playCue(freq = 440) {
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
      g.gain.setValueAtTime(0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.065);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.065);
    } catch {
      // ignore
    }
  }

  // DOM References
  const goalSummary = document.getElementById('goalSummary');
  const goalFill = document.getElementById('goalFill');
  const editGoalBtn = document.getElementById('editGoalBtn');
  const addBookBtn = document.getElementById('addBookBtn');
  const exportJsonBtn = document.getElementById('exportJsonBtn');
  const importJsonInput = document.getElementById('importJsonInput');
  const sfxBtn = document.getElementById('sfxBtn');
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const viewBtns = Array.from(document.querySelectorAll('.view-btn'));
  const bookSearch = document.getElementById('bookSearch');
  const sortSelect = document.getElementById('sortSelect');
  const libraryStage = document.getElementById('libraryStage');

  // Drawer
  const bookDrawer = document.getElementById('bookDrawer');
  const drawerHeading = document.getElementById('drawerHeading');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const bookForm = document.getElementById('bookForm');
  const bookId = document.getElementById('bookId');
  const bookTitle = document.getElementById('bookTitle');
  const bookAuthor = document.getElementById('bookAuthor');
  const bookIsbn = document.getElementById('bookIsbn');
  const bookStatus = document.getElementById('bookStatus');
  const bookRating = document.getElementById('bookRating');
  const bookPage = document.getElementById('bookPage');
  const bookTotal = document.getElementById('bookTotal');
  const bookPace = document.getElementById('bookPace');
  const bookNotes = document.getElementById('bookNotes');
  const etaBanner = document.getElementById('etaBanner');
  const bookFormErr = document.getElementById('bookFormErr');
  const deleteBookBtn = document.getElementById('deleteBookBtn');

  // Goal Modal & Undo Toast
  const goalModal = document.getElementById('goalModal');
  const goalTargetInput = document.getElementById('goalTargetInput');
  const saveGoalBtn = document.getElementById('saveGoalBtn');
  const cancelGoalBtn = document.getElementById('cancelGoalBtn');
  const undoToast = document.getElementById('undoToast');
  const undoMsg = document.getElementById('undoMsg');
  const undoRestoreBtn = document.getElementById('undoRestoreBtn');

  let lastDeleted = null;
  let undoTimer = null;

  function showUndo(msg, canUndo = false) {
    undoMsg.textContent = msg;
    undoRestoreBtn.hidden = !canUndo;
    undoToast.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      undoToast.hidden = true;
      lastDeleted = null;
    }, 5000);
  }

  function pctOf(book) {
    if (!book.total) return 0;
    return Math.min(100, Math.round((book.page / book.total) * 100));
  }

  function computeEtaText(page, total, pace) {
    const rem = Math.max(0, total - page);
    if (rem === 0) return 'Completed — 100% finished';
    const days = Math.ceil(rem / Math.max(1, pace));
    const target = new Date(Date.now() + days * 86400 * 1000).toISOString().slice(0, 10);
    return `Completion ETA: ${days} day${days === 1 ? '' : 's'} remaining (est. ${target})`;
  }

  function updateGoalUI() {
    const completed = state.books.filter((b) => b.status === 'completed').length;
    const pct = Math.min(100, Math.round((completed / Math.max(1, state.goal)) * 100));
    goalSummary.textContent = `2026 Goal: ${completed} / ${state.goal} Books (${pct}%)`;
    goalFill.style.width = `${pct}%`;
  }

  function filteredSortedBooks() {
    const q = bookSearch.value.trim().toLowerCase();
    const list = state.books.filter((b) => {
      if (state.status !== 'all' && b.status !== state.status) return false;
      if (q && !`${b.title} ${b.author} ${b.isbn}`.toLowerCase().includes(q)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === 'progress') return pctOf(b) - pctOf(a);
      if (state.sort === 'rating') return b.rating - a.rating;
      if (state.sort === 'title') return a.title.localeCompare(b.title);
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }

  function renderLibrary() {
    updateGoalUI();
    const list = filteredSortedBooks();
    libraryStage.innerHTML = '';

    if (list.length === 0) {
      libraryStage.innerHTML = '<p class="muted">No books match your current filter. Click "+ Add Book" to log one.</p>';
      return;
    }

    if (state.view === 'grid') {
      const grid = document.createElement('div');
      grid.className = 'books-grid';
      list.forEach((b) => {
        const pct = pctOf(b);
        const card = document.createElement('article');
        card.className = 'book-card';
        card.innerHTML = `
          <div class="card-top">
            <span class="mono status-badge ${b.status}">${b.status}</span>
            <span class="stars" aria-label="${b.rating} out of 5 stars">${'★'.repeat(b.rating)}${'☆'.repeat(5 - b.rating)}</span>
          </div>
          <h3>${b.title}</h3>
          <p class="book-author">${b.author} · <span class="mono">${b.isbn || 'No ISBN'}</span></p>
          <div class="prog-wrap mono">
            <div class="prog-row"><span>${b.page} / ${b.total} pp</span><span>${pct}%</span></div>
            <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
          </div>
          ${b.notes ? `<p class="book-quote">“${b.notes}”</p>` : ''}
          <div class="card-actions">
            <button type="button" class="chip-btn" data-edit="${b.id}">Log Pages / Edit</button>
            <button type="button" class="chip-btn" data-bump="${b.id}">+15 pp</button>
          </div>
        `;
        card.querySelector('[data-edit]').addEventListener('click', () => openDrawer(b));
        card.querySelector('[data-bump]').addEventListener('click', () => bumpPages(b.id, 15));
        grid.appendChild(card);
      });
      libraryStage.appendChild(grid);
    } else {
      const wrap = document.createElement('div');
      wrap.className = 'books-table-wrap';
      const table = document.createElement('table');
      table.className = 'books-table';
      table.innerHTML = `
        <thead>
          <tr><th>Title</th><th>Author</th><th>Status</th><th>Progress</th><th>Rating</th><th>Action</th></tr>
        </thead>
        <tbody></tbody>
      `;
      const tbody = table.querySelector('tbody');
      list.forEach((b) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${b.title}</strong></td>
          <td>${b.author}</td>
          <td><span class="mono status-badge ${b.status}">${b.status}</span></td>
          <td class="mono">${b.page}/${b.total} (${pctOf(b)}%)</td>
          <td class="stars">${'★'.repeat(b.rating)}</td>
          <td><button type="button" class="chip-btn" data-edit="${b.id}">Inspect</button></td>
        `;
        tr.querySelector('[data-edit]').addEventListener('click', () => openDrawer(b));
        tbody.appendChild(tr);
      });
      wrap.appendChild(table);
      libraryStage.appendChild(wrap);
    }
  }

  function bumpPages(id, delta) {
    const b = state.books.find((x) => x.id === id);
    if (!b) return;
    b.page = Math.min(b.total, b.page + delta);
    if (b.page >= b.total) b.status = 'completed';
    else if (b.status === 'wishlist') b.status = 'reading';
    b.updatedAt = Date.now();
    saveState();
    renderLibrary();
    playCue(b.status === 'completed' ? 660 : 500);
    showUndo(`Logged +${delta} pages on "${b.title}"`, false);
  }

  function refreshEta() {
    etaBanner.textContent = computeEtaText(
      Number(bookPage.value) || 0,
      Math.max(1, Number(bookTotal.value) || 1),
      Math.max(1, Number(bookPace.value) || 20)
    );
  }

  function openDrawer(book = null) {
    bookFormErr.textContent = '';
    if (book) {
      drawerHeading.textContent = 'Edit Book & Page Log';
      bookId.value = book.id;
      bookTitle.value = book.title;
      bookAuthor.value = book.author;
      bookIsbn.value = book.isbn || '';
      bookStatus.value = book.status;
      bookRating.value = String(book.rating);
      bookPage.value = String(book.page);
      bookTotal.value = String(book.total);
      bookPace.value = String(book.pace || 25);
      bookNotes.value = book.notes || '';
      deleteBookBtn.hidden = false;
    } else {
      drawerHeading.textContent = 'Add New Book';
      bookForm.reset();
      bookId.value = '';
      bookPage.value = '0';
      bookTotal.value = '320';
      bookPace.value = '25';
      deleteBookBtn.hidden = true;
    }
    refreshEta();
    bookDrawer.hidden = false;
    bookTitle.focus();
  }

  [bookPage, bookTotal, bookPace].forEach((el) => el.addEventListener('input', refreshEta));

  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = bookTitle.value.trim();
    const author = bookAuthor.value.trim();
    if (title.length < 2 || author.length < 2) {
      bookFormErr.textContent = 'Title and Author are required.';
      return;
    }
    const total = Math.max(1, Number(bookTotal.value) || 320);
    const page = Math.max(0, Math.min(total, Number(bookPage.value) || 0));
    let status = bookStatus.value;
    if (page >= total) status = 'completed';

    const payload = {
      id: bookId.value || `bk-${Date.now().toString(36)}`,
      title,
      author,
      isbn: bookIsbn.value.trim(),
      status,
      rating: Number(bookRating.value) || 4,
      page,
      total,
      pace: Math.max(1, Number(bookPace.value) || 25),
      notes: bookNotes.value.trim(),
      updatedAt: Date.now(),
    };

    const idx = state.books.findIndex((b) => b.id === payload.id);
    if (idx >= 0) state.books[idx] = payload;
    else state.books.unshift(payload);

    saveState();
    bookDrawer.hidden = true;
    renderLibrary();
    playCue(580);
    showUndo(`Saved "${payload.title}"`, false);
  });

  deleteBookBtn.addEventListener('click', () => {
    const id = bookId.value;
    const idx = state.books.findIndex((b) => b.id === id);
    if (idx < 0) return;
    lastDeleted = { book: state.books[idx], idx };
    state.books.splice(idx, 1);
    saveState();
    bookDrawer.hidden = true;
    renderLibrary();
    playCue(260);
    showUndo(`Deleted "${lastDeleted.book.title}"`, true);
  });

  undoRestoreBtn.addEventListener('click', () => {
    if (!lastDeleted) return;
    state.books.splice(lastDeleted.idx, 0, lastDeleted.book);
    saveState();
    renderLibrary();
    undoToast.hidden = true;
    playCue(520);
    lastDeleted = null;
  });

  // Filters, Views, Export/Import
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.status = btn.dataset.status;
      tabBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      saveState();
      renderLibrary();
      playCue(420);
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      viewBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      saveState();
      renderLibrary();
      playCue(460);
    });
  });

  bookSearch.addEventListener('input', renderLibrary);
  sortSelect.value = state.sort;
  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    saveState();
    renderLibrary();
  });

  addBookBtn.addEventListener('click', () => openDrawer(null));
  closeDrawerBtn.addEventListener('click', () => (bookDrawer.hidden = true));
  bookDrawer.addEventListener('click', (e) => {
    if (e.target === bookDrawer) bookDrawer.hidden = true;
  });

  editGoalBtn.addEventListener('click', () => {
    goalTargetInput.value = String(state.goal);
    goalModal.hidden = false;
    goalTargetInput.focus();
  });
  saveGoalBtn.addEventListener('click', () => {
    state.goal = Math.max(1, Math.min(200, Number(goalTargetInput.value) || 12));
    saveState();
    updateGoalUI();
    goalModal.hidden = true;
    showUndo(`Annual reading goal set to ${state.goal} books`, false);
  });
  cancelGoalBtn.addEventListener('click', () => (goalModal.hidden = true));

  exportJsonBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ goal: state.goal, books: state.books }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'frost-pages-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showUndo('Exported Frost Pages JSON backup', false);
  });

  importJsonInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.books)) {
          state.books = parsed.books;
          if (parsed.goal) state.goal = Number(parsed.goal) || 12;
          saveState();
          renderLibrary();
          showUndo(`Imported ${state.books.length} books from JSON`, false);
        }
      } catch {
        showUndo('Invalid JSON backup file', false);
      }
    };
    reader.readAsText(file);
    importJsonInput.value = '';
  });

  function syncAudioUI() {
    sfxBtn.setAttribute('aria-pressed', String(state.muted));
    sfxBtn.textContent = state.muted ? 'SFX Muted' : 'SFX On';
  }
  sfxBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    saveState();
    syncAudioUI();
    if (!state.muted) playCue(480);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      bookDrawer.hidden = true;
      goalModal.hidden = true;
    }
  });

  syncAudioUI();
  renderLibrary();
})();
(() => {
  const MAX_WHEEL_SLICES = 24;

  // Meleg, étvágygerjesztő paletta a rulett cikkelyeihez
  const SLICE_PALETTE = [
    '#D94E28',
    '#E89B2D',
    '#3F7D58',
    '#3B6E8C',
    '#B84A62',
    '#7A4E9D',
    '#C76D2E',
    '#4A8B7C'
  ];

  const state = {
    listMode: 'own', // 'own' | 'extended'
    category: 'foetelek',
    soundEnabled: true,
    spinning: false,
    currentAngle: 0, // radiánban
    wheelItems: [],
    lastResult: null,
    lastSideDish: null,
    history: []
  };

  // DOM elemek
  const el = {
    soundToggle: document.getElementById('soundToggle'),
    soundIcon: document.getElementById('soundIcon'),
    totalVisibleCount: document.getElementById('totalVisibleCount'),
    countOwn: document.getElementById('countOwn'),
    countExtended: document.getElementById('countExtended'),
    categoryPills: document.getElementById('categoryPills'),
    modeButtons: Array.from(document.querySelectorAll('.seg-btn')),
    canvas: document.getElementById('wheelCanvas'),
    liveTicker: document.getElementById('liveTicker'),
    centerSpinBtn: document.getElementById('centerSpinBtn'),
    spinBtn: document.getElementById('spinBtn'),
    reshuffleBtn: document.getElementById('reshuffleBtn'),
    wheelHint: document.getElementById('wheelHint'),
    resultEmpty: document.getElementById('resultEmpty'),
    resultCard: document.getElementById('resultCard'),
    resultCategoryBadge: document.getElementById('resultCategoryBadge'),
    resultSourceBadge: document.getElementById('resultSourceBadge'),
    resultTitle: document.getElementById('resultTitle'),
    resultNote: document.getElementById('resultNote'),
    sideDishBox: document.getElementById('sideDishBox'),
    sideDishLabel: document.getElementById('sideDishLabel'),
    sideDishName: document.getElementById('sideDishName'),
    sideDishSource: document.getElementById('sideDishSource'),
    rerollSideBtn: document.getElementById('rerollSideBtn'),
    spinAgainBtn: document.getElementById('spinAgainBtn'),
    historyBox: document.getElementById('historyBox'),
    historyList: document.getElementById('historyList'),
    searchInput: document.getElementById('searchInput'),
    catalogSourceFilter: document.getElementById('catalogSourceFilter'),
    catalogGrid: document.getElementById('catalogGrid')
  };

  const ctx = el.canvas.getContext('2d');
  let audioCtx = null;

  function getCategoryMeta(catId) {
    return (
      window.FOOD_CATEGORIES.find((c) => c.id === catId) || {
        id: catId,
        label: catId,
        icon: '🍽️',
        color: '#D94E28'
      }
    );
  }

  function normalizeText(text) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function getPoolByMode(mode = state.listMode) {
    if (mode === 'own') {
      return window.FOOD_ITEMS.filter((item) => item.source === 'own');
    }
    return window.FOOD_ITEMS;
  }

  function getActiveCategoryPool(catId = state.category, mode = state.listMode) {
    const base = getPoolByMode(mode);
    if (catId === 'all') {
      return base;
    }
    return base.filter((item) => item.category === catId);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function prepareWheelItems(forcedWinner = null) {
    const pool = getActiveCategoryPool();
    if (pool.length <= MAX_WHEEL_SLICES) {
      state.wheelItems = pool.slice();
      el.reshuffleBtn.classList.add('hidden');
      el.wheelHint.textContent = `${pool.length} étel van ezen a keréken.`;
    } else {
      let sample = shuffleArray(pool).slice(0, MAX_WHEEL_SLICES);
      if (forcedWinner && !sample.some((x) => x.name === forcedWinner.name && x.category === forcedWinner.category)) {
        sample[0] = forcedWinner;
        sample = shuffleArray(sample);
      }
      state.wheelItems = sample;
      el.reshuffleBtn.classList.remove('hidden');
      el.wheelHint.textContent = `A teljes kategóriából (${pool.length} étel) véletlenszerűen 24 szelet látható a keréken — pörgetéskor a teljes listából sorsolunk!`;
    }
  }

  function playTickSound() {
    if (!state.soundEnabled) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.03);

      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.04);
    } catch {
      // Ha a böngésző blokkolja a hangot, csendben folytatjuk
    }
  }

  function playWinSound() {
    if (!state.soundEnabled) return;
    try {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      if (!audioCtx) audioCtx = new AudioContextCtor();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + idx * 0.075;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    } catch {
      // Nincs teendő
    }
  }

  function resizeCanvasIfNeeded() {
    const dpr = window.devicePixelRatio || 1;
    const rect = el.canvas.getBoundingClientRect();
    const displaySize = Math.max(260, Math.round(rect.width || 460));
    const target = Math.round(displaySize * dpr);
    if (el.canvas.width !== target || el.canvas.height !== target) {
      el.canvas.width = target;
      el.canvas.height = target;
    }
    return { size: target, dpr };
  }

  function truncateLabel(text, maxLen) {
    if (text.length <= maxLen) return text;
    return `${text.slice(0, maxLen - 1)}…`;
  }

  function getCurrentSliceIndex(angle = state.currentAngle) {
    const items = state.wheelItems;
    if (!items.length) return -1;
    const sliceAngle = (Math.PI * 2) / items.length;
    // A mutató felül van (-Math.PI / 2 irányban)
    const pointerAngle = -Math.PI / 2;
    let rel = (pointerAngle - angle) % (Math.PI * 2);
    if (rel < 0) rel += Math.PI * 2;
    return Math.floor(rel / sliceAngle) % items.length;
  }

  function drawWheel() {
    const { size, dpr } = resizeCanvasIfNeeded();
    const items = state.wheelItems;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 8 * dpr;

    ctx.clearRect(0, 0, size, size);

    if (!items.length) return;

    const n = items.length;
    const sliceAngle = (Math.PI * 2) / n;

    // Külső gyűrű
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = '#241B16';
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < n; i += 1) {
      const startAngle = state.currentAngle + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const item = items[i];

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();

      // Elkerüljük, hogy az utolsó szelet ugyanaz a szín legyen, mint az első
      let colorIndex = i % SLICE_PALETTE.length;
      if (i === n - 1 && n > 1 && colorIndex === 0) {
        colorIndex = 2;
      }
      ctx.fillStyle = SLICE_PALETTE[colorIndex];
      ctx.fill();

      ctx.lineWidth = 1.5 * dpr;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.stroke();

      // Szöveg a cikkelyben
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);

      const fontSize = n > 20 ? 11 * dpr : n > 12 ? 12.5 * dpr : 14 * dpr;
      ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 3 * dpr;

      const maxChars = n > 20 ? 17 : n > 12 ? 20 : 24;
      const label = truncateLabel(item.name, maxChars);
      ctx.fillText(label, radius - 14 * dpr, 0);

      ctx.restore();
    }
  }

  function updateCountsAndPills() {
    const ownCount = getPoolByMode('own').length;
    const extCount = getPoolByMode('extended').length;
    const activePool = getPoolByMode(state.listMode);

    el.countOwn.textContent = ownCount;
    el.countExtended.textContent = extCount;
    el.totalVisibleCount.textContent = activePool.length;

    el.categoryPills.innerHTML = '';
    window.FOOD_CATEGORIES.forEach((cat) => {
      const count = getActiveCategoryPool(cat.id, state.listMode).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-pill${state.category === cat.id ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', state.category === cat.id ? 'true' : 'false');
      btn.innerHTML = `<span>${cat.icon} ${cat.label}</span> <span class="pill-num">(${count})</span>`;
      btn.addEventListener('click', () => {
        if (state.spinning) return;
        state.category = cat.id;
        updateCountsAndPills();
        prepareWheelItems();
        drawWheel();
        renderCatalog();
        el.liveTicker.textContent = `${cat.icon} ${cat.label} — készen áll a pörgetésre!`;
      });
      el.categoryPills.appendChild(btn);
    });
  }

  function pickSideDish(mainDish, excludeName = null) {
    const availableSides = getActiveCategoryPool('koretek', state.listMode);
    if (!availableSides.length) return null;

    let candidates = availableSides;
    if (mainDish.preferredSides && mainDish.preferredSides.length) {
      const preferredInPool = availableSides.filter((side) =>
        mainDish.preferredSides.includes(side.name)
      );
      if (preferredInPool.length) {
        // 75% eséllyel a legjobban passzoló köretek közül választ, 25% eséllyel bármelyik elérhetőből
        if (Math.random() < 0.75 || excludeName) {
          candidates = preferredInPool;
        }
      }
    }

    if (excludeName && candidates.length > 1) {
      const filtered = candidates.filter((s) => s.name !== excludeName);
      if (filtered.length) candidates = filtered;
    } else if (excludeName && availableSides.length > 1) {
      candidates = availableSides.filter((s) => s.name !== excludeName);
    }

    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function pickReverseMainDish(sideDish, excludeName = null) {
    const mains = getActiveCategoryPool('foetelek', state.listMode).filter(
      (m) => m.sideMode === 'required'
    );
    if (!mains.length) return null;
    const matching = mains.filter(
      (m) => m.preferredSides && m.preferredSides.includes(sideDish.name)
    );
    let pool = matching.length ? matching : mains;
    if (excludeName && pool.length > 1) {
      pool = pool.filter((m) => m.name !== excludeName);
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function renderResult(dish) {
    state.lastResult = dish;
    const catMeta = getCategoryMeta(dish.category);

    el.resultEmpty.classList.add('hidden');
    el.resultCard.classList.remove('hidden');
    // Animáció újraindítása
    el.resultCard.style.animation = 'none';
    void el.resultCard.offsetWidth;
    el.resultCard.style.animation = '';

    el.resultCategoryBadge.textContent = `${catMeta.icon} ${catMeta.label}`;
    if (dish.source === 'own') {
      el.resultSourceBadge.textContent = '🏠 Saját lista';
      el.resultSourceBadge.classList.add('is-own');
    } else {
      el.resultSourceBadge.textContent = '✨ Kiegészített ötlet';
      el.resultSourceBadge.classList.remove('is-own');
    }

    el.resultTitle.textContent = dish.name;

    if (dish.note) {
      el.resultNote.textContent = dish.note;
      el.resultNote.classList.remove('hidden');
    } else {
      el.resultNote.classList.add('hidden');
    }

    // Köret ajánlása főételekhez (vagy fordított ajánlás, ha köretet pörgetett)
    let side = null;
    if (dish.category === 'foetelek' || dish.sideMode === 'required' || dish.sideMode === 'optional') {
      side = pickSideDish(dish);
      state.lastSideDish = side;

      if (side) {
        el.sideDishBox.classList.remove('hidden');
        el.sideDishLabel.textContent =
          dish.sideMode === 'optional'
            ? '🥗 Opcionális kiegészítő / köret mellé'
            : '🥔 Javasolt köret mellé';
        el.rerollSideBtn.textContent = '🎲 Másik köret';
        el.sideDishName.textContent = side.name;
        el.sideDishSource.textContent =
          side.source === 'own' ? 'Saját lista' : 'Új ötlet';
      } else {
        el.sideDishBox.classList.add('hidden');
      }
    } else if (dish.category === 'koretek') {
      const pairingMain = pickReverseMainDish(dish);
      state.lastSideDish = pairingMain;
      if (pairingMain) {
        el.sideDishBox.classList.remove('hidden');
        el.sideDishLabel.textContent = '🍖 Ehhez passzoló főétel';
        el.rerollSideBtn.textContent = '🎲 Másik főétel';
        el.sideDishName.textContent = pairingMain.name;
        el.sideDishSource.textContent =
          pairingMain.source === 'own' ? 'Saját lista' : 'Új ötlet';
      } else {
        el.sideDishBox.classList.add('hidden');
      }
    } else {
      state.lastSideDish = null;
      el.sideDishBox.classList.add('hidden');
    }

    // Munkamenet előzmény frissítése (nem tárolunk semmit tartósan)
    state.history.unshift({
      dish,
      side: dish.category === 'koretek' ? null : side
    });
    if (state.history.length > 5) {
      state.history.pop();
    }
    renderHistory();
  }

  function renderHistory() {
    if (!state.history.length) {
      el.historyBox.classList.add('hidden');
      return;
    }
    el.historyBox.classList.remove('hidden');
    el.historyList.innerHTML = '';

    state.history.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      const cat = getCategoryMeta(entry.dish.category);
      const mainSpan = document.createElement('span');
      mainSpan.textContent = `${cat.icon} ${entry.dish.name}`;
      li.appendChild(mainSpan);

      if (entry.side) {
        const sideSpan = document.createElement('span');
        sideSpan.className = 'history-side';
        sideSpan.textContent = `+ ${entry.side.name}`;
        li.appendChild(sideSpan);
      }
      el.historyList.appendChild(li);
    });
  }

  function spinWheel() {
    if (state.spinning) return;
    const fullPool = getActiveCategoryPool();
    if (!fullPool.length) return;

    state.spinning = true;
    el.spinBtn.disabled = true;
    el.centerSpinBtn.disabled = true;
    el.reshuffleBtn.disabled = true;

    // Teljes aktív körből sorsolunk egyenlő eséllyel
    const winner = fullPool[Math.floor(Math.random() * fullPool.length)];
    prepareWheelItems(winner);

    const n = state.wheelItems.length;
    const sliceAngle = (Math.PI * 2) / n;
    const winnerIndex = state.wheelItems.findIndex(
      (item) => item.name === winner.name && item.category === winner.category
    );

    // Kiszámoljuk, hová kell érkeznie a kerék szögének, hogy a felső mutató (-PI/2) a győztes cikkelybe essen
    const pointerAngle = -Math.PI / 2;
    const offsetInSlice = (0.2 + Math.random() * 0.6) * sliceAngle;
    const desiredMod = pointerAngle - (winnerIndex * sliceAngle + offsetInSlice);

    const currentMod = state.currentAngle % (Math.PI * 2);
    let deltaMod = (desiredMod - currentMod) % (Math.PI * 2);
    if (deltaMod < 0) deltaMod += Math.PI * 2;

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const startAngle = state.currentAngle;
    const totalDelta = extraTurns + deltaMod;
    const duration = 4100;
    const startTime = performance.now();
    let lastSliceIdx = getCurrentSliceIndex(startAngle);

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutQuart(progress);

      state.currentAngle = startAngle + totalDelta * eased;
      drawWheel();

      const activeIdx = getCurrentSliceIndex(state.currentAngle);
      if (activeIdx >= 0 && state.wheelItems[activeIdx]) {
        el.liveTicker.textContent = state.wheelItems[activeIdx].name;
        if (activeIdx !== lastSliceIdx) {
          lastSliceIdx = activeIdx;
          playTickSound();
        }
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        state.spinning = false;
        el.spinBtn.disabled = false;
        el.centerSpinBtn.disabled = false;
        el.reshuffleBtn.disabled = false;
        el.liveTicker.textContent = `🎉 ${winner.name}`;
        playWinSound();
        renderResult(winner);
      }
    }

    requestAnimationFrame(frame);
  }

  function renderCatalog() {
    const query = normalizeText(el.searchInput.value.trim());
    const sourceFilter = el.catalogSourceFilter.value;

    let items = window.FOOD_ITEMS.slice();

    if (sourceFilter === 'active') {
      items = getPoolByMode(state.listMode);
    } else if (sourceFilter === 'own') {
      items = items.filter((i) => i.source === 'own');
    } else if (sourceFilter === 'extended') {
      items = items.filter((i) => i.source === 'extended');
    }

    if (state.category !== 'all') {
      items = items.filter((i) => i.category === state.category);
    }

    if (query) {
      items = items.filter((i) => normalizeText(i.name).includes(query));
    }

    el.catalogGrid.innerHTML = '';

    if (!items.length) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--text-muted)';
      empty.textContent = 'Nincs a szűrésnek megfelelő étel.';
      el.catalogGrid.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const cat = getCategoryMeta(item.category);
      const card = document.createElement('div');
      card.className = `dish-chip${item.source === 'extended' ? ' is-extended' : ''}`;
      card.innerHTML = `
        <span class="dish-chip-title">${item.name}</span>
        <div class="dish-chip-meta">
          <span>${cat.icon} ${cat.label}</span>
          <span class="${item.source === 'own' ? 'tag-own' : 'tag-ext'}">
            ${item.source === 'own' ? 'Saját' : 'Új ötlet'}
          </span>
        </div>
      `;
      el.catalogGrid.appendChild(card);
    });
  }

  function bindEvents() {
    el.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.spinning) return;
        const mode = btn.dataset.mode;
        if (mode === state.listMode) return;

        state.listMode = mode;
        el.modeButtons.forEach((b) => {
          const isActive = b.dataset.mode === mode;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-checked', isActive ? 'true' : 'false');
        });

        updateCountsAndPills();
        prepareWheelItems();
        drawWheel();
        renderCatalog();
        el.liveTicker.textContent =
          mode === 'own'
            ? '🏠 Saját lista aktív — pörgetésre kész!'
            : '✨ Kiegészített lista aktív — pörgetésre kész!';
      });
    });

    el.spinBtn.addEventListener('click', spinWheel);
    el.centerSpinBtn.addEventListener('click', spinWheel);
    el.spinAgainBtn.addEventListener('click', spinWheel);

    el.reshuffleBtn.addEventListener('click', () => {
      if (state.spinning) return;
      prepareWheelItems();
      drawWheel();
      el.liveTicker.textContent = '🔀 Kerék megkeverve!';
    });

    el.rerollSideBtn.addEventListener('click', () => {
      if (!state.lastResult) return;
      if (state.lastResult.category === 'koretek') {
        const nextMain = pickReverseMainDish(
          state.lastResult,
          state.lastSideDish ? state.lastSideDish.name : null
        );
        if (nextMain) {
          state.lastSideDish = nextMain;
          el.sideDishName.textContent = nextMain.name;
          el.sideDishSource.textContent =
            nextMain.source === 'own' ? 'Saját lista' : 'Új ötlet';
        }
        return;
      }

      const nextSide = pickSideDish(
        state.lastResult,
        state.lastSideDish ? state.lastSideDish.name : null
      );
      if (nextSide) {
        state.lastSideDish = nextSide;
        el.sideDishName.textContent = nextSide.name;
        el.sideDishSource.textContent =
          nextSide.source === 'own' ? 'Saját lista' : 'Új ötlet';
      }
    });

    el.soundToggle.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      el.soundToggle.setAttribute('aria-pressed', state.soundEnabled ? 'true' : 'false');
      el.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
    });

    el.searchInput.addEventListener('input', renderCatalog);
    el.catalogSourceFilter.addEventListener('change', renderCatalog);

    window.addEventListener('resize', () => {
      drawWheel();
    });
  }

  function init() {
    updateCountsAndPills();
    prepareWheelItems();
    drawWheel();
    renderCatalog();
    bindEvents();
  }

  init();
})();

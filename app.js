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
    listMode: 'own', // 'own' | 'both' | 'extended'
    category: 'foetelek',
    soundEnabled: true,
    spinning: false,
    currentAngle: 0, // radiánban
    wheelItems: [],
    lastResult: null,
    lastSideDish: null,
    history: [],
    drag: {
      active: false,
      pointerId: null,
      lastPointerAngle: 0,
      totalMoved: 0,
      lastSliceIdx: -1,
      samples: []
    }
  };

  // DOM elemek
  const el = {
    soundToggle: document.getElementById('soundToggle'),
    soundIcon: document.getElementById('soundIcon'),
    totalVisibleCount: document.getElementById('totalVisibleCount'),
    countOwn: document.getElementById('countOwn'),
    countBoth: document.getElementById('countBoth'),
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
    findSideRecipeBtn: document.getElementById('findSideRecipeBtn'),
    rerollSideBtn: document.getElementById('rerollSideBtn'),
    spinAgainBtn: document.getElementById('spinAgainBtn'),
    findRecipeBtn: document.getElementById('findRecipeBtn'),
    historyBox: document.getElementById('historyBox'),
    historyList: document.getElementById('historyList'),
    searchInput: document.getElementById('searchInput'),
    catalogSourceFilter: document.getElementById('catalogSourceFilter'),
    catalogGrid: document.getElementById('catalogGrid'),
    recipeModal: document.getElementById('recipeModal'),
    recipeModalTitle: document.getElementById('recipeModalTitle'),
    recipeQueryInput: document.getElementById('recipeQueryInput'),
    recipeLinks: document.getElementById('recipeLinks'),
    closeRecipeModal: document.getElementById('closeRecipeModal')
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
    if (mode === 'extended') {
      return window.FOOD_ITEMS.filter((item) => item.source === 'extended');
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
      if (
        forcedWinner &&
        !sample.some((x) => x.name === forcedWinner.name && x.category === forcedWinner.category)
      ) {
        sample[0] = forcedWinner;
        sample = shuffleArray(sample);
      }
      state.wheelItems = sample;
      el.reshuffleBtn.classList.remove('hidden');
      el.wheelHint.textContent = `A teljes kategóriából (${pool.length} étel) véletlenszerűen 24 szelet látható a keréken — gombos pörgetéskor a teljes listából sorsolunk!`;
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

      let colorIndex = i % SLICE_PALETTE.length;
      if (i === n - 1 && n > 1 && colorIndex === 0) {
        colorIndex = 2;
      }
      ctx.fillStyle = SLICE_PALETTE[colorIndex];
      ctx.fill();

      ctx.lineWidth = 1.5 * dpr;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.stroke();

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
    const bothCount = getPoolByMode('both').length;
    const extCount = getPoolByMode('extended').length;
    const activePool = getPoolByMode(state.listMode);

    el.countOwn.textContent = ownCount;
    el.countBoth.textContent = bothCount;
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
    el.resultCard.style.animation = 'none';
    void el.resultCard.offsetWidth;
    el.resultCard.style.animation = '';

    el.resultCategoryBadge.textContent = `${catMeta.icon} ${catMeta.label}`;
    if (dish.source === 'own') {
      el.resultSourceBadge.textContent = '🏠 Saját lista';
      el.resultSourceBadge.classList.add('is-own');
    } else {
      el.resultSourceBadge.textContent = '🆕 Új ötlet';
      el.resultSourceBadge.classList.remove('is-own');
    }

    el.resultTitle.textContent = dish.name;

    if (dish.note) {
      el.resultNote.textContent = dish.note;
      el.resultNote.classList.remove('hidden');
    } else {
      el.resultNote.classList.add('hidden');
    }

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
        el.findSideRecipeBtn.title = `Recept keresése: ${side.name}`;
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
        el.findSideRecipeBtn.title = `Recept keresése: ${pairingMain.name}`;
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

  function setSpinningUI(isSpinning) {
    state.spinning = isSpinning;
    el.spinBtn.disabled = isSpinning;
    el.centerSpinBtn.disabled = isSpinning;
    el.reshuffleBtn.disabled = isSpinning;
  }

  function animateWheelToDelta(totalDelta, duration, forcedWinner = null) {
    setSpinningUI(true);
    const startAngle = state.currentAngle;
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
        setSpinningUI(false);
        const finalIdx = getCurrentSliceIndex(state.currentAngle);
        const winner = forcedWinner || state.wheelItems[finalIdx];
        if (winner) {
          el.liveTicker.textContent = `🎉 ${winner.name}`;
          playWinSound();
          renderResult(winner);
        }
      }
    }

    requestAnimationFrame(frame);
  }

  function spinWheel() {
    if (state.spinning || state.drag.active) return;
    const fullPool = getActiveCategoryPool();
    if (!fullPool.length) return;

    const winner = fullPool[Math.floor(Math.random() * fullPool.length)];
    prepareWheelItems(winner);

    const n = state.wheelItems.length;
    const sliceAngle = (Math.PI * 2) / n;
    const winnerIndex = state.wheelItems.findIndex(
      (item) => item.name === winner.name && item.category === winner.category
    );

    const pointerAngle = -Math.PI / 2;
    const offsetInSlice = (0.2 + Math.random() * 0.6) * sliceAngle;
    const desiredMod = pointerAngle - (winnerIndex * sliceAngle + offsetInSlice);

    const currentMod = state.currentAngle % (Math.PI * 2);
    let deltaMod = (desiredMod - currentMod) % (Math.PI * 2);
    if (deltaMod < 0) deltaMod += Math.PI * 2;

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    animateWheelToDelta(extraTurns + deltaMod, 4100, winner);
  }

  // Egérrel és érintéssel való tekerés / megpörgetés
  function getPointerAngleOnWheel(clientX, clientY) {
    const rect = el.canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(clientY - cy, clientX - cx);
  }

  function normalizeAngleDelta(delta) {
    let d = delta;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function handleCanvasPointerDown(e) {
    if (state.spinning || !state.wheelItems.length) return;
    if (e.button !== undefined && e.button !== 0) return;

    el.canvas.setPointerCapture(e.pointerId);
    el.canvas.classList.add('is-dragging');

    const pointerAngle = getPointerAngleOnWheel(e.clientX, e.clientY);
    state.drag = {
      active: true,
      pointerId: e.pointerId,
      lastPointerAngle: pointerAngle,
      totalMoved: 0,
      lastSliceIdx: getCurrentSliceIndex(state.currentAngle),
      samples: [{ angle: state.currentAngle, time: performance.now() }]
    };
  }

  function handleCanvasPointerMove(e) {
    if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;

    const pointerAngle = getPointerAngleOnWheel(e.clientX, e.clientY);
    const delta = normalizeAngleDelta(pointerAngle - state.drag.lastPointerAngle);
    state.drag.lastPointerAngle = pointerAngle;
    state.drag.totalMoved += Math.abs(delta);

    state.currentAngle += delta;
    drawWheel();

    const now = performance.now();
    state.drag.samples.push({ angle: state.currentAngle, time: now });
    state.drag.samples = state.drag.samples.filter((s) => now - s.time <= 120);

    const activeIdx = getCurrentSliceIndex(state.currentAngle);
    if (activeIdx >= 0 && state.wheelItems[activeIdx]) {
      el.liveTicker.textContent = state.wheelItems[activeIdx].name;
      if (activeIdx !== state.drag.lastSliceIdx) {
        state.drag.lastSliceIdx = activeIdx;
        playTickSound();
      }
    }
  }

  function handleCanvasPointerEnd(e) {
    if (!state.drag.active || e.pointerId !== state.drag.pointerId) return;

    el.canvas.classList.remove('is-dragging');
    try {
      if (el.canvas.hasPointerCapture(e.pointerId)) {
        el.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Nincs teendő
    }

    const samples = state.drag.samples;
    const totalMoved = state.drag.totalMoved;
    state.drag.active = false;
    state.drag.pointerId = null;

    if (samples.length >= 2 && totalMoved > 0.06) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = (last.time - first.time) / 1000;
      if (dt > 0.005) {
        const velocity = (last.angle - first.angle) / dt; // rad / mp
        if (Math.abs(velocity) > 1.6) {
          const cappedVelocity = Math.max(-28, Math.min(28, velocity));
          const sign = cappedVelocity >= 0 ? 1 : -1;
          const speed = Math.abs(cappedVelocity);
          // Lendület alapján 2..7 extra fordulat az elengedés irányába
          const travel = sign * Math.max(Math.PI * 3, speed * 1.15);
          const duration = Math.min(4600, Math.max(2400, 1900 + speed * 95));
          animateWheelToDelta(travel, duration, null);
          return;
        }
      }
    }
  }

  // Receptkereső modal
  function updateRecipeLinks(queryText) {
    const q = queryText.trim();
    const encoded = encodeURIComponent(q);

    const providers = [
      {
        label: '🔍 Keresés a Google-ön',
        url: `https://www.google.com/search?q=${encoded}`,
        primary: true
      },
      {
        label: '🍳 Street Kitchen',
        url: `https://www.google.com/search?q=${encodeURIComponent(`site:streetkitchen.hu ${q}`)}`
      },
      {
        label: '🥘 Nosalty',
        url: `https://www.google.com/search?q=${encodeURIComponent(`site:nosalty.hu ${q}`)}`
      },
      {
        label: '🍽️ Mindmegette',
        url: `https://www.google.com/search?q=${encodeURIComponent(`site:mindmegette.hu ${q}`)}`
      },
      {
        label: '▶️ YouTube videórecept',
        url: `https://www.youtube.com/results?search_query=${encoded}`
      }
    ];

    el.recipeLinks.innerHTML = '';
    providers.forEach((p) => {
      const a = document.createElement('a');
      a.href = p.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = `recipe-link-card${p.primary ? ' is-primary' : ''}`;
      a.textContent = p.label;
      el.recipeLinks.appendChild(a);
    });
  }

  function openRecipeModal(dishName) {
    if (!dishName) return;
    el.recipeModalTitle.textContent = dishName;
    const defaultQuery = `${dishName} recept`;
    el.recipeQueryInput.value = defaultQuery;
    updateRecipeLinks(defaultQuery);
    el.recipeModal.classList.remove('hidden');
    el.recipeQueryInput.focus();
  }

  function closeRecipeModal() {
    el.recipeModal.classList.add('hidden');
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

      const topRow = document.createElement('div');
      topRow.className = 'dish-chip-top';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'dish-chip-title';
      titleSpan.textContent = item.name;

      const recipeBtn = document.createElement('button');
      recipeBtn.type = 'button';
      recipeBtn.className = 'dish-recipe-btn';
      recipeBtn.textContent = '📖 Recept';
      recipeBtn.title = `Recept keresése: ${item.name}`;
      recipeBtn.addEventListener('click', () => openRecipeModal(item.name));

      topRow.appendChild(titleSpan);
      topRow.appendChild(recipeBtn);

      const metaRow = document.createElement('div');
      metaRow.className = 'dish-chip-meta';
      metaRow.innerHTML = `
        <span>${cat.icon} ${cat.label}</span>
        <span class="${item.source === 'own' ? 'tag-own' : 'tag-ext'}">
          ${item.source === 'own' ? 'Saját' : 'Új ötlet'}
        </span>
      `;

      card.appendChild(topRow);
      card.appendChild(metaRow);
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

        const modeMessages = {
          own: '🏠 Saját lista aktív — pörgetésre kész!',
          both: '✨ Saját + kiegészített lista aktív — pörgetésre kész!',
          extended: '🆕 Csak az új ötletek aktívak — pörgetésre kész!'
        };
        el.liveTicker.textContent = modeMessages[mode] || 'Pörgetésre kész!';
      });
    });

    el.spinBtn.addEventListener('click', spinWheel);
    el.centerSpinBtn.addEventListener('click', spinWheel);
    el.spinAgainBtn.addEventListener('click', spinWheel);

    el.canvas.addEventListener('pointerdown', handleCanvasPointerDown);
    el.canvas.addEventListener('pointermove', handleCanvasPointerMove);
    el.canvas.addEventListener('pointerup', handleCanvasPointerEnd);
    el.canvas.addEventListener('pointercancel', handleCanvasPointerEnd);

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
          el.findSideRecipeBtn.title = `Recept keresése: ${nextMain.name}`;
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
        el.findSideRecipeBtn.title = `Recept keresése: ${nextSide.name}`;
        el.sideDishSource.textContent =
          nextSide.source === 'own' ? 'Saját lista' : 'Új ötlet';
      }
    });

    el.findRecipeBtn.addEventListener('click', () => {
      if (state.lastResult) openRecipeModal(state.lastResult.name);
    });

    el.findSideRecipeBtn.addEventListener('click', () => {
      if (state.lastSideDish) openRecipeModal(state.lastSideDish.name);
    });

    el.closeRecipeModal.addEventListener('click', closeRecipeModal);
    el.recipeModal.addEventListener('click', (e) => {
      if (e.target === el.recipeModal) closeRecipeModal();
    });
    el.recipeQueryInput.addEventListener('input', () => {
      updateRecipeLinks(el.recipeQueryInput.value);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.recipeModal.classList.contains('hidden')) {
        closeRecipeModal();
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

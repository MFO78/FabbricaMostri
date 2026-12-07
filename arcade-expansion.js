(() => {
  const STORAGE_KEY = 'fabbrica_mostri_arcade_v2';
  const DEFAULT_STATE = {
    extraStars: 0,
    unlockedThemes: ['default'],
    activeTheme: 'default',
    unlockedStickers: [],
    activeSticker: '',
    unlockedAccessories: [],
    equippedAccessories: {
      hat: '',
      glasses: '',
      frame: '',
      trail: ''
    },
    doubleStarsUntil: 0,
    slimeShields: 0,
    extraTimeTokens: 0,
    lastWheelDay: '',
    stats: {
      whackWins: 0,
      memoryWins: 0,
      simonBest: 0,
      quizCorrect: 0,
      wheelSpins: 0
    },
    claimedAchievements: {}
  };

  let state = loadState();
  let activeCleanup = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        unlockedAccessories: Array.isArray(parsed.unlockedAccessories) ? parsed.unlockedAccessories : [],
        equippedAccessories: { ...DEFAULT_STATE.equippedAccessories, ...(parsed.equippedAccessories || {}) },
        stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
        claimedAchievements: { ...(parsed.claimedAchievements || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Salvataggio locale non riuscito:', err);
    }
  }

  const THEMES = [
    { id: 'default', name: 'Laboratorio Classico', cost: 0, bg: 'radial-gradient(circle at 50% 0%, #3b1d7a 0%, #1d1145 55%, #0f172a 100%)' },
    { id: 'space', name: 'Stazione Spaziale', cost: 25, bg: 'radial-gradient(circle at 50% 0%, #0f172a 0%, #1e1b4b 55%, #020617 100%)' },
    { id: 'volcano', name: 'Vulcano Magmatico', cost: 40, bg: 'radial-gradient(circle at 50% 0%, #7c2d12 0%, #450a0a 55%, #1c1917 100%)' },
    { id: 'jungle', name: 'Giungla Neon', cost: 50, bg: 'radial-gradient(circle at 50% 0%, #064e3b 0%, #065f46 55%, #022c22 100%)' },
    { id: 'ice', name: 'Ghiacciaio Artico', cost: 60, bg: 'radial-gradient(circle at 50% 0%, #0369a1 0%, #1e3a8a 55%, #0f172a 100%)' },
    { id: 'rainbow', name: 'Galassia Arcobaleno', cost: 80, bg: 'radial-gradient(circle at 50% 0%, #701a75 0%, #312e81 50%, #0f766e 100%)' }
  ];

  const STICKERS = [
    { id: 'crown', icon: '👑', name: 'Corona Reale', cost: 20 },
    { id: 'rocket', icon: '🚀', name: 'Razzo Cosmico', cost: 30 },
    { id: 'crystal', icon: '💎', name: 'Cristallo Puro', cost: 45 },
    { id: 'dragon', icon: '🐉', name: 'Drago Guardiano', cost: 65 }
  ];

  const ACCESSORIES = {
    hat: [
      { id: 'hat_top', icon: '🎩', name: 'Cilindro Magico', cost: 15 },
      { id: 'hat_cowboy', icon: '🤠', name: 'Cappello Avventura', cost: 20 },
      { id: 'hat_crown', icon: '👑', name: 'Corona Dorata', cost: 25 },
      { id: 'hat_wizard', icon: '🧙', name: 'Cappello Mago', cost: 30 },
      { id: 'hat_grad', icon: '🎓', name: 'Tocco Scienziato', cost: 35 },
      { id: 'hat_phones', icon: '🎧', name: 'Cuffie Neon', cost: 40 }
    ],
    glasses: [
      { id: 'gl_cool', icon: '🕶️', name: 'Occhiali Cool', cost: 15 },
      { id: 'gl_lab', icon: '🥽', name: 'Visiera Lab', cost: 20 },
      { id: 'gl_funny', icon: '🥸', name: 'Occhiali Buffi', cost: 25 },
      { id: 'gl_hero', icon: '🦸', name: 'Maschera Eroe', cost: 35 }
    ],
    frame: [
      { id: 'fr_star', icon: '✨', name: 'Aura Stellare', cost: 20, border: '#facc15', glow: '0 0 26px rgba(250, 204, 21, 0.75)' },
      { id: 'fr_fire', icon: '🔥', name: 'Cornice Infuocata', cost: 30, border: '#f97316', glow: '0 0 28px rgba(249, 115, 22, 0.8)' },
      { id: 'fr_rainbow', icon: '🌈', name: 'Bordo Arcobaleno', cost: 45, border: '#f472b6', glow: '0 0 30px rgba(244, 114, 182, 0.85)' },
      { id: 'fr_bolt', icon: '⚡', name: 'Scudo Elettrico', cost: 50, border: '#22d3ee', glow: '0 0 32px rgba(34, 211, 238, 0.85)' }
    ],
    trail: [
      { id: 'tr_stars', icon: '⭐', name: 'Scia di Stelle', cost: 20 },
      { id: 'tr_bubbles', icon: '🫧', name: 'Bolle Magiche', cost: 25 },
      { id: 'tr_hearts', icon: '💖', name: 'Cuori Felici', cost: 30 },
      { id: 'tr_plasma', icon: '⚡', name: 'Scintille Plasma', cost: 35 }
    ]
  };

  const ACCESSORY_LABELS = {
    hat: 'Cappelli e Corone',
    glasses: 'Occhiali e Visiere',
    frame: 'Aure per le Capsule',
    trail: 'Scie al Tocco'
  };

  const ACHIEVEMENTS = [
    { id: 'first_whack', title: 'Riflessi Lampo', desc: 'Completa una partita di Acchiappa Mostri', reward: 10, check: (s) => s.stats.whackWins >= 1 },
    { id: 'whack_pro', title: 'Cacciatore Esperto', desc: 'Completa 5 partite di Acchiappa Mostri', reward: 25, check: (s) => s.stats.whackWins >= 5 },
    { id: 'memory_win', title: 'Memoria di Ferro', desc: 'Completa Memoria Mostri', reward: 15, check: (s) => s.stats.memoryWins >= 1 },
    { id: 'simon_4', title: 'Maestro Musicale', desc: 'Raggiungi il livello 4 in Provette Musicali', reward: 20, check: (s) => s.stats.simonBest >= 4 },
    { id: 'quiz_5', title: 'Piccolo Genio', desc: 'Indovina 5 risposte nel Quiz del Professore', reward: 20, check: (s) => s.stats.quizCorrect >= 5 },
    { id: 'wheel_3', title: 'Fortuna Stellare', desc: 'Gira la Ruota dei Premi 3 volte', reward: 15, check: (s) => s.stats.wheelSpins >= 3 },
    { id: 'theme_3', title: 'Architetto del Lab', desc: 'Sblocca 3 temi del laboratorio', reward: 30, check: (s) => s.unlockedThemes.length >= 3 },
    { id: 'acc_3', title: 'Stilista dei Mostri', desc: 'Sblocca 3 accessori selezionabili', reward: 20, check: (s) => s.unlockedAccessories.length >= 3 },
    { id: 'acc_combo', title: 'Look Completo', desc: 'Indossa cappello, occhiali e aura insieme', reward: 30, check: (s) => Boolean(s.equippedAccessories.hat && s.equippedAccessories.glasses && s.equippedAccessories.frame) }
  ];

  const QUIZ_QUESTIONS = [
    { q: 'Cosa succede quando fondi due mostri nella macchina?', opts: ['Nasce un mostro ibrido', 'Scompaiono le stelle', 'Si spegne il laboratorio'], a: 0 },
    { q: 'Quale strumento usa il laboratorio per produrre suoni?', opts: ['Tone.js sintetizzatore', 'Una tromba vera', 'Un giradischi'], a: 0 },
    { q: 'Dove vengono salvati i tuoi progressi dei mini-giochi?', opts: ['Nel browser (localStorage)', 'Su un foglio di carta', 'Sulla Luna'], a: 0 },
    { q: 'Cosa raddoppia la Pozione Doppia Stella?', opts: ['Le stelle vinte nei giochi', 'Il tempo del timer', 'Il numero di capsule'], a: 0 },
    { q: 'Quale mostro vale piu punti in Acchiappa Mostri?', opts: ['Il Mostro Dorato', 'La melma verde', 'La provetta vuota'], a: 0 },
    { q: 'Quante carte formano una coppia in Memoria Mostri?', opts: ['2 carte uguali', '3 carte diverse', '5 carte casuali'], a: 0 },
    { q: 'Cosa succede se trovi una melma in Acchiappa Mostri?', opts: ['Perdi 1 punto', 'Vinci 100 stelle', 'Cambia il tema'], a: 0 },
    { q: 'Come puoi installare la app sul telefono?', opts: ['Con il pulsante Installa o Condividi', 'Scrivendo una lettera', 'Non si puo installare'], a: 0 }
  ];

  function playTone(note, dur = '8n') {
    try {
      if (window.Tone && Tone.context.state === 'running') {
        const synth = new Tone.Synth().toDestination();
        synth.triggerAttackRelease(note, dur);
        setTimeout(() => synth.dispose(), 600);
      }
    } catch {
      // Silenzioso se audio disattivato
    }
  }

  function showToast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'bg-purple-900/95 border-2 border-lime-400 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-xl text-center';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function announce(msg) {
    const live = document.getElementById('arcade-live-status');
    if (live) live.textContent = msg;
  }

  function getDisplayedStars() {
    const el = document.getElementById('star-count');
    return el ? (parseInt(el.textContent || '0', 10) || 0) : state.extraStars;
  }

  function updateStars(delta, reason) {
    const multiplier = delta > 0 && Date.now() < state.doubleStarsUntil ? 2 : 1;
    const finalDelta = delta > 0 ? delta * multiplier : delta;
    const el = document.getElementById('star-count');
    if (el) {
      const next = Math.max(0, getDisplayedStars() + finalDelta);
      el.textContent = String(next);
    }
    state.extraStars = Math.max(0, state.extraStars + finalDelta);
    saveState();
    if (finalDelta > 0 && reason) {
      const suffix = multiplier === 2 ? ' (x2 Pozione!)' : '';
      showToast(`+${finalDelta} stelle: ${reason}${suffix}`);
      announce(`Hai guadagnato ${finalDelta} stelle. ${reason}`);
    }
  }

  function findAccessory(slot, id) {
    return (ACCESSORIES[slot] || []).find((a) => a.id === id) || null;
  }

  function injectAccessoryStyles() {
    if (document.getElementById('arcade-accessory-styles')) return;
    const style = document.createElement('style');
    style.id = 'arcade-accessory-styles';
    style.textContent = `
      .acc-overlay-hat {
        position: absolute;
        top: 4px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 2rem;
        line-height: 1;
        z-index: 25;
        pointer-events: none;
        filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.5));
      }
      .acc-overlay-glasses {
        position: absolute;
        top: 38%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 1.75rem;
        line-height: 1;
        z-index: 25;
        pointer-events: none;
        filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.45));
      }
      .acc-trail-dot {
        position: fixed;
        pointer-events: none;
        z-index: 95;
        font-size: 1.35rem;
        animation: acc-trail-fade 0.8s ease-out forwards;
      }
      @keyframes acc-trail-fade {
        0% { transform: translate(-50%, -50%) scale(0.7); opacity: 1; }
        100% { transform: translate(-50%, -140%) scale(1.35); opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .acc-trail-dot { animation: none; opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  function applyAccessories() {
    injectAccessoryStyles();
    const hat = findAccessory('hat', state.equippedAccessories.hat);
    const glasses = findAccessory('glasses', state.equippedAccessories.glasses);
    const frame = findAccessory('frame', state.equippedAccessories.frame);

    const targets = ['pod-0', 'pod-1', 'reveal-monster-stage']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    targets.forEach((el) => {
      el.querySelectorAll('.acc-overlay-hat, .acc-overlay-glasses').forEach((n) => n.remove());
      if (hat) {
        const span = document.createElement('span');
        span.className = 'acc-overlay-hat';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = hat.icon;
        el.appendChild(span);
      }
      if (glasses) {
        const span = document.createElement('span');
        span.className = 'acc-overlay-glasses';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = glasses.icon;
        el.appendChild(span);
      }
      if (el.id === 'pod-0' || el.id === 'pod-1') {
        if (frame) {
          el.style.borderColor = frame.border;
          el.style.boxShadow = frame.glow;
        } else {
          el.style.borderColor = '';
          el.style.boxShadow = '';
        }
      }
    });
  }

  function setupTouchTrail() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    document.addEventListener('pointerdown', (e) => {
      const trail = findAccessory('trail', state.equippedAccessories.trail);
      if (!trail) return;
      const dot = document.createElement('span');
      dot.className = 'acc-trail-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = trail.icon;
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 820);
    }, { passive: true });
  }

  function applyTheme(themeId) {
    const found = THEMES.find((t) => t.id === themeId) || THEMES[0];
    document.body.style.background = found.bg;
    state.activeTheme = found.id;
    saveState();
  }

  function applySticker(stickerId) {
    const rankEl = document.getElementById('scientist-rank');
    const found = STICKERS.find((s) => s.id === stickerId);
    state.activeSticker = found ? found.id : '';
    saveState();
    if (rankEl && found) {
      const clean = rankEl.textContent.replace(/\s*[👑🚀💎🐉]$/, '');
      rankEl.textContent = `${clean} ${found.icon}`;
    }
  }

  function clearStage() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
  }

  function renderWhack(stage) {
    clearStage();
    let score = 0;
    let timeLeft = state.extraTimeTokens > 0 ? 30 : 25;
    let usedExtra = false;
    let activeIdx = -1;
    let timer = null;

    stage.innerHTML = `
      <div class="flex flex-wrap justify-between items-center gap-2 mb-3 text-sm font-bold">
        <span>Punti: <strong id="whack-score" class="text-amber-300">0</strong></span>
        <span>Tempo: <strong id="whack-time" class="text-cyan-300">${timeLeft}s</strong></span>
        <span class="text-xs text-lime-300">Scudi melma: ${state.slimeShields}</span>
        <button type="button" id="whack-start" class="game-btn btn-fuse px-4 py-1.5 rounded-xl text-sm font-bold text-white">Inizia</button>
      </div>
      <div id="whack-grid" class="grid grid-cols-3 gap-2.5 max-w-xs mx-auto"></div>
      <p id="whack-msg" class="mt-3 text-center text-sm font-bold text-cyan-200">Tocca 👾 (+1) e 🌟 (+3), evita 🟢 (-1)!</p>
    `;

    const grid = stage.querySelector('#whack-grid');
    const cells = Array.from({ length: 9 }, (_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'aspect-square rounded-2xl bg-slate-800 border-2 border-cyan-400/40 text-3xl flex items-center justify-center game-btn';
      btn.setAttribute('aria-label', `Capsula ${i + 1}`);
      btn.textContent = '🧪';
      btn.addEventListener('click', () => {
        if (i !== activeIdx) return;
        const kind = btn.dataset.kind;
        if (kind === 'slime') {
          if (state.slimeShields > 0) {
            state.slimeShields -= 1;
            saveState();
            stage.querySelector('#whack-msg').textContent = 'Scudo anti-melma attivato!';
          } else {
            score = Math.max(0, score - 1);
            playTone('C3', '16n');
          }
        } else {
          score += kind === 'golden' ? 3 : 1;
          playTone(kind === 'golden' ? 'G5' : 'E5', '16n');
        }
        activeIdx = -1;
        btn.textContent = '💥';
        stage.querySelector('#whack-score').textContent = String(score);
      });
      grid.appendChild(btn);
      return btn;
    });

    stage.querySelector('#whack-start').addEventListener('click', () => {
      clearInterval(timer);
      score = 0;
      if (state.extraTimeTokens > 0 && !usedExtra) {
        timeLeft = 30;
        state.extraTimeTokens -= 1;
        usedExtra = true;
        saveState();
      } else {
        timeLeft = 25;
      }
      stage.querySelector('#whack-score').textContent = '0';
      stage.querySelector('#whack-time').textContent = `${timeLeft}s`;
      stage.querySelector('#whack-msg').textContent = 'Via! Cattura piu mostri possibili!';

      timer = setInterval(() => {
        cells.forEach((c) => { c.textContent = '🧪'; c.dataset.kind = ''; });
        timeLeft -= 1;
        stage.querySelector('#whack-time').textContent = `${timeLeft}s`;
        if (timeLeft <= 0) {
          clearInterval(timer);
          activeIdx = -1;
          const starsWon = Math.max(3, Math.min(25, score));
          state.stats.whackWins += 1;
          updateStars(starsWon, 'Acchiappa Mostri');
          stage.querySelector('#whack-msg').textContent = `Tempo scaduto! Punteggio: ${score}.`;
          return;
        }
        activeIdx = Math.floor(Math.random() * 9);
        const r = Math.random();
        const kind = r < 0.2 ? 'golden' : r < 0.35 ? 'slime' : 'monster';
        cells[activeIdx].dataset.kind = kind;
        cells[activeIdx].textContent = kind === 'golden' ? '🌟' : kind === 'slime' ? '🟢' : '👾';
      }, 800);
    });

    activeCleanup = () => clearInterval(timer);
  }

  function renderMemory(stage) {
    clearStage();
    const icons = ['👾', '🐙', '🦖', '🤖', '👽', '🦄'];
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = 0;
    let moves = 0;
    let lock = false;

    stage.innerHTML = `
      <div class="flex justify-between items-center mb-3 text-sm font-bold">
        <span>Mosse: <strong id="mem-moves" class="text-amber-300">0</strong></span>
        <span>Coppie: <strong id="mem-pairs" class="text-lime-300">0/6</strong></span>
        <button type="button" id="mem-reset" class="game-btn btn-cyan px-3 py-1 rounded-xl text-xs font-bold text-white">Ricomincia</button>
      </div>
      <div id="mem-grid" class="grid grid-cols-4 gap-2 max-w-sm mx-auto"></div>
    `;

    const grid = stage.querySelector('#mem-grid');
    deck.forEach((symbol, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'aspect-square rounded-2xl bg-indigo-900 border-2 border-purple-400/50 text-2xl sm:text-3xl flex items-center justify-center game-btn';
      btn.setAttribute('aria-label', `Carta ${idx + 1}`);
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = '❓';
      btn.addEventListener('click', () => {
        if (lock || btn.disabled || flipped.includes(btn)) return;
        btn.textContent = symbol;
        btn.setAttribute('aria-pressed', 'true');
        playTone('C5', '16n');
        flipped.push(btn);

        if (flipped.length === 2) {
          moves += 1;
          stage.querySelector('#mem-moves').textContent = String(moves);
          const [a, b] = flipped;
          if (a.textContent === b.textContent) {
            a.disabled = true;
            b.disabled = true;
            a.classList.add('border-lime-400');
            b.classList.add('border-lime-400');
            matched += 1;
            stage.querySelector('#mem-pairs').textContent = `${matched}/6`;
            flipped = [];
            playTone('G5', '8n');
            if (matched === 6) {
              const reward = moves <= 10 ? 25 : 15;
              state.stats.memoryWins += 1;
              updateStars(reward, 'Memoria Mostri completata');
            }
          } else {
            lock = true;
            setTimeout(() => {
              a.textContent = '❓';
              b.textContent = '❓';
              a.setAttribute('aria-pressed', 'false');
              b.setAttribute('aria-pressed', 'false');
              flipped = [];
              lock = false;
            }, 700);
          }
        }
      });
      grid.appendChild(btn);
    });

    stage.querySelector('#mem-reset').addEventListener('click', () => renderMemory(stage));
  }

  function renderSimon(stage) {
    clearStage();
    const pads = [
      { id: 0, label: 'Provetta Ciano', note: 'C4', cls: 'bg-cyan-500 border-cyan-200', icon: '🧪' },
      { id: 1, label: 'Provetta Lime', note: 'E4', cls: 'bg-lime-500 border-lime-200', icon: '🧪' },
      { id: 2, label: 'Provetta Rosa', note: 'G4', cls: 'bg-pink-500 border-pink-200', icon: '🧪' },
      { id: 3, label: 'Provetta Oro', note: 'C5', cls: 'bg-amber-400 border-amber-100', icon: '🧪' }
    ];
    let seq = [];
    let playerIdx = 0;
    let playingSeq = false;
    let timeouts = [];

    stage.innerHTML = `
      <div class="flex justify-between items-center mb-3 text-sm font-bold">
        <span>Livello: <strong id="simon-lvl" class="text-amber-300">0</strong></span>
        <span>Record: <strong class="text-lime-300">${state.stats.simonBest}</strong></span>
        <button type="button" id="simon-start" class="game-btn btn-fuse px-4 py-1.5 rounded-xl text-sm font-bold text-white">Gioca</button>
      </div>
      <div id="simon-grid" class="grid grid-cols-2 gap-3 max-w-xs mx-auto mb-3"></div>
      <p id="simon-msg" class="text-center text-sm font-bold text-cyan-200">Osserva e ripeti la sequenza musicale!</p>
    `;

    const grid = stage.querySelector('#simon-grid');
    const padEls = pads.map((pad) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `${pad.cls} border-4 rounded-2xl py-6 text-3xl font-bold shadow-lg opacity-80 transition-transform`;
      btn.setAttribute('aria-label', pad.label);
      btn.textContent = pad.icon;
      btn.addEventListener('click', () => {
        if (playingSeq || seq.length === 0) return;
        flashPad(pad.id);
        if (pad.id === seq[playerIdx]) {
          playerIdx += 1;
          if (playerIdx === seq.length) {
            const lvl = seq.length;
            if (lvl > state.stats.simonBest) state.stats.simonBest = lvl;
            updateStars(5, `Provette Musicali livello ${lvl}`);
            stage.querySelector('#simon-msg').textContent = 'Bravissimo! Prossima sequenza...';
            timeouts.push(setTimeout(nextRound, 900));
          }
        } else {
          playTone('A2', '4n');
          stage.querySelector('#simon-msg').textContent = `Sequenza errata al livello ${seq.length}. Riprova!`;
          seq = [];
        }
      });
      grid.appendChild(btn);
      return btn;
    });

    function flashPad(id) {
      const el = padEls[id];
      el.classList.remove('opacity-80');
      el.classList.add('scale-105', 'ring-4', 'ring-white');
      playTone(pads[id].note, '8n');
      timeouts.push(setTimeout(() => {
        el.classList.add('opacity-80');
        el.classList.remove('scale-105', 'ring-4', 'ring-white');
      }, 360));
    }

    function nextRound() {
      playingSeq = true;
      playerIdx = 0;
      seq.push(Math.floor(Math.random() * 4));
      stage.querySelector('#simon-lvl').textContent = String(seq.length);
      stage.querySelector('#simon-msg').textContent = 'Ascolta la sequenza...';
      seq.forEach((padId, step) => {
        timeouts.push(setTimeout(() => flashPad(padId), (step + 1) * 650));
      });
      timeouts.push(setTimeout(() => {
        playingSeq = false;
        stage.querySelector('#simon-msg').textContent = 'Tocca a te!';
      }, (seq.length + 1) * 650));
    }

    stage.querySelector('#simon-start').addEventListener('click', () => {
      timeouts.forEach(clearTimeout);
      timeouts = [];
      seq = [];
      nextRound();
    });

    activeCleanup = () => timeouts.forEach(clearTimeout);
  }

  function renderQuiz(stage) {
    clearStage();
    const item = QUIZ_QUESTIONS[Math.floor(Math.random() * QUIZ_QUESTIONS.length)];
    stage.innerHTML = `
      <h3 class="text-base sm:text-lg font-bold text-amber-300 mb-3">${item.q}</h3>
      <div id="quiz-opts" class="flex flex-col gap-2.5"></div>
      <p id="quiz-feedback" class="mt-3 text-sm font-bold text-cyan-200"></p>
    `;
    const wrap = stage.querySelector('#quiz-opts');
    item.opts.forEach((text, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'game-btn btn-purple text-left px-4 py-3 rounded-2xl font-bold text-sm text-white';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        if (idx === item.a) {
          state.stats.quizCorrect += 1;
          updateStars(5, 'Risposta esatta al Quiz');
          playTone('G5', '8n');
          stage.querySelector('#quiz-feedback').textContent = 'Esatto! +5 stelle!';
        } else {
          playTone('C3', '8n');
          stage.querySelector('#quiz-feedback').textContent = `Quasi! La risposta corretta era: ${item.opts[item.a]}`;
        }
        setTimeout(() => renderQuiz(stage), 1600);
      });
      wrap.appendChild(btn);
    });
  }

  function renderWheel(stage) {
    clearStage();
    const today = new Date().toISOString().slice(0, 10);
    const freeAvailable = state.lastWheelDay !== today;
    const prizes = [
      { label: '+10 Stelle', apply: () => updateStars(10, 'Ruota dei Premi') },
      { label: '+15 Stelle', apply: () => updateStars(15, 'Ruota dei Premi') },
      { label: '+25 Stelle Jackpot!', apply: () => updateStars(25, 'Jackpot alla Ruota') },
      { label: 'Pozione Doppia Stella (5 min)', apply: () => { state.doubleStarsUntil = Date.now() + 5 * 60 * 1000; saveState(); showToast('Pozione 2x Stelle attiva per 5 minuti!'); } },
      { label: 'Scudo Anti-Melma (+2)', apply: () => { state.slimeShields += 2; saveState(); showToast('+2 Scudi Anti-Melma aggiunti!'); } },
      { label: 'Tempo Extra (+1 gettone)', apply: () => { state.extraTimeTokens += 1; saveState(); showToast('+1 Gettone Tempo Extra aggiunto!'); } }
    ];

    stage.innerHTML = `
      <div class="text-center space-y-4">
        <div id="wheel-display" class="mx-auto w-32 h-32 rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 border-4 border-white flex items-center justify-center text-5xl shadow-xl">🎡</div>
        <p id="wheel-result" class="font-bold text-cyan-200 text-sm">
          ${freeAvailable ? 'Hai 1 giro gratuito disponibile oggi!' : 'Giro gratuito gia usato oggi. Puoi girare ancora per 10 stelle.'}
        </p>
        <button type="button" id="spin-wheel-btn" class="game-btn btn-fuse px-6 py-3 rounded-2xl font-extrabold text-white">
          ${freeAvailable ? 'Gira Gratis!' : 'Gira (10 ⭐)'}
        </button>
      </div>
    `;

    stage.querySelector('#spin-wheel-btn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const isFree = state.lastWheelDay !== today;
      if (!isFree && getDisplayedStars() < 10) {
        showToast('Servono almeno 10 stelle per un giro extra!');
        return;
      }
      if (!isFree) updateStars(-10);
      state.lastWheelDay = today;
      state.stats.wheelSpins += 1;
      saveState();

      btn.disabled = true;
      const wheel = stage.querySelector('#wheel-display');
      wheel.classList.add('animate-spin');
      playTone('E5', '8n');
      setTimeout(() => {
        wheel.classList.remove('animate-spin');
        const prize = prizes[Math.floor(Math.random() * prizes.length)];
        prize.apply();
        stage.querySelector('#wheel-result').textContent = `Premio vinto: ${prize.label}`;
        btn.disabled = false;
        btn.textContent = 'Gira (10 ⭐)';
      }, 1100);
    });
  }

  function renderAccessories(stage) {
    clearStage();
    const hat = findAccessory('hat', state.equippedAccessories.hat);
    const glasses = findAccessory('glasses', state.equippedAccessories.glasses);
    const frame = findAccessory('frame', state.equippedAccessories.frame);
    const trail = findAccessory('trail', state.equippedAccessories.trail);

    stage.innerHTML = `
      <div class="space-y-4 max-h-[390px] overflow-y-auto pr-1">
        <div class="flex flex-col sm:flex-row items-center gap-4 bg-slate-900/80 border-2 border-cyan-400/40 rounded-2xl p-3">
          <div id="acc-preview-box" class="relative w-24 h-24 shrink-0 rounded-2xl bg-indigo-950 border-4 flex items-center justify-center text-5xl" style="border-color: ${frame ? frame.border : '#38bdf8'}; box-shadow: ${frame ? frame.glow : 'none'};">
            ${hat ? `<span class="acc-overlay-hat" style="font-size:1.5rem;top:-6px;" aria-hidden="true">${hat.icon}</span>` : ''}
            <span aria-hidden="true">👾</span>
            ${glasses ? `<span class="acc-overlay-glasses" style="font-size:1.35rem;top:46%;" aria-hidden="true">${glasses.icon}</span>` : ''}
          </div>
          <div class="text-xs sm:text-sm space-y-1 text-center sm:text-left">
            <div class="font-bold text-lime-300">Anteprima Accessori Attivi</div>
            <div class="text-slate-200">Cappello: <strong>${hat ? `${hat.icon} ${hat.name}` : 'Nessuno'}</strong></div>
            <div class="text-slate-200">Occhiali: <strong>${glasses ? `${glasses.icon} ${glasses.name}` : 'Nessuno'}</strong></div>
            <div class="text-slate-200">Aura Capsule: <strong>${frame ? `${frame.icon} ${frame.name}` : 'Classica'}</strong></div>
            <div class="text-slate-200">Scia Tocco: <strong>${trail ? `${trail.icon} ${trail.name}` : 'Disattiva'}</strong></div>
          </div>
        </div>
        <div id="acc-sections" class="space-y-4"></div>
      </div>
    `;

    const sections = stage.querySelector('#acc-sections');
    Object.keys(ACCESSORIES).forEach((slot) => {
      const sec = document.createElement('section');
      sec.innerHTML = `<h3 class="text-sm sm:text-base font-bold text-cyan-300 mb-2">${ACCESSORY_LABELS[slot]}</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>`;
      const grid = sec.querySelector('div');

      ACCESSORIES[slot].forEach((item) => {
        const unlocked = state.unlockedAccessories.includes(item.id);
        const equipped = state.equippedAccessories[slot] === item.id;
        const card = document.createElement('div');
        card.className = `p-2.5 rounded-xl bg-slate-900/80 border ${equipped ? 'border-lime-400' : 'border-purple-400/40'} flex items-center justify-between gap-2`;
        card.innerHTML = `
          <div class="min-w-0">
            <div class="font-bold text-xs sm:text-sm truncate">${item.icon} ${item.name}</div>
            <div class="text-[11px] text-amber-300">${unlocked ? (equipped ? 'Indossato' : 'Sbloccato') : `${item.cost} ⭐`}</div>
          </div>
          <button type="button" aria-pressed="${equipped ? 'true' : 'false'}" class="game-btn ${equipped ? 'btn-pink' : unlocked ? 'btn-cyan' : 'btn-amber'} px-2.5 py-1 rounded-lg text-xs font-bold shrink-0">
            ${equipped ? 'Togli' : unlocked ? 'Metti' : 'Compra'}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (!unlocked) {
            if (getDisplayedStars() < item.cost) return showToast(`Servono ${item.cost} stelle!`);
            updateStars(-item.cost);
            state.unlockedAccessories.push(item.id);
            state.equippedAccessories[slot] = item.id;
            playTone('G5', '8n');
            showToast(`${item.icon} ${item.name} sbloccato e indossato!`);
          } else {
            state.equippedAccessories[slot] = equipped ? '' : item.id;
            playTone(equipped ? 'C4' : 'E5', '16n');
          }
          saveState();
          applyAccessories();
          renderAccessories(stage);
        });
        grid.appendChild(card);
      });

      sections.appendChild(sec);
    });
  }

  function renderRewards(stage) {
    clearStage();
    const doubleActive = Date.now() < state.doubleStarsUntil;
    stage.innerHTML = `
      <div class="space-y-5 max-h-[380px] overflow-y-auto pr-1">
        <section>
          <h3 class="text-base font-bold text-lime-300 mb-2">Potenziamenti Rapidi</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" id="buy-double" class="game-btn btn-amber p-2.5 rounded-xl text-xs font-bold">
              Pozione 2x (20 ⭐) ${doubleActive ? '- Attiva!' : ''}
            </button>
            <button type="button" id="buy-shield" class="game-btn btn-cyan p-2.5 rounded-xl text-xs font-bold text-white">
              Scudo Melma (15 ⭐) [${state.slimeShields}]
            </button>
            <button type="button" id="buy-time" class="game-btn btn-purple p-2.5 rounded-xl text-xs font-bold text-white">
              Tempo +5s (15 ⭐) [${state.extraTimeTokens}]
            </button>
          </div>
        </section>

        <section>
          <h3 class="text-base font-bold text-cyan-300 mb-2">Temi del Laboratorio</h3>
          <div id="rewards-themes" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
        </section>

        <section>
          <h3 class="text-base font-bold text-pink-300 mb-2">Adesivi Scienziato</h3>
          <div id="rewards-stickers" class="grid grid-cols-2 gap-2"></div>
        </section>

        <section>
          <h3 class="text-base font-bold text-amber-300 mb-2">Medaglie e Obiettivi</h3>
          <div id="rewards-achievements" class="space-y-2"></div>
        </section>
      </div>
    `;

    stage.querySelector('#buy-double').addEventListener('click', () => {
      if (getDisplayedStars() < 20) return showToast('Servono 20 stelle!');
      updateStars(-20);
      state.doubleStarsUntil = Date.now() + 5 * 60 * 1000;
      saveState();
      showToast('Pozione Doppia Stella attiva per 5 minuti!');
      renderRewards(stage);
    });
    stage.querySelector('#buy-shield').addEventListener('click', () => {
      if (getDisplayedStars() < 15) return showToast('Servono 15 stelle!');
      updateStars(-15);
      state.slimeShields += 1;
      saveState();
      renderRewards(stage);
    });
    stage.querySelector('#buy-time').addEventListener('click', () => {
      if (getDisplayedStars() < 15) return showToast('Servono 15 stelle!');
      updateStars(-15);
      state.extraTimeTokens += 1;
      saveState();
      renderRewards(stage);
    });

    const themesWrap = stage.querySelector('#rewards-themes');
    THEMES.forEach((t) => {
      const unlocked = state.unlockedThemes.includes(t.id);
      const row = document.createElement('div');
      row.className = 'p-2.5 rounded-xl bg-slate-900/80 border border-indigo-400/40 flex items-center justify-between gap-2';
      row.innerHTML = `
        <div>
          <div class="font-bold text-xs sm:text-sm">${t.name}</div>
          <div class="text-[11px] text-amber-300">${unlocked ? 'Sbloccato' : `${t.cost} ⭐`}</div>
        </div>
        <button type="button" class="game-btn ${unlocked ? 'btn-cyan' : 'btn-amber'} px-2.5 py-1 rounded-lg text-xs font-bold">
          ${state.activeTheme === t.id ? 'Attivo' : unlocked ? 'Usa' : 'Compra'}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (!unlocked) {
          if (getDisplayedStars() < t.cost) return showToast(`Servono ${t.cost} stelle!`);
          updateStars(-t.cost);
          state.unlockedThemes.push(t.id);
        }
        applyTheme(t.id);
        renderRewards(stage);
      });
      themesWrap.appendChild(row);
    });

    const stickerWrap = stage.querySelector('#rewards-stickers');
    STICKERS.forEach((st) => {
      const unlocked = state.unlockedStickers.includes(st.id);
      const row = document.createElement('div');
      row.className = 'p-2.5 rounded-xl bg-slate-900/80 border border-pink-400/40 flex items-center justify-between gap-2';
      row.innerHTML = `
        <div class="text-xs font-bold">${st.icon} ${st.name}</div>
        <button type="button" class="game-btn ${unlocked ? 'btn-purple' : 'btn-amber'} px-2 py-1 rounded-lg text-xs font-bold">
          ${state.activeSticker === st.id ? 'Attivo' : unlocked ? 'Usa' : `${st.cost} ⭐`}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (!unlocked) {
          if (getDisplayedStars() < st.cost) return showToast(`Servono ${st.cost} stelle!`);
          updateStars(-st.cost);
          state.unlockedStickers.push(st.id);
        }
        applySticker(st.id);
        renderRewards(stage);
      });
      stickerWrap.appendChild(row);
    });

    const achWrap = stage.querySelector('#rewards-achievements');
    ACHIEVEMENTS.forEach((ach) => {
      const ready = ach.check(state);
      const claimed = Boolean(state.claimedAchievements[ach.id]);
      const row = document.createElement('div');
      row.className = 'p-2.5 rounded-xl bg-slate-900/80 border border-amber-400/40 flex items-center justify-between gap-2';
      row.innerHTML = `
        <div>
          <div class="font-bold text-xs sm:text-sm">${ach.title}</div>
          <div class="text-[11px] text-slate-300">${ach.desc}</div>
        </div>
        <button type="button" ${!ready || claimed ? 'disabled' : ''} class="game-btn btn-fuse px-2.5 py-1 rounded-lg text-xs font-bold text-white">
          ${claimed ? 'Riscattata' : `+${ach.reward} ⭐`}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (!ready || claimed) return;
        state.claimedAchievements[ach.id] = true;
        updateStars(ach.reward, `Medaglia ${ach.title}`);
        renderRewards(stage);
      });
      achWrap.appendChild(row);
    });
  }

  function createHubDialog() {
    const dialog = document.createElement('dialog');
    dialog.id = 'arcade-hub-dialog';
    dialog.className = 'rounded-3xl bg-slate-900 text-white border-4 border-lime-400 p-4 sm:p-6 max-w-2xl w-[95%] shadow-2xl backdrop:bg-slate-950/85';
    dialog.setAttribute('aria-labelledby', 'arcade-hub-title');
    dialog.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-4">
        <h2 id="arcade-hub-title" class="text-xl sm:text-2xl font-extrabold text-lime-300">Sala Giochi, Accessori e Premi</h2>
        <button type="button" id="close-arcade-hub" class="game-btn btn-pink px-3 py-1.5 rounded-xl font-bold text-white" aria-label="Chiudi sala giochi">✕</button>
      </div>
      <div id="arcade-live-status" class="sr-only" aria-live="polite"></div>
      <nav role="tablist" aria-label="Sezioni sala giochi" class="flex flex-wrap gap-1.5 mb-4">
        <button type="button" role="tab" aria-selected="true" data-tab="whack" class="game-btn btn-cyan px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white">Acchiappa</button>
        <button type="button" role="tab" aria-selected="false" data-tab="memory" class="game-btn btn-purple px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white">Memoria</button>
        <button type="button" role="tab" aria-selected="false" data-tab="simon" class="game-btn btn-amber px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold">Provette</button>
        <button type="button" role="tab" aria-selected="false" data-tab="quiz" class="game-btn btn-cyan px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white">Quiz</button>
        <button type="button" role="tab" aria-selected="false" data-tab="wheel" class="game-btn btn-pink px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white">Ruota</button>
        <button type="button" role="tab" aria-selected="false" data-tab="accessories" class="game-btn btn-amber px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold">Accessori</button>
        <button type="button" role="tab" aria-selected="false" data-tab="rewards" class="game-btn btn-purple px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white">Premi Plus</button>
      </nav>
      <section id="arcade-stage" class="min-h-[260px] bg-indigo-950/75 border-2 border-indigo-400/40 rounded-2xl p-4"></section>
    `;
    document.body.appendChild(dialog);
    dialog.querySelector('#close-arcade-hub').addEventListener('click', () => {
      clearStage();
      dialog.close();
    });
    dialog.addEventListener('cancel', clearStage);
    return dialog;
  }

  window.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.activeTheme);
    if (state.activeSticker) applySticker(state.activeSticker);
    applyAccessories();
    setupTouchTrail();

    const soundBtn = document.getElementById('btn-toggle-sound');
    const controls = soundBtn ? soundBtn.parentElement : document.querySelector('header');
    if (!controls) return;

    const dialog = createHubDialog();
    const stage = dialog.querySelector('#arcade-stage');

    const btnGames = document.createElement('button');
    btnGames.id = 'btn-open-arcade';
    btnGames.type = 'button';
    btnGames.className = 'game-btn btn-fuse rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-bold text-xs sm:text-base flex items-center gap-1 text-white';
    btnGames.innerHTML = '<span aria-hidden="true">🎮</span><span>Giochi</span>';
    btnGames.addEventListener('click', () => {
      renderWhack(stage);
      dialog.showModal();
    });
    controls.prepend(btnGames);

    const renderMap = {
      whack: renderWhack,
      memory: renderMemory,
      simon: renderSimon,
      quiz: renderQuiz,
      wheel: renderWheel,
      accessories: renderAccessories,
      rewards: renderRewards
    };

    dialog.querySelectorAll('[role="tab"]').forEach((tab) => {
      tab.addEventListener('click', () => {
        dialog.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', 'false'));
        tab.setAttribute('aria-selected', 'true');
        const fn = renderMap[tab.dataset.tab];
        if (fn) fn(stage);
      });
    });
  });
})();

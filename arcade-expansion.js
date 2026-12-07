(() => {
  const STORAGE_KEY = 'fabbrica_mostri_arcade_v2';
  const DEFAULT_STATE = {
    extraStars: 0,
    unlockedThemes: ['default'],
    activeTheme: 'default',
    unlockedStickers: [],
    activeSticker: '',
    unlockedAccessories: [
      'hair_punk', 'hair_afro', 'hair_pigtails',
      'hat_cap', 'gl_round', 'bd_mustache',
      'cl_bowtie', 'cl_tie', 'pr_wand'
    ],
    equippedAccessories: {
      hair: '',
      hat: '',
      glasses: '',
      beard: '',
      clothes: '',
      prop: '',
      frame: '',
      trail: ''
    },
    monsterOutfits: {},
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
  let revealCategory = 'hair';

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const mergedUnlocked = Array.from(new Set([
        ...DEFAULT_STATE.unlockedAccessories,
        ...(Array.isArray(parsed.unlockedAccessories) ? parsed.unlockedAccessories : [])
      ]));
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        unlockedAccessories: mergedUnlocked,
        equippedAccessories: { ...DEFAULT_STATE.equippedAccessories, ...(parsed.equippedAccessories || {}) },
        monsterOutfits: { ...(parsed.monsterOutfits || {}) },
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
    hair: [
      { id: 'hair_punk', icon: '⚡', name: 'Ciuffo Punk', cost: 0, svg: '<path d="M76 52 L88 18 L100 44 L112 14 L122 48 L134 24 L132 54 Z" fill="#ec4899" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/>' },
      { id: 'hair_afro', icon: '☁️', name: 'Riccioli Afro', cost: 0, svg: '<g fill="#581c87" stroke="#c084fc" stroke-width="3"><circle cx="72" cy="46" r="16"/><circle cx="92" cy="34" r="18"/><circle cx="114" cy="34" r="18"/><circle cx="132" cy="46" r="16"/></g>' },
      { id: 'hair_pigtails', icon: '🎀', name: 'Codini Simpatici', cost: 0, svg: '<g stroke="#fff" stroke-width="2.5"><ellipse cx="52" cy="54" rx="14" ry="20" fill="#f59e0b" transform="rotate(-18 52 54)"/><ellipse cx="148" cy="54" rx="14" ry="20" fill="#f59e0b" transform="rotate(18 148 54)"/><circle cx="62" cy="44" r="6" fill="#ec4899"/><circle cx="138" cy="44" r="6" fill="#ec4899"/></g>' },
      { id: 'hair_rainbow', icon: '🌈', name: 'Cresta Arcobaleno', cost: 15, svg: '<g stroke="#fff" stroke-width="2"><path d="M84 48 L92 14 L100 46 Z" fill="#ef4444"/><path d="M94 46 L102 10 L110 46 Z" fill="#facc15"/><path d="M104 48 L114 14 L122 48 Z" fill="#22d3ee"/></g>' },
      { id: 'hair_long', icon: '✨', name: 'Chioma Lunga', cost: 15, svg: '<path d="M58 52 C52 95 48 128 60 144 C66 112 68 78 72 56 Z M142 52 C148 95 152 128 140 144 C134 112 132 78 128 56 Z M66 48 Q100 22 134 48 Q100 38 66 48 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>' },
      { id: 'hair_mad', icon: '🧪', name: 'Capelli Scienziato', cost: 20, svg: '<path d="M56 62 L38 42 L62 46 L52 24 L76 38 L86 16 L100 34 L114 16 L124 38 L148 24 L138 46 L162 42 L144 62 Q100 44 56 62 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5" stroke-linejoin="round"/>' }
    ],
    hat: [
      { id: 'hat_cap', icon: '🧢', name: 'Berretto Sport', cost: 0, svg: '<g stroke="#fff" stroke-width="2.5"><path d="M64 46 C66 20 134 20 136 46 Z" fill="#0ea5e9"/><path d="M60 46 H154 C150 54 136 54 124 50 H60 Z" fill="#0284c7"/></g>' },
      { id: 'hat_top', icon: '🎩', name: 'Cilindro Magico', cost: 15, svg: '<g stroke="#facc15" stroke-width="2.5"><rect x="74" y="10" width="52" height="34" rx="5" fill="#1e1b4b"/><rect x="74" y="34" width="52" height="8" fill="#ec4899"/><ellipse cx="100" cy="45" rx="44" ry="7" fill="#1e1b4b"/></g>' },
      { id: 'hat_crown', icon: '👑', name: 'Corona Dorata', cost: 20, svg: '<g stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"><path d="M66 46 L72 18 L88 32 L100 12 L112 32 L128 18 L134 46 Z" fill="#facc15"/><circle cx="100" cy="36" r="4.5" fill="#ef4444"/><circle cx="82" cy="38" r="3.5" fill="#38bdf8"/><circle cx="118" cy="38" r="3.5" fill="#38bdf8"/></g>' },
      { id: 'hat_wizard', icon: '🧙', name: 'Cappello Mago', cost: 25, svg: '<g stroke="#fde047" stroke-width="2.5" stroke-linejoin="round"><path d="M62 46 L102 4 L138 46 Z" fill="#6d28d9"/><ellipse cx="100" cy="47" rx="48" ry="8" fill="#5b21b6"/><circle cx="98" cy="24" r="3.5" fill="#fde047"/><circle cx="112" cy="36" r="2.5" fill="#fde047"/></g>' },
      { id: 'hat_astro', icon: '👩‍🚀', name: 'Casco Spaziale', cost: 30, svg: '<circle cx="100" cy="76" r="56" fill="rgba(186,230,253,0.18)" stroke="#e0f2fe" stroke-width="5"/><path d="M66 46 C76 34 94 30 112 34" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>' },
      { id: 'hat_phones', icon: '🎧', name: 'Cuffie Neon', cost: 30, svg: '<g stroke="#22d3ee" stroke-width="4" fill="none"><path d="M52 78 C52 26 148 26 148 78"/><rect x="40" y="68" width="16" height="30" rx="8" fill="#ec4899" stroke="#fff" stroke-width="2.5"/><rect x="144" y="68" width="16" height="30" rx="8" fill="#ec4899" stroke="#fff" stroke-width="2.5"/></g>' }
    ],
    glasses: [
      { id: 'gl_round', icon: '👓', name: 'Occhiali Scienziato', cost: 0, svg: '<g fill="rgba(186,230,253,0.35)" stroke="#0f172a" stroke-width="4"><circle cx="78" cy="78" r="16"/><circle cx="122" cy="78" r="16"/><line x1="94" y1="78" x2="106" y2="78"/></g>' },
      { id: 'gl_cool', icon: '🕶️', name: 'Occhiali da Sole', cost: 15, svg: '<g stroke="#ffffff" stroke-width="2.5"><rect x="58" y="66" width="38" height="24" rx="7" fill="#0f172a"/><rect x="104" y="66" width="38" height="24" rx="7" fill="#0f172a"/><line x1="96" y1="74" x2="104" y2="74" stroke-width="4"/><line x1="66" y1="72" x2="78" y2="72" stroke="#38bdf8" stroke-width="2.5"/></g>' },
      { id: 'gl_star', icon: '⭐', name: 'Occhiali a Stella', cost: 20, svg: '<g fill="#facc15" stroke="#b45309" stroke-width="2.5"><polygon points="78,60 83,72 96,72 86,80 90,93 78,85 66,93 70,80 60,72 73,72"/><polygon points="122,60 127,72 140,72 130,80 134,93 122,85 110,93 114,80 104,72 117,72"/><line x1="92" y1="76" x2="108" y2="76" stroke="#b45309" stroke-width="4"/></g>' },
      { id: 'gl_visor', icon: '🥽', name: 'Visiera Laser', cost: 25, svg: '<rect x="56" y="65" width="88" height="24" rx="12" fill="rgba(34,211,238,0.65)" stroke="#cffafe" stroke-width="3.5"/><line x1="68" y1="77" x2="132" y2="77" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' },
      { id: 'gl_mono', icon: '🧐', name: 'Monocolo Oro', cost: 20, svg: '<g fill="none" stroke="#facc15" stroke-width="3.5"><circle cx="122" cy="78" r="16" fill="rgba(254,249,195,0.28)"/><path d="M136 88 Q144 114 134 136" stroke-dasharray="4 3"/></g>' }
    ],
    beard: [
      { id: 'bd_mustache', icon: '🥸', name: 'Baffi a Manubrio', cost: 0, svg: '<path d="M100 106 C90 96 74 96 66 108 C76 112 88 112 100 108 C112 112 124 112 134 108 C126 96 110 96 100 106 Z" fill="#451a03" stroke="#fef3c7" stroke-width="2"/>' },
      { id: 'bd_wizard', icon: '🧙', name: 'Barba da Saggio', cost: 15, svg: '<path d="M70 106 Q100 116 130 106 Q126 144 100 156 Q74 144 70 106 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2.5"/>' },
      { id: 'bd_goatee', icon: '🎸', name: 'Pizzetto Rock', cost: 15, svg: '<path d="M86 114 Q100 120 114 114 L106 138 Q100 144 94 138 Z" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>' },
      { id: 'bd_pirate', icon: '🏴‍☠️', name: 'Baffoni Pirata', cost: 20, svg: '<path d="M62 110 Q80 94 100 106 Q120 94 138 110 Q122 124 100 114 Q78 124 62 110 Z" fill="#7c2d12" stroke="#fdba74" stroke-width="2"/>' },
      { id: 'bd_rainbow', icon: '🌈', name: 'Barba Arcobaleno', cost: 25, svg: '<g stroke="#fff" stroke-width="1.5"><path d="M74 108 Q100 118 126 108 L120 124 Q100 132 80 124 Z" fill="#f43f5e"/><path d="M80 124 Q100 132 120 124 L112 138 Q100 146 88 138 Z" fill="#facc15"/><path d="M88 138 Q100 146 112 138 L100 154 Z" fill="#22d3ee"/></g>' }
    ],
    clothes: [
      { id: 'cl_bowtie', icon: '🎀', name: 'Papillon Rosso', cost: 0, svg: '<g stroke="#fff" stroke-width="2" stroke-linejoin="round"><polygon points="74,132 98,144 74,156" fill="#ef4444"/><polygon points="126,132 102,144 126,156" fill="#ef4444"/><circle cx="100" cy="144" r="6" fill="#b91c1c"/></g>' },
      { id: 'cl_tie', icon: '👔', name: 'Cravatta Elegante', cost: 0, svg: '<g stroke="#fff" stroke-width="2" stroke-linejoin="round"><polygon points="94,136 106,136 103,146 97,146" fill="#2563eb"/><polygon points="97,146 103,146 109,176 100,186 91,176" fill="#3b82f6"/></g>' },
      { id: 'cl_scarf', icon: '🧣', name: 'Sciarpa Calda', cost: 15, svg: '<g stroke="#fff" stroke-width="2"><rect x="64" y="132" width="72" height="16" rx="8" fill="#10b981"/><rect x="114" y="144" width="16" height="32" rx="5" fill="#059669"/><line x1="76" y1="132" x2="76" y2="148" stroke="#facc15" stroke-width="3"/><line x1="96" y1="132" x2="96" y2="148" stroke="#facc15" stroke-width="3"/></g>' },
      { id: 'cl_cape', icon: '🦸', name: 'Mantello Eroe', cost: 20, svg: '<path d="M64 134 Q100 146 136 134 L156 188 Q100 176 44 188 Z" fill="#dc2626" fill-opacity="0.88" stroke="#facc15" stroke-width="3"/>' },
      { id: 'cl_chain', icon: '📿', name: 'Collana Oro', cost: 25, svg: '<g fill="none" stroke="#facc15" stroke-width="4"><path d="M68 134 Q100 162 132 134"/><circle cx="100" cy="156" r="8" fill="#fde047" stroke="#92400e" stroke-width="2.5"/></g>' },
      { id: 'cl_coat', icon: '🥼', name: 'Camice Laboratorio', cost: 30, svg: '<g stroke="#94a3b8" stroke-width="2.5"><path d="M60 138 L86 138 L98 164 L98 190 L52 190 Z" fill="#f8fafc"/><path d="M140 138 L114 138 L102 164 L102 190 L148 190 Z" fill="#f8fafc"/><rect x="116" y="164" width="16" height="12" rx="2" fill="#38bdf8"/></g>' }
    ],
    prop: [
      { id: 'pr_wand', icon: '🪄', name: 'Bacchetta Magica', cost: 0, svg: '<g stroke="#fff" stroke-width="2"><line x1="152" y1="160" x2="178" y2="112" stroke="#7c3aed" stroke-width="6" stroke-linecap="round"/><polygon points="178,98 182,108 193,108 184,115 188,125 178,119 168,125 172,115 163,108 174,108" fill="#facc15"/></g>' },
      { id: 'pr_balloon', icon: '🎈', name: 'Palloncino Stella', cost: 15, svg: '<g><path d="M168 130 Q162 154 156 172" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><ellipse cx="170" cy="108" rx="18" ry="22" fill="#f43f5e" stroke="#fff" stroke-width="2.5"/><circle cx="164" cy="100" r="4" fill="#fff" opacity="0.6"/></g>' },
      { id: 'pr_saber', icon: '⚔️', name: 'Spada Laser', cost: 25, svg: '<g><rect x="158" y="148" width="10" height="24" rx="3" fill="#475569" stroke="#cbd5e1" stroke-width="2"/><line x1="163" y1="148" x2="163" y2="86" stroke="#22d3ee" stroke-width="8" stroke-linecap="round"/><line x1="163" y1="148" x2="163" y2="86" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></g>' },
      { id: 'pr_guitar', icon: '🎸', name: 'Chitarra Rock', cost: 25, svg: '<g transform="rotate(24 166 144)" stroke="#fff" stroke-width="2"><rect x="163" y="96" width="6" height="44" fill="#78350f"/><ellipse cx="166" cy="152" rx="16" ry="20" fill="#ec4899"/><circle cx="166" cy="150" r="5" fill="#1e1b4b"/></g>' }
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
    hair: 'Capelli',
    hat: 'Cappelli',
    glasses: 'Occhiali',
    beard: 'Barba e Baffi',
    clothes: 'Vestiti',
    prop: 'Oggetti',
    frame: 'Aure Capsule',
    trail: 'Scie Tocco'
  };

  const DRESSUP_SLOTS = ['hair', 'hat', 'glasses', 'beard', 'clothes', 'prop'];

  const ACHIEVEMENTS = [
    { id: 'first_whack', title: 'Riflessi Lampo', desc: 'Completa una partita di Acchiappa Mostri', reward: 10, check: (s) => s.stats.whackWins >= 1 },
    { id: 'whack_pro', title: 'Cacciatore Esperto', desc: 'Completa 5 partite di Acchiappa Mostri', reward: 25, check: (s) => s.stats.whackWins >= 5 },
    { id: 'memory_win', title: 'Memoria di Ferro', desc: 'Completa Memoria Mostri', reward: 15, check: (s) => s.stats.memoryWins >= 1 },
    { id: 'simon_4', title: 'Maestro Musicale', desc: 'Raggiungi il livello 4 in Provette Musicali', reward: 20, check: (s) => s.stats.simonBest >= 4 },
    { id: 'quiz_5', title: 'Piccolo Genio', desc: 'Indovina 5 risposte nel Quiz del Professore', reward: 20, check: (s) => s.stats.quizCorrect >= 5 },
    { id: 'wheel_3', title: 'Fortuna Stellare', desc: 'Gira la Ruota dei Premi 3 volte', reward: 15, check: (s) => s.stats.wheelSpins >= 3 },
    { id: 'theme_3', title: 'Architetto del Lab', desc: 'Sblocca 3 temi del laboratorio', reward: 30, check: (s) => s.unlockedThemes.length >= 3 },
    { id: 'acc_12', title: 'Stilista dei Mostri', desc: 'Possiedi almeno 12 accessori nel guardaroba', reward: 25, check: (s) => s.unlockedAccessories.length >= 12 },
    { id: 'acc_combo', title: 'Look Completo', desc: 'Indossa capelli o cappello, occhiali e vestito insieme', reward: 30, check: (s) => Boolean((s.equippedAccessories.hair || s.equippedAccessories.hat) && s.equippedAccessories.glasses && s.equippedAccessories.clothes) }
  ];

  const QUIZ_QUESTIONS = [
    { q: 'Cosa succede quando fondi due mostri nella macchina?', opts: ['Nasce un mostro ibrido', 'Scompaiono le stelle', 'Si spegne il laboratorio'], a: 0 },
    { q: 'Quale strumento usa il laboratorio per produrre suoni?', opts: ['Tone.js sintetizzatore', 'Una tromba vera', 'Un giradischi'], a: 0 },
    { q: 'Dove vengono salvati i tuoi progressi dei mini-giochi?', opts: ['Nel browser (localStorage)', 'Su un foglio di carta', 'Sulla Luna'], a: 0 },
    { q: 'Cosa raddoppia la Pozione Doppia Stella?', opts: ['Le stelle vinte nei giochi', 'Il tempo del timer', 'Il numero di capsule'], a: 0 },
    { q: 'Quale mostro vale piu punti in Acchiappa Mostri?', opts: ['Il Mostro Dorato', 'La melma verde', 'La provetta vuota'], a: 0 },
    { q: 'Quante carte formano una coppia in Memoria Mostri?', opts: ['2 carte uguali', '3 carte diverse', '5 carte casuali'], a: 0 },
    { q: 'Cosa succede se trovi una melma in Acchiappa Mostri?', opts: ['Perdi 1 punto', 'Vinci 100 stelle', 'Cambia il tema'], a: 0 },
    { q: 'Come puoi vestire un mostro appena creato?', opts: ['Con la barra Vesti Mostro nella schermata di rivelazione', 'Spegni il telefono', 'Non si puo vestire'], a: 0 }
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

  function buildWardrobeSvgMarkup(outfit) {
    const order = ['clothes', 'hair', 'beard', 'glasses', 'hat', 'prop'];
    const parts = order.map((slot) => {
      const item = findAccessory(slot, outfit[slot]);
      return item && item.svg ? item.svg : '';
    }).join('');
    return `<svg class="wardrobe-svg-layer" viewBox="0 0 200 200" aria-hidden="true">${parts}</svg>`;
  }

  function injectAccessoryStyles() {
    if (document.getElementById('arcade-accessory-styles')) return;
    const style = document.createElement('style');
    style.id = 'arcade-accessory-styles';
    style.textContent = `
      .wardrobe-svg-layer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 26;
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

  function getCurrentRevealMonsterKey() {
    const nameEl = document.getElementById('reveal-name');
    const name = nameEl ? nameEl.textContent.trim() : '';
    return name || 'default';
  }

  function getActiveOutfitForStage(stageEl) {
    if (stageEl && stageEl.id === 'reveal-monster-stage') {
      const key = getCurrentRevealMonsterKey();
      if (state.monsterOutfits[key]) {
        return { ...state.equippedAccessories, ...state.monsterOutfits[key] };
      }
    }
    return state.equippedAccessories;
  }

  function applyWardrobeToElement(el, outfit) {
    if (!el) return;
    el.querySelectorAll('.wardrobe-svg-layer').forEach((n) => n.remove());
    el.insertAdjacentHTML('beforeend', buildWardrobeSvgMarkup(outfit));
  }

  function applyAccessories() {
    injectAccessoryStyles();
    const frame = findAccessory('frame', state.equippedAccessories.frame);

    ['pod-0', 'pod-1'].forEach((id) => {
      const pod = document.getElementById(id);
      if (!pod) return;
      applyWardrobeToElement(pod, state.equippedAccessories);
      if (frame) {
        pod.style.borderColor = frame.border;
        pod.style.boxShadow = frame.glow;
      } else {
        pod.style.borderColor = '';
        pod.style.boxShadow = '';
      }
    });

    const revealStage = document.getElementById('reveal-monster-stage');
    if (revealStage) {
      applyWardrobeToElement(revealStage, getActiveOutfitForStage(revealStage));
    }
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

  function equipOrBuyAccessory(slot, item, forCurrentReveal) {
    const unlocked = state.unlockedAccessories.includes(item.id);
    if (!unlocked) {
      if (getDisplayedStars() < item.cost) {
        showToast(`Servono ${item.cost} stelle per ${item.name}!`);
        return false;
      }
      updateStars(-item.cost);
      state.unlockedAccessories.push(item.id);
      showToast(`${item.icon} ${item.name} sbloccato!`);
      playTone('G5', '8n');
    }

    if (forCurrentReveal) {
      const key = getCurrentRevealMonsterKey();
      const current = { ...state.equippedAccessories, ...(state.monsterOutfits[key] || {}) };
      const nextVal = current[slot] === item.id ? '' : item.id;
      current[slot] = nextVal;
      state.monsterOutfits[key] = current;
      state.equippedAccessories[slot] = nextVal;
      playTone(nextVal ? 'E5' : 'C4', '16n');
    } else {
      const equipped = state.equippedAccessories[slot] === item.id;
      state.equippedAccessories[slot] = equipped ? '' : item.id;
      playTone(equipped ? 'C4' : 'E5', '16n');
    }

    saveState();
    applyAccessories();
    return true;
  }

  function renderRevealWardrobeBar() {
    const panel = document.getElementById('reveal-wardrobe-panel');
    if (!panel) return;

    const revealStage = document.getElementById('reveal-monster-stage');
    const outfit = getActiveOutfitForStage(revealStage);

    panel.innerHTML = `
      <div class="flex items-center justify-between gap-1 mb-2">
        <span class="text-xs font-extrabold text-lime-300">👗 Vesti questo Mostro</span>
        <div class="flex gap-1">
          <button type="button" id="reveal-acc-random" class="game-btn btn-amber px-2 py-0.5 rounded-lg text-[11px] font-bold">🎲 A Caso</button>
          <button type="button" id="reveal-acc-clear" class="game-btn btn-pink px-2 py-0.5 rounded-lg text-[11px] font-bold text-white">🧹 Pulisci</button>
        </div>
      </div>
      <div id="reveal-acc-cats" class="flex flex-wrap justify-center gap-1 mb-2"></div>
      <div id="reveal-acc-items" class="flex gap-1.5 overflow-x-auto pb-1"></div>
    `;

    const catsWrap = panel.querySelector('#reveal-acc-cats');
    DRESSUP_SLOTS.forEach((slot) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = revealCategory === slot;
      btn.className = `px-2 py-1 rounded-lg text-[11px] font-bold transition ${active ? 'bg-cyan-400 text-slate-950' : 'bg-indigo-950/90 text-cyan-200 border border-cyan-400/30'}`;
      btn.textContent = ACCESSORY_LABELS[slot];
      btn.addEventListener('click', () => {
        revealCategory = slot;
        renderRevealWardrobeBar();
      });
      catsWrap.appendChild(btn);
    });

    const itemsWrap = panel.querySelector('#reveal-acc-items');
    ACCESSORIES[revealCategory].forEach((item) => {
      const unlocked = state.unlockedAccessories.includes(item.id);
      const equipped = outfit[revealCategory] === item.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', equipped ? 'true' : 'false');
      btn.className = `shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border-2 transition ${equipped ? 'bg-lime-500/30 border-lime-300 text-white' : unlocked ? 'bg-slate-900/90 border-purple-400/40 text-slate-100' : 'bg-amber-950/70 border-amber-400/60 text-amber-200'}`;
      btn.innerHTML = `${item.icon} ${item.name}${unlocked ? '' : ` (${item.cost}⭐)`}`;
      btn.addEventListener('click', () => {
        equipOrBuyAccessory(revealCategory, item, true);
        renderRevealWardrobeBar();
      });
      itemsWrap.appendChild(btn);
    });

    panel.querySelector('#reveal-acc-random').addEventListener('click', () => {
      const key = getCurrentRevealMonsterKey();
      const next = { ...state.equippedAccessories };
      DRESSUP_SLOTS.forEach((slot) => {
        const owned = ACCESSORIES[slot].filter((a) => state.unlockedAccessories.includes(a.id));
        if (owned.length > 0 && Math.random() < 0.75) {
          next[slot] = owned[Math.floor(Math.random() * owned.length)].id;
        } else {
          next[slot] = '';
        }
      });
      state.monsterOutfits[key] = next;
      state.equippedAccessories = next;
      saveState();
      applyAccessories();
      playTone('G5', '8n');
      renderRevealWardrobeBar();
    });

    panel.querySelector('#reveal-acc-clear').addEventListener('click', () => {
      const key = getCurrentRevealMonsterKey();
      const cleared = { ...state.equippedAccessories };
      DRESSUP_SLOTS.forEach((slot) => { cleared[slot] = ''; });
      state.monsterOutfits[key] = cleared;
      state.equippedAccessories = cleared;
      saveState();
      applyAccessories();
      playTone('C4', '16n');
      renderRevealWardrobeBar();
    });
  }

  function attachRevealWardrobeObserver() {
    const revealModal = document.getElementById('reveal-modal');
    const revealStage = document.getElementById('reveal-monster-stage');
    if (!revealModal || !revealStage) return;

    if (!document.getElementById('reveal-wardrobe-panel')) {
      const panel = document.createElement('section');
      panel.id = 'reveal-wardrobe-panel';
      panel.setAttribute('aria-label', 'Accessori per il mostro generato');
      panel.className = 'relative z-20 mt-2 mb-3 p-2.5 rounded-2xl bg-slate-950/75 border-2 border-cyan-400/40 text-left';
      revealStage.parentElement.insertBefore(panel, revealStage.nextSibling);
    }

    let syncing = false;
    const stageObserver = new MutationObserver(() => {
      if (syncing) return;
      syncing = true;
      applyWardrobeToElement(revealStage, getActiveOutfitForStage(revealStage));
      renderRevealWardrobeBar();
      setTimeout(() => { syncing = false; }, 30);
    });
    stageObserver.observe(revealStage, { childList: true });

    const modalObserver = new MutationObserver(() => {
      if (!revealModal.classList.contains('hidden')) {
        applyWardrobeToElement(revealStage, getActiveOutfitForStage(revealStage));
        renderRevealWardrobeBar();
      }
    });
    modalObserver.observe(revealModal, { attributes: true, attributeFilter: ['class'] });

    renderRevealWardrobeBar();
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
    const frame = findAccessory('frame', state.equippedAccessories.frame);

    stage.innerHTML = `
      <div class="space-y-4 max-h-[410px] overflow-y-auto pr-1">
        <div class="flex flex-col sm:flex-row items-center gap-4 bg-slate-900/80 border-2 border-cyan-400/40 rounded-2xl p-3">
          <div id="acc-preview-box" class="relative w-32 h-32 shrink-0 rounded-2xl bg-indigo-950 border-4 flex items-center justify-center" style="border-color: ${frame ? frame.border : '#38bdf8'}; box-shadow: ${frame ? frame.glow : 'none'};">
            <svg viewBox="0 0 200 200" class="w-full h-full" aria-hidden="true">
              <ellipse cx="100" cy="112" rx="48" ry="54" fill="#a3e635" stroke="#ecfccb" stroke-width="5"/>
              <circle cx="80" cy="82" r="10" fill="#ffffff"/>
              <circle cx="120" cy="82" r="10" fill="#ffffff"/>
              <circle cx="82" cy="82" r="5" fill="#0f172a"/>
              <circle cx="118" cy="82" r="5" fill="#0f172a"/>
              <path d="M84 114 Q100 128 116 114" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
            </svg>
            ${buildWardrobeSvgMarkup(state.equippedAccessories)}
          </div>
          <div class="text-xs sm:text-sm space-y-1.5 text-center sm:text-left">
            <div class="font-bold text-lime-300">Guardaroba del Mostro</div>
            <p class="text-slate-300 text-xs">Scegli capelli, cappelli, occhiali, barba, vestiti e oggetti. Puoi cambiarli anche subito dopo ogni fusione.</p>
            <button type="button" id="acc-clear-all" class="game-btn btn-pink px-3 py-1 rounded-xl text-xs font-bold text-white">Rimuovi tutto</button>
          </div>
        </div>
        <div id="acc-sections" class="space-y-4"></div>
      </div>
    `;

    stage.querySelector('#acc-clear-all').addEventListener('click', () => {
      Object.keys(state.equippedAccessories).forEach((k) => { state.equippedAccessories[k] = ''; });
      saveState();
      applyAccessories();
      renderAccessories(stage);
    });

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
            <div class="text-[11px] text-amber-300">${unlocked ? (equipped ? 'Indossato' : 'Gratis / Sbloccato') : `${item.cost} ⭐`}</div>
          </div>
          <button type="button" aria-pressed="${equipped ? 'true' : 'false'}" class="game-btn ${equipped ? 'btn-pink' : unlocked ? 'btn-cyan' : 'btn-amber'} px-2.5 py-1 rounded-lg text-xs font-bold shrink-0">
            ${equipped ? 'Togli' : unlocked ? 'Metti' : 'Compra'}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          equipOrBuyAccessory(slot, item, false);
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
    attachRevealWardrobeObserver();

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

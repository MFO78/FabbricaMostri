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
  let revealWardrobeOpen = false;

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

  const SVG_DEFS = `
    <defs class="monster-acc-defs">
      <linearGradient id="accGold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="55%" stop-color="#facc15"/>
        <stop offset="100%" stop-color="#ca8a04"/>
      </linearGradient>
      <linearGradient id="accPink" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f9a8d4"/>
        <stop offset="100%" stop-color="#db2777"/>
      </linearGradient>
      <linearGradient id="accBlue" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="accRed" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f87171"/>
        <stop offset="100%" stop-color="#b91c1c"/>
      </linearGradient>
      <linearGradient id="accPurple" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#c084fc"/>
        <stop offset="100%" stop-color="#6b21a8"/>
      </linearGradient>
      <linearGradient id="accLens" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
        <stop offset="50%" stop-color="#0f172a" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#1e293b" stop-opacity="0.96"/>
      </linearGradient>
      <linearGradient id="accSilver" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="#cbd5e1"/>
      </linearGradient>
      <linearGradient id="accBrown" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#92400e"/>
        <stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
      <linearGradient id="accRainbow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#ef4444"/>
        <stop offset="33%" stop-color="#facc15"/>
        <stop offset="66%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    </defs>
  `;

  // Coordinate normalizzate locali per ogni slot (centrate in 0,0)
  const ACCESSORIES = {
    hair: [
      { id: 'hair_punk', icon: '⚡', name: 'Ciuffo Punk', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"><path d="M-24 6 C-26 -8 -14 -24 -8 -28 C-8 -16 -2 -12 2 -32 C10 -16 14 -12 20 -24 C24 -10 24 0 22 6 Q0 -2 -24 6 Z" fill="url(#accPink)"/><path d="M-12 -14 C-8 -20 -4 -22 0 -24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.75"/></g>' },
      { id: 'hair_afro', icon: '☁️', name: 'Riccioli Afro', cost: 0, svg: '<g fill="url(#accPurple)" stroke="#1e1b4b" stroke-width="2.6"><circle cx="-26" cy="2" r="14"/><circle cx="-12" cy="-10" r="16"/><circle cx="10" cy="-11" r="16"/><circle cx="26" cy="2" r="14"/><circle cx="0" cy="-4" r="15" stroke="none"/><path d="M-18 -16 C-12 -22 -4 -22 2 -18" fill="none" stroke="#f3e8ff" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/></g>' },
      { id: 'hair_pigtails', icon: '🎀', name: 'Codini Simpatici', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.5"><ellipse cx="-42" cy="14" rx="13" ry="19" fill="url(#accGold)" transform="rotate(-22 -42 14)"/><ellipse cx="42" cy="14" rx="13" ry="19" fill="url(#accGold)" transform="rotate(22 42 14)"/><path d="M-28 2 Q0 -14 28 2 Q0 -4 -28 2 Z" fill="url(#accGold)"/><circle cx="-32" cy="2" r="6" fill="url(#accPink)"/><circle cx="32" cy="2" r="6" fill="url(#accPink)"/></g>' },
      { id: 'hair_rainbow', icon: '🌈', name: 'Cresta Arcobaleno', cost: 15, svg: '<g stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"><path d="M-22 6 C-22 -14 -8 -30 0 -32 C10 -30 22 -14 22 6 Q0 -4 -22 6 Z" fill="url(#accRainbow)"/><path d="M-8 -18 Q0 -25 8 -18" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.75"/></g>' },
      { id: 'hair_long', icon: '✨', name: 'Chioma Lunga', cost: 15, layer: 'back', svg: '<g stroke="#1e1b4b" stroke-width="2.5"><path d="M-40 4 C-48 34 -48 64 -34 82 C-24 68 -24 38 -22 10 Z" fill="url(#accGold)"/><path d="M40 4 C48 34 48 64 34 82 C24 68 24 38 22 10 Z" fill="url(#accGold)"/><path d="M-36 6 Q0 -18 36 6 Q0 -6 -36 6 Z" fill="url(#accGold)"/></g>' },
      { id: 'hair_mad', icon: '🧪', name: 'Capelli Scienziato', cost: 20, svg: '<g stroke="#475569" stroke-width="2.4" stroke-linejoin="round"><path d="M-34 10 L-50 -8 L-28 -4 L-36 -24 L-14 -12 L-4 -30 L8 -14 L22 -28 L24 -8 L46 -18 L34 2 L50 8 L30 12 Q0 -4 -34 10 Z" fill="url(#accSilver)"/></g>' }
    ],
    hat: [
      { id: 'hat_cap', icon: '🧢', name: 'Berretto Sport', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"><path d="M-32 4 C-30 -20 30 -20 32 4 Z" fill="url(#accBlue)"/><path d="M-34 4 H46 C42 12 24 12 10 8 H-34 Z" fill="#0369a1"/><path d="M-16 -10 Q0 -16 14 -10" fill="none" stroke="#e0f2fe" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/></g>' },
      { id: 'hat_top', icon: '🎩', name: 'Cilindro Magico', cost: 15, svg: '<g stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"><ellipse cx="0" cy="4" rx="40" ry="7" fill="#1e293b"/><rect x="-24" y="-32" width="48" height="36" rx="6" fill="#0f172a"/><rect x="-24" y="-8" width="48" height="8" fill="url(#accPink)"/><line x1="-14" y1="-26" x2="-14" y2="-12" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.35"/></g>' },
      { id: 'hat_crown', icon: '👑', name: 'Corona Dorata', cost: 20, svg: '<g stroke="#78350f" stroke-width="2.6" stroke-linejoin="round"><path d="M-30 6 L-26 -22 L-10 -8 L0 -28 L10 -8 L26 -22 L30 6 Q0 12 -30 6 Z" fill="url(#accGold)"/><circle cx="0" cy="-4" r="4.5" fill="url(#accRed)" stroke="#fff" stroke-width="1.4"/><circle cx="-16" cy="-2" r="3.5" fill="url(#accBlue)" stroke="#fff" stroke-width="1.2"/><circle cx="16" cy="-2" r="3.5" fill="url(#accBlue)" stroke="#fff" stroke-width="1.2"/></g>' },
      { id: 'hat_wizard', icon: '🧙', name: 'Cappello Mago', cost: 25, svg: '<g stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"><ellipse cx="0" cy="6" rx="44" ry="8" fill="#4c1d95"/><path d="M-30 4 C-18 -14 -6 -28 4 -38 C10 -22 20 -10 30 4 Z" fill="url(#accPurple)"/><circle cx="0" cy="-14" r="3.5" fill="#fef08a" stroke="none"/><circle cx="12" cy="-4" r="2.5" fill="#fef08a" stroke="none"/></g>' },
      { id: 'hat_astro', icon: '👩‍🚀', name: 'Casco Spaziale', cost: 30, svg: '<g><circle cx="0" cy="24" r="50" fill="rgba(186,230,253,0.16)" stroke="#e0f2fe" stroke-width="4"/><path d="M-30 -2 C-20 -14 -4 -18 12 -14" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/></g>' },
      { id: 'hat_phones', icon: '🎧', name: 'Cuffie Neon', cost: 30, svg: '<g stroke="#1e1b4b" stroke-width="2.5"><path d="M-44 28 C-44 -18 44 -18 44 28" fill="none" stroke="#22d3ee" stroke-width="6" stroke-linecap="round"/><rect x="-54" y="18" width="16" height="28" rx="8" fill="url(#accPink)"/><rect x="38" y="18" width="16" height="28" rx="8" fill="url(#accPink)"/></g>' }
    ],
    glasses: [
      { id: 'gl_round', icon: '👓', name: 'Occhiali Scienziato', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="3.6" fill="rgba(186,230,253,0.32)"><circle cx="-21" cy="0" r="15"/><circle cx="21" cy="0" r="15"/><path d="M-6 0 Q0 -4 6 0" fill="none"/><path d="M-28 -6 L-20 -10" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/><path d="M14 -6 L22 -10" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/></g>' },
      { id: 'gl_cool', icon: '🕶️', name: 'Occhiali da Sole', cost: 15, svg: '<g stroke="#1e1b4b" stroke-width="2.8" stroke-linejoin="round"><path d="M-40 -10 H-4 L-7 8 C-9 13 -15 15 -22 15 C-31 15 -38 10 -40 -10 Z" fill="url(#accLens)"/><path d="M4 -10 H40 C38 10 31 15 22 15 C15 15 9 13 7 8 Z" fill="url(#accLens)"/><line x1="-6" y1="-6" x2="6" y2="-6" stroke-width="4"/><line x1="-32" y1="-4" x2="-22" y2="-4" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/><line x1="12" y1="-4" x2="22" y2="-4" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/></g>' },
      { id: 'gl_star', icon: '⭐', name: 'Occhiali a Stella', cost: 20, svg: '<g fill="url(#accGold)" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round"><polygon points="-22,-18 -17,-6 -4,-6 -14,2 -10,14 -22,6 -34,14 -30,2 -40,-6 -27,-6"/><polygon points="22,-18 27,-6 40,-6 30,2 34,14 22,6 10,14 14,2 4,-6 17,-6"/><line x1="-8" y1="-2" x2="8" y2="-2" stroke="#92400e" stroke-width="3.5"/></g>' },
      { id: 'gl_visor', icon: '🥽', name: 'Visiera Laser', cost: 25, svg: '<g><rect x="-42" y="-12" width="84" height="24" rx="12" fill="rgba(34,211,238,0.68)" stroke="#1e1b4b" stroke-width="3"/><line x1="-28" y1="-3" x2="28" y2="-3" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/></g>' },
      { id: 'gl_mono', icon: '🧐', name: 'Monocolo Oro', cost: 20, svg: '<g fill="none" stroke="url(#accGold)" stroke-width="3.5"><circle cx="21" cy="0" r="15" fill="rgba(254,249,195,0.28)"/><path d="M35 10 Q42 32 32 52" stroke="#facc15" stroke-width="2.4" stroke-dasharray="4 3"/></g>' }
    ],
    beard: [
      { id: 'bd_mustache', icon: '🥸', name: 'Baffi a Manubrio', cost: 0, svg: '<path d="M0 0 C-10 -10 -28 -8 -34 4 C-24 10 -12 8 0 3 C12 8 24 10 34 4 C28 -8 10 -10 0 0 Z" fill="url(#accBrown)" stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"/>' },
      { id: 'bd_wizard', icon: '🧙', name: 'Barba da Saggio', cost: 15, svg: '<path d="M-28 -2 Q0 8 28 -2 C26 24 14 40 0 44 C-14 40 -26 24 -28 -2 Z" fill="url(#accSilver)" stroke="#475569" stroke-width="2.4" stroke-linejoin="round"/>' },
      { id: 'bd_goatee', icon: '🎸', name: 'Pizzetto Rock', cost: 15, svg: '<path d="M-13 4 Q0 10 13 4 L7 26 Q0 32 -7 26 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>' },
      { id: 'bd_pirate', icon: '🏴‍☠️', name: 'Baffoni Pirata', cost: 20, svg: '<path d="M-36 4 Q-18 -12 0 0 Q18 -12 36 4 Q20 16 0 7 Q-20 16 -36 4 Z" fill="url(#accBrown)" stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"/>' },
      { id: 'bd_rainbow', icon: '🌈', name: 'Barba Arcobaleno', cost: 25, svg: '<path d="M-26 0 Q0 10 26 0 C22 22 12 36 0 40 C-12 36 -22 22 -26 0 Z" fill="url(#accRainbow)" stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"/>' }
    ],
    clothes: [
      { id: 'cl_bowtie', icon: '🎀', name: 'Papillon Rosso', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"><path d="M-26 -10 L-4 0 L-26 10 Q-30 0 -26 -10 Z" fill="url(#accRed)"/><path d="M26 -10 L4 0 L26 10 Q30 0 26 -10 Z" fill="url(#accRed)"/><circle cx="0" cy="0" r="6" fill="#991b1b"/></g>' },
      { id: 'cl_tie', icon: '👔', name: 'Cravatta Elegante', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"><polygon points="-7,-6 7,-6 4,4 -4,4" fill="#1d4ed8"/><polygon points="-4,4 4,4 10,32 0,42 -10,32" fill="url(#accBlue)"/></g>' },
      { id: 'cl_scarf', icon: '🧣', name: 'Sciarpa Calda', cost: 15, svg: '<g stroke="#1e1b4b" stroke-width="2.4" stroke-linejoin="round"><rect x="-34" y="-8" width="68" height="15" rx="7" fill="#10b981"/><rect x="12" y="4" width="15" height="28" rx="5" fill="#059669"/><line x1="-18" y1="-8" x2="-18" y2="7" stroke="#fef08a" stroke-width="3"/><line x1="2" y1="-8" x2="2" y2="7" stroke="#fef08a" stroke-width="3"/></g>' },
      { id: 'cl_cape', icon: '🦸', name: 'Mantello Eroe', cost: 20, layer: 'back', svg: '<path d="M-34 -6 Q0 4 34 -6 L54 46 Q0 36 -54 46 Z" fill="url(#accRed)" stroke="#facc15" stroke-width="3" stroke-linejoin="round"/>' },
      { id: 'cl_chain', icon: '📿', name: 'Collana Oro', cost: 25, svg: '<g fill="none" stroke="url(#accGold)" stroke-width="4"><path d="M-30 -6 Q0 22 30 -6" stroke-linecap="round"/><circle cx="0" cy="14" r="7.5" fill="url(#accGold)" stroke="#78350f" stroke-width="2.2"/></g>' },
      { id: 'cl_coat', icon: '🥼', name: 'Camice Laboratorio', cost: 30, svg: '<g stroke="#475569" stroke-width="2.4" stroke-linejoin="round"><path d="M-36 -6 L-12 -6 L-2 18 L-2 42 L-44 42 Z" fill="url(#accSilver)"/><path d="M36 -6 L12 -6 L2 18 L2 42 L44 42 Z" fill="url(#accSilver)"/><rect x="14" y="16" width="14" height="10" rx="2" fill="url(#accBlue)"/></g>' }
    ],
    prop: [
      { id: 'pr_wand', icon: '🪄', name: 'Bacchetta Magica', cost: 0, svg: '<g stroke="#1e1b4b" stroke-width="2.2" stroke-linejoin="round"><line x1="-10" y1="22" x2="12" y2="-16" stroke="url(#accPurple)" stroke-width="6" stroke-linecap="round"/><polygon points="12,-28 16,-18 26,-18 18,-12 21,-2 12,-8 3,-2 6,-12 -2,-18 8,-18" fill="url(#accGold)"/></g>' },
      { id: 'pr_balloon', icon: '🎈', name: 'Palloncino Stella', cost: 15, svg: '<g stroke="#1e1b4b" stroke-width="2.2"><path d="M6 -4 Q0 16 -4 32" fill="none" stroke="#e2e8f0" stroke-width="2.4"/><ellipse cx="8" cy="-22" rx="16" ry="20" fill="url(#accRed)"/><ellipse cx="2" cy="-28" rx="4" ry="6" fill="#fff" opacity="0.45" stroke="none"/></g>' },
      { id: 'pr_saber', icon: '⚔️', name: 'Spada Laser', cost: 25, svg: '<g><rect x="-2" y="10" width="10" height="22" rx="3" fill="#475569" stroke="#1e1b4b" stroke-width="2.2"/><line x1="3" y1="10" x2="3" y2="-38" stroke="#22d3ee" stroke-width="8" stroke-linecap="round"/><line x1="3" y1="10" x2="3" y2="-38" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></g>' },
      { id: 'pr_guitar', icon: '🎸', name: 'Chitarra Rock', cost: 25, svg: '<g transform="rotate(20 4 4)" stroke="#1e1b4b" stroke-width="2.2"><rect x="1" y="-34" width="6" height="36" rx="2" fill="url(#accBrown)"/><ellipse cx="4" cy="14" rx="15" ry="18" fill="url(#accPink)"/><circle cx="4" cy="12" r="4.5" fill="#1e1b4b"/></g>' }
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

  function getMonsterAnchor(svg) {
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width > 0
      ? svg.viewBox.baseVal
      : { x: 0, y: 0, width: 160, height: 160 };
    const cx = vb.x + vb.width / 2;
    let eyeY = vb.y + vb.height * 0.41;
    let scale = vb.width / 160;
    let topY = vb.y + vb.height * 0.20;
    let chinY = vb.y + vb.height * 0.56;
    let neckY = vb.y + vb.height * 0.72;

    try {
      const eyes = svg.querySelector('.monster-eyes');
      if (eyes) {
        const eb = eyes.getBBox();
        if (eb.width > 0 && eb.height > 0) {
          eyeY = eb.y + eb.height * 0.5;
          scale = Math.max(0.65, Math.min(1.35, eb.width / 62));
          topY = eb.y - eb.height * 1.05;
          chinY = eb.y + eb.height * 1.45;
          neckY = eb.y + eb.height * 2.55;
        }
      }
    } catch {
      // Usa proporzioni standard dal viewBox
    }
    return { cx, eyeY, topY, chinY, neckY, scale, w: vb.width, h: vb.height, x: vb.x, y: vb.y };
  }

  function buildPlacedGroup(slot, item, anchor) {
    const s = anchor.scale;
    const pos = {
      hair: { x: anchor.cx, y: anchor.topY, sc: s * 0.92 },
      hat: { x: anchor.cx, y: anchor.topY - 2 * s, sc: s * 0.90 },
      glasses: { x: anchor.cx, y: anchor.eyeY, sc: s * 0.88 },
      beard: { x: anchor.cx, y: anchor.chinY, sc: s * 0.85 },
      clothes: { x: anchor.cx, y: anchor.neckY, sc: s * 0.95 },
      prop: { x: anchor.cx + 52 * s, y: anchor.neckY - 4 * s, sc: s * 0.85 }
    }[slot];
    if (!pos || !item || !item.svg) return '';
    return `<g transform="translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) scale(${pos.sc.toFixed(2)})">${item.svg}</g>`;
  }

  function integrateWardrobeIntoMonsterSvg(container, outfit) {
    if (!container) return;
    const svg = container.querySelector('svg');
    if (!svg) return;

    svg.querySelectorAll('.monster-acc-defs, .monster-acc-back, .monster-acc-front').forEach((n) => n.remove());

    const activeItems = DRESSUP_SLOTS
      .map((slot) => ({ slot, item: findAccessory(slot, outfit[slot]) }))
      .filter((entry) => entry.item && entry.item.svg);

    if (activeItems.length === 0) return;

    const anchor = getMonsterAnchor(svg);
    const backMarkup = activeItems
      .filter(({ item }) => item.layer === 'back')
      .map(({ slot, item }) => buildPlacedGroup(slot, item, anchor))
      .join('');
    const frontOrder = ['clothes', 'hair', 'beard', 'glasses', 'hat', 'prop'];
    const frontMarkup = frontOrder
      .map((slot) => {
        const entry = activeItems.find((e) => e.slot === slot && e.item.layer !== 'back');
        return entry ? buildPlacedGroup(entry.slot, entry.item, anchor) : '';
      })
      .join('');

    svg.insertAdjacentHTML('afterbegin', SVG_DEFS);
    if (backMarkup) {
      svg.insertAdjacentHTML('afterbegin', `<g class="monster-acc-back" aria-hidden="true">${backMarkup}</g>`);
    }
    if (frontMarkup) {
      svg.insertAdjacentHTML('beforeend', `<g class="monster-acc-front" aria-hidden="true">${frontMarkup}</g>`);
    }
  }

  function injectAccessoryStyles() {
    if (document.getElementById('arcade-accessory-styles')) return;
    const style = document.createElement('style');
    style.id = 'arcade-accessory-styles';
    style.textContent = `
      #reveal-modal {
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        align-items: flex-start;
        padding: 0.75rem;
      }
      #reveal-modal > div {
        margin: auto 0;
        max-height: calc(100dvh - 1.5rem);
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        padding-bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px)) !important;
      }
      @media (max-width: 640px) {
        #reveal-modal > div {
          padding: 0.9rem 0.9rem calc(1.25rem + env(safe-area-inset-bottom, 0px)) !important;
        }
        #reveal-monster-stage {
          width: 8.5rem !important;
          height: 8.5rem !important;
        }
      }
      #arcade-hub-dialog {
        max-height: calc(100dvh - 1.5rem);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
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

  function applyAccessories() {
    injectAccessoryStyles();
    const frame = findAccessory('frame', state.equippedAccessories.frame);

    ['pod-0', 'pod-1'].forEach((id) => {
      const pod = document.getElementById(id);
      if (!pod) return;
      integrateWardrobeIntoMonsterSvg(pod, state.equippedAccessories);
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
      integrateWardrobeIntoMonsterSvg(revealStage, getActiveOutfitForStage(revealStage));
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
      <div class="flex items-center justify-between gap-1.5">
        <button type="button" id="reveal-acc-toggle" aria-expanded="${revealWardrobeOpen ? 'true' : 'false'}" aria-controls="reveal-acc-body" class="flex items-center gap-1.5 text-xs font-extrabold text-lime-300 py-0.5">
          <span>👗 Vesti Mostro</span>
          <span aria-hidden="true">${revealWardrobeOpen ? '▴' : '▾'}</span>
        </button>
        <div class="flex gap-1">
          <button type="button" id="reveal-acc-random" class="game-btn btn-amber px-2 py-0.5 rounded-lg text-[11px] font-bold">🎲 A Caso</button>
          <button type="button" id="reveal-acc-clear" class="game-btn btn-pink px-2 py-0.5 rounded-lg text-[11px] font-bold text-white">🧹</button>
        </div>
      </div>
      <div id="reveal-acc-body" class="${revealWardrobeOpen ? 'mt-2' : 'hidden'}">
        <div id="reveal-acc-cats" class="flex gap-1 overflow-x-auto pb-1.5 mb-1.5"></div>
        <div id="reveal-acc-items" class="flex gap-1.5 overflow-x-auto pb-1"></div>
      </div>
    `;

    panel.querySelector('#reveal-acc-toggle').addEventListener('click', () => {
      revealWardrobeOpen = !revealWardrobeOpen;
      renderRevealWardrobeBar();
    });

    if (revealWardrobeOpen) {
      const catsWrap = panel.querySelector('#reveal-acc-cats');
      DRESSUP_SLOTS.forEach((slot) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const active = revealCategory === slot;
        btn.className = `shrink-0 px-2 py-1 rounded-lg text-[11px] font-bold transition ${active ? 'bg-cyan-400 text-slate-950' : 'bg-indigo-950/90 text-cyan-200 border border-cyan-400/30'}`;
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
    }

    panel.querySelector('#reveal-acc-random').addEventListener('click', () => {
      const key = getCurrentRevealMonsterKey();
      const next = { ...state.equippedAccessories };
      DRESSUP_SLOTS.forEach((slot) => {
        const owned = ACCESSORIES[slot].filter((a) => state.unlockedAccessories.includes(a.id));
        if (owned.length > 0 && Math.random() < 0.7) {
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
      panel.className = 'relative z-20 mt-1.5 mb-2 p-2 rounded-2xl bg-slate-950/75 border-2 border-cyan-400/40 text-left';
      revealStage.parentElement.insertBefore(panel, revealStage.nextSibling);
    }

    let syncing = false;
    const syncStage = () => {
      if (syncing) return;
      syncing = true;
      requestAnimationFrame(() => {
        integrateWardrobeIntoMonsterSvg(revealStage, getActiveOutfitForStage(revealStage));
        renderRevealWardrobeBar();
        setTimeout(() => { syncing = false; }, 40);
      });
    };

    const stageObserver = new MutationObserver(syncStage);
    stageObserver.observe(revealStage, { childList: true });

    ['pod-0-content', 'pod-1-content'].forEach((podId) => {
      const el = document.getElementById(podId);
      if (!el) return;
      const podObs = new MutationObserver(() => {
        requestAnimationFrame(() => integrateWardrobeIntoMonsterSvg(el, state.equippedAccessories));
      });
      podObs.observe(el, { childList: true });
    });

    const modalObserver = new MutationObserver(() => {
      if (!revealModal.classList.contains('hidden')) {
        revealWardrobeOpen = false;
        syncStage();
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
            <svg viewBox="0 0 160 160" class="w-full h-full animate-monster" aria-hidden="true">
              <ellipse cx="80" cy="92" rx="40" ry="44" fill="#a3e635" stroke="#ecfccb" stroke-width="4"/>
              <g class="monster-eyes">
                <circle cx="64" cy="68" r="10" fill="#ffffff"/>
                <circle cx="96" cy="68" r="10" fill="#ffffff"/>
                <circle cx="66" cy="68" r="5" fill="#0f172a"/>
                <circle cx="94" cy="68" r="5" fill="#0f172a"/>
              </g>
              <path d="M68 94 Q80 106 92 94" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="text-xs sm:text-sm space-y-1.5 text-center sm:text-left">
            <div class="font-bold text-lime-300">Guardaroba Integrato del Mostro</div>
            <p class="text-slate-300 text-xs">Ogni accessorio si aggancia direttamente al corpo del mostro e si muove con lui durante le animazioni.</p>
            <button type="button" id="acc-clear-all" class="game-btn btn-pink px-3 py-1 rounded-xl text-xs font-bold text-white">Rimuovi tutto</button>
          </div>
        </div>
        <div id="acc-sections" class="space-y-4"></div>
      </div>
    `;

    const previewBox = stage.querySelector('#acc-preview-box');
    requestAnimationFrame(() => integrateWardrobeIntoMonsterSvg(previewBox, state.equippedAccessories));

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

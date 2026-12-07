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
    monsterFit: {},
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
  let svgUidCounter = 0;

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
        monsterFit: { ...(parsed.monsterFit || {}) },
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

  function buildSvgDefs(uid) {
    return `
      <defs class="monster-acc-defs">
        <filter id="accSoftShadow_${uid}" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.8" flood-color="#0f172a" flood-opacity="0.28"/>
        </filter>
        <linearGradient id="accGold_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="50%" stop-color="#facc15"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <linearGradient id="accPink_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f9a8d4"/>
          <stop offset="100%" stop-color="#db2777"/>
        </linearGradient>
        <linearGradient id="accBlue_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
        <linearGradient id="accRed_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#be123c"/>
        </linearGradient>
        <linearGradient id="accPurple_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#d8b4fe"/>
          <stop offset="100%" stop-color="#7e22ce"/>
        </linearGradient>
        <linearGradient id="accLens_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.48"/>
          <stop offset="45%" stop-color="#0f172a" stop-opacity="0.86"/>
          <stop offset="100%" stop-color="#1e293b" stop-opacity="0.92"/>
        </linearGradient>
        <linearGradient id="accSilver_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="accBrown_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#451a03"/>
        </linearGradient>
        <linearGradient id="accRainbow_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#f43f5e"/>
          <stop offset="33%" stop-color="#facc15"/>
          <stop offset="66%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
    `;
  }

  const ACCESSORIES = {
    hair: [
      { id: 'hair_punk', icon: '⚡', name: 'Ciuffo Punk', cost: 0, svg: '<ellipse cx="0" cy="6" rx="20" ry="4.5" fill="rgba(15,23,42,0.2)"/><g stroke="#9d174d" stroke-width="1.8" stroke-linejoin="round"><path d="M-20 5 C-22 -6 -12 -18 -6 -22 C-6 -12 -1 -9 2 -25 C8 -12 13 -9 17 -18 C20 -7 20 0 18 5 Q0 -1 -20 5 Z" fill="url(#accPink_UID)"/><path d="M-9 -11 C-5 -15 -2 -17 1 -19" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/></g>' },
      { id: 'hair_afro', icon: '☁️', name: 'Riccioli Afro', cost: 0, svg: '<ellipse cx="0" cy="5" rx="28" ry="5" fill="rgba(15,23,42,0.2)"/><g fill="url(#accPurple_UID)" stroke="#581c87" stroke-width="1.8"><circle cx="-22" cy="2" r="12"/><circle cx="-10" cy="-8" r="14"/><circle cx="9" cy="-9" r="14"/><circle cx="22" cy="2" r="12"/><circle cx="0" cy="-2" r="13" stroke="none"/><path d="M-14 -13 C-9 -18 -3 -18 3 -14" fill="none" stroke="#f3e8ff" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/></g>' },
      { id: 'hair_pigtails', icon: '🎀', name: 'Codini Simpatici', cost: 0, svg: '<g stroke="#92400e" stroke-width="1.8"><ellipse cx="-35" cy="12" rx="10" ry="15" fill="url(#accGold_UID)" transform="rotate(-18 -35 12)"/><ellipse cx="35" cy="12" rx="10" ry="15" fill="url(#accGold_UID)" transform="rotate(18 35 12)"/><path d="M-24 4 Q0 -8 24 4 Q0 -1 -24 4 Z" fill="url(#accGold_UID)"/><circle cx="-27" cy="4" r="5" fill="url(#accPink_UID)" stroke="#9d174d"/><circle cx="27" cy="4" r="5" fill="url(#accPink_UID)" stroke="#9d174d"/></g>' },
      { id: 'hair_rainbow', icon: '🌈', name: 'Cresta Arcobaleno', cost: 15, svg: '<ellipse cx="0" cy="6" rx="20" ry="4.5" fill="rgba(15,23,42,0.2)"/><g stroke="#334155" stroke-width="1.6" stroke-linejoin="round"><path d="M-18 5 C-18 -11 -6 -24 0 -26 C8 -24 18 -11 18 5 Q0 -2 -18 5 Z" fill="url(#accRainbow_UID)"/><path d="M-6 -14 Q0 -20 6 -14" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/></g>' },
      { id: 'hair_long', icon: '✨', name: 'Chioma Lunga', cost: 15, layer: 'back', svg: '<g stroke="#92400e" stroke-width="1.8"><path d="M-34 4 C-40 28 -40 54 -30 68 C-20 56 -20 32 -18 8 Z" fill="url(#accGold_UID)"/><path d="M34 4 C40 28 40 54 30 68 C20 56 20 32 18 8 Z" fill="url(#accGold_UID)"/><path d="M-32 6 Q0 -14 32 6 Q0 -3 -32 6 Z" fill="url(#accGold_UID)"/></g>' },
      { id: 'hair_mad', icon: '🧪', name: 'Capelli Scienziato', cost: 20, svg: '<g stroke="#64748b" stroke-width="1.8" stroke-linejoin="round"><path d="M-28 7 L-40 -6 L-23 -2 L-29 -18 L-11 -9 L-3 -23 L6 -10 L18 -22 L20 -5 L38 -13 L28 2 L40 6 L25 9 Q0 -2 -28 7 Z" fill="url(#accSilver_UID)"/></g>' }
    ],
    hat: [
      { id: 'hat_cap', icon: '🧢', name: 'Berretto Sport', cost: 0, svg: '<ellipse cx="0" cy="6" rx="28" ry="5" fill="rgba(15,23,42,0.22)"/><g stroke="#075985" stroke-width="1.8" stroke-linejoin="round"><path d="M-26 4 C-24 -16 24 -16 26 4 Z" fill="url(#accBlue_UID)"/><path d="M-28 4 H38 C34 10 20 10 8 7 H-28 Z" fill="#0369a1"/><path d="M-13 -8 Q0 -13 12 -8" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity="0.75"/></g>' },
      { id: 'hat_top', icon: '🎩', name: 'Cilindro Magico', cost: 15, svg: '<ellipse cx="0" cy="6" rx="33" ry="5.5" fill="rgba(15,23,42,0.24)"/><g stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"><ellipse cx="0" cy="4" rx="33" ry="6" fill="#1e293b"/><rect x="-19" y="-26" width="38" height="30" rx="5" fill="#0f172a"/><rect x="-19" y="-6" width="38" height="6" fill="url(#accPink_UID)" stroke="none"/><line x1="-11" y1="-20" x2="-11" y2="-9" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.35"/></g>' },
      { id: 'hat_crown', icon: '👑', name: 'Corona Dorata', cost: 20, svg: '<ellipse cx="0" cy="6" rx="25" ry="4.5" fill="rgba(15,23,42,0.22)"/><g stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"><path d="M-24 5 L-21 -17 L-8 -6 L0 -22 L8 -6 L21 -17 L24 5 Q0 9 -24 5 Z" fill="url(#accGold_UID)"/><circle cx="0" cy="-2" r="3.6" fill="url(#accRed_UID)" stroke="#fff" stroke-width="1.1"/><circle cx="-13" cy="-1.5" r="2.8" fill="url(#accBlue_UID)" stroke="#fff" stroke-width="1"/><circle cx="13" cy="-1.5" r="2.8" fill="url(#accBlue_UID)" stroke="#fff" stroke-width="1"/></g>' },
      { id: 'hat_wizard', icon: '🧙', name: 'Cappello Mago', cost: 25, svg: '<ellipse cx="0" cy="7" rx="35" ry="5.5" fill="rgba(15,23,42,0.22)"/><g stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"><ellipse cx="0" cy="5" rx="36" ry="6.5" fill="#5b21b6"/><path d="M-24 4 C-14 -11 -4 -22 3 -31 C8 -17 16 -7 24 4 Z" fill="url(#accPurple_UID)"/><circle cx="0" cy="-11" r="2.8" fill="#fef08a" stroke="none"/><circle cx="9" cy="-3" r="2" fill="#fef08a" stroke="none"/></g>' },
      { id: 'hat_astro', icon: '👩‍🚀', name: 'Casco Spaziale', cost: 30, svg: '<g><circle cx="0" cy="22" r="42" fill="rgba(186,230,253,0.14)" stroke="#e0f2fe" stroke-width="3.2"/><path d="M-24 -1 C-16 -11 -3 -14 10 -11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.65"/></g>' },
      { id: 'hat_phones', icon: '🎧', name: 'Cuffie Neon', cost: 30, svg: '<g stroke="#9d174d" stroke-width="1.8"><path d="M-36 24 C-36 -14 36 -14 36 24" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/><rect x="-44" y="15" width="13" height="24" rx="6.5" fill="url(#accPink_UID)"/><rect x="31" y="15" width="13" height="24" rx="6.5" fill="url(#accPink_UID)"/></g>' }
    ],
    glasses: [
      { id: 'gl_round', icon: '👓', name: 'Occhiali Scienziato', cost: 0, svg: '<g stroke="#1e293b" stroke-width="2.6" fill="rgba(186,230,253,0.28)"><circle cx="-17" cy="0" r="12.5"/><circle cx="17" cy="0" r="12.5"/><path d="M-4.5 0 Q0 -3 4.5 0" fill="none"/><path d="M-22 -4.5 L-16 -8" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/><path d="M12 -4.5 L18 -8" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/></g>' },
      { id: 'gl_cool', icon: '🕶️', name: 'Occhiali da Sole', cost: 15, svg: '<g stroke="#0f172a" stroke-width="2" stroke-linejoin="round"><path d="M-33 -8 H-3 L-5.5 6.5 C-7 11 -12 12 -18 12 C-25 12 -31 8 -33 -8 Z" fill="url(#accLens_UID)"/><path d="M3 -8 H33 C31 8 25 12 18 12 C12 12 7 11 5.5 6.5 Z" fill="url(#accLens_UID)"/><line x1="-4.5" y1="-4.5" x2="4.5" y2="-4.5" stroke-width="2.8"/><line x1="-26" y1="-2.5" x2="-18" y2="-2.5" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.8"/><line x1="10" y1="-2.5" x2="18" y2="-2.5" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" opacity="0.8"/></g>' },
      { id: 'gl_star', icon: '⭐', name: 'Occhiali a Stella', cost: 20, svg: '<g fill="url(#accGold_UID)" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"><polygon points="-18,-14 -13.5,-4.5 -3.5,-4.5 -11.5,1.8 -8,11.5 -18,5.5 -28,11.5 -24.5,1.8 -32.5,-4.5 -22.5,-4.5"/><polygon points="18,-14 22.5,-4.5 32.5,-4.5 24.5,1.8 28,11.5 18,5.5 8,11.5 11.5,1.8 3.5,-4.5 13.5,-4.5"/><line x1="-6" y1="-1" x2="6" y2="-1" stroke="#92400e" stroke-width="2.6"/></g>' },
      { id: 'gl_visor', icon: '🥽', name: 'Visiera Laser', cost: 25, svg: '<g><rect x="-35" y="-10" width="70" height="20" rx="10" fill="rgba(34,211,238,0.62)" stroke="#0e7490" stroke-width="2.2"/><line x1="-22" y1="-2.5" x2="22" y2="-2.5" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/></g>' },
      { id: 'gl_mono', icon: '🧐', name: 'Monocolo Oro', cost: 20, svg: '<g fill="none" stroke="url(#accGold_UID)" stroke-width="2.6"><circle cx="17" cy="0" r="12.5" fill="rgba(254,249,195,0.24)"/><path d="M29 8 Q34 26 26 42" stroke="#facc15" stroke-width="1.8" stroke-dasharray="4 3"/></g>' }
    ],
    beard: [
      { id: 'bd_mustache', icon: '🥸', name: 'Baffi a Manubrio', cost: 0, svg: '<path d="M0 0 C-8 -8 -22 -6 -28 3.5 C-20 8 -10 6.5 0 2 C10 6.5 20 8 28 3.5 C22 -6 8 -8 0 0 Z" fill="url(#accBrown_UID)" stroke="#451a03" stroke-width="1.6" stroke-linejoin="round"/>' },
      { id: 'bd_wizard', icon: '🧙', name: 'Barba da Saggio', cost: 15, svg: '<path d="M-22 -2 Q0 6 22 -2 C20 20 11 32 0 36 C-11 32 -20 20 -22 -2 Z" fill="url(#accSilver_UID)" stroke="#64748b" stroke-width="1.6" stroke-linejoin="round"/>' },
      { id: 'bd_goatee', icon: '🎸', name: 'Pizzetto Rock', cost: 15, svg: '<path d="M-11 3 Q0 8 11 3 L5.5 21 Q0 25 -5.5 21 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>' },
      { id: 'bd_pirate', icon: '🏴‍☠️', name: 'Baffoni Pirata', cost: 20, svg: '<path d="M-29 3.5 Q-14 -9 0 0 Q14 -9 29 3.5 Q16 12.5 0 5.5 Q-16 12.5 -29 3.5 Z" fill="url(#accBrown_UID)" stroke="#451a03" stroke-width="1.6" stroke-linejoin="round"/>' },
      { id: 'bd_rainbow', icon: '🌈', name: 'Barba Arcobaleno', cost: 25, svg: '<path d="M-21 0 Q0 8 21 0 C18 18 10 29 0 33 C-10 29 -18 18 -21 0 Z" fill="url(#accRainbow_UID)" stroke="#334155" stroke-width="1.6" stroke-linejoin="round"/>' }
    ],
    clothes: [
      { id: 'cl_bowtie', icon: '🎀', name: 'Papillon Rosso', cost: 0, svg: '<ellipse cx="0" cy="3.5" rx="20" ry="4.5" fill="rgba(15,23,42,0.2)"/><g stroke="#881337" stroke-width="1.8" stroke-linejoin="round"><path d="M-20 -8 L-3 0 L-20 8 Q-23 0 -20 -8 Z" fill="url(#accRed_UID)"/><path d="M20 -8 L3 0 L20 8 Q23 0 20 -8 Z" fill="url(#accRed_UID)"/><circle cx="0" cy="0" r="5" fill="#9f1239"/></g>' },
      { id: 'cl_tie', icon: '👔', name: 'Cravatta Elegante', cost: 0, svg: '<g stroke="#1e3a8a" stroke-width="1.8" stroke-linejoin="round"><polygon points="-5.5,-4.5 5.5,-4.5 3,3.5 -3,3.5" fill="#1d4ed8"/><polygon points="-3,3.5 3,3.5 8,25 0,33 -8,25" fill="url(#accBlue_UID)"/></g>' },
      { id: 'cl_scarf', icon: '🧣', name: 'Sciarpa Calda', cost: 15, svg: '<ellipse cx="0" cy="3.5" rx="27" ry="5" fill="rgba(15,23,42,0.2)"/><g stroke="#065f46" stroke-width="1.8" stroke-linejoin="round"><rect x="-27" y="-6" width="54" height="12.5" rx="6" fill="#10b981"/><rect x="9" y="3.5" width="11.5" height="22" rx="4.5" fill="#059669"/><line x1="-14" y1="-6" x2="-14" y2="6.5" stroke="#fef08a" stroke-width="2.4"/><line x1="2" y1="-6" x2="2" y2="6.5" stroke="#fef08a" stroke-width="2.4"/></g>' },
      { id: 'cl_cape', icon: '🦸', name: 'Mantello Eroe', cost: 20, layer: 'back', svg: '<path d="M-29 -5 Q0 4 29 -5 L45 38 Q0 29 -45 38 Z" fill="url(#accRed_UID)" stroke="#facc15" stroke-width="2.2" stroke-linejoin="round"/>' },
      { id: 'cl_chain', icon: '📿', name: 'Collana Oro', cost: 25, svg: '<g fill="none" stroke="url(#accGold_UID)" stroke-width="3.2"><path d="M-24 -4.5 Q0 18 24 -4.5" stroke-linecap="round"/><circle cx="0" cy="11" r="6" fill="url(#accGold_UID)" stroke="#92400e" stroke-width="1.8"/></g>' },
      { id: 'cl_coat', icon: '🥼', name: 'Camice Laboratorio', cost: 30, svg: '<g stroke="#64748b" stroke-width="1.8" stroke-linejoin="round"><path d="M-29 -4.5 L-10 -4.5 L-2 14 L-2 34 L-36 34 Z" fill="url(#accSilver_UID)"/><path d="M29 -4.5 L10 -4.5 L2 14 L2 34 L36 34 Z" fill="url(#accSilver_UID)"/><rect x="11" y="13" width="11.5" height="8" rx="2" fill="url(#accBlue_UID)"/></g>' }
    ],
    prop: [
      { id: 'pr_wand', icon: '🪄', name: 'Bacchetta Magica', cost: 0, svg: '<g stroke="#4c1d95" stroke-width="1.6" stroke-linejoin="round"><line x1="-8" y1="18" x2="10" y2="-13" stroke="url(#accPurple_UID)" stroke-width="5" stroke-linecap="round"/><polygon points="10,-22 13,-14 21,-14 14.5,-9.5 17,-1.5 10,-6 3,-1.5 5.5,-9.5 -1,-14 7,-14" fill="url(#accGold_UID)" stroke="#92400e"/></g>' },
      { id: 'pr_balloon', icon: '🎈', name: 'Palloncino Stella', cost: 15, svg: '<g stroke="#881337" stroke-width="1.6"><path d="M4.5 -3.5 Q0 12 -3.5 25" fill="none" stroke="#e2e8f0" stroke-width="1.8"/><ellipse cx="6.5" cy="-18" rx="12.5" ry="16" fill="url(#accRed_UID)"/><ellipse cx="2" cy="-23" rx="3" ry="5" fill="#fff" opacity="0.45" stroke="none"/></g>' },
      { id: 'pr_saber', icon: '⚔️', name: 'Spada Laser', cost: 25, svg: '<g><rect x="-1.8" y="8" width="8" height="18" rx="2.5" fill="#475569" stroke="#0f172a" stroke-width="1.6"/><line x1="2.2" y1="8" x2="2.2" y2="-30" stroke="#22d3ee" stroke-width="6.5" stroke-linecap="round"/><line x1="2.2" y1="8" x2="2.2" y2="-30" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/></g>' },
      { id: 'pr_guitar', icon: '🎸', name: 'Chitarra Rock', cost: 25, svg: '<g transform="rotate(20 3.5 3.5)" stroke="#831843" stroke-width="1.6"><rect x="1" y="-27" width="5" height="29" rx="2" fill="url(#accBrown_UID)" stroke="#451a03"/><ellipse cx="3.5" cy="11" rx="12" ry="14.5" fill="url(#accPink_UID)"/><circle cx="3.5" cy="9" r="3.6" fill="#1e1b4b"/></g>' }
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

  function findMonsterBodyBBox(svg, vb) {
    let best = null;
    let bestArea = 0;
    const cxTarget = vb.x + vb.width * 0.5;
    const shapes = svg.querySelectorAll('path, ellipse, circle, rect');

    shapes.forEach((el) => {
      if (el.closest('.monster-eyes') || el.closest('.monster-acc-back') || el.closest('.monster-acc-front') || el.closest('defs')) return;
      try {
        const b = el.getBBox();
        if (b.width < vb.width * 0.28 || b.height < vb.height * 0.25) return;
        if (b.width > vb.width * 0.96 && b.height > vb.height * 0.96) return;
        // Esclude ombre a terra (ellissi molto schiacciate in basso)
        if (b.height < vb.height * 0.16 && b.y > vb.y + vb.height * 0.72) return;
        const centerDist = Math.abs((b.x + b.width * 0.5) - cxTarget);
        if (centerDist > vb.width * 0.22) return;
        const area = b.width * b.height;
        if (area > bestArea) {
          bestArea = area;
          best = b;
        }
      } catch {
        // Ignora elementi non renderizzati
      }
    });

    if (best) return best;
    try {
      const fallback = svg.getBBox();
      if (fallback.width > 12 && fallback.height > 12) return fallback;
    } catch {
      // Fallback proporzionale
    }
    return {
      x: vb.x + vb.width * 0.2,
      y: vb.y + vb.height * 0.18,
      width: vb.width * 0.6,
      height: vb.height * 0.66
    };
  }

  function getMonsterFit(key) {
    const fit = state.monsterFit[key] || {};
    return {
      dy: typeof fit.dy === 'number' ? fit.dy : 0,
      scale: typeof fit.scale === 'number' ? fit.scale : 1
    };
  }

  function getMonsterAnchor(svg, fitKey) {
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width > 0
      ? svg.viewBox.baseVal
      : { x: 0, y: 0, width: 160, height: 160 };

    const body = findMonsterBodyBBox(svg, vb);
    const bodyCx = body.x + body.width * 0.5;
    let eyeCx = bodyCx;
    let eyeCy = body.y + body.height * 0.36;
    let eyeW = body.width * 0.50;

    try {
      const eyes = svg.querySelector('.monster-eyes');
      if (eyes) {
        const eb = eyes.getBBox();
        if (eb.width > 4 && eb.height > 4) {
          eyeCx = eb.x + eb.width * 0.5;
          eyeCy = eb.y + eb.height * 0.5;
          eyeW = Math.min(body.width * 0.72, Math.max(eb.width * 1.08, body.width * 0.42));
        }
      }
    } catch {
      // Usa coordinate proporzionali al corpo
    }

    const fit = fitKey ? getMonsterFit(fitKey) : { dy: 0, scale: 1 };
    const headScale = Math.max(0.55, Math.min(1.22, body.width / 100)) * fit.scale;
    const glassesScale = Math.max(0.52, Math.min(1.12, eyeW / 66)) * fit.scale;
    const crownY = body.y + body.height * 0.04 + fit.dy;
    const chinY = Math.min(body.y + body.height * 0.68, eyeCy + body.height * 0.17) + fit.dy * 0.4;
    const neckY = body.y + body.height * 0.74 + fit.dy * 0.4;
    const propX = body.x + body.width * 0.94;
    const propY = body.y + body.height * 0.64;

    return { bodyCx, eyeCx, eyeCy: eyeCy + fit.dy * 0.35, crownY, chinY, neckY, propX, propY, headScale, glassesScale };
  }

  function buildPlacedGroup(slot, item, anchor, uid) {
    const s = anchor.headScale;
    const pos = {
      hair: { x: anchor.bodyCx, y: anchor.crownY, sc: s * 0.96 },
      hat: { x: anchor.bodyCx, y: anchor.crownY - 1.5 * s, sc: s * 0.94 },
      glasses: { x: anchor.eyeCx, y: anchor.eyeCy, sc: anchor.glassesScale },
      beard: { x: anchor.eyeCx, y: anchor.chinY, sc: s * 0.86 },
      clothes: { x: anchor.bodyCx, y: anchor.neckY, sc: s * 0.94 },
      prop: { x: anchor.propX, y: anchor.propY, sc: s * 0.84 }
    }[slot];
    if (!pos || !item || !item.svg) return '';
    const markup = item.svg.replaceAll('_UID', `_${uid}`);
    return `<g transform="translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) scale(${pos.sc.toFixed(2)})" filter="url(#accSoftShadow_${uid})">${markup}</g>`;
  }

  function integrateWardrobeIntoMonsterSvg(container, outfit, fitKey) {
    if (!container) return;
    const svg = container.querySelector('svg');
    if (!svg) return;

    svg.style.overflow = 'visible';
    svg.querySelectorAll('.monster-acc-defs, .monster-acc-back, .monster-acc-front').forEach((n) => n.remove());

    const activeItems = DRESSUP_SLOTS
      .map((slot) => ({ slot, item: findAccessory(slot, outfit[slot]) }))
      .filter((entry) => entry.item && entry.item.svg);

    if (activeItems.length === 0) return;

    const anchor = getMonsterAnchor(svg, fitKey);
    const uid = String(++svgUidCounter);

    const backMarkup = activeItems
      .filter(({ item }) => item.layer === 'back')
      .map(({ slot, item }) => buildPlacedGroup(slot, item, anchor, uid))
      .join('');
    const frontOrder = ['clothes', 'hair', 'beard', 'glasses', 'hat', 'prop'];
    const frontMarkup = frontOrder
      .map((slot) => {
        const entry = activeItems.find((e) => e.slot === slot && e.item.layer !== 'back');
        return entry ? buildPlacedGroup(entry.slot, entry.item, anchor, uid) : '';
      })
      .join('');

    svg.insertAdjacentHTML('afterbegin', buildSvgDefs(uid));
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
      integrateWardrobeIntoMonsterSvg(pod, state.equippedAccessories, null);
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
      integrateWardrobeIntoMonsterSvg(revealStage, getActiveOutfitForStage(revealStage), getCurrentRevealMonsterKey());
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

  function adjustCurrentMonsterFit(deltaY, deltaScale) {
    const key = getCurrentRevealMonsterKey();
    const cur = getMonsterFit(key);
    state.monsterFit[key] = {
      dy: Math.max(-24, Math.min(24, cur.dy + deltaY)),
      scale: Math.max(0.7, Math.min(1.35, Number((cur.scale + deltaScale).toFixed(2))))
    };
    saveState();
    applyAccessories();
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
        <div id="reveal-acc-items" class="flex gap-1.5 overflow-x-auto pb-1.5"></div>
        <div class="flex items-center justify-between gap-1 pt-1 border-t border-cyan-400/20 text-[11px] text-cyan-200">
          <span>Adatta:</span>
          <div class="flex gap-1">
            <button type="button" id="fit-up" class="px-2 py-0.5 rounded-md bg-indigo-900 border border-cyan-400/40 font-bold" aria-label="Sposta accessori in alto">⬆️</button>
            <button type="button" id="fit-down" class="px-2 py-0.5 rounded-md bg-indigo-900 border border-cyan-400/40 font-bold" aria-label="Sposta accessori in basso">⬇️</button>
            <button type="button" id="fit-smaller" class="px-2 py-0.5 rounded-md bg-indigo-900 border border-cyan-400/40 font-bold" aria-label="Riduci accessori">➖</button>
            <button type="button" id="fit-bigger" class="px-2 py-0.5 rounded-md bg-indigo-900 border border-cyan-400/40 font-bold" aria-label="Ingrandisci accessori">➕</button>
          </div>
        </div>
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

      panel.querySelector('#fit-up').addEventListener('click', () => adjustCurrentMonsterFit(-3, 0));
      panel.querySelector('#fit-down').addEventListener('click', () => adjustCurrentMonsterFit(3, 0));
      panel.querySelector('#fit-smaller').addEventListener('click', () => adjustCurrentMonsterFit(0, -0.08));
      panel.querySelector('#fit-bigger').addEventListener('click', () => adjustCurrentMonsterFit(0, 0.08));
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
      delete state.monsterFit[key];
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
        integrateWardrobeIntoMonsterSvg(revealStage, getActiveOutfitForStage(revealStage), getCurrentRevealMonsterKey());
        renderRevealWardrobeBar();
        setTimeout(() => { syncing = false; }, 50);
      });
    };

    const stageObserver = new MutationObserver(syncStage);
    stageObserver.observe(revealStage, { childList: true });

    ['pod-0-content', 'pod-1-content'].forEach((podId) => {
      const el = document.getElementById(podId);
      if (!el) return;
      const podObs = new MutationObserver(() => {
        requestAnimationFrame(() => integrateWardrobeIntoMonsterSvg(el, state.equippedAccessories, null));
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
          <div id="acc-preview-box" class="relative w-32 h-32 shrink-0 rounded-2xl bg-indigo-950 border-4 flex items-center justify-center p-2" style="border-color: ${frame ? frame.border : '#38bdf8'}; box-shadow: ${frame ? frame.glow : 'none'};">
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
            <p class="text-slate-300 text-xs">Ancoraggio automatico al corpo del mostro, ombre di contatto morbide e regolazione fine nella schermata post-creazione.</p>
            <button type="button" id="acc-clear-all" class="game-btn btn-pink px-3 py-1 rounded-xl text-xs font-bold text-white">Rimuovi tutto</button>
          </div>
        </div>
        <div id="acc-sections" class="space-y-4"></div>
      </div>
    `;

    const previewBox = stage.querySelector('#acc-preview-box');
    requestAnimationFrame(() => integrateWardrobeIntoMonsterSvg(previewBox, state.equippedAccessories, null));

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

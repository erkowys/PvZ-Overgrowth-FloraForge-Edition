'use strict';
window.PVZ = window.PVZ || {};

PVZ.State = {
  SAVE_KEY: 'pvz_overgrowth_v1_save',

  DIFF: {
    easy:     { speedMult: 0.55, sunMult: 1.3, dmgMult: 0.9, hastChance: 0,   desc: 'Mode Facile — Zombies lents et +30% de soleil.' },
    normal:   { speedMult: 1.0,  sunMult: 1.0, dmgMult: 1.0, hastChance: 0,   desc: 'Mode Normal — Difficulté équilibrée.' },
    hardcore: { speedMult: 1.0,  sunMult: 1.0, dmgMult: 1.0, hastChance: 0.8, desc: 'Mode HardCore — 80% des zombies reçoivent Hâte (+35% vitesse) !' }
  },

  // Progression persistante
  unlockedLevels: 1,
  unlockedPlants: ['sunflower', 'peashooter'],
  difficulty: 'normal',
  showHPText: false,
  landscapeMode: false,
  pcMode: false,
  modsInstalled: { dmg_teller: false },
  modsActive: { dmg_teller: false },
  adminUnlocked: false,
  modMenuEnabled: false,

  // Navigation
  currentChapterIdx: 0,
  currentActId: 'plains',
  currentLevel: 1,
  selectedTooltipLevel: null,
  levelDeck: [],
  MAX_DECK: 6,

  // État de la partie en cours
  ROWS: 5,
  COLS: 9,
  grid: [],
  zombies: [],
  projectiles: [],
  particles: [],
  sunDrops: [],
  itemDrops: [],   // { id, type: 'bucket'|'helmet'|'pea_fragment', x, y, timer }
  floatTexts: [],

  sun: 150,
  selectedPlant: null,
  shovelMode: false,
  heldItem: null,  // null | 'bucket' | 'helmet' | 'pea_fragment'
  plantCooldowns: {},
  hoverCell: { r: -1, c: -1 },

  // Vagues
  wave: 1,
  totalWaves: 2,
  waveState: 'frozen', // 'frozen' | 'advancing' | 'cooldown' | 'boss'
  waveTimer: 7000,
  gaugeProgress: 0,
  zombiesSpawned: 0,
  zombiesThisWave: 0,
  spawnQueue: [],
  spawnTimer: 0,
  sunTimer: 0,
  bossSpawned: false,

  // Flags partie
  running: false,
  gameOver: false,
  gameWon: false,
  timeFrozen: false,
  noCooldownMode: false,

  // Layout canvas
  W: 0, H: 0,
  HUD_H: 58, HUD_BOTTOM: 46, SIDE_W: 74,
  cellW: 80, cellH: 80,
  gridOffX: 0, gridOffY: 58,

  load: function() {
    try {
      var raw = localStorage.getItem(this.SAVE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (typeof s.unlockedLevels === 'number') this.unlockedLevels = Math.max(1, Math.min(20, s.unlockedLevels));
      if (Array.isArray(s.unlockedPlants)) this.unlockedPlants = s.unlockedPlants;
      if (s.difficulty && this.DIFF[s.difficulty]) this.difficulty = s.difficulty;
      this.showHPText = !!s.showHPText;
      this.landscapeMode = !!s.landscapeMode;
      this.pcMode = !!s.pcMode;
      if (s.modsInstalled) this.modsInstalled = Object.assign({ dmg_teller: false }, s.modsInstalled);
      if (s.modsActive) this.modsActive = Object.assign({ dmg_teller: false }, s.modsActive);
      if (this.unlockedLevels > 10) PVZ.Levels.CHAPTERS[0].acts[1].locked = false;
    } catch (e) {}
  },

  save: function() {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify({
        unlockedLevels: this.unlockedLevels,
        unlockedPlants: this.unlockedPlants,
        difficulty: this.difficulty,
        showHPText: this.showHPText,
        landscapeMode: this.landscapeMode,
        pcMode: this.pcMode,
        modsInstalled: this.modsInstalled,
        modsActive: this.modsActive
      }));
    } catch (e) {}
  },

  resetSave: function() {
    try { localStorage.removeItem(this.SAVE_KEY); } catch (e) {}
    this.unlockedLevels = 1;
    this.unlockedPlants = ['sunflower', 'peashooter'];
    PVZ.Levels.CHAPTERS[0].acts[1].locked = true;
    this.save();
  },

  syncUnlocks: function() {
    var rules = [
      [1, 'sunflower'], [1, 'peashooter'],
      [2, 'cherry_bomb'], [3, 'strawberry'],
      [5, 'wallnut'], [6, 'chomper'],
      [8, 'eggplant'], [11, 'puf_shroom'], [12, 'sun_shroom']
    ];
    for (var i = 0; i < rules.length; i++) {
      if (this.unlockedLevels >= rules[i][0] && this.unlockedPlants.indexOf(rules[i][1]) < 0) {
        this.unlockedPlants.push(rules[i][1]);
      }
    }
    if (this.unlockedLevels > 10) {
      PVZ.Levels.CHAPTERS[0].acts[1].locked = false;
    }
  }
};

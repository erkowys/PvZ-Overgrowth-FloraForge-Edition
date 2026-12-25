import { DB } from './core-db.js';
import { Levels } from './data-levels.js';
import { Audio } from './core-audio.js';

export const State = {
  LEGACY_KEY: 'og_floraforge_v1',
  DB_KEY: 'save_main',
  DIFF: {
    easy:     { speedMult: 0.55, sunMult: 1.3, dmgMult: 0.9, hastChance: 0 },
    normal:   { speedMult: 1.0,  sunMult: 1.0, dmgMult: 1.0, hastChance: 0 },
    hardcore: { speedMult: 1.0,  sunMult: 1.0, dmgMult: 1.0, hastChance: 0.8 }
  },

  unlockedLevels: 1,
  endlessBestWave: 0,
  endlessMode: false,
  customMode: false,
  unlockedPlants: ['sunflower', 'peashooter'],
  discoveredPlants: ['sunflower', 'peashooter'],
  discoveredZombies: [],
  // v4.0 Event Prison & Campagne Police
  prisonCoins: 0,
  policeCoins: 0,
  prisonUnlockedLevel: 1,
  policeUnlockedLevel: 1,
  prisonCompleted: false,
  ownedEventPlants: [],
  eventMode: null, // null | 'prison' | 'police'
  eventLevelId: 1,
  difficulty: 'normal',
  showHPText: false,
  landscapeMode: false,
  hoverSunCollect: true,
  autoCollectSun: false,
  showSunRate: true,
  showFPS: true,
  perfMode: false,
  renderScale: 1,
  muted: false,
  shopReturnTo: 'hub',
  lastDeck: [],
  modsInstalled: { dmg_teller: false },
  modsActive: { dmg_teller: false },
  modMenuEnabled: false,
  loadError: null,

  chapterIdx: 0,
  actId: 'plains',
  levelId: 1,
  selectedMapLevel: null,
  deck: [],
  MAX_DECK: 6,
  settingsReturnTo: 'menu',

  // Runtime bataille
  ROWS: 5, COLS: 9,
  grid: [], zombies: [], projectiles: [], particles: [],
  sunDrops: [], flyingSuns: [], itemDrops: [], floatTexts: [],
  debris: [], shockwaves: [], biteFx: [], plantDeaths: [], electricArcs: [],

  sun: 150,
  selectedPlant: null,
  lastPlantedType: null,
  shovelMode: false,
  multiPlant: false,
  heldItem: null,
  cooldowns: {},
  hoverCell: { r: -1, c: -1 },

  wave: 1, totalWaves: 2, waveState: 'frozen',
  waveTimer: 5000, gaugeProgress: 0,
  spawnQueue: [], zombiesSpawned: 0, zombiesThisWave: 0,
  spawnTimer: 0, sunTimer: 0, bossSpawned: false,

  running: false, paused: false, gameOver: false, gameWon: false,
  timeFrozen: false, noCooldown: false, speedMult: 1,
  shakeTime: 0, shakeAmp: 0,
  matchStats: { kills: 0, planted: 0, fusions: 0, timeSec: 0, sunEarned: 0 },

  W: 0, H: 0, cellW: 90, cellH: 90, gridOffX: 54, gridOffY: 74,
  HUD_TOP: 74, HUD_BOT: 54, PORCH_W: 54, ROAD_W: 48,

  async load() {
    this.loadError = null;
    const maxLvl = Levels.getMaxLevel();
    try {
      const mig = await DB.migrateFromLocalStorage(this.LEGACY_KEY, this.DB_KEY);
      const s = mig.data;
      if (s && typeof s === 'object') {
        if (typeof s.unlockedLevels === 'number') {
          this.unlockedLevels = Math.max(1, Math.min(maxLvl, s.unlockedLevels));
        }
        if (typeof s.endlessBestWave === 'number') this.endlessBestWave = Math.max(0, s.endlessBestWave);
        if (Array.isArray(s.unlockedPlants)) this.unlockedPlants = s.unlockedPlants;
        if (Array.isArray(s.discoveredPlants)) this.discoveredPlants = s.discoveredPlants;
        if (Array.isArray(s.discoveredZombies)) this.discoveredZombies = s.discoveredZombies;
        if (typeof s.prisonCoins === 'number') this.prisonCoins = Math.max(0, s.prisonCoins);
        if (typeof s.policeCoins === 'number') this.policeCoins = Math.max(0, s.policeCoins);
        if (typeof s.prisonUnlockedLevel === 'number') this.prisonUnlockedLevel = Math.max(1, Math.min(5, s.prisonUnlockedLevel));
        if (typeof s.policeUnlockedLevel === 'number') this.policeUnlockedLevel = Math.max(1, Math.min(5, s.policeUnlockedLevel));
        if (typeof s.prisonCompleted === 'boolean') this.prisonCompleted = s.prisonCompleted;
        if (Array.isArray(s.ownedEventPlants)) this.ownedEventPlants = s.ownedEventPlants;
        if (s.difficulty && this.DIFF[s.difficulty]) this.difficulty = s.difficulty;
        this.showHPText = !!s.showHPText;
        this.landscapeMode = !!s.landscapeMode;
        if (typeof s.hoverSunCollect === 'boolean') this.hoverSunCollect = s.hoverSunCollect;
        if (typeof s.autoCollectSun === 'boolean') this.autoCollectSun = s.autoCollectSun;
        if (typeof s.showSunRate === 'boolean') this.showSunRate = s.showSunRate;
        if (typeof s.showFPS === 'boolean') this.showFPS = s.showFPS;
        if (typeof s.perfMode === 'boolean') this.perfMode = s.perfMode;
        if (typeof s.muted === 'boolean') { this.muted = s.muted; Audio.muted = s.muted; }
        if (Array.isArray(s.lastDeck)) this.lastDeck = s.lastDeck;
        if (s.modsInstalled) this.modsInstalled = Object.assign({ dmg_teller: false }, s.modsInstalled);
        if (s.modsActive) this.modsActive = Object.assign({ dmg_teller: false }, s.modsActive);
      }
    } catch (err) {
      console.error('[OG.State] Impossible de charger la sauvegarde IndexedDB :', err);
      this.loadError = 'La sauvegarde locale semble corrompue ou inaccessible (' + (err && err.message ? err.message : 'Erreur inconnue') + ').';
    }
    this.syncUnlocks();
  },

  save() {
    const payload = {
      unlockedLevels: this.unlockedLevels,
      endlessBestWave: this.endlessBestWave,
      unlockedPlants: this.unlockedPlants,
      discoveredPlants: this.discoveredPlants,
      discoveredZombies: this.discoveredZombies,
      prisonCoins: this.prisonCoins,
      policeCoins: this.policeCoins,
      prisonUnlockedLevel: this.prisonUnlockedLevel,
      policeUnlockedLevel: this.policeUnlockedLevel,
      prisonCompleted: this.prisonCompleted,
      ownedEventPlants: this.ownedEventPlants,
      difficulty: this.difficulty,
      showHPText: this.showHPText,
      landscapeMode: this.landscapeMode,
      hoverSunCollect: this.hoverSunCollect,
      autoCollectSun: this.autoCollectSun,
      showSunRate: this.showSunRate,
      showFPS: this.showFPS,
      perfMode: this.perfMode,
      muted: this.muted,
      lastDeck: this.lastDeck,
      modsInstalled: this.modsInstalled,
      modsActive: this.modsActive
    };
    DB.set(this.DB_KEY, payload).catch((err) => {
      console.error('[OG.State] Échec de la sauvegarde IndexedDB :', err);
    });
  },

  async resetSave() {
    try { await DB.remove(this.DB_KEY); } catch (e) { console.error('[OG.State] Erreur reset IndexedDB :', e); }
    try { localStorage.removeItem(this.LEGACY_KEY); } catch (e) {}
    this.unlockedLevels = 1;
    this.endlessBestWave = 0;
    this.unlockedPlants = ['sunflower', 'peashooter'];
    this.discoveredPlants = ['sunflower', 'peashooter'];
    this.discoveredZombies = [];
    this.prisonCoins = 0;
    this.policeCoins = 0;
    this.prisonUnlockedLevel = 1;
    this.policeUnlockedLevel = 1;
    this.prisonCompleted = false;
    this.ownedEventPlants = [];
    this.eventMode = null;
    this.lastDeck = [];
    this.loadError = null;
    Levels.CHAPTERS[0].acts[1].locked = true;
    this.save();
  },

  syncUnlocks() {
    const rules = [
      [1, 'sunflower'], [1, 'peashooter'], [2, 'cherry_bomb'], [3, 'strawberry'],
      [5, 'wallnut'], [6, 'chomper'], [8, 'eggplant'], [11, 'puf_shroom'], [12, 'sun_shroom']
    ];
    for (let i = 0; i < rules.length; i++) {
      if (this.unlockedLevels >= rules[i][0] && this.unlockedPlants.indexOf(rules[i][1]) < 0) {
        this.unlockedPlants.push(rules[i][1]);
      }
    }
    for (let j = 0; j < this.unlockedPlants.length; j++) {
      if (this.discoveredPlants.indexOf(this.unlockedPlants[j]) < 0) this.discoveredPlants.push(this.unlockedPlants[j]);
    }
    for (let k = 0; k < this.ownedEventPlants.length; k++) {
      if (this.discoveredPlants.indexOf(this.ownedEventPlants[k]) < 0) this.discoveredPlants.push(this.ownedEventPlants[k]);
    }
    Levels.CHAPTERS[0].acts[1].locked = !(this.unlockedLevels > 10);
  },

  discoverPlant(id) {
    if (!id) return;
    if (this.discoveredPlants.indexOf(id) < 0) {
      this.discoveredPlants.push(id);
      this.save();
    }
  },

  discoverZombie(type) {
    if (!type) return;
    if (this.discoveredZombies.indexOf(type) < 0) {
      this.discoveredZombies.push(type);
      this.save();
    }
  }
};

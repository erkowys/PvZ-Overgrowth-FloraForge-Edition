import { State } from './core-state.js';
import { Levels } from './data-levels.js';
import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { Audio } from './core-audio.js';
import { PlantArt } from './art-plants.js';
import { Scene } from './art-scene.js';
import { WorldMap } from './ui-worldmap.js';
import { UI } from './ui-screens.js';
import { ModsAdmin } from './ui-mods-admin.js';

export const Engine = {
  cv: null, rafId: null, lastTs: 0, _bound: false,
  _fpsFrames: 0, _fpsLast: 0, currentFps: 60,

  start: function() {
    var S = State;
    UI.showScreen('screen-game');
    this.cv = document.getElementById('gameCanvas');
    Scene.setContext(this.cv.getContext('2d', { alpha: false }));
    this.layout();

    if (!this._bound) {
      this._bound = true;
      var self = this;
      this.cv.addEventListener('click', function(e) { self._onTap(e); });
      this.cv.addEventListener('touchstart', function(e) { e.preventDefault(); self._onTap(e); }, { passive: false });
      this.cv.addEventListener('mousemove', function(e) { self._onMove(e); });
      this.cv.addEventListener('contextmenu', function(e) { e.preventDefault(); self.cancelSelection(); });
      this.cv.addEventListener('auxclick', function(e) { if (e.button === 1) { e.preventDefault(); self.quickReselect(); } });
      window.addEventListener('keydown', function(e) { self._onKey(e); });
      document.addEventListener('visibilitychange', function() {
        if (document.hidden && State.running && !State.paused && !State.gameOver && !State.gameWon) {
          self.togglePause();
        }
      });
    }

    this._resetBattle();
    UI.buildHud();
    if (S.modMenuEnabled) ModsAdmin.showModMenu();
    else ModsAdmin.hideModMenu();

    this.lastTs = performance.now();
    this._fpsLast = this.lastTs;
    this._fpsFrames = 0;
    this.currentFps = 60;
    this.stop();
    var self2 = this;
    function loop(ts) {
      self2.rafId = requestAnimationFrame(loop);
      var rawDt = Math.min((ts - self2.lastTs) / 1000, 0.05);
      self2.lastTs = ts;
      self2._fpsFrames++;
      var fElapsed = ts - self2._fpsLast;
      if (fElapsed >= 450) {
        self2.currentFps = Math.round((self2._fpsFrames * 1000) / fElapsed);
        self2._fpsFrames = 0;
        self2._fpsLast = ts;
        UI.updateFpsHud(self2.currentFps);
      }
      if (!S.paused) self2.step(rawDt * S.speedMult);
      Scene.draw();
    }
    S.running = true;
    this.rafId = requestAnimationFrame(loop);
  },

  stop: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    State.running = false;
  },

  exitToMenu: function() {
    this.stop();
    State.paused = false;
    State.customMode = false;
    document.getElementById('pauseOverlay').style.display = 'none';
    UI.showWavePreview(false);
    ModsAdmin.hideModMenu();
    UI.openMenu();
  },

  togglePause: function() {
    var S = State;
    if (!S.running || S.gameOver || S.gameWon) return;
    S.paused = !S.paused;
    document.getElementById('pauseOverlay').style.display = S.paused ? 'flex' : 'none';
    if (S.paused) UI.showWavePreview(false);
    Audio.click();
  },

  restartLevel: function() {
    State.paused = false;
    document.getElementById('pauseOverlay').style.display = 'none';
    this.start();
  },

  cancelSelection: function() {
    var S = State;
    if (!S.selectedPlant && !S.shovelMode && !S.heldItem) return;
    S.selectedPlant = null;
    S.shovelMode = false;
    S.heldItem = null;
    this._clearSelectUI();
    UI.syncHeldSlot();
    document.getElementById('btnShovel').classList.remove('active');
    PlantArt.shovel(document.getElementById('shovelCanvas'), false);
    Audio.click();
  },

  _onKey: function(e) {
    var S = State;
    if (!S.running || S.gameOver || S.gameWon) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'Space' || e.code === 'Escape') {
      e.preventDefault();
      if (e.code === 'Escape' && (S.selectedPlant || S.shovelMode || S.heldItem)) this.cancelSelection();
      else this.togglePause();
      return;
    }
    if (S.paused) return;
    if (e.key === 'x' || e.key === 'X') { this.toggleShovel(); return; }
    if (e.key === 'm' || e.key === 'M') { this.toggleMultiPlant(); return; }
    if (e.key === 's' || e.key === 'S') { this.toggleSpeed(); return; }
    if (e.key === 'q' || e.key === 'Q') { this.toggleMute(); return; }
    if (e.key === 'r' || e.key === 'R') { this.quickReselect(); return; }
    var idx = parseInt(e.key, 10) - 1;
    if (idx >= 0 && idx < S.deck.length) this.selectPlant(S.deck[idx]);
  },

  layout: function() {
    var S = State;
    S.W = window.innerWidth; S.H = window.innerHeight;
    S.renderScale = S.perfMode ? 0.75 : 1;
    if (this.cv) {
      this.cv.width = Math.max(1, Math.round(S.W * S.renderScale));
      this.cv.height = Math.max(1, Math.round(S.H * S.renderScale));
    }
    if (Scene.clearSpriteCache) Scene.clearSpriteCache();
    S.PORCH_W = Math.max(38, Math.min(60, S.W * 0.055));
    S.ROAD_W = Math.max(36, Math.min(54, S.W * 0.05));
    if (S.landscapeMode) {
      S.HUD_TOP = 84; S.HUD_BOT = 62;
      S.gridOffX = S.HUD_TOP + S.PORCH_W;
      S.gridOffY = 0;
      S.cellW = (S.W - S.HUD_TOP - S.HUD_BOT - S.PORCH_W - S.ROAD_W) / S.COLS;
      S.cellH = S.H / S.ROWS;
    } else {
      S.HUD_TOP = 104; S.HUD_BOT = 62;
      S.gridOffX = S.PORCH_W;
      S.gridOffY = S.HUD_TOP;
      S.cellW = (S.W - S.PORCH_W - S.ROAD_W) / S.COLS;
      S.cellH = (S.H - S.HUD_TOP - S.HUD_BOT) / S.ROWS;
    }
  },

  cx: function(c) { return State.gridOffX + c * State.cellW + State.cellW / 2; },
  cy: function(r) { return State.gridOffY + r * State.cellH + State.cellH / 2; },

  _compact: function(arr, keepFn) {
    var w = 0;
    for (var i = 0; i < arr.length; i++) {
      if (keepFn(arr[i])) arr[w++] = arr[i];
    }
    arr.length = w;
  },

  _activeCfg: function() {
    return State.eventMode ? Levels.getEventConfig(State.eventMode, State.eventLevelId) : Levels.get(State.levelId);
  },

  _awardEventCoins: function(amount, label) {
    var S = State;
    if (S.eventMode === 'police') {
      S.policeCoins += amount; S.save();
      if (label) UI.toast('+' + amount + ' Police Coins (' + label + ')');
    } else if (S.eventMode === 'prison' || S.endlessMode) {
      S.prisonCoins += amount; S.save();
      if (label) UI.toast('+' + amount + ' Prison Coins (' + label + ')');
    }
  },

  _killPlant: function(r, c) {
    var S = State, pl = S.grid[r] && S.grid[r][c];
    if (!pl) return;
    if (S.perfMode) { S.grid[r][c] = null; return; }
    S.plantDeaths.push({ type: pl.type, x: this.cx(c), y: Scene.groundY(S, r), sc: Scene.plantScale(S), life: 0.45, maxLife: 0.45 });
    S.grid[r][c] = null;
  },

  _damagePlant: function(pl, r, c, dmg, dmgCol) {
    if (!pl) return;
    if (pl.type === 'cappuccino' && (pl.shieldHp || 0) > 0) {
      var ov = Math.max(0, dmg - pl.shieldHp);
      pl.shieldHp = Math.max(0, pl.shieldHp - dmg);
      if (ov > 0) pl.hp -= ov;
      if (pl.shieldHp <= 0) this._spawnDebris(this.cx(c), this.cy(r) - 10, '#a8682c', 6);
    } else {
      pl.hp -= dmg;
    }
    if (State.modsActive.dmg_teller && dmg > 0) this.addFloat(this.cx(c), this.cy(r) - 20, '-' + Math.ceil(dmg), dmgCol || '#ff44ff');
    if (pl.hp <= 0) this._killPlant(r, c);
  },

  _resetBattle: function() {
    var S = State, cfg = this._activeCfg(), diff = S.DIFF[S.difficulty];
    S.grid = [];
    for (var r = 0; r < S.ROWS; r++) S.grid.push(new Array(S.COLS).fill(null));
    S.zombies = []; S.projectiles = []; S.particles = []; S.sunDrops = [];
    S.flyingSuns = []; S.itemDrops = []; S.floatTexts = []; S.debris = []; S.shockwaves = []; S.biteFx = []; S.plantDeaths = []; S.electricArcs = [];

    S.sun = Math.round((cfg.sun || 150) * diff.sunMult);
    S.selectedPlant = null; S.shovelMode = false; S.heldItem = null;
    S.cooldowns = {}; S.deck.forEach(function(id) { S.cooldowns[id] = 0; });
    S.speedMult = 1; S.paused = false; S.shakeTime = 0; S.shakeAmp = 0;
    var sb = document.getElementById('btnSpeed');
    if (sb) { sb.textContent = '1x'; sb.classList.remove('fast'); }

    if (S.customMode) {
      S.sun = 9999;
      S.wave = 1; S.totalWaves = 1; S.waveState = 'sandbox'; S.waveTimer = 0;
    } else {
      S.wave = 1; S.totalWaves = cfg.waves; S.waveState = 'frozen'; S.waveTimer = 5000;
    }
    S.gaugeProgress = 0; S.spawnQueue = []; S.zombiesSpawned = 0; S.zombiesThisWave = 0;
    S.spawnTimer = 0; S.sunTimer = 9500; S.bossSpawned = false;
    S.gameOver = false; S.gameWon = false;
    S.matchStats = { kills: 0, planted: 0, fusions: 0, timeSec: 0, sunEarned: 0 };
    S.lastPlantedType = null;
    document.getElementById('battleOverlay').style.display = 'none';
    document.getElementById('pauseOverlay').style.display = 'none';
  },

  _buildQueue: function(w) {
    var S = State, q = [];
    if (S.endlessMode) {
      var pool = ['basic', 'cone_zombie', 'wave_zombie', 'bucket_zombie'];
      if (w >= 2) pool.push('fat_zombie', 'phantom_zombie');
      if (w >= 3) pool.push('sorcier_zombie', 'sonnambul', 'lantern_zombie');
      if (w >= 4) pool.push('rugby_zombie', 'vieux_zombie', 'healer_zombie', 'spore_zombie');
      var total = 5 + w * 3;
      for (var ei = 0; ei < total; ei++) q.push(pool[Math.floor(Math.random() * pool.length)]);
      if (w % 5 === 0) q.push('gargantuar');
    } else if (S.eventMode) {
      var evPlan = Levels.getEventWaves(S.eventMode, S.eventLevelId);
      if (evPlan && evPlan[w - 1]) {
        evPlan[w - 1].forEach(function(e) { for (var i = 0; i < e.n; i++) q.push(e.type); });
      } else {
        for (var ek = 0; ek < 5 + w * 2; ek++) q.push('prisoner_zombie');
      }
    } else {
      var plan = Levels.WAVES[S.levelId];
      if (plan && plan[w - 1]) {
        plan[w - 1].forEach(function(e) { for (var i = 0; i < e.n; i++) q.push(e.type); });
      } else {
        for (var k = 0; k < 4 + w * 2; k++) q.push('basic');
      }
    }
    for (var i = q.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = q[i]; q[i] = q[j]; q[j] = tmp;
    }
    return q;
  },

  triggerShake: function(amp, dur) {
    if (State.perfMode) return;
    State.shakeAmp = Math.max(State.shakeAmp, amp || 8);
    State.shakeTime = Math.max(State.shakeTime, dur || 0.30);
  },

  spawnBiteFx: function(x, y, big, metal) {
    State.biteFx.push({ x: x, y: y, big: !!big, metal: !!metal, life: big ? 0.56 : 0.42, maxLife: big ? 0.56 : 0.42 });
  },

  spawnShockwave: function(x, y, maxR, col, dur) {
    if (State.perfMode) return;
    State.shockwaves.push({ x: x, y: y, maxR: maxR, col: col || '#ff5500', life: dur || 0.45, maxLife: dur || 0.45 });
  },

  step: function(dt) {
    var S = State;
    if (S.gameOver || S.gameWon) return;

    // CORRECTION FREEZE TEMPS : effDt = 0 quand le temps est gelé !
    var effDt = S.timeFrozen ? 0 : dt;
    var dtMs = effDt * 1000;

    if (S.noCooldown) Object.keys(S.cooldowns).forEach(function(k) { S.cooldowns[k] = 0; });

    // Les soleils magnétiques en vol continuent vers la banque même en freeze
    this._tickFlyingSuns(dt);

    if (effDt > 0) {
      S.matchStats.timeSec += effDt;
      this._tickWaves(dtMs);
      if (S.gameOver || S.gameWon) return;
      this._tickDrops(dtMs);
      this._tickPlants(effDt, dtMs);
      this._tickProjectiles(effDt, dtMs);
      this._tickZombies(effDt, dtMs);
      this._tickFx(effDt);
      for (var k in S.cooldowns) if (S.cooldowns[k] > 0) S.cooldowns[k] = Math.max(0, S.cooldowns[k] - dtMs);
    }

    if (S.shakeTime > 0) S.shakeTime = Math.max(0, S.shakeTime - dt);
    UI.updateHudTick();
  },

  _tickFlyingSuns: function(dt) {
    var S = State;
    var bank = document.getElementById('sunBank');
    var tx = 60, ty = 34;
    if (bank) {
      var r = bank.getBoundingClientRect();
      tx = r.left + r.width / 2; ty = r.top + r.height / 2;
    }
    S.flyingSuns.forEach(function(fs) {
      fs.t += dt * 2.6;
      var u = Math.min(1, fs.t);
      var ease = 1 - Math.pow(1 - u, 3);
      fs.x = fs.sx + (tx - fs.sx) * ease;
      fs.y = fs.sy + (ty - fs.sy) * ease - Math.sin(u * Math.PI) * 55;
      if (u >= 1) fs.done = true;
    });
    this._compact(S.flyingSuns, function(fs) { return !fs.done; });
  },

  _tickWaves: function(dtMs) {
    if (State.customMode) return;
    var S = State, cfg = this._activeCfg();
    var alive = 0; for (var ai = 0; ai < S.zombies.length; ai++) if (!S.zombies[ai].dead) alive++;

    if (S.waveState === 'frozen') {
      S.waveTimer -= dtMs;
      if (S.waveTimer <= 0) {
        S.waveState = 'advancing';
        S.spawnQueue = this._buildQueue(1);
        S.zombiesThisWave = S.spawnQueue.length;
        S.zombiesSpawned = 0; S.spawnTimer = 0;
        Audio.wave(); UI.toast('Vague 1 — Défends le jardin !');
      }
    } else if (S.waveState === 'advancing') {
      var killed = Math.max(0, S.zombiesSpawned - alive);
      var frac = S.zombiesThisWave > 0 ? Math.min(1, killed / S.zombiesThisWave) : 1;
      S.gaugeProgress = S.endlessMode ? frac : Math.min(1, ((S.wave - 1) + frac) / S.totalWaves);

      var maxAlive = S.eventMode ? (S.wave >= S.totalWaves ? 20 : 15) : (S.wave >= S.totalWaves ? 14 : 9);
      if (S.spawnQueue.length > 0 && alive < maxAlive) {
        S.spawnTimer -= dtMs;
        if (S.spawnTimer <= 0) {
          var eSpawn = S.endlessMode ? Math.max(2600, 7600 - S.wave * 320) : cfg.spawnMs;
          var eDiff = S.endlessMode ? (0.72 + (S.wave - 1) * 0.14) : cfg.diffMult;
          S.spawnTimer = (eSpawn * (0.75 + Math.random() * 0.45)) / Math.max(0.55, eDiff);
          this.spawnZombie(S.spawnQueue.shift());
          S.zombiesSpawned++;
        }
      }
      if (S.spawnQueue.length === 0 && alive === 0) {
        if (S.endlessMode) {
          if (S.wave > S.endlessBestWave) { S.endlessBestWave = S.wave; S.save(); }
          this._awardEventCoins(5, 'Vague Endless');
          S.waveState = 'cooldown'; S.waveTimer = 3800;
        } else if ((cfg.hasBoss || cfg.hasGuardian || cfg.hasKingpin) && S.wave >= S.totalWaves && !S.bossSpawned) {
          if (S.eventMode) this._awardEventCoins(5, 'Vague ' + S.wave);
          S.bossSpawned = true; S.waveState = 'boss'; S.gaugeProgress = 1;
          var bossType = cfg.hasKingpin ? 'kingpin' : (cfg.hasGuardian ? 'guardian' : 'gargantuar');
          Audio.boom(); UI.toast(cfg.hasKingpin ? 'BOSS : THE KINGPIN EN APPROCHE !' : (cfg.hasGuardian ? 'BOSS : GUARDIAN EN APPROCHE !' : 'BOSS : GARGANTUAR EN APPROCHE !'));
          var self = this;
          setTimeout(function() { if (S.running && !S.gameOver && !S.gameWon) self.spawnZombie(bossType, 2); }, 1800);
        } else if (S.wave >= S.totalWaves) {
          if (S.eventMode) this._awardEventCoins(5);
          S.gaugeProgress = 1; this.win();
        } else {
          if (S.eventMode) this._awardEventCoins(5, 'Vague ' + S.wave);
          else UI.toast('Vague ' + S.wave + ' repoussée !');
          S.waveState = 'cooldown'; S.waveTimer = 4200;
        }
      }
    } else if (S.waveState === 'cooldown') {
      S.waveTimer -= dtMs;
      if (S.waveTimer <= 0) {
        S.wave++;
        S.spawnQueue = this._buildQueue(S.wave);
        S.zombiesThisWave = S.spawnQueue.length;
        S.zombiesSpawned = 0; S.spawnTimer = 0; S.waveState = 'advancing';
        Audio.wave();
        UI.toast(S.wave >= S.totalWaves ? 'VAGUE FINALE !' : 'Vague ' + S.wave + ' !');
      }
    } else if (S.waveState === 'boss') {
      if (alive === 0) this.win();
    }
  },

  _tickDrops: function(dtMs) {
    var S = State, cfg = this._activeCfg();
    S.sunTimer -= dtMs;
    if (S.sunTimer <= 0) {
      S.sunTimer = (cfg.isNight ? 22000 : 14000) * (0.85 + Math.random() * 0.3);
      var col = Math.floor(Math.random() * S.COLS);
      S.sunDrops.push({ x: this.cx(col) + (Math.random() - 0.5) * 24, y: S.gridOffY + 12, amount: 25, fromSky: true, timer: 16000, anim: 0, collected: false });
    }
    S.sunDrops.forEach(function(s) {
      if (s.collected) return;
      s.anim += dtMs * 0.005; s.timer -= dtMs;
      s.age = (s.age || 0) + dtMs;
      if (S.autoCollectSun && s.age >= 1500) {
        s.collected = true;
        var amtA = s.amount || 25;
        S.sun += amtA; S.matchStats.sunEarned += amtA;
        S.flyingSuns.push({ sx: s.x, sy: s.y, x: s.x, y: s.y, t: 0, done: false });
        Audio.sun(); return;
      }
      if (s.timer <= 0) { s.collected = true; return; }
      if (s.fromSky) { s.y += dtMs * 0.045; if (s.y > S.H - S.HUD_BOT - 24) s.collected = true; }
      else if (s.targetY !== undefined) s.y += (s.targetY - s.y) * 0.05;
    });
    this._compact(S.sunDrops, function(s) { return !s.collected; });

    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      it.anim += dtMs * 0.05; it.timer -= dtMs;
      if (it.timer <= 0) it.collected = true;
    });
    this._compact(S.itemDrops, function(it) { return !it.collected; });
  },

  _tickPlants: function(dt, dtMs) {
    var S = State, self = this;
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        if ((pl.sporeSlowTimer || 0) > 0) pl.sporeSlowTimer = Math.max(0, pl.sporeSlowTimer - dtMs);
        var pDtMs = (pl.sporeSlowTimer || 0) > 0 ? dtMs * 0.55 : dtMs;
        pl.frame += pDtMs * 0.05;
        if (pl.recoil > 0) pl.recoil = Math.max(0, pl.recoil - dtMs / 180);
        if (pl.pop > 0) pl.pop = Math.max(0, pl.pop - dtMs / 240);
        if (pl.healFlash > 0) pl.healFlash = Math.max(0, pl.healFlash - dtMs / 450);
        if (pl.displayHp > pl.hp) pl.displayHp = Math.max(pl.hp, pl.displayHp - pl.maxHp * 0.9 * dt);
        else pl.displayHp = pl.hp;

        // Étourdissement Flash (Riot Zombie) : 3s sans attaquer ni produire
        if ((pl.stunTimer || 0) > 0) {
          pl.stunTimer = Math.max(0, pl.stunTimer - dtMs);
          continue;
        }

        // Électrisation (Taser Zombie) : 10s sans attaquer + 5 HP/s
        if ((pl.electrifiedTimer || 0) > 0) {
          pl.electrifiedTimer = Math.max(0, pl.electrifiedTimer - dtMs);
          pl.electrifiedTick = (pl.electrifiedTick || 1000) - dtMs;
          if (pl.electrifiedTick <= 0) {
            pl.electrifiedTick = 1000;
            this._damagePlant(pl, r, c, 5, '#6cf4ff');
            if (!S.grid[r][c]) continue;
          }
          continue; // Ne peut plus attaquer pendant l'électrisation !
        }

        // Cappuccino : combattant mêlée avec matraque qui repousse à chaque coup
        if (pl.type === 'cappuccino') {
          if (pl.biteAnim > 0) pl.biteAnim = Math.max(0, pl.biteAnim - dtMs / 320);
          pl.shootTimer -= pDtMs;
          if (pl.shootTimer <= 0) {
            var capReach = S.cellW * 1.35, capHit = false;
            var pcxC = this.cx(c);
            for (var czi = 0; czi < S.zombies.length; czi++) {
              var cz = S.zombies[czi];
              if (!cz.dead && cz.row === r && cz.x > pcxC - S.cellW * 0.25 && cz.x < pcxC + capReach) {
                this.damageZombie(cz, Plants.DATA.cappuccino.dmg || 28);
                cz.x = Math.min(S.W + 10, cz.x + S.cellW * 0.45);
                this.spawnBurst(cz.x, this.cy(r) - 10, '#ffe078', 5);
                capHit = true;
              }
            }
            if (capHit) {
              pl.shootTimer = Plants.DATA.cappuccino.shootInterval || 1350;
              pl.biteAnim = 1; pl.recoil = 0.7;
              Audio.bonk();
            } else {
              pl.shootTimer = 140;
            }
          }
          continue;
        }

        // Sheriff Shooter : revolver 6 balles (60 dmg, portée étendue) + 2s rechargement visible
        if (pl.type === 'sheriff_shooter') {
          var sDef = Plants.DATA.sheriff_shooter;
          if ((pl.reloadTimer || 0) > 0) {
            pl.reloadTimer = Math.max(0, pl.reloadTimer - dtMs);
            if (pl.reloadTimer <= 0) pl.ammo = sDef.magSize || 6;
            continue;
          }
          pl.shootTimer -= pDtMs;
          if (pl.shootTimer <= 0) {
            // Portée plus longue que le Peashooter : détecte dès l'entrée dans la zone de spawn !
            var hasZSh = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > self.cx(c) - 10 && z.x <= S.W + 35; });
            if (hasZSh) {
              var shSc = Scene.plantScale(S);
              pl.recoil = 1;
              S.projectiles.push({
                x: this.cx(c) + shSc * 42, y: Scene.groundY(S, r) - shSc * 46,
                row: r, dmg: sDef.dmg || 60, speed: sDef.projSpeed || 470, type: 'sheriff_bullet'
              });
              Audio.gunshot();
              pl.ammo = (pl.ammo !== undefined ? pl.ammo : 6) - 1;
              if (pl.ammo <= 0) {
                pl.reloadTimer = sDef.reloadMs || 2000;
                Audio.reload();
              }
              pl.shootTimer = sDef.shootInterval || 550;
            } else {
              pl.shootTimer = 140;
            }
          }
          continue;
        }

        if (pl.type === 'cherry_bomb') {
          pl.fuseTimer -= dtMs;
          if (pl.fuseTimer <= 0) { this._explodeCherry(r, c); S.grid[r][c] = null; }
          continue;
        }

        if (pl.type === 'chomper' || pl.type === 'iron_chomper' || pl.type === 'carnivore_shooter') {
          var cDef = Plants.DATA[pl.type];
          var isIron = pl.type === 'iron_chomper';
          if (pl.biteAnim > 0) pl.biteAnim = Math.max(0, pl.biteAnim - dtMs / 350);
          if ((pl.swallowAnim || 0) > 0) {
            pl.swallowAnim = Math.max(0, pl.swallowAnim - dtMs / 850);
            continue;
          }
          if (pl.digesting) {
            pl.digestTimer -= dtMs;
            pl.chomperGauge = Math.max(0, pl.digestTimer / Math.max(1, pl.digestMax || cDef.digestMs || 15000));
            if (pl.digestTimer <= 0) {
              pl.digesting = false; pl.digestTimer = 0; pl.chomperGauge = 0;
              pl.hp = Math.min(pl.maxHp, Math.round(pl.maxHp * 0.75));
              pl.pop = 0.8;
              this.spawnBurst(this.cx(c), this.cy(r) - 14, isIron ? '#88ddff' : '#a8ff66', 10);
            }
          } else {
            pl.shootTimer -= pDtMs;
            var maxReach = S.cellW * (isIron ? 1.38 : 1.28);
            var inRange = [], near = null, nd = maxReach;
            S.zombies.forEach(function(z) {
              if (z.dead || z.row !== r) return;
              var dx = z.x - self.cx(c);
              if (dx > -S.cellW * 0.25 && dx < maxReach) {
                inRange.push(z);
                if (dx < nd) { nd = dx; near = z; }
              }
            });
            if (pl.shootTimer <= 0 && near) {
              if (isIron) {
                // Iron Chomper : morsure rouge GÉANTE en zone sur TOUS les zombies devant lui !
                this.spawnBiteFx(near.x, this.cy(r) - 12, false, true);
                inRange.forEach(function(tz) {
                  tz.x += S.cellW * 0.14;
                  self.damageZombie(tz, cDef.dmg || 80);
                  self.spawnBurst(tz.x, self.cy(r) - 8, '#ff4858', 5);
                });
                pl.chomperGauge = Math.min(1, (pl.chomperGauge || 0) + 0.12);
              } else {
                // Chomper de base : mono-cible (1 par 1), morsure blanche
                near.x += S.cellW * 0.16;
                this.spawnBiteFx(near.x, this.cy(r) - 10, false, false);
                this.damageZombie(near, cDef.dmg || 50);
                pl.chomperGauge = Math.min(1, (pl.chomperGauge || 0) + 0.08);
              }
              pl.shootTimer = cDef.shootInterval || 2400; pl.biteAnim = 1; pl.recoil = 1;
              // Avalement : toujours limité à 1 SEUL zombie (le plus proche vivant)
              if (pl.chomperGauge >= 1) {
                var swallowTarget = !near.dead ? near : inRange.find(function(tz) { return !tz.dead; });
                if (swallowTarget) this._triggerChomperSwallow(pl, swallowTarget, r, c);
              }
            }
            // Carnivore Shooter : tire aussi des petits pois normaux (3.2s) quand il ne digère pas !
            if (pl.type === 'carnivore_shooter' && !pl.digesting) {
              pl.peaTimer = (pl.peaTimer !== undefined ? pl.peaTimer : 3200) - pDtMs;
              if (pl.peaTimer <= 0) {
                var hasZC = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > self.cx(c) - 10 && z.x <= S.gridOffX + S.COLS * S.cellW + 16; });
                if (hasZC) {
                  var cSc = Scene.plantScale(S);
                  pl.recoil = 0.55;
                  S.projectiles.push({ x: this.cx(c) + cSc * 26, y: Scene.groundY(S, r) - cSc * 49, row: r, dmg: cDef.peaDmg || 20, speed: cDef.projSpeed || 305, type: 'peashooter' });
                  Audio.shoot();
                  pl.peaTimer = cDef.peaInterval || 3200;
                } else {
                  pl.peaTimer = 180;
                }
              }
            }
          }
          continue;
        }

        if (pl.type === 'eggplant') {
          pl.healTimer -= pDtMs;
          if (pl.healTimer <= 0) {
            pl.healTimer = 2200;
            var best = null, br = 1;
            for (var hr = 0; hr < S.ROWS; hr++) for (var hc = 0; hc < S.COLS; hc++) {
              var a = S.grid[hr][hc];
              if (!a || a === pl || a.type === 'eggplant' || a.hp >= a.maxHp) continue;
              if (a.hp / a.maxHp < br) { br = a.hp / a.maxHp; best = { r: hr, c: hc, pl: a }; }
            }
            if (best) {
              var sx = this.cx(c), sy = this.cy(r);
              var tx = this.cx(best.c), ty = this.cy(best.r);
              pl.recoil = 0.85;
              var d = Math.hypot(tx - sx, ty - sy) || 1, sp = 310;
              S.projectiles.push({
                x: sx, y: sy, targetX: tx, targetY: ty,
                targetR: best.r, targetC: best.c, targetPlant: best.pl, healAmt: 25,
                isHeal: true, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, life: d / sp + 0.6
              });
            }
          }
          continue;
        }

        if (pl.type === 'metal_shooter') {
          if (pl.headbuttAnim > 0) pl.headbuttAnim = Math.max(0, pl.headbuttAnim - dtMs / 350);
          if (!pl.headbuttUsed) {
            var pcx = this.cx(c);
            for (var zi = 0; zi < S.zombies.length; zi++) {
              var zb = S.zombies[zi];
              if (!zb.dead && zb.row === r && Math.abs(zb.x - pcx) < S.cellW * 1.35) {
                pl.headbuttUsed = true; pl.headbuttAnim = 1;
                zb.pushTarget = zb.x + S.cellW * 3; zb.pushTimer = 450; zb.pushTotal = 450;
                this.spawnShockwave(zb.x, this.cy(r), S.cellW * 1.1, '#aaccff', 0.35);
                this.triggerShake(6, 0.22);
                this.spawnBurst(zb.x, this.cy(r), '#aaccff', 10);
                Audio.boom(); UI.toast('Coup de tête !'); break;
              }
            }
          }
        }

        if (pl.type === 'peashooter' || pl.type === 'strawberry' || pl.type === 'metal_shooter' || pl.type === 'repeater' || pl.type === 'sun_shooter' || pl.type === 'grenade_shooter' || pl.type === 'healer_shooter' || pl.type === 'prisoner_shooter') {
          pl.shootTimer -= pDtMs;
          if (pl.shootTimer <= 0) {
            var hasZ = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > self.cx(c) - 10 && z.x <= S.gridOffX + S.COLS * S.cellW + 16; });
            if (hasZ) {
              var pDef = Plants.DATA[pl.type];
              var sc = Scene.plantScale(S);
              var px = this.cx(c) + sc * 28, py = Scene.groundY(S, r) - sc * 44;
              pl.recoil = 1;
              if (pl.type === 'repeater') {
                S.projectiles.push({ x: px, y: py - 6, row: r, dmg: 20, speed: 310, type: 'peashooter' });
                S.projectiles.push({ x: px + 14, y: py + 6, row: r, dmg: 20, speed: 310, type: 'peashooter' });
                Audio.shoot();
              } else if (pl.type === 'sun_shooter') {
                S.projectiles.push({ x: px, y: py - 10, row: r, dmg: 25, speed: 310, type: 'sun_shooter_proj' });
                Audio.shoot();
              } else if (pl.type === 'grenade_shooter') {
                S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.dmg || 28, splashDmg: pDef.splashDmg || 18, splashCells: pDef.splashCells || 1.4, speed: pDef.projSpeed || 295, type: 'grenade_proj' });
                Audio.shoot();
              } else if (pl.type === 'healer_shooter') {
                S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.dmg || 18, healSplash: pDef.healSplash || 22, healCells: pDef.healCells || 1.6, speed: pDef.projSpeed || 300, type: 'healer_proj' });
                Audio.shoot();
              } else if (pl.type === 'prisoner_shooter') {
                pl.shotCount = (pl.shotCount || 0) + 1;
                if (pl.shotCount >= 5) {
                  pl.shotCount = 0;
                  S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.chargedDmg || 60, speed: (pDef.projSpeed || 315) * 0.92, type: 'iron_ball' });
                  Audio.boom();
                } else {
                  S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.dmg || 20, speed: pDef.projSpeed || 315, type: 'prisoner_pea' });
                  Audio.shoot();
                }
              } else {
                S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.dmg, speed: pDef.projSpeed || 310, type: pl.type });
                pl.type === 'strawberry' ? Audio.shootFast() : Audio.shoot();
              }
              pl.shootTimer = pDef.shootInterval || 1500;
            } else pl.shootTimer = 160;
          }
        }

        if (pl.type === 'puf_shroom') {
          var cxR = this.cx(c);
          var lawnRight = S.gridOffX + S.COLS * S.cellW + 8;
          var maxReachP = Math.min(lawnRight, cxR + S.cellW * 3.45);
          var hasNear = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > cxR - 8 && z.x <= maxReachP; });
          if (hasNear) {
            pl.shootTimer -= pDtMs;
            if (pl.shootTimer <= 0) {
              pl.shootTimer = 1900; pl.recoil = 0.85;
              var pSc = Scene.plantScale(S);
              var mouthX = cxR + pSc * 18;
              var mouthY = Scene.groundY(S, r) - pSc * 9;
              S.projectiles.push({
                x: mouthX, y: mouthY, startX: mouthX, maxDist: S.cellW * 3.5,
                row: r, dmg: 15, speed: 235, isToxicGas: true, seed: Math.random() * 10,
                life: 1600, maxLife: 1600, hitSet: []
              });
              Audio.shoot();
            }
          } else {
            pl.shootTimer = Math.min(pl.shootTimer, 180);
          }
        }

        if (pl.type === 'sunflower' || pl.type === 'double_sunflower' || pl.type === 'sun_shooter') {
          pl.sunTimer -= pDtMs;
          if (pl.sunTimer <= 0) {
            pl.sunTimer = 9200; pl.recoil = 0.6;
            this._spawnSunNear(this.cx(c), this.cy(r));
            if (pl.type === 'double_sunflower') this._spawnSunNear(this.cx(c) + 18, this.cy(r));
            Audio.sun();
          }
        }

        if (pl.type === 'toxic_berry') {
          var cxTB = this.cx(c);
          var lawnRightTB = S.gridOffX + S.COLS * S.cellW + 8;
          var maxReachTB = Math.min(lawnRightTB, cxTB + S.cellW * 5.45);
          var hasTB = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > cxTB - 8 && z.x <= maxReachTB; });
          if (hasTB) {
            pl.shootTimer -= pDtMs;
            if (pl.shootTimer <= 0) {
              pl.shootTimer = 750; pl.recoil = 0.7;
              var tbSc = Scene.plantScale(S);
              var tbx = cxTB + tbSc * 26, tby = Scene.groundY(S, r) - tbSc * 44;
              S.projectiles.push({
                x: tbx, y: tby, startX: tbx, maxDist: S.cellW * 5.5,
                row: r, dmg: 18, speed: 300, isToxicGas: true, appliesPoison: true, seed: Math.random() * 10,
                life: 1750, maxLife: 1750, hitSet: []
              });
              Audio.shootFast();
            }
          } else {
            pl.shootTimer = Math.min(pl.shootTimer, 140);
          }
        }

        if (pl.type === 'solar_lotus') {
          pl.sunTimer -= pDtMs;
          if (pl.sunTimer <= 0) {
            pl.sunTimer = 9200; pl.recoil = 0.5;
            this._spawnSunNear(this.cx(c), this.cy(r), 25);
            Audio.sun();
          }
          pl.healTimer -= pDtMs;
          if (pl.healTimer <= 0) {
            pl.healTimer = 3000;
            var lx = this.cx(c), ly = this.cy(r), lRad = S.cellW * 1.85;
            var healedAny = false;
            for (var lr = 0; lr < S.ROWS; lr++) for (var lc = 0; lc < S.COLS; lc++) {
              var lp = S.grid[lr][lc];
              if (!lp || lp.hp >= lp.maxHp) continue;
              if (Math.hypot(this.cx(lc) - lx, this.cy(lr) - ly) <= lRad) {
                lp.hp = Math.min(lp.maxHp, lp.hp + 18);
                lp.healFlash = 1.0;
                this.spawnHealPlus(this.cx(lc), this.cy(lr), '#55ff99', 4);
                healedAny = true;
              }
            }
            if (healedAny) this.spawnShockwave(lx, ly, lRad, '#44ff88', 0.42);
          }
        }

        if (pl.type === 'sun_shroom') {
          if (pl.sunShroomPhase === 1) {
            pl.growTimer -= dtMs;
            if (pl.growTimer <= 0) {
              pl.sunShroomPhase = 2; pl.maxHp = 100; pl.hp = Math.min(100, pl.hp + 60); pl.pop = 1;
              UI.toast('Sun-Shroom grandit (+27 soleils) !');
            }
          }
          pl.sunTimer -= pDtMs;
          if (pl.sunTimer <= 0) {
            pl.sunTimer = pl.sunShroomPhase === 2 ? 9200 : 9800;
            pl.recoil = 0.5;
            this._spawnSunNear(this.cx(c), this.cy(r), pl.sunShroomPhase === 2 ? 27 : 15);
            Audio.sun();
          }
        }
      }
    }
  },

  _tickProjectiles: function(dt, dtMs) {
    var S = State;
    for (var i = 0; i < S.projectiles.length; i++) {
      var p = S.projectiles[i]; if (p.gone) continue;
      if (p.isHeal) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        var hitTarget = Math.hypot(p.x - p.targetX, p.y - p.targetY) < 18;
        if (hitTarget) {
          var livePl = S.grid[p.targetR] && S.grid[p.targetR][p.targetC];
          if (livePl && livePl === p.targetPlant) {
            livePl.hp = Math.min(livePl.maxHp, livePl.hp + (p.healAmt || 25));
            livePl.healFlash = 1.0;
            this.spawnHealPlus(p.targetX, p.targetY, '#44ff88', 6);
            if (S.modsActive.dmg_teller) this.addFloat(p.targetX, p.targetY - 22, '+' + (p.healAmt || 25), '#44ff88');
          }
          p.gone = true;
        } else if (p.life <= 0) {
          p.gone = true;
        }
        continue;
      }
      if (p.isHealZ) {
        var tx = p.healTarget && !p.healTarget.dead ? p.healTarget.x : p.targetX;
        var ty = p.healTarget && !p.healTarget.dead ? this.cy(p.healTarget.row) : p.targetY;
        var d = Math.hypot(tx - p.x, ty - p.y) || 1;
        p.x += (tx - p.x) / d * 210 * dt; p.y += (ty - p.y) / d * 210 * dt; p.life -= dt;
        if (d < 18 || p.life <= 0) {
          if (d < 18 && p.healTarget && !p.healTarget.dead) {
            p.healTarget.hp = Math.min(p.healTarget.maxHp, p.healTarget.hp + p.healAmt);
            this.spawnHealPlus(tx, ty, '#ff5588', 5);
          }
          p.gone = true;
        }
        continue;
      }
      if (p.isToxicGas) {
        p.life -= dtMs;
        p.x += p.speed * dt;
        if (p.life <= 0 || (p.x - p.startX) >= p.maxDist) { p.gone = true; continue; }
        for (var zi = 0; zi < S.zombies.length; zi++) {
          var z = S.zombies[zi];
          if (!z.dead && z.row === p.row && p.hitSet.indexOf(z) < 0 && Math.abs(z.x - p.x) < S.cellW * 0.28) {
            p.hitSet.push(z);
            this.damageZombie(z, p.dmg);
            if (p.appliesPoison && !z.dead) {
              z.poisonTimer = 4000;
              if (!z.poisonTick || z.poisonTick <= 0) z.poisonTick = 500;
              this.spawnBurst(p.x, p.y, '#9eff55', 4);
            }
            this.spawnBurst(p.x, p.y, '#cc77ff', 5);
          }
        }
        continue;
      }
      if (p.isMagic) {
        p.x += p.speed * dt;
        if (p.x < S.gridOffX - S.cellW) { p.gone = true; continue; }
        var col = Math.floor((p.x - S.gridOffX) / S.cellW);
        if (col >= 0 && col < S.COLS && S.grid[p.row][col]) {
          var pl = S.grid[p.row][col];
          this.spawnBurst(this.cx(col), this.cy(p.row), p.col || '#cc55ff', 6);
          if (p.type === 'flash_grenade') {
            pl.stunTimer = Math.max(pl.stunTimer || 0, 3000);
            this.spawnShockwave(this.cx(col), this.cy(p.row), S.cellW * 0.75, '#fff6aa', 0.30);
            Audio.taser();
          } else if (p.type === 'wreck_ball') {
            this.spawnShockwave(this.cx(col), this.cy(p.row), S.cellW * 1.1, '#ff8828', 0.36);
            this.triggerShake(7, 0.22);
            Audio.boom();
          }
          this._damagePlant(pl, p.row, col, p.dmg, p.type === 'flash_grenade' ? '#ffe866' : '#ff44ff');
          p.gone = true;
        }
        continue;
      }

      p.x += p.speed * dt;
      if (p.isHelmetProj) p.rot = (p.rot || 0) + dt * 8;
      if (p.x > S.W + 50) { p.gone = true; continue; }
      for (var k = 0; k < S.zombies.length; k++) {
        var zb = S.zombies[k];
        if (zb.dead || zb.row !== p.row) continue;
        if (p.isHelmetProj && p.hitSet.indexOf(zb) >= 0) continue;
        if (Math.abs(p.x - zb.x) < Math.max(24, S.cellW * 0.28)) {
          this.damageZombie(zb, p.dmg);
          if (p.isHelmetProj) { p.hitSet.push(zb); continue; }
          if (p.type === 'grenade_proj') {
            var gRad = S.cellW * (p.splashCells || 1.4);
            var gY = this.cy(p.row);
            for (var gz = 0; gz < S.zombies.length; gz++) {
              var oz = S.zombies[gz];
              if (!oz.dead && oz !== zb && Math.hypot(oz.x - p.x, this.cy(oz.row) - gY) <= gRad) {
                this.damageZombie(oz, p.splashDmg || 18);
              }
            }
            this.spawnShockwave(p.x, gY, gRad, '#ff2a48', 0.34);
            this.spawnBurst(p.x, gY, '#e6183a', 14);
            this.spawnBurst(p.x, gY, '#ff88a0', 8);
            this.triggerShake(4, 0.14);
            Audio.boom();
          } else if (p.type === 'healer_proj') {
            var hRad = S.cellW * (p.healCells || 1.6);
            var hY = this.cy(p.row);
            var hAmt = p.healSplash || 22;
            this.spawnShockwave(p.x, hY, hRad, '#44ff99', 0.38);
            this.spawnHealPlus(p.x, hY, '#55ff99', 6);
            for (var hr2 = 0; hr2 < S.ROWS; hr2++) {
              for (var hc2 = 0; hc2 < S.COLS; hc2++) {
                var ally = S.grid[hr2][hc2];
                if (!ally || ally.hp >= ally.maxHp) continue;
                if (Math.hypot(this.cx(hc2) - p.x, this.cy(hr2) - hY) <= hRad) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + hAmt);
                  ally.healFlash = 1.0;
                  this.spawnHealPlus(this.cx(hc2), this.cy(hr2), '#44ff88', 4);
                  if (S.modsActive.dmg_teller) this.addFloat(this.cx(hc2), this.cy(hr2) - 22, '+' + hAmt, '#44ff88');
                }
              }
            }
          } else {
            this.spawnBurst(p.x, p.y, p.type === 'strawberry' ? '#ff4466' : '#a8f078', 5);
          }
          p.gone = true; break;
        }
      }
    }
    this._compact(S.projectiles, function(p) { return !p.gone; });
  },

  _tickZombies: function(dt, dtMs) {
    var S = State, self = this;
    var auraRad2 = (S.cellW * 2.2) * (S.cellW * 2.2);
    // Pré-calcul des auras une seule fois par frame (évite O(N^2) quand il y a 25+ zombies)
    var waveList = [];
    var lanternList = [];
    for (var wi = 0; wi < S.zombies.length; wi++) {
      var wz = S.zombies[wi];
      if (wz.dead) continue;
      if (wz.type === 'wave_zombie') waveList.push({ z: wz, x: wz.x, y: this.cy(wz.row) });
      else if (wz.type === 'lantern_zombie') lanternList.push({ x: wz.x, y: this.cy(wz.row) });
    }
    this._activeLanterns = lanternList;

    for (var i = 0; i < S.zombies.length; i++) {
      var z = S.zombies[i];
      if (z.dead) { z.deathProgress += dt * 1.7; continue; }
      z.frame += dt * 8;
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.displayHp > z.hp) z.displayHp = Math.max(z.hp, z.displayHp - z.maxHp * 0.9 * dt);
      else z.displayHp = z.hp;

      // Poison Toxique (Toxic Berry) : draine 10 HP/s pendant 4s
      if ((z.poisonTimer || 0) > 0) {
        z.poisonTimer = Math.max(0, z.poisonTimer - dtMs);
        z.poisonTick = (z.poisonTick || 500) - dtMs;
        if (z.poisonTick <= 0) {
          z.poisonTick = 500;
          this.damageZombie(z, 5, true);
          if (z.dead) continue;
        }
      }

      // Aura circulaire centrée sur le Zombie Drapeau (2.2 cases, distance au carré)
      var zy = this.cy(z.row);
      z.encouraged = false;
      for (var wj = 0; wj < waveList.length; wj++) {
        var wl = waveList[wj];
        if (wl.z === z) continue;
        var wdx = z.x - wl.x, wdy = zy - wl.y;
        if (wdx * wdx + wdy * wdy <= auraRad2) { z.encouraged = true; break; }
      }
      var spd = z.encouraged ? z.originalSpeed * 2 : z.originalSpeed;

      if (z.type === 'rugby_zombie' && !z.hasCharged) {
        var ahead = false;
        for (var rc = 0; rc < S.COLS; rc++) if (this.cx(rc) < z.x && S.grid[z.row][rc]) { ahead = true; break; }
        if (ahead && !z.eating && !z.charging) { z.charging = true; z.originalSpeed = z.baseSpeed * 2.4; spd = z.originalSpeed; }
      }

      if (z.type === 'sorcier_zombie') {
        var pct = z.hp / z.maxHp;
        if (pct < 0.7 && !z.summonDone) {
          z.summonDone = true;
          [[S.cellW, 0, 'basic'], [-S.cellW * 0.5, 0, 'basic'], [0, -1, 'basic'], [0, 1, 'cone_zombie']].forEach(function(o) {
            var nr = Math.max(0, Math.min(S.ROWS - 1, z.row + o[1]));
            var nz = self.spawnZombie(o[2], nr);
            nz.haste = true; nz.originalSpeed *= 1.35; nz.x = Math.min(S.W - 20, z.x + o[0]);
            self.spawnBurst(nz.x, self.cy(nr), '#cc55ff', 8);
          });
          UI.toast('Sorcier : Invocation !');
        }
        if (pct < 0.3 && !z.shieldDone) { z.shieldDone = true; z.sorcierShieldHp = 300; z.sorcierShieldMaxHp = 300; }
        var tc = this._rightmostCol(z.row);
        z.stopX = tc >= 0 ? this.cx(tc) + S.cellW * 2.1 : -S.cellW;
        z.shootTimer -= dtMs;
        if (z.shootTimer <= 0 && tc >= 0) {
          z.shootTimer = 3000; z.shootingPause = 520;
          S.projectiles.push({ x: z.x - 18, y: zy, row: z.row, dmg: 45, speed: -200, isMagic: true, col: '#cc55ff' });
        }
        if (z.shootingPause > 0) z.shootingPause -= dtMs;
      }

      if (z.type === 'healer_zombie') {
        var hpct = z.hp / z.maxHp;
        if (hpct < 0.5 && !z.healerAuraActive) {
          z.healerAuraActive = true;
          UI.toast('Healer : Aura de régénération activée !');
        }
        if (z.healerAuraActive) {
          z.healerAuraTimer -= dtMs;
          if (z.healerAuraTimer <= 0) {
            z.healerAuraTimer = 2000;
            S.zombies.forEach(function(hz) {
              if (!hz.dead && Math.hypot(hz.x - z.x, self.cy(hz.row) - zy) < S.cellW * 2.5) {
                if (hz.hp < hz.maxHp) {
                  hz.hp = Math.min(hz.maxHp, hz.hp + 10);
                  z.healerTotalHealed += 10;
                  self.spawnHealPlus(hz.x, self.cy(hz.row), '#44ff88', 2);
                }
              }
            });
          }
        }
        if (hpct < 0.45 && !z.healerShieldDone) {
          z.healerShieldDone = true;
          var sv = Math.max(50, Math.round(z.healerTotalHealed));
          z.healerShieldHp = sv; z.healerShieldMaxHp = sv;
          UI.toast('Healer : Bouclier BLC (' + sv + ') !');
        }
        var hc = this._rightmostCol(z.row);
        z.stopX = hc >= 0 ? this.cx(hc) + S.cellW * 2.2 : -S.cellW;
        z.shootTimer -= dtMs;
        if (z.shootTimer <= 0 && hc >= 0) {
          z.shootTimer = 3000 + Math.random() * 600; z.shootingPause = 600;
          S.projectiles.push({ x: z.x - 20, y: zy, row: z.row, dmg: 20, speed: -185, isMagic: true, col: '#44ff88' });
        }
        if (z.shootingPause > 0) z.shootingPause -= dtMs;
        z.healerHealTimer -= dtMs;
        if (z.healerHealTimer <= 0) {
          z.healerHealTimer = 5000 + Math.random() * 500;
          var w = null, wr = 1;
          S.zombies.forEach(function(hz) { if (!hz.dead && hz !== z && hz.hp / hz.maxHp < wr) { wr = hz.hp / hz.maxHp; w = hz; } });
          if (w) {
            z.healerTotalHealed += 40;
            S.projectiles.push({ x: z.x, y: zy, targetX: w.x, targetY: this.cy(w.row), isHealZ: true, life: 2.2, healAmt: 40, healTarget: w });
          }
        }
      }

      // Gargantuar Smash : animation de 2 secondes (levée + impact au sol à 72% + onde de choc)
      if (z.type === 'gargantuar') {
        if (z.hp / z.maxHp < 0.5 && z.gargPhase === 1) {
          z.gargPhase = 2; z.originalSpeed = z.baseSpeed * 2; spd = z.originalSpeed;
          this.spawnShockwave(z.x, zy, S.cellW * 1.8, '#ff2200', 0.45);
          this.triggerShake(10, 0.35);
          UI.toast('GARGANTUAR PHASE 2 !'); this.spawnBurst(z.x, zy, '#ff3300', 20);
        }
        var gc = this._rightmostCol(z.row);
        if ((z.gargSmashAnim || 0) > 0) {
          var prevP = z.gargSmashAnim;
          z.gargSmashAnim += dtMs / 2000; // 2 secondes complètes
          if (prevP < 0.72 && z.gargSmashAnim >= 0.72) {
            // Impact exact du poteau au sol !
            var rad = S.cellW * 2.0;
            var hitX = z.x - S.cellW * 0.45;
            this.spawnShockwave(hitX, zy, rad, '#ff5500', 0.55);
            this.spawnShockwave(hitX, zy, rad * 0.7, '#ffcc33', 0.40);
            this.triggerShake(13, 0.38);
            for (var r2 = 0; r2 < S.ROWS; r2++) for (var c2 = 0; c2 < S.COLS; c2++) {
              if (S.grid[r2][c2] && Math.hypot(this.cx(c2) - hitX, this.cy(r2) - zy) < rad) {
                this.spawnBurst(this.cx(c2), this.cy(r2), '#ff4400', 10);
                this._damagePlant(S.grid[r2][c2], r2, c2, 480, '#ff4400');
              }
            }
            Audio.boom(); UI.toast('SMASH ! 480 dégâts !');
          }
          if (z.gargSmashAnim >= 1) {
            z.gargSmashAnim = 0;
            z.gargSmashTimer = 1800;
          }
        } else {
          z.gargSmashTimer -= dtMs;
          if (z.gargSmashTimer <= 0 && gc >= 0 && (z.x - this.cx(gc)) < S.cellW * 2.1) {
            z.gargSmashAnim = 0.001; // démarre l'animation de 2s
          }
        }
      }

      if ((z.shootAnim || 0) > 0) z.shootAnim = Math.max(0, z.shootAnim - dt);
      if ((z.summonAnim || 0) > 0) z.summonAnim = Math.max(0, z.summonAnim - dt);
      z.rangedHold = false;

      // Police Zombie : portée 5 cases, 1 balle / 1.5s, 6 balles puis 2s rechargement visible
      if (z.type === 'police_zombie') {
        var pCol = this._rightmostColInRange(z.row, z.x, S.cellW * 5.1);
        if ((z.reloadTimer || 0) > 0) {
          z.rangedHold = true;
          z.reloadTimer = Math.max(0, z.reloadTimer - dtMs);
          if (z.reloadTimer <= 0) z.ammo = 6;
        } else if (pCol >= 0) {
          z.rangedHold = true;
          z.shootTimer -= dtMs;
          if (z.shootTimer <= 0) {
            z.shootTimer = 1500;
            z.shootAnim = 0.25;
            S.projectiles.push({ x: z.x - 24, y: zy - 12, row: z.row, dmg: 24, speed: -350, isMagic: true, type: 'police_bullet', col: '#ff9944' });
            Audio.gunshot();
            z.ammo = (z.ammo !== undefined ? z.ammo : 6) - 1;
            if (z.ammo <= 0) { z.reloadTimer = 2000; Audio.reload(); }
          }
        }
      }

      // Taser Zombie : portée 5 cases, électrise 10s (non cumulable, 5 HP/s, bloque attaque), recharge 6s
      if (z.type === 'taser_zombie') {
        if ((z.taserTimer || 0) > 0) z.taserTimer = Math.max(0, z.taserTimer - dtMs);
        var tCol = this._rightmostUnElectrifiedCol(z.row, z.x, S.cellW * 5.1);
        if (tCol >= 0 && (z.taserTimer || 0) <= 0) {
          var tPl = S.grid[z.row][tCol];
          if (tPl && (tPl.electrifiedTimer || 0) <= 0) {
            tPl.electrifiedTimer = 10000;
            tPl.electrifiedTick = 1000;
            z.taserTimer = 6000;
            z.shootAnim = 0.35;
            S.electricArcs.push({ x1: z.x - 24, y1: zy - 12, x2: this.cx(tCol), y2: this.cy(z.row) - 12, life: 0.32, maxLife: 0.32 });
            this.spawnBurst(this.cx(tCol), this.cy(z.row) - 10, '#6cf4ff', 10);
            Audio.taser();
          }
        }
      }

      // Riot Zombie : à 5 cases, lance une grenade flash (15 dmg + 3s étourdissement), recharge 7s
      if (z.type === 'riot_zombie') {
        if ((z.flashTimer || 0) > 0) z.flashTimer = Math.max(0, z.flashTimer - dtMs);
        var fCol = this._rightmostColInRange(z.row, z.x, S.cellW * 5.1);
        if (fCol >= 0 && (z.flashTimer || 0) <= 0) {
          z.flashTimer = 7000;
          z.shootAnim = 0.35;
          S.projectiles.push({ x: z.x - 24, y: zy - 12, row: z.row, dmg: 15, speed: -310, isMagic: true, type: 'flash_grenade', col: '#fff088' });
          Audio.gunshot();
        }
      }

      // Boss The Kingpin (Campagne Prison) : invoque des détenus (13s) + Boulet de Démolition à courte portée (9s)
      if (z.type === 'kingpin') {
        z.summonTimer = (z.summonTimer !== undefined ? z.summonTimer : 13000) - dtMs;
        if (z.summonTimer <= 0) {
          z.summonTimer = 13000;
          z.summonAnim = 0.95;
          var prisPool = ['prisoner_zombie', 'brawler_prisoner', 'runner', 'chained_zombie'];
          var countPris = (z.hp / z.maxHp < 0.40) ? 2 : 1;
          for (var kpI = 0; kpI < countPris; kpI++) {
            var pickPris = prisPool[Math.floor(Math.random() * prisPool.length)];
            var kRow = Math.max(0, Math.min(S.ROWS - 1, z.row + (kpI === 0 ? -1 : 1) * (Math.random() < 0.5 ? 1 : 0)));
            var spawnedPris = this.spawnZombie(pickPris, kRow);
            spawnedPris.x = Math.min(S.W - 10, z.x + 24 + kpI * 22);
            this.spawnBurst(spawnedPris.x, this.cy(kRow), '#ff9838', 10);
          }
          this.spawnShockwave(z.x, zy, S.cellW * 1.5, '#ff7824', 0.45);
          Audio.wave();
          UI.toast(countPris > 1 ? 'The Kingpin déclenche une émeute (×2) !' : 'The Kingpin appelle des détenus !');
        }
        z.wreckTimer = (z.wreckTimer !== undefined ? z.wreckTimer : 9000) - dtMs;
        var wCol = this._rightmostColInRange(z.row, z.x, S.cellW * 2.6);
        if (wCol >= 0 && z.wreckTimer <= 0) {
          z.wreckTimer = 9000;
          z.shootAnim = 0.45;
          S.projectiles.push({ x: z.x - 28, y: zy - 14, row: z.row, dmg: 160, speed: -290, isMagic: true, type: 'wreck_ball', col: '#8a98a8' });
          Audio.boom();
          UI.toast('The Kingpin lance son boulet !');
        }
      }

      // Boss Guardian : invoque 1 policier toutes les 12s (et 2 d'un coup sous 40% HP !)
      if (z.type === 'guardian') {
        z.summonTimer = (z.summonTimer !== undefined ? z.summonTimer : 12000) - dtMs;
        if (z.summonTimer <= 0) {
          z.summonTimer = 12000;
          z.summonAnim = 0.95;
          var polPool = ['police_zombie', 'swat_zombie', 'taser_zombie'];
          var countPol = (z.hp / z.maxHp < 0.40) ? 2 : 1;
          for (var spI = 0; spI < countPol; spI++) {
            var pickPol = polPool[Math.floor(Math.random() * polPool.length)];
            var sRow = Math.max(0, Math.min(S.ROWS - 1, z.row + (spI === 0 ? -1 : 1) * (Math.random() < 0.5 ? 1 : 0)));
            var spawnedPol = this.spawnZombie(pickPol, sRow);
            spawnedPol.x = Math.min(S.W - 10, z.x + 24 + spI * 22);
            this.spawnBurst(spawnedPol.x, this.cy(sRow), '#70c4ff', 10);
          }
          this.spawnShockwave(z.x, zy, S.cellW * 1.5, '#4ca6ff', 0.45);
          Audio.wave();
          UI.toast(countPol > 1 ? 'Guardian appelle une escouade (×2) !' : 'Guardian appelle des renforts !');
        }
      }

      if (z.type === 'fat_zombie') {
        var cn = Math.floor((z.x - S.gridOffX) / S.cellW);
        if (z.lastCol === undefined) z.lastCol = cn;
        if (cn !== z.lastCol && cn >= 0 && cn < S.COLS) {
          z.lastCol = cn;
          if (z.row <= 0) z.row = 1;
          else if (z.row >= S.ROWS - 1) z.row = S.ROWS - 2;
          else z.row += (Math.random() < 0.5 ? -1 : 1);
        }
      }

      var colAt = Math.floor((z.x - S.gridOffX) / S.cellW);
      var plAt = (colAt >= 0 && colAt < S.COLS) ? S.grid[z.row][colAt] : null;
      z.eating = false;

      if (plAt && z.type !== 'sorcier_zombie' && z.type !== 'healer_zombie') {
        if (z.type === 'phantom_zombie' && !z.phantomPhased) {
          if (!z.phantomIgnorePlant) z.phantomIgnorePlant = plAt;
          if (plAt === z.phantomIgnorePlant) {
            // Traverse la première plante sans s'arrêter !
            plAt = null;
          } else {
            z.phantomPhased = true;
          }
        } else if (z.type === 'phantom_zombie' && z.phantomIgnorePlant && plAt !== z.phantomIgnorePlant) {
          z.phantomPhased = true;
        }
      }
      if (plAt && z.type !== 'sorcier_zombie' && z.type !== 'healer_zombie') {
        if (z.type === 'rugby_zombie' && z.charging) {
          var isTank = !!Plants.DATA[plAt.type].isTank;
          this._damagePlant(plAt, z.row, colAt, isTank ? 100 : (plAt.maxHp + 10), '#ff4444');
          z.charging = false; z.hasCharged = true; z.originalSpeed = z.baseSpeed;
          this.triggerShake(7, 0.24);
          this.spawnBurst(this.cx(colAt), this.cy(z.row), '#ff3300', 12); Audio.boom();
        } else {
          z.eating = true; z.eatTimer += dtMs;
          if (z.eatTimer >= (z.eatInterval || 600)) { z.eatTimer = 0; this._bite(z, plAt, z.row, colAt); }
        }
      }

      if (z.pushTimer > 0) {
        var pdt = Math.min(z.pushTimer, dtMs);
        z.x += (z.pushTarget - z.x) * Math.cos((1 - z.pushTimer / z.pushTotal) * Math.PI * 0.5) * 8 * dt;
        z.pushTimer -= pdt; if (z.pushTimer <= 0) z.x = z.pushTarget;
      } else if (!z.eating && !z.rangedHold && !(z.type === 'gargantuar' && (z.gargSmashAnim || 0) > 0)) {
        var ranged = (z.type === 'sorcier_zombie' || z.type === 'healer_zombie');
        if (!ranged || ((z.shootingPause || 0) <= 0 && (z.stopX === undefined || z.x > z.stopX))) z.x -= spd * dt;
      }

      if (z.x < S.gridOffX - 24) { if (S.customMode) { z.dead = true; z.deathProgress = 1; continue; } this.lose(); return; }
    }
    this._compact(S.zombies, function(z) { return !(z.dead && z.deathProgress >= 1); });
  },

  _bite: function(z, pl, r, c) {
    var S = State;
    if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
      var ov = Math.max(0, z.eatDmg - pl.helmetHpT);
      pl.helmetHpT = Math.max(0, pl.helmetHpT - z.eatDmg);
      if (ov > 0) pl.hp -= ov;
      if (pl.helmetHpT <= 0 && !pl.helmetLaunched) {
        pl.helmetLaunched = true;
        S.projectiles.push({ x: this.cx(c) + 18, y: this.cy(r), row: r, dmg: 100, speed: 250, isHelmetProj: true, hitSet: [] });
        UI.toast('Casque projeté sur la rangée !');
      }
    } else {
      if (z.type === 'spore_zombie') {
        pl.sporeSlowTimer = 4000;
        this.spawnBurst(this.cx(c), this.cy(r), '#b848ff', 6);
      }
      this._damagePlant(pl, r, c, z.eatDmg, '#ff44ff');
      if ((pl.type === 'chomper' || pl.type === 'iron_chomper' || pl.type === 'carnivore_shooter') && !pl.digesting && (pl.swallowAnim || 0) <= 0) {
        pl.chomperGauge = Math.min(1, (pl.chomperGauge || 0) + 0.2);
        pl.biteAnim = 0.6;
        if (pl.chomperGauge >= 1) {
          this._triggerChomperSwallow(pl, z, r, c);
        }
      }
    }
    Audio.eat();
    this.spawnBurst(this.cx(c), this.cy(r), '#ff8833', 4);
    if (pl.hp <= 0) this._killPlant(r, c);
  },

  _triggerChomperSwallow: function(pl, z, r, c) {
    var S = State, cDef = Plants.DATA[pl.type];
    var isIron = pl.type === 'iron_chomper';
    if (z.type === 'gargantuar' || z.type === 'guardian' || z.type === 'kingpin') {
      // Le Boss ne peut pas être one-shot : énorme morsure critique 250 dmg !
      pl.chomperGauge = 0; pl.biteAnim = 1; pl.recoil = 1;
      this.spawnBiteFx(z.x, this.cy(r) - 14, true, isIron);
      this.damageZombie(z, 250);
      this.triggerShake(7, 0.24);
      Audio.boom();
      UI.toast(cDef.name + ' : Morsure Critique 250 dmg !');
      return;
    }
    var dMs = cDef.digestMs || 15000;
    pl.swallowAnim = 1.0;
    pl.digesting = true;
    pl.digestMax = dMs;
    pl.digestTimer = dMs;
    pl.chomperGauge = 1.0;
    z.dead = true; z.deathProgress = 0.6;
    S.matchStats.kills++;
    S.discoverZombie(z.type);
    this.spawnBiteFx(z.x, this.cy(r) - 10, true, isIron);
    this.spawnBurst(z.x, this.cy(r), isIron ? '#aaccff' : '#d866ff', 16);
    this.triggerShake(5, 0.18);
    Audio.fusion();
    UI.toast(cDef.name + ' avale ' + (Zombies.DATA[z.type] ? Zombies.DATA[z.type].name : 'un zombie') + ' !');
  },

  damageZombie: function(z, dmg, isPoison) {
    var S = State, self = this;
    // Aura Brume de Lanterne : -30% dégâts dans un rayon de 2 cases (lookup rapide)
    var zyL = this.cy(z.row), lRad2 = (S.cellW * 2.0) * (S.cellW * 2.0);
    var protectedByLantern = false;
    var lList = this._activeLanterns || [];
    for (var li = 0; li < lList.length; li++) {
      var ldx = z.x - lList[li].x, ldy = zyL - lList[li].y;
      if (ldx * ldx + ldy * ldy <= lRad2) { protectedByLantern = true; break; }
    }
    if (protectedByLantern) dmg = Math.max(1, Math.round(dmg * 0.70));
    if ((z.journalHp || 0) > 0) {
      z.journalHp = Math.max(0, z.journalHp - dmg);
      if (z.journalHp <= 0 && !z.enraged) {
        z.enraged = true; z.originalSpeed = z.baseSpeed * 5;
        this._spawnDebris(z.x, this.cy(z.row) - 12, '#e4ddc8', 6);
        UI.toast('Journal déchiré ! Rage x5 !');
        var near = S.zombies.filter(function(o) { return !o.dead && o !== z && Math.abs(o.x - z.x) < S.cellW * 3; });
        if (near.length) { var t = near[Math.floor(Math.random() * near.length)]; t.originalSpeed = t.baseSpeed * 5; t.boostedByVieux = true; }
      }
    } else if ((z.helmetHp || 0) > 0) {
      z.helmetHp = Math.max(0, z.helmetHp - dmg);
      if (z.helmetHp <= 0 && !z.helmetDropped) {
        z.helmetDropped = true;
        this._spawnDebris(z.x, this.cy(z.row) - 24, '#cc1822', 5);
        this.spawnItem('helmet', z.x, this.cy(z.row) + 12);
        UI.toast('Casque tombé ! Pose-le sur une Noix !');
      }
    } else if ((z.healerShieldHp || 0) > 0) {
      var oh = Math.max(0, dmg - z.healerShieldHp); z.healerShieldHp = Math.max(0, z.healerShieldHp - dmg); if (oh > 0) z.hp -= oh;
    } else if ((z.sorcierShieldHp || 0) > 0) {
      var os = Math.max(0, dmg - z.sorcierShieldHp); z.sorcierShieldHp = Math.max(0, z.sorcierShieldHp - dmg); if (os > 0) z.hp -= os;
    } else if ((z.bucketHp || 0) > 0) {
      var ob = Math.max(0, dmg - z.bucketHp); z.bucketHp = Math.max(0, z.bucketHp - dmg); if (ob > 0) z.hp -= ob;
      if (z.bucketHp <= 0 && !z.bucketDropped) {
        z.bucketDropped = true;
        this._spawnDebris(z.x, this.cy(z.row) - 24, '#b8c8d8', 5);
        this.spawnItem('bucket', z.x, this.cy(z.row) + 12);
        UI.toast('Seau tombé ! Ramasse-le pour évoluer !');
      }
    } else if ((z.shieldHp || 0) > 0) {
      var osw = Math.max(0, dmg - z.shieldHp); z.shieldHp = Math.max(0, z.shieldHp - dmg); if (osw > 0) z.hp -= osw;
      if (z.shieldHp <= 0) {
        this._spawnDebris(z.x, this.cy(z.row) - 18, z.type === 'brawler_prisoner' ? '#9aa8b6' : '#283644', 7);
        if (z.type === 'brawler_prisoner' && !z.enraged) {
          z.enraged = true;
          z.originalSpeed = z.baseSpeed * 1.85;
          z.eatInterval = 340;
          UI.toast('Brawler Prisonnier en FURIE !');
        }
      }
    } else if ((z.coneHp || 0) > 0) {
      var oc = Math.max(0, dmg - z.coneHp); z.coneHp = Math.max(0, z.coneHp - dmg); if (oc > 0) z.hp -= oc;
      if (z.coneHp <= 0) this._spawnDebris(z.x, this.cy(z.row) - 24, '#ff7e14', 6);
    } else {
      z.hp -= dmg;
    }

    if (S.modsActive.dmg_teller && dmg > 0) this.addFloat(z.x, this.cy(z.row) - 26, '-' + Math.ceil(dmg), isPoison ? '#9eff55' : '#ff3838');
    if (z.type === 'sonnambul' && !z.sonnambulAwake) {
      z.sonnambulAwake = true; z.originalSpeed = z.baseSpeed * 5;
      UI.toast('Sonnambul réveillé !');
    }

    if (!isPoison) { z.hitFlash = 0.09; Audio.hit(); }
    if (z.hp <= 0 && !z.dead) {
      z.dead = true; z.deathProgress = 0; S.matchStats.kills++; S.discoverZombie(z.type); Audio.die();
      this.spawnBurst(z.x, this.cy(z.row), '#8cb070', 8);
      if (z.type === 'guardian') {
        this._awardEventCoins(30, 'Guardian vaincu !');
        this.triggerShake(10, 0.35);
      } else if (z.type === 'kingpin') {
        this._awardEventCoins(30, 'The Kingpin vaincu !');
        this.triggerShake(10, 0.35);
      }
      if (z.type === 'lantern_zombie') {
        var lzY = this.cy(z.row);
        this.spawnShockwave(z.x, lzY, S.cellW * 1.6, '#55ffaa', 0.42);
        this.spawnBurst(z.x, lzY, '#66ffbb', 16);
        // Explose en flammes vertes (35 dmg à la plante la plus proche dans 1.8 case)
        var bestP = null, bestD = S.cellW * 1.8;
        for (var pr2 = 0; pr2 < S.ROWS; pr2++) for (var pc2 = 0; pc2 < S.COLS; pc2++) {
          var cand = S.grid[pr2][pc2];
          if (!cand) continue;
          var d2 = Math.hypot(this.cx(pc2) - z.x, this.cy(pr2) - lzY);
          if (d2 < bestD) { bestD = d2; bestP = { r: pr2, c: pc2, pl: cand }; }
        }
        if (bestP) {
          this._damagePlant(bestP.pl, bestP.r, bestP.c, 35, '#55ffaa');
        }
        UI.toast('Lanterne explosée !');
      }
    }
  },

  spawnZombie: function(type, forceRow) {
    var S = State, def = Zombies.DATA[type] || Zombies.DATA.basic;
    var cfg = this._activeCfg(), diff = S.DIFF[S.difficulty];
    var eDiffMult = S.endlessMode ? (0.72 + (S.wave - 1) * 0.14) : cfg.diffMult;
    var hpMult = cfg.policeHpMult || 1;
    var spMult = cfg.policeSpeedMult || 1;
    var maxHp = Math.round(def.hp * hpMult);
    var maxSh = def.shieldHp ? Math.round(def.shieldHp * hpMult) : 0;
    var base = def.speed * eDiffMult * diff.speedMult * spMult;
    var haste = !def.isFat && !def.isGargantuar && !def.isGuardian && !def.isKingpin && Math.random() < diff.hastChance;
    var z = {
      type: type, row: forceRow !== undefined ? forceRow : Math.floor(Math.random() * S.ROWS),
      x: S.W + 30, hp: maxHp, displayHp: maxHp, maxHp: maxHp,
      shieldHp: maxSh, shieldMaxHp: maxSh,
      eatInterval: def.eatInterval || 600,
      ammo: def.magSize || 6, reloadTimer: 0, shootAnim: 0, taserTimer: 1200, flashTimer: 1600, wreckTimer: def.wreckCooldown || 9000,
      summonTimer: def.summonCooldown || 15000, summonAnim: 0, rangedHold: false,
      coneHp: def.hptType === 'cone' ? def.hpt : 0, coneMaxHp: def.hpt || 0,
      bucketHp: def.hptType === 'bucket' ? def.hpt : 0, bucketMaxHp: def.hpt || 0,
      helmetHp: def.hptType === 'helmet' ? def.hpt : 0, helmetMaxHp: def.hpt || 0,
      journalHp: def.hptType === 'journal' ? def.hpt : 0, journalMaxHp: def.hpt || 0,
      baseSpeed: base, originalSpeed: haste ? base * 1.35 : base,
      eatDmg: Math.round(def.dmg * diff.dmgMult), haste: haste,
      frame: 0, eating: false, eatTimer: 0, dead: false, deathProgress: 0, hitFlash: 0,
      pushTimer: 0, pushTarget: 0, pushTotal: 1,
      charging: false, hasCharged: false, enraged: false, boostedByVieux: false,
      summonDone: false, shieldDone: false, sorcierShieldHp: 0, sorcierShieldMaxHp: 0,
      shootTimer: 2600, shootingPause: 0,
      healerAuraActive: false, healerAuraTimer: 2000, healerHealTimer: 4500,
      healerTotalHealed: 0, healerShieldDone: false, healerShieldHp: 0, healerShieldMaxHp: 0,
      gargPhase: 1, gargSmashTimer: 2000, gargSmashAnim: 0, sonnambulAwake: false, phantomPhased: false, phantomIgnorePlant: null, poisonTimer: 0, poisonTick: 500
    };
    S.zombies.push(z);
    return z;
  },

  spawnItem: function(type, x, y) {
    State.itemDrops.push({ type: type, x: x, y: y, timer: 20000, anim: 0, collected: false });
  },

  _spawnSunNear: function(x, y, amt) {
    var ox = (Math.random() - 0.5) * 38, oy = -18 - Math.random() * 14;
    State.sunDrops.push({ x: x + ox, y: y + oy, targetY: y + oy + 14, amount: amt || 25, fromSky: false, timer: 16000, anim: 0, collected: false });
  },

  _explodeCherry: function(r, c) {
    var S = State, cx = this.cx(c), cy = this.cy(r), rad = S.cellW * 2.5, self = this;
    this.spawnShockwave(cx, cy, rad, '#ff4400', 0.48);
    this.spawnShockwave(cx, cy, rad * 0.65, '#ffe040', 0.35);
    this.triggerShake(11, 0.34);
    S.zombies.forEach(function(z) { if (!z.dead && Math.hypot(z.x - cx, self.cy(z.row) - cy) < rad) self.damageZombie(z, 450); });
    this.spawnBurst(cx, cy, '#ff4400', 24); this.spawnBurst(cx, cy, '#ffd449', 16);
    Audio.boom(); UI.toast('BOOM ! 450 dégâts !');
  },

  _rightmostCol: function(r) {
    for (var c = State.COLS - 1; c >= 0; c--) if (State.grid[r][c]) return c;
    return -1;
  },

  _rightmostColInRange: function(r, zx, maxDist) {
    for (var c = State.COLS - 1; c >= 0; c--) {
      if (State.grid[r][c]) {
        var dx = zx - this.cx(c);
        if (dx > 0 && dx <= maxDist) return c;
      }
    }
    return -1;
  },

  _rightmostUnElectrifiedCol: function(r, zx, maxDist) {
    for (var c = State.COLS - 1; c >= 0; c--) {
      var pl = State.grid[r][c];
      if (pl && (pl.electrifiedTimer || 0) <= 0) {
        var dx = zx - this.cx(c);
        if (dx > 0 && dx <= maxDist) return c;
      }
    }
    return -1;
  },

  _makePlant: function(type) {
    var d = Plants.DATA[type];
    return {
      type: type, hp: d.hp, displayHp: d.hp, maxHp: d.hp,
      helmetHpT: d.helmetHpT || 0, helmetMaxHpT: d.helmetHpT || 0, helmetLaunched: false,
      shieldHp: d.shieldHp || 0, shieldMaxHp: d.shieldHp || 0, shotCount: 0, ammo: d.magSize || 6, reloadTimer: 0, electrifiedTimer: 0, electrifiedTick: 1000, stunTimer: 0,
      frame: 0, recoil: 0, pop: 1, healFlash: 0, sporeSlowTimer: 0,
      shootTimer: d.shootInterval ? Math.min(700, d.shootInterval) : 1500, peaTimer: d.peaInterval ? Math.min(1200, d.peaInterval) : 3200,
      sunTimer: d.sunInterval || 9200, growTimer: d.growMs || 30000, sunShroomPhase: 1,
      fuseTimer: d.fuseMs || 3000, healTimer: d.healInterval || 2200,
      chomperGauge: 0, digesting: false, digestTimer: 0, digestMax: d.digestMs || 15000, swallowAnim: 0, biteAnim: 0, headbuttUsed: false, headbuttAnim: 0
    };
  },

  _onTap: function(e) {
    var S = State;
    if (S.paused) return;
    Audio.resume();
    var rect = this.cv.getBoundingClientRect();
    var src = e.touches ? e.touches[0] : e;
    var x = src.clientX - rect.left, y = src.clientY - rect.top;

    // 1. Soleils magnétiques (zone généreuse 38px)
    for (var i = S.sunDrops.length - 1; i >= 0; i--) {
      var s = S.sunDrops[i];
      if (!s.collected && Math.hypot(x - s.x, y - s.y) < 38) {
        s.collected = true;
        var aC = s.amount || 25; S.sun += aC; S.matchStats.sunEarned += aC;
        S.flyingSuns.push({ sx: s.x, sy: s.y, x: s.x, y: s.y, t: 0, done: false });
        Audio.sun(); return;
      }
    }
    // 2. Objets au sol (zone généreuse 36px)
    for (var j = S.itemDrops.length - 1; j >= 0; j--) {
      var it = S.itemDrops[j];
      if (!it.collected && Math.hypot(x - it.x, y - it.y) < 36) {
        it.collected = true; S.heldItem = it.type; S.selectedPlant = null; S.shovelMode = false;
        this._clearSelectUI(); UI.syncHeldSlot(); Audio.click(); return;
      }
    }

    // 3. Grille
    var c = Math.floor((x - S.gridOffX) / S.cellW), r = Math.floor((y - S.gridOffY) / S.cellH);
    if (r < 0 || r >= S.ROWS || c < 0 || c >= S.COLS) return;
    var cur = S.grid[r][c];

    if (S.heldItem) {
      if (!cur) { UI.toast('Clique sur une plante en surbrillance !'); return; }
      var rec = Plants.findItemRecipe(cur.type, S.heldItem);
      if (!rec) { Audio.error(); UI.toast('Objet incompatible avec cette plante !'); return; }
      S.heldItem = null; UI.syncHeldSlot();
      if (Math.random() <= rec.chance) {
        S.grid[r][c] = this._makePlant(rec.result);
        S.matchStats.fusions++;
        this.spawnBurst(this.cx(c), this.cy(r), '#c888ff', 22);
        Audio.fusion(); UI.toast('Fusion : ' + Plants.DATA[rec.result].name + ' !');
      } else {
        Audio.error(); UI.toast('Le casque a glissé… échec !');
      }
      return;
    }

    if (S.shovelMode) {
      if (cur) {
        var cData = Plants.DATA[cur.type];
        var refund = Math.floor((cData && cData.cost ? cData.cost : 0) * 0.25);
        if (refund > 0) {
          S.sun += refund;
          this.addFloat(this.cx(c), this.cy(r) - 18, '+' + refund + ' Sun', '#ffd449');
        }
        this.spawnBurst(this.cx(c), this.cy(r), '#b88a48', 10); S.grid[r][c] = null; Audio.shovel();
      }
      S.shovelMode = false; PlantArt.shovel(document.getElementById('shovelCanvas'), false);
      document.getElementById('btnShovel').classList.remove('active');
      return;
    }

    if (S.selectedPlant) {
      var def = Plants.DATA[S.selectedPlant];
      if (S.sun < def.cost) { Audio.error(); UI.toast('Pas assez de soleil !'); return; }
      if ((S.cooldowns[S.selectedPlant] || 0) > 0) { Audio.error(); UI.toast('En recharge !'); return; }

      if (cur) {
        var upg = Plants.findPlantRecipe(cur.type, S.selectedPlant);
        if (!upg) { Audio.error(); UI.toast('Case déjà occupée !'); return; }
        S.sun -= def.cost; S.cooldowns[S.selectedPlant] = def.cooldown;
        S.grid[r][c] = this._makePlant(upg.result);
        S.discoverPlant(S.selectedPlant);
        S.lastPlantedType = S.selectedPlant;
        S.matchStats.fusions++;
        this.spawnBurst(this.cx(c), this.cy(r), '#88ff66', 20);
        Audio.fusion(); UI.toast('Upgrade : ' + Plants.DATA[upg.result].name + ' !');
        if (upg.result === 'repeater' && Math.random() < 0.45) {
          this.spawnItem('pea_fragment', this.cx(c), this.cy(r) + 14);
          UI.toast('Fragment Pois tombé ! Pose sur un Tournesol !');
        }
      } else {
        S.sun -= def.cost; S.cooldowns[S.selectedPlant] = def.cooldown;
        S.grid[r][c] = this._makePlant(S.selectedPlant);
        S.discoverPlant(S.selectedPlant);
        S.lastPlantedType = S.selectedPlant;
        S.matchStats.planted++;
        Audio.plant();
      }
      if (!S.multiPlant) { S.selectedPlant = null; this._clearSelectUI(); }
    }
  },

  _onMove: function(e) {
    var S = State, r = this.cv.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var c = Math.floor((mx - S.gridOffX) / S.cellW);
    var row = Math.floor((my - S.gridOffY) / S.cellH);
    S.hoverCell = (row >= 0 && row < S.ROWS && c >= 0 && c < S.COLS) ? { r: row, c: c } : { r: -1, c: -1 };

    // QoL : Collecte des soleils au survol de la souris
    if (S.hoverSunCollect && !S.paused && S.running && !S.gameOver && !S.gameWon) {
      for (var i = S.sunDrops.length - 1; i >= 0; i--) {
        var s = S.sunDrops[i];
        if (!s.collected && Math.hypot(mx - s.x, my - s.y) < 36) {
          s.collected = true;
          var aH = s.amount || 25; S.sun += aH; S.matchStats.sunEarned += aH;
          S.flyingSuns.push({ sx: s.x, sy: s.y, x: s.x, y: s.y, t: 0, done: false });
          Audio.sun();
        }
      }
    }
  },

  selectPlant: function(id) {
    var S = State; Audio.resume(); Audio.click();
    S.shovelMode = false; S.heldItem = null;
    UI.syncHeldSlot();
    document.getElementById('btnShovel').classList.remove('active');
    PlantArt.shovel(document.getElementById('shovelCanvas'), false);
    this._clearSelectUI();
    if (S.selectedPlant === id) { S.selectedPlant = null; return; }
    S.selectedPlant = id;
    var el = document.getElementById('hcard-' + id);
    if (el) el.classList.add('selected');
  },

  clearHeldItem: function() {
    if (!State.heldItem) return;
    State.heldItem = null; UI.syncHeldSlot(); Audio.click();
  },

  toggleShovel: function() {
    var S = State; Audio.click();
    S.shovelMode = !S.shovelMode; S.selectedPlant = null; S.heldItem = null;
    this._clearSelectUI(); UI.syncHeldSlot();
    document.getElementById('btnShovel').classList.toggle('active', S.shovelMode);
    PlantArt.shovel(document.getElementById('shovelCanvas'), S.shovelMode);
  },

  toggleMultiPlant: function() {
    State.multiPlant = !State.multiPlant;
    Audio.click();
    var b = document.getElementById('btnMultiPlant');
    if (b) b.classList.toggle('active', State.multiPlant);
    UI.toast(State.multiPlant ? 'Plantage multiple : ON' : 'Plantage multiple : OFF');
  },

  toggleSpeed: function() {
    var S = State; Audio.click();
    S.speedMult = S.speedMult === 1 ? 2 : (S.speedMult === 2 ? 3 : 1);
    var b = document.getElementById('btnSpeed');
    b.textContent = S.speedMult + 'x';
    b.classList.toggle('fast', S.speedMult > 1);
  },

  quickReselect: function() {
    var S = State;
    if (!S.lastPlantedType || S.deck.indexOf(S.lastPlantedType) < 0) return;
    if (S.selectedPlant !== S.lastPlantedType) this.selectPlant(S.lastPlantedType);
  },

  toggleMute: function() {
    var S = State;
    S.muted = !S.muted;
    Audio.muted = S.muted;
    S.save();
    var b = document.getElementById('btnMute');
    if (b) { b.textContent = S.muted ? 'MUTE' : 'SFX'; b.classList.toggle('muted', S.muted); }
    if (!S.muted) Audio.click();
    UI.toast(S.muted ? 'Son coupé (MUTE)' : 'Son activé (SFX)');
  },

  callNextWave: function() {
    var S = State;
    if (!S.running || S.paused || S.gameOver || S.gameWon) return;
    if (S.waveState === 'frozen' || S.waveState === 'cooldown') {
      S.waveTimer = 0;
      Audio.click();
    }
  },

  _renderMatchRecap: function() {
    var box = document.getElementById('resStats');
    if (!box) return;
    var ms = State.matchStats || { kills: 0, planted: 0, fusions: 0, timeSec: 0 };
    var mins = Math.floor(ms.timeSec / 60);
    var secs = Math.floor(ms.timeSec % 60);
    var timeTxt = mins + ':' + (secs < 10 ? '0' : '') + secs;
    box.innerHTML =
      '<div><small>ZOMBIES</small><strong>' + ms.kills + '</strong></div>' +
      '<div><small>PLANTS</small><strong>' + ms.planted + '</strong></div>' +
      '<div><small>FUSIONS</small><strong>' + ms.fusions + '</strong></div>' +
      '<div><small>TIME</small><strong>' + timeTxt + '</strong></div>';
  },

  _clearSelectUI: function() {
    document.querySelectorAll('.hud-card').forEach(function(c) { c.classList.remove('selected'); });
  },

  spawnHealPlus: function(x, y, col, n) {
    if (State.perfMode) return;
    var cap = Math.min(n || 5, Math.max(0, 120 - State.particles.length));
    for (var i = 0; i < cap; i++) {
      State.particles.push({
        x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 16, vy: -38 - Math.random() * 28,
        col: col || '#44ff88', life: 0.75 + Math.random() * 0.3, r: 5 + Math.random() * 2, shape: 'plus'
      });
    }
  },

  spawnBurst: function(x, y, col, n) {
    if (State.perfMode) return;
    var cap = Math.min(n || 6, Math.max(0, 120 - State.particles.length));
    for (var i = 0; i < cap; i++) {
      var a = Math.random() * 6.28, s = 50 + Math.random() * 130;
      State.particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, col: col, life: 0.35 + Math.random() * 0.3, r: 3 + Math.random() * 4 });
    }
  },

  _spawnDebris: function(x, y, col, n) {
    if (State.perfMode) return;
    var cap = Math.min(n || 5, Math.max(0, 40 - State.debris.length));
    for (var i = 0; i < cap; i++) {
      State.debris.push({
        x: x, y: y, vx: (Math.random() - 0.5) * 150, vy: -95 - Math.random() * 95,
        rot: Math.random() * 6.28, vrot: (Math.random() - 0.5) * 12,
        sz: 7 + Math.random() * 5, col: col, life: 1.0
      });
    }
  },

  addFloat: function(x, y, txt, col) {
    if (State.floatTexts.length >= 30) State.floatTexts.shift();
    State.floatTexts.push({ x: x + (Math.random() - 0.5) * 14, y: y, text: txt, col: col, life: 1.0, vy: -44 });
  },

  _tickFx: function(dt) {
    var S = State;
    S.particles.forEach(function(p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    this._compact(S.particles, function(p) { return p.life > 0; });
    S.debris.forEach(function(d) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 320 * dt; d.rot += d.vrot * dt; d.life -= dt * 1.1; });
    this._compact(S.debris, function(d) { return d.life > 0; });
    S.biteFx.forEach(function(b) { b.life -= dt; });
    this._compact(S.biteFx, function(b) { return b.life > 0; });
    S.plantDeaths.forEach(function(pd) { pd.life -= dt; });
    this._compact(S.plantDeaths, function(pd) { return pd.life > 0; });
    S.electricArcs.forEach(function(a) { a.life -= dt; });
    this._compact(S.electricArcs, function(a) { return a.life > 0; });
    S.shockwaves.forEach(function(sw) { sw.life -= dt; });
    this._compact(S.shockwaves, function(sw) { return sw.life > 0; });
    S.floatTexts.forEach(function(t) { t.y += t.vy * dt; t.vy *= 0.9; t.life -= dt; });
    this._compact(S.floatTexts, function(t) { return t.life > 0; });
  },

  win: function() {
    var S = State; if (S.customMode) { UI.toast('Custom Level : utilise Pause -> Quit to Menu pour quitter.'); return; }
    if (S.gameWon || S.gameOver) return;
    S.gameWon = true; this.stop(); UI.showWavePreview(false); Audio.victory();
    var cfg = this._activeCfg();
    var subTxt = 'Ton jardin a tenu bon !';

    if (S.eventMode === 'prison') {
      this._awardEventCoins(15);
      if (S.eventLevelId >= S.prisonUnlockedLevel) S.prisonUnlockedLevel = Math.min(5, S.eventLevelId + 1);
      if (S.eventLevelId === 5) {
        S.prisonCompleted = true;
        subTxt = '+15 Prison Coins ! Campagne Police débloquée !';
      } else if (S.eventLevelId === 2) {
        subTxt = '+15 Prison Coins ! Guard Nut disponible dès le Niveau 3 !';
      } else {
        subTxt = '+15 Prison Coins gagnés !';
      }
      S.save();
    } else if (S.eventMode === 'police') {
      this._awardEventCoins(15);
      if (S.eventLevelId >= S.policeUnlockedLevel) S.policeUnlockedLevel = Math.min(5, S.eventLevelId + 1);
      subTxt = '+15 Police Coins gagnés !';
      S.save();
    } else {
      if (S.levelId >= S.unlockedLevels) S.unlockedLevels = Math.min(Levels.getMaxLevel(), S.levelId + 1);
      if (cfg.unlocks && S.unlockedPlants.indexOf(cfg.unlocks) < 0) S.unlockedPlants.push(cfg.unlocks);
      S.syncUnlocks(); S.save();
      if (cfg.unlocks) subTxt = 'Nouvelle plante débloquée : ' + Plants.DATA[cfg.unlocks].name + ' !';
    }

    var ov = document.getElementById('battleOverlay');
    document.getElementById('resKicker').textContent = cfg.name.toUpperCase();
    var t = document.getElementById('resTitle'); t.textContent = (cfg.hasBoss || cfg.hasGuardian || cfg.hasKingpin) ? 'BOSS VAINCU !' : 'VICTOIRE !'; t.style.color = '#78f048';
    document.getElementById('resSub').textContent = subTxt;

    if (S.eventMode) {
      var hasNextEv = S.eventLevelId < 5;
      document.getElementById('resBtnPrimary').textContent = hasNextEv ? ('Niveau ' + (S.eventLevelId + 1) + ' →') : 'Carte Event';
      document.getElementById('resBtnPrimary').onclick = function() {
        ov.style.display = 'none'; ModsAdmin.hideModMenu();
        if (hasNextEv) { S.eventLevelId++; UI.openPick(); }
        else WorldMap.open(S.eventMode);
      };
      document.getElementById('resBtnSecondary').textContent = 'Carte Event';
      document.getElementById('resBtnSecondary').onclick = function() { ov.style.display = 'none'; ModsAdmin.hideModMenu(); WorldMap.open(S.eventMode); };
    } else {
      var hasNext = !S.endlessMode && S.levelId < Levels.getMaxLevel();
      document.getElementById('resBtnPrimary').textContent = hasNext ? ('Next Level (' + (S.levelId + 1) + ') →') : 'World Map';
      document.getElementById('resBtnPrimary').onclick = function() {
        ov.style.display = 'none'; ModsAdmin.hideModMenu();
        if (hasNext) { S.levelId = S.levelId + 1; S.syncUnlocks(); UI.openPick(); }
        else WorldMap.open(cfg.act);
      };
      document.getElementById('resBtnSecondary').textContent = 'World Map';
      document.getElementById('resBtnSecondary').onclick = function() { ov.style.display = 'none'; ModsAdmin.hideModMenu(); WorldMap.open(cfg.act); };
    }
    this._renderMatchRecap();
    ov.style.display = 'flex';
  },

  lose: function() {
    var S = State; if (S.customMode || S.gameOver || S.gameWon) return;
    S.gameOver = true; this.stop(); UI.showWavePreview(false); Audio.gameOver();
    var cfg = this._activeCfg();
    var ov = document.getElementById('battleOverlay');
    document.getElementById('resKicker').textContent = S.endlessMode ? 'ENDLESS' : cfg.name.toUpperCase();
    var t = document.getElementById('resTitle'); t.textContent = S.endlessMode ? ('WAVE ' + S.wave) : 'DÉFAITE'; t.style.color = S.endlessMode ? '#ffd449' : '#ff4c4c';
    document.getElementById('resSub').textContent = S.endlessMode
      ? ('Best Endless : Wave ' + Math.max(S.endlessBestWave, S.wave - 1))
      : 'Les zombies ont franchi le porche…';
    document.getElementById('resBtnPrimary').textContent = 'Réessayer';
    document.getElementById('resBtnPrimary').onclick = function() { ov.style.display = 'none'; ModsAdmin.hideModMenu(); UI.openPick(); };
    document.getElementById('resBtnSecondary').textContent = 'Carte';
    document.getElementById('resBtnSecondary').onclick = function() { ov.style.display = 'none'; ModsAdmin.hideModMenu(); WorldMap.open(S.eventMode || cfg.act); };
    this._renderMatchRecap();
    ov.style.display = 'flex';
  }
};

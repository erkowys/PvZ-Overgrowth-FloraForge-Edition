'use strict';
window.PVZ = window.PVZ || {};

PVZ.Engine = {
  canvas: null,
  rafId: null,
  lastTime: 0,
  _listenersBound: false,

  start: function() {
    var S = PVZ.State;
    PVZ.UI.hideAllScreens();
    document.getElementById('game').style.display = 'block';
    this.canvas = document.getElementById('gameCanvas');
    PVZ.Renderer.setContext(this.canvas.getContext('2d'));
    this.applyLayout();

    if (!this._listenersBound) {
      this._listenersBound = true;
      var self = this;
      this.canvas.addEventListener('click', function(e) { self.handleTap(e); });
      this.canvas.addEventListener('touchstart', function(e) { e.preventDefault(); self.handleTap(e); }, { passive: false });
      this.canvas.addEventListener('mousemove', function(e) { self.handleMove(e); });
    }

    this._initLevel();
    PVZ.UI.buildHudCards();
    if (S.modMenuEnabled) PVZ.Admin.showModMenu();
    else PVZ.Admin.hideModMenu();

    this.lastTime = performance.now();
    this.stop();
    var self2 = this;
    function loop(ts) {
      self2.rafId = requestAnimationFrame(loop);
      var dt = Math.min((ts - self2.lastTime) / 1000, 0.05);
      self2.lastTime = ts;
      self2.update(dt);
      PVZ.Renderer.draw();
    }
    S.running = true;
    this.rafId = requestAnimationFrame(loop);
  },

  stop: function() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    PVZ.State.running = false;
  },

  exitToMenu: function() {
    this.stop();
    PVZ.Admin.hideModMenu();
    document.getElementById('game').style.display = 'none';
    PVZ.UI.showMenu();
  },

  applyLayout: function() {
    var S = PVZ.State;
    S.W = window.innerWidth;
    S.H = window.innerHeight;
    if (this.canvas) {
      this.canvas.width = S.W;
      this.canvas.height = S.H;
    }
    if (S.landscapeMode) {
      document.body.classList.add('landscape');
      S.HUD_H = S.SIDE_W;
      S.HUD_BOTTOM = 58;
      S.cellW = (S.W - S.SIDE_W - 58) / S.COLS;
      S.cellH = S.H / S.ROWS;
      S.gridOffX = S.SIDE_W;
      S.gridOffY = 0;
    } else {
      document.body.classList.remove('landscape');
      S.HUD_H = S.pcMode ? 68 : 58;
      S.HUD_BOTTOM = S.pcMode ? 54 : 46;
      S.cellW = S.W / S.COLS;
      S.cellH = (S.H - S.HUD_H - S.HUD_BOTTOM) / S.ROWS;
      S.gridOffX = 0;
      S.gridOffY = S.HUD_H;
    }
  },

  cellCX: function(c) { return PVZ.State.gridOffX + c * PVZ.State.cellW + PVZ.State.cellW / 2; },
  cellCY: function(r) { return PVZ.State.gridOffY + r * PVZ.State.cellH + PVZ.State.cellH / 2; },

  _initLevel: function() {
    var S = PVZ.State;
    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    var diff = S.DIFF[S.difficulty];

    S.grid = [];
    for (var r = 0; r < S.ROWS; r++) {
      S.grid.push(new Array(S.COLS).fill(null));
    }
    S.zombies = [];
    S.projectiles = [];
    S.particles = [];
    S.sunDrops = [];
    S.itemDrops = [];
    S.floatTexts = [];

    S.sun = Math.round((cfg.sun || 150) * diff.sunMult);
    S.selectedPlant = null;
    S.shovelMode = false;
    S.heldItem = null;
    S.plantCooldowns = {};
    S.levelDeck.forEach(function(pid) { S.plantCooldowns[pid] = 0; });

    S.wave = 1;
    S.totalWaves = cfg.waves;
    S.waveState = 'frozen';
    S.waveTimer = 6000;
    S.gaugeProgress = 0;
    S.zombiesSpawned = 0;
    S.zombiesThisWave = this._countWave(1);
    S.spawnQueue = [];
    S.spawnTimer = 0;
    S.sunTimer = 8000;
    S.bossSpawned = false;
    S.gameOver = false;
    S.gameWon = false;

    document.getElementById('overlay').style.display = 'none';
    document.getElementById('sunVal').textContent = S.sun;
    this._updateHeldBadge();
    PVZ.UI.updateWaveUI();
  },

  _countWave: function(w) {
    var plan = PVZ.Levels.WAVE_PLANS[PVZ.State.currentLevel];
    if (plan && plan[w - 1]) {
      return plan[w - 1].reduce(function(sum, e) { return sum + e.n; }, 0);
    }
    return 4 + w * 2;
  },

  _buildWaveQueue: function(w) {
    var plan = PVZ.Levels.WAVE_PLANS[PVZ.State.currentLevel];
    var q = [];
    if (plan && plan[w - 1]) {
      plan[w - 1].forEach(function(e) {
        for (var i = 0; i < e.n; i++) q.push(e.type);
      });
    } else {
      for (var k = 0; k < 4 + w * 2; k++) q.push('basic');
    }
    for (var i = q.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = q[i]; q[i] = q[j]; q[j] = tmp;
    }
    return q;
  },

  update: function(dt) {
    var S = PVZ.State;
    if (S.gameOver || S.gameWon) return;

    var dtMs = S.timeFrozen ? 0 : dt * 1000;
    if (S.noCooldownMode) {
      Object.keys(S.plantCooldowns).forEach(function(k) { S.plantCooldowns[k] = 0; });
    }

    this._updateWaves(dtMs);
    if (S.gameWon || S.gameOver) return;

    this._updateDrops(dtMs);
    this._updatePlants(dtMs);
    this._updateProjectiles(dt, dtMs);
    this._updateZombies(dt, dtMs);
    this._updateEffects(dt);

    // Cooldowns & HUD
    for (var k in S.plantCooldowns) {
      if (S.plantCooldowns[k] > 0) S.plantCooldowns[k] = Math.max(0, S.plantCooldowns[k] - dtMs);
    }
    PVZ.Audio.tickAmbient(dtMs, S.zombies.some(function(z) { return !z.dead; }));
    document.getElementById('sunVal').textContent = S.sun;
    PVZ.UI.updateCardCooldowns();
    PVZ.UI.updateWaveUI();
  },

  _updateWaves: function(dtMs) {
    var S = PVZ.State;
    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    var alive = S.zombies.filter(function(z) { return !z.dead; }).length;

    if (S.waveState === 'frozen') {
      S.waveTimer -= dtMs;
      if (S.waveTimer <= 0) {
        S.waveState = 'advancing';
        S.zombiesSpawned = 0;
        S.spawnQueue = this._buildWaveQueue(1);
        S.zombiesThisWave = S.spawnQueue.length;
        S.spawnTimer = 0;
        PVZ.Audio.wave();
        PVZ.UI.notify('Vague 1' + (S.totalWaves === 1 ? ' — FINALE !' : ' !'), '#ffaa00');
      }
    } else if (S.waveState === 'advancing') {
      var killed = Math.max(0, S.zombiesSpawned - alive);
      var waveFrac = S.zombiesThisWave > 0 ? Math.min(1, killed / S.zombiesThisWave) : 1;
      S.gaugeProgress = Math.min(1, ((S.wave - 1) + waveFrac) / S.totalWaves);

      if (S.spawnQueue.length > 0 && alive < (S.wave >= S.totalWaves ? 14 : 9)) {
        S.spawnTimer -= dtMs;
        if (S.spawnTimer <= 0) {
          S.spawnTimer = (cfg.spawnMs * (0.75 + Math.random() * 0.45)) / Math.max(0.5, cfg.diffMult);
          var zType = S.spawnQueue.shift();
          this.spawnZombie(zType);
          S.zombiesSpawned++;
        }
      }

      if (S.spawnQueue.length === 0 && alive === 0) {
        if (cfg.hasBoss && S.wave >= S.totalWaves && !S.bossSpawned) {
          S.bossSpawned = true;
          S.waveState = 'boss';
          S.gaugeProgress = 1;
          PVZ.Audio.warning();
          PVZ.UI.notify('LE GARGANTUAR APPROCHE !', '#ff3300');
          var self = this;
          setTimeout(function() {
            if (S.running && !S.gameOver && !S.gameWon) {
              self.spawnZombie('gargantuar', Math.floor(S.ROWS / 2));
              PVZ.Audio.boom();
              PVZ.UI.notify('BOSS : GARGANTUAR !', '#ff0000');
            }
          }, 2000);
        } else if (S.wave >= S.totalWaves) {
          S.gaugeProgress = 1;
          this.triggerWin();
        } else {
          S.waveState = 'cooldown';
          S.waveTimer = 4500;
          PVZ.UI.notify('Vague ' + S.wave + ' terminée !', '#88ff88');
        }
      }
    } else if (S.waveState === 'cooldown') {
      S.waveTimer -= dtMs;
      if (S.waveTimer <= 0) {
        S.wave++;
        S.spawnQueue = this._buildWaveQueue(S.wave);
        S.zombiesThisWave = S.spawnQueue.length;
        S.zombiesSpawned = 0;
        S.spawnTimer = 0;
        S.waveState = 'advancing';
        PVZ.Audio.wave();
        PVZ.UI.notify('Vague ' + S.wave + (S.wave >= S.totalWaves ? ' — FINALE !' : ' !'), '#ffaa00');
      }
    } else if (S.waveState === 'boss') {
      if (alive === 0) this.triggerWin();
    }
  },

  _updateDrops: function(dtMs) {
    var S = PVZ.State;
    var cfg = PVZ.Levels.getConfig(S.currentLevel);

    // Soleils du ciel (moins fréquents la nuit)
    S.sunTimer -= dtMs;
    if (S.sunTimer <= 0) {
      S.sunTimer = (cfg.isNight ? 18000 : 11000) * (0.85 + Math.random() * 0.35);
      var c = Math.floor(Math.random() * S.COLS);
      S.sunDrops.push({
        x: S.gridOffX + c * S.cellW + S.cellW * (0.2 + Math.random() * 0.6),
        y: S.gridOffY + 12,
        amount: 25, fromSky: true, timer: 15000, anim: 0, collected: false
      });
    }

    S.sunDrops.forEach(function(s) {
      if (s.collected) return;
      s.anim += dtMs * 0.005;
      s.timer -= dtMs;
      if (s.timer <= 0) { s.collected = true; return; }
      if (s.fromSky) {
        s.y += dtMs * 0.045;
        if (s.y > S.H - S.HUD_BOTTOM - 22) s.collected = true;
      } else if (s.targetY !== undefined) {
        s.y += (s.targetY - s.y) * 0.04;
      }
    });
    S.sunDrops = S.sunDrops.filter(function(s) { return !s.collected; });

    // Objets au sol (Seau, Casque, Fragment Pois)
    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      it.anim = (it.anim || 0) + dtMs * 0.05;
      it.timer -= dtMs;
      if (it.timer <= 0) it.collected = true;
    });
    S.itemDrops = S.itemDrops.filter(function(it) { return !it.collected; });
  },

  _updatePlants: function(dtMs) {
    var S = PVZ.State;
    var self = this;

    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c];
        if (!pl) continue;
        pl.frame = (pl.frame || 0) + dtMs * 0.05;

        // Cherry Bomb
        if (pl.type === 'cherry_bomb') {
          pl.fuseTimer -= dtMs;
          if (pl.fuseTimer <= 0) {
            this._cherryExplode(r, c);
            S.grid[r][c] = null;
          }
          continue;
        }

        // Chomper
        if (pl.type === 'chomper') {
          if (pl.biteAnim > 0) pl.biteAnim = Math.max(0, pl.biteAnim - dtMs / 400);
          if (pl.digesting) {
            pl.digestTimer -= dtMs;
            if (pl.digestTimer <= 0) {
              pl.digesting = false;
              pl.hp = Math.min(pl.maxHp, Math.round(pl.maxHp * 0.7));
            }
          } else {
            pl.shootTimer -= dtMs;
            var nearZ = null, nearD = S.cellW * 1.25;
            S.zombies.forEach(function(z) {
              if (z.dead || z.row !== r) return;
              var dx = z.x - self.cellCX(c);
              if (dx > -S.cellW * 0.3 && dx < nearD) { nearD = dx; nearZ = z; }
            });
            if (pl.shootTimer <= 0 && nearZ) {
              nearZ.x += S.cellW * 0.25;
              this.damageZombie(nearZ, 50);
              pl.chomperGauge = Math.min(1, (pl.chomperGauge || 0) + 0.05);
              pl.shootTimer = 2000;
              pl.biteAnim = 1;
              if (pl.chomperGauge >= 1 && !nearZ.dead) {
                pl.chomperGauge = 0; pl.digesting = true; pl.digestTimer = 15000;
                nearZ.dead = true; nearZ.deathProgress = 0;
                this.spawnParticles(nearZ.x, this.cellCY(r), '#aa44ff', 10);
                PVZ.UI.notify('Chomper avale un zombie !', '#cc66ff');
                PVZ.Audio.victory();
              }
            }
          }
          continue;
        }

        // Aubergine (Soigneur)
        if (pl.type === 'eggplant') {
          pl.healTimer -= dtMs;
          if (pl.healTimer <= 0) {
            pl.healTimer = 2200;
            var best = null, bestRatio = 1.0;
            for (var hr = 0; hr < S.ROWS; hr++) {
              for (var hc = 0; hc < S.COLS; hc++) {
                var ally = S.grid[hr][hc];
                if (!ally || ally === pl || ally.type === 'eggplant' || ally.hp >= ally.maxHp) continue;
                var rat = ally.hp / ally.maxHp;
                if (rat < bestRatio) { bestRatio = rat; best = { r: hr, c: hc, pl: ally }; }
              }
            }
            if (best) {
              var sx = this.cellCX(c), sy = this.cellCY(r);
              var tx = this.cellCX(best.c), ty = this.cellCY(best.r);
              best.pl.hp = Math.min(best.pl.maxHp, best.pl.hp + 25);
              var dist = Math.hypot(tx - sx, ty - sy) || 1;
              var spd = Math.max(300, dist * 1.8);
              S.projectiles.push({
                x: sx, y: sy, targetX: tx, targetY: ty, isHeal: true,
                vx: (tx - sx) / dist * spd, vy: (ty - sy) / dist * spd, life: dist / spd + 0.15
              });
              this.spawnParticles(tx, ty, '#44ff88', 6);
            }
          }
          continue;
        }

        // Metal Shooter coup de tête
        if (pl.type === 'metal_shooter') {
          if (pl.headbuttAnim > 0) pl.headbuttAnim = Math.max(0, pl.headbuttAnim - dtMs / 380);
          if (!pl.headbuttUsed) {
            var pcx = this.cellCX(c);
            for (var zi = 0; zi < S.zombies.length; zi++) {
              var z = S.zombies[zi];
              if (z.dead || z.row !== r) continue;
              if (Math.abs(z.x - pcx) < S.cellW * 1.35) {
                pl.headbuttUsed = true;
                pl.headbuttAnim = 1;
                z.pushTarget = z.x + S.cellW * 3;
                z.pushTimer = 460;
                z.pushTotal = 460;
                this.spawnParticles(z.x, this.cellCY(r), '#bbbbff', 8);
                PVZ.UI.notify('Coup de tête !', '#99aaff');
                PVZ.Audio.boom();
                break;
              }
            }
          }
        }

        // Tireurs classiques + Sun Shooter
        if (pl.type === 'peashooter' || pl.type === 'strawberry' || pl.type === 'metal_shooter' || pl.type === 'repeater' || pl.type === 'sun_shooter') {
          pl.shootTimer -= dtMs;
          if (pl.shootTimer <= 0) {
            var hasZ = S.zombies.some(function(z) { return !z.dead && z.row === r && z.x > self.cellCX(c) - 10; });
            if (hasZ) {
              var pDef = PVZ.Plants.DATA[pl.type];
              var sc = Math.min(S.cellH / 105, S.cellW / 78);
              var px = this.cellCX(c) + sc * 32;
              var py = this.cellCY(r) - sc * 44;
              if (pl.type === 'repeater') {
                S.projectiles.push({ x: px, y: py - 5, row: r, dmg: 20, speed: 260, type: 'peashooter' });
                S.projectiles.push({ x: px + 10, y: py + 5, row: r, dmg: 20, speed: 260, type: 'peashooter' });
                PVZ.Audio.shoot();
              } else if (pl.type === 'sun_shooter') {
                S.projectiles.push({ x: px, y: py - 10, row: r, dmg: 25, speed: 260, type: 'sun_shooter_proj' });
                PVZ.Audio.shoot();
              } else {
                S.projectiles.push({ x: px, y: py, row: r, dmg: pDef.dmg, speed: pDef.projSpeed || 260, type: pl.type, rot: 0 });
                pl.type === 'strawberry' ? PVZ.Audio.shootStraw() : PVZ.Audio.shoot();
              }
              pl.shootTimer = pDef.shootInterval || 1500;
            } else {
              pl.shootTimer = 180;
            }
          }
        }

        // Puf-Shroom (nuage de 6 bulles violettes, portée 4 cases)
        if (pl.type === 'puf_shroom') {
          var cxRef = this.cellCX(c);
          var hasNear = S.zombies.some(function(z) {
            return !z.dead && z.row === r && z.x > cxRef - 10 && z.x <= cxRef + S.cellW * 4;
          });
          if (hasNear) {
            pl.shootTimer -= dtMs;
            if (pl.shootTimer <= 0) {
              pl.shootTimer = 1500;
              var pcy = this.cellCY(r);
              for (var bi = 0; bi < 6; bi++) {
                S.projectiles.push({
                  x: cxRef + (0.15 + Math.random() * 0.25) * S.cellW,
                  y: pcy + (Math.random() - 0.5) * S.cellH * 0.2,
                  row: r, dmg: 15, speed: 120, isPufCloud: true,
                  life: 2000, maxLife: 2000,
                  driftY: (Math.random() - 0.5) * 16, phase: Math.random() * 6.28, r: 5 + Math.random() * 3
                });
              }
              PVZ.Audio.shoot();
            }
          }
        }

        // Producteurs de soleil (Sunflower, Double Sunflower, Sun Shooter)
        if (pl.type === 'sunflower' || pl.type === 'double_sunflower' || pl.type === 'sun_shooter') {
          pl.sunTimer -= dtMs;
          if (pl.sunTimer <= 0) {
            pl.sunTimer = 6700;
            this._spawnSunNear(this.cellCX(c), this.cellCY(r), 25);
            if (pl.type === 'double_sunflower') {
              this._spawnSunNear(this.cellCX(c) + 18, this.cellCY(r), 25);
            }
            PVZ.Audio.sun();
          }
        }

        // Sun-Shroom (croissance unique Phase 1 -> Phase 2 après 30s)
        if (pl.type === 'sun_shroom') {
          if (pl.sunShroomPhase === 1) {
            pl.growTimer -= dtMs;
            if (pl.growTimer <= 0) {
              pl.sunShroomPhase = 2;
              pl.maxHp = 100;
              pl.hp = Math.min(100, pl.hp + 65);
              PVZ.UI.notify('Sun-Shroom passe en Phase 2 !', '#ffdd44');
            }
          }
          pl.sunTimer -= dtMs;
          if (pl.sunTimer <= 0) {
            pl.sunTimer = 6700;
            this._spawnSunNear(this.cellCX(c), this.cellCY(r), 25);
            if (pl.sunShroomPhase === 2) this._spawnSunNear(this.cellCX(c) + 14, this.cellCY(r), 25);
            PVZ.Audio.sun();
          }
        }
      }
    }
  },

  _updateProjectiles: function(dt, dtMs) {
    var S = PVZ.State;
    for (var i = 0; i < S.projectiles.length; i++) {
      var p = S.projectiles[i];
      if (p.gone) continue;

      if (p.isHeal) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0 || Math.hypot(p.x - p.targetX, p.y - p.targetY) < 12) p.gone = true;
        continue;
      }

      if (p.isHealZ) {
        var tx = p.healTarget && !p.healTarget.dead ? p.healTarget.x : p.targetX;
        var ty = p.healTarget && !p.healTarget.dead ? this.cellCY(p.healTarget.row) : p.targetY;
        var d = Math.hypot(tx - p.x, ty - p.y) || 1;
        p.x += (tx - p.x) / d * 210 * dt;
        p.y += (ty - p.y) / d * 210 * dt;
        p.life -= dt;
        if (d < 14 || p.life <= 0) {
          if (d < 14 && p.healTarget && !p.healTarget.dead) {
            p.healTarget.hp = Math.min(p.healTarget.maxHp, p.healTarget.hp + p.healAmt);
          }
          p.gone = true;
        }
        continue;
      }

      if (p.isPufCloud) {
        p.life -= dtMs;
        if (p.life <= 0) { p.gone = true; continue; }
        p.x += p.speed * dt;
        p.y += Math.sin(Date.now() * 0.004 + p.phase) * p.driftY * dt;
        for (var zi = 0; zi < S.zombies.length; zi++) {
          var z = S.zombies[zi];
          if (z.dead || z.row !== p.row) continue;
          if (Math.abs(z.x - p.x) < p.r * 2.6 && Math.abs(this.cellCY(z.row) - p.y) < S.cellH * 0.65) {
            this.damageZombie(z, p.dmg);
            this.spawnParticles(p.x, p.y, '#cc66ff', 4);
            p.gone = true;
            break;
          }
        }
        continue;
      }

      if (p.isMagic) {
        p.x += p.speed * dt;
        if (p.x < S.gridOffX - S.cellW) { p.gone = true; continue; }
        var c = Math.floor((p.x - S.gridOffX) / S.cellW);
        if (c >= 0 && c < S.COLS && S.grid[p.row][c]) {
          var pl = S.grid[p.row][c];
          pl.hp -= p.dmg;
          this.spawnParticles(this.cellCX(c), this.cellCY(p.row), p.col || '#cc44ff', 6);
          if (S.modsActive.dmg_teller) this.addFloatText(this.cellCX(c), this.cellCY(p.row) - 18, '-' + p.dmg, '#ff44ff');
          if (pl.hp <= 0) S.grid[p.row][c] = null;
          p.gone = true;
        }
        continue;
      }

      // Projectiles plantes vers la droite
      p.x += p.speed * dt;
      if (p.type === 'strawberry' || p.isHelmetProj) p.rot = (p.rot || 0) + dt * 7;
      if (p.x > S.W + 60) { p.gone = true; continue; }

      for (var k = 0; k < S.zombies.length; k++) {
        var zb = S.zombies[k];
        if (zb.dead || zb.row !== p.row) continue;
        if (p.isHelmetProj && p.hitSet && p.hitSet.indexOf(zb) >= 0) continue;
        if (Math.abs(p.x - zb.x) < 22) {
          this.damageZombie(zb, p.dmg);
          if (p.isHelmetProj) { p.hitSet.push(zb); continue; }
          this.spawnParticles(p.x, p.y, p.type === 'strawberry' ? '#ff4466' : '#a8d8a0', 4);
          if (p.type === 'metal_shooter') PVZ.Audio.metalHit();
          p.gone = true;
          break;
        }
      }
    }
    S.projectiles = S.projectiles.filter(function(p) { return !p.gone; });
  },

  _updateZombies: function(dt, dtMs) {
    var S = PVZ.State;
    var self = this;

    for (var i = 0; i < S.zombies.length; i++) {
      var z = S.zombies[i];
      if (z.dead) {
        z.deathProgress += dt * 1.6;
        continue;
      }
      z.frame = (z.frame || 0) + dt * 8;

      // Aura Zombie Vague
      z.encouraged = S.zombies.some(function(wz) {
        return wz !== z && !wz.dead && wz.type === 'wave_zombie' &&
               Math.abs(z.x - wz.x) < S.cellW * 4 && Math.abs(z.row - wz.row) <= 1;
      });

      var spd = z.encouraged ? z.originalSpeed * 2 : z.originalSpeed;

      // Rugby charge unique
      if (z.type === 'rugby_zombie' && !z.hasCharged) {
        var ahead = false;
        for (var rc = 0; rc < S.COLS; rc++) {
          if (this.cellCX(rc) < z.x && S.grid[z.row][rc]) { ahead = true; break; }
        }
        if (ahead && !z.eating && !z.charging) {
          z.charging = true;
          z.originalSpeed = z.baseSpeed * 2.4;
          spd = z.originalSpeed;
        }
      }

      // Sorcier IA
      if (z.type === 'sorcier_zombie') {
        var hpPct = z.hp / z.maxHp;
        if (hpPct < 0.7 && !z.summonDone) {
          z.summonDone = true;
          [[S.cellW, 0, 'basic'], [-S.cellW * 0.6, 0, 'basic'], [0, -1, 'basic'], [0, 1, 'cone_zombie']].forEach(function(o) {
            var nr = Math.max(0, Math.min(S.ROWS - 1, z.row + o[1]));
            var nz = self.spawnZombie(o[2], nr);
            nz.haste = true; nz.originalSpeed *= 1.35; nz.x = Math.min(S.W - 20, z.x + o[0]);
            self.spawnParticles(nz.x, self.cellCY(nr), '#cc44ff', 8);
          });
          PVZ.UI.notify('Sorcier : Invocation !', '#cc88ff');
        }
        if (hpPct < 0.3 && !z.shieldDone) {
          z.shieldDone = true; z.sorcierShieldHp = 300; z.sorcierShieldMaxHp = 300;
          PVZ.UI.notify('Bouclier Sorcier !', '#aa66ff');
        }
        var targetCol = this._rightmostPlantCol(z.row);
        z.stopX = targetCol >= 0 ? this.cellCX(targetCol) + S.cellW * 2.1 : -S.cellW;
        z.shootTimer -= dtMs;
        if (z.shootTimer <= 0 && targetCol >= 0) {
          z.shootTimer = 3000;
          z.shootingPause = 550;
          S.projectiles.push({ x: z.x - 20, y: this.cellCY(z.row), row: z.row, dmg: 45, speed: -185, isMagic: true, col: '#cc44ff' });
        }
        if (z.shootingPause > 0) z.shootingPause -= dtMs;
      }

      // Healer IA
      if (z.type === 'healer_zombie') {
        var hPct = z.hp / z.maxHp;
        if (hPct < 0.5) z.healerAuraActive = true;
        if (z.healerAuraActive) {
          z.healerAuraTimer -= dtMs;
          if (z.healerAuraTimer <= 0) {
            z.healerAuraTimer = 2000;
            S.zombies.forEach(function(hz) {
              if (hz.dead) return;
              if (Math.hypot(hz.x - z.x, self.cellCY(hz.row) - self.cellCY(z.row)) < S.cellW * 2.5) {
                hz.hp = Math.min(hz.maxHp, hz.hp + 10);
              }
            });
          }
        }
        if (hPct < 0.45 && !z.healerShieldDone) {
          z.healerShieldDone = true;
          var sh = Math.max(60, Math.round(z.healerTotalHealed));
          z.healerShieldHp = sh; z.healerShieldMaxHp = sh;
          PVZ.UI.notify('Healer : Bouclier BLC !', '#ff66aa');
        }
        var hCol = this._rightmostPlantCol(z.row);
        z.stopX = hCol >= 0 ? this.cellCX(hCol) + S.cellW * 2.1 : -S.cellW;
        z.shootTimer -= dtMs;
        if (z.shootTimer <= 0 && hCol >= 0) {
          z.shootTimer = 3200; z.shootingPause = 550;
          S.projectiles.push({ x: z.x - 20, y: this.cellCY(z.row), row: z.row, dmg: 20, speed: -180, isMagic: true, col: '#44ff88' });
        }
        if (z.shootingPause > 0) z.shootingPause -= dtMs;
        z.healerHealTimer -= dtMs;
        if (z.healerHealTimer <= 0) {
          z.healerHealTimer = 4800;
          var worst = null, wr = 1;
          S.zombies.forEach(function(hz) {
            if (hz.dead || hz === z) return;
            var rat = hz.hp / hz.maxHp;
            if (rat < wr) { wr = rat; worst = hz; }
          });
          if (worst) {
            z.healerTotalHealed += 40;
            S.projectiles.push({
              x: z.x, y: this.cellCY(z.row), targetX: worst.x, targetY: this.cellCY(worst.row),
              isHealZ: true, life: 2.2, healAmt: 40, healTarget: worst
            });
          }
        }
      }

      // Gargantuar IA
      if (z.type === 'gargantuar') {
        if (z.hp / z.maxHp < 0.5 && z.gargPhase === 1) {
          z.gargPhase = 2;
          z.originalSpeed = z.baseSpeed * 2;
          spd = z.originalSpeed;
          PVZ.UI.notify('GARGANTUAR ENRAGÉ !', '#ff2200');
          this.spawnParticles(z.x, this.cellCY(z.row), '#ff4400', 18);
        }
        var gCol = this._rightmostPlantCol(z.row);
        z.gargSmashTimer -= dtMs;
        if (z.gargSmashTimer <= 0 && gCol >= 0 && (z.x - this.cellCX(gCol)) < S.cellW * 2.2) {
          z.gargSmashTimer = 2200;
          z.gargSmashing = 600;
          var sx = z.x, sy = this.cellCY(z.row), rad = S.cellW * 2;
          for (var gr = 0; gr < S.ROWS; gr++) {
            for (var gc = 0; gc < S.COLS; gc++) {
              if (!S.grid[gr][gc]) continue;
              if (Math.hypot(this.cellCX(gc) - sx, this.cellCY(gr) - sy) < rad) {
                S.grid[gr][gc].hp -= 450;
                this.spawnParticles(this.cellCX(gc), this.cellCY(gr), '#ff4400', 6);
                if (S.grid[gr][gc].hp <= 0) S.grid[gr][gc] = null;
              }
            }
          }
          PVZ.Audio.boom();
          PVZ.UI.notify('SMASH ! 450 dégâts !', '#ff3300');
        }
        if (z.gargSmashing > 0) z.gargSmashing -= dtMs;
      }

      // Fat Zombie change de ligne à chaque colonne
      if (z.type === 'fat_zombie') {
        var colNow = Math.floor((z.x - S.gridOffX) / S.cellW);
        if (z.lastCol === undefined) z.lastCol = colNow;
        if (colNow !== z.lastCol && colNow >= 0 && colNow < S.COLS) {
          z.lastCol = colNow;
          var nr = Math.floor(Math.random() * S.ROWS);
          if (nr === z.row) nr = (nr + 1) % S.ROWS;
          z.row = nr;
        }
      }

      // Collision / Morsure
      var colAt = Math.floor((z.x - S.gridOffX) / S.cellW);
      var plAt = (colAt >= 0 && colAt < S.COLS) ? S.grid[z.row][colAt] : null;
      z.eating = false;

      if (plAt && z.type !== 'sorcier_zombie' && z.type !== 'healer_zombie') {
        if (z.type === 'rugby_zombie' && z.charging) {
          var isTank = (plAt.type === 'wallnut' || plAt.type === 'metal_nut' || plAt.type === 'rugby_nut');
          plAt.hp -= isTank ? 100 : (plAt.maxHp + 10);
          if (plAt.hp <= 0) S.grid[z.row][colAt] = null;
          z.charging = false; z.hasCharged = true;
          z.originalSpeed = z.baseSpeed;
          this.spawnParticles(this.cellCX(colAt), this.cellCY(z.row), '#ff3300', 10);
          PVZ.Audio.boom();
        } else {
          z.eating = true;
          z.eatTimer += dtMs;
          if (z.eatTimer >= 600) {
            z.eatTimer = 0;
            this._bitePlant(z, plAt, z.row, colAt);
          }
        }
      }

      // Déplacement
      if (z.pushTimer > 0) {
        var pdt = Math.min(z.pushTimer, dtMs);
        var ease = Math.cos((1 - z.pushTimer / z.pushTotal) * Math.PI * 0.5);
        z.x += (z.pushTarget - z.x) * ease * 8 * dt;
        z.pushTimer -= pdt;
        if (z.pushTimer <= 0) z.x = z.pushTarget;
      } else if (!z.eating) {
        var isRanged = (z.type === 'sorcier_zombie' || z.type === 'healer_zombie');
        if (isRanged) {
          if ((z.shootingPause || 0) <= 0 && (z.stopX === undefined || z.x > z.stopX)) {
            z.x -= spd * dt;
          }
        } else {
          z.x -= spd * dt;
        }
      }

      if (z.x < S.gridOffX - 18) {
        this.triggerGameOver();
        return;
      }
    }
    S.zombies = S.zombies.filter(function(z) { return !(z.dead && z.deathProgress >= 1); });
  },

  _bitePlant: function(z, pl, r, c) {
    var S = PVZ.State;
    if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
      var ov = Math.max(0, z.eatDmg - pl.helmetHpT);
      pl.helmetHpT = Math.max(0, pl.helmetHpT - z.eatDmg);
      if (ov > 0) pl.hp -= ov;
      if (pl.helmetHpT <= 0 && !pl.helmetLaunched) {
        pl.helmetLaunched = true;
        S.projectiles.push({
          x: this.cellCX(c) + 20, y: this.cellCY(r), row: r,
          dmg: 100, speed: 220, isHelmetProj: true, hitSet: []
        });
        PVZ.UI.notify('Casque lancé !', '#88dd55');
      }
    } else {
      pl.hp -= z.eatDmg;
      if (S.modsActive.dmg_teller) {
        this.addFloatText(this.cellCX(c), this.cellCY(r) - 18, '-' + Math.ceil(z.eatDmg), '#ff44ff');
      }
      if (pl.type === 'chomper' && !pl.digesting) {
        pl.chomperGauge = Math.min(1, (pl.chomperGauge || 0) + 0.20);
        pl.biteAnim = 0.6;
        if (pl.chomperGauge >= 1) {
          pl.chomperGauge = 0; pl.digesting = true; pl.digestTimer = 15000;
          z.dead = true; z.deathProgress = 0;
          this.spawnParticles(z.x, this.cellCY(r), '#aa44ff', 10);
          PVZ.UI.notify('Chomper avale en rage !', '#cc66ff');
          PVZ.Audio.victory();
        }
      }
    }
    PVZ.Audio.eat();
    this.spawnParticles(this.cellCX(c), this.cellCY(r), '#ff8833', 4);
    if (pl.hp <= 0) S.grid[r][c] = null;
  },

  damageZombie: function(z, dmg) {
    var S = PVZ.State;
    if ((z.journalHp || 0) > 0) {
      z.journalHp = Math.max(0, z.journalHp - dmg);
      if (z.journalHp <= 0 && !z.enraged) {
        z.enraged = true;
        z.originalSpeed = z.baseSpeed * 5;
        PVZ.UI.notify('Journal détruit ! Rage x5 !', '#ff4400');
        var near = S.zombies.filter(function(o) { return !o.dead && o !== z && Math.abs(o.x - z.x) < S.cellW * 3; });
        if (near.length > 0) {
          var t = near[Math.floor(Math.random() * near.length)];
          t.originalSpeed = t.baseSpeed * 5;
          t.boostedByVieux = true;
        }
      }
    } else if ((z.helmetHp || 0) > 0) {
      z.helmetHp = Math.max(0, z.helmetHp - dmg);
      if (z.helmetHp <= 0 && !z.helmetDropped) {
        z.helmetDropped = true;
        this.spawnItemDrop('helmet', z.x, this.cellCY(z.row) + 12);
        PVZ.UI.notify('Casque tombé ! Posez-le sur une Noix !', '#ffaa00');
      }
    } else if ((z.healerShieldHp || 0) > 0) {
      var ovH = Math.max(0, dmg - z.healerShieldHp);
      z.healerShieldHp = Math.max(0, z.healerShieldHp - dmg);
      if (ovH > 0) z.hp -= ovH;
    } else if ((z.sorcierShieldHp || 0) > 0) {
      var ovS = Math.max(0, dmg - z.sorcierShieldHp);
      z.sorcierShieldHp = Math.max(0, z.sorcierShieldHp - dmg);
      if (ovS > 0) z.hp -= ovS;
    } else if ((z.bucketHp || 0) > 0) {
      var ovB = Math.max(0, dmg - z.bucketHp);
      z.bucketHp = Math.max(0, z.bucketHp - dmg);
      if (ovB > 0) z.hp -= ovB;
      if (z.bucketHp <= 0 && !z.bucketDropped) {
        z.bucketDropped = true;
        this.spawnItemDrop('bucket', z.x, this.cellCY(z.row) + 12);
        PVZ.UI.notify('Seau tombé ! Ramassez-le pour évoluer !', '#ffcc00');
      }
    } else if ((z.coneHp || 0) > 0) {
      var ovC = Math.max(0, dmg - z.coneHp);
      z.coneHp = Math.max(0, z.coneHp - dmg);
      if (ovC > 0) z.hp -= ovC;
    } else {
      z.hp -= dmg;
    }

    if (S.modsActive.dmg_teller && dmg > 0) {
      this.addFloatText(z.x, this.cellCY(z.row) - 24, '-' + Math.ceil(dmg), '#ff3333');
    }
    if (z.type === 'sonnambul' && !z.sonnambulAwake) {
      z.sonnambulAwake = true;
      z.originalSpeed = z.baseSpeed * 5;
      PVZ.UI.notify('Sonnambul réveillé !', '#ff8800');
    }

    z.flicker = 7;
    PVZ.Audio.hit();
    if (z.hp <= 0 && !z.dead) {
      z.dead = true; z.deathProgress = 0;
      PVZ.Audio.zombieDie();
      this.spawnParticles(z.x, this.cellCY(z.row), '#cc8833', 7);
    }
  },

  spawnZombie: function(type, forceRow) {
    var S = PVZ.State;
    var def = PVZ.Zombies.DATA[type] || PVZ.Zombies.DATA.basic;
    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    var diff = S.DIFF[S.difficulty];
    var baseSpeed = def.speed * cfg.diffMult * diff.speedMult;
    var haste = !def.isFat && !def.isGargantuar && Math.random() < diff.hastChance;
    var spd = haste ? baseSpeed * 1.35 : baseSpeed;
    var row = (forceRow !== undefined) ? forceRow : Math.floor(Math.random() * S.ROWS);
    var z = {
      type: type, row: row,
      x: S.W + 50,
      hp: def.hp, maxHp: def.hp,
      coneHp: def.hptType === 'cone' ? def.hpt : 0, coneMaxHp: def.hpt || 0,
      bucketHp: def.hptType === 'bucket' ? def.hpt : 0, bucketMaxHp: def.hpt || 0,
      helmetHp: def.hptType === 'helmet' ? def.hpt : 0, helmetMaxHp: def.hpt || 0,
      journalHp: def.hptType === 'journal' ? def.hpt : 0, journalMaxHp: def.hpt || 0,
      baseSpeed: baseSpeed, originalSpeed: spd,
      eatDmg: Math.round(def.dmg * diff.dmgMult),
      haste: haste, frame: 0, eating: false, eatTimer: 0,
      dead: false, deathProgress: 0, flicker: 0,
      pushTimer: 0, pushTarget: 0, pushTotal: 1,
      charging: false, hasCharged: false, enraged: false, boostedByVieux: false,
      summonDone: false, shieldDone: false, sorcierShieldHp: 0, sorcierShieldMaxHp: 0,
      shootTimer: 2600, shootingPause: 0,
      healerAuraActive: false, healerAuraTimer: 2000, healerHealTimer: 4500,
      healerTotalHealed: 0, healerShieldDone: false, healerShieldHp: 0, healerShieldMaxHp: 0,
      gargPhase: 1, gargSmashTimer: 2200, gargSmashing: 0,
      sonnambulAwake: false
    };
    S.zombies.push(z);
    return z;
  },

  spawnItemDrop: function(type, x, y) {
    PVZ.State.itemDrops.push({
      id: type + '_' + Date.now() + '_' + Math.random(),
      type: type, x: x, y: y, timer: 18000, anim: 0, collected: false
    });
    PVZ.Audio.warning();
  },

  _spawnSunNear: function(x, y, amount) {
    var ox = (Math.random() - 0.5) * 38;
    var oy = -18 - Math.random() * 16;
    PVZ.State.sunDrops.push({
      x: x + ox, y: y + oy, targetY: y + oy + 14,
      amount: amount || 25, fromSky: false, timer: 15000, anim: 0, collected: false
    });
  },

  _cherryExplode: function(r, c) {
    var S = PVZ.State;
    var cx = this.cellCX(c), cy = this.cellCY(r), rad = S.cellW * 2.5;
    var self = this;
    S.zombies.forEach(function(z) {
      if (!z.dead && Math.hypot(z.x - cx, self.cellCY(z.row) - cy) < rad) {
        self.damageZombie(z, 450);
      }
    });
    this.spawnParticles(cx, cy, '#ff4400', 22);
    this.spawnParticles(cx, cy, '#ffcc00', 14);
    PVZ.Audio.boom();
    PVZ.UI.notify('BOOM ! 450 dégâts !', '#ff5500');
  },

  _rightmostPlantCol: function(row) {
    var S = PVZ.State;
    for (var c = S.COLS - 1; c >= 0; c--) {
      if (S.grid[row][c]) return c;
    }
    return -1;
  },

  _createPlantInstance: function(type) {
    var def = PVZ.Plants.DATA[type];
    return {
      type: type,
      hp: def.hp, maxHp: def.hp,
      helmetHpT: def.helmetHpT || 0,
      helmetMaxHpT: def.helmetHpT || 0,
      helmetLaunched: false,
      frame: 0,
      shootTimer: def.shootInterval ? Math.min(800, def.shootInterval) : 1500,
      sunTimer: def.sunInterval || 6700,
      growTimer: def.growMs || 30000,
      sunShroomPhase: 1,
      fuseTimer: def.fuseMs || 3000,
      healTimer: def.healInterval || 2200,
      chomperGauge: 0, digesting: false, digestTimer: 0, biteAnim: 0,
      headbuttUsed: false, headbuttAnim: 0
    };
  },

  handleTap: function(e) {
    var S = PVZ.State;
    PVZ.Audio.resume();
    var rect = this.canvas.getBoundingClientRect();
    var src = e.touches ? e.touches[0] : e;
    var x = src.clientX - rect.left;
    var y = src.clientY - rect.top;

    // 1. Ramasser un soleil
    for (var i = S.sunDrops.length - 1; i >= 0; i--) {
      var s = S.sunDrops[i];
      if (!s.collected && Math.hypot(x - s.x, y - s.y) < 26) {
        s.collected = true;
        S.sun += s.amount || 25;
        PVZ.Audio.sun();
        return;
      }
    }

    // 2. Ramasser un objet au sol (Seau, Casque, Fragment Pois)
    for (var j = S.itemDrops.length - 1; j >= 0; j--) {
      var it = S.itemDrops[j];
      if (!it.collected && Math.hypot(x - it.x, y - it.y) < 28) {
        it.collected = true;
        S.heldItem = it.type;
        S.selectedPlant = null;
        S.shovelMode = false;
        PVZ.UI.clearCardSelection();
        this._updateHeldBadge();
        PVZ.Audio.select();
        return;
      }
    }

    // 3. Clic sur la grille
    var c = Math.floor((x - S.gridOffX) / S.cellW);
    var r = Math.floor((y - S.gridOffY) / S.cellH);
    if (r < 0 || r >= S.ROWS || c < 0 || c >= S.COLS) return;

    var existing = S.grid[r][c];

    // 3a. Poser un objet tenu pour évoluer / fusionner
    if (S.heldItem) {
      if (!existing) {
        PVZ.UI.notify('Cliquez sur une plante compatible !', '#ffcc44');
        return;
      }
      var evo = PVZ.Plants.findEvolution(existing.type, S.heldItem);
      if (!evo) {
        PVZ.UI.notify('Objet incompatible avec ' + PVZ.Plants.DATA[existing.type].name + ' !', '#ff8844');
        PVZ.Audio.error();
        return;
      }
      S.heldItem = null;
      this._updateHeldBadge();
      if (Math.random() <= (evo.chance || 1)) {
        S.grid[r][c] = this._createPlantInstance(evo.id);
        this.spawnParticles(this.cellCX(c), this.cellCY(r), '#cc88ff', 18);
        PVZ.UI.notify(evo.name + ' activé !', '#dd99ff');
        PVZ.Audio.victory();
      } else {
        PVZ.UI.notify('Le casque a glissé… échec !', '#ff8844');
        PVZ.Audio.error();
      }
      return;
    }

    // 3b. Pelle
    if (S.shovelMode) {
      if (existing) {
        this.spawnParticles(this.cellCX(c), this.cellCY(r), '#aa8040', 8);
        S.grid[r][c] = null;
        PVZ.Audio.shovel();
      }
      S.shovelMode = false;
      PVZ.PlantSprites.shovel(document.getElementById('shovelBtn'), false);
      return;
    }

    // 3c. Planter ou Améliorer (Craft sur grille)
    if (S.selectedPlant) {
      var def = PVZ.Plants.DATA[S.selectedPlant];
      if (!def) return;
      var cost = def.cost;
      if (S.sun < cost) { PVZ.Audio.error(); PVZ.UI.notify('Pas assez de soleil !', '#ff8800'); return; }
      if ((S.plantCooldowns[S.selectedPlant] || 0) > 0) { PVZ.Audio.error(); PVZ.UI.notify('En recharge !', '#ff8800'); return; }

      if (existing) {
        var upg = PVZ.Plants.findUpgrade(existing.type, S.selectedPlant);
        if (!upg) { PVZ.Audio.error(); PVZ.UI.notify('Case déjà occupée !', '#ff8800'); return; }
        S.sun -= cost;
        S.plantCooldowns[S.selectedPlant] = def.cooldown;
        S.grid[r][c] = this._createPlantInstance(upg.id);
        this.spawnParticles(this.cellCX(c), this.cellCY(r), '#88ff66', 16);
        PVZ.Audio.victory();
        PVZ.UI.notify('Amélioration : ' + upg.name + ' !', '#88ff66');
        // Drop Fragment Pois (45%) lors du craft Repeater
        if (upg.id === 'repeater' && Math.random() < 0.45) {
          this.spawnItemDrop('pea_fragment', this.cellCX(c), this.cellCY(r) + 14);
          PVZ.UI.notify('Fragment Pois tombé ! Posez sur un Tournesol !', '#dd88ff');
        }
      } else {
        S.sun -= cost;
        S.plantCooldowns[S.selectedPlant] = def.cooldown;
        S.grid[r][c] = this._createPlantInstance(S.selectedPlant);
        PVZ.Audio.plant();
      }

      S.selectedPlant = null;
      PVZ.UI.clearCardSelection();
    }
  },

  handleMove: function(e) {
    var S = PVZ.State;
    var rect = this.canvas.getBoundingClientRect();
    var c = Math.floor((e.clientX - rect.left - S.gridOffX) / S.cellW);
    var r = Math.floor((e.clientY - rect.top - S.gridOffY) / S.cellH);
    S.hoverCell = (r >= 0 && r < S.ROWS && c >= 0 && c < S.COLS) ? { r: r, c: c } : { r: -1, c: -1 };
  },

  selectPlant: function(id) {
    var S = PVZ.State;
    PVZ.Audio.resume();
    PVZ.Audio.select();
    S.shovelMode = false;
    S.heldItem = null;
    this._updateHeldBadge();
    PVZ.PlantSprites.shovel(document.getElementById('shovelBtn'), false);

    if (S.selectedPlant === id) {
      S.selectedPlant = null;
      PVZ.UI.clearCardSelection();
    } else {
      S.selectedPlant = id;
      PVZ.UI.clearCardSelection();
      var el = document.getElementById('card-' + id);
      if (el) el.classList.add('selected');
    }
  },

  toggleShovel: function() {
    var S = PVZ.State;
    PVZ.Audio.resume();
    PVZ.Audio.select();
    S.shovelMode = !S.shovelMode;
    S.selectedPlant = null;
    S.heldItem = null;
    this._updateHeldBadge();
    PVZ.UI.clearCardSelection();
    PVZ.PlantSprites.shovel(document.getElementById('shovelBtn'), S.shovelMode);
  },

  _updateHeldBadge: function() {
    var b = document.getElementById('heldBadge');
    var h = PVZ.State.heldItem;
    if (!h) { b.style.display = 'none'; return; }
    var labels = {
      bucket: 'Seau tenu — Cliquez sur un Lancepois ou une Noix',
      helmet: 'Casque tenu — Cliquez sur une Noix (40% réussite)',
      pea_fragment: 'Fragment Pois tenu — Cliquez sur un Tournesol'
    };
    b.textContent = labels[h] || '';
    b.style.display = 'block';
  },

  spawnParticles: function(x, y, col, count) {
    for (var i = 0; i < (count || 6); i++) {
      var a = Math.random() * Math.PI * 2, sp = 45 + Math.random() * 110;
      PVZ.State.particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        col: col, life: 0.35 + Math.random() * 0.35, r: 2.5 + Math.random() * 4
      });
    }
  },

  addFloatText: function(x, y, text, col) {
    PVZ.State.floatTexts.push({
      x: x + (Math.random() - 0.5) * 16, y: y,
      text: text, col: col || '#ff3333', life: 1.0, vy: -40
    });
  },

  _updateEffects: function(dt) {
    var S = PVZ.State;
    S.particles.forEach(function(p) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    S.particles = S.particles.filter(function(p) { return p.life > 0; });
    S.floatTexts.forEach(function(t) { t.y += t.vy * dt; t.vy *= 0.9; t.life -= dt; });
    S.floatTexts = S.floatTexts.filter(function(t) { return t.life > 0; });
  },

  triggerWin: function() {
    var S = PVZ.State;
    if (S.gameWon || S.gameOver) return;
    S.gameWon = true;
    this.stop();
    PVZ.Audio.victory();

    if (S.currentLevel >= S.unlockedLevels) {
      S.unlockedLevels = Math.min(20, S.currentLevel + 1);
    }
    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    if (cfg.unlocks && S.unlockedPlants.indexOf(cfg.unlocks) < 0) {
      S.unlockedPlants.push(cfg.unlocks);
    }
    S.syncUnlocks();
    S.save();

    var ov = document.getElementById('overlay');
    var title = document.getElementById('overlayTitle');
    title.style.color = '#a8ff6e';
    title.innerHTML = (cfg.hasBoss ? 'BOSS VAINCU !' : 'VICTOIRE !') +
      '<br><span style="font-size:0.48em;color:#bde8ff">' + cfg.name + ' terminé !</span>';
    var b1 = document.getElementById('overlayBtn');
    var b2 = document.getElementById('overlayBtn2');
    b1.textContent = 'Carte du Monde';
    b1.onclick = function() {
      ov.style.display = 'none';
      document.getElementById('game').style.display = 'none';
      PVZ.Admin.hideModMenu();
      PVZ.WorldMap.show(cfg.act);
    };
    b2.textContent = 'Rejouer';
    b2.onclick = function() {
      ov.style.display = 'none';
      document.getElementById('game').style.display = 'none';
      PVZ.Admin.hideModMenu();
      PVZ.UI.showPickScreen();
    };
    ov.style.display = 'flex';
  },

  triggerGameOver: function() {
    var S = PVZ.State;
    if (S.gameOver || S.gameWon) return;
    S.gameOver = true;
    this.stop();
    PVZ.Audio.gameOver();

    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    var ov = document.getElementById('overlay');
    var title = document.getElementById('overlayTitle');
    title.style.color = '#ff4444';
    title.textContent = 'GAME OVER';
    var b1 = document.getElementById('overlayBtn');
    var b2 = document.getElementById('overlayBtn2');
    b1.textContent = 'Rejouer';
    b1.onclick = function() {
      ov.style.display = 'none';
      document.getElementById('game').style.display = 'none';
      PVZ.Admin.hideModMenu();
      PVZ.UI.showPickScreen();
    };
    b2.textContent = 'Carte du Monde';
    b2.onclick = function() {
      ov.style.display = 'none';
      document.getElementById('game').style.display = 'none';
      PVZ.Admin.hideModMenu();
      PVZ.WorldMap.show(cfg.act);
    };
    ov.style.display = 'flex';
  }
};

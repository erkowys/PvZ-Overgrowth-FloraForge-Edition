'use strict';
window.OG = window.OG || {};

OG.Scene = {
  ctx: null,
  setContext: function(ctx) { this.ctx = ctx; },

  plantScale: function(S) { return Math.min(S.cellH / 106, S.cellW / 84); },
  zombieScale: function(S) { return Math.min(S.cellH / 98, S.cellW / 78); },
  groundY: function(S, r) { return OG.Engine.cy(r) + S.cellH * 0.34; },

  draw: function() {
    var ctx = this.ctx, S = OG.State;
    if (!ctx) return;
    ctx.clearRect(0, 0, S.W, S.H);

    var cfg = OG.Levels.get(S.levelId);
    var isNight = !!cfg.isNight;

    ctx.save();
    if (S.shakeTime > 0) {
      var amp = S.shakeAmp * (S.shakeTime / 0.35);
      ctx.translate((Math.random() - 0.5) * amp * 2, (Math.random() - 0.5) * amp * 2);
    }

    this._drawLawn(ctx, S, isNight);
    this._drawAuras(ctx, S);
    this._drawFusionHints(ctx, S);
    this._drawGhostPreview(ctx, S);
    this._drawPlants(ctx, S, isNight);
    this._drawZombies(ctx, S);
    this._drawProjectiles(ctx, S);
    this._drawShockwaves(ctx, S);
    this._drawDrops(ctx, S);
    this._drawDebrisAndParticles(ctx, S);
    this._drawFloatTexts(ctx, S);
    ctx.restore();

    S.flyingSuns.forEach(function(fs) {
      OG.PlantArt.sunOrb(ctx, fs.x, fs.y, Math.max(12, S.cellH * 0.16));
    });

    if (S.timeFrozen) {
      ctx.save();
      ctx.fillStyle = 'rgba(30, 100, 220, 0.18)';
      ctx.fillRect(0, 0, S.W, S.H);
      ctx.strokeStyle = 'rgba(100, 200, 255, 0.8)'; ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, S.W - 6, S.H - 6);
      ctx.restore();
    }
  },

  _drawLawn: function(ctx, S, isNight) {
    ctx.fillStyle = isNight ? '#0a120c' : '#2f5a1e';
    ctx.fillRect(0, 0, S.W, S.H);

    var px = S.gridOffX - S.PORCH_W;
    ctx.fillStyle = isNight ? '#242a32' : '#6c6860';
    ctx.fillRect(px, S.gridOffY, S.PORCH_W, S.cellH * S.ROWS);
    ctx.strokeStyle = isNight ? '#3e4856' : '#8a857c'; ctx.lineWidth = 2;
    var nowP = Date.now() * 0.008;
    for (var pr = 0; pr < S.ROWS; pr++) {
      ctx.strokeRect(px + 4, S.gridOffY + pr * S.cellH + 4, S.PORCH_W - 8, S.cellH - 8);
      // QoL : Alerte de danger rouge si un zombie approche du porche sur cette rangée
      var danger = S.zombies.some(function(z) { return !z.dead && z.row === pr && z.x < S.gridOffX + S.cellW * 2.1; });
      if (danger) {
        var pulseD = 0.28 + 0.32 * Math.abs(Math.sin(nowP));
        ctx.fillStyle = 'rgba(255, 45, 45, ' + pulseD.toFixed(2) + ')';
        ctx.fillRect(px, S.gridOffY + pr * S.cellH, S.PORCH_W + S.cellW * 0.35, S.cellH);
      }
    }

    var rx = S.gridOffX + S.COLS * S.cellW;
    ctx.fillStyle = isNight ? '#1c1a16' : '#826b4e';
    ctx.fillRect(rx, S.gridOffY, S.W - rx, S.cellH * S.ROWS);

    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        var even = (r + c) % 2 === 0;
        ctx.fillStyle = isNight ? (even ? '#18301b' : '#122515') : (even ? '#6bc234' : '#5cae2a');
        ctx.fillRect(x, y, S.cellW, S.cellH);
        ctx.strokeStyle = isNight ? 'rgba(90,180,100,0.12)' : 'rgba(220,255,150,0.22)';
        ctx.lineWidth = 1.5;
        var gx = x + S.cellW * 0.25, gy = y + S.cellH * 0.80;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 6); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 5); ctx.stroke();
      }
    }
  },

  _drawAuras: function(ctx, S) {
    var now = Date.now() * 0.001;

    S.zombies.forEach(function(z) {
      if (z.dead) return;
      var zy = OG.Engine.cy(z.row);
      if (z.type === 'wave_zombie') {
        var rad = S.cellW * 2.2;
        ctx.save();
        var g = ctx.createRadialGradient(z.x, zy, rad * 0.15, z.x, zy, rad);
        g.addColorStop(0, 'rgba(255, 200, 40, 0.22)');
        g.addColorStop(0.75, 'rgba(255, 175, 25, 0.10)');
        g.addColorStop(1, 'rgba(255, 160, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x, zy, rad, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 210, 55, 0.68)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(z.x, zy, rad, 0, Math.PI * 2); ctx.stroke();
        var p = (now * 0.85) % 1;
        ctx.strokeStyle = 'rgba(255, 235, 110, ' + ((1 - p) * 0.65).toFixed(2) + ')';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(z.x, zy, rad * p, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (z.type === 'healer_zombie' && z.healerAuraActive) {
        var hr = S.cellW * 2.5;
        ctx.save();
        var hp = 0.5 + 0.5 * Math.sin(now * 4);
        var hg = ctx.createRadialGradient(z.x, zy, hr * 0.1, z.x, zy, hr);
        hg.addColorStop(0, 'rgba(60, 255, 130, 0.20)');
        hg.addColorStop(1, 'rgba(30, 200, 80, 0.03)');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(z.x, zy, hr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(40, 240, 110, ' + (0.45 + hp * 0.35).toFixed(2) + ')';
        ctx.lineWidth = 2.4 + hp;
        ctx.beginPath(); ctx.arc(z.x, zy, hr, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
  },

  _drawFusionHints: function(ctx, S) {
    if (!S.selectedPlant && !S.heldItem) return;
    var pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.008);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        var rec = S.heldItem
          ? OG.Plants.findItemRecipe(pl.type, S.heldItem)
          : OG.Plants.findPlantRecipe(pl.type, S.selectedPlant);
        if (!rec) continue;
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        var isEvo = rec.kind === 'evo';
        ctx.save();
        ctx.fillStyle = isEvo ? 'rgba(185,110,255,' + (0.20 * pulse) + ')' : 'rgba(100,255,120,' + (0.20 * pulse) + ')';
        ctx.fillRect(x + 2, y + 2, S.cellW - 4, S.cellH - 4);
        ctx.strokeStyle = isEvo ? 'rgba(215,150,255,' + pulse + ')' : 'rgba(130,255,130,' + pulse + ')';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, S.cellW - 6, S.cellH - 6);
        ctx.fillStyle = '#fff'; ctx.font = '900 10.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isEvo ? 'FUSION' : 'UPGRADE', x + S.cellW / 2, y + 14);
        ctx.restore();
      }
    }
  },

  _drawGhostPreview: function(ctx, S) {
    var r = S.hoverCell.r, c = S.hoverCell.c;
    if (r < 0 || c < 0) return;
    var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
    var cur = S.grid[r][c];

    if (S.shovelMode) {
      ctx.fillStyle = 'rgba(255, 70, 50, 0.28)';
      ctx.fillRect(x, y, S.cellW, S.cellH);
      return;
    }

    var previewId = null;
    if (S.heldItem && cur) {
      var rItem = OG.Plants.findItemRecipe(cur.type, S.heldItem);
      if (rItem) previewId = rItem.result;
    } else if (S.selectedPlant) {
      if (!cur) previewId = S.selectedPlant;
      else {
        var rPl = OG.Plants.findPlantRecipe(cur.type, S.selectedPlant);
        if (rPl) previewId = rPl.result;
      }
    }
    if (!previewId) return;

    var sc = this.plantScale(S);
    var gcx = OG.Engine.cx(c), gcy = OG.Engine.cy(r);
    ctx.save();
    // QoL : Aperçu de portée pour TOUTES les plantes qui attaquent (et soignent en zone)
    var lawnEnd = S.gridOffX + S.COLS * S.cellW;
    if (previewId === 'cherry_bomb') {
      var cbR = S.cellW * 2.5;
      ctx.fillStyle = 'rgba(255, 80, 35, 0.16)';
      ctx.strokeStyle = 'rgba(255, 120, 60, 0.75)'; ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(gcx, gcy, cbR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
    } else if (previewId === 'solar_lotus') {
      var slR = S.cellW * 1.85;
      ctx.fillStyle = 'rgba(90, 255, 155, 0.14)';
      ctx.strokeStyle = 'rgba(110, 255, 170, 0.68)'; ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(gcx, gcy, slR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
    } else if (previewId === 'puf_shroom' || previewId === 'toxic_berry') {
      var cells = previewId === 'toxic_berry' ? 5.0 : 3.5;
      var rw = Math.min(lawnEnd - gcx, S.cellW * cells);
      if (rw > 0) {
        ctx.fillStyle = 'rgba(185, 95, 255, 0.17)';
        ctx.strokeStyle = 'rgba(205, 130, 255, 0.70)'; ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.fillRect(gcx, y + 6, rw, S.cellH - 12);
        ctx.strokeRect(gcx, y + 6, rw, S.cellH - 12);
        ctx.setLineDash([]);
      }
    } else if (previewId === 'chomper' || previewId === 'iron_chomper') {
      var mw = Math.min(lawnEnd - gcx, S.cellW * 1.28);
      if (mw > 0) {
        ctx.fillStyle = 'rgba(255, 95, 175, 0.19)';
        ctx.strokeStyle = 'rgba(255, 135, 200, 0.75)'; ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.fillRect(gcx, y + 6, mw, S.cellH - 12);
        ctx.strokeRect(gcx, y + 6, mw, S.cellH - 12);
        ctx.setLineDash([]);
      }
    } else if (previewId === 'peashooter' || previewId === 'repeater' || previewId === 'metal_shooter' || previewId === 'strawberry' || previewId === 'sun_shooter') {
      var fw = lawnEnd - gcx;
      if (fw > 0) {
        var isRed = previewId === 'strawberry';
        var isGold = previewId === 'sun_shooter';
        ctx.fillStyle = isRed ? 'rgba(255, 85, 105, 0.13)' : isGold ? 'rgba(255, 220, 75, 0.14)' : 'rgba(120, 245, 85, 0.13)';
        ctx.strokeStyle = isRed ? 'rgba(255, 115, 135, 0.65)' : isGold ? 'rgba(255, 225, 95, 0.68)' : 'rgba(140, 255, 105, 0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 7]);
        ctx.fillRect(gcx, y + 10, fw, S.cellH - 20);
        ctx.strokeRect(gcx, y + 10, fw, S.cellH - 20);
        ctx.setLineDash([]);
      }
    }
    ctx.fillStyle = 'rgba(255, 255, 190, 0.18)';
    ctx.fillRect(x, y, S.cellW, S.cellH);
    ctx.globalAlpha = 0.58;
    OG.PlantArt.draw(ctx, previewId, gcx, this.groundY(S, r), sc, 0, {});
    ctx.restore();
  },

  _drawPlants: function(ctx, S, isNight) {
    var sc = this.plantScale(S);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        var cx = OG.Engine.cx(c), baseY = this.groundY(S, r);
        var def = OG.Plants.DATA[pl.type];

        if (isNight && (pl.type === 'puf_shroom' || pl.type === 'sun_shroom')) {
          var g = ctx.createRadialGradient(cx, baseY - sc * 20, 4, cx, baseY - sc * 20, S.cellW * 0.72);
          g.addColorStop(0, pl.type === 'sun_shroom' ? 'rgba(255,215,70,0.24)' : 'rgba(195,105,255,0.24)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, baseY - sc * 20, S.cellW * 0.72, 0, Math.PI * 2); ctx.fill();
        }

        OG.PlantArt.draw(ctx, pl.type, cx, baseY, sc, pl.frame, {
          hpRatio: pl.hp / pl.maxHp,
          helmetRatio: pl.helmetMaxHpT ? pl.helmetHpT / pl.helmetMaxHpT : 1,
          fuseTimer: pl.fuseTimer,
          digesting: pl.digesting,
          biteAnim: pl.biteAnim,
          headbuttAnim: pl.headbuttAnim,
          phase: pl.sunShroomPhase || 1,
          recoil: pl.recoil || 0,
          pop: pl.pop || 0,
          healFlash: pl.healFlash || 0
        });

        // Position exacte AU-DESSUS du sommet réel du sprite
        var bw = Math.max(66, S.cellW * 0.72);
        var spriteTop = baseY - (def.topPx || 64) * sc;
        var topY = Math.max(S.gridOffY + 4, spriteTop - 16);

        if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
          this._bar(ctx, cx, Math.max(S.gridOffY + 2, topY - 15), bw, pl.helmetHpT, pl.helmetHpT, pl.helmetMaxHpT, '#3282ff', 'HPT', S.showHPText);
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        } else if (pl.type === 'chomper' || pl.type === 'iron_chomper') {
          this._hpBar(ctx, cx, topY - 4, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
          ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(cx - bw / 2, topY + 12, bw, 6);
          ctx.fillStyle = pl.digesting ? '#b975ff' : '#ff3838';
          ctx.fillRect(cx - bw / 2, topY + 6, bw * (pl.chomperGauge || 0), 5);
        } else if (pl.hp < pl.maxHp || S.showHPText) {
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        }
      }
    }
  },

  _drawZombies: function(ctx, S) {
    var self = this;
    var sc = this.zombieScale(S);
    S.zombies.forEach(function(z) {
      if (z.dead && z.deathProgress >= 1) return;
      var baseY = self.groundY(S, z.row);
      var zy = OG.Engine.cy(z.row);
      var def = OG.Zombies.DATA[z.type] || OG.Zombies.DATA.basic;

      if (z.encouraged && !z.dead) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 215, 60, 0.8)';
        ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (var si = 0; si < 3; si++) {
          var sy = baseY - sc * (14 + si * 15);
          var len = S.cellW * (0.26 + (si % 2) * 0.14);
          ctx.beginPath(); ctx.moveTo(z.x + 12, sy); ctx.lineTo(z.x + 12 + len, sy); ctx.stroke();
        }
        ctx.restore();
      }

      if ((z.enraged || z.boostedByVieux || z.haste) && !z.dead) {
        ctx.fillStyle = 'rgba(255,45,25,0.22)';
        ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 28, S.cellW * 0.36, S.cellH * 0.38, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      ctx.translate(z.x, baseY);
      ctx.scale(sc, sc);
      OG.ZombieArt.draw(ctx, z.type, z.frame, z.dead ? Math.max(0, 1 - z.deathProgress) : 1, z);
      ctx.restore();

      if ((z.sorcierShieldHp || 0) > 0 || (z.healerShieldHp || 0) > 0) {
        ctx.save();
        ctx.strokeStyle = (z.healerShieldHp || 0) > 0 ? '#ff66bb' : '#b975ff';
        ctx.fillStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,90,180,0.18)' : 'rgba(165,90,255,0.18)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 32, S.cellW * 0.38, S.cellH * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Position exacte AU-DESSUS du sommet réel du zombie (y compris cône/seau/chapeau/Gargantuar)
      var bw = def.isGargantuar ? Math.max(105, S.cellW * 1.15) : Math.max(66, S.cellW * 0.72);
      var spriteTop = baseY - (def.topPx || 68) * sc;
      var extras = [];
      if ((z.journalHp || 0) > 0) extras.push([z.journalHp, z.journalMaxHp, '#3888ff', 'HPT']);
      if ((z.helmetHp || 0) > 0) extras.push([z.helmetHp, z.helmetMaxHp, '#2868dd', 'HPT']);
      if ((z.bucketHp || 0) > 0) extras.push([z.bucketHp, z.bucketMaxHp, '#3888ff', 'HPT']);
      if ((z.coneHp || 0) > 0) extras.push([z.coneHp, z.coneMaxHp, '#3888ff', 'HPT']);
      if ((z.sorcierShieldHp || 0) > 0) extras.push([z.sorcierShieldHp, z.sorcierShieldMaxHp, '#9a44ff', 'BLC']);
      if ((z.healerShieldHp || 0) > 0) extras.push([z.healerShieldHp, z.healerShieldMaxHp, '#ee4499', 'BLC']);

      var totalH = (extras.length + 1) * 15;
      var yCur = Math.max(S.gridOffY + 4, spriteTop - totalH - 4);
      extras.forEach(function(b) { self._bar(ctx, z.x, yCur, bw, b[0], b[0], b[1], b[2], b[3], S.showHPText); yCur += 15; });
      self._hpBar(ctx, z.x, yCur, bw, z.hp, z.displayHp, z.maxHp, S.showHPText);
    });
  },

  // Helper : boule de feu magique animée pour TOUS les projectiles ennemis à distance
  _drawMagicFireball: function(ctx, r, cCore, cMid, cOuter, dirSign) {
    var t = Date.now() * 0.015;
    var flick = 1 + Math.sin(t) * 0.14;
    // Queue de flammes arcaniques (opposée à la direction du tir)
    var tailDir = dirSign || 1;
    for (var i = 0; i < 3; i++) {
      var off = (i + 1) * r * 0.72 * tailDir;
      var fr = r * (0.95 - i * 0.24) * flick;
      var wy = Math.sin(t * 1.4 + i * 1.8) * r * 0.28;
      ctx.fillStyle = i === 0 ? cMid : cOuter;
      ctx.globalAlpha = 0.72 - i * 0.2;
      ctx.beginPath(); ctx.arc(off, wy, fr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Halo magique externe
    var halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.9);
    halo.addColorStop(0, cMid); halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();

    // Noyau incandescent
    var core = ctx.createRadialGradient(-r * 0.2, -r * 0.2, 1, 0, 0, r * 1.1);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.35, cCore);
    core.addColorStop(0.75, cMid);
    core.addColorStop(1, cOuter);
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.05 * flick, 0, Math.PI * 2); ctx.fill();

    // Étincelles en orbite
    for (var s = 0; s < 2; s++) {
      var a = t * 1.3 + s * Math.PI;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.9, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  },

  _drawProjectiles: function(ctx, S) {
    var baseR = Math.max(8, S.cellH * 0.11);
    var self = this;
    S.projectiles.forEach(function(p) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.type === 'sun_shooter_proj') {
        ctx.fillStyle = 'rgba(255, 220, 60, 0.35)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.3, baseR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        OG.PlantArt.sunOrb(ctx, 0, 0, baseR * 1.05);
      } else if (p.isToxicGas) {
        // Vrai nuage de gaz toxique diffus (brume vaporeuse façon PvZ Puff-Shroom, zéro contours durs)
        var prog = Math.max(0, Math.min(1, (p.x - p.startX) / Math.max(1, p.maxDist)));
        var spread = 0.72 + prog * 0.75; // le gaz s'étale progressivement dans l'air
        var fade = prog > 0.72 ? Math.max(0, 1 - (prog - 0.72) / 0.28) : 1;
        var rGas = Math.max(16, S.cellH * 0.21) * spread;
        var tG = Date.now() * 0.008 + (p.seed || 0);
        ctx.globalAlpha = fade * 0.92;

        // Nappes de vapeur décalées (effets de fumée/gaz pur)
        var puffs = [
          [-rGas * 0.65, Math.sin(tG) * 4, rGas * 1.05, 'rgba(135, 40, 205, 0.42)'],
          [-rGas * 0.20, Math.cos(tG * 1.2) * 5, rGas * 1.20, 'rgba(180, 75, 245, 0.50)'],
          [rGas * 0.22,  Math.sin(tG * 1.5) * 3.5, rGas * 0.92, 'rgba(218, 130, 255, 0.48)'],
          [-rGas * 1.05, -Math.sin(tG * 0.9) * 5, rGas * 0.82, 'rgba(110, 30, 180, 0.28)']
        ];
        for (var vi = 0; vi < puffs.length; vi++) {
          var pf = puffs[vi];
          var pg = ctx.createRadialGradient(pf[0], pf[1], 1, pf[0], pf[1], pf[2]);
          pg.addColorStop(0, pf[3]);
          pg.addColorStop(0.55, 'rgba(145, 45, 215, 0.20)');
          pg.addColorStop(1, 'rgba(80, 10, 140, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(pf[0], pf[1], pf[2], 0, Math.PI * 2); ctx.fill();
        }
        // Fines spores toxiques dans la brume
        ctx.fillStyle = 'rgba(235, 195, 255, 0.75)';
        for (var si2 = 0; si2 < 4; si2++) {
          var sx2 = -rGas * 0.9 + ((si2 * 13 + tG * 8) % (rGas * 1.4));
          var sy2 = Math.sin(tG * 2 + si2 * 1.7) * rGas * 0.48;
          ctx.beginPath(); ctx.arc(sx2, sy2, 2.0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (p.isHeal) {
        // GROS orbe curatif magique de l'Aubergine
        var hr = baseR * 1.48;
        var pulse = 1 + Math.sin(Date.now() * 0.012) * 0.1;
        var halo = ctx.createRadialGradient(0, 0, hr * 0.4, 0, 0, hr * 1.85);
        halo.addColorStop(0, 'rgba(60, 255, 140, 0.55)'); halo.addColorStop(1, 'rgba(0, 200, 80, 0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, hr * 1.85, 0, Math.PI * 2); ctx.fill();
        var og = ctx.createRadialGradient(-hr * 0.25, -hr * 0.25, 2, 0, 0, hr);
        og.addColorStop(0, '#d8ffe8'); og.addColorStop(0.5, '#2ee878'); og.addColorStop(1, '#0c883c');
        ctx.fillStyle = og; ctx.strokeStyle = '#b0ffd0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, hr * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -hr * 0.52); ctx.lineTo(0, hr * 0.52); ctx.moveTo(-hr * 0.52, 0); ctx.lineTo(hr * 0.52, 0); ctx.stroke();
      } else if (p.isHealZ) {
        // Sort magique de soin rouge du Zombie Soigneur (avec flammes + croix)
        var hzR = baseR * 1.15;
        self._drawMagicFireball(ctx, hzR, '#ff98b0', '#ff2255', '#880024', 0);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -hzR * 0.52); ctx.lineTo(0, hzR * 0.52); ctx.moveTo(-hzR * 0.52, 0); ctx.lineTo(hzR * 0.52, 0); ctx.stroke();
      } else if (p.isMagic) {
        // Boule de feu magique (violette pour Sorcier, verte pour Soigneur)
        if (p.col === '#44ff88') {
          self._drawMagicFireball(ctx, baseR * 1.1, '#ccffdd', '#2ee878', '#0a7a34', 1);
        } else {
          self._drawMagicFireball(ctx, baseR * 1.18, '#f0ccff', '#aa44ff', '#4b088a', 1);
        }
      } else if (p.isHelmetProj) {
        ctx.rotate(p.rot || 0);
        OG.PlantArt.itemIcon(ctx, 'helmet', 0, 0, Math.max(0.95, S.cellH / 88));
      } else if (p.type === 'strawberry') {
        ctx.fillStyle = 'rgba(255, 60, 90, 0.30)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.1, 0, baseR * 1.1, baseR * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ee2448'; ctx.strokeStyle = '#480814'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, baseR * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.type === 'metal_shooter') {
        ctx.fillStyle = 'rgba(180, 210, 240, 0.35)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.3, 0, baseR * 1.4, baseR * 0.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9aaabc'; ctx.strokeStyle = '#18222c'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, baseR * 1.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-baseR * 0.35, -baseR * 0.35, baseR * 0.35, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(120, 255, 80, 0.32)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.3, baseR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#62e028'; ctx.strokeStyle = '#143808'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, baseR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ccff99'; ctx.beginPath(); ctx.arc(-baseR * 0.3, -baseR * 0.3, baseR * 0.32, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  },

  _drawShockwaves: function(ctx, S) {
    S.shockwaves.forEach(function(sw) {
      var p = 1 - (sw.life / sw.maxLife);
      var rad = sw.maxR * (0.15 + 0.85 * p);
      var alpha = Math.max(0, 1 - p);
      ctx.save();
      ctx.globalAlpha = alpha * 0.30; ctx.fillStyle = sw.col;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * 0.92; ctx.strokeStyle = sw.col; ctx.lineWidth = Math.max(2, (1 - p) * 12);
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  },

  _drawDrops: function(ctx, S) {
    var sunR = Math.max(15, S.cellH * 0.19);
    var blink = Math.floor(Date.now() / 160) % 2 === 0;
    S.sunDrops.forEach(function(s) {
      if (s.collected) return;
      ctx.save();
      if (s.timer < 3000) ctx.globalAlpha = blink ? 0.32 : 1.0;
      OG.PlantArt.sunOrb(ctx, s.x, s.y + Math.sin(s.anim || 0) * 3.5, sunR);
      ctx.restore();
    });
    var itemSc = Math.max(1.2, S.cellH / 80);
    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      var bob = Math.sin((it.anim || 0) * 0.08) * 3.5;
      ctx.save();
      if (it.timer < 3000) ctx.globalAlpha = blink ? 0.30 : 1.0;
      ctx.fillStyle = it.type === 'pea_fragment' ? 'rgba(185,117,255,0.38)' : 'rgba(255,212,73,0.38)';
      ctx.beginPath(); ctx.arc(it.x, it.y + bob, 25, 0, Math.PI * 2); ctx.fill();
      OG.PlantArt.itemIcon(ctx, it.type, it.x, it.y + bob, itemSc);
      ctx.restore();
    });
  },

  _drawDebrisAndParticles: function(ctx, S) {
    S.debris.forEach(function(d) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col; ctx.strokeStyle = '#141812'; ctx.lineWidth = 1.4;
      ctx.fillRect(-d.sz / 2, -d.sz / 2, d.sz, d.sz * 0.72); ctx.strokeRect(-d.sz / 2, -d.sz / 2, d.sz, d.sz * 0.72);
      ctx.restore();
    });
    S.particles.forEach(function(p) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      if (p.shape === 'plus') {
        ctx.strokeStyle = p.col; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - p.r, p.y); ctx.lineTo(p.x + p.r, p.y);
        ctx.moveTo(p.x, p.y - p.r); ctx.lineTo(p.x, p.y + p.r);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  },

  _drawFloatTexts: function(ctx, S) {
    if (!S.floatTexts.length) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 15px sans-serif';
    S.floatTexts.forEach(function(t) {
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life * 1.2));
      ctx.strokeStyle = 'rgba(0,0,0,0.88)'; ctx.lineWidth = 3.5;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.col; ctx.fillText(t.text, t.x, t.y);
    });
    ctx.restore();
  },

  _hpBar: function(ctx, x, y, w, hp, displayHp, maxHp, showText) {
    var pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    var col = pct > 0.5 ? '#48e642' : pct > 0.25 ? '#f0d830' : '#ee3838';
    this._bar(ctx, x, y, w, hp, displayHp !== undefined ? displayHp : hp, maxHp, col, null, showText);
  },

  _bar: function(ctx, x, y, w, val, trailVal, maxVal, col, tag, showText) {
    var h = 13.5, left = x - w / 2;
    var pct = Math.max(0, Math.min(1, val / Math.max(1, maxVal)));
    var tPct = Math.max(pct, Math.min(1, trailVal / Math.max(1, maxVal)));
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(left, y, w, h);
    if (tPct > pct) {
      ctx.fillStyle = 'rgba(255, 240, 170, 0.9)';
      ctx.fillRect(left, y, w * tPct, h);
    }
    ctx.fillStyle = col;
    ctx.fillRect(left, y, w * pct, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(left, y, w, h);
    if (tag) {
      ctx.fillStyle = '#fff'; ctx.font = '900 9.5px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(tag, left + 3, y + 10.2);
    }
    if (showText) {
      var txt = Math.ceil(val) + '/' + Math.ceil(maxVal);
      ctx.font = '900 10.5px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.88)'; ctx.lineWidth = 2.6;
      ctx.strokeText(txt, x, y + 10.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(txt, x, y + 10.5);
    }
  }
};

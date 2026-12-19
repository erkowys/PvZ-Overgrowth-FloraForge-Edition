'use strict';
window.OG = window.OG || {};

OG.Scene = {
  ctx: null,
  setContext: function(ctx) { this.ctx = ctx; },

  draw: function() {
    var ctx = this.ctx, S = OG.State;
    if (!ctx) return;
    ctx.clearRect(0, 0, S.W, S.H);

    var cfg = OG.Levels.get(S.levelId);
    var isNight = !!cfg.isNight;

    this._drawLawn(ctx, S, isNight);
    this._drawFusionHints(ctx, S);
    this._drawPlants(ctx, S, isNight);
    this._drawAuras(ctx, S);
    this._drawZombies(ctx, S);
    this._drawProjectiles(ctx, S);
    this._drawDrops(ctx, S);
    this._drawDebrisAndParticles(ctx, S);
    this._drawFloatTexts(ctx, S);

    if (S.timeFrozen) {
      ctx.save();
      ctx.fillStyle = 'rgba(30, 100, 220, 0.16)';
      ctx.fillRect(0, 0, S.W, S.H);
      ctx.strokeStyle = 'rgba(100, 200, 255, 0.75)'; ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, S.W - 6, S.H - 6);
      ctx.restore();
    }
  },

  _drawLawn: function(ctx, S, isNight) {
    // Fond global
    ctx.fillStyle = isNight ? '#0a120c' : '#2f5a1e';
    ctx.fillRect(0, 0, S.W, S.H);

    // Porche / Muret en pierre à gauche
    var px = S.gridOffX - S.PORCH_W;
    ctx.fillStyle = isNight ? '#242a32' : '#6c6860';
    ctx.fillRect(px, S.gridOffY, S.PORCH_W, S.cellH * S.ROWS);
    ctx.strokeStyle = isNight ? '#3e4856' : '#8a857c'; ctx.lineWidth = 2;
    for (var pr = 0; pr < S.ROWS; pr++) {
      var py = S.gridOffY + pr * S.cellH;
      ctx.strokeRect(px + 4, py + 4, S.PORCH_W - 8, S.cellH - 8);
    }

    // Route d'arrivée des zombies à droite
    var rx = S.gridOffX + S.COLS * S.cellW;
    ctx.fillStyle = isNight ? '#1c1a16' : '#826b4e';
    ctx.fillRect(rx, S.gridOffY, S.W - rx, S.cellH * S.ROWS);

    // Dalles de gazon texturées
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        var even = (r + c) % 2 === 0;
        ctx.fillStyle = isNight ? (even ? '#18301b' : '#122515') : (even ? '#6bc234' : '#5cae2a');
        ctx.fillRect(x, y, S.cellW, S.cellH);
        // Touffes d'herbe subtiles
        ctx.strokeStyle = isNight ? 'rgba(90,180,100,0.12)' : 'rgba(220,255,150,0.22)';
        ctx.lineWidth = 1.4;
        var gx = x + S.cellW * 0.25, gy = y + S.cellH * 0.78;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 6); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 5); ctx.stroke();
      }
    }

    // Hover case
    if (S.hoverCell.r >= 0 && S.hoverCell.c >= 0 && (S.selectedPlant || S.shovelMode || S.heldItem)) {
      var hx = S.gridOffX + S.hoverCell.c * S.cellW, hy = S.gridOffY + S.hoverCell.r * S.cellH;
      ctx.fillStyle = S.shovelMode ? 'rgba(255,80,50,0.28)' : 'rgba(255,255,180,0.22)';
      ctx.fillRect(hx, hy, S.cellW, S.cellH);
    }
  },

  // Surbrillance magique des cases compatibles pour Fusion / Évolution !
  _drawFusionHints: function(ctx, S) {
    if (!S.selectedPlant && !S.heldItem) return;
    var pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.008);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c];
        if (!pl) continue;
        var rec = S.heldItem
          ? OG.Plants.findItemRecipe(pl.type, S.heldItem)
          : OG.Plants.findPlantRecipe(pl.type, S.selectedPlant);
        if (!rec) continue;
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        var isEvo = rec.kind === 'evo';
        ctx.save();
        ctx.fillStyle = isEvo ? 'rgba(185,110,255,' + (0.18 * pulse) + ')' : 'rgba(100,255,120,' + (0.18 * pulse) + ')';
        ctx.fillRect(x + 2, y + 2, S.cellW - 4, S.cellH - 4);
        ctx.strokeStyle = isEvo ? 'rgba(215,150,255,' + pulse + ')' : 'rgba(130,255,130,' + pulse + ')';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, S.cellW - 6, S.cellH - 6);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isEvo ? 'FUSION' : 'UPGRADE', x + S.cellW / 2, y + 13);
        ctx.restore();
      }
    }
  },

  _drawPlants: function(ctx, S, isNight) {
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c];
        if (!pl) continue;
        var cx = OG.Engine.cx(c), cy = OG.Engine.cy(r);
        var sc = Math.min(S.cellH / 100, S.cellW / 78);

        // Halo lumineux pour les champignons la nuit
        if (isNight && (pl.type === 'puf_shroom' || pl.type === 'sun_shroom')) {
          var g = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, S.cellW * 0.7);
          g.addColorStop(0, pl.type === 'sun_shroom' ? 'rgba(255,210,70,0.22)' : 'rgba(190,100,255,0.22)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy - 10, S.cellW * 0.7, 0, Math.PI * 2); ctx.fill();
        }

        OG.PlantArt.draw(ctx, pl.type, cx, cy, sc, pl.frame, {
          hpRatio: pl.hp / pl.maxHp,
          helmetRatio: pl.helmetMaxHpT ? pl.helmetHpT / pl.helmetMaxHpT : 1,
          fuseTimer: pl.fuseTimer,
          digesting: pl.digesting,
          biteAnim: pl.biteAnim,
          headbuttAnim: pl.headbuttAnim,
          phase: pl.sunShroomPhase || 1,
          recoil: pl.recoil || 0
        });

        var w = S.cellW * 0.64;
        if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
          this._bar(ctx, cx, cy - S.cellH * 0.46, w, pl.helmetHpT, pl.helmetMaxHpT, '#3080ff', 'HPT', S.showHPText);
          this._hpBar(ctx, cx, cy - S.cellH * 0.46 + 9, w, pl.hp, pl.maxHp, S.showHPText);
        } else if (pl.type === 'chomper') {
          this._hpBar(ctx, cx, cy - S.cellH * 0.48, w, pl.hp, pl.maxHp, S.showHPText);
          ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(cx - w / 2, cy - S.cellH * 0.48 + 9, w, 5);
          ctx.fillStyle = pl.digesting ? '#b975ff' : '#ff3333';
          ctx.fillRect(cx - w / 2, cy - S.cellH * 0.48 + 9, w * (pl.chomperGauge || 0), 5);
        } else if (pl.hp < pl.maxHp || S.showHPText) {
          this._hpBar(ctx, cx, cy - S.cellH * 0.46, w, pl.hp, pl.maxHp, S.showHPText);
        }
      }
    }
  },

  _drawAuras: function(ctx, S) {
    S.zombies.forEach(function(z) {
      if (z.dead) return;
      var zy = OG.Engine.cy(z.row);
      if (z.type === 'wave_zombie') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,220,60,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
        ctx.strokeRect(z.x - S.cellW * 4, OG.Engine.cy(Math.max(0, z.row - 1)) - S.cellH / 2, S.cellW * 4, S.cellH * 3);
        ctx.setLineDash([]); ctx.restore();
      }
      if (z.type === 'healer_zombie' && z.healerAuraActive) {
        ctx.save();
        ctx.fillStyle = 'rgba(50,255,130,0.1)'; ctx.strokeStyle = 'rgba(50,240,110,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(z.x, zy, S.cellW * 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    });
  },

  _drawZombies: function(ctx, S) {
    var self = this;
    S.zombies.forEach(function(z) {
      if (z.dead && z.deathProgress >= 1) return;
      var zy = OG.Engine.cy(z.row);
      var sc = Math.min(S.cellH / 88, S.cellW / 68);
      var def = OG.Zombies.DATA[z.type] || OG.Zombies.DATA.basic;

      if ((z.enraged || z.boostedByVieux || z.haste) && !z.dead) {
        ctx.fillStyle = 'rgba(255,45,25,0.22)';
        ctx.beginPath(); ctx.ellipse(z.x, zy, S.cellW * 0.42, S.cellH * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      if (z.flicker > 0) { ctx.globalAlpha = 0.55; z.flicker--; }
      ctx.translate(z.x, zy + S.cellH * 0.14);
      ctx.scale(sc, sc);
      OG.ZombieArt.draw(ctx, z.type, z.frame, z.dead ? Math.max(0, 1 - z.deathProgress) : 1, z);
      ctx.restore();

      if ((z.sorcierShieldHp || 0) > 0 || (z.healerShieldHp || 0) > 0) {
        ctx.save();
        ctx.strokeStyle = (z.healerShieldHp || 0) > 0 ? '#ff66bb' : '#b975ff';
        ctx.fillStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,90,180,0.18)' : 'rgba(165,90,255,0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(z.x, zy - 10, S.cellW * 0.42, S.cellH * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Barres
      var bw = def.isGargantuar ? S.cellW * 1.15 : S.cellW * 0.66;
      var by = zy - S.cellH * (def.isGargantuar ? 0.62 : 0.45);
      var extras = [];
      if ((z.journalHp || 0) > 0) extras.push([z.journalHp, z.journalMaxHp, '#3888ff', 'HPT']);
      if ((z.helmetHp || 0) > 0) extras.push([z.helmetHp, z.helmetMaxHp, '#2868dd', 'HPT']);
      if ((z.bucketHp || 0) > 0) extras.push([z.bucketHp, z.bucketMaxHp, '#3888ff', 'HPT']);
      if ((z.coneHp || 0) > 0) extras.push([z.coneHp, z.coneMaxHp, '#3888ff', 'HPT']);
      if ((z.sorcierShieldHp || 0) > 0) extras.push([z.sorcierShieldHp, z.sorcierShieldMaxHp, '#9a44ff', 'BLC']);
      if ((z.healerShieldHp || 0) > 0) extras.push([z.healerShieldHp, z.healerShieldMaxHp, '#ee4499', 'BLC']);
      var yCur = by - extras.length * 9;
      extras.forEach(function(b) { self._bar(ctx, z.x, yCur, bw, b[0], b[1], b[2], b[3], S.showHPText); yCur += 9; });
      self._hpBar(ctx, z.x, yCur, bw, z.hp, z.maxHp, S.showHPText);
    });
  },

  _drawProjectiles: function(ctx, S) {
    S.projectiles.forEach(function(p) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.type === 'sun_shooter_proj') {
        OG.PlantArt.sunOrb(ctx, 0, 0, 7);
      } else if (p.isPufCloud) {
        ctx.fillStyle = 'rgba(185, 80, 255, ' + Math.max(0.2, p.life / p.maxLife * 0.8) + ')';
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.isHeal || p.isHealZ) {
        ctx.fillStyle = p.isHeal ? '#32ee78' : '#ee265a';
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke();
      } else if (p.isMagic) {
        ctx.fillStyle = p.col || '#cc44ff'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      } else if (p.isHelmetProj) {
        ctx.rotate(p.rot || 0); OG.PlantArt.itemIcon(ctx, 'helmet', 0, 0, 0.85);
      } else if (p.type === 'strawberry') {
        ctx.fillStyle = '#ee2448'; ctx.strokeStyle = '#480814'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.type === 'metal_shooter') {
        ctx.fillStyle = '#9aaabc'; ctx.strokeStyle = '#18222c'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = '#62e028'; ctx.strokeStyle = '#143808'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });
  },

  _drawDrops: function(ctx, S) {
    S.sunDrops.forEach(function(s) {
      if (!s.collected) OG.PlantArt.sunOrb(ctx, s.x, s.y + Math.sin(s.anim || 0) * 3, 13);
    });
    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      var bob = Math.sin((it.anim || 0) * 0.08) * 3;
      ctx.save();
      ctx.fillStyle = it.type === 'pea_fragment' ? 'rgba(185,117,255,0.34)' : 'rgba(255,212,73,0.34)';
      ctx.beginPath(); ctx.arc(it.x, it.y + bob, 22, 0, Math.PI * 2); ctx.fill();
      OG.PlantArt.itemIcon(ctx, it.type, it.x, it.y + bob, 1.15);
      ctx.restore();
    });
  },

  _drawDebrisAndParticles: function(ctx, S) {
    S.debris.forEach(function(d) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      ctx.globalAlpha = Math.max(0, d.life);
      ctx.fillStyle = d.col; ctx.strokeStyle = '#141812'; ctx.lineWidth = 1.2;
      ctx.fillRect(-d.sz / 2, -d.sz / 2, d.sz, d.sz * 0.7); ctx.strokeRect(-d.sz / 2, -d.sz / 2, d.sz, d.sz * 0.7);
      ctx.restore();
    });
    S.particles.forEach(function(p) {
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  },

  _drawFloatTexts: function(ctx, S) {
    if (!S.floatTexts.length) return;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 13px sans-serif';
    S.floatTexts.forEach(function(t) {
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life * 1.2));
      ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.col; ctx.fillText(t.text, t.x, t.y);
    });
    ctx.restore();
  },

  _hpBar: function(ctx, x, y, w, hp, maxHp, showText) {
    var pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    var col = pct > 0.5 ? '#48e642' : pct > 0.25 ? '#f0d830' : '#ee3838';
    this._bar(ctx, x, y, w, hp, maxHp, col, null, showText);
  },

  _bar: function(ctx, x, y, w, val, maxVal, col, tag, showText) {
    var pct = Math.max(0, Math.min(1, val / Math.max(1, maxVal)));
    ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.fillRect(x - w / 2, y, w, 7.5);
    ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * pct, 7.5);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, y, w, 7.5);
    if (tag) { ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(tag, x - w / 2 + 2, y + 6); }
    if (showText) { ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(val) + '/' + Math.ceil(maxVal), x, y + 6); }
  }
};

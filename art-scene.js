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

    // Screen Shake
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

    // Soleils magnétiques en vol (au-dessus du shake, vers le HUD)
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

    // Porche en pierre
    var px = S.gridOffX - S.PORCH_W;
    ctx.fillStyle = isNight ? '#242a32' : '#6c6860';
    ctx.fillRect(px, S.gridOffY, S.PORCH_W, S.cellH * S.ROWS);
    ctx.strokeStyle = isNight ? '#3e4856' : '#8a857c'; ctx.lineWidth = 2;
    for (var pr = 0; pr < S.ROWS; pr++) {
      ctx.strokeRect(px + 4, S.gridOffY + pr * S.cellH + 4, S.PORCH_W - 8, S.cellH - 8);
    }

    // Route zombie à droite
    var rx = S.gridOffX + S.COLS * S.cellW;
    ctx.fillStyle = isNight ? '#1c1a16' : '#826b4e';
    ctx.fillRect(rx, S.gridOffY, S.W - rx, S.cellH * S.ROWS);

    // Dalles de gazon
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        var even = (r + c) % 2 === 0;
        ctx.fillStyle = isNight ? (even ? '#18301b' : '#122515') : (even ? '#6bc234' : '#5cae2a');
        ctx.fillRect(x, y, S.cellW, S.cellH);
        ctx.strokeStyle = isNight ? 'rgba(90,180,100,0.12)' : 'rgba(220,255,150,0.22)';
        ctx.lineWidth = 1.5;
        var gx = x + S.cellW * 0.25, gy = y + S.cellH * 0.78;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 6); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 5); ctx.stroke();
      }
    }
  },

  // Rework Zombie Drapeau : aura circulaire compacte (2.2 cases) + onde pulsée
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

        // Anneau extérieur net
        ctx.strokeStyle = 'rgba(255, 210, 55, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(z.x, zy, rad, 0, Math.PI * 2); ctx.stroke();

        // Onde pulsée depuis ses pieds
        var p = (now * 0.85) % 1;
        ctx.strokeStyle = 'rgba(255, 235, 110, ' + ((1 - p) * 0.65).toFixed(2) + ')';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(z.x, zy, rad * p, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (z.type === 'healer_zombie' && z.healerAuraActive) {
        ctx.save();
        var hr = S.cellW * 2.4;
        ctx.fillStyle = 'rgba(50,255,130,0.11)'; ctx.strokeStyle = 'rgba(50,240,110,0.58)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(z.x, zy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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

  // Fantôme de placement & aperçu de la plante résultante en cas de fusion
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

    var sc = Math.min(S.cellH / 84, S.cellW / 70);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 190, 0.16)';
    ctx.fillRect(x, y, S.cellW, S.cellH);
    ctx.globalAlpha = 0.55;
    OG.PlantArt.draw(ctx, previewId, OG.Engine.cx(c), OG.Engine.cy(r) + S.cellH * 0.12, sc, 0, {});
    ctx.restore();
  },

  _drawPlants: function(ctx, S, isNight) {
    var sc = Math.min(S.cellH / 84, S.cellW / 70);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        var cx = OG.Engine.cx(c), cy = OG.Engine.cy(r) + S.cellH * 0.12;
        var def = OG.Plants.DATA[pl.type];

        if (isNight && (pl.type === 'puf_shroom' || pl.type === 'sun_shroom')) {
          var g = ctx.createRadialGradient(cx, cy - 12, 4, cx, cy - 12, S.cellW * 0.75);
          g.addColorStop(0, pl.type === 'sun_shroom' ? 'rgba(255,215,70,0.24)' : 'rgba(195,105,255,0.24)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy - 12, S.cellW * 0.75, 0, Math.PI * 2); ctx.fill();
        }

        OG.PlantArt.draw(ctx, pl.type, cx, cy, sc, pl.frame, {
          hpRatio: pl.hp / pl.maxHp,
          helmetRatio: pl.helmetMaxHpT ? pl.helmetHpT / pl.helmetMaxHpT : 1,
          fuseTimer: pl.fuseTimer,
          digesting: pl.digesting,
          biteAnim: pl.biteAnim,
          headbuttAnim: pl.headbuttAnim,
          phase: pl.sunShroomPhase || 1,
          recoil: pl.recoil || 0,
          pop: pl.pop || 0
        });

        // Barre calibrée individuellement
        var bw = S.cellW * 0.68;
        var topY = OG.Engine.cy(r) - S.cellH * (def.barOffset || 0.44);
        if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
          this._bar(ctx, cx, topY - 10, bw, pl.helmetHpT, pl.helmetHpT, pl.helmetMaxHpT, '#3282ff', 'HPT', S.showHPText);
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        } else if (pl.type === 'chomper') {
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
          ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(cx - bw / 2, topY + 10, bw, 5.5);
          ctx.fillStyle = pl.digesting ? '#b975ff' : '#ff3838';
          ctx.fillRect(cx - bw / 2, topY + 10, bw * (pl.chomperGauge || 0), 5.5);
        } else if (pl.hp < pl.maxHp || S.showHPText) {
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        }
      }
    }
  },

  _drawZombies: function(ctx, S) {
    var self = this;
    var sc = Math.min(S.cellH / 76, S.cellW / 62);
    S.zombies.forEach(function(z) {
      if (z.dead && z.deathProgress >= 1) return;
      var zy = OG.Engine.cy(z.row);
      var def = OG.Zombies.DATA[z.type] || OG.Zombies.DATA.basic;

      // Traînées dorées si boosté par le Zombie Drapeau !
      if (z.encouraged && !z.dead) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 215, 60, 0.78)';
        ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        for (var si = 0; si < 3; si++) {
          var sy = zy - S.cellH * 0.25 + si * S.cellH * 0.22;
          var len = S.cellW * (0.28 + (si % 2) * 0.14);
          ctx.beginPath(); ctx.moveTo(z.x + 14, sy); ctx.lineTo(z.x + 14 + len, sy); ctx.stroke();
        }
        ctx.restore();
      }

      if ((z.enraged || z.boostedByVieux || z.haste) && !z.dead) {
        ctx.fillStyle = 'rgba(255,45,25,0.22)';
        ctx.beginPath(); ctx.ellipse(z.x, zy, S.cellW * 0.44, S.cellH * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      }

      ctx.save();
      ctx.translate(z.x, zy + S.cellH * 0.18);
      ctx.scale(sc, sc);
      OG.ZombieArt.draw(ctx, z.type, z.frame, z.dead ? Math.max(0, 1 - z.deathProgress) : 1, z);
      ctx.restore();

      if ((z.sorcierShieldHp || 0) > 0 || (z.healerShieldHp || 0) > 0) {
        ctx.save();
        ctx.strokeStyle = (z.healerShieldHp || 0) > 0 ? '#ff66bb' : '#b975ff';
        ctx.fillStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,90,180,0.18)' : 'rgba(165,90,255,0.18)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(z.x, zy - 8, S.cellW * 0.44, S.cellH * 0.46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Barres calibrées par zombie
      var bw = def.isGargantuar ? S.cellW * 1.2 : S.cellW * 0.68;
      var baseY = zy - S.cellH * (def.barOffset || 0.48);
      var extras = [];
      if ((z.journalHp || 0) > 0) extras.push([z.journalHp, z.journalMaxHp, '#3888ff', 'HPT']);
      if ((z.helmetHp || 0) > 0) extras.push([z.helmetHp, z.helmetMaxHp, '#2868dd', 'HPT']);
      if ((z.bucketHp || 0) > 0) extras.push([z.bucketHp, z.bucketMaxHp, '#3888ff', 'HPT']);
      if ((z.coneHp || 0) > 0) extras.push([z.coneHp, z.coneMaxHp, '#3888ff', 'HPT']);
      if ((z.sorcierShieldHp || 0) > 0) extras.push([z.sorcierShieldHp, z.sorcierShieldMaxHp, '#9a44ff', 'BLC']);
      if ((z.healerShieldHp || 0) > 0) extras.push([z.healerShieldHp, z.healerShieldMaxHp, '#ee4499', 'BLC']);

      var yCur = baseY - extras.length * 10;
      extras.forEach(function(b) { self._bar(ctx, z.x, yCur, bw, b[0], b[0], b[1], b[2], b[3], S.showHPText); yCur += 10; });
      self._hpBar(ctx, z.x, yCur, bw, z.hp, z.displayHp, z.maxHp, S.showHPText);
    });
  },

  // Projectiles dimensionnés en % de cellH + traînées lumineuses !
  _drawProjectiles: function(ctx, S) {
    var baseR = Math.max(8, S.cellH * 0.115);
    S.projectiles.forEach(function(p) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.type === 'sun_shooter_proj') {
        ctx.fillStyle = 'rgba(255, 220, 60, 0.35)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.3, baseR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        OG.PlantArt.sunOrb(ctx, 0, 0, baseR * 1.05);
      } else if (p.isPufCloud) {
        var rCloud = Math.max(7, S.cellH * 0.095) * (p.rScale || 1);
        ctx.fillStyle = 'rgba(185, 80, 255, ' + Math.max(0.2, p.life / p.maxLife * 0.85) + ')';
        ctx.beginPath(); ctx.arc(0, 0, rCloud, 0, Math.PI * 2); ctx.fill();
      } else if (p.isHeal || p.isHealZ) {
        var hr = baseR * 1.15;
        ctx.fillStyle = p.isHeal ? '#32ee78' : '#ee265a';
        ctx.beginPath(); ctx.arc(0, 0, hr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(0, -hr * 0.55); ctx.lineTo(0, hr * 0.55); ctx.moveTo(-hr * 0.55, 0); ctx.lineTo(hr * 0.55, 0); ctx.stroke();
      } else if (p.isMagic) {
        ctx.fillStyle = p.col || '#cc44ff';
        ctx.beginPath(); ctx.arc(0, 0, baseR * 1.05, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f2ccff'; ctx.lineWidth = 1.8; ctx.stroke();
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
        ctx.beginPath(); ctx.arc(0, 0, baseR * 1.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-baseR * 0.35, -baseR * 0.35, baseR * 0.35, 0, Math.PI * 2); ctx.fill();
      } else {
        // Pois vert généreux + traînée lumineuse
        ctx.fillStyle = 'rgba(120, 255, 80, 0.32)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.3, baseR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#62e028'; ctx.strokeStyle = '#143808'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, baseR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ccff99'; ctx.beginPath(); ctx.arc(-baseR * 0.3, -baseR * 0.3, baseR * 0.32, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });
  },

  // Ondes de choc (Gargantuar Smash, Cherry Bombe, Coup de Tête)
  _drawShockwaves: function(ctx, S) {
    S.shockwaves.forEach(function(sw) {
      var p = 1 - (sw.life / sw.maxLife);
      var rad = sw.maxR * (0.15 + 0.85 * p);
      var alpha = Math.max(0, 1 - p);
      ctx.save();
      ctx.globalAlpha = alpha * 0.30;
      ctx.fillStyle = sw.col;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = sw.col;
      ctx.lineWidth = Math.max(2, (1 - p) * 12);
      ctx.beginPath(); ctx.arc(sw.x, sw.y, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });
  },

  _drawDrops: function(ctx, S) {
    var sunR = Math.max(16, S.cellH * 0.20);
    S.sunDrops.forEach(function(s) {
      if (!s.collected) OG.PlantArt.sunOrb(ctx, s.x, s.y + Math.sin(s.anim || 0) * 3.5, sunR);
    });
    var itemSc = Math.max(1.25, S.cellH / 76);
    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      var bob = Math.sin((it.anim || 0) * 0.08) * 3.5;
      ctx.save();
      ctx.fillStyle = it.type === 'pea_fragment' ? 'rgba(185,117,255,0.38)' : 'rgba(255,212,73,0.38)';
      ctx.beginPath(); ctx.arc(it.x, it.y + bob, 26, 0, Math.PI * 2); ctx.fill();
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
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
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
    var h = 8.5, left = x - w / 2;
    var pct = Math.max(0, Math.min(1, val / Math.max(1, maxVal)));
    var tPct = Math.max(pct, Math.min(1, trailVal / Math.max(1, maxVal)));
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(left, y, w, h);
    if (tPct > pct) {
      ctx.fillStyle = 'rgba(255, 240, 170, 0.85)';
      ctx.fillRect(left, y, w * tPct, h);
    }
    ctx.fillStyle = col;
    ctx.fillRect(left, y, w * pct, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.2;
    ctx.strokeRect(left, y, w, h);
    if (tag) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(tag, left + 2.5, y + 6.8);
    }
    if (showText) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 7.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(val) + '/' + Math.ceil(maxVal), x, y + 6.8);
    }
  }
};

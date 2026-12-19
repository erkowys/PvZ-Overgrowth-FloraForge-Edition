'use strict';
window.PVZ = window.PVZ || {};

PVZ.Renderer = {
  ctx: null,

  setContext: function(ctx) {
    this.ctx = ctx;
  },

  draw: function() {
    var ctx = this.ctx;
    var S = PVZ.State;
    if (!ctx) return;

    ctx.clearRect(0, 0, S.W, S.H);
    var cfg = PVZ.Levels.getConfig(S.currentLevel);
    var isNight = !!cfg.isNight;

    // 1. Fond & Grille
    this._drawBoard(ctx, S, isNight);

    // 2. Hover case
    if (S.hoverCell.r >= 0 && S.hoverCell.c >= 0 && (S.selectedPlant || S.shovelMode || S.heldItem)) {
      ctx.fillStyle = S.shovelMode ? 'rgba(255,100,60,0.25)' : 'rgba(255,255,150,0.24)';
      ctx.fillRect(S.gridOffX + S.hoverCell.c * S.cellW, S.gridOffY + S.hoverCell.r * S.cellH, S.cellW, S.cellH);
    }

    // 3. Plantes
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c];
        if (!pl) continue;
        var cx = PVZ.Engine.cellCX(c), cy = PVZ.Engine.cellCY(r);
        var sc = Math.min(S.cellH / 105, S.cellW / 78);
        PVZ.PlantSprites.draw(ctx, pl.type, cx, cy, sc, pl.frame, {
          hpRatio: pl.hp / pl.maxHp,
          helmetRatio: pl.helmetMaxHpT ? (pl.helmetHpT / pl.helmetMaxHpT) : 1,
          fuseTimer: pl.fuseTimer,
          digesting: pl.digesting,
          biteAnim: pl.biteAnim,
          headbuttAnim: pl.headbuttAnim,
          phase: pl.sunShroomPhase || 1
        });
        this._drawPlantBars(ctx, S, pl, cx, cy);
      }
    }

    // 4. Zones d'aura Zombie Vague
    S.zombies.forEach(function(z) {
      if (z.dead || z.type !== 'wave_zombie') return;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,220,40,' + (0.28 + Math.abs(Math.sin(Date.now() * 0.003)) * 0.28) + ')';
      ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
      var topY = PVZ.Engine.cellCY(Math.max(0, z.row - 1)) - S.cellH / 2;
      ctx.strokeRect(z.x - S.cellW * 4, topY, S.cellW * 4, S.cellH * 3);
      ctx.setLineDash([]);
      ctx.restore();
    });

    // 5. Zombies
    var self = this;
    S.zombies.forEach(function(z) {
      if (z.dead && z.deathProgress >= 1) return;
      self._drawZombie(ctx, S, z);
    });

    // 6. Projectiles
    S.projectiles.forEach(function(p) {
      self._drawProjectile(ctx, p);
    });

    // 7. Soleils
    S.sunDrops.forEach(function(s) {
      if (s.collected) return;
      PVZ.PlantSprites.sunDrop(ctx, s.x, s.y + Math.sin(s.anim || 0) * 3);
    });

    // 8. Objets au sol (Seau, Casque, Fragment Pois)
    S.itemDrops.forEach(function(it) {
      if (it.collected) return;
      var bob = Math.sin((it.anim || 0) * 0.08) * 3;
      ctx.save();
      // Halo lumineux pour visibilité
      var haloCol = it.type === 'pea_fragment' ? 'rgba(180,80,255,0.35)' : 'rgba(255,210,40,0.35)';
      ctx.fillStyle = haloCol;
      ctx.beginPath(); ctx.arc(it.x, it.y + bob, 22, 0, Math.PI * 2); ctx.fill();
      if (it.type === 'bucket') PVZ.PlantSprites.bucketIcon(ctx, it.x, it.y + 8 + bob, 1.15);
      else if (it.type === 'helmet') PVZ.PlantSprites.helmetIcon(ctx, it.x, it.y + 4 + bob, 1.15);
      else if (it.type === 'pea_fragment') PVZ.PlantSprites.peaFragmentIcon(ctx, it.x, it.y + bob, 1.05);
      ctx.restore();
    });

    // 9. Particules
    S.particles.forEach(function(p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / 0.5);
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 10. Textes flottants (DMG Teller)
    if (S.floatTexts.length > 0) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px sans-serif';
      S.floatTexts.forEach(function(t) {
        ctx.globalAlpha = Math.max(0, Math.min(1, t.life * 1.2));
        ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.col;
        ctx.fillText(t.text, t.x, t.y);
      });
      ctx.restore();
    }

    // 11. Overlay Freeze Temps (Mod Menu)
    if (S.timeFrozen) {
      ctx.save();
      ctx.fillStyle = 'rgba(20,80,200,0.18)';
      ctx.fillRect(0, 0, S.W, S.H);
      ctx.strokeStyle = 'rgba(80,180,255,0.75)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, S.W - 6, S.H - 6);
      ctx.restore();
    }
  },

  _drawBoard: function(ctx, S, isNight) {
    var bg = ctx.createLinearGradient(0, S.gridOffY, 0, S.H - S.HUD_BOTTOM);
    if (isNight) {
      bg.addColorStop(0, '#04060e'); bg.addColorStop(1, '#081208');
    } else {
      bg.addColorStop(0, '#b8e880'); bg.addColorStop(1, '#88cc50');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S.W, S.H);

    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
        if (isNight) ctx.fillStyle = ((r + c) % 2 === 0) ? '#182e12' : '#11220b';
        else ctx.fillStyle = ((r + c) % 2 === 0) ? '#78c038' : '#68b028';
        ctx.fillRect(x, y, S.cellW, S.cellH);
      }
    }
  },

  _drawPlantBars: function(ctx, S, pl, cx, cy) {
    var w = S.cellW * 0.66;
    if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
      this._bar(ctx, cx, cy - S.cellH * 0.48, w, pl.helmetHpT, pl.helmetMaxHpT, '#2266dd', 'HPT', S.showHPText);
      this._hpBar(ctx, cx, cy - S.cellH * 0.48 + 10, w, pl.hp, pl.maxHp, S.showHPText);
    } else if (pl.type === 'chomper') {
      var y = cy - S.cellH * 0.56;
      this._hpBar(ctx, cx, y, w, pl.hp, pl.maxHp, S.showHPText);
      var cg = pl.chomperGauge || 0;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(cx - w / 2, y + 9, w, 5);
      ctx.fillStyle = pl.digesting ? '#aa44ff' : '#ee2222';
      ctx.fillRect(cx - w / 2, y + 9, w * cg, 5);
    } else {
      this._hpBar(ctx, cx, cy - S.cellH * 0.48, w, pl.hp, pl.maxHp, S.showHPText);
    }
  },

  _drawZombie: function(ctx, S, z) {
    var zy = PVZ.Engine.cellCY(z.row);
    var bodyRatio = z.dead ? Math.max(0, 1 - z.deathProgress) : 1;
    var sc = Math.min(S.cellH / 88, S.cellW / 66);
    var def = PVZ.Zombies.DATA[z.type] || PVZ.Zombies.DATA.basic;

    // Auras
    if ((z.enraged || z.boostedByVieux) && !z.dead) {
      var g = ctx.createRadialGradient(z.x, zy, 6, z.x, zy, S.cellW * 0.65);
      g.addColorStop(0, 'rgba(255,40,0,0.38)'); g.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, zy, S.cellW * 0.65, 0, Math.PI * 2); ctx.fill();
    }
    if (z.haste && !z.dead) {
      ctx.fillStyle = 'rgba(255,45,45,0.22)';
      ctx.beginPath(); ctx.ellipse(z.x, zy, S.cellW * 0.4, S.cellH * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (z.type === 'healer_zombie' && z.healerAuraActive && !z.dead) {
      ctx.save();
      ctx.fillStyle = 'rgba(60,255,130,0.12)';
      ctx.strokeStyle = 'rgba(40,235,100,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(z.x, zy, S.cellW * 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Sprite
    ctx.save();
    if (z.flicker > 0) { ctx.globalAlpha = 0.45 + Math.random() * 0.45; z.flicker--; }
    if (def.isGargantuar) {
      ctx.translate(z.x, zy + S.cellH * 0.38); ctx.scale(sc * 1.65, sc * 1.65);
    } else {
      ctx.translate(z.x, zy + S.cellH * 0.12); ctx.scale(sc, sc);
    }
    PVZ.ZombieSprites.draw(ctx, z.type, z.frame, bodyRatio, z);
    ctx.restore();

    // Bouclier visuel (Sorcier / Healer)
    if ((z.sorcierShieldHp || 0) > 0 || (z.healerShieldHp || 0) > 0) {
      ctx.save();
      ctx.strokeStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,90,180,0.85)' : 'rgba(180,100,255,0.85)';
      ctx.fillStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,80,160,0.2)' : 'rgba(150,70,255,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(z.x, zy - S.cellH * 0.15, S.cellW * 0.45, S.cellH * 0.48, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Barres HP / HPT / BLC
    var barW = def.isGargantuar ? S.cellW * 1.15 : S.cellW * 0.66;
    var barY = zy - S.cellH * (def.isGargantuar ? 0.65 : 0.46);
    var bars = [];
    if ((z.journalHp || 0) > 0) bars.push([z.journalHp, z.journalMaxHp, '#4488ff', 'HPT']);
    if ((z.helmetHp || 0) > 0) bars.push([z.helmetHp, z.helmetMaxHp, '#2266dd', 'HPT']);
    if ((z.bucketHp || 0) > 0) bars.push([z.bucketHp, z.bucketMaxHp, '#4488ff', 'HPT']);
    if ((z.coneHp || 0) > 0) bars.push([z.coneHp, z.coneMaxHp, '#4488ff', 'HPT']);
    if ((z.sorcierShieldHp || 0) > 0) bars.push([z.sorcierShieldHp, z.sorcierShieldMaxHp, '#8833ee', 'BLC']);
    if ((z.healerShieldHp || 0) > 0) bars.push([z.healerShieldHp, z.healerShieldMaxHp, '#dd3388', 'BLC']);

    var curY = barY - bars.length * 10;
    for (var i = 0; i < bars.length; i++) {
      this._bar(ctx, z.x, curY, barW, bars[i][0], bars[i][1], bars[i][2], bars[i][3], S.showHPText);
      curY += 10;
    }
    this._hpBar(ctx, z.x, curY, barW, z.hp, z.maxHp, S.showHPText);

    if (z.enraged || z.boostedByVieux) {
      ctx.save();
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = z.enraged ? '#ffcc00' : '#ff8822';
      ctx.fillText(z.enraged ? 'ENRAGE' : 'BOOSTE', z.x, barY - bars.length * 10 - 5);
      ctx.restore();
    }
  },

  _drawProjectile: function(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.type === 'sun_shooter_proj') {
      var sg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7);
      sg.addColorStop(0, '#ffff88'); sg.addColorStop(0.5, '#ffcc00'); sg.addColorStop(1, '#ff8800');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    } else if (p.isPufCloud) {
      var a = Math.max(0.15, (p.life / p.maxLife) * 0.75);
      ctx.fillStyle = 'rgba(180,70,255,' + a + ')';
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(240,210,255,' + a + ')';
      ctx.beginPath(); ctx.arc(-p.r * 0.3, -p.r * 0.3, p.r * 0.3, 0, Math.PI * 2); ctx.fill();
    } else if (p.isHeal) {
      ctx.fillStyle = '#33ee77'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
    } else if (p.isHealZ) {
      ctx.fillStyle = '#ee2255'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke();
    } else if (p.isMagic) {
      ctx.fillStyle = p.col || '#cc44ff'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f0ccff'; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (p.isHelmetProj) {
      ctx.rotate(p.rot || 0);
      PVZ.PlantSprites.helmetIcon(ctx, 0, 2, 0.8);
    } else if (p.type === 'strawberry') {
      ctx.rotate(p.rot || 0);
      ctx.fillStyle = '#ee2244'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    } else if (p.type === 'metal_shooter') {
      var mg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 8);
      mg.addColorStop(0, '#dce4ec'); mg.addColorStop(0.5, '#7c8ca0'); mg.addColorStop(1, '#263242');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#40cc20'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#99ff66'; ctx.beginPath(); ctx.arc(-1.8, -1.8, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  _hpBar: function(ctx, x, y, w, hp, maxHp, showText) {
    var pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    var col = pct > 0.5 ? '#40e840' : pct > 0.25 ? '#e8e840' : '#e84040';
    this._bar(ctx, x, y, w, hp, maxHp, col, null, showText);
  },

  _bar: function(ctx, x, y, w, val, maxVal, col, tag, showText) {
    var pct = Math.max(0, Math.min(1, val / Math.max(1, maxVal)));
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - w / 2, y, w, 8);
    ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * pct, 8);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2, y, w, 8);
    if (tag) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(tag, x - w / 2 + 2, y + 6.5);
    }
    if (showText) {
      ctx.fillStyle = '#fff'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(Math.ceil(val) + '/' + Math.ceil(maxVal), x, y + 6.5);
    }
  }
};

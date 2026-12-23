import { State } from './core-state.js';
import { Levels } from './data-levels.js';
import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { PlantArt } from './art-plants.js';
import { ZombieArt } from './art-zombies.js';
import { Engine } from './core-engine.js';

export const Scene = {
  ctx: null,
  _lawnCache: null,
  _lawnCacheKey: '',
  _auraCache: {},
  _spriteCache: {},
  _spriteCacheCount: 0,
  clearSpriteCache: function() {
    this._spriteCache = {};
    this._spriteCacheCount = 0;
  },
  setContext: function(ctx) { this.ctx = ctx; },

  _getPlantSprite: function(id, sc, stateKey, fxSample, rs) {
    var key = 'P|' + id + '|' + Math.round(sc * 100) + '|' + Math.round(rs * 100) + '|' + stateKey;
    if (this._spriteCache[key]) return this._spriteCache[key];
    if (this._spriteCacheCount > 180) this.clearSpriteCache();
    var wBase = 126, hBase = 134, axBase = 48, ayBase = 114;
    var dw = wBase * sc, dh = hBase * sc;
    var cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.ceil(dw * rs));
    cv.height = Math.max(2, Math.ceil(dh * rs));
    var c = cv.getContext('2d');
    c.scale(rs, rs);
    PlantArt.draw(c, id, axBase * sc, ayBase * sc, sc, 0, fxSample || {});
    var entry = { cv: cv, ax: axBase * sc, ay: ayBase * sc, dw: dw, dh: dh };
    this._spriteCache[key] = entry;
    this._spriteCacheCount++;
    return entry;
  },

  _getZombieSprite: function(type, sc, stateKey, zSample, rs) {
    var key = 'Z|' + type + '|' + Math.round(sc * 100) + '|' + Math.round(rs * 100) + '|' + stateKey;
    if (this._spriteCache[key]) return this._spriteCache[key];
    if (this._spriteCacheCount > 180) this.clearSpriteCache();
    var isBoss = (type === 'gargantuar' || type === 'guardian' || type === 'kingpin');
    var wBase = isBoss ? 160 : 120, hBase = isBoss ? 170 : 126;
    var axBase = isBoss ? 86 : 60, ayBase = isBoss ? 150 : 106;
    var dw = wBase * sc, dh = hBase * sc;
    var cv = document.createElement('canvas');
    cv.width = Math.max(2, Math.ceil(dw * rs));
    cv.height = Math.max(2, Math.ceil(dh * rs));
    var c = cv.getContext('2d');
    c.scale(rs, rs);
    c.translate(axBase * sc, ayBase * sc);
    c.scale(sc, sc);
    ZombieArt.draw(c, type, 0, 1, zSample);
    var entry = { cv: cv, ax: axBase * sc, ay: ayBase * sc, dw: dw, dh: dh };
    this._spriteCache[key] = entry;
    this._spriteCacheCount++;
    return entry;
  },

  plantScale: function(S) { return Math.min(S.cellH / 106, S.cellW / 84); },
  zombieScale: function(S) { return Math.min(S.cellH / 98, S.cellW / 78); },
  groundY: function(S, r) { return Engine.cy(r) + S.cellH * 0.34; },

  draw: function() {
    var ctx = this.ctx, S = State;
    if (!ctx) return;
    var rs = S.renderScale || 1;
    ctx.setTransform(rs, 0, 0, rs, 0, 0);
    ctx.clearRect(0, 0, S.W, S.H);

    var cfg = S.eventMode ? Levels.getEventConfig(S.eventMode, S.eventLevelId) : Levels.get(S.levelId);
    var isNight = !!cfg.isNight;
    var isPrison = !!cfg.isPrison;
    var perf = !!S.perfMode;

    ctx.save();
    if (!perf && S.shakeTime > 0) {
      var amp = S.shakeAmp * (S.shakeTime / 0.35);
      ctx.translate((Math.random() - 0.5) * amp * 2, (Math.random() - 0.5) * amp * 2);
    }

    this._drawLawn(ctx, S, isNight, isPrison);
    this._drawAuras(ctx, S);
    this._drawFusionHints(ctx, S);
    this._drawGhostPreview(ctx, S);
    this._drawPlants(ctx, S, isNight);
    if (!perf) this._drawPlantDeaths(ctx, S);
    this._drawZombies(ctx, S);
    this._drawProjectiles(ctx, S);
    if (!perf) this._drawShockwaves(ctx, S);
    this._drawBiteFx(ctx, S);
    this._drawElectricArcs(ctx, S);
    this._drawDrops(ctx, S);
    if (!perf) this._drawDebrisAndParticles(ctx, S);
    this._drawFloatTexts(ctx, S);
    ctx.restore();

    S.flyingSuns.forEach(function(fs) {
      PlantArt.sunOrb(ctx, fs.x, fs.y, Math.max(12, S.cellH * 0.16));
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

  _buildLawnCache: function(S, isNight, isPrison) {
    var isPolice = S.eventMode === 'police';
    var key = S.W + 'x' + S.H + '|' + (isNight ? 1 : 0) + '|' + (isPrison ? 1 : 0) + '|' + (isPolice ? 1 : 0) + '|' + (S.landscapeMode ? 1 : 0) + '|' + Math.round(S.gridOffX) + '|' + Math.round(S.gridOffY);
    if (this._lawnCache && this._lawnCacheKey === key) return;
    if (!this._lawnCache) this._lawnCache = document.createElement('canvas');
    this._lawnCache.width = Math.max(1, S.W);
    this._lawnCache.height = Math.max(1, S.H);
    this._lawnCacheKey = key;

    var ctx = this._lawnCache.getContext('2d');
    var lawnW = S.COLS * S.cellW, lawnH = S.ROWS * S.cellH;
    var px = S.gridOffX - S.PORCH_W;
    var rx = S.gridOffX + lawnW;
    var rightW = S.landscapeMode ? Math.max(40, S.W - S.HUD_BOT - rx) : Math.max(40, S.W - rx);

    if (isPrison) {
      // ── TERRAIN 100% INÉDIT COUR DE PRISON / COMMISSARIAT (ZÉRO RECYCLAGE DES PLAINES !) ──
      ctx.fillStyle = isPolice ? '#131b28' : '#181c22';
      ctx.fillRect(0, 0, S.W, S.H);

      // Dalles en béton armé de cour pénitentiaire + joints + grilles d'évacuation
      for (var r = 0; r < S.ROWS; r++) {
        for (var c = 0; c < S.COLS; c++) {
          var x = S.gridOffX + c * S.cellW, y = S.gridOffY + r * S.cellH;
          var even = (r + c) % 2 === 0;
          ctx.fillStyle = isPolice
            ? (even ? '#485464' : '#3e4856')
            : (even ? '#58606a' : '#4c545e');
          ctx.fillRect(x, y, S.cellW, S.cellH);
          // Joint de dalle béton
          ctx.strokeStyle = 'rgba(14, 18, 24, 0.34)'; ctx.lineWidth = 1.4;
          ctx.strokeRect(x + 0.5, y + 0.5, S.cellW - 1, S.cellH - 1);
          // Fissures subtiles ou grille d'évacuation métallique
          if ((r * 11 + c * 7) % 6 === 0) {
            ctx.strokeStyle = 'rgba(20, 24, 30, 0.42)'; ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x + S.cellW * 0.22, y + S.cellH * 0.25);
            ctx.lineTo(x + S.cellW * 0.34, y + S.cellH * 0.38);
            ctx.lineTo(x + S.cellW * 0.28, y + S.cellH * 0.52);
            ctx.stroke();
          } else if ((r * 5 + c * 9) % 11 === 0) {
            var dx = x + S.cellW * 0.5, dy = y + S.cellH * 0.5;
            ctx.fillStyle = '#252b33'; ctx.fillRect(dx - 11, dy - 7, 22, 14);
            ctx.strokeStyle = '#6c7682'; ctx.lineWidth = 1.4;
            for (var gi = -7; gi <= 7; gi += 4.5) {
              ctx.beginPath(); ctx.moveTo(dx + gi, dy - 6); ctx.lineTo(dx + gi, dy + 6); ctx.stroke();
            }
          }
        }
      }

      // Lignes de sécurité jaunes peintes sur le béton
      ctx.strokeStyle = isPolice ? 'rgba(90, 170, 255, 0.28)' : 'rgba(245, 198, 52, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(S.gridOffX + S.cellW * 3, S.gridOffY); ctx.lineTo(S.gridOffX + S.cellW * 3, S.gridOffY + lawnH);
      ctx.moveTo(S.gridOffX + S.cellW * 6, S.gridOffY); ctx.lineTo(S.gridOffX + S.cellW * 6, S.gridOffY + lawnH);
      ctx.stroke();

      // SAS DE SÉCURITÉ BLINDÉ À GAUCHE (remplace le porche en bois)
      ctx.fillStyle = '#262e38'; ctx.fillRect(px, S.gridOffY, S.PORCH_W, lawnH);
      for (var pr = 0; pr < S.ROWS; pr++) {
        var py = S.gridOffY + pr * S.cellH;
        ctx.strokeStyle = '#12161c'; ctx.lineWidth = 2;
        ctx.strokeRect(px + 2, py + 2, S.PORCH_W - 4, S.cellH - 4);
        // Barreaux d'acier verticaux du sas
        ctx.fillStyle = '#3b4654';
        ctx.fillRect(px + 8, py + 6, 4, S.cellH - 12);
        ctx.fillRect(px + 20, py + 6, 4, S.cellH - 12);
        // Bandeau jaune/noir d'alerte sécurité sur le bord droit du sas
        var stripeX = S.gridOffX - 8;
        ctx.fillStyle = '#e8b824'; ctx.fillRect(stripeX, py, 8, S.cellH);
        ctx.fillStyle = '#161a20';
        for (var sy = py; sy < py + S.cellH; sy += 14) {
          ctx.fillRect(stripeX, sy, 8, 7);
        }
      }

      // PÉRIMÈTRE HAUTE SÉCURITÉ À DROITE (clôture barbelée + porte blindée + mirador)
      ctx.fillStyle = '#2b323c'; ctx.fillRect(rx, S.gridOffY, rightW, lawnH);
      // Bordure béton armé
      ctx.fillStyle = '#7c8692'; ctx.fillRect(rx, S.gridOffY, 9, lawnH);
      // Poteaux de clôture et fils barbelés
      ctx.strokeStyle = '#14181f'; ctx.lineWidth = 2;
      for (var fy = S.gridOffY + 12; fy < S.gridOffY + lawnH; fy += 34) {
        ctx.fillStyle = '#485260'; ctx.fillRect(rx + 12, fy - 4, 6, 10);
        ctx.beginPath(); ctx.moveTo(rx + 15, fy); ctx.lineTo(rx + rightW, fy); ctx.stroke();
      }
      // Grille métallique / porte de prison au centre-droit
      var gateY = S.gridOffY + lawnH * 0.34, gateH = lawnH * 0.32;
      ctx.fillStyle = '#1d242d'; ctx.fillRect(rx + 10, gateY, Math.min(28, rightW - 10), gateH);
      ctx.strokeStyle = isPolice ? '#4898f0' : '#d86e1c'; ctx.lineWidth = 2;
      ctx.strokeRect(rx + 10, gateY, Math.min(28, rightW - 10), gateH);
      return;
    }

    ctx.fillStyle = isNight ? '#070f0c' : '#264d1c';
    ctx.fillRect(0, 0, S.W, S.H);

    for (var r2 = 0; r2 < S.ROWS; r2++) {
      for (var c2 = 0; c2 < S.COLS; c2++) {
        var x2 = S.gridOffX + c2 * S.cellW, y2 = S.gridOffY + r2 * S.cellH;
        var even2 = (r2 + c2) % 2 === 0;
        ctx.fillStyle = isNight ? (even2 ? '#1a3624' : '#152c1d') : (even2 ? '#63b43c' : '#56a332');
        ctx.fillRect(x2, y2, S.cellW, S.cellH);

        ctx.strokeStyle = isNight ? 'rgba(110, 210, 150, 0.13)' : 'rgba(210, 255, 165, 0.19)';
        ctx.lineWidth = 1.4;
        var gx = x2 + S.cellW * 0.24, gy = y2 + S.cellH * 0.78;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 5); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 4); ctx.stroke();
        if ((r2 * 7 + c2 * 13) % 5 === 0) {
          var fx = x2 + S.cellW * 0.76, fy2 = y2 + S.cellH * 0.24;
          ctx.fillStyle = isNight ? 'rgba(140, 240, 210, 0.22)' : 'rgba(255, 245, 175, 0.36)';
          ctx.beginPath(); ctx.arc(fx, fy2, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    var pShad = ctx.createLinearGradient(S.gridOffX, 0, S.gridOffX + 18, 0);
    pShad.addColorStop(0, 'rgba(0,0,0,0.24)'); pShad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pShad; ctx.fillRect(S.gridOffX, S.gridOffY, 18, lawnH);

    var pg = ctx.createLinearGradient(px, 0, S.gridOffX, 0);
    if (isNight) { pg.addColorStop(0, '#1e252e'); pg.addColorStop(1, '#2a333f'); }
    else { pg.addColorStop(0, '#787268'); pg.addColorStop(1, '#948e82'); }
    ctx.fillStyle = pg; ctx.fillRect(px, S.gridOffY, S.PORCH_W, lawnH);

    for (var pr2 = 0; pr2 < S.ROWS; pr2++) {
      var py2 = S.gridOffY + pr2 * S.cellH;
      ctx.strokeStyle = isNight ? '#3a4654' : '#666056'; ctx.lineWidth = 1.8;
      ctx.strokeRect(px + 3, py2 + 3, S.PORCH_W - 6, S.cellH - 6);
      if (pr2 === 2) {
        ctx.fillStyle = isNight ? '#3a2c24' : '#9c6834';
        ctx.fillRect(px + 8, py2 + S.cellH * 0.22, S.PORCH_W - 16, S.cellH * 0.56);
        ctx.strokeStyle = isNight ? '#5c4638' : '#c89254'; ctx.lineWidth = 1.4;
        ctx.strokeRect(px + 11, py2 + S.cellH * 0.27, S.PORCH_W - 22, S.cellH * 0.46);
      }
    }

    if (!isNight) {
      ctx.fillStyle = '#c4baa8'; ctx.fillRect(rx, S.gridOffY, 10, lawnH);
      ctx.strokeStyle = '#8a806e'; ctx.lineWidth = 1.5;
      for (var cy = S.gridOffY; cy < S.gridOffY + lawnH; cy += 26) {
        ctx.beginPath(); ctx.moveTo(rx, cy); ctx.lineTo(rx + 10, cy); ctx.stroke();
      }
      var roadG = ctx.createLinearGradient(rx + 10, 0, S.W, 0);
      roadG.addColorStop(0, '#786e62'); roadG.addColorStop(0.5, '#686058'); roadG.addColorStop(1, '#524c46');
      ctx.fillStyle = roadG; ctx.fillRect(rx + 10, S.gridOffY, rightW, lawnH);
      ctx.strokeStyle = 'rgba(245, 225, 160, 0.35)'; ctx.lineWidth = 3; ctx.setLineDash([16, 18]);
      ctx.beginPath(); ctx.moveTo(rx + Math.min(34, rightW * 0.55), S.gridOffY); ctx.lineTo(rx + Math.min(34, rightW * 0.55), S.gridOffY + lawnH); ctx.stroke();
      ctx.setLineDash([]);
      [[rx + 18, S.gridOffY + 18], [rx + 22, S.gridOffY + lawnH - 22]].forEach(function(b) {
        ctx.fillStyle = '#2c7e22'; ctx.beginPath(); ctx.arc(b[0], b[1], 16, 0, Math.PI * 2); ctx.arc(b[0] + 12, b[1] + 5, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffdf44'; ctx.beginPath(); ctx.arc(b[0] - 4, b[1] - 3, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff6688'; ctx.beginPath(); ctx.arc(b[0] + 8, b[1] + 2, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      var mbx = rx + 6, mby = S.gridOffY + 46;
      ctx.fillStyle = '#5c3a1e'; ctx.fillRect(mbx - 2, mby, 4, 18);
      ctx.fillStyle = '#2d5c9a'; ctx.strokeStyle = '#141812'; ctx.lineWidth = 1.4;
      ctx.fillRect(mbx - 8, mby - 10, 16, 11); ctx.strokeRect(mbx - 8, mby - 10, 16, 11);
      ctx.fillStyle = '#e83030'; ctx.fillRect(mbx + 4, mby - 14, 2.5, 7);
    } else {
      var fG = ctx.createLinearGradient(rx, 0, S.W, 0);
      fG.addColorStop(0, '#12281c'); fG.addColorStop(0.55, '#0b1914'); fG.addColorStop(1, '#050c0a');
      ctx.fillStyle = fG; ctx.fillRect(rx, S.gridOffY, rightW, lawnH);
      for (var sr = 0; sr < S.ROWS; sr++) {
        var sy2 = S.gridOffY + sr * S.cellH + S.cellH * 0.5;
        ctx.fillStyle = '#283834'; ctx.strokeStyle = '#0d1512'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(rx + 14, sy2 + 18, 12, 7, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#286442'; ctx.beginPath(); ctx.ellipse(rx + 12, sy2 + 15, 7, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      }
      var flx = rx + 18, fly = S.gridOffY + 52;
      ctx.fillStyle = '#1b2622'; ctx.fillRect(flx - 2, fly + 6, 4, 22);
      ctx.fillStyle = '#7affcc'; ctx.strokeStyle = '#0c1814'; ctx.lineWidth = 1.5;
      ctx.fillRect(flx - 5, fly - 5, 10, 11); ctx.strokeRect(flx - 5, fly - 5, 10, 11);
    }
  },

  _drawLawn: function(ctx, S, isNight, isPrison) {
    this._buildLawnCache(S, isNight, isPrison);
    ctx.drawImage(this._lawnCache, 0, 0);

    var now = Date.now() * 0.001;
    var lawnW = S.COLS * S.cellW, lawnH = S.ROWS * S.cellH;
    var px = S.gridOffX - S.PORCH_W;
    var rx = S.gridOffX + lawnW;
    var rightW = S.landscapeMode ? Math.max(40, S.W - S.HUD_BOT - rx) : Math.max(40, S.W - rx);

    var nowP = now * 8;
    var dangerRows = [false, false, false, false, false];
    var incomingRows = [false, false, false, false, false];
    var dangerLim = S.gridOffX + S.cellW * 2.1;
    for (var zi = 0; zi < S.zombies.length; zi++) {
      var z = S.zombies[zi];
      if (z.dead) continue;
      if (z.x < dangerLim) dangerRows[z.row] = true;
      if (z.x > rx - 6 && z.x < S.W + 35) incomingRows[z.row] = true;
    }

    var pulseD = 0.28 + 0.32 * Math.abs(Math.sin(nowP));
    for (var pr = 0; pr < S.ROWS; pr++) {
      if (dangerRows[pr]) {
        ctx.fillStyle = 'rgba(255, 45, 45, ' + pulseD.toFixed(2) + ')';
        ctx.fillRect(px, S.gridOffY + pr * S.cellH, S.PORCH_W + S.cellW * 0.35, S.cellH);
      }
      if (incomingRows[pr]) {
        var iy = Engine.cy(pr);
        var ia = 0.45 + 0.45 * Math.abs(Math.sin(now * 7));
        ctx.strokeStyle = isPrison ? ('rgba(255, 130, 50, ' + ia.toFixed(2) + ')') : (isNight ? ('rgba(130, 255, 210, ' + ia.toFixed(2) + ')') : ('rgba(255, 215, 75, ' + ia.toFixed(2) + ')'));
        ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(rx + 12, iy - 10); ctx.lineTo(rx + 2, iy); ctx.lineTo(rx + 12, iy + 10);
        ctx.stroke();
      }
    }

    if (S.perfMode) return;
    if (isPrison) {
      // Projecteur de mirador qui balaye la zone de spawn + gyrophare bleu/rouge en Campagne Police
      var beamY = S.gridOffY + lawnH * (0.5 + Math.sin(now * 1.1) * 0.36);
      ctx.fillStyle = S.eventMode === 'police'
        ? (Math.floor(now * 3) % 2 === 0 ? 'rgba(65, 155, 255, 0.14)' : 'rgba(255, 55, 65, 0.14)')
        : 'rgba(255, 238, 170, 0.10)';
      ctx.beginPath();
      ctx.moveTo(rx + rightW, S.gridOffY + 12);
      ctx.lineTo(rx - S.cellW * 1.1, beamY - 46);
      ctx.lineTo(rx - S.cellW * 1.1, beamY + 46);
      ctx.closePath(); ctx.fill();
    } else if (isNight) {
      var flx = rx + 18, fly = S.gridOffY + 52;
      var flick = 0.85 + Math.sin(now * 5.2) * 0.15;
      ctx.fillStyle = 'rgba(95, 255, 195, 0.18)';
      ctx.beginPath(); ctx.arc(flx, fly, 34 * flick, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(45, 145, 115, ' + (0.14 + Math.sin(now * 1.4) * 0.04).toFixed(2) + ')';
      ctx.fillRect(rx - 10, S.gridOffY, rightW + 10, lawnH);
    }
  },

  _getAuraSprite: function(kind, rad) {
    var rInt = Math.max(24, Math.round(rad));
    var key = kind + '|' + rInt;
    if (this._auraCache[key]) return this._auraCache[key];
    var cv = document.createElement('canvas');
    cv.width = cv.height = rInt * 2 + 4;
    var c = cv.getContext('2d');
    var cx = rInt + 2, cy = rInt + 2;
    var g = c.createRadialGradient(cx, cy, rInt * 0.12, cx, cy, rInt);
    if (kind === 'wave') {
      g.addColorStop(0, 'rgba(255, 200, 40, 0.22)');
      g.addColorStop(0.75, 'rgba(255, 175, 25, 0.10)');
      g.addColorStop(1, 'rgba(255, 160, 0, 0)');
    } else if (kind === 'lantern') {
      g.addColorStop(0, 'rgba(80, 255, 190, 0.22)');
      g.addColorStop(0.7, 'rgba(40, 190, 145, 0.09)');
      g.addColorStop(1, 'rgba(20, 120, 90, 0)');
    } else {
      g.addColorStop(0, 'rgba(60, 255, 130, 0.20)');
      g.addColorStop(1, 'rgba(30, 200, 80, 0.02)');
    }
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, rInt, 0, Math.PI * 2); c.fill();
    this._auraCache[key] = cv;
    return cv;
  },

  _drawAuras: function(ctx, S) {
    var now = Date.now() * 0.001;
    var self = this;

    for (var i = 0; i < S.zombies.length; i++) {
      var z = S.zombies[i];
      if (z.dead) continue;
      var zy = Engine.cy(z.row);
      if (S.perfMode) {
        if (z.type === 'wave_zombie' || z.type === 'lantern_zombie' || (z.type === 'healer_zombie' && z.healerAuraActive)) {
          ctx.strokeStyle = z.type === 'wave_zombie' ? 'rgba(255,210,55,0.55)' : z.type === 'lantern_zombie' ? 'rgba(95,255,200,0.48)' : 'rgba(60,255,130,0.50)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(z.x, zy, S.cellW * (z.type === 'healer_zombie' ? 2.5 : z.type === 'wave_zombie' ? 2.2 : 2.0), 0, Math.PI * 2); ctx.stroke();
        }
        continue;
      }
      if (z.type === 'wave_zombie') {
        var rad = S.cellW * 2.2;
        var sp = self._getAuraSprite('wave', rad);
        ctx.drawImage(sp, z.x - sp.width / 2, zy - sp.height / 2);
        ctx.strokeStyle = 'rgba(255, 210, 55, 0.68)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(z.x, zy, rad, 0, Math.PI * 2); ctx.stroke();
        var p = (now * 0.85) % 1;
        ctx.strokeStyle = 'rgba(255, 235, 110, ' + ((1 - p) * 0.65).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(z.x, zy, rad * p, 0, Math.PI * 2); ctx.stroke();
      } else if (z.type === 'lantern_zombie') {
        var lr2 = S.cellW * 2.0;
        var spL = self._getAuraSprite('lantern', lr2);
        ctx.drawImage(spL, z.x - spL.width / 2, zy - spL.height / 2);
        var lp2 = 0.5 + 0.5 * Math.sin(now * 3.5);
        ctx.strokeStyle = 'rgba(95, 255, 200, ' + (0.42 + lp2 * 0.30).toFixed(2) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(z.x, zy, lr2, 0, Math.PI * 2); ctx.stroke();
      } else if (z.type === 'healer_zombie' && z.healerAuraActive) {
        var hr = S.cellW * 2.5;
        var spH = self._getAuraSprite('healer', hr);
        ctx.drawImage(spH, z.x - spH.width / 2, zy - spH.height / 2);
        var hp = 0.5 + 0.5 * Math.sin(now * 4);
        ctx.strokeStyle = 'rgba(40, 240, 110, ' + (0.45 + hp * 0.35).toFixed(2) + ')';
        ctx.lineWidth = 2.4 + hp;
        ctx.beginPath(); ctx.arc(z.x, zy, hr, 0, Math.PI * 2); ctx.stroke();
      }
    }
  },

  _drawFusionHints: function(ctx, S) {
    if (!S.selectedPlant && !S.heldItem) return;
    var pulse = 0.55 + 0.45 * Math.sin(Date.now() * 0.008);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        var rec = S.heldItem
          ? Plants.findItemRecipe(pl.type, S.heldItem)
          : Plants.findPlantRecipe(pl.type, S.selectedPlant);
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
      var rItem = Plants.findItemRecipe(cur.type, S.heldItem);
      if (rItem) previewId = rItem.result;
    } else if (S.selectedPlant) {
      if (!cur) previewId = S.selectedPlant;
      else {
        var rPl = Plants.findPlantRecipe(cur.type, S.selectedPlant);
        if (rPl) previewId = rPl.result;
      }
    }
    if (!previewId) return;

    var sc = this.plantScale(S);
    var gcx = Engine.cx(c), gcy = Engine.cy(r);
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
      var cells = previewId === 'toxic_berry' ? 5.5 : 3.5;
      var rw = Math.min(lawnEnd - gcx, S.cellW * cells);
      if (rw > 0) {
        ctx.fillStyle = 'rgba(185, 95, 255, 0.17)';
        ctx.strokeStyle = 'rgba(205, 130, 255, 0.70)'; ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.fillRect(gcx, y + 6, rw, S.cellH - 12);
        ctx.strokeRect(gcx, y + 6, rw, S.cellH - 12);
        ctx.setLineDash([]);
      }
    } else if (previewId === 'chomper' || previewId === 'iron_chomper' || previewId === 'carnivore_shooter' || previewId === 'cappuccino') {
      if (previewId === 'carnivore_shooter') {
        var fwC = lawnEnd - gcx;
        if (fwC > 0) {
          ctx.fillStyle = 'rgba(120, 245, 85, 0.11)';
          ctx.strokeStyle = 'rgba(140, 255, 105, 0.58)'; ctx.lineWidth = 1.8;
          ctx.setLineDash([9, 7]);
          ctx.fillRect(gcx, y + 12, fwC, S.cellH - 24);
          ctx.strokeRect(gcx, y + 12, fwC, S.cellH - 24);
          ctx.setLineDash([]);
        }
      }
      var mw = Math.min(lawnEnd - gcx, S.cellW * (previewId === 'iron_chomper' ? 1.38 : 1.28));
      if (mw > 0) {
        ctx.fillStyle = 'rgba(255, 95, 175, 0.19)';
        ctx.strokeStyle = 'rgba(255, 135, 200, 0.75)'; ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.fillRect(gcx, y + 6, mw, S.cellH - 12);
        ctx.strokeRect(gcx, y + 6, mw, S.cellH - 12);
        ctx.setLineDash([]);
      }
    } else if (previewId === 'peashooter' || previewId === 'repeater' || previewId === 'metal_shooter' || previewId === 'strawberry' || previewId === 'sun_shooter' || previewId === 'grenade_shooter' || previewId === 'healer_shooter' || previewId === 'prisoner_shooter' || previewId === 'sheriff_shooter') {
      var fw = lawnEnd - gcx;
      if (fw > 0) {
        var isRed = previewId === 'strawberry' || previewId === 'grenade_shooter';
        var isGold = previewId === 'sun_shooter';
        var isHealS = previewId === 'healer_shooter';
        ctx.fillStyle = isHealS ? 'rgba(75, 255, 165, 0.14)' : isRed ? 'rgba(255, 85, 65, 0.14)' : isGold ? 'rgba(255, 220, 75, 0.14)' : 'rgba(120, 245, 85, 0.13)';
        ctx.strokeStyle = isHealS ? 'rgba(105, 255, 185, 0.70)' : isRed ? 'rgba(255, 115, 85, 0.68)' : isGold ? 'rgba(255, 225, 95, 0.68)' : 'rgba(140, 255, 105, 0.65)';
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
    PlantArt.draw(ctx, previewId, gcx, this.groundY(S, r), sc, 0, {});
    ctx.restore();
  },

  _drawPlants: function(ctx, S, isNight) {
    var sc = this.plantScale(S);
    for (var r = 0; r < S.ROWS; r++) {
      for (var c = 0; c < S.COLS; c++) {
        var pl = S.grid[r][c]; if (!pl) continue;
        var cx = Engine.cx(c), baseY = this.groundY(S, r);
        var def = Plants.DATA[pl.type];

        if (isNight && (pl.type === 'puf_shroom' || pl.type === 'sun_shroom')) {
          ctx.fillStyle = pl.type === 'sun_shroom' ? 'rgba(255,215,70,0.14)' : 'rgba(195,105,255,0.14)';
          ctx.beginPath(); ctx.arc(cx, baseY - sc * 20, S.cellW * 0.56, 0, Math.PI * 2); ctx.fill();
        }

        // QoL #5 : Surlignage rouge pulsant si la plante est en danger (<30% HP)
        if (pl.hp > 0 && pl.hp / pl.maxHp < 0.30) {
          var dPulse = 0.35 + 0.45 * Math.abs(Math.sin(Date.now() * 0.01));
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 55, 55, ' + dPulse.toFixed(2) + ')';
          ctx.lineWidth = 2.8;
          ctx.strokeRect(S.gridOffX + c * S.cellW + 4, S.gridOffY + r * S.cellH + 4, S.cellW - 8, S.cellH - 8);
          ctx.restore();
        }
        // Effet visuel Étourdissement (Riot Zombie Flash Grenade)
        if ((pl.stunTimer || 0) > 0) {
          ctx.fillStyle = 'rgba(255, 245, 160, 0.28)';
          ctx.beginPath(); ctx.arc(cx, baseY - sc * 30, S.cellW * 0.36, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff080'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(cx, baseY - sc * 58, sc * 15, sc * 5, 0, 0, Math.PI * 2); ctx.stroke();
        }
        // Effet visuel Spore Zombie : aura violette de ralentissement
        if ((pl.sporeSlowTimer || 0) > 0) {
          ctx.fillStyle = 'rgba(180, 70, 255, 0.22)';
          ctx.beginPath(); ctx.arc(cx, baseY - sc * 24, S.cellW * 0.38, 0, Math.PI * 2); ctx.fill();
        }
        var pFx = {
          hpRatio: pl.hp / pl.maxHp,
          helmetRatio: pl.helmetMaxHpT ? pl.helmetHpT / pl.helmetMaxHpT : 1,
          fuseTimer: pl.fuseTimer,
          digesting: pl.digesting,
          biteAnim: pl.biteAnim,
          swallowAnim: pl.swallowAnim || 0,
          digestRatio: pl.digestMax ? (pl.digestTimer / pl.digestMax) : 0,
          headbuttAnim: pl.headbuttAnim,
          phase: pl.sunShroomPhase || 1,
          recoil: pl.recoil || 0,
          pop: pl.pop || 0,
          healFlash: pl.healFlash || 0,
          shotCount: pl.shotCount || 0,
          shieldHp: pl.shieldHp,
          shieldMaxHp: pl.shieldMaxHp,
          ammo: pl.ammo,
          reloadTimer: pl.reloadTimer || 0,
          electrified: pl.electrifiedTimer || 0
        };
        if (S.perfMode && pl.type !== 'cherry_bomb') {
          var pKey = (pl.type === 'wallnut' || pl.type === 'guard_nut') ? (pFx.hpRatio < 0.33 ? '2' : pFx.hpRatio < 0.66 ? '1' : '0')
            : pl.type === 'rugby_nut' ? (pFx.helmetRatio > 0 ? '1' : '0')
            : pl.type === 'sun_shroom' ? String(pFx.phase)
            : (pl.type === 'chomper' || pl.type === 'iron_chomper' || pl.type === 'carnivore_shooter') ? (pl.digesting ? 'd' : 'i')
            : pl.type === 'cappuccino' ? ((pl.shieldHp || 0) > 0 ? 's' : 'n')
            : pl.type === 'sheriff_shooter' ? ((pl.reloadTimer || 0) > 0 ? 'r' : ('a' + (pl.ammo !== undefined ? pl.ammo : 6)))
            : pl.type === 'prisoner_shooter' ? ((pl.shotCount || 0) === 4 ? 'c' : 'n')
            : '0';
          var pSp = this._getPlantSprite(pl.type, sc, pKey, {
            hpRatio: pKey === '2' ? 0.2 : pKey === '1' ? 0.5 : 1,
            helmetRatio: pFx.helmetRatio > 0 ? 1 : 0,
            digesting: !!pl.digesting,
            phase: pFx.phase,
            shotCount: (pl.shotCount || 0) === 4 ? 4 : 0,
            shieldHp: (pl.shieldHp || 0) > 0 ? (pl.shieldMaxHp || 260) : 0,
            shieldMaxHp: pl.shieldMaxHp || 260,
            ammo: pl.ammo,
            reloadTimer: (pl.reloadTimer || 0) > 0 ? 1700 : 0
          }, S.renderScale || 1);
          var recOff = (pl.recoil || 0) * 3.5;
          ctx.drawImage(pSp.cv, cx - pSp.ax - recOff, baseY - pSp.ay, pSp.dw, pSp.dh);
          if ((pl.electrifiedTimer || 0) > 0) {
            ctx.strokeStyle = '#7ef6ff'; ctx.lineWidth = 2.2;
            ctx.strokeRect(cx - S.cellW * 0.32, baseY - sc * 52, S.cellW * 0.64, sc * 52);
          }
        } else {
          PlantArt.draw(ctx, pl.type, cx, baseY, sc, pl.frame, pFx);
        }

        // Position exacte AU-DESSUS du sommet réel du sprite
        var bw = Math.max(66, S.cellW * 0.72);
        var spriteTop = baseY - (def.topPx || 64) * sc;
        var topY = Math.max(S.gridOffY + 4, spriteTop - 16);

        if (pl.type === 'rugby_nut' && (pl.helmetHpT || 0) > 0) {
          this._bar(ctx, cx, Math.max(S.gridOffY + 2, topY - 15), bw, pl.helmetHpT, pl.helmetHpT, pl.helmetMaxHpT, '#3282ff', 'HPT', S.showHPText);
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        } else if (pl.type === 'cappuccino' && (pl.shieldHp || 0) > 0) {
          this._bar(ctx, cx, Math.max(S.gridOffY + 2, topY - 15), bw, pl.shieldHp, pl.shieldHp, pl.shieldMaxHp, '#c88c48', 'BLC', S.showHPText);
          this._hpBar(ctx, cx, topY, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
        } else if (pl.type === 'sheriff_shooter' && (pl.reloadTimer || 0) > 0) {
          this._hpBar(ctx, cx, topY - 8, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
          var rPct = 1 - Math.max(0, Math.min(1, pl.reloadTimer / 3400));
          ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(cx - bw / 2, topY + 8, bw, 6);
          ctx.fillStyle = '#ffd449'; ctx.fillRect(cx - bw / 2, topY + 8, bw * rPct, 6);
        } else if (pl.type === 'chomper' || pl.type === 'iron_chomper' || pl.type === 'carnivore_shooter') {
          this._hpBar(ctx, cx, topY - 6, bw, pl.hp, pl.displayHp, pl.maxHp, S.showHPText);
          var gY = topY + 10;
          var gPct = pl.digesting
            ? Math.max(0, Math.min(1, (pl.digestTimer || 0) / Math.max(1, pl.digestMax || 15000)))
            : Math.max(0, Math.min(1, pl.chomperGauge || 0));
          ctx.fillStyle = 'rgba(0,0,0,0.78)';
          ctx.fillRect(cx - bw / 2, gY, bw, 7);
          ctx.fillStyle = pl.digesting ? '#ff4d6d' : '#ff2a2a';
          ctx.fillRect(cx - bw / 2, gY, bw * gPct, 7);
          ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 1.2;
          ctx.strokeRect(cx - bw / 2, gY, bw, 7);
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
      if (z.dead && (S.perfMode || z.deathProgress >= 1)) return;
      var baseY = self.groundY(S, z.row);
      var zy = Engine.cy(z.row);
      var def = Zombies.DATA[z.type] || Zombies.DATA.basic;

      if (!S.perfMode && z.encouraged && !z.dead) {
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

      if ((z.poisonTimer || 0) > 0 && !z.dead) {
        if (S.perfMode) {
          ctx.fillStyle = 'rgba(155, 255, 85, 0.20)';
          ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 28, S.cellW * 0.30, S.cellH * 0.32, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          var pt = Date.now() * 0.006;
          ctx.fillStyle = 'rgba(155, 60, 225, 0.18)';
          ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 30, S.cellW * 0.40, S.cellH * 0.42, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(135, 255, 70, 0.16)';
          ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 30, S.cellW * 0.26, S.cellH * 0.28, 0, 0, Math.PI * 2); ctx.fill();
          for (var pb = 0; pb < 3; pb++) {
            var progP = (pt + pb * 0.33) % 1;
            var bxP = z.x + Math.sin(pt * 2.5 + pb * 2.1) * 13;
            var byP = baseY - sc * 10 - progP * sc * 46;
            ctx.fillStyle = pb % 2 === 0 ? ('rgba(150, 255, 85, ' + ((1 - progP) * 0.86).toFixed(2) + ')') : ('rgba(205, 110, 255, ' + ((1 - progP) * 0.82).toFixed(2) + ')');
            ctx.beginPath(); ctx.arc(bxP, byP, 2.6 + (1 - progP) * 2.0, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      if (S.perfMode && !(z.type === 'gargantuar' && (z.gargSmashAnim || 0) > 0)) {
        var zKey = ((z.coneHp || 0) > 0 ? 'c' : '') + ((z.bucketHp || 0) > 0 ? 'b' : '') +
          ((z.helmetHp || 0) > 0 ? 'h' : '') + ((z.journalHp || 0) > 0 ? 'j' : '') +
          ((z.shieldHp || 0) > 0 ? 's' : '') + (z.enraged ? 'e' : '') +
          (z.sonnambulAwake ? 'w' : '') + (z.gargPhase === 2 ? '2' : '') +
          ((z.reloadTimer || 0) > 0 ? 'r' : '') + (z.eating ? 'a' : 'm');
        var zSp = self._getZombieSprite(z.type, sc, zKey, {
          coneHp: (z.coneHp || 0) > 0 ? (z.coneMaxHp || 350) : 0, coneMaxHp: z.coneMaxHp || 350,
          bucketHp: (z.bucketHp || 0) > 0 ? (z.bucketMaxHp || 800) : 0, bucketMaxHp: z.bucketMaxHp || 800,
          helmetHp: (z.helmetHp || 0) > 0 ? (z.helmetMaxHp || 1150) : 0, helmetMaxHp: z.helmetMaxHp || 1150,
          journalHp: (z.journalHp || 0) > 0 ? (z.journalMaxHp || 360) : 0, journalMaxHp: z.journalMaxHp || 360,
          shieldHp: (z.shieldHp || 0) > 0 ? (z.shieldMaxHp || 1000) : 0, shieldMaxHp: z.shieldMaxHp || 1000,
          enraged: !!z.enraged, sonnambulAwake: !!z.sonnambulAwake, gargPhase: z.gargPhase || 1,
          reloadTimer: (z.reloadTimer || 0) > 0 ? 1000 : 0, eating: !!z.eating, hitFlash: 0, dead: false
        }, S.renderScale || 1);
        var zBob = z.eating ? 0 : -Math.abs(Math.sin(z.frame * 0.72)) * 2.5 * sc;
        ctx.drawImage(zSp.cv, z.x - zSp.ax, baseY - zSp.ay + zBob, zSp.dw, zSp.dh);
      } else {
        ctx.save();
        ctx.translate(z.x, baseY);
        ctx.scale(sc, sc);
        ZombieArt.draw(ctx, z.type, z.frame, z.dead ? Math.max(0, 1 - z.deathProgress) : 1, z);
        ctx.restore();
      }

      if ((z.sorcierShieldHp || 0) > 0 || (z.healerShieldHp || 0) > 0) {
        ctx.save();
        ctx.strokeStyle = (z.healerShieldHp || 0) > 0 ? '#ff66bb' : '#b975ff';
        ctx.fillStyle = (z.healerShieldHp || 0) > 0 ? 'rgba(255,90,180,0.18)' : 'rgba(165,90,255,0.18)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(z.x, baseY - sc * 32, S.cellW * 0.38, S.cellH * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Position exacte AU-DESSUS du sommet réel du zombie (y compris cône/seau/chapeau/Gargantuar)
      var bw = (def.isGargantuar || def.isGuardian || def.isKingpin) ? Math.max(105, S.cellW * 1.15) : Math.max(66, S.cellW * 0.72);
      var spriteTop = baseY - (def.topPx || 68) * sc;
      var extras = [];
      if ((z.journalHp || 0) > 0) extras.push([z.journalHp, z.journalMaxHp, '#3888ff', 'HPT']);
      if ((z.helmetHp || 0) > 0) extras.push([z.helmetHp, z.helmetMaxHp, '#2868dd', 'HPT']);
      if ((z.bucketHp || 0) > 0) extras.push([z.bucketHp, z.bucketMaxHp, '#3888ff', 'HPT']);
      if ((z.coneHp || 0) > 0) extras.push([z.coneHp, z.coneMaxHp, '#3888ff', 'HPT']);
      if ((z.shieldHp || 0) > 0) extras.push([z.shieldHp, z.shieldMaxHp, '#4898f0', 'BLC']);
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
    ctx.globalAlpha = 0.28; ctx.fillStyle = cMid;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = cMid; ctx.beginPath(); ctx.arc(0, 0, r * 1.05 * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = cCore; ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.15, r * 0.62, 0, Math.PI * 2); ctx.fill();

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
    if (S.perfMode) {
      for (var pi = 0; pi < S.projectiles.length; pi++) {
        var p = S.projectiles[pi];
        ctx.fillStyle = p.isToxicGas ? 'rgba(175, 70, 245, 0.42)'
          : p.type === 'iron_ball' ? '#626e7a'
          : p.type === 'prisoner_pea' ? '#1e6e16'
          : p.type === 'sheriff_bullet' ? '#ffe055'
          : p.type === 'police_bullet' ? '#ff9944'
          : p.type === 'flash_grenade' ? '#fff488'
          : p.type === 'wreck_ball' ? '#586472'
          : p.type === 'grenade_proj' ? '#d41834'
          : (p.type === 'healer_proj' || p.isHeal) ? '#38ec88'
          : p.type === 'sun_shooter_proj' ? '#ffd449'
          : p.isHealZ ? '#ff3366'
          : p.isMagic ? (p.col || '#bb44ff')
          : p.type === 'strawberry' ? '#ee2448'
          : p.type === 'metal_shooter' ? '#9aaabc'
          : '#62e028';
        var pr = p.isToxicGas ? baseR * 1.9 : (p.type === 'iron_ball' || p.isHeal) ? baseR * 1.3 : baseR;
        ctx.beginPath(); ctx.arc(p.x, p.y, pr, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    S.projectiles.forEach(function(p) {
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.type === 'iron_ball') {
        var ibR = baseR * 1.42;
        ctx.fillStyle = 'rgba(40, 50, 60, 0.35)';
        ctx.beginPath(); ctx.ellipse(-ibR * 1.1, 0, ibR * 1.2, ibR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.rotate((Date.now() * 0.015) % 6.28);
        ctx.fillStyle = '#5c6874'; ctx.strokeStyle = '#141812'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, ibR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8d6e4'; ctx.beginPath(); ctx.arc(-ibR * 0.32, -ibR * 0.32, ibR * 0.30, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'prisoner_pea') {
        ctx.fillStyle = 'rgba(20, 95, 20, 0.35)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.25, baseR * 0.52, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e6e16'; ctx.strokeStyle = '#092408'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, baseR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5cd448'; ctx.beginPath(); ctx.arc(-baseR * 0.3, -baseR * 0.3, baseR * 0.30, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'sheriff_bullet') {
        ctx.fillStyle = 'rgba(255, 215, 70, 0.45)';
        ctx.fillRect(-baseR * 2.2, -3, baseR * 2.2, 6);
        ctx.fillStyle = '#ffe055'; ctx.strokeStyle = '#4a2c04'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, baseR * 1.15, baseR * 0.52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.type === 'police_bullet') {
        ctx.fillStyle = 'rgba(255, 110, 50, 0.45)';
        ctx.fillRect(0, -2.5, baseR * 1.8, 5);
        ctx.fillStyle = '#ff9944'; ctx.strokeStyle = '#381004'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, baseR * 0.95, baseR * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (p.type === 'flash_grenade') {
        ctx.rotate((Date.now() * 0.015) % 6.28);
        ctx.fillStyle = '#ffd844'; ctx.strokeStyle = '#181c22'; ctx.lineWidth = 1.8;
        ctx.fillRect(-baseR * 0.65, -baseR * 0.95, baseR * 1.3, baseR * 1.9);
        ctx.strokeRect(-baseR * 0.65, -baseR * 0.95, baseR * 1.3, baseR * 1.9);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, baseR * 0.42, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'wreck_ball') {
        var wbR = baseR * 1.75;
        ctx.rotate((Date.now() * 0.014) % 6.28);
        ctx.fillStyle = '#485460'; ctx.strokeStyle = '#12161c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, wbR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8d6e4'; ctx.beginPath(); ctx.arc(-wbR * 0.32, -wbR * 0.32, wbR * 0.28, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'grenade_proj') {
        var grR = baseR * 1.20;
        ctx.fillStyle = 'rgba(255, 55, 85, 0.34)';
        ctx.beginPath(); ctx.ellipse(-grR * 1.2, 0, grR * 1.35, grR * 0.56, 0, 0, Math.PI * 2); ctx.fill();
        ctx.rotate((Date.now() * 0.011) % 6.28);
        // Fruit grenade rubis avec petite couronne dentelée
        ctx.fillStyle = '#b8142c'; ctx.strokeStyle = '#141812'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-4, -grR + 1); ctx.lineTo(-5, -grR - 5); ctx.lineTo(0, -grR - 2); ctx.lineTo(5, -grR - 5); ctx.lineTo(4, -grR + 1);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d41834';
        ctx.beginPath(); ctx.arc(0, 0, grR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff7890';
        ctx.beginPath(); ctx.arc(-grR * 0.32, -grR * 0.30, grR * 0.32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe678';
        ctx.beginPath(); ctx.arc(grR * 0.28, grR * 0.22, 1.8, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'healer_proj') {
        var hlR = baseR * 1.24;
        ctx.fillStyle = 'rgba(80, 255, 165, 0.24)'; ctx.beginPath(); ctx.arc(0, 0, hlR * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38ec88'; ctx.strokeStyle = '#b4ffd8'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, hlR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, -hlR * 0.5); ctx.lineTo(0, hlR * 0.5); ctx.moveTo(-hlR * 0.5, 0); ctx.lineTo(hlR * 0.5, 0); ctx.stroke();
      } else if (p.type === 'sun_shooter_proj') {
        ctx.fillStyle = 'rgba(255, 220, 60, 0.35)';
        ctx.beginPath(); ctx.ellipse(-baseR * 1.2, 0, baseR * 1.3, baseR * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        PlantArt.sunOrb(ctx, 0, 0, baseR * 1.05);
      } else if (p.isToxicGas) {
        // Vrai nuage de gaz toxique diffus (brume vaporeuse façon PvZ Puff-Shroom, zéro contours durs)
        var prog = Math.max(0, Math.min(1, (p.x - p.startX) / Math.max(1, p.maxDist)));
        var spread = 0.72 + prog * 0.75; // le gaz s'étale progressivement dans l'air
        var fade = prog > 0.72 ? Math.max(0, 1 - (prog - 0.72) / 0.28) : 1;
        var rGas = Math.max(16, S.cellH * 0.21) * spread;
        var tG = Date.now() * 0.008 + (p.seed || 0);
        ctx.globalAlpha = fade * 0.92;

        // Nappes de vapeur légères sans gradient par frame (fluide même avec 15 nuages)
        var s1 = Math.sin(tG) * 4, c1 = Math.cos(tG * 1.2) * 4.5;
        ctx.fillStyle = 'rgba(130, 35, 200, 0.22)';
        ctx.beginPath(); ctx.arc(-rGas * 0.72, s1, rGas * 1.02, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(175, 70, 245, 0.28)';
        ctx.beginPath(); ctx.arc(-rGas * 0.18, c1, rGas * 1.12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(218, 130, 255, 0.30)';
        ctx.beginPath(); ctx.arc(rGas * 0.22, -s1 * 0.8, rGas * 0.76, 0, Math.PI * 2); ctx.fill();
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
        ctx.fillStyle = 'rgba(60, 255, 140, 0.24)'; ctx.beginPath(); ctx.arc(0, 0, hr * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2ee878'; ctx.strokeStyle = '#b0ffd0'; ctx.lineWidth = 2;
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
        PlantArt.itemIcon(ctx, 'helmet', 0, 0, Math.max(0.95, S.cellH / 88));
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

  _drawBiteFx: function(ctx, S) {
    if (!S.biteFx || !S.biteFx.length) return;
    S.biteFx.forEach(function(b) {
      var p = 1 - (b.life / b.maxLife); // 0 -> 1
      var isRed = !!b.metal; // Chomper de base = TOUT BLANC ; Iron Chomper = TOUT ROUGE
      var snap = p < 0.36 ? (p / 0.36) : 1;
      var easeSnap = snap * snap;
      var gap = (1 - easeSnap) * (b.big ? 30 : 22);
      var alpha = p > 0.54 ? Math.max(0, 1 - (p - 0.54) / 0.46) : 1;
      var baseSc = isRed
        ? (b.big ? 2.48 : 1.88)
        : (b.big ? 1.98 : 1.42);
      var sc = baseSc * (p >= 0.36 && p < 0.54 ? 1.12 : 1.0);

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(sc, sc);
      ctx.globalAlpha = alpha;

      // Flash d'impact à l'instant exact du claquement des dents
      if (p >= 0.32 && p <= 0.72) {
        var fp = (p - 0.32) / 0.40;
        ctx.fillStyle = isRed
          ? ('rgba(255, 38, 48, ' + (0.45 * (1 - fp)).toFixed(2) + ')')
          : ('rgba(255, 255, 255, ' + (0.48 * (1 - fp)).toFixed(2) + ')');
        ctx.beginPath(); ctx.arc(0, 0, 40 * (0.5 + fp * 0.75), 0, Math.PI * 2); ctx.fill();
      }

      var drawJaw = function(dir) {
        ctx.save();
        ctx.translate(0, dir * (gap + 3));
        ctx.fillStyle = isRed ? '#ff2438' : '#f8fbff';
        ctx.strokeStyle = isRed ? '#3a0208' : '#1e2836';
        ctx.lineWidth = isRed ? 2.4 : 2.2;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-26, dir * 13);
        ctx.quadraticCurveTo(0, dir * 24, 26, dir * 13);
        ctx.lineTo(24, dir * 4);
        ctx.lineTo(18, -dir * 9);
        ctx.lineTo(12, dir * 3);
        ctx.lineTo(6, -dir * 11);
        ctx.lineTo(0, dir * 2);
        ctx.lineTo(-6, -dir * 11);
        ctx.lineTo(-12, dir * 3);
        ctx.lineTo(-18, -dir * 9);
        ctx.lineTo(-24, dir * 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Reflet brillant sur les crocs
        ctx.fillStyle = isRed ? 'rgba(255, 220, 220, 0.75)' : 'rgba(200, 232, 255, 0.85)';
        [-18, -6, 6, 18].forEach(function(tx) {
          ctx.beginPath();
          ctx.moveTo(tx - 2, dir * 1);
          ctx.lineTo(tx, -dir * 7.5);
          ctx.lineTo(tx + 2, dir * 1);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      };

      drawJaw(-1);
      drawJaw(1);
      ctx.restore();
    });
  },

  _drawPlantDeaths: function(ctx, S) {
    if (!S.plantDeaths || !S.plantDeaths.length) return;
    S.plantDeaths.forEach(function(pd) {
      var p = 1 - (pd.life / pd.maxLife);
      PlantArt.draw(ctx, pd.type, pd.x, pd.y, pd.sc, 0, { deathP: p });
    });
  },

  _drawElectricArcs: function(ctx, S) {
    if (!S.electricArcs || !S.electricArcs.length) return;
    S.electricArcs.forEach(function(a) {
      var alpha = Math.max(0, a.life / a.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#6cf4ff'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(a.x1, a.y1);
      for (var i = 1; i <= 5; i++) {
        var u = i / 6;
        var mx = a.x1 + (a.x2 - a.x1) * u;
        var my = a.y1 + (a.y2 - a.y1) * u + (Math.random() - 0.5) * 18;
        ctx.lineTo(mx, my);
      }
      ctx.lineTo(a.x2, a.y2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke();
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
      PlantArt.sunOrb(ctx, s.x, s.y + Math.sin(s.anim || 0) * 3.5, sunR);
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
      PlantArt.itemIcon(ctx, it.type, it.x, it.y + bob, itemSc);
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

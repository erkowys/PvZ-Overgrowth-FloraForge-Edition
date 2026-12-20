import { State } from './core-state.js';
import { Levels } from './data-levels.js';
import { Plants } from './data-plants.js';
import { Audio } from './core-audio.js';
import { PlantArt } from './art-plants.js';
import { UI } from './ui-screens.js';

export const WorldMap = {
  cv: null, ctx: null, w: 0, h: 0, worldW: 2500,
  camX: 0, targetCamX: 0,
  rafId: null, t: 0, _bound: false,
  hoverIdx: -1,
  _dragging: false, _dragStartX: 0, _dragCamStart: 0, _dragMoved: false,
  _scrollBarRect: null,

  DECO: {
    plains: [
      { idx: 0, plant: 'cherry_bomb', label: 'Cherry Bomb', ox: 0, oy: -58 },
      { idx: 1, plant: 'strawberry',  label: 'Strawberry',  ox: 0, oy: -58 },
      { idx: 3, plant: 'wallnut',     label: 'Wall-Nut',    ox: 0, oy: -58 },
      { idx: 4, plant: 'chomper',     label: 'Chomper',     ox: 0, oy: -62 },
      { idx: 6, plant: 'eggplant',    label: 'Eggplant',    ox: 0, oy: -60 }
    ],
    dark_forest: [
      { idx: 0, plant: 'puf_shroom',  label: 'Puff-Shroom', ox: 0, oy: -56 },
      { idx: 1, plant: 'sun_shroom',  label: 'Sun-Shroom',  ox: 0, oy: -56 }
    ]
  },

  open: function(actId) {
    State.actId = actId || 'plains';
    UI.showScreen('screen-worldmap');
    document.getElementById('wmTitle').textContent =
      actId === 'dark_forest' ? 'Act 2 — Dark Forest' : 'Act 1 — Sunny Plains';
    document.getElementById('wmTooltip').style.display = 'none';
    this.cv = document.getElementById('worldMapCanvas');
    this.ctx = this.cv.getContext('2d');
    this.resize();
    this.focusCurrent(true);

    if (!this._bound) {
      this._bound = true;
      this._bindEvents();
    }
    this.stop();
    var self = this;
    function loop() {
      self.t++;
      self.camX += (self.targetCamX - self.camX) * 0.14;
      self.draw();
      self.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  focusCurrent: function(instant) {
    var dark = State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 15 : 10;
    var curLvl = Math.max(1 + off, Math.min(maxP, State.unlockedLevels));
    var pCur = this._worldPos(curLvl - 1 - off);
    this.targetCamX = this._clampCam(pCur.x - this.w * 0.45);
    if (instant) this.camX = this.targetCamX;
    else Audio.click();
    document.getElementById('wmTooltip').style.display = 'none';
  },

  _bindEvents: function() {
    var self = this, cv = this.cv;
    cv.addEventListener('mousedown', function(e) {
      // QoL : barre de scroll cliquable pour téléporter la caméra
      var r = cv.getBoundingClientRect();
      var sx = e.clientX - r.left, sy = e.clientY - r.top;
      if (self._hitScrollBar(sx, sy)) {
        self._dragMoved = true;
        return;
      }
      self._dragging = true; self._dragMoved = false;
      self._dragStartX = e.clientX; self._dragCamStart = self.targetCamX;
      cv.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', function(e) {
      if (self._dragging) {
        var dx = e.clientX - self._dragStartX;
        if (Math.abs(dx) > 6) {
          self._dragMoved = true;
          document.getElementById('wmTooltip').style.display = 'none';
        }
        self.targetCamX = self._clampCam(self._dragCamStart - dx);
        return;
      }
      if (!document.getElementById('screen-worldmap').classList.contains('active')) return;
      var r = cv.getBoundingClientRect();
      var sx = e.clientX - r.left, sy = e.clientY - r.top;
      var wx = sx + self.camX, wy = sy;
      var hit = -1;
      for (var i = 0; i < 10; i++) {
        var p = self._worldPos(i);
        if (Math.hypot(wx - p.x, wy - p.y) <= 38) { hit = i; break; }
      }
      self.hoverIdx = hit;
      var onBar = self._scrollBarRect && sx >= self._scrollBarRect.x && sx <= self._scrollBarRect.x + self._scrollBarRect.w && sy >= self._scrollBarRect.y - 10 && sy <= self._scrollBarRect.y + self._scrollBarRect.h + 10;
      cv.style.cursor = (hit >= 0 || onBar) ? 'pointer' : 'grab';
    });
    window.addEventListener('mouseup', function() {
      if (!self._dragging) return;
      self._dragging = false;
      cv.style.cursor = 'grab';
    });
    cv.addEventListener('wheel', function(e) {
      e.preventDefault();
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      self.targetCamX = self._clampCam(self.targetCamX + delta * 1.15);
      document.getElementById('wmTooltip').style.display = 'none';
    }, { passive: false });
    cv.addEventListener('touchstart', function(e) {
      var s = e.touches[0];
      self._dragging = true; self._dragMoved = false;
      self._dragStartX = s.clientX; self._dragCamStart = self.targetCamX;
    }, { passive: true });
    cv.addEventListener('touchmove', function(e) {
      if (!self._dragging) return;
      var dx = e.touches[0].clientX - self._dragStartX;
      if (Math.abs(dx) > 6) {
        self._dragMoved = true;
        document.getElementById('wmTooltip').style.display = 'none';
      }
      self.targetCamX = self._clampCam(self._dragCamStart - dx);
    }, { passive: true });
    cv.addEventListener('touchend', function() { self._dragging = false; });
    cv.addEventListener('click', function(e) {
      if (self._dragMoved) return;
      self._onClick(e);
    });
    window.addEventListener('keydown', function(e) {
      if (!document.getElementById('screen-worldmap').classList.contains('active')) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        self.targetCamX = self._clampCam(self.targetCamX + 190);
        document.getElementById('wmTooltip').style.display = 'none';
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'q' || e.key === 'Q') {
        self.targetCamX = self._clampCam(self.targetCamX - 190);
        document.getElementById('wmTooltip').style.display = 'none';
      } else if (e.key === 'Enter' && State.selectedMapLevel && document.getElementById('wmTooltip').style.display === 'block') {
        UI.openPickFromMap();
      }
    });
  },

  _hitScrollBar: function(sx, sy) {
    var b = this._scrollBarRect;
    if (!b) return false;
    if (sx >= b.x - 10 && sx <= b.x + b.w + 10 && sy >= b.y - 12 && sy <= b.y + b.h + 12) {
      var u = Math.max(0, Math.min(1, (sx - b.x) / Math.max(1, b.w)));
      this.targetCamX = this._clampCam(u * Math.max(0, this.worldW - this.w));
      document.getElementById('wmTooltip').style.display = 'none';
      Audio.click();
      return true;
    }
    return false;
  },

  _clampCam: function(x) {
    return Math.max(0, Math.min(Math.max(0, this.worldW - this.w), x));
  },

  back: function() { this.stop(); UI.openActs(State.chapterIdx); },
  stop: function() { if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; } },
  resize: function() {
    if (!this.cv) return;
    this.w = this.cv.width = window.innerWidth;
    this.h = this.cv.height = window.innerHeight;
    this.worldW = Math.max(Math.round(this.w * 2.45), 2600);
    this.camX = this.targetCamX = this._clampCam(this.camX);
  },

  _worldPos: function(idx) {
    var list = Levels.NODES[State.actId] || Levels.NODES.plains;
    var n = list[idx] || list[0];
    return { x: n.x * this.worldW, y: n.y * this.h };
  },

  draw: function() {
    var c = this.ctx, w = this.w, h = this.h, dark = State.actId === 'dark_forest';
    if (!c) return;
    c.clearRect(0, 0, w, h);

    if (dark) this._drawDarkForest(c, w, h);
    else this._drawPlains(c, w, h);

    c.save();
    c.translate(-this.camX, 0);
    this._drawPath(c, dark);
    if (!dark) this._drawBridge(c);
    this._drawUnlockDecos(c, dark);
    this._drawNodes(c, dark);
    c.restore();

    this._drawScrollBar(c, w, h, dark);
  },

  // ═══════════════════════════════════════════════════════════
  // ACTE 1 : SUNNY PLAINS 10x BETTER & COOLER
  // ═══════════════════════════════════════════════════════════
  _drawPlains: function(c, w, h) {
    var t = this.t, W = this.worldW, horY = h * 0.34;

    // 1. Ciel azur lumineux + rayons solaires animés
    var sky = c.createLinearGradient(0, 0, 0, horY + 42);
    sky.addColorStop(0, '#1e80d6'); sky.addColorStop(0.55, '#72cef8'); sky.addColorStop(1, '#dcf8c8');
    c.fillStyle = sky; c.fillRect(0, 0, w, horY + 42);

    // Soleil + rayons obliques (god-rays)
    var sx = w * 0.16 - this.camX * 0.06, sy = h * 0.11;
    var sg = c.createRadialGradient(sx, sy, 14, sx, sy, w * 0.32);
    sg.addColorStop(0, 'rgba(255, 254, 215, 0.95)');
    sg.addColorStop(0.32, 'rgba(255, 232, 120, 0.32)');
    sg.addColorStop(1, 'rgba(255, 220, 100, 0)');
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, w * 0.32, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(sx, sy);
    for (var ri = 0; ri < 5; ri++) {
      var ra = 0.35 + ri * 0.25 + Math.sin(t * 0.008 + ri) * 0.025;
      c.fillStyle = 'rgba(255, 250, 200, 0.075)';
      c.beginPath(); c.moveTo(0, 0);
      c.lineTo(Math.cos(ra - 0.05) * w, Math.sin(ra - 0.05) * w);
      c.lineTo(Math.cos(ra + 0.05) * w, Math.sin(ra + 0.05) * w);
      c.closePath(); c.fill();
    }
    c.restore();

    // Nuages ombrés sur 2 plans de parallaxe
    c.save();
    c.translate(-this.camX * 0.18, 0);
    for (var ci = 0; ci < 10; ci++) {
      var cx = ((ci * 0.12 + t * 0.00007) % 1.18 - 0.06) * W * 0.72;
      var cy = (0.055 + (ci % 3) * 0.044) * h;
      var cw = 54 + (ci % 3) * 22;
      c.fillStyle = 'rgba(185, 220, 245, 0.55)';
      c.beginPath(); c.ellipse(cx, cy + 7, cw * 0.95, cw * 0.24, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.92)';
      c.beginPath();
      c.ellipse(cx, cy, cw, cw * 0.28, 0, 0, Math.PI * 2);
      c.ellipse(cx - cw * 0.45, cy + 4, cw * 0.62, cw * 0.23, 0, 0, Math.PI * 2);
      c.ellipse(cx + cw * 0.46, cy + 3, cw * 0.58, cw * 0.22, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Oiseaux en vol dans le ciel (parallaxe lente)
    c.save();
    c.translate(-this.camX * 0.25, 0);
    c.strokeStyle = 'rgba(24, 48, 72, 0.60)'; c.lineWidth = 2;
    for (var bi = 0; bi < 8; bi++) {
      var bx = ((bi * 310 + t * 0.85) % (W * 0.8 + 120)) - 60;
      var by = h * (0.09 + (bi % 3) * 0.045) + Math.sin(t * 0.05 + bi) * 7;
      var wing = Math.sin(t * 0.22 + bi * 1.4) * 5;
      c.beginPath(); c.moveTo(bx - 8, by + wing); c.quadraticCurveTo(bx - 3, by - 4, bx, by);
      c.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + wing); c.stroke();
    }
    c.restore();

    // 2. Double chaîne de montagnes ancrées sous les collines (zéro flottement)
    // Plan lointain bleuté
    c.save();
    c.translate(-this.camX * 0.30, 0);
    var mBase = horY + 40;
    c.fillStyle = '#6e9ac4';
    [[0.08, 220], [0.24, 260], [0.42, 230], [0.60, 275], [0.78, 240], [0.96, 260]].forEach(function(m) {
      var mx = m[0] * (W * 0.68), r = m[1];
      c.beginPath(); c.moveTo(mx - r * 1.3, mBase); c.lineTo(mx, horY - r * 0.68); c.lineTo(mx + r * 1.3, mBase); c.closePath(); c.fill();
    });
    c.restore();

    // Plan montagneux principal avec sommets enneigés + ombres de crête
    c.save();
    c.translate(-this.camX * 0.45, 0);
    var peaks = [
      [0.04, 185], [0.14, 245], [0.25, 200], [0.36, 265], [0.47, 215],
      [0.58, 248], [0.70, 205], [0.82, 268], [0.94, 220], [1.06, 195]
    ];
    peaks.forEach(function(m) {
      var mx = m[0] * (W * 0.72), r = m[1];
      var peakY = horY - r * 0.63;
      var mg = c.createLinearGradient(mx, peakY, mx, mBase);
      mg.addColorStop(0, '#5a82aa'); mg.addColorStop(0.6, '#487966'); mg.addColorStop(1, '#396d40');
      c.fillStyle = mg;
      c.beginPath(); c.moveTo(mx - r * 1.15, mBase); c.lineTo(mx, peakY); c.lineTo(mx + r * 1.15, mBase); c.closePath(); c.fill();
      // Versant ombré droit
      c.fillStyle = 'rgba(20, 38, 60, 0.16)';
      c.beginPath(); c.moveTo(mx, peakY); c.lineTo(mx + r * 1.15, mBase); c.lineTo(mx + r * 0.12, mBase); c.closePath(); c.fill();
      // Neige au sommet
      c.fillStyle = 'rgba(248, 253, 255, 0.94)';
      c.beginPath();
      c.moveTo(mx, peakY);
      c.lineTo(mx - r * 0.34, peakY + r * 0.28);
      c.lineTo(mx - r * 0.10, peakY + r * 0.22);
      c.lineTo(mx + r * 0.08, peakY + r * 0.30);
      c.lineTo(mx + r * 0.32, peakY + r * 0.25);
      c.closePath(); c.fill();
    });
    c.restore();

    // Brume douce de vallée sur l'horizon
    var vMist = c.createLinearGradient(0, horY - 18, 0, horY + 34);
    vMist.addColorStop(0, 'rgba(230, 250, 225, 0)');
    vMist.addColorStop(0.5, 'rgba(225, 250, 215, 0.28)');
    vMist.addColorStop(1, 'rgba(130, 210, 90, 0)');
    c.fillStyle = vMist; c.fillRect(0, horY - 18, w, 52);

    // 3. Monde scrollable (1:1 avec camX)
    c.save();
    c.translate(-this.camX, 0);

    var meadow = c.createLinearGradient(0, horY - 10, 0, h);
    meadow.addColorStop(0, '#78cc50'); meadow.addColorStop(0.45, '#55b036'); meadow.addColorStop(1, '#327e20');
    c.fillStyle = meadow; c.fillRect(0, horY - 10, W, h - horY + 10);

    // Collines douces continues
    c.fillStyle = '#82d656';
    c.beginPath();
    c.moveTo(0, horY + 14);
    for (var hx = 0; hx <= W; hx += 300) {
      c.quadraticCurveTo(hx + 150, horY - 30, hx + 300, horY + 10);
    }
    c.lineTo(W, horY + 115); c.lineTo(0, horY + 115); c.closePath(); c.fill();

    // Bandes subtiles de lumière sur la prairie
    c.fillStyle = 'rgba(180, 245, 110, 0.09)';
    c.beginPath(); c.ellipse(W * 0.24, h * 0.65, W * 0.16, h * 0.14, -0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(W * 0.68, h * 0.56, W * 0.18, h * 0.13, 0.08, 0, Math.PI * 2); c.fill();

    // Maison du joueur près du Niveau 1 (avec fumée animée de cheminée !)
    this._drawPlayerHouse(c, W * 0.032, horY + 62, t);

    // Fermes rouges + silos + moulins à vent
    this._drawBarn(c, W * 0.13, horY + 34);
    this._drawBarn(c, W * 0.64, horY + 28);
    this._drawWindmill(c, W * 0.21, horY + 22, t);
    this._drawWindmill(c, W * 0.75, horY + 20, t + 45);

    // Champ de tournesols dorés + épouvantail
    this._drawSunflowerField(c, W * 0.14, h * 0.45, 8, t);
    this._drawSunflowerField(c, W * 0.54, h * 0.44, 9, t + 20);
    this._drawScarecrow(c, W * 0.59, h * 0.44, t);

    // Clôtures en bois + bottes de foin
    [[0.06, 0.44, 145], [0.51, 0.43, 165], [0.79, 0.45, 160]].forEach(function(fn) {
      var fx0 = fn[0] * W, fy0 = fn[1] * h, fw = fn[2];
      c.fillStyle = '#7e5024'; c.strokeStyle = '#341c08'; c.lineWidth = 1.4;
      c.fillRect(fx0, fy0 - 11, fw, 4); c.fillRect(fx0, fy0 - 3, fw, 4);
      for (var px = fx0; px <= fx0 + fw; px += 22) { c.fillRect(px - 2.5, fy0 - 16, 5, 22); c.strokeRect(px - 2.5, fy0 - 16, 5, 22); }
    });
    [[0.17, 0.47], [0.22, 0.49], [0.68, 0.46], [0.71, 0.47]].forEach(function(hb) {
      var hx2 = hb[0] * W, hy2 = hb[1] * h;
      c.fillStyle = '#e2b844'; c.strokeStyle = '#6c4a0c'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(hx2, hy2, 14, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#9c6e18'; c.beginPath(); c.arc(hx2 - 4, hy2, 5, 0, Math.PI * 2); c.stroke();
    });

    // 4. Rivière avec PETITE CASCADE animée à la source + écume + poissons sauteurs
    var srcX = W * 0.435, srcY = horY + 52;
    // Rocher de la cascade
    c.fillStyle = '#6f7872'; c.strokeStyle = '#2d3430'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(srcX, srcY - 20, 48, 22, 0, Math.PI, 0); c.lineTo(srcX + 48, srcY + 6); c.lineTo(srcX - 48, srcY + 6); c.closePath(); c.fill(); c.stroke();
    // Chute d'eau animée
    var wfG = c.createLinearGradient(srcX, srcY - 26, srcX, srcY + 6);
    wfG.addColorStop(0, '#a8f2ff'); wfG.addColorStop(1, '#28b4e0');
    c.fillStyle = wfG; c.fillRect(srcX - 18, srcY - 24, 36, 30);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.2; c.setLineDash([6, 8]); c.lineDashOffset = -t * 1.1;
    c.beginPath(); c.moveTo(srcX - 8, srcY - 22); c.lineTo(srcX - 8, srcY + 4); c.moveTo(srcX + 6, srcY - 22); c.lineTo(srcX + 6, srcY + 4); c.stroke();
    c.setLineDash([]);

    // Bassin de source + rivière
    c.fillStyle = '#d4be86'; c.beginPath(); c.ellipse(srcX, srcY + 4, 58, 22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#36bce2'; c.beginPath(); c.ellipse(srcX, srcY + 4, 46, 16, 0, 0, Math.PI * 2); c.fill();
    // Écume animée au pied de la cascade
    for (var fm = 0; fm < 5; fm++) {
      var fr = 5 + Math.sin(t * 0.14 + fm * 1.4) * 2.5;
      c.fillStyle = 'rgba(245, 254, 255, 0.85)';
      c.beginPath(); c.arc(srcX - 18 + fm * 9, srcY + 4 + Math.cos(t * 0.16 + fm) * 2, fr, 0, Math.PI * 2); c.fill();
    }

    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#d4be86'; c.lineWidth = 86;
    this._riverPath(c, W, h, horY); c.stroke();
    var rg = c.createLinearGradient(srcX, srcY, srcX - 60, h);
    rg.addColorStop(0, '#3cc4eb'); rg.addColorStop(0.5, '#2494c8'); rg.addColorStop(1, '#186ea8');
    c.strokeStyle = rg; c.lineWidth = 66;
    this._riverPath(c, W, h, horY); c.stroke();
    c.strokeStyle = 'rgba(225, 252, 255, 0.55)'; c.lineWidth = 14; c.setLineDash([20, 26]); c.lineDashOffset = -t * 0.65;
    this._riverPath(c, W, h, horY); c.stroke();
    c.restore();

    // Petit poisson qui saute périodiquement dans la rivière
    var fishCycle = (t % 220) / 220;
    if (fishCycle < 0.24) {
      var fu = fishCycle / 0.24;
      var fx3 = W * 0.43 + (fu - 0.5) * 34;
      var fy3 = h * 0.78 - Math.sin(fu * Math.PI) * 26;
      c.save(); c.translate(fx3, fy3); c.rotate((fu - 0.5) * 1.4);
      c.fillStyle = '#ff9944'; c.strokeStyle = '#5a2204'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-7, 0); c.lineTo(-13, -4); c.lineTo(-13, 4); c.closePath(); c.fill();
      c.restore();
    }

    // 5. Zone Boss spectaculaire autour du Niveau 10 (sol sombre craquelé + nuage d'orage + bannière)
    var p10 = this._worldPos(9);
    c.save();
    var bg10 = c.createRadialGradient(p10.x, p10.y, 16, p10.x, p10.y, 145);
    bg10.addColorStop(0, 'rgba(130, 22, 18, 0.55)');
    bg10.addColorStop(0.55, 'rgba(75, 24, 22, 0.28)');
    bg10.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bg10; c.beginPath(); c.ellipse(p10.x, p10.y + 8, 145, 76, 0, 0, Math.PI * 2); c.fill();
    // Fissures au sol
    c.strokeStyle = 'rgba(255, 90, 40, 0.55)'; c.lineWidth = 2;
    for (var crk = 0; crk < 5; crk++) {
      var ca = crk * 1.25 + 0.3;
      c.beginPath(); c.moveTo(p10.x + Math.cos(ca) * 36, p10.y + Math.sin(ca) * 20);
      c.lineTo(p10.x + Math.cos(ca) * 76, p10.y + Math.sin(ca) * 42); c.stroke();
    }
    // Nuage d'orage sombre au-dessus du Boss
    c.fillStyle = 'rgba(38, 22, 46, 0.72)';
    c.beginPath(); c.ellipse(p10.x, horY - 12, 110, 32, 0, 0, Math.PI * 2); c.ellipse(p10.x - 50, horY - 4, 65, 22, 0, 0, Math.PI * 2); c.fill();
    if (Math.sin(t * 0.17) > 0.92) {
      c.strokeStyle = '#fff599'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(p10.x + 12, horY + 10); c.lineTo(p10.x - 4, horY + 48); c.lineTo(p10.x + 10, horY + 52); c.lineTo(p10.x - 8, horY + 86); c.stroke();
    }
    c.restore();

    // 6. Arbres feuillus, nénuphars, papillons & fleurs
    var trees = [
      [0.09, 0.42, 1.08], [0.19, 0.84, 1.20], [0.30, 0.44, 1.10],
      [0.37, 0.82, 1.16], [0.49, 0.40, 1.06], [0.56, 0.80, 1.20], [0.65, 0.40, 1.06],
      [0.74, 0.84, 1.16], [0.83, 0.42, 1.12], [0.91, 0.82, 1.20], [0.98, 0.68, 1.12]
    ];
    trees.forEach(function(tr, i) {
      var x = tr[0] * W, y = tr[1] * h, s = tr[2], sway = Math.sin(t * 0.025 + i) * 2.4;
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = 'rgba(16, 48, 12, 0.28)'; c.beginPath(); c.ellipse(8, 22, 26, 8.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6c3e18'; c.strokeStyle = '#2d1808'; c.lineWidth = 1.8;
      c.fillRect(-5, -2, 10, 25); c.strokeRect(-5, -2, 10, 25);
      c.fillStyle = '#207616'; c.beginPath(); c.arc(sway - 13, -3, 17, 0, Math.PI * 2); c.arc(sway + 13, -3, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38aa24'; c.beginPath(); c.arc(sway, -13, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(185, 250, 110, 0.36)'; c.beginPath(); c.ellipse(sway - 5, -20, 12, 7.5, -0.3, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    // Panneaux en bois directionnels
    [[0.20, 0.65], [0.55, 0.56], [0.83, 0.60]].forEach(function(sg2) {
      var sx2 = sg2[0] * W, sy2 = sg2[1] * h;
      c.fillStyle = '#6a3c16'; c.fillRect(sx2 - 2, sy2 - 18, 4, 24);
      c.fillStyle = '#a8682c'; c.strokeStyle = '#321a08'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(sx2 - 12, sy2 - 18); c.lineTo(sx2 + 12, sy2 - 18); c.lineTo(sx2 + 17, sy2 - 12); c.lineTo(sx2 + 12, sy2 - 6); c.lineTo(sx2 - 12, sy2 - 6); c.closePath(); c.fill(); c.stroke();
    });

    // Nénuphars fleuris & papillons
    [[0.435, 0.52], [0.428, 0.74], [0.434, 0.88]].forEach(function(lp) {
      var lx = lp[0] * W, ly = lp[1] * h;
      c.fillStyle = '#2ea63a'; c.strokeStyle = '#144c18'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(lx, ly, 10, 0.25, Math.PI * 2 - 0.25); c.lineTo(lx, ly); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff98c4'; c.beginPath(); c.arc(lx - 2, ly - 2, 3.2, 0, Math.PI * 2); c.fill();
    });
    for (var bf = 0; bf < 9; bf++) {
      var bfx = (bf * 290 + 160 + Math.sin(t * 0.03 + bf) * 48) % W;
      var bfy = h * (0.46 + (bf % 3) * 0.14) + Math.cos(t * 0.05 + bf) * 18;
      var flap = Math.abs(Math.sin(t * 0.25 + bf)) * 5 + 1.5;
      c.fillStyle = bf % 3 === 0 ? '#ffe44d' : (bf % 3 === 1 ? '#ff77aa' : '#7ae8ff');
      c.beginPath(); c.ellipse(bfx - 3, bfy, flap, 3.2, -0.3, 0, Math.PI * 2); c.ellipse(bfx + 3, bfy, flap, 3.2, 0.3, 0, Math.PI * 2); c.fill();
    }

    // Champs de fleurs
    [[0.09, 0.86], [0.27, 0.86], [0.53, 0.86], [0.68, 0.84], [0.86, 0.86]].forEach(function(fl, idx) {
      var fx = fl[0] * W, fy = fl[1] * h;
      var cols = ['#ffe033', '#ff7044', '#ff5898', '#ffffff'];
      for (var i = 0; i < 6; i++) {
        var bx = fx + (i - 2.5) * 18, by = fy + (i % 2) * 9;
        c.fillStyle = '#327816'; c.fillRect(bx - 1, by, 2, 11);
        c.fillStyle = cols[(i + idx) % cols.length];
        c.beginPath(); c.arc(bx + Math.sin(t * 0.04 + i) * 2, by, 4.6, 0, Math.PI * 2); c.fill();
      }
    });

    c.restore();
  },

  _drawPlayerHouse: function(c, x, y, t) {
    c.save(); c.translate(x, y);
    // Fumée animée qui monte de la cheminée
    for (var sm = 0; sm < 4; sm++) {
      var sp = ((t * 0.012 + sm * 0.25) % 1);
      c.fillStyle = 'rgba(245, 248, 255, ' + ((1 - sp) * 0.55).toFixed(2) + ')';
      c.beginPath(); c.arc(16 + Math.sin(sp * 4 + sm) * 6, -42 - sp * 38, 4 + sp * 9, 0, Math.PI * 2); c.fill();
    }
    // Cheminée
    c.fillStyle = '#8b4634'; c.strokeStyle = '#2d140c'; c.lineWidth = 1.6;
    c.fillRect(11, -44, 10, 22); c.strokeRect(11, -44, 10, 22);
    // Corps de maison beige chaleureux
    c.fillStyle = '#f2e4c4'; c.strokeStyle = '#3a2410'; c.lineWidth = 2;
    c.fillRect(-26, -18, 52, 34); c.strokeRect(-26, -18, 52, 34);
    // Toit rouge tuiles
    c.fillStyle = '#c83424';
    c.beginPath(); c.moveTo(-32, -16); c.lineTo(0, -40); c.lineTo(32, -16); c.closePath(); c.fill(); c.stroke();
    // Porte & fenêtre éclairée
    c.fillStyle = '#6c3e18'; c.fillRect(-6, -2, 12, 18); c.strokeRect(-6, -2, 12, 18);
    c.fillStyle = '#ffe878'; c.fillRect(-20, -10, 10, 10); c.strokeRect(-20, -10, 10, 10);
    c.fillRect(10, -10, 10, 10); c.strokeRect(10, -10, 10, 10);
    c.restore();
  },

  _drawSunflowerField: function(c, x, y, count, t) {
    for (var i = 0; i < count; i++) {
      var sx = x + i * 16 + (i % 2) * 4, sy = y + (i % 3) * 7;
      var sw = Math.sin(t * 0.04 + i) * 2.5;
      c.strokeStyle = '#2a7a14'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(sx, sy + 14); c.lineTo(sx + sw, sy); c.stroke();
      c.fillStyle = '#ffda28'; c.beginPath(); c.arc(sx + sw, sy, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6e340c'; c.beginPath(); c.arc(sx + sw, sy, 2.6, 0, Math.PI * 2); c.fill();
    }
  },

  _drawScarecrow: function(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.rotate(Math.sin(t * 0.03) * 0.05);
    c.fillStyle = '#6a3c16'; c.fillRect(-2, -18, 4, 34); c.fillRect(-16, -8, 32, 3.5);
    c.fillStyle = '#3668a8'; c.fillRect(-8, -10, 16, 14);
    c.fillStyle = '#e8c474'; c.beginPath(); c.arc(0, -16, 6.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8b4c18'; c.beginPath(); c.ellipse(0, -21, 11, 3, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-6, -21); c.lineTo(0, -32); c.lineTo(6, -21); c.closePath(); c.fill();
    c.restore();
  },

  _riverPath: function(c, W, h, horY) {
    c.beginPath();
    c.moveTo(W * 0.435, horY + 52);
    c.bezierCurveTo(W * 0.445, h * 0.50, W * 0.420, h * 0.64, W * 0.432, h * 0.78);
    c.bezierCurveTo(W * 0.442, h * 0.88, W * 0.415, h * 0.96, W * 0.405, h + 16);
  },

  _drawBridge: function(c) {
    var p4 = this._worldPos(3), p5 = this._worldPos(4);
    var bx = (p4.x + p5.x) * 0.5, by = (p4.y + p5.y) * 0.5;
    var ang = Math.atan2(p5.y - p4.y, p5.x - p4.x);
    var len = 118;
    c.save(); c.translate(bx, by); c.rotate(ang);
    c.fillStyle = 'rgba(0,0,0,0.34)'; c.fillRect(-len / 2, -12, len, 32);
    c.fillStyle = '#8e5624'; c.strokeStyle = '#321806'; c.lineWidth = 2.2;
    c.fillRect(-len / 2, -17, len, 34); c.strokeRect(-len / 2, -17, len, 34);
    for (var px = -len / 2 + 10; px < len / 2; px += 12) {
      c.beginPath(); c.moveTo(px, -17); c.lineTo(px, 17); c.stroke();
    }
    c.fillStyle = '#683b14';
    c.fillRect(-len / 2 - 4, -21, len + 8, 5); c.strokeRect(-len / 2 - 4, -21, len + 8, 5);
    c.fillRect(-len / 2 - 4, 16, len + 8, 5); c.strokeRect(-len / 2 - 4, 16, len + 8, 5);
    // Poteaux de pont
    [-len / 2, 0, len / 2].forEach(function(pp) {
      c.fillStyle = '#4e2a0c'; c.fillRect(pp - 4, -24, 8, 9); c.fillRect(pp - 4, 15, 8, 9);
    });
    c.restore();
  },

  _drawBarn: function(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#b4bcc4'; c.strokeStyle = '#2d343a'; c.lineWidth = 1.8;
    c.fillRect(22, -26, 16, 42); c.strokeRect(22, -26, 16, 42);
    c.fillStyle = '#8b96a0'; c.beginPath(); c.arc(30, -26, 8, Math.PI, 0); c.fill(); c.stroke();
    c.fillStyle = '#b82c24'; c.strokeStyle = '#3a0e0c'; c.lineWidth = 2;
    c.fillRect(-24, -14, 46, 30); c.strokeRect(-24, -14, 46, 30);
    c.fillStyle = '#5a2c16';
    c.beginPath(); c.moveTo(-28, -14); c.lineTo(-14, -30); c.lineTo(12, -30); c.lineTo(26, -14); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#f2ece0'; c.lineWidth = 2.4;
    c.strokeRect(-10, -4, 18, 20);
    c.beginPath(); c.moveTo(-10, -4); c.lineTo(8, 16); c.moveTo(8, -4); c.lineTo(-10, 16); c.stroke();
    c.restore();
  },

  _drawWindmill: function(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#e8dcc0'; c.strokeStyle = '#4a3218'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-14, 20); c.lineTo(-9, -18); c.lineTo(9, -18); c.lineTo(14, 20); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b43c24';
    c.beginPath(); c.moveTo(-13, -18); c.lineTo(0, -32); c.lineTo(13, -18); c.closePath(); c.fill(); c.stroke();
    c.translate(0, -16); c.rotate(t * 0.015);
    c.strokeStyle = '#6a401a'; c.lineWidth = 2.8;
    for (var i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -28); c.stroke();
      c.fillStyle = 'rgba(255, 248, 230, 0.88)'; c.fillRect(1, -26, 7, 18); c.strokeRect(1, -26, 7, 18);
    }
    c.restore();
  },

  // ═══════════════════════════════════════════════════════════
  // ACTE 2 : DARK FOREST 10x BETTER & COOLER
  // ═══════════════════════════════════════════════════════════
  _drawDarkForest: function(c, w, h) {
    var t = this.t, W = this.worldW, horY = h * 0.34;

    // 1. Ciel nocturne + Aurore boréale multi-bandes animée
    var sky = c.createLinearGradient(0, 0, 0, horY + 24);
    sky.addColorStop(0, '#030512'); sky.addColorStop(0.55, '#0a1432'); sky.addColorStop(1, '#0c261f');
    c.fillStyle = sky; c.fillRect(0, 0, w, horY + 24);

    // 2 rubans d'aurore boréale ondulants (émeraude + violet-cyan)
    for (var ab = 0; ab < 2; ab++) {
      c.save();
      var aur = c.createLinearGradient(0, h * (0.04 + ab * 0.05), w, h * (0.22 + ab * 0.04));
      aur.addColorStop(0, 'rgba(50, 220, 160, 0)');
      aur.addColorStop(0.35, ab === 0 ? 'rgba(70, 255, 190, 0.20)' : 'rgba(155, 95, 255, 0.18)');
      aur.addColorStop(0.70, ab === 0 ? 'rgba(135, 105, 255, 0.18)' : 'rgba(70, 220, 255, 0.16)');
      aur.addColorStop(1, 'rgba(60, 120, 255, 0)');
      c.fillStyle = aur;
      c.beginPath();
      c.ellipse(w * (0.48 + Math.sin(t * 0.008 + ab * 2) * 0.08), h * (0.12 + ab * 0.05), w * 0.56, h * 0.065, -0.06 + ab * 0.09, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Étoiles + étoile filante occasionnelle
    for (var i = 0; i < 130; i++) {
      var sx = ((i * 173 + 29 - this.camX * 0.08) % w + w) % w, sy = (i * 89 + 8) % (horY - 22);
      var sa = 0.25 + Math.abs(Math.sin(t * 0.03 + i * 0.8)) * 0.75;
      c.fillStyle = 'rgba(235, 244, 255, ' + sa.toFixed(2) + ')';
      c.beginPath(); c.arc(sx, sy, (i % 5 === 0 ? 1.9 : 1.0), 0, Math.PI * 2); c.fill();
    }
    var starC = (t % 300) / 300;
    if (starC < 0.12) {
      var su = starC / 0.12;
      var stX = w * 0.22 + su * 240, stY = h * 0.05 + su * 85;
      var stG = c.createLinearGradient(stX, stY, stX - 55, stY - 20);
      stG.addColorStop(0, 'rgba(255,255,255,0.95)'); stG.addColorStop(1, 'rgba(120,220,255,0)');
      c.strokeStyle = stG; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(stX, stY); c.lineTo(stX - 55, stY - 20); c.stroke();
    }

    // Lune détaillée + halo brumeux + chauves-souris
    var mx = w * 0.82 - this.camX * 0.06, my = h * 0.13, mr = 46;
    var mh = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4.2);
    mh.addColorStop(0, 'rgba(205, 230, 255, 0.34)'); mh.addColorStop(1, 'rgba(40, 70, 150, 0)');
    c.fillStyle = mh; c.beginPath(); c.arc(mx, my, mr * 4.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eff5ff'; c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(145, 165, 205, 0.48)';
    [[10, 8, 7.5], [-14, 5, 5.5], [3, -15, 4.5], [-5, 16, 4]].forEach(function(cr) {
      c.beginPath(); c.arc(mx + cr[0], my + cr[1], cr[2], 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = '#070a18';
    for (var bt = 0; bt < 6; bt++) {
      var btx = mx - 68 + ((bt * 30 + t * 0.75) % 145);
      var bty = my - 24 + Math.sin(t * 0.08 + bt * 1.6) * 20 + (bt % 2) * 12;
      var bw = 6.5 + Math.sin(t * 0.35 + bt) * 3;
      c.beginPath(); c.moveTo(btx, bty); c.lineTo(btx - bw, bty - 4); c.lineTo(btx - bw * 0.5, bty + 2);
      c.lineTo(btx + bw * 0.5, bty + 2); c.lineTo(btx + bw, bty - 4); c.closePath(); c.fill();
    }

    // 2. Forêt de pins sur l'horizon (parallaxe intermédiaire)
    c.save();
    c.translate(-this.camX * 0.5, 0);
    var drawPineRow = function(yBase, col, count, minH, maxH, seed) {
      c.fillStyle = col;
      for (var pi = 0; pi < count; pi++) {
        var px = (pi / count) * (W * 0.8) + ((pi * 37 + seed) % 28) - 14;
        var ph = minH + ((pi * 53 + seed) % (maxH - minH));
        c.beginPath(); c.moveTo(px, yBase - ph); c.lineTo(px - ph * 0.38, yBase + 25); c.lineTo(px + ph * 0.38, yBase + 25); c.closePath(); c.fill();
      }
    };
    drawPineRow(horY, '#0b221e', 48, 72, 128, 11);
    drawPineRow(horY + 18, '#071713', 38, 82, 145, 27);
    c.restore();

    // 3. Sol forestier scrollable (1:1 avec camX)
    c.save();
    c.translate(-this.camX, 0);

    var gr = c.createLinearGradient(0, horY, 0, h);
    gr.addColorStop(0, '#0f2c1e'); gr.addColorStop(0.5, '#091f14'); gr.addColorStop(1, '#040e09');
    c.fillStyle = gr; c.fillRect(0, horY, W, h - horY);

    // 2 étangs bioluminescents avec reflets lunaires & ondes
    [[0.46, 0.84, 160, 50], [0.76, 0.82, 150, 46]].forEach(function(ep) {
      var px = ep[0] * W, py = ep[1] * h, pw = ep[2], ph = ep[3];
      var pg = c.createRadialGradient(px, py, 8, px, py, pw);
      pg.addColorStop(0, '#186484'); pg.addColorStop(0.65, '#0a2d40'); pg.addColorStop(1, '#061822');
      c.fillStyle = pg; c.beginPath(); c.ellipse(px, py, pw, ph, 0.04, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(95, 235, 225, 0.38)'; c.lineWidth = 2; c.stroke();
      // Reflet de lune scintillant sur l'étang
      c.fillStyle = 'rgba(215, 240, 255, 0.22)';
      c.beginPath(); c.ellipse(px + 20, py - 4, 24 + Math.sin(t * 0.06) * 4, 7, 0, 0, Math.PI * 2); c.fill();
      for (var ri = 0; ri < 3; ri++) {
        var rp = (ri * 0.33 + t * 0.006) % 1;
        c.strokeStyle = 'rgba(130, 245, 240, ' + ((1 - rp) * 0.38).toFixed(2) + ')'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(px, py, pw * rp, ph * rp, 0.04, 0, Math.PI * 2); c.stroke();
      }
    });

    // Arbres noueux anciens avec racines & lierre bioluminescent
    [[0.07, 0.44], [0.38, 0.41], [0.68, 0.41], [0.92, 0.44]].forEach(function(at, idx) {
      var ax = at[0] * W, ay = at[1] * h;
      c.save(); c.translate(ax, ay);
      c.fillStyle = '#1b1d22'; c.strokeStyle = '#080c0a'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-14, 18); c.quadraticCurveTo(-8, -10, -10, -34); c.lineTo(10, -34); c.quadraticCurveTo(8, -10, 16, 18); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#0d261c';
      c.beginPath(); c.arc(0, -42, 28, 0, Math.PI * 2); c.arc(-20, -30, 18, 0, Math.PI * 2); c.arc(20, -30, 18, 0, Math.PI * 2); c.fill();
      // Lierre lumineux cyan
      c.strokeStyle = 'rgba(85, 255, 200, ' + (0.55 + Math.sin(t * 0.05 + idx) * 0.25).toFixed(2) + ')'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-6, -34); c.quadraticCurveTo(6, -16, -4, 8); c.stroke();
      c.restore();
    });

    // Arches en pierre anciennes avec runes lumineuses
    [[0.18, 0.42], [0.50, 0.42], [0.81, 0.42]].forEach(function(ar, ri2) {
      var ax = ar[0] * W, ay = ar[1] * h;
      c.save(); c.translate(ax, ay);
      c.fillStyle = '#344240'; c.strokeStyle = '#0c1412'; c.lineWidth = 2;
      c.fillRect(-26, -34, 12, 42); c.strokeRect(-26, -34, 12, 42);
      c.fillRect(14, -34, 12, 42); c.strokeRect(14, -34, 12, 42);
      c.beginPath(); c.arc(0, -34, 26, Math.PI, 0); c.lineTo(14, -34); c.arc(0, -34, 14, 0, Math.PI, true); c.closePath(); c.fill(); c.stroke();
      // Runes gravées qui pulsent
      c.fillStyle = 'rgba(130, 255, 215, ' + (0.5 + Math.sin(t * 0.06 + ri2) * 0.35).toFixed(2) + ')';
      c.fillRect(-22, -24, 4, 8); c.fillRect(18, -20, 4, 8);
      c.strokeStyle = '#38c882'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-20, -46); c.quadraticCurveTo(-8, -32, -18, -12); c.stroke();
      c.restore();
    });

    // Vieux réverbères forestiers à flamme spectrale bleue-verte
    [[0.12, 0.58], [0.32, 0.46], [0.60, 0.58], [0.80, 0.44]].forEach(function(lm, li) {
      var lx = lm[0] * W, ly = lm[1] * h;
      var flk = 0.85 + Math.sin(t * 0.14 + li * 2) * 0.15;
      var lh = c.createRadialGradient(lx, ly - 32, 3, lx, ly - 32, 58 * flk);
      lh.addColorStop(0, 'rgba(85, 255, 200, 0.45)'); lh.addColorStop(1, 'rgba(20, 120, 100, 0)');
      c.fillStyle = lh; c.beginPath(); c.arc(lx, ly - 32, 58 * flk, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b2422'; c.fillRect(lx - 2.5, ly - 28, 5, 34);
      c.fillStyle = '#7affd4'; c.strokeStyle = '#0c1412'; c.lineWidth = 1.6;
      c.fillRect(lx - 6, ly - 38, 12, 12); c.strokeRect(lx - 6, ly - 38, 12, 12);
    });

    // Buissons sombres avec petits yeux lumineux qui clignent
    [[0.04, 0.84], [0.40, 0.84], [0.68, 0.84], [0.95, 0.82]].forEach(function(bu, bi) {
      var bx = bu[0] * W, by = bu[1] * h;
      c.fillStyle = '#071b10'; c.beginPath(); c.arc(bx, by, 24, 0, Math.PI * 2); c.arc(bx - 18, by + 6, 16, 0, Math.PI * 2); c.arc(bx + 18, by + 6, 16, 0, Math.PI * 2); c.fill();
      if (Math.sin(t * 0.04 + bi * 3) > -0.6) {
        c.fillStyle = bi % 2 === 0 ? '#ffe055' : '#cc66ff';
        c.beginPath(); c.arc(bx - 5, by - 2, 2.5, 0, Math.PI * 2); c.arc(bx + 5, by - 2, 2.5, 0, Math.PI * 2); c.fill();
      }
    });

    // Champignons géants bioluminescents
    [[0.11, 0.84, '#b975ff', 1.25], [0.22, 0.42, '#48f0c0', 1.1], [0.33, 0.82, '#b975ff', 1.15],
     [0.54, 0.78, '#ffd449', 1.2], [0.64, 0.42, '#b975ff', 1.1], [0.89, 0.84, '#48f0c0', 1.2]].forEach(function(sh) {
      var x = sh[0] * W, y = sh[1] * h, col = sh[2], s = sh[3];
      var gl = c.createRadialGradient(x, y - 16 * s, 2, x, y - 16 * s, 48 * s);
      gl.addColorStop(0, col + '5c'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(x, y - 16 * s, 48 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d4e2d8'; c.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
      c.fillStyle = col; c.strokeStyle = '#120820'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y - 14 * s, 15 * s, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    });

    // Nappes de brume qui glissent lentement au ras du sol
    for (var mi = 0; mi < 6; mi++) {
      var mx2 = ((mi * 460 + t * 0.35) % (W + 300)) - 150;
      var my2 = horY + 60 + (mi % 3) * (h * 0.16);
      var mg2 = c.createRadialGradient(mx2, my2, 10, mx2, my2, 160);
      mg2.addColorStop(0, 'rgba(80, 190, 165, 0.11)'); mg2.addColorStop(1, 'rgba(40, 120, 110, 0)');
      c.fillStyle = mg2; c.beginPath(); c.ellipse(mx2, my2, 160, 32, 0, 0, Math.PI * 2); c.fill();
    }

    // Lucioles multicolores
    for (var fi = 0; fi < 60; fi++) {
      var ft = t * 0.018 + fi * 2.1;
      var fx = ((fi * 179 + Math.sin(ft * 0.5) * 45) % W + W) % W;
      var fy = horY + 20 + Math.sin(ft * 0.8 + fi) * h * 0.24 + (fi % 3) * h * 0.11;
      var fa = 0.25 + Math.abs(Math.sin(ft * 2.2 + fi)) * 0.75;
      c.fillStyle = fi % 3 === 0 ? ('rgba(195, 130, 255, ' + fa + ')') : (fi % 3 === 1 ? ('rgba(105, 255, 215, ' + fa + ')') : ('rgba(220, 255, 115, ' + fa + ')'));
      c.beginPath(); c.arc(fx, fy, 2.7, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  },

  _drawPath: function(c, dark) {
    var off = dark ? 10 : 0;
    var unlockedCount = Math.max(0, Math.min(9, State.unlockedLevels - 1 - off));

    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = dark ? 'rgba(0,0,0,0.68)' : 'rgba(68, 42, 18, 0.56)';
    c.lineWidth = 30;
    c.beginPath();
    var p0 = this._worldPos(0); c.moveTo(p0.x, p0.y);
    for (var i = 1; i < 10; i++) { var pi = this._worldPos(i); c.lineTo(pi.x, pi.y); }
    c.stroke();

    c.strokeStyle = dark ? '#322a42' : '#d8b682'; c.lineWidth = 22; c.stroke();

    // Chemin lumineux illuminé jusqu'au niveau actuel !
    if (unlockedCount > 0) {
      c.beginPath();
      c.moveTo(p0.x, p0.y);
      for (var k = 1; k <= unlockedCount; k++) { var pk = this._worldPos(k); c.lineTo(pk.x, pk.y); }
      c.strokeStyle = dark ? 'rgba(115, 255, 215, 0.65)' : 'rgba(255, 224, 90, 0.78)';
      c.lineWidth = 8; c.stroke();
    }

    c.strokeStyle = dark ? 'rgba(175, 255, 220, 0.42)' : 'rgba(255, 248, 210, 0.60)';
    c.lineWidth = 3.5; c.setLineDash([10, 14]); c.lineDashOffset = -this.t * 0.35;
    c.beginPath();
    c.moveTo(p0.x, p0.y);
    for (var j = 1; j < 10; j++) { var pj = this._worldPos(j); c.lineTo(pj.x, pj.y); }
    c.stroke();
    c.restore();
  },

  _drawUnlockDecos: function(c, dark) {
    var list = this.DECO[State.actId] || [];
    var self = this;
    list.forEach(function(d) {
      var p = self._worldPos(d.idx);
      var dx = p.x + d.ox, dy = p.y + d.oy;
      c.save();
      c.fillStyle = dark ? 'rgba(150, 90, 255, 0.26)' : 'rgba(255, 235, 120, 0.34)';
      c.beginPath(); c.ellipse(dx, dy + 2, 28, 10, 0, 0, Math.PI * 2); c.fill();
      c.restore();
      PlantArt.draw(c, d.plant, dx, dy, 0.70, self.t * 0.8);
      c.save();
      c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
      var tw = c.measureText(d.label).width + 16;
      c.fillStyle = dark ? 'rgba(28, 14, 58, 0.92)' : 'rgba(14, 38, 18, 0.92)';
      c.fillRect(dx - tw / 2, dy + 7, tw, 20);
      c.strokeStyle = dark ? '#c288ff' : '#7ae84e'; c.lineWidth = 1.5;
      c.strokeRect(dx - tw / 2, dy + 7, tw, 20);
      c.fillStyle = '#fff'; c.fillText(d.label, dx, dy + 21);
      c.restore();
    });
  },

  _drawNodes: function(c, dark) {
    var off = dark ? 10 : 0, maxP = dark ? 15 : 10;
    for (var idx = 0; idx < 10; idx++) {
      var p = this._worldPos(idx), id = idx + 1 + off;
      var playable = id <= maxP, unlocked = id <= State.unlockedLevels, done = id < State.unlockedLevels;
      var isHover = this.hoverIdx === idx && playable && unlocked;
      var isBoss = !dark && id === 10;
      var rad = isHover ? 36 : 32;

      // Piédestal en pierre sous chaque nœud
      c.fillStyle = dark ? 'rgba(18, 28, 28, 0.82)' : 'rgba(72, 62, 48, 0.65)';
      c.beginPath(); c.ellipse(p.x, p.y + 18, rad + 8, 14, 0, 0, Math.PI * 2); c.fill();

      if (playable && unlocked) {
        c.fillStyle = isBoss
          ? 'rgba(255, 65, 45, 0.42)'
          : dark ? 'rgba(110, 255, 195, 0.32)' : 'rgba(255, 235, 100, 0.46)';
        c.beginPath(); c.arc(p.x, p.y, rad + 9 + Math.sin(this.t * 0.08 + idx) * 4, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = !playable ? '#454a48' : !unlocked ? '#38423c' : isBoss ? '#c82424' : done ? '#24a836' : '#eeaa18';
      c.strokeStyle = isHover ? '#ffffff' : '#101812'; c.lineWidth = isHover ? 4.5 : 4;
      c.beginPath(); c.arc(p.x, p.y, rad, 0, Math.PI * 2); c.fill(); c.stroke();

      if (playable && unlocked) {
        c.strokeStyle = 'rgba(255,255,255,0.52)'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(p.x, p.y, rad - 6, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = '#fff'; c.font = isHover ? '900 24px sans-serif' : '900 22px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(id) : '-', p.x, p.y);
      if (done) this._drawStar(c, p.x + 25, p.y - 25, 13, '#ffd449', '#7a4800');
      c.font = '900 14px sans-serif'; c.fillStyle = isBoss ? '#ff9988' : (dark ? '#c8ffe0' : '#122e0c');
      c.fillText(playable ? (isBoss ? 'BOSS • Lv.10' : ('Level ' + id)) : 'Soon', p.x, p.y + 48);
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },

  _drawScrollBar: function(c, w, h, dark) {
    var maxS = Math.max(1, this.worldW - w);
    var ratio = this.camX / maxS;
    var barW = Math.min(360, w * 0.44), barH = 11;
    var bx = (w - barW) / 2, by = h - 28;
    this._scrollBarRect = { x: bx, y: by, w: barW, h: barH };
    c.save();
    c.fillStyle = 'rgba(8, 16, 12, 0.78)';
    c.fillRect(bx - 14, by - 24, barW + 28, 42);
    c.strokeStyle = dark ? 'rgba(185, 117, 255, 0.50)' : 'rgba(114, 224, 72, 0.50)';
    c.lineWidth = 1.5; c.strokeRect(bx - 14, by - 24, barW + 28, 42);
    c.fillStyle = '#d8f5dc'; c.font = '800 11.5px sans-serif'; c.textAlign = 'center';
    c.fillText('← Drag, Scroll or Click bar to jump across the map →', w / 2, by - 9);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(bx, by, barW, barH);
    var thumbW = Math.max(52, barW * (w / this.worldW));
    c.fillStyle = dark ? '#b975ff' : '#72e048';
    c.fillRect(bx + (barW - thumbW) * ratio, by, thumbW, barH);
    c.restore();
  },

  _drawStar: function(c, cx, cy, r, fill, stroke) {
    c.save(); c.translate(cx, cy);
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? r : r * 0.46;
      if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath(); c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = 1.8;
    c.fill(); c.stroke(); c.restore();
  },

  _onClick: function(e) {
    var r = this.cv.getBoundingClientRect();
    var sx = e.clientX - r.left, sy = e.clientY - r.top;
    if (this._hitScrollBar(sx, sy)) return;
    var wx = sx + this.camX, wy = sy;
    var dark = State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 15 : 10;
    var hit = -1;
    for (var i = 0; i < 10; i++) {
      var p = this._worldPos(i);
      if (Math.hypot(wx - p.x, wy - p.y) <= 38) { hit = i + 1 + off; break; }
    }
    var tt = document.getElementById('wmTooltip');
    if (hit < 0) { tt.style.display = 'none'; return; }
    if (hit > maxP) { UI.toast('Niveau bientôt disponible !'); return; }
    if (hit > State.unlockedLevels) { UI.toast('Termine le niveau ' + (hit - 1) + ' d\'abord !'); return; }

    Audio.click();
    State.selectedMapLevel = hit;
    var cfg = Levels.get(hit);
    var pos = this._worldPos(hit - 1 - off);
    var screenX = pos.x - this.camX;
    document.getElementById('wmTtName').textContent = cfg.name;
    document.getElementById('wmTtDiff').textContent = 'x' + cfg.diffMult.toFixed(1);
    document.getElementById('wmTtDesc').textContent = cfg.desc;
    document.getElementById('wmTtMeta').textContent =
      cfg.waves + ' vagues' + (cfg.unlocks ? ' • Débloque : ' + Plants.DATA[cfg.unlocks].name : '');
    tt.style.left = Math.max(16, Math.min(screenX + 36, this.w - 285)) + 'px';
    tt.style.top = Math.max(pos.y - 84, 72) + 'px';
    tt.style.display = 'block';
  }
};

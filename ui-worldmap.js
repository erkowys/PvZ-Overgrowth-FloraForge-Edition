import { State } from './core-state.js';
import { Levels } from './data-levels.js';
import { Plants } from './data-plants.js';
import { Audio } from './core-audio.js';
import { PlantArt } from './art-plants.js';
import { UI } from './ui-screens.js';

export const WorldMap = {
  cv: null, ctx: null, w: 0, h: 0, worldW: 2600,
  camX: 0, targetCamX: 0,
  rafId: null, t: 0, _bound: false,
  hoverIdx: -1,
  _dragging: false, _dragStartX: 0, _dragCamStart: 0, _dragMoved: false,
  _scrollBarRect: null,

  DECO: {
    plains: [
      { idx: 0, plant: 'cherry_bomb', label: 'Cherry Bomb', ox: 0, oy: -60 },
      { idx: 1, plant: 'strawberry',  label: 'Strawberry',  ox: 0, oy: -60 },
      { idx: 3, plant: 'wallnut',     label: 'Wall-Nut',    ox: 0, oy: -60 },
      { idx: 4, plant: 'chomper',     label: 'Chomper',     ox: 0, oy: -64 },
      { idx: 6, plant: 'eggplant',    label: 'Eggplant',    ox: 0, oy: -62 }
    ],
    dark_forest: [
      { idx: 0, plant: 'puf_shroom',  label: 'Puff-Shroom', ox: 0, oy: -58 },
      { idx: 1, plant: 'sun_shroom',  label: 'Sun-Shroom',  ox: 0, oy: -58 }
    ],
    prison: [
      { idx: 0, plant: 'prisoner_shooter', label: 'Prisoner Shooter (TEMP)', ox: 0, oy: -64 },
      { idx: 2, plant: 'guard_nut',        label: 'Guard Nut (Niv. 3)',      ox: 0, oy: -64 }
    ],
    police: [
      { idx: 0, plant: 'cappuccino',      label: 'Cappuccino (TEMP)',       ox: 0, oy: -64 },
      { idx: 1, plant: 'sheriff_shooter', label: 'Sheriff Shooter (TEMP)',  ox: 0, oy: -66 }
    ]
  },

  _isEventAct: function() {
    return State.actId === 'prison' || State.actId === 'police';
  },

  _nodeCount: function() {
    return this._isEventAct() ? 5 : 10;
  },

  open: function(actId) {
    State.actId = actId || 'plains';
    UI.showScreen('screen-worldmap');
    var isEv = this._isEventAct();
    document.getElementById('wmTitle').textContent =
      actId === 'prison' ? 'Event Prison — Le Pénitencier'
      : actId === 'police' ? 'Campagne Police — Assaut Brutal'
      : actId === 'dark_forest' ? 'Act 2 — Dark Forest'
      : 'Act 1 — Sunny Plains';
    var evBar = document.getElementById('wmEventBar');
    if (evBar) {
      evBar.style.display = isEv ? 'flex' : 'none';
      var bP = document.getElementById('wmBtnPrison'), bPo = document.getElementById('wmBtnPolice');
      if (bP) bP.classList.toggle('active', actId === 'prison');
      if (bPo) {
        bPo.classList.toggle('active', actId === 'police');
        bPo.style.opacity = State.prisonCompleted ? '1' : '0.45';
      }
      var pcE = document.getElementById('wmPC'), poE = document.getElementById('wmPoliceC');
      if (pcE) pcE.textContent = State.prisonCoins;
      if (poE) poE.textContent = State.policeCoins;
      UI.renderCoinIcons(evBar);
    }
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
    var pCur;
    if (this._isEventAct()) {
      var uEv = State.actId === 'police' ? State.policeUnlockedLevel : State.prisonUnlockedLevel;
      pCur = this._worldPos(Math.max(0, Math.min(4, uEv - 1)));
    } else {
      var dark = State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 15 : 10;
      var curLvl = Math.max(1 + off, Math.min(maxP, State.unlockedLevels));
      pCur = this._worldPos(curLvl - 1 - off);
    }
    this.targetCamX = this._clampCam(pCur.x - this.w * 0.45);
    if (instant) this.camX = this.targetCamX;
    else Audio.click();
    document.getElementById('wmTooltip').style.display = 'none';
  },

  _bindEvents: function() {
    var self = this, cv = this.cv;
    cv.addEventListener('mousedown', function(e) {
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
      for (var i = 0; i < self._nodeCount(); i++) {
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

  back: function() { this.stop(); if (this._isEventAct()) UI.openEventMenu('prison'); else UI.openActs(State.chapterIdx); },
  stop: function() { if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; } },
  resize: function() {
    if (!this.cv) return;
    this.w = this.cv.width = window.innerWidth;
    this.h = this.cv.height = window.innerHeight;
    this.worldW = this._isEventAct() ? Math.max(Math.round(this.w * 1.85), 1950) : Math.max(Math.round(this.w * 2.50), 2700);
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

    var isEv = this._isEventAct();
    if (isEv) this._drawPrisonMap(c, w, h, State.actId === 'police');
    else if (dark) this._drawDarkForest(c, w, h);
    else this._drawPlains(c, w, h);

    c.save();
    c.translate(-this.camX, 0);
    this._drawPath(c, dark || isEv);
    if (!dark && !isEv) this._drawBridge(c);
    this._drawUnlockDecos(c, dark || isEv);
    this._drawNodes(c, dark || isEv);
    c.restore();

    this._drawScrollBar(c, w, h, dark);
  },

  // ═══════════════════════════════════════════════════════════
  // ACTE 1 : SUNNY PLAINS — EDITION "DINGUERIE" (v2.5)
  // ═══════════════════════════════════════════════════════════
  _drawPlains: function(c, w, h) {
    var t = this.t, W = this.worldW, horY = h * 0.34;

    // 1. Ciel azur radieux + dégradé doré à l'horizon
    var sky = c.createLinearGradient(0, 0, 0, horY + 46);
    sky.addColorStop(0, '#146ec8');
    sky.addColorStop(0.45, '#58c0f8');
    sky.addColorStop(0.82, '#c8f4d4');
    sky.addColorStop(1, '#fff6cc');
    c.fillStyle = sky; c.fillRect(0, 0, w, horY + 46);

    // Soleil radieux + god-rays volumétriques doux
    var sx = w * 0.15 - this.camX * 0.05, sy = h * 0.10;
    var sg = c.createRadialGradient(sx, sy, 14, sx, sy, w * 0.36);
    sg.addColorStop(0, 'rgba(255, 255, 228, 0.98)');
    sg.addColorStop(0.25, 'rgba(255, 236, 130, 0.42)');
    sg.addColorStop(0.60, 'rgba(255, 224, 110, 0.10)');
    sg.addColorStop(1, 'rgba(255, 220, 100, 0)');
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, w * 0.36, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(sx, sy);
    for (var ri = 0; ri < 7; ri++) {
      var ra = 0.25 + ri * 0.22 + Math.sin(t * 0.008 + ri) * 0.025;
      c.fillStyle = 'rgba(255, 252, 210, 0.075)';
      c.beginPath(); c.moveTo(0, 0);
      c.lineTo(Math.cos(ra - 0.045) * w * 1.2, Math.sin(ra - 0.045) * w * 1.2);
      c.lineTo(Math.cos(ra + 0.045) * w * 1.2, Math.sin(ra + 0.045) * w * 1.2);
      c.closePath(); c.fill();
    }
    c.restore();

    // Nuages sur 2 plans de parallaxe (lointains + proches volumineux)
    c.save();
    c.translate(-this.camX * 0.14, 0);
    for (var ci = 0; ci < 12; ci++) {
      var cx = ((ci * 0.10 + t * 0.00006) % 1.22 - 0.08) * W * 0.72;
      var cy = (0.045 + (ci % 3) * 0.046) * h;
      var cw = 52 + (ci % 3) * 26;
      c.fillStyle = 'rgba(170, 212, 245, 0.50)';
      c.beginPath(); c.ellipse(cx, cy + 8, cw * 0.96, cw * 0.24, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.94)';
      c.beginPath();
      c.ellipse(cx, cy, cw, cw * 0.28, 0, 0, Math.PI * 2);
      c.ellipse(cx - cw * 0.45, cy + 4, cw * 0.62, cw * 0.23, 0, 0, Math.PI * 2);
      c.ellipse(cx + cw * 0.46, cy + 3, cw * 0.58, cw * 0.22, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Oiseaux en vol en V
    c.save();
    c.translate(-this.camX * 0.24, 0);
    c.strokeStyle = 'rgba(22, 48, 76, 0.65)'; c.lineWidth = 2;
    for (var bi = 0; bi < 10; bi++) {
      var bx = ((bi * 260 + t * 0.90) % (W * 0.85 + 140)) - 70;
      var by = h * (0.08 + (bi % 4) * 0.038) + Math.sin(t * 0.05 + bi) * 7;
      var wing = Math.sin(t * 0.24 + bi * 1.4) * 5.2;
      c.beginPath(); c.moveTo(bx - 8, by + wing); c.quadraticCurveTo(bx - 3, by - 4, bx, by);
      c.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + wing); c.stroke();
    }
    c.restore();

    // 2. TROIS PLANS DE MONTAGNES EN PARALLAXE + CHÂTEAU LOINTAIN SUR LA CRÊTE !
    var mBase = horY + 42;
    // Plan 1 : Pics lointains brumeux + château royal sur un sommet
    c.save();
    c.translate(-this.camX * 0.22, 0);
    c.fillStyle = '#7ea6cc';
    [[0.06, 235], [0.22, 270], [0.38, 240], [0.55, 290], [0.72, 250], [0.90, 275]].forEach(function(m) {
      var mx = m[0] * (W * 0.66), r = m[1];
      c.beginPath(); c.moveTo(mx - r * 1.35, mBase); c.lineTo(mx, horY - r * 0.72); c.lineTo(mx + r * 1.35, mBase); c.closePath(); c.fill();
    });
    // Silhouette de château sur la montagne lointaine (x ~ 0.55)
    var castX = 0.55 * (W * 0.66), castY = horY - 290 * 0.72 + 12;
    c.fillStyle = '#4e6c90';
    c.fillRect(castX - 24, castY - 14, 48, 22);
    c.fillRect(castX - 28, castY - 28, 12, 34);
    c.fillRect(castX + 16, castY - 28, 12, 34);
    c.fillRect(castX - 8, castY - 38, 16, 44);
    c.fillStyle = '#3c5678';
    c.beginPath();
    c.moveTo(castX - 30, castY - 28); c.lineTo(castX - 22, castY - 40); c.lineTo(castX - 14, castY - 28);
    c.moveTo(castX + 14, castY - 28); c.lineTo(castX + 22, castY - 40); c.lineTo(castX + 30, castY - 28);
    c.moveTo(castX - 10, castY - 38); c.lineTo(castX, castY - 54); c.lineTo(castX + 10, castY - 38);
    c.fill();
    // Petit étendard flottant au sommet du château
    c.strokeStyle = '#3c5678'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(castX, castY - 54); c.lineTo(castX, castY - 64); c.stroke();
    c.fillStyle = '#ff5844';
    c.beginPath(); c.moveTo(castX, castY - 64); c.lineTo(castX + 12, castY - 61 + Math.sin(t * 0.12) * 2); c.lineTo(castX, castY - 58); c.closePath(); c.fill();
    c.restore();

    // Plan 2 : Chaîne alpine intermédiaire
    c.save();
    c.translate(-this.camX * 0.34, 0);
    c.fillStyle = '#5e8eb2';
    [[0.12, 210], [0.28, 250], [0.46, 220], [0.64, 260], [0.82, 230], [1.00, 245]].forEach(function(m) {
      var mx = m[0] * (W * 0.70), r = m[1];
      c.beginPath(); c.moveTo(mx - r * 1.25, mBase); c.lineTo(mx, horY - r * 0.65); c.lineTo(mx + r * 1.25, mBase); c.closePath(); c.fill();
    });
    c.restore();

    // Plan 3 : Sommets enneigés détaillés avec versants ombrés
    c.save();
    c.translate(-this.camX * 0.46, 0);
    var peaks = [
      [0.04, 185], [0.14, 245], [0.25, 200], [0.36, 265], [0.47, 215],
      [0.58, 248], [0.70, 205], [0.82, 268], [0.94, 220], [1.06, 195]
    ];
    peaks.forEach(function(m) {
      var mx = m[0] * (W * 0.72), r = m[1];
      var peakY = horY - r * 0.63;
      var mg = c.createLinearGradient(mx, peakY, mx, mBase);
      mg.addColorStop(0, '#547fa8'); mg.addColorStop(0.58, '#42765e'); mg.addColorStop(1, '#32683a');
      c.fillStyle = mg;
      c.beginPath(); c.moveTo(mx - r * 1.15, mBase); c.lineTo(mx, peakY); c.lineTo(mx + r * 1.15, mBase); c.closePath(); c.fill();
      c.fillStyle = 'rgba(18, 36, 58, 0.18)';
      c.beginPath(); c.moveTo(mx, peakY); c.lineTo(mx + r * 1.15, mBase); c.lineTo(mx + r * 0.10, mBase); c.closePath(); c.fill();
      c.fillStyle = 'rgba(250, 254, 255, 0.95)';
      c.beginPath();
      c.moveTo(mx, peakY);
      c.lineTo(mx - r * 0.34, peakY + r * 0.28);
      c.lineTo(mx - r * 0.10, peakY + r * 0.22);
      c.lineTo(mx + r * 0.08, peakY + r * 0.30);
      c.lineTo(mx + r * 0.32, peakY + r * 0.25);
      c.closePath(); c.fill();
    });
    c.restore();

    // Brume dorée de vallée sur l'horizon
    var vMist = c.createLinearGradient(0, horY - 22, 0, horY + 38);
    vMist.addColorStop(0, 'rgba(240, 252, 228, 0)');
    vMist.addColorStop(0.5, 'rgba(240, 252, 215, 0.34)');
    vMist.addColorStop(1, 'rgba(130, 210, 90, 0)');
    c.fillStyle = vMist; c.fillRect(0, horY - 22, w, 60);

    // 3. Monde scrollable (1:1 avec camX)
    c.save();
    c.translate(-this.camX, 0);

    var meadow = c.createLinearGradient(0, horY - 10, 0, h);
    meadow.addColorStop(0, '#7cd252'); meadow.addColorStop(0.45, '#54b234'); meadow.addColorStop(1, '#2c761c');
    c.fillStyle = meadow; c.fillRect(0, horY - 10, W, h - horY + 10);

    // Collines douces continues
    c.fillStyle = '#88dc5a';
    c.beginPath();
    c.moveTo(0, horY + 14);
    for (var hx = 0; hx <= W; hx += 300) {
      c.quadraticCurveTo(hx + 150, horY - 32, hx + 300, horY + 10);
    }
    c.lineTo(W, horY + 115); c.lineTo(0, horY + 115); c.closePath(); c.fill();

    // Halos de lumière solaire sur l'herbe
    c.fillStyle = 'rgba(200, 255, 130, 0.11)';
    c.beginPath(); c.ellipse(W * 0.22, h * 0.65, W * 0.17, h * 0.14, -0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(W * 0.66, h * 0.56, W * 0.18, h * 0.13, 0.08, 0, Math.PI * 2); c.fill();

    // Village vivant près du Niveau 1 : Maison + Potager + Puits + Charrette !
    this._drawPlayerHouse(c, W * 0.032, horY + 62, t);
    this._drawGardenPatch(c, W * 0.078, horY + 86);
    this._drawWoodenWell(c, W * 0.112, horY + 66);
    this._drawHayCart(c, W * 0.285, horY + 72);

    // Fermes rouges + silos + moulins à vent
    this._drawBarn(c, W * 0.145, horY + 34);
    this._drawBarn(c, W * 0.64, horY + 28);
    this._drawWindmill(c, W * 0.225, horY + 22, t);
    this._drawWindmill(c, W * 0.75, horY + 20, t + 45);

    // Champs de tournesols dorés + épouvantail
    this._drawSunflowerField(c, W * 0.155, h * 0.45, 9, t);
    this._drawSunflowerField(c, W * 0.54, h * 0.44, 10, t + 20);
    this._drawScarecrow(c, W * 0.595, h * 0.44, t);

    // Clôtures en bois + bottes de foin
    [[0.06, 0.44, 150], [0.51, 0.43, 175], [0.79, 0.45, 165]].forEach(function(fn) {
      var fx0 = fn[0] * W, fy0 = fn[1] * h, fw = fn[2];
      c.fillStyle = '#7e5024'; c.strokeStyle = '#341c08'; c.lineWidth = 1.4;
      c.fillRect(fx0, fy0 - 11, fw, 4); c.fillRect(fx0, fy0 - 3, fw, 4);
      for (var px = fx0; px <= fx0 + fw; px += 22) { c.fillRect(px - 2.5, fy0 - 16, 5, 22); c.strokeRect(px - 2.5, fy0 - 16, 5, 22); }
    });
    [[0.18, 0.47], [0.23, 0.49], [0.68, 0.46], [0.71, 0.47]].forEach(function(hb) {
      var hx2 = hb[0] * W, hy2 = hb[1] * h;
      c.fillStyle = '#e2b844'; c.strokeStyle = '#6c4a0c'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(hx2, hy2, 14, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#9c6e18'; c.beginPath(); c.arc(hx2 - 4, hy2, 5, 0, Math.PI * 2); c.stroke();
    });

    // 4. Cascade animée + ARC-EN-CIEL SUBTIL + Rivière scintillante + Poissons
    var srcX = W * 0.435, srcY = horY + 52;
    // Arc-en-ciel doux émergeant de la brume de cascade
    c.save();
    var rbCols = ['rgba(255,90,90,0.16)', 'rgba(255,180,60,0.16)', 'rgba(255,245,90,0.16)', 'rgba(90,235,120,0.16)', 'rgba(85,185,255,0.16)', 'rgba(175,110,255,0.15)'];
    for (var rb = 0; rb < rbCols.length; rb++) {
      c.strokeStyle = rbCols[rb]; c.lineWidth = 5;
      c.beginPath(); c.arc(srcX + 52, srcY + 12, 92 - rb * 5, Math.PI * 1.05, Math.PI * 1.92); c.stroke();
    }
    c.restore();

    // Rocher de la cascade
    c.fillStyle = '#6f7872'; c.strokeStyle = '#2d3430'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(srcX, srcY - 20, 52, 24, 0, Math.PI, 0); c.lineTo(srcX + 52, srcY + 6); c.lineTo(srcX - 52, srcY + 6); c.closePath(); c.fill(); c.stroke();
    // Chute d'eau animée
    var wfG = c.createLinearGradient(srcX, srcY - 28, srcX, srcY + 6);
    wfG.addColorStop(0, '#c4f8ff'); wfG.addColorStop(1, '#28b4e0');
    c.fillStyle = wfG; c.fillRect(srcX - 20, srcY - 26, 40, 32);
    c.strokeStyle = 'rgba(255,255,255,0.82)'; c.lineWidth = 2.4; c.setLineDash([6, 8]); c.lineDashOffset = -t * 1.2;
    c.beginPath(); c.moveTo(srcX - 10, srcY - 24); c.lineTo(srcX - 10, srcY + 4); c.moveTo(srcX + 2, srcY - 24); c.lineTo(srcX + 2, srcY + 4); c.moveTo(srcX + 11, srcY - 24); c.lineTo(srcX + 11, srcY + 4); c.stroke();
    c.setLineDash([]);

    // Bassin + écume animée
    c.fillStyle = '#d4be86'; c.beginPath(); c.ellipse(srcX, srcY + 4, 62, 24, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#36bce2'; c.beginPath(); c.ellipse(srcX, srcY + 4, 50, 18, 0, 0, Math.PI * 2); c.fill();
    for (var fm = 0; fm < 6; fm++) {
      var fr = 5 + Math.sin(t * 0.14 + fm * 1.4) * 2.5;
      c.fillStyle = 'rgba(245, 254, 255, 0.88)';
      c.beginPath(); c.arc(srcX - 20 + fm * 8, srcY + 4 + Math.cos(t * 0.16 + fm) * 2, fr, 0, Math.PI * 2); c.fill();
    }

    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#d4be86'; c.lineWidth = 88;
    this._riverPath(c, W, h, horY); c.stroke();
    var rg = c.createLinearGradient(srcX, srcY, srcX - 60, h);
    rg.addColorStop(0, '#40caf0'); rg.addColorStop(0.5, '#2494c8'); rg.addColorStop(1, '#166aa4');
    c.strokeStyle = rg; c.lineWidth = 68;
    this._riverPath(c, W, h, horY); c.stroke();
    c.strokeStyle = 'rgba(230, 252, 255, 0.60)'; c.lineWidth = 14; c.setLineDash([20, 26]); c.lineDashOffset = -t * 0.7;
    this._riverPath(c, W, h, horY); c.stroke();
    c.restore();

    // Poisson sauteur
    var fishCycle = (t % 210) / 210;
    if (fishCycle < 0.25) {
      var fu = fishCycle / 0.25;
      var fx3 = W * 0.43 + (fu - 0.5) * 36;
      var fy3 = h * 0.78 - Math.sin(fu * Math.PI) * 28;
      c.save(); c.translate(fx3, fy3); c.rotate((fu - 0.5) * 1.4);
      c.fillStyle = '#ff9944'; c.strokeStyle = '#5a2204'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(0, 0, 8.5, 4.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-7, 0); c.lineTo(-14, -4.5); c.lineTo(-14, 4.5); c.closePath(); c.fill();
      c.restore();
    }

    // 5. ZONE BOSS LÉGENDAIRE (NIVEAU 10) : Terre calcinée + fissures de lave + bannières de guerre + éclairs
    var p10 = this._worldPos(9);
    c.save();
    var bg10 = c.createRadialGradient(p10.x, p10.y, 16, p10.x, p10.y, 165);
    bg10.addColorStop(0, 'rgba(155, 22, 16, 0.68)');
    bg10.addColorStop(0.52, 'rgba(72, 20, 22, 0.36)');
    bg10.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bg10; c.beginPath(); c.ellipse(p10.x, p10.y + 8, 165, 86, 0, 0, Math.PI * 2); c.fill();
    // Fissures incandescentes
    var glowE = 0.55 + Math.sin(t * 0.1) * 0.25;
    c.strokeStyle = 'rgba(255, 110, 35, ' + glowE.toFixed(2) + ')'; c.lineWidth = 2.6;
    for (var crk = 0; crk < 6; crk++) {
      var ca = crk * 1.05 + 0.25;
      c.beginPath(); c.moveTo(p10.x + Math.cos(ca) * 36, p10.y + Math.sin(ca) * 20);
      c.lineTo(p10.x + Math.cos(ca) * 86, p10.y + Math.sin(ca) * 46); c.stroke();
    }
    // Deux bannières de guerre rouges autour du Boss
    [-76, 76].forEach(function(bo, bi2) {
      var bx2 = p10.x + bo, by2 = p10.y + 8;
      c.fillStyle = '#3a2214'; c.fillRect(bx2 - 2.5, by2 - 58, 5, 62);
      c.fillStyle = '#c81c24'; c.strokeStyle = '#280608'; c.lineWidth = 1.6;
      var waveB = Math.sin(t * 0.14 + bi2) * 4;
      c.beginPath(); c.moveTo(bx2, by2 - 54); c.lineTo(bx2 + 24, by2 - 46 + waveB); c.lineTo(bx2 + 18, by2 - 34 + waveB); c.lineTo(bx2, by2 - 28); c.closePath(); c.fill(); c.stroke();
    });
    // Nuages d'orage + éclairs
    c.fillStyle = 'rgba(34, 18, 44, 0.78)';
    c.beginPath(); c.ellipse(p10.x, horY - 14, 125, 36, 0, 0, Math.PI * 2); c.ellipse(p10.x - 56, horY - 4, 72, 24, 0, 0, Math.PI * 2); c.fill();
    if (Math.sin(t * 0.17) > 0.90) {
      c.strokeStyle = '#fff599'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(p10.x + 12, horY + 10); c.lineTo(p10.x - 6, horY + 48); c.lineTo(p10.x + 12, horY + 54); c.lineTo(p10.x - 10, horY + 90); c.stroke();
    }
    c.restore();

    // 6. Arbres feuillus, panneaux, nénuphars, papillons, fleurs & PÉTALES VOLANTS
    var trees = [
      [0.09, 0.42, 1.10], [0.19, 0.84, 1.22], [0.30, 0.44, 1.12],
      [0.37, 0.82, 1.18], [0.49, 0.40, 1.08], [0.56, 0.80, 1.22], [0.65, 0.40, 1.08],
      [0.74, 0.84, 1.18], [0.83, 0.42, 1.14], [0.91, 0.82, 1.22], [0.98, 0.68, 1.12]
    ];
    trees.forEach(function(tr, i) {
      var x = tr[0] * W, y = tr[1] * h, s = tr[2], sway = Math.sin(t * 0.025 + i) * 2.5;
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = 'rgba(16, 48, 12, 0.28)'; c.beginPath(); c.ellipse(8, 22, 26, 8.5, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6c3e18'; c.strokeStyle = '#2d1808'; c.lineWidth = 1.8;
      c.fillRect(-5, -2, 10, 25); c.strokeRect(-5, -2, 10, 25);
      c.fillStyle = '#207616'; c.beginPath(); c.arc(sway - 13, -3, 17, 0, Math.PI * 2); c.arc(sway + 13, -3, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38aa24'; c.beginPath(); c.arc(sway, -13, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(185, 250, 110, 0.38)'; c.beginPath(); c.ellipse(sway - 5, -20, 12, 7.5, -0.3, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    [[0.20, 0.65], [0.55, 0.56], [0.83, 0.60]].forEach(function(sg2) {
      var sx2 = sg2[0] * W, sy2 = sg2[1] * h;
      c.fillStyle = '#6a3c16'; c.fillRect(sx2 - 2, sy2 - 18, 4, 24);
      c.fillStyle = '#a8682c'; c.strokeStyle = '#321a08'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(sx2 - 12, sy2 - 18); c.lineTo(sx2 + 12, sy2 - 18); c.lineTo(sx2 + 17, sy2 - 12); c.lineTo(sx2 + 12, sy2 - 6); c.lineTo(sx2 - 12, sy2 - 6); c.closePath(); c.fill(); c.stroke();
    });

    [[0.435, 0.52], [0.428, 0.74], [0.434, 0.88]].forEach(function(lp) {
      var lx = lp[0] * W, ly = lp[1] * h;
      c.fillStyle = '#2ea63a'; c.strokeStyle = '#144c18'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(lx, ly, 10, 0.25, Math.PI * 2 - 0.25); c.lineTo(lx, ly); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff98c4'; c.beginPath(); c.arc(lx - 2, ly - 2, 3.2, 0, Math.PI * 2); c.fill();
    });

    for (var bf = 0; bf < 11; bf++) {
      var bfx = (bf * 245 + 140 + Math.sin(t * 0.03 + bf) * 50) % W;
      var bfy = h * (0.45 + (bf % 3) * 0.14) + Math.cos(t * 0.05 + bf) * 18;
      var flap = Math.abs(Math.sin(t * 0.25 + bf)) * 5 + 1.5;
      c.fillStyle = bf % 3 === 0 ? '#ffe44d' : (bf % 3 === 1 ? '#ff77aa' : '#7ae8ff');
      c.beginPath(); c.ellipse(bfx - 3, bfy, flap, 3.2, -0.3, 0, Math.PI * 2); c.ellipse(bfx + 3, bfy, flap, 3.2, 0.3, 0, Math.PI * 2); c.fill();
    }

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

    // Pollen doré & pétales flottants dans la brise
    for (var pt = 0; pt < 38; pt++) {
      var px2 = ((pt * 97 + t * 0.55) % (W + 40)) - 20;
      var py2 = horY + 10 + ((pt * 71 + Math.sin(t * 0.03 + pt) * 28) % (h - horY - 30));
      c.fillStyle = pt % 3 === 0 ? 'rgba(255, 240, 130, 0.72)' : (pt % 3 === 1 ? 'rgba(255, 195, 220, 0.68)' : 'rgba(255, 255, 255, 0.60)');
      c.beginPath(); c.ellipse(px2, py2, 3.2, 1.8, t * 0.04 + pt, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  },

  _drawGardenPatch: function(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#5c3c1e'; c.strokeStyle = '#2d1a0c'; c.lineWidth = 1.6;
    c.fillRect(-34, -14, 68, 28); c.strokeRect(-34, -14, 68, 28);
    for (var row = -7; row <= 7; row += 7) {
      for (var col = -24; col <= 24; col += 12) {
        c.fillStyle = (row === 0) ? '#f08222' : '#4ec438';
        c.beginPath(); c.arc(col, row, 4, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  },

  _drawWoodenWell: function(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#7e848a'; c.strokeStyle = '#262a2e'; c.lineWidth = 1.6;
    c.fillRect(-12, -2, 24, 14); c.strokeRect(-12, -2, 24, 14);
    c.fillStyle = '#5a3616'; c.fillRect(-10, -20, 3.5, 19); c.fillRect(6.5, -20, 3.5, 19);
    c.fillStyle = '#a83424';
    c.beginPath(); c.moveTo(-16, -18); c.lineTo(0, -30); c.lineTo(16, -18); c.closePath(); c.fill(); c.stroke();
    c.restore();
  },

  _drawHayCart: function(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#e2b844'; c.strokeStyle = '#6c4a0c'; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(0, -10, 18, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#7e4c20'; c.strokeStyle = '#2e1808'; c.lineWidth = 1.6;
    c.fillRect(-20, -6, 40, 10); c.strokeRect(-20, -6, 40, 10);
    [-12, 12].forEach(function(wx) {
      c.fillStyle = '#5a3210'; c.beginPath(); c.arc(wx, 6, 7, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#d4a658'; c.beginPath(); c.arc(wx, 6, 2.5, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  },

  _drawPlayerHouse: function(c, x, y, t) {
    c.save(); c.translate(x, y);
    for (var sm = 0; sm < 4; sm++) {
      var sp = ((t * 0.012 + sm * 0.25) % 1);
      c.fillStyle = 'rgba(245, 248, 255, ' + ((1 - sp) * 0.58).toFixed(2) + ')';
      c.beginPath(); c.arc(16 + Math.sin(sp * 4 + sm) * 6, -42 - sp * 38, 4 + sp * 9, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#8b4634'; c.strokeStyle = '#2d140c'; c.lineWidth = 1.6;
    c.fillRect(11, -44, 10, 22); c.strokeRect(11, -44, 10, 22);
    c.fillStyle = '#f2e4c4'; c.strokeStyle = '#3a2410'; c.lineWidth = 2;
    c.fillRect(-26, -18, 52, 34); c.strokeRect(-26, -18, 52, 34);
    c.fillStyle = '#c83424';
    c.beginPath(); c.moveTo(-32, -16); c.lineTo(0, -40); c.lineTo(32, -16); c.closePath(); c.fill(); c.stroke();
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
    var len = 122;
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
    [-len / 2, 0, len / 2].forEach(function(pp) {
      c.fillStyle = '#4e2a0c'; c.fillRect(pp - 4, -24, 8, 9); c.fillRect(pp - 4, 15, 8, 9);
      c.fillStyle = '#ffdf70'; c.beginPath(); c.arc(pp, -23, 2.5, 0, Math.PI * 2); c.fill();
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
  // ACTE 2 : DARK FOREST — EDITION "DINGUERIE" (v2.5)
  // ═══════════════════════════════════════════════════════════
  _drawDarkForest: function(c, w, h) {
    var t = this.t, W = this.worldW, horY = h * 0.34;

    // 1. Ciel nocturne profond + Aurores boréales 3 couches à rideaux lumineux
    var sky = c.createLinearGradient(0, 0, 0, horY + 26);
    sky.addColorStop(0, '#02040f'); sky.addColorStop(0.55, '#091230'); sky.addColorStop(1, '#0c2822');
    c.fillStyle = sky; c.fillRect(0, 0, w, horY + 26);

    for (var ab = 0; ab < 3; ab++) {
      c.save();
      var aur = c.createLinearGradient(0, h * (0.03 + ab * 0.045), w, h * (0.23 + ab * 0.035));
      aur.addColorStop(0, 'rgba(50, 220, 160, 0)');
      aur.addColorStop(0.32, ab === 0 ? 'rgba(65, 255, 195, 0.24)' : ab === 1 ? 'rgba(165, 95, 255, 0.22)' : 'rgba(65, 210, 255, 0.18)');
      aur.addColorStop(0.68, ab === 0 ? 'rgba(135, 105, 255, 0.20)' : ab === 1 ? 'rgba(75, 235, 255, 0.18)' : 'rgba(110, 255, 165, 0.16)');
      aur.addColorStop(1, 'rgba(60, 120, 255, 0)');
      c.fillStyle = aur;
      c.beginPath();
      c.ellipse(w * (0.46 + Math.sin(t * 0.008 + ab * 2.1) * 0.09), h * (0.11 + ab * 0.045), w * 0.58, h * 0.068, -0.07 + ab * 0.07, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Étoiles scintillantes + étoiles filantes
    for (var i = 0; i < 150; i++) {
      var sx = ((i * 173 + 29 - this.camX * 0.07) % w + w) % w, sy = (i * 89 + 8) % (horY - 20);
      var sa = 0.25 + Math.abs(Math.sin(t * 0.035 + i * 0.8)) * 0.75;
      c.fillStyle = i % 7 === 0 ? ('rgba(180, 240, 255, ' + sa.toFixed(2) + ')') : ('rgba(235, 244, 255, ' + sa.toFixed(2) + ')');
      c.beginPath(); c.arc(sx, sy, (i % 5 === 0 ? 2.0 : 1.0), 0, Math.PI * 2); c.fill();
    }
    var starC = (t % 260) / 260;
    if (starC < 0.14) {
      var su = starC / 0.14;
      var stX = w * 0.20 + su * 270, stY = h * 0.04 + su * 95;
      var stG = c.createLinearGradient(stX, stY, stX - 65, stY - 24);
      stG.addColorStop(0, 'rgba(255,255,255,0.96)'); stG.addColorStop(1, 'rgba(110,235,255,0)');
      c.strokeStyle = stG; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(stX, stY); c.lineTo(stX - 65, stY - 24); c.stroke();
    }

    // Grande Lune à cratères + halo spectral + vol de chauves-souris
    var mx = w * 0.82 - this.camX * 0.05, my = h * 0.13, mr = 48;
    var mh = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4.5);
    mh.addColorStop(0, 'rgba(205, 235, 255, 0.38)'); mh.addColorStop(0.5, 'rgba(95, 165, 255, 0.10)'); mh.addColorStop(1, 'rgba(40, 70, 150, 0)');
    c.fillStyle = mh; c.beginPath(); c.arc(mx, my, mr * 4.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f2f7ff'; c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(145, 165, 205, 0.48)';
    [[11, 8, 8], [-15, 5, 5.8], [3, -16, 4.8], [-5, 17, 4.2]].forEach(function(cr) {
      c.beginPath(); c.arc(mx + cr[0], my + cr[1], cr[2], 0, Math.PI * 2); c.fill();
    });
    c.fillStyle = '#060916';
    for (var bt = 0; bt < 7; bt++) {
      var btx = mx - 74 + ((bt * 28 + t * 0.8) % 155);
      var bty = my - 26 + Math.sin(t * 0.08 + bt * 1.6) * 20 + (bt % 2) * 12;
      var bw = 6.8 + Math.sin(t * 0.35 + bt) * 3;
      c.beginPath(); c.moveTo(btx, bty); c.lineTo(btx - bw, bty - 4); c.lineTo(btx - bw * 0.5, bty + 2);
      c.lineTo(btx + bw * 0.5, bty + 2); c.lineTo(btx + bw, bty - 4); c.closePath(); c.fill();
    }

    // 2. Forêt de pins sur 3 plans en parallaxe
    var drawPineRow = function(camF, yBase, col, count, minH, maxH, seed) {
      c.save(); c.translate(-camF, 0);
      c.fillStyle = col;
      for (var pi = 0; pi < count; pi++) {
        var px = (pi / count) * (W * 0.82) + ((pi * 37 + seed) % 28) - 14;
        var ph = minH + ((pi * 53 + seed) % (maxH - minH));
        c.beginPath(); c.moveTo(px, yBase - ph); c.lineTo(px - ph * 0.38, yBase + 25); c.lineTo(px + ph * 0.38, yBase + 25); c.closePath(); c.fill();
      }
      c.restore();
    };
    drawPineRow(this.camX * 0.30, horY - 6, '#0f2d28', 54, 62, 112, 5);
    drawPineRow(this.camX * 0.44, horY + 4, '#0b221e', 48, 76, 134, 11);
    drawPineRow(this.camX * 0.56, horY + 18, '#071713', 38, 86, 150, 27);

    // 3. Sol forestier scrollable (1:1 avec camX)
    c.save();
    c.translate(-this.camX, 0);

    var gr = c.createLinearGradient(0, horY, 0, h);
    gr.addColorStop(0, '#103022'); gr.addColorStop(0.5, '#092015'); gr.addColorStop(1, '#040e09');
    c.fillStyle = gr; c.fillRect(0, horY, W, h - horY);

    // 2 étangs bioluminescents + reflets lunaires + ondes concentriques
    [[0.46, 0.84, 168, 52], [0.76, 0.82, 156, 48]].forEach(function(ep) {
      var px = ep[0] * W, py = ep[1] * h, pw = ep[2], ph = ep[3];
      var pg = c.createRadialGradient(px, py, 8, px, py, pw);
      pg.addColorStop(0, '#1c7698'); pg.addColorStop(0.65, '#0a3044'); pg.addColorStop(1, '#061822');
      c.fillStyle = pg; c.beginPath(); c.ellipse(px, py, pw, ph, 0.04, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(105, 245, 235, 0.44)'; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = 'rgba(220, 245, 255, 0.25)';
      c.beginPath(); c.ellipse(px + 20, py - 4, 26 + Math.sin(t * 0.06) * 4, 7.5, 0, 0, Math.PI * 2); c.fill();
      for (var ri = 0; ri < 3; ri++) {
        var rp = (ri * 0.33 + t * 0.006) % 1;
        c.strokeStyle = 'rgba(135, 250, 245, ' + ((1 - rp) * 0.42).toFixed(2) + ')'; c.lineWidth = 1.8;
        c.beginPath(); c.ellipse(px, py, pw * rp, ph * rp, 0.04, 0, Math.PI * 2); c.stroke();
      }
    });

    // Arbres géants noueux à lierre bioluminescent
    [[0.07, 0.44], [0.38, 0.41], [0.68, 0.41], [0.92, 0.44]].forEach(function(at, idx) {
      var ax = at[0] * W, ay = at[1] * h;
      c.save(); c.translate(ax, ay);
      c.fillStyle = '#1b1d22'; c.strokeStyle = '#080c0a'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-16, 18); c.quadraticCurveTo(-8, -10, -11, -36); c.lineTo(11, -36); c.quadraticCurveTo(8, -10, 18, 18); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#0d281e';
      c.beginPath(); c.arc(0, -44, 30, 0, Math.PI * 2); c.arc(-22, -32, 20, 0, Math.PI * 2); c.arc(22, -32, 20, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(90, 255, 205, ' + (0.60 + Math.sin(t * 0.05 + idx) * 0.25).toFixed(2) + ')'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-6, -36); c.quadraticCurveTo(6, -16, -4, 8); c.stroke();
      c.restore();
    });

    // SANCTUAIRES RUNIQUES : Arches en pierre + CRISTAUX ARCANIQUES EN LÉVITATION !
    [[0.18, 0.42], [0.50, 0.42], [0.81, 0.42]].forEach(function(ar, ri2) {
      var ax = ar[0] * W, ay = ar[1] * h;
      c.save(); c.translate(ax, ay);
      c.fillStyle = '#344240'; c.strokeStyle = '#0c1412'; c.lineWidth = 2;
      c.fillRect(-28, -36, 12, 44); c.strokeRect(-28, -36, 12, 44);
      c.fillRect(16, -36, 12, 44); c.strokeRect(16, -36, 12, 44);
      c.beginPath(); c.arc(0, -36, 28, Math.PI, 0); c.lineTo(16, -36); c.arc(0, -36, 16, 0, Math.PI, true); c.closePath(); c.fill(); c.stroke();
      var rPulse = 0.55 + Math.sin(t * 0.06 + ri2) * 0.35;
      c.fillStyle = 'rgba(130, 255, 215, ' + rPulse.toFixed(2) + ')';
      c.fillRect(-24, -26, 4, 9); c.fillRect(20, -22, 4, 9);
      // Cristal arcanique flottant au centre de l'arche
      var cryY = -28 + Math.sin(t * 0.07 + ri2 * 2) * 5;
      var cg = c.createRadialGradient(0, cryY, 2, 0, cryY, 22);
      cg.addColorStop(0, ri2 % 2 === 0 ? 'rgba(110, 255, 220, 0.55)' : 'rgba(195, 115, 255, 0.55)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = cg; c.beginPath(); c.arc(0, cryY, 22, 0, Math.PI * 2); c.fill();
      c.fillStyle = ri2 % 2 === 0 ? '#9affeb' : '#e0a8ff'; c.strokeStyle = '#120820'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, cryY - 12); c.lineTo(6, cryY); c.lineTo(0, cryY + 12); c.lineTo(-6, cryY); c.closePath(); c.fill(); c.stroke();
      c.restore();
    });

    // Réverbères spectraux
    [[0.12, 0.58], [0.32, 0.46], [0.60, 0.58], [0.80, 0.44]].forEach(function(lm, li) {
      var lx = lm[0] * W, ly = lm[1] * h;
      var flk = 0.85 + Math.sin(t * 0.14 + li * 2) * 0.15;
      var lh = c.createRadialGradient(lx, ly - 32, 3, lx, ly - 32, 62 * flk);
      lh.addColorStop(0, 'rgba(85, 255, 200, 0.48)'); lh.addColorStop(1, 'rgba(20, 120, 100, 0)');
      c.fillStyle = lh; c.beginPath(); c.arc(lx, ly - 32, 62 * flk, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b2422'; c.fillRect(lx - 2.5, ly - 28, 5, 34);
      c.fillStyle = '#7affd4'; c.strokeStyle = '#0c1412'; c.lineWidth = 1.6;
      c.fillRect(lx - 6, ly - 38, 12, 12); c.strokeRect(lx - 6, ly - 38, 12, 12);
    });

    // Buissons sombres avec yeux brillants qui clignent
    [[0.04, 0.84], [0.40, 0.84], [0.68, 0.84], [0.95, 0.82]].forEach(function(bu, bi) {
      var bx = bu[0] * W, by = bu[1] * h;
      c.fillStyle = '#071b10'; c.beginPath(); c.arc(bx, by, 24, 0, Math.PI * 2); c.arc(bx - 18, by + 6, 16, 0, Math.PI * 2); c.arc(bx + 18, by + 6, 16, 0, Math.PI * 2); c.fill();
      if (Math.sin(t * 0.04 + bi * 3) > -0.6) {
        c.fillStyle = bi % 2 === 0 ? '#ffe055' : '#cc66ff';
        c.beginPath(); c.arc(bx - 5, by - 2, 2.6, 0, Math.PI * 2); c.arc(bx + 5, by - 2, 2.6, 0, Math.PI * 2); c.fill();
      }
    });

    // BOSQUET DE CHAMPIGNONS GÉANTS BIOLUMINESCENTS (renforcé vers Forêt 4-5)
    [[0.11, 0.84, '#b975ff', 1.25], [0.22, 0.42, '#48f0c0', 1.15], [0.33, 0.82, '#b975ff', 1.2],
     [0.42, 0.46, '#cc66ff', 1.35], [0.48, 0.72, '#9a40ff', 1.45],
     [0.54, 0.78, '#ffd449', 1.25], [0.64, 0.42, '#b975ff', 1.15], [0.89, 0.84, '#48f0c0', 1.25]].forEach(function(sh) {
      var x = sh[0] * W, y = sh[1] * h, col = sh[2], s = sh[3];
      var gl = c.createRadialGradient(x, y - 16 * s, 2, x, y - 16 * s, 54 * s);
      gl.addColorStop(0, col + '66'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(x, y - 16 * s, 54 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d4e2d8'; c.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
      c.fillStyle = col; c.strokeStyle = '#120820'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y - 14 * s, 15 * s, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e8ffb0';
      c.beginPath(); c.arc(x - 5 * s, y - 20 * s, 2.2 * s, 0, Math.PI * 2); c.arc(x + 4 * s, y - 22 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
    });

    // Nappes de brume rampantes animées (2 vitesses)
    for (var mi = 0; mi < 8; mi++) {
      var mx2 = ((mi * 370 + t * (mi % 2 === 0 ? 0.38 : 0.22)) % (W + 340)) - 170;
      var my2 = horY + 55 + (mi % 3) * (h * 0.16);
      var mg2 = c.createRadialGradient(mx2, my2, 10, mx2, my2, 175);
      mg2.addColorStop(0, mi % 2 === 0 ? 'rgba(80, 200, 175, 0.13)' : 'rgba(145, 95, 225, 0.10)');
      mg2.addColorStop(1, 'rgba(40, 120, 110, 0)');
      c.fillStyle = mg2; c.beginPath(); c.ellipse(mx2, my2, 175, 34, 0, 0, Math.PI * 2); c.fill();
    }

    // Nuée dense de lucioles & spores lumineuses
    for (var fi = 0; fi < 75; fi++) {
      var ft = t * 0.018 + fi * 2.1;
      var fx = ((fi * 179 + Math.sin(ft * 0.5) * 48) % W + W) % W;
      var fy = horY + 16 + Math.sin(ft * 0.8 + fi) * h * 0.25 + (fi % 3) * h * 0.11;
      var fa = 0.28 + Math.abs(Math.sin(ft * 2.2 + fi)) * 0.72;
      c.fillStyle = fi % 3 === 0 ? ('rgba(195, 130, 255, ' + fa.toFixed(2) + ')') : (fi % 3 === 1 ? ('rgba(105, 255, 215, ' + fa.toFixed(2) + ')') : ('rgba(220, 255, 115, ' + fa.toFixed(2) + ')'));
      c.beginPath(); c.arc(fx, fy, 2.8, 0, Math.PI * 2); c.fill();
    }

    c.restore();
  },

  // ═══════════════════════════════════════════════════════════
  // WORLD MAP EVENT PRISON & CAMPAGNE POLICE — EDITION RÉALISTE (v4.1.1)
  // ═══════════════════════════════════════════════════════════
  _drawPrisonMap: function(c, w, h, isPolice) {
    var t = this.t, W = this.worldW, horY = h * 0.36;

    // 1. CIEL D'ORAGE PÉNITENTIAIRE HYPER-ATMOSPHÉRIQUE + LUNE VOILÉE
    var sky = c.createLinearGradient(0, 0, 0, horY + 26);
    if (isPolice) {
      sky.addColorStop(0, '#030816');
      sky.addColorStop(0.45, '#0b1b38');
      sky.addColorStop(0.82, '#1c3050');
      sky.addColorStop(1, '#30425c');
    } else {
      sky.addColorStop(0, '#090c14');
      sky.addColorStop(0.42, '#1e1b26');
      sky.addColorStop(0.76, '#482824');
      sky.addColorStop(1, '#7a4228');
    }
    c.fillStyle = sky; c.fillRect(0, 0, w, horY + 26);

    // Lune voilée dans la brume orageuse
    var moonX = w * 0.78 - this.camX * 0.04, moonY = h * 0.11;
    var mg = c.createRadialGradient(moonX, moonY, 10, moonX, moonY, 125);
    mg.addColorStop(0, isPolice ? 'rgba(180, 220, 255, 0.38)' : 'rgba(255, 225, 185, 0.34)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = mg; c.beginPath(); c.arc(moonX, moonY, 125, 0, Math.PI * 2); c.fill();
    c.fillStyle = isPolice ? '#dcecff' : '#ffe8cc';
    c.beginPath(); c.arc(moonX, moonY, 24, 0, Math.PI * 2); c.fill();

    // Éclair lointain occasionnel au-dessus du complexe
    if (Math.sin(t * 0.11) > 0.965) {
      c.fillStyle = 'rgba(205, 230, 255, 0.12)';
      c.fillRect(0, 0, w, horY);
    }

    // Bancs de nuages orageux lourds (parallaxe 0.14)
    c.save(); c.translate(-this.camX * 0.14, 0);
    for (var ci = 0; ci < 11; ci++) {
      var cx = ((ci * 240 + t * 0.22) % (W + 220)) - 110;
      var cy = h * (0.055 + (ci % 3) * 0.048);
      c.fillStyle = isPolice ? 'rgba(18, 34, 62, 0.72)' : 'rgba(26, 22, 32, 0.72)';
      c.beginPath();
      c.ellipse(cx, cy, 105, 24, 0, 0, Math.PI * 2);
      c.ellipse(cx + 48, cy + 7, 72, 18, 0, 0, Math.PI * 2);
      c.ellipse(cx - 46, cy + 6, 62, 16, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // 2. SKYLINE LOINTAINE + COLLINES SOMBRES (parallaxe 0.24)
    c.save(); c.translate(-this.camX * 0.24, 0);
    c.fillStyle = isPolice ? '#0d192e' : '#181822';
    for (var si = 0; si < 22; si++) {
      var sx = si * 92;
      var sh = 38 + ((si * 47) % 68);
      var sw = 44 + ((si * 29) % 34);
      c.fillRect(sx, horY - sh + 16, sw, sh);
      if (si % 3 === 0) {
        c.fillStyle = 'rgba(255, 215, 130, 0.28)';
        c.fillRect(sx + 8, horY - sh + 24, 5, 5);
        c.fillRect(sx + 20, horY - sh + 34, 5, 5);
        c.fillStyle = isPolice ? '#0d192e' : '#181822';
      }
    }
    c.restore();

    // 3. GRAND COMPLEXE PÉNITENTIAIRE : BLOCS CELLULAIRES, CHÂTEAU D'EAU, ANTENNE RADIO (parallaxe 0.46)
    c.save(); c.translate(-this.camX * 0.46, 0);
    var blocks = [
      { x: 0.03, w: 185, h: 138, label: 'BLOC A' },
      { x: 0.21, w: 230, h: 162, label: 'BLOC B' },
      { x: 0.44, w: 205, h: 145, label: 'BLOC C' },
      { x: 0.65, w: 240, h: 170, label: 'HAUTE SÉC.' },
      { x: 0.87, w: 205, h: 150, label: 'BLOC X' }
    ];
    blocks.forEach(function(b, bi) {
      var bx = b.x * (W * 0.84), bw = b.w, bh = b.h, by = horY - bh + 20;
      // Corps béton du bâtiment
      c.fillStyle = isPolice ? '#1a2536' : '#262b33';
      c.strokeStyle = '#0c1016'; c.lineWidth = 2.2;
      c.fillRect(bx, by, bw, bh); c.strokeRect(bx, by, bw, bh);
      // Ombre latérale réaliste & corniche de toit
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(bx + bw - 24, by, 24, bh);
      c.fillStyle = '#38404c'; c.fillRect(bx - 5, by - 7, bw + 10, 9); c.strokeRect(bx - 5, by - 7, bw + 10, 9);
      // Conduit d'aération sur le toit
      c.fillStyle = '#2d343e'; c.fillRect(bx + 24, by - 19, 34, 12); c.strokeRect(bx + 24, by - 19, 34, 12);
      // Panneau d'identification de bloc
      c.fillStyle = '#12161d'; c.fillRect(bx + 12, by + 10, 74, 15);
      c.fillStyle = isPolice ? '#78c4ff' : '#ffb84d'; c.font = '900 9.5px sans-serif';
      c.fillText(b.label, bx + 18, by + 21);

      // Rangées de fenêtres cellulaires à barreaux
      for (var wy = by + 34; wy < horY - 12; wy += 24) {
        for (var wx = bx + 16; wx < bx + bw - 28; wx += 26) {
          var lit = ((wx * 3 + wy + bi * 17) % 5 === 0);
          c.fillStyle = lit ? (isPolice ? '#6ec4ff' : '#ffba48') : '#10141b';
          c.fillRect(wx, wy, 15, 14);
          c.strokeStyle = '#1d242e'; c.lineWidth = 1.5;
          c.strokeRect(wx, wy, 15, 14);
          c.beginPath(); c.moveTo(wx + 5, wy); c.lineTo(wx + 5, wy + 14); c.moveTo(wx + 10, wy); c.lineTo(wx + 10, wy + 14); c.stroke();
        }
      }
    });

    // Château d'eau métallique de la prison + antenne radio à feu rouge clignotant
    var wtx = W * 0.34, wty = horY - 138;
    c.strokeStyle = '#1b222b'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(wtx - 16, horY + 12); c.lineTo(wtx - 10, wty + 26); c.moveTo(wtx + 16, horY + 12); c.lineTo(wtx + 10, wty + 26); c.stroke();
    c.fillStyle = '#3c4552'; c.strokeStyle = '#10141a'; c.lineWidth = 2;
    c.fillRect(wtx - 24, wty - 8, 48, 34); c.strokeRect(wtx - 24, wty - 8, 48, 34);
    c.beginPath(); c.moveTo(wtx - 28, wty - 8); c.lineTo(wtx, wty - 26); c.lineTo(wtx + 28, wty - 8); c.closePath(); c.fill(); c.stroke();

    // Antenne radio haute tension sur le Bloc Haute Sécurité
    var anx = W * 0.65 * 0.84 + 180, any = horY - 150;
    c.strokeStyle = '#505b68'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(anx, any); c.lineTo(anx, any - 56); c.stroke();
    if (Math.floor(t / 24) % 2 === 0) {
      c.fillStyle = 'rgba(255, 45, 45, 0.35)'; c.beginPath(); c.arc(anx, any - 58, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff3838'; c.beginPath(); c.arc(anx, any - 58, 3.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // 4. MONDE SCROLLABLE 1:1 : MUR D'ENCEINTE ARMÉ, BARBELÉS, COUR EN BÉTON, MIRADORS, VÉHICULES & BOSS GATE
    c.save(); c.translate(-this.camX, 0);

    // Sol de cour en béton armé réaliste (dégradé + dalles en perspective)
    var yd = c.createLinearGradient(0, horY, 0, h);
    yd.addColorStop(0, isPolice ? '#344152' : '#434a54');
    yd.addColorStop(0.45, isPolice ? '#283342' : '#353b44');
    yd.addColorStop(1, '#181d24');
    c.fillStyle = yd; c.fillRect(0, horY, W, h - horY);

    // Joints de dalles de béton + fissures + flaques d'eau reflétant le ciel
    c.strokeStyle = 'rgba(12, 16, 22, 0.36)'; c.lineWidth = 1.6;
    for (var gx = 0; gx < W; gx += 110) {
      c.beginPath(); c.moveTo(gx, horY + 34); c.lineTo(gx - 42, h); c.stroke();
    }
    for (var gy = horY + 68; gy < h; gy += 64) {
      c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
    }
    // Flaques d'eau réalistes sur le béton
    [[0.16, 0.80, 54, 14], [0.42, 0.78, 68, 16], [0.68, 0.84, 58, 14], [0.84, 0.79, 52, 13]].forEach(function(pd) {
      c.fillStyle = isPolice ? 'rgba(60, 120, 210, 0.22)' : 'rgba(165, 195, 220, 0.16)';
      c.beginPath(); c.ellipse(pd[0] * W, pd[1] * h, pd[2], pd[3], 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(200, 230, 255, 0.16)'; c.lineWidth = 1.2; c.stroke();
    });

    // Marquages au sol réalistes : terrain de sport/promenade (Niv. 2) + HÉLIPORT "H" (entre Niv. 4 et 5)
    c.strokeStyle = 'rgba(238, 200, 72, 0.25)'; c.lineWidth = 3;
    c.strokeRect(W * 0.24, h * 0.72, 160, 72);
    c.beginPath(); c.arc(W * 0.24 + 80, h * 0.72 + 36, 22, 0, Math.PI * 2); c.stroke();

    // Héliport "H" peint sur le béton près de la zone haute sécurité
    var hpx = W * 0.77, hpy = h * 0.77;
    c.strokeStyle = isPolice ? 'rgba(105, 185, 255, 0.35)' : 'rgba(248, 205, 65, 0.35)';
    c.lineWidth = 4;
    c.beginPath(); c.ellipse(hpx, hpy, 72, 30, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = isPolice ? 'rgba(105, 185, 255, 0.30)' : 'rgba(248, 205, 65, 0.30)';
    c.fillRect(hpx - 18, hpy - 14, 7, 28); c.fillRect(hpx + 11, hpy - 14, 7, 28); c.fillRect(hpx - 18, hpy - 3, 36, 6);

    // HAUT MUR D'ENCEINTE EN BÉTON ARMÉ + CONTREFORTS + SPIRALES DE BARBELÉS
    c.fillStyle = '#525b66'; c.strokeStyle = '#181e26'; c.lineWidth = 2.2;
    c.fillRect(0, horY - 28, W, 62);
    c.fillStyle = '#38404a'; c.fillRect(0, horY + 24, W, 10); // Socle foncé au pied du mur
    for (var mx = 0; mx < W; mx += 92) {
      c.strokeStyle = '#181e26'; c.lineWidth = 2;
      c.strokeRect(mx, horY - 28, 92, 62);
      // Contrefort béton vertical
      c.fillStyle = '#646f7d'; c.fillRect(mx - 6, horY - 30, 12, 64); c.strokeRect(mx - 6, horY - 30, 12, 64);
      // Support en Y + spirales de fil barbelé rasoir
      c.strokeStyle = '#9aa8b8'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(mx, horY - 30); c.lineTo(mx - 5, horY - 40); c.moveTo(mx, horY - 30); c.lineTo(mx + 5, horY - 40); c.stroke();
      for (var bi2 = 16; bi2 <= 76; bi2 += 20) {
        c.beginPath(); c.arc(mx + bi2, horY - 36, 10, 0, Math.PI * 2); c.stroke();
      }
      // Panneau jaune HAUTE TENSION tous les 3 pans
      if ((mx / 92) % 3 === 1) {
        c.fillStyle = '#f0c428'; c.fillRect(mx + 34, horY - 12, 24, 16);
        c.strokeStyle = '#14181e'; c.lineWidth = 1.4; c.strokeRect(mx + 34, horY - 12, 24, 16);
        c.fillStyle = '#14181e'; c.font = '900 10px sans-serif'; c.fillText('⚡', mx + 41, horY);
      }
    }

    // 4 MIRADORS MÉTALLIQUES DÉTAILLÉS + PROJECTEURS BALAYANTS VOLUMÉTRIQUES !
    [0.16, 0.41, 0.65, 0.87].forEach(function(tx, idx) {
      var wx = tx * W, wy = horY - 28;
      var sweep = Math.sin(t * 0.020 + idx * 1.7) * 165;
      // Faisceau lumineux réaliste qui balaye la cour
      var bGrad = c.createLinearGradient(wx, wy - 48, wx + sweep, h * 0.86);
      if (isPolice) {
        var blueOn = Math.floor(t / 16 + idx) % 2 === 0;
        bGrad.addColorStop(0, blueOn ? 'rgba(80, 175, 255, 0.30)' : 'rgba(255, 65, 75, 0.28)');
        bGrad.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        bGrad.addColorStop(0, 'rgba(255, 242, 185, 0.26)');
        bGrad.addColorStop(1, 'rgba(255, 230, 140, 0)');
      }
      c.fillStyle = bGrad;
      c.beginPath();
      c.moveTo(wx, wy - 48);
      c.lineTo(wx + sweep - 78, h * 0.88);
      c.lineTo(wx + sweep + 78, h * 0.88);
      c.closePath(); c.fill();

      // Pylône métallique en treillis
      c.strokeStyle = '#202730'; c.lineWidth = 3.2;
      c.beginPath();
      c.moveTo(wx - 15, wy + 8); c.lineTo(wx - 10, wy - 38);
      c.moveTo(wx + 15, wy + 8); c.lineTo(wx + 10, wy - 38);
      c.moveTo(wx - 14, wy - 6); c.lineTo(wx + 12, wy - 24);
      c.moveTo(wx + 14, wy - 6); c.lineTo(wx - 12, wy - 24);
      c.stroke();
      // Cabine blindée du mirador + rambarde + vitres éclairées + toit
      c.fillStyle = '#2d3540'; c.strokeStyle = '#11151b'; c.lineWidth = 2;
      c.fillRect(wx - 24, wy - 62, 48, 24); c.strokeRect(wx - 24, wy - 62, 48, 24);
      c.fillStyle = isPolice ? '#7cc8ff' : '#ffe58f'; c.fillRect(wx - 18, wy - 56, 36, 9);
      c.fillStyle = '#1b212a';
      c.beginPath(); c.moveTo(wx - 28, wy - 62); c.lineTo(wx, wy - 76); c.lineTo(wx + 28, wy - 62); c.closePath(); c.fill(); c.stroke();
      // Projecteur brillant sous la cabine
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(wx, wy - 46, 4.2, 0, Math.PI * 2); c.fill();
    });

    // VÉHICULES DE POLICE & FOURGON SWAT GARÉS AVEC GYROPHARES CLIGNOTANTS !
    this._drawPoliceCruiser(c, W * 0.21, horY + 62, t, 0);
    this._drawSwatVan(c, W * 0.59, horY + 58, t, isPolice);
    if (isPolice) this._drawPoliceCruiser(c, W * 0.78, horY + 64, t, 14);

    // BARRIÈRES JERSEY EN BÉTON & BARRICADES JAUNE/NOIR
    [[0.13, 0.78], [0.38, 0.76], [0.64, 0.80], [0.82, 0.78]].forEach(function(br) {
      var bx = br[0] * W, by = br[1] * h;
      c.fillStyle = '#6e7782'; c.strokeStyle = '#181e26'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(bx - 28, by + 10); c.lineTo(bx - 22, by - 10); c.lineTo(bx + 22, by - 10); c.lineTo(bx + 28, by + 10); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e8b824'; c.fillRect(bx - 21, by - 8, 42, 6);
      c.fillStyle = '#161a20'; c.fillRect(bx - 16, by - 8, 7, 6); c.fillRect(bx - 2, by - 8, 7, 6); c.fillRect(bx + 12, by - 8, 7, 6);
    });

    // GRAND PORTAIL BLINDÉ DU BOSS GUARDIAN (NIVEAU 5) + SIRÈNES ROUGE/BLEU
    var p5 = this._worldPos(4);
    var gateX = p5.x, gateY = horY + 32;
    c.fillStyle = '#1f2630'; c.strokeStyle = '#0c1016'; c.lineWidth = 2.6;
    c.fillRect(gateX - 58, gateY - 72, 116, 74); c.strokeRect(gateX - 58, gateY - 72, 116, 74);
    // Barreaux d'acier géants de la porte principale
    c.strokeStyle = '#485464'; c.lineWidth = 4;
    for (var gb = -46; gb <= 46; gb += 15) {
      c.beginPath(); c.moveTo(gateX + gb, gateY - 68); c.lineTo(gateX + gb, gateY); c.stroke();
    }
    // Enseigne "MAXIMUM SECURITY" au-dessus du portail
    c.fillStyle = '#12161e'; c.fillRect(gateX - 66, gateY - 92, 132, 22);
    c.strokeStyle = isPolice ? '#4ca6ff' : '#ff5533'; c.lineWidth = 2; c.strokeRect(gateX - 66, gateY - 92, 132, 22);
    c.fillStyle = '#ffffff'; c.font = '900 10.5px sans-serif'; c.textAlign = 'center';
    c.fillText(isPolice ? 'POLICE HQ • ASSAULT' : 'CELL BLOCK X • BOSS', gateX, gateY - 77);
    c.textAlign = 'left';

    // Halo d'alerte au sol autour du nœud Boss Guardian
    var sirenBlue = Math.floor(t / 14) % 2 === 0;
    var bg5 = c.createRadialGradient(p5.x, p5.y, 16, p5.x, p5.y, 155);
    bg5.addColorStop(0, sirenBlue ? 'rgba(45, 140, 255, 0.45)' : 'rgba(240, 48, 38, 0.48)');
    bg5.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bg5; c.beginPath(); c.ellipse(p5.x, p5.y + 8, 155, 78, 0, 0, Math.PI * 2); c.fill();

    // Pluie fine atmosphérique tombant sur la cour pénitentiaire
    c.strokeStyle = isPolice ? 'rgba(160, 210, 255, 0.22)' : 'rgba(215, 225, 238, 0.18)';
    c.lineWidth = 1.3;
    for (var rn = 0; rn < 55; rn++) {
      var rx2 = ((rn * 73 + t * 2.2) % W);
      var ry2 = ((rn * 97 + t * 9.5) % h);
      c.beginPath(); c.moveTo(rx2, ry2); c.lineTo(rx2 - 4, ry2 + 16); c.stroke();
    }

    c.restore();
  },

  _drawPoliceCruiser: function(c, x, y, t, off) {
    c.save(); c.translate(x, y);
    var redOn = Math.floor((t + off) / 12) % 2 === 0;
    // Ombre + carrosserie noir & blanc de voiture de patrouille
    c.fillStyle = 'rgba(0,0,0,0.42)'; c.beginPath(); c.ellipse(0, 12, 38, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#18202c'; c.strokeStyle = '#090c12'; c.lineWidth = 2;
    c.fillRect(-34, -4, 68, 16); c.strokeRect(-34, -4, 68, 16);
    c.fillStyle = '#eef4fa'; c.fillRect(-14, -4, 28, 16); c.strokeRect(-14, -4, 28, 16);
    // Habitacle + vitres teintées
    c.fillStyle = '#1e2838';
    c.beginPath(); c.moveTo(-20, -4); c.lineTo(-12, -16); c.lineTo(14, -16); c.lineTo(22, -4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#6094c8'; c.fillRect(-10, -14, 22, 8);
    // Roues
    [-20, 20].forEach(function(wx) {
      c.fillStyle = '#101216'; c.beginPath(); c.arc(wx, 12, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#9aa8b8'; c.beginPath(); c.arc(wx, 12, 3, 0, Math.PI * 2); c.fill();
    });
    // Gyrophare bleu/rouge clignotant + halo lumineux !
    c.fillStyle = redOn ? '#ff3344' : '#3399ff';
    c.fillRect(-6, -20, 12, 4.5);
    c.fillStyle = redOn ? 'rgba(255, 45, 65, 0.30)' : 'rgba(55, 160, 255, 0.32)';
    c.beginPath(); c.arc(0, -18, 22, 0, Math.PI * 2); c.fill();
    c.restore();
  },

  _drawSwatVan: function(c, x, y, t, isPolice) {
    c.save(); c.translate(x, y);
    var blueOn = Math.floor(t / 10) % 2 === 0;
    c.fillStyle = 'rgba(0,0,0,0.46)'; c.beginPath(); c.ellipse(0, 15, 50, 9.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b2430'; c.strokeStyle = '#090d12'; c.lineWidth = 2.2;
    c.fillRect(-44, -22, 72, 36); c.strokeRect(-44, -22, 72, 36);
    c.fillRect(28, -10, 18, 24); c.strokeRect(28, -10, 18, 24);
    c.fillStyle = '#5088c4'; c.fillRect(16, -18, 12, 11);
    c.fillStyle = '#364454'; c.fillRect(-38, -14, 46, 5);
    [-26, 26].forEach(function(wx) {
      c.fillStyle = '#0e1116'; c.beginPath(); c.arc(wx, 14, 9.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#8b9aa8'; c.beginPath(); c.arc(wx, 14, 3.8, 0, Math.PI * 2); c.fill();
    });
    // Gyrophare sur le toit du fourgon blindé
    c.fillStyle = blueOn ? '#38a0ff' : '#ff3848';
    c.fillRect(10, -27, 14, 5);
    c.fillStyle = blueOn ? 'rgba(55, 165, 255, 0.30)' : 'rgba(255, 50, 65, 0.28)';
    c.beginPath(); c.arc(17, -25, isPolice ? 30 : 22, 0, Math.PI * 2); c.fill();
    c.restore();
  },

  _drawPath: function(c, dark) {
    var isEv = this._isEventAct();
    var count = this._nodeCount();
    var off = (!isEv && State.actId === 'dark_forest') ? 10 : 0;
    var unl = isEv
      ? (State.actId === 'police' ? State.policeUnlockedLevel : State.prisonUnlockedLevel)
      : State.unlockedLevels;
    var unlockedCount = Math.max(0, Math.min(count - 1, unl - 1 - off));

    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = dark ? 'rgba(0,0,0,0.72)' : 'rgba(68, 42, 18, 0.58)';
    c.lineWidth = 32;
    c.beginPath();
    var p0 = this._worldPos(0); c.moveTo(p0.x, p0.y);
    for (var i = 1; i < count; i++) { var pi = this._worldPos(i); c.lineTo(pi.x, pi.y); }
    c.stroke();

    c.strokeStyle = isEv ? '#28303a' : (dark ? '#322a44' : '#d8b682'); c.lineWidth = 24; c.stroke();

    if (unlockedCount > 0) {
      c.beginPath();
      c.moveTo(p0.x, p0.y);
      for (var k = 1; k <= unlockedCount; k++) { var pk = this._worldPos(k); c.lineTo(pk.x, pk.y); }
      c.strokeStyle = isEv
        ? (State.actId === 'police' ? 'rgba(90, 175, 255, 0.85)' : 'rgba(255, 148, 48, 0.85)')
        : (dark ? 'rgba(115, 255, 215, 0.72)' : 'rgba(255, 224, 90, 0.84)');
      c.lineWidth = 9; c.stroke();
    }

    c.strokeStyle = isEv ? 'rgba(255, 220, 100, 0.55)' : (dark ? 'rgba(175, 255, 220, 0.45)' : 'rgba(255, 248, 210, 0.65)');
    c.lineWidth = 3.5; c.setLineDash([10, 14]); c.lineDashOffset = -this.t * 0.35;
    c.beginPath();
    c.moveTo(p0.x, p0.y);
    for (var j = 1; j < count; j++) { var pj = this._worldPos(j); c.lineTo(pj.x, pj.y); }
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
      c.fillStyle = dark ? 'rgba(150, 90, 255, 0.28)' : 'rgba(255, 235, 120, 0.36)';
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
    var isEv = this._isEventAct();
    var count = this._nodeCount();
    var off = (!isEv && State.actId === 'dark_forest') ? 10 : 0;
    var maxP = isEv ? 5 : (State.actId === 'dark_forest' ? 15 : 10);
    var unl = isEv ? (State.actId === 'police' ? State.policeUnlockedLevel : State.prisonUnlockedLevel) : State.unlockedLevels;
    for (var idx = 0; idx < count; idx++) {
      var p = this._worldPos(idx), id = idx + 1 + off;
      var playable = id <= maxP, unlocked = id <= unl;
      var done = isEv ? (id < unl || (id === 5 && State.actId === 'prison' && State.prisonCompleted)) : (id < unl);
      var isCurrent = playable && unlocked && !done;
      var isHover = this.hoverIdx === idx && playable && unlocked;
      var isBoss = isEv ? (id === 5) : (!dark && id === 10);
      var rad = isHover ? 37 : 32;

      // Socle en pierre sculptée
      c.fillStyle = dark ? 'rgba(16, 26, 28, 0.88)' : 'rgba(72, 62, 48, 0.72)';
      c.beginPath(); c.ellipse(p.x, p.y + 18, rad + 10, 15, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = dark ? 'rgba(95, 235, 205, 0.35)' : 'rgba(255, 240, 180, 0.30)'; c.lineWidth = 1.6;
      c.stroke();

      if (playable && unlocked) {
        c.fillStyle = isBoss
          ? 'rgba(255, 65, 45, 0.45)'
          : dark ? 'rgba(110, 255, 195, 0.34)' : 'rgba(255, 235, 100, 0.48)';
        c.beginPath(); c.arc(p.x, p.y, rad + 10 + Math.sin(this.t * 0.08 + idx) * 4, 0, Math.PI * 2); c.fill();
      }

      // Étincelles en orbite autour du niveau actuel !
      if (isCurrent) {
        for (var sp = 0; sp < 4; sp++) {
          var sa = this.t * 0.05 + sp * Math.PI * 0.5;
          var spx = p.x + Math.cos(sa) * (rad + 14), spy = p.y + Math.sin(sa) * (rad + 14);
          c.fillStyle = dark ? '#88ffdd' : '#fff288';
          c.beginPath(); c.arc(spx, spy, 3.2, 0, Math.PI * 2); c.fill();
        }
      }

      c.fillStyle = !playable ? '#454a48' : !unlocked ? '#38423c' : isBoss ? '#c82424' : done ? '#24a836' : '#eeaa18';
      c.strokeStyle = isHover ? '#ffffff' : '#101812'; c.lineWidth = isHover ? 4.5 : 4;
      c.beginPath(); c.arc(p.x, p.y, rad, 0, Math.PI * 2); c.fill(); c.stroke();

      if (playable && unlocked) {
        c.strokeStyle = 'rgba(255,255,255,0.56)'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(p.x, p.y, rad - 6, 0, Math.PI * 2); c.stroke();
      }
      c.fillStyle = '#fff'; c.font = isHover ? '900 24px sans-serif' : '900 22px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(id) : '-', p.x, p.y);
      if (done) this._drawStar(c, p.x + 25, p.y - 25, 13, '#ffd449', '#7a4800');
      c.font = '900 14px sans-serif'; c.fillStyle = isBoss ? '#ff9988' : (dark ? '#c8ffe0' : '#122e0c');
      c.fillText(playable ? (isBoss ? (State.actId === 'prison' ? 'BOSS • Kingpin' : State.actId === 'police' ? 'BOSS • Guardian' : 'BOSS • Lv.10') : ('Level ' + id)) : 'Soon', p.x, p.y + 49);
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
    var isEv = this._isEventAct();
    var count = this._nodeCount();
    var off = (!isEv && State.actId === 'dark_forest') ? 10 : 0;
    var maxP = isEv ? 5 : (State.actId === 'dark_forest' ? 15 : 10);
    var unl = isEv ? (State.actId === 'police' ? State.policeUnlockedLevel : State.prisonUnlockedLevel) : State.unlockedLevels;
    var hit = -1;
    for (var i = 0; i < count; i++) {
      var p = this._worldPos(i);
      if (Math.hypot(wx - p.x, wy - p.y) <= 38) { hit = i + 1 + off; break; }
    }
    var tt = document.getElementById('wmTooltip');
    if (hit < 0) { tt.style.display = 'none'; return; }
    if (hit > maxP) { UI.toast('Niveau bientôt disponible !'); return; }
    if (hit > unl) { UI.toast('Termine le niveau ' + (hit - 1) + ' d\'abord !'); return; }

    Audio.click();
    State.selectedMapLevel = hit;
    var cfg = isEv ? Levels.getEventConfig(State.actId, hit) : Levels.get(hit);
    var pos = this._worldPos(hit - 1 - off);
    var screenX = pos.x - this.camX;
    document.getElementById('wmTtName').textContent = cfg.name;
    document.getElementById('wmTtDiff').textContent = 'x' + cfg.diffMult.toFixed(1);
    document.getElementById('wmTtDesc').textContent = cfg.desc;
    document.getElementById('wmTtMeta').textContent = isEv
      ? (cfg.waves + ' vagues • +5/vague, +15/niveau' + (cfg.hasKingpin ? ', +30 Kingpin' : cfg.hasGuardian ? ', +30 Guardian' : ''))
      : (cfg.waves + ' vagues' + (cfg.unlocks ? ' • Débloque : ' + Plants.DATA[cfg.unlocks].name : ''));
    tt.style.left = Math.max(16, Math.min(screenX + 36, this.w - 285)) + 'px';
    tt.style.top = Math.max(pos.y - 84, 72) + 'px';
    tt.style.display = 'block';
  }
};

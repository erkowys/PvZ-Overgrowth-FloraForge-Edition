'use strict';
window.OG = window.OG || {};

OG.WorldMap = {
  cv: null, ctx: null, w: 0, h: 0, rafId: null, t: 0, _bound: false,

  DECO: {
    plains: [
      { idx: 0, plant: 'cherry_bomb', label: 'Cherry Bombe', ox: 48, oy: -28 },
      { idx: 1, plant: 'strawberry',  label: 'Fraise',       ox: -50, oy: -28 },
      { idx: 3, plant: 'wallnut',     label: 'Noix',         ox: 48, oy: -30 },
      { idx: 4, plant: 'chomper',     label: 'Chomper',      ox: 48, oy: -32 },
      { idx: 6, plant: 'eggplant',    label: 'Aubergine',    ox: 50, oy: -30 }
    ],
    dark_forest: [
      { idx: 0, plant: 'puf_shroom',  label: 'Puf-Shroom',   ox: 50, oy: -26 },
      { idx: 1, plant: 'sun_shroom',  label: 'Sun-Shroom',   ox: 50, oy: -26 },
      { idx: 2, plant: 'toxic_berry', label: 'Fusion v2.0',  ox: 52, oy: -28 },
      { idx: 4, plant: 'solar_lotus', label: 'Fusion v2.0',  ox: 52, oy: -28 }
    ]
  },

  open: function(actId) {
    OG.State.actId = actId || 'plains';
    OG.UI.showScreen('screen-worldmap');
    document.getElementById('wmTitle').textContent =
      actId === 'dark_forest' ? 'Acte 2 — La Forêt Nocturne (v2.0)' : 'Acte 1 — Les Plaines Ensoleillées';
    document.getElementById('wmTooltip').style.display = 'none';
    this.cv = document.getElementById('worldMapCanvas');
    this.ctx = this.cv.getContext('2d');
    this.resize();
    if (!this._bound) {
      this._bound = true;
      var self = this;
      this.cv.addEventListener('click', function(e) { self._onClick(e); });
    }
    this.stop();
    var self2 = this;
    function loop() {
      self2.t++;
      self2.draw();
      self2.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  back: function() { this.stop(); OG.UI.openActs(OG.State.chapterIdx); },
  stop: function() { if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; } },
  resize: function() {
    if (!this.cv) return;
    this.w = this.cv.width = window.innerWidth;
    this.h = this.cv.height = window.innerHeight;
  },

  _pos: function(idx) {
    var list = OG.Levels.NODES[OG.State.actId] || OG.Levels.NODES.plains;
    var n = list[idx] || list[0];
    return { x: n.x * this.w, y: n.y * this.h };
  },

  draw: function() {
    var c = this.ctx, w = this.w, h = this.h, dark = OG.State.actId === 'dark_forest';
    if (!c) return;
    c.clearRect(0, 0, w, h);

    if (dark) this._drawDarkForest(c, w, h);
    else this._drawPlains(c, w, h);

    this._drawPath(c, dark);
    this._drawUnlockDecos(c, dark);
    this._drawNodes(c, dark);
  },

  // ═══════════════════════════════════════════════════════════
  // ACTE 1 : LES PLAINES ENSOLEILLÉES (10x plus riche)
  // ═══════════════════════════════════════════════════════════
  _drawPlains: function(c, w, h) {
    var t = this.t;

    // 1. Ciel azur + chaleur solaire dorée
    var sky = c.createLinearGradient(0, 0, 0, h * 0.42);
    sky.addColorStop(0, '#3ca0e0'); sky.addColorStop(0.55, '#86d6f8'); sky.addColorStop(1, '#d8f4c8');
    c.fillStyle = sky; c.fillRect(0, 0, w, h * 0.42);

    // Soleil rayonnant + god-rays
    var sx = w * 0.14, sy = h * 0.10;
    var sg = c.createRadialGradient(sx, sy, 10, sx, sy, w * 0.34);
    sg.addColorStop(0, 'rgba(255, 250, 190, 0.85)');
    sg.addColorStop(0.3, 'rgba(255, 232, 120, 0.28)');
    sg.addColorStop(1, 'rgba(255, 220, 100, 0)');
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, w * 0.34, 0, Math.PI * 2); c.fill();

    // Nuages cotonneux qui dérivent
    c.fillStyle = 'rgba(255, 255, 255, 0.82)';
    for (var ci = 0; ci < 5; ci++) {
      var cx = ((ci * 0.24 + t * 0.00015 * (1 + ci * 0.15)) % 1.2 - 0.1) * w;
      var cy = (0.06 + (ci % 3) * 0.045) * h;
      var cw = 52 + (ci % 3) * 18;
      c.beginPath();
      c.ellipse(cx, cy, cw, cw * 0.32, 0, 0, Math.PI * 2);
      c.ellipse(cx - cw * 0.45, cy + 6, cw * 0.65, cw * 0.26, 0, 0, Math.PI * 2);
      c.ellipse(cx + cw * 0.48, cy + 5, cw * 0.6, cw * 0.25, 0, 0, Math.PI * 2);
      c.fill();
    }

    // 2. Chaîne de montagnes enneigées à l'horizon
    [[0.08, 0.30, 175], [0.28, 0.26, 210], [0.52, 0.28, 195], [0.76, 0.25, 225], [0.95, 0.30, 180]].forEach(function(m) {
      var mx = m[0] * w, my = m[1] * h, r = m[2];
      var mg = c.createLinearGradient(mx, my - r * 0.85, mx, my);
      mg.addColorStop(0, '#6a8cb0'); mg.addColorStop(1, '#4b7862');
      c.fillStyle = mg;
      c.beginPath(); c.moveTo(mx - r, my); c.lineTo(mx, my - r * 0.85); c.lineTo(mx + r, my); c.closePath(); c.fill();
      // Neige au sommet
      c.fillStyle = 'rgba(245, 252, 255, 0.88)';
      c.beginPath();
      c.moveTo(mx, my - r * 0.85);
      c.lineTo(mx - r * 0.32, my - r * 0.56);
      c.lineTo(mx - r * 0.10, my - r * 0.62);
      c.lineTo(mx + r * 0.08, my - r * 0.54);
      c.lineTo(mx + r * 0.30, my - r * 0.58);
      c.closePath(); c.fill();
    });

    // 3. Vallée & prairies en gradins
    var meadow = c.createLinearGradient(0, h * 0.26, 0, h);
    meadow.addColorStop(0, '#72c44e'); meadow.addColorStop(0.45, '#5bb43a'); meadow.addColorStop(1, '#3c8c26');
    c.fillStyle = meadow; c.fillRect(0, h * 0.26, w, h * 0.74);

    // Collines douces en couches
    c.fillStyle = '#84d458';
    c.beginPath(); c.moveTo(0, h * 0.36); c.quadraticCurveTo(w * 0.28, h * 0.22, w * 0.56, h * 0.34); c.quadraticCurveTo(w * 0.82, h * 0.44, w, h * 0.28); c.lineTo(w, h * 0.5); c.lineTo(0, h * 0.5); c.closePath(); c.fill();
    c.fillStyle = '#62bc3e';
    c.beginPath(); c.moveTo(0, h * 0.58); c.quadraticCurveTo(w * 0.35, h * 0.46, w * 0.70, h * 0.56); c.quadraticCurveTo(w * 0.90, h * 0.62, w, h * 0.52); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

    // Moulin à vent animé sur la colline (décor vivant)
    this._drawWindmill(c, w * 0.42, h * 0.25, t);

    // 4. Rivière turquoise scintillante + berges sableuses
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#d4be86'; c.lineWidth = w * 0.056;
    this._riverPath(c, w, h); c.stroke();
    var rg = c.createLinearGradient(w * 0.9, h * 0.1, w * 0.05, h * 0.9);
    rg.addColorStop(0, '#36b8e0'); rg.addColorStop(0.5, '#2898cc'); rg.addColorStop(1, '#1e78b4');
    c.strokeStyle = rg; c.lineWidth = w * 0.044;
    this._riverPath(c, w, h); c.stroke();
    c.strokeStyle = 'rgba(215, 250, 255, 0.45)'; c.lineWidth = w * 0.011; c.setLineDash([18, 26]); c.lineDashOffset = -t * 0.6;
    this._riverPath(c, w, h); c.stroke();
    c.restore();

    // 5. Bosquets d'arbres feuillus avec ombres portées
    [[0.05, 0.48, 1.15], [0.13, 0.34, 0.95], [0.27, 0.78, 1.1], [0.46, 0.74, 1.18], [0.58, 0.64, 1.0],
     [0.68, 0.22, 0.92], [0.80, 0.74, 1.12], [0.92, 0.58, 1.16], [0.95, 0.40, 0.95]].forEach(function(tr, i) {
      var x = tr[0] * w, y = tr[1] * h, s = tr[2];
      var sway = Math.sin(t * 0.025 + i) * 2.2;
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = 'rgba(18, 52, 12, 0.28)';
      c.beginPath(); c.ellipse(8, 22, 24, 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6c3e18'; c.strokeStyle = '#2d1808'; c.lineWidth = 1.6;
      c.fillRect(-4.5, -2, 9, 24); c.strokeRect(-4.5, -2, 9, 24);
      // Triple feuillage
      c.fillStyle = '#227a18'; c.beginPath(); c.arc(sway - 12, -2, 16, 0, Math.PI * 2); c.arc(sway + 12, -2, 15, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38a822'; c.beginPath(); c.arc(sway, -12, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(180, 250, 110, 0.35)'; c.beginPath(); c.ellipse(sway - 5, -18, 11, 7, -0.3, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    // 6. Champs de fleurs colorées qui ondulent
    [[0.18, 0.84], [0.36, 0.88], [0.55, 0.86], [0.72, 0.84], [0.88, 0.78]].forEach(function(fl, idx) {
      var fx = fl[0] * w, fy = fl[1] * h;
      var cols = ['#ffe033', '#ff7044', '#ff5898', '#ffffff'];
      for (var i = 0; i < 4; i++) {
        var bx = fx + (i - 1.5) * 18, by = fy + (i % 2) * 8;
        c.fillStyle = '#327816'; c.fillRect(bx - 1, by, 2, 10);
        c.fillStyle = cols[(i + idx) % cols.length];
        c.beginPath(); c.arc(bx + Math.sin(t * 0.04 + i) * 2, by, 4.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff599'; c.beginPath(); c.arc(bx + Math.sin(t * 0.04 + i) * 2, by, 1.8, 0, Math.PI * 2); c.fill();
      }
    });
  },

  _riverPath: function(c, w, h) {
    c.beginPath();
    c.moveTo(w * 0.90, h * 0.14);
    c.bezierCurveTo(w * 0.76, h * 0.28, w * 0.62, h * 0.22, w * 0.50, h * 0.34);
    c.bezierCurveTo(w * 0.38, h * 0.46, w * 0.32, h * 0.56, w * 0.20, h * 0.66);
    c.bezierCurveTo(w * 0.10, h * 0.74, w * 0.05, h * 0.82, -10, h * 0.92);
  },

  _drawWindmill: function(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#e8dcc0'; c.strokeStyle = '#4a3218'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-12, 18); c.lineTo(-8, -16); c.lineTo(8, -16); c.lineTo(12, 18); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b43c24';
    c.beginPath(); c.moveTo(-11, -16); c.lineTo(0, -28); c.lineTo(11, -16); c.closePath(); c.fill(); c.stroke();
    c.translate(0, -14); c.rotate(t * 0.015);
    c.strokeStyle = '#6a401a'; c.lineWidth = 2.6;
    for (var i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.stroke();
      c.fillStyle = 'rgba(255, 248, 230, 0.85)'; c.fillRect(1, -22, 6, 16); c.strokeRect(1, -22, 6, 16);
    }
    c.restore();
  },

  // ═══════════════════════════════════════════════════════════
  // ACTE 2 : LA FORÊT NOCTURNE (10x plus atmosphérique)
  // ═══════════════════════════════════════════════════════════
  _drawDarkForest: function(c, w, h) {
    var t = this.t;

    // 1. Ciel nocturne profond + aurore/nébuleuse indigo-émeraude
    var sky = c.createLinearGradient(0, 0, 0, h * 0.64);
    sky.addColorStop(0, '#040614'); sky.addColorStop(0.45, '#0b1432'); sky.addColorStop(1, '#0c261c');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);

    // Voie lactée & aurore boréale douce
    var aur = c.createLinearGradient(w * 0.05, h * 0.05, w * 0.95, h * 0.36);
    aur.addColorStop(0, 'rgba(50, 220, 160, 0)');
    aur.addColorStop(0.4, 'rgba(85, 230, 175, 0.14)');
    aur.addColorStop(0.7, 'rgba(145, 100, 255, 0.14)');
    aur.addColorStop(1, 'rgba(60, 120, 255, 0)');
    c.fillStyle = aur;
    c.beginPath(); c.ellipse(w * 0.48, h * 0.20, w * 0.52, h * 0.11, -0.18, 0, Math.PI * 2); c.fill();

    // Étoiles scintillantes
    for (var i = 0; i < 130; i++) {
      var sx = (i * 173 + 29) % w, sy = (i * 89 + 11) % (h * 0.50);
      var sa = 0.25 + Math.abs(Math.sin(t * 0.03 + i * 0.8)) * 0.75;
      c.fillStyle = i % 7 === 0 ? ('rgba(180,220,255,' + sa + ')') : ('rgba(240,248,255,' + sa + ')');
      c.beginPath(); c.arc(sx, sy, (i % 5 === 0 ? 1.8 : 1.0), 0, Math.PI * 2); c.fill();
    }

    // 2. Grande lune lumineuse à cratères + rayons de lune
    var mx = w * 0.78, my = h * 0.15, mr = 48;
    var mh = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4.2);
    mh.addColorStop(0, 'rgba(210, 230, 255, 0.30)');
    mh.addColorStop(0.45, 'rgba(130, 170, 240, 0.10)');
    mh.addColorStop(1, 'rgba(40, 70, 150, 0)');
    c.fillStyle = mh; c.beginPath(); c.arc(mx, my, mr * 4.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eef4ff'; c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(145, 165, 205, 0.48)';
    [[12, 9, 8.5], [-16, 6, 6], [4, -17, 5], [-6, 18, 4.5], [18, -10, 4]].forEach(function(cr) {
      c.beginPath(); c.arc(mx + cr[0], my + cr[1], cr[2], 0, Math.PI * 2); c.fill();
    });

    // 3. Silhouettes de pins en 2 couches brumeuses
    var drawPineRow = function(yBase, col, count, minH, maxH, seed) {
      c.fillStyle = col;
      for (var pi = 0; pi < count; pi++) {
        var px = (pi / count) * w + ((pi * 37 + seed) % 30) - 15;
        var ph = minH + ((pi * 53 + seed) % (maxH - minH));
        c.beginPath();
        c.moveTo(px, yBase - ph);
        c.lineTo(px - ph * 0.36, yBase);
        c.lineTo(px + ph * 0.36, yBase);
        c.closePath(); c.fill();
      }
    };
    drawPineRow(h * 0.56, '#0a1c1a', 26, 75, 150, 11);
    drawPineRow(h * 0.62, '#071612', 20, 95, 180, 27);

    // 4. Sol moussu de la forêt nocturne
    var gr = c.createLinearGradient(0, h * 0.52, 0, h);
    gr.addColorStop(0, '#0c2416'); gr.addColorStop(0.55, '#081b10'); gr.addColorStop(1, '#040e08');
    c.fillStyle = gr; c.fillRect(0, h * 0.52, w, h * 0.48);

    // 5. Étang bioluminescent + reflets + nénuphars lumineux
    var px = w * 0.62, py = h * 0.78, pw = w * 0.16, ph = h * 0.08;
    var pg = c.createRadialGradient(px, py, 8, px, py, pw);
    pg.addColorStop(0, '#144e66'); pg.addColorStop(0.65, '#0a2b3d'); pg.addColorStop(1, '#061822');
    c.fillStyle = pg; c.beginPath(); c.ellipse(px, py, pw, ph, 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(90, 220, 210, 0.28)'; c.lineWidth = 2; c.stroke();
    // Ondulations
    for (var ri = 0; ri < 3; ri++) {
      var rp = (ri * 0.33 + t * 0.006) % 1;
      c.strokeStyle = 'rgba(130, 240, 235, ' + ((1 - rp) * 0.35).toFixed(2) + ')'; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(px, py, pw * rp, ph * rp, 0.06, 0, Math.PI * 2); c.stroke();
    }

    // 6. Champignons géants bioluminescents + lanternes anciennes
    [[0.07, 0.72, '#b975ff', 1.2], [0.22, 0.86, '#48f0c0', 1.0], [0.46, 0.82, '#b975ff', 1.1], [0.86, 0.72, '#ffd449', 1.15], [0.94, 0.58, '#b975ff', 0.95]].forEach(function(sh) {
      var x = sh[0] * w, y = sh[1] * h, col = sh[2], s = sh[3];
      var gl = c.createRadialGradient(x, y - 16 * s, 2, x, y - 16 * s, 44 * s);
      gl.addColorStop(0, col + '55'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(x, y - 16 * s, 44 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d4e2d8'; c.fillRect(x - 4 * s, y - 14 * s, 8 * s, 16 * s);
      c.fillStyle = col; c.strokeStyle = '#120820'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y - 14 * s, 15 * s, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    });

    // 7. Lucioles dorées et spores magiques flottantes
    for (var fi = 0; fi < 34; fi++) {
      var ft = t * 0.018 + fi * 2.1;
      var fx = ((fi * 137 + Math.sin(ft * 0.5) * 40) % w + w) % w;
      var fy = h * 0.36 + Math.sin(ft * 0.8 + fi) * h * 0.28 + (fi % 3) * h * 0.1;
      var fa = 0.25 + Math.abs(Math.sin(ft * 2.2 + fi)) * 0.75;
      c.fillStyle = fi % 3 === 0 ? ('rgba(185, 130, 255, ' + fa + ')') : ('rgba(215, 255, 115, ' + fa + ')');
      c.beginPath(); c.arc(fx, fy, 2.4, 0, Math.PI * 2); c.fill();
    }

    // 8. Brume mystique au ras du sol
    var fog = c.createLinearGradient(0, h * 0.70, 0, h);
    fog.addColorStop(0, 'rgba(40, 120, 95, 0)');
    fog.addColorStop(0.5, 'rgba(45, 135, 105, 0.18)');
    fog.addColorStop(1, 'rgba(10, 35, 25, 0.05)');
    c.fillStyle = fog; c.fillRect(0, h * 0.70, w, h * 0.30);
  },

  _drawPath: function(c, dark) {
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    // Bordure sombre du chemin
    c.strokeStyle = dark ? 'rgba(0,0,0,0.65)' : 'rgba(68, 42, 18, 0.55)';
    c.lineWidth = 22;
    c.beginPath();
    var p0 = this._pos(0); c.moveTo(p0.x, p0.y);
    for (var i = 1; i < 10; i++) { var pi = this._pos(i); c.lineTo(pi.x, pi.y); }
    c.stroke();

    // Chemin pavé / terre
    c.strokeStyle = dark ? '#342c44' : '#d8b682';
    c.lineWidth = 15;
    c.stroke();

    // Pointillés lumineux de guidage
    c.strokeStyle = dark ? 'rgba(170, 255, 210, 0.35)' : 'rgba(255, 245, 200, 0.55)';
    c.lineWidth = 3; c.setLineDash([8, 12]); c.lineDashOffset = -this.t * 0.25;
    c.stroke();
    c.restore();
  },

  _drawUnlockDecos: function(c, dark) {
    var list = this.DECO[OG.State.actId] || [];
    var self = this;
    list.forEach(function(d) {
      var p = self._pos(d.idx);
      var dx = p.x + d.ox, dy = p.y + d.oy;
      // Petit socle lumineux
      c.save();
      c.fillStyle = dark ? 'rgba(150, 90, 255, 0.22)' : 'rgba(255, 235, 120, 0.30)';
      c.beginPath(); c.ellipse(dx, dy + 2, 24, 9, 0, 0, Math.PI * 2); c.fill();
      c.restore();

      OG.PlantArt.draw(c, d.plant, dx, dy, 0.58, self.t * 0.8);
      c.save();
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      var tw = c.measureText(d.label).width + 14;
      c.fillStyle = dark ? 'rgba(28, 14, 58, 0.90)' : 'rgba(14, 38, 18, 0.90)';
      c.fillRect(dx - tw / 2, dy + 7, tw, 18);
      c.strokeStyle = dark ? '#c288ff' : '#7ae84e'; c.lineWidth = 1.4;
      c.strokeRect(dx - tw / 2, dy + 7, tw, 18);
      c.fillStyle = '#fff'; c.fillText(d.label, dx, dy + 19);
      c.restore();
    });
  },

  _drawNodes: function(c, dark) {
    var off = dark ? 10 : 0, maxP = dark ? 15 : 10;
    for (var idx = 0; idx < 10; idx++) {
      var p = this._pos(idx), id = idx + 1 + off;
      var playable = id <= maxP, unlocked = id <= OG.State.unlockedLevels, done = id < OG.State.unlockedLevels;

      if (playable && unlocked) {
        c.fillStyle = dark ? 'rgba(110, 255, 195, 0.28)' : 'rgba(255, 235, 100, 0.42)';
        c.beginPath(); c.arc(p.x, p.y, 33 + Math.sin(this.t * 0.07 + idx) * 3.5, 0, Math.PI * 2); c.fill();
      }
      // Médaillon de niveau
      c.fillStyle = !playable ? '#454a48' : !unlocked ? '#38423c' : done ? '#24a836' : '#eeaa18';
      c.strokeStyle = '#101812'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(p.x, p.y, 26, 0, Math.PI * 2); c.fill(); c.stroke();

      // Anneau intérieur doré
      if (playable && unlocked) {
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(p.x, p.y, 21, 0, Math.PI * 2); c.stroke();
      }

      c.fillStyle = '#fff'; c.font = '900 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(id) : '-', p.x, p.y);

      if (done) this._drawStar(c, p.x + 21, p.y - 21, 11, '#ffd449', '#7a4800');

      c.font = '800 12px sans-serif'; c.fillStyle = dark ? '#c8ffe0' : '#122e0c';
      c.fillText(playable ? ('Niv. ' + id) : 'Bientôt', p.x, p.y + 37);
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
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
    c.closePath(); c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = 1.6;
    c.fill(); c.stroke(); c.restore();
  },

  _onClick: function(e) {
    var r = this.cv.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var dark = OG.State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 15 : 10;
    var hit = -1;
    for (var i = 0; i < 10; i++) {
      var p = this._pos(i);
      if (Math.hypot(mx - p.x, my - p.y) <= 30) { hit = i + 1 + off; break; }
    }
    var tt = document.getElementById('wmTooltip');
    if (hit < 0) { tt.style.display = 'none'; return; }
    if (hit > maxP) { OG.UI.toast('Niveau bientôt disponible !'); return; }
    if (hit > OG.State.unlockedLevels) { OG.UI.toast('Termine le niveau ' + (hit - 1) + ' d\'abord !'); return; }

    OG.Audio.click();
    OG.State.selectedMapLevel = hit;
    var cfg = OG.Levels.get(hit);
    var pos = this._pos(hit - 1 - off);
    document.getElementById('wmTtName').textContent = cfg.name;
    document.getElementById('wmTtDiff').textContent = 'x' + cfg.diffMult.toFixed(1);
    document.getElementById('wmTtDesc').textContent = cfg.desc;
    document.getElementById('wmTtMeta').textContent =
      cfg.waves + ' vagues' + (cfg.unlocks ? ' • Débloque : ' + OG.Plants.DATA[cfg.unlocks].name : '');
    tt.style.left = Math.min(pos.x + 30, this.w - 280) + 'px';
    tt.style.top = Math.max(pos.y - 78, 68) + 'px';
    tt.style.display = 'block';
  }
};

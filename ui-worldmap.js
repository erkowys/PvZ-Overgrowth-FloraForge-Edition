'use strict';
window.OG = window.OG || {};

OG.WorldMap = {
  cv: null, ctx: null, w: 0, h: 0, rafId: null, t: 0, _bound: false,

  // Plantes décoratives affichées à côté des nœuds qui les débloquent
  DECO: {
    plains: [
      { idx: 0, plant: 'cherry_bomb', label: 'Cherry Bombe', ox: 46, oy: -28 },
      { idx: 1, plant: 'strawberry',  label: 'Fraise',       ox: -48, oy: -28 },
      { idx: 3, plant: 'wallnut',     label: 'Noix',         ox: 46, oy: -30 },
      { idx: 4, plant: 'chomper',     label: 'Chomper',      ox: 46, oy: -32 },
      { idx: 6, plant: 'eggplant',    label: 'Aubergine',    ox: 48, oy: -30 }
    ],
    dark_forest: [
      { idx: 0, plant: 'puf_shroom',  label: 'Puf-Shroom',   ox: 48, oy: -26 },
      { idx: 1, plant: 'sun_shroom',  label: 'Sun-Shroom',   ox: 48, oy: -26 }
    ]
  },

  open: function(actId) {
    OG.State.actId = actId || 'plains';
    OG.UI.showScreen('screen-worldmap');
    document.getElementById('wmTitle').textContent =
      actId === 'dark_forest' ? 'Acte 2 — La Forêt Nocturne' : 'Acte 1 — Les Plaines';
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

    if (dark) this._drawDarkForestBg(c, w, h);
    else this._drawPlainsBg(c, w, h);

    this._drawPath(c, dark);
    this._drawUnlockDecos(c, dark);
    this._drawNodes(c, dark);
  },

  _drawPlainsBg: function(c, w, h) {
    var sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#a8e296'); sky.addColorStop(0.45, '#cceeb2'); sky.addColorStop(1, '#98d678');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);

    // Montagnes (2 plans)
    c.fillStyle = 'rgba(150, 195, 130, 0.55)';
    [[0.10, 0.19, 140], [0.34, 0.14, 120], [0.60, 0.17, 130], [0.84, 0.12, 150]].forEach(function(m) {
      c.beginPath(); c.moveTo(m[0] * w - m[2], m[1] * h); c.lineTo(m[0] * w, m[1] * h - m[2] * 0.78); c.lineTo(m[0] * w + m[2], m[1] * h); c.closePath(); c.fill();
    });
    c.fillStyle = 'rgba(118, 168, 92, 0.7)';
    [[0.05, 0.23, 95], [0.75, 0.21, 105]].forEach(function(m) {
      c.beginPath(); c.moveTo(m[0] * w - m[2], m[1] * h); c.lineTo(m[0] * w, m[1] * h - m[2] * 0.78); c.lineTo(m[0] * w + m[2], m[1] * h); c.closePath(); c.fill();
    });

    // Rivière sinueuse avec reflets
    c.save();
    c.strokeStyle = 'rgba(85, 175, 222, 0.78)'; c.lineWidth = w * 0.044; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w * 0.89, h * 0.07);
    c.bezierCurveTo(w * 0.76, h * 0.22, w * 0.62, h * 0.19, w * 0.52, h * 0.28);
    c.bezierCurveTo(w * 0.42, h * 0.36, w * 0.34, h * 0.50, w * 0.24, h * 0.58);
    c.bezierCurveTo(w * 0.14, h * 0.66, w * 0.06, h * 0.74, w * 0.01, h * 0.85);
    c.stroke();
    c.strokeStyle = 'rgba(210, 245, 255, 0.42)'; c.lineWidth = w * 0.012;
    c.stroke();
    c.restore();

    // Arbres
    var self = this;
    [[0.07, 0.54], [0.60, 0.64], [0.46, 0.76], [0.36, 0.84], [0.78, 0.74], [0.92, 0.58], [0.14, 0.36], [0.66, 0.22]].forEach(function(tr, i) {
      var x = tr[0] * w, y = tr[1] * h, sc = 0.88 + Math.sin(self.t * 0.02 + i) * 0.03;
      c.save(); c.translate(x, y); c.scale(sc, sc);
      c.fillStyle = '#744418'; c.fillRect(-4, 0, 8, 22);
      c.fillStyle = 'rgba(25,95,12,0.4)'; c.beginPath(); c.ellipse(4, 4, 22, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#389c1c'; c.beginPath(); c.ellipse(0, 0, 20, 18, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(165,240,95,0.35)'; c.beginPath(); c.ellipse(-4, -5, 10, 8, -0.3, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    // Fleurs animées
    [[0.22, 0.82], [0.50, 0.86], [0.72, 0.82]].forEach(function(fl) {
      var fx = fl[0] * w, fy = fl[1] * h;
      var cols = ['#ffdd22', '#ff8822', '#ff4488'];
      for (var i = 0; i < 3; i++) {
        c.save(); c.translate(fx + (i - 1) * 20, fy);
        c.fillStyle = '#4c821c'; c.fillRect(-1.2, 0, 2.4, 12);
        c.fillStyle = cols[i];
        for (var p = 0; p < 5; p++) {
          c.save(); c.rotate(p * Math.PI * 2 / 5 + self.t * 0.03);
          c.beginPath(); c.ellipse(0, -6.5, 3.2, 4.8, 0, 0, Math.PI * 2); c.fill(); c.restore();
        }
        c.fillStyle = '#fff099'; c.beginPath(); c.arc(0, 0, 3.8, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    });
  },

  _drawDarkForestBg: function(c, w, h) {
    var t = this.t;
    var sky = c.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#030410'); sky.addColorStop(0.55, '#091026'); sky.addColorStop(1, '#0b1c12');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);

    // Voie lactée subtile
    var mw = c.createLinearGradient(w * 0.1, h * 0.05, w * 0.9, h * 0.45);
    mw.addColorStop(0, 'rgba(100,120,210,0)'); mw.addColorStop(0.5, 'rgba(145,160,245,0.12)'); mw.addColorStop(1, 'rgba(100,120,210,0)');
    c.fillStyle = mw; c.beginPath(); c.ellipse(w * 0.5, h * 0.22, w * 0.48, h * 0.09, -0.22, 0, Math.PI * 2); c.fill();

    // Étoiles scintillantes
    for (var i = 0; i < 110; i++) {
      var sx = (i * 173 + 30) % w, sy = (i * 89) % (h * 0.54);
      var sa = 0.28 + Math.abs(Math.sin(t * 0.028 + i * 0.7)) * 0.72;
      c.fillStyle = 'rgba(220,234,255,' + sa.toFixed(2) + ')';
      c.beginPath(); c.arc(sx, sy, 0.9 + (i % 3) * 0.4, 0, Math.PI * 2); c.fill();
    }

    // Lune réaliste à cratères + halo
    var mx = w * 0.80, my = h * 0.14, mr = 42;
    var mh = c.createRadialGradient(mx, my, mr, mx, my, mr * 3.2);
    mh.addColorStop(0, 'rgba(200,220,255,0.20)'); mh.addColorStop(1, 'rgba(100,130,210,0)');
    c.fillStyle = mh; c.beginPath(); c.arc(mx, my, mr * 3.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8eefc'; c.beginPath(); c.arc(mx, my, mr, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(155,170,210,0.55)';
    [[10, 8, 7], [-14, 5, 5], [3, -15, 4], [-5, 16, 3.5]].forEach(function(cr) {
      c.beginPath(); c.arc(mx + cr[0], my + cr[1], cr[2], 0, Math.PI * 2); c.fill();
    });

    // Sol nocturne
    var gr = c.createLinearGradient(0, h * 0.58, 0, h);
    gr.addColorStop(0, '#071609'); gr.addColorStop(1, '#040d05');
    c.fillStyle = gr; c.fillRect(0, h * 0.58, w, h * 0.42);

    // Mare sombre + reflet de lune + ondulations
    var px = w * 0.60, py = h * 0.76, pw = w * 0.14, ph = h * 0.07;
    c.fillStyle = '#081b26'; c.beginPath(); c.ellipse(px, py, pw, ph, 0.08, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(205,225,255,0.22)'; c.beginPath(); c.ellipse(px - 6, py - ph * 0.25, pw * 0.24, ph * 0.36, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(110,165,215,0.16)'; c.lineWidth = 1.2;
    for (var ri = 0; ri < 3; ri++) {
      var rp = (ri * 0.33 + t * 0.007) % 1;
      c.beginPath(); c.ellipse(px, py, pw * rp, ph * rp, 0.08, 0, Math.PI * 2); c.stroke();
    }

    // Arbres de forêt (arrière-plan et premier plan)
    var drawTree = function(tx, ty, th, alpha) {
      c.save(); c.globalAlpha = alpha;
      c.fillStyle = '#141008'; c.fillRect(tx - th * 0.08, ty - th * 0.6, th * 0.16, th * 0.6);
      [[0.34, 0.34], [0.56, 0.30], [0.74, 0.25]].forEach(function(l) {
        c.fillStyle = '#09200c'; c.beginPath(); c.arc(tx, ty - th * l[0], th * l[1], 0, Math.PI * 2); c.fill();
      });
      c.restore();
    };
    [[0.05, 0.62, 60], [0.24, 0.64, 58], [0.46, 0.62, 54], [0.74, 0.60, 52], [0.92, 0.60, 54]].forEach(function(tr) {
      drawTree(tr[0] * w, tr[1] * h, tr[2], 0.45);
    });
    [[0.02, 0.86, 108], [0.18, 0.88, 100], [0.44, 0.86, 98], [0.78, 0.85, 104], [0.96, 0.84, 96]].forEach(function(tr) {
      drawTree(tr[0] * w, tr[1] * h, tr[2], 0.85);
    });

    // Lucioles animées
    for (var fi = 0; fi < 22; fi++) {
      var ft = t * 0.02 + fi * 2.3;
      var fx = (fi * 131 + w * 0.08) % w;
      var fy = h * 0.42 + Math.sin(ft * 0.7 + fi) * h * 0.24;
      var fa = 0.2 + Math.abs(Math.sin(ft * 2 + fi)) * 0.8;
      c.fillStyle = 'rgba(215, 255, 115, ' + fa.toFixed(2) + ')';
      c.beginPath(); c.arc(fx, fy, 2.2, 0, Math.PI * 2); c.fill();
    }

    // Brouillard bas
    var fog = c.createLinearGradient(0, h * 0.72, 0, h * 0.96);
    fog.addColorStop(0, 'rgba(30,75,40,0)'); fog.addColorStop(0.5, 'rgba(30,75,40,0.18)'); fog.addColorStop(1, 'rgba(10,30,15,0)');
    c.fillStyle = fog; c.fillRect(0, h * 0.72, w, h * 0.24);
  },

  _drawPath: function(c, dark) {
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 18;
    c.beginPath();
    var p0 = this._pos(0); c.moveTo(p0.x + 3, p0.y + 4);
    for (var i = 1; i < 10; i++) { var pi = this._pos(i); c.lineTo(pi.x + 3, pi.y + 4); }
    c.stroke();

    c.strokeStyle = dark ? '#2a2214' : '#caa472'; c.lineWidth = 14;
    c.beginPath(); c.moveTo(p0.x, p0.y);
    for (var k = 1; k < 10; k++) { var pk = this._pos(k); c.lineTo(pk.x, pk.y); }
    c.stroke();
    c.restore();
  },

  _drawUnlockDecos: function(c, dark) {
    var list = this.DECO[OG.State.actId] || [];
    var self = this;
    list.forEach(function(d) {
      var p = self._pos(d.idx);
      var dx = p.x + d.ox, dy = p.y + d.oy;
      OG.PlantArt.draw(c, d.plant, dx, dy, 0.55, self.t * 0.8);
      c.save();
      c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
      var tw = c.measureText(d.label).width + 12;
      c.fillStyle = dark ? 'rgba(30,15,65,0.88)' : 'rgba(15,40,18,0.86)';
      c.fillRect(dx - tw / 2, dy + 6, tw, 16);
      c.strokeStyle = dark ? '#b975ff' : '#72e048'; c.lineWidth = 1.2;
      c.strokeRect(dx - tw / 2, dy + 6, tw, 16);
      c.fillStyle = '#fff'; c.fillText(d.label, dx, dy + 17);
      c.restore();
    });
  },

  _drawNodes: function(c, dark) {
    var off = dark ? 10 : 0, maxP = dark ? 12 : 10;
    for (var idx = 0; idx < 10; idx++) {
      var p = this._pos(idx), id = idx + 1 + off;
      var playable = id <= maxP, unlocked = id <= OG.State.unlockedLevels, done = id < OG.State.unlockedLevels;

      if (playable && unlocked) {
        c.fillStyle = dark ? 'rgba(110,255,170,0.24)' : 'rgba(255,235,100,0.38)';
        c.beginPath(); c.arc(p.x, p.y, 31 + Math.sin(this.t * 0.07 + idx) * 3, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = !playable ? '#4a4e4a' : !unlocked ? '#3e463e' : done ? '#28a428' : '#e8a818';
      c.strokeStyle = '#141a12'; c.lineWidth = 3;
      c.beginPath(); c.arc(p.x, p.y, 24, 0, Math.PI * 2); c.fill(); c.stroke();

      c.fillStyle = '#fff'; c.font = '900 16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(id) : '-', p.x, p.y);

      // ÉTOILE DORÉE UNIQUEMENT SUR LES NIVEAUX TERMINÉS !
      if (done) {
        this._drawStar(c, p.x + 19, p.y - 19, 10, '#ffd449', '#7a4800');
      }

      c.font = '800 11.5px sans-serif'; c.fillStyle = dark ? '#b8f0cc' : '#16360e';
      c.fillText(playable ? ('Niv. ' + id) : 'Bientôt', p.x, p.y + 34);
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
    c.closePath();
    c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = 1.6;
    c.fill(); c.stroke();
    c.restore();
  },

  _onClick: function(e) {
    var r = this.cv.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var dark = OG.State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 12 : 10;
    var hit = -1;
    for (var i = 0; i < 10; i++) {
      var p = this._pos(i);
      if (Math.hypot(mx - p.x, my - p.y) <= 28) { hit = i + 1 + off; break; }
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
    tt.style.left = Math.min(pos.x + 28, this.w - 275) + 'px';
    tt.style.top = Math.max(pos.y - 75, 68) + 'px';
    tt.style.display = 'block';
  }
};

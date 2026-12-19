'use strict';
window.OG = window.OG || {};

OG.WorldMap = {
  cv: null, ctx: null, w: 0, h: 0, rafId: null, t: 0, _bound: false,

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

  back: function() {
    this.stop();
    OG.UI.openActs(OG.State.chapterIdx);
  },

  stop: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  },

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
    var g = c.createLinearGradient(0, 0, 0, h);
    if (dark) { g.addColorStop(0, '#070b1a'); g.addColorStop(0.55, '#0c1e1c'); g.addColorStop(1, '#08150c'); }
    else { g.addColorStop(0, '#78c870'); g.addColorStop(0.5, '#98dc78'); g.addColorStop(1, '#6ab852'); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);

    // Décor
    if (dark) {
      for (var i = 0; i < 60; i++) {
        c.fillStyle = 'rgba(210,230,255,' + (0.25 + Math.abs(Math.sin(this.t * 0.03 + i)) * 0.7) + ')';
        c.beginPath(); c.arc((i * 197 + 20) % w, (i * 83) % (h * 0.5), 1.3, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#e6eeff'; c.beginPath(); c.arc(w * 0.84, h * 0.14, 34, 0, Math.PI * 2); c.fill();
    } else {
      c.strokeStyle = 'rgba(70,175,220,0.75)'; c.lineWidth = w * 0.042; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w * 0.92, h * 0.06); c.bezierCurveTo(w * 0.66, h * 0.24, w * 0.4, h * 0.46, w * 0.02, h * 0.86); c.stroke();
    }

    // Chemin pavé
    c.strokeStyle = dark ? '#2c261d' : '#c8a676'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    var p0 = this._pos(0); c.moveTo(p0.x, p0.y);
    for (var k = 1; k < 10; k++) { var pk = this._pos(k); c.lineTo(pk.x, pk.y); }
    c.stroke();

    // Médaillons de niveaux
    var off = dark ? 10 : 0, maxP = dark ? 12 : 10;
    for (var idx = 0; idx < 10; idx++) {
      var p = this._pos(idx), id = idx + 1 + off;
      var playable = id <= maxP, unlocked = id <= OG.State.unlockedLevels, done = id < OG.State.unlockedLevels;

      if (playable && unlocked) {
        c.fillStyle = dark ? 'rgba(120,255,170,0.22)' : 'rgba(255,235,100,0.32)';
        c.beginPath(); c.arc(p.x, p.y, 28 + Math.sin(this.t * 0.07 + idx) * 3, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = !playable ? '#4a4e4a' : !unlocked ? '#3e463e' : done ? '#289828' : '#e6a818';
      c.strokeStyle = '#141a12'; c.lineWidth = 3;
      c.beginPath(); c.arc(p.x, p.y, 21, 0, Math.PI * 2); c.fill(); c.stroke();

      c.fillStyle = '#fff'; c.font = '900 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(id) : '-', p.x, p.y);
      c.font = '700 10px sans-serif'; c.fillStyle = dark ? '#b8f0cc' : '#183410';
      c.fillText(playable ? ('Niv. ' + id) : 'Bientôt', p.x, p.y + 30);
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },

  _onClick: function(e) {
    var r = this.cv.getBoundingClientRect();
    var mx = e.clientX - r.left, my = e.clientY - r.top;
    var dark = OG.State.actId === 'dark_forest', off = dark ? 10 : 0, maxP = dark ? 12 : 10;
    var hit = -1;
    for (var i = 0; i < 10; i++) {
      var p = this._pos(i);
      if (Math.hypot(mx - p.x, my - p.y) <= 26) { hit = i + 1 + off; break; }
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
    tt.style.left = Math.min(pos.x + 26, this.w - 255) + 'px';
    tt.style.top = Math.max(pos.y - 75, 64) + 'px';
    tt.style.display = 'block';
  }
};

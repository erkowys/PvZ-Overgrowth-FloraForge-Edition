'use strict';
window.PVZ = window.PVZ || {};

PVZ.WorldMap = {
  canvas: null,
  ctx: null,
  w: 0, h: 0,
  rafId: null,
  t: 0,
  _boundClick: null,

  show: function(actId) {
    PVZ.State.currentActId = actId || 'plains';
    PVZ.UI.hideAllScreens();
    var wm = document.getElementById('worldMap');
    wm.style.display = 'block';
    document.getElementById('worldMapTitle').textContent =
      actId === 'dark_forest' ? 'Acte 2 — La Forêt Nocturne' : 'Acte 1 — Les Plaines';
    document.getElementById('levelTooltip').style.display = 'none';

    this.canvas = document.getElementById('worldMapCanvas');
    this.resize();
    this.ctx = this.canvas.getContext('2d');
    if (!this._boundClick) {
      this._boundClick = this._onClick.bind(this);
      this.canvas.addEventListener('click', this._boundClick);
    }
    this.stop();
    var self = this;
    function loop() {
      self.t++;
      self.draw();
      self.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  hide: function() {
    this.stop();
    document.getElementById('worldMap').style.display = 'none';
    document.getElementById('levelTooltip').style.display = 'none';
    PVZ.UI.showActSelect(PVZ.State.currentChapterIdx);
  },

  stop: function() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  },

  resize: function() {
    if (!this.canvas) return;
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w;
    this.canvas.height = this.h;
  },

  _nodePos: function(idx) {
    var nodes = PVZ.Levels.LEVEL_NODES[PVZ.State.currentActId] || PVZ.Levels.LEVEL_NODES.plains;
    var n = nodes[idx] || nodes[0];
    return { x: n.x * this.w, y: n.y * this.h };
  },

  draw: function() {
    var c = this.ctx, w = this.w, h = this.h, isDark = PVZ.State.currentActId === 'dark_forest';
    if (!c) return;
    c.clearRect(0, 0, w, h);

    // Fond
    var bg = c.createLinearGradient(0, 0, 0, h);
    if (isDark) {
      bg.addColorStop(0, '#040614'); bg.addColorStop(0.5, '#0b1822'); bg.addColorStop(1, '#071407');
    } else {
      bg.addColorStop(0, '#a8e296'); bg.addColorStop(0.5, '#cbeeb0'); bg.addColorStop(1, '#98d678');
    }
    c.fillStyle = bg; c.fillRect(0, 0, w, h);

    if (isDark) {
      // Étoiles & lune
      for (var i = 0; i < 70; i++) {
        var sx = (i * 173 + 30) % w, sy = (i * 89) % (h * 0.5);
        c.fillStyle = 'rgba(220,235,255,' + (0.3 + Math.abs(Math.sin(this.t * 0.03 + i)) * 0.65) + ')';
        c.beginPath(); c.arc(sx, sy, 1.2, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#e8f0ff'; c.beginPath(); c.arc(w * 0.82, h * 0.14, 34, 0, Math.PI * 2); c.fill();
    } else {
      // Rivière
      c.strokeStyle = 'rgba(95,180,225,0.72)'; c.lineWidth = w * 0.04; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(w * 0.9, h * 0.08);
      c.bezierCurveTo(w * 0.68, h * 0.2, w * 0.42, h * 0.45, w * 0.04, h * 0.82);
      c.stroke();
    }

    // Chemin entre les 10 nœuds
    c.strokeStyle = isDark ? '#2a2214' : '#c8a070';
    c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    var p0 = this._nodePos(0); c.moveTo(p0.x, p0.y);
    for (var k = 1; k < 10; k++) { var pk = this._nodePos(k); c.lineTo(pk.x, pk.y); }
    c.stroke();

    // Nœuds de niveaux
    var offset = isDark ? 10 : 0;
    var maxPlayable = isDark ? 12 : 10;
    for (var idx = 0; idx < 10; idx++) {
      var pos = this._nodePos(idx);
      var lvlId = idx + 1 + offset;
      var playable = lvlId <= maxPlayable;
      var unlocked = lvlId <= PVZ.State.unlockedLevels;
      var completed = lvlId < PVZ.State.unlockedLevels;

      if (playable && unlocked) {
        var pulse = 0.25 + Math.abs(Math.sin(this.t * 0.06 + idx)) * 0.35;
        c.fillStyle = isDark ? 'rgba(80,255,160,' + pulse + ')' : 'rgba(180,255,90,' + pulse + ')';
        c.beginPath(); c.arc(pos.x, pos.y, 30, 0, Math.PI * 2); c.fill();
      }

      c.fillStyle = !playable ? '#666' : !unlocked ? '#555' : completed ? '#3aa828' : (isDark ? '#1a6a44' : '#7ae038');
      c.strokeStyle = completed ? '#aaffaa' : (unlocked && playable ? '#fff' : '#333');
      c.lineWidth = 3;
      c.beginPath(); c.arc(pos.x, pos.y, 22, 0, Math.PI * 2); c.fill(); c.stroke();

      c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(playable && unlocked ? String(lvlId) : 'X', pos.x, pos.y);
      c.font = 'bold 10px sans-serif';
      c.fillStyle = isDark ? '#99ddbb' : '#183a08';
      c.fillText(playable ? ('N' + lvlId) : 'Bientôt', pos.x, pos.y + 32);
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },

  _onClick: function(e) {
    var rect = this.canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left, my = e.clientY - rect.top;
    var isDark = PVZ.State.currentActId === 'dark_forest';
    var offset = isDark ? 10 : 0;
    var maxPlayable = isDark ? 12 : 10;
    var hit = -1;
    for (var i = 0; i < 10; i++) {
      var pos = this._nodePos(i);
      var dx = mx - pos.x, dy = my - pos.y;
      if (dx * dx + dy * dy <= 28 * 28) { hit = i + 1 + offset; break; }
    }
    var tt = document.getElementById('levelTooltip');
    if (hit < 0) { tt.style.display = 'none'; return; }
    if (hit > maxPlayable) { PVZ.UI.notify('Niveau bientôt disponible !', '#ffcc44'); return; }
    if (hit > PVZ.State.unlockedLevels) { PVZ.UI.notify('Terminez le niveau ' + (hit - 1) + ' d\'abord !', '#ff8844'); return; }

    PVZ.Audio.select();
    PVZ.State.selectedTooltipLevel = hit;
    var cfg = PVZ.Levels.getConfig(hit);
    var p = this._nodePos(hit - 1 - offset);
    document.getElementById('ttLvlName').textContent = cfg.name;
    document.getElementById('ttLvlDesc').textContent = cfg.desc;
    var unlockTxt = cfg.unlocks ? ' | Débloque : ' + PVZ.Plants.DATA[cfg.unlocks].name : '';
    document.getElementById('ttLvlStats').textContent = 'Vagues : ' + cfg.waves + ' | Diff : x' + cfg.diffMult.toFixed(1) + unlockTxt;
    tt.style.left = Math.min(p.x + 28, this.w - 245) + 'px';
    tt.style.top = Math.max(p.y - 70, 64) + 'px';
    tt.style.display = 'block';
  }
};

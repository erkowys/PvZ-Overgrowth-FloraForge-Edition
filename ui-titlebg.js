'use strict';
window.OG = window.OG || {};

OG.TitleBg = {
  rafId: null, t: 0, motes: [],

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this.motes.length) {
      for (var i = 0; i < 36; i++) {
        this.motes.push({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.5, s: 0.0004 + Math.random() * 0.0008, p: Math.random() * 6.28 });
      }
    }
    var self = this;
    function loop() {
      self.t += 0.016;
      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0f2838'); sky.addColorStop(0.52, '#1e5838'); sky.addColorStop(1, '#0e2814');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // Rayons de soleil
      var sunG = c.createRadialGradient(w * 0.5, h * 0.12, 10, w * 0.5, h * 0.12, w * 0.6);
      sunG.addColorStop(0, 'rgba(255, 232, 110, 0.25)'); sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      // Collines
      c.fillStyle = '#153c20';
      c.beginPath(); c.moveTo(0, h * 0.78); c.quadraticCurveTo(w * 0.28, h * 0.62, w * 0.6, h * 0.76); c.quadraticCurveTo(w * 0.85, h * 0.84, w, h * 0.7); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
      c.fillStyle = '#0d2914';
      c.beginPath(); c.moveTo(0, h * 0.86); c.quadraticCurveTo(w * 0.45, h * 0.74, w, h * 0.84); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      // Silhouettes de plantes vivantes sur les côtés
      OG.PlantArt.draw(c, 'sun_shooter', w * 0.12, h * 0.9, 1.35, self.t * 40);
      OG.PlantArt.draw(c, 'repeater', w * 0.88, h * 0.92, 1.3, self.t * 40 + 20);

      // Pollen / Lucioles
      self.motes.forEach(function(m) {
        m.y -= m.s; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        var mx = (m.x + Math.sin(self.t + m.p) * 0.015) * w, my = m.y * h;
        c.fillStyle = 'rgba(255, 240, 140, ' + (0.35 + Math.abs(Math.sin(self.t * 2 + m.p)) * 0.5) + ')';
        c.beginPath(); c.arc(mx, my, m.r, 0, Math.PI * 2); c.fill();
      });

      self.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  stop: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }
};

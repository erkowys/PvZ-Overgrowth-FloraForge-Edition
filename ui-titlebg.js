'use strict';
window.OG = window.OG || {};

OG.TitleBg = {
  rafId: null, t: 0, motes: [],

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this.motes.length) {
      for (var i = 0; i < 42; i++) {
        this.motes.push({ x: Math.random(), y: Math.random(), r: 1.8 + Math.random() * 2.8, s: 0.0004 + Math.random() * 0.0009, p: Math.random() * 6.28 });
      }
    }
    var self = this;
    function loop() {
      self.t += 0.016;
      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0e293c'); sky.addColorStop(0.54, '#1e5c3a'); sky.addColorStop(1, '#0d2814');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // Rayons solaires centrés sur le diorama de droite
      var sunX = w > 760 ? w * 0.68 : w * 0.5;
      var sunG = c.createRadialGradient(sunX, h * 0.14, 14, sunX, h * 0.14, w * 0.55);
      sunG.addColorStop(0, 'rgba(255, 232, 110, 0.30)'); sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      // Collines
      c.fillStyle = '#174424';
      c.beginPath(); c.moveTo(0, h * 0.78); c.quadraticCurveTo(w * 0.35, h * 0.62, w * 0.68, h * 0.74); c.quadraticCurveTo(w * 0.88, h * 0.82, w, h * 0.68); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
      c.fillStyle = '#0f2e18';
      c.beginPath(); c.moveTo(0, h * 0.86); c.quadraticCurveTo(w * 0.52, h * 0.74, w, h * 0.84); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      // Plantes vivantes dans le diorama de droite
      if (w > 760) {
        OG.PlantArt.draw(c, 'sun_shooter', w * 0.50, h * 0.88, 1.55, self.t * 42);
        OG.PlantArt.draw(c, 'chomper', w * 0.67, h * 0.90, 1.45, self.t * 42 + 12);
        OG.PlantArt.draw(c, 'metal_shooter', w * 0.84, h * 0.88, 1.50, self.t * 42 + 25);
      }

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

'use strict';
window.OG = window.OG || {};

OG.TitleBg = {
  rafId: null, t: 0, motes: [], clouds: [],

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this.motes.length) {
      for (var i = 0; i < 38; i++) {
        this.motes.push({ x: Math.random(), y: Math.random(), r: 1.8 + Math.random() * 2.5, s: 0.00035 + Math.random() * 0.0007, p: Math.random() * 6.28 });
      }
      for (var c = 0; c < 4; c++) {
        this.clouds.push({ x: c * 0.28 + 0.1, y: 0.09 + (c % 2) * 0.07, w: 68 + c * 18, sp: 0.00014 + c * 0.00004 });
      }
    }

    var self = this;
    function loop() {
      self.t += 0.016;
      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');

      // Ciel émeraude-azur doux
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0c273d'); sky.addColorStop(0.52, '#1a5a3c'); sky.addColorStop(1, '#0d2814');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // Rayons solaires centrés sur la partie droite
      var sunX = w > 760 ? w * 0.72 : w * 0.5;
      var sunG = c.createRadialGradient(sunX, h * 0.14, 14, sunX, h * 0.14, w * 0.52);
      sunG.addColorStop(0, 'rgba(255, 236, 125, 0.30)'); sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      // Nuages doux
      c.fillStyle = 'rgba(255,255,255,0.08)';
      self.clouds.forEach(function(cl) {
        cl.x += cl.sp; if (cl.x > 1.15) cl.x = -0.15;
        var cx = cl.x * w, cy = cl.y * h;
        c.beginPath(); c.ellipse(cx, cy, cl.w, cl.w * 0.30, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(cx + cl.w * 0.42, cy + 5, cl.w * 0.62, cl.w * 0.24, 0, 0, Math.PI * 2); c.fill();
      });

      // Collines en couches
      c.fillStyle = '#154624';
      c.beginPath(); c.moveTo(0, h * 0.68); c.quadraticCurveTo(w * 0.42, h * 0.54, w * 0.75, h * 0.66); c.quadraticCurveTo(w * 0.92, h * 0.72, w, h * 0.60); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      // Barrière en bois
      var fenceY = h * 0.72;
      c.fillStyle = '#5a3a20'; c.strokeStyle = '#2a180a'; c.lineWidth = 2;
      c.fillRect(0, fenceY - 8, w, 7); c.fillRect(0, fenceY + 6, w, 7);
      for (var fx = 18; fx < w; fx += 48) {
        c.fillRect(fx, fenceY - 22, 12, 38); c.strokeRect(fx, fenceY - 22, 12, 38);
      }

      // Pelouse propre
      var lawnTop = h * 0.74;
      c.fillStyle = '#256e22'; c.fillRect(0, lawnTop, w, h - lawnTop);
      c.fillStyle = '#2f8228'; c.fillRect(0, lawnTop + (h - lawnTop) * 0.48, w, (h - lawnTop) * 0.32);

      // Plantes vedettes qui ondulent paisiblement sur le jardin à droite
      if (w > 760) {
        OG.PlantArt.draw(c, 'solar_lotus',   w * 0.50, h * 0.89, 1.38, self.t * 40);
        OG.PlantArt.draw(c, 'repeater',      w * 0.63, h * 0.91, 1.38, self.t * 40 + 12);
        OG.PlantArt.draw(c, 'iron_chomper',  w * 0.77, h * 0.90, 1.25, self.t * 40 + 24);
        OG.PlantArt.draw(c, 'toxic_berry',   w * 0.90, h * 0.91, 1.38, self.t * 40 + 36);
      }

      // Lucioles / Pollen
      self.motes.forEach(function(m) {
        m.y -= m.s; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        var mx = (m.x + Math.sin(self.t + m.p) * 0.015) * w, my = m.y * h;
        c.fillStyle = 'rgba(255, 240, 145, ' + (0.35 + Math.abs(Math.sin(self.t * 2 + m.p)) * 0.5) + ')';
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

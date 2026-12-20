'use strict';
window.OG = window.OG || {};

OG.TitleBg = {
  rafId: null, t: 0, motes: [], clouds: [],

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this.motes.length) {
      for (var i = 0; i < 48; i++) {
        this.motes.push({ x: Math.random(), y: Math.random(), r: 1.6 + Math.random() * 2.8, s: 0.0003 + Math.random() * 0.0007, p: Math.random() * 6.28, gold: i % 3 !== 0 });
      }
      for (var c = 0; c < 5; c++) {
        this.clouds.push({ x: c * 0.24 + 0.05, y: 0.07 + (c % 3) * 0.055, w: 66 + c * 18, sp: 0.00012 + c * 0.00003 });
      }
    }

    var self = this;
    function loop() {
      self.t += 0.016;
      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');

      // 1. Ciel crépusculaire-émeraude riche
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#071828');
      sky.addColorStop(0.38, '#123e36');
      sky.addColorStop(0.72, '#1c5a32');
      sky.addColorStop(1, '#0b2212');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // 2. Halo solaire chaud + rayons obliques subtils
      var sunX = w > 760 ? w * 0.72 : w * 0.5, sunY = h * 0.14;
      var sunG = c.createRadialGradient(sunX, sunY, 16, sunX, sunY, w * 0.55);
      sunG.addColorStop(0, 'rgba(255, 240, 140, 0.34)');
      sunG.addColorStop(0.45, 'rgba(130, 235, 140, 0.10)');
      sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      // Rayons de lumière doux
      c.save();
      c.translate(sunX, sunY);
      for (var ri = 0; ri < 5; ri++) {
        var ang = 0.55 + ri * 0.32 + Math.sin(self.t * 0.3 + ri) * 0.03;
        c.fillStyle = 'rgba(255, 248, 190, 0.035)';
        c.beginPath(); c.moveTo(0, 0);
        c.lineTo(Math.cos(ang - 0.06) * w, Math.sin(ang - 0.06) * w);
        c.lineTo(Math.cos(ang + 0.06) * w, Math.sin(ang + 0.06) * w);
        c.closePath(); c.fill();
      }
      c.restore();

      // 3. Nuages vaporeux
      c.fillStyle = 'rgba(220, 250, 245, 0.08)';
      self.clouds.forEach(function(cl) {
        cl.x += cl.sp; if (cl.x > 1.18) cl.x = -0.18;
        var cx = cl.x * w, cy = cl.y * h;
        c.beginPath(); c.ellipse(cx, cy, cl.w, cl.w * 0.28, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(cx + cl.w * 0.44, cy + 5, cl.w * 0.60, cl.w * 0.22, 0, 0, Math.PI * 2); c.fill();
      });

      // 4. Montagnes lointaines + collines en 2 plans
      c.fillStyle = 'rgba(16, 48, 42, 0.72)';
      c.beginPath();
      c.moveTo(0, h * 0.64);
      c.lineTo(w * 0.22, h * 0.48); c.lineTo(w * 0.44, h * 0.58);
      c.lineTo(w * 0.68, h * 0.44); c.lineTo(w * 0.88, h * 0.56);
      c.lineTo(w, h * 0.48); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      c.fillStyle = '#154724';
      c.beginPath();
      c.moveTo(0, h * 0.69);
      c.quadraticCurveTo(w * 0.36, h * 0.56, w * 0.70, h * 0.66);
      c.quadraticCurveTo(w * 0.90, h * 0.72, w, h * 0.60);
      c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      // 5. Silhouettes d'arbres en bordure de jardin
      [0.44, 0.58, 0.85, 0.96].forEach(function(tx, idx) {
        var x = tx * w, y = h * 0.67 + (idx % 2) * 10;
        var sway = Math.sin(self.t * 0.9 + idx) * 2.5;
        c.fillStyle = '#0e321a';
        c.beginPath(); c.arc(x + sway, y - 22, 34, 0, Math.PI * 2); c.arc(x - 22 + sway, y - 8, 24, 0, Math.PI * 2); c.arc(x + 22 + sway, y - 8, 24, 0, Math.PI * 2); c.fill();
      });

      // 6. Barrière en bois + pelouse en bandes lumineuses
      var fenceY = h * 0.74;
      c.fillStyle = '#5a3a20'; c.strokeStyle = '#241408'; c.lineWidth = 2;
      c.fillRect(0, fenceY - 8, w, 7); c.fillRect(0, fenceY + 6, w, 7);
      for (var fx = 16; fx < w; fx += 48) {
        c.fillRect(fx, fenceY - 22, 12, 38); c.strokeRect(fx, fenceY - 22, 12, 38);
      }

      var lawnTop = h * 0.76;
      var lg = c.createLinearGradient(0, lawnTop, 0, h);
      lg.addColorStop(0, '#2a7824'); lg.addColorStop(1, '#184e18');
      c.fillStyle = lg; c.fillRect(0, lawnTop, w, h - lawnTop);
      c.fillStyle = 'rgba(130, 235, 80, 0.14)';
      c.fillRect(0, lawnTop + (h - lawnTop) * 0.42, w, (h - lawnTop) * 0.28);

      // 7. Quatuor de plantes vedettes sur le jardin à droite
      if (w > 760) {
        OG.PlantArt.draw(c, 'solar_lotus',   w * 0.51, h * 0.91, 1.42, self.t * 40);
        OG.PlantArt.draw(c, 'repeater',      w * 0.64, h * 0.93, 1.42, self.t * 40 + 12);
        OG.PlantArt.draw(c, 'iron_chomper',  w * 0.78, h * 0.92, 1.28, self.t * 40 + 24);
        OG.PlantArt.draw(c, 'toxic_berry',   w * 0.91, h * 0.93, 1.42, self.t * 40 + 36);
      }

      // 8. Lucioles / Pollen doré & émeraude
      self.motes.forEach(function(m) {
        m.y -= m.s; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        var mx = (m.x + Math.sin(self.t + m.p) * 0.015) * w, my = m.y * h;
        var a = 0.30 + Math.abs(Math.sin(self.t * 2 + m.p)) * 0.60;
        c.fillStyle = m.gold ? ('rgba(255, 240, 145, ' + a.toFixed(2) + ')') : ('rgba(120, 255, 175, ' + a.toFixed(2) + ')');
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

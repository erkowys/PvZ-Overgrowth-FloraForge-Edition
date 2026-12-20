'use strict';
window.OG = window.OG || {};

OG.TitleBg = {
  rafId: null, t: 0, motes: [], clouds: [], demoPeas: [], demoZombies: [], demoSparks: [],

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this.motes.length) {
      for (var i = 0; i < 36; i++) {
        this.motes.push({ x: Math.random(), y: Math.random(), r: 1.8 + Math.random() * 2.5, s: 0.0004 + Math.random() * 0.0008, p: Math.random() * 6.28 });
      }
      for (var c = 0; c < 4; c++) {
        this.clouds.push({ x: c * 0.28 + 0.1, y: 0.08 + (c % 2) * 0.07, w: 70 + c * 18, sp: 0.00018 + c * 0.00004 });
      }
    }
    this.demoPeas = [];
    this.demoSparks = [];
    this.demoZombies = [
      { x: 0.94, type: 'cone_zombie', row: 0, hit: 0 },
      { x: 1.06, type: 'bucket_zombie', row: 1, hit: 0 }
    ];

    var self = this, shootT = 0;
    function loop() {
      self.t += 0.016;
      shootT += 0.016;
      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');

      // Ciel dégradé lumineux
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0e2c44'); sky.addColorStop(0.50, '#1f6440'); sky.addColorStop(1, '#102e16');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // Nuages doux qui défilent
      c.fillStyle = 'rgba(255,255,255,0.08)';
      self.clouds.forEach(function(cl) {
        cl.x += cl.sp; if (cl.x > 1.15) cl.x = -0.15;
        var cx = cl.x * w, cy = cl.y * h;
        c.beginPath(); c.ellipse(cx, cy, cl.w, cl.w * 0.32, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(cx + cl.w * 0.45, cy + 5, cl.w * 0.65, cl.w * 0.25, 0, 0, Math.PI * 2); c.fill();
      });

      // Soleil & rayons
      var sunX = w > 760 ? w * 0.68 : w * 0.5;
      var sunG = c.createRadialGradient(sunX, h * 0.14, 14, sunX, h * 0.14, w * 0.55);
      sunG.addColorStop(0, 'rgba(255, 232, 110, 0.30)'); sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      // Collines
      c.fillStyle = '#184a26';
      c.beginPath(); c.moveTo(0, h * 0.66); c.quadraticCurveTo(w * 0.4, h * 0.52, w * 0.72, h * 0.64); c.quadraticCurveTo(w * 0.9, h * 0.70, w, h * 0.58); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

      // Barrière en bois au fond du jardin
      var fenceY = h * 0.68;
      c.fillStyle = '#5c3c22'; c.strokeStyle = '#2c1a0c'; c.lineWidth = 2;
      c.fillRect(0, fenceY - 8, w, 7); c.fillRect(0, fenceY + 6, w, 7);
      for (var fx = 20; fx < w; fx += 46) {
        c.fillRect(fx, fenceY - 22, 12, 38); c.strokeRect(fx, fenceY - 22, 12, 38);
      }

      // Pelouse en bandes
      var lawnTop = h * 0.70;
      c.fillStyle = '#2d7a24'; c.fillRect(0, lawnTop, w, h - lawnTop);
      c.fillStyle = '#388e2a'; c.fillRect(0, lawnTop + (h - lawnTop) * 0.45, w, (h - lawnTop) * 0.32);

      // Mini-bataille vivante sur la droite (desktop)
      if (w > 760) {
        var rowY = [h * 0.80, h * 0.92];
        var px0 = w * 0.47, px1 = w * 0.56;
        OG.PlantArt.draw(c, 'sun_shooter', px0, rowY[0], 1.12, self.t * 44);
        OG.PlantArt.draw(c, 'repeater', px0 + 18, rowY[1], 1.12, self.t * 44 + 14);
        OG.PlantArt.draw(c, 'chomper', px1 + 10, rowY[0], 1.0, self.t * 44 + 6);
        OG.PlantArt.draw(c, 'metal_nut', px1 + 26, rowY[1], 1.0, self.t * 44 + 22);

        if (shootT >= 1.15) {
          shootT = 0;
          self.demoPeas.push({ x: px0 + 34, y: rowY[0] - 58, row: 0, sun: true });
          self.demoPeas.push({ x: px0 + 50, y: rowY[1] - 48, row: 1, sun: false });
        }

        self.demoZombies.forEach(function(dz) {
          dz.x -= 0.00055;
          if (dz.hit > 0) dz.hit -= 0.016;
          if (dz.x < 0.68) dz.x = 1.06;
          var zx = dz.x * w, zy = rowY[dz.row];
          c.save(); c.translate(zx, zy); c.scale(1.05, 1.05);
          OG.ZombieArt.draw(c, dz.type, self.t * 10, 1, {
            coneHp: dz.type === 'cone_zombie' ? 300 : 0, coneMaxHp: 300,
            bucketHp: dz.type === 'bucket_zombie' ? 700 : 0, bucketMaxHp: 700,
            hitFlash: dz.hit
          });
          c.restore();
        });

        self.demoPeas.forEach(function(p) {
          p.x += 260 * 0.016;
          if (p.sun) OG.PlantArt.sunOrb(c, p.x, p.y, 9);
          else {
            c.fillStyle = '#62e028'; c.strokeStyle = '#143808'; c.lineWidth = 2;
            c.beginPath(); c.arc(p.x, p.y, 8, 0, Math.PI * 2); c.fill(); c.stroke();
          }
          self.demoZombies.forEach(function(dz) {
            if (!p.gone && dz.row === p.row && Math.abs(p.x - dz.x * w) < 22) {
              p.gone = true; dz.hit = 0.08;
              for (var k = 0; k < 5; k++) {
                var a = Math.random() * 6.28;
                self.demoSparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, col: p.sun ? '#ffd449' : '#9dff66', life: 0.35 });
              }
            }
          });
          if (p.x > w + 30) p.gone = true;
        });
        self.demoPeas = self.demoPeas.filter(function(p) { return !p.gone; });

        self.demoSparks.forEach(function(sp) {
          sp.x += sp.vx * 0.016; sp.y += sp.vy * 0.016; sp.life -= 0.016;
          c.fillStyle = sp.col; c.globalAlpha = Math.max(0, sp.life * 2.5);
          c.beginPath(); c.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 1;
        });
        self.demoSparks = self.demoSparks.filter(function(sp) { return sp.life > 0; });
      }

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

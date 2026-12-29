import { PlantArt } from './art-plants.js';
import { ZombieArt } from './art-zombies.js';

export const TitleBg = {
  rafId: null, t: 0, motes: [], clouds: [],
  mx: 0, my: 0, tx: 0, ty: 0, _mouseBound: false,
  spotPlantId: 'solar_lotus',

  start: function() {
    var cv = document.getElementById('menuBgCanvas');
    if (!cv) return;
    this.stop();
    if (!this._mouseBound) {
      this._mouseBound = true;
      var selfM = this;
      window.addEventListener('mousemove', function(e) {
        selfM.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        selfM.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      });
    }
    if (!this.motes.length) {
      for (var i = 0; i < 60; i++) {
        this.motes.push({
          x: Math.random(), y: Math.random(),
          r: 1.5 + Math.random() * 2.8, s: 0.00028 + Math.random() * 0.00065,
          p: Math.random() * 6.28, depth: 0.4 + Math.random() * 1.4,
          col: i % 4 === 0 ? 'violet' : (i % 3 === 0 ? 'emerald' : 'gold')
        });
      }
      for (var c = 0; c < 6; c++) {
        this.clouds.push({ x: c * 0.20 + 0.04, y: 0.06 + (c % 3) * 0.055, w: 72 + c * 16, sp: 0.00010 + c * 0.00003 });
      }
    }

    var self = this;
    function loop() {
      self.t += 0.016;
      self.mx += (self.tx - self.mx) * 0.06;
      self.my += (self.ty - self.my) * 0.06;

      var w = cv.width = window.innerWidth, h = cv.height = window.innerHeight;
      var c = cv.getContext('2d');
      var px = self.mx, py = self.my;

      // 1. Ciel profond émeraude-saphir
      var sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#051222');
      sky.addColorStop(0.36, '#0d3634');
      sky.addColorStop(0.70, '#195830');
      sky.addColorStop(1, '#081d0f');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);

      // Étoiles subtiles en haut du ciel
      for (var st = 0; st < 42; st++) {
        var stx = ((st * 197 + 41) % w) - px * 6;
        var sty = (st * 73 + 12) % (h * 0.34) - py * 4;
        var sta = 0.14 + Math.abs(Math.sin(self.t * 1.6 + st)) * 0.38;
        c.fillStyle = 'rgba(220, 245, 255, ' + sta.toFixed(2) + ')';
        c.beginPath(); c.arc(stx, sty, st % 4 === 0 ? 1.6 : 1.0, 0, Math.PI * 2); c.fill();
      }

      // 2. Halo solaire + faisceaux lumineux en parallaxe
      var sunX = (w > 760 ? w * 0.72 : w * 0.5) - px * 16;
      var sunY = h * 0.14 - py * 10;
      var sunG = c.createRadialGradient(sunX, sunY, 18, sunX, sunY, w * 0.56);
      sunG.addColorStop(0, 'rgba(255, 244, 155, 0.36)');
      sunG.addColorStop(0.40, 'rgba(110, 240, 155, 0.12)');
      sunG.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sunG; c.fillRect(0, 0, w, h);

      c.save(); c.translate(sunX, sunY);
      for (var ri = 0; ri < 6; ri++) {
        var ang = 0.45 + ri * 0.28 + Math.sin(self.t * 0.28 + ri) * 0.03;
        c.fillStyle = 'rgba(255, 248, 195, 0.032)';
        c.beginPath(); c.moveTo(0, 0);
        c.lineTo(Math.cos(ang - 0.055) * w, Math.sin(ang - 0.055) * w);
        c.lineTo(Math.cos(ang + 0.055) * w, Math.sin(ang + 0.055) * w);
        c.closePath(); c.fill();
      }
      c.restore();

      // 3. Nuages (parallaxe lente)
      c.fillStyle = 'rgba(220, 250, 245, 0.075)';
      self.clouds.forEach(function(cl) {
        cl.x += cl.sp; if (cl.x > 1.18) cl.x = -0.18;
        var cx = cl.x * w - px * 14, cy = cl.y * h - py * 6;
        c.beginPath(); c.ellipse(cx, cy, cl.w, cl.w * 0.27, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(cx + cl.w * 0.44, cy + 5, cl.w * 0.58, cl.w * 0.21, 0, 0, Math.PI * 2); c.fill();
      });

      // 4. Montagnes lointaines (parallaxe moyenne)
      c.save(); c.translate(-px * 20, -py * 8);
      c.fillStyle = 'rgba(13, 44, 42, 0.78)';
      c.beginPath();
      c.moveTo(-40, h * 0.66);
      c.lineTo(w * 0.20, h * 0.46); c.lineTo(w * 0.42, h * 0.57);
      c.lineTo(w * 0.66, h * 0.42); c.lineTo(w * 0.86, h * 0.55);
      c.lineTo(w + 40, h * 0.46); c.lineTo(w + 40, h + 20); c.lineTo(-40, h + 20); c.closePath(); c.fill();
      c.restore();

      // 5. Collines & arbres (parallaxe rapprochée)
      c.save(); c.translate(-px * 32, -py * 12);
      c.fillStyle = '#144423';
      c.beginPath();
      c.moveTo(-50, h * 0.70);
      c.quadraticCurveTo(w * 0.36, h * 0.55, w * 0.70, h * 0.66);
      c.quadraticCurveTo(w * 0.90, h * 0.72, w + 50, h * 0.59);
      c.lineTo(w + 50, h + 30); c.lineTo(-50, h + 30); c.closePath(); c.fill();

      [0.44, 0.58, 0.85, 0.97].forEach(function(tx, idx) {
        var x = tx * w, y = h * 0.67 + (idx % 2) * 10;
        var sway = Math.sin(self.t * 0.9 + idx) * 2.5;
        c.fillStyle = '#0c2d17';
        c.beginPath(); c.arc(x + sway, y - 22, 36, 0, Math.PI * 2); c.arc(x - 24 + sway, y - 8, 25, 0, Math.PI * 2); c.arc(x + 24 + sway, y - 8, 25, 0, Math.PI * 2); c.fill();
      });
      c.restore();

      // 6. Barrière + pelouse + quatuor de plantes (premier plan parallaxe)
      c.save(); c.translate(-px * 44, -py * 16);
      var fenceY = h * 0.75;
      c.fillStyle = '#5a3a20'; c.strokeStyle = '#241408'; c.lineWidth = 2;
      c.fillRect(-60, fenceY - 8, w + 120, 7); c.fillRect(-60, fenceY + 6, w + 120, 7);
      for (var fx = -40; fx < w + 60; fx += 48) {
        c.fillRect(fx, fenceY - 22, 12, 38); c.strokeRect(fx, fenceY - 22, 12, 38);
      }

      var lawnTop = h * 0.77;
      var lg = c.createLinearGradient(0, lawnTop, 0, h + 30);
      lg.addColorStop(0, '#2a7c24'); lg.addColorStop(1, '#164a16');
      c.fillStyle = lg; c.fillRect(-60, lawnTop, w + 120, h - lawnTop + 40);
      c.fillStyle = 'rgba(145, 245, 90, 0.14)';
      c.fillRect(-60, lawnTop + (h - lawnTop) * 0.40, w + 120, (h - lawnTop) * 0.28);

      if (w > 760) {
        PlantArt.draw(c, 'solar_lotus',   w * 0.51, h * 0.92, 1.46, self.t * 42);
        PlantArt.draw(c, 'repeater',      w * 0.64, h * 0.94, 1.46, self.t * 42 + 12);
        PlantArt.draw(c, 'iron_chomper',  w * 0.78, h * 0.93, 1.32, self.t * 42 + 24);
        PlantArt.draw(c, 'toxic_berry',   w * 0.91, h * 0.94, 1.46, self.t * 42 + 36);
      }
      c.restore();

      // 7. Particules / Lucioles avec profondeur parallaxe
      self.motes.forEach(function(m) {
        m.y -= m.s; if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        var mx = (m.x + Math.sin(self.t + m.p) * 0.015) * w - px * 28 * m.depth;
        var my = m.y * h - py * 14 * m.depth;
        var a = 0.28 + Math.abs(Math.sin(self.t * 2 + m.p)) * 0.62;
        c.fillStyle = m.col === 'violet'
          ? ('rgba(195, 130, 255, ' + a.toFixed(2) + ')')
          : m.col === 'emerald'
          ? ('rgba(115, 255, 175, ' + a.toFixed(2) + ')')
          : ('rgba(255, 240, 145, ' + a.toFixed(2) + ')');
        c.beginPath(); c.arc(mx, my, m.r, 0, Math.PI * 2); c.fill();
      });

      // 9. Diorama du menu : sprites de base animés (plantes vs zombies)
      var dcv = document.getElementById('menuDioCanvas');
      if (dcv) self._drawDiorama(dcv, self.t);

      // 8. Animer la plante en direct dans la carte FloraForge Spotlight
      var scv = document.getElementById('spotPlantCanvas');
      if (scv && self.spotPlantId) {
        PlantArt.drawPreview(scv.getContext('2d'), self.spotPlantId, scv.width, scv.height, self.t * 40);
      }

      self.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  _drawDiorama: function(cv, t) {
    var box = cv.parentElement;
    if (!box) return;
    var W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';

    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);

    // Pelouse en fondu vers le bas
    var g = c.createLinearGradient(0, H * 0.35, 0, H);
    g.addColorStop(0, 'rgba(30, 90, 34, 0)');
    g.addColorStop(1, 'rgba(14, 52, 20, 0.9)');
    c.fillStyle = g;
    c.fillRect(0, H * 0.35, W, H * 0.65);

    var groundY = H * 0.9;
    var sc = Math.max(0.6, Math.min(1.25, H / 210));
    var frame = t * 40;

    // Plantes à gauche (sprites de base du jeu)
    var plants = ['sunflower', 'peashooter', 'wallnut', 'chomper', 'repeater', 'eggplant'];
    var pSpace = 96 * sc;
    var pStart = W * 0.04;
    plants.forEach(function(id, i) {
      var bob = Math.sin(t * 2 + i * 0.9) * 1.5 * sc;
      PlantArt.draw(c, id, pStart + i * pSpace, groundY + bob, sc, frame + i * 17, {});
    });

    // Zombies à droite (sprites de base du jeu), tournés vers les plantes
    var zombies = ['basic', 'police_zombie', 'swat_zombie', 'prisoner_zombie', 'runner'];
    var zSpace = 104 * sc;
    var zStart = W * 0.56;
    zombies.forEach(function(type, i) {
      c.save();
      c.translate(zStart + i * zSpace, groundY + 2);
      c.scale(sc, sc);
      ZombieArt.draw(c, type, frame + i * 23, 1, null);
      c.restore();
    });
  },

  stop: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }
};

'use strict';
window.PVZ = window.PVZ || {};

PVZ.PlantSprites = {
  draw: function(ct, id, cx, cy, sc, frame, extra) {
    extra = extra || {};
    switch (id) {
      case 'peashooter':       this.peashooter(ct, cx, cy, sc, frame); break;
      case 'repeater':         this.repeater(ct, cx, cy, sc, frame); break;
      case 'metal_shooter':    this.metalShooter(ct, cx, cy, sc, frame, extra.headbuttAnim || 0); break;
      case 'strawberry':       this.strawberry(ct, cx, cy, sc, frame); break;
      case 'sunflower':        this.sunflower(ct, cx, cy, sc, frame); break;
      case 'double_sunflower': this.doubleSunflower(ct, cx, cy, sc, frame); break;
      case 'sun_shooter':      this.sunShooter(ct, cx, cy, sc, frame); break;
      case 'wallnut':          this.wallnut(ct, cx, cy, sc, frame, extra.hpRatio); break;
      case 'metal_nut':        this.metalNut(ct, cx, cy, sc, frame); break;
      case 'rugby_nut':        this.rugbyNut(ct, cx, cy, sc, frame, extra.helmetRatio); break;
      case 'cherry_bomb':      this.cherryBomb(ct, cx, cy, sc, frame, extra.fuseTimer); break;
      case 'chomper':          this.chomper(ct, cx, cy, sc, frame, !!extra.digesting, extra.biteAnim || 0); break;
      case 'eggplant':         this.eggplant(ct, cx, cy, sc, frame); break;
      case 'puf_shroom':       this.pufShroom(ct, cx, cy, sc, frame); break;
      case 'sun_shroom':       this.sunShroom(ct, cx, cy, sc, frame, extra.phase || 1); break;
      default:                 this.peashooter(ct, cx, cy, sc, frame); break;
    }
  },

  drawCard: function(ct, id, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    ct.save();
    var isCenter = (id === 'wallnut' || id === 'metal_nut' || id === 'rugby_nut' || id === 'cherry_bomb');
    ct.translate(w / 2, isCenter ? h * 0.62 : h * 0.90);
    var sc = Math.min(h / 92, w / 68);
    if (id === 'chomper') sc *= 0.72;
    else if (id === 'sun_shooter' || id === 'double_sunflower') sc *= 0.78;
    else if (id === 'eggplant') sc *= 0.80;
    this.draw(ct, id, 0, 0, sc, frame || 0, { phase: 1, hpRatio: 1, helmetRatio: 1, fuseTimer: 3000 });
    ct.restore();
  },

  _leafBase: function(ct, c1, c2, c3, ck, sway) {
    ct.fillStyle = 'rgba(0,40,0,0.22)';
    ct.beginPath(); ct.ellipse(sway * 0.15, 2, 14, 3.5, 0, 0, Math.PI * 2); ct.fill();
    [[-11, 3, 9, 6, 0.25], [0, 4, 9, 6, 0], [11, 3, 9, 6, -0.25]].forEach(function(l) {
      var g = ct.createRadialGradient(l[0], l[1] - 2, 1, l[0], l[1], 10);
      g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, c3);
      ct.save(); ct.translate(l[0] + sway * 0.2, l[1]); ct.rotate(l[4]);
      ct.fillStyle = g; ct.strokeStyle = ck; ct.lineWidth = 1.5;
      ct.beginPath(); ct.ellipse(0, 0, l[2], l[3], 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });
  },

  _peaHead: function(ct, hx, hy, RX, RY, c1, c2, c3, ck, blink) {
    var hg = ct.createRadialGradient(hx - 5, hy - 5, 1, hx + 2, hy + 2, RX + 6);
    hg.addColorStop(0, '#ebff9a'); hg.addColorStop(0.15, c1); hg.addColorStop(0.5, c2); hg.addColorStop(1, c3);
    ct.fillStyle = hg; ct.strokeStyle = ck; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(hx, hy, RX, RY, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Yeux
    [[hx - 5, hy - 3, 5.5], [hx + 4, hy - 2, 4.5]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.strokeStyle = ck; ct.lineWidth = 1.3;
      ct.beginPath(); ct.ellipse(e[0], e[1], e[2], blink ? 1.4 : e[2] * 1.05, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      if (!blink) {
        ct.fillStyle = '#0a0a0a';
        ct.beginPath(); ct.ellipse(e[0] + 1, e[1] + 0.5, e[2] * 0.58, e[2] * 0.68, 0, 0, Math.PI * 2); ct.fill();
        ct.fillStyle = '#fff';
        ct.beginPath(); ct.arc(e[0] - 1.5, e[1] - 1.5, e[2] * 0.26, 0, Math.PI * 2); ct.fill();
      }
    });
    // Canon
    var canX = hx + RX - 1, canY = hy - 1, canLen = 17, canR = 7;
    var tg = ct.createLinearGradient(canX, canY - canR, canX, canY + canR);
    tg.addColorStop(0, c1); tg.addColorStop(0.4, c2); tg.addColorStop(1, c3);
    ct.fillStyle = tg; ct.strokeStyle = ck; ct.lineWidth = 2;
    ct.fillRect(canX, canY - canR, canLen, canR * 2);
    ct.strokeRect(canX, canY - canR, canLen, canR * 2);
    ct.beginPath(); ct.arc(canX + canLen, canY, canR + 1.5, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#040a00';
    ct.beginPath(); ct.arc(canX + canLen, canY, canR * 0.6, 0, Math.PI * 2); ct.fill();
  },

  peashooter: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.09) * 2.5, sway = Math.sin(f * 0.07) * 1.8;
    var C1 = '#c8f040', C2 = '#5ec800', C3 = '#236600', CK = '#0a2a00';
    this._leafBase(ct, C1, C2, C3, CK, sway);
    ct.strokeStyle = C3; ct.lineWidth = 5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(sway * 0.1, -2); ct.bezierCurveTo(sway * 0.3, -12, sway * 0.5, -24, sway * 0.55, -28 + bob); ct.stroke();
    this._peaHead(ct, sway * 0.6, -42 + bob, 16, 15, C1, C2, C3, CK, (f % 260) < 7);
    ct.restore();
  },

  repeater: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.09) * 2.5, sway = Math.sin(f * 0.07) * 1.8;
    var C1 = '#c8f040', C2 = '#5ec800', C3 = '#236600', CK = '#0a2a00';
    this._leafBase(ct, C1, C2, C3, CK, sway);
    ct.strokeStyle = C3; ct.lineWidth = 5.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(sway * 0.1, -2); ct.bezierCurveTo(sway * 0.3, -14, sway * 0.5, -26, sway * 0.55, -34 + bob); ct.stroke();
    var bl = (f % 260) < 7;
    this._peaHead(ct, sway * 0.6 - 2, -55 + bob, 13, 12, C1, C2, C3, CK, bl);
    this._peaHead(ct, sway * 0.6 + 1, -40 + bob, 15, 14, C1, C2, C3, CK, bl);
    ct.restore();
  },

  metalShooter: function(ct, cx, cy, sc, frame, ha) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.09) * 2.2, sway = Math.sin(f * 0.07) * 1.4;
    if (ha > 0) { ct.translate(Math.sin(ha * Math.PI) * 24, 0); ct.rotate(Math.sin(ha * Math.PI) * 0.45); }
    var C1 = '#d0dce6', C2 = '#8a9aaa', C3 = '#4a5a68', CK = '#18222c';
    this._leafBase(ct, C1, C2, C3, CK, sway);
    ct.strokeStyle = C3; ct.lineWidth = 6; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, -2); ct.lineTo(sway * 0.5, -28 + bob); ct.stroke();
    var hx = sway * 0.6, hy = -42 + bob;
    var hg = ct.createRadialGradient(hx - 5, hy - 5, 1, hx, hy, 20);
    hg.addColorStop(0, '#d0e8b0'); hg.addColorStop(0.5, '#789860'); hg.addColorStop(1, '#284028');
    ct.fillStyle = hg; ct.strokeStyle = CK; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(hx, hy, 17, 16, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    this.bucketIcon(ct, hx, hy - 14, 0.78);
    // Yeux
    ct.fillStyle = '#fff'; ct.strokeStyle = CK; ct.lineWidth = 1.2;
    ct.beginPath(); ct.ellipse(hx - 5, hy + 2, 5.5, 4.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(hx + 5, hy + 3, 4.5, 3.8, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#18222c';
    ct.beginPath(); ct.arc(hx - 4, hy + 3, 2.5, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(hx + 6, hy + 4, 2, 0, Math.PI * 2); ct.fill();
    // Canon métal
    var canX = hx + 16, canY = hy + 1;
    var tg = ct.createLinearGradient(canX, canY - 9, canX, canY + 9);
    tg.addColorStop(0, C1); tg.addColorStop(0.5, C2); tg.addColorStop(1, C3);
    ct.fillStyle = tg; ct.strokeStyle = CK; ct.lineWidth = 2.2;
    ct.fillRect(canX, canY - 8.5, 20, 17); ct.strokeRect(canX, canY - 8.5, 20, 17);
    ct.beginPath(); ct.arc(canX + 20, canY, 10, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#08121c';
    ct.beginPath(); ct.arc(canX + 20, canY, 6, 0, Math.PI * 2); ct.fill();
    ct.restore();
  },

  strawberry: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.1) * 2.5, sway = Math.sin(f * 0.08) * 1.8;
    this._leafBase(ct, '#c8f040', '#5ec800', '#236600', '#0a2a00', sway);
    ct.strokeStyle = '#236600'; ct.lineWidth = 5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, -2); ct.lineTo(sway * 0.55, -27 + bob); ct.stroke();
    var hx = sway * 0.6, hy = -41 + bob;
    var hg = ct.createRadialGradient(hx - 5, hy - 5, 1, hx, hy, 18);
    hg.addColorStop(0, '#ff99aa'); hg.addColorStop(0.4, '#dd0030'); hg.addColorStop(1, '#5a0014');
    ct.fillStyle = hg; ct.strokeStyle = '#3a000e'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(hx, hy, 15, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Graines
    ct.fillStyle = '#ffe870';
    [[-6, -7], [2, -9], [8, -4], [-7, 4], [2, 8], [7, 5]].forEach(function(s) {
      ct.beginPath(); ct.ellipse(hx + s[0], hy + s[1], 1.3, 1.8, 0.2, 0, Math.PI * 2); ct.fill();
    });
    // Yeux & canon rouge
    ct.fillStyle = '#fff'; ct.strokeStyle = '#3a000e'; ct.lineWidth = 1.2;
    ct.beginPath(); ct.arc(hx - 4, hy - 2, 5, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.arc(hx + 5, hy - 1, 4, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#111';
    ct.beginPath(); ct.arc(hx - 3, hy - 2, 2.6, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(hx + 6, hy - 1, 2.2, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#cc1133'; ct.strokeStyle = '#3a000e'; ct.lineWidth = 2;
    ct.fillRect(hx + 14, hy - 7, 15, 14); ct.strokeRect(hx + 14, hy - 7, 15, 14);
    ct.beginPath(); ct.arc(hx + 29, hy, 8, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#180008'; ct.beginPath(); ct.arc(hx + 29, hy, 4.5, 0, Math.PI * 2); ct.fill();
    ct.restore();
  },

  _sunHead: function(ct, x, y, r, f, wink) {
    ct.save(); ct.translate(x, y);
    var p = 1 + Math.sin(f * 0.16) * 0.04;
    ct.scale(p, p);
    ct.fillStyle = '#ffcc00'; ct.strokeStyle = '#cc8800'; ct.lineWidth = 1.2;
    for (var i = 0; i < 12; i++) {
      ct.save(); ct.rotate(i * Math.PI * 2 / 12 + f * 0.01);
      ct.beginPath(); ct.ellipse(0, -r * 1.25, r * 0.34, r * 0.78, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    }
    var disc = ct.createRadialGradient(-2, -2, 1, 0, 0, r);
    disc.addColorStop(0, '#ffaa22'); disc.addColorStop(0.6, '#cc6600'); disc.addColorStop(1, '#7a2c00');
    ct.fillStyle = disc; ct.strokeStyle = '#4a1a00'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.arc(0, 0, r, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#fff';
    ct.beginPath(); ct.ellipse(-r * 0.35, -1, r * 0.25, r * 0.3, 0, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.ellipse(r * 0.35, -1, r * 0.25, r * 0.3, 0, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#111';
    ct.beginPath(); ct.arc(-r * 0.32, -1, r * 0.13, 0, Math.PI * 2); ct.fill();
    if (wink) {
      ct.strokeStyle = '#111'; ct.lineWidth = 1.6;
      ct.beginPath(); ct.moveTo(r * 0.18, -1); ct.quadraticCurveTo(r * 0.35, -3, r * 0.52, -1); ct.stroke();
    } else {
      ct.beginPath(); ct.arc(r * 0.38, -1, r * 0.13, 0, Math.PI * 2); ct.fill();
    }
    ct.strokeStyle = '#4a1a00'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.arc(0, r * 0.25, r * 0.32, 0.15, Math.PI - 0.15); ct.stroke();
    ct.restore();
  },

  sunflower: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.09) * 2.5, sway = Math.sin(f * 0.07) * 3;
    ct.strokeStyle = '#3a9a00'; ct.lineWidth = 6; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.quadraticCurveTo(sway * 0.5, -20, sway, -38 + bob); ct.stroke();
    this._sunHead(ct, sway, -44 + bob, 11, f, false);
    ct.restore();
  },

  doubleSunflower: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bL = Math.sin(f * 0.09) * 2.5, bR = Math.sin(f * 0.09 + 1.1) * 2.5;
    ct.strokeStyle = '#2d8000'; ct.lineWidth = 6; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 2); ct.lineTo(0, -22); ct.stroke();
    ct.lineWidth = 4.5;
    ct.beginPath(); ct.moveTo(0, -22); ct.quadraticCurveTo(-12, -30, -17, -44 + bL); ct.stroke();
    ct.beginPath(); ct.moveTo(0, -22); ct.quadraticCurveTo(12, -28, 16, -43 + bR); ct.stroke();
    this._sunHead(ct, -17, -44 + bL, 9.5, f, false);
    this._sunHead(ct, 16, -43 + bR, 9, f + 15, true);
    ct.restore();
  },

  sunShooter: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, bob = Math.sin(f * 0.09) * 2.5;
    this._leafBase(ct, '#66dd22', '#2db800', '#167000', '#0a3a00', 0);
    ct.strokeStyle = '#249800'; ct.lineWidth = 6.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(0, -34 + bob); ct.stroke();
    ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(0, -30 + bob); ct.quadraticCurveTo(-12, -40 + bob, -18, -50 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(0, -32 + bob); ct.quadraticCurveTo(10, -44 + bob, 13, -56 + bob); ct.stroke();
    this._sunHead(ct, -18, -50 + bob, 9.5, f, false);
    this._peaHead(ct, 13, -58 + bob, 14, 13, '#ffe866', '#f0b800', '#9a6000', '#4a2800', (f % 260) < 7);
    ct.restore();
  },

  wallnut: function(ct, cx, cy, sc, frame, hpRatio) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var bob = Math.sin((frame || 0) * 0.08) * 1.5;
    ct.translate(0, bob);
    var g = ct.createRadialGradient(-8, -12, 4, 0, 0, 30);
    g.addColorStop(0, '#e8c860'); g.addColorStop(0.5, '#c8a040'); g.addColorStop(0.85, '#8a6018'); g.addColorStop(1, '#2e2400');
    ct.fillStyle = g; ct.strokeStyle = '#1a0e00'; ct.lineWidth = 2.8;
    ct.beginPath(); ct.ellipse(0, -2, 25, 29, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Yeux & sourire
    ct.fillStyle = '#f5f5f0'; ct.strokeStyle = '#1a0e00'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(-10, -9, 6.5, 7.5, 0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(10, -9, 6.5, 7.5, -0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#111';
    ct.beginPath(); ct.arc(-10, -9, 2.8, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(10, -9, 2.8, 0, Math.PI * 2); ct.fill();
    ct.strokeStyle = '#1a0e00'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(0, 6, 7, 0.15, Math.PI - 0.15); ct.stroke();
    if (hpRatio !== undefined && hpRatio < 0.66) {
      ct.strokeStyle = 'rgba(70,35,0,0.75)'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-12, -14); ct.lineTo(-4, -2); ct.lineTo(-9, 10); ct.stroke();
    }
    if (hpRatio !== undefined && hpRatio < 0.33) {
      ct.strokeStyle = 'rgba(70,35,0,0.9)'; ct.lineWidth = 2.2;
      ct.beginPath(); ct.moveTo(6, -16); ct.lineTo(14, -4); ct.lineTo(8, 12); ct.stroke();
    }
    ct.restore();
  },

  metalNut: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    ct.translate(0, Math.sin((frame || 0) * 0.08) * 1.2);
    var g = ct.createRadialGradient(-8, -12, 4, 0, 0, 30);
    g.addColorStop(0, '#c0ccd8'); g.addColorStop(0.5, '#7a8898'); g.addColorStop(1, '#26303c');
    ct.fillStyle = g; ct.strokeStyle = '#101820'; ct.lineWidth = 3;
    ct.beginPath(); ct.ellipse(0, -2, 26, 30, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#dce6f0';
    [[-15, -18], [15, -18], [-19, 0], [19, 0], [-12, 16], [12, 16]].forEach(function(p) {
      ct.beginPath(); ct.arc(p[0], p[1], 2.8, 0, Math.PI * 2); ct.fill();
    });
    ct.fillStyle = '#e0e8f0'; ct.strokeStyle = '#404858'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(-10, -8, 6.5, 7.5, 0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(10, -8, 6.5, 7.5, -0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#222c38';
    ct.beginPath(); ct.arc(-10, -8, 3, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(10, -8, 3, 0, Math.PI * 2); ct.fill();
    ct.restore();
  },

  rugbyNut: function(ct, cx, cy, sc, frame, helmetRatio) {
    this.wallnut(ct, cx, cy, sc, frame, 1);
    if (helmetRatio === undefined || helmetRatio > 0) {
      ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
      ct.translate(0, Math.sin((frame || 0) * 0.08) * 1.5);
      ct.fillStyle = '#cc1414'; ct.strokeStyle = '#440000'; ct.lineWidth = 2.4;
      ct.beginPath(); ct.ellipse(0, -18, 27, 20, 0, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#ffffff'; ct.fillRect(-3, -37, 6, 18);
      ct.strokeStyle = '#c8c8d0'; ct.lineWidth = 1.8;
      ct.beginPath(); ct.moveTo(-18, -14); ct.lineTo(18, -14); ct.moveTo(-18, -9); ct.lineTo(18, -9); ct.stroke();
      ct.restore();
    }
  },

  cherryBomb: function(ct, cx, cy, sc, frame, fuseTimer) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var f = frame || 0, pulse = Math.sin(f * 0.25) * 2.5;
    var angry = (fuseTimer !== undefined && fuseTimer < 1500);
    ct.strokeStyle = '#228822'; ct.lineWidth = 3; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-4, -8); ct.bezierCurveTo(-8, -20, -2, -28, 4, -22); ct.stroke();
    ct.beginPath(); ct.moveTo(4, -8); ct.bezierCurveTo(8, -18, 14, -26, 12, -20); ct.stroke();
    [[-9 + pulse * 0.25, -6, 13], [9 - pulse * 0.2, -6, 12]].forEach(function(ch) {
      var cg = ct.createRadialGradient(ch[0] - 4, ch[1] - 4, 2, ch[0], ch[1], ch[2]);
      cg.addColorStop(0, '#ff8888'); cg.addColorStop(0.35, '#ee1133'); cg.addColorStop(1, '#550008');
      ct.fillStyle = cg; ct.strokeStyle = '#440008'; ct.lineWidth = 2;
      ct.beginPath(); ct.arc(ch[0], ch[1], ch[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
    });
    // Yeux fâchés
    [[-12, -6], [5, -6]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(e[0], e[1], 3.4, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#111'; ct.beginPath(); ct.arc(e[0] + 0.8, e[1] + 0.8, 1.8, 0, Math.PI * 2); ct.fill();
      ct.strokeStyle = '#111'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(e[0] - 4, e[1] - 5); ct.lineTo(e[0] + 3, e[1] - 2.5); ct.stroke();
    });
    // Mèche & flamme
    ct.strokeStyle = '#885500'; ct.lineWidth = 2.5;
    ct.beginPath(); ct.moveTo(3, -20); ct.quadraticCurveTo(8, -28, 4, -35 + pulse); ct.stroke();
    ct.fillStyle = '#ffaa00'; ct.beginPath(); ct.arc(4, -35 + pulse, 4, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#ff3300'; ct.beginPath(); ct.arc(4, -35 + pulse, 2, 0, Math.PI * 2); ct.fill();
    if (angry && Math.floor(f * 0.4) % 2 === 0) {
      ct.fillStyle = 'rgba(255,40,0,0.32)';
      ct.beginPath(); ct.arc(0, -6, 22, 0, Math.PI * 2); ct.fill();
    }
    ct.restore();
  },

  chomper: function(ct, cx, cy, sc, frame, digesting, biteAnim) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var t = frame || 0, ba = biteAnim || 0, bob = Math.sin(t * 0.11) * 3;
    ct.strokeStyle = '#6a2299'; ct.lineWidth = 8; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.bezierCurveTo(-16, -20, -24, -46, -6, -64 + bob); ct.stroke();
    this._leafBase(ct, '#44cc22', '#228818', '#0d4a08', '#062604', 0);
    var gx = -4, gy = -70 + bob, R = 28;
    var grad = ct.createRadialGradient(gx - 10, gy - 10, 3, gx, gy, R);
    grad.addColorStop(0, '#f0a0ff'); grad.addColorStop(0.4, '#aa33ee'); grad.addColorStop(1, '#3a0080');
    ct.fillStyle = grad; ct.strokeStyle = '#2a0060'; ct.lineWidth = 2.4;
    ct.beginPath(); ct.arc(gx, gy, R, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Bouche
    var open = Math.min(1, (digesting ? 0.08 : 0.42 + Math.sin(t * 0.15) * 0.14) + ba * 0.8);
    var jaw = open * 13, mCy = gy + 8;
    ct.fillStyle = '#0a140a';
    ct.beginPath(); ct.ellipse(gx, mCy + jaw * 0.35, 18, 4 + jaw * 0.5, 0, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#f4f4ec';
    [-11, -3, 5, 12].forEach(function(tx) {
      ct.beginPath(); ct.moveTo(gx + tx - 3, mCy); ct.lineTo(gx + tx, mCy + 5 + open * 5); ct.lineTo(gx + tx + 3, mCy); ct.fill();
    });
    if (digesting) {
      ct.fillStyle = '#ff6688';
      ct.beginPath(); ct.ellipse(gx, mCy + 4, 10, 4, 0, 0, Math.PI * 2); ct.fill();
    }
    // Yeux
    [[gx - 10, gy - 10], [gx + 10, gy - 10]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(e[0], e[1], 7, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#200840'; ct.beginPath(); ct.arc(e[0] + 1, e[1], 3.5, 0, Math.PI * 2); ct.fill();
    });
    if (ba > 0.3) {
      ct.fillStyle = 'rgba(255,50,0,' + ((ba - 0.3) * 0.5) + ')';
      ct.beginPath(); ct.arc(gx, gy, R + 5, 0, Math.PI * 2); ct.fill();
    }
    ct.restore();
  },

  eggplant: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var bob = Math.sin((frame || 0) * 0.1) * 2;
    this._leafBase(ct, '#44cc22', '#228818', '#0d4a08', '#062604', 0);
    ct.strokeStyle = '#3a6a3a'; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(0, -28 + bob); ct.stroke();
    var grad = ct.createRadialGradient(-6, -54 + bob, 4, 0, -50 + bob, 26);
    grad.addColorStop(0, '#cc66ff'); grad.addColorStop(0.5, '#8833cc'); grad.addColorStop(1, '#3a0066');
    ct.fillStyle = grad; ct.strokeStyle = '#2a0044'; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(0, -50 + bob, 19, 28, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Chapeau vert
    ct.fillStyle = '#3a9a3a'; ct.strokeStyle = '#1a5a1a'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.ellipse(0, -76 + bob, 12, 5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Visage
    ct.fillStyle = '#fff';
    ct.beginPath(); ct.arc(-6, -50 + bob, 4.8, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(6, -50 + bob, 4.8, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#1a0a3a';
    ct.beginPath(); ct.arc(-5, -50 + bob, 2.3, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(7, -50 + bob, 2.3, 0, Math.PI * 2); ct.fill();
    ct.strokeStyle = '#1a0a3a'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.arc(0, -43 + bob, 5.5, 0.2, Math.PI - 0.2); ct.stroke();
    ct.restore();
  },

  pufShroom: function(ct, cx, cy, sc, frame) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc, sc);
    var bob = Math.sin((frame || 0) * 0.09) * 2;
    var stG = ct.createLinearGradient(-8, 0, 8, 0);
    stG.addColorStop(0, '#c0ddc0'); stG.addColorStop(0.5, '#e8f4e8'); stG.addColorStop(1, '#b0ccb0');
    ct.fillStyle = stG; ct.strokeStyle = '#789878'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.ellipse(0, -7 + bob, 11, 14, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Embout
    ct.fillStyle = '#b8d4b8';
    ct.beginPath(); ct.ellipse(14, -7 + bob, 5, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Chapeau violet
    var hG = ct.createRadialGradient(-6, -30 + bob, 2, -2, -26 + bob, 24);
    hG.addColorStop(0, '#e688ff'); hG.addColorStop(0.45, '#9933cc'); hG.addColorStop(1, '#4a0a7a');
    ct.fillStyle = hG; ct.strokeStyle = '#300058'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(0, -24 + bob, 22, Math.PI, 0);
    ct.quadraticCurveTo(14, -12 + bob, 0, -12 + bob);
    ct.quadraticCurveTo(-14, -12 + bob, -22, -24 + bob); ct.fill(); ct.stroke();
    ct.fillStyle = 'rgba(60,0,100,0.5)';
    [[-8, -30], [0, -36], [10, -28], [3, -22]].forEach(function(p) {
      ct.beginPath(); ct.ellipse(p[0], p[1] + bob, 4.5, 3.5, 0, 0, Math.PI * 2); ct.fill();
    });
    // Yeux
    ct.fillStyle = '#fff';
    ct.beginPath(); ct.arc(-4, -8 + bob, 3.8, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(4, -8 + bob, 3.8, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#1a3a1a';
    ct.beginPath(); ct.arc(-3.5, -8 + bob, 2, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(4.5, -8 + bob, 2, 0, Math.PI * 2); ct.fill();
    ct.restore();
  },

  sunShroom: function(ct, cx, cy, sc, frame, phase) {
    ct.save(); ct.translate(cx, cy);
    var m = phase === 2 ? 1.25 : 0.95;
    ct.scale(sc * m, sc * m);
    var bob = Math.sin((frame || 0) * 0.09) * 2;
    ct.fillStyle = '#f6ecc8'; ct.strokeStyle = '#c0a860'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.ellipse(0, -7 + bob, 9.5, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    var hG = ct.createRadialGradient(-5, -28 + bob, 2, 0, -26 + bob, 21);
    hG.addColorStop(0, '#ffe455'); hG.addColorStop(0.5, '#e88a10'); hG.addColorStop(1, '#8a3c00');
    ct.fillStyle = hG; ct.strokeStyle = '#5a2400'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(0, -22 + bob, 20, Math.PI, 0);
    ct.quadraticCurveTo(12, -10 + bob, 0, -10 + bob);
    ct.quadraticCurveTo(-12, -10 + bob, -20, -22 + bob); ct.fill(); ct.stroke();
    ct.fillStyle = '#3a2200';
    ct.beginPath(); ct.arc(-4, -8 + bob, 2.2, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.arc(4, -8 + bob, 2.2, 0, Math.PI * 2); ct.fill();
    ct.strokeStyle = '#3a2200'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.arc(0, -4 + bob, 4, 0.2, Math.PI - 0.2); ct.stroke();
    ct.restore();
  },

  // ── ICONES & OBJETS ──
  bucketIcon: function(ct, cx, cy, sc) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc || 1, sc || 1);
    var bH = 16, bW = 12;
    var g = ct.createLinearGradient(-bW, -bH, bW, 0);
    g.addColorStop(0, '#d0d8e0'); g.addColorStop(0.5, '#f0f6fa'); g.addColorStop(1, '#8894a4');
    ct.fillStyle = g; ct.strokeStyle = '#485460'; ct.lineWidth = 1.8;
    ct.beginPath();
    ct.moveTo(-bW, 0); ct.lineTo(-bW * 0.78, -bH); ct.lineTo(bW * 0.78, -bH); ct.lineTo(bW, 0);
    ct.ellipse(0, 0, bW, 3.5, 0, 0, Math.PI); ct.closePath(); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(0, -bH, bW * 0.78, 3, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = '#586470'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(0, -bH - 1, bW * 0.6, Math.PI, 0); ct.stroke();
    ct.restore();
  },

  helmetIcon: function(ct, cx, cy, sc) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc || 1, sc || 1);
    ct.fillStyle = '#cc1010'; ct.strokeStyle = '#440000'; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(0, -4, 14, 10, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = '#fff'; ct.lineWidth = 2.5;
    ct.beginPath(); ct.moveTo(0, -14); ct.lineTo(0, 5); ct.stroke();
    ct.strokeStyle = '#c8c8d0'; ct.lineWidth = 1.5;
    for (var i = 0; i < 3; i++) {
      ct.beginPath(); ct.moveTo(-10, -2 + i * 3.5); ct.lineTo(10, -2 + i * 3.5); ct.stroke();
    }
    ct.restore();
  },

  peaFragmentIcon: function(ct, cx, cy, sc) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc || 1, sc || 1);
    var g = ct.createRadialGradient(-4, -6, 1, 0, 0, 18);
    g.addColorStop(0, '#eee6dc'); g.addColorStop(0.5, '#92887e'); g.addColorStop(1, '#3e3632');
    ct.fillStyle = g; ct.strokeStyle = '#b4aca4'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.moveTo(0, -18); ct.lineTo(13, 0); ct.lineTo(0, 18); ct.lineTo(-13, 0); ct.closePath();
    ct.fill(); ct.stroke();
    // Gravure pois
    ct.fillStyle = '#44cc22'; ct.strokeStyle = '#185a08'; ct.lineWidth = 1.2;
    ct.beginPath(); ct.arc(-2, 1, 5.5, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillRect(3, -1, 7, 3.5); ct.strokeRect(3, -1, 7, 3.5);
    ct.restore();
  },

  sunDrop: function(ct, x, y) {
    var g = ct.createRadialGradient(x - 3, y - 3, 2, x, y, 14);
    g.addColorStop(0, '#ffff88'); g.addColorStop(0.5, '#ffcc00'); g.addColorStop(1, '#ff8800');
    ct.fillStyle = g;
    ct.beginPath(); ct.arc(x, y, 13, 0, Math.PI * 2); ct.fill();
    ct.strokeStyle = 'rgba(255,210,40,0.55)'; ct.lineWidth = 2;
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      ct.beginPath();
      ct.moveTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
      ct.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18);
      ct.stroke();
    }
  },

  evoCrystal: function(cv, filled) {
    var s = cv.width, ct = cv.getContext('2d'), cx = s / 2, cy = s / 2, r = s * 0.42;
    ct.clearRect(0, 0, s, s);
    var pts = [[cx, cy - r * 1.1], [cx + r * 0.85, cy], [cx, cy + r * 1.1], [cx - r * 0.85, cy]];
    ct.beginPath();
    pts.forEach(function(p, i) { i === 0 ? ct.moveTo(p[0], p[1]) : ct.lineTo(p[0], p[1]); });
    ct.closePath();
    if (filled) {
      var g = ct.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r);
      g.addColorStop(0, '#e890ff'); g.addColorStop(0.5, '#8822ee'); g.addColorStop(1, '#2a0066');
      ct.fillStyle = g; ct.strokeStyle = '#ffbb33'; ct.lineWidth = s * 0.09;
      ct.fill(); ct.stroke();
    } else {
      ct.fillStyle = 'rgba(40,20,70,0.6)'; ct.strokeStyle = 'rgba(110,70,170,0.5)'; ct.lineWidth = s * 0.07;
      ct.fill(); ct.stroke();
    }
  },

  upgradeArrow: function(cv, filled) {
    var s = cv.width, ct = cv.getContext('2d'), cx = s / 2, cy = s / 2;
    ct.clearRect(0, 0, s, s);
    var aw = s * 0.54, tw = s * 0.28, tipY = cy - s * 0.4, midY = cy, botY = cy + s * 0.42;
    var pts = [[cx, tipY], [cx + aw / 2, midY], [cx + tw / 2, midY], [cx + tw / 2, botY], [cx - tw / 2, botY], [cx - tw / 2, midY], [cx - aw / 2, midY]];
    ct.beginPath();
    pts.forEach(function(p, i) { i === 0 ? ct.moveTo(p[0], p[1]) : ct.lineTo(p[0], p[1]); });
    ct.closePath();
    if (filled) {
      var g = ct.createLinearGradient(cx, tipY, cx, botY);
      g.addColorStop(0, '#ccff88'); g.addColorStop(0.5, '#22bb22'); g.addColorStop(1, '#0a4a0a');
      ct.fillStyle = g; ct.strokeStyle = '#88ff66'; ct.lineWidth = s * 0.08;
      ct.fill(); ct.stroke();
    } else {
      ct.fillStyle = 'rgba(10,40,10,0.6)'; ct.strokeStyle = 'rgba(60,130,60,0.5)'; ct.lineWidth = s * 0.07;
      ct.fill(); ct.stroke();
    }
  },

  shovel: function(cv, active) {
    if (!cv || !cv.getContext) return;
    var ct = cv.getContext('2d'), w = cv.width, h = cv.height;
    ct.clearRect(0, 0, w, h);
    ct.save(); ct.translate(w / 2, h / 2);
    ct.fillStyle = '#d49038'; ct.strokeStyle = '#6a3a08'; ct.lineWidth = 1.4;
    ct.fillRect(-2.5, -14, 5, 25); ct.strokeRect(-2.5, -14, 5, 25);
    ct.fillStyle = '#bcc8d4'; ct.strokeStyle = '#445566'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.moveTo(-7, -14); ct.lineTo(-8, -7); ct.lineTo(0, -2); ct.lineTo(8, -7); ct.lineTo(7, -14); ct.closePath();
    ct.fill(); ct.stroke();
    if (active) {
      ct.strokeStyle = 'rgba(255,180,0,0.85)'; ct.lineWidth = 2.5;
      ct.beginPath(); ct.arc(0, 0, 16, 0, Math.PI * 2); ct.stroke();
    }
    ct.restore();
  }
};

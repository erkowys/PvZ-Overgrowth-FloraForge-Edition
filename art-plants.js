export const PlantArt = {
  INK: '#141912',

  draw: function(ct, id, cx, cy, sc, frame, fx) {
    fx = fx || {};
    var recoil = fx.recoil || 0;
    var pop = fx.pop || 0;
    var deathP = fx.deathP || 0;
    var popScale = pop > 0 ? (1 + Math.sin(pop * Math.PI) * 0.28) : 1;
    var sx = sc * popScale * (1 - recoil * 0.14);
    var sy = sc * popScale * (1 + recoil * 0.12);

    ct.save();
    ct.translate(cx, cy);
    if (deathP > 0) {
      ct.globalAlpha = Math.max(0, 1 - deathP * 0.95);
      ct.translate(0, deathP * sc * 12);
      ct.rotate(deathP * 0.65);
    }
    // Ombre ancrée au sol
    ct.fillStyle = 'rgba(8, 22, 10, 0.30)';
    ct.beginPath();
    ct.ellipse(0, sc * 6, sc * 22, sc * 6.5, 0, 0, Math.PI * 2);
    ct.fill();

    if ((fx.healFlash || 0) > 0) {
      ct.fillStyle = 'rgba(72, 255, 135, ' + (fx.healFlash * 0.28).toFixed(2) + ')';
      ct.beginPath(); ct.arc(0, -sc * 26, sc * 32, 0, Math.PI * 2); ct.fill();
    }

    ct.scale(sx, sy);
    switch (id) {
      case 'peashooter':       this._pea(ct, frame, '#92f440', '#40ac18', '#1d620a'); break;
      case 'repeater':         this._repeater(ct, frame); break;
      case 'metal_shooter':    this._metalShooter(ct, frame, fx.headbuttAnim || 0); break;
      case 'strawberry':       this._strawberry(ct, frame); break;
      case 'sunflower':        this._sunflower(ct, frame, false); break;
      case 'double_sunflower': this._sunflower(ct, frame, true); break;
      case 'sun_shooter':      this._sunShooter(ct, frame); break;
      case 'wallnut':          this._nut(ct, frame, fx.hpRatio, 'wood'); break;
      case 'metal_nut':        this._nut(ct, frame, 1, 'metal'); break;
      case 'rugby_nut':        this._nut(ct, frame, 1, 'rugby', fx.helmetRatio); break;
      case 'cherry_bomb':      this._cherry(ct, frame, fx.fuseTimer); break;
      case 'chomper':          this._chomper(ct, frame, !!fx.digesting, fx.biteAnim || 0, fx.swallowAnim || 0, fx.digestRatio || 0); break;
      case 'eggplant':         this._eggplant(ct, frame); break;
      case 'puf_shroom':       this._pufShroom(ct, frame); break;
      case 'sun_shroom':       this._sunShroom(ct, frame, fx.phase || 1); break;
      case 'iron_chomper':     this._ironChomper(ct, frame, !!fx.digesting, fx.biteAnim || 0, fx.swallowAnim || 0, fx.digestRatio || 0); break;
      case 'toxic_berry':      this._toxicBerry(ct, frame); break;
      case 'solar_lotus':       this._solarLotus(ct, frame); break;
      case 'grenade_shooter':   this._grenadeShooter(ct, frame); break;
      case 'healer_shooter':    this._healerShooter(ct, frame); break;
      case 'carnivore_shooter': this._carnivoreShooter(ct, frame, !!fx.digesting, fx.biteAnim || 0, fx.swallowAnim || 0, fx.digestRatio || 0); break;
      case 'prisoner_shooter':  this._prisonerShooter(ct, frame, fx); break;
      case 'guard_nut':         this._guardNut(ct, frame, fx); break;
      case 'cappuccino':        this._cappuccino(ct, frame, fx); break;
      case 'sheriff_shooter':   this._sheriffShooter(ct, frame, fx); break;
      default:                  this._pea(ct, frame, '#92f440', '#40ac18', '#1d620a'); break;
    }
    if ((fx.electrified || 0) > 0 && !deathP) {
      this._drawElectrifiedOverlay(ct, frame);
    }
    ct.restore();
  },

  drawPreview: function(ct, id, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var sc = Math.min(w / 70, h / 86);
    if (id === 'chomper' || id === 'iron_chomper' || id === 'carnivore_shooter') sc *= 0.78;
    else if (id === 'sun_shooter' || id === 'double_sunflower' || id === 'sheriff_shooter' || id === 'prisoner_shooter') sc *= 0.82;
    this.draw(ct, id, w / 2, h * 0.88, sc, frame || 0, { hpRatio: 1, helmetRatio: 1, fuseTimer: 3000, phase: 1 });
  },

  _baseLeaves: function(ct, cLight, cDark) {
    [[-15, 1, -0.35], [15, 1, 0.35], [-7, 4.5, -0.12], [7, 4.5, 0.12]].forEach(function(l) {
      ct.save(); ct.translate(l[0], l[1]); ct.rotate(l[2]);
      ct.fillStyle = cLight; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.2;
      ct.beginPath(); ct.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = cDark;
      ct.beginPath(); ct.ellipse(0, 1.8, 7.5, 2.4, 0, 0, Math.PI * 2); ct.fill();
      ct.restore();
    });
  },

  _stem: function(ct, xTop, yTop, col) {
    ct.strokeStyle = this.INK; ct.lineWidth = 9.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 2); ct.quadraticCurveTo(-5, yTop * 0.5, xTop, yTop); ct.stroke();
    ct.strokeStyle = col; ct.lineWidth = 5.5;
    ct.beginPath(); ct.moveTo(0, 2); ct.quadraticCurveTo(-5, yTop * 0.5, xTop, yTop); ct.stroke();
  },

  _shooterHead: function(ct, x, y, r, c1, c2, c3, blink) {
    ct.fillStyle = c2; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath();
    ct.moveTo(x - r * 0.7, y - r * 0.4);
    ct.quadraticCurveTo(x - r * 1.45, y - r * 0.9, x - r * 1.1, y + r * 0.1);
    ct.closePath(); ct.fill(); ct.stroke();

    ct.fillStyle = c2;
    ct.beginPath(); ct.arc(x, y, r, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = c1;
    ct.beginPath(); ct.arc(x - r * 0.24, y - r * 0.24, r * 0.52, 0, Math.PI * 2); ct.fill();

    ct.fillStyle = 'rgba(255,255,255,0.36)';
    ct.beginPath(); ct.ellipse(x - r * 0.3, y - r * 0.42, r * 0.38, r * 0.2, -0.4, 0, Math.PI * 2); ct.fill();

    // Canon évasé
    ct.fillStyle = c2;
    ct.beginPath();
    ct.moveTo(x + r * 0.65, y - r * 0.36);
    ct.lineTo(x + r * 1.65, y - r * 0.54);
    ct.lineTo(x + r * 1.65, y + r * 0.54);
    ct.lineTo(x + r * 0.65, y + r * 0.36);
    ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#0c180a';
    ct.beginPath(); ct.ellipse(x + r * 1.65, y, r * 0.25, r * 0.45, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Oeil expressif
    ct.fillStyle = '#fff';
    ct.beginPath(); ct.ellipse(x + r * 0.18, y - r * 0.14, r * 0.35, blink ? 1.5 : r * 0.39, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (!blink) {
      ct.fillStyle = '#121512';
      ct.beginPath(); ct.arc(x + r * 0.26, y - r * 0.12, r * 0.19, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fff';
      ct.beginPath(); ct.arc(x + r * 0.18, y - r * 0.22, r * 0.08, 0, Math.PI * 2); ct.fill();
    }
  },

  _pea: function(ct, f, c1, c2, c3) {
    var bob = Math.sin((f || 0) * 0.09) * 2.5, sway = Math.sin((f || 0) * 0.06) * 2;
    this._baseLeaves(ct, '#5ad624', '#267812');
    this._stem(ct, sway, -32 + bob, '#3fa61a');
    this._shooterHead(ct, sway, -44 + bob, 17, c1, c2, c3, ((f || 0) % 240) < 7);
  },

  _repeater: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.09) * 2.5, sway = Math.sin((f || 0) * 0.06) * 2;
    var bl = ((f || 0) % 240) < 7;
    this._baseLeaves(ct, '#5ad624', '#267812');
    this._stem(ct, sway, -36 + bob, '#3fa61a');
    this._shooterHead(ct, sway - 4, -58 + bob, 13.5, '#b4ff5e', '#4ec018', '#1b640a', bl);
    this._shooterHead(ct, sway + 3, -41 + bob, 15.5, '#9af544', '#3ca816', '#195c08', bl);
  },

  _metalShooter: function(ct, f, ha) {
    if (ha > 0) { ct.translate(Math.sin(ha * Math.PI) * 26, 0); ct.rotate(Math.sin(ha * Math.PI) * 0.35); }
    var bob = Math.sin((f || 0) * 0.08) * 2;
    this._baseLeaves(ct, '#96a8ba', '#4e5f72');
    this._stem(ct, 0, -32 + bob, '#6a7c8e');
    this._shooterHead(ct, 0, -44 + bob, 17.5, '#dce8f4', '#8698aa', '#3e4e5e', false);
    this.itemIcon(ct, 'bucket', -2, -61 + bob, 0.9);
  },

  _strawberry: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.12) * 2.5;
    this._baseLeaves(ct, '#5ad624', '#267812');
    this._stem(ct, 0, -30 + bob, '#3ea818');
    this._shooterHead(ct, 0, -42 + bob, 16, '#ff8ca0', '#e61e44', '#7e0820', ((f || 0) % 210) < 6);
    ct.fillStyle = '#ffe878';
    [[-6, -46], [0, -50], [-8, -37], [2, -34]].forEach(function(p) {
      ct.beginPath(); ct.arc(p[0], p[1] + bob, 1.5, 0, Math.PI * 2); ct.fill();
    });
  },

  _sunFlowerHead: function(ct, x, y, r, f, wink) {
    ct.save(); ct.translate(x, y);
    var p = 1 + Math.sin((f || 0) * 0.14) * 0.04;
    ct.scale(p, p);
    for (var i = 0; i < 12; i++) {
      ct.save(); ct.rotate(i * Math.PI * 2 / 12 + (f || 0) * 0.01);
      ct.fillStyle = i % 2 ? '#ffbe18' : '#ffe03b';
      ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.ellipse(0, -r * 1.28, r * 0.36, r * 0.72, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    }
    var g = ct.createRadialGradient(-2, -3, 1, 0, 0, r);
    g.addColorStop(0, '#c87228'); g.addColorStop(1, '#682c0a');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.arc(0, 0, r, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#fff';
    ct.beginPath(); ct.arc(-r * 0.34, -1.5, 2.8, 0, Math.PI * 2); ct.fill();
    if (!wink) { ct.beginPath(); ct.arc(r * 0.34, -1.5, 2.8, 0, Math.PI * 2); ct.fill(); }
    ct.fillStyle = '#18100a';
    ct.beginPath(); ct.arc(-r * 0.32, -1.5, 1.5, 0, Math.PI * 2); ct.fill();
    if (wink) {
      ct.strokeStyle = '#18100a'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(r * 0.16, -1.5); ct.quadraticCurveTo(r * 0.34, -4, r * 0.52, -1.5); ct.stroke();
    } else {
      ct.beginPath(); ct.arc(r * 0.36, -1.5, 1.5, 0, Math.PI * 2); ct.fill();
    }
    ct.strokeStyle = '#18100a'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.arc(0, 2.5, r * 0.35, 0.15, Math.PI - 0.15); ct.stroke();
    ct.restore();
  },

  _sunflower: function(ct, f, isDouble) {
    var bob = Math.sin((f || 0) * 0.09) * 2.5;
    this._baseLeaves(ct, '#5ad624', '#267812');
    if (!isDouble) {
      this._stem(ct, 0, -34 + bob, '#3fa61a');
      this._sunFlowerHead(ct, 0, -45 + bob, 12, f, false);
    } else {
      this._stem(ct, -14, -42 + bob, '#3fa61a');
      this._stem(ct, 14, -40 - bob * 0.5, '#3fa61a');
      this._sunFlowerHead(ct, -16, -47 + bob, 10, f, false);
      this._sunFlowerHead(ct, 15, -44 - bob * 0.5, 9.5, f + 12, true);
    }
  },

  _sunShooter: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.09) * 2.5;
    this._baseLeaves(ct, '#72e830', '#2a8414');
    this._stem(ct, -14, -44 + bob, '#3fa61a');
    this._stem(ct, 10, -52 + bob, '#3fa61a');
    this._sunFlowerHead(ct, -16, -49 + bob, 10, f, false);
    this._shooterHead(ct, 11, -57 + bob, 14.5, '#fff080', '#f0b214', '#9a5804', ((f || 0) % 240) < 7);
  },

  _nut: function(ct, f, hpRatio, variant, helmetRatio) {
    var bob = Math.sin((f || 0) * 0.07) * 1.5;
    ct.translate(0, bob);
    var g = ct.createRadialGradient(-8, -34, 4, 0, -25, 32);
    if (variant === 'metal') {
      g.addColorStop(0, '#d8e4f0'); g.addColorStop(0.55, '#8494a6'); g.addColorStop(1, '#364250');
    } else {
      g.addColorStop(0, '#f2cc74'); g.addColorStop(0.55, '#c28c38'); g.addColorStop(1, '#684010');
    }
    var biteLvl = (variant === 'wood' && hpRatio !== undefined) ? (hpRatio < 0.33 ? 2 : hpRatio < 0.66 ? 1 : 0) : 0;
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.8;
    ct.beginPath();
    if (biteLvl === 0) {
      ct.ellipse(0, -25, 24, 27, 0, 0, Math.PI * 2);
    } else if (biteLvl === 1) {
      // Un gros croc manquant en haut à droite du crâne (style vrai PvZ)
      ct.moveTo(0, -52);
      ct.bezierCurveTo(-18, -52, -24, -40, -24, -25);
      ct.bezierCurveTo(-24, -8, -14, 2, 0, 2);
      ct.bezierCurveTo(16, 2, 24, -10, 24, -24);
      ct.lineTo(16, -28); ct.lineTo(20, -34); ct.lineTo(11, -37); ct.lineTo(14, -44); ct.lineTo(5, -45); ct.lineTo(0, -52);
    } else {
      // Deux gros crocs manquants (crâne très entamé)
      ct.moveTo(-4, -48);
      ct.bezierCurveTo(-18, -48, -24, -38, -24, -24);
      ct.bezierCurveTo(-24, -8, -14, 2, 0, 2);
      ct.bezierCurveTo(14, 2, 22, -8, 22, -18);
      ct.lineTo(12, -22); ct.lineTo(17, -28); ct.lineTo(8, -32); ct.lineTo(12, -39);
      ct.lineTo(2, -40); ct.lineTo(4, -46); ct.lineTo(-4, -48);
    }
    ct.closePath(); ct.fill(); ct.stroke();

    // Chair claire visible à l'intérieur du croc
    if (biteLvl > 0) {
      ct.strokeStyle = '#f5dfb0'; ct.lineWidth = 2;
      ct.beginPath();
      if (biteLvl === 1) { ct.moveTo(22, -25); ct.lineTo(15, -29); ct.lineTo(18, -35); ct.lineTo(10, -38); ct.lineTo(12, -44); }
      else { ct.moveTo(20, -19); ct.lineTo(11, -23); ct.lineTo(15, -29); ct.lineTo(7, -33); ct.lineTo(10, -40); ct.lineTo(1, -41); }
      ct.stroke();
    }

    if (variant === 'metal') {
      ct.fillStyle = '#eef6ff';
      [[-15, -36], [15, -36], [-18, -22], [18, -22], [-12, -8], [12, -8]].forEach(function(r) {
        ct.beginPath(); ct.arc(r[0], r[1], 2.6, 0, Math.PI * 2); ct.fill();
      });
    }
    [[-9, -30], [7, -29]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.8;
      ct.beginPath(); ct.ellipse(e[0], e[1], 6, 7, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#141414'; ct.beginPath(); ct.arc(e[0], e[1], 2.6, 0, Math.PI * 2); ct.fill();
    });
    ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath();
    if (biteLvl === 2) ct.arc(0, -12, 6, Math.PI + 0.3, Math.PI * 2 - 0.3); // inquiet quand très mangé
    else ct.arc(0, -17, 7.5, 0.2, Math.PI - 0.2);
    ct.stroke();
    if (variant === 'rugby' && (helmetRatio === undefined || helmetRatio > 0)) {
      this.itemIcon(ct, 'helmet', 0, -46, 1.55);
    }
  },

  _cherry: function(ct, f, fuseTimer) {
    var pulse = Math.sin((f || 0) * 0.28) * 2.5;
    var urgent = fuseTimer !== undefined && fuseTimer < 1400;
    ct.strokeStyle = '#248c1c'; ct.lineWidth = 3.2; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-8, -18); ct.quadraticCurveTo(-4, -38, 4, -36); ct.moveTo(9, -18); ct.quadraticCurveTo(10, -36, 4, -36); ct.stroke();
    [[-10, -14, 13.5], [10, -13, 12.5]].forEach(function(c) {
      var g = ct.createRadialGradient(c[0] - 4, c[1] - 4, 2, c[0], c[1], c[2]);
      g.addColorStop(0, '#ff9090'); g.addColorStop(0.45, '#e01630'); g.addColorStop(1, '#680410');
      ct.fillStyle = g; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.2;
      ct.beginPath(); ct.arc(c[0], c[1] + pulse * 0.2, c[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
    });
    // Yeux fâchés
    [[-12, -15], [8, -14]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(e[0], e[1], 3.2, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#111'; ct.beginPath(); ct.arc(e[0] + 0.8, e[1], 1.6, 0, Math.PI * 2); ct.fill();
      ct.strokeStyle = '#111'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(e[0] - 4, e[1] - 4.5); ct.lineTo(e[0] + 3.5, e[1] - 2); ct.stroke();
    });
    ct.fillStyle = '#ffcc22'; ct.beginPath(); ct.arc(4, -42 + pulse, 4.8, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#ff3300'; ct.beginPath(); ct.arc(4, -42 + pulse, 2.3, 0, Math.PI * 2); ct.fill();
    if (urgent && Math.floor((f || 0) * 0.45) % 2 === 0) {
      ct.fillStyle = 'rgba(255,80,0,0.38)'; ct.beginPath(); ct.arc(0, -16, 26, 0, Math.PI * 2); ct.fill();
    }
  },

  // CHOMPER v2.3.2 : animation d'avalement + zombie visible dans le ventre/mâchoire pendant la digestion !
  _chomper: function(ct, f, digesting, biteAnim, swallowAnim, digestRatio) {
    var sw = swallowAnim || 0;
    var bob = Math.sin((f || 0) * 0.1) * 2.5;
    var chew = digesting ? Math.sin((f || 0) * 0.34) : 0;
    this._baseLeaves(ct, '#4ad224', '#1f7412');

    // Tige (légèrement gonflée pendant la digestion)
    this._stem(ct, -4, -44 + bob, '#7428a8');
    if (digesting) {
      // Gros ventre/gorge gonflé avec la bosse du zombie à l'intérieur !
      var bulge = 1 + Math.abs(chew) * 0.12;
      ct.fillStyle = '#7c28b4'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 14 * bulge, 13 * bulge, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      // Lueur verte interne (silhouette du zombie digéré)
      ct.fillStyle = 'rgba(135, 210, 95, 0.42)';
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); ct.fill();
    }

    var lungeX = sw > 0 ? Math.sin(sw * Math.PI) * 14 : (biteAnim > 0 ? Math.sin(biteAnim * Math.PI) * 9 : 0);
    var gx = -2 + lungeX, gy = -56 + bob + (digesting ? chew * 1.8 : 0);
    var R = digesting ? (27 + Math.abs(chew) * 2.2) : (sw > 0 ? 27 : 25);

    // Cornes sur le sommet du crâne
    [[-11, gy - R + 5, -0.25], [8, gy - R + 4, 0.25]].forEach(function(h) {
      ct.save(); ct.translate(h[0] + lungeX, h[1]); ct.rotate(h[2]);
      ct.fillStyle = '#dfe8dc'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-5, 6); ct.lineTo(0, -11); ct.lineTo(5, 6); ct.closePath(); ct.fill(); ct.stroke();
      ct.restore();
    });

    // Tête bulbeuse violette (joues gonflées en digestion)
    var g = ct.createRadialGradient(gx - 8, gy - 10, 3, gx, gy, R);
    g.addColorStop(0, '#ee9eff'); g.addColorStop(0.5, '#982cd8'); g.addColorStop(1, '#440c74');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
    ct.beginPath();
    ct.ellipse(gx, gy, R * (digesting ? 1.14 : 1), R * (digesting ? 0.96 : 1), 0, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Yeux expressifs
    var squint = digesting ? 0.55 : (biteAnim > 0.2 ? 0.65 : 1);
    [[gx - 9, gy - 10], [gx + 8, gy - 10]].forEach(function(e, idx) {
      ct.fillStyle = '#fff'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.9;
      ct.beginPath(); ct.ellipse(e[0], e[1], 6.5, 6.8 * squint, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#180828';
      ct.beginPath(); ct.arc(e[0] + 1.5, e[1], 3.1, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fff';
      ct.beginPath(); ct.arc(e[0] - 0.5, e[1] - 2, 1.4, 0, Math.PI * 2); ct.fill();
      ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.2;
      ct.beginPath();
      if (idx === 0) { ct.moveTo(e[0] - 6, e[1] - 7); ct.lineTo(e[0] + 5, e[1] - 4); }
      else { ct.moveTo(e[0] + 6, e[1] - 7); ct.lineTo(e[0] - 5, e[1] - 4); }
      ct.stroke();
    });

    // Mâchoire + animation d'avalement géante + zombie visible qui dépasse en digestion
    var open = sw > 0
      ? (sw > 0.45 ? 1.55 : sw / 0.45 * 1.45)
      : digesting
        ? (0.14 + Math.abs(chew) * 0.16)
        : Math.min(1, 0.36 + Math.sin((f || 0) * 0.14) * 0.12 + biteAnim * 0.65);
    var my = gy + 7;
    ct.fillStyle = '#1a0616'; ct.strokeStyle = '#22aa24'; ct.lineWidth = 2.6;
    ct.beginPath(); ct.ellipse(gx + 5, my, 16 + (sw > 0 ? 5 : 0), 4.5 + open * 10, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // PENDANT L'AVALEMENT : on voit le zombie se faire aspirer dans la gueule !
    if (sw > 0) {
      var pullX = gx + 12 + sw * 22;
      var zSc = Math.max(0.25, sw * 0.9);
      ct.save();
      ct.translate(pullX, my + 2);
      ct.scale(zSc, zSc);
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.arc(0, -4, 11, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#485d72'; ct.fillRect(-6, 4, 16, 12); ct.strokeRect(-6, 4, 16, 12);
      ct.restore();
    }

    // PENDANT LA DIGESTION : main verte de zombie qui dépasse de la bouche fermée + bulles de digestion !
    if (digesting) {
      ct.save();
      ct.translate(gx + 19, my + 2 + chew * 2);
      ct.rotate(0.25 + chew * 0.2);
      // Bras/main de zombie qui dépasse entre les dents
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-2, -3, 12, 6); ct.strokeRect(-2, -3, 12, 6);
      ct.beginPath(); ct.arc(11, 0, 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
      // Petites bulles de digestion
      var bOff = ((f || 0) * 0.6) % 16;
      ct.fillStyle = 'rgba(160, 255, 120, ' + (0.75 - bOff / 22).toFixed(2) + ')';
      ct.beginPath(); ct.arc(gx + 14, gy - 14 - bOff, 3, 0, Math.PI * 2); ct.fill();
    }

    // Dents blanches par-dessus
    ct.fillStyle = '#f8f8f0';
    for (var i = -2; i <= 2; i++) {
      ct.beginPath();
      ct.moveTo(gx + 5 + i * 5 - 2.2, my - 3);
      ct.lineTo(gx + 5 + i * 5, my + 4 + open * 3.5);
      ct.lineTo(gx + 5 + i * 5 + 2.2, my - 3);
      ct.fill();
    }
  },

  _eggplant: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.1) * 2;
    this._baseLeaves(ct, '#4ad224', '#1f7412');
    var g = ct.createRadialGradient(-6, -42 + bob, 3, 0, -35 + bob, 27);
    g.addColorStop(0, '#d278ff'); g.addColorStop(0.5, '#7e2cc2'); g.addColorStop(1, '#360a62');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath(); ct.ellipse(0, -35 + bob, 19, 26, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#3ab82c';
    ct.beginPath(); ct.ellipse(0, -58 + bob, 14, 5.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    [[-6, -35 + bob], [6, -35 + bob]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(e[0], e[1], 4.8, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#1a0a2e'; ct.beginPath(); ct.arc(e[0], e[1], 2.2, 0, Math.PI * 2); ct.fill();
    });
  },

  _pufShroom: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.1) * 2;
    ct.fillStyle = '#e0eed8'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(0, -9 + bob, 12, 14, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(14, -9 + bob, 5.5, 4.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    var g = ct.createRadialGradient(-5, -29 + bob, 2, 0, -25 + bob, 23);
    g.addColorStop(0, '#ec90ff'); g.addColorStop(0.5, '#9a36d2'); g.addColorStop(1, '#4b107a');
    ct.fillStyle = g;
    ct.beginPath(); ct.arc(0, -23 + bob, 22, Math.PI, 0); ct.quadraticCurveTo(0, -11 + bob, -22, -23 + bob); ct.fill(); ct.stroke();
    ct.fillStyle = '#181020';
    ct.beginPath(); ct.arc(-4.5, -10 + bob, 2.4, 0, Math.PI * 2); ct.arc(4.5, -10 + bob, 2.4, 0, Math.PI * 2); ct.fill();
  },

  _sunShroom: function(ct, f, phase) {
    var m = phase === 2 ? 1.28 : 0.98, bob = Math.sin((f || 0) * 0.1) * 2;
    ct.scale(m, m);
    ct.fillStyle = '#f6ecc8'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(0, -8 + bob, 10, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    var g = ct.createRadialGradient(-4, -27 + bob, 2, 0, -23 + bob, 21);
    g.addColorStop(0, '#ffec66'); g.addColorStop(0.55, '#e88e14'); g.addColorStop(1, '#8c4004');
    ct.fillStyle = g;
    ct.beginPath(); ct.arc(0, -21 + bob, 20, Math.PI, 0); ct.quadraticCurveTo(0, -10 + bob, -20, -21 + bob); ct.fill(); ct.stroke();
    ct.fillStyle = '#2a1804';
    ct.beginPath(); ct.arc(-4, -9 + bob, 2.2, 0, Math.PI * 2); ct.arc(4, -9 + bob, 2.2, 0, Math.PI * 2); ct.fill();
  },


  _ironChomper: function(ct, f, digesting, biteAnim, swallowAnim, digestRatio) {
    var sw = swallowAnim || 0;
    var bob = Math.sin((f || 0) * 0.09) * 2.2;
    var chew = digesting ? Math.sin((f || 0) * 0.38) : 0;
    this._baseLeaves(ct, '#96a8ba', '#4e5f72');
    this._stem(ct, -4, -46 + bob, '#5a6b7e');

    if (digesting) {
      var bulge = 1 + Math.abs(chew) * 0.12;
      ct.fillStyle = '#687b90'; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 14.5 * bulge, 13.5 * bulge, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = 'rgba(135, 225, 110, 0.42)';
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); ct.fill();
    }

    var lungeX = sw > 0 ? Math.sin(sw * Math.PI) * 14 : (biteAnim > 0 ? Math.sin(biteAnim * Math.PI) * 9 : 0);
    var gx = -2 + lungeX, gy = -58 + bob + (digesting ? chew * 1.8 : 0);
    var R = digesting ? (28 + Math.abs(chew) * 2.0) : (sw > 0 ? 28 : 26);

    // Cornes d'acier
    [[-12, gy - R + 5, -0.25], [9, gy - R + 4, 0.25]].forEach(function(h) {
      ct.save(); ct.translate(h[0] + lungeX, h[1]); ct.rotate(h[2]);
      ct.fillStyle = '#d4e2f0'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-5.5, 6); ct.lineTo(0, -12); ct.lineTo(5.5, 6); ct.closePath(); ct.fill(); ct.stroke();
      ct.restore();
    });
    // Crâne blindé métallique
    var g = ct.createRadialGradient(gx - 8, gy - 10, 3, gx, gy, R);
    g.addColorStop(0, '#eef5fc'); g.addColorStop(0.5, '#8a9cb0'); g.addColorStop(1, '#344252');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath(); ct.ellipse(gx, gy, R * (digesting ? 1.14 : 1), R * (digesting ? 0.96 : 1), 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#fff';
    [[-16, gy - 4], [12, gy - 4], [-14, gy + 10]].forEach(function(rv) {
      ct.beginPath(); ct.arc(rv[0] + lungeX, rv[1], 2.2, 0, Math.PI * 2); ct.fill();
    });
    // Yeux rouges cybernétiques
    var squint = digesting ? 0.55 : (biteAnim > 0.2 ? 0.65 : 1);
    [[gx - 9, gy - 10], [gx + 8, gy - 10]].forEach(function(e) {
      ct.fillStyle = '#ff4444'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.9;
      ct.beginPath(); ct.ellipse(e[0], e[1], 6.2, 6.2 * squint, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#fff099'; ct.beginPath(); ct.arc(e[0] + 1, e[1], 2.4, 0, Math.PI * 2); ct.fill();
    });
    // Mâchoire d'acier
    var open = sw > 0
      ? (sw > 0.45 ? 1.55 : sw / 0.45 * 1.45)
      : digesting
        ? (0.14 + Math.abs(chew) * 0.16)
        : Math.min(1, 0.38 + Math.sin((f || 0) * 0.14) * 0.12 + biteAnim * 0.65);
    var my = gy + 8;
    ct.fillStyle = '#141820'; ct.strokeStyle = '#b8c8d8'; ct.lineWidth = 2.8;
    ct.beginPath(); ct.ellipse(gx + 5, my, 17 + (sw > 0 ? 5 : 0), 4.5 + open * 10, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    if (sw > 0) {
      var pullX = gx + 12 + sw * 22;
      var zSc = Math.max(0.25, sw * 0.9);
      ct.save(); ct.translate(pullX, my + 2); ct.scale(zSc, zSc);
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.arc(0, -4, 11, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#485d72'; ct.fillRect(-6, 4, 16, 12); ct.strokeRect(-6, 4, 16, 12);
      ct.restore();
    }
    if (digesting) {
      ct.save(); ct.translate(gx + 20, my + 2 + chew * 2); ct.rotate(0.25 + chew * 0.2);
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-2, -3, 12, 6); ct.strokeRect(-2, -3, 12, 6);
      ct.beginPath(); ct.arc(11, 0, 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
      var bOff = ((f || 0) * 0.6) % 16;
      ct.fillStyle = 'rgba(140, 235, 255, ' + (0.75 - bOff / 22).toFixed(2) + ')';
      ct.beginPath(); ct.arc(gx + 14, gy - 14 - bOff, 3, 0, Math.PI * 2); ct.fill();
    }

    ct.fillStyle = '#e8f2fc';
    for (var i = -2; i <= 2; i++) {
      ct.beginPath();
      ct.moveTo(gx + 5 + i * 5 - 2.4, my - 3);
      ct.lineTo(gx + 5 + i * 5, my + 5 + open * 3.5);
      ct.lineTo(gx + 5 + i * 5 + 2.4, my - 3);
      ct.fill();
    }
    this.itemIcon(ct, 'bucket', gx - 2, gy - 26, 0.85);
  },

  _toxicBerry: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.12) * 2.5;
    this._baseLeaves(ct, '#9a40e8', '#441278');
    this._stem(ct, 0, -32 + bob, '#5a1e92');
    this._shooterHead(ct, 0, -44 + bob, 16.5, '#ff88d4', '#b81878', '#4e0644', ((f || 0) % 210) < 6);
    // Chapeau de champignon violet sur la tête de fraise
    ct.fillStyle = '#a844f0'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(-2, -55 + bob, 16, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#9eff66';
    [[-6, -46], [0, -50], [-8, -37], [2, -35]].forEach(function(p) {
      ct.beginPath(); ct.arc(p[0], p[1] + bob, 1.8, 0, Math.PI * 2); ct.fill();
    });
  },

  _solarLotus: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.09) * 2.5;
    // Aura douce de soin autour du Tournesol soigneur
    var halo = ct.createRadialGradient(0, -45 + bob, 8, 0, -45 + bob, 32);
    halo.addColorStop(0, 'rgba(90, 255, 150, 0.34)');
    halo.addColorStop(1, 'rgba(90, 255, 150, 0)');
    ct.fillStyle = halo; ct.beginPath(); ct.arc(0, -45 + bob, 32, 0, Math.PI * 2); ct.fill();

    this._baseLeaves(ct, '#46e278', '#1a843e');
    this._stem(ct, 0, -35 + bob, '#34b448');
    // Tête de Tournesol dorée reconnaissable + pétales alternés or & lilas
    ct.save(); ct.translate(0, -47 + bob);
    var p = 1 + Math.sin((f || 0) * 0.14) * 0.04;
    ct.scale(p, p);
    for (var i = 0; i < 12; i++) {
      ct.save(); ct.rotate(i * Math.PI * 2 / 12 + (f || 0) * 0.01);
      ct.fillStyle = i % 3 === 0 ? '#c880ff' : (i % 2 ? '#ffbe18' : '#ffe44a');
      ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.ellipse(0, -16.5, 4.8, 9.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    }
    // Visage de Tournesol chaleureux
    var g = ct.createRadialGradient(-2, -3, 1, 0, 0, 13);
    g.addColorStop(0, '#d27c2e'); g.addColorStop(1, '#6e2e0c');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.arc(0, 0, 13, 0, Math.PI * 2); ct.fill(); ct.stroke();
    [[-4.5, -2], [4.5, -2]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(e[0], e[1], 2.9, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#18100a'; ct.beginPath(); ct.arc(e[0], e[1], 1.5, 0, Math.PI * 2); ct.fill();
    });
    ct.strokeStyle = '#18100a'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.arc(0, 2.5, 4.6, 0.15, Math.PI - 0.15); ct.stroke();
    // Petit emblème '+' vert au sommet du front
    ct.strokeStyle = '#66ff99'; ct.lineWidth = 2.2; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, -10.5); ct.lineTo(0, -6.5); ct.moveTo(-2, -8.5); ct.lineTo(2, -8.5); ct.stroke();
    ct.restore();
  },

  // ── GRENADE SHOOTER (v3.0.1) : Vraie fusion Fruit Grenade / Fraise + Fragment de Pois (mortier rubis à couronne) ──
  _grenadeShooter: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.11) * 2.2;
    var pulse = 1 + Math.sin((f || 0) * 0.16) * 0.025;
    var blink = ((f || 0) % 220) < 6;

    // Feuilles trapues vert kaki / émeraude
    this._baseLeaves(ct, '#4ca22c', '#1e4e14');

    ct.save();
    ct.translate(0, bob);
    ct.scale(pulse, pulse);

    // Tige épaisse & courte (base de mortier solide)
    ct.fillStyle = '#336c1c'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath();
    ct.moveTo(-7, 1); ct.lineTo(-9, -15); ct.lineTo(9, -15); ct.lineTo(7, 1);
    ct.closePath(); ct.fill(); ct.stroke();

    // Couronne dentelée de fruit grenade (calice rouge-or au sommet)
    ct.fillStyle = '#b6182c'; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath();
    ct.moveTo(-10, -52);
    ct.lineTo(-12, -65); ct.lineTo(-5, -58);
    ct.lineTo(0, -68); ct.lineTo(5, -58);
    ct.lineTo(12, -65); ct.lineTo(10, -52);
    ct.closePath(); ct.fill(); ct.stroke();
    // Reflet doré sur la couronne
    ct.fillStyle = '#ff9988';
    ct.beginPath(); ct.moveTo(-2, -64); ct.lineTo(0, -66); ct.lineTo(2, -64); ct.lineTo(0, -57); ct.closePath(); ct.fill();

    // Corps ovoïde trapu de Grenade (fruit rouge rubis profond)
    var g = ct.createRadialGradient(-8, -42, 3, -2, -33, 27);
    g.addColorStop(0, '#ff6878');
    g.addColorStop(0.45, '#c91430');
    g.addColorStop(0.85, '#7a0a1c');
    g.addColorStop(1, '#440410');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
    ct.beginPath();
    ct.ellipse(-2, -33, 22, 21, 0, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Plaques blindées segmentées vert kaki sur le flanc arrière (clin d'œil grenade à fragmentation + fragment de pois)
    ct.fillStyle = '#3f6a28'; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
    ct.beginPath();
    ct.arc(-2, -33, 21.5, Math.PI * 0.65, Math.PI * 1.42);
    ct.quadraticCurveTo(-8, -33, -12, -16);
    ct.closePath(); ct.fill(); ct.stroke();
    ct.strokeStyle = '#1d3812'; ct.lineWidth = 1.5;
    ct.beginPath();
    ct.moveTo(-22, -37); ct.lineTo(-10, -35);
    ct.moveTo(-21, -27); ct.lineTo(-10, -28);
    ct.stroke();

    // Fente lumineuse sur le fruit révélant des grains de grenade rubis brillants
    ct.fillStyle = '#36040e';
    ct.beginPath();
    ct.ellipse(-10, -24, 6.5, 4.2, 0.35, 0, Math.PI * 2);
    ct.fill();
    ct.fillStyle = '#ff3858';
    [[-12, -25], [-9, -23], [-7, -25], [-10, -22]].forEach(function(aril) {
      ct.beginPath(); ct.arc(aril[0], aril[1], 1.7, 0, Math.PI * 2); ct.fill();
    });
    ct.fillStyle = '#ffd2dc';
    ct.beginPath(); ct.arc(-12.3, -25.4, 0.6, 0, Math.PI * 2); ct.arc(-9.3, -23.4, 0.6, 0, Math.PI * 2); ct.fill();

    // Graines dorées de fraise sur le haut du front
    ct.fillStyle = '#ffe678';
    [[-4, -46], [3, -48], [-8, -42], [7, -44]].forEach(function(sd) {
      ct.beginPath(); ct.arc(sd[0], sd[1], 1.4, 0, Math.PI * 2); ct.fill();
    });

    // Gros canon-mortier organique court et large intégré directement à l'avant du fruit
    var cg = ct.createLinearGradient(10, -45, 10, -21);
    cg.addColorStop(0, '#e82844'); cg.addColorStop(0.55, '#a81428'); cg.addColorStop(1, '#580814');
    ct.fillStyle = cg; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath();
    ct.moveTo(12, -42);
    ct.lineTo(29, -46);
    ct.lineTo(29, -21);
    ct.lineTo(12, -25);
    ct.closePath(); ct.fill(); ct.stroke();
    // Bague vert blindé autour du canon-mortier
    ct.fillStyle = '#4c802e';
    ct.fillRect(16, -44, 5, 21); ct.strokeRect(16, -44, 5, 21);
    // Gueule sombre du mortier + grain rouge incandescent prêt à partir
    ct.fillStyle = '#18060a';
    ct.beginPath(); ct.ellipse(29, -33.5, 4.5, 11.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#ff6044';
    ct.beginPath(); ct.arc(28.5, -33.5, 4.2, 0, Math.PI * 2); ct.fill();

    // Oeil expressif déterminé
    ct.fillStyle = '#fff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
    ct.beginPath(); ct.ellipse(5, -39, 5.6, blink ? 1.4 : 6.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (!blink) {
      ct.fillStyle = '#141214'; ct.beginPath(); ct.arc(6.5, -38.8, 2.9, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(5.3, -40.5, 1.2, 0, Math.PI * 2); ct.fill();
    }
    // Sourcil froncé
    ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.moveTo(-1, -46); ct.lineTo(11, -43); ct.stroke();

    ct.restore();
  },

  // ── HEALER SHOOTER (v3.0.1) : Vraie fusion Aubergine + Fragment de Pois (canon-calice alchimiste) ──
  _healerShooter: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.09) * 2.2;
    var glowP = 0.5 + 0.5 * Math.sin((f || 0) * 0.14);
    var blink = ((f || 0) % 230) < 6;

    // Halo curatif léger (sans gradient coûteux)
    ct.fillStyle = 'rgba(72, 255, 160, ' + (0.14 + glowP * 0.10).toFixed(2) + ')';
    ct.beginPath(); ct.arc(4, -36 + bob, 29, 0, Math.PI * 2); ct.fill();

    // Feuilles émeraude lumineuses
    this._baseLeaves(ct, '#3ee07a', '#16743c');

    ct.save();
    ct.translate(0, bob);

    // Corps d'aubergine bombé incliné vers l'avant (zéro recyclage de _shooterHead)
    var eg = ct.createRadialGradient(-9, -42, 3, -3, -32, 28);
    eg.addColorStop(0, '#df96ff');
    eg.addColorStop(0.45, '#862ec8');
    eg.addColorStop(1, '#32085c');
    ct.fillStyle = eg; ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
    ct.beginPath();
    ct.ellipse(-4, -31, 19, 25, 0.18, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Veines d'énergie curative vert-émeraude parcourant le corps d'aubergine
    ct.strokeStyle = 'rgba(110, 255, 185, ' + (0.65 + glowP * 0.30).toFixed(2) + ')';
    ct.lineWidth = 2.1; ct.lineCap = 'round';
    ct.beginPath();
    ct.moveTo(-14, -14); ct.quadraticCurveTo(-8, -26, -2, -34);
    ct.moveTo(-6, -10); ct.quadraticCurveTo(2, -22, 10, -33);
    ct.stroke();

    // Calice-collerette de feuilles royales au sommet de l'aubergine
    ct.fillStyle = '#36c456'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath();
    ct.moveTo(-16, -50);
    ct.quadraticCurveTo(-8, -62, 0, -56);
    ct.quadraticCurveTo(6, -63, 12, -49);
    ct.quadraticCurveTo(0, -45, -16, -50);
    ct.closePath(); ct.fill(); ct.stroke();
    // Petit pédoncule courbé
    ct.strokeStyle = '#228c38'; ct.lineWidth = 3.2;
    ct.beginPath(); ct.moveTo(-2, -57); ct.quadraticCurveTo(-6, -65, -11, -63); ct.stroke();

    // Bouche-corolle cristalline de canon (fusion directe avec le Fragment de Pois)
    var cg = ct.createLinearGradient(8, -46, 28, -22);
    cg.addColorStop(0, '#58e88a'); cg.addColorStop(0.5, '#26a85c'); cg.addColorStop(1, '#125e34');
    ct.fillStyle = cg; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath();
    ct.moveTo(8, -42);
    ct.quadraticCurveTo(18, -46, 28, -49);
    ct.lineTo(28, -21);
    ct.quadraticCurveTo(18, -24, 8, -27);
    ct.closePath(); ct.fill(); ct.stroke();

    // Intérieur lumineux du canon-calice + noyau curatif pulsant
    ct.fillStyle = '#0c2e1c';
    ct.beginPath(); ct.ellipse(27.5, -35, 5, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#7affb8';
    ct.beginPath(); ct.arc(26.5, -35, 5.2 + glowP * 1.4, 0, Math.PI * 2); ct.fill();
    // Petite croix blanche curative gravée dans le noyau
    ct.strokeStyle = '#ffffff'; ct.lineWidth = 2;
    ct.beginPath();
    ct.moveTo(26.5, -38.5); ct.lineTo(26.5, -31.5);
    ct.moveTo(23.5, -35); ct.lineTo(29.5, -35);
    ct.stroke();

    // Emblème '+' émeraude sur le flanc
    ct.strokeStyle = '#9effc8'; ct.lineWidth = 2.6;
    ct.beginPath();
    ct.moveTo(-11, -33); ct.lineTo(-11, -25);
    ct.moveTo(-15, -29); ct.lineTo(-7, -29);
    ct.stroke();

    // Yeux bienveillants mais concentrés
    ct.fillStyle = '#fff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(4, -40, 5.2, blink ? 1.3 : 5.8, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (!blink) {
      ct.fillStyle = '#180c2e'; ct.beginPath(); ct.arc(5.3, -40, 2.5, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#a8ffda'; ct.beginPath(); ct.arc(4.2, -41.5, 1.1, 0, Math.PI * 2); ct.fill();
    }

    ct.restore();
  },

  // ── CARNIVORE SHOOTER (v3.0.1) : VRAIE FUSION UNIFIÉE Chomper + Fragment de Pois (ZÉRO mini-peashooter collé !) ──
  _carnivoreShooter: function(ct, f, digesting, biteAnim, swallowAnim, digestRatio) {
    var sw = swallowAnim || 0;
    var bob = Math.sin((f || 0) * 0.1) * 2.4;
    var chew = digesting ? Math.sin((f || 0) * 0.34) : 0;

    // Feuilles hybrides vert vif & pointes violettes
    this._baseLeaves(ct, '#52d828', '#381c68');

    // Tige musclée vert émeraude à nervures violettes
    this._stem(ct, -3, -45 + bob, '#3aa822');
    ct.strokeStyle = '#7c2cc4'; ct.lineWidth = 2.2;
    ct.beginPath(); ct.moveTo(-1, -4); ct.quadraticCurveTo(-6, -22, -3, -42 + bob); ct.stroke();

    if (digesting) {
      var bulge = 1 + Math.abs(chew) * 0.12;
      ct.fillStyle = '#3d9e28'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 14.5 * bulge, 13.5 * bulge, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = 'rgba(180, 120, 255, 0.36)';
      ct.beginPath(); ct.ellipse(-3, -24 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); ct.fill();
    }

    var lungeX = sw > 0 ? Math.sin(sw * Math.PI) * 14 : (biteAnim > 0 ? Math.sin(biteAnim * Math.PI) * 9 : 0);
    var gx = -2 + lungeX, gy = -56 + bob + (digesting ? chew * 1.8 : 0);
    var R = digesting ? (27 + Math.abs(chew) * 2.1) : (sw > 0 ? 27 : 25);

    // Crête arrière de feuilles-épines (fusion feuille Peashooter + crête de Chomper)
    ct.fillStyle = '#38a81c'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath();
    ct.moveTo(gx - 18, gy - 6);
    ct.quadraticCurveTo(gx - 35, gy - 18, gx - 28, gy + 2);
    ct.quadraticCurveTo(gx - 22, gy + 6, gx - 16, gy + 2);
    ct.closePath(); ct.fill(); ct.stroke();

    // Cornes hybrides vert-violet sur le sommet du crâne
    [[-10, gy - R + 5, -0.28], [7, gy - R + 4, 0.24]].forEach(function(h) {
      ct.save(); ct.translate(h[0] + lungeX, h[1]); ct.rotate(h[2]);
      ct.fillStyle = '#b462ff'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-5.5, 6); ct.lineTo(0, -12); ct.lineTo(5.5, 6); ct.closePath(); ct.fill(); ct.stroke();
      ct.restore();
    });

    // GROSSE TÊTE CARNASSIÈRE VERT ÉMERAUDE À TACHES VIOLETTES (vrai corps fusionné)
    var g = ct.createRadialGradient(gx - 8, gy - 10, 3, gx, gy, R);
    g.addColorStop(0, '#a8ff5a');
    g.addColorStop(0.52, '#3eb824');
    g.addColorStop(1, '#185e16');
    ct.fillStyle = g; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath();
    ct.ellipse(gx, gy, R * (digesting ? 1.14 : 1.04), R * (digesting ? 0.96 : 0.98), 0, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Taches organiques violettes (ADN Chomper fusionné dans la peau verte)
    ct.fillStyle = 'rgba(138, 42, 212, 0.52)';
    ct.beginPath(); ct.ellipse(gx - 12, gy - 6, 5.5, 4, -0.3, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.ellipse(gx - 6, gy - 17, 4.5, 3, 0.2, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.ellipse(gx - 14, gy + 8, 4, 3, 0.4, 0, Math.PI * 2); ct.fill();

    // Yeux féroces jaune-or
    var squint = digesting ? 0.55 : (biteAnim > 0.2 ? 0.65 : 1);
    [[gx - 7, gy - 10], [gx + 9, gy - 10]].forEach(function(e, idx) {
      ct.fillStyle = '#fffbe0'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.9;
      ct.beginPath(); ct.ellipse(e[0], e[1], 6.4, 6.6 * squint, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#180c24';
      ct.beginPath(); ct.arc(e[0] + 1.6, e[1], 3.0, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fff';
      ct.beginPath(); ct.arc(e[0] - 0.4, e[1] - 2, 1.3, 0, Math.PI * 2); ct.fill();
      ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.2;
      ct.beginPath();
      if (idx === 0) { ct.moveTo(e[0] - 6, e[1] - 7); ct.lineTo(e[0] + 5, e[1] - 4); }
      else { ct.moveTo(e[0] + 6, e[1] - 7); ct.lineTo(e[0] - 5, e[1] - 4); }
      ct.stroke();
    });

    // ÉNORME MÂCHOIRE-CANON : lèvres violettes-vertes évasées formant un canon organique denté !
    var open = sw > 0
      ? (sw > 0.45 ? 1.55 : sw / 0.45 * 1.45)
      : digesting
        ? (0.14 + Math.abs(chew) * 0.16)
        : Math.min(1, 0.46 + Math.sin((f || 0) * 0.14) * 0.12 + biteAnim * 0.60);
    var my = gy + 7;

    // Collerette/bourrelet de canon organique autour de la mâchoire (tire les pois directement de sa gueule !)
    ct.fillStyle = '#7e26c4'; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath();
    ct.ellipse(gx + 10, my, 17 + (sw > 0 ? 5 : 0), 7 + open * 10.5, 0, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Intérieur profond de la gueule-canon
    ct.fillStyle = '#160618';
    ct.beginPath();
    ct.ellipse(gx + 11, my, 13.5 + (sw > 0 ? 4 : 0), 4 + open * 8.5, 0, 0, Math.PI * 2);
    ct.fill();

    // Petit pois lumineux prêt au fond de la gueule quand il ne digère pas !
    if (!digesting && sw <= 0) {
      ct.fillStyle = '#78f438'; ct.strokeStyle = '#1a480a'; ct.lineWidth = 1.4;
      ct.beginPath(); ct.arc(gx + 12, my + 1, 4.8, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#d4ffaa'; ct.beginPath(); ct.arc(gx + 10.6, my - 0.5, 1.5, 0, Math.PI * 2); ct.fill();
    }

    // Avalement : zombie aspiré dans la gueule
    if (sw > 0) {
      var pullX = gx + 14 + sw * 22;
      var zSc = Math.max(0.25, sw * 0.9);
      ct.save(); ct.translate(pullX, my + 2); ct.scale(zSc, zSc);
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.arc(0, -4, 11, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#485d72'; ct.fillRect(-6, 4, 16, 12); ct.strokeRect(-6, 4, 16, 12);
      ct.restore();
    }

    // Digestion : main de zombie qui dépasse + bulles vertes
    if (digesting) {
      ct.save(); ct.translate(gx + 22, my + 2 + chew * 2); ct.rotate(0.25 + chew * 0.2);
      ct.fillStyle = '#8eb372'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-2, -3, 12, 6); ct.strokeRect(-2, -3, 12, 6);
      ct.beginPath(); ct.arc(11, 0, 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
      var bOff = ((f || 0) * 0.6) % 16;
      ct.fillStyle = 'rgba(155, 255, 115, ' + (0.75 - bOff / 22).toFixed(2) + ')';
      ct.beginPath(); ct.arc(gx + 14, gy - 14 - bOff, 3, 0, Math.PI * 2); ct.fill();
    }

    // Crocs acérés autour de la gueule-canon
    ct.fillStyle = '#f8f8f0';
    for (var i = -2; i <= 2; i++) {
      ct.beginPath();
      ct.moveTo(gx + 10 + i * 4.8 - 2.1, my - 3.5);
      ct.lineTo(gx + 10 + i * 4.8, my + 3.8 + open * 3.2);
      ct.lineTo(gx + 10 + i * 4.8 + 2.1, my - 3.5);
      ct.fill();
    }
  },

  _drawElectrifiedOverlay: function(ct, f) {
    var t = (f || 0) * 0.7;
    ct.fillStyle = 'rgba(60, 225, 255, 0.22)';
    ct.beginPath(); ct.ellipse(0, -28, 26, 30, 0, 0, Math.PI * 2); ct.fill();
    ct.strokeStyle = '#9ef6ff'; ct.lineWidth = 2.2; ct.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var ox = Math.sin(t + i * 2.1) * 14, oy = -48 + i * 16;
      ct.beginPath();
      ct.moveTo(ox - 10, oy);
      ct.lineTo(ox - 2, oy - 6 + Math.cos(t * 2 + i) * 4);
      ct.lineTo(ox + 4, oy + 4);
      ct.lineTo(ox + 12, oy - 3);
      ct.stroke();
    }
  },

  // ── 1. PRISONER SHOOTER (v4.0) : 100% sur-mesure (cicatrices, vert foncé, chaîne & gros boulet métallique) ──
  _prisonerShooter: function(ct, f, fx) {
    fx = fx || {};
    var t = f || 0;
    var bob = Math.sin(t * 0.09) * 2.0;
    var attack = fx.recoil || 0;
    var charged = (fx.shotCount || 0) === 2; // Prochain tir = boulet !
    var deathP = fx.deathP || 0;
    var blink = (t % 230) < 6;

    // Feuilles robustes vert forêt sombre
    [[-16, 2, -0.32], [15, 2, 0.34], [-6, 5, -0.10], [6, 5, 0.10]].forEach(function(l) {
      ct.save(); ct.translate(l[0], l[1]); ct.rotate(l[2]);
      ct.fillStyle = '#205218'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.2;
      ct.beginPath(); ct.ellipse(0, 0, 12.5, 5.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    // Gros boulet métallique enchaîné à la base (vibre quand chargé pour le 3e tir !)
    var ballX = -20 + (charged ? Math.sin(t * 0.6) * 1.6 : 0) + (attack > 0.3 && charged ? 12 : 0);
    var ballY = -5 - (charged ? Math.abs(Math.sin(t * 0.2)) * 3 : 0);
    // Chaîne en acier maillon par maillon
    ct.strokeStyle = '#38424c'; ct.lineWidth = 3.2;
    ct.beginPath(); ct.moveTo(0, -8); ct.quadraticCurveTo(-11, -2, ballX + 4, ballY); ct.stroke();
    ct.strokeStyle = '#9aa8b8'; ct.lineWidth = 1.4; ct.setLineDash([3, 3]);
    ct.beginPath(); ct.moveTo(0, -8); ct.quadraticCurveTo(-11, -2, ballX + 4, ballY); ct.stroke();
    ct.setLineDash([]);
    // Boulet métallique lourd
    if (!deathP || deathP < 0.7) {
      var bg = ct.createRadialGradient(ballX - 3, ballY - 3, 1.5, ballX, ballY, 10.5);
      bg.addColorStop(0, charged ? '#ffdd88' : '#b8c4d0');
      bg.addColorStop(0.5, charged ? '#6a7480' : '#58626e');
      bg.addColorStop(1, '#1e242b');
      ct.fillStyle = bg; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
      ct.beginPath(); ct.arc(ballX, ballY, 10, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#dde6f0'; ct.beginPath(); ct.arc(ballX - 3.5, ballY - 3.5, 2.4, 0, Math.PI * 2); ct.fill();
    }

    // Tige noueuse vert très foncé avec manille en fer
    ct.strokeStyle = this.INK; ct.lineWidth = 10; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 1); ct.quadraticCurveTo(-5, -16, -1, -33 + bob); ct.stroke();
    ct.strokeStyle = '#1f5a18'; ct.lineWidth = 6;
    ct.beginPath(); ct.moveTo(0, 1); ct.quadraticCurveTo(-5, -16, -1, -33 + bob); ct.stroke();
    // Menotte/anneau de fer autour de la tige
    ct.fillStyle = '#687482'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.fillRect(-6, -14, 12, 5.5); ct.strokeRect(-6, -14, 12, 5.5);

    // TÊTE SUR-MESURE : profil anguleux vert foncé balafré + bandeau rayé prison
    var hx = -1 - attack * 3.5, hy = -46 + bob;
    // Crête arrière déchirée
    ct.fillStyle = '#184a12'; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath();
    ct.moveTo(hx - 14, hy - 8); ct.lineTo(hx - 27, hy - 14); ct.lineTo(hx - 21, hy - 4);
    ct.lineTo(hx - 25, hy + 4); ct.lineTo(hx - 12, hy + 5); ct.closePath(); ct.fill(); ct.stroke();

    var hg = ct.createRadialGradient(hx - 6, hy - 7, 2, hx, hy, 20);
    hg.addColorStop(0, '#469e32'); hg.addColorStop(0.55, '#1e6616'); hg.addColorStop(1, '#0b320a');
    ct.fillStyle = hg; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath();
    ct.ellipse(hx, hy, 18.5, 17, 0, 0, Math.PI * 2);
    ct.fill(); ct.stroke();

    // Bandeau de prisonnier rayé orange/blanc noué sur le front
    ct.fillStyle = '#e86e18'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.beginPath(); ct.arc(hx, hy - 3, 17.5, Math.PI * 1.12, Math.PI * 1.88);
    ct.lineTo(hx + 14, hy - 10); ct.lineTo(hx - 14, hy - 10); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#f4efe6';
    ct.fillRect(hx - 7, hy - 16, 4, 6); ct.fillRect(hx + 3, hy - 16, 4, 6);

    // Cicatrices bien visibles sur la joue et le front
    ct.strokeStyle = '#78141a'; ct.lineWidth = 2; ct.lineCap = 'round';
    ct.beginPath();
    ct.moveTo(hx - 10, hy - 2); ct.lineTo(hx - 2, hy + 8);
    ct.moveTo(hx - 8, hy + 1); ct.lineTo(hx - 5, hy - 1);
    ct.moveTo(hx - 5, hy + 5); ct.lineTo(hx - 2, hy + 3);
    ct.stroke();

    // Canon lourd cerclé de métal
    var cg = ct.createLinearGradient(hx + 10, hy - 10, hx + 10, hy + 10);
    cg.addColorStop(0, '#2c7e22'); cg.addColorStop(1, '#0f3c0c');
    ct.fillStyle = cg; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath();
    ct.moveTo(hx + 12, hy - 7); ct.lineTo(hx + 29, hy - 11);
    ct.lineTo(hx + 29, hy + 11); ct.lineTo(hx + 12, hy + 7);
    ct.closePath(); ct.fill(); ct.stroke();
    // Cerclage fer sur le canon
    ct.fillStyle = '#6c7a88';
    ct.fillRect(hx + 17, hy - 9.5, 4.5, 19); ct.strokeRect(hx + 17, hy - 9.5, 4.5, 19);
    // Bouche du canon (lueur orange/acier quand le 3e tir boulet est prêt !)
    ct.fillStyle = '#0c120e';
    ct.beginPath(); ct.ellipse(hx + 29, hy, 4, 10, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (charged) {
      ct.fillStyle = '#ffaa38';
      ct.beginPath(); ct.arc(hx + 28.5, hy, 4.2, 0, Math.PI * 2); ct.fill();
    }

    // Oeil dur et déterminé
    ct.fillStyle = '#fff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(hx + 4, hy - 2, 5.2, blink ? 1.3 : 5.6, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (!blink && !deathP) {
      ct.fillStyle = '#101410'; ct.beginPath(); ct.arc(hx + 5.6, hy - 2, 2.5, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fff'; ct.beginPath(); ct.arc(hx + 4.4, hy - 3.6, 1.0, 0, Math.PI * 2); ct.fill();
    }
    // Sourcil froncé
    ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath(); ct.moveTo(hx - 2, hy - 8.5); ct.lineTo(hx + 10, hy - 6); ct.stroke();
  },

  // ── 2. GUARD NUT (v4.0) : 100% sur-mesure (Noix policière cuirassée, képi, gilet pare-balles, badge or) ──
  _guardNut: function(ct, f, fx) {
    fx = fx || {};
    var t = f || 0;
    var bob = Math.sin(t * 0.065) * 1.4;
    var hpRatio = fx.hpRatio !== undefined ? fx.hpRatio : 1;
    var brace = fx.recoil || 0;
    var deathP = fx.deathP || 0;

    ct.save();
    ct.translate(-brace * 3, bob);

    // Corps massif de Guard Nut (forme bouclier/coque épaisse)
    var ng = ct.createRadialGradient(-9, -34, 4, 0, -25, 34);
    ng.addColorStop(0, '#e8bc66'); ng.addColorStop(0.55, '#b88230'); ng.addColorStop(1, '#5e380e');
    ct.fillStyle = ng; ct.strokeStyle = this.INK; ct.lineWidth = 2.8;
    ct.beginPath();
    ct.moveTo(-22, -44);
    ct.quadraticCurveTo(0, -54, 22, -44);
    ct.quadraticCurveTo(27, -24, 23, -2);
    ct.quadraticCurveTo(0, 6, -23, -2);
    ct.quadraticCurveTo(-27, -24, -22, -44);
    ct.closePath(); ct.fill(); ct.stroke();

    // Uniforme bleu marine + gilet pare-balles tactique couvrant le bas du corps
    var vg = ct.createLinearGradient(-22, -20, 22, 2);
    vg.addColorStop(0, '#223e6b'); vg.addColorStop(0.5, '#182c4d'); vg.addColorStop(1, '#0e1a30');
    ct.fillStyle = vg; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath();
    ct.moveTo(-24, -18); ct.lineTo(24, -18);
    ct.quadraticCurveTo(24, 0, 20, 2);
    ct.quadraticCurveTo(0, 7, -20, 2);
    ct.quadraticCurveTo(-24, 0, -24, -18);
    ct.closePath(); ct.fill(); ct.stroke();
    // Sangles et plaques du gilet pare-balles
    ct.strokeStyle = '#3a5c94'; ct.lineWidth = 1.6;
    ct.strokeRect(-16, -15, 32, 13);
    ct.fillStyle = '#0c1628'; ct.fillRect(-23, -4, 46, 4.5);
    ct.fillStyle = '#ffd449'; ct.fillRect(-5, -4.5, 10, 5.5); // Boucle de ceinturon or

    // Badge étoile de police doré sur la poitrine droite
    ct.fillStyle = '#ffd449'; ct.strokeStyle = '#6e4400'; ct.lineWidth = 1.3;
    ct.beginPath(); ct.arc(12, -10, 4.5, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Képi de policier sur le sommet de la tête
    ct.fillStyle = '#182e54'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath();
    ct.moveTo(-21, -46); ct.lineTo(-24, -58); ct.quadraticCurveTo(0, -65, 24, -58); ct.lineTo(21, -46);
    ct.closePath(); ct.fill(); ct.stroke();
    // Bandeau doré + visière noire brillante
    ct.fillStyle = '#ffd449'; ct.fillRect(-20, -49, 40, 3.5);
    ct.fillStyle = '#0e141c';
    ct.beginPath(); ct.ellipse(4, -45.5, 22, 4.5, 0.06, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Insigne frontal sur le képi
    ct.fillStyle = '#ffe678';
    ct.beginPath(); ct.moveTo(0, -59); ct.lineTo(4.5, -53); ct.lineTo(0, -49); ct.lineTo(-4.5, -53); ct.closePath(); ct.fill(); ct.stroke();

    // Yeux déterminés + moustache de gardien
    [[-9, -32], [9, -32]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.8;
      ct.beginPath(); ct.ellipse(e[0], e[1], 5.6, deathP ? 1.5 : 6.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      if (!deathP) {
        ct.fillStyle = '#12161e'; ct.beginPath(); ct.arc(e[0] + 1, e[1], 2.5, 0, Math.PI * 2); ct.fill();
      }
    });
    // Sourcils stoïques + moustache
    ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath(); ct.moveTo(-15, -39); ct.lineTo(-3, -37); ct.moveTo(15, -39); ct.lineTo(3, -37); ct.stroke();
    ct.fillStyle = '#4e2c12';
    ct.beginPath(); ct.ellipse(0, -23, 10, 3.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Fissures progressives selon les dégâts reçus (sans altérer la silhouette policière)
    if (hpRatio < 0.66) {
      ct.strokeStyle = '#3a2008'; ct.lineWidth = 2.1;
      ct.beginPath(); ct.moveTo(16, -40); ct.lineTo(10, -30); ct.lineTo(15, -22); ct.stroke();
    }
    if (hpRatio < 0.33) {
      ct.strokeStyle = '#241204'; ct.lineWidth = 2.4;
      ct.beginPath(); ct.moveTo(-18, -36); ct.lineTo(-10, -26); ct.lineTo(-16, -18); ct.stroke();
      ct.beginPath(); ct.moveTo(2, -44); ct.lineTo(-2, -35); ct.stroke();
    }
    ct.restore();
  },

  // ── 3. CAPPUCCINO (v4.1) : 2 mains bien séparées (bras gauche tient le bouclier devant, bras droit lève & abat la matraque !) ──
  _cappuccino: function(ct, f, fx) {
    fx = fx || {};
    var t = f || 0;
    var bob = Math.sin(t * 0.13) * 2.2;
    var atk = fx.biteAnim || fx.recoil || 0;
    var hasShield = (fx.shieldHp === undefined) ? true : (fx.shieldHp > 0);
    var shieldRatio = fx.shieldMaxHp ? (fx.shieldHp / fx.shieldMaxHp) : 1;
    var deathP = fx.deathP || 0;

    ct.save();
    ct.translate(atk > 0 ? Math.sin(atk * Math.PI) * 7 : 0, bob);

    // 1. BRAS DROIT (ARRIÈRE / HAUT) + MATRAQUE DE POLICE : lève haut au-dessus de l'épaule et abat en grand arc à l'attaque !
    ct.save();
    ct.translate(-12, -26);
    var swing = atk > 0
      ? (-1.65 + Math.sin(atk * Math.PI) * 2.65)
      : (-1.05 + Math.sin(t * 0.13) * 0.12);
    ct.rotate(swing);
    // Bras brun café tenant la matraque
    ct.strokeStyle = this.INK; ct.lineWidth = 8; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(13, -10); ct.stroke();
    ct.strokeStyle = '#6c3816'; ct.lineWidth = 4.6;
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(13, -10); ct.stroke();
    // Gant/main qui serre la poignée
    ct.fillStyle = '#203254'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.beginPath(); ct.arc(14, -11, 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Matraque noire bien détachée dans sa main droite
    ct.fillStyle = '#1a2028'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(14, -14.5, 28, 7); ct.strokeRect(14, -14.5, 28, 7);
    ct.fillStyle = '#6c7a88'; ct.fillRect(18, -15, 4, 8);
    if (atk > 0.2) {
      ct.strokeStyle = 'rgba(255, 235, 130, 0.80)'; ct.lineWidth = 3.6;
      ct.beginPath(); ct.arc(12, -10, 30, -0.5, 0.7); ct.stroke();
    }
    ct.restore();

    // 2. Petits pieds dynamiques
    ct.fillStyle = '#2d180c'; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
    ct.beginPath(); ct.ellipse(-8, 1, 7, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(8, 1, 7, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // 3. Corps de grain de café torréfié (sans gradient par frame -> super fluide)
    ct.fillStyle = '#7c441e'; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath(); ct.ellipse(0, -24, 18.5, 24, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#a86838';
    ct.beginPath(); ct.ellipse(-5, -30, 8, 12, -0.15, 0, Math.PI * 2); ct.fill();
    // Fente ondulée de grain de café
    ct.strokeStyle = '#281004'; ct.lineWidth = 2.2;
    ct.beginPath(); ct.moveTo(-2, -44); ct.quadraticCurveTo(-6, -24, -1, -4); ct.stroke();

    // 4. Chapeau / képi de policier bleu marine
    ct.fillStyle = '#1c3460'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath();
    ct.moveTo(-16, -44); ct.lineTo(-19, -54); ct.quadraticCurveTo(0, -61, 19, -54); ct.lineTo(16, -44);
    ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#ffd449'; ct.fillRect(-15, -47, 30, 3);
    ct.fillStyle = '#10141c';
    ct.beginPath(); ct.ellipse(4, -43.5, 18, 3.8, 0.08, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#ffe066'; ct.beginPath(); ct.arc(0, -52, 3.2, 0, Math.PI * 2); ct.fill();

    // 5. Yeux expressifs caféinés
    [[-6, -30], [7, -30]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 1.7;
      ct.beginPath(); ct.ellipse(e[0], e[1], 4.8, deathP ? 1.2 : 5.4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      if (!deathP) {
        ct.fillStyle = '#180c06'; ct.beginPath(); ct.arc(e[0] + 1.2, e[1], 2.2, 0, Math.PI * 2); ct.fill();
      }
    });
    ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.moveTo(-11, -36); ct.lineTo(-2, -34); ct.moveTo(12, -36); ct.lineTo(3, -34); ct.stroke();

    // 6. BRAS GAUCHE (AVANT) + BOUCLIER EN BOIS TENU BIEN DEVANT LUI !
    ct.strokeStyle = this.INK; ct.lineWidth = 8; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(10, -18); ct.lineTo(22, -16); ct.stroke();
    ct.strokeStyle = '#7c441e'; ct.lineWidth = 4.6;
    ct.beginPath(); ct.moveTo(10, -18); ct.lineTo(22, -16); ct.stroke();
    ct.fillStyle = '#203254'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.beginPath(); ct.arc(22, -16, 4.0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    if (hasShield) {
      ct.save();
      ct.translate(25, -18);
      ct.fillStyle = '#a4682c'; ct.strokeStyle = '#2d1a08'; ct.lineWidth = 2.4;
      ct.beginPath();
      ct.moveTo(-6, -19); ct.lineTo(7, -17); ct.lineTo(8, 12); ct.quadraticCurveTo(0, 21, -6, 14);
      ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#c88c4a';
      ct.fillRect(-4, -16, 4, 28);
      ct.fillStyle = '#7c8a98';
      ct.fillRect(-6, -11, 13.5, 3.5); ct.fillRect(-6, 5, 13.5, 3.5);
      if (shieldRatio < 0.55) {
        ct.strokeStyle = '#2a1204'; ct.lineWidth = 2;
        ct.beginPath(); ct.moveTo(-3, -14); ct.lineTo(4, -2); ct.lineTo(-2, 9); ct.stroke();
      }
      ct.restore();
    }

    ct.restore();
  },

  // ── 4. SHERIFF SHOOTER (v4.0) : 100% sur-mesure (Chapeau shérif, bandana, canon-revolver à barillet rotatif & anim reload 2s) ──
  _sheriffShooter: function(ct, f, fx) {
    fx = fx || {};
    var t = f || 0;
    var bob = Math.sin(t * 0.09) * 2.0;
    var recoil = fx.recoil || 0;
    var reloading = (fx.reloadTimer || 0) > 0;
    var ammo = fx.ammo !== undefined ? fx.ammo : 6;
    var blink = (t % 220) < 6;
    var deathP = fx.deathP || 0;

    // Feuilles vert sauge / western
    [[-16, 2, -0.32], [16, 2, 0.32], [-6, 5, -0.10], [6, 5, 0.10]].forEach(function(l) {
      ct.save(); ct.translate(l[0], l[1]); ct.rotate(l[2]);
      ct.fillStyle = '#48a234'; ct.strokeStyle = PlantArt.INK; ct.lineWidth = 2.1;
      ct.beginPath(); ct.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    // Tige + Bandana rouge de shérif noué au cou
    ct.strokeStyle = this.INK; ct.lineWidth = 9.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 1); ct.quadraticCurveTo(-4, -16, -2, -32 + bob); ct.stroke();
    ct.strokeStyle = '#388e28'; ct.lineWidth = 5.5;
    ct.beginPath(); ct.moveTo(0, 1); ct.quadraticCurveTo(-4, -16, -2, -32 + bob); ct.stroke();
    // Bandana rouge
    ct.fillStyle = '#c82028'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath(); ct.moveTo(-11, -30 + bob); ct.lineTo(10, -30 + bob); ct.lineTo(2, -16 + bob); ct.closePath(); ct.fill(); ct.stroke();

    ct.save();
    ct.translate(-2 - recoil * 4, -45 + bob);
    if (reloading) ct.rotate(-0.22); // Penche la tête en arrière pour recharger son barillet !

    // Tête végétale hybride vert-or
    var hg = ct.createRadialGradient(-6, -6, 2, 0, 0, 19);
    hg.addColorStop(0, '#a6f05e'); hg.addColorStop(0.55, '#46a824'); hg.addColorStop(1, '#1a5610');
    ct.fillStyle = hg; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.ellipse(0, 0, 17.5, 16.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // CANON-REVOLVER EN ACIER + BARILLET ROTATIF VISIBLE
    // Barillet cylindrique (s'ouvre vers le bas pendant le rechargement de 2s !)
    var cylY = reloading ? 7 : 0;
    ct.fillStyle = '#8b9aa8'; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.fillRect(10, -8 + cylY, 13, 16); ct.strokeRect(10, -8 + cylY, 13, 16);
    // Rainures du barillet + balles dorées visibles
    ct.fillStyle = '#485460';
    ct.fillRect(12, -5 + cylY, 9, 2.5); ct.fillRect(12, 2.5 + cylY, 9, 2.5);
    if (reloading) {
      // Balles dorées qui rentrent dans le barillet ouvert !
      var rProg = 1 - ((fx.reloadTimer || 0) / 3400);
      ct.fillStyle = '#ffd449';
      ct.beginPath(); ct.arc(16, 14 - rProg * 6, 3.2, 0, Math.PI * 2); ct.fill();
    }
    // Long canon octogonal de revolver (portée étendue !)
    var bg = ct.createLinearGradient(22, -7, 22, 7);
    bg.addColorStop(0, '#dde6f0'); bg.addColorStop(0.5, '#8c9aa8'); bg.addColorStop(1, '#3c4854');
    ct.fillStyle = bg; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(22, -6.5, 22, 11); ct.strokeRect(22, -6.5, 22, 11);
    // Guidon de visée au bout du canon
    ct.fillStyle = '#263038'; ct.fillRect(40, -10.5, 3.5, 4); ct.strokeRect(40, -10.5, 3.5, 4);
    // Flash de tir doré au bout du revolver
    if (recoil > 0.55 && !reloading) {
      ct.fillStyle = '#fff588';
      ct.beginPath(); ct.arc(46, -1, 7.5, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#ff7722';
      ct.beginPath(); ct.arc(46, -1, 4.2, 0, Math.PI * 2); ct.fill();
    }

    // CHAPEAU DE SHÉRIF MARRON À ÉTOILE DORÉE
    ct.fillStyle = '#8b4e1e'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(0, -14, 24, 5.5, -0.05, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath();
    ct.moveTo(-14, -15); ct.lineTo(-11, -30); ct.quadraticCurveTo(0, -26, 11, -30); ct.lineTo(14, -15);
    ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#3a1c08'; ct.fillRect(-13, -18, 26, 3.5);
    // Étoile de shérif dorée
    ct.fillStyle = '#ffd449'; ct.strokeStyle = '#6c4200'; ct.lineWidth = 1.2;
    ct.beginPath(); ct.arc(0, -22, 4.5, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Oeil perçant de tireur d'élite
    ct.fillStyle = '#fff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(4, -2, 5.0, blink ? 1.2 : 5.4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    if (!blink && !deathP) {
      ct.fillStyle = '#141812'; ct.beginPath(); ct.arc(5.5, -2, 2.4, 0, Math.PI * 2); ct.fill();
    }
    ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.moveTo(-2, -8); ct.lineTo(10, -6); ct.stroke();

    ct.restore();

    // Petits points d'affichage des balles restantes sous le barillet (très lisible en jeu)
    if (!deathP && fx.ammo !== undefined) {
      for (var bi = 0; bi < 6; bi++) {
        ct.fillStyle = bi < ammo ? '#ffd449' : 'rgba(255,255,255,0.22)';
        ct.beginPath(); ct.arc(-12.5 + bi * 5, 11, 1.9, 0, Math.PI * 2); ct.fill();
      }
    }
  },

  itemIcon: function(ct, type, cx, cy, sc) {
    ct.save(); ct.translate(cx, cy); ct.scale(sc || 1, sc || 1);
    ct.strokeStyle = this.INK; ct.lineWidth = 2;
    if (type === 'bucket') {
      var g = ct.createLinearGradient(-12, -16, 12, 0);
      g.addColorStop(0, '#dce6f0'); g.addColorStop(0.5, '#f4f9ff'); g.addColorStop(1, '#7c8c9c');
      ct.fillStyle = g;
      ct.beginPath(); ct.moveTo(-11, 2); ct.lineTo(-9, -15); ct.lineTo(9, -15); ct.lineTo(11, 2); ct.closePath();
      ct.fill(); ct.stroke();
      ct.beginPath(); ct.ellipse(0, -15, 9, 3, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    } else if (type === 'helmet') {
      ct.fillStyle = '#cc1822';
      ct.beginPath(); ct.ellipse(0, -2, 13, 10, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#fff'; ct.fillRect(-2.5, -12, 5, 19);
      ct.strokeStyle = '#d4dce4'; ct.lineWidth = 1.6;
      ct.beginPath(); ct.moveTo(-9, 1); ct.lineTo(9, 1); ct.moveTo(-9, 5); ct.lineTo(9, 5); ct.stroke();
    } else if (type === 'pea_fragment') {
      // Fragment de pierre taillée / tablette rocheuse
      var sg = ct.createLinearGradient(-13, -15, 13, 15);
      sg.addColorStop(0, '#9aa4ad'); sg.addColorStop(0.5, '#737d87'); sg.addColorStop(1, '#454d54');
      ct.fillStyle = sg; ct.strokeStyle = '#181e22'; ct.lineWidth = 2;
      ct.beginPath();
      ct.moveTo(-8, -14); ct.lineTo(6, -15); ct.lineTo(14, -5);
      ct.lineTo(12, 9); ct.lineTo(3, 15); ct.lineTo(-10, 13);
      ct.lineTo(-14, 1); ct.closePath();
      ct.fill(); ct.stroke();
      // Reflet biseauté sur la pierre + petite fissure
      ct.strokeStyle = 'rgba(235, 245, 255, 0.35)'; ct.lineWidth = 1.4;
      ct.beginPath(); ct.moveTo(-7, -12); ct.lineTo(5, -13); ct.lineTo(11, -5); ct.stroke();
      ct.strokeStyle = 'rgba(20, 26, 30, 0.45)'; ct.lineWidth = 1.1;
      ct.beginPath(); ct.moveTo(-11, 5); ct.lineTo(-6, 7); ct.lineTo(-8, 11); ct.stroke();
      // Logo gravé lumineux vert de Peashooter au centre de la pierre
      ct.save();
      
      ct.fillStyle = '#62eb34'; ct.strokeStyle = '#1b5a10'; ct.lineWidth = 1.2;
      // Tête ronde gravée
      ct.beginPath(); ct.arc(-2.5, -1, 5.4, 0, Math.PI * 2); ct.fill(); ct.stroke();
      // Canon gravé vers la droite
      ct.beginPath();
      ct.moveTo(1.8, -3.2); ct.lineTo(8.5, -4.4); ct.lineTo(8.5, 2.4); ct.lineTo(1.8, 1.2);
      ct.closePath(); ct.fill(); ct.stroke();
      // Petite feuille arrière + oeil
      ct.beginPath(); ct.moveTo(-7, -3); ct.lineTo(-10.5, -5.5); ct.lineTo(-8.5, -0.5); ct.closePath(); ct.fill();
      ct.fillStyle = '#14380c'; ct.beginPath(); ct.arc(-1.2, -2, 1.3, 0, Math.PI * 2); ct.fill();
      ct.restore();
    }
    ct.restore();
  },

  sunOrb: function(ct, x, y, r) {
    r = r || 16;
    ct.save(); ct.translate(x, y);
    ct.fillStyle = 'rgba(255, 215, 50, 0.24)';
    ct.beginPath(); ct.arc(0, 0, r * 1.48, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#ffbf18'; ct.strokeStyle = '#a85200'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.arc(0, 0, r, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#fff8b8';
    ct.beginPath(); ct.arc(-r * 0.28, -r * 0.28, r * 0.42, 0, Math.PI * 2); ct.fill();
    ct.restore();
  },

  shovel: function(cv, active) {
    if (!cv) return;
    var ct = cv.getContext('2d'), w = cv.width, h = cv.height;
    ct.clearRect(0, 0, w, h);
    ct.save(); ct.translate(w / 2, h / 2); ct.rotate(-0.62);
    ct.strokeStyle = this.INK; ct.lineWidth = 1.8; ct.lineJoin = 'round';

    // Poignée en D en haut du manche
    ct.strokeStyle = '#8b4e1e'; ct.lineWidth = 3.2;
    ct.beginPath();
    ct.moveTo(-5.5, -18); ct.lineTo(5.5, -18);
    ct.arc(0, -18, 5.5, 0, Math.PI, false);
    ct.closePath(); ct.stroke();
    ct.strokeStyle = '#d48d44'; ct.lineWidth = 1.4;
    ct.beginPath(); ct.moveTo(-4.5, -18); ct.lineTo(4.5, -18); ct.stroke();

    // Manche en bois
    var wg = ct.createLinearGradient(-2.8, 0, 2.8, 0);
    wg.addColorStop(0, '#965620'); wg.addColorStop(0.5, '#d69044'); wg.addColorStop(1, '#7a4214');
    ct.fillStyle = wg; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.fillRect(-2.6, -12.5, 5.2, 16); ct.strokeRect(-2.6, -12.5, 5.2, 16);

    // Douille métallique (jonction manche/lame)
    ct.fillStyle = '#8b9aa8';
    ct.fillRect(-3.6, 2.5, 7.2, 4.5); ct.strokeRect(-3.6, 2.5, 7.2, 4.5);

    // Vraie lame de bêche/pelle arrondie en acier (fini le triangle !)
    var bg = ct.createLinearGradient(-9, 6, 9, 19);
    bg.addColorStop(0, '#eaf2fa'); bg.addColorStop(0.45, '#b4c4d4'); bg.addColorStop(1, '#5d6c7a');
    ct.fillStyle = bg; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath();
    ct.moveTo(-8.5, 6.5);
    ct.lineTo(8.5, 6.5);
    ct.lineTo(8.0, 12.5);
    ct.quadraticCurveTo(7.5, 18.5, 0, 20.5);
    ct.quadraticCurveTo(-7.5, 18.5, -8.0, 12.5);
    ct.closePath();
    ct.fill(); ct.stroke();

    // Rebord supérieur de repose-pied + reflet métallique
    ct.strokeStyle = '#ffffff'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.moveTo(-5.5, 9.5); ct.quadraticCurveTo(-5, 15, -1.5, 17); ct.stroke();

    if (active) {
      ct.strokeStyle = '#ffd449'; ct.lineWidth = 2.6;
      ct.beginPath(); ct.arc(0, 0, 20, 0, Math.PI * 2); ct.stroke();
    }
    ct.restore();
  }
};

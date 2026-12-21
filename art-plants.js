export const PlantArt = {
  INK: '#141912',

  draw: function(ct, id, cx, cy, sc, frame, fx) {
    fx = fx || {};
    var recoil = fx.recoil || 0;
    var pop = fx.pop || 0;
    var popScale = pop > 0 ? (1 + Math.sin(pop * Math.PI) * 0.28) : 1;
    var sx = sc * popScale * (1 - recoil * 0.14);
    var sy = sc * popScale * (1 + recoil * 0.12);

    ct.save();
    ct.translate(cx, cy);
    // Ombre ancrée au sol
    ct.fillStyle = 'rgba(8, 22, 10, 0.30)';
    ct.beginPath();
    ct.ellipse(0, sc * 6, sc * 22, sc * 6.5, 0, 0, Math.PI * 2);
    ct.fill();

    if ((fx.healFlash || 0) > 0) {
      var hg = ct.createRadialGradient(0, -sc * 26, 2, 0, -sc * 26, sc * 34);
      hg.addColorStop(0, 'rgba(80, 255, 130, ' + (fx.healFlash * 0.65).toFixed(2) + ')');
      hg.addColorStop(1, 'rgba(40, 220, 90, 0)');
      ct.fillStyle = hg;
      ct.beginPath(); ct.arc(0, -sc * 26, sc * 34, 0, Math.PI * 2); ct.fill();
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
      default:                  this._pea(ct, frame, '#92f440', '#40ac18', '#1d620a'); break;
    }
    ct.restore();
  },

  drawPreview: function(ct, id, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var sc = Math.min(w / 70, h / 86);
    if (id === 'chomper' || id === 'iron_chomper' || id === 'carnivore_shooter') sc *= 0.78;
    else if (id === 'sun_shooter' || id === 'double_sunflower') sc *= 0.82;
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

    var g = ct.createRadialGradient(x - r * 0.35, y - r * 0.35, 2, x, y, r * 1.15);
    g.addColorStop(0, c1); g.addColorStop(0.55, c2); g.addColorStop(1, c3);
    ct.fillStyle = g;
    ct.beginPath(); ct.arc(x, y, r, 0, Math.PI * 2); ct.fill(); ct.stroke();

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

  _grenadeShooter: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.11) * 2.4;
    var spark = Math.sin((f || 0) * 0.45) * 1.8;
    this._baseLeaves(ct, '#468a28', '#1f4412');
    this._stem(ct, 0, -32 + bob, '#346620');
    // Tête hybride Fraise-Grenade (olive-écarlate + motif quadrillé tactique)
    this._shooterHead(ct, 0, -44 + bob, 17, '#ff7866', '#b82434', '#4d0a18', ((f || 0) % 210) < 6);
    // Bande tactique verte sur la tête + graines dorées
    ct.strokeStyle = '#2d4e20'; ct.lineWidth = 2.6;
    ct.beginPath(); ct.arc(0, -44 + bob, 15.5, Math.PI * 0.75, Math.PI * 1.55); ct.stroke();
    ct.fillStyle = '#ffe878';
    [[-6, -48], [-1, -51], [-8, -38], [1, -36]].forEach(function(p) {
      ct.beginPath(); ct.arc(p[0], p[1] + bob, 1.5, 0, Math.PI * 2); ct.fill();
    });
    // Goupille métallique & anneau de grenade au sommet
    ct.fillStyle = '#7e8c98'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.fillRect(-5, -66 + bob, 10, 6); ct.strokeRect(-5, -66 + bob, 10, 6);
    ct.strokeStyle = '#ffd449'; ct.lineWidth = 2.2;
    ct.beginPath(); ct.arc(-10, -64 + bob, 5, 0, Math.PI * 2); ct.stroke();
    // Étincelle de mèche au bout du canon
    ct.fillStyle = '#ffcc22'; ct.beginPath(); ct.arc(28, -51 + bob + spark * 0.4, 3.6, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#ff3814'; ct.beginPath(); ct.arc(28, -51 + bob + spark * 0.4, 1.8, 0, Math.PI * 2); ct.fill();
  },

  _healerShooter: function(ct, f) {
    var bob = Math.sin((f || 0) * 0.10) * 2.3;
    // Halo curatif doux
    var halo = ct.createRadialGradient(0, -45 + bob, 6, 0, -45 + bob, 32);
    halo.addColorStop(0, 'rgba(70, 255, 155, 0.36)');
    halo.addColorStop(1, 'rgba(70, 255, 155, 0)');
    ct.fillStyle = halo; ct.beginPath(); ct.arc(0, -45 + bob, 32, 0, Math.PI * 2); ct.fill();

    this._baseLeaves(ct, '#44e07a', '#197c3a');
    this._stem(ct, 0, -33 + bob, '#34a852');
    // Tête Aubergine-Peashooter violet-émeraude
    this._shooterHead(ct, 0, -45 + bob, 17, '#e29eff', '#8834d2', '#3a0c6a', ((f || 0) % 230) < 6);
    // Calice vert d'aubergine + croix curative lumineuse
    ct.fillStyle = '#38c848'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath(); ct.ellipse(-2, -61 + bob, 12, 4.5, -0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = '#7affb2'; ct.lineWidth = 2.8; ct.lineCap = 'round';
    ct.beginPath();
    ct.moveTo(-4, -52 + bob); ct.lineTo(-4, -44 + bob);
    ct.moveTo(-8, -48 + bob); ct.lineTo(0, -48 + bob);
    ct.stroke();
    // Orbe vert lumineux prêt dans le canon
    ct.fillStyle = 'rgba(110, 255, 170, 0.85)';
    ct.beginPath(); ct.arc(27, -45 + bob, 4.2, 0, Math.PI * 2); ct.fill();
  },

  _carnivoreShooter: function(ct, f, digesting, biteAnim, swallowAnim, digestRatio) {
    // Hybride Chomper + Fragment de Pois : corps & mâchoire de Chomper + canon Peashooter vert intégré sur le côté !
    var bob = Math.sin((f || 0) * 0.1) * 2.5;
    this._chomper(ct, f, digesting, biteAnim, swallowAnim, digestRatio);
    // Petite tourelle Peashooter verte fusionnée sur la tige (tire des pois normaux quand il ne digère pas)
    ct.save();
    var scP = digesting ? 0.82 : 1.0;
    ct.translate(18, -28 + bob);
    ct.scale(scP, scP);
    this._shooterHead(ct, 0, 0, 10.5, '#9eff4e', '#44b81a', '#1b640a', ((f || 0) % 240) < 7);
    ct.restore();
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
      ct.shadowColor = '#66ff44'; ct.shadowBlur = 5;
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
    var halo = ct.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    halo.addColorStop(0, 'rgba(255,220,60,0.68)'); halo.addColorStop(1, 'rgba(255,160,0,0)');
    ct.fillStyle = halo; ct.beginPath(); ct.arc(0, 0, r * 1.65, 0, Math.PI * 2); ct.fill();
    var core = ct.createRadialGradient(-r * 0.25, -r * 0.25, 1, 0, 0, r);
    core.addColorStop(0, '#ffffc4'); core.addColorStop(0.55, '#ffd026'); core.addColorStop(1, '#f08200');
    ct.fillStyle = core; ct.strokeStyle = '#a85200'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.arc(0, 0, r, 0, Math.PI * 2); ct.fill(); ct.stroke();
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

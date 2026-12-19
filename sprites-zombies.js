'use strict';
window.PVZ = window.PVZ || {};

PVZ.ZombieSprites = {
  skin: function(t) {
    var r = Math.round(138 - t * 60), g = Math.round(168 - t * 60), b = Math.round(110 - t * 40);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  },

  draw: function(ct, type, frame, bodyRatio, zObj) {
    var def = PVZ.Zombies.DATA[type] || PVZ.Zombies.DATA.basic;
    var z = zObj || {
      frame: frame || 0, coneHp: def.isCone ? 300 : 0, coneMaxHp: 300,
      bucketHp: def.isBucket ? 700 : 0, bucketMaxHp: 700,
      helmetHp: def.isRugby ? 1000 : 0, helmetMaxHp: 1000,
      journalHp: def.isVieux ? 300 : 0, journalMaxHp: 300,
      enraged: false, sonnambulAwake: false, gargPhase: 1, gargSmashing: 0
    };
    if (def.isGargantuar) {
      this.gargantuar(ct, frame, bodyRatio, z);
      return;
    }
    if (def.isFat) {
      this.fatBody(ct, def, frame, bodyRatio);
      return;
    }
    if (def.isRugby) {
      this.rugbyBody(ct, def, frame, bodyRatio);
      if ((z.helmetHp || 0) > 0) this.rugbyHelmet(ct, frame);
      return;
    }
    if (def.isVieux) {
      this.vieuxBody(ct, def, frame, bodyRatio, z);
      return;
    }
    if (def.isSonnambul) {
      this.standardBody(ct, def, frame, bodyRatio, true);
      this.sonnambulEyes(ct, frame, !!z.sonnambulAwake);
      return;
    }
    this.standardBody(ct, def, frame, bodyRatio, false);
    if (def.isCone && (z.coneHp || 0) > 0) this.cone(ct, frame, z.coneHp / (z.coneMaxHp || 300));
    if (def.isBucket && (z.bucketHp || 0) > 0) this.bucket(ct, frame, z.bucketHp / (z.bucketMaxHp || 700));
    if (def.isSorcier) this.sorcierHat(ct, frame);
    if (def.isHealer) this.healerHat(ct, frame);
  },

  drawPreview: function(ct, type, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var def = PVZ.Zombies.DATA[type] || PVZ.Zombies.DATA.basic;
    ct.save();
    if (def.isGargantuar) {
      var sg = Math.min(h / 180, w / 120);
      ct.translate(w / 2, h * 0.92); ct.scale(sg, sg);
    } else if (def.isFat) {
      var sf = Math.min(h / 105, w / 80);
      ct.translate(w / 2, h * 0.88); ct.scale(sf, sf);
    } else {
      var sz = Math.min(h / 92, w / 68);
      ct.translate(w / 2, h * 0.84); ct.scale(sz, sz);
    }
    this.draw(ct, type, frame || 0, 1, null);
    ct.restore();
  },

  _head: function(ct, hairColor, bob, skipEyes, angryRed) {
    var SK = this.skin(0.5), SKL = this.skin(0.2), SKD = this.skin(0.85);
    ct.fillStyle = SK; ct.strokeStyle = 'rgba(10,20,5,0.6)'; ct.lineWidth = 1.4;
    ct.fillRect(-5, -31 + bob, 10, 10); ct.strokeRect(-5, -31 + bob, 10, 10);
    var hG = ct.createRadialGradient(-4, -44 + bob, 4, 2, -41 + bob, 18);
    hG.addColorStop(0, SKL); hG.addColorStop(0.5, SK); hG.addColorStop(1, SKD);
    ct.fillStyle = hG; ct.strokeStyle = 'rgba(10,20,5,0.8)'; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(0, -43 + bob, 14.5, 14.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Cheveux
    ct.fillStyle = hairColor || '#1a1408';
    ct.beginPath();
    ct.moveTo(-8, -56 + bob); ct.lineTo(-10, -63 + bob); ct.lineTo(-3, -57 + bob);
    ct.lineTo(2, -64 + bob); ct.lineTo(6, -57 + bob); ct.lineTo(11, -61 + bob); ct.lineTo(9, -55 + bob);
    ct.closePath(); ct.fill();
    if (!skipEyes) {
      [[-6.5, -41 + bob, 5.5, 6.8], [5, -41 + bob, 6.2, 7.6]].forEach(function(e) {
        ct.fillStyle = angryRed ? '#ff4444' : '#f5f2e8';
        ct.strokeStyle = 'rgba(10,25,5,0.7)'; ct.lineWidth = 1.5;
        ct.beginPath(); ct.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
        ct.fillStyle = angryRed ? '#440000' : '#183888';
        ct.beginPath(); ct.arc(e[0] - 0.5, e[1], 2.4, 0, Math.PI * 2); ct.fill();
        ct.fillStyle = '#080a14';
        ct.beginPath(); ct.arc(e[0] - 0.5, e[1], 1.4, 0, Math.PI * 2); ct.fill();
      });
    }
    // Bouche
    ct.fillStyle = '#2a0408';
    ct.beginPath(); ct.ellipse(0, -29 + bob, 8.5, 3.8, 0, 0, Math.PI); ct.fill();
    ct.fillStyle = '#ece8d8';
    ct.fillRect(-6, -29 + bob, 3.5, 4); ct.fillRect(2, -29 + bob, 3.5, 4);
  },

  standardBody: function(ct, def, frame, bodyRatio, skipEyes) {
    var t = frame || 0, wL = Math.sin(t * 0.85) * 12, wA = Math.sin(t * 0.85 + Math.PI) * 9;
    var bob = -Math.abs(Math.sin(t * 0.85)) * 2.5, SK = this.skin(0.25);
    ct.save(); ct.scale(bodyRatio || 1, 1);
    ct.fillStyle = 'rgba(0,0,0,0.22)'; ct.beginPath(); ct.ellipse(0, 9, 15, 3.5, 0, 0, Math.PI * 2); ct.fill();
    // Jambes & chaussures
    ct.fillStyle = '#424838'; ct.strokeStyle = '#1e2218'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.moveTo(-2, -2 + bob); ct.lineTo(-10 + wL, 8); ct.lineTo(-4 + wL, 8); ct.lineTo(1, -2 + bob); ct.fill(); ct.stroke();
    ct.beginPath(); ct.moveTo(2, -2 + bob); ct.lineTo(10 - wL, 8); ct.lineTo(4 - wL, 8); ct.lineTo(-1, -2 + bob); ct.fill(); ct.stroke();
    ct.fillStyle = '#2e1a08';
    ct.beginPath(); ct.ellipse(-7 + wL * 0.6, 8, 9, 4, 0, 0, Math.PI * 2); ct.fill();
    ct.beginPath(); ct.ellipse(7 - wL * 0.6, 8, 9, 4, 0, 0, Math.PI * 2); ct.fill();
    // Torse
    var shirt = def.isHealer ? '#1e6e2e' : def.isSorcier ? '#4a1a6a' : '#3a4c62';
    ct.fillStyle = shirt; ct.strokeStyle = '#141c26'; ct.lineWidth = 1.8;
    ct.fillRect(-11, -24 + bob, 22, 22); ct.strokeRect(-11, -24 + bob, 22, 22);
    // Bras
    ct.strokeStyle = SK; ct.lineWidth = 5.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-5, -18 + bob); ct.lineTo(-20 + wA, -4 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(5, -16 + bob); ct.lineTo(22 + wA, -2 + bob); ct.stroke();
    // Tête
    this._head(ct, def.hairColor, bob, skipEyes, false);
    // Drapeau Zombie Vague
    if (def.flagColor) {
      var fX = 22 + wA, fw = Math.sin(t * 0.14) * 5;
      ct.strokeStyle = '#6a4010'; ct.lineWidth = 2.2;
      ct.beginPath(); ct.moveTo(fX, -2 + bob); ct.lineTo(fX, -38 + bob); ct.stroke();
      ct.fillStyle = def.flagColor;
      ct.beginPath(); ct.moveTo(fX, -38 + bob); ct.lineTo(fX - 20, -32 + fw + bob); ct.lineTo(fX, -26 + bob); ct.closePath(); ct.fill();
    }
    ct.restore();
  },

  fatBody: function(ct, def, frame, bodyRatio) {
    var t = frame || 0, lL = Math.sin(t * 0.45) * 9, bob = -Math.abs(Math.sin(t * 0.45)) * 3;
    var SK = this.skin(0.45);
    ct.save(); ct.scale(bodyRatio || 1, bodyRatio || 1);
    ct.fillStyle = 'rgba(0,0,0,0.25)'; ct.beginPath(); ct.ellipse(0, 10, 20, 5, 0, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#384030'; ct.strokeStyle = '#181e14'; ct.lineWidth = 2;
    ct.fillRect(-12 + lL * 0.3, -6, 10, 15); ct.fillRect(2 - lL * 0.3, -6, 10, 15);
    ct.fillStyle = '#485440'; ct.strokeStyle = '#1a2018'; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(0, -15 + bob, 16, 18, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = SK; ct.lineWidth = 10; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-15, -20 + bob); ct.lineTo(-28, -4 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(15, -20 + bob); ct.lineTo(29, -2 + bob); ct.stroke();
    this._head(ct, def.hairColor, bob - 4, false, false);
    ct.restore();
  },

  rugbyBody: function(ct, def, frame, bodyRatio) {
    var t = frame || 0, wL = Math.sin(t * 0.9) * 14, wA = Math.sin(t * 0.9 + Math.PI) * 10;
    var bob = -Math.abs(Math.sin(t * 0.9)) * 3, SK = this.skin(0.25);
    ct.save(); ct.scale(bodyRatio || 1, 1);
    ct.fillStyle = 'rgba(0,0,0,0.24)'; ct.beginPath(); ct.ellipse(0, 9, 17, 4, 0, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#787878'; ct.fillRect(-10 + wL * 0.3, -4, 8, 12); ct.fillRect(2 - wL * 0.3, -4, 8, 12);
    ct.fillStyle = '#cc1818'; ct.strokeStyle = '#550000'; ct.lineWidth = 2;
    ct.fillRect(-14, -26 + bob, 28, 24); ct.strokeRect(-14, -26 + bob, 28, 24);
    // Épaulières
    ct.fillStyle = '#e0e0e0'; ct.strokeStyle = '#888'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.ellipse(-14, -24 + bob, 9, 5.5, -0.3, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(14, -24 + bob, 9, 5.5, 0.3, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = SK; ct.lineWidth = 6; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-6, -18 + bob); ct.lineTo(-20 + wA, -3 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(6, -16 + bob); ct.lineTo(24 + wA, -1 + bob); ct.stroke();
    this._head(ct, def.hairColor, bob, false, false);
    ct.restore();
  },

  vieuxBody: function(ct, def, frame, bodyRatio, z) {
    var t = frame || 0, wL = Math.sin(t * 0.85) * 12, wA = Math.sin(t * 0.85 + Math.PI) * 9;
    var bob = -Math.abs(Math.sin(t * 0.85)) * 2.5, SK = this.skin(0.45);
    var enraged = !!(z && z.enraged);
    ct.save(); ct.scale(bodyRatio || 1, 1);
    ct.fillStyle = '#30303a'; ct.fillRect(-9 + wL * 0.3, -3, 7, 12); ct.fillRect(2 - wL * 0.3, -3, 7, 12);
    ct.fillStyle = enraged ? '#552020' : '#40404c'; ct.strokeStyle = '#121218'; ct.lineWidth = 1.8;
    ct.fillRect(-12, -24 + bob, 24, 22); ct.strokeRect(-12, -24 + bob, 24, 22);
    // Cravate
    ct.fillStyle = enraged ? '#ff2200' : '#881818';
    ct.beginPath(); ct.moveTo(-2, -23 + bob); ct.lineTo(2, -23 + bob); ct.lineTo(0, -12 + bob); ct.closePath(); ct.fill();
    // Bras
    ct.strokeStyle = SK; ct.lineWidth = 5.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-5, -18 + bob); ct.lineTo(-20 + wA, -3 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(5, -16 + bob); ct.lineTo(22 + wA, -2 + bob); ct.stroke();
    // Journal
    if (!enraged && (!z || (z.journalHp || 0) > 0)) {
      var jX = -20 + wA, jY = -20 + bob;
      ct.fillStyle = '#d4ceb8'; ct.strokeStyle = '#888068'; ct.lineWidth = 1.5;
      ct.fillRect(jX - 10, jY - 5, 22, 22); ct.strokeRect(jX - 10, jY - 5, 22, 22);
      ct.fillStyle = '#443820'; ct.font = 'bold 5px sans-serif';
      ct.fillText('NEWS', jX - 7, jY + 2);
    }
    this._head(ct, '#888880', bob, false, enraged);
    // Lunettes
    ct.strokeStyle = '#222'; ct.lineWidth = 1.6;
    ct.strokeRect(-13, -44 + bob, 9, 8); ct.strokeRect(3, -44 + bob, 10, 8);
    ct.beginPath(); ct.moveTo(-4, -40 + bob); ct.lineTo(3, -40 + bob); ct.stroke();
    ct.restore();
  },

  gargantuar: function(ct, frame, bodyRatio, z) {
    var t = frame || 0, wL = Math.sin(t * 0.4) * 12, wA = Math.sin(t * 0.4 + Math.PI) * 8;
    var bob = -Math.abs(Math.sin(t * 0.4)) * 3;
    var isP2 = !!(z && z.gargPhase === 2), smash = !!(z && (z.gargSmashing || 0) > 0);
    var SK = isP2 ? '#b88838' : '#b8a058';
    ct.save(); ct.scale(bodyRatio || 1, bodyRatio || 1);
    ct.fillStyle = 'rgba(0,0,0,0.28)'; ct.beginPath(); ct.ellipse(0, 12, 30, 7, 0, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#424838'; ct.fillRect(-16 + wL * 0.3, -6, 13, 18); ct.fillRect(3 - wL * 0.3, -6, 13, 18);
    ct.fillStyle = '#36485e'; ct.strokeStyle = '#141e28'; ct.lineWidth = 2.2;
    ct.fillRect(-19, -36 + bob, 38, 32); ct.strokeRect(-19, -36 + bob, 38, 32);
    ct.strokeStyle = SK; ct.lineWidth = 10; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-12, -24 + bob); ct.lineTo(-30 + wA, -4 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(12, -22 + bob); ct.lineTo(34 + wA, -2 + bob); ct.stroke();
    // Poteau
    ct.save(); ct.translate(34 + wA, -2 + bob); ct.rotate(smash ? 0.45 : -0.08);
    ct.fillStyle = '#5a3008'; ct.strokeStyle = '#2a1200'; ct.lineWidth = 2;
    ct.fillRect(-4, -10, 9, 76); ct.strokeRect(-4, -10, 9, 76);
    if (smash) {
      ct.fillStyle = 'rgba(255,110,0,0.65)';
      ct.beginPath(); ct.arc(0, 66, 18, 0, Math.PI * 2); ct.fill();
    }
    ct.restore();
    this._head(ct, '#1a1408', bob - 10, false, isP2);
    ct.restore();
  },

  sonnambulEyes: function(ct, frame, awake) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.85)) * 2.5;
    if (!awake) {
      ct.strokeStyle = '#1a0a00'; ct.lineWidth = 2.5; ct.lineCap = 'round';
      ct.beginPath(); ct.moveTo(-11, -41 + bob); ct.lineTo(-4, -41 + bob); ct.stroke();
      ct.beginPath(); ct.moveTo(2, -41 + bob); ct.lineTo(9, -41 + bob); ct.stroke();
      ct.fillStyle = '#99bbff'; ct.font = 'bold 10px sans-serif';
      ct.fillText('zZ', 14, -48 + bob);
    } else {
      [[-6.5, -41 + bob, 5.5, 6.8], [5, -41 + bob, 6.2, 7.6]].forEach(function(e) {
        ct.fillStyle = '#fff'; ct.beginPath(); ct.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); ct.fill();
        ct.fillStyle = '#ffdd00'; ct.beginPath(); ct.arc(e[0], e[1], 3, 0, Math.PI * 2); ct.fill();
        ct.fillStyle = '#000'; ct.beginPath(); ct.arc(e[0], e[1], 1.5, 0, Math.PI * 2); ct.fill();
      });
      ct.strokeStyle = '#1a0a00'; ct.lineWidth = 2.5;
      ct.beginPath(); ct.moveTo(-13, -48 + bob); ct.lineTo(-2, -45 + bob); ct.stroke();
      ct.beginPath(); ct.moveTo(13, -48 + bob); ct.lineTo(2, -45 + bob); ct.stroke();
    }
  },

  cone: function(ct, frame, cr) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.85)) * 2.5;
    var W2 = 16, H2 = 24 * Math.max(0.25, cr) + 6, bY = bob - 48, tY = bY - H2;
    var g = ct.createLinearGradient(-W2, bY, W2, tY);
    g.addColorStop(0, '#bb3d00'); g.addColorStop(0.5, '#ff8800'); g.addColorStop(1, '#ffdd50');
    ct.fillStyle = g; ct.strokeStyle = '#4a1400'; ct.lineWidth = 1.8;
    ct.beginPath(); ct.moveTo(-W2, bY); ct.lineTo(-2, tY); ct.lineTo(2, tY); ct.lineTo(W2, bY); ct.closePath();
    ct.fill(); ct.stroke();
  },

  bucket: function(ct, frame, cr) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.85)) * 2.5;
    PVZ.PlantSprites.bucketIcon(ct, 0, bob - 48, 1.15 * (0.75 + 0.25 * Math.max(0.2, cr)));
  },

  rugbyHelmet: function(ct, frame) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.9)) * 3;
    PVZ.PlantSprites.helmetIcon(ct, 0, bob - 46, 1.25);
  },

  sorcierHat: function(ct, frame) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.85)) * 2.5, y = bob - 54;
    ct.fillStyle = '#3a0070'; ct.strokeStyle = '#180030'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.ellipse(0, y, 16, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.moveTo(-12, y); ct.lineTo(0, y - 24); ct.lineTo(12, y); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#ffdd44'; ct.beginPath(); ct.arc(2, y - 10, 2.2, 0, Math.PI * 2); ct.fill();
  },

  healerHat: function(ct, frame) {
    var bob = -Math.abs(Math.sin((frame || 0) * 0.85)) * 2.5, y = bob - 54;
    ct.fillStyle = '#f2f2f2'; ct.strokeStyle = '#a0a0a0'; ct.lineWidth = 1.5;
    ct.beginPath(); ct.ellipse(0, y, 15, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.moveTo(-10, y); ct.lineTo(-8, y - 20); ct.lineTo(8, y - 20); ct.lineTo(10, y); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#22bb44';
    ct.fillRect(-2.5, y - 17, 5, 13); ct.fillRect(-6.5, y - 13, 13, 5);
  }
};

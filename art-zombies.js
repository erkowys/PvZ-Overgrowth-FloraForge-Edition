'use strict';
window.OG = window.OG || {};

OG.ZombieArt = {
  INK: '#141812',

  draw: function(ct, type, frame, ratio, z) {
    var def = OG.Zombies.DATA[type] || OG.Zombies.DATA.basic;
    z = z || {
      coneHp: def.hptType === 'cone' ? 300 : 0, coneMaxHp: 300,
      bucketHp: def.hptType === 'bucket' ? 700 : 0, bucketMaxHp: 700,
      helmetHp: def.hptType === 'helmet' ? 1000 : 0, helmetMaxHp: 1000,
      journalHp: def.hptType === 'journal' ? 300 : 0, journalMaxHp: 300,
      enraged: false, sonnambulAwake: false, gargPhase: 1, gargSmashing: 0, hitFlash: 0, eating: false
    };
    var t = frame || 0;
    var eating = !!z.eating;
    var bob = eating ? Math.sin(t * 1.8) * 2.5 : -Math.abs(Math.sin(t * 0.75)) * 3;
    var walk = eating ? 0 : Math.sin(t * 0.75) * 9;
    var tilt = eating ? (-0.16 + Math.sin(t * 1.8) * 0.1) : (Math.sin(t * 0.75) * 0.05);
    var scaleW = def.isGargantuar ? 1.48 : def.isFat ? 1.24 : 1.0;
    var scaleH = def.isGargantuar ? 1.48 : 1.0;
    var flash = (z.hitFlash || 0) > 0;

    ct.save();
    ct.scale((ratio || 1) * scaleW, (ratio || 1) * scaleH);

    // Ombre ancrée à y=0 (sol)
    ct.fillStyle = 'rgba(0,0,0,0.30)';
    ct.beginPath(); ct.ellipse(0, 1, 17, 4.8, 0, 0, Math.PI * 2); ct.fill();

    // Jambes articulées posées au sol (pieds à y=0)
    ct.fillStyle = flash ? '#ffffff' : '#333b32'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.save(); ct.translate(-6, -15); ct.rotate(walk * 0.035);
    ct.fillRect(-3.5, 0, 7, 15); ct.strokeRect(-3.5, 0, 7, 15);
    ct.restore();
    ct.save(); ct.translate(6, -15); ct.rotate(-walk * 0.035);
    ct.fillRect(-3.5, 0, 7, 15); ct.strokeRect(-3.5, 0, 7, 15);
    ct.restore();

    // Buste + tête inclinés autour des hanches (y=-14)
    ct.save();
    ct.translate(0, -14 + bob);
    ct.rotate(tilt);

    // Torse
    ct.fillStyle = flash ? '#ffffff' : (z.enraged ? '#7a1c1c' : def.shirt);
    ct.fillRect(-12, -24, 24, 24); ct.strokeRect(-12, -24, 24, 24);
    if (def.isRugby) {
      ct.fillStyle = flash ? '#ffffff' : '#eef2f6';
      ct.beginPath(); ct.ellipse(-13, -22, 7, 4.5, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.ellipse(13, -22, 7, 4.5, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    }

    // Bras
    var skin = flash ? '#ffffff' : ((def.isGargantuar && z.gargPhase === 2) ? '#b8823c' : '#8cb070');
    var armSwing = eating ? Math.sin(t * 2.2) * 5 : walk * 0.4;
    ct.strokeStyle = this.INK; ct.lineWidth = 9; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-7, -17); ct.lineTo(-22 - armSwing, -8); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -16); ct.lineTo(20 + armSwing, -7); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(-7, -17); ct.lineTo(-22 - armSwing, -8); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -16); ct.lineTo(20 + armSwing, -7); ct.stroke();

    // Accessoires main
    if (def.hasFlag) {
      var fx = 20 + armSwing;
      ct.strokeStyle = '#6a3c12'; ct.lineWidth = 2.6;
      ct.beginPath(); ct.moveTo(fx, -7); ct.lineTo(fx, -44); ct.stroke();
      ct.fillStyle = '#e82424'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.moveTo(fx, -44); ct.lineTo(fx - 21, -37 + Math.sin(t * 0.2) * 3); ct.lineTo(fx, -29); ct.closePath();
      ct.fill(); ct.stroke();
    }
    if (def.isVieux && !z.enraged && (z.journalHp || 0) > 0) {
      ct.fillStyle = '#e4ddc8'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-30, -23, 20, 21); ct.strokeRect(-30, -23, 20, 21);
      ct.fillStyle = '#4a3c28'; ct.font = 'bold 5.5px sans-serif'; ct.fillText('NEWS', -28, -14);
    }
    if (def.isGargantuar) {
      ct.save(); ct.translate(20 + armSwing, -7); ct.rotate((z.gargSmashing || 0) > 0 ? 0.65 : -0.15);
      ct.fillStyle = '#5a3210'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.fillRect(-4, -14, 8, 52); ct.strokeRect(-4, -14, 8, 52);
      ct.restore();
    }

    // Tête
    if (flash) {
      ct.fillStyle = '#ffffff';
    } else {
      var hg = ct.createRadialGradient(-4, -41, 3, 0, -37, 15);
      hg.addColorStop(0, '#aad088'); hg.addColorStop(1, '#587842');
      ct.fillStyle = hg;
    }
    ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(0, -38, 14, 14, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Yeux
    if (def.isSonnambul && !z.sonnambulAwake) {
      ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
      ct.beginPath(); ct.moveTo(-10, -38); ct.lineTo(-3, -38); ct.moveTo(3, -38); ct.lineTo(10, -38); ct.stroke();
      ct.fillStyle = '#a0c8ff'; ct.font = 'bold 10px sans-serif'; ct.fillText('zZ', 13, -46);
    } else {
      var eyeFill = (z.enraged || (def.isGargantuar && z.gargPhase === 2)) ? '#ff4444' : (def.isSonnambul ? '#ffe030' : '#f8f6ee');
      [[-5.5, -38, 5], [5.5, -38, 5.4]].forEach(function(e) {
        ct.fillStyle = eyeFill; ct.strokeStyle = OG.ZombieArt.INK; ct.lineWidth = 1.6;
        ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
        ct.fillStyle = '#121518'; ct.beginPath(); ct.arc(e[0] - 0.8, e[1], 2.1, 0, Math.PI * 2); ct.fill();
      });
    }
    // Bouche (s'ouvre quand il mange)
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(0, -28, 7.5, eating ? (3.5 + Math.abs(Math.sin(t * 2)) * 3.5) : 3, 0, 0, Math.PI); ct.fill();

    // Couvre-chefs / HPT
    if (def.hptType === 'cone' && (z.coneHp || 0) > 0) {
      var cr = Math.max(0.3, z.coneHp / (z.coneMaxHp || 300));
      ct.fillStyle = '#ff7e14'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-13, -47); ct.lineTo(0, -47 - 24 * cr); ct.lineTo(13, -47); ct.closePath();
      ct.fill(); ct.stroke();
    } else if (def.hptType === 'bucket' && (z.bucketHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'bucket', 0, -48, 1.15);
    } else if (def.hptType === 'helmet' && (z.helmetHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'helmet', 0, -46, 1.25);
    } else if (def.isSorcier) {
      ct.fillStyle = '#4c1496'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.ellipse(0, -51, 15, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.moveTo(-10, -51); ct.lineTo(0, -74); ct.lineTo(10, -51); ct.closePath(); ct.fill(); ct.stroke();
    } else if (def.isHealer) {
      ct.fillStyle = '#f2f6f2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-10, -67, 20, 16); ct.strokeRect(-10, -67, 20, 16);
      ct.fillStyle = '#22bb44'; ct.fillRect(-2.5, -64, 5, 10); ct.fillRect(-6, -61, 12, 4);
    }

    ct.restore();
    ct.restore();
  },

  drawPreview: function(ct, type, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var def = OG.Zombies.DATA[type] || OG.Zombies.DATA.basic;
    ct.save();
    var sc = def.isGargantuar ? Math.min(w / 120, h / 145) : Math.min(w / 72, h / 96);
    ct.translate(w / 2, h * 0.90);
    ct.scale(sc, sc);
    this.draw(ct, type, frame || 0, 1, null);
    ct.restore();
  }
};

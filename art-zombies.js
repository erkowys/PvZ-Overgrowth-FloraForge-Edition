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
      enraged: false, sonnambulAwake: false, gargPhase: 1, gargSmashing: 0, hitFlash: 0
    };
    var t = frame || 0;
    var bob = -Math.abs(Math.sin(t * 0.8)) * 3;
    var walk = Math.sin(t * 0.8) * 10;
    var scaleW = def.isGargantuar ? 1.6 : def.isFat ? 1.3 : 1.05;
    var scaleH = def.isGargantuar ? 1.6 : 1.05;
    var flash = (z.hitFlash || 0) > 0;

    ct.save();
    ct.scale((ratio || 1) * scaleW, (ratio || 1) * scaleH);

    // Ombre au sol
    ct.fillStyle = 'rgba(0,0,0,0.30)';
    ct.beginPath(); ct.ellipse(0, 10, 17, 4.8, 0, 0, Math.PI * 2); ct.fill();

    // Jambes
    ct.fillStyle = flash ? '#ffffff' : '#333b32'; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.rect(-9 + walk * 0.35, -3, 7.5, 13); ct.fill(); ct.stroke();
    ct.beginPath(); ct.rect(2 - walk * 0.35, -3, 7.5, 13); ct.fill(); ct.stroke();

    // Torse
    ct.fillStyle = flash ? '#ffffff' : (z.enraged ? '#7a1c1c' : def.shirt);
    ct.beginPath(); ct.rect(-12.5, -26 + bob, 25, 24); ct.fill(); ct.stroke();
    if (def.isRugby) {
      ct.fillStyle = flash ? '#ffffff' : '#eef2f6';
      ct.beginPath(); ct.ellipse(-13.5, -24 + bob, 7.5, 4.8, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.ellipse(13.5, -24 + bob, 7.5, 4.8, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    }

    // Bras
    var skin = flash ? '#ffffff' : ((def.isGargantuar && z.gargPhase === 2) ? '#b8823c' : '#8cb070');
    ct.strokeStyle = this.INK; ct.lineWidth = 9.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-7, -18 + bob); ct.lineTo(-22 - walk * 0.4, -7 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -17 + bob); ct.lineTo(22 + walk * 0.4, -6 + bob); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 5.5;
    ct.beginPath(); ct.moveTo(-7, -18 + bob); ct.lineTo(-22 - walk * 0.4, -7 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -17 + bob); ct.lineTo(22 + walk * 0.4, -6 + bob); ct.stroke();

    // Accessoires main
    if (def.hasFlag) {
      var fx = 22 + walk * 0.4;
      ct.strokeStyle = '#6a3c12'; ct.lineWidth = 2.8;
      ct.beginPath(); ct.moveTo(fx, -6 + bob); ct.lineTo(fx, -44 + bob); ct.stroke();
      ct.fillStyle = '#e82424'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.moveTo(fx, -44 + bob); ct.lineTo(fx - 22, -37 + Math.sin(t * 0.2) * 3 + bob); ct.lineTo(fx, -29 + bob); ct.closePath();
      ct.fill(); ct.stroke();
    }
    if (def.isVieux && !z.enraged && (z.journalHp || 0) > 0) {
      ct.fillStyle = '#e4ddc8'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-30, -24 + bob, 20, 22); ct.strokeRect(-30, -24 + bob, 20, 22);
      ct.fillStyle = '#4a3c28'; ct.font = 'bold 5.5px sans-serif'; ct.fillText('NEWS', -28, -15 + bob);
    }
    if (def.isGargantuar) {
      ct.save(); ct.translate(22 + walk * 0.4, -6 + bob); ct.rotate((z.gargSmashing || 0) > 0 ? 0.65 : -0.15);
      ct.fillStyle = '#5a3210'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.fillRect(-4, -14, 8, 56); ct.strokeRect(-4, -14, 8, 56);
      ct.restore();
    }

    // Tête
    if (flash) {
      ct.fillStyle = '#ffffff';
    } else {
      var hg = ct.createRadialGradient(-4, -44 + bob, 3, 0, -40 + bob, 16);
      hg.addColorStop(0, '#aad088'); hg.addColorStop(1, '#587842');
      ct.fillStyle = hg;
    }
    ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(0, -41 + bob, 14.5, 14.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Yeux
    if (def.isSonnambul && !z.sonnambulAwake) {
      ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
      ct.beginPath(); ct.moveTo(-10, -41 + bob); ct.lineTo(-3, -41 + bob); ct.moveTo(3, -41 + bob); ct.lineTo(10, -41 + bob); ct.stroke();
      ct.fillStyle = '#a0c8ff'; ct.font = 'bold 10px sans-serif'; ct.fillText('zZ', 13, -48 + bob);
    } else {
      var eyeFill = (z.enraged || (def.isGargantuar && z.gargPhase === 2)) ? '#ff4444' : (def.isSonnambul ? '#ffe030' : '#f8f6ee');
      [[-5.5, -41 + bob, 5.2], [5.5, -41 + bob, 5.7]].forEach(function(e) {
        ct.fillStyle = eyeFill; ct.strokeStyle = OG.ZombieArt.INK; ct.lineWidth = 1.6;
        ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
        ct.fillStyle = '#121518'; ct.beginPath(); ct.arc(e[0] - 0.8, e[1], 2.2, 0, Math.PI * 2); ct.fill();
      });
    }
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(0, -30 + bob, 7.5, 3.2, 0, 0, Math.PI); ct.fill();

    // Couvre-chefs / HPT
    if (def.hptType === 'cone' && (z.coneHp || 0) > 0) {
      var cr = Math.max(0.3, z.coneHp / (z.coneMaxHp || 300));
      ct.fillStyle = '#ff7e14'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-14, -50 + bob); ct.lineTo(0, -50 - 25 * cr + bob); ct.lineTo(14, -50 + bob); ct.closePath();
      ct.fill(); ct.stroke();
    } else if (def.hptType === 'bucket' && (z.bucketHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'bucket', 0, -51 + bob, 1.2);
    } else if (def.hptType === 'helmet' && (z.helmetHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'helmet', 0, -49 + bob, 1.3);
    } else if (def.isSorcier) {
      ct.fillStyle = '#4c1496'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.ellipse(0, -54 + bob, 16, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.moveTo(-11, -54 + bob); ct.lineTo(0, -78 + bob); ct.lineTo(11, -54 + bob); ct.closePath(); ct.fill(); ct.stroke();
    } else if (def.isHealer) {
      ct.fillStyle = '#f2f6f2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-10, -71 + bob, 20, 17); ct.strokeRect(-10, -71 + bob, 20, 17);
      ct.fillStyle = '#22bb44'; ct.fillRect(-2.5, -68 + bob, 5, 11); ct.fillRect(-6, -64.5 + bob, 12, 4);
    }
    ct.restore();
  },

  drawPreview: function(ct, type, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var def = OG.Zombies.DATA[type] || OG.Zombies.DATA.basic;
    ct.save();
    var sc = def.isGargantuar ? Math.min(w / 115, h / 145) : Math.min(w / 68, h / 86);
    ct.translate(w / 2, h * 0.86);
    ct.scale(sc, sc);
    this.draw(ct, type, frame || 0, 1, null);
    ct.restore();
  }
};

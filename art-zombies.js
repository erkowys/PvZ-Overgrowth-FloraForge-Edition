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
      enraged: false, sonnambulAwake: false, gargPhase: 1, gargSmashing: 0
    };
    var t = frame || 0;
    var bob = -Math.abs(Math.sin(t * 0.8)) * 3;
    var walk = Math.sin(t * 0.8) * 10;
    var scaleW = def.isGargantuar ? 1.55 : def.isFat ? 1.28 : 1.0;

    ct.save();
    ct.scale((ratio || 1) * scaleW, (ratio || 1) * (def.isGargantuar ? 1.55 : 1.0));

    // Ombre au sol
    ct.fillStyle = 'rgba(0,0,0,0.28)';
    ct.beginPath(); ct.ellipse(0, 10, 16, 4.5, 0, 0, Math.PI * 2); ct.fill();

    // Jambes
    ct.fillStyle = '#333b32'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.rect(-9 + walk * 0.35, -3, 7, 13); ct.fill(); ct.stroke();
    ct.beginPath(); ct.rect(2 - walk * 0.35, -3, 7, 13); ct.fill(); ct.stroke();

    // Torse
    ct.fillStyle = z.enraged ? '#7a1c1c' : def.shirt;
    ct.beginPath(); ct.rect(-12, -26 + bob, 24, 24); ct.fill(); ct.stroke();
    if (def.isRugby) {
      ct.fillStyle = '#eef2f6';
      ct.beginPath(); ct.ellipse(-13, -24 + bob, 7, 4.5, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.ellipse(13, -24 + bob, 7, 4.5, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    }

    // Bras
    var skin = (def.isGargantuar && z.gargPhase === 2) ? '#b8823c' : '#8cb070';
    ct.strokeStyle = this.INK; ct.lineWidth = 9; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-7, -18 + bob); ct.lineTo(-22 - walk * 0.4, -7 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -17 + bob); ct.lineTo(22 + walk * 0.4, -6 + bob); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(-7, -18 + bob); ct.lineTo(-22 - walk * 0.4, -7 + bob); ct.stroke();
    ct.beginPath(); ct.moveTo(7, -17 + bob); ct.lineTo(22 + walk * 0.4, -6 + bob); ct.stroke();

    // Accessoires main (Drapeau / Journal / Poteau)
    if (def.hasFlag) {
      var fx = 22 + walk * 0.4;
      ct.strokeStyle = '#6a3c12'; ct.lineWidth = 2.6;
      ct.beginPath(); ct.moveTo(fx, -6 + bob); ct.lineTo(fx, -42 + bob); ct.stroke();
      ct.fillStyle = '#e82424'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.moveTo(fx, -42 + bob); ct.lineTo(fx - 20, -35 + Math.sin(t * 0.2) * 3 + bob); ct.lineTo(fx, -28 + bob); ct.closePath();
      ct.fill(); ct.stroke();
    }
    if (def.isVieux && !z.enraged && (z.journalHp || 0) > 0) {
      ct.fillStyle = '#e4ddc8'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-30, -24 + bob, 20, 22); ct.strokeRect(-30, -24 + bob, 20, 22);
      ct.fillStyle = '#4a3c28'; ct.font = 'bold 5px sans-serif'; ct.fillText('NEWS', -28, -16 + bob);
    }
    if (def.isGargantuar) {
      ct.save(); ct.translate(22 + walk * 0.4, -6 + bob); ct.rotate((z.gargSmashing || 0) > 0 ? 0.55 : -0.15);
      ct.fillStyle = '#5a3210'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.fillRect(-3.5, -14, 7, 54); ct.strokeRect(-3.5, -14, 7, 54);
      ct.restore();
    }

    // Tête
    var hg = ct.createRadialGradient(-4, -44 + bob, 3, 0, -40 + bob, 16);
    hg.addColorStop(0, '#aad088'); hg.addColorStop(1, '#587842');
    ct.fillStyle = hg; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(0, -41 + bob, 14, 14, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Yeux
    if (def.isSonnambul && !z.sonnambulAwake) {
      ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
      ct.beginPath(); ct.moveTo(-10, -41 + bob); ct.lineTo(-3, -41 + bob); ct.moveTo(3, -41 + bob); ct.lineTo(10, -41 + bob); ct.stroke();
      ct.fillStyle = '#a0c8ff'; ct.font = 'bold 9px sans-serif'; ct.fillText('zZ', 13, -47 + bob);
    } else {
      var eyeFill = (z.enraged || (def.isGargantuar && z.gargPhase === 2)) ? '#ff4444' : (def.isSonnambul ? '#ffe030' : '#f8f6ee');
      [[-5.5, -41 + bob, 5], [5.5, -41 + bob, 5.5]].forEach(function(e) {
        ct.fillStyle = eyeFill; ct.strokeStyle = OG.ZombieArt.INK; ct.lineWidth = 1.6;
        ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
        ct.fillStyle = '#121518'; ct.beginPath(); ct.arc(e[0] - 0.8, e[1], 2.1, 0, Math.PI * 2); ct.fill();
      });
    }
    // Bouche
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(0, -30 + bob, 7.5, 3.2, 0, 0, Math.PI); ct.fill();

    // Couvre-chefs / HPT
    if (def.hptType === 'cone' && (z.coneHp || 0) > 0) {
      var cr = Math.max(0.3, z.coneHp / (z.coneMaxHp || 300));
      ct.fillStyle = '#ff7e14'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-14, -50 + bob); ct.lineTo(0, -50 - 24 * cr + bob); ct.lineTo(14, -50 + bob); ct.closePath();
      ct.fill(); ct.stroke();
    } else if (def.hptType === 'bucket' && (z.bucketHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'bucket', 0, -50 + bob, 1.15);
    } else if (def.hptType === 'helmet' && (z.helmetHp || 0) > 0) {
      OG.PlantArt.itemIcon(ct, 'helmet', 0, -48 + bob, 1.25);
    } else if (def.isSorcier) {
      ct.fillStyle = '#4c1496'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.ellipse(0, -53 + bob, 16, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.moveTo(-11, -53 + bob); ct.lineTo(0, -76 + bob); ct.lineTo(11, -53 + bob); ct.closePath(); ct.fill(); ct.stroke();
    } else if (def.isHealer) {
      ct.fillStyle = '#f2f6f2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-10, -70 + bob, 20, 17); ct.strokeRect(-10, -70 + bob, 20, 17);
      ct.fillStyle = '#22bb44'; ct.fillRect(-2.5, -67 + bob, 5, 11); ct.fillRect(-6, -63.5 + bob, 12, 4);
    }

    ct.restore();
  },

  drawPreview: function(ct, type, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var def = OG.Zombies.DATA[type] || OG.Zombies.DATA.basic;
    ct.save();
    var sc = def.isGargantuar ? Math.min(w / 115, h / 145) : Math.min(w / 72, h / 90);
    ct.translate(w / 2, h * 0.86);
    ct.scale(sc, sc);
    this.draw(ct, type, frame || 0, 1, null);
    ct.restore();
  }
};

import { Zombies } from './data-zombies.js';
import { PlantArt } from './art-plants.js';

export const ZombieArt = {
  INK: '#141812',

  draw: function(ct, type, frame, ratio, z) {
    var def = Zombies.DATA[type] || Zombies.DATA.basic;
    z = z || {
      coneHp: def.hptType === 'cone' ? 300 : 0, coneMaxHp: 300,
      bucketHp: def.hptType === 'bucket' ? 700 : 0, bucketMaxHp: 700,
      helmetHp: def.hptType === 'helmet' ? 1000 : 0, helmetMaxHp: 1000,
      journalHp: def.hptType === 'journal' ? 300 : 0, journalMaxHp: 300,
      enraged: false, sonnambulAwake: false, gargPhase: 1, gargSmashAnim: 0, hitFlash: 0, eating: false
    };
    if (def.isGargantuar) { this._drawGargantuar(ct, frame, ratio, z); return; }
    if (def.isGuardian) { this._drawGuardian(ct, frame, ratio, z); return; }
    if (def.isKingpin) { this._drawKingpin(ct, frame, ratio, z); return; }
    if (def.isBrawlerPrisoner) { this._drawBrawlerPrisoner(ct, frame, ratio, z); return; }
    if (def.isRiot) { this._drawRiotZombie(ct, frame, ratio, z); return; }
    if (def.isPrisoner) { this._drawPrisoner(ct, frame, ratio, z); return; }
    if (def.isChained) { this._drawChained(ct, frame, ratio, z); return; }
    if (def.isRunner) { this._drawRunner(ct, frame, ratio, z); return; }
    if (def.isPolice) { this._drawPolice(ct, frame, ratio, z); return; }
    if (def.isSwat) { this._drawSwat(ct, frame, ratio, z); return; }
    if (def.isTaser) { this._drawTaser(ct, frame, ratio, z); return; }
    if (def.isFat) { this._drawFat(ct, def, frame, ratio, z); return; }
    if (def.isPhantom) { this._drawPhantom(ct, frame, ratio, z); return; }
    if (def.isSpore) { this._drawSporeHusk(ct, def, frame, ratio, z); return; }
    this._drawHumanoid(ct, def, frame, ratio, z);
  },

  // ── ZOMBIE HUMANOIDE (Basic, Wave, Cone, Bucket, Rugby, Vieux, Sorcier, Healer, Sonnambul) ──
  // Posture PvZ : tourné vers la GAUCHE, les DEUX bras tendus vers l'avant (gauche)
  _drawHumanoid: function(ct, def, frame, ratio, z) {
    var t = frame || 0;
    var eating = !!z.eating;
    var flash = (z.hitFlash || 0) > 0;
    var walk = eating ? 0 : Math.sin(t * 0.72);
    var bob = eating ? Math.sin(t * 1.9) * 2.5 : -Math.abs(walk) * 2.5;
    var tilt = eating ? (-0.18 + Math.sin(t * 1.9) * 0.08) : (-0.06 + walk * 0.04);
    var skin = flash ? '#ffffff' : '#8eb372';
    var skinDark = flash ? '#ffffff' : '#6c8e54';

    ct.save();
    ct.scale(ratio || 1, ratio || 1);

    // Ombre au sol (y = 0)
    ct.fillStyle = 'rgba(0,0,0,0.30)';
    ct.beginPath(); ct.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2); ct.fill();

    // Couleur pantalon selon type
    var pantsCol = flash ? '#ffffff'
      : def.isRugby ? '#c8c8cc'
      : def.isVieux ? '#2e303a'
      : def.isSorcier ? '#321054'
      : def.isHealer ? '#d8e8dc'
      : def.isSonnambul ? '#7884b4'
      : def.isLantern ? '#1d362c'
      : def.isSpore ? '#381e4a'
      : '#3b4238';

    // Jambes articulées (pas naturel alterné)
    var leg1 = walk * 0.32, leg2 = -walk * 0.32;
    this._leg(ct, 3, -16, leg2, pantsCol, def.isRugby);
    this._leg(ct, -3, -16, leg1, pantsCol, def.isRugby);

    // Buste + bras + tête inclinés autour des hanches (y = -15)
    ct.save();
    ct.translate(0, -15 + bob);
    ct.rotate(tilt);

    // Bras arrière (tendu vers la GAUCHE, légèrement plus haut)
    var armBob = eating ? Math.sin(t * 2.2) * 4 : Math.sin(t * 0.72 + 1) * 2.5;
    this._forwardArm(ct, -4, -18, -24, -16 + armBob, skinDark, def.isRugby ? '#c41e22' : null);

    // Torse / Tenue unique par type
    this._torso(ct, def, z, flash);

    // Tête (tournée vers la gauche)
    this._head(ct, def, z, flash, eating, t);

    // Bras avant (tendu vers la GAUCHE, au premier plan)
    this._forwardArm(ct, 2, -16, -22, -10 - armBob * 0.7, skin, def.isRugby ? '#c41e22' : null);

    // Accessoires tenus en main (à gauche devant lui)
    if (def.hasFlag) {
      var fx = -22, fy = -10 - armBob * 0.7;
      ct.strokeStyle = '#6a3c12'; ct.lineWidth = 2.8;
      ct.beginPath(); ct.moveTo(fx, fy + 6); ct.lineTo(fx, fy - 38); ct.stroke();
      ct.fillStyle = '#e82424'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.beginPath();
      ct.moveTo(fx, fy - 38);
      ct.lineTo(fx + 22, fy - 31 + Math.sin(t * 0.25) * 3);
      ct.lineTo(fx, fy - 23);
      ct.closePath(); ct.fill(); ct.stroke();
    }
    if (def.isVieux && !z.enraged && (z.journalHp || 0) > 0) {
      var jx = -26, jy = -26;
      ct.fillStyle = '#e8e2ce'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(jx - 8, jy, 18, 22); ct.strokeRect(jx - 8, jy, 18, 22);
      ct.strokeStyle = '#8a8268'; ct.lineWidth = 1;
      ct.beginPath(); ct.moveTo(jx + 1, jy); ct.lineTo(jx + 1, jy + 22); ct.stroke();
      ct.fillStyle = '#3a2c18'; ct.font = 'bold 5px sans-serif'; ct.fillText('NEWS', jx - 6, jy + 7);
    }
    if (def.isLantern) {
      var lx = -24, ly = -8 - armBob * 0.7;
      var flick = 0.85 + Math.sin(t * 1.6) * 0.15;
      // Halo spectral vert de la lanterne
      ct.fillStyle = 'rgba(90, 255, 180, 0.24)'; ct.beginPath(); ct.arc(lx, ly + 10, 26 * flick, 0, Math.PI * 2); ct.fill();
      // Chaîne + cage en fer forgé
      ct.strokeStyle = '#1b2622'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(lx, ly - 2); ct.lineTo(lx, ly + 4); ct.stroke();
      ct.fillStyle = '#182420'; ct.fillRect(lx - 7, ly + 3, 14, 3); ct.fillRect(lx - 7, ly + 16, 14, 3);
      ct.fillStyle = '#55ffaa'; ct.strokeStyle = '#14201c'; ct.lineWidth = 1.6;
      ct.fillRect(lx - 5.5, ly + 6, 11, 10); ct.strokeRect(lx - 5.5, ly + 6, 11, 10);
      // Flamme interne lumineuse
      ct.fillStyle = '#e8fff4'; ct.beginPath(); ct.ellipse(lx, ly + 11, 2.5, 4 * flick, 0, 0, Math.PI * 2); ct.fill();
    }
    if (def.isSorcier) {
      // Bâton magique tenu devant lui
      var sx = -22, sy = -10 - armBob * 0.7;
      ct.strokeStyle = '#4a2810'; ct.lineWidth = 3;
      ct.beginPath(); ct.moveTo(sx, sy + 14); ct.lineTo(sx - 2, sy - 24); ct.stroke();
      ct.fillStyle = '#cc55ff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(sx - 2, sy - 27, 5.5, 0, Math.PI * 2); ct.fill(); ct.stroke();
    }

    ct.restore();
    ct.restore();
  },

  _leg: function(ct, x, y, rot, col, cleats) {
    ct.save(); ct.translate(x, y); ct.rotate(rot);
    ct.fillStyle = col; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
    ct.fillRect(-3.5, 0, 7, 13); ct.strokeRect(-3.5, 0, 7, 13);
    // Chaussure orientée à gauche
    ct.fillStyle = cleats ? '#181414' : '#3a2210';
    ct.beginPath(); ct.ellipse(-2.5, 14, 6.5, 3.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.restore();
  },

  _forwardArm: function(ct, x0, y0, x1, y1, skinCol, sleeveCol) {
    ct.strokeStyle = this.INK; ct.lineWidth = 8.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(x0, y0); ct.lineTo(x1, y1); ct.stroke();
    ct.strokeStyle = skinCol; ct.lineWidth = 4.8;
    ct.beginPath(); ct.moveTo(x0, y0); ct.lineTo(x1, y1); ct.stroke();
    if (sleeveCol) {
      ct.strokeStyle = sleeveCol; ct.lineWidth = 5.5;
      ct.beginPath(); ct.moveTo(x0, y0); ct.lineTo((x0 + x1) * 0.55, (y0 + y1) * 0.55); ct.stroke();
    }
    // Main
    ct.fillStyle = skinCol; ct.strokeStyle = this.INK; ct.lineWidth = 1.5;
    ct.beginPath(); ct.arc(x1 - 1, y1, 3.8, 0, Math.PI * 2); ct.fill(); ct.stroke();
  },

  _torso: function(ct, def, z, flash) {
    ct.strokeStyle = this.INK; ct.lineWidth = 2;
    if (def.isSorcier) {
      // Robe longue de sorcier violette avec étoiles
      ct.fillStyle = flash ? '#fff' : '#4a1878';
      ct.beginPath(); ct.moveTo(-11, -24); ct.lineTo(11, -24); ct.lineTo(14, 4); ct.lineTo(-14, 4); ct.closePath();
      ct.fill(); ct.stroke();
      ct.fillStyle = '#ffe055'; ct.font = '8px serif'; ct.fillText('★', -4, -10);
      return;
    }
    if (def.isHealer) {
      // Blouse médicale blanche + ceinture verte
      ct.fillStyle = flash ? '#fff' : '#eef4f0';
      ct.fillRect(-11, -24, 22, 25); ct.strokeRect(-11, -24, 22, 25);
      ct.fillStyle = '#22bb44'; ct.fillRect(-2, -19, 4, 10); ct.fillRect(-5, -16, 10, 4);
      return;
    }
    if (def.isRugby) {
      // Maillot rouge + épaulières blanches + numéro 0
      ct.fillStyle = flash ? '#fff' : '#c81c20';
      ct.fillRect(-13, -25, 26, 25); ct.strokeRect(-13, -25, 26, 25);
      ct.strokeStyle = '#fff'; ct.lineWidth = 1.8;
      ct.beginPath(); ct.ellipse(-2, -13, 4.5, 6, 0, 0, Math.PI * 2); ct.stroke();
      ct.fillStyle = flash ? '#fff' : '#eef2f6'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.beginPath(); ct.ellipse(-11, -24, 8, 5, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.ellipse(11, -24, 8, 5, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      return;
    }
    if (def.isVieux) {
      // Veste de bureau grise + chemise + cravate rouge
      ct.fillStyle = flash ? '#fff' : (z.enraged ? '#6e1c1c' : '#40424e');
      ct.fillRect(-11, -24, 22, 24); ct.strokeRect(-11, -24, 22, 24);
      ct.fillStyle = '#e0dac8'; ct.beginPath(); ct.moveTo(-4, -24); ct.lineTo(2, -24); ct.lineTo(-1, -13); ct.closePath(); ct.fill();
      ct.fillStyle = z.enraged ? '#ff2200' : '#a01c1c';
      ct.beginPath(); ct.moveTo(-2, -23); ct.lineTo(1, -23); ct.lineTo(-0.5, -11); ct.closePath(); ct.fill();
      return;
    }
    if (def.isSonnambul) {
      // Pyjama bleu rayé
      ct.fillStyle = flash ? '#fff' : '#7a88ba';
      ct.fillRect(-11, -24, 22, 24); ct.strokeRect(-11, -24, 22, 24);
      ct.strokeStyle = 'rgba(255,255,255,0.45)'; ct.lineWidth = 2;
      for (var sx = -7; sx <= 7; sx += 5) { ct.beginPath(); ct.moveTo(sx, -23); ct.lineTo(sx, -1); ct.stroke(); }
      return;
    }
    if (def.isLantern) {
      // Manteau de rôdeur forestier déchiré
      ct.fillStyle = flash ? '#fff' : '#1f4234';
      ct.beginPath(); ct.moveTo(-12, -25); ct.lineTo(12, -25); ct.lineTo(14, 4); ct.lineTo(-14, 4); ct.closePath();
      ct.fill(); ct.stroke();
      ct.strokeStyle = '#52d898'; ct.lineWidth = 1.5;
      ct.beginPath(); ct.moveTo(-2, -24); ct.lineTo(-2, 2); ct.stroke();
      return;
    }
    if (def.isSpore) {
      // Tunique infectée avec pustules/champignons violets sur l'épaule
      ct.fillStyle = flash ? '#fff' : '#4a2662';
      ct.fillRect(-11, -24, 22, 24); ct.strokeRect(-11, -24, 22, 24);
      ct.fillStyle = '#c066ff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.4;
      ct.beginPath(); ct.arc(8, -22, 6, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#9eff66'; ct.beginPath(); ct.arc(-4, -14, 2.2, 0, Math.PI * 2); ct.arc(3, -8, 2.5, 0, Math.PI * 2); ct.fill();
      return;
    }
    // Chemise classique (Basic, Wave, Cone, Bucket) + cravate
    ct.fillStyle = flash ? '#fff' : def.shirt;
    ct.fillRect(-11, -24, 22, 24); ct.strokeRect(-11, -24, 22, 24);
    ct.fillStyle = '#7a1818';
    ct.beginPath(); ct.moveTo(-3, -23); ct.lineTo(1, -23); ct.lineTo(-1, -12); ct.closePath(); ct.fill();
  },

  _head: function(ct, def, z, flash, eating, t) {
    ct.fillStyle = flash ? '#ffffff' : '#8ab06c';
    ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(-1, -37, 13.5, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Cheveux
    ct.fillStyle = def.hair || '#2a1b10';
    ct.beginPath();
    ct.moveTo(-8, -49); ct.lineTo(-10, -55); ct.lineTo(-3, -50); ct.lineTo(2, -55); ct.lineTo(7, -49); ct.closePath();
    ct.fill();

    // Yeux orientés vers la GAUCHE
    if (def.isSonnambul && !z.sonnambulAwake) {
      ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
      ct.beginPath(); ct.moveTo(-11, -38); ct.lineTo(-5, -38); ct.moveTo(-1, -38); ct.lineTo(5, -38); ct.stroke();
      ct.fillStyle = '#a0c8ff'; ct.font = 'bold 10px sans-serif'; ct.fillText('zZ', 8, -48);
    } else {
      var eyeCol = z.enraged ? '#ff4444' : (def.isSonnambul ? '#ffe030' : '#f8f6ee');
      [[-8, -38, 4.6], [1, -38, 5.2]].forEach(function(e) {
        ct.fillStyle = eyeCol; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
        ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
        ct.fillStyle = '#121518'; ct.beginPath(); ct.arc(e[0] - 1.4, e[1], 2.0, 0, Math.PI * 2); ct.fill();
      });
    }

    // Lunettes Vieux Zombie
    if (def.isVieux) {
      ct.strokeStyle = '#1a1a1a'; ct.lineWidth = 1.6;
      ct.strokeRect(-13, -42, 9, 8); ct.strokeRect(-3, -42, 9, 8);
      ct.beginPath(); ct.moveTo(-4, -38); ct.lineTo(-3, -38); ct.stroke();
    }

    // Bouche (morsure)
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(-4, -28, 6.5, eating ? (3.2 + Math.abs(Math.sin(t * 2)) * 3.2) : 2.6, 0, 0, Math.PI); ct.fill();

    // Couvre-chefs / HPT
    if (def.hptType === 'cone' && (z.coneHp || 0) > 0) {
      var cr = Math.max(0.35, z.coneHp / (z.coneMaxHp || 300));
      ct.fillStyle = '#ff7e14'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(-13, -46); ct.lineTo(-1, -46 - 24 * cr); ct.lineTo(11, -46); ct.closePath();
      ct.fill(); ct.stroke();
    } else if (def.hptType === 'bucket' && (z.bucketHp || 0) > 0) {
      PlantArt.itemIcon(ct, 'bucket', -1, -47, 1.15);
    } else if (def.hptType === 'helmet' && (z.helmetHp || 0) > 0) {
      PlantArt.itemIcon(ct, 'helmet', -1, -45, 1.25);
    } else if (def.isSorcier) {
      ct.fillStyle = '#4c1496'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.ellipse(-1, -49, 16, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.beginPath(); ct.moveTo(-11, -49); ct.lineTo(-1, -74); ct.lineTo(9, -49); ct.closePath(); ct.fill(); ct.stroke();
    } else if (def.isLantern) {
      // Capuche sombre de rôdeur
      ct.fillStyle = '#18342a'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
      ct.beginPath(); ct.arc(0, -40, 15.5, Math.PI * 0.92, Math.PI * 2.15);
      ct.lineTo(14, -26); ct.lineTo(6, -30); ct.closePath(); ct.fill(); ct.stroke();
    } else if (def.isSpore) {
      // Champignons toxiques poussant sur la tête
      ct.fillStyle = '#e6eed8'; ct.fillRect(-4, -56, 6, 8);
      ct.fillStyle = '#a83ef2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
      ct.beginPath(); ct.arc(-1, -55, 14, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#9eff66';
      ct.beginPath(); ct.arc(-6, -61, 2.2, 0, Math.PI * 2); ct.arc(4, -60, 2.0, 0, Math.PI * 2); ct.arc(0, -64, 1.6, 0, Math.PI * 2); ct.fill();
    } else if (def.isHealer) {
      ct.fillStyle = '#f2f6f2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
      ct.fillRect(-10, -65, 18, 16); ct.strokeRect(-10, -65, 18, 16);
      ct.fillStyle = '#22bb44'; ct.fillRect(-3, -62, 4.5, 10); ct.fillRect(-6, -59, 10.5, 4);
    }
  },

  // ── FAT ZOMBIE : vraiment gros avec son gros ventre vert qui ressort ! ──
  _drawFat: function(ct, def, frame, ratio, z) {
    var t = frame || 0, eating = !!z.eating, flash = (z.hitFlash || 0) > 0;
    var walk = eating ? 0 : Math.sin(t * 0.55);
    var bob = -Math.abs(walk) * 2.5;
    var skin = flash ? '#ffffff' : '#8cb070';

    ct.save();
    ct.scale(ratio || 1, ratio || 1);

    ct.fillStyle = 'rgba(0,0,0,0.34)';
    ct.beginPath(); ct.ellipse(0, 1, 24, 6, 0, 0, Math.PI * 2); ct.fill();

    // Grosses jambes épaisses
    this._leg(ct, 6, -15, -walk * 0.25, '#30382a', false);
    this._leg(ct, -6, -15, walk * 0.25, '#30382a', false);

    ct.save();
    ct.translate(0, -14 + bob);

    // Bras arrière massif vers la gauche
    this._forwardArm(ct, -8, -22, -30, -16, flash ? '#fff' : '#6e9054', null);

    // Corps énorme + débardeur déchiré
    ct.fillStyle = flash ? '#fff' : '#4a5840'; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.ellipse(1, -18, 20, 20, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // GROS VENTRE VERT QUI RESSORT EN AVANT (vers la gauche) !
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.beginPath(); ct.ellipse(-8, -11, 16, 13, 0.1, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Nombril
    ct.fillStyle = '#3a5228'; ct.beginPath(); ct.arc(-15, -9, 2.2, 0, Math.PI * 2); ct.fill();

    // Ceinture tendue sous le ventre
    ct.fillStyle = '#22140a'; ct.fillRect(-19, -2, 36, 4.5);
    ct.fillStyle = '#c89840'; ct.fillRect(-11, -2.5, 7, 5.5);

    // Tête grosse
    this._head(ct, def, z, flash, eating, t);

    // Gros bras avant vers la gauche
    ct.strokeStyle = this.INK; ct.lineWidth = 11.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(4, -20); ct.lineTo(-28, -10); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 7;
    ct.beginPath(); ct.moveTo(4, -20); ct.lineTo(-28, -10); ct.stroke();

    ct.restore();
    ct.restore();
  },



  // ── SPORE ZOMBIE (v2.3.2) : inspiré de la Carcasse Empoisonnée / Fungal Husk (Hollow Knight) ──
  // Bossu, recouvert d'une grappe de champignons sur le dos, les épaules et la tête + yeux violets brillants + spores flottantes
  _drawSporeHusk: function(ct, def, frame, ratio, z) {
    var t = frame || 0, eating = !!z.eating, flash = (z.hitFlash || 0) > 0;
    var walk = eating ? 0 : Math.sin(t * 0.62);
    var bob = eating ? Math.sin(t * 1.9) * 2.5 : -Math.abs(walk) * 2.6;
    var skin = flash ? '#ffffff' : '#7b8c6e';
    var skinDark = flash ? '#ffffff' : '#58684e';

    ct.save();
    ct.scale(ratio || 1, ratio || 1);

    // Ombre + légère aura toxique au sol
    ct.fillStyle = 'rgba(130, 40, 210, 0.24)';
    ct.beginPath(); ct.ellipse(0, 1, 21, 6, 0, 0, Math.PI * 2); ct.fill();

    // Jambes infectées
    this._leg(ct, 4, -15, -walk * 0.30, flash ? '#fff' : '#321c44', false);
    this._leg(ct, -4, -15, walk * 0.30, flash ? '#fff' : '#321c44', false);

    ct.save();
    ct.translate(0, -14 + bob);
    ct.rotate(eating ? -0.22 : (-0.11 + walk * 0.04));

    // Bras arrière tendu vers la gauche
    var armBob = eating ? Math.sin(t * 2.2) * 4 : Math.sin(t * 0.62 + 1) * 2.5;
    this._forwardArm(ct, -5, -18, -25, -15 + armBob, skinDark, '#3e1f56');

    // GROSSE BOSSE FONGIQUE SUR LE DOS (à droite / arrière, style Carcasse Empoisonnée)
    var pulse = 1 + Math.sin(t * 0.9) * 0.05;
    ct.save();
    ct.fillStyle = flash ? '#fff' : '#522670'; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(11, -18, 12 * pulse, 14 * pulse, 0.25, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Grappe de champignons poussant sur le dos et l'épaule arrière
    var backShrooms = [
      { x: 18, y: -32, r: 9.5, ang: 0.45, c1: '#cc74ff', c2: '#7a22c8' },
      { x: 11, y: -38, r: 11.5, ang: 0.22, c1: '#e098ff', c2: '#8a2ae0' },
      { x: 21, y: -20, r: 7.5, ang: 0.85, c1: '#b856f5', c2: '#5f189e' },
      { x: 16, y: -9,  r: 6.5, ang: 1.15, c1: '#c66cff', c2: '#6a1cb0' }
    ];
    for (var bi = 0; bi < backShrooms.length; bi++) {
      var sh = backShrooms[bi];
      ct.save(); ct.translate(sh.x, sh.y); ct.rotate(sh.ang);
      ct.fillStyle = '#dde4c8'; ct.strokeStyle = this.INK; ct.lineWidth = 1.5;
      ct.fillRect(-2.5, 0, 5, 8); ct.strokeRect(-2.5, 0, 5, 8);
      ct.fillStyle = flash ? '#fff' : sh.c1;
      ct.beginPath(); ct.arc(0, 0, sh.r * pulse, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#b6ff70';
      ct.beginPath(); ct.arc(-sh.r * 0.35, -sh.r * 0.42, 1.8, 0, Math.PI * 2); ct.arc(sh.r * 0.28, -sh.r * 0.50, 1.5, 0, Math.PI * 2); ct.fill();
      ct.restore();
    }
    ct.restore();

    // Torse ravagé par les spores + pustules lumineuses
    ct.fillStyle = flash ? '#fff' : '#422058'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(-11, -24, 22, 24); ct.strokeRect(-11, -24, 22, 24);
    ct.fillStyle = '#a8ff66';
    ct.beginPath(); ct.arc(-4, -15, 2.4, 0, Math.PI * 2); ct.arc(4, -9, 2.8, 0, Math.PI * 2); ct.arc(-2, -6, 1.8, 0, Math.PI * 2); ct.fill();
    // Petit champignon sur la poitrine
    ct.fillStyle = '#c868ff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.4;
    ct.beginPath(); ct.arc(-9, -18, 5.5, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();

    // Tête pâle/infectée
    ct.fillStyle = flash ? '#ffffff' : '#859b74';
    ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(-2, -37, 13.5, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // YEUX VIOLETS BRILLANTS (halo rapide sans shadowBlur pour 0 lag en grosse vague)
    [[-9, -38, 4.6], [0, -38, 5.1]].forEach(function(e) {
      ct.fillStyle = 'rgba(212, 85, 255, 0.34)';
      ct.beginPath(); ct.arc(e[0], e[1], e[2] * 1.55, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#240838'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#d866ff';
      ct.beginPath(); ct.arc(e[0] - 0.8, e[1], e[2] * 0.65, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#fae6ff';
      ct.beginPath(); ct.arc(e[0] - 1.4, e[1] - 0.8, 1.5, 0, Math.PI * 2); ct.fill();
    });

    // Bouche baveuse de spores
    ct.fillStyle = '#260834';
    ct.beginPath(); ct.ellipse(-5, -28, 6.5, eating ? (3.5 + Math.abs(Math.sin(t * 2)) * 3.2) : 2.8, 0, 0, Math.PI); ct.fill();
    ct.fillStyle = '#a8ff66';
    ct.beginPath(); ct.arc(-7, -26, 1.5, 0, Math.PI * 2); ct.fill();

    // COURONNE DE PLUSIEURS CHAMPIGNONS SUR LA TÊTE (3 chapeaux de tailles différentes)
    var headShrooms = [
      { x: -10, y: -51, r: 8.5,  ang: -0.35, c1: '#e088ff', c2: '#7a1ec8' },
      { x: 0,   y: -57, r: 12.5, ang: 0.05,  c1: '#eeadff', c2: '#8a2be2' },
      { x: 10,  y: -50, r: 8.0,  ang: 0.42,  c1: '#c866ff', c2: '#6416a8' }
    ];
    for (var hi = 0; hi < headShrooms.length; hi++) {
      var hs = headShrooms[hi];
      ct.save(); ct.translate(hs.x, hs.y); ct.rotate(hs.ang);
      ct.fillStyle = '#e2ebd2'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.fillRect(-3, 0, 6, 8); ct.strokeRect(-3, 0, 6, 8);
      ct.fillStyle = flash ? '#fff' : hs.c1;
      ct.beginPath(); ct.arc(0, 0, hs.r * pulse, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
      ct.fillStyle = '#b6ff70';
      ct.beginPath();
      ct.arc(-hs.r * 0.38, -hs.r * 0.42, 2.0, 0, Math.PI * 2);
      ct.arc(hs.r * 0.25, -hs.r * 0.55, 1.8, 0, Math.PI * 2);
      ct.arc(0, -hs.r * 0.72, 1.4, 0, Math.PI * 2);
      ct.fill();
      ct.restore();
    }

    // Bras avant tendu vers la gauche (avec un petit champignon sur l'avant-bras)
    this._forwardArm(ct, 2, -16, -23, -10 - armBob * 0.7, skin, '#4a2468');
    ct.fillStyle = '#c868ff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.3;
    ct.beginPath(); ct.arc(-11, -15 - armBob * 0.4, 4.5, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();

    // Spores flottantes qui s'échappent du corps
    for (var sp = 0; sp < 4; sp++) {
      var spx = -12 + sp * 11 + Math.sin(t * 0.8 + sp * 2) * 5;
      var spy = -62 - ((t * 4 + sp * 9) % 18);
      var spa = 0.85 - (((t * 4 + sp * 9) % 18) / 18) * 0.75;
      ct.fillStyle = sp % 2 === 0 ? ('rgba(210, 120, 255, ' + spa.toFixed(2) + ')') : ('rgba(175, 255, 110, ' + spa.toFixed(2) + ')');
      ct.beginPath(); ct.arc(spx, spy, 2.1, 0, Math.PI * 2); ct.fill();
    }

    ct.restore();
    ct.restore();
  },

  // ── ZOMBIE FANTÔME (v2.0) : spectre cyan translucide flottant ──
  _drawPhantom: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0;
    var hover = Math.sin(t * 0.45) * 6 - 10;
    var phased = !!z.phantomPhased;

    ct.save();
    ct.scale(ratio || 1, ratio || 1);
    ct.globalAlpha = phased ? 0.88 : 0.66;

    // Halo spectral
    ct.fillStyle = 'rgba(110, 235, 255, 0.16)'; ct.beginPath(); ct.arc(0, -34 + hover, 34, 0, Math.PI * 2); ct.fill();

    ct.save();
    ct.translate(0, hover);

    // Drapé fantomatique déchiré en bas
    ct.fillStyle = flash ? '#ffffff' : '#6cc8f0'; ct.strokeStyle = '#183a54'; ct.lineWidth = 2;
    ct.beginPath();
    ct.moveTo(-14, -44);
    ct.quadraticCurveTo(-16, -20, -18, 0);
    ct.lineTo(-9, -6 + Math.sin(t * 0.8) * 3);
    ct.lineTo(0, 2);
    ct.lineTo(9, -6 - Math.sin(t * 0.8) * 3);
    ct.lineTo(17, 0);
    ct.quadraticCurveTo(15, -20, 14, -44);
    ct.arc(0, -44, 14, 0, Math.PI, true);
    ct.closePath(); ct.fill(); ct.stroke();

    // Bras spectraux tendus vers la gauche
    ct.strokeStyle = flash ? '#fff' : '#8ce4ff'; ct.lineWidth = 5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-6, -30); ct.lineTo(-27, -24 + Math.sin(t * 0.6) * 3); ct.stroke();
    ct.beginPath(); ct.moveTo(2, -26); ct.lineTo(-24, -18 - Math.sin(t * 0.6) * 3); ct.stroke();

    // Yeux lumineux cyan/blancs
    [[-8, -45], [1, -45]].forEach(function(e) {
      ct.fillStyle = '#0c1e34'; ct.beginPath(); ct.ellipse(e[0], e[1], 4.2, 5.2, 0, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = phased ? '#ffe066' : '#80ffff';
      ct.beginPath(); ct.arc(e[0] - 0.8, e[1], 2.2, 0, Math.PI * 2); ct.fill();
    });
    // Bouche spectrale ouverte
    ct.fillStyle = '#0c1e34';
    ct.beginPath(); ct.ellipse(-4, -35, 5, 4, 0, 0, Math.PI * 2); ct.fill();

    ct.restore();
    ct.restore();
  },

  // ── GARGANTUAR (inspiré du vrai PvZ) : géant musclé + animation de frappe de 2 secondes ! ──
  _drawGargantuar: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, isP2 = z.gargPhase === 2;
    var smashP = z.gargSmashAnim || 0; // 0 = idle/marche, 0..1 = progression sur 2.0 secondes
    var walk = smashP > 0 ? 0 : Math.sin(t * 0.45);
    var bob = smashP > 0 ? 0 : -Math.abs(walk) * 3.5;
    var skin = flash ? '#ffffff' : (isP2 ? '#b8823c' : '#89ad68');
    var skinDark = flash ? '#ffffff' : (isP2 ? '#8f5e24' : '#658548');

    // Calcul de l'angle du bras & du poteau sur 2 secondes :
    // 0.00 -> 0.55 : lève lentement le poteau très haut en arrière (tension)
    // 0.55 -> 0.72 : coup violent vers le sol devant lui !
    // 0.72 -> 1.00 : reste planté au sol puis remonte
    var poleAngle = -0.35;
    var torsoLean = -0.10;
    if (smashP > 0) {
      if (smashP < 0.55) {
        var u1 = smashP / 0.55;
        poleAngle = -0.35 + u1 * 1.45; // lève haut vers l'arrière (+1.1 rad)
        torsoLean = -0.10 + u1 * 0.22;
      } else if (smashP < 0.72) {
        var u2 = (smashP - 0.55) / 0.17;
        poleAngle = 1.10 - u2 * 2.55; // abat brutalement devant (-1.45 rad)
        torsoLean = 0.12 - u2 * 0.42;
      } else {
        var u3 = (smashP - 0.72) / 0.28;
        poleAngle = -1.45 + u3 * 1.10; // remonte doucement
        torsoLean = -0.30 + u3 * 0.20;
      }
    }

    ct.save();
    ct.scale((ratio || 1) * 1.38, (ratio || 1) * 1.38);

    // Grande ombre au sol
    ct.fillStyle = 'rgba(0,0,0,0.36)';
    ct.beginPath(); ct.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2); ct.fill();

    // Jambes musclées + pantalon brun déchiré
    this._leg(ct, 8, -20, -walk * 0.25, '#543822', false);
    this._leg(ct, -8, -20, walk * 0.25, '#543822', false);

    ct.save();
    ct.translate(0, -18 + bob);
    ct.rotate(torsoLean);

    // Bras arrière énorme (tendu vers la gauche)
    ct.strokeStyle = this.INK; ct.lineWidth = 14; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-10, -28); ct.lineTo(-32, -16); ct.stroke();
    ct.strokeStyle = skinDark; ct.lineWidth = 9;
    ct.beginPath(); ct.moveTo(-10, -28); ct.lineTo(-32, -16); ct.stroke();

    // Torse géant musclé en V + salopette/chemise déchirée style PvZ
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath();
    ct.moveTo(-22, -38); ct.quadraticCurveTo(0, -48, 22, -36);
    ct.lineTo(16, 0); ct.lineTo(-16, 0); ct.closePath();
    ct.fill(); ct.stroke();

    // Trapèzes / Pectoraux musclés
    ct.strokeStyle = 'rgba(20,35,15,0.45)'; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(-7, -26, 8, 0.2, Math.PI - 0.2); ct.stroke();
    ct.beginPath(); ct.arc(7, -26, 8, 0.2, Math.PI - 0.2); ct.stroke();

    // Bretelle / Tablier brun PvZ
    ct.fillStyle = flash ? '#fff' : '#644226'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(-16, -14, 32, 15); ct.strokeRect(-16, -14, 32, 15);
    ct.beginPath(); ct.moveTo(-12, -14); ct.lineTo(-16, -38); ct.lineTo(-9, -39); ct.lineTo(-6, -14); ct.closePath(); ct.fill(); ct.stroke();

    // Petite tête massive enfoncée entre les épaules (signature Gargantuar PvZ)
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.ellipse(-6, -48, 13, 12.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Mâchoire carrée
    ct.fillRect(-16, -45, 16, 8);
    // Yeux furieux (rouges en Phase 2)
    [[-12, -50], [-3, -50]].forEach(function(e) {
      ct.fillStyle = isP2 ? '#ff2222' : '#f8f2d8'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(e[0], e[1], 3.8, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#120808'; ct.beginPath(); ct.arc(e[0] - 1, e[1], 1.7, 0, Math.PI * 2); ct.fill();
    });
    // Gros sourcils froncés
    ct.strokeStyle = this.INK; ct.lineWidth = 2.8;
    ct.beginPath(); ct.moveTo(-17, -55); ct.lineTo(-8, -52); ct.moveTo(2, -55); ct.lineTo(-7, -52); ct.stroke();

    // Bras avant géant + POTEAU EN BOIS animé sur 2 secondes
    ct.save();
    ct.translate(8, -32);
    ct.rotate(poleAngle);

    // Poteau en bois cerclé de fer
    ct.fillStyle = '#5e3412'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(-5, -58, 10, 74); ct.strokeRect(-5, -58, 10, 74);
    ct.fillStyle = '#8b96a4';
    [-50, -30, -10].forEach(function(by) { ct.fillRect(-6, by, 12, 5); ct.strokeRect(-6, by, 12, 5); });
    // Fil / isolateur en haut du poteau
    ct.fillStyle = '#485460'; ct.fillRect(-12, -54, 24, 4); ct.strokeRect(-12, -54, 24, 4);

    // Bras avant musclé tenant le poteau
    ct.strokeStyle = this.INK; ct.lineWidth = 15; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(0, -12); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 10;
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(0, -12); ct.stroke();
    ct.restore();

    ct.restore();
    ct.restore();
  },

  // ═══════════════════════════════════════════════════════════════════
  // 7 ZOMBIES 100% SUR-MESURE EVENT PRISON & CAMPAGNE POLICE (v4.0)
  // Chaque unité a son propre dessin : repos, marche, attaque, mort !
  // ═══════════════════════════════════════════════════════════════════

  // ── 1. PRISONER ZOMBIE : combinaison orange à matricule, menottes brisées ──
  _drawPrisoner: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var walk = (t === 0 || eating || dead) ? 0 : Math.sin(t * 0.72);
    var bob = eating ? Math.sin(t * 2.0) * 2.2 : -Math.abs(walk) * 2.4;
    var skin = flash ? '#ffffff' : '#89ad6e';
    var suit = flash ? '#ffffff' : '#f07218';
    var suitDark = flash ? '#ffffff' : '#b84e0c';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 8); ct.rotate(dp * 1.25); }
    ct.fillStyle = 'rgba(0,0,0,0.30)'; ct.beginPath(); ct.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2); ct.fill();

    // Jambes survêtement orange + baskets usées
    var drawPLeg = function(x, rot) {
      ct.save(); ct.translate(x, -16); ct.rotate(rot);
      ct.fillStyle = suitDark; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.9;
      ct.fillRect(-3.8, 0, 7.6, 13); ct.strokeRect(-3.8, 0, 7.6, 13);
      ct.fillStyle = '#ececec'; ct.beginPath(); ct.ellipse(-2, 14, 6.5, 3, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    };
    drawPLeg(3.5, -walk * 0.34);
    drawPLeg(-3.5, walk * 0.34);

    ct.save(); ct.translate(0, -15 + bob); ct.rotate(eating ? -0.18 : (-0.06 + walk * 0.04));

    // Bras arrière avec manche orange + menotte cassée
    var ab = eating ? Math.sin(t * 2.3) * 4.5 : Math.sin(t * 0.72 + 1) * 2.5;
    ct.strokeStyle = this.INK; ct.lineWidth = 8.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(-4, -18); ct.lineTo(-24, -15 + ab); ct.stroke();
    ct.strokeStyle = suitDark; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(-4, -18); ct.lineTo(-14, -16.5 + ab * 0.5); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 4.6;
    ct.beginPath(); ct.moveTo(-14, -16.5 + ab * 0.5); ct.lineTo(-24, -15 + ab); ct.stroke();

    // Combinaison orange de prison avec col en V, fermeture éclair & plaque matricule
    ct.fillStyle = suit; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.roundRect ? ct.roundRect(-12, -25, 24, 26, 4) : ct.rect(-12, -25, 24, 26);
    ct.fill(); ct.stroke();
    ct.fillStyle = '#e8e4d8'; ct.beginPath(); ct.moveTo(-4, -25); ct.lineTo(4, -25); ct.lineTo(0, -18); ct.closePath(); ct.fill();
    ct.fillStyle = '#f8f8f0'; ct.fillRect(-9, -15, 11, 5.5); ct.strokeRect(-9, -15, 11, 5.5);
    ct.fillStyle = '#181818'; ct.fillRect(-7, -13, 7, 1.8);

    // Tête rasée de détenu + pansement
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(-1, -38, 13, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#e6d0a8'; ct.fillRect(2, -46, 7, 3.2); ct.strokeRect(2, -46, 7, 3.2);
    // Yeux & mâchoire animée à la morsure
    [[-8, -39, 4.4], [1, -39, 4.9]].forEach(function(e) {
      ct.fillStyle = '#f8f6ee'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(e[0], e[1], e[2], 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#141812'; ct.beginPath(); ct.arc(e[0] - 1.3, e[1], 1.9, 0, Math.PI * 2); ct.fill();
    });
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(-4, -29, 6, eating ? (3.5 + Math.abs(Math.sin(t * 2.2)) * 3.5) : 2.5, 0, 0, Math.PI); ct.fill();

    // Bras avant + menotte brisée pendante
    ct.strokeStyle = this.INK; ct.lineWidth = 8.5;
    ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-22, -9 - ab * 0.7); ct.stroke();
    ct.strokeStyle = suit; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-10, -12.5 - ab * 0.35); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 4.6;
    ct.beginPath(); ct.moveTo(-10, -12.5 - ab * 0.35); ct.lineTo(-22, -9 - ab * 0.7); ct.stroke();
    // Menotte métallique ouverte
    ct.strokeStyle = '#9aa8b8'; ct.lineWidth = 2.2;
    ct.beginPath(); ct.arc(-20, -9 - ab * 0.7, 4, 0, Math.PI * 2); ct.stroke();
    ct.beginPath(); ct.moveTo(-20, -5 - ab * 0.7); ct.lineTo(-18, 2 - ab * 0.7); ct.stroke();

    ct.restore(); ct.restore();
  },

  // ── 2. CHAINED ZOMBIE : carrure lourde, énorme boulet métallique attaché au pied, coup massif ──
  _drawChained: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var walk = (t === 0 || eating || dead) ? 0 : Math.sin(t * 0.42);
    var bob = eating ? Math.sin(t * 1.5) * 2.5 : -Math.abs(walk) * 2.0;
    var skin = flash ? '#ffffff' : '#7b9c62';
    var suit = flash ? '#ffffff' : '#d85c14';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 12, dp * 10); ct.rotate(dp * 1.35); }
    ct.fillStyle = 'rgba(0,0,0,0.34)'; ct.beginPath(); ct.ellipse(4, 2, 28, 6.5, 0, 0, Math.PI * 2); ct.fill();

    // ÉNORME BOULET MÉTALLIQUE TRAÎNÉ À L'ARRIÈRE (à droite) + CHAÎNE LOURDE
    var bx = 26 + walk * 2.5, by = -9;
    ct.strokeStyle = '#242b32'; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(5, -5); ct.quadraticCurveTo(15, 2, bx - 6, by + 3); ct.stroke();
    ct.strokeStyle = '#9aa8b8'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.moveTo(5, -5); ct.quadraticCurveTo(15, 2, bx - 6, by + 3); ct.stroke();
    ct.fillStyle = '#525e6a'; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.arc(bx, by, 12.5, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Grosses jambes lourdes + manille de fer à la cheville
    [[-5, walk * 0.22], [5, -walk * 0.22]].forEach(function(lg, idx) {
      ct.save(); ct.translate(lg[0], -17); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#a6420a'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 2.1;
      ct.fillRect(-5, 0, 10, 14); ct.strokeRect(-5, 0, 10, 14);
      if (idx === 1) { ct.fillStyle = '#5c6874'; ct.fillRect(-6, 8, 12, 4.5); ct.strokeRect(-6, 8, 12, 4.5); }
      ct.fillStyle = '#26201c'; ct.beginPath(); ct.ellipse(-2, 15, 7.5, 3.6, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -16 + bob); ct.rotate(eating ? (-0.20 + Math.sin(t * 2.2) * 0.16) : -0.09);

    // Torse large déchiré + chaînes enroulées en bandoulière
    ct.fillStyle = suit; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.ellipse(0, -18, 17, 19, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.strokeStyle = '#6c7a88'; ct.lineWidth = 4.2;
    ct.beginPath(); ct.moveTo(-13, -30); ct.lineTo(13, -6); ct.moveTo(13, -30); ct.lineTo(-13, -6); ct.stroke();

    // Tête carrée menaçante + bandeau de fer
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath(); ct.ellipse(-2, -42, 14.5, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    [[-9, -43], [1, -43]].forEach(function(e) {
      ct.fillStyle = '#ffe878'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.6;
      ct.beginPath(); ct.arc(e[0], e[1], 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#180808'; ct.beginPath(); ct.arc(e[0] - 1.2, e[1], 2.0, 0, Math.PI * 2); ct.fill();
    });
    ct.strokeStyle = this.INK; ct.lineWidth = 2.8;
    ct.beginPath(); ct.moveTo(-14, -49); ct.lineTo(-4, -46); ct.moveTo(6, -49); ct.lineTo(-3, -46); ct.stroke();

    // Gros bras musclé + coup écrasant à l'attaque
    var smash = eating ? Math.sin(t * 2.4) * 10 : 0;
    ct.strokeStyle = this.INK; ct.lineWidth = 12; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(2, -22); ct.lineTo(-27, -14 + smash); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 7.5;
    ct.beginPath(); ct.moveTo(2, -22); ct.lineTo(-27, -14 + smash); ct.stroke();
    // Gros poing cerclé de chaîne
    ct.fillStyle = '#7c8a98'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.arc(-28, -14 + smash, 6.2, 0, Math.PI * 2); ct.fill(); ct.stroke();

    ct.restore(); ct.restore();
  },

  // ── 3. RUNNER : prisonnier élancé en plein sprint, attaque frénétique ultra-rapide ──
  _drawRunner: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var stride = (t === 0 || eating || dead) ? 0 : Math.sin(t * 1.45);
    var bob = eating ? Math.sin(t * 4.5) * 2.5 : -Math.abs(stride) * 4.2;
    var skin = flash ? '#ffffff' : '#96be78';
    var suit = flash ? '#ffffff' : '#ff8424';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(-dp * 16, dp * 8); ct.rotate(-dp * 1.15); }
    ct.fillStyle = 'rgba(0,0,0,0.26)'; ct.beginPath(); ct.ellipse(0, 1, 15, 4, 0, 0, Math.PI * 2); ct.fill();

    // Traînées de vitesse derrière lui quand il court
    if (!eating && !dead && t > 0) {
      ct.strokeStyle = 'rgba(255, 195, 95, 0.55)'; ct.lineWidth = 2;
      ct.beginPath(); ct.moveTo(14, -36); ct.lineTo(28, -36); ct.moveTo(16, -22); ct.lineTo(32, -22); ct.stroke();
    }

    // Jambes en grande foulée de sprint
    [[-3, stride * 0.65], [3, -stride * 0.65]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -16); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#c8540c'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.8;
      ct.fillRect(-3, 0, 6, 13); ct.strokeRect(-3, 0, 6, 13);
      ct.fillStyle = '#f8f8f8'; ct.beginPath(); ct.ellipse(-2.5, 14, 6.5, 2.8, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    // Buste très penché en avant (posture sprint)
    ct.save(); ct.translate(0, -15 + bob); ct.rotate(eating ? -0.32 : -0.26);

    // Débardeur orange déchiré + rayures blanches
    ct.fillStyle = suit; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(-9, -23, 18, 23); ct.strokeRect(-9, -23, 18, 23);
    ct.fillStyle = '#fff5e6'; ct.fillRect(-9, -15, 18, 3.5);

    // Tête affinée + bandeau de sueur + expression paniquée/enragée
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(-3, -35, 11.5, 12.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#e82828'; ct.fillRect(-14, -41, 22, 3.5);
    [[-9, -35], [-1, -35]].forEach(function(e) {
      ct.fillStyle = '#fff'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.4;
      ct.beginPath(); ct.arc(e[0], e[1], 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#111'; ct.beginPath(); ct.arc(e[0] - 1.5, e[1], 1.7, 0, Math.PI * 2); ct.fill();
    });

    // Bras qui griffent ultra-vite à l'attaque ou pompent en sprint
    var slash = eating ? Math.sin(t * 5.2) * 8 : stride * 8;
    ct.strokeStyle = this.INK; ct.lineWidth = 7.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, -16); ct.lineTo(-22, -12 + slash); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 4.2;
    ct.beginPath(); ct.moveTo(0, -16); ct.lineTo(-22, -12 + slash); ct.stroke();

    ct.restore(); ct.restore();
  },

  // ── 4. POLICE ZOMBIE : uniforme bleu, casquette, pistolet avec anim tir & anim rechargement 2s visible ! ──
  _drawPolice: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var reloading = (z.reloadTimer || 0) > 0;
    var shootFlash = (z.shootAnim || 0) > 0;
    var walk = (t === 0 || z.eating || z.rangedHold || reloading || dead) ? 0 : Math.sin(t * 0.72);
    var bob = -Math.abs(walk) * 2.2;
    var skin = flash ? '#ffffff' : '#8ab072';
    var uni = flash ? '#ffffff' : '#204278';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 8); ct.rotate(dp * 1.25); }
    ct.fillStyle = 'rgba(0,0,0,0.30)'; ct.beginPath(); ct.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2); ct.fill();

    // Pantalon bleu nuit + bottes noires
    [[-3.5, walk * 0.32], [3.5, -walk * 0.32]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -16); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#142646'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.9;
      ct.fillRect(-3.6, 0, 7.2, 13); ct.strokeRect(-3.6, 0, 7.2, 13);
      ct.fillStyle = '#12161c'; ct.beginPath(); ct.ellipse(-2, 14, 6.5, 3.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -15 + bob); ct.rotate(reloading ? 0.08 : -0.04);

    // Uniforme de police bleu + cravate noire + badge doré + ceinturon
    ct.fillStyle = uni; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.fillRect(-11.5, -25, 23, 25); ct.strokeRect(-11.5, -25, 23, 25);
    ct.fillStyle = '#10141c'; ct.fillRect(-2, -24, 3.5, 13); ct.fillRect(-11.5, -4, 23, 4);
    ct.fillStyle = '#ffd449'; ct.beginPath(); ct.arc(-6, -18, 2.8, 0, Math.PI * 2); ct.fill();

    // Tête + casquette de policier
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(-1, -38, 13, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Casquette police
    ct.fillStyle = '#162d54'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.moveTo(-14, -47); ct.lineTo(-16, -55); ct.quadraticCurveTo(-1, -60, 14, -55); ct.lineTo(13, -47); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#0e141c'; ct.fillRect(-20, -47.5, 18, 3.2);
    ct.fillStyle = '#ffd449'; ct.beginPath(); ct.arc(-4, -52, 2.6, 0, Math.PI * 2); ct.fill();
    // Yeux concentrés
    [[-8, -39], [1, -39]].forEach(function(e) {
      ct.fillStyle = '#f8f6ee'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.4;
      ct.beginPath(); ct.arc(e[0], e[1], 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#12161c'; ct.beginPath(); ct.arc(e[0] - 1.4, e[1], 1.8, 0, Math.PI * 2); ct.fill();
    });

    // BRAS + PISTOLET : animation de TIR vs animation de RECHARGEMENT (2s) très claire !
    if (reloading) {
      var rOsc = Math.sin(t * 2.2) * 4;
      // Baisse le pistolet vers sa poitrine et insère un chargeur !
      ct.strokeStyle = this.INK; ct.lineWidth = 8; ct.lineCap = 'round';
      ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-14, -10); ct.stroke();
      ct.strokeStyle = uni; ct.lineWidth = 4.8;
      ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-14, -10); ct.stroke();
      // Pistolet incliné vers le haut
      ct.save(); ct.translate(-16, -12); ct.rotate(0.65);
      ct.fillStyle = '#2c343e'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.fillRect(-8, -3, 12, 5); ct.fillRect(-1, 1, 4, 7);
      // Chargeur qui coulisse dans la crosse !
      ct.fillStyle = '#ffd449'; ct.fillRect(-0.5, 6 + rOsc * 0.5, 3, 6);
      ct.restore();
      // Indicateur visuel RELOAD au-dessus de la casquette
      ct.fillStyle = '#ffe066'; ct.font = '900 8px sans-serif'; ct.textAlign = 'center';
      ct.fillText('RELOAD', -2, -62); ct.textAlign = 'left';
    } else {
      var recY = shootFlash ? -4 : 0;
      ct.strokeStyle = this.INK; ct.lineWidth = 8; ct.lineCap = 'round';
      ct.beginPath(); ct.moveTo(2, -17); ct.lineTo(-20, -17 + recY); ct.stroke();
      ct.strokeStyle = uni; ct.lineWidth = 4.8;
      ct.beginPath(); ct.moveTo(2, -17); ct.lineTo(-20, -17 + recY); ct.stroke();
      // Pistolet tenu à l'horizontale
      ct.fillStyle = '#262e38'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
      ct.fillRect(-31, -21 + recY, 13, 5); ct.strokeRect(-31, -21 + recY, 13, 5);
      ct.fillRect(-22, -16 + recY, 4.5, 6); ct.strokeRect(-22, -16 + recY, 4.5, 6);
      // Flash de tir lumineux !
      if (shootFlash) {
        ct.fillStyle = '#fff588'; ct.beginPath(); ct.arc(-34, -18.5 + recY, 6.5, 0, Math.PI * 2); ct.fill();
        ct.fillStyle = '#ff7822'; ct.beginPath(); ct.arc(-34, -18.5 + recY, 3.5, 0, Math.PI * 2); ct.fill();
      }
    }

    ct.restore(); ct.restore();
  },

  // ── 5. SWAT ZOMBIE (v4.1) : carrure massive et imposante (1.22x), gros bouclier blindé sans texte qui déborde ──
  _drawSwat: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var hasShield = (z.shieldHp === undefined) ? true : (z.shieldHp > 0);
    var shRatio = z.shieldMaxHp ? (z.shieldHp / z.shieldMaxHp) : 1;
    var walk = (t === 0 || eating || dead) ? 0 : Math.sin(t * 0.48);
    var bob = -Math.abs(walk) * 2.2;

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 10); ct.rotate(dp * 1.25); }
    ct.scale(1.22, 1.22); // Imposant : nettement plus massif qu'un zombie normal, juste sous le Boss !

    ct.fillStyle = 'rgba(0,0,0,0.36)'; ct.beginPath(); ct.ellipse(0, 1, 24, 6.2, 0, 0, Math.PI * 2); ct.fill();

    // Grosses jambes blindées noires avec genouillères renforcées
    [[-6, walk * 0.24], [6, -walk * 0.24]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -17); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#1b222a'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 2.1;
      ct.fillRect(-5.2, 0, 10.4, 14); ct.strokeRect(-5.2, 0, 10.4, 14);
      ct.fillStyle = '#3d4a5a'; ct.fillRect(-5.2, 4, 10.4, 4.5);
      ct.fillStyle = '#0d1015'; ct.beginPath(); ct.ellipse(-2.5, 15, 8, 3.8, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -16 + bob); ct.rotate(eating ? -0.12 : -0.04);

    // Torse blindé massif + grosses épaulières tactiques
    ct.fillStyle = flash ? '#fff' : '#222b36'; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath();
    ct.moveTo(-18, -30); ct.lineTo(18, -30); ct.lineTo(15, 1); ct.lineTo(-15, 1); ct.closePath();
    ct.fill(); ct.stroke();
    // Plastron kevlar épais + poches tactiques
    ct.fillStyle = '#34404e'; ct.fillRect(-13, -27, 26, 20); ct.strokeRect(-13, -27, 26, 20);
    ct.fillStyle = '#182028'; ct.fillRect(-11, -13, 7, 6); ct.fillRect(-2, -13, 7, 6); ct.fillRect(7, -13, 5, 6);
    // Grosses épaulières blindées
    ct.fillStyle = '#2d3846';
    ct.beginPath(); ct.ellipse(-16, -27, 8, 6, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(16, -27, 8, 6, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Casque lourd anti-émeute à visière blindée
    ct.fillStyle = flash ? '#fff' : '#192029'; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath(); ct.arc(-1, -43, 16, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#4c94d8'; ct.strokeStyle = this.INK; ct.lineWidth = 1.9;
    ct.fillRect(-16, -48, 17, 9.5); ct.strokeRect(-16, -48, 17, 9.5);
    ct.fillStyle = 'rgba(225, 245, 255, 0.55)'; ct.fillRect(-14, -46, 6.5, 3);

    // Matraque lourde tenue dans le bras droit (frappe au-dessus du bouclier à l'attaque)
    var swing = eating ? Math.sin(t * 2.5) * 0.95 : 0;
    ct.save(); ct.translate(6, -22); ct.rotate(-0.4 + swing);
    ct.fillStyle = '#141820'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(-28, -3.5, 28, 7); ct.strokeRect(-28, -3.5, 28, 7);
    ct.restore();

    // GRAND BOUCLIER ANTI-ÉMEUTE ÉPAIS (0 texte qui déborde : visière centrée + bandes blindées + rivets !)
    if (hasShield) {
      ct.save(); ct.translate(-22, -22);
      ct.fillStyle = flash ? '#fff' : '#1b242e'; ct.strokeStyle = '#090d12'; ct.lineWidth = 2.6;
      ct.fillRect(-9, -26, 18, 52); ct.strokeRect(-9, -26, 18, 52);
      // Bordure métallique interne
      ct.strokeStyle = '#485868'; ct.lineWidth = 1.6;
      ct.strokeRect(-6.5, -23.5, 13, 47);
      // Visière blindée centrée
      ct.fillStyle = '#6eb8ee'; ct.strokeStyle = '#0a121a'; ct.lineWidth = 1.6;
      ct.fillRect(-6, -19, 12, 8); ct.strokeRect(-6, -19, 12, 8);
      // Bandes de renfort horizontales & rivets
      ct.fillStyle = '#384654';
      ct.fillRect(-8, -6, 16, 4.5); ct.fillRect(-8, 10, 16, 4.5);
      ct.fillStyle = '#9eb0c2';
      [[-5, -22], [5, -22], [-5, 22], [5, 22]].forEach(function(rv) {
        ct.beginPath(); ct.arc(rv[0], rv[1], 1.5, 0, Math.PI * 2); ct.fill();
      });
      if (shRatio < 0.55) {
        ct.strokeStyle = '#a8d4ff'; ct.lineWidth = 2;
        ct.beginPath(); ct.moveTo(-6, -10); ct.lineTo(5, 4); ct.lineTo(-4, 16); ct.stroke();
      }
      ct.restore();
    }

    ct.restore(); ct.restore();
  },

  // ── 6. TASER ZOMBIE (v4.1) : policier léger armé d'un Taser + vraie animation de morsure au corps à corps ! ──
  _drawTaser: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var zapping = (z.shootAnim || 0) > 0;
    var walk = (t === 0 || eating || z.rangedHold || dead) ? 0 : Math.sin(t * 0.78);
    var bob = eating ? Math.sin(t * 2.2) * 2.4 : -Math.abs(walk) * 2.2;
    var skin = flash ? '#ffffff' : '#8cb478';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 8); ct.rotate(dp * 1.25); }
    ct.fillStyle = 'rgba(0,0,0,0.28)'; ct.beginPath(); ct.ellipse(0, 1, 15, 4.2, 0, 0, Math.PI * 2); ct.fill();

    // Jambes
    [[-3, walk * 0.34], [3, -walk * 0.34]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -16); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#182c4c'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.8;
      ct.fillRect(-3.4, 0, 6.8, 13); ct.strokeRect(-3.4, 0, 6.8, 13);
      ct.fillStyle = '#12161c'; ct.beginPath(); ct.ellipse(-2, 14, 6, 3, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    // Buste penché & oscillant en rythme quand il mange une plante !
    var tilt = eating ? (-0.22 + Math.sin(t * 2.4) * 0.09) : -0.05;
    ct.save(); ct.translate(0, -15 + bob); ct.rotate(tilt);

    // Gilet haute visibilité jaune/bleu de policier Taser
    ct.fillStyle = flash ? '#fff' : '#244a88'; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.fillRect(-10.5, -24, 21, 24); ct.strokeRect(-10.5, -24, 21, 24);
    ct.fillStyle = '#ffd828'; ct.fillRect(-10.5, -18, 21, 5); ct.fillRect(-3, -24, 6, 24);

    // Tête + lunettes de protection cyan + mâchoire qui claque quand il mange !
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(-1, -37, 12.5, 12.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#18325e';
    ct.beginPath(); ct.arc(-1, -44, 13, Math.PI, 0); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#4ef2ff'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.fillRect(-13, -41, 14, 6); ct.strokeRect(-13, -41, 14, 6);
    // Bouche animée à la morsure
    ct.fillStyle = '#2d060a';
    ct.beginPath(); ct.ellipse(-5, -29, 5.8, eating ? (3.2 + Math.abs(Math.sin(t * 2.5)) * 3.6) : 2.0, 0, 0, Math.PI); ct.fill();

    // Bras + pistolet TASER jaune-noir (frappe/mord vers l'avant quand il mange !)
    var jabY = eating ? Math.sin(t * 2.5) * 6 : 0;
    ct.strokeStyle = this.INK; ct.lineWidth = 7.8; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-19, -16 + jabY); ct.stroke();
    ct.strokeStyle = '#244a88'; ct.lineWidth = 4.6;
    ct.beginPath(); ct.moveTo(2, -16); ct.lineTo(-19, -16 + jabY); ct.stroke();
    ct.fillStyle = '#ffd828'; ct.strokeStyle = this.INK; ct.lineWidth = 1.7;
    ct.fillRect(-31, -20 + jabY, 13, 6); ct.strokeRect(-31, -20 + jabY, 13, 6);
    ct.fillStyle = '#1c2026'; ct.fillRect(-23, -15 + jabY, 4.5, 6);
    if (zapping || (z.taserTimer || 0) <= 500) {
      ct.strokeStyle = '#7ef8ff'; ct.lineWidth = 2.2;
      ct.beginPath(); ct.moveTo(-31, -19 + jabY); ct.lineTo(-36, -17 + jabY + Math.sin(t * 3) * 3); ct.lineTo(-31, -15 + jabY); ct.stroke();
    }

    ct.restore(); ct.restore();
  },

  // ── 7. BOSS GUARDIAN : très grand, très résistant, armure de gardien-chef, matraque géante & pose d'invocation ──
  _drawGuardian: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var summoning = (z.summonAnim || 0) > 0;
    var walk = (t === 0 || eating || summoning || dead) ? 0 : Math.sin(t * 0.42);
    var bob = -Math.abs(walk) * 3.0;
    var skin = flash ? '#ffffff' : '#7ea26a';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 18, dp * 14); ct.rotate(dp * 1.1); }
    ct.scale(1.42, 1.42);

    // Ombre massive + halo d'alerte bleu/rouge pendant l'invocation
    if (summoning) {
      ct.fillStyle = 'rgba(70, 165, 255, 0.34)';
      ct.beginPath(); ct.ellipse(0, -24, 38, 44, 0, 0, Math.PI * 2); ct.fill();
    }
    ct.fillStyle = 'rgba(0,0,0,0.38)'; ct.beginPath(); ct.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2); ct.fill();

    // Jambes blindées géantes
    [[-8, walk * 0.24], [8, -walk * 0.24]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -20); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#14223a'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 2.2;
      ct.fillRect(-6, 0, 12, 16); ct.strokeRect(-6, 0, 12, 16);
      ct.fillStyle = '#0c1018'; ct.beginPath(); ct.ellipse(-3, 17, 9, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -18 + bob); ct.rotate(eating ? -0.14 : -0.05);

    // Torse gigantesque en armure de Gardien-Chef (bleu sombre, épaulettes blindées, galons or)
    ct.fillStyle = flash ? '#fff' : '#1c345e'; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath();
    ct.moveTo(-22, -40); ct.lineTo(22, -40); ct.lineTo(17, 2); ct.lineTo(-17, 2); ct.closePath();
    ct.fill(); ct.stroke();
    // Plastron kevlar + ceinture or + badge géant
    ct.fillStyle = '#111e36'; ct.fillRect(-15, -34, 30, 24); ct.strokeRect(-15, -34, 30, 24);
    ct.fillStyle = '#ffd449'; ct.beginPath(); ct.arc(-8, -25, 4.8, 0, Math.PI * 2); ct.fill();
    ct.fillStyle = '#ffd449'; ct.fillRect(-17, -6, 34, 4.5);
    // Grosses épaulettes blindées
    ct.fillStyle = '#2c4c84';
    ct.beginPath(); ct.ellipse(-20, -37, 10, 7, -0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.beginPath(); ct.ellipse(20, -37, 10, 7, 0.2, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // Tête imposante + képi d'officier supérieur (galon doré)
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.3;
    ct.beginPath(); ct.ellipse(-3, -51, 13.5, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#132648';
    ct.beginPath(); ct.moveTo(-17, -59); ct.lineTo(-20, -69); ct.quadraticCurveTo(-3, -75, 14, -69); ct.lineTo(11, -59); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#ffd449'; ct.fillRect(-16, -61.5, 27, 3.2);
    ct.fillStyle = '#0c1018'; ct.fillRect(-23, -59.5, 20, 3.5);
    // Yeux menaçants (brillent en bleu pendant l'invocation)
    [[-10, -52], [-1, -52]].forEach(function(e) {
      ct.fillStyle = summoning ? '#66e8ff' : '#ff4444'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(e[0], e[1], 3.8, 0, Math.PI * 2); ct.fill(); ct.stroke();
    });

    // Bras + MATRAQUE GÉANTE (lève vers le ciel pour invoquer, ou frappe violemment devant lui !)
    ct.save(); ct.translate(6, -32);
    var batonAng = summoning ? 1.15 : (eating ? (-0.75 + Math.sin(t * 2.4) * 0.95) : -0.45);
    ct.rotate(batonAng);
    ct.strokeStyle = this.INK; ct.lineWidth = 13; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(-20, 4); ct.stroke();
    ct.strokeStyle = '#1c345e'; ct.lineWidth = 8.5;
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(-20, 4); ct.stroke();
    // Matraque géante noire à embout acier
    ct.fillStyle = '#141820'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(-24, -46, 9, 54); ct.strokeRect(-24, -46, 9, 54);
    ct.fillStyle = '#b4c4d4'; ct.fillRect(-25, -46, 11, 8); ct.strokeRect(-25, -46, 11, 8);
    ct.fillStyle = '#ffd449'; ct.fillRect(-25, -4, 11, 4);
    ct.restore();

    ct.restore(); ct.restore();
  },


  // ── 8. BRAWLER PRISONNIER (v4.2) : détenu bagarreur avec plateau de cantine en bouclier -> Furie quand brisé ! ──
  _drawBrawlerPrisoner: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var enraged = !!z.enraged;
    var hasTray = (z.shieldHp === undefined) ? true : (z.shieldHp > 0);
    var walk = (t === 0 || eating || dead) ? 0 : Math.sin(t * (enraged ? 1.25 : 0.72));
    var bob = eating ? Math.sin(t * (enraged ? 3.2 : 2.1)) * 2.4 : -Math.abs(walk) * 2.5;
    var skin = flash ? '#ffffff' : (enraged ? '#a2b86e' : '#89ad6e');
    var suit = flash ? '#ffffff' : (enraged ? '#d83814' : '#eb6a18');

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 8); ct.rotate(dp * 1.25); }
    ct.fillStyle = 'rgba(0,0,0,0.32)'; ct.beginPath(); ct.ellipse(0, 1, 18, 4.8, 0, 0, Math.PI * 2); ct.fill();

    // Jambes musclées
    [[-4, walk * 0.36], [4, -walk * 0.36]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -16); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#a8440c'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 2;
      ct.fillRect(-4.2, 0, 8.4, 13); ct.strokeRect(-4.2, 0, 8.4, 13);
      ct.fillStyle = '#221c18'; ct.beginPath(); ct.ellipse(-2, 14, 6.8, 3.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -15 + bob); ct.rotate(enraged ? -0.20 : (eating ? -0.15 : -0.07));

    // Torse débardeur orange déchiré + bandage aux avant-bras
    ct.fillStyle = suit; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(-13, -26, 26, 26); ct.strokeRect(-13, -26, 26, 26);
    ct.fillStyle = '#f2ede0'; ct.fillRect(-10, -25, 20, 4);

    // Tête de bagarreur + cicatrice + bandeau
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.1;
    ct.beginPath(); ct.ellipse(-1, -39, 13.5, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = enraged ? '#ff2424' : '#2a221e';
    ct.fillRect(-14, -46, 26, 4);
    [[-8, -40], [1, -40]].forEach(function(e) {
      ct.fillStyle = enraged ? '#ff3838' : '#fff8e8'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.4;
      ct.beginPath(); ct.arc(e[0], e[1], 4.2, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.fillStyle = '#140808'; ct.beginPath(); ct.arc(e[0] - 1.3, e[1], 1.8, 0, Math.PI * 2); ct.fill();
    });
    ct.strokeStyle = this.INK; ct.lineWidth = 2.5;
    ct.beginPath(); ct.moveTo(-13, -45); ct.lineTo(-4, -43); ct.moveTo(6, -45); ct.lineTo(-3, -43); ct.stroke();

    // Bras musclé avec bandages blancs de bagarreur (frappe rapide en furie !)
    var punch = eating ? Math.sin(t * (enraged ? 4.2 : 2.5)) * 8 : 0;
    ct.strokeStyle = this.INK; ct.lineWidth = 9.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(2, -18); ct.lineTo(-22 - punch * 0.4, -14 + punch * 0.5); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 5.5;
    ct.beginPath(); ct.moveTo(2, -18); ct.lineTo(-22 - punch * 0.4, -14 + punch * 0.5); ct.stroke();
    ct.fillStyle = '#f2f0e6'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.beginPath(); ct.arc(-23 - punch * 0.4, -14 + punch * 0.5, 4.8, 0, Math.PI * 2); ct.fill(); ct.stroke();

    // PLATEAU DE CANTINE MÉTALLIQUE TENU EN BOUCLIER DEVANT LUI (disparaît quand brisé -> Furie !)
    if (hasTray) {
      ct.save(); ct.translate(-21, -22);
      ct.fillStyle = flash ? '#fff' : '#9aa8b6'; ct.strokeStyle = '#1b222a'; ct.lineWidth = 2.2;
      ct.fillRect(-6, -18, 12, 36); ct.strokeRect(-6, -18, 12, 36);
      // Compartiments emboutis du plateau de cantine
      ct.strokeStyle = '#5e6b78'; ct.lineWidth = 1.4;
      ct.strokeRect(-3.5, -14, 7, 10);
      ct.strokeRect(-3.5, -1, 7, 14);
      ct.fillStyle = 'rgba(255,255,255,0.45)'; ct.fillRect(-4, -15, 2, 30);
      ct.restore();
    }
    ct.restore(); ct.restore();
  },

  // ── 9. RIOT ZOMBIE (v4.2) : unité anti-émeute avec lance-grenades flash (étourdit 3s) ──
  _drawRiotZombie: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var firing = (z.shootAnim || 0) > 0;
    var walk = (t === 0 || eating || z.rangedHold || dead) ? 0 : Math.sin(t * 0.70);
    var bob = -Math.abs(walk) * 2.2;
    var skin = flash ? '#ffffff' : '#84a86e';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 14, dp * 8); ct.rotate(dp * 1.25); }
    ct.fillStyle = 'rgba(0,0,0,0.32)'; ct.beginPath(); ct.ellipse(0, 1, 17, 4.6, 0, 0, Math.PI * 2); ct.fill();

    // Pantalon tactique bleu-gris + bottes
    [[-3.8, walk * 0.30], [3.8, -walk * 0.30]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -16); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#1b2b44'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.9;
      ct.fillRect(-4, 0, 8, 13); ct.strokeRect(-4, 0, 8, 13);
      ct.fillStyle = '#10141a'; ct.beginPath(); ct.ellipse(-2, 14, 6.8, 3.2, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -15 + bob); ct.rotate(eating ? -0.14 : -0.05);

    // Gilet tactique garni de grenades flash jaunes/grises
    ct.fillStyle = flash ? '#fff' : '#1e3254'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(-12.5, -26, 25, 26); ct.strokeRect(-12.5, -26, 25, 26);
    ct.fillStyle = '#2d4672'; ct.fillRect(-10, -23, 20, 14);
    // 3 petites grenades flash accrochées sur la poitrine
    [-6, 0, 6].forEach(function(gx) {
      ct.fillStyle = '#ffd844'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.2;
      ct.fillRect(gx - 2, -16, 4, 7); ct.strokeRect(gx - 2, -16, 4, 7);
    });

    // Casque tactique avec visière ambre/orange distinctive
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2;
    ct.beginPath(); ct.ellipse(-1, -39, 13, 13, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#172438';
    ct.beginPath(); ct.arc(-1, -43, 14.5, Math.PI * 0.92, Math.PI * 2.08); ct.closePath(); ct.fill(); ct.stroke();
    ct.fillStyle = '#ffaa28'; ct.strokeStyle = this.INK; ct.lineWidth = 1.6;
    ct.fillRect(-14, -44, 15, 7.5); ct.strokeRect(-14, -44, 15, 7.5);
    ct.fillStyle = 'rgba(255,250,210,0.6)'; ct.fillRect(-12, -42.5, 6, 2.5);

    // Bras + LANCE-GRENADES FLASH épais
    var rec = firing ? 4 : 0;
    ct.strokeStyle = this.INK; ct.lineWidth = 8.5; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(2, -17); ct.lineTo(-18 + rec, -17); ct.stroke();
    ct.strokeStyle = '#1e3254'; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(2, -17); ct.lineTo(-18 + rec, -17); ct.stroke();
    // Corps du lance-grenades
    ct.fillStyle = '#36404c'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.fillRect(-35 + rec, -22, 20, 8.5); ct.strokeRect(-35 + rec, -22, 20, 8.5);
    ct.fillStyle = '#ffd844'; ct.fillRect(-26 + rec, -22, 5, 8.5);
    if (firing) {
      ct.fillStyle = '#ffffff'; ct.beginPath(); ct.arc(-38, -18, 8.5, 0, Math.PI * 2); ct.fill();
      ct.fillStyle = '#ffe866'; ct.beginPath(); ct.arc(-38, -18, 5, 0, Math.PI * 2); ct.fill();
    }

    ct.restore(); ct.restore();
  },

  // ── 10. BOSS THE KINGPIN (v4.2) : Boss final de la Campagne Prison (4800 HP, détenu géant + boulet-massue) ──
  _drawKingpin: function(ct, frame, ratio, z) {
    var t = frame || 0, flash = (z.hitFlash || 0) > 0, dead = !!z.dead, dp = z.deathProgress || 0;
    var eating = !!z.eating;
    var summoning = (z.summonAnim || 0) > 0;
    var wrecking = (z.shootAnim || 0) > 0;
    var walk = (t === 0 || eating || summoning || dead) ? 0 : Math.sin(t * 0.42);
    var bob = -Math.abs(walk) * 3.2;
    var skin = flash ? '#ffffff' : '#7ea664';

    ct.save();
    if (dead) { ct.globalAlpha = Math.max(0, 1 - dp); ct.translate(dp * 18, dp * 14); ct.rotate(dp * 1.1); }
    ct.scale(1.42, 1.42);

    if (summoning) {
      ct.fillStyle = 'rgba(255, 130, 35, 0.34)';
      ct.beginPath(); ct.ellipse(0, -24, 40, 46, 0, 0, Math.PI * 2); ct.fill();
    }
    ct.fillStyle = 'rgba(0,0,0,0.40)'; ct.beginPath(); ct.ellipse(0, 2, 30, 7.5, 0, 0, Math.PI * 2); ct.fill();

    // Grosses jambes pantalon orange déchiré + chaînes aux chevilles
    [[-8, walk * 0.24], [8, -walk * 0.24]].forEach(function(lg) {
      ct.save(); ct.translate(lg[0], -20); ct.rotate(lg[1]);
      ct.fillStyle = flash ? '#fff' : '#b8480c'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 2.2;
      ct.fillRect(-6.5, 0, 13, 16); ct.strokeRect(-6.5, 0, 13, 16);
      ct.fillStyle = '#5c6874'; ct.fillRect(-7, 10, 14, 4); ct.strokeRect(-7, 10, 14, 4);
      ct.fillStyle = '#181412'; ct.beginPath(); ct.ellipse(-3, 17, 9, 4, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
      ct.restore();
    });

    ct.save(); ct.translate(0, -18 + bob); ct.rotate(eating ? -0.15 : -0.06);

    // Torse géant ultra-baraqué : combinaison orange déchirée à la taille + grosses chaînes en bandoulière
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.6;
    ct.beginPath();
    ct.moveTo(-24, -40); ct.quadraticCurveTo(0, -48, 24, -40);
    ct.lineTo(18, 2); ct.lineTo(-18, 2); ct.closePath();
    ct.fill(); ct.stroke();
    // Bas de combinaison orange noué à la taille + bretelle unique
    ct.fillStyle = flash ? '#fff' : '#e86614'; ct.strokeStyle = this.INK; ct.lineWidth = 2.2;
    ct.fillRect(-18, -14, 36, 16); ct.strokeRect(-18, -14, 36, 16);
    ct.beginPath(); ct.moveTo(-16, -14); ct.lineTo(-20, -40); ct.lineTo(-11, -40); ct.lineTo(-8, -14); ct.closePath(); ct.fill(); ct.stroke();
    // Grosses chaînes d'acier croisées sur le torse
    ct.strokeStyle = '#5c6874'; ct.lineWidth = 5;
    ct.beginPath(); ct.moveTo(-18, -36); ct.lineTo(16, -12); ct.moveTo(18, -36); ct.lineTo(-16, -12); ct.stroke();
    ct.strokeStyle = '#aebcc8'; ct.lineWidth = 1.6;
    ct.beginPath(); ct.moveTo(-18, -36); ct.lineTo(16, -12); ct.moveTo(18, -36); ct.lineTo(-16, -12); ct.stroke();

    // Tête balafrée de Caïd + couronne de fortune en barreaux tordus / bandeau rouge
    ct.fillStyle = skin; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.ellipse(-3, -52, 14, 13.5, 0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    // Couronne de caïd dorée/métal sur le crâne
    ct.fillStyle = '#d49a24'; ct.strokeStyle = this.INK; ct.lineWidth = 1.8;
    ct.beginPath();
    ct.moveTo(-14, -62); ct.lineTo(-12, -73); ct.lineTo(-6, -66); ct.lineTo(-2, -75); ct.lineTo(3, -66); ct.lineTo(9, -73); ct.lineTo(11, -62);
    ct.closePath(); ct.fill(); ct.stroke();
    // Yeux enragés orange/rouge + grosse cicatrice
    [[-10, -53], [-1, -53]].forEach(function(e) {
      ct.fillStyle = summoning ? '#ffaa28' : '#ff3224'; ct.strokeStyle = ZombieArt.INK; ct.lineWidth = 1.5;
      ct.beginPath(); ct.arc(e[0], e[1], 4.0, 0, Math.PI * 2); ct.fill(); ct.stroke();
    });
    ct.strokeStyle = '#6e1418'; ct.lineWidth = 2;
    ct.beginPath(); ct.moveTo(2, -59); ct.lineTo(6, -46); ct.stroke();

    // Bras massif + GROS BOULET-MASSUE ENCHAÎNÉ (se lève pour invoquer ou balance en avant pour le tir boulet !)
    ct.save(); ct.translate(6, -32);
    var armAng = summoning ? 1.1 : wrecking ? -1.1 : (eating ? (-0.75 + Math.sin(t * 2.4) * 0.95) : -0.40);
    ct.rotate(armAng);
    ct.strokeStyle = this.INK; ct.lineWidth = 14; ct.lineCap = 'round';
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(-20, 4); ct.stroke();
    ct.strokeStyle = skin; ct.lineWidth = 9;
    ct.beginPath(); ct.moveTo(0, 0); ct.lineTo(-20, 4); ct.stroke();
    // Manille de fer + chaîne + énorme boulet de démolition à pointes
    ct.strokeStyle = '#6c7a88'; ct.lineWidth = 4;
    ct.beginPath(); ct.moveTo(-20, 4); ct.lineTo(-22, -26); ct.stroke();
    ct.fillStyle = '#3c4652'; ct.strokeStyle = this.INK; ct.lineWidth = 2.4;
    ct.beginPath(); ct.arc(-22, -36, 12.5, 0, Math.PI * 2); ct.fill(); ct.stroke();
    ct.fillStyle = '#c4d2e0'; ct.beginPath(); ct.arc(-26, -40, 3.2, 0, Math.PI * 2); ct.fill();
    ct.restore();

    ct.restore(); ct.restore();
  },

  drawPreview: function(ct, type, w, h, frame) {
    ct.clearRect(0, 0, w, h);
    var def = Zombies.DATA[type] || Zombies.DATA.basic;
    ct.save();
    var sc = (def.isGargantuar || def.isGuardian || def.isKingpin) ? Math.min(w / 128, h / 145) : Math.min(w / 78, h / 96);
    ct.translate(w / 2 + 4, h * 0.90);
    ct.scale(sc, sc);
    this.draw(ct, type, frame || 0, 1, null);
    ct.restore();
  }
};

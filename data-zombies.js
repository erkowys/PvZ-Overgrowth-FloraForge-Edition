'use strict';
window.OG = window.OG || {};

OG.Zombies = {
  LIST: [
    'basic', 'wave_zombie', 'cone_zombie', 'fat_zombie', 'bucket_zombie',
    'rugby_zombie', 'sorcier_zombie', 'vieux_zombie', 'healer_zombie',
    'sonnambul', 'gargantuar'
  ],

  DATA: {
    basic: {
      id: 'basic', name: 'Zombie', role: 'Attaquant',
      hp: 270, speed: 20, dmg: 15, speedTxt: 'Lente', topPx: 68,
      shirt: '#485d72', hair: '#2a1b10',
      desc: 'Le marcheur classique. Peu menaçant seul, redoutable en vague.'
    },
    wave_zombie: {
      id: 'wave_zombie', name: 'Zombie Vague', role: 'Guideur',
      hp: 270, speed: 40, dmg: 15, speedTxt: 'Très rapide', topPx: 70,
      shirt: '#a82c26', hair: '#1d1008', hasFlag: true,
      desc: 'Génère une aura circulaire dorée (2,2 cases) qui double la vitesse de ses alliés.'
    },
    cone_zombie: {
      id: 'cone_zombie', name: 'Zombie Cône', role: 'Protégé',
      hp: 270, hpt: 300, hptType: 'cone', speed: 20, dmg: 15, speedTxt: 'Normale', topPx: 88,
      shirt: '#485d72', hair: '#2a1b10',
      desc: 'Son cône de chantier absorbe 300 HPT avant d\'exposer sa tête.'
    },
    fat_zombie: {
      id: 'fat_zombie', name: 'Fat Zombie', role: 'Colosse',
      hp: 500, speed: 14, dmg: 50, speedTxt: 'Lente', topPx: 74,
      shirt: '#4c5942', hair: '#160c06', isFat: true,
      desc: 'Massif (500 HP). Change de rangée à chaque colonne franchie pour déjouer tes défenses.'
    },
    bucket_zombie: {
      id: 'bucket_zombie', name: 'Zombie Seau', role: 'Blindé',
      hp: 270, hpt: 700, hptType: 'bucket', speed: 20, dmg: 20, speedTxt: 'Normale', topPx: 84,
      shirt: '#536270', hair: '#1a1a1a',
      desc: '700 HPT de blindage. Quand le seau tombe, ramasse-le pour forger Métal Shooter ou Métal Nut !'
    },
    rugby_zombie: {
      id: 'rugby_zombie', name: 'Zombie Rugby', role: 'Chargeur',
      hp: 300, hpt: 1000, hptType: 'helmet', speed: 44, dmg: 30, speedTxt: 'Sprint', topPx: 80,
      shirt: '#c41e22', hair: '#120a04', isRugby: true,
      desc: 'Charge violente (one-shot les plantes non-tanks). Son casque de 1000 HPT tombe au sol à la destruction.'
    },
    sorcier_zombie: {
      id: 'sorcier_zombie', name: 'Zombie Sorcier', role: 'Invocateur',
      hp: 270, speed: 16, dmg: 45, speedTxt: 'Lente', topPx: 92,
      shirt: '#4e2078', hair: '#1b0430', isSorcier: true,
      desc: 'Lance des boules de feu arcaniques (45 dmg). Invoque 4 zombies hâtés à 70% HP et un bouclier 300 BLC à 30% HP.'
    },
    vieux_zombie: {
      id: 'vieux_zombie', name: 'Vieux Zombie', role: 'Enragé',
      hp: 200, hpt: 300, hptType: 'journal', speed: 14, dmg: 20, speedTxt: 'Lente -> x5', topPx: 70,
      shirt: '#3e3f4c', hair: '#9a9a92', isVieux: true,
      desc: 'Journal 300 HPT. Une fois détruit, il passe en rage x5 et motive un zombie voisin.'
    },
    healer_zombie: {
      id: 'healer_zombie', name: 'Healer Zombie', role: 'Soutien',
      hp: 300, speed: 16, dmg: 20, speedTxt: 'Lente', topPx: 86,
      shirt: '#1f6a34', hair: '#1b0430', isHealer: true,
      desc: 'Réactif : lance des soins (+40 HP) et des flammes vertes (20 dmg). Sous 50% HP active son aura de soin (+10 HP/2s) et à 45% HP un bouclier BLC.'
    },
    sonnambul: {
      id: 'sonnambul', name: 'Sonnambul', role: 'Dormeur',
      hp: 270, speed: 10, dmg: 15, speedTxt: 'Lente -> x5', topPx: 68,
      shirt: '#6d6e92', hair: '#2a1b10', isSonnambul: true,
      desc: 'Somnambule très lent. Au premier dégât reçu, se réveille furieux et fonce à vitesse x5 !'
    },
    gargantuar: {
      id: 'gargantuar', name: 'Gargantuar', role: 'Boss',
      hp: 3000, speed: 6, dmg: 450, speedTxt: 'Lourde', topPx: 112,
      shirt: '#36485e', hair: '#1a0c04', isGargantuar: true,
      desc: 'Boss final des Plaines (3000 HP). Onde de choc Smash (450 dmg) et Phase 2 enragée sous 50% HP.'
    }
  }
};

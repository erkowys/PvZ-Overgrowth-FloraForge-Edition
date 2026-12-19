'use strict';
window.PVZ = window.PVZ || {};

PVZ.Zombies = {
  ORDER: [
    'basic', 'wave_zombie', 'cone_zombie', 'fat_zombie', 'bucket_zombie',
    'rugby_zombie', 'sorcier_zombie', 'vieux_zombie', 'healer_zombie',
    'sonnambul', 'gargantuar'
  ],

  DATA: {
    basic: {
      id: 'basic', name: 'Zombie', role: 'Attaquant',
      hp: 270, speed: 19, dmg: 15, speedLabel: 'Lente',
      hairColor: '#2a1a0a', flagColor: null,
      desc: 'Le zombie de base. Lent et prévisible, mais dangereux en groupe.',
      ability: null,
      bars: { Vie: [270, 500], Vitesse: [40, 100], Danger: [30, 100] }
    },
    wave_zombie: {
      id: 'wave_zombie', name: 'Zombie Vague', role: 'Guideur',
      hp: 270, speed: 42, dmg: 15, speedLabel: 'Très rapide',
      hairColor: '#1a0a00', flagColor: '#ff2020',
      desc: 'Agite son drapeau pour doubler la vitesse des zombies dans un rayon de 4 cases.',
      ability: { name: 'Encouragement', desc: 'Les alliés proches avancent 2x plus vite.' },
      bars: { Vie: [270, 500], Vitesse: [90, 100], Danger: [75, 100] }
    },
    cone_zombie: {
      id: 'cone_zombie', name: 'Zombie Cône', role: 'Protégé',
      hp: 270, hpt: 300, hptType: 'cone', speed: 19, dmg: 15, speedLabel: 'Normale',
      hairColor: '#2a1a0a', isCone: true,
      desc: 'Porte un cône de chantier qui absorbe 300 HPT avant que son corps soit touché.',
      ability: null,
      bars: { Vie: [270, 500], 'HPT Cône': [300, 1000], Danger: [60, 100] }
    },
    fat_zombie: {
      id: 'fat_zombie', name: 'Fat Zombie', role: 'Tanky',
      hp: 500, speed: 14, dmg: 50, speedLabel: 'Lente',
      hairColor: '#180800', isFat: true,
      desc: 'Énorme et résistant (500 HP). Change de rangée aléatoirement pour contourner vos défenses.',
      ability: { name: 'Changement de Ligne', desc: 'Change de rangée à chaque colonne franchie.' },
      bars: { Vie: [500, 500], Vitesse: [30, 100], Danger: [85, 100] }
    },
    bucket_zombie: {
      id: 'bucket_zombie', name: 'Zombie Seau', role: 'Blindé',
      hp: 270, hpt: 700, hptType: 'bucket', speed: 19, dmg: 20, speedLabel: 'Normale',
      hairColor: '#1a1a1a', isBucket: true,
      desc: 'Protégé par un seau en métal (700 HPT). Quand le seau tombe, ramassez-le pour faire évoluer vos plantes !',
      ability: { name: 'Seau Ramassable', desc: 'Drop un Seau au sol une fois détruit.' },
      bars: { Vie: [270, 500], 'HPT Seau': [700, 1000], Danger: [80, 100] }
    },
    rugby_zombie: {
      id: 'rugby_zombie', name: 'Zombie Rugby', role: 'Chargeur',
      hp: 300, hpt: 1000, hptType: 'helmet', speed: 46, dmg: 30, speedLabel: 'Très rapide',
      hairColor: '#0a0800', isRugby: true,
      desc: 'Ultra rapide avec un casque de 1000 HPT. Charge la première plante rencontrée (one-shot les non-tanks).',
      ability: { name: 'Charge & Casque', desc: 'Charge unique destructrice. Le casque tombe à 0 HPT pour créer un Rugby Nut.' },
      bars: { Vie: [300, 500], 'HPT Casque': [1000, 1000], Vitesse: [95, 100], Danger: [92, 100] }
    },
    sorcier_zombie: {
      id: 'sorcier_zombie', name: 'Zombie Sorcier', role: 'Invocateur',
      hp: 270, speed: 16, dmg: 45, speedLabel: 'Lente',
      hairColor: '#1a0030', isSorcier: true,
      desc: 'S\'arrête à distance pour lancer des projectiles magiques (45 dmg). Invoque à 70% HP et crée un bouclier à 30% HP.',
      ability: { name: 'Invocation + Bouclier', desc: '70% HP : invoque 4 zombies hâtés. 30% HP : bouclier 300 BLC.' },
      bars: { Vie: [270, 500], Bouclier: [300, 300], Danger: [88, 100] }
    },
    vieux_zombie: {
      id: 'vieux_zombie', name: 'Vieux Zombie', role: 'Enragé',
      hp: 200, hpt: 300, hptType: 'journal', speed: 14, dmg: 20, speedLabel: 'Lente -> x5',
      hairColor: '#888888', isVieux: true,
      desc: 'Protégé par son journal (300 HPT). Une fois déchiré, il enrage (vitesse x5) et motive un zombie voisin !',
      ability: { name: 'Rage du Journal', desc: 'Journal détruit -> vitesse x5 + booste un zombie proche.' },
      bars: { Vie: [200, 500], 'HPT Journal': [300, 1000], Danger: [82, 100] }
    },
    healer_zombie: {
      id: 'healer_zombie', name: 'Healer Zombie', role: 'Soutien',
      hp: 300, speed: 16, dmg: 20, speedLabel: 'Lente',
      hairColor: '#1a0030', isHealer: true,
      desc: 'Soigne ses alliés (+40 HP), active une aura de soin sous 50% HP et un bouclier BLC à 45% HP.',
      ability: { name: 'Soin & Aura', desc: 'Projectiles de soin + aura (+10 HP/2s) + bouclier égal aux soins prodigués.' },
      bars: { Vie: [300, 500], Danger: [78, 100] }
    },
    sonnambul: {
      id: 'sonnambul', name: 'Sonnambul', role: 'Dormeur',
      hp: 270, speed: 10, dmg: 15, speedLabel: 'Lente -> x5',
      hairColor: '#2a1a0a', isSonnambul: true,
      desc: 'Marche en dormant très lentement. Au premier dégât reçu, il se réveille furieux (vitesse x5) !',
      ability: { name: 'Réveil Furieux', desc: 'Premier dégât : yeux jaunes et vitesse x5.' },
      bars: { Vie: [270, 500], Vitesse: [25, 100], Danger: [72, 100] }
    },
    gargantuar: {
      id: 'gargantuar', name: 'Gargantuar', role: 'Boss',
      hp: 3000, speed: 6, dmg: 450, speedLabel: 'Très lente',
      hairColor: '#1a0800', isGargantuar: true,
      desc: 'Boss final des Plaines (3000 HP). Écrase les plantes en zone (450 dmg) et enrage sous 50% HP.',
      ability: { name: 'SMASH & Phase 2', desc: 'Frappe AoE 450 dmg. Sous 50% HP : vitesse x2 et yeux rouges.' },
      bars: { Vie: [3000, 3000], Danger: [100, 100] }
    }
  }
};

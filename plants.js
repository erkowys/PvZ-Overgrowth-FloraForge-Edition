'use strict';
window.PVZ = window.PVZ || {};

PVZ.Plants = {
  // Plantes de base sélectionnables dans le deck
  BASE_ORDER: [
    'sunflower', 'peashooter', 'strawberry', 'wallnut',
    'cherry_bomb', 'chomper', 'eggplant', 'puf_shroom', 'sun_shroom'
  ],

  DATA: {
    sunflower: {
      id: 'sunflower', name: 'Tournesol', role: 'Producteur',
      cost: 50, hp: 60, dmg: 0, rate: '25 / 6.7s', cooldown: 6000,
      sunInterval: 6700, sunAmount: 25,
      desc: 'Produit du soleil toutes les 6.7 secondes. Indispensable pour financer vos défenses.',
      ability: { name: 'Production Solaire', desc: 'Génère +25 soleils toutes les 6.7s.' },
      bars: { Vie: [60, 400], Coût: [50, 200] }
    },
    peashooter: {
      id: 'peashooter', name: 'Lancepois', role: 'Tireur',
      cost: 100, hp: 100, dmg: 20, rate: '1.5s', cooldown: 7500,
      shootInterval: 1500, projSpeed: 260,
      desc: 'Le soldat de base. Tire des petits pois réguliers sur sa rangée.',
      ability: null,
      bars: { Vie: [100, 400], Dégâts: [20, 60], Coût: [100, 200] }
    },
    strawberry: {
      id: 'strawberry', name: 'Fraise', role: 'DPS Rapide',
      cost: 25, hp: 40, dmg: 7, rate: '0.4s', cooldown: 5000,
      shootInterval: 400, projSpeed: 330,
      desc: 'Tire des fraises à toute vitesse. Fragile mais excellente cadence de tir.',
      ability: { name: 'Rafale', desc: 'Cadence de tir x3.75 par rapport au Lancepois.' },
      bars: { Vie: [40, 400], Dégâts: [7, 60], Coût: [25, 200] }
    },
    wallnut: {
      id: 'wallnut', name: 'Noix', role: 'Tank',
      cost: 50, hp: 400, dmg: 0, rate: '—', cooldown: 15000,
      desc: 'Un mur solide à 400 HP pour bloquer les zombies pendant que vos plantes tirent.',
      ability: null,
      bars: { Vie: [400, 400], Coût: [50, 200] }
    },
    cherry_bomb: {
      id: 'cherry_bomb', name: 'Cherry Bombe', role: 'Explosif',
      cost: 150, hp: 100, dmg: 450, rate: 'Mèche 3s', cooldown: 20000,
      fuseMs: 3000, splashRadiusCells: 2.5,
      desc: 'Explose après 3 secondes et inflige 450 dégâts en zone à tous les zombies proches.',
      ability: { name: 'Explosion AoE', desc: '450 dégâts dans un rayon de 2.5 cases.' },
      bars: { Dégâts: [450, 450], Coût: [150, 200] }
    },
    chomper: {
      id: 'chomper', name: 'Chomper', role: 'Corps à corps',
      cost: 150, hp: 150, dmg: 50, rate: '2.0s', cooldown: 10000,
      shootInterval: 2000, digestMs: 15000,
      desc: 'Mord les zombies au corps à corps (50 dmg). Quand sa jauge atteint 100%, il avale le zombie instantanément.',
      ability: { name: 'Avaler', desc: '+5% jauge par morsure, +20% quand mordu. À 100%, avale le zombie et digère 15s (récupère 70% HP).' },
      bars: { Vie: [150, 400], Dégâts: [50, 60], Coût: [150, 200] }
    },
    eggplant: {
      id: 'eggplant', name: 'Aubergine', role: 'Soigneur',
      cost: 125, hp: 80, dmg: 0, rate: '2.2s', cooldown: 8000,
      healInterval: 2200, healAmount: 25,
      desc: 'Envoie des orbes verts vers la plante alliée la plus blessée pour la soigner (+25 HP).',
      ability: { name: 'Soin à distance', desc: 'Cible automatiquement l\'allié au ratio HP le plus bas.' },
      bars: { Vie: [80, 400], Coût: [125, 200] }
    },
    puf_shroom: {
      id: 'puf_shroom', name: 'Puf-Shroom', role: 'Tireur Gratuit',
      cost: 0, hp: 40, dmg: 15, rate: '1.5s', cooldown: 7000,
      shootInterval: 1500, rangeCells: 4,
      desc: 'Champignon gratuit ! Crache un nuage de 6 bulles violettes (15 dmg/bulle) à portée courte (4 cases).',
      ability: { name: 'Gaz Violet', desc: 'Coût 0 soleil, portée de 4 cases.' },
      bars: { Vie: [40, 400], Dégâts: [15, 60], Coût: [0, 200] }
    },
    sun_shroom: {
      id: 'sun_shroom', name: 'Sun-Shroom', role: 'Producteur Évolutif',
      cost: 25, hp: 35, dmg: 0, rate: '25 -> 50 / 6.7s', cooldown: 6000,
      sunInterval: 6700, growMs: 30000,
      desc: 'Phase 1 : +25 soleils. Après 30 secondes, grandit en Phase 2 : 100 HP et +50 soleils par cycle !',
      ability: { name: 'Croissance', desc: 'Passe en Phase 2 après 30s (HP 100, production doublée).' },
      bars: { Vie: [35, 400], Coût: [25, 200] }
    },

    // ── TRANSFORMATIONS (Améliorations, Évolutions, Fragments) ──
    repeater: {
      id: 'repeater', name: 'Repeater', role: 'Amélioration',
      cost: 200, hp: 150, dmg: 20, rate: '2x / 1.5s', cooldown: 8000,
      shootInterval: 1500, projSpeed: 260, isTransformed: true,
      desc: 'Double tête, double salve ! Tire 2 pois par salve.',
      ability: { name: 'Double Salve', desc: '45% de chance de faire tomber un Fragment Pois lors du craft.' }
    },
    double_sunflower: {
      id: 'double_sunflower', name: 'Double Sunflower', role: 'Amélioration',
      cost: 100, hp: 90, dmg: 0, rate: '50 / 6.7s', cooldown: 6000,
      sunInterval: 6700, sunAmount: 25, isTransformed: true,
      desc: 'Deux têtes pour deux fois plus de soleils !',
      ability: { name: 'Double Soleil', desc: 'Produit 2 soleils (50 total) par cycle.' }
    },
    metal_shooter: {
      id: 'metal_shooter', name: 'Métal Shooter', role: 'Évolution',
      cost: 150, hp: 200, dmg: 55, rate: '1.8s', cooldown: 8000,
      shootInterval: 1800, projSpeed: 280, isTransformed: true,
      desc: 'Lancepois blindé par un seau. Balles lourdes (55 dmg) et coup de tête défensif.',
      ability: { name: 'Coup de Tête', desc: 'Repousse le premier zombie proche de 3 cases (1 fois).' }
    },
    metal_nut: {
      id: 'metal_nut', name: 'Métal Nut', role: 'Évolution',
      cost: 100, hp: 1000, dmg: 0, rate: '—', cooldown: 15000,
      isTransformed: true, isTank: true,
      desc: 'Noix recouverte d\'acier. 1000 HP pour stopper les pires assauts.',
      ability: { name: 'Blindage Acier', desc: '1000 HP, encaisse les charges.' }
    },
    rugby_nut: {
      id: 'rugby_nut', name: 'Rugby Nut', role: 'Évolution',
      cost: 100, hp: 500, helmetHpT: 1000, dmg: 100, rate: '—', cooldown: 15000,
      isTransformed: true, isTank: true,
      desc: 'Noix équipée d\'un casque rugby (500 HP + 1000 HPT).',
      ability: { name: 'Casque Projectile', desc: 'Quand le HPT tombe à 0, lance son casque sur toute la rangée (100 dmg perforants).' }
    },
    sun_shooter: {
      id: 'sun_shooter', name: 'Sun Shooter', role: 'Fusion Fragment',
      cost: 150, hp: 120, dmg: 25, rate: '1.5s + 25/6.7s', cooldown: 8000,
      shootInterval: 1500, projSpeed: 260, sunInterval: 6700, isTransformed: true,
      desc: 'Hybride Tournesol + Lancepois ! Tire des mini-soleils (25 dmg) tout en produisant du soleil.',
      ability: { name: 'Hybride Solaire', desc: 'Tire des mini-soleils (25 dmg) et génère +25 soleils toutes les 6.7s.' }
    }
  },

  // Recettes d'amélioration (Plante A posée sur Plante B)
  UPGRADES: {
    peashooter: [{
      id: 'repeater',
      name: 'Repeater',
      craft: { a: 'peashooter', b: 'peashooter' },
      req: 'Placez un Lancepois sur un autre Lancepois.',
      desc: 'Double tête, double puissance ! 45% de chance de faire tomber un Fragment Pois.',
      stats: { hp: 150, dmg: '2x20', rate: '1.5s' },
      ability: 'Tire 2 pois par salve + drop Fragment Pois (45%).',
      powerLevel: 1, maxPower: 6
    }],
    sunflower: [{
      id: 'double_sunflower',
      name: 'Double Sunflower',
      craft: { a: 'sunflower', b: 'sunflower' },
      req: 'Placez un Tournesol sur un autre Tournesol.',
      desc: 'Deux têtes pour doubler votre économie solaire.',
      stats: { hp: 90, dmg: 0, rate: '50 / 6.7s' },
      ability: 'Produit 50 soleils par cycle.',
      powerLevel: 1, maxPower: 6
    }]
  },

  // Évolutions par objet ramassé au sol (Seau, Casque, Fragment)
  EVOLUTIONS: {
    peashooter: [{
      id: 'metal_shooter',
      name: 'Métal Shooter',
      triggerItem: 'bucket',
      chance: 1.0,
      req: 'Ramassez un Seau (Zombie Seau) et posez-le sur un Lancepois.',
      desc: 'Le Lancepois revêt une armure métallique. Balles lourdes + coup de tête.',
      stats: { hp: 200, dmg: 55, rate: '1.8s' },
      ability: 'Coup de Tête : repousse un zombie proche de 3 cases (1 fois).',
      powerLevel: 2, maxPower: 6
    }],
    wallnut: [
      {
        id: 'metal_nut',
        name: 'Métal Nut',
        triggerItem: 'bucket',
        chance: 1.0,
        req: 'Posez un Seau sur une Noix.',
        desc: 'Armure intégrale en acier : 1000 HP.',
        stats: { hp: 1000, dmg: 0, rate: '—' },
        ability: 'Mur ultra-blindé à 1000 HP.',
        powerLevel: 1, maxPower: 6
      },
      {
        id: 'rugby_nut',
        name: 'Rugby Nut',
        triggerItem: 'helmet',
        chance: 0.40,
        req: 'Posez un Casque Rugby sur une Noix (40% de réussite).',
        desc: 'Noix avec casque de rugby : 500 HP + 1000 HPT.',
        stats: { hp: '500 + 1000 HPT', dmg: 100, rate: '—' },
        ability: 'Quand HPT = 0, lance le casque qui traverse toute la rangée (100 dmg).',
        powerLevel: 2, maxPower: 6
      }
    ],
    sunflower: [{
      id: 'sun_shooter',
      name: 'Sun Shooter',
      triggerItem: 'pea_fragment',
      chance: 1.0,
      req: 'Posez un Fragment Pois (drop 45% au craft Repeater) sur un Tournesol.',
      desc: 'Hybride Tournesol + Lancepois ! Attaque et produit du soleil.',
      stats: { hp: 120, dmg: 25, rate: '1.5s + 25/6.7s' },
      ability: 'Tire des mini-soleils (25 dmg) et génère +25 soleils/6.7s.',
      powerLevel: 2, maxPower: 6
    }]
  },

  findUpgrade: function(typeA, typeB) {
    var keys = Object.keys(this.UPGRADES);
    for (var i = 0; i < keys.length; i++) {
      var list = this.UPGRADES[keys[i]];
      for (var j = 0; j < list.length; j++) {
        var u = list[j];
        if ((u.craft.a === typeA && u.craft.b === typeB) || (u.craft.a === typeB && u.craft.b === typeA)) {
          return u;
        }
      }
    }
    return null;
  },

  findEvolution: function(plantType, itemType) {
    var list = this.EVOLUTIONS[plantType];
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].triggerItem === itemType) return list[i];
    }
    return null;
  }
};

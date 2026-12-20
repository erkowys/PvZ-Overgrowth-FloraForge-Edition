'use strict';
window.OG = window.OG || {};

OG.Plants = {
  BASE_LIST: [
    'sunflower', 'peashooter', 'strawberry', 'wallnut',
    'cherry_bomb', 'chomper', 'eggplant', 'puf_shroom', 'sun_shroom'
  ],

  DATA: {
    sunflower: {
      id: 'sunflower', name: 'Tournesol', role: 'Producteur',
      cost: 50, hp: 60, dmg: 0, rate: '25 / 6.7s', cooldown: 6000,
      sunInterval: 6700, sunAmount: 25, topPx: 66,
      ability: { name: 'Production de Soleil', desc: 'Génère +25 soleils automatiquement toutes les 6.7 secondes.' },
      desc: 'Source principale de soleil. Fusionne avec un autre Tournesol ou un Fragment Pois.'
    },
    peashooter: {
      id: 'peashooter', name: 'Lancepois', role: 'Tireur',
      cost: 100, hp: 100, dmg: 20, rate: '1.5s', cooldown: 7500,
      shootInterval: 1500, projSpeed: 310, topPx: 64,
      ability: null,
      desc: 'Tire des pois précis sur sa rangée. Base polyvalente pour les fusions et armures.'
    },
    strawberry: {
      id: 'strawberry', name: 'Fraise', role: 'Rafale DPS',
      cost: 25, hp: 45, dmg: 7, rate: '0.4s', cooldown: 5000,
      shootInterval: 400, projSpeed: 360, topPx: 62,
      ability: { name: 'Rafale', desc: 'Cadence de tir x3.75 comparée au Lancepois.' },
      desc: 'Cadence de tir extrême à très faible coût. Idéale pour dépouiller les armures rapidement.'
    },
    wallnut: {
      id: 'wallnut', name: 'Noix', role: 'Tank',
      cost: 50, hp: 400, dmg: 0, rate: '—', cooldown: 15000, isTank: true, topPx: 54,
      ability: null,
      desc: 'Rempart solide (400 HP). Peut revêtir un Seau ou un Casque Rugby pour évoluer.'
    },
    cherry_bomb: {
      id: 'cherry_bomb', name: 'Cherry Bombe', role: 'Explosif',
      cost: 150, hp: 100, dmg: 450, rate: 'Mèche 3s', cooldown: 20000,
      fuseMs: 3000, splashCells: 2.5, topPx: 46,
      ability: { name: 'Explosion', desc: '450 dégâts en zone dans un rayon de 2.5 cases après 3 secondes. Se détruit à l\'explosion.' },
      desc: 'Détonne après 3 secondes en infligeant 450 dégâts de zone.'
    },
    chomper: {
      id: 'chomper', name: 'Chomper', role: 'Mêlée',
      cost: 150, hp: 160, dmg: 50, rate: '2.0s', cooldown: 10000,
      shootInterval: 2000, digestMs: 15000, topPx: 86,
      ability: { name: 'Avaler', desc: 'Jauge pleine (100%) = dévore instantanément le zombie le plus proche. Récupère 70% HP après 15s de digestion.' },
      desc: 'Mord au corps à corps (50 dmg) et charge sa jauge. À 100%, avale le zombie instantanément.'
    },
    eggplant: {
      id: 'eggplant', name: 'Aubergine', role: 'Soigneur',
      cost: 125, hp: 85, dmg: 0, rate: '2.2s', cooldown: 8000,
      healInterval: 2200, healAmount: 25, topPx: 66,
      ability: { name: 'Soin à distance', desc: 'Cible automatiquement la plante alliée la plus blessée et lui envoie un gros orbe curatif (+25 HP à l\'impact).' },
      desc: 'Lance un gros orbe curatif à la vitesse d\'un pois : soigne +25 HP à l\'impact.'
    },
    puf_shroom: {
      id: 'puf_shroom', name: 'Puf-Shroom', role: 'Gratuit',
      cost: 0, hp: 45, dmg: 15, rate: '1.5s', cooldown: 7000,
      shootInterval: 1500, rangeCells: 3.5, topPx: 48,
      ability: { name: 'Gaz Toxique', desc: 'Coût 0 soleil. Envoie un nuage de gaz toxique violet à courte portée (3.5 cases) qui traverse les zombies (15 dmg).' },
      desc: 'Champignon gratuit ! Envoie un nuage de gaz toxique violet à courte portée.'
    },
    sun_shroom: {
      id: 'sun_shroom', name: 'Sun-Shroom', role: 'Évolutif',
      cost: 25, hp: 40, dmg: 0, rate: '25 -> 50', cooldown: 6000,
      sunInterval: 6700, growMs: 30000, topPx: 46,
      ability: { name: 'Croissance', desc: 'Après 30s sur le terrain, passe en Phase 2 : 100 HP et production solaire doublée (+50 soleils/cycle).' },
      desc: 'Produit +25 soleils puis grandit après 30s (100 HP et +50 soleils par cycle).'
    },
    repeater: {
      id: 'repeater', name: 'Repeater', role: 'Amélioration',
      cost: 200, hp: 150, dmg: 20, rate: '2x / 1.5s', cooldown: 8000,
      shootInterval: 1500, projSpeed: 310, transformed: true, topPx: 76,
      ability: { name: 'Double Salve', desc: 'Tire 2 pois par salve. 45% de chance de faire tomber un Fragment Pois lors du craft.' },
      desc: 'Double tête, double salve. 45% de chance de faire apparaître un Fragment Pois au craft.'
    },
    double_sunflower: {
      id: 'double_sunflower', name: 'Double Sunflower', role: 'Amélioration',
      cost: 100, hp: 95, dmg: 0, rate: '50 / 6.7s', cooldown: 6000,
      sunInterval: 6700, transformed: true, topPx: 68,
      ability: { name: 'Double Récolte', desc: 'Produit 50 soleils par cycle sur une seule case.' },
      desc: 'Deux têtes jumelles qui doublent la récolte de soleils sur une seule case.'
    },
    metal_shooter: {
      id: 'metal_shooter', name: 'Métal Shooter', role: 'Évolution',
      cost: 150, hp: 220, dmg: 55, rate: '1.8s', cooldown: 8000,
      shootInterval: 1800, projSpeed: 320, transformed: true, topPx: 78,
      ability: { name: 'Coup de Tête', desc: 'Repousse le premier zombie proche de 3 cases (utilisable 1 fois).' },
      desc: 'Blindé par un Seau. Tire des boulets lourds (55 dmg) et repousse le premier zombie proche.'
    },
    metal_nut: {
      id: 'metal_nut', name: 'Métal Nut', role: 'Évolution',
      cost: 100, hp: 1000, dmg: 0, rate: '—', cooldown: 15000,
      transformed: true, isTank: true, topPx: 56,
      ability: { name: 'Armure Acier', desc: '1000 HP de résistance pure contre les charges.' },
      desc: 'Forteresse d\'acier à 1000 HP.'
    },
    rugby_nut: {
      id: 'rugby_nut', name: 'Rugby Nut', role: 'Évolution',
      cost: 100, hp: 500, helmetHpT: 1000, dmg: 100, rate: '—', cooldown: 15000,
      transformed: true, isTank: true, topPx: 66,
      ability: { name: 'Casque Projectile', desc: 'Quand le HPT du casque tombe à 0, lance le casque sur toute la rangée (100 dmg perforants).' },
      desc: '500 HP + 1000 HPT. À la rupture du casque, le projette sur toute la rangée (100 dmg).'
    },
    sun_shooter: {
      id: 'sun_shooter', name: 'Sun Shooter', role: 'Fusion Fragment',
      cost: 150, hp: 125, dmg: 25, rate: '1.5s + 25/6.7s', cooldown: 8000,
      shootInterval: 1500, projSpeed: 310, sunInterval: 6700, transformed: true, topPx: 76,
      ability: { name: 'Hybride Solaire', desc: 'Tire des mini-soleils (25 dmg) tout en produisant +25 soleils toutes les 6.7s.' },
      desc: 'Hybride lumineux : tire des mini-soleils (25 dmg) tout en produisant du soleil.'
    }
  },

  RECIPES: [
    { kind: 'upgrade', base: 'peashooter', withPlant: 'peashooter', result: 'repeater', chance: 1.0,
      note: '45% de drop d\'un Fragment Pois au craft' },
    { kind: 'upgrade', base: 'sunflower', withPlant: 'sunflower', result: 'double_sunflower', chance: 1.0,
      note: 'Double production solaire sur une case' },
    { kind: 'evo', base: 'peashooter', withItem: 'bucket', result: 'metal_shooter', chance: 1.0,
      note: 'Seau lâché par le Zombie Seau' },
    { kind: 'evo', base: 'wallnut', withItem: 'bucket', result: 'metal_nut', chance: 1.0,
      note: 'Seau lâché par le Zombie Seau' },
    { kind: 'evo', base: 'wallnut', withItem: 'helmet', result: 'rugby_nut', chance: 0.40,
      note: 'Casque Rugby (40% de réussite)' },
    { kind: 'evo', base: 'sunflower', withItem: 'pea_fragment', result: 'sun_shooter', chance: 1.0,
      note: 'Fragment Pois (craft Repeater)' }
  ],

  findPlantRecipe: function(existingType, selectedType) {
    return this.RECIPES.find(function(r) {
      return r.kind === 'upgrade' &&
        ((r.base === existingType && r.withPlant === selectedType) ||
         (r.base === selectedType && r.withPlant === existingType));
    }) || null;
  },

  findItemRecipe: function(existingType, itemType) {
    return this.RECIPES.find(function(r) {
      return r.kind === 'evo' && r.base === existingType && r.withItem === itemType;
    }) || null;
  },

  getRecipesFor: function(plantId) {
    return this.RECIPES.filter(function(r) {
      return r.base === plantId || r.withPlant === plantId;
    });
  }
};

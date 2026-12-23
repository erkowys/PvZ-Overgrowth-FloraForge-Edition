export const Plants = {
  BASE_LIST: [
    'sunflower', 'peashooter', 'strawberry', 'wallnut',
    'cherry_bomb', 'chomper', 'eggplant', 'puf_shroom', 'sun_shroom'
  ],

  EVENT_LIST: [
    'prisoner_shooter', 'guard_nut', 'cappuccino', 'sheriff_shooter'
  ],

  DATA: {
    sunflower: {
      id: 'sunflower', name: 'Sunflower', role: 'Producteur',
      cost: 50, hp: 60, dmg: 0, rate: '25 / 9.2s', cooldown: 6000,
      sunInterval: 9200, sunAmount: 25, topPx: 66,
      ability: { name: 'Production de Soleil', desc: 'Génère +25 soleils automatiquement toutes les 9.2 secondes.' },
      desc: 'Source principale de soleil. Fusionne avec Tournesol, Aubergine ou Fragment Pois.'
    },
    peashooter: {
      id: 'peashooter', name: 'Peashooter', role: 'Tireur',
      cost: 100, hp: 100, dmg: 20, rate: '2.35s', cooldown: 7500,
      shootInterval: 2350, projSpeed: 310, topPx: 64,
      ability: null,
      desc: 'Tire des pois précis sur sa rangée (2.35s). Base polyvalente pour les fusions et armures.'
    },
    strawberry: {
      id: 'strawberry', name: 'Strawberry', role: 'Rafale DPS',
      cost: 25, hp: 45, dmg: 7, rate: '0.85s', cooldown: 5000,
      shootInterval: 850, projSpeed: 360, topPx: 62,
      ability: { name: 'Rafale', desc: 'Cadence rapide (0.85s) à faible coût. Fusionne avec Puff-Shroom pour créer Toxic Berry.' },
      desc: 'Cadence rapide à très faible coût. Fusionne avec Puff-Shroom (Toxic Berry) ou Fragment de Pois (Grenade Shooter).'
    },
    wallnut: {
      id: 'wallnut', name: 'Wall-Nut', role: 'Tank',
      cost: 50, hp: 400, dmg: 0, rate: '—', cooldown: 15000, isTank: true, topPx: 54,
      ability: null,
      desc: 'Rempart solide (400 HP). Peut revêtir un Seau ou un Casque Rugby pour évoluer.'
    },
    cherry_bomb: {
      id: 'cherry_bomb', name: 'Cherry Bomb', role: 'Explosif',
      cost: 150, hp: 100, dmg: 450, rate: 'Mèche 3s', cooldown: 20000,
      fuseMs: 3000, splashCells: 2.5, topPx: 46,
      ability: { name: 'Explosion', desc: '450 dégâts en zone dans un rayon de 2.5 cases après 3 secondes. Se détruit à l\'explosion.' },
      desc: 'Détonne après 3 secondes en infligeant 450 dégâts de zone.'
    },
    chomper: {
      id: 'chomper', name: 'Chomper', role: 'Mêlée',
      cost: 150, hp: 160, dmg: 50, rate: '2.4s', cooldown: 10000,
      shootInterval: 2400, digestMs: 15000, topPx: 86,
      ability: { name: 'Avaler', desc: 'Jauge pleine (100%) = dévore instantanément le zombie le plus proche (digestion 15s). Peut équiper un Seau !' },
      desc: 'Mord au corps à corps (50 dmg) et charge sa jauge. Évolue avec un Seau (Iron Chomper) ou un Fragment de Pois (Carnivore Shooter).'
    },
    eggplant: {
      id: 'eggplant', name: 'Eggplant', role: 'Soigneur',
      cost: 125, hp: 85, dmg: 0, rate: '2.2s', cooldown: 8000,
      healInterval: 2200, healAmount: 25, topPx: 66,
      ability: { name: 'Soin à distance', desc: 'Lance un gros orbe curatif (+25 HP à l\'impact) vers l\'allié le plus blessé. Fusionne avec Tournesol.' },
      desc: 'Lance un gros orbe curatif. Fusionne avec Tournesol (Solar Lotus) ou Fragment de Pois (Healer Shooter).'
    },
    puf_shroom: {
      id: 'puf_shroom', name: 'Puff-Shroom', role: 'Gratuit',
      cost: 0, hp: 45, dmg: 15, rate: '1.9s', cooldown: 7000,
      shootInterval: 1900, rangeCells: 3.5, topPx: 48,
      ability: { name: 'Gaz Toxique', desc: 'Coût 0 soleil. Nuage de gaz toxique violet (3.5 cases, 15 dmg perforants). Fusionne avec Fraise.' },
      desc: 'Champignon gratuit ! Envoie un nuage de gaz toxique violet à courte portée.'
    },
    sun_shroom: {
      id: 'sun_shroom', name: 'Sun-Shroom', role: 'Évolutif',
      cost: 25, hp: 40, dmg: 0, rate: '15 -> 27', cooldown: 6000,
      sunInterval: 9800, growMs: 30000, topPx: 46,
      ability: { name: 'Croissance', desc: 'Phase 1 : +15 soleils / 9.8s. Après 30s (Phase 2) : 100 HP et +27 soleils / 9.2s (+8% vs Sunflower).' },
      desc: 'Économique (25 soleils) : commence faible (+15) puis surpasse légèrement le Tournesol (+27) en forme finale.'
    },

    // ── FUSIONS & EVOLUTIONS ──
    repeater: {
      id: 'repeater', name: 'Repeater', role: 'Amélioration',
      cost: 200, hp: 150, dmg: 20, rate: '2x / 2.35s', cooldown: 8000,
      shootInterval: 2350, projSpeed: 310, transformed: true, topPx: 76,
      ability: { name: 'Double Salve', desc: 'Tire 2 pois par salve (2.35s). 45% de chance de faire tomber un Fragment Pois lors du craft.' },
      desc: 'Double tête, double salve. 45% de chance de faire apparaître un Fragment Pois au craft.'
    },
    double_sunflower: {
      id: 'double_sunflower', name: 'Double Sunflower', role: 'Amélioration',
      cost: 100, hp: 95, dmg: 0, rate: '50 / 9.2s', cooldown: 6000,
      sunInterval: 9200, transformed: true, topPx: 68,
      ability: { name: 'Double Récolte', desc: 'Produit 50 soleils par cycle sur une seule case.' },
      desc: 'Deux têtes jumelles qui doublent la récolte de soleils sur une seule case.'
    },
    metal_shooter: {
      id: 'metal_shooter', name: 'Metal Shooter', role: 'Évolution',
      cost: 150, hp: 220, dmg: 55, rate: '2.5s', cooldown: 8000,
      shootInterval: 2500, projSpeed: 320, transformed: true, topPx: 78,
      ability: { name: 'Coup de Tête', desc: 'Repousse le premier zombie proche de 3 cases (utilisable 1 fois).' },
      desc: 'Blindé par un Seau. Tire des boulets lourds (55 dmg) et repousse le premier zombie proche.'
    },
    metal_nut: {
      id: 'metal_nut', name: 'Metal Nut', role: 'Évolution',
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
      cost: 150, hp: 125, dmg: 25, rate: '2.35s + 25/9.2s', cooldown: 8000,
      shootInterval: 2350, projSpeed: 310, sunInterval: 9200, transformed: true, topPx: 76,
      ability: { name: 'Hybride Solaire', desc: 'Tire des mini-soleils (25 dmg) tout en produisant +25 soleils toutes les 9.2s.' },
      desc: 'Hybride lumineux : tire des mini-soleils (25 dmg) tout en produisant du soleil.'
    },
    // 3 NOUVELLES FUSIONS v2.0
    iron_chomper: {
      id: 'iron_chomper', name: 'Iron Chomper', role: 'Évolution v2.5',
      cost: 200, hp: 350, dmg: 80, rate: '2.2s (Zone)', cooldown: 10000,
      shootInterval: 2200, digestMs: 10000, transformed: true, isTank: true, topPx: 90,
      ability: { name: 'Mâchoire d\'Acier (Zone)', desc: '350 HP blindés. Sa morsure rouge géante touche TOUS les zombies devant lui en même temps (80 dmg), puis avale 1 zombie (digestion 10s).' },
      desc: 'Chomper blindé d\'acier (350 HP). Morsures de zone sur tous les zombies devant lui (80 dmg), avale 1 cible et digère en 10s.'
    },
    toxic_berry: {
      id: 'toxic_berry', name: 'Toxic Berry', role: 'Fusion v2.5',
      cost: 75, hp: 115, dmg: 18, rate: '0.75s + Poison', cooldown: 6000,
      shootInterval: 750, rangeCells: 5.5, transformed: true, topPx: 66,
      ability: { name: 'Gaz & Poison Toxique', desc: 'Rafale rapide (0.75s, 18 dmg) sur 5.5 cases qui traverse les ennemis et applique un Poison drainant 10 HP/s pendant 4s !' },
      desc: 'Hybride Fraise + Puff-Shroom (115 HP) : nuages perforants (18 dmg) + poison qui draine 10 HP/s pendant 4s.'
    },
    solar_lotus: {
      id: 'solar_lotus', name: 'Solar Lotus', role: 'Fusion v2.0',
      cost: 175, hp: 120, dmg: 0, rate: '25 + Soin Zone', cooldown: 8000,
      sunInterval: 9200, healInterval: 3000, healAmount: 18, transformed: true, topPx: 70,
      ability: { name: 'Aura Solaire', desc: 'Produit +25 soleils / 9.2s ET soigne toutes les plantes alliées par ondes de soin (+18 HP / 3.0s).' },
      desc: 'Hybride Aubergine + Tournesol : source d\'énergie et sanctuaire de régénération de zone.'
    },
    // 3 NOUVELLES FUSIONS FRAGMENT DE POIS (v3.0 — The Fragment Update)
    grenade_shooter: {
      id: 'grenade_shooter', name: 'Grenade Shooter', role: 'Fusion Fragment v3.0',
      cost: 125, hp: 120, dmg: 28, splashDmg: 18, splashCells: 1.4, rate: '1.9s (Zone)', cooldown: 8000,
      shootInterval: 1900, projSpeed: 295, transformed: true, topPx: 72,
      ability: { name: 'Grenade Explosive', desc: 'Lance des grenades fusionnées : 28 dmg à l\'impact + 18 dmg de zone dans un rayon de 1.4 case.' },
      desc: 'Fusion rare (Strawberry + Fragment de Pois) : lance des projectiles explosifs à effet de zone.'
    },
    healer_shooter: {
      id: 'healer_shooter', name: 'Healer Shooter', role: 'Fusion Fragment v3.0',
      cost: 175, hp: 130, dmg: 18, healSplash: 22, healCells: 1.6, rate: '2.2s + Soin Zone', cooldown: 8000,
      shootInterval: 2200, projSpeed: 300, transformed: true, topPx: 74,
      ability: { name: 'Tir Curatif de Zone', desc: 'Chaque tir inflige 18 dmg au zombie touché et crée une zone de soin (1.6 case) qui rend +22 HP aux plantes alliées autour de l\'impact.' },
      desc: 'Fusion rare (Eggplant + Fragment de Pois) : chaque boule de soin qui touche un ennemi soigne les plantes alliées proches !'
    },
    carnivore_shooter: {
      id: 'carnivore_shooter', name: 'Carnivore Shooter', role: 'Fusion Fragment v3.0',
      cost: 200, hp: 200, dmg: 50, peaDmg: 20, rate: 'Pois 3.2s + Mêlée 2.4s', cooldown: 10000,
      shootInterval: 2400, peaInterval: 3200, projSpeed: 305, digestMs: 15000, transformed: true, topPx: 88,
      ability: { name: 'Tir & Mâchoire', desc: 'Tire des petits pois normaux (20 dmg / 3.2s) à distance tout en conservant la morsure (50 dmg), la jauge d\'avalement et la digestion (15s) du Chomper.' },
      desc: 'Fusion rare (Chomper + Fragment de Pois) : hybride distance et mêlée qui tire des pois et avale les zombies.'
    },

    // ── PLANTES EVENT PRISON & CAMPAGNE POLICE (v4.0) ──
    prisoner_shooter: {
      id: 'prisoner_shooter', name: 'Prisoner Shooter', role: 'Event Prison',
      cost: 100, hp: 110, dmg: 20, chargedDmg: 60, rate: '2.3s (5e tir = 60)', cooldown: 7500,
      shootInterval: 2300, projSpeed: 315, topPx: 68,
      isEventPlant: true, eventCamp: 'prison', shopCurrency: 'prison', shopPrice: 300, unlockAtLevel: 1,
      ability: { name: 'Boulet Enchaîné', desc: 'Tire des pois vert foncé (20 dmg). Tous les 5 tirs, lance son gros boulet métallique qui inflige 3× les dégâts (60 dmg).' },
      desc: 'Un vétéran balafré vert foncé enchaîné à un lourd boulet métallique. Redoutable tous les 5 tirs.'
    },
    guard_nut: {
      id: 'guard_nut', name: 'Guard Nut', role: 'Tank Event Prison',
      cost: 125, hp: 900, dmg: 0, rate: '—', cooldown: 20000, isTank: true, topPx: 66,
      isEventPlant: true, eventCamp: 'prison', shopCurrency: 'prison', shopPrice: 150, unlockAtLevel: 3,
      ability: { name: 'Rempart Blindé', desc: 'Version policière renforcée de la Noix : 900 HP pour 125 soleils, idéale pour bloquer les Chained Zombies, The Kingpin et le Guardian.' },
      desc: 'Noix en uniforme de gardien de prison avec képi et gilet pare-balles. Coût rééquilibré (125 soleils, 900 HP).'
    },
    cappuccino: {
      id: 'cappuccino', name: 'Cappuccino', role: 'Mêlée Campagne Police',
      cost: 100, hp: 90, shieldHp: 260, dmg: 28, rate: '1.35s (Recul)', cooldown: 9000,
      shootInterval: 1350, isTank: true, topPx: 66,
      isEventPlant: true, eventCamp: 'police', shopCurrency: 'police', shopPrice: 200, unlockAtLevel: 1,
      ability: { name: 'Matraque & Bouclier', desc: 'Grain de café policier au corps à corps : chaque coup de matraque (28 dmg) repousse les ennemis. Dispose d\'un bouclier en bois (260 BLC) à détruire avant sa vie.' },
      desc: 'Grain de café coiffé d\'un képi, armé d\'une matraque et d\'un bouclier en bois. Repousse les zombies à chaque frappe.'
    },
    sheriff_shooter: {
      id: 'sheriff_shooter', name: 'Sheriff Shooter', role: 'Tireur Campagne Police',
      cost: 175, hp: 120, dmg: 42, rate: '6 balles + 3.4s reload', cooldown: 10000,
      shootInterval: 720, magSize: 6, reloadMs: 3400, projSpeed: 460, longRange: true, topPx: 74,
      isEventPlant: true, eventCamp: 'police', shopCurrency: 'police', shopPrice: 250, unlockAtLevel: 1,
      ability: { name: 'Barillet 6 Coups', desc: 'Tire 6 balles de revolver à 42 dmg chacune (0.72s) avec une portée supérieure au Peashooter, puis recharge son barillet pendant 3.4 secondes.' },
      desc: 'Tireur d\'élite fusionné avec un revolver. Salve de 6 balles puissantes (42 dmg) suivie d\'un vrai temps de rechargement (3.4s).'
    }
  },

  RECIPES: [
    { kind: 'upgrade', base: 'peashooter', withPlant: 'peashooter', result: 'repeater', chance: 1.0,
      note: '45% de drop d\'un Fragment Pois au craft' },
    { kind: 'upgrade', base: 'sunflower', withPlant: 'sunflower', result: 'double_sunflower', chance: 1.0,
      note: 'Double production solaire sur une case' },
    { kind: 'upgrade', base: 'strawberry', withPlant: 'puf_shroom', result: 'toxic_berry', chance: 1.0,
      note: '18 dmg perforants + Poison 10 HP/s (4s)' },
    { kind: 'upgrade', base: 'sunflower', withPlant: 'eggplant', result: 'solar_lotus', chance: 1.0,
      note: 'NOUVEAU v2.0 : Soleil + Soin de zone autour de lui' },
    { kind: 'evo', base: 'peashooter', withItem: 'bucket', result: 'metal_shooter', chance: 1.0,
      note: 'Seau lâché par le Zombie Seau' },
    { kind: 'evo', base: 'wallnut', withItem: 'bucket', result: 'metal_nut', chance: 1.0,
      note: 'Seau lâché par le Zombie Seau' },
    { kind: 'evo', base: 'chomper', withItem: 'bucket', result: 'iron_chomper', chance: 1.0,
      note: '350 HP, morsure de zone 80 dmg, digestion 10s' },
    { kind: 'evo', base: 'wallnut', withItem: 'helmet', result: 'rugby_nut', chance: 0.40,
      note: 'Casque Rugby (40% de réussite)' },
    { kind: 'evo', base: 'sunflower', withItem: 'pea_fragment', result: 'sun_shooter', chance: 1.0,
      note: 'Fragment Pois (craft Repeater)' },
    { kind: 'evo', base: 'strawberry', withItem: 'pea_fragment', result: 'grenade_shooter', chance: 1.0,
      note: 'NOUVEAU v3.0 : Grenades explosives (28 dmg + 18 zone)' },
    { kind: 'evo', base: 'eggplant', withItem: 'pea_fragment', result: 'healer_shooter', chance: 1.0,
      note: 'NOUVEAU v3.0 : Zone de soin (+22 HP) autour de l\'impact' },
    { kind: 'evo', base: 'chomper', withItem: 'pea_fragment', result: 'carnivore_shooter', chance: 1.0,
      note: 'NOUVEAU v3.0 : Tire des pois (3.2s) + Morsure & Digestion' }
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
      return r.base === plantId;
    });
  }
};

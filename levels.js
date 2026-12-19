'use strict';
window.PVZ = window.PVZ || {};

PVZ.Levels = {
  CHAPTERS: [
    {
      id: 0, title: 'Le Début', locked: false,
      desc: 'Apprenez les bases contre les premiers zombies. 7 actes prévus !',
      acts: [
        { id: 'plains',      title: 'Les Plaines',        locked: false, levels: 10, desc: 'Herbe verte, soleil et premiers zombies.' },
        { id: 'dark_forest', title: 'La Forêt Nocturne',  locked: true,  levels: 10, desc: 'Nuit noire, champignons et Sonnambuls.' },
        { id: 'lake',        title: 'Le Lac',             locked: true,  levels: 10, desc: 'Bientôt disponible' },
        { id: 'dark_lake',   title: 'Le Lac Nocturne',    locked: true,  levels: 10, desc: 'Bientôt disponible' },
        { id: 'roof',        title: 'Le Toit',            locked: true,  levels: 10, desc: 'Bientôt disponible' },
        { id: 'dark_roof',   title: 'Le Toit Nocturne',   locked: true,  levels: 10, desc: 'Bientôt disponible' },
        { id: 'broken_roof', title: 'Le Toit Détruit',    locked: true,  levels: 10, desc: 'Bientôt disponible' }
      ]
    },
    { id: 1, title: 'Le Voyage Temporel',     locked: true, desc: 'Une fissure temporelle s\'ouvre... des zombies du futur arrivent.', acts: [] },
    { id: 2, title: 'Le Monde des Plantes',   locked: true, desc: 'Un royaume végétal mystérieux plein de défis.', acts: [] },
    { id: 3, title: 'Le Monde des Fusions !', locked: true, desc: 'Des plantes hybrides surpuissantes contre des zombies mutants.', acts: [] }
  ],

  ACT_BG: {
    plains:      'linear-gradient(180deg, #1a6fa0 0%, #24a052 55%, #1c7a30 100%)',
    dark_forest: 'linear-gradient(180deg, #080d14 0%, #0a1a10 55%, #060e08 100%)'
  },

  LEVEL_NODES: {
    plains: [
      { x: .12, y: .75 }, { x: .26, y: .65 }, { x: .20, y: .50 }, { x: .32, y: .38 }, { x: .45, y: .42 },
      { x: .57, y: .30 }, { x: .68, y: .40 }, { x: .74, y: .55 }, { x: .82, y: .42 }, { x: .90, y: .28 }
    ],
    dark_forest: [
      { x: .12, y: .78 }, { x: .28, y: .68 }, { x: .38, y: .58 }, { x: .30, y: .44 }, { x: .45, y: .35 },
      { x: .60, y: .42 }, { x: .55, y: .58 }, { x: .70, y: .65 }, { x: .82, y: .50 }, { x: .90, y: .32 }
    ]
  },

  CONFIG: [
    { id: 1,  act: 'plains', name: 'Niveau 1',  waves: 2,  spawnMs: 8500, diffMult: 0.65, sun: 150, desc: 'Tes premiers zombies ! Prends le temps de planter.', unlocks: 'cherry_bomb' },
    { id: 2,  act: 'plains', name: 'Niveau 2',  waves: 3,  spawnMs: 7600, diffMult: 0.78, sun: 150, desc: 'Le Zombie Vague arrive ! Attention au boost de vitesse.', unlocks: 'strawberry' },
    { id: 3,  act: 'plains', name: 'Niveau 3',  waves: 3,  spawnMs: 7000, diffMult: 0.90, sun: 150, desc: 'Les cônes arrivent… et quelque chose de GROS aussi.', unlocks: null },
    { id: 4,  act: 'plains', name: 'Niveau 4',  waves: 4,  spawnMs: 6400, diffMult: 1.02, sun: 150, desc: 'Quatre vagues denses. Construis un mur solide !', unlocks: 'wallnut' },
    { id: 5,  act: 'plains', name: 'Niveau 5',  waves: 5,  spawnMs: 5800, diffMult: 1.15, sun: 150, desc: 'Le Sorcier fait son apparition en vague finale.', unlocks: 'chomper' },
    { id: 6,  act: 'plains', name: 'Niveau 6',  waves: 5,  spawnMs: 5300, diffMult: 1.28, sun: 150, desc: 'Attention à la charge du Zombie Rugby !', unlocks: null },
    { id: 7,  act: 'plains', name: 'Niveau 7',  waves: 6,  spawnMs: 4900, diffMult: 1.40, sun: 150, desc: 'Le Vieux Zombie débarque avec son journal.', unlocks: 'eggplant' },
    { id: 8,  act: 'plains', name: 'Niveau 8',  waves: 6,  spawnMs: 4600, diffMult: 1.55, sun: 150, desc: 'Vagues rapides et blindées.', unlocks: null },
    { id: 9,  act: 'plains', name: 'Niveau 9',  waves: 7,  spawnMs: 4300, diffMult: 1.70, sun: 150, desc: 'L\'avant-dernier rempart avant le boss.', unlocks: null },
    { id: 10, act: 'plains', name: 'Niveau 10', waves: 10, spawnMs: 3600, diffMult: 1.95, sun: 200, desc: 'Le boss final Gargantuar vous attend...', unlocks: 'puf_shroom', hasBoss: true },
    { id: 11, act: 'dark_forest', name: 'N.1 - Forêt', waves: 3, spawnMs: 8200, diffMult: 0.72, sun: 150, isNight: true, desc: 'La forêt nocturne ! Les Sonnambuls sommeillent.', unlocks: 'sun_shroom' },
    { id: 12, act: 'dark_forest', name: 'N.2 - Forêt', waves: 3, spawnMs: 7400, diffMult: 0.85, sun: 150, isNight: true, desc: 'Les Sonnambuls se réveillent en nombre !', unlocks: null }
  ],

  WAVE_PLANS: {
    1: [ [{ type: 'basic', n: 2 }], [{ type: 'basic', n: 4 }] ],
    2: [ [{ type: 'basic', n: 3 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 1 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 1 }, { type: 'wave_zombie', n: 1 }] ],
    3: [ [{ type: 'basic', n: 3 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 1 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }, { type: 'fat_zombie', n: 1 }] ],
    4: [ [{ type: 'basic', n: 3 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 1 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }, { type: 'bucket_zombie', n: 2 }, { type: 'fat_zombie', n: 1 }] ],
    5: [ [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 1 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }, { type: 'fat_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }, { type: 'fat_zombie', n: 1 }, { type: 'sorcier_zombie', n: 1 }] ],
    6: [ [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 1 }, { type: 'fat_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }, { type: 'rugby_zombie', n: 1 }, { type: 'sorcier_zombie', n: 1 }] ],
    7: [ [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }, { type: 'fat_zombie', n: 2 }], [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }, { type: 'rugby_zombie', n: 2 }, { type: 'sorcier_zombie', n: 1 }, { type: 'vieux_zombie', n: 1 }] ],
    8: [ [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }, { type: 'fat_zombie', n: 2 }], [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 4 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 3 }], [{ type: 'basic', n: 11 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }, { type: 'rugby_zombie', n: 2 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 1 }] ],
    9: [ [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }], [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'fat_zombie', n: 1 }], [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }, { type: 'fat_zombie', n: 2 }], [{ type: 'basic', n: 11 }, { type: 'cone_zombie', n: 5 }, { type: 'wave_zombie', n: 3 }, { type: 'bucket_zombie', n: 3 }], [{ type: 'basic', n: 12 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 4 }, { type: 'rugby_zombie', n: 3 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }] ],
    10: [
      [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }],
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'cone_zombie', n: 6 }, { type: 'bucket_zombie', n: 3 }, { type: 'sorcier_zombie', n: 1 }, { type: 'vieux_zombie', n: 2 }],
      [{ type: 'cone_zombie', n: 7 }, { type: 'healer_zombie', n: 2 }, { type: 'fat_zombie', n: 3 }],
      [{ type: 'rugby_zombie', n: 3 }, { type: 'healer_zombie', n: 1 }, { type: 'basic', n: 12 }],
      [{ type: 'vieux_zombie', n: 5 }, { type: 'healer_zombie', n: 2 }, { type: 'sorcier_zombie', n: 2 }],
      [{ type: 'wave_zombie', n: 4 }, { type: 'basic', n: 14 }],
      [{ type: 'bucket_zombie', n: 6 }, { type: 'vieux_zombie', n: 5 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 6 }, { type: 'bucket_zombie', n: 4 }, { type: 'rugby_zombie', n: 2 }, { type: 'fat_zombie', n: 3 }, { type: 'healer_zombie', n: 2 }, { type: 'sorcier_zombie', n: 2 }, { type: 'wave_zombie', n: 2 }, { type: 'vieux_zombie', n: 3 }]
    ],
    11: [ [{ type: 'basic', n: 2 }], [{ type: 'basic', n: 3 }, { type: 'cone_zombie', n: 1 }], [{ type: 'wave_zombie', n: 1 }, { type: 'sonnambul', n: 1 }, { type: 'cone_zombie', n: 1 }] ],
    12: [ [{ type: 'basic', n: 3 }, { type: 'sonnambul', n: 1 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }, { type: 'sonnambul', n: 1 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'sonnambul', n: 2 }, { type: 'wave_zombie', n: 1 }] ]
  },

  getConfig: function(levelId) {
    return this.CONFIG.find(function(c) { return c.id === levelId; }) || this.CONFIG[0];
  }
};

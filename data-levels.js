export const Levels = {
  CHAPTERS: [
    {
      id: 0, title: 'Le Début', locked: false,
      desc: 'Défends ton jardin à travers Les Plaines puis aventure-toi dans La Forêt Nocturne.',
      acts: [
        { id: 'plains',      title: 'Les Plaines',       locked: false, desc: '10 niveaux en plein jour + Boss Gargantuar.' },
        { id: 'dark_forest', title: 'La Forêt Nocturne', locked: true,  desc: '5 niveaux nocturnes : Champignons, Sonnambuls et Fantômes.' },
        { id: 'lake',        title: 'Le Lac',            locked: true,  desc: 'Bientôt disponible' },
        { id: 'roof',        title: 'Le Toit',           locked: true,  desc: 'Bientôt disponible' }
      ]
    },
    { id: 1, title: 'Le Voyage Temporel',     locked: true, desc: 'Une faille temporelle libère des zombies venus d\'autres époques.', acts: [] },
    { id: 2, title: 'Le Monde des Plantes',   locked: true, desc: 'Explore le royaume végétal originel.', acts: [] },
    { id: 3, title: 'Le Monde des Fusions !', locked: true, desc: 'L\'arène ultime des hybrides FloraForge.', acts: [] }
  ],

  NODES: {
    plains: [
      { x: .06, y: .74 }, { x: .15, y: .58 }, { x: .25, y: .68 }, { x: .35, y: .56 },
      { x: .50, y: .58 }, { x: .60, y: .48 }, { x: .70, y: .64 }, { x: .79, y: .52 },
      { x: .87, y: .66 }, { x: .94, y: .50 }
    ],
    dark_forest: [
      { x: .06, y: .72 }, { x: .16, y: .56 }, { x: .26, y: .66 }, { x: .36, y: .50 },
      { x: .46, y: .62 }, { x: .56, y: .48 }, { x: .66, y: .60 }, { x: .76, y: .50 },
      { x: .85, y: .64 }, { x: .94, y: .52 }
    ],
    prison: [
      { x: .10, y: .68 }, { x: .30, y: .55 }, { x: .50, y: .66 }, { x: .71, y: .54 }, { x: .90, y: .60 }
    ],
    police: [
      { x: .10, y: .68 }, { x: .30, y: .55 }, { x: .50, y: .66 }, { x: .71, y: .54 }, { x: .90, y: .60 }
    ]
  },

  CONFIG: [
    { id: 1,  act: 'plains', name: 'Niveau 1',  waves: 2,  spawnMs: 7600, diffMult: 0.75, sun: 150, desc: 'Premiers zombies. Teste la fusion 2x Lancepois !', unlocks: 'cherry_bomb' },
    { id: 2,  act: 'plains', name: 'Niveau 2',  waves: 3,  spawnMs: 6800, diffMult: 0.88, sun: 150, desc: 'Le Zombie Vague booste ses alliés dans son aura.', unlocks: 'strawberry' },
    { id: 3,  act: 'plains', name: 'Niveau 3',  waves: 3,  spawnMs: 5800, diffMult: 1.00, sun: 150, desc: 'Cônes et premier Fat Zombie.', unlocks: null },
    { id: 4,  act: 'plains', name: 'Niveau 4',  waves: 4,  spawnMs: 5250, diffMult: 1.12, sun: 150, desc: 'Les Seaux tombent au sol : fais évoluer tes plantes !', unlocks: 'wallnut' },
    { id: 5,  act: 'plains', name: 'Niveau 5',  waves: 6,  spawnMs: 4750, diffMult: 1.24, sun: 150, desc: 'Apparition du Zombie Sorcier. 6 vagues intenses !', unlocks: 'chomper' },
    { id: 6,  act: 'plains', name: 'Niveau 6',  waves: 6,  spawnMs: 4400, diffMult: 1.38, sun: 150, desc: 'Attention à la charge du Zombie Rugby.', unlocks: null },
    { id: 7,  act: 'plains', name: 'Niveau 7',  waves: 7,  spawnMs: 4050, diffMult: 1.52, sun: 150, desc: 'Le Vieux Zombie débarque avec son journal.', unlocks: 'eggplant' },
    { id: 8,  act: 'plains', name: 'Niveau 8',  waves: 7,  spawnMs: 3800, diffMult: 1.66, sun: 150, desc: 'Assaut blindé et rapide sur 7 vagues.', unlocks: null },
    { id: 9,  act: 'plains', name: 'Niveau 9',  waves: 9,  spawnMs: 3550, diffMult: 1.82, sun: 175, desc: 'Dernier rempart avant le boss des Plaines (9 vagues).', unlocks: null },
    { id: 10, act: 'plains', name: 'Niveau 10', waves: 12, spawnMs: 3050, diffMult: 2.05, sun: 225, desc: '12 vagues infernales + Boss Gargantuar à la fin !', unlocks: 'puf_shroom', hasBoss: true },
    { id: 11, act: 'dark_forest', name: 'Forêt 1', waves: 3, spawnMs: 7000, diffMult: 0.85, sun: 150, isNight: true, desc: 'Nuit tombée : ne réveille pas les Sonnambuls trop tôt.', unlocks: 'sun_shroom' },
    { id: 12, act: 'dark_forest', name: 'Forêt 2', waves: 4, spawnMs: 6100, diffMult: 1.00, sun: 150, isNight: true, desc: 'Apparition du Lantern Zombie dont l\'aura réduit les dégâts !', unlocks: null },
    { id: 13, act: 'dark_forest', name: 'Forêt 3', waves: 5, spawnMs: 5500, diffMult: 1.15, sun: 150, isNight: true, desc: 'Apparition du Zombie Fantôme qui traverse ta première plante !', unlocks: null },
    { id: 14, act: 'dark_forest', name: 'Forêt 4', waves: 6, spawnMs: 4900, diffMult: 1.32, sun: 175, isNight: true, desc: 'Spectres, Sonnambuls et Seaux dans le brouillard.', unlocks: null },
    { id: 15, act: 'dark_forest', name: 'Forêt 5', waves: 8, spawnMs: 4400, diffMult: 1.52, sun: 225, isNight: true, desc: '8 vagues nocturnes massives : Lantern Zombies et Spore Zombies !', unlocks: null }
  ],

  WAVES: {
    1: [ [{ type: 'basic', n: 3 }], [{ type: 'basic', n: 5 }] ],
    2: [ [{ type: 'basic', n: 3 }], [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }] ],
    3: [ [{ type: 'basic', n: 4 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }, { type: 'fat_zombie', n: 1 }] ],
    4: [ [{ type: 'basic', n: 4 }], [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }, { type: 'bucket_zombie', n: 1 }], [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 2 }], [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'wave_zombie', n: 1 }, { type: 'bucket_zombie', n: 2 }, { type: 'fat_zombie', n: 1 }] ],
    5: [
      [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }],
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 1 }],
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'fat_zombie', n: 2 }],
      [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }, { type: 'sorcier_zombie', n: 1 }],
      [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'wave_zombie', n: 2 }, { type: 'bucket_zombie', n: 3 }, { type: 'sorcier_zombie', n: 2 }]
    ],
    6: [
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 2 }],
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }],
      [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 3 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }, { type: 'rugby_zombie', n: 1 }],
      [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'fat_zombie', n: 2 }, { type: 'sorcier_zombie', n: 1 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }, { type: 'rugby_zombie', n: 2 }, { type: 'sorcier_zombie', n: 2 }]
    ],
    7: [
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }],
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }],
      [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }],
      [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 4 }, { type: 'fat_zombie', n: 2 }, { type: 'vieux_zombie', n: 1 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }, { type: 'rugby_zombie', n: 2 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 4 }, { type: 'rugby_zombie', n: 2 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }]
    ],
    8: [
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'wave_zombie', n: 1 }],
      [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }],
      [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 5 }, { type: 'fat_zombie', n: 3 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }, { type: 'rugby_zombie', n: 2 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }],
      [{ type: 'basic', n: 12 }, { type: 'cone_zombie', n: 6 }, { type: 'bucket_zombie', n: 4 }, { type: 'rugby_zombie', n: 3 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }]
    ],
    9: [
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }],
      [{ type: 'basic', n: 7 }, { type: 'cone_zombie', n: 4 }, { type: 'fat_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 3 }],
      [{ type: 'basic', n: 9 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }, { type: 'wave_zombie', n: 2 }],
      [{ type: 'basic', n: 10 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 4 }, { type: 'rugby_zombie', n: 2 }],
      [{ type: 'basic', n: 11 }, { type: 'cone_zombie', n: 6 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }],
      [{ type: 'basic', n: 12 }, { type: 'cone_zombie', n: 6 }, { type: 'bucket_zombie', n: 4 }, { type: 'fat_zombie', n: 3 }],
      [{ type: 'basic', n: 12 }, { type: 'cone_zombie', n: 6 }, { type: 'rugby_zombie', n: 3 }, { type: 'vieux_zombie', n: 3 }],
      [{ type: 'basic', n: 13 }, { type: 'cone_zombie', n: 7 }, { type: 'bucket_zombie', n: 5 }, { type: 'rugby_zombie', n: 4 }, { type: 'sorcier_zombie', n: 3 }, { type: 'vieux_zombie', n: 3 }]
    ],
    10: [
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }],
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 4 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 8 }, { type: 'cone_zombie', n: 5 }, { type: 'bucket_zombie', n: 3 }],
      [{ type: 'cone_zombie', n: 7 }, { type: 'bucket_zombie', n: 4 }, { type: 'sorcier_zombie', n: 2 }, { type: 'vieux_zombie', n: 2 }],
      [{ type: 'cone_zombie', n: 8 }, { type: 'healer_zombie', n: 2 }, { type: 'fat_zombie', n: 3 }],
      [{ type: 'rugby_zombie', n: 3 }, { type: 'healer_zombie', n: 2 }, { type: 'basic', n: 11 }],
      [{ type: 'vieux_zombie', n: 5 }, { type: 'healer_zombie', n: 2 }, { type: 'sorcier_zombie', n: 3 }],
      [{ type: 'wave_zombie', n: 4 }, { type: 'bucket_zombie', n: 5 }, { type: 'basic', n: 12 }],
      [{ type: 'bucket_zombie', n: 7 }, { type: 'vieux_zombie', n: 5 }, { type: 'rugby_zombie', n: 3 }],
      [{ type: 'fat_zombie', n: 4 }, { type: 'healer_zombie', n: 3 }, { type: 'sorcier_zombie', n: 3 }, { type: 'cone_zombie', n: 8 }],
      [{ type: 'rugby_zombie', n: 4 }, { type: 'bucket_zombie', n: 6 }, { type: 'wave_zombie', n: 3 }, { type: 'vieux_zombie', n: 4 }],
      [{ type: 'basic', n: 12 }, { type: 'cone_zombie', n: 7 }, { type: 'bucket_zombie', n: 5 }, { type: 'rugby_zombie', n: 3 }, { type: 'fat_zombie', n: 4 }, { type: 'healer_zombie', n: 3 }, { type: 'sorcier_zombie', n: 3 }, { type: 'vieux_zombie', n: 4 }]
    ],
    11: [
      [{ type: 'basic', n: 3 }],
      [{ type: 'basic', n: 4 }, { type: 'cone_zombie', n: 2 }],
      [{ type: 'wave_zombie', n: 1 }, { type: 'sonnambul', n: 2 }, { type: 'cone_zombie', n: 2 }]
    ],
    12: [
      [{ type: 'basic', n: 4 }, { type: 'sonnambul', n: 1 }, { type: 'lantern_zombie', n: 1 }],
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }, { type: 'lantern_zombie', n: 1 }],
      [{ type: 'basic', n: 6 }, { type: 'sonnambul', n: 2 }, { type: 'lantern_zombie', n: 2 }, { type: 'bucket_zombie', n: 1 }],
      [{ type: 'basic', n: 6 }, { type: 'cone_zombie', n: 3 }, { type: 'sonnambul', n: 3 }, { type: 'lantern_zombie', n: 2 }, { type: 'wave_zombie', n: 1 }]
    ],
    13: [
      [{ type: 'basic', n: 4 }, { type: 'phantom_zombie', n: 1 }, { type: 'lantern_zombie', n: 1 }],
      [{ type: 'basic', n: 5 }, { type: 'cone_zombie', n: 3 }, { type: 'phantom_zombie', n: 2 }],
      [{ type: 'sonnambul', n: 2 }, { type: 'phantom_zombie', n: 2 }, { type: 'lantern_zombie', n: 2 }, { type: 'bucket_zombie', n: 2 }],
      [{ type: 'basic', n: 6 }, { type: 'phantom_zombie', n: 3 }, { type: 'sonnambul', n: 3 }, { type: 'lantern_zombie', n: 2 }],
      [{ type: 'basic', n: 7 }, { type: 'phantom_zombie', n: 4 }, { type: 'lantern_zombie', n: 3 }, { type: 'wave_zombie', n: 2 }]
    ],
    14: [
      [{ type: 'cone_zombie', n: 4 }, { type: 'phantom_zombie', n: 2 }, { type: 'lantern_zombie', n: 2 }],
      [{ type: 'bucket_zombie', n: 3 }, { type: 'sonnambul', n: 3 }, { type: 'phantom_zombie', n: 2 }],
      [{ type: 'fat_zombie', n: 2 }, { type: 'phantom_zombie', n: 3 }, { type: 'lantern_zombie', n: 2 }, { type: 'sorcier_zombie', n: 1 }],
      [{ type: 'bucket_zombie', n: 4 }, { type: 'sonnambul', n: 3 }, { type: 'phantom_zombie', n: 3 }, { type: 'lantern_zombie', n: 2 }],
      [{ type: 'cone_zombie', n: 5 }, { type: 'phantom_zombie', n: 4 }, { type: 'sorcier_zombie', n: 2 }, { type: 'healer_zombie', n: 1 }],
      [{ type: 'wave_zombie', n: 2 }, { type: 'phantom_zombie', n: 5 }, { type: 'lantern_zombie', n: 3 }, { type: 'healer_zombie', n: 2 }, { type: 'bucket_zombie', n: 4 }]
    ],
    15: [
      [{ type: 'cone_zombie', n: 4 }, { type: 'phantom_zombie', n: 2 }, { type: 'spore_zombie', n: 2 }],
      [{ type: 'bucket_zombie', n: 4 }, { type: 'sonnambul', n: 3 }, { type: 'lantern_zombie', n: 2 }],
      [{ type: 'phantom_zombie', n: 4 }, { type: 'spore_zombie', n: 3 }, { type: 'sorcier_zombie', n: 2 }, { type: 'fat_zombie', n: 2 }],
      [{ type: 'rugby_zombie', n: 2 }, { type: 'healer_zombie', n: 2 }, { type: 'lantern_zombie', n: 3 }, { type: 'spore_zombie', n: 3 }],
      [{ type: 'vieux_zombie', n: 3 }, { type: 'bucket_zombie', n: 5 }, { type: 'sonnambul', n: 4 }, { type: 'spore_zombie', n: 3 }],
      [{ type: 'phantom_zombie', n: 5 }, { type: 'lantern_zombie', n: 3 }, { type: 'sorcier_zombie', n: 3 }, { type: 'healer_zombie', n: 2 }],
      [{ type: 'rugby_zombie', n: 3 }, { type: 'fat_zombie', n: 3 }, { type: 'spore_zombie', n: 4 }, { type: 'vieux_zombie', n: 3 }],
      [{ type: 'wave_zombie', n: 3 }, { type: 'phantom_zombie', n: 5 }, { type: 'lantern_zombie', n: 4 }, { type: 'spore_zombie', n: 4 }, { type: 'sorcier_zombie', n: 3 }, { type: 'rugby_zombie', n: 3 }, { type: 'healer_zombie', n: 2 }]
    ]
  },

  EVENT_PRISON_CONFIG: [
    { id: 1, act: 'prison', name: 'Prison — Niveau 1', waves: 5, spawnMs: 5100, diffMult: 0.96, sun: 175, isPrison: true,
      desc: 'Évasion déclenchée ! Majorité de détenus (Prisoner & Brawler Prisonnier) avec quelques policiers. Prisoner Shooter prêté !' },
    { id: 2, act: 'prison', name: 'Prison — Niveau 2', waves: 6, spawnMs: 4350, diffMult: 1.08, sun: 175, isPrison: true,
      desc: 'Percée éclair : meutes de Runners, Brawlers et détenus soutenus par quelques unités Police.' },
    { id: 3, act: 'prison', name: 'Prison — Niveau 3', waves: 7, spawnMs: 3900, diffMult: 1.20, sun: 200, isPrison: true,
      desc: 'Chained Zombies (1500 HP) et Brawlers en nombre ! Guard Nut débloqué en soutien temporaire et en boutique (150 PC).' },
    { id: 4, act: 'prison', name: 'Prison — Niveau 4', waves: 8, spawnMs: 3500, diffMult: 1.32, sun: 225, isPrison: true,
      desc: 'Émeute générale : vagues massives de détenus + renforts Riot Zombie & Taser !' },
    { id: 5, act: 'prison', name: 'Prison — Niveau 5 (BOSS)', waves: 9, spawnMs: 3150, diffMult: 1.45, sun: 250, isPrison: true, hasKingpin: true,
      desc: 'Assaut total de la prison sur 9 vagues + Boss final The Kingpin (4800 HP, +30 Prison Coins) !' }
  ],

  EVENT_PRISON_WAVES: {
    1: [
      [{ type: 'prisoner_zombie', n: 5 }],
      [{ type: 'prisoner_zombie', n: 5 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'brawler_prisoner', n: 2 }, { type: 'police_zombie', n: 1 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'brawler_prisoner', n: 3 }, { type: 'police_zombie', n: 1 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'brawler_prisoner', n: 3 }, { type: 'police_zombie', n: 2 }]
    ],
    2: [
      [{ type: 'prisoner_zombie', n: 5 }, { type: 'runner', n: 3 }],
      [{ type: 'prisoner_zombie', n: 5 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 2 }, { type: 'police_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'runner', n: 5 }, { type: 'brawler_prisoner', n: 3 }, { type: 'police_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'runner', n: 6 }, { type: 'brawler_prisoner', n: 3 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 9 }, { type: 'runner', n: 7 }, { type: 'brawler_prisoner', n: 4 }, { type: 'police_zombie', n: 2 }, { type: 'riot_zombie', n: 1 }]
    ],
    3: [
      [{ type: 'prisoner_zombie', n: 5 }, { type: 'runner', n: 3 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'runner', n: 3 }, { type: 'chained_zombie', n: 2 }, { type: 'police_zombie', n: 1 }],
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'runner', n: 5 }, { type: 'chained_zombie', n: 3 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'runner', n: 5 }, { type: 'brawler_prisoner', n: 4 }, { type: 'chained_zombie', n: 3 }, { type: 'police_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 9 }, { type: 'runner', n: 6 }, { type: 'brawler_prisoner', n: 4 }, { type: 'chained_zombie', n: 4 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 10 }, { type: 'runner', n: 7 }, { type: 'brawler_prisoner', n: 5 }, { type: 'chained_zombie', n: 4 }, { type: 'police_zombie', n: 2 }, { type: 'riot_zombie', n: 2 }]
    ],
    4: [
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 2 }, { type: 'police_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 3 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'chained_zombie', n: 2 }, { type: 'brawler_prisoner', n: 3 }, { type: 'police_zombie', n: 2 }, { type: 'taser_zombie', n: 1 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'runner', n: 5 }, { type: 'brawler_prisoner', n: 4 }, { type: 'riot_zombie', n: 2 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 9 }, { type: 'chained_zombie', n: 3 }, { type: 'brawler_prisoner', n: 4 }, { type: 'police_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 9 }, { type: 'runner', n: 6 }, { type: 'chained_zombie', n: 3 }, { type: 'brawler_prisoner', n: 5 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 10 }, { type: 'runner', n: 6 }, { type: 'chained_zombie', n: 4 }, { type: 'brawler_prisoner', n: 5 }, { type: 'police_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 12 }, { type: 'runner', n: 7 }, { type: 'chained_zombie', n: 5 }, { type: 'brawler_prisoner', n: 6 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 3 }]
    ],
    5: [
      [{ type: 'prisoner_zombie', n: 6 }, { type: 'runner', n: 4 }, { type: 'brawler_prisoner', n: 3 }, { type: 'police_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 7 }, { type: 'runner', n: 5 }, { type: 'brawler_prisoner', n: 3 }, { type: 'swat_zombie', n: 1 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'chained_zombie', n: 3 }, { type: 'brawler_prisoner', n: 4 }, { type: 'police_zombie', n: 2 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 8 }, { type: 'runner', n: 6 }, { type: 'brawler_prisoner', n: 4 }, { type: 'swat_zombie', n: 2 }, { type: 'riot_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 9 }, { type: 'chained_zombie', n: 4 }, { type: 'brawler_prisoner', n: 5 }, { type: 'swat_zombie', n: 2 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 10 }, { type: 'runner', n: 7 }, { type: 'brawler_prisoner', n: 5 }, { type: 'police_zombie', n: 3 }, { type: 'riot_zombie', n: 3 }],
      [{ type: 'prisoner_zombie', n: 11 }, { type: 'chained_zombie', n: 4 }, { type: 'brawler_prisoner', n: 6 }, { type: 'swat_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }],
      [{ type: 'prisoner_zombie', n: 12 }, { type: 'runner', n: 8 }, { type: 'chained_zombie', n: 5 }, { type: 'brawler_prisoner', n: 6 }, { type: 'riot_zombie', n: 3 }, { type: 'swat_zombie', n: 3 }],
      [{ type: 'prisoner_zombie', n: 13 }, { type: 'runner', n: 8 }, { type: 'chained_zombie', n: 6 }, { type: 'brawler_prisoner', n: 7 }, { type: 'police_zombie', n: 3 }, { type: 'riot_zombie', n: 3 }, { type: 'swat_zombie', n: 3 }]
    ]
  },

  // Campagne Police : 75-80% de mobs Police (Police, Riot, Taser, SWAT) + 20-25% de mobs Prison + Boss GUARDIAN !
  EVENT_POLICE_WAVES: {
    1: [
      [{ type: 'police_zombie', n: 4 }, { type: 'prisoner_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 5 }, { type: 'riot_zombie', n: 2 }, { type: 'prisoner_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 6 }, { type: 'riot_zombie', n: 2 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }, { type: 'prisoner_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }, { type: 'brawler_prisoner', n: 2 }]
    ],
    2: [
      [{ type: 'police_zombie', n: 5 }, { type: 'riot_zombie', n: 2 }, { type: 'runner', n: 2 }],
      [{ type: 'police_zombie', n: 6 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }, { type: 'runner', n: 2 }],
      [{ type: 'police_zombie', n: 6 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }, { type: 'brawler_prisoner', n: 3 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 4 }, { type: 'taser_zombie', n: 3 }, { type: 'runner', n: 3 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 4 }, { type: 'swat_zombie', n: 2 }, { type: 'brawler_prisoner', n: 3 }],
      [{ type: 'police_zombie', n: 9 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 3 }, { type: 'swat_zombie', n: 2 }, { type: 'runner', n: 3 }]
    ],
    3: [
      [{ type: 'police_zombie', n: 5 }, { type: 'riot_zombie', n: 3 }, { type: 'taser_zombie', n: 2 }, { type: 'prisoner_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 6 }, { type: 'riot_zombie', n: 3 }, { type: 'swat_zombie', n: 2 }, { type: 'chained_zombie', n: 1 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 4 }, { type: 'taser_zombie', n: 3 }, { type: 'brawler_prisoner', n: 3 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 4 }, { type: 'swat_zombie', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 3 }, { type: 'swat_zombie', n: 3 }, { type: 'runner', n: 3 }],
      [{ type: 'police_zombie', n: 9 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 10 }, { type: 'riot_zombie', n: 6 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 4 }, { type: 'brawler_prisoner', n: 3 }, { type: 'chained_zombie', n: 2 }]
    ],
    4: [
      [{ type: 'police_zombie', n: 6 }, { type: 'riot_zombie', n: 4 }, { type: 'taser_zombie', n: 2 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 4 }, { type: 'swat_zombie', n: 3 }, { type: 'runner', n: 3 }],
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 3 }, { type: 'swat_zombie', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 3 }, { type: 'brawler_prisoner', n: 3 }],
      [{ type: 'police_zombie', n: 9 }, { type: 'riot_zombie', n: 6 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 4 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 10 }, { type: 'riot_zombie', n: 6 }, { type: 'taser_zombie', n: 5 }, { type: 'swat_zombie', n: 4 }, { type: 'runner', n: 4 }],
      [{ type: 'police_zombie', n: 11 }, { type: 'riot_zombie', n: 7 }, { type: 'taser_zombie', n: 5 }, { type: 'swat_zombie', n: 5 }, { type: 'brawler_prisoner', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 12 }, { type: 'riot_zombie', n: 7 }, { type: 'taser_zombie', n: 6 }, { type: 'swat_zombie', n: 6 }, { type: 'chained_zombie', n: 3 }, { type: 'runner', n: 3 }]
    ],
    5: [
      [{ type: 'police_zombie', n: 7 }, { type: 'riot_zombie', n: 4 }, { type: 'taser_zombie', n: 3 }, { type: 'brawler_prisoner', n: 2 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 5 }, { type: 'swat_zombie', n: 3 }, { type: 'runner', n: 3 }],
      [{ type: 'police_zombie', n: 8 }, { type: 'riot_zombie', n: 5 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 3 }, { type: 'chained_zombie', n: 2 }],
      [{ type: 'police_zombie', n: 9 }, { type: 'riot_zombie', n: 6 }, { type: 'taser_zombie', n: 4 }, { type: 'swat_zombie', n: 4 }, { type: 'brawler_prisoner', n: 3 }],
      [{ type: 'police_zombie', n: 10 }, { type: 'riot_zombie', n: 6 }, { type: 'taser_zombie', n: 5 }, { type: 'swat_zombie', n: 5 }, { type: 'chained_zombie', n: 3 }],
      [{ type: 'police_zombie', n: 11 }, { type: 'riot_zombie', n: 7 }, { type: 'taser_zombie', n: 5 }, { type: 'swat_zombie', n: 5 }, { type: 'runner', n: 4 }],
      [{ type: 'police_zombie', n: 11 }, { type: 'riot_zombie', n: 7 }, { type: 'taser_zombie', n: 6 }, { type: 'swat_zombie', n: 6 }, { type: 'brawler_prisoner', n: 4 }],
      [{ type: 'police_zombie', n: 12 }, { type: 'riot_zombie', n: 8 }, { type: 'taser_zombie', n: 6 }, { type: 'swat_zombie', n: 7 }, { type: 'chained_zombie', n: 3 }],
      [{ type: 'police_zombie', n: 13 }, { type: 'riot_zombie', n: 8 }, { type: 'taser_zombie', n: 7 }, { type: 'swat_zombie', n: 8 }, { type: 'brawler_prisoner', n: 4 }, { type: 'chained_zombie', n: 3 }]
    ]
  },

  getEventConfig: function(mode, id) {
    var base = this.EVENT_PRISON_CONFIG.find(function(c) { return c.id === id; }) || this.EVENT_PRISON_CONFIG[0];
    if (mode !== 'police') return base;
    return Object.assign({}, base, {
      act: 'police',
      name: base.name.replace('Prison', 'Campagne Police'),
      spawnMs: Math.round(base.spawnMs * 0.78),
      diffMult: +(base.diffMult * 1.22).toFixed(2),
      policeHpMult: 1.55,
      policeSpeedMult: 1.28,
      hasKingpin: false,
      hasGuardian: id === 5,
      desc: id === 5
        ? 'MODE POLICE (BRUTAL) : 9 vagues majoritairement Police (SWAT, Riot, Taser) + Boss final Guardian (5500 HP, +30 Police Coins) !'
        : 'MODE POLICE (BRUTAL) : PV ×1.55, vitesse ×1.28, majorité d\'escouades Police (Police, Riot, Taser, SWAT) ! Récompenses en Police Coins.'
    });
  },

  getEventWaves: function(mode, id) {
    if (mode === 'police') return this.EVENT_POLICE_WAVES[id] || this.EVENT_POLICE_WAVES[1];
    return this.EVENT_PRISON_WAVES[id] || this.EVENT_PRISON_WAVES[1];
  },

  getMaxLevel: function() {
    return this.CONFIG.length;
  },

  get: function(id) {
    return this.CONFIG.find(function(c) { return c.id === id; }) || this.CONFIG[0];
  }
};

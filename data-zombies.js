export const Zombies = {
  LIST: [
    'basic', 'wave_zombie', 'cone_zombie', 'fat_zombie', 'bucket_zombie',
    'rugby_zombie', 'sorcier_zombie', 'vieux_zombie', 'healer_zombie',
    'sonnambul', 'phantom_zombie', 'lantern_zombie', 'spore_zombie', 'gargantuar'
  ],

  DATA: {
    basic: {
      id: 'basic', name: 'Zombie', role: 'Attaquant',
      hp: 330, speed: 23, dmg: 18, speedTxt: 'Normale', topPx: 68,
      shirt: '#485d72', hair: '#2a1b10',
      ability: null,
      desc: 'Le marcheur classique, renforcé en v3.0 (330 HP). Redoutable en vague.'
    },
    wave_zombie: {
      id: 'wave_zombie', name: 'Flag Zombie', role: 'Guideur',
      hp: 330, speed: 44, dmg: 18, speedTxt: 'Très rapide', topPx: 70,
      shirt: '#a82c26', hair: '#1d1008', hasFlag: true,
      ability: { name: 'Encouragement', desc: 'Les zombies dans son aura circulaire (2,2 cases) se déplacent 2× plus vite.' },
      desc: 'Génère une aura circulaire dorée (2,2 cases) qui double la vitesse de ses alliés.'
    },
    cone_zombie: {
      id: 'cone_zombie', name: 'Conehead Zombie', role: 'Protégé',
      hp: 330, hpt: 350, hptType: 'cone', speed: 23, dmg: 18, speedTxt: 'Normale', topPx: 88,
      shirt: '#485d72', hair: '#2a1b10',
      ability: null,
      desc: 'Son cône de chantier absorbe 350 HPT avant d\'exposer sa tête.'
    },
    fat_zombie: {
      id: 'fat_zombie', name: 'Fat Zombie', role: 'Colosse',
      hp: 620, speed: 16, dmg: 55, speedTxt: 'Lente', topPx: 76,
      shirt: '#4c5942', hair: '#160c06', isFat: true,
      ability: { name: 'Changement de Rangée', desc: 'Change vers une rangée adjacente (haut ou bas) à chaque colonne franchie.' },
      desc: 'Massif (620 HP) avec un gros ventre qui ressort. Change de rangée voisine pour contourner tes défenses.'
    },
    bucket_zombie: {
      id: 'bucket_zombie', name: 'Buckethead Zombie', role: 'Blindé',
      hp: 330, hpt: 800, hptType: 'bucket', speed: 23, dmg: 22, speedTxt: 'Normale', topPx: 84,
      shirt: '#536270', hair: '#1a1a1a',
      ability: { name: 'Seau Tombant', desc: 'Quand le seau est détruit, il tombe au sol. Ramasse-le pour créer Metal Shooter, Metal Nut ou Iron Chomper.' },
      desc: '800 HPT de blindage. Quand le seau tombe, ramasse-le pour forger des évolutions en acier !'
    },
    rugby_zombie: {
      id: 'rugby_zombie', name: 'Rugby Zombie', role: 'Chargeur',
      hp: 360, hpt: 1150, hptType: 'helmet', speed: 49, dmg: 35, speedTxt: 'Sprint', topPx: 82,
      shirt: '#c41e22', hair: '#120a04', isRugby: true,
      ability: { name: 'Charge !', desc: 'Charge unique : one-shot les plantes fragiles, 100 dmg aux tanks. Casque récupérable pour Rugby Nut (40%).' },
      desc: 'Charge violente (one-shot les plantes non-tanks). Son casque de 1150 HPT tombe au sol à la destruction.'
    },
    sorcier_zombie: {
      id: 'sorcier_zombie', name: 'Wizard Zombie', role: 'Invocateur',
      hp: 340, speed: 18, dmg: 50, speedTxt: 'Lente', topPx: 94,
      shirt: '#4e2078', hair: '#1b0430', isSorcier: true,
      ability: { name: 'Invocation + Bouclier', desc: '70% HP : invoque 4 zombies hâtés. 30% HP : bouclier 300 BLC. Lance des boules de feu arcaniques (50 dmg).' },
      desc: 'Lance des boules de feu arcaniques (50 dmg). Invoque 4 zombies hâtés à 70% HP et un bouclier 300 BLC à 30% HP.'
    },
    vieux_zombie: {
      id: 'vieux_zombie', name: 'Newspaper Zombie', role: 'Enragé',
      hp: 250, hpt: 360, hptType: 'journal', speed: 16, dmg: 24, speedTxt: 'Lente -> x5', topPx: 70,
      shirt: '#3e3f4c', hair: '#9a9a92', isVieux: true,
      ability: { name: 'Rage du Vieux', desc: 'Journal détruit -> vitesse x5 + motive un zombie voisin à la même vitesse.' },
      desc: 'Journal 360 HPT. Une fois détruit, il passe en rage x5 et motive un zombie voisin.'
    },
    healer_zombie: {
      id: 'healer_zombie', name: 'Healer Zombie', role: 'Soutien',
      hp: 370, speed: 18, dmg: 24, speedTxt: 'Lente', topPx: 86,
      shirt: '#1f6a34', hair: '#1b0430', isHealer: true,
      ability: { name: 'Soin + Aura + BLC', desc: 'Soin ciblé +40 HP/5s. Sous 50% HP : aura +10 HP/2s. Sous 45% HP : bouclier BLC égal aux soins prodigués.' },
      desc: 'Réactif : lance des soins (+40 HP) et des flammes vertes (24 dmg). Active son aura sous 50% HP et un bouclier BLC sous 45% HP.'
    },
    sonnambul: {
      id: 'sonnambul', name: 'Sleepwalker', role: 'Dormeur',
      hp: 330, speed: 12, dmg: 18, speedTxt: 'Lente -> x5', topPx: 68,
      shirt: '#6d6e92', hair: '#2a1b10', isSonnambul: true,
      ability: { name: 'Réveil en Rage', desc: 'Au premier dégât reçu : yeux jaunes furieux et vitesse x5. Ne se rendort jamais.' },
      desc: 'Somnambule très lent. Au premier dégât reçu, se réveille furieux et fonce à vitesse x5 !'
    },
    phantom_zombie: {
      id: 'phantom_zombie', name: 'Phantom Zombie', role: 'Spectre v2.0',
      hp: 320, speed: 27, dmg: 22, speedTxt: 'Flottante', topPx: 74,
      shirt: '#3e6288', hair: '#a0e8ff', isPhantom: true,
      ability: { name: 'Phase Spectrale', desc: 'Traverse la toute première plante qu\'il rencontre sans s\'arrêter, puis combat normalement.' },
      desc: 'Spectre nocturne translucide (320 HP). Traverse ta première ligne de défense comme un fantôme !'
    },
    lantern_zombie: {
      id: 'lantern_zombie', name: 'Lantern Zombie', role: 'Protecteur v2.3',
      hp: 420, speed: 23, dmg: 24, speedTxt: 'Normale', topPx: 80,
      shirt: '#224438', hair: '#18241e', isLantern: true,
      ability: { name: 'Brume de Lanterne', desc: 'Son aura spectrale (2 cases) réduit de 30% les dégâts reçus par lui et ses alliés proches. À sa mort, sa lanterne explose (35 dmg à la plante la plus proche).' },
      desc: 'Rôdeur encapuchonné de la Forêt Nocturne (420 HP). Sa lanterne protège les zombies proches et explose à sa mort.'
    },
    spore_zombie: {
      id: 'spore_zombie', name: 'Spore Zombie', role: 'Saboteur v2.3',
      hp: 380, speed: 21, dmg: 22, speedTxt: 'Normale', topPx: 88,
      shirt: '#48285e', hair: '#9a40e8', isSpore: true,
      ability: { name: 'Spores Paralysantes', desc: 'Chaque morsure relâche des spores toxiques qui ralentissent de 45% la cadence d\'attaque et de production de la plante pendant 4 secondes.' },
      desc: 'Infecté par des champignons violets lumineux (380 HP). Ralentit fortement les plantes qu\'il mord.'
    },
    gargantuar: {
      id: 'gargantuar', name: 'Gargantuar', role: 'Boss',
      hp: 3600, speed: 7.5, dmg: 480, speedTxt: 'Lourde', topPx: 118,
      shirt: '#36485e', hair: '#1a0c04', isGargantuar: true,
      ability: { name: 'SMASH (2s) & Phase 2', desc: 'Animation de frappe de 2s : écrase en zone (480 dmg, rayon 2 cases). Phase 2 (<50% HP) : vitesse x2 et yeux rouges.' },
      desc: 'Boss final des Plaines (3600 HP). Colosse musclé armé d\'un poteau géant.'
    }
  }
};

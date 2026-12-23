export const Zombies = {
  LIST: [
    'basic', 'wave_zombie', 'cone_zombie', 'fat_zombie', 'bucket_zombie',
    'rugby_zombie', 'sorcier_zombie', 'vieux_zombie', 'healer_zombie',
    'sonnambul', 'phantom_zombie', 'lantern_zombie', 'spore_zombie', 'gargantuar',
    'prisoner_zombie', 'brawler_prisoner', 'chained_zombie', 'runner', 'kingpin', 'police_zombie', 'riot_zombie', 'swat_zombie', 'taser_zombie', 'guardian'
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
    },

    // ── ZOMBIES EVENT PRISON & CAMPAGNE POLICE (v4.1 — Difficulté renforcée) ──
    prisoner_zombie: {
      id: 'prisoner_zombie', name: 'Prisoner Zombie', role: 'Détenu v4.1',
      hp: 340, speed: 24, dmg: 22, speedTxt: 'Normale', topPx: 70,
      isPrisoner: true,
      ability: null,
      desc: 'Zombie en combinaison orange de prison (340 HP). Solide et déterminé.'
    },
    chained_zombie: {
      id: 'chained_zombie', name: 'Chained Zombie', role: 'Colosse Enchaîné v4.1',
      hp: 1500, speed: 11, dmg: 115, eatInterval: 750, speedTxt: 'Très lente', topPx: 78,
      isChained: true,
      ability: { name: 'Boulet & Coups Monstrueux', desc: 'Traîne un énorme boulet métallique au pied : très lent mais extrêmement résistant (1500 HP) et inflige 115 dmg par coup !' },
      desc: 'Détenu massif enchaîné à un gros boulet (1500 HP). Dégâts monstrueux : priorité absolue !'
    },
    runner: {
      id: 'runner', name: 'Runner', role: 'Évadé Rapide v4.1',
      hp: 185, speed: 52, dmg: 16, eatInterval: 240, speedTxt: 'Très rapide', topPx: 68,
      isRunner: true,
      ability: { name: 'Évasion Frénétique', desc: 'Sprinte à très haute vitesse (52) et mord à une cadence extrême (0.24s), avec 185 HP.' },
      desc: 'Prisonnier en fuite : très rapide avec une vitesse d\'attaque fulgurante.'
    },
    police_zombie: {
      id: 'police_zombie', name: 'Police Zombie', role: 'Tireur Police v4.1',
      hp: 380, speed: 22, dmg: 24, shootDmg: 24, shootRange: 5, shootInterval: 1500, magSize: 6, reloadMs: 2000,
      speedTxt: 'Normale', topPx: 74,
      isPolice: true,
      ability: { name: 'Pistolet (6 balles)', desc: 'Ouvre le feu dès qu\'une plante est à 5 cases : 1 balle (24 dmg) toutes les 1,5s. Après 6 tirs, recharge son pistolet pendant 2 secondes.' },
      desc: 'Policier armé d\'un pistolet (380 HP). Tire à distance par chargeurs de 6 balles.'
    },
    swat_zombie: {
      id: 'swat_zombie', name: 'SWAT Zombie', role: 'Blindé Lourd v4.1',
      hp: 560, shieldHp: 1000, speed: 14, dmg: 38, speedTxt: 'Lente', topPx: 92,
      isSwat: true,
      ability: { name: 'Bouclier Anti-Émeute', desc: 'Colosse blindé muni d\'un bouclier lourd (1000 BLC) affiché sur une barre séparée, à briser avant d\'entamer ses 560 HP.' },
      desc: 'Unité lourde très imposante avec bouclier anti-émeute (1000 BLC) et matraque.'
    },
    taser_zombie: {
      id: 'taser_zombie', name: 'Taser Zombie', role: 'Neutraliseur v4.1',
      hp: 280, speed: 23, dmg: 20, shootRange: 5, taserCooldown: 6000,
      speedTxt: 'Normale', topPx: 74,
      isTaser: true,
      ability: { name: 'Électrisation (10s)', desc: 'À 5 cases, électrise une plante pendant 10s : elle ne peut plus attaquer et perd 5 HP/s. Non cumulable. Recharge de 6s.' },
      desc: 'Policier muni d\'un Taser (280 HP) : neutralise et draine vos plantes à distance.'
    },
    brawler_prisoner: {
      id: 'brawler_prisoner', name: 'Brawler Prisonnier', role: 'Bagarreur Prison v4.2',
      hp: 360, shieldHp: 300, speed: 22, dmg: 28, eatInterval: 500, speedTxt: 'Normale -> Furie', topPx: 72,
      isBrawlerPrisoner: true,
      ability: { name: 'Plateau & Furie', desc: 'Protégé par un plateau de cantine en métal (300 BLC). Une fois brisé, il passe en furie : vitesse ×1.85 et morsures plus rapides !' },
      desc: 'Détenu bagarreur muni d\'un plateau de cantine (300 BLC). Devient furieux dès qu\'on brise son plateau !'
    },
    riot_zombie: {
      id: 'riot_zombie', name: 'Riot Zombie', role: 'Grenadier Police v4.2',
      hp: 400, speed: 20, dmg: 24, shootRange: 5, flashCooldown: 7000, speedTxt: 'Normale', topPx: 78,
      isRiot: true,
      ability: { name: 'Grenade Flash (3s)', desc: 'À 5 cases, lance une grenade flash qui inflige 15 dmg et étourdit la plante ciblée pendant 3 secondes (bloque tir & production). Recharge de 7s.' },
      desc: 'Unité anti-émeute armée d\'un lance-grenades flash (400 HP). Étourdit tes défenses à distance.'
    },
    kingpin: {
      id: 'kingpin', name: 'The Kingpin', role: 'Boss Campagne Prison v4.2',
      hp: 4800, speed: 8.5, dmg: 145, eatInterval: 900, summonCooldown: 13000, wreckCooldown: 9000,
      speedTxt: 'Lourde', topPx: 128,
      isKingpin: true,
      ability: { name: 'Émeute & Boulet de Démolition', desc: 'Boss final de la Campagne Prison (4800 HP). Invoque des détenus toutes les 13s (×2 sous 40% HP) et lance son gros boulet enchaîné (160 dmg) à courte portée. Récompense : +30 Prison Coins.' },
      desc: 'Le caïd géant du bloc pénitentiaire (4800 HP). Commande l\'évasion et détruit les défenses au boulet.'
    },
    guardian: {
      id: 'guardian', name: 'Guardian', role: 'Boss Campagne Police v4.2',
      hp: 5500, speed: 8.5, dmg: 160, eatInterval: 900, summonCooldown: 12000,
      speedTxt: 'Lourde', topPx: 126,
      isGuardian: true,
      ability: { name: 'Renforts Policiers (12s)', desc: 'Colosse armé d\'une matraque géante (5500 HP). Invoque des renforts policiers toutes les 12s (et 2 d\'un coup sous 40% HP !). Récompense : +30 Coins.' },
      desc: 'Boss final de la Campagne Police (5500 HP). Très grand, très résistant, appelle des escouades policières.'
    }
  }
};

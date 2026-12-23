# PvZ: Overgrowth — FloraForge Edition (v4.2 — The Kingpin, Riot & Brawler Update)

## Changelog
### v4.2 — "The Kingpin, Riot & Brawler Update + Grimoire Discovery"
- **Grimoire à découverte progressive** (`core-state.js`, `ui-grimoire.js`, `core-engine.js`) : les plantes sont révélées si débloquées ou posées au moins une fois (`discoveredPlants`) ; les zombies sont révélés uniquement après avoir été tués au moins une fois (`discoveredZombies`).
- **Rééquilibrage `Guard Nut`** (`data-plants.js`) : coût passé à **125 soleils**, vie à **900 HP**, recharge à **20 s**.
- **Nouveau Boss Campagne Prison — `The Kingpin`** (`kingpin`, 4800 HP, invoque des détenus + boulet de démolition 160 dmg, +30 Prison Coins) ; **`Guardian`** reste le Boss final de la **Campagne Police**.
- **2 nouveaux zombies** (`data-zombies.js`, `art-zombies.js`, `core-engine.js`) : **`Brawler Prisonnier`** (plateau 300 BLC -> furie) et **`Riot Zombie`** (grenade flash 15 dmg + étourdissement 3 s).
- **Ratios de spawn Prison / Police** (`data-levels.js`) : Campagne Prison majoritairement Prison (~75-80%) + quelques policiers (~20-25%) ; Campagne Police majoritairement Police (~75-80%) + quelques détenus (~20-25%).

# PvZ: Overgrowth — FloraForge Edition (v4.1 — Prison World Map, Balance & FPS Overhaul)

## Changelog
### v4.1 — "Prison World Map, Balance & FPS Overhaul"
- **World Map dédiée Event Prison & Campagne Police (`ui-worldmap.js`)** : décor pénitentiaire panoramique (murs barbelés, miradors + projecteurs animés, blocs cellulaires, sirènes Police) + accès direct Boutique et compteurs PC / Police Coins.
- **Vrai terrain de combat Prison / Police (`art-scene.js`)** : dalles béton armé, sas blindé jaune/noir à gauche, clôture barbelée & mirador à droite (zéro recyclage des Plaines).
- **Équilibrage & Difficulté** : Event Prison & Campagne Police nettement plus difficiles (+35 % zombies, spawns accélérés, Guardian 5500 HP invoque toutes les 12s et ×2 sous 40 % HP). Nerf `Sheriff Shooter` (42 dmg, 0.72s, 3.4s reload).
- **Corrections visuelles** : `SWAT Zombie` plus gros/imposant (sans texte qui déborde), `Taser Zombie` avec vraie animation de morsure, `Cappuccino` avec 2 bras bien séparés (bouclier main gauche, matraque main droite).
- **Optimisation FPS** : `{ alpha: false }`, cache offscreen des auras, suppression des gradients recréés par entité par frame, compaction de tableaux in-place (`_compact`).

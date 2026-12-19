# PvZ: Overgrowth — FloraForge Edition (v1.1)

## Structure à plat (sans sous-dossiers)
Tous les fichiers sont à la racine pour un glisser-déposer direct sur GitHub :
- `index.html` : Page principale, chargement des scripts à plat.
- `style.css` : Styles complets (Menus, World Map, Pick Screen, Almanac, Mods, Paramètres, HUD, Paysage, Mode PC).
- `plants.js` : Données des 9 plantes de base, 6 transformations, recettes (`UPGRADES` et `EVOLUTIONS`).
- `zombies.js` : Données des 11 zombies (stats, HPT, capacités).
- `levels.js` : Chapitres, Actes (Les Plaines 1-10, Forêt Nocturne 11-12), nœuds de carte et plans de vagues.
- `state.js` : État centralisé + sauvegarde `localStorage`.
- `audio.js` : Moteur audio synthétisé Web Audio API.
- `engine.js` : Boucle de jeu, vagues, combats, projectiles, drops au sol, crafts & évolutions.
- `sprites-plants.js` : Sprites Canvas 2D des 15 plantes + icônes.
- `sprites-zombies.js` : Sprites Canvas 2D des 11 zombies + accessoires.
- `renderer.js` : Rendu terrain jour/nuit, entités, barres HP/HPT/BLC, particules, DMG Teller.
- `worldmap.js` : Carte du monde animée.
- `almanac.js` : Almanac + panneaux Évolutions / Améliorations.
- `mods.js` : Gestionnaire de mods + DMG Teller.
- `admin.js` : Panneau Admin (code `Dandana2011`) + Mod Menu glissable.
- `menus.js` : Navigation, Pick Screen, HUD, Paramètres.
- `main.js` : Initialisation et redimensionnement.

## Nouveautés v1.1
- Nouveau titre partout : **PvZ: Overgrowth** avec sous-titre **FloraForge Edition**.
- Structure 100% à plat à la racine du ZIP (aucun sous-dossier).

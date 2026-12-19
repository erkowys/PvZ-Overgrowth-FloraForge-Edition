# PvZ: Overgrowth — FloraForge Edition (v1.0 Refonte complète)

## Architecture à plat (18 fichiers à la racine, 0 sous-dossier)
- `index.html` & `style.css` : Nouvelle UI complète (écran titre vivant, plateau bois en jeu, slot d'objet tenu, Grimoire livre ouvert, boutons 1x/2x).
- `data-plants.js` : 9 plantes de base, 6 fusions/évolutions, table unifiée `OG.Plants.RECIPES`.
- `data-zombies.js` : 11 zombies (dont HPT, BLC, Boss Gargantuar).
- `data-levels.js` : Chapitres, Acte 1 (Les Plaines 1–10) et Acte 2 (Forêt Nocturne 11–12).
- `core-state.js` : État centralisé + sauvegarde `localStorage`.
- `core-audio.js` : Moteur audio synthétisé Web Audio API.
- `core-engine.js` : Boucle de jeu, vitesse 1x/2x, vagues, combats, débris, fusions & évolutions.
- `art-plants.js` & `art-zombies.js` : Sprites 100% redessinés (style cartoon-fantasy aux contours épais + squash & stretch).
- `art-scene.js` : Jardin texturé (porche en pierre, route zombie, halos nocturnes, surbrillance des cases compatibles pour fusion/upgrade).
- `ui-titlebg.js` : Fond animé Canvas pour l'écran titre.
- `ui-worldmap.js` : Carte du monde illustrée.
- `ui-grimoire.js` : Grimoire FloraForge avec arbre de fusion visuel.
- `ui-mods-admin.js` : Gestionnaire de mods (DMG Teller), Admin (code `Dandana2011`), Mod Menu glissable.
- `ui-screens.js` & `main.js` : Navigation, Pick Screen, HUD, Paramètres, bootstrap.

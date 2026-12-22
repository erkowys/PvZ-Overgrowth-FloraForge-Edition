# PvZ: Overgrowth — FloraForge Edition (v4.1.1 — Realistic Prison Map, Events Hub & Live FPS)

## Changelog
### v4.1.1 — "Realistic Prison Map, Events Hub & Live FPS"
- **World Map Prison & Police réaliste (`ui-worldmap.js`)** : ciel d'orage, lune voilée, éclairs, skyline, blocs cellulaires A/B/C/X, château d'eau, antenne radio clignotante, mur armé à barbelés et panneaux haute tension, 4 miradors en treillis à projecteurs volumétriques, véhicules Police & SWAT à gyrophares clignotants, flaques d'eau, héliport "H", portail blindé Guardian et pluie fine.
- **Centre des Events extensible (`index.html`, `ui-screens.js`)** : portail `EVENTS_CATALOG` prêt pour accueillir facilement de futurs Events, avec progression par Event et accès direct World Map / Boutique.
- **Boutique dédiée** : suppression des anciens onglets de niveaux dans la Boutique + retour intelligent vers la World Map exacte ou le Hub Events.
- **Compteur FPS en direct + vrai boost 60 FPS** : pastille `#hudFps` (vert/orange/rouge) + option Settings, et suppression de tous les `createRadialGradient` / `createLinearGradient` / `setLineDash` dans les boucles de rendu des entités en combat.
- **Bug fixes** : Guardian immunisé au one-shot Chomper (250 dmg critiques), dégâts Rugby/Gargantuar/Lantern unifiés via `_damagePlant`.

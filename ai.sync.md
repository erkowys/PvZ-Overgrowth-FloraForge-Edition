# PvZ: Overgrowth — FloraForge Edition (v2.5)

## Architecture technique
- **ES Modules natifs (`import` / `export`)** : 16 modules JS chargés depuis `index.html` via `<script type="module" src="./main.js"></script>`.
- **Persistance IndexedDB (`core-db.js`)** : base `PvZOvergrowthDB` avec migration automatique depuis `localStorage` et gestion d'erreurs non silencieuse.
- **Audio synthétisé (`core-audio.js`)** : effets sonores générés dynamiquement en Web Audio API.

## Changelog
### v2.5 — "Chomper Cleave, Toxic Berry Poison & Legendary World Maps"
- **Chomper (base)** : sprites de morsure et d'avalement 100% blancs, agrandis (encore plus grand à l'avalement), mono-cible.
- **Iron Chomper (métal)** : sprites de morsure et d'avalement rouges géants + **Morsure de Zone (Cleave)** qui frappe tous les zombies devant lui simultanément (avalement limité à 1 cible).
- **Toxic Berry (rework & buff)** : 115 HP, 18 dmg directs, 0.75s, portée 5.5 cases + **Poison Toxique** (drain de 10 HP/s pendant 4s avec bulles vert-violet sur les ennemis).
- **World Maps Acte 1 & Acte 2 (Refonte Légendaire)** : 3 plans de montagnes + château lointain, arc-en-ciel de cascade, village enrichi (potager, puits, charrette), pétales volants, arène Boss avec bannières ; Acte 2 avec aurores 3 couches, cristaux arcaniques flottants, bosquet géant de champignons et étincelles en orbite sur le niveau actuel.

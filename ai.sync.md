# PvZ: Overgrowth — FloraForge Edition (v3.0 — The Fragment Update)

## Architecture technique
- **ES Modules natifs (`import` / `export`)** : 16 modules JS chargés depuis `index.html` via `<script type="module" src="./main.js"></script>`.
- **Persistance IndexedDB (`core-db.js`)** : base `PvZOvergrowthDB` avec migration automatique depuis `localStorage` et gestion d'erreurs non silencieuse.
- **Audio synthétisé (`core-audio.js`)** : effets sonores générés dynamiquement en Web Audio API.

## Changelog
### v3.0 — "The Fragment Update"
- **Difficulté revue à la hausse** : PV zombies +20 à +25% (Basic 330 HP, Cône 350 HPT, Seau 800 HPT, Fat 620 HP, Gargantuar 3600 HP), vitesse +15%, spawns accélérés (-15% dès le niveau 3) et +1 à +2 vagues supplémentaires dans les niveaux 5–10 et 12–15.
- **3 nouvelles fusions rares au Fragment de Pois** :
  - **Grenade Shooter** (Strawberry + Fragment de Pois) : 120 HP, 28 dmg impact + 18 dmg de zone (1.4 case) toutes les 1.9s.
  - **Healer Shooter** (Eggplant + Fragment de Pois) : 130 HP, 18 dmg + zone de soin de 1.6 case autour de l'impact (+22 HP aux plantes alliées).
  - **Carnivore Shooter** (Chomper + Fragment de Pois) : 200 HP, tire des pois (20 dmg / 3.2s) + conserve la morsure (50 dmg), la jauge et la digestion (15s) du Chomper.

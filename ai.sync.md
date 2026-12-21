# PvZ: Overgrowth — FloraForge Edition (v4.0 — Event Prison & Campagne Police)

## Architecture technique
- **ES Modules natifs (`import` / `export`)** : 16 modules JS chargés depuis `index.html` via `<script type="module" src="./main.js"></script>`.
- **Persistance IndexedDB (`core-db.js`)** : base `PvZOvergrowthDB` avec migration automatique depuis `localStorage` et gestion d'erreurs non silencieuse.
- **Audio synthétisé (`core-audio.js`)** : effets sonores générés dynamiquement en Web Audio API (`gunshot`, `reload`, `taser`, `bonk`, etc.).

## Changelog
### v4.0 — "Event Prison & Campagne Police"
- **Section Events (`screen-events`)** :
  - **Event Prison** (5 longs niveaux + Boss **Guardian**, Guard Nut débloqué au niveau 3).
  - **Campagne Police** (débloquée après le niveau 5 de l'Event Prison : PV ×1.35, vitesse ×1.20, +25 % policiers : Police, SWAT, Taser).
  - **Monnaies** : Prison Coins (PC) & Police Coins (+5/vague, +15/niveau, +5/vague Endless, +30 Guardian).
  - **Boutique Event** : Guard Nut (150 PC), Prisoner Shooter (300 PC), Cappuccino (200 Police Coins), Sheriff Shooter (250 Police Coins).
- **4 Plantes 100 % sur-mesure** (`prisoner_shooter`, `guard_nut`, `cappuccino`, `sheriff_shooter`) avec sprites inédits, animations repos/idle/attaque/mort et intégration Grimoire + Admin Unlock All.
- **7 Zombies 100 % sur-mesure** (`prisoner_zombie`, `chained_zombie`, `runner`, `police_zombie`, `swat_zombie`, `taser_zombie`, `guardian`) avec sprites inédits, animations repos/marche/attaque/mort et intégration Grimoire + Mod Menu.

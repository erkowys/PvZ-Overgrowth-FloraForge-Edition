# PvZ: Overgrowth — FloraForge Edition (v2.4)

## Architecture technique
- **ES Modules natifs (`import` / `export`)** : 16 modules JS chargés depuis `index.html` via `<script type="module" src="./main.js"></script>`.
- **Persistance IndexedDB (`core-db.js`)** : base `PvZOvergrowthDB` (objectStore `kv`), avec migration automatique depuis l'ancien `localStorage` (`og_floraforge_v1`) et gestion d'erreurs non silencieuse.
- **Audio synthétisé (`core-audio.js`)** : tous les effets sonores (clics, tirs, explosions, soleils, fusions, victoire/défaite) sont synthétisés dynamiquement en Web Audio API (oscillateurs + bruit blanc), zéro fichier audio externe requis.

## Changelog
### v2.4 — "ES Modules, IndexedDB Storage & Stability Overhaul"
- **ES Modules (`import/export`)** sur l'ensemble des 16 fichiers JS.
- **IndexedDB (`core-db.js`)** remplaçant `localStorage` avec migration automatique et notification d'erreur en cas de corruption.
- **Sécurité & UI propre** : retrait du bouton Admin Panel du menu principal, vérification du code par hash SHA-256 (zéro mot de passe en clair dans les sources), accès secret par 5 clics sur le badge de version.
- **Stabilité** : garde-fou global (`error` + `unhandledrejection`), écran de secours avec rechargement/reset, balise `<noscript>`.
- **Polissage** : plafond de niveaux dynamique (`Levels.getMaxLevel()`), zoom mobile réactivé, bandeau Hotkeys masqué sur tactile (`pointer: coarse`), harmonisation `Puff-Shroom`.

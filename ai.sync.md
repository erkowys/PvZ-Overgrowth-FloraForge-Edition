# PvZ: Overgrowth — FloraForge Edition (v3.0.1 — The Fragment Update)

## Architecture technique
- **ES Modules natifs (`import` / `export`)** : 16 modules JS chargés depuis `index.html` via `<script type="module" src="./main.js"></script>`.
- **Persistance IndexedDB (`core-db.js`)** : base `PvZOvergrowthDB` avec migration automatique depuis `localStorage` et gestion d'erreurs non silencieuse.
- **Audio synthétisé (`core-audio.js`)** : effets sonores générés dynamiquement en Web Audio API.

## Changelog
### v3.0.1 — "True Fusion Sprites & Anti-Lag Engine"
- **Refonte complète des 3 fusions Fragment de Pois** :
  - **Carnivore Shooter** : créature hybride vert-violet unifiée avec crête de feuilles, taches violettes et énorme mâchoire-canon dentée qui crache les pois directement depuis sa gueule.
  - **Grenade Shooter** : hybride fruit grenade rubis à couronne dentelée, graines rubis visibles, plaques blindées vert kaki et canon-mortier organique (projectile fruit grenade explosif).
  - **Healer Shooter** : aubergine alchimiste à veines émeraude lumineuses et canon-corolle cristallin à noyau curatif.
- **Optimisations anti-lag (sans altérer la difficulté ni les mécaniques)** :
  - Cache offscreen canvas pour le terrain statique (`_lawnCache`).
  - Suppression des `shadowBlur` en boucle chaude (Spore Zombie, Pea Fragment).
  - Pré-calcul par frame des auras Flag/Lantern + distances au carré.
  - Rendu allégé des vapeurs toxiques & auras de poison.
  - Dirty-checking DOM dans le HUD + plafond propre sur particules/débris purement visuels.

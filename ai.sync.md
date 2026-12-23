# PvZ: Overgrowth — FloraForge Edition (v4.1.3 — Combat Performance Mode)

## Changelog
### v4.1.3 — "Combat Performance Mode (60 FPS Chromebook)"
- **Nouvelle option `perfMode` dans Settings (`OFF` par défaut, sauvegardée en IndexedDB)** : n'affecte **que le combat** (le menu principal et toutes les World Maps restent 100% intacts).
- **Cache de sprites hors-écran (`Scene._getPlantSprite`, `Scene._getZombieSprite`)** : pré-rendu en mémoire des sprites custom de plantes et zombies (selon leur état visuel) pour un affichage `drawImage` ultra-rapide même quand des rangées entières sont pleines.
- **Résolution interne du canvas de combat à 75 % (`State.renderScale = 0.75`)** : quasi-division par deux des pixels à rasteriser sans casser aucune hitbox ni coordonnée souris/tactile.
- **Coupure des effets cosmétiques lourds en combat** : particules, débris, ondes de choc, tremblement d'écran, traînées de projectiles et animations de mort de plantes coupés quand `perfMode` est actif.

# PvZ: Overgrowth — FloraForge Edition (v4.1.2 — Dedicated Event Menus, Coin Sprites & Balance)

## Changelog
### v4.1.2 — "Dedicated Event Menus, Coin Sprites & Balance"
- **Sélecteur d'Events (`screen-events-hub`)** : uniquement la sélection d'Event (zéro boutique de Prison, zéro compteur de pièces), avec une carte unique **Event Prison** regroupant les campagnes Prison + Police.
- **Menu dédié Event Prison (`screen-event-prison`)** : interface dédiée à l'Event Prison réunissant les deux campagnes (Prison & Police), la boutique exclusive de l'Event et les compteurs de pièces.
- **Sprites custom pour les pièces (`PlantArt.coinIcon`)** : fini le texte `PC`, remplacé partout par des sprites `<canvas>` (boulet de prison + chaîne pour Prison Coins, képi de policier pour Police Coins).
- **Équilibrage `Prisoner Shooter`** : lance son gros boulet métallique tous les **5 tirs** (`shotCount >= 5`, charge visuelle au 4e tir).
- **Panneau Admin + Fix Boss** : bouton **Réinitialiser la progression** dans le Panneau Admin (`OG.ModsAdmin.resetProgress`) + correctif Guardian (ne déclenche plus le Smash du Gargantuar).

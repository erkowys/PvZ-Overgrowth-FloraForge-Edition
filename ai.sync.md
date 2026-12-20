# PvZ: Overgrowth — FloraForge Edition (v1.1)

## Changelog
### v1.1 — "Polish, Scale & Shockwave Update"
- **Échelle agrandie par défaut** : suppression du Mode PC, sprites/projectiles/soleils/HUD calibrés en grand format proportionnel aux cases (`cellH`).
- **Fix écran noir & 404** : suppression des overrides CSS `display:none` sur les IDs d'écrans + ajout d'un favicon SVG intégré.
- **Fix Freeze Temps** : `effDt = timeFrozen ? 0 : dt` appliqué partout (zombies, projectiles, animations, timers).
- **Barres de vie calibrées** : `barOffset` individuel par plante et par zombie + jauge de dégâts fluide (`displayHp`).
- **Rework Zombie Drapeau** : aura circulaire compacte de 2,2 cases centrée autour de lui + onde pulsée + traînées dorées sur les zombies boostés.
- **Gargantuar & Juice** : onde de choc enflammée sur le Smash + screen shake (Smash, Cherry Bombe, Coup de Tête) + flash blanc d'impact sur les zombies + animation pop-in.
- **Chomper corrigé** : redessiné avec ses yeux expressifs, ses cornes et sa mâchoire animée.
- **Nouveau Menu & Pause** : écran titre asymétrique sur diorama vivant, écran Changelog intégré, vrai menu Pause (bouton HUD + `Espace`).
- **QoL** : fantôme de placement + aperçu de fusion au survol, soleils magnétiques vers la banque, raccourcis clavier (`1-6`, `X`, `Espace`, clic droit pour annuler), aperçu de stats au survol sur le Pick Screen.

### v1.0 — "FloraForge Rebirth"
- Refonte complète à plat (18 fichiers), 9 plantes de base, 6 fusions/évolutions, 11 zombies, 2 actes, Grimoire FloraForge, Gestionnaire de Mods (DMG Teller) et Mod Menu.

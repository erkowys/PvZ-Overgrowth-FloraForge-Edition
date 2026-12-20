import { DB } from './core-db.js';
import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { Levels } from './data-levels.js';
import { Audio } from './core-audio.js';
import { State } from './core-state.js';
import { PlantArt } from './art-plants.js';
import { ZombieArt } from './art-zombies.js';
import { Scene } from './art-scene.js';
import { TitleBg } from './ui-titlebg.js';
import { WorldMap } from './ui-worldmap.js';
import { Grimoire } from './ui-grimoire.js';
import { ModsAdmin } from './ui-mods-admin.js';
import { UI } from './ui-screens.js';
import { Engine } from './core-engine.js';

// Pont global unique pour les gestionnaires onclick dans index.html
window.OG = {
  DB, Plants, Zombies, Levels, Audio, State,
  PlantArt, ZombieArt, Scene, TitleBg, WorldMap,
  Grimoire, ModsAdmin, UI, Engine,
  showCrashGuard(msg, detail) {
    try { Engine.stop(); } catch (e) {}
    const modal = document.getElementById('crashGuardModal');
    const txt = document.getElementById('crashGuardMsg');
    const det = document.getElementById('crashGuardDetail');
    if (modal && txt && det) {
      txt.textContent = msg || 'Une erreur inattendue a interrompu le jeu.';
      det.textContent = detail || '';
      modal.style.display = 'flex';
    }
  },
  async resetFromCrash() {
    await State.resetSave();
    window.location.reload();
  }
};

// Garde-fou global : empêche un écran figé silencieux en cas de bug JS
window.addEventListener('error', (e) => {
  console.error('[OG CrashGuard]', e.error || e.message);
  const loc = e.filename ? (' (' + e.filename.split('/').pop() + ':' + e.lineno + ')') : '';
  window.OG.showCrashGuard('Une erreur technique est survenue.', (e.message || 'Erreur inconnue') + loc);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('[OG CrashGuard Promise]', e.reason);
  const msg = e.reason && e.reason.message ? e.reason.message : String(e.reason || 'Promesse rejetée');
  window.OG.showCrashGuard('Une erreur asynchrone est survenue.', msg);
});

async function boot() {
  await State.load();
  UI.syncSettings();
  UI.openMenu();
  if (State.loadError) {
    window.OG.showCrashGuard(
      'Problème détecté lors du chargement de ta sauvegarde.',
      State.loadError + ' Tu peux recharger la page ou réinitialiser proprement ta sauvegarde.'
    );
  }
}

window.addEventListener('DOMContentLoaded', () => {
  boot().catch((err) => {
    console.error('[OG Boot Error]', err);
    window.OG.showCrashGuard('Impossible de démarrer le jeu.', err && err.message ? err.message : String(err));
  });
});

window.addEventListener('resize', () => {
  if (State.running) Engine.layout();
  if (document.getElementById('screen-worldmap').classList.contains('active')) WorldMap.resize();
});

import { State } from './core-state.js';
import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { Levels } from './data-levels.js';
import { Audio } from './core-audio.js';
import { ZombieArt } from './art-zombies.js';
import { UI } from './ui-screens.js';
import { Engine } from './core-engine.js';
import { DB } from './core-db.js';

const ADMIN_HASH_HEX = '7cb5abe2fd233683b05eef3e0afc46fe1b2881c432d1a9539250e65b2f8c356e';

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export const ModsAdmin = {
  modTab: 'browse',
  _dragReady: false,
  _zGridBuilt: false,
  _secretClicks: 0,
  _secretTO: null,

  CATALOG: [
    {
      id: 'dmg_teller', name: 'DMG Teller', version: 'v1.1', author: 'FloraForge',
      desc: 'Affiche les chiffres de dégâts flottants à l\'impact : rouge sur les zombies, magenta sur les plantes.'
    }
  ],

  secretTap() {
    this._secretClicks++;
    clearTimeout(this._secretTO);
    this._secretTO = setTimeout(() => { this._secretClicks = 0; }, 1600);
    if (this._secretClicks >= 5) {
      this._secretClicks = 0;
      this.openAdminCode();
    }
  },

  openMods() {
    Audio.click();
    UI.showScreen('screen-mods');
    this.setModTab('browse');
  },

  setModTab(tab) {
    this.modTab = tab;
    document.getElementById('modTabBrowse').classList.toggle('active', tab === 'browse');
    document.getElementById('modTabInstalled').classList.toggle('active', tab === 'installed');
    this._renderMods();
  },

  _renderMods() {
    const list = document.getElementById('modsList');
    list.innerHTML = '';
    const S = State, self = this;

    this.CATALOG.forEach(function(m) {
      const inst = !!S.modsInstalled[m.id];
      if (self.modTab === 'installed' && !inst) return;
      const card = document.createElement('div'); card.className = 'select-card'; card.style.cursor = 'default';
      card.innerHTML =
        '<div class="card-emblem">MOD</div>' +
        '<div class="card-body"><div class="card-title">' + m.name + ' <small style="color:#b975ff">' + m.version + '</small></div>' +
        '<div class="card-desc">' + m.desc + '</div></div>';

      if (self.modTab === 'browse') {
        const btn = document.createElement('button');
        btn.className = 'wood-btn small ' + (inst ? 'teal' : 'violet');
        btn.textContent = inst ? 'Installé' : 'Installer';
        btn.disabled = inst;
        btn.onclick = function() {
          S.modsInstalled[m.id] = true; S.modsActive[m.id] = true; S.save();
          Audio.fusion(); UI.toast(m.name + ' installé !'); self._renderMods();
        };
        card.appendChild(btn);
      } else {
        const act = !!S.modsActive[m.id];
        const tb = document.createElement('button');
        tb.className = 'switch-btn ' + (act ? 'on' : '');
        tb.textContent = act ? 'ON' : 'OFF';
        tb.onclick = function() { S.modsActive[m.id] = !S.modsActive[m.id]; S.save(); Audio.click(); self._renderMods(); };
        const db = document.createElement('button');
        db.className = 'switch-btn danger'; db.textContent = 'Suppr.';
        db.onclick = function() { S.modsInstalled[m.id] = false; S.modsActive[m.id] = false; S.save(); Audio.click(); self._renderMods(); };
        card.appendChild(tb); card.appendChild(db);
      }
      list.appendChild(card);
    });

    if (!list.children.length) {
      list.innerHTML = '<div style="text-align:center;color:#9eb5a3;padding:24px;">Aucun mod installé.</div>';
    }
  },

  async openAdminCode() {
    Audio.click();
    try {
      const ok = await DB.get('admin_ok');
      if (ok === true) { this.openAdminPanel(); return; }
    } catch (e) {}
    document.getElementById('adminCodeInput').value = '';
    document.getElementById('adminCodeErr').textContent = '';
    document.getElementById('adminCodeModal').style.display = 'flex';
    setTimeout(function() { document.getElementById('adminCodeInput').focus(); }, 60);
  },

  closeAdminCode() { document.getElementById('adminCodeModal').style.display = 'none'; },

  async submitCode() {
    const inp = document.getElementById('adminCodeInput');
    try {
      const hashed = await sha256Hex(inp.value || '');
      if (hashed === ADMIN_HASH_HEX) {
        try { await DB.set('admin_ok', true); } catch (e) {}
        this.closeAdminCode(); this.openAdminPanel();
        return;
      }
    } catch (e) {
      console.error('[OG.ModsAdmin] Erreur de vérification du code :', e);
    }
    document.getElementById('adminCodeErr').textContent = 'Code incorrect.';
    inp.value = '';
  },

  openAdminPanel() { document.getElementById('adminPanelModal').style.display = 'flex'; },
  closeAdminPanel() { document.getElementById('adminPanelModal').style.display = 'none'; },

  unlockAllPlants() {
    State.unlockedPlants = Plants.BASE_LIST.slice();
    State.ownedEventPlants = (Plants.EVENT_LIST || []).slice();
    State.save(); Audio.fusion();
    UI.toast('Toutes les plantes (base + Event) débloquées !'); this.closeAdminPanel();
  },

  unlockAllLevels() {
    State.unlockedLevels = Levels.getMaxLevel();
    State.prisonUnlockedLevel = 5;
    State.prisonCompleted = true;
    State.policeUnlockedLevel = 5;
    State.unlockedPlants = Plants.BASE_LIST.slice();
    State.syncUnlocks(); State.save(); Audio.fusion();
    UI.toast('Tous les niveaux + Events Prison & Police débloqués !'); this.closeAdminPanel();
  },

  enableModMenu() {
    State.modMenuEnabled = true; Audio.fusion();
    UI.toast('Mod Menu activé en jeu !'); this.closeAdminPanel();
  },

  unlockEverything() {
    State.unlockedLevels = Levels.getMaxLevel();
    State.unlockedPlants = Plants.BASE_LIST.slice();
    State.ownedEventPlants = (Plants.EVENT_LIST || []).slice();
    State.discoveredPlants = Plants.BASE_LIST.concat(Plants.EVENT_LIST || []);
    State.discoveredZombies = Zombies.LIST.slice();
    State.prisonUnlockedLevel = 5;
    State.prisonCompleted = true;
    State.policeUnlockedLevel = 5;
    State.prisonCoins = Math.max(State.prisonCoins, 5000);
    State.policeCoins = Math.max(State.policeCoins, 5000);
    State.modMenuEnabled = true;
    State.syncUnlocks();
    State.save();
    Audio.fusion();
    UI.openMenu();
    UI.toast('TOUT débloqué (Niveaux + Events + Plantes Event + Mod Menu) !');
    this.closeAdminPanel();
  },

  startCustomLevel() {
    State.customMode = true;
    State.endlessMode = false;
    State.eventMode = null;
    State.levelId = 1;
    State.modMenuEnabled = true;

    // Toutes les plantes d'un coup (Base + Event + toutes les Fusions/Évolutions)
    const allIds = [];
    const addUnique = (id) => { if (Plants.DATA[id] && allIds.indexOf(id) < 0) allIds.push(id); };
    Plants.BASE_LIST.forEach(addUnique);
    (Plants.EVENT_LIST || []).forEach(addUnique);
    Object.keys(Plants.DATA).forEach(addUnique);
    State.deck = allIds;

    this.closeAdminPanel();
    Audio.fusion();
    Engine.start();
    UI.toast('Custom Level (Sandbox) — Toutes les plantes & Mod Menu actifs !');
  },

  clearPlants() {
    for (let r = 0; r < State.ROWS; r++) {
      for (let c = 0; c < State.COLS; c++) {
        State.grid[r][c] = null;
      }
    }
    Audio.shovel();
    UI.toast('Terrain vidé de toutes les plantes !');
  },

  async resetProgress() {
    if (!confirm('Réinitialiser TOUTE la progression (niveaux, plantes, Events, pièces) ?')) return;
    await State.resetSave();
    this.closeAdminPanel();
    UI.openMenu();
    UI.toast('Progression entièrement réinitialisée !');
  },

  showModMenu() {
    document.getElementById('modMenu').style.display = 'block';
    document.getElementById('modDrawerBody').style.display = 'block';
    document.getElementById('modCollapseBtn').innerHTML = '&minus;';
    this._buildZGrid(); this._initDrag(); this._syncMM();
  },

  hideModMenu() {
    document.getElementById('modMenu').style.display = 'none';
    State.timeFrozen = false; State.noCooldown = false;
  },

  toggleCollapse() {
    const b = document.getElementById('modDrawerBody'), btn = document.getElementById('modCollapseBtn');
    const open = b.style.display !== 'none';
    b.style.display = open ? 'none' : 'block';
    btn.innerHTML = open ? '+' : '&minus;';
  },

  giveSun() { State.sun += 10000; Audio.sun(); UI.toast('+10 000 Soleil !'); },

  toggleFreeze() {
    State.timeFrozen = !State.timeFrozen; this._syncMM();
    UI.toast(State.timeFrozen ? 'Temps gelé !' : 'Temps relancé !');
  },

  toggleNoCool() {
    State.noCooldown = !State.noCooldown; this._syncMM();
    UI.toast(State.noCooldown ? 'Cooldown x0 actif !' : 'Cooldown normal.');
  },

  dropItem(type) {
    Engine.spawnItem(type, Engine.cx(4), Engine.cy(2));
    UI.toast('Objet généré au centre du jardin !');
  },

  killAll() { State.zombies.forEach(function(z) { if (!z.dead) { z.dead = true; z.deathProgress = 0; } }); },
  instantWin() { Engine.win(); },

  _syncMM() {
    document.getElementById('mmFreeze').classList.toggle('active', State.timeFrozen);
    document.getElementById('mmCool').classList.toggle('active', State.noCooldown);
  },

  _buildZGrid() {
    if (this._zGridBuilt) return;
    this._zGridBuilt = true;
    const g = document.getElementById('mmZombieGrid'); g.innerHTML = '';
    Zombies.LIST.forEach(function(t) {
      const def = Zombies.DATA[t];
      const card = document.createElement('div'); card.className = 'mm-zcard';
      const cv = document.createElement('canvas'); cv.width = 50; cv.height = 54;
      ZombieArt.drawPreview(cv.getContext('2d'), t, 50, 54, 0);
      const sp = document.createElement('span'); sp.textContent = def.name.replace(' Zombie', '');
      card.appendChild(cv); card.appendChild(sp);
      card.onclick = function() { Engine.spawnZombie(t); };
      g.appendChild(card);
    });
  },

  _initDrag() {
    if (this._dragReady) return;
    this._dragReady = true;
    const box = document.getElementById('modMenu'), h = document.getElementById('modHandle');
    let drag = false, ox = 0, oy = 0;
    function down(e) {
      const s = e.touches ? e.touches[0] : e;
      drag = true; const r = box.getBoundingClientRect(); ox = s.clientX - r.left; oy = s.clientY - r.top;
    }
    function move(e) {
      if (!drag) return;
      const s = e.touches ? e.touches[0] : e;
      box.style.left = Math.max(0, Math.min(window.innerWidth - 90, s.clientX - ox)) + 'px';
      box.style.top = Math.max(0, Math.min(window.innerHeight - 60, s.clientY - oy)) + 'px';
      box.style.right = 'auto';
    }
    h.addEventListener('mousedown', down); h.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move); window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('mouseup', function() { drag = false; }); window.addEventListener('touchend', function() { drag = false; });
  }
};

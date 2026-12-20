'use strict';
window.OG = window.OG || {};

OG.ModsAdmin = {
  ADMIN_CODE: 'Dandana2011',
  modTab: 'browse',
  _dragReady: false,
  _zGridBuilt: false,

  CATALOG: [
    {
      id: 'dmg_teller', name: 'DMG Teller', version: 'v1.1', author: 'FloraForge',
      desc: 'Affiche les chiffres de dégâts flottants à l\'impact : rouge sur les zombies, magenta sur les plantes.'
    }
  ],

  openMods: function() {
    OG.Audio.click();
    OG.UI.showScreen('screen-mods');
    this.setModTab('browse');
  },

  setModTab: function(tab) {
    this.modTab = tab;
    document.getElementById('modTabBrowse').classList.toggle('active', tab === 'browse');
    document.getElementById('modTabInstalled').classList.toggle('active', tab === 'installed');
    this._renderMods();
  },

  _renderMods: function() {
    var list = document.getElementById('modsList');
    list.innerHTML = '';
    var S = OG.State, self = this;

    this.CATALOG.forEach(function(m) {
      var inst = !!S.modsInstalled[m.id];
      if (self.modTab === 'installed' && !inst) return;
      var card = document.createElement('div'); card.className = 'select-card'; card.style.cursor = 'default';
      card.innerHTML =
        '<div class="card-emblem">MOD</div>' +
        '<div class="card-body"><div class="card-title">' + m.name + ' <small style="color:#b975ff">' + m.version + '</small></div>' +
        '<div class="card-desc">' + m.desc + '</div></div>';

      if (self.modTab === 'browse') {
        var btn = document.createElement('button');
        btn.className = 'wood-btn small ' + (inst ? 'teal' : 'violet');
        btn.textContent = inst ? 'Installé' : 'Installer';
        btn.disabled = inst;
        btn.onclick = function() {
          S.modsInstalled[m.id] = true; S.modsActive[m.id] = true; S.save();
          OG.Audio.fusion(); OG.UI.toast(m.name + ' installé !'); self._renderMods();
        };
        card.appendChild(btn);
      } else {
        var act = !!S.modsActive[m.id];
        var tb = document.createElement('button');
        tb.className = 'switch-btn ' + (act ? 'on' : '');
        tb.textContent = act ? 'ON' : 'OFF';
        tb.onclick = function() { S.modsActive[m.id] = !S.modsActive[m.id]; S.save(); OG.Audio.click(); self._renderMods(); };
        var db = document.createElement('button');
        db.className = 'switch-btn danger'; db.textContent = 'Suppr.';
        db.onclick = function() { S.modsInstalled[m.id] = false; S.modsActive[m.id] = false; S.save(); OG.Audio.click(); self._renderMods(); };
        card.appendChild(tb); card.appendChild(db);
      }
      list.appendChild(card);
    });

    if (!list.children.length) {
      list.innerHTML = '<div style="text-align:center;color:#9eb5a3;padding:24px;">Aucun mod installé.</div>';
    }
  },

  openAdminCode: function() {
    OG.Audio.click();
    try { if (localStorage.getItem('og_admin_ok') === '1') { this.openAdminPanel(); return; } } catch (e) {}
    document.getElementById('adminCodeInput').value = '';
    document.getElementById('adminCodeErr').textContent = '';
    document.getElementById('adminCodeModal').style.display = 'flex';
    setTimeout(function() { document.getElementById('adminCodeInput').focus(); }, 60);
  },
  closeAdminCode: function() { document.getElementById('adminCodeModal').style.display = 'none'; },
  submitCode: function() {
    var inp = document.getElementById('adminCodeInput');
    if (inp.value === this.ADMIN_CODE) {
      try { localStorage.setItem('og_admin_ok', '1'); } catch (e) {}
      this.closeAdminCode(); this.openAdminPanel();
    } else {
      document.getElementById('adminCodeErr').textContent = 'Code incorrect.';
      inp.value = '';
    }
  },
  openAdminPanel: function() { document.getElementById('adminPanelModal').style.display = 'flex'; },
  closeAdminPanel: function() { document.getElementById('adminPanelModal').style.display = 'none'; },

  unlockAllPlants: function() {
    OG.State.unlockedPlants = OG.Plants.BASE_LIST.slice();
    OG.State.save(); OG.Audio.fusion();
    OG.UI.toast('Toutes les plantes débloquées !'); this.closeAdminPanel();
  },
  unlockAllLevels: function() {
    OG.State.unlockedLevels = 20;
    OG.State.unlockedPlants = OG.Plants.BASE_LIST.slice();
    OG.State.syncUnlocks(); OG.State.save(); OG.Audio.fusion();
    OG.UI.toast('Tous les niveaux + Acte 2 débloqués !'); this.closeAdminPanel();
  },
  enableModMenu: function() {
    OG.State.modMenuEnabled = true; OG.Audio.fusion();
    OG.UI.toast('Mod Menu activé en jeu !'); this.closeAdminPanel();
  },
  unlockEverything: function() {
    OG.State.unlockedLevels = 20;
    OG.State.unlockedPlants = OG.Plants.BASE_LIST.slice();
    OG.State.modMenuEnabled = true;
    OG.State.syncUnlocks();
    OG.State.save();
    OG.Audio.fusion();
    OG.UI.openMenu();
    OG.UI.toast('TOUT débloqué (Niveaux + Plantes + Mod Menu) !');
    this.closeAdminPanel();
  },

  showModMenu: function() {
    document.getElementById('modMenu').style.display = 'block';
    document.getElementById('modDrawerBody').style.display = 'block';
    document.getElementById('modCollapseBtn').innerHTML = '&minus;';
    this._buildZGrid(); this._initDrag(); this._syncMM();
  },
  hideModMenu: function() {
    document.getElementById('modMenu').style.display = 'none';
    OG.State.timeFrozen = false; OG.State.noCooldown = false;
  },
  toggleCollapse: function() {
    var b = document.getElementById('modDrawerBody'), btn = document.getElementById('modCollapseBtn');
    var open = b.style.display !== 'none';
    b.style.display = open ? 'none' : 'block';
    btn.innerHTML = open ? '+' : '&minus;';
  },
  giveSun: function() { OG.State.sun += 10000; OG.Audio.sun(); OG.UI.toast('+10 000 Soleil !'); },
  toggleFreeze: function() {
    OG.State.timeFrozen = !OG.State.timeFrozen; this._syncMM();
    OG.UI.toast(OG.State.timeFrozen ? 'Temps gelé !' : 'Temps relancé !');
  },
  toggleNoCool: function() {
    OG.State.noCooldown = !OG.State.noCooldown; this._syncMM();
    OG.UI.toast(OG.State.noCooldown ? 'Cooldown x0 actif !' : 'Cooldown normal.');
  },
  dropItem: function(type) {
    OG.Engine.spawnItem(type, OG.Engine.cx(4), OG.Engine.cy(2));
    OG.UI.toast('Objet généré au centre du jardin !');
  },
  killAll: function() { OG.State.zombies.forEach(function(z) { if (!z.dead) { z.dead = true; z.deathProgress = 0; } }); },
  instantWin: function() { OG.Engine.win(); },

  _syncMM: function() {
    document.getElementById('mmFreeze').classList.toggle('active', OG.State.timeFrozen);
    document.getElementById('mmCool').classList.toggle('active', OG.State.noCooldown);
  },

  _buildZGrid: function() {
    if (this._zGridBuilt) return;
    this._zGridBuilt = true;
    var g = document.getElementById('mmZombieGrid'); g.innerHTML = '';
    OG.Zombies.LIST.forEach(function(t) {
      var def = OG.Zombies.DATA[t];
      var card = document.createElement('div'); card.className = 'mm-zcard';
      var cv = document.createElement('canvas'); cv.width = 50; cv.height = 54;
      OG.ZombieArt.drawPreview(cv.getContext('2d'), t, 50, 54, 0);
      var sp = document.createElement('span'); sp.textContent = def.name.replace('Zombie ', '');
      card.appendChild(cv); card.appendChild(sp);
      card.onclick = function() { OG.Engine.spawnZombie(t); };
      g.appendChild(card);
    });
  },

  _initDrag: function() {
    if (this._dragReady) return;
    this._dragReady = true;
    var box = document.getElementById('modMenu'), h = document.getElementById('modHandle');
    var drag = false, ox = 0, oy = 0;
    function down(e) {
      var s = e.touches ? e.touches[0] : e;
      drag = true; var r = box.getBoundingClientRect(); ox = s.clientX - r.left; oy = s.clientY - r.top;
    }
    function move(e) {
      if (!drag) return;
      var s = e.touches ? e.touches[0] : e;
      box.style.left = Math.max(0, Math.min(window.innerWidth - 90, s.clientX - ox)) + 'px';
      box.style.top = Math.max(0, Math.min(window.innerHeight - 60, s.clientY - oy)) + 'px';
      box.style.right = 'auto';
    }
    h.addEventListener('mousedown', down); h.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move); window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('mouseup', function() { drag = false; }); window.addEventListener('touchend', function() { drag = false; });
  }
};

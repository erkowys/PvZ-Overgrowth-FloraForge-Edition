'use strict';
window.PVZ = window.PVZ || {};

PVZ.Admin = {
  CODE: 'Dandana2011',
  _dragInit: false,
  _gridBuilt: false,

  showCodeModal: function() {
    try {
      if (localStorage.getItem('pvz_v1_admin_ok') === '1') {
        PVZ.State.adminUnlocked = true;
        this.showAdmin();
        return;
      }
    } catch (e) {}
    document.getElementById('codeInput').value = '';
    document.getElementById('codeError').textContent = '';
    document.getElementById('codeModal').style.display = 'flex';
    setTimeout(function() { document.getElementById('codeInput').focus(); }, 60);
  },

  hideCodeModal: function() {
    document.getElementById('codeModal').style.display = 'none';
  },

  checkCode: function() {
    var inp = document.getElementById('codeInput');
    if (inp.value === this.CODE) {
      try { localStorage.setItem('pvz_v1_admin_ok', '1'); } catch (e) {}
      PVZ.State.adminUnlocked = true;
      this.hideCodeModal();
      this.showAdmin();
    } else {
      document.getElementById('codeError').textContent = 'Code incorrect !';
      inp.value = '';
    }
  },

  showAdmin: function() {
    PVZ.Audio.select();
    document.getElementById('adminPanel').style.display = 'flex';
  },

  hideAdmin: function() {
    PVZ.Audio.select();
    document.getElementById('adminPanel').style.display = 'none';
  },

  giveAllPlants: function() {
    PVZ.State.unlockedPlants = PVZ.Plants.BASE_ORDER.slice();
    PVZ.State.save();
    PVZ.Audio.victory();
    PVZ.UI.notify('Toutes les plantes débloquées !', '#66ff66');
    this.hideAdmin();
  },

  unlockAllLevels: function() {
    PVZ.State.unlockedLevels = 20;
    PVZ.State.unlockedPlants = PVZ.Plants.BASE_ORDER.slice();
    PVZ.State.syncUnlocks();
    PVZ.State.save();
    PVZ.Audio.victory();
    PVZ.UI.notify('Tous les niveaux + Acte 2 débloqués !', '#66ccff');
    this.hideAdmin();
  },

  unlockModMenu: function() {
    PVZ.State.modMenuEnabled = true;
    PVZ.Audio.victory();
    PVZ.UI.notify('Mod Menu activé pour vos parties !', '#ffdd55');
    this.hideAdmin();
  },

  showModMenu: function() {
    var m = document.getElementById('modMenu');
    m.style.display = 'flex';
    document.getElementById('modBodyWrap').style.display = 'block';
    document.getElementById('modClose').innerHTML = '&minus;';
    this._buildZombieGrid();
    this._initDrag();
    this._syncButtons();
  },

  hideModMenu: function() {
    document.getElementById('modMenu').style.display = 'none';
    PVZ.State.timeFrozen = false;
    PVZ.State.noCooldownMode = false;
  },

  toggleModCollapse: function() {
    var w = document.getElementById('modBodyWrap');
    var b = document.getElementById('modClose');
    var open = w.style.display !== 'none';
    w.style.display = open ? 'none' : 'block';
    b.innerHTML = open ? '+' : '&minus;';
  },

  modGiveSun: function() {
    PVZ.State.sun += 10000;
    PVZ.Audio.sun();
    PVZ.UI.notify('+10 000 Soleil !', '#ffdd44');
  },

  modToggleFreeze: function() {
    PVZ.State.timeFrozen = !PVZ.State.timeFrozen;
    this._syncButtons();
    PVZ.UI.notify(PVZ.State.timeFrozen ? 'Temps gelé !' : 'Temps relancé !', '#66ccff');
  },

  modToggleNoCool: function() {
    PVZ.State.noCooldownMode = !PVZ.State.noCooldownMode;
    this._syncButtons();
    PVZ.UI.notify(PVZ.State.noCooldownMode ? 'Cooldown x0 actif !' : 'Cooldown normal', '#ffee55');
  },

  modDropItem: function(type) {
    var cx = PVZ.Engine.cellCX(Math.floor(PVZ.State.COLS / 2));
    var cy = PVZ.Engine.cellCY(Math.floor(PVZ.State.ROWS / 2));
    PVZ.Engine.spawnItemDrop(type, cx, cy);
  },

  modKillAll: function() {
    PVZ.State.zombies.forEach(function(z) { if (!z.dead) { z.dead = true; z.deathProgress = 0; } });
    PVZ.UI.notify('Tous les zombies éliminés !', '#ff6644');
  },

  modInstantWin: function() {
    PVZ.Engine.triggerWin();
  },

  _syncButtons: function() {
    document.getElementById('modBtnFreeze').classList.toggle('active', PVZ.State.timeFrozen);
    document.getElementById('modBtnCool').classList.toggle('active', PVZ.State.noCooldownMode);
  },

  _buildZombieGrid: function() {
    if (this._gridBuilt) return;
    this._gridBuilt = true;
    var grid = document.getElementById('modZombieGrid');
    grid.innerHTML = '';
    PVZ.Zombies.ORDER.forEach(function(type) {
      var def = PVZ.Zombies.DATA[type];
      var card = document.createElement('div');
      card.className = 'mod-zombie-card';
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 60;
      PVZ.ZombieSprites.drawPreview(cv.getContext('2d'), type, 56, 60, 0);
      var nm = document.createElement('span'); nm.textContent = def.name.replace('Zombie ', '');
      card.appendChild(cv); card.appendChild(nm);
      card.onclick = function() {
        PVZ.Engine.spawnZombie(type);
        PVZ.UI.notify('Spawn : ' + def.name, '#ff9944');
      };
      grid.appendChild(card);
    });
  },

  _initDrag: function() {
    if (this._dragInit) return;
    this._dragInit = true;
    var panel = document.getElementById('modMenu');
    var handle = document.getElementById('modHandle');
    var dragging = false, ox = 0, oy = 0;
    function down(e) {
      var s = e.touches ? e.touches[0] : e;
      dragging = true;
      var r = panel.getBoundingClientRect();
      ox = s.clientX - r.left; oy = s.clientY - r.top;
    }
    function move(e) {
      if (!dragging) return;
      var s = e.touches ? e.touches[0] : e;
      panel.style.left = Math.max(0, Math.min(window.innerWidth - 80, s.clientX - ox)) + 'px';
      panel.style.top = Math.max(0, Math.min(window.innerHeight - 60, s.clientY - oy)) + 'px';
      panel.style.right = 'auto';
    }
    function up() { dragging = false; }
    handle.addEventListener('mousedown', down);
    handle.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', up);
  }
};

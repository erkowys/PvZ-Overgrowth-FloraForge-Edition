'use strict';
window.PVZ = window.PVZ || {};

PVZ.Mods = {
  CATALOG: {
    dmg_teller: {
      id: 'dmg_teller', name: 'DMG Teller', version: 'v1.0', author: 'PvZ: Overgrowth',
      desc: 'Affiche les dégâts flottants à l\'impact : rouge sur les zombies, magenta sur les plantes.'
    }
  },
  tab: 'browse',

  show: function() {
    PVZ.Audio.select();
    PVZ.UI.hideAllScreens();
    document.getElementById('modsBrowser').style.display = 'flex';
    this.showTab('browse');
  },

  hide: function() {
    PVZ.Audio.select();
    document.getElementById('modsBrowser').style.display = 'none';
    PVZ.UI.showMenu();
  },

  showTab: function(tab) {
    this.tab = tab;
    document.querySelectorAll('.mods-tab').forEach(function(b) { b.classList.remove('active'); });
    document.getElementById('mods-tab-' + tab).classList.add('active');
    this.render();
  },

  render: function() {
    var box = document.getElementById('modsContent');
    box.innerHTML = '';
    var S = PVZ.State;
    var self = this;

    Object.keys(this.CATALOG).forEach(function(id) {
      var m = self.CATALOG[id];
      var installed = !!S.modsInstalled[id];
      if (self.tab === 'installed' && !installed) return;

      var card = document.createElement('div');
      card.className = 'mod-card';
      var info = document.createElement('div');
      info.className = 'mod-card-info';
      info.innerHTML =
        '<div class="mod-card-name">' + m.name + ' <span style="font-size:11px;color:#aa88ff">' + m.version + '</span></div>' +
        '<div class="mod-card-meta">par ' + m.author + '</div>' +
        '<div class="mod-card-desc">' + m.desc + '</div>';
      card.appendChild(info);

      if (self.tab === 'browse') {
        var btn = document.createElement('button');
        btn.className = 'mod-action-btn' + (installed ? ' on' : '');
        btn.textContent = installed ? 'Installé' : 'Installer';
        btn.disabled = installed;
        btn.onclick = function() {
          S.modsInstalled[id] = true;
          S.modsActive[id] = true;
          S.save();
          PVZ.Audio.victory();
          PVZ.UI.notify(m.name + ' installé et activé !', '#88ffaa');
          self.render();
        };
        card.appendChild(btn);
      } else {
        var active = !!S.modsActive[id];
        var tBtn = document.createElement('button');
        tBtn.className = 'mod-action-btn ' + (active ? 'on' : 'off');
        tBtn.textContent = active ? 'ON' : 'OFF';
        tBtn.onclick = function() {
          S.modsActive[id] = !S.modsActive[id];
          S.save();
          PVZ.Audio.select();
          self.render();
        };
        var uBtn = document.createElement('button');
        uBtn.className = 'mod-action-btn off';
        uBtn.textContent = 'Suppr.';
        uBtn.onclick = function() {
          S.modsInstalled[id] = false;
          S.modsActive[id] = false;
          S.save();
          PVZ.Audio.select();
          self.render();
        };
        card.appendChild(tBtn);
        card.appendChild(uBtn);
      }
      box.appendChild(card);
    });

    if (box.children.length === 0) {
      box.innerHTML = '<div style="color:#888;text-align:center;padding:24px;">Aucun mod installé.</div>';
    }
  }
};

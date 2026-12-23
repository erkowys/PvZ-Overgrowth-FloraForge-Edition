import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { Audio } from './core-audio.js';
import { PlantArt } from './art-plants.js';
import { ZombieArt } from './art-zombies.js';
import { UI } from './ui-screens.js';
import { State } from './core-state.js';

export const Grimoire = {
  tab: 'plants',
  rafId: null,
  animTargets: [],
  _tipTO: null,

  open: function() {
    Audio.click();
    UI.showScreen('screen-grimoire');
    this.setTab('plants');
  },

  close: function() {
    Audio.click();
    this._stopAnim();
    this.hideTooltip();
    UI.openMenu();
  },

  _stopAnim: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.animTargets = [];
  },

  setTab: function(tab) {
    this.tab = tab;
    this._stopAnim();
    this.hideTooltip();
    document.getElementById('grimTabPlants').classList.toggle('active', tab === 'plants');
    document.getElementById('grimTabZombies').classList.toggle('active', tab === 'zombies');
    document.getElementById('grimDetail').innerHTML =
      '<div class="grim-empty">Sélectionne une entrée à gauche pour ouvrir sa fiche, sa capacité et ses fusions.</div>';

    var grid = document.getElementById('grimGrid');
    grid.innerHTML = '';
    var list = tab === 'plants' ? Plants.BASE_LIST.concat(Plants.EVENT_LIST || []) : Zombies.LIST;
    var self = this;

    list.forEach(function(id) {
      var data = tab === 'plants' ? Plants.DATA[id] : Zombies.DATA[id];
      var unlocked = tab === 'plants'
        ? (State.unlockedPlants.indexOf(id) >= 0 || State.ownedEventPlants.indexOf(id) >= 0 || (State.discoveredPlants && State.discoveredPlants.indexOf(id) >= 0))
        : (State.discoveredZombies && State.discoveredZombies.indexOf(id) >= 0);

      var tile = document.createElement('div');
      tile.className = 'grim-tile' + (unlocked ? '' : ' locked');
      var cv = document.createElement('canvas'); cv.width = 72; cv.height = 76;
      if (tab === 'plants') PlantArt.drawPreview(cv.getContext('2d'), id, 72, 76, 0);
      else ZombieArt.drawPreview(cv.getContext('2d'), id, 72, 76, 0);
      var sp = document.createElement('span'); sp.textContent = unlocked ? data.name : '???';
      tile.appendChild(cv); tile.appendChild(sp);
      tile.onclick = function() {
        Audio.click();
        grid.querySelectorAll('.grim-tile').forEach(function(t) { t.classList.remove('active'); });
        tile.classList.add('active');
        if (!unlocked) self._renderLocked(tab);
        else self._renderDetail(id, tab);
      };
      grid.appendChild(tile);
    });
  },

  _renderLocked: function(tab) {
    this._stopAnim();
    this.hideTooltip();
    var box = document.getElementById('grimDetail');
    box.innerHTML =
      '<div class="grim-empty">' +
        '<div style="font-size:34px;font-weight:900;color:#8e78b8;margin-bottom:10px;">???</div>' +
        '<p style="color:#d6dce8;font-size:14.5px;line-height:1.5;">' +
          (tab === 'plants'
            ? 'Entrée verrouillée.<br><b>Débloque cette plante</b> ou <b>pose-la au moins une fois</b> en combat pour révéler sa fiche !'
            : 'Entrée verrouillée.<br><b>Élimine ce zombie au moins une fois</b> en combat pour révéler sa fiche !') +
        '</p>' +
      '</div>';
  },

  _renderDetail: function(id, tab) {
    this._stopAnim();
    this.hideTooltip();
    var box = document.getElementById('grimDetail');
    box.innerHTML = '';
    var d = tab === 'plants' ? Plants.DATA[id] : Zombies.DATA[id];
    var self = this;

    var hero = document.createElement('div'); hero.className = 'grim-hero';
    var hcv = document.createElement('canvas'); hcv.width = 112; hcv.height = 120;
    this.animTargets.push({ cv: hcv, kind: tab, id: id });
    var hinfo = document.createElement('div');
    hinfo.innerHTML = '<h3 style="font-size:25px;color:#ffe678;">' + d.name + '</h3>' +
      '<span class="grim-role">' + d.role + '</span>';
    hero.appendChild(hcv); hero.appendChild(hinfo);
    box.appendChild(hero);

    var desc = document.createElement('p'); desc.className = 'grim-desc'; desc.textContent = d.desc;
    box.appendChild(desc);

    var stats = document.createElement('div'); stats.className = 'grim-stats';
    var pairs = tab === 'plants'
      ? [['Vie', d.hp + ' HP'], ['Coût', d.cost + ' soleils'], ['Dégâts', d.dmg > 0 ? d.dmg : '—'], ['Cadence', d.rate]]
      : [['Vie', d.hp + ' HP'], ['Armure HPT', d.hpt ? d.hpt + ' HPT' : 'Aucune'], ['Vitesse', d.speedTxt], ['Dégâts', d.dmg + '/morsure']];
    pairs.forEach(function(p) {
      var st = document.createElement('div'); st.className = 'gstat';
      st.innerHTML = '<small>' + p[0] + '</small><strong>' + p[1] + '</strong>';
      stats.appendChild(st);
    });

    // Ligne CAPACITÉ + bouton 'i' interactif !
    var capBox = document.createElement('div');
    capBox.className = 'gstat full';
    var capLbl = document.createElement('small'); capLbl.textContent = 'Capacité spéciale';
    var capRow = document.createElement('div'); capRow.className = 'cap-row';
    var capVal = document.createElement('strong'); capVal.textContent = d.ability ? d.ability.name : 'Aucune';
    capRow.appendChild(capVal);
    if (d.ability && d.ability.desc) {
      var ibtn = document.createElement('button');
      ibtn.className = 'info-i-btn';
      ibtn.textContent = 'i';
      ibtn.title = 'Voir le détail de la capacité';
      ibtn.onclick = function(e) {
        e.stopPropagation();
        Audio.click();
        self.showTooltip(d.ability.name, d.ability.desc, e);
      };
      capRow.appendChild(ibtn);
    }
    capBox.appendChild(capLbl); capBox.appendChild(capRow);
    stats.appendChild(capBox);
    box.appendChild(stats);

    if (tab === 'plants') {
      var recs = Plants.getRecipesFor(id);
      if (recs.length) {
        var tree = document.createElement('div'); tree.className = 'fusion-tree';
        tree.innerHTML = '<div class="fusion-tree-title">ARBRE DE FUSION &amp; &Eacute;VOLUTION</div>';
        recs.forEach(function(r) {
          var res = Plants.DATA[r.result];
          var row = document.createElement('div');
          row.className = 'recipe-row' + (r.kind === 'upgrade' ? ' upg' : '');

          var c1 = document.createElement('canvas'); c1.width = 48; c1.height = 50;
          PlantArt.drawPreview(c1.getContext('2d'), r.base, 48, 50, 0);
          var op1 = document.createElement('span'); op1.className = 'recipe-op'; op1.textContent = '+';

          var c2 = document.createElement('canvas'); c2.width = 48; c2.height = 50;
          if (r.withPlant) PlantArt.drawPreview(c2.getContext('2d'), r.withPlant, 48, 50, 0);
          else PlantArt.itemIcon(c2.getContext('2d'), r.withItem, 24, 28, 1.1);

          var op2 = document.createElement('span'); op2.className = 'recipe-op'; op2.textContent = '→';

          var c3 = document.createElement('canvas'); c3.width = 56; c3.height = 58;
          self.animTargets.push({ cv: c3, kind: 'plants', id: r.result });

          var ri = document.createElement('div'); ri.className = 'recipe-info';
          ri.innerHTML = '<strong>' + res.name + '</strong><span>' + res.hp + ' HP • ' + (res.dmg || 0) + ' dmg — ' + r.note + '</span>';

          if (res.ability && res.ability.desc) {
            var ib2 = document.createElement('button');
            ib2.className = 'info-i-btn'; ib2.textContent = 'i';
            ib2.onclick = function(e) { e.stopPropagation(); Audio.click(); self.showTooltip(res.ability.name, res.ability.desc, e); };
            ri.firstChild.appendChild(document.createTextNode(' '));
            ri.firstChild.appendChild(ib2);
          }

          row.appendChild(c1); row.appendChild(op1); row.appendChild(c2);
          row.appendChild(op2); row.appendChild(c3); row.appendChild(ri);
          tree.appendChild(row);
        });
        box.appendChild(tree);
      }
    }

    var frame = 0;
    function loop() {
      frame++;
      self.animTargets.forEach(function(t) {
        if (t.kind === 'plants') PlantArt.drawPreview(t.cv.getContext('2d'), t.id, t.cv.width, t.cv.height, frame);
        else ZombieArt.drawPreview(t.cv.getContext('2d'), t.id, t.cv.width, t.cv.height, frame);
      });
      self.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  },

  showTooltip: function(title, desc, e) {
    var tt = document.getElementById('grimTooltip');
    if (!tt) return;
    tt.innerHTML = '<div class="gt-title">' + title + '</div><div class="gt-body">' + desc + '</div>';
    tt.style.display = 'block';
    var tw = tt.offsetWidth || 280, th = tt.offsetHeight || 90;
    var x = Math.min(window.innerWidth - tw - 12, e.clientX + 14);
    var y = Math.min(window.innerHeight - th - 12, e.clientY + 14);
    tt.style.left = Math.max(10, x) + 'px';
    tt.style.top = Math.max(10, y) + 'px';
    clearTimeout(this._tipTO);
    this._tipTO = setTimeout(function() { tt.style.display = 'none'; }, 5000);
    document.addEventListener('click', function hideOnce() { tt.style.display = 'none'; }, { once: true });
  },

  hideTooltip: function() {
    var tt = document.getElementById('grimTooltip');
    if (tt) tt.style.display = 'none';
  }
};

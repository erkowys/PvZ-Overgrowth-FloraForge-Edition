'use strict';
window.OG = window.OG || {};

OG.Grimoire = {
  tab: 'plants',
  rafId: null,
  animTargets: [],

  open: function() {
    OG.Audio.click();
    OG.UI.showScreen('screen-grimoire');
    this.setTab('plants');
  },

  close: function() {
    OG.Audio.click();
    this._stopAnim();
    OG.UI.openMenu();
  },

  _stopAnim: function() {
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.animTargets = [];
  },

  setTab: function(tab) {
    this.tab = tab;
    this._stopAnim();
    document.getElementById('grimTabPlants').classList.toggle('active', tab === 'plants');
    document.getElementById('grimTabZombies').classList.toggle('active', tab === 'zombies');
    document.getElementById('grimDetail').innerHTML =
      '<div class="grim-empty">Sélectionne une entrée à gauche pour ouvrir sa fiche et ses fusions.</div>';

    var grid = document.getElementById('grimGrid');
    grid.innerHTML = '';
    var list = tab === 'plants' ? OG.Plants.BASE_LIST : OG.Zombies.LIST;
    var self = this;

    list.forEach(function(id) {
      var data = tab === 'plants' ? OG.Plants.DATA[id] : OG.Zombies.DATA[id];
      var tile = document.createElement('div');
      tile.className = 'grim-tile';
      var cv = document.createElement('canvas'); cv.width = 64; cv.height = 68;
      if (tab === 'plants') OG.PlantArt.drawPreview(cv.getContext('2d'), id, 64, 68, 0);
      else OG.ZombieArt.drawPreview(cv.getContext('2d'), id, 64, 68, 0);
      var sp = document.createElement('span'); sp.textContent = data.name;
      tile.appendChild(cv); tile.appendChild(sp);
      tile.onclick = function() {
        OG.Audio.click();
        grid.querySelectorAll('.grim-tile').forEach(function(t) { t.classList.remove('active'); });
        tile.classList.add('active');
        self._renderDetail(id, tab);
      };
      grid.appendChild(tile);
    });
  },

  _renderDetail: function(id, tab) {
    this._stopAnim();
    var box = document.getElementById('grimDetail');
    box.innerHTML = '';
    var d = tab === 'plants' ? OG.Plants.DATA[id] : OG.Zombies.DATA[id];

    var hero = document.createElement('div'); hero.className = 'grim-hero';
    var hcv = document.createElement('canvas'); hcv.width = 96; hcv.height = 104;
    this.animTargets.push({ cv: hcv, kind: tab, id: id });
    var hinfo = document.createElement('div');
    hinfo.innerHTML = '<h3 style="font-size:21px;color:#ffe678;">' + d.name + '</h3>' +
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
    box.appendChild(stats);

    // Arbre visuel des Fusions & Évolutions
    if (tab === 'plants') {
      var recs = OG.Plants.getRecipesFor(id);
      if (recs.length) {
        var tree = document.createElement('div'); tree.className = 'fusion-tree';
        tree.innerHTML = '<div class="fusion-tree-title">ARBRE DE FUSION &amp; &Eacute;VOLUTION</div>';
        var self = this;
        recs.forEach(function(r) {
          var res = OG.Plants.DATA[r.result];
          var row = document.createElement('div');
          row.className = 'recipe-row' + (r.kind === 'upgrade' ? ' upg' : '');

          var c1 = document.createElement('canvas'); c1.width = 44; c1.height = 46;
          OG.PlantArt.drawPreview(c1.getContext('2d'), r.base, 44, 46, 0);
          var op1 = document.createElement('span'); op1.className = 'recipe-op'; op1.textContent = '+';

          var c2 = document.createElement('canvas'); c2.width = 44; c2.height = 46;
          if (r.withPlant) OG.PlantArt.drawPreview(c2.getContext('2d'), r.withPlant, 44, 46, 0);
          else OG.PlantArt.itemIcon(c2.getContext('2d'), r.withItem, 22, 26, 1.05);

          var op2 = document.createElement('span'); op2.className = 'recipe-op'; op2.textContent = '→';

          var c3 = document.createElement('canvas'); c3.width = 52; c3.height = 54;
          self.animTargets.push({ cv: c3, kind: 'plants', id: r.result });

          var ri = document.createElement('div'); ri.className = 'recipe-info';
          ri.innerHTML = '<strong>' + res.name + '</strong><span>' + res.hp + ' HP • ' + (res.dmg || 0) + ' dmg — ' + r.note + '</span>';

          row.appendChild(c1); row.appendChild(op1); row.appendChild(c2);
          row.appendChild(op2); row.appendChild(c3); row.appendChild(ri);
          tree.appendChild(row);
        });
        box.appendChild(tree);
      }
    }

    var frame = 0, self2 = this;
    function loop() {
      frame++;
      self2.animTargets.forEach(function(t) {
        if (t.kind === 'plants') OG.PlantArt.drawPreview(t.cv.getContext('2d'), t.id, t.cv.width, t.cv.height, frame);
        else OG.ZombieArt.drawPreview(t.cv.getContext('2d'), t.id, t.cv.width, t.cv.height, frame);
      });
      self2.rafId = requestAnimationFrame(loop);
    }
    this.rafId = requestAnimationFrame(loop);
  }
};

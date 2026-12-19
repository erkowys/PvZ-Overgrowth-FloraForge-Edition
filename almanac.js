'use strict';
window.PVZ = window.PVZ || {};

PVZ.Almanac = {
  currentTab: 'plants',
  artRafId: null,
  evoRafId: null,
  artFrame: 0,
  evoCanvases: [],

  show: function() {
    PVZ.Audio.select();
    PVZ.UI.hideAllScreens();
    document.getElementById('almanac').style.display = 'flex';
    this.showTab('plants');
  },

  hide: function() {
    PVZ.Audio.select();
    this._stopArtLoop();
    this._stopEvoLoop();
    document.getElementById('almanac').style.display = 'none';
    PVZ.UI.showMenu();
  },

  _stopArtLoop: function() {
    if (this.artRafId) { cancelAnimationFrame(this.artRafId); this.artRafId = null; }
  },

  _stopEvoLoop: function() {
    if (this.evoRafId) { cancelAnimationFrame(this.evoRafId); this.evoRafId = null; }
    this.evoCanvases = [];
  },

  showTab: function(tab) {
    this.currentTab = tab;
    this._stopArtLoop();
    document.getElementById('almDetail').classList.remove('show');
    document.querySelectorAll('.alm-tab').forEach(function(b) { b.classList.remove('active'); });
    document.getElementById('alm-tab-' + tab).classList.add('active');

    var grid = document.getElementById('almGrid');
    grid.innerHTML = '';
    var ids = tab === 'plants' ? PVZ.Plants.BASE_ORDER : PVZ.Zombies.ORDER;
    var self = this;

    ids.forEach(function(id) {
      var item = tab === 'plants' ? PVZ.Plants.DATA[id] : PVZ.Zombies.DATA[id];
      var card = document.createElement('div');
      card.className = 'alm-card';
      var cv = document.createElement('canvas');
      cv.width = 68; cv.height = 72;
      if (tab === 'plants') PVZ.PlantSprites.drawCard(cv.getContext('2d'), id, 68, 72, 0);
      else PVZ.ZombieSprites.drawPreview(cv.getContext('2d'), id, 68, 72, 0);
      card.appendChild(cv);
      var nm = document.createElement('div');
      nm.className = 'alm-card-name';
      nm.textContent = item.name;
      card.appendChild(nm);
      card.onclick = function() { PVZ.Audio.select(); self._select(item, tab, card); };
      grid.appendChild(card);
    });
  },

  _select: function(item, tab, cardEl) {
    document.querySelectorAll('.alm-card').forEach(function(c) { c.classList.remove('active'); });
    cardEl.classList.add('active');
    document.getElementById('almDetail').classList.add('show');
    document.getElementById('almName').textContent = item.name;
    document.getElementById('almType').innerHTML =
      (tab === 'plants' ? 'Plante ' : 'Zombie ') +
      '<span class="alm-type-badge">' + item.role + '</span>';
    document.getElementById('almDesc').textContent = item.desc;

    var statsEl = document.getElementById('almStats');
    statsEl.innerHTML = '';
    var rows = tab === 'plants'
      ? [
          ['Vie', item.hp + ' HP', item.bars && item.bars.Vie],
          ['Dégâts', item.dmg > 0 ? item.dmg + ' dmg' : 'Aucun', item.bars && item.bars.Dégâts],
          ['Cadence', item.rate, null],
          ['Coût', item.cost + ' soleils', item.bars && item.bars.Coût]
        ]
      : [
          ['Vie', item.hp + ' HP', item.bars && item.bars.Vie],
          ['Vitesse', item.speedLabel, item.bars && item.bars.Vitesse],
          ['Dégâts', item.dmg + ' / morsure', null]
        ];
    if (item.hpt) rows.push(['Armure (HPT)', item.hpt + ' HPT', [item.hpt, 1000]]);
    rows.push(['Capacité', item.ability ? item.ability.name : 'Aucune', null, item.ability]);

    rows.forEach(function(r) {
      var box = document.createElement('div');
      box.className = 'alm-stat';
      var lbl = document.createElement('div');
      lbl.className = 'alm-stat-label'; lbl.textContent = r[0];
      var valRow = document.createElement('div');
      valRow.style.cssText = 'display:flex;align-items:center;';
      var val = document.createElement('div');
      val.className = 'alm-stat-val'; val.textContent = r[1];
      valRow.appendChild(val);
      if (r[3] && r[3].desc) {
        var btn = document.createElement('button');
        btn.className = 'alm-info-btn'; btn.textContent = 'i';
        btn.onclick = function(e) { e.stopPropagation(); PVZ.Almanac.showTooltip(r[3].name, r[3].desc, e); };
        valRow.appendChild(btn);
      }
      box.appendChild(lbl); box.appendChild(valRow);
      if (r[2]) {
        var bar = document.createElement('div'); bar.className = 'alm-stat-bar';
        var fill = document.createElement('div'); fill.className = 'alm-stat-bar-fill';
        fill.style.background = r[0].indexOf('HPT') >= 0 ? '#4488ff' : r[0] === 'Vie' ? '#40e840' : '#ffaa30';
        fill.style.width = Math.min(100, (r[2][0] / r[2][1]) * 100) + '%';
        bar.appendChild(fill); box.appendChild(bar);
      }
      statsEl.appendChild(box);
    });

    // Boutons Améliorations / Évolutions
    var extra = document.getElementById('almExtraBtns');
    extra.innerHTML = '';
    var self = this;
    if (tab === 'plants') {
      if (PVZ.Plants.UPGRADES[item.id]) {
        var bUpg = this._makeActionBtn('Améliorations', false, function() { self.showEvoPanel(item.id, 'upgrade'); });
        extra.appendChild(bUpg);
      }
      if (PVZ.Plants.EVOLUTIONS[item.id]) {
        var bEvo = this._makeActionBtn('Évolutions / Fusions', true, function() { self.showEvoPanel(item.id, 'evo'); });
        extra.appendChild(bEvo);
      }
    }

    // Boucle d'animation propre (annulée à chaque changement ou fermeture)
    this._stopArtLoop();
    var artCv = document.getElementById('almArtCanvas');
    var actx = artCv.getContext('2d');
    this.artFrame = 0;
    function loop() {
      self.artFrame++;
      if (tab === 'plants') PVZ.PlantSprites.drawCard(actx, item.id, artCv.width, artCv.height, self.artFrame);
      else PVZ.ZombieSprites.drawPreview(actx, item.id, artCv.width, artCv.height, self.artFrame);
      self.artRafId = requestAnimationFrame(loop);
    }
    this.artRafId = requestAnimationFrame(loop);
  },

  _makeActionBtn: function(label, isEvo, onClick) {
    var btn = document.createElement('button');
    btn.style.cssText = isEvo
      ? 'display:flex;align-items:center;justify-content:center;gap:6px;margin-top:8px;width:100%;background:linear-gradient(135deg,#44207a,#8844cc);border:2px solid #cc88ff;color:#fff;font-size:13px;font-weight:700;padding:8px;border-radius:10px;cursor:pointer;'
      : 'display:flex;align-items:center;justify-content:center;gap:6px;margin-top:8px;width:100%;background:linear-gradient(135deg,#0d2e0d,#1a5a1a);border:2px solid #4aee4a;color:#a0ffa0;font-size:13px;font-weight:700;padding:8px;border-radius:10px;cursor:pointer;';
    var icon = document.createElement('canvas'); icon.width = 16; icon.height = 16;
    if (isEvo) PVZ.PlantSprites.evoCrystal(icon, true);
    else PVZ.PlantSprites.upgradeArrow(icon, true);
    btn.appendChild(icon);
    btn.appendChild(document.createTextNode(label));
    btn.onclick = onClick;
    return btn;
  },

  showEvoPanel: function(plantId, mode) {
    PVZ.Audio.select();
    this._stopEvoLoop();
    var isUpg = (mode === 'upgrade');
    var list = isUpg ? (PVZ.Plants.UPGRADES[plantId] || []) : (PVZ.Plants.EVOLUTIONS[plantId] || []);
    document.getElementById('evoPanelTitle').textContent = isUpg ? 'Améliorations' : 'Évolutions & Fusions';
    document.getElementById('evoPanelSub').textContent = PVZ.Plants.DATA[plantId].name.toUpperCase();
    var grid = document.getElementById('evoGrid');
    grid.innerHTML = '';
    this.evoCanvases = [];

    var self = this;
    list.forEach(function(entry) {
      var card = document.createElement('div');
      card.className = 'evo-card' + (isUpg ? ' upg-theme' : '');
      var row = document.createElement('div'); row.className = 'evo-row';
      var cv = document.createElement('canvas');
      cv.width = 96; cv.height = 104;
      cv.style.cssText = 'border-radius:12px;background:rgba(0,0,0,.4);flex-shrink:0;border:1px solid rgba(255,255,255,.15);';
      self.evoCanvases.push({ cv: cv, id: entry.id });

      var info = document.createElement('div'); info.style.flex = '1';
      info.innerHTML =
        '<div class="evo-card-name">' + entry.name + '</div>' +
        '<div class="evo-card-desc">' + entry.desc + '</div>' +
        '<div class="evo-stats">' +
          '<span class="evo-stat">HP ' + entry.stats.hp + '</span>' +
          '<span class="evo-stat">DMG ' + entry.stats.dmg + '</span>' +
          '<span class="evo-stat">' + entry.stats.rate + '</span>' +
        '</div>' +
        '<div class="evo-req">' + entry.req + '</div>';
      row.appendChild(cv); row.appendChild(info); card.appendChild(row);

      var pwr = document.createElement('div'); pwr.className = 'evo-power-bar';
      for (var gi = 0; gi < (entry.maxPower || 6); gi++) {
        var gem = document.createElement('canvas'); gem.width = 20; gem.height = 20;
        if (isUpg) PVZ.PlantSprites.upgradeArrow(gem, gi < entry.powerLevel);
        else PVZ.PlantSprites.evoCrystal(gem, gi < entry.powerLevel);
        pwr.appendChild(gem);
      }
      card.appendChild(pwr);
      grid.appendChild(card);
    });

    document.getElementById('evoPanel').style.display = 'flex';
    var frame = 0;
    function loopEvo() {
      frame++;
      self.evoCanvases.forEach(function(item) {
        PVZ.PlantSprites.drawCard(item.cv.getContext('2d'), item.id, item.cv.width, item.cv.height, frame);
      });
      self.evoRafId = requestAnimationFrame(loopEvo);
    }
    this.evoRafId = requestAnimationFrame(loopEvo);
  },

  hideEvoPanel: function() {
    PVZ.Audio.select();
    this._stopEvoLoop();
    document.getElementById('evoPanel').style.display = 'none';
  },

  showTooltip: function(name, desc, e) {
    var tt = document.getElementById('almTooltipDiv');
    tt.innerHTML = '<div class="alm-tooltip-title">' + name + '</div>' + desc;
    tt.classList.add('show');
    var x = Math.min(window.innerWidth - 270, e.clientX + 12);
    var y = Math.max(10, Math.min(window.innerHeight - 110, e.clientY + 12));
    tt.style.left = x + 'px'; tt.style.top = y + 'px';
    clearTimeout(this._tipTO);
    this._tipTO = setTimeout(function() { tt.classList.remove('show'); }, 3500);
  }
};

'use strict';
window.PVZ = window.PVZ || {};

PVZ.UI = {
  _notifTO: null,

  hideAllScreens: function() {
    ['menu', 'chapterSelect', 'actSelect', 'worldMap', 'plantPick', 'almanac', 'evoPanel', 'modsBrowser', 'settings', 'game'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    PVZ.WorldMap.stop();
  },

  showMenu: function() {
    this.hideAllScreens();
    document.getElementById('menu').style.display = 'flex';
  },

  showChapterSelect: function() {
    PVZ.Audio.select();
    this.hideAllScreens();
    var grid = document.getElementById('chapterGrid');
    grid.innerHTML = '';
    var self = this;
    PVZ.Levels.CHAPTERS.forEach(function(ch, idx) {
      var card = document.createElement('div');
      card.className = 'chapter-card' + (ch.locked ? ' locked' : '');
      card.innerHTML =
        '<div class="ch-badge-icon">C' + (idx + 1) + '</div>' +
        '<div class="ch-info">' +
          '<div class="ch-num">Chapitre ' + (idx + 1) + '</div>' +
          '<div class="ch-title">' + ch.title + '</div>' +
          '<div class="ch-desc">' + ch.desc + '</div>' +
        '</div>' +
        '<div class="status-badge ' + (ch.locked ? 'lock' : 'avail') + '">' + (ch.locked ? 'Bientôt' : 'Disponible') + '</div>';
      if (!ch.locked) card.onclick = function() { self.showActSelect(idx); };
      grid.appendChild(card);
    });
    document.getElementById('chapterSelect').style.display = 'flex';
  },

  showActSelect: function(chIdx) {
    PVZ.Audio.select();
    PVZ.State.currentChapterIdx = chIdx;
    var ch = PVZ.Levels.CHAPTERS[chIdx];
    this.hideAllScreens();
    document.getElementById('actSelectBg').style.background = PVZ.Levels.ACT_BG.plains;
    document.getElementById('actSelectTitle').textContent = 'Chapitre ' + (chIdx + 1) + ' — ' + ch.title;
    var grid = document.getElementById('actGrid');
    grid.innerHTML = '';
    ch.acts.forEach(function(act, idx) {
      var card = document.createElement('div');
      card.className = 'act-card' + (act.locked ? ' locked' : '');
      card.innerHTML =
        '<div class="ch-badge-icon">A' + (idx + 1) + '</div>' +
        '<div class="ch-info">' +
          '<div class="ch-num">Acte ' + (idx + 1) + '</div>' +
          '<div class="ch-title">' + act.title + '</div>' +
          '<div class="ch-desc">' + act.desc + '</div>' +
        '</div>' +
        '<div class="status-badge ' + (act.locked ? 'lock' : 'avail') + '">' + (act.locked ? 'Verrouillé' : 'Jouer') + '</div>';
      if (!act.locked) card.onclick = function() { PVZ.WorldMap.show(act.id); };
      grid.appendChild(card);
    });
    document.getElementById('actSelect').style.display = 'flex';
  },

  startSelectedLevel: function() {
    if (!PVZ.State.selectedTooltipLevel) return;
    PVZ.State.currentLevel = PVZ.State.selectedTooltipLevel;
    PVZ.State.syncUnlocks();
    this.showPickScreen();
  },

  showPickScreen: function() {
    PVZ.State.levelDeck = [];
    this.hideAllScreens();
    document.getElementById('plantPick').style.display = 'block';
    document.getElementById('ppDeckMax').textContent = PVZ.State.MAX_DECK;
    this._renderPickScreen();
  },

  cancelPickScreen: function() {
    var cfg = PVZ.Levels.getConfig(PVZ.State.currentLevel);
    PVZ.WorldMap.show(cfg.act);
  },

  _renderPickScreen: function() {
    var S = PVZ.State;
    var self = this;

    // Deck slots
    var deck = document.getElementById('ppDeck');
    deck.innerHTML = '';
    document.getElementById('ppDeckCount').textContent = S.levelDeck.length;
    S.levelDeck.forEach(function(pid, idx) {
      var pd = PVZ.Plants.DATA[pid];
      var slot = document.createElement('div'); slot.className = 'pp-slot filled';
      var cv = document.createElement('canvas'); cv.width = 48; cv.height = 44;
      PVZ.PlantSprites.drawCard(cv.getContext('2d'), pid, 48, 44, 0);
      slot.appendChild(cv);
      slot.innerHTML += '<div class="pp-name">' + pd.name + '</div><div class="pp-cost">' + pd.cost + '</div>';
      slot.firstChild.replaceWith(cv);
      slot.onclick = function() { S.levelDeck.splice(idx, 1); PVZ.Audio.select(); self._renderPickScreen(); };
      deck.appendChild(slot);
    });
    for (var i = S.levelDeck.length; i < S.MAX_DECK; i++) {
      var empty = document.createElement('div'); empty.className = 'pp-slot';
      empty.innerHTML = '<span style="color:#4a8a4a;font-size:20px;">+</span>';
      deck.appendChild(empty);
    }

    // Plantes disponibles
    var avail = document.getElementById('ppAvail');
    avail.innerHTML = '';
    PVZ.Plants.BASE_ORDER.forEach(function(pid) {
      var pd = PVZ.Plants.DATA[pid];
      var unlocked = S.unlockedPlants.indexOf(pid) >= 0;
      var inDeck = S.levelDeck.indexOf(pid) >= 0;
      var opt = document.createElement('div');
      opt.className = 'pp-opt' + (inDeck ? ' in-deck' : '') + (unlocked ? '' : ' locked-pp');
      var cv = document.createElement('canvas'); cv.width = 48; cv.height = 44;
      PVZ.PlantSprites.drawCard(cv.getContext('2d'), pid, 48, 44, 0);
      opt.appendChild(cv);
      var nm = document.createElement('div'); nm.className = 'pp-name'; nm.textContent = pd.name;
      var co = document.createElement('div'); co.className = 'pp-cost'; co.textContent = pd.cost;
      opt.appendChild(nm); opt.appendChild(co);
      if (unlocked && !inDeck && S.levelDeck.length < S.MAX_DECK) {
        opt.onclick = function() { S.levelDeck.push(pid); PVZ.Audio.select(); self._renderPickScreen(); };
      }
      avail.appendChild(opt);
    });

    // Zombies du niveau
    var list = document.getElementById('ppZombieList');
    list.innerHTML = '';
    var plan = PVZ.Levels.WAVE_PLANS[S.currentLevel] || [];
    var seen = {};
    plan.forEach(function(wv) { wv.forEach(function(e) { seen[e.type] = true; }); });
    if (PVZ.Levels.getConfig(S.currentLevel).hasBoss) seen.gargantuar = true;
    PVZ.Zombies.ORDER.filter(function(t) { return seen[t]; }).forEach(function(zt) {
      var def = PVZ.Zombies.DATA[zt];
      var card = document.createElement('div'); card.className = 'pp-zcard';
      var cv = document.createElement('canvas'); cv.width = 48; cv.height = 54;
      PVZ.ZombieSprites.drawPreview(cv.getContext('2d'), zt, 48, 54, 0);
      card.appendChild(cv);
      var nm = document.createElement('div'); nm.className = 'pp-zname'; nm.textContent = def.name;
      var hp = document.createElement('div'); hp.className = 'pp-zhp'; hp.textContent = def.hp + ' HP' + (def.hpt ? ' +' + def.hpt : '');
      card.appendChild(nm); card.appendChild(hp);
      list.appendChild(card);
    });

    document.getElementById('ppStartBtn').disabled = S.levelDeck.length === 0;
  },

  startGameFromPick: function() {
    if (PVZ.State.levelDeck.length === 0) return;
    PVZ.Engine.start();
  },

  buildHudCards: function() {
    var hc = document.getElementById('hudCards');
    hc.innerHTML = '';
    var sz = PVZ.State.pcMode ? 56 : 48;
    PVZ.State.levelDeck.forEach(function(pid) {
      var pd = PVZ.Plants.DATA[pid];
      var card = document.createElement('div');
      card.className = 'plant-card';
      card.id = 'card-' + pid;
      card.style.width = sz + 'px';
      card.style.height = (sz - 2) + 'px';
      card.onclick = function() { PVZ.Engine.selectPlant(pid); };
      var cv = document.createElement('canvas');
      cv.width = sz - 8; cv.height = sz - 10;
      PVZ.PlantSprites.drawCard(cv.getContext('2d'), pid, cv.width, cv.height, 0);
      card.appendChild(cv);
      var co = document.createElement('span'); co.className = 'cost'; co.textContent = pd.cost;
      var ov = document.createElement('div'); ov.className = 'cooldown-overlay'; ov.id = 'cool-' + pid;
      card.appendChild(co); card.appendChild(ov);
      hc.appendChild(card);
    });
    PVZ.PlantSprites.shovel(document.getElementById('shovelBtn'), PVZ.State.shovelMode);
  },

  clearCardSelection: function() {
    document.querySelectorAll('.plant-card').forEach(function(c) { c.classList.remove('selected'); });
  },

  updateCardCooldowns: function() {
    var S = PVZ.State;
    S.levelDeck.forEach(function(pid) {
      var el = document.getElementById('card-' + pid);
      var ov = document.getElementById('cool-' + pid);
      if (!el || !ov) return;
      var cd = S.plantCooldowns[pid] || 0;
      var maxCd = PVZ.Plants.DATA[pid].cooldown || 1;
      el.classList.toggle('cooling', cd > 0);
      ov.style.height = cd > 0 ? Math.min(100, (cd / maxCd) * 100) + '%' : '0%';
    });
  },

  updateWaveUI: function() {
    var S = PVZ.State;
    var fill = document.getElementById('waveGaugeFill');
    var lbl = document.getElementById('waveLabel');
    var prog = document.getElementById('waveProgressFill');
    if (fill) fill.style.width = Math.round(S.gaugeProgress * 100) + '%';
    if (lbl) {
      if (S.waveState === 'frozen') lbl.textContent = 'Préparation...';
      else if (S.waveState === 'boss') lbl.textContent = 'BOSS : GARGANTUAR !';
      else lbl.textContent = S.wave >= S.totalWaves ? 'Vague FINALE !' : 'Vague ' + S.wave + '/' + S.totalWaves;
    }
    if (prog) {
      var alive = S.zombies.filter(function(z) { return !z.dead; }).length;
      var pct = S.zombiesThisWave > 0 ? Math.min(100, (alive / S.zombiesThisWave) * 100) : 0;
      prog.style.width = pct + '%';
    }
  },

  // ── PARAMETRES ──
  showSettings: function() {
    PVZ.Audio.select();
    this.hideAllScreens();
    this.syncSettingsUI();
    document.getElementById('settings').style.display = 'flex';
  },

  syncSettingsUI: function() {
    var S = PVZ.State;
    document.querySelectorAll('.diff-card').forEach(function(el) { el.classList.remove('selected'); });
    var dCard = document.getElementById('diff-' + S.difficulty);
    if (dCard) dCard.classList.add('selected');
    document.getElementById('diffPreview').textContent = S.DIFF[S.difficulty].desc;

    var hpBtn = document.getElementById('hpTextToggle');
    hpBtn.textContent = S.showHPText ? 'ON' : 'OFF';
    hpBtn.classList.toggle('active', S.showHPText);

    var lsBtn = document.getElementById('landscapeToggle');
    lsBtn.textContent = S.landscapeMode ? 'ON' : 'OFF';
    lsBtn.classList.toggle('active', S.landscapeMode);

    var pcBtn = document.getElementById('pcModeToggle');
    pcBtn.textContent = S.pcMode ? 'ON' : 'OFF';
    pcBtn.classList.toggle('active', S.pcMode);
    document.body.classList.toggle('pc-mode', S.pcMode);
  },

  setDiff: function(d) {
    PVZ.State.difficulty = d;
    PVZ.State.save();
    PVZ.Audio.select();
    this.syncSettingsUI();
  },

  toggleHPText: function() {
    PVZ.State.showHPText = !PVZ.State.showHPText;
    PVZ.State.save();
    this.syncSettingsUI();
  },

  toggleLandscape: function() {
    PVZ.State.landscapeMode = !PVZ.State.landscapeMode;
    PVZ.State.save();
    this.syncSettingsUI();
    if (PVZ.State.running) PVZ.Engine.applyLayout();
  },

  togglePCMode: function() {
    PVZ.State.pcMode = !PVZ.State.pcMode;
    PVZ.State.save();
    this.syncSettingsUI();
    if (PVZ.State.running) PVZ.Engine.applyLayout();
  },

  resetSave: function() {
    if (!confirm('Réinitialiser toute votre progression ?')) return;
    PVZ.State.resetSave();
    this.notify('Progression réinitialisée.', '#ffaa44');
  },

  notify: function(msg, col) {
    var el = document.getElementById('notif');
    if (!el) return;
    el.textContent = msg;
    el.style.color = col || '#fff';
    el.style.opacity = '1';
    clearTimeout(this._notifTO);
    this._notifTO = setTimeout(function() { el.style.opacity = '0'; }, 2000);
  }
};

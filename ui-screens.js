'use strict';
window.OG = window.OG || {};

OG.UI = {
  _toastTO: null,

  showScreen: function(id) {
    document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
    if (id === 'screen-menu') OG.TitleBg.start();
    else OG.TitleBg.stop();
    if (id !== 'screen-worldmap') OG.WorldMap.stop();
  },

  openMenu: function() {
    this.showScreen('screen-menu');
    var S = OG.State;
    var elL = document.getElementById('menuStatLvl');
    var elP = document.getElementById('menuStatPlants');
    var elD = document.getElementById('menuStatDiff');
    if (elL) elL.textContent = 'Level ' + Math.min(15, S.unlockedLevels);
    var elE = document.getElementById('menuStatEndless');
    if (elE) elE.textContent = 'Wave ' + S.endlessBestWave;
    if (elP) elP.textContent = S.unlockedPlants.length + ' / ' + OG.Plants.BASE_LIST.length;
    if (elD) elD.textContent = S.difficulty === 'easy' ? 'Easy' : S.difficulty === 'hardcore' ? 'Hardcore' : 'Normal';
    this._renderMenuSpotlight();
  },

  _renderMenuSpotlight: function() {
    var box = document.getElementById('menuSpotlightText');
    var prog = document.getElementById('menuProgFill');
    if (prog) {
      var done = Math.max(0, Math.min(15, OG.State.unlockedLevels - 1));
      prog.style.width = Math.round((done / 15) * 100) + '%';
    }
    if (!box) return;
    var tips = [
      { id: 'solar_lotus',  html: '<b>Solar Lotus :</b> Fusionne Sunflower + Eggplant pour produire du soleil et envoyer des ondes de soin autour de lui.' },
      { id: 'toxic_berry',  html: '<b>Toxic Berry :</b> Fusionne Strawberry + Puff-Shroom pour une rafale de gaz toxique sur 5 cases.' },
      { id: 'iron_chomper', html: '<b>Iron Chomper :</b> Pose un Seau sur un Chomper pour obtenir 350 HP, 80 dmg et une digestion en 10s.' },
      { id: 'sun_shooter',  html: '<b>Sun Shooter :</b> Craft un Repeater (45% de drop de Pea Fragment en pierre), puis pose-le sur un Sunflower !' },
      { id: 'rugby_nut',    html: '<b>Rugby Nut :</b> Pose un Casque Rugby sur un Wall-Nut (40%) : 1000 HPT + projection du casque sur toute la rangée !' }
    ];
    var pick = tips[Math.floor(Math.random() * tips.length)];
    box.innerHTML = pick.html;
    OG.TitleBg.spotPlantId = pick.id;
  },
  quickContinue: function() {
    OG.Audio.click();
    OG.State.endlessMode = false;
    OG.State.levelId = Math.min(15, OG.State.unlockedLevels);
    OG.State.syncUnlocks();
    this.openPick();
  },
  openEndless: function() {
    OG.Audio.click();
    OG.State.endlessMode = true;
    OG.State.levelId = 10;
    OG.State.syncUnlocks();
    this.openPick();
  },
  openChangelog: function() { OG.Audio.click(); this.showScreen('screen-changelog'); },

  openChapters: function() {
    OG.Audio.click();
    this.showScreen('screen-chapters');
    var list = document.getElementById('chapterList'); list.innerHTML = '';
    var self = this;
    OG.Levels.CHAPTERS.forEach(function(ch, idx) {
      var card = document.createElement('div');
      card.className = 'select-card' + (ch.locked ? ' locked' : '');
      card.innerHTML =
        '<div class="card-emblem">CH ' + (idx + 1) + '</div>' +
        '<div class="card-body"><div class="card-title">' + ch.title + '</div><div class="card-desc">' + ch.desc + '</div></div>' +
        '<span class="pill-state ' + (ch.locked ? 'closed' : 'open') + '">' + (ch.locked ? 'Bientôt' : 'Ouvrir') + '</span>';
      if (!ch.locked) card.onclick = function() { self.openActs(idx); };
      list.appendChild(card);
    });
  },

  openActs: function(chIdx) {
    OG.Audio.click();
    OG.State.chapterIdx = chIdx;
    var ch = OG.Levels.CHAPTERS[chIdx];
    this.showScreen('screen-acts');
    document.getElementById('actKicker').textContent = 'CHAPITRE ' + (chIdx + 1);
    document.getElementById('actHeading').textContent = ch.title;
    var list = document.getElementById('actList'); list.innerHTML = '';
    ch.acts.forEach(function(act, idx) {
      var card = document.createElement('div');
      card.className = 'select-card' + (act.locked ? ' locked' : '');
      card.innerHTML =
        '<div class="card-emblem">A' + (idx + 1) + '</div>' +
        '<div class="card-body"><div class="card-title">' + act.title + '</div><div class="card-desc">' + act.desc + '</div></div>' +
        '<span class="pill-state ' + (act.locked ? 'closed' : 'open') + '">' + (act.locked ? 'Verrouillé' : 'Jouer') + '</span>';
      if (!act.locked) card.onclick = function() { OG.WorldMap.open(act.id); };
      list.appendChild(card);
    });
  },

  openPickFromMap: function() {
    if (!OG.State.selectedMapLevel) return;
    OG.State.endlessMode = false;
    OG.State.levelId = OG.State.selectedMapLevel;
    OG.State.syncUnlocks();
    this.openPick();
  },

  openPick: function() {
    var S = OG.State;
    S.deck = (S.lastDeck || []).filter(function(pid) {
      return S.unlockedPlants.indexOf(pid) >= 0;
    }).slice(0, S.MAX_DECK);
    this.showScreen('screen-pick');
    var cfg = OG.Levels.get(OG.State.levelId);
    document.getElementById('pickLevelTag').textContent = OG.State.endlessMode ? ('ENDLESS • BEST WAVE ' + OG.State.endlessBestWave) : (cfg.name.toUpperCase() + ' • ' + cfg.waves + ' VAGUES');
    document.getElementById('pickMax').textContent = OG.State.MAX_DECK;
    document.getElementById('pickInfoBar').textContent = 'Survole une plante pour consulter son rôle et ses statistiques.';
    this._renderPick();
  },

  backFromPick: function() { if (OG.State.endlessMode) { OG.State.endlessMode = false; this.openMenu(); } else OG.WorldMap.open(OG.Levels.get(OG.State.levelId).act); },

  _renderPick: function() {
    var S = OG.State, self = this;
    document.getElementById('pickCount').textContent = S.deck.length;

    var deckBox = document.getElementById('pickDeck'); deckBox.innerHTML = '';
    S.deck.forEach(function(pid, idx) {
      var pd = OG.Plants.DATA[pid];
      var slot = document.createElement('div'); slot.className = 'seed-slot card';
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 54;
      OG.PlantArt.drawPreview(cv.getContext('2d'), pid, 56, 54, 0);
      slot.appendChild(cv);
      slot.insertAdjacentHTML('beforeend', '<span class="seed-name">' + pd.name + '</span><span class="seed-cost">' + pd.cost + '</span>');
      slot.onclick = function() { S.deck.splice(idx, 1); OG.Audio.click(); self._renderPick(); };
      deckBox.appendChild(slot);
    });
    for (var i = S.deck.length; i < S.MAX_DECK; i++) {
      var em = document.createElement('div'); em.className = 'seed-slot';
      em.innerHTML = '<span style="color:#6c8c6c;font-size:22px;">+</span>';
      deckBox.appendChild(em);
    }

    var infoBar = document.getElementById('pickInfoBar');
    var avail = document.getElementById('pickAvail'); avail.innerHTML = '';
    OG.Plants.BASE_LIST.forEach(function(pid) {
      var pd = OG.Plants.DATA[pid];
      var unl = S.unlockedPlants.indexOf(pid) >= 0;
      var inD = S.deck.indexOf(pid) >= 0;
      var slot = document.createElement('div');
      slot.className = 'seed-slot card' + ((!unl || inD) ? ' disabled' : '');
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 54;
      OG.PlantArt.drawPreview(cv.getContext('2d'), pid, 56, 54, 0);
      slot.appendChild(cv);
      slot.insertAdjacentHTML('beforeend', '<span class="seed-name">' + pd.name + '</span><span class="seed-cost">' + pd.cost + '</span>');
      slot.onmouseenter = function() {
        infoBar.innerHTML = '<b>' + pd.name + '</b> (' + pd.role + ') &mdash; <b>' + pd.cost + '</b> soleils &bull; <b>' + pd.hp + ' HP</b> : ' + pd.desc;
      };
      if (unl && !inD && S.deck.length < S.MAX_DECK) {
        slot.onclick = function() { S.deck.push(pid); OG.Audio.click(); self._renderPick(); };
      }
      avail.appendChild(slot);
    });

    var zBox = document.getElementById('pickZombies'); zBox.innerHTML = '';
    var seen = {};
    (OG.Levels.WAVES[S.levelId] || []).forEach(function(w) { w.forEach(function(e) { seen[e.type] = true; }); });
    if (OG.Levels.get(S.levelId).hasBoss) seen.gargantuar = true;
    OG.Zombies.LIST.filter(function(t) { return seen[t]; }).forEach(function(zt) {
      var def = OG.Zombies.DATA[zt];
      var chip = document.createElement('div'); chip.className = 'threat-chip';
      var cv = document.createElement('canvas'); cv.width = 52; cv.height = 56;
      OG.ZombieArt.drawPreview(cv.getContext('2d'), zt, 52, 56, 0);
      chip.appendChild(cv);
      chip.insertAdjacentHTML('beforeend', '<span>' + def.name.replace('Zombie ', '') + '</span><small>' + def.hp + ' HP</small>');
      zBox.appendChild(chip);
    });

    document.getElementById('btnStartBattle').disabled = S.deck.length === 0;
  },

  clearDeck: function() { OG.State.deck = []; OG.Audio.click(); this._renderPick(); },
  autoFillDeck: function() {
    var S = OG.State;
    var pref = ['sunflower', 'sun_shroom', 'peashooter', 'strawberry', 'wallnut', 'puf_shroom', 'chomper', 'eggplant', 'cherry_bomb'];
    pref.forEach(function(pid) {
      if (S.deck.length < S.MAX_DECK && S.unlockedPlants.indexOf(pid) >= 0 && S.deck.indexOf(pid) < 0) {
        S.deck.push(pid);
      }
    });
    OG.Audio.click(); this._renderPick();
  },
  launchBattle: function() { if (OG.State.deck.length) { OG.State.lastDeck = OG.State.deck.slice(); OG.State.save(); OG.Engine.start(); } },

  buildHud: function() {
    var sunCv = document.getElementById('hudSunIcon');
    OG.PlantArt.sunOrb(sunCv.getContext('2d'), 16, 16, 10);

    var deck = document.getElementById('hudDeck'); deck.innerHTML = '';
    OG.State.deck.forEach(function(pid, idx) {
      var pd = OG.Plants.DATA[pid];
      var c = document.createElement('div'); c.className = 'hud-card'; c.id = 'hcard-' + pid;
      var cv = document.createElement('canvas'); cv.width = 78; cv.height = 70;
      OG.PlantArt.drawPreview(cv.getContext('2d'), pid, 78, 70, 0);
      c.appendChild(cv);
      c.insertAdjacentHTML('beforeend',
        '<span class="hud-card-key">' + (idx + 1) + '</span>' +
        '<span class="hud-card-cost">' + pd.cost + '</span>' +
        '<span class="hud-card-miss" id="hmiss-' + pid + '"></span>' +
        '<div class="hud-card-cd" id="hcd-' + pid + '"></div>');
      c.onclick = function() { OG.Engine.selectPlant(pid); };
      deck.appendChild(c);
    });

    var flags = document.getElementById('hudWaveFlags'); flags.innerHTML = '';
    for (var i = 1; i < OG.State.totalWaves; i++) {
      var mk = document.createElement('div'); mk.className = 'w-flag-mark';
      mk.style.left = (i / OG.State.totalWaves * 100) + '%';
      flags.appendChild(mk);
    }
    this.syncHeldSlot();
    OG.PlantArt.shovel(document.getElementById('shovelCanvas'), false);
    var mp = document.getElementById('btnMultiPlant');
    if (mp) mp.classList.toggle('active', OG.State.multiPlant);
    var mb = document.getElementById('btnMute');
    if (mb) { mb.textContent = OG.State.muted ? 'MUTE' : 'SFX'; mb.classList.toggle('muted', OG.State.muted); }
  },

  syncHeldSlot: function() {
    var slot = document.getElementById('hudItemSlot');
    var cv = document.getElementById('hudItemCanvas');
    var lbl = document.getElementById('hudItemLabel');
    var ct = cv.getContext('2d');
    ct.clearRect(0, 0, cv.width, cv.height);
    var h = OG.State.heldItem;
    slot.classList.toggle('empty', !h);
    if (!h) { lbl.textContent = 'Vide'; return; }
    OG.PlantArt.itemIcon(ct, h, 19, 22, 1.0);
    lbl.textContent = h === 'bucket' ? 'Bucket' : h === 'helmet' ? 'Helmet' : 'Pea Frag.';
  },

  updateHudTick: function() {
    var S = OG.State;
    document.getElementById('hudSunVal').textContent = S.sun;
    S.deck.forEach(function(pid) {
      var card = document.getElementById('hcard-' + pid);
      var ov = document.getElementById('hcd-' + pid);
      if (!card || !ov) return;
      var pd = OG.Plants.DATA[pid];
      var cd = S.cooldowns[pid] || 0, max = pd.cooldown || 1;
      card.classList.toggle('cooling', cd > 0);
      var unaff = S.sun < pd.cost;
      card.classList.toggle('unaffordable', unaff);
      var ms = document.getElementById('hmiss-' + pid);
      if (ms) ms.textContent = unaff ? ('-' + (pd.cost - S.sun)) : '';
      ov.style.height = cd > 0 ? Math.min(100, cd / max * 100) + '%' : '0%';
    });
    document.getElementById('hudWaveFill').style.width = Math.round(S.gaugeProgress * 100) + '%';
    var wt = S.waveState === 'frozen' ? 'Préparation...'
      : S.waveState === 'boss' ? 'BOSS : GARGANTUAR !'
      : S.endlessMode ? ('ENDLESS — Wave ' + S.wave)
      : (S.wave >= S.totalWaves ? 'Vague FINALE !' : 'Vague ' + S.wave + '/' + S.totalWaves);
    document.getElementById('hudWaveText').textContent = wt;
    document.getElementById('hudZCount').textContent = S.zombies.filter(function(z) { return !z.dead; }).length;
    var cw = document.getElementById('btnCallWave');
    if (cw) cw.style.display = (S.waveState === 'frozen' || S.waveState === 'cooldown') ? 'inline-flex' : 'none';
    var sr = document.getElementById('hudSunRate');
    if (sr) {
      sr.style.display = S.showSunRate ? 'inline-block' : 'none';
      if (S.showSunRate) {
        var mins = Math.max(0.15, (S.matchStats.timeSec || 1) / 60);
        sr.textContent = Math.round((S.matchStats.sunEarned || 0) / mins) + '/m';
      }
    }
  },

  showWavePreview: function(show) {
    var tip = document.getElementById('wavePreviewTip');
    if (!tip) return;
    if (!show) { tip.style.display = 'none'; return; }
    var S = OG.State;
    if (S.endlessMode) {
      tip.innerHTML = '<b>Next Endless Wave (' + (S.wave + 1) + ') :</b> Vague aléatoire renforcée' + (((S.wave + 1) % 5 === 0) ? ' + <b>Gargantuar Boss !</b>' : '');
      tip.style.display = 'block'; return;
    }
    var plan = OG.Levels.WAVES[S.levelId];
    var nextIdx = S.waveState === 'frozen' ? 0 : S.wave;
    if (!plan || !plan[nextIdx]) {
      tip.innerHTML = OG.Levels.get(S.levelId).hasBoss ? '<b>Boss Final :</b> Gargantuar !' : '<b>Dernière vague en cours !</b>';
      tip.style.display = 'block'; return;
    }
    var items = plan[nextIdx].map(function(e) {
      var d = OG.Zombies.DATA[e.type];
      return e.n + '× ' + (d ? d.name : e.type);
    }).join(' • ');
    tip.innerHTML = '<b>Vague ' + (nextIdx + 1) + ' :</b> ' + items;
    tip.style.display = 'block';
  },

  openSettings: function() {
    OG.Audio.click();
    OG.State.settingsReturnTo = 'menu';
    this.showScreen('screen-settings');
    this.syncSettings();
  },

  openSettingsFromPause: function() {
    OG.Audio.click();
    OG.State.settingsReturnTo = 'pause';
    this.showScreen('screen-settings');
    this.syncSettings();
  },

  closeSettings: function() {
    OG.Audio.click();
    if (OG.State.settingsReturnTo === 'pause' && OG.State.running) {
      this.showScreen('screen-game');
      OG.Engine.layout();
    } else {
      this.openMenu();
    }
  },

  syncSettings: function() {
    var S = OG.State;
    ['easy', 'normal', 'hardcore'].forEach(function(d) {
      document.getElementById('diff-' + d).classList.toggle('selected', S.difficulty === d);
    });
    [['swHP', S.showHPText], ['swLand', S.landscapeMode], ['swHoverSun', S.hoverSunCollect], ['swAutoSun', S.autoCollectSun], ['swSunRate', S.showSunRate]].forEach(function(m) {
      var b = document.getElementById(m[0]);
      b.textContent = m[1] ? 'ON' : 'OFF';
      b.classList.toggle('on', m[1]);
    });
    document.body.classList.toggle('landscape', S.landscapeMode);
  },

  setDifficulty: function(d) { OG.State.difficulty = d; OG.State.save(); OG.Audio.click(); this.syncSettings(); },
  toggleOpt: function(key) {
    OG.State[key] = !OG.State[key]; OG.State.save(); OG.Audio.click(); this.syncSettings();
    if (OG.State.running) OG.Engine.layout();
  },
  resetSave: function() {
    if (!confirm('Effacer toute ta progression ?')) return;
    OG.State.resetSave(); this.toast('Sauvegarde réinitialisée.');
  },

  toast: function(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.style.opacity = '1';
    clearTimeout(this._toastTO);
    this._toastTO = setTimeout(function() { el.style.opacity = '0'; }, 2000);
  }
};

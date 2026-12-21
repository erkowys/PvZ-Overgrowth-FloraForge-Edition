import { State } from './core-state.js';
import { Levels } from './data-levels.js';
import { Plants } from './data-plants.js';
import { Zombies } from './data-zombies.js';
import { Audio } from './core-audio.js';
import { PlantArt } from './art-plants.js';
import { ZombieArt } from './art-zombies.js';
import { TitleBg } from './ui-titlebg.js';
import { WorldMap } from './ui-worldmap.js';
import { Engine } from './core-engine.js';

export const UI = {
  _toastTO: null,

  showScreen: function(id) {
    document.querySelectorAll('.screen').forEach(function(s) { s.classList.remove('active'); });
    var el = document.getElementById(id);
    if (el) el.classList.add('active');
    if (id === 'screen-menu') TitleBg.start();
    else TitleBg.stop();
    if (id !== 'screen-worldmap') WorldMap.stop();
  },

  openMenu: function() {
    this.showScreen('screen-menu');
    var S = State;
    var elL = document.getElementById('menuStatLvl');
    var elP = document.getElementById('menuStatPlants');
    var elD = document.getElementById('menuStatDiff');
    if (elL) elL.textContent = 'Level ' + Math.min(Levels.getMaxLevel(), S.unlockedLevels);
    var elE = document.getElementById('menuStatEndless');
    if (elE) elE.textContent = 'Wave ' + S.endlessBestWave;
    if (elP) elP.textContent = S.unlockedPlants.length + ' / ' + Plants.BASE_LIST.length;
    if (elD) elD.textContent = S.difficulty === 'easy' ? 'Easy' : S.difficulty === 'hardcore' ? 'Hardcore' : 'Normal';
    this._renderMenuSpotlight();
  },

  _renderMenuSpotlight: function() {
    var box = document.getElementById('menuSpotlightText');
    var prog = document.getElementById('menuProgFill');
    if (prog) {
      var done = Math.max(0, Math.min(Levels.getMaxLevel(), State.unlockedLevels - 1));
      prog.style.width = Math.round((done / Math.max(1, Levels.getMaxLevel())) * 100) + '%';
    }
    if (!box) return;
    var tips = [
      { id: 'solar_lotus',  html: '<b>Solar Lotus :</b> Fusionne Sunflower + Eggplant pour produire du soleil et envoyer des ondes de soin autour de lui.' },
      { id: 'toxic_berry',  html: '<b>Toxic Berry :</b> Fusionne Strawberry + Puff-Shroom : 18 dmg perforants sur 5.5 cases + Poison qui draine 10 HP/s !' },
      { id: 'iron_chomper', html: '<b>Iron Chomper :</b> Pose un Seau sur un Chomper : morsure rouge de ZONE sur tous les zombies devant lui (80 dmg) + digestion 10s !' },
      { id: 'sun_shooter',  html: '<b>Sun Shooter :</b> Craft un Repeater (45% de drop de Pea Fragment en pierre), puis pose-le sur un Sunflower !' },
      { id: 'rugby_nut',    html: '<b>Rugby Nut :</b> Pose un Casque Rugby sur un Wall-Nut (40%) : 1000 HPT + projection du casque sur toute la rangée !' },
      { id: 'grenade_shooter',   html: '<b>Grenade Shooter (v3.0) :</b> Pose un Fragment de Pois sur Strawberry : grenades explosives de zone (28 dmg + 18 zone) !' },
      { id: 'healer_shooter',    html: '<b>Healer Shooter (v3.0) :</b> Pose un Fragment de Pois sur Eggplant : chaque tir crée une zone qui soigne tes plantes autour de l\'impact !' },
      { id: 'carnivore_shooter', html: '<b>Carnivore Shooter (v3.0) :</b> Pose un Fragment de Pois sur Chomper : tire des pois (3.2s) ET conserve la morsure + digestion !' }
    ];
    var pick = tips[Math.floor(Math.random() * tips.length)];
    box.innerHTML = pick.html;
    TitleBg.spotPlantId = pick.id;
  },
  quickContinue: function() {
    Audio.click();
    State.endlessMode = false;
    State.levelId = Math.min(Levels.getMaxLevel(), State.unlockedLevels);
    State.syncUnlocks();
    this.openPick();
  },
  openEndless: function() {
    Audio.click();
    State.endlessMode = true;
    State.levelId = 10;
    State.syncUnlocks();
    this.openPick();
  },
  openChangelog: function() { Audio.click(); this.showScreen('screen-changelog'); },

  openChapters: function() {
    Audio.click();
    this.showScreen('screen-chapters');
    var list = document.getElementById('chapterList'); list.innerHTML = '';
    var self = this;
    Levels.CHAPTERS.forEach(function(ch, idx) {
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
    Audio.click();
    State.chapterIdx = chIdx;
    var ch = Levels.CHAPTERS[chIdx];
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
      if (!act.locked) card.onclick = function() { WorldMap.open(act.id); };
      list.appendChild(card);
    });
  },

  openPickFromMap: function() {
    if (!State.selectedMapLevel) return;
    State.endlessMode = false;
    State.levelId = State.selectedMapLevel;
    State.syncUnlocks();
    this.openPick();
  },

  openPick: function() {
    var S = State;
    S.deck = (S.lastDeck || []).filter(function(pid) {
      return S.unlockedPlants.indexOf(pid) >= 0;
    }).slice(0, S.MAX_DECK);
    this.showScreen('screen-pick');
    var cfg = Levels.get(State.levelId);
    document.getElementById('pickLevelTag').textContent = State.endlessMode ? ('ENDLESS • BEST WAVE ' + State.endlessBestWave) : (cfg.name.toUpperCase() + ' • ' + cfg.waves + ' VAGUES');
    document.getElementById('pickMax').textContent = State.MAX_DECK;
    document.getElementById('pickInfoBar').textContent = 'Survole une plante pour consulter son rôle et ses statistiques.';
    this._renderPick();
  },

  backFromPick: function() { if (State.endlessMode) { State.endlessMode = false; this.openMenu(); } else WorldMap.open(Levels.get(State.levelId).act); },

  _renderPick: function() {
    var S = State, self = this;
    document.getElementById('pickCount').textContent = S.deck.length;

    var deckBox = document.getElementById('pickDeck'); deckBox.innerHTML = '';
    S.deck.forEach(function(pid, idx) {
      var pd = Plants.DATA[pid];
      var slot = document.createElement('div'); slot.className = 'seed-slot card';
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 54;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 56, 54, 0);
      slot.appendChild(cv);
      slot.insertAdjacentHTML('beforeend', '<span class="seed-name">' + pd.name + '</span><span class="seed-cost">' + pd.cost + '</span>');
      slot.onclick = function() { S.deck.splice(idx, 1); Audio.click(); self._renderPick(); };
      deckBox.appendChild(slot);
    });
    for (var i = S.deck.length; i < S.MAX_DECK; i++) {
      var em = document.createElement('div'); em.className = 'seed-slot';
      em.innerHTML = '<span style="color:#6c8c6c;font-size:22px;">+</span>';
      deckBox.appendChild(em);
    }

    var infoBar = document.getElementById('pickInfoBar');
    var avail = document.getElementById('pickAvail'); avail.innerHTML = '';
    Plants.BASE_LIST.forEach(function(pid) {
      var pd = Plants.DATA[pid];
      var unl = S.unlockedPlants.indexOf(pid) >= 0;
      var inD = S.deck.indexOf(pid) >= 0;
      var slot = document.createElement('div');
      slot.className = 'seed-slot card' + ((!unl || inD) ? ' disabled' : '');
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 54;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 56, 54, 0);
      slot.appendChild(cv);
      slot.insertAdjacentHTML('beforeend', '<span class="seed-name">' + pd.name + '</span><span class="seed-cost">' + pd.cost + '</span>');
      slot.onmouseenter = function() {
        infoBar.innerHTML = '<b>' + pd.name + '</b> (' + pd.role + ') &mdash; <b>' + pd.cost + '</b> soleils &bull; <b>' + pd.hp + ' HP</b> : ' + pd.desc;
      };
      if (unl && !inD && S.deck.length < S.MAX_DECK) {
        slot.onclick = function() { S.deck.push(pid); Audio.click(); self._renderPick(); };
      }
      avail.appendChild(slot);
    });

    var zBox = document.getElementById('pickZombies'); zBox.innerHTML = '';
    var seen = {};
    if (S.endlessMode) {
      Zombies.LIST.forEach(function(zt) { seen[zt] = true; });
    } else {
      (Levels.WAVES[S.levelId] || []).forEach(function(w) { w.forEach(function(e) { seen[e.type] = true; }); });
      if (Levels.get(S.levelId).hasBoss) seen.gargantuar = true;
    }
    Zombies.LIST.filter(function(t) { return seen[t]; }).forEach(function(zt) {
      var def = Zombies.DATA[zt];
      var chip = document.createElement('div'); chip.className = 'threat-chip';
      var cv = document.createElement('canvas'); cv.width = 52; cv.height = 56;
      ZombieArt.drawPreview(cv.getContext('2d'), zt, 52, 56, 0);
      chip.appendChild(cv);
      chip.insertAdjacentHTML('beforeend', '<span>' + def.name.replace(' Zombie', '') + '</span><small>' + def.hp + ' HP</small>');
      zBox.appendChild(chip);
    });

    document.getElementById('btnStartBattle').disabled = S.deck.length === 0;
  },

  clearDeck: function() { State.deck = []; Audio.click(); this._renderPick(); },
  autoFillDeck: function() {
    var S = State;
    var pref = ['sunflower', 'sun_shroom', 'peashooter', 'strawberry', 'wallnut', 'puf_shroom', 'chomper', 'eggplant', 'cherry_bomb'];
    pref.forEach(function(pid) {
      if (S.deck.length < S.MAX_DECK && S.unlockedPlants.indexOf(pid) >= 0 && S.deck.indexOf(pid) < 0) {
        S.deck.push(pid);
      }
    });
    Audio.click(); this._renderPick();
  },
  launchBattle: function() { if (State.deck.length) { State.lastDeck = State.deck.slice(); State.save(); Engine.start(); } },

  buildHud: function() {
    this._hudCache = { cards: {} };
    var sunCv = document.getElementById('hudSunIcon');
    PlantArt.sunOrb(sunCv.getContext('2d'), 19, 19, 12);

    var deck = document.getElementById('hudDeck'); deck.innerHTML = '';
    State.deck.forEach(function(pid, idx) {
      var pd = Plants.DATA[pid];
      var c = document.createElement('div'); c.className = 'hud-card'; c.id = 'hcard-' + pid;
      var cv = document.createElement('canvas'); cv.width = 78; cv.height = 70;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 78, 70, 0);
      c.appendChild(cv);
      c.insertAdjacentHTML('beforeend',
        '<span class="hud-card-key">' + (idx + 1) + '</span>' +
        '<span class="hud-card-cost">' + pd.cost + '</span>' +
        '<span class="hud-card-miss" id="hmiss-' + pid + '"></span>' +
        '<div class="hud-card-cd" id="hcd-' + pid + '"></div>');
      c.onclick = function() { Engine.selectPlant(pid); };
      deck.appendChild(c);
    });

    var flags = document.getElementById('hudWaveFlags'); flags.innerHTML = '';
    for (var i = 1; i < State.totalWaves; i++) {
      var mk = document.createElement('div'); mk.className = 'w-flag-mark';
      mk.style.left = (i / State.totalWaves * 100) + '%';
      flags.appendChild(mk);
    }
    this.syncHeldSlot();
    PlantArt.shovel(document.getElementById('shovelCanvas'), false);
    var mp = document.getElementById('btnMultiPlant');
    if (mp) mp.classList.toggle('active', State.multiPlant);
    var mb = document.getElementById('btnMute');
    if (mb) { mb.textContent = State.muted ? 'MUTE' : 'SFX'; mb.classList.toggle('muted', State.muted); }
  },

  syncHeldSlot: function() {
    var slot = document.getElementById('hudItemSlot');
    var cv = document.getElementById('hudItemCanvas');
    var lbl = document.getElementById('hudItemLabel');
    var ct = cv.getContext('2d');
    ct.clearRect(0, 0, cv.width, cv.height);
    var h = State.heldItem;
    slot.classList.toggle('empty', !h);
    if (!h) { lbl.textContent = 'Empty'; return; }
    PlantArt.itemIcon(ct, h, 23, 26, 1.15);
    lbl.textContent = h === 'bucket' ? 'Bucket' : h === 'helmet' ? 'Helmet' : 'Pea Frag.';
  },

  _hudCache: null,

  updateHudTick: function() {
    var S = State;
    if (!this._hudCache) this._hudCache = { cards: {} };
    var hc = this._hudCache;

    if (hc.sun !== S.sun) {
      hc.sun = S.sun;
      document.getElementById('hudSunVal').textContent = S.sun;
    }
    for (var i = 0; i < S.deck.length; i++) {
      var pid = S.deck[i];
      var pd = Plants.DATA[pid];
      var cd = S.cooldowns[pid] || 0, max = pd.cooldown || 1;
      var pct = cd > 0 ? Math.min(100, Math.round(cd / max * 100)) : 0;
      var unaff = S.sun < pd.cost;
      var missTxt = unaff ? ('-' + (pd.cost - S.sun)) : '';
      var cc = hc.cards[pid];
      if (!cc) cc = hc.cards[pid] = { pct: -1, unaff: null, miss: null, cool: null };
      if (cc.cool !== (cd > 0) || cc.unaff !== unaff || cc.pct !== pct || cc.miss !== missTxt) {
        var card = document.getElementById('hcard-' + pid);
        var ov = document.getElementById('hcd-' + pid);
        if (!card || !ov) continue;
        if (cc.cool !== (cd > 0)) { cc.cool = cd > 0; card.classList.toggle('cooling', cc.cool); }
        if (cc.unaff !== unaff) { cc.unaff = unaff; card.classList.toggle('unaffordable', unaff); }
        if (cc.miss !== missTxt) { cc.miss = missTxt; var ms = document.getElementById('hmiss-' + pid); if (ms) ms.textContent = missTxt; }
        if (cc.pct !== pct) { cc.pct = pct; ov.style.height = pct + '%'; }
      }
    }
    var wf = Math.round(S.gaugeProgress * 100);
    if (hc.wf !== wf) { hc.wf = wf; document.getElementById('hudWaveFill').style.width = wf + '%'; }
    var wt = S.waveState === 'frozen' ? 'Préparation...'
      : S.waveState === 'boss' ? 'BOSS : GARGANTUAR !'
      : S.endlessMode ? ('ENDLESS — Wave ' + S.wave)
      : (S.wave >= S.totalWaves ? 'Vague FINALE !' : 'Vague ' + S.wave + '/' + S.totalWaves);
    if (hc.wt !== wt) { hc.wt = wt; document.getElementById('hudWaveText').textContent = wt; }
    var alive = 0;
    for (var zi = 0; zi < S.zombies.length; zi++) if (!S.zombies[zi].dead) alive++;
    if (hc.alive !== alive) { hc.alive = alive; document.getElementById('hudZCount').textContent = alive; }
    var showCW = (S.waveState === 'frozen' || S.waveState === 'cooldown');
    if (hc.showCW !== showCW) {
      hc.showCW = showCW;
      var cw = document.getElementById('btnCallWave');
      if (cw) cw.style.display = showCW ? 'inline-flex' : 'none';
    }
    var sr = document.getElementById('hudSunRate');
    if (sr) {
      if (hc.showSR !== S.showSunRate) { hc.showSR = S.showSunRate; sr.style.display = S.showSunRate ? 'inline-block' : 'none'; }
      if (S.showSunRate) {
        var mins = Math.max(0.15, (S.matchStats.timeSec || 1) / 60);
        var rateTxt = Math.round((S.matchStats.sunEarned || 0) / mins) + '/m';
        if (hc.rateTxt !== rateTxt) { hc.rateTxt = rateTxt; sr.textContent = rateTxt; }
      }
    }
  },

  showWavePreview: function(show) {
    var tip = document.getElementById('wavePreviewTip');
    if (!tip) return;
    if (!show) { tip.style.display = 'none'; return; }
    var S = State;
    if (S.endlessMode) {
      tip.innerHTML = '<b>Next Endless Wave (' + (S.wave + 1) + ') :</b> Vague aléatoire renforcée' + (((S.wave + 1) % 5 === 0) ? ' + <b>Gargantuar Boss !</b>' : '');
      tip.style.display = 'block'; return;
    }
    var plan = Levels.WAVES[S.levelId];
    var nextIdx = S.waveState === 'frozen' ? 0 : S.wave;
    if (!plan || !plan[nextIdx]) {
      tip.innerHTML = Levels.get(S.levelId).hasBoss ? '<b>Boss Final :</b> Gargantuar !' : '<b>Dernière vague en cours !</b>';
      tip.style.display = 'block'; return;
    }
    var items = plan[nextIdx].map(function(e) {
      var d = Zombies.DATA[e.type];
      return e.n + '× ' + (d ? d.name : e.type);
    }).join(' • ');
    tip.innerHTML = '<b>Vague ' + (nextIdx + 1) + ' :</b> ' + items;
    tip.style.display = 'block';
  },

  openSettings: function() {
    Audio.click();
    State.settingsReturnTo = 'menu';
    this.showScreen('screen-settings');
    this.syncSettings();
  },

  openSettingsFromPause: function() {
    Audio.click();
    State.settingsReturnTo = 'pause';
    this.showScreen('screen-settings');
    this.syncSettings();
  },

  closeSettings: function() {
    Audio.click();
    if (State.settingsReturnTo === 'pause' && State.running) {
      this.showScreen('screen-game');
      Engine.layout();
    } else {
      this.openMenu();
    }
  },

  syncSettings: function() {
    var S = State;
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

  setDifficulty: function(d) { State.difficulty = d; State.save(); Audio.click(); this.syncSettings(); },
  toggleOpt: function(key) {
    State[key] = !State[key]; State.save(); Audio.click(); this.syncSettings();
    if (State.running) Engine.layout();
  },
  resetSave: async function() {
    if (!confirm('Effacer toute ta progression ?')) return;
    await State.resetSave(); this.openMenu(); this.toast('Sauvegarde réinitialisée.');
  },

  toast: function(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.style.opacity = '1';
    clearTimeout(this._toastTO);
    this._toastTO = setTimeout(function() { el.style.opacity = '0'; }, 2000);
  }
};

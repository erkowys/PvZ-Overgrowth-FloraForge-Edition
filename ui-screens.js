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
    State.customMode = false; State.endlessMode = false; State.eventMode = null;
    State.levelId = Math.min(Levels.getMaxLevel(), State.unlockedLevels);
    State.syncUnlocks();
    this.openPick();
  },
  openEndless: function() {
    Audio.click();
    State.customMode = false; State.endlessMode = true; State.eventMode = null;
    State.levelId = 10;
    State.syncUnlocks();
    this.openPick();
  },
  openChangelog: function() { Audio.click(); this.showScreen('screen-changelog'); },
  openSocial: function() { Audio.click(); this.showScreen('screen-social'); },

  EVENTS_CATALOG: [
    {
      id: 'prison',
      kicker: 'EVENT ACTIF • 2 CAMPAGNES + BOSS',
      title: 'Event Prison',
      theme: 'prison',
      desc: 'Regroupe la campagne Event Prison (5 niveaux + Boss The Kingpin) et la Campagne Police (Mode Brutal + Boss Guardian), avec sa boutique exclusive et 4 plantes dédiées.',
      badge: 'ACTIF',
      isLocked: function() { return false; },
      progressText: function(S) {
        var pDone = S.prisonCompleted ? 5 : Math.max(0, S.prisonUnlockedLevel - 1);
        var poDone = S.prisonCompleted ? Math.max(0, S.policeUnlockedLevel - 1) : 0;
        return 'Prison ' + pDone + '/5 • Police ' + poDone + '/5';
      },
      progressPct: function(S) {
        var pDone = S.prisonCompleted ? 5 : Math.max(0, S.prisonUnlockedLevel - 1);
        var poDone = S.prisonCompleted ? Math.max(0, S.policeUnlockedLevel - 1) : 0;
        return Math.round(((pDone + poDone) / 10) * 100);
      },
      openMenu: function(ui) { ui.openEventMenu('prison'); }
    },
    {
      id: 'future_s2',
      kicker: 'PROCHAIN EVENT • SAISON 2',
      title: 'Nouvel Événement — Bientôt',
      theme: 'future',
      desc: 'Emplacement prêt pour le prochain événement majeur de FloraForge, avec son propre menu dédié, ses propres campagnes, pièces et boutique.',
      badge: 'BIENTÔT',
      isLocked: function() { return true; },
      lockHint: 'Prochaine mise à jour majeure.',
      progressText: function() { return 'À venir'; },
      progressPct: function() { return 0; },
      openMenu: null
    }
  ],

  renderCoinIcons: function(root) {
    var scope = root || document;
    scope.querySelectorAll('canvas.coin-icon').forEach(function(cv) {
      var kind = cv.getAttribute('data-coin') || 'prison';
      var ct = cv.getContext('2d');
      ct.clearRect(0, 0, cv.width, cv.height);
      var sc = Math.min(cv.width / 32, cv.height / 34);
      PlantArt.coinIcon(ct, kind, cv.width / 2, cv.height / 2 + 1, sc);
    });
  },

  openEventsHub: function() {
    Audio.click();
    this.showScreen('screen-events-hub');
    this._renderEventsHub();
  },

  _renderEventsHub: function() {
    var S = State, self = this;
    var grid = document.getElementById('eventsHubGrid');
    if (!grid) return;
    grid.innerHTML = '';

    this.EVENTS_CATALOG.forEach(function(ev) {
      var locked = ev.isLocked(S);
      var card = document.createElement('div');
      card.className = 'ev-hub-card theme-' + ev.theme + (locked ? ' locked' : '');
      var pct = ev.progressPct(S);
      card.innerHTML =
        '<div class="ev-hub-top">' +
          '<span class="ev-hub-kicker">' + ev.kicker + '</span>' +
          '<span class="ev-hub-badge">' + (locked ? 'BIENTÔT' : ev.badge) + '</span>' +
        '</div>' +
        '<h3 class="ev-hub-title">' + ev.title + '</h3>' +
        '<p class="ev-hub-desc">' + ev.desc + '</p>' +
        '<div class="ev-hub-prog-wrap">' +
          '<div class="ev-hub-prog-meta"><span>Progression globale</span><strong>' + ev.progressText(S) + '</strong></div>' +
          '<div class="ev-hub-prog-bar"><div class="ev-hub-prog-fill" style="width:' + pct + '%"></div></div>' +
        '</div>' +
        (locked && ev.lockHint ? '<div class="ev-hub-lock-hint">' + ev.lockHint + '</div>' : '');

      var btn = document.createElement('button');
      if (locked) {
        btn.className = 'wood-btn small crimson';
        btn.textContent = 'Bientôt disponible';
        btn.disabled = true;
      } else {
        btn.className = 'wood-btn small primary';
        btn.textContent = 'Entrer dans l\'Event →';
        btn.onclick = function() { Audio.click(); ev.openMenu(self); };
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  },

  openEventMenu: function(eventId) {
    Audio.click();
    if (eventId === 'prison') {
      this.showScreen('screen-event-prison');
      this._renderEventPrisonMenu();
    } else {
      this.openEventsHub();
    }
  },

  _renderEventPrisonMenu: function() {
    var S = State;
    var pc = document.getElementById('epPrisonCoins');
    var po = document.getElementById('epPoliceCoins');
    if (pc) pc.textContent = S.prisonCoins;
    if (po) po.textContent = S.policeCoins;
    this.renderCoinIcons(document.getElementById('screen-event-prison'));

    var grid = document.getElementById('eventPrisonCampaigns');
    if (!grid) return;
    grid.innerHTML = '';

    var campaigns = [
      {
        id: 'prison',
        kicker: 'CAMPAGNE 1 • 5 NIVEAUX + BOSS THE KINGPIN',
        title: 'Event Prison — L\'Évasion',
        theme: 'prison',
        badge: S.prisonCompleted ? 'TERMINÉ ✓' : 'ACTIF',
        desc: '5 niveaux majoritairement Prison jusqu\'au Boss The Kingpin. Prisoner Shooter & Guard Nut prêtés gratuitement. Récompenses en Prison Coins.',
        locked: false,
        progText: S.prisonCompleted ? 'Terminé (5/5) ✓' : ('Niveau ' + S.prisonUnlockedLevel + ' / 5'),
        progPct: S.prisonCompleted ? 100 : Math.round(((S.prisonUnlockedLevel - 1) / 5) * 100)
      },
      {
        id: 'police',
        kicker: 'CAMPAGNE 2 • MODE BRUTAL + BOSS GUARDIAN',
        title: 'Campagne Police — Assaut Brutal',
        theme: 'police',
        badge: 'BRUTAL',
        desc: 'Majorité d\'escouades Police (PV ×1.55, vitesse ×1.28) jusqu\'au Boss Guardian ! Cappuccino & Sheriff Shooter prêtés gratuitement. Récompenses en Police Coins.',
        locked: !S.prisonCompleted,
        lockHint: 'Termine le Niveau 5 (The Kingpin) de la Campagne Prison pour débloquer.',
        progText: S.prisonCompleted ? ('Niveau ' + S.policeUnlockedLevel + ' / 5') : 'Verrouillé',
        progPct: S.prisonCompleted ? Math.round(((S.policeUnlockedLevel - 1) / 5) * 100) : 0
      }
    ];

    campaigns.forEach(function(cp) {
      var card = document.createElement('div');
      card.className = 'ev-hub-card theme-' + cp.theme + (cp.locked ? ' locked' : '');
      card.innerHTML =
        '<div class="ev-hub-top">' +
          '<span class="ev-hub-kicker">' + cp.kicker + '</span>' +
          '<span class="ev-hub-badge">' + (cp.locked ? 'VERROUILLÉ' : cp.badge) + '</span>' +
        '</div>' +
        '<h3 class="ev-hub-title">' + cp.title + '</h3>' +
        '<p class="ev-hub-desc">' + cp.desc + '</p>' +
        '<div class="ev-hub-prog-wrap">' +
          '<div class="ev-hub-prog-meta"><span>Progression</span><strong>' + cp.progText + '</strong></div>' +
          '<div class="ev-hub-prog-bar"><div class="ev-hub-prog-fill" style="width:' + cp.progPct + '%"></div></div>' +
        '</div>' +
        (cp.locked && cp.lockHint ? '<div class="ev-hub-lock-hint">' + cp.lockHint + '</div>' : '');

      var btn = document.createElement('button');
      if (cp.locked) {
        btn.className = 'wood-btn small crimson';
        btn.textContent = 'Verrouillé';
        btn.disabled = true;
      } else {
        btn.className = 'wood-btn small ' + (cp.theme === 'police' ? 'teal' : 'primary');
        btn.textContent = 'Ouvrir la World Map →';
        btn.onclick = function() { Audio.click(); WorldMap.open(cp.id); };
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  },

  openEvents: function(tab) {
    Audio.click();
    if (tab === 'shop') {
      var fromMap = document.getElementById('screen-worldmap').classList.contains('active');
      State.shopReturnTo = (fromMap && (State.actId === 'prison' || State.actId === 'police'))
        ? State.actId
        : 'event_prison';
      this.showScreen('screen-events');
      this._renderEventShop();
      return;
    }
    if (tab === 'prison') { WorldMap.open('prison'); return; }
    if (tab === 'police') {
      if (!State.prisonCompleted) {
        this.toast('Termine le Niveau 5 (The Kingpin) de l\'Event Prison pour débloquer la Campagne Police !');
        return;
      }
      WorldMap.open('police');
      return;
    }
    this.openEventsHub();
  },

  closeEventShop: function() {
    Audio.click();
    if (State.shopReturnTo === 'prison' || State.shopReturnTo === 'police') {
      WorldMap.open(State.shopReturnTo);
    } else {
      this.openEventMenu('prison');
    }
  },

  _renderEventShop: function() {
    var S = State, self = this;
    var pcEl = document.getElementById('evPrisonCoins');
    var poEl = document.getElementById('evPoliceCoins');
    if (pcEl) pcEl.textContent = S.prisonCoins;
    if (poEl) poEl.textContent = S.policeCoins;
    var backBtn = document.getElementById('evShopBackBtn');
    if (backBtn) {
      backBtn.textContent = (S.shopReturnTo === 'prison' || S.shopReturnTo === 'police')
        ? '← World Map'
        : '← Menu Event Prison';
    }
    this.renderCoinIcons(document.getElementById('screen-events'));

    var box = document.getElementById('eventsContent');
    box.innerHTML = '';

    var shopIntro = document.createElement('div');
    shopIntro.className = 'ev-banner shop';
    shopIntro.innerHTML = '<strong>BOUTIQUE EVENT PRISON</strong> — Débloque définitivement les plantes de l\'Event pour ton deck principal (Aventure &amp; Endless) !';
    box.appendChild(shopIntro);

    var grid = document.createElement('div');
    grid.className = 'ev-shop-grid';
    (Plants.EVENT_LIST || []).forEach(function(pid) {
      var pd = Plants.DATA[pid];
      var owned = S.ownedEventPlants.indexOf(pid) >= 0;
      var isPol = pd.shopCurrency === 'police';
      var bal = isPol ? S.policeCoins : S.prisonCoins;
      var curKind = isPol ? 'police' : 'prison';
      var curName = isPol ? 'Police Coins' : 'Prison Coins';
      var reqLocked = (pid === 'guard_nut' && S.prisonUnlockedLevel < 3 && !S.prisonCompleted) || (isPol && !S.prisonCompleted);

      var item = document.createElement('div');
      item.className = 'ev-shop-card' + (owned ? ' owned' : '');
      var cv = document.createElement('canvas'); cv.width = 76; cv.height = 84;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 76, 84, 0);
      item.appendChild(cv);

      var info = document.createElement('div');
      info.className = 'ev-shop-info';
      info.innerHTML = '<strong>' + pd.name + '</strong><small>' + pd.role + ' • ' + pd.cost + ' soleils</small><p>' + pd.desc + '</p>';
      item.appendChild(info);

      var btn = document.createElement('button');
      if (owned) {
        btn.className = 'wood-btn small teal'; btn.textContent = 'Possédé ✓'; btn.disabled = true;
      } else if (reqLocked) {
        btn.className = 'wood-btn small crimson';
        btn.textContent = pid === 'guard_nut' ? 'Dispo Niv. 3 Prison' : 'Campagne Police requise';
        btn.disabled = true;
      } else {
        btn.className = 'wood-btn small ' + (bal >= pd.shopPrice ? 'primary' : 'amber');
        btn.innerHTML = 'Acheter : ' + pd.shopPrice + ' <canvas class="coin-icon" data-coin="' + curKind + '" width="22" height="22"></canvas>';
        btn.onclick = function() {
          if (bal < pd.shopPrice) { Audio.error(); self.toast('Pas assez de ' + curName + ' !'); return; }
          if (isPol) S.policeCoins -= pd.shopPrice; else S.prisonCoins -= pd.shopPrice;
          S.ownedEventPlants.push(pid);
          S.save(); Audio.fusion();
          self.toast(pd.name + ' ajouté à ton deck principal !');
          self._renderEventShop();
        };
      }
      item.appendChild(btn);
      grid.appendChild(item);
    });
    box.appendChild(grid);
    this.renderCoinIcons(box);
  },

  _getAvailablePlantsForPick: function() {
    var S = State;
    var owned = S.ownedEventPlants || [];
    var list = Plants.BASE_LIST.slice();
    var tempSet = {};
    if (S.eventMode === 'prison') {
      list.push('prisoner_shooter');
      if (owned.indexOf('prisoner_shooter') < 0) tempSet.prisoner_shooter = true;
      if (S.eventLevelId >= 3 || owned.indexOf('guard_nut') >= 0) {
        list.push('guard_nut');
        if (owned.indexOf('guard_nut') < 0) tempSet.guard_nut = true;
      }
    } else if (S.eventMode === 'police') {
      (Plants.EVENT_LIST || []).forEach(function(pid) {
        list.push(pid);
        if (owned.indexOf(pid) < 0) tempSet[pid] = true;
      });
    } else {
      owned.forEach(function(pid) { if (list.indexOf(pid) < 0) list.push(pid); });
    }
    return { list: list, tempSet: tempSet };
  },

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
    State.customMode = false; State.endlessMode = false;
    if (State.actId === 'prison' || State.actId === 'police') {
      State.eventMode = State.actId;
      State.eventLevelId = State.selectedMapLevel;
    } else {
      State.eventMode = null;
      State.levelId = State.selectedMapLevel;
    }
    State.syncUnlocks();
    this.openPick();
  },

  openPick: function() {
    var S = State;
    var availInfo = this._getAvailablePlantsForPick();
    var allowed = function(pid) {
      return S.unlockedPlants.indexOf(pid) >= 0 || S.ownedEventPlants.indexOf(pid) >= 0 || !!availInfo.tempSet[pid];
    };
    S.deck = (S.lastDeck || []).filter(allowed).slice(0, S.MAX_DECK);
    this.showScreen('screen-pick');
    var cfg = S.eventMode ? Levels.getEventConfig(S.eventMode, S.eventLevelId) : Levels.get(S.levelId);
    document.getElementById('pickLevelTag').textContent = S.endlessMode
      ? ('ENDLESS • BEST WAVE ' + S.endlessBestWave)
      : (cfg.name.toUpperCase() + ' • ' + cfg.waves + ' VAGUES');
    document.getElementById('pickMax').textContent = S.MAX_DECK;
    document.getElementById('pickInfoBar').textContent = S.eventMode
      ? 'Les plantes marquées TEMP sont prêtées gratuitement dans cet Event !'
      : 'Survole une plante pour consulter son rôle et ses statistiques.';
    this._renderPick();
  },

  backFromPick: function() {
    if (State.eventMode) { WorldMap.open(State.eventMode); return; }
    if (State.endlessMode) { State.endlessMode = false; this.openMenu(); }
    else WorldMap.open(Levels.get(State.levelId).act);
  },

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
    var availInfo = this._getAvailablePlantsForPick();
    availInfo.list.forEach(function(pid) {
      var pd = Plants.DATA[pid];
      var isTemp = !!availInfo.tempSet[pid];
      var unl = S.unlockedPlants.indexOf(pid) >= 0 || S.ownedEventPlants.indexOf(pid) >= 0 || isTemp;
      var inD = S.deck.indexOf(pid) >= 0;
      var slot = document.createElement('div');
      slot.className = 'seed-slot card' + ((!unl || inD) ? ' disabled' : '');
      var cv = document.createElement('canvas'); cv.width = 56; cv.height = 54;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 56, 54, 0);
      slot.appendChild(cv);
      slot.insertAdjacentHTML('beforeend',
        (isTemp ? '<span class="seed-temp">TEMP</span>' : '') +
        '<span class="seed-name">' + pd.name + '</span><span class="seed-cost">' + pd.cost + '</span>');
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
    if (S.customMode) {
      tip.innerHTML = '<b>Custom Level (Sandbox) :</b> Aucune vague automatique — utilise le Mod Menu pour spawn tes zombies et tester librement !';
      tip.style.display = 'block'; return;
    }
    if (S.endlessMode) {
      Zombies.LIST.forEach(function(zt) { seen[zt] = true; });
    } else if (S.eventMode) {
      var evW = Levels.getEventWaves(S.eventMode, S.eventLevelId);
      evW.forEach(function(w) { w.forEach(function(e) { seen[e.type] = true; }); });
      var eCfg = Levels.getEventConfig(S.eventMode, S.eventLevelId); if (eCfg.hasKingpin) seen.kingpin = true; if (eCfg.hasGuardian) seen.guardian = true;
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
    var availInfo = this._getAvailablePlantsForPick();
    var pref = ['sunflower', 'sheriff_shooter', 'prisoner_shooter', 'cappuccino', 'guard_nut', 'sun_shroom', 'peashooter', 'strawberry', 'wallnut', 'puf_shroom', 'chomper', 'eggplant', 'cherry_bomb'];
    pref.forEach(function(pid) {
      var ok = S.unlockedPlants.indexOf(pid) >= 0 || S.ownedEventPlants.indexOf(pid) >= 0 || !!availInfo.tempSet[pid];
      if (S.deck.length < S.MAX_DECK && ok && S.deck.indexOf(pid) < 0) {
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
    if (!deck._wheelBound) {
      deck._wheelBound = true;
      deck.addEventListener('wheel', function(e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          deck.scrollLeft += e.deltaY * 0.9;
        }
      }, { passive: false });
    }
    State.deck.forEach(function(pid, idx) {
      var pd = Plants.DATA[pid];
      var c = document.createElement('div'); c.className = 'hud-card'; c.id = 'hcard-' + pid;
      var cv = document.createElement('canvas'); cv.width = 78; cv.height = 70;
      PlantArt.drawPreview(cv.getContext('2d'), pid, 78, 70, 0);
      c.appendChild(cv);
      c.insertAdjacentHTML('beforeend',
        (idx < 6 ? ('<span class="hud-card-key">' + (idx + 1) + '</span>') : '') +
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
    this.updateFpsHud(60);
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
    var wt = S.customMode ? 'CUSTOM LEVEL — Sandbox'
      : S.waveState === 'frozen' ? 'Préparation...'
      : S.waveState === 'boss' ? (S.eventMode === 'prison' ? 'BOSS : THE KINGPIN !' : S.eventMode === 'police' ? 'BOSS : GUARDIAN !' : 'BOSS : GARGANTUAR !')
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

  updateFpsHud: function(fps) {
    var el = document.getElementById('hudFps');
    if (!el) return;
    if (!State.showFPS) { el.style.display = 'none'; return; }
    el.style.display = 'inline-flex';
    el.textContent = fps + ' FPS';
    el.className = 'fps-pill ' + (fps >= 50 ? 'fps-good' : fps >= 30 ? 'fps-mid' : 'fps-bad');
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
    var plan = S.eventMode ? Levels.getEventWaves(S.eventMode, S.eventLevelId) : Levels.WAVES[S.levelId];
    var cfg = S.eventMode ? Levels.getEventConfig(S.eventMode, S.eventLevelId) : Levels.get(S.levelId);
    var nextIdx = S.waveState === 'frozen' ? 0 : S.wave;
    if (!plan || !plan[nextIdx]) {
      tip.innerHTML = cfg.hasKingpin ? '<b>Boss Final :</b> The Kingpin !' : cfg.hasGuardian ? '<b>Boss Final :</b> Guardian !' : (cfg.hasBoss ? '<b>Boss Final :</b> Gargantuar !' : '<b>Dernière vague en cours !</b>');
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
    [['swHP', S.showHPText], ['swLand', S.landscapeMode], ['swHoverSun', S.hoverSunCollect], ['swAutoSun', S.autoCollectSun], ['swSunRate', S.showSunRate], ['swFPS', S.showFPS], ['swPerf', S.perfMode]].forEach(function(m) {
      var b = document.getElementById(m[0]);
      b.textContent = m[1] ? 'ON' : 'OFF';
      b.classList.toggle('on', m[1]);
    });
    document.body.classList.toggle('landscape', S.landscapeMode);
    document.body.classList.toggle('perf-mode', !!S.perfMode);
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

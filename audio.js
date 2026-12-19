'use strict';
window.PVZ = window.PVZ || {};

PVZ.Audio = {
  _ac: null,
  _growlTimer: 0,

  _getAC: function() {
    if (!this._ac) {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this._ac = new Ctx();
      } catch (e) {}
    }
    return this._ac;
  },

  resume: function() {
    var ac = this._getAC();
    if (ac && ac.state === 'suspended') ac.resume().catch(function() {});
  },

  tone: function(freq, type, vol, dur, freqEnd) {
    var ac = this._getAC();
    if (!ac) return;
    try {
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      if (freqEnd) o.frequency.linearRampToValueAtTime(freqEnd, ac.currentTime + dur);
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + dur);
    } catch (e) {}
  },

  noise: function(vol, dur, pink) {
    var ac = this._getAC();
    if (!ac) return;
    try {
      var len = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var d = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        last = pink ? (last + 0.02 * w) / 1.02 : w;
        d[i] = last;
      }
      var src = ac.createBufferSource();
      var g = ac.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(g);
      g.connect(ac.destination);
      src.start();
    } catch (e) {}
  },

  select: function() { this.tone(740, 'sine', 0.07, 0.06); },
  error: function() {
    var self = this;
    this.tone(180, 'sawtooth', 0.11, 0.08);
    setTimeout(function() { self.tone(150, 'sawtooth', 0.09, 0.1, 110); }, 75);
  },
  plant: function() {
    var self = this;
    this.tone(523, 'sine', 0.16, 0.08);
    setTimeout(function() { self.tone(784, 'sine', 0.13, 0.1); }, 60);
    this.noise(0.04, 0.06, true);
  },
  shovel: function() {
    this.tone(180, 'sawtooth', 0.12, 0.08, 90);
    this.noise(0.07, 0.1, false);
  },
  sun: function() {
    var self = this;
    [523, 659, 784].forEach(function(f, i) {
      setTimeout(function() { self.tone(f, 'sine', 0.13, 0.09); }, i * 50);
    });
  },
  shoot: function() {
    this.tone(320, 'sine', 0.06, 0.05, 180);
    this.noise(0.025, 0.04, true);
  },
  shootStraw: function() { this.tone(480, 'square', 0.04, 0.04, 600); },
  hit: function() {
    this.noise(0.07, 0.04, false);
    this.tone(160, 'sawtooth', 0.05, 0.04, 80);
  },
  metalHit: function() { this.tone(280, 'square', 0.06, 0.08, 120); },
  eat: function() {
    this.noise(0.045, 0.06, false);
    this.tone(200 + Math.random() * 60, 'sawtooth', 0.04, 0.05, 100);
  },
  zombieDie: function() {
    var self = this;
    this.tone(140, 'sawtooth', 0.13, 0.14, 70);
    setTimeout(function() { self.noise(0.06, 0.14, false); }, 70);
  },
  wave: function() {
    var self = this;
    [330, 415, 494, 659].forEach(function(f, i) {
      setTimeout(function() { self.tone(f, 'square', 0.11, 0.16); }, i * 85);
    });
  },
  warning: function() {
    var self = this;
    [0, 140, 280].forEach(function(d) {
      setTimeout(function() { self.tone(110, 'sawtooth', 0.11, 0.11); self.noise(0.05, 0.07, false); }, d);
    });
  },
  boom: function() {
    var self = this;
    this.tone(60, 'sine', 0.24, 0.45, 35);
    setTimeout(function() { self.noise(0.12, 0.28, false); }, 40);
  },
  victory: function() {
    var self = this;
    [523, 659, 784, 1047].forEach(function(f, i) {
      setTimeout(function() { self.tone(f, 'sine', 0.18, 0.24); }, i * 110);
    });
  },
  gameOver: function() {
    var self = this;
    [220, 196, 175, 147].forEach(function(f, i) {
      setTimeout(function() { self.tone(f, 'sawtooth', 0.16, 0.3, f * 0.6); }, i * 150);
    });
  },
  tickAmbient: function(dtMs, hasAliveZombies) {
    this._growlTimer += dtMs;
    if (this._growlTimer > 5000 + Math.random() * 5000) {
      this._growlTimer = 0;
      if (hasAliveZombies && Math.random() < 0.3) {
        var freq = 80 + Math.random() * 35;
        this.tone(freq, 'sawtooth', 0.04, 0.3, freq * 0.7);
      }
    }
  }
};

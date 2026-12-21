export const Audio = {
  _ac: null,
  muted: false,
  _get: function() {
    if (!this._ac) {
      try {
        var C = window.AudioContext || window.webkitAudioContext;
        if (C) this._ac = new C();
      } catch (e) {}
    }
    return this._ac;
  },
  resume: function() {
    var ac = this._get();
    if (ac && ac.state === 'suspended') ac.resume().catch(function() {});
  },
  tone: function(freq, type, vol, dur, endFreq) {
    if (this.muted) return;
    var ac = this._get(); if (!ac) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      if (endFreq) o.frequency.linearRampToValueAtTime(endFreq, ac.currentTime + dur);
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (e) {}
  },
  noise: function(vol, dur) {
    if (this.muted) return;
    var ac = this._get(); if (!ac) return;
    try {
      var len = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = buf; g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      s.connect(g); g.connect(ac.destination); s.start();
    } catch (e) {}
  },
  click: function() { this.tone(680, 'triangle', 0.06, 0.05, 860); },
  error: function() { this.tone(180, 'sawtooth', 0.1, 0.09, 120); },
  plant: function() { this.tone(420, 'sine', 0.14, 0.07, 660); this.noise(0.03, 0.05); },
  fusion: function() {
    var s = this;
    [523, 659, 784, 1047].forEach(function(f, i) { setTimeout(function() { s.tone(f, 'triangle', 0.14, 0.14); }, i * 65); });
  },
  shovel: function() { this.tone(170, 'sawtooth', 0.1, 0.08, 85); this.noise(0.06, 0.09); },
  sun: function() {
    var s = this;
    [587, 740, 880].forEach(function(f, i) { setTimeout(function() { s.tone(f, 'sine', 0.11, 0.08); }, i * 45); });
  },
  shoot: function() { this.tone(340, 'sine', 0.055, 0.045, 190); },
  shootFast: function() { this.tone(520, 'triangle', 0.04, 0.035, 680); },
  hit: function() { this.noise(0.06, 0.04); this.tone(150, 'sawtooth', 0.045, 0.04, 80); },
  eat: function() { this.noise(0.04, 0.05); this.tone(210, 'sawtooth', 0.035, 0.045, 110); },
  die: function() { this.tone(135, 'sawtooth', 0.11, 0.14, 65); },
  boom: function() { this.tone(65, 'sine', 0.25, 0.45, 30); this.noise(0.14, 0.28); },
  wave: function() {
    var s = this;
    [330, 440, 554, 659].forEach(function(f, i) { setTimeout(function() { s.tone(f, 'square', 0.09, 0.14); }, i * 80); });
  },
  gunshot: function() { this.noise(0.11, 0.06); this.tone(190, 'sawtooth', 0.09, 0.06, 70); },
  reload: function() {
    var s = this;
    this.tone(420, 'square', 0.05, 0.04, 520);
    setTimeout(function() { s.tone(620, 'triangle', 0.06, 0.05, 760); }, 120);
  },
  taser: function() { this.tone(880, 'sawtooth', 0.08, 0.14, 1320); this.noise(0.05, 0.12); },
  bonk: function() { this.tone(240, 'triangle', 0.12, 0.08, 95); this.noise(0.04, 0.05); },
  victory: function() {
    var s = this;
    [523, 659, 784, 1047, 1318].forEach(function(f, i) { setTimeout(function() { s.tone(f, 'sine', 0.16, 0.22); }, i * 100); });
  },
  gameOver: function() {
    var s = this;
    [220, 196, 175, 130].forEach(function(f, i) { setTimeout(function() { s.tone(f, 'sawtooth', 0.14, 0.28, f * 0.65); }, i * 140); });
  }
};

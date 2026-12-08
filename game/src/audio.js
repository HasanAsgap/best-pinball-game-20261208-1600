// NEON HARBOR — audio.js
// Suara synth WebAudio tanpa file eksternal. Semua pemanggil dijaga:
// bila AudioContext tidak ada (headless), semua jadi no-op.
const AudioSys = {
  ctx: null,
  enabled: true,
  ensure: function () {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch (e) { this.ctx = null; }
  },
  tone: function (freq, dur, type, vol, slideTo) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t0 = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(vol || 0.08, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) { /* abaikan */ }
  },
  bump: function () { this.tone(180, 0.12, 'square', 0.10, 90); },
  sling: function () { this.tone(320, 0.08, 'square', 0.08, 520); },
  flipHit: function () { this.tone(240, 0.05, 'triangle', 0.05, 180); },
  flip: function () { this.tone(500, 0.06, 'triangle', 0.06, 760); },
  ramp: function () { this.tone(660, 0.18, 'sine', 0.10, 1320); },
  target: function () { this.tone(440, 0.10, 'square', 0.09, 880); },
  launch: function () { this.tone(220, 0.25, 'sawtooth', 0.07, 990); },
  drain: function () { this.tone(300, 0.4, 'sawtooth', 0.09, 70); },
  saved: function () { this.tone(523, 0.12, 'sine', 0.10); this.tone(784, 0.2, 'sine', 0.10); },
  nudge: function () { this.tone(140, 0.08, 'square', 0.06, 200); },
  over: function () {
    this.tone(392, 0.2, 'triangle', 0.09, 370);
    this.tone(311, 0.3, 'triangle', 0.09, 233);
  },
};

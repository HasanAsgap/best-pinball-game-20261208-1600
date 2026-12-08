// NEON HARBOR — audio.js
// Semua bunyi dibuat dari osilator WebAudio — tanpa file suara eksternal.
// Tiap bunyi dibatasi frekuensinya (throttle) supaya tidak menumpuk.
var NH = window.NH || (window.NH = {});

NH.Audio = (function () {
  var ctx = null;
  var enabled = true;
  var lastPlay = {};

  function ensure() {
    if (!ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // True bila bunyi `name` boleh dimainkan (jeda minimal `ms` sejak terakhir).
  function throttle(name, ms) {
    var t = performance.now();
    if (lastPlay[name] && t - lastPlay[name] < ms) return false;
    lastPlay[name] = t;
    return true;
  }

  // Satu nada osilator: frekuensi, durasi, bentuk gelombang, volume, geser nada.
  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    var ac = ensure();
    if (!ac) return;
    var o = ac.createOscillator();
    var g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur + 0.02);
  }

  function bumper() {
    if (!throttle('bumper', 60)) return;
    tone(880, 0.09, 'square', 0.09, 1320);
  }

  function sling() {
    if (!throttle('sling', 70)) return;
    tone(520, 0.07, 'square', 0.08, 780);
  }

  function flipper() {
    if (!throttle('flipper', 50)) return;
    tone(220, 0.05, 'triangle', 0.07, 330);
  }

  function ramp() {
    if (!throttle('ramp', 120)) return;
    tone(660, 0.22, 'sine', 0.10, 1320);
  }

  function target() {
    if (!throttle('target', 80)) return;
    tone(392, 0.10, 'square', 0.09, 262);
  }

  // Arpeggio saat ketiga kontainer jatuh.
  function targetsAll() {
    tone(523, 0.12, 'sine', 0.10);
    setTimeout(function () { tone(659, 0.12, 'sine', 0.10); }, 90);
    setTimeout(function () { tone(784, 0.18, 'sine', 0.10); }, 180);
  }

  function launch() {
    tone(180, 0.30, 'sawtooth', 0.06, 900);
  }

  function drain() {
    tone(392, 0.35, 'sawtooth', 0.09, 98);
  }

  function ballSave() {
    tone(784, 0.12, 'sine', 0.10);
    setTimeout(function () { tone(1046, 0.16, 'sine', 0.10); }, 100);
  }

  function gameOver() {
    [392, 330, 262, 196].forEach(function (f, i) {
      setTimeout(function () { tone(f, 0.22, 'triangle', 0.09); }, i * 160);
    });
  }

  return {
    bumper: bumper,
    sling: sling,
    flipper: flipper,
    ramp: ramp,
    target: target,
    targetsAll: targetsAll,
    launch: launch,
    drain: drain,
    ballSave: ballSave,
    gameOver: gameOver,
    ensure: ensure,
    setEnabled: function (v) { enabled = v; }
  };
})();

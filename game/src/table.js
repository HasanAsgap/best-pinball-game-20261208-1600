// NEON HARBOR — table.js
// Geometri dan status meja: dinding, pop bumper, slingshot, ramp, drop target,
// drain, dan lampu. Menyimpan data + status lampu saja; menggambar ada di
// render.js, memberi skor ada di scoring.js.
var NH = window.NH || (window.NH = {});

NH.Table = (function () {
  var C = NH.CONFIG;

  // Dinding sebagai segmen garis (x1,y1)-(x2,y2).
  // Jalur plunger di kanan (x 420-460) dipisah pembatas x=420 sampai lantai.
  var WALLS = [
    // Dinding kiri luar.
    { x1: 20, y1: 120, x2: 20, y2: 640 },
    // Dinding kiri bawah, miring ke flipper kiri.
    { x1: 20, y1: 640, x2: 96, y2: 712 },
    // Atap kiri miring.
    { x1: 20, y1: 120, x2: 120, y2: 42 },
    // Atap datar.
    { x1: 120, y1: 42, x2: 360, y2: 42 },
    // Atap kanan miring.
    { x1: 360, y1: 42, x2: 460, y2: 120 },
    // Dinding kanan luar, sampai lantai jalur plunger.
    { x1: 460, y1: 120, x2: 460, y2: 742 },
    // Lantai jalur plunger — bola bersandar di sini sebelum launch.
    { x1: 420, y1: 742, x2: 460, y2: 742 },
    // Pembatas jalur plunger, dari y=130 sampai lantai.
    { x1: 420, y1: 130, x2: 420, y2: 742 },
    // Pemandu inlane kanan, miring ke flipper kanan.
    { x1: 420, y1: 640, x2: 330, y2: 700 },
    // Pemandu outlane kiri.
    { x1: 96, y1: 712, x2: 128, y2: 690 }
  ];

  // Tiga pop bumper. Tengah = jangkar pelabuhan.
  var BUMPERS = [
    { id: 'bumperL', x: 148, y: 190, r: 28, color: '#00e5ff', lit: 0, label: 'L' },
    { id: 'bumperC', x: 240, y: 158, r: 30, color: '#ff2ea6', lit: 0, label: 'A' },
    { id: 'bumperR', x: 332, y: 190, r: 28, color: '#ff8c1a', lit: 0, label: 'R' }
  ];

  // Dua slingshot di atas flipper: muka segmen yang menendang + segitiga gambar.
  var SLINGSHOTS = [
    {
      id: 'slingL', color: '#00e5ff',
      face: { x1: 92, y1: 520, x2: 158, y2: 585 },
      tri: [[92, 520], [158, 585], [96, 610]],
      lit: 0
    },
    {
      id: 'slingR', color: '#ff2ea6',
      face: { x1: 388, y1: 520, x2: 322, y2: 585 },
      tri: [[388, 520], [322, 585], [384, 610]],
      lit: 0
    }
  ];

  // Dua ramp sebagai gerbang sensor lingkaran + busur orbit visual.
  // Kiri = mercusuar (LIGHTHOUSE), kanan = tembakan skill (SKILL SHOT).
  var RAMPS = [
    {
      id: 'rampL', name: 'LIGHTHOUSE', x: 62, y: 300, r: 40,
      color: '#ffe14d', lit: 0, cooldown: 0,
      arc: { cx: 120, cy: 300, r: 95, a0: Math.PI * 0.55, a1: Math.PI * 1.45 },
      // Label digeser ke kanan supaya tidak ditabrak menara mercusuar (x 40-64).
      labelAt: { x: 100, y: 256 }
    },
    {
      id: 'rampR', name: 'SKILL SHOT', x: 388, y: 190, r: 36,
      color: '#39ff88', lit: 0, cooldown: 0,
      arc: { cx: 360, cy: 220, r: 55, a0: Math.PI * 1.1, a1: Math.PI * 1.9 },
      // Label digeser ke kiri-bawah gerbang agar tidak menyentuh bumper oranye.
      labelAt: { x: 366, y: 252 }
    }
  ];

  // Tiga drop target = kontainer pelabuhan. Jatuh saat kena bola, naik lagi
  // saat ketiganya jatuh (bonus +2500 + multiplier naik).
  var TARGETS = [
    { id: 'target1', x: 168, y: 330, w: 34, h: 22, down: false, color: '#ff8c1a', label: '1' },
    { id: 'target2', x: 212, y: 330, w: 34, h: 22, down: false, color: '#00e5ff', label: '2' },
    { id: 'target3', x: 256, y: 330, w: 34, h: 22, down: false, color: '#ff2ea6', label: '3' }
  ];

  // Lampu tangga multiplier di meja: menyala sesuai level multiplier saat ini
  // (x2, x3, x5) supaya status multiplier terbaca dari meja, bukan cuma HUD.
  var MULT_LADDER = [
    { mult: 2, x: 96, y: 420, color: '#ffe14d' },
    { mult: 3, x: 126, y: 420, color: '#ff8c1a' },
    { mult: 5, x: 156, y: 420, color: '#ff2ea6' }
  ];

  // Zona drain, untuk label di render.
  var DRAIN = {
    center: { x1: 205, x2: 275, label: 'CENTER DRAIN' },
    left: { x1: 20, x2: 92, label: 'OUTLANE' },
    right: { x1: 388, x2: 460, label: 'OUTLANE' }
  };

  // Padamkan semua lampu dan naikkan kembali semua target.
  function resetLights() {
    BUMPERS.forEach(function (b) { b.lit = 0; });
    SLINGSHOTS.forEach(function (s) { s.lit = 0; });
    RAMPS.forEach(function (r) { r.lit = 0; r.cooldown = 0; });
    TARGETS.forEach(function (t) { t.down = false; });
  }

  // Redupkan lampu tiap frame (dt dalam detik).
  function tickLights(dt) {
    var decay = dt * 2.2;
    BUMPERS.forEach(function (b) { b.lit = Math.max(0, b.lit - decay); });
    SLINGSHOTS.forEach(function (s) { s.lit = Math.max(0, s.lit - decay); });
    RAMPS.forEach(function (r) {
      r.lit = Math.max(0, r.lit - decay * 0.6);
      r.cooldown = Math.max(0, r.cooldown - dt);
    });
  }

  function allTargetsDown() {
    return TARGETS.every(function (t) { return t.down; });
  }

  function resetTargets() {
    TARGETS.forEach(function (t) { t.down = false; });
  }

  return {
    WALLS: WALLS,
    BUMPERS: BUMPERS,
    SLINGSHOTS: SLINGSHOTS,
    RAMPS: RAMPS,
    TARGETS: TARGETS,
    MULT_LADDER: MULT_LADDER,
    DRAIN: DRAIN,
    resetLights: resetLights,
    tickLights: tickLights,
    allTargetsDown: allTargetsDown,
    resetTargets: resetTargets
  };
})();

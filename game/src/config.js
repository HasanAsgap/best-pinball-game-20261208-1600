// NEON HARBOR — config.js
// Satu-satunya tempat semua angka meja disetel: ukuran, fisika, skor, warna.
// Nilai fisika diambil dari tuning prototype yang sudah terbukti (BUILD-NOTES):
// launch penuh -1650 px/s cukup mencapai atap, gravitasi 1250 memberi bobot.
var NH = window.NH || (window.NH = {});

NH.CONFIG = {
  // Ukuran meja.
  WIDTH: 480,
  HEIGHT: 800,

  // Bola dan gerak.
  BALL_RADIUS: 9,
  GRAVITY: 1250,            // px/s^2 — bola jatuh terasa berat
  AIR_DRAG: 0.12,           // gesekan udara per detik
  WALL_RESTITUTION: 0.55,   // pantulan dinding
  BUMPER_RESTITUTION: 0.9,  // pantulan bumper
  BUMPER_KICK: 320,         // dorongan ekstra bumper, px/s
  SLING_KICK: 260,          // dorongan ekstra slingshot, px/s
  MAX_SPEED: 1800,          // batas kecepatan bola, px/s
  FLIPPER_POWER: 950,       // kecepatan ujung flipper saat snap, px/s

  // Flipper.
  FLIPPER_LEN: 62,
  FLIPPER_RADIUS: 10,
  FLIPPER_REST_DEG: 28,     // sudut diam, derajat di bawah horizontal
  FLIPPER_UP_DEG: 32,       // sudut aktif, derajat di atas horizontal
  FLIPPER_SNAP_MS: 55,      // waktu naik — snap cepat
  FLIPPER_DROP_MS: 130,     // waktu turun
  LEFT_PIVOT: { x: 168, y: 700 },
  RIGHT_PIVOT: { x: 312, y: 700 },

  // Plunger dan launch.
  PLUNGER_X: 440,
  PLUNGER_Y: 724,           // posisi diam bola di jalur plunger
  LAUNCH_MIN_VY: -750,      // luncur paling pelan
  LAUNCH_MAX_VY: -1650,     // luncur penuh — mencapai atap (butuh ~1312)
  LAUNCH_CHARGE_MS: 900,    // tahan spasi sampai daya penuh

  // Skor lapis 1 — reaktif, tiap pukulan.
  SCORE_BUMPER: 100,
  SCORE_SLING: 100,
  // Skor lapis 2 — bidik, menaikkan multiplier.
  SCORE_RAMP: 1000,
  SCORE_TARGET: 500,
  SCORE_TARGETS_ALL: 2500,  // bonus saat ketiga kontainer jatuh
  SCORE_SKILL_SHOT: 2000,   // ramp kanan sebagai pukulan pertama
  // Skor lapis 3 — combo berurutan.
  COMBO_WINDOW_MS: 3000,    // combo hidup 3 detik tanpa pukulan baru
  COMBO_BONUS_EVERY: 5,     // tiap 5 combo berurutan
  COMBO_BONUS: 1000,

  // Aturan meja.
  BALLS_PER_GAME: 3,
  BALL_SAVE_MS: 5000,        // ball-save 5 detik sesudah launch
  MULTIPLIERS: [1, 2, 3, 5], // x1 -> x2 -> x3 -> x5
  DRAIN_Y: 758,              // bola melewati garis ini = drain

  // Palet tema NEON HARBOR: dermaga malam, neon cyan / magenta / oranye.
  COLORS: {
    bg: '#070a1e',
    wall: '#00e5ff',
    wallDim: '#0e5a6e',
    magenta: '#ff2ea6',
    orange: '#ff8c1a',
    yellow: '#ffe14d',
    green: '#39ff88',
    ball: '#f4f6ff',
    flipper: '#ff8c1a',
    text: '#eaf6ff',
    textDim: '#7fa8c9'
  }
};

// NEON HARBOR — config.js
// Satu-satunya sumber konstanta meja. Semua file lain membaca CFG.
// Tema: dermaga neon malam — cyan / magenta / oranye di atas navy gelap.
const CFG = {
  // Kanvas & meja
  W: 480,
  H: 800,
  // Kanvas landscape Tier 6 (K4): meja 480x800 TIDAK berubah (fisika
  // tetap di ruang ini), dirender di tengah kanvas 1280x800 (rasio 1,6:1
  // = persis sel juri 768x480). Sayap kabinet kiri/kanan 400px.
  VIEW_W: 1280,
  VIEW_H: 800,
  TABLE_X: 400,
  WALL: 20,            // tebal dinding luar (px dari tepi)
  TOP_Y: 96,           // garis atas area main
  // Fisika
  GRAVITY: 1250,       // px/detik^2
  BALL_R: 8,
  BALL_MAX_SPEED: 1400,
  REST_WALL: 0.55,     // restitusi dinding
  REST_BUMPER: 1.05,   // bumper menendang balik
  REST_SLING: 0.9,
  SUBSTEPS: 8,         // substep anti-tunneling
  ANTI_STUCK_T: 1.5,   // detik bola nyaris diam sebelum didorong
  ANTI_STUCK_SPEED: 10,
  // Plunger / launch
  LANE_X0: 432,        // dinding dalam lane plunger
  LANE_X1: 458,        // dinding luar lane plunger
  LANE_TOP_Y: 300,     // ujung atas dinding dalam lane
  LANE_BALL_X: 445,
  LANE_BALL_Y: 735,
  LAUNCH_MAX_VY: -1150,
  LAUNCH_CHARGE_T: 0.9,
  // Flipper
  FLIP_LEN: 72,
  FLIP_R: 10,
  FLIP_REST_DEG: 32,   // sudut diam (derajat dari horizontal)
  FLIP_UP_DEG: -28,    // sudut aktif (terangkat)
  FLIP_SNAP_MS: 55,    // waktu snap
  FLIP_KICK: 620,      // tendangan sudut (px/detik)
  FLIP_L_PIVOT: { x: 152, y: 706 },
  FLIP_R_PIVOT: { x: 328, y: 706 },
  // Drain & outlane
  DRAIN: { x: 206, y: 748, w: 68, h: 34 },
  OUT_L: { x: 24, y: 640, w: 58, h: 96 },
  OUT_R: { x: 398, y: 640, w: 34, h: 96 },
  // Bumper (jangkar tengah + 2 pop)
  BUMPERS: [
    { x: 168, y: 218, r: 22, label: 'A' },
    { x: 312, y: 218, r: 22, label: 'B' },
    { x: 240, y: 296, r: 24, label: 'ANCHOR' },
  ],
  // Slingshot (segitiga di atas flipper)
  SLINGS: [
    { x1: 96, y1: 560, x2: 148, y2: 640, side: 'L' },
    { x1: 384, y1: 560, x2: 332, y2: 640, side: 'R' },
  ],
  // Ramp (sensor gate, bukan dinding penuh)
  RAMPS: {
    left:  { label: 'LIGHTHOUSE', x: 46,  y: 150, w: 96, h: 60, gateY: 168 },
    right: { label: 'SKILL SHOT', x: 338, y: 150, w: 96, h: 60, gateY: 168 },
  },
  // Rollover lanes NEON + skill lane (tengah meja) — bola melintas
  // menyalakan huruf. Keempat huruf N-E-O-N lengkap -> multiball;
  // lane S (skill) di ujung kanan: kena saat jendela skill = skill shot.
  LANES: [
    { x: 94, y: 352, w: 52, h: 16, label: 'N' },
    { x: 154, y: 352, w: 52, h: 16, label: 'E' },
    { x: 214, y: 352, w: 52, h: 16, label: 'O' },
    { x: 274, y: 352, w: 52, h: 16, label: 'N' },
    { x: 334, y: 352, w: 52, h: 16, label: 'S', skill: true },
  ],
  // Drop target kontainer (5 kotak, warna crate beda per kontainer)
  TARGETS: [
    { x: 132, y: 428, w: 46, h: 28, n: 1, color: '#ff9f1c' },
    { x: 180, y: 428, w: 46, h: 28, n: 2, color: '#00f0ff' },
    { x: 228, y: 428, w: 46, h: 28, n: 3, color: '#ff2d95' },
    { x: 276, y: 428, w: 46, h: 28, n: 4, color: '#ffe14d' },
    { x: 324, y: 428, w: 46, h: 28, n: 5, color: '#39ff88' },
  ],
  // Inlane rollover di atas flipper (kiri & kanan) — bola menuju flipper
  // menyalakannya (+100; keduanya menyala = bonus +500).
  INLANES: [
    { x: 112, y: 672, w: 36, h: 12, label: 'IN' },
    { x: 332, y: 672, w: 36, h: 12, label: 'IN' },
  ],
  // Skor (poin dasar, sebelum multiplier)
  PTS: {
    bumper: 100,
    sling: 1500,
    ramp: 1000,
    target: 500,
    lane: 100,          // tiap lane NEON yang menyala
    laneBonus: 1000,    // N+E+O+N+S lengkap
    comboBonus: 1000,   // tiap 5 combo
    skillShot: 2000,
    outlaneSave: 250,
    kickbackSave: 25000, // KICKBACK shield menyelamatkan bola dari outlane (flat)
    multiballStart: 2500, // N+E+O lengkap juga menyalakan MULTIBALL
    jackpot: 5000,      // jackpot awal multiball (LIGHTHOUSE membayarnya)
    jackpotBump: 250,   // tiap bumper saat multiball menaikkan jackpot
    quest: 5000,        // tiap quest selesai (BEACON / CARGO / STORM / KRAKEN / ANCHOR)
    spinner: 100,       // tiap putaran spinner
    spinnerBonus: 500,  // tiap 10 putaran spinner
    inlane: 100,        // tiap inlane menyala
    inlaneBonus: 500,   // kedua inlane menyala
    grandJackpot: 750000, // LIGHTHOUSE saat wizard: KRAKEN GRAND JACKPOT (flat, tanpa pengali)
    krakenPhase: 250000, // bonus akhir per fase Kraken yang dikalahkan (3 fase = 750.000 = grand jackpot; dipakai Final Bonus Breakdown ronde 7, bukan skor mid-game)
  },
  // Grand jackpot: LIGHTHOUSE ramp saat wizard aktif membayar 750.000 flat.
  GRAND_JACKPOT: 750000,
  // CARGO VAULT (ronde 7 Tier 2): bank-or-carry aditif via PIER 2 CRANE.
  // Side-ledger murni — TIDAK mengubah satu pun nilai base scoring.
  // Pot mengakumulasi nilai paralel (5x nilai dasar tiap hit); bank =
  // pot x risk (risk 1x-4x dari jumlah quest yang sedang selesai).
  // Bank hanya bila pot >= 100.000 (hindari spam callout kecil).
  VAULT_ACCRUAL_X: 5,    // pengali akrual pot per hit (5x nilai dasar)
  VAULT_QUEST_BONUS: 25000, // pot bertambah tiap quest selesai (stall PIER 1)
  VAULT_MIN_BANK: 100000,   // pot minimum supaya crane scoop mem-BANK
  // Scoop PIER 2 CRANE: zona sensor pasif di sekitar kait + captive ball
  // (x392-428, y440-476) — bola masuk = BANK. Bukan collider (bola lewat
  // bebas, tidak dipantulkan); tidak mengubah geometri meja yang ada.
  CRANE_SCOOP: { x: 392, y: 440, w: 36, h: 36 },
  // Spinner: roda putar di tengah meja bawah — bola yang menyentuhnya
  // memutar roda (+100 per putaran) dan mendapat tendangan tangensial.
  SPINNER: { x: 240, y: 500, r: 20 },
  // Extra ball: wizard memberi 1 bola tambahan (maks 3 per game).
  EXTRA_BALL_MAX: 3,
  // Quests: 3 misi bernama; ketiganya selesai -> WIZARD MODE 30 detik, skor x2.
  QUEST_BONUS: 5000,    // sama dengan PTS.quest (sumber tunggal di sini)
  WIZARD_T: 30,         // detik wizard aktif sesudah 3 quest selesai
  WIZARD_MULT: 2,       // semua skor digandakan saat wizard aktif
  // Multiball: 3 bola sekaligus saat NEON lengkap.
  MULTIBALL_BALLS: 3,
  // Multiplier & progres
  MULT_STEPS: [1, 2, 4, 6, 8],
  BALL_SAVE_T: 12,       // detik ball-save sesudah launch (naik dari 5)
  BALLS_PER_GAME: 3,
  SKILL_WINDOW_T: 6,     // detik sesudah launch untuk skill shot
  // Warna neon
  COL: {
    bg: '#070b1e',
    bg2: '#0d1533',
    cyan: '#00f0ff',
    magenta: '#ff2d95',
    orange: '#ff9f1c',
    yellow: '#ffe14d',
    green: '#39ff88',
    white: '#eaf6ff',
    dim: '#5a6b8c',
    rail: '#24365e',
    bumper: '#ff2d95',
    flipper: '#00f0ff',
    ball: '#ffffff',
  },
};

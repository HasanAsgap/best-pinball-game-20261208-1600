// NEON HARBOR — table.js
// Geometri meja: dinding (segmen), bumper, slingshot, ramp (sensor),
// drop target kontainer, dan lampu. TABLE dibangun sekali dari CFG.
// Dinding membentuk batas luar, lane plunger, pemandu inlane, dan
// pemandu bawah yang mengarahkan bola ke drain.
function seg(x1, y1, x2, y2) {
  return { x1: x1, y1: y1, x2: x2, y2: y2 };
}

const TABLE = {
  // Dinding — segmen yang memantulkan bola.
  walls: [
    // Tepi atas (datar) + sudut.
    seg(20, 96, 460, 96),
    seg(20, 96, 20, 140),
    seg(460, 96, 460, 140),
    // Dinding kiri luar.
    seg(20, 140, 20, 660),
    // Dinding kanan luar (tepi lane plunger).
    seg(460, 140, 460, 760),
    // Dinding dalam lane plunger (x=432) — atas terbuka ke playfield.
    seg(432, 300, 432, 760),
    // Pemandu inlane kiri (miring ke flipper kiri).
    seg(20, 660, 108, 700),
    // Pemandu inlane kanan (miring ke flipper kanan).
    seg(432, 660, 372, 706),
    // Pemandu bawah kiri (miring ke drain).
    seg(20, 760, 150, 730),
    // Pemandu bawah kanan (miring ke drain).
    seg(460, 760, 330, 730),
    // Penahan atas ramp kiri (busur mercusuar).
    seg(46, 150, 46, 210),
    seg(46, 210, 90, 236),
    // Penahan atas ramp kanan.
    seg(434, 150, 434, 210),
    seg(434, 210, 390, 236),
  ],
  // Bumper — salinan CFG + status lampu.
  bumpers: CFG.BUMPERS.map(function (b) {
    return { x: b.x, y: b.y, r: b.r, label: b.label, lit: 0, flash: 0 };
  }),
  // Slingshot — salinan CFG + status kilat.
  slings: CFG.SLINGS.map(function (s) {
    return { x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, side: s.side, flash: 0 };
  }),
  // Rollover lanes NEON + skill lane — salinan CFG + status menyala.
  lanes: CFG.LANES.map(function (l) {
    return { x: l.x, y: l.y, w: l.w, h: l.h, label: l.label, lit: false, skill: !!l.skill };
  }),
  // Drop target kontainer — salinan CFG + status jatuh.
  targets: CFG.TARGETS.map(function (t) {
    return { x: t.x, y: t.y, w: t.w, h: t.h, n: t.n, down: false };
  }),
  // Inlane rollover — salinan CFG + status menyala.
  inlanes: CFG.INLANES.map(function (l) {
    return { x: l.x, y: l.y, w: l.w, h: l.h, label: l.label, lit: false };
  }),
  // Ramp (sensor) — dari CFG.
  ramps: CFG.RAMPS,
  // Spinner — roda putar (sudut lengan + kecepatan putar, radian/detik).
  spinner: { x: CFG.SPINNER.x, y: CFG.SPINNER.y, r: CFG.SPINNER.r, angle: 0, spin: 0 },
  // Lampu tangga multiplier (x2 / x4 / x6 / x8) di atas meja.
  // Ronde 7: turun ke y140/134 — baris status HUD pindah ke y116, lampu
  // lama di y130/124 menabrak tepi bawah teks status (Neon §1).
  multLights: [
    { label: 'x2', x: 182, y: 140, lit: false },
    { label: 'x4', x: 222, y: 134, lit: false },
    { label: 'x6', x: 258, y: 134, lit: false },
    { label: 'x8', x: 298, y: 140, lit: false },
  ],
  // KICKBACK laser shields di outlane (kiri cyan, kanan amber).
  // Aktif = menyelamatkan bola dari drain (sekali pakai, recharge via
  // inlane ganda atau skill shot). State per game, bukan per bola.
  kickback: { left: true, right: true },
};

// Kembalikan semua drop target ke posisi berdiri.
function resetTargets() {
  for (let i = 0; i < TABLE.targets.length; i++) TABLE.targets[i].down = false;
}

// Padamkan semua lane NEON + skill.
function resetLanes() {
  for (let i = 0; i < TABLE.lanes.length; i++) TABLE.lanes[i].lit = false;
}

// Padamkan semua inlane.
function resetInlanes() {
  for (let i = 0; i < TABLE.inlanes.length; i++) TABLE.inlanes[i].lit = false;
}

// Isi ulang kedua KICKBACK shield (awal game / game baru).
function resetKickback() {
  TABLE.kickback.left = true;
  TABLE.kickback.right = true;
}

// Padamkan semua lampu bumper & slingshot; hentikan spinner.
function resetLights() {
  for (let i = 0; i < TABLE.bumpers.length; i++) {
    TABLE.bumpers[i].lit = 0; TABLE.bumpers[i].flash = 0;
  }
  for (let i = 0; i < TABLE.slings.length; i++) TABLE.slings[i].flash = 0;
  TABLE.spinner.angle = 0;
  TABLE.spinner.spin = 0;
}

// Turunkan intensitas kilat tiap frame (dt detik); putar & redam spinner.
function decayFlashes(dt) {
  for (let i = 0; i < TABLE.bumpers.length; i++) {
    if (TABLE.bumpers[i].flash > 0) TABLE.bumpers[i].flash -= dt;
  }
  for (let i = 0; i < TABLE.slings.length; i++) {
    if (TABLE.slings[i].flash > 0) TABLE.slings[i].flash -= dt;
  }
  const sp = TABLE.spinner;
  sp.angle += sp.spin * dt;
  // Redam putaran (eksponensial) sampai berhenti.
  sp.spin *= Math.max(0, 1 - 1.8 * dt);
  if (Math.abs(sp.spin) < 0.05) sp.spin = 0;
}

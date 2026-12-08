// NEON HARBOR — flippers.js
// Dua flipper bawah. Sudut dalam radian; kiri menunjuk ke kanan,
// kanan menunjuk ke kiri (cermin). Snap 55 ms dari diam ke aktif.
// angVel (rad/detik) dipakai physics untuk tendangan bola.
function deg2rad(d) {
  return (d * Math.PI) / 180;
}

function makeFlipper(pivot, restDeg, upDeg) {
  return {
    pivot: { x: pivot.x, y: pivot.y },
    angle: deg2rad(restDeg),
    restAngle: deg2rad(restDeg),
    upAngle: deg2rad(upDeg),
    angVel: 0,
    pressed: false,
  };
}

function makeFlippers() {
  return {
    left: makeFlipper(CFG.FLIP_L_PIVOT, CFG.FLIP_REST_DEG, CFG.FLIP_UP_DEG),
    right: makeFlipper(CFG.FLIP_R_PIVOT, 180 - CFG.FLIP_REST_DEG, 180 - CFG.FLIP_UP_DEG),
  };
}

// Gerakkan sudut menuju target (diam/aktif) secepat snap.
// Mengembalikan kecepatan sudut aktual untuk tendangan.
function stepFlipper(f, dt, pressed) {
  const target = pressed ? f.upAngle : f.restAngle;
  const prev = f.angle;
  // Kecepatan sudut agar mencapai target dalam FLIP_SNAP_MS.
  const total = Math.abs(f.upAngle - f.restAngle);
  const speed = total / (CFG.FLIP_SNAP_MS / 1000);
  const diff = target - f.angle;
  const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
  f.angle += step;
  f.angVel = dt > 0 ? (f.angle - prev) / dt : 0;
  f.pressed = pressed;
}

function updateFlippers(F, dt, input) {
  stepFlipper(F.left, dt, !!input.left);
  stepFlipper(F.right, dt, !!input.right);
}

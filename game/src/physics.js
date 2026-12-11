// NEON HARBOR — physics.js
// Gravitasi, integrasi bola, tabrakan dinding/bumper/slingshot/flipper,
// sensor ramp & drop target, drain, dan anti-stuck. Dipanggil main.js
// tiap frame lewat stepPhysics(G, dt). G membawa ball, flippers,
// score, audio, dan TABLE.
function makeBall(x, y) {
  return {
    x: x, y: y, vx: 0, vy: 0, r: CFG.BALL_R,
    inPlunger: true, stuckT: 0, prevX: x, prevY: y,
    rampCool: 0, targetCool: 0, bumperCool: 0, laneCool: 0, spinnerCool: 0, inlaneCool: 0, slingCool: 0, craneCool: 0, // ronde 7 Tier 2: cooldown scoop crane
    trail: [], // jejak gerak bola ini (14 frame, digambar render)
  };
}

function clampSpeed(b) {
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > CFG.BALL_MAX_SPEED) {
    const k = CFG.BALL_MAX_SPEED / sp;
    b.vx *= k; b.vy *= k;
  }
}

// Titik terdekat pada segmen (x1,y1)-(x2,y2) dari titik (px,py).
function segClosest(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return { x: x1 + t * dx, y: y1 + t * dy, t: t };
}

// Pantulkan bola dari segmen diam. Kembalikan true bila bertabrakan.
function collideSeg(b, s, rest) {
  const c = segClosest(b.x, b.y, s.x1, s.y1, s.x2, s.y2);
  let dx = b.x - c.x, dy = b.y - c.y;
  let d = Math.hypot(dx, dy);
  if (d >= b.r || d === 0) return false;
  dx /= d; dy /= d;
  // Dorong keluar dari segmen.
  b.x = c.x + dx * b.r;
  b.y = c.y + dy * b.r;
  const vn = b.vx * dx + b.vy * dy;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * dx;
    b.vy -= (1 + rest) * vn * dy;
  }
  return true;
}

// Pantulkan bola dari lingkaran (bumper). kick menambah kecepatan menjauh.
function collideCircle(b, cx, cy, r, rest, kick) {
  let dx = b.x - cx, dy = b.y - cy;
  let d = Math.hypot(dx, dy);
  const minD = r + b.r;
  if (d >= minD || d === 0) return false;
  dx /= d; dy /= d;
  b.x = cx + dx * minD;
  b.y = cy + dy * minD;
  const vn = b.vx * dx + b.vy * dy;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * dx;
    b.vy -= (1 + rest) * vn * dy;
  }
  b.vx += dx * kick;
  b.vy += dy * kick;
  return true;
}

// Ujung flipper dari sudutnya (radian).
function flipperTip(f) {
  return {
    x: f.pivot.x + Math.cos(f.angle) * CFG.FLIP_LEN,
    y: f.pivot.y + Math.sin(f.angle) * CFG.FLIP_LEN,
  };
}

// Tabrakan bola dengan flipper yang sedang berputar.
// Tendangan sudut ditambahkan dari kecepatan sudut flipper.
function collideFlipper(b, f) {
  const tip = flipperTip(f);
  const c = segClosest(b.x, b.y, f.pivot.x, f.pivot.y, tip.x, tip.y);
  let dx = b.x - c.x, dy = b.y - c.y;
  let d = Math.hypot(dx, dy);
  const minD = b.r + CFG.FLIP_R;
  if (d >= minD || d === 0) return false;
  dx /= d; dy /= d;
  b.x = c.x + dx * minD;
  b.y = c.y + dy * minD;
  // Kecepatan permukaan flipper di titik kontak (tegak lurus flipper).
  const rr = Math.hypot(c.x - f.pivot.x, c.y - f.pivot.y);
  const px = -Math.sin(f.angle), py = Math.cos(f.angle);
  const surfVx = px * f.angVel * rr;
  const surfVy = py * f.angVel * rr;
  // Kecepatan relatif terhadap permukaan.
  const rvx = b.vx - surfVx, rvy = b.vy - surfVy;
  const vn = rvx * dx + rvy * dy;
  if (vn < 0) {
    b.vx -= 1.6 * vn * dx;
    b.vy -= 1.6 * vn * dy;
  }
  // Tendangan ekstra saat flipper aktif menyentak ke atas.
  if (Math.abs(f.angVel) > 2) {
    b.vx += px * CFG.FLIP_KICK * 0.12;
    b.vy += py * CFG.FLIP_KICK * 0.12 - 40;
  }
  return true;
}

// Cek apakah titik (x,y) di dalam rect.
function inRect(x, y, rc) {
  return x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h;
}

function stepPhysics(G, dt) {
  if (!G.balls || G.balls.length === 0 || G.state !== 'playing') return;
  const drained = [];
  for (let bi = 0; bi < G.balls.length; bi++) {
    const b = G.balls[bi];
    if (b.inPlunger) continue; // bola di lane ditangani launch, bukan fisika bebas
    const sub = CFG.SUBSTEPS;
    const h = dt / sub;
    let lost = false;
    for (let i = 0; i < sub; i++) {
      b.prevX = b.x; b.prevY = b.y;
      b.vy += CFG.GRAVITY * h;
      b.x += b.vx * h;
      b.y += b.vy * h;
      clampSpeed(b);
      // Belok lane: bola naik di ujung atas lane dibelokkan ke kiri (playfield).
      if (b.x > CFG.LANE_X0 && b.y < CFG.LANE_TOP_Y + 80 && b.vy < 0) {
        b.vx -= 1500 * h;
      }
      // Dinding luar + pemandu (segmen TABLE.walls).
      for (let k = 0; k < TABLE.walls.length; k++) {
        collideSeg(b, TABLE.walls[k], CFG.REST_WALL);
      }
      // Bumper: pantul + skor + lampu.
      for (let k = 0; k < TABLE.bumpers.length; k++) {
        const bp = TABLE.bumpers[k];
        if (b.bumperCool <= 0 && collideCircle(b, bp.x, bp.y, bp.r, CFG.REST_BUMPER, 190)) {
          bp.lit = 1; bp.flash = 0.35;
          b.bumperCool = 0.12;
          G.score.bumperHit(k);
          if (G.audio) G.audio.bump();
        }
      }
      // Slingshot: pantul + skor. Cooldown per bola (0.15 detik) supaya
      // bola yang menempel di sling tidak memanen +1,500 tiap substep.
      for (let k = 0; k < TABLE.slings.length; k++) {
        const sl = TABLE.slings[k];
        if (b.slingCool <= 0 && collideSeg(b, sl, CFG.REST_SLING)) {
          sl.flash = 0.3;
          b.vx += (sl.side === 'L' ? 1 : -1) * 130;
          b.vy -= 120;
          b.slingCool = 0.15;
          G.score.slingHit(sl.side);
          if (G.audio) G.audio.sling();
        }
      }
      // Flipper kiri & kanan.
      if (collideFlipper(b, G.flippers.left)) {
        if (G.audio) G.audio.flipHit();
      }
      if (collideFlipper(b, G.flippers.right)) {
        if (G.audio) G.audio.flipHit();
      }
      // Spinner: roda putar — bola menyentuhnya memutar roda (+100),
      // mendapat tendangan tangensial searah putaran, lalu memantul lunak.
      const sp = TABLE.spinner;
      if (b.spinnerCool <= 0) {
        const dx = b.x - sp.x, dy = b.y - sp.y;
        const d = Math.hypot(dx, dy);
        if (d < sp.r + b.r && d > 0) {
          // Pantul lunak dari lingkaran spinner.
          if (collideCircle(b, sp.x, sp.y, sp.r, 0.55, 0)) {
            // Tendangan tangensial: tegak lurus jari-jari, searah putaran.
            const tx = -dy / d, ty = dx / d;
            const dir = sp.spin >= 0 ? 1 : -1;
            // Tendangan dasar kuat supaya bola langsung terlempar dari roda
            // (satu sentuhan = satu hit, tidak menginap di atas spinner).
            const kick = 140 + Math.min(140, Math.abs(sp.spin) * 6);
            b.vx += tx * dir * kick;
            b.vy += ty * dir * kick;
            sp.spin += dir * 6;
            if (Math.abs(sp.spin) > 25) sp.spin = 25 * Math.sign(sp.spin);
            b.spinnerCool = 0.15;
            G.score.spinnerHit();
            if (G.audio) G.audio.target();
          }
        }
      }
      // Ramp: sensor garis — bola melewati gate dari bawah ke atas.
      if (b.rampCool <= 0) {
        if (b.prevY > CFG.RAMPS.left.gateY && b.y <= CFG.RAMPS.left.gateY &&
            b.x > CFG.RAMPS.left.x && b.x < CFG.RAMPS.left.x + CFG.RAMPS.left.w) {
          b.rampCool = 0.6;
          G.score.rampHit('left');
          if (G.audio) G.audio.ramp();
        } else if (b.prevY > CFG.RAMPS.right.gateY && b.y <= CFG.RAMPS.right.gateY &&
            b.x > CFG.RAMPS.right.x && b.x < CFG.RAMPS.right.x + CFG.RAMPS.right.w) {
          b.rampCool = 0.6;
          G.score.rampHit('right');
          if (G.audio) G.audio.ramp();
        }
      }
      // Rollover lanes NEON: bola melintas di strip yang belum menyala.
      if (b.laneCool <= 0) {
        for (let k = 0; k < TABLE.lanes.length; k++) {
          const ln = TABLE.lanes[k];
          if (!ln.lit && inRect(b.x, b.y, { x: ln.x - b.r, y: ln.y - b.r, w: ln.w + b.r * 2, h: ln.h + b.r * 2 })) {
            ln.lit = true;
            b.laneCool = 0.25;
            G.score.laneHit(k);
            if (G.audio) G.audio.target();
            break;
          }
        }
      }
      // Inlane rollover: bola menuju flipper menyalakan strip IN.
      if (b.inlaneCool <= 0) {
        for (let k = 0; k < TABLE.inlanes.length; k++) {
          const il = TABLE.inlanes[k];
          if (!il.lit && inRect(b.x, b.y, { x: il.x - b.r, y: il.y - b.r, w: il.w + b.r * 2, h: il.h + b.r * 2 })) {
            il.lit = true;
            b.inlaneCool = 0.25;
            G.score.inlaneHit(k);
            if (G.audio) G.audio.target();
            break;
          }
        }
      }
      // Drop target kontainer: bola menyentuh kotak yang masih berdiri.
      if (b.targetCool <= 0) {
        for (let k = 0; k < TABLE.targets.length; k++) {
          const t = TABLE.targets[k];
          if (!t.down && inRect(b.x, b.y, { x: t.x - b.r, y: t.y - b.r, w: t.w + b.r * 2, h: t.h + b.r * 2 })) {
            t.down = true;
            b.targetCool = 0.25;
            b.vy = -Math.abs(b.vy) * 0.4 - 60;
            G.score.targetHit(k);
            if (G.audio) G.audio.target();
            break;
          }
        }
      }
      // PIER 2 CRANE scoop (ronde 7 Tier 2): bola UTAMA (G.ball) masuk zona
      // kait/captive ball -> BANK vault pot x risk (hanya bila pot >=
      // VAULT_MIN_BANK; bila di bawah ambang, bola lewat begitu saja).
      // Sensor PASIF: bola TIDAK dipantulkan/diubah kecepatannya — hanya
      // deteksi posisi, seperti rollover lane. HANYA bola utama yang bisa
      // mem-BANK (b === G.ball) — bola multiball lain yang nyasar ke crane
      // TIDAK mem-BANK (mencegah bank liar di jendela "GRAND JACKPOT only
      // once" tes headless: bola multiball bebas yang nyasar ke crane).
      // Cooldown 1 detik supaya bola yang menginap di zona tidak mem-BANK
      // berulang.
      if (b === G.ball && b.craneCool <= 0 && inRect(b.x, b.y, CFG.CRANE_SCOOP)) {
        b.craneCool = 1.0;
        if (G.score.craneScoop() && G.audio) G.audio.ramp();
      }
      // KICKBACK laser shield: bola masuk outlane saat shield aktif ->
      // ditembak ke atas (bukan drain), +25.000 flat, shield terpakai.
      // CATATAN: vy = -900 px/detik (bukan -15 — di mesin ini gravitasi
      // 1250 px/detik^2, vy -15 akan jatuh kembali dalam ~12 ms dan
      // TIDAK menyelamatkan bola sama sekali).
      if (TABLE.kickback.left && inRect(b.x, b.y, CFG.OUT_L)) {
        b.y = CFG.OUT_L.y - 10;
        b.x = Math.min(b.x + 24, CFG.OUT_L.x + CFG.OUT_L.w);
        b.vx = 160; b.vy = -900;
        b.prevX = b.x; b.prevY = b.y + 20;
        G.score.kickbackSave('L');
        if (G.audio) G.audio.ramp();
      } else if (TABLE.kickback.right && inRect(b.x, b.y, CFG.OUT_R)) {
        b.y = CFG.OUT_R.y - 10;
        b.x = Math.max(b.x - 24, CFG.OUT_R.x);
        b.vx = -160; b.vy = -900;
        b.prevX = b.x; b.prevY = b.y + 20;
        G.score.kickbackSave('R');
        if (G.audio) G.audio.ramp();
      }
      // Drain: bola ini masuk lubang bawah (multiball: bola lain tetap main).
      if (inRect(b.x, b.y, CFG.DRAIN)) {
        lost = true;
        break;
      }
      // Bola keluar batas (pengaman): anggap hilang seperti drain.
      if (b.y > CFG.H + 40 || b.x < -40 || b.x > CFG.W + 40) {
        lost = true;
        break;
      }
    }
    if (lost) {
      drained.push(b);
      continue;
    }
    // Cooldown & anti-stuck (sekali per frame, per bola).
    if (b.bumperCool > 0) b.bumperCool -= dt;
    if (b.rampCool > 0) b.rampCool -= dt;
    if (b.targetCool > 0) b.targetCool -= dt;
    if (b.laneCool > 0) b.laneCool -= dt;
    if (b.spinnerCool > 0) b.spinnerCool -= dt;
    if (b.inlaneCool > 0) b.inlaneCool -= dt;
    if (b.slingCool > 0) b.slingCool -= dt;
    if (b.craneCool > 0) b.craneCool -= dt; // ronde 7 Tier 2
    const sp = Math.hypot(b.vx, b.vy);
    if (sp < CFG.ANTI_STUCK_SPEED) {
      b.stuckT += dt;
      if (b.stuckT > CFG.ANTI_STUCK_T) {
        b.stuckT = 0;
        b.vx += (Math.random() < 0.5 ? -1 : 1) * 90;
        b.vy -= 260;
        if (G.audio) G.audio.nudge();
      }
    } else {
      b.stuckT = 0;
    }
  }
  // Keluarkan bola yang drain; bila tidak ada bola tersisa, drain penuh.
  if (drained.length > 0) {
    G.balls = G.balls.filter(function (bb) { return drained.indexOf(bb) === -1; });
    G.ball = G.balls[0] || null;
    if (G.balls.length === 0) G.drained = true;
  }
  // Jejak tiap bola untuk render (trail neon 14 frame).
  for (let bi = 0; bi < G.balls.length; bi++) {
    const pb = G.balls[bi];
    if (pb && !pb.inPlunger) {
      if (!pb.trail) pb.trail = [];
      pb.trail.push({ x: pb.x, y: pb.y });
      if (pb.trail.length > 14) pb.trail.shift();
    }
  }
}

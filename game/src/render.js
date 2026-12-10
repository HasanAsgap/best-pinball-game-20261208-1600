// NEON HARBOR — render.js
// Menggambar meja, bola, flipper, lampu, HUD, dan layar menu/game over.
// Satu entry point: drawScene(ctx, G). Semua koordinat dari CFG/TABLE.
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glowCircle(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBackground(ctx, G) {
  const kraken = G && G.accent === 'kraken';
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  if (kraken) {
    // Mode Kraken/Storm: aksen magenta/emas yang JELAS — ungu terang di atas,
    // emas hangat di bawah (beda nyata dari navy biasa).
    g.addColorStop(0, '#571f73');
    g.addColorStop(0.6, '#2a0f45');
    g.addColorStop(1, '#3a1c06');
  } else {
    g.addColorStop(0, CFG.COL.bg2);
    g.addColorStop(0.6, CFG.COL.bg);
    g.addColorStop(1, '#0a0618');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Siluet dermaga: kontainer & mercusuar jauh (samar).
  ctx.fillStyle = kraken ? 'rgba(255,159,28,0.35)' : 'rgba(36,54,94,0.55)';
  ctx.fillRect(30, 60, 60, 26);
  ctx.fillRect(100, 52, 44, 34);
  ctx.fillRect(360, 58, 70, 28);
  ctx.fillStyle = kraken ? 'rgba(255,225,77,0.16)' : 'rgba(0,240,255,0.10)';
  ctx.fillRect(0, 700, CFG.W, 4);
  // Bintang.
  ctx.fillStyle = kraken ? 'rgba(255,225,77,0.55)' : 'rgba(234,246,255,0.5)';
  for (let i = 0; i < 24; i++) {
    const sx = (i * 97) % CFG.W, sy = (i * 53) % 90 + 8;
    ctx.fillRect(sx, sy, 2, 2);
  }
}

function drawRails(ctx) {
  ctx.lineCap = 'round';
  // Rel luar neon cyan.
  ctx.strokeStyle = CFG.COL.cyan;
  ctx.lineWidth = 3;
  ctx.shadowColor = CFG.COL.cyan;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  for (let i = 0; i < TABLE.walls.length; i++) {
    const s = TABLE.walls[i];
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Lane plunger (kanan) — garis putus oranye.
  ctx.strokeStyle = CFG.COL.orange;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(CFG.LANE_X0, CFG.LANE_TOP_Y);
  ctx.lineTo(CFG.LANE_X0, CFG.H - 30);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label lane.
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAUNCH', 445, 780);
}

function drawBumpers(ctx) {
  for (let i = 0; i < TABLE.bumpers.length; i++) {
    const b = TABLE.bumpers[i];
    const lit = b.flash > 0 || b.lit > 0;
    if (lit) glowCircle(ctx, b.x, b.y, b.r, CFG.COL.magenta, 0.85);
    // Ring neon konsentris ganda (selalu terlihat, mengisi void).
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 8, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = lit ? CFG.COL.white : 'rgba(255,45,149,0.45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 14, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,45,149,0.25)';
    ctx.stroke();
    // Radial burst saat bumper terpukul (flash aktif).
    if (b.flash > 0) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = CFG.COL.yellow;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + b.flash;
        ctx.beginPath();
        ctx.moveTo(b.x + Math.cos(a) * (b.r + 6), b.y + Math.sin(a) * (b.r + 6));
        ctx.lineTo(b.x + Math.cos(a) * (b.r + 16), b.y + Math.sin(a) * (b.r + 16));
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = lit ? CFG.COL.magenta : '#3a1440';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = lit ? CFG.COL.white : CFG.COL.magenta;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = lit ? CFG.COL.white : CFG.COL.magenta;
    ctx.fill();
    ctx.fillStyle = CFG.COL.white;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x, b.y + b.r + 12);
  }
  ctx.textBaseline = 'alphabetic';
}

function drawSlings(ctx) {
  for (let i = 0; i < TABLE.slings.length; i++) {
    const s = TABLE.slings[i];
    const lit = s.flash > 0;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.lineTo(s.x1, s.y2);
    ctx.closePath();
    ctx.fillStyle = lit ? CFG.COL.yellow : 'rgba(255,159,28,0.25)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = CFG.COL.orange;
    ctx.stroke();
  }
}

function drawRamps(ctx, G) {
  const t = G ? G.time : 0;
  const lockLit = !!(G && G.lockLit);
  // Busur ramp kiri (mercusuar) & kanan (skill shot) — dual-rail tebal.
  // Rel luar lebar + rel dalam tipis lebih terang, dengan 5 chevron animasi
  // yang mengalir di sepanjang rel.
  const arcs = [
    { cx: 96, cy: 210, a0: Math.PI * 0.9, a1: Math.PI * 1.9, color: lockLit ? CFG.COL.green : CFG.COL.cyan, dim: lockLit ? 'rgba(57,255,136,0.35)' : 'rgba(0,240,255,0.35)', bright: lockLit ? 'rgba(57,255,136,0.7)' : 'rgba(0,240,255,0.6)' },
    { cx: 384, cy: 210, a0: Math.PI * 1.1, a1: Math.PI * 2.1, color: CFG.COL.magenta, dim: 'rgba(255,45,149,0.35)', bright: 'rgba(255,45,149,0.6)' },
  ];
  ctx.lineCap = 'round';
  for (let k = 0; k < arcs.length; k++) {
    const A = arcs[k];
    // Rel luar (lebar, samar).
    ctx.lineWidth = 10;
    ctx.strokeStyle = A.dim;
    ctx.beginPath();
    ctx.arc(A.cx, A.cy, 62, A.a0, A.a1);
    ctx.stroke();
    // Rel dalam (tipis, terang).
    ctx.lineWidth = 3;
    ctx.strokeStyle = A.bright;
    ctx.beginPath();
    ctx.arc(A.cx, A.cy, 50, A.a0, A.a1);
    ctx.stroke();
    // 5 chevron mengalir di antara kedua rel (r=56).
    const flow = (t * 0.55) % 1;
    for (let c = 0; c < 5; c++) {
      const frac = (((c + 0.5) / 5 + flow) % 1);
      const a = A.a0 + frac * (A.a1 - A.a0);
      const px = A.cx + Math.cos(a) * 56, py = A.cy + Math.sin(a) * 56;
      const tang = a + Math.PI / 2;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(tang);
      ctx.strokeStyle = A.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(3, 0);
      ctx.lineTo(-4, 5);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Lampu LOCK hijau di ramp LIGHTHOUSE (pose quest: lock menyala).
  if (lockLit) {
    glowCircle(ctx, 96, 210, 16, CFG.COL.green, 0.8);
    ctx.beginPath();
    ctx.arc(96, 210, 14, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.green;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = CFG.COL.white;
    ctx.stroke();
    ctx.fillStyle = '#062b16';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOCK', 96, 211);
    ctx.textBaseline = 'alphabetic';
  }
  // Menara mercusuar kecil di ramp kiri.
  ctx.fillStyle = CFG.COL.cyan;
  ctx.fillRect(58, 176, 14, 34);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.beginPath();
  ctx.arc(65, 172, 9, 0, Math.PI * 2);
  ctx.fill();
  // Label ramp.
  ctx.fillStyle = lockLit ? CFG.COL.green : CFG.COL.cyan;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIGHTHOUSE', 100, 256);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.fillText('SKILL SHOT', 380, 256);
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '11px sans-serif';
  ctx.fillText('+1000', 100, 272);
  ctx.fillText('+1000', 380, 272);
}

function drawLanes(ctx) {
  for (let i = 0; i < TABLE.lanes.length; i++) {
    const ln = TABLE.lanes[i];
    if (ln.lit) glowCircle(ctx, ln.x + ln.w / 2, ln.y + ln.h / 2, 14, CFG.COL.green, 0.9);
    ctx.fillStyle = ln.lit ? CFG.COL.green : '#12203a';
    ctx.strokeStyle = ln.lit ? CFG.COL.white : CFG.COL.cyan;
    ctx.lineWidth = 2;
    rr(ctx, ln.x, ln.y, ln.w, ln.h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ln.lit ? '#062b16' : CFG.COL.cyan;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ln.label, ln.x + ln.w / 2, ln.y + ln.h / 2 + 1);
  }
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEON LANES +100  •  ALL FIVE +1000 & MULTIPLIER UP', 240, 384);
}

function drawTargets(ctx) {
  for (let i = 0; i < TABLE.targets.length; i++) {
    const t = TABLE.targets[i];
    const col = t.color || CFG.COL.orange;
    if (t.down) {
      // Kontainer jatuh: gelap + centang hijau (terbaca sebagai knocked down).
      ctx.fillStyle = 'rgba(90,107,140,0.35)';
      ctx.strokeStyle = CFG.COL.dim;
      ctx.lineWidth = 2;
      rr(ctx, t.x, t.y, t.w, t.h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CFG.COL.green;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', t.x + t.w / 2, t.y + t.h / 2 + 1);
    } else {
      // Crate warna-warni: badan warna kontainer + papan silang (X) + nomor.
      ctx.fillStyle = col;
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 2;
      rr(ctx, t.x, t.y, t.w, t.h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(t.x + 4, t.y + 4);
      ctx.lineTo(t.x + t.w - 4, t.y + t.h - 4);
      ctx.moveTo(t.x + t.w - 4, t.y + 4);
      ctx.lineTo(t.x + 4, t.y + t.h - 4);
      ctx.stroke();
      ctx.fillStyle = '#1a0e00';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(t.n), t.x + t.w / 2, t.y + t.h / 2 + 1);
    }
  }
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONTAINERS +500', 240, 462);
}

function drawMultLights(ctx) {
  for (let i = 0; i < TABLE.multLights.length; i++) {
    const L = TABLE.multLights[i];
    if (L.lit) glowCircle(ctx, L.x, L.y, 13, CFG.COL.green, 0.9);
    ctx.beginPath();
    ctx.arc(L.x, L.y, 13, 0, Math.PI * 2);
    ctx.fillStyle = L.lit ? CFG.COL.green : '#12203a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = L.lit ? CFG.COL.white : CFG.COL.green;
    ctx.stroke();
    ctx.fillStyle = L.lit ? '#062b16' : CFG.COL.green;
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(L.label, L.x, L.y + 1);
  }
  ctx.textBaseline = 'alphabetic';
}

// Lampu EXTRA BALL (kanan atas meja): menyala hijau bila wizard pernah
// memberi extra ball di game ini; teks "xN" menunjukkan jumlahnya.
function drawExtraBallLamp(ctx, G) {
  const lit = G.score.extraBalls > 0;
  const x = 332, y = 118, w = 100, h = 24;
  if (lit) glowCircle(ctx, x + w / 2, y + h / 2, 16, CFG.COL.green, 0.7);
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = lit ? CFG.COL.green : '#12203a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lit ? CFG.COL.white : CFG.COL.green;
  ctx.stroke();
  ctx.fillStyle = lit ? '#062b16' : CFG.COL.green;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lit ? 'EXTRA BALL x' + G.score.extraBalls : 'EXTRA BALL', x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

// Spinner: poros + lengan berputar; bersinar saat putaran cepat.
// Centerpiece: jangkar neon besar di lantai meja tengah-bawah — mengisi
// ruang kosong di antara spinner dan flipper. Dekorasi lantai saja
// (tidak menyentuh fisika); bola digambar di atasnya.
function drawAnchor(ctx) {
  const cx = 240, top = 548;
  ctx.lineCap = 'round';
  ctx.strokeStyle = CFG.COL.cyan;
  ctx.fillStyle = CFG.COL.cyan;
  ctx.lineWidth = 5;
  ctx.shadowColor = CFG.COL.cyan;
  ctx.shadowBlur = 12;
  // Cincin atas.
  ctx.beginPath();
  ctx.arc(cx, top + 8, 9, 0, Math.PI * 2);
  ctx.stroke();
  // Batang (shaft).
  ctx.beginPath();
  ctx.moveTo(cx, top + 17);
  ctx.lineTo(cx, top + 82);
  ctx.stroke();
  // Palang (stock).
  ctx.beginPath();
  ctx.moveTo(cx - 28, top + 30);
  ctx.lineTo(cx + 28, top + 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 28, top + 30, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 28, top + 30, 4, 0, Math.PI * 2);
  ctx.fill();
  // Lengan melengkung ke cakar (flukes).
  ctx.beginPath();
  ctx.moveTo(cx, top + 82);
  ctx.quadraticCurveTo(cx - 30, top + 78, cx - 46, top + 52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, top + 82);
  ctx.quadraticCurveTo(cx + 30, top + 78, cx + 46, top + 52);
  ctx.stroke();
  // Cakar: segitiga kecil di ujung lengan.
  ctx.beginPath();
  ctx.moveTo(cx - 46, top + 52);
  ctx.lineTo(cx - 58, top + 44);
  ctx.lineTo(cx - 38, top + 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 46, top + 52);
  ctx.lineTo(cx + 58, top + 44);
  ctx.lineTo(cx + 38, top + 42);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  // Label.
  ctx.fillStyle = 'rgba(0,240,255,0.65)';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A N C H O R', cx, top + 104);
}

// Inlane rollover di atas flipper + label OUTLANE di kanal luar.
function drawInlanes(ctx) {
  for (let i = 0; i < TABLE.inlanes.length; i++) {
    const il = TABLE.inlanes[i];
    if (il.lit) glowCircle(ctx, il.x + il.w / 2, il.y + il.h / 2, 12, CFG.COL.green, 0.9);
    ctx.fillStyle = il.lit ? CFG.COL.green : '#12203a';
    ctx.strokeStyle = il.lit ? CFG.COL.white : CFG.COL.cyan;
    ctx.lineWidth = 2;
    rr(ctx, il.x, il.y, il.w, il.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = il.lit ? '#062b16' : CFG.COL.cyan;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(il.label, il.x + il.w / 2, il.y + il.h / 2 + 1);
  }
  ctx.textBaseline = 'alphabetic';
  // Label kanal luar (outlane) — visual saja, kanal ini menuju drain.
  ctx.fillStyle = CFG.COL.magenta;
  ctx.globalAlpha = 0.75;
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OUT', 53, 700);
  ctx.fillText('OUT', 415, 700);
  ctx.globalAlpha = 1;
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '10px sans-serif';
  ctx.fillText('INLANES +100  •  BOTH +500', 240, 668);
}

function drawSpinner(ctx, G) {
  const sp = TABLE.spinner;
  const spinning = Math.abs(sp.spin) > 5;
  if (spinning) glowCircle(ctx, sp.x, sp.y, sp.r, CFG.COL.yellow, 0.6);
  // Percikan partikel saat putaran cepat (blur): 8 titik mengorbit + lengan
  // kedua samar (motion blur) supaya putaran terbaca di foto statis.
  if (Math.abs(sp.spin) > 10 && G) {
    for (let k = 0; k < 8; k++) {
      const a = G.time * sp.spin * 0.9 + (k / 8) * Math.PI * 2;
      const px = sp.x + Math.cos(a) * (sp.r + 10);
      const py = sp.y + Math.sin(a) * (sp.r + 10);
      ctx.globalAlpha = 0.95 - (k % 3) * 0.2;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = k % 2 === 0 ? CFG.COL.yellow : CFG.COL.white;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Lengan bayangan (blur): satu lengan lagi 0.6 rad di belakang, samar.
    const ax2 = Math.cos(sp.angle + 0.6) * sp.r, ay2 = Math.sin(sp.angle + 0.6) * sp.r;
    ctx.globalAlpha = 0.3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sp.x - ax2, sp.y - ay2);
    ctx.lineTo(sp.x + ax2, sp.y + ay2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Lengan berputar (garis melalui poros).
  const ax = Math.cos(sp.angle) * sp.r, ay = Math.sin(sp.angle) * sp.r;
  ctx.lineCap = 'round';
  ctx.strokeStyle = spinning ? CFG.COL.yellow : CFG.COL.orange;
  ctx.lineWidth = 5;
  ctx.shadowColor = CFG.COL.yellow;
  ctx.shadowBlur = spinning ? 10 : 0;
  ctx.beginPath();
  ctx.moveTo(sp.x - ax, sp.y - ay);
  ctx.lineTo(sp.x + ax, sp.y + ay);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Poros.
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = CFG.COL.white;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = CFG.COL.orange;
  ctx.stroke();
  // Label.
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPINNER +100', sp.x, sp.y + sp.r + 14);
}

function drawDrain(ctx) {
  ctx.fillStyle = '#000';
  ctx.fillRect(CFG.DRAIN.x, CFG.DRAIN.y, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.lineWidth = 2;
  ctx.strokeRect(CFG.DRAIN.x, CFG.DRAIN.y, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 240, CFG.DRAIN.y + CFG.DRAIN.h + 14);
}

function drawFlippers(ctx, F) {
  const parts = [F.left, F.right];
  for (let i = 0; i < parts.length; i++) {
    const f = parts[i];
    const tip = flipperTip(f);
    ctx.lineCap = 'round';
    ctx.strokeStyle = CFG.COL.flipper;
    ctx.lineWidth = CFG.FLIP_R * 2;
    ctx.shadowColor = CFG.COL.flipper;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(f.pivot.x, f.pivot.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(f.pivot.x, f.pivot.y, CFG.FLIP_R, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.white;
    ctx.fill();
  }
}

function drawBall(ctx, G) {
  // Jejak tiap bola di meja (motion trail neon, 14 frame).
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    const tr = b.trail || [];
    for (let j = 0; j < tr.length; j++) {
      const p = tr[j];
      const a = (j / Math.max(1, tr.length)) * 0.4;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, b.r * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? CFG.COL.cyan : CFG.COL.magenta;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Semua bola di meja (1 normal, 2 saat multiball).
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    glowCircle(ctx, b.x, b.y, b.r, i === 0 ? CFG.COL.white : CFG.COL.magenta, 0.5);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.ball;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i === 0 ? CFG.COL.cyan : CFG.COL.magenta;
    ctx.stroke();
  }
  // Power launch (saat charging) + pegas plunger melingkar di launch lane.
  const b = G.ball;
  if (b && b.inPlunger) {
    // Pegas: zigzag oranye di bawah bola, memendek (terkompresi) saat charge naik.
    const springTop = 748 + G.launchPower * 14;
    ctx.strokeStyle = CFG.COL.orange;
    ctx.lineWidth = 3;
    ctx.beginPath();
    let sx = CFG.LANE_BALL_X - 8, sy = 792;
    ctx.moveTo(sx, sy);
    const coils = 6;
    for (let k = 1; k <= coils; k++) {
      const yy = 792 - ((792 - springTop) * k) / coils;
      sx = CFG.LANE_BALL_X + (k % 2 === 0 ? -8 : 8);
      ctx.lineTo(sx, yy);
    }
    ctx.lineTo(CFG.LANE_BALL_X, springTop - 4);
    ctx.stroke();
    // Power bar oranye di kanan lane.
    if (G.launchPower > 0) {
      ctx.fillStyle = CFG.COL.orange;
      ctx.fillRect(CFG.LANE_X1 + 4, 700, 8, -90 * G.launchPower);
      ctx.strokeStyle = CFG.COL.orange;
      ctx.strokeRect(CFG.LANE_X1 + 4, 610, 8, 90);
    }
  }
}

function drawHUD(ctx, G) {
  const S = G.score;
  ctx.textAlign = 'left';
  // Skor besar.
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(S.score).padStart(6, '0'), 24, 40);
  // Multiplier besar.
  ctx.fillStyle = S.mult() >= 5 ? CFG.COL.green : S.mult() >= 3 ? CFG.COL.yellow : CFG.COL.cyan;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('x' + S.mult(), CFG.W - 24, 40);
  // Combo + ball-save + bola tersisa.
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  if (S.combo >= 2) ctx.fillText('COMBO x' + S.combo, 24, 62);
  if (S.ballSaveT > 0) {
    ctx.fillStyle = CFG.COL.green;
    ctx.fillText('BALL SAVE ' + S.ballSaveT.toFixed(1) + 's', 150, 62);
  }
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('BALL ' + S.ballNo + '/' + CFG.BALLS_PER_GAME + '  •  BEST ' + S.maxOneBall, CFG.W - 24, 62);
  // Baris quest (selalu terlihat): progres 5 misi bernama.
  if (S.missions) {
    const rows = S.missions.hudRows();
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    let qx = 24;
    ctx.fillStyle = CFG.COL.dim;
    ctx.fillText('QUESTS', qx, 86);
    qx += 46;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const txt = r.done ? r.name + ' ✓' : r.name + ' ' + r.count + '/' + r.target;
      ctx.fillStyle = r.done ? CFG.COL.green : CFG.COL.cyan;
      ctx.fillText(txt, qx, 86);
      qx += ctx.measureText(txt).width + 8;
      if (i < rows.length - 1) {
        ctx.fillStyle = CFG.COL.dim;
        ctx.fillText('•', qx - 6, 86);
      }
    }
    // MULTIBALL sudah ditunjukkan banner y=108; tidak ditambah di baris quest
    // (baris 5 quest sudah penuh — tambahan teks terpotong di tepi kanan).
  }
  // Banner WIZARD (diutamakan) + GRAND JACKPOT, atau MULTIBALL + jackpot.
  if (S.missions && S.missions.wizard) {
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HARBOUR LIGHT x2 • ' + Math.ceil(S.missions.wizardT) + 's', 24, 108);
    ctx.fillStyle = S.grandJackpotPaid ? CFG.COL.green : CFG.COL.yellow;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(S.grandJackpotPaid ? 'GRAND JACKPOT PAID ✓' : 'GRAND JACKPOT 250,000', CFG.W - 24, 108);
    ctx.textAlign = 'left';
  } else if (S.multiball) {
    ctx.fillStyle = CFG.COL.green;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MULTIBALL', 24, 108);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.textAlign = 'right';
    ctx.fillText('JACKPOT ' + S.jackpot, CFG.W - 24, 108);
    ctx.textAlign = 'left';
  }
  // Banner GRAND JACKPOT besar di tengah meja (2.5 detik sesudah dibayar).
  if (S.jackpotBurstT > 0) {
    ctx.fillStyle = 'rgba(255,45,149,0.30)';
    ctx.fillRect(0, 390, CFG.W, 34);
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 390, CFG.W - 2, 34);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 12;
    ctx.fillText('★ GRAND JACKPOT +250,000! ★', CFG.W / 2, 413);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }
  // Teks skor melayang — digeser 28px ke atas supaya tidak menutupi
  // label ANCHOR / CONTAINERS +500 di bawahnya.
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px sans-serif';
  for (let i = 0; i < S.floaters.length; i++) {
    const f = S.floaters[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, f.t));
    ctx.fillStyle = CFG.COL.yellow;
    ctx.fillText(f.txt, f.x, f.y - 28);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawMenu(ctx, G) {
  ctx.fillStyle = 'rgba(7,11,30,0.82)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = CFG.COL.cyan;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('NEON', 240, 300);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.fillText('HARBOR', 240, 348);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '15px sans-serif';
  ctx.fillText('Neon Harbor — three-layer scoring pinball', 240, 380);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Bumper +100  •  Ramp +1000  •  Container +500  •  Spinner +100', 240, 412);
  ctx.fillText('Multiplier x2 → x3 → x5  •  Ball-save 12 seconds', 240, 434);
  ctx.fillStyle = CFG.COL.green;
  ctx.fillText('NEON lanes complete → MULTIBALL (3 balls, LIGHTHOUSE pays jackpot)', 240, 456);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillText('QUESTS: BEACON (LIGHTHOUSE x3) • CARGO (5 containers) • STORM (NEON x2)', 240, 478);
  ctx.fillText('KRAKEN (spinner x10) • ANCHOR (all 3 bumpers) — all 5 → wizard', 240, 500);
  ctx.fillStyle = CFG.COL.orange;
  ctx.fillText('HARBOUR LIGHT wizard 30s: ALL SCORES x2 + EXTRA BALL', 240, 522);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillText('LIGHTHOUSE during wizard pays GRAND JACKPOT 250,000', 240, 544);
  ctx.fillStyle = CFG.COL.green;
  ctx.fillText('Inlanes +100 (both = +500)  •  Spinner 10 spins = +500 bonus', 240, 566);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '14px sans-serif';
  ctx.fillText('Z / ←  left flipper      X / →  right flipper', 240, 590);
  ctx.fillText('Hold SPACE to charge launch, release to fire', 240, 612);
  ctx.fillText('Press ENTER to start', 240, 642);
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '12px sans-serif';
  ctx.fillText('3 balls  •  GRAND JACKPOT 250,000', 240, 676);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, G) {
  ctx.fillStyle = 'rgba(7,11,30,0.85)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('GAME OVER', 240, 320);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('SCORE ' + G.score.score, 240, 368);
  ctx.fillStyle = CFG.COL.cyan;
  ctx.font = '15px sans-serif';
  ctx.fillText('Best combo x' + G.score.bestCombo + '  •  Best ball ' + G.score.maxOneBall, 240, 400);
  // Breakdown bonus bola terakhir (quest / jackpot / combo / multiball).
  const dt2 = G.score.drainTally;
  const bonusTotal = dt2.quest + dt2.jackpot + dt2.combo + dt2.multiball;
  if (bonusTotal > 0) {
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('LAST BALL BONUS  +' + bonusTotal, 240, 432);
    ctx.fillStyle = CFG.COL.white;
    ctx.font = '13px sans-serif';
    const parts = [];
    if (dt2.quest > 0) parts.push('Quests +' + dt2.quest);
    if (dt2.jackpot > 0) parts.push('Jackpot +' + dt2.jackpot);
    if (dt2.combo > 0) parts.push('Combo +' + dt2.combo);
    if (dt2.multiball > 0) parts.push('Multiball +' + dt2.multiball);
    ctx.fillText(parts.join('  •  '), 240, 456);
  }
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '14px sans-serif';
  ctx.fillText('Press ENTER to play again', 240, 492);
  ctx.textAlign = 'left';
}

function drawScene(ctx, G) {
  drawBackground(ctx, G);
  drawRails(ctx);
  drawBumpers(ctx);
  drawSlings(ctx);
  drawRamps(ctx, G);
  drawLanes(ctx);
  drawTargets(ctx);
  drawSpinner(ctx, G);
  drawAnchor(ctx);
  drawInlanes(ctx);
  drawMultLights(ctx);
  drawExtraBallLamp(ctx, G);
  drawDrain(ctx);
  if (G.state === 'playing') {
    drawFlippers(ctx, G.flippers);
    drawBall(ctx, G);
    drawHUD(ctx, G);
  } else if (G.state === 'menu') {
    drawFlippers(ctx, G.flippers);
    drawBall(ctx, G);
    drawHUD(ctx, G);
    drawMenu(ctx, G);
  } else if (G.state === 'gameover') {
    drawHUD(ctx, G);
    drawGameOver(ctx, G);
  }
}

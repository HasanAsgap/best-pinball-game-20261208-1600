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
  const acc = (G && G.accent) || null;
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  if (acc === 'kraken') {
    // Mode Kraken/Storm: aksen magenta/emas yang JELAS — ungu terang di atas,
    // emas hangat di bawah (beda nyata dari navy biasa).
    g.addColorStop(0, '#571f73');
    g.addColorStop(0.6, '#2a0f45');
    g.addColorStop(1, '#3a1c06');
  } else if (acc === 'storm') {
    // Storm crimson/violet: merah badai di atas, ungu gelap di bawah.
    g.addColorStop(0, '#6d1a3d');
    g.addColorStop(0.55, '#2a0f2e');
    g.addColorStop(1, '#1a0a1a');
  } else if (acc === 'gold') {
    // Wizard gold/emerald: emas di atas, zamrud gelap di bawah.
    g.addColorStop(0, '#5c4306');
    g.addColorStop(0.55, '#0a2a1a');
    g.addColorStop(1, '#062b16');
  } else if (acc === 'cyan') {
    // Cyan lightning: biru petir di atas, navy dalam di bawah.
    g.addColorStop(0, '#0b3a5c');
    g.addColorStop(0.55, '#0a1a2e');
    g.addColorStop(1, '#061018');
  } else if (acc === 'emerald') {
    // Chapter emerald/navy: zamrud di atas, navy gelap di bawah.
    g.addColorStop(0, '#06402a');
    g.addColorStop(0.55, '#0a1a2e');
    g.addColorStop(1, '#061018');
  } else {
    g.addColorStop(0, CFG.COL.bg2);
    g.addColorStop(0.6, CFG.COL.bg);
    g.addColorStop(1, '#0a0618');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Grid synthwave 2.5D halus di separuh bawah: garis horizontal yang
  // makin renggang ke bawah + garis vertikal menuju titik lenyap —
  // memberi depth tanpa menutupi elemen meja.
  const gridCol = acc === 'storm' ? 'rgba(255,45,149,0.10)'
    : acc === 'gold' ? 'rgba(255,225,77,0.10)'
    : acc === 'cyan' ? 'rgba(0,240,255,0.12)'
    : acc === 'emerald' ? 'rgba(57,255,136,0.10)'
    : 'rgba(0,240,255,0.07)';
  ctx.strokeStyle = gridCol;
  ctx.lineWidth = 1;
  const vpX = CFG.W / 2, vpY = 470;
  for (let i = 0; i < 7; i++) {
    const y = vpY + i * i * 6 + i * 10;
    if (y > CFG.H) break;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CFG.W, y);
    ctx.stroke();
  }
  for (let k = -5; k <= 5; k++) {
    const bx = vpX + k * 130;
    ctx.beginPath();
    ctx.moveTo(vpX + k * 22, vpY);
    ctx.lineTo(bx, CFG.H);
    ctx.stroke();
  }
  // R6: siluet dermaga dihapus — 3 kotaknya jatuh di zona HUD (y 52-86)
  // dan terbaca sebagai kotak gelap orphan di belakang COMBO/BALL SAVE.
  ctx.fillStyle = acc === 'kraken' ? 'rgba(255,225,77,0.16)' : 'rgba(0,240,255,0.10)';
  ctx.fillRect(0, 700, CFG.W, 4);
  // Bintang.
  ctx.fillStyle = acc === 'kraken' ? 'rgba(255,225,77,0.55)' : 'rgba(234,246,255,0.5)';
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
  // R6: berhenti di y=748, tepat di atas garis apron diagonal kanan bawah
  // (di x=432 apron lewat y≈753) — jangan menembus dinding apron.
  ctx.lineTo(CFG.LANE_X0, 748);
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
    ctx.fillText(b.label, b.x, b.y + b.r + 20); // R6: +8px, keluar dari ring luar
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
    // Neon coil di dalam segitiga: zigzag cyan supaya sling tidak kosong.
    ctx.strokeStyle = lit ? CFG.COL.white : CFG.COL.cyan;
    ctx.lineWidth = 1.5;
    // R6: coil diklem ke dalam segitiga — vertex luar diinterpolasi di
    // sepanjang hypotenuse (dikurangi 6px ke dalam) supaya zigzag tidak
    // keluar dari segitiga oranye (dulu menembus hingga ~23px, kiri-kanan).
    ctx.beginPath();
    const dir = s.x2 > s.x1 ? 1 : -1;
    const edgeX = s.x1 + dir * 8;
    const cy0 = s.y1 + 22, cy1 = s.y2 - 8;
    ctx.moveTo(edgeX, cy0);
    for (let k = 1; k <= 4; k++) {
      const yy = cy0 + ((cy1 - cy0) * k) / 4;
      const hx = s.x1 + (s.x2 - s.x1) * (yy - s.y1) / (s.y2 - s.y1);
      const hypX = hx - dir * 6;
      ctx.lineTo(k % 2 === 1 ? hypX : edgeX, yy);
    }
    ctx.stroke();
    // Label nilai sling (benar dari CFG.PTS.sling = 1500).
    ctx.fillStyle = CFG.COL.orange;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SLING +1,500', (s.x1 + s.x2) / 2, s.y2 + 14);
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
  ctx.fillText('NEON LANES +100  •  ALL FIVE +1000 & MULTIPLIER UP', 240, 380); // R6: +4px ke atas, lepas dari tepi atas banner (y 384)
}

function drawTargets(ctx, G) {
  // R6: jumlah centang mengikuti progres quest CARGO — bila target jatuh
  // lebih banyak dari progres (mis. pose), hanya N pertama yang bercentang.
  let cargoCount = -1;
  if (G && G.score && G.score.missions && G.score.missions.quests && G.score.missions.quests.cargo) {
    cargoCount = G.score.missions.quests.cargo.count;
  }
  let shownDown = 0;
  for (let i = 0; i < TABLE.targets.length; i++) {
    const t = TABLE.targets[i];
    const col = t.color || CFG.COL.orange;
    const showDown = t.down && (cargoCount < 0 || shownDown < cargoCount);
    if (showDown) shownDown++;
    if (showDown) {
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
  ctx.fillText('CONTAINERS +500', 240, 467); // R6: +5px, lepas dari tepi bawah target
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

// ABYSSAL KRAKEN BOSS: tubuh besar di tengah-bawah meja (di atas jangkar),
// mata beranimasi, core berdenyut, 4 tentakel neon ke kiri/kanan.
// Digambar sesudah drawAnchor (boss menutupi tengah jangkar; cincin
// jangkar tetap mengintip di atas tubuh). Hanya saat G.bossActive.
function drawKraken(ctx, G) {
  if (!G || !G.bossActive) return;
  const t = G.time || 0;
  const cx = 240, cy = 605;
  const hp = typeof G.bossHP === 'number' ? G.bossHP : 28;
  const phase = G.bossPhase || 3;
  // Bar HP boss di atas spinner (y 466-478): label + bar isi.
  ctx.fillStyle = 'rgba(7,11,30,0.85)';
  rr(ctx, 150, 466, 180, 13, 6);
  ctx.fill();
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = CFG.COL.magenta;
  ctx.fillRect(152, 468, 176 * Math.max(0, Math.min(1, hp / 100)), 9);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ABYSSAL KRAKEN · PHASE ' + phase + '/3 · HP ' + hp + '%', cx, 476);
  // Tentakel: 4 kurva neon (2 kiri, 2 kanan), bergoyang halus.
  const sway = Math.sin(t * 2) * 4;
  const sway2 = Math.sin(t * 2 + 1.6) * 4;
  const arms = [
    { x1: 188, y1: 582, cx1: 150, cy1: 540 + sway, x2: 112, y2: 548, col: CFG.COL.magenta },
    { x1: 188, y1: 628, cx1: 155, cy1: 662 + sway2, x2: 132, y2: 668, col: CFG.COL.cyan },
    { x1: 292, y1: 582, cx1: 330, cy1: 540 + sway2, x2: 368, y2: 548, col: CFG.COL.magenta },
    { x1: 292, y1: 628, cx1: 325, cy1: 662 + sway, x2: 348, y2: 668, col: CFG.COL.cyan },
  ];
  ctx.lineCap = 'round';
  for (let i = 0; i < arms.length; i++) {
    const a = arms[i];
    ctx.strokeStyle = 'rgba(255,45,149,0.35)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(a.x1, a.y1);
    ctx.quadraticCurveTo(a.cx1, a.cy1, a.x2, a.y2);
    ctx.stroke();
    ctx.strokeStyle = a.col;
    ctx.lineWidth = 5;
    ctx.shadowColor = a.col;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(a.x1, a.y1);
    ctx.quadraticCurveTo(a.cx1, a.cy1, a.x2, a.y2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Penghisap (sucker dots) di sepanjang tentakel.
    for (let k = 1; k <= 3; k++) {
      const f = k / 4;
      const px = (1 - f) * (1 - f) * a.x1 + 2 * (1 - f) * f * a.cx1 + f * f * a.x2;
      const py = (1 - f) * (1 - f) * a.y1 + 2 * (1 - f) * f * a.cy1 + f * f * a.y2;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = CFG.COL.white;
      ctx.fill();
    }
    // Ujung tentakel: cakar kecil.
    ctx.beginPath();
    ctx.arc(a.x2, a.y2, 5, 0, Math.PI * 2);
    ctx.fillStyle = a.col;
    ctx.fill();
  }
  // Tubuh: elips magenta dengan glow + outline gelap.
  glowCircle(ctx, cx, cy, 62, CFG.COL.magenta, 0.55);
  ctx.beginPath();
  ctx.ellipse(cx, cy, 62, 48, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5c1440';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 44, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,45,149,0.35)';
  ctx.fill();
  // Mata: putih + pupil magenta yang bergerak (animasi).
  const lookX = Math.sin(t * 1.7) * 3, lookY = Math.cos(t * 1.3) * 2;
  for (let i = 0; i < 2; i++) {
    const ex = cx + (i === 0 ? -24 : 24), ey = cy - 16;
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.white;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = CFG.COL.magenta;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex + lookX, ey + lookY, 5, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.magenta;
    ctx.fill();
    // Alis marah.
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey - 14);
    ctx.lineTo(ex + (i === 0 ? 10 : -10), ey - 8);
    ctx.lineWidth = 3;
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.stroke();
  }
  // Core berdenyut di dada: gradient kuning-putih -> magenta.
  const pulse = 13 + 3 * Math.sin(t * 3);
  const cg = ctx.createRadialGradient(cx, cy + 14, 1, cx, cy + 14, pulse + 8);
  cg.addColorStop(0, CFG.COL.white);
  cg.addColorStop(0.5, CFG.COL.yellow);
  cg.addColorStop(1, 'rgba(255,45,149,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy + 14, pulse + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + 14, pulse * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = CFG.COL.white;
  ctx.fill();
  // Mulut bergigi di bawah core.
  ctx.strokeStyle = CFG.COL.white;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy + 34);
  ctx.lineTo(cx - 9, cy + 40);
  ctx.lineTo(cx, cy + 34);
  ctx.lineTo(cx + 9, cy + 40);
  ctx.lineTo(cx + 18, cy + 34);
  ctx.stroke();
}

// PIER 1 & PIER 2: isi zona mati kiri/kanan baris CONTAINERS.
// Kiri: Night Market Stalls (SATE / KOPI / SEAFOOD). Kanan: Cargo Crane
// + Captive Ball. Dekorasi lantai saja (tidak menyentuh fisika).
function drawPiers(ctx) {
  // --- PIER 1 (kiri): 3 lapak pasar malam ---
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER 1', 76, 420);
  const stalls = [
    { y: 426, label: 'SATE', col: '#ff9f1c' },
    { y: 442, label: 'KOPI', col: '#00f0ff' },
    { y: 458, label: 'SEAFOOD', col: '#ff2d95' },
  ];
  for (let i = 0; i < stalls.length; i++) {
    const st = stalls[i];
    ctx.fillStyle = 'rgba(18,32,58,0.9)';
    ctx.strokeStyle = st.col;
    ctx.lineWidth = 1.5;
    rr(ctx, 30, st.y, 92, 13, 3);
    ctx.fill();
    ctx.stroke();
    // Atap lapak: garis warna di atas kotak.
    ctx.fillStyle = st.col;
    ctx.fillRect(30, st.y, 92, 3);
    ctx.fillStyle = CFG.COL.white;
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.label, 76, st.y + 10);
  }
  // --- PIER 2 (kanan): Cargo Crane + Captive Ball ---
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER 2', 403, 420);
  ctx.strokeStyle = CFG.COL.orange;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  // Tiang + lengan crane.
  ctx.beginPath();
  ctx.moveTo(388, 470);
  ctx.lineTo(388, 428);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(388, 428);
  ctx.lineTo(426, 428);
  ctx.stroke();
  // Kabel + kait.
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(420, 428);
  ctx.lineTo(420, 444);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(420, 448, 4, 0.3, Math.PI * 1.4);
  ctx.stroke();
  // Captive ball: bola kecil di dalam cakar crane.
  ctx.beginPath();
  ctx.arc(404, 460, 7, 0, Math.PI * 2);
  ctx.fillStyle = CFG.COL.white;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = CFG.COL.cyan;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(404, 460, 11, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,240,255,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 7px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CRANE', 403, 476);
}

// Inlane rollover di atas flipper + label OUTLANE di kanal luar.
function drawInlanes(ctx, G) {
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
  // KICKBACK laser shields di outlane: barrier energi berdenyut.
  // Kiri cyan "KICKBACK READY", kanan amber "STORM SHIELD".
  // Hanya digambar saat shield aktif; habis terpakai -> hilang (recharge
  // via inlane ganda / skill shot).
  const kb = TABLE.kickback;
  const pulse = 0.55 + 0.3 * Math.sin((G && G.time ? G.time : 0) * 4);
  if (kb.left) {
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = CFG.COL.cyan;
    ctx.lineWidth = 4;
    ctx.shadowColor = CFG.COL.cyan;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(52, 646);
    ctx.lineTo(52, 726);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(52, 660); ctx.lineTo(62, 672); ctx.lineTo(52, 684); ctx.lineTo(62, 696); ctx.lineTo(52, 708);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KICKBACK', 53, 640);
    ctx.fillText('READY', 53, 649);
  }
  if (kb.right) {
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = CFG.COL.orange;
    ctx.lineWidth = 4;
    ctx.shadowColor = CFG.COL.orange;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(415, 646);
    ctx.lineTo(415, 726);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(415, 660); ctx.lineTo(405, 672); ctx.lineTo(415, 684); ctx.lineTo(405, 696); ctx.lineTo(415, 708);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = CFG.COL.orange;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STORM', 415, 640);
    ctx.fillText('SHIELD', 415, 649);
  }
  // Label kanal luar (outlane): hanya bila shield-nya habis — kanal
  // tanpa shield = bahaya drain. Saat shield aktif, label KICKBACK /
  // STORM SHIELD di atas sudah menandai kanal.
  ctx.fillStyle = CFG.COL.magenta;
  ctx.globalAlpha = 0.75;
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  if (!kb.left) ctx.fillText('OUT', 53, 700);
  if (!kb.right) ctx.fillText('OUT', 415, 700);
  ctx.globalAlpha = 1;
  // R6: sembunyikan saat Kraken aktif (boss menutupi teks ini).
  if (!G || !G.bossActive) {
    ctx.fillStyle = CFG.COL.dim;
    ctx.font = '10px sans-serif';
    ctx.fillText('INLANES +100  •  BOTH +500', 240, 668);
  }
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

function drawDrain(ctx, G) {
  // R6: kotak DRAIN visual turun 4px (render saja; fisika tetap CFG.DRAIN)
  // supaya ujung flipper tidak menabrak tepi atas kotak. Label tetap.
  const DRAIN_DY = 4;
  ctx.fillStyle = '#000';
  ctx.fillRect(CFG.DRAIN.x, CFG.DRAIN.y + DRAIN_DY, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.lineWidth = 2;
  ctx.strokeRect(CFG.DRAIN.x, CFG.DRAIN.y + DRAIN_DY, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 240, CFG.DRAIN.y + CFG.DRAIN.h + 14);
  // ANCHOR SAVE POST: ring bumper kecil di antara flipper, tepat di atas
  // DRAIN — hanya menyala saat Ball Save atau Multiball aktif.
  if (G && G.score && (G.score.ballSaveT > 0 || G.score.multiball)) {
    const pulse = 0.6 + 0.4 * Math.sin(G.time * 5);
    ctx.save();
    ctx.globalAlpha = pulse;
    glowCircle(ctx, 240, 738, 12, CFG.COL.green, 0.8);
    ctx.beginPath();
    ctx.arc(240, 738, 11, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = CFG.COL.green;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(240, 738, 4, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.white;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = CFG.COL.green;
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ANCHOR SAVE POST', 240, 726);
  }
}

function drawFlippers(ctx, F) {
  const parts = [F.left, F.right];
  for (let i = 0; i < parts.length; i++) {
    const f = parts[i];
    const tip = flipperTip(f);
    // R6: ujung render dipendekkan 8px di sepanjang arah flipper (fisika
    // tetap pakai flipperTip) — celah bersih ke ANCHOR SAVE POST & DRAIN.
    const dx = tip.x - f.pivot.x, dy = tip.y - f.pivot.y;
    const len = Math.hypot(dx, dy) || 1;
    const rtip = { x: f.pivot.x + dx * (len - 8) / len, y: f.pivot.y + dy * (len - 8) / len };
    ctx.lineCap = 'round';
    ctx.strokeStyle = CFG.COL.flipper;
    ctx.lineWidth = CFG.FLIP_R * 2;
    ctx.shadowColor = CFG.COL.flipper;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(f.pivot.x, f.pivot.y);
    ctx.lineTo(rtip.x, rtip.y);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(f.pivot.x, f.pivot.y, CFG.FLIP_R, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.white;
    ctx.fill();
  }
}

function drawBall(ctx, G) {
  const gold = G && G.accent === 'gold';
  // Jejak tiap bola di meja (motion trail neon, 14 frame; emas = lebih tebal).
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    const tr = b.trail || [];
    for (let j = 0; j < tr.length; j++) {
      const p = tr[j];
      const a = (j / Math.max(1, tr.length)) * (gold ? 0.65 : 0.4);
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, b.r * (gold ? 0.9 : 0.6), 0, Math.PI * 2);
      ctx.fillStyle = gold ? CFG.COL.yellow : (i === 0 ? CFG.COL.cyan : CFG.COL.magenta);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Semua bola di meja (1 normal, 2 saat multiball).
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    glowCircle(ctx, b.x, b.y, b.r, gold ? CFG.COL.yellow : (i === 0 ? CFG.COL.white : CFG.COL.magenta), 0.5);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = gold ? CFG.COL.yellow : CFG.COL.ball;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = gold ? CFG.COL.orange : (i === 0 ? CFG.COL.cyan : CFG.COL.magenta);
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
    // R6: spasi + separator terukur (dulu +46 tetap hingga menempel BEACON).
    qx += ctx.measureText('QUESTS').width + 4;
    ctx.fillText('•', qx, 86);
    qx += 10;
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
  // Banner WIZARD (diutamakan) + KRAKEN GRAND JACKPOT, atau MULTIBALL + jackpot,
  // atau CHAPTER (pose chapter) bila tidak ada wizard/multiball.
  if (S.missions && S.missions.wizard) {
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HARBOUR LIGHT x2 • ' + Math.ceil(S.missions.wizardT) + 's', 24, 108);
    ctx.fillStyle = S.grandJackpotPaid ? CFG.COL.green : CFG.COL.yellow;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(S.grandJackpotPaid ? 'KRAKEN JACKPOT PAID ✓' : 'KRAKEN GRAND JACKPOT ' + CFG.GRAND_JACKPOT.toLocaleString('en-US'), CFG.W - 24, 108);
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
  } else if (G.chapter) {
    ctx.fillStyle = CFG.COL.green;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(G.chapter, CFG.W / 2, 108);
    ctx.textAlign = 'left';
  }
  // Bar BOSS (hanya saat Kraken aktif): nomor boss + HP + bounty.
  // y 152/164: di bawah lampu multiplier (bawah y 143) supaya teks HP
  // tidak tertutup lingkaran x2/x4/x6/x8.
  // R6: sub-header boss disembunyikan bila ada floater skor di zona yang
  // sama (y 135-185) — info yang sama sudah ada di pill HP boss (y 466).
  const floaterInBossZone = S.floaters.some(function (f) {
    const fy = f.y - 28;
    return fy >= 135 && fy <= 185;
  });
  if (G.bossActive && !floaterInBossZone) {
    const hp = typeof G.bossHP === 'number' ? G.bossHP : 28;
    ctx.fillStyle = CFG.COL.magenta;
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BOSS: ABYSSAL KRAKEN · HP ' + hp + '%', 24, 152);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.fillText('HIT TENTACLES & SPINNER FOR +' + CFG.GRAND_JACKPOT.toLocaleString('en-US') + ' BOUNTY!', 24, 164);
    ctx.textAlign = 'left';
  }
  // Banner KRAKEN GRAND JACKPOT besar di tengah meja (2.5 detik sesudah dibayar).
  // R6: banner naik + tinggi 34→28 (384-412) — tepi bawah tidak lagi
  // memotong label PIER 1/PIER 2 (teks mulai y≈413).
  if (S.jackpotBurstT > 0) {
    ctx.fillStyle = 'rgba(255,45,149,0.30)';
    ctx.fillRect(0, 384, CFG.W, 28);
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 384, CFG.W - 2, 28);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 12;
    ctx.fillText('★ KRAKEN GRAND JACKPOT +' + CFG.GRAND_JACKPOT.toLocaleString('en-US') + '! ★', CFG.W / 2, 407);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }
  // Banner KICKBACK SAVE! besar (2 detik sesudah shield menyelamatkan bola).
  // Bila banner jackpot juga aktif, kickback turun ke y 440 (tidak menumpuk).
  if (S.kickbackBurstT > 0) {
    const ky = S.jackpotBurstT > 0 ? 434 : 384;
    ctx.fillStyle = 'rgba(0,240,255,0.30)';
    ctx.fillRect(0, ky, CFG.W, 28);
    ctx.strokeStyle = CFG.COL.cyan;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, ky, CFG.W - 2, 28);
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.cyan;
    ctx.shadowBlur = 12;
    ctx.fillText('⚡ KICKBACK SAVE! +25,000 ⚡', CFG.W / 2, ky + 23);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }
  // Teks skor melayang — digeser 28px ke atas supaya tidak menutupi
  // label ANCHOR / CONTAINERS +500 di bawahnya.
  ctx.textAlign = 'center';
  for (let i = 0; i < S.floaters.length; i++) {
    const f = S.floaters[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, f.t));
    if (f.txt.indexOf('WIZARD MODE:') === 0) {
      // R6: floater WIZARD MODE dibungkus pill gelap opaque + font 12px
      // supaya tidak menutupi beacon/ramp di belakangnya.
      ctx.font = 'bold 12px sans-serif';
      const w = ctx.measureText(f.txt).width + 20;
      ctx.fillStyle = 'rgba(7,11,30,0.92)';
      rr(ctx, f.x - w / 2, f.y - 28 - 16, w, 22, 8);
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = CFG.COL.yellow;
      ctx.fillText(f.txt, f.x, f.y - 28);
    } else {
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = CFG.COL.yellow;
      ctx.fillText(f.txt, f.x, f.y - 28);
    }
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
  ctx.fillText('Multiplier x2 → x4 → x6 → x8  •  Ball-save 12 seconds', 240, 434);
  ctx.fillStyle = CFG.COL.green;
  ctx.fillText('NEON lanes complete → MULTIBALL (3 balls, LIGHTHOUSE pays jackpot)', 240, 456);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillText('QUESTS: BEACON (LIGHTHOUSE x3) • CARGO (5 containers) • STORM (NEON x2)', 240, 478);
  ctx.fillText('KRAKEN (spinner x10) • ANCHOR (all 3 bumpers) — all 5 → wizard', 240, 500);
  ctx.fillStyle = CFG.COL.orange;
  ctx.fillText('HARBOUR LIGHT wizard 30s: ALL SCORES x2 + EXTRA BALL', 240, 522);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillText('LIGHTHOUSE during wizard pays KRAKEN GRAND JACKPOT 750,000', 240, 544);
  ctx.fillStyle = CFG.COL.cyan;
  ctx.fillText('KICKBACK +25,000 saves outlane balls  •  Slingshot +1,500', 240, 566);
  ctx.fillStyle = CFG.COL.green;
  ctx.fillText('Inlanes +100 (both = +500)  •  Spinner 10 spins = +500 bonus', 240, 588);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '14px sans-serif';
  ctx.fillText('Z / ←  left flipper      X / →  right flipper', 240, 612);
  ctx.fillText('Hold SPACE to charge launch, release to fire', 240, 634);
  ctx.fillText('Press ENTER to start', 240, 664);
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '12px sans-serif';
  ctx.fillText('3 balls  •  KRAKEN GRAND JACKPOT 750,000', 240, 698);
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
  drawTargets(ctx, G);
  drawPiers(ctx);
  drawSpinner(ctx, G);
  if (!G.bossActive) drawAnchor(ctx); // R6: sembunyikan saat Kraken aktif
  drawKraken(ctx, G);
  drawInlanes(ctx, G);
  drawMultLights(ctx);
  drawExtraBallLamp(ctx, G);
  drawDrain(ctx, G);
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

// Meja pinball: background, rel, bumper, ramp, lane, target, pier,
// spinner, drain, apron, flipper, bola. Koordinat meja CFG/TABLE (480x800).
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Cache background 2.5D per aksen (offscreen canvas, dibangun sekali).
// Isi background statis (tidak pakai G.time) sehingga aman di-cache;
// per aksen (storm/gold/cyan/emerald/kraken/default) satu kanvas.
let bgCache = {};
function buildBackground(acc) {
  const c = document.createElement('canvas');
  c.width = CFG.W;
  c.height = CFG.H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, CFG.H);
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
  x.fillStyle = g;
  x.fillRect(0, 0, CFG.W, CFG.H);
  // Grid synthwave 2.5D halus di separuh bawah: garis horizontal yang
  // makin renggang ke bawah + garis vertikal menuju titik lenyap —
  // memberi depth tanpa menutupi elemen meja.
  const gridCol = acc === 'storm' ? 'rgba(255,45,149,0.10)'
    : acc === 'gold' ? 'rgba(255,225,77,0.10)'
    : acc === 'cyan' ? 'rgba(0,240,255,0.12)'
    : acc === 'emerald' ? 'rgba(57,255,136,0.10)'
    : 'rgba(0,240,255,0.07)';
  x.strokeStyle = gridCol;
  x.lineWidth = 1;
  const vpX = CFG.W / 2, vpY = 470;
  for (let i = 0; i < 7; i++) {
    const y = vpY + i * i * 6 + i * 10;
    if (y > CFG.H) break;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(CFG.W, y);
    x.stroke();
  }
  for (let k = -5; k <= 5; k++) {
    const bx = vpX + k * 130;
    x.beginPath();
    x.moveTo(vpX + k * 22, vpY);
    x.lineTo(bx, CFG.H);
    x.stroke();
  }
  // Kraken/anchor (tengah bawah, alpha sangat rendah) + riak air neon
  // redup di strip mati kiri/kanan tengah meja. Semua di belakang elemen
  // meja (digambar pertama), jadi tidak menutupi apa pun.
  const deckCol = acc === 'kraken' ? 'rgba(255,225,77,0.09)' : 'rgba(0,240,255,0.08)';
  x.strokeStyle = deckCol;
  x.lineWidth = 1;
  // Mawar kompas di (240,600): 2 lingkaran + 8 jari + 4 mata angin.
  x.beginPath(); x.arc(240, 600, 72, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(240, 600, 48, 0, Math.PI * 2); x.stroke();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    x.beginPath();
    x.moveTo(240 + Math.cos(a) * 48, 600 + Math.sin(a) * 48);
    x.lineTo(240 + Math.cos(a) * 72, 600 + Math.sin(a) * 72);
    x.stroke();
  }
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 - Math.PI / 2;
    x.beginPath();
    x.moveTo(240 + Math.cos(a) * 60, 600 + Math.sin(a) * 60);
    x.lineTo(240 + Math.cos(a + 0.22) * 72, 600 + Math.sin(a + 0.22) * 72);
    x.lineTo(240 + Math.cos(a - 0.22) * 72, 600 + Math.sin(a - 0.22) * 72);
    x.closePath();
    x.fillStyle = deckCol;
    x.fill();
  }
  // Riak air: 3 busur konsentris di strip kiri (60,380) & kanan (420,380).
  for (let k = 0; k < 2; k++) {
    const cx = k === 0 ? 60 : 420;
    for (let r = 0; r < 3; r++) {
      x.beginPath();
      x.arc(cx, 380, 20 + r * 14, 0, Math.PI * 2);
      x.stroke();
    }
  }
  x.fillStyle = acc === 'kraken' ? 'rgba(255,225,77,0.16)' : 'rgba(0,240,255,0.10)';
  x.fillRect(0, 700, CFG.W, 4);
  // di y8-97 menabrak teks HUD (COMBO x19, QUESTS) dan terbaca seperti
  // latar di belakang ramp/bumper/lampu (digambar lebih dulu).
  x.fillStyle = acc === 'kraken' ? 'rgba(255,225,77,0.55)' : 'rgba(234,246,255,0.5)';
  for (let i = 0; i < 24; i++) {
    const sx = (i * 97) % CFG.W, sy = 130 + (i * 53) % 80;
    x.fillRect(sx, sy, 2, 2);
  }
  return c;
}

function drawBackground(ctx, G) {
  const acc = (G && G.accent) || null;
  const key = acc || 'default';
  if (!bgCache[key]) bgCache[key] = buildBackground(acc);
  ctx.drawImage(bgCache[key], 0, 0);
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
  // y≈753 di x=432; celah 13px kini jelas terlihat).
  ctx.lineTo(CFG.LANE_X0, 740);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label lane.
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAUNCH', 445, 780);
  // pegas (pegas digambar drawBall hanya saat charging). Tanpa gagang:
  // gagang vertikal akan menabrak label LAUNCH di y780.
  const pg = ctx.createLinearGradient(437, 786, 451, 786);
  pg.addColorStop(0, '#8a97b8');
  pg.addColorStop(0.5, '#eaf6ff');
  pg.addColorStop(1, '#5a6b8c');
  ctx.fillStyle = pg;
  rr(ctx, 437, 786, 16, 11, 5);
  ctx.fill();
  ctx.strokeStyle = CFG.COL.orange;
  ctx.lineWidth = 1.5;
  ctx.stroke();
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
    // sepanjang hypotenuse — sling terasa seperti perangkat keras, bukan
    // segitiga datar.
    for (let k = 0; k < 3; k++) {
      const bx = k === 0 ? s.x1 : (k === 1 ? s.x2 : s.x1);
      const by = k === 0 ? s.y1 : (k === 1 ? s.y2 : s.y2);
      ctx.beginPath();
      ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#c8d4e8';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx, by, 1, 0, Math.PI * 2);
      ctx.fillStyle = '#5a6b8c';
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.x1 + dir * 3, s.y1 + 4);
    ctx.lineTo(s.x2 - dir * 3, s.y2 - 4);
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
  // dari lentera (65,174), menyapu ke atas (sudut ±52°). Digambar SEBELUM
  // rel ramp supaya rel menggambar di atasnya; alpha rendah, ujung atas
  // y≈119 (di bawah baris status HUD y116? tidak — ujungnya y119, di
  // bawah teks status; dan HUD digambar belakangan, di atasnya).
  const beamA = -Math.PI / 2 + Math.sin(t * 0.6) * 0.9;
  ctx.fillStyle = 'rgba(255,225,77,0.13)';
  ctx.beginPath();
  ctx.moveTo(65, 174);
  ctx.lineTo(65 + Math.cos(beamA - 0.28) * 55, 174 + Math.sin(beamA - 0.28) * 55);
  ctx.lineTo(65 + Math.cos(beamA + 0.28) * 55, 174 + Math.sin(beamA + 0.28) * 55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(65, 174);
  ctx.lineTo(65 + Math.cos(beamA - 0.12) * 55, 174 + Math.sin(beamA - 0.12) * 55);
  ctx.lineTo(65 + Math.cos(beamA + 0.12) * 55, 174 + Math.sin(beamA + 0.12) * 55);
  ctx.closePath();
  ctx.fill();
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
    // ganda terbaca seperti kaca/wireform, bukan garis datar.
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath();
    ctx.arc(A.cx, A.cy, 70, A.a0, A.a1);
    ctx.stroke();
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
  // lentera + kubah + inti menyala. Mengganti persegi cyan polos +
  // bulatan oranye (Neon: "programmer art" paling merusak craft).
  const tg = ctx.createLinearGradient(58, 176, 72, 176);
  tg.addColorStop(0, '#00b8cc');
  tg.addColorStop(0.5, CFG.COL.cyan);
  tg.addColorStop(1, '#00b8cc');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(58, 210);
  ctx.lineTo(72, 210);
  ctx.lineTo(68, 176);
  ctx.lineTo(62, 176);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Garis neon horizontal di menara.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(60, 188); ctx.lineTo(70, 188); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(61, 198); ctx.lineTo(69, 198); ctx.stroke();
  // Ruang lentera + kubah + inti menyala.
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillRect(59, 168, 12, 8);
  ctx.beginPath(); ctx.arc(65, 168, 6, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(65, 172, 3, 0, Math.PI * 2);
  ctx.fillStyle = CFG.COL.white; ctx.fill();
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
  ctx.fillText('NEON LANES +100  •  ALL FIVE +1000 & MULTIPLIER UP', 240, 384); // Ronde 7 Tier 4: y378 -> y384 (+6px dari dasar pill N E O N S, 4px di atas banner y388) — teks lama menempel tepat di tepi bawah pill (0px)
}

function drawTargets(ctx, G) {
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
  if (G && G.state === 'gameover') return;
  const lit = G.score.extraBalls > 0;
  // "EXTRA BALL USED ✓" — bola yang sedang dimainkan ADALAH extra ball
  // itu (ballNo tidak naik saat extra ball, komentar scoring.js), jadi
  // "EXTRA BALL x1" di BALL 3/3 lalu GAME OVER di Shot 3 menimbulkan
  // Murni render: extraBalls tidak disentuh (tidak pernah dikonsumsi
  // drain di kode). Pill melebar ke kiri (tepi kanan tetap x432);
  // tepi kiri dijaga >= x314 supaya tidak menutupi lampu multiplier x8
  // di (298,140) r13 (ujung kanan x311, glyph 'x8' s.d. x~305) — font
  // mengecil dinamis (11px -> 8px) agar teks muat.
  const used = lit && G.score.ballNo >= CFG.BALLS_PER_GAME;
  const lampTxt = used ? 'EXTRA BALL USED ✓'
    : lit ? 'EXTRA BALL x' + G.score.extraBalls : 'EXTRA BALL';
  let lampSize = 11;
  ctx.font = 'bold ' + lampSize + 'px sans-serif';
  while (lampSize > 8 && ctx.measureText(lampTxt).width > 102) {
    lampSize -= 1;
    ctx.font = 'bold ' + lampSize + 'px sans-serif';
  }
  const w = used ? Math.min(118, ctx.measureText(lampTxt).width + 16) : 100;
  const x = 432 - w, y = 118, h = 24;
  if (lit) glowCircle(ctx, x + w / 2, y + h / 2, 16, CFG.COL.green, 0.7);
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = lit ? CFG.COL.green : '#12203a';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lit ? CFG.COL.white : CFG.COL.green;
  ctx.stroke();
  ctx.fillStyle = lit ? '#062b16' : CFG.COL.green;
  ctx.font = 'bold ' + lampSize + 'px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lampTxt, x + w / 2, y + h / 2 + 1);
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
  // atas kepala Kraken). Posisi lama y466-478 mengiris label
  // spinner (bawah y520), 3px di atas label SPINNER (y538-546, label
  // dipindah ke y546), 13px di atas ujung mantel Kraken (y548).
  ctx.fillStyle = 'rgba(7,11,30,0.85)';
  rr(ctx, 150, 522, 180, 13, 6);
  ctx.fill();
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Teks kini bersih di atas latar gelap; persentase tetap di teks.
  const hpFrac = Math.max(0, Math.min(1, hp / 100));
  const hpW = 176 * hpFrac;
  if (hpW > 0) {
    ctx.save();
    const hg = ctx.createLinearGradient(152, 0, 152 + hpW, 0);
    hg.addColorStop(0, '#ff2d95');
    hg.addColorStop(1, '#ff3355');
    ctx.fillStyle = hg;
    ctx.shadowColor = CFG.COL.magenta;
    ctx.shadowBlur = 8;
    ctx.fillRect(152, 532, hpW, 3);
    ctx.restore();
    // Garis kepala putih di ujung isi (batas 28% terbaca instan).
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(152 + hpW - 1, 532, 2, 3);
  }
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ABYSSAL KRAKEN · PHASE ' + phase + '/3 · HP ' + hp + '%', cx, 531);
  for (let p = 1; p <= 3; p++) {
    const px = 108 + p * 11;
    ctx.beginPath();
    ctx.arc(px, 528, 3.5, 0, Math.PI * 2);
    if (p < phase) {
      ctx.fillStyle = CFG.COL.magenta;
      ctx.fill();
    } else if (p === phase) {
      ctx.fillStyle = '#fff3c4';
      ctx.fill();
      ctx.strokeStyle = CFG.COL.magenta;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(90,107,140,0.8)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  // Tentakel: 4 kurva neon (2 kiri, 2 kanan), bergoyang halus.
  const sway = Math.sin(t * 2) * 4;
  const sway2 = Math.sin(t * 2 + 1.6) * 4;
  // (bukan di tengah kepala), ujung dirutekan JAUH dari label SLING
  // (y654, x87-157 / x323-393) dan pil IN (y672). Ujung bawah baru
  // (165,662)/(315,662): 8px di kanan pil IN kiri (x≤148) dan 10px di
  // atas pil IN (y672). Ujung atas (112,548)/(368,548): 12px di atas
  // puncak slingshot (y560).
  const arms = [
    { x1: 185, y1: 575, cx1: 140, cy1: 545 + sway, x2: 112, y2: 548, col: CFG.COL.magenta },
    { x1: 195, y1: 640, cx1: 160, cy1: 655 + sway2, x2: 165, y2: 662, col: CFG.COL.cyan },
    { x1: 295, y1: 575, cx1: 340, cy1: 545 + sway2, x2: 368, y2: 548, col: CFG.COL.magenta },
    { x1: 285, y1: 640, cx1: 320, cy1: 655 + sway, x2: 315, y2: 662, col: CFG.COL.cyan },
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
    // Ujung tentakel: node energi bercahaya (inti putih + halo warna).
    ctx.beginPath();
    ctx.arc(a.x2, a.y2, 5, 0, Math.PI * 2);
    ctx.fillStyle = a.col;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(a.x2, a.y2, 2, 0, Math.PI * 2);
    ctx.fillStyle = CFG.COL.white;
    ctx.fill();
  }
  // (poligon berujung tajam, bukan elips datar) + glow magenta.
  // HAPUS: mata googly (putih + pupil), alis oranye, mulut zigzag w
  // (Neon: "programmer art" — ketiganya dihapus total).
  glowCircle(ctx, cx, cy, 62, CFG.COL.magenta, 0.55);
  ctx.beginPath();
  ctx.moveTo(cx, cy - 57);      // ujung atas (240,548)
  ctx.lineTo(cx + 60, cy - 30); // (300,575)
  ctx.lineTo(cx + 72, cy + 5);  // (312,610)
  ctx.lineTo(cx + 48, cy + 45); // (288,650)
  ctx.lineTo(cx, cy + 57);      // ujung bawah (240,662)
  ctx.lineTo(cx - 48, cy + 45); // (192,650)
  ctx.lineTo(cx - 72, cy + 5);  // (168,610)
  ctx.lineTo(cx - 60, cy - 30); // (180,575)
  ctx.closePath();
  ctx.fillStyle = '#5c1440';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.stroke();
  // Highlight dalam: elips magenta samar di tengah mantel.
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 44, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,45,149,0.35)';
  ctx.fill();
  // Mata baru: BERLIAN menyala (bukan bola mata) + pupil celah vertikal.
  // Gradasi putih -> kuning -> oranye, glow kuning; tanpa alis.
  for (let i = 0; i < 2; i++) {
    const ex = cx + (i === 0 ? -24 : 24), ey = cy - 20;
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 9);
    eg.addColorStop(0, CFG.COL.white);
    eg.addColorStop(0.5, CFG.COL.yellow);
    eg.addColorStop(1, '#ff7a00');
    ctx.save();
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(ex, ey - 8);
    ctx.lineTo(ex + 6, ey);
    ctx.lineTo(ex, ey + 8);
    ctx.lineTo(ex - 6, ey);
    ctx.closePath();
    ctx.fillStyle = eg;
    ctx.fill();
    ctx.restore();
    // Pupil celah vertikal (slit) di tengah berlian.
    ctx.strokeStyle = '#1a0a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ex, ey - 5);
    ctx.lineTo(ex, ey + 5);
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
  // Mulut baru: kerutan halus (frown) tipis di bawah core — bukan zigzag.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy + 53, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

// Peta selesai/tidak per quest (dipakai drawPiers LED + drawLadder).
// Sumber: M.hudRows() — nama quest: BEACON, CARGO, STORM, KRAKEN, ANCHOR.

function questDoneMap(G) {
  const done = {};
  // versi lama mengembalikan {} sehingga ladder + LED PIER selalu gelap.
  if (G && G.score && G.score.missions && typeof G.score.missions.hudRows === 'function') {
    const rows = G.score.missions.hudRows();
    for (let i = 0; i < rows.length; i++) done[rows[i].name] = !!rows[i].done;
  }
  return done;
}

// Hanya memendekkan kelipatan bulat (100.000 untuk M, 1.000 untuk K);
// nilai lain tetap eksak (toLocaleString) supaya tidak ada pembulatan
// yang menyesatkan di HUD.

function compactNum(v) {
  if (v >= 1000000 && v % 100000 === 0) {
    const m = v / 1000000;
    return (Math.round(m * 10) / 10).toString().replace(/\.0$/, '') + 'M';
  }
  if (v >= 1000 && v % 1000 === 0) return (v / 1000) + 'K';
  return v.toLocaleString('en-US');
}

// tanpa tabrakan — ukur lebar sebenarnya di canvas, kecilkan font
// (kiri dulu, lalu kanan) sampai muat x24..x456 dengan celah >= 10px.
// modul 14px (166px) = 475px > 432px yang tersedia. Helper ini menjamin
// invarian itu untuk semua ukuran pot (modul melebar bila pot besar).

function fitStatusPair(ctx, leftTxt, rightTxt, leftSize, rightSize) {
  let ls = leftSize, rs = rightSize;
  const widths = () => {
    ctx.font = 'bold ' + ls + 'px sans-serif';
    const lw = ctx.measureText(leftTxt).width;
    ctx.font = 'bold ' + rs + 'px sans-serif';
    const rw = ctx.measureText(rightTxt).width;
    return [lw, rw];
  };
  let [lw, rw] = widths();
  while (ls > 11 && 24 + lw + 10 + rw > 456) { ls -= 1; [lw, rw] = widths(); }
  while (rs > 11 && 24 + lw + 10 + rw > 456) { rs -= 1; [lw, rw] = widths(); }
  return [ls, rs];
}

// (murni display, 0 ubah skor) — PIER RUN / HARBOR RUSH / MONSOON CHAIN /
// ADMIRAL FLOW, ditampilkan sebagai sub-label di bawah indikator COMBO.

function comboName(c) {
  if (c >= 18) return 'ADMIRAL FLOW';
  if (c >= 14) return 'MONSOON CHAIN';
  if (c >= 10) return 'HARBOR RUSH';
  if (c >= 5) return 'PIER RUN';
  return '';
}

// done = 5 quest selesai + 1 bila GOLDEN (grand jackpot) dibayar.
// active = langkah pertama yang belum selesai (0-5), -1 bila semua selesai.

function voyageProgress(G) {
  const done = questDoneMap(G);
  const names = ['BEACON', 'CARGO', 'STORM', 'KRAKEN', 'ANCHOR'];
  let n = 0, active = -1;
  for (let i = 0; i < names.length; i++) {
    if (done[names[i]]) n++;
    else if (active < 0) active = i;
  }
  const S = G && G.score;
  const golden = !!(S && S.grandJackpotPaid);
  if (golden) n++;
  else if (active < 0 && S && S.missions && S.missions.wizard) active = 5;
  return { done: n, active: active };
}

// PIER 1 & PIER 2: isi zona mati kiri/kanan baris CONTAINERS.
// Kiri: Night Market Stalls (SATE / KOPI / SEAFOOD). Kanan: Cargo Crane
// + Captive Ball. Dekorasi lantai saja (tidak menyentuh fisika).

function drawPiers(ctx, G) {
  // (SATE=BEACON, KOPI=CARGO, SEAFOOD=STORM), crane menyala saat KRAKEN
  // selesai. Lapak yang belum menyala diredupkan supaya progresi terbaca.
  const done = questDoneMap(G);
  const prog = {};
  if (G && G.score && G.score.missions && typeof G.score.missions.hudRows === 'function') {
    const rows = G.score.missions.hudRows();
    for (let i = 0; i < rows.length; i++) prog[rows[i].name] = rows[i];
  }
  const t = (G && G.time) || 0;
  // --- PIER 1 (kiri): 3 lapak pasar malam ---
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER 1', 76, 424);
  const stalls = [
    { y: 430, label: 'SATE', col: '#ff9f1c', lit: !!done.BEACON, p: prog.BEACON },
    { y: 446, label: 'KOPI', col: '#00f0ff', lit: !!done.CARGO, p: prog.CARGO },
    { y: 462, label: 'SEAFOOD', col: '#ff2d95', lit: !!done.STORM, p: prog.STORM },
  ];
  for (let i = 0; i < stalls.length; i++) {
    const st = stalls[i];
    // redup saat ada progres (count > 0) — progresi quest terbaca langsung.
    const pulse = 0.55 + 0.3 * Math.sin(t * 4 + i * 1.6);
    if (st.lit) glowCircle(ctx, 76, st.y + 6, 14, st.col, pulse);
    else if (st.p && st.p.count > 0) glowCircle(ctx, 76, st.y + 6, 12, st.col, 0.3);
    ctx.fillStyle = st.lit ? 'rgba(18,32,58,0.95)' : 'rgba(18,32,58,0.55)';
    ctx.strokeStyle = st.col;
    ctx.globalAlpha = st.lit ? 1 : 0.45;
    ctx.lineWidth = 1.5;
    rr(ctx, 30, st.y, 92, 13, 3);
    ctx.fill();
    ctx.stroke();
    // Atap lapak: garis warna di atas kotak.
    ctx.fillStyle = st.col;
    ctx.fillRect(30, st.y, 92, 3);
    // 0.6 (kontras) — label SATE/KOPI/SEAFOOD terbaca di thumbnail.
    ctx.fillStyle = st.lit ? CFG.COL.white : 'rgba(255,255,255,0.6)';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    // Label: nama + ✓ bila selesai, "n/target" bila ada progres.
    const stxt = st.label + (st.lit ? ' ✓' : (st.p && st.p.count > 0 ? ' ' + st.p.count + '/' + st.p.target : ''));
    ctx.fillText(stxt, 76, st.y + 10);
    ctx.globalAlpha = 1;
  }
  // --- PIER 2 (kanan): Cargo Crane + Captive Ball ---
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIER 2', 403, 424);
  const craneLit = !!done.KRAKEN;
  if (craneLit) glowCircle(ctx, 403, 448, 18, CFG.COL.orange, 0.7);
  // VAULT_MIN_BANK) — isyarat visual "saatnya BANK" di dekat Pier 2.
  const S = G ? G.score : null;
  const bankable = !!(S && S.vaultPot >= CFG.VAULT_MIN_BANK);
  if (bankable) {
    const bp = 0.5 + 0.35 * Math.sin(t * 5);
    glowCircle(ctx, 403, 448, 24, CFG.COL.yellow, bp);
  }
  ctx.globalAlpha = craneLit ? 1 : 0.55;
  ctx.strokeStyle = CFG.COL.orange;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  // Tiang + lengan crane.
  ctx.beginPath();
  ctx.moveTo(388, 474);
  ctx.lineTo(388, 432);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(388, 432);
  ctx.lineTo(426, 432);
  ctx.stroke();
  // Kabel + kait.
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(420, 432);
  ctx.lineTo(420, 448);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(420, 452, 4, 0.3, Math.PI * 1.4);
  ctx.stroke();
  // Captive ball: bola kecil di dalam cakar crane.
  ctx.beginPath();
  ctx.arc(404, 464, 7, 0, Math.PI * 2);
  ctx.fillStyle = CFG.COL.white;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = CFG.COL.cyan;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(404, 464, 11, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,240,255,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 7px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CRANE', 403, 480);
  ctx.globalAlpha = 1;
  // emas gelap solid + border emas terang + teks putih-kuning, denyut
  // halus min opacity 0.92 (tidak pernah redup).
  // 300.000 x 4 = 1.200.000 — klaim "1.250.000" adalah salah baca
  // aliasing dari tag redup, BUKAN bug. Perbaikan di sini murni kontras.
  if (bankable) {
    // di-bank di Shot 2; callout menunjuk nilai yang bisa diamankan
    // SEKARANG). Pill digeser 8px ke kiri (tepi kanan x420, 12px dari
    const btxt = '★ BANK ' + (S.vaultPot * S.vaultRisk()).toLocaleString('en-US') + ' NOW! ★';
    ctx.font = 'bold 8px sans-serif';
    const bw = ctx.measureText(btxt).width + 12;
    const bx = 420 - bw;
    const bp2 = 0.96 + 0.04 * Math.sin(t * 5);
    ctx.globalAlpha = bp2;
    ctx.fillStyle = 'rgba(122,82,0,0.98)';
    rr(ctx, bx, 486, bw, 14, 7);
    ctx.fill();
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btxt, bx + bw / 2, 496);
    ctx.globalAlpha = 1;
  } else if (S.vaultPot > 0) {
    // "BANK {pot × risk}" (mis. "BANK 180K" Shot 1, "BANK 360K" Shot 4)
    // tidak komunikatif tanpa state in-bag/at-risk).
    const btxt = 'BANK ' + compactNum(S.vaultPot * S.vaultRisk());
    ctx.font = 'bold 8px sans-serif';
    const bw = ctx.measureText(btxt).width + 12;
    const bx = 420 - bw;
    ctx.save();
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(122,82,0,0.98)';
    rr(ctx, bx, 486, bw, 14, 7);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 1.5;
    rr(ctx, bx, 486, bw, 14, 7);
    ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btxt, bx + bw / 2, 496);
  } else {
    // vault belum bankable — petunjuk fungsi crane (tag terang di atas
    // menggantikannya begitu pot >= ambang).
    ctx.fillStyle = 'rgba(255,225,77,0.55)';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BANK!', 403, 496);
  }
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
  // menembus dinding diagonal outlane (kiri y674.5, kanan y673) dan
  // tidak menabrak batang + garis LAUNCH.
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
    ctx.moveTo(52, 644);
    ctx.lineTo(52, 670);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(52, 648); ctx.lineTo(62, 654); ctx.lineTo(52, 660); ctx.lineTo(62, 666); ctx.lineTo(52, 670);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KICKBACK', 53, 628);
    ctx.fillText('READY', 53, 637);
  }
  if (kb.right) {
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = CFG.COL.orange;
    ctx.lineWidth = 4;
    ctx.shadowColor = CFG.COL.orange;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(415, 644);
    ctx.lineTo(415, 670);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(415, 648); ctx.lineTo(405, 654); ctx.lineTo(415, 660); ctx.lineTo(405, 666); ctx.lineTo(415, 670);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = CFG.COL.orange;
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STORM', 415, 628);
    ctx.fillText('SHIELD', 415, 637);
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
  // (kanan-rata x205, baseline y504) — pil HP Kraken (y522-535) menempati
  // ruang di bawah disc, sehingga label bawah y546 menempel pada pil dan
  // hanya sampai x210, label kanan-rata di x205 bebas tumpang-tindih.
  // Saat boss non-aktif, label tetap di bawah disc (y538, di atas
  // cincin ANCHOR yang tepi atasnya y~544).
  ctx.fillStyle = CFG.COL.orange;
  ctx.font = 'bold 11px sans-serif';
  if (G && G.bossActive) {
    ctx.textAlign = 'right';
    ctx.fillText('SPINNER +100', 205, 504);
  } else {
    ctx.textAlign = 'center';
    ctx.fillText('SPINNER +100', sp.x, sp.y + sp.r + 18);
  }
}

function drawDrain(ctx, G) {
  // (Neon: kotak hitam bergaris magenta terbaca seperti debug box).
  // Pelat baja (x180-300, y748-800, sudut membulat) + lubang hitam tetap
  // di tengah + label DRAIN + rivet. Fisika DRAIN tidak berubah
  // (CFG.DRAIN tetap); tepi atas pelat y748 = tepi atas kotak visual lama
  const pg = ctx.createLinearGradient(0, 748, 0, 800);
  pg.addColorStop(0, '#3a4a6b');
  pg.addColorStop(0.45, '#1a2438');
  pg.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = pg;
  rr(ctx, 180, 748, 120, 52, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,45,149,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Highlight atas pelat (kilau logam).
  ctx.strokeStyle = 'rgba(255,255,255,0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(192, 750);
  ctx.lineTo(288, 750);
  ctx.stroke();
  // Rivet di 4 sudut pelat.
  for (let k = 0; k < 4; k++) {
    const rx = k % 2 === 0 ? 186 : 294;
    const ry = k < 2 ? 756 : 794;
    ctx.beginPath();
    ctx.arc(rx, ry, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#8a97b8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx, ry, 1, 0, Math.PI * 2);
    ctx.fillStyle = '#2a3550';
    ctx.fill();
  }
  // Lubang drain hitam (tetap) + rim magenta.
  ctx.fillStyle = '#000';
  ctx.fillRect(CFG.DRAIN.x, CFG.DRAIN.y + 6, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.strokeStyle = CFG.COL.magenta;
  ctx.lineWidth = 2;
  ctx.strokeRect(CFG.DRAIN.x, CFG.DRAIN.y + 6, CFG.DRAIN.w, CFG.DRAIN.h);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 240, CFG.DRAIN.y + CFG.DRAIN.h + 16);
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
  // Zona AMAN 100% dari bola: di bawah garis pemandu bawah (ujung bawah
  // y760 di x20/460) dan di luar jalur jatuh bola ke drain (x150-210 kiri,
  // x300-335 kanan; lubang drain x206-274) — bola tidak pernah mencapai
  // y768+ kecuali di dalam lubang drain (pelat x180-300). Kartu kanan
  // berakhir x418 supaya tidak menyentuh label LAUNCH (x~423+, y780).
  drawApronCards(ctx, G);
}

// Murni render dari state yang sudah ada; tidak menyentuh fisika/skor.

function drawApronCards(ctx, G) {
  const S = G && G.score;
  if (!S) return;
  // --- Kartu kiri: VOYAGE x/6 + 6 titik progres (emas=selesai,
  // cyan=aktif, gelap=berikutnya). ---
  const vp = voyageProgress(G);
  const lx = 26, lw = 122, ly = 768, lh = 30;
  const lg = ctx.createLinearGradient(0, ly, 0, ly + lh);
  lg.addColorStop(0, '#3a4a6b');
  lg.addColorStop(0.45, '#1a2438');
  lg.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = lg;
  rr(ctx, lx, ly, lw, lh, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,240,255,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(vp.done >= 6 ? 'VOYAGE 6/6 ✓' : 'VOYAGE ' + vp.done + '/6', lx + lw / 2, ly + 11);
  for (let i = 0; i < 6; i++) {
    const dx = lx + lw / 2 - 32 + i * 13;
    ctx.beginPath();
    ctx.arc(dx, ly + 22, 2.5, 0, Math.PI * 2);
    if (i < vp.done) {
      ctx.fillStyle = CFG.COL.yellow;
      ctx.fill();
    } else if (i === vp.active) {
      ctx.fillStyle = CFG.COL.cyan;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(90,107,140,0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,107,140,0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  // --- Kartu kanan: JACKPOT 750K -> PAID ✓ + 2 titik SHIELD/KICKBACK. ---
  const rx = 336, rw = 82;
  const rg = ctx.createLinearGradient(0, ly, 0, ly + lh);
  rg.addColorStop(0, '#3a4a6b');
  rg.addColorStop(0.45, '#1a2438');
  rg.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = rg;
  rr(ctx, rx, ly, rw, lh, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,45,149,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JACKPOT', rx + rw / 2, ly + 10);
  if (S.grandJackpotPaid) {
    ctx.fillStyle = CFG.COL.green;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('PAID ✓', rx + rw / 2, ly + 24);
  } else {
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(compactNum(CFG.GRAND_JACKPOT), rx + rw / 2, ly + 24);
  }
  // Indikator SHIELD / SAVES: titik hijau = kickback aktif, gelap = terpakai.
  const kb = (typeof TABLE !== 'undefined' && TABLE.kickback) ? TABLE.kickback : { left: true, right: true };
  const shields = [kb.left, kb.right];
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(rx + rw - 16 + i * 8, ly + 6, 2.5, 0, Math.PI * 2);
    if (shields[i]) {
      ctx.fillStyle = CFG.COL.green;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(90,107,140,0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,107,140,0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

function drawFlippers(ctx, F) {
  const parts = [F.left, F.right];
  for (let i = 0; i < parts.length; i++) {
    const f = parts[i];
    const tip = flipperTip(f);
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
  drawBallTrail(ctx, G, gold);
  drawBallShadow(ctx, G);
  // Semua bola di meja (1 normal, 2 saat multiball).
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    glowCircle(ctx, b.x, b.y, b.r, gold ? CFG.COL.yellow : (i === 0 ? CFG.COL.white : CFG.COL.magenta), 0.25);
    // Bola logam: gradasi radial krom (terang kiri-atas -> gelap kanan-bawah) agar terbaca berbobot (K3, Tier 8).
    const mg = ctx.createRadialGradient(b.x - b.r * 0.4, b.y - b.r * 0.45, b.r * 0.1, b.x, b.y, b.r);
    if (gold) { mg.addColorStop(0, '#fffbe0'); mg.addColorStop(0.45, '#ffe14d'); mg.addColorStop(1, '#8a6d00'); }
    else if (i === 0) { mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.45, '#c8d8e8'); mg.addColorStop(1, '#2a3a4a'); }
    else { mg.addColorStop(0, '#ffe0f2'); mg.addColorStop(0.45, '#ff2d95'); mg.addColorStop(1, '#5c0a33'); }
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.stroke();
    drawBallChrome(ctx, b, gold);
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

// 6-Step Voyage Ladder (ronde 7): menggantikan baris teks quest tunggal
// ("QUESTS BEACON 3/3 • CARGO ...") dengan 6 chevron bercahaya yang
// memetakan state quest & wizard yang sudah ada — tanpa ubah state machine.
// Langkah 1-5 = 5 quest (BEACON, CARGO, STORM, KRAKEN, ANCHOR); langkah 6
// = GOLDEN HARBOR (aktif saat wizard, selesai saat grand jackpot dibayar).
// Selesai = emas + ✓, aktif = cyan berdenyut, berikutnya = redup.
// TO BEAT 15.000.000 di kanan atas (target skor rival teratas).

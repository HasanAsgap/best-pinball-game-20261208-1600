// Efek visual: glow, jejak bola, bayangan kontak, specular krom, floaters.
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

// Jejak bola (motion trail neon, 14 frame; emas = lebih tebal).
function drawBallTrail(ctx, G, gold) {
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    const tr = b.trail || [];
    for (let j = 0; j < tr.length; j++) {
      const p = tr[j];
      const a = (j / Math.max(1, tr.length)) * (gold ? 0.65 : 0.5);
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, b.r * (gold ? 0.9 : 0.7), 0, Math.PI * 2);
      ctx.fillStyle = gold ? CFG.COL.yellow : (i === 0 ? CFG.COL.cyan : CFG.COL.magenta);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
// Bayangan kontak di bawah tiap bola — bobot (K3).
function drawBallShadow(ctx, G) {
  for (let i = 0; i < G.balls.length; i++) {
    const b = G.balls[i];
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(b.x + 3, b.y + b.r + 4, b.r * 0.95, b.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
// Kilau krom (specular) di atas bola.
function drawBallChrome(ctx, b, gold) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(b.x + b.r * 0.3, b.y + b.r * 0.35, b.r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}
// Teks skor melayang (dipindah dari drawHUD; digeser 28px ke atas).
function drawFloaters(ctx, S) {
  ctx.textAlign = 'center';
  for (let i = 0; i < S.floaters.length; i++) {
    const f = S.floaters[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, f.t));
    if (f.txt.indexOf('WIZARD MODE:') === 0) {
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
      const fy = f.y - 28;
      let fsize = 14;
      if (fy >= 140 && fy <= 280) {
        ctx.font = 'bold 14px sans-serif';
        if (ctx.measureText(f.txt).width > 190) fsize = 12;
      }
      ctx.font = 'bold ' + fsize + 'px sans-serif';
      ctx.fillStyle = CFG.COL.yellow;
      ctx.fillText(f.txt, f.x, f.y - 28);
    }
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

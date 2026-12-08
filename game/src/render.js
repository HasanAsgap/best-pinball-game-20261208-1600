// NEON HARBOR — render.js
// Menggambar meja, bola, flipper, lampu, dan HUD. Semua art digambar di kode
// (canvas 2D, tanpa gambar dari luar). Tema neon dermaga: cyan, magenta,
// oranye, mercusuar kuning di kiri, jangkar di bumper tengah.
var NH = window.NH || (window.NH = {});

NH.Render = (function () {
  var C = NH.CONFIG;
  var COL = C.COLORS;

  function glow(ctx, color, blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }

  function noGlow(ctx) { ctx.shadowBlur = 0; }

  function drawBackground(ctx) {
    ctx.fillStyle = COL.bg;
    ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
    // Air dermaga: garis horizontal samar.
    ctx.strokeStyle = 'rgba(0,229,255,0.07)';
    ctx.lineWidth = 1;
    var y;
    for (y = 60; y < C.HEIGHT; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }
    // Lampu dermaga di kejauhan.
    ctx.fillStyle = 'rgba(234,246,255,0.5)';
    var stars = [[40, 90], [90, 60], [430, 80], [400, 55], [200, 70], [300, 58]];
    stars.forEach(function (s) {
      ctx.fillRect(s[0], s[1], 2, 2);
    });
  }

  function drawWalls(ctx) {
    glow(ctx, COL.wall, 10);
    ctx.strokeStyle = COL.wall;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    NH.Table.WALLS.forEach(function (w) {
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
    });
    ctx.stroke();
    noGlow(ctx);
  }

  // Mercusuar di kiri atas — menara + sinar (ramp kiri LIGHTHOUSE).
  function drawLighthouse(ctx) {
    var x = 52;
    var yTop = 210;
    var yBot = 330;
    glow(ctx, COL.yellow, 14);
    ctx.fillStyle = '#1a2440';
    ctx.strokeStyle = COL.yellow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, yBot);
    ctx.lineTo(x - 7, yTop);
    ctx.lineTo(x + 7, yTop);
    ctx.lineTo(x + 12, yBot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pita merah menara.
    ctx.strokeStyle = COL.magenta;
    ctx.beginPath();
    ctx.moveTo(x - 10, 260); ctx.lineTo(x + 10, 260);
    ctx.moveTo(x - 9, 295); ctx.lineTo(x + 9, 295);
    ctx.stroke();
    // Lampu mercusuar + sorot.
    ctx.fillStyle = COL.yellow;
    ctx.beginPath();
    ctx.arc(x, yTop - 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,225,77,0.13)';
    ctx.beginPath();
    ctx.moveTo(x, yTop - 6);
    ctx.lineTo(x + 150, yTop - 60);
    ctx.lineTo(x + 150, yTop + 20);
    ctx.closePath();
    ctx.fill();
    noGlow(ctx);
  }

  function drawBumpers(ctx) {
    NH.Table.BUMPERS.forEach(function (b) {
      var lit = b.lit;
      glow(ctx, b.color, 6 + lit * 26);
      ctx.fillStyle = lit > 0.4 ? b.color : '#101a3a';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Inti bumper.
      ctx.fillStyle = lit > 0.15 ? '#ffffff' : b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      noGlow(ctx);
      // Jangkar di bumper tengah.
      if (b.id === 'bumperC') {
        ctx.strokeStyle = '#0a1030';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y + 4, 7, 0, Math.PI * 1.05);
        ctx.moveTo(b.x, b.y - 9);
        ctx.lineTo(b.x, b.y + 9);
        ctx.moveTo(b.x - 6, b.y - 6);
        ctx.lineTo(b.x + 6, b.y - 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#eaf6ff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+100', b.x, b.y + b.r + 14);
    });
  }

  function drawSlingshots(ctx) {
    NH.Table.SLINGSHOTS.forEach(function (s) {
      var lit = s.lit;
      glow(ctx, s.color, 4 + lit * 20);
      ctx.fillStyle = lit > 0.3 ? s.color : '#131c3f';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.tri[0][0], s.tri[0][1]);
      ctx.lineTo(s.tri[1][0], s.tri[1][1]);
      ctx.lineTo(s.tri[2][0], s.tri[2][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      noGlow(ctx);
    });
  }

  // Ramp: busur orbit + gerbang sensor + label di posisi labelAt (table.js),
  // supaya label tidak menyentuh bumper tetangga.
  function drawRamps(ctx) {
    NH.Table.RAMPS.forEach(function (r) {
      var lit = r.lit;
      glow(ctx, r.color, 4 + lit * 16);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.arc.cx, r.arc.cy, r.arc.r, r.arc.a0, r.arc.a1);
      ctx.stroke();
      ctx.fillStyle = lit > 0.3 ? '#ffffff' : r.color;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 7, 0, Math.PI * 2);
      ctx.fill();
      noGlow(ctx);
      ctx.fillStyle = r.color;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(r.name, r.labelAt.x, r.labelAt.y);
      ctx.fillText('+1000', r.labelAt.x, r.labelAt.y + 14);
    });
  }

  // Lampu tangga multiplier di meja: x2 / x3 / x5 menyala sesuai level.
  function drawMultLadder(ctx) {
    var mult = NH.Scoring.multiplier();
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = COL.textDim;
    ctx.fillText('MULTIPLIER', 126, 406);
    NH.Table.MULT_LADDER.forEach(function (lamp) {
      var on = mult >= lamp.mult;
      glow(ctx, lamp.color, on ? 14 : 3);
      ctx.fillStyle = on ? lamp.color : '#131c3f';
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lamp.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      noGlow(ctx);
      ctx.fillStyle = on ? '#0a1030' : lamp.color;
      ctx.font = 'bold 9px monospace';
      ctx.fillText('x' + lamp.mult, lamp.x, lamp.y + 3);
    });
  }

  function drawTargets(ctx) {
    NH.Table.TARGETS.forEach(function (t) {
      if (t.down) {
        // Kontainer jatuh: gambar rata di dasar.
        ctx.fillStyle = '#1a2440';
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 1.5;
        ctx.fillRect(t.x, t.y + t.h - 6, t.w, 6);
        ctx.strokeRect(t.x, t.y + t.h - 6, t.w, 6);
        return;
      }
      glow(ctx, t.color, 8);
      ctx.fillStyle = '#1a2440';
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(t.x, t.y, t.w, t.h);
      // Garis vertikal kontainer.
      ctx.strokeStyle = t.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(t.x + 8, t.y); ctx.lineTo(t.x + 8, t.y + t.h);
      ctx.moveTo(t.x + 17, t.y); ctx.lineTo(t.x + 17, t.y + t.h);
      ctx.moveTo(t.x + 26, t.y); ctx.lineTo(t.x + 26, t.y + t.h);
      ctx.stroke();
      noGlow(ctx);
      // Nomor di dalam kotak kontainer (bukan di atas) supaya tidak
      // bertabrakan dengan label "CONTAINERS +500".
      ctx.fillStyle = t.color;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, t.x + t.w / 2, t.y + 15);
    });
    ctx.fillStyle = COL.orange;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CONTAINERS  +500', 240, 322);
  }

  function drawFlipper(ctx, f) {
    var t = NH.Flippers.tip(f);
    glow(ctx, COL.flipper, 12);
    ctx.strokeStyle = COL.flipper;
    ctx.lineCap = 'round';
    ctx.lineWidth = C.FLIPPER_RADIUS * 2;
    ctx.beginPath();
    ctx.moveTo(f.pivot.x, f.pivot.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
    noGlow(ctx);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(f.pivot.x, f.pivot.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bola + jejak samar (trail) supaya gerak cepat terbaca.
  function drawBall(ctx, ball, trail) {
    if (!ball) return;
    if (trail) {
      trail.forEach(function (p, i) {
        ctx.fillStyle = 'rgba(159,216,255,' + (0.05 + 0.05 * i) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, ball.r * (0.4 + 0.1 * i), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    glow(ctx, '#9fd8ff', 14);
    ctx.fillStyle = COL.ball;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    noGlow(ctx);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(ball.x - 3, ball.y - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDrainLabels(ctx) {
    ctx.fillStyle = COL.textDim;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OUTLANE', 56, 742);
    ctx.fillText('OUTLANE', 398, 742);
    ctx.fillStyle = COL.magenta;
    ctx.fillText('DRAIN', 240, 780);
  }

  // Jalur plunger + pengukur daya launch.
  function drawPlunger(ctx, charge) {
    ctx.fillStyle = '#131c3f';
    ctx.fillRect(424, 700, 32, 60);
    ctx.strokeStyle = COL.wall;
    ctx.lineWidth = 2;
    ctx.strokeRect(424, 700, 32, 60);
    if (charge > 0) {
      var h = 56 * charge;
      ctx.fillStyle = charge > 0.75 ? COL.magenta : COL.yellow;
      ctx.fillRect(428, 756 - h, 24, h);
    }
    ctx.fillStyle = COL.textDim;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE', 440, 775);
  }

  function drawHUD(ctx, state) {
    var S = NH.Scoring.S;
    // Panel atas.
    ctx.fillStyle = 'rgba(7,10,30,0.92)';
    ctx.fillRect(0, 0, C.WIDTH, 34);
    ctx.strokeStyle = COL.wall;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(C.WIDTH, 34);
    ctx.stroke();
    // Skor besar, kiri.
    ctx.fillStyle = COL.text;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(S.score.toLocaleString('en-US'), 14, 26);
    // Multiplier besar, tengah.
    var mult = NH.Scoring.multiplier();
    ctx.fillStyle = mult >= 5 ? COL.magenta : (mult >= 2 ? COL.yellow : COL.textDim);
    ctx.font = 'bold 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('x' + mult, 240, 26);
    // Bola tersisa, kanan.
    ctx.fillStyle = COL.text;
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'right';
    var balls = '';
    var i;
    for (i = 0; i < C.BALLS_PER_GAME; i++) {
      balls += (i < S.ballsLeft) ? '●' : '○';
    }
    ctx.fillText(balls, C.WIDTH - 14, 25);
    // Combo.
    if (S.combo >= 2) {
      ctx.fillStyle = COL.orange;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('COMBO x' + S.combo, 240, 56);
    }
    // Ball save.
    if (NH.Scoring.ballSaveActive() && state === 'playing') {
      ctx.fillStyle = COL.green;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BALL SAVE ' + NH.Scoring.ballSaveSecondsLeft().toFixed(1) + 's', 240, 76);
    }
    // Event terakhir (1,6 detik).
    if (S.lastEvent && performance.now() - S.lastEventAt < 1600) {
      ctx.fillStyle = COL.yellow;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(S.lastEvent, 240, 96);
    }
  }

  function drawOverlay(ctx, state) {
    if (state === 'menu') {
      ctx.fillStyle = 'rgba(7,10,30,0.72)';
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
      ctx.fillStyle = COL.wall;
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NEON HARBOR', 240, 300);
      ctx.fillStyle = COL.magenta;
      ctx.font = 'bold 15px monospace';
      ctx.fillText('— DERMAGA NEON —', 240, 330);
      ctx.fillStyle = COL.text;
      ctx.font = '15px monospace';
      ctx.fillText('Z / ←  flipper kiri      / / →  flipper kanan', 240, 400);
      ctx.fillText('SPASI tahan = isi daya, lepas = luncurkan', 240, 426);
      ctx.fillText('Klik kiri / kanan layar = flipper', 240, 452);
      ctx.fillStyle = COL.yellow;
      ctx.font = 'bold 17px monospace';
      ctx.fillText('Tekan SPASI untuk mulai', 240, 510);
      ctx.fillStyle = COL.textDim;
      ctx.font = '13px monospace';
      ctx.fillText('Ramp + kontainer menaikkan multiplier x2 → x3 → x5', 240, 548);
      ctx.fillText('Ball-save 5 detik setelah launch', 240, 570);
    } else if (state === 'gameover') {
      ctx.fillStyle = 'rgba(7,10,30,0.78)';
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
      ctx.fillStyle = COL.magenta;
      ctx.font = 'bold 30px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', 240, 320);
      ctx.fillStyle = COL.text;
      ctx.font = 'bold 22px monospace';
      ctx.fillText('SKOR ' + NH.Scoring.S.score.toLocaleString('en-US'), 240, 370);
      ctx.font = '15px monospace';
      ctx.fillStyle = COL.textDim;
      ctx.fillText('Skor maks 1 bola: ' + NH.Scoring.S.maxScoreOneBall.toLocaleString('en-US'), 240, 404);
      ctx.fillStyle = COL.yellow;
      ctx.font = 'bold 16px monospace';
      ctx.fillText('Tekan SPASI untuk main lagi', 240, 460);
    }
  }

  function render(ctx, game) {
    drawBackground(ctx);
    drawLighthouse(ctx);
    drawWalls(ctx);
    drawRamps(ctx);
    drawBumpers(ctx);
    drawSlingshots(ctx);
    drawTargets(ctx);
    drawMultLadder(ctx);
    drawFlipper(ctx, NH.Flippers.left);
    drawFlipper(ctx, NH.Flippers.right);
    drawDrainLabels(ctx);
    drawPlunger(ctx, game.plungerCharge);
    drawBall(ctx, game.ball, game.ballTrail);
    drawHUD(ctx, game.state);
    drawOverlay(ctx, game.state);
  }

  return { render: render };
})();

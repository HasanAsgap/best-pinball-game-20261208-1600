// NEON HARBOR — physics.js
// Murni gerak bola: gravitasi, gesekan, dan tabrakan terhadap segmen garis,
// lingkaran, dan persegi. Tidak tahu apa-apa soal skor, lampu, atau gambar.
var NH = window.NH || (window.NH = {});

NH.Physics = (function () {
  var C = NH.CONFIG;

  // Bola baru di posisi (x, y), diam.
  function makeBall(x, y) {
    return { x: x, y: y, vx: 0, vy: 0, r: C.BALL_RADIUS };
  }

  // Titik terdekat pada segmen (ax,ay)-(bx,by) ke titik (px,py).
  // Mengembalikan titik itu beserta parameter t sepanjang segmen.
  function closestOnSegment(px, py, ax, ay, bx, by) {
    var dx = bx - ax;
    var dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = 0;
    if (len2 > 0) t = ((px - ax) * dx + (py - ay) * dy) / len2;
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return { x: ax + t * dx, y: ay + t * dy, t: t };
  }

  // Pantulkan kecepatan bola terhadap normal (nx,ny) dengan restitusi.
  // Hanya bila bola sedang bergerak menuju permukaan (vn < 0).
  function reflect(ball, nx, ny, restitution) {
    var vn = ball.vx * nx + ball.vy * ny;
    if (vn >= 0) return;
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
  }

  // Bola vs segmen dinding. Dorong bola keluar, pantulkan. True bila kena.
  function collideSegment(ball, ax, ay, bx, by, restitution) {
    var c = closestOnSegment(ball.x, ball.y, ax, ay, bx, by);
    var dx = ball.x - c.x;
    var dy = ball.y - c.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d >= ball.r || d === 0) return false;
    var nx = dx / d;
    var ny = dy / d;
    ball.x = c.x + nx * ball.r;
    ball.y = c.y + ny * ball.r;
    reflect(ball, nx, ny, restitution);
    return true;
  }

  // Bola vs lingkaran (pop bumper). kick menambah dorongan searah normal.
  function collideCircle(ball, cx, cy, cr, restitution, kick) {
    var dx = ball.x - cx;
    var dy = ball.y - cy;
    var d = Math.sqrt(dx * dx + dy * dy);
    var minD = ball.r + cr;
    if (d >= minD || d === 0) return false;
    var nx = dx / d;
    var ny = dy / d;
    ball.x = cx + nx * minD;
    ball.y = cy + ny * minD;
    reflect(ball, nx, ny, restitution);
    if (kick) {
      ball.vx += nx * kick;
      ball.vy += ny * kick;
    }
    return true;
  }

  // Bola vs persegi (drop target kontainer). True bila kena.
  function collideRect(ball, rx, ry, rw, rh, restitution) {
    var cx = Math.max(rx, Math.min(ball.x, rx + rw));
    var cy = Math.max(ry, Math.min(ball.y, ry + rh));
    var dx = ball.x - cx;
    var dy = ball.y - cy;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d >= ball.r) return false;
    var nx;
    var ny;
    if (d === 0) {
      // Bola tepat di dalam persegi: dorong ke atas.
      nx = 0;
      ny = -1;
      ball.y = ry - ball.r;
    } else {
      nx = dx / d;
      ny = dy / d;
      ball.x = cx + nx * ball.r;
      ball.y = cy + ny * ball.r;
    }
    reflect(ball, nx, ny, restitution);
    return true;
  }

  // Satu langkah gerak: gravitasi, gesekan udara, batas kecepatan, geser.
  function step(ball, dt) {
    ball.vy += C.GRAVITY * dt;
    var drag = 1 - C.AIR_DRAG * dt;
    if (drag < 0) drag = 0;
    ball.vx *= drag;
    ball.vy *= drag;
    var sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (sp > C.MAX_SPEED) {
      ball.vx = ball.vx / sp * C.MAX_SPEED;
      ball.vy = ball.vy / sp * C.MAX_SPEED;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
  }

  return {
    makeBall: makeBall,
    closestOnSegment: closestOnSegment,
    reflect: reflect,
    collideSegment: collideSegment,
    collideCircle: collideCircle,
    collideRect: collideRect,
    step: step
  };
})();

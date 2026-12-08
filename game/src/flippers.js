// NEON HARBOR — flippers.js
// Dua flipper: sudut diam/aktif, gerakan snap cepat, dan tabrakan dengan bola.
// Tendangan datang dari kecepatan sudut flipper di titik kontak.
var NH = window.NH || (window.NH = {});

NH.Flippers = (function () {
  var C = NH.CONFIG;
  var DEG = Math.PI / 180;

  // Satu flipper. Kiri menunjuk ke kanan-bawah saat diam; kanan cerminannya.
  function makeFlipper(side) {
    var pivot = side === 'L' ? C.LEFT_PIVOT : C.RIGHT_PIVOT;
    var rest = side === 'L'
      ? C.FLIPPER_REST_DEG * DEG
      : Math.PI - C.FLIPPER_REST_DEG * DEG;
    var up = side === 'L'
      ? -C.FLIPPER_UP_DEG * DEG
      : Math.PI + C.FLIPPER_UP_DEG * DEG;
    return {
      side: side,
      pivot: { x: pivot.x, y: pivot.y },
      angle: rest,
      restAngle: rest,
      upAngle: up,
      active: false,
      angularVel: 0 // rad/detik — dipakai untuk menendang bola
    };
  }

  var left = makeFlipper('L');
  var right = makeFlipper('R');

  // Ujung flipper dari sudut saat ini.
  function tip(f) {
    return {
      x: f.pivot.x + Math.cos(f.angle) * C.FLIPPER_LEN,
      y: f.pivot.y + Math.sin(f.angle) * C.FLIPPER_LEN
    };
  }

  // Gerakkan kedua flipper menuju sudut target. Naik snap cepat, turun pelan.
  function update(dt) {
    [left, right].forEach(function (f) {
      var target = f.active ? f.upAngle : f.restAngle;
      var prev = f.angle;
      var speed = f.active
        ? (Math.PI * 2) / (C.FLIPPER_SNAP_MS / 1000)
        : (Math.PI * 2) / (C.FLIPPER_DROP_MS / 1000);
      var diff = target - f.angle;
      // Ambil jalan putar terpendek.
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      var step = Math.max(-speed * dt, Math.min(speed * dt, diff));
      f.angle += step;
      f.angularVel = (f.angle - prev) / Math.max(dt, 1e-6);
    });
  }

  // Bola vs kedua flipper (segmen pivot->ujung, tebal FLIPPER_RADIUS).
  // Pantulkan dari permukaan, lalu tambah dorongan gerak putar bila flipper
  // sedang naik. True bila ada tabrakan.
  function collide(ball) {
    var hit = false;
    [left, right].forEach(function (f) {
      var t = tip(f);
      var c = NH.Physics.closestOnSegment(ball.x, ball.y, f.pivot.x, f.pivot.y, t.x, t.y);
      var dx = ball.x - c.x;
      var dy = ball.y - c.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var minD = ball.r + C.FLIPPER_RADIUS;
      if (d >= minD || d === 0) return;
      var nx = dx / d;
      var ny = dy / d;
      ball.x = c.x + nx * minD;
      ball.y = c.y + ny * minD;
      NH.Physics.reflect(ball, nx, ny, 0.4);
      // Kecepatan permukaan di titik kontak = angularVel x jarak dari pivot.
      var r = c.t * C.FLIPPER_LEN;
      var surfVx = -Math.sin(f.angle) * f.angularVel * r;
      var surfVy = Math.cos(f.angle) * f.angularVel * r;
      // Hanya dorong bila flipper sedang naik (arah tendangan).
      var kick = (f.side === 'L') ? -f.angularVel : f.angularVel;
      if (kick > 0.5) {
        var boost = Math.min(C.FLIPPER_POWER, Math.abs(surfVx) + Math.abs(surfVy));
        var mag = Math.sqrt(surfVx * surfVx + surfVy * surfVy) || 1;
        ball.vx += (surfVx / mag) * boost * 0.55;
        ball.vy += (surfVy / mag) * boost * 0.55;
        // Pastikan ada komponen ke atas yang terasa.
        if (ball.vy > -220) ball.vy = -220 - Math.random() * 60;
      }
      hit = true;
    });
    return hit;
  }

  function setActive(side, on) {
    if (side === 'L') left.active = on;
    else right.active = on;
  }

  function reset() {
    left.angle = left.restAngle; left.active = false; left.angularVel = 0;
    right.angle = right.restAngle; right.active = false; right.angularVel = 0;
  }

  return {
    left: left,
    right: right,
    tip: tip,
    update: update,
    collide: collide,
    setActive: setActive,
    reset: reset
  };
})();

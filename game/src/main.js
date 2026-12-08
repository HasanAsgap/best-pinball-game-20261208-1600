// NEON HARBOR — main.js
// Loop game, state (menu / playing / gameover), launch plunger, drain, dan
// orkestrasi semua tabrakan: dinding, bumper, slingshot, ramp, target, flipper.
// Bola cepat dibagi ke substep supaya tidak menembus dinding tipis.
var NH = window.NH || (window.NH = {});

NH.Main = (function () {
  var C = NH.CONFIG;

  var game = {
    state: 'menu',           // 'menu' | 'playing' | 'gameover'
    ball: null,              // {x,y,vx,vy,r}
    ballTrail: [],           // posisi bola beberapa frame terakhir (jejak)
    inPlay: false,           // bola sudah diluncurkan dari plunger
    plungerCharge: 0,        // 0..1 saat tahan spasi
    charging: false,
    chargeStart: 0,
    launchTime: 0,
    skillShotPending: false, // pukulan pertama sesudah launch masih skill shot
    bumperCd: {},            // id bumper -> timestamp boleh skor lagi
    slingCd: {},             // id slingshot -> timestamp boleh skor lagi
    lastTs: 0,
    frames: 0,
    stuckTime: 0             // detik bola nyaris diam (anti-macet)
  };

  var canvas, ctx;

  function spawnBallAtPlunger() {
    game.ball = NH.Physics.makeBall(C.PLUNGER_X, 731);
    game.ballTrail = [];
    game.inPlay = false;
    game.plungerCharge = 0;
    game.charging = false;
    NH.Flippers.reset();
  }

  function startGame() {
    NH.Scoring.resetGame();
    NH.Table.resetLights();
    game.state = 'playing';
    spawnBallAtPlunger();
  }

  function launchBall() {
    if (!game.ball || game.inPlay) return;
    var power = game.plungerCharge;
    var vy = C.LAUNCH_MIN_VY + (C.LAUNCH_MAX_VY - C.LAUNCH_MIN_VY) * power;
    game.ball.vy = vy;
    game.ball.vx = 0;
    game.inPlay = true;
    game.plungerCharge = 0;
    game.charging = false;
    game.launchTime = performance.now();
    game.skillShotPending = true;
    NH.Scoring.startBall();
    NH.Audio.launch();
  }

  function onDrain() {
    var result = NH.Scoring.onDrain();
    NH.Audio.drain();
    if (result === 'saved') {
      NH.Audio.ballSave();
      spawnBallAtPlunger();
    } else if (result === 'lost') {
      spawnBallAtPlunger();
    } else if (result === 'gameover') {
      game.state = 'gameover';
      game.ball = null;
      game.ballTrail = [];
      NH.Audio.gameOver();
    }
  }

  // --- Tabrakan ---

  function collideWalls(ball) {
    NH.Table.WALLS.forEach(function (w) {
      NH.Physics.collideSegment(ball, w.x1, w.y1, w.x2, w.y2, C.WALL_RESTITUTION);
    });
  }

  function collideBumpers(ball) {
    var t = performance.now();
    NH.Table.BUMPERS.forEach(function (b) {
      var hit = NH.Physics.collideCircle(ball, b.x, b.y, b.r, C.BUMPER_RESTITUTION, C.BUMPER_KICK);
      if (!hit) return;
      b.lit = 1;
      NH.Audio.bumper();
      if (!game.bumperCd[b.id] || t > game.bumperCd[b.id]) {
        NH.Scoring.add(C.SCORE_BUMPER, 'BUMPER +100');
        game.bumperCd[b.id] = t + 200;
        if (game.skillShotPending) game.skillShotPending = false;
      }
    });
  }

  function collideSlingshots(ball) {
    var t = performance.now();
    NH.Table.SLINGSHOTS.forEach(function (s) {
      var f = s.face;
      var hit = NH.Physics.collideSegment(ball, f.x1, f.y1, f.x2, f.y2, 0.7);
      if (!hit) return;
      s.lit = 1;
      NH.Audio.sling();
      if (!game.slingCd[s.id] || t > game.slingCd[s.id]) {
        // Tendangan menjauhi slingshot (ke bawah-tengah).
        var dir = s.id === 'slingL' ? 1 : -1;
        ball.vx += dir * C.SLING_KICK * 0.7;
        ball.vy -= C.SLING_KICK * 0.4;
        NH.Scoring.add(C.SCORE_SLING, 'SLINGSHOT +100');
        game.slingCd[s.id] = t + 250;
        if (game.skillShotPending) game.skillShotPending = false;
      }
    });
  }

  function collideRamps(ball) {
    var t = performance.now();
    NH.Table.RAMPS.forEach(function (r) {
      if (r.cooldown > 0) return;
      var dx = ball.x - r.x;
      var dy = ball.y - r.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d >= r.r + ball.r) return;
      r.lit = 1;
      r.cooldown = 1.0;
      NH.Audio.ramp();
      NH.Scoring.add(C.SCORE_RAMP, r.name + ' +1000');
      NH.Scoring.raiseMultiplier(r.name);
      // Dorongan searah gerak — ramp membawa bola.
      var sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) || 1;
      ball.vx += (ball.vx / sp) * 140;
      ball.vy += (ball.vy / sp) * 140;
      // Skill shot: ramp kanan sebagai pukulan pertama dalam 2,5 detik.
      if (r.id === 'rampR' && game.skillShotPending && t - game.launchTime < 2500) {
        NH.Scoring.add(C.SCORE_SKILL_SHOT, 'SKILL SHOT +2000');
      }
      game.skillShotPending = false;
    });
  }

  function collideTargets(ball) {
    NH.Table.TARGETS.forEach(function (tg) {
      if (tg.down) return;
      var hit = NH.Physics.collideRect(ball, tg.x, tg.y, tg.w, tg.h, 0.55);
      if (!hit) return;
      tg.down = true;
      NH.Audio.target();
      NH.Scoring.add(C.SCORE_TARGET, 'CONTAINER +500');
      if (game.skillShotPending) game.skillShotPending = false;
      if (NH.Table.allTargetsDown()) {
        NH.Scoring.add(C.SCORE_TARGETS_ALL, 'SEMUA KONTAINER +2500');
        NH.Scoring.raiseMultiplier('KONTAINER');
        NH.Table.resetTargets();
        NH.Audio.targetsAll();
      }
    });
  }

  // --- Update ---

  function update(dt) {
    NH.Flippers.update(dt);
    NH.Scoring.tick(dt);
    NH.Table.tickLights(dt);

    // Isi daya plunger saat spasi ditahan.
    if (game.charging && game.state === 'playing' && !game.inPlay) {
      var elapsed = performance.now() - game.chargeStart;
      game.plungerCharge = Math.min(1, elapsed / C.LAUNCH_CHARGE_MS);
    }

    if (game.state !== 'playing' || !game.ball) return;
    if (!game.inPlay) return; // bola diam di plunger

    var ball = game.ball;

    // Substep: bagi langkah fisika agar bola cepat tidak menembus dinding.
    var speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    var sub = Math.max(1, Math.min(8, Math.ceil(speed * dt / (ball.r * 0.6))));
    var sdt = dt / sub;
    var i;
    for (i = 0; i < sub; i++) {
      NH.Physics.step(ball, sdt);
      collideWalls(ball);
      collideBumpers(ball);
      collideSlingshots(ball);
      collideRamps(ball);
      collideTargets(ball);
      NH.Flippers.collide(ball);
      // Pengaman: jaga bola tetap di dalam meja.
      if (ball.x < 20 + ball.r) { ball.x = 20 + ball.r; if (ball.vx < 0) ball.vx = -ball.vx * 0.5; }
      if (ball.x > 460 - ball.r) { ball.x = 460 - ball.r; if (ball.vx > 0) ball.vx = -ball.vx * 0.5; }
      if (ball.y < 42 + ball.r) { ball.y = 42 + ball.r; if (ball.vy < 0) ball.vy = -ball.vy * 0.5; }
      if (ball.y > C.DRAIN_Y) break;
    }

    // Jejak bola untuk render (5 posisi terakhir).
    game.ballTrail.push({ x: ball.x, y: ball.y });
    if (game.ballTrail.length > 5) game.ballTrail.shift();

    // Bola kembali ke jalur plunger: pelan dekat lantai -> siap luncur lagi.
    var sp2 = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (ball.x > 425 && ball.y > 700 && sp2 < 40) {
      ball.x = C.PLUNGER_X; ball.y = 731; ball.vx = 0; ball.vy = 0;
      game.ballTrail = [];
      game.inPlay = false;
      game.plungerCharge = 0;
      game.charging = false;
      return;
    }

    // Anti-macet: bola nyaris diam > 1,5 detik saat inPlay -> beri sentakan.
    var sp3 = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (sp3 < 25) {
      game.stuckTime += dt;
      if (game.stuckTime > 1.5) {
        ball.vx += (Math.random() - 0.5) * 320;
        ball.vy -= 240;
        game.stuckTime = 0;
      }
    } else {
      game.stuckTime = 0;
    }

    // Drain.
    if (ball.y > C.DRAIN_Y) {
      onDrain();
    }
  }

  function render() {
    NH.Render.render(ctx, game);
  }

  function loop(ts) {
    var dt = game.lastTs ? (ts - game.lastTs) / 1000 : 0.016;
    game.lastTs = ts;
    if (dt > 1 / 30) dt = 1 / 30; // clamp frame lambat
    if (dt > 0) update(dt);
    render();
    game.frames += 1;
    requestAnimationFrame(loop);
  }

  // --- Input ---

  function onInputEvent(name) {
    if (name === 'flipperLDown') {
      NH.Flippers.setActive('L', true);
      NH.Audio.flipper();
    } else if (name === 'flipperLUp') {
      NH.Flippers.setActive('L', false);
    } else if (name === 'flipperRDown') {
      NH.Flippers.setActive('R', true);
      NH.Audio.flipper();
    } else if (name === 'flipperRUp') {
      NH.Flippers.setActive('R', false);
    } else if (name === 'spaceDown') {
      if (game.state === 'menu' || game.state === 'gameover') {
        startGame();
      } else if (game.state === 'playing' && !game.inPlay && !game.charging) {
        game.charging = true;
        game.chargeStart = performance.now();
        NH.Audio.ensure();
      }
    } else if (name === 'spaceUp') {
      if (game.charging) {
        launchBall();
      }
    }
  }

  function init() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    NH.Input.attach(canvas, onInputEvent);
    spawnBallAtPlunger();
    requestAnimationFrame(loop);
  }

  // API untuk tes otomatis (dipakai validasi headless).
  function debugState() {
    return {
      state: game.state,
      score: NH.Scoring.S.score,
      multiplier: NH.Scoring.multiplier(),
      combo: NH.Scoring.S.combo,
      ballsLeft: NH.Scoring.S.ballsLeft,
      ball: game.ball ? { x: Math.round(game.ball.x), y: Math.round(game.ball.y), vx: Math.round(game.ball.vx), vy: Math.round(game.ball.vy) } : null,
      inPlay: game.inPlay,
      frames: game.frames
    };
  }

  function debugLaunch(power) {
    if (game.state !== 'playing') startGame();
    if (!game.ball) spawnBallAtPlunger();
    game.plungerCharge = (power === undefined) ? 1 : power;
    game.charging = false;
    launchBall();
  }

  function debugFlipper(side, on) {
    NH.Flippers.setActive(side, on);
  }

  return {
    game: game,
    init: init,
    startGame: startGame,
    debugState: debugState,
    debugLaunch: debugLaunch,
    debugFlipper: debugFlipper
  };
})();

window.addEventListener('DOMContentLoaded', function () {
  NH.Main.init();
});

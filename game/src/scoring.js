// NEON HARBOR — scoring.js
// Skor tiga lapis: (1) reaktif — bumper/slingshot +100; (2) bidik — ramp dan
// kontainer menaikkan multiplier x1 -> x2 -> x3 -> x5; (3) skill — COMBO
// berurutan dan ball-save 5 detik sesudah launch. Semua angka dari config.js.
var NH = window.NH || (window.NH = {});

NH.Scoring = (function () {
  var C = NH.CONFIG;

  var S = {
    score: 0,
    multIndex: 0,        // 0 -> x1, 1 -> x2, 2 -> x3, 3 -> x5
    combo: 0,            // pukulan ber-skor berurutan
    comboTimer: 0,       // ms tersisa; habis -> combo reset
    ballsLeft: C.BALLS_PER_GAME,
    ballSaveUntil: 0,    // timestamp ms; 0 = ball-save tidak aktif
    lastEvent: '',        // teks event terakhir untuk HUD
    lastEventAt: 0,
    maxScoreOneBall: 0,  // skor tertinggi dalam satu bola (terukur)
    ballStartScore: 0
  };

  function multiplier() {
    return C.MULTIPLIERS[S.multIndex];
  }

  function now() { return performance.now(); }

  function flashEvent(text) {
    S.lastEvent = text;
    S.lastEventAt = now();
  }

  // Tambah skor: base x multiplier. Tiap pukulan ber-skor menaikkan combo;
  // tiap kelipatan COMBO_BONUS_EVERY memberi bonus combo.
  function add(base, label) {
    var pts = base * multiplier();
    S.score += pts;
    S.combo += 1;
    S.comboTimer = C.COMBO_WINDOW_MS;
    if (label) flashEvent(label + ' +' + pts.toLocaleString('en-US'));
    if (S.combo > 0 && S.combo % C.COMBO_BONUS_EVERY === 0) {
      var bonus = C.COMBO_BONUS * multiplier();
      S.score += bonus;
      flashEvent('COMBO x' + S.combo + ' BONUS +' + bonus.toLocaleString('en-US'));
    }
    return pts;
  }

  // Naikkan multiplier satu tingkat (x1->x2->x3->x5). Kembalikan level baru.
  function raiseMultiplier(reason) {
    if (S.multIndex < C.MULTIPLIERS.length - 1) {
      S.multIndex += 1;
      flashEvent(reason + ' — MULTIPLIER x' + multiplier());
    } else {
      flashEvent(reason + ' — MULTIPLIER SUDAH x5');
    }
    return multiplier();
  }

  function resetMultiplier() { S.multIndex = 0; }
  function resetCombo() { S.combo = 0; S.comboTimer = 0; }

  // Dipanggil tiap frame (dt detik): combo timer menipis sampai habis.
  function tick(dt) {
    if (S.comboTimer > 0) {
      S.comboTimer -= dt * 1000;
      if (S.comboTimer <= 0) resetCombo();
    }
  }

  // Ball-save aktif selama BALL_SAVE_MS sesudah launch.
  function armBallSave() {
    S.ballSaveUntil = now() + C.BALL_SAVE_MS;
  }

  function ballSaveActive() {
    return now() < S.ballSaveUntil;
  }

  function ballSaveSecondsLeft() {
    return Math.max(0, (S.ballSaveUntil - now()) / 1000);
  }

  function startBall() {
    S.ballStartScore = S.score;
    S.combo = 0;
    S.comboTimer = 0;
    resetMultiplier();
    armBallSave();
  }

  function endBall() {
    var gained = S.score - S.ballStartScore;
    if (gained > S.maxScoreOneBall) S.maxScoreOneBall = gained;
  }

  // Bola drain. Kembalikan 'saved' | 'lost' | 'gameover'.
  function onDrain() {
    if (ballSaveActive()) {
      flashEvent('BALL SAVE!');
      return 'saved';
    }
    endBall();
    S.ballsLeft -= 1;
    resetCombo();
    resetMultiplier();
    if (S.ballsLeft <= 0) return 'gameover';
    return 'lost';
  }

  function resetGame() {
    S.score = 0;
    S.multIndex = 0;
    S.combo = 0;
    S.comboTimer = 0;
    S.ballsLeft = C.BALLS_PER_GAME;
    S.ballSaveUntil = 0;
    S.lastEvent = '';
    S.maxScoreOneBall = 0;
    S.ballStartScore = 0;
  }

  return {
    S: S,
    multiplier: multiplier,
    add: add,
    raiseMultiplier: raiseMultiplier,
    resetMultiplier: resetMultiplier,
    resetCombo: resetCombo,
    tick: tick,
    armBallSave: armBallSave,
    ballSaveActive: ballSaveActive,
    ballSaveSecondsLeft: ballSaveSecondsLeft,
    startBall: startBall,
    endBall: endBall,
    onDrain: onDrain,
    resetGame: resetGame,
    flashEvent: flashEvent
  };
})();

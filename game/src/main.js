// NEON HARBOR — main.js
// Loop game, state (menu / playing / gameover), launch plunger,
// drain & ball-save, dan API tes (window.NH) untuk bot headless.
const G = {
  state: 'menu',
  time: 0,
  ball: null,      // bola utama (balls[0]) — kompatibel API lama
  balls: [],       // semua bola di meja (1 normal, 2 saat multiball)
  flippers: null,
  score: null,
  audio: AudioSys,
  trail: [],
  launchPower: 0,
  drained: false,
  raf: 0,
  lastT: 0,
};

function resetBallToPlunger() {
  G.balls = [makeBall(CFG.LANE_BALL_X, CFG.LANE_BALL_Y)];
  G.ball = G.balls[0];
  G.ball.inPlunger = true;
  G.trail = [];
  G.launchPower = 0;
}

// Multiball: bola tambahan jatuh dari atas meja ke playfield sampai
// jumlah bola = MULTIBALL_BALLS (3). Dipanggil dari tick saat skor meminta.
function startMultiball() {
  if (G.balls.length >= CFG.MULTIBALL_BALLS || G.state !== 'playing') return;
  // Luncurkan bola tambahan satu per satu (dipanggil ulang tiap frame
  // sampai penuh bila perlu); tiap bola jatuh dari atas dengan arah beda.
  const spots = [
    { x: 210, y: 130, vx: -60, vy: 120 },
    { x: 270, y: 130, vx: 60, vy: 120 },
  ];
  while (G.balls.length < CFG.MULTIBALL_BALLS) {
    const s = spots[G.balls.length - 1];
    const nb = makeBall(s.x, s.y);
    nb.inPlunger = false;
    nb.vx = s.vx;
    nb.vy = s.vy;
    G.balls.push(nb);
  }
  G.score.beginMultiball();
  G.score.floaters.push({ x: 240, y: 260, txt: 'MULTIBALL!', t: 1.6 });
  if (G.audio) G.audio.ramp();
}

function startGame() {
  G.score = newScore();
  resetLights();
  resetTargets();
  resetKickback();
  resetBallToPlunger();
  G.state = 'playing';
  G.drained = false;
  G.bossActive = false;
  G.bossHP = 100;
  G.bossPhase = 1;
  G.chapter = null;
  G.accent = null;
  G.lockLit = false;
}

function initGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  G.canvas = canvas;
  G.ctx = ctx;
  G.flippers = makeFlippers();
  G.score = newScore();
  resetBallToPlunger();
  attachInput(canvas);
  // API untuk bot / tes headless.
  window.NH = {
    G: G, CFG: CFG, TABLE: TABLE, Input: Input,
    state: function () {
      const b = G.ball;
      const b2 = G.balls.length > 1 ? G.balls[1] : null;
      return {
        state: G.state,
        score: G.score.score,
        mult: G.score.mult(),
        combo: G.score.combo,
        bestCombo: G.score.bestCombo,
        ballsLeft: G.score.ballsLeft,
        ballNo: G.score.ballNo,
        jackpotBurstT: G.score.jackpotBurstT,
        skillDone: G.score.skillDone,
        ballSaveT: Math.max(0, G.score.ballSaveT),
        maxOneBall: G.score.maxOneBall,
        ballX: b ? b.x : 0, ballY: b ? b.y : 0,
        ballVX: b ? b.vx : 0, ballVY: b ? b.vy : 0,
        inPlunger: b ? !!b.inPlunger : false,
        balls: G.balls.length,
        ball2X: b2 ? b2.x : 0, ball2Y: b2 ? b2.y : 0,
        ball3X: G.balls.length > 2 ? G.balls[2].x : 0,
        ball3Y: G.balls.length > 2 ? G.balls[2].y : 0,
        multiball: !!G.score.multiball,
        multiballCount: G.score.multiballCount,
        jackpot: G.score.jackpot,
        // CARGO VAULT (ronde 7 Tier 2).
        vaultPot: G.score.vaultPot,
        vaultRisk: G.score.vaultRisk(),
        vaultBankedT: G.score.vaultBankedT,
        vaultBanked: G.score.totals.vaultBanked,
        vaultBanks: G.score.vaultBanks,
        // HAWKER MULTIBALL (ronde 7 Tier 3).
        hawkerCount: G.score.hawkerCount,
        hawkerBurstT: G.score.hawkerBurstT,
        // Extra ball + spinner.
        extraBalls: G.score.extraBalls,
        spinnerHits: G.score.spinnerHits,
        spinnerSpin: TABLE.spinner.spin,
        // Quests + wizard (missions.js) — 5 misi bernama.
        quests: G.score.missions ? {
          beacon: { count: G.score.missions.quests.beacon.count, target: 3, done: G.score.missions.quests.beacon.done },
          cargo: { count: G.score.missions.quests.cargo.count, target: 5, done: G.score.missions.quests.cargo.done },
          storm: { count: G.score.missions.quests.storm.count, target: 2, done: G.score.missions.quests.storm.done },
          kraken: { count: G.score.missions.quests.kraken.count, target: 10, done: G.score.missions.quests.kraken.done },
          anchor: { count: G.score.missions.quests.anchor.count, target: 1, done: G.score.missions.quests.anchor.done },
        } : null,
        wizard: !!(G.score.missions && G.score.missions.wizard),
        wizardT: G.score.missions ? Math.max(0, G.score.missions.wizardT) : 0,
        wizardCount: G.score.missions ? G.score.missions.wizardCount : 0,
        grandJackpotPaid: !!G.score.grandJackpotPaid,
        kickbackBurstT: G.score.kickbackBurstT,
        kickbackL: !!TABLE.kickback.left,
        kickbackR: !!TABLE.kickback.right,
        bossActive: !!G.bossActive,
        bossHP: G.bossHP || 0,
        bossPhase: G.bossPhase || 1,
        chapter: G.chapter || null,
        accent: G.accent || null,
        inlanesLit: G.score.inlanesLit,
        drainTally: G.score.drainTally,
      };
    },
    setFlipper: setFlipper,
    launch: function (power) {
      if (G.ball && G.ball.inPlunger && G.state === 'playing') {
        doLaunch(Math.max(0.35, Math.min(1, power || 1)));
      }
    },
  };
  G.lastT = performance.now();
  const loop = function (t) {
    const dt = Math.max(0.001, Math.min(1 / 30, (t - G.lastT) / 1000));
    G.lastT = t;
    tick(dt);
    drawScene(ctx, G);
    endFrameInput();
    G.raf = requestAnimationFrame(loop);
  };
  G.raf = requestAnimationFrame(loop);
}

function doLaunch(power) {
  const b = G.ball;
  if (!b) return;
  b.inPlunger = false;
  b.vx = -30;
  b.vy = CFG.LAUNCH_MAX_VY * power;
  G.score.onLaunch();
  if (G.audio) G.audio.launch();
}

// Bola jatuh kembali ke lane & nyaris diam -> bisa launch lagi.
function maybeReplunger() {
  const b = G.ball;
  if (!b || b.inPlunger || G.state !== 'playing') return;
  const sp = Math.hypot(b.vx, b.vy);
  if (b.x > CFG.LANE_X0 && b.y > 690 && sp < 40) {
    b.x = CFG.LANE_BALL_X; b.y = CFG.LANE_BALL_Y;
    b.vx = 0; b.vy = 0;
    b.inPlunger = true;
    b.stuckT = 0;
  }
}

function handleDrain() {
  G.drained = false;
  // Ronde 7: tangkap END MULTIPLIER sebelum onDrain me-reset-nya —
  // Final Bonus Breakdown dikali pengali akhir ini (hingga x8).
  const endMult = G.score.mult();
  const res = G.score.onDrain();
  if (res === 'over') {
    G.score.finalizeBonus(endMult, G.bossActive, G.bossPhase);
  }
  if (res === 'saved') {
    if (G.audio) G.audio.saved();
    resetBallToPlunger();
    return;
  }
  if (G.audio) G.audio.drain();
  if (res === 'over') {
    if (G.audio) G.audio.over();
    G.state = 'gameover';
    return;
  }
  resetBallToPlunger();
}

function tick(dt) {
  // G.frozen: bekukan simulasi (pose/screenshot) — render tetap jalan,
  // bola tidak jatuh/drain saat screenshot diambil.
  if (G.frozen) return;
  G.time += dt;
  if (G.state === 'menu') {
    // Bola demo diam di flipper kiri (menarik untuk screenshot).
    if (Input.startPressed) startGame();
    updateFlippers(G.flippers, dt, Input);
    return;
  }
  if (G.state === 'gameover') {
    if (Input.startPressed) {
      G.state = 'menu';
      G.score = newScore();
      resetBallToPlunger();
    }
    return;
  }
  // --- playing ---
  updateFlippers(G.flippers, dt, Input);
  // Charge launch saat Space ditahan & bola di plunger.
  const b = G.ball;
  if (b && b.inPlunger) {
    if (Input.launchHeld) {
      G.launchPower = Math.min(1, G.launchPower + dt / CFG.LAUNCH_CHARGE_T);
    }
    if (Input.launchReleased) {
      const p = G.launchPower > 0.05 ? G.launchPower : 1;
      G.launchPower = 0;
      doLaunch(p);
    }
  } else {
    G.launchPower = 0;
  }
  if (b && !b.inPlunger) {
    stepPhysics(G, dt);
  }
  G.score.tick(dt);
  decayFlashes(dt);
  // NEON lengkap meminta multiball -> luncurkan bola kedua.
  if (G.score.multiballPending) {
    G.score.multiballPending = false;
    startMultiball();
  }
  // Multiball berakhir saat tinggal 1 bola di meja.
  if (G.score.multiball && G.balls.length < 2) {
    G.score.endMultiball();
  }
  maybeReplunger();
  if (G.drained) handleDrain();
}

// Boot saat DOM siap.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

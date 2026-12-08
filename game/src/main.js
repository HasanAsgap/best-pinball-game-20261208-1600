// NEON HARBOR — main.js
// Loop game, state (menu / playing / gameover), launch plunger,
// drain & ball-save, dan API tes (window.NH) untuk bot headless.
const G = {
  state: 'menu',
  time: 0,
  ball: null,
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
  G.ball = makeBall(CFG.LANE_BALL_X, CFG.LANE_BALL_Y);
  G.ball.inPlunger = true;
  G.trail = [];
  G.launchPower = 0;
}

function startGame() {
  G.score = newScore();
  resetLights();
  resetTargets();
  resetBallToPlunger();
  G.state = 'playing';
  G.drained = false;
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
      return {
        state: G.state,
        score: G.score.score,
        mult: G.score.mult(),
        combo: G.score.combo,
        bestCombo: G.score.bestCombo,
        ballsLeft: G.score.ballsLeft,
        ballSaveT: Math.max(0, G.score.ballSaveT),
        maxOneBall: G.score.maxOneBall,
        ballX: b ? b.x : 0, ballY: b ? b.y : 0,
        ballVX: b ? b.vx : 0, ballVY: b ? b.vy : 0,
        inPlunger: b ? !!b.inPlunger : false,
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
  const res = G.score.onDrain();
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
  maybeReplunger();
  if (G.drained) handleDrain();
}

// Boot saat DOM siap.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

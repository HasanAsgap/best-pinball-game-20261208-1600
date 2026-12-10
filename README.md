[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/HasanAsgap/best-pinball-game-20261208-1600/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/HasanAsgap/best-pinball-game-20261208-1600/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600)

# NEON HARBOR — Neon Harbor Pinball

Original 2D pinball for the make.fun contest **best-pinball-game-20261208-1600**.
Vanilla Canvas 2D, no libraries and no external assets — all art is drawn
in code, all sounds are synthesized with WebAudio.

## How to play

- **Z** / **←** — left flipper · **X** / **→** — right flipper
- **SPACE** hold = charge the plunger, release = launch the ball
- Click left/right side of the screen = flipper · click the plunger area = charge

## Table rules — one table, six scoring layers

1. **Reactive:** 3 pop bumpers +100 per hit, 2 slingshots +1,500 per hit,
   lamps light up.
2. **Aimed:** LIGHTHOUSE ramp +1000, SKILL SHOT ramp +1000, 5 containers
   +500 each (all five down: multiplier up) — completing a layer raises the
   multiplier x1 → x2 → x4 → x6 → x8, with multiplier step lamps on the table.
3. **Skill:** consecutive COMBO (+1000 every 5 combo), 12-second ball-save
   after launch, skill shot +2000 when the right ramp is the first hit.
   Inlanes above the flippers +100 each; both lit = +500 INLANES BONUS.
4. **Spinner:** spinning wheel in the lower mid-table — +100 per spin,
   +500 bonus every 10 spins; the ball gets a tangential kick along the spin.
5. **Multiball:** complete the NEON lanes (N+E+O+N+S) → MULTIBALL, 3 balls
   (+2500); each bumper during multiball raises the jackpot (+250), and the
   LIGHTHOUSE ramp pays the jackpot (starts at 5000). The S lane is the
   dedicated skill-shot lane: hitting it right after launch pays +2000.
6. **Quests + Wizard:** 5 named quests — BEACON (LIGHTHOUSE ramp 3x),
   CARGO (drop all 5 containers), STORM (complete NEON lanes 2x), KRAKEN
   (spin the spinner 10x), ANCHOR (hit all 3 bumpers). Each quest pays
   +5000. Completing all five starts WIZARD MODE "HARBOUR LIGHT" for
   30 seconds: ALL scores doubled (x2) + 1 EXTRA BALL (max 3 per game).
   During the wizard, the LIGHTHOUSE ramp pays the KRAKEN GRAND JACKPOT of
   750,000 (once per wizard). When a ball drains, the game-over screen
   shows the last ball's bonus breakdown (quests / jackpot / combo /
   multiball).

3 balls per game (plus extra balls earned in wizard mode). The ABYSSAL
KRAKEN BOSS guards the lower mid-table (HP bar, animated eyes, pulsing
core, 4 neon tentacles); outlane KICKBACK laser shields save a drained
ball for +25,000 (recharged by lighting both inlanes or a skill shot);
the ANCHOR SAVE POST ring lights above the drain during ball-save and
multiball. PIER 1 night-market stalls (SATE / KOPI / SEAFOOD) and the
PIER 2 cargo crane fill the table sides.

## Run locally

```
cd game
python3 -m http.server 8080
# open http://127.0.0.1:8080/index.html
```

Built by **HASAN ASGAP** (aldyfitry67@gmail.com), MIT license.

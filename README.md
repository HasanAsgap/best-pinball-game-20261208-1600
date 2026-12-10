[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/HasanAsgap/best-pinball-game-20261208-1600/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/HasanAsgap/best-pinball-game-20261208-1600/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600)

# NEON HARBOR — Dermaga Neon

Pinball 2D orisinil untuk lomba make.fun **best-pinball-game-20261208-1600**.
Vanilla canvas 2D, tanpa library dan tanpa aset eksternal — semua art digambar
di kode, semua suara disynth WebAudio.

## Cara main

- **Z** / **←** — flipper kiri · **/** / **→** — flipper kanan
- **SPASI** tahan = isi daya plunger, lepas = luncurkan bola
- Klik kiri/kanan layar = flipper · klik area plunger = isi daya

## Aturan meja — satu meja, tiga lapis skor

1. **Reaktif:** 3 pop bumper + 2 slingshot, tiap pukulan +100, lampu menyala.
2. **Bidik:** ramp LIGHTHOUSE +1000, ramp SKILL SHOT +1000, 3 kontainer
   +500 (ketiganya jatuh: bonus +2500) — menyelesaikan lapis ini menaikkan
   multiplier x1 → x2 → x3 → x5, dengan lampu tangga multiplier di meja.
3. **Skill:** COMBO berurutan (bonus +1000 tiap 5 combo), ball-save 12 detik
   sesudah launch, skill shot +2000 bila ramp kanan jadi pukulan pertama.
4. **Multiball:** lengkapi NEO lanes (N+E+O) → MULTIBALL 2 bola (+2500);
   tiap bumper saat multiball menaikkan jackpot (+250), ramp LIGHTHOUSE
   membayar jackpot (mulai 5000).
5. **Quests + Wizard:** 3 misi bernama — BEACON (ramp LIGHTHOUSE 3x),
   CARGO (jatuhkan 3 kontainer), STORM (lengkapi NEO lanes 2x). Tiap quest
   selesai +5000. Ketiganya selesai → WIZARD MODE "HARBOUR LIGHT" 30 detik:
   SEMUA skor digandakan (x2). Saat bola drain, layar game over menampilkan
   breakdown bonus bola terakhir (quest / jackpot / combo / multiball).

3 bola per game. Skor maksimum teoretis per bola di atas 50.000.

## Jalankan lokal

```
cd game
python3 -m http.server 8080
# buka http://127.0.0.1:8080/index.html
```

Dibuat oleh **HASAN ASGAP** (aldyfitry67@gmail.com), lisensi MIT.

// NEON HARBOR — scoring.js
// Skor tiga lapis yang saling mengunci:
//  Lapisan 1 (reaktif): bumper & slingshot +100.
//  Lapisan 2 (bidik): ramp +1000, kontainer +500; menyelesaikan satu
//  lapis (kedua ramp, atau ketiga kontainer) menaikkan multiplier.
//  Lapisan 3 (skill): ball-save 12 detik, combo berurutan, skill shot.
//  Lapisan 4 (quest): 3 misi bernama (BEACON / CARGO / STORM); ketiganya
//  selesai menyalakan WIZARD MODE "HARBOUR LIGHT" 30 detik, semua skor x2,
//  plus 1 EXTRA BALL (maks 3 per game).
//  Lapisan 5 (spinner): roda putar +100 per putaran, bonus +500 tiap 10 putaran.
//  Multiball: 3 bola; LIGHTHOUSE membayar jackpot.
// Multiplier: x1 -> x2 -> x4 -> x6 -> x8. Lampu tangga di TABLE mengikuti.
function newScore() {
  const S = {
    score: 0,
    multIdx: 0,
    combo: 0,
    bestCombo: 0,
    ballsLeft: CFG.BALLS_PER_GAME,
    // Nomor bola saat ini (1..3): naik saat satu bola hilang di drain,
    // TIDAK berubah saat extra ball (jadi HUD tidak pernah menunjukkan BALL 4).
    ballNo: 1,
    jackpotBurstT: 0, // detik tersisa banner GRAND JACKPOT besar di tengah meja
    kickbackBurstT: 0, // detik tersisa banner KICKBACK SAVE! besar di tengah meja
    wizardBurstT: 0, // detik tersisa banner WIZARD MODE di tengah meja (ronde 7: ganti floater pill yang menabrak ramp)
    hawkerCount: 0, // jumlah HAWKER MULTIBALL dalam game ini (ronde 7 Tier 3)
    hawkerBurstT: 0, // detik tersisa banner HAWKER MULTIBALL! di tengah meja
    // Total game (ronde 7, Final Bonus Breakdown): hitungan mentah satu game
    // penuh — TIDAK mengubah nilai skor mid-game (hanya dibaca saat game over).
    totals: { containers: 0, laneHits: 0, laneCompletions: 0, ramps: 0, vaultBanked: 0 },
    finalBonus: 0,      // bonus akhir game (0 sampai game over)
    finalBreakdown: null, // rincian bonus akhir (diisi finalizeBonus saat game over)
    // CARGO VAULT (ronde 7 Tier 2): side-ledger bank-or-carry. vaultPot
    // BUKAN bagian dari S.score (nilai paralel); baru jadi skor saat di-BANK
    // via crane scoop (craneScoop). Drain sebelum bank = pot hangus, kecuali
    // quest ANCHOR selesai (pot carry ke bola berikutnya).
    vaultPot: 0,        // pot belum di-bank (paralel, bukan skor)
    vaultBanks: 0,      // jumlah bank dalam game ini
    vaultBankedT: 0,    // detik tersisa banner VAULT BANKED! di tengah meja
    vaultBankedLast: 0, // payout bank terakhir (untuk banner)
    ballSaveT: 0,
    launchT: 99,
    skillDone: false,
    rampL: false,
    rampR: false,
    oneBall: 0,
    maxOneBall: 0,
    lastGain: 0,
    lastWhy: '',
    floaters: [],   // teks skor melayang {x,y,txt,t}
    // Multiball: NEON lengkap menyalakan mode 3 bola; LIGHTHOUSE membayar jackpot.
    multiball: false,
    multiballPending: false,
    multiballCount: 0,
    jackpot: CFG.PTS.jackpot,
    // Extra ball: wizard memberi 1 bola tambahan (maks EXTRA_BALL_MAX/game).
    extraBalls: 0,
    // Spinner: hitungan putaran (tiap 10 putaran = bonus +500).
    spinnerHits: 0,
    // Grand jackpot: LIGHTHOUSE saat wizard membayar 750.000 (sekali per wizard).
    grandJackpotPaid: false,
    // Inlanes: kedua inlane menyala = bonus +500.
    inlanesLit: 0,
    // Quests + wizard (missions.js) — progres satu game penuh.
    missions: null,
    // Bonus tally per bola (untuk breakdown saat drain / game over).
    tally: { quest: 0, jackpot: 0, combo: 0, multiball: 0 },
    drainTally: { quest: 0, jackpot: 0, combo: 0, multiball: 0 },
  };
  S.mult = function () { return CFG.MULT_STEPS[S.multIdx]; };
  S.add = function (base, why, x, y) {
    // Wizard HARBOUR LIGHT menggandakan SEMUA skor (x2) di atas multiplier.
    const g = base * S.mult() * (S.missions ? S.missions.mult() : 1);
    S.score += g;
    S.oneBall += g;
    S.lastGain = g;
    S.lastWhy = why;
    if (typeof x === 'number') S.floaters.push({ x: x, y: y, txt: '+' + g, t: 0.9 });
    return g;
  };
  S.bumpCombo = function () {
    S.combo += 1;
    if (S.combo > S.bestCombo) S.bestCombo = S.combo;
    if (S.combo % 5 === 0) {
      S.add(CFG.PTS.comboBonus, 'COMBO x' + S.combo, 240, 360);
      S.tally.combo += CFG.PTS.comboBonus;
    }
  };
  // CARGO VAULT: tambah nilai paralel ke pot (BUKAN skor). Dipanggil tiap
  // hit scoring dengan nilai dasar x VAULT_ACCRUAL_X. Tidak menyentuh
  // S.score / S.oneBall / S.lastGain — 19 tes headless tidak terpengaruh.
  S.vaultAdd = function (base) {
    S.vaultPot += base * CFG.VAULT_ACCRUAL_X;
  };
  // Risk multiplier vault: 1 + jumlah quest yang sedang selesai (maks 4x).
  // 0 quest -> 1x, 1 -> 2x, 2 -> 3x, 3+ -> 4x (wizard = 4x).
  S.vaultRisk = function () {
    let done = 0;
    if (S.missions && S.missions.quests) {
      const qs = S.missions.quests;
      for (const k in qs) if (qs[k] && qs[k].done) done++;
    }
    return 1 + Math.min(3, done);
  };
  // PIER 2 CRANE scoop: BANK pot x risk ke skor (FLAT, tanpa pengali game
  // maupun wizard — seperti kickback +25.000 dan grand jackpot 750.000 —
  // supaya angkanya eksak dan tidak berinteraksi dengan 19 tes).
  // Hanya bila pot >= VAULT_MIN_BANK. Kembalikan true bila bank terjadi.
  S.craneScoop = function () {
    if (S.vaultPot < CFG.VAULT_MIN_BANK) return false;
    const risk = S.vaultRisk();
    const payout = S.vaultPot * risk;
    S.totals.vaultBanked += payout;
    S.vaultBanks += 1;
    S.vaultBankedLast = payout;
    S.vaultBankedT = 2.5;
    S.score += payout;
    S.oneBall += payout;
    S.lastGain = payout;
    S.lastWhy = 'VAULT BANKED';
    S.vaultPot = 0;
    return true;
  };
  S.bumperHit = function (i) {
    const bp = TABLE.bumpers[i];
    S.add(CFG.PTS.bumper, 'BUMPER', bp.x, bp.y - 26);
    S.bumpCombo();
    S.vaultAdd(CFG.PTS.bumper); // ronde 7 Tier 2: paralel ke vault pot
    // Quest ANCHOR: pukul ketiga bumper (A / B / ANCHOR).
    if (S.missions) S.missions.bumper(bp.label);
    // Saat multiball, tiap bumper menaikkan jackpot.
    if (S.multiball) S.jackpot += CFG.PTS.jackpotBump;
  };
  S.slingHit = function (side) {
    const sl = side === 'L' ? TABLE.slings[0] : TABLE.slings[1];
    S.add(CFG.PTS.sling, 'SLING', (sl.x1 + sl.x2) / 2, (sl.y1 + sl.y2) / 2 - 14);
    S.bumpCombo();
    S.vaultAdd(CFG.PTS.sling); // ronde 7 Tier 2: paralel ke vault pot
  };
  // Spinner: +100 per putaran; tiap 10 putaran bonus +500.
  S.spinnerHit = function () {
    S.add(CFG.PTS.spinner, 'SPINNER', TABLE.spinner.x, TABLE.spinner.y - 30);
    S.bumpCombo();
    S.vaultAdd(CFG.PTS.spinner); // ronde 7 Tier 2: paralel ke vault pot
    S.spinnerHits += 1;
    // Quest KRAKEN: putar spinner 10x.
    if (S.missions) S.missions.progress('kraken');
    if (S.spinnerHits % 10 === 0) {
      S.add(CFG.PTS.spinnerBonus, 'SPINNER BONUS!', TABLE.spinner.x, TABLE.spinner.y - 46);
      S.vaultAdd(CFG.PTS.spinnerBonus);
      S.floaters.push({ x: 240, y: 470, txt: 'SPINNER BONUS +500', t: 1.6 });
    }
  };
  // KICKBACK SAVE: bola masuk outlane saat shield aktif -> +25.000 flat
  // (tanpa pengali supaya angkanya persis), banner besar, shield terpakai.
  // Dipanggil physics.js; bola sudah ditendang ke atas oleh physics.
  S.kickbackSave = function (side) {
    if (side === 'L' && !TABLE.kickback.left) return false;
    if (side === 'R' && !TABLE.kickback.right) return false;
    if (side === 'L') TABLE.kickback.left = false; else TABLE.kickback.right = false;
    S.kickbackBurstT = 2.0;
    S.score += CFG.PTS.kickbackSave;
    S.oneBall += CFG.PTS.kickbackSave;
    S.lastGain = CFG.PTS.kickbackSave;
    S.lastWhy = 'KICKBACK SAVE';
    S.floaters.push({ x: 240, y: 420, txt: 'KICKBACK SAVE! +25,000', t: 2.0 });
    return true;
  };
  // Isi ulang satu shield yang kosong (kiri dulu, lalu kanan).
  // Dipanggil saat kedua inlane menyala sekaligus, atau saat skill shot.
  S.rechargeKickback = function () {
    if (!TABLE.kickback.left) { TABLE.kickback.left = true; return true; }
    if (!TABLE.kickback.right) { TABLE.kickback.right = true; return true; }
    return false;
  };
  // Inlane: +100 per inlane menyala; keduanya menyala = bonus +500.
  S.inlaneHit = function (i) {
    const ln = TABLE.inlanes[i];
    S.add(CFG.PTS.inlane, 'INLANE', ln.x + ln.w / 2, ln.y - 12);
    S.bumpCombo();
    S.vaultAdd(CFG.PTS.inlane); // ronde 7 Tier 2: paralel ke vault pot
    S.inlanesLit += 1;
    if (S.inlanesLit >= TABLE.inlanes.length) {
      resetInlanes();
      S.inlanesLit = 0;
      S.add(CFG.PTS.inlaneBonus, 'INLANES BONUS!', 240, 640);
      S.vaultAdd(CFG.PTS.inlaneBonus);
      S.multUp();
      S.rechargeKickback();
    }
  };
  // Extra ball: +1 bola tersisa (maks EXTRA_BALL_MAX per game).
  // Dipanggil wizard saat 3 quest selesai. Kembalikan true bila diberi.
  S.awardExtraBall = function () {
    if (S.extraBalls >= CFG.EXTRA_BALL_MAX) return false;
    S.extraBalls += 1;
    S.ballsLeft += 1;
    S.floaters.push({ x: 240, y: 280, txt: 'EXTRA BALL!', t: 2.0 });
    return true;
  };
  S.rampHit = function (which) {
    const rp = CFG.RAMPS[which];
    S.add(CFG.PTS.ramp, which === 'left' ? 'LIGHTHOUSE' : 'SKILL SHOT',
      rp.x + rp.w / 2, rp.y + rp.h + 14);
    S.bumpCombo();
    S.totals.ramps += 1; // ronde 7: hitungan mentah untuk Final Bonus Breakdown
    S.vaultAdd(CFG.PTS.ramp); // ronde 7 Tier 2: paralel ke vault pot
    // Skill shot: ramp kanan dalam jendela sesudah launch.
    if (which === 'right' && !S.skillDone && S.launchT < CFG.SKILL_WINDOW_T) {
      S.skillDone = true;
      S.add(CFG.PTS.skillShot, 'SKILL SHOT!', rp.x + rp.w / 2, rp.y - 10);
      S.rechargeKickback();
    }
    // Jackpot: saat multiball, ramp LIGHTHOUSE membayar jackpot berjalan.
    if (which === 'left' && S.multiball) {
      const jp = S.jackpot;
      S.add(jp, 'JACKPOT!', rp.x + rp.w / 2, rp.y - 10);
      S.tally.jackpot += jp;
      S.jackpot = CFG.PTS.jackpot;
    }
    // GRAND JACKPOT 750.000: LIGHTHOUSE saat wizard aktif (sekali per wizard),
    // dibayar flat tanpa pengali supaya angkanya persis 750.000.
    if (which === 'left' && S.multiball && S.missions && S.missions.wizard && !S.grandJackpotPaid) {
      S.grandJackpotPaid = true;
      S.jackpotBurstT = 2.5;
      S.score += CFG.PTS.grandJackpot;
      S.oneBall += CFG.PTS.grandJackpot;
      S.lastGain = CFG.PTS.grandJackpot;
      S.lastWhy = 'GRAND JACKPOT';
      S.tally.jackpot += CFG.PTS.grandJackpot;
      // Ronde 7 Tier 2: floater 'GRAND JACKPOT +750,000!' DIHAPUS — banner
      // jackpot burst (jackpotBurstT, digambar drawHUD) sudah mengumumkan
      // hal yang sama; floater + banner = duplikasi dua +750,000! (Neon §1).
    }
    // Quest BEACON: ramp LIGHTHOUSE 3x.
    if (which === 'left' && S.missions) S.missions.progress('beacon');
    if (which === 'left') S.rampL = true; else S.rampR = true;
    if (S.rampL && S.rampR) {
      S.rampL = false; S.rampR = false;
      S.multUp();
    }
  };
  S.targetHit = function (i) {
    const t = TABLE.targets[i];
    S.add(CFG.PTS.target, 'CONTAINER ' + t.n, t.x + t.w / 2, t.y - 12);
    S.bumpCombo();
    S.totals.containers += 1; // ronde 7: hitungan mentah untuk Final Bonus Breakdown
    S.vaultAdd(CFG.PTS.target); // ronde 7 Tier 2: paralel ke vault pot
    // Quest CARGO: tiap kontainer yang jatuh = 1 progres (5 = selesai).
    if (S.missions) S.missions.progress('cargo');
    let down = 0;
    for (let k = 0; k < TABLE.targets.length; k++) if (TABLE.targets[k].down) down++;
    if (down >= TABLE.targets.length) {
      resetTargets();
      S.multUp();
    }
  };
  S.laneHit = function (i) {
    const ln = TABLE.lanes[i];
    S.add(CFG.PTS.lane, 'LANE ' + ln.label, ln.x + ln.w / 2, ln.y - 12);
    S.bumpCombo();
    S.totals.laneHits += 1; // ronde 7: hitungan mentah untuk Final Bonus Breakdown
    S.vaultAdd(CFG.PTS.lane); // ronde 7 Tier 2: paralel ke vault pot
    // Skill lane (S, ujung kanan): kena dalam jendela skill = skill shot.
    if (ln.skill && !S.skillDone && S.launchT < CFG.SKILL_WINDOW_T) {
      S.skillDone = true;
      S.add(CFG.PTS.skillShot, 'SKILL SHOT!', ln.x + ln.w / 2, ln.y - 10);
      S.rechargeKickback();
    }
    let lit = 0;
    for (let k = 0; k < TABLE.lanes.length; k++) if (TABLE.lanes[k].lit) lit++;
    if (lit >= TABLE.lanes.length) {
      resetLanes();
      S.add(CFG.PTS.laneBonus, 'NEON BONUS!', 240, 330);
      S.vaultAdd(CFG.PTS.laneBonus); // ronde 7 Tier 2: paralel ke vault pot
      S.totals.laneCompletions += 1; // ronde 7: hitungan mentah untuk Final Bonus Breakdown
      S.multUp();
      // NEON lengkap menyalakan MULTIBALL (bila belum aktif).
      S.requestMultiball();
      // Quest STORM: lengkapi NEON lanes (2x untuk satu quest).
      if (S.missions) S.missions.progress('storm');
    }
  };
  // Minta multiball: main.js melihat flag ini dan meluncurkan bola kedua.
  // Bonus start diberikan di sini (event skor); bola kedua lahir di main.js.
  S.requestMultiball = function () {
    if (S.multiball || S.multiballPending) return;
    S.multiballPending = true;
    S.add(CFG.PTS.multiballStart, 'MULTIBALL!', 240, 200);
    S.tally.multiball += CFG.PTS.multiballStart;
    S.floaters.push({ x: 240, y: 230, txt: CFG.MULTIBALL_BALLS + ' BALLS — LIGHTHOUSE PAYS JACKPOT', t: 1.8 });
  };
  // HAWKER MULTIBALL (ronde 7 Tier 3): PIER 1 3/3 (BEACON+CARGO+STORM)
  // memicu multiball 3-bola lewat jalur teruji yang sama
  // (requestMultiball -> main.js startMultiball) — hanya judul mode +
  // warna banner yang beda. Aditif: tidak mengubah base scoring.
  S.startHawker = function () {
    S.hawkerCount += 1;
    S.hawkerBurstT = 2.5;
    S.requestMultiball();
  };
  // Dipanggil main.js saat bola kedua resmi masuk meja.
  S.beginMultiball = function () {
    S.multiball = true;
    S.multiballPending = false;
    S.multiballCount += 1;
    S.jackpot = CFG.PTS.jackpot;
  };
  // Multiball berakhir saat tinggal 1 bola (atau bola habis / launch baru).
  S.endMultiball = function () {
    S.multiball = false;
    S.multiballPending = false;
    S.jackpot = CFG.PTS.jackpot;
  };
  S.multUp = function () {
    if (S.multIdx < CFG.MULT_STEPS.length - 1) {
      S.multIdx += 1;
      S.syncLights();
      S.floaters.push({ x: 240, y: 200, txt: 'MULTIPLIER x' + S.mult(), t: 1.4 });
    }
  };
  S.syncLights = function () {
    // Lampu x2 menyala bila mult>=2, x4 bila >=4, x6 bila >=6, x8 bila 8.
    const m = S.mult();
    TABLE.multLights[0].lit = m >= 2;
    TABLE.multLights[1].lit = m >= 4;
    TABLE.multLights[2].lit = m >= 6;
    TABLE.multLights[3].lit = m >= 8;
  };
  S.onLaunch = function () {
    S.ballSaveT = CFG.BALL_SAVE_T;
    S.launchT = 0;
    S.skillDone = false;
    S.oneBall = 0;
    S.multIdx = 0;
    S.rampL = false; S.rampR = false;
    S.syncLights();
    resetTargets();
    resetLanes();
    resetInlanes();
    S.inlanesLit = 0;
    S.endMultiball();
    // Tally bonus di-reset tiap bola; quest bertahan satu game penuh.
    S.tally = { quest: 0, jackpot: 0, combo: 0, multiball: 0 };
  };
  // Dipanggil saat bola masuk drain. Kembalikan 'saved' | 'lost' | 'over'.
  S.onDrain = function () {
    if (S.ballSaveT > 0) {
      S.ballSaveT = 0;
      S.floaters.push({ x: 240, y: 420, txt: 'BALL SAVED!', t: 1.4 });
      return 'saved';
    }
    if (S.oneBall > S.maxOneBall) S.maxOneBall = S.oneBall;
    // Simpan breakdown bonus bola ini untuk layar game over.
    S.drainTally = { quest: S.tally.quest, jackpot: S.tally.jackpot, combo: S.tally.combo, multiball: S.tally.multiball };
    S.tally = { quest: 0, jackpot: 0, combo: 0, multiball: 0 };
    S.combo = 0;
    S.ballsLeft -= 1;
    // Satu bola hilang -> nomor bola naik (maks 3; extra ball tidak menaikkan).
    if (S.ballNo < CFG.BALLS_PER_GAME) S.ballNo += 1;
    S.oneBall = 0;
    S.multIdx = 0;
    S.rampL = false; S.rampR = false;
    S.syncLights();
    resetTargets();
    resetLanes();
    resetInlanes();
    S.inlanesLit = 0;
    S.endMultiball();
    // CARGO VAULT (ronde 7 Tier 2): drain sebelum bank = pot HANGUS,
    // kecuali quest ANCHOR selesai (jangkar "menahan" kargo — pot carry
    // ke bola berikutnya). Hanya untuk drain 'lost' (bola hilang, game
    // lanjut); 'over' (game selesai) tidak relevan — pot yang belum
    // di-bank memang bernilai 0 di Final Bonus Breakdown.
    if (S.ballsLeft > 0 && !(S.missions && S.missions.quests && S.missions.quests.anchor && S.missions.quests.anchor.done)) {
      S.vaultPot = 0;
    }
    return S.ballsLeft <= 0 ? 'over' : 'lost';
  };
  // Final Bonus Breakdown (ronde 7): bonus akhir game ala pinball klasik —
  // dihitung dari hitungan mentah satu game penuh, dikali END MULTIPLIER,
  // lalu DITAMBAHKAN ke skor sekali saat game over. Murni aditif: tidak
  // mengubah satu pun nilai skor mid-game yang dikunci 19 tes headless
  // (semua hitungan mid-game tetap persis; bonus hanya muncul di 'over').
  // KRAKEN PHASES: grand jackpot dibayar = Kraken kalah = 3 fase;
  // bila tidak, fase yang sudah dilewati = bossPhase - 1 saat boss aktif.
  S.computeFinalBonus = function (endMult, bossActive, bossPhase) {
    const T = S.totals;
    const phases = S.grandJackpotPaid ? 3 : (bossActive ? Math.max(0, (bossPhase || 1) - 1) : 0);
    const lines = [
      { label: 'CONTAINERS', detail: T.containers + ' × 500', value: T.containers * CFG.PTS.target },
      { label: 'NEON LANES', detail: T.laneHits + ' × 100 + ' + T.laneCompletions + ' × 1000', value: T.laneHits * CFG.PTS.lane + T.laneCompletions * CFG.PTS.laneBonus },
      { label: 'RAMPS', detail: T.ramps + ' × 1000', value: T.ramps * CFG.PTS.ramp },
      { label: 'KRAKEN PHASES', detail: phases + ' × 250,000', value: phases * CFG.PTS.krakenPhase },
      { label: 'MAX COMBO', detail: 'x' + S.bestCombo + ' × 1000', value: S.bestCombo * CFG.PTS.comboBonus },
      { label: 'VAULT BANKED', detail: S.vaultBanks > 0 ? S.vaultBanks + ' bank' + (S.vaultBanks > 1 ? 's' : '') : '—', value: T.vaultBanked },
    ];
    let subtotal = 0;
    for (let i = 0; i < lines.length; i++) subtotal += lines[i].value;
    const mult = Math.max(1, endMult || 1);
    const bonus = subtotal * mult;
    return { lines: lines, subtotal: subtotal, mult: mult, bonus: bonus, total: S.score + bonus };
  };
  // Dipanggil main.js handleDrain saat onDrain mengembalikan 'over'.
  // Menetapkan S.finalBreakdown + menambah bonus ke S.score (sekali).
  S.finalizeBonus = function (endMult, bossActive, bossPhase) {
    if (S.finalBreakdown) return S.finalBreakdown; // sekali per game
    const fb = S.computeFinalBonus(endMult, bossActive, bossPhase);
    S.finalBonus = fb.bonus;
    S.finalBreakdown = fb;
    S.score += fb.bonus;
    return fb;
  };
  S.tick = function (dt) {
    if (S.ballSaveT > 0) S.ballSaveT -= dt;
    if (S.jackpotBurstT > 0) S.jackpotBurstT -= dt;
    if (S.kickbackBurstT > 0) S.kickbackBurstT -= dt;
    if (S.wizardBurstT > 0) S.wizardBurstT -= dt;
    if (S.vaultBankedT > 0) S.vaultBankedT -= dt; // ronde 7 Tier 2
    if (S.hawkerBurstT > 0) S.hawkerBurstT -= dt; // ronde 7 Tier 3
    S.launchT += dt;
    if (S.missions) S.missions.tick(dt);
    for (let i = S.floaters.length - 1; i >= 0; i--) {
      S.floaters[i].t -= dt;
      S.floaters[i].y -= 34 * dt;
      if (S.floaters[i].t <= 0) S.floaters.splice(i, 1);
    }
  };
  // Quests + wizard: dibuat sesudah S lengkap (missions memanggil S.add).
  S.missions = newMissions(S);
  return S;
}

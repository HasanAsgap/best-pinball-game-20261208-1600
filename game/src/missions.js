// NEON HARBOR — missions.js
// Rules engine murni untuk QUESTS + WIZARD MODE "HARBOUR LIGHT".
// Tidak menyentuh fisika/meja. scoring.js memanggil hook-nya;
// S.add menggandakan skor saat wizard aktif.
//
// 5 quest bernama (tema pelabuhan), progres bertahan satu game penuh:
//   BEACON — tembak ramp LIGHTHOUSE 3x
//   CARGO  — jatuhkan 5 kontainer drop target (sekali penuh)
//   STORM  — lengkapi NEON lanes 2x
//   KRAKEN — putar spinner 10x
//   ANCHOR — pukul ketiga bumper (A / B / ANCHOR)
// Tiap quest selesai = +5000. Kelimanya selesai -> WIZARD MODE aktif
// 30 detik, SEMUA skor digandakan (x2) + 1 EXTRA BALL. Sesudah wizard
// berakhir, quest di-reset supaya bisa diraih lagi.
const QUEST_DEFS = [
  { id: 'beacon', name: 'BEACON', target: 3, desc: 'LIGHTHOUSE ramp x3' },
  { id: 'cargo', name: 'CARGO', target: 5, desc: 'Drop all 5 containers' },
  { id: 'storm', name: 'STORM', target: 2, desc: 'Complete NEON lanes x2' },
  { id: 'kraken', name: 'KRAKEN', target: 10, desc: 'Spin the spinner x10' },
  { id: 'anchor', name: 'ANCHOR', target: 1, desc: 'Hit all 3 bumpers' },
];

function newMissions(S) {
  const M = {
    quests: {},      // id -> {count, done}
    wizard: false,
    wizardT: 0,
    wizardCount: 0,
    hawkerDone: false, // HAWKER MULTIBALL sudah dipicu di siklus quest ini (ronde 7 Tier 3)
    bumpersHit: {},  // label bumper -> true (untuk quest ANCHOR)
  };
  for (let i = 0; i < QUEST_DEFS.length; i++) {
    M.quests[QUEST_DEFS[i].id] = { count: 0, done: false };
  }

  // Pengali skor saat ini: 2 bila wizard aktif, 1 bila tidak.
  M.mult = function () { return M.wizard ? CFG.WIZARD_MULT : 1; };

  // Maju satu langkah quest id. Kembalikan true bila quest itu baru selesai.
  M.progress = function (id) {
    const q = M.quests[id];
    const def = questDef(id);
    if (!q || q.done || M.wizard) return false;
    q.count += 1;
    if (q.count < def.target) return false;
    q.done = true;
    S.add(CFG.PTS.quest, 'QUEST ' + def.name + '!', 240, 300);
    S.floaters.push({ x: 240, y: 330, txt: def.name + ' COMPLETE +5000', t: 1.8 });
    // Ronde 7 Tier 2: quest selesai = stall PIER 1 menyala + pot vault
    // bertambah flat (kontribusi stall ke kargo). Paralel, bukan skor.
    S.vaultPot += CFG.VAULT_QUEST_BONUS;
    if (S.tally) S.tally.quest += CFG.PTS.quest;
    // Ronde 7 Tier 3: HAWKER MULTIBALL — PIER 1 3/3 (BEACON+CARGO+STORM
    // selesai) memicu multiball 3-bola lewat spawner teruji yang sama
    // (S.startHawker -> requestMultiball). Sekali per siklus quest;
    // bila multiball sudah aktif, requestMultiball menolak sendiri.
    if (!M.hawkerDone && M.quests.beacon.done && M.quests.cargo.done && M.quests.storm.done) {
      M.hawkerDone = true;
      if (S.startHawker) S.startHawker();
    }
    if (M.allDone()) M.startWizard();
    return true;
  };

  M.allDone = function () {
    for (let i = 0; i < QUEST_DEFS.length; i++) {
      if (!M.quests[QUEST_DEFS[i].id].done) return false;
    }
    return true;
  };

  // Quest ANCHOR: catat bumper yang terpukul; ketiganya kena -> progres 1.
  M.bumper = function (label) {
    if (M.wizard || M.quests.anchor.done) return;
    M.bumpersHit[label] = true;
    let n = 0;
    for (const k in M.bumpersHit) if (M.bumpersHit[k]) n++;
    if (n >= 3) M.progress('anchor');
  };

  // Ketiga quest selesai -> wizard 30 detik, skor x2 + EXTRA BALL.
  // Quest tetap tampil selesai (✓) selama wizard; di-reset saat wizard berakhir.
  M.startWizard = function () {
    M.wizard = true;
    M.wizardT = CFG.WIZARD_T;
    M.wizardCount += 1;
    // Grand jackpot bisa diraih lagi di wizard ini.
    S.grandJackpotPaid = false;
    // Wizard memberi 1 extra ball (maks EXTRA_BALL_MAX per game).
    S.awardExtraBall();
    // Ronde 7: pengumuman wizard jadi BANNER tengah (wizardBurstT, digambar
    // drawHUD) — floater lama di (240,250) menabrak busur ramp; dihapus.
    S.wizardBurstT = 2.5;
  };

  M.tick = function (dt) {
    if (M.wizard) {
      M.wizardT -= dt;
      if (M.wizardT <= 0) {
        M.wizard = false;
        M.wizardT = 0;
        // Wizard berakhir -> quest baru bisa diraih lagi dari nol.
        M.hawkerDone = false; // ronde 7 Tier 3: HAWKER bisa dipicu lagi siklus berikut
        for (let i = 0; i < QUEST_DEFS.length; i++) {
          M.quests[QUEST_DEFS[i].id] = { count: 0, done: false };
        }
        M.bumpersHit = {};
        // Ronde 7: floater di (240,340) — di bawah busur ramp (ujung bawah
        // busur y≈272) supaya tidak menabrak rel saat naik.
        S.floaters.push({ x: 240, y: 340, txt: 'WIZARD OVER', t: 1.4 });
      }
    }
  };

  // Reset penuh (game baru).
  M.reset = function () {
    for (let i = 0; i < QUEST_DEFS.length; i++) {
      M.quests[QUEST_DEFS[i].id] = { count: 0, done: false };
    }
    M.wizard = false;
    M.wizardT = 0;
    M.wizardCount = 0;
    M.hawkerDone = false;
    M.bumpersHit = {};
  };

  // Baris HUD: [{name, count, target, done}] sesuai urutan definisi.
  M.hudRows = function () {
    const rows = [];
    for (let i = 0; i < QUEST_DEFS.length; i++) {
      const def = QUEST_DEFS[i];
      const q = M.quests[def.id];
      rows.push({ name: def.name, count: q.count, target: def.target, done: q.done });
    }
    return rows;
  };

  return M;
}

function questDef(id) {
  for (let i = 0; i < QUEST_DEFS.length; i++) {
    if (QUEST_DEFS[i].id === id) return QUEST_DEFS[i];
  }
  return null;
}

// NEON HARBOR — missions.js
// Rules engine murni untuk QUESTS + WIZARD MODE "HARBOUR LIGHT".
// Tidak menyentuh fisika/meja. scoring.js memanggil hook-nya;
// S.add menggandakan skor saat wizard aktif.
//
// 3 quest bernama (tema pelabuhan), progres bertahan satu game penuh:
//   BEACON — tembak ramp LIGHTHOUSE 3x
//   CARGO  — jatuhkan 3 kontainer drop target (sekali penuh)
//   STORM  — lengkapi NEO lanes 2x
// Tiap quest selesai = +5000. Ketiganya selesai -> WIZARD MODE aktif
// 30 detik, SEMUA skor digandakan (x2). Sesudah wizard berakhir,
// quest di-reset supaya bisa diraih lagi.
const QUEST_DEFS = [
  { id: 'beacon', name: 'BEACON', target: 3, desc: 'LIGHTHOUSE ramp x3' },
  { id: 'cargo', name: 'CARGO', target: 3, desc: 'Drop all 3 containers' },
  { id: 'storm', name: 'STORM', target: 2, desc: 'Complete NEO lanes x2' },
];

function newMissions(S) {
  const M = {
    quests: {},      // id -> {count, done}
    wizard: false,
    wizardT: 0,
    wizardCount: 0,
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
    if (S.tally) S.tally.quest += CFG.PTS.quest;
    if (M.allDone()) M.startWizard();
    return true;
  };

  M.allDone = function () {
    for (let i = 0; i < QUEST_DEFS.length; i++) {
      if (!M.quests[QUEST_DEFS[i].id].done) return false;
    }
    return true;
  };

  // Ketiga quest selesai -> wizard 30 detik, skor x2.
  // Quest tetap tampil selesai (✓) selama wizard; di-reset saat wizard berakhir.
  M.startWizard = function () {
    M.wizard = true;
    M.wizardT = CFG.WIZARD_T;
    M.wizardCount += 1;
    S.floaters.push({ x: 240, y: 250, txt: 'HARBOUR LIGHT — ALL SCORES x2!', t: 2.2 });
  };

  M.tick = function (dt) {
    if (M.wizard) {
      M.wizardT -= dt;
      if (M.wizardT <= 0) {
        M.wizard = false;
        M.wizardT = 0;
        // Wizard berakhir -> quest baru bisa diraih lagi dari nol.
        for (let i = 0; i < QUEST_DEFS.length; i++) {
          M.quests[QUEST_DEFS[i].id] = { count: 0, done: false };
        }
        S.floaters.push({ x: 240, y: 250, txt: 'WIZARD OVER', t: 1.4 });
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

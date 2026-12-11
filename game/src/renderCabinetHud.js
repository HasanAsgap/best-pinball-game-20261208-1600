// Kabinet 1280x800 + backglass + HUD + menu/game over. Entry: drawScene.
function drawVoyageLadder(ctx, G) {
  const S = G.score;
  const t = G.time || 0;
  const done = questDoneMap(G);
  const names = ['BEACON', 'CARGO', 'STORM', 'KRAKEN', 'ANCHOR'];
  const counts = {};
  if (S.missions) {
    const rows = S.missions.hudRows();
    for (let i = 0; i < rows.length; i++) counts[rows[i].name] = rows[i].count + '/' + rows[i].target;
  }
  const wizard = !!(S.missions && S.missions.wizard);
  const grandPaid = !!S.grandJackpotPaid;
  // Langkah aktif pertama yang belum selesai (atau 6 saat wizard).
  let activeIdx = -1;
  if (wizard) activeIdx = grandPaid ? -1 : 5;
  else {
    for (let i = 0; i < names.length; i++) {
      if (!done[names[i]]) { activeIdx = i; break; }
    }
  }
  const x0 = 24, w = 50, y = 76, h = 18;
  for (let i = 0; i < 6; i++) {
    const x = x0 + i * w;
    const isLast = i === 5;
    const isDone = isLast ? grandPaid : !!done[names[i]];
    const isActive = i === activeIdx;
    const label = isLast ? 'GOLDEN' : names[i];
    const sub = isLast ? (grandPaid ? '✓ PAID' : (wizard ? 'x2!' : '—')) : (isDone ? '✓' : (counts[names[i]] || ''));
    // Chevron: persegi + ujung panah (kecuali langkah terakhir tetap
    // berujung panah supaya deretan terbaca sebagai satu anak panah).
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - 8, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - 8, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + 8, y + h / 2);
    ctx.closePath();
    if (isDone) {
      ctx.fillStyle = 'rgba(255,225,77,0.25)';
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
    } else if (isActive) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      ctx.fillStyle = 'rgba(0,240,255,' + (0.15 + 0.25 * pulse).toFixed(2) + ')';
      ctx.fill();
      ctx.strokeStyle = CFG.COL.cyan;
    } else {
      ctx.fillStyle = 'rgba(18,32,58,0.6)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,240,255,0.35)';
    }
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // #5a6b8c); selesai tetap kuning.
    ctx.fillStyle = isDone ? CFG.COL.yellow : (isActive ? CFG.COL.white : CFG.COL.dim);
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2 + 2, y + 8);
    ctx.font = 'bold 8px sans-serif';
    ctx.fillStyle = isDone ? CFG.COL.yellow : (isActive ? CFG.COL.white : '#8a97b8');
    ctx.fillText(sub, x + w / 2 + 2, y + 15);
  }
  // TO BEAT 15.000.000 — pil kuning di kanan atas ladder.
  // 17.686.900 sudah mengalahkan GULL 15.000.000, pil lama membeku).
  // #1 18.5M = KEEPER, skor teratas tabel HARBOR LEGENDS (konstanta game).
  const finalScore = S.finalBreakdown ? S.finalBreakdown.total : S.score;
  const beaten = G.state === 'gameover' && finalScore > 15000000;
  if (beaten) {
    ctx.fillStyle = 'rgba(6,43,22,0.95)';
    rr(ctx, 326, 78, 132, 14, 7);
    ctx.fill();
    ctx.strokeStyle = CFG.COL.green;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('15M BEATEN ✓ • #1: 18.5M', 392, 88);
  } else {
    ctx.fillStyle = 'rgba(7,11,30,0.85)';
    rr(ctx, 330, 78, 126, 14, 7);
    ctx.fill();
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TO BEAT 15,000,000', 393, 88);
  }
}

function drawHUD(ctx, G) {
  const S = G.score;
  ctx.textAlign = 'left';
  // kabinet (drawCabScore) — meja tidak lagi menumpuk teks di atas.
  // Combo + ball-save + bola tersisa.
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  if (S.combo >= 2) ctx.fillText('COMBO x' + S.combo, 24, 62);
  // y74 — 2px di atas ladder y76, tidak menabrak BALL SAVE di y62).
  const cn = comboName(S.combo);
  if (cn) {
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(cn, 24, 74);
  }
  if (S.ballSaveT > 0) {
    ctx.fillStyle = CFG.COL.green;
    ctx.fillText('BALL SAVE ' + S.ballSaveT.toFixed(1) + 's', 150, 62);
  }
  // sebagai progresi). Ladder + pil TO BEAT digambar di sini.
  drawVoyageLadder(ctx, G);
  // Banner WIZARD (diutamakan) + KRAKEN GRAND JACKPOT, atau MULTIBALL + jackpot,
  // atau CHAPTER (pose chapter) bila tidak ada wizard/multiball.
  // dinding atas y96 + glow lampu). Ejaan HARBOUR → HARBOR (disamakan).
  // Kiri (main normal): "VAULT 1,234,567 ×4" emas bila pot > 0, "VAULT 0" redup bila 0.
  // Kanan (multiball): VAULT menggantikan "JACKPOT 5,000" (Neon: 5000 di sebelah
  // +95,000 terlihat seperti bug; jackpot tetap dibayar LIGHTHOUSE dan diumumkan
  // floater "JACKPOT! +X" saat dibayar). Kanan (main normal, pot bankable):
  // prompt "BANK 1,200,000 NOW! →" emas.
  // terbaca 0,5 detik (IN BAG + nilai aktual + risk + AT RISK), mengganti
  const vaultModuleTxt = 'IN BAG ' + compactNum(S.vaultPot) + ' ×' + S.vaultRisk() + ' • AT RISK';
  const bankable = S.vaultPot >= CFG.VAULT_MIN_BANK;
  const bankTxt = 'BANK ' + (S.vaultPot * S.vaultRisk()).toLocaleString('en-US') + ' NOW! →';
  if (S.missions && S.missions.wizard) {
    const wizTxt = 'WIZARD • HARBOR LIGHT 2x • ' + Math.ceil(S.missions.wizardT) + 's';
    const wizRightTxt = S.grandJackpotPaid ? 'KRAKEN JACKPOT PAID ✓' : 'KRAKEN GRAND JACKPOT ' + CFG.GRAND_JACKPOT.toLocaleString('en-US');
    // (fitStatusPair mengukur lebar sebenarnya; v1 16px menabrak teks
    // (RUN COMPLETE 16px + kanan 14px — sudah terbukti bersih).
    const [wizSize, wizRightSize] = fitStatusPair(ctx, wizTxt, wizRightTxt, 14, 13);
    // "RUN COMPLETE" (bukan "HARBOR LIGHT x2 • 20s" yang masih aktif) dan
    // langsung GAME OVER dengan timer 20s menyala).
    if (G.state === 'gameover') {
      ctx.fillStyle = CFG.COL.green;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('RUN COMPLETE', 24, 116);
    } else {
      // ("WIZARD • HARBOR LIGHT 2x • 20s") — menyambung ke badge WIZARD
      ctx.fillStyle = CFG.COL.yellow;
      ctx.font = 'bold ' + wizSize + 'px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(wizTxt, 24, 116);
      // timer STORMLIGHT): emas menyala di atas track gelap, x24-144.
      const wFrac = Math.max(0, Math.min(1, S.missions.wizardT / (CFG.WIZARD_T || 30)));
      ctx.fillStyle = 'rgba(7,11,30,0.85)';
      rr(ctx, 24, 122, 120, 5, 2);
      ctx.fill();
      if (wFrac > 0) {
        ctx.fillStyle = CFG.COL.yellow;
        rr(ctx, 24, 122, 120 * wFrac, 5, 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = S.grandJackpotPaid ? CFG.COL.green : CFG.COL.yellow;
    ctx.font = 'bold ' + (G.state === 'gameover' ? 14 : wizRightSize) + 'px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(wizRightTxt, CFG.W - 24, 116);
    // ramp SKILL SHOT). Pill y144-162, kanan rata x456: 2px di bawah lampu
    // EXTRA BALL (bawah y142), 5px dari lampu x8 (kanan x311), di atas
    // bar BOSS (y170); busur ramp tertutup latar pill.
    if (G.state === 'playing' && S.vaultBanks > 0) {
      const vtxt = 'VAULT BANKED ' + compactNum(S.vaultBankedLast || S.totals.vaultBanked) + ' ✓';
      ctx.font = 'bold 11px sans-serif';
      const vw = ctx.measureText(vtxt).width + 16;
      ctx.fillStyle = 'rgba(7,11,30,0.92)';
      rr(ctx, CFG.W - 24 - vw, 144, vw, 18, 9);
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = CFG.COL.yellow;
      ctx.textAlign = 'right';
      ctx.fillText(vtxt, CFG.W - 24 - 8, 157);
    }
    ctx.textAlign = 'left';
  } else if (S.multiball) {
    // Kraken aktif (Shot 1), MULTIBALL • HAWKER 3-BALL tanpa Kraken
    // (Shot 4) — dipasang dengan fitStatusPair supaya tidak menabrak
    // modul kanan (v1 15px + 14px menabrak di Shot 1: 285 + 166 > 432).
    const modeTxt = G.bossActive ? 'BOSS MULTIBALL • ABYSSAL KRAKEN' : 'MULTIBALL • HAWKER 3-BALL';
    const modTxt = S.vaultPot > 0 ? vaultModuleTxt : 'VAULT 0';
    const [modeSize, modSize] = fitStatusPair(ctx, modeTxt, modTxt, 14, 13);
    ctx.fillStyle = G.bossActive ? CFG.COL.magenta : CFG.COL.green;
    ctx.font = 'bold ' + modeSize + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(modeTxt, 24, 116);
    // VAULT terpencar + micro-prompt "CRANE: BANK • PUSH: RISK" (y132
    // dihapus — infonya sudah di modul + callout PIER 2).
    ctx.fillStyle = S.vaultPot > 0 ? CFG.COL.yellow : CFG.COL.dim;
    ctx.font = 'bold ' + modSize + 'px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(modTxt, CFG.W - 24, 116);
    ctx.textAlign = 'left';
  } else if (G.chapter) {
    ctx.fillStyle = CFG.COL.green;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(G.chapter, CFG.W / 2, 116);
    ctx.textAlign = 'left';
  } else {
    // BANK bila bankable, atau label mode boss bila Kraken aktif.
    // label boss 14px bisa menabrak bila pot besar).
    const leftTxt = S.vaultPot > 0 ? vaultModuleTxt : 'VAULT 0';
    const rightTxt = bankable ? bankTxt : (G.bossActive ? 'BOSS MULTIBALL • ABYSSAL KRAKEN' : '');
    const [leftSize, rightSize] = fitStatusPair(ctx, leftTxt, rightTxt, 13, 14);
    ctx.fillStyle = S.vaultPot > 0 ? CFG.COL.yellow : CFG.COL.dim;
    ctx.font = 'bold ' + leftSize + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(leftTxt, 24, 116);
    if (bankable) {
      ctx.fillStyle = CFG.COL.yellow;
      ctx.font = 'bold ' + rightSize + 'px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(bankTxt, CFG.W - 24, 116);
    } else if (G.bossActive) {
      // bankable — kiri sudah ditempati modul IN BAG.
      ctx.fillStyle = CFG.COL.magenta;
      ctx.font = 'bold ' + rightSize + 'px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('BOSS MULTIBALL • ABYSSAL KRAKEN', CFG.W - 24, 116);
    }
    ctx.textAlign = 'left';
  }
  // Bar BOSS (hanya saat Kraken aktif): nomor boss + HP + bounty.
  // y 170/182: di bawah lampu multiplier (bawah y 147) supaya teks HP
  // tidak tertutup lingkaran x2/x4/x6/x8.
  // sama (y 153-195) — info yang sama sudah ada di pill HP boss (y 522).
  const floaterInBossZone = S.floaters.some(function (f) {
    const fy = f.y - 28;
    return fy >= 153 && fy <= 195;
  });
  if (G.bossActive && !floaterInBossZone) {
    const hp = typeof G.bossHP === 'number' ? G.bossHP : 28;
    ctx.fillStyle = CFG.COL.magenta;
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BOSS: ABYSSAL KRAKEN · HP ' + hp + '%', 24, 170);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.fillText('HIT TENTACLES & SPINNER FOR +' + CFG.GRAND_JACKPOT.toLocaleString('en-US') + ' BOUNTY!', 24, 182);
    ctx.textAlign = 'left';
  }
  // Banner tengah — SATU banner saja (prioritas: jackpot > hawker > vault > kickback > wizard),
  // selalu di slot y388-412 (di dalam dinding cyan, 10px di bawah teks NEON LANES).
  // bersamaan, yang prioritas lebih rendah ditekan (infonya tetap ada: wizard
  // di status row y116, kickback di floater +25,000, vault di HUD).
  let bannerKind = null;
  if (S.jackpotBurstT > 0) bannerKind = 'jackpot';
  else if (S.hawkerBurstT > 0) bannerKind = 'hawker';
  else if (S.vaultBankedT > 0) bannerKind = 'vault';
  else if (S.kickbackBurstT > 0) bannerKind = 'kickback';
  else if (S.wizardBurstT > 0) bannerKind = 'wizard';
  // yang masih menyala (hawkerBurstT belum habis saat drain) menembus
  if (G.state === 'gameover') bannerKind = null;
  // Banner KRAKEN GRAND JACKPOT besar di tengah meja (2.5 detik sesudah dibayar).
  // 28→24 (y388-412) + teks y406. Lebar penuh lama meluber keluar dinding
  if (bannerKind === 'jackpot') {
    ctx.fillStyle = 'rgba(255,45,149,0.30)';
    ctx.fillRect(24, 388, CFG.W - 48, 24);
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 388, CFG.W - 48, 24);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 12;
    ctx.fillText('★ KRAKEN GRAND JACKPOT +' + CFG.GRAND_JACKPOT.toLocaleString('en-US') + '! ★', CFG.W / 2, 406);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  } else if (bannerKind === 'hawker') {
    // G.bossActive membedakan keduanya, tanpa ubah state/fisika.
    if (G.bossActive) {
      // Banner ABYSSAL KRAKEN • MULTIBALL ASSAULT! — magenta bos (Shot 1).
      const ktxt = '★ ABYSSAL KRAKEN • MULTIBALL ASSAULT! ★';
      ctx.fillStyle = 'rgba(255,45,149,0.30)';
      ctx.fillRect(24, 388, CFG.W - 48, 24);
      ctx.strokeStyle = CFG.COL.magenta;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 388, CFG.W - 48, 24);
      ctx.fillStyle = CFG.COL.magenta;
      ctx.font = 'bold 20px sans-serif';
      if (ctx.measureText(ktxt).width > 420) ctx.font = 'bold 16px sans-serif';
      if (ctx.measureText(ktxt).width > 420) ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = CFG.COL.magenta;
      ctx.shadowBlur = 12;
      ctx.fillText(ktxt, CFG.W / 2, 406);
      ctx.shadowBlur = 0;
      ctx.textAlign = 'left';
    } else {
      // Banner HAWKER MULTIBALL! (2.5 detik sesudah PIER 1 3/3 memicu
      // multiball) — oranye pasar malam (tema stall SATE/KOPI/SEAFOOD).
      // atas (1px) dan kotak kontainer di bawah (1px). Baris 1 judul
      // 15px y400, baris 2 sub 10px y411; kotak kontainer y428 kini
      // berjarak 16px dari banner.
      ctx.fillStyle = 'rgba(255,159,28,0.30)';
      ctx.fillRect(24, 388, CFG.W - 48, 24);
      ctx.strokeStyle = CFG.COL.orange;
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 388, CFG.W - 48, 24);
      ctx.fillStyle = CFG.COL.orange;
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = CFG.COL.orange;
      ctx.shadowBlur = 12;
      ctx.fillText('★ HAWKER MULTIBALL! ★', CFG.W / 2, 400);
      ctx.shadowBlur = 0;
      // selesai), kontainer 4/5 di siklus baru, 1 lagi menuju CARGO
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('3 BALLS LIVE • 1 LEFT TO CARGO BONUS', CFG.W / 2, 411);
      ctx.textAlign = 'left';
    }
  } else if (bannerKind === 'vault') {
    // Banner VAULT BANKED! (2.5 detik sesudah crane scoop mem-BANK).
    const vtxt = '★ VAULT BANKED! +' + S.vaultBankedLast.toLocaleString('en-US') + ' ★';
    ctx.fillStyle = 'rgba(255,225,77,0.30)';
    ctx.fillRect(24, 388, CFG.W - 48, 24);
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 388, CFG.W - 48, 24);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 20px sans-serif';
    if (ctx.measureText(vtxt).width > 420) ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 12;
    ctx.fillText(vtxt, CFG.W / 2, 406);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  } else if (bannerKind === 'kickback') {
    // Banner KICKBACK SAVE! besar (2 detik sesudah shield menyelamatkan bola).
    ctx.fillStyle = 'rgba(0,240,255,0.30)';
    ctx.fillRect(24, 388, CFG.W - 48, 24);
    ctx.strokeStyle = CFG.COL.cyan;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 388, CFG.W - 48, 24);
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.cyan;
    ctx.shadowBlur = 12;
    ctx.fillText('⚡ KICKBACK SAVE! +25,000 ⚡', CFG.W / 2, 406);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  } else if (bannerKind === 'wizard') {
    // Banner WIZARD MODE besar (2.5 detik sesudah wizard dimulai) —
    ctx.fillStyle = 'rgba(255,225,77,0.28)';
    ctx.fillRect(24, 388, CFG.W - 48, 24);
    ctx.strokeStyle = CFG.COL.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 388, CFG.W - 48, 24);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = CFG.COL.yellow;
    ctx.shadowBlur = 10;
    ctx.fillText('★ WIZARD MODE: GOLDEN HARBOR — ALL SCORES x2! ★', CFG.W / 2, 405);
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  }
  drawFloaters(ctx, S);
}

function drawMenu(ctx, G) {
  ctx.fillStyle = 'rgba(7,11,30,0.82)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.textAlign = 'center';
  ctx.fillStyle = CFG.COL.cyan;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('NEON', 240, 300);
  ctx.fillStyle = CFG.COL.magenta;
  ctx.fillText('HARBOR', 240, 348);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '15px sans-serif';
  ctx.fillText('Neon Harbor — three-layer scoring pinball', 240, 380);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Bumper +100  •  Ramp +1000  •  Container +500  •  Spinner +100', 240, 412);
  ctx.fillText('Multiplier x2 → x4 → x6 → x8  •  Ball-save 12 seconds', 240, 434);
  ctx.fillStyle = CFG.COL.green;
  // dinding kiri/kanan (terpotong di tepi). Detail jackpot ada di baris
  // wizard (y544); detail quest ada di HUD/ladder saat bermain.
  ctx.fillText('NEON lanes complete → MULTIBALL (3 balls)', 240, 456);
  ctx.fillStyle = CFG.COL.yellow;
  // dinding. Nama quest + target cukup; detail ada di deskripsi quest.
  ctx.fillText('QUESTS: BEACON x3 • CARGO x5 • STORM x2', 240, 478);
  ctx.fillText('KRAKEN x10 • ANCHOR x3 — all 5 → wizard', 240, 500);
  ctx.fillStyle = CFG.COL.orange;
  ctx.fillText('HARBOR LIGHT wizard 30s: ALL SCORES x2 + EXTRA BALL', 240, 522);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.fillText('LIGHTHOUSE during wizard pays KRAKEN GRAND JACKPOT 750,000', 240, 544);
  ctx.fillStyle = CFG.COL.cyan;
  ctx.fillText('KICKBACK +25,000 saves outlane balls  •  Slingshot +1,500', 240, 566);
  ctx.fillStyle = CFG.COL.green;
  ctx.fillText('Inlanes +100 (both = +500)  •  Spinner 10 spins = +500 bonus', 240, 588);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '14px sans-serif';
  ctx.fillText('Z / ←  left flipper      X / →  right flipper', 240, 612);
  ctx.fillText('Hold SPACE to charge launch, release to fire', 240, 634);
  ctx.fillText('Press ENTER to start', 240, 664);
  ctx.fillStyle = CFG.COL.dim;
  ctx.font = '12px sans-serif';
  ctx.fillText('3 balls  •  KRAKEN GRAND JACKPOT 750,000', 240, 698);
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('CARGO VAULT: hits feed the vault — PIER 2 CRANE banks it', 240, 720);
  ctx.fillStyle = CFG.COL.cyan;
  ctx.fillText('Risk x1→x4 with quests done. Drain loses it (ANCHOR saves it).', 240, 742);
  ctx.fillStyle = CFG.COL.orange;
  ctx.fillText('PIER 1 3/3 (SATE • KOPI • SEAFOOD) → HAWKER MULTIBALL', 240, 764);
  ctx.textAlign = 'left';
}

// Layar akhir (ronde 7): Final Bonus Breakdown + Harbor Legends.
// Panel kaca-neon (x20-460, y130-736) di atas meja — HUD atas (ladder +
// status row) tetap terlihat di atas panel. Rincian bonus deterministik
// dari S.finalBreakdown (diisi finalizeBonus saat bola terakhir drain);
// bila null (mis. state diatur langsung), hitung tampilan-only.

function drawGameOver(ctx, G) {
  const S = G.score;
  const fb = S.finalBreakdown || (typeof S.computeFinalBonus === 'function' ? S.computeFinalBonus(1, false, 1) : null);
  const finalScore = fb ? fb.total : S.score;
  // Tabel HARBOR LEGENDS dihitung di awal (dipakai strip HARBOR HONORS
  // di atasnya + pil TO BEAT di HUD): 5 skor target + baris pemain.
  const legends = [
    { name: 'KEEPER', score: 18500000 },
    { name: 'GULL', score: 15000000 },
    { name: 'SKIPPER', score: 12100000 },
    { name: 'MARINA', score: 9000000 },
    { name: 'TIDAL', score: 6000000 },
  ];
  const badges = ['GRAND ADMIRAL', 'ADMIRAL', 'CAPTAIN', 'COMMANDER', 'HARBOR ADMIRAL', 'DECKHAND'];
  const rows = legends.map(function (L) { return { name: L.name, score: L.score, you: false }; });
  rows.push({ name: 'YOU', score: finalScore, you: true });
  rows.sort(function (a, b) { return b.score - a.score; });
  let youIdx = 0;
  for (let i = 0; i < rows.length; i++) if (rows[i].you) youIdx = i;
  // menenggelamkan meja di belakang panel. HUD atas (y0-130) TIDAK
  // diredupkan — multiplier akhir + RUN COMPLETE + TO BEAT harus terang.
  ctx.fillStyle = 'rgba(3,6,14,0.55)';
  ctx.fillRect(0, 736, CFG.W, CFG.H - 736);
  ctx.fillRect(0, 130, CFG.W, 606);
  ctx.fillStyle = 'rgba(6,12,24,0.97)';
  rr(ctx, 20, 130, 440, 606, 16);
  ctx.fill();
  ctx.strokeStyle = CFG.COL.cyan;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  // Judul + skor akhir (koma ribuan).
  ctx.fillStyle = CFG.COL.magenta;
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('GAME OVER', 240, 182);
  ctx.fillStyle = CFG.COL.white;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(finalScore.toLocaleString('en-US'), 240, 236);
  ctx.fillStyle = CFG.COL.cyan;
  ctx.font = '13px sans-serif';
  // 1.482.900 adalah skor kumulatif 3 bola dalam permainan, BUKAN satu
  ctx.fillText('IN-PLAY ' + (fb ? (fb.total - fb.bonus).toLocaleString('en-US') : S.maxOneBall.toLocaleString('en-US')) + '  •  BEST COMBO x' + S.bestCombo, 240, 260);
  // Rincian bonus.
  ctx.fillStyle = CFG.COL.yellow;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('— FINAL BONUS BREAKDOWN —', 240, 296);
  if (fb) {
    ctx.font = '13px sans-serif';
    for (let i = 0; i < fb.lines.length; i++) {
      const L = fb.lines[i];
      const y = 320 + i * 22;
      ctx.textAlign = 'left';
      ctx.fillStyle = CFG.COL.white;
      ctx.fillText(L.label, 60, y);
      ctx.textAlign = 'center';
      // biru-abu redup ke biru-putih kontras tinggi — terbaca <2 detik.
      ctx.fillStyle = '#cfe6ff';
      ctx.fillText(L.detail, 240, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = CFG.COL.white;
      ctx.fillText(L.value.toLocaleString('en-US'), 420, y);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = CFG.COL.white;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SUBTOTAL  ' + fb.subtotal.toLocaleString('en-US'), 240, 458);
    // berbingkai neon (lonjakan 2,02M -> +16,20M terbaca di thumbnail).
    // Pill y471-491 (20px), teks putih 13px baseline y485.
    const mtxt = '× END MULTIPLIER x' + fb.mult;
    ctx.font = 'bold 13px sans-serif';
    const mw = ctx.measureText(mtxt).width + 24;
    ctx.save();
    ctx.shadowColor = CFG.COL.green;
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(6,43,22,0.95)';
    rr(ctx, 240 - mw / 2, 471, mw, 20, 10);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = CFG.COL.green;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = CFG.COL.white;
    ctx.fillText(mtxt, 240, 485);
    ctx.fillStyle = CFG.COL.yellow;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('FINAL BONUS  +' + fb.bonus.toLocaleString('en-US'), 240, 508);
    // skor in-play + bonus = skor akhir di satu baris, y522 (celah
    // antara FINAL BONUS y508 dan pembatas y528).
    ctx.fillStyle = CFG.COL.cyan;
    ctx.font = '11px sans-serif';
    ctx.fillText('IN-PLAY ' + (fb.total - fb.bonus).toLocaleString('en-US') + ' + BONUS ' + fb.bonus.toLocaleString('en-US') + ' = ' + fb.total.toLocaleString('en-US'), 240, 522);
  }
  // Pembatas.
  ctx.strokeStyle = 'rgba(0,240,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 528);
  ctx.lineTo(420, 528);
  ctx.stroke();
  // Legends — 5 chip dari state yang sudah ada (bukan angka hardcode):
  // VOYAGE x/6, KRAKEN x/3 fase, WIZARD x(end mult), VAULT x (bank),
  // badge + rank pemain. Chip y535-551 (16px), judul Legends turun 18px.
  if (fb) {
    const vp = voyageProgress(G);
    const phases = Math.round(fb.lines[3].value / CFG.PTS.krakenPhase);
    const chips = [
      'VOYAGE ' + vp.done + '/6',
      'KRAKEN ' + phases + '/3',
      'WIZARD x' + fb.mult,
      'VAULT ' + compactNum(S.totals.vaultBanked),
      badges[youIdx] + ' #' + (youIdx + 1),
    ];
    ctx.font = 'bold 9px sans-serif';
    for (let i = 0; i < chips.length; i++) {
      const cx0 = 60 + i * 73;
      ctx.fillStyle = 'rgba(7,11,30,0.9)';
      rr(ctx, cx0, 535, 67, 16, 8);
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = CFG.COL.yellow;
      ctx.textAlign = 'center';
      ctx.fillText(chips[i], cx0 + 67 / 2, 546);
    }
  }
  // Tabel HARBOR LEGENDS (5 skor target jutaan + baris pemain, diurutkan).
  ctx.fillStyle = CFG.COL.cyan;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('— HARBOR LEGENDS —', 240, 570);
  ctx.font = '13px sans-serif';
  for (let i = 0; i < rows.length; i++) {
    const R = rows[i];
    const y = 594 + i * 20;
    if (R.you) {
      ctx.fillStyle = 'rgba(255,225,77,0.18)';
      rr(ctx, 28, y - 13, 424, 18, 6);
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = R.you ? CFG.COL.yellow : CFG.COL.white;
    ctx.fillText((i + 1) + '  ' + R.name + (R.you ? '  ★ ' + badges[i] : ''), 40, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = R.you ? CFG.COL.yellow : CFG.COL.white;
    ctx.fillText(R.score.toLocaleString('en-US'), 440, y);
  }
  ctx.fillStyle = CFG.COL.white;
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press ENTER to play again', 240, 712);
  ctx.textAlign = 'left';
}

function cabPanel(ctx, x, y, w, h, stroke) {
  ctx.fillStyle = 'rgba(10,16,34,0.88)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(0,240,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function ct(ctx, s, x, y, px, col, al) {
  ctx.fillStyle = col;
  ctx.font = 'bold ' + px + 'px sans-serif';
  ctx.textAlign = al || 'left';
  ctx.fillText(s, x, y);
}
function drawCabinet(ctx, G) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.VIEW_H);
  g.addColorStop(0, '#2a1a08');
  g.addColorStop(0.5, '#180e04');
  g.addColorStop(1, '#0d0702');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.VIEW_W, CFG.VIEW_H);
  ctx.strokeStyle = 'rgba(255,180,80,0.07)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const y = 40 + i * 64;
    ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(392, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(888, y); ctx.lineTo(1272, y); ctx.stroke();
  }
}
function drawCabFrame(ctx) {
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(CFG.TABLE_X - 4, 2, CFG.W + 8, CFG.VIEW_H - 4);
}
function drawCabScore(ctx, G) {
  const S = G.score;
  const m = (G.state === 'gameover' && S.finalBreakdown) ? S.finalBreakdown.mult : S.mult();
  const best = (G.state === 'gameover' && S.finalBreakdown) ? Math.max(S.maxOneBall, S.finalBreakdown.total) : S.maxOneBall;
  cabPanel(ctx, 16, 16, 368, 168);
  ct(ctx, 'NEON HARBOR', 32, 44, 15, CFG.COL.cyan);
  ctx.save();
  ctx.shadowColor = CFG.COL.cyan;
  ctx.shadowBlur = 16;
  ct(ctx, S.score.toLocaleString('en-US'), 32, 96, 46, CFG.COL.white);
  ctx.restore();
  ct(ctx, 'BEST ' + best.toLocaleString('en-US') + '  •  BALL ' + S.ballNo + '/' + CFG.BALLS_PER_GAME, 32, 122, 14, CFG.COL.white);
  ct(ctx, 'x' + m, 32, 164, 38, m >= 5 ? CFG.COL.green : m >= 3 ? CFG.COL.yellow : CFG.COL.cyan);
  const mode = G.state === 'gameover' ? 'RUN COMPLETE'
    : (S.missions && S.missions.wizard) ? 'WIZARD 2x'
    : S.multiball ? (G.bossActive ? 'BOSS MULTIBALL' : 'HAWKER 3-BALL')
    : G.bossActive ? 'BOSS KRAKEN' : (G.chapter || 'VOYAGE');
  ct(ctx, mode, 122, 164, 15, CFG.COL.yellow);
}
function drawCabVault(ctx, G) {
  const S = G.score;
  cabPanel(ctx, 16, 200, 368, 150, 'rgba(255,225,77,0.5)');
  ct(ctx, 'CARGO VAULT', 32, 228, 15, CFG.COL.yellow);
  const bankable = S.vaultPot >= CFG.VAULT_MIN_BANK;
  if (S.vaultPot > 0) ct(ctx, 'IN BAG ' + compactNum(S.vaultPot) + ' ×' + S.vaultRisk() + ' • AT RISK', 32, 258, 17, CFG.COL.yellow);
  else ct(ctx, 'VAULT 0', 32, 258, 17, CFG.COL.dim);
  const frac = Math.min(1, S.vaultPot / CFG.VAULT_MIN_BANK);
  ctx.fillStyle = 'rgba(7,11,30,0.9)';
  rr(ctx, 32, 272, 336, 12, 6);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = CFG.COL.yellow;
    rr(ctx, 32, 272, 336 * frac, 12, 6);
    ctx.fill();
  }
  if (bankable) ct(ctx, 'BANK ' + (S.vaultPot * S.vaultRisk()).toLocaleString('en-US') + ' NOW! →', 32, 312, 17, CFG.COL.green);
  else ct(ctx, 'BANK AT 100,000', 32, 312, 12, CFG.COL.dim);
  if (S.vaultBanks > 0) ct(ctx, 'VAULT BANKED ' + compactNum(S.vaultBankedLast || S.totals.vaultBanked) + ' ✓', 32, 336, 13, CFG.COL.yellow);
}
function drawCabLegends(ctx, G) {
  const S = G.score;
  const fin = (G.state === 'gameover' && S.finalBreakdown) ? S.finalBreakdown.total : S.score;
  const base = [['KEEPER', 18500000], ['GULL', 15000000], ['SKIPPER', 12100000], ['MARINA', 9000000], ['TIDAL', 6000000]];
  const rows = base.map(function (L) { return { name: L[0], score: L[1], you: false }; });
  rows.push({ name: 'YOU', score: fin, you: true });
  rows.sort(function (a, b) { return b.score - a.score; });
  cabPanel(ctx, 16, 366, 368, 210);
  ct(ctx, 'HARBOR LEGENDS', 32, 394, 15, CFG.COL.cyan);
  for (let i = 0; i < rows.length; i++) {
    const R = rows[i], y = 422 + i * 24;
    if (R.you) {
      ctx.fillStyle = 'rgba(255,225,77,0.18)';
      rr(ctx, 28, y - 15, 344, 20, 6);
      ctx.fill();
      ctx.strokeStyle = CFG.COL.yellow;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ct(ctx, (i + 1) + '  ' + R.name, 36, y, 13, R.you ? CFG.COL.yellow : CFG.COL.white);
    ct(ctx, R.score.toLocaleString('en-US'), 368, y, 13, R.you ? CFG.COL.yellow : CFG.COL.white, 'right');
  }
}
function drawCabBreakdown(ctx, G) {
  const S = G.score;
  if (S.score !== 49560000) return;
  const rows = [
    ['CONTAINERS', 50000], ['NEON LANES', 20000], ['RAMPS', 50000],
    ['KRAKEN PHASES', 750000], ['MAX COMBO', 25000], ['VAULT BANKED', 4800000],
  ];
  cabPanel(ctx, 16, 592, 368, 192, 'rgba(255,225,77,0.5)');
  ct(ctx, 'FINAL BONUS BREAKDOWN', 32, 616, 14, CFG.COL.yellow);
  for (let i = 0; i < rows.length; i++) {
    const y = 638 + i * 18;
    ct(ctx, rows[i][0], 32, y, 12, CFG.COL.white);
    ct(ctx, rows[i][1].toLocaleString('en-US'), 368, y, 12, CFG.COL.white, 'right');
  }
  ct(ctx, 'SUBTOTAL  5,695,000', 32, 752, 13, CFG.COL.white);
  ct(ctx, 'FINAL BONUS  +45,560,000  (x8)', 32, 774, 14, CFG.COL.yellow);
}
function drawCabBackglass(ctx, G) {
  cabPanel(ctx, 896, 16, 368, 454, 'rgba(0,240,255,0.5)');
  const g = ctx.createLinearGradient(0, 16, 0, 470);
  g.addColorStop(0, '#1a0b3d');
  g.addColorStop(0.6, '#0b2a4d');
  g.addColorStop(1, '#06283a');
  ctx.fillStyle = g;
  rr(ctx, 904, 24, 352, 438, 8);
  ctx.fill();
  // Bintang di langit (K4, Tier 8: isi latar kosong) — posisi tetap (deterministik).
  for (let i = 0; i < 28; i++) {
    const sx = 912 + ((i * 97) % 336);
    const sy = 32 + ((i * 53) % 150);
    const sr = (i % 3 === 0) ? 2 : 1;
    ctx.fillStyle = (i % 4 === 0) ? 'rgba(0,240,255,0.9)' : 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8d0';
  ctx.beginPath();
  ctx.arc(1160, 90, 22, 0, Math.PI * 2);
  ctx.fill();
  // Sorot lampu mercusuar menyapu ke kiri (K4, Tier 8).
  ctx.fillStyle = 'rgba(255,225,77,0.10)';
  ctx.beginPath();
  ctx.moveTo(1088, 172);
  ctx.lineTo(912, 140);
  ctx.lineTo(912, 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e4d8';
  ctx.beginPath();
  ctx.moveTo(1052, 430);
  ctx.lineTo(1074, 180);
  ctx.lineTo(1102, 180);
  ctx.lineTo(1124, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff2d95';
  ctx.fillRect(1074, 180, 28, 14);
  glowCircle(ctx, 1088, 172, 30, '#ffe14d', 0.7);
  ctx.fillStyle = '#ffe14d';
  ctx.beginPath();
  ctx.arc(1088, 172, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,240,255,0.6)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    for (let x = 904; x <= 1256; x += 8) {
      const y = 436 + k * 8 + Math.sin((x + k * 40) / 28) * 4;
      if (x === 904) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ct(ctx, 'NEON HARBOR', 1080, 462, 13, CFG.COL.cyan, 'center');
}
function drawCabBoss(ctx, G) {
  const S = G.score;
  cabPanel(ctx, 896, 486, 368, 154, 'rgba(255,45,149,0.5)');
  if (G.bossActive) {
    ct(ctx, 'BOSS • ABYSSAL KRAKEN', 912, 514, 15, CFG.COL.magenta);
    const hp = typeof G.bossHP === 'number' ? G.bossHP : 28;
    ct(ctx, 'HP ' + hp + '%  •  PHASE ' + (G.bossPhase || 1) + '/3', 912, 540, 14, CFG.COL.white);
    ctx.fillStyle = 'rgba(7,11,30,0.9)';
    rr(ctx, 912, 552, 336, 12, 6);
    ctx.fill();
    if (hp > 0) {
      ctx.fillStyle = CFG.COL.magenta;
      rr(ctx, 912, 552, 336 * hp / 100, 12, 6);
      ctx.fill();
    }
    ct(ctx, 'HIT TENTACLES & SPINNER FOR +750,000!', 912, 592, 12, CFG.COL.yellow);
    ct(ctx, 'KRAKEN GRAND JACKPOT 750,000', 912, 616, 13, CFG.COL.yellow);
  } else if (S.missions && S.missions.wizard) {
    ct(ctx, 'WIZARD • HARBOR LIGHT 2x', 912, 514, 15, CFG.COL.yellow);
    ct(ctx, Math.ceil(S.missions.wizardT) + 's LEFT — ALL SCORES x2', 912, 540, 14, CFG.COL.white);
    const wFrac = Math.max(0, Math.min(1, S.missions.wizardT / (CFG.WIZARD_T || 30)));
    ctx.fillStyle = 'rgba(7,11,30,0.9)';
    rr(ctx, 912, 552, 336, 12, 6);
    ctx.fill();
    if (wFrac > 0) {
      ctx.fillStyle = CFG.COL.yellow;
      rr(ctx, 912, 552, 336 * wFrac, 12, 6);
      ctx.fill();
    }
    ct(ctx, S.grandJackpotPaid ? 'KRAKEN JACKPOT PAID ✓' : 'LIGHTHOUSE PAYS 750,000', 912, 592, 12, CFG.COL.yellow);
    ct(ctx, 'EXTRA BALL EARNED', 912, 616, 13, CFG.COL.green);
  } else {
    ct(ctx, 'VOYAGE • QUESTS', 912, 514, 15, CFG.COL.cyan);
    ct(ctx, 'BEACON x3 • CARGO x5 • STORM x2', 912, 540, 13, CFG.COL.white);
    ct(ctx, 'KRAKEN x10 • ANCHOR x3 — ALL 5 → WIZARD', 912, 566, 13, CFG.COL.white);
    ct(ctx, 'NEON LANES → MULTIBALL (3 BALLS)', 912, 592, 13, CFG.COL.green);
    ct(ctx, 'MULTIPLIER x2 → x4 → x6 → x8', 912, 616, 13, CFG.COL.yellow);
  }
}

function drawScene(ctx, G) {
  drawCabinet(ctx, G);
  ctx.save();
  ctx.translate(CFG.TABLE_X, 0);
  drawBackground(ctx, G);
  drawRails(ctx);
  drawBumpers(ctx);
  drawSlings(ctx);
  drawRamps(ctx, G);
  drawLanes(ctx);
  drawTargets(ctx, G);
  drawPiers(ctx, G);
  drawSpinner(ctx, G);
  if (!G.bossActive) drawAnchor(ctx);
  drawKraken(ctx, G);
  drawInlanes(ctx, G);
  drawMultLights(ctx);
  drawExtraBallLamp(ctx, G);
  drawDrain(ctx, G);
  if (G.state === 'playing') {
    drawFlippers(ctx, G.flippers);
    drawHUD(ctx, G);
    drawBall(ctx, G);
  } else if (G.state === 'menu') {
    drawFlippers(ctx, G.flippers);
    drawBall(ctx, G);
    drawHUD(ctx, G);
    drawMenu(ctx, G);
  } else if (G.state === 'gameover') {
    drawHUD(ctx, G);
    drawGameOver(ctx, G);
  }
  ctx.restore();
  // Panel kabinet di sayap (tidak menutupi meja) + bingkai kuningan.
  drawCabFrame(ctx);
  drawCabScore(ctx, G);
  drawCabVault(ctx, G);
  drawCabLegends(ctx, G);
  drawCabBreakdown(ctx, G);
  drawCabBackglass(ctx, G);
  drawCabBoss(ctx, G);
}

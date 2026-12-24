import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame, createNpc } from '../engine/state.js?v=v13';
import { SeededRNG } from '../engine/rng.js?v=v13';
import {
  ensureWeeklySchedule,
  getWeeklySummary,
  setScheduleHours,
  applyWeeklyScheduleOnNewYear
} from '../engine/schedule-engine.js?v=v13';
import {
  applyPartTimeJob,
  quitPartTimeJob,
  runFreelanceGig
} from '../engine/career-assets-engine.js?v=v13';
import {
  getNpcInteractionMenu,
  performUniversalRelAction,
  performRoleRelAction
} from '../engine/relationship-engine.js?v=v13';
import {
  getCrossSectionModifiers,
  evaluateRelationshipNeglect,
  evaluateSocialCircleDynamics,
  getYearsSinceContact
} from '../engine/systemic-logic.js?v=v13';
import {
  computeStudyMultiplier,
  generateReportCard
} from '../engine/education-engine.js?v=v13';
import { canParentsSupport } from '../engine/rules.js?v=v13';
import { TEEN_JOBS, FREELANCE_GIGS } from '../data/career-assets-data.js?v=v13';

function makeStudentState(age = 13, opts = {}) {
  const state = createNewGame({
    seed: opts.seed ?? 424242,
    name: 'Bima Pratama',
    gender: 'L',
    birthYear: 2008,
    cityId: 'jakarta',
    strata: opts.strata || 'menengah',
    parenting: 'hangat',
    harmony: 'akur',
    birthCond: 'sehat'
  });
  state.char.age = age;
  state.edu.statusAktif = 'aktif_sekolah';
  state.edu.jenjangAktif = age < 12 ? 'SD' : age < 15 ? 'SMP' : 'SMA';
  state.edu.kelas = age < 12 ? 5 : age < 15 ? 8 : 11;
  state.finance.cash = opts.cash ?? 5000000;
  // Ensure at least one living parent exists deterministically
  if (!state.npcs.some((n) => n.group === 'parents' && n.alive)) {
    const rng = new SeededRNG(123);
    state.npcs.push(createNpc(rng, {
      id: 'npc_ayah_test',
      name: 'Budi Pratama',
      role: 'Ayah',
      group: 'parents',
      gender: 'L',
      age: 42,
      closeness: 82,
      trust: 80,
      savings: 25000000,
      monthlySalary: 6000000,
      lastContactAge: age
    }));
  }
  for (const n of state.npcs) {
    n.lastContactAge = age;
    if (n.group === 'parents') {
      n.closeness = opts.parentCloseness ?? 82;
      n.trust = opts.parentTrust ?? 80;
    }
  }
  ensureWeeklySchedule(state);
  return state;
}

test('Jadwal Mingguan: perubahan jam langsung memperbarui total & sisa jam (tidak macet di 136/168)', () => {
  const state = makeStudentState(13);
  const before = getWeeklySummary(state);
  assert.ok(before.totalHours <= 168);

  const nextTeman = (before.ws.teman || 0) + 5;
  const res = setScheduleHours(state, 'teman', nextTeman);
  assert.equal(res.ok, true);

  const after = getWeeklySummary(state);
  assert.equal(after.ws.teman, nextTeman);
  assert.equal(after.totalHours, before.totalHours + 5);
  assert.equal(after.remainingHours, 168 - after.totalHours);
});

test('Kerja Sampingan bulanan menambah jam tetap ke Jadwal Mingguan & berkurang saat berhenti', () => {
  const state = makeStudentState(13);
  const before = getWeeklySummary(state);
  assert.equal(before.sideJobHours, 0);

  const warung = TEEN_JOBS.find((j) => j.id === 'jaga_warung');
  assert.ok(warung && warung.weeklyHours === 14);

  const applyRes = applyPartTimeJob(state, 'jaga_warung');
  assert.equal(applyRes.ok, true);

  const during = getWeeklySummary(state);
  assert.equal(during.sideJobHours, 14);
  assert.equal(during.busyHours, before.busyHours + 14);
  assert.equal(during.totalHours, before.totalHours + 14);
  assert.ok(during.totalHours <= 168);

  const quitRes = quitPartTimeJob(state);
  assert.equal(quitRes.ok, true);

  const afterQuit = getWeeklySummary(state);
  assert.equal(afterQuit.sideJobHours, 0);
  assert.equal(afterQuit.busyHours, before.busyHours);
  assert.equal(afterQuit.totalHours, before.totalHours);
});

test('Freelancer dibayar per jam sesuai durasi dan TIDAK mengubah slot Jadwal Mingguan', () => {
  const state = makeStudentState(15, { cash: 100000 });
  const beforeSched = getWeeklySummary(state);
  const gig = FREELANCE_GIGS.find((g) => g.hourly && g.minAge <= 15);
  assert.ok(gig, 'Harus ada minimal satu gig freelancer berbasis jam');

  // Pakai rateMult 0.8 (peluang diterima 94%); coba hingga diterima untuk uji pembayaran per jam
  let acceptedCashDelta = 0;
  for (let i = 0; i < 4; i++) {
    const prevCash = state.finance.cash;
    const res = runFreelanceGig(state, gig.id, 0.8, 3);
    assert.equal(res.ok, true);
    if (state.finance.cash > prevCash) {
      acceptedCashDelta = state.finance.cash - prevCash;
      break;
    }
  }
  assert.ok(acceptedCashDelta > 0, 'Order freelancer seharusnya menghasilkan bayaran tunai');

  const afterSched = getWeeklySummary(state);
  assert.equal(afterSched.sideJobHours, 0);
  assert.equal(afterSched.totalHours, beforeSched.totalHours);
  assert.equal(afterSched.busyHours, beforeSched.busyHours);
});

test('Relasi orang tua: menu interaksi khas Indonesia terbuka bertahap sesuai usia', () => {
  const state = makeStudentState(5);
  const parent = state.npcs.find((n) => n.group === 'parents' && n.alive);
  assert.ok(parent);

  const menu5 = getNpcInteractionMenu(state, parent);
  const byAct = (menu, act) => menu.find((i) => i.act === act);

  assert.equal(byAct(menu5, 'chat').locked, false);
  assert.equal(byAct(menu5, 'spend_time').locked, false);
  assert.equal(byAct(menu5, 'compliment').locked, false);
  assert.equal(byAct(menu5, 'movie').locked, true);
  assert.equal(byAct(menu5, 'ask_money').locked, true);
  assert.equal(byAct(menu5, 'gift').locked, true);
  assert.equal(byAct(menu5, 'spy').locked, true);
  assert.equal(byAct(menu5, 'deal').locked, true);
  assert.equal(byAct(menu5, 'give_money').locked, true);
  assert.equal(byAct(menu5, 'recruit').locked, true);

  // Coba eksekusi interaksi yang masih terkunci -> harus ditolak dengan info usia
  const blockedSpy = performUniversalRelAction(state, parent.id, 'spy');
  assert.equal(blockedSpy.ok, false);
  assert.match(blockedSpy.msg, /usia 9 tahun/i);

  // Usia 12 -> hampir semua terbuka kecuali Rekrut (15+)
  state.char.age = 12;
  const menu12 = getNpcInteractionMenu(state, parent);
  assert.equal(byAct(menu12, 'movie').locked, false);
  assert.equal(byAct(menu12, 'ask_money').locked, false);
  assert.equal(byAct(menu12, 'gift').locked, false);
  assert.equal(byAct(menu12, 'spy').locked, false);
  assert.equal(byAct(menu12, 'deal').locked, false);
  assert.equal(byAct(menu12, 'give_money').locked, false);
  assert.equal(byAct(menu12, 'recruit').locked, true);

  // Usia 15 -> semua 11 interaksi terbuka
  state.char.age = 15;
  const menu15 = getNpcInteractionMenu(state, parent);
  assert.ok(menu15.every((it) => it.locked === false));
});

test('Relasi: Nego target rapor, Kasih Uang nominal pilihan, Kepo, dan Rekrut UMKM berfungsi penuh', () => {
  const state = makeStudentState(16, { cash: 4000000, parentCloseness: 85, parentTrust: 85 });
  const parent = state.npcs.find((n) => n.group === 'parents' && n.alive);
  parent.lastContactAge = 13; // 3 tahun tak disapa

  // 1. Nego target rapor -> masuk activeDeals -> menang saat rapor >= 85
  const dealRes = performRoleRelAction(state, parent.id, 'deal', { dealId: 'rapor_target' });
  assert.equal(dealRes.ok, true);
  assert.equal(state.char.activeDeals.length, 1);
  assert.equal(parent.lastContactAge, 16, 'Interaksi harus mereset lastContactAge');

  const cashBeforeReport = state.finance.cash;
  generateReportCard(state, 9, 9, false, { Matematika: { right: 3, total: 3 } }, 11);
  assert.equal(state.char.activeDeals.length, 0, 'Deal rapor harus terselesaikan saat rapor terbit');
  assert.ok(state.finance.cash > cashBeforeReport, 'Bonus kesepakatan rapor harus masuk ke kas');

  // 2. Kasih Uang dengan nominal spesifik
  const cashBeforeGive = state.finance.cash;
  const giveRes = performRoleRelAction(state, parent.id, 'give_money', { amount: 250000 });
  assert.equal(giveRes.ok, true);
  assert.equal(state.finance.cash, cashBeforeGive - 250000);

  // 3. Rekrut orang tua ke UMKM aktif
  state.career.businesses = [{ id: 'warung_test', name: 'Warung Kopi Bima', staff: 1, helpers: [] }];
  const recRes = performRoleRelAction(state, parent.id, 'recruit');
  assert.equal(recRes.ok, true);
  assert.equal(state.career.businesses[0].helpers.length, 1);
  assert.equal(state.career.businesses[0].helpers[0].id, parent.id);

  // 4. Kepo / Intip diam-diam
  const spyRes = performUniversalRelAction(state, parent.id, 'spy');
  assert.ok(spyRes.resultCard && spyRes.resultCard.body.length > 10);
});

test('Logika Game: fokus les & minim nongkrong menyempitkan pertemanan; lama tak menyapa menurunkan & memutus pertemanan', () => {
  const state = makeStudentState(14);
  const rng = new SeededRNG(77);
  const friend1 = createNpc(rng, {
    id: 'fr_1', name: 'Raka Saputra', role: 'Teman Sekolah', group: 'friends',
    age: 14, closeness: 50, lastContactAge: 14
  });
  const friendGhost = createNpc(rng, {
    id: 'fr_ghost', name: 'Dimas Pratama', role: 'Teman Lama', group: 'friends',
    age: 14, closeness: 18, lastContactAge: 10 // sudah 4 tahun tak disapa
  });
  state.npcs.push(friend1, friendGhost);

  // Set jadwal berat di belajar/les dan minim sosial
  state.weeklySchedule.belajar_mandiri = 14;
  state.weeklySchedule.teman = 1;
  state.weeklySchedule.ekskul = 0;
  state.edu.popularitas = 60;

  const socialRes = evaluateSocialCircleDynamics(state);
  assert.equal(socialRes.mode, 'narrowed');
  assert.equal(state.edu.popularitas, 55);
  assert.equal(friend1.closeness, 46);

  // Uji decay progresif akibat lama tak berkomunikasi
  assert.equal(getYearsSinceContact(state, friendGhost), 4);
  const neglectRes = evaluateRelationshipNeglect(state);
  assert.ok(neglectRes.decayedCount >= 1);
  assert.ok(
    neglectRes.lostFriends.some((f) => f.id === 'fr_ghost'),
    'Teman lama dengan kedekatan rendah & >= 3 tahun tanpa kontak harus putus/hilang kontak'
  );
  assert.equal(state.npcs.some((n) => n.id === 'fr_ghost'), false);
});

test('Logika Game: burnout stres menurunkan efisiensi belajar; relasi orang tua renggang membatasi dukungan biaya; jaringan teman & pengalaman kerja sampingan menaikkan peluang kerja', () => {
  // 1. Stres tinggi menurunkan studyMultiplier
  const sCalm = makeStudentState(15);
  sCalm.char.hidden.stres = 20;
  const calmRes = computeStudyMultiplier(sCalm);

  const sBurnout = makeStudentState(15);
  sBurnout.char.hidden.stres = 88;
  const burnoutRes = computeStudyMultiplier(sBurnout);
  assert.ok(burnoutRes.studyMult < calmRes.studyMult, `Burnout (${burnoutRes.studyMult}) harus lebih rendah dari tenang (${calmRes.studyMult})`);

  // 2. Orang tua renggang (closeness 20) menolak membiayai pengeluaran 20% budget, sedangkan orang tua dekat menyetujui
  const sWarm = makeStudentState(14, { strata: 'menengah', parentCloseness: 85 });
  const sEstranged = makeStudentState(14, { strata: 'menengah', parentCloseness: 20 });
  const bigExpense = Math.max(1000000, Math.round((sEstranged.finance.parentBudgetYearly || 10000000) * 0.2));
  assert.equal(canParentsSupport(sWarm, bigExpense).ok, true);
  const supBig = canParentsSupport(sEstranged, bigExpense);
  assert.equal(supBig.ok, false);
  assert.match(supBig.reason, /renggang/i);

  // 3. Teman akrab dewasa + tahun pengalaman kerja sampingan menambah jobNetworkBonus
  const sNet = makeStudentState(20);
  const rng = new SeededRNG(99);
  sNet.npcs.push(
    createNpc(rng, { id: 'f_adult_1', group: 'friends', age: 21, closeness: 78 }),
    createNpc(rng, { id: 'f_adult_2', group: 'friends', age: 22, closeness: 84 })
  );
  sNet.career.sideJobYears = 2;
  const mods = getCrossSectionModifiers(sNet);
  assert.equal(mods.closeAdultFriends, 2);
  assert.equal(mods.jobNetworkBonus, 12); // 2*4 + 2*2 = 12

  // 4. applyWeeklyScheduleOnNewYear menaikkan sideJobYears jika ada kerja sampingan aktif
  const sPt = makeStudentState(15);
  applyPartTimeJob(sPt, 'jaga_warung');
  applyWeeklyScheduleOnNewYear(sPt);
  assert.equal(sPt.career.sideJobYears, 1);
});

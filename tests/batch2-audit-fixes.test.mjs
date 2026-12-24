import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import {
  getFinanceSnapshot, openBankAccount, depositToBank, ensureYearLedger
} from '../engine/finance-engine.js?v=v13';
import {
  enrollInstitution, evaluateSchoolAdmission, evaluateAltTrack,
  isScholarshipValidForSchool, queueEducationTurnModals, ensureSchoolSocial
} from '../engine/education-engine.js?v=v13';
import {
  resolveAbroadGraduationDecision, resolveTuitionArrearsChoice,
  getEffectivePostS1WorkYears, triggerBondBreachPenalty
} from '../engine/abroad-engine.js?v=v13';
import {
  isSameLocationWithNpc, performUniversalRelAction,
  performRoleRelAction, spendTimeWithAll
} from '../engine/relationship-engine.js?v=v13';
import { runActivityOption, getActivitySubOptions } from '../engine/activity-engine.js?v=v13';
import {
  resolveStoryChoice, pickAnnualEventsForTurn,
  pickPreTurnQuestions, applyPendingPreTurnConsequences
} from '../engine/events-engine.js?v=v13';
import { UNIVERSITIES } from '../data/education-data.js?v=v13';
import { currentYear } from '../engine/rules.js?v=v13';

function makeAdult(overrides = {}) {
  const s = createNewGame({
    seed: overrides.seed ?? 202655,
    birthYear: overrides.birthYear ?? 2008,
    cityId: overrides.cityId ?? 'jakarta',
    strata: overrides.strata ?? 'atas'
  });
  s.char.age = overrides.age ?? 20;
  s.char.stats.kecerdasan = 95;
  s.char.languages.inggris = 88;
  s.char.licenses.ktp = true;
  s.char.licenses.paspor = true;
  s.edu.ijazahTertinggi = overrides.ijazah ?? 'SMA';
  s.edu.ijazahList = overrides.ijazahList ?? ['SD/MI', 'SMP/MTs', 'SMA/MA'];
  s.edu.nilaiRapor = 95;
  s.edu.lastReportCard = { avg: 95, rows: [] };
  s.finance.cash = overrides.cash ?? 2_000_000_000;
  s.npcs.filter((n) => n.group === 'parents').forEach((p) => {
    p.closeness = overrides.parentClose ?? 85;
    p.trust = overrides.parentTrust ?? 85;
    p.openMinded = overrides.parentOpen ?? 85;
  });
  ensureYearLedger(s, currentYear(s));
  return s;
}

test('(a) LPDP penalty & tuition_loan tidak double-counting dan memakai skema loan seragam', () => {
  const s = makeAdult({ age: 22 });
  const enr = enrollInstitution(s, 'KULIAH', 'ln_harvard', 'manajemen', 'beasiswa_lpdp', { entryYear: 2026 });
  assert.equal(enr.ok, true);

  const beforeSnap = getFinanceSnapshot(s);
  const breach = resolveAbroadGraduationDecision(s, 'stay_abroad');
  assert.equal(breach.breached, true);
  assert.equal(s.finance.debt, 0);

  const bondLoan = s.finance.loans.find((l) => l.kind === 'bond_penalty');
  assert.ok(bondLoan);
  assert.equal(bondLoan.amount, breach.penaltyDebt);
  assert.equal(bondLoan.principal, breach.penaltyDebt);
  assert.equal(bondLoan.reportsSlik, true);
  assert.equal(bondLoan.missedCount, 0);
  assert.ok(bondLoan.tenorLeft > 0);
  assert.ok(bondLoan.annualInstallment > 0);

  const afterBondSnap = getFinanceSnapshot(s);
  assert.equal(afterBondSnap.totalLiabilities - beforeSnap.totalLiabilities, breach.penaltyDebt);
  assert.equal(beforeSnap.netWorth - afterBondSnap.netWorth, breach.penaltyDebt);

  // Tuition loan via resolveTuitionArrearsChoice('self_effort', { takeLoan: true })
  const s2 = makeAdult({ age: 20, cash: 5_000_000, strata: 'miskin' });
  s2.edu.statusAktif = 'aktif_kuliah';
  s2.edu.jenjangAktif = 'S1';
  s2.edu.tuitionArrears = { amount: 25_000_000, year: currentYear(s2), instName: 'Binus', isSD: false, isUni: true, warnings: 1 };
  const snapBeforeLoan = getFinanceSnapshot(s2);
  const loanRes = resolveTuitionArrearsChoice(s2, 'self_effort', { takeLoan: true });
  assert.equal(loanRes.ok, true);
  assert.equal(s2.finance.debt, 0);

  const tuitionLoan = s2.finance.loans.find((l) => l.kind === 'pinjol_legal');
  assert.ok(tuitionLoan);
  assert.ok(tuitionLoan.amount > 0 && tuitionLoan.amount < 25_000_000);
  assert.equal(tuitionLoan.amount, tuitionLoan.principal);
  assert.equal(tuitionLoan.ojkCapped, true);
  assert.equal(tuitionLoan.reportsSlik, true);
  assert.ok(tuitionLoan.annualInstallment > 0);

  const snapAfterLoan = getFinanceSnapshot(s2);
  assert.equal(snapAfterLoan.totalLiabilities - snapBeforeLoan.totalLiabilities, tuitionLoan.amount);
});

test('(b) Beasiswa SMA/KIP-K tidak menggratiskan kampus luar negeri dan direset saat daftar', () => {
  const harvard = UNIVERSITIES.find((u) => u.id === 'ln_harvard');
  assert.equal(isScholarshipValidForSchool({ aktif: true, validLevel: 'SMA', domesticOnly: true }, 'KULIAH', harvard), false);
  assert.equal(isScholarshipValidForSchool({ aktif: true, validLevel: 'KULIAH', domesticOnly: true }, 'KULIAH', harvard), false);
  assert.equal(isScholarshipValidForSchool({ aktif: true, validLevel: 'KULIAH', domesticOnly: false }, 'KULIAH', harvard), true);

  const s = makeAdult({ age: 18, cash: 500_000, strata: 'miskin', parentClose: 20, parentTrust: 20, parentOpen: 15 });
  s.finance.parentBudgetYearly = 0;
  s.edu.beasiswa = {
    aktif: true,
    nama: 'KIP-Kuliah',
    syaratMin: 75,
    peringatan: 0,
    validLevel: 'KULIAH',
    domesticOnly: true
  };

  const ev = evaluateSchoolAdmission(s, 'KULIAH', harvard);
  assert.equal(ev.hasActiveScholarship, false);
  assert.ok(ev.selfPerYearNeed > 0);

  const failEnr = enrollInstitution(s, 'KULIAH', 'ln_harvard', 'manajemen', null);
  assert.equal(failEnr.ok, false);

  // Jika lolos mandiri dengan uang & restu cukup, beasiswa domestik/SMA lama wajib direset
  const sOk = makeAdult({ age: 18, cash: 3_000_000_000, strata: 'atas' });
  sOk.edu.beasiswa = {
    aktif: true,
    nama: 'Beasiswa Prestasi SMA',
    syaratMin: 80,
    peringatan: 0,
    validLevel: 'SMA',
    domesticOnly: true
  };
  const okEnr = enrollInstitution(sOk, 'KULIAH', 'ln_harvard', 'manajemen', null, { entryYear: 2026 });
  assert.equal(okEnr.ok, true);
  assert.equal(sOk.edu.beasiswa.aktif, false);
});

test('(c) Emigrasi saat ikatan dinas LPDP aktif/pending memicu penalti pelanggaran & blacklist ASN/BUMN', () => {
  const s = makeAdult({ age: 23, cash: 600_000_000 });
  s.edu.bondRule = 'lpdp_wajib_pulang_2n';
  s.edu.bondStatus = 'active';
  s.edu.bondYearsLeft = 4;
  s.edu.entryYear = 2026;
  s.edu.institusi = { id: 'ln_harvard', name: 'Harvard University', isAbroad: true };

  const emi = runActivityOption(s, 'emigrate', 'emi_jepang', { mode: 'self' });
  assert.equal(emi.ok, true);
  assert.equal(emi.bondBreached, true);
  assert.ok(emi.penaltyDebt > 0);
  assert.equal(s.finance.debt, 0);
  assert.ok(s.finance.loans.some((l) => l.kind === 'bond_penalty' && l.amount === emi.penaltyDebt));
  assert.ok(s.career.blacklist.includes('asn_bumn'));
  assert.equal(s.edu.bondStatus, 'breached');
});

test('(d) Spam parent_help pada tunggakan SPP/UKT ditolak pada percobaan kedua', () => {
  const s = makeAdult({ age: 20, cash: 0, strata: 'miskin', parentClose: 90, parentTrust: 90 });
  s.finance.parentBudgetYearly = 10_000_000;
  s.edu.statusAktif = 'aktif_kuliah';
  s.edu.jenjangAktif = 'S1';
  s.edu.tuitionArrears = {
    amount: 25_000_000,
    year: currentYear(s),
    instName: 'Universitas Swasta',
    isSD: false,
    isUni: true,
    warnings: 1
  };

  const first = resolveTuitionArrearsChoice(s, 'parent_help');
  assert.equal(first.ok, true);
  assert.equal(s.edu.tuitionArrears.parentHelpTried, true);
  assert.ok(s.edu.tuitionArrears.amount > 0);

  const second = resolveTuitionArrearsChoice(s, 'parent_help');
  assert.equal(second.ok, false);
  assert.equal(second.alreadyTried, true);
});

test('(e) Lokasi NPC saat kuliah di luar negeri: teman sekelas sama kota, orang tua beda kota', () => {
  const s = makeAdult({ age: 18, cash: 3_000_000_000 });
  const enr = enrollInstitution(s, 'KULIAH', 'ln_harvard', 'manajemen', 'beasiswa_lpdp', { entryYear: 2026 });
  assert.equal(enr.ok, true);
  ensureSchoolSocial(s, { force: true });

  const classmate = s.edu.classmates[0];
  assert.ok(classmate);
  const parent = s.npcs.find((n) => n.group === 'parents');
  assert.ok(parent);

  assert.equal(isSameLocationWithNpc(s, classmate), true);
  assert.equal(isSameLocationWithNpc(s, parent), false);
});

test('(f) Cerai (divorce) membagi 35% kas + saldo rekening bank reguler dewasa lewat withdrawFromBank', () => {
  const s = makeAdult({ age: 30, cash: 100_000_000 });
  const openRes = openBankAccount(s, { bankName: 'Bank Nusantara', type: 'reguler', initialDeposit: 80_000_000 });
  assert.equal(openRes.ok, true);
  // cash now 20jt, bank 80jt, total liquid 100jt -> 35% = 35jt (shortfall 15jt from bank)
  s.npcs.push({
    id: 'spouse_1',
    name: 'Pasangan Uji',
    role: 'Istri',
    group: 'partner',
    stage: 'Menikah',
    age: 28,
    alive: true,
    cityId: 'jakarta',
    closeness: 40,
    trust: 40
  });

  const cashBefore = s.finance.cash;
  const bankBefore = s.finance.bankAccount.balance;
  const res = performRoleRelAction(s, 'spouse_1', 'divorce');
  assert.equal(res.ok, true);
  assert.equal(cashBefore + bankBefore - (s.finance.cash + s.finance.bankAccount.balance), 35_000_000);
  assert.equal(s.finance.cash, 0);
  assert.equal(s.finance.bankAccount.balance, 65_000_000);
});

test('Supporting fixes: LPDP pre-2012, post-S1 work years, abroad activity locks, prison guards, callbacks & events', () => {
  // 1. LPDP blocked before 2012
  const sOld = makeAdult({ birthYear: 1990, age: 20 });
  const harvard = UNIVERSITIES.find((u) => u.id === 'ln_harvard');
  const lpdpPre = evaluateAltTrack(sOld, harvard, { id: 'beasiswa_lpdp', fundingType: 'lpdp', reqIntel: 80, reqRapor: 80 }, 2010);
  assert.equal(lpdpPre.eligible, false);
  assert.match(lpdpPre.reason, /2012/);

  // 2. getEffectivePostS1WorkYears ignores pre-S1 work
  const preS1 = makeAdult({ age: 22, ijazah: 'SMA', ijazahList: ['SD/MI', 'SMP/MTs', 'SMA/MA'] });
  preS1.career.years = 4;
  preS1.career.postS1WorkYears = 0;
  preS1.career.history = [{ title: 'Barista', years: 3, postS1: false }];
  assert.equal(getEffectivePostS1WorkYears(preS1), 0);

  const postS1 = makeAdult({ age: 25, ijazah: 'S1', ijazahList: ['SD/MI', 'SMP/MTs', 'SMA/MA', 'S1'] });
  postS1.career.years = 1;
  postS1.career.postS1WorkYears = 0;
  postS1.career.history = [
    { title: 'Kurir SMA', years: 3, postS1: false },
    { title: 'Analis', years: 2, postS1: true }
  ];
  assert.equal(getEffectivePostS1WorkYears(postS1), 3);

  // 3. urus_bpjs locked abroad, paspor locked < 17 / no KTP, ivf locked if pregnant
  const ab = makeAdult({ age: 22, cash: 50_000_000 });
  ab.char.country = 'Jepang';
  ab.char.abroadCity = 'Tokyo';
  ab.char.bpjsStatus = 'nonaktif_ln';
  const bpjsLock = runActivityOption(ab, 'doctor', 'urus_bpjs');
  assert.equal(bpjsLock.ok, false);
  const doctorOpts = getActivitySubOptions(ab, 'doctor');
  assert.equal(doctorOpts.find((o) => o.id === 'urus_bpjs')?.locked, true);

  const kid = createNewGame({ seed: 1122, birthYear: 2015, cityId: 'jakarta' });
  kid.char.age = 12;
  kid.char.licenses.ktp = false;
  kid.finance.cash = 5_000_000;
  const pasporLock = runActivityOption(kid, 'licences', 'paspor');
  assert.equal(pasporLock.ok, false);
  const docOpts = getActivitySubOptions(kid, 'licences');
  assert.equal(docOpts.find((o) => o.id === 'paspor')?.locked, true);

  const preg = makeAdult({ age: 28, cash: 200_000_000 });
  preg.char.gender = 'P';
  preg.char.pregnant = true;
  const ivfLock = runActivityOption(preg, 'fertility', 'ivf');
  assert.equal(ivfLock.ok, false);

  // 4. Moving back to Indonesia clears abroadCity and restores bpjsStatus
  const moveBack = runActivityOption(ab, 'emigrate', 'move_jakarta', { mode: 'self' });
  assert.equal(moveBack.ok, true);
  assert.equal(ab.char.country, 'Indonesia');
  assert.equal(ab.char.abroadCity, null);
  assert.notEqual(ab.char.bpjsStatus, 'nonaktif_ln');

  // 5. Assault on Department Chair triggers DO for college student; dead NPC rejected
  const col = makeAdult({ age: 20 });
  col.edu.statusAktif = 'aktif_kuliah';
  col.edu.jenjangAktif = 'S1';
  col.edu.kelasAtauSemester = 3;
  col.npcs.push({ id: 'dc1', name: 'Prof. John', role: 'Department Chair', group: 'friends', age: 55, alive: true, cityId: 'jakarta', closeness: 50, trust: 50 });
  const assRes = performUniversalRelAction(col, 'dc1', 'assault', { move: 'Dorong', target: 'Bahu' });
  assert.equal(assRes.ok, true);
  assert.equal(col.edu.statusAktif, 'drop_out');

  col.npcs.push({ id: 'dead1', name: 'Mantan Teman', role: 'Istri', group: 'partner', stage: 'Menikah', age: 25, alive: false, cityId: 'jakarta', closeness: 50, trust: 50 });
  assert.equal(performRoleRelAction(col, 'dead1', 'divorce').ok, false);

  // 6. Prison guards on spendTimeWithAll & pre-turn questions
  const pris = makeAdult({ age: 28 });
  pris.char.inPrison = 2;
  pris.pendingPreTurnAnswers = [{ questionId: 'q_test', choiceIdx: 0 }];
  assert.equal(spendTimeWithAll(pris).ok, false);
  assert.deepEqual(pickPreTurnQuestions(pris), []);
  assert.deepEqual(applyPendingPreTurnConsequences(pris), []);
  assert.deepEqual(pris.pendingPreTurnAnswers, []);

  // 7. Events: cb_boros_tagihan uses finance.loans; cb_skck_tawuran cancel sets skckClean=false; twist_viral_mendadak syncs socialMedia
  const evS = makeAdult({ age: 24, cash: 5_000_000 });
  evS.char.skckClean = true;
  resolveStoryChoice(evS, 'cb_boros_tagihan', 1, { originId: 'o1', originSummary: 'boros' });
  assert.equal(evS.finance.debt, 0);
  assert.ok(evS.finance.loans.length >= 1);

  resolveStoryChoice(evS, 'cb_skck_tawuran', 1, { originId: 'o2', originSummary: 'tawuran' });
  assert.equal(evS.char.skckClean, false);

  resolveStoryChoice(evS, 'twist_viral_mendadak', 0);
  assert.ok(evS.char.socialMedia?.active);
  assert.ok((evS.char.socialMedia?.followers || 0) >= 24000);
  assert.ok(evS.char.socialMedia.accounts.some((a) => a.followers >= 24000));

  // 8. dewasa_sandwich_adik withdraws from bank cleanly through ledger
  const sw = makeAdult({ age: 30, cash: 20_000_000 });
  openBankAccount(sw, { bankName: 'Bank Nusantara', type: 'reguler', initialDeposit: 18_000_000 });
  // cash = 2jt, bank = 18jt
  resolveStoryChoice(sw, 'dewasa_sandwich_adik', 0);
  const yr = currentYear(sw);
  const l = sw.finance.ledger[String(yr)];
  assert.ok(l);
  assert.equal(l.openingBalance + l.totalIn - l.totalOut, l.closingBalance);
  assert.equal(l.closingBalance, sw.finance.cash);

  // 9. pickAnnualEventsForTurn skips invalid delayedQueue item and picks next valid callback
  const cbS = makeAdult({ age: 25 });
  cbS.delayedQueue = [
    { eventId: 'nonexistent_event_xyz', triggerAge: 20, originId: 'bad', originSummary: 'bad' },
    { eventId: 'cb_reputasi_jujur', triggerAge: 22, originId: 'good', originSummary: 'jujur' }
  ];
  const picked = pickAnnualEventsForTurn(cbS);
  assert.ok(picked.some((q) => q.eventId === 'cb_reputasi_jujur' && q.isCallback));

  // 10. queueEducationTurnModals pauses kelasAtauSemester when tuitionArrears unresolved; cuti_kuliah strips edu_quiz
  const eq = makeAdult({ age: 20 });
  eq.edu.statusAktif = 'aktif_kuliah';
  eq.edu.jenjangAktif = 'S1';
  eq.edu.kelasAtauSemester = 3;
  eq.edu.tuitionArrears = { amount: 15_000_000, year: currentYear(eq), instName: 'PT Swasta', isSD: false, isUni: true, warnings: 1 };
  queueEducationTurnModals(eq);
  assert.equal(eq.edu.kelasAtauSemester, 3);

  eq.modalQueue.push({ type: 'edu_quiz', isFinal: true });
  resolveTuitionArrearsChoice(eq, 'cuti_kuliah');
  assert.equal(eq.modalQueue.some((m) => m.type === 'edu_quiz'), false);
});

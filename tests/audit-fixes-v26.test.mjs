import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createNewGame } from '../engine/state.js?v=v13';
import { SeededRNG } from '../engine/rng.js?v=v13';
import { currentYear, requestBpjsOrSktm } from '../engine/rules.js?v=v13';
import {
  ensureFinanceState, getFinanceSnapshot, openBankAccount,
  depositToBank, withdrawFromBank
} from '../engine/finance-engine.js?v=v13';
import { getPhoneBadgeCount, ensurePhoneState } from '../engine/phone-engine.js?v=v18';
import { advanceTurn, computeRibbon } from '../engine/time-loop.js?v=v13';
import { actionJoinEkskul, queueEducationTurnModals } from '../engine/education-engine.js?v=v13';
import { resolveTuitionArrearsChoice } from '../engine/abroad-engine.js?v=v13';
import { SD_CLASS_ROLES, buildReportBadges } from '../engine/report-card-engine.js?v=v13';
import { classifyJournalMoment } from '../ui/polaroid-portrait.js?v=v15';
import { takeLoanProduct } from '../engine/credit-pinjol-engine.js?v=v13';
import { addHabitSignals } from '../engine/causal-engine.js?v=v13';
import { evaluateSocialCircleDynamics } from '../engine/systemic-logic.js?v=v13';
import { pickNameProfile, CULTURAL_NAME_POOLS } from '../data/names.js?v=v13';
import { matchesScenarioCondition } from '../engine/events-engine.js?v=v13';
import { matchesPhaseEventCond } from '../engine/phase-events-engine.js?v=v13';
import { RANDOM_ANNUAL_EVENTS } from '../data/random-events-data.js?v=v13';
import { PHASE_EVENTS_A } from '../data/phase-events-bank-a.js?v=v13';
import { getActivitySubOptions, runActivityOption } from '../engine/activity-engine.js?v=v13';
import { evaluatePlan } from '../engine/future-plans-engine.js?v=v13';
import { FUTURE_PLANS_CATALOG } from '../data/future-plans-data.js?v=v13';
import { issueKtp } from '../engine/license-engine.js?v=v13';
import { buyShopItem } from '../engine/assets-shop-engine.js?v=v13';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function makeState(opts = {}) {
  const s = createNewGame({
    name: opts.name ?? 'Rizky Pratama',
    gender: opts.gender || 'L',
    birthYear: opts.birthYear ?? 2005,
    cityId: opts.cityId || 'jakarta',
    religion: opts.religion || 'Islam',
    strata: opts.strata || 'menengah',
    mode: opts.mode || 'santai',
    seed: opts.seed ?? 123456
  });
  if (opts.age !== undefined) s.char.age = opts.age;
  ensureFinanceState(s);
  if (opts.cash !== undefined) s.finance.cash = opts.cash;
  return s;
}

test('1. Banking: duplicate SimPel guard, SimPel->Reguler carryover, deposit/withdraw & eWallet netWorth', () => {
  const s = makeState({ birthYear: 2010, age: 12, cash: 5_000_000 });
  const open1 = openBankAccount(s, { bankName: 'BRI', initialDeposit: 200_000, type: 'simpel', parentConsent: true });
  assert.equal(open1.ok, true);
  assert.equal(s.finance.bankAccount.type, 'simpel');
  assert.equal(s.finance.bankAccount.balance, 200_000);

  // Duplicate SimPel blocked without resetting balance
  const openDup = openBankAccount(s, { bankName: 'BCA', initialDeposit: 300_000, type: 'simpel', parentConsent: true });
  assert.equal(openDup.ok, false);
  assert.equal(s.finance.bankAccount.balance, 200_000);

  // Requesting reguler while <17 with active SimPel also rejected
  const openRegEarly = openBankAccount(s, { bankName: 'BNI', initialDeposit: 300_000, type: 'reguler', parentConsent: true });
  assert.equal(openRegEarly.ok, false);
  assert.equal(s.finance.bankAccount.balance, 200_000);

  // Upgrade at 17+ with KTP carries over balance
  s.char.age = 17;
  s.char.licenses = { ...(s.char.licenses || {}), ktp: true };
  const upg = openBankAccount(s, { bankName: 'Bank Mandiri', initialDeposit: 500_000, type: 'reguler' });
  assert.equal(upg.ok, true);
  assert.equal(s.finance.bankAccount.type, 'reguler');
  assert.equal(s.finance.bankAccount.balance, 700_000);

  const dep = depositToBank(s, 300_000);
  assert.equal(dep.ok, true);
  assert.equal(s.finance.bankAccount.balance, 1_000_000);

  const wd = withdrawFromBank(s, 400_000);
  assert.equal(wd.ok, true);
  assert.equal(s.finance.bankAccount.balance, 600_000);

  // eWalletBalance included in finance snapshot & netWorth
  const beforeSnap = getFinanceSnapshot(s);
  ensurePhoneState(s);
  s.phone.eWalletBalance = 250_000;
  const afterSnap = getFinanceSnapshot(s);
  assert.equal(afterSnap.eWalletBalance, 250_000);
  assert.equal(afterSnap.netWorth, beforeSnap.netWorth + 250_000);
});

test('2. SPP auto-pay for minors and held promotion restored on arrears clearance', () => {
  // Minor in private school with rich parents -> auto-paid, no tuitionArrears
  const minor = makeState({ birthYear: 2012, age: 8, strata: 'atas', cash: 0 });
  minor.edu.statusAktif = 'aktif_sekolah';
  minor.edu.jenjangAktif = 'SD/MI';
  minor.edu.kelasAtauSemester = 2;
  minor.edu.institusi = { id: 'sd_swasta_test', name: 'SD Swasta Nusantara', group: 'swasta', biaya: 6_000_000, isAbroad: false };
  minor.edu.tuitionArrears = null;
  minor.char.kkStatus = 'aktif';
  minor.npcs.filter((n) => n.group === 'parents').forEach((p) => {
    p.alive = true;
    p.closeness = 85;
    p.savings = 500_000_000;
    p.monthlySalary = 40_000_000;
    p.financeShared = true;
  });
  minor.modalQueue = [];
  advanceTurn(minor);
  assert.equal(minor.edu.tuitionArrears, null, 'Rich parents should auto-pay minor private-school SPP');

  // Held promotion stored when tuitionArrears active, restored on clearing arrears same year
  for (const choice of ['parent_help', 'self_effort', 'mid_scholarship']) {
    const st = makeState({ birthYear: 2005, age: 15, strata: 'menengah', cash: choice === 'self_effort' ? 20_000_000 : 0 });
    st.edu.statusAktif = 'aktif_sekolah';
    st.edu.jenjangAktif = 'SMP/MTs';
    st.edu.kelasAtauSemester = 1;
    st.edu.nilaiRapor = 88;
    st.edu.institusi = { id: 'smp_swasta_t', name: 'SMP Swasta', group: 'swasta', biaya: 3_000_000, isAbroad: false };
    st.edu.tuitionArrears = { amount: 3_000_000, year: currentYear(st), parentHelpTried: false };
    st.npcs.filter((n) => n.group === 'parents').forEach((p) => {
      p.alive = true;
      p.closeness = 85;
      p.savings = 200_000_000;
      p.monthlySalary = 25_000_000;
      p.financeShared = true;
    });
    st.modalQueue = [];
    queueEducationTurnModals(st);
    assert.ok(st.edu._heldPromotion, `queueEducationTurnModals must record _heldPromotion for ${choice}`);
    assert.equal(st.edu.kelasAtauSemester, 1, 'Promotion must be held while tuitionArrears active');

    const res = resolveTuitionArrearsChoice(st, choice);
    assert.equal(res.ok, true, `${choice} should succeed`);
    assert.equal(res.resolved, true, `${choice} should resolve arrears`);
    assert.equal(st.edu.tuitionArrears, null);
    assert.equal(st.edu._heldPromotion, null);
    assert.equal(st.edu.kelasAtauSemester, 2, `${choice} should restore held promotion same year`);
  }
});

test('3. BPJS arrears charges actual amount, clears flags, and clears phone badge', () => {
  const s = makeState({ birthYear: 1998, age: 27, cash: 5_000_000 });
  s.char.country = 'Indonesia';
  s.char.bpjsStatus = 'menunggak';
  s.char.bpjsArrears = 1_200_000;
  s.char.bpjsPartialRestriction = true;
  s.char.bpjsSwitchedWithArrears = true;
  s.finance.loans = [];
  s.finance.properties = [];
  ensurePhoneState(s);
  s.phone.messages = [];

  const cashBefore = s.finance.cash;
  const res = requestBpjsOrSktm(s);
  assert.equal(res.ok, true);
  assert.equal(cashBefore - s.finance.cash, 1_200_000, 'Must deduct actual bpjsArrears');
  assert.equal(s.char.bpjsStatus, 'mandiri_aktif');
  assert.equal(s.char.bpjsArrears, 0);
  assert.equal(s.char.bpjsPartialRestriction, false);
  assert.equal(s.char.bpjsSwitchedWithArrears, false);
  assert.equal(getPhoneBadgeCount(s), 0, 'Phone badge should drop to 0 once BPJS arrears cleared');
});

test('4. Polaroid LULUS! stamp and Paling Melonjak badge tightened', () => {
  assert.notEqual(
    classifyJournalMoment({ text: 'Gagal lulus ujian kelulusan SMA tahun ini.', tone: 'bad', age: 18 }, 18)?.label,
    'LULUS!'
  );
  assert.notEqual(
    classifyJournalMoment({ text: 'Harus mengulang kelas setelah ujian kelulusan.', tone: 'warn', age: 18 }, 18)?.label,
    'LULUS!'
  );
  assert.notEqual(
    classifyJournalMoment({ text: 'Mengikuti ujian kelulusan SMA dengan deg-degan.', tone: 'neutral', age: 18 }, 18)?.label,
    'LULUS!'
  );
  assert.equal(
    classifyJournalMoment({ text: 'Resmi lulus SMA dengan nilai terbaik!', tone: 'good', age: 18 }, 18)?.label,
    'LULUS!'
  );

  const s = makeState({ age: 14 });
  const badRows = [
    { name: 'Matematika', score: 50, trend: 10 },
    { name: 'Bahasa', score: 48, trend: -15 },
    { name: 'IPA', score: 52, trend: -10 }
  ];
  assert.equal(
    buildReportBadges(s, badRows, 50, 30, 30, false, null).includes('Paling Melonjak'),
    false,
    'Last-rank crashing rapor must not earn Paling Melonjak'
  );

  const goodRows = [
    { name: 'Matematika', score: 80, trend: 10 },
    { name: 'Bahasa', score: 76, trend: 2 },
    { name: 'IPA', score: 75, trend: -1 }
  ];
  assert.equal(
    buildReportBadges(s, goodRows, 77, 10, 30, false, null).includes('Paling Melonjak'),
    true,
    'Improving non-last rapor with avg>=65 and totalTrend>=0 should earn Paling Melonjak'
  );
});

test('5. Loan rejection reason, habit hysteresis, SD ekskul/roles, and minor ribbon', () => {
  // Missing bank account should NOT blame SLIK OJK
  const borrower = makeState({ birthYear: 1998, age: 27, cash: 5_000_000 });
  borrower.char.licenses = { ...(borrower.char.licenses || {}), ktp: true };
  borrower.finance.slikCol = 1;
  borrower.finance.bankAccount = { opened: false, type: null, balance: 0 };
  const loanRes = takeLoanProduct(borrower, 'pinjol_legal', 2_000_000);
  assert.equal(loanRes.ok, false);
  assert.match(loanRes.msg, /rekening/i);
  assert.doesNotMatch(loanRes.msg, /SLIK OJK/i);

  // Habit flip hysteresis & 2-year cooldown
  const hState = makeState({ birthYear: 2000, age: 20 });
  hState.char.traits = ['Hemat'];
  hState.char.habitScore = { ...(hState.char.habitScore || {}), hemat: 3, boros: 0 };
  hState.char.traitFlipYear = {};
  // Small opposing score (post-decay: boros=3, hemat=2, diff=1 < 2) must not flip
  addHabitSignals(hState, { boros: 3 });
  assert.equal(hState.char.traits.includes('Hemat'), true, 'Small diff must not flip Hemat -> Boros');
  // Big lead flips Hemat -> Boros and records cooldown
  hState.char.habitScore.hemat = 2;
  hState.char.habitScore.boros = 4;
  addHabitSignals(hState, { boros: 1 });
  assert.equal(hState.char.traits.includes('Boros'), true);
  assert.equal(hState.char.traits.includes('Hemat'), false);
  assert.equal(hState.char.traitFlipYear['boros:hemat'], currentYear(hState));
  // Next year (cooldown active), diff 3 (< 5) must NOT flip back
  hState.char.age += 1;
  hState.char.habitScore.boros = 1;
  hState.char.habitScore.hemat = 2;
  addHabitSignals(hState, { hemat: 2 });
  assert.equal(hState.char.traits.includes('Boros'), true, 'Cooldown should block rapid ping-pong flip back');

  // SD ekskul rejection & SD_CLASS_ROLES hygiene
  const sd = makeState({ birthYear: 2010, age: 12 });
  sd.edu.statusAktif = 'aktif_sekolah';
  sd.edu.jenjangAktif = 'SD/MI';
  const ekRes = actionJoinEkskul(sd, 'pramuka');
  assert.equal(ekRes.ok, false);
  assert.equal(SD_CLASS_ROLES.some((r) => /OSIS|Ekskul|Kreator/i.test(r)), false);

  // Minor ribbon must NOT be Kepala Keluarga Teladan
  const kid = makeState({ birthYear: 2014, age: 12 });
  kid.char.stats.kebahagiaan = 90;
  kid.char.reputation.keluarga = 90;
  assert.equal(computeRibbon(kid), 'Anak Kesayangan Keluarga');
});

test('6. Names, religion/age event filters, fertility/adoption/friend, future plans, WNI & phone upgrade', () => {
  // Gender-clean middle names across 30 seeds per gender
  for (const [culture, pool] of Object.entries(CULTURAL_NAME_POOLS)) {
    const allowedM = new Set(pool.middleM || []);
    const allowedF = new Set(pool.middleF || []);
    const onlyF = new Set([...allowedF].filter((m) => !allowedM.has(m)));
    const onlyM = new Set([...allowedM].filter((m) => !allowedF.has(m)));
    for (let seed = 1; seed <= 30; seed++) {
      const mProf = pickNameProfile(new SeededRNG(seed * 97), 'L', 2005, { culture });
      const mParts = mProf.fullName.split(/\s+/);
      if (mParts.length >= 3) assert.equal(onlyF.has(mParts[1]), false, `${culture} male got female middle ${mParts[1]}`);
      const fProf = pickNameProfile(new SeededRNG(seed * 101), 'P', 2005, { culture });
      const fParts = fProf.fullName.split(/\s+/);
      if (fParts.length >= 3) assert.equal(onlyM.has(fParts[1]), false, `${culture} female got male middle ${fParts[1]}`);
    }
  }

  // Numeric manual surname ignored & Batak marga stays batak even for Hindu in Medan
  const numName = makeState({ name: 'Tes Tahun 1900', birthYear: 2000, seed: 55 });
  const dad = numName.npcs.find((n) => n.id === 'npc_ayah');
  if (dad) assert.doesNotMatch(dad.name, /\b1900\b/, 'Father surname must not inherit numeric token 1900');
  const batakProf = pickNameProfile(new SeededRNG(77), 'L', 2000, { cityId: 'medan', religion: 'Hindu', familySurname: 'Lubis' });
  assert.equal(batakProf.culture, 'batak');

  // Religion condition filtering
  const nonMuslim = makeState({ religion: 'Kristen Protestan', age: 10 });
  const muslim = makeState({ religion: 'Islam', age: 10 });
  assert.equal(matchesScenarioCondition(nonMuslim, { religion: 'Islam' }), false);
  assert.equal(matchesScenarioCondition(muslim, { religion: 'Islam' }), true);
  assert.equal(matchesPhaseEventCond(nonMuslim, { religion: 'Islam' }), false);
  assert.equal(matchesPhaseEventCond(muslim, { religion: 'Islam' }), true);
  const lebaranEvt = RANDOM_ANNUAL_EVENTS.find((e) => /Amplop Lebaran Pertama/i.test(e.title));
  assert.equal(lebaranEvt?.cond?.religion, 'Islam');
  const bal02 = PHASE_EVENTS_A.find((e) => e.id === 'bal_02');
  const bal15 = PHASE_EVENTS_A.find((e) => e.id === 'bal_15');
  assert.equal(bal02?.cond?.minAge, 2);
  assert.equal(bal15?.cond?.minAge, 2);
  const age0 = makeState({ age: 0 });
  const balitaAge0 = PHASE_EVENTS_A.filter((e) => e.phase === 'balita' && matchesPhaseEventCond(age0, e.cond));
  assert.ok(balitaAge0.length >= 1, 'Age 0 should still have eligible balita events');
  assert.equal(balitaAge0.some((e) => e.id === 'bal_02' || e.id === 'bal_15'), false);

  // Fertility sterilization & hookup safety
  const fert = makeState({ birthYear: 1995, age: 30, gender: 'P', cash: 20_000_000 });
  const sterilRes = runActivityOption(fert, 'fertility', 'steril', { mode: 'self' });
  assert.equal(sterilRes.ok, true);
  assert.equal(fert.char.sterilized, true);
  const revRes = runActivityOption(fert, 'fertility', 'toggle_kb', { mode: 'self' });
  assert.equal(revRes.ok, false, 'Sterilization must not be reversible via toggle_kb');

  const gay = makeState({ birthYear: 1998, age: 27, gender: 'P', cash: 5_000_000 });
  gay.char.orientation = 'Gay/Lesbian';
  for (let i = 0; i < 15; i++) {
    gay.quotas = { act: {} };
    runActivityOption(gay, 'dating', 'hookup', { mode: 'self' });
  }
  assert.equal(Boolean(gay.char.pregnant), false, 'Gay/Lesbian hookup must not cause pregnancy');

  // Adoption birthYear consistency
  const adopter = makeState({ birthYear: 1990, age: 35, cash: 50_000_000 });
  const adRes = runActivityOption(adopter, 'adoption', 'adopsi_kerabat', { mode: 'self' });
  assert.equal(adRes.ok, true);
  const child = adopter.npcs.find((n) => n.role === 'Anak Angkat');
  assert.ok(child);
  assert.equal(child.birthYear, currentYear(adopter) - child.age);

  // Organic friend job age-appropriate for minor
  let createdFriend = null;
  for (let seed = 1; seed <= 40 && !createdFriend; seed++) {
    const kidF = makeState({ birthYear: 2015, age: 9, seed: seed * 13 });
    kidF.edu.statusAktif = 'aktif_sekolah';
    kidF.edu.jenjangAktif = 'SD/MI';
    kidF.npcs = kidF.npcs.filter((n) => n.group !== 'friends');
    kidF.modalQueue = [];
    evaluateSocialCircleDynamics(kidF);
    const req = kidF.modalQueue.find((m) => m.type === 'friend_request');
    if (req?.candidate) createdFriend = req.candidate;
  }
  assert.ok(createdFriend, 'Should generate an organic friend request across seeds');
  assert.notEqual(createdFriend.job, 'Karyawan', 'Minor organic friend must not have job Karyawan');
  assert.match(createdFriend.job, /Pelajar|Balita|Anak/i);

  // Future plans: netWorth uses l.amount, cpns uses actCat hukum, college plans require SMA at 18+
  const fp = makeState({ birthYear: 2005, age: 20, cash: 10_000_000 });
  fp.finance.loans = [{ id: 'l1', amount: 4_000_000, balance: 0 }];
  fp.edu.ijazahList = ['SD/MI', 'SMP/MTs'];
  fp.edu.statusAktif = 'lulus_sekolah';
  const cpnsPlan = FUTURE_PLANS_CATALOG.find((p) => p.id === 'karier_cpns_bumn');
  assert.ok(cpnsPlan);
  const cpnsEval = evaluatePlan(fp, cpnsPlan);
  assert.equal(cpnsEval.reqs.some((r) => r.actCat === 'lisensi'), false, 'cpns plan must not use invalid actCat lisensi');
  const collegePlan = FUTURE_PLANS_CATALOG.find((p) => p.id === 'ptn_snbp_kip');
  assert.ok(collegePlan);
  const colEval = evaluatePlan(fp, collegePlan);
  assert.equal(colEval.reqs.some((r) => /SMA\/SMK/i.test(r.label)), true, 'College plan must show SMA/SMK requirement at age >= 18 without SMA');
  assert.equal(getFinanceSnapshot(fp).netWorth, 6_000_000);

  // Era-aware KTP label & WNI activity options & IKD phone upgrade
  const s1987 = makeState({ birthYear: 1970, age: 17, cash: 1_000_000 });
  const ktp87 = issueKtp(s1987);
  assert.equal(ktp87.ok, true);
  assert.doesNotMatch(ktp87.msg, /e-KTP/i);
  assert.match(ktp87.msg, /KTP/);

  const s2020 = makeState({ birthYear: 2003, age: 17, cash: 1_000_000 });
  const ktp20 = issueKtp(s2020);
  assert.equal(ktp20.ok, true);
  assert.match(ktp20.msg, /e-KTP/);

  const minorLicOpts = getActivitySubOptions(makeState({ birthYear: 2012, age: 10 }), 'licences');
  assert.equal(minorLicOpts.some((o) => o.id === 'kia'), true);

  const adultWni = makeState({ birthYear: 1998, age: 27, cash: 25_000_000 });
  adultWni.char.licenses = { ktp: true, ikd: true, ikdNeedsReverify: false, ikdQrVerified: true };
  adultWni.char.bpjsStatus = 'mandiri_aktif';
  const adultLicOpts = getActivitySubOptions(adultWni, 'licences');
  assert.equal(adultLicOpts.some((o) => o.id === 'ikd'), true);
  assert.equal(adultLicOpts.some((o) => o.id === 'npwp'), true);

  adultWni.char.dtsen = { desil: 6, misclassified: true };
  const docOpts = getActivitySubOptions(adultWni, 'doctor');
  assert.equal(docOpts.some((o) => o.id === 'sanggah_dtsen'), true);
  assert.equal(docOpts.some((o) => o.id === 'ganti_kelas_bpjs'), true);

  const buyHp = buyShopItem(adultWni, 'toko_elektronik', 'gd_hp_mid', { payMethod: 'cash' });
  assert.equal(buyHp.ok, true);
  assert.equal(adultWni.char.licenses.ikdNeedsReverify, true, 'Buying a new phone with active IKD should trigger reverify');
});

test('7. Static UI/CSS regression checks', () => {
  const prof = fs.readFileSync(path.join(ROOT, 'ui/profile-modal.js'), 'utf8');
  assert.equal(prof.includes('state.assets'), false, 'profile-modal must not reference nonexistent state.assets');
  assert.equal(prof.includes('edu.ekskulAktif'), true);
  assert.equal(prof.includes('car.businesses'), true);
  assert.equal(prof.includes('rapor?.rows'), true);

  const assetsTab = fs.readFileSync(path.join(ROOT, 'ui/screens/assets-tab.js'), 'utf8');
  assert.equal(assetsTab.includes('bank_account_modal'), true);

  const phoneModals = fs.readFileSync(path.join(ROOT, 'ui/phone-modals.js'), 'utf8');
  assert.equal(phoneModals.includes('bank_account_modal'), true);
  assert.equal(phoneModals.includes('social_media_modal'), true);
  assert.match(phoneModals, /defaultMethod === 'cod'\s*\?\s*' selected'/);

  const css = fs.readFileSync(path.join(ROOT, 'styles/app.css'), 'utf8');
  assert.equal(css.includes('[data-theme="album-night"] .btn-primary'), true);
  assert.equal(css.includes('[data-theme="album-night"] .bl-ribbon'), true);
  assert.match(css, /\.shop-cta-wrap\s*\{[^}]*padding-bottom:\s*64px/);

  const settingsMod = fs.readFileSync(path.join(ROOT, 'ui/settings-modal.js'), 'utf8');
  assert.equal(settingsMod.includes('ktp_mandatory'), true);
  assert.equal(settingsMod.includes('edu_quiz'), true);
  assert.equal(settingsMod.includes('ktp_prompt'), false);

  const albumCss = fs.readFileSync(path.join(ROOT, 'styles/album.css'), 'utf8');
  assert.equal(albumCss.includes('.album-btn-sec:disabled'), true);
});

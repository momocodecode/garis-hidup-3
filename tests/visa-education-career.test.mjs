import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { resetAnnualQuotas } from '../engine/rules.js?v=v13';
import { getFinanceSnapshot } from '../engine/finance-engine.js?v=v13';
import {
  ABROAD_COUNTRIES, getCountryRule, computeStudyVisa, computePostStudyVisa
} from '../data/visa-rules-data.js?v=v13';
import { EMIGRATION_COUNTRIES } from '../data/activities-data.js?v=v13';
import { UNIVERSITIES } from '../data/education-data.js?v=v13';
import {
  ensureAbroadEduFields, depositBlockedAccount, refundBlockedAccount,
  relocateCharacterAbroad, returnCharacterToIndonesia,
  canUpgradeToPermanentResident, upgradeToPermanentResident,
  resolveAbroadGraduationDecision, startAusbildungGermany,
  startWhvAustralia, extendWhvAustralia
} from '../engine/abroad-engine.js?v=v13';
import {
  initiateJobApplication, finalizeJobApplication, enterH1bLottery,
  firePlayer, workAction
} from '../engine/career-assets-engine.js?v=v13';
import { getActivitySubOptions, runActivityOption } from '../engine/activity-engine.js?v=v13';
import { getLokerListings } from '../engine/phone-engine.js?v=v13';

function makeAdultState(opts = {}) {
  const s = createNewGame({ name: 'Budi Uji', gender: 'L', cityId: 'jakarta', startYear: opts.startYear || 2004 });
  s.char.age = opts.age ?? 22;
  s.char.licenses.ktp = true;
  s.char.licenses.paspor = true;
  s.char.skckClean = true;
  s.char.stats.kecerdasan = 90;
  s.char.languages = { inggris: 80, mandarin: 70, jerman_arab: 70, jepang: 70, korea: 70 };
  s.edu.ijazahTertinggi = opts.ijazah || 'S1';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA', opts.ijazah || 'S1'];
  s.edu.statusAktif = 'lulus_tamat';
  s.finance.cash = opts.cash ?? 500_000_000;
  s.finance.bankAccount = { opened: true, type: 'reguler', bankName: 'BNI', balance: opts.bank ?? 0, openedYear: 2024 };
  s.modalQueue = [];
  ensureAbroadEduFields(s);
  return s;
}

test('17 negara nyata tersedia penuh di katalog visa, emigrasi, dan kampus LN (tanpa slice 4)', () => {
  assert.equal(ABROAD_COUNTRIES.length, 17);
  assert.equal(EMIGRATION_COUNTRIES.length, 17);

  const uniCountries = new Set(UNIVERSITIES.filter((u) => u.isAbroad).map((u) => u.country));
  for (const c of ABROAD_COUNTRIES) {
    assert.ok(uniCountries.has(c.name), `Kampus luar negeri untuk ${c.name} harus tersedia`);
  }

  const s = makeAdultState();
  const emiOpts = getActivitySubOptions(s, 'emigrate');
  const countryOpts = emiOpts.filter((o) => o.id.startsWith('emi_'));
  assert.equal(countryOpts.length, 17, 'Semua 17 negara emigrasi harus tampil tanpa .slice(0,4)');
  assert.ok(emiOpts.some((o) => o.id === 'prog_ausbildung_de'));
  assert.ok(emiOpts.some((o) => o.id === 'prog_whv_au'));
});

test('AS OPT STEM 3 th vs Non-STEM 1 th, lotre H-1B 1x/th, dan Fulbright J-1 wajib pulang 2 th', () => {
  const stem = computePostStudyVisa('Amerika Serikat', { degreeLevel: 'S1', majorId: 'informatika', graduationYear: 2026 });
  assert.equal(stem.visa.yearsLeft, 3);
  const nonStem = computePostStudyVisa('Amerika Serikat', { degreeLevel: 'S1', majorId: 'hukum', graduationYear: 2026 });
  assert.equal(nonStem.visa.yearsLeft, 1);

  // H-1B lottery 1x/year cap + keep working on OPT if lottery fails
  const s = makeAdultState();
  relocateCharacterAbroad(s, { country: 'Amerika Serikat', visa: stem.visa });
  const hire = finalizeJobApplication(s, 'abroad_swe', true);
  assert.equal(hire.ok, true);
  assert.equal(s.char.visa.category, 'post_study_open'); // Still on OPT!
  assert.equal(s.career.jobId, 'abroad_swe');

  const lot1 = enterH1bLottery(s, 'Helios Cloud', { forceLose: true });
  assert.equal(lot1.ok, true);
  assert.equal(lot1.won, false);
  assert.equal(s.career.jobId, 'abroad_swe', 'Tetap bekerja & menerima gaji selama OPT aktif walau gagal lotre');

  const lot2SameYear = enterH1bLottery(s, 'Helios Cloud', { forceWin: true });
  assert.equal(lot2SameYear.ok, false);
  assert.equal(lot2SameYear.alreadyTried, true);

  resetAnnualQuotas(s);
  const lotNextYear = enterH1bLottery(s, 'Helios Cloud', { forceWin: true });
  assert.equal(lotNextYear.ok, true);
  assert.equal(lotNextYear.won, true);
  assert.equal(s.char.visa.category, 'work_sponsored');
  assert.equal(s.char.visa.code, 'H-1B');

  // Fulbright J-1 blocks US work & repays after 2 years in Indonesia
  const j1State = makeAdultState();
  const j1Visa = computeStudyVisa('Amerika Serikat', { scholarshipId: 'beasiswa_fulbright', years: 2 });
  assert.equal(j1Visa.code, 'J-1');
  assert.equal(j1Visa.homeResidency2Y, true);
  assert.equal(j1Visa.homeResidencyYearsLeft, 2);
  relocateCharacterAbroad(j1State, { country: 'Amerika Serikat', visa: j1Visa });

  const blockedApply = initiateJobApplication(j1State, 'abroad_swe');
  assert.equal(blockedApply.ok, false);
  assert.match(blockedApply.msg, /J-1/);

  const lokerBlocked = getLokerListings(j1State).find((x) => x.id === 'abroad_swe');
  assert.equal(lokerBlocked?.eligible, false);

  returnCharacterToIndonesia(j1State);
  assert.equal(j1State.char.visa.homeResidency2Y, true);
  assert.equal(j1State.char.visa.homeResidencyYearsLeft, 2);

  j1State.modalQueue = [];
  advanceTurn(j1State);
  assert.equal(j1State.char.visa.homeResidencyYearsLeft, 1);
  j1State.modalQueue = [];
  advanceTurn(j1State);
  assert.equal(j1State.char.visa.homeResidencyYearsLeft, 0);
  assert.equal(j1State.char.visa.homeResidency2Y, false);
});

test('Blocked Account Jerman masuk aset & netWorth, lalu dikembalikan saat lulus/DO/pulang', () => {
  const s = makeAdultState({ cash: 100_000_000, bank: 200_000_000 });
  const before = getFinanceSnapshot(s);
  const dep = depositBlockedAccount(s, 205_000_000, 'Jerman');
  assert.equal(dep.ok, true);
  assert.equal(s.char.visa.blockedAccountAmount, 205_000_000);

  const during = getFinanceSnapshot(s);
  assert.equal(during.blockedAccountAmount, 205_000_000);
  assert.equal(during.totalAssets, before.totalAssets, 'Blocked Account harus tetap dihitung di totalAssets');
  assert.equal(during.netWorth, before.netWorth, 'Blocked Account harus tetap dihitung di netWorth');

  relocateCharacterAbroad(s, { country: 'Jerman', reason: 'kuliah_ln' });
  const back = returnCharacterToIndonesia(s);
  void back;
  assert.equal(s.char.visa.blockedAccountAmount, 0);
  const after = getFinanceSnapshot(s);
  assert.equal(after.totalAssets, before.totalAssets, 'Dana Blocked Account kembali utuh tanpa duplikasi');

  // Double refund safe
  const r2 = refundBlockedAccount(s, 'uji');
  assert.equal(r2.refunded, 0);
});

test('UK Graduate Visa cutoff 2027 (integer), Australia 485 batas usia, dan Kanada PR 3 th', () => {
  const uk2026 = computePostStudyVisa('Inggris', { degreeLevel: 'S1', graduationYear: 2026 });
  assert.equal(uk2026.visa.yearsLeft, 2);
  const uk2027 = computePostStudyVisa('Inggris', { degreeLevel: 'S2', graduationYear: 2027 });
  assert.equal(uk2027.visa.yearsLeft, 1);
  assert.match(uk2027.visa.label, /18 bln/);
  const ukPhd = computePostStudyVisa('Inggris', { degreeLevel: 'S3', graduationYear: 2028 });
  assert.equal(ukPhd.visa.yearsLeft, 3);

  const auTooOld = computePostStudyVisa('Australia', { degreeLevel: 'S1', age: 36 });
  assert.equal(auTooOld.visa, null);
  const auPhdOk = computePostStudyVisa('Australia', { degreeLevel: 'S3', age: 45 });
  assert.equal(auPhdOk.visa.yearsLeft, 3);

  const ca = makeAdultState();
  relocateCharacterAbroad(ca, { country: 'Kanada', visaStatus: 'work' });
  ca.char.foreignWorkYears = 3;
  assert.equal(canUpgradeToPermanentResident(ca).ok, true, 'Kanada PR hanya butuh 3 th kerja');
  assert.equal(upgradeToPermanentResident(ca).ok, true);
});

test('UEA & Arab Saudi pajak 0% dan prAllowed false; Jepang 28 jam & pelanggaran lembur', () => {
  const uae = makeAdultState();
  relocateCharacterAbroad(uae, { country: 'UEA (Dubai)', visaStatus: 'work' });
  assert.equal(uae.char.visa.taxRate, 0);
  uae.char.foreignWorkYears = 10;
  assert.equal(canUpgradeToPermanentResident(uae).ok, false, 'UEA tidak mengizinkan PR');
  uae.career.jobId = 'abroad_swe';
  uae.career.title = 'Software Engineer Global';
  uae.career.isAbroadJob = true;
  uae.career.salary = 20_000_000;
  uae.modalQueue = [];
  advanceTurn(uae);
  assert.equal(uae.finance.lastForeignTaxPaid, 0, 'Pajak penghasilan UEA harus 0');

  const saudi = getCountryRule('Arab Saudi');
  assert.equal(saudi.taxRate, 0);
  assert.equal(saudi.prAllowed, false);

  const jp = makeAdultState();
  relocateCharacterAbroad(jp, { country: 'Jepang', reason: 'kuliah_ln' });
  assert.equal(jp.char.visa.maxPartTimeHours, 28);
  const over = runActivityOption(jp, 'emigrate', 'abroad_parttime_overtime');
  assert.equal(over.ok, true);
  assert.equal(jp.char.visa.violationCount, 1);
});

test('Ausbildung Jerman (3 th → Job-Seeker), WHV Australia (+1 th), dan blokir penjara', () => {
  const jailed = makeAdultState();
  jailed.char.inPrison = true;
  assert.equal(startAusbildungGermany(jailed).ok, false);
  assert.equal(startWhvAustralia(jailed).ok, false);

  const de = makeAdultState({ ijazah: 'SMA', cash: 200_000_000 });
  const startDe = startAusbildungGermany(de);
  assert.equal(startDe.ok, true);
  assert.equal(de.char.country, 'Jerman');
  assert.equal(de.char.visa.category, 'ausbildung');
  for (let i = 0; i < 3; i++) {
    de.modalQueue = [];
    advanceTurn(de);
  }
  assert.equal(de.char.visa.category, 'post_study_open');
  assert.equal(de.char.visa.yearsLeft, 2);

  const au = makeAdultState({ age: 25, cash: 200_000_000 });
  assert.equal(startWhvAustralia(au).ok, true);
  assert.equal(au.char.visa.category, 'whv');
  au.career.jobId = 'abroad_hospitality';
  au.career.abroadGroup = 'layanan';
  assert.equal(extendWhvAustralia(au).ok, true);
  assert.equal(au.char.visa.yearsLeft, 2);
});

test('PHK/resign kerja sponsor → grace_period 1 th; PR tetap aman', () => {
  const s = makeAdultState();
  relocateCharacterAbroad(s, { country: 'Singapura', visaStatus: 'work' });
  s.career.jobId = 'abroad_swe';
  s.career.title = 'SWE';
  s.career.company = 'Helios';
  s.career.salary = 20_000_000;
  s.career.isAbroadJob = true;
  s.career.isRemote = false;

  firePlayer(s, 'uji PHK');
  assert.equal(s.char.visa.category, 'grace_period');
  assert.equal(s.char.visa.yearsLeft, 1);

  s.modalQueue = [];
  advanceTurn(s);
  assert.equal(s.char.country, 'Indonesia', 'Grace period habis tanpa sponsor baru harus pulang otomatis');

  // PR remains safe after resign
  const pr = makeAdultState();
  relocateCharacterAbroad(pr, { country: 'Kanada', visaStatus: 'pr' });
  pr.career.jobId = 'abroad_swe';
  pr.career.title = 'SWE';
  pr.career.company = 'Helios';
  pr.career.salary = 20_000_000;
  pr.career.isAbroadJob = true;
  pr.career.isRemote = false;
  workAction(pr, 'resign');
  assert.equal(pr.char.visa.category, 'pr');
  assert.equal(pr.char.country, 'Kanada');
});

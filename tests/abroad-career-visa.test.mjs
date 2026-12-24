import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import {
  ensureAbroadEduFields,
  relocateCharacterAbroad,
  resolveAbroadGraduationDecision,
  returnCharacterToIndonesia,
  canUpgradeToPermanentResident,
  upgradeToPermanentResident
} from '../engine/abroad-engine.js?v=v13';
import {
  getAvailableJobsForState,
  initiateJobApplication,
  finalizeJobApplication
} from '../engine/career-assets-engine.js?v=v13';
import { getLokerListings } from '../engine/phone-engine.js?v=v13';
import { applyAnnualLifestyle } from '../engine/finance-engine.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { getActivitySubOptions, runActivityOption } from '../engine/activity-engine.js?v=v13';
import { getAbroadEconomyProfile, ABROAD_JOBS } from '../data/abroad-jobs-data.js?v=v13';

function makeAbroadAdult({ country = 'Jepang', abroadCity = 'Tokyo', ijazah = 'S1', inggris = 75, intel = 85 } = {}) {
  const s = createNewGame({
    name: 'Raka Global',
    gender: 'L',
    birthYear: 1998,
    cityId: 'jakarta',
    religion: 'Islam',
    strata: 'menengah',
    seed: 42
  });
  s.char.age = 24;
  s.char.birthYear = 1998;
  s.char.skckClean = true;
  s.char.livingWithParents = false;
  s.char.licenses = { ...(s.char.licenses || {}), ktp: true, paspor: true };
  s.char.stats.kecerdasan = intel;
  s.char.languages = { ...(s.char.languages || {}), inggris, jepang: 60 };
  s.char.traits = [...(s.char.traits || []), 'Wawasan Global'];
  s.edu.ijazahTertinggi = ijazah;
  s.edu.ijazahList = ['SD/MI', 'SMP/MTs', 'SMA/MA', ijazah];
  s.edu.statusAktif = 'lulus';
  s.finance.cash = 250000000;
  s.finance.lifestyle = 'sederhana';
  ensureAbroadEduFields(s);
  relocateCharacterAbroad(s, {
    country,
    abroadCity,
    preserveSchool: false,
    reason: 'kuliah_s1_ln'
  });
  return s;
}

test('Isolasi lowongan domestik vs luar negeri di Career Engine & LokerKu', () => {
  const abroad = makeAbroadAdult({ country: 'Singapura', abroadCity: 'Singapura' });
  const dom = createNewGame({ name: 'Budi', gender: 'L', birthYear: 1998, cityId: 'jakarta', religion: 'Islam', strata: 'menengah', seed: 11 });
  dom.char.age = 24;
  dom.char.licenses.ktp = true;
  dom.edu.ijazahTertinggi = 'S1';

  const abroadPool = getAvailableJobsForState(abroad);
  assert.ok(abroadPool.some((j) => j.id === 'abroad_swe'));
  assert.ok(abroadPool.every((j) => j.isAbroadJob));

  const domPool = getAvailableJobsForState(dom);
  assert.ok(!domPool.some((j) => j.id === 'abroad_swe'));

  // Lowongan domestik terkunci saat di luar negeri
  const blockDom = initiateJobApplication(abroad, 'swe');
  assert.equal(blockDom.ok, false);
  assert.match(blockDom.msg, /domestik/i);

  // Lowongan LN non-remote terkunci saat di Indonesia
  const blockAbroad = initiateJobApplication(dom, 'abroad_swe');
  assert.equal(blockAbroad.ok, false);
  assert.match(blockAbroad.msg, /luar negeri/i);

  // LokerKu di luar negeri menampilkan ABROAD_JOBS
  const lokerAbroad = getLokerListings(abroad);
  assert.ok(lokerAbroad.length > 0);
  assert.ok(lokerAbroad.every((j) => j.isAbroadJob));
  const sweListing = lokerAbroad.find((j) => j.id === 'abroad_swe');
  assert.ok(sweListing?.eligible);

  // LokerKu di Indonesia menampilkan lowongan domestik
  const lokerDom = getLokerListings(dom);
  assert.ok(lokerDom.every((j) => !j.isAbroadJob));
});

test('Siklus visa: student -> post_study (2 th) -> work -> PR (5 th & SKCK bersih)', () => {
  const s = makeAbroadAdult({ country: 'Jepang', abroadCity: 'Tokyo' });
  assert.equal(s.char.visaStatus, 'student');

  // Lulus kuliah LN dan pilih stay_abroad tanpa bond
  s.edu.bondRule = 'bebas';
  s.edu.bondStatus = 'none';
  const grad = resolveAbroadGraduationDecision(s, 'stay_abroad');
  assert.equal(grad.ok, true);
  assert.equal(s.char.visaStatus, 'post_study');
  assert.equal(s.char.visaYearsLeft, 1); // Jepang Designated Activities = 1 th (post_study_limited)

  // Part-time visa tersedia saat post_study
  const emiOpts = getActivitySubOptions(s, 'emigrate');
  assert.ok(emiOpts.some((o) => o.id === 'abroad_parttime_visa'));
  const ptRes = runActivityOption(s, 'emigrate', 'abroad_parttime_visa');
  assert.equal(ptRes.ok, true);

  // Diterima kerja penuh waktu LN -> visa naik ke work + rekan kerja internasional
  s.edu.kaderisasiAlumni = { aktif: true, nama: 'Jaringan Global' };
  let hired = false;
  for (let i = 0; i < 20 && !hired; i++) {
    s.quotas.jobApply = 0;
    const res = finalizeJobApplication(s, 'abroad_swe', true);
    if (res.ok) hired = true;
  }
  assert.equal(hired, true, 'Seharusnya diterima sebagai Software Engineer Global');
  assert.equal(s.char.visaStatus, 'work');
  assert.equal(s.char.visaYearsLeft, 0);
  assert.equal(s.career.isAbroadJob, true);
  assert.equal(s.career.abroadCountry, 'Jepang');
  assert.ok((s.career.coworkers || []).length >= 4);

  // Belum memenuhi 5 tahun kerja LN -> PR ditolak
  assert.equal(canUpgradeToPermanentResident(s).ok, false);
  assert.equal(upgradeToPermanentResident(s).ok, false);

  // 5 tahun kerja LN tapi SKCK kotor -> PR ditolak
  s.char.foreignWorkYears = 5;
  s.char.skckClean = false;
  assert.equal(canUpgradeToPermanentResident(s).ok, false);

  // 5 tahun kerja LN + SKCK bersih -> PR disetujui
  s.char.skckClean = true;
  assert.equal(canUpgradeToPermanentResident(s).ok, true);
  const prRes = upgradeToPermanentResident(s);
  assert.equal(prRes.ok, true);
  assert.equal(s.char.visaStatus, 'pr');
});

test('Hitung mundur Visa Post-Study saat menganggur dan auto-return ke Indonesia', () => {
  const s = makeAbroadAdult({ country: 'Australia', abroadCity: 'Melbourne' });
  delete s.char.visa;
  s.char.visaStatus = 'post_study';
  s.char.visaYearsLeft = 2;
  s.career.jobId = null;
  s.edu.statusAktif = 'lulus';

  advanceTurn(s);
  assert.equal(s.char.country, 'Australia');
  assert.equal(s.char.visaStatus, 'post_study');
  assert.equal(s.char.visaYearsLeft, 1);

  s.modalQueue = [];
  advanceTurn(s);
  assert.equal(s.char.country, 'Indonesia');
  assert.equal(s.char.visaStatus, 'none');
  assert.equal(s.char.visaYearsLeft, 0);
});

test('Pajak LN, biaya hidup dikali indeks negara, skip PPh 21 & JHT, dan auto-exempt LPDP di PBB/World Bank', () => {
  const s = makeAbroadAdult({ country: 'Amerika Serikat', abroadCity: 'New York', intel: 90, inggris: 85 });
  const domRef = createNewGame({ name: 'Ref', gender: 'L', birthYear: 1998, cityId: 'jakarta', religion: 'Islam', strata: 'menengah', seed: 42 });
  domRef.char.age = 24;
  domRef.char.livingWithParents = false;
  domRef.finance.cash = 250000000;
  domRef.finance.lifestyle = 'sederhana';

  // Biaya hidup tahunan AS jauh lebih tinggi dari Indonesia
  const abroadLife = applyAnnualLifestyle(s, 2022);
  const domLife = applyAnnualLifestyle(domRef, 2022);
  const usEcon = getAbroadEconomyProfile('Amerika Serikat');
  assert.ok(abroadLife.cost > domLife.cost * (usEcon.livingCostMult - 0.1));

  // Diterima di Staf Organisasi Internasional (PBB/World Bank/ADB) saat ikatan dinas LPDP aktif -> exempt otomatis
  s.edu.bondRule = 'lpdp_wajib_pulang_2n';
  s.edu.bondStatus = 'pending';
  s.edu.bondYearsLeft = 8;
  s.edu.kaderisasiAlumni = { aktif: true, nama: 'Mentor PBB' };
  let hiredIo = false;
  for (let i = 0; i < 20 && !hiredIo; i++) {
    s.quotas.jobApply = 0;
    const res = finalizeJobApplication(s, 'abroad_io_staff', true);
    if (res.ok) hiredIo = true;
  }
  assert.equal(hiredIo, true);
  assert.equal(s.edu.bondStatus, 'exempt');
  assert.equal(s.career.isAbroadJob, true);

  // Setahun bekerja di AS: foreignWorkYears +1, bayar pajak AS, skip PPh 21 & JHT
  const jhtBefore = s.finance.jhtBalance || 0;
  const pphBefore = s.finance.lastPph21Paid || 0;
  advanceTurn(s);
  assert.equal(s.char.foreignWorkYears, 1);
  assert.equal(s.finance.jhtBalance || 0, jhtBefore);
  assert.equal(s.finance.lastPph21Paid || 0, pphBefore);
  assert.ok((s.finance.lastForeignTaxPaid || 0) > 0);
});

test('Pekerjaan remote global tetap berjalan saat pulang ke Indonesia, sedangkan pekerjaan non-remote LN berhenti', () => {
  const sRemote = makeAbroadAdult({ country: 'Belanda', abroadCity: 'Amsterdam', inggris: 70, intel: 80 });
  const remoteDef = ABROAD_JOBS.find((j) => j.id === 'abroad_remote_dev');
  assert.ok(remoteDef?.isRemote);
  sRemote.edu.kaderisasiAlumni = { aktif: true, nama: 'Remote Mentor' };
  let hiredRemote = false;
  for (let i = 0; i < 20 && !hiredRemote; i++) {
    sRemote.quotas.jobApply = 0;
    if (finalizeJobApplication(sRemote, 'abroad_remote_dev', true).ok) hiredRemote = true;
  }
  assert.equal(hiredRemote, true);
  returnCharacterToIndonesia(sRemote);
  assert.equal(sRemote.char.country, 'Indonesia');
  assert.equal(sRemote.char.visaStatus, 'none');
  assert.equal(sRemote.career.jobId, 'abroad_remote_dev');
  assert.equal(sRemote.career.isRemote, true);

  // Non-remote LN berhenti saat pulang ke Indonesia
  const sOnsite = makeAbroadAdult({ country: 'Jepang', abroadCity: 'Tokyo', inggris: 75, intel: 85 });
  sOnsite.edu.kaderisasiAlumni = { aktif: true, nama: 'Onsite Mentor' };
  let hiredOnsite = false;
  for (let i = 0; i < 20 && !hiredOnsite; i++) {
    sOnsite.quotas.jobApply = 0;
    if (finalizeJobApplication(sOnsite, 'abroad_swe', true).ok) hiredOnsite = true;
  }
  assert.equal(hiredOnsite, true);
  returnCharacterToIndonesia(sOnsite);
  assert.equal(sOnsite.char.country, 'Indonesia');
  assert.equal(sOnsite.career.jobId, null);
  assert.equal(sOnsite.career.isAbroadJob, false);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import {
  enrollInstitution,
  getSchoolsForLevel,
  resolveQuizResult,
  queueEducationTurnModals,
  getAvailableGradPrograms,
  enrollGradProgram,
  getCollegeProgressLabel,
  getReportSlotsForState
} from '../engine/education-engine.js?v=v13';
import { acceptPlanSelectionOffer, ensurePlansState } from '../engine/future-plans-engine.js?v=v13';
import { computeLpdpBondRule, evaluateAbroadTrackEligibility } from '../engine/abroad-engine.js?v=v13';
import { UNIVERSITIES, GRAD_PROGRAMS } from '../data/education-data.js?v=v13';

function makeBaseState(birthYear = 2008) {
  return createNewGame({
    name: 'Nadia Tester',
    gender: 'P',
    birthYear,
    cityId: 'jakarta',
    strata: 'menengah_atas',
    religion: 'Islam',
    skinTone: '#e8c4a0',
    hairColor: '#222222',
    hairStyle: 0
  });
}

test('1. Menerima tawaran future-plans pasca lulus SMA mereset studyYear=1, kelasAtauSemester=1, menghapus kuis basi, dan butuh 4 tahun untuk lulus S1', () => {
  const s = makeBaseState(2008);
  s.char.age = 18;
  s.edu.statusAktif = 'lulus_tamat';
  s.edu.jenjangAktif = 'SMA/MA';
  s.edu.kelasAtauSemester = 12;
  s.edu.ijazahTertinggi = 'SMA';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA'];
  // Sisipkan kuis SMA basi
  s.modalQueue = [{ type: 'edu_quiz', isFinal: true, expectedJenjang: 'SMA/MA', questions: [] }];

  ensurePlansState(s);
  s.plans.registrations.ptn_snbp_kip = {
    status: 'passed',
    accepted: false,
    yearRegistered: 2025,
    resultAge: 18
  };

  const acc = acceptPlanSelectionOffer(s, 'ptn_snbp_kip');
  assert.equal(acc.ok, true);
  assert.equal(s.edu.degreeLevel, 'S1');
  assert.equal(s.edu.studyYear, 1);
  assert.equal(s.edu.targetDurationYears, 4);
  assert.equal(s.edu.kelasAtauSemester, 1);
  assert.equal(s.modalQueue.some((m) => m.type === 'edu_quiz'), false);

  // Kuis SMA basi ditolak dan tidak meluluskan S1
  const staleRes = resolveQuizResult(s, true, 10, 10, {}, { expectedJenjang: 'SMA/MA' });
  assert.equal(staleRes.stale, true);
  assert.equal(s.edu.statusAktif, 'aktif_kuliah');

  // Tahun 1, 2, 3 memakai rapor otomatis (bukan ujian akhir); baru tahun ke-4 ujian akhir!
  for (let yr = 1; yr <= 3; yr++) {
    s.modalQueue = [];
    queueEducationTurnModals(s);
    const q = s.modalQueue.find((m) => m.type === 'edu_quiz');
    assert.equal(q, undefined, `Tahun kuliah ke-${yr} tidak boleh langsung memicu ujian akhir`);
    const rc = s.modalQueue.find((m) => m.type === 'report_card');
    assert.ok(rc, `Tahun kuliah ke-${yr} harus menerbitkan KHS otomatis`);
    assert.equal(s.edu.studyYear, yr + 1);
    assert.equal(s.edu.statusAktif, 'aktif_kuliah');
  }

  assert.equal(s.edu.studyYear, 4);
  s.modalQueue = [];
  queueEducationTurnModals(s);
  const qFinal = s.modalQueue.find((m) => m.type === 'edu_quiz');
  assert.ok(qFinal);
  assert.equal(qFinal.isFinal, true, 'Tahun kuliah ke-4 harus isFinal');
  assert.equal(qFinal.expectedDegree, 'S1');

  const grad = resolveQuizResult(s, true, 8, 8, {}, { expectedJenjang: qFinal.expectedJenjang, expectedDegree: qFinal.expectedDegree });
  assert.equal(grad.graduated, true);
  assert.equal(s.edu.ijazahTertinggi, 'S1');
});

test('2. Tagihan UKT/SPP tahun ke-2+ tidak dipotong di tahun pertama S1, S2, maupun S3', () => {
  // S1 Mandiri
  const s1 = makeBaseState(2008);
  s1.char.age = 18;
  s1.edu.ijazahTertinggi = 'SMA';
  s1.edu.ijazahList = ['SD', 'SMP', 'SMA'];
  s1.edu.statusAktif = 'lulus_tamat';
  s1.char.stats.kecerdasan = 90;
  s1.finance.cash = 500_000_000;
  const uniList = getSchoolsForLevel('KULIAH', 2026, 'jakarta');
  const paidUni = uniList.find((u) => u.biaya > 0 && !u.isAbroad);
  assert.ok(paidUni);
  const enr1 = enrollInstitution(s1, 'KULIAH', paidUni.id, null, null, { bypassSelection: true });
  assert.equal(enr1.ok, true);
  assert.equal(s1.edu.studyYear, 1);

  const cashBefore1 = s1.finance.cash;
  advanceTurn(s1);
  // Tidak boleh ada potongan Pendidikan tambahan selama masih Tahun 1
  const eduTx1 = (s1.finance.ledger[2026]?.transactions || []).filter(
    (t) => t.category === 'Pendidikan' && /SPP\/UKT tahunan/i.test(t.label || '')
  );
  assert.equal(eduTx1.length, 0, 'Tahun 1 S1 tidak boleh dipotong SPP/UKT tahunan lagi');
  assert.ok(s1.finance.cash >= cashBefore1 - 5_000_000 || s1.edu.tuitionArrears === null);

  // S2 Reguler
  const s2 = makeBaseState(2002);
  s2.char.age = 24;
  s2.char.stats.kecerdasan = 90;
  s2.edu.ijazahTertinggi = 'S1';
  s2.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1'];
  s2.edu.ipk = 3.6;
  s2.edu.statusAktif = 'lulus_tamat';
  s2.finance.cash = 500_000_000;
  const enr2 = enrollGradProgram(s2, 's2_ui_dn');
  assert.equal(enr2.ok, true);
  assert.equal(s2.edu.studyYear, 1);
  advanceTurn(s2);
  const eduTx2 = (s2.finance.ledger[2026]?.transactions || []).filter(
    (t) => t.category === 'Pendidikan' && /SPP\/UKT tahunan/i.test(t.label || '')
  );
  assert.equal(eduTx2.length, 0, 'Tahun 1 S2 tidak boleh dipotong SPP/UKT tahunan lagi');

  // S3 Reguler
  const s3 = makeBaseState(1998);
  s3.char.age = 28;
  s3.char.stats.kecerdasan = 95;
  s3.edu.ijazahTertinggi = 'S2';
  s3.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1', 'S2'];
  s3.edu.ipk = 3.8;
  s3.edu.statusAktif = 'lulus_tamat';
  s3.finance.cash = 500_000_000;
  const enr3 = enrollGradProgram(s3, 's3_ui_dn');
  assert.equal(enr3.ok, true);
  assert.equal(s3.edu.studyYear, 1);
  advanceTurn(s3);
  const eduTx3 = (s3.finance.ledger[2026]?.transactions || []).filter(
    (t) => t.category === 'Pendidikan' && /SPP\/UKT tahunan/i.test(t.label || '')
  );
  assert.equal(eduTx3.length, 0, 'Tahun 1 S3 tidak boleh dipotong SPP/UKT tahunan lagi');
});

test('3. Lulus S1 -> S2 (2 th) -> ijazahTertinggi menjadi S2 (bukan SD), S1 tetap ada, dan KIP-Kuliah S1 tidak menggratiskan S2', () => {
  const s = makeBaseState(2002);
  s.char.age = 24;
  s.char.stats.kecerdasan = 88;
  s.edu.ijazahTertinggi = 'S1';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1'];
  s.edu.ipk = 3.5;
  s.edu.statusAktif = 'lulus_tamat';
  s.edu.beasiswa = {
    aktif: true,
    nama: 'KIP-Kuliah / SNBP',
    jenis: 'beasiswa',
    fundingType: 'kip_kuliah',
    validLevel: 'KULIAH',
    validDegree: 'S1',
    domesticOnly: true,
    cakupan: 'penuh',
    syaratMin: 3.0,
    peringatan: 0
  };
  s.finance.cash = 300_000_000;

  const cashBefore = s.finance.cash;
  const enr = enrollGradProgram(s, 's2_ui_dn');
  assert.equal(enr.ok, true);
  assert.equal(s.edu.degreeLevel, 'S2');
  assert.equal(s.edu.targetDurationYears, 2);
  assert.equal(s.edu.beasiswa.aktif, false, 'KIP-Kuliah S1 tidak boleh terbawa ke S2');
  assert.ok(s.finance.cash < cashBefore, 'Biaya S2 harus tetap dibayar ketika hanya punya beasiswa S1');
  assert.match(getCollegeProgressLabel(s.edu).label, /Tahun 1\/2/);

  // Slot KHS memakai prefix S2 sehingga tidak menimpa KHS S1
  const slots = getReportSlotsForState(s);
  assert.ok(slots.currentSlots.every((sl) => sl.key.startsWith('S2:') && sl.levelKey === 'S2'));
  assert.equal(slots.currentSlots.length, 2);

  // Tahun 1 naik ke Tahun 2 via KHS otomatis
  s.modalQueue = [];
  queueEducationTurnModals(s);
  assert.equal(s.modalQueue.find((m) => m.type === 'edu_quiz'), undefined);
  assert.equal(s.edu.studyYear, 2);

  // Tahun 2 lulus S2
  s.modalQueue = [];
  queueEducationTurnModals(s);
  const q2 = s.modalQueue.find((m) => m.type === 'edu_quiz');
  assert.ok(q2);
  assert.equal(q2.isFinal, true);
  const resGrad = resolveQuizResult(s, true, 8, 8, {}, { expectedJenjang: q2.expectedJenjang, expectedDegree: q2.expectedDegree });
  assert.equal(resGrad.graduated, true);
  assert.equal(s.edu.ijazahTertinggi, 'S2');
  assert.ok(s.edu.ijazahList.includes('S1'));
  assert.ok(s.edu.ijazahList.includes('S2'));
});

test('4. Lulus S2 -> S3 (3 th) -> ijazahTertinggi menjadi S3 dan S1/S2 tetap tersimpan', () => {
  const s = makeBaseState(1998);
  s.char.age = 28;
  s.char.stats.kecerdasan = 95;
  s.edu.ijazahTertinggi = 'S2';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1', 'S2'];
  s.edu.ipk = 3.75;
  s.edu.statusAktif = 'lulus_tamat';
  s.finance.cash = 500_000_000;

  const enr = enrollGradProgram(s, 's3_ui_dn');
  assert.equal(enr.ok, true);
  assert.equal(s.edu.degreeLevel, 'S3');
  assert.equal(s.edu.targetDurationYears, 3);

  for (let yr = 1; yr <= 2; yr++) {
    s.modalQueue = [];
    queueEducationTurnModals(s);
    assert.equal(s.modalQueue.find((m) => m.type === 'edu_quiz'), undefined);
    assert.equal(s.edu.studyYear, yr + 1);
  }
  s.modalQueue = [];
  queueEducationTurnModals(s);
  const qFinal = s.modalQueue.find((m) => m.type === 'edu_quiz');
  assert.ok(qFinal);
  assert.equal(qFinal.isFinal, true);
  resolveQuizResult(s, true, 8, 8, {}, { expectedJenjang: qFinal.expectedJenjang, expectedDegree: qFinal.expectedDegree });

  assert.equal(s.edu.ijazahTertinggi, 'S3');
  assert.ok(s.edu.ijazahList.includes('S1'));
  assert.ok(s.edu.ijazahList.includes('S2'));
  assert.ok(s.edu.ijazahList.includes('S3'));
});

test('5. Aturan ikatan dinas LPDP mengikuti durasi S2 (2 th) dan S3 (3–4 th)', () => {
  const s2New = computeLpdpBondRule(2026, 2);
  assert.equal(s2New.bondYears, 4);
  assert.equal(s2New.bondRule, 'lpdp_wajib_pulang_2n');

  const s2Old = computeLpdpBondRule(2024, 2);
  assert.equal(s2Old.bondYears, 5);
  assert.equal(s2Old.bondRule, 'lpdp_wajib_pulang_2n1');

  const s3New3 = computeLpdpBondRule(2026, 3);
  assert.equal(s3New3.bondYears, 6);

  const s3Old4 = computeLpdpBondRule(2025, 4);
  assert.equal(s3Old4.bondYears, 9);

  // Cek lewat enrollGradProgram untuk LPDP S2 Oxford (2 th)
  const s = makeBaseState(2002);
  s.char.age = 24;
  s.char.stats.kecerdasan = 95;
  s.char.languages = { inggris: 90 };
  s.edu.ijazahTertinggi = 'S1';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1'];
  s.edu.ipk = 3.8;
  s.edu.statusAktif = 'lulus_tamat';
  const enr = enrollGradProgram(s, 's2_ln_oxford', { trackId: 'beasiswa_lpdp' });
  assert.equal(enr.ok, true);
  assert.equal(s.edu.bondYearsLeft, 4);
});

test('6. Chevening mewajibkan pengalaman kerja pasca-S1 ≥ 2 tahun pada S2 Oxford dan tidak memblokir S1 reguler/LPDP', () => {
  const oxfordS1 = UNIVERSITIES.find((u) => u.id === 'ln_oxford');
  const chevS1 = oxfordS1.altTracks.find((t) => t.id === 'beasiswa_chevening');
  assert.equal(chevS1.degreeScope, 'S2');

  const sFresh = makeBaseState(2002);
  sFresh.char.age = 23;
  sFresh.char.stats.kecerdasan = 95;
  sFresh.char.languages = { inggris: 90 };
  sFresh.edu.ijazahTertinggi = 'S1';
  sFresh.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1'];
  sFresh.edu.ipk = 3.8;
  sFresh.edu.statusAktif = 'lulus_tamat';
  sFresh.career.postS1WorkYears = 0;

  const s2Ox = getAvailableGradPrograms(sFresh, 'S2').find((p) => p.id === 's2_ln_oxford');
  assert.ok(s2Ox);
  const chevS2 = s2Ox.altTracks.find((t) => t.id === 'beasiswa_chevening');
  assert.equal(chevS2.eligible, false, 'Fresh graduate S1 tidak boleh lolos Chevening S2');

  // Dengan pengalaman kerja >= 2 tahun, Chevening S2 terbuka
  sFresh.career.postS1WorkYears = 2;
  const s2OxExp = getAvailableGradPrograms(sFresh, 'S2').find((p) => p.id === 's2_ln_oxford');
  const chevS2Exp = s2OxExp.altTracks.find((t) => t.id === 'beasiswa_chevening');
  assert.equal(chevS2Exp.eligible, true, 'Lulusan S1 dengan kerja ≥ 2 th harus lolos Chevening S2');

  // LPDP tetap lolos untuk fresh graduate S1 (tidak terblokir Chevening)
  const lpdpS1 = oxfordS1.altTracks.find((t) => t.id === 'beasiswa_lpdp');
  sFresh.career.postS1WorkYears = 0;
  const lpdpEval = evaluateAbroadTrackEligibility(sFresh, oxfordS1, lpdpS1, 2026);
  assert.equal(lpdpEval.reasons.length, 0);
});

test('7. Kelas Malam S2 memungkinkan tetap bekerja selama kuliah', () => {
  const s = makeBaseState(2000);
  s.char.age = 26;
  s.char.stats.kecerdasan = 85;
  s.edu.ijazahTertinggi = 'S1';
  s.edu.ijazahList = ['SD', 'SMP', 'SMA', 'S1'];
  s.edu.ipk = 3.3;
  s.edu.statusAktif = 'lulus_tamat';
  s.finance.cash = 100_000_000;
  s.career.jobId = 'staf_admin';
  s.career.title = 'Staf Administrasi';
  s.career.salary = 7_500_000;

  const enr = enrollGradProgram(s, 's2_ut_malam', { studyMode: 'kelas_malam' });
  assert.equal(enr.ok, true);
  assert.equal(s.edu.studyMode, 'kelas_malam');
  assert.equal(s.edu.workWhileStudy, true);
  assert.equal(s.career.jobId, 'staf_admin', 'Pekerjaan harus tetap aktif saat mengambil Kelas Malam');
});

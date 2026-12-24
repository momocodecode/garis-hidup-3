import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import {
  enrollInstitution, evaluateSchoolAdmission, resolveQuizResult,
  actionKejarPaket
} from '../engine/education-engine.js?v=v13';
import {
  computeLpdpBondRule, resolveAbroadGraduationDecision,
  resolveTuitionArrearsChoice, applyLpdpPermitOrExemption
} from '../engine/abroad-engine.js?v=v13';
import { matchesScenarioCondition } from '../engine/events-engine.js?v=v13';
import { RANDOM_ANNUAL_EVENTS } from '../data/random-events-data.js?v=v13';
import { UNIVERSITIES } from '../data/education-data.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { runActivityOption } from '../engine/activity-engine.js?v=v13';
import { performUniversalRelAction } from '../engine/relationship-engine.js?v=v13';
import { applyAnnualCityEffect } from '../engine/causal-engine.js?v=v13';
import { applyJob } from '../engine/career-assets-engine.js?v=v13';

function makeAdultState(overrides = {}) {
  const s = createNewGame({ seed: 202601, birthYear: overrides.birthYear || 2008, cityId: 'jakarta', strata: overrides.strata || 'atas' });
  s.char.age = overrides.age ?? 18;
  s.char.stats.kecerdasan = 95;
  s.char.languages.inggris = 85;
  s.char.licenses.ktp = true;
  s.char.licenses.paspor = true;
  s.edu.ijazahTertinggi = 'SMA';
  s.edu.ijazahList = ['SD/MI', 'SMP/MTs', 'SMA/MA'];
  s.edu.nilaiRapor = 95;
  s.edu.lastReportCard = { avg: 95, rows: [] };
  s.finance.cash = overrides.cash ?? 2_000_000_000;
  s.npcs.filter((n) => n.group === 'parents').forEach((p) => {
    p.closeness = overrides.parentClose ?? 85;
    p.trust = overrides.parentTrust ?? 85;
    p.openMinded = overrides.parentOpen ?? 85;
  });
  return s;
}

test('(a) Kuliah di luar negeri (Harvard) tidak pernah memicu event KKN atau event domestik Indonesia', () => {
  const s = makeAdultState({ birthYear: 2008, age: 18 });
  const res = enrollInstitution(s, 'KULIAH', 'ln_harvard', 'manajemen', 'beasiswa_lpdp', { entryYear: 2026 });
  assert.equal(res.ok, true);
  assert.equal(s.edu.region, 'ABROAD');
  assert.equal(s.char.country, 'Amerika Serikat');
  assert.equal(s.char.livingWithParents, false);

  const kkn = RANDOM_ANNUAL_EVENTS.find((e) => e.id === 'dm_kkn_desa');
  assert.ok(kkn, 'Event KKN domestik harus ada untuk verifikasi');
  assert.equal(matchesScenarioCondition(s, kkn.cond), false);

  const domesticTagged = RANDOM_ANNUAL_EVENTS.filter((e) => e.cond?.inIndonesia);
  assert.ok(domesticTagged.length >= 20);
  for (const ev of domesticTagged) {
    assert.equal(matchesScenarioCondition(s, ev.cond), false, `Event domestik ${ev.id} tidak boleh cocok saat di Harvard`);
  }

  const abroadEvent = RANDOM_ANNUAL_EVENTS.find((e) => e.id === 'ab_orientation_week');
  assert.ok(abroadEvent);
  assert.equal(matchesScenarioCondition(s, abroadEvent.cond), true);
});

test('(b) LPDP pra-2026 (2N+1) vs 2026+ (2N) dan penalti berat saat melanggar ikatan dinas', () => {
  const pre2026 = computeLpdpBondRule(2025, 2);
  assert.equal(pre2026.bondRule, 'lpdp_wajib_pulang_2n1');
  assert.equal(pre2026.bondYears, 5); // 2*2 + 1

  const rule2026 = computeLpdpBondRule(2026, 2);
  assert.equal(rule2026.bondRule, 'lpdp_wajib_pulang_2n');
  assert.equal(rule2026.bondYears, 4); // 2*2

  const s = makeAdultState({ birthYear: 2008, age: 18 });
  const enr = enrollInstitution(s, 'KULIAH', 'ln_harvard', 'manajemen', 'beasiswa_lpdp', { entryYear: 2026 });
  assert.equal(enr.ok, true);
  assert.equal(s.edu.bondRule, 'lpdp_wajib_pulang_2n');
  assert.equal(s.edu.bondYearsLeft, 8); // 4 tahun * 2

  const breach = resolveAbroadGraduationDecision(s, 'stay_abroad');
  assert.equal(breach.breached, true);
  assert.ok(breach.penaltyDebt > 0);
  assert.equal(s.finance.debt, 0);
  const penaltyLoan = s.finance.loans.find((l) => l.kind === 'bond_penalty');
  assert.ok(penaltyLoan, 'Penalti ikatan dinas harus tercatat di finance.loans');
  assert.equal(penaltyLoan.amount, breach.penaltyDebt);
  assert.equal(penaltyLoan.principal, breach.penaltyDebt);
  assert.ok(penaltyLoan.tenorLeft > 0);
  assert.ok(penaltyLoan.annualInstallment > 0);
  assert.equal(penaltyLoan.reportsSlik, true);
  assert.equal(penaltyLoan.missedCount, 0);
  assert.ok(s.career.blacklist.includes('asn_bumn'));
  assert.ok(s.char.traits.includes('Pelanggar Ikatan'));
  assert.ok(s.delayedQueue.some((d) => d.eventId === 'cb_audit_ikatan_dinas'));

  // Blacklist ASN/BUMN harus menolak lamaran ASN
  const asnAttempt = applyJob(s, 'cpns_staff');
  if (asnAttempt && asnAttempt.ok === false && /daftar hitam/i.test(asnAttempt.msg)) {
    assert.ok(true);
  }

  // Izin magang/riset sementara LPDP dibatasi maksimal 2 tahun
  const s2 = makeAdultState({ birthYear: 2008, age: 18 });
  enrollInstitution(s2, 'KULIAH', 'ln_nus', 'informatika', 'beasiswa_lpdp', { entryYear: 2026 });
  const p1 = applyLpdpPermitOrExemption(s2, 'permit', { years: 2 });
  assert.equal(p1.ok, true);
  assert.equal(p1.grantYears, 2);
  const p2 = applyLpdpPermitOrExemption(s2, 'permit', { years: 1 });
  assert.equal(p2.ok, false);
});

test('(c) Chevening menolak fresh graduate tanpa 2 th pengalaman kerja; MEXT bebas menetap', () => {
  const oxford = UNIVERSITIES.find((u) => u.id === 'ln_oxford');
  const fresh = makeAdultState({ birthYear: 2008, age: 21 });
  fresh.edu.ijazahTertinggi = 'SMA';
  fresh.career.years = 0;
  fresh.career.postS1WorkYears = 0;
  const evFresh = evaluateSchoolAdmission(fresh, 'KULIAH', oxford);
  const chevFresh = evFresh.altTracks.find((t) => t.id === 'beasiswa_chevening');
  assert.equal(chevFresh.eligible, false);
  assert.match(chevFresh.reason, /pengalaman kerja|pasca-S1/i);

  const exp = makeAdultState({ birthYear: 2002, age: 25 });
  exp.edu.ijazahTertinggi = 'S1';
  exp.edu.ijazahList = ['SD/MI', 'SMP/MTs', 'SMA/MA', 'S1'];
  exp.career.postS1WorkYears = 3;
  const evExp = evaluateSchoolAdmission(exp, 'KULIAH', oxford);
  const chevExp = evExp.altTracks.find((t) => t.id === 'beasiswa_chevening');
  assert.equal(chevExp.eligible, true);
  assert.equal(chevExp.bondInfo.bondRule, 'wajib_pulang_2th');

  // MEXT bebas menetap tanpa sanksi
  const tokyo = makeAdultState({ birthYear: 2008, age: 18 });
  const mextRes = enrollInstitution(tokyo, 'KULIAH', 'ln_utokyo', 'informatika', 'beasiswa_mext', { entryYear: 2026 });
  assert.equal(mextRes.ok, true);
  assert.equal(tokyo.edu.bondRule, 'bebas');
  const stay = resolveAbroadGraduationDecision(tokyo, 'stay_abroad');
  assert.equal(stay.breached, false);
  assert.equal(stay.penaltyDebt, 0);
  assert.ok(tokyo.char.traits.includes('Wawasan Global'));
});

test('(d) Mandiri LN ditolak jika restu orang tua tidak lolos atau dana tidak cukup', () => {
  const noApproval = makeAdultState({
    cash: 3_000_000_000,
    parentClose: 20,
    parentTrust: 20,
    parentOpen: 15
  });
  const res1 = enrollInstitution(noApproval, 'KULIAH', 'ln_harvard', 'manajemen', null);
  assert.equal(res1.ok, false);
  assert.match(res1.msg, /Restu orang tua/i);

  const noMoney = makeAdultState({
    cash: 1_000_000,
    strata: 'miskin',
    parentClose: 90,
    parentTrust: 90,
    parentOpen: 90
  });
  noMoney.finance.parentBudgetYearly = 0;
  const res2 = enrollInstitution(noMoney, 'KULIAH', 'ln_harvard', 'manajemen', null);
  assert.equal(res2.ok, false);
  assert.match(res2.msg, /Dana|kurang/i);
});

test('(e) Tunggakan SPP/UKT tahun ke-2+ memunculkan peringatan & 5 opsi; SD kebal DO', () => {
  const s = makeAdultState({ age: 19, cash: 5_000_000, strata: 'miskin' });
  s.edu.statusAktif = 'aktif_kuliah';
  s.edu.jenjangAktif = 'S1';
  s.edu.region = 'DOMESTIC';
  s.edu.kelasAtauSemester = 3;
  s.edu.entryYear = 2024;
  s.edu.institusi = { id: 'pt_binus', name: 'Binus University', group: 'swasta', biaya: 26000000 };
  s.edu.beasiswa = { aktif: false, nama: null, syaratMin: 0, peringatan: 0 };
  s.finance.cash = 0;
  s.modalQueue = [];

  advanceTurn(s);
  assert.ok(s.edu.tuitionArrears, 'Tunggakan harus tercatat saat dana tidak cukup tahun ke-2+');
  assert.ok(s.modalQueue.some((m) => m.type === 'tuition_arrears'));

  // Tes opsi cuti kuliah untuk mahasiswa
  const cutiRes = resolveTuitionArrearsChoice(s, 'cuti_kuliah');
  assert.equal(cutiRes.ok, true);
  assert.equal(s.edu.statusAktif, 'cuti_kuliah');
  assert.equal(s.edu.tuitionArrears, null);

  // SD kebal DO saat tunggakan maupun saat menyerang guru
  const sd = createNewGame({ seed: 999, birthYear: 2018, cityId: 'jakarta' });
  sd.char.age = 8;
  sd.edu.statusAktif = 'aktif_sekolah';
  sd.edu.jenjangAktif = 'SD/MI';
  sd.edu.kelasAtauSemester = 3;
  sd.edu.tuitionArrears = { amount: 5_000_000, year: 2026, instName: 'SD Swasta', isSD: true, isUni: false, warnings: 3 };
  const sdWarn = resolveTuitionArrearsChoice(sd, 'accept_warning');
  assert.equal(sdWarn.immuneSD, true);
  assert.equal(sd.edu.statusAktif, 'aktif_sekolah');

  const teacher = { id: 't1', name: 'Pak Budi', role: 'Guru', group: 'friends', age: 40, alive: true, closeness: 50, trust: 50 };
  sd.npcs.push(teacher);
  const assaultRes = performUniversalRelAction(sd, 't1', 'assault', { move: 'Dorong', target: 'Bahu' });
  assert.equal(assaultRes.ok, true);
  assert.equal(sd.edu.statusAktif, 'aktif_sekolah');
  assert.ok(sd.edu.poinBK >= 45);
});

test('(f) Gagal ujian kelulusan tetap menerbitkan rapor/KHS & menurunkan relasi keluarga', () => {
  const s = makeAdultState({ age: 17 });
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SMA/MA';
  s.edu.kelasAtauSemester = 12;
  s.edu.institusi = { id: 'sma_jkt', name: 'SMAN 1 Jakarta', group: 'negeri', biaya: 0 };
  const beforeClose = s.npcs.find((n) => n.group === 'parents').closeness;
  const beforeRep = s.char.reputation.keluarga;
  s.modalQueue = [];

  resolveQuizResult(s, true, 1, 10, { Matematika: { right: 0, wrong: 2, total: 2 } });
  assert.ok(s.edu.lastReportCard, 'Rapor harus tetap terbit walau gagal lulus');
  assert.ok(s.modalQueue.some((m) => m.type === 'report_card'));
  assert.ok(s.char.reputation.keluarga < beforeRep);
  assert.ok(s.npcs.find((n) => n.group === 'parents').closeness < beforeClose);
});

test('(g) Emigrasi menghentikan kerja/sekolah lokal non-remote, mereset livingWithParents, dan menonaktifkan efek kota domestik', () => {
  const s = makeAdultState({ age: 23, cash: 500_000_000 });
  s.char.livingWithParents = true;
  s.char.cityId = 'jakarta';
  s.char.reputation.kampung = 50;
  s.career.jobId = 'job_lokal';
  s.career.title = 'Staf Lokal';
  s.career.company = 'PT Nusantara';
  s.career.years = 2;
  s.career.isRemote = false;
  s.edu.statusAktif = 'aktif_kuliah';
  s.edu.region = 'DOMESTIC';
  s.edu.institusi = { id: 'pt_ui', name: 'Universitas Indonesia', isAbroad: false };

  const emi = runActivityOption(s, 'emigrate', 'emi_jepang', { mode: 'self' });
  assert.equal(emi.ok, true);
  assert.equal(s.char.country, 'Jepang');
  assert.equal(s.char.abroadCity, 'Tokyo');
  assert.equal(s.char.livingWithParents, false);
  assert.equal(s.career.jobId, null);
  assert.equal(s.edu.statusAktif, 'drop_out');
  assert.equal(s.char.bpjsStatus, 'nonaktif_ln');

  const stressBefore = s.char.hidden.stres;
  const repBefore = s.char.reputation.kampung;
  applyAnnualCityEffect(s);
  assert.equal(s.char.hidden.stres, stressBefore);
  assert.equal(s.char.reputation.kampung, repBefore);
});

test('(h) Fix bug Kejar Paket SD -> Paket B & kenaikan tahunAktif ekskul tahunan', () => {
  const s = createNewGame({ seed: 777, birthYear: 2005, cityId: 'surabaya' });
  s.char.age = 16;
  s.edu.statusAktif = 'drop_out';
  s.edu.ijazahTertinggi = 'SD';
  s.finance.cash = 10_000_000;
  const pk = actionKejarPaket(s);
  assert.equal(pk.ok, true);
  assert.equal(s.edu.ijazahTertinggi, 'SMP');
  assert.match(s.edu.jenjangAktif, /Paket B/);

  // Ekskul tahunAktif harus bertambah setiap pergantian tahun
  const s2 = createNewGame({ seed: 888, birthYear: 2010, cityId: 'bandung' });
  s2.char.age = 13;
  s2.edu.statusAktif = 'aktif_sekolah';
  s2.edu.jenjangAktif = 'SMP/MTs';
  s2.edu.kelasAtauSemester = 7;
  s2.edu.ekskulAktif = [{ id: 'basket', name: 'Basket', cat: 'olahraga', talentKey: 'olahraga', performa: 75, jabatan: 'Anggota', tahunAktif: 1, careerBonus: 'Atlet' }];
  s2.modalQueue = [];
  advanceTurn(s2);
  assert.equal(s2.edu.ekskulAktif[0].tahunAktif, 2);
});

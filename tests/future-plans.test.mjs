import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { UNIVERSITIES, getAllowedMajorsForUniversity } from '../data/education-data.js?v=v13';
import { enrollInstitution } from '../engine/education-engine.js?v=v13';
import { enrollLesProgram, practiceLesSkill, getSkillScore, getAvailableItemsInCategory } from '../engine/les-engine.js?v=v13';
import { applyWeeklyScheduleOnNewYear, ensureWeeklySchedule } from '../engine/schedule-engine.js?v=v13';
import {
  ensurePlansState, getLanguageScore, setExtraLanguageFocus,
  togglePinnedPlan, getVisiblePlans, evaluatePlan,
  registerForPlanSelection, processAnnualFuturePlans,
  acceptPlanSelectionOffer, getMenuFocusHints
} from '../engine/future-plans-engine.js?v=v13';
import { FUTURE_PLANS_CATALOG } from '../data/future-plans-data.js?v=v13';

function makeStudentState(age = 17) {
  const s = createNewGame({ name: 'Bima Pratama', gender: 'L', birthYear: 2006, cityId: 'madiun', strata: 'menengah_bawah' });
  s.char.age = age;
  s.char.stats.kecerdasan = 76;
  s.char.stats.kesehatan = 78;
  s.char.hidden.atletisme = 62;
  s.char.hidden.disiplin = 70;
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SMA/MA';
  s.edu.kelasAtauSemester = 2;
  s.edu.nilaiRapor = 84;
  s.edu.ijazahTertinggi = 'SMP';
  s.finance.cash = 15_000_000;
  s.char.licenses.ktp = age >= 17;
  ensurePlansState(s);
  return s;
}

test('Kedinasan institutions only allow authentic majors and never offer Kedokteran', () => {
  const kedinasanList = UNIVERSITIES.filter((u) => u.group === 'ikatan_dinas' || u.jenis === 'kedinasan');
  assert.ok(kedinasanList.length >= 10, 'Expected at least 10 Kedinasan institutions');
  for (const kd of kedinasanList) {
    const allowed = getAllowedMajorsForUniversity(kd);
    assert.ok(allowed.length >= 1, `${kd.name} must have at least 1 allowed major`);
    assert.equal(
      allowed.some((m) => m.id === 'kedokteran' || m.id === 'farmasi' || m.id === 'pgsd'),
      false,
      `${kd.name} must never offer Kedokteran, Farmasi, or PGSD`
    );
  }
  const stan = UNIVERSITIES.find((u) => u.id === 'kd_stan');
  const akmil = UNIVERSITIES.find((u) => u.id === 'kd_akmil');
  assert.ok(getAllowedMajorsForUniversity(stan).some((m) => m.id === 'stan_akuntansi'));
  assert.ok(getAllowedMajorsForUniversity(akmil).every((m) => m.id === 'pertahanan_darat'));

  // Enrolling with an invalid major falls back safely to authentic major
  const s = makeStudentState(18);
  s.edu.ijazahTertinggi = 'SMA';
  const enrRes = enrollInstitution(s, 'KULIAH', stan.id, 'kedokteran', null, { bypassSelection: true, freeTuition: true });
  assert.equal(enrRes.ok, true);
  assert.notEqual(s.edu.majorId, 'kedokteran');
  assert.equal(s.edu.majorId, 'stan_akuntansi');
});

test('Foreign language skills grow via Les Bahasa, practice, and Weekly Schedule extra focus', () => {
  const s = makeStudentState(17);
  assert.equal(getLanguageScore(s, 'jepang'), 0);

  // Enroll Les Bahasa Jepang & practice
  const bahasaItems = getAvailableItemsInCategory(s, 'bahasa');
  const jpnSpec = bahasaItems.find((x) => x.id === 'bahasa_jepang');
  assert.ok(jpnSpec, 'Bahasa Jepang course should exist in Les Bahasa');
  const enr = enrollLesProgram(s, jpnSpec, { mode: 'self' });
  assert.equal(enr.ok, true);
  const afterEnroll = getLanguageScore(s, 'jepang');
  assert.ok(afterEnroll >= 5, 'Enrolling Bahasa Jepang should boost language score');

  const prac = practiceLesSkill(s, 'languages', 'jepang', 'Bahasa Jepang');
  assert.equal(prac.ok, true);
  assert.ok(getSkillScore(s, 'languages', 'jepang') >= afterEnroll);

  // Set extra language focus & run weekly schedule annual update
  const foc = setExtraLanguageFocus(s, 'korea');
  assert.equal(foc.ok, true);
  assert.equal(s.plans.extraLangFocus, 'korea');
  ensureWeeklySchedule(s);
  s.weeklySchedule.belajar_mandiri = 8;
  const beforeKor = getLanguageScore(s, 'korea');
  applyWeeklyScheduleOnNewYear(s);
  assert.ok(getLanguageScore(s, 'korea') > beforeKor, 'Weekly schedule belajar_mandiri with focus should increase Korean score');
});

test('Pinning targets enforces max 2 active focus targets and generates cross-menu hints', () => {
  const s = makeStudentState(17);
  const r1 = togglePinnedPlan(s, 's1_luar_negeri_mext');
  assert.equal(r1.ok, true);
  assert.equal(r1.pinnedIds.length, 1);

  const r2 = togglePinnedPlan(s, 'akademi_akmil_akpol');
  assert.equal(r2.ok, true);
  assert.equal(r2.pinnedIds.length, 2);

  // Third pin rejected
  const r3 = togglePinnedPlan(s, 'ptn_snbp_kip');
  assert.equal(r3.ok, false);
  assert.equal(r3.pinnedIds.length, 2);

  // Cross-menu hints appear in jadwal, les, sekolah, aktivitas, jurnal
  const jadwalHints = getMenuFocusHints(s, 'jadwal');
  const lesHints = getMenuFocusHints(s, 'les');
  const jurnalHints = getMenuFocusHints(s, 'jurnal');
  assert.equal(jadwalHints.length, 2);
  assert.equal(lesHints.length, 2);
  assert.equal(jurnalHints.length, 2);

  // Unpin works
  const u1 = togglePinnedPlan(s, 's1_luar_negeri_mext');
  assert.equal(u1.ok, true);
  assert.equal(u1.pinnedIds.length, 1);
});

test('Registration window & annual selection cycle resolves and enrolls on acceptance', () => {
  const s = makeStudentState(17);
  s.char.languages.inggris = 75;
  s.char.languages.jepang = 60;
  s.char.stats.kecerdasan = 90;
  s.edu.nilaiRapor = 92;

  const mextDef = FUTURE_PLANS_CATALOG.find((p) => p.id === 's1_luar_negeri_mext');
  const beforeEv = evaluatePlan(s, mextDef);
  assert.equal(beforeEv.regInfo.status, 'buka');
  assert.ok(beforeEv.reqs.every((r) => r.isRegRow || r.met));

  const regRes = registerForPlanSelection(s, 's1_luar_negeri_mext', { mode: 'self' });
  assert.equal(regRes.ok, true);
  assert.equal(s.plans.registrations.s1_luar_negeri_mext.status, 'registered');
  assert.equal(s.plans.registrations.s1_luar_negeri_mext.selectionAge, 18);

  // Age 17 -> not resolved yet
  processAnnualFuturePlans(s);
  assert.equal(s.plans.registrations.s1_luar_negeri_mext.status, 'registered');

  // Age 18 -> resolves and queues plan_selection_result modal
  s.char.age = 18;
  s.edu.ijazahTertinggi = 'SMA';
  processAnnualFuturePlans(s);
  const regAfter = s.plans.registrations.s1_luar_negeri_mext;
  assert.ok(['passed', 'failed'].includes(regAfter.status));
  const modal = s.modalQueue.find((m) => m.type === 'plan_selection_result' && m.planId === 's1_luar_negeri_mext');
  assert.ok(modal, 'Should queue plan_selection_result modal at selection age');

  // Verify accepting offer enrolls in University of Tokyo with full scholarship
  regAfter.status = 'passed';
  const acc = acceptPlanSelectionOffer(s, 's1_luar_negeri_mext');
  assert.equal(acc.ok, true);
  assert.equal(s.edu.institusi.id, 'ln_utokyo');
  assert.equal(s.edu.beasiswa.aktif, true);
});

test('Debt recovery plan appears dynamically when player has active loans or bad SLIK', () => {
  const s = makeStudentState(24);
  s.finance.loans = [];
  s.finance.slikCol = 1;
  assert.equal(getVisiblePlans(s, 'semua').some((p) => p.id === 'aset_bebas_utang'), false);

  s.finance.slikCol = 3;
  assert.equal(getVisiblePlans(s, 'semua').some((p) => p.id === 'aset_bebas_utang'), true);
});

import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { currentYear, evaluateRestu, evaluateHealthcareAccess, requestBpjsOrSktm } from '../engine/rules.js?v=v13';
import { grantTrait, applyAnnualCityEffect } from '../engine/causal-engine.js?v=v13';
import { evaluateSocialCircleDynamics, resolvePendingDealsOnReportCard } from '../engine/systemic-logic.js?v=v13';
import { evaluateAnnualNpcEvolution } from '../engine/npc-evolution.js?v=v13';
import { ensureFinanceState, openBankAccount, getYearBreakdown } from '../engine/finance-engine.js?v=v13';

function makeAdultState(overrides = {}) {
  const state = createNewGame({
    seed: overrides.seed ?? 202604,
    birthYear: overrides.birthYear ?? 1995,
    cityId: overrides.cityId ?? 'jakarta',
    strata: overrides.strata ?? 'menengah',
    gender: overrides.gender ?? 'L'
  });
  state.char.age = overrides.age ?? 25;
  state.char.livingWithParents = false;
  state.char.livingChoicePrompted = true;
  state.char.licenses.ktp = true;
  state.char.stats.kesehatan = 90;
  state.modalQueue = [];
  ensureFinanceState(state);
  return state;
}

test('Audit (a): Invarian ledger closedYear.closingBalance === year.openingBalance saat ada SPP/UKT & tunjangan LN', () => {
  const state = makeAdultState({ age: 21, birthYear: 2002 });
  const closedYear = currentYear(state);
  const nextYear = closedYear + 1;
  state.finance.cash = 10_000_000;
  state.finance.lifestyle = 'hemat';
  state.char.country = 'United Kingdom';
  state.char.abroadCity = 'Cambridge';
  state.edu.statusAktif = 'aktif_kuliah';
  state.edu.jenjangAktif = 'S2';
  state.edu.kelasAtauSemester = 3; // Tahun ke-2+
  state.edu.region = 'ABROAD';
  state.edu.institusi = { name: 'Cambridge Univ', biaya: 25_000_000, isAbroad: true };
  state.edu.beasiswa = { aktif: false, nama: 'LPDP', syaratMin: 3.2, peringatan: 0 };
  state.edu.livingAllowanceYearly = 12_000_000;
  state.finance.bankAccount = {
    opened: true,
    type: 'reguler',
    bankName: 'Bank Nusantara',
    balance: 40_000_000,
    openedYear: closedYear - 2,
    dormantYears: 0
  };
  ensureFinanceState(state);

  advanceTurn(state);

  const closedRec = state.finance.ledger[String(closedYear)];
  const openRec = state.finance.ledger[String(nextYear)];
  assert.ok(closedRec && openRec, 'Kedua buku tahun harus ada');
  assert.equal(closedRec.closingBalance, openRec.openingBalance, 'closingBalance tahun lalu harus sama persis dengan openingBalance tahun baru');
  assert.equal(closedRec.closingBalance, state.finance.lastYearSummary.closingBalance);
  assert.ok(closedRec.entries.some((e) => e.category === 'Pendidikan' && /SPP\/UKT/.test(e.desc)), 'SPP/UKT harus tercatat di closedYear');
  assert.ok(closedRec.entries.some((e) => e.category === 'Lainnya' && /Tunjangan hidup beasiswa/.test(e.desc)), 'Tunjangan LN harus tercatat di closedYear');
  assert.ok(state.finance.bankAccount.balance < 40_000_000, 'Kekurangan SPP/UKT harus ditarik otomatis dari saldo bank reguler dewasa');
});

test('Audit (b): inPrison = 1 tetap memblokir gaji, tilang, ujian, jadwal, gaya hidup, & efek kota di tahun tahanannya', () => {
  const state = makeAdultState({ age: 26, birthYear: 1998, cityId: 'jakarta' });
  const closedYear = currentYear(state);
  state.char.inPrison = 1;
  state.char.licenses.simC = false;
  state.finance.vehicles.push({ id: 'v1', type: 'motor', name: 'Honda Beat', value: 12_000_000, upkeep: 0 });
  state.finance.cash = 20_000_000;
  state.finance.lifestyle = 'sultan';
  state.career.jobId = 'staff_it';
  state.career.title = 'Staff IT';
  state.career.company = 'PT Maju';
  state.career.salary = 8_000_000;
  state.edu.statusAktif = 'aktif_kuliah';
  state.edu.jenjangAktif = 'S1';
  state.edu.kelasAtauSemester = 7;
  state.edu.institusi = { name: 'UI', biaya: 5_000_000 };
  state.edu.ekskulAktif = [{ id: 'bem', nama: 'BEM', tahunAktif: 1 }];
  state.edu.lesAktif = [{ id: 'en', nama: 'Les Inggris', enrolledYear: closedYear }];
  state.weeklySchedule = {
    version: 2, tidur: 56, belajar_mandiri: 2, les: 0, ekskul: 6, keluarga: 12, teman: 14, ibadah: 4, olahraga: 4, hobi: 4, kursus: 0, kerja_sampingan: 0
  };
  const beforeRep = state.char.reputation.kampung;
  const beforeEduYears = state.edu.ekskulAktif[0].tahunAktif;
  const beforeFriends = state.npcs.filter((n) => n.group === 'friends').length;

  assert.equal(evaluateSocialCircleDynamics(state).mode, 'imprisoned');
  applyAnnualCityEffect(state);
  assert.equal(state.char.reputation.kampung, beforeRep);

  advanceTurn(state);

  assert.equal(state.char.inPrison, 0, 'Sisa tahanan berkurang menjadi 0 setelah melewati tahun terakhir');
  const rec = state.finance.ledger[String(closedYear)];
  assert.equal(rec.entries.some((e) => e.category === 'Gaji'), false, 'Tidak boleh ada gaji saat menjalani tahun terakhir tahanan');
  assert.equal(rec.entries.some((e) => e.category === 'Gaya Hidup'), false, 'Tidak boleh membayar gaya hidup sultan saat di penjara');
  assert.equal(rec.entries.some((e) => /Tilang/i.test(e.desc)), false, 'Tidak boleh kena tilang saat di penjara');
  assert.equal(state.modalQueue.some((m) => /edu_|quiz/.test(m.type)), false, 'Tidak boleh ada modal ujian/pendidikan saat di penjara');
  assert.equal(state.edu.ekskulAktif[0].tahunAktif, beforeEduYears, 'Ekskul tidak bertambah tahunAktif di penjara');
  assert.equal(state.edu.lesAktif.length, 1, 'Les tidak di-reset pada tahun tahanan');
  assert.equal(state.npcs.filter((n) => n.group === 'friends').length, beforeFriends, 'Tidak menambah teman nongkrong baru saat di penjara');
});

test('Audit (c): evaluateRestu membaca career.salary untuk rasio utang', () => {
  const state = makeAdultState({ age: 27, strata: 'menengah' });
  state.npcs = state.npcs.filter((n) => n.group !== 'parents');
  state.npcs.push({
    id: 'p1', name: 'Pak Budi', role: 'Ayah', group: 'parents', alive: true,
    openMinded: 40, religiosity: 50, trait: 'hangat', closeness: 75, stress: 25
  });
  state.char.reputation.keluarga = 60;
  state.finance.slikCol = 1;
  state.finance.loans = [{ id: 'l1', kind: 'kpr', amount: 120_000_000 }];
  state.career.salary = 20_000_000; // 240 jt/th -> 120 jt < 2 * 240 jt (bukan heavyDebt)
  delete state.career.monthlySalary;

  const partner = { religion: state.char.religion, caste: state.char.caste, strata: 'menengah' };
  const okRes = evaluateRestu(state, partner);
  assert.equal(okRes.approved, true, 'Gaji tinggi via career.salary mencegah penalti heavyDebt palsu');

  state.career.salary = 2_000_000; // 24 jt/th -> 120 jt > 48 jt & > 50 jt (heavyDebt!)
  const failRes = evaluateRestu(state, partner);
  assert.equal(failRes.approved, false);
  assert.match(failRes.reason, /rasio hutang/i);
});

test('Audit (d): Bayi lahir tetap umur 0 di tahun kelahirannya & memakai abroadCity saat lahir di luar negeri', () => {
  const state = makeAdultState({ age: 28, birthYear: 1998 });
  state.char.country = 'Japan';
  state.char.abroadCity = 'Tokyo';
  state.char.pregnant = true;
  const birthYr = currentYear(state) + 1;

  advanceTurn(state);

  const newborn = state.npcs.find((n) => n.group === 'children');
  assert.ok(newborn, 'Anak harus lahir pada giliran ini');
  assert.equal(newborn.age, 0, 'Bayi yang baru lahir di giliran ini harus tetap berumur 0');
  assert.equal(newborn.cityId, 'Tokyo', 'cityId anak harus memakai abroadCity jika lahir di luar negeri');
});

test('Audit (e): Tidak ada double gaji + uang pensiun di tahun pensiun (PNS BUP & JP BPJS TK)', () => {
  // Kasus 1: PNS mencapai BUP
  const pns = makeAdultState({ age: 57, birthYear: 1965 });
  pns.career.jobId = 'pns_guru';
  pns.career.title = 'PNS Guru';
  pns.career.company = 'Pemda';
  pns.career.salary = 6_000_000;
  pns.career.isAsn = 'cpns';
  pns.career.bup = 58;
  pns.career.retired = false;
  pns.career.pension = 0;
  const yrPns = currentYear(pns);

  advanceTurn(pns);

  assert.equal(pns.career.retired, true);
  assert.ok(pns.career.pension > 0);
  const pnsRec1 = pns.finance.ledger[String(yrPns)];
  assert.equal(pnsRec1.entries.some((e) => /Uang pensiun tahunan/.test(e.desc)), false, 'Pensiun tidak boleh cair di tahun yang sama dengan gaji terakhir PNS');
  assert.equal(pnsRec1.entries.some((e) => /Gaji & THR tahunan/.test(e.desc)), true);

  pns.modalQueue = [];
  const yrPns2 = currentYear(pns);
  advanceTurn(pns);
  const pnsRec2 = pns.finance.ledger[String(yrPns2)];
  assert.equal(pnsRec2.entries.some((e) => /Uang pensiun tahunan/.test(e.desc)), true, 'Pensiun PNS mulai cair di tahun berikutnya');

  // Kasus 2: Swasta JP BPJS TK
  const swasta = makeAdultState({ age: 58, birthYear: 1967 }); // 2025 -> JP age 59
  swasta.career.jobId = 'korp_mgr';
  swasta.career.title = 'Manajer Operasional';
  swasta.career.company = 'PT Nusantara';
  swasta.career.sector = 'korporat';
  swasta.career.salary = 10_000_000;
  swasta.career.isAsn = null;
  swasta.career.retired = false;
  swasta.career.pension = 0;
  const yrSw = currentYear(swasta);

  advanceTurn(swasta);

  assert.equal(swasta.career.retired, true);
  const swRec1 = swasta.finance.ledger[String(yrSw)];
  assert.equal(swRec1.entries.some((e) => /Uang pensiun tahunan/.test(e.desc)), false, 'JP BPJS TK tidak boleh cair ganda di tahun terakhir gaji');
});

test('Audit minor: PPPK putus, economicDecline, grantTrait bad tone, quotas.phone, BPJS LN/bank, & Pemberian Keluarga', () => {
  // 1. PPPK tidak diperpanjang membersihkan status & BPJS
  const pppk = makeAdultState({ age: 30, birthYear: 1995 });
  pppk.career.jobId = 'pppk_guru';
  pppk.career.title = 'PPPK Guru';
  pppk.career.company = 'Disdik';
  pppk.career.salary = 4_500_000;
  pppk.career.isAsn = 'pppk';
  pppk.career.contractLeft = 1;
  pppk.career.performance = 40;
  pppk.career.coworkers = [{ id: 'cw1', name: 'Rini', closeness: 50 }];
  pppk.char.bpjsStatus = 'ppu';
  advanceTurn(pppk);
  assert.equal(pppk.career.jobId, null);
  assert.equal(pppk.career.isAsn, null);
  assert.equal(pppk.career.company, null);
  assert.equal(pppk.career.coworkers.length, 0);
  assert.ok(pppk.career.history.some((h) => h.title === 'PPPK Guru' && h.contractEnded));
  assert.equal(pppk.char.bpjsStatus, 'mandiri_aktif');

  // 2. quotas.phone terinisialisasi & grantTrait bad tone
  const fresh = createNewGame({ seed: 12345, birthYear: 2005 });
  assert.deepEqual(fresh.quotas.phone, {});
  grantTrait(fresh, 'pelanggar_ikatan', { reason: 'Melanggar ikatan dinas' });
  const lastLog = fresh.journal[fresh.journal.length - 1]?.entries?.at(-1);
  assert.equal(lastLog?.tone, 'bad');

  // 3. resolvePendingDealsOnReportCard memakai Pemberian Keluarga
  const dealState = createNewGame({ seed: 555, birthYear: 2010 });
  dealState.char.activeDeals = [{ type: 'rapor_target', npcId: 'npc_ayah', npcName: 'Ayah', targetScore: 80, rewardCash: 500_000 }];
  resolvePendingDealsOnReportCard(dealState, 90);
  const bd = getYearBreakdown(dealState, currentYear(dealState));
  assert.equal(bd.inByCat['Pemberian Keluarga'], 500_000);

  // 4. Pagar BPJS di luar negeri & saldo bank reguler dewasa
  const abroad = makeAdultState({ age: 25, birthYear: 2000 });
  abroad.char.country = 'Germany';
  abroad.char.bpjsStatus = 'ppu';
  abroad.finance.cash = 0;
  const hcAbroad = evaluateHealthcareAccess(abroad, 150_000, 'puskesmas');
  assert.equal(hcAbroad.allowed, false);
  assert.match(hcAbroad.reason, /luar negeri/i);
  assert.equal(requestBpjsOrSktm(abroad).ok, false);

  const domestic = makeAdultState({ age: 25, birthYear: 2000 });
  domestic.char.bpjsStatus = 'tidak_punya';
  domestic.finance.cash = 5_000_000;
  assert.equal(openBankAccount(domestic, { initialDeposit: 5_000_000 }).ok, true);
  assert.equal(domestic.finance.cash, 0);
  assert.equal(requestBpjsOrSktm(domestic).ok, true, 'Aktivasi BPJS Mandiri harus bisa menarik saldo rekening bank reguler dewasa');
  assert.equal(domestic.char.bpjsStatus, 'mandiri_aktif');

  // 5. evaluateAnnualNpcEvolution merespons economicDecline dari debt/slikCol/net < 0
  const evo = makeAdultState({ age: 32, birthYear: 1994 });
  evo.finance.debt = 5_000_000;
  evo.npcs = [{
    id: 'n_warm', name: 'Budi', role: 'Kakak', group: 'siblings', alive: true,
    age: 35, trait: 'hangat', stress: 40, closeness: 70, trust: 70, respect: 70
  }];
  let shifted = false;
  for (let i = 0; i < 15 && !shifted; i++) {
    evo.npcs[0].lastTraitChangeYear = null;
    evo.npcs[0].trait = 'hangat';
    const res = evaluateAnnualNpcEvolution(evo, 2026 + i);
    if (res.shifts.some((s) => s.to === 'pelit')) shifted = true;
  }
  assert.equal(shifted, true, 'economicDecline berbasis utang/SLIK/net<0 harus bisa memicu pergeseran ke pelit');
});

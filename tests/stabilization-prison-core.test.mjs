import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { migrateState } from '../engine/storage.js?v=v13';
import {
  isInPrison, applyPrisonConsequences, normalizeIllnesses,
  hasIllness, addIllness, removeIllness, getIllnessNames,
  reconcileSharedNpcs, currentYear
} from '../engine/rules.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { popDueDelayedEvents, getStoryEventView, resolveStoryChoice } from '../engine/events-engine.js?v=v13';
import { resolvePendingDealsOnReportCard } from '../engine/systemic-logic.js?v=v13';
import { checkAnnualTilang } from '../engine/license-engine.js?v=v13';
import { buyShopItem, driveVehicle, serviceVehicle, bidAuctionItem } from '../engine/assets-shop-engine.js?v=v13';
import { runActivityOption, PRISON_ACTIONS, runPrisonAction } from '../engine/activity-engine.js?v=v13';
import { performRoleRelAction, performUniversalRelAction } from '../engine/relationship-engine.js?v=v13';
import { getCompactStatItems } from '../ui/sticky-bar.js?v=v15';
import { CITIES } from '../data/eras.js?v=v13';

function makeState(opts = {}) {
  return createNewGame({
    name: 'Rizky Pratama',
    gender: 'L',
    birthYear: 2005,
    cityId: opts.cityId || 'jakarta',
    religion: 'Islam',
    strata: 'menengah',
    mode: 'santai',
    seed: opts.seed || 424242
  });
}

test('Kloter 0: single father never triggers sibling birth or maternal fallback', () => {
  const s = makeState();
  // Remove mother, keep only father
  s.npcs = s.npcs.filter((n) => !(n.group === 'parents' && n.gender === 'P'));
  const father = s.npcs.find((n) => n.group === 'parents' && n.gender === 'L');
  assert.ok(father, 'father should exist');
  const initialSibs = s.npcs.filter((n) => n.group === 'siblings').length;

  // Advance ages 0..9 across multiple turns
  for (let i = 0; i < 9; i++) {
    s.modalQueue = [];
    advanceTurn(s);
  }
  const afterSibs = s.npcs.filter((n) => n.group === 'siblings').length;
  assert.equal(afterSibs, initialSibs, 'single father must not trigger birth of new sibling');
});

test('Kloter 0: legacy string illnesses migrate to uniform objects and stay consistent', () => {
  const s = makeState();
  s.timeBudget = { total: 24 };
  s.timeBudgetMode = 'auto';
  s.char.illnesses = ['Maag Kronis', 'Flu Berat'];

  migrateState(s);
  assert.equal('timeBudget' in s, false, 'legacy timeBudget should be deleted');
  assert.equal('timeBudgetMode' in s, false, 'legacy timeBudgetMode should be deleted');
  assert.equal(s.char.illnesses.length, 2);
  assert.equal(typeof s.char.illnesses[0], 'object');
  assert.equal(s.char.illnesses[0].name, 'Maag Kronis');
  assert.equal(s.char.illnesses[0].treated, false);
  assert.ok(s.char.illnesses[0].id);

  assert.equal(hasIllness(s, 'Flu Berat'), true);
  assert.deepEqual(getIllnessNames(s), ['Maag Kronis', 'Flu Berat']);

  addIllness(s, 'Tipes Ringan', { diagnosedYear: 2020, severity: 'sedang' });
  assert.equal(s.char.illnesses.length, 3);
  addIllness(s, 'Tipes Ringan'); // duplicate ignored
  assert.equal(s.char.illnesses.length, 3);

  const removed = removeIllness(s, 0);
  assert.equal(removed.name, 'Maag Kronis');
  assert.equal(s.char.illnesses.length, 2);
  normalizeIllnesses(s);
  assert.equal(s.char.illnesses.every((x) => typeof x === 'object' && x.name && 'treated' in x), true);
});

test('Kloter 0: delayedQueue pops at most 1 due callback per year without discarding the rest', () => {
  const s = makeState();
  s.char.age = 25;
  s.delayedQueue = [
    { eventId: 'cb_1', triggerAge: 25, originLogId: 'l1' },
    { eventId: 'cb_2', triggerAge: 25, originLogId: 'l2' },
    { eventId: 'cb_3', triggerAge: 30, originLogId: 'l3' }
  ];

  const first = popDueDelayedEvents(s);
  assert.equal(first.length, 1);
  assert.equal(first[0].eventId, 'cb_1');
  assert.equal(s.delayedQueue.length, 2);

  const second = popDueDelayedEvents(s);
  assert.equal(second.length, 1);
  assert.equal(second[0].eventId, 'cb_2');
  assert.equal(s.delayedQueue.length, 1);
  assert.equal(s.delayedQueue[0].eventId, 'cb_3');
});

test('Kloter 0: low-cash social help events expose Bantu Tenaga and Bantu Semampunya', () => {
  const s = makeState();
  s.char.age = 26;
  s.finance.cash = 100000;
  // Ensure living sibling & friend for event context
  s.npcs.push({
    id: 'sib_test', name: 'Dina Test', gender: 'P', role: 'Adik Perempuan',
    group: 'siblings', age: 20, alive: true, closeness: 75, trust: 70, respect: 65, trait: 'Pengertian', memories: []
  });
  const view = getStoryEventView(s, 'dewasa_sandwich_adik');
  assert.ok(view, 'dewasa_sandwich_adik view should exist');
  const labels = view.choices.map((c) => c.label.toLowerCase());
  assert.ok(labels.some((l) => l.includes('tenaga')), 'should include Bantu Tenaga option when cash is low');
  assert.ok(labels.some((l) => l.includes('semampunya')), 'should include Bantu Semampunya option when cash is low');

  const tenagaIdx = view.choices.findIndex((c) => c.label.toLowerCase().includes('tenaga'));
  resolveStoryChoice(s, 'dewasa_sandwich_adik', tenagaIdx);
  assert.equal((s.char.usedEvents || []).includes('dewasa_sandwich_adik'), true, 'resolving Bantu Tenaga should record event usage');

  // Also check cb_rudi_pinjam_modal
  s.finance.cash = 50000;
  s.npcs.push({
    id: 'friend_rudi', name: 'Rudi Test', gender: 'L', role: 'Teman',
    group: 'friends', age: 26, alive: true, closeness: 68, trust: 65, respect: 60, trait: 'Sabar', memories: []
  });
  const viewRudi = getStoryEventView(s, 'cb_rudi_pinjam_modal');
  assert.ok(viewRudi, 'cb_rudi_pinjam_modal view should exist');
  assert.ok(viewRudi.choices.some((c) => c.label.toLowerCase().includes('tenaga')));
  assert.ok(viewRudi.choices.some((c) => c.label.toLowerCase().includes('semampunya')));
});

test('Kloter 0: prison consequences, gating across engines, and 4 prison actions', () => {
  const s = makeState();
  s.char.age = 22;
  s.char.hidden.disiplin = 85;
  s.finance.cash = 50_000_000;
  s.career.jobId = 'staff_it';
  s.career.title = 'Staf IT';
  s.career.company = 'PT Maju';
  s.career.salary = 8_000_000;
  s.career.partTime = { id: 'barista', title: 'Barista', salary: 1_500_000 };
  s.edu.statusAktif = 'aktif_kuliah';
  s.edu.jenjangAktif = 'S1';
  s.edu.institusi = { name: 'UI' };
  s.finance.vehicles.push({ id: 'v1', name: 'Beat', type: 'motor', value: 12_000_000, condition: 70 });

  assert.equal(isInPrison(s), false);
  applyPrisonConsequences(s, 1, 'uji penjara');
  assert.equal(isInPrison(s), true);
  assert.equal(s.char.skckClean, false);
  assert.equal(s.career.jobId, null);
  assert.equal(s.career.partTime, null);
  assert.equal(s.edu.statusAktif, 'cuti_kuliah');

  // 2+ year sentence causes drop_out for non-SD
  s.edu.statusAktif = 'aktif_kuliah';
  applyPrisonConsequences(s, 2, 'vonis berat');
  assert.equal(s.edu.statusAktif, 'drop_out');

  // Gates across engines
  assert.equal(checkAnnualTilang(s), false);
  assert.equal(buyShopItem(s, 'elektronik', 'hp_biasa').ok, false);
  assert.equal(driveVehicle(s, 'v1').ok, false);
  assert.equal(serviceVehicle(s, 'v1').ok, false);
  assert.equal(bidAuctionItem(s, 'auc_keris', 1.2).ok, false);
  assert.equal(runActivityOption(s, 'shopping', 'beli_baju').ok, false);
  assert.equal(runActivityOption(s, 'vacation', 'libur_domestik').ok, false);
  assert.equal(runActivityOption(s, 'crime', 'mengutil').ok, false);

  // Blocked relationship action while imprisoned
  const partner = { id: 'p_test', name: 'Sari', group: 'partner', role: 'Pacar', alive: true, closeness: 80 };
  s.npcs.push(partner);
  assert.equal(performUniversalRelAction(s, 'p_test', 'movie').ok, false);

  // Salary not paid during advanceTurn while imprisoned
  s.career.jobId = 'ghost_job';
  s.career.salary = 10_000_000;
  const cashBeforeTurn = s.finance.cash;
  s.modalQueue = [];
  advanceTurn(s);
  assert.ok(s.finance.cash <= cashBeforeTurn + 5_000_000, 'prisoner must not earn salary + THR during turn');

  // Prison actions exist and work with quota
  assert.equal(PRISON_ACTIONS.length, 4);
  s.char.inPrison = 2;
  const rSport = runPrisonAction(s, 'lapas_olahraga');
  assert.equal(rSport.ok, true);
  assert.equal(runPrisonAction(s, 'lapas_baca').ok, true);
  assert.equal(runPrisonAction(s, 'lapas_jenguk').ok, true);
  const rRemisi = runPrisonAction(s, 'lapas_remisi');
  assert.equal(rRemisi.ok, true);
  assert.equal(runPrisonAction(s, 'lapas_remisi').ok, false, 'remisi limited to 1x per year');
});

test('Kloter 0: city.talentBoost ({ key, val }) applies cleanly in createNewGame', () => {
  const jogja = CITIES.find((c) => c.talentBoost?.key === 'seni');
  assert.ok(jogja, 'expected city with seni talentBoost');
  const vals = [];
  for (let i = 0; i < 6; i++) {
    const s = createNewGame({ name: 'Budi', gender: 'L', birthYear: 2005, cityId: jogja.id, religion: 'Islam', strata: 'menengah', mode: 'santai', seed: 100 + i });
    vals.push(s.char.talents.seni.potential);
  }
  assert.ok(vals.every((v) => Number.isFinite(v) && v >= 0 && v <= 100), 'talentBoost must never produce NaN');
});

test('Kloter 0: resolvePendingDealsOnReportCard records bonus via addIncome ledger', () => {
  const s = makeState();
  const yr = currentYear(s);
  s.char.activeDeals = [{ id: 'deal_1', type: 'rapor_target', targetScore: 80, rewardCash: 500000, npcName: 'Ayah' }];
  const cashBefore = s.finance.cash;
  const out = resolvePendingDealsOnReportCard(s, 88);
  assert.ok(out.length >= 1);
  assert.equal(s.finance.cash, cashBefore + 500000);
  const ledger = s.finance.ledger?.[yr];
  assert.ok(ledger, 'year ledger should exist');
  const hasEntry = (ledger.entries || []).some((t) => t.type === 'in' && t.amount === 500000);
  assert.equal(hasEntry, true, 'bonus should be recorded in finance ledger via addIncome()');
});

test('Kloter 0: shared NPC identity between classmates/coworkers and state.npcs', () => {
  const s = makeState();
  const mate = { id: 'cm_shared_1', name: 'Ayu Lestari', group: 'friends', role: 'Teman Sekelas', alive: true, closeness: 55 };
  const mateDup = { id: 'cm_shared_1', name: 'Ayu Lestari', group: 'friends', role: 'Teman Sekelas', alive: true, closeness: 72 };
  s.edu.classmates = [mate];
  s.npcs.push(mateDup);

  reconcileSharedNpcs(s);
  const matches = s.npcs.filter((n) => n.id === 'cm_shared_1');
  assert.equal(matches.length, 1, 'duplicate NPC should be merged');
  assert.equal(s.edu.classmates[0], matches[0], 'classmate should reference exact object in state.npcs');

  // add_friend also pushes exact reference
  const mate2 = { id: 'cm_shared_2', name: 'Bima', group: 'school', role: 'Teman Sekelas', alive: true, closeness: 60 };
  s.edu.classmates.push(mate2);
  performRoleRelAction(s, 'cm_shared_2', 'add_friend', { forceAccept: true });
  const refInNpcs = s.npcs.find((n) => n.id === 'cm_shared_2');
  assert.equal(refInNpcs, mate2, 'add_friend must keep single shared object reference');
});

test('Kloter 0: pet care actions enforce annual quota and minor pet_vet routes through processPayment', () => {
  const s = makeState();
  s.char.age = 10;
  s.finance.cash = 0;
  s.finance.parentBudgetYearly = 10_000_000;
  const pet = { id: 'pet_1', name: 'Milo', group: 'pets', role: 'Kucing Kampung', age: 2, alive: true, closeness: 70, memories: [] };
  s.npcs.push(pet);

  assert.equal(performRoleRelAction(s, 'pet_1', 'pet_treat').ok, true);
  assert.equal(performRoleRelAction(s, 'pet_1', 'pet_treat').ok, true);
  assert.equal(performRoleRelAction(s, 'pet_1', 'pet_treat').ok, false, 'pet_treat quota capped at 2/year');

  // Minor with 0 cash calling pet_vet with mode='self' should fail via processPayment (not silently deduct negative cash)
  const vetSelf = performRoleRelAction(s, 'pet_1', 'pet_vet', { mode: 'self' });
  assert.equal(vetSelf.ok, false, 'minor with 0 cash paying self should be blocked by processPayment');
  assert.equal(s.finance.cash, 0, 'cash must not go negative on blocked pet_vet');
});

test('Kloter 0: evaluateSocialCircleDynamics runs before expireAnnualLesOnNewYear', () => {
  const s = makeState();
  s.char.age = 15;
  const closedYr = currentYear(s);
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SMP';
  s.edu.lesAktif = [{ id: 'les_mtk', name: 'Bimbel Matematika', scheduleGroup: 'les', jenis: 'akademik', enrolledYear: closedYr }];
  s.weeklySchedule = {
    version: 2,
    tidur: 56,
    belajar_mandiri: 6,
    les: 10,
    ekskul: 0,
    keluarga: 4,
    teman: 0,
    ibadah: 3,
    olahraga: 3,
    hobi: 2,
    kursus: 0,
    kerja_sampingan: 0,
    kursusTarget: null
  };
  const friend = { id: 'fr_1', name: 'Joko', group: 'friends', role: 'Teman', alive: true, closeness: 70, memories: [] };
  s.npcs.push(friend);

  s.modalQueue = [];
  advanceTurn(s);
  const narrowedLog = (s.journal || []).flatMap((g) => g.entries || []).some((e) => /lingkup pertemananku menyempit/i.test(e.text));
  assert.equal(narrowedLog, true, 'social circle narrowing should detect active les hours before annual reset');
  assert.equal(s.edu.lesAktif.length, 0, 'closed year les should expire cleanly after social circle evaluation');
});

test('Kloter 0: stat label uses Penampilan instead of Tampil', () => {
  const s = makeState();
  s.char.age = 18;
  const items = getCompactStatItems(s);
  const look = items.find((i) => i.key === 'penampilan');
  assert.ok(look);
  assert.equal(look.lbl, 'Penampilan');
});

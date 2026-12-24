import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { currentYear } from '../engine/rules.js?v=v13';
import { getRng } from '../engine/rng.js?v=v13';
import { addIncome } from '../engine/finance-engine.js?v=v13';
import {
  TRAIT_CATALOG,
  grantTrait,
  getActiveTraitEffects,
  recordHealthyBoundary
} from '../engine/causal-engine.js?v=v13';
import {
  findSandwichDependent,
  getSandwichTriggerChance,
  getStoryEventView,
  resolveStoryChoice
} from '../engine/events-engine.js?v=v13';
import {
  ensureNpcEvolutionFields,
  evolveSingleNpc,
  NPC_TRAIT_COOLDOWN_YEARS
} from '../engine/npc-evolution.js?v=v13';

function makeAdultState(seed = 77) {
  const s = createNewGame({ name: 'Rina', gender: 'P', birthYear: 1996, cityId: 'bandung', strata: 'menengah', mode: 'santai', seed });
  s.char.age = 30; // 2026
  addIncome(s, 'Gaji', 'Tabungan uji', 30_000_000);
  return s;
}

test('Kloter 3.5: Sifat bermata dua punya shadowSide & efek lengkap di getActiveTraitEffects', () => {
  for (const id of ['berbakti', 'peduli', 'mandiri', 'hemat', 'jujur']) {
    assert.ok(TRAIT_CATALOG[id].shadowSide, `${id} harus punya shadowSide`);
  }

  const s = makeAdultState();
  grantTrait(s, 'berbakti', { silent: true });
  grantTrait(s, 'peduli', { silent: true });
  grantTrait(s, 'mandiri', { silent: true });
  grantTrait(s, 'hemat', { silent: true });
  grantTrait(s, 'jujur', { silent: true });

  const fx = getActiveTraitEffects(s);
  assert.equal(fx.sandwichRisk, true);
  assert.equal(fx.guiltPenaltyMult, 1.0);
  assert.equal(fx.empathyRequestRisk, true);
  assert.equal(fx.sungkanBorrowRisk, true);
  assert.equal(fx.reluctantToAskHelp, true);
  assert.equal(fx.frugalSocialFriction, true);
  assert.equal(fx.honestNoShortcut, true);
  assert.ok(fx.crisisStressMult > 1.0);
  assert.ok(fx.shadowEffects.length >= 5);

  // Berbatas sehat menurunkan penalti rasa bersalah saat Berbakti
  recordHealthyBoundary(s);
  recordHealthyBoundary(s);
  const fxAfter = getActiveTraitEffects(s);
  assert.equal(fxAfter.hasHealthyBoundary, true);
  assert.ok(fxAfter.guiltPenaltyMult < 1.0);
  assert.ok(s.char.flags.includes('berbatas_sehat'));
});

test('Kloter 3.5: Sandwich Generation cek tanggungan nyata, sifat, 4 opsi, enabling, & batas sehat', () => {
  const s = makeAdultState(12);
  // Hapus semua tanggungan nyata (ortu mapan muda sehat, tanpa saudara)
  s.npcs = s.npcs.filter((n) => n.group !== 'siblings');
  s.npcs.filter((n) => n.group === 'parents').forEach((p) => {
    p.age = 45;
    p.job = 'Manajer Senior';
    p.monthlySalary = 15_000_000;
    p.illness = null;
  });
  assert.equal(findSandwichDependent(s), null);
  assert.equal(getSandwichTriggerChance(s), 0);

  // Tambah saudara dewasa menganggur
  const sib = {
    id: 'sib_uni_test',
    name: 'Dimas Uji',
    gender: 'L',
    role: 'Adik Laki-laki',
    group: 'siblings',
    age: 22,
    alive: true,
    job: 'Pengangguran',
    monthlySalary: 0,
    trait: 'gengsian',
    stress: 72,
    closeness: 70,
    trust: 70,
    respect: 65,
    dependentCount: 0,
    memories: []
  };
  s.npcs.push(sib);
  assert.ok(findSandwichDependent(s));

  const baseChance = getSandwichTriggerChance(s);
  grantTrait(s, 'berbakti', { silent: true });
  grantTrait(s, 'peduli', { silent: true });
  const boostedChance = getSandwichTriggerChance(s);
  assert.ok(boostedChance > baseChance, 'Berbakti & Empati Tinggi harus menaikkan peluang sandwich');

  // 4 opsi jelas selalu tersedia
  const view = getStoryEventView(s, 'dewasa_sandwich_adik');
  assert.equal(view.choices.length, 4);

  // Pilih Bantu Penuh -> menaikkan dependentCount (efek enabling)
  resolveStoryChoice(s, 'dewasa_sandwich_adik', 0);
  assert.equal(sib.dependentCount, 1);
  assert.equal(s.char.eventCooldowns.dewasa_sandwich_adik, currentYear(s));

  // Pilih Bantu Semampunya 2x -> membuka berbatas_sehat
  resolveStoryChoice(s, 'dewasa_sandwich_adik', 1);
  resolveStoryChoice(s, 'dewasa_sandwich_adik', 2);
  assert.equal(s.char.flags.includes('berbatas_sehat'), true);

  // Opsi Tolak Tegas pada karakter Berbakti + berbatas_sehat tetap berjalan aman
  const beforeStress = s.char.hidden.stres;
  resolveStoryChoice(s, 'dewasa_sandwich_adik', 3);
  assert.ok(s.char.hidden.stres >= beforeStress);
});

test('Kloter 3.5: Jujur tidak menikmati keuntungan penuh amplop titipan', () => {
  const sNormal = makeAdultState(21);
  const cashN0 = sNormal.finance.cash;
  resolveStoryChoice(sNormal, 'kantor_amplop_titipan', 1);
  const gainNormal = sNormal.finance.cash - cashN0;

  const sHonest = makeAdultState(21);
  grantTrait(sHonest, 'jujur', { silent: true });
  const cashH0 = sHonest.finance.cash;
  resolveStoryChoice(sHonest, 'kantor_amplop_titipan', 1);
  const gainHonest = sHonest.finance.cash - cashH0;

  assert.ok(gainHonest < gainNormal, 'Karakter Jujur tidak menikmati hasil curang penuh');
});

test('Kloter 3.5: Evolusi kepribadian NPC berbasis sebab-akibat, cooldown 4 tahun, & log keluarga inti', () => {
  const s = makeAdultState(55);
  const rng = getRng(s);
  const yr = currentYear(s);

  // 1. Melunak setelah sembuh sakit berat / dirawat tulus
  const parent = s.npcs.find((n) => n.group === 'parents' && n.alive);
  assert.ok(parent);
  ensureNpcEvolutionFields(parent);
  parent.trait = 'keras kepala';
  parent.closeness = 88;
  parent.respect = 82;
  parent._recentlyRecovered = true;
  parent.lastTraitChangeYear = null;
  const r1 = evolveSingleNpc(s, parent, yr, rng, { forceChance: true });
  assert.ok(r1.shifted);
  assert.ok(['hangat', 'suportif'].includes(parent.trait));
  assert.equal(parent.traitHistory.length, 1);

  // 2. Cooldown 4 tahun mencegah perubahan liar
  parent.trust = 10;
  const rBlocked = evolveSingleNpc(s, parent, yr + 2, rng, { forceChance: true });
  assert.equal(rBlocked.shifted, null);
  assert.ok(NPC_TRAIT_COOLDOWN_YEARS >= 4);

  // 3. Setelah 4 tahun & trust <= 30 -> mengeras kembali
  const rHard = evolveSingleNpc(s, parent, yr + 4, rng, { forceChance: true });
  assert.ok(rHard.shifted);
  assert.equal(parent.trait, 'keras kepala');

  // 4. Saudara dengan dependentCount >= 3 -> bergeser menjadi pemalas/gengsian
  const sib = {
    id: 'sib_evo', name: 'Tomi Uji', gender: 'L', role: 'Adik Laki-laki', group: 'siblings',
    age: 24, alive: true, trait: 'hangat', stress: 25, closeness: 75, trust: 75, respect: 70,
    dependentCount: 3, lastTraitChangeYear: null, traitHistory: [], memories: []
  };
  s.npcs.push(sib);
  const rEn = evolveSingleNpc(s, sib, yr, rng, { forceChance: true });
  assert.ok(rEn.shifted);
  assert.ok(['pemalas', 'gengsian'].includes(sib.trait));

  // 5. Hewan peliharaan tidak pernah dievolusi
  const pet = { id: 'pet_1', name: 'Mochi', group: 'pets', alive: true, age: 3, trait: 'hangat', dependentCount: 5 };
  assert.equal(evolveSingleNpc(s, pet, yr, rng, { forceChance: true }).shifted, null);
});

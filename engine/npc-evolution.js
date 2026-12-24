// Evolusi Kepribadian NPC Tahunan berbasis sebab-akibat (Kloter 3.5)
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear } from './rules.js?v=v13';

export const NPC_TRAIT_COOLDOWN_YEARS = 4;

const CORE_LOG_GROUPS = new Set(['parents', 'siblings', 'partner', 'children']);
const HARD_TRAITS = ['keras kepala', 'cuek', 'emosional'];
const WARM_TRAITS = ['hangat', 'suportif'];

export function ensureNpcEvolutionFields(npc) {
  if (!npc || typeof npc !== 'object') return npc;
  if (typeof npc.dependentCount !== 'number' || Number.isNaN(npc.dependentCount)) npc.dependentCount = 0;
  if (!Array.isArray(npc.traitHistory)) npc.traitHistory = [];
  if (npc.lastTraitChangeYear === undefined) npc.lastTraitChangeYear = null;
  if (typeof npc._highStressYears !== 'number') npc._highStressYears = 0;
  if (!Array.isArray(npc.memories)) npc.memories = [];
  return npc;
}

function canShiftTrait(npc, year) {
  if (npc.lastTraitChangeYear == null) return true;
  return (year - npc.lastTraitChangeYear) >= NPC_TRAIT_COOLDOWN_YEARS;
}

function applyTraitShift(state, npc, nextTrait, reason, year) {
  const prev = String(npc.trait || 'biasa');
  if (!nextTrait || prev.toLowerCase() === nextTrait.toLowerCase()) return null;
  npc.trait = nextTrait;
  npc.lastTraitChangeYear = year;
  const entry = { year, age: npc.age || 0, from: prev, to: nextTrait, reason };
  npc.traitHistory.unshift(entry);
  if (npc.traitHistory.length > 10) npc.traitHistory = npc.traitHistory.slice(0, 10);
  npc.memories.unshift(`Sifat berubah dari ${prev} menjadi ${nextTrait}: ${reason} (${year})`);
  if (npc.memories.length > 24) npc.memories = npc.memories.slice(0, 24);

  const shouldLog = CORE_LOG_GROUPS.has(npc.group) || Boolean(npc.isBestFriend);
  if (shouldLog) {
    addLog(
      state,
      `Perubahan sikap: ${npc.role}ku, ${npc.name}, terasa berubah dari "${prev}" menjadi "${nextTrait}" (${reason}).`,
      { tone: WARM_TRAITS.includes(nextTrait) ? 'good' : 'twist' }
    );
  }
  return entry;
}

export function evolveSingleNpc(state, npc, year, rng, opts = {}) {
  if (!npc || !npc.alive || npc.group === 'pets' || npc.group === 'late' || npc.group === 'exes') {
    return { shifted: null, openDelta: 0, relDelta: 0 };
  }
  ensureNpcEvolutionFields(npc);

  const stress = Number(npc.stress ?? 30);
  const close = Number(npc.closeness ?? 50);
  const trust = Number(npc.trust ?? 60);
  const respect = Number(npc.respect ?? 60);
  const curTrait = String(npc.trait || '').toLowerCase();
  const isAbroad = Boolean(state?.char?.country && state.char.country !== 'Indonesia');

  if (stress >= 75) npc._highStressYears += 1;
  else npc._highStressYears = Math.max(0, npc._highStressYears - 1);

  let openDelta = 0;
  let relDelta = 0;

  // Pergeseran bertahap openMinded & religiosity pada momen relevan
  if (npc.age === 20 || npc.age === 30 || npc.age === 45 || npc.age === 60) {
    if (npc.age >= 45) {
      relDelta += rng.int(1, 3);
      openDelta += rng.chance(0.5) ? -1 : 1;
    } else {
      openDelta += rng.int(1, 3);
    }
  }
  if ((isAbroad || npc._cityChanged) && rng.chance(0.45)) {
    openDelta += rng.int(1, 3);
    npc._cityChanged = false;
  }
  if (npc._recentlyRecovered || opts.crisis) {
    relDelta += rng.int(1, 3);
  }
  if (openDelta !== 0) npc.openMinded = clamp((npc.openMinded ?? 50) + openDelta, 0, 100);
  if (relDelta !== 0) npc.religiosity = clamp((npc.religiosity ?? 50) + relDelta, 0, 100);

  // Pergeseran trait berbasis sebab-akibat dengan cooldown 4 tahun
  let shifted = null;
  if (canShiftTrait(npc, year)) {
    const force = Boolean(opts.forceChance);

    // 1. Efek enabling: terlalu sering ditolong uang penuh (>=3 kali)
    if (
      ['siblings', 'friends', 'partner', 'extended'].includes(npc.group)
      && (npc.dependentCount || 0) >= 3
      && !['pemalas', 'gengsian'].includes(curTrait)
      && (force || rng.chance(0.55))
    ) {
      const next = rng.chance(0.6) ? 'pemalas' : 'gengsian';
      shifted = applyTraitShift(state, npc, next, 'terlalu terbiasa ditolong penuh tanpa batas', year);
    }
    // 2. Mengeras akibat stres menahun, krisis ekonomi, atau pengkhianatan pemain
    else if (
      WARM_TRAITS.includes(curTrait)
      && (trust <= 30 || npc._highStressYears >= 2 || opts.economicDecline)
      && (force || rng.chance(trust <= 30 ? 0.65 : 0.4))
    ) {
      let next = 'emosional';
      let reason = 'tekanan stres yang menumpuk bertahun-tahun';
      if (trust <= 30) {
        next = 'keras kepala';
        reason = 'hilangnya kepercayaan akibat konflik dan kekecewaan';
      } else if (opts.economicDecline) {
        next = 'pelit';
        reason = 'kondisi ekonomi yang merosot membuatnya lebih tertutup soal uang';
      }
      shifted = applyTraitShift(state, npc, next, reason, year);
    }
    // 3. Melunak setelah usia lanjut, sembuh dari sakit berat, atau dirawat tulus pemain
    else if (
      HARD_TRAITS.includes(curTrait)
      && ((npc.age >= 60 && close >= 55) || npc._recentlyRecovered || (close >= 80 && respect >= 75))
      && (force || rng.chance(npc._recentlyRecovered ? 0.6 : 0.35))
    ) {
      const next = rng.chance(0.55) ? 'hangat' : 'suportif';
      const reason = npc._recentlyRecovered
        ? 'bersyukur sembuh dari sakit berat dan lebih menghargai waktu bersama'
        : close >= 80 && respect >= 75
          ? 'luluh oleh perhatian dan ketulusanmu selama ini'
          : 'hati yang lebih melunak seiring usia lanjut';
      shifted = applyTraitShift(state, npc, next, reason, year);
    }
    // 4. Lonjakan kekayaan / jabatan drastis
    else if (npc._wealthSurge && !['gengsian', 'sombong'].includes(curTrait) && (force || rng.chance(0.28))) {
      const next = rng.chance(0.5) ? 'gengsian' : 'sombong';
      shifted = applyTraitShift(state, npc, next, 'perubahan gaya hidup setelah kenaikan status dan penghasilan', year);
      npc._wealthSurge = false;
    }
    // 5. Duka / krisis besar
    else if ((opts.crisis || npc._hadCrisis) && (force || rng.chance(0.32))) {
      const next = rng.chance(0.55) ? 'suportif' : 'emosional';
      const reason = next === 'suportif'
        ? 'tumbuh lebih bijak setelah melewati masa sulit'
        : 'menjadi lebih cemas setelah mengalami kehilangan/krisis';
      shifted = applyTraitShift(state, npc, next, reason, year);
      npc._hadCrisis = false;
    }
  }

  npc._recentlyRecovered = false;
  return { shifted, openDelta, relDelta };
}

export function evaluateAnnualNpcEvolution(state, year = currentYear(state)) {
  if (!state?.npcs || !Array.isArray(state.npcs)) return { shifts: [], evaluated: 0 };
  const rng = getRng(state);
  const economicDecline = Boolean(
    (state.finance?.debt || 0) > 0
    || (state.finance?.slikCol || 1) >= 3
    || (state.finance?.lastYearSummary?.net || 0) < 0
  );
  const shifts = [];
  let evaluated = 0;

  for (const npc of state.npcs) {
    if (!npc?.alive || npc.group === 'pets' || npc.group === 'late' || npc.group === 'exes') continue;
    evaluated += 1;
    const res = evolveSingleNpc(state, npc, year, rng, { economicDecline });
    if (res.shifted) shifts.push({ npcId: npc.id, name: npc.name, ...res.shifted });
  }
  return { shifts, evaluated };
}

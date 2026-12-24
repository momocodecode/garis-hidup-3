// Mesin Kejadian Interaktif 7 Fase (Balita, SD, SMP, SMA, Kuliah, Dewasa, Lansia)
// - Minimal 30 kejadian per fase (224 kejadian + 28 rantai dampak lanjutan)
// - Cooldown ketat 5 tahun: kejadian yang sama tidak muncul lagi dalam 5 tahun
// - Kemunculan bergantung pada uang, stat, sifat, relasi, dan keputusan lama (flags)
// - 1–3 kejadian acak setiap naik usia
// - Rantai dampak tertunda dengan keterangan "Gara-gara keputusanmu di umur X..."

import { PHASE_EVENTS_A } from '../data/phase-events-bank-a.js?v=v15';
import { PHASE_EVENTS_B, CHAIN_FOLLOWUP_EVENTS } from '../data/phase-events-bank-b.js?v=v15';
import { eraCost, rp, getCity } from '../data/eras.js?v=v13';
import { currentYear, getParents, getPartner, applyStatDelta, snapshotMetrics, computeDeltaList } from './rules.js?v=v13';
import { addIncome, spendMoney } from './finance-engine.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { recordDecisionTurnpoint, inferSignalsFromOutcome, addHabitSignals } from './causal-engine.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';

export const EVENT_PHASES = ['balita', 'sd', 'smp', 'sma', 'kuliah', 'dewasa', 'lansia'];
export const PHASE_EVENT_COOLDOWN_YEARS = 5;

export const ALL_PHASE_EVENTS = [...PHASE_EVENTS_A, ...PHASE_EVENTS_B];
export const ALL_CHAIN_EVENTS = CHAIN_FOLLOWUP_EVENTS;

export const PHASE_LABELS = {
  balita: 'Masa Balita',
  sd: 'Masa SD',
  smp: 'Masa SMP',
  sma: 'Masa SMA',
  kuliah: 'Masa Kuliah & Muda',
  dewasa: 'Masa Dewasa',
  lansia: 'Masa Lansia',
  chain: 'Rantai Dampak'
};

export function ensurePhaseEventState(state) {
  if (!state) return;
  if (state.char) {
    if (!state.char.phaseEventCooldowns || typeof state.char.phaseEventCooldowns !== 'object') {
      state.char.phaseEventCooldowns = {};
    }
    if (!Array.isArray(state.char.flags)) {
      state.char.flags = [];
    }
  }
  if (!Array.isArray(state.phaseChainQueue)) {
    state.phaseChainQueue = [];
  }
}

export function getEventsCountByPhase() {
  const counts = {};
  for (const ph of EVENT_PHASES) counts[ph] = 0;
  for (const ev of ALL_PHASE_EVENTS) {
    if (counts[ev.phase] !== undefined) counts[ev.phase] += 1;
  }
  return counts;
}

export function getEventPhaseId(state) {
  const age = Number(state?.char?.age) || 0;
  const edu = state?.edu || {};
  const jenjang = String(edu.jenjangAktif || '').toUpperCase();

  if (age >= 58) return 'lansia';
  if (edu.statusAktif === 'aktif_kuliah') return 'kuliah';
  if (edu.statusAktif === 'aktif_sekolah') {
    if (jenjang.includes('SMA') || jenjang.includes('SMK') || jenjang === 'MA') return 'sma';
    if (jenjang.includes('SMP') || jenjang === 'MTS') return 'smp';
    if (jenjang.includes('SD') || jenjang === 'MI') return 'sd';
    if (jenjang.includes('TK') || jenjang.includes('PAUD')) return 'balita';
  }

  if (age <= 5) return 'balita';
  if (age <= 12) return 'sd';
  if (age <= 15) return 'smp';
  if (age <= 18) return 'sma';
  if (age <= 23) return 'kuliah';
  if (age <= 57) return 'dewasa';
  return 'lansia';
}

function getLivingByGroup(state, group) {
  return (state?.npcs || []).filter((n) => n && n.alive && n.group === group);
}

export function matchesPhaseEventCond(state, cond) {
  if (!cond) return true;
  const c = state.char;
  const age = Number(c.age) || 0;
  const year = currentYear(state);
  const cash = Number(state.finance?.cash) || 0;
  const stats = c.stats || {};
  const hidden = c.hidden || {};
  const traits = c.traits || [];
  const flags = c.flags || [];

  if (cond.minAge !== undefined && age < cond.minAge) return false;
  if (cond.maxAge !== undefined && age > cond.maxAge) return false;
  if (cond.minYear !== undefined && year < cond.minYear) return false;
  if (cond.maxYear !== undefined && year > cond.maxYear) return false;
  if (cond.religion && c.religion !== cond.religion) return false;
  if (Array.isArray(cond.religions) && !cond.religions.includes(c.religion)) return false;

  if (cond.minCash !== undefined && cash < eraCost(cond.minCash, year)) return false;
  if (cond.maxCash !== undefined && cash > eraCost(cond.maxCash, year)) return false;

  if (cond.minStress !== undefined && (hidden.stres || 0) < cond.minStress) return false;
  if (cond.maxStress !== undefined && (hidden.stres || 0) > cond.maxStress) return false;
  if (cond.maxHealth !== undefined && (stats.kesehatan ?? 100) > cond.maxHealth) return false;
  if (cond.minHealth !== undefined && (stats.kesehatan ?? 0) < cond.minHealth) return false;
  if (cond.minSmart !== undefined && (stats.kecerdasan ?? 0) < cond.minSmart) return false;
  if (cond.maxSmart !== undefined && (stats.kecerdasan ?? 100) > cond.maxSmart) return false;
  if (cond.minHappy !== undefined && (stats.kebahagiaan ?? 0) < cond.minHappy) return false;
  if (cond.maxHappy !== undefined && (stats.kebahagiaan ?? 100) > cond.maxHappy) return false;

  if (cond.reqTrait) {
    const reqList = Array.isArray(cond.reqTrait) ? cond.reqTrait : [cond.reqTrait];
    const hasOne = reqList.some((tr) => traits.some((t) => String(t).toLowerCase().includes(String(tr).toLowerCase())));
    if (!hasOne) return false;
  }

  if (cond.hasParents && getParents(state).length === 0) return false;
  if (cond.hasSibling && getLivingByGroup(state, 'siblings').length === 0) return false;
  if (cond.hasFriend && getLivingByGroup(state, 'friends').length === 0) return false;
  if (cond.hasPartner && !getPartner(state)) return false;
  if (cond.hasChildren && getLivingByGroup(state, 'children').length === 0) return false;
  if (cond.hasJob && !state.career?.title) return false;

  if (cond.reqFlag && !flags.includes(cond.reqFlag)) return false;
  if (cond.forbidFlag && flags.includes(cond.forbidFlag)) return false;

  return true;
}

export function isOnPhaseEventCooldown(state, eventId, cooldownYears = PHASE_EVENT_COOLDOWN_YEARS) {
  ensurePhaseEventState(state);
  const lastYear = state.char.phaseEventCooldowns[eventId];
  if (lastYear === undefined) return false;
  const yr = currentYear(state);
  return (yr - lastYear) < cooldownYears;
}

function interpolateText(state, rawText) {
  if (!rawText) return '';
  const parents = getParents(state);
  const ibu = parents.find((p) => p.role === 'Ibu' || p.gender === 'P')?.name || 'Ibu';
  const ayah = parents.find((p) => p.role === 'Ayah' || p.gender === 'L')?.name || 'Ayah';
  const partner = getPartner(state)?.name || 'pasanganmu';
  const friend = getLivingByGroup(state, 'friends')[0]?.name || 'teman akrabku';
  const sibling = getLivingByGroup(state, 'siblings')[0]?.name || 'saudaraku';
  const city = getCity(state.char?.cityId)?.name || 'kotaku';

  return String(rawText)
    .replace(/\{ibu\}/g, ibu)
    .replace(/\{ayah\}/g, ayah)
    .replace(/\{partner\}/g, partner)
    .replace(/\{teman\}/g, friend)
    .replace(/\{saudara\}/g, sibling)
    .replace(/\{kota\}/g, city);
}

function buildChoiceHint(state, choice, year) {
  const scaledCash = choice.cash ? eraCost(Math.abs(choice.cash), year) : 0;
  let hint = choice.hint || '';
  if (choice.cash < 0 && scaledCash > 0) {
    const costTxt = `Biaya ${rp(scaledCash)}`;
    if (/biaya|modal|ongkos/i.test(hint)) {
      hint = `${costTxt} · ${hint}`;
    } else {
      hint = hint ? `${costTxt} · ${hint}` : costTxt;
    }
  } else if (choice.cash > 0 && scaledCash > 0) {
    const gainTxt = `Potensi +${rp(scaledCash)}`;
    hint = hint ? `${gainTxt} · ${hint}` : gainTxt;
  }
  return hint || 'Gratis · Tanpa biaya tambahan';
}

function hydrateEventView(state, evObj, chainMeta = null) {
  const year = currentYear(state);
  const originAge = chainMeta?.originAge ?? null;
  const originSummary = chainMeta?.originSummary || '';
  const originNote = originAge !== null
    ? `Gara-gara keputusanmu di umur ${originAge} tahun${originSummary ? ` (${originSummary})` : ''}...`
    : '';

  return {
    id: evObj.id,
    phase: evObj.phase,
    category: chainMeta ? 'chain' : (evObj.category || 'kejutan'),
    origCategory: evObj.category || 'kejutan',
    title: interpolateText(state, evObj.title),
    prompt: interpolateText(state, evObj.prompt),
    isChain: Boolean(chainMeta),
    originAge,
    originSummary,
    originNote,
    choices: (evObj.choices || []).map((c, idx) => ({
      idx,
      label: interpolateText(state, c.label),
      hint: buildChoiceHint(state, c, year),
      scaledCash: c.cash ? (c.cash > 0 ? eraCost(c.cash, year) : -eraCost(Math.abs(c.cash), year)) : 0,
      raw: c
    }))
  };
}

/**
 * Memilih 1–3 kejadian acak untuk pop-up naik usia:
 * 1. Dahulukan rantai dampak tertunda yang sudah jatuh tempo ("Gara-gara keputusanmu di umur X...")
 * 2. Lengkapi dari bank fase aktif dengan cooldown ketat 5 tahun & bobot kontekstual (uang/stat/sifat/relasi/flag)
 */
export function pickAgeUpEvents(state, opts = {}) {
  if (!state?.char?.alive) return [];
  ensurePhaseEventState(state);

  const rng = getRng(state);
  const age = Number(state.char.age) || 0;
  const desiredCount = opts.count
    ? clamp(opts.count, 1, 3)
    : rng.int(1, 3);

  const selected = [];
  const usedIds = new Set();

  // 1. Cek rantai dampak tertunda yang jatuh tempo (maks 1 per tahun agar terasa spesial)
  const dueIdx = state.phaseChainQueue.findIndex((item) => item && item.triggerAge <= age);
  if (dueIdx !== -1) {
    const [chainItem] = state.phaseChainQueue.splice(dueIdx, 1);
    const chainEv = CHAIN_FOLLOWUP_EVENTS[chainItem.eventId];
    if (chainEv && !isOnPhaseEventCooldown(state, chainEv.id)) {
      selected.push(hydrateEventView(state, chainEv, chainItem));
      usedIds.add(chainEv.id);
    }
  }

  // 2. Ambil dari fase usia sekarang dengan filter kondisi & cooldown 5 tahun
  const phaseId = getEventPhaseId(state);
  const phasePool = ALL_PHASE_EVENTS.filter((e) =>
    e.phase === phaseId &&
    !usedIds.has(e.id) &&
    !isOnPhaseEventCooldown(state, e.id) &&
    matchesPhaseEventCond(state, e.cond)
  );

  // Prioritaskan kejadian yang punya kondisi kontekstual (uang/stat/sifat/relasi/flag) agar terasa hidup
  const weightedPool = [];
  for (const evObj of phasePool) {
    const condBonus = evObj.cond ? 3 : 1;
    const w = Math.max(1, condBonus + (evObj.priority || 0));
    weightedPool.push({ ev: evObj, w });
  }

  while (selected.length < desiredCount && weightedPool.length > 0) {
    const totalW = weightedPool.reduce((acc, x) => acc + x.w, 0);
    let r = rng.next() * totalW;
    let pickIdx = 0;
    for (let i = 0; i < weightedPool.length; i++) {
      r -= weightedPool[i].w;
      if (r <= 0) { pickIdx = i; break; }
    }
    const chosen = weightedPool.splice(pickIdx, 1)[0].ev;
    usedIds.add(chosen.id);
    selected.push(hydrateEventView(state, chosen, null));
  }

  // Fallback jika sangat jarang semua 32 kejadian fase habis (tetap hormati cooldown 5 tahun bila mungkin)
  if (selected.length === 0) {
    const fallback = ALL_PHASE_EVENTS.find((e) => e.phase === phaseId && !isOnPhaseEventCooldown(state, e.id))
      || ALL_PHASE_EVENTS.find((e) => e.phase === phaseId);
    if (fallback) {
      selected.push(hydrateEventView(state, fallback, null));
    }
  }

  return selected;
}

/**
 * Menyelesaikan pilihan pemain pada pop-up naik usia:
 * - Menerapkan perubahan stat, uang, relasi, flag, cooldown 5 tahun
 * - Menjadwalkan rantai dampak tertunda jika pilihan memiliki `chain`
 * - Mengembalikan teks cerita hasil + daftar perubahan stat/uang (+/-) untuk langsung ditampilkan di pop-up!
 */
export function resolveAgeUpChoice(state, evView, choiceIdx) {
  ensurePhaseEventState(state);
  const choiceView = evView?.choices?.[choiceIdx];
  if (!choiceView) {
    return { outcomeText: 'Tahun terus bergulir dengan tenang.', tone: 'normal', deltas: [], chainScheduled: false };
  }

  const raw = choiceView.raw || {};
  const year = currentYear(state);
  const age = Number(state.char.age) || 0;
  const beforeSnap = snapshotMetrics(state);

  // Catat cooldown ketat 5 tahun
  state.char.phaseEventCooldowns[evView.id] = year;

  // Terapkan perubahan stat (menggunakan rumus applyStatDelta yang sudah ada)
  if (raw.stats && Object.keys(raw.stats).length > 0) {
    applyStatDelta(state, raw.stats);
  }

  // Terapkan perubahan uang (menggunakan addIncome / spendMoney yang sudah ada)
  const scaledCash = choiceView.scaledCash || 0;
  if (scaledCash > 0) {
    addIncome(state, raw.cashCat || 'Lainnya', evView.title, scaledCash);
  } else if (scaledCash < 0) {
    spendMoney(state, raw.cashCat || 'Lainnya', evView.title, Math.abs(scaledCash), { allowDebt: true });
  }

  // Terapkan perubahan relasi
  let relFeedback = null;
  if (raw.relGroup && raw.relDelta) {
    let targets = [];
    if (raw.relGroup === 'parents') targets = getParents(state);
    else if (raw.relGroup === 'partner') {
      const p = getPartner(state);
      if (p) targets = [p];
    } else {
      targets = getLivingByGroup(state, raw.relGroup);
    }
    if (targets.length > 0) {
      const target = targets[0];
      target.closeness = clamp((target.closeness || 50) + raw.relDelta, 0, 100);
      const relLabel = `Relasi ${target.name}`;
      relFeedback = {
        label: relLabel,
        diff: raw.relDelta,
        text: `${relLabel} ${raw.relDelta > 0 ? '+' : ''}${raw.relDelta}`,
        tone: raw.relDelta > 0 ? 'good' : 'bad'
      };
    }
  }

  // Flag keputusan lama untuk memengaruhi kemunculan kejadian masa depan
  if (raw.addFlag && !state.char.flags.includes(raw.addFlag)) {
    state.char.flags.push(raw.addFlag);
  }

  // Jadwalkan rantai dampak tertunda
  let chainScheduled = false;
  if (raw.chain && raw.chain.eventId && CHAIN_FOLLOWUP_EVENTS[raw.chain.eventId]) {
    const alreadyQueued = state.phaseChainQueue.some((q) => q.eventId === raw.chain.eventId);
    if (!alreadyQueued) {
      const delay = Math.max(1, Number(raw.chain.delayYears) || 4);
      state.phaseChainQueue.push({
        eventId: raw.chain.eventId,
        triggerAge: age + delay,
        originAge: age,
        originSummary: raw.chain.summary || choiceView.label
      });
      chainScheduled = true;
    }
  }

  // Hitung delta stat/uang nyata untuk ditampilkan di layar hasil pop-up
  const deltas = computeDeltaList(beforeSnap, state).map((d) => ({
    ...d,
    tone: d.tone || (d.isBad ? 'bad' : 'good'),
    text: d.text || `${d.label} ${d.diff > 0 ? '+' : ''}${d.diff}`
  }));
  const cashDiff = (state.finance?.cash ?? 0) - (beforeSnap?.cash ?? 0);
  if (cashDiff !== 0) {
    deltas.push({
      label: 'Uang',
      diff: cashDiff,
      text: `Uang ${cashDiff > 0 ? '+' : '-'}${rp(Math.abs(cashDiff))}`,
      tone: cashDiff > 0 ? 'good' : 'bad'
    });
  }
  if (relFeedback) {
    const isDupParent = raw.relGroup === 'parents' && deltas.some((d) => /^Hubungan (Ayah|Ibu)$/.test(d.label) && d.diff === relFeedback.diff);
    if (!isDupParent) deltas.push(relFeedback);
  }

  const outcomeText = interpolateText(state, raw.outcomeText || 'Keputusan ini menjadi bagian dari perjalanan hidupku.');
  const logPrefix = evView.isChain && evView.originNote ? `${evView.originNote} ` : '';
  const logEntry = addLog(state, `${logPrefix}${evView.title} — ${outcomeText}`, {
    tone: raw.tone || 'normal',
    originSummary: evView.isChain ? evView.originNote : undefined
  });

  // Catat ke Riwayat Keputusan Profil & bentuk sinyal sifat secara alami
  const impactSummary = deltas.length
    ? deltas.map((d) => d.text).join(' · ')
    : outcomeText.slice(0, 72);

  recordDecisionTurnpoint(state, {
    title: evView.title,
    choiceLabel: choiceView.label,
    age,
    year,
    originId: logEntry?.id || null,
    impact: evView.isChain && evView.originNote ? `${evView.originNote} ${impactSummary}` : impactSummary
  });

  const habitSignals = inferSignalsFromOutcome(evView.title, choiceView.label, raw.stats || {});
  if (Object.keys(habitSignals).length > 0) {
    addHabitSignals(state, habitSignals, { originId: logEntry?.id || null, age, year });
  }

  return {
    outcomeText,
    tone: raw.tone || 'normal',
    deltas,
    chainScheduled,
    originNote: evView.originNote || ''
  };
}

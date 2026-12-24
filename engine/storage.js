import { ensureCausalState } from './causal-engine.js?v=v13';
import { normalizeIllnesses, reconcileSharedNpcs } from './rules.js?v=v13';

const memFallback = {};

export const SafeStorage = {
  get(key, def = null) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : def;
    } catch {
      return key in memFallback ? memFallback[key] : def;
    }
  },
  set(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch {
      memFallback[key] = val;
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      delete memFallback[key];
    }
  }
};

export const SLOT_KEYS = ['gh_slot_1', 'gh_slot_2', 'gh_slot_3'];
export const CEMETERY_KEY = 'gh_cemetery_v1';
export const THEME_KEY = 'gh_theme_v1';

export function listSlots() {
  return SLOT_KEYS.map((key, idx) => {
    const data = SafeStorage.get(key, null);
    return { key, index: idx + 1, data: data ? migrateState(data) : null };
  });
}

export function loadSlot(slotKey) {
  const raw = SafeStorage.get(slotKey, null);
  return raw ? migrateState(raw) : null;
}

export function saveSlot(slotKey, state) {
  if (!slotKey || !state) return;
  state.meta.updatedAt = new Date().toISOString();
  SafeStorage.set(slotKey, state);
}

export function deleteSlot(slotKey) {
  SafeStorage.remove(slotKey);
}

export function getCemetery() {
  return SafeStorage.get(CEMETERY_KEY, []);
}

export function addToCemetery(entry) {
  const list = getCemetery();
  list.unshift(entry);
  SafeStorage.set(CEMETERY_KEY, list.slice(0, 60));
}

export function migrateState(s) {
  if (!s || typeof s !== 'object') return null;
  if (!s.versiData) s.versiData = 8;
  if (!Array.isArray(s.modalQueue)) s.modalQueue = [];
  s.modalQueue = s.modalQueue.filter((m) => m && (m.type !== 'choice_event' || (m.choices && m.choices[0] && typeof m.choices[0].effect === 'function')));
  if (!Array.isArray(s.snapshots)) s.snapshots = [];
  if (!Array.isArray(s.delayedQueue)) s.delayedQueue = [];
  if (!Array.isArray(s.phaseChainQueue)) s.phaseChainQueue = [];
  if (!Array.isArray(s.pendingPreTurnAnswers)) s.pendingPreTurnAnswers = [];
  if (!s.quotas) s.quotas = { act: {}, npc: {}, edu: {}, pet: {}, jobApply: 0, raise: 0, overtime: 0, spendAll: 0, askMoney: {}, reconcile: {} };
  delete s.timeBudget;
  delete s.timeBudgetMode;
  if (!s.favorites) s.favorites = ['doctor', 'pray', 'mind_body'];
  s.favorites = s.favorites.filter((id) => !['martial_arts', 'music_practice', 'cooking_class'].includes(id));
  if (!s.stage) s.stage = { bg: 'rumah_pagi', anim: 'idle', partnerId: null, caption: 'Di Rumah', collapsed: false };
  if (s.char) {
    s.char.ageMonths = 0;
    normalizeIllnesses(s);
    if (!Array.isArray(s.char.usedEvents)) s.char.usedEvents = [];
    if (!Array.isArray(s.char.flags)) s.char.flags = [];
    if (!s.char.eventCooldowns || typeof s.char.eventCooldowns !== 'object') s.char.eventCooldowns = {};
    if (!s.char.phaseEventCooldowns || typeof s.char.phaseEventCooldowns !== 'object') s.char.phaseEventCooldowns = {};
    if (!s.char.questionCooldowns || typeof s.char.questionCooldowns !== 'object') s.char.questionCooldowns = {};
    if (s.char.lastTwistAge === undefined) s.char.lastTwistAge = -10;
    if (s.char.iq === undefined) s.char.iq = 90;
    ensureCausalState(s);
    if (!s.char.lastDone) {
      const a = s.char.age || 0;
      s.char.lastDone = { exercise: a, studyOrRead: a, grooming: a, leisure: a, worship: a, social: a, healthCheck: a };
    }
    if (!Array.isArray(s.char.ownedBooks)) s.char.ownedBooks = [];
    if (s.char.livingWithParents === undefined) s.char.livingWithParents = true;
    if (s.char.livingChoicePrompted === undefined) s.char.livingChoicePrompted = s.char.age > 18;
    if (s.char.jalurPrestasi === undefined) s.char.jalurPrestasi = false;
    if (!Array.isArray(s.char.achievements)) {
      s.char.achievements = (s.edu?.medaliOlimpiade || []).map((m) => ({
        name: m.cabang, stage: m.tingkat, result: m.medali, medal: m.medali, year: m.tahun, isCertificateOnly: false
      }));
    }
    if (s.char.licenses) {
      if (!s.char.licenses.sims) s.char.licenses.sims = {};
      if (!s.char.licenses.simFailedYear) s.char.licenses.simFailedYear = {};
      if (s.char.licenses.simC && !s.char.licenses.sims.C) s.char.licenses.sims.C = { obtainedYear: (s.char.birthYear + s.char.age) - 1, obtainedAge: Math.max(15, s.char.age - 1) };
      if (s.char.licenses.simA && !s.char.licenses.sims.A) s.char.licenses.sims.A = { obtainedYear: (s.char.birthYear + s.char.age) - 1, obtainedAge: Math.max(17, s.char.age - 1) };
    }
    if (!s.char.skills) {
      s.char.skills = { jogging: 0, gym: 0, meditation: 0, gardening: 0, martial: {}, instruments: {}, cooking: {} };
    } else {
      if (s.char.skills.jogging === undefined) s.char.skills.jogging = 0;
      if (s.char.skills.gym === undefined) s.char.skills.gym = 0;
      if (s.char.skills.meditation === undefined) s.char.skills.meditation = 0;
      if (s.char.skills.gardening === undefined) s.char.skills.gardening = 0;
      if (!s.char.skills.martial) s.char.skills.martial = {};
      if (!s.char.skills.instruments) s.char.skills.instruments = {};
      if (!s.char.skills.cooking) s.char.skills.cooking = {};
      if (!s.char.skills.otherCourses) s.char.skills.otherCourses = {};
    }
    if (s.char.hidden && s.char.hidden.kreativitas === undefined) s.char.hidden.kreativitas = 48;
    if (s.char.brainrotStreak === undefined) s.char.brainrotStreak = 0;
    if (s.char.brainrotReadThisYear === undefined) s.char.brainrotReadThisYear = false;
    if (s.edu) {
      if (!Array.isArray(s.edu.usedQuizIds)) s.edu.usedQuizIds = [];
      if (!s.edu.prevSubjectScores) s.edu.prevSubjectScores = {};
      if (s.edu.lastReportCard === undefined) s.edu.lastReportCard = null;
      if (!s.edu.reportHistory || typeof s.edu.reportHistory !== 'object') s.edu.reportHistory = {};
      if (!s.edu.olympiadYearResults || typeof s.edu.olympiadYearResults !== 'object') s.edu.olympiadYearResults = {};
      if (!s.edu.attitudeTracker || typeof s.edu.attitudeTracker !== 'object') {
        s.edu.attitudeTracker = { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 };
      }
    }
    if (s.career) {
      if (!Array.isArray(s.career.coworkers)) s.career.coworkers = [];
      if (!Array.isArray(s.career.certifications)) s.career.certifications = [];
      if (!Array.isArray(s.career.blacklist)) s.career.blacklist = [];
      if (!Array.isArray(s.career.history)) s.career.history = [];
      if (s.career.spKantor === undefined) s.career.spKantor = 0;
      if (s.career.levelIndex === undefined) s.career.levelIndex = 0;
      if (s.career.yearsInLevel === undefined) s.career.yearsInLevel = s.career.years || 0;
    }
    if (s.quotas) {
      if (s.quotas.babyTotal === undefined) s.quotas.babyTotal = 0;
      if (!s.quotas.coworker) s.quotas.coworker = {};
      if (s.quotas.freelance === undefined) s.quotas.freelance = 0;
      if (s.quotas.promo === undefined) s.quotas.promo = 0;
      if (s.quotas.boss === undefined) s.quotas.boss = 0;
      if (s.quotas.studyGame === undefined) s.quotas.studyGame = 0;
      if (!s.quotas.lesPractice) s.quotas.lesPractice = {};
      if (!s.quotas.npcActionMap) s.quotas.npcActionMap = {};
      if (!s.quotas.pet) s.quotas.pet = {};
    }
    (s.npcs || []).forEach((n) => {
      if (n.financeShared === undefined) n.financeShared = (n.group === 'parents');
      if (n.savings === undefined) n.savings = n.group === 'parents' ? Math.round((s.finance?.parentBudgetYearly || 36000000) * 1.4) : (n.age >= 22 && n.group !== 'pets' ? 18000000 : 0);
      if (n.group !== 'parents' && n.group !== 'pets' && n.age >= 22 && !n.monthlySalary) n.monthlySalary = 4200000;
      if (n.group === 'parents' && n.monthlySalary === undefined) {
        n.monthlySalary = n.job === 'Ibu Rumah Tangga' ? 0 : Math.round((s.finance?.parentBudgetYearly || 36000000) / 14);
        n.careerYears = n.careerYears || 5;
        n.careerLevel = n.careerLevel || 'Reguler';
      }
    });
    reconcileSharedNpcs(s);
  }
  if (s.finance) {
    if (typeof s.finance.cash !== 'number' || Number.isNaN(s.finance.cash)) s.finance.cash = 0;
    if (typeof s.finance.debt !== 'number' || Number.isNaN(s.finance.debt)) s.finance.debt = 0;
    if (s.finance.cash < 0) {
      s.finance.debt += Math.abs(Math.round(s.finance.cash));
      s.finance.cash = 0;
    }
    if (!s.finance.lifestyle) s.finance.lifestyle = 'sederhana';
    if (!s.finance.ledger || typeof s.finance.ledger !== 'object') s.finance.ledger = {};
    if (s.finance.lastYearSummary === undefined) s.finance.lastYearSummary = null;
    const yr = (s.char?.birthYear || 2000) + (s.char?.age || 0);
    if (!s.finance.ledger[String(yr)]) {
      s.finance.ledger[String(yr)] = {
        year: yr,
        openingBalance: Math.round(s.finance.cash),
        totalIn: 0,
        totalOut: 0,
        closingBalance: Math.round(s.finance.cash),
        debtAdded: 0,
        entries: []
      };
    }
  }
  return s;
}

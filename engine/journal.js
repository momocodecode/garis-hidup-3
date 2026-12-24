import { ageLabel } from '../data/eras.js?v=v13';

export function addLog(state, text, opts = {}) {
  const key = ageLabel(state.char.age, state.char.ageMonths);
  const year = state.char.birthYear + state.char.age;
  let group = state.journal[state.journal.length - 1];
  if (!group || group.ageKey !== key) {
    group = { ageKey: key, age: state.char.age, ageMonths: state.char.ageMonths, year, entries: [] };
    state.journal.push(group);
  }
  const id = `log_${state.journalCounter++}`;
  group.entries.push({
    id,
    text,
    tone: opts.tone || 'normal',
    originId: opts.originId || null,
    originSummary: opts.originSummary || null
  });
  return id;
}

export function findLogById(state, id) {
  for (const g of state.journal) {
    for (const e of g.entries) {
      if (e.id === id) return { ...e, ageKey: g.ageKey, year: g.year };
    }
  }
  return null;
}

export function setStage(state, bg, anim = 'idle', caption = '', partnerId = null) {
  state.stage.bg = bg || state.stage.bg;
  state.stage.anim = anim;
  if (caption) state.stage.caption = caption;
  state.stage.partnerId = partnerId;
}

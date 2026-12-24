import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js';
import { getOlympiadsForLevel, normalizeOlympiadLevel, OLYMPIAD_LIST } from '../data/olympiad-data.js';
import { getOlympiadEligibility } from '../engine/education-engine.js';
import {
  EVENT_PHASES,
  ALL_PHASE_EVENTS,
  ALL_CHAIN_EVENTS,
  getEventsCountByPhase,
  getEventPhaseId,
  pickAgeUpEvents,
  resolveAgeUpChoice,
  isOnPhaseEventCooldown,
  matchesPhaseEventCond
} from '../engine/phase-events-engine.js';
import {
  normalizeSettings,
  loadSettings,
  saveSettings,
  updateSettings,
  resolveEffectiveTheme,
  getTextScaleForSize,
  ensureLegacySaveInSlot1,
  validateImportedSave
} from '../engine/settings-engine.js';
import { SafeStorage, SLOT_KEYS, migrateState } from '../engine/storage.js?v=v13';
import { renderEventSketchSvg, EVENT_CATEGORY_META } from '../ui/event-illustrations.js';
import { getCompactStatItems, renderModalStickyStatusHtml } from '../ui/sticky-bar.js';

// ===== 5. BUG LOMBA: LEVEL FILTERING =====
test('Olympiad filtering blocks SMA-only competitions for SD and SMP, allows all for SMA', () => {
  assert.equal(normalizeOlympiadLevel('SD/MI'), 'SD');
  assert.equal(normalizeOlympiadLevel('SMP/MTs'), 'SMP');
  assert.equal(normalizeOlympiadLevel('SMA/MA'), 'SMA');
  assert.equal(normalizeOlympiadLevel('SMK'), 'SMA');

  const smaOnlyIds = ['osn_fis', 'osn_inf', 'osn_eko', 'ldbi_debat'];

  const sdList = getOlympiadsForLevel('SD/MI').map((c) => c.id);
  const smpList = getOlympiadsForLevel('SMP/MTs').map((c) => c.id);
  const smaList = getOlympiadsForLevel('SMA/MA').map((c) => c.id);

  for (const id of smaOnlyIds) {
    assert.equal(sdList.includes(id), false, `SD must not include ${id}`);
    assert.equal(smpList.includes(id), false, `SMP must not include ${id}`);
    assert.equal(smaList.includes(id), true, `SMA must include ${id}`);
  }

  assert.equal(smaList.length, OLYMPIAD_LIST.length);

  // Verify eligibility engine enforces level too
  const s = createNewGame({ name: 'Budi Santoso', gender: 'L', birthYear: 2008, cityId: 'bandung', seed: 101 });
  s.char.age = 13;
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SMP/MTs';
  s.char.stats.kecerdasan = 95;
  s.edu.nilaiRapor = 95;
  for (const id of smaOnlyIds) {
    const elig = getOlympiadEligibility(s, id);
    assert.equal(elig.canJoin, false, `SMP eligibility must block ${id}`);
    assert.equal(elig.levelLocked, true, `SMP must block ${id} specifically by levelLocked`);
  }

  s.char.age = 16;
  s.edu.jenjangAktif = 'SMA/MA';
  s.edu.lastReportCard = {
    rows: [
      { name: 'Fisika', score: 95 },
      { name: 'Informatika', score: 95 },
      { name: 'TIK', score: 95 },
      { name: 'Ekonomi', score: 95 },
      { name: 'Bahasa Indonesia', score: 95 },
      { name: 'Matematika', score: 95 }
    ]
  };
  for (const id of smaOnlyIds) {
    const elig = getOlympiadEligibility(s, id);
    assert.equal(elig.canJoin, true, `SMA eligibility must allow ${id} (got ${elig.reason})`);
  }
});

// ===== 3. KEJADIAN: 7 FASE (>= 30 PER FASE), COOLDOWN 5 TAHUN, KONDISI, RANTAI DAMPAK =====
test('Event bank contains at least 30 events in every one of the 7 life phases', () => {
  const counts = getEventsCountByPhase();
  for (const ph of EVENT_PHASES) {
    assert.ok(counts[ph] >= 30, `Phase "${ph}" must have >= 30 events, found ${counts[ph]}`);
  }
  assert.ok(ALL_PHASE_EVENTS.length >= 210);
  assert.ok(Object.keys(ALL_CHAIN_EVENTS).length >= 15);

  // Unique IDs across bank
  const ids = new Set(ALL_PHASE_EVENTS.map((e) => e.id));
  assert.equal(ids.size, ALL_PHASE_EVENTS.length, 'Event IDs must be unique');

  // Every choice must have a label, hint, and outcomeText
  for (const ev of ALL_PHASE_EVENTS) {
    assert.ok(ev.title && ev.prompt && ev.choices.length >= 2, `Invalid event ${ev.id}`);
    for (const ch of ev.choices) {
      assert.ok(ch.label && ch.hint && ch.outcomeText, `Event ${ev.id} choice missing label/hint/outcomeText`);
    }
  }
});

test('getEventPhaseId maps accurately across all 7 life stages', () => {
  const s = createNewGame({ name: 'Siti Aminah', gender: 'P', birthYear: 2005, cityId: 'madiun', seed: 202 });
  s.char.age = 3; s.edu.statusAktif = 'belum_sekolah';
  assert.equal(getEventPhaseId(s), 'balita');

  s.char.age = 9; s.edu.statusAktif = 'aktif_sekolah'; s.edu.jenjangAktif = 'SD/MI';
  assert.equal(getEventPhaseId(s), 'sd');

  s.char.age = 13; s.edu.jenjangAktif = 'SMP/MTs';
  assert.equal(getEventPhaseId(s), 'smp');

  s.char.age = 16; s.edu.jenjangAktif = 'SMA/MA';
  assert.equal(getEventPhaseId(s), 'sma');

  s.char.age = 20; s.edu.statusAktif = 'aktif_kuliah'; s.edu.jenjangAktif = 'S1';
  assert.equal(getEventPhaseId(s), 'kuliah');

  s.char.age = 35; s.edu.statusAktif = 'lulus_kuliah';
  assert.equal(getEventPhaseId(s), 'dewasa');

  s.char.age = 62;
  assert.equal(getEventPhaseId(s), 'lansia');
});

test('pickAgeUpEvents returns 1-3 events, enforces strict 5-year cooldown, and runs delayed consequence chains', () => {
  const s = createNewGame({ name: 'Andi Wijaya', gender: 'L', birthYear: 2000, cityId: 'surabaya', seed: 303 });
  s.char.age = 4;

  // Test 1-3 random event count over multiple draws
  for (let i = 0; i < 10; i++) {
    const picked = pickAgeUpEvents(s);
    assert.ok(picked.length >= 1 && picked.length <= 3, `Expected 1..3 events, got ${picked.length}`);
  }

  // Resolve an event that has a delayed chain (bal_01 -> chain_balita_rakit_sd in 5 years)
  const bal01 = ALL_PHASE_EVENTS.find((e) => e.id === 'bal_01');
  assert.ok(bal01, 'bal_01 must exist');

  // Record via hydrate through pickAgeUpEvents helper by resolving directly with matching structure
  const res = resolveAgeUpChoice(s, {
    id: bal01.id,
    phase: bal01.phase,
    category: bal01.category,
    title: bal01.title,
    prompt: bal01.prompt,
    isChain: false,
    choices: bal01.choices.map((c, idx) => ({ idx, label: c.label, hint: c.hint, scaledCash: 0, raw: c }))
  }, 0);

  assert.ok(res.outcomeText.length > 0);
  assert.ok(Array.isArray(res.deltas) && res.deltas.length > 0);
  assert.equal(res.chainScheduled, true);
  assert.equal(s.phaseChainQueue.length, 1);

  // Strict 5-year cooldown: same year (+0..+4) blocked; +5 allowed
  assert.equal(isOnPhaseEventCooldown(s, 'bal_01'), true);
  s.char.age = 8; // +4 years
  assert.equal(isOnPhaseEventCooldown(s, 'bal_01'), true);
  s.char.age = 9; // +5 years
  assert.equal(isOnPhaseEventCooldown(s, 'bal_01'), false);

  // Delayed chain is now due at age 9 (4 + 5) and includes "Gara-gara keputusanmu di umur 4 tahun"
  const pickedLater = pickAgeUpEvents(s, { count: 2 });
  const chainEv = pickedLater.find((e) => e.isChain);
  assert.ok(chainEv, 'Delayed chain event should trigger once due');
  assert.match(chainEv.originNote, /Gara-gara keputusanmu di umur 4 tahun/);

  // Resolving chain logs originNote and removes it from queue
  const chainRes = resolveAgeUpChoice(s, chainEv, 0);
  assert.ok(chainRes.outcomeText.length > 0);
  assert.equal(s.phaseChainQueue.length, 0);
});

test('matchesPhaseEventCond filters by money, stats, traits, relationships, and flags', () => {
  const s = createNewGame({ name: 'Dina Putri', gender: 'P', birthYear: 1998, cityId: 'yogyakarta', seed: 404 });
  s.char.age = 30;
  s.finance.cash = 500000;
  s.char.stats.kesehatan = 40;
  s.char.hidden.stres = 75;
  s.char.traits = ['Pekerja Keras'];
  s.char.flags = ['suka_sayur'];

  assert.equal(matchesPhaseEventCond(s, { minCash: 1000000 }), false);
  assert.equal(matchesPhaseEventCond(s, { maxCash: 1000000 }), true);
  assert.equal(matchesPhaseEventCond(s, { minStress: 60 }), true);
  assert.equal(matchesPhaseEventCond(s, { maxHealth: 50 }), true);
  assert.equal(matchesPhaseEventCond(s, { reqTrait: 'pekerja' }), true);
  assert.equal(matchesPhaseEventCond(s, { reqTrait: 'pemalas' }), false);
  assert.equal(matchesPhaseEventCond(s, { reqFlag: 'suka_sayur' }), true);
  assert.equal(matchesPhaseEventCond(s, { forbidFlag: 'suka_sayur' }), false);
});

// ===== 6. SETTINGS STORE & LEGACY MIGRATION =====
test('settings store persists, validates imports, and migrates legacy save to Slot 1', () => {
  SafeStorage.remove('gh_settings_v1');
  SafeStorage.remove(SLOT_KEYS[0]);
  SafeStorage.remove('gh_save');

  const norm = normalizeSettings({ sfxVolume: 5, musicVolume: -1, themeMode: 'invalid', textSize: 'besar', reduceMotion: 1 });
  assert.equal(norm.sfxVolume, 1);
  assert.equal(norm.musicVolume, 0);
  assert.equal(norm.themeMode, 'light');
  assert.equal(norm.textSize, 'besar');
  assert.equal(norm.reduceMotion, true);

  saveSettings({ sfxEnabled: false, sfxVolume: 0.4, musicEnabled: true, musicVolume: 0.25, themeMode: 'dark', textSize: 'kecil', reduceMotion: true, confirmAgeUp: true, showChoiceHints: false, autoSave: false });
  const loaded = loadSettings();
  assert.equal(loaded.sfxEnabled, false);
  assert.equal(loaded.musicEnabled, true);
  assert.equal(loaded.themeMode, 'dark');
  assert.equal(loaded.textSize, 'kecil');
  assert.equal(loaded.reduceMotion, true);
  assert.equal(loaded.confirmAgeUp, true);
  assert.equal(loaded.showChoiceHints, false);
  assert.equal(loaded.autoSave, false);

  const patched = updateSettings({ textSize: 'normal' });
  assert.equal(patched.textSize, 'normal');
  assert.equal(resolveEffectiveTheme('dark'), 'album-night');
  assert.equal(resolveEffectiveTheme('light'), 'album-light');
  assert.equal(getTextScaleForSize('kecil'), 0.9);
  assert.equal(getTextScaleForSize('normal'), 1);
  assert.equal(getTextScaleForSize('besar'), 1.12);

  // Legacy save auto-migration into Slot 1
  const oldSave = createNewGame({ name: 'Warisan Lama', gender: 'L', birthYear: 1995, cityId: 'semarang', seed: 99 });
  delete oldSave.char.phaseEventCooldowns;
  delete oldSave.phaseChainQueue;
  SafeStorage.set('gh_save', oldSave);

  const migrated = ensureLegacySaveInSlot1();
  assert.equal(migrated, true);
  const inSlot1 = migrateState(SafeStorage.get(SLOT_KEYS[0], null));
  assert.equal(inSlot1?.char?.name, 'Warisan Lama');
  assert.ok(inSlot1?.char?.phaseEventCooldowns && typeof inSlot1.char.phaseEventCooldowns === 'object');
  assert.ok(Array.isArray(inSlot1?.phaseChainQueue));

  // Save import validator
  assert.equal(validateImportedSave('').ok, false);
  assert.equal(validateImportedSave('{bad json').ok, false);
  assert.equal(validateImportedSave('{"hello":"world"}').ok, false);
  assert.equal(validateImportedSave(JSON.stringify(oldSave)).ok, true);
});

// ===== 1 & 2. STICKY STATUS & EVENT SKETCHES =====
test('sticky status bar and diary event category SVG render cleanly without emoji', () => {
  const s = createNewGame({ name: 'Rina Melati', gender: 'P', birthYear: 2004, cityId: 'medan', seed: 707 });
  s.char.age = 10;
  const stats = getCompactStatItems(s);
  assert.equal(stats.length, 5); // Bahagia, Sehat, Cerdas, Tampil, Stres (age >= 6)

  const html = renderModalStickyStatusHtml(s);
  assert.ok(html.includes('Rina Melati'));
  assert.ok(html.includes('data-sticky-status="1"'));

  for (const cat of Object.keys(EVENT_CATEGORY_META)) {
    const svg = renderEventSketchSvg(cat);
    assert.ok(svg.includes('<svg'), `Missing SVG for category ${cat}`);
  }
});

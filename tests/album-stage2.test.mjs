import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js';
import {
  captureVisualSnapshot, computeVisualDeltas, getTabSlideDirection, createAnimationSession
} from '../ui/album-animator.js';

test('computeVisualDeltas tracks stat gains/losses with reversed Stres polarity and cash delta', () => {
  const s = createNewGame({ name: 'Rizky Pratama', gender: 'L', birthYear: 2002, cityId: 'madiun', seed: 505 });
  s.char.age = 9;
  s.char.stats = { kebahagiaan: 70, kesehatan: 65, kecerdasan: 72, penampilan: 60 };
  s.char.hidden.stres = 25;
  s.finance.cash = 1000000;

  const before = captureVisualSnapshot(s);

  s.char.age = 10;
  s.char.stats.kecerdasan = 75; // +3 Cerdas (good)
  s.char.hidden.stres = 32;     // +7 Stres (bad because stres is inverted)
  s.finance.cash = 1250000;     // +250k
  s.journal.push({ ageKey: 10, year: 2012, entries: [{ text: 'Naik kelas!', tone: 'good' }, { text: 'Juara kelas!', tone: 'good' }] });

  const after = captureVisualSnapshot(s);
  const delta = computeVisualDeltas(before, after);

  assert.equal(delta.ageAdvanced, true);
  assert.equal(delta.cashDelta, 250000);
  assert.equal(delta.newEntryCount, 2);

  const cerdas = delta.statDeltas.find((d) => d.key === 'cerdas');
  assert.equal(cerdas?.text, '+3 Cerdas');
  assert.equal(cerdas?.isGood, true);

  const stres = delta.statDeltas.find((d) => d.key === 'stres');
  assert.equal(stres?.text, '+7 Stres');
  assert.equal(stres?.isGood, false);
});

test('getTabSlideDirection returns directional slide based on bookmark order', () => {
  assert.equal(getTabSlideDirection('journal', 'school'), 'right');
  assert.equal(getTabSlideDirection('school', 'assets'), 'right');
  assert.equal(getTabSlideDirection('act', 'rel'), 'left');
  assert.equal(getTabSlideDirection('assets', 'journal'), 'left');
  assert.equal(getTabSlideDirection('journal', 'journal'), null);
});

test('createAnimationSession tap-to-skip cancels pending timers and executes all finish callbacks immediately', () => {
  const session = createAnimationSession();
  let timerRan = false;
  let finished = false;

  session.schedule(() => { timerRan = true; }, 5000);
  session.onFinish(() => { finished = true; });

  assert.equal(session.isActive(), true);
  const skipped = session.skipAll();
  assert.equal(skipped, true);
  assert.equal(finished, true);
  assert.equal(timerRan, false);
  assert.equal(session.isActive(), false);
});

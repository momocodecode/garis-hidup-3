import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js';
import { getLifeStageInfo, renderPortraitSvg, classifyJournalMoment } from '../ui/polaroid-portrait.js';
import { doodleIcon } from '../ui/doodle-icons.js';

test('getLifeStageInfo switches cover stage and Sekolah/Karir label accurately across life phases', () => {
  const s = createNewGame({ name: 'Rizky Pratama', gender: 'L', birthYear: 2002, cityId: 'madiun', seed: 101 });

  // Bayi
  s.char.age = 1;
  s.edu.statusAktif = 'belum_sekolah';
  let st = getLifeStageInfo(s);
  assert.equal(st.key, 'bayi');
  assert.equal(st.isSchooling, false);

  // SD
  s.char.age = 8;
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SD/MI';
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'sd');
  assert.equal(st.isSchooling, true);

  // SMP
  s.char.age = 13;
  s.edu.jenjangAktif = 'SMP/MTs';
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'smp');
  assert.equal(st.isSchooling, true);

  // SMA
  s.char.age = 16;
  s.edu.jenjangAktif = 'SMA/MA';
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'sma');
  assert.equal(st.isSchooling, true);

  // Kuliah
  s.char.age = 20;
  s.edu.statusAktif = 'aktif_kuliah';
  s.edu.jenjangAktif = 'S1';
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'kuliah');
  assert.equal(st.isSchooling, true);

  // Dewasa bekerja
  s.char.age = 27;
  s.edu.statusAktif = 'lulus';
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'dewasa');
  assert.equal(st.isSchooling, false);

  // Lansia
  s.char.age = 65;
  st = getLifeStageInfo(s);
  assert.equal(st.key, 'lansia');
  assert.equal(st.isSchooling, false);
});

test('renderPortraitSvg produces flat hand-drawn SVG without gradients and adapts by age/stage', () => {
  const s = createNewGame({ name: 'Aulia Putri', gender: 'P', birthYear: 2002, cityId: 'bandung', seed: 202 });
  s.char.age = 9;
  const sdSvg = renderPortraitSvg(s.char, { stageKey: 'sd' });
  assert.ok(sdSvg.includes('<svg'), 'renders SVG element');
  assert.ok(!sdSvg.includes('linearGradient'), 'contains zero linearGradient');
  assert.ok(!sdSvg.includes('radialGradient'), 'contains zero radialGradient');
  assert.ok(sdSvg.includes('#E0343C'), 'SD uniform renders red tie');

  s.char.age = 65;
  const elderSvg = renderPortraitSvg(s.char, { stageKey: 'lansia' });
  assert.ok(elderSvg.includes('#AEB6C9'), 'elder portrait renders silver hair');
});

test('classifyJournalMoment highlights major milestones with Polaroid or Ink Stamp', () => {
  const birth = classifyJournalMoment({ text: 'Aku lahir sebagai bayi laki-laki bernama Rizky.', tone: 'good' }, 0);
  assert.equal(birth?.kind, 'polaroid');

  const grad = classifyJournalMoment({ text: 'Aku resmi lulus SMA dengan nilai memuaskan!', tone: 'good' }, 18);
  assert.equal(grad?.kind, 'stamp');
  assert.equal(grad?.label, 'LULUS!');

  const champ = classifyJournalMoment({ text: 'Aku meraih medali emas Olimpiade Matematika!', tone: 'good' }, 15);
  assert.equal(champ?.kind, 'stamp');
  assert.equal(champ?.label, 'JUARA!');

  const regular = classifyJournalMoment({ text: 'Aku bermain sepeda santai sore hari.', tone: 'good' }, 10);
  assert.equal(regular, null);
});

test('doodleIcon outputs accessible aria-hidden pen-stroke SVG without emoji', () => {
  const html = doodleIcon('school', 18);
  assert.ok(html.includes('aria-hidden="true"'));
  assert.ok(html.includes('<svg'));
  assert.ok(html.includes('stroke-linecap="round"'));
});

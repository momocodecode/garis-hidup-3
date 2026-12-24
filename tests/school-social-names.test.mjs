import test from 'node:test';
import assert from 'node:assert/strict';

import { SeededRNG } from '../engine/rng.js';
import { createNewGame } from '../engine/state.js';
import {
  pickRandomName, pickGivenName, pickNameProfile, getNameNickname,
  BATAK_MARGAS, FIRST_NAMES_M, FIRST_NAMES_F, LAST_NAMES, NPC_TRAITS
} from '../data/names.js';
import {
  ensureSchoolSocial, enrollInstitution, queueEducationTurnModals,
  generateAutoReportCard, setYearlyFocus, applyReportRemedial,
  resolveReportParentChoice, YEARLY_STUDY_FOCUS
} from '../engine/education-engine.js';

function makeStudentState(opts = {}) {
  const s = createNewGame({
    seed: opts.seed || 20260701,
    gender: opts.gender || 'L',
    birthYear: opts.birthYear || 2010,
    cityId: opts.cityId || 'jakarta',
    religion: opts.religion || 'Islam',
    strata: opts.strata || 'menengah',
    name: opts.name || 'Rizky Pratama'
  });
  s.char.age = opts.age ?? 8;
  s.edu.statusAktif = opts.statusAktif || 'aktif_sekolah';
  s.edu.jenjangAktif = opts.jenjangAktif || 'SD/MI';
  s.edu.kelasAtauSemester = opts.kelas ?? 2;
  s.edu.institusi = opts.institusi || { id: 'sd_neg_1', name: 'SDN 01 Menteng', jenis: 'negeri', isAbroad: false };
  s.edu.region = opts.region || 'DOMESTIC';
  if (opts.region === 'ABROAD') {
    s.edu.country = opts.country || 'Amerika Serikat';
    s.char.country = opts.country || 'Amerika Serikat';
    s.edu.institusi = opts.institusi || {
      id: 'ln_harvard', name: 'Harvard University', jenis: 'ln', isAbroad: true,
      country: 'Amerika Serikat', abroadCity: 'Cambridge, MA'
    };
  }
  return s;
}

test('Generator nama 5-dimensi: kompatibilitas export lama, era lahir, budaya/wilayah, marga Batak, urutan Bali, nickname, dan anti-duplikasi', () => {
  const rng = new SeededRNG(991122);

  // Kompatibilitas export lama
  assert.ok(FIRST_NAMES_M.old.length > 0 && FIRST_NAMES_F.new.length > 0);
  assert.ok(LAST_NAMES.length > 15 && NPC_TRAITS.length > 5);
  const legacyFull = pickRandomName(rng, 'L', 1978);
  const legacyGiven = pickGivenName(rng, 'P', 2012);
  assert.ok(typeof legacyFull === 'string' && legacyFull.length >= 3);
  assert.ok(typeof legacyGiven === 'string' && legacyGiven.length >= 2);

  // Era lahir berbeda
  const oldSet = new Set();
  const newSet = new Set();
  for (let i = 0; i < 40; i++) {
    oldSet.add(pickNameProfile(rng, 'L', 1972, { cityId: 'madiun', religion: 'Islam' }).givenName);
    newSet.add(pickNameProfile(rng, 'L', 2015, { cityId: 'madiun', religion: 'Islam' }).givenName);
  }
  const overlap = [...oldSet].filter((x) => newSet.has(x));
  assert.ok(overlap.length < oldSet.size * 0.5, 'nama era lama dan era baru harus berbeda nyata');

  // Marga Batak diwariskan konsisten dalam 1 keluarga
  const batakDad = pickNameProfile(rng, 'L', 1978, { cityId: 'medan', culture: 'batak', religion: 'Kristen Protestan', familySurname: 'Simanjuntak' });
  const batakChild = pickNameProfile(rng, 'P', 2006, { cityId: 'medan', culture: 'batak', religion: 'Kristen Protestan', familySurname: batakDad.surname });
  assert.ok(batakDad.fullName.includes('Simanjuntak'));
  assert.ok(batakChild.fullName.includes('Simanjuntak'));
  assert.ok(BATAK_MARGAS.includes(batakDad.surname));

  // Bali: urutan lahir + kasta
  const baliFirst = pickNameProfile(rng, 'L', 2005, { cityId: 'denpasar', religion: 'Hindu', culture: 'bali', birthOrder: 0, caste: 'Brahmana' });
  const baliFourth = pickNameProfile(rng, 'P', 2009, { cityId: 'denpasar', religion: 'Hindu', culture: 'bali', birthOrder: 3, caste: 'Sudra' });
  assert.match(baliFirst.fullName, /Ida Bagus\s+(Wayan|Putu|Gede)/);
  assert.match(baliFourth.fullName, /(Ni|Ni Luh)\s+Ketut/);

  // Nickname akrab
  assert.equal(getNameNickname('Rizky Pratama'), 'Iki');
  assert.equal(getNameNickname('Wulandari Kusuma'), 'Wulan');
  assert.equal(getNameNickname('Fadhilah Nur'), 'Dila');

  // Variasi panjang 1/2/3 kata (Jawa era lama bisa 1 kata, era modern ada 3 kata)
  const wordCounts = new Set();
  for (let i = 0; i < 60; i++) {
    const pOld = pickNameProfile(rng, 'L', 1970, { cityId: 'desa_jateng', culture: 'jawa', religion: 'Islam' });
    const pNew = pickNameProfile(rng, 'P', 2016, { cityId: 'bandung', culture: 'sunda', religion: 'Islam' });
    wordCounts.add(pOld.fullName.trim().split(/\s+/).length);
    wordCounts.add(pNew.fullName.trim().split(/\s+/).length);
  }
  assert.ok(wordCounts.has(1) && wordCounts.has(2) && wordCounts.has(3), 'harus ada variasi 1, 2, dan 3 kata');

  // Anti-duplikasi via usedNames
  const used = new Set();
  const names = [];
  for (let i = 0; i < 30; i++) {
    const prof = pickNameProfile(rng, i % 2 === 0 ? 'L' : 'P', 2008, { cityId: 'jakarta', usedNames: used });
    names.push(prof.fullName.toLowerCase());
    assert.ok(prof.nickname && prof.nickname.length >= 2);
  }
  assert.equal(new Set(names).size, names.length, 'tidak boleh ada nama lengkap duplikat');
});

test('Teman sekelas: 8–12 orang tersinkronisasi tunggal di state.npcs, peran kelas, tanpa duplikat, dan upgrade save lama (2 orang)', () => {
  const s = makeStudentState({ cityId: 'jakarta', age: 10, kelas: 4 });
  ensureSchoolSocial(s);

  assert.ok(s.edu.classmates.length >= 8 && s.edu.classmates.length <= 12, `diharapkan 8-12 teman, dapat ${s.edu.classmates.length}`);
  assert.ok(s.edu.classSize >= 28 && s.edu.classSize <= 36, `ukuran kelas negeri harus realistis (28-36), dapat ${s.edu.classSize}`);

  const fullNames = s.edu.classmates.map((c) => c.name.toLowerCase());
  assert.equal(new Set(fullNames).size, fullNames.length, 'tidak boleh ada nama teman sekelas duplikat');

  for (const mate of s.edu.classmates) {
    const matches = s.npcs.filter((n) => n.id === mate.id);
    assert.equal(matches.length, 0, `teman sekelas baru ${mate.name} tidak boleh otomatis masuk state.npcs`);
    assert.equal(mate.group, 'classmates');
    assert.equal(mate.inRelasi, false);
    assert.ok(mate.classRole, 'teman sekelas wajib punya classRole');
    assert.ok(mate.nickname, 'teman sekelas wajib punya nickname');
  }

  // Keragaman agama di Jakarta (tidak mengkloning satu agama saja)
  const relSet = new Set(s.edu.classmates.map((c) => c.religion));
  assert.ok(relSet.size >= 2, 'teman sekelas di kota besar harus punya beragam agama');

  // Simulasi save lama yang hanya punya 2 teman sekelas -> harus otomatis di-upgrade ke 8-12
  const legacy = makeStudentState({ seed: 445566, cityId: 'surabaya' });
  legacy.edu.classmates = [
    { id: 'old_1', name: 'Budi Santoso', role: 'Teman Sekelas', group: 'friends', age: 8, alive: true, closeness: 65, religion: 'Islam' },
    { id: 'old_2', name: 'Sinta Dewi', role: 'Teman Sekelas', group: 'friends', age: 8, alive: true, closeness: 72, religion: 'Hindu' }
  ];
  ensureSchoolSocial(legacy);
  assert.ok(legacy.edu.classmates.length >= 8 && legacy.edu.classmates.length <= 12, 'save lama 2 teman harus naik menjadi 8-12');
  assert.ok(legacy.edu.classmates.some((c) => c.id === 'old_1'));
  assert.ok(legacy.edu.classmates.some((c) => c.id === 'old_2'));
});

test('Teman akrab terbawa saat pindah jenjang dan kuliah LN mencampur teman internasional + PPI', () => {
  const s = makeStudentState({ cityId: 'jakarta', age: 11, kelas: 6 });
  ensureSchoolSocial(s);
  const bff = s.edu.classmates[0];
  bff.closeness = 90;
  bff.group = 'friends';
  bff.inRelasi = true;
  s.npcs.push(bff);
  s.edu.classmates[1].closeness = 82;
  s.edu.classmates[1].group = 'friends';
  s.edu.classmates[1].inRelasi = true;
  s.npcs.push(s.edu.classmates[1]);
  for (let i = 2; i < s.edu.classmates.length; i++) s.edu.classmates[i].closeness = 40;

  const res = enrollInstitution(s, 'SMP', 'smp_jkt_1', null, null, { bypassSelection: true });
  assert.equal(res.ok, true);
  assert.ok(s.edu.classmates.length >= 8 && s.edu.classmates.length <= 12);
  const carried = s.edu.classmates.filter((c) => c.isLegacyFriend);
  assert.ok(carried.length >= 1 && carried.length <= 2, '1-2 teman resmi di state.npcs harus terbawa ke jenjang berikutnya');
  assert.ok(carried.some((c) => c.id === bff.id));

  // Kuliah LN mencampur mahasiswa internasional + 1–2 PPI Indonesia
  const ab = makeStudentState({
    seed: 778899, region: 'ABROAD', country: 'Amerika Serikat',
    statusAktif: 'aktif_kuliah', jenjangAktif: 'S1', age: 19, kelas: 1
  });
  ensureSchoolSocial(ab);
  assert.ok(ab.edu.classmates.length >= 8 && ab.edu.classmates.length <= 12);
  assert.ok(ab.edu.classSize >= 40 && ab.edu.classSize <= 80, 'ukuran kelas kuliah harus 40-80');
  const ppi = ab.edu.classmates.filter((c) => c.role === 'Teman PPI / Indonesia');
  const intl = ab.edu.classmates.filter((c) => c.role === 'Teman Internasional');
  assert.ok(ppi.length >= 1 && ppi.length <= 2, `harus ada 1-2 teman PPI di luar negeri, dapat ${ppi.length}`);
  assert.ok(intl.length >= 6, 'mayoritas teman kuliah LN harus mahasiswa lokal/internasional');
});

test('Rapor Otomatis: kenaikan kelas tanpa kuis, fokus tahunan, ranking, rival, remedial, momen ortu, dan kelulusan tetap pakai kuis', () => {
  const s = makeStudentState({ age: 9, kelas: 3 });
  ensureSchoolSocial(s);
  s.edu.ekskulAktif = [{ id: 'pramuka', name: 'Pramuka', jabatan: 'Anggota', performa: 50, tahunAktif: 1 }];

  // Fokus tahunan valid & berdampak nyata
  assert.equal(YEARLY_STUDY_FOCUS.length, 4);
  const fRes = setYearlyFocus(s, 'kejar_ranking');
  assert.equal(fRes.ok, true);
  assert.equal(s.edu.yearlyFocus, 'kejar_ranking');

  const stressBefore = s.char.hidden.stres;
  s.modalQueue = [];
  queueEducationTurnModals(s);
  assert.equal(s.modalQueue.some((m) => m.type === 'edu_quiz'), false, 'kenaikan kelas non-final tidak boleh memicu edu_quiz');
  assert.equal(s.modalQueue[0]?.type, 'report_card', 'kenaikan kelas harus langsung menerbitkan report_card otomatis');
  assert.ok(s.char.hidden.stres >= stressBefore, 'fokus kejar_ranking harus menaikkan stres');

  const rc = s.modalQueue[0].report;
  assert.equal(rc.isAuto, true);
  assert.ok(rc.rank >= 1 && rc.rank <= rc.classSize);
  assert.ok(rc.rival && rc.rival.name && typeof rc.rival.score === 'number');
  assert.ok(rc.yearlyFocus && rc.yearlyFocus.id === 'kejar_ranking');
  assert.ok(rc.parentMoment && rc.parentMoment.text);
  assert.ok(Array.isArray(rc.badges));
  assert.ok(rc.note && rc.note.length > 10);

  // Uji Remedial saat ada mapel di bawah KKM (< 70)
  const weakRow = rc.rows[0];
  weakRow.score = 60;
  weakRow.remedialDone = false;
  const rem = applyReportRemedial(s, weakRow.name);
  assert.equal(rem.ok, true);
  assert.ok(weakRow.score >= 70 && weakRow.remedialDone === true);

  // Uji Momen Bagi Rapor (nilai anjlok -> 3 pilihan)
  s.char.stats.kecerdasan = 25;
  s.char.hidden.disiplin = 25;
  s.edu.prevSubjectScores = {};
  setYearlyFocus(s, 'santai');
  const lowRc = generateAutoReportCard(s, { examinedGrade: 4 });
  if (lowRc.parentMoment?.needsChoice) {
    assert.equal(lowRc.parentMoment.choices.length, 3);
    const pmRes = resolveReportParentChoice(s, 'honest_improve');
    assert.equal(pmRes.ok, true);
    assert.equal(lowRc.parentMoment.resolved, true);
  }

  // Kelulusan (kelas 6 SD / isFinal) tetap menggunakan kuis interaktif!
  s.edu.kelasAtauSemester = 6;
  s.modalQueue = [];
  queueEducationTurnModals(s);
  assert.equal(s.modalQueue[0]?.type, 'edu_quiz', 'ujian kelulusan akhir harus tetap menggunakan edu_quiz');
  assert.equal(s.modalQueue[0]?.isFinal, true);
});

test('Transkrip Luar Negeri: format GPA, Dean\'s List / Good Standing / Academic Probation, tanpa ranking & tanpa panggilan ortu lokal', () => {
  const s = makeStudentState({
    region: 'ABROAD', country: 'Amerika Serikat',
    statusAktif: 'aktif_kuliah', jenjangAktif: 'S1', age: 20, kelas: 3
  });
  s.char.stats.kecerdasan = 95;
  s.char.hidden.disiplin = 92;
  const rc = generateAutoReportCard(s, { examinedGrade: 3 });

  assert.equal(rc.isTranscript, true);
  assert.equal(rc.rank, null, 'transkrip luar negeri tidak menampilkan ranking kelas lokal');
  assert.equal(rc.parentMoment, null, 'transkrip luar negeri tidak memicu panggilan orang tua lokal');
  assert.ok(rc.gpa && Number(rc.gpa) >= 1.0 && Number(rc.gpa) <= 4.0);
  assert.ok(["Dean's List", 'Good Standing', 'Academic Probation'].includes(rc.standing));
  assert.match(rc.title, /Academic Transcript/i);
});

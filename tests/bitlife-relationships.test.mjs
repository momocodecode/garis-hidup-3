import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { ensureSchoolSocial, enrollInstitution } from '../engine/education-engine.js?v=v13';
import {
  findAnyNpcById,
  performRoleRelAction,
  canAskOutNpc,
  resolveFriendRequest
} from '../engine/relationship-engine.js?v=v13';
import { generateCoworkers, interactCoworker } from '../engine/career-assets-engine.js?v=v13';
import { evaluateRelationshipNeglect, evaluateSocialCircleDynamics } from '../engine/systemic-logic.js?v=v13';

function makeState(overrides = {}) {
  const s = createNewGame({
    name: 'Raka Uji',
    gender: 'L',
    birthYear: overrides.birthYear || 2008,
    cityId: 'jakarta',
    strata: 'menengah',
    religion: 'Islam',
    skinTone: '#e8c4a0',
    hairColor: '#222222',
    hairStyle: 0
  });
  s.char.age = overrides.age ?? 6;
  s.modalQueue = [];
  return s;
}

test('BitLife Relasi 1: Keluarga otomatis di state.npcs; teman sekelas & guru TIDAK otomatis masuk di SD/SMP/SMA/Kuliah', () => {
  const s = makeState({ age: 6 });
  assert.ok(s.npcs.some((n) => n.group === 'parents'), 'Orang tua harus otomatis ada di state.npcs');
  const initialNpcCount = s.npcs.length;

  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SD/MI';
  s.edu.kelasAtauSemester = 1;
  ensureSchoolSocial(s);

  assert.ok(s.edu.classmates.length >= 8, 'Teman sekelas tetap terisi 8-12');
  assert.ok(s.edu.teachers.length >= 2, 'Guru tetap terisi');
  assert.equal(s.npcs.length, initialNpcCount, 'Teman sekelas & guru baru tidak boleh otomatis masuk state.npcs');
  assert.ok(s.edu.classmates.every((c) => c.group === 'classmates' && c.inRelasi === false));
  assert.ok(s.edu.teachers.every((t) => t.group === 'teachers' && t.inRelasi === false));

  // Naik ke SMP/SMA/Kuliah juga tetap tidak membanjiri state.npcs
  for (const [lv, instId, age] of [['SMP', 'smp_jkt_1', 12], ['SMA', 'sma_jkt_8', 15], ['KULIAH', 'pt_ui', 18]]) {
    s.char.age = age;
    s.edu.classmates = [];
    s.edu.teachers = [];
    const r = enrollInstitution(s, lv, instId, null, null, { bypassSelection: true, freeTuition: true });
    assert.equal(r.ok, true);
    assert.equal(s.npcs.length, initialNpcCount, `Masuk ${lv} tidak boleh menambah teman asing ke state.npcs`);
  }
});

test('BitLife Relasi 2: add_friend dari teman sekelas & rekan kantor memakai referensi tunggal dan permanen lintas sekolah/kerja', () => {
  const s = makeState({ age: 15, birthYear: 2005 });
  s.edu.statusAktif = 'aktif_sekolah';
  s.edu.jenjangAktif = 'SMA/MA';
  s.edu.kelasAtauSemester = 10;
  ensureSchoolSocial(s);

  const mate = s.edu.classmates[0];
  mate.closeness = 75;
  mate.trait = 'hangat';
  assert.equal(findAnyNpcById(s, mate.id), mate, 'findAnyNpcById harus menemukan teman sekelas');
  assert.equal(s.npcs.some((n) => n.id === mate.id), false);

  const addRes = performRoleRelAction(s, mate.id, 'add_friend', { forceAccept: true });
  assert.equal(addRes.ok, true);
  assert.equal(addRes.accepted, true);
  const inNpcs = s.npcs.find((n) => n.id === mate.id);
  assert.ok(inNpcs);
  assert.equal(inNpcs, mate, 'Referensi objek state.npcs dan edu.classmates harus tunggal/identik');
  assert.equal(inNpcs.group, 'friends');
  assert.equal(inNpcs.inRelasi, true);

  // Rekan kantor: masuk via interactCoworker befriend (delegasi ke add_friend)
  s.char.age = 24;
  s.career.jobId = 'staf_admin';
  s.career.coworkers = generateCoworkers(s, 'PT Maju Bersama', false);
  const cw = s.career.coworkers.find((x) => !x.isBoss);
  assert.equal(s.npcs.some((n) => n.id === cw.id), false);
  assert.equal(findAnyNpcById(s, cw.id), cw, 'findAnyNpcById harus menemukan rekan kantor');

  cw.closeness = 72;
  cw.trait = 'suportif';
  const cwRes = interactCoworker(s, cw.id, 'befriend');
  // Kalau tidak terkena RNG penolakan, cek referensi tunggal; pastikan minimal lewat forceAccept jika ditolak RNG
  if (!cwRes.ok) {
    s.quotas.npcActionMap = {};
    const cwForce = performRoleRelAction(s, cw.id, 'add_friend', { forceAccept: true });
    assert.equal(cwForce.ok, true);
  }
  const cwInNpcs = s.npcs.find((n) => n.id === cw.id);
  assert.ok(cwInNpcs);
  assert.equal(cwInNpcs, cw, 'Referensi objek rekan kantor di state.npcs dan career.coworkers harus identik');

  // Meski lulus sekolah & resign kerja, keduanya tetap permanen di state.npcs
  s.edu.classmates = [];
  s.career.coworkers = [];
  assert.ok(s.npcs.some((n) => n.id === mate.id));
  assert.ok(s.npcs.some((n) => n.id === cw.id));
});

test('BitLife Relasi 3: ask_out langsung dari teman sekelas (remaja & dewasa) dan rekan kantor masuk sebagai partner', () => {
  // Remaja 16 th -> teman sekelas 16 th
  const teen = makeState({ age: 16, birthYear: 2008 });
  teen.edu.statusAktif = 'aktif_sekolah';
  teen.edu.jenjangAktif = 'SMA/MA';
  teen.edu.kelasAtauSemester = 11;
  ensureSchoolSocial(teen);
  const peer = teen.edu.classmates[0];
  peer.age = 16;
  peer.closeness = 70;
  assert.equal(canAskOutNpc(teen, peer), true);
  const tRes = performRoleRelAction(teen, peer.id, 'ask_out', { forceAccept: true });
  assert.equal(tRes.ok, true);
  const tPartner = teen.npcs.find((n) => n.id === peer.id);
  assert.ok(tPartner);
  assert.equal(tPartner, peer);
  assert.equal(tPartner.group, 'partner');
  assert.equal(tPartner.role, 'Pacar Sekolah');

  // Guru tidak boleh diajak pacaran
  const teacher = teen.edu.teachers[0];
  assert.equal(canAskOutNpc(teen, teacher), false);
  const teachRes = performRoleRelAction(teen, teacher.id, 'ask_out', { forceAccept: true });
  assert.equal(teachRes.ok, false);

  // Dewasa 25 th -> rekan kantor langsung ask_out (dan risiko HRD bila profesionalisme tinggi & closeness rendah)
  const adult = makeState({ age: 25, birthYear: 2000 });
  adult.career.jobId = 'analis';
  adult.career.spKantor = 0;
  adult.career.coworkers = generateCoworkers(adult, 'PT Nusantara', false);
  const cwPro = adult.career.coworkers.find((x) => !x.isBoss);
  cwPro.age = 26;
  cwPro.professionalism = 90;
  cwPro.closeness = 40;
  const hrdRes = performRoleRelAction(adult, cwPro.id, 'ask_out');
  assert.equal(hrdRes.ok, false);
  assert.equal(hrdRes.reportedHrd, true);
  assert.equal(adult.career.spKantor, 1);

  adult.quotas.npcActionMap = {};
  cwPro.closeness = 80;
  const dRes = performRoleRelAction(adult, cwPro.id, 'ask_out', { forceAccept: true });
  assert.equal(dRes.ok, true);
  const aPartner = adult.npcs.find((n) => n.id === cwPro.id);
  assert.equal(aPartner, cwPro);
  assert.equal(aPartner.group, 'partner');
  assert.equal(aPartner.role, 'Pacar');
});

test('BitLife Relasi 4: Maksimal 2 Sahabat tanpa mencopot yang lama, tolak ke-3, dan demote_best_friend membuka slot', () => {
  const s = makeState({ age: 22, birthYear: 2002 });
  const f1 = { id: 'bf_1', name: 'Dina', role: 'Teman', group: 'friends', inRelasi: true, alive: true, closeness: 80, trait: 'hangat' };
  const f2 = { id: 'bf_2', name: 'Tomi', role: 'Teman', group: 'friends', inRelasi: true, alive: true, closeness: 80, trait: 'humoris' };
  const f3 = { id: 'bf_3', name: 'Sari', role: 'Teman', group: 'friends', inRelasi: true, alive: true, closeness: 80, trait: 'suportif' };
  s.npcs.push(f1, f2, f3);

  const r1 = performRoleRelAction(s, f1.id, 'best_friend');
  assert.equal(r1.ok, true);
  assert.equal(f1.isBestFriend, true);

  const r2 = performRoleRelAction(s, f2.id, 'best_friend');
  assert.equal(r2.ok, true);
  assert.equal(f1.isBestFriend, true, 'Sahabat pertama tidak boleh dicopot');
  assert.equal(f2.isBestFriend, true);

  const r3 = performRoleRelAction(s, f3.id, 'best_friend');
  assert.equal(r3.ok, false);
  assert.equal(r3.maxReached, true);
  assert.equal(f1.isBestFriend, true);
  assert.equal(f2.isBestFriend, true);
  assert.equal(Boolean(f3.isBestFriend), false);

  // Turunkan f1 -> lalu f3 bisa jadi Sahabat
  const dem = performRoleRelAction(s, f1.id, 'demote_best_friend');
  assert.equal(dem.ok, true);
  assert.equal(f1.isBestFriend, false);
  assert.equal(f1.role, 'Teman');
  assert.equal(f1.closeness, 78); // 80 + 10 - 12

  s.quotas.npcActionMap = {};
  const r3After = performRoleRelAction(s, f3.id, 'best_friend');
  assert.equal(r3After.ok, true);
  assert.equal(f3.isBestFriend, true);
  assert.equal(s.npcs.filter((n) => n.alive && n.isBestFriend).length, 2);
});

test('BitLife Relasi 5: resolveFriendRequest menerima/menolak undangan organik & neglect mengabaikan kenalan luar Relasi', () => {
  const s = makeState({ age: 20, birthYear: 2004 });
  s.weeklySchedule = { teman: 14, ekskul: 6, belajar_mandiri: 4, les: 0, kursus: 0 };
  const beforeLen = s.npcs.length;

  // Uji beberapa kali agar event friend_request terpicu
  let triggered = false;
  for (let i = 0; i < 20; i++) {
    s.modalQueue = [];
    evaluateSocialCircleDynamics(s);
    if (s.modalQueue.some((m) => m.type === 'friend_request')) {
      triggered = true;
      break;
    }
  }
  assert.equal(triggered, true, 'Teman organik harus muncul sebagai modal friend_request');
  assert.equal(s.npcs.length, beforeLen, 'Teman organik tidak boleh masuk state.npcs sebelum diterima');

  const cand = s.modalQueue.find((m) => m.type === 'friend_request').candidate;
  const noRes = resolveFriendRequest(s, cand, false);
  assert.equal(noRes.accepted, false);
  assert.equal(s.npcs.length, beforeLen);

  const yesRes = resolveFriendRequest(s, cand, true);
  assert.equal(yesRes.accepted, true);
  assert.equal(s.npcs.length, beforeLen + 1);
  assert.ok(s.npcs.some((n) => n.id === cand.id && n.group === 'friends'));

  // Kenalan luar Relasi tidak boleh terkena penalti lupa menyapa
  const ghost = { id: 'g_cls', name: 'Ghost', group: 'classmates', inRelasi: false, alive: true, closeness: 50, lastContactAge: 10 };
  s.npcs.push(ghost);
  evaluateRelationshipNeglect(s);
  assert.equal(ghost.closeness, 50, 'Kenalan non-Relasi tidak boleh terkena decay neglect');
});

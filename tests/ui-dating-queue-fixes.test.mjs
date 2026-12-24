import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createNewGame, createNpc } from '../engine/state.js?v=v13';
import { isValidDatingPair, isBothAdults } from '../engine/rules.js?v=v13';
import { SeededRNG } from '../engine/rng.js?v=v13';
import { performRoleRelAction } from '../engine/relationship-engine.js?v=v13';
import { getActivitySubOptions, runActivityOption } from '../engine/activity-engine.js?v=v13';
import { renderActiveModal, isMandatoryModal, MANDATORY_MODAL_TYPES } from '../ui/modals.js?v=v13';

function makeChar({ age = 15, birthYear = 2005, gender = 'L', name = 'Raka Pratama' } = {}) {
  const s = createNewGame({
    name,
    gender,
    birthYear,
    cityId: 'jakarta',
    strata: 'menengah',
    mode: 'santai',
    religion: 'Islam'
  });
  s.char.age = age;
  return s;
}

test('isValidDatingPair enforces strict peer-only teen (13-17, max 2y gap) and adult-only (18+)', () => {
  const p = (age) => ({ char: { age } });
  const n = (age) => ({ age });

  // Teen valid peers
  assert.equal(isValidDatingPair(p(13), n(13)), true);
  assert.equal(isValidDatingPair(p(13), n(15)), true);
  assert.equal(isValidDatingPair(p(15), n(17)), true);
  assert.equal(isValidDatingPair(p(17), n(15)), true);
  assert.equal(isValidDatingPair(p(17), n(17)), true);

  // Teen invalid gaps & minor-adult pairs
  assert.equal(isValidDatingPair(p(13), n(16)), false);
  assert.equal(isValidDatingPair(p(16), n(13)), false);
  assert.equal(isValidDatingPair(p(15), n(18)), false);
  assert.equal(isValidDatingPair(p(17), n(18)), false);
  assert.equal(isValidDatingPair(p(12), n(13)), false);
  assert.equal(isValidDatingPair(p(13), n(12)), false);

  // Adult valid vs adult-minor blocked
  assert.equal(isValidDatingPair(p(18), n(17)), false);
  assert.equal(isValidDatingPair(p(20), n(17)), false);
  assert.equal(isValidDatingPair(p(18), n(18)), true);
  assert.equal(isValidDatingPair(p(25), n(20)), true);

  // isBothAdults remains strictly 18+
  assert.equal(isBothAdults(p(17), n(17)), false);
  assert.equal(isBothAdults(p(17), n(18)), false);
  assert.equal(isBothAdults(p(18), n(18)), true);
});

test('teen 13-17 can date peer via ask_out and becomes Pacar Sekolah', () => {
  let succeeded = false;
  for (let seed = 1; seed <= 20; seed++) {
    const s = makeChar({ age: 15, birthYear: 2005 });
    const rng = new SeededRNG(seed);
    const peer = createNpc(rng, {
      id: 'peer_15',
      name: 'Salsa Aulia',
      gender: 'P',
      role: 'Teman Sekelas',
      group: 'friends',
      age: 16,
      birthYear: 2004,
      closeness: 90
    });
    s.npcs.push(peer);
    s.meta.rngSeed = seed * 1009;
    const res = performRoleRelAction(s, peer.id, 'ask_out');
    if (res.ok) {
      assert.equal(peer.group, 'partner');
      assert.equal(peer.role, 'Pacar Sekolah');
      succeeded = true;
      break;
    }
  }
  assert.equal(succeeded, true, 'expected ask_out with peer to succeed on at least one seed');
});

test('teen cannot date 18+ adult, cannot date >2y teen gap, and adult cannot date minor', () => {
  // Teen 15 -> Adult 18
  {
    const s = makeChar({ age: 15, birthYear: 2005 });
    const adult = createNpc(new SeededRNG(1), {
      id: 'adult_18', name: 'Dewi', gender: 'P', role: 'Teman', group: 'friends', age: 18, closeness: 95
    });
    s.npcs.push(adult);
    const res = performRoleRelAction(s, adult.id, 'ask_out');
    assert.equal(res.ok, false);
    assert.equal(adult.group, 'friends');
  }

  // Adult 20 -> Minor 17
  {
    const s = makeChar({ age: 20, birthYear: 2000 });
    const minor = createNpc(new SeededRNG(2), {
      id: 'minor_17', name: 'Lala', gender: 'P', role: 'Teman', group: 'friends', age: 17, closeness: 95
    });
    s.npcs.push(minor);
    const res = performRoleRelAction(s, minor.id, 'ask_out');
    assert.equal(res.ok, false);
    assert.equal(minor.group, 'friends');
  }

  // Teen 13 -> Teen 16 (gap 3 > 2)
  {
    const s = makeChar({ age: 13, birthYear: 2007 });
    const olderTeen = createNpc(new SeededRNG(3), {
      id: 'teen_16', name: 'Citra', gender: 'P', role: 'Teman', group: 'friends', age: 16, closeness: 95
    });
    s.npcs.push(olderTeen);
    const res = performRoleRelAction(s, olderTeen.id, 'ask_out');
    assert.equal(res.ok, false);
    assert.equal(olderTeen.group, 'friends');
  }
});

test('adult-only romantic actions and activities stay strictly locked under 18', () => {
  const s = makeChar({ age: 16, birthYear: 2004 });
  const peer = createNpc(new SeededRNG(4), {
    id: 'peer_partner', name: 'Nadia', gender: 'P', role: 'Pacar Sekolah', group: 'partner', age: 16, closeness: 95
  });
  s.npcs.push(peer);

  for (const act of ['make_love', 'propose', 'wedding', 'elope', 'minta_restu']) {
    const res = performRoleRelAction(s, peer.id, act);
    assert.equal(res.ok, false, `expected ${act} to be locked under 18`);
  }

  // Sub-options in love activity
  const opts = getActivitySubOptions(s, 'love');
  const byId = Object.fromEntries(opts.map((o) => [o.id, o]));
  assert.equal(Boolean(byId.cari_pacar.locked), false);
  assert.equal(byId.taaruf.locked, true);
  assert.equal(byId.dating_app.locked, true);
  assert.equal(byId.hookup.locked, true);

  // Direct execution guards in runActivityOption
  for (const blockedOpt of ['taaruf', 'dating_app', 'hookup']) {
    const res = runActivityOption(s, 'love', blockedOpt);
    assert.equal(res.ok, false, `expected love:${blockedOpt} to fail under 18`);
  }

  // cari_pacar works for teen without partner and creates a valid peer
  const s2 = makeChar({ age: 15, birthYear: 2005 });
  const resTeen = runActivityOption(s2, 'love', 'cari_pacar');
  assert.equal(resTeen.ok, true);
  const partner = s2.npcs.find((n) => n.group === 'partner');
  assert.ok(partner);
  assert.equal(partner.role, 'Pacar Sekolah');
  assert.ok(partner.age >= 13 && partner.age <= 17);
  assert.ok(Math.abs(partner.age - 15) <= 2);
});

test('closeQueued ReferenceError is fixed and 2 consecutive plan_selection_result offers pop cleanly', () => {
  const modalsSrc = fs.readFileSync('ui/modals.js', 'utf8');
  assert.equal(modalsSrc.includes('closeQueued('), false, 'closeQueued() must no longer appear in ui/modals.js');

  for (const t of ['plan_selection_result', 'edu_quiz', 'ktp_mandatory', 'tuition_arrears', 'abroad_grad_decision', 'death_summary']) {
    assert.equal(MANDATORY_MODAL_TYPES.has(t), true, `${t} should be mandatory`);
  }
  assert.equal(isMandatoryModal({ type: 'profile_char' }, { modalQueue: [] }, true), false);
  assert.equal(isMandatoryModal({ type: 'plan_selection_result' }, { modalQueue: [] }, false), true);

  // Fake minimal DOM to execute renderActiveModal on 2 consecutive queued selection results
  const listeners = new Map();
  const makeNode = () => ({
    children: [],
    content: { firstElementChild: null },
    className: '',
    innerHTML: '',
    style: {},
    dataset: {},
    setAttribute() {},
    addEventListener() {},
    appendChild() {},
    prepend() {},
    insertBefore() {},
    classList: { add() {}, remove() {}, toggle() {} },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  });

  const fakeRoot = {
    innerHTML: '',
    children: [{}],
    querySelector(sel) {
      return {
        ...makeNode(),
        addEventListener(evt, fn) {
          listeners.set(`${sel}:${evt}`, fn);
        }
      };
    },
    querySelectorAll() { return []; }
  };

  const s = makeChar({ age: 18, birthYear: 2005 });
  s.modalQueue = [
    { type: 'plan_selection_result', planId: 'ptn_snbp_kip', title: 'SNBP / KIP Kuliah', passed: true, chancePct: 82, canAcceptOffer: true, reqs: [] },
    { type: 'plan_selection_result', planId: 's1_luar_negeri_global', title: 'NUS / Oxford', passed: true, chancePct: 75, canAcceptOffer: true, reqs: [] }
  ];

  let refreshCount = 0;
  let saveCount = 0;
  const ctx = {
    tempModal: null,
    modalStack: [],
    save() { saveCount += 1; },
    refresh() {
      refreshCount += 1;
      renderActiveModal(fakeRoot, s, ctx);
    },
    showActionOutcome() {
      renderActiveModal(fakeRoot, s, ctx);
    }
  };

  const prevDocument = globalThis.document;
  globalThis.document = {
    querySelector() { return null; },
    createElement() { return makeNode(); }
  };

  try {
    renderActiveModal(fakeRoot, s, ctx);
    assert.match(fakeRoot.innerHTML, /SNBP \/ KIP Kuliah/);

    // Click "Nanti Dulu (Simpan Tawaran)" on first offer -> second offer appears without error
    const closeFirst = listeners.get('#plan-res-close:click');
    assert.equal(typeof closeFirst, 'function');
    closeFirst();

    assert.equal(s.modalQueue.length, 1);
    assert.equal(s.modalQueue[0].title, 'NUS / Oxford');
    assert.match(fakeRoot.innerHTML, /NUS \/ Oxford/);
    assert.equal(saveCount, 1);
    assert.equal(refreshCount, 1);

    // Close second offer -> queue empty
    const closeSecond = listeners.get('#plan-res-close:click');
    assert.equal(typeof closeSecond, 'function');
    closeSecond();
    assert.equal(s.modalQueue.length, 0);
    assert.equal(saveCount, 2);
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test('journal paper line alignment token, floating Back button, and history stack wiring exist', () => {
  const tokensCss = fs.readFileSync('styles/tokens.css', 'utf8');
  const albumCss = fs.readFileSync('styles/album.css', 'utf8');
  const appJs = fs.readFileSync('ui/app.js', 'utf8');

  assert.match(tokensCss, /--paper-line-h:\s*calc\(30px \* var\(--text-scale,\s*1\)\)/);
  assert.match(albumCss, /\.album-page\.tab-journal[\s\S]*repeating-linear-gradient[\s\S]*var\(--paper-line-h\)/);
  assert.match(albumCss, /background-attachment:\s*local/);
  assert.match(albumCss, /\.floating-back-btn\s*\{/);

  assert.match(appJs, /modalStack:\s*\[\]/);
  assert.match(appJs, /viewHistory:\s*\[\]/);
  assert.match(appJs, /goBack\(\)/);
  assert.match(appJs, /closeAllModals\(\)/);
  assert.match(appJs, /btn-floating-back/);
});

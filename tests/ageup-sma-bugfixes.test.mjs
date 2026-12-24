import test from 'node:test';
import assert from 'node:assert/strict';

import { createNewGame } from '../engine/state.js?v=v13';
import { advanceTurn } from '../engine/time-loop.js?v=v13';
import { enrollInstitution, getSchoolsForLevel, resolveQuizResult } from '../engine/education-engine.js?v=v13';
import { acceptPlanSelectionOffer, ensurePlansState, needsSmaGraduationForOffer } from '../engine/future-plans-engine.js?v=v13';
import { renderActiveModal } from '../ui/modals.js?v=v13';

function makeFakeDomEnv() {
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

  const prevDocument = globalThis.document;
  globalThis.document = {
    querySelector() { return null; },
    createElement() { return makeNode(); }
  };

  return {
    fakeRoot,
    listeners,
    restore() {
      if (prevDocument === undefined) delete globalThis.document;
      else globalThis.document = prevDocument;
    }
  };
}

function makeSmaGrade12State({ age = 17, birthYear = 2005 } = {}) {
  const s = createNewGame({
    name: 'Bima Saputra',
    gender: 'L',
    birthYear,
    cityId: 'jakarta',
    strata: 'menengah',
    mode: 'santai',
    religion: 'Islam'
  });
  s.char.age = age;
  s.char.stats.kecerdasan = 92;
  s.char.stats.kesehatan = 90;
  s.char.stats.kebahagiaan = 85;
  s.char.languages.inggris = 85;
  s.char.languages.jepang = 80;
  s.edu.ijazahList = ['SD/MI', 'SMP/MTs'];
  s.edu.ijazahTertinggi = 'SMP';
  const smaList = getSchoolsForLevel('SMA', birthYear + age, 'jakarta');
  assert.ok(smaList.length > 0, 'expected SMA schools in Jakarta');
  const res = enrollInstitution(s, 'SMA', smaList[0].id, null, null, { bypassSelection: true });
  assert.equal(res.ok, true);
  s.edu.kelasAtauSemester = 12;
  s.edu.nilaiRapor = 90;
  s.edu.reportHistory = {
    'SMA:10': { level: 'SMA/MA', gradeLabel: 'Kelas 10', avg: 88, slotKey: 'SMA:10' },
    'SMA:11': { level: 'SMA/MA', gradeLabel: 'Kelas 11', avg: 90, slotKey: 'SMA:11' }
  };
  return s;
}

test('closeQueue buttons (#to-ok, #fr-accept, #sch-done) refresh even when browser passes PointerEvent', () => {
  const cases = [
    {
      label: 'turn_outcomes (#to-ok)',
      selector: '#to-ok:click',
      modal: {
        type: 'turn_outcomes',
        year: 2023,
        age: 18,
        outcomes: [{ title: 'Keputusan Lama', text: 'Berdampak positif.', tone: 'good' }],
        scenario: null
      }
    },
    {
      label: 'fired_modal (#fr-accept)',
      selector: '#fr-accept:click',
      modal: {
        type: 'fired_modal',
        oldJob: { company: 'PT Maju', title: 'Staf' },
        reason: 'efisiensi'
      }
    },
    {
      label: 'story_event result (#sch-done)',
      selector: '#sch-done:click',
      modal: {
        type: 'story_event',
        eventId: 'proc_keluarga_waktu',
        _phase: 'result',
        _res: { story: 'Hasil cerita selesai.', deltas: [] }
      }
    }
  ];

  for (const c of cases) {
    const dom = makeFakeDomEnv();
    try {
      const s = makeSmaGrade12State({ age: 18 });
      s.modalQueue = [c.modal];
      let saveCount = 0;
      let refreshCount = 0;
      const ctx = {
        tempModal: null,
        modalStack: [],
        save() { saveCount += 1; },
        refresh() { refreshCount += 1; },
        showActionOutcome() {}
      };
      renderActiveModal(dom.fakeRoot, s, ctx);
      const handler = dom.listeners.get(c.selector);
      assert.equal(typeof handler, 'function', `${c.label} should bind click handler`);

      // Simulate browser PointerEvent passed as first argument
      handler({ type: 'click', target: { id: c.selector }, isTrusted: true });

      assert.equal(s.modalQueue.length, 0, `${c.label} should shift modalQueue`);
      assert.equal(saveCount, 1, `${c.label} should save state`);
      assert.equal(refreshCount, 1, `${c.label} MUST call ctx.refresh() despite PointerEvent arg`);
    } finally {
      dom.restore();
    }
  }
});

test('age 18 advanceTurn queues SMA Kelas 12 final exam before plan_selection_result', () => {
  const s = makeSmaGrade12State({ age: 17, birthYear: 2005 });
  ensurePlansState(s);
  s.plans.registrations.ptn_snbp_kip = {
    status: 'registered',
    registeredAge: 17,
    registeredYear: 2022,
    selectionAge: 18,
    selectionYear: 2023
  };
  s.modalQueue = [];

  advanceTurn(s);
  assert.equal(s.char.age, 18);

  const eduQuizIdx = s.modalQueue.findIndex((m) => m.type === 'edu_quiz' && m.isFinal);
  const planResIdx = s.modalQueue.findIndex((m) => m.type === 'plan_selection_result' && m.planId === 'ptn_snbp_kip');
  assert.ok(eduQuizIdx >= 0, 'expected SMA Kelas 12 final exam (edu_quiz) to be queued at age 18');
  assert.ok(planResIdx >= 0, 'expected plan_selection_result to be queued at age 18');
  assert.ok(eduQuizIdx < planResIdx, 'edu_quiz (Kelas 12 final exam) must appear BEFORE plan_selection_result');
});

test('college plan offer blocks premature enrollment before SMA graduation and works cleanly after passing Kelas 12 exam', () => {
  const s = makeSmaGrade12State({ age: 18, birthYear: 2005 });
  ensurePlansState(s);
  s.plans.registrations.s1_luar_negeri_mext = {
    status: 'passed',
    registeredAge: 17,
    selectionAge: 18,
    resolvedAge: 18,
    accepted: false
  };

  // Before graduating SMA: guarded in engine and UI
  assert.equal(needsSmaGraduationForOffer(s, 's1_luar_negeri_mext'), true);
  const premature = acceptPlanSelectionOffer(s, 's1_luar_negeri_mext');
  assert.equal(premature.ok, false);
  assert.equal(premature.pendingGraduation, true);
  assert.equal(s.edu.statusAktif, 'aktif_sekolah');
  assert.equal(s.edu.kelasAtauSemester, 12);
  assert.equal(s.plans.registrations.s1_luar_negeri_mext.accepted, false);

  const dom = makeFakeDomEnv();
  try {
    s.modalQueue = [{
      type: 'plan_selection_result',
      planId: 's1_luar_negeri_mext',
      title: 'Beasiswa MEXT Jepang (S1)',
      passed: true,
      chancePct: 86,
      isCollegeOffer: true,
      canAcceptOffer: true,
      reqs: []
    }];
    renderActiveModal(dom.fakeRoot, s, { tempModal: null, modalStack: [], save() {}, refresh() {}, showActionOutcome() {} });
    assert.equal(dom.fakeRoot.innerHTML.includes('id="plan-res-accept"'), false, 'must hide accept button before SMA graduation');
    assert.match(dom.fakeRoot.innerHTML, /Mengerti \(Simpan Tawaran\)/);
  } finally {
    dom.restore();
  }

  // Pass SMA Kelas 12 final exam -> creates Kelas 12 report card & sets ijazahTertinggi = SMA
  s.modalQueue = [];
  resolveQuizResult(s, true, 10, 10, { Matematika: { right: 5, wrong: 0, total: 5 }, Bahasa: { right: 5, wrong: 0, total: 5 } });
  assert.equal(s.edu.ijazahTertinggi, 'SMA');
  assert.ok(Object.keys(s.edu.reportHistory).some((k) => k.includes('12')), 'Kelas 12 report card must exist');
  assert.ok(s.modalQueue.some((m) => m.type === 'edu_transition' && m.nextLevel === 'KULIAH'), 'edu_transition(KULIAH) should be queued after passing SMA');

  // Now accepting MEXT offer succeeds, sets full scholarship metadata, clears stale edu_transition(KULIAH), and blocks double-accept
  assert.equal(needsSmaGraduationForOffer(s, 's1_luar_negeri_mext'), false);
  const accepted = acceptPlanSelectionOffer(s, 's1_luar_negeri_mext');
  assert.equal(accepted.ok, true);
  assert.equal(s.edu.statusAktif, 'aktif_kuliah');
  assert.equal(s.edu.kelasAtauSemester, 1);
  assert.equal(s.edu.beasiswa.aktif, true);
  assert.equal(s.edu.beasiswa.validLevel, 'KULIAH');
  assert.equal(s.edu.beasiswa.domesticOnly, false);
  assert.equal(s.edu.beasiswa.fundingType, 'beasiswa_ln');
  assert.equal(s.edu.fundingType, 'beasiswa_ln');
  assert.ok((s.edu.livingAllowanceYearly || 0) > 0, 'abroad full scholarship should include livingAllowanceYearly');
  assert.equal(s.modalQueue.some((m) => m.type === 'edu_transition' && m.nextLevel === 'KULIAH'), false, 'stale edu_transition(KULIAH) must be removed');

  const doubleAccept = acceptPlanSelectionOffer(s, 's1_luar_negeri_mext');
  assert.equal(doubleAccept.ok, false);
});

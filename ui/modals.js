import { SCHOOLS_SMP, SCHOOLS_SMA, UNIVERSITIES, MAJORS, getAllowedMajorsForUniversity } from '../data/education-data.js?v=v13';
import { RELIGIONS, eraCost, rp, rpFull, getCity } from '../data/eras.js?v=v13';
import { SKIN_TONES, HAIR_COLORS, HAIR_STYLES, HEADGEARS } from '../data/names.js?v=v13';
import { GIFT_CATALOG, MOVIE_GENRES, PARENT_DEALS, GIVE_MONEY_PRESETS, ASSAULT_MOVES, ASSAULT_TARGETS } from '../data/relationships-data.js?v=v13';
import { BABY_ACTIONS, TODDLER_ACTIONS, BOOK_CATALOG } from '../data/activities-data.js?v=v13';
import { currentYear, getParents, applyStatDelta, isValidDatingPair } from '../engine/rules.js?v=v13';
import {
  resolveQuizResult, enrollInstitution, startGapYear, talentLabel, completeStudyMiniGame,
  getReportSlotsForState, getSchoolsForLevel, evaluateSchoolAdmission
} from '../engine/education-engine.js?v=v13';
import { SCHOOL_SELECTION_CONSTANTS } from '../data/career-edu-config.js?v=v13';
import { LES_CATALOG } from '../data/education-data.js?v=v13';
import {
  performBabyOrToddlerAction, performUniversalRelAction, performRoleRelAction,
  requestNpcFinanceAccess, getNpcInteractionMenu, findAnyNpcById, isNpcInRelasi,
  canAskOutNpc, resolveFriendRequest
} from '../engine/relationship-engine.js?v=v13';
import { getSkillLevel, JOGGING_PACES, JOGGING_DURATIONS, MARTIAL_ARTS, getMartialBelt, INSTRUMENTS_24, COOKING_LESSONS } from '../data/skills-data.js?v=v13';
import { addLog, findLogById } from '../engine/journal.js?v=v13';
import { getStoryEventView, resolveStoryChoice } from '../engine/events-engine.js?v=v13';
import { SIM_GOLONGAN } from '../data/sim-data.js?v=v13';
import { ensureLicenseState, getSimEligibility, issueKtp, startSimExam, completeSimExam, setLivingArrangement } from '../engine/license-engine.js?v=v13';
import { renderOlympiadModal, stopOlympiadLoops } from './olympiad-games.js?v=v13';
import { renderAssetsModal } from './assets-modals.js?v=v13';
import { renderAbroadTuitionModal } from './abroad-tuition-modals.js?v=v13';
import { renderReportCardModal } from './report-card-modal.js?v=v13';
import { renderGradStudyModal } from './grad-study-modal.js?v=v13';
import {
  renderRegionFilterChipsHtml, filterEmigrationOptionsByRegion,
  renderEmigrationOptionSubtitle, getRegionTabForSchool
} from './abroad-emigration-ui.js?v=v13';
import { getIqProfile, generateLogicHint } from '../engine/quiz-assist.js?v=v13';
import { getTraitMetaByLabel, ensureCausalState } from '../engine/causal-engine.js?v=v13';
import { getYearsSinceContact } from '../engine/systemic-logic.js?v=v13';
import {
  getWeeklySummary, getMaxAllowedForActivity, previewActivityEffect, setScheduleHours, resolveStressCrisis
} from '../engine/schedule-engine.js?v=v13';
import {
  enrollLesProgram, getSkillTierLabel
} from '../engine/les-engine.js?v=v13';
import {
  addIncome, spendMoney, listLedgerYears, getYearBreakdown,
  getAllTimeBreakdown, getFinanceSnapshot, getYearlyTrend,
  payAutoDebt, isLivingWithParents, ensureFinanceState
} from '../engine/finance-engine.js?v=v13';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, getLifestyleById } from '../data/finance-data.js?v=v13';
import {
  MUSIC_ITEMS, MARTIAL_LES_ITEMS, COOKING_LES_ITEMS, SENI_ITEMS, KETERAMPILAN_ITEMS, SPORT_CLUB_ITEMS
} from '../data/les-data.js?v=v13';
import { getParentsMonthlyIncome, PURCHASE_CONSTANTS, defyParentPurchase } from '../engine/funding.js?v=v13';
import { getLifestyleWarnings } from '../engine/lifestyle-decay.js?v=v13';
import { startReadingBook, completeBookQuiz, runActivityOption, runJoggingSession, runInstrumentSession } from '../engine/activity-engine.js?v=v13';
import { finalizeJobApplication, resolvePromotionQuiz, interactCoworker, begJobBack, runFreelanceGig, applyPartTimeJob, quitPartTimeJob } from '../engine/career-assets-engine.js?v=v13';
import { FREELANCE_GIGS, TEEN_JOBS } from '../data/career-assets-data.js?v=v13';
import { snapshotMetrics, computeDeltaList } from '../engine/rules.js?v=v13';
import { triggerDeath } from '../engine/time-loop.js?v=v13';
import { clamp, getRng } from '../engine/rng.js?v=v13';
import { listSlots, getCemetery, deleteSlot } from '../engine/storage.js?v=v13';
import { drawPixelAvatar } from './pixel-avatar.js?v=v13';
import { pxIcon, iconFor } from './pixel-icons.js?v=v13';
import { ACTIVITIES_32, ACTIVITY_CATEGORIES } from '../data/activities-data.js?v=v13';
import { getActivitySubOptions } from '../engine/activity-engine.js?v=v13';
import { LES_CATEGORIES, LES_CONSTANTS } from '../data/les-data.js?v=v13';
import { getAvailableItemsInCategory, getHighestMedalTier, medalTierLabel, practiceLesSkill } from '../engine/les-engine.js?v=v13';
import { SCHEDULE_CATEGORIES } from '../data/schedule-data.js?v=v13';
import { getActivitiesInCategory } from '../engine/schedule-engine.js?v=v13';
import { acceptPlanSelectionOffer, needsSmaGraduationForOffer } from '../engine/future-plans-engine.js?v=v13';
import { resolveAgeUpChoice, PHASE_LABELS } from '../engine/phase-events-engine.js?v=v15';
import { loadSettings } from '../engine/settings-engine.js?v=v15';
import { renderEventSketchSvg, EVENT_CATEGORY_META } from './event-illustrations.js?v=v15';
import { enhanceModalWithStickyBar } from './sticky-bar.js?v=v15';
import { renderProfileModal } from './profile-modal.js?v=v15';
import { renderSettingsAndMenuModal } from './settings-modal.js?v=v15';
import { playGood, playBad, playStamp, playPageFlip } from './sound-engine.js?v=v15';

const SIM_QUESTIONS = [
  { q: 'Rambu lingkaran merah dengan garis putih mendatar di tengah berarti...', opts: ['Dilarang masuk', 'Boleh parkir', 'Jalan searah', 'Wajib belok kanan'], a: 0 },
  { q: 'Saat lampu lalu lintas menyala kuning, pengendara wajib...', opts: ['Menambah kecepatan', 'Bersiap berhenti dengan aman', 'Membunyikan klakson terus', 'Berbelok kiri langsung'], a: 1 },
  { q: 'Helm berstandar SNI wajib digunakan oleh...', opts: ['Pengendara saja', 'Penumpang saja', 'Pengendara dan penumpang', 'Hanya di jalan tol'], a: 2 }
];

let activeQuizTimer = null;
function stopQuizTimer() {
  if (activeQuizTimer) {
    clearInterval(activeQuizTimer);
    activeQuizTimer = null;
  }
}

function initQuizAssistState(modal, state) {
  const iqProf = getIqProfile(state?.char?.iq);
  if (modal._hintUsedCount === undefined) modal._hintUsedCount = 0;
  if (modal._hintOpenFor === undefined) modal._hintOpenFor = -1;
  return iqProf;
}

function renderQuizAssistHtml(modal, state, q, contextLabel = '') {
  const iqProf = initQuizAssistState(modal, state);
  const idx = modal._idx || 0;
  const remainingQuota = Math.max(0, iqProf.hintQuota - (modal._hintUsedCount || 0));
  const showHintBox = iqProf.hintMode === 'auto' || modal._hintOpenFor === idx;
  const hintText = showHintBox ? generateLogicHint(q, contextLabel) : '';
  const canOpenHint = !showHintBox && (iqProf.hintMode === 'manual_all' || (iqProf.hintMode === 'manual_limited' && remainingQuota > 0));

  return `
    <div class="quiz-timer-wrap">
      <div class="quiz-timer-meta">
        <span>IQ ${iqProf.iq} (${iqProf.label}) · <strong id="qz-time-txt">${iqProf.timeSec} dtk</strong></span>
        <span id="qz-time-state">Tenang</span>
      </div>
      <div class="quiz-timer-bar"><div class="quiz-timer-fill" id="qz-time-fill" style="width:100%;"></div></div>
    </div>
    ${showHintBox ? `
      <div class="quiz-hint-box"><strong>Petunjuk logika:</strong> ${hintText}</div>
    ` : canOpenHint ? `
      <div style="margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <button class="btn-sec" id="qz-hint-btn" style="padding:5px 10px;font-size:11.5px;">Buka Petunjuk Logika${iqProf.hintMode === 'manual_limited' ? ` (${remainingQuota} sisa)` : ''}</button>
      </div>
    ` : iqProf.hintMode === 'none' ? `
      <div class="quiz-hint-muted">IQ standar — selesaikan dengan penalaran sendiri tanpa petunjuk tambahan.</div>
    ` : ''}`;
}

function mountQuizAssist(root, modal, state, onTimeout) {
  stopQuizTimer();
  const iqProf = initQuizAssistState(modal, state);
  const totalSec = iqProf.timeSec;
  let leftSec = totalSec;

  const txtEl = root.querySelector('#qz-time-txt');
  const stEl = root.querySelector('#qz-time-state');
  const fillEl = root.querySelector('#qz-time-fill');
  const hintBtn = root.querySelector('#qz-hint-btn');

  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      modal._hintUsedCount = (modal._hintUsedCount || 0) + 1;
      modal._hintOpenFor = modal._idx || 0;
      const parent = hintBtn.parentElement;
      const qObj = modal._currentQObj || null;
      if (parent && qObj) {
        parent.outerHTML = `<div class="quiz-hint-box"><strong>Petunjuk logika:</strong> ${generateLogicHint(qObj, modal._hintCtx || '')}</div>`;
      }
    });
  }

  activeQuizTimer = setInterval(() => {
    leftSec = Math.max(0, leftSec - 1);
    const pct = (leftSec / Math.max(1, totalSec)) * 100;
    if (txtEl) txtEl.textContent = `${leftSec} dtk`;
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.classList.toggle('is-warn', pct <= 50 && pct > 25);
      fillEl.classList.toggle('is-urgent', pct <= 25);
    }
    if (stEl) {
      stEl.textContent = pct <= 25 ? 'Hampir habis' : pct <= 50 ? 'Segera' : 'Tenang';
    }
    if (leftSec <= 0) {
      stopQuizTimer();
      onTimeout();
    }
  }, 1000);
}

export const MANDATORY_MODAL_TYPES = new Set([
  'edu_quiz',
  'ktp_mandatory',
  'tuition_arrears',
  'abroad_grad_decision',
  'death_summary',
  'plan_selection_result',
  'age_up_diary',
  'story_event',
  'choice_event',
  'pre_turn_questions',
  'turn_outcomes',
  'stress_crisis',
  'fired_modal',
  'sim_exam_modal',
  'job_interview',
  'promo_quiz',
  'minigame_study',
  'minigame_book_quiz',
  'minigame_memory',
  'minigame_sim',
  'minigame_judol',
  'olympiad_game',
  'olympiad_result'
]);

export function isMandatoryModal(modal, state, isTempModal = false) {
  if (!modal) return false;
  if (MANDATORY_MODAL_TYPES.has(modal.type)) return true;
  if (!isTempModal && state?.modalQueue?.length > 0 && state.modalQueue[0] === modal && modal.closable !== true) {
    return true;
  }
  return false;
}

function wireUniversalBackdropClose(root, state, ctx) {
  if (!root) return;
  const isTemp = Boolean(ctx?.tempModal);
  const modal = ctx?.tempModal || state?.modalQueue?.[0] || null;
  if (!modal || isMandatoryModal(modal, state, isTemp)) return;
  const bd = root.querySelector('.modal-backdrop');
  if (!bd || bd.dataset.bdWired === '1') return;
  bd.dataset.bdWired = '1';
  bd.addEventListener('click', (e) => {
    if (e.target !== bd) return;
    stopQuizTimer();
    if (typeof ctx.closeAllModals === 'function') {
      ctx.closeAllModals();
    } else {
      ctx.tempModal = null;
      if (ctx.renderModalOnly) ctx.renderModalOnly();
      else ctx.refresh?.();
    }
  });
}

export function renderActiveModal(root, state, ctx) {
  renderActiveModalBody(root, state, ctx);
  if (root && root.children.length > 0 && state?.char) {
    wireUniversalBackdropClose(root, state, ctx);
    enhanceModalWithStickyBar(root, state);
  }
}

function renderActiveModalBody(root, state, ctx) {
  stopOlympiadLoops();
  stopQuizTimer();
  const modal = ctx.tempModal || state?.modalQueue?.[0] || null;
  if (!modal) {
    root.innerHTML = '';
    return;
  }
  if (modal.type === 'olympiad_game' || modal.type === 'olympiad_result') {
    if (renderOlympiadModal(root, state, modal, ctx)) return;
  }

  const closeTemp = () => {
    stopQuizTimer();
    ctx.tempModal = null;
    if (Array.isArray(ctx.modalStack)) ctx.modalStack = [];
    ctx.renderModalOnly ? ctx.renderModalOnly() : ctx.refresh();
  };
  const closeTempAndRefresh = () => {
    stopQuizTimer();
    ctx.tempModal = null;
    if (Array.isArray(ctx.modalStack)) ctx.modalStack = [];
    ctx.refresh();
  };
  const goBack = () => {
    stopQuizTimer();
    if (typeof ctx.goBack === 'function' && ctx.modalStack?.length > 0) {
      ctx.goBack();
      return;
    }
    if (modal._backModal) {
      ctx.tempModal = modal._backModal;
      ctx.renderModalOnly ? ctx.renderModalOnly() : ctx.refresh();
    } else {
      closeTemp();
    }
  };
  const closeQueue = (silent = false) => {
    stopQuizTimer();
    if (ctx.tempModal) ctx.tempModal = null;
    else if (state && state.modalQueue.length) state.modalQueue.shift();
    if (Array.isArray(ctx.modalStack)) ctx.modalStack = [];
    ctx.save();
    if (silent !== true) ctx.refresh();
  };

  if (renderAssetsModal(root, modal, state, ctx, { closeTemp, closeTempAndRefresh, goBack, closeQueue })) {
    return;
  }

  // ===== KONFIRMASI SEBELUM +1 TAHUN (BILA AKTIF DI PENGATURAN) =====
  if (modal.type === 'confirm_age_up') {
    const nextAge = (state.char?.age || 0) + 1;
    const nextYear = currentYear(state) + 1;
    root.innerHTML = `
      <div class="modal-backdrop" id="cage-bd">
        <div class="diary-modal-card anim-diary-in">
          <div class="diary-modal-margin">
            <div class="diary-modal-top">
              <span class="diary-phase-tag">Konfirmasi +1 Tahun</span>
              <span class="ink-stamp">UMUR ${nextAge} TH</span>
            </div>
            <h2 class="diary-modal-title">Lanjut ke Tahun ${nextYear}?</h2>
            <p class="diary-modal-prompt">Halaman buku harian akan dibuka untuk umur ${nextAge} tahun. Kamu masih bisa membatalkan bila ingin melakukan aktivitas atau belanja dulu.</p>
            <div class="diary-choices-stack">
              <button class="diary-choice-btn is-primary" id="cage-yes">
                <span class="diary-choice-lbl">Ya, Lanjut +1 Tahun</span>
                <span class="diary-choice-hint">Buka 1–3 kejadian tahun baru</span>
              </button>
              <button class="diary-choice-btn" id="cage-no">
                <span class="diary-choice-lbl">Nanti Dulu, Kembali ke Buku</span>
              </button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#cage-yes').addEventListener('click', () => {
      ctx.tempModal = null;
      ctx.beginYearAdvance();
    });
    root.querySelector('#cage-no').addEventListener('click', closeTemp);
    root.querySelector('#cage-bd').addEventListener('click', (e) => { if (e.target.id === 'cage-bd') closeTemp(); });
    return;
  }

  // ===== POP-UP NAIK USIA GAYA BUKU HARIAN (1–3 KEJADIAN ACAK, ILUSTRASI KATEGORI, PETUNJUK RISIKO, HASIL & DELTA) =====
  if (modal.type === 'age_up_diary') {
    const events = modal.events || [];
    const idx = modal.idx || 0;
    const cur = events[idx];
    if (!cur) {
      ctx.forceAdvanceTurn();
      return;
    }
    const showHints = loadSettings().showChoiceHints;
    const catMeta = EVENT_CATEGORY_META[cur.category] || EVENT_CATEGORY_META.kejutan;
    const phaseLabel = cur.isChain ? 'Rantai Dampak' : (PHASE_LABELS[cur.phase] || 'Buku Harian');
    const year = currentYear(state);
    const isResultPhase = modal.phase === 'result' && modal.result;

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="diary-modal-card anim-diary-in">
          <div class="diary-modal-margin">
            <div class="diary-modal-top">
              <div>
                <div class="diary-phase-tag">${phaseLabel} · Usia ${state.char.age} th (${year})</div>
                <div class="diary-counter-txt">Kejadian ${idx + 1} dari ${events.length}</div>
              </div>
              <span class="ink-stamp ${cur.isChain || cur.category === 'kejutan' ? 'is-red' : ''}">${catMeta.stamp}</span>
            </div>

            ${cur.isChain && cur.originNote ? `
              <div class="diary-chain-banner">${cur.originNote}</div>
            ` : ''}

            <div class="diary-hero-row">
              ${renderEventSketchSvg(cur.category)}
              <div class="diary-hero-text">
                <div class="diary-cat-label">${catMeta.label}</div>
                <h2 class="diary-modal-title">${cur.title}</h2>
              </div>
            </div>

            ${!isResultPhase ? `
              <p class="diary-modal-prompt">${cur.prompt}</p>
              <div class="diary-choices-stack">
                ${cur.choices.map((ch, i) => `
                  <button class="diary-choice-btn" data-diary-ch="${i}">
                    <span class="diary-choice-lbl">${ch.label}</span>
                    ${showHints && ch.hint ? `<span class="diary-choice-hint">${ch.hint}</span>` : ''}
                  </button>
                `).join('')}
              </div>
            ` : `
              <div class="diary-result-box tone-${modal.result.tone || 'normal'} anim-diary-result">
                <div class="diary-result-head">Catatan Hasil</div>
                <p class="diary-result-story">${modal.result.outcomeText}</p>
                ${modal.result.deltas && modal.result.deltas.length ? `
                  <div class="diary-delta-list" aria-label="Perubahan Stat">
                    ${modal.result.deltas.map((d) => {
                      const tone = d.tone || (d.isBad ? 'bad' : (d.diff ? 'good' : 'neutral'));
                      const txt = d.text || `${d.label} ${d.diff > 0 ? '+' : ''}${d.diff}`;
                      return `<span class="diary-delta-chip is-${tone}">${txt}</span>`;
                    }).join('')}
                  </div>
                ` : '<div class="diary-delta-none">Tidak ada perubahan stat langsung.</div>'}
                ${modal.result.chainScheduled ? `
                  <div class="diary-chain-teaser">Keputusan ini terasa kecil sekarang, tapi dampaknya akan menyusul beberapa tahun lagi...</div>
                ` : ''}
              </div>
              <button class="diary-next-btn" id="diary-next">
                ${idx + 1 < events.length ? `Lanjut ke Kejadian ${idx + 2} dari ${events.length}` : 'Balik Halaman ke Tahun Berikutnya'}
              </button>
            `}
          </div>
        </div>
      </div>`;

    if (!isResultPhase) {
      root.querySelectorAll('[data-diary-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chIdx = Number(btn.dataset.diaryCh);
          const res = resolveAgeUpChoice(state, cur, chIdx);
          if (res.tone === 'bad' || res.tone === 'warn') playBad();
          else if (res.tone === 'good') playGood();
          else playStamp();
          modal.phase = 'result';
          modal.result = res;
          ctx.save();
          renderActiveModal(root, state, ctx);
        });
      });
    } else {
      root.querySelector('#diary-next')?.addEventListener('click', () => {
        playPageFlip();
        modal.idx = idx + 1;
        modal.phase = 'choose';
        modal.result = null;
        if (modal.idx >= events.length) {
          ctx.forceAdvanceTurn();
        } else {
          renderActiveModal(root, state, ctx);
        }
      });
    }
    return;
  }

  // ===== FALLBACK LEGACY PRE-TURN QUESTIONS (BILA ADA SAVE LAMA YANG MASIH MEMBAWA MODAL INI) =====
  if (modal.type === 'pre_turn_questions') {
    const qs = modal.questions || [];
    const idx = modal.idx || 0;
    const cur = qs[idx];
    if (!cur) {
      state.pendingPreTurnAnswers = modal.answers || [];
      ctx.forceAdvanceTurn();
      return;
    }
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="diary-modal-card anim-diary-in">
          <div class="diary-modal-margin">
            <div class="diary-modal-top">
              <span class="diary-phase-tag">Sebelum Tahun Berganti</span>
              <span class="diary-counter-txt">${idx + 1} / ${qs.length}</span>
            </div>
            <h2 class="diary-modal-title">${cur.title}</h2>
            <p class="diary-modal-prompt">${cur.prompt}</p>
            <div class="diary-choices-stack">
              ${cur.choices.map((c, i) => `<button class="diary-choice-btn" data-ptq="${i}"><span class="diary-choice-lbl">${c.label}</span></button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-ptq]').forEach((b) => b.addEventListener('click', () => {
      modal.answers = modal.answers || [];
      modal.answers.push({ questionId: cur.id, choiceIdx: Number(b.dataset.ptq) });
      modal.idx = idx + 1;
      if (modal.idx >= qs.length) {
        state.pendingPreTurnAnswers = modal.answers;
        ctx.forceAdvanceTurn();
      } else {
        renderActiveModal(root, state, ctx);
      }
    }));
    return;
  }

  // ===== HASIL TAHUN BARU: GAYA BUKU HARIAN =====
  if (modal.type === 'turn_outcomes') {
    const outcomes = modal.outcomes || [];
    const sc = modal.scenario || null;
    const catMap = {
      keluarga: 'keluarga', sekolah: 'sekolah', kerja: 'karier', kesehatan: 'kesehatan',
      keuangan: 'keuangan', pertemanan: 'pertemanan', asmara: 'asmara', tetangga: 'lingkungan'
    };
    const catKey = sc ? (catMap[sc.theme] || 'kejutan') : 'kejutan';
    const catMeta = EVENT_CATEGORY_META[catKey] || EVENT_CATEGORY_META.kejutan;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="diary-modal-card anim-diary-in">
          <div class="diary-modal-margin">
            <div class="diary-modal-top">
              <div>
                <div class="diary-phase-tag">Catatan Awal Tahun ${modal.year}</div>
                <div class="diary-counter-txt">Usia ${modal.age} Tahun</div>
              </div>
              <span class="ink-stamp">${catMeta.stamp}</span>
            </div>
            <div class="diary-scroll-area">
              ${sc ? `
                <div class="diary-hero-row">
                  ${renderEventSketchSvg(catKey)}
                  <div class="diary-hero-text">
                    <div class="diary-cat-label">${catMeta.label}</div>
                    <h2 class="diary-modal-title">${sc.title}</h2>
                  </div>
                </div>
                <p class="diary-modal-prompt">${sc.text}</p>
              ` : ''}
              ${outcomes.length ? `
                <div class="diary-result-head" style="margin-top:8px;">Akibat Keputusanmu</div>
                ${outcomes.map((o) => `
                  <div class="diary-result-box tone-${o.tone || 'normal'}" style="margin-bottom:8px;">
                    <div class="diary-result-head">${o.title}${o.isFollowup ? ' · Lanjutan' : ''}</div>
                    <p class="diary-result-story">${o.text}</p>
                  </div>
                `).join('')}
              ` : ''}
            </div>
            <button class="diary-next-btn" id="to-ok">Tutup &amp; Buka Halaman</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#to-ok').addEventListener('click', () => closeQueue());
    return;
  }

  // ===== 1.5 POP-UP PILIHAN AKTIVITAS (TANPA PINDAH HALAMAN) =====
  if (modal.type === 'activity_options') {
    const act = ACTIVITIES_32.find((a) => a.id === modal.actId);
    if (!act) { closeTemp(); return; }
    const opts = getActivitySubOptions(state, modal.actId);
    const isEmigrate = modal.actId === 'emigrate';
    const activeReg = isEmigrate ? (modal._regTab || 'semua') : 'semua';
    const shownOpts = isEmigrate ? filterEmigrationOptionsByRegion(opts, activeReg) : opts;
    const catLabel = (ACTIVITY_CATEGORIES.find((c) => c.id === act.cat)?.label || 'AKTIVITAS').toUpperCase();
    const ribTone = act.cat === 'kesehatan' ? 'red' : act.cat === 'hiburan' ? 'mint' : act.cat === 'risiko' ? 'amber' : '';

    root.innerHTML = `
      <div class="modal-backdrop" id="actopt-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${iconFor(act.ico, 15)} ${act.name}</div>
            <div class="modal-head-actions">
              ${modal._backModal ? `<button class="btn-sec" id="m-back">Kembali</button>` : ''}
              <button class="btn-sec" id="m-close">Tutup</button>
            </div>
          </div>
          ${isEmigrate ? renderRegionFilterChipsHtml(activeReg, 'data-emireg') : ''}
          <div class="modal-scroll">
            <div class="choice-stack">
              ${shownOpts.map((o) => {
                const sub = isEmigrate ? renderEmigrationOptionSubtitle(o) : '';
                return `
                <button class="choice-btn ${o.locked ? 'locked' : ''}" data-opt="${o.id}" ${o.locked ? 'disabled' : ''}>
                  <div class="choice-btn-row">
                    <span class="choice-btn-main">${iconFor(act.ico, 15)} <span>${o.label}</span></span>
                    ${o.tag ? `<span class="tag-pill">${o.tag}</span>` : ''}
                  </div>
                  ${sub ? `<div style="font-size:11px;color:var(--text-muted);margin-top:3px;text-align:left;line-height:1.3;">${sub}</div>` : ''}
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelectorAll('[data-emireg]').forEach((b) => b.addEventListener('click', () => {
      modal._regTab = b.dataset.emireg;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#actopt-bd').addEventListener('click', (e) => { if (e.target.id === 'actopt-bd') closeTemp(); });
    root.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      const optObj = opts.find((o) => o.id === b.dataset.opt);
      if (!optObj) return;
      const backRef = { type: 'activity_options', actId: modal.actId };
      if (optObj.directModal) {
        const res = runActivityOption(state, modal.actId, optObj.id);
        if (res && res.openModal) res._backModal = backRef;
        ctx.showActionOutcome(res);
        return;
      }
      ctx.confirmAction({
        category: catLabel,
        ribbonTone: ribTone,
        ico: act.ico || 'spark',
        title: optObj.label,
        prompt: optObj.cost > 0 ? `Lakukan "${optObj.label}" hari ini?` : `Lakukan "${optObj.label}"?`,
        cost: optObj.cost || 0,
        cta: optObj.cost > 0 ? 'Lakukan' : 'Lakukan Sekarang',
        _backModal: backRef,
        onConfirm: (pay) => runActivityOption(state, modal.actId, optObj.id, pay)
      });
    }));
    return;
  }

  // ===== 1.5 POP-UP DAFTAR LES PER KATEGORI =====
  if (modal.type === 'les_category_modal') {
    const catObj = LES_CATEGORIES.find((c) => c.id === modal.catId);
    const items = getAvailableItemsInCategory(state, modal.catId);
    const isSkillCat = ['musik', 'bela_diri', 'memasak'].includes(modal.catId);
    const medalTier = getHighestMedalTier(state);
    const medalLbl = medalTierLabel(medalTier);
    const lembagaItems = modal.catId === 'bimbel' ? items.filter((x) => !x.isNonLembaga) : items;
    const nonLembagaItems = modal.catId === 'bimbel' ? items.filter((x) => x.isNonLembaga) : [];

    const renderItemRow = (it) => {
      const isMusic = modal.catId === 'musik';
      const isRG = it.id === 'ruangguru';
      const pUsed = it.skillKey ? (state.quotas.lesPractice?.[it.skillKey] || 0) : 0;
      const maxed = pUsed >= LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR;
      return `
        <div class="panel-card" style="margin:0;padding:9px 10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:800;font-size:13px;">${it.name}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                ${isSkillCat ? `Level: <strong style="color:var(--accent);">${it.tierLabel}</strong> (${it.skill}/100)` : ''}
                ${!isSkillCat && !isRG && it.discountPct > 0 ? `<span style="text-decoration:line-through;">${rp(it.basePrice)}</span> <strong style="color:var(--mint);">${rp(it.finalPrice)}/th</strong> (Diskon ${it.discountPct}%)` : ''}
                ${!isSkillCat && !isRG && !it.discountPct ? `<span>${rp(it.finalPrice)}/th</span>` : ''}
                ${isRG ? `<span>Mulai ${rp(it.finalPrice)}/th</span>` : ''}
                ${isMusic ? ` · Mulai ${rp(Math.round(it.basePrice * 0.7))}/th` : ''}
                ${!isMusic && isSkillCat ? ` · ${rp(it.finalPrice)}/th` : ''}
              </div>
              ${isSkillCat && it.skill > 0 ? `<div class="mini-bar" style="margin-top:4px;"><div class="mini-fill" style="width:${it.skill}%;background:var(--accent);"></div></div>` : ''}
            </div>
            <div style="flex-shrink:0;">
              ${it.enrolled && isSkillCat ? `
                <button class="btn-primary" style="width:auto;padding:6px 12px;font-size:11px;" data-prac-grp="${it.skillGroup}" data-prac-id="${it.skillId}" data-prac-name="${it.name}" ${maxed ? 'disabled' : ''}>
                  ${maxed ? 'Selesai' : 'Latihan'}
                </button>
              ` : it.enrolled ? `
                <span class="tag-pill mint">Aktif</span>
              ` : `
                <button class="btn-sec" data-les-pick="${it.id}" style="border-color:var(--accent);color:var(--accent);">
                  ${isRG ? 'Pilih Mode' : isMusic ? 'Pilih Tempat' : 'Daftar'}
                </button>
              `}
            </div>
          </div>
        </div>`;
    };

    root.innerHTML = `
      <div class="modal-backdrop" id="lescat-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${iconFor(catObj?.ico || 'book', 15)} ${catObj?.name || 'Les'}</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div class="modal-scroll">
            ${modal.catId === 'bimbel' && medalLbl ? `<div class="panel-card" style="border-color:var(--mint);font-size:11.5px;color:var(--mint);padding:7px 10px;display:flex;align-items:center;gap:6px;">${pxIcon('medal', 14)} ${medalLbl} — Diskon bimbel aktif</div>` : ''}
            <div class="choice-stack">
              ${lembagaItems.map(renderItemRow).join('')}
            </div>
            ${nonLembagaItems.length ? `
              <div class="section-bar"><span class="section-title">Les Non-Lembaga</span></div>
              <div class="choice-stack">${nonLembagaItems.map(renderItemRow).join('')}</div>
            ` : ''}
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#lescat-bd').addEventListener('click', (e) => { if (e.target.id === 'lescat-bd') closeTemp(); });
    root.querySelectorAll('[data-prac-id]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      const res = practiceLesSkill(state, b.dataset.pracGrp, b.dataset.pracId, b.dataset.pracName);
      ctx.showActionOutcome(res, snap);
    }));
    root.querySelectorAll('[data-les-pick]').forEach((b) => b.addEventListener('click', () => {
      const it = items.find((x) => x.id === b.dataset.lesPick);
      if (!it) return;
      const backRef = { type: 'les_category_modal', catId: modal.catId };
      if (it.id === 'ruangguru' && it.hasModes) {
        ctx.openModal({ type: 'les_ruangguru_picker', modes: it.modes, _backModal: backRef });
        return;
      }
      if (it.hasVenues) {
        ctx.openModal({ type: 'les_music_venue_picker', item: it, _backModal: backRef });
        return;
      }
      ctx.confirmAction({
        category: (catObj?.name || 'LES').toUpperCase(),
        ico: catObj?.ico || 'book',
        title: it.name,
        prompt: `Daftar ${it.name} untuk 1 tahun (${rp(it.finalPrice)}${it.discountPct > 0 ? ` · Diskon Medali ${it.discountPct}%` : ''})?`,
        cost: it.finalPrice,
        cta: 'Daftar Sekarang',
        _backModal: backRef,
        onConfirm: (pay) => enrollLesProgram(state, it, pay)
      });
    }));
    return;
  }

  // ===== 1.5 POP-UP KEGIATAN JADWAL MINGGUAN PER KATEGORI =====
  if (modal.type === 'schedule_cat_modal') {
    const catObj = SCHEDULE_CATEGORIES.find((c) => c.id === modal.catId);
    const items = getActivitiesInCategory(state, modal.catId);
    root.innerHTML = `
      <div class="modal-backdrop" id="wscat-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${iconFor(catObj?.ico || 'clock', 15)} ${catObj?.name || 'Jadwal'}</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div class="modal-scroll">
            <div class="choice-stack">
              ${items.map((a) => `
                <button class="choice-btn ${a.locked ? 'locked' : ''}" data-wsact="${a.id}" ${a.locked ? 'disabled' : ''}>
                  <div class="choice-btn-row">
                    <span class="choice-btn-main">
                      ${iconFor(a.ico, 15)}
                      <span>
                        <strong>${a.displayName}${a.mandatory ? ' (Wajib)' : ''}</strong>
                        <div style="font-size:11px;font-weight:600;color:${a.locked ? 'var(--amber)' : 'var(--text-muted)'};margin-top:2px;">
                          ${a.locked ? a.lockReason : previewActivityEffect(a.id, a.hours, state)}
                        </div>
                      </span>
                    </span>
                    <span class="tag-pill ${a.mandatory ? 'amber' : a.hours > 0 ? 'mint' : ''}">${a.hours} jam</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTempAndRefresh);
    root.querySelector('#wscat-bd').addEventListener('click', (e) => { if (e.target.id === 'wscat-bd') closeTempAndRefresh(); });
    root.querySelectorAll('[data-wsact]').forEach((b) => b.addEventListener('click', () => {
      const act = items.find((x) => x.id === b.dataset.wsact);
      if (!act || act.locked) return;
      ctx.openModal({
        type: 'schedule_slider',
        actId: act.id,
        displayName: act.displayName,
        ico: act.ico,
        mandatory: Boolean(act.mandatory),
        _backModal: { type: 'schedule_cat_modal', catId: modal.catId }
      });
    }));
    return;
  }

  // ===== 1.6 POP-UP PILIH KERJA SAMPINGAN BULANAN (LANGSUNG DARI JADWAL MINGGUAN) =====
  if (modal.type === 'sidejob_picker_modal') {
    const age = state.char.age || 0;
    const year = currentYear(state);
    const activePt = state.career?.partTime || null;
    root.innerHTML = `
      <div class="modal-backdrop" id="sj-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('briefcase', 15)} Kerja Sampingan (Bulanan)</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">
            Kerja sampingan dibayar rutin setiap bulan dan <strong>otomatis mengisi jam</strong> di Jadwal Mingguan. (Berbeda dari Freelancer yang dibayar per jam/order).
          </div>
          <div class="modal-scroll">
            <div class="choice-stack">
              ${TEEN_JOBS.map((j) => {
                const locked = age < j.minAge || (j.minYear && year < j.minYear) || (j.maxYear && year > j.maxYear) || (j.studentOnly && state.edu.statusAktif !== 'aktif_kuliah');
                const wkHrs = j.weeklyHours || Math.round((j.hours || 2) * 7);
                const isAct = activePt?.id === j.id;
                const lockTxt = j.studentOnly && state.edu.statusAktif !== 'aktif_kuliah'
                  ? 'Mahasiswa'
                  : (j.minYear && year < j.minYear ? `Era ${j.minYear}+` : `${j.minAge}+ th`);
                return `
                  <button class="choice-btn ${locked ? 'locked' : ''}" data-pick-sj="${j.id}" ${locked ? 'disabled' : ''}>
                    <div class="choice-btn-row">
                      <span class="choice-btn-main">
                        ${pxIcon('coffee', 15)}
                        <span>
                          <strong>${j.title}</strong>
                          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${j.desc || ''}</div>
                        </span>
                      </span>
                      <span class="tag-pill ${isAct ? 'mint' : 'cyan'}">${isAct ? 'Aktif' : locked ? lockTxt : `${rp(eraCost(j.salary, year))}/bln · ${wkHrs}j`}</span>
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>
          ${activePt ? `<button class="btn-danger" id="sj-quit" style="width:100%;margin-top:8px;">Berhenti dari ${activePt.title}</button>` : ''}
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTempAndRefresh);
    root.querySelector('#sj-bd').addEventListener('click', (e) => { if (e.target.id === 'sj-bd') closeTempAndRefresh(); });
    root.querySelector('#sj-quit')?.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      ctx.tempModal = null;
      const res = quitPartTimeJob(state);
      ctx.showActionOutcome(res, snap);
    });
    root.querySelectorAll('[data-pick-sj]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      ctx.tempModal = null;
      const res = applyPartTimeJob(state, b.dataset.pickSj);
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  // ===== 3.1 RINCIAN KEUANGAN (4 TAB: RINGKASAN, MUTASI, NERACA, TREN) =====
  if (modal.type === 'finance_detail') {
    ensureFinanceState(state);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const years = listLedgerYears(state);
    const curY = currentYear(state);
    const tab = modal._tab || 'ringkasan';
    const selYear = modal._year === 'all'
      ? 'all'
      : (modal._year && years.includes(modal._year) ? modal._year : (years[0] || curY));

    const bd = selYear === 'all' ? getAllTimeBreakdown(state) : getYearBreakdown(state, selYear);
    const snap = getFinanceSnapshot(state);
    const trend = getYearlyTrend(state);
    const withParents = isLivingWithParents(state);
    const lifeTier = getLifestyleById(state.finance.lifestyle);

    const inEntries = INCOME_CATEGORIES
      .map((c) => ({ cat: c, amt: bd?.inByCat[c] || 0 }))
      .filter((x) => x.amt > 0)
      .sort((a, b) => b.amt - a.amt);
    const outEntries = EXPENSE_CATEGORIES
      .map((c) => ({ cat: c, amt: bd?.outByCat[c] || 0, billed: bd?.outBilledByCat[c] || 0 }))
      .filter((x) => x.amt > 0 || x.billed > 0)
      .sort((a, b) => Math.max(b.amt, b.billed) - Math.max(a.amt, a.billed));

    const sumIn = Math.max(1, bd?.totalIn || 0);
    const sumOutBilled = Math.max(1, outEntries.reduce((s, x) => s + Math.max(x.amt, x.billed), 0));
    const checkClosing = bd ? (bd.openingBalance + bd.totalIn - bd.totalOut) : 0;
    const isBalanced = bd ? (checkClosing === bd.closingBalance) : true;

    const statusBadge = !bd ? { lbl: 'Kosong', cls: '' }
      : bd.net > 0 ? { lbl: 'Surplus', cls: 'mint' }
      : bd.net < 0 ? { lbl: 'Defisit', cls: 'red' }
      : { lbl: 'Impas', cls: 'cyan' };

    // Filter state untuk tab Mutasi
    const txType = modal._txType || 'all'; // all | in | out | debt
    const txCat = modal._txCat || 'all';
    const txSort = modal._txSort || 'newest'; // newest | oldest | largest
    const txQuery = (modal._txQuery || '').trim().toLowerCase();
    const expandedId = modal._expandedId || null;

    const rawEntries = bd ? bd.entries : [];
    const availableCats = Array.from(new Set(rawEntries.map((e) => e.category)));
    let filteredTx = rawEntries.filter((e) => {
      if (txType === 'in' && e.type !== 'in') return false;
      if (txType === 'out' && e.type !== 'out') return false;
      if (txType === 'debt' && !(e.debtAdded > 0 || e.isAutoDebtRepay || e.isManualDebtRepay)) return false;
      if (txCat !== 'all' && e.category !== txCat) return false;
      if (txQuery && !`${e.desc} ${e.category} ${e.id} ${e.season || ''}`.toLowerCase().includes(txQuery)) return false;
      return true;
    });

    if (txSort === 'newest') filteredTx = filteredTx.slice().reverse();
    else if (txSort === 'largest') filteredTx = filteredTx.slice().sort((a, b) => Math.max(b.billedAmount || b.amount, b.amount) - Math.max(a.billedAmount || a.amount, a.amount));

    const yearChipsHtml = `
      <div class="chip-row" style="margin-bottom:8px;">
        ${years.length > 1 ? `<button class="chip-btn ${selYear === 'all' ? 'active' : ''}" data-fy="all">Semua (${years.length} th)</button>` : ''}
        ${years.map((y) => `<button class="chip-btn ${y === selYear ? 'active' : ''}" data-fy="${y}">${y}${y === curY ? ' (Kini)' : ''}</button>`).join('')}
      </div>
    `;

    // ===== TAB 1: RINGKASAN =====
    const renderRingkasan = () => {
      if (!bd) return '<div class="panel-card">Belum ada catatan keuangan.</div>';
      const vsHtml = bd.vsPrev !== null
        ? `<div class="fin-sub-delta ${bd.vsPrev >= 0 ? 'pos' : 'neg'}">${bd.vsPrev >= 0 ? '▲' : '▼'} ${bd.vsPrev >= 0 ? '+' : '−'}${rp(Math.abs(bd.vsPrev))} vs ${bd.prevYear}</div>`
        : `<div class="fin-sub-delta">${bd.isAllYears ? `Akumulasi ${bd.yearCount} tahun` : 'Tahun awal catatan'}</div>`;

      const savingHtml = bd.savingRate !== null
        ? `<div class="fin-sub-delta ${bd.savingRate >= 20 ? 'pos' : bd.savingRate < 0 ? 'neg' : ''}">Rasio hemat: ${bd.savingRate}%</div>`
        : `<div class="fin-sub-delta">Belum ada pemasukan</div>`;

      return `
        ${yearChipsHtml}

        <div class="kv-grid" style="margin-bottom:8px;">
          <div class="kv-box">
            <div class="kv-k">Saldo Awal (${bd.year})</div>
            <div class="kv-v">${rpFull(bd.openingBalance)}</div>
            <div class="fin-sub-delta">Kas bawaan periode</div>
          </div>
          <div class="kv-box">
            <div class="kv-k" style="display:flex;justify-content:space-between;align-items:center;">
              <span>Saldo Akhir</span>
              <span class="tag-pill ${statusBadge.cls}" style="font-size:9px;padding:1px 5px;">${statusBadge.lbl}</span>
            </div>
            <div class="kv-v" style="color:var(--accent);">${rpFull(bd.closingBalance)}</div>
            ${vsHtml}
          </div>
          <div class="kv-box">
            <div class="kv-k">Total Masuk</div>
            <div class="kv-v" style="color:var(--mint);">+${rpFull(bd.totalIn)}</div>
            <div class="fin-sub-delta">${rawEntries.filter((e) => e.type === 'in').length} transaksi masuk</div>
          </div>
          <div class="kv-box">
            <div class="kv-k">Total Keluar</div>
            <div class="kv-v" style="color:var(--danger);">−${rpFull(bd.totalOut)}</div>
            ${savingHtml}
          </div>
        </div>

        <div class="panel-card fin-cashflow-strip">
          <div>
            <div class="kv-k">Arus Kas Bersih (Net)</div>
            <div class="fin-mono-val" style="color:${bd.net > 0 ? 'var(--mint)' : bd.net < 0 ? 'var(--danger)' : 'var(--text-main)'};">
              ${bd.net >= 0 ? '+' : '−'}${rpFull(Math.abs(bd.net))}
            </div>
          </div>
          <div style="text-align:right;">
            <div class="kv-k">Gaya Hidup</div>
            <div style="font-size:11.5px;font-weight:700;color:var(--text-main);">
              ${withParents ? 'Ikut Ortu (Rp 0/th)' : `${lifeTier.name} (${rp(lifeTier.cost)}/th)`}
            </div>
          </div>
        </div>

        ${inEntries.length ? `
          <div class="section-bar"><span class="section-title">Pemasukan per Kategori</span><span class="fin-sec-meta">${inEntries.length} pos</span></div>
          <div class="panel-card">
            ${inEntries.map((x) => {
              const pct = Math.max(1, Math.round((x.amt / sumIn) * 100));
              return `
                <div class="cat-bar-row">
                  <div class="cat-bar-top">
                    <span>${esc(x.cat)} <span class="fin-pct">(${pct}%)</span></span>
                    <strong style="color:var(--mint);">+${rp(x.amt)}</strong>
                  </div>
                  <div class="mini-bar"><div class="mini-fill" style="width:${pct}%;background:var(--mint);"></div></div>
                </div>`;
            }).join('')}
          </div>
        ` : ''}

        ${outEntries.length ? `
          <div class="section-bar"><span class="section-title">Pengeluaran per Kategori</span><span class="fin-sec-meta">Terbesar: ${esc(bd.topExpenseCat || '-')}</span></div>
          <div class="panel-card">
            ${outEntries.map((x) => {
              const eff = Math.max(x.amt, x.billed);
              const pct = Math.max(1, Math.round((eff / sumOutBilled) * 100));
              return `
                <div class="cat-bar-row">
                  <div class="cat-bar-top">
                    <span>${esc(x.cat)} <span class="fin-pct">(${pct}%)</span></span>
                    <strong style="color:var(--danger);">−${rp(x.amt)}${x.billed > x.amt ? ` <span style="color:var(--amber);font-size:10.5px;">(+${rp(x.billed - x.amt)} Utang)</span>` : ''}</strong>
                  </div>
                  <div class="mini-bar"><div class="mini-fill" style="width:${pct}%;background:var(--danger);"></div></div>
                </div>`;
            }).join('')}
          </div>
        ` : ''}

        <div class="section-bar">
          <span class="section-title">Transaksi Terbaru (${rawEntries.length})</span>
          ${rawEntries.length ? `<button class="fin-link-btn" data-ftab="mutasi">Lihat Semua ▸</button>` : ''}
        </div>
        <div class="panel-card">
          ${rawEntries.length ? rawEntries.slice(-4).reverse().map((tx) => `
            <div class="tx-row">
              <div style="min-width:0;flex:1;">
                <div class="tx-meta-top">
                  <span class="tag-pill ${tx.type === 'in' ? 'mint' : 'red'}" style="font-size:9px;padding:1px 5px;">${esc(tx.category)}</span>
                  <span class="tx-sub">${tx.season ? `${esc(tx.season)} ` : ''}${tx.year}</span>
                </div>
                <div class="tx-desc">${esc(tx.desc)}</div>
              </div>
              <div style="text-align:right;flex-shrink:0;">
                <div class="${tx.type === 'in' ? 'tx-amt-in' : 'tx-amt-out'}">
                  ${tx.type === 'in' ? `+${rp(tx.amount)}` : tx.amount > 0 ? `−${rp(tx.amount)}` : `Utang +${rp(tx.debtAdded || 0)}`}
                </div>
                <div class="tx-bal">Saldo: ${rp(tx.balanceAfter)}</div>
              </div>
            </div>
          `).join('') : `
            <div class="tx-row">
              <div style="min-width:0;flex:1;">
                <div class="tx-meta-top"><span class="tag-pill cyan" style="font-size:9px;padding:1px 5px;">Saldo Awal</span> <span class="tx-sub">${bd.year}</span></div>
                <div class="tx-desc">Kas bawaan awal periode</div>
              </div>
              <div style="text-align:right;flex-shrink:0;">
                <div class="fin-mono-val" style="font-size:12px;">${rp(bd.openingBalance)}</div>
                <div class="tx-bal">Belum ada mutasi</div>
              </div>
            </div>
          `}
        </div>

        <div class="fin-reconcile-box ${isBalanced ? 'ok' : 'warn'}">
          <span style="display:inline-flex;align-items:center;gap:4px;">${isBalanced ? pxIcon('check', 12) + ' Buku seimbang:' : pxIcon('warn', 12) + ' Cek saldo:'}</span>
          <code>${rp(bd.openingBalance)} + ${rp(bd.totalIn)} − ${rp(bd.totalOut)} = ${rp(checkClosing)}</code>
          ${bd.debtAdded > 0 ? `<div style="color:var(--amber);font-weight:700;margin-top:3px;">Kekurangan pengeluaran wajib masuk Utang: ${rpFull(bd.debtAdded)}</div>` : ''}
          ${state.finance.debt > 0 ? `<div style="color:var(--danger);font-weight:700;margin-top:2px;">Total Utang Aktif Saat Ini: ${rpFull(state.finance.debt)}</div>` : ''}
        </div>
      `;
    };

    // ===== TAB 2: MUTASI (REKENING KORAN) =====
    const renderMutasi = () => {
      if (!bd) return '<div class="panel-card">Belum ada catatan mutasi.</div>';
      const debtTxCount = rawEntries.filter((e) => e.debtAdded > 0 || e.isAutoDebtRepay || e.isManualDebtRepay).length;
      return `
        ${yearChipsHtml}

        <div class="fin-filter-bar">
          <div class="chip-row" style="margin-bottom:6px;padding-bottom:2px;">
            ${[
              ['all', `Semua (${rawEntries.length})`],
              ['in', `Masuk (${rawEntries.filter((e) => e.type === 'in').length})`],
              ['out', `Keluar (${rawEntries.filter((e) => e.type === 'out').length})`],
              ['debt', `Utang (${debtTxCount})`]
            ].map(([k, lbl]) => `<button class="chip-btn ${txType === k ? 'active' : ''}" data-txtype="${k}">${lbl}</button>`).join('')}
          </div>
          <div class="fin-controls-grid">
            <input type="text" class="fin-input" id="fin-tx-search" placeholder="Cari keterangan / ref..." value="${esc(modal._txQuery || '')}" />
            <select class="fin-select" id="fin-tx-cat">
              <option value="all" ${txCat === 'all' ? 'selected' : ''}>Semua Kategori</option>
              ${availableCats.map((c) => `<option value="${esc(c)}" ${txCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <select class="fin-select" id="fin-tx-sort">
              <option value="newest" ${txSort === 'newest' ? 'selected' : ''}>Terbaru</option>
              <option value="oldest" ${txSort === 'oldest' ? 'selected' : ''}>Terlama</option>
              <option value="largest" ${txSort === 'largest' ? 'selected' : ''}>Nominal Terbesar</option>
            </select>
          </div>
        </div>

        <div class="section-bar">
          <span class="section-title">Mutasi Rekening (${filteredTx.length})</span>
          
        </div>

        <div class="panel-card" style="padding:6px 10px;">
          ${filteredTx.length ? filteredTx.map((tx) => {
            const isOpen = expandedId === tx.id;
            return `
              <div class="tx-row tx-expandable ${isOpen ? 'open' : ''}" data-txid="${esc(tx.id)}">
                <div style="width:100%;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                    <div style="min-width:0;flex:1;">
                      <div class="tx-meta-top">
                        <span class="tag-pill ${tx.type === 'in' ? 'mint' : 'red'}" style="font-size:9px;padding:1px 5px;">${esc(tx.category)}</span>
                        <span class="tx-sub">${tx.season ? `${esc(tx.season)} · ` : ''}${tx.year}${typeof tx.age === 'number' ? ` · ${tx.age} th` : ''}</span>
                      </div>
                      <div class="tx-desc">${esc(tx.desc)}</div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                      <div class="${tx.type === 'in' ? 'tx-amt-in' : 'tx-amt-out'}">
                        ${tx.type === 'in' ? `+${rpFull(tx.amount)}` : tx.amount > 0 ? `−${rpFull(tx.amount)}` : `Utang +${rpFull(tx.debtAdded)}`}
                      </div>
                      <div class="tx-bal">Saldo: ${rp(tx.balanceAfter)}</div>
                    </div>
                  </div>
                  ${isOpen ? `
                    <div class="tx-detail-drawer">
                      <div><span>No. Ref</span><strong>#${esc(tx.id)}</strong></div>
                      <div><span>Sifat</span><strong>${tx.type === 'in' ? 'Pemasukan' : (tx.mandatory ? 'Wajib' : 'Pilihan')}</strong></div>
                      <div><span>Tagihan</span><strong>${rpFull(tx.billedAmount ?? tx.amount)}</strong></div>
                      <div><span>Dibayar Kas</span><strong>${rpFull(tx.amount)}</strong></div>
                      ${tx.debtAdded > 0 ? `<div><span>Masuk Utang</span><strong style="color:var(--amber);">+${rpFull(tx.debtAdded)}</strong></div>` : ''}
                      <div><span>Saldo Akhir</span><strong style="color:var(--accent);">${rpFull(tx.balanceAfter)}</strong></div>
                    </div>
                  ` : ''}
                </div>
              </div>`;
          }).join('') : `
            <div style="padding:10px 2px;font-size:12px;color:var(--text-muted);text-align:center;">
              ${rawEntries.length ? 'Tidak ada transaksi yang cocok dengan filter.' : 'Belum ada transaksi tercatat di periode ini.'}
            </div>
          `}
          <div class="tx-opening-foot">
            <span>Saldo Awal (${bd.year})</span>
            <strong>${rpFull(bd.openingBalance)}</strong>
          </div>
        </div>
      `;
    };

    // ===== TAB 3: NERACA (ASET, UTANG & KEKAYAAN BERSIH) =====
    const renderNeraca = () => `
      <div class="panel-card fin-networth-card">
        <div class="kv-k">KEKAYAAN BERSIH (NET WORTH)</div>
        <div class="fin-networth-val" style="color:${snap.netWorth >= 0 ? 'var(--mint)' : 'var(--danger)'};">
          ${rpFull(snap.netWorth)}
        </div>
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box">
            <div class="kv-k">Total Aset</div>
            <div class="kv-v" style="color:var(--accent);">${rp(snap.totalAssets)}</div>
          </div>
          <div class="kv-box">
            <div class="kv-k">Total Kewajiban</div>
            <div class="kv-v" style="color:${snap.totalLiabilities > 0 ? 'var(--danger)' : 'var(--text-muted)'};">${rp(snap.totalLiabilities)}</div>
          </div>
        </div>
        <div class="fin-sub-delta" style="margin-top:6px;">
          Rasio Utang terhadap Aset: <strong style="color:${snap.debtRatio > 50 ? 'var(--danger)' : snap.debtRatio > 20 ? 'var(--amber)' : 'var(--mint)'};">${snap.debtRatio}%</strong>
        </div>
      </div>

      <div class="section-bar"><span class="section-title">Rincian Aset</span><span class="fin-sec-meta">${rp(snap.totalAssets)}</span></div>
      <div class="panel-card">
        <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('cash', 14)} Kas Tunai</span><strong>${rpFull(snap.cash)}</strong></div>
        <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('mobil', 14)} Kendaraan (${snap.vehicles.length})</span><strong>${rpFull(snap.vehiclesTotal)}</strong></div>
        ${snap.vehicles.map((v) => `<div class="fin-bs-sub"><span>• ${esc(v.name)}</span><span>${rp(v.value)}</span></div>`).join('')}
        <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('rumah', 14)} Properti & Kos (${snap.properties.length})</span><strong>${rpFull(snap.propertiesTotal)}</strong></div>
        ${snap.properties.map((p) => `<div class="fin-bs-sub"><span>• ${esc(p.name)}${p.monthlyRent ? ` (Sewa ${rp(p.monthlyRent)}/bln)` : ''}</span><span>${rp(p.value)}</span></div>`).join('')}
        <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('gold', 14)} Emas Batangan (${snap.goldGrams}g @ ${rp(snap.goldUnitPrice)}/g)</span><strong>${rpFull(snap.goldValue)}</strong></div>
        <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('chart', 14)} Investasi Finansial</span><strong>${rpFull(snap.investmentsTotal)}</strong></div>
        ${snap.investmentsTotal > 0 ? `
          <div class="fin-bs-sub"><span>• Deposito</span><span>${rp(snap.investments.deposito)}</span></div>
          <div class="fin-bs-sub"><span>• Reksadana</span><span>${rp(snap.investments.reksadana)}</span></div>
          <div class="fin-bs-sub"><span>• Saham</span><span>${rp(snap.investments.saham)}</span></div>
        ` : ''}
        ${snap.businesses.length ? `
          <div class="fin-bs-row"><span class="fin-bs-lbl">${pxIcon('shop', 14)} Kas Usaha (${snap.businesses.length})</span><strong>${rpFull(snap.businessCashTotal)}</strong></div>
          ${snap.businesses.map((b) => `<div class="fin-bs-sub"><span>• ${esc(b.name)}</span><span>${rp(Math.max(0, b.cashBox || 0))}</span></div>`).join('')}
        ` : ''}
      </div>

      <div class="section-bar"><span class="section-title">Kewajiban & Utang</span><span class="fin-sec-meta">${rp(snap.totalLiabilities)}</span></div>
      <div class="panel-card">
        ${snap.autoDebt > 0 ? `
          <div class="fin-bs-row" style="align-items:center;">
            <div>
              <div style="color:var(--danger);font-weight:700;">Utang Otomatis (Tunggakan Wajib)</div>
              <div style="font-size:11px;color:var(--text-muted);">Otomatis terpotong saat ada pemasukan</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <strong style="color:var(--danger);">${rp(snap.autoDebt)}</strong>
              <button class="btn-sec" id="fd-pay-debt" style="padding:4px 8px;font-size:11px;" ${snap.cash <= 0 ? 'disabled style="opacity:0.45;"' : ''}>Bayar</button>
            </div>
          </div>
        ` : ''}
        ${snap.loans.map((ln) => `
          <div class="fin-bs-row">
            <div>
              <strong>${esc(ln.label)}</strong>
              <div style="font-size:10.5px;color:var(--text-muted);">Bunga ${Math.round((ln.rate || 0) * 100)}%/th ${ln.isPinjol ? '· Risiko Tinggi' : ''}</div>
            </div>
            <strong style="color:var(--danger);">${rpFull(ln.amount)}</strong>
          </div>
        `).join('')}
        ${snap.totalLiabilities === 0 ? '<div style="font-size:12px;color:var(--mint);">Bebas utang. Tidak ada kewajiban aktif saat ini.</div>' : ''}
      </div>
    `;

    // ===== TAB 4: TREN (RIWAYAT TAHUNAN) =====
    const renderTren = () => {
      if (!trend.length) return '<div class="panel-card">Belum ada riwayat tahunan.</div>';
      const maxFlow = Math.max(1, ...trend.map((t) => Math.max(t.totalIn, t.totalOut)));
      const maxBal = Math.max(1, ...trend.map((t) => t.closingBalance));
      const trendDesc = trend.slice().reverse();

      return `
        <div class="section-bar">
          <span class="section-title">Arus Kas per Tahun (${trend.length} th)</span>
          <span class="fin-sec-meta"><span style="color:var(--mint);">■</span> Masuk · <span style="color:var(--danger);">■</span> Keluar</span>
        </div>
        <div class="panel-card">
          ${trendDesc.map((t) => `
            <div class="fin-trend-item" data-jump-year="${t.year}">
              <div class="fin-trend-head">
                <strong>${t.year}${t.year === curY ? ' (Kini)' : ''}</strong>
                <span class="fin-trend-net" style="color:${t.net >= 0 ? 'var(--mint)' : 'var(--danger)'};">
                  Net ${t.net >= 0 ? '+' : '−'}${rp(Math.abs(t.net))}
                </span>
              </div>
              <div class="fin-dual-bars">
                <div class="fin-bar-track"><div class="fin-bar-fill in" style="width:${Math.round((t.totalIn / maxFlow) * 100)}%;"></div></div>
                <div class="fin-bar-track"><div class="fin-bar-fill out" style="width:${Math.round((t.totalOut / maxFlow) * 100)}%;"></div></div>
              </div>
              <div class="fin-trend-foot">
                <span>Masuk +${rp(t.totalIn)} · Keluar −${rp(t.totalOut)}</span>
                <span style="color:var(--accent);font-weight:700;">Akhir: ${rp(t.closingBalance)}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section-bar"><span class="section-title">Perkembangan Saldo Akhir</span></div>
        <div class="panel-card">
          ${trendDesc.map((t) => `
            <div class="cat-bar-row" style="cursor:pointer;" data-jump-year="${t.year}">
              <div class="cat-bar-top">
                <span>${t.year} <span class="fin-pct">(${t.txCount} trx)</span></span>
                <strong style="color:var(--accent);">${rp(t.closingBalance)}</strong>
              </div>
              <div class="mini-bar"><div class="mini-fill" style="width:${Math.max(2, Math.round((t.closingBalance / maxBal) * 100))}%;background:var(--accent);"></div></div>
            </div>
          `).join('')}
        </div>
      `;
    };

    root.innerHTML = `
      <div class="modal-backdrop" id="fd-bd">
        <div class="modal-box" style="max-height:88dvh;">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('chart', 15)} RINCIAN KEUANGAN</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>

          <div class="fin-tabs">
            ${[
              ['ringkasan', 'Ringkasan'],
              ['mutasi', `Mutasi (${rawEntries.length})`],
              ['neraca', 'Neraca'],
              ['tren', 'Tren']
            ].map(([k, lbl]) => `<button class="fin-tab ${tab === k ? 'active' : ''}" data-ftab="${k}">${lbl}</button>`).join('')}
          </div>

          ${tab === 'ringkasan' ? renderRingkasan()
            : tab === 'mutasi' ? renderMutasi()
            : tab === 'neraca' ? renderNeraca()
            : renderTren()}
        </div>
      </div>`;

    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#fd-bd').addEventListener('click', (e) => { if (e.target.id === 'fd-bd') closeTemp(); });
    root.querySelectorAll('[data-ftab]').forEach((b) => b.addEventListener('click', () => {
      modal._tab = b.dataset.ftab;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelectorAll('[data-fy]').forEach((b) => b.addEventListener('click', () => {
      modal._year = b.dataset.fy === 'all' ? 'all' : Number(b.dataset.fy);
      modal._txCat = 'all';
      modal._expandedId = null;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelectorAll('[data-txtype]').forEach((b) => b.addEventListener('click', () => {
      modal._txType = b.dataset.txtype;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#fin-tx-cat')?.addEventListener('change', (e) => {
      modal._txCat = e.target.value;
      renderActiveModal(root, state, ctx);
    });
    root.querySelector('#fin-tx-sort')?.addEventListener('change', (e) => {
      modal._txSort = e.target.value;
      renderActiveModal(root, state, ctx);
    });
    const searchEl = root.querySelector('#fin-tx-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        modal._txQuery = e.target.value;
        renderActiveModal(root, state, ctx);
        const nextInput = root.querySelector('#fin-tx-search');
        if (nextInput) { nextInput.focus(); nextInput.setSelectionRange(pos, pos); }
      });
    }
    root.querySelectorAll('[data-txid]').forEach((row) => row.addEventListener('click', () => {
      const id = row.dataset.txid;
      modal._expandedId = modal._expandedId === id ? null : id;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelectorAll('[data-jump-year]').forEach((elY) => elY.addEventListener('click', () => {
      modal._year = Number(elY.dataset.jumpYear);
      modal._tab = 'ringkasan';
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#fd-pay-debt')?.addEventListener('click', () => {
      const res = payAutoDebt(state);
      ctx.toast(res.msg);
      ctx.save();
      renderActiveModal(root, state, ctx);
    });
    return;
  }

  // ===== 2B.1 POP-UP SLIDER JADWAL MINGGUAN =====
  if (modal.type === 'schedule_slider') {
    const sum = getWeeklySummary(state);
    const maxH = getMaxAllowedForActivity(state, modal.actId);
    const origVal = modal.mandatory ? sum.ctx.mandatoryHours : (sum.ws[modal.actId] || 0);
    const initVal = modal._val !== undefined ? modal._val : origVal;
    const curTarget = modal._target !== undefined ? modal._target : (sum.ws.kursusTarget || sum.kursusTargets[0]?.skillKey || null);
    const effectTxt = previewActivityEffect(modal.actId, initVal, state);
    const liveTotal = sum.totalHours - origVal + initVal;
    const liveRem = Math.max(0, 168 - liveTotal);

    root.innerHTML = `
      <div class="modal-backdrop" id="wsl-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">ATUR JADWAL MINGGUAN</span>
            <span class="tag-pill cyan">Maks ${maxH}j</span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${iconFor(modal.ico || 'clock', 18)}<span>${modal.displayName}</span></div>
            ${modal.mandatory ? `
              <div class="panel-card" style="font-size:13px;margin-bottom:12px;">
                Kegiatan wajib: <strong>${sum.ctx.mandatoryHours} jam/minggu</strong>.<br/>
                Tidak bisa dikurangi atau dihapus selama berstatus ${sum.ctx.label}.
              </div>
              <button class="btn-primary" id="wsl-ok-m">Tutup</button>
            ` : `
              <div style="font-family:var(--font-pixel);font-size:24px;color:var(--accent);margin:6px 0;" id="wsl-num">${initVal} jam / minggu</div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;" id="wsl-tot-preview">Total jadwal: <strong>${liveTotal}/168 jam</strong> (Sisa ${liveRem} jam)</div>
              <input type="range" id="wsl-range" min="0" max="${maxH}" step="1" value="${initVal}" style="width:100%;margin:8px 0;" />
              <div class="panel-card" style="font-size:12.5px;color:var(--mint);margin:8px 0 12px;" id="wsl-eff">${effectTxt}</div>
              ${modal.actId === 'kursus' && sum.kursusTargets.length ? `
                <div class="form-row" style="text-align:left;">
                  <label class="form-label">Pilih Skill Kursus yang Dilatih:</label>
                  <select class="select-input" id="wsl-ktgt">
                    ${sum.kursusTargets.map((k) => `<option value="${k.skillKey}" ${k.skillKey === curTarget ? 'selected' : ''}>${k.name}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
              <div class="choice-stack">
                <button class="btn-primary" id="wsl-save">Simpan</button>
                <div class="seg-row">
                  <button class="btn-sec" id="wsl-cancel">${modal._backModal ? 'Kembali' : 'Batal'}</button>
                  <button class="btn-danger" id="wsl-stop">Berhenti (0 jam)</button>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>`;

    root.querySelector('#m-close').addEventListener('click', closeTempAndRefresh);
    root.querySelector('#wsl-bd').addEventListener('click', (e) => { if (e.target.id === 'wsl-bd') closeTempAndRefresh(); });
    root.querySelector('#wsl-ok-m')?.addEventListener('click', goBack);
    root.querySelector('#wsl-cancel')?.addEventListener('click', goBack);
    root.querySelector('#wsl-range')?.addEventListener('input', (e) => {
      modal._val = Number(e.target.value);
      const nextTot = sum.totalHours - origVal + modal._val;
      const nextRem = Math.max(0, 168 - nextTot);
      const nEl = root.querySelector('#wsl-num');
      const eEl = root.querySelector('#wsl-eff');
      const tEl = root.querySelector('#wsl-tot-preview');
      if (nEl) nEl.textContent = `${modal._val} jam / minggu`;
      if (eEl) eEl.textContent = previewActivityEffect(modal.actId, modal._val, state);
      if (tEl) tEl.innerHTML = `Total jadwal: <strong>${nextTot}/168 jam</strong> (Sisa ${nextRem} jam)`;
    });
    root.querySelector('#wsl-ktgt')?.addEventListener('change', (e) => { modal._target = e.target.value; });
    root.querySelector('#wsl-save')?.addEventListener('click', () => {
      const v = Number(root.querySelector('#wsl-range')?.value) || 0;
      const tgt = root.querySelector('#wsl-ktgt')?.value || curTarget;
      const res = setScheduleHours(state, modal.actId, v, tgt);
      ctx.toast(res.msg);
      ctx.save(); closeTempAndRefresh();
    });
    root.querySelector('#wsl-stop')?.addEventListener('click', () => {
      setScheduleHours(state, modal.actId, 0, curTarget);
      ctx.toast(`${modal.displayName} dihapus dari jadwal (0 jam).`);
      ctx.save(); closeTempAndRefresh();
    });
    return;
  }

  // ===== 2B.4 KONFIRMASI JADWAL TERLALU PADAT SAAT KLIK +1 TH =====
  if (modal.type === 'schedule_overload_confirm') {
    root.innerHTML = `
      <div class="modal-backdrop" id="ov-bd">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">JADWAL TERLALU PADAT!</span>
            <span class="tag-pill red">${modal.busyHours} jam</span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${pxIcon('warn', 18)}<span>Yakin Lanjut +1 Tahun?</span></div>
            <div class="bl-prompt">Jam sibuk mingguanku <strong>${modal.busyHours} jam</strong> (&gt;98 jam). Melanjutkan tahun ini akan langsung memicu <strong>Stres +20</strong> dan <strong>Sehat −10</strong>!</div>
            <div class="choice-stack">
              <button class="btn-sec" id="ov-edit" style="width:100%;border-color:var(--accent);color:var(--accent);">Ubah Jadwal Mingguan Dulu</button>
              <button class="btn-danger" id="ov-go" style="width:100%;">Tetap Lanjut +1 Tahun</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#ov-bd').addEventListener('click', (e) => { if (e.target.id === 'ov-bd') closeTemp(); });
    root.querySelector('#ov-edit').addEventListener('click', () => {
      ctx.tempModal = null;
      ctx.tab = 'school';
      ctx.karirMain = 'jadwal';
      ctx.refresh();
    });
    root.querySelector('#ov-go').addEventListener('click', () => {
      ctx.tempModal = null;
      ctx.beginYearAdvance();
    });
    return;
  }

  // ===== 2B.5 KEJADIAN ACAK STRES >= 80 (3 PILIHAN) =====
  if (modal.type === 'stress_crisis') {
    const inc = modal.incident || { title: 'Stres Berat', body: 'Stresmu mencapai 80 ke atas!' };
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">PERINGATAN STRES (≥80)</span>
            <span class="tag-pill red">Stres ${state.char.hidden.stres}</span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${pxIcon('warn', 18)}<span>${inc.title}</span></div>
            <div class="bl-prompt">${inc.body}</div>
            <div class="choice-stack">
              <button class="choice-btn" data-scrisis="istirahat"><span class="choice-btn-main">${pxIcon('moon', 15)} <span>Istirahat (Stres −15)</span></span></button>
              <button class="choice-btn" data-scrisis="berobat"><span class="choice-btn-main">${pxIcon('med', 15)} <span>Berobat (Uang −Rp 500 rb, Stres −10, Sehat +10)</span></span></button>
              <button class="choice-btn" data-scrisis="paksakan"><span class="choice-btn-main">${pxIcon('fire', 15)} <span>Paksakan (Stres +5, Sehat −10)</span></span></button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-scrisis]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      if (!ctx.tempModal && state.modalQueue[0]?.type === 'stress_crisis') state.modalQueue.shift();
      const res = resolveStressCrisis(state, b.dataset.scrisis);
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  // ===== 2C.2 RUANGGURU MODE PICKER (ONLINE / OFFLINE) =====
  if (modal.type === 'les_ruangguru_picker') {
    const modes = modal.modes || [];
    root.innerHTML = `
      <div class="modal-backdrop" id="rg-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">RUANGGURU — PILIH MODE</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="bl-prompt">Pilih jenis layanan Ruangguru yang ingin kamu daftar tahun ini:</div>
            <div class="choice-stack">
              ${modes.map((m, idx) => `
                <button class="choice-btn" data-rgm="${idx}" ${m.enrolled ? 'disabled' : ''}>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span><strong>${m.name}</strong></span>
                    <span class="tag-pill ${m.enrolled ? 'mint' : 'cyan'}">${m.enrolled ? 'Aktif' : rp(m.finalPrice) + '/th'}</span>
                  </div>
                  ${m.discountPct > 0 ? `<div style="font-size:11px;color:var(--mint);margin-top:3px;">Diskon Medali ${m.discountPct}% (dari ${rp(m.basePrice)})</div>` : `<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${m.modeLabel === 'Online' ? 'Tanpa diskon medali' : 'Bimbel tatap muka'}</div>`}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#rg-bd').addEventListener('click', (e) => { if (e.target.id === 'rg-bd') closeTemp(); });
    root.querySelectorAll('[data-rgm]').forEach((b) => b.addEventListener('click', () => {
      const m = modes[Number(b.dataset.rgm)];
      if (!m || m.enrolled) return;
      ctx.confirmAction({
        category: 'BIMBEL',
        ico: 'book',
        title: m.name,
        prompt: `Daftar ${m.name} untuk 1 tahun (${rp(m.finalPrice)}${m.discountPct > 0 ? ` · Diskon Medali ${m.discountPct}%` : ''})?`,
        cost: m.finalPrice,
        cta: 'Daftar Sekarang',
        onConfirm: (pay) => enrollLesProgram(state, m, pay)
      });
    }));
    return;
  }

  // ===== 2C.5 MUSIK — PILIH TEMPAT LES (YAMAHA / PURWACARAKA / SANGGAR / GURU PRIVAT) =====
  if (modal.type === 'les_music_venue_picker') {
    const it = modal.item;
    if (!it) { closeTemp(); return; }
    root.innerHTML = `
      <div class="modal-backdrop" id="mv-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">LES ${it.name.toUpperCase()}</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : `<span class="tag-pill cyan">${it.tierLabel}</span>`}
          </div>
          <div class="bl-body">
            <div class="bl-prompt">Pilih tempat les untuk <strong>${it.name}</strong> (Harga dasar jenjangmu: ${rp(it.basePrice)}/th):</div>
            <div class="choice-stack">
              ${it.venues.map((v, idx) => `
                <button class="choice-btn" data-mv="${idx}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span><strong>${v.name}</strong> (${v.mult}×)</span>
                    <span class="tag-pill cyan">${rp(v.finalPrice)}/th</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#mv-bd').addEventListener('click', (e) => { if (e.target.id === 'mv-bd') closeTemp(); });
    root.querySelectorAll('[data-mv]').forEach((b) => b.addEventListener('click', () => {
      const v = it.venues[Number(b.dataset.mv)];
      if (!v) return;
      ctx.confirmAction({
        category: 'LES MUSIK',
        ico: 'guitar',
        title: `${it.name} (${v.name})`,
        prompt: `Daftar les ${it.name} di ${v.name} untuk 1 tahun (${rp(v.finalPrice)})?`,
        cost: v.finalPrice,
        cta: 'Daftar Les Musik',
        onConfirm: (pay) => enrollLesProgram(state, { ...it, venueName: v.name, finalPrice: v.finalPrice }, pay)
      });
    }));
    return;
  }

  // ===== 1.1 WAJIB BUAT KTP UMUR 17 =====
  if (modal.type === 'ktp_mandatory') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">WAJIB KTP — UMUR 17 TAHUN</span>
            <span class="tag-pill cyan">Dukcapil</span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${pxIcon('idcard', 18)}<span>Pembuatan e-KTP Resmi</span></div>
            <div class="bl-prompt">Kamu sudah genap berumur 17 tahun! KTP adalah syarat wajib untuk melamar <strong>semua</strong> pekerjaan dan membuat SIM.</div>
            <div class="choice-stack">
              <button class="btn-primary" id="ktp-now">Buat KTP Sekarang (Gratis)</button>
              <button class="btn-sec" id="ktp-later" style="width:100%;">Lewati Dulu (Bisa Diurus Nanti di Aktivitas)</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#ktp-now').addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      const r = issueKtp(state, false);
      state.modalQueue.shift();
      // Langsung tawarkan pop-up pembuatan SIM setelah KTP jadi (Bagian 1.2)
      state.modalQueue.unshift({ type: 'sim_hub', afterKtp: true });
      ctx.toast(r.msg);
      ctx.save();
      ctx.refresh();
    });
    root.querySelector('#ktp-later').addEventListener('click', () => {
      const lic = ensureLicenseState(state);
      lic.ktpMissed = true;
      addLog(state, 'Aku melewatkan pembuatan KTP saat umur 17. Aku bisa mengurusnya nanti lewat Aktivitas → Lisensi & Dokumen Resmi.');
      closeQueue();
    });
    return;
  }

  // ===== 1.2 SIM HUB — SELURUH 11 GOLONGAN SIM =====
  if (modal.type === 'sim_hub') {
    ensureLicenseState(state);
    const year = currentYear(state);
    root.innerHTML = `
      <div class="modal-backdrop" id="simhub-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">${modal.afterKtp ? 'KTP JADI — BUAT SIM?' : 'GOLONGAN SIM'}</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="bl-prompt">${modal.afterKtp ? 'KTP sudah jadi! Pilih golongan SIM yang ingin diuji sekarang, atau tutup dan urus nanti di Aktivitas.' : 'Pilih golongan SIM untuk mengikuti ujian 5 soal (lulus minimal 4 benar).'}</div>
            <div class="choice-stack" style="max-height:58dvh;overflow-y:auto;padding-right:2px;">
              ${SIM_GOLONGAN.map((g) => {
                const el = getSimEligibility(state, g);
                const cost = eraCost(g.cost, year);
                return `
                  <button class="choice-btn" data-simid="${g.id}" ${!el.ok ? 'disabled' : ''}>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span><strong>${g.label}</strong> — ${g.vehicle}</span>
                      <span class="tag-pill ${el.owned ? 'mint' : el.ok ? 'cyan' : ''}">${el.owned ? `Dimiliki (${el.obtainedYear})` : el.ok ? rp(cost) : 'Terkunci'}</span>
                    </div>
                    ${!el.owned ? `<div style="font-size:11px;color:${el.ok ? 'var(--text-muted)' : 'var(--amber)'};margin-top:3px;">${el.ok ? g.reqText : `${pxIcon('lock', 12)} ${el.reason}`}</div>` : ''}
                  </button>`;
              }).join('')}
            </div>
            <button class="btn-sec" id="sim-close-btn" style="width:100%;margin-top:10px;">Tutup</button>
          </div>
        </div>
      </div>`;
    const dismiss = () => { closeQueue(); };
    root.querySelector('#m-close').addEventListener('click', dismiss);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#sim-close-btn').addEventListener('click', dismiss);
    root.querySelector('#simhub-bd').addEventListener('click', (e) => { if (e.target.id === 'simhub-bd') dismiss(); });
    root.querySelectorAll('[data-simid]').forEach((b) => b.addEventListener('click', () => {
      const g = SIM_GOLONGAN.find((x) => x.id === b.dataset.simid);
      if (!g) return;
      const cost = eraCost(g.cost, year);
      // Pop off queue if this sim_hub came from modalQueue
      if (!ctx.tempModal && state.modalQueue[0]?.type === 'sim_hub') state.modalQueue.shift();
      ctx.confirmAction({
        category: 'UJIAN SIM',
        ico: 'idcard',
        title: `Ujian ${g.label} (${g.vehicle})`,
        prompt: `Ikuti ujian 5 soal ${g.label} (lulus jika benar minimal 4/5)? Jika gagal bisa ulang tahun depan.`,
        cost,
        cta: 'Bayar & Mulai Ujian',
        onConfirm: (pay) => startSimExam(state, g.id, pay)
      });
    }));
    return;
  }

  // ===== 1.2 UJIAN SIM 5 SOAL PER GOLONGAN =====
  if (modal.type === 'sim_exam_modal') {
    if (modal._idx === undefined) { modal._idx = 0; modal._ok = 0; modal._snap = snapshotMetrics(state); }
    const q = modal.questions[modal._idx];
    modal._currentQObj = q;
    modal._hintCtx = 'Lalu lintas & SIM';
    const advanceSim = (isRight) => {
      stopQuizTimer();
      if (isRight) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= modal.questions.length) {
        const res = completeSimExam(state, modal.simId, modal._ok, modal.questions.length);
        ctx.showActionOutcome(res, modal._snap);
      } else {
        renderActiveModal(root, state, ctx);
      }
    };
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">Ujian ${modal.simLabel}</span>
            <span class="meta-inline-light">${modal._idx + 1}/${modal.questions.length}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;">${modal.vehicle} · Lulus minimal benar 4/5</div>
            ${renderQuizAssistHtml(modal, state, q, 'SIM')}
            <div class="modal-body" style="text-align:left;"><strong>${q.q}</strong></div>
            <div class="choice-stack">
              ${q.opts.map((o, i) => `<button class="choice-btn" data-sq5="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    mountQuizAssist(root, modal, state, () => {
      ctx.toast('Waktu habis — soal dilewati.');
      advanceSim(false);
    });
    root.querySelectorAll('[data-sq5]').forEach((b) => b.addEventListener('click', () => {
      advanceSim(Number(b.dataset.sq5) === q.a);
    }));
    return;
  }

  // ===== 1.5 PILIHAN TINGGAL BERSAMA ORANG TUA VS PISAH RUMAH (UMUR 18+) =====
  if (modal.type === 'living_choice') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon amber">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">DEWASA — TEMPAT TINGGAL</span>
            <span class="tag-pill">18+ Th</span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${pxIcon('rumah', 18)}<span>Tinggal Bersama atau Pisah Rumah?</span></div>
            <div class="bl-prompt">Di umur 18 tahun, kamu bisa memilih tetap tinggal bersama orang tua atau pisah rumah mandiri. Pilihan ini bisa diubah lagi nanti di Tab Relasi.</div>
            <div class="choice-stack">
              <button class="choice-btn" id="lv-stay"><span class="choice-btn-main">${pxIcon('rumah', 15)} <span>Tetap Tinggal Bersama Orang Tua (+3 hubungan/th)</span></span></button>
              <button class="choice-btn" id="lv-move"><span class="choice-btn-main">${pxIcon('bag', 15)} <span>Pisah Rumah / Hidup Mandiri (−3 hubungan/th)</span></span></button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#lv-stay').addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      if (!ctx.tempModal && state.modalQueue[0]?.type === 'living_choice') state.modalQueue.shift();
      const res = setLivingArrangement(state, true);
      ctx.showActionOutcome(res, snap);
    });
    root.querySelector('#lv-move').addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      if (!ctx.tempModal && state.modalQueue[0]?.type === 'living_choice') state.modalQueue.shift();
      const res = setLivingArrangement(state, false);
      ctx.showActionOutcome(res, snap);
    });
    return;
  }

  // ===== 1.5 TAMPILAN SILSILAH KELUARGA =====
  // ===== 1.6 BAGAN SILSILAH KELUARGA (GARIS HUBUNG + LEGENDA + SCROLL HORIZONTAL) =====
  if (modal.type === 'family_tree') {
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const npcs = state.npcs || [];

    const byGroup = (groups, lateRe) => npcs.filter((n) =>
      groups.includes(n.group) || (n.group === 'late' && lateRe && lateRe.test(n.role || ''))
    );

    const grandparents = byGroup(['grandparents'], /Kakek|Nenek/i);
    const parents = byGroup(['parents'], /Ayah|Ibu|Papa|Mama/i);
    const nonHeirGen2 = byGroup(['step_parents', 'extended', 'in_laws'], /Om|Tante|Mertua|Tiri/i);
    const partners = byGroup(['partner'], /Suami|Istri|Pasangan/i);
    const siblings = byGroup(['siblings'], /Kakak|Adik|Saudara/i);
    const nonHeirGen3 = byGroup(['step_siblings'], /Saudara Tiri/i);
    const children = byGroup(['children'], /^Anak/i);
    const nonHeirGen4 = byGroup(['step_children', 'nieces'], /Anak Tiri|Keponakan/i);
    const grandchildren = byGroup(['grandchildren'], /Cucu/i);

    const selfNode = {
      id: '__SELF__',
      name: state.char.name,
      role: 'Kamu',
      age: state.char.age,
      alive: state.char.alive,
      isSelf: true,
      nonHeir: false
    };

    const renderNode = (p, nonHeir = false) => {
      const cls = [
        'ft-node',
        p.isSelf ? 'self' : '',
        !p.alive ? 'dead' : 'alive',
        nonHeir ? 'non-heir' : ''
      ].filter(Boolean).join(' ');
      const sub = p.isSelf
        ? `Kamu · ${p.age}`
        : `${esc(p.role)}${!p.alive ? ' · Wafat' : ''}`;
      return `
        <button class="${cls}" data-ftid="${esc(p.id)}">
          <span class="ft-dot ${p.alive ? 'alive' : 'dead'}"></span>
          <div class="ft-name">${esc(p.name)}</div>
          <div class="ft-role">${sub}</div>
        </button>`;
    };

    const renderCoupleOrList = (list, nonHeir = false) => {
      if (!list.length) return '';
      if (list.length === 1) return `<div class="ft-couple">${renderNode(list[0], nonHeir)}</div>`;
      return `
        <div class="ft-couple">
          ${list.map((item, i) => `${i > 0 ? '<span class="ft-couple-bar"></span>' : ''}${renderNode(item, nonHeir)}`).join('')}
        </div>`;
    };

    // Gen 3 items: siblings + (self coupled with partner if any)
    const selfUnitHtml = partners.length
      ? `<div class="ft-couple">${renderNode(selfNode, false)}${partners.map((pt) => `<span class="ft-couple-bar"></span>${renderNode(pt, false)}`).join('')}</div>`
      : renderNode(selfNode, false);

    const gen3Nodes = [
      ...siblings.map((s) => renderNode(s, false)),
      selfUnitHtml
    ];

    const renderChildrenRow = (nodeHtmlList) => {
      if (!nodeHtmlList.length) return '';
      if (nodeHtmlList.length === 1) {
        return `<div class="ft-stem"></div><div class="ft-single-child">${nodeHtmlList[0]}</div>`;
      }
      return `
        <div class="ft-stem"></div>
        <div class="ft-children-row">
          ${nodeHtmlList.map((h) => `<div class="ft-child-col">${h}</div>`).join('')}
        </div>`;
    };

    const nonHeirBranches = [
      ...nonHeirGen2.map((x) => ({ ...x, _nh: true })),
      ...nonHeirGen3.map((x) => ({ ...x, _nh: true })),
      ...nonHeirGen4.map((x) => ({ ...x, _nh: true }))
    ];

    root.innerHTML = `
      <div class="modal-backdrop" id="ft-bd">
        <div class="modal-box modal-box-wide">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('tree', 15)} SILSILAH KELUARGA</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div class="modal-scroll">
            <div class="ft-frame">
              <span class="ft-corner tl"></span>
              <span class="ft-corner tr"></span>
              <span class="ft-corner bl"></span>
              <span class="ft-corner br"></span>

              <div class="ft-viewport">
                <div class="ft-canvas">
                  ${grandparents.length ? `
                    <div class="ft-level">${renderCoupleOrList(grandparents, false)}</div>
                    <div class="ft-stem"></div>
                  ` : ''}

                  ${parents.length ? `
                    <div class="ft-level">${renderCoupleOrList(parents, false)}</div>
                    ${renderChildrenRow(gen3Nodes)}
                  ` : `
                    <div class="ft-level">
                      ${gen3Nodes.length === 1 ? gen3Nodes[0] : `<div class="ft-children-row no-top">${gen3Nodes.map((h) => `<div class="ft-child-col no-top">${h}</div>`).join('')}</div>`}
                    </div>
                  `}

                  ${children.length ? renderChildrenRow(children.map((ch) => renderNode(ch, false))) : ''}

                  ${grandchildren.length ? renderChildrenRow(grandchildren.map((gc) => renderNode(gc, false))) : ''}

                  ${nonHeirBranches.length ? `
                    <div class="ft-nonheir-wrap">
                      <div class="ft-nonheir-lbl">Cabang Non-Pewaris</div>
                      <div class="ft-nonheir-row">
                        ${nonHeirBranches.map((nh) => renderNode(nh, true)).join('')}
                      </div>
                    </div>
                  ` : ''}
                </div>
              </div>

              <div class="ft-legend">
                <span class="ft-leg-item"><span class="ft-leg-box alive"></span> Hidup</span>
                <span class="ft-leg-item"><span class="ft-leg-box dead"></span> Wafat</span>
                <span class="ft-leg-item"><span class="ft-leg-box non-heir"></span> Cabang Non-Pewaris</span>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#ft-bd').addEventListener('click', (e) => { if (e.target.id === 'ft-bd') closeTemp(); });
    root.querySelectorAll('[data-ftid]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.ftid;
      const backRef = { type: 'family_tree' };
      if (id === '__SELF__') { ctx.openModal({ type: 'profile_char', _backModal: backRef }); return; }
      ctx.openModal({ type: 'profile_npc', npcId: id, _backModal: backRef });
    }));
    return;
  }

  if (modal.type === 'action_confirm') {
    const cost = Number(modal.cost) || 0;
    const age = Number(state.char.age) || 0;
    const isTooYoung = age < PURCHASE_CONSTANTS.MIN_SELF_AGE;
    const needsPermission = age >= PURCHASE_CONSTANTS.MIN_SELF_AGE && age < PURCHASE_CONSTANTS.FREE_BUY_AGE;
    const isAdultBuyer = age >= PURCHASE_CONSTANTS.FREE_BUY_AGE;
    const parents = getParents(state);
    const canAskParents = parents.length > 0 && state.char.kkStatus !== 'dicoret';
    const myCash = Math.max(0, state.finance.cash);
    const halfShare = Math.round(cost * PURCHASE_CONSTANTS.SPLIT_DEFAULT_RATIO);
    const showSplit = Boolean(modal._showSplit);
    const defSplit = Math.min(myCash, Math.max(1000, halfShare));
    const splitVal = modal._splitVal !== undefined ? modal._splitVal : defSplit;
    const parentAdd = Math.max(0, cost - splitVal);
    const ribCls = modal.ribbonTone || '';

    root.innerHTML = `
      <div class="modal-backdrop" id="bl-bd">
        <div class="bl-card">
          <div class="bl-ribbon ${ribCls}">
            <button class="bl-close-x" id="m-close" title="Tutup">×</button>
            <span class="bl-ribbon-title">${modal.category || 'AKSI'}</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back" title="Kembali">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${iconFor(modal.ico || 'spark', 18)}<span>${modal.title}</span></div>
            <div class="bl-prompt">${modal.prompt || `Lakukan ${modal.title} hari ini?`}</div>
            ${cost > 0 ? `
              <div class="bl-cost-box">
                <div style="display:flex;justify-content:space-between;"><span>Harga Barang</span><strong>${rp(cost)}</strong></div>
                <div style="display:flex;justify-content:space-between;margin-top:3px;"><span>Saldo Karakter</span><strong style="color:var(--mint);">${rp(myCash)}</strong></div>
                ${canAskParents ? `<div style="display:flex;justify-content:space-between;margin-top:3px;"><span>Penghasilan Ortu</span><strong>${rp(getParentsMonthlyIncome(state))}/bln</strong></div>` : ''}
                ${isTooYoung ? `<div style="margin-top:5px;color:var(--danger);font-weight:700;">Usia di bawah 6 tahun belum bisa membeli sendiri.</div>` : ''}
                ${needsPermission && canAskParents ? `<div style="margin-top:5px;color:var(--amber);font-weight:700;">Usia 6–16 tahun: wajib minta izin orang tua dulu.</div>` : ''}
              </div>
              ${isTooYoung ? `
                <button class="btn-sec" id="act-too-young" disabled style="width:100%;opacity:0.55;cursor:not-allowed;">Belum Bisa Membeli Sendiri (Min 6 Thn)</button>
              ` : needsPermission && canAskParents ? `
                <div class="choice-stack">
                  <button class="btn-primary" id="act-self" ${myCash < cost ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                    ${myCash >= cost ? `Bayar Sendiri (${rp(cost)})` : `Bayar Sendiri — Saldo Kurang (${rp(myCash)})`}
                  </button>
                  <button class="btn-sec" id="act-split-half" style="width:100%;border-color:var(--accent);color:var(--accent);" ${myCash < halfShare ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                    ${myCash >= halfShare ? `Bagi Dua (${rp(halfShare)} / ${rp(cost - halfShare)})` : `Bagi Dua — Saldo Kurang (${rp(halfShare)})`}
                  </button>
                  <button class="btn-sec" id="act-parent-full" style="width:100%;">
                    Minta Dibayari (${rp(cost)})
                  </button>
                </div>
              ` : `
                <div class="choice-stack">
                  <button class="btn-primary" id="act-self" ${myCash < cost ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
                    ${myCash >= cost ? `Bayar Sendiri (${rp(cost)})` : `Saldo Tidak Cukup (${rp(myCash)})`}
                  </button>
                  ${canAskParents ? `
                    <button class="btn-sec" id="act-toggle-split" style="width:100%;border-color:var(--accent);color:var(--accent);">
                      Bagi Dua / Patungan dengan Orang Tua
                    </button>
                    ${showSplit ? `
                      <div class="bl-split-box">
                        <label class="form-label">Nominal uangmu sendiri (maks ${rp(Math.min(myCash, cost))}):</label>
                        <input class="text-input" id="split-inp" type="number" min="0" max="${Math.min(myCash, cost)}" step="5000" value="${splitVal}" />
                        <div class="seg-row" style="margin-top:6px;">
                          <button class="btn-sec" data-spct="0.25" style="flex:1;padding:5px;">25%</button>
                          <button class="btn-sec" data-spct="0.5" style="flex:1;padding:5px;">50%</button>
                          <button class="btn-sec" data-spct="0.75" style="flex:1;padding:5px;">75%</button>
                        </div>
                        <div style="font-size:12px;margin-top:8px;display:flex;justify-content:space-between;">
                          <span>Ditambahi Orang Tua:</span><strong style="color:var(--amber);">${rp(parentAdd)}</strong>
                        </div>
                        <button class="btn-primary" id="act-split-go" style="margin-top:8px;">Ajukan Bagi Dua Ini</button>
                      </div>
                    ` : ''}
                    <button class="btn-sec" id="act-parent-full" style="width:100%;">
                      Minta Dibayari Orang Tua (${rp(cost)})
                    </button>
                  ` : ''}
                </div>
              `}
            ` : `
              <button class="btn-primary" id="act-free-go">${modal.cta || `Lakukan Sekarang`}</button>
            `}
          </div>
        </div>
      </div>`;

    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#bl-bd').addEventListener('click', (e) => { if (e.target.id === 'bl-bd') closeTemp(); });

    const runWithPay = (payment) => {
      const fn = modal.onConfirm;
      const snap = snapshotMetrics(state, modal.npcId || null);
      ctx.tempModal = null;
      const res = fn ? fn(payment) : null;
      if (res && res.parentRefusal && cost > 0 && fn) {
        res.parentRefusal._onDefyConfirm = () => fn({ mode: 'defy_self', selfAmount: cost });
        res.parentRefusal._defySnap = snap;
      }
      ctx.showActionOutcome(res, snap);
    };

    root.querySelector('#act-free-go')?.addEventListener('click', () => runWithPay({ mode: 'free', selfAmount: 0 }));
    root.querySelector('#act-self')?.addEventListener('click', () => runWithPay({ mode: 'self', selfAmount: cost }));
    root.querySelector('#act-split-half')?.addEventListener('click', () => runWithPay({ mode: 'split', selfAmount: halfShare }));
    root.querySelector('#act-parent-full')?.addEventListener('click', () => runWithPay({ mode: 'parent_full', selfAmount: 0 }));
    root.querySelector('#act-toggle-split')?.addEventListener('click', () => {
      modal._showSplit = !modal._showSplit;
      renderActiveModal(root, state, ctx);
    });
    root.querySelector('#split-inp')?.addEventListener('input', (e) => {
      modal._splitVal = Math.max(0, Math.min(Math.min(myCash, cost), Number(e.target.value) || 0));
      const remEl = root.querySelector('.bl-split-box strong');
      if (remEl) remEl.textContent = rp(Math.max(0, cost - modal._splitVal));
    });
    root.querySelectorAll('[data-spct]').forEach((b) => b.addEventListener('click', () => {
      const pct = Number(b.dataset.spct);
      modal._splitVal = Math.min(myCash, Math.round((cost * pct) / 1000) * 1000);
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#act-split-go')?.addEventListener('click', () => {
      const val = Number(root.querySelector('#split-inp')?.value) || 0;
      if (val <= 0) { ctx.toast('Masukkan nominal uangmu sendiri > Rp 0.'); return; }
      runWithPay({ mode: 'split', selfAmount: val });
    });
    return;
  }

  if (modal.type === 'action_result') {
    const val = Math.max(0, Math.min(100, Math.round(Number(modal.barValue) || 0)));
    const col = val <= 20 ? 'var(--stat-red)' : val <= 45 ? 'var(--stat-amber)' : 'var(--stat-green)';
    const deltas = Array.isArray(modal.deltas) ? modal.deltas : [];
    const toneCls = modal.ribbonTone === 'red' ? 'tone-red' : modal.ribbonTone === 'amber' ? 'tone-amber' : '';
    const titleCol = modal.ribbonTone === 'red' ? 'var(--danger)' : modal.ribbonTone === 'amber' ? 'var(--amber)' : 'var(--accent)';
    root.innerHTML = `
      <div class="modal-backdrop" id="bl-res-bd">
        <div class="bl-card result-card ${toneCls}">
          ${modal.ico ? `<div style="margin-bottom:6px;">${iconFor(modal.ico, 26)}</div>` : ''}
          <div style="font-family:var(--font-pixel);font-size:13.5px;color:${titleCol};margin-bottom:8px;">${modal.title || 'SELESAI'}</div>
          <div style="font-size:13.5px;color:var(--text-main);line-height:1.5;">${modal.body || ''}</div>
          ${deltas.length ? `
            <div class="delta-row">
              ${deltas.map((d) => `<span class="delta-pill ${d.isBad ? 'bad' : 'good'}">${d.text}</span>`).join('')}
            </div>
          ` : ''}
          ${modal.barLabel ? `
            <div class="bl-bar-wrap">
              <span class="bl-bar-lbl">${modal.barLabel}</span>
              <div class="bl-bar-track"><div class="bl-bar-fill" style="width:${val}%;background:${col};"></div></div>
              <span class="bl-bar-num">${val}%</span>
            </div>
          ` : '<div style="height:12px;"></div>'}
          <button class="btn-primary" id="bl-res-ok">OK</button>
        </div>
      </div>`;
    const done = () => { closeTemp(); };
    root.querySelector('#bl-res-ok').addEventListener('click', done);
    root.querySelector('#bl-res-bd').addEventListener('click', (e) => { if (e.target.id === 'bl-res-bd') done(); });
    return;
  }


  // ===== 4 VARIED STUDY MINI-GAMES (CONNECT THE DOTS, PATTERN GRID, CARD MATCH, QUICK MATH) =====


  // ===== JOGGING MODAL (PACE + WAKTU + LEVEL SKILL + RISIKO CIDERA AMATIR) =====
  if (modal.type === 'jogging_modal') {
    const sk = state.char.skills?.jogging || 0;
    const lv = getSkillLevel(sk);
    const paceId = modal._pace || 'santai';
    const durId = modal._dur || '15';
    const paceObj = JOGGING_PACES.find((p) => p.id === paceId) || JOGGING_PACES[0];
    const durObj = JOGGING_DURATIONS.find((d) => d.id === durId) || JOGGING_DURATIONS[0];
    const risky = sk < paceObj.riskMinSkill;

    root.innerHTML = `
      <div class="modal-backdrop" id="jog-bd">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">JOGGING</span>
            <span class="tag-pill cyan">${lv.short}</span>
          </div>
          <div class="bl-body">
            <div class="bl-bar-wrap" style="margin:2px 0 12px;">
              <span class="bl-bar-lbl">Skill Jogging</span>
              <div class="bl-bar-track"><div class="bl-bar-fill" style="width:${sk}%;background:var(--mint);"></div></div>
              <span class="bl-bar-num">${sk}%</span>
            </div>
            <div class="form-row" style="text-align:left;">
              <label class="form-label">Pilih Pace (Kecepatan):</label>
              <div class="kv-grid">
                ${JOGGING_PACES.map((p) => `<button class="seg-btn ${paceId === p.id ? 'active' : ''}" data-jpace="${p.id}">${p.label}</button>`).join('')}
              </div>
            </div>
            <div class="form-row" style="text-align:left;">
              <label class="form-label">Pilih Waktu (Durasi):</label>
              <div class="kv-grid">
                ${JOGGING_DURATIONS.map((d) => `<button class="seg-btn ${durId === d.id ? 'active' : ''}" data-jdur="${d.id}">${d.label}</button>`).join('')}
              </div>
            </div>
            ${risky ? `<div class="panel-card" style="border-color:var(--danger);font-size:12px;color:var(--danger);text-align:left;">${pxIcon('warn', 13)} Levelmu masih <strong>${lv.label}</strong> (${sk}%). Memilih <strong>${paceObj.label}</strong> (${durObj.label}) rawan menyebabkan kram/cidera!</div>` : ''}
            <button class="btn-primary" id="jog-go" style="margin-top:4px;">MULAI JOGGING (${paceObj.label} · ${durObj.label})</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#jog-bd').addEventListener('click', (e) => { if (e.target.id === 'jog-bd') closeTemp(); });
    root.querySelectorAll('[data-jpace]').forEach((b) => b.addEventListener('click', () => { modal._pace = b.dataset.jpace; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-jdur]').forEach((b) => b.addEventListener('click', () => { modal._dur = b.dataset.jdur; renderActiveModal(root, state, ctx); }));
    root.querySelector('#jog-go').addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      ctx.tempModal = null;
      const res = runJoggingSession(state, paceId, durId);
      ctx.showActionOutcome(res, snap);
    });
    return;
  }

  // ===== MUSIC PRACTICE PICKER (24 INSTRUMENTS · SKILL PER ALAT · MAX 3x/TAHUN) =====
  if (modal.type === 'music_picker') {
    const year = currentYear(state);
    const used = state.quotas.musicPractice || 0;
    const skMap = state.char.skills?.instruments || {};
    root.innerHTML = `
      <div class="modal-backdrop" id="mus-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">BERLATIH ALAT MUSIK</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="choice-stack" style="max-height:58dvh;overflow-y:auto;padding-right:2px;">
              ${INSTRUMENTS_24.map((ins) => {
                const locked = (ins.minYear && year < ins.minYear) || used >= 3;
                const val = skMap[ins.id] || 0;
                const lv = getSkillLevel(val);
                const c = eraCost(ins.cost, year);
                return `
                  <button class="choice-btn" data-ins="${ins.id}" ${locked ? 'disabled' : ''}>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span class="choice-btn-main">${pxIcon('music', 14)} <span>${ins.name}</span></span>
                      <span class="tag-pill ${val > 0 ? 'mint' : ''}">${ins.minYear && year < ins.minYear ? `Era ${ins.minYear}+` : `${lv.short} · ${rp(c)}`}</span>
                    </div>
                    <div class="mini-bar" style="margin-top:5px;"><div class="mini-fill" style="width:${val}%;background:var(--accent);"></div></div>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#mus-bd').addEventListener('click', (e) => { if (e.target.id === 'mus-bd') closeTemp(); });
    root.querySelectorAll('[data-ins]').forEach((b) => b.addEventListener('click', () => {
      const ins = INSTRUMENTS_24.find((x) => x.id === b.dataset.ins);
      if (!ins) return;
      const c = eraCost(ins.cost, year);
      const val = skMap[ins.id] || 0;
      ctx.confirmAction({
        category: 'LATIHAN MUSIK',
        ico: 'guitar',
        title: ins.name,
        prompt: `Latihan ${ins.name} (Saat ini: ${getSkillLevel(val).short} · ${val}%).`,
        _backModal: { type: 'music_picker', _backModal: modal._backModal || null },
        cost: c,
        cta: 'Mulai Latihan',
        onConfirm: (pay) => runInstrumentSession(state, ins.id, pay)
      });
    }));
    return;
  }

  // ===== 3.1 RAPOR PER KELAS + TRANSKRIP GPA (delegated to ui/report-card-modal.js) =====
  if (modal.type === 'report_card') {
    renderReportCardModal(root, state, ctx, modal, {
      closeQueue,
      closeTemp,
      rerender: () => renderActiveModal(root, state, ctx)
    });
    return;
  }

  if (modal.type === 'grad_study_hub') {
    renderGradStudyModal(root, state, ctx, modal, {
      closeTemp,
      rerender: () => renderActiveModal(root, state, ctx)
    });
    return;
  }

  // ===== TOKO BUKU & KOLEKSI BACAAN (1 MENU RAPI DENGAN FILTER GENRE) =====
  if (modal.type === 'bookstore_picker') {
    const year = currentYear(state);
    const filter = modal._filter || 'semua';
    const ownedList = state.char.ownedBooks || [];
    const books = BOOK_CATALOG.filter((b) => filter === 'semua' || b.genre === filter);

    root.innerHTML = `
      <div class="modal-backdrop" id="bs-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">TOKO BUKU & KOLEKSI</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="chip-row" style="justify-content:center;margin-bottom:8px;">
              ${[
                ['semua', 'Semua'],
                ['fiksi', 'Fiksi'],
                ['non_fiksi', 'Non-Fiksi'],
                ['brainrot', 'Komik / Brainrot']
              ].map(([id, lbl]) => `<button class="chip-btn ${filter === id ? 'active' : ''}" data-bf="${id}">${lbl}</button>`).join('')}
            </div>
            <div class="choice-stack">
              ${books.map((bk) => {
                const owned = ownedList.includes(bk.id);
                const locked = state.char.age < bk.minAge;
                const price = eraCost(bk.cost, year);
                return `
                  <button class="choice-btn" data-bkid="${bk.id}" ${locked ? 'disabled' : ''}>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span class="choice-btn-main">${pxIcon(owned ? 'book' : 'bag', 14)} <span>${bk.name}</span></span>
                      <span class="tag-pill ${owned ? 'mint' : bk.genre === 'fiksi' ? 'pink' : bk.genre === 'non_fiksi' ? 'cyan' : 'amber'}">${locked ? `Min ${bk.minAge} th` : owned ? 'Milikmu · Baca' : rp(price)}</span>
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#bs-bd').addEventListener('click', (e) => { if (e.target.id === 'bs-bd') closeTemp(); });
    root.querySelectorAll('[data-bf]').forEach((b) => b.addEventListener('click', () => { modal._filter = b.dataset.bf; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-bkid]').forEach((b) => b.addEventListener('click', () => {
      const bk = BOOK_CATALOG.find((x) => x.id === b.dataset.bkid);
      if (!bk) return;
      const owned = (state.char.ownedBooks || []).includes(bk.id);
      if (owned) {
        const snap = snapshotMetrics(state);
        const res = startReadingBook(state, bk, 'Dari Rak Bukumu');
        ctx.showActionOutcome(res, snap);
        return;
      }
      const price = eraCost(bk.cost, year);
      ctx.confirmAction({
        category: 'TOKO BUKU',
        ribbonTone: bk.genre === 'fiksi' ? 'amber' : 'mint',
        ico: 'book',
        title: bk.name,
        prompt: `Beli buku ${bk.genreLabel} ini (${rp(price)}) lalu langsung baca?`,
        cost: price,
        cta: 'Minta Izin & Beli Buku',
        onConfirm: (pay) => runActivityOption(state, 'mind_body', `book_${bk.id}`, pay)
      });
    }));
    return;
  }

  // ===== FREELANCER RATE & HOURLY DURATION PICKER =====
  if (modal.type === 'freelance_rate_modal') {
    const gig = FREELANCE_GIGS.find((g) => g.id === modal.gigId);
    if (!gig) { closeTemp(); return; }
    const year = currentYear(state);
    const rates = [
      { mult: 0.8, label: `${rp(eraCost(Math.round(gig.basePay * 0.8), year))} / ${gig.unit} (Hemat · Cepat Laku)` },
      { mult: 1.0, label: `${rp(eraCost(gig.basePay, year))} / ${gig.unit} (Standar)` },
      { mult: 1.3, label: `${rp(eraCost(Math.round(gig.basePay * 1.3), year))} / ${gig.unit} (Agak Tinggi)` },
      { mult: 1.6, label: `${rp(eraCost(Math.round(gig.basePay * 1.6), year))} / ${gig.unit} (Mahal · Risiko Ditolak)` }
    ];
    const selMult = modal._mult ?? 1.0;
    const selHours = modal._hours ?? (gig.defaultHours || 2);
    const calcEst = (m, h) => {
      const unit = eraCost(Math.round(gig.basePay * m), year);
      return gig.hourly ? `${h} jam × ${rp(unit)}/jam = ${rp(unit * h)}` : rp(unit);
    };

    root.innerHTML = `
      <div class="modal-backdrop" id="fl-bd">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">FREELANCER (${gig.hourly ? 'PER JAM' : 'PER ORDER'})</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${iconFor(gig.ico || 'wrench', 18)}<span>${gig.title}</span></div>
            <div class="bl-prompt">Dibayar fleksibel per order dan <strong>tidak mengikat</strong> jam di Jadwal Mingguan.</div>
            <div class="form-row" style="text-align:left;">
              <label class="form-label">Pilih tarifmu:</label>
              <select class="select-input" id="fl-rate-sel">
                ${rates.map((rt) => `<option value="${rt.mult}" ${rt.mult === selMult ? 'selected' : ''}>${rt.label}</option>`).join('')}
              </select>
            </div>
            ${gig.hourly ? `
              <div class="form-row" style="text-align:left;">
                <label class="form-label">Durasi kerja (<strong id="fl-hr-val">${selHours} jam</strong>):</label>
                <input type="range" id="fl-hr-rng" min="${gig.minHours || 1}" max="${gig.maxHours || 6}" step="1" value="${selHours}" style="width:100%;" />
              </div>
            ` : ''}
            <div class="panel-card" style="font-size:12px;color:var(--mint);margin:8px 0 12px;" id="fl-est">Estimasi upah: <strong>${calcEst(selMult, selHours)}</strong></div>
            <button class="btn-primary" id="fl-post-btn">Tawarkan Jasa</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#fl-bd').addEventListener('click', (e) => { if (e.target.id === 'fl-bd') closeTemp(); });
    const updateEst = () => {
      const m = Number(root.querySelector('#fl-rate-sel')?.value) || 1.0;
      const h = Number(root.querySelector('#fl-hr-rng')?.value) || selHours;
      modal._mult = m;
      modal._hours = h;
      const hv = root.querySelector('#fl-hr-val');
      const est = root.querySelector('#fl-est');
      if (hv) hv.textContent = `${h} jam`;
      if (est) est.innerHTML = `Estimasi upah: <strong>${calcEst(m, h)}</strong>`;
    };
    root.querySelector('#fl-rate-sel').addEventListener('change', updateEst);
    root.querySelector('#fl-hr-rng')?.addEventListener('input', updateEst);
    root.querySelector('#fl-post-btn').addEventListener('click', () => {
      const m = Number(root.querySelector('#fl-rate-sel').value) || 1.0;
      const h = Number(root.querySelector('#fl-hr-rng')?.value) || selHours;
      const snap = snapshotMetrics(state);
      ctx.tempModal = null;
      const res = runFreelanceGig(state, gig.id, m, h);
      ctx.showActionOutcome(res, snap);
    });
    return;
  }

  if (modal.type === 'minigame_study') {
    const kind = modal.studyGameKind || 'connect_dots';
    const snap = modal._snap || (modal._snap = snapshotMetrics(state));

    if (kind === 'connect_dots') {
      if (!modal._dots) {
        const rng = getRng(state);
        // Place 8 dots on non-overlapping cells of a 4x2 grid with jitter
        const cells = [];
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 4; c++) {
            cells.push({
              x: 14 + c * 24 + rng.int(-5, 5),
              y: 26 + r * 48 + rng.int(-10, 10)
            });
          }
        }
        // Shuffle positions so numbers 1..8 aren't trivially left-to-right
        for (let i = cells.length - 1; i > 0; i--) {
          const j = rng.int(0, i);
          [cells[i], cells[j]] = [cells[j], cells[i]];
        }
        modal._dots = cells.map((pt, idx) => ({ num: idx + 1, x: pt.x, y: pt.y }));
        modal._next = 1;
        modal._mistakes = 0;
      }
      const connected = modal._dots.filter((d) => d.num < modal._next);
      const linesSvg = connected.slice(1).map((d, i) => {
        const prev = connected[i];
        return `<line x1="${prev.x}%" y1="${prev.y}%" x2="${d.x}%" y2="${d.y}%" stroke="var(--mint)" stroke-width="3" stroke-linecap="round" />`;
      }).join('');

      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="bl-card">
            <div class="bl-ribbon mint">
              <button class="bl-close-x" id="st-quit">×</button>
              <span class="bl-ribbon-title">CONNECT THE DOTS (1 → 8)</span>
              <span class="tag-pill">${modal._next - 1}/8</span>
            </div>
            <div class="bl-body">
              <div style="font-size:12.5px;color:var(--text-muted);">Ketuk titik secara berurutan dari <strong>1</strong> sampai <strong>8</strong> (Salah: ${modal._mistakes}/3)</div>
              <div class="dots-arena">
                <svg class="dots-svg">${linesSvg}</svg>
                ${modal._dots.map((d) => {
                  const done = d.num < modal._next;
                  const isNext = d.num === modal._next;
                  return `<button class="dot-node ${done ? 'done' : isNext ? 'next' : ''}" style="left:${d.x}%;top:${d.y}%;" data-dot="${d.num}">${d.num}</button>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>`;
      root.querySelector('#st-quit').addEventListener('click', () => {
        const res = completeStudyMiniGame(state, false, 'Connect the Dots');
        ctx.showActionOutcome(res, snap);
      });
      root.querySelectorAll('[data-dot]').forEach((b) => b.addEventListener('click', () => {
        const n = Number(b.dataset.dot);
        if (n === modal._next) {
          modal._next += 1;
          if (modal._next > 8) {
            const res = completeStudyMiniGame(state, true, 'Connect the Dots');
            ctx.showActionOutcome(res, snap);
            return;
          }
        } else if (n > modal._next) {
          modal._mistakes += 1;
          if (modal._mistakes >= 3) {
            const res = completeStudyMiniGame(state, false, 'Connect the Dots');
            ctx.showActionOutcome(res, snap);
            return;
          }
        }
        renderActiveModal(root, state, ctx);
      }));
      return;
    }

    if (kind === 'pattern_grid') {
      if (!modal._seq) {
        const rng = getRng(state);
        modal._seq = [];
        while (modal._seq.length < 4) {
          const idx = rng.int(0, 8);
          if (!modal._seq.includes(idx)) modal._seq.push(idx);
        }
        modal._phase = 'show';
        modal._inp = [];
      }
      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="bl-card">
            <div class="bl-ribbon mint">
              <button class="bl-close-x" id="st-quit">×</button>
              <span class="bl-ribbon-title">POLA LAMPU 3×3</span>
              <span class="tag-pill">${modal._inp.length}/4</span>
            </div>
            <div class="bl-body">
              <div style="font-size:12.5px;color:var(--text-muted);">${modal._phase === 'show' ? 'Hafalkan urutan angka 1 → 4 pada kotak menyala!' : 'Ketuk 4 kotak sesuai urutan 1 → 4 tadi!'}</div>
              <div class="grid-3x3">
                ${Array.from({ length: 9 }).map((_, idx) => {
                  const seqPos = modal._seq.indexOf(idx);
                  const inpPos = modal._inp.indexOf(idx);
                  const lit = modal._phase === 'show' && seqPos >= 0;
                  const hit = modal._phase === 'play' && inpPos >= 0;
                  return `<button class="pat-cell ${lit ? 'lit' : hit ? 'hit' : ''}" data-pcell="${idx}" ${modal._phase === 'show' ? 'disabled' : ''}>${lit ? seqPos + 1 : hit ? inpPos + 1 : ''}</button>`;
                }).join('')}
              </div>
              ${modal._phase === 'show' ? `<button class="btn-primary" id="pat-start">Sudah Hafal, Mulai!</button>` : ''}
            </div>
          </div>
        </div>`;
      root.querySelector('#st-quit').addEventListener('click', () => {
        ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Pola Lampu 3×3'), snap);
      });
      root.querySelector('#pat-start')?.addEventListener('click', () => { modal._phase = 'play'; renderActiveModal(root, state, ctx); });
      root.querySelectorAll('[data-pcell]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.dataset.pcell);
        const expected = modal._seq[modal._inp.length];
        if (idx !== expected) {
          ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Pola Lampu 3×3'), snap);
          return;
        }
        modal._inp.push(idx);
        if (modal._inp.length >= 4) {
          ctx.showActionOutcome(completeStudyMiniGame(state, true, 'Pola Lampu 3×3'), snap);
          return;
        }
        renderActiveModal(root, state, ctx);
      }));
      return;
    }

    if (kind === 'card_match') {
      if (!modal._cards) {
        const rng = getRng(state);
        const syms = ['math', 'med', 'globe', 'book', 'math', 'med', 'globe', 'book'];
        for (let i = syms.length - 1; i > 0; i--) {
          const j = rng.int(0, i);
          [syms[i], syms[j]] = [syms[j], syms[i]];
        }
        modal._cards = syms.map((s, i) => ({ i, s, matched: false }));
        modal._open = [];
        modal._moves = 0;
        modal._maxMoves = 8;
      }
      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="bl-card">
            <div class="bl-ribbon mint">
              <button class="bl-close-x" id="st-quit">×</button>
              <span class="bl-ribbon-title">COCOKKAN KARTU</span>
              <span class="tag-pill">${modal._moves}/${modal._maxMoves}</span>
            </div>
            <div class="bl-body">
              <div style="font-size:12.5px;color:var(--text-muted);">Temukan 4 pasang simbol yang sama dalam maksimal ${modal._maxMoves} percobaan!</div>
              <div class="grid-4x2">
                ${modal._cards.map((c) => {
                  const show = c.matched || modal._open.includes(c.i);
                  return `<button class="mem-card ${c.matched ? 'matched' : show ? 'open' : ''}" data-cm="${c.i}" ${show ? 'disabled' : ''}>${show ? pxIcon(c.s, 22) : '?'}</button>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>`;
      root.querySelector('#st-quit').addEventListener('click', () => {
        ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Cocokkan Kartu'), snap);
      });
      root.querySelectorAll('[data-cm]').forEach((b) => b.addEventListener('click', () => {
        if (modal._lock) return;
        const idx = Number(b.dataset.cm);
        modal._open.push(idx);
        if (modal._open.length === 2) {
          modal._moves += 1;
          const [a, c2] = [modal._cards[modal._open[0]], modal._cards[modal._open[1]]];
          if (a.s === c2.s) {
            a.matched = true; c2.matched = true;
            modal._open = [];
            if (modal._cards.every((x) => x.matched)) {
              ctx.showActionOutcome(completeStudyMiniGame(state, true, 'Cocokkan Kartu'), snap);
              return;
            }
          } else {
            modal._lock = true;
            renderActiveModal(root, state, ctx);
            setTimeout(() => {
              modal._open = [];
              modal._lock = false;
              if (modal._moves >= modal._maxMoves) {
                ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Cocokkan Kartu'), snap);
              } else {
                renderActiveModal(root, state, ctx);
              }
            }, 620);
            return;
          }
          if (modal._moves >= modal._maxMoves && !modal._cards.every((x) => x.matched)) {
            ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Cocokkan Kartu'), snap);
            return;
          }
        }
        renderActiveModal(root, state, ctx);
      }));
      return;
    }

    // quick_math (3 rapid mental math challenges)
    if (!modal._qs) {
      const rng = getRng(state);
      const hard = state.char.age >= 13;
      modal._qs = Array.from({ length: 3 }).map(() => {
        const a = rng.int(hard ? 12 : 4, hard ? 45 : 18);
        const b = rng.int(hard ? 6 : 3, hard ? 25 : 12);
        const op = rng.pick(hard ? ['+', '−', '×'] : ['+', '−']);
        const ans = op === '+' ? a + b : op === '−' ? a - b : a * b;
        const set = new Set([ans]);
        while (set.size < 4) set.add(ans + rng.pick([-6, -4, -2, -1, 1, 2, 3, 5, 8]));
        const opts = [...set].sort(() => rng.next() - 0.5);
        return { q: `${a} ${op} ${b} = ?`, opts, a: opts.indexOf(ans) };
      });
      modal._idx = 0; modal._ok = 0;
    }
    const mq = modal._qs[modal._idx];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <button class="bl-close-x" id="st-quit">×</button>
            <span class="bl-ribbon-title">HITUNG CEPAT</span>
            <span class="tag-pill">${modal._idx + 1}/3</span>
          </div>
          <div class="bl-body">
            <div style="font-family:var(--font-pixel);font-size:22px;color:var(--accent);margin:14px 0;">${mq.q}</div>
            <div class="kv-grid">
              ${mq.opts.map((o, i) => `<button class="choice-btn" style="text-align:center;font-size:16px;" data-qm="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#st-quit').addEventListener('click', () => {
      ctx.showActionOutcome(completeStudyMiniGame(state, false, 'Hitung Cepat'), snap);
    });
    root.querySelectorAll('[data-qm]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.qm) === mq.a) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= 3) {
        ctx.showActionOutcome(completeStudyMiniGame(state, modal._ok >= 2, 'Hitung Cepat'), snap);
      } else {
        renderActiveModal(root, state, ctx);
      }
    }));
    return;
  }

  // ===== LIBRARY BOOK PICKER (GRATIS!) =====
  if (modal.type === 'library_picker') {
    const avail = BOOK_CATALOG.filter((b) => state.char.age >= b.minAge);
    root.innerHTML = `
      <div class="modal-backdrop" id="lib-bd">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">PERPUSTAKAAN (GRATIS)</span>
            ${modal._backModal ? '<button class="bl-back-x" id="m-back">‹</button>' : '<span style="width:26px;"></span>'}
          </div>
          <div class="bl-body">
            <div class="bl-prompt">Pilih buku untuk dibaca gratis hari ini:</div>
            <div class="choice-stack">
              ${avail.map((bk) => `
                <button class="choice-btn" data-lib="${bk.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span class="choice-btn-main">${pxIcon('book', 14)} <span>${bk.name}</span></span>
                    <span class="tag-pill ${bk.genre === 'fiksi' ? 'pink' : bk.genre === 'non_fiksi' ? 'cyan' : 'amber'}">${bk.genreLabel}</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#lib-bd').addEventListener('click', (e) => { if (e.target.id === 'lib-bd') closeTemp(); });
    root.querySelectorAll('[data-lib]').forEach((b) => b.addEventListener('click', () => {
      const bk = BOOK_CATALOG.find((x) => x.id === b.dataset.lib);
      if (!bk) return;
      const snap = snapshotMetrics(state);
      const res = startReadingBook(state, bk, 'Perpustakaan (Gratis)');
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  // ===== BOOK COMPREHENSION QUIZ (FIKSI -> KREATIVITAS | NON-FIKSI -> KECERDASAN) =====
  if (modal.type === 'minigame_book_quiz') {
    const bk = BOOK_CATALOG.find((x) => x.id === modal.bookId);
    if (!bk || !bk.quiz?.length) { closeTemp(); return; }
    if (modal._idx === undefined) { modal._idx = 0; modal._ok = 0; modal._snap = snapshotMetrics(state); }
    const q = bk.quiz[modal._idx];
    modal._currentQObj = q;
    modal._hintCtx = bk.genreLabel || 'Literasi';
    const advanceBook = (isRight) => {
      stopQuizTimer();
      if (isRight) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= bk.quiz.length) {
        const res = completeBookQuiz(state, bk.id, modal._ok, bk.quiz.length, modal.sourceLabel || '');
        ctx.showActionOutcome(res, modal._snap);
      } else {
        renderActiveModal(root, state, ctx);
      }
    };
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon ${bk.genre === 'fiksi' ? 'amber' : 'mint'}">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">Kuis Buku (${bk.genreLabel})</span>
            <span class="meta-inline-light">${modal._idx + 1}/${bk.quiz.length}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:12px;color:var(--accent);font-weight:800;margin-bottom:6px;">${bk.name}</div>
            ${renderQuizAssistHtml(modal, state, q, bk.genreLabel || 'Buku')}
            <div class="modal-body" style="text-align:left;"><strong>${q.q}</strong></div>
            <div class="choice-stack">
              ${q.opts.map((o, i) => `<button class="choice-btn" data-bq="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    mountQuizAssist(root, modal, state, () => {
      ctx.toast('Waktu habis — soal dilewati.');
      advanceBook(false);
    });
    root.querySelectorAll('[data-bq]').forEach((b) => b.addEventListener('click', () => {
      advanceBook(Number(b.dataset.bq) === q.a);
    }));
    return;
  }

  // ===== JOB INTERVIEW MODAL =====
  if (modal.type === 'job_interview') {
    const q = modal.question;
    const snap = modal._snap || (modal._snap = snapshotMetrics(state));
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="bl-close-x" id="m-close">×</button>
            <span class="bl-ribbon-title">WAWANCARA KERJA</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body">
            <div class="modal-body" style="text-align:left;"><strong>${q.q}</strong></div>
            <div class="choice-stack">
              ${q.opts.map((o, i) => `<button class="choice-btn" data-iv="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelectorAll('[data-iv]').forEach((b) => b.addEventListener('click', () => {
      const well = Number(b.dataset.iv) === q.good;
      const res = finalizeJobApplication(state, modal.jobId, well);
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  // ===== PROMOTION 3-QUESTION PROFESSIONAL MINI-GAME =====
  if (modal.type === 'promo_quiz') {
    if (modal._idx === undefined) { modal._idx = 0; modal._ok = 0; modal._snap = snapshotMetrics(state); }
    const q = modal.questions[modal._idx];
    modal._currentQObj = q;
    modal._hintCtx = 'Karier & Profesi';
    const advancePromo = (isRight) => {
      stopQuizTimer();
      if (isRight) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= modal.questions.length) {
        const res = resolvePromotionQuiz(state, modal._ok);
        ctx.showActionOutcome(res, modal._snap);
      } else {
        renderActiveModal(root, state, ctx);
      }
    };
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">Uji Promosi Profesi</span>
            <span class="meta-inline-light">${modal._idx + 1}/${modal.questions.length}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;">Benar 3/3 = Naik Jabatan · Benar 2/3 = Naik Gaji &amp; Bos+</div>
            ${renderQuizAssistHtml(modal, state, q, 'Profesi')}
            <div class="modal-body" style="text-align:left;"><strong>${q.q}</strong></div>
            <div class="choice-stack">
              ${q.opts.map((o, i) => `<button class="choice-btn" data-pq="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    mountQuizAssist(root, modal, state, () => {
      ctx.toast('Waktu habis — soal dilewati.');
      advancePromo(false);
    });
    root.querySelectorAll('[data-pq]').forEach((b) => b.addEventListener('click', () => {
      advancePromo(Number(b.dataset.pq) === q.a);
    }));
    return;
  }

  // ===== COWORKER / BOS INTERACTION MODAL =====
  if (modal.type === 'coworker_modal') {
    const cw = state.career.coworkers?.find((x) => x.id === modal.cwId);
    if (!cw) { closeTemp(); return; }
    const tab = modal._tab || 'aksi';
    root.innerHTML = `
      <div class="modal-backdrop" id="cw-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${cw.name} ${cw.isBoss ? '(BOS)' : ''}</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <div class="avatar-frame"><canvas id="cw-av"></canvas></div>
            <div>
              <div style="font-weight:800;font-size:13.5px;">${cw.job} (${cw.age} th)</div>
              <div style="font-size:11.5px;color:var(--text-muted);">Watak: ${cw.trait} · Profesionalisme ${cw.professionalism}%</div>
            </div>
          </div>
          <div class="seg-row" style="margin-bottom:10px;">
            <button class="seg-btn ${tab === 'aksi' ? 'active' : ''}" data-cwtab="aksi">Interaksi Kantor</button>
            <button class="seg-btn ${tab === 'profil' ? 'active' : ''}" data-cwtab="profil">Profil Rekan</button>
          </div>
          ${tab === 'profil' ? `
            <div class="kv-grid">
              <div class="kv-box"><div class="kv-k">Kedekatan</div><div class="kv-v">${cw.closeness}%</div></div>
              <div class="kv-box"><div class="kv-k">Kepercayaan</div><div class="kv-v">${cw.trust ?? 60}%</div></div>
              <div class="kv-box"><div class="kv-k">Profesionalisme</div><div class="kv-v">${cw.professionalism}%</div></div>
              <div class="kv-box"><div class="kv-k">Watak</div><div class="kv-v">${cw.trait}</div></div>
            </div>
          ` : cw.isBoss ? `
            <div class="choice-stack">
              <button class="choice-btn" data-cwact="progress_report"><span class="choice-btn-main">${pxIcon('journal', 15)} <span>Laporan Progres & Inisiatif Kerja</span></span></button>
              <button class="choice-btn" data-cwact="suck_up"><span class="choice-btn-main">${pxIcon('spark', 15)} <span>Puji / Cari Muka (Bos+, Rekan−)</span></span></button>
              <button class="choice-btn" data-cwact="lunch"><span class="choice-btn-main">${pxIcon('food', 15)} <span>Ajak Makan Siang</span></span></button>
              <button class="choice-btn" data-cwact="coffee"><span class="choice-btn-main">${pxIcon('coffee', 15)} <span>Ngopi & Diskusi Karier</span></span></button>
              <button class="choice-btn" data-cwact="protest"><span class="choice-btn-main">${pxIcon('fire', 15)} <span>Protes Beban Kerja</span></span></button>
              <button class="choice-btn" data-cwact="report_hrd"><span class="choice-btn-main">${pxIcon('scale', 15)} <span>Laporkan ke HRD</span></span></button>
            </div>
          ` : `
            <div class="choice-stack">
              <button class="choice-btn" data-cwact="lunch"><span class="choice-btn-main">${pxIcon('food', 15)} <span>Ajak Makan Siang / Kantin</span></span></button>
              <button class="choice-btn" data-cwact="coffee"><span class="choice-btn-main">${pxIcon('coffee', 15)} <span>Ngopi di Pantry / Warkop</span></span></button>
              <button class="choice-btn" data-cwact="arisan"><span class="choice-btn-main">${pxIcon('people', 15)} <span>Ikut Arisan / Patungan Kado Kantor</span></span></button>
              <button class="choice-btn" data-cwact="ask_help"><span class="choice-btn-main">${pxIcon('game', 15)} <span>Minta Bantuan Tugas / Kolaborasi</span></span></button>
              <button class="choice-btn" data-cwact="help_cw"><span class="choice-btn-main">${pxIcon('gym', 15)} <span>Bantu Kerjaan / Gantikan Shift</span></span></button>
              <button class="choice-btn" data-cwact="gossip"><span class="choice-btn-main">${pxIcon('chat', 15)} <span>Gosip / Gibah Kantor</span></span></button>
              <button class="choice-btn" data-cwact="titip_absen"><span class="choice-btn-main">${pxIcon('clock', 15)} <span>Titip Absen Saat Telat (Risiko SP)</span></span></button>
              ${!isNpcInRelasi(state, cw.id) ? `<button class="choice-btn" data-cwact="befriend"><span class="choice-btn-main">${pxIcon('people', 15)} <span>Ajak Berteman</span></span></button>` : ''}
              ${canAskOutNpc(state, cw) ? `<button class="choice-btn" data-cwact="cinlok"><span class="choice-btn-main">${pxIcon('rel', 15)} <span>Goda / Ajak Pacaran (Cinlok)</span></span></button>` : ''}
              <button class="choice-btn" data-cwact="insult"><span class="choice-btn-main">${pxIcon('bolt', 15)} <span>Sindir / Usilin</span></span></button>
              <button class="choice-btn" data-cwact="report_hrd"><span class="choice-btn-main">${pxIcon('scale', 15)} <span>Laporkan ke Bos / HRD</span></span></button>
            </div>
          `}
        </div>
      </div>`;
    drawPixelAvatar(root.querySelector('#cw-av'), cw);
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#cw-bd').addEventListener('click', (e) => { if (e.target.id === 'cw-bd') closeTemp(); });
    root.querySelectorAll('[data-cwtab]').forEach((b) => b.addEventListener('click', () => { modal._tab = b.dataset.cwtab; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-cwact]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, cw.id);
      const res = interactCoworker(state, cw.id, b.dataset.cwact);
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  // ===== FIRED (PHK) & BEG FOR JOB BACK MODAL =====
  if (modal.type === 'fired_modal') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">SURAT PEMECATAN (PHK)</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body">
            <div class="bl-item-head">${pxIcon('bag', 18)}<span>${modal.oldJob?.company || 'Kantor'}</span></div>
            <div class="bl-prompt">Kamu resmi diberhentikan dari posisi <strong>${modal.oldJob?.title || ''}</strong> karena ${modal.reason}.</div>
            <div class="choice-stack">
              <button class="choice-btn" id="fr-beg"><span class="choice-btn-main">${pxIcon('pray', 15)} <span>Mohon Kesempatan Terakhir ke Atasan</span></span></button>
              <button class="choice-btn" id="fr-accept"><span class="choice-btn-main">${pxIcon('bag', 15)} <span>Terima dengan Lapang Dada</span></span></button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#fr-beg').addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      state.modalQueue.shift();
      const res = begJobBack(state, modal.oldJob);
      ctx.showActionOutcome(res, snap);
    });
    root.querySelector('#fr-accept').addEventListener('click', () => closeQueue());
    return;
  }

  if (modal.type === 'edu_quiz') {
    if (modal._idx === undefined) {
      modal._idx = 0;
      modal._correct = 0;
      modal._helpUsed = false;
      modal._hidden = [];
      modal._subjStats = {};
    }
    let q = modal.questions[modal._idx];
    if (q && !q._shuffled && Array.isArray(q.opts) && q.opts.length > 1) {
      const idx = q.opts.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      q = { ...q, opts: idx.map((k) => q.opts[k]), a: idx.indexOf(q.a), _shuffled: true };
      modal.questions[modal._idx] = q;
    }
    modal._currentQObj = q;
    modal._hintCtx = q.subject || 'Pelajaran';
    const advanceEdu = (isRight) => {
      stopQuizTimer();
      if (isRight) modal._correct += 1;
      if (q.subject) {
        if (!modal._subjStats[q.subject]) modal._subjStats[q.subject] = { right: 0, wrong: 0, total: 0 };
        modal._subjStats[q.subject].total += 1;
        if (isRight) modal._subjStats[q.subject].right += 1;
        else modal._subjStats[q.subject].wrong += 1;
      }
      modal._idx += 1;
      modal._hidden = [];
      if (modal._idx >= modal.questions.length) {
        const fin = modal.isFinal;
        const cor = modal._correct;
        const tot = modal.questions.length;
        const sRes = { ...modal._subjStats };
        const qMeta = {
          expectedJenjang: modal.expectedJenjang,
          expectedDegree: modal.expectedDegree
        };
        state.modalQueue.shift();
        const qOut = resolveQuizResult(state, fin, cor, tot, sRes, qMeta);
        ctx.toast(qOut?.stale ? qOut.msg : `Skor ujian: ${cor}/${tot} (${tot - cor} salah)`);
        ctx.save();
        ctx.refresh();
      } else {
        renderActiveModal(root, state, ctx);
      }
    };
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${modal.title}</div>
            <span class="meta-inline">${modal._idx + 1} / ${modal.questions.length}</span>
          </div>
          ${q.subject ? `<div style="font-size:11.5px;color:var(--mint);font-weight:700;margin-bottom:6px;">Mata Pelajaran: ${q.subject}</div>` : ''}
          ${renderQuizAssistHtml(modal, state, q, q.subject || 'Ujian')}
          <div class="modal-body"><strong>${q.q}</strong></div>
          <div class="choice-stack">
            ${q.opts.map((o, i) => `
              <button class="choice-btn" data-opt="${i}" ${modal._hidden.includes(i) ? 'disabled' : ''}>${o}</button>
            `).join('')}
          </div>
          ${modal.hasHelp && !modal._helpUsed ? `<div style="margin-top:10px;"><button class="btn-sec" id="btn-help-quiz">Bantuan Belajar (Hapus 2 Opsi Salah)</button></div>` : ''}
        </div>
      </div>`;
    mountQuizAssist(root, modal, state, () => {
      ctx.toast('Waktu habis — soal dianggap belum terjawab.');
      advanceEdu(false);
    });
    root.querySelector('#btn-help-quiz')?.addEventListener('click', () => {
      modal._helpUsed = true;
      const wrong = [0, 1, 2, 3].filter((i) => i !== q.a).slice(0, 2);
      modal._hidden = wrong;
      renderActiveModal(root, state, ctx);
    });
    root.querySelectorAll('[data-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        advanceEdu(Number(b.dataset.opt) === q.a);
      });
    });
    return;
  }

  // ===== 3.3 MEMILIH SEKOLAH (KELOMPOK + STATUS AMAN/BERAT/TIDAK BISA + DETAIL POP-UP) =====
  if (modal.type === 'edu_transition') {
    const year = currentYear(state);
    const level = modal.nextLevel || 'SD';
    const rawGroups = SCHOOL_SELECTION_CONSTANTS.LEVEL_GROUPS[level] || ['negeri', 'swasta'];
    const groupLabels = SCHOOL_SELECTION_CONSTANTS.GROUP_LABELS;
    const allSchools = getSchoolsForLevel(level, year, state.char.cityId);
    // Sembunyikan tab kelompok yang tidak punya sekolah di kota ini (mis. Kalibening SMA Negeri)
    const groups = rawGroups.filter((gk) => allSchools.some((s) => s.group === gk));
    const activeGroup = modal._group && groups.includes(modal._group) ? modal._group : (groups[0] || rawGroups[0]);
    const majorSel = modal._majorId || MAJORS[6].id;
    const isFromQueue = !ctx.tempModal && state.modalQueue[0]?.type === 'edu_transition';
    const canClose = Boolean(modal.closable) && !isFromQueue;
    const dismissEdu = () => { if (isFromQueue) closeQueue(); else closeTemp(); };

    // Sub-tampilan di pop-up yang sama: DETAIL SEKOLAH + TOMBOL JALUR LAIN (BEASISWA / PRESTASI)
    if (modal._detailSchoolId) {
      const sch = allSchools.find((s) => s.id === modal._detailSchoolId);
      if (!sch) { modal._detailSchoolId = null; renderActiveModal(root, state, ctx); return; }
      const ev = evaluateSchoolAdmission(state, level, sch);
      const stampCls = ev.status === 'AMAN' ? 'aman' : ev.status === 'BERAT' ? 'berat' : 'tidak';

      root.innerHTML = `
        <div class="modal-backdrop" id="edutr-bd">
          <div class="modal-box modal-box-wide">
            <div class="modal-head">
              <div class="modal-title">${pxIcon('school', 15)} ${sch.name}</div>
              <div class="modal-head-actions">
                <button class="btn-sec" id="ed-back">Kembali</button>
                ${canClose ? '<button class="btn-sec" id="m-close">Tutup</button>' : ''}
              </div>
            </div>
            <div class="modal-scroll">
              <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                  <div style="font-size:12px;color:var(--text-muted);">${groupLabels[sch.group] || sch.group} · Akreditasi ${sch.akreditasi} · ${ev.durationYears} tahun</div>
                  <div style="font-weight:800;font-size:14px;margin-top:2px;">${ev.annualCost > 0 ? `${rp(ev.annualCost)} / tahun` : 'Gratis'}</div>
                  ${ev.totalCost > 0 ? `<div style="font-size:11.5px;color:var(--text-muted);">Total ${ev.durationYears} tahun: ${rp(ev.totalCost)}</div>` : ''}
                </div>
                <span class="sch-stamp ${stampCls}">${ev.status}</span>
              </div>

              ${ev.annualCost > 0 ? `
                <div class="panel-card" style="font-size:12px;">
                  <div class="fin-row"><span>Anggaran keluarga</span><strong>${rp(ev.familyCoversPerYear)}/th</strong></div>
                  <div class="fin-row"><span>Dari tabunganmu</span><strong>${rp(ev.selfPerYearNeed)}/th</strong></div>
                  ${sch.isAbroad ? `<div class="fin-row"><span>Est. biaya hidup LN</span><strong>${rp(ev.livingCostYearly)}/th</strong></div>` : ''}
                  ${sch.isAbroad && ev.mandiriAbroad?.parentApproval ? `<div class="fin-row"><span>Restu orang tua (Mandiri)</span><strong style="color:${ev.mandiriAbroad.parentApproval.approved ? 'var(--mint)' : 'var(--danger)'};">${ev.mandiriAbroad.parentApproval.approved ? 'Disetujui' : 'Belum'} (${ev.mandiriAbroad.parentApproval.score})</strong></div>` : ''}
                  <div class="fin-row"><span>Tabunganmu cukup untuk</span><strong style="color:${ev.yearsCoveredBySavings >= ev.durationYears ? 'var(--mint)' : ev.yearsCoveredBySavings > 0 ? 'var(--amber)' : 'var(--danger)'};">${Math.min(ev.durationYears, ev.yearsCoveredBySavings)} dari ${ev.durationYears} tahun</strong></div>
                  ${ev.hasActiveScholarship ? `<div style="color:var(--mint);font-weight:700;margin-top:4px;">Beasiswa aktif menanggung biaya sekolah ini.</div>` : ''}
                </div>
              ` : ''}

              ${level === 'KULIAH' ? (() => {
                const allowedMjs = getAllowedMajorsForUniversity(sch);
                const validMajorSel = allowedMjs.some((mj) => mj.id === modal._majorId) ? modal._majorId : allowedMjs[0].id;
                modal._majorId = validMajorSel;
                const isKed = sch.group === 'ikatan_dinas' || sch.jenis === 'kedinasan';
                return `
                <div class="form-row">
                  <label class="form-label">${isKed ? 'Program Studi Kedinasan' : 'Jurusan Pilihan'}</label>
                  ${allowedMjs.length === 1
                    ? `<div class="panel-card" style="margin:0;padding:8px 10px;font-weight:700;font-size:12.5px;">${allowedMjs[0].name} <span class="meta-inline">(${allowedMjs[0].gelar})</span></div>`
                    : `<select class="select-input" id="sel-major-det">
                        ${allowedMjs.map((mj) => `<option value="${mj.id}" ${mj.id === validMajorSel ? 'selected' : ''}>${mj.name}</option>`).join('')}
                      </select>`}
                </div>`;
              })() : ''}

              ${ev.reason ? `<div class="panel-card" style="border-color:${ev.status === 'BERAT' ? 'var(--amber)' : 'var(--danger)'};font-size:12px;color:${ev.status === 'BERAT' ? 'var(--amber)' : 'var(--danger)'};font-weight:700;">${ev.reason}</div>` : ''}

              <div class="choice-stack" style="margin-top:8px;">
                <button class="btn-primary" id="ed-reg-go" ${!ev.regularOk ? 'disabled' : ''}>
                  ${ev.regularOk ? `Daftar Jalur Reguler (${ev.annualCost > 0 && !ev.hasActiveScholarship ? rp(ev.annualCost) + '/th' : 'Gratis'})` : 'Jalur Reguler Belum Memenuhi Syarat'}
                </button>
              </div>

              ${ev.altTracks.length ? `
                <div class="section-bar"><span class="section-title">Jalur Lain (Beasiswa & Prestasi)</span></div>
                <div class="choice-stack">
                  ${ev.altTracks.map((tr) => `
                    <button class="choice-btn ${!tr.eligible ? 'locked' : ''}" data-alttrack="${tr.id}" ${!tr.eligible ? 'disabled' : ''}>
                      <div class="choice-btn-row">
                        <span class="choice-btn-main">
                          ${pxIcon(tr.kind === 'beasiswa' ? 'medal' : 'trophy', 15)}
                          <span>
                            <strong>${tr.label}</strong>
                            <div style="font-size:11px;font-weight:600;color:${tr.eligible ? 'var(--mint)' : 'var(--amber)'};margin-top:2px;">
                              ${tr.eligible ? tr.desc : tr.reason}
                            </div>
                          </span>
                        </span>
                        <span class="tag-pill ${tr.eligible ? 'mint' : ''}">${tr.eligible ? 'Buka' : 'Terkunci'}</span>
                      </div>
                    </button>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        </div>`;

      root.querySelector('#ed-back').addEventListener('click', () => {
        modal._detailSchoolId = null;
        renderActiveModal(root, state, ctx);
      });
      root.querySelector('#m-close')?.addEventListener('click', dismissEdu);
      root.querySelector('#sel-major-det')?.addEventListener('change', (e) => { modal._majorId = e.target.value; });
      root.querySelector('#ed-reg-go')?.addEventListener('click', () => {
        const res = enrollInstitution(state, level, sch.id, modal._majorId || majorSel, null);
        ctx.toast(res.msg);
        if (res.ok) { ctx.save(); dismissEdu(); }
      });
      root.querySelectorAll('[data-alttrack]').forEach((b) => b.addEventListener('click', () => {
        const res = enrollInstitution(state, level, sch.id, modal._majorId || majorSel, b.dataset.alttrack);
        ctx.toast(res.msg);
        if (res.ok) { ctx.save(); dismissEdu(); }
      }));
      return;
    }

    // Tampilan Utama: DAFTAR SEKOLAH PER KELOMPOK (seperti Gambar 5)
    const activeRegEdu = activeGroup === 'luar_negeri' ? (modal._regTab || 'semua') : 'semua';
    const groupSchoolsRaw = allSchools.filter((s) => s.group === activeGroup);
    const groupSchools = (activeGroup === 'luar_negeri' && activeRegEdu !== 'semua')
      ? groupSchoolsRaw.filter((s) => getRegionTabForSchool(s) === activeRegEdu)
      : groupSchoolsRaw;
    const evaluated = groupSchools.map((s) => evaluateSchoolAdmission(state, level, s));

    root.innerHTML = `
      <div class="modal-backdrop" id="edutr-bd">
        <div class="modal-box modal-box-wide">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('school', 15)} ${modal.title}</div>
            ${canClose ? '<button class="btn-sec" id="m-close">Tutup</button>' : ''}
          </div>

          <div class="chip-row" style="margin-bottom:8px;">
            ${groups.map((gk) => `<button class="chip-btn ${gk === activeGroup ? 'active' : ''}" data-sgrp="${gk}">${groupLabels[gk] || gk}</button>`).join('')}
          </div>
          ${activeGroup === 'luar_negeri' ? renderRegionFilterChipsHtml(activeRegEdu, 'data-edureg') : ''}

          ${level === 'KULIAH' && activeGroup !== 'ikatan_dinas' ? (() => {
            const generalMajors = MAJORS.filter((mj) => !mj.kedinasanOnly);
            const genSel = generalMajors.some((mj) => mj.id === majorSel) ? majorSel : (generalMajors[6]?.id || generalMajors[0].id);
            modal._majorId = genSel;
            return `
            <div class="form-row" style="margin-bottom:8px;">
              <label class="form-label">Pilih Jurusan (disesuaikan per kampus)</label>
              <select class="select-input" id="sel-major">
                ${generalMajors.map((mj) => `<option value="${mj.id}" ${mj.id === genSel ? 'selected' : ''}>${mj.name}</option>`).join('')}
              </select>
            </div>`;
          })() : level === 'KULIAH' && activeGroup === 'ikatan_dinas' ? `
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">
              Pilih sekolah kedinasan di bawah untuk melihat program studi ikatan dinas yang sesuai institusinya.
            </div>
          ` : ''}

          <div class="modal-scroll">
            <div class="sch-list-head">
              <span>SEKOLAH</span>
              <span>PELUANG</span>
            </div>
            <div class="choice-stack">
              ${evaluated.map((ev) => {
                const stampCls = ev.status === 'AMAN' ? 'aman' : ev.status === 'BERAT' ? 'berat' : 'tidak';
                return `
                  <button class="sch-card ${ev.selectable ? '' : 'locked'}" data-inst="${ev.school.id}" ${ev.selectable ? '' : 'disabled'}>
                    <div class="sch-card-left">
                      <div class="sch-name">${ev.school.name}</div>
                      <div class="sch-cost">${ev.annualCost > 0 ? `${rp(ev.annualCost)} per tahun` : 'Gratis'}</div>
                      ${ev.reason ? `<div class="sch-reason ${stampCls}">${ev.reason}</div>` : ''}
                    </div>
                    <div class="sch-card-right">
                      <span class="sch-stamp ${stampCls}">${ev.status}</span>
                    </div>
                  </button>`;
              }).join('')}

              ${level === 'KULIAH' ? `
                <div class="section-bar" style="margin-top:8px;"><span class="section-title">Pilihan Lain</span></div>
                <button class="choice-btn" id="btn-gap">Ambil Gap Year (Tunda Kuliah)</button>
                <button class="choice-btn" id="btn-work-now">Langsung Kerja / Wirausaha</button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector('#m-close')?.addEventListener('click', dismissEdu);
    if (canClose) {
      root.querySelector('#edutr-bd').addEventListener('click', (e) => { if (e.target.id === 'edutr-bd') dismissEdu(); });
    }
    root.querySelectorAll('[data-sgrp]').forEach((b) => b.addEventListener('click', () => {
      modal._group = b.dataset.sgrp;
      modal._regTab = 'semua';
      renderActiveModal(root, state, ctx);
    }));
    root.querySelectorAll('[data-edureg]').forEach((b) => b.addEventListener('click', () => {
      modal._regTab = b.dataset.edureg;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#sel-major')?.addEventListener('change', (e) => { modal._majorId = e.target.value; });
    root.querySelectorAll('[data-inst]').forEach((b) => b.addEventListener('click', () => {
      modal._detailSchoolId = b.dataset.inst;
      renderActiveModal(root, state, ctx);
    }));
    root.querySelector('#btn-gap')?.addEventListener('click', () => {
      const res = startGapYear(state);
      ctx.toast(res.msg);
      ctx.save(); dismissEdu();
    });
    root.querySelector('#btn-work-now')?.addEventListener('click', () => {
      state.edu.statusAktif = 'lulus_tamat';
      addLog(state, 'Aku memutuskan langsung bekerja setelah lulus SMA/SMK tanpa menempuh kuliah dulu.');
      ctx.save(); dismissEdu();
    });
    return;
  }

  if (modal.type === 'story_event') {
    const view = getStoryEventView(state, modal.eventId);
    if (!view) { closeQueue(); return; }
    const catKey = modal.isCallback ? 'chain' : modal.isTwist ? 'kejutan' : 'keluarga';
    const stampTxt = modal.isTwist ? 'KEJUTAN' : modal.isCallback ? 'AKIBAT LALU' : 'PERSIMPANGAN';
    const isRes = modal._phase === 'result' && modal._res;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="diary-modal-card anim-diary-in">
          <div class="diary-modal-margin">
            <div class="diary-modal-top">
              <span class="diary-phase-tag">${modal.isTwist ? 'Kejutan Hidup' : modal.isCallback ? 'Rantai Dampak' : 'Persimpangan Hidup'}</span>
              <span class="ink-stamp ${modal.isTwist || modal.isCallback ? 'is-red' : ''}">${stampTxt}</span>
            </div>
            ${modal.originSummary ? `<div class="diary-chain-banner">Gara-gara keputusanmu sebelumnya: ${modal.originSummary}</div>` : ''}
            <div class="diary-hero-row">
              ${renderEventSketchSvg(catKey)}
              <div class="diary-hero-text">
                <h2 class="diary-modal-title">${view.title}</h2>
              </div>
            </div>
            ${!isRes ? `
              <p class="diary-modal-prompt">${view.body}</p>
              <div class="diary-choices-stack">
                ${view.choices.map((c, i) => `<button class="diary-choice-btn" data-sch="${i}"><span class="diary-choice-lbl">${c.label}</span></button>`).join('')}
              </div>
            ` : `
              <div class="diary-result-box anim-diary-result">
                <div class="diary-result-head">Catatan Hasil</div>
                <p class="diary-result-story">${modal._res.story}</p>
                ${modal._res.deltas?.length ? `
                  <div class="diary-delta-list">
                    ${modal._res.deltas.map((d) => {
                      const tone = d.tone || (d.isBad ? 'bad' : (d.diff ? 'good' : 'neutral'));
                      const txt = d.text || `${d.label} ${d.diff > 0 ? '+' : ''}${d.diff}`;
                      return `<span class="diary-delta-chip is-${tone}">${txt}</span>`;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
              <button class="diary-next-btn" id="sch-done">Lanjutkan</button>
            `}
          </div>
        </div>
      </div>`;
    if (!isRes) {
      root.querySelectorAll('[data-sch]').forEach((b) => {
        b.addEventListener('click', () => {
          const beforeSnap = snapshotMetrics(state);
          const beforeJournal = state.journal?.[state.journal.length - 1]?.entries?.length || 0;
          resolveStoryChoice(state, modal.eventId, Number(b.dataset.sch), {
            originId: modal.originId || null,
            originSummary: modal.originSummary || null
          });
          const latestEntries = state.journal?.[state.journal.length - 1]?.entries || [];
          const newestText = latestEntries.length > beforeJournal
            ? latestEntries[latestEntries.length - 1]?.text
            : 'Keputusan ini tercatat dalam perjalanan hidupku.';
          const deltas = computeDeltaList(beforeSnap, state);
          const cashDiff = (state.finance?.cash ?? 0) - (beforeSnap?.cash ?? 0);
          if (cashDiff !== 0) {
            deltas.push({
              label: 'Uang',
              diff: cashDiff,
              text: `Uang ${cashDiff > 0 ? '+' : '-'}${rp(Math.abs(cashDiff))}`,
              tone: cashDiff > 0 ? 'good' : 'bad'
            });
          }
          playStamp();
          modal._phase = 'result';
          modal._res = { story: newestText, deltas };
          ctx.save();
          renderActiveModal(root, state, ctx);
        });
      });
    } else {
      root.querySelector('#sch-done')?.addEventListener('click', () => closeQueue());
    }
    return;
  }

  if (modal.type === 'parent_refusal') {
    const parent = state.npcs.find((n) => n.id === modal.parentId) || getParents(state)[0] || null;
    const fullCost = Number(modal.fullCost ?? modal.cost) || 0;
    const canDefy = Boolean(modal.allowDefy) && fullCost > 0 && state.finance.cash >= fullCost;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">DITOLAK ORANG TUA</div>
            <span class="tag-pill red">${modal.parentRole || 'Orang Tua'}</span>
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <div class="avatar-frame"><canvas id="pr-av"></canvas></div>
            <div>
              <div style="font-weight:800;font-size:13.5px;">${modal.parentName || 'Orang Tua'}</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${modal.requestLabel}</div>
            </div>
          </div>
          <div class="modal-body">"Maaf ya, untuk saat ini belum bisa."<br/><br/><strong>Alasan:</strong> ${modal.reason}</div>
          <div class="choice-stack">
            <button class="choice-btn" id="pr-accept">Terima dengan sabar dan mengerti</button>
            ${modal.allowBeg ? `<button class="choice-btn" id="pr-beg">Bujuk / merengek sekali lagi</button>` : ''}
            <button class="choice-btn" id="pr-save">Janji menabung dan usahakan sendiri</button>
            ${canDefy ? `<button class="btn-danger" id="pr-defy" style="width:100%;">Tetap beli (${rp(fullCost)})</button>` : ''}
          </div>
        </div>
      </div>`;
    if (parent) drawPixelAvatar(root.querySelector('#pr-av'), parent);
    root.querySelector('#pr-accept').addEventListener('click', () => {
      if (parent) {
        parent.closeness = clamp(parent.closeness + 5);
        parent.respect = clamp((parent.respect ?? 60) + 4);
        parent.stress = clamp((parent.stress ?? 30) - 4);
        parent.memories.unshift(`Sabar saat ditolak: ${modal.requestLabel} (${currentYear(state)})`);
      }
      applyStatDelta(state, { empati: 4, repKeluarga: 3 });
      addLog(state, `Aku menerima penolakan ${modal.parentName} dengan lapang dada. Wajahnya tampak lega dan makin menyayangiku.`, { tone: 'good' });
      ctx.toast('Hubungan dengan orang tua meningkat!');
      ctx.save(); closeTemp();
    });
    root.querySelector('#pr-beg')?.addEventListener('click', () => {
      const rng = getRng(state);
      if (parent) {
        parent.stress = clamp((parent.stress ?? 30) + 9);
        parent.closeness = clamp(parent.closeness - 5);
      }
      const canSoften = parent && parent.trait !== 'keras kepala' && modal.cost <= state.finance.parentBudgetYearly * 0.5 && rng.chance(0.26);
      if (canSoften && modal.retryKey === 'bpjs_sktm') {
        state.char.bpjsStatus = 'pbi_aktif';
        addLog(state, `Setelah kubujuk terus, ${modal.parentName} akhirnya luluh dan bersedia mengurus surat bantuan kesehatan ke kelurahan!`, { tone: 'good' });
        ctx.toast('Orang tua luluh! Bantuan BPJS/SKTM diurus.');
      } else if (canSoften && modal.retryKey === 'les' && modal.retryPayload?.lesId) {
        const item = LES_CATALOG.find((l) => l.id === modal.retryPayload.lesId);
        if (item && !state.edu.lesAktif.some((x) => x.id === item.id)) {
          state.edu.lesAktif.push({ id: item.id, name: item.name, jenis: item.jenis, talentKey: item.talentKey || null, biaya: modal.cost, sumber: 'ortu' });
          if (item.talentKey && state.char.talents[item.talentKey]) state.char.talents[item.talentKey].revealed = true;
          addLog(state, `Setelah kubujuk sungguh-sungguh, ${modal.parentName} akhirnya mengizinkan dan membiayai ${item.name}!`, { tone: 'good' });
          ctx.toast(`Orang tua luluh! Terdaftar di ${item.name}.`);
        }
      } else {
        applyStatDelta(state, { kebahagiaan: -5, stres: 4, repKeluarga: -3 });
        addLog(state, `Bujukanku malah membuat ${modal.parentName} makin pusing dan tegas menutup pembicaraan.`, { tone: 'warn' });
        ctx.toast('Orang tua tetap menolak dan stresnya naik.');
      }
      ctx.save(); closeTemp();
    });
    root.querySelector('#pr-save').addEventListener('click', () => {
      applyStatDelta(state, { disiplin: 5, kebahagiaan: 2 });
      if (parent) parent.respect = clamp((parent.respect ?? 60) + 3);
      addLog(state, `Aku bertekad menabung dan mencari jalan sendiri untuk mewujudkan keinginan (${modal.requestLabel}).`);
      ctx.toast('Disiplin +5! Semangat mandiri.');
      ctx.save(); closeTemp();
    });
    root.querySelector('#pr-defy')?.addEventListener('click', () => {
      let ok = false;
      if (modal._onDefyConfirm) {
        const res = modal._onDefyConfirm();
        ok = !res || res.ok !== false;
      } else {
        const def = defyParentPurchase(state, fullCost, modal.requestLabel, modal.category);
        ok = def.ok;
      }
      if (!ok) {
        ctx.toast('Saldo tidak cukup untuk tetap membeli.');
        closeTemp();
        return;
      }
      const pName = modal.parentName || parent?.name || 'Orang Tua';
      addLog(state, `Aku tetap membeli ${modal.requestLabel} (${rp(fullCost)}) meski sudah dilarang ${pName}. Ia sangat marah padaku.`, { tone: 'bad' });
      ctx.tempModal = {
        type: 'action_result',
        ribbonTone: 'red',
        ico: 'warn',
        title: `${pName} Marah!`,
        body: `"Kamu tetap beli ${modal.requestLabel} padahal sudah dilarang?!"<br/><br/>Uangmu berkurang ${rp(fullCost)} dan tercatat di keuangan.`,
        deltas: [
          { text: `Hubungan ${PURCHASE_CONSTANTS.DEFY_REL_PENALTY}`, isBad: true },
          { text: `Bahagia ${PURCHASE_CONSTANTS.DEFY_HAPPY_PENALTY}`, isBad: true }
        ]
      };
      ctx.save();
      ctx.refresh();
    });
    return;
  }

  if (modal.type === 'causal_chain') {
    const origin = modal.originId ? findLogById(state, modal.originId) : null;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">Jejak Keputusan</div>
            <button class="btn-sec" id="m-close">Tutup</button>
          </div>
          <div class="causal-step">
            <div class="causal-step-label">Asal Keputusan ${origin ? `· Umur ${origin.ageKey} (${origin.year})` : ''}</div>
            <div class="causal-step-body">${origin ? origin.text : (modal.originSummary || 'Keputusan di masa lalu.')}</div>
          </div>
          <div class="causal-arrow">↓</div>
          <div class="causal-step">
            <div class="causal-step-label accent">Akibat Sekarang</div>
            <div class="causal-step-body">${modal.currentText}</div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    return;
  }

  if (modal.type === 'choice_event') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">${modal.title}</div></div>
          <div class="modal-body">${modal.body}</div>
          <div class="choice-stack">
            ${modal.choices.map((c, i) => `<button class="choice-btn" data-ch="${i}">${c.label}</button>`).join('')}
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-ch]').forEach((b) => {
      b.addEventListener('click', () => {
        const ch = modal.choices[Number(b.dataset.ch)];
        if (ch && ch.effect) ch.effect(state);
        closeQueue();
      });
    });
    return;
  }

  if (modal.type === 'profile_char') {
    renderProfileModal(root, state, ctx, modal, { closeTemp, goBack });
    return;
  }

  if (modal.type === 'friend_request') {
    const cand = modal.candidate;
    if (!cand) { closeQueue(); return; }
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('people', 15)} Ajakan Berteman</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <div class="avatar-frame"><canvas id="fr-cand-av"></canvas></div>
            <div>
              <div style="font-weight:800;font-size:14px;">${cand.name} (${cand.age} th)</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${cand.role} · Watak: ${cand.trait}</div>
            </div>
          </div>
          <div class="modal-body" style="margin-bottom:12px;">
            <strong>${cand.name}</strong> dari <em>${modal.contextLabel || 'lingkungan pergaulanmu'}</em> mengajakmu berteman!
          </div>
          <div class="choice-stack">
            <button class="btn-primary" id="fr-btn-yes">Terima Pertemanan</button>
            <button class="btn-sec" id="fr-btn-no">Tolak Halus</button>
          </div>
        </div>
      </div>`;
    drawPixelAvatar(root.querySelector('#fr-cand-av'), cand);
    root.querySelector('#fr-btn-yes')?.addEventListener('click', () => {
      const res = resolveFriendRequest(state, cand, true);
      ctx.toast(res.msg);
      ctx.save();
      closeQueue();
    });
    root.querySelector('#fr-btn-no')?.addEventListener('click', () => {
      const res = resolveFriendRequest(state, cand, false);
      ctx.toast(res.msg);
      ctx.save();
      closeQueue();
    });
    return;
  }

  if (modal.type === 'profile_npc') {
    const npc = findAnyNpcById(state, modal.npcId);
    if (!npc) { closeTemp(); return; }
    const tab = modal._tab || 'aksi';
    const isBabyMode = state.char.age < 6 && npc.group === 'parents' && npc.alive;
    const isPet = npc.group === 'pets' || Boolean(npc.petSpecies);
    const inRelasi = isNpcInRelasi(state, npc.id);
    const isTeacher = Boolean(state.edu?.teachers?.some((x) => x.id === npc.id) || npc.group === 'teachers');
    const isSchoolPeer = Boolean(state.edu?.classmates?.some((x) => x.id === npc.id));
    const isCoworker = Boolean(state.career?.coworkers?.some((x) => x.id === npc.id));
    const canBefriend = !inRelasi && !isTeacher && !isPet && (isSchoolPeer || isCoworker || npc.group === 'classmates' || npc.group === 'coworkers');

    root.innerHTML = `
      <div class="modal-backdrop" id="pnpc-bd">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${npc.name}</div>
            <div class="modal-head-actions">
              ${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}
              <button class="btn-sec" id="m-close">Tutup</button>
            </div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
            <div class="avatar-frame"><canvas id="npc-av"></canvas></div>
            <div>
              <div style="font-weight:800;font-size:13.5px;">${npc.role}${npc.classRole ? ` · ${npc.classRole}` : ''} (${npc.age} th)</div>
              <div style="font-size:11.5px;color:var(--text-muted);">${npc.nickname ? `Panggilan: ${npc.nickname} · ` : ''}${npc.alive ? npc.job : `Almarhum (${npc.causeOfDeath || 'Wafat'})`}${npc.alive && (npc.group === 'parents' || npc.financeShared) && npc.monthlySalary > 0 ? ` · ${rp(npc.monthlySalary)}/bln` : ''} · ${npc.religion || '-'}</div>
            </div>
          </div>
          <div class="seg-row" style="margin-bottom:10px;">
            <button class="seg-btn ${tab === 'aksi' ? 'active' : ''}" data-ntab="aksi">Interaksi</button>
            <button class="seg-btn ${tab === 'profil' ? 'active' : ''}" data-ntab="profil">Profil NPC</button>
          </div>
          ${tab === 'profil' ? `
            <div class="kv-grid" style="margin-bottom:8px;">
              <div class="kv-box"><div class="kv-k">Watak Utama</div><div class="kv-v">${npc.trait || '-'}</div></div>
              <div class="kv-box"><div class="kv-k">Tingkat Stres</div><div class="kv-v">${npc.stress ?? 30}%</div></div>
              <div class="kv-box"><div class="kv-k">Sayang / Dekat</div><div class="kv-v">${npc.closeness}%</div></div>
              <div class="kv-box"><div class="kv-k">Percaya</div><div class="kv-v">${npc.trust ?? 60}%</div></div>
              <div class="kv-box"><div class="kv-k">Hormat</div><div class="kv-v">${npc.respect ?? 60}%</div></div>
              <div class="kv-box"><div class="kv-k">Utang Budi</div><div class="kv-v">${npc.utangBudi ?? 0}</div></div>
              <div class="kv-box"><div class="kv-k">Open-Minded</div><div class="kv-v">${npc.openMinded ?? 50}%</div></div>
              <div class="kv-box"><div class="kv-k">Religiusitas</div><div class="kv-v">${npc.religiosity ?? 50}%</div></div>
            </div>

            ${!isPet && npc.alive ? (() => {
              const isParent = npc.group === 'parents';
              const finOpen = modal._finOpen !== false;
              if (isParent) {
                const dad = state.npcs.find((x) => x.group === 'parents' && x.gender === 'L' && x.alive);
                const mom = state.npcs.find((x) => x.group === 'parents' && x.gender === 'P' && x.alive);
                const dadSal = dad?.monthlySalary || 0;
                const momSal = mom?.monthlySalary || 0;
                const houseTotal = dadSal + momSal;
                const houseSavings = (dad?.savings || 0) + (mom?.savings || 0);
                const eduYearly = Math.round(houseTotal * 12 * 0.25);
                const eduOnce = Math.round(houseSavings * 0.15);
                const supportTxt = state.char.kkStatus === 'dicoret'
                  ? 'Statusmu dicoret dari KK (dukungan dana dihentikan).'
                  : state.char.strata === 'miskin'
                    ? 'Keuangan keluarga sedang ketat; pengeluaran besar sering ditolak.'
                    : 'Mereka dukung rencanamu selama masuk akal dengan anggaran rumah.';
                return `
                  <div class="fin-card">
                    <button class="fin-head" id="btn-fin-tog">
                      <div>
                        <div class="fin-title">SURAT KETERANGAN PENGHASILAN</div>
                        <div class="fin-sum">${rp(houseTotal)} sebulan</div>
                      </div>
                      <span class="tag-pill">${finOpen ? '▲' : '▼'}</span>
                    </button>
                    ${finOpen ? `
                      <div class="fin-body">
                        <div class="fin-row"><span>Pekerjaan</span><strong>${npc.job}</strong></div>
                        <div class="fin-row"><span>Penghasilan per bulan</span><strong>${npc.monthlySalary ? rp(npc.monthlySalary) : 'Rp 0'}</strong></div>
                        <div class="fin-sec">PENGHASILAN RUMAH, SEBULAN</div>
                        ${dad ? `<div class="fin-row"><span>Gaji ${dad.role} (${dad.name.split(' ')[0]})</span><strong>${rp(dadSal)}</strong></div>` : ''}
                        ${mom ? `<div class="fin-row"><span>Gaji ${mom.role} (${mom.name.split(' ')[0]})</span><strong>${rp(momSal)}</strong></div>` : ''}
                        <div class="fin-row"><span>Penghasilan keluarga per bulan</span><strong>${rp(houseTotal)}</strong></div>
                        <div class="fin-row"><span>Tabungan dan aset</span><strong>sekitar ${rp(houseSavings)}</strong></div>
                        <div class="fin-sec">UNTUK SEKOLAHMU</div>
                        <div class="fin-row"><span>Per tahun</span><strong>${rp(eduYearly)}</strong></div>
                        <div class="fin-row"><span>Sekali, buat uang pangkal / pindah</span><strong>${rp(eduOnce)}</strong></div>
                        <div class="fin-note">${supportTxt}</div>
                      </div>
                    ` : ''}
                  </div>`;
              }
              if (npc.financeShared) {
                return `
                  <div class="fin-card">
                    <button class="fin-head" id="btn-fin-tog">
                      <div>
                        <div class="fin-title">SURAT KETERANGAN PENGHASILAN (DIIZINKAN)</div>
                        <div class="fin-sum">${npc.monthlySalary ? rp(npc.monthlySalary) + ' sebulan' : 'Belum berpenghasilan'}</div>
                      </div>
                      <span class="tag-pill">${finOpen ? '▲' : '▼'}</span>
                    </button>
                    ${finOpen ? `
                      <div class="fin-body">
                        <div class="fin-row"><span>Pekerjaan</span><strong>${npc.job}</strong></div>
                        <div class="fin-row"><span>Penghasilan per bulan</span><strong>${npc.monthlySalary ? rp(npc.monthlySalary) : 'Rp 0'}</strong></div>
                        <div class="fin-row"><span>Tabungan dan aset</span><strong>sekitar ${rp(npc.savings || 0)}</strong></div>
                      </div>
                    ` : ''}
                  </div>`;
              }
              return `
                <div class="fin-card">
                  <div class="fin-locked">
                    <div><strong>${pxIcon('lock', 13)} Keuangan Bersifat Pribadi</strong><br/>Perlu izin ${npc.name} untuk melihat penghasilan dan tabungan.</div>
                    <button class="btn-sec" id="btn-req-fin" style="border-color:var(--accent);color:var(--accent);">Minta Izin Lihat Keuangan</button>
                  </div>
                </div>`;
            })() : ''}

            ${(() => {
              const gapYrs = npc.alive && npc.group !== 'pets' ? getYearsSinceContact(state, npc) : 0;
              return gapYrs >= 2 ? `<div class="panel-card" style="font-size:11.5px;color:var(--amber);margin-bottom:8px;">${pxIcon('warn', 13)} Sudah <strong>${gapYrs} tahun</strong> tak diajak berkomunikasi. Hubungan akan terus menurun jika dibiarkan.</div>` : '';
            })()}
            <div class="panel-card" style="font-size:12px;">
              <strong>Yang Dia Ingat:</strong><br/>
              ${npc.memories?.length ? npc.memories.slice(0, 6).map((m) => `• ${m}`).join('<br/>') : 'Belum ada catatan khusus.'}
            </div>
          ` : !npc.alive ? `
            <div class="panel-card">Karakter ini telah berpulang (${npc.causeOfDeath || 'Sebab alami'}).</div>
          ` : isPet ? `
            <div class="choice-stack">
              <button class="choice-btn" data-roleact="pet_treat">Beri Camilan Spesial</button>
              <button class="choice-btn" data-roleact="pet_bathe">Mandikan</button>
              <button class="choice-btn" data-roleact="pet_vet">Bawa ke Dokter Hewan</button>
              <button class="choice-btn" data-roleact="pet_release">Lepaskan</button>
            </div>
          ` : isBabyMode ? `
            <div class="choice-stack">
              ${(state.char.age < 3 ? BABY_ACTIONS : TODDLER_ACTIONS).map((a) => `
                <button class="choice-btn" data-baby="${a.id}"><span class="choice-btn-main">${iconFor(a.ico, 15)} <span>${a.label}</span></span></button>
              `).join('')}
            </div>
          ` : `
            <div class="choice-stack">
              ${getNpcInteractionMenu(state, npc).map((it) => {
                const label = it.act === 'spend_time' && npc.cityId !== state.char.cityId ? 'Kunjungi / Mudik' : it.label;
                if (it.locked) {
                  return `<button class="choice-btn locked" disabled><div class="choice-btn-row"><span class="choice-btn-main">${pxIcon(it.ico, 15)} <span>${label}</span></span><span class="tag-pill">${pxIcon('lock', 11)} ${it.lockLabel}</span></div></button>`;
                }
                const attr = it.picker ? `data-picker="${it.picker}"` : (it.kind === 'u' ? `data-uact="${it.act}"` : `data-roleact="${it.act}"`);
                return `<button class="choice-btn" ${attr}><div class="choice-btn-row"><span class="choice-btn-main">${pxIcon(it.ico, 15)} <span>${label}</span></span><span class="chev">${pxIcon('chev', 12)}</span></div></button>`;
              }).join('')}
              ${npc.group === 'parents' && state.char.kkStatus === 'dicoret' ? `<button class="choice-btn" data-roleact="reconcile_kk">Bujuk Rekonsiliasi KK</button>` : ''}
              ${canBefriend ? `<button class="choice-btn" data-roleact="add_friend">Ajak Berteman</button>` : ''}
              ${canAskOutNpc(state, npc) ? `<button class="choice-btn" data-roleact="ask_out">${state.char.age < 18 ? 'Ajak Jadi Pacar Sekolah' : 'Tembak / Ajak Pacaran'}</button>` : ''}
              ${inRelasi && npc.group === 'friends' && !npc.isBestFriend && !npc.isEnemy ? `<button class="choice-btn" data-roleact="best_friend">Jadikan Sahabat</button>` : ''}
              ${inRelasi && npc.isBestFriend ? `<button class="choice-btn" data-roleact="demote_best_friend">Turunkan dari Sahabat</button>` : ''}
              ${inRelasi && npc.group === 'friends' && !npc.isEnemy ? `<button class="choice-btn" data-roleact="unfriend">Putus Pertemanan</button>` : ''}
              ${npc.group === 'partner' && npc.role !== 'Suami' && npc.role !== 'Istri' && state.char.age >= 18 && npc.age >= 18 ? `<button class="choice-btn" data-roleact="minta_restu">Kenalkan ke Keluarga & Minta Restu</button>` : ''}
              ${npc.group === 'partner' && state.char.age >= 18 && npc.age >= 18 ? `<button class="choice-btn" data-roleact="make_love">Hubungan Intim</button>` : ''}
              ${npc.group === 'partner' && npc.role === 'Pacar' && state.char.age >= 18 && npc.age >= 18 ? `<button class="choice-btn" data-roleact="propose">Lamar</button>` : ''}
              ${npc.group === 'partner' && (npc.role === 'Tunangan' || npc.role === 'Calon Taaruf') && state.char.age >= 18 && npc.age >= 18 ? `<button class="choice-btn" data-roleact="wedding">Rencanakan Pernikahan</button>` : ''}
              ${npc.group === 'partner' && npc.role !== 'Suami' && npc.role !== 'Istri' && state.char.age >= 18 && npc.age >= 18 ? `<button class="choice-btn" data-roleact="elope">Kawin Lari / Nikah Siri</button>` : ''}
              ${npc.group === 'partner' ? `<button class="choice-btn" data-roleact="break_up">${npc.role === 'Suami' || npc.role === 'Istri' ? 'Gugat Cerai' : 'Putus Hubungan'}</button>` : ''}
              ${state.char.age >= 8 && state.char.inPrison === 0 ? `<button class="choice-btn" id="btn-open-assault"><div class="choice-btn-row"><span class="choice-btn-main">${pxIcon('fire', 15)} <span>Serang Fisik</span></span><span class="chev">${pxIcon('chev', 12)}</span></div></button>` : ''}
            </div>
          `}
        </div>
      </div>`;
    drawPixelAvatar(root.querySelector('#npc-av'), npc);
    root.querySelector('#m-close').addEventListener('click', closeTempAndRefresh);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#pnpc-bd')?.addEventListener('click', (e) => { if (e.target.id === 'pnpc-bd') closeTempAndRefresh(); });
    root.querySelectorAll('[data-ntab]').forEach((b) => b.addEventListener('click', () => { modal._tab = b.dataset.ntab; renderActiveModal(root, state, ctx); }));
    root.querySelector('#btn-fin-tog')?.addEventListener('click', () => { modal._finOpen = modal._finOpen === false; renderActiveModal(root, state, ctx); });
    root.querySelector('#btn-req-fin')?.addEventListener('click', () => {
      const snap = snapshotMetrics(state, npc.id);
      const res = requestNpcFinanceAccess(state, npc.id);
      ctx.showActionOutcome(res, snap);
    });
    root.querySelectorAll('[data-baby]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, npc.id);
      const res = performBabyOrToddlerAction(state, b.dataset.baby, npc.id);
      ctx.showActionOutcome(res, snap);
    }));
    root.querySelectorAll('[data-uact]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, npc.id);
      const res = performUniversalRelAction(state, npc.id, b.dataset.uact);
      ctx.showActionOutcome(res, snap);
    }));
    root.querySelectorAll('[data-roleact]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, npc.id);
      const res = performRoleRelAction(state, npc.id, b.dataset.roleact);
      ctx.showActionOutcome(res, snap);
    }));
    root.querySelectorAll('[data-picker]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({
        type: b.dataset.picker,
        npcId: npc.id,
        npcName: npc.name,
        npcGroup: npc.group,
        _backModal: { type: 'profile_npc', npcId: npc.id, _backModal: modal._backModal || null }
      });
    }));
    root.querySelector('#btn-open-assault')?.addEventListener('click', () => {
      ctx.openModal({ type: 'assault_picker', npcId: npc.id, npcName: npc.name, _backModal: { type: 'profile_npc', npcId: npc.id, _backModal: modal._backModal || null } });
    });
    return;
  }

  if (modal.type === 'gift_picker') {
    const year = currentYear(state);
    const items = GIFT_CATALOG.filter((g) => !g.minYear || year >= g.minYear);
    root.innerHTML = `
      <div class="modal-backdrop" id="gp-bd">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">${pxIcon('gift', 15)} Beri Hadiah — ${modal.npcName}</div><div class="modal-head-actions">${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}<button class="btn-sec" id="m-close">Tutup</button></div></div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">Kas tersedia: <strong>${rp(state.finance.cash)}</strong> · Pilih barang yang ingin kamu berikan:</div>
          <div class="modal-scroll">
            <div class="choice-stack">
              ${items.map((g) => {
                const c = eraCost(g.cost, year);
                const canAfford = state.finance.cash >= c;
                return `<button class="choice-btn ${canAfford ? '' : 'locked'}" data-gid="${g.id}" ${canAfford ? '' : 'disabled'}>
                  <div class="choice-btn-row">
                    <span><strong>${g.name}</strong><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${g.desc || ''}</div></span>
                    <span class="tag-pill ${g.tier === 'zonk' ? 'red' : canAfford ? 'mint' : ''}">${rp(c)}</span>
                  </div>
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#gp-bd').addEventListener('click', (e) => { if (e.target.id === 'gp-bd') closeTemp(); });
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelectorAll('[data-gid]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, modal.npcId);
      const res = performUniversalRelAction(state, modal.npcId, 'gift', { giftId: b.dataset.gid });
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  if (modal.type === 'movie_picker') {
    const year = currentYear(state);
    const venue = year < 1992 ? 'Layar Tancap / Bioskop Lokal' : year < 2006 ? 'Bioskop 21' : 'Bioskop XXI / CGV';
    const ticketCost = eraCost(110000, year);
    const parentTreatNote = (state.char.age < 17 && modal.npcGroup === 'parents')
      ? `Usia < 17 th: bisa ditraktir orang tua (atau bayar sendiri ${rp(ticketCost)}).`
      : `Estimasi tiket & camilan: ${rp(ticketCost)} (Kas: ${rp(state.finance.cash)}).`;
    root.innerHTML = `
      <div class="modal-backdrop" id="mp-bd">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">${pxIcon('star', 15)} Nonton ${venue}</div><div class="modal-head-actions">${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}<button class="btn-sec" id="m-close">Tutup</button></div></div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">Ajak <strong>${modal.npcName}</strong> menonton film bersama. ${parentTreatNote}</div>
          <div class="choice-stack">
            ${MOVIE_GENRES.map((g) => `
              <button class="choice-btn" data-mgenre="${g.id}">
                <div class="choice-btn-row">
                  <span><strong>${g.name}</strong><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${g.desc}</div></span>
                  <span class="chev">${pxIcon('chev', 12)}</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#mp-bd').addEventListener('click', (e) => { if (e.target.id === 'mp-bd') closeTemp(); });
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelectorAll('[data-mgenre]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, modal.npcId);
      const res = performUniversalRelAction(state, modal.npcId, 'movie', { genreId: b.dataset.mgenre });
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  if (modal.type === 'deal_picker') {
    const age = state.char.age || 0;
    const isParent = modal.npcGroup === 'parents';
    const isStudent = state.edu?.statusAktif === 'aktif_sekolah';
    const deals = PARENT_DEALS.filter((d) => {
      if (!isParent && !d.nonParentOk) return false;
      if (age < d.minAge || age > d.maxAge) return false;
      if (d.studentOnly && !isStudent) return false;
      return true;
    });
    root.innerHTML = `
      <div class="modal-backdrop" id="dp-bd">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">${pxIcon('scroll', 15)} Nego / Kesepakatan — ${modal.npcName}</div><div class="modal-head-actions">${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}<button class="btn-sec" id="m-close">Tutup</button></div></div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">Pilih bentuk kesepakatan yang ingin kamu ajukan:</div>
          <div class="choice-stack">
            ${deals.map((d) => `
              <button class="choice-btn" data-dealid="${d.id}">
                <div class="choice-btn-row">
                  <span><strong>${d.title}</strong><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${d.desc}</div></span>
                  <span class="chev">${pxIcon('chev', 12)}</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#dp-bd').addEventListener('click', (e) => { if (e.target.id === 'dp-bd') closeTemp(); });
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelectorAll('[data-dealid]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, modal.npcId);
      const res = performRoleRelAction(state, modal.npcId, 'deal', { dealId: b.dataset.dealid });
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  if (modal.type === 'give_money_picker') {
    const year = currentYear(state);
    root.innerHTML = `
      <div class="modal-backdrop" id="gmp-bd">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">${pxIcon('bank', 15)} Kasih / Kirim Uang — ${modal.npcName}</div><div class="modal-head-actions">${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}<button class="btn-sec" id="m-close">Tutup</button></div></div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">Kas tersedia: <strong>${rp(state.finance.cash)}</strong> · Pilih nominal yang ingin diberikan:</div>
          <div class="choice-stack">
            ${GIVE_MONEY_PRESETS.map((p) => {
              const amt = eraCost(p.baseAmount, year);
              const ok = state.finance.cash >= amt;
              return `<button class="choice-btn ${ok ? '' : 'locked'}" data-gmamt="${amt}" ${ok ? '' : 'disabled'}>
                <div class="choice-btn-row">
                  <span><strong>${p.label}</strong></span>
                  <span class="tag-pill ${ok ? 'mint' : ''}">${rp(amt)}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#gmp-bd').addEventListener('click', (e) => { if (e.target.id === 'gmp-bd') closeTemp(); });
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelectorAll('[data-gmamt]').forEach((b) => b.addEventListener('click', () => {
      const snap = snapshotMetrics(state, modal.npcId);
      const res = performRoleRelAction(state, modal.npcId, 'give_money', { amount: Number(b.dataset.gmamt) });
      ctx.showActionOutcome(res, snap);
    }));
    return;
  }

  if (modal.type === 'assault_picker') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">Serang — ${modal.npcName}</div><div class="modal-head-actions">${modal._backModal ? '<button class="btn-sec" id="m-back">Kembali</button>' : ''}<button class="btn-sec" id="m-close">Tutup</button></div></div>
          <div class="form-row"><label class="form-label">Gerakan</label><select class="select-input" id="as-move">${ASSAULT_MOVES.map((m) => `<option>${m}</option>`).join('')}</select></div>
          <div class="form-row"><label class="form-label">Bagian Target</label><select class="select-input" id="as-tgt">${ASSAULT_TARGETS.map((t) => `<option>${t}</option>`).join('')}</select></div>
          <button class="btn-danger" style="width:100%;" id="as-go">Lakukan Serangan</button>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#m-back')?.addEventListener('click', goBack);
    root.querySelector('#as-go').addEventListener('click', () => {
      const snap = snapshotMetrics(state, modal.npcId);
      const res = performUniversalRelAction(state, modal.npcId, 'assault', {
        move: root.querySelector('#as-move').value,
        target: root.querySelector('#as-tgt').value
      });
      ctx.showActionOutcome(res, snap);
    });
    return;
  }

  if (modal.type === 'avatar_studio') {
    const av = state.char.avatar;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">STUDIO AVATAR PIXEL</div><button class="btn-sec" id="m-close">Selesai</button></div>
          <div style="display:flex;justify-content:center;margin-bottom:10px;"><div class="avatar-frame lg"><canvas id="st-av"></canvas></div></div>
          <div class="form-row"><label class="form-label">Warna Kulit</label>
            <div class="swatch-row">${SKIN_TONES.map((s) => `<button class="swatch ${av.skin === s.id ? 'active' : ''}" style="background:${s.base}" data-skin="${s.id}"></button>`).join('')}</div>
          </div>
          <div class="form-row"><label class="form-label">Warna Rambut</label>
            <div class="swatch-row">${HAIR_COLORS.map((h) => `<button class="swatch ${av.hairColor === h.id ? 'active' : ''}" style="background:${h.c}" data-hc="${h.id}"></button>`).join('')}</div>
          </div>
          <div class="form-row"><label class="form-label">Model Rambut</label>
            <div class="chip-row">${HAIR_STYLES.map((st) => `<button class="chip-btn ${av.hairStyle === st ? 'active' : ''}" data-hs="${st}">${st}</button>`).join('')}</div>
          </div>
          <div class="form-row"><label class="form-label">Penutup Kepala</label>
            <div class="chip-row">${HEADGEARS.map((hg) => `<button class="chip-btn ${av.headgear === hg ? 'active' : ''}" data-hg="${hg}">${hg === 'none' ? 'Tanpa' : hg}</button>`).join('')}</div>
          </div>
          <button class="btn-sec" style="width:100%;" id="btn-gl">Kacamata: ${av.glasses ? 'Dipakai' : 'Tidak'}</button>
        </div>
      </div>`;
    drawPixelAvatar(root.querySelector('#st-av'), state.char);
    root.querySelector('#m-close').addEventListener('click', () => { ctx.save(); closeTemp(); });
    root.querySelectorAll('[data-skin]').forEach((b) => b.addEventListener('click', () => { av.skin = b.dataset.skin; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-hc]').forEach((b) => b.addEventListener('click', () => { av.hairColor = b.dataset.hc; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-hs]').forEach((b) => b.addEventListener('click', () => { av.hairStyle = b.dataset.hs; renderActiveModal(root, state, ctx); }));
    root.querySelectorAll('[data-hg]').forEach((b) => b.addEventListener('click', () => { av.headgear = b.dataset.hg; renderActiveModal(root, state, ctx); }));
    root.querySelector('#btn-gl').addEventListener('click', () => { av.glasses = !av.glasses; renderActiveModal(root, state, ctx); });
    return;
  }

  if (modal.type === 'convert_religion') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">PINDAH AGAMA RESMI</div><button class="btn-sec" id="m-close">Batal</button></div>
          <div class="choice-stack">
            ${RELIGIONS.filter((r) => r !== state.char.religion).map((r) => `<button class="choice-btn" data-rel="${r}">${r}</button>`).join('')}
          </div>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelectorAll('[data-rel]').forEach((b) => b.addEventListener('click', () => {
      const nextRel = b.dataset.rel;
      state.char.religion = nextRel;
      state.char.religionHistory.push(nextRel);
      const parents = getParents(state);
      const avgOpen = parents.length ? parents.reduce((a, p) => a + p.openMinded, 0) / parents.length : 70;
      if (avgOpen < 55 && parents.length) {
        state.char.kkStatus = 'dicoret';
        parents.forEach((p) => { p.closeness = clamp(p.closeness - 35); });
        applyStatDelta(state, { repKeluarga: -30, stres: 16 });
        addLog(state, `Aku resmi berpindah keyakinan menjadi ${nextRel}. Orang tuaku yang konservatif tidak merestui hingga statusku Dicoret dari KK.`, { tone: 'bad' });
        ctx.toast('Konflik keluarga: Statusmu Dicoret dari KK.');
      } else {
        applyStatDelta(state, { kebahagiaan: 10, keimanan: 10 });
        addLog(state, `Aku berpindah agama menjadi ${nextRel} dan keluargaku menerima keputusanku dengan lapang dada.`, { tone: 'good' });
        ctx.toast(`Agama resmi berubah menjadi ${nextRel}.`);
      }
      ctx.save(); closeTemp();
    }));
    return;
  }

  if (modal.type === 'change_name') {
    const cost = eraCost(2500000, currentYear(state));
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">GANTI NAMA (PENGADILAN)</div><button class="btn-sec" id="m-close">Batal</button></div>
          <div class="form-row"><label class="form-label">Nama Lengkap Baru (Biaya ${rp(cost)})</label><input class="text-input" id="new-name" value="${state.char.name}" /></div>
          <button class="btn-primary" id="save-name">Tetapkan Nama Baru</button>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#save-name').addEventListener('click', () => {
      const val = root.querySelector('#new-name').value.trim();
      if (!val) return;
      const spNm = spendMoney(state, 'Lainnya', 'Biaya pengadilan ganti nama resmi', cost, { mandatory: false });
      if (!spNm.ok) { ctx.toast(spNm.msg); return; }
      const old = state.char.name;
      state.char.name = val;
      addLog(state, `Penetapan Pengadilan Negeri terbit! Namaku resmi berubah dari ${old} menjadi ${val}.`, { tone: 'good' });
      ctx.toast('Nama resmi diperbarui!');
      ctx.save(); closeTemp();
    });
    return;
  }

  if (modal.type === 'minigame_memory') {
    if (!modal._seq) {
      const rng = getRng(state);
      modal._seq = [rng.int(0, 3), rng.int(0, 3), rng.int(0, 3), rng.int(0, 3)];
      modal._phase = 'show';
      modal._input = [];
    }
    const cols = ['#2C4F6E', '#2D6F51', '#B5781B', '#9E4759'];
    const labels = ['BIRU', 'HIJAU', 'KUNING', 'MERAH'];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">TES DAYA INGAT</div><button class="btn-sec" id="m-close">Tutup</button></div>
          ${modal._phase === 'show' ? `
            <div class="modal-body">Hafalkan urutan 4 warna ini:<br/>
              <div style="display:flex;gap:8px;margin-top:10px;">
                ${modal._seq.map((i) => `<span style="padding:6px 10px;border-radius:6px;background:${cols[i]};color:#081018;font-weight:800;">${labels[i]}</span>`).join('')}
              </div>
            </div>
            <button class="btn-primary" id="mem-ready">Sudah Hafal, Mulai Tes</button>
          ` : `
            <div class="modal-body">Ketuk warna sesuai urutan (${modal._input.length}/4):</div>
            <div class="kv-grid">
              ${cols.map((c, i) => `<button class="btn-sec" style="border-color:${c};color:${c};padding:14px;" data-mc="${i}">${labels[i]}</button>`).join('')}
            </div>
          `}
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#mem-ready')?.addEventListener('click', () => { modal._phase = 'play'; renderActiveModal(root, state, ctx); });
    root.querySelectorAll('[data-mc]').forEach((b) => b.addEventListener('click', () => {
      modal._input.push(Number(b.dataset.mc));
      if (modal._input.length >= 4) {
        const ok = modal._input.every((v, idx) => v === modal._seq[idx]);
        applyStatDelta(state, { kecerdasan: ok ? 6 : -1, kebahagiaan: ok ? 4 : -2 });
        addLog(state, ok ? 'Aku menuntaskan tes daya ingat dengan sempurna! Otakku terasa tajam.' : 'Urutanku keliru di tes daya ingat, mungkin perlu lebih banyak istirahat.', { tone: ok ? 'good' : 'normal' });
        ctx.toast(ok ? 'Sempurna! Kecerdasan +6' : 'Keliru! Coba lagi lain waktu.');
        ctx.save(); closeTemp();
      } else {
        renderActiveModal(root, state, ctx);
      }
    }));
    return;
  }

  if (modal.type === 'minigame_sim') {
    if (modal._idx === undefined) { modal._idx = 0; modal._ok = 0; }
    const q = SIM_QUESTIONS[modal._idx];
    const simType = modal.simType || 'C';
    const cost = eraCost(simType === 'A' ? 450000 : 250000, currentYear(state));
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">UJIAN RESMI SIM ${simType}</div><span class="tag-pill cyan">${modal._idx + 1}/3</span></div>
          <div class="modal-body"><strong>${q.q}</strong></div>
          <div class="choice-stack">
            ${q.opts.map((o, i) => `<button class="choice-btn" data-sq="${i}">${o}</button>`).join('')}
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-sq]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.sq) === q.a) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= SIM_QUESTIONS.length) {
        if (state.finance.cash >= cost) spendMoney(state, 'Kendaraan', `Biaya ujian SIM ${simType}`, cost, { mandatory: false });
        if (modal._ok >= 2) {
          if (simType === 'A') state.char.licenses.simA = true; else state.char.licenses.simC = true;
          addLog(state, `Aku lulus ujian teori dan praktik resmi sehingga SIM ${simType}-ku langsung tercetak!`, { tone: 'good' });
          ctx.toast(`Lulus! SIM ${simType} resmi terbit.`);
        } else {
          addLog(state, `Aku gagal di ujian teori SIM ${simType} (${modal._ok}/3). Harus mengulang lain kali.`, { tone: 'warn' });
          ctx.toast('Belum lulus ujian SIM.');
        }
        ctx.save(); closeTemp();
      } else {
        renderActiveModal(root, state, ctx);
      }
    }));
    return;
  }

  if (modal.type === 'minigame_judol') {
    const bet = eraCost(250000, currentYear(state));
    const res = modal._res || ['cherry', 'diamond', 'seven'];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">SLOT JUDI ONLINE</div><button class="btn-sec" id="m-close">Keluar</button></div>
          <div class="panel-card" style="display:flex;justify-content:center;align-items:center;gap:18px;padding:18px;">${res.map((k) => pxIcon(k, 32)).join('')}</div>
          <div class="modal-body" style="text-align:center;font-size:12px;color:var(--text-muted);">Taruhan per putaran: ${rp(bet)} · Kas: ${rp(state.finance.cash)}</div>
          <button class="btn-danger" style="width:100%;" id="spin-btn">PUTAR (${rp(bet)})</button>
        </div>
      </div>`;
    root.querySelector('#m-close').addEventListener('click', closeTemp);
    root.querySelector('#spin-btn').addEventListener('click', () => {
      const spBet = spendMoney(state, 'Lainnya', 'Taruhan slot judi online', bet, { mandatory: false });
      if (!spBet.ok) { ctx.toast(spBet.msg); return; }
      const rng = getRng(state);
      const syms = ['cherry', 'lemon', 'diamond', 'seven', 'bell'];
      const win = rng.chance(0.24);
      if (win) {
        const s = rng.pick(syms);
        modal._res = [s, s, s];
        const prize = Math.round(bet * 2.6);
        addIncome(state, 'Lainnya', 'Menang slot judi online', prize);
        ctx.toast(`Menang ${rp(prize)}!`);
        addLog(state, `Aku menang ${rp(prize)} dari slot judi online dan rasanya ingin memutar lagi...`, { tone: 'twist' });
      } else {
        modal._res = [rng.pick(syms), rng.pick(syms), rng.pick(syms)];
        if (modal._res[0] === modal._res[1] && modal._res[1] === modal._res[2]) modal._res[2] = 'lemon';
        ctx.toast(`Kalah ${rp(bet)}.`);
      }
      applyStatDelta(state, { keimanan: -3, stres: 4 });
      if (rng.chance(0.26) && !state.char.addictions.includes('Judi Online')) {
        state.char.addictions.push('Judi Online');
        addLog(state, 'Kebiasaan bermain slot daring mulai menjeratku menjadi Kecanduan Judi Online!', { tone: 'bad' });
      }
      ctx.save();
      renderActiveModal(root, state, ctx);
    });
    return;
  }

  if (modal.type === 'confirm_surrender') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">AKHIRI KEHIDUPAN?</div></div>
          <div class="modal-body">Karakter <strong>${state.char.name}</strong> akan dicatat di Arsip Pemakaman dengan gelar <em>Hidup Terhenti</em>.</div>
          <div class="seg-row">
            <button class="btn-sec" id="m-cancel">Batal</button>
            <button class="btn-danger" id="m-ok">Ya, Akhiri</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#m-cancel').addEventListener('click', closeTemp);
    root.querySelector('#m-ok').addEventListener('click', () => {
      ctx.tempModal = null;
      triggerDeath(state, 'Sesi diakhiri lebih awal');
      ctx.save(); ctx.refresh();
    });
    return;
  }

  if (modal.type === 'plan_selection_result') {
    const passed = Boolean(modal.passed);
    const isCollegeOffer = modal.isCollegeOffer ?? (modal.planId !== 'karier_cpns_bumn');
    const needsSmaGrad = passed && modal.canAcceptOffer && isCollegeOffer && needsSmaGraduationForOffer(state, modal.planId);
    const canAcceptNow = passed && modal.canAcceptOffer && !needsSmaGrad;
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon(passed ? 'medal' : 'scroll', 16)} HASIL SELEKSI</div>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div style="font-weight:800;font-size:14px;">${modal.title}</div>
                <span class="plan-stamp ${passed ? 'high' : 'low'}">${passed ? 'LOLOS SELEKSI' : 'BELUM LOLOS'}</span>
              </div>
              <p style="font-size:12.5px;color:var(--text-muted);margin:8px 0 0;line-height:1.45;">
                ${needsSmaGrad
                  ? `Selamat, kamu lolos seleksi (kesiapan ${modal.chancePct || 0}%)! Selesaikan Ujian Akhir SMA/SMK (Kelas 12) dulu agar rapor dan ijazah lengkap sebelum masuk kuliah. Tawaran kelulusanmu tetap disimpan di tab Rencana.`
                  : passed
                    ? `Selamat! Persiapanmu membuahkan hasil (kesiapan ${modal.chancePct || 0}%). Kamu berhak mengambil jalur ini sekarang.`
                    : `Hasil seleksi kali ini belum berpihak padamu (kesiapan ${modal.chancePct || 0}%). Kamu tetap bisa mengambil jalur lain atau memperbaiki syarat di Rencana Masa Depan.`}
              </p>
            </div>
            ${Array.isArray(modal.reqs) && modal.reqs.length ? `
              <div class="panel-card" style="margin-bottom:10px;">
                <div class="plan-req-list">
                  ${modal.reqs.map((r) => `
                    <div class="plan-req-row">
                      <span class="plan-req-lbl">${r.label}</span>
                      <span class="plan-req-val">${r.currentText} / ${r.targetText}</span>
                      <span class="plan-req-state ${r.met ? 'met' : 'unmet'}">${r.met ? 'SIAP' : 'BELUM'}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
          <div class="choice-stack">
            ${canAcceptNow ? `<button class="btn-primary" id="plan-res-accept">Terima & Jalani Jalur Ini</button>` : ''}
            <button class="${canAcceptNow ? 'btn-sec' : 'btn-primary'}" id="plan-res-close">
              ${needsSmaGrad ? 'Mengerti (Simpan Tawaran)' : (canAcceptNow ? 'Nanti Dulu (Simpan Tawaran)' : 'Tutup')}
            </button>
          </div>
        </div>
      </div>`;
    root.querySelector('#plan-res-accept')?.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      const res = acceptPlanSelectionOffer(state, modal.planId);
      closeQueue(true);
      ctx.showActionOutcome(res, snap);
    });
    root.querySelector('#plan-res-close').addEventListener('click', () => {
      closeQueue();
    });
    return;
  }

  if (modal.type === 'death_summary') {
    const children = state.npcs.filter((n) => n.group === 'children' && n.alive);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head"><div class="modal-title">AKHIR HAYAT</div></div>
          <div class="panel-card" style="text-align:center;">
            <div style="font-family:var(--font-pixel);font-size:15px;color:var(--accent);">${state.char.name}</div>
            <div style="font-size:12px;color:var(--text-muted);margin:4px 0;">${state.char.birthYear} – ${currentYear(state)} (${state.char.age} tahun)</div>
            <div class="tag-pill pink" style="display:inline-block;margin:6px 0;">${modal.ribbon}</div>
            <div style="font-size:12.5px;margin-top:6px;">Sebab: ${modal.cause}<br/>Kekayaan Akhir: ${rpFull(modal.netWorth)}</div>
          </div>
          <div class="choice-stack">
            ${children.map((ch) => `<button class="choice-btn" data-heir="${ch.id}">Lanjut Generasi sebagai ${ch.name} (${ch.age} th)</button>`).join('')}
            <button class="btn-primary" id="btn-newlife">Mulai Kehidupan Baru</button>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-heir]').forEach((b) => b.addEventListener('click', () => {
      const heir = children.find((x) => x.id === b.dataset.heir);
      ctx.startChildLegacy(heir, modal.netWorth);
    }));
    root.querySelector('#btn-newlife').addEventListener('click', () => {
      ctx.openBirthScreen();
    });
    return;
  }

  if (['tuition_arrears', 'abroad_grad_decision', 'abroad_bond_permit'].includes(modal.type)) {
    renderAbroadTuitionModal(root, state, ctx, modal, {
      closeQueue,
      closeTemp,
      rerender: () => renderActiveModal(root, state, ctx)
    });
    return;
  }

  if (modal.type === 'menu_slots') {
    renderSettingsAndMenuModal(root, state, ctx, modal, {
      closeTemp,
      rerender: () => renderActiveModal(root, state, ctx)
    });
    return;
  }
}

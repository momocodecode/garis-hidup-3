import { PLAN_PHASES, FOREIGN_LANGUAGES } from '../../data/future-plans-data.js?v=v13';
import { rp } from '../../data/eras.js?v=v13';
import {
  ensurePlansState, MAX_PINNED_PLANS, getLanguageSummary,
  setExtraLanguageFocus, togglePinnedPlan, getVisiblePlans,
  registerForPlanSelection, acceptPlanSelectionOffer, getMenuFocusHints,
  needsSmaGraduationForOffer
} from '../../engine/future-plans-engine.js?v=v13';
import { snapshotMetrics } from '../../engine/rules.js?v=v13';
import { pxIcon } from '../pixel-icons.js?v=v13';

/**
 * Strip petunjuk halus yang muncul di menu lain saat pemain mengunci 1-2 Target Fokus
 * sehingga setiap menu di GARIS HIDUP terasa saling terhubung.
 */
export function renderFocusHintStripHtml(state, scope) {
  const hints = getMenuFocusHints(state, scope);
  if (!hints.length) return '';
  return `
    <div class="focus-hint-box" data-focus-scope="${scope}">
      <div class="focus-hint-head">
        <span class="focus-hint-kicker">${pxIcon('spark', 12)} TARGET FOKUS AKTIF</span>
        <button class="focus-hint-link" data-jump-plans="1">Buka Rencana →</button>
      </div>
      <div class="focus-hint-list">
        ${hints.map((h) => `
          <div class="focus-hint-item">
            <div class="focus-hint-row">
              <strong class="focus-hint-title">${h.title}</strong>
              <span class="plan-stamp-inline ${h.tier}">${h.stamp}</span>
            </div>
            <div class="focus-hint-desc">${h.text}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function bindFocusHintLinks(container, ctx) {
  container.querySelectorAll('[data-jump-plans]').forEach((b) => {
    b.addEventListener('click', () => {
      ctx.navigateTo({ tab: 'school', karirMain: 'rencana' });
    });
  });
}

export function renderFuturePlansPanel(el, state, ctx) {
  ensurePlansState(state);
  const age = state.char.age || 0;
  if (age < 6) {
    el.innerHTML = `<div class="panel-card">${pxIcon('lock', 14)} Rencana Masa Depan terbuka mulai usia 6 tahun (masuk SD).</div>`;
    return;
  }

  const phase = ctx.planPhase || 'semua';
  const langs = getLanguageSummary(state);
  const plans = getVisiblePlans(state, phase);
  const pinnedIds = state.plans.pinnedIds || [];
  const extraFocus = state.plans.extraLangFocus;
  const focusLangObj = FOREIGN_LANGUAGES.find((l) => l.id === extraFocus);
  const belajarJam = state.weeklySchedule?.belajar_mandiri || 0;

  // Urutkan target yang sedang dikunci di paling atas agar selalu mudah dipantau
  const sortedPlans = [...plans].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return 0;
  });

  el.innerHTML = `
    <div class="plan-summary-card panel-card">
      <div class="plan-summary-top">
        <div>
          <div class="plan-kicker">RENCANA MASA DEPAN</div>
          <div class="plan-sub-line">Target fokus dikunci: <strong class="mono-num">${pinnedIds.length}/${MAX_PINNED_PLANS}</strong>${focusLangObj ? ` · Bahasa ekstra: <strong>${focusLangObj.name}</strong>` : ''}</div>
        </div>
        <button class="btn-sec" id="plan-go-jadwal" style="font-size:11.5px;padding:6px 10px;">${pxIcon('clock', 13)} Jadwal</button>
      </div>

      <div class="lang-ledger" aria-label="Kemahiran Bahasa Asing">
        ${langs.map((l) => `
          <button class="lang-cell ${l.isFocus ? 'is-focus' : ''}" data-lang-focus="${l.id}" title="Klik untuk fokuskan jam belajar ekstra ke ${l.name}">
            <span class="lang-cell-name">${l.short}</span>
            <span class="lang-cell-score">${l.score}</span>
            <span class="lang-cell-sub">${l.isFocus ? 'Fokus' : l.level}</span>
          </button>
        `).join('')}
      </div>
      <div class="plan-lang-caption">
        ${focusLangObj
          ? `Fokus bahasa aktif: <strong>${focusLangObj.name}</strong> · Jam Belajar Mandiri di Jadwal Mingguan: <span class="mono-num">${belajarJam} jam/mgg</span>.`
          : 'Pilih salah satu bahasa di atas atau di kartu S1 Luar Negeri untuk menyalurkan jam belajar ekstramu.'}
      </div>
    </div>

    <div class="chip-row" style="margin-bottom:10px;">
      ${PLAN_PHASES.map((ph) => `
        <button class="chip-btn ${phase === ph.id ? 'active' : ''}" data-plan-phase="${ph.id}">${ph.label}</button>
      `).join('')}
    </div>

    ${sortedPlans.length ? `
      <div class="plan-grid">
        ${sortedPlans.map((p) => {
          const isPinned = p.pinned;
          const canPinMore = isPinned || pinnedIds.length < MAX_PINNED_PLANS;
          const reg = p.regInfo;
          const hasPassedOffer = reg.status === 'selesai_lolos' && !reg.reg?.accepted && (p.rewardInstitutionId || p.id === 'karier_cpns_bumn');
          const waitSmaGrad = hasPassedOffer && needsSmaGraduationForOffer(state, p);
          return `
            <article class="plan-card ${isPinned ? 'is-pinned' : ''} ${p.completed ? 'is-done' : ''}" data-plan-card="${p.id}">
              <div class="plan-card-banner">${p.categoryLabel}${isPinned ? ' · TARGET FOKUS' : ''}</div>
              <div class="plan-card-body">
                <div class="plan-card-head">
                  <div class="plan-card-title-wrap">
                    <h3 class="plan-card-title">${p.title}</h3>
                    <div class="plan-card-sub">${p.subtitle}</div>
                  </div>
                  <span class="plan-stamp ${p.chance.tier}">${p.chance.stamp}</span>
                </div>

                <div class="plan-req-list">
                  ${p.reqs.map((r, rIdx) => `
                    <div class="plan-req-row">
                      <span class="plan-req-lbl">${r.label}</span>
                      <span class="plan-req-val">${r.currentText} / ${r.targetText}</span>
                      <span class="plan-req-state ${r.met ? 'met' : 'unmet'}">${r.met ? 'SIAP' : 'BELUM'}</span>
                      ${!r.met && r.shortcut ? `
                        <button class="plan-jump-btn" data-jump-plan="${p.id}" data-jump-req="${rIdx}" aria-label="Buka ${r.shortcut.label} untuk ${r.label}">
                          ${r.shortcut.label} →
                        </button>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>

                ${p.contextNote ? `<p class="plan-note">${p.contextNote}</p>` : ''}

                ${p.showLangFocusBar ? `
                  <div class="plan-extra-lang">
                    <div class="plan-extra-lbl">Pakai jam ekstramu untuk:</div>
                    <div class="plan-extra-btns">
                      ${['inggris', 'jepang', 'korea', 'mandarin'].map((lid) => {
                        const lObj = FOREIGN_LANGUAGES.find((x) => x.id === lid);
                        const active = extraFocus === lid;
                        return `<button class="plan-lang-btn ${active ? 'active' : ''}" data-lang-focus="${lid}">${lObj.name}</button>`;
                      }).join('')}
                    </div>
                  </div>
                ` : ''}

                <div class="plan-card-actions">
                  ${!p.completed ? `
                    <button class="btn-sec plan-pin-btn ${isPinned ? 'is-active' : ''}" data-pin-plan="${p.id}" ${!canPinMore ? 'title="Maksimal 2 target fokus"' : ''}>
                      ${pxIcon(isPinned ? 'star' : 'star_off', 13)} ${isPinned ? 'Lepas Fokus' : 'Kunci Fokus'}
                    </button>
                  ` : `<span class="plan-done-meta">${pxIcon('check', 13)} Rencana ini sudah tercapai</span>`}

                  ${hasPassedOffer && waitSmaGrad ? `
                    <span class="plan-reg-meta">Lolos — luluskan Ujian Akhir SMA dulu</span>
                  ` : hasPassedOffer ? `
                    <button class="btn-primary plan-act-btn" data-accept-offer="${p.id}">Terima Kelulusan</button>
                  ` : p.hasRegistration && reg.canRegister && !p.completed ? `
                    <button class="btn-primary plan-act-btn" data-reg-plan="${p.id}">
                      Daftar Seleksi${p.regFee > 0 ? ` (${rp(p.regFee)})` : ''}
                    </button>
                  ` : p.hasRegistration && reg.label && !p.completed ? `
                    <span class="plan-reg-meta">${reg.label}</span>
                  ` : ''}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    ` : `
      <div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">
        Belum ada rencana khusus di fase ini untuk usiamu sekarang. Coba pilih tab fase lain di atas.
      </div>
    `}
  `;

  el.querySelector('#plan-go-jadwal')?.addEventListener('click', () => {
    ctx.navigateTo({ tab: 'school', karirMain: 'jadwal' });
  });

  el.querySelectorAll('[data-plan-phase]').forEach((b) => {
    b.addEventListener('click', () => {
      ctx.planPhase = b.dataset.planPhase;
      ctx.refresh();
    });
  });

  el.querySelectorAll('[data-lang-focus]').forEach((b) => {
    b.addEventListener('click', () => {
      const res = setExtraLanguageFocus(state, b.dataset.langFocus);
      ctx.save();
      ctx.toast(res.msg);
      ctx.refresh();
    });
  });

  el.querySelectorAll('[data-pin-plan]').forEach((b) => {
    b.addEventListener('click', () => {
      const res = togglePinnedPlan(state, b.dataset.pinPlan);
      ctx.save();
      ctx.toast(res.msg);
      ctx.refresh();
    });
  });

  el.querySelectorAll('[data-jump-plan]').forEach((b) => {
    b.addEventListener('click', () => {
      const planObj = sortedPlans.find((x) => x.id === b.dataset.jumpPlan);
      const reqObj = planObj?.reqs?.[Number(b.dataset.jumpReq)];
      if (reqObj?.shortcut?.nav) {
        ctx.navigateTo(reqObj.shortcut.nav);
      }
    });
  });

  el.querySelectorAll('[data-reg-plan]').forEach((b) => {
    b.addEventListener('click', () => {
      const planObj = sortedPlans.find((x) => x.id === b.dataset.regPlan);
      if (!planObj) return;
      ctx.confirmAction({
        category: 'PENDAFTARAN SELEKSI',
        ribbonTone: 'mint',
        ico: 'scroll',
        title: `Daftar ${planObj.title}`,
        prompt: `${planObj.regWindowText || 'Daftar seleksi berkala ini sekarang?'}${planObj.regFee > 0 ? ` Biaya administrasi: ${rp(planObj.regFee)}.` : ' Pendaftaran gratis.'}`,
        cost: planObj.regFee || 0,
        cta: 'Kirim Pendaftaran',
        onConfirm: (pay) => registerForPlanSelection(state, planObj.id, pay)
      });
    });
  });

  el.querySelectorAll('[data-accept-offer]').forEach((b) => {
    b.addEventListener('click', () => {
      const snap = snapshotMetrics(state);
      const res = acceptPlanSelectionOffer(state, b.dataset.acceptOffer);
      ctx.showActionOutcome(res, snap);
    });
  });
}

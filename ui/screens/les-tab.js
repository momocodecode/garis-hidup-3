import { LES_CONSTANTS } from '../../data/les-data.js?v=v13';
import {
  ensureLesState, getCharacterEduStage, getHighestMedalTier, medalTierLabel,
  getAvailableLesCategories, getActiveLesEntries,
  practiceLesSkill, getSkillScore, getSkillTierLabel
} from '../../engine/les-engine.js?v=v13';
import { snapshotMetrics } from '../../engine/rules.js?v=v13';
import { renderFocusHintStripHtml, bindFocusHintLinks } from './plans-tab.js?v=v13';
import { iconFor, pxIcon } from '../pixel-icons.js?v=v13';

export function renderLesPanel(el, state, ctx) {
  ensureLesState(state);
  const st = getCharacterEduStage(state);
  const cats = getAvailableLesCategories(state);
  const activeLes = getActiveLesEntries(state);
  const medalTier = getHighestMedalTier(state);
  const medalLbl = medalTierLabel(medalTier);

  if (!cats.length) {
    el.innerHTML = `<div class="panel-card">${pxIcon('lock', 14)} Terbuka mulai TK / PAUD atau SD.</div>`;
    return;
  }

  const practiceableActive = activeLes.filter((l) => ['instruments', 'martial', 'cooking', 'languages'].includes(l.skillGroup));
  const otherActive = activeLes.filter((l) => !['instruments', 'martial', 'cooking', 'languages'].includes(l.skillGroup));

  el.innerHTML = `
    ${renderFocusHintStripHtml(state, 'les')}
    <div class="panel-card" style="font-size:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span>Jenjang: <strong>${st.label}</strong></span>
        ${activeLes.length ? `<span class="tag-pill cyan">Aktif: ${activeLes.length}</span>` : ''}
      </div>
      ${medalLbl ? `<div style="margin-top:5px;color:var(--mint);font-weight:700;display:flex;align-items:center;gap:5px;">${pxIcon('medal', 14)} ${medalLbl} — Diskon Bimbel</div>` : ''}
    </div>

    ${practiceableActive.length ? `
      <div class="section-bar"><span class="section-title">Latihan Kursus Aktif</span></div>
      <div class="menu-list">
        ${practiceableActive.map((l) => {
          const sk = getSkillScore(state, l.skillGroup, l.skillId);
          const tl = getSkillTierLabel(l.skillGroup, l.skillId, sk);
          const pKey = `${l.skillGroup}:${l.skillId}`;
          const pUsed = state.quotas.lesPractice?.[pKey] || 0;
          const maxed = pUsed >= LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR;
          return `
            <div class="panel-card" style="margin:0;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="min-width:0;flex:1;">
                <div style="font-weight:800;font-size:13px;">${l.name}</div>
                <div style="font-size:11px;color:var(--accent);font-weight:700;">${tl} (${sk}/100)</div>
              </div>
              <button class="btn-primary" style="width:auto;padding:6px 12px;font-size:11px;" data-qprac-grp="${l.skillGroup}" data-qprac-id="${l.skillId}" data-qprac-name="${l.rawName || l.name}" ${maxed ? 'disabled' : ''}>
                ${maxed ? 'Selesai' : 'Latihan'}
              </button>
            </div>`;
        }).join('')}
      </div>
    ` : ''}

    ${otherActive.length ? `
      <div class="section-bar"><span class="section-title">Les Aktif Tahun Ini</span></div>
      <div class="panel-card" style="font-size:12px;">
        ${otherActive.map((l) => `<span class="tag-pill mint" style="display:inline-block;margin:2px;">${l.name}</span>`).join('')}
      </div>
    ` : ''}

    <div class="section-bar"><span class="section-title">Kategori Les & Kursus</span></div>
    <div class="menu-list">
      ${cats.map((c) => {
        const enrolledCnt = activeLes.filter((l) => l.catId === c.id).length;
        return `
          <button class="menu-row" data-lescat="${c.id}">
            <div class="menu-left">
              <span class="menu-ico">${iconFor(c.ico, 16)}</span>
              <span class="menu-label">${c.name}</span>
            </div>
            <div class="menu-right">
              ${enrolledCnt > 0 ? `<span class="tag-pill mint">${enrolledCnt} aktif</span>` : ''}
              <span class="chev">${pxIcon('chev', 12)}</span>
            </div>
          </button>`;
      }).join('')}
    </div>
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelectorAll('[data-qprac-id]').forEach((b) => b.addEventListener('click', () => {
    const snap = snapshotMetrics(state);
    const res = practiceLesSkill(state, b.dataset.qpracGrp, b.dataset.qpracId, b.dataset.qpracName);
    ctx.showActionOutcome(res, snap);
  }));
  el.querySelectorAll('[data-lescat]').forEach((b) => b.addEventListener('click', () => {
    ctx.openModal({ type: 'les_category_modal', catId: b.dataset.lescat });
  }));
}

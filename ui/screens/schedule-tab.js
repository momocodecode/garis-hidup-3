import { SCHEDULE_CATEGORIES } from '../../data/schedule-data.js?v=v13';
import { rp } from '../../data/eras.js?v=v13';
import {
  getWeeklySummary, getActivitiesInCategory, autoArrangeSchedule
} from '../../engine/schedule-engine.js?v=v13';
import { quitPartTimeJob } from '../../engine/career-assets-engine.js?v=v13';
import { getLanguageSummary, setExtraLanguageFocus } from '../../engine/future-plans-engine.js?v=v13';
import { renderFocusHintStripHtml, bindFocusHintLinks } from './plans-tab.js?v=v13';
import { iconFor, pxIcon } from '../pixel-icons.js?v=v13';

function stressBarColor(v) {
  return v >= 70 ? 'var(--stat-red)' : v >= 36 ? 'var(--stat-amber)' : 'var(--stat-green)';
}

export function renderWeeklySchedulePanel(el, state, ctx) {
  if (state.char.age < 6) {
    el.innerHTML = `<div class="panel-card">${pxIcon('lock', 14)} Terbuka mulai SD (6 tahun).</div>`;
    return;
  }

  const sum = getWeeklySummary(state);
  const stress = state.char.hidden.stres || 0;
  const age = state.char.age || 0;
  const sideJob = sum.sideJob;
  const sideJobLocked = age < 12;

  const catTotals = {};
  for (const cat of SCHEDULE_CATEGORIES) {
    const acts = getActivitiesInCategory(state, cat.id);
    catTotals[cat.id] = acts.reduce((acc, a) => acc + (a.hours || 0), 0);
  }

  const langs = getLanguageSummary(state);
  const belajarJam = state.weeklySchedule?.belajar_mandiri || 0;

  el.innerHTML = `
    ${renderFocusHintStripHtml(state, 'jadwal')}
    <div class="panel-card" style="font-size:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
        <div style="font-weight:800;font-size:13px;">Jadwal Mingguan (${sum.ctx.label})</div>
        <button class="btn-sec" id="ws-auto" style="border-color:var(--accent);color:var(--accent);">${pxIcon('spark', 13)} Atur Otomatis</button>
      </div>
      <div class="kv-grid" style="margin-bottom:7px;">
        <div class="kv-box">
          <div class="kv-k">Total / Sisa Jam</div>
          <div class="kv-v" id="ws-total-hours">${sum.totalHours}/168 jam <span style="color:var(--mint);font-size:11px;">(Sisa ${sum.remainingHours})</span></div>
        </div>
        <div class="kv-box">
          <div class="kv-k">Jam Sibuk</div>
          <div class="kv-v" id="ws-busy-hours">${sum.busyHours} jam · <span style="color:${sum.statusTone === 'red' ? 'var(--danger)' : sum.statusTone === 'amber' ? 'var(--amber)' : sum.statusTone === 'mint' ? 'var(--mint)' : 'var(--accent)'};">${sum.statusText}</span></div>
        </div>
      </div>
      <div class="sbar-row" style="margin-bottom:5px;">
        <span class="sbar-lbl" style="width:52px;">Stres</span>
        <div class="sbar-track"><div class="sbar-fill" style="width:${stress}%;background:${stressBarColor(stress)};"></div></div>
        <span class="sbar-val">${stress}</span>
      </div>
      ${sum.sleepTone !== 'mint' ? `<div style="font-size:11.5px;font-weight:700;color:${sum.sleepTone === 'red' ? 'var(--danger)' : 'var(--amber)'};margin-top:4px;display:flex;align-items:center;gap:5px;">${pxIcon('warn', 13)} Tidur ${sum.sleepHours} jam/mgg — ${sum.sleepStatus}</div>` : ''}
      ${sum.needsConfirm ? `<div style="font-size:11.5px;font-weight:700;color:var(--danger);margin-top:4px;display:flex;align-items:center;gap:5px;">${pxIcon('warn', 13)} Jadwal padat (&gt;98 jam sibuk): Stres +20, Sehat −10</div>` : ''}
    </div>

    <div class="section-bar"><span class="section-title">Kerja Sampingan (Bulanan)</span></div>
    <div class="panel-card" style="font-size:12px;">
      ${sideJob ? `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:12.5px;">${pxIcon('briefcase', 14)} ${sideJob.title}</div>
            <div style="font-size:11.5px;color:var(--mint);margin-top:2px;">${rp(sideJob.salary)}/bln · Mengisi ${sum.sideJobHours} jam/mgg di jadwal</div>
          </div>
          <span class="tag-pill cyan">${sum.sideJobHours} jam/mgg</span>
        </div>
        <div class="seg-row" style="margin-top:8px;">
          <button class="btn-sec" id="ws-pick-sidejob">${pxIcon('coffee', 13)} Ganti Kerja</button>
          <button class="btn-danger" id="ws-quit-sidejob">Berhenti</button>
        </div>
      ` : `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-weight:700;">Belum ada kerja sampingan bulanan</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
              ${sideJobLocked ? 'Terbuka mulai usia 12 tahun (SMP). Kerja sampingan dibayar bulanan dan mengisi jam mingguan.' : 'Kerja rutin bulanan (jaga warung, fotokopi, kasir, dll) otomatis masuk jam jadwal.'}
            </div>
          </div>
          <button class="btn-sec ${sideJobLocked ? 'locked' : ''}" id="ws-pick-sidejob" ${sideJobLocked ? 'disabled' : ''}>
            ${sideJobLocked ? `${pxIcon('lock', 12)} 12+ th` : `${pxIcon('briefcase', 12)} Pilih`}
          </button>
        </div>
      `}
    </div>

    ${age >= 10 ? `
      <div class="section-bar"><span class="section-title">Fokus Bahasa Ekstra (Belajar Mandiri)</span></div>
      <div class="panel-card" style="font-size:12px;">
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:7px;">
          Jam Belajar Mandiri (<span class="mono-num">${belajarJam} jam/mgg</span>) akan melatih bahasa pilihanmu setiap tahun dan terhubung ke Rencana Masa Depan.
        </div>
        <div class="plan-extra-btns">
          ${langs.slice(0, 4).map((l) => `
            <button class="plan-lang-btn ${l.isFocus ? 'active' : ''}" data-ws-lang="${l.id}">${l.short} (${l.score})</button>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="section-bar"><span class="section-title">Kategori Kegiatan</span></div>
    <div class="menu-list">
      ${SCHEDULE_CATEGORIES.map((cat) => `
        <button class="menu-row" data-wscat="${cat.id}">
          <div class="menu-left">
            <span class="menu-ico">${iconFor(cat.ico, 16)}</span>
            <span class="menu-label">${cat.name}</span>
          </div>
          <div class="menu-right">
            <span class="tag-pill ${catTotals[cat.id] > 0 ? 'cyan' : ''}">${catTotals[cat.id]} jam/mgg</span>
            <span class="chev">${pxIcon('chev', 12)}</span>
          </div>
        </button>
      `).join('')}
    </div>
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelectorAll('[data-ws-lang]').forEach((b) => b.addEventListener('click', () => {
    const res = setExtraLanguageFocus(state, b.dataset.wsLang);
    ctx.save();
    ctx.toast(res.msg);
    ctx.refresh();
  }));
  el.querySelector('#ws-auto').addEventListener('click', () => {
    autoArrangeSchedule(state);
    ctx.toast('Jadwal mingguan diatur otomatis.');
    ctx.save(); ctx.refresh();
  });
  el.querySelector('#ws-pick-sidejob')?.addEventListener('click', () => {
    ctx.openModal({ type: 'sidejob_picker_modal' });
  });
  el.querySelector('#ws-quit-sidejob')?.addEventListener('click', () => {
    ctx.confirmAction({
      category: 'KERJA SAMPINGAN', ico: 'door', title: 'Berhenti Kerja Sampingan',
      prompt: `Berhenti dari ${sideJob.title}? Jam kerjamu (${sum.sideJobHours} jam/mgg) akan kembali kosong di jadwal.`,
      cost: 0, cta: 'Berhenti',
      onConfirm: () => quitPartTimeJob(state)
    });
  });
  el.querySelectorAll('[data-wscat]').forEach((b) => b.addEventListener('click', () => {
    ctx.openModal({ type: 'schedule_cat_modal', catId: b.dataset.wscat });
  }));
}

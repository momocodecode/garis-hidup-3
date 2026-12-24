import { rp } from '../data/eras.js?v=v13';
import { pxIcon } from './pixel-icons.js?v=v13';
import { getAvailableGradPrograms, enrollGradProgram, getDegreeRankValue } from '../engine/education-engine.js?v=v13';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function captureSnapshot(state) {
  return {
    stats: { ...(state?.char?.stats || {}) },
    cash: Number(state?.finance?.cash || 0)
  };
}

export function renderGradStudyModal(root, state, ctx, modal, { closeTemp, rerender }) {
  const edu = state.edu || {};
  const curRank = getDegreeRankValue(edu.ijazahTertinggi);
  const hasS2 = (edu.ijazahList || []).some((x) => getDegreeRankValue(x) >= 5 && String(x).includes('S2'))
    || String(edu.ijazahTertinggi || '').includes('S2')
    || curRank >= 6;
  const tabs = [
    { id: 'Profesi', label: 'Profesi' },
    { id: 'S2', label: 'S2 (Magister)' },
    { id: 'S3', label: 'S3 (Doktor)' }
  ];
  const activeDeg = modal._degree || (hasS2 ? 'S3' : 'S2');
  const studyMode = modal._studyMode || (state.career?.jobId ? 'kelas_malam' : 'penuh_waktu');
  const programs = getAvailableGradPrograms(state, activeDeg);

  root.innerHTML = `
    <div class="modal-backdrop" id="grad-bd">
      <div class="modal-box modal-box-wide">
        <div class="modal-head">
          <div class="modal-title">${pxIcon('grad', 15)} Lanjut Studi (Profesi / S2 / S3)</div>
          <button class="btn-sec" id="grad-close">Tutup</button>
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">
          Ijazah terakhir: <strong>${esc(edu.ijazahTertinggi || 'Belum Ada')}</strong>
          ${(edu.ipk || 0) > 0 ? ` · IPK terakhir: <strong>${Number(edu.ipk).toFixed(2)}</strong>` : ''}
          ${state.career?.jobId ? ` · Sedang bekerja: <strong>${esc(state.career.title || 'Karyawan')}</strong>` : ''}
        </div>
        <div class="chip-row" style="margin-bottom:8px;">
          ${tabs.map((t) => `
            <button class="chip-btn ${activeDeg === t.id ? 'active' : ''}" data-gdeg="${t.id}">${esc(t.label)}</button>
          `).join('')}
        </div>
        ${state.career?.jobId ? `
          <div class="panel-card" style="padding:7px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:11.5px;font-weight:700;">Mode Kuliah:</span>
            <div style="display:flex;gap:6px;">
              <button class="chip-btn ${studyMode === 'kelas_malam' ? 'active' : ''}" data-gmode="kelas_malam">Kelas Malam (Tetap Kerja)</button>
              <button class="chip-btn ${studyMode === 'penuh_waktu' ? 'active' : ''}" data-gmode="penuh_waktu">Penuh Waktu</button>
            </div>
          </div>
        ` : ''}
        <div class="modal-scroll">
          ${programs.length ? programs.map((p) => {
            const canMalam = Boolean(p.allowWorkWhileStudy && !p.isAbroad);
            const effMode = (studyMode === 'kelas_malam' && canMalam) ? 'kelas_malam' : 'penuh_waktu';
            return `
              <div class="panel-card" style="margin-bottom:10px;padding:10px 11px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:800;font-size:13px;">${esc(p.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                      ${esc(p.instName)} · <strong>${p.durationYears} tahun</strong>
                      ${p.isAbroad ? ` · Luar Negeri (${esc(p.country)})` : ' · Dalam Negeri'}
                      ${canMalam ? ' · Fleksibel Kelas Malam' : ''}
                    </div>
                  </div>
                  <span class="tag-pill ${p.eligible ? 'mint' : ''}">${p.eligible ? esc(p.degreeLevel) : 'Terkunci'}</span>
                </div>
                <div style="font-size:11.5px;margin-top:6px;line-height:1.45;">
                  Biaya kuliah: <strong>${rp(p.annualCost)}/th</strong>
                  ${p.isAbroad ? ` · Biaya hidup: <strong>${rp(p.livingYearly)}/th</strong> (total ${rp(p.totalYearly)}/th)` : ''}
                  ${p.minIpk ? ` · Min IPK ${Number(p.minIpk).toFixed(2)}` : ''}
                  ${p.minIntel ? ` · Min Cerdas ${p.minIntel}` : ''}
                </div>
                ${!p.eligible && p.reason ? `
                  <div style="font-size:11px;color:var(--amber);font-weight:700;margin-top:5px;">
                    ${pxIcon('lock', 11)} ${esc(p.reason)}
                  </div>
                ` : `
                  <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">
                    <button class="btn-primary" data-genroll="${esc(p.id)}" data-gmode-eff="${effMode}">
                      Daftar ${p.isAbroad ? 'Mandiri' : 'Reguler'}${effMode === 'kelas_malam' ? ' (Kelas Malam)' : ''} — ${rp(p.totalYearly)}/th
                    </button>
                    ${(p.altTracks || []).map((tr) => `
                      <button class="choice-btn ${tr.eligible ? '' : 'locked'}" data-genroll="${esc(p.id)}" data-gtrack="${esc(tr.id)}" data-gmode-eff="${effMode}" ${tr.eligible ? '' : 'disabled'}>
                        <div class="choice-btn-row">
                          <span class="choice-btn-main">
                            ${pxIcon('medal', 14)}
                            <span>
                              <strong>${esc(tr.label)}</strong>
                              <div style="font-size:10.5px;font-weight:600;color:${tr.eligible ? 'var(--mint)' : 'var(--amber)'};margin-top:2px;">
                                ${esc(tr.eligible ? tr.desc : tr.reason)}
                              </div>
                            </span>
                          </span>
                          <span class="tag-pill ${tr.eligible ? 'cyan' : ''}">${tr.eligible ? 'Beasiswa' : 'Terkunci'}</span>
                        </div>
                      </button>
                    `).join('')}
                  </div>
                `}
              </div>
            `;
          }).join('') : `
            <div class="panel-card" style="text-align:center;padding:18px;font-size:12.5px;color:var(--text-muted);">
              Belum ada program studi untuk jenjang ini.
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  root.querySelector('#grad-close')?.addEventListener('click', closeTemp);
  root.querySelector('#grad-bd')?.addEventListener('click', (e) => {
    if (e.target.id === 'grad-bd') closeTemp();
  });
  root.querySelectorAll('[data-gdeg]').forEach((b) => b.addEventListener('click', () => {
    modal._degree = b.dataset.gdeg;
    rerender();
  }));
  root.querySelectorAll('[data-gmode]').forEach((b) => b.addEventListener('click', () => {
    modal._studyMode = b.dataset.gmode;
    rerender();
  }));
  root.querySelectorAll('[data-genroll]').forEach((b) => b.addEventListener('click', () => {
    const snap = captureSnapshot(state);
    const res = enrollGradProgram(state, b.dataset.genroll, {
      trackId: b.dataset.gtrack || null,
      studyMode: b.dataset.gmodeEff || 'penuh_waktu'
    });
    if (res.ok) {
      closeTemp();
      if (ctx.showActionOutcome) ctx.showActionOutcome(res, snap);
      else ctx.toast(res.msg || 'Berhasil mendaftar studi lanjutan.');
      ctx.save();
      ctx.refresh();
    } else {
      ctx.toast(res.msg || 'Belum dapat mendaftar program ini.');
    }
  }));
}

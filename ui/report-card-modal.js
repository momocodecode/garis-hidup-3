import { pxIcon } from './pixel-icons.js?v=v13';
import {
  getReportSlotsForState,
  applyReportRemedial,
  resolveReportParentChoice
} from '../engine/education-engine.js?v=v13';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function badgeTone(badge) {
  if (badge === 'Bintang Kelas' || badge === "Dean's List") return 'mint';
  if (badge === 'Rawan Remedial' || badge === 'Academic Probation') return 'red';
  if (badge === 'Paling Melonjak' || badge === 'Good Standing') return 'cyan';
  return 'amber';
}

export function renderReportCardModal(root, state, ctx, modal, { closeQueue, closeTemp, rerender }) {
  const { currentSlots, pastSlots, allSlots } = getReportSlotsForState(state);
  const defaultKey = modal._slotKey
    || modal.report?.slotKey
    || currentSlots.find((s) => s.isCurrent)?.key
    || allSlots[0]?.key
    || null;
  const selSlot = allSlots.find((s) => s.key === defaultKey) || allSlots[0] || null;
  const r = (selSlot && selSlot.report) ? selSlot.report : (!allSlots.length ? modal.report : null);
  const isFromQueue = !ctx.tempModal && state.modalQueue[0]?.type === 'report_card';
  const isTranscript = Boolean(r?.isTranscript);
  const isLatestCard = Boolean(r && state.edu?.lastReportCard && r.slotKey === state.edu.lastReportCard.slotKey);

  const renderTrend = (t) => {
    if (t === null || t === undefined || t === 0) return '<span class="trend-eq">—</span>';
    if (t > 0) return `<span class="trend-up">▲ ${t}</span>`;
    return `<span class="trend-dn">▼ ${Math.abs(t)}</span>`;
  };
  const gradeCls = (g) => g === 'A' ? 'mint' : g === 'B' ? 'cyan' : g === 'C' ? 'amber' : 'red';

  const rivalHtml = r?.rival && !isTranscript ? (() => {
    const d = r.rival.diff;
    const cmp = d > 0 ? `Unggul +${d} poin` : d < 0 ? `Selisih ${d} poin` : 'Seri!';
    return `<div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">Rival (${esc(r.rival.nickname)} · ${esc(r.rival.classRole)}): <strong>${r.rival.score}</strong> · <strong style="color:${d >= 0 ? 'var(--mint)' : 'var(--danger)'};">${cmp}</strong></div>`;
  })() : '';

  const pm = r?.parentMoment;
  const parentMomentHtml = pm && !isTranscript ? `
    <div class="panel-card" style="margin-top:8px;padding:9px 10px;">
      <div style="font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:3px;">MOMEN BAGI RAPOR · ${esc(pm.parentRole)} (${esc(pm.parentTrait)})</div>
      <div style="font-size:12.5px;line-height:1.45;">${esc(pm.text)}</div>
      ${pm.resolved && pm.resolvedText ? `
        <div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border);font-size:12px;color:var(--accent);">${esc(pm.resolvedText)}</div>
      ` : pm.needsChoice && isLatestCard && Array.isArray(pm.choices) && pm.choices.length ? `
        <div class="choice-stack" style="margin-top:8px;">
          ${pm.choices.map((ch) => `
            <button class="choice-btn" data-pmchoice="${ch.id}">
              <strong>${esc(ch.label)}</strong>
              <div class="meta-inline">${esc(ch.hint)}</div>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  ` : '';

  root.innerHTML = `
    <div class="modal-backdrop" id="rc-bd">
      <div class="rapor-box">
        <div class="rapor-head">
          <div class="modal-title">${pxIcon('scroll', 15)} ${esc(r ? r.title : (selSlot ? `RAPOR — ${selSlot.fullLabel}` : 'RAPOR SEKOLAH'))}</div>
          <button class="btn-sec" id="rc-close">${isFromQueue ? 'Lanjutkan' : 'Tutup'}</button>
        </div>

        ${allSlots.length ? `
          <div class="chip-row" style="margin-bottom:8px;flex-wrap:wrap;overflow:visible;">
            ${currentSlots.map((sl) => `
              <button class="chip-btn ${sl.key === selSlot?.key ? 'active' : ''}" data-rcslot="${sl.key}">
                ${esc(sl.label)}${sl.report ? '' : ' · —'}
              </button>
            `).join('')}
            ${pastSlots.map((sl) => `
              <button class="chip-btn ${sl.key === selSlot?.key ? 'active' : ''}" data-rcslot="${sl.key}">
                ${esc(sl.label)}
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div class="modal-scroll">
          ${r ? `
            ${isTranscript ? `
              <div class="panel-card" style="margin-bottom:8px;padding:9px 10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                  <div>
                    <div style="font-size:11px;color:var(--text-muted);font-weight:700;">TERM GPA</div>
                    <div style="font-size:20px;font-weight:800;">${esc(r.gpa || r.ipk || '0.00')} <span style="font-size:12px;color:var(--text-muted);">/ 4.00</span></div>
                  </div>
                  <span class="tag-pill ${badgeTone(r.standing)}">${esc(r.standing || 'Good Standing')}</span>
                </div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${esc(r.instName)} · ${r.year}${r.yearlyFocus ? ` · Focus: ${esc(r.yearlyFocus.label)}` : ''}</div>
              </div>
            ` : `
              <div class="panel-card" style="margin-bottom:8px;padding:8px 10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                  <div style="font-size:12.5px;">
                    ${r.rank ? `Peringkat <strong>#${r.rank}</strong> dari <strong>${r.classSize}</strong> ${r.isUni ? 'mahasiswa' : 'siswa'}` : `Rata-rata: <strong>${r.avg}</strong>`}
                    ${r.yearlyFocus ? ` · <span style="color:var(--accent);font-weight:700;">${esc(r.yearlyFocus.label)}</span>` : ''}
                  </div>
                  ${Array.isArray(r.badges) && r.badges.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;">${r.badges.map((bg) => `<span class="tag-pill ${badgeTone(bg)}">${esc(bg)}</span>`).join('')}</div>` : ''}
                </div>
                ${rivalHtml}
              </div>
            `}

            ${r.examSummary ? `
              <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;padding:7px 10px;font-size:11.5px;">
                <span>Ujian: <strong style="color:var(--mint);">${r.examSummary.totalRight} Benar</strong> · <strong style="color:var(--danger);">${r.examSummary.totalWrong} Salah</strong> (${r.examSummary.totalQuestions} soal)</span>
                <span style="color:var(--text-muted);">Jam belajar: <strong>${r.examSummary.studyHours} jam</strong> (<strong style="color:var(--accent);">×${Number(r.examSummary.studyMult || 1).toFixed(2)}</strong>)</span>
              </div>
            ` : ''}

            <table class="rapor-tbl">
              <thead>
                <tr>
                  <th>${isTranscript ? 'COURSE' : 'MATA PELAJARAN'}</th>
                  ${r.examSummary ? '<th class="num">B / S</th>' : ''}
                  <th class="num">${isTranscript ? 'GRADE' : (r.isUni ? 'NILAI / MUTU' : 'NILAI')}</th>
                  <th class="num">TREN</th>
                </tr>
              </thead>
              <tbody>
                ${r.rows.map((row) => {
                  const canRem = !isTranscript && isLatestCard && row.score < 70 && !row.remedialDone && (r.remedialSubjects || []).length <= 2;
                  return `
                    <tr>
                      <td>
                        ${esc(row.name)}
                        ${row.remedialDone ? '<span class="tag-pill mint" style="margin-left:4px;">Remedial</span>' : ''}
                        ${canRem ? `<button class="chip-btn" style="margin-left:6px;padding:2px 6px;font-size:10.5px;" data-remedial="${esc(row.name)}">Remedial</button>` : ''}
                      </td>
                      ${r.examSummary ? `<td class="num" style="font-size:11px;white-space:nowrap;">${row.tested ? `<span style="color:var(--mint);font-weight:700;">${row.right}B</span>/<span style="color:var(--danger);font-weight:700;">${row.wrong}S</span>` : `<span style="color:var(--text-muted);">${row.keptPrev ? 'Tetap' : '—'}</span>`}</td>` : ''}
                      <td class="num">${row.score >= 90 ? `<span class="score-hi">${row.score}</span>` : `<strong style="${row.score < 70 ? 'color:var(--danger);' : ''}">${row.score}</strong>`}${row.grade ? ` <span style="font-size:11px;color:var(--accent);">(${esc(row.grade)})</span>` : ''}</td>
                      <td class="num">${renderTrend(row.trend)}</td>
                    </tr>`;
                }).join('')}
                <tr class="avg-row">
                  <td>${isTranscript ? 'Term GPA' : (r.isUni ? 'Rata-rata / IPK' : 'Rata-rata')}</td>
                  ${r.examSummary ? `<td class="num" style="font-size:11px;">${r.examSummary.totalRight}B/${r.examSummary.totalWrong}S</td>` : ''}
                  <td class="num">${isTranscript ? `${r.gpa || r.ipk} (${r.avg})` : (r.isUni ? `${r.avg} (IPK ${r.ipk})` : r.avg)}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>

            ${!isTranscript && Array.isArray(r.attitude) && r.attitude.length ? `
              <div class="section-bar" style="margin-top:8px;">
                <span class="section-title">Laporan Sikap</span>
                <span class="tag-pill">${r.year}</span>
              </div>
              <div class="attitude-grid">
                ${r.attitude.map((a) => `
                  <div class="att-row">
                    <span class="att-lbl">${esc(a.label)}</span>
                    <span class="tag-pill ${gradeCls(a.grade)} att-grade">${esc(a.grade)}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${parentMomentHtml}

            <div class="rapor-foot">
              <div>
                <div class="rapor-note">${esc(r.note)}</div>
                <div class="rapor-sign">${esc(r.signer)}${r.teacherInfo?.styleLabel && !isTranscript ? ` · (${esc(r.teacherInfo.styleLabel)})` : ''}</div>
              </div>
              <div class="rapor-stamp">${esc(r.stamp)}</div>
            </div>
          ` : `
            <div class="panel-card" style="text-align:center;padding:22px 14px;">
              <div style="margin-bottom:8px;">${pxIcon('scroll', 26)}</div>
              <div style="font-weight:800;font-size:13.5px;margin-bottom:4px;">Rapor Masih Kosong</div>
              <div style="font-size:12px;color:var(--text-muted);">
                ${selSlot ? `Belum ada nilai untuk ${esc(selSlot.fullLabel)}.` : 'Belum ada nilai rapor.'} Rapor terbit otomatis saat naik kelas dan setelah ujian kelulusan.
              </div>
            </div>
          `}
        </div>

        <button class="btn-primary" id="rapor-ok" style="margin-top:10px;">${isFromQueue ? 'Simpan & Lanjutkan' : 'Tutup'}</button>
      </div>
    </div>`;

  const finishRc = () => { if (isFromQueue) closeQueue(); else closeTemp(); };
  root.querySelector('#rapor-ok')?.addEventListener('click', finishRc);
  root.querySelector('#rc-close')?.addEventListener('click', finishRc);
  if (!isFromQueue) {
    root.querySelector('#rc-bd')?.addEventListener('click', (e) => { if (e.target.id === 'rc-bd') finishRc(); });
  }
  root.querySelectorAll('[data-rcslot]').forEach((b) => b.addEventListener('click', () => {
    modal._slotKey = b.dataset.rcslot;
    rerender();
  }));
  root.querySelectorAll('[data-remedial]').forEach((b) => b.addEventListener('click', () => {
    const res = applyReportRemedial(state, b.dataset.remedial);
    ctx.toast(res.msg || 'Selesai.');
    ctx.save();
    rerender();
  }));
  root.querySelectorAll('[data-pmchoice]').forEach((b) => b.addEventListener('click', () => {
    const res = resolveReportParentChoice(state, b.dataset.pmchoice);
    ctx.toast(res.msg || 'Tersimpan.');
    ctx.save();
    rerender();
  }));
}

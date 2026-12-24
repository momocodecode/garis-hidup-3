import { rp } from '../data/eras.js?v=v13';
import { ABROAD_FUNDING_CONSTANTS, TUITION_CONSTANTS } from '../data/career-edu-config.js?v=v13';
import {
  resolveTuitionArrearsChoice,
  resolveAbroadGraduationDecision,
  applyLpdpPermitOrExemption
} from '../engine/abroad-engine.js?v=v13';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderAbroadTuitionModal(root, state, ctx, modal, { closeQueue, closeTemp, rerender }) {
  const isFromQueue = !ctx.tempModal && state.modalQueue[0]?.type === modal.type;
  const dismiss = () => { if (isFromQueue) closeQueue(); else closeTemp(); };

  if (modal.type === 'tuition_arrears') {
    const arr = state.edu?.tuitionArrears || modal.arrears || {};
    const isSD = Boolean(arr.isSD || state.edu?.jenjangAktif === 'SD/MI');
    const isUni = Boolean(arr.isUni || state.edu?.statusAktif === 'aktif_kuliah');
    const amt = Math.max(0, Math.round(arr.amount || 0));

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box modal-box-wide">
          <div class="modal-head">
            <div class="modal-title">Tunggakan SPP / UKT</div>
            <span class="tag-pill red">${isSD ? 'Kebal DO (SD)' : `Peringatan ${arr.warnings || 1}`}</span>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="font-size:13px;">
              <div><strong>${esc(arr.instName || state.edu?.jenjangAktif || 'Sekolah')}</strong></div>
              <div style="margin-top:4px;">Tagihan belum terbayar: <strong>${rp(amt)}</strong></div>
              <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
                ${isSD
                  ? 'Tenang, siswa SD tetap dilindungi dari Drop Out. Pilih cara penyelesaian bersama orang tua.'
                  : 'Selesaikan tunggakan ini agar tidak berlanjut ke sanksi Drop Out.'}
              </div>
            </div>
            <div class="choice-stack">
              <button class="choice-btn" data-arr="parent_help"><strong>1. Minta Bantuan Orang Tua</strong><div class="meta-inline">Minta dukungan finansial keluarga sesuai kemampuan.</div></button>
              <button class="choice-btn" data-arr="relief_ukt"><strong>2. Ajukan Keringanan UKT / SPP</strong><div class="meta-inline">Gunakan bukti ekonomi/SKTM/DTSEN (peluang dipengaruhi kampus & orang tua).</div></button>
              <button class="choice-btn" data-arr="mid_scholarship"><strong>3. Ajukan Beasiswa Tengah Jalan</strong><div class="meta-inline">Syarat ${isUni ? `IPK ≥ ${TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_IPK}` : `Rapor ≥ ${TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_RAPOR}`}.</div></button>
              <button class="choice-btn" data-arr="self_effort"><strong>4. Usahakan Mandiri</strong><div class="meta-inline">Kerja paruh waktu / tabungan pribadi${(state.char.age || 0) >= 18 ? ' (+ opsi pinjaman pendidikan)' : ''}.</div></button>
              ${isUni ? `<button class="choice-btn" data-arr="cuti_kuliah"><strong>5. Cuti Kuliah Sementara</strong><div class="meta-inline">Jeda kuliah 1 tahun untuk menata ulang dana.</div></button>` : ''}
              <button class="btn-sec" data-arr="accept_warning">${isSD ? 'Tutup (Dispensasi SD)' : 'Tunda & Terima Peringatan'}</button>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-arr]').forEach((btn) => btn.addEventListener('click', () => {
      const choice = btn.dataset.arr;
      const res = resolveTuitionArrearsChoice(state, choice, { takeLoan: choice === 'self_effort' && (state.char.age || 0) >= 18 });
      ctx.toast(res.msg || 'Tersimpan.');
      ctx.save();
      if (res.resolved || !state.edu?.tuitionArrears) dismiss();
      else rerender();
    }));
    return true;
  }

  if (modal.type === 'abroad_grad_decision') {
    const info = modal.info || state.edu?.pendingAbroadGradDecision || {};
    const bondRule = info.bondRule || state.edu?.bondRule || 'bebas';
    const hasBond = ['lpdp_wajib_pulang_2n', 'lpdp_wajib_pulang_2n1', 'wajib_pulang_2th'].includes(bondRule);
    const bondLabel = bondRule === 'lpdp_wajib_pulang_2n'
      ? `LPDP 2N (${info.bondYearsLeft || state.edu?.bondYearsLeft || 0} th di Indonesia)`
      : bondRule === 'lpdp_wajib_pulang_2n1'
        ? `LPDP 2N+1 (${info.bondYearsLeft || state.edu?.bondYearsLeft || 0} th di Indonesia)`
        : bondRule === 'wajib_pulang_2th'
          ? 'Wajib pulang 2 tahun'
          : 'Bebas tanpa ikatan pulang';

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box modal-box-wide">
          <div class="modal-head">
            <div class="modal-title">Langkah Pasca-Lulus Luar Negeri</div>
            <span class="tag-pill ${hasBond ? 'amber' : 'mint'}">${hasBond ? 'Ikatan Dinas' : 'Bebas'}</span>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="font-size:13px;">
              <div>Selamat lulus dari <strong>${esc(info.instName || 'Kampus Luar Negeri')}</strong> (${esc(info.country || state.char.country)})!</div>
              <div style="margin-top:6px;color:var(--text-muted);">Aturan pendanaan: <strong>${esc(bondLabel)}</strong></div>
              ${hasBond ? `<div style="margin-top:6px;color:var(--danger);font-size:12px;">Jika menetap tanpa izin/pengecualian resmi: ganti rugi besar masuk utang, blacklist ASN/BUMN, sifat Pelanggar Ikatan, dan sorotan publik.</div>` : ''}
            </div>
            <div class="choice-stack">
              <button class="btn-primary" id="ab-return">Pulang ke Indonesia (${hasBond ? 'Jalani Pengabdian' : 'Bawa Wawasan Global'})</button>
              <button class="choice-btn" id="ab-stay"><strong>Menetap / Kerja di ${esc(info.country || 'Luar Negeri')}</strong><div class="meta-inline">${hasBond ? 'Berisiko sanksi pelanggaran ikatan dinas!' : 'Aman tanpa sanksi — aktifkan Visa Post-Study 2 th.'}</div></button>
              ${bondRule.startsWith('lpdp_') ? `
                <button class="choice-btn" id="ab-permit"><strong>Ajukan Izin Magang / Riset LPDP (maks. 2 th)</strong><div class="meta-inline">Tetap berada di LN sementara secara resmi.</div></button>
                <button class="choice-btn" id="ab-exempt"><strong>Klaim Pengecualian Instansi (ASN / BUMN / PBB)</strong><div class="meta-inline">Tetap dihitung pengabdian resmi.</div></button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector('#ab-return')?.addEventListener('click', () => {
      resolveAbroadGraduationDecision(state, 'return_id');
      ctx.toast('Selamat kembali ke Indonesia!');
      ctx.save();
      dismiss();
    });
    root.querySelector('#ab-stay')?.addEventListener('click', () => {
      const res = resolveAbroadGraduationDecision(state, 'stay_abroad');
      ctx.toast(res.breached ? 'Sanksi pelanggaran ikatan dinas dijatuhkan!' : 'Berkarier di luar negeri dimulai.');
      ctx.save();
      dismiss();
    });
    root.querySelector('#ab-permit')?.addEventListener('click', () => {
      const pRes = applyLpdpPermitOrExemption(state, 'permit', { years: 1 });
      if (pRes.ok) {
        resolveAbroadGraduationDecision(state, 'stay_abroad', { permitGranted: true });
        ctx.toast(pRes.msg);
        ctx.save();
        dismiss();
      } else {
        ctx.toast(pRes.msg);
      }
    });
    root.querySelector('#ab-exempt')?.addEventListener('click', () => {
      const org = ABROAD_FUNDING_CONSTANTS.LPDP_EXEMPT_ORGS[3];
      const eRes = applyLpdpPermitOrExemption(state, 'exemption', { org });
      if (eRes.ok) {
        resolveAbroadGraduationDecision(state, 'stay_abroad', { exemptGranted: true, exemptOrg: org });
        ctx.toast(eRes.msg);
        ctx.save();
        dismiss();
      }
    });
    return true;
  }

  if (modal.type === 'abroad_bond_permit') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">Pengabdian & Izin LPDP</div>
            <button class="btn-sec" id="abp-close">Tutup</button>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="font-size:12.5px;">
              <div>Status: <strong>${esc(state.edu?.bondStatus || 'none')}</strong> · Sisa: <strong>${state.edu?.bondYearsLeft || 0} tahun</strong></div>
              <div style="margin-top:4px;">Izin magang/riset terpakai: <strong>${state.edu?.permitYearsUsed || 0} / ${ABROAD_FUNDING_CONSTANTS.LPDP_MAX_PERMIT_YEARS} th</strong></div>
            </div>
            <div class="choice-stack">
              <button class="choice-btn" id="abp-permit"><strong>Ajukan Izin Magang / Riset (+1 Tahun)</strong></button>
              ${ABROAD_FUNDING_CONSTANTS.LPDP_EXEMPT_ORGS.map((org, idx) => `
                <button class="choice-btn" data-org="${idx}"><strong>Pengecualian: ${esc(org)}</strong></button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#abp-close')?.addEventListener('click', dismiss);
    root.querySelector('#abp-permit')?.addEventListener('click', () => {
      const res = applyLpdpPermitOrExemption(state, 'permit', { years: 1 });
      ctx.toast(res.msg);
      ctx.save();
      if (res.ok) dismiss();
    });
    root.querySelectorAll('[data-org]').forEach((b) => b.addEventListener('click', () => {
      const org = ABROAD_FUNDING_CONSTANTS.LPDP_EXEMPT_ORGS[Number(b.dataset.org)];
      const res = applyLpdpPermitOrExemption(state, 'exemption', { org });
      ctx.toast(res.msg);
      ctx.save();
      if (res.ok) dismiss();
    }));
    return true;
  }

  return false;
}

import { getSeason, getEraInfo, rp } from '../../data/eras.js?v=v13';
import { EKSKUL_CATALOG, CLIQUES } from '../../data/education-data.js?v=v13';
import { OLYMPIAD_LIST, getOlympiadsForLevel } from '../../data/olympiad-data.js?v=v13';
import { REL_GROUPS } from '../../data/relationships-data.js?v=v13';
import { ACTIVITIES_32, ACTIVITY_CATEGORIES, BABY_ACTIONS, TODDLER_ACTIONS } from '../../data/activities-data.js?v=v13';
import { currentYear, getQuotaCount, getParents, isInPrison } from '../../engine/rules.js?v=v13';
import { PRISON_ACTIONS, runPrisonAction } from '../../engine/activity-engine.js?v=v13';
import { renderCareerPanel } from './career-tab.js?v=v13';
import { renderWeeklySchedulePanel } from './schedule-tab.js?v=v13';
import { renderLesPanel } from './les-tab.js?v=v13';
import { renderAssetsTabScreen } from './assets-tab.js?v=v13';
import { renderFuturePlansPanel, renderFocusHintStripHtml, bindFocusHintLinks } from './plans-tab.js?v=v13';
import {
  actionStudyHard, actionUks, getCampusClinicCost, actionJoinEkskul, actionTrainEkskul,
  actionJoinClique, actionJoinKaderisasi, actionStartOlympiad, actionRequestDropOut,
  actionKejarPaket, actionCutiKuliah, actionResumeKuliah, ensureSchoolSocial,
  getOlympiadEligibility, ensureEduState, YEARLY_STUDY_FOCUS, setYearlyFocus,
  getCollegeProgressLabel, getDegreeRankValue
} from '../../engine/education-engine.js?v=v13';
import {
  performBabyOrToddlerAction, spendTimeWithAll,
  isNpcInRelasi, canAskOutNpc, performRoleRelAction
} from '../../engine/relationship-engine.js?v=v13';
import { getYearsSinceContact } from '../../engine/systemic-logic.js?v=v13';
import { drawPixelAvatar } from '../pixel-avatar.js?v=v13';
import { pxIcon, iconFor } from '../pixel-icons.js?v=v13';
import { getLifeStageInfo, classifyJournalMoment, renderMomentPolaroidHtml } from '../polaroid-portrait.js?v=v15';

function barColor(v) {
  return v <= 15 ? 'var(--stat-red)' : v <= 35 ? 'var(--stat-amber)' : 'var(--stat-green)';
}

// ===== 1. JURNAL (ALBUM KENANGAN — HALAMAN BUKU TULIS UTAMA) =====
export function renderJournalTab(el, state, ctx) {
  const year = currentYear(state);
  const season = getSeason(year, state.char.ageMonths, state.char.religion);
  const stageInfo = getLifeStageInfo(state);
  const groups = state.journal || [];
  const lastIdx = groups.length - 1;

  el.innerHTML = `
    <div class="notebook-sheet">
      <div class="notebook-head-bar">
        <div class="notebook-head-title">Album Kenangan · ${stageInfo.label}</div>
        <div class="notebook-head-meta">${season} · ${year}</div>
      </div>

      ${groups.map((g, gi) => {
        const isLatest = gi === lastIdx;
        const ageNum = parseInt(String(g.ageKey), 10);
        const ageTitle = Number.isFinite(ageNum) ? `Umur ${ageNum} Tahun` : `Umur ${g.ageKey}`;
        const momentStageKey = Number.isFinite(ageNum)
          ? (ageNum < 6 ? 'bayi' : ageNum < 12 ? 'sd' : ageNum < 15 ? 'smp' : ageNum < 18 ? 'sma' : ageNum >= 60 ? 'lansia' : 'dewasa')
          : stageInfo.key;

        return `
          <section class="notebook-age-section ${isLatest ? 'is-latest' : ''}" data-age-section="${g.ageKey}">
            <h2 class="notebook-age-heading">
              <span class="notebook-age-label">${ageTitle}</span>
              <span class="notebook-age-year">${g.year}</span>
            </h2>
            <div class="notebook-notes-list">
              ${(g.entries || []).map((e) => {
                const moment = classifyJournalMoment(e, ageNum);
                const momentHtml = moment
                  ? renderMomentPolaroidHtml(moment, { ...state.char, age: Number.isFinite(ageNum) ? ageNum : state.char.age }, { stageKey: momentStageKey })
                  : '';
                return `
                  <article class="notebook-entry ${e.tone ? `tone-${e.tone}` : ''}">
                    <p class="notebook-entry-text">${e.text}</p>
                    ${momentHtml ? `<div class="notebook-entry-decor">${momentHtml}</div>` : ''}
                    ${(e.originId || e.originSummary) ? `<button class="notebook-causal-btn" data-orig-id="${e.originId || ''}" data-orig-sum="${(e.originSummary || '').replace(/"/g, '&quot;')}" data-cur-txt="${e.text.replace(/"/g, '&quot;')}">Lihat jejak keputusan ini</button>` : ''}
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;

  el.querySelectorAll('[data-orig-id]').forEach((b) => b.addEventListener('click', () => {
    ctx.openModal({
      type: 'causal_chain',
      originId: b.dataset.origId || null,
      originSummary: b.dataset.origSum || null,
      currentText: b.dataset.curTxt || ''
    });
  }));
}

// ===== 2. KARIR -> SEKOLAH & PEKERJAAN =====
export function renderSchoolCareerTab(el, state, ctx) {
  const age = state.char.age;
  const year = currentYear(state);
  const era = getEraInfo(year);
  const edu = state.edu;
  ensureSchoolSocial(state);

  if (!ctx.karirMain) {
    ctx.karirMain = (age >= 18 && !['aktif_sekolah', 'aktif_kuliah'].includes(edu.statusAktif)) ? 'pekerjaan' : 'sekolah';
  }
  if (!ctx.scSub || ctx.scSub === 'waktu') ctx.scSub = 'studi';

  el.innerHTML = `
    <div class="seg-row seg-row-karir" style="margin-bottom:8px;">
      <button class="seg-btn ${ctx.karirMain === 'sekolah' ? 'active' : ''}" data-kmain="sekolah">${pxIcon('grad', 15)} Sekolah</button>
      <button class="seg-btn ${ctx.karirMain === 'rencana' ? 'active' : ''}" data-kmain="rencana">${pxIcon('scroll', 15)} Rencana</button>
      <button class="seg-btn ${ctx.karirMain === 'jadwal' ? 'active' : ''}" data-kmain="jadwal">${pxIcon('clock', 15)} Jadwal</button>
      <button class="seg-btn ${ctx.karirMain === 'pekerjaan' ? 'active' : ''}" data-kmain="pekerjaan">${pxIcon('career', 15)} Pekerjaan</button>
    </div>
    <div id="karir-panel-root"></div>
  `;

  el.querySelectorAll('[data-kmain]').forEach((b) => b.addEventListener('click', () => {
    if (ctx.karirMain !== b.dataset.kmain) ctx.recordViewHistory?.();
    ctx.karirMain = b.dataset.kmain;
    ctx.refresh();
  }));

  const root = el.querySelector('#karir-panel-root');

  if (ctx.karirMain === 'rencana') {
    renderFuturePlansPanel(root, state, ctx);
    return;
  }

  if (ctx.karirMain === 'pekerjaan') {
    renderCareerPanel(root, state, ctx);
    return;
  }

  if (ctx.karirMain === 'jadwal') {
    renderWeeklySchedulePanel(root, state, ctx);
    return;
  }

  ensureEduState(state);
  const isEnrolled = ['aktif_sekolah', 'aktif_kuliah'].includes(edu.statusAktif);
  const isPaud = edu.statusAktif === 'paud_tk';

  const hasRaporValue = edu.statusAktif === 'aktif_kuliah'
    ? (edu.ipk > 0)
    : (edu.nilaiRapor !== null && edu.nilaiRapor !== undefined && edu.nilaiRapor > 0 && Boolean(edu.lastReportCard));
  const raporDisp = edu.statusAktif === 'aktif_kuliah'
    ? (edu.ipk > 0 ? edu.ipk.toFixed(2) : '—')
    : (hasRaporValue ? edu.nilaiRapor : '—');

  root.innerHTML = `
    <div class="panel-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:800;font-size:14px;">${edu.institusi ? edu.institusi.name : edu.jenjangAktif}</div>
          <div style="font-size:11.5px;color:var(--text-muted);">
            ${isEnrolled ? `${edu.statusAktif === 'aktif_kuliah' ? `${edu.degreeLevel || 'S1'} · ${getCollegeProgressLabel(edu).label}` : `${edu.jenjangAktif} · Kelas ${edu.kelasAtauSemester}`}` : edu.statusAktif === 'gap_year' ? `Gap Year (Tahun ke-${edu.gapYear.tahunKe})` : `Ijazah Terakhir: ${edu.ijazahTertinggi}`}
          </div>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
          ${edu.statusAktif === 'aktif_kuliah' && edu.studyMode === 'kelas_malam' ? `<span class="tag-pill amber">Kelas Malam</span>` : ''}
          ${edu.region === 'ABROAD' || edu.institusi?.isAbroad ? `<span class="tag-pill cyan">LN · ${edu.country || state.char.country}</span>` : ''}
          ${edu.beasiswa.aktif ? `<span class="tag-pill mint">Beasiswa</span>` : ''}
          ${edu.tuitionArrears ? `<span class="tag-pill red">Tunggakan</span>` : ''}
        </div>
      </div>
      ${isEnrolled ? `
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box"><div class="kv-k">${edu.statusAktif === 'aktif_kuliah' ? 'IPK' : 'Nilai Rapor'}</div><div class="kv-v">${raporDisp}</div></div>
          <div class="kv-box"><div class="kv-k">Popularitas / BK</div><div class="kv-v">${edu.popularitas}% / ${edu.poinBK}</div></div>
        </div>
      ` : isPaud ? `
        <div class="kv-box" style="margin-top:8px;"><div class="kv-k">Keaktifan PAUD/TK</div><div class="kv-v">${edu.keaktifanPaud}%</div></div>
      ` : ''}
    </div>

    <div class="chip-row">
      <button class="chip-btn ${ctx.scSub === 'studi' ? 'active' : ''}" data-sc="studi">Studi</button>
      <button class="chip-btn ${ctx.scSub === 'les' ? 'active' : ''}" data-sc="les">Les</button>
      <button class="chip-btn ${ctx.scSub === 'ekskul' ? 'active' : ''}" data-sc="ekskul">Ekskul</button>
      <button class="chip-btn ${ctx.scSub === 'sosial' ? 'active' : ''}" data-sc="sosial">Sekolah & Geng</button>
    </div>
    ${ctx.scSub === 'studi' ? renderFocusHintStripHtml(state, 'sekolah') : ''}
    <div id="sc-body"></div>
  `;

  bindFocusHintLinks(root, ctx);
  root.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => {
    if (ctx.scSub !== b.dataset.sc) ctx.recordViewHistory?.();
    ctx.scSub = b.dataset.sc;
    ctx.refresh();
  }));
  const body = root.querySelector('#sc-body');

  if (ctx.scSub === 'studi') {
    const isSiswa = edu.statusAktif === 'aktif_sekolah';
    const isMahasiswa = edu.statusAktif === 'aktif_kuliah';
    const clinicCost = getCampusClinicCost(state);
    const canChooseSD = !isEnrolled && age >= 6 && edu.ijazahTertinggi === 'Belum Ada' && edu.statusAktif !== 'drop_out';
    const canChooseSMP = !isEnrolled && age >= 12 && edu.ijazahTertinggi === 'SD' && edu.statusAktif !== 'drop_out';
    const canChooseSMA = !isEnrolled && age >= 15 && edu.ijazahTertinggi === 'SMP' && edu.statusAktif !== 'drop_out';
    const canChooseKuliah = !isEnrolled && (edu.statusAktif === 'gap_year' || (age >= 18 && edu.ijazahTertinggi === 'SMA'));
    const curDegRank = getDegreeRankValue(edu.ijazahTertinggi);
    const canGradStudy = !isEnrolled && edu.statusAktif !== 'cuti_kuliah' && edu.statusAktif !== 'drop_out' && curDegRank >= 4;
    const hasS2Grad = (edu.ijazahList || []).some((x) => getDegreeRankValue(x) >= 5 && String(x).includes('S2'))
      || String(edu.ijazahTertinggi || '').includes('S2')
      || curDegRank >= 6;
    const hasHistoryRapor = Object.keys(edu.reportHistory || {}).length > 0;

    body.innerHTML = `
      <div class="menu-list">
        ${edu.tuitionArrears ? `
          <button class="menu-row" id="e-arrears"><div class="menu-left"><span class="menu-ico">${pxIcon('alert', 16)}</span><span class="menu-label">Selesaikan Tunggakan SPP/UKT</span></div><span class="tag-pill red">${rp(edu.tuitionArrears.amount)}</span></button>
        ` : ''}
        ${['pending', 'active', 'permit', 'exempt'].includes(edu.bondStatus) && edu.bondRule && edu.bondRule !== 'bebas' && edu.bondRule !== 'none' ? `
          <button class="menu-row" id="e-bond"><div class="menu-left"><span class="menu-ico">${pxIcon('scroll', 16)}</span><span class="menu-label">Ikatan Dinas (${edu.bondRule.startsWith('lpdp_') ? 'LPDP' : 'Wajib Pulang'})</span></div><span class="tag-pill amber">${edu.bondYearsLeft || 0} th</span></button>
        ` : ''}
        ${isEnrolled ? `
          <button class="menu-row" id="e-study"><div class="menu-left"><span class="menu-ico">${pxIcon('brain', 16)}</span><span class="menu-label">Belajar Lebih Giat</span></div><span class="chev">${pxIcon('chev', 12)}</span></button>
          <button class="menu-row" id="e-uks">
            <div class="menu-left"><span class="menu-ico">${pxIcon('med', 16)}</span><span class="menu-label">${isMahasiswa ? 'Klinik Kampus' : 'UKS'}</span></div>
            <span class="tag-pill ${isMahasiswa ? 'amber' : 'mint'}">${isMahasiswa ? rp(clinicCost) : 'Gratis'}</span>
          </button>
          <button class="menu-row" id="e-rapor">
            <div class="menu-left"><span class="menu-ico">${pxIcon('scroll', 16)}</span><span class="menu-label">${isMahasiswa ? 'Rapor / KHS per Semester' : 'Rapor & Laporan Sikap'}</span></div>
            <span class="tag-pill ${hasRaporValue ? 'cyan' : ''}">${hasRaporValue ? (isMahasiswa ? `IPK ${edu.ipk.toFixed(2)}` : `Rata ${edu.lastReportCard.avg}`) : 'Kosong'}</span>
          </button>
          ${isMahasiswa ? `<button class="menu-row" id="e-cuti"><div class="menu-left"><span class="menu-ico">${pxIcon('pause', 16)}</span><span class="menu-label">Ajukan Cuti Akademik</span></div><span class="chev">${pxIcon('chev', 12)}</span></button>` : ''}
          ${edu.jenjangAktif !== 'SD/MI' ? `<button class="menu-row" id="e-do"><div class="menu-left"><span class="menu-ico">${pxIcon('door', 16)}</span><span class="menu-label">Ajukan Drop Out (DO)</span></div><span class="tag-pill red">Risiko</span></button>` : ''}
        ` : edu.statusAktif === 'cuti_kuliah' ? `
          <button class="menu-row" id="e-resume"><div class="menu-left"><span class="menu-ico">${pxIcon('play', 16)}</span><span class="menu-label">Aktif Kuliah Kembali</span></div><span class="tag-pill mint">Lanjut</span></button>
        ` : edu.statusAktif === 'drop_out' ? `
          <button class="menu-row" id="e-paket"><div class="menu-left"><span class="menu-ico">${pxIcon('scroll', 16)}</span><span class="menu-label">Daftar Kejar Paket B / C</span></div><span class="tag-pill cyan">${rp(eraCost(1500000, year))}</span></button>
        ` : canChooseSD ? `
          <button class="menu-row" id="e-daftar-sd"><div class="menu-left"><span class="menu-ico">${pxIcon('school', 16)}</span><span class="menu-label">Pilih Sekolah Dasar (SD/MI)</span></div><span class="tag-pill mint">Pilih</span></button>
        ` : canChooseSMP ? `
          <button class="menu-row" id="e-daftar-smp"><div class="menu-left"><span class="menu-ico">${pxIcon('school', 16)}</span><span class="menu-label">Pilih Sekolah (SMP/MTs)</span></div><span class="tag-pill mint">Pilih</span></button>
        ` : canChooseSMA ? `
          <button class="menu-row" id="e-daftar-sma"><div class="menu-left"><span class="menu-ico">${pxIcon('school', 16)}</span><span class="menu-label">Pilih Sekolah (SMA/SMK/MA)</span></div><span class="tag-pill mint">Pilih</span></button>
        ` : canChooseKuliah ? `
          <button class="menu-row" id="e-daftar-kuliah"><div class="menu-left"><span class="menu-ico">${pxIcon('grad', 16)}</span><span class="menu-label">Pilih Perguruan Tinggi (${era.ptnName})</span></div><span class="tag-pill mint">Pilih</span></button>
        ` : canGradStudy ? `
          <button class="menu-row" id="e-grad-study"><div class="menu-left"><span class="menu-ico">${pxIcon('grad', 16)}</span><span class="menu-label">Lanjut Studi (Profesi / S2 / S3)</span></div><span class="tag-pill mint">${hasS2Grad ? 'S3 Buka' : 'Daftar'}</span></button>
        ` : `
          <div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">${age < 6 ? 'SD dimulai usia 6 tahun.' : 'Pendidikan formal selesai.'}</div>
        `}
        ${!isEnrolled && hasHistoryRapor ? `
          <button class="menu-row" id="e-rapor"><div class="menu-left"><span class="menu-ico">${pxIcon('scroll', 16)}</span><span class="menu-label">Riwayat Rapor &amp; KHS</span></div><span class="chev">${pxIcon('chev', 12)}</span></button>
        ` : ''}
      </div>
      ${isEnrolled ? `
        <div class="section-bar" style="margin-top:8px;">
          <span class="section-title">Fokus Tahunan (Opsional)</span>
          <span class="tag-pill cyan">${edu.yearlyFocus ? (YEARLY_STUDY_FOCUS.find((f) => f.id === edu.yearlyFocus)?.label || 'Aktif') : 'Seimbang'}</span>
        </div>
        <div class="chip-row" style="flex-wrap:wrap;overflow:visible;">
          ${YEARLY_STUDY_FOCUS.map((f) => `
            <button class="chip-btn ${edu.yearlyFocus === f.id ? 'active' : ''}" data-yfocus="${f.id}" title="${f.shortDesc}">
              ${f.label} <span style="opacity:.72;font-weight:600;">(${f.shortDesc})</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
      ${isSiswa ? `
        <div class="section-bar">
          <span class="section-title">Olimpiade & Kompetisi</span>
        </div>
        <div class="menu-list">
          ${getOlympiadsForLevel(edu.jenjangAktif).map((comp) => {
            const elig = getOlympiadEligibility(state, comp.id);
            const entered = elig.alreadyEntered;
            const locked = !elig.canJoin;
            return `
              <button class="menu-row oly-card ${locked ? 'locked' : ''}" data-oly="${comp.id}" ${locked ? 'disabled' : ''}>
                <div class="oly-card-main">
                  <div class="oly-card-head">
                    <span class="menu-ico">${iconFor(comp.ico, 16)}</span>
                    <div style="min-width:0;flex:1;">
                      <div class="menu-label">${comp.name}</div>
                      ${!entered && locked ? `<div class="oly-lock-reason">${pxIcon('lock', 11)} ${elig.reason}</div>` : ''}
                      ${!entered && !locked ? `<div class="oly-ok-meta">${elig.subjectName}: ${elig.score}</div>` : ''}
                    </div>
                    ${!locked ? `<span class="chev">${pxIcon('chev', 12)}</span>` : ''}
                  </div>
                  ${entered ? `<div class="oly-stamp-wrap"><span class="oly-stamp ${elig.yearResult?.medal ? 'won' : ''}">${elig.yearResult.stampText}</span></div>` : ''}
                </div>
              </button>`;
          }).join('')}
        </div>
      ` : ''}
    `;

    body.querySelectorAll('[data-yfocus]').forEach((b) => b.addEventListener('click', () => {
      const next = edu.yearlyFocus === b.dataset.yfocus ? null : b.dataset.yfocus;
      const res = setYearlyFocus(state, next);
      ctx.toast(res.msg);
      ctx.save();
      ctx.refresh();
    }));
    body.querySelector('#e-arrears')?.addEventListener('click', () => { ctx.openModal({ type: 'tuition_arrears', arrears: edu.tuitionArrears }); });
    body.querySelector('#e-bond')?.addEventListener('click', () => { ctx.openModal({ type: 'abroad_bond_permit' }); });
    body.querySelector('#e-study')?.addEventListener('click', () => ctx.confirmAction({ category: 'BELAJAR', ribbonTone: 'mint', ico: 'brain', title: 'Belajar Lebih Giat', prompt: 'Selesaikan mini-game otak untuk menaikkan Kecerdasan & nilai?', cost: 0, cta: 'Mulai Mini-Game', onConfirm: () => actionStudyHard(state) }));
    body.querySelector('#e-rapor')?.addEventListener('click', () => { ctx.openModal({ type: 'report_card', report: edu.lastReportCard || null }); });
    body.querySelector('#e-uks')?.addEventListener('click', () => ctx.confirmAction({
      category: isMahasiswa ? 'KLINIK KAMPUS' : 'UKS SEKOLAH',
      ribbonTone: 'red',
      ico: 'med',
      title: isMahasiswa ? 'Klinik Kampus' : 'UKS Sekolah',
      prompt: isMahasiswa ? `Periksa kesehatan di Klinik Kampus (${rp(clinicCost)})?` : 'Istirahat dan periksa gratis di UKS sekolah?',
      cost: isMahasiswa ? clinicCost : 0,
      cta: isMahasiswa ? 'Berobat ke Klinik Kampus' : 'Pergi ke UKS',
      onConfirm: (pay) => actionUks(state, pay)
    }));
    body.querySelector('#e-cuti')?.addEventListener('click', () => ctx.confirmAction({ category: 'PENDIDIKAN', ico: 'pause', title: 'Ajukan Cuti Akademik', prompt: 'Ambil cuti kuliah satu tahun?', cost: 0, cta: 'Ajukan Cuti', onConfirm: () => actionCutiKuliah(state) }));
    body.querySelector('#e-resume')?.addEventListener('click', () => ctx.confirmAction({ category: 'PENDIDIKAN', ico: 'play', title: 'Aktif Kuliah Kembali', prompt: 'Lanjutkan studi kuliahmu di semester baru?', cost: 0, cta: 'Aktif Kembali', onConfirm: () => actionResumeKuliah(state) }));
    body.querySelector('#e-do')?.addEventListener('click', () => ctx.confirmAction({ category: 'PENDIDIKAN', ribbonTone: 'red', ico: 'door', title: 'Ajukan Drop Out (DO)', prompt: 'Yakin ingin keluar permanen dari jenjang pendidikan ini?', cost: 0, cta: 'Ya, Drop Out', onConfirm: () => actionRequestDropOut(state) }));
    body.querySelector('#e-paket')?.addEventListener('click', () => ctx.confirmAction({ category: 'PENDIDIKAN', ico: 'scroll', title: 'Daftar Kejar Paket B / C', prompt: 'Ikuti ujian penyetaraan ijazah sekarang?', cost: 0, cta: 'Daftar Sekarang', onConfirm: () => actionKejarPaket(state) }));
    body.querySelector('#e-daftar-sd')?.addEventListener('click', () => {
      ctx.openModal({ type: 'edu_transition', nextLevel: 'SD', title: 'Pilih Sekolah Dasar (SD/MI)', closable: true });
    });
    body.querySelector('#e-daftar-smp')?.addEventListener('click', () => {
      ctx.openModal({ type: 'edu_transition', nextLevel: 'SMP', title: 'Pilih Sekolah (SMP/MTs)', closable: true });
    });
    body.querySelector('#e-daftar-sma')?.addEventListener('click', () => {
      ctx.openModal({ type: 'edu_transition', nextLevel: 'SMA', title: 'Pilih Sekolah (SMA/SMK/MA)', closable: true });
    });
    body.querySelector('#e-daftar-kuliah')?.addEventListener('click', () => {
      ctx.openModal({ type: 'edu_transition', nextLevel: 'KULIAH', title: `Pilih Perguruan Tinggi (${era.ptnName})`, closable: true });
    });
    body.querySelector('#e-grad-study')?.addEventListener('click', () => {
      ctx.openModal({ type: 'grad_study_hub', _degree: hasS2Grad ? 'S3' : 'S2' });
    });
    body.querySelectorAll('[data-oly]').forEach((b) => b.addEventListener('click', () => {
      const comp = OLYMPIAD_LIST.find((x) => x.id === b.dataset.oly);
      if (!comp) return;
      const elig = getOlympiadEligibility(state, comp.id);
      if (!elig.canJoin) { ctx.toast(elig.reason); return; }
      ctx.confirmAction({
        category: 'OLIMPIADE & KOMPETISI', ribbonTone: 'mint', ico: comp.ico,
        title: `${comp.name} — Tingkat Kabupaten`,
        prompt: `Syarat terpenuhi (${elig.subjectName}: ${elig.score}). Menang juara 1–3 mendapat medali, hadiah uang, dan lanjut jenjang berikutnya.`,
        cost: 0, cta: 'Mulai Lomba',
        onConfirm: () => actionStartOlympiad(state, comp.id, 0)
      });
    }));
  }

  else if (ctx.scSub === 'les') {
    renderLesPanel(body, state, ctx);
  }

  else if (ctx.scSub === 'ekskul') {
    body.innerHTML = `
      ${edu.ekskulAktif.length ? `
        <div class="section-bar"><span class="section-title">Klub Aktif</span></div>
        <div class="menu-list">
          ${edu.ekskulAktif.map((k) => `
            <div class="panel-card" style="margin:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${k.name}</strong>
                <span class="tag-pill cyan">${k.jabatan} · ${k.performa}%</span>
              </div>
              <div class="seg-row" style="margin-top:8px;">
                <button class="btn-sec" data-train="${k.id}">Latihan</button>
                <button class="btn-danger" data-join="${k.id}">Keluar</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${edu.statusAktif === 'aktif_kuliah' ? `
        <div class="section-bar"><span class="section-title">Kaderisasi & Alumni</span></div>
        <div class="menu-list">
          <button class="menu-row" id="e-kader"><div class="menu-left"><span class="menu-ico">${pxIcon('bank', 16)}</span><span class="menu-label">${edu.kaderisasiAlumni.aktif ? edu.kaderisasiAlumni.nama : 'Ikut Kaderisasi Kampus'}</span></div><span class="tag-pill ${edu.kaderisasiAlumni.aktif ? 'mint' : ''}">${edu.kaderisasiAlumni.aktif ? 'Aktif' : 'Daftar'}</span></button>
        </div>
      ` : ''}
      <div class="section-bar"><span class="section-title">Daftar Ekskul / UKM</span></div>
      <div class="menu-list">
        ${EKSKUL_CATALOG.map((e) => {
          const active = edu.ekskulAktif.some((x) => x.id === e.id);
          const locked = age < 12 || !isEnrolled || ['SD/MI', 'PAUD/TK'].includes(edu.jenjangAktif);
          return `<button class="menu-row ${locked ? 'locked' : ''}" data-join="${e.id}" ${locked ? 'disabled' : ''}>
            <div class="menu-left"><span class="menu-ico">${pxIcon('trophy', 16)}</span><span class="menu-label">${e.name}</span></div>
            <span class="tag-pill ${active ? 'mint' : ''}">${active ? 'Aktif' : locked ? 'SMP+' : 'Gabung'}</span>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => { const ex = EKSKUL_CATALOG.find((x) => x.id === b.dataset.join); const active = edu.ekskulAktif.some((x) => x.id === b.dataset.join); ctx.confirmAction({ category: 'EKSKUL / UKM', ico: 'trophy', title: ex?.name || 'Ekskul', prompt: active ? 'Keluar dari klub ini?' : `Bergabung di ${ex?.name}?`, cost: 0, cta: active ? 'Keluar Klub' : 'Daftar Klub', onConfirm: () => actionJoinEkskul(state, b.dataset.join) }); }));
    body.querySelectorAll('[data-train]').forEach((b) => b.addEventListener('click', () => { const k = edu.ekskulAktif.find((x) => x.id === b.dataset.train); ctx.confirmAction({ category: 'LATIHAN EKSKUL', ico: 'bolt', title: k?.name || 'Latihan', prompt: `Ikuti latihan ${k?.name} hari ini?`, cost: 0, cta: 'Mulai Latihan', onConfirm: () => actionTrainEkskul(state, b.dataset.train) }); }));
    body.querySelector('#e-kader')?.addEventListener('click', () => ctx.confirmAction({ category: 'IKATAN ALUMNI', ico: 'bank', title: 'Kaderisasi Kampus', prompt: 'Ikuti seleksi kaderisasi organisasi kampus?', cost: 0, cta: 'Ikut Kaderisasi', onConfirm: () => actionJoinKaderisasi(state) }));
  }

  else if (ctx.scSub === 'sosial') {
    if (!isEnrolled) {
      body.innerHTML = `<div class="panel-card">${pxIcon('lock', 14)} Tersedia saat aktif di sekolah atau kampus.</div>`;
    } else {
      body.innerHTML = `
        <div class="section-bar"><span class="section-title">Guru / Dosen</span></div>
        <div class="menu-list">
          ${(edu.teachers || []).map((t) => `<button class="menu-row" data-open-npc="${t.id}"><div class="menu-left"><span class="menu-ico">${pxIcon('people', 16)}</span><span class="menu-label">${t.name} (${t.role})</span></div><span class="tag-pill">${t.closeness}%</span></button>`).join('')}
        </div>
        <div class="section-bar">
          <span class="section-title">Teman Sekelas</span>
          <span class="tag-pill cyan">${(edu.classmates || []).length} akrab${edu.classSize ? ` · ${edu.classSize} sekelas` : ''}</span>
        </div>
        <div class="menu-list">
          ${(edu.classmates || []).map((c) => {
            const linked = state.npcs.find((n) => n.id === c.id) || null;
            const ref = linked || c;
            const inRel = Boolean(linked);
            const relBadge = linked?.group === 'partner'
              ? '<span class="tag-pill mint">Pacar</span>'
              : linked?.isBestFriend
                ? '<span class="tag-pill cyan">Sahabat</span>'
                : linked?.isEnemy
                  ? '<span class="tag-pill red">Musuh</span>'
                  : inRel
                    ? '<span class="tag-pill mint">Teman</span>'
                    : '';
            const roleTag = ref.classRole || ref.role || 'Teman Sekelas';
            const metaParts = [roleTag, `${ref.age || age} th`];
            if (ref.nickname && ref.nickname !== ref.name) metaParts.push(`"${ref.nickname}"`);
            if (ref.religion) metaParts.push(ref.religion);
            const showAskOut = canAskOutNpc(state, ref);
            return `<div class="panel-card" style="padding:8px 10px;margin-bottom:6px;">
              <button class="menu-row" style="border:none;background:transparent;padding:0;box-shadow:none;" data-open-npc="${ref.id}">
                <div class="menu-left">
                  <span class="menu-ico">${pxIcon('school', 16)}</span>
                  <div style="min-width:0;text-align:left;">
                    <div class="menu-label">${ref.name} ${relBadge}${ref.isLegacyFriend ? ' <span class="tag-pill mint">Teman Lama</span>' : ''}</div>
                    <div style="font-size:11px;color:var(--text-muted);">${metaParts.join(' · ')}</div>
                  </div>
                </div>
                <span class="tag-pill">${ref.closeness}%</span>
              </button>
              ${!inRel || showAskOut ? `
                <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
                  ${!inRel ? `<button class="chip-btn" data-qfriend="${ref.id}">Ajak Berteman</button>` : ''}
                  ${showAskOut ? `<button class="chip-btn" data-qdate="${ref.id}">${age < 18 ? 'Ajak Pacaran' : 'Tembak / Pacaran'}</button>` : ''}
                </div>
              ` : ''}
            </div>`;
          }).join('')}
        </div>
        ${age >= 12 ? `
          <div class="section-bar"><span class="section-title">Lingkaran Pergaulan</span><span class="tag-pill cyan">${edu.clique || 'Belum Gabung'}</span></div>
          <div class="chip-row" style="flex-wrap:wrap;overflow:visible;">
            ${CLIQUES.filter((cl) => !cl.minYear || year >= cl.minYear).map((cl) => `<button class="chip-btn ${edu.clique === cl.name ? 'active' : ''}" data-clq="${cl.id}">${cl.name}</button>`).join('')}
          </div>
        ` : ''}`;
      body.querySelectorAll('[data-open-npc]').forEach((b) => b.addEventListener('click', () => { ctx.openModal({ type: 'profile_npc', npcId: b.dataset.openNpc }); }));
      body.querySelectorAll('[data-qfriend]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.showActionOutcome(performRoleRelAction(state, b.dataset.qfriend, 'add_friend'));
      }));
      body.querySelectorAll('[data-qdate]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.showActionOutcome(performRoleRelAction(state, b.dataset.qdate, 'ask_out'));
      }));
      body.querySelectorAll('[data-clq]').forEach((b) => b.addEventListener('click', () => { ctx.showActionOutcome(actionJoinClique(state, b.dataset.clq)); }));
    }
  }
}

// ===== 3. ASET & KEUANGAN =====
export function renderAssetsTab(el, state, ctx) {
  renderAssetsTabScreen(el, state, ctx);
}

// ===== 4. RELASI =====
export function renderRelTab(el, state, ctx) {
  const hasLivingParents = getParents(state).length > 0;
  el.innerHTML = `
    ${renderFocusHintStripHtml(state, 'relasi')}
    <div class="menu-list" style="margin-bottom:8px;">
      <button class="menu-row" id="rel-tree">
        <div class="menu-left"><span class="menu-ico">${pxIcon('tree', 16)}</span><span class="menu-label">Silsilah Keluarga</span></div>
        <span class="chev">${pxIcon('chev', 12)}</span>
      </button>
      ${state.char.age >= 18 && hasLivingParents && state.char.kkStatus !== 'dicoret' ? `
        <button class="menu-row" id="rel-living">
          <div class="menu-left"><span class="menu-ico">${pxIcon(state.char.livingWithParents ? 'rumah' : 'bag', 16)}</span><span class="menu-label">Atur Tempat Tinggal</span></div>
          <span class="tag-pill cyan">${state.char.livingWithParents ? 'Ikut Ortu' : 'Mandiri'}</span>
        </button>
      ` : ''}
      ${state.char.age >= 12 ? `
        <button class="menu-row" id="rel-all">
          <div class="menu-left"><span class="menu-ico">${pxIcon('rel', 16)}</span><span class="menu-label">Habiskan Waktu Bersama Semua</span></div>
          <span class="chev">${pxIcon('chev', 12)}</span>
        </button>
      ` : ''}
    </div>
    ${(() => {
      const bfCount = state.npcs.filter((n) => n.alive && n.isBestFriend).length;
      const enemyCount = state.npcs.filter((n) => n.alive && n.group === 'friends' && n.isEnemy).length;
      const familyKeys = new Set([
        'parents', 'step_parents', 'siblings', 'step_siblings', 'children',
        'step_children', 'grandparents', 'grandchildren', 'nieces', 'extended', 'in_laws'
      ]);
      const renderNpcRow = (n) => {
        const gapYrs = n.alive && n.group !== 'pets' && n.group !== 'late' ? getYearsSinceContact(state, n) : 0;
        return `
        <button class="npc-row" data-npc="${n.id}">
          <div class="avatar-frame sm"><canvas data-npccv="${n.id}"></canvas></div>
          <div class="npc-info">
            <div class="npc-name">${n.name} ${n.isBestFriend ? '<span class="tag-pill cyan">Sahabat</span>' : ''}${n.isEnemy ? '<span class="tag-pill red">Musuh</span>' : ''}${gapYrs >= 2 ? `<span class="tag-pill amber">Tak disapa ${gapYrs} th</span>` : ''}</div>
            <div class="npc-role">${n.classRole || n.role}${n.nickname ? ` ("${n.nickname}")` : ''} · ${n.age} th</div>
            ${n.alive ? `<div class="mini-bar"><div class="mini-fill" style="width:${n.closeness}%;background:${barColor(n.closeness)};"></div></div>` : ''}
          </div>
          <span class="chev">${pxIcon('chev', 12)}</span>
        </button>`;
      };
      const sections = [
        { title: 'Pasangan', items: state.npcs.filter((n) => n.group === 'partner') },
        {
          title: 'Keluarga',
          items: REL_GROUPS
            .filter((g) => familyKeys.has(g.key))
            .flatMap((g) => state.npcs.filter((n) => n.group === g.key))
        },
        {
          title: 'Sahabat & Teman',
          badge: `Sahabat ${bfCount}/2${enemyCount ? ` · ${enemyCount} Musuh` : ''}`,
          items: state.npcs
            .filter((n) => n.group === 'friends' && n.inRelasi !== false)
            .sort((a, b) => Number(Boolean(b.isBestFriend)) - Number(Boolean(a.isBestFriend)) || (b.closeness ?? 0) - (a.closeness ?? 0))
        },
        { title: 'Peliharaan', items: state.npcs.filter((n) => n.group === 'pets') },
        { title: 'Mantan', items: state.npcs.filter((n) => n.group === 'exes') },
        { title: 'Mendiang', items: state.npcs.filter((n) => n.group === 'late') }
      ];
      return sections.map((sec) => {
        if (!sec.items.length) return '';
        return `
          <div class="section-bar">
            <span class="section-title">${sec.title}</span>
            ${sec.badge ? `<span class="tag-pill cyan">${sec.badge}</span>` : ''}
          </div>
          <div class="menu-list">${sec.items.map(renderNpcRow).join('')}</div>`;
      }).join('');
    })()}
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelector('#rel-tree')?.addEventListener('click', () => { ctx.openModal({ type: 'family_tree' }); });
  el.querySelector('#rel-living')?.addEventListener('click', () => { ctx.openModal({ type: 'living_choice' }); });
  el.querySelector('#rel-all')?.addEventListener('click', () => ctx.confirmAction({ category: 'RELASI', ribbonTone: 'mint', ico: 'rel', title: 'Habiskan Waktu Bersama Semua', prompt: 'Kumpul bersama kerabat dan teman terdekat hari ini?', cost: 0, cta: 'Kumpul Bersama', onConfirm: () => spendTimeWithAll(state) }));
  el.querySelectorAll('[data-npccv]').forEach((cv) => {
    const npc = state.npcs.find((n) => n.id === cv.dataset.npccv);
    if (npc) drawPixelAvatar(cv, npc);
  });
  el.querySelectorAll('[data-npc]').forEach((b) => b.addEventListener('click', () => {
    ctx.openModal({ type: 'profile_npc', npcId: b.dataset.npc });
  }));
}

// ===== 5. AKTIVITAS (PILIHAN MUNCUL SEBAGAI POP UP — TANPA PINDAH HALAMAN) =====
export function renderActivitiesTab(el, state, ctx) {
  const age = state.char.age;
  const year = currentYear(state);
  const cat = ctx.actCat || 'semua';
  const imprisoned = isInPrison(state);
  const PRISON_ALLOWED_ACTS = new Set(['doctor', 'pray', 'mind_body', 'will', 'surrender', 'time_machine']);

  const isLockedAct = (a) => {
    if (imprisoned && !PRISON_ALLOWED_ACTS.has(a.id)) return 'Di Lapas';
    if (age < a.minAge) return `Min ${a.minAge} th`;
    if (a.minYear && year < a.minYear) return `Era ${a.minYear}+`;
    if (a.requireFame && state.char.hidden.ketenaran < 20) return 'Belum Terkenal';
    if (a.requireRoyal && !state.char.isRoyal) return 'Khusus Trah';
    return null;
  };

  const renderActRow = (a) => {
    const lockMsg = isLockedAct(a);
    const isFav = state.favorites.includes(a.id);
    return `
      <div class="menu-row ${lockMsg ? 'locked' : ''}" data-open-act="${a.id}" data-locked="${lockMsg ? '1' : '0'}">
        <div class="menu-left">
          <button class="fav-star ${isFav ? 'active' : ''}" data-fav="${a.id}" title="Favorit">${pxIcon(isFav ? 'star' : 'star_off', 14)}</button>
          <span class="menu-ico">${iconFor(a.ico, 16)}</span>
          <span class="menu-label">${a.name}</span>
        </div>
        <div class="menu-right">
          ${lockMsg ? `<span class="tag-pill">${lockMsg}</span>` : ''}
          <span class="chev">${pxIcon('chev', 12)}</span>
        </div>
      </div>`;
  };

  const favActs = ACTIVITIES_32.filter((a) => state.favorites.includes(a.id));
  const filtered = ACTIVITIES_32.filter((a) => cat === 'semua' || a.cat === cat);

  el.innerHTML = `
    ${imprisoned ? `
      <div class="section-bar" style="margin-top:0;">
        <span class="section-title">Aktivitas di Lapas (Sisa ${state.char.inPrison} Tahun)</span>
      </div>
      <div class="menu-list" style="margin-bottom:10px;">
        ${PRISON_ACTIONS.map((pa) => {
          const used = getQuotaCount(state.quotas.act, pa.id);
          const exhausted = used >= pa.limit;
          return `
            <button class="menu-row ${exhausted ? 'locked' : ''}" data-prison-act="${pa.id}" ${exhausted ? 'disabled' : ''}>
              <div class="menu-left">
                <span class="menu-ico">${iconFor(pa.ico, 16)}</span>
                <div style="text-align:left;min-width:0;">
                  <div class="menu-label">${pa.label}</div>
                  <div style="font-size:12px;color:var(--text-muted);">${pa.desc}</div>
                </div>
              </div>
              <span class="tag-pill ${exhausted ? '' : 'mint'}">${used}/${pa.limit}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : ''}
    ${renderFocusHintStripHtml(state, 'aktivitas')}
    ${!imprisoned && age < 6 ? `
      <div class="section-bar" style="margin-top:0;">
        <span class="section-title">${age < 3 ? 'Aksi Bayi' : 'Aksi Balita'}</span>
      </div>
      <div class="menu-list" style="margin-bottom:10px;">
        ${(age < 3 ? BABY_ACTIONS : TODDLER_ACTIONS).map((b) => `
          <button class="menu-row ${(state.quotas.babyTotal || 0) >= 5 ? 'locked' : ''}" data-baby-act="${b.id}" ${(state.quotas.babyTotal || 0) >= 5 ? 'disabled' : ''}>
            <div class="menu-left"><span class="menu-ico">${iconFor(b.ico, 16)}</span><span class="menu-label">${b.label}</span></div>
            <span class="chev">${pxIcon('chev', 12)}</span>
          </button>
        `).join('')}
      </div>
    ` : ''}

    ${!imprisoned && favActs.length ? `
      <div class="section-bar"><span class="section-title">Favorit</span></div>
      <div class="menu-list">${favActs.map(renderActRow).join('')}</div>
    ` : ''}

    <div class="section-bar"><span class="section-title">${imprisoned ? 'Layanan Dasar di Lapas' : 'Semua Aktivitas'}</span></div>
    ${!imprisoned ? `
      <div class="chip-row">
        ${ACTIVITY_CATEGORIES.map((c) => `<button class="chip-btn ${cat === c.id ? 'active' : ''}" data-acat="${c.id}">${c.label}</button>`).join('')}
      </div>
    ` : ''}
    <div class="menu-list">
      ${(imprisoned ? ACTIVITIES_32.filter((a) => PRISON_ALLOWED_ACTS.has(a.id)) : filtered).map(renderActRow).join('')}
    </div>
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelectorAll('[data-prison-act]').forEach((b) => b.addEventListener('click', () => {
    const pa = PRISON_ACTIONS.find((x) => x.id === b.dataset.prisonAct);
    if (!pa) return;
    ctx.confirmAction({
      category: 'AKTIVITAS LAPAS',
      ribbonTone: 'amber',
      ico: pa.ico,
      title: pa.label,
      prompt: pa.desc,
      cost: 0,
      cta: 'Lakukan',
      onConfirm: () => runPrisonAction(state, pa.id)
    });
  }));
  el.querySelectorAll('[data-baby-act]').forEach((b) => b.addEventListener('click', () => {
    const ba = [...BABY_ACTIONS, ...TODDLER_ACTIONS].find((x) => x.id === b.dataset.babyAct);
    ctx.confirmAction({
      category: age < 3 ? 'AKSI BAYI' : 'AKSI BALITA',
      ribbonTone: 'mint',
      ico: ba?.ico || 'baby',
      title: ba?.label || 'Aksi',
      prompt: `Lakukan "${ba?.label}" bersama orang tua?`,
      cost: 0,
      cta: 'Lakukan',
      onConfirm: () => performBabyOrToddlerAction(state, b.dataset.babyAct)
    });
  }));
  el.querySelectorAll('[data-acat]').forEach((b) => b.addEventListener('click', () => { ctx.actCat = b.dataset.acat; ctx.refresh(); }));
  el.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const id = b.dataset.fav;
    if (state.favorites.includes(id)) state.favorites = state.favorites.filter((x) => x !== id);
    else if (state.favorites.length < 5) state.favorites.push(id);
    else ctx.toast('Maksimal 5 favorit.');
    ctx.save(); ctx.refresh();
  }));
  el.querySelectorAll('[data-open-act]').forEach((row) => row.addEventListener('click', () => {
    if (row.dataset.locked === '1') return;
    const aid = row.dataset.openAct;
    if (aid === 'jogging') { ctx.openModal({ type: 'jogging_modal' }); return; }
    ctx.openModal({ type: 'activity_options', actId: aid });
  }));
}

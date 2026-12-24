// Profil Karakter ala BitLife bergaya Album Kenangan
// Atas (Sticky <= 1/4 layar): Foto Polaroid, Nama, Umur, Kota, Uang, Bar Stat
// Bawah (Scroll + Lipat/Buka): Keluarga & Relasi, Pendidikan, Pekerjaan, Aset & Uang, Kesehatan, Sifat, Riwayat Hidup
// Menyembunyikan otomatis data yang belum relevan dengan umur (SKCK, BPJS mandiri, orientasi, pekerjaan).

import { ageLabel, rp, rpFull, getCity } from '../data/eras.js?v=v13';
import { getLifeStageInfo, renderPolaroidCard } from './polaroid-portrait.js?v=v15';
import { getCompactStatItems, statBarColor } from './sticky-bar.js?v=v15';
import { doodleIcon } from './doodle-icons.js?v=v15';
import { getIqProfile } from '../engine/quiz-assist.js?v=v13';
import { getTraitMetaByLabel, ensureCausalState } from '../engine/causal-engine.js?v=v13';
import { talentLabel } from '../engine/education-engine.js?v=v13';
import { getFinanceSnapshot } from '../engine/finance-engine.js?v=v13';
import { getLifestyleWarnings } from '../engine/lifestyle-decay.js?v=v13';
import { getSkillLevel } from '../data/skills-data.js?v=v13';
import { getIllnessNames } from '../engine/rules.js?v=v13';
import {
  MUSIC_ITEMS, MARTIAL_LES_ITEMS, COOKING_LES_ITEMS, SENI_ITEMS, KETERAMPILAN_ITEMS, SPORT_CLUB_ITEMS
} from '../data/les-data.js?v=v13';
import { getSkillTierLabel } from '../engine/les-engine.js?v=v13';

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function closenessBarColor(v) {
  return v >= 65 ? 'var(--green)' : v >= 35 ? 'var(--highlighter)' : 'var(--red)';
}

function renderRelSection(state) {
  const living = (state.npcs || []).filter((n) => n && n.alive);
  if (!living.length) {
    return '<p class="prof-empty">Belum ada relasi tercatat.</p>';
  }
  const groupLabels = {
    parents: 'Orang Tua',
    siblings: 'Saudara',
    partner: 'Pasangan',
    children: 'Anak',
    friends: 'Teman & Sahabat',
    pets: 'Hewan Peliharaan'
  };
  const order = ['parents', 'siblings', 'partner', 'children', 'friends', 'pets'];
  const renderedIds = new Set();
  const sectionsHtml = order.map((grp) => {
    const list = living.filter((n) => n.group === grp);
    if (!list.length) return '';
    list.forEach((n) => renderedIds.add(n.id));
    return `
      <div class="prof-subhead">${groupLabels[grp] || grp} (${list.length})</div>
      <div class="prof-rel-list">
        ${list.map((n) => {
          const cl = Math.round(n.closeness ?? 50);
          return `
            <button class="prof-rel-row" data-prof-npc="${esc(n.id)}" aria-label="Buka profil ${esc(n.name)}">
              <div class="prof-rel-info">
                <span class="prof-rel-name">${esc(n.name)}</span>
                <span class="prof-rel-role">${esc(n.role || grp)} · ${n.age} th</span>
              </div>
              <div class="prof-rel-meter">
                <div class="mss-track"><div class="mss-fill" style="width:${cl}%;background:${closenessBarColor(cl)};"></div></div>
                <span class="prof-rel-num">${cl}%</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }).join('');

  const others = living.filter((n) => !renderedIds.has(n.id));
  if (!others.length) return sectionsHtml;
  return sectionsHtml + `
    <div class="prof-subhead">Relasi Lainnya (${others.length})</div>
    <div class="prof-rel-list">
      ${others.map((n) => {
        const cl = Math.round(n.closeness ?? 50);
        return `
          <button class="prof-rel-row" data-prof-npc="${esc(n.id)}" aria-label="Buka profil ${esc(n.name)}">
            <div class="prof-rel-info">
              <span class="prof-rel-name">${esc(n.name)}</span>
              <span class="prof-rel-role">${esc(n.role || n.group || 'Relasi')} · ${n.age} th</span>
            </div>
            <div class="prof-rel-meter">
              <div class="mss-track"><div class="mss-fill" style="width:${cl}%;background:${closenessBarColor(cl)};"></div></div>
              <span class="prof-rel-num">${cl}%</span>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderEducationSection(state) {
  const edu = state.edu || {};
  const c = state.char || {};
  const instName = edu.institusi?.name || edu.namaInstitusi || edu.jenjangAktif || 'Sekolah';
  const statusMap = {
    belum_sekolah: 'Belum bersekolah',
    aktif_sekolah: `Aktif di ${instName}`,
    aktif_kuliah: `Mahasiswa ${instName}${edu.jurusan ? ` (${edu.jurusan})` : ''}`,
    lulus_sekolah: 'Lulus sekolah',
    lulus_kuliah: `Lulusan ${edu.jenjangAktif || 'Perguruan Tinggi'}${edu.jurusan ? ` (${edu.jurusan})` : ''}`,
    gap_year: 'Sedang Gap Year',
    cuti_kuliah: 'Sedang Cuti Kuliah',
    drop_out: 'Drop Out'
  };
  const rapor = edu.lastReportCard;
  const raporItems = Array.isArray(rapor?.rows) && rapor.rows.length
    ? rapor.rows.map((row) => [row.name || row.subject || 'Mapel', row.score ?? row.value ?? 0])
    : (rapor?.scores && typeof rapor.scores === 'object' ? Object.entries(rapor.scores) : []);
  const lesList = Array.isArray(edu.lesAktif) ? edu.lesAktif : [];
  const ekskulList = Array.isArray(edu.ekskulAktif)
    ? edu.ekskulAktif
    : (Array.isArray(edu.ekskul) ? edu.ekskul : []);
  const prestasi = Array.isArray(c.achievements) ? c.achievements : [];
  const ijazah = Array.isArray(edu.ijazahList) ? edu.ijazahList : [];
  const gradeLabel = edu.statusAktif === 'aktif_kuliah'
    ? `Semester ${edu.kelasAtauSemester || 1}`
    : (edu.kelasAtauSemester ? `Kelas ${edu.kelasAtauSemester}` : '');

  return `
    <div class="prof-kv-list">
      <div class="prof-kv"><span>Status</span><strong>${esc(statusMap[edu.statusAktif] || edu.statusAktif || '-')}</strong></div>
      ${edu.jenjangAktif ? `<div class="prof-kv"><span>Jenjang &amp; Kelas</span><strong>${esc(edu.jenjangAktif)}${gradeLabel ? ` · ${esc(gradeLabel)}` : ''}</strong></div>` : ''}
      ${edu.nilaiRapor !== undefined && edu.nilaiRapor > 0 ? `<div class="prof-kv"><span>Nilai Rapor</span><strong>${Math.round(edu.nilaiRapor)} / 100</strong></div>` : ''}
      ${edu.ipk ? `<div class="prof-kv"><span>IPK</span><strong>${Number(edu.ipk).toFixed(2)}</strong></div>` : ''}
      <div class="prof-kv"><span>Ijazah</span><strong>${ijazah.length ? esc(ijazah.join(', ')) : 'Belum ada'}</strong></div>
    </div>

    ${raporItems.length ? `
      <div class="prof-subhead">Rapor Terakhir (${rapor.year || ''})</div>
      <div class="prof-mini-grid">
        ${raporItems.map(([subj, sc]) => `
          <div class="prof-mini-cell"><span>${esc(subj)}</span><strong>${Math.round(sc)}</strong></div>
        `).join('')}
      </div>
    ` : ''}

    <div class="prof-subhead">Les &amp; Kursus Aktif (${lesList.length})</div>
    ${lesList.length
      ? `<div class="prof-list-lines">${lesList.map((l) => `<div class="prof-line-item"><strong>${esc(l.name || l.id || l)}</strong>${l.venue ? ` <span>(${esc(l.venue)})</span>` : ''}</div>`).join('')}</div>`
      : '<p class="prof-empty">Belum mengikuti les tahun ini.</p>'}

    <div class="prof-subhead">Ekstrakurikuler (${ekskulList.length})</div>
    ${ekskulList.length
      ? `<div class="prof-list-lines">${ekskulList.map((ex) => `<div class="prof-line-item">${esc(typeof ex === 'string' ? ex : ex.name || ex.id)}</div>`).join('')}</div>`
      : '<p class="prof-empty">Belum ada ekstrakurikuler.</p>'}

    <div class="prof-subhead">Prestasi &amp; Medali (${prestasi.length})</div>
    ${prestasi.length
      ? `<div class="prof-list-lines">${prestasi.slice().reverse().map((a) => `
          <div class="prof-line-item prof-line-split">
            <span><strong>${esc(a.name)}</strong> (${esc(a.stage)})</span>
            <strong class="is-good-txt">${esc(a.result)} · ${a.year}</strong>
          </div>
        `).join('')}</div>`
      : '<p class="prof-empty">Belum ada prestasi atau medali.</p>'}
  `;
}

function renderCareerSection(state) {
  const car = state.career || {};
  const history = Array.isArray(car.history) ? car.history : [];
  const businesses = Array.isArray(car.businesses) ? car.businesses : (car.business ? [car.business] : []);
  return `
    <div class="prof-kv-list">
      <div class="prof-kv"><span>Pekerjaan Utama</span><strong>${car.title ? esc(car.title) : 'Belum bekerja'}</strong></div>
      ${car.title ? `<div class="prof-kv"><span>Gaji Bulanan</span><strong>${rpFull(car.salary || 0)} / bln</strong></div>` : ''}
      ${car.title ? `<div class="prof-kv"><span>Masa Kerja</span><strong>${car.years || 0} tahun · Kinerja ${Math.round(car.performance || 0)}%</strong></div>` : ''}
      ${car.partTime ? `<div class="prof-kv"><span>Kerja Sampingan</span><strong>${esc(car.partTime.title)} (${rp(car.partTime.salary || 0)}/bln)</strong></div>` : ''}
      ${businesses.length ? `<div class="prof-kv"><span>Usaha Pribadi</span><strong>${esc(businesses.map((b) => b.name || b.type).join(', '))}</strong></div>` : ''}
    </div>
    <div class="prof-subhead">Riwayat Pekerjaan (${history.length})</div>
    ${history.length
      ? `<div class="prof-list-lines">${history.slice().reverse().map((h) => `
          <div class="prof-line-item prof-line-split">
            <span><strong>${esc(h.title || h.role || 'Pekerjaan')}</strong></span>
            <span>${h.years ? `${h.years} th` : ''}${h.salary ? ` · ${rp(h.salary)}/bln` : ''}</span>
          </div>
        `).join('')}</div>`
      : '<p class="prof-empty">Belum ada riwayat pekerjaan sebelumnya.</p>'}
  `;
}

function renderAssetsSection(state) {
  const fin = state.finance || {};
  const snap = getFinanceSnapshot(state);
  const vehicles = fin.vehicles || [];
  const props = fin.properties || [];
  const items = fin.possessions || [];
  const loans = fin.loans || [];
  const invObj = snap?.investments || {};
  const invCount = Object.values(invObj).filter((v) => (v || 0) > 0).length + ((snap?.goldGrams || 0) > 0 ? 1 : 0);
  const totalDebt = snap?.totalLiabilities ?? ((fin.debt || 0) + loans.reduce((s, l) => s + Math.round(l.amount || 0), 0));
  const showDebt = totalDebt > 0 || loans.length > 0 || (state.char?.age || 0) >= 17;

  return `
    <div class="prof-kv-list">
      <div class="prof-kv"><span>Uang Kas</span><strong>${rpFull(fin.cash || 0)}</strong></div>
      ${fin.bankAccount?.opened ? `<div class="prof-kv"><span>Rekening Bank (${esc(fin.bankAccount.bankName || 'Bank')})</span><strong>${rpFull(snap?.bankBalance || 0)}</strong></div>` : ''}
      ${(snap?.eWalletBalance || 0) > 0 ? `<div class="prof-kv"><span>Saldo E-Wallet</span><strong>${rpFull(snap.eWalletBalance)}</strong></div>` : ''}
      <div class="prof-kv"><span>Kekayaan Bersih</span><strong>${rpFull(snap?.netWorth ?? fin.cash ?? 0)}</strong></div>
      ${showDebt ? `<div class="prof-kv"><span>Utang / Cicilan</span><strong class="${totalDebt > 0 ? 'is-bad-txt' : ''}">${rpFull(totalDebt)}</strong></div>` : ''}
      <div class="prof-kv"><span>Investasi &amp; Emas</span><strong>${invCount} instrumen · ${rp((snap?.investmentsTotal || 0) + (snap?.goldValue || 0))}</strong></div>
      <div class="prof-kv"><span>Kendaraan</span><strong>${vehicles.length ? esc(vehicles.map((v) => v.name).join(', ')) : 'Belum ada'}</strong></div>
      <div class="prof-kv"><span>Properti</span><strong>${props.length ? esc(props.map((p) => p.name).join(', ')) : 'Belum ada'}</strong></div>
      ${items.length ? `<div class="prof-kv"><span>Barang &amp; Koleksi</span><strong>${items.length} item</strong></div>` : ''}
    </div>
  `;
}

function renderHealthSection(state) {
  const c = state.char || {};
  const h = c.hidden || {};
  const age = c.age || 0;
  const iqProf = getIqProfile(c.iq);
  const warnings = getLifestyleWarnings(state);
  const showBpjs = age >= 17 || !c.livingWithParents;
  const showAddictions = Array.isArray(c.addictions) && c.addictions.length > 0;

  return `
    <div class="prof-kv-list">
      <div class="prof-kv"><span>Skor Kesehatan</span><strong>${Math.round(c.stats?.kesehatan ?? 0)} / 100</strong></div>
      <div class="prof-kv"><span>Penyakit Aktif</span><strong class="${c.illnesses?.length ? 'is-bad-txt' : 'is-good-txt'}">${c.illnesses?.length ? esc(getIllnessNames(state).join(', ')) : 'Sehat bugar'}</strong></div>
      ${age >= 6 ? `<div class="prof-kv"><span>Tingkat Stres</span><strong>${Math.round(h.stres ?? 0)}%</strong></div>` : ''}
      <div class="prof-kv"><span>IQ &amp; Nalar</span><strong>${iqProf.iq} (${esc(iqProf.label)})</strong></div>
      ${showBpjs ? `<div class="prof-kv"><span>BPJS Mandiri</span><strong>${esc(String(c.bpjsStatus || 'Belum aktif').replace(/_/g, ' '))}</strong></div>` : ''}
      ${showAddictions ? `<div class="prof-kv"><span>Ketergantungan</span><strong class="is-bad-txt">${esc(c.addictions.join(', '))}</strong></div>` : ''}
    </div>
    <div class="prof-note-box ${warnings.length ? 'is-warn' : 'is-good'}">
      ${warnings.length ? `Perhatian gaya hidup: ${esc(warnings.join(' · '))}` : 'Kondisi keseharian dan pola hidup terjaga baik.'}
    </div>
  `;
}

function renderTraitsSection(state) {
  const c = state.char || {};
  const traitLogMap = {};
  (c.traitLog || []).forEach((entry) => { traitLogMap[entry.label] = entry; });
  const toneText = (t) => (t === 'good' ? 'Positif' : t === 'warn' ? 'Waspada' : 'Adaptif');

  const revealedTalents = Object.entries(c.talents || {}).filter(([, t]) => t?.revealed);
  const sk = c.skills || {};
  const skillLines = [];
  if ((sk.jogging || 0) > 0) skillLines.push(`Jogging: ${getSkillLevel(sk.jogging).short} (${sk.jogging}%)`);
  if ((sk.gym || 0) > 0) skillLines.push(`Gym: ${getSkillLevel(sk.gym).short} (${sk.gym}%)`);
  if ((sk.meditation || 0) > 0) skillLines.push(`Meditasi: ${getSkillLevel(sk.meditation).short} (${sk.meditation}%)`);
  if ((sk.gardening || 0) > 0) skillLines.push(`Berkebun: ${getSkillLevel(sk.gardening).short} (${sk.gardening}%)`);
  Object.entries(sk.martial || {}).filter(([, v]) => v > 0).forEach(([id, v]) => {
    const a = MARTIAL_LES_ITEMS.find((x) => x.id === id);
    if (a) skillLines.push(`${a.name}: ${getSkillTierLabel('martial', id, v)} (${v}/100)`);
  });
  Object.entries(sk.instruments || {}).filter(([, v]) => v > 0).forEach(([id, v]) => {
    const ins = MUSIC_ITEMS.find((x) => x.id === id);
    if (ins) skillLines.push(`${ins.name}: ${getSkillTierLabel('instruments', id, v)} (${v}/100)`);
  });
  Object.entries(sk.cooking || {}).filter(([, v]) => v > 0).forEach(([id, v]) => {
    const ck = COOKING_LES_ITEMS.find((x) => x.id === id);
    if (ck) skillLines.push(`${ck.name}: ${getSkillTierLabel('cooking', id, v)} (${v}/100)`);
  });
  Object.entries(sk.otherCourses || {}).filter(([, v]) => v > 0).forEach(([k, v]) => {
    const [grp, id] = k.split(':');
    const found = [...SENI_ITEMS, ...KETERAMPILAN_ITEMS, ...SPORT_CLUB_ITEMS].find((x) => x.id === id);
    if (found) skillLines.push(`${found.name}: ${getSkillTierLabel(grp, id, v)} (${v}/100)`);
  });

  return `
    ${c.traits?.length ? `
      <div class="prof-trait-list">
        ${c.traits.map((label) => {
          const meta = getTraitMetaByLabel(label);
          const log = traitLogMap[label];
          const tone = meta?.tone || log?.tone || 'neutral';
          return `
            <div class="prof-trait-card tone-${tone}">
              <div class="prof-trait-head">
                <strong>${esc(label)}</strong>
                <span>${toneText(tone)}${log ? ` · Umur ${log.age}` : ''}</span>
              </div>
              <div class="prof-trait-desc">${esc(meta?.desc || 'Sifat yang terbentuk dari kebiasaan dan pilihanmu.')}</div>
              ${meta?.impact ? `<div class="prof-trait-impact">Efek: ${esc(meta.impact)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    ` : '<p class="prof-empty">Belum ada sifat khusus terbentuk. Setiap pilihanmu akan membentuk sifat dan memberi efek nyata.</p>'}

    ${revealedTalents.length ? `
      <div class="prof-subhead">Bakat Terungkap</div>
      <div class="prof-list-lines">
        ${revealedTalents.map(([k, t]) => `<div class="prof-line-item prof-line-split"><strong>${esc(k)}</strong><span>${esc(talentLabel(t.potential))} (${t.skill})</span></div>`).join('')}
      </div>
    ` : ''}

    ${skillLines.length ? `
      <div class="prof-subhead">Keahlian Terlatih</div>
      <div class="prof-list-lines">${skillLines.map((l) => `<div class="prof-line-item">${esc(l)}</div>`).join('')}</div>
    ` : ''}
  `;
}

function renderHistorySection(state) {
  const c = state.char || {};
  const age = c.age || 0;
  const decisions = Array.isArray(c.decisionLog) ? c.decisionLog : [];
  const pendingChains = Array.isArray(state.phaseChainQueue) ? state.phaseChainQueue : [];

  // Dokumen resmi & orientasi disembunyikan bila belum relevan dengan umur
  const showDocs = age >= 17 || Boolean(c.licenses?.ktp) || Object.keys(c.licenses?.sims || {}).length > 0 || Boolean(c.licenses?.paspor);
  const showOrientation = age >= 13 && Boolean(c.orientationRevealed);
  const simNames = Object.keys(c.licenses?.sims || {}).map((k) => k.replace('_UMUM', ' Umum'));

  return `
    ${(showDocs || showOrientation) ? `
      <div class="prof-kv-list" style="margin-bottom:8px;">
        ${showDocs ? `<div class="prof-kv"><span>SKCK &amp; Dokumen</span><strong>${c.skckClean ? 'SKCK Bersih' : 'SKCK Tercatat'}${c.licenses?.ktp ? ' · KTP' : ''}${simNames.length ? ` · SIM ${esc(simNames.join(', '))}` : ''}${c.licenses?.paspor ? ' · Paspor' : ''}</strong></div>` : ''}
        ${showOrientation ? `<div class="prof-kv"><span>Orientasi</span><strong>${esc(c.orientation)} (${esc(c.outStatus || 'Terbuka')})</strong></div>` : ''}
      </div>
    ` : ''}

    ${pendingChains.length ? `
      <div class="prof-note-box is-warn" style="margin-bottom:8px;">
        Ada ${pendingChains.length} keputusan masa lalumu yang dampaknya masih terus bergulir di tahun-tahun mendatang.
      </div>
    ` : ''}

    <div class="prof-subhead">Keputusan &amp; Dampak Nyatanya (${decisions.length})</div>
    ${decisions.length ? `
      <div class="prof-decision-list">
        ${decisions.slice(0, 20).map((d) => `
          <div class="prof-decision-item">
            <div class="prof-decision-head">
              <strong>${esc(d.title)}</strong>
              <span>Umur ${d.age} · ${d.year}</span>
            </div>
            <div class="prof-decision-choice">Pilihan: ${esc(d.choiceLabel)}</div>
            ${d.impact ? `<div class="prof-decision-impact">Dampak: ${esc(d.impact)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    ` : '<p class="prof-empty">Belum ada keputusan penting yang tercatat. Naikkan usia atau ambil pilihan kejadian untuk mengisi riwayat hidupmu.</p>'}
  `;
}

export function renderProfileModal(root, state, ctx, modal, { closeTemp, goBack }) {
  ensureCausalState(state);
  const c = state.char;
  const year = (c.birthYear || 2000) + (c.age || 0);
  const stageInfo = getLifeStageInfo(state);
  const curCity = getCity(c.cityId);
  const homeCity = getCity(c.originCityId || c.cityId);
  const cityLabel = curCity && homeCity && curCity.id !== homeCity.id
    ? `${curCity.name} (asal ${homeCity.name})`
    : (curCity?.name || homeCity?.name || '-');
  const stats = getCompactStatItems(state);

  const portraitHtml = renderPolaroidCard(c, {
    size: 'sm',
    stageKey: stageInfo.key,
    isAsn: Boolean(state.career?.isAsn),
    jobCat: state.career?.cat,
    jobTitle: state.career?.title,
    tape: true
  });

  // Sembunyikan bagian Pekerjaan bila belum relevan dengan umur/status
  const showCareerSection = (c.age || 0) >= 15
    || Boolean(state.career?.title)
    || Boolean(state.career?.partTime)
    || Boolean(state.career?.business)
    || Boolean(state.career?.history?.length);

  const sections = [
    { id: 'rel', title: 'Keluarga & Relasi', badge: `${(state.npcs || []).filter((n) => n.alive).length}`, open: true, body: renderRelSection(state) },
    { id: 'edu', title: 'Pendidikan', badge: state.edu?.jenjangAktif || 'Pra-sekolah', open: false, body: renderEducationSection(state) },
    ...(showCareerSection ? [{ id: 'job', title: 'Pekerjaan', badge: state.career?.title || 'Belum kerja', open: false, body: renderCareerSection(state) }] : []),
    { id: 'assets', title: 'Aset & Uang', badge: rp(state.finance?.cash || 0), open: false, body: renderAssetsSection(state) },
    { id: 'health', title: 'Kesehatan', badge: `${Math.round(c.stats?.kesehatan ?? 0)}%`, open: false, body: renderHealthSection(state) },
    { id: 'traits', title: 'Sifat & Bakat', badge: `${c.traits?.length || 0} sifat`, open: false, body: renderTraitsSection(state) },
    { id: 'history', title: 'Riwayat Hidup', badge: `${c.decisionLog?.length || 0} catatan`, open: false, body: renderHistorySection(state) }
  ];

  root.innerHTML = `
    <div class="modal-backdrop" id="prof-bd">
      <div class="modal-box album-modal-sheet prof-bitlife-modal" data-sticky-applied="1">
        <div class="prof-sticky-top" data-sticky-status="1">
          <div class="prof-sticky-row">
            <div class="prof-sticky-id">
              ${portraitHtml}
              <div class="prof-id-meta">
                <div class="prof-char-name">${esc(c.name)}</div>
                <div class="prof-char-sub">${c.age < 1 ? ageLabel(c.age, c.ageMonths) : `${c.age} tahun`} · ${year} · ${esc(cityLabel)}</div>
                <div class="prof-char-cash">${rp(state.finance?.cash || 0)} · ${esc(c.religion || '')}</div>
              </div>
            </div>
            <div class="modal-head-actions">
              ${modal._backModal ? '<button class="album-btn-sm" id="m-back">Kembali</button>' : ''}
              <button class="album-btn-sm" id="m-close" aria-label="Tutup Profil">Tutup</button>
            </div>
          </div>

          <div class="mss-stats" aria-label="Stat Karakter">
            ${stats.map((st) => `
              <div class="mss-stat" data-stat-key="${st.key}">
                <div class="mss-stat-head">
                  <span>${st.lbl}</span>
                  <strong>${st.val}</strong>
                </div>
                <div class="mss-track"><div class="mss-fill" style="width:${st.val}%;background:${statBarColor(st.val, st.inv)};"></div></div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="modal-scroll prof-scroll-body">
          <div class="prof-accordion-stack">
            ${sections.map((sec) => `
              <details class="prof-acc" data-prof-sec="${sec.id}" ${sec.open ? 'open' : ''}>
                <summary class="prof-acc-summary">
                  <span class="prof-acc-title">${esc(sec.title)}</span>
                  <span class="prof-acc-right">
                    <span class="prof-acc-meta">${esc(sec.badge)}</span>
                    <span class="prof-acc-chevron" aria-hidden="true">${doodleIcon('chev_down', 16)}</span>
                  </span>
                </summary>
                <div class="prof-acc-body">${sec.body}</div>
              </details>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#m-close').addEventListener('click', closeTemp);
  root.querySelector('#m-back')?.addEventListener('click', goBack);
  root.querySelector('#prof-bd').addEventListener('click', (e) => {
    if (e.target.id === 'prof-bd') closeTemp();
  });
  root.querySelectorAll('[data-prof-npc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.openModal({
        type: 'profile_npc',
        npcId: btn.dataset.profNpc,
        _backModal: { type: 'profile_char' }
      });
    });
  });
}

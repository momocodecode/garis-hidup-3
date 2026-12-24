import {
  CAREER_SECTORS, ADULT_JOBS, STATE_TRACKS, TEEN_JOBS,
  FREELANCE_GIGS, BUSINESS_CATALOG, CERTIFICATIONS
} from '../../data/career-assets-data.js?v=v13';
import {
  ABROAD_SECTORS, ABROAD_JOBS, getAbroadEconomyProfile, getAbroadVisaLabel, checkAbroadLanguageReq
} from '../../data/abroad-jobs-data.js?v=v13';
import {
  ensureAbroadEduFields, isCharacterAbroad, canUpgradeToPermanentResident,
  upgradeToPermanentResident, returnCharacterToIndonesia,
  startAusbildungGermany, startWhvAustralia, extendWhvAustralia
} from '../../engine/abroad-engine.js?v=v13';
import { getCountryRule, getVisaCategoryBadge } from '../../data/visa-rules-data.js?v=v13';
import { eraCost, rp } from '../../data/eras.js?v=v13';
import { currentYear } from '../../engine/rules.js?v=v13';
import {
  getCareerStatusLabel, initiateJobApplication, applyPartTimeJob, quitPartTimeJob,
  initiatePromotion, workAction, takeCertification, enterH1bLottery,
  openBusiness, withdrawBusinessCash, injectBusinessCapital, closeBusiness
} from '../../engine/career-assets-engine.js?v=v13';
import { drawPixelAvatar } from '../pixel-avatar.js?v=v13';
import { renderFocusHintStripHtml, bindFocusHintLinks } from './plans-tab.js?v=v13';
import { iconFor, pxIcon } from '../pixel-icons.js?v=v13';

function barColor(v, invert = false) {
  if (invert) return v >= 75 ? 'var(--stat-red)' : v >= 45 ? 'var(--stat-amber)' : 'var(--stat-green)';
  return v <= 20 ? 'var(--stat-red)' : v <= 45 ? 'var(--stat-amber)' : 'var(--stat-green)';
}

export function renderCareerPanel(el, state, ctx) {
  const age = state.char.age;
  const year = currentYear(state);
  const c = state.career;

  if (age < 12) {
    el.innerHTML = `
      <div class="panel-card" style="text-align:center;padding:18px 14px;">
        <div style="margin-bottom:8px;">${pxIcon('lock', 28)}</div>
        <div style="font-family:var(--font-pixel);font-size:12px;color:var(--accent);margin-bottom:6px;">BELUM CUKUP UMUR</div>
        <div style="font-size:12.5px;color:var(--text-muted);">
          Paruh waktu mulai <strong>12 th</strong> · Penuh waktu & wirausaha mulai <strong>18 th</strong>
        </div>
      </div>`;
    return;
  }

  ensureAbroadEduFields(state);
  const abroadNow = isCharacterAbroad(state);
  const econ = abroadNow ? getAbroadEconomyProfile(state.char.country) : null;
  const prCheck = abroadNow ? canUpgradeToPermanentResident(state) : { ok: false, reason: '' };
  if (abroadNow && ctx.jobSub === 'negara') ctx.jobSub = 'bursa';

  if (!ctx.jobSub) {
    ctx.jobSub = age < 18 ? 'sidejob' : (c.jobId ? 'aktif' : 'bursa');
  }
  if (ctx.jobSub === 'parttime') ctx.jobSub = 'sidejob';
  if (age < 18 && !['sidejob', 'freelance'].includes(ctx.jobSub)) ctx.jobSub = 'sidejob';
  const sector = ctx.jobSector || 'semua';

  const visaObj = state.char.visa || {};
  const countryRule = abroadNow ? getCountryRule(state.char.country) : null;
  const vBadge = getVisaCategoryBadge(visaObj);
  const effectiveTaxPct = Math.round(((typeof visaObj.taxRate === 'number' && abroadNow) ? visaObj.taxRate : (econ?.taxRate ?? 0.18)) * 100);
  const prMinYears = countryRule?.prMinWorkYears || 5;
  const prAllowed = countryRule ? countryRule.prAllowed !== false : true;
  const canTryH1b = abroadNow && countryRule?.id === 'us' && !['work_sponsored', 'pr'].includes(visaObj.category) && !visaObj.homeResidency2Y;
  const h1bUsed = (state.quotas?.h1bLottery || 0) >= 1;
  const canExtendWhv = abroadNow && visaObj.category === 'whv' && !visaObj.whvExtended;
  const showJ1Banner = Boolean(visaObj.homeResidency2Y);

  el.innerHTML = `
    ${renderFocusHintStripHtml(state, 'pekerjaan')}
    ${showJ1Banner ? `
      <div class="panel-card" style="border-color:var(--stat-amber);">
        <div style="font-weight:800;font-size:12.5px;">Kewajiban Pulang Visa J-1 (Fulbright)</div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
          Wajib menetap di Indonesia selama <strong>${visaObj.homeResidencyYearsLeft || 2} th lagi</strong> sebelum dapat melamar kerja / lotre H-1B di Amerika Serikat.
        </div>
      </div>
    ` : ''}
    ${abroadNow ? `
      <div class="panel-card" style="border-color:var(--accent);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:13px;">Domisili Global: ${state.char.country}${state.char.abroadCity && state.char.abroadCity !== state.char.country ? ` (${state.char.abroadCity})` : ''}</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
              ${getAbroadVisaLabel(state.char.visaStatus, state.char.visaYearsLeft, visaObj)} · Kerja LN: <strong>${state.char.foreignWorkYears || 0} th</strong> · Pajak: <strong>${effectiveTaxPct === 0 ? '0% (Bebas Pajak)' : `${effectiveTaxPct}%`}</strong>
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">
              Batas Part-Time: <strong>${visaObj.maxPartTimeHours || 20} jam/mgg</strong>
              ${visaObj.violationCount > 0 ? ` · <span style="color:var(--stat-red);">Pelanggaran: ${visaObj.violationCount}×</span>` : ''}
              ${visaObj.blockedAccountAmount > 0 ? ` · Blocked Account: <strong>${rp(visaObj.blockedAccountAmount)}</strong>` : ''}
              ${visaObj.sponsorCompany ? ` · Sponsor: <strong>${visaObj.sponsorCompany}</strong>` : ''}
            </div>
          </div>
          <span class="tag-pill ${vBadge.tone === 'danger' ? 'red' : vBadge.tone === 'warn' ? 'amber' : vBadge.tone === 'good' ? 'mint' : 'cyan'}">${vBadge.label}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">
          ${canTryH1b ? `
            <button class="btn-primary" id="btn-h1b-lottery" ${h1bUsed ? 'disabled' : ''}>
              ${h1bUsed ? 'Lotre H-1B Sudah Dicoba Tahun Ini' : 'Ikut Lotre H-1B (1×/th)'}
            </button>
          ` : ''}
          ${canExtendWhv ? `
            <button class="btn-primary" id="btn-extend-whv">Perpanjang WHV 462 (+1 th)</button>
          ` : ''}
          ${state.char.visaStatus !== 'pr' ? `
            <button class="btn-sec" id="btn-upgrade-pr" ${prCheck.ok ? '' : 'disabled'} title="${prCheck.reason}">
              ${!prAllowed ? 'PR Tidak Tersedia' : `Ajukan PR (${state.char.foreignWorkYears || 0}/${prMinYears} th)`}
            </button>
          ` : ''}
          <button class="btn-danger" id="btn-return-id">Pulang Permanen ke Indonesia</button>
        </div>
      </div>
    ` : ''}
    <div class="panel-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <div style="font-weight:800;font-size:14px;">${c.jobId ? c.title : (c.partTime ? c.partTime.title : getCareerStatusLabel(state))}</div>
          <div style="font-size:11.5px;color:var(--text-muted);">
            ${c.jobId
              ? `${c.company || 'Instansi'} · ${c.years} th${c.isRemote ? ' · Remote Global' : ''}${c.golongan ? ` · Gol ${c.golongan}` : ''}${c.spKantor ? ` · SP ${c.spKantor}/3` : ''}`
              : c.retired ? `Pensiun ${rp(c.pension)}/bln` : `Ijazah: ${state.edu.ijazahTertinggi} · ${state.char.skckClean ? 'SKCK Bersih' : 'SKCK Kotor'}`}
          </div>
        </div>
        <span class="tag-pill ${c.jobId ? 'mint' : 'cyan'}">${c.jobId ? rp(c.salary) + '/bln' : getCareerStatusLabel(state)}</span>
      </div>
      ${c.jobId ? `
        <div class="kv-grid" style="margin-top:8px;">
          <div class="kv-box">
            <div class="kv-k">Performa Kerja</div>
            <div class="mini-bar"><div class="mini-fill" style="width:${c.performance}%;background:${barColor(c.performance)};"></div></div>
          </div>
          <div class="kv-box">
            <div class="kv-k">Reputasi Kantor / Stres</div>
            <div class="kv-v">${state.char.reputation.sekolahKantor}% / ${state.char.hidden.stres}%</div>
          </div>
        </div>
      ` : ''}
    </div>

    <div class="chip-row">
      ${age >= 18 && c.jobId ? `<button class="chip-btn ${ctx.jobSub === 'aktif' ? 'active' : ''}" data-jsub="aktif">Pekerjaan Aktif</button>` : ''}
      ${age >= 18 && c.jobId ? `<button class="chip-btn ${ctx.jobSub === 'kantor' ? 'active' : ''}" data-jsub="kantor">Bos & Rekan</button>` : ''}
      ${age >= 18 ? `<button class="chip-btn ${ctx.jobSub === 'bursa' ? 'active' : ''}" data-jsub="bursa">${abroadNow ? 'Bursa Kerja LN' : 'Bursa Kerja'}</button>` : ''}
      ${age >= 18 && !abroadNow ? `<button class="chip-btn ${ctx.jobSub === 'negara' ? 'active' : ''}" data-jsub="negara">ASN / TNI / Politik</button>` : ''}
      <button class="chip-btn ${ctx.jobSub === 'sidejob' ? 'active' : ''}" data-jsub="sidejob">Kerja Sampingan</button>
      <button class="chip-btn ${ctx.jobSub === 'freelance' ? 'active' : ''}" data-jsub="freelance">Freelancer</button>
      ${age >= 18 ? `<button class="chip-btn ${ctx.jobSub === 'diklat' ? 'active' : ''}" data-jsub="diklat">Pelatihan</button>` : ''}
      ${age >= 18 ? `<button class="chip-btn ${ctx.jobSub === 'umkm' ? 'active' : ''}" data-jsub="umkm">Wirausaha</button>` : ''}
    </div>
    <div id="career-body"></div>
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelectorAll('[data-jsub]').forEach((b) => b.addEventListener('click', () => { ctx.jobSub = b.dataset.jsub; ctx.refresh(); }));
  el.querySelector('#btn-h1b-lottery')?.addEventListener('click', () => {
    ctx.confirmAction({
      category: 'LOTRE H-1B', ribbonTone: 'amber', ico: 'shield',
      title: 'Daftar Lotre Visa H-1B (AS)',
      prompt: 'Ajukan 1 kali undian H-1B tahun ini? Jika belum lolos selama OPT masih aktif, kamu tetap bisa bekerja & menerima gaji lalu mencoba lagi tahun depan.',
      cost: 0, cta: 'Ikut Lotre H-1B',
      onConfirm: () => {
        const res = enterH1bLottery(state);
        return {
          ok: res.ok,
          msg: res.msg,
          resultCard: res.ok ? {
            title: res.won ? 'Lolos Lotre H-1B!' : 'Belum Lolos Lotre H-1B',
            ribbonTone: res.won ? 'mint' : 'amber',
            body: res.msg,
            barLabel: 'Kebahagiaan',
            barValue: state.char.stats.kebahagiaan
          } : undefined
        };
      }
    });
  });
  el.querySelector('#btn-extend-whv')?.addEventListener('click', () => {
    ctx.confirmAction({
      category: 'WHV 462 AUSTRALIA', ribbonTone: 'mint', ico: 'shield',
      title: 'Perpanjang WHV 462 (+1 th)',
      prompt: 'Ajukan perpanjangan 1 tahun karena bekerja aktif di sektor layanan/hospitality Australia?',
      cost: 0, cta: 'Ajukan Perpanjangan',
      onConfirm: () => extendWhvAustralia(state)
    });
  });
  el.querySelector('#btn-upgrade-pr')?.addEventListener('click', () => {
    ctx.confirmAction({
      category: 'VISA & IMIGRASI', ribbonTone: 'mint', ico: 'shield',
      title: `Ajukan Permanent Resident (${state.char.country})`,
      prompt: `Setelah ${state.char.foreignWorkYears || 0} tahun bekerja di ${state.char.country} dengan SKCK bersih, ajukan status Permanent Resident (PR)?`,
      cost: 0, cta: 'Ajukan PR',
      onConfirm: () => upgradeToPermanentResident(state)
    });
  });
  el.querySelector('#btn-return-id')?.addEventListener('click', () => {
    const remoteNote = c.isRemote ? ' Pekerjaan remote globalmu tetap berjalan!' : (c.isAbroadJob ? ' Pekerjaan lokal luar negerimu akan berakhir.' : '');
    ctx.confirmAction({
      category: 'KEPULANGAN', ribbonTone: 'red', ico: 'door',
      title: 'Pulang Permanen ke Indonesia',
      prompt: `Akhiri masa tinggal & visa di ${state.char.country} lalu kembali ke Indonesia?${remoteNote}`,
      cost: 0, cta: 'Pulang ke Indonesia',
      onConfirm: () => {
        const prev = state.char.country;
        returnCharacterToIndonesia(state, {
          log: `Aku memutuskan pulang permanen dari ${prev} ke Indonesia.${remoteNote}`,
          tone: 'normal'
        });
        return {
          ok: true,
          resultCard: {
            title: 'Kembali ke Indonesia',
            body: `Selamat datang kembali di tanah air! Visa di ${prev} ditutup.${remoteNote}`,
            barLabel: 'Kebahagiaan',
            barValue: state.char.stats.kebahagiaan
          }
        };
      }
    });
  });
  const body = el.querySelector('#career-body');

  if (ctx.jobSub === 'aktif' && c.jobId) {
    const nextLvl = c.ladder?.[c.levelIndex + 1] || 'Jabatan Puncak';
    body.innerHTML = `
      <div class="menu-list">
        <button class="menu-row" data-wact="overtime">
          <div class="menu-left"><span class="menu-ico">${pxIcon('bolt', 16)}</span><span class="menu-label">Kerja Lebih Giat / Lembur</span></div>
          <span class="chev">${pxIcon('chev', 12)}</span>
        </button>
        <button class="menu-row" id="btn-promo">
          <div class="menu-left"><span class="menu-ico">${pxIcon('chart', 16)}</span><span class="menu-label">Ajukan Promosi (${nextLvl})</span></div>
          <span class="chev">${pxIcon('chev', 12)}</span>
        </button>
        <button class="menu-row" data-wact="raise">
          <div class="menu-left"><span class="menu-ico">${pxIcon('cash', 16)}</span><span class="menu-label">Minta Kenaikan Gaji</span></div>
          <span class="chev">${pxIcon('chev', 12)}</span>
        </button>
        <button class="menu-row" data-wact="leave">
          <div class="menu-left"><span class="menu-ico">${pxIcon('plant', 16)}</span><span class="menu-label">Ambil Cuti Tahunan</span></div>
          <span class="tag-pill mint">Stres−</span>
        </button>
        <button class="menu-row" data-wact="retire">
          <div class="menu-left"><span class="menu-ico">${pxIcon('shield', 16)}</span><span class="menu-label">Ajukan Pensiun</span></div>
          <span class="tag-pill">56+ th / 20 th</span>
        </button>
        <button class="menu-row" data-wact="resign">
          <div class="menu-left"><span class="menu-ico">${pxIcon('door', 16)}</span><span class="menu-label">Ajukan Resign</span></div>
          <span class="tag-pill red">Keluar</span>
        </button>
      </div>
      ${c.history?.length ? `
        <div class="section-bar"><span class="section-title">Riwayat Karier</span></div>
        <div class="panel-card" style="font-size:12px;">
          ${c.history.slice(-5).reverse().map((h) => `<div>• ${h.title} — ${h.company} (${h.years} th)${h.fired ? ' [PHK]' : ''}</div>`).join('')}
        </div>
      ` : ''}
    `;
    body.querySelector('#btn-promo').addEventListener('click', () => {
      ctx.confirmAction({
        category: 'PROMOSI KARIER', ribbonTone: 'mint', ico: 'chart',
        title: `Ajukan Promosi ke ${nextLvl}`,
        prompt: 'Ikuti evaluasi syarat dan uji kompetensi profesi?',
        cost: 0, cta: 'Mulai Evaluasi Promosi',
        onConfirm: () => initiatePromotion(state)
      });
    });
    body.querySelectorAll('[data-wact]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.wact;
      const lblMap = { overtime: 'Kerja Lembur', raise: 'Minta Kenaikan Gaji', leave: 'Ambil Cuti Tahunan', retire: 'Ajukan Pensiun', resign: 'Ajukan Resign' };
      ctx.confirmAction({
        category: 'PEKERJAAN', ribbonTone: k === 'resign' ? 'red' : '',
        ico: 'career', title: lblMap[k], prompt: `Lakukan "${lblMap[k]}" hari ini?`,
        cost: 0, cta: lblMap[k], onConfirm: () => workAction(state, k)
      });
    }));
  }

  else if (ctx.jobSub === 'kantor' && c.jobId) {
    const boss = (c.coworkers || []).find((x) => x.isBoss);
    const peers = (c.coworkers || []).filter((x) => !x.isBoss);
    body.innerHTML = `
      <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
        <span>Catatan HRD / Kepegawaian</span>
        <span class="tag-pill ${c.spKantor >= 2 ? 'red' : c.spKantor === 1 ? 'amber' : 'mint'}">SP ${c.spKantor || 0}/3</span>
      </div>
      ${boss ? `
        <div class="section-bar"><span class="section-title">Atasan Langsung</span></div>
        <div class="menu-list">
          <button class="npc-row" data-cw="${boss.id}">
            <div class="avatar-frame sm"><canvas data-cwcv="${boss.id}"></canvas></div>
            <div class="npc-info">
              <div class="npc-name">${boss.name} <span class="tag-pill amber">Bos</span></div>
              <div class="npc-role">${boss.job} · ${boss.trait}</div>
              <div class="mini-bar"><div class="mini-fill" style="width:${boss.closeness}%;background:${barColor(boss.closeness)};"></div></div>
            </div>
            <span class="chev">${pxIcon('chev', 12)}</span>
          </button>
        </div>
      ` : ''}
      <div class="section-bar"><span class="section-title">Rekan Sekantor</span></div>
      <div class="menu-list">
        ${peers.map((p) => {
          const linked = (state.npcs || []).find((n) => n.id === p.id) || null;
          const badge = linked?.group === 'partner'
            ? '<span class="tag-pill mint">Pacar</span>'
            : linked?.isBestFriend
              ? '<span class="tag-pill cyan">Sahabat</span>'
              : linked
                ? '<span class="tag-pill mint">Teman</span>'
                : '';
          return `
          <button class="npc-row" data-cw="${p.id}">
            <div class="avatar-frame sm"><canvas data-cwcv="${p.id}"></canvas></div>
            <div class="npc-info">
              <div class="npc-name">${p.name} ${badge}</div>
              <div class="npc-role">${p.job} · ${p.trait}</div>
              <div class="mini-bar"><div class="mini-fill" style="width:${p.closeness}%;background:${barColor(p.closeness)};"></div></div>
            </div>
            <span class="chev">${pxIcon('chev', 12)}</span>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('[data-cwcv]').forEach((cv) => {
      const cw = c.coworkers.find((x) => x.id === cv.dataset.cwcv);
      if (cw) drawPixelAvatar(cv, cw);
    });
    body.querySelectorAll('[data-cw]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'coworker_modal', cwId: b.dataset.cw });
    }));
  }

  else if (ctx.jobSub === 'bursa') {
    const sectorTabs = abroadNow
      ? ABROAD_SECTORS
      : [...CAREER_SECTORS, { id: 'remote', label: 'Remote Global' }];
    const validSectorIds = new Set(sectorTabs.map((s) => s.id));
    const activeSector = validSectorIds.has(sector) ? sector : 'semua';
    const jobSource = abroadNow
      ? ABROAD_JOBS
      : [...ADULT_JOBS, ...ABROAD_JOBS.filter((j) => j.isRemote)];
    const filtered = jobSource.filter((j) => activeSector === 'semua' || j.sector === activeSector);
    body.innerHTML = `
      <div class="section-bar" style="margin-top:0;"><span class="section-title">${abroadNow ? `Lowongan Kerja di ${state.char.country}` : 'Bursa Lowongan Penuh Waktu'}</span></div>
      <div class="chip-row">
        ${sectorTabs.map((sc) => `<button class="chip-btn ${activeSector === sc.id ? 'active' : ''}" data-sec="${sc.id}">${sc.label}</button>`).join('')}
      </div>
      <div class="menu-list">
        ${filtered.map((j) => {
          const eraLock = j.minYear && year < j.minYear;
          const bl = c.blacklist?.includes(j.id);
          const estPay = j.isAbroadJob
            ? eraCost(j.salary * (abroadNow ? (econ?.salaryMult || 2.0) : getAbroadEconomyProfile('DEFAULT').salaryMult), year)
            : eraCost(j.salary, year);
          const langCheck = j.isAbroadJob && abroadNow ? checkAbroadLanguageReq(state, j) : { ok: true, missingLabel: '' };
          const subTags = [
            j.reqEdu || 'Umum',
            j.isRemote ? 'Remote' : '',
            j.lpdpExemptEligible ? 'Bebas LPDP' : '',
            !langCheck.ok ? langCheck.missingLabel : ''
          ].filter(Boolean).join(' · ');
          return `<button class="menu-row ${eraLock || bl ? 'locked' : ''}" data-apply="${j.id}" ${eraLock || bl ? 'disabled' : ''}>
            <div class="menu-left">
              <span class="menu-ico">${pxIcon('career', 16)}</span>
              <div>
                <div class="menu-label">${j.title}</div>
                <div style="font-size:11px;color:var(--text-muted);">${subTags}</div>
              </div>
            </div>
            <div class="menu-right">
              <span class="tag-pill">${bl ? 'Blacklist' : eraLock ? `Era ${j.minYear}+` : rp(estPay) + '/bln'}</span>
              <span class="chev">${pxIcon('chev', 12)}</span>
            </div>
          </button>`;
        }).join('')}
      </div>
      ${!abroadNow && age >= 17 ? `
        <div class="section-bar" style="margin-top:12px;"><span class="section-title">Jalur Vokasi & Kerja Luar Negeri</span></div>
        <div class="menu-list">
          <button class="menu-row" id="btn-career-ausbildung">
            <div class="menu-left">
              <span class="menu-ico">${pxIcon('school', 16)}</span>
              <div>
                <div class="menu-label">Ausbildung Jerman (3 th, Digaji)</div>
                <div style="font-size:11px;color:var(--text-muted);">Min. SMA/SMK · Jerman/Arab ≥35 · SKCK bersih</div>
              </div>
            </div>
            <span class="tag-pill">${rp(eraCost(32000000, year))}</span>
          </button>
          <button class="menu-row" id="btn-career-whv">
            <div class="menu-left">
              <span class="menu-ico">${pxIcon('career', 16)}</span>
              <div>
                <div class="menu-label">WHV 462 Australia (1+1 th)</div>
                <div style="font-size:11px;color:var(--text-muted);">Usia 18–30 · Inggris ≥35 · SKCK bersih</div>
              </div>
            </div>
            <span class="tag-pill">${rp(eraCost(42000000, year))}</span>
          </button>
        </div>
      ` : ''}`;
    body.querySelector('#btn-career-ausbildung')?.addEventListener('click', () => {
      ctx.confirmAction({
        category: 'AUSBILDUNG JERMAN', ribbonTone: 'mint', ico: 'school',
        title: 'Daftar Ausbildung Jerman (3 th)',
        prompt: 'Program vokasi berbayar di Jerman selama 3 tahun, lalu lanjut Job-Seeker 2 tahun. Pekerjaan/sekolah lokal non-remote akan ditutup.',
        cost: 0, cta: 'Daftar Ausbildung',
        onConfirm: () => startAusbildungGermany(state)
      });
    });
    body.querySelector('#btn-career-whv')?.addEventListener('click', () => {
      ctx.confirmAction({
        category: 'WHV 462 AUSTRALIA', ribbonTone: 'mint', ico: 'career',
        title: 'Daftar WHV 462 Australia',
        prompt: 'Working Holiday Visa 462 (usia 18–30, 1 th, bisa perpanjang +1 th di sektor layanan). Pekerjaan/sekolah lokal non-remote akan ditutup.',
        cost: 0, cta: 'Daftar WHV 462',
        onConfirm: () => startWhvAustralia(state)
      });
    });
    body.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => { ctx.jobSector = b.dataset.sec; ctx.refresh(); }));
    body.querySelectorAll('[data-apply]').forEach((b) => b.addEventListener('click', () => {
      const jb = jobSource.find((x) => x.id === b.dataset.apply);
      if (!jb) return;
      ctx.confirmAction({
        category: abroadNow ? 'KARIER GLOBAL' : 'LOWONGAN KERJA', ico: 'career', title: jb.title,
        prompt: `${jb.company} · Syarat: ${jb.reqEdu || 'Umum'}${jb.skckClean ? ' · SKCK Bersih' : ''}${jb.isRemote ? ' · Remote (tetap aktif saat pulang)' : ''}${jb.lpdpExemptEligible ? ' · Pengecualian LPDP' : ''}.`,
        cost: 0, cta: 'Lamar & Wawancara',
        onConfirm: () => initiateJobApplication(state, jb.id)
      });
    }));
  }

  else if (ctx.jobSub === 'negara') {
    body.innerHTML = `
      <div class="section-bar" style="margin-top:0;"><span class="section-title">Jalur Negara & Publik</span></div>
      <div class="menu-list">
        ${STATE_TRACKS.map((st) => {
          const eraLock = st.minYear && year < st.minYear;
          const ageLock = (st.minAge && age < st.minAge) || (st.maxAge && age > st.maxAge);
          const locked = eraLock || ageLock;
          return `<button class="menu-row ${locked ? 'locked' : ''}" data-state-job="${st.id}" ${locked ? 'disabled' : ''}>
            <div class="menu-left"><span class="menu-ico">${pxIcon(st.isAsn ? 'bank' : st.isMil ? 'shield' : 'flag', 16)}</span><span class="menu-label">${st.title}</span></div>
            <div class="menu-right">
              <span class="tag-pill">${eraLock ? `Era ${st.minYear}+` : ageLock ? `${st.minAge || 18}–${st.maxAge || 60} th` : rp(eraCost(st.salary, year)) + '/bln'}</span>
              <span class="chev">${pxIcon('chev', 12)}</span>
            </div>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('[data-state-job]').forEach((b) => b.addEventListener('click', () => {
      const st = STATE_TRACKS.find((x) => x.id === b.dataset.stateJob);
      if (!st) return;
      ctx.confirmAction({
        category: 'JALUR NEGARA', ico: st.isAsn ? 'bank' : st.isMil ? 'shield' : 'flag', title: st.title,
        prompt: `Syarat: ${st.reqEdu || 'SMA'} · SKCK Bersih${st.minAtlet ? ` · Atletisme ≥${st.minAtlet}%` : ''}${st.modal ? ` · Modal ${rp(eraCost(st.modal, year))}` : ''}.`,
        cost: 0, cta: 'Daftar Seleksi',
        onConfirm: () => initiateJobApplication(state, st.id)
      });
    }));
  }

  else if (ctx.jobSub === 'sidejob') {
    body.innerHTML = `
      <div class="panel-card" style="font-size:11.5px;color:var(--text-muted);">
        Kerja sampingan dibayar <strong>bulanan</strong> dan otomatis mengisi slot jam di <strong>Jadwal Mingguan</strong> (pengalaman kerja ikut mendongkrak peluang diterima kerja tetap usia 18+).
      </div>
      ${c.partTime ? `
        <div class="panel-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <strong>Aktif: ${c.partTime.title}</strong>
            <div style="font-size:11.5px;color:var(--mint);">${rp(c.partTime.salary)}/bln · ${c.partTime.weeklyHours || (c.partTime.hours || 2) * 7} jam/minggu</div>
          </div>
          <button class="btn-danger" id="btn-quit-pt">Berhenti</button>
        </div>
      ` : ''}
      <div class="section-bar" style="margin-top:0;"><span class="section-title">Pilihan Kerja Sampingan Bulanan</span></div>
      <div class="menu-list">
        ${TEEN_JOBS.map((j) => {
          const locked = age < j.minAge || (j.minYear && year < j.minYear) || (j.maxYear && year > j.maxYear) || (j.studentOnly && state.edu.statusAktif !== 'aktif_kuliah');
          const wkHrs = j.weeklyHours || (j.hours || 2) * 7;
          const active = c.partTime?.id === j.id;
          return `<button class="menu-row ${locked ? 'locked' : ''}" data-pt="${j.id}" ${locked ? 'disabled' : ''}>
            <div class="menu-left">
              <span class="menu-ico">${pxIcon('coffee', 16)}</span>
              <div>
                <div class="menu-label">${j.title}</div>
                <div style="font-size:11px;color:var(--text-muted);">${j.desc || `${wkHrs} jam/mgg rutin`}</div>
              </div>
            </div>
            <span class="tag-pill ${active ? 'mint' : ''}">${active ? 'Aktif' : locked ? (j.studentOnly ? 'Mahasiswa' : j.minYear && year < j.minYear ? `Era ${j.minYear}+` : `${j.minAge}+ th`) : `${rp(eraCost(j.salary, year))}/bln · ${wkHrs}j/mgg`}</span>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelector('#btn-quit-pt')?.addEventListener('click', () => {
      ctx.confirmAction({ category: 'KERJA SAMPINGAN', ico: 'door', title: 'Berhenti Kerja Sampingan', prompt: 'Berhenti dari kerja sampingan bulanan sekarang?', cost: 0, cta: 'Berhenti', onConfirm: () => quitPartTimeJob(state) });
    });
    body.querySelectorAll('[data-pt]').forEach((b) => b.addEventListener('click', () => {
      const jb = TEEN_JOBS.find((x) => x.id === b.dataset.pt);
      const wkHrs = jb.weeklyHours || (jb.hours || 2) * 7;
      ctx.confirmAction({ category: 'KERJA SAMPINGAN', ico: 'coffee', title: jb.title, prompt: `Ambil kerja sampingan bulanan ${jb.title}? Gaji ${rp(eraCost(jb.salary, year))}/bln dan otomatis mengisi ${wkHrs} jam/minggu di Jadwal Mingguan.`, cost: 0, cta: 'Mulai Kerja', onConfirm: () => applyPartTimeJob(state, jb.id) });
    }));
  }

  else if (ctx.jobSub === 'freelance') {
    body.innerHTML = `
      <div class="panel-card" style="font-size:11.5px;color:var(--text-muted);">
        Freelancer dibayar <strong>per jam / per order</strong> secara fleksibel dan <strong>tidak mengikat</strong> jam di Jadwal Mingguan (maks. 8 order/tahun, terpakai ${state.quotas.freelance || 0}/8).
      </div>
      <div class="section-bar" style="margin-top:0;"><span class="section-title">Order Freelancer Fleksibel</span></div>
      <div class="menu-list">
        ${FREELANCE_GIGS.map((g) => {
          const locked = age < g.minAge || (g.minYear && year < g.minYear);
          return `<button class="menu-row ${locked ? 'locked' : ''}" data-fl-open="${g.id}" ${locked ? 'disabled' : ''}>
            <div class="menu-left"><span class="menu-ico">${iconFor(g.ico || 'wrench', 16)}</span><span class="menu-label">${g.title}</span></div>
            <div class="menu-right">
              <span class="tag-pill">${locked ? (g.minYear && year < g.minYear ? `Era ${g.minYear}+` : `${g.minAge}+ th`) : `${rp(eraCost(g.basePay, year))}/${g.unit}`}</span>
              <span class="chev">${pxIcon('chev', 12)}</span>
            </div>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('[data-fl-open]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'freelance_rate_modal', gigId: b.dataset.flOpen });
    }));
  }

  else if (ctx.jobSub === 'diklat') {
    body.innerHTML = `
      <div class="section-bar" style="margin-top:0;"><span class="section-title">Pelatihan & Sertifikasi</span></div>
      <div class="menu-list">
        ${CERTIFICATIONS.map((ct) => {
          const owned = c.certifications?.includes(ct.id);
          const eraLock = ct.minYear && year < ct.minYear;
          return `<button class="menu-row ${owned || eraLock ? 'locked' : ''}" data-cert="${ct.id}" ${owned || eraLock ? 'disabled' : ''}>
            <div class="menu-left"><span class="menu-ico">${pxIcon('scroll', 16)}</span><span class="menu-label">${ct.name}</span></div>
            <span class="tag-pill ${owned ? 'mint' : ''}">${owned ? 'Dimiliki' : eraLock ? `Era ${ct.minYear}+` : rp(eraCost(ct.cost, year))}</span>
          </button>`;
        }).join('')}
      </div>`;
    body.querySelectorAll('[data-cert]').forEach((b) => b.addEventListener('click', () => {
      const ct = CERTIFICATIONS.find((x) => x.id === b.dataset.cert);
      if (!ct) return;
      ctx.confirmAction({
        category: 'SERTIFIKASI', ico: 'scroll', title: ct.name,
        prompt: ct.desc, cost: eraCost(ct.cost, year), cta: 'Ikuti Pelatihan',
        onConfirm: (pay) => takeCertification(state, ct.id, pay)
      });
    }));
  }

  else if (ctx.jobSub === 'umkm') {
    body.innerHTML = `
      ${c.businesses?.length ? `
        <div class="section-bar" style="margin-top:0;"><span class="section-title">Usaha Aktif</span></div>
        <div class="menu-list">
          ${c.businesses.map((bz) => `
            <div class="panel-card" style="margin:0;">
              <div><strong>${bz.name}</strong><div style="font-size:11.5px;color:var(--mint);">Saldo: ${rp(bz.cashBox)} · ${bz.staff || 1} Karyawan</div></div>
              <div class="seg-row" style="margin-top:8px;">
                <button class="btn-sec" data-wdbiz="${bz.id}">Tarik Kas</button>
                <button class="btn-sec" data-injbiz="${bz.id}">+ Modal</button>
                <button class="btn-danger" data-clsbiz="${bz.id}">Tutup</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="section-bar"><span class="section-title">Buka Usaha Baru</span></div>
      <div class="menu-list">
        ${BUSINESS_CATALOG.map((bz) => `<button class="menu-row" data-openbiz="${bz.id}">
          <div class="menu-left"><span class="menu-ico">${pxIcon('shop', 16)}</span><span class="menu-label">${bz.name}</span></div>
          <span class="tag-pill">${rp(eraCost(bz.modal, year))}</span>
        </button>`).join('')}
      </div>`;
    body.querySelectorAll('[data-openbiz]').forEach((b) => b.addEventListener('click', () => {
      const bz = BUSINESS_CATALOG.find((x) => x.id === b.dataset.openbiz);
      ctx.confirmAction({ category: 'WIRAUSAHA', ico: 'shop', title: bz.name, prompt: `Buka ${bz.name} (${bz.staff} karyawan) · Modal ${rp(eraCost(bz.modal, year))}.`, cost: 0, cta: 'Buka Usaha', onConfirm: () => openBusiness(state, bz.id) });
    }));
    body.querySelectorAll('[data-wdbiz]').forEach((b) => b.addEventListener('click', () => {
      ctx.confirmAction({ category: 'WIRAUSAHA', ico: 'cash', title: 'Tarik Kas Usaha', prompt: 'Tarik seluruh saldo usaha ke kas pribadi?', cost: 0, cta: 'Tarik Kas', onConfirm: () => withdrawBusinessCash(state, b.dataset.wdbiz) });
    }));
    body.querySelectorAll('[data-injbiz]').forEach((b) => b.addEventListener('click', () => {
      ctx.confirmAction({ category: 'WIRAUSAHA', ico: 'chart', title: 'Tambah Modal', prompt: `Suntikkan modal ${rp(eraCost(5000000, year))}?`, cost: 0, cta: 'Tambah Modal', onConfirm: () => injectBusinessCapital(state, b.dataset.injbiz) });
    }));
    body.querySelectorAll('[data-clsbiz]').forEach((b) => b.addEventListener('click', () => {
      ctx.confirmAction({ category: 'WIRAUSAHA', ribbonTone: 'red', ico: 'door', title: 'Tutup Usaha', prompt: 'Tutup usaha ini dan cairkan sisa saldonya?', cost: 0, cta: 'Tutup Usaha', onConfirm: () => closeBusiness(state, b.dataset.clsbiz) });
    }));
  }
}

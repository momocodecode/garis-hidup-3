// Mesin Rencana Masa Depan lintas fase hidup, fokus target (maks 2), bahasa asing, dan pendaftaran-seleksi berkala
import { FOREIGN_LANGUAGES, FUTURE_PLANS_CATALOG } from '../data/future-plans-data.js?v=v13';
import { UNIVERSITIES, getAllowedMajorsForUniversity } from '../data/education-data.js?v=v13';
import { eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import { currentYear, applyStatDelta, getParents, getPartner } from './rules.js?v=v13';
import { getParentsSupportCapacity, processPayment } from './funding.js?v=v13';
import { enrollInstitution } from './education-engine.js?v=v13';
import { hasEduLevel, finalizeJobApplication } from './career-assets-engine.js?v=v13';
import { ensureWeeklySchedule } from './schedule-engine.js?v=v13';
import { getAbroadLivingCostYearly } from './abroad-engine.js?v=v13';
import { getFinanceSnapshot } from './finance-engine.js?v=v13';

export const MAX_PINNED_PLANS = 2;

export function ensurePlansState(state) {
  if (!state?.char) return null;
  if (!state.char.languages || typeof state.char.languages !== 'object') {
    const baseEng = (state.char.age || 0) >= 12 ? 12 : 8;
    state.char.languages = { inggris: baseEng, jepang: 0, korea: 0, mandarin: 0, jerman_arab: 0 };
  }
  for (const l of FOREIGN_LANGUAGES) {
    if (typeof state.char.languages[l.id] !== 'number') {
      state.char.languages[l.id] = l.id === 'inggris' ? 8 : 0;
    }
  }
  if (!state.plans || typeof state.plans !== 'object') {
    state.plans = { pinnedIds: [], extraLangFocus: null, registrations: {}, completedIds: [] };
  }
  if (!Array.isArray(state.plans.pinnedIds)) state.plans.pinnedIds = [];
  if (!state.plans.registrations || typeof state.plans.registrations !== 'object') state.plans.registrations = {};
  if (!Array.isArray(state.plans.completedIds)) state.plans.completedIds = [];
  return state.plans;
}

export function getLanguageScore(state, langId) {
  ensurePlansState(state);
  return clamp(Math.round(state.char.languages?.[langId] || 0));
}

export function getLanguageLevelLabel(score) {
  const s = clamp(Math.round(score || 0));
  if (s >= 85) return 'Fasih';
  if (s >= 65) return 'Mahir';
  if (s >= 45) return 'Menengah';
  if (s >= 20) return 'Dasar';
  return 'Pemula';
}

export function getLanguageSummary(state) {
  ensurePlansState(state);
  return FOREIGN_LANGUAGES.map((l) => {
    const score = getLanguageScore(state, l.id);
    return {
      ...l,
      score,
      level: getLanguageLevelLabel(score),
      isFocus: state.plans.extraLangFocus === l.id
    };
  });
}

export function setExtraLanguageFocus(state, langId) {
  ensurePlansState(state);
  if (langId === null || state.plans.extraLangFocus === langId) {
    state.plans.extraLangFocus = null;
    return { ok: true, focus: null, msg: 'Fokus bahasa ekstra dimatikan.' };
  }
  const found = FOREIGN_LANGUAGES.find((l) => l.id === langId);
  if (!found) return { ok: false, msg: 'Bahasa tidak dikenal.' };
  state.plans.extraLangFocus = found.id;
  // Pastikan jadwal memiliki minimal 4 jam Belajar Mandiri agar latihan terasa efeknya
  if (state.char.age >= 6) {
    ensureWeeklySchedule(state);
    if ((state.weeklySchedule?.belajar_mandiri || 0) < 4) {
      state.weeklySchedule.belajar_mandiri = 4;
    }
  }
  return {
    ok: true,
    focus: found.id,
    msg: `Jam belajar ekstramu kini difokuskan ke ${found.name} (terhubung dengan Jadwal Mingguan).`
  };
}

export function togglePinnedPlan(state, planId) {
  ensurePlansState(state);
  const exists = FUTURE_PLANS_CATALOG.some((p) => p.id === planId);
  if (!exists) return { ok: false, msg: 'Rencana tidak ditemukan.' };
  const idx = state.plans.pinnedIds.indexOf(planId);
  if (idx >= 0) {
    state.plans.pinnedIds.splice(idx, 1);
    return { ok: true, pinned: false, pinnedIds: [...state.plans.pinnedIds], msg: 'Target dilepas dari daftar fokus.' };
  }
  if (state.plans.pinnedIds.length >= MAX_PINNED_PLANS) {
    return {
      ok: false,
      pinned: false,
      pinnedIds: [...state.plans.pinnedIds],
      msg: `Maksimal ${MAX_PINNED_PLANS} target fokus aktif sekaligus. Lepas satu target terlebih dahulu.`
    };
  }
  state.plans.pinnedIds.push(planId);
  const def = FUTURE_PLANS_CATALOG.find((p) => p.id === planId);
  return {
    ok: true,
    pinned: true,
    pinnedIds: [...state.plans.pinnedIds],
    msg: `"${def?.title}" dikunci sebagai Target Fokus. Petunjuknya kini aktif di menu terkait!`
  };
}

function getEffectiveRapor(state) {
  const edu = state.edu || {};
  if (edu.statusAktif === 'aktif_kuliah' && edu.ipk > 0) {
    return Math.round(edu.ipk * 25);
  }
  if (typeof edu.nilaiRapor === 'number' && edu.nilaiRapor > 0) {
    return Math.round(edu.nilaiRapor);
  }
  // Estimasi awal sebelum rapor semester pertama terbit
  return clamp(Math.round((state.char.stats?.kecerdasan || 55) * 0.65 + (state.char.hidden?.disiplin || 50) * 0.35), 40, 95);
}

function getNetWorth(state) {
  return getFinanceSnapshot(state).netWorth;
}

function getParentsAvgCloseness(state) {
  const parents = getParents(state);
  if (!parents.length) return 100;
  return Math.round(parents.reduce((sum, p) => sum + (p.closeness || 0), 0) / parents.length);
}

function getRegistrationStatus(state, plan) {
  if (!plan.hasRegistration) {
    return { status: 'none', label: '', canRegister: false };
  }
  const age = state.char.age || 0;
  const reg = state.plans.registrations[plan.id];
  if (reg?.status === 'passed') {
    return { status: 'selesai_lolos', label: 'Lolos Seleksi', canRegister: false, reg };
  }
  if (reg?.status === 'registered') {
    return { status: 'terdaftar', label: `Terdaftar · Seleksi Umur ${reg.selectionAge || plan.selectionAge || (age + 1)}`, canRegister: false, reg };
  }
  if (age < plan.regAgeMin) {
    return { status: 'belum_buka', label: `Buka Umur ${plan.regAgeMin}`, canRegister: false };
  }
  if (age > plan.regAgeMax) {
    return { status: 'terlewat', label: 'Masa Daftar Lewat', canRegister: false };
  }
  // Sudah kuliah/ASN tidak perlu daftar ulang jalur yang sudah tercapai
  if (plan.phase === 'lulus' && (state.edu.statusAktif === 'aktif_kuliah' || hasEduLevel(state, 'S1'))) {
    return { status: 'selesai_lain', label: 'Sudah Kuliah / Lulus', canRegister: false };
  }
  if (plan.id === 'karier_cpns_bumn' && state.career?.isAsn) {
    return { status: 'selesai_lolos', label: 'Sudah Menjadi ASN', canRegister: false };
  }
  return { status: 'buka', label: 'Pendaftaran Dibuka', canRegister: true };
}

function computeChanceFromReqs(reqs, regInfo, alreadyCompleted) {
  if (alreadyCompleted) {
    return { tier: 'done', stamp: 'TERCAPAI', pct: 100 };
  }
  const coreReqs = reqs.filter((r) => !r.isRegRow);
  const ratios = coreReqs.map((r) => clamp(typeof r.ratio === 'number' ? r.ratio : (r.met ? 1 : 0), 0, 1.15));
  const avg = ratios.length ? ratios.reduce((a, b) => a + b, 0) / ratios.length : 0;
  const allCoreMet = coreReqs.every((r) => r.met);
  let pct = clamp(Math.round(avg * 88 + (allCoreMet ? 12 : 0)), 5, 98);
  if (regInfo.status === 'terlewat') pct = 0;

  if (allCoreMet && (regInfo.status === 'none' || regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos')) {
    return { tier: 'high', stamp: 'SIAP PENUH', pct: Math.max(85, pct) };
  }
  if (pct >= 78) return { tier: 'high', stamp: 'PELUANG TINGGI', pct };
  if (pct >= 52) return { tier: 'mid', stamp: 'PELUANG SEDANG', pct };
  return { tier: 'low', stamp: 'PELUANG RENDAH', pct };
}

function isPlanCompleted(state, planId) {
  ensurePlansState(state);
  if (state.plans.completedIds.includes(planId)) return true;
  const edu = state.edu || {};
  const car = state.career || {};
  const fin = state.finance || {};
  const year = currentYear(state);
  switch (planId) {
    case 'sekolah_unggulan':
      return edu.statusAktif === 'aktif_sekolah' && ['SMP/MTs', 'SMA/MA'].includes(edu.jenjangAktif) && (edu.institusi?.tier || 3) <= 2;
    case 'ptn_snbp_kip':
      return edu.institusi?.group === 'ptn' || (edu.statusAktif === 'aktif_kuliah' && edu.beasiswa?.aktif && edu.institusi?.group === 'ptn');
    case 's1_luar_negeri_mext':
      return edu.institusi?.id === 'ln_utokyo' || edu.institusi?.id === 'ln_kyoto';
    case 's1_luar_negeri_gks':
      return edu.institusi?.id === 'ln_snu' || edu.institusi?.id === 'ln_kaist';
    case 's1_luar_negeri_global':
      return edu.institusi?.group === 'luar_negeri' && !['ln_utokyo', 'ln_kyoto', 'ln_snu', 'ln_kaist'].includes(edu.institusi?.id);
    case 'akademi_akmil_akpol':
      return ['kd_akmil', 'kd_akpol', 'kd_aal', 'kd_aau'].includes(edu.institusi?.id) || Boolean(car.isMil);
    case 'kedinasan_stan_ipdn':
      return edu.institusi?.group === 'ikatan_dinas' && !['kd_akmil', 'kd_akpol', 'kd_aal', 'kd_aau'].includes(edu.institusi?.id);
    case 'karier_cpns_bumn':
      return Boolean(car.isAsn);
    case 'karier_pro_lpdp':
      return hasEduLevel(state, 'S2') || ((car.levelIndex || 0) >= 2 && (car.certifications?.length || 0) >= 1);
    case 'usaha_umkm':
      return (car.businesses?.length || 0) >= 1;
    case 'keluarga_menikah': {
      const p = getPartner(state);
      return Boolean(p && (p.role === 'Suami' || p.role === 'Istri'));
    }
    case 'aset_rumah_kpr':
      return (fin.properties || []).some((p) => !p.isLand);
    case 'aset_bebas_utang':
      return (fin.loans?.length || 0) === 0 && (fin.slikCol || 1) === 1;
    case 'aset_kemapanan_pensiun':
      return getNetWorth(state) >= eraCost(500_000_000, year) && (fin.loans?.length || 0) === 0 && (state.char.stats.kesehatan || 0) >= 65;
    default:
      return false;
  }
}

export function evaluatePlan(state, plan) {
  ensurePlansState(state);
  const year = currentYear(state);
  const age = state.char.age || 0;
  const stats = state.char.stats || {};
  const hid = state.char.hidden || {};
  const edu = state.edu || {};
  const fin = state.finance || {};
  const car = state.career || {};
  const rapor = getEffectiveRapor(state);
  const regInfo = getRegistrationStatus(state, plan);
  const completed = isPlanCompleted(state, plan.id);
  const pinned = state.plans.pinnedIds.includes(plan.id);

  // Hitung kemampuan bayar keluarga untuk narasi kontekstual kuliah/beasiswa
  const parentCap = getParentsSupportCapacity(state);
  const ptnYearlyCost = eraCost(12_000_000, year);
  const lnYearlyCost = eraCost(180_000_000, year);
  const familyCanPayPtn = parentCap >= ptnYearlyCost * 2 || (fin.cash || 0) >= ptnYearlyCost * 2;
  const familyCanPayLn = parentCap >= lnYearlyCost * 1.5 || (fin.cash || 0) >= lnYearlyCost * 2;

  let contextNote = '';
  const reqs = [];

  const mkNumReq = (label, current, target, shortcut, opts = {}) => {
    const met = opts.lte ? current <= target : current >= target;
    const ratio = opts.lte
      ? (current <= target ? 1 : clamp(target / Math.max(1, current), 0, 0.9))
      : clamp(current / Math.max(1, target), 0, 1.1);
    return {
      label,
      current,
      target,
      currentText: opts.fmt ? opts.fmt(current) : String(current),
      targetText: opts.fmt ? opts.fmt(target) : String(target),
      met,
      ratio,
      shortcut
    };
  };

  const mkBoolReq = (label, ok, currentText, targetText, shortcut, extra = {}) => ({
    label,
    met: Boolean(ok),
    ratio: ok ? 1 : 0,
    currentText,
    targetText,
    shortcut,
    ...extra
  });

  switch (plan.id) {
    case 'sekolah_unggulan': {
      reqs.push(
        mkNumReq('Nilai Rapor', rapor, 82, { label: 'Belajar', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 68, { label: 'Bimbel', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bimbel' } }),
        mkNumReq('Disiplin', hid.disiplin || 0, 60, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Poin BK (maks)', edu.poinBK || 0, 10, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }, { lte: true })
      );
      contextNote = 'Rapor tinggi dan catatan BK bersih memperbesar peluang diterima di sekolah negeri unggulan tanpa tes berat.';
      break;
    }
    case 'ptn_snbp_kip': {
      reqs.push(
        mkNumReq('Rapor untuk SNBP', rapor, 80, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 65, { label: 'Bimbel', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bimbel' } }),
        mkNumReq('Poin BK (maks)', edu.poinBK || 0, 15, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }, { lte: true }),
        mkBoolReq('Sudah daftar SNBP/KIP', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = familyCanPayPtn
        ? 'Keluargamu sanggup mendukung biaya UKT PTN. Rapor tinggi tetap membuka jalur SNBP tanpa tes tulis.'
        : 'Keluargamu belum sanggup bayar kuliah. Makin tinggi rapormu, makin besar peluang dapat KIP Kuliah penuh.';
      break;
    }
    case 's1_luar_negeri_mext': {
      const eng = getLanguageScore(state, 'inggris');
      const jpn = getLanguageScore(state, 'jepang');
      reqs.push(
        mkNumReq('Bahasa Inggris', eng, 50, { label: 'Les Bahasa', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 75, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Bahasa Jepang', jpn, 35, { label: 'Les Jepang', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Nilai Rapor', rapor, 82, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkBoolReq('Sudah daftar MEXT', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = familyCanPayLn
        ? 'Dengan beasiswa penuh MEXT, kamu tetap bebas biaya kuliah dan mendapat tunjangan hidup di Jepang.'
        : 'Tanpa biaya dari keluarga, jalan kuliah ke Jepang lewat beasiswa penuh MEXT. Asah Bahasa Jepang & Inggris sejak dini.';
      break;
    }
    case 's1_luar_negeri_gks': {
      const eng = getLanguageScore(state, 'inggris');
      const kor = getLanguageScore(state, 'korea');
      reqs.push(
        mkNumReq('Bahasa Inggris', eng, 50, { label: 'Les Bahasa', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 75, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Bahasa Korea', kor, 35, { label: 'Les Korea', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Nilai Rapor', rapor, 82, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkBoolReq('Sudah daftar GKS', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = familyCanPayLn
        ? 'Beasiswa GKS Korea menanggung penuh biaya kuliah di SNU plus tahun persiapan bahasa Korea.'
        : 'Tanpa biaya dari keluarga, jalannya lewat beasiswa penuh GKS Korea. Fokuskan jam ekstramu ke Bahasa Korea & Inggris.';
      break;
    }
    case 's1_luar_negeri_global': {
      const eng = getLanguageScore(state, 'inggris');
      reqs.push(
        mkNumReq('Bahasa Inggris (IELTS)', eng, 70, { label: 'Les Inggris', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 78, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Nilai Rapor', rapor, 85, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkBoolReq('Sudah daftar Beasiswa', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = 'Beasiswa NUS/Oxford mensyaratkan kemampuan Bahasa Inggris tinggi dan konsistensi akademik.';
      break;
    }
    case 'akademi_akmil_akpol': {
      reqs.push(
        mkNumReq('Kesehatan', stats.kesehatan || 0, 70, { label: 'Olahraga', nav: { tab: 'act', actCat: 'kesehatan' } }),
        mkNumReq('Atletisme', hid.atletisme || 0, 55, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Nilai Rapor', rapor, 75, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkBoolReq('SKCK Bersih', state.char.skckClean !== false, state.char.skckClean !== false ? 'Bersih' : 'Kotor', 'Bersih', null),
        mkBoolReq('Sudah daftar', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = plan.regWindowText;
      break;
    }
    case 'kedinasan_stan_ipdn': {
      const eng = getLanguageScore(state, 'inggris');
      reqs.push(
        mkNumReq('Nilai Rapor', rapor, 82, { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkNumReq('Kecerdasan (SKD)', stats.kecerdasan || 0, 72, { label: 'Bimbel', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bimbel' } }),
        mkNumReq('Bahasa Inggris', eng, 40, { label: 'Les Bahasa', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkBoolReq('SKCK Bersih', state.char.skckClean !== false, state.char.skckClean !== false ? 'Bersih' : 'Kotor', 'Bersih', null),
        mkBoolReq('Sudah daftar Dikdin', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = `${plan.regWindowText} Kuliah gratis ikatan dinas dengan prodi resmi instansi.`;
      break;
    }
    case 'karier_cpns_bumn': {
      const eng = getLanguageScore(state, 'inggris');
      const slikCol = fin.slikCol || 1;
      reqs.push(
        mkBoolReq('Ijazah Min. SMA', hasEduLevel(state, 'SMA'), edu.ijazahTertinggi || 'Belum', 'SMA+', { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkBoolReq('e-KTP Aktif', Boolean(state.char.licenses?.ktp), state.char.licenses?.ktp ? 'Punya' : 'Belum', 'Wajib', { label: 'Lisensi', nav: { tab: 'act', actCat: 'hukum' } }),
        mkBoolReq('SKCK Bersih', state.char.skckClean !== false, state.char.skckClean !== false ? 'Bersih' : 'Kotor', 'Bersih', null),
        mkNumReq('Kecerdasan (TIU)', stats.kecerdasan || 0, 68, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Bahasa Inggris', eng, 45, { label: 'Les Bahasa', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('SLIK OJK (maks Kol)', slikCol, 2, { label: 'Cek SLIK', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkBoolReq('Sudah daftar seleksi', regInfo.status === 'terdaftar' || regInfo.status === 'selesai_lolos', regInfo.status === 'terdaftar' ? 'Terdaftar' : 'Belum', 'Daftar', null, { isRegRow: true })
      );
      contextNote = plan.regWindowText;
      break;
    }
    case 'karier_pro_lpdp': {
      const eng = getLanguageScore(state, 'inggris');
      const certCnt = car.certifications?.length || 0;
      const closeFriends = (state.npcs || []).filter((n) => n.alive && n.group === 'friends' && n.closeness >= 65).length;
      reqs.push(
        mkBoolReq('Ijazah S1', hasEduLevel(state, 'S1'), edu.ijazahTertinggi || 'Belum', 'S1', { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'studi' } }),
        mkNumReq('Bahasa Inggris', eng, 65, { label: 'Les Inggris', nav: { tab: 'school', karirMain: 'sekolah', scSub: 'les', lesCat: 'bahasa' } }),
        mkNumReq('Kecerdasan', stats.kecerdasan || 0, 75, { label: 'Jadwal', nav: { tab: 'school', karirMain: 'jadwal' } }),
        mkNumReq('Sertifikasi Profesi', certCnt, 1, { label: 'Pelatihan', nav: { tab: 'school', karirMain: 'pekerjaan', jobSub: 'diklat' } }),
        mkNumReq('Jaringan Teman Akrab', closeFriends, 2, { label: 'Relasi', nav: { tab: 'rel' } })
      );
      contextNote = 'Sertifikasi profesi, skor Bahasa Inggris tinggi, dan jejaring aktif mempercepat promosi karier & peluang S2 LPDP.';
      break;
    }
    case 'usaha_umkm': {
      const modalNeed = eraCost(12_000_000, year);
      const slikCol = fin.slikCol || 1;
      reqs.push(
        mkNumReq('Usia Minimal', age, 18, null),
        mkNumReq('Modal Kas', Math.max(0, fin.cash || 0), modalNeed, { label: 'Kerja', nav: { tab: 'school', karirMain: 'pekerjaan', jobSub: 'bursa' } }, { fmt: (v) => rp(v) }),
        mkNumReq('SLIK OJK (maks Kol)', slikCol, 2, { label: 'Cek SLIK', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkNumReq('Reputasi Kampung', state.char.reputation?.kampung || 50, 55, { label: 'Relasi', nav: { tab: 'rel' } })
      );
      contextNote = 'Siapkan modal awal tanpa terlilit pinjol, lalu buka usaha pertamamu di Karir → Pekerjaan → UMKM.';
      break;
    }
    case 'keluarga_menikah': {
      const partner = getPartner(state);
      const pClose = partner ? (partner.closeness || 0) : 0;
      const parentAvg = getParentsAvgCloseness(state);
      const weddingNeed = eraCost(25_000_000, year);
      reqs.push(
        mkBoolReq('Punya Pasangan', Boolean(partner), partner ? partner.name : 'Belum', 'Ada', { label: 'Cari Cinta', nav: { tab: 'act', actCat: 'sosial' } }),
        mkNumReq('Kedekatan Pasangan', pClose, 75, { label: 'Relasi', nav: { tab: 'rel' } }),
        mkNumReq('Restu Orang Tua', parentAvg, 65, { label: 'Relasi', nav: { tab: 'rel' } }),
        mkNumReq('Tabungan Nikah', Math.max(0, fin.cash || 0), weddingNeed, { label: 'Aset', nav: { tab: 'assets' } }, { fmt: (v) => rp(v) })
      );
      contextNote = 'Kedekatan pasangan, restu orang tua, dan tabungan pernikahan menjaga rumah tangga tetap harmonis sejak awal.';
      break;
    }
    case 'aset_rumah_kpr': {
      const dpNeed = eraCost(60_000_000, year);
      const slikCol = fin.slikCol || 1;
      const hasSteadyIncome = Boolean(car.jobId || car.isAsn || car.isMil || (car.businesses?.length || 0) > 0);
      reqs.push(
        mkNumReq('Tabungan DP Rumah', Math.max(0, fin.cash || 0), dpNeed, { label: 'Pekerjaan', nav: { tab: 'school', karirMain: 'pekerjaan' } }, { fmt: (v) => rp(v) }),
        mkNumReq('SLIK OJK (maks Kol)', slikCol, 2, { label: 'Cek SLIK', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkBoolReq('Penghasilan Tetap', hasSteadyIncome, hasSteadyIncome ? 'Ada' : 'Belum', 'Wajib', { label: 'Cari Kerja', nav: { tab: 'school', karirMain: 'pekerjaan', jobSub: 'bursa' } })
      );
      contextNote = 'Bank memeriksa riwayat SLIK OJK (Kol 1–2) dan penghasilan tetap sebelum menyetujui KPR rumah pertamamu.';
      break;
    }
    case 'aset_bebas_utang': {
      const loanCnt = fin.loans?.length || 0;
      const slikCol = fin.slikCol || 1;
      const emerNeed = eraCost(5_000_000, year);
      reqs.push(
        mkNumReq('Utang / Pinjol Aktif', loanCnt, 0, { label: 'Bayar Utang', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkNumReq('SLIK OJK (Target Kol)', slikCol, 1, { label: 'SLIK OJK', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkNumReq('Dana Darurat', Math.max(0, fin.cash || 0), emerNeed, { label: 'Freelancer', nav: { tab: 'school', karirMain: 'pekerjaan', jobSub: 'freelance' } }, { fmt: (v) => rp(v) })
      );
      contextNote = 'Lunasi pinjol & cicilan tertunggak lebih dulu agar teror penagih berhenti dan akses kredit bank kembali terbuka.';
      break;
    }
    case 'aset_kemapanan_pensiun': {
      const netTarget = eraCost(500_000_000, year);
      const netNow = getNetWorth(state);
      const invAndProp = (fin.properties?.length || 0)
        + ((fin.investments?.deposito || 0) + (fin.investments?.reksadana || 0) + (fin.investments?.saham || 0) + (fin.investments?.sbn || 0) > 0 ? 1 : 0);
      reqs.push(
        mkNumReq('Kekayaan Bersih', Math.max(0, netNow), netTarget, { label: 'Aset', nav: { tab: 'assets' } }, { fmt: (v) => rp(v) }),
        mkNumReq('Portofolio Properti/Investasi', invAndProp, 1, { label: 'Belanja Aset', nav: { tab: 'assets', openModal: { type: 'shopping_hub' } } }),
        mkNumReq('Utang Aktif (maks)', fin.loans?.length || 0, 0, { label: 'Utang', nav: { tab: 'assets', openModal: { type: 'loans_slik_modal' } } }, { lte: true }),
        mkNumReq('Kesehatan', stats.kesehatan || 0, 65, { label: 'Kesehatan', nav: { tab: 'act', actCat: 'kesehatan' } })
      );
      contextNote = 'Kombinasi aset produktif, bebas utang, dan kesehatan prima menjamin masa pensiun yang tenang.';
      break;
    }
    default:
      break;
  }

  const COLLEGE_ENTRY_PLANS = new Set([
    'ptn_snbp_kip', 's1_luar_negeri_mext', 's1_luar_negeri_gks',
    's1_luar_negeri_global', 'akademi_akmil_akpol', 'kedinasan_stan_ipdn'
  ]);
  const inSmaNow = edu.statusAktif === 'aktif_sekolah' && ['SMA/MA', 'SMK'].includes(edu.jenjangAktif);
  if (COLLEGE_ENTRY_PLANS.has(plan.id) && age >= 18 && !hasEduLevel(state, 'SMA') && !inSmaNow) {
    reqs.unshift(
      mkBoolReq('Ijazah / Sekolah SMA/SMK', false, edu.ijazahTertinggi || 'Belum Ada', 'SMA/SMK', { label: 'Sekolah', nav: { tab: 'school', karirMain: 'sekolah' } })
    );
  }

  const chance = computeChanceFromReqs(reqs, regInfo, completed);
  const regFee = plan.regFeeBase ? eraCost(plan.regFeeBase, year) : 0;

  return {
    ...plan,
    reqs,
    contextNote,
    regInfo,
    regFee,
    chance,
    completed,
    pinned
  };
}

export function getVisiblePlans(state, phaseFilter = 'semua') {
  ensurePlansState(state);
  const age = state.char.age || 0;
  const hasDebtIssue = (state.finance?.loans?.length || 0) > 0 || (state.finance?.slikCol || 1) >= 2;

  const list = FUTURE_PLANS_CATALOG.filter((p) => {
    if (phaseFilter !== 'semua' && p.phase !== phaseFilter) return false;
    if (p.onlyWhenDebtOrBadSlik) {
      return hasDebtIssue || state.plans.pinnedIds.includes(p.id);
    }
    // Tetap tampilkan rencana yang sedang dikunci atau sudah terdaftar
    if (state.plans.pinnedIds.includes(p.id) || state.plans.registrations[p.id]) return true;
    // Saat user memilih filter fase spesifik, tampilkan rencana fase tersebut agar bisa dipelajari lebih awal
    if (phaseFilter !== 'semua') return true;
    // Pada filter 'semua', tampilkan rencana relevan untuk fase usia saat ini + sedikit ke depan
    const minWindow = Math.max(6, (p.minAge || 6) - 3);
    const maxWindow = (p.maxAge || 90) + 2;
    return age >= minWindow && age <= maxWindow;
  });

  return list.map((p) => evaluatePlan(state, p));
}

export function registerForPlanSelection(state, planId, payment = {}) {
  ensurePlansState(state);
  const plan = FUTURE_PLANS_CATALOG.find((p) => p.id === planId);
  if (!plan || !plan.hasRegistration) return { ok: false, msg: 'Rencana ini tidak memiliki tahap pendaftaran.' };

  const ev = evaluatePlan(state, plan);
  if (!ev.regInfo.canRegister) {
    return { ok: false, msg: `Pendaftaran belum/tidak dibuka (${ev.regInfo.label || 'tidak memenuhi jendela usia'}).` };
  }

  const year = currentYear(state);
  const age = state.char.age || 0;
  const fee = plan.regFeeBase ? eraCost(plan.regFeeBase, year) : 0;
  let payLabel = 'Gratis';
  if (fee > 0) {
    const pay = processPayment(state, fee, payment.mode, payment.selfAmount, `Pendaftaran ${plan.title}`, 'Pendidikan');
    if (!pay.ok) return pay;
    payLabel = pay.label;
  }

  const selectionAge = plan.selectionNextYear ? age + 1 : Math.max(age + 1, plan.selectionAge || age + 1);
  state.plans.registrations[plan.id] = {
    status: 'registered',
    registeredAge: age,
    registeredYear: year,
    selectionAge,
    selectionYear: year + (selectionAge - age)
  };

  addLog(
    state,
    `Aku resmi mendaftar seleksi ${plan.title} (${payLabel}). Hasil seleksi dijadwalkan keluar saat umur ${selectionAge} tahun.`,
    { tone: 'good', originSummary: `Mendaftar seleksi ${plan.title} di Rencana Masa Depan` }
  );

  return {
    ok: true,
    msg: `Terdaftar di ${plan.title}! Seleksi akan diproses saat umur ${selectionAge} tahun.`,
    resultCard: {
      title: 'Pendaftaran Seleksi Berhasil!',
      body: `Berkasmu untuk ${plan.title} (${payLabel}) sudah masuk. Terus tingkatkan syarat sebelum seleksi di umur ${selectionAge} tahun.`,
      barLabel: 'Estimasi Peluang Saat Ini',
      barValue: ev.chance.pct
    }
  };
}

export function needsSmaGraduationForOffer(state, planOrId) {
  const plan = typeof planOrId === 'string'
    ? FUTURE_PLANS_CATALOG.find((p) => p.id === planOrId)
    : planOrId;
  const isCollegeOffer = plan ? Boolean(plan.rewardInstitutionId) : (planOrId !== 'karier_cpns_bumn');
  if (!isCollegeOffer) return false;
  return !hasEduLevel(state, 'SMA');
}

export function acceptPlanSelectionOffer(state, planId) {
  ensurePlansState(state);
  const plan = FUTURE_PLANS_CATALOG.find((p) => p.id === planId);
  if (!plan) return { ok: false, msg: 'Rencana tidak ditemukan.' };
  const reg = state.plans.registrations[planId];
  if (!reg || reg.status !== 'passed') return { ok: false, msg: 'Tidak ada tawaran kelulusan aktif untuk rencana ini.' };
  if (reg.accepted) return { ok: false, msg: 'Tawaran kelulusan ini sudah pernah kamu terima.' };

  if (plan.rewardInstitutionId) {
    if (needsSmaGraduationForOffer(state, plan)) {
      const msg = 'Kamu harus menyelesaikan Ujian Akhir SMA/SMK (Kelas 12) terlebih dahulu agar rapor dan ijazah lengkap sebelum masuk kuliah. Tawaran kelulusanmu tetap disimpan!';
      return {
        ok: false,
        pendingGraduation: true,
        msg,
        resultCard: {
          title: 'Tawaran Disimpan — Luluskan SMA Dulu',
          body: msg
        }
      };
    }

    const inst = UNIVERSITIES.find((u) => u.id === plan.rewardInstitutionId);
    if (!inst) return { ok: false, msg: 'Institusi tujuan tidak ditemukan.' };
    const allowed = getAllowedMajorsForUniversity(inst);
    const chosenMajor = allowed.find((m) => m.id === plan.rewardMajorId) || allowed[0];
    const isFullScholarship = ['ptn_snbp_kip', 's1_luar_negeri_mext', 's1_luar_negeri_gks', 's1_luar_negeri_global', 'akademi_akmil_akpol', 'kedinasan_stan_ipdn'].includes(planId);
    const isAbroadInst = Boolean(inst.isAbroad);
    const isKedinasan = ['akademi_akmil_akpol', 'kedinasan_stan_ipdn'].includes(planId) || inst.jenis === 'kedinasan';
    const fundingType = isAbroadInst ? 'beasiswa_ln' : (isKedinasan ? 'kedinasan' : 'beasiswa_lain');

    const targetDegree = isKedinasan ? 'Kedinasan' : 'S1';
    const res = enrollInstitution(state, 'KULIAH', inst.id, chosenMajor?.id || null, null, {
      bypassSelection: true,
      freeTuition: isFullScholarship,
      fundingType: isFullScholarship ? fundingType : undefined,
      degreeLevel: targetDegree,
      durationYears: 4
    });
    if (res.ok) {
      if (isFullScholarship) {
        const year = currentYear(state);
        state.edu.beasiswa = {
          aktif: true,
          nama: plan.title,
          jenis: 'beasiswa',
          fundingType,
          validLevel: 'KULIAH',
          validDegree: targetDegree,
          domesticOnly: !isAbroadInst,
          cakupan: 'penuh',
          syaratMin: 3.0,
          peringatan: 0
        };
        state.edu.fundingType = fundingType;
        if (isAbroadInst) {
          state.edu.livingAllowanceYearly = Math.round(getAbroadLivingCostYearly(inst, year));
        }
      }
      if (Array.isArray(state.modalQueue)) {
        state.modalQueue = state.modalQueue.filter(
          (m) => !(m && m.type === 'edu_transition' && m.nextLevel === 'KULIAH')
        );
      }
      reg.accepted = true;
      if (!state.plans.completedIds.includes(planId)) state.plans.completedIds.push(planId);
      state.plans.pinnedIds = state.plans.pinnedIds.filter((id) => id !== planId);
      setStage(state, 'kelas_modern', 'happy', inst.name);
      addLog(
        state,
        `Resmi diterima! Aku mengambil tawaran ${plan.title} di ${inst.name}${chosenMajor ? ` (${chosenMajor.name})` : ''} dengan pembiayaan penuh.`,
        { tone: 'good', originSummary: `Lolos seleksi berkala ${plan.title}` }
      );
    }
    return res;
  }

  if (planId === 'karier_cpns_bumn') {
    const res = finalizeJobApplication(state, 'cpns', true);
    reg.accepted = true;
    if (!state.plans.completedIds.includes(planId)) state.plans.completedIds.push(planId);
    state.plans.pinnedIds = state.plans.pinnedIds.filter((id) => id !== planId);
    return res;
  }

  return { ok: true, msg: 'Tawaran diterima.' };
}

export function processAnnualFuturePlans(state) {
  ensurePlansState(state);
  const age = state.char.age || 0;
  const rng = getRng(state);

  // Auto-tandai rencana yang tercapai secara alami
  for (const plan of FUTURE_PLANS_CATALOG) {
    if (!state.plans.completedIds.includes(plan.id) && isPlanCompleted(state, plan.id)) {
      state.plans.completedIds.push(plan.id);
      if (state.plans.pinnedIds.includes(plan.id)) {
        state.plans.pinnedIds = state.plans.pinnedIds.filter((id) => id !== plan.id);
        addLog(state, `Target fokusku tercapai: ${plan.title}!`, { tone: 'good', originSummary: `Mencapai target fokus ${plan.title}` });
      }
    }
  }

  // Evaluasi seleksi berkala yang jatuh tempo pada usia ini
  for (const [planId, reg] of Object.entries(state.plans.registrations)) {
    if (!reg || reg.status !== 'registered') continue;
    if (age < (reg.selectionAge || 999)) continue;

    const plan = FUTURE_PLANS_CATALOG.find((p) => p.id === planId);
    if (!plan) continue;
    const ev = evaluatePlan(state, plan);
    const coreReqs = ev.reqs.filter((r) => !r.isRegRow);
    const hardFail = coreReqs.some((r) => (r.label.includes('SKCK') || r.label.includes('e-KTP')) && !r.met);
    const passProb = hardFail ? 0.04 : clamp(ev.chance.pct, 10, 94) / 100;
    const passed = rng.chance(passProb);

    reg.status = passed ? 'passed' : 'failed';
    reg.resolvedAge = age;
    reg.resolvedChance = ev.chance.pct;

    if (passed) {
      applyStatDelta(state, { kebahagiaan: 14, stres: -10, repKeluarga: 10 });
      addLog(
        state,
        `KABAR BESAR! Aku LOLOS seleksi ${plan.title} (kesiapan ${ev.chance.pct}%).`,
        { tone: 'good', originSummary: `Persiapan & pendaftaran ${plan.title}` }
      );
    } else {
      applyStatDelta(state, { kebahagiaan: -6, stres: 8 });
      const missing = coreReqs.filter((r) => !r.met).map((r) => r.label);
      const missTxt = missing.length ? ` Kekurangan utama: ${missing.slice(0, 2).join(', ')}.` : '';
      addLog(
        state,
        `Hasil seleksi ${plan.title} keluar: aku belum berhasil lolos tahun ini.${missTxt}`,
        { tone: 'warn', originSummary: `Seleksi berkala ${plan.title}` }
      );
    }

    state.modalQueue.push({
      type: 'plan_selection_result',
      planId: plan.id,
      title: plan.title,
      passed,
      chancePct: ev.chance.pct,
      reqs: coreReqs,
      isCollegeOffer: Boolean(plan.rewardInstitutionId),
      canAcceptOffer: passed && (Boolean(plan.rewardInstitutionId) || plan.id === 'karier_cpns_bumn')
    });
  }
}

export function getMenuFocusHints(state, scope) {
  ensurePlansState(state);
  const pinnedIds = state.plans.pinnedIds || [];
  if (!pinnedIds.length) return [];

  const out = [];
  for (const pid of pinnedIds) {
    const plan = FUTURE_PLANS_CATALOG.find((p) => p.id === pid);
    if (!plan) continue;
    if (scope !== 'jurnal' && !plan.supportScopes?.includes(scope)) continue;
    const ev = evaluatePlan(state, plan);
    if (ev.completed) continue;
    const missing = ev.reqs.filter((r) => !r.met && !r.isRegRow);
    const needsReg = ev.regInfo?.canRegister && !ev.regInfo?.isRegistered;
    const text = plan.hints?.[scope]
      || (missing.length
        ? `Butuh: ${missing.slice(0, 2).map((m) => `${m.label} (${m.currentText}/${m.targetText})`).join(' · ')}`
        : needsReg
          ? `Syarat utama siap — segera daftar seleksi (${ev.regInfo.label}).`
          : ev.regInfo?.isRegistered
            ? `Sudah terdaftar — tunggu hasil seleksi di usia ${ev.regInfo.resolveAge} tahun.`
            : 'Semua syarat utama sudah siap!');
    out.push({
      planId: plan.id,
      title: plan.title,
      stamp: ev.chance.stamp,
      tier: ev.chance.tier,
      text,
      missingCount: missing.length,
      primaryLang: plan.primaryLang || null
    });
  }
  return out;
}

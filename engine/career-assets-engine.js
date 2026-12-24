import {
  ADULT_JOBS, STATE_TRACKS, TEEN_JOBS, FREELANCE_GIGS,
  BUSINESS_CATALOG, CERTIFICATIONS, PROMO_QUIZ_BANK, INTERVIEW_QUESTIONS,
  COWORKER_TRAITS, VEHICLES, PROPERTIES
} from '../data/career-assets-data.js?v=v13';
import { getCity, getEraInfo, eraCost, rp } from '../data/eras.js?v=v13';
import { pickRandomName } from '../data/names.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import {
  currentYear, getQuotaCount, bumpQuota, canParentsSupport,
  getParents, applyStatDelta, buildParentRefusal, isGoodPersonality,
  checkRepeatInteractionAnger, isBothAdults, isInPrison, reconcileSharedNpcs
} from './rules.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { addIncome, spendMoney, spendLiquidMoney } from './finance-engine.js?v=v13';
import { hasSim, getSimMeta, checkSkckEligibility } from './license-engine.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';
import { createAvatar } from './state.js?v=v13';
import { getActiveTraitEffects } from './causal-engine.js?v=v13';
import { ensureWeeklySchedule } from './schedule-engine.js?v=v13';
import { getCrossSectionModifiers } from './systemic-logic.js?v=v13';
import { takeLoanProduct, payLoanInstallment, createInstallmentLoan, canApproveOfficialCredit, ensureCreditState } from './credit-pinjol-engine.js?v=v13';
import { getSlikMeta } from '../data/assets-shop-data.js?v=v13';
import { isDoxxedActive, isFormalJobForBpjsTk, registerNpwpCoretax, claimJhtBalance } from './wni-adult-engine.js?v=v13';
import { performRoleRelAction } from './relationship-engine.js?v=v13';
import {
  ABROAD_JOBS, getAbroadEconomyProfile, checkAbroadLanguageReq, pickInternationalName
} from '../data/abroad-jobs-data.js?v=v13';
import {
  ensureAbroadEduFields, isCharacterAbroad, applyLpdpPermitOrExemption, setActiveVisa
} from './abroad-engine.js?v=v13';
import { getCountryRule } from '../data/visa-rules-data.js?v=v13';

const EDU_RANK = {
  'Belum Ada': 0, 'SD': 1, 'SD/MI': 1, 'SMP': 2, 'SMP/MTs': 2,
  'SMA': 3, 'SMK': 3, 'SMA/MA': 3, 'D3': 3.5, 'S1': 4, 'Kedinasan': 4, 'Profesi': 5, 'S2': 5, 'S3': 6
};

export function getEduRank(label) {
  if (!label) return 0;
  if (EDU_RANK[label] !== undefined) return EDU_RANK[label];
  const s = String(label);
  if (s.includes('S3') || s.includes('Doktor') || s.includes('Ph.D')) return 6;
  if (s.includes('S2') || s.includes('Magister') || s.includes('Master')) return 5;
  if (s.includes('Profesi')) return 5;
  if (s.includes('S1') || s.includes('Kedinasan') || s.includes('Sarjana')) return 4;
  if (s.includes('D3') || s.includes('Diploma')) return 3.5;
  if (s.includes('SMA') || s.includes('SMK') || s.includes('MA')) return 3;
  if (s.includes('SMP') || s.includes('MTs')) return 2;
  if (s.includes('SD') || s.includes('MI')) return 1;
  return 0;
}

export function pickHigherEduLevel(currentLevel, candidateLevel) {
  return getEduRank(candidateLevel) >= getEduRank(currentLevel) ? candidateLevel : currentLevel;
}

export function hasS1OrHigher(state) {
  const ijazah = state?.edu?.ijazahTertinggi || '';
  if (getEduRank(ijazah) >= 4) return true;
  const list = state?.edu?.ijazahList || [];
  return list.some((x) => getEduRank(x) >= 4);
}

export function hasEduLevel(state, req) {
  if (!req) return true;
  const cur = getEduRank(state?.edu?.ijazahTertinggi);
  const need = getEduRank(req);
  return cur >= need;
}

export function getCareerStatusLabel(state) {
  if (state.char.age < 12) return 'Terkunci (<12 th)';
  if (state.career.retired) return 'Pensiunan';
  if (state.career.isAsn) return state.career.asnProbation ? 'CPNS (Percobaan 80%)' : `ASN (${state.career.isAsn.toUpperCase()})`;
  if (state.career.isMil) return `Dinas ${state.career.isMil}`;
  if (state.career.isPolitik) return 'Pejabat Publik';
  if (state.career.jobId) return 'Karyawan Penuh';
  if (state.career.businesses?.length) return 'Pengusaha UMKM';
  if (state.career.partTime) return 'Paruh Waktu';
  return state.char.age < 18 ? 'Pelajar' : 'Pencari Kerja';
}

export function generateCoworkers(state, companyName, isMil = false, opts = {}) {
  const rng = getRng(state);
  const year = currentYear(state);
  const useIntl = Boolean(opts.isAbroadJob || isCharacterAbroad(state));
  const country = opts.country || state.char?.country || '';
  const roles = isMil
    ? [
      { role: 'Atasan', job: 'Komandan Satuan', isBoss: true },
      { role: 'Senior', job: 'Perwira Senior' },
      { role: 'Sejawat', job: 'Rekan Regu' },
      { role: 'Sejawat', job: 'Rekan Regu' },
      { role: 'Junior', job: 'Anggota Muda' }
    ]
    : useIntl
      ? [
        { role: 'Atasan', job: 'Team Lead / Manager', isBoss: true },
        { role: 'Senior', job: 'Senior Specialist' },
        { role: 'Sejawat', job: 'Colleague' },
        { role: 'Sejawat', job: 'Colleague' },
        { role: 'Junior', job: 'Junior Associate' },
        { role: 'Admin/OB', job: 'Operations Coordinator' }
      ]
      : [
        { role: 'Atasan', job: 'Kepala Divisi / Bos', isBoss: true },
        { role: 'Senior', job: 'Senior Spesialis' },
        { role: 'Sejawat', job: 'Rekan Satu Tim' },
        { role: 'Sejawat', job: 'Rekan Satu Tim' },
        { role: 'Junior', job: 'Staf Junior' },
        { role: 'Admin/OB', job: 'Admin / Operasional' }
      ];

  return roles.map((r, i) => {
    const g = rng.chance(0.5) ? 'L' : 'P';
    const age = r.isBoss ? rng.int(34, 54) : r.role === 'Senior' ? rng.int(29, 46) : rng.int(21, 35);
    return {
      id: `cw_${Date.now()}_${i}_${rng.int(10, 99)}`,
      name: useIntl ? pickInternationalName(rng, g, country) : pickRandomName(rng, g, year - age),
      gender: g,
      role: r.role,
      group: 'coworkers',
      inRelasi: false,
      job: r.job,
      company: companyName,
      isBoss: Boolean(r.isBoss),
      age,
      alive: true,
      trait: rng.pick(COWORKER_TRAITS),
      professionalism: rng.int(40, 96),
      craziness: rng.int(10, 80),
      closeness: r.isBoss ? rng.int(48, 68) : rng.int(42, 72),
      trust: rng.int(45, 70),
      respect: rng.int(45, 72),
      utangBudi: 0,
      stress: rng.int(20, 60),
      avatar: createAvatar(rng, g),
      memories: []
    };
  });
}

export function getAvailableJobsForState(state) {
  if (isCharacterAbroad(state)) return ABROAD_JOBS;
  return [...ADULT_JOBS, ...STATE_TRACKS];
}

function getAllFullJobs() {
  return [...ADULT_JOBS, ...STATE_TRACKS, ...ABROAD_JOBS];
}

// Validate job eligibility & return interview modal before hiring!
export function initiateJobApplication(state, jobId) {
  ensureAbroadEduFields(state);
  const year = currentYear(state);
  const age = state.char.age;

  if (age < 18) return { ok: false, msg: 'Lowongan penuh waktu & jalur negara baru terbuka usia 18+ tahun.' };
  if (isInPrison(state)) return { ok: false, msg: 'Sedang menjalani masa tahanan.' };
  if ((state.quotas.jobApply || 0) >= 3) return { ok: false, msg: 'Batas maksimal 3 lamaran kerja per tahun sudah habis.' };

  const job = getAllFullJobs().find((j) => j.id === jobId);
  if (!job) return { ok: false, msg: 'Lowongan tidak ditemukan.' };
  const inIndonesia = !isCharacterAbroad(state);
  if (inIndonesia && !state.char.licenses?.ktp) {
    return { ok: false, msg: 'Wajib memiliki KTP terlebih dahulu untuk melamar pekerjaan apa pun (urus di Aktivitas → Lisensi).' };
  }
  if (!inIndonesia && !job.isAbroadJob) {
    return { ok: false, msg: 'Lowongan kerja domestik Indonesia hanya tersedia selama berdomisili di Indonesia.' };
  }
  if (inIndonesia && job.isAbroadJob && !job.isRemote) {
    return { ok: false, msg: 'Lowongan luar negeri ini hanya tersedia saat berdomisili di luar negeri.' };
  }
  if (job.isAbroadJob && !inIndonesia) {
    const langRes = checkAbroadLanguageReq(state, job);
    if (!langRes.ok) return { ok: false, msg: langRes.missingLabel };
    const visa = state.char.visa;
    const rule = getCountryRule(state.char.country);
    // Lock #3: Blokir kerja/sponsor AS selama kewajiban pulang J-1 (homeResidency2Y) belum lunas
    if (!job.isRemote && rule?.id === 'us' && visa?.homeResidency2Y) {
      return {
        ok: false,
        msg: `Ditolak: visa J-1 Fulbright mewajibkan pulang & menetap di Indonesia (${visa.homeResidencyYearsLeft || 2} th tersisa) sebelum bekerja di AS.`
      };
    }
    if (!job.isRemote && visa?.category === 'student' && !job.partTimeAllowed) {
      // Tetap izinkan melamar jika siap lulus / sponsor, tetapi beri batasan bila negara melarang kerja penuh saat kuliah
    }
    if (!job.isRemote && (visa?.violationCount || 0) >= 4) {
      return {
        ok: false,
        msg: `Ditolak imigrasi: catatan pelanggaran visa terlalu banyak (${visa.violationCount}×).`
      };
    }
  }
  if (job.isAbroadJob && job.minIntel && (state.char.stats?.kecerdasan || 0) < job.minIntel) {
    return { ok: false, msg: `Membutuhkan Kecerdasan minimal ${job.minIntel}.` };
  }
  if (state.career.blacklist?.includes(job.id)) {
    return { ok: false, msg: `Ditolak otomatis: namamu masuk Daftar Hitam di ${job.company || job.title}.` };
  }
  const isAsnBumnJob = Boolean(
    job.isAsn || job.sector === 'asn' || job.sector === 'bumn'
    || job.cat === 'asn' || job.cat === 'bumn'
    || /\b(ASN|PNS|CPNS|PPPK|BUMN)\b/i.test(`${job.title || ''} ${job.company || ''} ${job.sector || ''}`)
  );
  if (isAsnBumnJob && state.career.blacklist?.includes('asn_bumn')) {
    return { ok: false, msg: 'Ditolak otomatis: namamu masuk daftar hitam ASN/BUMN akibat pelanggaran ikatan dinas.' };
  }
  const isStateUniformJob = Boolean(job.isAsn || job.isMil);
  if (state.career.retired && isStateUniformJob) {
    return { ok: false, msg: 'Pensiunan PNS tidak dapat mendaftar ulang formasi ASN/CPNS/PPPK/TNI/Polri. Pilih sektor swasta, UMKM, konsultan, atau freelance.' };
  }
  const effectiveMaxAge = job.maxAge ?? (state.career.retired && !isStateUniformJob ? 70 : null);
  if (job.minYear && year < job.minYear) return { ok: false, msg: `Baru tersedia mulai era ${job.minYear}.` };
  if (job.minAge && age < job.minAge) return { ok: false, msg: `Usia minimal ${job.minAge} tahun.` };
  if (effectiveMaxAge && age > effectiveMaxAge) return { ok: false, msg: `Batas usia maksimal ${effectiveMaxAge} tahun.` };
  if (job.reqEdu && !hasEduLevel(state, job.reqEdu)) return { ok: false, msg: `Syarat ijazah minimal ${job.reqEdu}.` };
  if (job.reqCert && !state.career.certifications?.includes(job.reqCert)) {
    const certObj = CERTIFICATIONS.find((c) => c.id === job.reqCert);
    return { ok: false, msg: `Wajib memiliki ${certObj?.name || job.reqCert} (ambil di menu Pelatihan/Sertifikasi).` };
  }
  if (job.skckClean) {
    if (!state.char.skckClean) return { ok: false, msg: 'Ditolak karena catatan SKCK tidak bersih.' };
    if (year >= 2024) {
      const skckElig = checkSkckEligibility(state);
      if (!skckElig.ok) return { ok: false, msg: skckElig.reason };
    }
  }
  if (job.reqSim && !hasSim(state, job.reqSim)) return { ok: false, msg: `Wajib memiliki ${getSimMeta(job.reqSim)?.label || 'SIM ' + job.reqSim} untuk pekerjaan ini.` };
  if (job.reqSimC && !hasSim(state, 'C')) return { ok: false, msg: 'Wajib memiliki SIM C.' };
  if (job.reqMotor && !state.finance.vehicles.some((v) => v.type === 'motor')) return { ok: false, msg: 'Wajib memiliki sepeda motor.' };
  if (job.minAtlet && state.char.hidden.atletisme < job.minAtlet) return { ok: false, msg: `Tes fisik membutuhkan Atletisme minimal ${job.minAtlet}%.` };
  if (job.minRepKampung && state.char.reputation.kampung < job.minRepKampung) return { ok: false, msg: `Butuh Reputasi Kampung minimal ${job.minRepKampung}%.` };
  if (job.modal) {
    const modCost = eraCost(job.modal, year);
    if (state.finance.cash < modCost) return { ok: false, msg: `Kas tidak cukup untuk dana kampanye (butuh ${rp(modCost)}, kurang ${rp(modCost - state.finance.cash)}).` };
  }

  const rng = getRng(state);
  const q = rng.pick(INTERVIEW_QUESTIONS);
  return { ok: true, openModal: 'job_interview', jobId: job.id, question: q };
}

export function finalizeJobApplication(state, jobId, answeredWell) {
  const job = getAllFullJobs().find((j) => j.id === jobId);
  if (!job) return { ok: false, msg: 'Lowongan tidak valid.' };
  const year = currentYear(state);
  const rng = getRng(state);
  state.quotas.jobApply = (state.quotas.jobApply || 0) + 1;

  const cityForChance = getCity(state.char.cityId);
  const traitFx = getActiveTraitEffects(state);
  const sysMods = getCrossSectionModifiers(state);
  let chance = (answeredWell ? 0.66 : 0.28)
    + (state.char.stats.kecerdasan - 50) * 0.005
    + (state.char.hidden.disiplin - 50) * 0.003
    + ((cityForChance?.jobBonus || 0) + traitFx.jobBonus + sysMods.jobNetworkBonus) * 0.01;
  if (state.edu.institusi?.tier === 1) chance += 0.14;
  if (job.bonusMajor && state.edu.majorId === job.bonusMajor) chance += 0.16;
  if (state.edu.riwayatEkskul?.includes('asn_korporat') && (job.isAsn || job.sector === 'korporat')) chance += 0.12;
  if (state.edu.riwayatEkskul?.includes('it_startup') && job.id === 'swe') chance += 0.12;
  if (state.edu.riwayatEkskul?.includes('atlet_tni') && job.isMil) chance += 0.14;

  let jalurAlmamater = false;
  if (state.edu.kaderisasiAlumni?.aktif && rng.chance(0.24)) {
    chance = 0.96;
    jalurAlmamater = true;
  }
  const slikCol = state.finance?.slikCol || 1;
  const slikSensitive = job.sector === 'bank' || job.sector === 'korporat' || Boolean(job.isAsn);
  let slikPenaltyApplied = false;
  if (slikSensitive && slikCol >= 4) {
    chance -= 0.36;
    slikPenaltyApplied = true;
  }
  let doxPenaltyApplied = false;
  if (slikSensitive && isDoxxedActive(state)) {
    chance -= 0.25;
    applyStatDelta(state, { repSekolah: -3 });
    doxPenaltyApplied = true;
  }
  if (state.finance?.vipPerks?.includes('vip_golf') && (job.sector === 'korporat' || job.sector === 'bank')) {
    chance += 0.08;
  }
  const langs = state.char.languages || {};
  if ((langs.inggris || 0) >= 60 && ['korporat', 'bank', 'tech', 'medis'].includes(job.sector || job.cat)) {
    chance += 0.07;
  }
  if (Math.max(langs.jepang || 0, langs.korea || 0, langs.mandarin || 0) >= 50 && ['korporat', 'tech', 'industri'].includes(job.sector || job.cat)) {
    chance += 0.05;
  }
  if (!job.isAbroadJob) {
    if ((state.char.foreignWorkYears || 0) > 0) chance += 0.08;
    if ((state.char.traits || []).includes('Wawasan Global')) chance += 0.06;
  }
  if (job.isAsn === 'cpns' || job.isMil) chance -= 0.1;

  if (!rng.chance(clamp(chance * 100, 6, 96) / 100)) {
    applyStatDelta(state, { kebahagiaan: -4, stres: 4 });
    const slikNote = slikPenaltyApplied ? ` (BI Checking / SLIK OJK ${getSlikMeta(slikCol).label} sangat memberatkan seleksi)` : '';
    const doxNote = doxPenaltyApplied ? ' (Jejak digital teror sebar data pinjol ilegal masih membayangi reputasimu)' : '';
    addLog(state, `Aku mengikuti wawancara posisi ${job.title}, tetapi belum lolos seleksi kali ini.${slikNote}${doxNote}`, { tone: 'warn' });
    return {
      ok: false,
      resultCard: {
        title: 'Lamaran Belum Lolos',
        body: `Instansi/perusahaan belum bisa menerimamu untuk posisi ${job.title} kali ini.${slikNote}${doxNote}`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  if (job.modal) {
    const spMod = spendMoney(state, 'Lainnya', `Dana kampanye ${job.title}`, eraCost(job.modal, year), { mandatory: false });
    if (!spMod.ok) return spMod;
  }

  const inIndonesia = !isCharacterAbroad(state);
  const econ = job.isAbroadJob ? getAbroadEconomyProfile(inIndonesia ? 'DEFAULT' : state.char.country) : null;
  const city = getCity(state.char.cityId);
  const cityMult = Math.max(0.85, (city.umk / 3000000) * 0.88);
  const baseSal = job.isAbroadJob
    ? eraCost(job.salary * (econ?.salaryMult || 2.0), year)
    : eraCost(job.salary * cityMult, year);
  const isCpns = job.isAsn === 'cpns';
  const finalSal = isCpns ? Math.round(baseSal * 0.8) : baseSal;
  const startTitle = job.ladder ? job.ladder[0] : job.title;
  const compName = job.company || (job.isAsn ? 'Pemerintah Daerah' : job.isMil ? `Markas ${job.isMil}` : 'Instansi Publik');

  const hasS1Now = hasS1OrHigher(state);
  if (state.career.jobId) {
    state.career.history.push({ title: state.career.title, company: state.career.company, years: state.career.years, postS1: hasS1Now });
  }

  state.career = {
    ...state.career,
    jobId: job.id,
    title: startTitle,
    company: compName,
    sector: job.sector || job.cat,
    cat: job.cat || job.sector,
    levelIndex: 0,
    ladder: job.ladder || [startTitle],
    promoRules: job.promoRules || [],
    quizCat: job.quizCat || 'korporat',
    salary: finalSal,
    years: 0,
    yearsInLevel: 0,
    performance: 70,
    isAsn: job.isAsn || null,
    asnProbation: isCpns,
    golongan: isCpns ? 'III/a' : null,
    bup: job.bup || (job.id === 'dosen' ? 65 : 58),
    contractLeft: job.isAsn === 'pppk' ? 5 : 0,
    isMil: job.isMil || null,
    isPolitik: Boolean(job.isPolitik),
    isAbroadJob: Boolean(job.isAbroadJob),
    abroadCountry: job.isAbroadJob ? (inIndonesia ? 'Global (Remote)' : state.char.country) : null,
    isRemote: Boolean(job.isRemote),
    lpdpExemptEligible: Boolean(job.lpdpExemptEligible),
    fameAtTop: Boolean(job.fameAtTop),
    reqMotor: Boolean(job.reqMotor),
    coworkers: generateCoworkers(state, compName, Boolean(job.isMil), {
      isAbroadJob: Boolean(job.isAbroadJob),
      country: state.char.country
    }),
    spKantor: 0,
    firedLastJob: null,
    retired: false
  };
  let visaUpgradeNote = '';
  if (job.isAbroadJob && !inIndonesia && !job.isRemote && state.char.visaStatus !== 'pr' && state.char.visa?.category !== 'pr') {
    const rule = getCountryRule(state.char.country);
    const curVisa = state.char.visa || {};
    const isUsOpt = rule?.id === 'us' && curVisa.category === 'post_study_open';
    const isWhvLayanan = rule?.id === 'au' && curVisa.category === 'whv' && job.abroadGroup === 'layanan';

    if (isUsOpt) {
      // Lock #2: Tetap bekerja & menerima gaji selama OPT aktif; H-1B dicoba terpisah maks 1x/th!
      visaUpgradeNote = ` Kamu bekerja menggunakan ${curVisa.label || 'OPT'} (${curVisa.yearsLeft} th tersisa). Ikuti lotre H-1B (maks 1×/th) di Tab Karir untuk beralih ke sponsor tetap.`;
    } else if (isWhvLayanan) {
      visaUpgradeNote = ` Kamu bekerja dengan WHV 462 di sektor layanan — memenuhi syarat perpanjangan WHV +1 th.`;
    } else if (rule?.id === 'us' && curVisa.category !== 'work_sponsored') {
      const lotRes = enterH1bLottery(state, compName, { silentIfAlreadyTried: true, skipLog: true });
      if (lotRes.won) {
        visaUpgradeNote = ` Lotre H-1B TEMBUS! Status visamu naik menjadi H-1B (${compName}).`;
      } else {
        visaUpgradeNote = ` ${lotRes.msg}`;
      }
    } else {
      const vioPenalty = Math.min(0.45, (curVisa.violationCount || 0) * 0.12);
      const sponsorOk = vioPenalty === 0 || rng.chance(Math.max(0.2, 1 - vioPenalty));
      if (sponsorOk) {
        setActiveVisa(state, {
          code: rule?.workVisaCode || 'Work Visa',
          label: `Visa Kerja ${rule?.workVisaCode || state.char.country}`,
          archetype: rule?.visaArchetype || 'open_post_study',
          category: 'work_sponsored',
          country: rule?.name || state.char.country,
          yearsLeft: 0,
          sponsorCompany: compName,
          taxRate: rule?.taxRate ?? 0.2,
          prAllowed: rule?.prAllowed ?? true,
          partTimeOnly: false
        });
        visaUpgradeNote = ` Status visamu resmi naik menjadi ${state.char.visa.code} (sponsor: ${compName}) di ${state.char.country}.`;
      } else {
        visaUpgradeNote = ` Sponsor visa tertahan akibat riwayat pelanggaran visa (${curVisa.violationCount}×).`;
      }
    }
  }
  let lpdpNote = '';
  if (
    job.lpdpExemptEligible
    && ['lpdp_wajib_pulang_2n', 'lpdp_wajib_pulang_2n1'].includes(state.edu?.bondRule)
    && ['active', 'pending', 'permit'].includes(state.edu?.bondStatus)
  ) {
    const exRes = applyLpdpPermitOrExemption(state, 'exemption', { org: job.exemptOrg });
    if (exRes.ok) lpdpNote = ` Ikatan dinas LPDP otomatis mendapat pengecualian resmi (${exRes.org}).`;
  }
  if (inIndonesia && isFormalJobForBpjsTk(state.career)) {
    state.char.bpjsStatus = 'ppu';
    if (!state.char.licenses?.npwp && state.char.licenses?.ktp) {
      registerNpwpCoretax(state);
    }
  }
  reconcileSharedNpcs(state);
  ensureWeeklySchedule(state);
  setStage(state, 'kantor', 'work', startTitle);
  const almaTxt = jalurAlmamater ? ` Berkat jaringan ${state.edu.kaderisasiAlumni.nama} (Jalur Almamater), prosesku jauh lebih mulus.` : '';
  const netParts = [];
  if (sysMods.closeAdultFriends > 0) netParts.push(`referensi ${sysMods.closeAdultFriends} teman akrab`);
  if (sysMods.sideJobYears > 0) netParts.push(`pengalaman kerja sampingan ${sysMods.sideJobYears} th`);
  if (!job.isAbroadJob && (state.char.foreignWorkYears || 0) > 0) netParts.push(`pengalaman kerja LN ${state.char.foreignWorkYears} th`);
  const netTxt = netParts.length ? ` (${netParts.join(' & ')} ikut membantu lamaranku).` : '';
  addLog(state, `Diterima kerja! Aku resmi menjabat sebagai ${startTitle} di ${compName} (${rp(finalSal)}/bln).${visaUpgradeNote}${lpdpNote}${almaTxt}${netTxt}`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: 'Selamat, Kamu Diterima!',
      body: `Resmi bergabung sebagai ${startTitle} di ${compName} dengan gaji ${rp(finalSal)}/bulan.${visaUpgradeNote}${lpdpNote}${almaTxt}${netTxt}`,
      barLabel: 'Performa Awal',
      barValue: 70
    }
  };
}

// Lock #2: Lotre H-1B Amerika Serikat (maks 1× per tahun, OPT tetap bisa bekerja walau gagal)
export function enterH1bLottery(state, companyName = null, opts = {}) {
  ensureAbroadEduFields(state);
  const rule = getCountryRule(state.char.country);
  if (!rule || rule.id !== 'us') {
    return { ok: false, won: false, msg: 'Lotre H-1B hanya berlaku untuk pekerja di Amerika Serikat.' };
  }
  const visa = state.char.visa || {};
  if (visa.homeResidency2Y) {
    return { ok: false, won: false, msg: `Diblokir kewajiban pulang J-1 (${visa.homeResidencyYearsLeft || 2} th tersisa di Indonesia).` };
  }
  if (visa.category === 'work_sponsored' || visa.category === 'pr') {
    return { ok: false, won: false, msg: 'Kamu sudah memegang H-1B / Permanent Resident.' };
  }
  if (!state.quotas) state.quotas = {};
  if ((state.quotas.h1bLottery || 0) >= 1) {
    return {
      ok: false,
      won: false,
      alreadyTried: true,
      msg: 'Kuota lotre H-1B tahun ini sudah terpakai (maks 1×/tahun). Coba lagi tahun depan.'
    };
  }
  state.quotas.h1bLottery = 1;
  const rng = getRng(state);
  const vioPenalty = Math.min(0.22, (visa.violationCount || 0) * 0.08);
  const winChance = opts.forceWin ? 1 : (opts.forceLose ? 0 : Math.max(0.1, 0.32 - vioPenalty));
  const won = rng.chance(winChance);
  const sponsor = companyName || state.career?.company || 'US Sponsor Corp';

  if (won) {
    setActiveVisa(state, {
      code: 'H-1B',
      label: `H-1B (${sponsor})`,
      archetype: 'stem_lottery',
      category: 'work_sponsored',
      country: 'Amerika Serikat',
      yearsLeft: 0,
      sponsorCompany: sponsor,
      taxRate: rule.taxRate,
      prAllowed: true,
      partTimeOnly: false
    });
    if (!opts.skipLog) {
      addLog(state, `Kabar luar biasa! Aku LOLOS lotre H-1B Amerika Serikat bersama sponsor ${sponsor}!`, { tone: 'good' });
    }
    return { ok: true, won: true, msg: `LOLOS lotre H-1B! Sponsor: ${sponsor}.` };
  }
  if (!opts.skipLog) {
    const optNote = visa.category === 'post_study_open'
      ? `Tenang, kamu tetap boleh bekerja & menerima gaji selama OPT (${visa.yearsLeft} th tersisa) lalu mencoba lagi tahun depan.`
      : 'Coba lagi pada periode lotre tahun depan.';
    addLog(state, `Belum beruntung di lotre H-1B tahun ini. ${optNote}`, { tone: 'warn' });
  }
  return {
    ok: true,
    won: false,
    msg: visa.category === 'post_study_open'
      ? `Belum lolos lotre H-1B tahun ini. Kamu tetap bisa bekerja selama OPT (${visa.yearsLeft} th tersisa) dan mencoba lagi tahun depan.`
      : 'Belum lolos lotre H-1B tahun ini (maks 1×/th).'
  };
}

// Legacy alias kept for compatibility
export function applyJob(state, jobId) {
  if (state.char.age >= 12 && state.char.age < 18) return applyPartTimeJob(state, jobId);
  return initiateJobApplication(state, jobId);
}

// ===== KERJA SAMPINGAN (BULANAN, MASUK JADWAL) & FREELANCER (PER JAM / PROYEK) =====
export function applyPartTimeJob(state, ptId) {
  const age = state.char.age;
  const year = currentYear(state);
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa bekerja saat menjalani masa tahanan.' };
  if (age < 12) return { ok: false, msg: 'Kerja sampingan bulanan baru terbuka mulai SMP (usia 12+ tahun).' };
  if (age >= 17 && !state.char.licenses?.ktp) return { ok: false, msg: 'Wajib punya KTP untuk bekerja mulai umur 17 tahun (urus di Aktivitas → Lisensi).' };
  const job = TEEN_JOBS.find((j) => j.id === ptId);
  if (!job) return { ok: false, msg: 'Kerja sampingan tidak ditemukan.' };
  if (job.minYear && year < job.minYear) return { ok: false, msg: `Baru tersedia era ${job.minYear}+.` };
  if (job.maxYear && year > job.maxYear) return { ok: false, msg: 'Sudah tidak relevan di era ini.' };
  if (job.studentOnly && state.edu.statusAktif !== 'aktif_kuliah') return { ok: false, msg: 'Khusus mahasiswa aktif.' };
  if (age < job.minAge) return { ok: false, msg: `Minimal usia ${job.minAge} tahun untuk pekerjaan ini.` };
  if (job.minIntel && state.char.stats.kecerdasan < job.minIntel) return { ok: false, msg: `Butuh Kecerdasan minimal ${job.minIntel}.` };
  const sal = eraCost(job.salary, year);
  const weeklyHours = job.weeklyHours || Math.round((job.hours || 2) * 7);
  state.career.partTime = {
    id: job.id,
    title: job.title,
    salary: sal,
    hours: job.hours || 2,
    weeklyHours,
    studentOnly: Boolean(job.studentOnly)
  };
  ensureWeeklySchedule(state);
  setStage(state, 'angkringan_malam', 'work', job.title);
  addLog(
    state,
    `Aku mengambil kerja sampingan bulanan: ${job.title} (${rp(sal)}/bln). Jadwal mingguanku otomatis terpotong ${weeklyHours} jam/minggu.`,
    { tone: 'good', originSummary: 'Komitmen kerja sampingan bulanan masuk Jadwal Mingguan' }
  );
  return {
    ok: true,
    resultCard: {
      title: 'Kerja Sampingan Aktif!',
      body: `Kamu mulai kerja sampingan bulanan sebagai ${job.title} (${rp(sal)}/bln · ${weeklyHours} jam/mgg otomatis masuk jadwal).`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

export function quitPartTimeJob(state) {
  if (!state.career.partTime) return { ok: false, msg: 'Tidak punya kerja sampingan aktif.' };
  const old = state.career.partTime.title;
  const freed = state.career.partTime.weeklyHours || Math.round((state.career.partTime.hours || 2) * 7);
  state.career.partTime = null;
  ensureWeeklySchedule(state);
  addLog(state, `Aku berhenti dari kerja sampingan (${old}). Waktu luang mingguanku bertambah +${freed} jam/minggu.`);
  return { ok: true, resultCard: { title: 'Berhenti Kerja Sampingan', body: `Kamu keluar dari ${old}. ${freed} jam/minggu kini bebas kembali di jadwal.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
}

export function runFreelanceGig(state, gigId, rateMult = 1.0, hours = null) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengambil order freelancer saat menjalani masa tahanan.' };
  if (state.char.age < 12) return { ok: false, msg: 'Freelancer terbuka mulai SMP (usia 12+).' };
  if (state.char.age >= 17 && !state.char.licenses?.ktp) return { ok: false, msg: 'Wajib punya KTP untuk bekerja mulai umur 17 tahun.' };
  if ((state.quotas.freelance || 0) >= 8) return { ok: false, msg: 'Batas 8 order freelancer per tahun sudah penuh.' };
  const gig = FREELANCE_GIGS.find((g) => g.id === gigId);
  if (!gig) return { ok: false, msg: 'Order freelancer tidak ditemukan.' };
  const year = currentYear(state);
  if (state.char.age < gig.minAge) return { ok: false, msg: `Minimal usia ${gig.minAge} tahun untuk order ini.` };
  if (gig.minYear && year < gig.minYear) return { ok: false, msg: `Baru tersedia mulai era ${gig.minYear}+.` };

  state.quotas.freelance = (state.quotas.freelance || 0) + 1;
  const rng = getRng(state);
  const mult = Number(rateMult) || 1.0;
  const acceptProb = mult <= 0.85 ? 0.94 : mult <= 1.05 ? 0.82 : mult <= 1.35 ? 0.58 : 0.34;
  const dur = gig.hourly
    ? clamp(Math.round(Number(hours) || gig.defaultHours || 2), gig.minHours || 1, gig.maxHours || 6)
    : 1;
  const unitPay = eraCost(Math.round(gig.basePay * mult), year);
  const pay = gig.hourly ? unitPay * dur : unitPay;

  // Semakin banyak order lepas / padat kegiatan -> stres makin naik (tidak mengunci jadwal mingguan)
  const busyExtraStress = (state.quotas.freelance >= 4 ? 3 : 0) + (state.career.partTime ? 2 : 0) + (state.career.jobId ? 3 : 0) + (dur >= 5 ? 2 : 0);

  if (!rng.chance(acceptProb)) {
    applyStatDelta(state, { stres: 2 + Math.floor(busyExtraStress / 2) });
    const rateDesc = gig.hourly ? `${rp(unitPay)}/jam` : rp(pay);
    addLog(state, `Belum ada klien yang mengambil tawaran freelancer ${gig.title} karena tarif (${rateDesc}) dianggap terlalu mahal.`, { tone: 'warn' });
    return {
      ok: true,
      resultCard: {
        title: 'Tawaran Belum Laku',
        body: `Klien memilih tarif lebih murah dibanding tawaranku (${rateDesc}).`,
        barLabel: 'Stres',
        barValue: state.char.hidden.stres
      }
    };
  }
  addIncome(state, 'Gaji', `Freelancer: ${gig.title}`, pay);
  applyStatDelta(state, { stres: 3 + busyExtraStress, kebahagiaan: 2 });
  const detailTxt = gig.hourly ? `${dur} jam × ${rp(unitPay)}/jam = ${rp(pay)}` : rp(pay);
  addLog(state, `Order freelancer ${gig.title} selesai (${detailTxt}) tanpa mengikat jadwal mingguan.`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: 'Order Freelancer Selesai!',
      body: `Kamu menuntaskan ${gig.title} dan dibayar tunai ${detailTxt}.`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

// ===== 2-STAGE PROMOTION SYSTEM (Hard Reqs + 3-Question Professional Mini-Game!) =====
export function initiatePromotion(state) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengajukan promosi saat menjalani masa tahanan.' };
  const c = state.career;
  if (!c.jobId) return { ok: false, msg: 'Kamu belum memiliki pekerjaan tetap.' };
  if ((state.quotas.promo || 0) >= 1) return { ok: false, msg: 'Evaluasi promosi hanya bisa diajukan 1× per tahun.' };
  if (c.asnProbation) return { ok: false, msg: 'Selesaikan dulu masa percobaan CPNS (1 tahun) sebelum mengajukan promosi.' };

  const nextIdx = (c.levelIndex || 0) + 1;
  const hasNextLevel = Array.isArray(c.ladder) && nextIdx < c.ladder.length;
  const rule = (c.promoRules && c.promoRules[c.levelIndex]) || { minYears: 2 };
  const boss = c.coworkers?.find((x) => x.isBoss);

  // Tahap 1: Cek Syarat Nyata
  if ((c.yearsInLevel || 0) < (rule.minYears || 2)) {
    return { ok: false, msg: `Belum cukup masa kerja di jabatan ini (baru ${c.yearsInLevel || 0} th, butuh minimal ${rule.minYears || 2} th).` };
  }
  if ((c.performance || 0) < 75) {
    return { ok: false, msg: `Performa kerja minimal 75% untuk mengajukan promosi (saat ini ${c.performance}%).` };
  }
  if (boss && boss.closeness < 55) {
    return { ok: false, msg: `Hubungan dengan atasan (${boss.name}) minimal 55% (saat ini ${boss.closeness}%).` };
  }
  if (hasNextLevel && rule.reqEdu && !hasEduLevel(state, rule.reqEdu)) {
    return { ok: false, msg: rule.reqHint || `Untuk naik ke ${c.ladder[nextIdx]}, kamu harus lulus ${rule.reqEdu} terlebih dahulu di Tab Sekolah.` };
  }
  if (hasNextLevel && rule.reqCert && !c.certifications?.includes(rule.reqCert)) {
    const certObj = CERTIFICATIONS.find((x) => x.id === rule.reqCert);
    return { ok: false, msg: rule.reqHint || `Untuk naik ke ${c.ladder[nextIdx]}, wajib memiliki ${certObj?.name || rule.reqCert} di menu Pelatihan & Sertifikasi.` };
  }

  // Tahap 2: Siapkan 3 Soal Profesi Khusus Sektor!
  const rng = getRng(state);
  const bank = [...(PROMO_QUIZ_BANK[c.quizCat] || PROMO_QUIZ_BANK.korporat)];
  const qs = [];
  while (qs.length < 3 && bank.length) {
    qs.push(bank.splice(rng.int(0, bank.length - 1), 1)[0]);
  }
  return {
    ok: true,
    openModal: 'promo_quiz',
    questions: qs,
    nextTitle: hasNextLevel ? c.ladder[nextIdx] : null
  };
}

export function resolvePromotionQuiz(state, correct) {
  const c = state.career;
  const boss = c.coworkers?.find((x) => x.isBoss);
  state.quotas.promo = 1;
  const nextIdx = (c.levelIndex || 0) + 1;
  const hasNextLevel = Array.isArray(c.ladder) && nextIdx < c.ladder.length;

  // 3/3 -> NAIK JABATAN + NAIK GAJI BESAR + BOS +12
  if (correct >= 3) {
    const raisePct = 0.25 + (nextIdx * 0.03);
    c.salary = Math.round(c.salary * (1 + Math.min(0.45, raisePct)));
    if (hasNextLevel) {
      c.levelIndex = nextIdx;
      c.title = c.ladder[nextIdx];
      c.yearsInLevel = 0;
    }
    c.performance = clamp(c.performance + 8, 70, 95);
    if (boss) {
      boss.closeness = clamp(boss.closeness + 12);
      boss.respect = clamp((boss.respect ?? 60) + 12);
      boss.memories.unshift(`Lulus sempurna uji promosi ke ${c.title} (${currentYear(state)})`);
    }
    applyStatDelta(state, { kebahagiaan: 12, repSekolah: 10 });
    if (c.fameAtTop && c.levelIndex >= c.ladder.length - 1) {
      applyStatDelta(state, { ketenaran: 35 });
    }
    setStage(state, 'kantor', 'happy', `Promosi: ${c.title}`);
    addLog(state, `Sempurna (3/3)! Aku resmi naik jabatan menjadi ${c.title} dengan gaji baru ${rp(c.salary)}/bulan!`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: hasNextLevel ? 'NAIK JABATAN! (3/3)' : 'APRESIASI PUNCAK! (3/3)',
        body: `Kamu menjawab sempurna! Jabatan barumu: ${c.title} dengan gaji ${rp(c.salary)}/bln.`,
        barLabel: 'Performa Kerja',
        barValue: c.performance
      }
    };
  }

  // 2/3 -> TIDAK NAIK JABATAN, TAPI NAIK GAJI 5-10% + BOS +4!
  if (correct === 2) {
    const inc = Math.round(c.salary * 0.08);
    c.salary += inc;
    if (boss) boss.closeness = clamp(boss.closeness + 4);
    applyStatDelta(state, { repSekolah: 3, kebahagiaan: 4 });
    addLog(state, `Hasil uji promosiku cukup baik (2/3). Bos berkata: "Belum waktunya promosi jabatan, tapi kinerjamu bagus—gajimu aku naikkan ${rp(inc)}/bulan tahun ini."`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Belum Naik Jabatan, Gaji Naik! (2/3)',
        body: `"Belum waktunya promosi, tapi kinerjamu bagus—gajimu aku naikkan ${rp(inc)}/bln tahun ini."`,
        barLabel: 'Hubungan Bos',
        barValue: boss ? boss.closeness : 70
      }
    };
  }

  // 1/3 -> GAGAL
  if (correct === 1) {
    if (boss) boss.closeness = clamp(boss.closeness - 2);
    applyStatDelta(state, { stres: 4 });
    addLog(state, 'Uji promosiku hanya benar 1/3. Atasan memintaku memperdalam materi profesi sebelum mengajukan lagi tahun depan.', { tone: 'warn' });
    return {
      ok: true,
      resultCard: {
        title: 'Promosi Ditolak (1/3)',
        body: 'Atasan memintamu belajar lebih banyak sebelum mencoba promosi tahun depan.',
        barLabel: 'Performa Kerja',
        barValue: c.performance
      }
    };
  }

  // 0/3 -> GAGAL TOTAL
  if (boss) boss.closeness = clamp(boss.closeness - 7);
  c.performance = clamp(c.performance - 10);
  applyStatDelta(state, { repSekolah: -5, stres: 8, kebahagiaan: -5 });
  addLog(state, 'Uji promosiku gagal total (0/3)! Performa dan penilaian atasan terhadapku menurun.', { tone: 'bad' });
  return {
    ok: true,
    resultCard: {
      title: 'Gagal Total (0/3)',
      body: 'Jawabanmu meleset semua. Atasan kecewa dan penilaian performamu menurun.',
      barLabel: 'Performa Kerja',
      barValue: c.performance
    }
  };
}

// ===== WORKPLACE ACTIONS & CERTIFICATIONS =====
export function workAction(state, type) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa melakukan aktivitas kantor saat menjalani masa tahanan.' };
  const c = state.career;
  if (!c.jobId) return { ok: false, msg: 'Belum memiliki pekerjaan.' };
  const rng = getRng(state);
  const inIndonesia = !state.char.country || state.char.country === 'Indonesia';
  const hasS1Now = (state.edu?.ijazahTertinggi || '').includes('S1') || (state.edu?.ijazahList || []).some((x) => x.includes('S1'));
  setStage(state, 'kantor', 'work', c.title);

  if (type === 'overtime') {
    if ((state.quotas.overtime || 0) >= 2) return { ok: false, msg: 'Batas kerja giat/lembur 2×/tahun sudah penuh.' };
    state.quotas.overtime = (state.quotas.overtime || 0) + 1;
    c.performance = clamp(c.performance + 10);
    const bonus = Math.round(c.salary * 0.25);
    addIncome(state, 'Gaji', `Uang lembur (${c.company})`, bonus);
    applyStatDelta(state, { stres: 8, kesehatan: -3, repSekolah: 4 });
    addLog(state, `Aku bekerja lembur menuntaskan target di ${c.company} (+${rp(bonus)}).`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Kerja Lembur Tuntas', body: `Performamu meningkat dan kamu menerima uang lembur ${rp(bonus)}.`, barLabel: 'Performa Kerja', barValue: c.performance } };
  }

  if (type === 'raise') {
    if ((state.quotas.raise || 0) >= 1) return { ok: false, msg: 'Maksimal 1× minta naik gaji per tahun.' };
    state.quotas.raise = 1;
    if (c.isAsn || c.isMil) return { ok: false, msg: 'Gaji ASN/TNI/Polri mengikuti kenaikan pangkat berkala & promosi golongan.' };
    if (c.performance >= 72 && rng.chance(0.62)) {
      const inc = Math.round(c.salary * 0.12);
      c.salary += inc;
      applyStatDelta(state, { kebahagiaan: 8 });
      addLog(state, `Atasan menyetujui permintaan kenaikan gajiku sebesar ${rp(inc)}/bulan!`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Kenaikan Gaji Disetujui!', body: `Gaji bulananku naik ${rp(inc)} menjadi ${rp(c.salary)}/bln.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    applyStatDelta(state, { stres: 4, repSekolah: -4 });
    addLog(state, 'Permohonan kenaikan gajiku ditolak manajemen karena performa dinilai belum mencolok.', { tone: 'warn' });
    return { ok: false, resultCard: { title: 'Permintaan Ditolak', body: 'Manajemen menolak kenaikan gaji dan reputasi kantormu sedikit turun.', barLabel: 'Reputasi Kantor', barValue: state.char.reputation.sekolahKantor } };
  }

  if (type === 'leave') {
    if (getQuotaCount(state.quotas.act, 'cuti_kantor') >= 1) return { ok: false, msg: 'Cuti tahunan sudah diambil tahun ini.' };
    bumpQuota(state.quotas.act, 'cuti_kantor');
    markActivityDone(state, 'leisure');
    applyStatDelta(state, { stres: -18, kebahagiaan: 10, kesehatan: 5 });
    addLog(state, 'Aku mengambil cuti tahunan untuk rehat penuh dari tekanan kantor.', { tone: 'good' });
    return { ok: true, resultCard: { title: 'Cuti Tahunan Segar!', body: 'Stres kerjamu turun drastis dan pikiran kembali jernih.', barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  if (type === 'retire') {
    if (state.char.age < 56 && c.years < 20) return { ok: false, msg: 'Pensiun dini/normal membutuhkan usia ≥ 56 th atau masa kerja ≥ 20 tahun.' };
    const pesangon = Math.round(c.salary * Math.max(4, Math.min(18, c.years)));
    const monthlyPen = Math.round(c.salary * (c.isAsn || c.isMil ? 0.6 : 0.4));
    addIncome(state, 'Gaji', `Pesangon pensiun (${c.title})`, pesangon);
    let jhtClaimed = 0;
    if ((state.finance?.jhtBalance || 0) > 0) {
      const jhtRes = claimJhtBalance(state, 'pensiun');
      if (jhtRes.ok) jhtClaimed = jhtRes.amount || 0;
    }
    c.history.push({ title: c.title, company: c.company, years: c.years, postS1: hasS1Now });
    c.retired = true;
    c.pension = monthlyPen;
    c.jobId = null;
    c.title = `Pensiunan ${c.title}`;
    c.salary = 0;
    c.coworkers = [];
    if (inIndonesia && state.char.bpjsStatus === 'ppu') {
      state.char.bpjsStatus = 'mandiri_aktif';
    }
    applyStatDelta(state, { kebahagiaan: 14, stres: -20 });
    const jhtTxt = jhtClaimed > 0 ? ` dan JHT BPJS TK cair ${rp(jhtClaimed)}` : '';
    addLog(state, `Aku resmi pensiun dengan pesangon ${rp(pesangon)}${jhtTxt}, serta dana pensiun ${rp(monthlyPen)}/bln.`, { tone: 'good' });
    return {
      ok: true,
      pesangon,
      jhtClaimed,
      resultCard: {
        title: 'Selamat Purna Tugas!',
        body: `Kamu menerima pesangon ${rp(pesangon)}${jhtTxt} dan pensiun ${rp(monthlyPen)}/bln.`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  if (type === 'resign') {
    const old = c.title;
    const wasAbroadNonRemote = Boolean(c.isAbroadJob && !c.isRemote);
    c.history.push({ title: c.title, company: c.company, years: c.years, postS1: hasS1Now });
    c.jobId = null; c.title = null; c.company = null; c.salary = 0;
    c.isAsn = null; c.asnProbation = false; c.isMil = null; c.isPolitik = false;
    c.isAbroadJob = false; c.abroadCountry = null; c.isRemote = false; c.lpdpExemptEligible = false;
    c.coworkers = [];
    if (wasAbroadNonRemote && isCharacterAbroad(state) && state.char.visa?.category === 'work_sponsored') {
      setActiveVisa(state, {
        code: 'Grace Period',
        label: 'Masa Tenggang (Resign)',
        category: 'grace_period',
        country: state.char.country,
        yearsLeft: 1,
        sponsorCompany: null,
        partTimeOnly: true
      });
    }
    if (inIndonesia && state.char.bpjsStatus === 'ppu') {
      state.char.bpjsStatus = 'mandiri_aktif';
    }
    addLog(state, `Aku mengajukan pengunduran diri dari posisi ${old}.`, { tone: 'warn' });
    return { ok: true, resultCard: { title: 'Resmi Resign', body: `Kamu mengundurkan diri dari ${old}.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  return { ok: false, msg: 'Aksi tidak dikenal.' };
}

export function takeCertification(state, certId, payment = {}) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengikuti pelatihan luar saat menjalani masa tahanan.' };
  const cert = CERTIFICATIONS.find((x) => x.id === certId);
  if (!cert) return { ok: false, msg: 'Pelatihan tidak ditemukan.' };
  if (state.career.certifications?.includes(cert.id)) return { ok: false, msg: 'Kamu sudah memiliki sertifikasi ini.' };
  const year = currentYear(state);
  if (cert.minYear && year < cert.minYear) return { ok: false, msg: `Baru tersedia era ${cert.minYear}+.` };
  const cost = eraCost(cert.cost, year);
  const pay = processPayment(state, cost, payment.mode, payment.selfAmount, cert.name);
  if (!pay.ok) return pay;
  if (!Array.isArray(state.career.certifications)) state.career.certifications = [];
  state.career.certifications.push(cert.id);
  applyStatDelta(state, { kecerdasan: 4, disiplin: 4 });
  addLog(state, `Aku menyelesaikan ${cert.name} (${pay.label})! Pintu promosi jabatan lebih tinggi kini terbuka.`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: 'Sertifikasi Lulus!',
      body: `Kamu mengantongi ${cert.name} (${pay.label}).`,
      barLabel: 'Kecerdasan',
      barValue: state.char.stats.kecerdasan
    }
  };
}

// ===== COWORKER, BOS & HRD INTERACTIONS =====
export function interactCoworker(state, cwId, action) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa berinteraksi dengan rekan kantor saat menjalani masa tahanan.' };
  const cw = state.career.coworkers?.find((x) => x.id === cwId);
  if (!cw) return { ok: false, msg: 'Rekan kantor tidak ditemukan.' };
  const rng = getRng(state);
  const year = currentYear(state);
  const isPos = !['insult', 'prank', 'report_hrd', 'protest', 'titip_absen'].includes(action);

  const cwLabels = {
    progress_report: 'melaporkan progres', suck_up: 'memuji atasan', lunch: 'mengajak makan siang',
    coffee: 'mengajak ngopi', arisan: 'mengajak arisan kantor', ask_help: 'meminta bantuan tugas',
    help_cw: 'membantu pekerjaan', gossip: 'bergosip kantor', titip_absen: 'titip absen',
    befriend: 'mengajak berteman', cinlok: 'mengajak pacaran', insult: 'menyindir',
    protest: 'memprotes beban kerja', report_hrd: 'melaporkan ke HRD'
  };
  if (action === 'cinlok' && !isBothAdults(state, cw)) {
    return { ok: false, msg: 'Interaksi romantis hanya untuk usia 18 tahun ke atas.', resultCard: { title: 'Belum Memenuhi Syarat Usia', ribbonTone: 'amber', ico: 'lock', body: 'Interaksi romantis hanya tersedia jika kedua karakter berusia 18 tahun ke atas.' } };
  }

  // Validasi & potong biaya dulu untuk aksi berbayar agar gagal bayar tidak menghanguskan kuota!
  if (action === 'lunch' || action === 'coffee') {
    const cost = eraCost(action === 'lunch' ? 45000 : 30000, year);
    const spMeal = spendLiquidMoney(state, 'Gaya Hidup', `${action === 'lunch' ? 'Makan siang' : 'Ngopi'} bersama ${cw.name}`, cost, { mandatory: false });
    if (!spMeal.ok) {
      return { ok: false, msg: `Kas & saldo rekening tidak cukup (${rp(cost)}). Pilih opsi "Bawa bekal / ikut ngobrol saja" yang gratis.`, freeAlternative: 'bring_lunch' };
    }
    const angryCw = checkRepeatInteractionAnger(state, cw, `cw_${action}`, cwLabels[action] || action);
    if (angryCw) return angryCw;
    setStage(state, 'kantor', 'chat', `${cw.name} (${cw.role})`);
    markActivityDone(state, 'social');
    cw.closeness = clamp(cw.closeness + (action === 'lunch' ? 8 : 6));
    applyStatDelta(state, { stres: -4, kebahagiaan: 4 });
    addLog(state, `Aku mengajak ${cw.name} ${action === 'lunch' ? 'makan siang di warteg/kantin' : 'ngopi santai di pantry'} (${rp(cost)}).`, { tone: 'good' });
    return { ok: true, resultCard: { title: action === 'lunch' ? 'Makan Siang Akrab' : 'Ngopi Santai', body: `Suasana kerja terasa jauh lebih cair bersama ${cw.name} (${rp(cost)}).`, barLabel: 'Kedekatan', barValue: cw.closeness } };
  }

  if (action === 'arisan') {
    const cost = eraCost(120000, year);
    const spAr = spendLiquidMoney(state, 'Gaya Hidup', 'Arisan / patungan kantor', cost, { mandatory: false });
    if (!spAr.ok) return spAr;
    const angryCw = checkRepeatInteractionAnger(state, cw, `cw_${action}`, cwLabels[action] || action);
    if (angryCw) return angryCw;
    setStage(state, 'kantor', 'chat', `${cw.name} (${cw.role})`);
    markActivityDone(state, 'social');
    state.career.coworkers.filter((x) => !x.isBoss).forEach((x) => { x.closeness = clamp(x.closeness + 6); });
    applyStatDelta(state, { repSekolah: 5, kebahagiaan: 4 });
    addLog(state, `Aku ikut patungan kado & arisan kantor (${rp(cost)}). Seluruh rekan tim semakin kompak.`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Solidaritas Kantor!', body: 'Hubungan dengan seluruh rekan sekantor meningkat.', barLabel: 'Reputasi Kantor', barValue: state.char.reputation.sekolahKantor } };
  }

  const angryCw = checkRepeatInteractionAnger(state, cw, `cw_${action}`, cwLabels[action] || action);
  if (angryCw) return angryCw;

  setStage(state, 'kantor', isPos ? 'chat' : 'insult', `${cw.name} (${cw.role})`);
  markActivityDone(state, 'social');

  if (action === 'progress_report') {
    state.career.performance = clamp(state.career.performance + 5);
    cw.closeness = clamp(cw.closeness + 5);
    cw.respect = clamp((cw.respect ?? 60) + 5);
    addLog(state, `Aku memaparkan laporan progres dan inisiatif kerja ke ${cw.name}. Ia mengapresiasi keseriusanku.`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Laporan Diapresiasi', body: `${cw.name} puas dengan inisiatif kerjamu.`, barLabel: 'Performa Kerja', barValue: state.career.performance } };
  }

  if (action === 'suck_up') {
    cw.closeness = clamp(cw.closeness + 10);
    // Rekan sekantor lain turun -4 karena dicap penjilat!
    state.career.coworkers.filter((x) => !x.isBoss).forEach((x) => { x.closeness = clamp(x.closeness - 4); });
    addLog(state, `Aku memuji dan mencari muka di hadapan ${cw.name}. Bos senang (+10), tapi rekan sekantor lain melirik sinis (-4).`, { tone: 'twist' });
    return { ok: true, resultCard: { title: 'Bos Senang, Rekan Sinis', body: `Kedekatan dengan Bos naik, namun rekan kerja lain menganggapmu penjilat (-4).`, barLabel: 'Hubungan Bos', barValue: cw.closeness } };
  }

  if (action === 'bring_lunch') {
    cw.closeness = clamp(cw.closeness + 4);
    applyStatDelta(state, { stres: -2, kebahagiaan: 2 });
    addLog(state, `Aku membawa bekal sendiri dan ikut mengobrol santai bersama ${cw.name} saat istirahat.`);
    return { ok: true, resultCard: { title: 'Bawa Bekal Bareng', body: `Tetap akrab dengan ${cw.name} tanpa mengeluarkan uang jajan.`, barLabel: 'Kedekatan', barValue: cw.closeness } };
  }

  if (action === 'ask_help') {
    if (cw.closeness < 50) {
      applyStatDelta(state, { stres: 3 });
      addLog(state, `Aku meminta bantuan tugas ke ${cw.name}, tetapi ia menolak dingin karena kami belum cukup akrab.`, { tone: 'warn' });
      return { ok: true, resultCard: { title: 'Ditolak Rekan', body: `${cw.name} menolak membantu tugasmu (butuh kedekatan ≥ 50%).`, barLabel: 'Kedekatan', barValue: cw.closeness } };
    }
    state.career.performance = clamp(state.career.performance + 6);
    cw.utangBudi = clamp((cw.utangBudi || 0) + 8);
    applyStatDelta(state, { stres: -4 });
    addLog(state, `${cw.name} membantuku merapikan tugas kantor yang menumpuk. Performaku naik dan stres berkurang!`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Kolaborasi Sukses!', body: `${cw.name} membantumu menyelesaikan tenggat kerja.`, barLabel: 'Performa Kerja', barValue: state.career.performance } };
  }

  if (action === 'help_cw') {
    cw.closeness = clamp(cw.closeness + 9);
    cw.trust = clamp((cw.trust ?? 60) + 10);
    state.career.performance = clamp(state.career.performance + 4);
    applyStatDelta(state, { stres: 5 });
    addLog(state, `Aku membantu menggantikan shift/pekerjaan ${cw.name}. Kepercayaannya padaku melonjak meski badanku agak lelah.`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Rekan Sangat Terbantu', body: `${cw.name} sangat berterima kasih atas bantuanmu.`, barLabel: 'Kedekatan', barValue: cw.closeness } };
  }

  if (action === 'gossip') {
    const boss = state.career.coworkers.find((x) => x.isBoss);
    if (cw.trait === 'penjilat' || (cw.professionalism >= 75 && rng.chance(0.5))) {
      if (boss) boss.closeness = clamp(boss.closeness - 15);
      applyStatDelta(state, { repSekolah: -10, stres: 8 });
      addLog(state, `Sial! Gosip kantorku dibocorkan oleh ${cw.name} langsung ke telinga atasan!`, { tone: 'bad' });
      return { ok: true, resultCard: { title: 'Gosip Bocor ke Bos!', body: `${cw.name} melaporkan obrolanmu ke atasan!`, barLabel: 'Reputasi Kantor', barValue: state.char.reputation.sekolahKantor } };
    }
    cw.closeness = clamp(cw.closeness + 9);
    applyStatDelta(state, { kebahagiaan: 4 });
    addLog(state, `Aku dan ${cw.name} bergosip seru di sudut pantry soal drama kantor.`);
    return { ok: true, resultCard: { title: 'Gosip Pantry Seru', body: `${cw.name} tertawa mendengar ceritamu.`, barLabel: 'Kedekatan', barValue: cw.closeness } };
  }

  if (action === 'titip_absen') {
    if (rng.chance(0.42)) {
      state.career.spKantor = Math.min(3, (state.career.spKantor || 0) + 1);
      applyStatDelta(state, { integritas: -10, repSekolah: -10, stres: 10 });
      addLog(state, `Aksi titip absenku ketahuan HRD! Aku dijatuhi Surat Peringatan (SP ${state.career.spKantor}/3).`, { tone: 'bad' });
      return { ok: true, resultCard: { title: `Kena SP ${state.career.spKantor}/3!`, body: 'HRD memergoki aksi titip absenmu.', barLabel: 'Reputasi Kantor', barValue: state.char.reputation.sekolahKantor } };
    }
    applyStatDelta(state, { stres: -6, integritas: -5 });
    addLog(state, `${cw.name} berhasil menutupi keterlambatanku hari ini tanpa ketahuan HRD.`, { tone: 'twist' });
    return { ok: true, resultCard: { title: 'Lolos dari HRD', body: 'Kamu selamat dari potongan absen hari ini, meski integritas menurun.', barLabel: 'Integritas', barValue: state.char.hidden.integritas } };
  }

  if (action === 'befriend') {
    return performRoleRelAction(state, cw.id, 'add_friend');
  }

  if (action === 'cinlok') {
    return performRoleRelAction(state, cw.id, 'ask_out');
  }

  if (action === 'insult' || action === 'protest') {
    cw.closeness = clamp(cw.closeness - 16);
    applyStatDelta(state, { stres: 5, repSekolah: -6 });
    if (cw.isBoss && rng.chance(0.38)) {
      return firePlayer(state, `Konflik terbuka dengan atasan (${cw.name})`);
    }
    addLog(state, `Aku berdebat panas dan menyindir ${cw.name} di kantor. Suasana tim jadi tegang.`, { tone: 'bad' });
    return { ok: true, resultCard: { title: 'Konflik Kantor', body: `Hubunganmu dengan ${cw.name} merenggang tajam.`, barLabel: 'Kedekatan', barValue: cw.closeness } };
  }

  if (action === 'report_hrd') {
    cw.closeness = 0;
    applyStatDelta(state, { repSekolah: 3, stres: 4 });
    addLog(state, `Aku melaporkan perilaku ${cw.name} ke bagian HRD untuk ditindaklanjuti secara resmi.`, { tone: 'warn' });
    return { ok: true, resultCard: { title: 'Laporan Masuk HRD', body: `HRD mencatat laporanmu terhadap ${cw.name}.`, barLabel: 'Reputasi Kantor', barValue: state.char.reputation.sekolahKantor } };
  }

  return { ok: false, msg: 'Aksi tidak dikenal.' };
}

export function firePlayer(state, reason) {
  const c = state.career;
  const hasS1Now = (state.edu?.ijazahTertinggi || '').includes('S1') || (state.edu?.ijazahList || []).some((x) => x.includes('S1'));
  const old = {
    jobId: c.jobId, title: c.title, company: c.company, salary: c.salary,
    sector: c.sector, cat: c.cat, ladder: c.ladder, promoRules: c.promoRules,
    quizCat: c.quizCat, levelIndex: c.levelIndex,
    isAsn: c.isAsn || null, asnProbation: Boolean(c.asnProbation),
    contractLeft: c.contractLeft || 0, golongan: c.golongan || null,
    isMil: c.isMil || null, isPolitik: Boolean(c.isPolitik),
    bup: c.bup || 58, reqMotor: Boolean(c.reqMotor),
    bpjsStatus: state.char.bpjsStatus
  };
  c.firedLastJob = old;
  if (c.jobId && !c.blacklist.includes(c.jobId)) c.blacklist.push(c.jobId);
  c.history.push({ title: c.title, company: c.company, years: c.years, fired: true, postS1: hasS1Now });
  const wasAbroadNonRemote = Boolean(c.isAbroadJob && !c.isRemote);
  c.jobId = null; c.title = null; c.company = null; c.salary = 0;
  c.isAsn = null; c.asnProbation = false; c.contractLeft = 0; c.golongan = null; c.isMil = null; c.isPolitik = false;
  c.isAbroadJob = false; c.abroadCountry = null; c.isRemote = false; c.lpdpExemptEligible = false;
  c.coworkers = [];
  if (wasAbroadNonRemote && isCharacterAbroad(state) && (state.char.visaStatus === 'work' || state.char.visa?.category === 'work_sponsored')) {
    setActiveVisa(state, {
      code: 'Grace Period',
      label: 'Masa Tenggang (PHK)',
      category: 'grace_period',
      country: state.char.country,
      yearsLeft: 1,
      sponsorCompany: null,
      partTimeOnly: true
    });
  }
  if ((!state.char.country || state.char.country === 'Indonesia') && state.char.bpjsStatus === 'ppu') {
    state.char.bpjsStatus = 'mandiri_aktif';
  }
  applyStatDelta(state, { kebahagiaan: -18, stres: 14, repSekolah: -15 });
  addLog(state, `Kabar pahit: Aku dipecat (PHK) dari ${old.company} karena ${reason}. Instansi ini kini masuk Daftar Hitam lamaranku.`, { tone: 'bad' });
  state.modalQueue.push({ type: 'fired_modal', oldJob: old, reason });
  return { ok: true, msg: 'Kamu dipecat (PHK)!' };
}

export function begJobBack(state, oldJob) {
  const rng = getRng(state);
  if (rng.chance(0.24)) {
    state.career.jobId = oldJob.jobId;
    state.career.title = oldJob.title;
    state.career.company = oldJob.company;
    state.career.salary = Math.round(oldJob.salary * 0.9);
    state.career.sector = oldJob.sector;
    state.career.cat = oldJob.cat;
    state.career.ladder = oldJob.ladder || [oldJob.title];
    state.career.promoRules = oldJob.promoRules || [];
    state.career.quizCat = oldJob.quizCat || 'korporat';
    state.career.levelIndex = oldJob.levelIndex || 0;
    state.career.isAsn = oldJob.isAsn || null;
    state.career.asnProbation = Boolean(oldJob.asnProbation);
    state.career.contractLeft = oldJob.contractLeft || 0;
    state.career.golongan = oldJob.golongan || null;
    state.career.isMil = oldJob.isMil || null;
    state.career.isPolitik = Boolean(oldJob.isPolitik);
    state.career.bup = oldJob.bup || 58;
    state.career.reqMotor = Boolean(oldJob.reqMotor);
    state.career.spKantor = 2;
    state.career.performance = 55;
    state.career.blacklist = state.career.blacklist.filter((x) => x !== oldJob.jobId);
    state.career.coworkers = generateCoworkers(state, oldJob.company, Boolean(oldJob.isMil));
    if ((!state.char.country || state.char.country === 'Indonesia') && (oldJob.bpjsStatus === 'ppu' || isFormalJobForBpjsTk(state.career))) {
      state.char.bpjsStatus = 'ppu';
    }
    reconcileSharedNpcs(state);
    addLog(state, `Keajaiban! Setelah aku memohon maaf dengan tulus, bos memberiku kesempatan terakhir di ${oldJob.company} (SP 2 aktif).`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Diterima Kembali!', body: `Bos melunak dan memberimu kesempatan terakhir di ${oldJob.company}.`, barLabel: 'Performa Kerja', barValue: 55 } };
  }
  applyStatDelta(state, { kebahagiaan: -8, stres: 6 });
  addLog(state, `Permohonanku ditolak mentah-mentah. Aku pulang membawa kardus barang kerjaku dari ${oldJob.company}.`, { tone: 'bad' });
  return { ok: false, resultCard: { title: 'Permohonan Ditolak', body: 'Keputusan pemecatan sudah final. Cari peluang kerja baru.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

// ===== WIRAUSAHA & UMKM (8 SKALA + TAMBAH MODAL / TARIK KAS / TUTUP) =====
export function openBusiness(state, bizId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa membuka usaha baru saat menjalani masa tahanan.' };
  if (state.char.age < 18) return { ok: false, msg: 'Wirausaha formal baru terbuka usia 18+.' };
  const b = BUSINESS_CATALOG.find((x) => x.id === bizId);
  if (!b) return { ok: false, msg: 'Usaha tidak ditemukan.' };
  const year = currentYear(state);
  const modal = eraCost(b.modal, year);
  const spBiz = spendMoney(state, 'Lainnya', `Modal usaha ${b.name}`, modal, { mandatory: false });
  if (!spBiz.ok) return spBiz;
  state.career.businesses.push({
    id: `biz_${Date.now()}`,
    name: b.name,
    staff: b.staff || 1,
    cashBox: Math.round(modal * 0.25),
    monthlyNet: eraCost(b.monthlyNet, year),
    lossStreak: 0
  });
  setStage(state, 'angkringan_malam', 'work', b.name);
  addLog(state, `Aku merintis usaha ${b.name} (${b.staff} karyawan) dengan modal awal ${rp(modal)}.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Usaha Resmi Dibuka!', body: `${b.name} mulai beroperasi dengan ${b.staff} karyawan.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function withdrawBusinessCash(state, bizId) {
  const biz = state.career.businesses.find((b) => b.id === bizId);
  if (!biz || biz.cashBox <= 0) return { ok: false, msg: 'Kas usaha masih kosong.' };
  const amt = biz.cashBox;
  biz.cashBox = 0;
  addIncome(state, 'Gaji', `Tarik laba usaha ${biz.name}`, amt);
  addLog(state, `Aku menarik laba dari kas ${biz.name} sebesar ${rp(amt)} ke dompet pribadiku.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Laba Usaha Ditarik', body: `Saldo ${rp(amt)} dari ${biz.name} masuk ke kas pribadimu.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function injectBusinessCapital(state, bizId) {
  const biz = state.career.businesses.find((b) => b.id === bizId);
  if (!biz) return { ok: false, msg: 'Usaha tidak ditemukan.' };
  const amt = eraCost(5000000, currentYear(state));
  const spInj = spendMoney(state, 'Lainnya', `Tambah modal ${biz.name}`, amt, { mandatory: false });
  if (!spInj.ok) return spInj;
  biz.cashBox += amt;
  biz.monthlyNet = Math.round(biz.monthlyNet * 1.12);
  biz.staff = (biz.staff || 1) + 1;
  addLog(state, `Aku menyuntikkan tambahan modal ${rp(amt)} ke ${biz.name} sehingga omzet dan jumlah karyawan bertambah.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Ekspansi Usaha!', body: `Tambahan modal ${rp(amt)} meningkatkan kapasitas ${biz.name}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function closeBusiness(state, bizId) {
  const idx = state.career.businesses.findIndex((b) => b.id === bizId);
  if (idx < 0) return { ok: false, msg: 'Usaha tidak ditemukan.' };
  const biz = state.career.businesses.splice(idx, 1)[0];
  const salvage = Math.max(0, biz.cashBox);
  if (salvage > 0) addIncome(state, 'Jual Aset', `Penutupan & sisa kas ${biz.name}`, salvage);
  addLog(state, `Aku menutup usaha ${biz.name} dan mencairkan sisa kas ${rp(salvage)}.`);
  return { ok: true, resultCard: { title: 'Usaha Ditutup', body: `Sisa kas ${rp(salvage)} dari ${biz.name} dikembalikan ke dompetmu.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
}

// ===== ASSETS & AGE-GATED MOTOR / NEMBAK SIM (15–16 TH) =====
export function askParentVehicle(state, kind) {
  const age = state.char.age;
  const year = currentYear(state);
  const rng = getRng(state);
  const parents = getParents(state);
  if (!parents.length) return { ok: false, msg: 'Orang tua sudah tiada.' };
  if (state.char.kkStatus === 'dicoret') return { ok: false, msg: 'Statusmu masih dicoret dari KK.' };

  if (kind === 'sepeda') {
    if (age < 6 || age > 14) return { ok: false, msg: 'Minta sepeda berlaku usia 6–14 tahun.' };
    if (state.finance.vehicles.some((v) => v.type === 'sepeda')) return { ok: false, msg: 'Kamu sudah punya sepeda.' };
    if (getQuotaCount(state.quotas.act, 'ask_sepeda') >= 1) return { ok: false, msg: 'Sudah minta tahun ini (1/1).' };
    bumpQuota(state.quotas.act, 'ask_sepeda');
    const price = eraCost(1400000, year);
    const sup = canParentsSupport(state, price);
    if (sup.ok && rng.chance(0.72)) {
      state.finance.vehicles.push({ id: `v_${Date.now()}`, name: 'Sepeda Kayuh', type: 'sepeda', value: price, upkeep: eraCost(60000, year) });
      applyStatDelta(state, { kebahagiaan: 10 });
      addLog(state, `${parents[0].name} menyetujui permintaanku dan membelikanku sepeda baru!`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Sepeda Baru!', body: `${parents[0].name} membelikanmu sepeda kayuh baru.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    const rsn = sup.ok ? `${parents[0].name} merasa belum saatnya membelikan sepeda baru tahun ini.` : sup.reason;
    addLog(state, `Aku meminta dibelikan sepeda ke ${parents[0].name}, tetapi ${rsn.toLowerCase()}`, { tone: 'warn' });
    return { ok: false, msg: rsn, parentRefusal: buildParentRefusal(state, 'Minta Dibelikan Sepeda', rsn, price, sup.ok, 'sepeda') };
  }

  if (kind === 'motor_15') {
    if (age < 15 || age > 16) return { ok: false, msg: 'Minta motor ke orang tua khusus usia 15–16 tahun.' };
    if (state.finance.vehicles.some((v) => v.type === 'motor')) return { ok: false, msg: 'Kamu sudah punya sepeda motor.' };
    if (getQuotaCount(state.quotas.act, 'ask_motor') >= 1) return { ok: false, msg: 'Sudah minta motor tahun ini (1/1).' };
    bumpQuota(state.quotas.act, 'ask_motor');
    const price = eraCost(18500000, year);
    const sup = canParentsSupport(state, price * 0.4);
    let chance = 0.55;
    if (state.edu.nilaiRapor >= 80) chance += 0.18;
    if (state.char.parenting === 'keras' || state.char.parenting === 'overprotektif') chance -= 0.28;
    if (sup.ok && rng.chance(chance)) {
      state.finance.vehicles.push({ id: `v_${Date.now()}`, name: 'Motor Harian (Pemberian Ortu)', type: 'motor', reqSim: 'C', value: price, upkeep: eraCost(800000, year) });
      applyStatDelta(state, { kebahagiaan: 14 });
      setStage(state, 'alun_alun', 'happy', 'Punya Motor');
      addLog(state, `${parents[0].name} setuju membelikanku sepeda motor, meski umurku belum 17 tahun dan belum punya SIM C.`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Dibelikan Motor!', body: `${parents[0].name} menyetujui permintaan motormu.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    const reason = !sup.ok ? sup.reason : `${parents[0].name} melarangku membawa motor sebelum umur 17 dan punya SIM resmi.`;
    addLog(state, `Aku merengek minta dibelikan motor, tetapi ${reason.toLowerCase()}`, { tone: 'warn' });
    return { ok: false, msg: reason, parentRefusal: buildParentRefusal(state, 'Minta Dibelikan Motor', reason, price, sup.ok, 'motor_15') };
  }

  if (kind === 'nembak_sim') {
    if (age < 15 || age > 16) return { ok: false, msg: 'Opsi izin nembak SIM C khusus usia 15–16 tahun.' };
    if (!state.finance.vehicles.some((v) => v.type === 'motor')) return { ok: false, msg: 'Kamu belum punya motor.' };
    if (state.char.licenses.simC) return { ok: false, msg: 'Kamu sudah punya SIM C.' };
    if (getQuotaCount(state.quotas.act, 'nembak_sim') >= 1) return { ok: false, msg: 'Sudah minta izin tahun ini (1/1).' };
    bumpQuota(state.quotas.act, 'nembak_sim');
    const fee = eraCost(950000, year);
    const sup = canParentsSupport(state, fee);
    const strictParent = parents.some((p) => p.religiosity >= 75 || p.trait === 'keras kepala');
    const chance = strictParent ? 0.25 : 0.62;
    if (sup.ok && rng.chance(chance)) {
      state.char.licenses.simC = true;
      state.char.licenses.simCTembak = true;
      applyStatDelta(state, { integritas: -10, kebahagiaan: 6 });
      addLog(state, `Dengan ragu, ${parents[0].name} akhirnya setuju mengurus "nembak SIM C" lewat kenalan calo agar aku tidak kena tilang.`, { tone: 'twist' });
      return { ok: true, resultCard: { title: 'SIM C Jalur Calo Jadi', body: 'Orang tua menyetujui jalur nembak SIM C, namun integritasmu turun.', barLabel: 'Integritas', barValue: state.char.hidden.integritas } };
    }
    const rsnSim = `${parents[0].name} menolak jalur nembak SIM C dan memintamu menunggu umur 17 tahun untuk ujian resmi.`;
    addLog(state, rsnSim, { tone: 'warn' });
    return { ok: false, msg: rsnSim, parentRefusal: buildParentRefusal(state, 'Izin Nembak SIM C (Calo)', rsnSim, fee, sup.ok, 'nembak_sim') };
  }

  return { ok: false, msg: 'Aksi tidak valid.' };
}

export function buyVehicle(state, vehId, payment = {}) {
  const v = VEHICLES.find((x) => x.id === vehId);
  if (!v) return { ok: false, msg: 'Kendaraan tidak ditemukan.' };
  if (state.char.age < v.minAge) return { ok: false, msg: `Beli kendaraan baru terbuka usia ${v.minAge}+ tahun.` };
  const year = currentYear(state);
  const price = eraCost(v.price, year);
  const pay = processPayment(state, price, payment.mode, payment.selfAmount, `Beli ${v.name}`);
  if (!pay.ok) {
    addLog(state, `Aku ingin membeli ${v.name}, tetapi ${pay.msg.toLowerCase()}`, { tone: 'warn' });
    return pay;
  }
  state.finance.vehicles.push({ id: `v_${Date.now()}`, name: v.name, type: v.type, reqSim: v.reqSim ?? null, value: price, upkeep: eraCost(v.upkeep, year) });
  applyStatDelta(state, { kebahagiaan: 10 });
  setStage(state, 'alun_alun', 'happy', v.name);
  addLog(state, `Aku resmi memiliki ${v.name} (${pay.label}).`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Kendaraan Baru!', body: `Kamu resmi memiliki ${v.name} (${pay.label}).`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function sellVehicle(state, id) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa menjual kendaraan saat menjalani masa tahanan.' };
  const idx = state.finance.vehicles.findIndex((v) => v.id === id);
  if (idx < 0) return { ok: false, msg: 'Kendaraan tidak ditemukan.' };
  const linkedLoan = (state.finance.loans || []).find((l) => l.linkedAssetId === id && l.amount > 0);
  if (linkedLoan) {
    return { ok: false, msg: `Kendaraan ini masih terikat ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi dulu sebelum menjual.` };
  }
  const v = state.finance.vehicles.splice(idx, 1)[0];
  const sellVal = Math.round(v.value * 0.72);
  addIncome(state, 'Jual Aset', `Jual ${v.name}`, sellVal);
  addLog(state, `Aku menjual ${v.name} dan menerima uang ${rp(sellVal)}.`);
  return { ok: true, resultCard: { title: 'Kendaraan Terjual', body: `Kamu menerima ${rp(sellVal)} dari penjualan ${v.name}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function buyProperty(state, propId, useKpr = false) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa membeli properti saat menjalani masa tahanan.' };
  if (state.char.age < 18) return { ok: false, msg: 'Transaksi properti terbuka mulai usia 18+.' };
  ensureCreditState(state);
  const p = PROPERTIES.find((x) => x.id === propId);
  if (!p) return { ok: false, msg: 'Properti tidak ditemukan.' };
  if (useKpr) {
    const check = canApproveOfficialCredit(state, 3, { kind: 'kpr' });
    if (!check.ok) return { ok: false, msg: check.reason };
  }
  const year = currentYear(state);
  const price = eraCost(p.price, year);
  const dp = useKpr ? eraCost(p.dp, year) : price;
  const spProp = spendLiquidMoney(state, 'Properti dan KPR', useKpr ? `DP KPR ${p.name}` : `Beli tunai ${p.name}`, dp, { mandatory: false });
  if (!spProp.ok) return spProp;
  const propObj = {
    id: `p_${Date.now()}`, name: p.name, value: price, condition: 100,
    monthlyRent: eraCost(p.monthlyRent, year), upkeep: eraCost(p.upkeep, year),
    isLand: Boolean(p.isLand), rented: !p.isLand && (p.monthlyRent || 0) > 0,
    occupied: !p.isLand, pbbArrears: 0, pbbMissedYears: 0
  };
  state.finance.properties.push(propObj);
  if (!propObj.isLand) state.finance.everOwnedHouse = true;
  if (useKpr && price > dp) {
    createInstallmentLoan(state, {
      kind: 'kpr',
      label: `KPR ${p.name}`,
      principal: price - dp,
      rate: 0.09,
      tenorYears: 10,
      linkedAssetId: propObj.id,
      linkedAssetType: 'property',
      linkedAssetName: propObj.name
    });
  }
  applyStatDelta(state, { kebahagiaan: 12, repKeluarga: 6 });
  addLog(state, `Aku membeli ${p.name} ${useKpr ? `lewat KPR (DP ${rp(dp)})` : `tunai seharga ${rp(price)}`}.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Aset Properti Baru!', body: `Kamu resmi memiliki ${p.name}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function tradeGold(state, grams) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa bertransaksi emas saat menjalani masa tahanan.' };
  if (state.char.age < 18) return { ok: false, msg: 'Investasi emas terbuka usia 18+.' };
  if (!state.char.licenses?.ktp) return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu untuk transaksi emas resmi.' };
  if (!state.finance?.bankAccount?.opened || state.finance.bankAccount.type !== 'reguler') {
    return { ok: false, msg: 'Wajib memiliki rekening bank reguler dewasa untuk transaksi emas.' };
  }
  const pricePerGram = eraCost(1450000, currentYear(state));
  if (grams > 0) {
    const cost = pricePerGram * grams;
    const spGold = spendLiquidMoney(state, 'Lainnya', `Beli ${grams}g emas batangan`, cost, { mandatory: false });
    if (!spGold.ok) return spGold;
    state.finance.goldGrams += grams;
    addLog(state, `Aku membeli ${grams} gram emas batangan (${rp(cost)}).`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Beli Emas', body: `Total simpanan emasmu sekarang ${state.finance.goldGrams} gram.`, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
  }
  const sellG = Math.min(state.finance.goldGrams, Math.abs(grams));
  if (sellG <= 0) return { ok: false, msg: 'Tidak punya emas.' };
  const gain = Math.round(pricePerGram * sellG * 0.96);
  state.finance.goldGrams -= sellG;
  addIncome(state, 'Jual Aset', `Jual ${sellG}g emas batangan`, gain);
  addLog(state, `Aku menjual ${sellG} gram emas dan mencairkan ${rp(gain)}.`);
  return { ok: true, resultCard: { title: 'Jual Emas', body: `Dana ${rp(gain)} masuk ke kas pribadimu.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function investMoney(state, type, amount) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa bertransaksi investasi saat menjalani masa tahanan.' };
  if (state.char.age < 18) return { ok: false, msg: 'Investasi terbuka usia 18+.' };
  if (!state.char.licenses?.ktp) return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu untuk membuka investasi resmi.' };
  if (!state.finance?.bankAccount?.opened || state.finance.bankAccount.type !== 'reguler') {
    return { ok: false, msg: 'Wajib memiliki rekening bank reguler dewasa untuk berinvestasi.' };
  }
  ensureCreditState(state);
  const year = currentYear(state);
  if (type === 'saham' && year < 1990) return { ok: false, msg: 'Saham ritel baru tersedia mulai era 1990+.' };
  if (type === 'sbn' && year < 2006) return { ok: false, msg: 'SBN / ORI ritel mulai terbit era 2006+.' };
  const labels = { deposito: 'Deposito Bank', reksadana: 'Reksadana', saham: 'Saham IDX', sbn: 'SBN / ORI Negara' };
  const lbl = labels[type] || type.toUpperCase();
  if (amount > 0) {
    const amt = eraCost(amount, year);
    const spInv = spendLiquidMoney(state, 'Lainnya', `Setor investasi ${lbl}`, amt, { mandatory: false });
    if (!spInv.ok) return spInv;
    state.finance.investments[type] = (state.finance.investments[type] || 0) + amt;
    addLog(state, `Aku menempatkan dana ${rp(amt)} ke instrumen ${lbl}.`, { tone: 'good' });
    return { ok: true, resultCard: { title: `Setor ${lbl}`, body: `Saldo ${lbl} bertambah menjadi ${rp(state.finance.investments[type])}.`, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
  }
  const have = state.finance.investments[type] || 0;
  if (have <= 0) return { ok: false, msg: `Saldo ${lbl} kosong.` };
  state.finance.investments[type] = 0;
  addIncome(state, 'Jual Aset', `Cairkan investasi ${lbl}`, have);
  addLog(state, `Aku mencairkan seluruh saldo ${lbl} sebesar ${rp(have)}.`);
  return { ok: true, resultCard: { title: `Cairkan ${lbl}`, body: `Dana ${rp(have)} masuk ke kas pribadimu.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function takeLoan(state, kind) {
  return takeLoanProduct(state, kind);
}

export function payLoan(state, loanId, mode = 'full') {
  return payLoanInstallment(state, loanId, mode);
}

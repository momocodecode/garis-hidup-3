import { eraCost, rp } from '../data/eras.js?v=v13';
import {
  ABROAD_FUNDING_CONSTANTS, TUITION_CONSTANTS, SCHOOL_SELECTION_CONSTANTS
} from '../data/career-edu-config.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, getParents, applyStatDelta, canParentsSupport } from './rules.js?v=v13';
import { addIncome, spendMoney, ensureFinanceState, withdrawFromBank } from './finance-engine.js?v=v13';
import { evaluateStudyAbroadParentApproval, getParentsSupportCapacity } from './funding.js?v=v13';
import { grantTrait } from './causal-engine.js?v=v13';
import { getCountryRule, computePostStudyVisa, computeStudyVisa } from '../data/visa-rules-data.js?v=v13';

function isPlayerInPrison(state) {
  return Boolean(state?.char?.inPrison || state?.crime?.inPrison || (state?.crime?.prisonYearsLeft || 0) > 0);
}

export function syncLegacyVisaFields(state) {
  if (!state?.char) return;
  const v = state.char.visa;
  if (!v || !v.category || v.category === 'none') {
    state.char.visaStatus = 'none';
    state.char.visaYearsLeft = 0;
    return;
  }
  if (v.category === 'pr') {
    state.char.visaStatus = 'pr';
    state.char.visaYearsLeft = 0;
  } else if (v.category === 'work_sponsored') {
    state.char.visaStatus = 'work';
    state.char.visaYearsLeft = Math.max(0, Math.round(v.yearsLeft || 0));
  } else if (v.category === 'student') {
    state.char.visaStatus = 'student';
    state.char.visaYearsLeft = Math.max(0, Math.round(v.yearsLeft || 0));
  } else {
    state.char.visaStatus = 'post_study';
    state.char.visaYearsLeft = Math.max(0, Math.round(v.yearsLeft || 0));
  }
}

export function makeDefaultVisaObj(country = 'Indonesia') {
  const rule = getCountryRule(country);
  return {
    code: null,
    label: 'Tanpa Visa',
    archetype: rule?.visaArchetype || null,
    category: 'none',
    country: rule?.name || country || 'Indonesia',
    yearsLeft: 0,
    maxPartTimeHours: rule?.maxPartTimeHours || 20,
    violationCount: 0,
    homeResidency2Y: false,
    homeResidencyYearsLeft: 0,
    sponsorCompany: null,
    taxRate: rule ? rule.taxRate : 0,
    prAllowed: rule ? rule.prAllowed : false,
    blockedAccountAmount: 0,
    whvExtended: false,
    ausbildungYearsLeft: 0,
    partTimeOnly: false
  };
}

export function ensureAbroadEduFields(state) {
  if (!state) return;
  if (!state.char) state.char = {};
  if (state.char.abroadCity === undefined) state.char.abroadCity = null;
  if (!state.char.country) state.char.country = 'Indonesia';
  if (!state.char.visaStatus) state.char.visaStatus = 'none'; // none | student | post_study | work | pr
  if (typeof state.char.visaYearsLeft !== 'number' || Number.isNaN(state.char.visaYearsLeft)) state.char.visaYearsLeft = 0;
  if (typeof state.char.foreignWorkYears !== 'number' || Number.isNaN(state.char.foreignWorkYears)) state.char.foreignWorkYears = 0;

  // Backward-compatible migration: legacy visaStatus -> state.char.visa
  if (!state.char.visa || typeof state.char.visa !== 'object') {
    const v = makeDefaultVisaObj(state.char.country);
    const rule = getCountryRule(state.char.country);
    if (state.char.country !== 'Indonesia' && state.char.visaStatus !== 'none') {
      if (state.char.visaStatus === 'pr') {
        v.category = 'pr';
        v.code = 'PR';
        v.label = 'Permanent Resident (PR)';
      } else if (state.char.visaStatus === 'work') {
        v.category = 'work_sponsored';
        v.code = rule?.workVisaCode || 'Work Visa';
        v.label = `Visa Kerja ${v.code}`;
      } else if (state.char.visaStatus === 'student') {
        v.category = 'student';
        v.code = rule?.studyVisaCode || 'Student Visa';
        v.label = `Visa Pelajar ${v.code}`;
      } else if (state.char.visaStatus === 'post_study') {
        const psCat = rule?.postStudyRule?.category || 'post_study_open';
        v.category = psCat;
        v.code = rule?.postStudyRule?.code || 'Post-Study';
        v.label = rule?.postStudyRule?.label || 'Visa Post-Study';
        v.yearsLeft = Math.max(0, Math.round(state.char.visaYearsLeft || 0));
        v.partTimeOnly = Boolean(rule?.postStudyRule?.partTimeOnly);
      }
    }
    state.char.visa = v;
  } else {
    const def = makeDefaultVisaObj(state.char.visa.country || state.char.country);
    for (const [k, val] of Object.entries(def)) {
      if (state.char.visa[k] === undefined) state.char.visa[k] = val;
    }
  }

  if (!state.career) state.career = {};
  if (!Array.isArray(state.career.blacklist)) state.career.blacklist = [];
  if (typeof state.career.postS1WorkYears !== 'number') state.career.postS1WorkYears = 0;

  if (!state.edu) state.edu = {};
  const edu = state.edu;
  if (!edu.region) edu.region = edu.institusi?.isAbroad ? 'ABROAD' : 'DOMESTIC';
  if (!edu.country) edu.country = edu.institusi?.country || (edu.region === 'ABROAD' ? state.char.country : 'Indonesia');
  if (!edu.fundingType) edu.fundingType = edu.beasiswa?.aktif ? (edu.beasiswa.fundingType || 'beasiswa_lain') : 'mandiri';
  if (!edu.bondRule) edu.bondRule = 'none';
  if (!edu.bondStatus) edu.bondStatus = 'none'; // none | pending | active | permit | exempt | fulfilled | breached
  if (typeof edu.bondYearsLeft !== 'number') edu.bondYearsLeft = 0;
  if (typeof edu.bondTotalDisbursed !== 'number') edu.bondTotalDisbursed = 0;
  if (typeof edu.livingAllowanceYearly !== 'number') edu.livingAllowanceYearly = 0;
  if (typeof edu.homesick !== 'number') edu.homesick = 0;
  if (typeof edu.permitYearsUsed !== 'number') edu.permitYearsUsed = 0;
  if (!edu.tuitionDiscountRatio) edu.tuitionDiscountRatio = 0;
  if (edu.pendingAbroadGradDecision === undefined) edu.pendingAbroadGradDecision = null;
  if (edu.tuitionArrears === undefined) edu.tuitionArrears = null;
  if (edu.entryYear === undefined) edu.entryYear = null;
  if (edu.citizenshipChangedDuringBond === undefined) edu.citizenshipChangedDuringBond = false;
}

/** Deposit Blocked Account (Sperrkonto) Jerman dari kas + rekening reguler tanpa merusak invarian ledger. */
export function depositBlockedAccount(state, amount, country = 'Jerman') {
  ensureAbroadEduFields(state);
  ensureFinanceState(state);
  const need = Math.max(0, Math.round(amount || 0));
  if (need <= 0) return { ok: true, amount: 0 };
  const liquid = getAdultLiquidCash(state);
  if (liquid < need) {
    return {
      ok: false,
      msg: `Dana likuid (tunai + bank) kurang ${rp(need - liquid)} untuk deposit Blocked Account ${country} (${rp(need)}).`
    };
  }
  const cashAvail = Math.max(0, Math.round(state.finance.cash || 0));
  if (cashAvail < need) {
    const pullFromBank = need - cashAvail;
    const wd = withdrawFromBank(state, pullFromBank, { desc: `Tarik dana untuk deposit Blocked Account ${country}` });
    if (!wd?.ok) return wd || { ok: false, msg: 'Gagal menarik dana bank untuk Blocked Account.' };
  }
  const sp = spendMoney(state, 'Lainnya', `Deposit Blocked Account (${country})`, need, { mandatory: true, isInternalTransfer: true });
  if (!sp?.ok) return sp;
  state.char.visa.blockedAccountAmount = Math.round((state.char.visa.blockedAccountAmount || 0) + need);
  addLog(state, `Deposit Blocked Account (Sperrkonto) ${country} sebesar ${rp(need)} telah ditahan sebagai syarat visa. Dana tetap tercatat di total aset dan akan dikembalikan saat lulus/DO/pulang.`, { tone: 'normal' });
  return { ok: true, amount: need };
}

/** Kembalikan deposit Blocked Account Jerman sekali saja (aman dari double-refund). */
export function refundBlockedAccount(state, reason = 'selesai') {
  ensureAbroadEduFields(state);
  ensureFinanceState(state);
  const held = Math.max(0, Math.round(state?.char?.visa?.blockedAccountAmount || 0));
  if (held <= 0) return { ok: true, refunded: 0 };
  state.char.visa.blockedAccountAmount = 0;
  addIncome(state, 'Lainnya', `Pengembalian Blocked Account Jerman (${reason})`, held, { isInternalTransfer: true });
  addLog(state, `Deposit Blocked Account Jerman sebesar ${rp(held)} telah dikembalikan ke kas.`, { tone: 'good' });
  return { ok: true, refunded: held };
}

export function setActiveVisa(state, nextVisa) {
  ensureAbroadEduFields(state);
  const prev = state.char.visa || makeDefaultVisaObj(state.char.country);
  const rule = getCountryRule(nextVisa?.country || state.char.country);
  const merged = {
    ...makeDefaultVisaObj(nextVisa?.country || state.char.country),
    ...nextVisa,
    violationCount: nextVisa?.violationCount !== undefined ? nextVisa.violationCount : (prev.violationCount || 0),
    blockedAccountAmount: nextVisa?.blockedAccountAmount !== undefined ? nextVisa.blockedAccountAmount : (prev.blockedAccountAmount || 0),
    homeResidency2Y: nextVisa?.homeResidency2Y !== undefined ? nextVisa.homeResidency2Y : Boolean(prev.homeResidency2Y),
    homeResidencyYearsLeft: nextVisa?.homeResidencyYearsLeft !== undefined ? nextVisa.homeResidencyYearsLeft : (prev.homeResidencyYearsLeft || 0),
    taxRate: nextVisa?.taxRate !== undefined ? nextVisa.taxRate : (rule ? rule.taxRate : 0),
    prAllowed: nextVisa?.prAllowed !== undefined ? nextVisa.prAllowed : (rule ? rule.prAllowed : false),
    maxPartTimeHours: nextVisa?.maxPartTimeHours !== undefined ? nextVisa.maxPartTimeHours : (rule?.maxPartTimeHours || 20)
  };
  state.char.visa = merged;
  syncLegacyVisaFields(state);
  return merged;
}

export function isCharacterAbroad(state) {
  return Boolean(state?.char?.country && state.char.country !== 'Indonesia');
}

export function isInAbroadCollege(state) {
  return state?.edu?.statusAktif === 'aktif_kuliah'
    && (state.edu.region === 'ABROAD' || Boolean(state.edu.institusi?.isAbroad));
}

export function isInDomesticCollege(state) {
  return state?.edu?.statusAktif === 'aktif_kuliah'
    && state.edu.region !== 'ABROAD'
    && !state.edu.institusi?.isAbroad;
}

function hasS1Degree(state) {
  const rankMap = SCHOOL_SELECTION_CONSTANTS.DEGREE_RANK || {};
  const check = (lbl) => {
    const s = String(lbl || '');
    if (!s) return false;
    if ((rankMap[s] || 0) >= 4) return true;
    return /\b(S1|Kedinasan|D4|Profesi|S2|S3|Doktor|Magister)\b/i.test(s);
  };
  if (check(state?.edu?.ijazahTertinggi)) return true;
  return (state?.edu?.ijazahList || []).some(check);
}

function getAdultLiquidCash(state) {
  const cash = Math.max(0, Number(state?.finance?.cash || 0));
  const acc = state?.finance?.bankAccount;
  const bank = ((state?.char?.age || 0) >= 17 && acc?.opened && acc.type === 'reguler')
    ? Math.max(0, Number(acc.balance || 0))
    : 0;
  return cash + bank;
}

export function getEffectivePostS1WorkYears(state) {
  const explicit = Number(state?.career?.postS1WorkYears || 0);
  const s1Done = hasS1Degree(state);
  const currentJobYears = s1Done ? Number(state?.career?.years || 0) : 0;
  const histYears = Array.isArray(state?.career?.history)
    ? state.career.history.reduce((sum, h) => sum + (h?.postS1 ? Math.max(0, Number(h.years || 0)) : 0), 0)
    : 0;
  return Math.max(explicit, currentJobYears + histYears);
}

export function getAbroadLivingCostYearly(school, year) {
  const rawBase = school?.livingCostYearly
    || ABROAD_FUNDING_CONSTANTS.DEFAULT_LIVING_COST_BY_COUNTRY[school?.country]
    || 160000000;
  return eraCost(rawBase, year);
}

export function computeLpdpBondRule(entryYear, durationYears = 4) {
  const dur = Math.max(1, Number(durationYears) || 4);
  if (Number(entryYear) >= ABROAD_FUNDING_CONSTANTS.LPDP_NEW_RULE_YEAR) {
    return {
      bondRule: 'lpdp_wajib_pulang_2n',
      bondYears: dur * 2,
      label: `2N (${dur * 2} tahun pengabdian fisik di Indonesia)`
    };
  }
  return {
    bondRule: 'lpdp_wajib_pulang_2n1',
    bondYears: dur * 2 + 1,
    label: `2N+1 (${dur * 2 + 1} tahun pengabdian fisik di Indonesia)`
  };
}

export function resolveBondRuleForTrack(track, entryYear, durationYears = 4) {
  if (!track) return { bondRule: 'bebas', bondYears: 0, label: 'Bebas tanpa ikatan pulang' };
  if (track.fundingType === 'lpdp' || track.id === 'beasiswa_lpdp') {
    return computeLpdpBondRule(entryYear, durationYears);
  }
  if (track.bondRule === 'wajib_pulang_2th' || track.id === 'beasiswa_chevening' || track.id === 'beasiswa_fulbright') {
    return {
      bondRule: 'wajib_pulang_2th',
      bondYears: ABROAD_FUNDING_CONSTANTS.RETURN_BOND_2Y,
      label: 'Wajib pulang ke Indonesia 2 tahun'
    };
  }
  return { bondRule: 'bebas', bondYears: 0, label: 'Bebas tanpa ikatan pulang' };
}

export function evaluateAbroadTrackEligibility(state, school, track, year, opts = {}) {
  const reasons = [];
  if (track.reqLang && typeof track.reqLang === 'object') {
    for (const [langKey, minVal] of Object.entries(track.reqLang)) {
      const cur = Number(state?.char?.languages?.[langKey] || 0);
      if (cur < minVal) {
        reasons.push(`Bahasa ${langKey} ${cur}, butuh ≥ ${minVal}`);
      }
    }
  }
  if (track.reqWorkYears && track.reqWorkYears > 0) {
    const workYears = getEffectivePostS1WorkYears(state);
    if (workYears < track.reqWorkYears) {
      const minHrs = ABROAD_FUNDING_CONSTANTS.CHEVENING_MIN_WORK_HOURS.toLocaleString('id-ID');
      reasons.push(`Wajib pengalaman kerja pasca-S1 ≥ ${track.reqWorkYears} th (~${minHrs} jam)`);
    }
  }
  if (track.reqPostS1) {
    const hasS1 = hasS1Degree(state);
    const workYears = getEffectivePostS1WorkYears(state);
    if (!hasS1 && workYears < (track.reqWorkYears || 2)) {
      reasons.push('Khusus lulusan S1 dengan pengalaman kerja (bukan fresh graduate)');
    }
  }
  const dur = Math.max(
    1,
    Number(
      opts?.durationYears
      || school?.durationYears
      || SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[school?.degreeLevel]
      || SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS.KULIAH
      || 4
    )
  );
  const bondInfo = resolveBondRuleForTrack(track, year, dur);
  return { reasons, bondInfo };
}

export function evaluateMandiriAbroadGates(state, school, year, opts = {}) {
  const tuitionYearly = school?.biaya > 0 ? eraCost(school.biaya, year) : 0;
  const livingYearly = getAbroadLivingCostYearly(school, year);
  const year1Total = tuitionYearly + livingYearly;
  const familyCapYearly = Math.max(
    0,
    Math.round(getParentsSupportCapacity(state) * SCHOOL_SELECTION_CONSTANTS.PARENT_EDU_BUDGET_RATIO)
  );
  const familyCovers = Math.min(year1Total, familyCapYearly);
  const selfNeed = Math.max(0, year1Total - familyCovers);
  const playerCash = getAdultLiquidCash(state);
  const fundsOk = playerCash >= selfNeed;

  const parentApproval = evaluateStudyAbroadParentApproval(state, {
    country: school?.country || 'Luar Negeri',
    tuitionYearly,
    livingCostYearly: livingYearly,
    totalYearly: year1Total,
    fundingType: 'mandiri',
    ...opts
  });

  const ok = fundsOk && parentApproval.approved;
  const failReasons = [];
  if (!fundsOk) failReasons.push(`Dana kuliah + biaya hidup kurang ${rp(selfNeed - playerCash)}`);
  if (!parentApproval.approved) failReasons.push(`Restu orang tua belum diberikan (${parentApproval.summary})`);

  return {
    ok,
    fundsOk,
    tuitionYearly,
    livingYearly,
    year1Total,
    familyCovers,
    selfNeed,
    shortfall: Math.max(0, selfNeed - playerCash),
    parentApproval,
    reason: failReasons[0] || null,
    reasons: failReasons
  };
}

export function relocateCharacterAbroad(state, opts = {}) {
  ensureAbroadEduFields(state);
  const rule = getCountryRule(opts.country);
  const country = rule?.name || opts.country || 'Luar Negeri';
  const abroadCity = opts.abroadCity || rule?.abroadCity || country;
  const preserveSchool = Boolean(opts.preserveSchool);
  const reason = opts.reason || 'emigrasi';
  const prevHome2Y = Boolean(state.char.visa?.homeResidency2Y);
  const prevHomeYears = Math.max(0, Math.round(state.char.visa?.homeResidencyYearsLeft || 0));
  const prevBlocked = Math.max(0, Math.round(state.char.visa?.blockedAccountAmount || 0));

  state.char.country = country;
  state.char.abroadCity = abroadCity;
  state.char.livingWithParents = false;

  if (opts.visa && typeof opts.visa === 'object') {
    setActiveVisa(state, {
      ...opts.visa,
      country,
      homeResidency2Y: opts.visa.homeResidency2Y ?? prevHome2Y,
      homeResidencyYearsLeft: opts.visa.homeResidencyYearsLeft ?? prevHomeYears,
      blockedAccountAmount: opts.visa.blockedAccountAmount ?? prevBlocked
    });
  } else if (opts.visaStatus) {
    const yrs = typeof opts.visaYearsLeft === 'number'
      ? Math.max(0, Math.round(opts.visaYearsLeft))
      : (opts.visaStatus === 'post_study' ? (rule?.postStudyRule?.years || 2) : 0);
    const cat = opts.visaStatus === 'pr' ? 'pr'
      : opts.visaStatus === 'work' ? 'work_sponsored'
        : opts.visaStatus === 'student' ? 'student'
          : (rule?.postStudyRule?.category || 'post_study_open');
    setActiveVisa(state, {
      code: opts.visaCode || (cat === 'student' ? (rule?.studyVisaCode || 'Student') : cat === 'work_sponsored' ? (rule?.workVisaCode || 'Work') : (rule?.postStudyRule?.code || 'Post-Study')),
      label: opts.visaLabel || (cat === 'student' ? `Visa Pelajar ${rule?.studyVisaCode || ''}`.trim() : cat === 'work_sponsored' ? `Visa Kerja ${rule?.workVisaCode || ''}`.trim() : (rule?.postStudyRule?.label || 'Visa Sementara')),
      archetype: rule?.visaArchetype || 'open_post_study',
      category: cat,
      country,
      yearsLeft: yrs,
      partTimeOnly: cat === 'post_study_limited',
      homeResidency2Y: prevHome2Y,
      homeResidencyYearsLeft: prevHomeYears,
      blockedAccountAmount: prevBlocked
    });
  } else if (reason === 'emigrasi') {
    const ps = rule?.postStudyRule;
    const cat = ps ? ps.category : 'post_study_limited';
    const yrs = ps ? Math.max(1, Math.round(ps.years || 1)) : 1;
    setActiveVisa(state, {
      code: ps?.code || (rule?.workVisaCode || 'Job Seeker'),
      label: ps?.label || `Izin Cari Kerja ${country}`,
      archetype: rule?.visaArchetype || 'open_post_study',
      category: cat,
      country,
      yearsLeft: yrs,
      partTimeOnly: Boolean(ps?.partTimeOnly),
      homeResidency2Y: prevHome2Y,
      homeResidencyYearsLeft: prevHomeYears,
      blockedAccountAmount: prevBlocked
    });
  } else if (reason.startsWith('kuliah_')) {
    const sv = computeStudyVisa(country, {
      scholarshipId: opts.scholarshipId || '',
      isFulbright: Boolean(opts.isFulbright),
      years: opts.durationYears || 4,
      blockedAccountAmount: prevBlocked
    });
    setActiveVisa(state, sv || {
      code: 'Student Visa',
      label: `Visa Pelajar ${country}`,
      category: 'student',
      country,
      yearsLeft: 4
    });
  }
  if (state.char.bpjsStatus && state.char.bpjsStatus !== 'nonaktif_ln') {
    state.char.bpjsStatusPrev = state.char.bpjsStatus;
    state.char.bpjsStatus = 'nonaktif_ln';
  }

  let terminatedJob = null;
  if (state.career?.jobId && !state.career.isRemote) {
    terminatedJob = state.career.title || 'Pekerjaan Lokal';
    const s1Done = hasS1Degree(state);
    state.career.history = state.career.history || [];
    state.career.history.push({
      title: state.career.title,
      company: state.career.company,
      years: state.career.years || 0,
      postS1: s1Done,
      resignedForAbroad: true
    });
    if (s1Done) {
      state.career.postS1WorkYears = (state.career.postS1WorkYears || 0) + (state.career.years || 0);
    }
    state.career.jobId = null;
    state.career.title = null;
    state.career.company = null;
    state.career.salary = 0;
    state.career.years = 0;
    state.career.yearsInLevel = 0;
    state.career.isAsn = null;
    state.career.asnProbation = false;
    state.career.isMil = null;
    state.career.isPolitik = false;
    state.career.coworkers = [];
  }
  if (state.career?.partTime && !state.career.partTime.isRemote && reason === 'emigrasi') {
    state.career.partTime = null;
  }

  let terminatedSchool = null;
  if (!preserveSchool && ['aktif_sekolah', 'aktif_kuliah'].includes(state.edu?.statusAktif) && state.edu.region !== 'ABROAD') {
    terminatedSchool = state.edu.institusi?.name || state.edu.jenjangAktif;
    state.edu.statusAktif = 'drop_out';
    state.edu.beasiswa = { ...(state.edu.beasiswa || {}), aktif: false };
    state.edu.classmates = [];
    state.edu.teachers = [];
  }

  return { country, abroadCity, terminatedJob, terminatedSchool };
}

export function returnCharacterToIndonesia(state, opts = {}) {
  ensureAbroadEduFields(state);
  const prevCountry = state.char.country;
  // Lock #4: Kembalikan deposit Blocked Account Jerman otomatis saat pulang (normal atau paksa)
  if ((state.char.visa?.blockedAccountAmount || 0) > 0) {
    refundBlockedAccount(state, opts.refundReason || 'pulang ke Indonesia');
  }
  // Lock #3: Pertahankan kewajiban pulang J-1 (homeResidency2Y & homeResidencyYearsLeft) agar bisa dilunasi di Indonesia
  const keepHome2Y = Boolean(state.char.visa?.homeResidency2Y);
  const keepHomeYrs = Math.max(0, Math.round(state.char.visa?.homeResidencyYearsLeft || 0));

  state.char.country = 'Indonesia';
  state.char.abroadCity = null;
  state.char.visa = {
    ...makeDefaultVisaObj('Indonesia'),
    homeResidency2Y: keepHome2Y,
    homeResidencyYearsLeft: keepHome2Y ? (keepHomeYrs > 0 ? keepHomeYrs : 2) : 0,
    blockedAccountAmount: 0
  };
  syncLegacyVisaFields(state);
  if (state.career?.jobId && state.career.isAbroadJob && !state.career.isRemote) {
    const s1Done = hasS1Degree(state);
    state.career.history = state.career.history || [];
    state.career.history.push({
      title: state.career.title,
      company: state.career.company,
      years: state.career.years || 0,
      postS1: s1Done,
      returnedFromAbroad: true,
      country: prevCountry
    });
    if (s1Done) {
      state.career.postS1WorkYears = (state.career.postS1WorkYears || 0) + (state.career.years || 0);
    }
    state.career.jobId = null;
    state.career.title = null;
    state.career.company = null;
    state.career.salary = 0;
    state.career.years = 0;
    state.career.yearsInLevel = 0;
    state.career.isAbroadJob = false;
    state.career.abroadCountry = null;
    state.career.isRemote = false;
    state.career.isAsn = null;
    state.career.asnProbation = false;
    state.career.isMil = null;
    state.career.isPolitik = false;
    state.career.coworkers = [];
  }
  if (state.char.bpjsStatus === 'nonaktif_ln') {
    state.char.bpjsStatus = state.char.bpjsStatusPrev || 'tidak_punya';
  }
  if (opts.log) addLog(state, opts.log, { tone: opts.tone || 'normal' });
}

export function canUpgradeToPermanentResident(state) {
  ensureAbroadEduFields(state);
  if (!isCharacterAbroad(state)) return { ok: false, reason: 'Harus sedang berdomisili di luar negeri.' };
  const rule = getCountryRule(state.char.country);
  if (state.char.visaStatus === 'pr' || state.char.visa?.category === 'pr') {
    return { ok: false, reason: 'Sudah berstatus Permanent Resident (PR).' };
  }
  if (rule && rule.prAllowed === false) {
    return { ok: false, reason: `${rule.name} tidak menyediakan jalur Permanent Resident (PR) bagi WNA.` };
  }
  const minYears = rule?.prMinWorkYears || 5;
  if ((state.char.foreignWorkYears || 0) < minYears) {
    return { ok: false, reason: `Butuh minimal ${minYears} tahun kerja di ${rule?.name || state.char.country} (saat ini ${state.char.foreignWorkYears || 0}/${minYears} th).` };
  }
  if (state.char.skckClean === false) {
    return { ok: false, reason: 'Memerlukan catatan SKCK bersih.' };
  }
  if ((state.char.visa?.violationCount || 0) >= 3) {
    return { ok: false, reason: `Terlalu banyak pelanggaran visa (${state.char.visa.violationCount}×).` };
  }
  return { ok: true, reason: '', minYears };
}

export function upgradeToPermanentResident(state) {
  ensureAbroadEduFields(state);
  const elig = canUpgradeToPermanentResident(state);
  if (!elig.ok) return { ok: false, msg: elig.reason };
  const country = state.char.country;
  setActiveVisa(state, {
    code: 'PR',
    label: `Permanent Resident (${country})`,
    category: 'pr',
    country,
    yearsLeft: 0,
    partTimeOnly: false
  });
  applyStatDelta(state, { kebahagiaan: 12, stres: -8, repKeluarga: 6 });
  addLog(state, `Pengajuan disetujui! Aku resmi memperoleh status Permanent Resident (PR) di ${country} setelah ${state.char.foreignWorkYears} tahun bekerja dengan rekam jejak bersih.`, { tone: 'good' });
  return {
    ok: true,
    msg: `Resmi menjadi Permanent Resident di ${country}!`,
    resultCard: {
      title: 'Permanent Resident Disetujui!',
      ribbonTone: 'mint',
      body: `Selamat! Kamu kini memegang status Permanent Resident (PR) di ${country} dan dapat tinggal serta bekerja secara permanen.`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

function hasHighSchoolOrHigher(state) {
  const rankMap = SCHOOL_SELECTION_CONSTANTS.DEGREE_RANK || {};
  const check = (lbl) => {
    const s = String(lbl || '');
    if (!s) return false;
    if ((rankMap[s] || 0) >= 2) return true;
    return /\b(SMA|SMK|MA|Paket C|D3|D4|S1|Kedinasan|Profesi|S2|S3)\b/i.test(s);
  };
  if (check(state?.edu?.ijazahTertinggi)) return true;
  return (state?.edu?.ijazahList || []).some(check);
}

/** Lock #5: Jalur Ausbildung Jerman (3 th, digaji stipend, selesai → Job-Seeker 2 th) */
export function startAusbildungGermany(state) {
  ensureAbroadEduFields(state);
  if (isPlayerInPrison(state)) return { ok: false, msg: 'Tidak bisa mendaftar Ausbildung saat sedang menjalani hukuman penjara.' };
  if ((state.char.age || 0) < 17) return { ok: false, msg: 'Ausbildung Jerman minimal usia 17 tahun.' };
  if (!hasHighSchoolOrHigher(state)) return { ok: false, msg: 'Ausbildung Jerman memerlukan minimal ijazah SMA/SMK.' };
  const langDe = Number(state.char.languages?.jerman_arab || 0);
  if (langDe < 35) return { ok: false, msg: `Butuh Bahasa Jerman/Arab ≥ 35 (saat ini ${langDe}).` };
  if (state.char.skckClean === false) return { ok: false, msg: 'Ausbildung memerlukan catatan SKCK bersih.' };
  const year = currentYear(state);
  const fee = eraCost(32000000, year);
  const liquid = getAdultLiquidCash(state);
  if (liquid < fee) return { ok: false, msg: `Biaya keberangkatan Ausbildung ${rp(fee)} (dana likuid tersedia ${rp(liquid)}).` };
  if ((state.finance?.cash || 0) < fee) {
    withdrawFromBank(state, fee - Math.max(0, state.finance?.cash || 0), { desc: 'Tarik dana keberangkatan Ausbildung Jerman' });
  }
  const sp = spendMoney(state, 'Pendidikan', 'Biaya keberangkatan & administrasi Ausbildung Jerman', fee, { mandatory: false });
  if (!sp.ok) return sp;

  relocateCharacterAbroad(state, {
    country: 'Jerman',
    abroadCity: 'Berlin',
    preserveSchool: false,
    reason: 'ausbildung',
    visa: {
      code: 'Ausbildung',
      label: 'Visa Ausbildung Jerman (3 th)',
      archetype: 'open_post_study',
      category: 'ausbildung',
      country: 'Jerman',
      yearsLeft: 3,
      ausbildungYearsLeft: 3,
      maxPartTimeHours: 20,
      partTimeOnly: false
    }
  });
  addLog(state, 'Aku resmi berangkat ke Jerman mengikuti program vokasi Ausbildung (3 tahun) dengan uang saku bulanan!', { tone: 'good' });
  return { ok: true, msg: 'Berangkat mengikuti Ausbildung Jerman (3 tahun)!', country: 'Jerman' };
}

/** Lock #5: Jalur WHV 462 Australia (usia 18–30, 1 th, bisa diperpanjang +1 th di sektor layanan) */
export function startWhvAustralia(state) {
  ensureAbroadEduFields(state);
  if (isPlayerInPrison(state)) return { ok: false, msg: 'Tidak bisa mendaftar WHV Australia saat sedang menjalani hukuman penjara.' };
  const age = state.char.age || 0;
  if (age < 18 || age > 30) return { ok: false, msg: `WHV 462 Australia hanya untuk usia 18–30 tahun (saat ini ${age} th).` };
  const langEn = Number(state.char.languages?.inggris || 0);
  if (langEn < 35) return { ok: false, msg: `Butuh Bahasa Inggris ≥ 35 (saat ini ${langEn}).` };
  if (state.char.skckClean === false) return { ok: false, msg: 'WHV 462 Australia memerlukan catatan SKCK bersih.' };
  const year = currentYear(state);
  const fee = eraCost(42000000, year);
  const liquid = getAdultLiquidCash(state);
  if (liquid < fee) return { ok: false, msg: `Biaya awal WHV 462 ${rp(fee)} (dana likuid tersedia ${rp(liquid)}).` };
  if ((state.finance?.cash || 0) < fee) {
    withdrawFromBank(state, fee - Math.max(0, state.finance?.cash || 0), { desc: 'Tarik dana keberangkatan WHV Australia' });
  }
  const sp = spendMoney(state, 'Lainnya', 'Biaya visa & keberangkatan WHV 462 Australia', fee, { mandatory: false });
  if (!sp.ok) return sp;

  relocateCharacterAbroad(state, {
    country: 'Australia',
    abroadCity: 'Melbourne',
    preserveSchool: false,
    reason: 'whv',
    visa: {
      code: 'WHV 462',
      label: 'Working Holiday Visa 462',
      archetype: 'open_post_study',
      category: 'whv',
      country: 'Australia',
      yearsLeft: 1,
      whvExtended: false,
      maxPartTimeHours: 40,
      partTimeOnly: false
    }
  });
  addLog(state, 'Aku berangkat ke Australia dengan Working Holiday Visa (WHV 462) selama 1 tahun! Bekerja di sektor layanan membuka peluang perpanjangan +1 tahun.', { tone: 'good' });
  return { ok: true, msg: 'Berangkat dengan WHV 462 Australia (1 tahun)!', country: 'Australia' };
}

export function extendWhvAustralia(state) {
  ensureAbroadEduFields(state);
  const v = state.char.visa;
  if (!v || v.category !== 'whv') return { ok: false, msg: 'Bukan pemegang WHV 462 aktif.' };
  if (v.whvExtended) return { ok: false, msg: 'WHV 462 sudah pernah diperpanjang 1 kali.' };
  const inLayanan = Boolean(state.career?.jobId && state.career.abroadGroup === 'layanan');
  if (!inLayanan) return { ok: false, msg: 'Perpanjangan WHV 462 mensyaratkan kerja aktif di sektor layanan/hospitality/manufaktur.' };
  v.whvExtended = true;
  v.yearsLeft = Math.max(1, Math.round((v.yearsLeft || 0) + 1));
  syncLegacyVisaFields(state);
  addLog(state, 'Pengajuan perpanjangan WHV 462 Australia disetujui (+1 tahun)!', { tone: 'good' });
  return { ok: true, msg: 'WHV 462 berhasil diperpanjang +1 tahun!' };
}

export function applyLpdpPermitOrExemption(state, mode, opts = {}) {
  ensureAbroadEduFields(state);
  const edu = state.edu;
  if (!['lpdp_wajib_pulang_2n', 'lpdp_wajib_pulang_2n1'].includes(edu.bondRule)) {
    return { ok: false, msg: 'Tidak sedang terikat aturan ikatan dinas LPDP.' };
  }
  if (mode === 'permit') {
    const reqYears = clamp(Number(opts.years) || 1, 1, ABROAD_FUNDING_CONSTANTS.LPDP_MAX_PERMIT_YEARS);
    const remaining = ABROAD_FUNDING_CONSTANTS.LPDP_MAX_PERMIT_YEARS - (edu.permitYearsUsed || 0);
    if (remaining <= 0) {
      return { ok: false, msg: 'Kuota izin magang/riset sementara LPDP (maks. 2 tahun / 24 bulan) sudah habis.' };
    }
    const grantYears = Math.min(reqYears, remaining);
    edu.permitYearsUsed = (edu.permitYearsUsed || 0) + grantYears;
    edu.bondStatus = 'permit';
    edu.permitYearsLeft = (edu.permitYearsLeft || 0) + grantYears;
    addLog(state, `LPDP menyetujui izin magang/riset sementara selama ${grantYears} tahun (total terpakai ${edu.permitYearsUsed}/${ABROAD_FUNDING_CONSTANTS.LPDP_MAX_PERMIT_YEARS} tahun).`, { tone: 'good' });
    return { ok: true, msg: `Izin magang/riset disetujui (${grantYears} th).`, grantYears };
  }
  if (mode === 'exemption') {
    const org = opts.org || ABROAD_FUNDING_CONSTANTS.LPDP_EXEMPT_ORGS[0];
    edu.bondStatus = 'exempt';
    edu.exemptOrg = org;
    addLog(state, `Pengabdianku di ${org} diakui sebagai pengecualian resmi ikatan dinas LPDP.`, { tone: 'good' });
    return { ok: true, msg: `Pengecualian disetujui (${org}).`, org };
  }
  return { ok: false, msg: 'Jenis pengajuan tidak valid.' };
}

export function triggerBondBreachPenalty(state, reasonText = 'menetap di luar negeri tanpa menyelesaikan masa pengabdian') {
  ensureAbroadEduFields(state);
  ensureFinanceState(state);
  const edu = state.edu;
  const year = currentYear(state);
  const isLpdp = edu.bondRule.startsWith('lpdp_');
  const baseDisbursed = edu.bondTotalDisbursed > 0
    ? edu.bondTotalDisbursed
    : eraCost(isLpdp ? 850000000 : 420000000, year);
  const penaltyDebt = Math.round(baseDisbursed * (isLpdp ? ABROAD_FUNDING_CONSTANTS.LPDP_BREACH_PENALTY_MULT : 0.9));

  edu.bondStatus = 'breached';
  edu.bondYearsLeft = 0;
  edu.pendingAbroadGradDecision = null;

  state.finance.loans = state.finance.loans || [];
  state.finance.loans.push({
    id: `bond_breach_${year}_${Date.now()}`,
    kind: 'bond_penalty',
    label: isLpdp ? 'Ganti Rugi Pelanggaran Ikatan LPDP' : 'Ganti Rugi Beasiswa Wajib Pulang',
    principal: penaltyDebt,
    amount: penaltyDebt,
    rate: 0.08,
    tenorLeft: 5,
    annualInstallment: Math.max(100000, Math.round((penaltyDebt * 1.18) / 5)),
    reportsSlik: true,
    ojkCapped: false,
    isPinjol: false,
    missedCount: 0,
    restructured: false,
    reportedOjk: false,
    paidThisYear: false,
    isBondPenalty: true
  });

  if (!state.career.blacklist.includes('asn_bumn')) {
    state.career.blacklist.push('asn_bumn');
  }
  grantTrait(state, 'pelanggar_ikatan', {
    reason: isLpdp ? 'Melanggar ikatan pengabdian LPDP.' : 'Melanggar kewajiban pulang beasiswa.',
    silent: true
  });
  applyStatDelta(state, {
    repKeluarga: -20,
    repKampung: -18,
    repSekolah: -15,
    integritas: -22,
    stres: 18,
    kebahagiaan: -8
  });
  getParents(state).forEach((p) => {
    p.closeness = clamp((p.closeness ?? 60) - 18);
    p.trust = clamp((p.trust ?? 60) - 22);
    p.memories = p.memories || [];
    p.memories.unshift(`Kecewa karena pelanggaran ikatan beasiswa (${year})`);
  });

  if (!Array.isArray(state.delayedQueue)) state.delayedQueue = [];
  if (!state.delayedQueue.some((d) => d.eventId === 'cb_audit_ikatan_dinas')) {
    state.delayedQueue.push({
      eventId: 'cb_audit_ikatan_dinas',
      triggerAge: (state.char.age || 22) + 2,
      originId: null,
      originSummary: `Pelanggaran ikatan dinas (${reasonText})`
    });
  }

  addLog(state, `Sanksi berat! Karena ${reasonText}, aku ditagih ganti rugi ${rp(penaltyDebt)}, masuk blacklist ASN/BUMN, dan menyandang stigma Pelanggar Ikatan.`, { tone: 'bad' });
  return { ok: true, breached: true, penaltyDebt, blacklisted: 'asn_bumn' };
}

export function resolveAbroadGraduationDecision(state, decision, opts = {}) {
  ensureAbroadEduFields(state);
  const edu = state.edu;
  const bondRule = edu.bondRule || 'bebas';
  const hasBond = ['lpdp_wajib_pulang_2n', 'lpdp_wajib_pulang_2n1', 'wajib_pulang_2th'].includes(bondRule);
  const dur = Math.max(
    1,
    Number(
      edu?.targetDurationYears
      || SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[edu?.degreeLevel]
      || SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS.KULIAH
      || 4
    )
  );

  edu.pendingAbroadGradDecision = null;
  grantTrait(state, 'wawasan_global', {
    reason: `Lulus dari ${edu.institusi?.name || 'perguruan tinggi luar negeri'}.`,
    silent: true
  });

  if (decision === 'return_id') {
    returnCharacterToIndonesia(state, {
      log: `Aku kembali ke Indonesia membawa ijazah dari ${edu.institusi?.name || 'luar negeri'} dan wawasan global.`,
      tone: 'good'
    });
    if (hasBond) {
      const yrs = edu.bondYearsLeft > 0
        ? edu.bondYearsLeft
        : (bondRule === 'lpdp_wajib_pulang_2n' ? dur * 2 : bondRule === 'lpdp_wajib_pulang_2n1' ? dur * 2 + 1 : 2);
      edu.bondYearsLeft = yrs;
      edu.bondStatus = 'active';
      addLog(state, `Masa pengabdian wajib di Indonesia dimulai (${yrs} tahun).`, { tone: 'normal' });
    } else {
      edu.bondStatus = 'fulfilled';
    }
    applyStatDelta(state, { repKeluarga: 10, kebahagiaan: 8 });
    return { ok: true, action: 'return_id', bondYearsLeft: edu.bondYearsLeft, breached: false };
  }

  if (decision === 'stay_abroad') {
    const gradCountry = state.char.country;
    const gradYear = currentYear(state);
    const psResult = computePostStudyVisa(gradCountry, {
      degreeLevel: edu.degreeLevel || 'S1',
      majorId: edu.jurusan?.id || edu.majorId || '',
      majorRumpun: edu.jurusan?.rumpun || '',
      graduationYear: gradYear,
      age: state.char.age || 22,
      homeResidency2Y: Boolean(state.char.visa?.homeResidency2Y)
    });

    // Jika wajib pulang J-1 Fulbright, tidak boleh langsung lanjut kerja di AS
    if (psResult.mustReturnHome) {
      returnCharacterToIndonesia(state, {
        log: `${psResult.reason} Aku otomatis pulang ke Indonesia untuk memenuhi kewajiban 2 tahun.`,
        tone: 'warn'
      });
      if (hasBond) {
        const yrs = edu.bondYearsLeft > 0 ? edu.bondYearsLeft : 2;
        edu.bondYearsLeft = yrs;
        edu.bondStatus = 'active';
      }
      return { ok: true, action: 'return_id', mustReturnHome: true, reason: psResult.reason, breached: false };
    }

    // Lock #4: Kembalikan deposit Blocked Account Jerman saat lulus & meninggalkan status pelajar
    if ((state.char.visa?.blockedAccountAmount || 0) > 0) {
      refundBlockedAccount(state, 'lulus kuliah');
    }

    const applyPostStudy = () => {
      if (state.char.visaStatus === 'work' || state.char.visaStatus === 'pr') return;
      if (psResult.visa) {
        setActiveVisa(state, psResult.visa);
      } else {
        // Negara tanpa visa pasca-studi otomatis (mis. Tiongkok/Mesir/Arab Saudi/AU di atas batas usia)
        setActiveVisa(state, {
          code: 'Grace Period',
          label: 'Masa Tenggang Pasca-Studi',
          category: 'grace_period',
          country: gradCountry,
          yearsLeft: 1,
          partTimeOnly: true
        });
      }
    };

    if (!hasBond || edu.bondStatus === 'exempt' || edu.bondStatus === 'permit' || opts.permitGranted || opts.exemptGranted) {
      if (opts.permitGranted) applyLpdpPermitOrExemption(state, 'permit', { years: opts.permitYears || 1 });
      if (opts.exemptGranted) applyLpdpPermitOrExemption(state, 'exemption', { org: opts.exemptOrg });
      edu.bondStatus = !hasBond ? 'fulfilled' : edu.bondStatus;
      applyPostStudy();
      const vMsg = state.char.visa?.label
        ? `${state.char.visa.label} aktif (${state.char.visa.yearsLeft} th).`
        : (psResult.reason || '');
      addLog(state, `Aku memilih menetap di ${gradCountry} setelah lulus${!hasBond ? ' tanpa ikatan pulang.' : ' dengan izin/pengecualian resmi.'} ${vMsg}`, { tone: psResult.visa ? 'good' : 'warn' });
      return {
        ok: true,
        action: 'stay_abroad',
        breached: false,
        penaltyDebt: 0,
        visaStatus: state.char.visaStatus,
        visaYearsLeft: state.char.visaYearsLeft,
        visa: state.char.visa
      };
    }
    const pen = triggerBondBreachPenalty(state, 'menetap/bekerja di luar negeri tanpa menyelesaikan masa wajib pulang');
    applyPostStudy();
    return {
      ok: true,
      action: 'stay_abroad',
      ...pen,
      visaStatus: state.char.visaStatus,
      visaYearsLeft: state.char.visaYearsLeft,
      visa: state.char.visa
    };
  }

  return { ok: false, msg: 'Keputusan pasca-lulus tidak dikenali.' };
}

function applyHeldPromotionIfEligible(state) {
  const edu = state?.edu;
  if (!edu || edu.tuitionArrears || !edu._heldPromotion) return false;
  const held = edu._heldPromotion;
  edu._heldPromotion = null;
  if (held.year !== currentYear(state)) return false;
  if (!['aktif_sekolah', 'aktif_kuliah'].includes(edu.statusAktif)) return false;
  if (held.isUni) {
    edu.studyYear = held.curStudyYear + 1;
    edu.kelasAtauSemester = (edu.studyYear - 1) * 2 + 1;
    addLog(state, 'Karena tunggakan UKT telah lunas, kenaikan tingkatmu tahun ini kembali diproses!', { tone: 'good' });
    return true;
  }
  if (edu.statusAktif === 'aktif_sekolah' && !((held.nilaiRapor < 45) && held.jenjang !== 'SD/MI')) {
    edu.kelasAtauSemester += 1;
    addLog(state, 'Karena tunggakan SPP telah lunas, kenaikan kelasmu tahun ini kembali diproses!', { tone: 'good' });
    return true;
  }
  return false;
}

export function resolveTuitionArrearsChoice(state, choiceId, opts = {}) {
  ensureAbroadEduFields(state);
  ensureFinanceState(state);
  const edu = state.edu;
  const arr = edu.tuitionArrears;
  if (!arr) return { ok: false, msg: 'Tidak ada tagihan SPP/UKT tertunggak.' };

  const amount = Math.max(0, Math.round(arr.amount || 0));
  const isSD = edu.jenjangAktif === 'SD/MI';
  const isUni = edu.statusAktif === 'aktif_kuliah';
  const year = currentYear(state);
  const rng = getRng(state);

  if (choiceId === 'parent_help') {
    if (arr.parentHelpTried) {
      return { ok: false, resolved: false, alreadyTried: true, msg: 'Bantuan orang tua untuk tagihan tunggakan ini sudah diajukan sebelumnya.' };
    }
    const parents = getParents(state);
    if (!parents.length || state.char.kkStatus === 'dicoret') {
      return { ok: false, msg: 'Tidak ada dukungan finansial orang tua yang tersedia.' };
    }
    arr.parentHelpTried = true;
    const sup = canParentsSupport(state, amount);
    if (sup.ok) {
      edu.tuitionArrears = null;
      applyHeldPromotionIfEligible(state);
      addLog(state, `Orang tuaku turun tangan melunasi tunggakan SPP/UKT sebesar ${rp(amount)}.`, { tone: 'good' });
      parents.forEach((p) => { p.stress = clamp((p.stress ?? 30) + 10); });
      return { ok: true, resolved: true, msg: 'Orang tua berhasil melunasi tunggakan SPP/UKT.' };
    }
    const partialCap = Math.max(0, Math.round(getParentsSupportCapacity(state) * 0.4));
    const partial = Math.min(Math.round(amount * 0.4), partialCap);
    if (partial <= 0) {
      addLog(state, 'Orang tuaku sedang tidak memiliki dana lebih untuk membantu tunggakan SPP/UKT kali ini.', { tone: 'warn' });
      return { ok: false, resolved: false, remaining: amount, msg: 'Orang tua belum mampu membantu biaya tunggakan ini.' };
    }
    arr.amount = Math.max(0, amount - partial);
    addLog(state, `Orang tuaku hanya mampu membantu sebagian (${rp(partial)}). Sisa tunggakan: ${rp(arr.amount)}.`, { tone: 'warn' });
    return { ok: true, resolved: false, remaining: arr.amount, msg: `Bantuan orang tua masuk ${rp(partial)}, sisa ${rp(arr.amount)}.` };
  }

  if (choiceId === 'relief_ukt') {
    const inst = edu.institusi || {};
    const base = inst.isAbroad
      ? TUITION_CONSTANTS.RELIEF_BASE_CHANCE_ABROAD
      : inst.group === 'negeri'
        ? TUITION_CONSTANTS.RELIEF_BASE_CHANCE_NEGERI
        : TUITION_CONSTANTS.RELIEF_BASE_CHANCE_SWASTA;
    const isPrasejahtera = ['miskin', 'menengah_bawah'].includes(state.char.strata);
    const hasOpenParent = getParents(state).some((p) => (p.openMinded ?? 50) >= 50 || (p.closeness ?? 50) >= 65);
    const chance = clamp(base + (isPrasejahtera ? 0.2 : -0.1) + (hasOpenParent ? 0.08 : -0.05), 0.1, 0.95);
    const approved = opts.forceSuccess !== undefined ? Boolean(opts.forceSuccess) : rng.chance(chance);
    if (approved) {
      const discount = isPrasejahtera ? 0.65 : TUITION_CONSTANTS.RELIEF_DISCOUNT_DEFAULT;
      const newAmt = Math.round(amount * (1 - discount));
      edu.tuitionDiscountRatio = Math.max(edu.tuitionDiscountRatio || 0, discount);
      arr.amount = newAmt;
      if ((state.finance.cash || 0) >= newAmt && newAmt > 0) {
        spendMoney(state, 'Pendidikan', 'Pelunasan SPP/UKT pasca keringanan', newAmt, { mandatory: true });
        edu.tuitionArrears = null;
        applyHeldPromotionIfEligible(state);
        addLog(state, `Pengajuan keringanan/SKTM disetujui (${Math.round(discount * 100)}%) dan sisa ${rp(newAmt)} langsung terlunasi.`, { tone: 'good' });
        return { ok: true, resolved: true, discounted: true, msg: 'Keringanan disetujui dan tagihan lunas.' };
      }
      if (newAmt === 0) {
        edu.tuitionArrears = null;
        applyHeldPromotionIfEligible(state);
      }
      addLog(state, `Pengajuan keringanan/SKTM disetujui! Tagihan dipangkas menjadi ${rp(newAmt)}.`, { tone: 'good' });
      return { ok: true, resolved: newAmt === 0, remaining: newAmt, discounted: true, msg: `Tagihan turun menjadi ${rp(newAmt)}.` };
    }
    addLog(state, 'Pengajuan keringanan SPP/UKT ditolak karena berkas ekonomi dinilai belum memenuhi syarat.', { tone: 'warn' });
    return { ok: false, resolved: false, msg: 'Keringanan UKT/SPP ditolak pihak kampus/sekolah.' };
  }

  if (choiceId === 'mid_scholarship') {
    const scoreOk = isUni
      ? (edu.ipk || 0) >= TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_IPK
      : (edu.nilaiRapor || 0) >= TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_RAPOR;
    if (!scoreOk) {
      return {
        ok: false,
        msg: isUni
          ? `IPK minimal ${TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_IPK} (saat ini ${(edu.ipk || 0).toFixed(2)}).`
          : `Rapor minimal ${TUITION_CONSTANTS.MID_SCHOLARSHIP_MIN_RAPOR} (saat ini ${edu.nilaiRapor || 0}).`
      };
    }
    edu.beasiswa = {
      aktif: true,
      nama: isUni ? 'Beasiswa Prestasi Tengah Studi' : 'Beasiswa Prestasi Yayasan',
      jenis: 'tengah_jalan',
      fundingType: 'beasiswa_lain',
      validLevel: isUni ? 'KULIAH' : 'SEKOLAH',
      domesticOnly: edu.region !== 'ABROAD',
      cakupan: 'penuh',
      syaratMin: isUni ? 3.2 : 80,
      peringatan: 0
    };
    edu.tuitionArrears = null;
    applyHeldPromotionIfEligible(state);
    addLog(state, `Berkat nilai akademik tinggi, aku lolos ${edu.beasiswa.nama} dan tunggakan tahun ini terhapus!`, { tone: 'good' });
    return { ok: true, resolved: true, msg: `Lolos ${edu.beasiswa.nama}!` };
  }

  if (choiceId === 'self_effort') {
    const cash = Math.max(0, state.finance.cash || 0);
    if (cash >= amount) {
      spendMoney(state, 'Pendidikan', 'Pelunasan mandiri tunggakan SPP/UKT', amount, { mandatory: true });
      edu.tuitionArrears = null;
      applyHeldPromotionIfEligible(state);
      addLog(state, `Aku melunasi sendiri tunggakan SPP/UKT sebesar ${rp(amount)}.`, { tone: 'good' });
      return { ok: true, resolved: true, msg: 'Tunggakan terlunasi dari dana pribadi.' };
    }
    const hustle = eraCost(TUITION_CONSTANTS.SELF_PARTTIME_EARNING_YEARLY, year);
    addIncome(state, 'Gaji', 'Usaha mandiri / kerja serabutan bayar SPP/UKT', hustle);
    applyStatDelta(state, { stres: 10, kesehatan: -4 });
    const nowCash = Math.max(0, state.finance.cash || 0);
    if (nowCash >= amount) {
      spendMoney(state, 'Pendidikan', 'Pelunasan mandiri tunggakan SPP/UKT', amount, { mandatory: true });
      edu.tuitionArrears = null;
      applyHeldPromotionIfEligible(state);
      addLog(state, `Aku bekerja keras mengumpulkan dana dan berhasil melunasi tunggakan SPP/UKT (${rp(amount)}).`, { tone: 'good' });
      return { ok: true, resolved: true, msg: 'Berhasil dilunasi lewat kerja keras mandiri.' };
    }
    if (opts.takeLoan && (state.char.age || 0) >= 18) {
      const gap = amount - nowCash;
      if (nowCash > 0) spendMoney(state, 'Pendidikan', 'Sebagian pelunasan SPP/UKT', nowCash, { mandatory: true });
      state.finance.loans = state.finance.loans || [];
      state.finance.loans.push({
        id: `tuition_loan_${year}_${Date.now()}`,
        kind: 'pinjol_legal',
        label: 'Pinjaman Dana Pendidikan',
        principal: gap,
        amount: gap,
        rate: 0.14,
        tenorLeft: 2,
        annualInstallment: Math.max(100000, Math.round((gap * 1.14) / 2)),
        reportsSlik: true,
        ojkCapped: true,
        isPinjol: true,
        missedCount: 0,
        restructured: false,
        reportedOjk: false,
        paidThisYear: false
      });
      edu.tuitionArrears = null;
      applyHeldPromotionIfEligible(state);
      addLog(state, `Kekurangan SPP/UKT (${rp(gap)}) ditutup lewat pinjaman dana pendidikan berbunga.`, { tone: 'warn' });
      return { ok: true, resolved: true, tookLoan: true, msg: `Kekurangan ditutup dengan pinjaman ${rp(gap)}.` };
    }
    arr.amount = Math.max(0, amount - nowCash);
    if (nowCash > 0) spendMoney(state, 'Pendidikan', 'Cicilan mandiri tunggakan SPP/UKT', nowCash, { mandatory: true });
    addLog(state, `Hasil kerja mandiri baru menutup sebagian tunggakan; sisa ${rp(arr.amount)}.`, { tone: 'warn' });
    return { ok: true, resolved: false, remaining: arr.amount, msg: `Masih kurang ${rp(arr.amount)}.` };
  }

  if (choiceId === 'cuti_kuliah') {
    if (!isUni) return { ok: false, msg: 'Cuti akademik hanya tersedia untuk mahasiswa kuliah.' };
    if ((edu.cutiUsed || 0) >= 2) return { ok: false, msg: 'Kuota cuti kuliah (2x) sudah habis.' };
    edu.cutiUsed = (edu.cutiUsed || 0) + 1;
    edu.statusAktif = 'cuti_kuliah';
    edu.tuitionArrears = null;
    edu._heldPromotion = null;
    if (Array.isArray(state.modalQueue)) {
      state.modalQueue = state.modalQueue.filter((m) => m.type !== 'edu_quiz');
    }
    addLog(state, 'Aku mengambil cuti kuliah satu tahun untuk menata ulang biaya pendidikan.', { tone: 'warn' });
    return { ok: true, resolved: true, msg: 'Status beralih ke Cuti Kuliah.' };
  }

  if (choiceId === 'accept_warning') {
    if (isSD) {
      edu.tuitionArrears = null;
      edu._heldPromotion = null;
      addLog(state, 'Karena masih jenjang SD, pihak sekolah tetap melindungiku dari DO dan memberikan dispensasi cicilan bersama orang tua.', { tone: 'warn' });
      return { ok: true, resolved: true, immuneSD: true, msg: 'Jenjang SD kebal Drop Out.' };
    }
    arr.warnings = (arr.warnings || 1) + 1;
    if (arr.warnings >= 2) {
      edu.statusAktif = 'drop_out';
      edu.beasiswa = { ...(edu.beasiswa || {}), aktif: false };
      edu.tuitionArrears = null;
      edu._heldPromotion = null;
      if (Array.isArray(state.modalQueue)) {
        state.modalQueue = state.modalQueue.filter((m) => m.type !== 'edu_quiz');
      }
      applyStatDelta(state, { kebahagiaan: -14, stres: 10, repKeluarga: -12 });
      addLog(state, `Karena tunggakan SPP/UKT tidak teratasi setelah peringatan, aku resmi dijatuhi Drop Out dari ${edu.institusi?.name || edu.jenjangAktif}.`, { tone: 'bad' });
      return { ok: true, resolved: true, droppedOut: true, msg: 'Drop Out akibat tunggakan berlarut.' };
    }
    return { ok: true, resolved: false, warnings: arr.warnings, msg: 'Peringatan tunggakan dicatat.' };
  }

  return { ok: false, msg: 'Opsi penyelesaian tunggakan tidak dikenali.' };
}

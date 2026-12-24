// Katalog Karier, Visa & Indeks Ekonomi Negara Tujuan Luar Negeri
// Sumber ekonomi, pajak & bahasa diturunkan dari visa-rules-data.js (tanpa circular dependency).
import {
  ABROAD_COUNTRIES,
  getCountryRule,
  getVisaCategoryBadge
} from './visa-rules-data.js?v=v13';

export const ABROAD_SECTORS = [
  { id: 'semua', label: 'Semua' },
  { id: 'layanan', label: 'Layanan & Visa' },
  { id: 'profesional', label: 'Profesional & Riset' },
  { id: 'remote', label: 'Remote Global' }
];

const _BUILT_ECONOMY_INDEX = {};
for (const c of ABROAD_COUNTRIES) {
  _BUILT_ECONOMY_INDEX[c.name] = {
    label: c.name,
    salaryMult: c.salaryMult,
    livingCostMult: c.livingCostMult,
    taxRate: c.taxRate,
    currencyHint: c.currencyHint,
    healthInsuranceDiscount: c.healthInsuranceDiscount,
    prAllowed: c.prAllowed,
    prMinWorkYears: c.prMinWorkYears,
    langKey: c.langKey,
    langMin: c.langMin,
    visaArchetype: c.visaArchetype
  };
}
// Legacy alias for older saves
_BUILT_ECONOMY_INDEX['Jerman / Belanda'] = {
  label: 'Jerman / Belanda',
  salaryMult: 2.5,
  livingCostMult: 1.85,
  taxRate: 0.29,
  currencyHint: 'EUR',
  healthInsuranceDiscount: 0.84,
  prAllowed: true,
  prMinWorkYears: 5,
  langKey: 'jerman_arab',
  langMin: 45,
  visaArchetype: 'open_post_study'
};
_BUILT_ECONOMY_INDEX.DEFAULT = {
  label: 'Luar Negeri',
  salaryMult: 2.2,
  livingCostMult: 1.8,
  taxRate: 0.18,
  currencyHint: 'USD',
  healthInsuranceDiscount: 0.75,
  prAllowed: true,
  prMinWorkYears: 5,
  langKey: 'inggris',
  langMin: 45,
  visaArchetype: 'open_post_study'
};

export const ABROAD_ECONOMY_INDEX = _BUILT_ECONOMY_INDEX;

export function getAbroadEconomyProfile(country) {
  if (!country) return ABROAD_ECONOMY_INDEX.DEFAULT;
  if (ABROAD_ECONOMY_INDEX[country]) return ABROAD_ECONOMY_INDEX[country];
  const rule = getCountryRule(country);
  if (rule && ABROAD_ECONOMY_INDEX[rule.name]) return ABROAD_ECONOMY_INDEX[rule.name];
  return { ...ABROAD_ECONOMY_INDEX.DEFAULT, label: String(country) };
}

export function getAbroadVisaLabel(visaStatus, visaYearsLeft = 0, visaObj = null) {
  if (visaObj && visaObj.code) {
    const badge = getVisaCategoryBadge(visaObj);
    if (visaObj.category === 'pr') return `Permanent Resident (${visaObj.code})`;
    if (visaObj.category === 'work_sponsored') return `${visaObj.code} (${badge.label})`;
    if (['post_study_open', 'post_study_limited', 'grace_period', 'whv', 'ausbildung'].includes(visaObj.category)) {
      return `${visaObj.label || visaObj.code} (${Math.max(0, Math.round(Number(visaObj.yearsLeft) || 0))} th tersisa)`;
    }
    return visaObj.label || visaObj.code;
  }
  switch (visaStatus) {
    case 'student':
      return 'Visa Pelajar';
    case 'post_study':
      return `Visa Post-Study (${Math.max(0, Number(visaYearsLeft) || 0)} th tersisa)`;
    case 'work':
      return 'Visa Kerja';
    case 'pr':
      return 'Permanent Resident (PR)';
    default:
      return 'Tanpa Visa';
  }
}

const LANG_LABEL_MAP = {
  inggris: 'Bahasa Inggris',
  jepang: 'Bahasa Jepang',
  korea: 'Bahasa Korea',
  mandarin: 'Bahasa Mandarin',
  jerman_arab: 'Bahasa Jerman / Arab'
};

export function getCountryTargetLanguage(country) {
  const rule = getCountryRule(country);
  if (rule?.langKey) {
    return { key: rule.langKey, label: LANG_LABEL_MAP[rule.langKey] || 'Bahasa Inggris' };
  }
  return { key: 'inggris', label: 'Bahasa Inggris' };
}

export function checkAbroadLanguageReq(state, job) {
  const req = job?.langReq;
  if (!req) return { ok: true, missingLabel: '' };
  const langs = state?.char?.languages || {};
  const traits = state?.char?.traits || [];
  const hasGlobal = traits.includes('Wawasan Global') || state?.edu?.region === 'ABROAD';
  const inggrisLevel = Math.max(Number(langs.inggris || 0), hasGlobal ? 45 : 0);

  if (req.anyLocalOrEnglish) {
    const need = Number(req.anyLocalOrEnglish);
    const localLang = getCountryTargetLanguage(state?.char?.country);
    const localLevel = Number(langs[localLang.key] || 0);
    const best = Math.max(inggrisLevel, localLevel, Number(langs.jepang || 0), Number(langs.korea || 0), Number(langs.mandarin || 0), Number(langs.jerman_arab || 0));
    if (best < need) {
      return {
        ok: false,
        missingLabel: localLang.key !== 'inggris'
          ? `Butuh ${localLang.label} atau Inggris ≥ ${need}`
          : `Butuh Bahasa Inggris ≥ ${need}`
      };
    }
    return { ok: true, missingLabel: '' };
  }

  if (req.inggris && inggrisLevel < Number(req.inggris)) {
    return { ok: false, missingLabel: `Butuh Bahasa Inggris ≥ ${req.inggris}` };
  }
  return { ok: true, missingLabel: '' };
}

export const ABROAD_JOBS = [
  // === SEKTOR LAYANAN & VISA KETERAMPILAN ===
  {
    id: 'abroad_hospitality',
    title: 'Barista / Crew Hospitality',
    sector: 'layanan',
    abroadGroup: 'layanan',
    isAbroadJob: true,
    company: 'Global Hospitality Group',
    salary: 4200000,
    reqEdu: 'SMA',
    langReq: { inggris: 25 },
    skckClean: false,
    quizCat: 'korporat',
    ladder: ['Barista / Crew Hospitality', 'Senior Barista / Lead Crew', 'Shift Supervisor', 'Assistant Store Manager', 'Area Operations Manager'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqEdu: 'D3' }
    ]
  },
  {
    id: 'abroad_caregiver',
    title: 'Perawat Lansia / Caregiver',
    sector: 'layanan',
    abroadGroup: 'layanan',
    isAbroadJob: true,
    company: 'Senior Care International',
    salary: 5200000,
    reqEdu: 'SMK',
    langReq: { anyLocalOrEnglish: 30 },
    skckClean: true,
    quizCat: 'medis',
    ladder: ['Perawat Lansia / Caregiver', 'Senior Caregiver', 'Care Team Leader', 'Facility Coordinator', 'Care Center Manager'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqEdu: 'S1' }
    ]
  },
  {
    id: 'abroad_tokutei',
    title: 'Operator Manufaktur / Tokutei Ginou',
    sector: 'layanan',
    abroadGroup: 'layanan',
    isAbroadJob: true,
    company: 'Pacific Precision Manufacturing',
    salary: 5000000,
    reqEdu: 'SMA',
    langReq: { anyLocalOrEnglish: 30 },
    skckClean: true,
    quizCat: 'korporat',
    ladder: ['Operator Manufaktur', 'Teknisi Terampil (Tokutei II)', 'Line Leader', 'Production Supervisor', 'Plant Operations Manager'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqEdu: 'D3' }
    ]
  },
  {
    id: 'abroad_warehouse',
    title: 'Staf Gudang & Logistik',
    sector: 'layanan',
    abroadGroup: 'layanan',
    isAbroadJob: true,
    company: 'Metro Freight & Fulfillment',
    salary: 4600000,
    reqEdu: 'SMA',
    langReq: { inggris: 25 },
    skckClean: false,
    quizCat: 'korporat',
    ladder: ['Staf Gudang & Logistik', 'Inventory Specialist', 'Warehouse Lead', 'Logistics Supervisor', 'Regional Supply Manager'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqEdu: 'D3' }
    ]
  },

  // === SEKTOR PROFESIONAL & RISET GLOBAL ===
  {
    id: 'abroad_swe',
    title: 'Software Engineer Global',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    company: 'Helios Cloud Technologies',
    salary: 12500000,
    reqEdu: 'S1',
    minYear: 2000,
    minIntel: 68,
    bonusMajor: 'informatika',
    langReq: { inggris: 55 },
    skckClean: true,
    quizCat: 'korporat',
    ladder: ['Software Engineer Global', 'Senior Software Engineer', 'Staff Engineer', 'Engineering Manager', 'Director of Engineering', 'VP of Engineering'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3 },
      { minYears: 3, reqCert: 'cert_mgt', reqHint: 'Butuh Sertifikasi Manajemen Eksekutif.' }
    ]
  },
  {
    id: 'abroad_data_analyst',
    title: 'Data / Finance Analyst',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    company: 'Meridian Global Capital',
    salary: 11200000,
    reqEdu: 'S1',
    minIntel: 65,
    langReq: { inggris: 55 },
    skckClean: true,
    quizCat: 'bank',
    ladder: ['Data / Finance Analyst', 'Senior Analyst', 'Lead Quantitative Analyst', 'Analytics Manager', 'VP Data & Strategy'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqCert: 'cert_mgt' }
    ]
  },
  {
    id: 'abroad_consultant',
    title: 'Konsultan Multinasional',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    company: 'Apex Strategy Partners',
    salary: 13800000,
    reqEdu: 'S1',
    minIntel: 72,
    langReq: { inggris: 65 },
    skckClean: true,
    quizCat: 'korporat',
    ladder: ['Associate Consultant', 'Consultant', 'Engagement Manager', 'Associate Partner', 'Managing Partner'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3, reqCert: 'cert_mgt' }
    ]
  },
  {
    id: 'abroad_researcher',
    title: 'Peneliti / Postdoc Universitas',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    company: 'Global Research Institute',
    salary: 11800000,
    reqEdu: 'S2',
    minIntel: 75,
    langReq: { inggris: 65 },
    skckClean: true,
    quizCat: 'pendidikan',
    ladder: ['Peneliti / Postdoc', 'Research Fellow', 'Senior Research Scientist', 'Assistant Professor', 'Professor'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2, reqEdu: 'S3' },
      { minYears: 3, reqEdu: 'S3' },
      { minYears: 4, reqEdu: 'S3' }
    ]
  },
  {
    id: 'abroad_nurse_intl',
    title: 'Dokter / Perawat Internasional',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    company: 'St. Jude International Hospital',
    salary: 14500000,
    reqEdu: 'Profesi',
    minIntel: 70,
    bonusMajor: 'kedokteran',
    langReq: { inggris: 60 },
    skckClean: true,
    quizCat: 'medis',
    ladder: ['Clinician / Perawat Internasional', 'Senior Medical Officer', 'Attending Specialist', 'Head of Department', 'Chief Medical Officer'],
    promoRules: [
      { minYears: 2 },
      { minYears: 3 },
      { minYears: 3 },
      { minYears: 4 }
    ]
  },
  {
    id: 'abroad_io_staff',
    title: 'Staf Organisasi Internasional (PBB / World Bank / ADB)',
    sector: 'profesional',
    abroadGroup: 'profesional',
    isAbroadJob: true,
    lpdpExemptEligible: true,
    exemptOrg: 'Perserikatan Bangsa-Bangsa (PBB) / World Bank / ADB',
    company: 'United Nations & Multilateral Development',
    salary: 14200000,
    reqEdu: 'S1',
    minIntel: 74,
    langReq: { inggris: 70 },
    skckClean: true,
    quizCat: 'publik',
    ladder: ['Junior Professional Officer (P1)', 'Programme Officer (P2)', 'Policy Specialist (P3)', 'Senior Adviser (P4)', 'Director of Mission (D1)'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3, reqEdu: 'S2' },
      { minYears: 4, reqEdu: 'S2' }
    ]
  },

  // === JALUR REMOTE GLOBAL (TETAP BERJALAN SAAT PULANG KE INDONESIA) ===
  {
    id: 'abroad_remote_dev',
    title: 'Remote Global Software Developer',
    sector: 'remote',
    abroadGroup: 'remote',
    isAbroadJob: true,
    isRemote: true,
    company: 'Distributed Labs Inc.',
    salary: 10500000,
    reqEdu: 'D3',
    minYear: 2010,
    minIntel: 64,
    langReq: { inggris: 50 },
    skckClean: false,
    quizCat: 'korporat',
    ladder: ['Remote Global Developer', 'Senior Remote Developer', 'Staff Remote Engineer', 'Remote Principal Engineer'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 }
    ]
  },
  {
    id: 'abroad_remote_design',
    title: 'Remote Product & Design Specialist',
    sector: 'remote',
    abroadGroup: 'remote',
    isAbroadJob: true,
    isRemote: true,
    company: 'Northstar Creative Remote',
    salary: 8200000,
    reqEdu: 'SMA',
    minYear: 2012,
    langReq: { inggris: 45 },
    skckClean: false,
    quizCat: 'korporat',
    ladder: ['Remote Design Specialist', 'Senior Product Designer', 'Design Lead', 'Head of Remote Design'],
    promoRules: [
      { minYears: 2 },
      { minYears: 2 },
      { minYears: 3 }
    ]
  }
];

const INTL_NAME_POOLS = {
  jp: {
    L: ['Haruto', 'Ren', 'Kenji', 'Daiki', 'Sota', 'Kaito', 'Takumi', 'Riku'],
    P: ['Yui', 'Hana', 'Aoi', 'Sakura', 'Mio', 'Rin', 'Mei', 'Akari'],
    last: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Nakamura']
  },
  kr: {
    L: ['Min-jun', 'Ji-hoon', 'Hyun-woo', 'Dae-hyun', 'Seojun', 'Joon-ho'],
    P: ['Seo-yeon', 'Ji-woo', 'Ha-eun', 'Min-ji', 'Soo-jin', 'Hye-jin'],
    last: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang']
  },
  eu: {
    L: ['Lukas', 'Jonas', 'Max', 'Daan', 'Bram', 'Noah', 'Felix', 'Oliver'],
    P: ['Anna', 'Sophie', 'Emma', 'Julia', 'Clara', 'Hannah', 'Lotte', 'Mia'],
    last: ['Weber', 'Schmidt', 'Becker', 'De Vries', 'Bakker', 'Jansen', 'Fischer']
  },
  sg_my: {
    L: ['Wei Ming', 'Daniel', 'Marcus', 'Rohan', 'Amirul', 'Ryan', 'Kevin'],
    P: ['Mei Ling', 'Rachel', 'Chloe', 'Priya', 'Nurul', 'Grace', 'Samantha'],
    last: ['Tan', 'Lim', 'Lee', 'Ng', 'Wong', 'Goh', 'Rahman']
  },
  en: {
    L: ['Liam', 'Noah', 'Ethan', 'Oliver', 'James', 'Daniel', 'Lucas', 'Henry'],
    P: ['Olivia', 'Emma', 'Sophia', 'Amelia', 'Charlotte', 'Grace', 'Claire', 'Maya'],
    last: ['Miller', 'Wilson', 'Taylor', 'Anderson', 'Clark', 'Brooks', 'Bennett']
  }
};

export function pickInternationalName(rng, gender = 'L', country = '') {
  const low = String(country || '').toLowerCase();
  let poolKey = 'en';
  if (low.includes('jepang')) poolKey = 'jp';
  else if (low.includes('korea')) poolKey = 'kr';
  else if (low.includes('jerman') || low.includes('belanda')) poolKey = 'eu';
  else if (low.includes('singapura') || low.includes('malaysia') || low.includes('taiwan')) poolKey = 'sg_my';
  const pool = INTL_NAME_POOLS[poolKey];
  const firstList = gender === 'P' ? pool.P : pool.L;
  return `${rng.pick(firstList)} ${rng.pick(pool.last)}`;
}

/**
 * Garis Hidup — Katalog Terpusat 17 Negara Tujuan WNI & 6 Pola Visa (Archetypes)
 * Sumber kebenaran tunggal untuk Kuliah Luar Negeri, Emigrasi, Karier LN, dan Sistem Visa.
 * Murni data & helper murni (tanpa impor engine) agar bebas circular dependency.
 */

export const ABROAD_REGIONS = {
  asia_tenggara: { id: 'asia_tenggara', label: 'Asia Tenggara', shortLabel: 'ASEAN' },
  asia_timur: { id: 'asia_timur', label: 'Asia Timur', shortLabel: 'Asia Timur' },
  timur_tengah: { id: 'timur_tengah', label: 'Timur Tengah', shortLabel: 'Timur Tengah' },
  eropa: { id: 'eropa', label: 'Eropa', shortLabel: 'Eropa' },
  amerika_oseania: { id: 'amerika_oseania', label: 'Amerika & Oseania', shortLabel: 'Amerika/Oseania' },
};

/** 4 tab kawasan utama + Semua untuk filter chip mobile 390px */
export const REGION_FILTER_TABS = [
  { id: 'semua', label: 'Semua' },
  { id: 'asia', label: 'Asia' },
  { id: 'timur_tengah', label: 'Timur Tengah' },
  { id: 'eropa', label: 'Eropa' },
  { id: 'amerika_oseania', label: 'Amerika & Oseania' },
];

export const VISA_ARCHETYPES = {
  open_post_study: {
    id: 'open_post_study',
    label: 'Pasca-Studi Terbuka',
    desc: 'Lulusan mendapat izin kerja terbuka sementara untuk mencari sponsor tetap.',
  },
  stem_lottery: {
    id: 'stem_lottery',
    label: 'OPT & Lotre H-1B',
    desc: 'OPT 1 th (Non-STEM) / 3 th (STEM), lanjut sponsor lewat lotre tahunan H-1B.',
  },
  home_bound_exchange: {
    id: 'home_bound_exchange',
    label: 'Wajib Pulang (J-1)',
    desc: 'Beasiswa pertukaran mewajibkan pulang & menetap di Indonesia selama 2 tahun.',
  },
  limited_job_hunt: {
    id: 'limited_job_hunt',
    label: 'Cari Kerja Terbatas',
    desc: 'Izin pasca-studi hanya untuk melamar kerja / paruh waktu, wajib beralih ke sponsor.',
  },
  sponsor_only_no_pr: {
    id: 'sponsor_only_no_pr',
    label: 'Sponsor Penuh (Tanpa PR)',
    desc: 'Menetap penuh bergantung sponsor perusahaan, pajak penghasilan 0%, tidak ada jalur PR.',
  },
  study_focus_return: {
    id: 'study_focus_return',
    label: 'Fokus Studi & Pulang',
    desc: 'Visa belajar terjangkau tanpa jalur kerja pasca-studi permanen.',
  },
};

/**
 * 17 Negara Nyata Tujuan WNI
 * Semua durasi visa menggunakan BILANGAN BULAT (integer) agar selaras dengan loop +1 tahun.
 */
export const ABROAD_COUNTRIES = [
  // ── Asia Tenggara ──
  {
    id: 'sg',
    name: 'Singapura',
    region: 'asia_tenggara',
    regionTab: 'asia',
    abroadCity: 'Singapura',
    salaryMult: 2.8,
    livingCostMult: 2.3,
    taxRate: 0.08,
    currencyHint: 'SGD',
    healthInsuranceDiscount: 0.72,
    langKey: 'inggris',
    langMin: 60,
    emigrationCost: 110_000_000,
    visaArchetype: 'sponsor_only_no_pr',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 16,
    studyVisaCode: 'Student Pass',
    workVisaCode: 'EP / S-Pass',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'LTVP',
      label: 'LTVP (Cari Kerja)',
      years: 1,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Pajak rendah (~8%), sponsor EP/S-Pass ketat, PR selektif.',
  },
  {
    id: 'my',
    name: 'Malaysia',
    region: 'asia_tenggara',
    regionTab: 'asia',
    abroadCity: 'Kuala Lumpur',
    salaryMult: 1.5,
    livingCostMult: 1.15,
    taxRate: 0.14,
    currencyHint: 'MYR',
    healthInsuranceDiscount: 0.78,
    langKey: 'inggris',
    langMin: 40,
    emigrationCost: 45_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'EMGS Pass',
    workVisaCode: 'Employment Pass',
    postStudyRule: {
      category: 'post_study_open',
      code: 'Graduate Pass',
      label: 'Graduate Pass',
      years: 1,
      partTimeOnly: false,
    },
    specialPrograms: [],
    visaSummary: 'Biaya ramah, budaya dekat, Employment Pass untuk lulusan.',
  },

  // ── Asia Timur ──
  {
    id: 'jp',
    name: 'Jepang',
    region: 'asia_timur',
    regionTab: 'asia',
    abroadCity: 'Tokyo',
    salaryMult: 2.2,
    livingCostMult: 1.65,
    taxRate: 0.20,
    currencyHint: 'JPY',
    healthInsuranceDiscount: 0.75,
    langKey: 'jepang',
    langMin: 45,
    emigrationCost: 95_000_000,
    visaArchetype: 'limited_job_hunt',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 28,
    studyVisaCode: 'Student (Ryugaku)',
    workVisaCode: 'Engineer / SSW',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'Designated Activities',
      label: 'Designated Activities (Cari Kerja)',
      years: 1,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Paruh waktu 28 jam/mgg, pasca-studi 1 th terbatas (Engineer/SSW Tokutei Ginou).',
  },
  {
    id: 'kr',
    name: 'Korea Selatan',
    region: 'asia_timur',
    regionTab: 'asia',
    abroadCity: 'Seoul',
    salaryMult: 2.1,
    livingCostMult: 1.55,
    taxRate: 0.19,
    currencyHint: 'KRW',
    healthInsuranceDiscount: 0.75,
    langKey: 'korea',
    langMin: 45,
    emigrationCost: 90_000_000,
    visaArchetype: 'limited_job_hunt',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'D-2',
    workVisaCode: 'E-7 / E-9',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'D-10',
      label: 'D-10 (Job Seeker)',
      years: 2,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Pasca-studi D-10 hingga 2 th, beralih ke E-7 profesional atau E-9.',
  },
  {
    id: 'tw',
    name: 'Taiwan',
    region: 'asia_timur',
    regionTab: 'asia',
    abroadCity: 'Taipei',
    salaryMult: 1.75,
    livingCostMult: 1.25,
    taxRate: 0.12,
    currencyHint: 'TWD',
    healthInsuranceDiscount: 0.80,
    langKey: 'mandarin',
    langMin: 40,
    emigrationCost: 65_000_000,
    visaArchetype: 'limited_job_hunt',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'Resident ARC',
    workVisaCode: 'Work ARC',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'ARC Job-Seeker',
      label: 'ARC Pencari Kerja',
      years: 1,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Kuat di industri semikonduktor & manufaktur, ARC pencari kerja 1 th.',
  },
  {
    id: 'cn',
    name: 'Tiongkok',
    region: 'asia_timur',
    regionTab: 'asia',
    abroadCity: 'Beijing',
    salaryMult: 1.85,
    livingCostMult: 1.20,
    taxRate: 0.20,
    currencyHint: 'CNY',
    healthInsuranceDiscount: 0.72,
    langKey: 'mandarin',
    langMin: 45,
    emigrationCost: 70_000_000,
    visaArchetype: 'study_focus_return',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 16,
    studyVisaCode: 'X1',
    workVisaCode: 'Z-Visa',
    postStudyRule: null,
    specialPrograms: [],
    visaSummary: 'Biaya studi terjangkau (beasiswa CSC), izin kerja asing Z-Visa selektif.',
  },

  // ── Timur Tengah ──
  {
    id: 'eg',
    name: 'Mesir',
    region: 'timur_tengah',
    regionTab: 'timur_tengah',
    abroadCity: 'Kairo',
    salaryMult: 0.75,
    livingCostMult: 0.45,
    taxRate: 0.15,
    currencyHint: 'EGP',
    healthInsuranceDiscount: 0.65,
    langKey: 'jerman_arab',
    langMin: 40,
    emigrationCost: 28_000_000,
    visaArchetype: 'study_focus_return',
    prAllowed: false,
    prMinWorkYears: 99,
    blockedAccountCost: 0,
    maxPartTimeHours: 16,
    studyVisaCode: 'Student Visa',
    workVisaCode: 'Work Permit',
    postStudyRule: null,
    specialPrograms: [],
    visaSummary: 'Biaya hidup sangat murah (Al-Azhar Kairo), fokus studi & kembali ke RI.',
  },
  {
    id: 'ae',
    name: 'UEA (Dubai)',
    region: 'timur_tengah',
    regionTab: 'timur_tengah',
    abroadCity: 'Dubai',
    salaryMult: 3.1,
    livingCostMult: 2.05,
    taxRate: 0.0,
    currencyHint: 'AED',
    healthInsuranceDiscount: 0.80,
    langKey: 'inggris',
    langMin: 55,
    emigrationCost: 115_000_000,
    visaArchetype: 'sponsor_only_no_pr',
    prAllowed: false,
    prMinWorkYears: 99,
    blockedAccountCost: 0,
    maxPartTimeHours: 15,
    studyVisaCode: 'Student Residence',
    workVisaCode: 'Employment Visa',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'Job Seeker UAE',
      label: 'Izin Cari Kerja (60–90 hr)',
      years: 1,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Pajak penghasilan 0% (bebas pajak), sponsor penuh, tanpa jalur PR.',
  },
  {
    id: 'sa',
    name: 'Arab Saudi',
    region: 'timur_tengah',
    regionTab: 'timur_tengah',
    abroadCity: 'Riyadh',
    salaryMult: 2.6,
    livingCostMult: 1.55,
    taxRate: 0.0,
    currencyHint: 'SAR',
    healthInsuranceDiscount: 0.78,
    langKey: 'jerman_arab',
    langMin: 40,
    emigrationCost: 85_000_000,
    visaArchetype: 'sponsor_only_no_pr',
    prAllowed: false,
    prMinWorkYears: 99,
    blockedAccountCost: 0,
    maxPartTimeHours: 15,
    studyVisaCode: 'Student Iqama',
    workVisaCode: 'Work Iqama',
    postStudyRule: null,
    specialPrograms: [],
    visaSummary: 'Pajak penghasilan 0% (bebas pajak), visa Iqama terikat sponsor, tanpa PR.',
  },
  {
    id: 'tr',
    name: 'Turki',
    region: 'timur_tengah',
    regionTab: 'timur_tengah',
    abroadCity: 'Istanbul',
    salaryMult: 1.15,
    livingCostMult: 0.85,
    taxRate: 0.20,
    currencyHint: 'TRY',
    healthInsuranceDiscount: 0.70,
    langKey: 'inggris',
    langMin: 45,
    emigrationCost: 52_000_000,
    visaArchetype: 'study_focus_return',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'Ikamet Pelajar',
    workVisaCode: 'Calisma Izni',
    postStudyRule: {
      category: 'post_study_limited',
      code: 'Ikamet Pendek',
      label: 'Izin Tinggal Pendek',
      years: 1,
      partTimeOnly: true,
    },
    specialPrograms: [],
    visaSummary: 'Beasiswa YTB populer, biaya bersahabat, izin kerja asing terbatas.',
  },

  // ── Eropa ──
  {
    id: 'uk',
    name: 'Inggris',
    region: 'eropa',
    regionTab: 'eropa',
    abroadCity: 'London',
    salaryMult: 2.7,
    livingCostMult: 2.25,
    taxRate: 0.24,
    currencyHint: 'GBP',
    healthInsuranceDiscount: 0.80,
    langKey: 'inggris',
    langMin: 65,
    emigrationCost: 140_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'Student Visa',
    workVisaCode: 'Skilled Worker',
    postStudyRule: {
      category: 'post_study_open',
      code: 'Graduate Visa',
      label: 'Graduate Visa',
      years: 2, // <=2026: 2 th; >=2027: 1 th (18 bln / 1 putaran ketat); PhD: 3 th
      partTimeOnly: false,
      ukRuleCutoff2027: true,
    },
    specialPrograms: [],
    visaSummary: 'Graduate Visa: 2 th (lulus ≤2026) / 1 th ketat (≥2027), PhD 3 th.',
  },
  {
    id: 'de',
    name: 'Jerman',
    region: 'eropa',
    regionTab: 'eropa',
    abroadCity: 'Berlin',
    salaryMult: 2.45,
    livingCostMult: 1.75,
    taxRate: 0.30,
    currencyHint: 'EUR',
    healthInsuranceDiscount: 0.85,
    langKey: 'jerman_arab',
    langMin: 45,
    emigrationCost: 165_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 205_000_000, // Sperrkonto ~€11.904
    maxPartTimeHours: 20,
    studyVisaCode: 'Studienvisum',
    workVisaCode: 'EU Blue Card',
    postStudyRule: {
      category: 'post_study_open',
      code: 'Job-Seeker',
      label: 'Job-Seeker Visa',
      years: 2,
      partTimeOnly: false,
    },
    specialPrograms: ['ausbildung'],
    visaSummary: 'Wajib deposit Blocked Account (dikembalikan saat lulus/DO/pulang), jalur Ausbildung 3 th.',
  },
  {
    id: 'nl',
    name: 'Belanda',
    region: 'eropa',
    regionTab: 'eropa',
    abroadCity: 'Amsterdam',
    salaryMult: 2.55,
    livingCostMult: 1.95,
    taxRate: 0.28,
    currencyHint: 'EUR',
    healthInsuranceDiscount: 0.82,
    langKey: 'inggris',
    langMin: 60,
    emigrationCost: 135_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 16,
    studyVisaCode: 'MVV Student',
    workVisaCode: 'Kennismigrant',
    postStudyRule: {
      category: 'post_study_open',
      code: 'Zoekjaar',
      label: 'Orientation Year (Zoekjaar)',
      years: 1,
      partTimeOnly: false,
    },
    specialPrograms: [],
    visaSummary: 'Zoekjaar 1 th pasca-studi, lanjut sponsor Kennismigrant.',
  },

  // ── Amerika & Oseania ──
  {
    id: 'us',
    name: 'Amerika Serikat',
    region: 'amerika_oseania',
    regionTab: 'amerika_oseania',
    abroadCity: 'New York',
    salaryMult: 3.3,
    livingCostMult: 2.45,
    taxRate: 0.26,
    currencyHint: 'USD',
    healthInsuranceDiscount: 0.60,
    langKey: 'inggris',
    langMin: 65,
    emigrationCost: 195_000_000,
    visaArchetype: 'stem_lottery',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'F-1',
    workVisaCode: 'H-1B',
    postStudyRule: {
      category: 'post_study_open',
      code: 'OPT',
      label: 'OPT',
      years: 1, // STEM = 3 th
      stemYears: 3,
      partTimeOnly: false,
    },
    specialPrograms: [],
    visaSummary: 'OPT 1 th (Non-STEM) / 3 th (STEM), lanjut lotre H-1B 1×/th. Fulbright = J-1 wajib pulang 2 th.',
  },
  {
    id: 'ca',
    name: 'Kanada',
    region: 'amerika_oseania',
    regionTab: 'amerika_oseania',
    abroadCity: 'Toronto',
    salaryMult: 2.55,
    livingCostMult: 1.95,
    taxRate: 0.25,
    currencyHint: 'CAD',
    healthInsuranceDiscount: 0.85,
    langKey: 'inggris',
    langMin: 60,
    emigrationCost: 135_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 3,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'Study Permit',
    workVisaCode: 'Closed Work Permit',
    postStudyRule: {
      category: 'post_study_open',
      code: 'PGWP',
      label: 'PGWP',
      years: 3,
      partTimeOnly: false,
    },
    specialPrograms: [],
    visaSummary: 'PGWP terbuka 3 th, jalur PR cepat (3 th kerja!).',
  },
  {
    id: 'au',
    name: 'Australia',
    region: 'amerika_oseania',
    regionTab: 'amerika_oseania',
    abroadCity: 'Melbourne',
    salaryMult: 2.6,
    livingCostMult: 2.0,
    taxRate: 0.24,
    currencyHint: 'AUD',
    healthInsuranceDiscount: 0.80,
    langKey: 'inggris',
    langMin: 55,
    emigrationCost: 125_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 24,
    studyVisaCode: 'Subclass 500',
    workVisaCode: 'Subclass 482',
    postStudyRule: {
      category: 'post_study_open',
      code: 'Subclass 485',
      label: 'Subclass 485 (TGV)',
      years: 2, // S1/S2 <=35 th; S3 3 th <=50 th
      phdYears: 3,
      maxAge: 35,
      phdMaxAge: 50,
      partTimeOnly: false,
    },
    specialPrograms: ['whv'],
    visaSummary: 'Subclass 485 (≤35 th / S3 ≤50 th), jalur WHV 462 (usia 18–30).',
  },
  {
    id: 'nz',
    name: 'Selandia Baru',
    region: 'amerika_oseania',
    regionTab: 'amerika_oseania',
    abroadCity: 'Auckland',
    salaryMult: 2.35,
    livingCostMult: 1.85,
    taxRate: 0.22,
    currencyHint: 'NZD',
    healthInsuranceDiscount: 0.82,
    langKey: 'inggris',
    langMin: 55,
    emigrationCost: 115_000_000,
    visaArchetype: 'open_post_study',
    prAllowed: true,
    prMinWorkYears: 5,
    blockedAccountCost: 0,
    maxPartTimeHours: 20,
    studyVisaCode: 'Student Visa',
    workVisaCode: 'AEWV',
    postStudyRule: {
      category: 'post_study_open',
      code: 'PSWV',
      label: 'Post-Study Work Visa',
      years: 3,
      partTimeOnly: false,
    },
    specialPrograms: [],
    visaSummary: 'Post-Study Work Visa terbuka 3 th, kualitas hidup tinggi.',
  },
];

const STEM_MAJOR_IDS = new Set([
  'informatika',
  'teknik_sipil',
  'stis_statistika',
  'stmkg_mkg',
  'ssn_siber',
  'elektro',
  'mesin',
  'industri',
  'matematika',
  'fisika',
  'biologi',
  'kimia',
  'arsitektur',
  'farmasi',
  'kedokteran',
  'kedokteran_gigi',
  'keperawatan',
  'kesehatan_masyarakat',
]);

export function isStemMajor(majorId = '', majorRumpun = '') {
  const r = String(majorRumpun || '').toLowerCase();
  if (r === 'teknik' || r === 'medis' || r === 'sains') return true;
  return STEM_MAJOR_IDS.has(String(majorId || '').toLowerCase());
}

/** Alias lama / variasi penulisan nama negara */
const COUNTRY_ALIASES = {
  'united states': 'us',
  'usa': 'us',
  'amerika': 'us',
  'united kingdom': 'uk',
  'inggris (uk)': 'uk',
  'britania raya': 'uk',
  'korea': 'kr',
  'south korea': 'kr',
  'singapore': 'sg',
  'japan': 'jp',
  'australia': 'au',
  'new zealand': 'nz',
  'germany': 'de',
  'netherlands': 'nl',
  'holland': 'nl',
  'egypt': 'eg',
  'uae': 'ae',
  'dubai': 'ae',
  'uni emirat arab': 'ae',
  'saudi arabia': 'sa',
  'saudi': 'sa',
  'china': 'cn',
  'turkey': 'tr',
  'türkiye': 'tr',
  'canada': 'ca',
};

export function getCountryRule(countryOrId) {
  if (!countryOrId) return null;
  const raw = String(countryOrId).trim();
  const low = raw.toLowerCase();
  const byId = ABROAD_COUNTRIES.find((c) => c.id === low);
  if (byId) return byId;
  const byName = ABROAD_COUNTRIES.find((c) => c.name.toLowerCase() === low);
  if (byName) return byName;
  const byCity = ABROAD_COUNTRIES.find((c) => c.abroadCity.toLowerCase() === low);
  if (byCity) return byCity;
  const aliasId = COUNTRY_ALIASES[low];
  if (aliasId) return ABROAD_COUNTRIES.find((c) => c.id === aliasId) || null;
  // Partial match fallback (e.g. "UEA" -> UEA (Dubai))
  const partial = ABROAD_COUNTRIES.find(
    (c) => low.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(low),
  );
  return partial || null;
}

export function getCountriesByRegionTab(tabId = 'semua') {
  if (!tabId || tabId === 'semua') return [...ABROAD_COUNTRIES];
  return ABROAD_COUNTRIES.filter((c) => c.regionTab === tabId);
}

/** Hitung visa pelajar saat diterima kuliah di luar negeri */
export function computeStudyVisa(countryOrId, opts = {}) {
  const rule = getCountryRule(countryOrId);
  if (!rule) return null;
  const { scholarshipId = '', isFulbright = false, years = 4, blockedAccountAmount = 0 } = opts;
  const fulbright = isFulbright || String(scholarshipId || '').toLowerCase().includes('fulbright');

  if (rule.id === 'us' && fulbright) {
    return {
      code: 'J-1',
      label: 'Visa Pertukaran J-1 (Fulbright)',
      archetype: 'home_bound_exchange',
      category: 'student',
      country: rule.name,
      yearsLeft: Math.max(1, Math.round(years)),
      maxPartTimeHours: rule.maxPartTimeHours,
      violationCount: 0,
      homeResidency2Y: true,
      homeResidencyYearsLeft: 2,
      sponsorCompany: null,
      taxRate: rule.taxRate,
      prAllowed: rule.prAllowed,
      blockedAccountAmount: 0,
      whvExtended: false,
      ausbildungYearsLeft: 0,
    };
  }

  return {
    code: rule.studyVisaCode,
    label: `Visa Pelajar ${rule.studyVisaCode}`,
    archetype: rule.visaArchetype,
    category: 'student',
    country: rule.name,
    yearsLeft: Math.max(1, Math.round(years)),
    maxPartTimeHours: rule.maxPartTimeHours,
    violationCount: 0,
    homeResidency2Y: false,
    homeResidencyYearsLeft: 0,
    sponsorCompany: null,
    taxRate: rule.taxRate,
    prAllowed: rule.prAllowed,
    blockedAccountAmount: Math.max(0, Math.round(blockedAccountAmount || 0)),
    whvExtended: false,
    ausbildungYearsLeft: 0,
  };
}

/**
 * Hitung visa pasca-studi (bilangan bulat sesuai Lock #1).
 * Mengembalikan null bila tidak ada jalur pasca-studi (mis. J-1 wajib pulang, Tiongkok, Mesir, Arab Saudi, atau usia melewati batas 485).
 */
export function computePostStudyVisa(countryOrId, opts = {}) {
  const rule = getCountryRule(countryOrId);
  if (!rule) return { visa: null, reason: 'Negara tidak dikenal.' };

  const {
    degreeLevel = 'S1',
    majorId = '',
    majorRumpun = '',
    graduationYear = 2026,
    age = 22,
    homeResidency2Y = false,
  } = opts;

  if (homeResidency2Y) {
    return {
      visa: null,
      reason: 'Pemegang visa J-1 (Fulbright) wajib pulang ke Indonesia selama 2 tahun sebelum bekerja di AS.',
      mustReturnHome: true,
    };
  }

  const ps = rule.postStudyRule;
  if (!ps) {
    return {
      visa: null,
      reason: `${rule.name} tidak menyediakan visa pasca-studi otomatis untuk mencari kerja.`,
      mustReturnHome: false,
    };
  }

  const deg = String(degreeLevel || 'S1').toUpperCase();
  const isPhd = deg === 'S3' || deg === 'PHD';
  let years = Math.max(1, Math.round(ps.years || 1));
  let label = ps.label;
  let code = ps.code;

  // Australia Subclass 485 age caps
  if (rule.id === 'au') {
    const maxAge = isPhd ? (ps.phdMaxAge || 50) : (ps.maxAge || 35);
    if (age > maxAge) {
      return {
        visa: null,
        reason: `Usia ${age} th melewati batas Australia Subclass 485 (maks ${maxAge} th untuk ${isPhd ? 'S3' : deg}).`,
        mustReturnHome: false,
      };
    }
    years = isPhd ? (ps.phdYears || 3) : (ps.years || 2);
    label = `Subclass 485 (${years} th)`;
  }

  // UK Graduate Visa cutoff 2027 (integer only per Lock #1)
  if (rule.id === 'uk' && ps.ukRuleCutoff2027) {
    if (isPhd) {
      years = 3;
      label = 'Graduate Visa PhD (3 th)';
    } else if (Number(graduationYear) >= 2027) {
      years = 1;
      label = 'Graduate Visa (18 bln / 1 putaran ketat)';
    } else {
      years = 2;
      label = 'Graduate Visa (2 th)';
    }
  }

  // US OPT: Non-STEM 1 th vs STEM 3 th
  if (rule.id === 'us') {
    const stem = isStemMajor(majorId, majorRumpun);
    years = stem ? (ps.stemYears || 3) : (ps.years || 1);
    label = stem ? 'STEM OPT (3 th)' : 'OPT Non-STEM (1 th)';
  }

  return {
    visa: {
      code,
      label,
      archetype: rule.visaArchetype,
      category: ps.category,
      country: rule.name,
      yearsLeft: years,
      maxPartTimeHours: rule.maxPartTimeHours,
      violationCount: 0,
      homeResidency2Y: false,
      homeResidencyYearsLeft: 0,
      sponsorCompany: null,
      taxRate: rule.taxRate,
      prAllowed: rule.prAllowed,
      blockedAccountAmount: 0,
      whvExtended: false,
      ausbildungYearsLeft: 0,
      partTimeOnly: !!ps.partTimeOnly,
    },
    reason: '',
    mustReturnHome: false,
  };
}

export function getVisaCategoryBadge(visa) {
  if (!visa) return { label: 'Tanpa Visa', tone: 'neutral' };
  const cat = visa.category;
  if (cat === 'pr') return { label: 'PR / Tetap', tone: 'good' };
  if (cat === 'work_sponsored') return { label: 'Kerja Sponsor', tone: 'good' };
  if (cat === 'post_study_open') return { label: 'Pasca-Studi Terbuka', tone: 'info' };
  if (cat === 'post_study_limited') return { label: 'Cari Kerja Terbatas', tone: 'warn' };
  if (cat === 'ausbildung') return { label: 'Ausbildung', tone: 'info' };
  if (cat === 'whv') return { label: 'WHV 462', tone: 'info' };
  if (cat === 'grace_period') return { label: 'Masa Tenggang', tone: 'danger' };
  if (cat === 'student') return { label: visa.code === 'J-1' ? 'J-1 Wajib Pulang' : 'Pelajar', tone: visa.code === 'J-1' ? 'warn' : 'info' };
  return { label: visa.code || 'Tanpa Visa', tone: 'neutral' };
}

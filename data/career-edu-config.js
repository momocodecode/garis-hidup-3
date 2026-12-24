// Konstanta [default] Bagian 3 — Menu Karir (Rapor, Olimpiade, Memilih Sekolah)

export const RAPOR_CONSTANTS = {
  SCORE_MIN: 0,
  SCORE_MAX: 100,
  // Pengaruh Cerdas, jam belajar mingguan, dan Stres terhadap nilai mapel [default]
  BASE_OFFSET: 34,
  SMARTS_WEIGHT: 0.56,
  STUDY_HOURS_PER_STEP: 4,
  STUDY_BONUS_PER_STEP: 2.5,
  STUDY_BONUS_MAX: 18,
  STRESS_PENALTY_START: 55,
  STRESS_PENALTY_PER_10: 2.5,
  TALENT_WEIGHT: 0.12,
  QUIZ_RIGHT_BONUS: 5,
  QUIZ_WRONG_PENALTY: -7,
  // Laporan sikap A-D [default]
  ATTITUDE_ASPECTS: [
    { key: 'disiplin', label: 'Disiplin' },
    { key: 'tanggungJawab', label: 'Tanggung Jawab' },
    { key: 'kejujuran', label: 'Kejujuran' },
    { key: 'sopanSantun', label: 'Sopan Santun' },
    { key: 'kerjaSama', label: 'Kerja Sama' }
  ],
  ATTITUDE_THRESHOLDS: {
    A: 82,
    B: 68,
    C: 52,
    D: 0
  }
};

export const EXAM_CONSTANTS = {
  // Ujian kenaikan kelas: 3-4 mapel bergilir tiap tahun [default]
  PROMO_ROTATED_SUBJECTS_DEFAULT: 4,
  PROMO_ROTATED_SUBJECTS_SMALL: 3, // bila total mapel <= 5 (misal kuliah)
  PROMO_QUESTIONS_PER_SUBJECT: 2,  // [default]
  // Ujian akhir / kelulusan: 3 soal per mata pelajaran (semua mapel)
  FINAL_QUESTIONS_PER_SUBJECT: 3,
  // Pengali jam belajar mingguan: nilai = (benar/soal * 100) * studyMult [default]
  STUDY_MULT_MIN: 1.0,
  STUDY_MULT_HOURS_PER_STEP: 5,
  STUDY_MULT_STEP: 0.03,
  STUDY_MULT_MAX: 1.15
};

export const OLYMPIAD_CONSTANTS = {
  MIN_SUBJECT_SCORE: 90,
  // Pemetaan lomba -> nama mata pelajaran yang dicek dari rapor terakhir [default]
  SUBJECT_MAP: {
    osn_mat: {
      sd: ['Matematika'],
      smp: ['Matematika'],
      sma: ['Matematika'],
      smk: ['Matematika', 'Matematika Terapan'],
      fallback: 'Matematika'
    },
    osn_fis: {
      sd: ['IPA', 'IPAS (Sains & Sosial)'],
      smp: ['IPA', 'IPA (Fisika & Biologi)'],
      sma: ['Fisika'],
      smk: ['Fisika', 'IPA'],
      fallback: 'IPA'
    },
    osn_inf: {
      sd: ['Informatika', 'Matematika'],
      smp: ['Informatika', 'Informatika & Prakarya', 'Matematika'],
      sma: ['Informatika', 'Matematika'],
      smk: ['Informatika', 'Matematika', 'Matematika Terapan'],
      fallback: 'Matematika'
    },
    osn_eko: {
      sd: ['IPS', 'IPAS (Sains & Sosial)'],
      smp: ['IPS', 'IPS & Sejarah'],
      sma: ['Ekonomi'],
      smk: ['Ekonomi', 'Produk Kreatif & Kewirausahaan', 'IPS'],
      fallback: 'IPS'
    },
    fls2n_seni: {
      sd: ['Seni Budaya', 'Seni Budaya & Prakarya'],
      smp: ['Seni Budaya'],
      sma: ['Seni Budaya'],
      smk: ['Seni Budaya', 'Produk Kreatif & Kewirausahaan'],
      fallback: 'Seni Budaya'
    },
    o2sn_olahraga: {
      sd: ['PJOK', 'PJOK (Olahraga)'],
      smp: ['PJOK'],
      sma: ['PJOK'],
      smk: ['PJOK'],
      fallback: 'PJOK'
    },
    ldbi_debat: {
      sd: ['Bahasa Indonesia'],
      smp: ['Bahasa Indonesia'],
      sma: ['Bahasa Indonesia'],
      smk: ['Bahasa Indonesia'],
      fallback: 'Bahasa Indonesia'
    }
  }
};

export const SCHOOL_SELECTION_CONSTANTS = {
  // Kelompok yang tersedia per jenjang (3.3)
  LEVEL_GROUPS: {
    SD: ['negeri', 'swasta'],
    SMP: ['negeri', 'swasta'],
    SMA: ['negeri', 'swasta', 'luar_negeri'],
    KULIAH: ['negeri', 'swasta', 'ikatan_dinas', 'luar_negeri']
  },
  GROUP_LABELS: {
    negeri: 'Negeri',
    swasta: 'Swasta',
    ikatan_dinas: 'Ikatan Dinas',
    luar_negeri: 'Luar Negeri'
  },
  LEVEL_DURATION_YEARS: {
    SD: 6,
    SMP: 3,
    SMA: 3,
    KULIAH: 4
  },
  DEGREE_DURATION_YEARS: {
    D3: 3,
    S1: 4,
    Kedinasan: 4,
    Profesi: 1,
    S2: 2,
    S3: 3
  },
  DEGREE_MAX_EXTRA_YEARS: 3,
  DEGREE_RANK: {
    'Belum Ada': 0,
    'SD': 1,
    'SD/MI': 1,
    'SMP': 2,
    'SMP/MTs': 2,
    'SMA': 3,
    'SMK': 3,
    'SMA/MA': 3,
    'D3': 3.5,
    'S1': 4,
    'Kedinasan': 4,
    'Profesi': 5,
    'S2': 5,
    'S3': 6
  },
  DEGREE_LABELS: {
    D3: 'D3 (Diploma)',
    S1: 'S1 (Sarjana)',
    Kedinasan: 'Kedinasan (Ikatan Dinas)',
    Profesi: 'Program Profesi',
    S2: 'S2 (Magister)',
    S3: 'S3 (Doktor)'
  },
  LEVEL_MIN_AGE: {
    SD: 6,
    SMP: 12,
    SMA: 15,
    KULIAH: 18
  },
  PARENT_EDU_BUDGET_RATIO: 0.25
};

export const TUITION_CONSTANTS = {
  MAX_SCHOLARSHIP_WARNINGS: 2,
  RELIEF_DISCOUNT_DEFAULT: 0.5,
  RELIEF_BASE_CHANCE_NEGERI: 0.68,
  RELIEF_BASE_CHANCE_SWASTA: 0.42,
  RELIEF_BASE_CHANCE_ABROAD: 0.25,
  MID_SCHOLARSHIP_MIN_RAPOR: 85,
  MID_SCHOLARSHIP_MIN_IPK: 3.35,
  SELF_PARTTIME_EARNING_YEARLY: 18000000
};

export const ABROAD_FUNDING_CONSTANTS = {
  LPDP_NEW_RULE_YEAR: 2026, // masuk >= 2026 -> 2N; < 2026 -> 2N+1
  LPDP_MAX_PERMIT_YEARS: 2, // maks 2 tahun (24 bulan) izin magang/riset sementara
  LPDP_DEFAULT_LIVING_ALLOWANCE_RATIO: 0.65,
  CHEVENING_MIN_WORK_YEARS: 2, // ~2.800 jam pengalaman kerja pasca-S1
  CHEVENING_MIN_WORK_HOURS: 2800,
  RETURN_BOND_2Y: 2,
  LPDP_BREACH_PENALTY_MULT: 1.35, // penalti ganti rugi jika ingkar ikatan dinas
  LPDP_EXEMPT_ORGS: [
    'ASN / Kementerian RI',
    'TNI / Polri',
    'BUMN Strategis',
    'PBB / World Bank / Organisasi Internasional (RI Anggota)'
  ],
  DEFAULT_PARENT_APPROVAL_MIN_SCORE: 58,
  VISA_PARTTIME_HOURS_LIMIT: 20,
  DEFAULT_LIVING_COST_BY_COUNTRY: {
    'Singapura': 160000000,
    'Australia': 220000000,
    'Jepang': 130000000,
    'Korea Selatan': 125000000,
    'Inggris': 260000000,
    'Amerika Serikat': 300000000,
    'Malaysia': 75000000,
    'Jerman / Belanda': 170000000
  }
};


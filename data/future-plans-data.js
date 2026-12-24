// Katalog Rencana Masa Depan lintas fase hidup Indonesia & Skill Bahasa Asing

export const FOREIGN_LANGUAGES = [
  { id: 'inggris', name: 'Bahasa Inggris', short: 'Inggris', testLabel: 'TOEFL/IELTS', lesItemId: 'bahasa_inggris' },
  { id: 'jepang', name: 'Bahasa Jepang', short: 'Jepang', testLabel: 'JLPT', lesItemId: 'bahasa_jepang' },
  { id: 'korea', name: 'Bahasa Korea', short: 'Korea', testLabel: 'TOPIK', lesItemId: 'bahasa_korea' },
  { id: 'mandarin', name: 'Bahasa Mandarin', short: 'Mandarin', testLabel: 'HSK', lesItemId: 'bahasa_mandarin' },
  { id: 'jerman_arab', name: 'Jerman / Arab', short: 'Jerman/Arab', testLabel: 'Goethe/TOAFL', lesItemId: 'bahasa_jerman_arab' }
];

export const PLAN_PHASES = [
  { id: 'semua', label: 'Semua Fase' },
  { id: 'sekolah', label: 'Sekolah' },
  { id: 'lulus', label: 'Setelah Lulus' },
  { id: 'karier', label: 'Karier & Usaha' },
  { id: 'keluarga_aset', label: 'Keluarga & Aset' }
];

export const FUTURE_PLANS_CATALOG = [
  {
    id: 'sekolah_unggulan',
    phase: 'sekolah',
    categoryLabel: 'PENDIDIKAN DASAR & MENENGAH',
    title: 'Masuk Sekolah Favorit (SMP / SMA Unggulan)',
    subtitle: 'Jalur prestasi rapor & disiplin untuk tembus sekolah negeri favorit.',
    minAge: 6,
    maxAge: 15,
    hasRegistration: false,
    supportScopes: ['sekolah', 'jadwal', 'les', 'jurnal'],
    hints: {
      sekolah: 'Jaga nilai rapor ≥ 82 & hindari poin BK untuk target Sekolah Favorit.',
      jadwal: 'Alokasikan Belajar Mandiri & Les agar rapor stabil di atas 82.',
      les: 'Bimbel Akademik (GO / Ruangguru) mendongkrak peluang masuk sekolah favorit.'
    }
  },
  {
    id: 'ptn_snbp_kip',
    phase: 'lulus',
    categoryLabel: 'KULIAH DI INDONESIA',
    title: 'Kuliah di Indonesia · SNBP / KIP Kuliah',
    subtitle: 'Jalur prestasi rapor ke PTN unggulan (UI, UGM, ITB, UNAIR) dengan opsi KIP Kuliah.',
    minAge: 12,
    maxAge: 21,
    hasRegistration: true,
    regAgeMin: 16,
    regAgeMax: 18,
    selectionAge: 18,
    regFeeBase: 0,
    regWindowText: 'Pendaftaran SNBP/KIP buka umur 16 sampai 18. Seleksi diumumkan saat lulus SMA (umur 18).',
    rewardInstitutionId: 'pt_ugm',
    rewardMajorId: 'teknik_sipil',
    supportScopes: ['sekolah', 'jadwal', 'les', 'jurnal'],
    hints: {
      sekolah: 'Target SNBP/KIP Kuliah butuh Rapor ≥ 80 dan Poin BK ≤ 15.',
      jadwal: 'Tambah jam Belajar Mandiri & Les Bimbel untuk menjaga Rapor SNBP ≥ 80.',
      les: 'Bimbel UTBK / Akademik sangat membantu menembus PTN & KIP Kuliah.'
    }
  },
  {
    id: 's1_luar_negeri_mext',
    phase: 'lulus',
    categoryLabel: 'S1 LUAR NEGERI · MEXT JEPANG',
    title: 'S1 Luar Negeri · MEXT Jepang',
    subtitle: 'Beasiswa penuh pemerintah Jepang (uang kuliah + biaya hidup) ke Universitas Tokyo.',
    minAge: 12,
    maxAge: 21,
    hasRegistration: true,
    regAgeMin: 16,
    regAgeMax: 18,
    selectionAge: 18,
    regFeeBase: 250000,
    regWindowText: 'Pendaftaran MEXT buka umur 16 sampai 18. Seleksi berkas & ujian saat umur 18.',
    showLangFocusBar: true,
    primaryLang: 'jepang',
    rewardInstitutionId: 'ln_utokyo',
    rewardMajorId: 'informatika',
    supportScopes: ['sekolah', 'jadwal', 'les', 'aktivitas', 'jurnal'],
    hints: {
      sekolah: 'Target MEXT Jepang butuh Rapor ≥ 82 dan Kecerdasan ≥ 75.',
      jadwal: 'Aktifkan Fokus Bahasa Jepang + Belajar Mandiri ≥ 6 jam/mgg agar skor JLPT naik tiap tahun.',
      les: 'Ambil kursus Bahasa Jepang (JLPT) & Bahasa Inggris (TOEFL) di kategori Bahasa Asing.',
      aktivitas: 'Baca buku Non-Fiksi di Perpustakaan untuk menambah Kecerdasan & wawasan bahasa.'
    }
  },
  {
    id: 's1_luar_negeri_gks',
    phase: 'lulus',
    categoryLabel: 'S1 LUAR NEGERI · GKS KOREA',
    title: 'S1 Luar Negeri · GKS Korea',
    subtitle: 'Global Korea Scholarship penuh ke Seoul National University (SNU).',
    minAge: 12,
    maxAge: 21,
    hasRegistration: true,
    regAgeMin: 16,
    regAgeMax: 18,
    selectionAge: 18,
    regFeeBase: 250000,
    regWindowText: 'Pendaftaran GKS Korea buka umur 16 sampai 18. Hasil seleksi keluar saat umur 18.',
    showLangFocusBar: true,
    primaryLang: 'korea',
    rewardInstitutionId: 'ln_snu',
    rewardMajorId: 'informatika',
    supportScopes: ['sekolah', 'jadwal', 'les', 'aktivitas', 'jurnal'],
    hints: {
      sekolah: 'Target GKS Korea butuh Rapor ≥ 82 dan Kecerdasan ≥ 75.',
      jadwal: 'Aktifkan Fokus Bahasa Korea + Belajar Mandiri ≥ 6 jam/mgg untuk mengejar skor TOPIK.',
      les: 'Ambil kursus Bahasa Korea (Sejong / TOPIK) & Bahasa Inggris di kategori Bahasa Asing.',
      aktivitas: 'Membaca buku Non-Fiksi ikut menaikkan Kecerdasan dan bahasa fokusmu.'
    }
  },
  {
    id: 's1_luar_negeri_global',
    phase: 'lulus',
    categoryLabel: 'S1 LUAR NEGERI · BEASISWA GLOBAL',
    title: 'S1 Luar Negeri · NUS / Oxford (Beasiswa)',
    subtitle: 'Beasiswa penuh jalur internasional berbahasa Inggris ke NUS Singapura / Oxford.',
    minAge: 12,
    maxAge: 21,
    hasRegistration: true,
    regAgeMin: 16,
    regAgeMax: 18,
    selectionAge: 18,
    regFeeBase: 450000,
    regWindowText: 'Pendaftaran jalur internasional buka umur 16 sampai 18. Seleksi diumumkan umur 18.',
    showLangFocusBar: true,
    primaryLang: 'inggris',
    rewardInstitutionId: 'ln_nus',
    rewardMajorId: 'ekonomi',
    supportScopes: ['sekolah', 'jadwal', 'les', 'aktivitas', 'jurnal'],
    hints: {
      sekolah: 'Target Beasiswa Global butuh Rapor ≥ 85 dan Kecerdasan ≥ 78.',
      jadwal: 'Aktifkan Fokus Bahasa Inggris + Belajar Mandiri untuk mencapai skor ≥ 70.',
      les: 'Ambil Kursus Bahasa Inggris (TOEFL/IELTS) dan Bimbel Akademik.',
      aktivitas: 'Baca buku Non-Fiksi dan asah otak di Pengembangan Diri.'
    }
  },
  {
    id: 'akademi_akmil_akpol',
    phase: 'lulus',
    categoryLabel: 'AKADEMI · IKATAN DINAS',
    title: 'Akademi · Akmil / Akpol',
    subtitle: 'Pendidikan perwira TNI/Polri ikatan dinas penuh (gratis biaya kuliah, seleksi fisik ketat).',
    minAge: 12,
    maxAge: 20,
    hasRegistration: true,
    regAgeMin: 15,
    regAgeMax: 17,
    selectionAge: 18,
    regFeeBase: 0,
    regWindowText: 'Pendaftaran buka umur 15 sampai 17. Seleksinya umur 18.',
    rewardInstitutionId: 'kd_akmil',
    rewardMajorId: 'pertahanan_darat',
    supportScopes: ['sekolah', 'jadwal', 'les', 'aktivitas', 'jurnal'],
    hints: {
      sekolah: 'Target Akmil/Akpol butuh Rapor ≥ 75, Poin BK ≤ 15, dan ekskul Paskibra/Pramuka.',
      jadwal: 'Tambah porsi Olahraga Rutin di Jadwal Mingguan untuk dongkrak Kesehatan & Atletisme.',
      les: 'Ambil Les Olahraga atau Bela Diri (Silat/Karate/Taekwondo) untuk kesiapan tes jasmani.',
      aktivitas: 'Rutin Jogging, Gym, dan jaga catatan hukum agar SKCK tetap bersih.'
    }
  },
  {
    id: 'kedinasan_stan_ipdn',
    phase: 'lulus',
    categoryLabel: 'SEKOLAH KEDINASAN · IKATAN DINAS',
    title: 'Sekolah Kedinasan · PKN STAN / IPDN / STIS',
    subtitle: 'Kuliah kedinasan gratis biaya pendidikan dengan prodi resmi keuangan negara & pemerintahan.',
    minAge: 12,
    maxAge: 21,
    hasRegistration: true,
    regAgeMin: 16,
    regAgeMax: 18,
    selectionAge: 18,
    regFeeBase: 350000,
    regWindowText: 'Pendaftaran SSCASN Dikdin buka umur 16 sampai 18. Seleksi SKD saat umur 18.',
    rewardInstitutionId: 'kd_stan',
    rewardMajorId: 'stan_akuntansi',
    supportScopes: ['sekolah', 'jadwal', 'les', 'aktivitas', 'jurnal'],
    hints: {
      sekolah: 'Target Kedinasan (STAN/IPDN/STIS) butuh Rapor ≥ 82 dan Kecerdasan ≥ 72.',
      jadwal: 'Perbanyak Belajar Mandiri & jaga kesehatan untuk menghadapi SKD dan tes kesamaptaan.',
      les: 'Ambil Bimbel Akademik & Bahasa Inggris agar lolos ambang batas SKD.',
      aktivitas: 'Pastikan catatan hukum aman (SKCK bersih) dan e-KTP terbit di usia 17.'
    }
  },
  {
    id: 'karier_cpns_bumn',
    phase: 'karier',
    categoryLabel: 'KARIER NEGARA & BUMN',
    title: 'Lolos Seleksi CPNS / ASN & BUMN',
    subtitle: 'Seleksi berkala tahunan untuk masuk abdi negara (PNS/PPPK) dengan jaminan pensiun.',
    minAge: 16,
    maxAge: 36,
    hasRegistration: true,
    regAgeMin: 18,
    regAgeMax: 35,
    selectionNextYear: true,
    regFeeBase: 150000,
    regWindowText: 'Pendaftaran seleksi CPNS/BUMN buka umur 18 sampai 35. Pengumuman seleksi tahun depan.',
    supportScopes: ['pekerjaan', 'jadwal', 'les', 'aktivitas', 'aset', 'jurnal'],
    hints: {
      pekerjaan: 'Target CPNS/BUMN: cek formasi Jalur Negara & ambil sertifikasi pendukung.',
      jadwal: 'Sisihkan Belajar Mandiri ≥ 4 jam/mgg dan fokus Bahasa Inggris untuk SKD & TKD BUMN.',
      les: 'Kursus Bahasa Inggris membantu memenuhi skor minimal TOEFL CPNS/BUMN.',
      aktivitas: 'Wajib punya e-KTP aktif dan SKCK bersih tanpa catatan pelanggaran.',
      aset: 'Jaga SLIK OJK di Kol 1–2 agar lolos verifikasi rekrutmen BUMN & instansi keuangan.'
    }
  },
  {
    id: 'karier_pro_lpdp',
    phase: 'karier',
    categoryLabel: 'KARIER PROFESIONAL & S2',
    title: 'Karier Profesional / Beasiswa S2 LPDP',
    subtitle: 'Tembus posisi manajerial atau lanjut S2 dengan kompetensi bahasa & sertifikasi.',
    minAge: 18,
    maxAge: 45,
    hasRegistration: false,
    supportScopes: ['pekerjaan', 'jadwal', 'les', 'relasi', 'jurnal'],
    hints: {
      pekerjaan: 'Ambil minimal 1 Pelatihan & Sertifikasi dan kejar promosi di tab Pekerjaan.',
      jadwal: 'Fokus Bahasa Inggris (≥ 65) dan luangkan waktu bersosialisasi membangun jaringan.',
      les: 'Ambil Kursus Bahasa Inggris (TOEFL/IELTS) sebagai syarat utama LPDP & korporasi.',
      relasi: 'Pelihara minimal 2 teman/rekan akrab untuk memperkuat jejaring profesional.'
    }
  },
  {
    id: 'usaha_umkm',
    phase: 'karier',
    categoryLabel: 'WIRAUSAHA MANDIRI',
    title: 'Bangun Usaha UMKM Mandiri',
    subtitle: 'Kumpulkan modal kerja, jaga reputasi lingkungan, dan buka usaha pertamamu.',
    minAge: 16,
    maxAge: 58,
    hasRegistration: false,
    supportScopes: ['pekerjaan', 'aset', 'jadwal', 'relasi', 'jurnal'],
    hints: {
      pekerjaan: 'Buka tab Wirausaha / UMKM atau kumpulkan modal lewat Kerja Sampingan & Freelancer.',
      aset: 'Siapkan kas modal usaha dan jaga SLIK OJK lancar jika butuh akses KUR bank.',
      jadwal: 'Kerja sampingan bulanan atau freelancer membantu mempercepat tabungan modal awal.',
      relasi: 'Reputasi kampung & kedekatan dengan teman/keluarga membuka peluang dukungan usaha.'
    }
  },
  {
    id: 'keluarga_menikah',
    phase: 'keluarga_aset',
    categoryLabel: 'KELUARGA & RUMAH TANGGA',
    title: 'Menikah & Membangun Keluarga',
    subtitle: 'Siapkan pasangan yang akrab, restu orang tua, dan tabungan dana pernikahan.',
    minAge: 17,
    maxAge: 55,
    hasRegistration: false,
    supportScopes: ['relasi', 'aktivitas', 'aset', 'jurnal'],
    hints: {
      relasi: 'Tingkatkan kedekatan pasangan (≥ 75%) dan jaga hubungan hangat dengan orang tua (≥ 65%).',
      aktivitas: 'Belum punya pasangan? Cari lewat menu Cinta & Kencan atau Ta\'aruf di Aktivitas.',
      aset: 'Sisihkan tabungan pernikahan dan hindari tunggakan pinjol sebelum berkeluarga.'
    }
  },
  {
    id: 'aset_rumah_kpr',
    phase: 'keluarga_aset',
    categoryLabel: 'PROPERTI & HUNIAN',
    title: 'Beli Rumah Pertama / KPR Bank',
    subtitle: 'Kumpulkan DP rumah, miliki penghasilan rutin, dan jaga riwayat kredit SLIK OJK.',
    minAge: 18,
    maxAge: 62,
    hasRegistration: false,
    supportScopes: ['aset', 'pekerjaan', 'jurnal'],
    hints: {
      aset: 'Target Rumah Pertama: cek Belanja → Properti, siapkan DP, dan jaga SLIK OJK Kol 1–2.',
      pekerjaan: 'Penghasilan tetap atau UMKM aktif jadi syarat persetujuan KPR bank.'
    }
  },
  {
    id: 'aset_bebas_utang',
    phase: 'keluarga_aset',
    categoryLabel: 'PEMULIHAN FINANSIAL',
    title: 'Bebas Utang & Pulihkan SLIK OJK',
    subtitle: 'Lunasi seluruh cicilan/pinjol aktif dan kembalikan skor kredit ke Kol 1 (Lancar).',
    minAge: 17,
    maxAge: 85,
    onlyWhenDebtOrBadSlik: true,
    hasRegistration: false,
    supportScopes: ['aset', 'pekerjaan', 'jadwal', 'jurnal'],
    hints: {
      aset: 'Prioritaskan pelunasan pinjol & cicilan di menu Utang & SLIK OJK untuk pulihkan Kol 1.',
      pekerjaan: 'Ambil Freelancer atau Kerja Sampingan untuk menambah kas pelunasan utang.',
      jadwal: 'Kurangi gaya hidup & tambah jam kerja produktif agar cepat bebas utang.'
    }
  },
  {
    id: 'aset_kemapanan_pensiun',
    phase: 'keluarga_aset',
    categoryLabel: 'KEMAPANAN JANGKA PANJANG',
    title: 'Kemapanan & Dana Pensiun',
    subtitle: 'Bangun kekayaan bersih, portofolio investasi/properti, dan jaga kesehatan di masa tua.',
    minAge: 28,
    maxAge: 90,
    hasRegistration: false,
    supportScopes: ['aset', 'aktivitas', 'jadwal', 'jurnal'],
    hints: {
      aset: 'Kembangkan portofolio SBN/Deposito/Saham/Properti dan pastikan bebas utang.',
      aktivitas: 'Jaga Kesehatan ≥ 65 lewat MCU rutin, jogging, atau meditasi.',
      jadwal: 'Pertahankan tidur cukup & olahraga rutin agar tetap bugar menuju masa pensiun.'
    }
  }
];

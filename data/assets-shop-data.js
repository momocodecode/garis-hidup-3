// Katalog lengkap Pusat Belanja, Aset Premium Indonesia, Koleksi Resep, Media Sosial, & Produk Kredit/SLIK OJK.

export const SLIK_LEVELS = [
  { col: 1, label: 'Kol 1 · Lancar', tone: 'mint', desc: 'Riwayat kredit bersih. Mudah disetujui untuk KPR, Leasing, PayLater, & karier bank/korporat.' },
  { col: 2, label: 'Kol 2 · Perhatian Khusus', tone: 'cyan', desc: 'Pernah telat bayar cicilan resmi. Segera lunasi agar tidak turun kelas.' },
  { col: 3, label: 'Kol 3 · Kurang Lancar', tone: 'amber', desc: 'Tunggakan tercatat di SLIK OJK. Pengajuan KPR & kredit bank mulai diperketat.' },
  { col: 4, label: 'Kol 4 · Diragukan', tone: 'red', desc: 'Kredit bermasalah di SLIK OJK. Pengajuan cicilan resmi ditolak & peluang kerja bank turun drastis.' },
  { col: 5, label: 'Kol 5 · Macet (Blacklist)', tone: 'red', desc: 'Masuk daftar hitam SLIK OJK! Semua kredit resmi (KPR, Leasing, PayLater, Bank) diblokir sampai tunggakan lunas.' }
];

export function getSlikMeta(col) {
  const idx = Math.max(1, Math.min(5, Math.round(Number(col) || 1))) - 1;
  return SLIK_LEVELS[idx];
}

export const LOAN_PRODUCTS = {
  bank: {
    id: 'bank',
    kind: 'bank',
    name: 'Kredit Bank Resmi (KTA)',
    ico: 'bank',
    amount: 25000000,
    rate: 0.12,
    tenorYears: 4,
    minAge: 18,
    minYear: 1970,
    requireJob: true,
    slikMaxCol: 2,
    reportsSlik: true,
    ojkCapped: true,
    desc: 'Bunga ringan 12%/th, tenor 4 tahun. Wajib punya pekerjaan tetap & SLIK Kol 1–2.'
  },
  pinjol_legal: {
    id: 'pinjol_legal',
    kind: 'pinjol_legal',
    name: 'Pinjol Legal (Berizin OJK)',
    ico: 'shield',
    amount: 8000000,
    rate: 0.32,
    tenorYears: 2,
    minAge: 18,
    minYear: 2018,
    requireJob: false,
    slikMaxCol: 3,
    reportsSlik: true,
    ojkCapped: true,
    desc: 'Diawasi OJK: total bunga & denda dibatasi maks 100% pokok. Telat bayar merusak SLIK OJK & bisa didatangi DC resmi AFPI.'
  },
  pinjol_ilegal: {
    id: 'pinjol_ilegal',
    kind: 'pinjol_ilegal',
    name: 'Pinjol Ilegal (Tanpa OJK)',
    ico: 'warn',
    amount: 6000000,
    rate: 0.85,
    tenorYears: 1,
    minAge: 18,
    minYear: 2018,
    requireJob: false,
    slikMaxCol: 5,
    reportsSlik: false,
    ojkCapped: false,
    desc: 'Cair instan meski SLIK blacklist! Tidak masuk SLIK OJK, tapi bunga & denda membengkak tanpa batas serta risiko teror sebar data ke keluarga, teman & kantor.'
  }
};

export const SHOP_GROUPS = [
  { id: 'sepeda', title: 'Sepeda' },
  { id: 'dealer_kendaraan', title: 'Dealer Motor & Mobil' },
  { id: 'perhiasan', title: 'Perhiasan & Emas' },
  { id: 'musik', title: 'Toko Alat Musik' },
  { id: 'gadget_hobi', title: 'Gadget, Elektronik & Kuliner' },
  { id: 'properti', title: 'Agen Properti & Developer' },
  { id: 'kendaraan_khusus', title: 'Dealer Kendaraan Khusus' }
];

export const SHOP_STORES = [
  // 1. Sepeda
  {
    id: 'toko_sepeda',
    group: 'sepeda',
    name: 'Toko Sepeda Nusantara',
    sub: 'Belanja sepeda harian, gunung, & balap',
    ico: 'sepeda',
    itemType: 'vehicle',
    items: [
      { id: 'sp_lipat', name: 'Sepeda Lipat Kota', type: 'sepeda', vehicleClass: 'sepeda', reqSim: null, price: 2400000, upkeep: 90000, minAge: 6, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1 },
      { id: 'sp_mtb', name: 'Sepeda Gunung MTB', type: 'sepeda', vehicleClass: 'sepeda', reqSim: null, price: 4800000, upkeep: 150000, minAge: 8, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1 },
      { id: 'sp_road', name: 'Road Bike Balap', type: 'sepeda', vehicleClass: 'sepeda', reqSim: null, price: 14500000, upkeep: 400000, minAge: 14, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2 },
      { id: 'sp_karbon', name: 'Sepeda Karbon Premium', type: 'sepeda', vehicleClass: 'sepeda', reqSim: null, price: 42000000, upkeep: 900000, minAge: 17, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2 }
    ]
  },

  // 2. Dealer Motor & Mobil (4 dealer berbeda seperti BitLife!)
  {
    id: 'dealer_motor',
    group: 'dealer_kendaraan',
    name: 'Dealer Motor Nusantara',
    sub: 'Motor harian, skutik maxi, sport, & moge',
    ico: 'motor',
    itemType: 'vehicle',
    items: [
      { id: 'motor_bebek', name: 'Motor Bebek / Matik (<=150cc)', type: 'motor', vehicleClass: 'motor', reqSim: 'C', price: 19500000, upkeep: 900000, minAge: 17, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.15, tenorYears: 3 },
      { id: 'motor_maxi', name: 'Skutik Maxi 160cc', type: 'motor', vehicleClass: 'motor', reqSim: 'C', price: 34000000, upkeep: 1300000, minAge: 17, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.2, tenorYears: 3 },
      { id: 'motor_sport', name: 'Motor Sport 250–300cc', type: 'motor', vehicleClass: 'motor', reqSim: 'CI', price: 72000000, upkeep: 2500000, minAge: 17, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.25, tenorYears: 3 },
      { id: 'motor_moge', name: 'Moge Touring (>500cc)', type: 'motor', vehicleClass: 'motor', reqSim: 'CII', price: 210000000, upkeep: 5500000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.3, tenorYears: 4 }
    ]
  },
  {
    id: 'dealer_mobil_keluarga',
    group: 'dealer_kendaraan',
    name: 'Showroom Mobil Keluarga',
    sub: 'LCGC hemat, MPV keluarga, SUV, & niaga',
    ico: 'mobil',
    itemType: 'vehicle',
    items: [
      { id: 'mobil_lcgc', name: 'Mobil City Car / LCGC', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 165000000, upkeep: 6200000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.2, tenorYears: 5 },
      { id: 'mobil_keluarga', name: 'Mobil Keluarga MPV', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 260000000, upkeep: 9000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.2, tenorYears: 5 },
      { id: 'mobil_suv', name: 'SUV Tangguh 7-Seater', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 540000000, upkeep: 14500000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.25, tenorYears: 5 },
      { id: 'truk_pribadi', name: 'Truk Box / Pikap Niaga', type: 'truk', vehicleClass: 'truk', reqSim: 'BI', price: 420000000, upkeep: 14000000, minAge: 20, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.25, tenorYears: 5 }
    ]
  },
  {
    id: 'dealer_mobil_mewah',
    group: 'dealer_kendaraan',
    name: 'Showroom Mobil Mewah & EV',
    sub: 'Sedan eksekutif, SUV mewah, & mobil listrik',
    ico: 'crown',
    itemType: 'vehicle',
    items: [
      { id: 'mobil_ev', name: 'Mobil Listrik Modern (EV)', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 495000000, upkeep: 6500000, minAge: 18, minYear: 2019, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.25, tenorYears: 5 },
      { id: 'mobil_sedan_vip', name: 'Sedan Eksekutif Eropa', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 1150000000, upkeep: 28000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.3, tenorYears: 5 },
      { id: 'mobil_mpv_vip', name: 'MPV Premium Captain Seat', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 1480000000, upkeep: 34000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.3, tenorYears: 5 },
      { id: 'mobil_suv_sultan', name: 'SUV Sultan V8', type: 'mobil', vehicleClass: 'mobil', reqSim: 'A', price: 2600000000, upkeep: 58000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.35, tenorYears: 5 }
    ]
  },
  {
    id: 'dealer_balap',
    group: 'dealer_kendaraan',
    name: 'Bengkel & Dealer Balap Sentul',
    sub: 'Mobil drift, sport, & supercar sirkuit',
    ico: 'flag',
    itemType: 'vehicle',
    items: [
      { id: 'balap_drift', name: 'Mobil Drift Modifikasi', type: 'mobil', vehicleClass: 'balap', reqSim: 'A', price: 380000000, upkeep: 18000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.3, tenorYears: 4, racePower: 68 },
      { id: 'balap_touring', name: 'Sedan Touring Sirkuit', type: 'mobil', vehicleClass: 'balap', reqSim: 'A', price: 920000000, upkeep: 32000000, minAge: 18, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.3, tenorYears: 4, racePower: 80 },
      { id: 'balap_supercar', name: 'Supercar V10 Italia', type: 'mobil', vehicleClass: 'balap', reqSim: 'A', price: 4800000000, upkeep: 110000000, minAge: 21, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.4, tenorYears: 5, racePower: 93 },
      { id: 'balap_hyper', name: 'Hypercar Edisi Terbatas', type: 'mobil', vehicleClass: 'balap', reqSim: 'A', price: 12500000000, upkeep: 240000000, minAge: 21, allowInstallment: false, racePower: 99 }
    ]
  },

  // 3. Perhiasan & Emas (Asli vs Imitasi KW seperti BitLife!)
  {
    id: 'toko_emas_asli',
    group: 'perhiasan',
    name: 'Toko Emas & Berlian Nusantara',
    sub: 'Perhiasan emas 24K, berlian, & jam mewah asli',
    ico: 'diamond',
    itemType: 'possession',
    items: [
      { id: 'jwl_cincin_emas', name: 'Cincin Emas 24K (5g)', category: 'perhiasan', ico: 'diamond', price: 8200000, minAge: 12, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 1, prestige: 5, isFake: false, desc: 'Perhiasan emas murni bernilai jual stabil & cocok untuk hadiah.' },
      { id: 'jwl_kalung_mutiara', name: 'Kalung Mutiara Lombok Asli', category: 'perhiasan', ico: 'diamond', price: 18500000, minAge: 15, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2, prestige: 9, isFake: false, desc: 'Mutiara laut asli khas Lombok dengan kilau alami.' },
      { id: 'jwl_cincin_berlian', name: 'Cincin Berlian Solitaire', category: 'perhiasan', ico: 'diamond', price: 46000000, minAge: 17, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.3, tenorYears: 2, prestige: 14, isFake: false, desc: 'Sertifikat asli. Sangat dihargai bila dihadiahkan ke pasangan/keluarga.' },
      { id: 'jwl_jam_mewah', name: 'Jam Tangan Mekanik Swiss', category: 'perhiasan', ico: 'clock', price: 165000000, minAge: 18, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.3, tenorYears: 3, prestige: 22, isFake: false, desc: 'Koleksi horologi mewah yang menaikkan penampilan & nilai koleksi.' }
    ]
  },
  {
    id: 'toko_perhiasan_kw',
    group: 'perhiasan',
    name: 'Pasar Gem Imitasi (Perhiasan KW)',
    sub: 'Perhiasan imitasi murah — hati-hati ketahuan!',
    ico: 'spark',
    itemType: 'possession',
    items: [
      { id: 'kw_cincin', name: 'Cincin Berlian Imitasi (KW)', category: 'imitasi', ico: 'diamond', price: 240000, minAge: 8, allowInstallment: false, prestige: 1, isFake: true, desc: 'Tampak berkilau sekilas, tapi mudah luntur & berisiko bikin malu jika dihadiahkan!' },
      { id: 'kw_kalung', name: 'Kalung Emas Lapis (Imitasi)', category: 'imitasi', ico: 'diamond', price: 380000, minAge: 10, allowInstallment: false, prestige: 2, isFake: true, desc: 'Murah meriah untuk gaya sesaat, nilai jual kembali nyaris nol.' },
      { id: 'kw_jam', name: 'Jam Tangan Sultan Replika', category: 'imitasi', ico: 'clock', price: 950000, minAge: 12, allowInstallment: false, prestige: 2, isFake: true, desc: 'Replika kelas pasar malam; kolektor langsung tahu barang palsu.' }
    ]
  },

  // 4. Toko Alat Musik
  {
    id: 'toko_musik',
    group: 'musik',
    name: 'Galeri Musik Nusantara',
    sub: 'Gitar, bass, keyboard, drum, angklung & gamelan',
    ico: 'guitar',
    itemType: 'possession',
    items: [
      { id: 'mus_gitar', name: 'Gitar Akustik Kayu', category: 'musik', ico: 'guitar', price: 1650000, minAge: 7, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1, prestige: 3, desc: 'Bisa dimainkan untuk menurunkan stres & mengasah bakat musik.' },
      { id: 'mus_bass', name: 'Gitar Bass Elektrik', category: 'musik', ico: 'guitar', price: 4400000, minAge: 10, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1, prestige: 5, desc: 'Bass 4-senar mantap untuk ngeband atau latihan rutin.' },
      { id: 'mus_angklung', name: 'Set Angklung Bambu Priangan', category: 'musik', ico: 'music', price: 2200000, minAge: 6, allowInstallment: false, prestige: 4, desc: 'Alat musik tradisional warisan budaya yang menenangkan hati.' },
      { id: 'mus_keyboard', name: 'Keyboard / Piano Digital', category: 'musik', ico: 'music', price: 8800000, minAge: 8, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2, prestige: 7, desc: '88 tuts penuh untuk latihan musik klasik maupun pop.' },
      { id: 'mus_drum', name: 'Set Drum Akustik Lengkap', category: 'musik', ico: 'drum', price: 12500000, minAge: 12, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2, prestige: 8, desc: 'Cocok melampiaskan stres dan tampil di pentas.' },
      { id: 'mus_gamelan', name: 'Set Gamelan Perunggu Koleksi', category: 'musik', ico: 'drum', price: 75000000, minAge: 18, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.3, tenorYears: 3, prestige: 18, desc: 'Koleksi budaya kelas museum; bisa dipajang di Galeri Pribadi!' }
    ]
  },

  // 5. Gadget, Elektronik & Buku Resep
  {
    id: 'toko_elektronik',
    group: 'gadget_hobi',
    name: 'Sentra Elektronik & Buku Resep',
    sub: 'HP, laptop, kamera, konsol, & buku resep daerah',
    ico: 'game',
    itemType: 'possession',
    items: [
      { id: 'gd_hp_jadul', name: 'HP Jadul Monokrom', category: 'gadget', ico: 'chat', price: 450000, minAge: 10, minYear: 2000, allowInstallment: false, prestige: 1, desc: 'HP klasik tombol fisik untuk SMS dan telepon keluarga.' },
      { id: 'gd_hp_mid', name: 'Smartphone Harian', category: 'gadget', ico: 'chat', price: 3200000, minAge: 10, minYear: 2010, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1, prestige: 3, desc: 'Mempermudah komunikasi & kelola media sosial.' },
      { id: 'gd_hp_flag', name: 'Smartphone Flagship Pro', category: 'gadget', ico: 'chat', price: 17500000, minAge: 13, minYear: 2013, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 2, prestige: 8, desc: 'Kamera tajam untuk bikin konten media sosial lebih cepat viral.' },
      { id: 'gd_laptop', name: 'Laptop Kerja & Kreatif', category: 'gadget', ico: 'code', price: 13500000, minAge: 12, minYear: 2002, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 2, prestige: 6, desc: 'Mendukung belajar, kerja lepas, dan produktivitas.' },
      { id: 'gd_kamera', name: 'Kamera Mirrorless Full-Frame', category: 'gadget', ico: 'film', price: 24000000, minAge: 15, minYear: 2008, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.25, tenorYears: 2, prestige: 10, desc: 'Kreativitas & kualitas konten media sosial melonjak.' },
      { id: 'gd_konsol', name: 'Konsol Game Rumahan', category: 'gadget', ico: 'game', price: 8200000, minAge: 7, minYear: 1995, allowInstallment: true, creditKind: 'paylater', dpRatio: 0.2, tenorYears: 1, prestige: 4, desc: 'Ampuh menurunkan stres dan meningkatkan kebahagiaan.' },
      { id: 'bk_resep_nusantara', name: 'Paket Buku Resep Nusantara', category: 'resep', ico: 'cook', price: 185000, minAge: 8, allowInstallment: false, prestige: 2, unlocksRecipe: true, desc: 'Membuka 1 resep masakan daerah baru di Buku Resep Nusantara!' }
    ]
  },

  // 6. Agen Properti & Developer (2 agen seperti BitLife!)
  {
    id: 'agen_rumah_kpr',
    group: 'properti',
    name: 'Developer Perumahan & KPR Rakyat',
    sub: 'Rumah subsidi, rumah kota, tanah desa, apartemen',
    ico: 'rumah',
    itemType: 'property',
    items: [
      { id: 'tanah_desa', name: 'Tanah Lahan Luas Desa', price: 180000000, dp: 180000000, monthlyRent: 0, upkeep: 600000, isLand: true },
      { id: 'rumah_kpr', name: 'Rumah Subsidi / KPR', price: 210000000, dp: 35000000, monthlyRent: 1100000, upkeep: 2400000 },
      { id: 'apartemen_studio', name: 'Apartemen Studio Kota', price: 420000000, dp: 85000000, monthlyRent: 2800000, upkeep: 4800000 },
      { id: 'rumah_kota', name: 'Rumah Tapak Kota', price: 680000000, dp: 135000000, monthlyRent: 3800000, upkeep: 6000000 }
    ]
  },
  {
    id: 'agen_komersial_vila',
    group: 'properti',
    name: 'Agen Properti Komersial & Vila',
    sub: 'Kontrakan/kos, ruko strategis, vila Puncak & Bali',
    ico: 'kos',
    itemType: 'property',
    items: [
      { id: 'kos_4pintu', name: 'Kontrakan / Kos 4 Pintu', price: 480000000, dp: 110000000, monthlyRent: 3600000, upkeep: 4200000 },
      { id: 'ruko_strategis', name: 'Ruko 2 Lantai Pinggir Jalan', price: 1350000000, dp: 300000000, monthlyRent: 9500000, upkeep: 11000000 },
      { id: 'kos_eksklusif', name: 'Kos Eksklusif 12 Pintu', price: 2200000000, dp: 480000000, monthlyRent: 19500000, upkeep: 22000000 },
      { id: 'vila_bali', name: 'Vila Pribadi Bali / Puncak', price: 4800000000, dp: 1100000000, monthlyRent: 38000000, upkeep: 45000000 }
    ]
  },

  // 7. Dealer Kendaraan Khusus (Kapal, Helikopter, Pesawat seperti BitLife!)
  {
    id: 'dealer_kapal',
    group: 'kendaraan_khusus',
    name: 'Galangan Kapal & Phinisi Nusantara',
    sub: 'Perahu cepat, yacht pribadi, & kapal Phinisi',
    ico: 'ship',
    itemType: 'vehicle',
    items: [
      { id: 'kapal_speed', name: 'Perahu Cepat Fiberglass', type: 'kapal', vehicleClass: 'kapal', reqSim: null, price: 320000000, upkeep: 18000000, minAge: 21, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.35, tenorYears: 4 },
      { id: 'kapal_yacht', name: 'Yacht Pribadi Kepulauan Seribu', type: 'kapal', vehicleClass: 'kapal', reqSim: null, price: 3800000000, upkeep: 160000000, minAge: 21, allowInstallment: true, creditKind: 'leasing', dpRatio: 0.4, tenorYears: 5 },
      { id: 'kapal_phinisi', name: 'Kapal Phinisi Mewah Labuan Bajo', type: 'kapal', vehicleClass: 'kapal', reqSim: null, price: 9500000000, upkeep: 350000000, minAge: 21, allowInstallment: false }
    ]
  },
  {
    id: 'dealer_heli',
    group: 'kendaraan_khusus',
    name: 'Dealer Helikopter Eksekutif',
    sub: 'Helikopter ringan & eksekutif bebas macet',
    ico: 'heli',
    itemType: 'vehicle',
    items: [
      { id: 'heli_ringan', name: 'Helikopter Ringan 4-Kursi', type: 'helikopter', vehicleClass: 'helikopter', reqSim: null, price: 8500000000, upkeep: 420000000, minAge: 21, allowInstallment: false },
      { id: 'heli_vip', name: 'Helikopter Eksekutif Twin-Engine', type: 'helikopter', vehicleClass: 'helikopter', reqSim: null, price: 24000000000, upkeep: 950000000, minAge: 21, allowInstallment: false }
    ]
  },
  {
    id: 'dealer_pesawat',
    group: 'kendaraan_khusus',
    name: 'Broker Pesawat & Jet Pribadi',
    sub: 'Pesawat baling-baling & jet bisnis pribadi',
    ico: 'plane',
    itemType: 'vehicle',
    items: [
      { id: 'pesawat_prop', name: 'Pesawat Baling-Baling Pribadi', type: 'pesawat', vehicleClass: 'pesawat', reqSim: null, price: 11000000000, upkeep: 520000000, minAge: 21, allowInstallment: false },
      { id: 'pesawat_jet', name: 'Jet Bisnis Pribadi', type: 'pesawat', vehicleClass: 'pesawat', reqSim: null, price: 48000000000, upkeep: 1850000000, minAge: 21, allowInstallment: false }
    ]
  }
];

export const AUCTION_CATALOG = [
  { id: 'auc_keris', name: 'Keris Pusaka Pamor Kuno', category: 'antik', ico: 'spark', basePrice: 28000000, prestige: 15, desc: 'Artefak budaya Nusantara berumur ratusan tahun; sangat diburu kolektor.' },
  { id: 'auc_lukisan', name: 'Lukisan Maestro Era Kemerdekaan', category: 'antik', ico: 'art', basePrice: 95000000, prestige: 24, desc: 'Karya seni langka yang nilai jualnya naik bila dipajang di Galeri Pribadi.' },
  { id: 'auc_guci', name: 'Guci Keramik Dinasti Kuno', category: 'antik', ico: 'trophy', basePrice: 45000000, prestige: 18, desc: 'Keramik peninggalan jalur rempah maritim dengan motif utuh.' },
  { id: 'auc_koin', name: 'Set Koin Emas Hindia Belanda', category: 'antik', ico: 'gold', basePrice: 16000000, prestige: 11, desc: 'Koleksi numismatik langka berbahan emas asli.' },
  { id: 'auc_tenun', name: 'Kain Tenun Ikat Lawas Sumba', category: 'antik', ico: 'scroll', basePrice: 22000000, prestige: 13, desc: 'Pewarna alami asli berumur puluhan tahun; bernilai budaya tinggi.' },
  { id: 'auc_jam_vintage', name: 'Jam Saku Emas Kolektor 1920', category: 'antik', ico: 'clock', basePrice: 64000000, prestige: 20, desc: 'Jam antik mekanis yang masih berdetak presisi.' }
];

export const PREMIUM_ASSETS_CATALOG = {
  resort: {
    id: 'resort',
    name: 'Resor & Klub VIP Nusantara',
    sub: 'Kelola resor & lounge hiburan eksklusif',
    ico: 'crown',
    cost: 3500000000,
    annualIncome: 520000000,
    annualUpkeep: 145000000,
    minAge: 21,
    desc: 'Resor pantai & lounge hiburan eksklusif di Indonesia. Menghasilkan profit tahunan besar & menaikkan gengsi sosial.'
  },
  museum: {
    id: 'museum',
    name: 'Galeri / Museum Pribadi',
    sub: 'Pajang koleksi antik, perhiasan & budaya',
    ico: 'bank',
    cost: 1200000000,
    annualIncome: 110000000,
    annualUpkeep: 42000000,
    minAge: 21,
    desc: 'Pajang barang lelang, perhiasan, & gamelan koleksimu. Tiap koleksi yang dipajang menambah pendapatan tiket pengunjung!'
  },
  garage: {
    id: 'garage',
    name: 'Garasi Balap & Modifikasi',
    sub: 'Kunjungi garasi mobil balap & kontes sirkuit',
    ico: 'flag',
    cost: 850000000,
    annualIncome: 0,
    annualUpkeep: 35000000,
    minAge: 18,
    desc: 'Rawat mobil sport/balapmu dalam kondisi prima dan ikuti ajang balap sirkuit untuk meraih hadiah & trofi.'
  },
  zoo: {
    id: 'zoo',
    name: 'Taman Satwa & Agrowisata',
    sub: 'Beli & kelola taman satwa edukasi Indonesia',
    ico: 'pet',
    cost: 2400000000,
    annualIncome: 340000000,
    annualUpkeep: 115000000,
    minAge: 21,
    desc: 'Taman konservasi satwa & edukasi keluarga. Pemasukan tiket stabil dan menaikkan reputasi kampung/kota.'
  }
};

export const VIP_PERKS_CATALOG = [
  { id: 'vip_prioritas', name: 'Nasabah Prioritas Bank', cost: 25000000, minAge: 21, desc: 'Bunga deposito +1,5% & layanan lounge bandara (Bahagia +3/th).' },
  { id: 'vip_golf', name: 'Keanggotaan Klub Golf & Eksekutif', cost: 45000000, minAge: 21, desc: 'Perluas relasi kalangan atas (peluang promosi & bisnis lebih lancar).' },
  { id: 'vip_medis', name: 'Asuransi Kesehatan VVIP', cost: 18000000, minAge: 18, desc: 'Perawatan kesehatan prima (Kesehatan +4/th, kurangi risiko komplikasi).' }
];

export const RECIPES_CATALOG = [
  { id: 'rendang', name: 'Rendang Daging Minang', origin: 'Sumatera Barat', effect: 'Bahagia +5, Sehat +2' },
  { id: 'soto_lamongan', name: 'Soto Ayam Koya Lamongan', origin: 'Jawa Timur', effect: 'Sehat +4, Stres −3' },
  { id: 'gudeg', name: 'Gudeg Nangka Krecek', origin: 'Yogyakarta', effect: 'Bahagia +4, Stres −3' },
  { id: 'rawon', name: 'Rawon Daging Kluwek', origin: 'Jawa Timur', effect: 'Sehat +5, Bahagia +3' },
  { id: 'pempek', name: 'Pempek Kapal Selam Cuko', origin: 'Sumatera Selatan', effect: 'Bahagia +5, Stres −2' },
  { id: 'coto_makassar', name: 'Coto Makassar Ketupat', origin: 'Sulawesi Selatan', effect: 'Sehat +4, Bahagia +4' },
  { id: 'ayam_betutu', name: 'Ayam Betutu Gilimanuk', origin: 'Bali', effect: 'Bahagia +6, Stres −3' },
  { id: 'nasi_liwet', name: 'Nasi Liwet Sunda / Solo', origin: 'Jawa', effect: 'Kedekatan keluarga +3, Bahagia +4' },
  { id: 'sate_maranggi', name: 'Sate Maranggi Purwakarta', origin: 'Jawa Barat', effect: 'Bahagia +5, Sehat +2' },
  { id: 'papeda', name: 'Papeda Ikan Kuah Kuning', origin: 'Papua & Maluku', effect: 'Sehat +6, Stres −3' }
];

export const SOCIAL_PLATFORMS = [
  { id: 'ig', name: 'Instagram', minYear: 2012, minAge: 13 },
  { id: 'tt', name: 'TikTok', minYear: 2018, minAge: 13 },
  { id: 'yt', name: 'YouTube', minYear: 2008, minAge: 13 },
  { id: 'x', name: 'X / Twitter', minYear: 2009, minAge: 13 },
  { id: 'fb', name: 'Facebook', minYear: 2007, minAge: 13 }
];

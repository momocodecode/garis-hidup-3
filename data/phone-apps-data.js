// Katalog data aplikasi Menu HP & Ekosistem Era Modern (Kloter 3)

export const PHONE_APPS = [
  {
    id: 'chataja',
    name: 'ChatAja',
    smsName: 'SMS & Telepon',
    ico: 'chat',
    color: '#2E7D32',
    minYear: 2000,
    minAge: 8,
    requiresSmartphone: false,
    modalType: 'phone_chataja',
    desc: 'Pesan dari keluarga, pasangan, teman, dan atasan.'
  },
  {
    id: 'ngojek',
    name: 'Ngojek',
    ico: 'motor',
    color: '#00897B',
    minYear: 2015,
    minAge: 10,
    requiresSmartphone: true,
    modalType: 'phone_ngojek',
    desc: 'PesanMakan, ojek cepat, & mode mitra driver.'
  },
  {
    id: 'belanjaaja',
    name: 'BelanjaAja',
    ico: 'bag',
    color: '#E65100',
    minYear: 2010,
    minAge: 10,
    requiresSmartphone: true,
    modalType: 'phone_belanjaaja',
    desc: 'Belanja kebutuhan, kado NPC, gadget & promo 11.11 / 12.12.'
  },
  {
    id: 'mbanking',
    name: 'M-Banking',
    ico: 'bank',
    color: '#1C2566',
    minYear: 2012,
    minAge: 17,
    requiresSmartphone: true,
    modalType: 'phone_mbanking',
    desc: 'Mutasi, top-up E-Wallet, transfer keluarga & bayar tagihan.'
  },
  {
    id: 'medsos',
    name: 'Medsos',
    ico: 'camera',
    color: '#8E24AA',
    minYear: 2010,
    minAge: 13,
    requiresSmartphone: true,
    modalType: 'phone_medsos',
    desc: 'Akun media sosial terpadu, reputasi & status doxxing.'
  },
  {
    id: 'lokerku',
    name: 'LokerKu',
    ico: 'career',
    color: '#0277BD',
    minYear: 2012,
    minAge: 17,
    requiresSmartphone: true,
    modalType: 'phone_lokerku',
    desc: 'Lowongan kerja formal & remote sesuai ijazah dan SKCK.'
  },
  {
    id: 'pinjol',
    name: 'Pinjol & SLIK',
    ico: 'warn',
    color: '#B71C1C',
    minYear: 2018,
    minAge: 18,
    requiresSmartphone: true,
    modalType: 'phone_pinjol',
    desc: 'Pantau SLIK OJK, cicilan aktif, pinjol legal vs ilegal.'
  }
];

export const FOOD_DELIVERY_MENU = [
  { id: 'food_geprek', name: 'Ayam Geprek Jumbo + Es Teh', basePrice: 36000, serviceFee: 7000, shippingFee: 9000, health: -2, happy: 5, stress: -5 },
  { id: 'food_kopi', name: 'Kopi Susu Gula Aren Kekinian', basePrice: 32000, serviceFee: 5000, shippingFee: 8000, health: -1, happy: 4, stress: -6 },
  { id: 'food_boba', name: 'Boba Brown Sugar + Roti Bakar', basePrice: 48000, serviceFee: 6000, shippingFee: 9000, health: -3, happy: 6, stress: -5 },
  { id: 'food_sehat', name: 'Salad Box & Jus Buah Segar', basePrice: 58000, serviceFee: 6000, shippingFee: 10000, health: 4, happy: 4, stress: -4 },
  { id: 'food_martabak', name: 'Martabak Manis Spesial Malam', basePrice: 68000, serviceFee: 8000, shippingFee: 11000, health: -4, happy: 9, stress: -7 }
];

export const RIDE_OPTIONS = [
  { id: 'ride_motor', name: 'Ngojek Motor Cepat', basePrice: 18000, serviceFee: 3000, shippingFee: 0, stress: -4, happy: 2 },
  { id: 'ride_mobil', name: 'Ngojek Mobil Nyaman', basePrice: 45000, serviceFee: 5000, shippingFee: 0, stress: -7, happy: 4 }
];

export const ONLINE_SHOP_CATALOG = [
  {
    id: 'shop_sembako',
    name: 'Paket Kebutuhan Harian & Sabun',
    category: 'kebutuhan',
    basePrice: 120000,
    shippingFee: 15000,
    serviceFee: 3000,
    minYear: 2010,
    minAge: 10,
    effect: { kesehatan: 2, stres: -2 },
    desc: 'Kebutuhan bulanan praktis tanpa antre ke pasar.'
  },
  {
    id: 'shop_buku',
    name: 'Buku Pengembang Diri & Karir',
    category: 'buku',
    basePrice: 145000,
    shippingFee: 14000,
    serviceFee: 3000,
    minYear: 2010,
    minAge: 10,
    effect: { kecerdasan: 3, stres: -1 },
    desc: 'Menambah wawasan dan kesiapan belajar/kerja.'
  },
  {
    id: 'shop_kado_ortu',
    name: 'Kado Spesial Orang Tua',
    category: 'kado',
    basePrice: 250000,
    shippingFee: 18000,
    serviceFee: 4000,
    minYear: 2010,
    minAge: 10,
    giftGroup: 'parents',
    desc: 'Dikirim langsung ke rumah orang tua (+kedekatan & berbakti).'
  },
  {
    id: 'shop_kado_pasangan',
    name: 'Buket & Kado Pasangan',
    category: 'kado',
    basePrice: 320000,
    shippingFee: 20000,
    serviceFee: 5000,
    minYear: 2010,
    minAge: 15,
    giftGroup: 'partner',
    desc: 'Kejutan manis untuk pasangan agar hubungan makin erat.'
  },
  {
    id: 'shop_hp_jadul',
    name: 'HP Jadul Monokrom (Baru)',
    category: 'gadget',
    possessionId: 'gd_hp_jadul',
    basePrice: 450000,
    shippingFee: 18000,
    serviceFee: 5000,
    minYear: 2010,
    minAge: 10,
    desc: 'HP cadangan atau ponsel tombol fisik klasik.'
  },
  {
    id: 'shop_hp_mid',
    name: 'Smartphone Harian (Garansi Resmi)',
    category: 'gadget',
    possessionId: 'gd_hp_mid',
    basePrice: 3200000,
    shippingFee: 28000,
    serviceFee: 15000,
    minYear: 2010,
    minAge: 10,
    paylaterEligible: true,
    desc: 'Membuka seluruh aplikasi modern di Menu HP.'
  },
  {
    id: 'shop_hp_flag',
    name: 'Smartphone Flagship Pro',
    category: 'gadget',
    possessionId: 'gd_hp_flag',
    basePrice: 17500000,
    shippingFee: 45000,
    serviceFee: 25000,
    minYear: 2013,
    minAge: 13,
    paylaterEligible: true,
    desc: 'Performa puncak & kamera terbaik untuk kreator konten.'
  }
];

export const CHAT_TEMPLATES = {
  parents: [
    'Nak, sudah makan belum? Jangan lupa jaga kesehatan ya.',
    'Kapan sempat main ke rumah? Bapak/Ibu kangen.',
    'Uang cukup kan di sana? Kabari ya kalau ada perlu.'
  ],
  partner: [
    'Lagi sibuk banget ya hari ini? Jangan lupa istirahat.',
    'Weekend nanti mau jalan bareng atau di rumah aja?',
    'Tadi lihat makanan favoritmu, jadi keinget kamu.'
  ],
  friends: [
    'Woy, lama nggak ngobrol! Kapan nongkrong lagi?',
    'Gimana kabar sekarang? Masih sibuk banget?',
    'Barusan lewat tempat langganan kita dulu, jadi nostalgia.'
  ],
  boss: [
    'Tolong pastikan target laporan tahun ini selesai tepat waktu.',
    'Kerja bagus minggu ini, pertahankan ritme timnya.'
  ],
  scam_apk: {
    sender: 'Nomor Tidak Dikenal (+62 812-XXXX)',
    title: 'Undangan_Nikah.apk',
    text: 'Kami mengundang Bapak/Ibu untuk hadir di acara pernikahan kami. Silakan buka file Undangan_Nikah.apk untuk melihat peta lokasi.'
  }
};

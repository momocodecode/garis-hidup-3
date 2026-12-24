import { ABROAD_COUNTRIES } from './visa-rules-data.js?v=v13';

export const BABY_ACTIONS = [
  { id: 'cry_milk', label: 'Menangis Minta Susu', ico: '🍼' },
  { id: 'crawl', label: 'Merangkak & Eksplorasi', ico: '🧸' },
  { id: 'hug', label: 'Minta Digendong', ico: '🤱' },
  { id: 'babble', label: 'Tertawa & Berceloteh', ico: '✨' },
  { id: 'blocks', label: 'Main Balok Warna', ico: '🧱' },
  { id: 'nap', label: 'Tidur Siang Tenang', ico: '🌙' }
];

export const TODDLER_ACTIONS = [
  { id: 'play_yard', label: 'Main di Teras Rumah', ico: '🏡' },
  { id: 'ask_why', label: 'Tanya "Kenapa?" Terus', ico: '❓', isQuestion: true },
  { id: 'story_book', label: 'Minta Dibacakan Cerita', ico: '📖' },
  { id: 'tidy_toys', label: 'Bantu Bereskan Mainan', ico: '🧹' },
  { id: 'tantrum_snack', label: 'Merajuk Minta Jajan', ico: '🍭' },
  { id: 'draw_paper', label: 'Menggambar di Kertas', ico: '🖍️' }
];

export const ACTIVITY_CATEGORIES = [
  { id: 'semua', label: 'Semua' },
  { id: 'kesehatan', label: 'Kesehatan' },
  { id: 'identitas', label: 'Identitas' },
  { id: 'pengembangan', label: 'Diri' },
  { id: 'sosial', label: 'Sosial' },
  { id: 'hiburan', label: 'Hiburan' },
  { id: 'hukum', label: 'Hukum' },
  { id: 'risiko', label: 'Risiko' },
  { id: 'utilitas', label: 'Sesi' }
];

export const ACTIVITIES_32 = [
  { id: 'doctor', name: 'Layanan Kesehatan & Dokter', cat: 'kesehatan', ico: '🏥', minAge: 0, limit: 2 },
  { id: 'fertility', name: 'Program KB & Kesuburan', cat: 'kesehatan', ico: '🧬', minAge: 18, limit: 1 },
  { id: 'rehab', name: 'Rehabilitasi Kecanduan', cat: 'kesehatan', ico: '🩺', minAge: 15, limit: 1 },

  { id: 'identity', name: 'Identitas, Gender & Agama', cat: 'identitas', ico: '🪪', minAge: 6, limit: 2 },
  { id: 'pray', name: 'Ibadah & Doa', cat: 'identitas', ico: '🕌', minAge: 5, limit: 2 },
  { id: 'accessories', name: 'Aksesoris & Penampilan', cat: 'identitas', ico: '👓', minAge: 0, limit: 99 },

  { id: 'mind_body', name: 'Buku, Hobi & Asah Otak', cat: 'pengembangan', ico: '📚', minAge: 6, limit: 4 },
  { id: 'jogging', name: 'Jogging', cat: 'pengembangan', ico: '🏃', minAge: 8, limit: 2 },
  { id: 'cfd', name: 'Car Free Day (CFD)', cat: 'hiburan', ico: '🌤️', minAge: 6, limit: 2 },
  { id: 'gym', name: 'Gym & Fitness', cat: 'pengembangan', ico: '🏋️', minAge: 14, limit: 2 },
  { id: 'meditation', name: 'Meditasi', cat: 'pengembangan', ico: '🧘', minAge: 10, limit: 2 },
  { id: 'salon', name: 'Salon, Pangkas & Spa', cat: 'pengembangan', ico: '✂️', minAge: 6, limit: 2 },
  { id: 'plastic_surgery', name: 'Estetika & Bedah Plastik', cat: 'pengembangan', ico: '✨', minAge: 18, minYear: 1990, limit: 1 },

  { id: 'love', name: 'Asmara & Pacar Sebaya', cat: 'sosial', ico: '💘', minAge: 13, limit: 2 },
  { id: 'adoption', name: 'Adopsi / Angkat Anak', cat: 'sosial', ico: '👶', minAge: 25, limit: 1 },
  { id: 'social_media', name: 'Media Sosial', cat: 'sosial', ico: '📱', minAge: 13, minYear: 2004, limit: 2 },
  { id: 'fame', name: 'Ketenaran & Publik', cat: 'sosial', ico: '🌟', minAge: 16, requireFame: true, limit: 2 },
  { id: 'royalty', name: 'Keraton & Bangsawan Adat', cat: 'sosial', ico: '👑', minAge: 6, requireRoyal: true, limit: 2 },

  { id: 'movie', name: 'Bioskop & Layar Tancap', cat: 'hiburan', ico: '🎬', minAge: 5, limit: 2 },
  { id: 'zoo', name: 'Kebun Binatang & Rekreasi', cat: 'hiburan', ico: '🐅', minAge: 4, limit: 2 },
  { id: 'nightlife', name: 'Nongkrong & Malam', cat: 'hiburan', ico: '☕', minAge: 15, limit: 2 },
  { id: 'vacation', name: 'Liburan & Mudik', cat: 'hiburan', ico: '✈️', minAge: 17, limit: 2 },
  { id: 'pets', name: 'Hewan Peliharaan', cat: 'hiburan', ico: '🐈', minAge: 6, limit: 1 },
  { id: 'race', name: 'Sirkuit & Balap', cat: 'hiburan', ico: '🏍️', minAge: 15, limit: 2 },

  { id: 'licences', name: 'Lisensi & Dokumen Resmi', cat: 'hukum', ico: '📄', minAge: 0, limit: 2 },
  { id: 'lawsuit', name: 'Gugatan Hukum & Polisi', cat: 'hukum', ico: '⚖️', minAge: 18, limit: 1 },
  { id: 'will', name: 'Surat Wasiat', cat: 'hukum', ico: '📜', minAge: 18, limit: 1 },
  { id: 'emigrate', name: 'Merantau & Emigrasi', cat: 'hukum', ico: '🧳', minAge: 17, limit: 1 },

  { id: 'gamble', name: 'Judi Darat & Judol', cat: 'risiko', ico: '🎰', minAge: 16, limit: 3 },
  { id: 'animal_race', name: 'Sabung Ayam & Lomba Hewan', cat: 'risiko', ico: '🐓', minAge: 10, limit: 2 },
  { id: 'lottery', name: 'Togel & Undian Resmi', cat: 'risiko', ico: '🎟️', minAge: 17, limit: 2 },
  { id: 'sweepstakes', name: 'Undian & Giveaway', cat: 'risiko', ico: '🎁', minAge: 10, limit: 2 },
  { id: 'crime', name: 'Kriminalitas & Langgar Hukum', cat: 'risiko', ico: '🚨', minAge: 8, limit: 2 },

  { id: 'time_machine', name: 'Putar Balik Waktu', cat: 'utilitas', ico: '⏪', minAge: 1, limit: 99 },
  { id: 'surrender', name: 'Akhiri Kehidupan Ini', cat: 'utilitas', ico: '🏳️', minAge: 0, limit: 1 }
];

export const EMIGRATION_COUNTRIES = ABROAD_COUNTRIES.map((c) => ({
  id: c.id,
  name: c.name,
  abroadCity: c.abroadCity,
  cost: c.emigrationCost,
  langKey: c.langKey,
  langMin: c.langMin,
  salaryMult: c.salaryMult,
  livingCostMult: c.livingCostMult,
  taxRate: c.taxRate,
  region: c.region,
  regionTab: c.regionTab,
  visaArchetype: c.visaArchetype,
  prAllowed: c.prAllowed,
  visaSummary: c.visaSummary,
  specialPrograms: c.specialPrograms || []
}));

// Buku: Fiksi (+Kreativitas via Kuis), Non-Fiksi (+Kecerdasan via Kuis), Komik/Brainrot (0 stat; 2 th berturut-turut -> Kecerdasan turun!)
export const BOOK_CATALOG = [
  {
    id: 'fiksi_dongeng', name: 'Kumpulan Dongeng Nusantara', genre: 'fiksi', genreLabel: 'Fiksi',
    cost: 60000, gain: 6, happy: 5, minAge: 6,
    quiz: [
      { q: 'Dalam cerita fiksi, pesan moral yang ingin disampaikan penulis disebut...', opts: ['Alur', 'Amanat', 'Latar', 'Prolog'], a: 1 },
      { q: 'Tokoh utama yang membawa konflik positif dalam dongeng umumnya disebut...', opts: ['Protagonis', 'Antagonis', 'Figuran', 'Narator'], a: 0 }
    ]
  },
  {
    id: 'fiksi_laskar', name: 'Novel Laskar Pelangi', genre: 'fiksi', genreLabel: 'Fiksi',
    cost: 95000, gain: 8, happy: 6, minAge: 10,
    quiz: [
      { q: 'Latar utama kisah perjuangan anak-anak sekolah di novel Laskar Pelangi berada di pulau...', opts: ['Belitung', 'Lombok', 'Nias', 'Buru'], a: 0 },
      { q: 'Unsur yang membangun suasana waktu dan tempat dalam novel disebut...', opts: ['Metafora', 'Setting / Latar', 'Klimaks', 'Epilog'], a: 1 }
    ]
  },
  {
    id: 'fiksi_fantasi', name: 'Novel Fantasi & Misteri Senja', genre: 'fiksi', genreLabel: 'Fiksi',
    cost: 115000, gain: 9, happy: 6, minAge: 12,
    quiz: [
      { q: 'Teknik menyembunyikan petunjuk awal yang baru terungkap di akhir cerita disebut...', opts: ['Foreshadowing', 'Monolog', 'Plagiasi', 'Sinopsis'], a: 0 },
      { q: 'Puncak ketegangan konflik dalam sebuah cerita fiksi disebut...', opts: ['Orientasi', 'Klimaks', 'Resolusi', 'Koda'], a: 1 }
    ]
  },
  {
    id: 'nonfiksi_sains', name: 'Ensiklopedia Sains Populer', genre: 'non_fiksi', genreLabel: 'Non-Fiksi',
    cost: 120000, gain: 7, happy: 3, minAge: 7,
    quiz: [
      { q: 'Proses perubahan wujud zat dari cair menjadi gas karena pemanasan disebut...', opts: ['Mengembun', 'Menguap', 'Menyublim', 'Membeku'], a: 1 },
      { q: 'Planet terbesar dalam tata surya kita adalah...', opts: ['Saturnus', 'Mars', 'Jupiter', 'Neptunus'], a: 2 }
    ]
  },
  {
    id: 'nonfiksi_sejarah', name: 'Sejarah & Ekonomi Nusantara', genre: 'non_fiksi', genreLabel: 'Non-Fiksi',
    cost: 135000, gain: 8, happy: 3, minAge: 11,
    quiz: [
      { q: 'Kerajaan maritim besar di Sumatra yang menjadi pusat perdagangan abad ke-7 adalah...', opts: ['Sriwijaya', 'Tarumanegara', 'Singasari', 'Pajajaran'], a: 0 },
      { q: 'Kenaikan harga barang secara umum dan terus-menerus dalam ekonomi disebut...', opts: ['Deflasi', 'Inflasi', 'Devaluasi', 'Subsidi'], a: 1 }
    ]
  },
  {
    id: 'nonfiksi_kbbi', name: 'Kamus Besar Bahasa Indonesia (KBBI)', genre: 'non_fiksi', genreLabel: 'Non-Fiksi',
    cost: 260000, gain: 10, happy: 2, minAge: 12,
    quiz: [
      { q: 'Penulisan kata baku yang tepat menurut KBBI adalah...', opts: ['Apotik', 'Apotek', 'Aktifitas', 'Praktek'], a: 1 },
      { q: 'Penulisan kata baku yang benar untuk "resiko" adalah...', opts: ['Risiko', 'Resikho', 'Riziko', 'Risyiko'], a: 0 }
    ]
  },
  {
    id: 'komik_slapstick', name: 'Komik Slapstick & Meme Viral', genre: 'brainrot', genreLabel: 'Komik / Brainrot',
    cost: 45000, gain: 0, happy: 4, minAge: 6,
    quiz: []
  },
  {
    id: 'buku_brainrot', name: 'Kompilasi Tren Brainrot & Gosip', genre: 'brainrot', genreLabel: 'Komik / Brainrot',
    cost: 40000, gain: 0, happy: 3, minAge: 8,
    quiz: []
  }
];

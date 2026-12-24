// Konstanta [default] Bagian 2C — Menu Les & Kursus
export const LES_CONSTANTS = {
  MAX_PRACTICE_PER_ITEM_PER_YEAR: 3,
  PRACTICE_SUCCESS_CHANCE: 0.70,
  PRACTICE_GAIN_MIN: 5,
  PRACTICE_GAIN_MAX: 10,
  TIER_THRESHOLDS: [0, 20, 40, 65, 90], // 0-19 T1, 20-39 T2, 40-64 T3, 65-89 T4, 90-100 T5
  MUSIC_TIERS: ['Pemula', 'Dasar', 'Menengah', 'Mahir', 'Maestro'],
  COOKING_TIERS: ['Pemula', 'Dasar', 'Menengah', 'Mahir', 'Chef'],
  GENERIC_TIERS: ['Pemula', 'Dasar', 'Menengah', 'Mahir', 'Ahli']
};

export function getLesTierIndex(skill = 0) {
  const s = Math.max(0, Math.min(100, Math.round(skill || 0)));
  if (s >= 90) return 4;
  if (s >= 65) return 3;
  if (s >= 40) return 2;
  if (s >= 20) return 1;
  return 0;
}

export function getMusicTierName(skill = 0) {
  return LES_CONSTANTS.MUSIC_TIERS[getLesTierIndex(skill)];
}

export function getCookingTierName(skill = 0) {
  return LES_CONSTANTS.COOKING_TIERS[getLesTierIndex(skill)];
}

export function getGenericCourseTierName(skill = 0) {
  return LES_CONSTANTS.GENERIC_TIERS[getLesTierIndex(skill)];
}

export const LES_CATEGORIES = [
  { id: 'bimbel', name: 'Bimbel', ico: '📚', scheduleGroup: 'les' },
  { id: 'akademik_dasar', name: 'Akademik Dasar', ico: '✏️', scheduleGroup: 'les' },
  { id: 'bahasa', name: 'Bahasa', ico: '🌐', scheduleGroup: 'les' },
  { id: 'musik', name: 'Musik', ico: '🎸', scheduleGroup: 'kursus' },
  { id: 'seni', name: 'Seni', ico: '🎨', scheduleGroup: 'kursus' },
  { id: 'keterampilan', name: 'Keterampilan', ico: '💻', scheduleGroup: 'kursus' },
  { id: 'memasak', name: 'Kelas Memasak', ico: '👨‍🍳', scheduleGroup: 'kursus' },
  { id: 'olahraga', name: 'Klub Olahraga', ico: '⚽', scheduleGroup: 'kursus' },
  { id: 'bela_diri', name: 'Bela Diri', ico: '🥋', scheduleGroup: 'kursus' }
];

// 2C.2 Bimbel (semua harga per tahun dalam Rupiah)
export const BIMBEL_ITEMS = [
  {
    id: 'go', name: 'Ganesha Operation', isNonLembaga: false,
    prices: { sd: 6000000, smp: 11000000, sma: 12000000, alumni: 14000000 },
    minSdGrade: 3,
    discounts: { kabupaten: 0.10, provinsi: 0.20, nasional_plus: 0.35 },
    ptnBonus: 14
  },
  {
    id: 'primagama', name: 'Primagama', isNonLembaga: false,
    prices: { sd: 4500000, smp: 6000000, sma: 8000000 },
    discounts: { kabupaten: 0.10, provinsi: 0.15, nasional_plus: 0.30 },
    ptnBonus: 11
  },
  {
    id: 'neutron', name: 'Neutron', isNonLembaga: false,
    prices: { sd: 4000000, smp: 5500000, sma: 7500000, alumni: 10000000 },
    discounts: { kabupaten: 0.15, provinsi: 0.20, nasional_plus: 0.30 },
    ptnBonus: 12
  },
  {
    id: 'inten', name: 'Inten', isNonLembaga: false,
    prices: { sma: 13000000, alumni: 18000000 },
    discounts: { kabupaten: 0.05, provinsi: 0.15, nasional_plus: 0.40 },
    ptnBonus: 24
  },
  {
    id: 'bta', name: 'BTA', isNonLembaga: false,
    prices: { sma: 11000000, alumni: 15000000 },
    discounts: { kabupaten: 0.05, provinsi: 0.20, nasional_plus: 0.35 },
    ptnBonus: 20
  },
  {
    id: 'ruangguru', name: 'Ruangguru', isNonLembaga: false, hasModes: true,
    modes: [
      {
        id: 'ruangguru_online', name: 'Ruangguru Online', modeLabel: 'Online',
        prices: { sd: 1500000, smp: 2500000, sma: 3500000, alumni: 4000000 },
        minSdGrade: 3,
        discounts: null,
        ptnBonus: 9
      },
      {
        id: 'ruangguru_offline', name: 'Ruangguru Offline', modeLabel: 'Offline',
        prices: { sd: 6000000, smp: 8000000, sma: 11000000 },
        minSdGrade: 4,
        discounts: { kabupaten: 0.10, provinsi: 0.15, nasional_plus: 0.25 },
        ptnBonus: 14
      }
    ]
  },
  {
    id: 'zenius', name: 'Zenius', isNonLembaga: false,
    prices: { sd: 1000000, smp: 1500000, sma: 2500000, alumni: 3000000 },
    discounts: null,
    ptnBonus: 8
  },
  // Les non-lembaga
  {
    id: 'les_tetangga', name: 'Les Tetangga', isNonLembaga: true,
    prices: { tk: 600000, sd: 1200000, smp: 1800000, sma: 2400000 },
    discounts: null,
    ptnBonus: 4
  },
  {
    id: 'les_privat', name: 'Les Privat', isNonLembaga: true,
    prices: { tk: 3000000, sd: 4000000, smp: 6000000, sma: 9000000, alumni: 11000000 },
    discounts: null,
    ptnBonus: 16
  }
];

// 2C.3 Akademik Dasar
export const AKADEMIK_DASAR_ITEMS = [
  { id: 'calistung', name: 'Calistung', prices: { tk: 1500000 }, talent: 'bahasa' },
  { id: 'kumon_mat', name: 'Kumon Matematika', prices: { tk: 4000000, sd: 5000000, smp: 6000000, sma: 7000000 }, talent: 'logika' }
];

// 2C.4 Bahasa (terhubung langsung ke char.languages & Rencana Masa Depan)
export const BAHASA_ITEMS = [
  { id: 'kumon_eng', name: 'Kumon Bahasa Inggris', langId: 'inggris', enrollGain: 8, prices: { tk: 4000000, sd: 5000000, smp: 6000000, sma: 7000000 }, talent: 'bahasa' },
  { id: 'ef', name: 'EF (English First)', langId: 'inggris', enrollGain: 12, prices: { tk: 8000000, sd: 10000000, smp: 11000000, sma: 12000000, dewasa: 14000000 }, talent: 'bahasa' },
  { id: 'lia', name: 'LIA Bahasa Inggris', langId: 'inggris', enrollGain: 9, prices: { sd: 3000000, smp: 4000000, sma: 5000000, dewasa: 6000000 }, talent: 'bahasa' },
  { id: 'bahasa_jepang', name: 'Kursus Bahasa Jepang (JLPT)', langId: 'jepang', enrollGain: 10, prices: { smp: 3000000, sma: 4000000, dewasa: 6000000 }, talent: 'bahasa' },
  { id: 'bahasa_korea', name: 'Bahasa Korea (Sejong Institute)', langId: 'korea', enrollGain: 10, prices: { smp: 3200000, sma: 4200000, dewasa: 5800000 }, talent: 'bahasa' },
  { id: 'bahasa_mandarin', name: 'Kursus Bahasa Mandarin (HSK)', langId: 'mandarin', enrollGain: 10, prices: { sd: 3000000, smp: 3500000, sma: 4500000, dewasa: 6000000 }, talent: 'bahasa' },
  { id: 'bahasa_jerman_arab', name: 'Bahasa Jerman / Arab', langId: 'jerman_arab', enrollGain: 10, prices: { smp: 3200000, sma: 4200000, dewasa: 5500000 }, talent: 'bahasa' }
];

// 2C.5 Musik (26 pilihan — Vokal, Gamelan, + 24 instrumen!)
export const MUSIC_BASE_PRICES = {
  tk: 3000000,
  sd: 4000000,
  smp: 5000000,
  sma_plus: 6000000
};

export const MUSIC_VENUES = [
  { id: 'yamaha', name: 'Yamaha', mult: 1.5 },
  { id: 'purwacaraka', name: 'Purwacaraka', mult: 1.3 },
  { id: 'sanggar_musik', name: 'Sanggar Musik', mult: 0.7 },
  { id: 'guru_privat', name: 'Guru Privat', mult: 1.2 }
];

export const MUSIC_ITEMS = [
  { id: 'vokal', name: 'Vokal', tkAllowed: true },
  { id: 'accordion', name: 'Accordion' },
  { id: 'banjo', name: 'Banjo' },
  { id: 'bass_guitar', name: 'Bass Guitar' },
  { id: 'cello', name: 'Cello' },
  { id: 'didgeridoo', name: 'Didgeridoo' },
  { id: 'drums', name: 'Drums' },
  { id: 'flute', name: 'Flute' },
  { id: 'gamelan', name: 'Gamelan' },
  { id: 'guitar', name: 'Guitar' },
  { id: 'harmonica', name: 'Harmonica' },
  { id: 'harp', name: 'Harp' },
  { id: 'keyboard', name: 'Keyboard', tkAllowed: true },
  { id: 'midi_keyboard', name: 'MIDI Keyboard' },
  { id: 'organ', name: 'Organ' },
  { id: 'pan_flute', name: 'Pan Flute' },
  { id: 'piano', name: 'Piano', tkAllowed: true },
  { id: 'recorder', name: 'Recorder' },
  { id: 'saxophone', name: 'Saxophone' },
  { id: 'steel_drum', name: 'Steel Drum' },
  { id: 'tambourine', name: 'Tambourine' },
  { id: 'triangle', name: 'Triangle' },
  { id: 'trombone', name: 'Trombone' },
  { id: 'trumpet', name: 'Trumpet' },
  { id: 'tuba', name: 'Tuba' },
  { id: 'violin', name: 'Violin' }
];

// 2C.6 Seni
export const SENI_ITEMS = [
  { id: 'lukis', name: 'Lukis', prices: { tk: 1500000, sd: 2000000, smp: 2500000, sma_plus: 3000000 }, talent: 'seni' },
  { id: 'desain', name: 'Desain', prices: { smp: 3000000, sma_plus: 4000000 }, talent: 'seni' },
  { id: 'tari', name: 'Tari', prices: { tk: 1000000, sd: 1500000, smp: 2000000, sma_plus: 2500000 }, talent: 'seni' }
];

// 2C.7 Keterampilan
export const KETERAMPILAN_ITEMS = [
  { id: 'coding', name: 'Coding', prices: { sd: 4000000, smp: 5000000, sma_plus: 6000000 }, talent: 'logika' },
  { id: 'menjahit', name: 'Menjahit', prices: { smp: 1500000, sma_plus: 2500000 }, talent: 'keterampilan' }
];

// 2C.8 Klub Olahraga (9 cabang)
export const SPORT_CLUB_PRICES = {
  tk: 1000000,
  sd: 1500000,
  smp: 2500000,
  sma_plus: 3000000
};

export const SPORT_CLUB_ITEMS = [
  { id: 'sepak_bola', name: 'Sepak Bola', tkAllowed: true },
  { id: 'futsal', name: 'Futsal' },
  { id: 'basket', name: 'Basket' },
  { id: 'voli', name: 'Voli' },
  { id: 'badminton', name: 'Badminton' },
  { id: 'renang', name: 'Renang', tkAllowed: true },
  { id: 'atletik', name: 'Atletik' },
  { id: 'tenis_meja', name: 'Tenis Meja' },
  { id: 'catur', name: 'Catur' }
];

// 2C.9 Bela Diri (9 cabang lengkap + 5 tier sabuk/level [default])
export const MARTIAL_LES_ITEMS = [
  {
    id: 'jiu_jitsu', flag: '🇧🇷', name: 'Jiu-Jitsu',
    prices: { sd: 2200000, smp: 3000000, sma_plus: 4500000 },
    tiers: ['Sabuk Putih', 'Sabuk Biru', 'Sabuk Ungu', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'judo', flag: '🇯🇵', name: 'Judo',
    prices: { sd: 1600000, smp: 2100000, sma_plus: 3200000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'karate', flag: '🇯🇵', name: 'Karate',
    prices: { sd: 1500000, smp: 2000000, sma_plus: 3000000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'kung_fu', flag: '🇨🇳', name: 'Kung Fu',
    prices: { sd: 1800000, smp: 2400000, sma_plus: 3500000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'pencak_silat', flag: '🇮🇩', name: 'Pencak Silat',
    prices: { sd: 1200000, smp: 1600000, sma_plus: 2400000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Merah', 'Sabuk Hitam']
  },
  {
    id: 'taekwondo', flag: '🇰🇷', name: 'Taekwondo',
    prices: { sd: 1700000, smp: 2200000, sma_plus: 3300000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Merah', 'Sabuk Hitam']
  },
  {
    id: 'wushu', flag: '🇨🇳', name: 'Wushu',
    prices: { sd: 1800000, smp: 2400000, sma_plus: 3500000 },
    tiers: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'tinju', flag: '🥊', name: 'Tinju',
    prices: { smp: 2200000, sma_plus: 3500000 },
    tiers: ['Pemula', 'Dasar', 'Menengah', 'Mahir', 'Profesional']
  },
  {
    id: 'muay_thai', flag: '🇹🇭', name: 'Muay Thai',
    prices: { smp: 2500000, sma_plus: 4000000 },
    tiers: ['Pemula', 'Dasar', 'Menengah', 'Mahir', 'Profesional']
  }
];

export function getMartialTierLabel(artId, skill = 0) {
  const art = MARTIAL_LES_ITEMS.find((a) => a.id === artId);
  const idx = getLesTierIndex(skill);
  return art ? art.tiers[idx] : LES_CONSTANTS.GENERIC_TIERS[idx];
}

// 2C.10 Kelas Memasak (8 kelas mulai SMP; SMP 2 jt, SMA ke atas 3 jt [default])
export const COOKING_LES_PRICES = {
  smp: 2000000,
  sma_plus: 3000000
};

export const COOKING_LES_ITEMS = [
  { id: 'american', flag: '🇺🇸', name: 'American Cooking Lessons' },
  { id: 'chinese', flag: '🇨🇳', name: 'Chinese Cooking Lessons' },
  { id: 'italian', flag: '🇮🇹', name: 'Italian Cooking Lessons' },
  { id: 'french', flag: '🇫🇷', name: 'French Cooking Lessons' },
  { id: 'japanese', flag: '🇯🇵', name: 'Japanese Cooking Lessons' },
  { id: 'indian', flag: '🇮🇳', name: 'Indian Cooking Lessons' },
  { id: 'latin', flag: '🇲🇽', name: 'Latin American Cooking Lessons' },
  { id: 'indonesia', flag: '🇮🇩', name: 'Indonesian Cooking Lessons' }
];

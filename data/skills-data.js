export function getSkillLevel(score = 0) {
  const s = Math.max(0, Math.min(100, Math.round(score || 0)));
  if (s >= 90) return { lv: 6, label: 'Master', short: 'Lv.6 Master' };
  if (s >= 72) return { lv: 5, label: 'Ahli', short: 'Lv.5 Ahli' };
  if (s >= 52) return { lv: 4, label: 'Mahir', short: 'Lv.4 Mahir' };
  if (s >= 32) return { lv: 3, label: 'Menengah', short: 'Lv.3 Menengah' };
  if (s >= 15) return { lv: 2, label: 'Amatir', short: 'Lv.2 Amatir' };
  return { lv: 1, label: 'Pemula', short: 'Lv.1 Pemula' };
}

export const JOGGING_PACES = [
  { id: 'santai', label: 'Jalan Santai', intensity: 1, health: 2, atlet: 1, skillGain: 4, riskMinSkill: 0, baseRisk: 0.01 },
  { id: 'normal', label: 'Normal', intensity: 2, health: 4, atlet: 2, skillGain: 6, riskMinSkill: 10, baseRisk: 0.04 },
  { id: 'cepat', label: 'Jalan Cepat', intensity: 3, health: 6, atlet: 4, skillGain: 8, riskMinSkill: 25, baseRisk: 0.14 },
  { id: 'lari', label: 'Lari', intensity: 4, health: 9, atlet: 6, skillGain: 11, riskMinSkill: 40, baseRisk: 0.34 }
];

export const JOGGING_DURATIONS = [
  { id: '15', label: '15 menit', mins: 15, mult: 0.75, riskAdd: 0.0 },
  { id: '30', label: '30 menit', mins: 30, mult: 1.0, riskAdd: 0.04 },
  { id: '45', label: '45 menit', mins: 45, mult: 1.3, riskAdd: 0.12 },
  { id: '60', label: '60 menit', mins: 60, mult: 1.6, riskAdd: 0.22 }
];

export const CFD_OPTIONS = [
  { id: 'cfd_olahraga', label: 'Olahraga di CFD', ico: '🏃', cost: 0 },
  { id: 'cfd_main', label: 'Main & Nongkrong di CFD', ico: '📸', cost: 25000 },
  { id: 'cfd_ngemil', label: 'Ngemil Kuliner CFD', ico: '🍡', cost: 45000 }
];

export const MARTIAL_ARTS = [
  {
    id: 'pencak_silat', flag: '🇮🇩', name: 'Pencak Silat', cost: 180000,
    belts: ['Polos', 'Jambon', 'Hijau', 'Putih', 'Pendekar']
  },
  {
    id: 'karate', flag: '🇯🇵', name: 'Karate', cost: 260000,
    belts: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Biru', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'taekwondo', flag: '🇰🇷', name: 'Taekwondo', cost: 290000,
    belts: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Biru', 'Sabuk Merah', 'Sabuk Hitam']
  },
  {
    id: 'judo', flag: '🇯🇵', name: 'Judo', cost: 340000,
    belts: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Oranye', 'Sabuk Hijau', 'Sabuk Biru', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'kung_fu', flag: '🇨🇳', name: 'Kung Fu', cost: 360000,
    belts: ['Sabuk Putih', 'Sabuk Kuning', 'Sabuk Hijau', 'Sabuk Biru', 'Sabuk Merah', 'Sabuk Cokelat', 'Sabuk Hitam']
  },
  {
    id: 'jiu_jitsu', flag: '🇧🇷', name: 'Jiu-Jitsu', cost: 480000,
    belts: ['Sabuk Putih', 'Sabuk Biru', 'Sabuk Ungu', 'Sabuk Cokelat', 'Sabuk Hitam']
  }
];

export function getMartialBelt(artId, score = 0) {
  const art = MARTIAL_ARTS.find((a) => a.id === artId);
  if (!art) return 'Pemula';
  const idx = Math.min(art.belts.length - 1, Math.floor((Math.max(0, score) / 100) * art.belts.length));
  return art.belts[idx];
}

export const INSTRUMENTS_24 = [
  { id: 'accordion', name: 'Accordion', cost: 280000 },
  { id: 'banjo', name: 'Banjo', cost: 240000 },
  { id: 'bass_guitar', name: 'Bass Guitar', cost: 260000 },
  { id: 'cello', name: 'Cello', cost: 380000 },
  { id: 'didgeridoo', name: 'Didgeridoo', cost: 220000 },
  { id: 'drums', name: 'Drums', cost: 300000 },
  { id: 'flute', name: 'Flute', cost: 240000 },
  { id: 'guitar', name: 'Guitar', cost: 200000 },
  { id: 'harmonica', name: 'Harmonica', cost: 140000 },
  { id: 'harp', name: 'Harp', cost: 450000 },
  { id: 'keyboard', name: 'Keyboard', cost: 250000 },
  { id: 'midi_keyboard', name: 'MIDI Keyboard', cost: 290000, minYear: 1995 },
  { id: 'organ', name: 'Organ', cost: 320000 },
  { id: 'pan_flute', name: 'Pan Flute', cost: 190000 },
  { id: 'piano', name: 'Piano', cost: 360000 },
  { id: 'recorder', name: 'Recorder', cost: 110000 },
  { id: 'saxophone', name: 'Saxophone', cost: 350000 },
  { id: 'steel_drum', name: 'Steel Drum', cost: 240000 },
  { id: 'tambourine', name: 'Tambourine', cost: 110000 },
  { id: 'triangle', name: 'Triangle', cost: 95000 },
  { id: 'trombone', name: 'Trombone', cost: 310000 },
  { id: 'trumpet', name: 'Trumpet', cost: 290000 },
  { id: 'tuba', name: 'Tuba', cost: 340000 },
  { id: 'violin', name: 'Violin', cost: 350000 }
];

export const GYM_TIERS = [
  {
    id: 'gym_taman', name: 'Gym Taman', ico: '🌳', cost: 0,
    health: 4, looks: 1, atlet: 3, skillGain: 4,
    injuryChance: 0.24, illnessChance: 0.18,
    illnesses: ['Infeksi Kulit / Panu', 'Flu Ringan', 'Luka Lecet Karat']
  },
  {
    id: 'gym_majapahit', name: 'Gym Majapahit', ico: '🏋️', cost: 90000,
    health: 6, looks: 3, atlet: 5, skillGain: 6,
    injuryChance: 0.16, illnessChance: 0.11,
    illnesses: ['Jamur Kulit', 'Flu Ringan', 'Biduran Alat Kotor']
  },
  {
    id: 'gym_normal', name: 'Gym Normal', ico: '💪', cost: 320000,
    health: 8, looks: 5, atlet: 7, skillGain: 8,
    injuryChance: 0.06, illnessChance: 0.03,
    illnesses: ['Flu Ringan']
  },
  {
    id: 'gym_elite', name: 'Gym Elite', ico: '🏆', cost: 1150000,
    health: 12, looks: 9, atlet: 10, skillGain: 12,
    injuryChance: 0.015, illnessChance: 0.005,
    illnesses: ['Kelelahan Otot Ringan']
  }
];

export const COOKING_LESSONS = [
  { id: 'indonesia', flag: '🇮🇩', name: 'Indonesia Cooking Lessons', cost: 180000, gain: 8 },
  { id: 'chinese', flag: '🇨🇳', name: 'Chinese Cooking Lessons', cost: 260000, gain: 8 },
  { id: 'american', flag: '🇺🇸', name: 'American Cooking Lessons', cost: 280000, gain: 8 },
  { id: 'indian', flag: '🇮🇳', name: 'Indian Cooking Lessons', cost: 270000, gain: 8 },
  { id: 'latin', flag: '🇲🇽', name: 'Latin American Cooking Lessons', cost: 300000, gain: 9 },
  { id: 'italian', flag: '🇮🇹', name: 'Italian Cooking Lessons', cost: 340000, gain: 9 },
  { id: 'japanese', flag: '🇯🇵', name: 'Japanese Cooking Lessons', cost: 390000, gain: 10 },
  { id: 'french', flag: '🇫🇷', name: 'French Cooking Lessons', cost: 480000, gain: 11 }
];

export const MEDITATION_OPTIONS = [
  { id: 'med_napas', name: 'Meditasi Pernapasan', ico: '🌬️', cost: 0, stress: -10, happy: 3, faith: 0, health: 2, skillGain: 6 },
  { id: 'med_mindful', name: 'Mindfulness & Fokus', ico: '🧠', cost: 0, stress: -12, happy: 4, faith: 0, disiplin: 4, skillGain: 8 },
  { id: 'med_tafakur', name: 'Tafakur & Kontemplasi', ico: '✨', cost: 0, stress: -14, happy: 4, faith: 8, skillGain: 8 },
  { id: 'med_yoga', name: 'Yoga & Relaksasi Tubuh', ico: '🧘', cost: 160000, stress: -16, happy: 6, faith: 0, health: 5, skillGain: 10 },
  { id: 'med_retret', name: 'Retret Hening Akhir Pekan', ico: '⛰️', cost: 750000, minAge: 15, stress: -26, happy: 12, faith: 6, health: 4, skillGain: 14 }
];

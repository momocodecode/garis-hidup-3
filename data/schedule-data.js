// Konstanta [default] Bagian 2B — Jadwal Mingguan 168 Jam
export const SCHEDULE_CONSTANTS = {
  TOTAL_WEEKLY_HOURS: 168,
  SLEEP_NORMAL_MIN: 56,
  SLEEP_LOW_MIN: 42,
  SLEEP_MID_STRESS: 5,
  SLEEP_MID_HEALTH: -5,
  SLEEP_LOW_STRESS: 15,
  SLEEP_LOW_HEALTH: -15,
  SLEEP_LOW_SMARTS: -5,

  BUSY_SANTAI_MAX: 60,
  BUSY_NORMAL_MAX: 80,
  BUSY_PADAT_MAX: 98,
  BUSY_SANTAI_STRESS: -5,
  BUSY_PADAT_STRESS: 10,
  BUSY_OVER_STRESS: 20,
  BUSY_OVER_HEALTH: -10,

  MANDATORY_SISWA: 40,
  MANDATORY_MAHASISWA: 24,
  MANDATORY_BEKERJA: 40,

  STRESS_CRISIS_THRESHOLD: 80,
  STRESS_CRISIS_REST_STRESS: -15,
  STRESS_CRISIS_MED_COST: 500000,
  STRESS_CRISIS_MED_STRESS: -10,
  STRESS_CRISIS_MED_HEALTH: 10,
  STRESS_CRISIS_PUSH_STRESS: 5,
  STRESS_CRISIS_PUSH_HEALTH: -10
};

export const SCHEDULE_CATEGORIES = [
  { id: 'tidur', name: 'Tidur', ico: '🌙' },
  { id: 'belajar', name: 'Belajar', ico: '📚' },
  { id: 'sosial', name: 'Sosial', ico: '❤️' },
  { id: 'keahlian', name: 'Keahlian', ico: '⚡' }
];

export const SCHEDULE_ACTIVITIES = [
  { id: 'tidur', cat: 'tidur', name: 'Tidur', ico: '🌙', max: 98, removable: true },

  { id: 'wajib', cat: 'belajar', name: 'Sekolah', ico: '🏫', max: 40, mandatory: true, removable: false },
  { id: 'belajar_mandiri', cat: 'belajar', name: 'Belajar Mandiri', ico: '📖', max: 30, removable: true },
  { id: 'les', cat: 'belajar', name: 'Les', ico: '📝', max: 12, requiresLes: true, removable: true },
  { id: 'ekskul', cat: 'belajar', name: 'Ekskul', ico: '🏆', max: 10, requiresStudent: true, removable: true },

  { id: 'keluarga', cat: 'sosial', name: 'Keluarga', ico: '🏠', max: 30, removable: true },
  { id: 'teman', cat: 'sosial', name: 'Teman', ico: '👥', max: 30, removable: true },
  { id: 'ibadah', cat: 'sosial', name: 'Ibadah', ico: '🕌', max: 20, removable: true },

  { id: 'olahraga', cat: 'keahlian', name: 'Olahraga', ico: '🏃', max: 20, removable: true },
  { id: 'hobi', cat: 'keahlian', name: 'Hobi', ico: '🎨', max: 20, removable: true },
  { id: 'kursus', cat: 'keahlian', name: 'Kursus', ico: '🎯', max: 12, requiresKursus: true, removable: true }
];

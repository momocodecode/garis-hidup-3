export const INCOME_CATEGORIES = [
  'Gaji',
  'Kerja Sampingan',
  'Pemberian Keluarga',
  'Sewa Kos',
  'Jual Aset',
  'Hadiah Lomba',
  'Lainnya'
];

export const EXPENSE_CATEGORIES = [
  'Gaya Hidup',
  'Transportasi',
  'Belanja Online',
  'Pendidikan',
  'Kendaraan',
  'Properti dan KPR',
  'Kesehatan',
  'Tilang',
  'Lainnya'
];

// Konstanta [default] Bagian 3.2 — Gaya Hidup
export const LIFESTYLE_DEFAULT_ID = 'sederhana';

export const LIFESTYLE_TIERS = [
  {
    id: 'hemat',
    name: 'Hemat',
    cost: 18000000,
    effects: { kebahagiaan: -3, kesehatan: -3, stres: 3 },
    desc: 'Bahagia −3, Sehat −3, Stres +3 / tahun'
  },
  {
    id: 'sederhana',
    name: 'Sederhana',
    cost: 36000000,
    effects: {},
    desc: 'Tidak ada efek stat tambahan'
  },
  {
    id: 'nyaman',
    name: 'Nyaman',
    cost: 72000000,
    effects: { kebahagiaan: 3, stres: -3 },
    desc: 'Bahagia +3, Stres −3 / tahun'
  },
  {
    id: 'mewah',
    name: 'Mewah',
    cost: 180000000,
    effects: { kebahagiaan: 6, penampilan: 3, stres: -5 },
    desc: 'Bahagia +6, Penampilan +3, Stres −5 / tahun'
  }
];

export function getLifestyleById(id) {
  return LIFESTYLE_TIERS.find((t) => t.id === id) || LIFESTYLE_TIERS[1];
}

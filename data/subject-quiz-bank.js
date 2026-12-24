import { BASE_SEKOLAH_BANK } from './quiz-base-sekolah.js?v=v13';
import { BASE_KULIAH_BANK } from './quiz-base-kuliah.js?v=v13';
import { EXTRA_SD_BANK } from './quiz-extra-sd.js?v=v13';
import { EXTRA_SMP_BANK } from './quiz-extra-smp.js?v=v13';
import { EXTRA_SMA_SMK_BANK } from './quiz-extra-sma-smk.js?v=v13';
import { EXTRA_KULIAH_BANK_A } from './quiz-extra-kuliah-a.js?v=v13';
import { EXTRA_KULIAH_BANK_B } from './quiz-extra-kuliah-b.js?v=v13';

function mergeQuizBanks(...banks) {
  const merged = {};
  const seenIds = new Set();
  for (const bank of banks) {
    if (!bank) continue;
    for (const [subject, items] of Object.entries(bank)) {
      if (!merged[subject]) merged[subject] = [];
      for (const item of items) {
        if (!item || seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        merged[subject].push(item);
      }
    }
  }
  return merged;
}

export const SUBJECT_QUIZ_BANK = mergeQuizBanks(
  BASE_SEKOLAH_BANK,
  BASE_KULIAH_BANK,
  EXTRA_SD_BANK,
  EXTRA_SMP_BANK,
  EXTRA_SMA_SMK_BANK,
  EXTRA_KULIAH_BANK_A,
  EXTRA_KULIAH_BANK_B
);

/**
 * Memetakan nama mata pelajaran di rapor (SD/SMP/SMA/SMK/Kuliah) ke kunci bank soal yang sesuai.
 */
export function resolveQuizSubjectKey(subjectName, levelKey) {
  const lv = String(levelKey || '').toUpperCase();
  if (lv === 'SD') {
    if (subjectName === 'IPA' || subjectName === 'IPS') return 'IPAS (Sains & Sosial)';
    if (subjectName === 'Seni Budaya') return 'Seni Budaya & Prakarya';
    if (subjectName === 'PJOK') return 'PJOK (Olahraga)';
  }
  if (lv === 'SMP') {
    if (subjectName === 'IPA') return 'IPA (Fisika & Biologi)';
    if (subjectName === 'IPS') return 'IPS & Sejarah';
    if (subjectName === 'Informatika') return 'Informatika & Prakarya';
  }
  if (lv === 'SMK') {
    if (subjectName === 'Matematika') return 'Matematika Terapan';
  }
  return subjectName;
}

/**
 * Mengembalikan daftar label `grade` yang diizinkan secara ketat sesuai jenjang & kelas/semester pemain.
 * Tidak pernah memakai `tier`, melainkan mencocokkan label `grade` secara eksak.
 */
export function getAllowedGradesForEdu(levelKey, gradeNum, isUni = false) {
  const g = Math.max(1, Number(gradeNum) || 1);
  if (isUni) {
    if (g <= 2) return ['Sem 1-2'];
    if (g <= 5) return ['Sem 3-5'];
    return ['Sem 6-8'];
  }
  const lv = String(levelKey || '').toUpperCase();
  if (lv === 'SD') return [`SD ${Math.min(6, Math.max(1, g))}`];
  if (lv === 'SMP') return [`SMP ${Math.min(9, Math.max(7, g))}`];
  if (lv === 'SMK') {
    const gg = Math.min(12, Math.max(10, g));
    return [`SMK ${gg}`, `SMA ${gg}`];
  }
  if (lv === 'SMA') return [`SMA ${Math.min(12, Math.max(10, g))}`];
  return [`SD ${Math.min(6, g)}`];
}

// Konstanta [default] Bagian 2 — Gameplay
export const GAMEPLAY_B2_CONSTANTS = {
  AGE_STEP_YEARS: 1,
  REPEAT_INTERACTION_ANGER_PENALTY: -10,
  ROMANTIC_INTIMATE_MIN_AGE: 18,
  RANDOM_EVENT_MIN_PER_GROUP: 30,
  RANDOM_EVENT_COOLDOWN_YEARS: 5,
  PRE_TURN_QUESTIONS_MIN: 1,
  PRE_TURN_QUESTIONS_MAX: 3,
  PRE_TURN_QUESTION_COOLDOWN_YEARS: 5
};

export const AGE_GROUPS = [
  { id: 'balita', label: 'Balita', minAge: 1, maxAge: 5 },
  { id: 'anak', label: 'Anak', minAge: 6, maxAge: 12 },
  { id: 'remaja', label: 'Remaja', minAge: 13, maxAge: 18 },
  { id: 'dewasa_muda', label: 'Dewasa Muda', minAge: 19, maxAge: 30 },
  { id: 'dewasa', label: 'Dewasa', minAge: 31, maxAge: 57 },
  { id: 'lansia', label: 'Lansia', minAge: 58, maxAge: 150 }
];

export function getAgeGroupId(age) {
  const a = Number(age) || 0;
  if (a <= 5) return 'balita';
  if (a <= 12) return 'anak';
  if (a <= 18) return 'remaja';
  if (a <= 30) return 'dewasa_muda';
  if (a <= 57) return 'dewasa';
  return 'lansia';
}

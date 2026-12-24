// Pengaturan Permainan Persisten (ala BitLife, tersimpan di localStorage)
import { SafeStorage, SLOT_KEYS, THEME_KEY } from './storage.js?v=v13';

export const SETTINGS_KEY = 'gh_settings_v1';

export const DEFAULT_SETTINGS = {
  // 1. Suara
  sfxEnabled: true,
  sfxVolume: 0.65,
  musicEnabled: false,
  musicVolume: 0.35,
  // 2. Tampilan
  themeMode: 'light', // 'light' | 'dark' | 'system'
  textSize: 'normal', // 'kecil' | 'normal' | 'besar'
  reduceMotion: false,
  // 3. Permainan
  confirmAgeUp: false,
  showChoiceHints: true,
  // 4. Data
  autoSave: true
};

function clamp01(v, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, Math.round(n * 100) / 100));
}

export function normalizeSettings(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const themeMode = ['light', 'dark', 'system'].includes(src.themeMode) ? src.themeMode : DEFAULT_SETTINGS.themeMode;
  const textSize = ['kecil', 'normal', 'besar'].includes(src.textSize) ? src.textSize : DEFAULT_SETTINGS.textSize;
  return {
    sfxEnabled: src.sfxEnabled !== undefined ? Boolean(src.sfxEnabled) : DEFAULT_SETTINGS.sfxEnabled,
    sfxVolume: clamp01(src.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    musicEnabled: src.musicEnabled !== undefined ? Boolean(src.musicEnabled) : DEFAULT_SETTINGS.musicEnabled,
    musicVolume: clamp01(src.musicVolume, DEFAULT_SETTINGS.musicVolume),
    themeMode,
    textSize,
    reduceMotion: Boolean(src.reduceMotion),
    confirmAgeUp: Boolean(src.confirmAgeUp),
    showChoiceHints: src.showChoiceHints !== undefined ? Boolean(src.showChoiceHints) : DEFAULT_SETTINGS.showChoiceHints,
    autoSave: src.autoSave !== undefined ? Boolean(src.autoSave) : DEFAULT_SETTINGS.autoSave
  };
}

export function loadSettings() {
  const saved = SafeStorage.get(SETTINGS_KEY, null);
  if (saved) return normalizeSettings(saved);
  // Migrasi ringan dari key tema lama jika belum ada pengaturan
  const legacyTheme = SafeStorage.get(THEME_KEY, null);
  const migrated = { ...DEFAULT_SETTINGS };
  if (legacyTheme === 'album-night' || legacyTheme === 'sepia-night' || legacyTheme === 'retro-light') {
    migrated.themeMode = 'dark';
  }
  return normalizeSettings(migrated);
}

export function saveSettings(next) {
  const clean = normalizeSettings(next);
  SafeStorage.set(SETTINGS_KEY, clean);
  return clean;
}

export function updateSettings(patch) {
  const cur = loadSettings();
  return saveSettings({ ...cur, ...(patch || {}) });
}

export function resolveEffectiveTheme(themeMode) {
  if (themeMode === 'dark') return 'album-night';
  if (themeMode === 'light') return 'album-light';
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'album-night' : 'album-light';
  }
  return 'album-light';
}

export function getTextScaleForSize(textSize) {
  if (textSize === 'kecil') return 0.9;
  if (textSize === 'besar') return 1.12;
  return 1;
}

/**
 * Memastikan save lama (dari key lama sebelum multi-slot) otomatis masuk ke Slot 1
 * tanpa menimpa Slot 1 jika sudah terisi.
 */
export function ensureLegacySaveInSlot1() {
  const slot1 = SafeStorage.get(SLOT_KEYS[0], null);
  if (slot1) return false;
  const legacyKeys = ['gh_save', 'gh_state', 'garis_hidup_save', 'gh_slot_0'];
  for (const k of legacyKeys) {
    const oldData = SafeStorage.get(k, null);
    if (oldData && typeof oldData === 'object' && oldData.char) {
      SafeStorage.set(SLOT_KEYS[0], oldData);
      return true;
    }
  }
  return false;
}

export function validateImportedSave(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return { ok: false, error: 'Teks JSON simpanan masih kosong.' };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Format JSON tidak valid. Periksa kembali teks simpanan.' };
  }
  if (!parsed || typeof parsed !== 'object' || !parsed.char || !parsed.char.name || !parsed.finance) {
    return { ok: false, error: 'Data tidak dikenali sebagai simpanan GARIS HIDUP yang sah.' };
  }
  return { ok: true, data: parsed };
}

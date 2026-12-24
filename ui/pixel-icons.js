// Wrapper kompatibilitas ikon — kini seluruh ikon menggunakan gaya coretan pulpen SVG (Album Kenangan).
import { doodleIcon, DOODLE_KEYS } from './doodle-icons.js?v=v15';

const KEY_SET = new Set(DOODLE_KEYS);

const EMOJI_TO_KEY = {
  '\u{1F4BC}': 'career', '\u{1F4B0}': 'assets', '\u2764\uFE0F': 'rel', '\u2764': 'rel', '\u{1F49E}': 'rel', '\u{1F498}': 'rel', '\u22EF': 'act',
  '\u{1F393}': 'grad', '\u{1F3EB}': 'school', '\u{1F392}': 'school', '\u{1F4DA}': 'book', '\u{1F4D6}': 'book', '\u{1F4D8}': 'book', '\u{1F4C4}': 'scroll', '\u{1F4DC}': 'scroll', '\u{1F4CB}': 'journal',
  '\u{1F9E0}': 'brain', '\u{1FA79}': 'med', '\u{1F3E5}': 'med', '\u{1FA7A}': 'med', '\u271A': 'med',
  '\u{1F3C6}': 'trophy', '\u{1F947}': 'medal', '\u{1F948}': 'medal', '\u{1F949}': 'medal', '\u{1F3C5}': 'medal', '\u{1F396}\uFE0F': 'shield', '\u{1F396}': 'shield',
  '\u{1F522}': 'book', '\u{1F4D0}': 'book', '\u{1F3AF}': 'target', '\u{1F916}': 'code', '\u{1F4CA}': 'chart', '\u{1F4C8}': 'chart', '\u{1F4C9}': 'chart',
  '\u{1F941}': 'music', '\u{1F3C3}': 'run', '\u{1F399}\uFE0F': 'music', '\u{1F399}': 'music', '\u{1F3A4}': 'music',
  '\u{1F6B2}': 'sepeda', '\u{1F3CD}\uFE0F': 'motor', '\u{1F3CD}': 'motor', '\u{1F697}': 'mobil', '\u{1F69A}': 'truk',
  '\u{1F3E0}': 'rumah', '\u{1F3E1}': 'rumah', '\u{1F3E2}': 'kos', '\u{1F3DB}\uFE0F': 'bank', '\u{1F3DB}': 'bank', '\u{1F3EA}': 'shop',
  '\u{1FA99}': 'gold', '\u{1F4B5}': 'cash', '\u{1F4B3}': 'card', '\u{1F48E}': 'diamond',
  '\u{1F512}': 'lock', '\u26A0\uFE0F': 'warn', '\u26A0': 'warn', '\u2705': 'check', '\u2713': 'check', '\u2728': 'spark', '\u{1F31F}': 'spark', '\u2605': 'star',
  '\u{1F333}': 'plant', '\u{1F33F}': 'plant', '\u{1F465}': 'people', '\u{1F469}': 'people', '\u{1F468}': 'people', '\u{1F91D}': 'people', '\u{1F44B}': 'people', '\u{1F5E3}': 'chat', '\u{1F4AC}': 'chat',
  '\u{1F37C}': 'baby', '\u{1F36D}': 'food', '\u{1F381}': 'gift', '\u{1F4E6}': 'bag', '\u{1F9F3}': 'bag', '\u{1F6CD}': 'bag', '\u{1F6D2}': 'bag',
  '\u2615': 'coffee', '\u{1F35B}': 'food', '\u{1F361}': 'food', '\u{1F373}': 'cook',
  '\u{1F319}': 'moon', '\u{1F6CC}': 'moon', '\u{1F324}': 'sun', '\u{1F334}': 'plant', '\u26F0': 'tanah',
  '\u{1F3B5}': 'music', '\u{1F3B8}': 'music', '\u{1F3A8}': 'art', '\u26BD': 'sport', '\u{1F94A}': 'gym', '\u{1F94B}': 'gym', '\u{1F3CB}': 'gym', '\u{1F4AA}': 'gym', '\u{1F9D8}': 'moon',
  '\u{1F4BB}': 'code', '\u{1F310}': 'globe', '\u{1F30D}': 'globe', '\u270F': 'journal', '\u{1F4DD}': 'journal', '\u{1F9EA}': 'med',
  '\u2708': 'plane', '\u{1F3AC}': 'film', '\u{1F39F}': 'film', '\u{1F3B0}': 'dice', '\u{1F3B2}': 'dice', '\u{1F3AE}': 'game', '\u{1F9E9}': 'game', '\u{1F4F8}': 'camera',
  '\u{1F54C}': 'pray', '\u262A': 'pray', '\u{1F64F}': 'pray',
  '\u2696': 'scale', '\u{1F5F3}': 'flag', '\u{1F3F3}': 'flag', '\u{1F3C1}': 'flag', '\u{1F6A7}': 'warn', '\u{1F9F1}': 'shield',
  '\u{1FAAA}': 'idcard', '\u{1F6AA}': 'door', '\u23F8': 'pause', '\u25B6': 'play', '\u26A1': 'bolt', '\u{1F525}': 'fire', '\u{1F4A5}': 'fire', '\u{1F4A2}': 'fire', '\u{1F6A8}': 'alert', '\u{1F635}': 'warn',
  '\u{1F451}': 'crown', '\u{1F6E0}': 'wrench', '\u{1F528}': 'wrench', '\u2702': 'wrench', '\u{1F552}': 'clock', '\u23F1': 'clock',
  '\u{1F408}': 'pet', '\u{1F415}': 'pet', '\u{1F405}': 'pet', '\u{1F413}': 'pet',
  '\u{1F352}': 'food', '\u{1F34B}': 'food', '7\uFE0F\u20E3': 'dice', '\u{1F514}': 'bell',
  '\u2753': 'spark', '\u{1F32C}': 'spark', '\u{1F998}': 'run', '\u2630': 'menu', '\u25D0': 'theme'
};

export function pxIcon(name, size = 18, cls = '') {
  const key = KEY_SET.has(name) ? name : (EMOJI_TO_KEY[name] || name || 'spark');
  return doodleIcon(key, size, cls);
}

export function iconFor(raw, size = 18, cls = '') {
  if (!raw) return doodleIcon('spark', size, cls);
  const str = String(raw).trim();
  if (KEY_SET.has(str)) return doodleIcon(str, size, cls);
  if (EMOJI_TO_KEY[str]) return doodleIcon(EMOJI_TO_KEY[str], size, cls);
  for (const [em, key] of Object.entries(EMOJI_TO_KEY)) {
    if (str.includes(em)) return doodleIcon(key, size, cls);
  }
  return doodleIcon(str, size, cls);
}

export function vehicleIcon(vehType, size = 18) {
  const t = String(vehType || '').toLowerCase();
  if (t.includes('sepeda')) return doodleIcon('sepeda', size);
  if (t.includes('motor')) return doodleIcon('motor', size);
  if (t.includes('truk') || t.includes('bus')) return doodleIcon('truk', size);
  if (t.includes('kapal') || t.includes('yacht') || t.includes('phinisi')) return doodleIcon('ship', size);
  if (t.includes('heli')) return doodleIcon('heli', size);
  if (t.includes('pesawat') || t.includes('jet')) return doodleIcon('plane', size);
  return doodleIcon('mobil', size);
}

export function propertyIcon(prop, size = 18) {
  if (!prop) return doodleIcon('rumah', size);
  if (prop.isLand || /tanah|lahan/i.test(prop.name || '')) return doodleIcon('tanah', size);
  if ((prop.monthlyRent || 0) > 0 || /kos|kontrak/i.test(prop.name || '')) return doodleIcon('kos', size);
  return doodleIcon('rumah', size);
}

export function drawCanvasPixelIcon() {
  // Tidak digunakan lagi pada tampilan Album Kenangan (digantikan SVG coretan pulpen).
}

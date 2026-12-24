// Generator Foto Polaroid Karakter & Momen Bergaya Gambar Tangan (SVG Datar, Tanpa Gradasi)
// Berubah otomatis mengikuti usia, jenjang pendidikan, pekerjaan, gender, kulit, rambut, dan ekspresi.

import { SKIN_TONES, HAIR_COLORS } from '../data/names.js?v=v13';

const INK = '#1C2566';

function esc(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Menentukan jenjang hidup aktif untuk warna sampul buku & label tab Sekolah/Karir.
 * Fungsi murni (mudah diuji dengan unit test).
 */
export function getLifeStageInfo(state) {
  const age = state?.char?.age ?? 0;
  const edu = state?.edu || {};
  const jenjang = String(edu.jenjangAktif || '').toUpperCase();
  const aktifSekolah = edu.statusAktif === 'aktif_sekolah';
  const aktifKuliah = edu.statusAktif === 'aktif_kuliah';
  const isSchooling = aktifSekolah || aktifKuliah;

  if (age < 6 && !aktifSekolah) {
    return {
      key: 'bayi',
      label: age < 3 ? 'Masa Bayi' : 'Masa Balita',
      short: age < 3 ? 'Bayi' : 'Balita',
      isSchooling: false
    };
  }
  if (!isSchooling && age < 12) {
    return { key: 'sd', label: 'Masa Kanak-kanak', short: 'Anak', isSchooling: false };
  }
  if (!isSchooling && age < 15) {
    return { key: 'smp', label: 'Masa Remaja', short: 'Remaja', isSchooling: false };
  }
  if (!isSchooling && age < 18) {
    return { key: 'sma', label: 'Masa Remaja Akhir', short: 'Remaja', isSchooling: false };
  }
  if (aktifSekolah && (jenjang.includes('SD') || jenjang.includes('TK') || jenjang.includes('PAUD') || age < 12)) {
    return {
      key: 'sd',
      label: jenjang.includes('TK') || jenjang.includes('PAUD') ? 'Masa TK / PAUD' : 'Masa SD',
      short: jenjang.includes('TK') ? 'TK' : 'SD',
      isSchooling: true
    };
  }
  if (aktifSekolah && (jenjang.includes('SMP') || (age >= 12 && age < 15))) {
    return { key: 'smp', label: 'Masa SMP', short: 'SMP', isSchooling: true };
  }
  if (aktifSekolah && (jenjang.includes('SMA') || jenjang.includes('SMK') || jenjang.includes('MA') || age < 18)) {
    return { key: 'sma', label: jenjang.includes('SMK') ? 'Masa SMK' : 'Masa SMA', short: jenjang.includes('SMK') ? 'SMK' : 'SMA', isSchooling: true };
  }
  if (aktifKuliah) {
    return { key: 'kuliah', label: 'Masa Kuliah', short: 'Kuliah', isSchooling: true };
  }
  if (age >= 60) {
    return { key: 'lansia', label: 'Masa Senja', short: 'Lansia', isSchooling: false };
  }
  return { key: 'dewasa', label: 'Masa Dewasa', short: state?.career?.title || 'Dewasa', isSchooling: false };
}

function getOutfitConfig(stageKey, opts = {}) {
  if (stageKey === 'bayi') {
    return { shirt: '#FFD43B', collar: '#FAFBFF', tie: null, bib: true, bg: '#E6F2FC' };
  }
  if (stageKey === 'sd') {
    return { shirt: '#FAFBFF', collar: '#FAFBFF', tie: '#E0343C', vest: null, bg: '#FDECEC' };
  }
  if (stageKey === 'smp') {
    return { shirt: '#FAFBFF', collar: '#FAFBFF', tie: '#1C2566', vest: null, bg: '#E9EEF9' };
  }
  if (stageKey === 'sma') {
    return { shirt: '#FAFBFF', collar: '#FAFBFF', tie: '#6C7A96', vest: null, bg: '#EDF1F7' };
  }
  if (stageKey === 'kuliah') {
    return { shirt: '#FAFBFF', collar: '#17936B', tie: null, jacket: '#17936B', bg: '#E5F5EF' };
  }
  if (stageKey === 'lansia') {
    return { shirt: '#8C6BB1', collar: '#FAFBFF', tie: null, batik: true, bg: '#F1ECF8' };
  }
  // Dewasa / Pekerja
  if (opts.isAsn) {
    return { shirt: '#C9B28B', collar: '#B59B70', tie: null, pocket: true, bg: '#F5F0E6' };
  }
  if (opts.jobCat === 'medis' || /dokter|perawat/i.test(opts.jobTitle || '')) {
    return { shirt: '#FAFBFF', collar: '#17936B', tie: '#17936B', jacket: '#FAFBFF', bg: '#E7F6F0' };
  }
  if (opts.jobCat === 'formal' || opts.jobCat === 'korporat') {
    return { shirt: '#FAFBFF', collar: '#FAFBFF', tie: '#E0343C', jacket: '#1C2566', bg: '#EBEFF9' };
  }
  return { shirt: '#3B82C4', collar: '#FAFBFF', tie: null, bg: '#EAF2FA' };
}

function resolveSkin(skinId) {
  return SKIN_TONES.find((s) => s.id === skinId) || SKIN_TONES[2];
}

function resolveHair(hairColorId, age) {
  if (age >= 62) return { c: '#AEB6C9', hi: '#D6DCEB' };
  return HAIR_COLORS.find((h) => h.id === hairColorId) || HAIR_COLORS[0];
}

/**
 * Menghasilkan SVG potret karakter bergaya ilustrasi buku gambar tangan (datar, tanpa gradasi).
 */
export function renderPortraitSvg(charOrNpc, opts = {}) {
  const age = charOrNpc?.age ?? 10;
  const gender = charOrNpc?.gender || 'L';
  const av = charOrNpc?.avatar || {};
  const skin = resolveSkin(av.skin);
  const hair = resolveHair(av.hairColor, age);
  const stageKey = opts.stageKey || (age < 6 ? 'bayi' : age < 12 ? 'sd' : age < 15 ? 'smp' : age < 18 ? 'sma' : age >= 60 ? 'lansia' : 'dewasa');
  const outfit = getOutfitConfig(stageKey, opts);

  const happy = charOrNpc?.stats?.kebahagiaan ?? 70;
  const stress = charOrNpc?.hidden?.stres ?? 20;
  const isSad = happy < 35 || stress >= 75;
  const isVeryHappy = happy >= 75 && stress < 45;

  const isBaby = age < 3;
  const isKid = age >= 3 && age < 12;
  const headR = isBaby ? 22 : isKid ? 20 : 19;
  const headY = isBaby ? 45 : 43;
  const neckW = isBaby ? 10 : 12;

  const headgear = av.headgear || 'none';
  const hairStyle = av.hairStyle || (gender === 'P' ? 'panjang' : 'lurus');
  const hasHijab = headgear === 'hijab';
  const hasPeci = headgear === 'peci';
  const hasTopi = headgear === 'topi';
  const hasUdeng = headgear === 'udeng';
  const hasGlasses = Boolean(av.glasses);

  // Rambut belakang untuk rambut panjang / ikal
  let backHair = '';
  if (!hasHijab && !isBaby && (hairStyle === 'panjang' || hairStyle === 'ikal' || hairStyle === 'keriting' || (gender === 'P' && hairStyle === 'lurus'))) {
    if (hairStyle === 'keriting') {
      backHair = `<path d="M23 42C20 48 21 57 24 63C27 68 32 70 37 68H63C68 70 73 68 76 63C79 57 80 48 77 42C75 26 64 20 50 20C36 20 25 26 23 42Z" fill="${hair.c}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    } else if (hairStyle === 'sanggul') {
      backHair = `<circle cx="50" cy="19" r="10" fill="${hair.c}" stroke="${INK}" stroke-width="2.2"/>`;
    } else {
      backHair = `<path d="M26 42C24 54 25 65 29 72H71C75 65 76 54 74 42C73 27 63 20 50 20C37 20 27 27 26 42Z" fill="${hair.c}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
  }

  // Rambut depan / poni
  let frontHair = '';
  if (hasHijab) {
    frontHair = `
      <path d="M23 44C23 26 35 18 50 18C65 18 77 26 77 44C77 56 80 71 84 88H16C20 71 23 56 23 44Z" fill="${outfit.tie || '#2B59C3'}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="50" cy="${headY + 1}" rx="${headR - 2}" ry="${headR}" fill="${skin.base}" stroke="${INK}" stroke-width="2.1"/>
      <path d="M31 ${headY - 4}C35 ${headY - 16} 65 ${headY - 16} 69 ${headY - 4}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (isBaby) {
    frontHair = `<path d="M46 24C44 17 52 15 54 20C57 17 61 20 56 25" fill="none" stroke="${hair.c}" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (hairStyle === 'cepak') {
    frontHair = `<path d="M31 ${headY - 5}C32 ${headY - 19} 40 ${headY - 23} 50 ${headY - 23}C60 ${headY - 23} 68 ${headY - 19} 69 ${headY - 5}C64 ${headY - 11} 57 ${headY - 13} 50 ${headY - 13}C43 ${headY - 13} 36 ${headY - 11} 31 ${headY - 5}Z" fill="${hair.c}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`;
  } else {
    frontHair = `<path d="M30 ${headY - 3}C30 ${headY - 20} 40 ${headY - 24} 50 ${headY - 24}C61 ${headY - 24} 70 ${headY - 19} 70 ${headY - 3}C65 ${headY - 10} 59 ${headY - 12} 54 ${headY - 9}C48 ${headY - 13} 38 ${headY - 12} 30 ${headY - 3}Z" fill="${hair.c}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`;
  }

  // Penutup kepala (Peci / Topi / Udeng)
  let hatSvg = '';
  if (!hasHijab && hasPeci) {
    hatSvg = `<path d="M31 28L33 17C40 15 60 15 67 17L69 28C60 26 40 26 31 28Z" fill="#1C2233" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`;
  } else if (!hasHijab && hasTopi) {
    hatSvg = `<path d="M30 29C32 18 42 15 50 15C58 15 68 18 70 29Z" fill="#E0343C" stroke="${INK}" stroke-width="2.1"/><path d="M27 29H77C75 33 65 34 50 33C36 32 29 31 27 29Z" fill="#1C2566"/>`;
  } else if (!hasHijab && hasUdeng) {
    hatSvg = `<path d="M30 29C34 22 45 20 50 24C55 20 66 22 70 29C62 27 38 27 30 29Z" fill="#FAFBFF" stroke="${INK}" stroke-width="2.1"/><path d="M47 22L50 15L53 22" fill="#FAFBFF" stroke="${INK}" stroke-width="2"/>`;
  }

  // Ekspresi wajah
  const eyeY = headY + 1;
  const mouthSvg = isSad
    ? `<path d="M44 ${headY + 12}C46 ${headY + 9.5} 54 ${headY + 9.5} 56 ${headY + 12}" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
    : isVeryHappy
      ? `<path d="M43 ${headY + 9}C45 ${headY + 14.5} 55 ${headY + 14.5} 57 ${headY + 9}Z" fill="#FAFBFF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M44 ${headY + 10}C47 ${headY + 13} 53 ${headY + 13} 56 ${headY + 10}" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`;

  const browsSvg = isSad
    ? `<path d="M39 ${eyeY - 6}L45 ${eyeY - 7.5}M61 ${eyeY - 6}L55 ${eyeY - 7.5}" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`
    : `<path d="M39 ${eyeY - 6.5}C41 ${eyeY - 8} 44 ${eyeY - 8} 45.5 ${eyeY - 6.5}M54.5 ${eyeY - 6.5}C56 ${eyeY - 8} 59 ${eyeY - 8} 61 ${eyeY - 6.5}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;

  const glassesSvg = hasGlasses
    ? `<circle cx="42.5" cy="${eyeY}" r="5.2" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="57.5" cy="${eyeY}" r="5.2" fill="none" stroke="${INK}" stroke-width="2"/><path d="M47.8 ${eyeY}H52.2" stroke="${INK}" stroke-width="2"/>`
    : '';

  const ageLinesSvg = age >= 60
    ? `<path d="M36 ${headY + 6}C37 ${headY + 8} 37 ${headY + 10} 36 ${headY + 11}M64 ${headY + 6}C63 ${headY + 8} 63 ${headY + 10} 64 ${headY + 11}" fill="none" stroke="${skin.shade}" stroke-width="1.5" stroke-linecap="round"/>`
    : '';

  // Badan & pakaian
  const bodySvg = `
    <path d="M18 96C19 75 30 66 50 66C70 66 81 75 82 96Z" fill="${outfit.jacket || outfit.shirt}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    ${outfit.jacket ? `<path d="M40 66L50 86L60 66Z" fill="${outfit.shirt}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : ''}
    ${outfit.bib ? `<path d="M36 67C38 80 62 80 64 67Z" fill="#FAFBFF" stroke="${INK}" stroke-width="2"/>` : ''}
    ${outfit.tie ? `<path d="M47 68H53L51.5 73L54 88L50 93L46 88L48.5 73Z" fill="${outfit.tie}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : ''}
    ${outfit.batik ? `<path d="M32 78L36 74L40 78L36 82ZM60 78L64 74L68 78L64 82Z" fill="#FFD43B" stroke="${INK}" stroke-width="1.4"/>` : ''}
    <path d="M41 66L50 74L59 66" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `;

  // Hiasan latar sketsa pulpen tipis di dalam bingkai foto
  const backdropDoodle = stageKey === 'sd' || stageKey === 'smp' || stageKey === 'sma'
    ? '<path d="M10 18L13 13L16 18M84 16L87 21M88 15L83 20" stroke="#C9DBF5" stroke-width="2" stroke-linecap="round"/>'
    : stageKey === 'kuliah'
      ? '<path d="M10 16H18M14 12V20M83 18L88 14L91 19" stroke="#B7DFD1" stroke-width="2" stroke-linecap="round"/>'
      : '<circle cx="14" cy="16" r="3" fill="none" stroke="#C9DBF5" stroke-width="1.8"/><path d="M84 14L86 19L91 17" fill="none" stroke="#C9DBF5" stroke-width="1.8" stroke-linecap="round"/>';

  return `
    <svg class="polaroid-svg" viewBox="0 0 100 96" role="img" aria-label="Potret ${esc(charOrNpc?.name || 'Karakter')}">
      <rect x="0" y="0" width="100" height="96" fill="${outfit.bg}"/>
      ${backdropDoodle}
      ${backHair}
      ${bodySvg}
      ${!hasHijab ? `<rect x="${50 - neckW / 2}" y="${headY + headR - 5}" width="${neckW}" height="13" rx="4" fill="${skin.shade}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${!hasHijab ? `<circle cx="${50 - headR + 1}" cy="${headY + 2}" r="4.5" fill="${skin.base}" stroke="${INK}" stroke-width="2"/><circle cx="${50 + headR - 1}" cy="${headY + 2}" r="4.5" fill="${skin.base}" stroke="${INK}" stroke-width="2"/>` : ''}
      ${!hasHijab ? `<ellipse cx="50" cy="${headY}" rx="${headR}" ry="${headR + 1}" fill="${skin.base}" stroke="${INK}" stroke-width="2.2"/>` : ''}
      ${frontHair}
      ${hatSvg}
      <circle cx="37.5" cy="${headY + 6.5}" r="3.2" fill="#E0343C" opacity="0.22"/>
      <circle cx="62.5" cy="${headY + 6.5}" r="3.2" fill="#E0343C" opacity="0.22"/>
      ${browsSvg}
      <circle cx="42.5" cy="${eyeY}" r="2.2" fill="${INK}"/>
      <circle cx="57.5" cy="${eyeY}" r="2.2" fill="${INK}"/>
      <circle cx="43.2" cy="${eyeY - 0.7}" r="0.7" fill="#FAFBFF"/>
      <circle cx="58.2" cy="${eyeY - 0.7}" r="0.7" fill="#FAFBFF"/>
      <path d="M49.5 ${headY + 4.5}L50.8 ${headY + 6.8}H49" fill="none" stroke="${skin.shade}" stroke-width="1.6" stroke-linecap="round"/>
      ${mouthSvg}
      ${glassesSvg}
      ${ageLinesSvg}
    </svg>
  `;
}

/**
 * Merender kartu Polaroid karakter lengkap dengan bingkai kertas putih, selotip, dan caption tulisan tangan.
 */
export function renderPolaroidCard(charOrNpc, opts = {}) {
  const sizeCls = opts.size || 'md'; // 'xs' | 'sm' | 'md' | 'lg'
  const caption = opts.caption ?? '';
  const showTape = opts.tape !== false;
  return `
    <div class="polaroid-frame polaroid-${sizeCls}">
      ${showTape ? '<span class="polaroid-tape" aria-hidden="true"></span>' : ''}
      <div class="polaroid-photo">${renderPortraitSvg(charOrNpc, opts)}</div>
      ${caption ? `<div class="polaroid-caption">${esc(caption)}</div>` : ''}
    </div>
  `;
}

/**
 * Mendeteksi apakah sebuah entri catatan adalah momen besar yang layak mendapat
 * foto polaroid kenangan atau stempel tinta di halaman buku tulis.
 */
export function classifyJournalMoment(entry, ageKey) {
  const txt = String(entry?.text || '');
  const low = txt.toLowerCase();

  if (low.includes('aku lahir sebagai bayi') || (ageKey === 0 && low.includes('aku lahir'))) {
    return { kind: 'polaroid', scene: 'birth', caption: 'Hari Pertamaku di Dunia', stamp: 'LAHIR' };
  }
  const isFailOrWarn = entry?.tone === 'bad'
    || entry?.tone === 'warn'
    || /\b(gagal|tidak lulus|belum lulus|harus mengulang|mengulang)\b/i.test(txt)
    || (/ujian kelulusan/i.test(txt) && !/\b(resmi|berhasil|dinyatakan)\s+lulus\b/i.test(txt));
  if (!isFailOrWarn && /(?:^|[^a-z])lulus\b.*(sd|smp|sma|smk|kuliah|sarjana|wisuda|d3|s1|s2|s3)|resmi menyandang gelar|hari kelulusan/i.test(txt)) {
    return { kind: 'stamp', label: 'LULUS!', tone: 'green', scene: 'grad', caption: 'Hari Kelulusan' };
  }
  if (/juara|medali emas|medali perak|medali perunggu|lolos seleksi|diterima.*(ptn|universitas|akmil|akpol|stan|mext|gks|cpns|bumn)/i.test(txt)) {
    return { kind: 'stamp', label: /juara|medali/i.test(txt) ? 'JUARA!' : 'LOLOS!', tone: 'green' };
  }
  if (/resmi masuk (sd|smp|sma|smk|kuliah)|hari pertama.*(sd|smp|sma|kuliah)/i.test(txt)) {
    return { kind: 'polaroid', scene: 'school', caption: 'Babak Sekolah Baru', stamp: 'BARU' };
  }
  if (/resmi menikah|akad nikah|pemberkatan nikah|hari pernikahan/i.test(txt)) {
    return { kind: 'polaroid', scene: 'wedding', caption: 'Hari Pernikahan', stamp: 'SAH!' };
  }
  if (/anak.*lahir|menyambut kelahiran/i.test(txt)) {
    return { kind: 'polaroid', scene: 'birth', caption: 'Anggota Keluarga Baru', stamp: 'BAHAGIA' };
  }
  if (/membeli rumah|beli rumah|kpr rumah|kunci rumah/i.test(txt)) {
    return { kind: 'stamp', label: 'RUMAH BARU', tone: 'green' };
  }
  if (entry?.tone === 'bad' && /dipecat|bangkrut|ditarik|kecanduan|meninggal|wafat|sakit berat/i.test(txt)) {
    return { kind: 'stamp', label: 'CATATAN BERAT', tone: 'red' };
  }
  return null;
}

/**
 * Ilustrasi mini sketsa tangan datar untuk momen besar di dalam halaman log.
 */
export function renderMomentPolaroidHtml(moment, charOrNpc, opts = {}) {
  if (!moment) return '';
  if (moment.kind === 'stamp') {
    const toneCls = moment.tone === 'red' ? 'is-red' : 'is-green';
    return `<span class="ink-stamp ${toneCls}" aria-label="Stempel ${esc(moment.label)}">${esc(moment.label)}</span>`;
  }
  // Polaroid momen (menampilkan potret karakter + stempel sudut)
  return `
    <div class="moment-polaroid-row">
      <div class="polaroid-frame polaroid-moment">
        <span class="polaroid-tape" aria-hidden="true"></span>
        <div class="polaroid-photo">${renderPortraitSvg(charOrNpc, opts)}</div>
        <div class="polaroid-caption">${esc(moment.caption || 'Kenangan')}</div>
        ${moment.stamp ? `<span class="ink-stamp is-mini is-red">${esc(moment.stamp)}</span>` : ''}
      </div>
    </div>
  `;
}

import {
  LES_CONSTANTS, LES_CATEGORIES, BIMBEL_ITEMS, AKADEMIK_DASAR_ITEMS,
  BAHASA_ITEMS, MUSIC_BASE_PRICES, MUSIC_VENUES, MUSIC_ITEMS,
  SENI_ITEMS, KETERAMPILAN_ITEMS, SPORT_CLUB_PRICES, SPORT_CLUB_ITEMS,
  MARTIAL_LES_ITEMS, COOKING_LES_PRICES, COOKING_LES_ITEMS,
  getLesTierIndex, getMusicTierName, getCookingTierName, getGenericCourseTierName, getMartialTierLabel
} from '../data/les-data.js?v=v13';
import { rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import { currentYear, applyStatDelta } from './rules.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';

export function ensureLesState(state) {
  if (!state.edu) return;
  if (!Array.isArray(state.edu.lesAktif)) state.edu.lesAktif = [];
  if (!state.char.skills) {
    state.char.skills = { jogging: 0, gym: 0, meditation: 0, gardening: 0, martial: {}, instruments: {}, cooking: {}, otherCourses: {} };
  }
  const sk = state.char.skills;
  if (!sk.martial) sk.martial = {};
  if (!sk.instruments) sk.instruments = {};
  if (!sk.cooking) sk.cooking = {};
  if (!sk.otherCourses) sk.otherCourses = {};
  if (!state.char.languages) {
    state.char.languages = { inggris: 6, jepang: 0, korea: 0, mandarin: 0, jerman_arab: 0 };
  }
  for (const lk of ['inggris', 'jepang', 'korea', 'mandarin', 'jerman_arab']) {
    if (typeof state.char.languages[lk] !== 'number') state.char.languages[lk] = 0;
  }
  if (!state.quotas) state.quotas = {};
  if (!state.quotas.lesPractice) state.quotas.lesPractice = {};
}

export function getCharacterEduStage(state) {
  const edu = state.edu || {};
  const age = state.char.age || 0;
  const isTK = edu.statusAktif === 'paud_tk';
  const isSD = edu.statusAktif === 'aktif_sekolah' && edu.jenjangAktif === 'SD/MI';
  const sdGrade = isSD ? (edu.kelasAtauSemester || 1) : 0;
  const isSMP = edu.statusAktif === 'aktif_sekolah' && edu.jenjangAktif === 'SMP/MTs';
  const isSMA = edu.statusAktif === 'aktif_sekolah' && (edu.jenjangAktif === 'SMA/MA' || edu.jenjangAktif === 'SMK');
  const isMahasiswa = edu.statusAktif === 'aktif_kuliah';
  const isAlumni = !isTK && !isSD && !isSMP && !isSMA && !isMahasiswa && (edu.statusAktif === 'gap_year' || edu.ijazahTertinggi === 'SMA');
  const isDewasa = !isTK && !isSD && !isSMP && !isSMA && (isMahasiswa || isAlumni || age >= 18);
  const isSmaPlus = isSMA || isDewasa;
  const label = isTK ? 'TK' : isSD ? `SD Kelas ${sdGrade}` : isSMP ? 'SMP' : isSMA ? 'SMA/SMK' : isAlumni ? 'Alumni SMA' : isMahasiswa ? 'Mahasiswa (Dewasa)' : isDewasa ? 'Dewasa' : 'Belum Sekolah';
  return { isTK, isSD, sdGrade, isSMP, isSMA, isMahasiswa, isAlumni, isDewasa, isSmaPlus, label };
}

// Jenjang tertinggi medali dari lomba apa pun di Bagian 2A [default]
export function getHighestMedalTier(state) {
  let rank = 0; // 0 = none, 1 = kabupaten, 2 = provinsi, 3 = nasional_plus
  const scanStage = (st) => {
    const s = String(st || '').toLowerCase();
    if (s.includes('internasional') || s.includes('nasional')) rank = Math.max(rank, 3);
    else if (s.includes('provinsi')) rank = Math.max(rank, 2);
    else if (s.includes('kabupaten') || s.includes('kota')) rank = Math.max(rank, 1);
  };
  for (const a of (state.char.achievements || [])) {
    if (a.medal && !a.isCertificateOnly) scanStage(a.stage);
  }
  for (const m of (state.edu?.medaliOlimpiade || [])) {
    if (m.medali && m.medali !== 'Finalis') scanStage(m.tingkat);
  }
  if (rank === 3) return 'nasional_plus';
  if (rank === 2) return 'provinsi';
  if (rank === 1) return 'kabupaten';
  return null;
}

export function medalTierLabel(tier) {
  if (tier === 'nasional_plus') return 'Medali Nasional/Internasional';
  if (tier === 'provinsi') return 'Medali Provinsi';
  if (tier === 'kabupaten') return 'Medali Kabupaten';
  return null;
}

function lookupStagePrice(prices, st, minSdGrade = 0) {
  if (!prices) return null;
  if (st.isTK) return prices.tk ?? null;
  if (st.isSD) {
    if (minSdGrade && st.sdGrade < minSdGrade) return null;
    return prices.sd ?? null;
  }
  if (st.isSMP) return prices.smp ?? null;
  if (st.isSMA) return prices.sma ?? prices.sma_plus ?? null;
  if (st.isAlumni) return prices.alumni ?? prices.dewasa ?? prices.sma_plus ?? null;
  if (st.isDewasa) return prices.dewasa ?? prices.sma_plus ?? null;
  return null;
}

function applyMedalDiscount(basePrice, discounts, medalTier) {
  if (!basePrice || !discounts || !medalTier) return { basePrice, discountPct: 0, finalPrice: basePrice };
  const pct = discounts[medalTier] || 0;
  return {
    basePrice,
    discountPct: Math.round(pct * 100),
    finalPrice: Math.round(basePrice * (1 - pct))
  };
}

export function getActiveLesEntries(state) {
  ensureLesState(state);
  const year = currentYear(state);
  return (state.edu.lesAktif || []).filter((l) => l.enrolledYear === year || l.enrolledYear === undefined);
}

export function hasActiveScheduleGroup(state, group) {
  const active = getActiveLesEntries(state);
  if (group === 'les') {
    return active.some((l) => l.scheduleGroup === 'les' || l.jenis === 'akademik');
  }
  if (group === 'kursus') {
    return active.some((l) => l.scheduleGroup === 'kursus' || l.jenis === 'bakat');
  }
  return false;
}

export function getActiveKursusTargets(state) {
  return getActiveLesEntries(state).filter((l) => l.scheduleGroup === 'kursus' && l.skillGroup && l.skillId);
}

export function isLesEnrolledThisYear(state, uniqueId) {
  const year = currentYear(state);
  return (state.edu.lesAktif || []).some((l) => (l.id === uniqueId || l.skillKey === uniqueId) && (l.enrolledYear === year || l.enrolledYear === undefined));
}

export function getSkillScore(state, skillGroup, skillId) {
  ensureLesState(state);
  const sk = state.char.skills;
  if (skillGroup === 'instruments') return sk.instruments[skillId] || 0;
  if (skillGroup === 'martial') return sk.martial[skillId] || 0;
  if (skillGroup === 'cooking') return sk.cooking[skillId] || 0;
  if (skillGroup === 'languages') return state.char.languages?.[skillId] || 0;
  return sk.otherCourses[`${skillGroup}:${skillId}`] || 0;
}

export function addSkillScore(state, skillGroup, skillId, delta) {
  ensureLesState(state);
  const sk = state.char.skills;
  if (skillGroup === 'instruments') {
    sk.instruments[skillId] = clamp((sk.instruments[skillId] || 0) + delta, 0, 100);
    if (state.char.talents?.musik) state.char.talents.musik.skill = Math.max(state.char.talents.musik.skill, sk.instruments[skillId]);
    return sk.instruments[skillId];
  }
  if (skillGroup === 'martial') {
    sk.martial[skillId] = clamp((sk.martial[skillId] || 0) + delta, 0, 100);
    if (state.char.talents?.olahraga) state.char.talents.olahraga.skill = Math.max(state.char.talents.olahraga.skill, sk.martial[skillId]);
    return sk.martial[skillId];
  }
  if (skillGroup === 'cooking') {
    sk.cooking[skillId] = clamp((sk.cooking[skillId] || 0) + delta, 0, 100);
    if (state.char.talents?.keterampilan) state.char.talents.keterampilan.skill = Math.max(state.char.talents.keterampilan.skill, sk.cooking[skillId]);
    return sk.cooking[skillId];
  }
  if (skillGroup === 'languages') {
    state.char.languages[skillId] = clamp((state.char.languages[skillId] || 0) + delta, 0, 100);
    if (state.char.talents?.bahasa) {
      state.char.talents.bahasa.skill = Math.max(state.char.talents.bahasa.skill, state.char.languages[skillId]);
      state.char.talents.bahasa.revealed = true;
    }
    return state.char.languages[skillId];
  }
  const key = `${skillGroup}:${skillId}`;
  sk.otherCourses[key] = clamp((sk.otherCourses[key] || 0) + delta, 0, 100);
  return sk.otherCourses[key];
}

export function getSkillTierLabel(skillGroup, skillId, score) {
  if (skillGroup === 'instruments') return getMusicTierName(score);
  if (skillGroup === 'martial') return getMartialTierLabel(skillId, score);
  if (skillGroup === 'cooking') return getCookingTierName(score);
  return getGenericCourseTierName(score);
}

// Daftar item tersedia per kategori sesuai jenjang karakter saat ini (Bagian 2C.1 - 2C.10)
export function getAvailableItemsInCategory(state, catId) {
  ensureLesState(state);
  const st = getCharacterEduStage(state);
  if (st.label === 'Belum Sekolah') return [];
  const medalTier = getHighestMedalTier(state);

  if (catId === 'bimbel') {
    const out = [];
    for (const item of BIMBEL_ITEMS) {
      if (item.hasModes) {
        // Ruangguru muncul sebagai 1 item, lalu pilih Online / Offline
        const availModes = item.modes.map((m) => {
          const bp = lookupStagePrice(m.prices, st, m.minSdGrade || 0);
          if (bp === null) return null;
          const pr = applyMedalDiscount(bp, m.discounts, medalTier);
          return {
            id: m.id,
            name: m.name,
            modeLabel: m.modeLabel,
            catId: 'bimbel',
            scheduleGroup: 'les',
            ptnBonus: m.ptnBonus,
            enrolled: isLesEnrolledThisYear(state, m.id),
            ...pr
          };
        }).filter(Boolean);
        if (availModes.length) {
          out.push({
            id: 'ruangguru',
            name: 'Ruangguru',
            isNonLembaga: false,
            hasModes: true,
            modes: availModes,
            enrolled: availModes.some((m) => m.enrolled),
            finalPrice: Math.min(...availModes.map((m) => m.finalPrice)),
            discountPct: Math.max(...availModes.map((m) => m.discountPct))
          });
        }
        continue;
      }
      const bp = lookupStagePrice(item.prices, st, item.minSdGrade || 0);
      if (bp === null) continue;
      const pr = applyMedalDiscount(bp, item.discounts, medalTier);
      out.push({
        id: item.id,
        name: item.name,
        catId: 'bimbel',
        scheduleGroup: 'les',
        isNonLembaga: Boolean(item.isNonLembaga),
        ptnBonus: item.ptnBonus || 8,
        enrolled: isLesEnrolledThisYear(state, item.id),
        ...pr
      });
    }
    return out;
  }

  if (catId === 'akademik_dasar') {
    return AKADEMIK_DASAR_ITEMS.map((item) => {
      const bp = lookupStagePrice(item.prices, st);
      if (bp === null) return null;
      return {
        id: item.id, name: item.name, catId, scheduleGroup: 'les', talent: item.talent,
        basePrice: bp, discountPct: 0, finalPrice: bp,
        enrolled: isLesEnrolledThisYear(state, item.id)
      };
    }).filter(Boolean);
  }

  if (catId === 'bahasa') {
    return BAHASA_ITEMS.map((item) => {
      const bp = lookupStagePrice(item.prices, st);
      if (bp === null) return null;
      const langId = item.langId || 'inggris';
      const score = getSkillScore(state, 'languages', langId);
      const skillKey = `languages:${langId}`;
      return {
        id: item.id, name: item.name, catId, scheduleGroup: 'les', talent: item.talent,
        langId, enrollGain: item.enrollGain || 8,
        skillGroup: 'languages', skillId: langId, skillKey,
        skill: score, tierLabel: getGenericCourseTierName(score),
        basePrice: bp, discountPct: 0, finalPrice: bp,
        enrolled: isLesEnrolledThisYear(state, item.id) || isLesEnrolledThisYear(state, skillKey)
      };
    }).filter(Boolean);
  }

  if (catId === 'musik') {
    const basePrice = st.isTK ? MUSIC_BASE_PRICES.tk : st.isSD ? MUSIC_BASE_PRICES.sd : st.isSMP ? MUSIC_BASE_PRICES.smp : st.isSmaPlus ? MUSIC_BASE_PRICES.sma_plus : null;
    if (basePrice === null) return [];
    return MUSIC_ITEMS
      .filter((m) => !st.isTK || m.tkAllowed)
      .map((m) => {
        const score = getSkillScore(state, 'instruments', m.id);
        const tierLabel = getMusicTierName(score);
        const skillKey = `instruments:${m.id}`;
        return {
          id: m.id,
          name: m.name,
          catId: 'musik',
          scheduleGroup: 'kursus',
          skillGroup: 'instruments',
          skillId: m.id,
          skillKey,
          hasVenues: true,
          basePrice,
          venues: MUSIC_VENUES.map((v) => ({
            ...v,
            finalPrice: Math.round(basePrice * v.mult)
          })),
          skill: score,
          tierLabel,
          enrolled: isLesEnrolledThisYear(state, skillKey)
        };
      });
  }

  if (catId === 'seni') {
    return SENI_ITEMS.map((item) => {
      const bp = lookupStagePrice(item.prices, st);
      if (bp === null) return null;
      const score = getSkillScore(state, 'seni', item.id);
      const skillKey = `seni:${item.id}`;
      return {
        id: item.id, name: item.name, catId, scheduleGroup: 'kursus',
        skillGroup: 'seni', skillId: item.id, skillKey, talent: item.talent,
        basePrice: bp, discountPct: 0, finalPrice: bp,
        skill: score, tierLabel: getGenericCourseTierName(score),
        enrolled: isLesEnrolledThisYear(state, skillKey)
      };
    }).filter(Boolean);
  }

  if (catId === 'keterampilan') {
    return KETERAMPILAN_ITEMS.map((item) => {
      const bp = lookupStagePrice(item.prices, st);
      if (bp === null) return null;
      const score = getSkillScore(state, 'keterampilan', item.id);
      const skillKey = `keterampilan:${item.id}`;
      return {
        id: item.id, name: item.name, catId, scheduleGroup: 'kursus',
        skillGroup: 'keterampilan', skillId: item.id, skillKey, talent: item.talent,
        basePrice: bp, discountPct: 0, finalPrice: bp,
        skill: score, tierLabel: getGenericCourseTierName(score),
        enrolled: isLesEnrolledThisYear(state, skillKey)
      };
    }).filter(Boolean);
  }

  if (catId === 'olahraga') {
    const bp = st.isTK ? SPORT_CLUB_PRICES.tk : st.isSD ? SPORT_CLUB_PRICES.sd : st.isSMP ? SPORT_CLUB_PRICES.smp : st.isSmaPlus ? SPORT_CLUB_PRICES.sma_plus : null;
    if (bp === null) return [];
    return SPORT_CLUB_ITEMS
      .filter((s) => !st.isTK || s.tkAllowed)
      .map((s) => {
        const score = getSkillScore(state, 'olahraga', s.id);
        const skillKey = `olahraga:${s.id}`;
        return {
          id: s.id, name: s.name, catId, scheduleGroup: 'kursus',
          skillGroup: 'olahraga', skillId: s.id, skillKey, talent: 'olahraga',
          basePrice: bp, discountPct: 0, finalPrice: bp,
          skill: score, tierLabel: getGenericCourseTierName(score),
          enrolled: isLesEnrolledThisYear(state, skillKey)
        };
      });
  }

  if (catId === 'bela_diri') {
    return MARTIAL_LES_ITEMS.map((ma) => {
      const bp = lookupStagePrice(ma.prices, st);
      if (bp === null) return null;
      const score = getSkillScore(state, 'martial', ma.id);
      const skillKey = `martial:${ma.id}`;
      return {
        id: ma.id, flag: ma.flag, name: ma.name, catId, scheduleGroup: 'kursus',
        skillGroup: 'martial', skillId: ma.id, skillKey, talent: 'olahraga',
        basePrice: bp, discountPct: 0, finalPrice: bp,
        skill: score, tierLabel: getMartialTierLabel(ma.id, score),
        enrolled: isLesEnrolledThisYear(state, skillKey)
      };
    }).filter(Boolean);
  }

  if (catId === 'memasak') {
    const bp = st.isSMP ? COOKING_LES_PRICES.smp : st.isSmaPlus ? COOKING_LES_PRICES.sma_plus : null;
    if (bp === null) return [];
    return COOKING_LES_ITEMS.map((ck) => {
      const score = getSkillScore(state, 'cooking', ck.id);
      const skillKey = `cooking:${ck.id}`;
      return {
        id: ck.id, flag: ck.flag, name: ck.name, catId, scheduleGroup: 'kursus',
        skillGroup: 'cooking', skillId: ck.id, skillKey, talent: 'keterampilan',
        basePrice: bp, discountPct: 0, finalPrice: bp,
        skill: score, tierLabel: getCookingTierName(score),
        enrolled: isLesEnrolledThisYear(state, skillKey)
      };
    });
  }

  return [];
}

export function getAvailableLesCategories(state) {
  return LES_CATEGORIES.filter((c) => getAvailableItemsInCategory(state, c.id).length > 0);
}

export function enrollLesProgram(state, spec, payment = {}) {
  ensureLesState(state);
  const year = currentYear(state);
  const uniqueKey = spec.skillKey || spec.id;
  if (isLesEnrolledThisYear(state, uniqueKey)) {
    return { ok: false, msg: `Kamu sudah terdaftar di ${spec.name} untuk tahun ini.` };
  }

  const price = Math.max(0, Math.round(Number(spec.finalPrice) || 0));
  const pay = processPayment(state, price, payment.mode, payment.selfAmount, `Daftar ${spec.name}`);
  if (!pay.ok) {
    addLog(state, `Aku ingin mendaftar ${spec.name}, tetapi ${pay.msg.toLowerCase()}`, { tone: 'warn' });
    return pay;
  }

  const record = {
    id: spec.id,
    skillKey: spec.skillKey || null,
    catId: spec.catId,
    name: spec.venueName ? `${spec.name} (${spec.venueName})` : spec.name,
    rawName: spec.name,
    venueName: spec.venueName || null,
    scheduleGroup: spec.scheduleGroup,
    jenis: spec.scheduleGroup === 'les' ? 'akademik' : 'bakat',
    skillGroup: spec.skillGroup || null,
    skillId: spec.skillId || null,
    langId: spec.langId || null,
    talentKey: spec.talent || null,
    ptnBonus: spec.ptnBonus || 0,
    biaya: price,
    discountPct: spec.discountPct || 0,
    enrolledYear: year
  };

  state.edu.lesAktif.push(record);
  if (record.talentKey && state.char.talents?.[record.talentKey]) {
    state.char.talents[record.talentKey].revealed = true;
  }
  if (record.scheduleGroup === 'les') markActivityDone(state, 'studyOrRead');

  // Kursus bahasa langsung memberi fondasi kemahiran bahasa terkait
  let langBoostMsg = '';
  if (record.skillGroup === 'languages' && record.skillId) {
    const gain = spec.enrollGain || 8;
    const nextLang = addSkillScore(state, 'languages', record.skillId, gain);
    langBoostMsg = ` Kemahiran bahasa naik +${gain} menjadi ${nextLang}.`;
  }

  const discTxt = record.discountPct > 0 ? ` (Diskon Medali ${record.discountPct}%)` : '';
  addLog(state, `Aku resmi mendaftar ${record.name} untuk tahun ini (${pay.label}${discTxt}).${langBoostMsg}`, { tone: 'good' });

  const curSkill = record.skillGroup && record.skillId ? getSkillScore(state, record.skillGroup, record.skillId) : state.char.stats.kecerdasan;
  const barLbl = record.skillGroup && record.skillId ? `${record.rawName} (${getSkillTierLabel(record.skillGroup, record.skillId, curSkill)})` : 'Kecerdasan';

  return {
    ok: true,
    msg: `Terdaftar di ${record.name}!`,
    resultCard: {
      title: 'Resmi Terdaftar!',
      body: `Kamu terdaftar di ${record.name} selama tahun ini (${pay.label}${discTxt}).${langBoostMsg}${['instruments', 'martial', 'cooking', 'languages'].includes(record.skillGroup) ? ' Tombol Latihan (maks 3×/tahun) kini terbuka!' : ' Sekarang kamu bisa menambahkannya di Jadwal Mingguan.'}`,
      barLabel: barLbl,
      barValue: curSkill
    }
  };
}

// 2C.11 Latihan (Musik, Bela Diri, Kelas Memasak): maks 3x/th per item, 70% naik +5..10, 30% tidak naik!
export function practiceLesSkill(state, skillGroup, skillId, displayName) {
  ensureLesState(state);
  const skillKey = `${skillGroup}:${skillId}`;
  if (!isLesEnrolledThisYear(state, skillKey)) {
    return { ok: false, msg: `Daftar ${displayName} untuk tahun ini dulu agar tombol Latihan terbuka.` };
  }

  const used = state.quotas.lesPractice[skillKey] || 0;
  if (used >= LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR) {
    return { ok: false, msg: `Batas latihan ${displayName} tahun ini sudah penuh (${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR}/${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR}).` };
  }

  state.quotas.lesPractice[skillKey] = used + 1;
  const rng = getRng(state);
  const prevScore = getSkillScore(state, skillGroup, skillId);
  const prevTier = getSkillTierLabel(skillGroup, skillId, prevScore);

  if (skillGroup === 'martial') {
    markActivityDone(state, 'exercise');
    setStage(state, 'alun_alun', 'happy', `Latihan ${displayName}`);
  } else {
    markActivityDone(state, 'leisure');
    setStage(state, 'rumah_pagi', 'happy', `Latihan ${displayName}`);
  }

  const success = rng.chance(LES_CONSTANTS.PRACTICE_SUCCESS_CHANCE);
  if (success) {
    const gain = rng.int(LES_CONSTANTS.PRACTICE_GAIN_MIN, LES_CONSTANTS.PRACTICE_GAIN_MAX);
    const nextScore = addSkillScore(state, skillGroup, skillId, gain);
    const nextTier = getSkillTierLabel(skillGroup, skillId, nextScore);
    const tierUp = nextTier !== prevTier;

    if (skillGroup === 'martial') {
      applyStatDelta(state, { kesehatan: 4, atletisme: 5, disiplin: 3, kebahagiaan: tierUp ? 8 : 3 });
    } else if (skillGroup === 'instruments') {
      applyStatDelta(state, { kreativitas: 4, kebahagiaan: tierUp ? 8 : 4, stres: -3 });
    } else if (skillGroup === 'languages') {
      applyStatDelta(state, { kecerdasan: 2, disiplin: 2, kebahagiaan: tierUp ? 7 : 3 });
      markActivityDone(state, 'studyOrRead');
    } else {
      applyStatDelta(state, { kreativitas: 4, kebahagiaan: tierUp ? 8 : 5, stres: -3 });
    }

    const stories = {
      instruments: tierUp
        ? `Latihan ${displayName} hari ini mengalir sempurna hingga kemampuanmu naik kelas menjadi ${nextTier}!`
        : `Petikan dan ritme ${displayName}-mu makin rapi hari ini. Skill naik +${nextScore - prevScore} menjadi ${nextScore} (${nextTier}).`,
      martial: tierUp
        ? `Sesi sparring dan jurus ${displayName} sangat tajam! Kamu resmi naik tingkat menjadi ${nextTier}!`
        : `Gerakan dan kuda-kuda ${displayName}-mu makin mantap. Skill naik +${nextScore - prevScore} menjadi ${nextScore} (${nextTier}).`,
      cooking: tierUp
        ? `Hidanganmu di ${displayName} dipuji habis oleh instruktur! Level memasakmu naik menjadi ${nextTier}!`
        : `Bumbu dan teknik memasakmu di ${displayName} makin presisi. Skill naik +${nextScore - prevScore} menjadi ${nextScore} (${nextTier}).`,
      languages: tierUp
        ? `Percakapan dan tata bahasamu di ${displayName} melesat hingga naik tingkat ke ${nextTier}!`
        : `Latihan kosakata dan percakapan ${displayName} berjalan lancar. Kemahiran naik +${nextScore - prevScore} menjadi ${nextScore} (${nextTier}).`
    };
    const msg = stories[skillGroup] || `Latihan ${displayName} berhasil (+${nextScore - prevScore}).`;
    addLog(state, msg, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: tierUp ? `Naik Tingkat: ${nextTier}!` : `Latihan Berhasil (+${nextScore - prevScore})`,
        body: `${msg} (Sisa latihan ${displayName} tahun ini: ${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR - (used + 1)}/${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR}).`,
        barLabel: `${displayName} (${nextTier})`,
        barValue: nextScore
      }
    };
  }

  // 30% tidak naik
  applyStatDelta(state, { stres: 2 });
  const failStories = {
    instruments: `Saat berlatih ${displayName}, fokusmu sempat pecah dan beberapa nada masih meleset sehingga skill belum naik (+0).`,
    martial: `Latihan ${displayName} hari ini terasa berat dan beberapa gerakan masih kaku sehingga skill belum bertambah (+0).`,
    cooking: `Masakanmu di ${displayName} hari ini kurang pas bumbunya sehingga skill memasakmu belum naik (+0).`
  };
  const fmsg = failStories[skillGroup] || `Latihan ${displayName} hari ini belum membuahkan kenaikan skill (+0).`;
  addLog(state, fmsg, { tone: 'warn' });
  return {
    ok: true,
    resultCard: {
      title: 'Belum Ada Kenaikan (+0)',
      body: `${fmsg} (Sisa latihan ${displayName} tahun ini: ${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR - (used + 1)}/${LES_CONSTANTS.MAX_PRACTICE_PER_ITEM_PER_YEAR}).`,
      barLabel: `${displayName} (${prevTier})`,
      barValue: prevScore
    }
  };
}

// Saat +1 TH: pendaftaran tahunan habis, tetapi skill & sabuk tetap tersimpan permanen!
export function expireAnnualLesOnNewYear(state) {
  ensureLesState(state);
  const year = currentYear(state);
  state.edu.lesAktif = (state.edu.lesAktif || []).filter((l) => l.enrolledYear === year);
  state.quotas.lesPractice = {};
}

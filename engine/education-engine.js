import {
  SCHOOLS_SD, SCHOOLS_SMP, SCHOOLS_SMA, UNIVERSITIES, MAJORS, getAllowedMajorsForUniversity,
  LES_CATALOG, EKSKUL_CATALOG, CLIQUES, OLYMPIAD_BRANCHES, QUIZ_BANK, REPORT_SUBJECTS, GRAD_PROGRAMS
} from '../data/education-data.js?v=v13';
import {
  RAPOR_CONSTANTS, EXAM_CONSTANTS, OLYMPIAD_CONSTANTS, SCHOOL_SELECTION_CONSTANTS
} from '../data/career-edu-config.js?v=v13';
import { getParentsSupportCapacity } from './funding.js?v=v13';
import { getEraInfo, eraCost, rp, getCity } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import { currentYear, getQuotaCount, bumpQuota, canParentsSupport, applyStatDelta, buildParentRefusal, removeIllness, reconcileSharedNpcs } from './rules.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { addIncome, spendMoney } from './finance-engine.js?v=v13';
import { createNpc } from './state.js?v=v13';
import { SUBJECT_QUIZ_BANK, resolveQuizSubjectKey, getAllowedGradesForEdu } from '../data/subject-quiz-bank.js?v=v13';
import { GAMEPLAY_CONSTANTS } from '../data/sim-data.js?v=v13';
import { OLYMPIAD_STAGES, OLYMPIAD_LIST, normalizeOlympiadLevel } from '../data/olympiad-data.js?v=v13';
import { getWeeklySummary } from './schedule-engine.js?v=v13';
import { hasActiveScheduleGroup } from './les-engine.js?v=v13';
import { getActiveTraitEffects, grantTrait } from './causal-engine.js?v=v13';
import { getIqProfile } from './quiz-assist.js?v=v13';
import { getCrossSectionModifiers, resolvePendingDealsOnReportCard } from './systemic-logic.js?v=v13';
import {
  ensureAbroadEduFields, evaluateAbroadTrackEligibility, evaluateMandiriAbroadGates,
  getAbroadLivingCostYearly, relocateCharacterAbroad, resolveBondRuleForTrack,
  depositBlockedAccount, refundBlockedAccount
} from './abroad-engine.js?v=v13';
import { getCountryRule } from '../data/visa-rules-data.js?v=v13';
import {
  pickNameProfile, pickInternationalNameProfile, pickDiverseReligionForCity, getNameNickname
} from '../data/names.js?v=v13';
import {
  YEARLY_STUDY_FOCUS, SD_CLASS_ROLES, CLASS_ROLES, UNI_CLASS_ROLES, getYearlyFocusMeta, setYearlyFocus,
  computeRealisticClassSize, getTeacherReportInfluence, buildTeacherComment,
  buildRankAndRival, computeGpaStanding, buildReportBadges,
  buildParentReportMoment, resolveReportParentChoice, applyReportRemedial
} from './report-card-engine.js?v=v13';

export {
  YEARLY_STUDY_FOCUS, SD_CLASS_ROLES, CLASS_ROLES, UNI_CLASS_ROLES, getYearlyFocusMeta, setYearlyFocus,
  computeGpaStanding, resolveReportParentChoice, applyReportRemedial
};

export function getTalentMultiplier(state, key) {
  const t = state.char.talents[key];
  if (!t) return 1.0;
  if (t.potential >= 90) return 2.0;
  if (t.potential >= 70) return 1.5;
  if (t.potential >= 36) return 1.0;
  return 0.5;
}

export function talentLabel(pot) {
  if (pot >= 90) return 'Sangat Berbakat';
  if (pot >= 70) return 'Berbakat';
  if (pot >= 36) return 'Biasa';
  return 'Rendah';
}

function pickClassmateOriginCity(rng, schoolCityId, isAbroad, abroadCityLabel, isIndonesianAtAbroad) {
  if (isAbroad) return isIndonesianAtAbroad ? (stateFallbackCity(schoolCityId)) : abroadCityLabel;
  const metroSet = new Set(['jakarta', 'surabaya', 'bandung', 'yogyakarta', 'medan']);
  if (metroSet.has(schoolCityId) && rng.chance(0.32)) {
    return rng.pick(['jakarta', 'surabaya', 'bandung', 'yogyakarta', 'semarang', 'medan', 'makassar', 'denpasar', 'madiun']);
  }
  return schoolCityId || 'madiun';
}

function stateFallbackCity(cityId) {
  return cityId || 'jakarta';
}

function carryOverCloseClassmates(state, maxKeep = 2) {
  const prev = Array.isArray(state.edu?.classmates) ? state.edu.classmates : [];
  if (!prev.length) return [];
  const npcs = Array.isArray(state.npcs) ? state.npcs : [];
  // Hanya bawa ulang teman lama yang SUDAH resmi ada di state.npcs (Teman/Sahabat/Pacar)
  const candidates = prev
    .map((c) => (c ? npcs.find((n) => n.id === c.id) : null))
    .filter((shared) => shared && shared.alive !== false)
    .sort((a, b) => (b.closeness ?? 0) - (a.closeness ?? 0))
    .slice(0, maxKeep);
  const kept = [];
  for (const shared of candidates) {
    shared.isLegacyFriend = true;
    if (shared.group === 'friends' && !shared.isBestFriend) {
      shared.role = shared.closeness >= 85 ? 'Sahabat Lama' : 'Teman Lama';
    }
    shared.classRole = shared.isBestFriend ? 'Sahabat & Sebangku' : 'Teman Lama';
    shared.job = state.edu?.jenjangAktif || shared.job;
    kept.push(shared);
  }
  return kept;
}

export function ensureSchoolSocial(state, opts = {}) {
  if (!['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) return;
  const rng = getRng(state);
  const year = currentYear(state);
  const isUni = state.edu.statusAktif === 'aktif_kuliah';
  const isAbroad = state.edu.region === 'ABROAD' || Boolean(state.edu.institusi?.isAbroad);
  const abroadCountry = state.edu.country || state.edu.institusi?.country || state.char.country || 'Singapura';
  const abroadCityLabel = state.edu.institusi?.abroadCity || abroadCountry || state.char.abroadCity;
  const schoolCityId = state.char.cityId || 'jakarta';

  if (!state.edu.classSize || state.edu.classSize < 15) {
    state.edu.classSize = computeRealisticClassSize(rng, state.edu);
  }

  // Kumpulkan semua nama terpakai agar tidak ada nama lengkap duplikat di kelas / lingkaran NPC
  const usedNames = new Set();
  const addUsed = (nm) => { if (nm) usedNames.add(String(nm).toLowerCase()); };
  addUsed(state.char?.name);
  (state.npcs || []).forEach((n) => addUsed(n?.name));
  (state.edu.classmates || []).forEach((c) => addUsed(c?.name));
  (state.edu.teachers || []).forEach((t) => addUsed(t?.name));

  if (!Array.isArray(state.edu.classmates)) state.edu.classmates = [];
  const targetCount = opts.targetCount || rng.int(8, 12);

  // Jika kelas kosong atau kurang dari 8 (termasuk migrasi save lama yang hanya 2-5 orang), lengkapi menjadi 8–12!
  if (state.edu.classmates.length < 8) {
    // Sinkronkan referensi bila sudah ada di state.npcs, TANPA memasukkan teman asing ke state.npcs
    state.edu.classmates = state.edu.classmates.map((c) => {
      const existing = (state.npcs || []).find((n) => n.id === c.id);
      if (existing) return existing;
      if (!c.group || c.group === 'friends') c.group = 'classmates';
      c.inRelasi = false;
      return c;
    });

    const existingRoles = new Set(state.edu.classmates.map((c) => c.classRole).filter(Boolean));
    const rolePool = isUni
      ? UNI_CLASS_ROLES
      : state.edu.jenjangAktif === 'SD/MI'
        ? SD_CLASS_ROLES
        : (year < 2010 ? CLASS_ROLES.filter((r) => r !== 'Kreator Kelas') : CLASS_ROLES);
    const availableRoles = rolePool.filter((r) => !existingRoles.has(r));
    const needCount = Math.max(0, targetCount - state.edu.classmates.length);
    const indoAbroadQuota = isAbroad ? Math.min(2, Math.max(1, needCount >= 4 ? rng.int(1, 2) : 1)) : 0;
    const existingIndoAtAbroad = isAbroad
      ? state.edu.classmates.filter((c) => c.culture && c.culture !== 'internasional').length
      : 0;
    let indoSpawned = existingIndoAtAbroad;

    for (let i = 0; i < needCount; i++) {
      const gender = rng.chance(0.5) ? 'L' : 'P';
      const peerAge = Math.max(6, (state.char.age || 7) + (isUni ? rng.int(-1, 2) : rng.int(-1, 1)));
      const peerBirthYear = year - peerAge;
      const isIndonesianAtAbroad = isAbroad && indoSpawned < indoAbroadQuota && (i === 0 || rng.chance(0.45) || (needCount - i <= (indoAbroadQuota - indoSpawned)));
      if (isIndonesianAtAbroad) indoSpawned += 1;

      const originCity = pickClassmateOriginCity(rng, schoolCityId, isAbroad, abroadCityLabel, isIndonesianAtAbroad);
      const religion = isAbroad && !isIndonesianAtAbroad
        ? pickDiverseReligionForCity(rng, null, true)
        : pickDiverseReligionForCity(rng, originCity, false);

      const nameProf = (isAbroad && !isIndonesianAtAbroad)
        ? pickInternationalNameProfile(rng, gender, { country: abroadCountry, birthYear: peerBirthYear, religion, usedNames })
        : pickNameProfile(rng, gender, peerBirthYear, { cityId: originCity, religion, usedNames });

      const roleTitle = availableRoles.length
        ? availableRoles.splice(0, 1)[0]
        : rng.pick(rolePool);
      const displayRole = isAbroad
        ? (isIndonesianAtAbroad ? 'Teman PPI / Indonesia' : 'Teman Internasional')
        : (isUni ? 'Teman Angkatan' : 'Teman Sekelas');

      const peer = createNpc(rng, {
        id: `cls_${year}_${state.edu.classmates.length}_${rng.int(100, 999)}`,
        name: nameProf.fullName,
        nickname: nameProf.nickname,
        culture: nameProf.culture,
        originRegion: originCity,
        gender,
        role: displayRole,
        classRole: roleTitle,
        group: 'classmates',
        inRelasi: false,
        age: peerAge,
        birthYear: peerBirthYear,
        cityId: isAbroad ? abroadCityLabel : originCity,
        religion: nameProf.religion || religion,
        caste: nameProf.caste || null,
        job: state.edu.jenjangAktif || (isUni ? 'Mahasiswa' : 'Pelajar'),
        closeness: roleTitle === 'Teman Sebangku' || roleTitle === 'Teman Seangkatan'
          ? rng.int(58, 78)
          : isIndonesianAtAbroad
            ? rng.int(52, 74)
            : rng.int(34, 70),
        lastContactAge: state.char.age || 0,
        memories: [`Sekelas di ${state.edu.institusi?.name || state.edu.jenjangAktif} (${year})`]
      });

      state.edu.classmates.push(peer);
      addUsed(peer.name);
    }
  } else {
    state.edu.classmates = state.edu.classmates.map((c) => {
      if (!c.nickname) c.nickname = getNameNickname(c.name, rng);
      const existing = (state.npcs || []).find((n) => n.id === c.id);
      if (existing) return existing;
      if (c.inRelasi === undefined) c.inRelasi = false;
      if (!c.group || (c.group === 'friends' && c.inRelasi === false)) c.group = 'classmates';
      return c;
    });
  }

  reconcileSharedNpcs(state);

  if (!state.edu.teachers || state.edu.teachers.length < 2) {
    const t1Gender = rng.chance(0.5) ? 'L' : 'P';
    const t2Gender = rng.chance(0.5) ? 'L' : 'P';
    const t1Rel = pickDiverseReligionForCity(rng, schoolCityId, isAbroad);
    const t2Rel = pickDiverseReligionForCity(rng, schoolCityId, isAbroad);
    const t1Prof = isAbroad
      ? pickInternationalNameProfile(rng, t1Gender, { country: abroadCountry, birthYear: year - 40, religion: t1Rel, usedNames })
      : pickNameProfile(rng, t1Gender, year - 40, { cityId: schoolCityId, religion: t1Rel, usedNames });
    const t2Prof = isAbroad
      ? pickInternationalNameProfile(rng, t2Gender, { country: abroadCountry, birthYear: year - 44, religion: t2Rel, usedNames })
      : pickNameProfile(rng, t2Gender, year - 44, { cityId: schoolCityId, religion: t2Rel, usedNames });

    state.edu.teachers = [
      createNpc(rng, {
        id: `guru_${year}_1`,
        name: isAbroad ? `Prof. ${t1Prof.surname}` : t1Prof.fullName,
        nickname: isAbroad ? `Prof. ${t1Prof.surname}` : t1Prof.nickname,
        culture: t1Prof.culture,
        gender: t1Gender,
        role: isUni ? (isAbroad ? 'Academic Advisor' : 'Dosen Pembimbing') : (isAbroad ? 'Homeroom Teacher' : 'Wali Kelas'),
        group: 'teachers',
        inRelasi: false,
        age: rng.int(29, 54),
        birthYear: year - 38,
        cityId: isAbroad ? abroadCityLabel : schoolCityId,
        religion: t1Prof.religion || t1Rel,
        job: isUni ? 'Dosen' : 'Guru',
        professionalism: rng.int(55, 95),
        closeness: rng.int(42, 68)
      }),
      createNpc(rng, {
        id: `guru_${year}_2`,
        name: isAbroad ? `Dr. ${t2Prof.surname}` : t2Prof.fullName,
        nickname: isAbroad ? `Dr. ${t2Prof.surname}` : t2Prof.nickname,
        culture: t2Prof.culture,
        gender: t2Gender,
        role: isUni ? (isAbroad ? 'Department Chair' : 'Kaprodi') : (isAbroad ? 'Counselor' : 'Guru BK'),
        group: 'teachers',
        inRelasi: false,
        age: rng.int(34, 56),
        birthYear: year - 42,
        cityId: isAbroad ? abroadCityLabel : schoolCityId,
        religion: t2Prof.religion || t2Rel,
        job: isUni ? 'Dosen' : 'Guru BK',
        professionalism: rng.int(70, 98),
        closeness: rng.int(35, 60)
      })
    ];
  }
}

export function actionStudyHard(state) {
  if (!['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) {
    return { ok: false, msg: 'Sedang tidak menempuh pendidikan aktif.' };
  }
  const used = getQuotaCount(state.quotas.edu, 'belajarGiat');
  const year = currentYear(state);
  setStage(state, year >= 2000 ? 'kelas_modern' : 'kelas_lama', 'study', 'Belajar Giat');

  if (used >= 2) {
    applyStatDelta(state, { stres: 5, kebahagiaan: -3 });
    addLog(state, 'Aku memaksakan diri belajar lagi tahun ini, tetapi kepalaku justru penat dan materi tidak masuk.', { tone: 'warn' });
    return {
      ok: true,
      msg: 'Kuota belajar efektif tahun ini sudah habis (stres naik).',
      resultCard: { title: 'Kelelahan Belajar', body: 'Kamu sudah belajar keras dua kali tahun ini; memaksakan lagi justru menambah stres.', barLabel: 'Stres', barValue: state.char.hidden.stres }
    };
  }
  const rng = getRng(state);
  const gameKind = rng.pick(['connect_dots', 'pattern_grid', 'card_match', 'quick_math']);
  return { ok: true, openModal: 'minigame_study', studyGameKind: gameKind };
}

export function completeStudyMiniGame(state, won, gameLabel) {
  bumpQuota(state.quotas.edu, 'belajarGiat');
  markActivityDone(state, 'studyOrRead');
  const mult = getTalentMultiplier(state, 'logika');
  if (state.char.talents.logika) state.char.talents.logika.revealed = true;

  if (won) {
    const intelGain = Math.max(3, Math.round(4 * mult));
    if (state.edu.statusAktif === 'aktif_kuliah') {
      state.edu.ipk = Math.min(4.0, +(state.edu.ipk + 0.16 * mult).toFixed(2));
    } else {
      state.edu.nilaiRapor = clamp(state.edu.nilaiRapor + Math.round(7 * mult), 0, 100);
    }
    applyStatDelta(state, { kecerdasan: intelGain, disiplin: 3, stres: 2, repSekolah: 2 });
    addLog(state, `Aku menuntaskan tantangan belajar (${gameLabel}) di ${state.edu.institusi?.name || 'sekolah'}. Pemahamanku meningkat tajam!`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Tantangan Belajar Selesai!',
        body: `Kamu berhasil menyelesaikan mini-game ${gameLabel}. Kecerdasan dan nilaimu meningkat!`,
        barLabel: 'Kecerdasan',
        barValue: state.char.stats.kecerdasan
      }
    };
  }
  applyStatDelta(state, { stres: 4, kebahagiaan: -2 });
  addLog(state, `Aku sempat kesulitan menuntaskan sesi latihan (${gameLabel}) sehingga pemahamanku belum bertambah.`, { tone: 'warn' });
  return {
    ok: true,
    resultCard: {
      title: 'Belum Berhasil',
      body: `Sesi ${gameLabel} belum terselesaikan sempurna sehingga Kecerdasan tidak bertambah kali ini.`,
      barLabel: 'Kecerdasan',
      barValue: state.char.stats.kecerdasan
    }
  };
}

export function getCampusClinicCost(state) {
  const base = eraCost(GAMEPLAY_CONSTANTS.CAMPUS_CLINIC_BASE_COST, currentYear(state));
  return Math.round(base * (1 - GAMEPLAY_CONSTANTS.CAMPUS_CLINIC_DISCOUNT));
}

export function actionUks(state, payment = {}) {
  if (!['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) return { ok: false, msg: 'Tidak aktif sekolah atau kuliah.' };
  const isUni = state.edu.statusAktif === 'aktif_kuliah';
  const used = getQuotaCount(state.quotas.edu, 'uks');
  setStage(state, 'puskesmas', 'doctor', isUni ? 'Klinik Kampus' : 'UKS');

  if (!isUni && used >= 2) {
    state.edu.poinBK = clamp(state.edu.poinBK + 15, 0, 100);
    addLog(state, 'Aku terlalu sering ke UKS tanpa keluhan jelas sampai guru BK mencatat poin pelanggaran karena diduga pura-pura sakit.', { tone: 'warn' });
    return { ok: true, resultCard: { title: 'Ditegur Guru BK!', body: 'Kamu terlalu sering ke UKS tahun ini; poin pelanggaran BK bertambah (+15).', barLabel: 'Poin BK', barValue: state.edu.poinBK } };
  }
  if (isUni && used >= 2) {
    return { ok: false, msg: 'Kuota kunjungan Klinik Kampus tahun ini sudah terpakai (2/2).' };
  }

  let payLabel = 'Gratis';
  if (isUni) {
    const cost = getCampusClinicCost(state);
    const pay = processPayment(state, cost, payment.mode || 'self', payment.selfAmount || 0, 'Klinik Kampus (Diskon Mahasiswa 50%)');
    if (!pay.ok) return pay;
    payLabel = `${pay.label} · Diskon Mahasiswa 50%`;
  }

  bumpQuota(state.quotas.edu, 'uks');
  markActivityDone(state, 'healthCheck');
  applyStatDelta(state, { kesehatan: isUni ? 10 : 6, stres: isUni ? -7 : -5 });
  let curedTxt = '';
  if (state.char.illnesses.length && getRng(state).chance(isUni ? 0.72 : 0.45)) {
    const cured = removeIllness(state, 0);
    const curedName = cured?.name || String(cured || 'penyakit');
    curedTxt = ` Penyakit ${curedName}-ku mereda hingga sembuh!`;
  }
  addLog(state, isUni
    ? `Aku berobat di Klinik Kampus dengan diskon mahasiswa 50% (${payLabel}).${curedTxt}`
    : `Aku beristirahat dan diperiksa gratis di ruang UKS sekolah.${curedTxt}`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: isUni ? 'Klinik Kampus (Diskon 50%)' : 'UKS Sekolah (Gratis)',
      body: isUni ? `Pemeriksaan di Klinik Kampus selesai (${payLabel}).${curedTxt}` : `Petugas UKS menanganimu secara gratis dan memberimu teh hangat.${curedTxt}`,
      barLabel: 'Kesehatan',
      barValue: state.char.stats.kesehatan
    }
  };
}

export function actionToggleLes(state, lesId, payment = {}) {
  const item = LES_CATALOG.find((l) => l.id === lesId);
  if (!item) return { ok: false, msg: 'Program les tidak ditemukan.' };
  const existingIdx = state.edu.lesAktif.findIndex((l) => l.id === lesId);
  if (existingIdx >= 0) {
    state.edu.lesAktif.splice(existingIdx, 1);
    addLog(state, `Aku berhenti mengikuti ${item.name} agar jadwal harianku lebih longgar.`);
    return { ok: true, msg: `Berhenti dari ${item.name}.`, resultCard: { title: 'Berhenti Les', body: `Kamu resmi keluar dari ${item.name}.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }
  const year = currentYear(state);
  if (item.minYear && year < item.minYear) return { ok: false, msg: `Baru tersedia mulai era ${item.minYear}.` };
  if (state.char.age < item.minAge || state.char.age > item.maxAge) return { ok: false, msg: `Usia harus ${item.minAge}–${item.maxAge} tahun.` };

  const cost = eraCost(item.biaya, year);
  const pay = processPayment(state, cost, payment.mode, payment.selfAmount, `Daftar ${item.name}`);
  if (!pay.ok) {
    addLog(state, `Aku ingin mendaftar ${item.name}, tetapi ${pay.msg.toLowerCase()}`, { tone: 'warn' });
    if (pay.parentRefusal) {
      pay.parentRefusal.retryKey = 'les';
      pay.parentRefusal.retryPayload = { lesId };
    }
    return pay;
  }

  const sumber = pay.paidParent > 0 ? (pay.paidSelf > 0 ? 'patungan' : 'ortu') : 'pribadi';
  state.edu.lesAktif.push({ id: item.id, name: item.name, jenis: item.jenis, talentKey: item.talentKey || null, biaya: cost, sumber });
  let skillVal = state.char.stats.kecerdasan;
  let barLbl = 'Kecerdasan';
  if (item.talentKey && state.char.talents[item.talentKey]) {
    state.char.talents[item.talentKey].revealed = true;
    state.char.talents[item.talentKey].skill = clamp(state.char.talents[item.talentKey].skill + 6);
    skillVal = state.char.talents[item.talentKey].skill;
    barLbl = `Kemahiran (${item.talentKey})`;
    if (item.talentKey === 'olahraga') markActivityDone(state, 'exercise');
  } else {
    markActivityDone(state, 'studyOrRead');
  }
  addLog(state, `Aku resmi mendaftar ${item.name} (${pay.label}).`, { tone: 'good' });
  return {
    ok: true,
    msg: `Terdaftar di ${item.name}.`,
    resultCard: {
      title: 'Resmi Terdaftar!',
      body: `Kamu mulai mengikuti ${item.name} (${pay.label}).`,
      barLabel: barLbl,
      barValue: skillVal
    }
  };
}

export function actionJoinEkskul(state, ekskulId) {
  if (state.char.age < 12 || !['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif) || ['SD/MI', 'PAUD/TK'].includes(state.edu.jenjangAktif)) {
    return { ok: false, msg: 'Ekskul/UKM terbuka mulai SMP hingga kuliah.' };
  }
  const existing = state.edu.ekskulAktif.findIndex((e) => e.id === ekskulId);
  if (existing >= 0) {
    const removed = state.edu.ekskulAktif.splice(existing, 1)[0];
    addLog(state, `Aku mengundurkan diri dari kegiatan ${removed.name}.`);
    return { ok: true, msg: `Keluar dari ${removed.name}.` };
  }
  if (state.edu.ekskulAktif.length >= 2) return { ok: false, msg: 'Maksimal 2 ekskul/UKM aktif.' };
  const item = EKSKUL_CATALOG.find((e) => e.id === ekskulId);
  if (!item) return { ok: false, msg: 'Ekskul tidak ditemukan.' };

  // Seleksi / Tryout
  if (item.minPop > 0) {
    const check = item.cat === 'olahraga' ? state.char.hidden.atletisme : state.edu.popularitas;
    if (check < item.minPop) {
      applyStatDelta(state, { kebahagiaan: -4 });
      addLog(state, `Aku ikut seleksi masuk ${item.name}, tetapi belum lolos karena persaingan cukup ketat.`, { tone: 'warn' });
      return { ok: false, msg: `Belum lolos seleksi ${item.name}.` };
    }
  }
  state.edu.ekskulAktif.push({
    id: item.id, name: item.name, cat: item.cat, talentKey: item.talentKey,
    performa: 48, jabatan: 'Anggota', tahunAktif: 1, careerBonus: item.careerBonus
  });
  if (state.char.talents[item.talentKey]) state.char.talents[item.talentKey].revealed = true;
  addLog(state, `Aku diterima bergabung di ${item.name} dan mulai rutin berkumpul sepulang kelas.`, { tone: 'good' });
  return { ok: true, msg: `Bergabung di ${item.name}.` };
}

export function actionTrainEkskul(state, ekskulId) {
  const klub = state.edu.ekskulAktif.find((e) => e.id === ekskulId);
  if (!klub) return { ok: false, msg: 'Klub tidak aktif.' };
  const qKey = `ekskul_${ekskulId}`;
  if (getQuotaCount(state.quotas.edu, qKey) >= 2) return { ok: false, msg: 'Kuota latihan klub tahun ini sudah habis (2/2).' };
  bumpQuota(state.quotas.edu, qKey);
  const rng = getRng(state);
  const mult = getTalentMultiplier(state, klub.talentKey);
  const win = rng.chance(0.62 + (mult - 1) * 0.15);
  if (win) {
    klub.performa = clamp(klub.performa + Math.round(16 * mult), 0, 100);
    if (state.char.talents[klub.talentKey]) {
      state.char.talents[klub.talentKey].skill = clamp(state.char.talents[klub.talentKey].skill + Math.round(5 * mult), 0, 100);
    }
    if (klub.performa >= 82 && klub.jabatan === 'Anggota') {
      klub.jabatan = 'Ketua / Kapten';
      addLog(state, `Berkat dedikasiku, aku terpilih menjadi Ketua/Kapten di ${klub.name}!`, { tone: 'good' });
    } else {
      addLog(state, `Sesi latihan ${klub.name} hari ini berjalan lancar dan kemampuanku meningkat.`, { tone: 'good' });
    }
    applyStatDelta(state, { kebahagiaan: 4, atletisme: klub.cat === 'olahraga' ? 5 : 1 });
    state.edu.popularitas = clamp(state.edu.popularitas + 3, 0, 100);
    if (klub.tahunAktif >= 2 && klub.performa >= 70 && !state.edu.riwayatEkskul.includes(klub.careerBonus)) {
      state.edu.riwayatEkskul.push(klub.careerBonus);
    }
    if (klub.cat === 'olahraga') markActivityDone(state, 'exercise');
    markActivityDone(state, 'social');
    return { ok: true, msg: `Latihan ${klub.name} sukses!`, resultCard: { title: 'Latihan Mantap!', body: `Sesi ${klub.name} berjalan sukses dan kemahiranmu meningkat.`, barLabel: 'Performa Klub', barValue: klub.performa } };
  }
  klub.performa = clamp(klub.performa + 4, 0, 100);
  applyStatDelta(state, { stres: 2 });
  addLog(state, `Latihan ${klub.name} hari ini cukup melelahkan, tetapi aku tetap berusaha menyelesaikan targetnya.`);
  return { ok: true, msg: `Latihan ${klub.name} selesai.` };
}

export function actionJoinClique(state, cliqueId) {
  if (state.char.age < 12 || !['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) return { ok: false, msg: 'Baru tersedia mulai SMP.' };
  const c = CLIQUES.find((x) => x.id === cliqueId);
  if (!c) return { ok: false, msg: 'Geng tidak ditemukan.' };
  const val = c.reqStat === 'popularitas' ? state.edu.popularitas
    : c.reqStat === 'atletisme' ? state.char.hidden.atletisme
      : state.char.stats[c.reqStat] ?? 50;
  if (val < c.minVal) {
    state.edu.popularitas = clamp(state.edu.popularitas - 8, 0, 100);
    applyStatDelta(state, { kebahagiaan: -5 });
    addLog(state, `Aku mencoba bergabung dengan lingkaran ${c.name}, tetapi mereka menolakku secara halus di kantin.`, { tone: 'warn' });
    return { ok: false, msg: `Ditolak masuk ${c.name}.` };
  }
  state.edu.clique = c.name;
  state.edu.popularitas = clamp(state.edu.popularitas + 5, 0, 100);
  addLog(state, `Aku sekarang akrab nongkrong bareng lingkaran ${c.name}.`, { tone: 'good' });
  return { ok: true, msg: `Bergabung dengan ${c.name}.` };
}

export function actionJoinKaderisasi(state) {
  if (state.edu.statusAktif !== 'aktif_kuliah') return { ok: false, msg: 'Khusus mahasiswa aktif.' };
  if (state.edu.kaderisasiAlumni.aktif) return { ok: false, msg: 'Sudah aktif di Ikatan Alumni / Kaderisasi.' };
  const rng = getRng(state);
  if (rng.chance(0.55 + (state.char.stats.kecerdasan + state.edu.popularitas) / 400)) {
    const isAbroadUni = state.edu.region === 'ABROAD' || Boolean(state.edu.institusi?.isAbroad);
    const orgName = isAbroadUni
      ? `PPI / Student Society (${state.edu.institusi?.name || state.edu.country || 'Abroad'})`
      : `Ikatan Alumni ${state.edu.institusi?.name || 'Kampus'}`;
    state.edu.kaderisasiAlumni = { aktif: true, nama: orgName };
    addLog(state, isAbroadUni
      ? `Aku lulus seleksi keanggotaan ${orgName} dan terhubung dengan jaringan pelajar & alumni internasional.`
      : `Aku lulus kaderisasi organisasi kampus dan terhubung ke jaringan ${orgName}. Kelak ini bisa membuka Jalur Almamater saat melamar kerja.`, { tone: 'good' });
    return { ok: true, msg: isAbroadUni ? 'Bergabung di PPI / Student Society!' : 'Lulus Kaderisasi & terhubung ke Ikatan Alumni!' };
  }
  applyStatDelta(state, { kebahagiaan: -15 });
  addLog(state, 'Aku tidak lolos wawancara kaderisasi organisasi kampus dan sempat merasa cukup terpukul.', { tone: 'warn' });
  return { ok: false, msg: 'Belum lolos seleksi kaderisasi.' };
}

// =========================================================================
// BAGIAN 3.1, 3.2, 3.3 — RAPOR + SIKAP, OLIMPIADE >=90, MEMILIH SEKOLAH
// =========================================================================

export function getDegreeRankValue(label) {
  if (!label) return 0;
  const map = SCHOOL_SELECTION_CONSTANTS.DEGREE_RANK || {};
  if (map[label] !== undefined) return map[label];
  const s = String(label);
  if (s.includes('S3') || s.includes('Doktor') || s.includes('Ph.D')) return 6;
  if (s.includes('S2') || s.includes('Magister') || s.includes('Master')) return 5;
  if (s.includes('Profesi')) return 5;
  if (s.includes('S1') || s.includes('Kedinasan') || s.includes('Sarjana')) return 4;
  if (s.includes('D3') || s.includes('Diploma')) return 3.5;
  if (s.includes('SMA') || s.includes('SMK') || s.includes('MA')) return 3;
  if (s.includes('SMP') || s.includes('MTs')) return 2;
  if (s.includes('SD') || s.includes('MI')) return 1;
  return 0;
}

export function normalizeFinishedDegree(finished) {
  const s = String(finished || '');
  if (s.includes('S3') || s.includes('Doktor') || s.includes('Ph.D')) return 'S3';
  if (s.includes('S2') || s.includes('Magister') || s.includes('Master')) return 'S2';
  if (s.includes('Profesi')) return 'Profesi';
  if (s.includes('Kedinasan')) return 'Kedinasan';
  if (s.includes('S1') || s.includes('Sarjana')) return 'S1';
  if (s.includes('D3') || s.includes('Diploma')) return 'D3';
  if (s.includes('SMA') || s.includes('SMK') || s.includes('MA')) return 'SMA';
  if (s.includes('SMP') || s.includes('MTs')) return 'SMP';
  if (s.includes('SD') || s.includes('MI')) return 'SD';
  return 'SD';
}

export function resolveHigherIjazah(currentLevel, candidateFinished) {
  const candidate = normalizeFinishedDegree(candidateFinished);
  return getDegreeRankValue(candidate) >= getDegreeRankValue(currentLevel)
    ? candidate
    : (currentLevel || candidate);
}

export function getHigherEduDurationYears(edu) {
  const explicit = Number(edu?.targetDurationYears || 0);
  if (explicit >= 1 && explicit <= 8) return explicit;
  const deg = edu?.degreeLevel || normalizeFinishedDegree(edu?.jenjangAktif);
  return SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[deg]
    || SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS?.KULIAH
    || 4;
}

export function getCollegeProgressLabel(edu, semOverride = null) {
  const dur = getHigherEduDurationYears(edu);
  const sem = semOverride !== null ? Number(semOverride) : Number(edu?.kelasAtauSemester || 1);
  const yr = clamp(Math.floor((Math.max(1, sem) - 1) / 2) + 1, 1, dur);
  const semA = (yr - 1) * 2 + 1;
  const semB = semA + 1;
  return { studyYear: yr, durationYears: dur, semA, semB, label: `Tahun ${yr}/${dur} (Sem ${semA}–${semB})` };
}

export function getHigherEduSlotPrefix(edu) {
  const deg = edu?.degreeLevel || '';
  if (deg === 'S3') return 'S3';
  if (deg === 'S2') return 'S2';
  if (deg === 'Profesi') return 'PROFESI';
  return 'KULIAH';
}

export function ensureEduState(state) {
  if (!state || !state.edu) return null;
  const edu = state.edu;
  if (!edu.reportHistory || typeof edu.reportHistory !== 'object') edu.reportHistory = {};
  if (!edu.olympiadYearResults || typeof edu.olympiadYearResults !== 'object') edu.olympiadYearResults = {};
  if (!edu.attitudeTracker || typeof edu.attitudeTracker !== 'object') {
    edu.attitudeTracker = { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 };
  }
  if (!Array.isArray(edu.ijazahList)) edu.ijazahList = [];
  if (edu.studyMode !== 'kelas_malam' && edu.studyMode !== 'penuh_waktu') edu.studyMode = 'penuh_waktu';
  if (typeof edu.workWhileStudy !== 'boolean') edu.workWhileStudy = false;

  // Migrasi save lama yang belum memiliki degreeLevel / studyYear / targetDurationYears
  if (edu.statusAktif === 'aktif_kuliah' || edu.statusAktif === 'cuti_kuliah') {
    if (!edu.degreeLevel) {
      const j = String(edu.jenjangAktif || '');
      edu.degreeLevel = j.includes('S3') ? 'S3'
        : j.includes('S2') ? 'S2'
          : j.includes('Profesi') ? 'Profesi'
            : j.includes('D3') ? 'D3'
              : j.includes('Kedinasan') ? 'Kedinasan'
                : 'S1';
    }
    if (!edu.targetDurationYears || edu.targetDurationYears < 1) {
      edu.targetDurationYears = SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[edu.degreeLevel] || 4;
    }
    if (!edu.studyYear || edu.studyYear < 1) {
      const sem = Math.max(1, Number(edu.kelasAtauSemester || 1));
      edu.studyYear = Math.floor((sem - 1) / 2) + 1;
    }
  } else {
    if (edu.degreeLevel === undefined) edu.degreeLevel = null;
    if (typeof edu.studyYear !== 'number') edu.studyYear = 0;
    if (typeof edu.targetDurationYears !== 'number') edu.targetDurationYears = 0;
  }

  ensureAbroadEduFields(state);
  return edu;
}

export function getEduLevelKey(state) {
  const edu = state.edu || {};
  if (edu.statusAktif === 'aktif_kuliah') return getHigherEduSlotPrefix(edu);
  const j = edu.jenjangAktif || '';
  if (j.includes('SD')) return 'SD';
  if (j.includes('SMP')) return 'SMP';
  if (j.includes('SMK')) return 'SMK';
  if (j.includes('SMA') || j.includes('MA')) return 'SMA';
  return null;
}

export function makeReportSlotKey(levelKey, gradeNum) {
  return `${levelKey}:${gradeNum}`;
}

// 3.1: Daftar slot rapor per kelas/tahun kuliah (slot yang belum ujian tampil kosong!)
export function getReportSlotsForState(state) {
  ensureEduState(state);
  const edu = state.edu;
  const curLevel = getEduLevelKey(state);
  const slots = [];
  const isCollegePrefix = ['KULIAH', 'PROFESI', 'S2', 'S3'].includes(curLevel);

  const pushLevelRange = (lv, minG, maxG, step = 1) => {
    const dur = isCollegePrefix ? getHigherEduDurationYears(edu) : 0;
    for (let g = minG; g <= maxG; g += step) {
      const key = makeReportSlotKey(lv, g);
      const yr = Math.floor((g - 1) / 2) + 1;
      const degTag = lv === 'PROFESI' ? 'Profesi' : lv === 'S2' ? 'S2' : lv === 'S3' ? 'S3' : (edu.degreeLevel || 'Kuliah');
      const label = isCollegePrefix ? `Thn ${yr}/${dur}` : `Kelas ${g}`;
      const fullLabel = isCollegePrefix
        ? `${degTag} · Tahun ${yr}/${dur} (Sem ${g}–${g + 1})`
        : `${lv} · Kelas ${g}`;
      slots.push({
        key,
        levelKey: lv,
        grade: g,
        label,
        fullLabel,
        report: edu.reportHistory[key] || null,
        isCurrent: lv === curLevel && (isCollegePrefix ? yr === (edu.studyYear || 1) : g === edu.kelasAtauSemester)
      });
    }
  };

  if (curLevel === 'SD') pushLevelRange('SD', 1, 6);
  else if (curLevel === 'SMP') pushLevelRange('SMP', 7, 9);
  else if (curLevel === 'SMA') pushLevelRange('SMA', 10, 12);
  else if (curLevel === 'SMK') pushLevelRange('SMK', 10, 12);
  else if (isCollegePrefix) {
    const dur = getHigherEduDurationYears(edu);
    const maxSem = Math.max(1, (dur - 1) * 2 + 1);
    pushLevelRange(curLevel, 1, maxSem, 2);
  }

  // Sertakan juga riwayat rapor dari jenjang sebelumnya (untuk dilihat kembali)
  const existingKeys = new Set(slots.map((s) => s.key));
  const pastKeys = Object.keys(edu.reportHistory || {}).filter((k) => !existingKeys.has(k));
  const pastSlots = pastKeys.map((k) => {
    const [lv, gStr] = k.split(':');
    const g = Number(gStr) || 1;
    const isPastUni = ['KULIAH', 'PROFESI', 'S2', 'S3'].includes(lv);
    const yr = Math.floor((g - 1) / 2) + 1;
    const rep = edu.reportHistory[k] || null;
    return {
      key: k,
      levelKey: lv,
      grade: g,
      label: isPastUni ? `${lv === 'PROFESI' ? 'Prof' : lv} Thn ${yr}` : `${lv} Kls ${g}`,
      fullLabel: isPastUni ? `${rep?.degreeLabel || lv} · Sem ${g}–${g + 1}` : `${lv} · Kelas ${g}`,
      report: rep,
      isCurrent: false,
      isPastLevel: true
    };
  });

  return { currentSlots: slots, pastSlots, allSlots: [...slots, ...pastSlots] };
}

// 3.2: Cek syarat Olimpiade (nilai mapel relevan >= 90 dari rapor terakhir)
export function getOlympiadYearResult(state, compId, year = currentYear(state)) {
  ensureEduState(state);
  return state.edu.olympiadYearResults?.[String(year)]?.[compId] || null;
}

export function getOlympiadEligibility(state, compId) {
  ensureEduState(state);
  const edu = state.edu;
  const year = currentYear(state);
  const yearMap = state.edu.olympiadYearResults?.[String(year)] || {};
  const yearRes = yearMap[compId] || null;
  const enteredIds = Object.keys(yearMap);
  const minScore = OLYMPIAD_CONSTANTS.MIN_SUBJECT_SCORE;

  if (yearRes) {
    return {
      canJoin: false,
      alreadyEntered: true,
      yearResult: yearRes,
      reason: yearRes.stampText
    };
  }

  // Maksimal 1 lomba per tahun apa pun jenisnya [default]
  if (enteredIds.length > 0) {
    return {
      canJoin: false,
      alreadyEntered: false,
      yearlyLocked: true,
      reason: 'Sudah ikut lomba tahun ini'
    };
  }

  if (edu.statusAktif !== 'aktif_sekolah') {
    return {
      canJoin: false,
      alreadyEntered: false,
      reason: 'Khusus siswa aktif'
    };
  }

  const compObj = OLYMPIAD_LIST.find((c) => c.id === compId);
  const normLevel = normalizeOlympiadLevel(getEduLevelKey(state) || edu.jenjangAktif);
  if (compObj?.allowedLevels && !compObj.allowedLevels.includes(normLevel)) {
    return {
      canJoin: false,
      alreadyEntered: false,
      levelLocked: true,
      reason: `Khusus jenjang ${compObj.allowedLevels.join('/')}`
    };
  }

  const lastRapor = edu.lastReportCard;
  if (!lastRapor || !Array.isArray(lastRapor.rows) || !lastRapor.rows.length) {
    return {
      canJoin: false,
      alreadyEntered: false,
      noRapor: true,
      reason: 'Belum ada nilai rapor'
    };
  }

  const lvKey = (getEduLevelKey(state) || 'SD').toLowerCase();
  const mapEntry = OLYMPIAD_CONSTANTS.SUBJECT_MAP[compId];
  const candidates = mapEntry ? (mapEntry[lvKey] || [mapEntry.fallback]) : ['Matematika'];

  let matchedRow = null;
  for (const cname of candidates) {
    matchedRow = lastRapor.rows.find((r) => r.name === cname);
    if (matchedRow) break;
  }
  if (!matchedRow) {
    // Fallback partial match
    for (const cname of candidates) {
      matchedRow = lastRapor.rows.find((r) => r.name.toLowerCase().includes(cname.toLowerCase()));
      if (matchedRow) break;
    }
  }
  if (!matchedRow) {
    matchedRow = lastRapor.rows.find((r) => r.name.toLowerCase().includes('matematika')) || lastRapor.rows[0];
  }

  const subjName = matchedRow?.name || (mapEntry?.fallback || 'Matematika');
  const score = Math.round(Number(matchedRow?.score) || 0);

  if (score < minScore) {
    return {
      canJoin: false,
      alreadyEntered: false,
      subjectName: subjName,
      score,
      minScore,
      reason: `Nilai ${subjName} ${score}, butuh ${minScore}`
    };
  }

  return {
    canJoin: true,
    alreadyEntered: false,
    subjectName: subjName,
    score,
    minScore,
    reason: null
  };
}

function buildOlympiadStampText(rankText, totalPrize) {
  if (totalPrize > 0) {
    return `Tahun ini: ${rankText} (+${rp(totalPrize)})`;
  }
  return `Tahun ini: ${rankText}`;
}

export function actionStartOlympiad(state, compId, stageIdx = 0) {
  ensureEduState(state);
  if (state.edu.statusAktif !== 'aktif_sekolah') {
    return { ok: false, msg: 'Olimpiade hanya tersedia saat berstatus siswa aktif.' };
  }
  const comp = OLYMPIAD_LIST.find((c) => c.id === compId);
  if (!comp) return { ok: false, msg: 'Cabang lomba tidak ditemukan.' };

  if (stageIdx === 0) {
    const elig = getOlympiadEligibility(state, compId);
    if (!elig.canJoin) {
      return { ok: false, msg: elig.reason };
    }
    const yearKey = String(currentYear(state));
    if (!state.edu.olympiadYearResults[yearKey]) state.edu.olympiadYearResults[yearKey] = {};
    // Catat langsung bahwa lomba ini sudah diikuti tahun ini (tidak bisa diulang sampai tahun berikutnya)
    state.edu.olympiadYearResults[yearKey][compId] = {
      compId,
      stageName: OLYMPIAD_STAGES[0].name,
      rankText: 'Peserta',
      medal: null,
      totalPrize: 0,
      stampText: buildOlympiadStampText('Peserta', 0)
    };
    bumpQuota(state.quotas.edu, 'olimpiade');
  }

  return {
    ok: true,
    openModal: 'olympiad_game',
    compId: comp.id,
    stageIdx
  };
}

// rankOrScore: normalized performance 0..100 from the mini-game!
export function resolveOlympiadStage(state, compId, stageIdx, perfScore) {
  ensureEduState(state);
  const comp = OLYMPIAD_LIST.find((c) => c.id === compId);
  const stage = OLYMPIAD_STAGES[stageIdx];
  if (!comp || !stage) return { ok: false, msg: 'Data lomba tidak valid.' };

  const year = currentYear(state);
  const yearKey = String(year);
  if (!state.edu.olympiadYearResults[yearKey]) state.edu.olympiadYearResults[yearKey] = {};
  const prevRec = state.edu.olympiadYearResults[yearKey][compId] || {
    compId, stageName: stage.name, rankText: 'Peserta', medal: null, totalPrize: 0, stampText: 'Tahun ini: Peserta'
  };
  if (!Array.isArray(state.char.achievements)) state.char.achievements = [];

  // Stage 3 = Pelatnas (tahap seleksi tanpa medali & tanpa hadiah uang tambahan)
  if (stage.id === 'pelatnas') {
    const passed = perfScore >= 65;
    if (passed) {
      state.char.achievements.push({
        name: comp.name, stage: stage.name, result: 'Lolos Seleksi Pelatnas', medal: null, year, isCertificateOnly: false
      });
      const rec = {
        ...prevRec,
        stageName: stage.name,
        rankText: 'Lolos Pelatnas',
        stampText: buildOlympiadStampText('Lolos Pelatnas', prevRec.totalPrize)
      };
      state.edu.olympiadYearResults[yearKey][compId] = rec;
      applyStatDelta(state, { kecerdasan: 5, kebahagiaan: 12, repSekolah: 10, repKeluarga: 8 });
      addLog(state, `Aku lolos Seleksi Pelatnas ${comp.name} dan maju ke jenjang Internasional!`, { tone: 'good' });
      return {
        ok: true,
        openModal: 'olympiad_result',
        compId: comp.id,
        compName: comp.name,
        stageIdx,
        stageName: stage.name,
        won: true,
        resultLabel: 'Lolos Seleksi Pelatnas',
        medal: null,
        canAdvance: true,
        nextStageName: OLYMPIAD_STAGES[stageIdx + 1]?.name || null,
        body: 'Tahap Pelatnas adalah seleksi tanpa medali. Kamu lolos dan berhak maju ke jenjang Internasional!'
      };
    }
    state.char.achievements.push({
      name: comp.name, stage: stage.name, result: 'Sertifikat Peserta Pelatnas', medal: null, year, isCertificateOnly: true
    });
    // Pertahankan capaian terbaik sebelumnya jika sudah juara di tingkat sebelumnya
    state.edu.olympiadYearResults[yearKey][compId] = {
      ...prevRec,
      stampText: buildOlympiadStampText(prevRec.rankText || 'Peserta', prevRec.totalPrize)
    };
    applyStatDelta(state, { kecerdasan: 2, stres: 5, kebahagiaan: -3 });
    addLog(state, `Langkahku di Seleksi Pelatnas ${comp.name} terhenti. Aku membawa pulang Sertifikat Peserta.`, { tone: 'warn' });
    return {
      ok: true,
      openModal: 'olympiad_result',
      compId: comp.id,
      compName: comp.name,
      stageIdx,
      stageName: stage.name,
      won: false,
      resultLabel: 'Peserta Pelatnas',
      medal: null,
      canAdvance: false,
      body: 'Belum lolos seleksi Pelatnas kali ini. Sertifikat Peserta tersimpan di Profil Karaktermu.'
    };
  }

  // Normal medal stages: Kabupaten, Provinsi, Nasional, Internasional
  let medal = null;
  let rankShort = 'Peserta';
  let resultLabel = 'Peserta';
  if (perfScore >= 86) { medal = 'Emas'; rankShort = 'Juara 1'; resultLabel = 'Juara 1 (Medali Emas)'; }
  else if (perfScore >= 68) { medal = 'Perak'; rankShort = 'Juara 2'; resultLabel = 'Juara 2 (Medali Perak)'; }
  else if (perfScore >= 50) { medal = 'Perunggu'; rankShort = 'Juara 3'; resultLabel = 'Juara 3 (Medali Perunggu)'; }

  if (!medal) {
    state.char.achievements.push({
      name: comp.name, stage: stage.name, result: 'Sertifikat Peserta', medal: null, year, isCertificateOnly: true
    });
    const finalRank = prevRec.medal ? prevRec.rankText : 'Peserta';
    state.edu.olympiadYearResults[yearKey][compId] = {
      ...prevRec,
      rankText: finalRank,
      stampText: buildOlympiadStampText(finalRank, prevRec.totalPrize)
    };
    applyStatDelta(state, { kecerdasan: 1, stres: 4, kebahagiaan: -3 });
    addLog(state, `Aku belum menang pada ${comp.name} tingkat ${stage.name} dan menerima Sertifikat Peserta.`, { tone: 'warn' });
    return {
      ok: true,
      openModal: 'olympiad_result',
      compId: comp.id,
      compName: comp.name,
      stageIdx,
      stageName: stage.name,
      won: false,
      resultLabel: 'Peserta',
      medal: null,
      canAdvance: false,
      body: 'Skor mini-game belum cukup masuk 3 besar. Kamu mendapat Sertifikat Peserta dan bisa mencoba lagi tahun depan.'
    };
  }

  // MENANG MEDALI! Hitung hadiah nyata & masukkan ke saldo lewat addIncome()
  state.char.achievements.push({
    name: comp.name, stage: stage.name, result: resultLabel, medal, year, isCertificateOnly: false
  });
  state.edu.medaliOlimpiade.push({ cabang: comp.name, jenjang: state.edu.jenjangAktif, tingkat: stage.name, medali: medal, tahun: year });

  let stagePrize = 0;
  let extraMsg = '';
  if (stage.id === 'nasional') {
    state.char.jalurPrestasi = true;
    state.edu.beasiswa = {
      aktif: true,
      nama: `Beasiswa Prestasi Nasional (${comp.name})`,
      jenis: 'prestasi',
      validLevel: getEduLevelKey(state) || 'SMA',
      domesticOnly: true,
      cakupan: 'penuh',
      syaratMin: 75,
      peringatan: 0
    };
    stagePrize = eraCost(stage.prize, year);
    addIncome(state, 'Hadiah Lomba', `Hadiah ${comp.name} (${stage.name})`, stagePrize);
    applyStatDelta(state, { kecerdasan: 6, kebahagiaan: 14, repSekolah: 12, repKeluarga: 10 });
    extraMsg = ` Membuka Beasiswa Prestasi Penuh, Jalur Prestasi, dan hadiah ${rp(stagePrize)} masuk ke saldo!`;
  } else if (stage.id === 'internasional') {
    const mult = medal === 'Emas' ? 1.4 : medal === 'Perak' ? 1.1 : 0.85;
    stagePrize = eraCost(Math.round(stage.prize * mult), year);
    addIncome(state, 'Hadiah Lomba', `Hadiah ${comp.name} (${stage.name})`, stagePrize);
    applyStatDelta(state, { kecerdasan: 10, kebahagiaan: 20, repSekolah: 18, repKampung: 16, repKeluarga: 14, ketenaran: 18 });
    extraMsg = ` Hadiah ${rp(stagePrize)} masuk ke saldomu!`;
  } else {
    stagePrize = eraCost(stage.prize, year);
    addIncome(state, 'Hadiah Lomba', `Hadiah ${comp.name} (${stage.name})`, stagePrize);
    applyStatDelta(state, { kecerdasan: 3, kebahagiaan: 8, repSekolah: 6, repKeluarga: 4 });
    extraMsg = ` Hadiah ${rp(stagePrize)} masuk ke saldomu.`;
  }

  const newTotalPrize = (prevRec.totalPrize || 0) + stagePrize;
  state.edu.olympiadYearResults[yearKey][compId] = {
    compId,
    stageName: stage.name,
    rankText: rankShort,
    medal,
    totalPrize: newTotalPrize,
    stampText: buildOlympiadStampText(rankShort, newTotalPrize)
  };

  const canAdvance = stageIdx + 1 < OLYMPIAD_STAGES.length;
  addLog(state, `Aku meraih ${resultLabel} pada ${comp.name} tingkat ${stage.name}!${extraMsg}`, { tone: 'good' });

  return {
    ok: true,
    openModal: 'olympiad_result',
    compId: comp.id,
    compName: comp.name,
    stageIdx,
    stageName: stage.name,
    won: true,
    resultLabel,
    medal,
    canAdvance,
    nextStageName: canAdvance ? OLYMPIAD_STAGES[stageIdx + 1].name : null,
    body: `Selamat! Kamu meraih ${resultLabel} di tingkat ${stage.name}.${extraMsg}`
  };
}

export function actionRequestDropOut(state) {
  if (state.edu.jenjangAktif === 'SD/MI') return { ok: false, msg: 'Drop Out terkunci selama jenjang SD.' };
  if (!['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) return { ok: false, msg: 'Tidak sedang aktif belajar.' };
  const prev = state.edu.jenjangAktif;
  state.edu.statusAktif = 'drop_out';
  state.edu.beasiswa.aktif = false;
  if ((state.char?.visa?.blockedAccountAmount || 0) > 0) {
    refundBlockedAccount(state, 'drop out');
  }
  applyStatDelta(state, { repKeluarga: -14, kebahagiaan: -4, stres: -6 });
  addLog(state, `Aku memutuskan keluar (Drop Out) dari ${state.edu.institusi?.name || prev}.`, { tone: 'bad' });
  return { ok: true, msg: `Kamu resmi Drop Out dari ${prev}.` };
}

export function actionKejarPaket(state) {
  if (state.edu.statusAktif !== 'drop_out') return { ok: false, msg: 'Khusus pemulihan ijazah pasca-DO.' };
  const cost = eraCost(1500000, currentYear(state));
  const spPaket = spendMoney(state, 'Pendidikan', 'Biaya ujian Kejar Paket', cost, { mandatory: false });
  if (!spPaket.ok) return spPaket;
  const target = (state.edu.ijazahTertinggi === 'SD' || state.edu.ijazahTertinggi === 'SD/MI')
    ? 'SMP/MTs (Paket B)'
    : 'SMA/SMK (Paket C)';
  state.edu.ijazahTertinggi = target.includes('Paket C') ? 'SMA' : 'SMP';
  if (!state.edu.ijazahList.includes(target)) state.edu.ijazahList.push(target);
  state.edu.statusAktif = 'lulus_tamat';
  state.edu.jenjangAktif = target;
  applyStatDelta(state, { kecerdasan: 4, kebahagiaan: 10, repKeluarga: 8 });
  addLog(state, `Aku lulus ujian penyetaraan ${target}!`, { tone: 'good' });
  return { ok: true, msg: `Lulus ${target}!` };
}

export function actionCutiKuliah(state) {
  if (state.edu.statusAktif !== 'aktif_kuliah') return { ok: false, msg: 'Khusus mahasiswa aktif.' };
  if (state.edu.cutiUsed >= 2) return { ok: false, msg: 'Batas cuti maksimal 2 kali sudah terpakai.' };
  state.edu.cutiUsed += 1;
  state.edu.statusAktif = 'cuti_kuliah';
  addLog(state, 'Aku mengajukan cuti akademik satu tahun.');
  return { ok: true, msg: 'Cuti akademik disetujui.' };
}

export function actionResumeKuliah(state) {
  if (state.edu.statusAktif !== 'cuti_kuliah') return { ok: false, msg: 'Tidak sedang cuti.' };
  state.edu.statusAktif = 'aktif_kuliah';
  addLog(state, 'Masa cutiku berakhir dan aku kembali aktif kuliah.', { tone: 'good' });
  return { ok: true, msg: 'Kembali aktif kuliah.' };
}

// =========================================================================
// 3.3 MEMILIH SEKOLAH (KELOMPOK PER JENJANG + AMAN / BERAT / TIDAK BISA)
// =========================================================================

export function getSchoolsForLevel(level, year, cityId = null) {
  const allowedGroups = SCHOOL_SELECTION_CONSTANTS.LEVEL_GROUPS[level] || ['negeri', 'swasta'];
  const raw = level === 'SD' ? SCHOOLS_SD
    : level === 'SMP' ? SCHOOLS_SMP
      : level === 'SMA' ? SCHOOLS_SMA
        : UNIVERSITIES;
  return raw.filter((s) => {
    if (!allowedGroups.includes(s.group)) return false;
    if (s.minYear && year < s.minYear) return false;
    if (cityId && Array.isArray(s.cities) && !s.cities.includes('all') && !s.cities.includes(cityId)) {
      return false;
    }
    return true;
  });
}

export function getFamilyYearlyEduBudget(state) {
  if (state.char.kkStatus === 'dicoret') return 0;
  const cap = getParentsSupportCapacity(state);
  return Math.max(0, Math.round(cap * SCHOOL_SELECTION_CONSTANTS.PARENT_EDU_BUDGET_RATIO));
}

function getEffectiveRaporAvg(state) {
  const edu = state.edu || {};
  if (edu.lastReportCard && typeof edu.lastReportCard.avg === 'number') return edu.lastReportCard.avg;
  if (typeof edu.nilaiRapor === 'number' && edu.nilaiRapor > 0) return edu.nilaiRapor;
  return 0;
}

export function isScholarshipValidForSchool(beasiswa, level, school, targetDegree = null) {
  if (!beasiswa?.aktif) return false;
  if (beasiswa.domesticOnly && school?.isAbroad) return false;
  if (beasiswa.validLevel) {
    if (beasiswa.validLevel === 'SEKOLAH' && level === 'KULIAH') return false;
    if (beasiswa.validLevel === 'KULIAH' && level !== 'KULIAH') return false;
    if (['SD', 'SMP', 'SMA', 'SMK'].includes(beasiswa.validLevel)) {
      if (level === 'KULIAH') return false;
      if (beasiswa.validLevel !== level && !(beasiswa.validLevel === 'SMA' && level === 'SMK')) return false;
    }
    if (['D3', 'S1', 'Kedinasan', 'Profesi', 'S2', 'S3'].includes(beasiswa.validLevel)) {
      const wantDeg = targetDegree || (school?.jenis === 'kedinasan' ? 'Kedinasan' : 'S1');
      if (level !== 'KULIAH' || beasiswa.validLevel !== wantDeg) return false;
    }
  }
  // KIP-Kuliah / Bidikmisi / beasiswa S1 tidak boleh otomatis menggratiskan Profesi/S2/S3
  if (targetDegree && ['Profesi', 'S2', 'S3'].includes(targetDegree)) {
    const nm = String(beasiswa.nama || '').toLowerCase();
    if (beasiswa.validDegree && beasiswa.validDegree !== targetDegree) return false;
    if (!beasiswa.validDegree && (nm.includes('kip') || nm.includes('bidikmisi') || nm.includes('snbp'))) {
      return false;
    }
  }
  return true;
}

export function evaluateAltTrack(state, school, track, year) {
  const avgRapor = getEffectiveRaporAvg(state);
  const intel = state.char.stats?.kecerdasan || 0;
  const hasMedal = (state.edu?.medaliOlimpiade?.length || 0) > 0 || Boolean(state.char.jalurPrestasi);
  const reasons = [];

  if (track.minYear && year < track.minYear) {
    reasons.push(`Program baru tersedia mulai tahun ${track.minYear}`);
  } else if (track.fundingType === 'lpdp' && year < 2012) {
    reasons.push('Beasiswa LPDP baru berdiri mulai tahun 2012');
  }
  if (track.reqStrata && !track.reqStrata.includes(state.char.strata)) {
    reasons.push('Khusus keluarga prasejahtera');
  }
  if (track.reqIntel && intel < track.reqIntel) {
    reasons.push(`Cerdas ${intel}, butuh ${track.reqIntel}`);
  }
  if (track.reqRapor && avgRapor < track.reqRapor) {
    reasons.push(`Rata-rata ${avgRapor}, butuh ${track.reqRapor}`);
  }
  if (track.reqMedalOrRapor && !hasMedal && avgRapor < track.reqMedalOrRapor) {
    reasons.push(`Butuh medali atau rata-rata ${track.reqMedalOrRapor}`);
  }

  if (track.reqIpk && (Number(state?.edu?.ipk || 0) < track.reqIpk)) {
    reasons.push(`IPK ${Number(state?.edu?.ipk || 0).toFixed(2)}, butuh ≥ ${track.reqIpk.toFixed(2)}`);
  }

  let bondInfo = null;
  if (school?.isAbroad || track.fundingType === 'lpdp' || track.bondRule || track.reqWorkYears || track.reqLang) {
    const targetDur = Number(school?.durationYears || 0)
      || SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[school?.degreeLevel]
      || SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS?.KULIAH
      || 4;
    const ab = evaluateAbroadTrackEligibility(state, school, track, year, { durationYears: targetDur });
    reasons.push(...ab.reasons);
    bondInfo = ab.bondInfo;
  }

  return {
    ...track,
    bondInfo,
    eligible: reasons.length === 0,
    reason: reasons[0] || null
  };
}

export function evaluateSchoolAdmission(state, level, school) {
  ensureEduState(state);
  const year = currentYear(state);
  const age = state.char.age || 0;
  const intel = state.char.stats?.kecerdasan || 0;
  const avgRapor = getEffectiveRaporAvg(state);
  const durationYears = SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS[level] || 3;
  const minAge = school.minAge ?? SCHOOL_SELECTION_CONSTANTS.LEVEL_MIN_AGE[level] ?? 6;

  const annualCost = school.biaya > 0 ? eraCost(school.biaya, year) : 0;
  const totalCost = annualCost * durationYears;
  const familyYearlyEdu = getFamilyYearlyEduBudget(state);
  const familyTotalEdu = familyYearlyEdu * durationYears;
  const bankBal = (age >= 17 && state.finance?.bankAccount?.opened && state.finance.bankAccount.type === 'reguler')
    ? Math.max(0, Math.round(state.finance.bankAccount.balance || 0))
    : 0;
  const playerCash = Math.max(0, Math.round(state.finance?.cash || 0)) + bankBal;
  const hasActiveScholarship = isScholarshipValidForSchool(
    state.edu?.beasiswa,
    level,
    school,
    level === 'KULIAH' ? (school?.degreeLevel || 'S1') : null
  );

  const effectiveAnnualCost = hasActiveScholarship ? 0 : annualCost;
  const effectiveTotalCost = effectiveAnnualCost * durationYears;

  const familyCoversPerYear = Math.min(effectiveAnnualCost, familyYearlyEdu);
  const selfPerYearNeed = Math.max(0, effectiveAnnualCost - familyCoversPerYear);
  const selfTotalNeed = selfPerYearNeed * durationYears;
  const yearsCoveredBySavings = selfPerYearNeed > 0 ? Math.floor(playerCash / selfPerYearNeed) : durationYears;
  const shortfallTotal = Math.max(0, selfTotalNeed - playerCash);
  const shortfallYear1 = Math.max(0, selfPerYearNeed - playerCash);

  // Cek syarat umur & akademik reguler
  const ageFail = age < minAge
    ? `Umur belum cukup (min ${minAge} th)`
    : (school.maxAge && age > school.maxAge)
      ? `Melewati batas usia (maks ${school.maxAge} th)`
      : null;

  const lesBonus = level === 'KULIAH'
    ? (state.edu.lesAktif || []).reduce((a, l) => a + (l.ptnBonus || LES_CATALOG.find((x) => x.id === l.id)?.ptnBonus || 0), 0)
    : 0;
  const effectiveIntel = intel + Math.round(lesBonus * 0.4);

  let academicFail = null;
  if (school.minRapor > 0 && level !== 'SD' && avgRapor < school.minRapor) {
    academicFail = `Nilai rata-rata ${avgRapor}, butuh ${school.minRapor}`;
  } else if (school.minIntel > 0 && effectiveIntel < school.minIntel) {
    academicFail = `Cerdas ${intel}, butuh ${school.minIntel}`;
  }

  // Evaluasi jalur lain (beasiswa / prestasi)
  const altTracks = (school.altTracks || []).map((t) => evaluateAltTrack(state, school, t, year));
  const hasEligibleWaiveTrack = altTracks.some((t) => t.eligible && t.waiveAcademic);
  const hasEligibleFreeTrack = altTracks.some((t) => t.eligible && t.freeTuition);

  let status = 'AMAN';
  let reason = null;
  let regularOk = !ageFail && !academicFail && shortfallYear1 === 0;

  // Evaluasi khusus jalur mandiri luar negeri (dana kuliah + biaya hidup + restu ortu)
  const livingCostYearly = school.isAbroad ? getAbroadLivingCostYearly(school, year) : 0;
  const mandiriAbroad = (school.isAbroad && !hasActiveScholarship)
    ? evaluateMandiriAbroadGates(state, school, year)
    : null;

  if (ageFail) {
    status = 'TIDAK BISA';
    reason = ageFail;
    regularOk = false;
  } else if (academicFail && !hasEligibleWaiveTrack) {
    status = 'TIDAK BISA';
    reason = academicFail;
    regularOk = false;
  } else if (school.isAbroad && mandiriAbroad && !mandiriAbroad.ok) {
    regularOk = false;
    if (hasEligibleFreeTrack) {
      status = 'BERAT';
      reason = `${mandiriAbroad.reason} · Ada jalur beasiswa`;
    } else {
      status = 'TIDAK BISA';
      reason = mandiriAbroad.reason;
    }
  } else if (academicFail && hasEligibleWaiveTrack) {
    if (effectiveAnnualCost === 0 || shortfallTotal === 0 || hasEligibleFreeTrack) {
      status = 'BERAT';
      reason = `${academicFail} · Buka jalur prestasi`;
    } else if (shortfallYear1 === 0) {
      status = 'BERAT';
      reason = `Kurang ${rp(shortfallTotal)} · Ada jalur prestasi`;
    } else {
      status = 'TIDAK BISA';
      reason = `Kurang ${rp(shortfallYear1)}/th`;
    }
  } else if (effectiveAnnualCost === 0 || (shortfallTotal === 0 && (!mandiriAbroad || mandiriAbroad.ok))) {
    status = 'AMAN';
    reason = null;
  } else if (shortfallYear1 === 0 || hasEligibleFreeTrack) {
    status = 'BERAT';
    reason = shortfallYear1 > 0
      ? `Kurang ${rp(shortfallYear1)}/th · Ada jalur beasiswa`
      : `Kurang ${rp(shortfallTotal)}`;
  } else {
    status = 'TIDAK BISA';
    reason = `Kurang ${rp(shortfallYear1)}/th`;
  }

  return {
    school,
    level,
    status, // 'AMAN' | 'BERAT' | 'TIDAK BISA'
    selectable: status !== 'TIDAK BISA',
    regularOk,
    reason,
    annualCost,
    livingCostYearly,
    totalCost,
    durationYears,
    familyYearlyEdu,
    familyCoversPerYear,
    selfPerYearNeed,
    yearsCoveredBySavings,
    shortfallTotal,
    shortfallYear1,
    hasActiveScholarship,
    mandiriAbroad,
    altTracks
  };
}

export function enrollInstitution(state, level, instId, majorId = null, trackId = null, opts = {}) {
  ensureEduState(state);
  const year = currentYear(state);
  const era = getEraInfo(year);
  const list = getSchoolsForLevel(level, year, state.char.cityId);
  let inst = list.find((s) => s.id === instId);
  if (!inst && opts?.bypassSelection) {
    inst = getSchoolsForLevel(level, year, null).find((s) => s.id === instId)
      || (level === 'KULIAH' ? UNIVERSITIES.find((s) => s.id === instId) : null);
  }
  if (!inst) return { ok: false, msg: 'Sekolah tidak ditemukan.' };

  const evalInfo = evaluateSchoolAdmission(state, level, inst);
  const pickedTrack = trackId ? evalInfo.altTracks.find((t) => t.id === trackId) : null;

  if (!opts?.bypassSelection) {
    if (pickedTrack) {
      if (!pickedTrack.eligible) {
        return { ok: false, msg: pickedTrack.reason || 'Syarat jalur alternatif belum terpenuhi.' };
      }
    } else {
      if (!evalInfo.selectable) return { ok: false, msg: evalInfo.reason || 'Tidak memenuhi syarat masuk.' };
      if (!evalInfo.regularOk) return { ok: false, msg: evalInfo.reason || 'Gunakan jalur beasiswa / prestasi yang tersedia.' };
    }
  }

  // Hitung biaya tahun pertama (jika tidak gratis / tidak beasiswa)
  const freeViaTrack = Boolean(opts?.freeTuition) || Boolean(pickedTrack?.freeTuition) || evalInfo.hasActiveScholarship;
  const isAbroadInst = Boolean(inst.isAbroad);
  const year1SelfTuition = freeViaTrack ? 0 : evalInfo.selfPerYearNeed;
  const year1MandiriAbroadNeed = (isAbroadInst && !freeViaTrack && evalInfo.mandiriAbroad)
    ? evalInfo.mandiriAbroad.selfNeed
    : year1SelfTuition;

  if (!opts?.bypassSelection && isAbroadInst && !freeViaTrack && evalInfo.mandiriAbroad && !evalInfo.mandiriAbroad.ok) {
    return {
      ok: false,
      msg: evalInfo.mandiriAbroad.reason || 'Dana atau restu orang tua untuk kuliah luar negeri belum terpenuhi.',
      mandiriAbroad: evalInfo.mandiriAbroad
    };
  }

  if (year1MandiriAbroadNeed > 0) {
    const sp = spendMoney(state, 'Pendidikan', `Biaya masuk ${inst.name}`, year1MandiriAbroadNeed, { mandatory: false });
    if (!sp.ok) return sp;
  }

  // Lock #4: Deposit Blocked Account (Sperrkonto) Jerman untuk jalur mandiri tanpa beasiswa biaya hidup penuh
  const instRule = isAbroadInst ? getCountryRule(inst.country) : null;
  const needsBlockedAccount = Boolean(
    isAbroadInst
    && instRule?.blockedAccountCost > 0
    && !pickedTrack?.coversLiving
    && !opts?.freeTuition
    && !opts?.bypassBlockedAccount
  );
  if (needsBlockedAccount) {
    const dep = depositBlockedAccount(state, instRule.blockedAccountCost, instRule.name);
    if (!dep.ok) return dep;
  }

  // Simpan metadata pendanaan, region, dan aturan ikatan dinas
  const dur = SCHOOL_SELECTION_CONSTANTS.LEVEL_DURATION_YEARS[level] || 4;
  const resolvedEntryYear = Number(opts?.entryYear || year);
  const livingYearly = isAbroadInst ? getAbroadLivingCostYearly(inst, year) : 0;

  state.edu.entryYear = resolvedEntryYear;
  state.edu.region = isAbroadInst ? 'ABROAD' : 'DOMESTIC';
  state.edu.country = isAbroadInst ? (inst.country || 'Luar Negeri') : 'Indonesia';
  state.edu.tuitionDiscountRatio = 0;
  state.edu.tuitionArrears = null;
  state.edu.pendingAbroadGradDecision = null;
  state.edu.homesick = isAbroadInst ? 25 : 0;

  if (pickedTrack?.freeTuition) {
    const fType = pickedTrack.fundingType || 'beasiswa_lain';
    const bondInfo = resolveBondRuleForTrack(pickedTrack, resolvedEntryYear, dur);
    const livingAllowance = (isAbroadInst && pickedTrack.coversLiving)
      ? Math.round(livingYearly * (pickedTrack.livingAllowanceRatio || 1))
      : 0;

    const targetDeg = level === 'KULIAH' ? (opts?.degreeLevel || inst?.degreeLevel || 'S1') : null;
    state.edu.beasiswa = {
      aktif: true,
      nama: pickedTrack.label.replace(/^Daftar\s+/i, ''),
      jenis: 'beasiswa',
      fundingType: fType,
      validLevel: level,
      validDegree: targetDeg,
      domesticOnly: !isAbroadInst,
      cakupan: 'penuh',
      syaratMin: level === 'KULIAH' ? 3.0 : 80,
      peringatan: 0
    };
    state.edu.fundingType = fType;
    state.edu.bondRule = bondInfo.bondRule;
    state.edu.bondYearsLeft = bondInfo.bondYears;
    state.edu.bondStatus = bondInfo.bondYears > 0 ? 'pending' : 'none';
    state.edu.livingAllowanceYearly = livingAllowance;
    state.edu.bondTotalDisbursed = (evalInfo.annualCost + livingAllowance) * dur;
  } else if (opts?.freeTuition) {
    state.edu.fundingType = opts.fundingType || (isAbroadInst ? 'beasiswa_ln' : 'beasiswa_lain');
    state.edu.bondRule = 'bebas';
    state.edu.bondYearsLeft = 0;
    state.edu.bondStatus = 'none';
    state.edu.livingAllowanceYearly = isAbroadInst ? Math.round(livingYearly) : 0;
    state.edu.bondTotalDisbursed = 0;
  } else {
    const targetDeg = level === 'KULIAH' ? (opts?.degreeLevel || inst?.degreeLevel || 'S1') : null;
    if (state.edu.beasiswa?.aktif && !isScholarshipValidForSchool(state.edu.beasiswa, level, inst, targetDeg)) {
      state.edu.beasiswa = {
        aktif: false,
        nama: null,
        jenis: null,
        fundingType: null,
        validLevel: null,
        validDegree: null,
        domesticOnly: false,
        cakupan: null,
        syaratMin: 0,
        peringatan: 0
      };
    }
    state.edu.fundingType = isAbroadInst ? 'mandiri' : 'reguler';
    state.edu.bondRule = isAbroadInst ? 'bebas' : 'none';
    state.edu.bondYearsLeft = 0;
    state.edu.bondStatus = 'none';
    state.edu.livingAllowanceYearly = 0;
    state.edu.bondTotalDisbursed = 0;
  }

  if (isAbroadInst) {
    relocateCharacterAbroad(state, {
      country: inst.country || 'Luar Negeri',
      abroadCity: inst.abroadCity || inst.country || 'Luar Negeri',
      preserveSchool: true,
      reason: 'kuliah_ln',
      scholarshipId: pickedTrack?.id || opts?.scholarshipId || '',
      isFulbright: String(pickedTrack?.id || opts?.scholarshipId || '').toLowerCase().includes('fulbright'),
      durationYears: dur
    });
  }

  const trackSuffix = pickedTrack ? ` (${pickedTrack.label.replace(/^Daftar\s+/i, '')})` : '';

  if (level === 'SD') {
    state.edu.statusAktif = 'aktif_sekolah';
    state.edu.jenjangAktif = 'SD/MI';
    state.edu.institusi = inst;
    state.edu.kelasAtauSemester = 1;
    state.edu.classSize = null;
    // Bagian 3.1: Selama kelas 1, rapor masih kosong sampai ujian pertama!
    state.edu.nilaiRapor = null;
    state.edu.lastReportCard = null;
    state.edu.prevSubjectScores = {};
    state.edu.classmates = []; state.edu.teachers = [];
    ensureSchoolSocial(state);
    setStage(state, year >= 2000 ? 'kelas_modern' : 'kelas_lama', 'study', `Masuk ${inst.name}`);
    addLog(state, `Aku resmi masuk kelas 1 di ${inst.name}${trackSuffix}.`, { tone: 'good' });
    return { ok: true, msg: `Diterima di ${inst.name}!` };
  }

  if (level === 'SMP') {
    const kept = carryOverCloseClassmates(state, 2);
    state.edu.statusAktif = 'aktif_sekolah';
    state.edu.jenjangAktif = 'SMP/MTs';
    state.edu.institusi = inst;
    state.edu.kelasAtauSemester = 7;
    state.edu.classSize = null;
    state.edu.prevSubjectScores = {};
    state.edu.classmates = kept; state.edu.teachers = [];
    ensureSchoolSocial(state);
    const keptTxt = kept.length ? ` ${kept.map((k) => k.nickname || k.name).join(' & ')} ikut masuk bersamaku.` : '';
    addLog(state, `Aku mulai mengenakan seragam biru-putih sebagai siswa baru di ${inst.name}${trackSuffix}.${keptTxt}`, { tone: 'good' });
    return { ok: true, msg: `Diterima di ${inst.name}!` };
  }

  if (level === 'SMA') {
    const kept = carryOverCloseClassmates(state, 2);
    state.edu.statusAktif = 'aktif_sekolah';
    state.edu.jenjangAktif = inst.jenis === 'smk' ? 'SMK' : 'SMA/MA';
    state.edu.institusi = inst;
    state.edu.kelasAtauSemester = 10;
    state.edu.classSize = null;
    state.edu.peminatanAtauJurusan = inst.jenis === 'smk' ? 'Kejuruan' : (era.kurikulumMerdeka ? 'Kurikulum Merdeka' : 'IPA');
    state.edu.prevSubjectScores = {};
    state.edu.classmates = kept; state.edu.teachers = [];
    ensureSchoolSocial(state);
    const keptTxt = kept.length ? ` ${kept.map((k) => k.nickname || k.name).join(' & ')} juga satu sekolah lagi.` : '';
    addLog(state, `Aku resmi diterima di ${inst.name}${trackSuffix}.${keptTxt}`, { tone: 'good' });
    return { ok: true, msg: `Diterima di ${inst.name}!` };
  }

  // Fungsi terpusat untuk masuk jenjang perguruan tinggi (S1/D3/Kedinasan/Profesi/S2/S3)
  if (level === 'KULIAH') {
    const allowedMajors = getAllowedMajorsForUniversity(inst);
    const major = allowedMajors.find((m) => m.id === majorId) || allowedMajors[0] || MAJORS[6];
    const resolvedDeg = opts?.degreeLevel || (inst.jenis === 'kedinasan' ? 'Kedinasan' : 'S1');
    const resolvedDur = Number(opts?.durationYears || 0)
      || SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[resolvedDeg]
      || 4;
    const kept = isAbroadInst ? [] : carryOverCloseClassmates(state, 2);
    enterHigherEducation(state, {
      inst,
      majorId: major.id,
      majorName: major.name,
      degreeLevel: resolvedDeg,
      durationYears: resolvedDur,
      studyMode: opts?.studyMode || 'penuh_waktu',
      workWhileStudy: Boolean(opts?.workWhileStudy),
      classmates: kept
    });
    const keptTxt = kept.length ? ` ${kept.map((k) => k.nickname || k.name).join(' & ')} menjadi teman lama seangkatanku.` : '';
    addLog(state, `Aku resmi kuliah ${resolvedDeg} di ${inst.name} jurusan ${major.name} (durasi ${resolvedDur} tahun)${trackSuffix}!${keptTxt}`, { tone: 'good' });
    return { ok: true, msg: `Diterima ${resolvedDeg} di ${inst.name} (${major.name})!` };
  }

  return { ok: false, msg: 'Jenjang tidak valid.' };
}

/**
 * SATU jalur terpusat untuk mereset seluruh pelacak kuliah (mencegah bug kelasAtauSemester nyangkut dari SMA kelas 12).
 */
export function enterHigherEducation(state, {
  inst,
  majorId,
  majorName,
  degreeLevel = 'S1',
  durationYears = null,
  studyMode = 'penuh_waktu',
  workWhileStudy = false,
  classmates = []
}) {
  ensureEduState(state);
  const year = currentYear(state);
  const dur = Math.max(1, Number(durationYears || 0)
    || SCHOOL_SELECTION_CONSTANTS.DEGREE_DURATION_YEARS?.[degreeLevel]
    || 4);
  state.edu.statusAktif = 'aktif_kuliah';
  state.edu.jenjangAktif = degreeLevel;
  state.edu.degreeLevel = degreeLevel;
  state.edu.institusi = inst;
  state.edu.kelasAtauSemester = 1;
  state.edu.studyYear = 1;
  state.edu.targetDurationYears = dur;
  state.edu.studyMode = studyMode === 'kelas_malam' ? 'kelas_malam' : 'penuh_waktu';
  state.edu.workWhileStudy = Boolean(workWhileStudy);
  state.edu.entryYear = year;
  state.edu.tuitionArrears = null;
  state.edu.classSize = null;
  state.edu.peminatanAtauJurusan = majorName;
  state.edu.majorId = majorId;
  state.edu.ipk = 0;
  state.edu.prevSubjectScores = {};
  state.edu.lastReportCard = null;
  if (state.edu.gapYear) state.edu.gapYear.aktif = false;
  state.edu.classmates = Array.isArray(classmates) ? classmates : [];
  state.edu.teachers = [];
  ensureSchoolSocial(state);

  // Bersihkan kuis sisa jenjang sebelumnya agar kuis SMA tidak bisa meluluskan S1/S2/S3!
  if (Array.isArray(state.modalQueue)) {
    state.modalQueue = state.modalQueue.filter((m) => !(m && m.type === 'edu_quiz'));
  }
}

export function getAvailableGradPrograms(state, targetDegree = null) {
  ensureEduState(state);
  const curRank = getDegreeRankValue(state.edu.ijazahTertinggi);
  const hasS1 = curRank >= 4;
  const hasS2 = (state.edu.ijazahList || []).some((x) => getDegreeRankValue(x) >= 5 && String(x).includes('S2'))
    || String(state.edu.ijazahTertinggi || '').includes('S2')
    || curRank >= 6;
  const prevMajor = MAJORS.find((m) => m.id === state.edu.majorId) || null;
  const prevRumpun = prevMajor?.rumpun || null;
  const curIpk = Number(state.edu.ipk || 0);
  const intel = Number(state.char.stats?.kecerdasan || 0);
  const year = currentYear(state);

  return GRAD_PROGRAMS
    .filter((p) => !targetDegree || p.degreeLevel === targetDegree)
    .map((p) => {
      const reasons = [];
      if (p.degreeLevel === 'Profesi' || p.degreeLevel === 'S2') {
        if (!hasS1) reasons.push('Wajib lulus S1 / Kedinasan terlebih dahulu');
      } else if (p.degreeLevel === 'S3') {
        if (!hasS2) reasons.push('Wajib lulus S2 (Magister) terlebih dahulu');
      }
      if (p.degreeLevel === 'Profesi' && Array.isArray(p.majorMatch) && p.majorMatch.length > 0 && state.edu.majorId) {
        const matchMajor = p.majorMatch.includes(state.edu.majorId);
        const matchRumpun = prevRumpun && Array.isArray(p.rumpunMatch) && p.rumpunMatch.includes(prevRumpun);
        if (!matchMajor && !matchRumpun) {
          reasons.push(`Khusus lulusan rumpun ${p.rumpunMatch?.join('/') || 'terkait'}`);
        }
      }
      if (p.minIntel && intel < p.minIntel) {
        reasons.push(`Cerdas ${intel}, butuh ≥ ${p.minIntel}`);
      }
      if (p.minIpk && curIpk > 0 && curIpk < p.minIpk) {
        reasons.push(`IPK ${curIpk.toFixed(2)}, butuh ≥ ${p.minIpk.toFixed(2)}`);
      }
      const annualCost = eraCost(p.biaya || 0, year);
      const livingYearly = p.isAbroad ? getAbroadLivingCostYearly(p, year) : 0;
      const altTracks = (p.altTracks || []).map((t) => evaluateAltTrack(state, p, t, year));
      return {
        ...p,
        annualCost,
        livingYearly,
        totalYearly: annualCost + livingYearly,
        altTracks,
        eligible: reasons.length === 0,
        reason: reasons[0] || null
      };
    });
}

export function enrollGradProgram(state, programId, { trackId = null, studyMode = 'penuh_waktu' } = {}) {
  ensureEduState(state);
  if ((state.char?.inPrison || 0) > 0) return { ok: false, msg: 'Tidak bisa mendaftar studi selama berada di penjara.' };
  const year = currentYear(state);
  const avail = getAvailableGradPrograms(state);
  const prog = avail.find((p) => p.id === programId);
  if (!prog) return { ok: false, msg: 'Program studi lanjutan tidak ditemukan.' };
  if (!prog.eligible) return { ok: false, msg: prog.reason || 'Belum memenuhi syarat program ini.' };

  const pickedTrack = trackId ? prog.altTracks.find((t) => t.id === trackId) : null;
  if (pickedTrack && !pickedTrack.eligible) {
    return { ok: false, msg: pickedTrack.reason || 'Syarat jalur beasiswa belum terpenuhi.' };
  }

  const isAbroadInst = Boolean(prog.isAbroad);
  const freeViaTrack = Boolean(pickedTrack?.freeTuition);
  const mode = (studyMode === 'kelas_malam' && prog.allowWorkWhileStudy && !isAbroadInst)
    ? 'kelas_malam'
    : 'penuh_waktu';
  const keepJob = Boolean(state.career?.jobId) && mode === 'kelas_malam' && !isAbroadInst;

  if (!freeViaTrack) {
    const year1Need = prog.annualCost + (isAbroadInst ? prog.livingYearly : 0);
    if (isAbroadInst) {
      const gates = evaluateMandiriAbroadGates(state, prog, year);
      if (!gates.ok) return { ok: false, msg: gates.reason || 'Dana atau restu orang tua belum mencukupi.' };
    }
    if (year1Need > 0) {
      const sp = spendMoney(state, 'Pendidikan', `Biaya masuk ${prog.name}`, year1Need, { mandatory: false });
      if (!sp.ok) return sp;
    }
  }

  // Beasiswa S1 (KIP-Kuliah/Bidikmisi) tidak terbawa ke Profesi/S2/S3!
  const dur = Math.max(1, Number(prog.durationYears || 2));
  state.edu.region = isAbroadInst ? 'ABROAD' : 'DOMESTIC';
  state.edu.country = isAbroadInst ? (prog.country || 'Luar Negeri') : 'Indonesia';
  state.edu.tuitionDiscountRatio = 0;
  state.edu.pendingAbroadGradDecision = null;
  state.edu.homesick = isAbroadInst ? 20 : 0;

  if (freeViaTrack) {
    const fType = pickedTrack.fundingType || 'beasiswa_lain';
    const bondInfo = resolveBondRuleForTrack(pickedTrack, year, dur);
    const livingAllowance = (isAbroadInst && pickedTrack.coversLiving)
      ? Math.round(prog.livingYearly * (pickedTrack.livingAllowanceRatio || 1))
      : 0;
    state.edu.beasiswa = {
      aktif: true,
      nama: pickedTrack.label.replace(/^Daftar\s+/i, ''),
      jenis: 'beasiswa',
      fundingType: fType,
      validLevel: prog.degreeLevel,
      validDegree: prog.degreeLevel,
      domesticOnly: !isAbroadInst,
      cakupan: 'penuh',
      syaratMin: 3.0,
      peringatan: 0
    };
    state.edu.fundingType = fType;
    state.edu.bondRule = bondInfo.bondRule;
    state.edu.bondYearsLeft = bondInfo.bondYears;
    state.edu.bondStatus = bondInfo.bondYears > 0 ? 'pending' : 'none';
    state.edu.livingAllowanceYearly = livingAllowance;
    state.edu.bondTotalDisbursed = (prog.annualCost + livingAllowance) * dur;
  } else {
    state.edu.beasiswa = {
      aktif: false,
      nama: null,
      jenis: null,
      fundingType: null,
      validLevel: null,
      validDegree: null,
      domesticOnly: false,
      cakupan: null,
      syaratMin: 0,
      peringatan: 0
    };
    state.edu.fundingType = isAbroadInst ? 'mandiri' : 'reguler';
    state.edu.bondRule = isAbroadInst ? 'bebas' : 'none';
    state.edu.bondYearsLeft = 0;
    state.edu.bondStatus = 'none';
    state.edu.livingAllowanceYearly = 0;
    state.edu.bondTotalDisbursed = 0;
  }

  // Jika kuliah penuh waktu di luar negeri atau tidak mendukung kerja sambil kuliah, hentikan kerja lokal non-remote
  if (isAbroadInst) {
    relocateCharacterAbroad(state, {
      country: prog.country || 'Luar Negeri',
      abroadCity: prog.abroadCity || prog.country || 'Luar Negeri',
      preserveSchool: true,
      reason: `kuliah_${prog.degreeLevel.toLowerCase()}_ln`
    });
  } else if (state.career?.jobId && !keepJob && !prog.allowWorkWhileStudy) {
    state.career.jobId = null;
    state.career.title = null;
    state.career.company = null;
    state.career.salary = 0;
    state.career.coworkers = [];
    if (state.char.bpjsStatus === 'ppu') state.char.bpjsStatus = 'mandiri_aktif';
    addLog(state, `Aku berhenti dari pekerjaan untuk fokus penuh menjalani ${prog.name}.`, { tone: 'normal' });
  }

  enterHigherEducation(state, {
    inst: {
      id: prog.id,
      name: prog.instName,
      biaya: prog.biaya,
      isAbroad: isAbroadInst,
      country: prog.country,
      abroadCity: prog.abroadCity,
      livingCostYearly: prog.livingCostYearly || 0,
      jenis: isAbroadInst ? 'luar_negeri' : 'pascasarjana'
    },
    majorId: prog.majorId,
    majorName: prog.majorLabel,
    degreeLevel: prog.degreeLevel,
    durationYears: dur,
    studyMode: mode,
    workWhileStudy: keepJob,
    classmates: []
  });

  if (mode === 'kelas_malam' && keepJob) {
    applyStatDelta(state, { stres: 5, disiplin: 4 });
  }
  const modeNote = mode === 'kelas_malam' ? (keepJob ? ' (Kelas Malam sambil bekerja)' : ' (Kelas Malam / Fleksibel)') : '';
  const trackNote = pickedTrack ? ` via ${pickedTrack.label.replace(/^Daftar\s+/i, '')}` : '';
  setStage(state, 'kelas_modern', 'happy', prog.instName);
  addLog(state, `Aku resmi memulai ${prog.name} (${dur} tahun)${modeNote}${trackNote}.`, { tone: 'good' });
  return {
    ok: true,
    msg: `Diterima di ${prog.name} (${dur} tahun)${modeNote}!`,
    resultCard: {
      title: `Diterima di ${prog.degreeLevel}!`,
      body: `Selamat! Kamu memulai ${prog.name} dengan durasi ${dur} tahun${modeNote}${trackNote}.`
    }
  };
}

export function startGapYear(state, alasan = 'persiapan') {
  state.edu.statusAktif = 'gap_year';
  state.edu.gapYear = { aktif: true, tahunKe: 1, sisaPTN: 3, alasan };
  addLog(state, 'Aku mengambil Gap Year untuk menabung dan mempersiapkan seleksi kuliah.', { tone: 'normal' });
  return { ok: true, msg: 'Status berubah menjadi Gap Year.' };
}

export function getCurrentSubjectsForEdu(state) {
  const edu = state.edu;
  const isUni = edu.statusAktif === 'aktif_kuliah';
  const j = edu.jenjangAktif || 'SD/MI';
  let subjKey = 'sd';
  if (isUni) {
    const maj = MAJORS.find((m) => m.id === edu.majorId);
    subjKey = `kuliah_${maj?.rumpun || 'ekonomi'}`;
  } else if (j.includes('SMP')) {
    subjKey = 'smp';
  } else if (j.includes('SMK')) {
    subjKey = 'smk';
  } else if (j.includes('SMA') || j.includes('MA')) {
    subjKey = 'sma';
  }
  return REPORT_SUBJECTS[subjKey] || REPORT_SUBJECTS.sd;
}

export function shuffleQuestionOptions(q, rng = null) {
  const origOpts = Array.isArray(q.opts) ? q.opts : [];
  if (origOpts.length < 2) return { ...q, opts: [...origOpts], _shuffled: true };
  const idx = origOpts.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = rng ? rng.int(0, i) : Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const newOpts = idx.map((k) => origOpts[k]);
  const newA = idx.indexOf(q.a);
  return { ...q, opts: newOpts, a: newA >= 0 ? newA : 0, _shuffled: true };
}

export function selectSubjectsForExam(subjects, gradeNum, isFinal) {
  if (!Array.isArray(subjects) || !subjects.length) return [];
  if (isFinal) return [...subjects];
  const rotCount = subjects.length <= 5
    ? Math.min(subjects.length, EXAM_CONSTANTS.PROMO_ROTATED_SUBJECTS_SMALL)
    : Math.min(subjects.length, EXAM_CONSTANTS.PROMO_ROTATED_SUBJECTS_DEFAULT);
  const g = Math.max(1, Number(gradeNum) || 1);
  // Bergilir tiap tahun / kelas agar mapel yang diuji berbeda-beda
  const start = ((g - 1) * rotCount) % subjects.length;
  const picked = [];
  for (let i = 0; i < rotCount; i++) {
    picked.push(subjects[(start + i) % subjects.length]);
  }
  return picked;
}

export function pickQuizQuestionsBySubject(state, isFinal = false) {
  const rng = getRng(state);
  const allSubjects = getCurrentSubjectsForEdu(state);
  const edu = state.edu || {};
  const isUni = edu.statusAktif === 'aktif_kuliah';
  const levelKey = getEduLevelKey(state) || 'SD';
  const gradeNum = edu.kelasAtauSemester || 1;
  const allowedGrades = getAllowedGradesForEdu(levelKey, gradeNum, isUni);
  const targetSubjects = selectSubjectsForExam(allSubjects, gradeNum, isFinal);
  const qPerSubject = isFinal
    ? EXAM_CONSTANTS.FINAL_QUESTIONS_PER_SUBJECT
    : EXAM_CONSTANTS.PROMO_QUESTIONS_PER_SUBJECT;

  if (!Array.isArray(state.edu.usedQuizIds)) state.edu.usedQuizIds = [];
  const questions = [];

  for (const subj of targetSubjects) {
    const bankKey = resolveQuizSubjectKey(subj.name, levelKey);
    const subjPool = SUBJECT_QUIZ_BANK[bankKey] || [];
    // Filter ketat berdasarkan `grade`, TIDAK pernah berdasarkan `tier`!
    const gradePool = subjPool.filter((item) => item.grade && allowedGrades.includes(item.grade));
    const pool = gradePool.length > 0 ? gradePool : subjPool;
    if (!pool.length) continue;

    const chosenIdsThisSubj = new Set();
    for (let k = 0; k < qPerSubject; k++) {
      let fresh = pool.filter((q) => !state.edu.usedQuizIds.includes(q.id) && !chosenIdsThisSubj.has(q.id));
      if (!fresh.length) {
        const poolIdSet = new Set(pool.map((q) => q.id));
        state.edu.usedQuizIds = state.edu.usedQuizIds.filter((id) => !poolIdSet.has(id));
        fresh = pool.filter((q) => !chosenIdsThisSubj.has(q.id));
      }
      if (!fresh.length) fresh = [...pool];
      const rawPick = fresh[rng.int(0, fresh.length - 1)];
      chosenIdsThisSubj.add(rawPick.id);
      state.edu.usedQuizIds.push(rawPick.id);
      const shuffled = shuffleQuestionOptions(rawPick, rng);
      questions.push({ ...shuffled, subject: subj.name });
    }
  }
  return questions;
}

export function queueEducationTurnModals(state) {
  ensureEduState(state);
  const edu = state.edu;
  const year = currentYear(state);
  const era = getEraInfo(year);

  // Bagian 3.3: Umur 6 tahun -> tampilkan pop-up Pilih Sekolah SD (Negeri / Swasta)!
  if (state.char.age === 6 && edu.statusAktif !== 'aktif_sekolah') {
    state.modalQueue.push({
      type: 'edu_transition',
      nextLevel: 'SD',
      title: 'Pilih Sekolah Dasar (SD/MI)'
    });
    return;
  }

  // PAUD/TK otomatis usia 4 jika belum sekolah (tanpa ujian)
  if (state.char.age === 4 && edu.statusAktif === 'belum_sekolah') {
    edu.statusAktif = 'paud_tk';
    edu.jenjangAktif = 'PAUD/TK';
    edu.keaktifanPaud = 65;
    addLog(state, 'Orang tuaku mendaftarkanku ke PAUD/TK dekat rumah.', { tone: 'good' });
    return;
  }

  if (edu.statusAktif === 'gap_year') {
    edu.gapYear.tahunKe += 1;
    edu.gapYear.sisaPTN = Math.max(0, edu.gapYear.sisaPTN - 1);
    return;
  }

  if (!['aktif_sekolah', 'aktif_kuliah'].includes(edu.statusAktif)) return;

  ensureSchoolSocial(state);

  const isUniNow = edu.statusAktif === 'aktif_kuliah';
  const targetDur = isUniNow ? getHigherEduDurationYears(edu) : 0;
  const curStudyYear = isUniNow ? Math.max(1, Number(edu.studyYear || Math.floor((Math.max(1, edu.kelasAtauSemester || 1) - 1) / 2) + 1)) : 0;

  const isFinal =
    (edu.jenjangAktif === 'SD/MI' && edu.kelasAtauSemester >= 6) ||
    (edu.jenjangAktif === 'SMP/MTs' && edu.kelasAtauSemester >= 9) ||
    ((edu.jenjangAktif === 'SMA/MA' || edu.jenjangAktif === 'SMK') && edu.kelasAtauSemester >= 12) ||
    (isUniNow && curStudyYear >= targetDur);

  if (isFinal) {
    const questions = pickQuizQuestionsBySubject(state, true);
    const count = questions.length;
    const testedSubjCount = new Set(questions.map((q) => q.subject)).size;
    const hasHelp = hasActiveScheduleGroup(state, 'les') || (state.weeklySchedule?.belajar_mandiri || 0) >= 10;
    const degLabel = edu.degreeLevel || edu.jenjangAktif;
    state.modalQueue.push({
      type: 'edu_quiz',
      isFinal: true,
      expectedJenjang: edu.jenjangAktif,
      expectedDegree: edu.degreeLevel || null,
      title: isUniNow
        ? `Ujian Akhir / Sidang ${degLabel} (${testedSubjCount} Matkul · ${count} Soal)`
        : `Ujian Kelulusan ${edu.jenjangAktif} (${testedSubjCount} Mapel · ${count} Soal)`,
      questions,
      hasHelp,
      eraExam: era.examName
    });
  } else {
    // Kenaikan kelas otomatis tanpa kuis: terbitkan rapor otomatis dengan fokus tahunan, ranking, rival, remedial, dan momen bagi rapor
    const examinedGrade = edu.kelasAtauSemester;
    const report = generateAutoReportCard(state, { examinedGrade });

    // Jangan menaikkan kelas/semester selama tunggakan SPP/UKT belum diselesaikan
    if (edu.tuitionArrears) {
      edu._heldPromotion = {
        year,
        isUni: isUniNow,
        targetDur,
        curStudyYear,
        nilaiRapor: edu.nilaiRapor ?? 0,
        jenjang: edu.jenjangAktif
      };
      addLog(state, `Kenaikan tingkat sementara ditahan sampai tunggakan SPP/UKT (${rp(edu.tuitionArrears.amount || 0)}) diselesaikan.`, { tone: 'warn' });
    } else if (edu.statusAktif === 'aktif_sekolah' && (edu.nilaiRapor ?? 0) < 45 && edu.jenjangAktif !== 'SD/MI') {
      edu._heldPromotion = null;
      addLog(state, `Nilai raporku di bawah ambang batas (${edu.nilaiRapor}). Aku harus tinggal kelas satu tahun lagi.`, { tone: 'bad' });
    } else if (isUniNow) {
      edu._heldPromotion = null;
      const maxYears = targetDur + (SCHOOL_SELECTION_CONSTANTS.DEGREE_MAX_EXTRA_YEARS || 3);
      edu.studyYear = curStudyYear + 1;
      edu.kelasAtauSemester = (edu.studyYear - 1) * 2 + 1;
      if (edu.studyYear > maxYears) {
        edu.statusAktif = 'drop_out';
        addLog(state, `Masa studiku melewati batas maksimal ${maxYears} tahun sehingga kampus menjatuhkan status Drop Out.`, { tone: 'bad' });
      }
    } else {
      edu._heldPromotion = null;
      edu.kelasAtauSemester += 1;
    }

    // Radar Beasiswa Tiba-Tiba untuk siswa/mahasiswa berprestasi tinggi
    const rng = getRng(state);
    if (!edu.beasiswa?.aktif && (((edu.nilaiRapor ?? 0) >= 88) || (edu.ipk >= 3.55)) && rng.chance(0.32)) {
      const isAbroadNow = edu.region === 'ABROAD' || Boolean(edu.institusi?.isAbroad);
      edu.beasiswa = {
        aktif: true,
        nama: edu.statusAktif === 'aktif_kuliah' ? 'Beasiswa Korporasi Berprestasi' : 'Beasiswa Bebas SPP Yayasan',
        jenis: 'tiba_tiba',
        validLevel: edu.statusAktif === 'aktif_kuliah' ? 'KULIAH' : (getEduLevelKey(state) || 'SMA'),
        validDegree: edu.statusAktif === 'aktif_kuliah' ? (edu.degreeLevel || 'S1') : null,
        domesticOnly: !isAbroadNow,
        cakupan: 'penuh',
        syaratMin: edu.statusAktif === 'aktif_kuliah' ? 3.0 : 75,
        peringatan: 0
      };
      const bonus = eraCost(1500000, year);
      addIncome(state, 'Hadiah Lomba', `Uang saku ${edu.beasiswa.nama}`, bonus);
      addLog(state, `Berkat prestasiku, aku menerima ${edu.beasiswa.nama} plus uang saku ${rp(bonus)}.`, { tone: 'good' });
    }

    state.modalQueue.push({
      type: 'report_card',
      report,
      _slotKey: report.slotKey
    });
  }
}

function scoreToGrade(n) {
  if (n >= 86) return 'A';
  if (n >= 80) return 'A-';
  if (n >= 75) return 'B+';
  if (n >= 70) return 'B';
  if (n >= 64) return 'B-';
  if (n >= 58) return 'C+';
  if (n >= 50) return 'C';
  return 'D';
}

function scoreToAttitudePredicate(score) {
  const t = RAPOR_CONSTANTS.ATTITUDE_THRESHOLDS;
  if (score >= t.A) return 'A';
  if (score >= t.B) return 'B';
  if (score >= t.C) return 'C';
  return 'D';
}

function computeAttitudeReport(state) {
  const edu = ensureEduState(state);
  const tr = edu.attitudeTracker || {};
  const disc = state.char.hidden?.disiplin ?? 55;
  const integ = state.char.hidden?.integritas ?? 65;
  const emp = state.char.hidden?.empati ?? 60;
  const repSek = state.char.reputation?.sekolahKantor ?? 60;
  const bkPen = Math.round((edu.poinBK || 0) * 0.45);
  const ekskulBonus = (edu.ekskulAktif?.length || 0) * 4;
  const studyHrs = (state.weeklySchedule?.belajar_mandiri || 0) + (state.weeklySchedule?.les || 0);
  const studyBonus = Math.min(8, Math.floor(studyHrs / 5) * 2);

  const rawScores = {
    disiplin: clamp(Math.round(disc * 0.8 + 16 + (tr.disiplin || 0) - bkPen), 0, 100),
    tanggungJawab: clamp(Math.round(disc * 0.65 + 20 + studyBonus + (tr.tanggungJawab || 0) - Math.round(bkPen * 0.7)), 0, 100),
    kejujuran: clamp(Math.round(integ * 0.65 + disc * 0.25 + 10 + (tr.kejujuran || 0) - Math.round(bkPen * 0.5)), 0, 100),
    sopanSantun: clamp(Math.round(emp * 0.5 + disc * 0.35 + 14 + (tr.sopanSantun || 0) - Math.round(bkPen * 0.6)), 0, 100),
    kerjaSama: clamp(Math.round(repSek * 0.45 + disc * 0.35 + 16 + ekskulBonus + (tr.kerjaSama || 0)), 0, 100)
  };

  return RAPOR_CONSTANTS.ATTITUDE_ASPECTS.map((asp) => {
    const sc = rawScores[asp.key] ?? 65;
    return {
      key: asp.key,
      label: asp.label,
      score: sc,
      grade: scoreToAttitudePredicate(sc)
    };
  });
}

export function computeStudyMultiplier(state) {
  const wsSum = getWeeklySummary(state);
  const ws = wsSum.ws || {};
  const studyHours = (ws.belajar_mandiri || 0) + (ws.les || 0);
  const steps = Math.floor(studyHours / EXAM_CONSTANTS.STUDY_MULT_HOURS_PER_STEP);
  const baseMult = Math.min(
    EXAM_CONSTANTS.STUDY_MULT_MAX,
    +(EXAM_CONSTANTS.STUDY_MULT_MIN + steps * EXAM_CONSTANTS.STUDY_MULT_STEP).toFixed(2)
  );
  const sysMods = getCrossSectionModifiers(state);
  const mult = Math.max(0.78, Math.min(EXAM_CONSTANTS.STUDY_MULT_MAX, +(baseMult + sysMods.studyBurnoutPenalty).toFixed(2)));
  return { studyHours, studyMult: mult, burnoutPenalty: sysMods.studyBurnoutPenalty, wsSum };
}

// Generate rapor: nilai mapel yang diuji = clamp(round((benar/soal * 100) * pengali_jam_belajar), 0, 100)
// Mapel yang tidak diuji pada kenaikan kelas mempertahankan nilai lama (prevSubjectScores)
export function generateReportCard(state, quizCorrect, quizTotal, isFinal, subjectResults = {}, examinedGrade = null) {
  ensureEduState(state);
  const edu = state.edu;
  const { studyHours, studyMult, wsSum } = computeStudyMultiplier(state);
  const isUni = edu.statusAktif === 'aktif_kuliah';
  const j = edu.jenjangAktif || 'SD/MI';
  const levelKey = getEduLevelKey(state) || 'SD';
  const gradeForCard = examinedGrade !== null ? examinedGrade : edu.kelasAtauSemester;

  const subjectDefs = getCurrentSubjectsForEdu(state);
  const prevMap = edu.prevSubjectScores || {};
  const nextMap = {};

  // Normalisasi hasil per mapel agar mendukung format {right, wrong, total} maupun boolean lama
  const normBySubj = {};
  for (const [k, v] of Object.entries(subjectResults || {})) {
    if (v && typeof v === 'object' && typeof v.total === 'number' && v.total > 0) {
      const right = Math.max(0, Number(v.right) || 0);
      const total = Math.max(1, Number(v.total) || 1);
      const wrong = v.wrong !== undefined ? Math.max(0, Number(v.wrong) || 0) : Math.max(0, total - right);
      normBySubj[k] = { right, wrong, total };
    } else if (typeof v === 'boolean') {
      normBySubj[k] = { right: v ? 1 : 0, wrong: v ? 0 : 1, total: 1 };
    }
  }

  let totalRight = 0;
  let totalWrong = 0;
  let totalQuestions = 0;
  const testedScores = [];

  for (const s of subjectDefs) {
    const stat = normBySubj[s.name];
    if (stat) {
      totalRight += stat.right;
      totalWrong += stat.wrong;
      totalQuestions += stat.total;
      const raw = (stat.right / stat.total) * 100;
      const sc = clamp(Math.round(raw * studyMult), RAPOR_CONSTANTS.SCORE_MIN, RAPOR_CONSTANTS.SCORE_MAX);
      testedScores.push(sc);
    }
  }

  if (totalQuestions === 0 && quizTotal > 0) {
    totalRight = quizCorrect;
    totalQuestions = quizTotal;
    totalWrong = Math.max(0, quizTotal - quizCorrect);
  }

  const testedAvg = testedScores.length
    ? Math.round(testedScores.reduce((a, b) => a + b, 0) / testedScores.length)
    : clamp(Math.round(((quizCorrect / Math.max(1, quizTotal)) * 100) * studyMult), 0, 100);

  const rows = subjectDefs.map((s) => {
    const stat = normBySubj[s.name];
    const prev = prevMap[s.name];
    let score;
    let tested = false;
    let keptPrev = false;

    if (stat) {
      tested = true;
      const raw = (stat.right / stat.total) * 100;
      score = clamp(Math.round(raw * studyMult), RAPOR_CONSTANTS.SCORE_MIN, RAPOR_CONSTANTS.SCORE_MAX);
    } else if (prev !== undefined) {
      keptPrev = true;
      score = prev;
    } else {
      score = testedAvg;
    }

    const trend = prev === undefined ? null : score - prev;
    nextMap[s.name] = score;
    return {
      name: s.name,
      score,
      grade: isUni ? scoreToGrade(score) : null,
      trend,
      tested,
      keptPrev,
      right: stat ? stat.right : null,
      wrong: stat ? stat.wrong : null,
      total: stat ? stat.total : null
    };
  });

  edu.prevSubjectScores = nextMap;
  const avg = Math.round(rows.reduce((a, r) => a + r.score, 0) / Math.max(1, rows.length));
  if (!isUni) edu.nilaiRapor = avg;
  else edu.ipk = Math.min(4.0, Math.max(1.0, +(1.2 + (avg / 100) * 2.85).toFixed(2)));

  const rng = getRng(state);
  const isAbroad = edu.region === 'ABROAD' || Boolean(edu.institusi?.isAbroad);
  const teacherInfo = getTeacherReportInfluence(state);
  const focusMeta = getYearlyFocusMeta(edu.yearlyFocus);
  const attitude = computeAttitudeReport(state);
  edu.attitudeTracker = { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 };

  if (!edu.classSize || edu.classSize < 15) edu.classSize = computeRealisticClassSize(rng, edu);
  const rankInfo = buildRankAndRival(state, rng, avg, edu.classSize, isAbroad);
  const gpaVal = isUni ? edu.ipk.toFixed(2) : null;
  const standing = isAbroad ? computeGpaStanding(edu.ipk) : null;
  const note = buildTeacherComment(state, avg, isUni, isAbroad, wsSum, teacherInfo);
  const badges = buildReportBadges(state, rows, avg, rankInfo.rank, rankInfo.classSize, isAbroad, gpaVal);
  const parentMoment = buildParentReportMoment(state, avg, isAbroad);
  const remedialSubjects = rows.filter((x) => x.score < 70 && !x.remedialDone).map((x) => x.name);

  const instName = edu.institusi?.name || j;
  const stampShort = instName.length > 18 ? instName.split(' ').slice(0, 2).join(' ').toUpperCase() : instName.toUpperCase();
  const slotKey = makeReportSlotKey(levelKey, gradeForCard);
  const progInfo = isUni ? getCollegeProgressLabel(edu, gradeForCard) : null;
  const degTag = edu.degreeLevel || j;

  const report = {
    slotKey,
    levelKey,
    grade: gradeForCard,
    isUni,
    degreeLabel: isUni ? degTag : null,
    isAuto: false,
    isTranscript: isAbroad,
    title: isAbroad
      ? `Academic Transcript — ${degTag} ${progInfo ? progInfo.label : `Term ${gradeForCard}`}`
      : isUni ? `KHS ${degTag} — ${progInfo.label}` : `RAPOR — ${j} Kelas ${gradeForCard}`,
    instName,
    stamp: stampShort,
    year: currentYear(state),
    rows,
    attitude: isAbroad ? [] : attitude,
    avg,
    ipk: gpaVal,
    gpa: gpaVal,
    standing,
    yearlyFocus: focusMeta ? { id: focusMeta.id, label: focusMeta.label, shortDesc: focusMeta.shortDesc } : null,
    rank: rankInfo.rank,
    classSize: rankInfo.classSize,
    rival: rankInfo.rival,
    badges,
    teacherInfo: teacherInfo.teacher ? {
      name: teacherInfo.teacher.name,
      role: teacherInfo.teacher.role,
      trait: teacherInfo.teacher.trait,
      strictBias: teacherInfo.strictBias,
      styleLabel: teacherInfo.styleLabel
    } : null,
    remedialSubjects,
    parentMoment,
    note,
    signer: isAbroad ? 'Issued by Academic Registrar' : (isUni ? 'Tertanda, dosen wali' : 'Tertanda, wali kelas'),
    isFinal,
    examSummary: {
      totalRight,
      totalWrong,
      totalQuestions,
      studyHours,
      studyMult,
      testedCount: testedScores.length,
      totalSubjects: subjectDefs.length,
      bySubject: normBySubj
    }
  };

  edu.lastReportCard = report;
  edu.reportHistory[slotKey] = report;
  if (!isUni && !isAbroad) {
    resolvePendingDealsOnReportCard(state, avg);
  }
  return report;
}

export function generateAutoReportCard(state, opts = {}) {
  ensureEduState(state);
  ensureSchoolSocial(state);
  const edu = state.edu;
  const rng = getRng(state);
  const { studyHours, studyMult, wsSum } = computeStudyMultiplier(state);
  const isUni = edu.statusAktif === 'aktif_kuliah';
  const isAbroad = edu.region === 'ABROAD' || Boolean(edu.institusi?.isAbroad);
  const j = edu.jenjangAktif || 'SD/MI';
  const levelKey = getEduLevelKey(state) || 'SD';
  const gradeForCard = opts.examinedGrade !== undefined && opts.examinedGrade !== null
    ? opts.examinedGrade
    : edu.kelasAtauSemester;

  const focusMeta = getYearlyFocusMeta(opts.yearlyFocus || edu.yearlyFocus);
  const teacherInfo = getTeacherReportInfluence(state);
  const subjectDefs = getCurrentSubjectsForEdu(state);
  const prevMap = edu.prevSubjectScores || {};
  const nextMap = {};

  // Basis nilai otomatis dari Kecerdasan, Disiplin, jam belajar, les, dan pengaruh guru
  const smarts = state.char.stats?.kecerdasan ?? 60;
  const disc = state.char.hidden?.disiplin ?? 55;
  const stressPen = Math.max(0, Math.round(((state.char.hidden?.stres ?? 25) - 65) * 0.25));
  const lesBonus = Math.min(8, (edu.lesAktif?.length || 0) * 3);
  const baseScore = clamp(
    Math.round(50 + smarts * 0.34 + disc * 0.14 + Math.min(10, studyHours * 0.55) + lesBonus + (focusMeta?.scoreBonus || 0) + teacherInfo.strictBias - stressPen),
    42,
    96
  );

  // Cari mapel terendah sebelumnya agar fokus `perbaiki_lemah` memberi lonjakan tepat sasaran
  let weakestName = null;
  let weakestVal = 999;
  for (const s of subjectDefs) {
    const pv = prevMap[s.name];
    if (pv !== undefined && pv < weakestVal) {
      weakestVal = pv;
      weakestName = s.name;
    }
  }

  const rows = subjectDefs.map((s) => {
    const prev = prevMap[s.name];
    let target = prev !== undefined ? Math.round(prev * 0.45 + baseScore * 0.55) : baseScore;
    if (focusMeta?.id === 'perbaiki_lemah' && (s.name === weakestName || target < 72)) {
      target += focusMeta.weakBonus;
    }
    const variance = rng.int(-7, 7);
    const score = clamp(Math.round(target * Math.max(0.92, Math.min(1.08, studyMult)) + variance), RAPOR_CONSTANTS.SCORE_MIN, RAPOR_CONSTANTS.SCORE_MAX);
    const trend = prev === undefined ? null : score - prev;
    nextMap[s.name] = score;
    return {
      name: s.name,
      score,
      grade: (isUni || isAbroad) ? scoreToGrade(score) : null,
      trend,
      tested: false,
      keptPrev: false,
      autoEvaluated: true,
      remedialDone: false,
      right: null,
      wrong: null,
      total: null
    };
  });

  // Terapkan trade-off nyata dari Fokus Tahunan ke stat, klub, dan pertemanan
  if (focusMeta) {
    applyStatDelta(state, {
      stres: focusMeta.stressDelta,
      kebahagiaan: focusMeta.happyDelta,
      disiplin: focusMeta.discDelta
    });
    if (focusMeta.clubDelta !== 0 && Array.isArray(edu.ekskulAktif)) {
      edu.ekskulAktif.forEach((k) => { k.performa = clamp((k.performa ?? 50) + focusMeta.clubDelta, 0, 100); });
    }
    if (focusMeta.friendDelta !== 0 && Array.isArray(edu.classmates)) {
      edu.classmates.forEach((c) => { c.closeness = clamp((c.closeness ?? 50) + focusMeta.friendDelta, 0, 100); });
    }
  }

  edu.prevSubjectScores = nextMap;
  const avg = Math.round(rows.reduce((a, r) => a + r.score, 0) / Math.max(1, rows.length));
  if (!isUni) edu.nilaiRapor = avg;
  else edu.ipk = Math.min(4.0, Math.max(1.0, +(1.2 + (avg / 100) * 2.85).toFixed(2)));

  const attitude = computeAttitudeReport(state);
  edu.attitudeTracker = { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 };

  if (!edu.classSize || edu.classSize < 15) edu.classSize = computeRealisticClassSize(rng, edu);
  const rankInfo = buildRankAndRival(state, rng, avg, edu.classSize, isAbroad);
  const gpaVal = isUni ? edu.ipk.toFixed(2) : (isAbroad ? Math.min(4.0, Math.max(1.0, +(1.2 + (avg / 100) * 2.85))).toFixed(2) : null);
  const standing = isAbroad ? computeGpaStanding(gpaVal) : null;
  const note = buildTeacherComment(state, avg, isUni, isAbroad, wsSum, teacherInfo);
  const badges = buildReportBadges(state, rows, avg, rankInfo.rank, rankInfo.classSize, isAbroad, gpaVal);
  const parentMoment = buildParentReportMoment(state, avg, isAbroad);
  const remedialSubjects = rows.filter((x) => x.score < 70 && !x.remedialDone).map((x) => x.name);

  const instName = edu.institusi?.name || j;
  const stampShort = instName.length > 18 ? instName.split(' ').slice(0, 2).join(' ').toUpperCase() : instName.toUpperCase();
  const slotKey = makeReportSlotKey(levelKey, gradeForCard);
  const progInfo = isUni ? getCollegeProgressLabel(edu, gradeForCard) : null;
  const degTag = edu.degreeLevel || j;

  const report = {
    slotKey,
    levelKey,
    grade: gradeForCard,
    isUni,
    degreeLabel: isUni ? degTag : null,
    isAuto: true,
    isTranscript: isAbroad,
    title: isAbroad
      ? `Academic Transcript — ${degTag} ${progInfo ? progInfo.label : `Term ${gradeForCard}`}`
      : isUni ? `KHS ${degTag} — ${progInfo.label}` : `RAPOR — ${j} Kelas ${gradeForCard}`,
    instName,
    stamp: stampShort,
    year: currentYear(state),
    rows,
    attitude: isAbroad ? [] : attitude,
    avg,
    ipk: gpaVal,
    gpa: gpaVal,
    standing,
    yearlyFocus: focusMeta ? { id: focusMeta.id, label: focusMeta.label, shortDesc: focusMeta.shortDesc } : null,
    rank: rankInfo.rank,
    classSize: rankInfo.classSize,
    rival: rankInfo.rival,
    badges,
    teacherInfo: teacherInfo.teacher ? {
      name: teacherInfo.teacher.name,
      role: teacherInfo.teacher.role,
      trait: teacherInfo.teacher.trait,
      strictBias: teacherInfo.strictBias,
      styleLabel: teacherInfo.styleLabel
    } : null,
    remedialSubjects,
    parentMoment,
    note,
    signer: isAbroad ? 'Issued by Academic Registrar' : (isUni ? 'Tertanda, dosen wali' : 'Tertanda, wali kelas'),
    isFinal: false,
    examSummary: null
  };

  edu.lastReportCard = report;
  edu.reportHistory[slotKey] = report;
  if (!isUni && !isAbroad) {
    resolvePendingDealsOnReportCard(state, avg);
    addLog(state, `Rapor kelas ${gradeForCard} terbit (rata-rata ${avg}, peringkat ${rankInfo.rank} dari ${rankInfo.classSize} siswa)${badges.length ? ` · ${badges[0]}` : ''}.`, { tone: avg >= 78 ? 'good' : avg < 65 ? 'warn' : 'normal' });
  } else if (isAbroad) {
    addLog(state, `Transkrip akademik terbit: GPA ${gpaVal} (${standing}).`, { tone: standing === "Dean's List" ? 'good' : standing === 'Academic Probation' ? 'warn' : 'normal' });
  } else {
    addLog(state, `KHS semester ${gradeForCard} terbit dengan IPK ${gpaVal} (peringkat ${rankInfo.rank}/${rankInfo.classSize}).`, { tone: Number(gpaVal) >= 3.2 ? 'good' : 'normal' });
  }
  return report;
}

export function resolveQuizResult(state, isFinal, correct, total, subjectResults = {}, meta = {}) {
  ensureEduState(state);
  const edu = state.edu;
  // Tolak hasil kuis basi (mis. kuis kelulusan SMA yang masih tertinggal saat sudah masuk kuliah/jenjang baru)
  if (meta?.expectedJenjang && edu.jenjangAktif !== meta.expectedJenjang) {
    return { ok: false, stale: true, msg: 'Hasil ujian lama sudah tidak berlaku untuk jenjang pendidikan saat ini.' };
  }
  if (meta?.expectedDegree && edu.statusAktif === 'aktif_kuliah' && edu.degreeLevel && edu.degreeLevel !== meta.expectedDegree) {
    return { ok: false, stale: true, msg: 'Hasil ujian lama sudah tidak berlaku untuk program studi saat ini.' };
  }
  if ((state.char.iq || 90) >= 115 && !(state.char.traits || []).includes('Tajam Nalar')) {
    grantTrait(state, 'cerdas_nalar', { reason: `Hasil ujian menunjukkan nalar tinggi (IQ ${state.char.iq}).`, silent: true });
  }
  const rng = getRng(state);
  const year = currentYear(state);
  const era = getEraInfo(year);
  const examinedGrade = edu.kelasAtauSemester;
  const ratio = correct / Math.max(1, total);

  if (!isFinal) {
    if (ratio < 0.25) {
      applyStatDelta(state, { kecerdasan: -1, stres: 6 });
      addLog(state, `Hasil ujian tiap mata pelajaran kurang baik (${correct}/${total}).`, { tone: 'warn' });
    } else if (ratio < 0.6) {
      applyStatDelta(state, { kecerdasan: 2 });
      addLog(state, `Aku menyelesaikan ujian kenaikan kelas (${correct}/${total}) dengan hasil standar.`);
    } else if (ratio < 0.99) {
      applyStatDelta(state, { kecerdasan: 4, kebahagiaan: 3, repKeluarga: 2 });
      addLog(state, `Nilai ujian seluruh mata pelajaran memuaskan (${correct}/${total})!`, { tone: 'good' });
    } else {
      applyStatDelta(state, { kecerdasan: 7, kebahagiaan: 6, repSekolah: 5, repKeluarga: 4 });
      addLog(state, `Sempurna (${correct}/${total}) di seluruh mata pelajaran!`, { tone: 'good' });
    }

    // Generate & simpan rapor untuk kelas yang BARU DIUJI (sebelum naik kelas!)
    const report = generateReportCard(state, correct, total, false, subjectResults, examinedGrade);

    // Cek tinggal kelas vs naik tingkat
    if (edu.statusAktif === 'aktif_sekolah' && (edu.nilaiRapor ?? 0) < 45) {
      addLog(state, `Nilai raporku di bawah ambang batas (${edu.nilaiRapor}). Aku harus tinggal kelas satu tahun lagi.`, { tone: 'bad' });
    } else if (edu.statusAktif === 'aktif_kuliah') {
      const targetDur = Math.max(1, Number(edu.targetDurationYears) || getHigherEduDurationYears(edu.degreeLevel || 'S1', edu.institusi));
      const maxYears = targetDur + (SCHOOL_SELECTION_CONSTANTS.DEGREE_MAX_EXTRA_YEARS || 3);
      edu.studyYear = Math.max(1, Number(edu.studyYear) || 1) + 1;
      edu.kelasAtauSemester = (edu.studyYear - 1) * 2 + 1;
      if (edu.studyYear > maxYears) {
        edu.statusAktif = 'drop_out';
        addLog(state, `Masa studiku melewati batas maksimal ${maxYears} tahun sehingga kampus menjatuhkan status Drop Out.`, { tone: 'bad' });
      }
    } else {
      edu.kelasAtauSemester += 1;
    }

    state.modalQueue.unshift({ type: 'report_card', report, _slotKey: report.slotKey });

    // Radar Beasiswa Tiba-Tiba
    if (!edu.beasiswa.aktif && correct === total && (((edu.nilaiRapor ?? 0) >= 88) || (edu.ipk >= 3.55)) && rng.chance(0.48)) {
      const isAbroadNow = edu.region === 'ABROAD' || Boolean(edu.institusi?.isAbroad);
      edu.beasiswa = {
        aktif: true,
        nama: edu.statusAktif === 'aktif_kuliah' ? 'Beasiswa Korporasi Berprestasi' : 'Beasiswa Bebas SPP Yayasan',
        jenis: 'tiba_tiba',
        validLevel: edu.statusAktif === 'aktif_kuliah' ? 'KULIAH' : (getEduLevelKey(state) || 'SMA'),
        validDegree: edu.statusAktif === 'aktif_kuliah' ? (edu.degreeLevel || 'S1') : null,
        domesticOnly: !isAbroadNow,
        cakupan: 'penuh',
        syaratMin: edu.statusAktif === 'aktif_kuliah' ? 3.0 : 75,
        peringatan: 0
      };
      const bonus = eraCost(1500000, year);
      addIncome(state, 'Hadiah Lomba', `Uang saku ${edu.beasiswa.nama}`, bonus);
      addLog(state, `Berkat prestasiku, aku menerima ${edu.beasiswa.nama} plus uang saku ${rp(bonus)}.`, { tone: 'good' });
    }
    return { ok: true, graduated: false };
  }

  // Ujian Kelulusan (min benar >= 55%)
  const minPass = Math.ceil(total * 0.55);
  if (correct < minPass) {
    const failReport = generateReportCard(state, correct, total, true, subjectResults, examinedGrade);
    applyStatDelta(state, { stres: 10, kebahagiaan: -10, repKeluarga: -8 });
    (state.npcs || [])
      .filter((n) => n.alive && (n.group === 'parents' || n.group === 'partner'))
      .forEach((n) => {
        n.closeness = clamp((n.closeness ?? 60) - 6);
        n.respect = clamp((n.respect ?? 60) - 5);
        n.memories = n.memories || [];
        n.memories.unshift(`Kecewa karena tidak lulus ujian akhir ${edu.jenjangAktif} (${year})`);
      });
    state.modalQueue.unshift({ type: 'report_card', report: failReport, _slotKey: failReport.slotKey });
    addLog(state, `Aku hanya menjawab benar ${correct}/${total} pada ujian kelulusan ${edu.jenjangAktif} (minimal ${minPass}) sehingga harus mengulang. Rapor/KHS tetap diterbitkan dan keluarga merasa kecewa.`, { tone: 'bad' });
    return;
  }

  // LULUS!
  const predikat = correct === total ? 'Lulusan Terbaik' : ratio >= 0.75 ? 'Memuaskan' : 'Standar';
  applyStatDelta(state, {
    kecerdasan: correct === total ? 8 : ratio >= 0.75 ? 5 : 3,
    kebahagiaan: correct === total ? 14 : 8,
    repKeluarga: ratio >= 0.75 ? 7 : 3
  });
  const finished = edu.jenjangAktif;
  const graduatedDegree = edu.statusAktif === 'aktif_kuliah'
    ? (edu.degreeLevel || normalizeFinishedDegree(finished))
    : normalizeFinishedDegree(finished);
  const graduatedAbroad = edu.region === 'ABROAD' || Boolean(edu.institusi?.isAbroad);
  if (!edu.ijazahList.includes(finished)) edu.ijazahList.push(finished);
  if (graduatedDegree && !edu.ijazahList.includes(graduatedDegree)) edu.ijazahList.push(graduatedDegree);
  edu.ijazahTertinggi = resolveHigherIjazah(edu.ijazahTertinggi, graduatedDegree);
  addLog(state, `Aku resmi lulus ${graduatedDegree} dari ${edu.institusi?.name || finished} dengan skor ${correct}/${total} (${predikat})!`, { tone: 'good' });

  const finalReport = generateReportCard(state, correct, total, true, subjectResults, examinedGrade);
  state.modalQueue.unshift({ type: 'report_card', report: finalReport, _slotKey: finalReport.slotKey });

  if (finished === 'SD/MI') {
    state.modalQueue.push({ type: 'edu_transition', nextLevel: 'SMP', title: 'Pilih Sekolah (SMP/MTs)' });
  } else if (finished === 'SMP/MTs') {
    state.modalQueue.push({ type: 'edu_transition', nextLevel: 'SMA', title: 'Pilih Sekolah (SMA/SMK/MA)' });
  } else if (finished === 'SMA/MA' || finished === 'SMK') {
    if (era.kipk && ratio >= 0.75 && (state.char.strata === 'miskin' || state.char.strata === 'menengah_bawah') && rng.chance(0.75)) {
      edu.beasiswa = {
        aktif: true,
        nama: year >= 2020 ? 'Beasiswa KIP-Kuliah' : 'Beasiswa Bidikmisi',
        jenis: 'tiba_tiba',
        fundingType: 'beasiswa_lain',
        validLevel: 'S1',
        validDegree: 'S1',
        domesticOnly: true,
        cakupan: 'penuh',
        syaratMin: 3.0,
        peringatan: 0
      };
      addLog(state, `Aku dinyatakan lolos penerima ${edu.beasiswa.nama} (bebas UKT S1).`, { tone: 'good' });
    }
    state.modalQueue.push({ type: 'edu_transition', nextLevel: 'KULIAH', title: `Pilih Perguruan Tinggi (${era.ptnName})` });
  } else {
    edu.statusAktif = 'lulus_tamat';
    edu.jenjangAktif = `Lulus ${graduatedDegree}`;
    edu.workWhileStudy = false;
    edu.studyMode = 'penuh_waktu';
    if (graduatedAbroad) {
      edu.pendingAbroadGradDecision = {
        instName: edu.institusi?.name || finished,
        country: edu.country || state.char.country,
        bondRule: edu.bondRule || 'bebas',
        bondYearsLeft: edu.bondYearsLeft || 0,
        fundingType: edu.fundingType || 'mandiri'
      };
      state.modalQueue.push({
        type: 'abroad_grad_decision',
        info: edu.pendingAbroadGradDecision
      });
      addLog(state, `Wisuda ${graduatedDegree} di ${edu.institusi?.name || 'luar negeri'} selesai! Aku harus menentukan pilihan: pulang ke Indonesia atau menetap di luar negeri.`, { tone: 'good' });
    } else if (graduatedDegree === 'S1' || graduatedDegree === 'Kedinasan') {
      addLog(state, `Wisuda ${graduatedDegree} selesai! Kini aku siap berkarier atau lanjut ke Profesi / S2.`, { tone: 'good' });
    } else if (graduatedDegree === 'S2') {
      addLog(state, 'Wisuda S2 selesai! Kini aku siap melangkah ke karier senior atau lanjut studi S3 (Doktor).', { tone: 'good' });
    } else {
      addLog(state, `Wisuda ${graduatedDegree} selesai! Aku siap melangkah penuh ke dunia karier.`, { tone: 'good' });
    }
  }
  return { ok: true, graduated: true, graduatedDegree };
}

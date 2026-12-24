import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';
import { pickRandomName, NPC_TRAITS, SKIN_TONES, HAIR_COLORS } from '../data/names.js?v=v13';
import { rp } from '../data/eras.js?v=v13';
import { addIncome } from './finance-engine.js?v=v13';

function bumpStat(state, key, delta) {
  if (!delta) return;
  if (key in (state.char?.stats || {})) {
    state.char.stats[key] = clamp((state.char.stats[key] || 50) + delta);
  } else if (key in (state.char?.hidden || {})) {
    state.char.hidden[key] = clamp((state.char.hidden[key] || 50) + delta);
  } else if (key === 'repKeluarga' && state.char?.reputation) {
    state.char.reputation.keluarga = clamp((state.char.reputation.keluarga || 50) + delta);
  } else if (key === 'repSekolah' && state.char?.reputation) {
    state.char.reputation.sekolahKantor = clamp((state.char.reputation.sekolahKantor || 50) + delta);
  }
}

export function ensureSystemicState(state) {
  if (!state?.char) return;
  if (!Array.isArray(state.char.activeDeals)) state.char.activeDeals = [];
  if (state.career && typeof state.career.sideJobYears !== 'number') state.career.sideJobYears = 0;
  const age = state.char.age || 0;
  for (const n of state.npcs || []) {
    if (typeof n.lastContactAge !== 'number') {
      n.lastContactAge = age;
    }
  }
}

export function markNpcContact(state, npc) {
  if (!npc || !state?.char) return;
  npc.lastContactAge = state.char.age || 0;
  npc._neglectWarnedAge = null;
}

export function getYearsSinceContact(state, npc) {
  if (!npc || !state?.char) return 0;
  const age = state.char.age || 0;
  if (age < 4) return 0;
  const last = typeof npc.lastContactAge === 'number' ? npc.lastContactAge : age;
  // Masa bayi/balita (<4 th) belum bisa menyapa kerabat secara mandiri
  const effectiveLast = Math.max(3, last);
  return Math.max(0, age - effectiveLast);
}

export function getSideJobWeeklyHours(state) {
  const pt = state?.career?.partTime;
  if (!pt) return 0;
  if (typeof pt.weeklyHours === 'number' && pt.weeklyHours > 0) return Math.round(pt.weeklyHours);
  return Math.max(0, Math.round((Number(pt.hours) || 2) * 7));
}

export function getCrossSectionModifiers(state) {
  const stres = state?.char?.hidden?.stres || 0;
  const untreatedIllness = (state?.char?.illnesses || []).some((ill) => (typeof ill === 'string' ? true : !ill.treated));

  let studyBurnoutPenalty = 0;
  if (stres >= 85 || untreatedIllness) studyBurnoutPenalty = -0.12;
  else if (stres >= 70) studyBurnoutPenalty = -0.06;

  const closeAdultFriends = (state?.npcs || []).filter(
    (n) => n.alive && n.group === 'friends' && (n.age || 0) >= 17 && (n.closeness || 0) >= 70
  ).length;
  const sideJobYears = state?.career?.sideJobYears || 0;
  const jobNetworkBonus = Math.min(12, closeAdultFriends * 4) + Math.min(10, sideJobYears * 2);

  const ws = state?.weeklySchedule || {};
  let careerPerfDelta = 0;
  if (stres >= 75 || untreatedIllness) careerPerfDelta -= 6;
  if ((ws.olahraga || 0) >= 5 && (ws.tidur || 56) >= 56) careerPerfDelta += 3;

  const livingParents = (state?.npcs || []).filter((n) => n.alive && n.group === 'parents');
  const parentClosenessAvg = livingParents.length
    ? Math.round(livingParents.reduce((a, p) => a + (p.closeness || 50), 0) / livingParents.length)
    : 60;

  let parentClosenessFactor = 1.0;
  if (parentClosenessAvg < 35) parentClosenessFactor = 0.5;
  else if (parentClosenessAvg < 55) parentClosenessFactor = 0.8;
  else if (parentClosenessAvg >= 80) parentClosenessFactor = 1.15;

  return {
    studyBurnoutPenalty,
    jobNetworkBonus,
    closeAdultFriends,
    sideJobYears,
    careerPerfDelta,
    parentClosenessAvg,
    parentClosenessFactor
  };
}

export function evaluateRelationshipNeglect(state) {
  ensureSystemicState(state);
  const age = state.char?.age || 0;
  if (age < 4) {
    for (const n of state.npcs || []) {
      if (n.alive) n.lastContactAge = age;
    }
    return { decayedCount: 0, lostFriends: [] };
  }

  const householdGroups = new Set(['parents', 'siblings', 'partner', 'children']);
  let decayedCount = 0;
  let neglectedCount = 0;
  const lostFriends = [];

  for (const n of state.npcs || []) {
    if (!n.alive || n.group === 'pets' || n.group === 'classmates' || n.group === 'teachers' || n.group === 'coworkers' || n.inRelasi === false) continue;
    const gap = getYearsSinceContact(state, n);
    if (gap <= 0) continue;

    const isHousehold = householdGroups.has(n.group);
    let drop = 0;
    let trustDrop = 0;
    if (gap === 1) {
      drop = isHousehold ? 1 : 2;
    } else if (gap === 2) {
      drop = isHousehold ? 3 : 5;
      neglectedCount += 1;
      if (n._neglectWarnedAge !== state.char.age && n.closeness <= 68) {
        n._neglectWarnedAge = state.char.age;
        addLog(
          state,
          `Sudah 2 tahun aku tidak menyapa ${n.name} (${n.role}). Hubungan kami terasa mulai renggang.`,
          { tone: 'warn', originSummary: 'Lama tidak berkomunikasi dengan relasi' }
        );
      }
    } else {
      drop = isHousehold ? 6 : 10;
      trustDrop = isHousehold ? 2 : 4;
      neglectedCount += 1;
    }

    n.closeness = clamp((n.closeness || 50) - drop);
    if (trustDrop > 0) n.trust = clamp((n.trust ?? 60) - trustDrop);
    decayedCount += 1;

    if (n.group === 'friends' && gap >= 3 && n.closeness < 15 && !n.isBestFriend) {
      lostFriends.push(n);
    }
  }

  if (lostFriends.length) {
    const lostIds = new Set(lostFriends.map((x) => x.id));
    state.npcs = state.npcs.filter((n) => !lostIds.has(n.id));
    for (const lf of lostFriends) {
      const gap = getYearsSinceContact(state, lf);
      addLog(
        state,
        `Karena sudah ${gap} tahun tak pernah saling menghubungi, pertemananku dengan ${lf.name} akhirnya putus dan hilang kontak.`,
        { tone: 'warn', originSummary: 'Tidak pernah menjaga komunikasi selama bertahun-tahun' }
      );
    }
  }

  if ((state.char?.age || 0) >= 7 && neglectedCount >= 3) {
    addHabitSignal(state, 'cuek', 1);
  }

  return { decayedCount, lostFriends };
}

function makeOrganicFriend(state, rng) {
  const gender = rng.chance(0.5) ? 'L' : 'P';
  const year = (state.char.birthYear || 2000) + (state.char.age || 10);
  const friendAge = Math.max(6, (state.char.age || 10) + rng.int(-1, 2));
  const isAbroad = Boolean(state.char.country && state.char.country !== 'Indonesia');
  const isStudent = state.edu?.statusAktif === 'aktif_sekolah';
  const isUni = state.edu?.statusAktif === 'aktif_kuliah';
  const intlFirst = ['Alex', 'Maya', 'Kenji', 'Chloe', 'Lucas', 'Hana', 'Daniel', 'Sora', 'Noah', 'Priya', 'Liam', 'Emma'];
  const intlLast = ['Tan', 'Smith', 'Sato', 'Kim', 'Garcia', 'Miller', 'Wong', 'Patel', 'Lee', 'Brown', 'Martin', 'Park'];
  const role = isAbroad
    ? (isUni ? 'Teman Kampus Internasional' : 'Teman Ekspat / Lokal')
    : (isStudent ? 'Teman Sekolah' : isUni ? 'Teman Kampus' : 'Teman Nongkrong');
  return {
    id: `npc_fr_${Date.now()}_${rng.int(100, 999)}`,
    name: isAbroad ? `${rng.pick(intlFirst)} ${rng.pick(intlLast)}` : pickRandomName(rng, gender, year - friendAge),
    gender,
    role,
    group: 'friends',
    age: friendAge,
    alive: true,
    causeOfDeath: null,
    job: friendAge < 6 ? 'Balita' : friendAge < 12 ? 'Pelajar SD' : friendAge < 15 ? 'Pelajar SMP' : friendAge < 18 ? 'Pelajar SMA' : (isStudent ? 'Pelajar' : isUni ? 'Mahasiswa' : 'Karyawan'),
    monthlySalary: 0,
    savings: 0,
    financeShared: false,
    careerYears: 0,
    careerLevel: 'Reguler',
    cityId: isAbroad ? (state.char.abroadCity || state.char.country) : (state.char.cityId || 'madiun'),
    religion: state.char.religion || 'Islam',
    strata: state.char.strata || 'menengah',
    caste: null,
    trait: rng.pick(NPC_TRAITS),
    openMinded: rng.int(35, 85),
    religiosity: rng.int(25, 80),
    craziness: rng.int(15, 75),
    professionalism: rng.int(35, 85),
    popularity: rng.int(35, 85),
    stress: rng.int(15, 45),
    closeness: rng.int(50, 68),
    trust: rng.int(48, 70),
    respect: rng.int(48, 72),
    utangBudi: 0,
    reconcileScore: 0,
    abandoned: false,
    isBestFriend: false,
    isEnemy: false,
    isFamilyPet: false,
    petSpecies: null,
    illness: null,
    illnessYears: 0,
    lastContactAge: state.char.age || 0,
    genes: { logika: 50, bahasa: 50, seni: 50, musik: 50, olahraga: 50, sosial: 65, keterampilan: 50 },
    avatar: {
      skin: rng.pick(SKIN_TONES).id,
      hairColor: rng.pick(HAIR_COLORS.slice(0, 3)).id,
      hairStyle: gender === 'P' ? rng.pick(['lurus', 'ikal', 'panjang']) : rng.pick(['cepak', 'lurus', 'ikal']),
      headgear: 'none',
      glasses: rng.chance(0.18),
      facialHair: false,
      mole: rng.chance(0.2)
    },
    memories: [`Akrab karena sering meluangkan waktu nongkrong (${year})`]
  };
}

export function evaluateSocialCircleDynamics(state) {
  ensureSystemicState(state);
  if (Number(state?.char?.inPrison) > 0) return { mode: 'imprisoned', newFriend: null };
  if ((state.char?.age || 0) < 6) return { mode: 'too_young', newFriend: null };

  const ws = state.weeklySchedule || {};
  const sideJobHrs = getSideJobWeeklyHours(state);
  const studyLoad = (ws.belajar_mandiri || 0) + (ws.les || 0) + (ws.kursus || 0) + sideJobHrs;
  const temanHrs = ws.teman || 0;
  const ekskulHrs = ws.ekskul || 0;
  const kelHrs = ws.keluarga || 0;
  const isStudent = ['aktif_sekolah', 'aktif_kuliah'].includes(state.edu?.statusAktif);
  const rng = getRng(state);

  let mode = 'balanced';
  let newFriend = null;

  // 1. Fokus les/belajar/kerja sampingan tapi minim nongkrong -> lingkup pertemanan menyempit
  if (studyLoad >= 12 && temanHrs <= 3 && ekskulHrs === 0) {
    mode = 'narrowed';
    if (isStudent && state.edu) {
      state.edu.popularitas = clamp((state.edu.popularitas ?? 50) - 5, 0, 100);
    }
    const friends = (state.npcs || []).filter((n) => n.alive && n.group === 'friends');
    for (const f of friends) {
      f.closeness = clamp((f.closeness || 50) - 4);
    }
    bumpStat(state, 'disiplin', 2);
    bumpStat(state, 'kebahagiaan', -2);
    addLog(
      state,
      `Karena waktuku habis untuk les/belajar (${studyLoad} jam/mgg) dibanding berkumpul dengan teman (${temanHrs} jam/mgg), lingkup pertemananku menyempit dan beberapa teman mulai menjauh.`,
      { tone: 'warn', originSummary: 'Jadwal fokus les & belajar, minim jam nongkrong' }
    );
  }
  // 2. Aktif nongkrong / ekskul -> lingkup pertemanan tumbuh & hangat
  else if (temanHrs >= 7 || ekskulHrs >= 5) {
    mode = 'expanded';
    if (isStudent && state.edu) {
      state.edu.popularitas = clamp((state.edu.popularitas ?? 50) + 4, 0, 100);
    }
    const friends = (state.npcs || []).filter((n) => n.alive && n.group === 'friends');
    friends.forEach((f, idx) => {
      f.closeness = clamp((f.closeness || 50) + 3);
      if (temanHrs >= 7 && idx < 2) markNpcContact(state, f);
    });

    const friendCap = temanHrs >= 12 ? 6 : 4;
    if (friends.length < friendCap && rng.chance(0.42)) {
      newFriend = makeOrganicFriend(state, rng);
      newFriend.inRelasi = false;
      if (!Array.isArray(state.modalQueue)) state.modalQueue = [];
      const alreadyQueued = state.modalQueue.some((m) => m?.type === 'friend_request' && m?.candidate?.name === newFriend.name);
      if (!alreadyQueued) {
        const ctxLabel = isStudent
          ? (state.edu?.institusi?.name || state.edu?.jenjangAktif || 'lingkungan sekolah')
          : 'lingkungan pergaulanmu';
        state.modalQueue.push({
          type: 'friend_request',
          candidate: newFriend,
          contextLabel: ctxLabel,
          title: 'Ajakan Berteman Baru',
          closable: true
        });
      }
      addLog(
        state,
        `Saat aktif bergaul (${temanHrs + ekskulHrs} jam/mgg), aku berkenalan dengan ${newFriend.name} (${newFriend.role}) yang mengajakku berteman.`,
        { tone: 'good', originSummary: 'Aktif bersosialisasi di Jadwal Mingguan' }
      );
    }

    // Nongkrong berlebihan sambil abai belajar saat masih sekolah
    if (isStudent && temanHrs >= 16 && ((ws.belajar_mandiri || 0) + (ws.les || 0)) <= 4) {
      bumpStat(state, 'disiplin', -3);
      bumpStat(state, 'repSekolah', -3);
      addHabitSignal(state, 'boros', 1);
      addLog(
        state,
        `Terlalu sering nongkrong (${temanHrs} jam/mgg) sambil mengabaikan belajar membuat kedisiplinan dan reputasi sekolahku menurun.`,
        { tone: 'warn', originSummary: 'Jam nongkrong terlalu dominan dibanding belajar' }
      );
    }
  }

  // 3. Feedback jam keluarga ke kehangatan rumah
  if (kelHrs >= 10) {
    const household = (state.npcs || []).filter((n) => n.alive && ['parents', 'siblings', 'partner', 'children'].includes(n.group));
    for (const h of household) {
      h.closeness = clamp((h.closeness || 50) + 3);
      markNpcContact(state, h);
    }
    addHabitSignal(state, 'berbakti', 1);
  } else if (kelHrs <= 2) {
    const parents = (state.npcs || []).filter((n) => n.alive && n.group === 'parents');
    for (const p of parents) p.closeness = clamp((p.closeness || 50) - 4);
    bumpStat(state, 'repKeluarga', -3);
    addHabitSignal(state, 'cuek', 1);
  }

  return { mode, newFriend };
}

export function resolvePendingDealsOnReportCard(state, reportAvg) {
  ensureSystemicState(state);
  const deals = state.char.activeDeals || [];
  if (!deals.length) return [];

  const resolved = [];
  const remaining = [];

  for (const deal of deals) {
    if (deal.type !== 'rapor_target') {
      remaining.push(deal);
      continue;
    }
    const npc = (state.npcs || []).find((n) => n.id === deal.npcId && n.alive);
    const parentName = npc?.name || deal.npcName || 'Orang tua';

    if (reportAvg >= (deal.targetScore || 85)) {
      const reward = Math.max(0, Math.round(Number(deal.rewardCash) || 0));
      if (reward > 0 && state.finance) {
        addIncome(state, 'Pemberian Keluarga', `Bonus kesepakatan rapor dari ${parentName}`, reward);
      }
      if (npc) {
        npc.closeness = clamp((npc.closeness || 50) + 8);
        npc.respect = clamp((npc.respect ?? 60) + 8);
        npc.memories?.unshift(`Menepati janji rapor ≥${deal.targetScore} (nilai ${reportAvg})`);
        markNpcContact(state, npc);
      }
      bumpStat(state, 'kebahagiaan', 6);
      bumpStat(state, 'repKeluarga', 4);
      addLog(
        state,
        `Janji ditepati! Karena nilai raporku mencapai ${reportAvg} (target ≥${deal.targetScore}), ${parentName} memberiku bonus ${rp(reward)}.`,
        { tone: 'good', originSummary: 'Kesepakatan target rapor dengan orang tua' }
      );
      resolved.push({ deal, won: true, reward });
    } else {
      if (npc) {
        npc.closeness = clamp((npc.closeness || 50) - 4);
        npc.memories?.unshift(`Belum memenuhi target rapor ≥${deal.targetScore} (nilai ${reportAvg})`);
      }
      bumpStat(state, 'stres', 4);
      addLog(
        state,
        `Nilai raporku (${reportAvg}) belum mencapai target kesepakatan ≥${deal.targetScore} dengan ${parentName}. Bonus gagal didapat dan aku diingatkan agar lebih giat.`,
        { tone: 'warn', originSummary: 'Kesepakatan target rapor belum tercapai' }
      );
      resolved.push({ deal, won: false, reward: 0 });
    }
  }

  state.char.activeDeals = remaining;
  return resolved;
}

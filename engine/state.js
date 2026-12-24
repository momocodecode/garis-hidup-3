import { CITIES, STRATA, RELIGIONS, BALI_CASTES, getCity, getEraInfo, eraCost } from '../data/eras.js?v=v13';
import {
  pickRandomName, pickGivenName, pickNameProfile, getNameNickname, NPC_TRAITS, PARENTING_STYLES, PARENT_JOBS,
  SKIN_TONES, HAIR_COLORS, HAIR_STYLES
} from '../data/names.js?v=v13';
import { SeededRNG, clamp } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { DEFAULT_IQ_MIN, DEFAULT_IQ_MAX } from './quiz-assist.js?v=v13';
import { ensureCausalState, grantTrait } from './causal-engine.js?v=v13';

const TALENT_KEYS = ['logika', 'bahasa', 'seni', 'musik', 'olahraga', 'sosial', 'keterampilan'];

export function createAvatar(rng, gender, opts = {}) {
  const skin = opts.skin || rng.pick(SKIN_TONES).id;
  const hairColor = opts.hairColor || (rng.chance(0.8) ? 'hitam' : rng.pick(HAIR_COLORS.slice(0, 3)).id);
  const hairStyle = opts.hairStyle || (gender === 'P' ? rng.pick(['lurus', 'ikal', 'panjang']) : rng.pick(['cepak', 'lurus', 'ikal']));
  const headgear = opts.headgear || 'none';
  return {
    skin,
    hairColor,
    hairStyle,
    headgear,
    glasses: Boolean(opts.glasses),
    facialHair: false,
    mole: rng.chance(0.25)
  };
}

function makeTalentGenes(rng) {
  const out = {};
  for (const k of TALENT_KEYS) out[k] = rng.int(18, 88);
  return out;
}

function inheritTalents(rng, dadGenes, momGenes) {
  const isProdigy = rng.chance(0.06);
  const talents = {};
  const prodigyKey = isProdigy ? rng.pick(TALENT_KEYS) : null;
  for (const k of TALENT_KEYS) {
    const avg = Math.round(((dadGenes[k] || 50) + (momGenes[k] || 50)) / 2);
    let pot = clamp(avg + rng.int(-24, 24), 10, 96);
    if (k === prodigyKey) pot = rng.int(90, 99);
    talents[k] = { potential: pot, skill: rng.int(2, 10), revealed: false };
  }
  return talents;
}

export function createNpc(rng, cfg) {
  const gender = cfg.gender || (rng.chance(0.5) ? 'L' : 'P');
  const year = cfg.birthYear || 1995;
  const generatedProfile = cfg.name
    ? null
    : pickNameProfile(rng, gender, year, {
      cityId: cfg.cityId || null,
      religion: cfg.religion || null,
      culture: cfg.culture || null,
      usedNames: cfg.usedNames || null,
      birthOrder: cfg.birthOrder,
      caste: cfg.caste || null,
      familySurname: cfg.familySurname || null
    });
  const finalName = cfg.name || generatedProfile.fullName;
  const finalNickname = cfg.nickname || generatedProfile?.nickname || getNameNickname(finalName, rng);
  return {
    id: cfg.id || `npc_${Math.floor(rng.next() * 1e9)}`,
    name: finalName,
    nickname: finalNickname,
    gender,
    role: cfg.role || 'Teman',
    classRole: cfg.classRole || null,
    originRegion: cfg.originRegion || cfg.cityId || null,
    culture: cfg.culture || generatedProfile?.culture || null,
    isLegacyFriend: Boolean(cfg.isLegacyFriend),
    simulatedScore: typeof cfg.simulatedScore === 'number' ? cfg.simulatedScore : null,
    group: cfg.group || 'friends',
    inRelasi: cfg.inRelasi !== undefined
      ? Boolean(cfg.inRelasi)
      : !['classmates', 'teachers', 'coworkers'].includes(cfg.group || 'friends'),
    age: cfg.age ?? 20,
    ...(cfg.birthYear != null ? { birthYear: cfg.birthYear } : {}),
    alive: true,
    causeOfDeath: null,
    job: cfg.job || 'Pelajar',
    monthlySalary: cfg.monthlySalary ?? ((cfg.age ?? 20) >= 22 && cfg.group !== 'pets' ? eraCost(rng.int(2800000, 7500000), year) : 0),
    savings: cfg.savings ?? ((cfg.age ?? 20) >= 22 && cfg.group !== 'pets' ? eraCost(rng.int(5000000, 65000000), year) : 0),
    financeShared: cfg.financeShared ?? (cfg.group === 'parents'),
    careerYears: cfg.careerYears ?? 0,
    careerLevel: cfg.careerLevel || 'Reguler',
    cityId: cfg.cityId || 'madiun',
    religion: cfg.religion || generatedProfile?.religion || 'Islam',
    strata: cfg.strata || 'menengah',
    caste: cfg.caste || generatedProfile?.caste || null,
    trait: cfg.trait || rng.pick(NPC_TRAITS),
    openMinded: cfg.openMinded ?? rng.int(25, 85),
    religiosity: cfg.religiosity ?? rng.int(25, 88),
    craziness: cfg.craziness ?? rng.int(10, 75),
    professionalism: cfg.professionalism ?? rng.int(35, 90),
    popularity: cfg.popularity ?? rng.int(25, 85),
    stress: cfg.stress ?? rng.int(15, 55),
    closeness: cfg.closeness ?? rng.int(55, 88),
    trust: cfg.trust ?? rng.int(55, 85),
    respect: cfg.respect ?? rng.int(50, 82),
    utangBudi: cfg.utangBudi ?? 0,
    reconcileScore: 0,
    abandoned: false,
    isBestFriend: false,
    isEnemy: false,
    isFamilyPet: Boolean(cfg.isFamilyPet),
    petSpecies: cfg.petSpecies || null,
    illness: null,
    illnessYears: 0,
    lastContactAge: cfg.lastContactAge ?? 0,
    dependentCount: cfg.dependentCount ?? 0,
    traitHistory: Array.isArray(cfg.traitHistory) ? cfg.traitHistory : [],
    lastTraitChangeYear: cfg.lastTraitChangeYear ?? null,
    genes: cfg.genes || makeTalentGenes(rng),
    avatar: cfg.avatar || createAvatar(rng, gender),
    memories: cfg.memories || []
  };
}

export function createNewGame(config = {}) {
  const seed = config.seed || Date.now();
  const rng = new SeededRNG(seed);

  const gender = config.gender || (rng.chance(0.5) ? 'L' : 'P');
  const birthYear = clamp(Number(config.birthYear) || rng.int(1985, 2010), 1970, 2015);
  const city = getCity(config.cityId || rng.pick(CITIES).id);
  const strataObj = STRATA.find((s) => s.id === config.strata) || rng.pick(STRATA);
  const religion = config.religion || (city.isBali ? 'Hindu' : rng.pick(['Islam', 'Islam', 'Islam', 'Kristen Protestan', 'Katolik', 'Hindu', 'Buddha']));
  const caste = city.isBali ? (config.caste || rng.pick(BALI_CASTES)) : null;
  const isRoyal = Boolean(config.isRoyal) || ((city.hasKeraton || city.isBali) && strataObj.id === 'konglomerat');
  const usedFamilyNames = new Set();
  const charNameProfile = (config.name && config.name.trim())
    ? null
    : pickNameProfile(rng, gender, birthYear, { cityId: city.id, religion, caste, usedNames: usedFamilyNames });
  const name = (config.name && config.name.trim()) ? config.name.trim() : charNameProfile.fullName;
  usedFamilyNames.add(name.toLowerCase());
  const rawParts = name.split(/\s+/).filter(Boolean);
  const rawLast = rawParts.length >= 2 ? rawParts[rawParts.length - 1] : '';
  const validManualSurname = /^[A-Za-zÀ-ÿ.'-]{2,}$/.test(rawLast) ? rawLast : null;
  let surname = charNameProfile?.surname || validManualSurname || null;
  let familyCulture = charNameProfile?.culture || (city.isBali ? 'bali' : null);

  const parenting = config.parenting || rng.pick(PARENTING_STYLES);
  const housing = config.housing || (strataObj.id === 'miskin' ? 'kontrak' : strataObj.id === 'menengah_bawah' ? rng.pick(['kontrak', 'numpang_mertua']) : 'rumah_sendiri');
  const harmony = config.harmony || rng.pick(['akur', 'akur', 'sering_ribut', 'ldr']);
  const birthCond = config.birthCond || (rng.chance(0.82) ? 'sehat' : rng.pick(['prematur', 'alergi_bawaan']));
  const mode = config.mode || 'santai';

  const dadGenes = makeTalentGenes(rng);
  const momGenes = makeTalentGenes(rng);
  const dadJobObj = rng.pick(PARENT_JOBS[strataObj.id]);
  const momWorks = !rng.chance(0.42);
  const momJobObj = momWorks ? rng.pick(PARENT_JOBS[strataObj.id]) : { title: 'Ibu Rumah Tangga', salary: 0 };
  const dadJob = dadJobObj.title;
  const momJob = momJobObj.title;
  const dadSalary = eraCost(dadJobObj.salary, birthYear);
  const momSalary = momWorks ? eraCost(momJobObj.salary, birthYear) : 0;

  const openBase = Math.max(15, 100 - city.conservative + rng.int(-20, 20));
  const relBase = clamp(city.conservative + rng.int(-15, 20), 20, 95);

  const dadNameProf = pickNameProfile(rng, 'L', birthYear - 28, {
    cityId: city.id, religion, culture: familyCulture, familySurname: surname, caste, birthOrder: rng.int(0, 2), usedNames: usedFamilyNames
  });
  if (!surname) surname = dadNameProf.surname;
  if (!familyCulture) familyCulture = dadNameProf.culture;
  const dad = createNpc(rng, {
    id: 'npc_ayah',
    name: dadNameProf.fullName,
    nickname: dadNameProf.nickname,
    culture: dadNameProf.culture,
    gender: 'L',
    role: 'Ayah',
    group: 'parents',
    age: rng.int(24, 38),
    job: dadJob,
    monthlySalary: dadSalary,
    savings: eraCost(Math.round(strataObj.parentCap * (0.9 + rng.next() * 1.4)), birthYear),
    financeShared: true,
    careerYears: rng.int(2, 12),
    careerLevel: strataObj.id === 'atas' || strataObj.id === 'konglomerat' ? 'Senior' : 'Reguler',
    cityId: city.id,
    religion,
    strata: strataObj.id,
    caste,
    openMinded: clamp(openBase + rng.int(-12, 12)),
    religiosity: clamp(relBase + rng.int(-12, 12)),
    stress: strataObj.id === 'miskin' ? rng.int(45, 72) : rng.int(20, 50),
    closeness: parenting === 'hangat' ? rng.int(75, 92) : parenting === 'cuek' ? rng.int(45, 65) : rng.int(58, 78),
    genes: dadGenes
  });

  const momNameProf = pickNameProfile(rng, 'P', birthYear - 25, {
    cityId: city.id, religion, culture: familyCulture, caste, birthOrder: rng.int(0, 2), usedNames: usedFamilyNames
  });
  const mom = createNpc(rng, {
    id: 'npc_ibu',
    name: momNameProf.fullName,
    nickname: momNameProf.nickname,
    culture: momNameProf.culture,
    gender: 'P',
    role: 'Ibu',
    group: 'parents',
    age: rng.int(22, 35),
    job: momJob,
    monthlySalary: momSalary,
    savings: eraCost(Math.round(strataObj.parentCap * (0.4 + rng.next() * 0.8)), birthYear),
    financeShared: true,
    careerYears: momWorks ? rng.int(1, 10) : 0,
    careerLevel: momWorks ? 'Reguler' : 'Rumah Tangga',
    cityId: city.id,
    religion,
    strata: strataObj.id,
    caste,
    openMinded: clamp(openBase + rng.int(-10, 15)),
    religiosity: clamp(relBase + rng.int(-10, 15)),
    stress: strataObj.id === 'miskin' ? rng.int(48, 76) : rng.int(24, 52),
    closeness: parenting === 'hangat' ? rng.int(80, 95) : parenting === 'cuek' ? rng.int(50, 70) : rng.int(65, 85),
    genes: momGenes,
    avatar: createAvatar(rng, 'P', { headgear: religion === 'Islam' && rng.chance(0.55) ? 'hijab' : 'none' })
  });

  // Acak komposisi keluarga inti & rumah tangga (bisa lengkap atau orang tua tunggal, plus nenek/kakek/om/tante)
  const npcs = [];
  const familyRoll = rng.next();
  const isSingleMom = familyRoll < 0.16;
  const isSingleDad = familyRoll >= 0.16 && familyRoll < 0.23;

  dad.inHousehold = true;
  mom.inHousehold = true;
  if (!isSingleMom) npcs.push(dad);
  if (!isSingleDad) npcs.push(mom);
  const actualDad = isSingleMom ? null : dad;
  const actualMom = isSingleDad ? null : mom;

  // Optional Kakak (0–2)
  const siblingCount = rng.chance(0.55) ? (rng.chance(0.28) ? 2 : 1) : 0;
  for (let si = 0; si < siblingCount; si++) {
    const sGender = rng.chance(0.5) ? 'L' : 'P';
    const sibProf = pickNameProfile(rng, sGender, birthYear - (3 + si * 2), {
      cityId: city.id, religion, culture: familyCulture, familySurname: surname, caste, birthOrder: si, usedNames: usedFamilyNames
    });
    npcs.push(createNpc(rng, {
      id: `npc_kakak_${si + 1}`,
      name: sibProf.fullName,
      nickname: sibProf.nickname,
      culture: sibProf.culture,
      gender: sGender,
      role: sGender === 'L' ? 'Kakak Laki-laki' : 'Kakak Perempuan',
      group: 'siblings',
      age: rng.int(2 + si * 2, 5 + si * 2),
      job: 'Anak-anak',
      inHousehold: true,
      cityId: city.id,
      religion,
      strata: strataObj.id,
      caste,
      closeness: rng.int(58, 86)
    }));
  }

  // Optional Nenek / Kakek serumah (sering di Indonesia)
  if (rng.chance(0.42)) {
    const gmProf = pickNameProfile(rng, 'P', birthYear - 54, {
      cityId: city.id, religion, culture: familyCulture, caste, birthOrder: rng.int(0, 3), usedNames: usedFamilyNames
    });
    npcs.push(createNpc(rng, {
      id: 'npc_nenek',
      name: gmProf.fullName,
      nickname: gmProf.nickname,
      culture: gmProf.culture,
      gender: 'P',
      role: 'Nenek',
      group: 'grandparents',
      age: rng.int(52, 68),
      job: 'Pensiunan / Ibu Rumah Tangga',
      monthlySalary: rng.chance(0.4) ? eraCost(1600000, birthYear) : 0,
      savings: eraCost(rng.int(12000000, 60000000), birthYear),
      inHousehold: rng.chance(0.65),
      cityId: city.id,
      religion,
      strata: strataObj.id,
      caste,
      closeness: rng.int(68, 92),
      avatar: createAvatar(rng, 'P', { headgear: religion === 'Islam' && rng.chance(0.6) ? 'hijab' : 'none' })
    }));
  }
  if (rng.chance(0.26)) {
    const gpProf = pickNameProfile(rng, 'L', birthYear - 58, {
      cityId: city.id, religion, culture: familyCulture, familySurname: surname, caste, birthOrder: rng.int(0, 2), usedNames: usedFamilyNames
    });
    npcs.push(createNpc(rng, {
      id: 'npc_kakek',
      name: gpProf.fullName,
      nickname: gpProf.nickname,
      culture: gpProf.culture,
      gender: 'L',
      role: 'Kakek',
      group: 'grandparents',
      age: rng.int(55, 72),
      job: 'Pensiunan',
      monthlySalary: rng.chance(0.45) ? eraCost(2200000, birthYear) : 0,
      savings: eraCost(rng.int(15000000, 75000000), birthYear),
      inHousehold: rng.chance(0.55),
      cityId: city.id,
      religion,
      strata: strataObj.id,
      caste,
      closeness: rng.int(64, 88),
      avatar: createAvatar(rng, 'L', { headgear: religion === 'Islam' && rng.chance(0.5) ? 'peci' : 'none' })
    }));
  }

  // Optional Om / Tante
  if (rng.chance(0.36)) {
    const omProf = pickNameProfile(rng, 'L', birthYear - 24, {
      cityId: city.id, religion, culture: familyCulture, familySurname: surname, caste, birthOrder: rng.int(1, 3), usedNames: usedFamilyNames
    });
    npcs.push(createNpc(rng, {
      id: 'npc_om',
      name: omProf.fullName,
      nickname: omProf.nickname,
      culture: omProf.culture,
      gender: 'L',
      role: 'Om',
      group: 'extended',
      age: rng.int(21, 36),
      job: rng.pick(PARENT_JOBS[strataObj.id]).title,
      inHousehold: rng.chance(0.45),
      cityId: city.id,
      religion,
      strata: strataObj.id,
      caste,
      closeness: rng.int(52, 82)
    }));
  }
  if (rng.chance(0.36)) {
    const tnProf = pickNameProfile(rng, 'P', birthYear - 22, {
      cityId: city.id, religion, culture: familyCulture, caste, birthOrder: rng.int(1, 3), usedNames: usedFamilyNames
    });
    npcs.push(createNpc(rng, {
      id: 'npc_tante',
      name: tnProf.fullName,
      nickname: tnProf.nickname,
      culture: tnProf.culture,
      gender: 'P',
      role: 'Tante',
      group: 'extended',
      age: rng.int(20, 35),
      job: rng.pick(PARENT_JOBS[strataObj.id]).title,
      inHousehold: rng.chance(0.45),
      cityId: city.id,
      religion,
      strata: strataObj.id,
      caste,
      closeness: rng.int(55, 84)
    }));
  }

  // Optional family pet
  if (rng.chance(0.38)) {
    const sp = rng.pick(['Kucing Kampung', 'Burung Kenari', 'Ikan Cupang']);
    npcs.push(createNpc(rng, {
      id: 'npc_pet_keluarga',
      name: rng.pick(['Mochi', 'Oyen', 'Ciko', 'Belang', 'Bubu']),
      gender: rng.chance(0.5) ? 'L' : 'P',
      role: sp,
      group: 'pets',
      age: rng.int(1, 3),
      job: 'Hewan Peliharaan',
      isFamilyPet: true,
      petSpecies: sp,
      closeness: rng.int(65, 88)
    }));
  }

  // Realistic BPJS / Healthcare status tied to parent job, economy, and traits
  const era = getEraInfo(birthYear);
  const ppuJobRe = /(PNS|Guru|Bank|Manajer|Direktur)/;
  const activeParentJobs = [actualDad ? dadJob : '', actualMom ? momJob : ''].filter(Boolean);
  const activeParentTraits = [actualDad?.trait, actualMom?.trait].filter(Boolean);
  let bpjsStatus = 'tidak_punya';
  if (activeParentJobs.some((j) => ppuJobRe.test(j))) {
    bpjsStatus = 'ppu';
  } else if (strataObj.id === 'atas' || strataObj.id === 'konglomerat') {
    bpjsStatus = 'mandiri_aktif';
  } else if (strataObj.id === 'menengah') {
    bpjsStatus = rng.chance(0.65) ? 'mandiri_aktif' : 'menunggak';
  } else {
    // Miskin / Menengah bawah: NOT automatically free! Depends on active parent traits
    const badTrait = activeParentTraits.some((t) => ['gengsian', 'cuek', 'pelit'].includes(t));
    bpjsStatus = !badTrait && rng.chance(0.35) ? 'pbi_aktif' : rng.chance(0.45) ? 'menunggak' : 'tidak_punya';
  }

  const orientPreset = config.orientation && config.orientation !== 'alami'
    ? config.orientation
    : (rng.chance(0.88) ? 'Heteroseksual' : rng.pick(['Gay/Lesbian', 'Biseksual', 'Aseksual']));

  const quiz = config.quizResult || null;
  const initSmarts = quiz ? clamp(quiz.smarts, 30, 96) : clamp(rng.int(45, 78) + Math.round((city.eduBonus || 0) * 0.4));
  const initIq = quiz ? clamp(quiz.iq, 80, 148) : rng.int(DEFAULT_IQ_MIN, DEFAULT_IQ_MAX);
  const initTalents = inheritTalents(rng, dadGenes, momGenes);
  if (city.talentBoost && typeof city.talentBoost === 'object') {
    if (typeof city.talentBoost.key === 'string' && initTalents[city.talentBoost.key]) {
      const val = Number(city.talentBoost.val) || 0;
      initTalents[city.talentBoost.key].potential = clamp(initTalents[city.talentBoost.key].potential + val, 15, 99);
    } else {
      for (const [tk, boost] of Object.entries(city.talentBoost)) {
        if (initTalents[tk] && typeof boost === 'number') {
          initTalents[tk].potential = clamp(initTalents[tk].potential + boost, 15, 99);
        }
      }
    }
  }
  if (quiz && quiz.talentBonusMap) {
    for (const [tk, delta] of Object.entries(quiz.talentBonusMap)) {
      if (initTalents[tk]) {
        initTalents[tk].potential = clamp(initTalents[tk].potential + Math.round(delta * 0.85), 15, 99);
        initTalents[tk].revealed = false; // Tetap kejutan!
      }
    }
  }

  const state = {
    versiData: 8,
    rngState: rng.state,
    journalCounter: 1,
    meta: {
      mode,
      timeMachineLeft: mode === 'santai' ? 3 : 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      generation: config.generation || 1
    },
    char: {
      name,
      gender,
      birthYear,
      age: 0,
      ageMonths: 0,
      alive: true,
      causeOfDeath: null,
      cityId: city.id,
      originCityId: city.id,
      country: 'Indonesia',
      abroadCity: null,
      strata: strataObj.id,
      caste,
      isRoyal,
      religion,
      religionHistory: [religion],
      kkStatus: 'tercatat', // tercatat | dicoret | mandiri
      bpjsStatus, // ppu | mandiri_aktif | pbi_aktif | menunggak | tidak_punya
      orientation: orientPreset,
      orientationRevealed: config.orientation && config.orientation !== 'alami',
      outStatus: 'tersembunyi', // tersembunyi | sebagian | penuh
      genderIdentity: gender === 'L' ? 'Laki-laki' : 'Perempuan',
      parenting,
      housing,
      harmony,
      birthCond,
      avatar: createAvatar(rng, gender, config.avatar || {}),
      stats: {
        kebahagiaan: clamp(rng.int(64, 88)),
        kesehatan: clamp((birthCond === 'prematur' ? rng.int(55, 72) : rng.int(74, 94)) + Math.round((city.healthDelta || 0) * 1.5)),
        kecerdasan: initSmarts,
        penampilan: clamp(rng.int(42, 84))
      },
      hidden: {
        disiplin: rng.int(35, 65),
        stres: 8,
        keberuntungan: rng.int(30, 75),
        empati: rng.int(40, 75),
        integritas: rng.int(55, 85),
        keimanan: clamp(relBase - rng.int(5, 20), 20, 85),
        ketenaran: 0,
        atletisme: rng.int(30, 65),
        kreativitas: rng.int(35, 72),
        kelekatan: 60
      },
      reputation: {
        keluarga: 72,
        sekolahKantor: 60,
        kampung: 62
      },
      iq: initIq,
      usedEvents: [],
      eventCooldowns: {},
      questionCooldowns: {},
      lastTwistAge: -10,
      talents: initTalents,
      traits: birthCond === 'alergi_bawaan' ? ['Alergi Bawaan'] : [],
      traitLog: [],
      decisionLog: [],
      habitScore: {
        jujur: 0, licik: 0, disiplin: 0, penunda: 0,
        hemat: 0, boros: 0, peduli: 0, cuek: 0,
        berbakti: 0, mandiri: 0, gengsian: 0, tangguh: 0
      },
      habits: { belajar: 0, olahraga: 0, ibadah: 0, hemat: 0, begadang: 0 },
      illnesses: [],
      addictions: [],
      licenses: { ktp: false, ktpYear: null, ktpMissed: false, simC: false, simCTembak: false, simA: false, paspor: false, sims: {}, simFailedYear: {} },
      livingWithParents: true,
      livingChoicePrompted: false,
      jalurPrestasi: false,
      achievements: [],
      skckClean: true,
      inPrison: 0,
      pregnant: false,
      pregnantPartnerId: null,
      birthControl: false,
      socialMedia: { active: false, platform: null, followers: 0 },
      willType: 'bagi_rata',
      willHeirId: null,
      avgHealthSum: 80,
      avgHealthCount: 1,
      lastDone: { exercise: 0, studyOrRead: 0, grooming: 0, leisure: 0, worship: 0, social: 0, healthCheck: 0 },
      ownedBooks: [],
      skills: {
        jogging: 0,
        gym: 0,
        meditation: 0,
        gardening: 0,
        martial: {},
        instruments: {},
        cooking: {},
        otherCourses: {}
      },
      languages: {
        inggris: clamp(Math.round((initTalents.bahasa?.potential || 45) * 0.14), 2, 16),
        jepang: 0,
        korea: 0,
        mandarin: 0,
        jerman_arab: 0
      },
      brainrotStreak: 0,
      brainrotReadThisYear: false,
      activeDeals: [],
      flags: []
    },
    plans: {
      pinnedIds: [],
      extraLangFocus: null,
      registrations: {},
      completedIds: []
    },
    weeklySchedule: {
      version: 2, tidur: 56, belajar_mandiri: 10, les: 0, ekskul: 5, keluarga: 7, teman: 7, ibadah: 5, olahraga: 5, hobi: 5, kursus: 0, kerja_sampingan: 0, kursusTarget: null
    },
    edu: {
      statusAktif: 'belum_sekolah',
      jenjangAktif: 'Belum Sekolah',
      ijazahTertinggi: 'Belum Ada',
      ijazahList: [],
      institusi: null,
      kelasAtauSemester: 0,
      degreeLevel: null,
      studyYear: 0,
      targetDurationYears: 0,
      studyMode: 'penuh_waktu',
      workWhileStudy: false,
      peminatanAtauJurusan: null,
      nilaiRapor: 0,
      ipk: 0,
      keaktifanPaud: 0,
      popularitas: 50,
      poinBK: 0,
      region: 'DOMESTIC',
      country: 'Indonesia',
      fundingType: 'mandiri',
      bondRule: 'none',
      bondStatus: 'none',
      bondYearsLeft: 0,
      bondTotalDisbursed: 0,
      livingAllowanceYearly: 0,
      homesick: 0,
      permitYearsUsed: 0,
      permitYearsLeft: 0,
      tuitionDiscountRatio: 0,
      entryYear: null,
      pendingAbroadGradDecision: null,
      tuitionArrears: null,
      gapYear: { aktif: false, tahunKe: 0, sisaPTN: 3, alasan: null },
      beasiswa: { aktif: false, nama: null, jenis: null, fundingType: null, cakupan: null, syaratMin: 0, peringatan: 0 },
      lesAktif: [],
      ekskulAktif: [],
      riwayatEkskul: [],
      medaliOlimpiade: [],
      kaderisasiAlumni: { aktif: false, nama: null },
      clique: null,
      classmates: [],
      teachers: [],
      yearlyFocus: null,
      classSize: null,
      cutiUsed: 0,
      usedQuizIds: [],
      prevSubjectScores: {},
      lastReportCard: null,
      reportHistory: {},
      olympiadYearResults: {},
      attitudeTracker: { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 }
    },
    career: {
      jobId: null,
      title: null,
      company: null,
      sector: null,
      cat: null,
      levelIndex: 0,
      ladder: [],
      promoRules: [],
      quizCat: 'korporat',
      salary: 0,
      years: 0,
      postS1WorkYears: 0,
      yearsInLevel: 0,
      performance: 65,
      isAsn: null,
      asnProbation: false,
      golongan: null,
      bup: 58,
      contractLeft: 0,
      isMil: null,
      isPolitik: false,
      fameAtTop: false,
      reqMotor: false,
      coworkers: [],
      partTime: null,
      sideJobYears: 0,
      certifications: [],
      blacklist: [],
      spKantor: 0,
      firedLastJob: null,
      history: [],
      businesses: [],
      retired: false,
      pension: 0
    },
    finance: {
      cash: Math.round(eraCost(strataObj.startCash * 0.15, birthYear)),
      parentBudgetYearly: Math.max(eraCost(10000000, birthYear) * strataObj.mult, ((actualDad ? dadSalary : 0) + (actualMom ? momSalary : 0)) * 12),
      vehicles: [],
      properties: [],
      goldGrams: 0,
      investments: { deposito: 0, reksadana: 0, saham: 0 },
      loans: [], // { id, label, amount, rate, isPinjol }
      debt: 0,
      lifestyle: 'sederhana',
      ledger: {},
      lastYearSummary: null,
      lastCashflow: { income: 0, expense: 0, net: 0 }
    },
    npcs,
    journal: [],
    modalQueue: [],
    delayedQueue: [],
    pendingPreTurnAnswers: [],
    snapshots: [],
    quotas: { act: {}, npc: {}, npcActionMap: {}, edu: {}, coworker: {}, pet: {}, phone: {}, babyTotal: 0, jobApply: 0, raise: 0, overtime: 0, promo: 0, freelance: 0, boss: 0, studyGame: 0, lesPractice: {}, spendAll: 0, askMoney: {}, reconcile: {} },
    favorites: ['doctor', 'pray', 'mind_body', 'accessories'],
    stage: { bg: 'kamar_bayi', anim: 'baby', partnerId: actualMom ? 'npc_ibu' : 'npc_ayah', caption: 'Kamar Bayi', collapsed: false }
  };

  // Rich first-person birth paragraph
  const rumahTxt = housing === 'kontrak' ? 'sebuah rumah kontrakan sederhana' : housing === 'numpang_mertua' ? 'rumah keluarga besar kakek-nenek' : 'rumah keluarga sendiri';
  const kakaks = npcs.filter((n) => n.group === 'siblings');
  const extFam = npcs.filter((n) => (n.group === 'grandparents' || n.group === 'extended') && n.inHousehold);
  const pet = npcs.find((n) => n.group === 'pets');
  const eraText = era.krismon ? 'di tengah suasana krisis ekonomi' : era.covid ? 'di masa pandemi saat semua orang memakai masker' : '';

  const parentIntro = (actualDad && actualMom)
    ? `Ayahku ${actualDad.name} (${actualDad.age} th) bekerja sebagai ${actualDad.job} (${dadSalary ? `Rp ${dadSalary.toLocaleString('id-ID')}/bln` : 'tidak tetap'}), sementara ibuku ${actualMom.name} (${actualMom.age} th) adalah ${actualMom.job}${momSalary ? ` (Rp ${momSalary.toLocaleString('id-ID')}/bln)` : ''}.`
    : actualMom
      ? `Aku dibesarkan oleh orang tua tunggal: ibuku ${actualMom.name} (${actualMom.age} th) yang bekerja sebagai ${actualMom.job}${momSalary ? ` (Rp ${momSalary.toLocaleString('id-ID')}/bln)` : ''}.`
      : `Aku dibesarkan oleh orang tua tunggal: ayahku ${actualDad.name} (${actualDad.age} th) yang bekerja sebagai ${actualDad.job} (${dadSalary ? `Rp ${dadSalary.toLocaleString('id-ID')}/bln` : 'tidak tetap'}).`;

  ensureCausalState(state);
  if (initIq >= 115) {
    grantTrait(state, 'cerdas_nalar', { reason: `Hasil tes nalar awal menunjukkan IQ ${initIq}.`, silent: true });
  }

  addLog(state,
    `Aku lahir sebagai ${gender === 'L' ? 'bayi laki-laki' : 'bayi perempuan'} bernama ${name} pada tahun ${birthYear} di ${city.name}, ${city.region}${eraText ? ' ' + eraText : ''}. ` +
    `${parentIntro} ` +
    `Kami tinggal di ${rumahTxt} dengan latar keluarga ${strataObj.label.toLowerCase()} beragama ${religion}${caste ? ` berkasta ${caste}` : ''}.` +
    (city.summary ? ` ${city.summary}` : '') +
    (kakaks.length ? ` Di rumah sudah ada ${kakaks.map((k) => `${k.role.toLowerCase()}ku ${k.name} (${k.age} th)`).join(' dan ')}.` : ' Aku lahir sebagai anak pertama di keluarga ini.') +
    (extFam.length ? ` Di rumah yang sama juga tinggal ${extFam.map((e) => `${e.role} ${e.name}`).join(', ')}.` : '') +
    (pet ? ` Seekor ${pet.petSpecies.toLowerCase()} bernama ${pet.name} juga ikut menghuni teras rumah.` : ''),
    { tone: 'good' }
  );

  if (initIq >= 115) {
    addLog(state, `Hasil tes awal mencatat IQ ${initIq}. Waktu ujian dan petunjuk logika akan lebih bersahabat bagiku.`, { tone: 'good' });
  }
  if (birthCond === 'prematur') {
    addLog(state, 'Aku lahir sedikit prematur sehingga dokter menyarankan perawatan ekstra di bulan-bulan pertama.', { tone: 'warn' });
  } else if (birthCond === 'alergi_bawaan') {
    addLog(state, 'Sejak baru lahir kulitku tampak sensitif; dokter menduga aku punya alergi bawaan.', { tone: 'warn' });
  }

  state.finance.ledger[String(birthYear)] = {
    year: birthYear,
    openingBalance: state.finance.cash,
    totalIn: 0,
    totalOut: 0,
    closingBalance: state.finance.cash,
    debtAdded: 0,
    entries: []
  };
  return state;
}

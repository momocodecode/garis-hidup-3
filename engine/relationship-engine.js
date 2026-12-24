import {
  COMPLIMENTS, COMPLIMENTS_PARENTS, CHAT_TOPICS_CHILD, CHAT_TOPICS_TEEN, CHAT_TOPICS_GENERAL,
  INSULTS, INSULTS_PARENTS, GIFT_CATALOG, SPEND_TIME_CHILD, SPEND_TIME_PARENTS, SPEND_TIME_ADULT,
  MOVIE_GENRES, PARENT_DEALS, SPY_DISCOVERIES
} from '../data/relationships-data.js?v=v13';
import { getEraInfo, eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import {
  currentYear, getQuotaCount, bumpQuota, applyStatDelta, evaluateRestu,
  getParents, buildParentRefusal, isGoodPersonality, canParentsSupport,
  checkRepeatInteractionAnger, isBothAdults, isValidDatingPair, isInPrison, applyPrisonConsequences,
  reconcileSharedNpcs
} from './rules.js?v=v13';
import { createNpc } from './state.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';
import { addIncome, spendMoney, withdrawFromBank } from './finance-engine.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';
import { ensureSystemicState, markNpcContact } from './systemic-logic.js?v=v13';
import { isCharacterAbroad, isInAbroadCollege } from './abroad-engine.js?v=v13';

export const FAMILY_GROUPS = new Set([
  'parents', 'step_parents', 'siblings', 'step_siblings',
  'grandparents', 'extended', 'in_laws', 'children',
  'step_children', 'grandchildren', 'nieces'
]);

const NON_DATABLE_GROUPS = new Set([
  ...FAMILY_GROUPS, 'teachers', 'pets', 'late'
]);

export function findAnyNpcById(state, npcId) {
  if (!state || !npcId) return null;
  return state.npcs?.find((n) => n && n.id === npcId)
    || state.edu?.classmates?.find((n) => n && n.id === npcId)
    || state.edu?.teachers?.find((n) => n && n.id === npcId)
    || state.career?.coworkers?.find((n) => n && n.id === npcId)
    || null;
}

export function isNpcInRelasi(state, npcId) {
  return Boolean(npcId && state?.npcs?.some((n) => n && n.id === npcId));
}

export function canAskOutNpc(state, npc) {
  if (!state || !npc || npc.alive === false) return false;
  if (NON_DATABLE_GROUPS.has(npc.group)) return false;
  if (state.npcs?.some((n) => n.group === 'partner' && n.alive)) return false;
  if (npc.group === 'partner' || npc.isEnemy) return false;
  if (state.edu?.teachers?.some((t) => t.id === npc.id)) return false;
  return isValidDatingPair(state, npc);
}

export function resolveFriendRequest(state, candidate, accepted) {
  if (!state || !candidate) return { ok: false, msg: 'Ajakan berteman tidak valid.' };
  if (!Array.isArray(state.npcs)) state.npcs = [];
  if (!accepted) {
    applyStatDelta(state, { kebahagiaan: -1 });
    addLog(state, `Aku menolak halus ajakan berteman dari ${candidate.name}.`);
    return { ok: true, accepted: false, msg: `Kamu menolak ajakan berteman dari ${candidate.name}.` };
  }
  candidate.group = 'friends';
  candidate.inRelasi = true;
  candidate.alive = true;
  candidate.lastContactAge = state.char?.age || 0;
  if (!state.npcs.some((n) => n.id === candidate.id)) {
    state.npcs.push(candidate);
  }
  reconcileSharedNpcs(state);
  applyStatDelta(state, { kebahagiaan: 5 });
  addLog(state, `Aku menerima ajakan berteman dari ${candidate.name} (${candidate.role}). Kini ia masuk daftar Relasi!`, { tone: 'good' });
  return { ok: true, accepted: true, msg: `${candidate.name} resmi menjadi temanmu!` };
}

export function isSameLocationWithNpc(state, npc) {
  if (!state || !npc) return false;
  if (isCharacterAbroad(state)) {
    const activeAbroadLoc = String(state.char.abroadCity || state.char.country || '').trim().toLowerCase();
    const npcLoc = String(npc.cityId || '').trim().toLowerCase();
    if (activeAbroadLoc && npcLoc && (npcLoc === activeAbroadLoc || npcLoc === String(state.char.country || '').trim().toLowerCase())) {
      return true;
    }
    if (isInAbroadCollege(state)) {
      const inCurrentClass = (state.edu?.classmates || []).some((c) => c.id === npc.id)
        || (state.edu?.teachers || []).some((t) => t.id === npc.id);
      if (inCurrentClass) return true;
    }
    return false;
  }
  return npc.cityId === state.char.cityId;
}

function npcCard(npc, title, body, opts = {}) {
  return {
    title,
    body,
    ribbonTone: opts.ribbonTone || 'mint',
    ico: opts.ico || 'chat',
    barLabel: opts.barLabel || `Hubungan ${npc.name.split(' ')[0]}`,
    barValue: opts.barValue !== undefined ? opts.barValue : npc.closeness
  };
}

export function performBabyOrToddlerAction(state, actionId, targetParentId = null) {
  const rng = getRng(state);
  const parents = getParents(state);
  const parent = parents.find((p) => p.id === targetParentId) || parents[0];
  if (!parent) {
    return {
      ok: false,
      msg: 'Tidak ada orang tua di rumah.',
      resultCard: { title: 'Tidak Tersedia', ribbonTone: 'red', ico: 'warn', body: 'Tidak ada orang tua di rumah.' }
    };
  }

  const labelMap = {
    cry_milk: 'Menangis minta susu', crawl: 'Merangkak', hug: 'Minta digendong',
    babble: 'Berceloteh', blocks: 'Main balok', nap: 'Tidur siang',
    play_yard: 'Main di teras', ask_why: 'Bertanya terus', story_book: 'Minta dongeng',
    tidy_toys: 'Bereskan mainan', tantrum_snack: 'Minta jajan', draw_paper: 'Menggambar'
  };
  const actLbl = labelMap[actionId] || 'Interaksi ini';

  // Bagian 2.2: Mengulang interaksi yang sama ke orang yang sama di tahun yang sama -> marah (-10)
  const angryRes = checkRepeatInteractionAnger(state, parent, `baby_${actionId}`, actLbl);
  if (angryRes) {
    setStage(state, state.char.age < 3 ? 'kamar_bayi' : 'rumah_pagi', 'insult', `${parent.name} Marah`, parent.id);
    return angryRes;
  }

  if ((state.quotas.babyTotal || 0) >= 5) {
    return {
      ok: false,
      msg: `${parent.name} sudah kelelahan menemanimu bermain tahun ini.`,
      resultCard: npcCard(parent, `${parent.name} Sedang Lelah`, `"Nanti lagi ya nak, ${parent.role.toLowerCase()} istirahat dulu sebentar."`, { ribbonTone: 'amber', ico: 'moon' })
    };
  }
  state.quotas.babyTotal = (state.quotas.babyTotal || 0) + 1;

  const isStressed = parent.stress >= 68;
  const isWarm = state.char.parenting === 'hangat' || parent.trait === 'hangat' || parent.trait === 'suportif';
  const isStrict = state.char.parenting === 'keras' || parent.trait === 'keras kepala' || parent.trait === 'emosional';
  const isCuek = state.char.parenting === 'cuek';

  setStage(state, state.char.age < 3 ? 'kamar_bayi' : 'rumah_pagi', 'baby', `Bersama ${parent.name}`, parent.id);

  let reactionTitle = `Reaksi ${parent.name}`;
  let reactionBody = '';
  let reactionTone = 'mint';

  const narratives = {
    cry_milk: () => {
      if (isStressed || isStrict) {
        parent.stress = clamp(parent.stress + 6);
        applyStatDelta(state, { kebahagiaan: 1, kelekatan: -1 });
        reactionBody = `${parent.name} tampak kelelahan dan menghela napas sebelum membuatkanku sebotol susu hangat.`;
        reactionTone = 'amber';
        addLog(state, `Aku menangis kencang meminta susu. ${reactionBody}`, { tone: 'warn' });
      } else {
        parent.stress = clamp(parent.stress + 3);
        parent.closeness = clamp(parent.closeness + 3);
        applyStatDelta(state, { kebahagiaan: 5, kesehatan: 2, kelekatan: 4 });
        reactionBody = `"Sini sayang, sudah lapar ya." ${parent.name} segera menggendong dan menyusuiku dengan lembut.`;
        addLog(state, `Begitu aku menangis lapar, ${parent.name} segera menggendongku dengan lembut dan menyusuiku.`, { tone: 'good' });
      }
    },
    crawl: () => {
      applyStatDelta(state, { kecerdasan: 2, kesehatan: 2, atletisme: 3 });
      parent.closeness = clamp(parent.closeness + 2);
      reactionBody = `${parent.name} bertepuk tangan menyemangatiku merangkak mengelilingi tikar ruang tamu.`;
      addLog(state, `Aku merangkak mengelilingi tikar ruang tamu sementara ${parent.name} mengawasiku dengan bangga.`, { tone: 'good' });
    },
    hug: () => {
      if (isCuek && isStressed) {
        applyStatDelta(state, { kebahagiaan: -2, kelekatan: -2 });
        reactionTitle = `${parent.name} Sedang Sibuk`;
        reactionBody = `"Sebentar ya, lagi repot." ${parent.name} hanya menepuk pundakku sebentar lalu kembali sibuk.`;
        reactionTone = 'red';
        addLog(state, `Aku minta digendong, tetapi ${parent.name} sedang sibuk dan menolaknya pelan.`, { tone: 'warn' });
      } else {
        parent.closeness = clamp(parent.closeness + 4);
        parent.stress = clamp(parent.stress - 3);
        applyStatDelta(state, { kebahagiaan: 6, kelekatan: 5 });
        reactionBody = `${parent.name} langsung mengangkatku ke pelukannya sambil tersenyum hangat.`;
        addLog(state, `${parent.name} mengangkatku ke pelukannya. Rasa hangat itu membuatku tenang.`, { tone: 'good' });
      }
    },
    babble: () => {
      parent.stress = clamp(parent.stress - 5);
      parent.closeness = clamp(parent.closeness + 4);
      applyStatDelta(state, { kebahagiaan: 5, kecerdasan: 2 });
      reactionBody = `Lelah di wajah ${parent.name} seketika mencair ikut tertawa mendengar celotehanku.`;
      addLog(state, `Aku tertawa cekikikan ke arah ${parent.name}. Ia ikut tertawa gembira bersamaku.`, { tone: 'good' });
    },
    blocks: () => {
      applyStatDelta(state, { kecerdasan: 3, kebahagiaan: 4 });
      if (state.char.talents.logika) state.char.talents.logika.skill = clamp(state.char.talents.logika.skill + 2);
      reactionBody = `${parent.name} ikut menumpuk balok warna-warni bersamaku dan tertawa saat menaranya roboh.`;
      addLog(state, `Aku menyusun balok warna-warni bersama ${parent.name} di atas tikar.`);
    },
    nap: () => {
      parent.stress = clamp(parent.stress - 6);
      applyStatDelta(state, { kesehatan: 4, stres: -4 });
      reactionBody = `${parent.name} menyelimutiku pelan dan tampak lega akhirnya bisa ikut beristirahat siang.`;
      addLog(state, `Aku tertidur pulas sepanjang siang, memberi waktu bagi ${parent.name} untuk ikut beristirahat.`);
    },
    play_yard: () => {
      applyStatDelta(state, { kebahagiaan: 6, kesehatan: 3, atletisme: 3 });
      reactionBody = `${parent.name} tersenyum mengawasiku dari kursi teras saat aku mengejar kupu-kupu.`;
      addLog(state, `Aku berlarian kecil di teras rumah sementara ${parent.name} mengawasi dari dekat.`);
    },
    ask_why: () => {
      if (isStrict || isStressed) {
        applyStatDelta(state, { kecerdasan: 1, kebahagiaan: -2 });
        parent.stress = clamp(parent.stress + 4);
        reactionTitle = `${parent.name} Kurang Sabar`;
        reactionBody = `"Sudah ah, jangan tanya terus, ${parent.role.toLowerCase()} lagi pusing." ${parent.name} memintaku main sendiri dulu.`;
        reactionTone = 'red';
        addLog(state, `Aku bertanya "kenapa?" berkali-kali hingga ${parent.name} memintaku diam dulu.`, { tone: 'warn' });
      } else {
        applyStatDelta(state, { kecerdasan: 4, kebahagiaan: 4 });
        parent.closeness = clamp(parent.closeness + 3);
        reactionBody = `Dengan sabar ${parent.name} menjawab rasa penasaranku satu per satu sambil tersenyum.`;
        addLog(state, `Aku menghujani ${parent.name} dengan pertanyaan "kenapa?" dan ia menjawab semuanya dengan sabar.`, { tone: 'good' });
      }
    },
    story_book: () => {
      applyStatDelta(state, { kecerdasan: 4, kebahagiaan: 5, kelekatan: 4 });
      if (state.char.talents.bahasa) state.char.talents.bahasa.skill = clamp(state.char.talents.bahasa.skill + 3);
      parent.closeness = clamp(parent.closeness + 4);
      reactionBody = `${parent.name} membacakanku dongeng Kancil dengan suara karakter yang lucu-lucu.`;
      addLog(state, `${parent.name} membacakanku dongeng sebelum tidur dengan penuh semangat.`, { tone: 'good' });
    },
    tidy_toys: () => {
      applyStatDelta(state, { disiplin: 4, repKeluarga: 3 });
      parent.stress = clamp(parent.stress - 4);
      parent.closeness = clamp(parent.closeness + 4);
      reactionBody = `"Wah, pintar sekali mau bantu bereskan mainan!" ${parent.name} memujiku sambil mengelus kepalaku.`;
      addLog(state, `Aku membantu merapikan mainan ke keranjang. ${parent.name} memujiku bangga.`, { tone: 'good' });
    },
    tantrum_snack: () => {
      if (isWarm && rng.chance(0.6)) {
        applyStatDelta(state, { kebahagiaan: 5, disiplin: -2 });
        reactionBody = `"Iya deh, beli satu saja ya." ${parent.name} akhirnya menuruti rengekanku.`;
        addLog(state, `Aku merajuk minta jajan dan ${parent.name} akhirnya menuruti keinginanku.`);
      } else {
        parent.stress = clamp(parent.stress + 5);
        applyStatDelta(state, { kebahagiaan: -4, disiplin: 2 });
        reactionTitle = `${parent.name} Menolak`;
        reactionBody = `"Tidak boleh jajan sembarangan ya, makan di rumah saja." ${parent.name} menolak tegas rengekanku.`;
        reactionTone = 'red';
        addLog(state, `Aku merajuk minta jajan, tetapi ${parent.name} tegas menolak.`, { tone: 'warn' });
      }
    },
    draw_paper: () => {
      applyStatDelta(state, { kebahagiaan: 5, kecerdasan: 2 });
      if (state.char.talents.seni) {
        state.char.talents.seni.skill = clamp(state.char.talents.seni.skill + 3);
        if (state.char.talents.seni.potential >= 70) state.char.talents.seni.revealed = true;
      }
      reactionBody = `"Bagus sekali gambar gunungnya!" ${parent.name} menempel hasil gambarku di dinding kamar.`;
      addLog(state, `Aku menggambar gunung dan rumah di kertas; ${parent.name} memujinya antusias.`, { tone: 'good' });
    }
  };

  const otherParent = parents.find((p) => p.id !== parent.id) || null;
  if (narratives[actionId]) narratives[actionId]();

  if (actionId === 'cry_milk' || actionId === 'tantrum_snack') {
    if (otherParent) otherParent.stress = clamp(otherParent.stress + 4);
  } else if (actionId === 'hug' || actionId === 'story_book') {
    parent.trust = clamp((parent.trust ?? 60) + 3);
    if (otherParent && state.char.harmony === 'akur') otherParent.closeness = clamp(otherParent.closeness + 2);
  } else if (actionId === 'babble' || actionId === 'tidy_toys' || actionId === 'nap') {
    parent.memories.unshift(`Momen manis masa kecil (${currentYear(state)})`);
    if (otherParent) {
      otherParent.closeness = clamp(otherParent.closeness + 3);
      otherParent.stress = clamp(otherParent.stress - 3);
    }
  }

  markNpcContact(state, parent);
  if (otherParent && state.char.harmony === 'akur') markNpcContact(state, otherParent);
  markActivityDone(state, 'leisure');
  return {
    ok: reactionTone !== 'red',
    msg: reactionBody,
    resultCard: npcCard(parent, reactionTitle, reactionBody, { ribbonTone: reactionTone, ico: 'baby' })
  };
}

export function performUniversalRelAction(state, npcId, actionType, payload = {}) {
  const npc = findAnyNpcById(state, npcId);
  if (!npc || !npc.alive) return { ok: false, msg: 'Karakter tidak ditemukan.' };

  if (isInPrison(state) && ['movie', 'gift', 'spy'].includes(actionType)) {
    const msg = 'Aktivitas ini tidak tersedia selama menjalani masa tahanan.';
    return { ok: false, msg, resultCard: npcCard(npc, 'Sedang di Tahanan', msg, { ribbonTone: 'amber', ico: 'lock' }) };
  }
  const actLabels = {
    compliment: 'Memuji', chat: 'Mengobrol', gift: 'Memberi hadiah',
    spend_time: 'Menghabiskan waktu', movie: 'Mengajak nonton bioskop',
    spy: 'Mengintip diam-diam', insult: 'Menyindir', assault: 'Menyerang'
  };
  const age = state.char.age || 0;
  const ageReqs = { chat: 3, spend_time: 3, compliment: 4, insult: 6, movie: 6, gift: 8, assault: 8, spy: 9 };
  if (ageReqs[actionType] && age < ageReqs[actionType]) {
    const msg = `Interaksi "${actLabels[actionType] || actionType}" baru terbuka mulai usia ${ageReqs[actionType]} tahun.`;
    return { ok: false, msg, resultCard: npcCard(npc, 'Belum Cukup Umur', msg, { ribbonTone: 'amber', ico: 'lock' }) };
  }

  const angryRes = checkRepeatInteractionAnger(state, npc, `u_${actionType}`, actLabels[actionType] || actionType);
  if (angryRes) {
    setStage(state, 'rumah_pagi', 'insult', `${npc.name} Marah`, npc.id);
    return angryRes;
  }

  const rng = getRng(state);
  const year = currentYear(state);
  const isParent = npc.group === 'parents';
  const sameLoc = isSameLocationWithNpc(state, npc);
  setStage(state, !sameLoc ? 'alun_alun' : 'rumah_pagi', actionType, `${npc.name}`, npc.id);

  if (actionType !== 'spy') markNpcContact(state, npc);

  if (actionType === 'compliment') {
    const word = isParent ? rng.pick(COMPLIMENTS_PARENTS) : rng.pick(COMPLIMENTS);
    if (npc.closeness < 25 && rng.chance(0.55)) {
      const body = `${npc.name} melirik sinis dan berkata, "Jangan basa-basi deh." Pujianmu diabaikan.`;
      addLog(state, `Aku memuji ${npc.name} bahwa ${word}, tetapi ia mengabaikanku dengan sinis.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, `${npc.name} Mengabaikanmu`, body, { ribbonTone: 'red', ico: 'chat' }) };
    }
    npc.closeness = clamp(npc.closeness + rng.int(5, 9));
    npc.respect = clamp((npc.respect ?? 60) + 2);
    const mutual = rng.chance(0.5);
    if (mutual) applyStatDelta(state, { kebahagiaan: 7 });
    if (isParent) addHabitSignal(state, 'berbakti', 1);
    const body = mutual
      ? `${npc.name} tersenyum lebar: "Makasih banyak ya${isParent ? ' nak' : ''}! Kamu juga bikin bangga kok."`
      : `${npc.name} tampak senang mendengar pujianmu bahwa ${word}.`;
    addLog(state, `Aku memuji ${npc.name} bahwa ${word}.${mutual ? ' Ia tersenyum lebar dan balik memujiku!' : ' Ia tampak senang.'}`, { tone: 'good' });
    markActivityDone(state, 'social');
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Tersenyum`, body, { ribbonTone: 'mint', ico: 'spark' }) };
  }

  if (actionType === 'chat') {
    const topic = age < 12 ? rng.pick(CHAT_TOPICS_CHILD) : age < 18 ? rng.pick(CHAT_TOPICS_TEEN) : rng.pick(CHAT_TOPICS_GENERAL);
    const far = !isSameLocationWithNpc(state, npc);
    const channel = !far ? 'mengobrol langsung' : year < 1995 ? 'menelepon lewat wartel' : year < 2010 ? 'berbalas SMS' : 'video call';
    const clash = (npc.trait === 'keras kepala' || npc.closeness < 30) && rng.chance(0.28);
    if (clash) {
      npc.closeness = clamp(npc.closeness - 4);
      applyStatDelta(state, { stres: 3 });
      const body = `Saat membahas ${topic}, ${npc.name} menyahut ketus dan obrolan sempat memanas karena beda pendapat.`;
      addLog(state, `Aku dan ${npc.name} ${channel} soal ${topic}, tetapi obrolan sempat memanas.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Obrolan Memanas', body, { ribbonTone: 'red', ico: 'chat' }) };
    }
    npc.closeness = clamp(npc.closeness + rng.int(4, 8));
    npc.trust = clamp((npc.trust ?? 60) + 2);
    applyStatDelta(state, { kebahagiaan: 4 });
    const body = `${npc.name} antusias ${channel} bersamamu membahas ${topic}. Suasananya akrab dan hangat.`;
    addLog(state, `Aku dan ${npc.name} ${channel} membahas ${topic}. Suasananya akrab dan hangat.`, { tone: 'good' });
    markActivityDone(state, 'social');
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Obrolan Akrab', body, { ribbonTone: 'mint', ico: 'chat' }) };
  }

  if (actionType === 'gift') {
    const gift = GIFT_CATALOG.find((g) => g.id === payload.giftId) || GIFT_CATALOG[0];
    const cost = eraCost(gift.cost, year);
    const spGift = spendMoney(state, 'Gaya Hidup', `Hadiah ${gift.name} untuk ${npc.name}`, cost, { mandatory: false });
    if (!spGift.ok) {
      if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:u_gift`];
      return { ok: false, msg: spGift.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', spGift.msg, { ribbonTone: 'red', ico: 'warn' }) };
    }
    if (gift.tier === 'zonk' || (npc.closeness < 20 && rng.chance(0.5))) {
      npc.closeness = clamp(npc.closeness - 14);
      npc.memories.unshift(`Diberi kado buruk (${gift.name}) tahun ${year}`);
      const body = `"Maksudmu apa kasih ${gift.name}?" ${npc.name} langsung cemberut dan tersinggung!`;
      addLog(state, `Aku memberi ${gift.name} kepada ${npc.name}. Dia langsung tersinggung!`, { tone: 'bad' });
      return { ok: false, msg: body, resultCard: npcCard(npc, `${npc.name} Tersinggung!`, body, { ribbonTone: 'red', ico: 'gift' }) };
    }
    npc.closeness = clamp(npc.closeness + gift.bonus);
    npc.trust = clamp((npc.trust ?? 60) + 4);
    npc.memories.unshift(`Menerima ${gift.name} tahun ${year}`);
    applyStatDelta(state, { kebahagiaan: 5, repKeluarga: isParent ? 4 : 0 });
    if (isParent) addHabitSignal(state, 'berbakti', 1);
    const body = `"Wah, makasih banyak ya!" ${npc.name} menerima ${gift.name} (${rp(cost)}) dengan penuh suka cita.`;
    addLog(state, `Aku membelikan ${gift.name} (${rp(cost)}) untuk ${npc.name}. Dia menerimanya dengan gembira.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Menyukai Hadiahmu`, body, { ribbonTone: 'mint', ico: 'gift' }) };
  }

  if (actionType === 'spend_time') {
    const far = !isSameLocationWithNpc(state, npc);
    if (far) {
      const ticket = eraCost(650000, year);
      const spTik = spendMoney(state, 'Gaya Hidup', `Ongkos kunjungan/mudik menemui ${npc.name}`, ticket, { mandatory: false });
      if (!spTik.ok) {
        if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:u_spend_time`];
        return { ok: false, msg: spTik.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', spTik.msg, { ribbonTone: 'red', ico: 'warn' }) };
      }
    }
    if (npc.closeness < 18 && rng.chance(0.6)) {
      const body = `"Maaf, aku lagi nggak mood ketemu sekarang." ${npc.name} menolak ajakanmu.`;
      addLog(state, `Aku mengajak ${npc.name} menghabiskan waktu bersama, tetapi ia menolak.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, `${npc.name} Menolak`, body, { ribbonTone: 'red', ico: 'people' }) };
    }
    const act = isParent
      ? (age < 11 ? rng.pick(SPEND_TIME_CHILD) : rng.pick(SPEND_TIME_PARENTS))
      : (age < 13 ? rng.pick(SPEND_TIME_CHILD) : rng.pick(SPEND_TIME_ADULT));
    npc.closeness = clamp(npc.closeness + rng.int(7, 13));
    npc.stress = clamp((npc.stress ?? 30) - 5);
    applyStatDelta(state, { kebahagiaan: 6, stres: -4, repKeluarga: isParent ? 3 : 0 });
    if (isParent) addHabitSignal(state, 'berbakti', 1);
    const body = `${npc.name} tampak sangat gembira ${far ? 'dikunjungi olehmu' : 'menghabiskan waktu bersamamu'} dengan ${act}.`;
    addLog(state, `${far ? 'Aku pulang kampung mengunjungi' : 'Aku menghabiskan waktu bersama'} ${npc.name} dengan ${act}.`, { tone: 'good' });
    markActivityDone(state, 'social'); markActivityDone(state, 'leisure');
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Waktu Berkualitas', body, { ribbonTone: 'mint', ico: 'people' }) };
  }

  if (actionType === 'movie') {
    if (!isSameLocationWithNpc(state, npc)) {
      if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:u_movie`];
      const msg = `${npc.name} tinggal di luar kota sehingga belum bisa diajak nonton langsung.`;
      return { ok: false, msg, resultCard: npcCard(npc, 'Beda Kota', msg, { ribbonTone: 'amber', ico: 'map' }) };
    }
    const genre = MOVIE_GENRES.find((g) => g.id === payload.genreId) || MOVIE_GENRES[0];
    const venue = year < 1992 ? 'Layar Tancap / Bioskop Lokal' : year < 2006 ? 'Bioskop 21' : 'Bioskop XXI / CGV';
    const ticketCost = eraCost(110000, year);
    if (npc.closeness < 20 && rng.chance(0.55)) {
      const body = `${npc.name} menolak ajakanmu menonton di ${venue} karena masih kesal padamu.`;
      addLog(state, `Aku mengajak ${npc.name} nonton ${genre.name} di ${venue}, tetapi ditolak.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Ajakan Ditolak', body, { ribbonTone: 'red', ico: 'star' }) };
    }
    let paidByParent = false;
    if (age < 17 && isParent) {
      const sup = canParentsSupport(state, ticketCost);
      if (sup.ok && npc.closeness >= 40) {
        paidByParent = true;
      } else {
        const sp = spendMoney(state, 'Gaya Hidup', `Tiket ${venue} bersama ${npc.name}`, ticketCost, { mandatory: false });
        if (!sp.ok) {
          if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:u_movie`];
          return { ok: false, msg: `Orang tua sedang berhemat dan kas pribadimu belum cukup (${rp(ticketCost)}).`, resultCard: npcCard(npc, 'Belum Bisa Nonton', `Orang tua sedang berhemat dan kas pribadimu belum cukup (${rp(ticketCost)}).`, { ribbonTone: 'red', ico: 'cash' }) };
        }
      }
    } else {
      const sp = spendMoney(state, 'Gaya Hidup', `Tiket ${venue} & popcorn bersama ${npc.name}`, ticketCost, { mandatory: false });
      if (!sp.ok) {
        if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:u_movie`];
        return { ok: false, msg: sp.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', sp.msg, { ribbonTone: 'red', ico: 'warn' }) };
      }
    }
    const bonus = genre.baseBonus + (genre.id === 'horor' && rng.chance(0.3) ? -3 : rng.int(0, 4));
    npc.closeness = clamp(npc.closeness + bonus);
    npc.stress = clamp((npc.stress ?? 30) - 6);
    npc.memories.unshift(`Nonton ${genre.name} di ${venue} (${year})`);
    applyStatDelta(state, { kebahagiaan: 8, stres: -6 });
    const payTxt = paidByParent ? ' (ditraktir orang tua)' : ` (${rp(ticketCost)})`;
    const body = `Kamu dan ${npc.name} menonton film ${genre.name} di ${venue}${payTxt}. Sepanjang jalan pulang kalian asyik membahas adegannya!`;
    addLog(state, `Aku mengajak ${npc.name} nonton ${genre.name} di ${venue}${payTxt}. Suasana jadi hangat dan seru.`, { tone: 'good' });
    markActivityDone(state, 'social'); markActivityDone(state, 'leisure');
    return { ok: true, msg: body, resultCard: npcCard(npc, `Seru di ${venue}!`, body, { ribbonTone: 'mint', ico: 'star' }) };
  }

  if (actionType === 'spy') {
    const iqBoost = ((state.char.iq || 90) - 90) * 0.004;
    const stealthChance = clamp(Math.round((0.52 + (state.char.stats.kecerdasan - 50) * 0.005 + iqBoost) * 100), 22, 88) / 100;
    if (rng.chance(stealthChance)) {
      const prevShared = Boolean(npc.financeShared);
      npc.financeShared = true;
      const secret = rng.pick(SPY_DISCOVERIES);
      const finTxt = !prevShared
        ? ` Kamu juga mengintip catatan tabungan (${rp(npc.savings || 0)}) & penghasilannya—kini terbuka di tab Profil NPC.`
        : '';
      const body = `Tanpa ketahuan, kamu memperhatikan kebiasaan ${npc.name}. Ternyata ia ${secret} (Sifat: ${npc.trait}, Stres: ${npc.stress ?? 30}%).${finTxt}`;
      addLog(state, `Aku diam-diam memperhatikan ${npc.name} dan tahu ia ${secret}.`, { tone: 'twist' });
      return {
        ok: true,
        msg: body,
        resultCard: npcCard(npc, 'Info Rahasia Terungkap', body, { ribbonTone: 'cyan', ico: 'search', barLabel: 'Kepercayaan', barValue: npc.trust ?? 60 })
      };
    }
    // Ketahuan!
    npc.closeness = clamp(npc.closeness - 10);
    npc.trust = clamp((npc.trust ?? 60) - 15);
    npc.memories.unshift(`Kepergok mengintip/kepo diam-diam (${year})`);
    applyStatDelta(state, { stres: 5, repKeluarga: isParent ? -5 : 0 });
    addHabitSignal(state, 'licik', 1);
    const body = `"Lho, kamu ngapain ngintip-ngintip?!" ${npc.name} memergokimu secara langsung. Kepercayaannya merosot tajam (−15)!`;
    addLog(state, `Aku kepergok sedang kepo/mengintip urusan pribadi ${npc.name}! Kepercayaannya menurun drastis.`, { tone: 'bad', originSummary: 'Kepergok mengintip privasi orang terdekat' });
    return {
      ok: false,
      msg: body,
      resultCard: npcCard(npc, 'Ketahuan Mengintip!', body, { ribbonTone: 'red', ico: 'alert', barLabel: 'Kepercayaan', barValue: npc.trust })
    };
  }

  if (actionType === 'insult') {
    const ins = isParent ? rng.pick(INSULTS_PARENTS) : rng.pick(INSULTS);
    npc.closeness = clamp(npc.closeness - rng.int(14, 24));
    npc.respect = clamp((npc.respect ?? 60) - 10);
    npc.memories.unshift(`Dibantah/disindir "${ins}" tahun ${year}`);
    applyStatDelta(state, { stres: 4, repKeluarga: isParent ? -6 : 0 });
    if (isParent) addHabitSignal(state, 'cuek', 1);
    const body = isParent
      ? `Raut wajah ${npc.name} langsung kecewa mendengar bantahan kasarmu ("${ins}"). "Jaga sopan santunmu sama orang tua!"`
      : `Raut muka ${npc.name} langsung mengeras mendengar sindiranmu ("${ins}"). "Jaga omonganmu!"`;
    addLog(state, `Aku ${isParent ? 'membantah kasar' : 'menyindir'} ${npc.name}: "${ins}". Hubungan kami memburuk.`, { tone: 'bad' });
    if (npc.closeness <= 5 && npc.group === 'friends') npc.isEnemy = true;
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Murka`, body, { ribbonTone: 'red', ico: 'bolt' }) };
  }

  if (actionType === 'assault') {
    const educatorRoles = new Set(['Guru', 'Wali Kelas', 'Guru BK', 'Dosen Pembimbing', 'Kaprodi', 'Academic Advisor', 'Department Chair', 'Homeroom Teacher', 'Counselor']);
    if (educatorRoles.has(npc.role)) {
      if (state.edu?.jenjangAktif === 'SD/MI') {
        state.edu.poinBK = clamp((state.edu.poinBK || 0) + 45, 0, 100);
        applyStatDelta(state, { repKeluarga: -12, repSekolah: -18, stres: 10 });
        getParents(state).forEach((p) => {
          p.closeness = clamp((p.closeness ?? 60) - 10);
          p.stress = clamp((p.stress ?? 30) + 12);
          p.memories = p.memories || [];
          p.memories.unshift(`Dipanggil ke sekolah karena tindakan agresif terhadap ${npc.name} (${year})`);
        });
        const body = `Karena masih jenjang SD, pihak sekolah tidak menjatuhkan Drop Out, melainkan memberi SP Keras, +45 Poin BK, dan memanggil orang tuaku menghadap terkait insiden dengan ${npc.name}.`;
        addLog(state, body, { tone: 'bad' });
        return { ok: true, msg: body, resultCard: npcCard(npc, 'SP Keras & Panggilan Ortu', body, { ribbonTone: 'red', ico: 'alert' }) };
      }
      state.edu.statusAktif = 'drop_out';
      const body = `Menyerang ${npc.name} langsung membuatmu dijatuhi sanksi Drop Out mutlak dari instansi pendidikan!`;
      addLog(state, `Aku menyerang ${npc.name} di lingkungan pendidikan! Aku langsung di-DO.`, { tone: 'bad' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Langsung Drop Out!', body, { ribbonTone: 'red', ico: 'alert' }) };
    }
    const move = payload.move || 'Pukul';
    const target = payload.target || 'Bahu';
    npc.closeness = 0;
    npc.trust = 0;
    if (npc.group === 'friends') npc.isEnemy = true;
    const retal = rng.chance(0.5);
    if (retal) applyStatDelta(state, { kesehatan: -rng.int(8, 20) });
    const police = age >= 15 && rng.chance(0.45);
    if (police) {
      applyPrisonConsequences(state, 1, 'dilaporkan polisi atas penyerangan');
      setStage(state, 'penjara', 'crime', 'Dilaporkan Polisi');
      const body = `${npc.name} langsung melaporkanku ke polisi atas serangan (${move.toLowerCase()} ke ${target.toLowerCase()}). Aku ditahan 1 tahun dan SKCK kotor!`;
      addLog(state, body, { tone: 'bad' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Dilaporkan ke Polisi!', body, { ribbonTone: 'red', ico: 'alert' }) };
    }
    const body = `Kamu melayangkan ${move.toLowerCase()} ke ${target.toLowerCase()} ${npc.name}.${retal ? ` ${npc.name} membalas seranganku hingga aku ikut memar.` : ` ${npc.name} mundur dengan tatapan penuh amarah.`}`;
    addLog(state, body, { tone: 'bad' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Pertikaian Fisik', body, { ribbonTone: 'red', ico: 'fire' }) };
  }

  return { ok: false, msg: 'Aksi tidak dikenal.' };
}

export function performRoleRelAction(state, npcId, actionType, payload = {}) {
  const npc = findAnyNpcById(state, npcId);
  if (!npc || !npc.alive) return { ok: false, msg: 'Karakter tidak ditemukan.' };

  const rng = getRng(state);
  const year = currentYear(state);

  // Bagian 2.2: Interaksi romantis & intim HANYA jika KEDUA karakter >= 18 tahun!
  if (isInPrison(state) && ['wedding', 'elope', 'propose', 'make_love', 'recruit', 'pet_treat', 'pet_bathe', 'pet_vet', 'pet_release'].includes(actionType)) {
    const body = 'Aksi ini tidak bisa dilakukan saat menjalani masa tahanan.';
    return { ok: false, msg: body, resultCard: npcCard(npc, 'Sedang di Tahanan', body, { ribbonTone: 'amber', ico: 'lock' }) };
  }
  const adultOnlyRomanticActions = ['make_love', 'propose', 'wedding', 'elope', 'minta_restu'];
  if (adultOnlyRomanticActions.includes(actionType) && !isBothAdults(state, npc)) {
    const body = 'Interaksi romantis dewasa dan intim hanya tersedia jika kedua karakter berusia 18 tahun ke atas.';
    return { ok: false, msg: body, resultCard: npcCard(npc, 'Belum Memenuhi Syarat Usia', body, { ribbonTone: 'amber', ico: 'lock' }) };
  }
  if (actionType === 'ask_out') {
    if (NON_DATABLE_GROUPS.has(npc.group) || state.edu?.teachers?.some((t) => t.id === npc.id)) {
      const body = 'Tidak bisa mengajak pacaran keluarga, pengajar, atau hewan peliharaan.';
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Tidak Diizinkan', body, { ribbonTone: 'amber', ico: 'lock' }) };
    }
    if (!isValidDatingPair(state, npc)) {
      const body = (state.char.age || 0) < 18
        ? 'Di usia remaja (13–17 th), pacaran sekolah hanya bisa dengan sebaya usia 13–17 tahun (selisih maksimal 2 tahun).'
        : 'Orang dewasa (18+ th) hanya dapat berpacaran dengan sesama usia 18 tahun ke atas.';
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Usia Tidak Sesuai', body, { ribbonTone: 'amber', ico: 'lock' }) };
    }
  }

  const roleLabels = {
    add_friend: 'Mengajak berteman', ask_money: 'Meminta uang', give_money: 'Mengirim uang',
    deal: 'Mengajukan kesepakatan', recruit: 'Mengajak kerja sama / rekrut',
    reconcile_kk: 'Membujuk rekonsiliasi KK', ask_out: 'Mengajak berpacaran',
    minta_restu: 'Meminta restu keluarga', make_love: 'Mengajak berhubungan intim',
    propose: 'Melamar', wedding: 'Merencanakan pernikahan', elope: 'Mengajak nikah siri',
    break_up: 'Mengakhiri hubungan', divorce: 'Menggugat cerai',
    best_friend: 'Mengajak jadi sahabat', demote_best_friend: 'Menurunkan dari sahabat',
    unfriend: 'Memutus pertemanan',
    pet_treat: 'Memberi camilan', pet_bathe: 'Memandikan', pet_vet: 'Ke dokter hewan', pet_release: 'Melepaskan'
  };

  const roleAgeReqs = { ask_money: 7, deal: 10, give_money: 12, recruit: 15 };
  if (roleAgeReqs[actionType] && (state.char.age || 0) < roleAgeReqs[actionType]) {
    const msg = `Interaksi "${roleLabels[actionType] || actionType}" baru terbuka mulai usia ${roleAgeReqs[actionType]} tahun.`;
    return { ok: false, msg, resultCard: npcCard(npc, 'Belum Cukup Umur', msg, { ribbonTone: 'amber', ico: 'lock' }) };
  }

  // Bagian 2.2: Mengulang interaksi yang sama ke orang yang sama di tahun yang sama -> marah (-10)
  const skipRepeatFor = ['pet_treat', 'pet_bathe', 'pet_vet', 'pet_release', 'break_up', 'divorce', 'unfriend', 'demote_best_friend'];
  if (!skipRepeatFor.includes(actionType)) {
    const angryRes = checkRepeatInteractionAnger(state, npc, `r_${actionType}`, roleLabels[actionType] || actionType);
    if (angryRes) return angryRes;
  }

  markNpcContact(state, npc);

  if (actionType === 'add_friend') {
    if (state.npcs.some((n) => n.id === npc.id)) {
      return { ok: false, msg: `${npc.name} sudah ada di daftar Relasimu.`, resultCard: npcCard(npc, 'Sudah Terhubung', `${npc.name} sudah resmi masuk di Tab Relasi.`, { ribbonTone: 'amber', ico: 'people' }) };
    }
    if (FAMILY_GROUPS.has(npc.group) || npc.group === 'pets' || npc.group === 'teachers' || state.edu?.teachers?.some((t) => t.id === npc.id)) {
      return { ok: false, msg: 'Aksi ini hanya untuk kenalan, teman sekelas, atau rekan kantor.' };
    }
    const isCoworker = Boolean(state.career?.coworkers?.some((x) => x.id === npc.id));
    const tr = String(npc.trait || '').toLowerCase();
    const warmTraits = ['hangat', 'suportif', 'humoris', 'penyayang', 'sabar', 'ceria', 'ramah'];
    const coldTraits = ['sombong', 'cuek', 'keras kepala', 'pelit', 'posesif', 'judes', 'sinis'];
    const traitBonus = warmTraits.some((t) => tr.includes(t)) ? 0.22 : (coldTraits.some((t) => tr.includes(t)) ? -0.22 : 0);
    const closeBase = Number(npc.closeness ?? 40);
    const acceptChance = clamp((28 + (closeBase - 25) * 1.35 + traitBonus * 100), 10, 96) / 100;
    const minClosenessHard = coldTraits.some((t) => tr.includes(t)) ? 40 : 25;

    if (closeBase >= minClosenessHard && (payload.forceAccept || rng.chance(acceptChance))) {
      npc.group = 'friends';
      npc.inRelasi = true;
      npc.lastContactAge = state.char.age || 0;
      if (isCoworker && !npc.role?.includes('Teman')) npc.role = 'Teman Kantor';
      npc.cityId = npc.cityId || state.char.cityId;
      npc.religion = npc.religion || state.char.religion;
      state.npcs.push(npc);
      reconcileSharedNpcs(state);
      npc.closeness = clamp((npc.closeness ?? 40) + 8);
      applyStatDelta(state, { kebahagiaan: 4 });
      const body = `"Boleh banget! Yuk main bareng lagi kapan-kapan." ${npc.name} menyambut hangat ajakan bertemanmu dan kini resmi masuk ke Tab Relasi.`;
      addLog(state, `Aku dan ${npc.name} resmi berteman akrab (masuk ke Tab Relasi).`, { tone: 'good' });
      return { ok: true, accepted: true, msg: body, resultCard: npcCard(npc, 'Teman Baru!', body, { ribbonTone: 'mint', ico: 'people' }) };
    }
    npc.closeness = clamp((npc.closeness ?? 40) - 4);
    applyStatDelta(state, { kebahagiaan: -3 });
    const body = closeBase < minClosenessHard
      ? `"Kita baru kenal sebatas rutinitas aja, belum terlalu akrab." ${npc.name} belum mau berteman dekat dulu.`
      : `"Hmm, maaf ya, aku lagi sibuk dan lebih nyaman kenal seperlunya dulu." ${npc.name} menolak ajakan bertemanmu.`;
    addLog(state, `${npc.name} menolak halus ajakan bertemanku.`, { tone: 'warn' });
    return { ok: false, accepted: false, msg: body, resultCard: npcCard(npc, `${npc.name} Menolak`, body, { ribbonTone: 'red', ico: 'people' }) };
  }

  if (actionType === 'ask_money') {
    if (state.char.kkStatus === 'dicoret' && npc.group === 'parents') {
      const rsn = 'Statusmu masih dicoret dari KK sehingga orang tua menolak memberimu uang.';
      return { ok: false, msg: rsn, resultCard: npcCard(npc, `${npc.name} Menolak`, rsn, { ribbonTone: 'red', ico: 'warn' }) };
    }
    if (npc.group === 'parents') {
      if (!state.quotas.askMoney) state.quotas.askMoney = {};
      const totalAsk = state.quotas.askMoney.parentsTotal || 0;
      if (totalAsk >= 2) {
        const rsnCap = 'Kamu sudah meminta uang/barang ke orang tua 2× tahun ini. Coba lagi tahun depan.';
        return { ok: false, msg: rsnCap, resultCard: npcCard(npc, 'Kuota Habis', rsnCap, { ribbonTone: 'amber', ico: 'cash' }) };
      }
      state.quotas.askMoney.parentsTotal = totalAsk + 1;
    }
    const refuse = npc.trait === 'pelit' || npc.closeness < 40 || (state.char.strata === 'miskin' && rng.chance(0.5));
    if (refuse) {
      npc.respect = clamp((npc.respect ?? 60) - 4);
      const rsnM = `"Maaf ya, uang sedang pas-pasan dan belum bisa ngasih dulu." ${npc.name} menolak permintaan uangmu.`;
      addLog(state, `Aku meminta uang kepada ${npc.name}, tetapi ia menolak.`, { tone: 'warn' });
      return {
        ok: false,
        msg: rsnM,
        resultCard: npcCard(npc, `${npc.name} Menolak`, rsnM, { ribbonTone: 'red', ico: 'cash' })
      };
    }
    const amt = eraCost(state.char.age < 15 ? 75000 : 350000, year);
    addIncome(state, 'Pemberian Keluarga', `Pemberian dari ${npc.name}`, amt);
    npc.utangBudi = clamp((npc.utangBudi ?? 0) + 5);
    const body = `"Ini pakai seperlunya ya, jangan lupa ditabung." ${npc.name} memberimu ${rp(amt)}.`;
    addLog(state, `${npc.name} memberiku uang sebesar ${rp(amt)}.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, `Menerima ${rp(amt)}`, body, { ribbonTone: 'mint', ico: 'cash' }) };
  }

  if (actionType === 'give_money') {
    const rawAmt = Number(payload.amount);
    const amt = Number.isFinite(rawAmt) && rawAmt > 0 ? Math.round(rawAmt) : eraCost(500000, year);
    const spSend = spendMoney(state, 'Lainnya', `Kirim uang ke ${npc.name}`, amt, { mandatory: false });
    if (!spSend.ok) {
      if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_give_money`];
      return { ok: false, msg: spSend.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', spSend.msg, { ribbonTone: 'red', ico: 'warn' }) };
    }
    const tierBoost = amt >= eraCost(2000000, year) ? 18 : amt >= eraCost(750000, year) ? 13 : amt >= eraCost(250000, year) ? 9 : 6;
    npc.closeness = clamp(npc.closeness + tierBoost);
    npc.respect = clamp((npc.respect ?? 60) + Math.round(tierBoost * 0.6));
    npc.stress = clamp((npc.stress ?? 30) - Math.min(14, tierBoost));
    npc.savings = (npc.savings || 0) + amt;
    applyStatDelta(state, { repKeluarga: npc.group === 'parents' ? 6 : 2, kebahagiaan: 5 });
    if (npc.group === 'parents') addHabitSignal(state, 'berbakti', 2);
    const body = npc.group === 'parents'
      ? `"Alhamdulillah, terima kasih banyak nak. Semoga rezekimu makin lancar." ${npc.name} tampak terharu menerima ${rp(amt)}.`
      : `"Wah, makasih banyak ya!" ${npc.name} sangat menghargai bantuan uang ${rp(amt)} darimu.`;
    addLog(state, `Aku memberikan uang ${rp(amt)} kepada ${npc.name}.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Terharu`, body, { ribbonTone: 'mint', ico: 'cash' }) };
  }

  if (actionType === 'deal') {
    ensureSystemicState(state);
    const dealId = payload.dealId || (npc.group === 'parents' && state.char.age < 18 ? 'bantu_rumah' : 'kerja_sama_lain');
    const dealDef = PARENT_DEALS.find((d) => d.id === dealId) || PARENT_DEALS[PARENT_DEALS.length - 1];
    const isParent = npc.group === 'parents';

    if (dealId === 'rapor_target') {
      const isStudent = state.edu?.statusAktif === 'aktif_sekolah';
      if (!isStudent) {
        if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_deal`];
        const msg = 'Kesepakatan target rapor hanya berlaku saat masih bersekolah.';
        return { ok: false, msg, resultCard: npcCard(npc, 'Tidak Berlaku', msg, { ribbonTone: 'amber', ico: 'warn' }) };
      }
      if ((state.char.activeDeals || []).some((d) => d.type === 'rapor_target')) {
        if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_deal`];
        const msg = 'Kamu sudah punya kesepakatan target rapor aktif tahun ini.';
        return { ok: false, msg, resultCard: npcCard(npc, 'Sudah Ada Janji', msg, { ribbonTone: 'amber', ico: 'warn' }) };
      }
      if (npc.closeness < 30) {
        const msg = `"Buktikan dulu sikapmu baik di rumah baru bikin janji." ${npc.name} belum mau membuat kesepakatan.`;
        return { ok: false, msg, resultCard: npcCard(npc, 'Kesepakatan Ditolak', msg, { ribbonTone: 'red', ico: 'warn' }) };
      }
      const rewardCash = eraCost(state.char.age < 14 ? 250000 : 600000, year);
      state.char.activeDeals.push({
        type: 'rapor_target',
        npcId: npc.id,
        npcName: npc.name,
        targetScore: 85,
        rewardCash,
        createdAge: state.char.age
      });
      npc.closeness = clamp(npc.closeness + 4);
      npc.respect = clamp((npc.respect ?? 60) + 4);
      const body = `"Oke deal! Kalau rapormu tahun ini minimal 85, ${npc.role.toLowerCase()} kasih bonus ${rp(rewardCash)}!"`;
      addLog(state, `Aku membuat kesepakatan dengan ${npc.name}: jika rata-rata raporku ≥ 85, aku dapat bonus ${rp(rewardCash)}.`, { tone: 'good', originSummary: 'Kesepakatan target rapor diaktifkan' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Kesepakatan Tercapai!', body, { ribbonTone: 'mint', ico: 'star' }) };
    }

    if (dealId === 'bantu_rumah') {
      const okChance = clamp(Math.round((0.55 + (npc.closeness - 40) * 0.008) * 100), 25, 92) / 100;
      if (!rng.chance(okChance)) {
        const body = `"Bantu rumah itu kewajiban anak, bukan transaksi ya." ${npc.name} tersenyum tegas menolak negosiasimu.`;
        addLog(state, `Aku menawar bantu beres rumah demi uang jajan ke ${npc.name}, tetapi ditolak halus.`, { tone: 'warn' });
        return { ok: false, msg: body, resultCard: npcCard(npc, 'Nego Ditolak', body, { ribbonTone: 'amber', ico: 'chat' }) };
      }
      const reward = eraCost(120000, year);
      addIncome(state, 'Pemberian Keluarga', `Upah bantu rumah dari ${npc.name}`, reward);
      npc.closeness = clamp(npc.closeness + 7);
      npc.stress = clamp((npc.stress ?? 30) - 6);
      applyStatDelta(state, { disiplin: 3, stres: 2 });
      addHabitSignal(state, 'mandiri', 1);
      const body = `"Bagus! Kalau rajin bantu cuci piring dan sapu halaman, ini uang jajan tambahannya ${rp(reward)}."`;
      addLog(state, `Aku sepakat membantu pekerjaan rumah ${npc.name} dan menerima tambahan uang jajan ${rp(reward)}.`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Deal Disetujui!', body, { ribbonTone: 'mint', ico: 'cash' }) };
    }

    if (dealId === 'izin_main') {
      const ok = npc.closeness >= 50 && (state.char.parenting !== 'keras' || rng.chance(0.45));
      if (!ok) {
        applyStatDelta(state, { stres: 3 });
        const body = `"Belum boleh pulang malam dulu ya, bahaya di luar." ${npc.name} tidak melonggarkan jam malam.`;
        addLog(state, `Aku mencoba nego izin main akhir pekan ke ${npc.name}, tetapi belum diizinkan.`, { tone: 'warn' });
        return { ok: false, msg: body, resultCard: npcCard(npc, 'Belum Diizinkan', body, { ribbonTone: 'red', ico: 'lock' }) };
      }
      npc.trust = clamp((npc.trust ?? 60) + 5);
      applyStatDelta(state, { kebahagiaan: 8, stres: -8 });
      const body = `"Boleh main akhir pekan asal tetap kabari dan jaga diri ya." Kamu merasa jauh lebih lega!`;
      addLog(state, `${npc.name} melonggarkan izin bermain akhir pekan setelah aku berjanji menjaga kepercayaan.`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Izin Disetujui!', body, { ribbonTone: 'mint', ico: 'spark' }) };
    }

    if (dealId === 'patungan_rumah') {
      const amt = eraCost(600000, year);
      const sp = spendMoney(state, 'Lainnya', `Patungan biaya rumah bersama ${npc.name}`, amt, { mandatory: false });
      if (!sp.ok) {
        if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_deal`];
        return { ok: false, msg: sp.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', sp.msg, { ribbonTone: 'red', ico: 'warn' }) };
      }
      npc.closeness = clamp(npc.closeness + 12);
      npc.respect = clamp((npc.respect ?? 60) + 12);
      npc.stress = clamp((npc.stress ?? 30) - 10);
      applyStatDelta(state, { repKeluarga: 8, kebahagiaan: 6 });
      addHabitSignal(state, 'berbakti', 2);
      const body = `"Terima kasih nak, sangat meringankan tagihan rumah bulan ini." ${npc.name} merasa sangat dihargai.`;
      addLog(state, `Aku ikut patungan biaya listrik & belanja rumah (${rp(amt)}) bersama ${npc.name}.`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Keluarga Makin Guyub', body, { ribbonTone: 'mint', ico: 'home' }) };
    }

    if (dealId === 'modal_usaha') {
      const reqAmt = eraCost(3500000, year);
      const sup = isParent ? canParentsSupport(state, reqAmt) : { ok: (npc.savings || 0) >= reqAmt };
      const ok = sup.ok && npc.closeness >= 60 && (npc.trust ?? 50) >= 60 && npc.trait !== 'pelit';
      if (!ok) {
        const body = `"Maaf, dana keluarga sedang belum longgar atau butuh bukti kesiapan dulu." ${npc.name} menolak pinjaman modal.`;
        addLog(state, `Aku mengajukan patungan modal usaha ke ${npc.name}, tetapi belum disetujui.`, { tone: 'warn' });
        return { ok: false, msg: body, resultCard: npcCard(npc, 'Modal Belum Disetujui', body, { ribbonTone: 'red', ico: 'cash' }) };
      }
      addIncome(state, 'Pemberian Keluarga', `Dukungan modal keluarga dari ${npc.name}`, reqAmt);
      npc.utangBudi = clamp((npc.utangBudi ?? 0) + 18);
      npc.savings = Math.max(0, (npc.savings || 0) - reqAmt);
      const body = `"Ini ${rp(reqAmt)} buat tambahan modalmu. Kelola baik-baik ya, jangan sampai sia-sia."`;
      addLog(state, `${npc.name} menyetujui dukungan modal keluarga sebesar ${rp(reqAmt)} berkat kepercayaan yang tinggi.`, { tone: 'good', originSummary: 'Kepercayaan tinggi membuka dukungan modal keluarga' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Modal Disetujui!', body, { ribbonTone: 'mint', ico: 'cash' }) };
    }

    // Default deal (kerja_sama_lain)
    if (npc.closeness < 35) {
      const body = `${npc.name} merasa belum cukup akrab untuk membuat kesepakatan bersama.`;
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Belum Sepakat', body, { ribbonTone: 'amber', ico: 'chat' }) };
    }
    npc.closeness = clamp(npc.closeness + 6);
    npc.trust = clamp((npc.trust ?? 60) + 6);
    applyStatDelta(state, { kebahagiaan: 4 });
    const body = `Kamu dan ${npc.name} sepakat (${dealDef.title}) untuk saling bantu dan menjaga kabar.`;
    addLog(state, `Aku membuat kesepakatan saling bantu dengan ${npc.name}. Hubungan kami makin solid.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Kesepakatan Solid', body, { ribbonTone: 'mint', ico: 'rel' }) };
  }

  if (actionType === 'recruit') {
    const businesses = state.career?.businesses || [];
    const targetBiz = businesses.find((b) => !(b.helpers || []).some((h) => h.id === npc.id) && (b.helpers?.length || 0) < 3);

    if (targetBiz) {
      if (npc.closeness < 55 || (npc.trust ?? 50) < 50) {
        const body = `"Aku belum yakin bisa ikut bantu usahamu sekarang." ${npc.name} menolak tawaran bergabung ke ${targetBiz.name}.`;
        addLog(state, `Aku mengajak ${npc.name} ikut membantu ${targetBiz.name}, tetapi ia menolak.`, { tone: 'warn' });
        return { ok: false, msg: body, resultCard: npcCard(npc, 'Rekrut Ditolak', body, { ribbonTone: 'red', ico: 'shop' }) };
      }
      if (!Array.isArray(targetBiz.helpers)) targetBiz.helpers = [];
      targetBiz.helpers.push({ id: npc.id, name: npc.name, role: npc.role });
      targetBiz.staff = (targetBiz.staff || 1) + 1;
      npc.closeness = clamp(npc.closeness + 8);
      npc.respect = clamp((npc.respect ?? 60) + 6);
      applyStatDelta(state, { kebahagiaan: 6 });
      const body = `"Siap, ayo kita besarkan bareng!" ${npc.name} resmi ikut membantu ${targetBiz.name} (+10% proyeksi laba usaha tahunan).`;
      addLog(state, `Aku merekrut ${npc.name} ikut membantu usaha ${targetBiz.name}. Omzet tahunan ikut terdorong +10%!`, { tone: 'good', originSummary: 'Rekrut relasi akrab ke usaha UMKM' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Bergabung ke Usaha!', body, { ribbonTone: 'mint', ico: 'shop' }) };
    }

    // Jika belum punya UMKM -> ajak kerja sama bazar/jualan komunitas/proyek bareng!
    if (npc.closeness < 45) {
      const body = `"Lain kali aja ya, aku masih sibuk." ${npc.name} belum mau diajak kerja sama bazar/proyek bareng.`;
      addLog(state, `Aku mengajak ${npc.name} patungan proyek/bazar kecil bersama, tetapi ia menolak.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Ajakan Ditolak', body, { ribbonTone: 'amber', ico: 'briefcase' }) };
    }
    const earn = eraCost(state.char.age < 18 ? 220000 : 520000, year);
    addIncome(state, 'Gaji', `Hasil bazar / proyek bareng ${npc.name}`, earn);
    npc.closeness = clamp(npc.closeness + 7);
    npc.trust = clamp((npc.trust ?? 60) + 5);
    applyStatDelta(state, { disiplin: 3, kebahagiaan: 5, stres: 3 });
    addHabitSignal(state, 'mandiri', 1);
    const body = `Kerja sama jualan bazar & proyek kecil bareng ${npc.name} berjalan laris! Bagian keuntunganmu: ${rp(earn)}.`;
    addLog(state, `Aku mengajak ${npc.name} kerja sama bazar/proyek kecil dan meraih bagi hasil ${rp(earn)}.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Kerja Sama Laris!', body, { ribbonTone: 'mint', ico: 'briefcase' }) };
  }

  if (actionType === 'reconcile_kk') {
    npc.reconcileScore = (npc.reconcileScore || 0) + 25 + Math.round((npc.openMinded ?? 50) * 0.25);
    if (npc.reconcileScore >= 75) {
      state.char.kkStatus = 'tercatat';
      npc.closeness = clamp(npc.closeness + 25);
      applyStatDelta(state, { repKeluarga: 18, kebahagiaan: 14, stres: -10 });
      const body = `"Sudahlah, yang lalu biar berlalu. Pulanglah nak." Hati ${npc.name} luluh dan status KK-mu kembali pulih!`;
      addLog(state, `Hati ${npc.name} akhirnya luluh dan status KK-ku kembali pulih!`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Rekonsiliasi Berhasil!', body, { ribbonTone: 'mint', ico: 'rel' }) };
    }
    const body = `${npc.name} mendengarkan permintaan maafmu dengan tenang. "Beri aku waktu dulu ya, tapi aku hargai itikad baikmu."`;
    addLog(state, `Aku menemui ${npc.name} untuk meminta maaf. Sikapnya mulai sedikit melunak.`);
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Mulai Melunak', body, { ribbonTone: 'amber', ico: 'chat' }) };
  }

  if (actionType === 'ask_out') {
    const isTeen = (state.char.age || 0) < 18;
    const isCoworker = Boolean(state.career?.coworkers?.some((x) => x.id === npc.id));
    if (state.npcs.some((n) => n.group === 'partner' && n.alive)) {
      const body = 'Kamu sudah memiliki pasangan aktif saat ini.';
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Sudah Punya Pasangan', body, { ribbonTone: 'amber', ico: 'warn' }) };
    }
    if (isCoworker && (npc.professionalism ?? 50) >= 75 && (npc.closeness ?? 0) < 65 && !payload.forceAccept) {
      state.career.spKantor = Math.min(3, (state.career.spKantor || 0) + 1);
      applyStatDelta(state, { repSekolah: -12, stres: 10 });
      const body = `${npc.name} merasa tidak nyaman dan melaporkan ajakanmu ke HRD (SP ${state.career.spKantor}/3)!`;
      addLog(state, `Rayuanku ditolak mentah-mentah oleh ${npc.name} dan dilaporkan ke HRD (SP ${state.career.spKantor}/3)!`, { tone: 'bad' });
      return { ok: false, reportedHrd: true, msg: body, resultCard: npcCard(npc, `Dilaporkan HRD (SP ${state.career.spKantor})!`, body, { ribbonTone: 'red', ico: 'warn' }) };
    }
    const minReq = isCoworker ? 55 : 45;
    if ((npc.closeness ?? 0) >= minReq && (payload.forceAccept || rng.chance(isCoworker ? 0.68 : 0.72))) {
      if (!state.npcs.some((n) => n.id === npc.id)) state.npcs.push(npc);
      npc.group = 'partner';
      npc.inRelasi = true;
      npc.isBestFriend = false;
      npc.role = isTeen ? 'Pacar Sekolah' : 'Pacar';
      npc.cityId = npc.cityId || state.char.cityId;
      npc.religion = npc.religion || state.char.religion;
      npc.closeness = clamp((npc.closeness ?? 50) + 15);
      reconcileSharedNpcs(state);
      applyStatDelta(state, { kebahagiaan: 12 });
      const body = isTeen
        ? `"Aku juga nyaman banget ngobrol dan belajar bareng kamu. Ayo kita jadi pacar sekolah!" ${npc.name} tersenyum malu menerima ajakanmu.`
        : isCoworker
          ? `"Sebenarnya aku juga suka kerja bareng kamu. Ayo kita coba jalani bersama!" ${npc.name} menerima ajakan cinlokmu!`
          : `"Sebenarnya aku juga sudah lama punya perasaan yang sama. Ayo kita jalani bersama." ${npc.name} menerima ajakanmu!`;
      addLog(
        state,
        isTeen
          ? `Aku dan ${npc.name} resmi jadi pacar sekolah! Serunya ngobrol santai, belajar bareng, dan nonton bioskop bersama.`
          : isCoworker
            ? `Cinta lokasi (Cinlok)! Aku dan ${npc.name} resmi berpacaran dan masuk ke Tab Relasi.`
            : `Aku mengungkapkan perasaanku kepada ${npc.name} dan dia menerimaku! Kami resmi berpacaran.`,
        { tone: 'good' }
      );
      return { ok: true, accepted: true, msg: body, resultCard: npcCard(npc, isTeen ? 'Jadi Pacar Sekolah!' : (isCoworker ? 'Cinlok Berhasil!' : 'Diterima!'), body, { ribbonTone: 'mint', ico: 'rel' }) };
    }
    npc.closeness = clamp((npc.closeness ?? 50) - 10);
    applyStatDelta(state, { kebahagiaan: -6 });
    const body = isTeen
      ? `"Hehe maaf ya, kita tetap berteman sekelas dan nongkrong bareng dulu aja." ${npc.name} menolak dengan halus.`
      : isCoworker
        ? `"Maaf ya, aku lebih nyaman menjaga hubungan sebatas rekan kerja profesional." ${npc.name} menolak halus ajakanmu.`
        : `"Maaf ya, aku lebih nyaman kita berteman saja dulu." ${npc.name} menolak ajakan pacaranmu dengan halus.`;
    addLog(state, `Aku menyatakan perasaan ke ${npc.name}, tetapi dia ingin tetap berteman saja.`, { tone: 'warn' });
    return { ok: false, accepted: false, msg: body, resultCard: npcCard(npc, `${npc.name} Menolak`, body, { ribbonTone: 'red', ico: 'rel' }) };
  }

  if (actionType === 'minta_restu') {
    const res = evaluateRestu(state, npc);
    if (res.approved) {
      npc.restu = 'disetujui';
      applyStatDelta(state, { kebahagiaan: 10, repKeluarga: 6 });
      const body = `${res.reason} ${npc.name} tersenyum lega setelah bertemu keluargamu.`;
      addLog(state, `Aku mengenalkan ${npc.name} ke orang tuaku. ${res.reason}`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Restu Diberikan!', body, { ribbonTone: 'mint', ico: 'rel' }) };
    }
    npc.restu = 'ditolak';
    applyStatDelta(state, { stres: 10, kebahagiaan: -8 });
    const body = `${res.reason} ${npc.name} tampak terpukul namun berusaha tetap tegar.`;
    addLog(state, `Aku mengenalkan ${npc.name} ke rumah, namun ${res.reason.toLowerCase()}`, { tone: 'warn' });
    return { ok: false, msg: body, resultCard: npcCard(npc, 'Restu Belum Diberikan', body, { ribbonTone: 'red', ico: 'warn' }) };
  }

  if (actionType === 'make_love') {
    const isMarried = npc.role === 'Suami' || npc.role === 'Istri';
    if (!isMarried && ((npc.religiosity ?? 50) >= 62 || npc.closeness < 60) && rng.chance(0.7)) {
      npc.trust = clamp((npc.trust ?? 60) + 2);
      const body = `"Maaf, aku tidak mau berhubungan sebelum kita menikah sah. Tolong hargai prinsipku." ${npc.name} menolak ajakanmu.`;
      addLog(state, `${npc.name} menolak berhubungan intim sebelum menikah sah.`, { tone: 'warn' });
      return {
        ok: false,
        msg: body,
        resultCard: npcCard(npc, `${npc.name} Menolak`, body, { ribbonTone: 'red', ico: 'rel' })
      };
    }
    applyStatDelta(state, { kebahagiaan: 8, keimanan: isMarried ? 0 : -4 });
    npc.closeness = clamp(npc.closeness + 6);
    const sameSex = npc.gender === state.char.gender;
    const pregChance = (sameSex || state.char.sterilized) ? 0 : (state.char.birthControl ? 0.03 : 0.28);
    if (rng.chance(pregChance) && !state.char.pregnant) {
      state.char.pregnant = true;
      state.char.pregnantPartnerId = npc.id;
      const body = isMarried
        ? `${npc.name} menyambutmu dengan penuh kasih. Beberapa minggu kemudian, kabar bahagia datang: kalian menantikan buah hati!`
        : `${npc.name} menerima ajakanmu. Namun beberapa minggu kemudian, hasil tes menunjukkan kehamilan di luar pernikahan!`;
      addLog(state, isMarried
        ? 'Kabar bahagia! Pasanganku sedang mengandung buah hati kami.'
        : 'Hasil tes kehamilan menunjukkan positif di luar ikatan pernikahan!',
        { tone: isMarried ? 'good' : 'twist' });
      if (!isMarried && state.edu.statusAktif === 'aktif_sekolah') {
        state.edu.poinBK = clamp(state.edu.poinBK + 65, 0, 100);
      }
      return { ok: true, msg: body, resultCard: npcCard(npc, isMarried ? 'Kabar Bahagia!' : 'Hamil di Luar Nikah!', body, { ribbonTone: isMarried ? 'mint' : 'amber', ico: 'rel' }) };
    }
    const body = `${npc.name} menyambutmu dengan hangat. Kalian melewatkan malam yang intim dan penuh kedekatan.`;
    addLog(state, `Aku dan ${npc.name} melewatkan malam yang intim bersama.`);
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Momen Hangat', body, { ribbonTone: 'mint', ico: 'rel' }) };
  }

  if (actionType === 'propose') {
    const ringCost = eraCost(3500000, year);
    const spRing = spendMoney(state, 'Gaya Hidup', `Cincin lamaran untuk ${npc.name}`, ringCost, { mandatory: false });
    if (!spRing.ok) {
      if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_propose`];
      return { ok: false, msg: spRing.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', spRing.msg, { ribbonTone: 'red', ico: 'warn' }) };
    }
    if (npc.closeness >= 60) {
      npc.role = 'Tunangan';
      applyStatDelta(state, { kebahagiaan: 14 });
      const body = `"Iya, aku mau!" Dengan mata berkaca-kaca, ${npc.name} menerima cincin lamaranmu (${rp(ringCost)}).`;
      addLog(state, `Aku melamar ${npc.name} dengan cincin (${rp(ringCost)}) dan dia berkata "Ya"!`, { tone: 'good' });
      return { ok: true, msg: body, resultCard: npcCard(npc, 'Lamaran Diterima!', body, { ribbonTone: 'mint', ico: 'rel' }) };
    }
    applyStatDelta(state, { kebahagiaan: -10 });
    if (!Array.isArray(state.finance.possessions)) state.finance.possessions = [];
    state.finance.possessions.push({
      id: `pos_ring_${Date.now()}`,
      itemId: 'jwl_cincin_lamaran',
      name: 'Cincin Lamaran',
      category: 'perhiasan',
      ico: 'diamond',
      value: ringCost,
      condition: 100,
      prestige: 10,
      isFake: false,
      inMuseum: false,
      desc: 'Cincin lamaran yang disimpan kembali setelah lamaran ditolak.'
    });
    const body = `"Maaf, aku rasa kita masih butuh waktu lebih lama sebelum menikah." ${npc.name} menolak lamaranmu. Cincin lamaran (${rp(ringCost)}) disimpan kembali ke daftar asetmu.`;
    addLog(state, `Aku melamar ${npc.name}, tetapi dia merasa belum siap. Cincin lamaran kusimpan kembali di aset pribadi.`, { tone: 'warn' });
    return { ok: false, msg: body, resultCard: npcCard(npc, 'Lamaran Ditolak', body, { ribbonTone: 'red', ico: 'rel' }) };
  }

  if (actionType === 'wedding' || actionType === 'elope') {
    const isElope = actionType === 'elope';
    if (state.char.country === 'Indonesia' && npc.gender === state.char.gender) {
      const body = 'Pernikahan sesama jenis tidak tersedia secara hukum di Indonesia (terbuka jika beremigrasi).';
      return { ok: false, msg: body, resultCard: npcCard(npc, 'Tidak Tersedia', body, { ribbonTone: 'amber', ico: 'lock' }) };
    }
    const cost = isElope ? eraCost(2500000, year) : eraCost(28000000, year);
    const spWed = spendMoney(state, 'Gaya Hidup', isElope ? `Biaya nikah siri dengan ${npc.name}` : `Biaya pernikahan dengan ${npc.name}`, cost, { mandatory: false });
    if (!spWed.ok) {
      if (state.quotas?.npcActionMap) delete state.quotas.npcActionMap[`${npc.id}:r_${actionType}`];
      return { ok: false, msg: spWed.msg, resultCard: npcCard(npc, 'Kas Tidak Cukup', spWed.msg, { ribbonTone: 'red', ico: 'warn' }) };
    }
    npc.role = npc.gender === 'L' ? 'Suami' : 'Istri';
    state.char.kkStatus = 'mandiri';
    if (isElope) {
      applyStatDelta(state, { repKeluarga: -18, kebahagiaan: 10 });
      addLog(state, `Aku dan ${npc.name} menikah secara sederhana tanpa resepsi besar. Keluargaku murka mendengar kabar ini.`, { tone: 'twist' });
    } else {
      applyStatDelta(state, { kebahagiaan: 18, repKeluarga: 10, repKampung: 8 });
      addLog(state, `Akad dan resepsi pernikahanku dengan ${npc.name} berlangsung khidmat! Kami resmi membangun Kartu Keluarga mandiri.`, { tone: 'good' });
    }
    if (!state.npcs.some((n) => n.group === 'in_laws')) {
      state.npcs.push(createNpc(rng, {
        role: 'Ibu Mertua', group: 'in_laws', gender: 'P', age: npc.age + 26,
        birthYear: year - (npc.age + 26), cityId: npc.cityId, religion: npc.religion, closeness: isElope ? 25 : 62
      }));
    }
    const body = isElope
      ? `Kamu dan ${npc.name} resmi menikah sederhana, meski keluarga sempat keberatan.`
      : `Selamat! Kamu dan ${npc.name} resmi menjadi pasangan suami istri yang sah.`;
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Resmi Menikah!', body, { ribbonTone: 'mint', ico: 'rel' }) };
  }

  if (actionType === 'break_up' || actionType === 'divorce') {
    const wasMarried = npc.role === 'Suami' || npc.role === 'Istri';
    npc.group = 'exes';
    npc.role = wasMarried ? 'Mantan Pasangan' : 'Mantan Pacar';
    let body = '';
    if (wasMarried) {
      const cashNow = Math.max(0, Math.round(state.finance.cash || 0));
      const acc = state.finance.bankAccount;
      const bankNow = ((state.char.age || 0) >= 17 && acc?.opened && acc.type === 'reguler')
        ? Math.max(0, Math.round(acc.balance || 0))
        : 0;
      const split = Math.round((cashNow + bankNow) * 0.35);
      if (split > cashNow && bankNow > 0) {
        const pull = Math.min(bankNow, split - cashNow);
        withdrawFromBank(state, pull);
      }
      if (split > 0) spendMoney(state, 'Lainnya', `Pembagian harta gana-gini cerai (${npc.name})`, split, { mandatory: true });
      body = `"Kalau memang ini jalan terbaik, biarlah kita berpisah." Pernikahan berakhir dan pembagian harta memotong ${rp(split)}.`;
      addLog(state, `Pernikahanku dengan ${npc.name} resmi berakhir. Pembagian harta memotong ${rp(split)}.`, { tone: 'bad' });
    } else {
      body = `${npc.name} terdiam sejenak lalu mengangguk pelan. Hubungan pacaran kalian resmi berakhir.`;
      addLog(state, `Aku dan ${npc.name} memutuskan mengakhiri hubungan pacaran kami.`, { tone: 'warn' });
    }
    applyStatDelta(state, { kebahagiaan: -10, stres: 8 });
    return { ok: true, msg: body, resultCard: npcCard(npc, wasMarried ? 'Resmi Bercerai' : 'Hubungan Berakhir', body, { ribbonTone: 'red', ico: 'rel' }) };
  }

  if (actionType === 'best_friend') {
    if (npc.isBestFriend) {
      return { ok: false, msg: `${npc.name} sudah menjadi sahabat karibmu.` };
    }
    if ((npc.closeness ?? 0) < 60) {
      const body = `"Kita memang berteman, tapi kayaknya belum sedekat itu deh (butuh kedekatan ≥ 60%)." ${npc.name} belum siap menjadi sahabat karib.`;
      return { ok: false, msg: body, resultCard: npcCard(npc, `${npc.name} Belum Siap`, body, { ribbonTone: 'amber', ico: 'people' }) };
    }
    const currentBfs = (state.npcs || []).filter((n) => n.alive && n.isBestFriend && n.id !== npc.id);
    if (currentBfs.length >= 2) {
      const names = currentBfs.map((b) => b.name).join(' dan ');
      const body = `Kamu sudah punya maksimal 2 Sahabat (${names}). Turunkan salah satu menjadi Teman Biasa terlebih dahulu jika ingin mengganti.`;
      return { ok: false, maxReached: true, msg: body, resultCard: npcCard(npc, 'Maksimal 2 Sahabat', body, { ribbonTone: 'amber', ico: 'people' }) };
    }
    if (!state.npcs.some((n) => n.id === npc.id)) {
      npc.group = 'friends';
      npc.inRelasi = true;
      state.npcs.push(npc);
      reconcileSharedNpcs(state);
    }
    npc.isBestFriend = true;
    npc.role = 'Sahabat';
    npc.closeness = clamp(npc.closeness + 10);
    const body = `"Siap, sahabat sejati sampai tua!" ${npc.name} menyambut gembira ajakanmu.`;
    addLog(state, `Aku dan ${npc.name} sekarang resmi menjadi sahabat karib! (${currentBfs.length + 1}/2)`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Sahabat Karib!', body, { ribbonTone: 'mint', ico: 'people' }) };
  }

  if (actionType === 'demote_best_friend') {
    if (!npc.isBestFriend) {
      return { ok: false, msg: `${npc.name} bukan Sahabat saat ini.` };
    }
    npc.isBestFriend = false;
    npc.role = 'Teman';
    if (npc.classRole === 'Sahabat & Sebangku') npc.classRole = 'Teman Sebangku';
    npc.closeness = clamp((npc.closeness ?? 50) - 12);
    const body = `${npc.name} tampak sedikit kecewa, tetapi menerima keputusanmu untuk kembali menjadi teman biasa.`;
    addLog(state, `Aku menurunkan status ${npc.name} dari Sahabat menjadi Teman biasa.`, { tone: 'warn' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Kembali Jadi Teman Biasa', body, { ribbonTone: 'amber', ico: 'people' }) };
  }

  if (actionType === 'unfriend') {
    if (npc.isEnemy) return { ok: false, msg: 'Musuh tidak bisa dihapus lewat Putus Pertemanan.', resultCard: npcCard(npc, 'Tidak Bisa', 'Musuh tidak bisa dihapus lewat Putus Pertemanan.', { ribbonTone: 'amber', ico: 'warn' }) };
    state.npcs = state.npcs.filter((n) => n.id !== npc.id);
    const body = `${npc.name} tampak terkejut namun tidak menahanmu. Pertemanan kalian berakhir.`;
    addLog(state, `Aku memutus pertemanan dengan ${npc.name}.`);
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Pertemanan Berakhir', body, { ribbonTone: 'red', ico: 'people' }) };
  }

  // Hewan peliharaan (dengan kuota tahunan & alur izin orang tua untuk dokter hewan < 17 th)
  if (!state.quotas.pet) state.quotas.pet = {};
  if (actionType === 'pet_treat') {
    const qKey = `${npc.id}:treat`;
    if (getQuotaCount(state.quotas.pet, qKey) >= 2) {
      const msg = `${npc.name} sudah terlalu sering diberi camilan tahun ini (2/2).`;
      return { ok: false, msg, resultCard: npcCard(npc, 'Kuota Tahunan Habis', msg, { ribbonTone: 'amber', ico: 'pet' }) };
    }
    bumpQuota(state.quotas.pet, qKey);
    npc.closeness = clamp(npc.closeness + 9);
    applyStatDelta(state, { kebahagiaan: 4 });
    const body = `${npc.name} langsung melahap camilan kesukaannya dengan sangat gembira!`;
    addLog(state, `Aku memberi camilan kesukaan untuk ${npc.name}.`);
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Senang!`, body, { ribbonTone: 'mint', ico: 'pet' }) };
  }
  if (actionType === 'pet_bathe') {
    const qKey = `${npc.id}:bathe`;
    if (getQuotaCount(state.quotas.pet, qKey) >= 2) {
      const msg = `${npc.name} sudah cukup dimandikan tahun ini (2/2).`;
      return { ok: false, msg, resultCard: npcCard(npc, 'Kuota Tahunan Habis', msg, { ribbonTone: 'amber', ico: 'pet' }) };
    }
    bumpQuota(state.quotas.pet, qKey);
    if (npc.closeness < 35 && rng.chance(0.5)) {
      applyStatDelta(state, { kesehatan: -3 });
      const body = `${npc.name} meronta panik saat terkena air dan sempat mencakarmu!`;
      addLog(state, `${npc.name} meronta saat dimandikan dan sempat mencakarku.`, { tone: 'warn' });
      return { ok: false, msg: body, resultCard: npcCard(npc, `${npc.name} Meronta!`, body, { ribbonTone: 'red', ico: 'pet' }) };
    }
    npc.closeness = clamp(npc.closeness + 7);
    const body = `${npc.name} kini bersih, wangi, dan tampak nyaman di dekatmu.`;
    addLog(state, `Aku memandikan ${npc.name} sampai bersih dan wangi.`);
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Bersih!`, body, { ribbonTone: 'mint', ico: 'pet' }) };
  }
  if (actionType === 'pet_vet') {
    const qKey = `${npc.id}:vet`;
    if (getQuotaCount(state.quotas.pet, qKey) >= 2) {
      const msg = `Pemeriksaan dokter hewan ${npc.name} sudah maksimal tahun ini (2/2).`;
      return { ok: false, msg, resultCard: npcCard(npc, 'Kuota Tahunan Habis', msg, { ribbonTone: 'amber', ico: 'med' }) };
    }
    const cost = eraCost(250000, year);
    const payVet = processPayment(state, cost, payload.mode || 'self', payload.selfAmount || 0, `Dokter hewan untuk ${npc.name}`);
    if (!payVet.ok) {
      return {
        ...payVet,
        resultCard: npcCard(npc, 'Belum Bisa ke Dokter Hewan', payVet.msg || 'Pendanaan belum tersedia.', { ribbonTone: 'red', ico: 'warn' })
      };
    }
    bumpQuota(state.quotas.pet, qKey);
    npc.illness = null;
    npc.closeness = clamp(npc.closeness + 8);
    const body = `Dokter hewan memeriksa ${npc.name} (${payVet.label}) dan menyatakan kondisinya kini kembali sehat dan bugar.`;
    addLog(state, `Aku membawa ${npc.name} ke dokter hewan (${payVet.label}) hingga kondisinya kembali bugar.`, { tone: 'good' });
    return { ok: true, msg: body, resultCard: npcCard(npc, 'Pemeriksaan Selesai', body, { ribbonTone: 'mint', ico: 'med' }) };
  }
  if (actionType === 'pet_release') {
    let body = `Kamu melepaskan ${npc.name} dan berharap ia menemukan rumah baru.`;
    if (npc.isFamilyPet) {
      getParents(state).forEach((p) => { p.closeness = clamp(p.closeness - 18); });
      body = `Kamu melepas ${npc.name} yang merupakan peliharaan keluarga. Orang tuamu sangat marah!`;
      addLog(state, body, { tone: 'bad' });
    } else {
      addLog(state, `Aku melepas ${npc.name}.`);
    }
    state.npcs = state.npcs.filter((n) => n.id !== npc.id);
    return { ok: true, msg: body, resultCard: npcCard(npc, `${npc.name} Dilepaskan`, body, { ribbonTone: npc.isFamilyPet ? 'red' : 'amber', ico: 'pet' }) };
  }

  return { ok: false, msg: 'Aksi belum didukung.' };
}

export function spendTimeWithAll(state) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa berkumpul bersama selama menjalani masa tahanan.' };
  if (state.char.age < 12) return { ok: false, msg: 'Terbuka mulai usia 12 tahun.' };
  if (state.quotas.spendAll >= 1) return { ok: false, msg: 'Sudah digunakan tahun ini.' };
  state.quotas.spendAll = 1;
  let count = 0;
  state.npcs.forEach((n) => {
    if (n.alive && n.group !== 'late' && n.group !== 'exes' && !n.isEnemy && isSameLocationWithNpc(state, n)) {
      n.closeness = clamp(n.closeness + 6);
      markNpcContact(state, n);
      count++;
    }
  });
  applyStatDelta(state, { kebahagiaan: 7, stres: -5 });
  setStage(state, 'rumah_pagi', 'happy', 'Kumpul Bersama');
  const body = `Acara kumpul bersama ${count} kerabat dan teman terdekat berlangsung hangat penuh tawa.`;
  addLog(state, `Aku menyempatkan waktu berkumpul dan makan bersama ${count} orang terdekat di sekitarku.`, { tone: 'good' });
  return { ok: true, msg: body, resultCard: { title: 'Kumpul Bersama!', ribbonTone: 'mint', ico: 'rel', body, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function getNpcInteractionMenu(state, npc) {
  const age = state.char?.age || 0;
  const year = currentYear(state);
  const isParent = npc.group === 'parents';
  const venueShort = year < 1992 ? 'Layar Tancap' : year < 2006 ? 'Bioskop 21' : 'Bioskop';
  const hasBiz = (state.career?.businesses || []).length > 0;

  const items = [
    { kind: 'u', act: 'chat', label: 'Ngobrol / Curhat', ico: 'chat', minAge: 3 },
    { kind: 'u', act: 'spend_time', label: 'Luangkan Waktu', ico: 'people', minAge: 3 },
    { kind: 'u', act: 'compliment', label: 'Puji / Sanjung', ico: 'spark', minAge: 4 },
    { kind: 'u', act: 'movie', label: `Ajak Nonton ${venueShort}`, ico: 'film', minAge: 6, picker: 'movie_picker' },
    { kind: 'r', act: 'ask_money', label: 'Minta Uang', ico: 'cash', minAge: 7, show: isParent || ['grandparents', 'extended', 'partner'].includes(npc.group) },
    { kind: 'u', act: 'gift', label: 'Beri Hadiah', ico: 'gift', minAge: 8, picker: 'gift_picker' },
    { kind: 'u', act: 'spy', label: 'Kepo / Intip Diam-Diam', ico: 'search', minAge: 9 },
    { kind: 'r', act: 'deal', label: isParent ? 'Nego / Kesepakatan' : 'Buat Kesepakatan', ico: 'scroll', minAge: 10, picker: 'deal_picker' },
    { kind: 'r', act: 'give_money', label: isParent ? 'Kasih / Kirim Uang' : 'Beri Uang', ico: 'bank', minAge: 12, picker: 'give_money_picker' },
    { kind: 'r', act: 'recruit', label: hasBiz ? 'Rekrut Bantu Usaha' : 'Ajak Kerja Sama / Bazar', ico: 'briefcase', minAge: 15 },
    { kind: 'u', act: 'insult', label: isParent ? 'Bantah Kasar / Sindir' : 'Sindir / Hina', ico: 'bolt', minAge: 6, danger: true }
  ];

  return items
    .filter((it) => it.show !== false)
    .map((it) => ({
      ...it,
      locked: age < it.minAge,
      lockLabel: age < it.minAge ? `Min ${it.minAge} th` : null
    }));
}

export function requestNpcFinanceAccess(state, npcId) {
  const npc = findAnyNpcById(state, npcId);
  if (!npc || !npc.alive) return { ok: false, msg: 'Karakter tidak ditemukan.' };
  if (npc.group === 'parents' || npc.financeShared) {
    npc.financeShared = true;
    return { ok: true, msg: 'Rincian keuangan sudah dapat dilihat.' };
  }

  const angryRes = checkRepeatInteractionAnger(state, npc, 'fin_access', 'meminta izin lihat keuangan');
  if (angryRes) return angryRes;

  markNpcContact(state, npc);
  const rng = getRng(state);
  const year = currentYear(state);
  let chance = 0.25 + (npc.closeness - 40) * 0.01 + ((npc.trust ?? 50) - 40) * 0.008;
  if (npc.group === 'partner' && (npc.role === 'Suami' || npc.role === 'Istri')) chance += 0.45;
  else if (npc.group === 'partner') chance += 0.2;
  else if (npc.group === 'siblings' || npc.group === 'children') chance += 0.12;
  if (isGoodPersonality(npc)) chance += 0.16;
  if (['pelit', 'posesif', 'gengsian', 'sombong'].includes(npc.trait)) chance -= 0.28;

  if (rng.chance(clamp(chance * 100, 8, 95) / 100)) {
    npc.financeShared = true;
    npc.memories.unshift(`Mengizinkan melihat catatan keuangan (${year})`);
    addLog(state, `${npc.name} bersedia terbuka dan mengizinkanku melihat kondisi keuangannya.`, { tone: 'good' });
    return {
      ok: true,
      msg: `${npc.name} mengizinkan kamu melihat keuangannya!`,
      resultCard: npcCard(npc, 'Izin Diberikan!', `"Boleh, aku percaya padamu." ${npc.name} membuka rincian penghasilan serta tabungannya di tab Profil NPC.`, { ribbonTone: 'mint', ico: 'cash', barLabel: 'Kepercayaan', barValue: npc.trust ?? 65 })
    };
  }

  npc.closeness = clamp(npc.closeness - (npc.closeness < 50 ? 4 : 1));
  addLog(state, `Aku meminta izin melihat keuangan ${npc.name}, tetapi ia menolak dengan sopan.`, { tone: 'warn' });
  return {
    ok: false,
    msg: `${npc.name} menolak membuka catatan keuangannya.`,
    resultCard: npcCard(npc, 'Izin Ditolak', `"Maaf ya, urusan keuangan masih bersifat pribadi." ${npc.name} belum bersedia membukanya.`, { ribbonTone: 'red', ico: 'lock', barLabel: 'Kepercayaan', barValue: npc.trust ?? 55 })
  };
}

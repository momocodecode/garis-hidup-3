import { GAMEPLAY_B2_CONSTANTS } from '../data/gameplay-config.js?v=v13';
import { getEraInfo, eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { spendMoney, addIncome } from './finance-engine.js?v=v13';
import { getCrossSectionModifiers } from './systemic-logic.js?v=v13';

export function currentYear(state) {
  return state.char.birthYear + state.char.age;
}

export function getParents(state) {
  return state.npcs.filter((n) => n.group === 'parents' && n.alive);
}

export function getPartner(state) {
  return state.npcs.find((n) => n.group === 'partner' && n.alive) || null;
}

export function getQuotaCount(bucket, key) {
  return Number(bucket[key] || 0);
}

export function bumpQuota(bucket, key) {
  bucket[key] = (bucket[key] || 0) + 1;
  return bucket[key];
}

export function isInPrison(state) {
  return Boolean(state?.char && Number(state.char.inPrison) > 0);
}

export function applyPrisonConsequences(state, years = 1, reason = 'vonis hukum') {
  if (!state?.char) return;
  const yrs = Math.max(1, Math.round(Number(years) || 1));
  state.char.skckClean = false;
  state.char.inPrison = Math.max(Number(state.char.inPrison) || 0, yrs);

  // Hentikan pekerjaan formal & paruh waktu secara otomatis
  const c = state.career;
  if (c && c.jobId) {
    if (!Array.isArray(c.history)) c.history = [];
    c.history.push({ title: c.title, company: c.company, years: c.years || 0, fired: true, reason: 'Ditahan penjara' });
    c.jobId = null;
    c.title = null;
    c.company = null;
    c.salary = 0;
    c.isAsn = null;
    c.asnProbation = false;
    c.isMil = null;
    c.isPolitik = false;
    c.coworkers = [];
    addLog(state, `Karena menjalani masa tahanan (${reason}), pekerjaan formalku otomatis dihentikan.`, { tone: 'bad' });
  }
  if (c && c.partTime) {
    const oldPt = c.partTime.title;
    c.partTime = null;
    addLog(state, `Pekerjaan paruh waktuku (${oldPt}) otomatis berakhir karena masa tahanan.`, { tone: 'warn' });
  }

  // Pendidikan non-SD otomatis cuti / DO saat masuk penjara
  const edu = state.edu;
  if (edu && ['aktif_sekolah', 'aktif_kuliah'].includes(edu.statusAktif)) {
    const jenjang = String(edu.jenjangAktif || '');
    const isSd = /SD|MI/i.test(jenjang) && !/SMP|SMA|SMK|S1|S2|S3|Kedinasan/i.test(jenjang);
    if (!isSd) {
      if (edu.statusAktif === 'aktif_kuliah' && yrs <= 1) {
        edu.statusAktif = 'cuti_kuliah';
        addLog(state, `Status kuliahku di ${edu.institusi?.name || jenjang} otomatis berubah menjadi Cuti selama menjalani masa tahanan.`, { tone: 'warn' });
      } else {
        edu.statusAktif = 'drop_out';
        addLog(state, `Pendidikanku di ${edu.institusi?.name || jenjang} otomatis terhenti (DO) karena menjalani masa tahanan ${yrs} tahun.`, { tone: 'bad' });
      }
    }
  }
}

function slugifyIllnessId(name) {
  return String(name || 'penyakit')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'penyakit';
}

export function normalizeIllnessEntry(entry, fallbackYear = 2000) {
  if (!entry) return null;
  if (typeof entry === 'string') {
    const name = entry.trim();
    if (!name) return null;
    return {
      id: slugifyIllnessId(name),
      name,
      treated: false,
      diagnosedYear: fallbackYear,
      severity: 'sedang'
    };
  }
  if (typeof entry === 'object' && entry.name) {
    const name = String(entry.name).trim();
    if (!name) return null;
    return {
      id: entry.id || slugifyIllnessId(name),
      name,
      treated: Boolean(entry.treated),
      diagnosedYear: Number.isFinite(Number(entry.diagnosedYear)) ? Number(entry.diagnosedYear) : fallbackYear,
      severity: entry.severity || 'sedang'
    };
  }
  return null;
}

export function normalizeIllnesses(state) {
  if (!state?.char) return [];
  const yr = currentYear(state);
  const raw = Array.isArray(state.char.illnesses) ? state.char.illnesses : [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const norm = normalizeIllnessEntry(item, yr);
    if (!norm || seen.has(norm.id)) continue;
    seen.add(norm.id);
    out.push(norm);
  }
  state.char.illnesses = out;
  return out;
}

export function hasIllness(state, name) {
  if (!name) return false;
  const targetId = slugifyIllnessId(name);
  const list = normalizeIllnesses(state);
  return list.some((ill) => ill.id === targetId || ill.name.toLowerCase() === String(name).toLowerCase());
}

export function addIllness(state, name, opts = {}) {
  const list = normalizeIllnesses(state);
  const norm = normalizeIllnessEntry({
    id: opts.id || slugifyIllnessId(name),
    name,
    treated: Boolean(opts.treated),
    diagnosedYear: opts.diagnosedYear ?? currentYear(state),
    severity: opts.severity || 'sedang'
  }, currentYear(state));
  if (!norm) return null;
  if (list.some((i) => i.id === norm.id)) return null;
  list.push(norm);
  return norm;
}

export function removeIllness(state, idx = 0) {
  const list = normalizeIllnesses(state);
  if (!list.length) return null;
  return list.splice(idx, 1)[0] || null;
}

export function getIllnessNames(state) {
  return normalizeIllnesses(state).map((i) => i.name);
}

export function reconcileSharedNpcs(state) {
  if (!state || !Array.isArray(state.npcs)) return;
  const byId = new Map();
  const deduped = [];
  for (const npc of state.npcs) {
    if (!npc || !npc.id) continue;
    if (byId.has(npc.id)) {
      const existing = byId.get(npc.id);
      if (typeof npc.closeness === 'number') existing.closeness = Math.max(existing.closeness ?? 0, npc.closeness);
      if (Array.isArray(npc.memories) && npc.memories.length > (existing.memories?.length || 0)) {
        existing.memories = npc.memories;
      }
      continue;
    }
    byId.set(npc.id, npc);
    deduped.push(npc);
  }
  state.npcs = deduped;

  const syncList = (arr) => {
    if (!Array.isArray(arr)) return arr;
    return arr.map((item) => {
      if (!item || !item.id) return item;
      const shared = byId.get(item.id);
      if (shared) {
        if (item !== shared) {
          // Pertahankan properti kontekstual kelas/kantor pada referensi tunggal
          if (item.isBoss !== undefined && shared.isBoss === undefined) shared.isBoss = item.isBoss;
          if (item.company && !shared.company) shared.company = item.company;
          if (item.classRole && !shared.classRole) shared.classRole = item.classRole;
          if (item.nickname && !shared.nickname) shared.nickname = item.nickname;
          if (item.culture && !shared.culture) shared.culture = item.culture;
          if (item.originRegion && !shared.originRegion) shared.originRegion = item.originRegion;
          if (item.isLegacyFriend && !shared.isLegacyFriend) shared.isLegacyFriend = item.isLegacyFriend;
          if (typeof item.simulatedScore === 'number' && shared.simulatedScore === undefined) shared.simulatedScore = item.simulatedScore;
          if (typeof item.closeness === 'number' && Math.abs((shared.closeness ?? 50) - item.closeness) > 0 && !shared._syncedOnce) {
            shared.closeness = Math.round(((shared.closeness ?? 50) + item.closeness) / 2);
            shared._syncedOnce = true;
          }
        }
        return shared;
      }
      byId.set(item.id, item);
      return item;
    });
  };

  if (state.edu?.classmates) state.edu.classmates = syncList(state.edu.classmates);
  if (state.career?.coworkers) state.career.coworkers = syncList(state.career.coworkers);
}

export function resetAnnualQuotas(state) {
  state.quotas = {
    act: {}, npc: {}, npcActionMap: {}, edu: {}, coworker: {}, pet: {}, phone: {},
    babyTotal: 0, jobApply: 0, raise: 0, overtime: 0, promo: 0,
    freelance: 0, boss: 0, studyGame: 0, lesPractice: {}, spendAll: 0, askMoney: {}, reconcile: {},
    h1bLottery: 0
  };
}

export function isBothAdults(state, npc) {
  const minAge = GAMEPLAY_B2_CONSTANTS.ROMANTIC_INTIMATE_MIN_AGE;
  return Boolean(state?.char?.age >= minAge && npc && (npc.age ?? 0) >= minAge);
}

export function isValidDatingPair(state, npc) {
  if (!state?.char || !npc) return false;
  const pAge = Number(state.char.age) || 0;
  const nAge = Number(npc.age) || 0;
  const adultMin = GAMEPLAY_B2_CONSTANTS.ROMANTIC_INTIMATE_MIN_AGE;
  if (pAge >= adultMin) {
    return nAge >= adultMin;
  }
  if (pAge >= 13 && nAge >= 13 && nAge < adultMin) {
    return Math.abs(pAge - nAge) <= 2;
  }
  return false;
}

// Bagian 2.2: Mengulang interaksi yang sama ke orang yang sama di tahun yang sama -> lawan bicara marah & hubungan turun 10 [default]
export function checkRepeatInteractionAnger(state, npc, actionKey, actionLabel = 'interaksi ini') {
  if (!state || !npc) return null;
  if (!state.quotas) state.quotas = {};
  if (!state.quotas.npcActionMap) state.quotas.npcActionMap = {};
  const mapKey = `${npc.id}:${actionKey}`;
  const prevCount = state.quotas.npcActionMap[mapKey] || 0;
  state.quotas.npcActionMap[mapKey] = prevCount + 1;

  if (prevCount >= 1) {
    const penalty = GAMEPLAY_B2_CONSTANTS.REPEAT_INTERACTION_ANGER_PENALTY; // -10 [default]
    npc.closeness = clamp((npc.closeness ?? 50) + penalty);
    npc.stress = clamp((npc.stress ?? 30) + 8);
    npc.memories = npc.memories || [];
    npc.memories.unshift(`Marah karena terus mengulang ${actionLabel.toLowerCase()} (${currentYear(state)})`);
    applyStatDelta(state, { stres: 3, kebahagiaan: -3 });
    addLog(state, `${npc.name} marah karena aku mengulang interaksi yang sama (${actionLabel}) di tahun ini. Hubungan turun ${Math.abs(penalty)}.`, { tone: 'bad' });
    return {
      ok: false,
      angry: true,
      msg: `${npc.name} marah karena kamu mengulang ${actionLabel.toLowerCase()} di tahun yang sama!`,
      resultCard: {
        title: `${npc.name} Marah!`,
        ribbonTone: 'red',
        ico: 'fire',
        body: `"Sudah kubilang tadi, jangan diulang-ulang terus!" ${npc.name} tampak kesal karena kamu mengulang ${actionLabel.toLowerCase()} lagi tahun ini (Hubungan ${penalty}).`,
        barLabel: `Hubungan ${npc.name.split(' ')[0]}`,
        barValue: npc.closeness
      }
    };
  }
  return null;
}

export function canParentsSupport(state, costRp) {
  if (state.char.kkStatus === 'dicoret') return { ok: false, reason: 'Statusmu masih dicoret dari KK.' };
  const parents = getParents(state);
  if (!parents.length) return { ok: false, reason: 'Orang tua sudah tiada.' };
  const stingy = parents.some((p) => p.trait === 'pelit' || p.trait === 'cuek');
  const avgStress = parents.reduce((a, b) => a + b.stress, 0) / parents.length;
  const sysMods = getCrossSectionModifiers(state);
  const effBudget = (state.finance.parentBudgetYearly || 0) * sysMods.parentClosenessFactor;
  if (sysMods.parentClosenessAvg < 30 && costRp > (state.finance.parentBudgetYearly || 0) * 0.12) {
    return { ok: false, reason: 'Hubunganmu dengan orang tua sedang sangat renggang sehingga mereka enggan membiayai.' };
  }
  if (costRp > effBudget * 0.45) {
    return { ok: false, reason: 'Biaya terlalu berat untuk kondisi ekonomi orang tua.' };
  }
  if (stingy && costRp > effBudget * 0.18) {
    return { ok: false, reason: 'Orang tua menolak karena sifat hemat/pelit mereka.' };
  }
  if (avgStress > 78 && costRp > effBudget * 0.22) {
    return { ok: false, reason: 'Orang tua sedang sangat stres soal keuangan rumah tangga.' };
  }
  return { ok: true };
}

// Evaluasi BPJS / SKTM yang dipengaruhi watak & stres orang tua (tidak otomatis gratis!)
export function evaluateHealthcareAccess(state, baseCostRp, mode = 'puskesmas') {
  const year = currentYear(state);
  const era = getEraInfo(year);
  const cost = eraCost(baseCostRp, year);
  const bpjs = state.char.bpjsStatus;
  const isMinor = state.char.age < 17;
  const isAbroad = Boolean(state?.char?.country && state.char.country !== 'Indonesia');
  const fin = state?.finance || {};
  const adultBankBal = (!isMinor && fin.bankAccount?.opened && fin.bankAccount.type === 'reguler')
    ? Math.max(0, Math.round(fin.bankAccount.balance || 0))
    : 0;
  const availableFunds = Math.max(0, Math.round(fin.cash || 0)) + adultBankBal;

  // RS Swasta & Dukun tidak ditanggung BPJS dasar
  if (mode === 'swasta' || mode === 'alternatif' || mode === 'dukun') {
    if (isMinor) {
      const sup = canParentsSupport(state, cost);
      if (sup.ok) return { allowed: true, payCash: 0, coveredBy: 'orang_tua', cost };
      if ((fin.cash || 0) >= cost) return { allowed: true, payCash: cost, coveredBy: 'pribadi', cost };
      return { allowed: false, reason: sup.reason, cost };
    }
    if (availableFunds >= cost) return { allowed: true, payCash: cost, coveredBy: adultBankBal > 0 && (fin.cash || 0) < cost ? 'pribadi_bank' : 'pribadi', cost };
    return { allowed: false, reason: `Kas & saldo rekening tidak cukup (butuh ${rp(cost)}).`, cost };
  }

  // Puskesmas / Klinik / IGD: cek BPJS/Askes aktif (hanya berlaku di Indonesia)
  const hasCoverage = !isAbroad && ((era.bpjs && (bpjs === 'ppu' || bpjs === 'mandiri_aktif' || bpjs === 'pbi_aktif')) || (!era.bpjs && bpjs === 'ppu'));
  if (hasCoverage) {
    return { allowed: true, payCash: 0, coveredBy: era.bpjs ? 'BPJS Aktif' : 'Askes Aktif', cost: 0 };
  }

  // Jika tidak punya BPJS atau menunggak -> cek apakah orang tua/karakter sanggup bayar tunai / bank
  if (isMinor) {
    const sup = canParentsSupport(state, cost);
    if (sup.ok) return { allowed: true, payCash: 0, coveredBy: 'tunai_ortu', cost };
    if ((fin.cash || 0) >= cost) return { allowed: true, payCash: cost, coveredBy: 'pribadi', cost };
    const statusTxt = isAbroad
      ? 'Layanan BPJS Indonesia tidak berlaku di luar negeri'
      : bpjs === 'menunggak' ? 'Iuran BPJS keluarga sedang menunggak' : 'Keluarga tidak memiliki BPJS maupun surat bantuan kemiskinan';
    return { allowed: false, reason: `${statusTxt} dan biaya tunai (${rp(cost)}) tidak sanggup dibayar.`, cost };
  }

  if (availableFunds >= cost) {
    return { allowed: true, payCash: cost, coveredBy: adultBankBal > 0 && (fin.cash || 0) < cost ? 'tunai_bank' : 'tunai', cost };
  }
  const statusTxt = isAbroad
    ? 'BPJS Indonesia tidak berlaku di luar negeri'
    : bpjs === 'menunggak' ? 'BPJS menunggak' : 'Belum punya BPJS/PBI aktif';
  return { allowed: false, reason: `${statusTxt} dan kas/rekening kurang dari ${rp(cost)}.`, cost };
}

export function requestBpjsOrSktm(state) {
  if (state?.char?.country && state.char.country !== 'Indonesia') {
    return { ok: false, msg: 'Layanan BPJS/SKTM Indonesia tidak berlaku saat tinggal di luar negeri.' };
  }
  const rng = getRng(state);
  const era = getEraInfo(currentYear(state));
  const isMinor = state.char.age < 17;
  const parents = getParents(state);

  if (state.char.bpjsStatus === 'ppu' || state.char.bpjsStatus === 'pbi_aktif' || state.char.bpjsStatus === 'mandiri_aktif') {
    return { ok: false, msg: 'Kepesertaan kesehatan sudah aktif.' };
  }

  if (isMinor && parents.length) {
    const gengsi = parents.some((p) => p.trait === 'gengsian');
    const cuek = parents.some((p) => p.trait === 'cuek' || p.trait === 'pelit');
    const highStress = parents.some((p) => p.stress >= 72);

    if (state.char.strata === 'miskin' || state.char.strata === 'menengah_bawah') {
      let chance = 0.72;
      if (gengsi) chance -= 0.38;
      if (cuek) chance -= 0.25;
      if (highStress) chance -= 0.18;
      if (rng.chance(chance)) {
        state.char.bpjsStatus = 'pbi_aktif';
        state.char.bpjsArrears = 0;
        state.char.bpjsPartialRestriction = false;
        state.char.bpjsSwitchedWithArrears = false;
        addLog(state, `${parents[0].name} meluangkan waktu mengurus surat keterangan tidak mampu ke kelurahan hingga ${era.bpjs ? 'BPJS PBI' : 'kartu bantuan kesehatan'} keluargaku akhirnya aktif.`, { tone: 'good' });
        return { ok: true, msg: 'Bantuan kesehatan (PBI/SKTM) berhasil diurus.' };
      } else {
        const alasan = gengsi
          ? `${parents[0].name} menolak mengurus surat tidak mampu karena merasa malu dengan tetangga.`
          : highStress
            ? `${parents[0].name} sedang kelelahan dan tidak sempat mengantre ke kantor kelurahan.`
            : `${parents[0].name} menunda-nunda pengurusan kartu kesehatan dan menganggap nanti saja.`;
        addLog(state, alasan, { tone: 'warn' });
        return { ok: false, msg: alasan, parentRefusal: buildParentRefusal(state, 'Urus BPJS / Bantuan Kemiskinan', alasan, 0, true, 'bpjs_sktm') };
      }
    } else {
      const fee = eraCost(420000, currentYear(state));
      const sup = canParentsSupport(state, fee);
      if (sup.ok) {
        state.char.bpjsStatus = 'mandiri_aktif';
        state.char.bpjsArrears = 0;
        state.char.bpjsPartialRestriction = false;
        state.char.bpjsSwitchedWithArrears = false;
        addLog(state, `Orang tuaku melunasi iuran ${era.bpjs ? 'BPJS Mandiri' : 'asuransi kesehatan'} sehingga kepesertaan aktif kembali.`, { tone: 'good' });
        return { ok: true, msg: 'BPJS Mandiri diaktifkan orang tua.' };
      }
      return { ok: false, msg: sup.reason, parentRefusal: buildParentRefusal(state, 'Aktifkan BPJS Mandiri', sup.reason, fee, false) };
    }
  }

  // Mandiri (17+)
  const actualArrears = Math.max(0, Math.round(state.char.bpjsArrears || 0));
  const fee = state.char.bpjsStatus === 'menunggak'
    ? (actualArrears > 0 ? actualArrears : eraCost(650000, currentYear(state)))
    : eraCost(420000, currentYear(state));
  const fin = state.finance || {};
  const adultBankBal = (fin.bankAccount?.opened && fin.bankAccount.type === 'reguler')
    ? Math.max(0, Math.round(fin.bankAccount.balance || 0))
    : 0;
  const availableFunds = Math.max(0, Math.round(fin.cash || 0)) + adultBankBal;
  if (availableFunds < fee) {
    if (state.char.strata === 'miskin' || availableFunds < eraCost(500000, currentYear(state))) {
      if (rng.chance(0.65)) {
        state.char.bpjsStatus = 'pbi_aktif';
        state.char.bpjsArrears = 0;
        state.char.bpjsPartialRestriction = false;
        state.char.bpjsSwitchedWithArrears = false;
        addLog(state, 'Aku mengantre di kelurahan dan Dinas Sosial mengurus SKTM hingga bantuan kesehatan PBI-ku disetujui.', { tone: 'good' });
        return { ok: true, msg: 'Bantuan PBI/SKTM disetujui.' };
      }
      addLog(state, 'Pengajuan bantuan PBI-ku tertunda karena berkas domisili belum lengkap.', { tone: 'warn' });
      return { ok: false, msg: 'Pengajuan PBI tertunda, coba lagi tahun depan.' };
    }
    return { ok: false, msg: `Butuh ${rp(fee)} untuk melunasi/mendaftar BPJS Mandiri.` };
  }
  if ((fin.cash || 0) < fee && adultBankBal > 0) {
    const needed = Math.min(adultBankBal, fee - Math.max(0, Math.round(fin.cash || 0)));
    fin.bankAccount.balance = Math.round(fin.bankAccount.balance - needed);
    fin.bankAccount.dormantYears = 0;
    addIncome(state, 'Lainnya', `Tarik rekening ${fin.bankAccount.bankName || 'bank'} untuk iuran BPJS`, needed, { skipAutoDebtRepay: true });
  }
  const sp = spendMoney(state, 'Kesehatan', 'Aktifkan iuran BPJS Mandiri', fee, { mandatory: false });
  if (!sp.ok) return sp;
  state.char.bpjsStatus = 'mandiri_aktif';
  state.char.bpjsArrears = 0;
  state.char.bpjsPartialRestriction = false;
  state.char.bpjsSwitchedWithArrears = false;
  addLog(state, `Aku membayar ${rp(fee)} untuk mengaktifkan kepesertaan BPJS Mandiri.`, { tone: 'good' });
  return { ok: true, msg: 'BPJS Mandiri aktif.' };
}

export function evaluateRestu(state, partner) {
  const parents = getParents(state);
  if (!parents.length) return { approved: true, reason: 'Tidak ada kendala restu orang tua.' };
  const avgOpen = parents.reduce((a, b) => a + b.openMinded, 0) / parents.length;
  const avgRel = parents.reduce((a, b) => a + b.religiosity, 0) / parents.length;
  const gengsi = parents.some((p) => p.trait === 'gengsian' || p.trait === 'keras kepala');

  const diffReligion = partner.religion !== state.char.religion;
  const diffCaste = state.char.caste && partner.caste && partner.caste !== state.char.caste;
  const diffStrata = (state.char.strata === 'atas' || state.char.strata === 'konglomerat') && (partner.strata === 'miskin' || partner.strata === 'menengah_bawah');

  const slikCol = state.finance?.slikCol || 1;
  const loans = Array.isArray(state.finance?.loans) ? state.finance.loans : [];
  const hasIllegalPinjol = loans.some((l) => l.kind === 'pinjol_ilegal');
  const totalDebt = loans.reduce((a, l) => a + Math.max(0, Number(l.amount || l.principal || 0)), 0);
  const annualIncome = Math.max(1, (state.career?.salary || 0) * 12);
  const heavyDebt = totalDebt > annualIncome * 2 && totalDebt > 50000000;
  const dirtySkck = state.char?.skckClean === false;

  let score = avgOpen - (gengsi ? 20 : 0) + (state.char.reputation.keluarga - 50) * 0.4;
  if (diffReligion) score -= avgRel * 0.65;
  if (diffCaste) score -= 28;
  if (diffStrata) score -= 22;
  if (slikCol >= 4) score -= 25;
  if (hasIllegalPinjol) score -= 30;
  else if (heavyDebt) score -= 18;
  if (dirtySkck) score -= 24;

  if (score >= 30) return { approved: true, reason: 'Orang tua merestui hubungan kalian.' };
  const reasons = [];
  if (diffReligion) reasons.push(`perbedaan agama (${state.char.religion} vs ${partner.religion})`);
  if (diffCaste) reasons.push(`perbedaan kasta adat (${state.char.caste} vs ${partner.caste})`);
  if (diffStrata) reasons.push('perbedaan strata keluarga');
  if (slikCol >= 4) reasons.push(`catatan SLIK OJK buruk (Kol ${slikCol})`);
  if (hasIllegalPinjol) reasons.push('jeratan pinjol ilegal yang masih aktif');
  else if (heavyDebt) reasons.push('rasio hutang yang dinilai terlalu berat');
  if (dirtySkck) reasons.push('catatan SKCK yang tidak bersih');
  if (!reasons.length) reasons.push('orang tua merasa pasanganmu belum cukup mapan');
  return { approved: false, reason: `Orang tua keberatan karena ${reasons.join(' dan ')}.` };
}

export function applyStatDelta(state, deltas = {}) {
  const s = state.char.stats;
  const h = state.char.hidden;
  const att = state.edu?.attitudeTracker;
  for (const [k, v] of Object.entries(deltas)) {
    if (k in s) s[k] = clamp(s[k] + v, 0, 100);
    else if (k in h) h[k] = clamp(h[k] + v, 0, 100);
    else if (k === 'repKeluarga') state.char.reputation.keluarga = clamp(state.char.reputation.keluarga + v, 0, 100);
    else if (k === 'repSekolah') state.char.reputation.sekolahKantor = clamp(state.char.reputation.sekolahKantor + v, 0, 100);
    else if (k === 'repKampung') state.char.reputation.kampung = clamp(state.char.reputation.kampung + v, 0, 100);

    // Bagian 3.1: Catat pengaruh pilihan pemain tahun ini terhadap Laporan Sikap rapor
    if (att && v) {
      if (k === 'disiplin') {
        att.disiplin = clamp((att.disiplin || 0) + v, -30, 30);
        att.tanggungJawab = clamp((att.tanggungJawab || 0) + Math.round(v * 0.7), -30, 30);
      } else if (k === 'integritas') {
        att.kejujuran = clamp((att.kejujuran || 0) + v, -30, 30);
      } else if (k === 'empati' || k === 'repKeluarga' || k === 'repKampung') {
        att.sopanSantun = clamp((att.sopanSantun || 0) + Math.round(v * 0.6), -30, 30);
      } else if (k === 'repSekolah') {
        att.kerjaSama = clamp((att.kerjaSama || 0) + Math.round(v * 0.8), -30, 30);
      }
    }
  }
}


export function buildParentRefusal(state, requestLabel, reason, cost = 0, allowBeg = true, retryKey = null, retryPayload = null, extra = {}) {
  const parents = getParents(state);
  const parent = parents[0] || null;
  return {
    parentId: parent?.id || null,
    parentName: parent?.name || 'Orang Tua',
    parentRole: parent?.role || 'Orang Tua',
    requestLabel,
    reason,
    cost,
    fullCost: extra.fullCost ?? cost,
    category: extra.category || null,
    allowDefy: Boolean(extra.allowDefy),
    allowBeg: Boolean(allowBeg && parent),
    retryKey,
    retryPayload
  };
}


export const GOOD_NPC_TRAITS = ['hangat', 'suportif', 'setia', 'humoris'];
export const BAD_NPC_TRAITS = ['keras kepala', 'emosional', 'pelit', 'cuek', 'gengsian', 'posesif', 'pengaruh buruk', 'sombong', 'penjilat', 'pemalas'];

export function isGoodPersonality(npc) {
  if (!npc) return false;
  return GOOD_NPC_TRAITS.includes(npc.trait);
}

// Sistem jadwal 24 jam (timeBudget) sudah dipensiunkan; seluruh game memakai weeklySchedule 168 jam.

export function snapshotMetrics(state, npcId = null) {
  if (!state || !state.char) return null;
  const findNpc = (id) => {
    if (!id) return null;
    return state.npcs?.find((n) => n.id === id)
      || state.edu?.classmates?.find((n) => n.id === id)
      || state.edu?.teachers?.find((n) => n.id === id)
      || state.career?.coworkers?.find((n) => n.id === id)
      || null;
  };
  const npc = findNpc(npcId);
  const parents = getParents(state).map((p) => ({ id: p.id, role: p.role, name: p.name, closeness: p.closeness, stress: p.stress }));
  return {
    stats: { ...state.char.stats },
    hidden: {
      stres: state.char.hidden.stres,
      disiplin: state.char.hidden.disiplin,
      integritas: state.char.hidden.integritas,
      keimanan: state.char.hidden.keimanan,
      kreativitas: state.char.hidden.kreativitas ?? 45,
      atletisme: state.char.hidden.atletisme,
      ketenaran: state.char.hidden.ketenaran
    },
    rep: { ...state.char.reputation },
    cash: state.finance.cash,
    perf: state.career?.performance ?? 0,
    npcId,
    npc: npc ? { name: npc.name, role: npc.role, closeness: npc.closeness, trust: npc.trust ?? 60, respect: npc.respect ?? 60, stress: npc.stress ?? 30 } : null,
    parents
  };
}

export function computeDeltaList(before, state, npcId = null) {
  if (!before || !state || !state.char) return [];
  const deltas = [];
  const push = (label, diff, invert = false) => {
    if (!diff) return;
    const isBad = invert ? diff > 0 : diff < 0;
    deltas.push({ label, diff, text: `${label} ${diff > 0 ? '+' : ''}${diff}`, isBad });
  };
  const sLabels = { kebahagiaan: 'Bahagia', kesehatan: 'Kesehatan', kecerdasan: 'Kecerdasan', penampilan: 'Penampilan' };
  for (const [k, lbl] of Object.entries(sLabels)) {
    push(lbl, (state.char.stats[k] ?? 0) - (before.stats[k] ?? 0));
  }
  push('Kreativitas', (state.char.hidden.kreativitas ?? 45) - (before.hidden.kreativitas ?? 45));
  push('Stres', (state.char.hidden.stres ?? 0) - (before.hidden.stres ?? 0), true);
  push('Disiplin', (state.char.hidden.disiplin ?? 0) - (before.hidden.disiplin ?? 0));
  push('Integritas', (state.char.hidden.integritas ?? 0) - (before.hidden.integritas ?? 0));
  push('Keimanan', (state.char.hidden.keimanan ?? 0) - (before.hidden.keimanan ?? 0));
  push('Atletisme', (state.char.hidden.atletisme ?? 0) - (before.hidden.atletisme ?? 0));
  push('Ketenaran', (state.char.hidden.ketenaran ?? 0) - (before.hidden.ketenaran ?? 0));
  push('Rep. Keluarga', (state.char.reputation.keluarga ?? 0) - (before.rep.keluarga ?? 0));
  push('Rep. Kantor/Sekolah', (state.char.reputation.sekolahKantor ?? 0) - (before.rep.sekolahKantor ?? 0));
  push('Rep. Kampung', (state.char.reputation.kampung ?? 0) - (before.rep.kampung ?? 0));
  if (state.career?.jobId) {
    push('Performa Kerja', (state.career.performance ?? 0) - (before.perf ?? 0));
  }

  // Track specific NPC or parents relationship changes
  const findNpc = (id) => {
    if (!id) return null;
    return state.npcs?.find((n) => n.id === id)
      || state.edu?.classmates?.find((n) => n.id === id)
      || state.edu?.teachers?.find((n) => n.id === id)
      || state.career?.coworkers?.find((n) => n.id === id)
      || null;
  };
  const tId = npcId || before.npcId;
  if (tId && before.npc) {
    const afterNpc = findNpc(tId);
    if (afterNpc) {
      push(`Hubungan ${afterNpc.name.split(' ')[0]}`, afterNpc.closeness - before.npc.closeness);
      push(`Stres ${afterNpc.name.split(' ')[0]}`, (afterNpc.stress ?? 30) - before.npc.stress, true);
    }
  } else if (before.parents?.length) {
    for (const bp of before.parents) {
      const ap = state.npcs?.find((n) => n.id === bp.id);
      if (ap) {
        push(`Hubungan ${ap.role}`, ap.closeness - bp.closeness);
        push(`Stres ${ap.role}`, (ap.stress ?? 30) - bp.stress, true);
      }
    }
  }
  return deltas;
}

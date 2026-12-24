import { rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { getParents, buildParentRefusal, currentYear } from './rules.js?v=v13';
import { spendMoney, withdrawFromBank } from './finance-engine.js?v=v13';

function getAdultBankBalance(state) {
  const acc = state?.finance?.bankAccount;
  if ((state?.char?.age || 0) >= 17 && acc?.opened && acc.type === 'reguler') {
    return Math.max(0, Math.round(acc.balance || 0));
  }
  return 0;
}

function getAdultTotalLiquid(state) {
  return Math.max(0, Math.round(state?.finance?.cash || 0)) + getAdultBankBalance(state);
}

function pullShortfallFromAdultBank(state, cost) {
  const cash = Math.max(0, Math.round(state?.finance?.cash || 0));
  if (cash >= cost) return true;
  const need = cost - cash;
  const bankBal = getAdultBankBalance(state);
  if (bankBal < need) return false;
  const wd = withdrawFromBank(state, need);
  return Boolean(wd?.ok);
}

export function getParentsMonthlyIncome(state) {
  return getParents(state).reduce((sum, p) => sum + (Number(p.monthlySalary) || 0), 0);
}

export function getParentsSupportCapacity(state) {
  const monthly = getParentsMonthlyIncome(state);
  if (monthly > 0) return Math.round(monthly * 12);
  return state.finance.parentBudgetYearly || 0;
}

export const PURCHASE_CONSTANTS = {
  MIN_SELF_AGE: 6,
  FREE_BUY_AGE: 17,
  SPLIT_DEFAULT_RATIO: 0.5, // [default] 50% karakter / 50% orang tua
  DEFY_REL_PENALTY: -15,    // [default] Hubungan -15 saat nekat tetap beli
  DEFY_HAPPY_PENALTY: -5    // [default] Bahagia -5 saat nekat tetap beli
};

export function inferExpenseCategory(label = '') {
  const s = String(label).toLowerCase();
  if (/tilang|denda lalu/.test(s)) return 'Tilang';
  if (/sim |motor|mobil|sepeda|truk|kendaraan|sirkuit/.test(s)) return 'Kendaraan';
  if (/kpr|rumah|properti|tanah|kos/.test(s)) return 'Properti dan KPR';
  if (/dokter|puskesmas|klinik|rs |igd|bpjs|psikolog|optik|mcu|rehab|kb|ivf|steril|alternatif|dukun/.test(s)) return 'Kesehatan';
  if (/daftar |les |bimbel|kuliah|sekolah|buku|ujian|diklat|sertifikasi|ppds|ppg|pkpa|seskoad|skk|pilot|paket/.test(s)) return 'Pendidikan';
  if (/gaya hidup|belanja|salon|libur|bioskop|film|zoo|nongkrong|warkop|karaoke|klub|gym|cfd|meditasi|pakaian|gawai|diet|merokok/.test(s)) return 'Gaya Hidup';
  return 'Lainnya';
}

export function defyParentPurchase(state, cost, requestLabel = 'Barang', category = null) {
  const cat = category || inferExpenseCategory(requestLabel);
  if (state.finance.cash < cost) {
    return { ok: false, msg: `Saldo tidak cukup untuk membayar penuh (${rp(cost)}).` };
  }
  const sp = spendMoney(state, cat, `${requestLabel} (tetap beli tanpa izin)`, cost, { mandatory: false });
  if (!sp.ok) return sp;
  const parents = getParents(state);
  parents.forEach((p) => {
    p.closeness = clamp((p.closeness ?? 60) + PURCHASE_CONSTANTS.DEFY_REL_PENALTY);
    p.stress = clamp((p.stress ?? 30) + 10);
    p.respect = clamp((p.respect ?? 60) - 8);
    if (!Array.isArray(p.memories)) p.memories = [];
    p.memories.unshift(`Nekat tetap membeli ${requestLabel} tanpa izin (${currentYear(state)})`);
  });
  state.char.stats.kebahagiaan = clamp((state.char.stats.kebahagiaan ?? 60) + PURCHASE_CONSTANTS.DEFY_HAPPY_PENALTY);
  state.char.reputation.keluarga = clamp((state.char.reputation.keluarga ?? 60) - 8);
  return {
    ok: true,
    paidSelf: cost,
    paidParent: 0,
    label: `Tetap beli sendiri (${rp(cost)})`,
    parentName: parents[0]?.name || 'Orang Tua',
    parentRole: parents[0]?.role || 'Orang Tua',
    relPenalty: PURCHASE_CONSTANTS.DEFY_REL_PENALTY,
    happyPenalty: PURCHASE_CONSTANTS.DEFY_HAPPY_PENALTY
  };
}

export function processPayment(state, cost, mode, selfAmount = 0, requestLabel = 'Keinginan', category = null) {
  if (!cost || cost <= 0) return { ok: true, paidSelf: 0, paidParent: 0, label: 'Gratis' };

  const age = Number(state.char.age) || 0;
  const isChildRestricted = age < PURCHASE_CONSTANTS.MIN_SELF_AGE;
  const needsPermission = age >= PURCHASE_CONSTANTS.MIN_SELF_AGE && age < PURCHASE_CONSTANTS.FREE_BUY_AGE;
  const isAdultBuyer = age >= PURCHASE_CONSTANTS.FREE_BUY_AGE;
  const parents = getParents(state);
  const rng = getRng(state);
  const cat = category || inferExpenseCategory(requestLabel);

  // Mode bypass internal ketika pemain memilih tombol "Tetap beli"
  if (mode === 'defy_self') {
    const def = defyParentPurchase(state, cost, requestLabel, cat);
    if (!def.ok) return def;
    return {
      ok: true,
      paidSelf: cost,
      paidParent: 0,
      defied: true,
      label: def.label
    };
  }

  // Di bawah 6 tahun: belum bisa membeli sendiri
  if (isChildRestricted) {
    return { ok: false, msg: `Usia di bawah ${PURCHASE_CONSTANTS.MIN_SELF_AGE} tahun belum bisa membeli barang sendiri.` };
  }

  const effectiveMode = mode || 'self';

  // Usia 17+: bebas membeli sendiri tanpa izin (kas + saldo rekening bank reguler dewasa)
  if (isAdultBuyer && effectiveMode === 'self') {
    const totalAvail = getAdultTotalLiquid(state);
    if (totalAvail < cost) {
      const kurang = cost - totalAvail;
      return { ok: false, msg: `Saldo tidak cukup (butuh ${rp(cost)}, kurang ${rp(kurang)}).` };
    }
    pullShortfallFromAdultBank(state, cost);
    const sp = spendMoney(state, cat, requestLabel, cost, { mandatory: false });
    if (!sp.ok) return sp;
    return { ok: true, paidSelf: cost, paidParent: 0, label: `Bayar sendiri (${rp(cost)})` };
  }

  // Cek ketersediaan orang tua
  if (state.char.kkStatus === 'dicoret') {
    const avail = isAdultBuyer ? getAdultTotalLiquid(state) : Math.max(0, state.finance.cash || 0);
    if (effectiveMode === 'self' && avail >= cost) {
      if (isAdultBuyer) pullShortfallFromAdultBank(state, cost);
      const sp = spendMoney(state, cat, requestLabel, cost, { mandatory: false });
      if (!sp.ok) return sp;
      return { ok: true, paidSelf: cost, paidParent: 0, label: `Bayar sendiri (${rp(cost)})` };
    }
    const rsn = 'Statusmu masih dicoret dari KK sehingga orang tua tidak menanggung biayamu.';
    return { ok: false, msg: rsn, parentRefusal: buildParentRefusal(state, requestLabel, rsn, cost, false) };
  }
  if (!parents.length) {
    const avail = isAdultBuyer ? getAdultTotalLiquid(state) : Math.max(0, state.finance.cash || 0);
    if (effectiveMode === 'self' && avail >= cost) {
      if (isAdultBuyer) pullShortfallFromAdultBank(state, cost);
      const sp = spendMoney(state, cat, requestLabel, cost, { mandatory: false });
      if (!sp.ok) return sp;
      return { ok: true, paidSelf: cost, paidParent: 0, label: `Bayar sendiri (${rp(cost)})` };
    }
    const kurang = Math.max(0, cost - avail);
    return { ok: false, msg: `Orang tua sudah tiada; kamu harus membiayai sendiri${kurang > 0 ? ` (kurang ${rp(kurang)})` : ''}.` };
  }

  let paySelf = 0;
  let needParent = cost;

  if (effectiveMode === 'self') {
    if (state.finance.cash < cost) {
      const kurang = cost - state.finance.cash;
      return { ok: false, msg: `Saldo sendiri tidak cukup (butuh ${rp(cost)}, kurang ${rp(kurang)}).` };
    }
    paySelf = cost;
    needParent = 0;
  } else if (effectiveMode === 'split') {
    const defaultHalf = Math.round(cost * PURCHASE_CONSTANTS.SPLIT_DEFAULT_RATIO);
    const desiredSelf = Number(selfAmount) > 0 ? Number(selfAmount) : defaultHalf;
    paySelf = Math.max(0, Math.min(state.finance.cash, Math.round(desiredSelf)));
    if (paySelf <= 0) return { ok: false, msg: 'Masukkan nominal uangmu sendiri yang lebih dari Rp 0 untuk bagi dua.' };
    if (paySelf >= cost) {
      paySelf = cost;
      needParent = 0;
    } else {
      needParent = cost - paySelf;
    }
  }

  // Evaluasi izin orang tua (dipengaruhi hubungan, harga barang, ekonomi keluarga [default])
  const yearlyInc = Math.max(getParentsSupportCapacity(state), 100000);
  const ratio = needParent / yearlyInc;
  const priceRatio = cost / yearlyInc;
  const isPoor = state.char.strata === 'miskin' || yearlyInc < 25000000;
  const isLowerMid = state.char.strata === 'menengah_bawah';
  const stingy = parents.some((p) => p.trait === 'pelit' || p.trait === 'cuek');
  const warm = parents.some((p) => p.trait === 'hangat' || p.trait === 'suportif');
  const avgStress = parents.reduce((a, b) => a + (b.stress || 30), 0) / parents.length;
  const avgClose = parents.reduce((a, b) => a + (b.closeness || 60), 0) / parents.length;

  let approveChance = 0.84;
  if (avgClose >= 75) approveChance += 0.12;
  else if (avgClose < 45) approveChance -= 0.30;
  else if (avgClose < 60) approveChance -= 0.12;

  if (needParent === 0) {
    // Bayar sendiri oleh anak usia 6-16 tetap butuh izin (dipengaruhi harga & hubungan)
    approveChance -= priceRatio > 0.25 ? 0.32 : priceRatio > 0.08 ? 0.14 : 0;
    if (stingy) approveChance -= 0.12;
    if (warm) approveChance += 0.08;
  } else {
    if (isPoor) approveChance -= 0.40;
    else if (isLowerMid) approveChance -= 0.16;
    if (ratio > 0.35) approveChance -= 0.52;
    else if (ratio > 0.15) approveChance -= 0.30;
    else if (ratio > 0.05) approveChance -= 0.12;
    if (stingy) approveChance -= 0.22;
    if (warm) approveChance += 0.12;
  }
  if (avgStress >= 70) approveChance -= 0.18;

  if (isAdultBuyer && effectiveMode === 'parent_full') {
    approveChance -= 0.22;
  } else if (isAdultBuyer && effectiveMode === 'split') {
    const selfShare = paySelf / cost;
    approveChance += 0.12 + selfShare * 0.22;
  } else if (needsPermission && effectiveMode === 'split') {
    approveChance += 0.08;
  }

  const hardBlock = needParent > 0 && ratio > 0.48;
  if (hardBlock || !rng.chance(clamp(approveChance * 100, 5, 96) / 100)) {
    const reason = needParent === 0
      ? (priceRatio > 0.08
          ? `${parents[0].name} menganggap harga ${requestLabel} (${rp(cost)}) terlalu mahal untuk usiamu.`
          : `${parents[0].name} belum mengizinkanmu membeli ${requestLabel} sekarang.`)
      : (isPoor || ratio > 0.15
          ? `Penghasilan orang tua (${rp(getParentsMonthlyIncome(state))}/bln) sedang ketat untuk menutupi ${rp(needParent)}.`
          : stingy
            ? `${parents[0].name} menolak karena merasa pengeluaran ${rp(needParent)} terlalu boros.`
            : isAdultBuyer && effectiveMode === 'parent_full'
              ? `${parents[0].name} mengingatkan bahwa kamu sudah dewasa (17+) dan sebaiknya ikut menanggung biayanya.`
              : `${parents[0].name} sedang stres soal anggaran rumah tangga dan menolak kali ini.`);
    const canDefy = needsPermission && state.finance.cash >= cost;
    return {
      ok: false,
      msg: reason,
      parentRefusal: buildParentRefusal(state, requestLabel, reason, needParent || cost, true, null, null, {
        allowDefy: canDefy,
        fullCost: cost,
        category: cat
      })
    };
  }

  if (paySelf > 0) {
    const lbl = needParent > 0 ? `${requestLabel} (bagian bagi dua)` : requestLabel;
    const sp = spendMoney(state, cat, lbl, paySelf, { mandatory: false });
    if (!sp.ok) return sp;
  }
  parents[0].stress = clamp((parents[0].stress || 30) + (ratio > 0.08 ? 5 : 2));
  if (isAdultBuyer && effectiveMode === 'parent_full') {
    parents[0].respect = clamp((parents[0].respect ?? 60) - 2);
  } else if (effectiveMode === 'split') {
    parents[0].respect = clamp((parents[0].respect ?? 60) + 2);
    parents[0].memories.unshift(`Bagi dua untuk ${requestLabel} (${currentYear(state)})`);
  }

  const label = needParent === 0
    ? `Bayar sendiri (${rp(paySelf)}, diizinkan ortu)`
    : effectiveMode === 'split'
      ? `Bagi dua (Kamu ${rp(paySelf)} + Ortu ${rp(needParent)})`
      : `Dibiayai Orang Tua (${rp(needParent)})`;

  return {
    ok: true,
    paidSelf: paySelf,
    paidParent: needParent,
    label
  };
}

export function evaluateStudyAbroadParentApproval(state, opts = {}) {
  const parents = getParents(state);
  const country = opts.country || 'luar negeri';
  const totalYearly = Math.max(0, Number(opts.totalYearly ?? ((opts.tuitionYearly || 0) + (opts.livingCostYearly || 0))) || 0);
  const isMandiri = (opts.fundingType || 'mandiri') === 'mandiri';

  if (parents.length === 0) {
    return {
      approved: true,
      score: 100,
      noParents: true,
      reasons: ['Tidak ada orang tua hidup yang mengharuskan restu keluarga.'],
      summary: 'Mandiri penuh tanpa wali'
    };
  }

  if (state.char.kkStatus === 'dicoret') {
    return {
      approved: false,
      score: 10,
      reasons: ['Hubungan keluarga terputus (KK dicoret).'],
      summary: 'Restu ditolak karena hubungan keluarga terputus'
    };
  }

  const avgClose = parents.reduce((s, p) => s + (p.closeness ?? 55), 0) / parents.length;
  const avgTrust = parents.reduce((s, p) => s + (p.trust ?? 55), 0) / parents.length;
  const avgOpen = parents.reduce((s, p) => s + (p.openMinded ?? 50), 0) / parents.length;
  const traits = state.char.traits || [];
  const cap = getParentsSupportCapacity(state);

  let score = Math.round(avgClose * 0.34 + avgTrust * 0.30 + avgOpen * 0.24);
  const blockingReasons = [];
  const supportPoints = [];

  if (avgClose < 50) blockingReasons.push('Kedekatan dengan orang tua masih rendah');
  if (avgTrust < 50) blockingReasons.push('Kepercayaan orang tua belum cukup kuat');
  if (avgOpen < 40) blockingReasons.push('Orang tua cenderung konservatif dan khawatir melepas ke luar negeri');

  if (traits.includes('Berbakti')) { score += 8; supportPoints.push('Sifat Berbakti membuat orang tua lebih tenang'); }
  if (traits.includes('Mandiri')) { score += 10; supportPoints.push('Sifat Mandiri meyakinkan orang tua'); }
  if (traits.includes('Gengsian') || traits.includes('Boros')) { score -= 10; blockingReasons.push('Orang tua khawatir kamu kurang hemat di perantauan'); }

  const liquidCash = getAdultTotalLiquid(state);
  if (isMandiri && totalYearly > 0) {
    if (cap >= totalYearly * 1.2 || liquidCash >= totalYearly) {
      score += 10;
      supportPoints.push('Kesiapan dana studi dinilai memadai');
    } else if (cap < totalYearly * 0.45 && liquidCash < totalYearly) {
      score -= 18;
      blockingReasons.push('Beban biaya kuliah & hidup luar negeri dinilai terlalu berat bagi keluarga');
    }
  } else {
    score += 12;
    supportPoints.push('Beasiswa meringankan beban biaya keluarga');
  }

  score = clamp(score, 0, 100);
  const minScore = Number(opts.minScore ?? 58);
  const approved = score >= minScore;
  const reasons = approved ? [...supportPoints, ...blockingReasons] : [...blockingReasons];

  return {
    approved,
    score,
    minScore,
    reasons,
    blockingReasons,
    supportPoints,
    summary: approved
      ? `Orang tua merestui rencana studi di ${country} (skor ${score}/${minScore}).`
      : `Orang tua belum merestui studi di ${country} (skor ${score}/${minScore}).`
  };
}


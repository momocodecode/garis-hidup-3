import { eraCost, rp } from '../data/eras.js?v=v13';
import { clamp } from './rng.js?v=v13';
import { currentYear, applyStatDelta } from './rules.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { addIncome, spendMoney, getLiquidFunds, spendLiquidMoney } from './finance-engine.js?v=v13';

// ===== 1. BPJS KESEHATAN & KRIS (Perpres 117/2026 efektif Des 2026) =====
export const BPJS_CLASSIC_TIERS = {
  kelas_1: { id: 'kelas_1', label: 'Kelas 1', monthly: 150000, subsidy: 0, total: 150000 },
  kelas_2: { id: 'kelas_2', label: 'Kelas 2', monthly: 100000, subsidy: 0, total: 100000 },
  kelas_3: { id: 'kelas_3', label: 'Kelas 3', monthly: 35000, subsidy: 7000, total: 42000 }
};

export const BPJS_KRIS_TIERS = {
  KRIS_A: { id: 'KRIS_A', label: 'KRIS A', monthly: 150000, subsidy: 0, total: 150000 },
  KRIS_B: { id: 'KRIS_B', label: 'KRIS B', monthly: 100000, subsidy: 0, total: 100000 },
  KRIS_C: { id: 'KRIS_C', label: 'KRIS C', monthly: 35000, subsidy: 7000, total: 42000 }
};

export function isKrisEraActive(year, monthIndex = null) {
  const y = Number(year) || 2024;
  if (monthIndex === null || monthIndex === undefined) return y >= 2026;
  const m = Number(monthIndex) || 0;
  return y > 2026 || (y === 2026 && m >= 11);
}

export function getBpjsSchemeMeta(year, monthIndex = 0) {
  if (isKrisEraActive(year, monthIndex)) {
    return { system: 'KRIS', label: 'KRIS (Perpres 117/2026)', tiers: BPJS_KRIS_TIERS };
  }
  return { system: 'KELAS', label: 'BPJS Kelas 1/2/3', tiers: BPJS_CLASSIC_TIERS };
}

export function getBpjsTierInfo(state, year = currentYear(state)) {
  const monthIdx = state?.char?.ageMonths || 0;
  const scheme = getBpjsSchemeMeta(year, monthIdx);
  const rawTier = state?.char?.bpjsTier || (scheme.system === 'KRIS' ? 'KRIS_C' : 'kelas_3');
  if (scheme.system === 'KRIS') {
    const mapped = rawTier === 'kelas_1' ? 'KRIS_A' : rawTier === 'kelas_2' ? 'KRIS_B' : rawTier === 'kelas_3' ? 'KRIS_C' : rawTier;
    return scheme.tiers[mapped] || BPJS_KRIS_TIERS.KRIS_C;
  }
  const mapped = rawTier === 'KRIS_A' ? 'kelas_1' : rawTier === 'KRIS_B' ? 'kelas_2' : rawTier === 'KRIS_C' ? 'kelas_3' : rawTier;
  return scheme.tiers[mapped] || BPJS_CLASSIC_TIERS.kelas_3;
}

export function ensureWniAdultState(state) {
  if (!state?.char) return null;
  const c = state.char;
  const year = currentYear(state);

  const krisMonth = (c.ageMonths || 0) > 0 ? c.ageMonths : null;
  if (!c.bpjsTier) {
    c.bpjsTier = isKrisEraActive(year, krisMonth) ? 'KRIS_C' : 'kelas_3';
  }
  if (typeof c.bpjsArrears !== 'number' || Number.isNaN(c.bpjsArrears)) c.bpjsArrears = 0;
  if (typeof c.bpjsPartialRestriction !== 'boolean') c.bpjsPartialRestriction = false;
  if (typeof c.bpjsSwitchedWithArrears !== 'boolean') c.bpjsSwitchedWithArrears = false;

  // DTSEN (Desil 1–10) untuk era 2025+
  if (!c.dtsen || typeof c.dtsen !== 'object') {
    const baseDesil = c.strata === 'miskin'
      ? 2
      : c.strata === 'menengah_bawah'
        ? 4
        : c.strata === 'menengah'
          ? 6
          : 9;
    c.dtsen = {
      desil: baseDesil,
      verifiedYear: year,
      misclassified: false,
      disputePending: false
    };
  }
  c.dtsen.desil = clamp(Math.round(c.dtsen.desil || 6), 1, 10);

  // Keuangan WNI Dewasa (JHT, Tapera, Pajak)
  if (state.finance) {
    if (typeof state.finance.jhtBalance !== 'number' || Number.isNaN(state.finance.jhtBalance)) state.finance.jhtBalance = 0;
    if (typeof state.finance.jhtContributionYears !== 'number') state.finance.jhtContributionYears = 0;
    if (typeof state.finance.lastPph21Paid !== 'number') state.finance.lastPph21Paid = 0;
    if (typeof state.finance.taperaOptIn !== 'boolean') state.finance.taperaOptIn = false;
  }

  // Lisensi WNI bertahap (KIA / e-KTP / IKD / NPWP / Coretax)
  if (c.licenses) {
    if (typeof c.licenses.kia !== 'boolean') c.licenses.kia = false;
    if (typeof c.licenses.ikd !== 'boolean') c.licenses.ikd = false;
    if (typeof c.licenses.ikdQrVerified !== 'boolean') c.licenses.ikdQrVerified = false;
    if (typeof c.licenses.ikdNeedsReverify !== 'boolean') c.licenses.ikdNeedsReverify = false;
    if (typeof c.licenses.ikdDeviceId !== 'string') c.licenses.ikdDeviceId = 'hp_utama';
    if (typeof c.licenses.npwp !== 'boolean') c.licenses.npwp = false;
    if (!c.licenses.npwpMode) c.licenses.npwpMode = year >= 2025 ? 'nik_coretax' : 'kartu_npwp';
  }

  // Sinkronisasi Media Sosial tunggal
  syncSocialMediaState(state);
  return c;
}

export function isBpjsActive(state) {
  const status = state?.char?.bpjsStatus;
  if (state?.char?.country && state.char.country !== 'Indonesia') return false;
  return status === 'ppu' || status === 'mandiri_aktif' || status === 'pbi_aktif';
}

export function switchBpjsSegment(state, nextStatus, tierId = null) {
  ensureWniAdultState(state);
  const c = state.char;
  const year = currentYear(state);
  if (c.country && c.country !== 'Indonesia') {
    return { ok: false, msg: 'BPJS Kesehatan hanya aktif selama berdomisili di Indonesia.' };
  }
  const prevArrears = c.bpjsArrears || 0;
  if (tierId) c.bpjsTier = tierId;
  if (isKrisEraActive(year, (c.ageMonths || 0) > 0 ? c.ageMonths : null) && prevArrears > 0 && nextStatus !== c.bpjsStatus) {
    c.bpjsPartialRestriction = true;
    c.bpjsSwitchedWithArrears = true;
    addLog(state, `Kamu berpindah segmen BPJS (${nextStatus}) saat masih ada tunggakan ${rp(prevArrears)}. Sesuai aturan KRIS, layanan sementara terbatas di FKTP & rawat jalan sampai tunggakan lunas.`, { tone: 'warn' });
  }
  c.bpjsStatus = nextStatus;
  return { ok: true, status: nextStatus, tier: getBpjsTierInfo(state, year), partialRestriction: c.bpjsPartialRestriction };
}

export function payBpjsArrears(state, year = currentYear(state)) {
  ensureWniAdultState(state);
  const c = state.char;
  const arrears = Math.max(0, Math.round(c.bpjsArrears || 0));
  if (arrears <= 0) return { ok: false, msg: 'Tidak ada tunggakan iuran BPJS Kesehatan.' };
  const sp = spendLiquidMoney(state, 'Kesehatan', 'Pelunasan tunggakan BPJS Kesehatan', arrears, { mandatory: false, year });
  if (!sp.ok) return sp;
  c.bpjsArrears = 0;
  c.bpjsPartialRestriction = false;
  c.bpjsSwitchedWithArrears = false;
  if (c.bpjsStatus === 'menunggak') c.bpjsStatus = 'mandiri_aktif';
  addLog(state, `Tunggakan BPJS Kesehatan sebesar ${rp(arrears)} lunas. Status layanan kembali aktif penuh.`, { tone: 'good' });
  return { ok: true, paid: arrears, status: c.bpjsStatus };
}

export function processAnnualBpjs(state, closedYear = currentYear(state)) {
  ensureWniAdultState(state);
  const c = state.char;
  if (c.country && c.country !== 'Indonesia') return { skipped: true, reason: 'abroad' };
  if ((c.age || 0) < 17) return { skipped: true, reason: 'minor' };
  if (c.bpjsStatus === 'ppu') {
    // Jika masih bekerja formal, iuran dipotong bersama pemberi kerja
    if (!state.career?.jobId) {
      c.bpjsStatus = 'mandiri_aktif';
      addLog(state, 'Setelah tidak lagi bekerja formal, status BPJS Kesehatan otomatis beralih ke peserta Mandiri (bayar iuran tahunan).', { tone: 'warn' });
    } else {
      return { skipped: false, status: 'ppu', paid: 0 };
    }
  }
  if (c.bpjsStatus === 'pbi_aktif') {
    if ((c.dtsen?.desil || 6) <= 4) return { skipped: false, status: 'pbi_aktif', paid: 0 };
    c.bpjsStatus = 'mandiri_aktif';
  }
  if (c.bpjsStatus === 'tidak_punya') return { skipped: true, reason: 'unregistered' };

  const tier = getBpjsTierInfo(state, closedYear);
  const annualFee = eraCost(tier.monthly * 12, closedYear);
  const krisMonth = (c.ageMonths || 0) > 0 ? c.ageMonths : null;
  const liquid = getLiquidFunds(state).total;

  // Bila status menunggak & ada tunggakan lama: arahkan ke pelunasan total (tunggakan + iuran) atau akumulasikan tunggakan
  if (c.bpjsStatus === 'menunggak' && (c.bpjsArrears || 0) > 0) {
    const totalDue = c.bpjsArrears + annualFee;
    if (liquid >= totalDue) {
      spendLiquidMoney(state, 'Kesehatan', `Pelunasan tunggakan & iuran BPJS ${tier.label}`, totalDue, { mandatory: false, year: closedYear });
      c.bpjsArrears = 0;
      c.bpjsStatus = 'mandiri_aktif';
      c.bpjsPartialRestriction = false;
      c.bpjsSwitchedWithArrears = false;
      addLog(state, `Seluruh tunggakan dan iuran BPJS ${tier.label} (${rp(totalDue)}) lunas. Kepesertaan kembali aktif penuh!`, { tone: 'good' });
      return { paid: totalDue, arrearsCleared: true, status: 'mandiri_aktif', tier: tier.label };
    }
    c.bpjsArrears += annualFee;
    if (isKrisEraActive(closedYear, krisMonth)) c.bpjsPartialRestriction = true;
    addLog(state, `Status BPJS masih menunggak; iuran tahunan ${rp(annualFee)} ditambahkan ke tunggakan (total ${rp(c.bpjsArrears)}). Lunasi tunggakan agar layanan aktif penuh.`, { tone: 'bad' });
    return { paid: 0, arrearsAdded: annualFee, status: 'menunggak', tier: tier.label };
  }

  if (liquid >= annualFee) {
    spendLiquidMoney(state, 'Kesehatan', `Iuran tahunan BPJS ${tier.label}`, annualFee, { mandatory: false, year: closedYear });
    if (c.bpjsStatus === 'menunggak' && (c.bpjsArrears || 0) === 0) {
      c.bpjsStatus = 'mandiri_aktif';
      c.bpjsPartialRestriction = false;
    }
    return { paid: annualFee, status: c.bpjsStatus, tier: tier.label };
  }
  c.bpjsArrears = (c.bpjsArrears || 0) + annualFee;
  c.bpjsStatus = 'menunggak';
  if (isKrisEraActive(closedYear, krisMonth)) {
    c.bpjsPartialRestriction = true;
  }
  addLog(state, `Kas & saldo rekening tidak cukup membayar iuran BPJS ${tier.label} (${rp(annualFee)}). Status menjadi menunggak; total tunggakan ${rp(c.bpjsArrears)}.`, { tone: 'bad' });
  return { paid: 0, arrearsAdded: annualFee, status: 'menunggak', tier: tier.label };
}

// ===== 2. DTSEN (Data Tunggal Sosial Ekonomi Nasional, 2025+) =====
export function getWelfareSystemLabel(year) {
  return (Number(year) || 2024) >= 2025 ? 'DTSEN' : 'DTKS/SKTM';
}

export function isEligibleDtsenAid(state, program = 'kipk') {
  ensureWniAdultState(state);
  const desil = state.char.dtsen?.desil || 6;
  if (program === 'kipk' || program === 'pbi') return desil <= 4;
  if (program === 'keringanan_ukt') return desil <= 5;
  return false;
}

export function resolveDtsenMisclassification(state, action = 'sanggah') {
  ensureWniAdultState(state);
  const dtsen = state.char.dtsen;
  const year = currentYear(state);
  if (action === 'sanggah') {
    const trueDesil = state.char.strata === 'miskin'
      ? 2
      : state.char.strata === 'menengah_bawah'
        ? 4
        : state.char.strata === 'menengah'
          ? 5
          : 8;
    dtsen.desil = trueDesil;
    dtsen.misclassified = false;
    dtsen.disputePending = false;
    dtsen.verifiedYear = year;
    if (trueDesil <= 4) {
      state.char.bpjsStatus = 'pbi_aktif';
    }
    applyStatDelta(state, { stres: -6, kebahagiaan: 6 });
    addLog(state, `Sanggahan data ${getWelfareSystemLabel(year)} disetujui! Peringkatmu dikoreksi menjadi Desil ${trueDesil}.`, { tone: 'good' });
    return { ok: true, desil: trueDesil, msg: `Data berhasil dikoreksi menjadi Desil ${trueDesil}.` };
  }
  dtsen.disputePending = false;
  addLog(state, 'Kamu membiarkan status desil sementara belum disanggah.', { tone: 'warn' });
  return { ok: true, desil: dtsen.desil, msg: 'Status desil dibiarkan apa adanya.' };
}

// ===== 3. JHT BPJS TK, TAPERA, NPWP/CORETAX & PPH 21 =====
export function getJpPensionAge(year) {
  const y = Number(year) || 2024;
  if (y < 2019) return 56;
  if (y <= 2021) return 57;
  if (y <= 2024) return 58;
  return 59;
}

export function isFormalJobForBpjsTk(career) {
  if (!career?.jobId) return false;
  if (career.isAbroadJob) return false;
  return Boolean(
    career.isAsn || career.isMil
    || ['korporat', 'bank', 'tech', 'industri', 'medis', 'bumn'].includes(career.sector || career.cat)
  );
}

export function accrueAnnualJht(state, annualGrossSalary) {
  ensureWniAdultState(state);
  if (!annualGrossSalary || annualGrossSalary <= 0) return 0;
  // Total iuran JHT 5.7% (3.7% perusahaan + 2% pekerja)
  const add = Math.round(annualGrossSalary * 0.057);
  state.finance.jhtBalance = (state.finance.jhtBalance || 0) + add;
  state.finance.jhtContributionYears = (state.finance.jhtContributionYears || 0) + 1;
  return add;
}

export function claimJhtBalance(state, reason = 'resign') {
  ensureWniAdultState(state);
  const bal = Math.max(0, Math.round(state.finance?.jhtBalance || 0));
  if (bal <= 0) return { ok: false, msg: 'Saldo JHT BPJS Ketenagakerjaan masih kosong.' };
  const allowed = reason === 'resign' || reason === 'phk' || reason === 'pensiun' || !state.career?.jobId || state.career?.retired;
  if (!allowed) {
    return { ok: false, msg: 'Klaim JHT penuh baru tersedia saat resign, PHK, atau pensiun.' };
  }
  state.finance.jhtBalance = 0;
  addIncome(state, 'Lainnya', `Klaim JHT BPJS TK (${reason})`, bal);
  addLog(state, `Klaim saldo JHT BPJS Ketenagakerjaan sebesar ${rp(bal)} berhasil cair ke kas.`, { tone: 'good' });
  return { ok: true, amount: bal };
}

export function registerNpwpCoretax(state) {
  ensureWniAdultState(state);
  const lic = state.char.licenses;
  const year = currentYear(state);
  if (!lic?.ktp) return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu sebelum aktivasi NPWP / Coretax.' };
  lic.npwp = true;
  lic.npwpMode = year >= 2025 ? 'nik_coretax' : 'kartu_npwp';
  lic.npwpYear = year;
  const label = year >= 2025 ? 'NIK = NPWP (Coretax DJP, bukti digital PDF tanpa kartu fisik)' : 'Kartu NPWP fisik DJP';
  addLog(state, `Pajak terdaftar resmi: ${label}.`, { tone: 'good' });
  return { ok: true, mode: lic.npwpMode, label };
}

export function computeAnnualPph21(annualIncome, year = 2024, { married = false, dependents = 0 } = {}) {
  const gross = Math.max(0, Math.round(annualIncome || 0));
  const ptkpBase = eraCost(54000000, year);
  const ptkpMarried = married ? eraCost(4500000, year) : 0;
  const ptkpDeps = Math.min(3, Math.max(0, dependents)) * eraCost(4500000, year);
  const ptkp = ptkpBase + ptkpMarried + ptkpDeps;
  const pkp = Math.max(0, gross - ptkp);
  if (pkp <= 0) return 0;

  // Tarif progresif UU HPP: 5% s.d 60jt, 15% 60-250jt, 25% 250-500jt, 30% 500jt-5M, 35% >5M
  const b1 = eraCost(60000000, year);
  const b2 = eraCost(250000000, year);
  const b3 = eraCost(500000000, year);
  const b4 = eraCost(5000000000, year);
  let tax = 0;
  let rem = pkp;
  const take = (limit, rate) => {
    const chunk = Math.min(rem, limit);
    if (chunk > 0) {
      tax += chunk * rate;
      rem -= chunk;
    }
  };
  take(b1, 0.05);
  take(b2 - b1, 0.15);
  take(b3 - b2, 0.25);
  take(b4 - b3, 0.30);
  if (rem > 0) tax += rem * 0.35;
  return Math.round(tax);
}

// ===== 4. PBB & KPR SUBSIDI / FLPP =====
export function computeAnnualPbb(prop) {
  if (!prop || typeof prop.value !== 'number') return 0;
  const rate = prop.isLand ? 0.0015 : 0.0025; // 0.15% tanah, 0.25% bangunan
  return Math.max(0, Math.round(prop.value * rate));
}

export function getFlppIncomeCapMonthly(year, cityRegion = 'Jawa') {
  const isMetro = /jabodetabek|jakarta|papua|bali|maluku/i.test(cityRegion || '');
  const baseCap = isMetro ? 8000000 : 7000000;
  return eraCost(baseCap, year);
}

export function canApplyFlpp(state, cityRegion = 'Jawa') {
  const year = currentYear(state);
  const fin = state?.finance || {};
  const lic = state?.char?.licenses || {};
  if ((state?.char?.age || 0) < 21) return { ok: false, reason: 'Minimal usia 21 tahun untuk KPR Subsidi / FLPP.' };
  if (state?.char?.country && state.char.country !== 'Indonesia') {
    return { ok: false, reason: 'KPR Subsidi / FLPP hanya tersedia untuk WNI yang berdomisili di Indonesia.' };
  }
  if (!lic.ktp) return { ok: false, reason: 'Wajib memiliki e-KTP terlebih dahulu.' };
  if (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler') {
    return { ok: false, reason: 'Wajib memiliki Rekening Bank dewasa aktif.' };
  }
  if (fin.everOwnedHouse || (fin.properties || []).some((p) => !p.isLand)) {
    return { ok: false, reason: 'FLPP hanya untuk pembeli rumah pertama (belum pernah memiliki rumah sebelumnya).' };
  }
  const monthlyIncome = (state.career?.salary || 0) + (state.career?.partTime?.salary || 0);
  const cap = getFlppIncomeCapMonthly(year, cityRegion);
  if (monthlyIncome <= 0) {
    return { ok: false, reason: 'Wajib memiliki penghasilan tetap/tercatat untuk mengajukan KPR FLPP.' };
  }
  if (monthlyIncome > cap) {
    return { ok: false, reason: `Penghasilan bulanan (${rp(monthlyIncome)}) melebihi batas maksimal FLPP (${rp(cap)}/bln).` };
  }
  return { ok: true, cap, monthlyIncome, rate: 0.05, maxTenorYears: 20 };
}

// ===== 5. MEDIA SOSIAL TERPADU & PENALTI DOXXING (2 TAHUN) =====
export function syncSocialMediaState(state) {
  if (!state?.char || !state?.finance) return null;
  const cSm = state.char.socialMedia;
  const fSm = state.finance.socialMedia;

  const base = {
    active: false,
    platform: null,
    accounts: [],
    followers: 0,
    postsThisYear: 0,
    doxxed: false,
    doxxedUntilYear: 0
  };
  const rawAccounts = Array.isArray(fSm?.accounts)
    ? fSm.accounts
    : (Array.isArray(cSm?.accounts) ? cSm.accounts : []);
  const seenKeys = new Set();
  const mergedAccounts = [];
  const normPlatId = (val) => {
    const s = String(val || '').trim().toLowerCase();
    if (!s) return '';
    if (s === 'instagram' || s === 'ig') return 'ig';
    if (s === 'tiktok' || s === 'tt' || s === 'tik') return 'tt';
    if (s === 'youtube' || s === 'yt' || s === 'you') return 'yt';
    if (s === 'x' || s === 'twitter' || s === 'tw') return 'x';
    return s;
  };
  for (const a of rawAccounts) {
    if (!a || typeof a !== 'object') continue;
    const platName = a.platform || a.name || a.id || 'Media Sosial';
    const normId = a.id || normPlatId(platName);
    const key = normPlatId(normId || platName);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    mergedAccounts.push({
      ...a,
      id: normId,
      name: a.name || platName,
      platform: a.platform || platName,
      followers: Math.max(0, Math.round(Number(a.followers) || 0)),
      verified: Boolean(a.verified || (Number(a.followers) || 0) >= 50000)
    });
  }

  const maxKnownFollowers = Math.max(Number(cSm?.followers) || 0, Number(fSm?.followers) || 0);
  const sumAccFollowers = mergedAccounts.reduce((s, a) => s + (a.followers || 0), 0);
  const primaryPlatform = fSm?.platform || cSm?.platform || mergedAccounts[0]?.platform || null;

  if (primaryPlatform) {
    const pKey = normPlatId(primaryPlatform);
    const existing = mergedAccounts.find((a) => normPlatId(a.id) === pKey || normPlatId(a.platform) === pKey || normPlatId(a.name) === pKey);
    if (!existing) {
      mergedAccounts.push({
        id: pKey || primaryPlatform.toLowerCase().slice(0, 3),
        platform: primaryPlatform,
        name: primaryPlatform,
        followers: maxKnownFollowers > 0 ? maxKnownFollowers : 0,
        verified: maxKnownFollowers >= 50000
      });
    } else if (maxKnownFollowers > sumAccFollowers) {
      existing.followers += (maxKnownFollowers - sumAccFollowers);
      if (existing.followers >= 50000) existing.verified = true;
    }
  }

  const followers = Math.max(maxKnownFollowers, mergedAccounts.reduce((s, a) => s + (a.followers || 0), 0));
  const doxxedUntilYear = Math.max(Number(cSm?.doxxedUntilYear) || 0, Number(fSm?.doxxedUntilYear) || 0);
  const curYear = currentYear(state);
  const doxxed = doxxedUntilYear > 0
    ? curYear <= doxxedUntilYear
    : Boolean(cSm?.doxxed || fSm?.doxxed);

  const unified = {
    ...base,
    ...(cSm && typeof cSm === 'object' ? cSm : {}),
    ...(fSm && typeof fSm === 'object' ? fSm : {}),
    active: Boolean(cSm?.active || fSm?.active || mergedAccounts.length > 0 || followers > 0),
    platform: primaryPlatform,
    accounts: mergedAccounts,
    followers,
    postsThisYear: Math.max(Number(cSm?.postsThisYear) || 0, Number(fSm?.postsThisYear) || 0),
    doxxed,
    doxxedUntilYear: doxxed ? (doxxedUntilYear || curYear + 2) : 0
  };

  // Satu referensi objek tunggal agar tidak pernah terpecah lagi
  state.finance.socialMedia = unified;
  state.char.socialMedia = unified;
  return unified;
}

export function isDoxxedActive(state) {
  const sm = syncSocialMediaState(state);
  if (!sm) return false;
  const year = currentYear(state);
  if (sm.doxxedUntilYear > 0 && year > sm.doxxedUntilYear) {
    sm.doxxed = false;
    sm.doxxedUntilYear = 0;
    return false;
  }
  return Boolean(sm.doxxed);
}

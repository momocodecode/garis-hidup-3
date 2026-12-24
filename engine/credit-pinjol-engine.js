import { LOAN_PRODUCTS, getSlikMeta } from '../data/assets-shop-data.js?v=v13';
import { getEraInfo, eraCost, rp } from '../data/eras.js?v=v13';
import { clamp } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, applyStatDelta, getParents, isInPrison } from './rules.js?v=v13';
import { ensureFinanceState, addIncome, spendMoney, getLiquidFunds, spendLiquidMoney } from './finance-engine.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';
import { syncSocialMediaState } from './wni-adult-engine.js?v=v13';

export function ensureCreditState(state) {
  const fin = ensureFinanceState(state);
  if (!fin) return null;

  if (typeof fin.slikCol !== 'number' || Number.isNaN(fin.slikCol)) fin.slikCol = 1;
  fin.slikCol = clamp(Math.round(fin.slikCol), 1, 5);
  if (typeof fin.slikCleanYears !== 'number' || Number.isNaN(fin.slikCleanYears)) fin.slikCleanYears = 0;

  if (!Array.isArray(fin.possessions)) fin.possessions = [];
  if (!Array.isArray(fin.vipPerks)) fin.vipPerks = [];
  if (!Array.isArray(fin.cookbook)) fin.cookbook = ['nasi_liwet'];
  if (!fin.premiumAssets || typeof fin.premiumAssets !== 'object') {
    fin.premiumAssets = { resort: null, museum: null, garage: null, zoo: null };
  }
  if (!fin.socialMedia || typeof fin.socialMedia !== 'object') {
    fin.socialMedia = { accounts: [], followers: 0, postsThisYear: 0, doxxed: false };
  }
  if (!Array.isArray(fin.socialMedia.accounts)) fin.socialMedia.accounts = [];
  syncSocialMediaState(state);
  if (typeof fin.lastPinjolYear !== 'number') fin.lastPinjolYear = null;
  if (!fin.investments || typeof fin.investments !== 'object') {
    fin.investments = { deposito: 0, reksadana: 0, saham: 0, sbn: 0 };
  }
  if (typeof fin.investments.sbn !== 'number' || Number.isNaN(fin.investments.sbn)) {
    fin.investments.sbn = 0;
  }

  // Migrasi ringan aset & pinjaman dari save lama
  for (const v of fin.vehicles) {
    if (typeof v.condition !== 'number' || Number.isNaN(v.condition)) v.condition = 96;
    if (!v.vehicleClass) v.vehicleClass = v.type || 'motor';
  }
  for (const p of fin.properties) {
    if (typeof p.condition !== 'number' || Number.isNaN(p.condition)) p.condition = 95;
    if (typeof p.rented !== 'boolean') p.rented = (p.monthlyRent || 0) > 0 && !p.isLand;
    if (typeof p.pbbArrears !== 'number' || Number.isNaN(p.pbbArrears)) p.pbbArrears = 0;
    if (typeof p.pbbMissedYears !== 'number' || Number.isNaN(p.pbbMissedYears)) p.pbbMissedYears = 0;
  }
  for (const item of fin.possessions) {
    if (typeof item.condition !== 'number' || Number.isNaN(item.condition)) item.condition = 96;
  }
  for (const ln of fin.loans) {
    if (!ln.kind) {
      if (ln.isBondPenalty) ln.kind = 'bond_penalty';
      else if (ln.isPinjol) ln.kind = 'pinjol_legal';
      else if (String(ln.label || '').toLowerCase().includes('kpr')) ln.kind = 'kpr';
      else ln.kind = 'bank';
    }
    if (ln.isBondPenalty) ln.kind = 'bond_penalty';
    if (typeof ln.principal !== 'number' || ln.principal <= 0) ln.principal = Math.max(1, Math.round(ln.amount || 0));
    if (typeof ln.reportsSlik !== 'boolean') ln.reportsSlik = ln.kind !== 'pinjol_ilegal';
    if (typeof ln.ojkCapped !== 'boolean') ln.ojkCapped = ln.kind === 'pinjol_legal';
    if (typeof ln.missedCount !== 'number') ln.missedCount = 0;
    if (typeof ln.paidThisYear !== 'boolean') ln.paidThisYear = false;
    if (typeof ln.tenorLeft !== 'number') {
      ln.tenorLeft = ln.kind === 'bond_penalty' ? 10 : ln.kind === 'kpr' ? 10 : ln.kind === 'leasing' ? 3 : 2;
    }
    if (typeof ln.annualInstallment !== 'number' || ln.annualInstallment <= 0) {
      ln.annualInstallment = Math.max(100000, Math.round(ln.amount / Math.max(1, ln.tenorLeft)));
    }
  }

  return fin;
}

export function canApproveOfficialCredit(state, maxCol = 3, opts = {}) {
  const fin = ensureCreditState(state);
  const year = currentYear(state);
  if (state.char.age < 18) {
    return { ok: false, reason: 'Kredit & cicilan resmi baru terbuka mulai usia 18 tahun.' };
  }
  if (!state.char.licenses?.ktp) {
    return { ok: false, reason: 'Wajib memiliki e-KTP terlebih dahulu untuk mengajukan kredit/cicilan resmi.' };
  }
  if (opts.kind === 'paylater' && year < 2018) {
    return { ok: false, reason: 'PayLater baru tersedia mulai era 2018+.' };
  }
  if (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler') {
    return { ok: false, reason: 'Wajib memiliki rekening bank reguler dewasa untuk mengajukan kredit/cicilan resmi.' };
  }
  const consumerLoans = (fin.loans || []).filter((l) => !l.isBondPenalty && l.kind !== 'bond_penalty');
  if (consumerLoans.length >= 3) {
    return { ok: false, reason: 'Batas maksimal 3 pinjaman/cicilan aktif tercapai. Lunasi salah satu terlebih dahulu.' };
  }
  if (fin.slikCol > maxCol) {
    const meta = getSlikMeta(fin.slikCol);
    return {
      ok: false,
      reason: `Ditolak SLIK OJK (${meta.label})! Lunasi tunggakan kredit resmi terlebih dahulu untuk memulihkan kolektibilitas.`
    };
  }
  return { ok: true };
}

export function createInstallmentLoan(state, opts) {
  const fin = ensureCreditState(state);
  const {
    kind = 'leasing',
    label = 'Cicilan Resmi',
    principal = 0,
    rate = 0.14,
    tenorYears = 3,
    linkedAssetId = null,
    linkedAssetType = null,
    linkedAssetName = null
  } = opts;

  const cleanPrincipal = Math.max(100000, Math.round(principal));
  const tenor = Math.max(1, Math.round(tenorYears));
  const annualInstallment = Math.max(100000, Math.round((cleanPrincipal * (1 + rate * Math.min(2, tenor * 0.45))) / tenor));
  const loan = {
    id: `ln_${kind}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    kind,
    label,
    principal: cleanPrincipal,
    amount: cleanPrincipal,
    rate,
    tenorLeft: tenor,
    annualInstallment,
    reportsSlik: kind !== 'pinjol_ilegal',
    ojkCapped: kind === 'pinjol_legal' || kind === 'paylater',
    isPinjol: kind === 'pinjol_legal' || kind === 'pinjol_ilegal',
    missedCount: 0,
    restructured: false,
    reportedOjk: false,
    linkedAssetId,
    linkedAssetType,
    linkedAssetName
  };
  fin.loans.push(loan);
  return loan;
}

export function takeLoanProduct(state, productId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengajukan pinjaman selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const normId = productId === 'pinjol' ? 'pinjol_legal' : productId;
  const prod = LOAN_PRODUCTS[normId];
  if (!prod) return { ok: false, msg: 'Produk pinjaman tidak ditemukan.' };

  const year = currentYear(state);
  const era = getEraInfo(year);
  if (state.char.age < (prod.minAge || 18)) {
    return { ok: false, msg: `${prod.name} baru terbuka mulai usia ${prod.minAge || 18}+ tahun.` };
  }
  if (!state.char.licenses?.ktp) {
    return { ok: false, msg: `Wajib memiliki e-KTP terlebih dahulu untuk mengajukan ${prod.name}.` };
  }
  const consumerLoans = (fin.loans || []).filter((l) => !l.isBondPenalty && l.kind !== 'bond_penalty');
  if (consumerLoans.length >= 3) {
    return { ok: false, msg: 'Batas maksimal 3 pinjaman/cicilan aktif sudah tercapai.' };
  }
  const isPinjolProd = prod.kind === 'pinjol_legal' || prod.kind === 'pinjol_ilegal';
  if (isPinjolProd && (!era.pinjol && year < (prod.minYear || 2018))) {
    return { ok: false, msg: `Pinjaman online baru tersedia mulai era ${prod.minYear || 2018}+.` };
  }
  if (isPinjolProd && fin.lastPinjolYear === year) {
    return { ok: false, msg: 'Batas maksimal 1 pinjaman online (pinjol) baru per tahun.' };
  }
  if (prod.requireJob && !state.career.jobId) {
    return { ok: false, msg: `${prod.name} mensyaratkan pekerjaan tetap & slip gaji aktif.` };
  }
  if (prod.reportsSlik) {
    const check = canApproveOfficialCredit(state, prod.slikMaxCol || 3, { kind: prod.kind });
    if (!check.ok) {
      const isSlikReject = fin.slikCol > (prod.slikMaxCol || 3);
      addLog(
        state,
        isSlikReject
          ? `Pengajuan ${prod.name} ditolak otomatis karena catatan SLIK OJK (${getSlikMeta(fin.slikCol).label}).`
          : `Pengajuan ${prod.name} ditolak: ${check.reason}`,
        {
          tone: 'warn',
          originSummary: isSlikReject
            ? 'Riwayat kredit SLIK OJK memengaruhi persetujuan pinjaman resmi'
            : 'Persyaratan administrasi (e-KTP, rekening bank, atau batas pinjaman) belum terpenuhi'
        }
      );
      return { ok: false, msg: check.reason };
    }
  }

  const principal = eraCost(prod.amount, year);
  const loan = createInstallmentLoan(state, {
    kind: prod.kind,
    label: prod.name,
    principal,
    rate: prod.rate,
    tenorYears: prod.tenorYears
  });
  loan.reportsSlik = Boolean(prod.reportsSlik);
  loan.ojkCapped = Boolean(prod.ojkCapped);
  loan.isPinjol = isPinjolProd;
  loan.paidThisYear = false;
  if (isPinjolProd) fin.lastPinjolYear = year;

  addIncome(state, 'Lainnya', `Pencairan ${prod.name}`, principal);
  addHabitSignal(state, 'boros', prod.kind === 'pinjol_ilegal' ? 2 : 1);

  const stressAdd = prod.kind === 'pinjol_ilegal' ? 14 : prod.kind === 'pinjol_legal' ? 8 : 4;
  applyStatDelta(state, { stres: stressAdd });

  if (prod.kind === 'pinjol_ilegal') {
    addLog(state, `Aku mencairkan ${prod.name} sebesar ${rp(principal)} tanpa verifikasi SLIK OJK. Aplikasi meminta izin akses kontak & galeri ponselku!`, {
      tone: 'bad',
      originSummary: 'Pinjol ilegal cair cepat tetapi berisiko bunga liar & teror sebar data'
    });
  } else if (prod.kind === 'pinjol_legal') {
    addLog(state, `Aku mencairkan ${prod.name} sebesar ${rp(principal)} (cicilan ±${rp(loan.annualInstallment)}/th, total bunga & denda dibatasi OJK maks 100% pokok).`, {
      tone: 'warn',
      originSummary: 'Pinjol legal diawasi OJK dan tercatat pada SLIK OJK'
    });
  } else {
    addLog(state, `Aku mencairkan ${prod.name} sebesar ${rp(principal)} (cicilan ±${rp(loan.annualInstallment)}/th).`);
  }

  return {
    ok: true,
    loan,
    resultCard: {
      title: `${prod.name} Cair`,
      ribbonTone: prod.kind === 'pinjol_ilegal' ? 'red' : prod.kind === 'pinjol_legal' ? 'amber' : 'mint',
      body: `Dana ${rp(principal)} masuk ke kas. Cicilan tahunan: ±${rp(loan.annualInstallment)}/th.${prod.kind === 'pinjol_ilegal' ? ' Hati-hati: telat bayar bisa memicu sebar data kontak!' : prod.kind === 'pinjol_legal' ? ' Terlapor di SLIK OJK (bunga/denda maks 100% pokok).' : ''}`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

export function payLoanInstallment(state, loanId, mode = 'installment') {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa melakukan pembayaran pinjaman selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const idx = fin.loans.findIndex((l) => l.id === loanId);
  if (idx < 0) return { ok: false, msg: 'Pinjaman/cicilan tidak ditemukan.' };
  const ln = fin.loans[idx];

  const targetAmt = mode === 'full'
    ? ln.amount
    : Math.min(ln.amount, ln.annualInstallment || ln.amount);

  const liquid = getLiquidFunds(state).total;
  if (liquid <= 0) {
    return { ok: false, msg: `Kas & saldo rekening masih kosong (butuh ${rp(targetAmt)}).` };
  }
  const pay = mode === 'full' ? Math.min(liquid, ln.amount) : Math.min(liquid, targetAmt);
  const cat = ln.kind === 'kpr' ? 'Properti dan KPR' : ln.kind === 'leasing' ? 'Kendaraan' : 'Lainnya';
  const sp = spendLiquidMoney(state, cat, `${mode === 'full' ? 'Pelunasan' : 'Cicilan'} ${ln.label}`, pay, { mandatory: false });
  if (!sp.ok) return sp;

  ln.amount = Math.max(0, Math.round(ln.amount - pay));
  if (pay >= (ln.annualInstallment || 0) * 0.7 || ln.amount === 0) {
    ln.missedCount = 0;
    ln.paidThisYear = true;
  }

  if (ln.amount <= 0) {
    fin.loans.splice(idx, 1);
    applyStatDelta(state, { stres: -8, kebahagiaan: 6 });
    // Melunasi utang resmi mempercepat pemulihan SLIK OJK
    if (ln.reportsSlik && fin.slikCol > 1 && !fin.loans.some((x) => x.reportsSlik && x.missedCount > 0)) {
      fin.slikCol = Math.max(1, fin.slikCol - 1);
      addLog(state, `Lunas! Seluruh sisa ${ln.label} (${rp(pay)}) telah dibayar. Catatan SLIK OJK membaik ke ${getSlikMeta(fin.slikCol).label}.`, {
        tone: 'good',
        originSummary: 'Pelunasan kredit resmi memperbaiki kolektibilitas SLIK OJK'
      });
    } else {
      addLog(state, `Lunas! Aku melunasi seluruh sisa ${ln.label} sebesar ${rp(pay)}.`, { tone: 'good' });
    }
    return {
      ok: true,
      paidOff: true,
      resultCard: {
        title: 'Cicilan Lunas!',
        ribbonTone: 'mint',
        body: `${ln.label} telah lunas sepenuhnya.`,
        barLabel: 'Stres',
        barValue: state.char.hidden.stres
      }
    };
  }

  addLog(state, `Aku membayar cicilan ${ln.label} sebesar ${rp(pay)} (sisa ${rp(ln.amount)}).`);
  return {
    ok: true,
    paidOff: false,
    resultCard: {
      title: 'Cicilan Dibayar',
      body: `Dibayar ${rp(pay)}. Sisa ${ln.label}: ${rp(ln.amount)}.`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

export function restructureLoan(state, loanId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengajukan restrukturisasi selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const ln = fin.loans.find((l) => l.id === loanId);
  if (!ln) return { ok: false, msg: 'Pinjaman tidak ditemukan.' };
  if (!ln.reportsSlik) {
    return { ok: false, msg: 'Pinjol ilegal tidak mengenal restrukturisasi resmi OJK.' };
  }
  if (ln.restructured) {
    return { ok: false, msg: 'Pinjaman ini sudah pernah direstrukturisasi.' };
  }
  ln.restructured = true;
  ln.tenorLeft = (ln.tenorLeft || 2) + 2;
  ln.annualInstallment = Math.max(150000, Math.round((ln.annualInstallment || ln.amount) * 0.65));
  ln.rate = Math.max(0.06, Number((ln.rate * 0.78).toFixed(2)));
  ln.missedCount = Math.max(0, (ln.missedCount || 0) - 1);
  applyStatDelta(state, { stres: -6 });
  addLog(state, `Restrukturisasi ${ln.label} disetujui! Cicilan tahunan turun menjadi ${rp(ln.annualInstallment)}/th dengan tenor diperpanjang.`, {
    tone: 'good',
    originSummary: 'Restrukturisasi resmi OJK meringankan cicilan & mencegah penagihan lanjutan'
  });
  return {
    ok: true,
    resultCard: {
      title: 'Restrukturisasi Disetujui',
      ribbonTone: 'mint',
      body: `Cicilan ${ln.label} kini lebih ringan (${rp(ln.annualInstallment)}/th) dan tenor bertambah +2 tahun.`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

export function reportIllegalPinjol(state, loanId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengirim laporan Satgas Pasti OJK selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const ln = fin.loans.find((l) => l.id === loanId);
  if (!ln) return { ok: false, msg: 'Pinjaman tidak ditemukan.' };
  if (ln.kind !== 'pinjol_ilegal') {
    return { ok: false, msg: 'Laporan Satgas Pasti OJK khusus untuk pinjol ilegal tanpa izin.' };
  }
  if (ln.reportedOjk) {
    return { ok: false, msg: 'Pinjol ilegal ini sudah dilaporkan ke Satgas Pasti OJK & Polisi.' };
  }
  ln.reportedOjk = true;
  ln.missedCount = 0;
  // Penghentian teror & penghapusan bunga liar yang membengkak; pokok masih tersisa jika ingin diselesaikan damai, atau dianggap diblokir
  ln.amount = Math.min(ln.amount, ln.principal);
  ln.rate = 0;
  applyStatDelta(state, { stres: -12, kebahagiaan: 4 });
  addLog(state, `Aku melaporkan ${ln.label} ke Satgas Pasti OJK & Kepolisian dengan bukti tangkapan layar teror. Aplikasi diblokir dan teror kontak berhenti!`, {
    tone: 'good',
    originSummary: 'Laporan Satgas Pasti OJK menghentikan teror & bunga liar pinjol ilegal'
  });
  return {
    ok: true,
    resultCard: {
      title: 'Dilaporkan ke Satgas Pasti OJK!',
      ribbonTone: 'mint',
      body: 'Bukti teror diterima. Nomor penagih diblokir, bunga liar dihentikan, dan stresmu langsung turun.',
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

function applyIllegalDoxxingDamage(state, ln) {
  const fin = ensureCreditState(state);
  const sm = syncSocialMediaState(state);
  sm.doxxed = true;
  sm.doxxedUntilYear = currentYear(state) + 2;
  const affectedNames = [];

  const parents = getParents(state);
  parents.forEach((p) => {
    p.closeness = clamp(p.closeness - 10);
    p.stress = clamp((p.stress ?? 30) + 14);
    p.memories = p.memories || [];
    p.memories.unshift(`Diteror penagih pinjol ilegal gara-gara utangku (${currentYear(state)})`);
    affectedNames.push(p.name);
  });

  const friends = (state.npcs || []).filter((n) => n.group === 'friends' && n.alive && !n.isEnemy).slice(0, 2);
  friends.forEach((f) => {
    f.closeness = clamp(f.closeness - 12);
    f.memories = f.memories || [];
    f.memories.unshift(`Dihubungi penagih pinjol ilegal tentang utangku (${currentYear(state)})`);
    affectedNames.push(f.name);
  });

  let bossWarn = '';
  if (state.career?.jobId) {
    state.career.spKantor = Math.min(3, (state.career.spKantor || 0) + 1);
    const boss = (state.career.coworkers || []).find((c) => c.isBoss);
    if (boss) {
      boss.closeness = clamp(boss.closeness - 12);
      affectedNames.push(`${boss.name} (Atasan)`);
    }
    bossWarn = ` Pihak HRD kantor juga ditelepon hingga aku kena SP ${state.career.spKantor}/3!`;
  }

  applyStatDelta(state, { stres: 16, kebahagiaan: -10, repKampung: -14, repSekolah: -12 });
  addLog(state, `TEROR PINJOL ILEGAL! Penagih ${ln.label} menyebar data & fotoku ke ${affectedNames.length ? affectedNames.join(', ') : 'kontak ponselku'}.${bossWarn}`, {
    tone: 'bad',
    originSummary: 'Gagal bayar pinjol ilegal memicu sebar data ke keluarga, teman, dan kantor'
  });

  return { affectedNames, bossWarn };
}

export function processAnnualLoansAndCredit(state, closedYear) {
  const fin = ensureCreditState(state);
  if (!fin.loans.length) {
    if (fin.slikCol > 1) {
      fin.slikCleanYears = (fin.slikCleanYears || 0) + 1;
      if (fin.slikCleanYears >= 1) {
        fin.slikCol = Math.max(1, fin.slikCol - 1);
        fin.slikCleanYears = 0;
        addLog(state, `Bebas tunggakan tahun ini! Status SLIK OJK-ku membaik ke ${getSlikMeta(fin.slikCol).label}.`, { tone: 'good' });
      }
    }
    return;
  }

  let anyOfficialMissed = false;
  const toRemove = new Set();

  for (const ln of fin.loans) {
    if (ln.amount <= 0) {
      toRemove.add(ln.id);
      continue;
    }

    // Jika pinjol ilegal sudah dilaporkan ke Satgas Pasti OJK, bunga liar & teror dihentikan
    if (ln.kind === 'pinjol_ilegal' && ln.reportedOjk) {
      continue;
    }

    // 1. Jika sudah dibayar manual tahun ini, lewati penagihan otomatis tahunan & reset flag
    if (ln.paidThisYear) {
      ln.paidThisYear = false;
      ln.tenorLeft = Math.max(0, (ln.tenorLeft || 1) - 1);
      continue;
    }

    // 2. Akrual bunga tahunan (Pinjol Legal OJK dibatasi maks 100% pokok sesuai SEOJK 19/2023!)
    const rate = typeof ln.rate === 'number' ? ln.rate : 0.12;
    const rawNext = Math.round(ln.amount * (1 + rate));
    if (ln.ojkCapped) {
      const cap = Math.round((ln.principal || ln.amount) * 2);
      ln.amount = Math.min(cap, rawNext);
    } else {
      ln.amount = rawNext;
    }

    // 3. Potong cicilan tahunan otomatis bila kas mencukupi
    const due = Math.min(ln.amount, ln.annualInstallment || Math.ceil(ln.amount / Math.max(1, ln.tenorLeft || 2)));
    const cat = ln.kind === 'kpr' ? 'Properti dan KPR' : ln.kind === 'leasing' ? 'Kendaraan' : 'Lainnya';

    if (getLiquidFunds(state).total >= due) {
      spendLiquidMoney(state, cat, `Cicilan tahunan ${ln.label}`, due, { mandatory: false, year: closedYear });
      ln.amount = Math.max(0, ln.amount - due);
      ln.tenorLeft = Math.max(0, (ln.tenorLeft || 1) - 1);
      ln.missedCount = 0;
      if (ln.amount <= 0) {
        toRemove.add(ln.id);
        addLog(state, `Cicilan ${ln.label} resmi lunas tahun ini!`, { tone: 'good' });
      }
      continue;
    }

    // 3. GAGAL BAYAR / TELAT CICILAN!
    ln.missedCount = (ln.missedCount || 0) + 1;

    if (ln.reportsSlik) {
      anyOfficialMissed = true;
      const prevCol = fin.slikCol;
      fin.slikCol = Math.min(5, (fin.slikCol || 1) + 1);
      fin.slikCleanYears = 0;

      // Denda keterlambatan resmi (tetap hormati batas 100% pokok untuk OJK)
      const penalty = Math.round(due * 0.08);
      if (ln.ojkCapped) {
        ln.amount = Math.min(Math.round((ln.principal || ln.amount) * 2), ln.amount + penalty);
      } else {
        ln.amount += penalty;
      }

      applyStatDelta(state, { stres: 8 });
      addLog(state, `Telat bayar cicilan ${ln.label} (tagihan ${rp(due)}). SLIK OJK turun dari Kol ${prevCol} ke ${getSlikMeta(fin.slikCol).label}!`, {
        tone: 'bad',
        originSummary: 'Gagal bayar cicilan resmi menurunkan kolektibilitas SLIK OJK'
      });

      if (ln.kind === 'leasing' && ln.missedCount >= 2 && ln.linkedAssetId) {
        state.modalQueue.push({
          type: 'leasing_repo_incident',
          loanId: ln.id,
          due,
          assetId: ln.linkedAssetId,
          assetName: ln.linkedAssetName || ln.label
        });
      } else if (ln.kind === 'kpr' && ln.missedCount >= 3 && ln.linkedAssetId) {
        state.modalQueue.push({
          type: 'kpr_foreclosure_incident',
          loanId: ln.id,
          due,
          assetId: ln.linkedAssetId,
          assetName: ln.linkedAssetName || ln.label
        });
      } else {
        state.modalQueue.push({
          type: 'debt_collector_incident',
          loanId: ln.id,
          loanLabel: ln.label,
          kind: ln.kind,
          due,
          remaining: ln.amount,
          slikCol: fin.slikCol,
          canRestructure: !ln.restructured
        });
      }
    } else {
      // PINJOL ILEGAL: tidak lapor SLIK OJK, bunga/denda liar tanpa batas, teror sebar data!
      ln.amount = Math.round(ln.amount * 1.25);
      const dmg = applyIllegalDoxxingDamage(state, ln);
      state.modalQueue.push({
        type: 'pinjol_illegal_doxxing',
        loanId: ln.id,
        loanLabel: ln.label,
        principal: ln.principal,
        remaining: ln.amount,
        affectedNames: dmg.affectedNames,
        bossWarn: dmg.bossWarn
      });
    }
  }

  if (toRemove.size > 0) {
    fin.loans = fin.loans.filter((l) => !toRemove.has(l.id));
  }

  // Pemulihan bertahap SLIK OJK jika tidak ada tunggakan resmi tahun ini
  if (!anyOfficialMissed && fin.slikCol > 1 && !fin.loans.some((l) => l.reportsSlik && l.missedCount > 0)) {
    fin.slikCleanYears = (fin.slikCleanYears || 0) + 1;
    if (fin.slikCleanYears >= 2) {
      fin.slikCol = Math.max(1, fin.slikCol - 1);
      fin.slikCleanYears = 0;
      addLog(state, `Pembayaran cicilan lancar selama 2 tahun! Status SLIK OJK membaik ke ${getSlikMeta(fin.slikCol).label}.`, { tone: 'good' });
    }
  }
}

export function resolveCreditIncident(state, incidentType, loanId, choice) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa memproses insiden pinjaman selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const idx = fin.loans.findIndex((l) => l.id === loanId);
  const ln = idx >= 0 ? fin.loans[idx] : null;

  if (incidentType === 'debt_collector_incident') {
    if (!ln) return { ok: true, msg: 'Tagihan sudah tidak aktif.' };
    if (choice === 'pay_partial') {
      const liquid = getLiquidFunds(state).total;
      const payAmt = Math.min(liquid, Math.max(100000, Math.round((ln.annualInstallment || ln.amount) * 0.5)));
      if (payAmt <= 0 || liquid <= 0) {
        return { ok: false, msg: 'Kas & saldo rekening kosong, tidak bisa membayar sebagian saat ini.' };
      }
      spendLiquidMoney(state, 'Lainnya', `Bayar sebagian ke DC resmi (${ln.label})`, payAmt, { mandatory: false });
      ln.amount = Math.max(0, ln.amount - payAmt);
      ln.missedCount = Math.max(0, ln.missedCount - 1);
      if (ln.amount <= 0) fin.loans.splice(idx, 1);
      applyStatDelta(state, { stres: -4 });
      addLog(state, `Aku menyetor ${rp(payAmt)} ke petugas penagihan resmi (bersertifikat AFPI) untuk ${ln.label}. Penagihan berlangsung tertib sesuai aturan OJK.`, { tone: 'good' });
      return { ok: true, msg: `Disetor ${rp(payAmt)} ke petugas resmi.` };
    }
    if (choice === 'restructure') {
      return restructureLoan(state, loanId);
    }
    // ignore
    fin.slikCol = Math.min(5, fin.slikCol + 1);
    applyStatDelta(state, { stres: 6, repKampung: -3 });
    addLog(state, `Aku mengabaikan surat peringatan resmi ${ln.label}. Kolektibilitas SLIK OJK memburuk ke ${getSlikMeta(fin.slikCol).label}.`, { tone: 'bad' });
    return { ok: true, msg: `SLIK OJK memburuk ke ${getSlikMeta(fin.slikCol).label}.` };
  }

  if (incidentType === 'leasing_repo_incident') {
    if (!ln) return { ok: true, msg: 'Tagihan leasing sudah selesai.' };
    if (choice === 'pay_arrears') {
      const need = Math.min(ln.amount, ln.annualInstallment || ln.amount);
      const liquid = getLiquidFunds(state).total;
      if (liquid < need) {
        return { ok: false, msg: `Kas & saldo rekening belum cukup (butuh ${rp(need)}, tersedia ${rp(liquid)}).` };
      }
      spendLiquidMoney(state, 'Kendaraan', `Pelunasan tunggakan ${ln.label}`, need, { mandatory: false });
      ln.amount = Math.max(0, ln.amount - need);
      ln.missedCount = 0;
      if (ln.amount <= 0) fin.loans.splice(idx, 1);
      addLog(state, `Aku segera melunasi tunggakan ${rp(need)} sehingga kendaraan ${ln.linkedAssetName || ''} batal ditarik leasing!`, { tone: 'good' });
      return { ok: true, msg: 'Kendaraan selamat dari penarikan!' };
    }
    // surrender / repo by Mata Elang
    const vIdx = fin.vehicles.findIndex((v) => v.id === ln.linkedAssetId);
    const removed = vIdx >= 0 ? fin.vehicles.splice(vIdx, 1)[0] : null;
    fin.loans.splice(idx, 1);
    fin.slikCol = Math.min(5, fin.slikCol + 1);
    applyStatDelta(state, { kebahagiaan: -14, stres: 12, repKampung: -8 });
    addLog(state, `Kendaraan ${removed?.name || ln.linkedAssetName || 'milikku'} ditarik paksa pihak leasing (Mata Elang) karena menunggak 2 tahun berturut-turut! SLIK OJK tercatat ${getSlikMeta(fin.slikCol).label}.`, {
      tone: 'bad',
      originSummary: 'Gagal bayar leasing berujung penarikan kendaraan & catatan buruk SLIK OJK'
    });
    return { ok: true, msg: 'Kendaraan ditarik pihak leasing.' };
  }

  if (incidentType === 'kpr_foreclosure_incident') {
    if (!ln) return { ok: true, msg: 'KPR sudah tidak aktif.' };
    if (choice === 'pay_arrears') {
      const need = Math.min(ln.amount, ln.annualInstallment || ln.amount);
      if (getLiquidFunds(state).total < need) return { ok: false, msg: `Kas & saldo rekening tidak cukup (butuh ${rp(need)}).` };
      spendLiquidMoney(state, 'Properti dan KPR', `Pelunasan tunggakan ${ln.label}`, need, { mandatory: false });
      ln.amount = Math.max(0, ln.amount - need);
      ln.missedCount = 0;
      if (ln.amount <= 0) fin.loans.splice(idx, 1);
      addLog(state, `Aku melunasi tunggakan KPR ${rp(need)} sehingga properti selamat dari sita lelang bank!`, { tone: 'good' });
      return { ok: true, msg: 'Properti batal disita bank!' };
    }
    const pIdx = fin.properties.findIndex((p) => p.id === ln.linkedAssetId);
    const removed = pIdx >= 0 ? fin.properties.splice(pIdx, 1)[0] : null;
    fin.loans.splice(idx, 1);
    fin.slikCol = 5;
    applyStatDelta(state, { kebahagiaan: -20, stres: 18, repKeluarga: -10 });
    addLog(state, `Bank menyita & melelang ${removed?.name || ln.linkedAssetName || 'propertiku'} akibat kredit KPR macet 3 tahun. Status SLIK OJK kini Kol 5 (Blacklist).`, {
      tone: 'bad',
      originSummary: 'Kredit KPR macet menyebabkan penyitaan properti & blacklist SLIK OJK'
    });
    return { ok: true, msg: 'Properti disita & dilelang bank.' };
  }

  if (incidentType === 'pinjol_illegal_doxxing') {
    if (!ln) return { ok: true, msg: 'Pinjaman sudah selesai.' };
    if (choice === 'pay_principal') {
      const settle = Math.min(ln.amount, ln.principal || ln.amount);
      if (getLiquidFunds(state).total < settle) {
        return { ok: false, msg: `Kas & saldo rekening tidak cukup untuk melunasi pokok ${rp(settle)}.` };
      }
      spendLiquidMoney(state, 'Lainnya', `Negosiasi pelunasan pokok ${ln.label}`, settle, { mandatory: false });
      fin.loans.splice(idx, 1);
      applyStatDelta(state, { stres: -8 });
      addLog(state, `Aku bernegosiasi membayar pokok ${rp(settle)} dan melunasi ${ln.label} agar teror tidak berlanjut.`, { tone: 'good' });
      return { ok: true, msg: `Pokok ${rp(settle)} dibayar & pinjaman ditutup.` };
    }
    if (choice === 'report_ojk') {
      return reportIllegalPinjol(state, loanId);
    }
    // ignore / ganti nomor
    applyStatDelta(state, { stres: 8, repKampung: -5 });
    addLog(state, 'Aku mengganti nomor ponsel dan memblokir penagih pinjol ilegal, namun bunganya terus membengkak dan mereka masih mencari celah meneror.', { tone: 'warn' });
    return { ok: true, msg: 'Nomor diganti, namun ancaman teror tahun depan masih mengintai.' };
  }

  return { ok: false, msg: 'Insiden kredit tidak dikenali.' };
}

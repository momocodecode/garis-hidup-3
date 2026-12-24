import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, LIFESTYLE_DEFAULT_ID, getLifestyleById } from '../data/finance-data.js?v=v13';
import { rp, eraCost, getSeason } from '../data/eras.js?v=v13';
import { getAbroadEconomyProfile } from '../data/abroad-jobs-data.js?v=v13';
import { currentYear, applyStatDelta, getParents } from './rules.js?v=v13';
import { addLog } from './journal.js?v=v13';

function normalizeCategory(type, category) {
  const list = type === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (list.includes(category)) return category;
  return 'Lainnya';
}

function makeTxId(year, indexOneBased) {
  return `TRX-${year}-${String(indexOneBased).padStart(3, '0')}`;
}

function getTxContext(state, year) {
  const age = state?.char?.age ?? 0;
  const ageMonths = state?.char?.ageMonths ?? 0;
  const religion = state?.char?.religion || 'Islam';
  return {
    age,
    season: getSeason(year, ageMonths, religion)
  };
}

export function ensureFinanceState(state, targetYear = null) {
  if (!state || !state.finance) return null;
  const fin = state.finance;
  const year = targetYear ?? currentYear(state);

  if (typeof fin.cash !== 'number' || Number.isNaN(fin.cash)) fin.cash = 0;
  if (typeof fin.debt !== 'number' || Number.isNaN(fin.debt)) fin.debt = 0;
  if (!fin.bankAccount || typeof fin.bankAccount !== 'object') {
    fin.bankAccount = {
      opened: false,
      type: 'none', // 'none' | 'simpel' | 'reguler'
      bankName: null,
      balance: 0,
      openedYear: null,
      dormantYears: 0
    };
  }
  if (typeof fin.bankAccount.balance !== 'number' || Number.isNaN(fin.bankAccount.balance)) fin.bankAccount.balance = 0;
  if (typeof fin.bankAccount.dormantYears !== 'number' || Number.isNaN(fin.bankAccount.dormantYears)) fin.bankAccount.dormantYears = 0;
  if (typeof fin.jhtBalance !== 'number' || Number.isNaN(fin.jhtBalance)) fin.jhtBalance = 0;
  if (typeof fin.everOwnedHouse !== 'boolean') {
    fin.everOwnedHouse = Array.isArray(fin.properties) && fin.properties.some((p) => p && !p.isLand);
  }

  // Migrasi save lama bila kas sempat minus: pindahkan minus ke Utang tanpa mengarang riwayat lama
  if (fin.cash < 0) {
    fin.debt += Math.abs(Math.round(fin.cash));
    fin.cash = 0;
  }

  if (!fin.ledger || typeof fin.ledger !== 'object') {
    fin.ledger = {};
  }
  if (!fin.lifestyle) fin.lifestyle = LIFESTYLE_DEFAULT_ID;
  if (!fin.lastCashflow) fin.lastCashflow = { income: 0, expense: 0, net: 0 };
  if (fin.lastYearSummary === undefined) fin.lastYearSummary = null;
  if (!Array.isArray(fin.vehicles)) fin.vehicles = [];
  if (!Array.isArray(fin.properties)) fin.properties = [];
  if (!Array.isArray(fin.possessions)) fin.possessions = [];
  if (!Array.isArray(fin.loans)) fin.loans = [];
  if (typeof fin.slikCol !== 'number' || Number.isNaN(fin.slikCol)) fin.slikCol = 1;
  if (typeof fin.slikCleanYears !== 'number' || Number.isNaN(fin.slikCleanYears)) fin.slikCleanYears = 0;
  if (!Array.isArray(fin.vipPerks)) fin.vipPerks = [];
  if (!Array.isArray(fin.cookbook)) fin.cookbook = ['nasi_liwet'];
  if (!fin.premiumAssets || typeof fin.premiumAssets !== 'object') {
    fin.premiumAssets = { resort: null, museum: null, garage: null, zoo: null };
  }
  if (!fin.socialMedia || typeof fin.socialMedia !== 'object') {
    fin.socialMedia = { accounts: [], followers: 0, postsThisYear: 0, doxxed: false };
  }
  if (!fin.investments || typeof fin.investments !== 'object') {
    fin.investments = { deposito: 0, reksadana: 0, saham: 0, sbn: 0 };
  }
  if (typeof fin.investments.sbn !== 'number' || Number.isNaN(fin.investments.sbn)) fin.investments.sbn = 0;
  if (typeof fin.goldGrams !== 'number' || Number.isNaN(fin.goldGrams)) fin.goldGrams = 0;

  ensureYearLedger(state, year);
  return fin;
}

export function ensureYearLedger(state, year) {
  const fin = state.finance;
  const key = String(year);
  if (!fin.ledger[key]) {
    fin.ledger[key] = {
      year,
      openingBalance: Math.round(fin.cash || 0),
      totalIn: 0,
      totalOut: 0,
      closingBalance: Math.round(fin.cash || 0),
      debtAdded: 0,
      entries: []
    };
  }
  return fin.ledger[key];
}

/**
 * SATU FUNGSI PENCATAT TUNGGAL untuk semua perubahan uang di seluruh game.
 * Menjamin invarian: openingBalance + totalIn - totalOut === closingBalance === state.finance.cash
 *
 * opts:
 *  - type: 'in' | 'out'
 *  - category: salah satu INCOME_CATEGORIES / EXPENSE_CATEGORIES
 *  - desc: keterangan singkat
 *  - amount: nominal positif (>= 0)
 *  - mandatory: boolean (true = wajib -> kurangnya masuk Utang; false = pilihan -> ditolak jika kas kurang)
 *  - skipAutoDebtRepay: boolean (internal saat melunasi utang)
 */
export function recordCashTransaction(state, opts = {}) {
  const year = opts.year ?? currentYear(state);
  const fin = ensureFinanceState(state, year);
  const rec = ensureYearLedger(state, year);
  const type = opts.type === 'in' ? 'in' : 'out';
  const cat = normalizeCategory(type, opts.category || 'Lainnya');
  const desc = opts.desc || cat;
  const rawAmount = Math.max(0, Math.round(Number(opts.amount) || 0));
  const ctxMeta = getTxContext(state, year);

  if (rawAmount === 0) {
    return { ok: true, amount: 0, paidCash: 0, debtAdded: 0, debtRepaid: 0 };
  }

  if (type === 'in') {
    fin.cash += rawAmount;
    rec.totalIn += rawAmount;
    rec.closingBalance = fin.cash;
    rec.entries.push({
      id: makeTxId(year, rec.entries.length + 1),
      year,
      age: ctxMeta.age,
      season: ctxMeta.season,
      type: 'in',
      category: cat,
      desc,
      amount: rawAmount,
      billedAmount: rawAmount,
      debtAdded: 0,
      mandatory: Boolean(opts.mandatory),
      isInternalTransfer: Boolean(opts.isInternalTransfer),
      balanceAfter: fin.cash
    });

    // Potong Utang otomatis dari pemasukan berikutnya [default]
    let debtRepaid = 0;
    if (!opts.skipAutoDebtRepay && !opts.isInternalTransfer && fin.debt > 0 && fin.cash > 0) {
      debtRepaid = Math.min(fin.cash, fin.debt);
      fin.cash -= debtRepaid;
      fin.debt -= debtRepaid;
      rec.totalOut += debtRepaid;
      rec.closingBalance = fin.cash;
      rec.entries.push({
        id: makeTxId(year, rec.entries.length + 1),
        year,
        age: ctxMeta.age,
        season: ctxMeta.season,
        type: 'out',
        category: 'Lainnya',
        desc: `Potong otomatis pelunasan Utang (dari ${desc})`,
        amount: debtRepaid,
        billedAmount: debtRepaid,
        debtAdded: 0,
        mandatory: true,
        isAutoDebtRepay: true,
        balanceAfter: fin.cash
      });
    }
    syncCurrentCashflowMirror(state, year);
    return { ok: true, amount: rawAmount, paidCash: rawAmount, debtAdded: 0, debtRepaid };
  }

  // type === 'out'
  if (!opts.mandatory) {
    if (fin.cash < rawAmount) {
      const kurang = rawAmount - fin.cash;
      return {
        ok: false,
        shortfall: kurang,
        msg: `Kas tidak cukup (butuh ${rp(rawAmount)}, kurang ${rp(kurang)}).`
      };
    }
    fin.cash -= rawAmount;
    rec.totalOut += rawAmount;
    rec.closingBalance = fin.cash;
    rec.entries.push({
      id: makeTxId(year, rec.entries.length + 1),
      year,
      age: ctxMeta.age,
      season: ctxMeta.season,
      type: 'out',
      category: cat,
      desc,
      amount: rawAmount,
      billedAmount: rawAmount,
      debtAdded: 0,
      mandatory: false,
      isManualDebtRepay: Boolean(opts.isManualDebtRepay),
      isInternalTransfer: Boolean(opts.isInternalTransfer),
      balanceAfter: fin.cash
    });
    syncCurrentCashflowMirror(state, year);
    return { ok: true, amount: rawAmount, paidCash: rawAmount, debtAdded: 0, debtRepaid: 0 };
  }

  // Mandatory expense: potong kas yang ada, kekurangannya dicatat sebagai Utang!
  const paidCash = Math.min(fin.cash, rawAmount);
  const shortfall = rawAmount - paidCash;
  if (paidCash > 0) {
    fin.cash -= paidCash;
    rec.totalOut += paidCash;
  }
  if (shortfall > 0) {
    fin.debt += shortfall;
    rec.debtAdded = (rec.debtAdded || 0) + shortfall;
  }
  rec.closingBalance = fin.cash;
  rec.entries.push({
    id: makeTxId(year, rec.entries.length + 1),
    year,
    age: ctxMeta.age,
    season: ctxMeta.season,
    type: 'out',
    category: cat,
    desc: shortfall > 0 ? `${desc} (kurang ${rp(shortfall)} → masuk Utang)` : desc,
    amount: paidCash,
    billedAmount: rawAmount,
    debtAdded: shortfall,
    mandatory: true,
    balanceAfter: fin.cash
  });
  syncCurrentCashflowMirror(state, year);
  return { ok: true, amount: rawAmount, paidCash, debtAdded: shortfall, debtRepaid: 0 };
}

export function addIncome(state, category, desc, amount, opts = {}) {
  return recordCashTransaction(state, { ...opts, type: 'in', category, desc, amount });
}

export function spendMoney(state, category, desc, amount, opts = {}) {
  return recordCashTransaction(state, { ...opts, type: 'out', category, desc, amount });
}

export function getLiquidFunds(state) {
  const fin = ensureFinanceState(state);
  if (!fin) return { cash: 0, bank: 0, total: 0 };
  const cash = Math.max(0, Math.round(fin.cash || 0));
  const age = state?.char?.age || 0;
  const acc = fin.bankAccount;
  const bank = (age >= 17 && acc?.opened && acc.type === 'reguler' && !acc.dormant)
    ? Math.max(0, Math.round(acc.balance || 0))
    : 0;
  return { cash, bank, total: cash + bank };
}

export function spendLiquidMoney(state, category, desc, amount, opts = {}) {
  const fin = ensureFinanceState(state);
  const rawAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (rawAmount === 0) return { ok: true, amount: 0, paidCash: 0, paidBank: 0, debtAdded: 0, debtRepaid: 0 };
  const year = opts.year ?? currentYear(state);
  const { cash, bank, total } = getLiquidFunds(state);

  if (!opts.mandatory && total < rawAmount) {
    const kurang = rawAmount - total;
    return {
      ok: false,
      shortfall: kurang,
      msg: `Kas & saldo rekening tidak cukup (butuh ${rp(rawAmount)}, kurang ${rp(kurang)}).`
    };
  }

  let paidBank = 0;
  const cashShortfall = Math.max(0, rawAmount - cash);
  if (cashShortfall > 0 && bank > 0) {
    const pull = Math.min(bank, cashShortfall);
    const wd = withdrawFromBank(state, pull, { year, desc: `Tarik otomatis rekening untuk ${desc}` });
    if (wd.ok) paidBank = pull;
  }

  const sp = spendMoney(state, category, desc, rawAmount, opts);
  return { ...sp, paidBank };
}

export function payAutoDebt(state) {
  const fin = ensureFinanceState(state);
  if (fin.debt <= 0) return { ok: false, msg: 'Tidak memiliki Utang.' };
  if (fin.cash <= 0) return { ok: false, msg: 'Kas masih kosong untuk membayar Utang.' };
  const pay = Math.min(fin.cash, fin.debt);
  const res = spendMoney(state, 'Lainnya', 'Pembayaran Utang manual', pay, { mandatory: false, isManualDebtRepay: true });
  if (!res.ok) return res;
  fin.debt -= pay;
  addLog(state, `Aku membayar Utang sebesar ${rp(pay)}${fin.debt === 0 ? ' hingga LUNAS!' : ` (sisa Utang ${rp(fin.debt)})`}.`, { tone: 'good' });
  return {
    ok: true,
    msg: fin.debt === 0 ? 'Utang LUNAS!' : `Membayar Utang ${rp(pay)}.`,
    resultCard: {
      title: fin.debt === 0 ? 'Utang Lunas!' : 'Cicilan Utang Dibayar',
      body: fin.debt === 0 ? `Seluruh Utang sebesar ${rp(pay)} telah dilunasi.` : `Dibayar ${rp(pay)}. Sisa Utang: ${rp(fin.debt)}.`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

function syncCurrentCashflowMirror(state, year) {
  const rec = state.finance.ledger?.[String(year)];
  if (!rec) return;
  if (!state.finance.lastYearSummary) {
    state.finance.lastCashflow = {
      income: rec.totalIn,
      expense: rec.totalOut,
      net: rec.totalIn - rec.totalOut
    };
  }
}

function enrichYearEntries(rec) {
  let running = Math.round(rec.openingBalance || 0);
  return (rec.entries || []).map((e, idx) => {
    const amt = Math.round(e.amount || 0);
    if (e.type === 'in') running += amt;
    else running -= amt;
    const balanceAfter = typeof e.balanceAfter === 'number' ? e.balanceAfter : running;
    return {
      ...e,
      id: e.id || makeTxId(rec.year, idx + 1),
      seq: idx + 1,
      year: e.year ?? rec.year,
      billedAmount: e.billedAmount ?? amt,
      debtAdded: e.debtAdded || 0,
      balanceAfter
    };
  });
}

export function getYearBreakdown(state, year) {
  ensureFinanceState(state, year);
  const rec = state.finance.ledger?.[String(year)];
  if (!rec) return null;

  const inByCat = {};
  const outByCat = {};
  const outBilledByCat = {};
  for (const c of INCOME_CATEGORIES) inByCat[c] = 0;
  for (const c of EXPENSE_CATEGORIES) { outByCat[c] = 0; outBilledByCat[c] = 0; }

  const entries = enrichYearEntries(rec);
  for (const e of entries) {
    if (e.type === 'in') {
      inByCat[e.category] = (inByCat[e.category] || 0) + (e.amount || 0);
    } else {
      outByCat[e.category] = (outByCat[e.category] || 0) + (e.amount || 0);
      outBilledByCat[e.category] = (outBilledByCat[e.category] || 0) + (e.billedAmount ?? e.amount ?? 0);
    }
  }

  let topExpenseCat = null;
  let topExpenseAmt = 0;
  for (const [cat, amt] of Object.entries(outBilledByCat)) {
    if (amt > topExpenseAmt) {
      topExpenseAmt = amt;
      topExpenseCat = cat;
    }
  }

  const extIn = entries.filter((e) => e.type === 'in' && !e.isInternalTransfer).reduce((s, e) => s + (e.amount || 0), 0);
  const extOut = entries.filter((e) => e.type === 'out' && !e.isInternalTransfer).reduce((s, e) => s + (e.amount || 0), 0);
  const net = rec.totalIn - rec.totalOut;
  const savingRate = extIn > 0 ? Math.round(((extIn - extOut) / extIn) * 100) : null;
  const prevRec = state.finance.ledger?.[String(year - 1)] || null;
  const prevClosing = prevRec ? prevRec.closingBalance : null;
  const vsPrev = prevClosing !== null ? (rec.closingBalance - prevClosing) : null;

  return {
    year: rec.year,
    isAllYears: false,
    openingBalance: rec.openingBalance,
    totalIn: rec.totalIn,
    totalOut: rec.totalOut,
    closingBalance: rec.closingBalance,
    net,
    savingRate,
    vsPrev,
    prevYear: prevRec ? prevRec.year : null,
    debtAdded: rec.debtAdded || 0,
    inByCat,
    outByCat,
    outBilledByCat,
    topExpenseCat,
    topExpenseAmt,
    entries
  };
}

export function getAllTimeBreakdown(state) {
  ensureFinanceState(state);
  const yearsAsc = listLedgerYears(state).slice().sort((a, b) => a - b);
  if (!yearsAsc.length) return null;

  const first = state.finance.ledger[String(yearsAsc[0])];
  const last = state.finance.ledger[String(yearsAsc[yearsAsc.length - 1])];

  const inByCat = {};
  const outByCat = {};
  const outBilledByCat = {};
  for (const c of INCOME_CATEGORIES) inByCat[c] = 0;
  for (const c of EXPENSE_CATEGORIES) { outByCat[c] = 0; outBilledByCat[c] = 0; }

  let totalIn = 0;
  let totalOut = 0;
  let debtAdded = 0;
  const entries = [];

  for (const y of yearsAsc) {
    const rec = state.finance.ledger[String(y)];
    if (!rec) continue;
    totalIn += rec.totalIn || 0;
    totalOut += rec.totalOut || 0;
    debtAdded += rec.debtAdded || 0;
    const enriched = enrichYearEntries(rec);
    for (const e of enriched) {
      entries.push(e);
      if (e.type === 'in') {
        inByCat[e.category] = (inByCat[e.category] || 0) + (e.amount || 0);
      } else {
        outByCat[e.category] = (outByCat[e.category] || 0) + (e.amount || 0);
        outBilledByCat[e.category] = (outBilledByCat[e.category] || 0) + (e.billedAmount ?? e.amount ?? 0);
      }
    }
  }

  let topExpenseCat = null;
  let topExpenseAmt = 0;
  for (const [cat, amt] of Object.entries(outBilledByCat)) {
    if (amt > topExpenseAmt) {
      topExpenseAmt = amt;
      topExpenseCat = cat;
    }
  }

  const net = totalIn - totalOut;
  const savingRate = totalIn > 0 ? Math.round((net / totalIn) * 100) : null;

  return {
    year: `${yearsAsc[0]}–${yearsAsc[yearsAsc.length - 1]}`,
    isAllYears: true,
    yearCount: yearsAsc.length,
    openingBalance: first.openingBalance,
    totalIn,
    totalOut,
    closingBalance: last.closingBalance,
    net,
    savingRate,
    vsPrev: null,
    prevYear: null,
    debtAdded,
    inByCat,
    outByCat,
    outBilledByCat,
    topExpenseCat,
    topExpenseAmt,
    entries
  };
}

export function getFinanceSnapshot(state) {
  const fin = ensureFinanceState(state);
  const year = currentYear(state);
  const goldUnitPrice = eraCost(1450000, year);

  const cash = Math.round(fin.cash || 0);
  const bankBalance = Math.round(fin.bankAccount?.balance || 0);
  const eWalletBalance = Math.max(0, Math.round(state?.phone?.eWalletBalance || 0));
  const jhtBalance = Math.round(fin.jhtBalance || 0);
  const vehiclesTotal = (fin.vehicles || []).reduce((s, v) => s + Math.round(v.value || 0), 0);
  const propertiesTotal = (fin.properties || []).reduce((s, p) => s + Math.round(p.value || 0), 0);
  const possessionsTotal = (fin.possessions || []).reduce((s, x) => s + Math.round(x.value || 0), 0);
  const premiumAssetsTotal = Object.values(fin.premiumAssets || {}).reduce((s, a) => s + Math.round(a?.value || 0), 0);
  const goldValue = Math.round((fin.goldGrams || 0) * goldUnitPrice);
  const deposito = Math.round(fin.investments?.deposito || 0);
  const reksadana = Math.round(fin.investments?.reksadana || 0);
  const saham = Math.round(fin.investments?.saham || 0);
  const sbn = Math.round(fin.investments?.sbn || 0);
  const investmentsTotal = deposito + reksadana + saham + sbn;
  const businesses = state?.career?.businesses || [];
  const businessCashTotal = businesses.reduce((s, b) => s + Math.max(0, Math.round(b.cashBox || 0)), 0);
  const blockedAccountAmount = Math.max(0, Math.round(state?.char?.visa?.blockedAccountAmount || 0));

  const totalAssets = cash + bankBalance + eWalletBalance + jhtBalance + vehiclesTotal + propertiesTotal + possessionsTotal + premiumAssetsTotal + goldValue + investmentsTotal + businessCashTotal + blockedAccountAmount;

  const autoDebt = Math.round(fin.debt || 0);
  const loansTotal = (fin.loans || []).reduce((s, l) => s + Math.round(l.amount || 0), 0);
  const totalLiabilities = autoDebt + loansTotal;
  const netWorth = totalAssets - totalLiabilities;
  const debtRatio = totalAssets > 0 ? Math.round((totalLiabilities / totalAssets) * 100) : (totalLiabilities > 0 ? 100 : 0);

  return {
    year,
    cash,
    bankAccount: fin.bankAccount,
    bankBalance,
    eWalletBalance,
    jhtBalance,
    vehicles: fin.vehicles || [],
    vehiclesTotal,
    properties: fin.properties || [],
    propertiesTotal,
    possessions: fin.possessions || [],
    possessionsTotal,
    premiumAssets: fin.premiumAssets || {},
    premiumAssetsTotal,
    goldGrams: fin.goldGrams || 0,
    goldUnitPrice,
    goldValue,
    investments: { deposito, reksadana, saham, sbn },
    investmentsTotal,
    businesses,
    businessCashTotal,
    blockedAccountAmount,
    totalAssets,
    autoDebt,
    loans: fin.loans || [],
    loansTotal,
    totalLiabilities,
    netWorth,
    debtRatio,
    slikCol: fin.slikCol || 1
  };
}

// ===== REKENING BANK (SIMPEL PELAJAR 6–16 / REGULER 17+ DENGAN e-KTP) =====
export function openBankAccount(state, { bankName = 'Bank Nusantara', initialDeposit = null, type = null, parentConsent = false } = {}) {
  const fin = ensureFinanceState(state);
  const age = state?.char?.age || 0;
  const year = currentYear(state);
  const hasKtp = Boolean(state?.char?.licenses?.ktp);

  if (fin.bankAccount.opened && fin.bankAccount.type === 'reguler') {
    return { ok: false, msg: 'Kamu sudah memiliki rekening bank reguler aktif.' };
  }

  // Pisahkan jalur SimPel (usia 6-16) vs Reguler (17+ wajib e-KTP)
  const explicitSimpel = type === 'simpel';
  const explicitReguler = type === 'reguler';
  const wantSimpel = explicitSimpel || (!explicitReguler && age < 17);

  if (fin.bankAccount.opened && fin.bankAccount.type === 'simpel' && (wantSimpel || (explicitReguler && age < 17))) {
    return { ok: false, msg: 'Kamu sudah memiliki Tabungan Pelajar (SimPel) aktif.' };
  }

  if (explicitReguler && age >= 17 && !hasKtp) {
    return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu untuk membuka rekening bank reguler.' };
  }
  if (explicitReguler && age < 17) {
    // Tetap dukung fallback SimPel jika diminta reguler di usia <17, tetapi tetap cek parentConsent!
    if (age < 6) {
      return { ok: false, msg: 'Tabungan Pelajar (SimPel) baru terbuka mulai usia 6 tahun.' };
    }
    if (state.char.kkStatus === 'dicoret' && !parentConsent) {
      return { ok: false, msg: 'Tidak bisa membuka Tabungan Pelajar (SimPel) tanpa wali/izin orang tua.' };
    }
    if (getParents(state).length > 0 && !parentConsent) {
      return { ok: false, msg: 'Tabungan Pelajar (SimPel) memerlukan izin orang tua/wali.' };
    }
    const minInitFb = eraCost(50000, year);
    const depFb = initialDeposit == null ? minInitFb : Math.max(0, Math.round(initialDeposit));
    if (depFb < minInitFb) return { ok: false, msg: `Setoran awal minimal Tabungan Pelajar ${rp(minInitFb)}.` };
    if (fin.cash < depFb) return { ok: false, msg: `Uang tunai tidak cukup untuk setoran awal ${rp(depFb)}.` };
    spendMoney(state, 'Lainnya', `Setoran awal Tabungan Pelajar (${bankName})`, depFb, { mandatory: false, isInternalTransfer: true });
    fin.bankAccount = { opened: true, type: 'simpel', bankName, balance: depFb, openedYear: year, dormantYears: 0, dormant: false };
    addLog(state, `Aku membuka Tabungan Pelajar (SimPel) di ${bankName} dengan setoran awal ${rp(depFb)}.`, { tone: 'good' });
    return { ok: true, bankAccount: fin.bankAccount, msg: `Tabungan Pelajar ${bankName} aktif!` };
  }

  if (wantSimpel) {
    if (age < 6 || age >= 17) {
      return { ok: false, msg: 'Tabungan Pelajar (SimPel) hanya untuk usia 6–16 tahun. Usia 17+ wajib membuka rekening reguler dengan e-KTP.' };
    }
    if (state.char.kkStatus === 'dicoret' && !parentConsent) {
      return { ok: false, msg: 'Tidak bisa membuka Tabungan Pelajar (SimPel) saat dicoret dari KK tanpa wali/izin resmi.' };
    }
    if (getParents(state).length > 0 && !parentConsent) {
      return { ok: false, msg: 'Tabungan Pelajar (SimPel) memerlukan izin orang tua/wali.' };
    }
    const minInit = eraCost(50000, year);
    const dep = initialDeposit == null ? minInit : Math.max(0, Math.round(initialDeposit));
    if (dep < minInit) return { ok: false, msg: `Setoran awal minimal Tabungan Pelajar ${rp(minInit)}.` };
    if (fin.cash < dep) return { ok: false, msg: `Uang tunai tidak cukup untuk setoran awal ${rp(dep)}.` };
    spendMoney(state, 'Lainnya', `Setoran awal Tabungan Pelajar (${bankName})`, dep, { mandatory: false, isInternalTransfer: true });
    fin.bankAccount = { opened: true, type: 'simpel', bankName, balance: dep, openedYear: year, dormantYears: 0, dormant: false };
    addLog(state, `Aku membuka Tabungan Pelajar (SimPel) di ${bankName} dengan setoran awal ${rp(dep)}.`, { tone: 'good' });
    return { ok: true, bankAccount: fin.bankAccount, msg: `Tabungan Pelajar ${bankName} aktif!` };
  }

  if (!hasKtp) {
    return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu untuk membuka rekening bank reguler.' };
  }
  const minInit = eraCost(250000, year);
  const dep = initialDeposit == null ? minInit : Math.max(0, Math.round(initialDeposit));
  if (dep < minInit) return { ok: false, msg: `Setoran awal minimal rekening reguler ${rp(minInit)}.` };
  if (fin.cash < dep) return { ok: false, msg: `Uang tunai tidak cukup untuk setoran awal ${rp(dep)}.` };
  const carryOver = fin.bankAccount.opened ? Math.round(fin.bankAccount.balance || 0) : 0;
  spendMoney(state, 'Lainnya', `Setoran awal rekening ${bankName}`, dep, { mandatory: false, isInternalTransfer: true });
  fin.bankAccount = { opened: true, type: 'reguler', bankName, balance: carryOver + dep, openedYear: year, dormantYears: 0, dormant: false };
  addLog(state, `Aku membuka rekening tabungan reguler di ${bankName} dengan saldo awal ${rp(fin.bankAccount.balance)}.`, { tone: 'good' });
  return { ok: true, bankAccount: fin.bankAccount, msg: `Rekening reguler ${bankName} aktif!` };
}

export function depositToBank(state, amount, opts = {}) {
  const fin = ensureFinanceState(state);
  if (!fin.bankAccount.opened) return { ok: false, msg: 'Kamu belum memiliki rekening bank.' };
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0) return { ok: false, msg: 'Nominal setor harus lebih dari 0.' };
  if (fin.cash < amt) return { ok: false, msg: `Uang tunai tidak cukup (tersedia ${rp(fin.cash)}).` };
  spendMoney(state, 'Lainnya', opts.desc || `Setor tunai ke ${fin.bankAccount.bankName || 'bank'}`, amt, { mandatory: false, isInternalTransfer: true, year: opts.year });
  fin.bankAccount.balance = Math.round((fin.bankAccount.balance || 0) + amt);
  fin.bankAccount.dormantYears = 0;
  fin.bankAccount.dormant = false;
  return { ok: true, balance: fin.bankAccount.balance, msg: `Berhasil setor ${rp(amt)}.` };
}

export function withdrawFromBank(state, amount, opts = {}) {
  const fin = ensureFinanceState(state);
  if (!fin.bankAccount.opened) return { ok: false, msg: 'Kamu belum memiliki rekening bank.' };
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0) return { ok: false, msg: 'Nominal tarik harus lebih dari 0.' };
  if ((fin.bankAccount.balance || 0) < amt) return { ok: false, msg: `Saldo rekening tidak cukup (tersedia ${rp(fin.bankAccount.balance || 0)}).` };
  fin.bankAccount.balance = Math.round(fin.bankAccount.balance - amt);
  fin.bankAccount.dormantYears = 0;
  fin.bankAccount.dormant = false;
  addIncome(state, 'Lainnya', opts.desc || `Tarik tunai dari ${fin.bankAccount.bankName || 'bank'}`, amt, { isInternalTransfer: true, year: opts.year, skipAutoDebtRepay: true });
  return { ok: true, balance: fin.bankAccount.balance, msg: `Berhasil tarik ${rp(amt)}.` };
}

export function processAnnualBankAccount(state, closedYear = currentYear(state)) {
  const fin = ensureFinanceState(state, closedYear);
  const acc = fin.bankAccount;
  if (!acc?.opened) return { skipped: true };
  acc.dormantYears = (acc.dormantYears || 0) + 1;
  const interestRate = acc.type === 'simpel' ? 0.01 : 0.018;
  const interest = Math.round((acc.balance || 0) * interestRate);
  const adminFee = acc.type === 'simpel' ? 0 : eraCost(120000, closedYear);
  acc.balance = Math.max(0, Math.round((acc.balance || 0) + interest - adminFee));
  if (acc.dormantYears >= 5 && acc.balance === 0 && !acc.dormant) {
    acc.dormant = true;
    addLog(state, `Rekening ${acc.bankName || 'bank'} berubah menjadi pasif/dormant karena tidak aktif selama ${acc.dormantYears} tahun dengan saldo Rp 0.`, { tone: 'warn' });
  }
  return { interest, adminFee, balance: acc.balance, dormant: Boolean(acc.dormant) };
}

export function getYearlyTrend(state) {
  ensureFinanceState(state);
  const yearsAsc = listLedgerYears(state).slice().sort((a, b) => a - b);
  return yearsAsc.map((y) => {
    const rec = state.finance.ledger[String(y)];
    const net = (rec.totalIn || 0) - (rec.totalOut || 0);
    return {
      year: y,
      openingBalance: rec.openingBalance || 0,
      totalIn: rec.totalIn || 0,
      totalOut: rec.totalOut || 0,
      net,
      closingBalance: rec.closingBalance || 0,
      debtAdded: rec.debtAdded || 0,
      txCount: (rec.entries || []).length,
      savingRate: rec.totalIn > 0 ? Math.round((net / rec.totalIn) * 100) : null
    };
  });
}

export function finalizeYearSummary(state, closedYear) {
  ensureFinanceState(state, closedYear);
  const bd = getYearBreakdown(state, closedYear);
  if (!bd) return null;
  const summary = {
    year: closedYear,
    openingBalance: bd.openingBalance,
    totalIn: bd.totalIn,
    totalOut: bd.totalOut,
    closingBalance: bd.closingBalance,
    net: bd.totalIn - bd.totalOut,
    debtAdded: bd.debtAdded,
    topExpenseCat: bd.topExpenseCat,
    topExpenseAmt: bd.topExpenseAmt
  };
  state.finance.lastYearSummary = summary;
  state.finance.lastCashflow = {
    income: summary.totalIn,
    expense: summary.totalOut,
    net: summary.net
  };
  return summary;
}

export function listLedgerYears(state) {
  ensureFinanceState(state);
  return Object.keys(state.finance.ledger || {})
    .map((k) => Number(k))
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => b - a);
}

// ===== 3.2 GAYA HIDUP =====
export function isLivingWithParents(state) {
  const hasParents = getParents(state).length > 0;
  if (state.char.age < 18) return hasParents && state.char.kkStatus !== 'dicoret';
  return Boolean(state.char.livingWithParents && hasParents && state.char.kkStatus !== 'dicoret');
}

export function setLifestyle(state, tierId) {
  ensureFinanceState(state);
  if (isLivingWithParents(state)) {
    return { ok: false, msg: 'Gaya hidup terkunci: masih mengikuti orang tua.' };
  }
  const tier = getLifestyleById(tierId);
  const scaledCost = eraCost(tier.cost, currentYear(state));
  state.finance.lifestyle = tier.id;
  addLog(state, `Aku mengubah gaya hidup menjadi ${tier.name} (${rp(scaledCost)}/tahun).`);
  return { ok: true, msg: `Gaya hidup diubah ke ${tier.name} (${rp(scaledCost)}/th).` };
}

export function applyAnnualLifestyle(state, year) {
  ensureFinanceState(state, year);
  if (isLivingWithParents(state)) {
    // Biaya hidup ditanggung orang tua, karakter tidak membayar!
    return { coveredByParents: true, cost: 0 };
  }
  const tier = getLifestyleById(state.finance.lifestyle || LIFESTYLE_DEFAULT_ID);
  const abroadNow = Boolean(state.char?.country && state.char.country !== 'Indonesia');
  const colMult = abroadNow ? (getAbroadEconomyProfile(state.char.country).livingCostMult || 1) : 1;
  const scaledCost = Math.round(eraCost(tier.cost, year) * colMult);
  const desc = abroadNow
    ? `Biaya gaya hidup ${tier.name} (${state.char.country})`
    : `Biaya gaya hidup ${tier.name}`;
  const res = spendMoney(state, 'Gaya Hidup', desc, scaledCost, { mandatory: true, year });
  if (tier.effects && Object.keys(tier.effects).length) {
    applyStatDelta(state, tier.effects);
  }
  if (res.debtAdded > 0) {
    addLog(state, `Kas tidak cukup untuk gaya hidup ${tier.name} (${rp(scaledCost)}). Kekurangan ${rp(res.debtAdded)} dicatat ke Utang.`, { tone: 'warn' });
  }
  return { coveredByParents: false, tier, cost: scaledCost, debtAdded: res.debtAdded, abroadMult: colMult };
}

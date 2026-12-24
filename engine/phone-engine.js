// Engine Menu HP Modular & Ekosistem Era Modern (Kloter 3)
import { getEraInfo, eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, isInPrison, applyStatDelta, getParents, getPartner } from './rules.js?v=v13';
import {
  ensureFinanceState, addIncome, spendMoney
} from './finance-engine.js?v=v13';
import {
  ensureCreditState, canApproveOfficialCredit, createInstallmentLoan, payLoanInstallment
} from './credit-pinjol-engine.js?v=v13';
import { payPropertyPbb } from './assets-shop-engine.js?v=v13';
import { hasSim, checkSkckEligibility, getSimMeta } from './license-engine.js?v=v13';
import { markNpcContact } from './systemic-logic.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';
import { hasEduLevel, getAvailableJobsForState } from './career-assets-engine.js?v=v13';
import {
  payBpjsArrears, syncSocialMediaState, isDoxxedActive, ensureWniAdultState
} from './wni-adult-engine.js?v=v13';
import {
  PHONE_APPS, FOOD_DELIVERY_MENU, RIDE_OPTIONS, ONLINE_SHOP_CATALOG, CHAT_TEMPLATES
} from '../data/phone-apps-data.js?v=v18';
import { ADULT_JOBS, CERTIFICATIONS } from '../data/career-assets-data.js?v=v13';
import { getAbroadEconomyProfile, checkAbroadLanguageReq } from '../data/abroad-jobs-data.js?v=v13';
import { getCountryRule } from '../data/visa-rules-data.js?v=v13';

const HP_PRIORITY = [
  { id: 'gd_hp_flag', tier: 'flagship', name: 'Smartphone Flagship Pro' },
  { id: 'gd_hp_mid', tier: 'smartphone', name: 'Smartphone Harian' },
  { id: 'gd_hp_jadul', tier: 'jadul', name: 'HP Jadul Monokrom' }
];

const PHONE_QUOTAS = {
  ojolShift: 3,
  foodOrder: 6,
  rideOrder: 6,
  onlineShop: 6,
  mbankingTransfer: 4
};

function getQuotaBucket(state) {
  if (!state.quotas) state.quotas = {};
  if (!state.quotas.phone || typeof state.quotas.phone !== 'object') {
    state.quotas.phone = {};
  }
  return state.quotas.phone;
}

function isDomesticIndonesia(state) {
  return !state?.char?.country || state.char.country === 'Indonesia';
}

function requireInternet(state, access) {
  const p = ensurePhoneState(state);
  if (access?.isSmartphone && !p.internetActive) {
    return {
      ok: false,
      reason: 'no_internet',
      msg: 'Paket data internet belum aktif tahun ini. Isi kuota terlebih dahulu di Beranda HP.'
    };
  }
  return { ok: true };
}

function logPhoneTx(state, { channel = 'mbanking', kind = 'tx', desc = '', amount = 0, dir = 'out' } = {}) {
  const p = ensurePhoneState(state);
  if (!Array.isArray(p.bankTxLog)) p.bankTxLog = [];
  p.bankTxLog.unshift({
    id: `ptx_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    year: currentYear(state),
    channel,
    kind,
    desc,
    amount: Math.max(0, Math.round(amount)),
    dir
  });
  if (p.bankTxLog.length > 25) p.bankTxLog = p.bankTxLog.slice(0, 25);
}

export function syncPhoneOwnership(state) {
  if (!state) return { owned: false, tier: 'none', deviceName: null };
  const possessions = state.finance?.possessions || [];
  for (const hp of HP_PRIORITY) {
    if (possessions.some((p) => p && (p.itemId === hp.id || p.id === hp.id))) {
      if (state.phone) {
        state.phone.owned = true;
        state.phone.tier = hp.tier;
        state.phone.deviceName = hp.name;
      }
      return { owned: true, tier: hp.tier, deviceName: hp.name };
    }
  }
  if (state.phone) {
    state.phone.owned = false;
    state.phone.tier = 'none';
    state.phone.deviceName = null;
  }
  return { owned: false, tier: 'none', deviceName: null };
}

export function ensurePhoneState(state) {
  if (!state) return null;
  ensureFinanceState(state);
  if (!state.phone || typeof state.phone !== 'object') {
    state.phone = {
      owned: false,
      tier: 'none',
      deviceName: null,
      internetActive: false,
      eWalletBalance: 0,
      unreadMessages: 0,
      pendingOrders: [],
      messages: [],
      bankTxLog: [],
      scamClickedThisYear: false,
      foodOrdersThisYear: 0,
      ojolEarningsThisYear: 0,
      promoSeason: null
    };
  }
  const p = state.phone;
  if (typeof p.eWalletBalance !== 'number' || Number.isNaN(p.eWalletBalance)) p.eWalletBalance = 0;
  p.eWalletBalance = Math.max(0, Math.round(p.eWalletBalance));
  if (!Array.isArray(p.pendingOrders)) p.pendingOrders = [];
  if (!Array.isArray(p.messages)) p.messages = [];
  if (!Array.isArray(p.bankTxLog)) p.bankTxLog = [];
  if (typeof p.scamClickedThisYear !== 'boolean') p.scamClickedThisYear = false;
  if (typeof p.internetActive !== 'boolean') p.internetActive = false;
  if (typeof p.foodOrdersThisYear !== 'number') p.foodOrdersThisYear = 0;
  if (typeof p.ojolEarningsThisYear !== 'number') p.ojolEarningsThisYear = 0;

  syncPhoneOwnership(state);
  p.unreadMessages = p.messages.filter((m) => !m.read && !m.resolved).length;
  return p;
}

export function isBigSaleActive(state) {
  const year = currentYear(state);
  if (year < 2014) return null;
  const p = ensurePhoneState(state);
  if (p.promoSeason) return p.promoSeason;
  const mod = Math.abs((year * 7) + (state.char?.age || 0)) % 4;
  if (mod === 0) return { label: 'Promo 11.11', discount: 0.25 };
  if (mod === 2) return { label: 'Promo 12.12', discount: 0.30 };
  return null;
}

export function getPhoneAccessStatus(state) {
  const year = currentYear(state);
  const era = getEraInfo(year);
  const p = ensurePhoneState(state);
  if (isInPrison(state)) {
    return { allowed: false, reason: 'prison', msg: 'HP disita selama menjalani masa tahanan di Lapas.' };
  }
  if (!era.featurePhone) {
    return { allowed: false, reason: 'era', msg: `Ponsel pribadi belum umum beredar pada tahun ${year}.` };
  }
  if (!p.owned) {
    return { allowed: false, reason: 'no_phone', msg: 'Kamu belum memiliki HP. Beli di Sentra Elektronik terlebih dahulu.' };
  }
  return {
    allowed: true,
    tier: p.tier,
    isSmartphone: p.tier === 'smartphone' || p.tier === 'flagship',
    era
  };
}

export function getAvailablePhoneApps(state) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return [];
  const year = currentYear(state);
  const age = state.char?.age || 0;
  const era = access.era;
  const isSmart = access.isSmartphone && era.smartphone;

  return PHONE_APPS.map((app) => {
    let eraAllowed = year >= app.minYear;
    if (app.id === 'ngojek') eraAllowed = era.foodDelivery || era.ojol;
    if (app.id === 'belanjaaja') eraAllowed = era.onlineShop;
    if (app.id === 'mbanking') eraAllowed = era.mbanking;
    if (app.id === 'medsos') eraAllowed = era.smartphone && era.medsos;
    if (app.id === 'pinjol') eraAllowed = era.pinjol;
    if (app.id === 'chataja') eraAllowed = era.featurePhone;

    const needsSmart = app.requiresSmartphone && !isSmart;
    const ageLocked = age < app.minAge;
    const unlocked = eraAllowed && !needsSmart && !ageLocked;
    let lockReason = '';
    if (!eraAllowed) lockReason = `Tersedia mulai era ${app.minYear}+`;
    else if (needsSmart) lockReason = 'Butuh Smartphone';
    else if (ageLocked) lockReason = `Minimal usia ${app.minAge} th`;

    return {
      ...app,
      displayName: app.id === 'chataja' && !isSmart ? app.smsName : app.name,
      unlocked,
      lockReason
    };
  }).filter((app) => app.id === 'chataja' || year >= app.minYear - 2 || app.unlocked);
}

export function getPhonePendingBills(state) {
  ensureWniAdultState(state);
  const fin = ensureCreditState(state);
  const bills = [];
  if ((state.char?.bpjsArrears || 0) > 0) {
    bills.push({ kind: 'bpjs', refId: 'bpjs', label: 'Tunggakan BPJS Kesehatan', amount: Math.round(state.char.bpjsArrears) });
  }
  for (const prop of fin.properties || []) {
    if ((prop.pbbArrears || 0) > 0) {
      bills.push({ kind: 'pbb', refId: prop.id, label: `Tunggakan PBB ${prop.name}`, amount: Math.round(prop.pbbArrears) });
    }
  }
  for (const loan of fin.loans || []) {
    const remaining = Math.round(loan.amount || 0);
    const due = remaining > 0 ? Math.round(Math.min(remaining, loan.annualInstallment || remaining)) : 0;
    if (due > 0) {
      bills.push({
        kind: 'loan',
        refId: loan.id,
        label: `Cicilan ${loan.label || loan.kind}`,
        amount: due,
        isIllegal: loan.kind === 'pinjol_ilegal'
      });
    }
  }
  return bills;
}

export function getPhoneBadgeCount(state) {
  if (!state || isInPrison(state)) return 0;
  const p = ensurePhoneState(state);
  if (!p.owned) return 0;
  const year = currentYear(state);
  if (!getEraInfo(year).featurePhone) return 0;
  const unread = p.messages.filter((m) => !m.read && !m.resolved).length;
  p.unreadMessages = unread;
  const billCount = getPhonePendingBills(state).filter((b) => b.kind !== 'loan' || b.isIllegal).length;
  return unread + billCount;
}

export function buyInternetQuota(state) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  const year = currentYear(state);
  const cost = eraCost(access.isSmartphone ? 360000 : 120000, year);
  const p = ensurePhoneState(state);
  const method = p.eWalletBalance >= cost ? 'ewallet' : 'cod';
  const pay = payPhoneOrder(state, {
    itemPrice: access.isSmartphone ? 360000 : 120000,
    shippingFee: 0,
    serviceFee: 0,
    method,
    category: 'Gaya Hidup',
    desc: access.isSmartphone ? 'Paket data internet HP setahun' : 'Pulsa SMS & telepon setahun'
  });
  if (!pay.ok) return pay;
  p.internetActive = true;
  addLog(state, `Aku mengisi ${access.isSmartphone ? 'kuota internet HP' : 'pulsa ponsel'} untuk setahun (${rp(pay.totalCost)}).`, { tone: 'good' });
  return { ok: true, totalCost: pay.totalCost, msg: 'Pulsa & paket data aktif untuk tahun ini!' };
}

/**
 * Validasi pembayaran ketat (anti-minus) untuk semua transaksi HP.
 * itemPrice, shippingFee, serviceFee dalam basis rupiah 2026 lalu disesuaikan eraCost.
 */
export function payPhoneOrder(state, {
  itemPrice = 0,
  shippingFee = 0,
  serviceFee = 0,
  method = 'cod',
  category = 'Gaya Hidup',
  desc = 'Transaksi HP',
  allowPaylater = false,
  paylaterLabel = null,
  alreadyScaled = false
} = {}) {
  if (isInPrison(state)) {
    return { ok: false, msg: 'Transaksi HP diblokir selama berada di dalam Lapas.' };
  }
  const year = currentYear(state);
  const p = ensurePhoneState(state);
  const fin = ensureCreditState(state);
  const rawTotal = Math.max(0, Math.round(itemPrice) + Math.round(shippingFee) + Math.round(serviceFee));
  const totalCost = alreadyScaled ? rawTotal : eraCost(rawTotal, year);
  const era = getEraInfo(year);

  if (totalCost <= 0) {
    return { ok: false, msg: 'Nominal transaksi tidak valid.' };
  }

  if (method === 'ewallet') {
    if (!era.ewallet) return { ok: false, msg: `E-Wallet baru tersedia mulai era 2016+.` };
    if (p.eWalletBalance < totalCost) {
      return { ok: false, msg: `Saldo E-Wallet tidak cukup (butuh ${rp(totalCost)}, tersedia ${rp(p.eWalletBalance)}).` };
    }
    p.eWalletBalance = Math.round(p.eWalletBalance - totalCost);
    logPhoneTx(state, { channel: 'ewallet', kind: 'payment', desc, amount: totalCost, dir: 'out' });
    return { ok: true, method: 'ewallet', totalCost };
  }

  if (method === 'mbanking') {
    if (!era.mbanking) return { ok: false, msg: 'M-Banking baru tersedia mulai era 2012+.' };
    if (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler') {
      return { ok: false, msg: 'M-Banking membutuhkan rekening bank reguler dewasa (e-KTP 17+).' };
    }
    if ((fin.bankAccount.balance || 0) < totalCost) {
      return { ok: false, msg: `Saldo rekening tidak cukup (butuh ${rp(totalCost)}, tersedia ${rp(fin.bankAccount.balance || 0)}).` };
    }
    fin.bankAccount.balance = Math.round(fin.bankAccount.balance - totalCost);
    fin.bankAccount.dormantYears = 0;
    logPhoneTx(state, { channel: 'mbanking', kind: 'payment', desc, amount: totalCost, dir: 'out' });
    return { ok: true, method: 'mbanking', totalCost };
  }

  if (method === 'cod') {
    if (fin.cash < totalCost) {
      return { ok: false, msg: `Uang tunai (COD) tidak cukup (butuh ${rp(totalCost)}, tersedia ${rp(fin.cash)}).` };
    }
    const sp = spendMoney(state, category, desc, totalCost, { mandatory: false });
    if (!sp.ok) return sp;
    return { ok: true, method: 'cod', totalCost };
  }

  if (method === 'paylater') {
    if (!allowPaylater) {
      return { ok: false, msg: 'Metode PayLater tidak tersedia untuk item ini.' };
    }
    if (year < 2018) {
      return { ok: false, msg: 'PayLater baru tersedia mulai era 2018+.' };
    }
    const gate = canApproveOfficialCredit(state, 3, { kind: 'paylater' });
    if (!gate.ok) return gate;
    const loan = createInstallmentLoan(state, {
      kind: 'paylater',
      label: paylaterLabel || `PayLater: ${desc}`,
      principal: totalCost,
      rate: 0.24,
      tenorYears: 1
    });
    return { ok: true, method: 'paylater', totalCost, loan };
  }

  return { ok: false, msg: 'Metode pembayaran tidak dikenali.' };
}

export function orderFoodDelivery(state, menuId, method = 'ewallet') {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.isSmartphone || !access.era.foodDelivery) {
    return { ok: false, msg: 'PesanMakan hanya tersedia di smartphone mulai era 2015+.' };
  }
  if (!isDomesticIndonesia(state)) {
    return { ok: false, msg: 'Layanan Ngojek PesanMakan hanya tersedia di wilayah Indonesia.' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  const q = getQuotaBucket(state);
  if ((q.foodOrder || 0) >= PHONE_QUOTAS.foodOrder) {
    return { ok: false, msg: `Kuota PesanMakan tahun ini sudah habis (maks ${PHONE_QUOTAS.foodOrder}x/tahun).` };
  }
  const item = FOOD_DELIVERY_MENU.find((m) => m.id === menuId);
  if (!item) return { ok: false, msg: 'Menu makanan tidak ditemukan.' };

  const pay = payPhoneOrder(state, {
    itemPrice: item.basePrice,
    shippingFee: item.shippingFee,
    serviceFee: item.serviceFee,
    method,
    category: 'Gaya Hidup',
    desc: `PesanMakan: ${item.name}`
  });
  if (!pay.ok) return pay;

  q.foodOrder = (q.foodOrder || 0) + 1;
  const p = ensurePhoneState(state);
  p.foodOrdersThisYear = (p.foodOrdersThisYear || 0) + 1;
  applyStatDelta(state, {
    kesehatan: item.health,
    kebahagiaan: item.happy,
    stres: item.stress
  });

  if (p.foodOrdersThisYear >= 3) {
    addHabitSignal(state, 'boros', 2, { source: 'phone_food_delivery' });
  }
  addLog(state, `Aku memesan ${item.name} lewat Ngojek (${rp(pay.totalCost)}, ${method.toUpperCase()}).`, { tone: 'info' });
  return {
    ok: true,
    totalCost: pay.totalCost,
    msg: `${item.name} tiba! Bahagia ${item.happy >= 0 ? `+${item.happy}` : item.happy}, Stres ${item.stress}.`
  };
}

export function orderRide(state, rideId, method = 'ewallet') {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.isSmartphone || !access.era.ojol) {
    return { ok: false, msg: 'Layanan Ngojek baru tersedia di smartphone mulai era 2015+.' };
  }
  if (!isDomesticIndonesia(state)) {
    return { ok: false, msg: 'Layanan Ngojek hanya tersedia di wilayah Indonesia.' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  const q = getQuotaBucket(state);
  if ((q.rideOrder || 0) >= PHONE_QUOTAS.rideOrder) {
    return { ok: false, msg: `Kuota perjalanan Ngojek tahun ini sudah habis (maks ${PHONE_QUOTAS.rideOrder}x/tahun).` };
  }
  const opt = RIDE_OPTIONS.find((r) => r.id === rideId);
  if (!opt) return { ok: false, msg: 'Pilihan kendaraan tidak ditemukan.' };

  const pay = payPhoneOrder(state, {
    itemPrice: opt.basePrice,
    shippingFee: 0,
    serviceFee: opt.serviceFee,
    method,
    category: 'Transportasi',
    desc: opt.name
  });
  if (!pay.ok) return pay;

  q.rideOrder = (q.rideOrder || 0) + 1;
  applyStatDelta(state, { stres: opt.stress, kebahagiaan: opt.happy });
  return { ok: true, totalCost: pay.totalCost, msg: `Perjalanan dengan ${opt.name} selesai (${rp(pay.totalCost)}).` };
}

export function runOjolDriverShift(state) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.era.ojol || !access.isSmartphone) {
    return { ok: false, msg: 'Mode Mitra Driver Ngojek hanya tersedia di smartphone mulai era 2015+.' };
  }
  if (!isDomesticIndonesia(state)) {
    return { ok: false, msg: 'Mode Mitra Driver Ngojek hanya beroperasi di Indonesia.' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  if ((state.char?.age || 0) < 17) return { ok: false, msg: 'Minimal usia 17 tahun untuk menjadi mitra driver.' };
  if (!state.char?.licenses?.ktp) return { ok: false, msg: 'Wajib memiliki e-KTP aktif untuk mendaftar mitra driver.' };
  if (!hasSim(state, 'C')) return { ok: false, msg: 'Wajib memiliki SIM C aktif untuk narik ojek online.' };
  const hasMotor = (state.finance?.vehicles || []).some((v) =>
    v.type === 'motor' || /motor|matic|bebek|vespa|skuter|nmax|beat|vario|pcx/i.test(`${v.id || ''} ${v.name || ''}`)
  );
  if (!hasMotor) return { ok: false, msg: 'Kamu harus memiliki sepeda motor pribadi untuk menjadi mitra driver Ngojek.' };

  const q = getQuotaBucket(state);
  if ((q.ojolShift || 0) >= PHONE_QUOTAS.ojolShift) {
    return { ok: false, msg: `Kuota narik Ngojek ekstra tahun ini sudah habis (maks ${PHONE_QUOTAS.ojolShift}x/tahun).` };
  }
  q.ojolShift = (q.ojolShift || 0) + 1;

  const rng = getRng(state);
  const year = currentYear(state);
  const earned = eraCost(rng.int(420000, 980000), year);
  addIncome(state, 'Kerja Sampingan', 'Hasil narik Mitra Driver Ngojek', earned);
  applyStatDelta(state, { kesehatan: -3, stres: 5, kebahagiaan: 2 });
  const p = ensurePhoneState(state);
  p.ojolEarningsThisYear = (p.ojolEarningsThisYear || 0) + earned;
  addLog(state, `Aku mengambil shift sebagai Mitra Driver Ngojek dan mengantongi bersih ${rp(earned)}.`, { tone: 'good' });
  return { ok: true, earned, msg: `Mantap! Penghasilan bersih narik Ngojek: ${rp(earned)}.` };
}

export function buyOnlineShopItem(state, shopItemId, method = 'ewallet', opts = {}) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.isSmartphone || !access.era.onlineShop) {
    return { ok: false, msg: 'BelanjaAja hanya tersedia di smartphone mulai era 2010+.' };
  }
  if (!isDomesticIndonesia(state)) {
    return { ok: false, msg: 'BelanjaAja hanya melayani pengiriman domestik di Indonesia.' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  const item = ONLINE_SHOP_CATALOG.find((x) => x.id === shopItemId);
  if (!item) return { ok: false, msg: 'Barang tidak ditemukan.' };
  const year = currentYear(state);
  if (year < item.minYear) return { ok: false, msg: `${item.name} belum rilis di tahun ${year}.` };
  if ((state.char?.age || 0) < item.minAge) return { ok: false, msg: `Minimal usia ${item.minAge} th untuk membeli barang ini.` };

  // Pre-validasi sebelum memotong uang
  const finPre = ensureFinanceState(state);
  if (item.possessionId && (finPre.possessions || []).some((x) => x && (x.itemId === item.possessionId || x.id === item.possessionId))) {
    return { ok: false, msg: `Kamu sudah memiliki ${item.name}.` };
  }
  if (item.giftGroup === 'parents' && getParents(state).length === 0) {
    return { ok: false, msg: 'Tidak ada orang tua aktif untuk dikirimi kado.' };
  }
  if (item.giftGroup === 'partner' && !getPartner(state)) {
    return { ok: false, msg: 'Kamu belum memiliki pasangan hidup untuk dikirimi kado.' };
  }
  const q = getQuotaBucket(state);
  if ((q.onlineShop || 0) >= PHONE_QUOTAS.onlineShop) {
    return { ok: false, msg: `Kuota belanja di BelanjaAja tahun ini sudah habis (maks ${PHONE_QUOTAS.onlineShop}x/tahun).` };
  }

  const promo = isBigSaleActive(state);
  const discountRate = promo ? promo.discount : 0;
  const discountedPrice = Math.round(item.basePrice * (1 - discountRate));

  const pay = payPhoneOrder(state, {
    itemPrice: discountedPrice,
    shippingFee: item.shippingFee,
    serviceFee: item.serviceFee,
    method,
    category: 'Belanja Online',
    desc: `BelanjaAja: ${item.name}${promo ? ` (${promo.label})` : ''}`,
    allowPaylater: Boolean(item.paylaterEligible),
    paylaterLabel: `PayLater ${item.name}`
  });
  if (!pay.ok) return pay;

  q.onlineShop = (q.onlineShop || 0) + 1;
  const rng = getRng(state);
  const zonk = opts.forceZonk === true || (opts.forceZonk !== false && !item.possessionId && rng.chance(0.06));
  if (zonk) {
    applyStatDelta(state, { stres: 6, kebahagiaan: -5 });
    addLog(state, `Apes! Paket ${item.name} dari BelanjaAja ternyata zonk/tidak sesuai foto.`, { tone: 'bad' });
    return {
      ok: true,
      zonk: true,
      totalCost: pay.totalCost,
      msg: `Aduh, paket ${item.name} yang datang ternyata ZONK! Stres naik.`
    };
  }

  if (item.possessionId) {
    const fin = ensureFinanceState(state);
    fin.possessions = fin.possessions || [];
    const newPos = {
      id: `pos_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      itemId: item.possessionId,
      name: item.name.replace(/ \(.*\)$/, ''),
      category: 'gadget',
      ico: 'chat',
      purchaseYear: year,
      value: pay.totalCost,
      condition: 100,
      prestige: item.possessionId === 'gd_hp_flag' ? 8 : item.possessionId === 'gd_hp_mid' ? 3 : 1,
      isFake: false,
      inMuseum: false,
      desc: item.desc || ''
    };
    fin.possessions.push(newPos);
    if (pay.method === 'paylater' && pay.loan) {
      pay.loan.linkedAssetId = newPos.id;
      pay.loan.linkedAssetType = 'possession';
      pay.loan.linkedAssetName = newPos.name;
    }
    syncPhoneOwnership(state);
  }

  if (item.effect) {
    applyStatDelta(state, item.effect);
  }

  if (item.giftGroup === 'parents') {
    const parents = getParents(state);
    parents.forEach((par) => {
      par.closeness = clamp((par.closeness ?? 50) + 9);
      markNpcContact(state, par);
    });
    addHabitSignal(state, 'berbakti', 2, { source: 'phone_gift_parents' });
  } else if (item.giftGroup === 'partner') {
    const partner = getPartner(state);
    if (partner) {
      partner.closeness = clamp((partner.closeness ?? 50) + 12);
      markNpcContact(state, partner);
    }
  }

  const p = ensurePhoneState(state);
  p.pendingOrders.push({
    id: `ord_${Date.now()}`,
    name: item.name,
    year,
    totalCost: pay.totalCost,
    status: 'tiba'
  });
  addLog(state, `Pesanan BelanjaAja "${item.name}" tiba dengan aman (${rp(pay.totalCost)}${promo ? `, ${promo.label}` : ''}).`, { tone: 'good' });
  return {
    ok: true,
    zonk: false,
    promo,
    totalCost: pay.totalCost,
    loan: pay.loan || null,
    msg: `${item.name} berhasil dibeli (${rp(pay.totalCost)})${promo ? ` dengan diskon ${Math.round(discountRate * 100)}%` : ''}!`
  };
}

export function topUpEwallet(state, amount, source = 'bank') {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.era.ewallet || !access.isSmartphone) {
    return { ok: false, msg: 'E-Wallet hanya tersedia di smartphone mulai era 2016+.' };
  }
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0) return { ok: false, msg: 'Nominal top-up harus lebih dari 0.' };
  const p = ensurePhoneState(state);
  const fin = ensureFinanceState(state);

  if (source === 'bank') {
    const net = requireInternet(state, access);
    if (!net.ok) return net;
    if (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler') {
      return { ok: false, msg: 'Top-up dari M-Banking butuh rekening bank reguler dewasa.' };
    }
    if ((fin.bankAccount.balance || 0) < amt) {
      return { ok: false, msg: `Saldo bank tidak cukup (tersedia ${rp(fin.bankAccount.balance || 0)}).` };
    }
    fin.bankAccount.balance = Math.round(fin.bankAccount.balance - amt);
    fin.bankAccount.dormantYears = 0;
    logPhoneTx(state, { channel: 'mbanking', kind: 'topup', desc: 'Top-up E-Wallet', amount: amt, dir: 'out' });
    logPhoneTx(state, { channel: 'ewallet', kind: 'topup', desc: 'Top-up dari M-Banking', amount: amt, dir: 'in' });
  } else {
    if (fin.cash < amt) {
      return { ok: false, msg: `Uang tunai tidak cukup (tersedia ${rp(fin.cash)}).` };
    }
    const sp = spendMoney(state, 'Lainnya', 'Top-up E-Wallet tunai', amt, { mandatory: false, isInternalTransfer: true });
    if (!sp.ok) return sp;
    logPhoneTx(state, { channel: 'ewallet', kind: 'topup', desc: 'Top-up tunai', amount: amt, dir: 'in' });
  }
  p.eWalletBalance = Math.round(p.eWalletBalance + amt);
  return { ok: true, eWalletBalance: p.eWalletBalance, msg: `Top-up E-Wallet ${rp(amt)} berhasil!` };
}

export function transferViaMbanking(state, targetType = 'parents', amount = 0) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.isSmartphone || !access.era.mbanking) {
    return { ok: false, msg: 'M-Banking hanya tersedia di smartphone mulai era 2012+.' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  const q = getQuotaBucket(state);
  if ((q.mbankingTransfer || 0) >= PHONE_QUOTAS.mbankingTransfer) {
    return { ok: false, msg: `Kuota transfer keluarga M-Banking tahun ini sudah habis (maks ${PHONE_QUOTAS.mbankingTransfer}x/tahun).` };
  }
  const fin = ensureFinanceState(state);
  if (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler') {
    return { ok: false, msg: 'M-Banking membutuhkan rekening bank reguler dewasa (e-KTP 17+).' };
  }
  const amt = Math.round(Number(amount) || 0);
  if (amt <= 0) return { ok: false, msg: 'Nominal transfer harus lebih dari 0.' };
  if ((fin.bankAccount.balance || 0) < amt) {
    return { ok: false, msg: `Saldo rekening tidak cukup (tersedia ${rp(fin.bankAccount.balance || 0)}).` };
  }

  let targets = [];
  let label = '';
  if (targetType === 'parents') {
    targets = getParents(state);
    label = 'orang tua';
  } else if (targetType === 'partner') {
    const partner = getPartner(state);
    if (partner) targets = [partner];
    label = 'pasangan';
  }
  if (!targets.length) return { ok: false, msg: `Tidak ada kontak ${label} yang aktif.` };

  q.mbankingTransfer = (q.mbankingTransfer || 0) + 1;
  fin.bankAccount.balance = Math.round(fin.bankAccount.balance - amt);
  fin.bankAccount.dormantYears = 0;

  const share = Math.round(amt / targets.length);
  targets.forEach((npc) => {
    npc.closeness = clamp((npc.closeness ?? 50) + (targetType === 'parents' ? 7 : 8));
    npc.trust = clamp((npc.trust ?? 60) + 4);
    npc.savings = Math.round((npc.savings || 0) + share);
    npc.stress = clamp((npc.stress ?? 40) - 5);
    markNpcContact(state, npc);
  });
  logPhoneTx(state, { channel: 'mbanking', kind: 'transfer', desc: `Transfer ke ${label}`, amount: amt, dir: 'out' });
  if (targetType === 'parents') {
    addHabitSignal(state, 'berbakti', 2, { source: 'mbanking_transfer_parents' });
  }
  addLog(state, `Aku mentransfer ${rp(amt)} kepada ${label} lewat M-Banking.`, { tone: 'good' });
  return { ok: true, balance: fin.bankAccount.balance, msg: `Transfer ${rp(amt)} ke ${label} berhasil!` };
}

export function payBillViaPhone(state, billKind, refId = null, source = 'mbanking') {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  if (!access.isSmartphone || !access.era.mbanking) {
    return { ok: false, msg: 'Pembayaran tagihan lewat HP butuh M-Banking (smartphone, era 2012+).' };
  }
  const net = requireInternet(state, access);
  if (!net.ok) return net;
  const fin = ensureCreditState(state);
  if (source === 'mbanking' && (!fin.bankAccount?.opened || fin.bankAccount.type !== 'reguler')) {
    return { ok: false, msg: 'M-Banking membutuhkan rekening bank reguler dewasa (e-KTP 17+).' };
  }

  // Helper: tarik dana dari bank ke kas sementara tanpa memicu auto-repay fin.debt
  const settleWithBankOrCash = (amount, label, runner) => {
    const need = Math.max(0, Math.round(amount));
    if (need <= 0) return { ok: false, msg: 'Tidak ada tagihan yang perlu dibayar.' };
    if (source === 'mbanking') {
      if ((fin.bankAccount.balance || 0) < need) {
        return { ok: false, msg: `Saldo rekening tidak cukup (butuh ${rp(need)}, tersedia ${rp(fin.bankAccount.balance || 0)}).` };
      }
      const debtBefore = Math.max(0, Math.round(fin.debt || 0));
      const bankBefore = Math.round(fin.bankAccount.balance || 0);
      fin.bankAccount.balance = Math.round(bankBefore - need);
      fin.bankAccount.dormantYears = 0;
      addIncome(state, 'Lainnya', 'Penarikan pembayaran tagihan M-Banking', need, {
        skipAutoDebtRepay: true,
        isInternalTransfer: true
      });
      const res = runner();
      if (!res?.ok) {
        spendMoney(state, 'Lainnya', 'Pembatalan pembayaran tagihan M-Banking', need, {
          mandatory: false,
          skipAutoDebtRepay: true,
          isInternalTransfer: true
        });
        fin.bankAccount.balance = bankBefore;
        fin.debt = debtBefore;
      } else {
        logPhoneTx(state, { channel: 'mbanking', kind: 'bill', desc: label, amount: need, dir: 'out' });
      }
      return res;
    }
    return runner();
  };

  if (billKind === 'pbb') {
    const prop = (fin.properties || []).find((x) => x.id === refId);
    if (!prop) return { ok: false, msg: 'Properti tidak ditemukan.' };
    return settleWithBankOrCash(prop.pbbArrears || 0, `Bayar PBB ${prop.name}`, () => payPropertyPbb(state, refId));
  }
  if (billKind === 'bpjs') {
    return settleWithBankOrCash(state.char?.bpjsArrears || 0, 'Bayar tunggakan BPJS Kesehatan', () => payBpjsArrears(state, currentYear(state)));
  }
  if (billKind === 'loan') {
    const loan = (fin.loans || []).find((x) => x.id === refId);
    if (!loan) return { ok: false, msg: 'Pinjaman tidak ditemukan.' };
    const remaining = Math.round(loan.amount || 0);
    const due = remaining > 0 ? Math.round(Math.min(remaining, loan.annualInstallment || remaining)) : 0;
    return settleWithBankOrCash(due, `Bayar cicilan ${loan.label || loan.kind}`, () => payLoanInstallment(state, refId, 'installment'));
  }
  return { ok: false, msg: 'Jenis tagihan tidak dikenali.' };
}

export function generateIncomingMessages(state, year = currentYear(state)) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return [];
  const p = ensurePhoneState(state);
  const rng = getRng(state);
  const created = [];

  const candidates = [];
  getParents(state).slice(0, 1).forEach((n) => candidates.push({ npc: n, group: 'parents' }));
  const partner = getPartner(state);
  if (partner) candidates.push({ npc: partner, group: 'partner' });
  const friend = (state.npcs || []).find((n) => n.group === 'friends' && n.alive && !n.isEnemy);
  if (friend) candidates.push({ npc: friend, group: 'friends' });
  if (state.career?.jobId) {
    const boss = (state.career.coworkers || []).find((cw) => cw && cw.alive !== false && (cw.isBoss || /atasan|boss|manajer/i.test(cw.role || '')));
    if (boss) candidates.push({ npc: boss, group: 'boss' });
  }

  // Rotasi kandidat agar teman & atasan ikut mengirim pesan meski ortu & pasangan sama-sama hidup
  let selected = candidates;
  if (candidates.length > 2) {
    const startIdx = Math.abs(year) % candidates.length;
    selected = [
      candidates[startIdx],
      candidates[(startIdx + 1) % candidates.length]
    ];
  } else {
    selected = candidates.slice(0, 2);
  }

  selected.forEach(({ npc, group }) => {
    const tplList = CHAT_TEMPLATES[group] || CHAT_TEMPLATES.friends;
    const msg = {
      id: `msg_${year}_${group}_${Math.floor(rng.next() * 100000)}`,
      year,
      kind: 'npc',
      npcId: npc.id,
      sender: `${npc.name} (${npc.role || (group === 'boss' ? 'Atasan' : group)})`,
      text: rng.pick(tplList),
      read: false,
      replied: false,
      resolved: false
    };
    p.messages.unshift(msg);
    created.push(msg);
  });

  if (access.isSmartphone && access.era.mbanking && year >= 2018 && !p.messages.some((m) => m.kind === 'scam_apk' && !m.resolved)) {
    if (rng.chance(0.28)) {
      const scam = {
        id: `msg_scam_${year}_${Math.floor(rng.next() * 100000)}`,
        year,
        kind: 'scam_apk',
        sender: CHAT_TEMPLATES.scam_apk.sender,
        title: CHAT_TEMPLATES.scam_apk.title,
        text: CHAT_TEMPLATES.scam_apk.text,
        read: false,
        replied: false,
        resolved: false
      };
      p.messages.unshift(scam);
      created.push(scam);
    }
  }

  // Simpan maks 20 pesan terbaru
  if (p.messages.length > 20) p.messages = p.messages.slice(0, 20);
  p.unreadMessages = p.messages.filter((m) => !m.read && !m.resolved).length;
  return created;
}

export function processAnnualPhoneTurn(state, year = currentYear(state)) {
  const p = ensurePhoneState(state);
  p.scamClickedThisYear = false;
  p.foodOrdersThisYear = 0;
  p.ojolEarningsThisYear = 0;
  p.internetActive = false;
  p.promoSeason = null;
  if (!isInPrison(state) && p.owned && getEraInfo(year).featurePhone) {
    generateIncomingMessages(state, year);
  }
  return p;
}

export function replyChatMessage(state, messageId) {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  const p = ensurePhoneState(state);
  const msg = p.messages.find((m) => m.id === messageId);
  if (!msg) return { ok: false, msg: 'Pesan tidak ditemukan.' };
  if (msg.kind === 'scam_apk') {
    return { ok: false, msg: 'Ini pesan mencurigakan. Pilih Blokir atau berisiko mengklik file .apk.' };
  }
  msg.read = true;
  msg.replied = true;
  msg.resolved = true;

  const npc = (state.npcs || []).find((n) => n.id === msg.npcId);
  if (npc) {
    markNpcContact(state, npc);
    npc.closeness = clamp((npc.closeness ?? 50) + 4);
  }
  applyStatDelta(state, { stres: -2, kebahagiaan: 2 });
  p.unreadMessages = p.messages.filter((m) => !m.read && !m.resolved).length;
  addLog(state, `Aku membalas pesan dari ${msg.sender}. Hubungan tetap terjaga hangat.`, { tone: 'good' });
  return { ok: true, npc, msg: `Pesan ke ${msg.sender} terkirim! Hubungan tetap terjaga.` };
}

export function handleApkScam(state, messageId, action = 'block') {
  const access = getPhoneAccessStatus(state);
  if (!access.allowed) return { ok: false, msg: access.msg };
  const p = ensurePhoneState(state);
  const fin = ensureFinanceState(state);
  const msg = p.messages.find((m) => m.id === messageId);
  if (!msg || msg.kind !== 'scam_apk') return { ok: false, msg: 'Pesan scam tidak ditemukan.' };
  if (msg.resolved) return { ok: false, msg: 'Pesan ini sudah ditangani.' };

  msg.read = true;
  msg.resolved = true;
  p.unreadMessages = p.messages.filter((m) => !m.read && !m.resolved).length;

  if (action === 'block') {
    applyStatDelta(state, { disiplin: 2, stres: -1 });
    addLog(state, 'Aku langsung memblokir nomor penipu yang mengirim file Undangan_Nikah.apk.', { tone: 'good' });
    return { ok: true, safe: true, drained: 0, msg: 'Bagus! Nomor penipu berhasil diblokir dan saldo aman.' };
  }

  // action === 'click' -> saldo bank / e-wallet terkuras & stres naik
  p.scamClickedThisYear = true;
  const bankBal = Math.max(0, Math.round(fin.bankAccount?.balance || 0));
  const ewBal = Math.max(0, Math.round(p.eWalletBalance || 0));
  const bankLoss = Math.min(bankBal, Math.round(bankBal * 0.45));
  const ewLoss = Math.min(ewBal, Math.round(ewBal * 0.6));
  const totalLoss = bankLoss + ewLoss;

  if (fin.bankAccount && bankLoss > 0) {
    fin.bankAccount.balance = Math.max(0, bankBal - bankLoss);
    logPhoneTx(state, { channel: 'mbanking', kind: 'scam', desc: 'Debit ilegal (.apk berbahaya)', amount: bankLoss, dir: 'out' });
  }
  if (ewLoss > 0) {
    p.eWalletBalance = Math.max(0, ewBal - ewLoss);
    logPhoneTx(state, { channel: 'ewallet', kind: 'scam', desc: 'Debit ilegal (.apk berbahaya)', amount: ewLoss, dir: 'out' });
  }

  applyStatDelta(state, { stres: 18, kebahagiaan: -14 });
  addLog(state, `WASPADA! Mengklik Undangan_Nikah.apk membuat saldo rekening/e-wallet terkuras ${rp(totalLoss)}!`, { tone: 'bad' });
  return {
    ok: true,
    safe: false,
    drained: totalLoss,
    bankLoss,
    ewLoss,
    msg: totalLoss > 0
      ? `File .apk berbahaya! Saldo terkuras ${rp(totalLoss)} (Bank: ${rp(bankLoss)}, E-Wallet: ${rp(ewLoss)}).`
      : 'File .apk berbahaya berhasil dicegah menguras saldo karena saldo digitalmu kosong, tapi data HP sempat terancam!'
  };
}

export function getLokerListings(state) {
  const year = currentYear(state);
  const c = state.char || {};
  const age = c.age || 0;
  const retired = Boolean(c.retired || state.career?.retired);
  const inIndonesia = isDomesticIndonesia(state);
  const hasKtp = Boolean(c.licenses?.ktp);
  const skckClean = c.skckClean !== false;
  const doxxed = isDoxxedActive(state);
  const hasEnglish = Boolean(
    (c.languages?.inggris || 0) >= 40
    || state.edu?.region === 'ABROAD'
    || (c.traits || []).includes('Wawasan Global')
  );

  const sourceList = inIndonesia ? ADULT_JOBS : getAvailableJobsForState(state);
  const econ = inIndonesia ? null : getAbroadEconomyProfile(c.country);

  return sourceList.filter((j) => !j.minYear || year >= j.minYear).slice(0, 12).map((job) => {
    const isStateUniformJob = Boolean(job.isAsn || job.isMil);
    const isAsnBumnJob = Boolean(
      job.isAsn || job.sector === 'asn' || job.sector === 'bumn'
      || job.cat === 'asn' || job.cat === 'bumn'
      || /\b(ASN|PNS|CPNS|PPPK|BUMN)\b/i.test(`${job.title || ''} ${job.company || ''} ${job.sector || ''}`)
    );
    const effectiveMaxAge = job.maxAge ?? (retired && !isStateUniformJob ? 70 : null);
    const reqEduOk = !job.reqEdu || hasEduLevel(state, job.reqEdu);
    const reqCertOk = !job.reqCert || Boolean(state.career?.certifications?.includes(job.reqCert));
    const skckOk = !job.skckClean || (skckClean && (year < 2024 || checkSkckEligibility(state).ok));
    const simOk = (!job.reqSim || hasSim(state, job.reqSim)) && (!job.reqSimC || hasSim(state, 'C'));
    const motorOk = !job.reqMotor || Boolean((state.finance?.vehicles || []).some((v) => v.type === 'motor'));
    const intelOk = !job.minIntel || (c.stats?.kecerdasan || 0) >= job.minIntel;
    const abroadLangCheck = job.isAbroadJob ? checkAbroadLanguageReq(state, job) : { ok: !job.reqEnglish || hasEnglish, missingLabel: 'Butuh Bahasa Inggris' };
    const langOk = abroadLangCheck.ok;
    const ageOk = (!job.minAge || age >= job.minAge) && (!effectiveMaxAge || age <= effectiveMaxAge);
    const atletOk = !job.minAtlet || (c.hidden?.atletisme || 0) >= job.minAtlet;
    const repOk = !job.minRepKampung || (c.reputation?.kampung || 0) >= job.minRepKampung;
    const blacklisted = Boolean(
      state.career?.blacklist?.includes(job.id)
      || (isAsnBumnJob && state.career?.blacklist?.includes('asn_bumn'))
    );
    const retiredBlocked = retired && isStateUniformJob;
    const docOk = inIndonesia ? hasKtp : true;
    const countryRule = inIndonesia ? null : getCountryRule(c.country);
    const j1Blocked = Boolean(!inIndonesia && !job.isRemote && countryRule?.id === 'us' && c.visa?.homeResidency2Y);
    const vioBlocked = Boolean(!inIndonesia && !job.isRemote && (c.visa?.violationCount || 0) >= 4);

    const eligible = docOk && !blacklisted && !retiredBlocked && !j1Blocked && !vioBlocked
      && ageOk && reqEduOk && reqCertOk && skckOk && simOk && motorOk
      && intelOk && langOk && atletOk && repOk;

    let reason = '';
    if (inIndonesia && !hasKtp) reason = 'Wajib memiliki e-KTP';
    else if (j1Blocked) reason = `Terblokir wajib pulang J-1 (${c.visa?.homeResidencyYearsLeft || 2} th tersisa)`;
    else if (vioBlocked) reason = `Pelanggaran visa terlalu tinggi (${c.visa?.violationCount || 0}×)`;
    else if (blacklisted) reason = 'Masuk daftar hitam perusahaan/ASN';
    else if (retiredBlocked) reason = 'Pensiunan diblokir dari ASN/TNI/Polri';
    else if (!ageOk) reason = age < (job.minAge || 0) ? `Usia min ${job.minAge} th` : `Usia maks ${effectiveMaxAge} th`;
    else if (!skckOk) reason = !skckClean ? 'Butuh SKCK bersih' : (checkSkckEligibility(state).reason || 'SKCK belum memenuhi syarat');
    else if (!reqEduOk) reason = `Minimal ${job.reqEdu}`;
    else if (!reqCertOk) {
      const certObj = CERTIFICATIONS.find((x) => x.id === job.reqCert);
      reason = `Butuh ${certObj?.name || job.reqCert}`;
    } else if (!simOk) {
      const sId = job.reqSim || 'C';
      reason = `Wajib ${getSimMeta(sId)?.label || `SIM ${sId}`}`;
    } else if (!motorOk) reason = 'Wajib memiliki sepeda motor';
    else if (!intelOk) reason = `Kecerdasan min ${job.minIntel}`;
    else if (!langOk) reason = abroadLangCheck.missingLabel || 'Butuh Bahasa Inggris';
    else if (!atletOk) reason = `Atletisme min ${job.minAtlet}%`;
    else if (!repOk) reason = `Reputasi Kampung min ${job.minRepKampung}%`;

    const estSalary = job.isAbroadJob
      ? eraCost(job.salary * (econ?.salaryMult || 2.0), year)
      : eraCost(job.salary, year);

    return {
      ...job,
      estSalary,
      eligible,
      reason,
      doxxedWarning: doxxed ? 'Catatan: Rekam jejak doxxing aktif dapat menurunkan peluang lolos seleksi.' : ''
    };
  });
}

export function getMedsosSummary(state) {
  const sm = syncSocialMediaState(state);
  return {
    ...sm,
    doxxed: isDoxxedActive(state)
  };
}

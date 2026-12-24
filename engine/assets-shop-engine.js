import {
  SHOP_STORES, AUCTION_CATALOG, PREMIUM_ASSETS_CATALOG,
  VIP_PERKS_CATALOG, RECIPES_CATALOG, SOCIAL_PLATFORMS
} from '../data/assets-shop-data.js?v=v13';
import { eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import { currentYear, getQuotaCount, bumpQuota, applyStatDelta, isInPrison } from './rules.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { addIncome, spendMoney, getLiquidFunds, spendLiquidMoney } from './finance-engine.js?v=v13';
import { ensureCreditState, canApproveOfficialCredit, createInstallmentLoan } from './credit-pinjol-engine.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';
import { getCity } from '../data/eras.js?v=v13';
import { canApplyFlpp, syncSocialMediaState } from './wni-adult-engine.js?v=v13';
import { switchPhoneDevice } from './license-engine.js?v=v13';

export function getStoreById(storeId) {
  return SHOP_STORES.find((s) => s.id === storeId) || null;
}

export function getShopItem(storeId, itemId) {
  const store = getStoreById(storeId);
  if (!store) return null;
  const item = (store.items || []).find((i) => i.id === itemId);
  return item ? { store, item } : null;
}

export function getInstallmentPreview(item, year, storeType) {
  const fullPrice = eraCost(item.price, year);
  if (storeType === 'property') {
    if (item.isLand || (item.dp && item.dp >= item.price)) return null;
    const dp = eraCost(item.dp || Math.round(item.price * 0.2), year);
    const principal = Math.max(0, fullPrice - dp);
    const tenorYears = 10;
    const rate = 0.09;
    const annualInstallment = Math.round((principal * (1 + rate * Math.min(2, tenorYears * 0.45))) / tenorYears);
    return { kind: 'kpr', kindLabel: 'KPR Bank', dp, principal, tenorYears, rate, annualInstallment };
  }
  if (!item.allowInstallment) return null;
  const kind = item.creditKind || 'paylater';
  const dp = Math.round(fullPrice * (item.dpRatio || 0.2));
  const principal = Math.max(0, fullPrice - dp);
  const tenorYears = item.tenorYears || (kind === 'leasing' ? 3 : 1);
  const rate = kind === 'leasing' ? 0.14 : 0.22;
  const annualInstallment = Math.round((principal * (1 + rate * Math.min(2, tenorYears * 0.45))) / tenorYears);
  return {
    kind,
    kindLabel: kind === 'leasing' ? 'Leasing Resmi' : 'PayLater OJK',
    dp,
    principal,
    tenorYears,
    rate,
    annualInstallment
  };
}

// ===== 1. BELANJA BARANG (TUNAI & CICILAN) =====
export function buyShopItem(state, storeId, itemId, opts = {}) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const found = getShopItem(storeId, itemId);
  if (!found) return { ok: false, msg: 'Barang tidak ditemukan di toko.' };
  const { store, item } = found;
  const age = state.char.age;
  const year = currentYear(state);

  if (age < 6) return { ok: false, msg: 'Belanja barang baru terbuka mulai usia 6 tahun.' };
  const minAge = item.minAge ?? (store.itemType === 'property' ? 18 : 6);
  if (age < minAge) return { ok: false, msg: `${item.name} baru bisa dibeli mulai usia ${minAge}+ tahun.` };
  if (item.minYear && year < item.minYear) return { ok: false, msg: `${item.name} baru tersedia mulai era ${item.minYear}+.` };

  const payMode = opts.payMode === 'installment' ? 'installment' : 'cash';
  const useFlpp = Boolean(opts.useFlpp && store.itemType === 'property' && item.id === 'rumah_kpr');
  const fullPrice = eraCost(item.price, year);
  let plan = payMode === 'installment' ? getInstallmentPreview(item, year, store.itemType) : null;

  // Pre-validate recipe unlock BEFORE charging money
  if (item.unlocksRecipe) {
    const locked = RECIPES_CATALOG.filter((r) => !fin.cookbook.includes(r.id));
    if (!locked.length) {
      return { ok: false, msg: 'Semua resep di Buku Resep Nusantara sudah kamu miliki!' };
    }
  }

  if (useFlpp && payMode === 'installment') {
    if (state.char.country && state.char.country !== 'Indonesia') {
      return { ok: false, msg: 'KPR Subsidi / FLPP hanya tersedia untuk WNI yang berdomisili di Indonesia.' };
    }
    const cityObj = getCity(state.char.cityId);
    const flppCheck = canApplyFlpp(state, cityObj?.region || 'Jawa');
    if (!flppCheck.ok) {
      return { ok: false, msg: flppCheck.reason };
    }
    const dp = Math.round(fullPrice * 0.05);
    const principal = Math.max(0, fullPrice - dp);
    const tenorYears = Math.min(20, Math.max(5, Number(opts.tenorYears) || 20));
    const rate = 0.05;
    const annualInstallment = Math.round((principal * (1 + rate * Math.min(2, tenorYears * 0.45))) / tenorYears);
    plan = { kind: 'kpr', kindLabel: 'KPR Subsidi FLPP', dp, principal, tenorYears, rate, annualInstallment, isFlpp: true };
  }

  if (payMode === 'installment') {
    if (!plan) return { ok: false, msg: `${item.name} hanya bisa dibeli secara tunai.` };
    const check = canApproveOfficialCredit(state, 3, { kind: plan.kind });
    if (!check.ok) {
      addLog(state, `Pengajuan cicilan (${plan.kindLabel}) untuk ${item.name} ditolak SLIK OJK / syarat kredit!`, {
        tone: 'warn',
        originSummary: 'Syarat KTP, rekening bank, atau SLIK OJK memblokir cicilan resmi'
      });
      return { ok: false, msg: check.reason };
    }
    const cat = store.itemType === 'property' ? 'Properti dan KPR' : store.itemType === 'vehicle' ? 'Kendaraan' : 'Lainnya';
    const spDp = spendLiquidMoney(state, cat, `DP ${plan.kindLabel} ${item.name}`, plan.dp, { mandatory: false });
    if (!spDp.ok) return spDp;
  } else {
    // Pembelian tunai mengikuti aturan umur 6-16 (bisa ortu/patungan/sendiri) vs 17+ (uang sendiri)
    if (age >= 17) {
      const cat = store.itemType === 'property' ? 'Properti dan KPR' : store.itemType === 'vehicle' ? 'Kendaraan' : 'Lainnya';
      const spCash = spendLiquidMoney(state, cat, `Beli tunai ${item.name}`, fullPrice, { mandatory: false });
      if (!spCash.ok) return spCash;
    } else {
      const pay = processPayment(state, fullPrice, opts.fundingMode || 'self', opts.selfAmount, `Beli ${item.name}`);
      if (!pay.ok) {
        addLog(state, `Aku ingin membeli ${item.name}, tetapi ${pay.msg.toLowerCase()}`, { tone: 'warn' });
        return pay;
      }
    }
  }

  let createdAssetId = null;
  let extraBody = '';

  if (store.itemType === 'vehicle') {
    const veh = {
      id: `v_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      itemId: item.id,
      name: item.name,
      type: item.type || 'motor',
      vehicleClass: item.vehicleClass || item.type || 'motor',
      reqSim: item.reqSim ?? null,
      value: fullPrice,
      upkeep: eraCost(item.upkeep || 500000, year),
      condition: 100,
      racePower: item.racePower || null,
      ico: store.ico || item.type || 'motor'
    };
    fin.vehicles.push(veh);
    createdAssetId = veh.id;
    applyStatDelta(state, { kebahagiaan: 10 });
    setStage(state, 'alun_alun', 'happy', item.name);
  } else if (store.itemType === 'property') {
    const isFlppProp = Boolean(plan?.isFlpp);
    const prop = {
      id: `p_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      itemId: item.id,
      name: isFlppProp ? `${item.name} (FLPP)` : item.name,
      value: fullPrice,
      monthlyRent: eraCost(item.monthlyRent || 0, year),
      upkeep: eraCost(item.upkeep || 1500000, year),
      isLand: Boolean(item.isLand),
      condition: 100,
      rented: isFlppProp ? false : (!item.isLand && (item.monthlyRent || 0) > 0),
      occupied: isFlppProp ? true : !item.isLand,
      isFlpp: isFlppProp,
      flppEmptyYears: 0,
      pbbArrears: 0,
      pbbMissedYears: 0
    };
    fin.properties.push(prop);
    if (!prop.isLand) fin.everOwnedHouse = true;
    createdAssetId = prop.id;
    applyStatDelta(state, { kebahagiaan: 12, repKeluarga: 6 });
  } else {
    // Possession / Buku Resep
    if (item.unlocksRecipe) {
      const locked = RECIPES_CATALOG.filter((r) => !fin.cookbook.includes(r.id));
      if (locked.length) {
        const picked = getRng(state).pick(locked);
        fin.cookbook.push(picked.id);
        extraBody = ` Resep baru terbuka di Buku Resep Nusantara: ${picked.name} (${picked.origin})!`;
      } else {
        extraBody = ' Semua resep di Buku Resep Nusantara sudah kamu miliki!';
      }
      applyStatDelta(state, { kebahagiaan: 6, kecerdasan: 2 });
    } else {
      const pos = {
        id: `pos_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        itemId: item.id,
        name: item.name,
        category: item.category || 'koleksi',
        ico: item.ico || store.ico || 'bag',
        value: fullPrice,
        condition: 100,
        prestige: item.prestige || 4,
        isFake: Boolean(item.isFake),
        inMuseum: false,
        desc: item.desc || ''
      };
      fin.possessions.push(pos);
      createdAssetId = pos.id;
      if (['gd_hp_jadul', 'gd_hp_mid', 'gd_hp_flag'].includes(item.id) && state.char.licenses?.ikd) {
        switchPhoneDevice(state, item.id);
      }
      applyStatDelta(state, { kebahagiaan: Math.min(14, 4 + Math.floor((item.prestige || 4) / 2)) });
    }
  }

  let loan = null;
  if (payMode === 'installment' && plan && plan.principal > 0) {
    loan = createInstallmentLoan(state, {
      kind: plan.kind,
      label: `${plan.kindLabel} · ${item.name}`,
      principal: plan.principal,
      rate: plan.rate,
      tenorYears: plan.tenorYears,
      linkedAssetId: createdAssetId,
      linkedAssetType: store.itemType,
      linkedAssetName: item.name
    });
    addHabitSignal(state, 'boros', 1);
    addLog(state, `Aku membeli ${item.name} secara cicilan (${plan.kindLabel}: DP ${rp(plan.dp)}, cicilan ±${rp(loan.annualInstallment)}/th selama ${plan.tenorYears} th).${extraBody}`, {
      tone: 'good',
      originSummary: 'Pembelian cicilan tercatat di SLIK OJK dan dipotong setiap tahun'
    });
  } else {
    addLog(state, `Aku membeli ${item.name} dari ${store.name} seharga ${rp(fullPrice)}.${extraBody}`, { tone: 'good' });
  }

  return {
    ok: true,
    assetId: createdAssetId,
    loan,
    resultCard: {
      title: payMode === 'installment' ? 'Cicilan Disetujui!' : 'Pembelian Berhasil!',
      ribbonTone: 'mint',
      body: payMode === 'installment'
        ? `${item.name} resmi menjadi milikmu! DP ${rp(plan.dp)}, cicilan ±${rp(loan.annualInstallment)}/th (${plan.kindLabel}).`
        : `${item.name} resmi masuk ke daftar asetmu seharga ${rp(fullPrice)}.${extraBody}`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

// ===== 2. AKSI DETAIL KENDARAAN =====
export function serviceVehicle(state, vehicleId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const v = fin.vehicles.find((x) => x.id === vehicleId);
  if (!v) return { ok: false, msg: 'Kendaraan tidak ditemukan.' };
  if ((v.condition ?? 100) >= 98) return { ok: false, msg: 'Kondisi kendaraan sudah prima (98%+).' };
  const cost = Math.max(eraCost(120000, currentYear(state)), Math.round((v.value || 1000000) * 0.04));
  const sp = spendLiquidMoney(state, 'Kendaraan', `Servis & perawatan ${v.name}`, cost, { mandatory: false });
  if (!sp.ok) return sp;
  v.condition = 100;
  applyStatDelta(state, { kebahagiaan: 3 });
  addLog(state, `Aku membawa ${v.name} ke bengkel untuk servis menyeluruh (${rp(cost)}). Kondisinya kembali 100%!`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Servis Selesai!', body: `Kondisi ${v.name} kembali 100% prima (${rp(cost)}).`, barLabel: 'Kondisi', barValue: 100 } };
}

export function driveVehicle(state, vehicleId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const v = fin.vehicles.find((x) => x.id === vehicleId);
  if (!v) return { ok: false, msg: 'Kendaraan tidak ditemukan.' };
  if (getQuotaCount(state.quotas.act, `drive_${vehicleId}`) >= 2) {
    return { ok: false, msg: 'Sudah berkeliling dengan kendaraan ini 2× tahun ini.' };
  }
  bumpQuota(state.quotas.act, `drive_${vehicleId}`);
  markActivityDone(state, 'leisure');
  v.condition = clamp((v.condition ?? 95) - 3, 10, 100);
  const isSpecial = ['kapal', 'helikopter', 'pesawat', 'balap'].includes(v.vehicleClass || v.type);
  applyStatDelta(state, { kebahagiaan: isSpecial ? 10 : 6, stres: isSpecial ? -8 : -5 });
  addLog(state, `Aku menikmati perjalanan santai menggunakan ${v.name}. Pikiran langsung segar kembali!`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Perjalanan Seru!', body: `Kamu berkeliling dengan ${v.name}. Stres berkurang dan suasana hati membaik.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function sellVehicleItem(state, vehicleId) {
  const fin = ensureCreditState(state);
  const idx = fin.vehicles.findIndex((v) => v.id === vehicleId);
  if (idx < 0) return { ok: false, msg: 'Kendaraan tidak ditemukan.' };
  const linkedLoan = fin.loans.find((l) => l.linkedAssetId === vehicleId);
  if (linkedLoan && linkedLoan.amount > 0) {
    return { ok: false, msg: `Kendaraan ini masih terikat ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi dulu di menu Pinjaman & Cicilan.` };
  }
  const v = fin.vehicles.splice(idx, 1)[0];
  const condFactor = 0.45 + 0.35 * ((v.condition ?? 85) / 100);
  const sellVal = Math.round((v.value || 0) * condFactor);
  addIncome(state, 'Jual Aset', `Jual ${v.name}`, sellVal);
  addLog(state, `Aku menjual ${v.name} (kondisi ${v.condition ?? 85}%) seharga ${rp(sellVal)}.`);
  return { ok: true, resultCard: { title: 'Kendaraan Terjual', body: `Dana ${rp(sellVal)} dari penjualan ${v.name} masuk ke kas.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

// ===== 3. AKSI DETAIL PROPERTI =====
export function renovateProperty(state, propId) {
  const fin = ensureCreditState(state);
  const p = fin.properties.find((x) => x.id === propId);
  if (!p) return { ok: false, msg: 'Properti tidak ditemukan.' };
  if ((p.condition ?? 100) >= 98) return { ok: false, msg: 'Kondisi properti sudah sangat terawat.' };
  const cost = Math.max(eraCost(2500000, currentYear(state)), Math.round((p.value || 100000000) * 0.04));
  const sp = spendLiquidMoney(state, 'Properti dan KPR', `Renovasi ${p.name}`, cost, { mandatory: false });
  if (!sp.ok) return sp;
  p.condition = 100;
  p.value = Math.round(p.value * 1.07);
  addLog(state, `Aku merenovasi ${p.name} (${rp(cost)}). Kondisi kembali 100% dan nilai pasarnya ikut naik!`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Renovasi Tuntas!', body: `${p.name} tampil baru. Nilai pasar kini ${rp(p.value)}.`, barLabel: 'Kondisi', barValue: 100 } };
}

export function toggleRentProperty(state, propId) {
  const fin = ensureCreditState(state);
  const p = fin.properties.find((x) => x.id === propId);
  if (!p) return { ok: false, msg: 'Properti tidak ditemukan.' };
  if (p.isLand) return { ok: false, msg: 'Lahan kosong tidak bisa disewakan sebagai hunian.' };
  p.rented = !p.rented;
  if (p.isFlpp) {
    p.occupied = !p.rented;
  }
  const flppWarn = (p.isFlpp && p.rented)
    ? ' Peringatan: rumah subsidi FLPP dilarang disewakan — jika dibiarkan melebihi 1 tahun, subsidi dapat dicabut & terkena denda clawback.'
    : '';
  addLog(state, p.rented
    ? `Aku menyewakan ${p.name} (${rp(p.monthlyRent || 0)}/bln) sebagai pemasukan pasif.${flppWarn}`
    : `Aku menghentikan sewa ${p.name} untuk dipakai sendiri / keluarga.`, { tone: (p.isFlpp && p.rented) ? 'warn' : 'normal' });
  return {
    ok: true,
    flppWarning: Boolean(p.isFlpp && p.rented),
    resultCard: {
      title: p.rented ? (p.isFlpp ? 'Peringatan FLPP: Disewakan!' : 'Properti Disewakan') : 'Dipakai Sendiri',
      ribbonTone: (p.isFlpp && p.rented) ? 'amber' : undefined,
      body: p.rented ? `${p.name} kini menghasilkan sewa ±${rp((p.monthlyRent || 0) * 12)}/th.${flppWarn}` : `${p.name} tidak lagi disewakan.`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

export function payPropertyPbb(state, propId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const p = fin.properties.find((x) => x.id === propId);
  if (!p) return { ok: false, msg: 'Properti tidak ditemukan.' };
  const arrears = Math.max(0, Math.round(p.pbbArrears || 0));
  if (arrears <= 0) return { ok: false, msg: `Tidak ada tunggakan PBB untuk ${p.name}.` };
  const sp = spendLiquidMoney(state, 'Properti dan KPR', `Pelunasan tunggakan PBB ${p.name}`, arrears, { mandatory: false });
  if (!sp.ok) return sp;
  p.pbbArrears = 0;
  p.pbbMissedYears = 0;
  addLog(state, `Aku melunasi tunggakan PBB ${p.name} sebesar ${rp(arrears)}. Properti kembali bebas tunggakan pajak.`, { tone: 'good' });
  return { ok: true, paid: arrears, resultCard: { title: 'PBB Lunas!', body: `Tunggakan PBB ${p.name} (${rp(arrears)}) sudah dibayar penuh.`, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
}

export function sellPropertyItem(state, propId) {
  const fin = ensureCreditState(state);
  const idx = fin.properties.findIndex((p) => p.id === propId);
  if (idx < 0) return { ok: false, msg: 'Properti tidak ditemukan.' };
  const targetProp = fin.properties[idx];
  const linkedLoan = fin.loans.find((l) => l.linkedAssetId === propId);
  if (linkedLoan && linkedLoan.amount > 0) {
    return { ok: false, msg: `Properti ini masih dalam jaminan ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi KPR terlebih dahulu.` };
  }
  if ((targetProp.pbbArrears || 0) > 0) {
    return { ok: false, msg: `Tidak bisa menjual ${targetProp.name} karena masih ada tunggakan PBB sebesar ${rp(targetProp.pbbArrears)}. Lunasi PBB terlebih dahulu.` };
  }
  const p = fin.properties.splice(idx, 1)[0];
  const condFactor = 0.72 + 0.23 * ((p.condition ?? 90) / 100);
  const sellVal = Math.round((p.value || 0) * condFactor);
  addIncome(state, 'Jual Aset', `Jual properti ${p.name}`, sellVal);
  addLog(state, `Aku menjual ${p.name} dan menerima dana ${rp(sellVal)}.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Properti Terjual!', body: `Hasil penjualan ${p.name} sebesar ${rp(sellVal)} masuk ke kas.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

// ===== 4. AKSI DETAIL BARANG BERHARGA & KOLEKSI =====
export function usePossession(state, itemId) {
  const fin = ensureCreditState(state);
  const item = fin.possessions.find((x) => x.id === itemId);
  if (!item) return { ok: false, msg: 'Barang tidak ditemukan.' };
  if (getQuotaCount(state.quotas.act, `use_${itemId}`) >= 2) {
    return { ok: false, msg: 'Barang ini sudah digunakan 2× tahun ini.' };
  }
  bumpQuota(state.quotas.act, `use_${itemId}`);
  markActivityDone(state, 'leisure');
  item.condition = clamp((item.condition ?? 95) - 3, 15, 100);

  if (item.category === 'musik') {
    applyStatDelta(state, { kebahagiaan: 7, stres: -7, kreativitas: 4 });
    addLog(state, `Aku memainkan ${item.name} untuk melepas penat. Bakat seni & kreativitasku makin terasah!`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Bermain Musik', body: `Kamu memainkan ${item.name}. Stres turun & kreativitas meningkat.`, barLabel: 'Kreativitas', barValue: state.char.hidden.kreativitas } };
  }
  if (item.category === 'gadget') {
    applyStatDelta(state, { kebahagiaan: 6, stres: -5, kecerdasan: 2 });
    addLog(state, `Aku memanfaatkan ${item.name} untuk berkarya & hiburan.`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Asyik Berkarya', body: `${item.name} membuat aktivitas & hiburanmu makin seru.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }
  if (item.category === 'perhiasan' || item.category === 'imitasi') {
    applyStatDelta(state, { penampilan: item.isFake ? 1 : 4, kebahagiaan: 4 });
    addLog(state, `Aku mengenakan ${item.name} saat menghadiri acara keluarga & pergaulan.`);
    return { ok: true, resultCard: { title: 'Tampil Memikat', body: `Penampilanmu makin percaya diri saat memakai ${item.name}.`, barLabel: 'Penampilan', barValue: state.char.stats.penampilan } };
  }
  applyStatDelta(state, { kebahagiaan: 5, stres: -3 });
  addLog(state, `Aku mengagumi dan merawat koleksi ${item.name}.`);
  return { ok: true, resultCard: { title: 'Menikmati Koleksi', body: `Melihat ${item.name} membuatmu bangga dan rileks.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function maintainPossession(state, itemId) {
  const fin = ensureCreditState(state);
  const item = fin.possessions.find((x) => x.id === itemId);
  if (!item) return { ok: false, msg: 'Barang tidak ditemukan.' };
  if ((item.condition ?? 100) >= 98) return { ok: false, msg: 'Kondisi barang sudah mulus (98%+).' };
  const cost = Math.max(eraCost(65000, currentYear(state)), Math.round((item.value || 500000) * 0.05));
  const sp = spendLiquidMoney(state, 'Lainnya', `Perawatan / poles ${item.name}`, cost, { mandatory: false });
  if (!sp.ok) return sp;
  item.condition = 100;
  addLog(state, `Aku membersihkan dan merawat ${item.name} (${rp(cost)}) hingga kembali 100% mulus.`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Kembali Kinclong!', body: `Kondisi ${item.name} pulih menjadi 100%.`, barLabel: 'Kondisi', barValue: 100 } };
}

export function toggleMuseumDisplay(state, itemId) {
  const fin = ensureCreditState(state);
  if (!fin.premiumAssets?.museum) {
    return { ok: false, msg: 'Kamu belum memiliki Galeri / Museum Pribadi (buka di Aset Premium).' };
  }
  const item = fin.possessions.find((x) => x.id === itemId);
  if (!item) return { ok: false, msg: 'Barang tidak ditemukan.' };
  if (item.isFake) {
    return { ok: false, msg: 'Kurator Galeri menolak memajang barang imitasi (KW) karena merusak reputasi museum!' };
  }
  item.inMuseum = !item.inMuseum;
  addLog(state, item.inMuseum
    ? `Aku memajang ${item.name} di Galeri / Museum Pribadi untuk menarik lebih banyak pengunjung.`
    : `Aku menurunkan ${item.name} dari ruang pamer Galeri Pribadi.`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: item.inMuseum ? 'Dipajang di Galeri!' : 'Diturunkan dari Galeri',
      body: item.inMuseum ? `${item.name} kini ikut menambah pendapatan tiket tahunan museum.` : `${item.name} kembali ke penyimpanan pribadi.`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

export function giftPossessionToNpc(state, itemId, npcId) {
  const fin = ensureCreditState(state);
  const idx = fin.possessions.findIndex((x) => x.id === itemId);
  if (idx < 0) return { ok: false, msg: 'Barang tidak ditemukan.' };
  const linkedLoan = fin.loans.find((l) => l.linkedAssetId === itemId && l.amount > 0);
  if (linkedLoan) {
    return { ok: false, msg: `Barang ini masih dalam cicilan ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi dulu sebelum dihadiahkan.` };
  }
  const npc = (state.npcs || []).find((n) => n.id === npcId && n.alive);
  if (!npc) return { ok: false, msg: 'Penerima hadiah tidak ditemukan.' };

  const item = fin.possessions.splice(idx, 1)[0];
  const rng = getRng(state);

  if (item.isFake && rng.chance(0.68)) {
    npc.closeness = clamp(npc.closeness - 18);
    npc.respect = clamp((npc.respect ?? 60) - 15);
    npc.memories = npc.memories || [];
    npc.memories.unshift(`Diberi hadiah barang imitasi (${item.name}) (${currentYear(state)})`);
    applyStatDelta(state, { kebahagiaan: -8, stres: 6, integritas: -6 });
    addLog(state, `Malu besar! ${npc.name} langsung sadar bahwa ${item.name} yang kuhadiahkan ternyata barang imitasi (KW)!`, {
      tone: 'bad',
      originSummary: 'Menghadiahkan barang imitasi merusak kepercayaan relasi'
    });
    return {
      ok: true,
      detectedFake: true,
      resultCard: {
        title: 'Ketahuan Barang KW!',
        ribbonTone: 'red',
        body: `${npc.name} tersinggung berat setelah tahu ${item.name} itu imitasi! Kedekatan anjlok −18.`,
        barLabel: `Kedekatan ${npc.name}`,
        barValue: npc.closeness
      }
    };
  }

  const boost = item.isFake ? 6 : clamp(10 + Math.round((item.prestige || 4) * 1.1), 10, 28);
  npc.closeness = clamp(npc.closeness + boost);
  npc.respect = clamp((npc.respect ?? 60) + Math.round(boost * 0.6));
  npc.memories = npc.memories || [];
  npc.memories.unshift(`Menerima hadiah ${item.name} (${currentYear(state)})`);
  applyStatDelta(state, { kebahagiaan: 6 });
  addLog(state, `Aku menghadiahkan ${item.name} kepada ${npc.name}. Ia terharu dan sangat senang (+${boost} kedekatan)!`, { tone: 'good' });
  return {
    ok: true,
    detectedFake: false,
    resultCard: {
      title: 'Hadiah Berkesan!',
      ribbonTone: 'mint',
      body: `${npc.name} sangat menyukai ${item.name}! Kedekatan meningkat +${boost}.`,
      barLabel: `Kedekatan ${npc.name}`,
      barValue: npc.closeness
    }
  };
}

export function pawnPossession(state, itemId) {
  const fin = ensureCreditState(state);
  const idx = fin.possessions.findIndex((x) => x.id === itemId);
  if (idx < 0) return { ok: false, msg: 'Barang tidak ditemukan.' };
  const linkedLoan = fin.loans.find((l) => l.linkedAssetId === itemId && l.amount > 0);
  if (linkedLoan) {
    return { ok: false, msg: `Barang ini masih terikat cicilan ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi dulu sebelum digadaikan.` };
  }
  const item = fin.possessions[idx];
  if (item.isFake) {
    return { ok: false, msg: 'Petugas Pegadaian menolak barang imitasi (KW)!' };
  }
  fin.possessions.splice(idx, 1);
  const cashVal = Math.round((item.value || 0) * 0.58 * (0.5 + 0.5 * ((item.condition ?? 85) / 100)));
  addIncome(state, 'Jual Aset', `Gadai / lepas di Pegadaian (${item.name})`, cashVal);
  addLog(state, `Aku menggadaikan & mencairkan ${item.name} di Pegadaian sebesar ${rp(cashVal)}.`);
  return { ok: true, resultCard: { title: 'Cair di Pegadaian', body: `Kamu menerima uang tunai cepat ${rp(cashVal)} dari ${item.name}.`, barLabel: 'Kas Tunai', barValue: Math.min(100, Math.round(fin.cash / 1000000)) } };
}

export function sellPossession(state, itemId) {
  const fin = ensureCreditState(state);
  const idx = fin.possessions.findIndex((x) => x.id === itemId);
  if (idx < 0) return { ok: false, msg: 'Barang tidak ditemukan.' };
  const linkedLoan = fin.loans.find((l) => l.linkedAssetId === itemId && l.amount > 0);
  if (linkedLoan) {
    return { ok: false, msg: `Barang ini masih terikat cicilan ${linkedLoan.label} (sisa ${rp(linkedLoan.amount)}). Lunasi dulu sebelum dijual.` };
  }
  const item = fin.possessions.splice(idx, 1)[0];
  const baseMult = item.isFake ? 0.15 : item.category === 'antik' ? 0.92 : item.category === 'perhiasan' ? 0.85 : 0.68;
  const sellVal = Math.round((item.value || 0) * baseMult * (0.55 + 0.45 * ((item.condition ?? 85) / 100)));
  addIncome(state, 'Jual Aset', `Jual ${item.name}`, sellVal);
  addLog(state, `Aku menjual ${item.name} dan menerima ${rp(sellVal)}.`);
  return { ok: true, resultCard: { title: 'Barang Terjual', body: `Kamu menerima ${rp(sellVal)} dari penjualan ${item.name}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

// ===== 5. BALAI LELANG & ASET PREMIUM NUSANTARA =====
export function bidAuctionItem(state, auctionItemId, bidMult = 1.15) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  if (state.char.age < 18) return { ok: false, msg: 'Balai Lelang Nusantara terbuka mulai usia 18+.' };
  if (getQuotaCount(state.quotas.act, 'lelang_tahun') >= 2) {
    return { ok: false, msg: 'Batas ikut lelang 2× per tahun sudah habis.' };
  }
  const auc = AUCTION_CATALOG.find((a) => a.id === auctionItemId);
  if (!auc) return { ok: false, msg: 'Lot lelang tidak ditemukan.' };
  const year = currentYear(state);
  const bidPrice = Math.round(eraCost(auc.basePrice, year) * bidMult);
  const liquid = getLiquidFunds(state).total;
  if (liquid < bidPrice) {
    return { ok: false, msg: `Kas & saldo rekening tidak cukup untuk penawaran ${rp(bidPrice)} (kurang ${rp(bidPrice - liquid)}).` };
  }
  bumpQuota(state.quotas.act, 'lelang_tahun');
  const rng = getRng(state);
  const winProb = bidMult >= 1.35 ? 0.92 : bidMult >= 1.15 ? 0.72 : 0.46;

  if (!rng.chance(winProb)) {
    applyStatDelta(state, { kebahagiaan: -2 });
    addLog(state, `Tawaranku (${rp(bidPrice)}) untuk ${auc.name} di Balai Lelang Nusantara kalah tipis oleh kolektor lain.`, { tone: 'warn' });
    return {
      ok: true,
      won: false,
      resultCard: {
        title: 'Kalah Lelang!',
        ribbonTone: 'amber',
        body: `Kolektor lain menawar lebih tinggi untuk ${auc.name}. Kasmu tidak terpotong.`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  const sp = spendLiquidMoney(state, 'Lainnya', `Menang lelang ${auc.name}`, bidPrice, { mandatory: false });
  if (!sp.ok) return sp;
  const pos = {
    id: `auc_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    itemId: auc.id,
    name: auc.name,
    category: 'antik',
    ico: auc.ico || 'trophy',
    value: Math.round(bidPrice * 1.08),
    condition: 98,
    prestige: auc.prestige || 16,
    isFake: false,
    inMuseum: false,
    desc: auc.desc
  };
  fin.possessions.push(pos);
  applyStatDelta(state, { kebahagiaan: 10, ketenaran: 3 });
  addLog(state, `Palu diketuk! Aku memenangkan lelang ${auc.name} seharga ${rp(bidPrice)} di Balai Lelang Nusantara!`, { tone: 'good' });
  return {
    ok: true,
    won: true,
    item: pos,
    resultCard: {
      title: 'Menang Lelang!',
      ribbonTone: 'mint',
      body: `${auc.name} resmi masuk koleksimu (${rp(bidPrice)}). Bisa dipajang di Galeri / Museum Pribadi!`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

export function buyPremiumAsset(state, assetKey) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const spec = PREMIUM_ASSETS_CATALOG[assetKey];
  if (!spec) return { ok: false, msg: 'Aset premium tidak ditemukan.' };
  if (state.char.age < spec.minAge) return { ok: false, msg: `${spec.name} terbuka mulai usia ${spec.minAge}+ tahun.` };
  if (fin.premiumAssets[assetKey]) return { ok: false, msg: `Kamu sudah memiliki ${spec.name}.` };

  const year = currentYear(state);
  const cost = eraCost(spec.cost, year);
  const sp = spendLiquidMoney(state, 'Properti dan KPR', `Akuisisi ${spec.name}`, cost, { mandatory: false });
  if (!sp.ok) return sp;

  fin.premiumAssets[assetKey] = {
    id: assetKey,
    name: spec.name,
    value: cost,
    level: 1,
    annualIncome: eraCost(spec.annualIncome, year),
    annualUpkeep: eraCost(spec.annualUpkeep, year),
    trophies: 0,
    visitors: assetKey === 'museum' || assetKey === 'zoo' ? 1200 : 0
  };
  applyStatDelta(state, { kebahagiaan: 16, ketenaran: 10, repKampung: 8 });
  addLog(state, `Tonggak besar! Aku resmi mengakuisisi ${spec.name} seharga ${rp(cost)}!`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: 'Aset Premium Dimiliki!',
      ribbonTone: 'mint',
      body: `Selamat! Kamu kini pemilik resmi ${spec.name}.`,
      barLabel: 'Ketenaran',
      barValue: state.char.hidden.ketenaran
    }
  };
}

export function managePremiumAsset(state, assetKey, action) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const asset = fin.premiumAssets?.[assetKey];
  if (!asset) return { ok: false, msg: 'Kamu belum memiliki aset premium ini.' };
  const year = currentYear(state);
  const rng = getRng(state);

  if (action === 'upgrade') {
    if (asset.level >= 5) return { ok: false, msg: `${asset.name} sudah mencapai level puncak (Lv 5).` };
    const upCost = Math.round(asset.value * 0.22);
    const sp = spendLiquidMoney(state, 'Lainnya', `Ekspansi ${asset.name} Lv ${asset.level + 1}`, upCost, { mandatory: false });
    if (!sp.ok) return sp;
    asset.level += 1;
    asset.value = Math.round(asset.value + upCost * 0.9);
    asset.annualIncome = Math.round(asset.annualIncome * 1.28);
    asset.annualUpkeep = Math.round(asset.annualUpkeep * 1.15);
    applyStatDelta(state, { kebahagiaan: 8, ketenaran: 5 });
    addLog(state, `Aku menaikkan fasilitas ${asset.name} ke Level ${asset.level} (${rp(upCost)}).`, { tone: 'good' });
    return { ok: true, resultCard: { title: `${asset.name} Lv ${asset.level}`, body: `Fasilitas meningkat! Potensi omzet tahunan naik signifikan.`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
  }

  if (action === 'promote') {
    if (getQuotaCount(state.quotas.act, `promo_${assetKey}`) >= 1) return { ok: false, msg: 'Promosi sudah dilakukan tahun ini.' };
    const cost = eraCost(15000000, year);
    const sp = spendLiquidMoney(state, 'Lainnya', `Promosi acara ${asset.name}`, cost, { mandatory: false });
    if (!sp.ok) return sp;
    bumpQuota(state.quotas.act, `promo_${assetKey}`);
    const bonus = Math.round(cost * (rng.int(60, 135) / 100));
    const profit = bonus - cost;
    addIncome(state, 'Lainnya', `Tiket event khusus ${asset.name}`, bonus);
    applyStatDelta(state, { ketenaran: 4, repKampung: profit >= 0 ? 4 : 1 });
    addLog(state, profit >= 0
      ? `Acara promosi di ${asset.name} cukup ramai! Pemasukan event mencapai ${rp(bonus)} (untung bersih ${rp(profit)}).`
      : `Promosi di ${asset.name} agak sepi pengunjung. Pemasukan event hanya ${rp(bonus)} dari biaya ${rp(cost)}.`, { tone: profit >= 0 ? 'good' : 'warn' });
    return { ok: true, resultCard: { title: profit >= 0 ? 'Event Sukses!' : 'Promosi Kurang Balik Modal', body: `Pemasukan event ${rp(bonus)} (biaya ${rp(cost)}).`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
  }

  if (action === 'race_event' && assetKey === 'garage') {
    if (getQuotaCount(state.quotas.act, 'garage_race') >= 1) return { ok: false, msg: 'Kejuaraan sirkuit hanya 1× per tahun.' };
    const raceCars = fin.vehicles.filter((v) => v.vehicleClass === 'balap' || v.type === 'mobil');
    if (!raceCars.length) return { ok: false, msg: 'Kamu butuh minimal 1 mobil (ideal: mobil balap Sentul) di Garasi.' };
    bumpQuota(state.quotas.act, 'garage_race');
    const best = raceCars.slice().sort((a, b) => (b.racePower || 50) - (a.racePower || 50))[0];
    const power = (best.racePower || 52) + asset.level * 5 + Math.round((best.condition ?? 80) * 0.15);
    const winChance = clamp(power, 25, 92) / 100;
    best.condition = clamp((best.condition ?? 90) - 10, 15, 100);
    if (rng.chance(winChance)) {
      const prize = eraCost(85000000 * asset.level, year);
      asset.trophies = (asset.trophies || 0) + 1;
      addIncome(state, 'Lainnya', `Hadiah juara balap sirkuit (${best.name})`, prize);
      applyStatDelta(state, { kebahagiaan: 12, ketenaran: 8 });
      addLog(state, `JUARA! Mobil ${best.name} menjuarai ajang balap sirkuit Nusantara (+${rp(prize)} & trofi ke-${asset.trophies})!`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Juara Balap Sirkuit!', ribbonTone: 'mint', body: `${best.name} finis pertama! Hadiah ${rp(prize)} masuk ke kas.`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
    }
    applyStatDelta(state, { stres: 4 });
    addLog(state, `Aku turun balap dengan ${best.name}, namun belum naik podium tahun ini.`, { tone: 'warn' });
    return { ok: true, resultCard: { title: 'Belum Naik Podium', ribbonTone: 'amber', body: `Lawan sirkuit lebih kencang kali ini. Tingkatkan level garasi atau beli mobil balap lebih bertenaga.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  if (action === 'sell') {
    const val = Math.round(asset.value * 0.82);
    fin.premiumAssets[assetKey] = null;
    if (assetKey === 'museum') {
      fin.possessions.forEach((p) => { p.inMuseum = false; });
    }
    addIncome(state, 'Jual Aset', `Jual ${asset.name}`, val);
    addLog(state, `Aku menjual ${asset.name} dan mencairkan dana ${rp(val)}.`);
    return { ok: true, resultCard: { title: 'Aset Premium Terjual', body: `Dana ${rp(val)} dari penjualan ${asset.name} masuk ke kas.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  return { ok: false, msg: 'Aksi tidak dikenal.' };
}

// ===== 6. KLUB VIP, BUKU RESEP, & MEDIA SOSIAL =====
export function buyVipPerk(state, perkId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const perk = VIP_PERKS_CATALOG.find((p) => p.id === perkId);
  if (!perk) return { ok: false, msg: 'Keanggotaan VIP tidak ditemukan.' };
  if (state.char.age < perk.minAge) return { ok: false, msg: `Keanggotaan ini terbuka mulai usia ${perk.minAge}+ tahun.` };
  if (fin.vipPerks.includes(perk.id)) return { ok: false, msg: 'Kamu sudah aktif di keanggotaan ini.' };
  const cost = eraCost(perk.cost, currentYear(state));
  const sp = spendLiquidMoney(state, 'Gaya Hidup', `Keanggotaan VIP: ${perk.name}`, cost, { mandatory: false });
  if (!sp.ok) return sp;
  fin.vipPerks.push(perk.id);
  applyStatDelta(state, { kebahagiaan: 8, penampilan: 4 });
  addLog(state, `Aku resmi bergabung dalam ${perk.name} (${rp(cost)}).`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'VIP Aktif!', ribbonTone: 'mint', body: `${perk.name} aktif. ${perk.desc}`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function cookRecipe(state, recipeId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak tersedia selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  if (!fin.cookbook.includes(recipeId)) return { ok: false, msg: 'Resep ini belum terbuka di Buku Resepmu.' };
  if (getQuotaCount(state.quotas.act, 'cook_recipe') >= 2) return { ok: false, msg: 'Batas memasak spesial 2× per tahun sudah habis.' };
  const rec = RECIPES_CATALOG.find((r) => r.id === recipeId);
  if (!rec) return { ok: false, msg: 'Resep tidak ditemukan.' };
  bumpQuota(state.quotas.act, 'cook_recipe');
  markActivityDone(state, 'leisure');

  if (recipeId === 'nasi_liwet') {
    (state.npcs || []).filter((n) => n.alive && ['parents', 'partner', 'children', 'siblings'].includes(n.group)).forEach((n) => {
      n.closeness = clamp(n.closeness + 3);
    });
    applyStatDelta(state, { kebahagiaan: 5, stres: -3 });
  } else {
    applyStatDelta(state, { kebahagiaan: 5, kesehatan: 4, stres: -3 });
  }
  addLog(state, `Aku memasak ${rec.name} (${rec.origin}) dari Buku Resep Nusantara. Aromanya bikin suasana rumah hangat!`, { tone: 'good' });
  return { ok: true, resultCard: { title: `Masak ${rec.name}`, ribbonTone: 'mint', body: `Masakan lezat siap disantap! Efek: ${rec.effect}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

export function createSocialAccount(state, platformId) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengakses media sosial selama menjalani masa tahanan.' };
  ensureCreditState(state);
  const sm = syncSocialMediaState(state);
  const plat = SOCIAL_PLATFORMS.find((p) => p.id === platformId);
  if (!plat) return { ok: false, msg: 'Platform tidak ditemukan.' };
  const year = currentYear(state);
  if (state.char.age < plat.minAge) return { ok: false, msg: `${plat.name} terbuka mulai usia ${plat.minAge}+ tahun.` };
  if (year < plat.minYear) return { ok: false, msg: `${plat.name} baru hadir mulai era ${plat.minYear}+.` };
  if (sm.accounts.some((a) => a.id === plat.id || a.platform === plat.name || a.name === plat.name)) {
    return { ok: false, msg: `Kamu sudah punya akun ${plat.name}.` };
  }

  const prevTotal = Math.max(sm.followers || 0, sm.accounts.reduce((s, a) => s + (a.followers || 0), 0));
  sm.accounts.push({ id: plat.id, name: plat.name, platform: plat.name, followers: 120, verified: false });
  sm.active = true;
  if (!sm.platform) sm.platform = plat.name;
  sm.followers = Math.max(prevTotal + 120, sm.accounts.reduce((s, a) => s + (a.followers || 0), 0));
  addLog(state, `Aku membuat akun ${plat.name} baru untuk membangun jejaring & identitas digital.`);
  return { ok: true, resultCard: { title: `Akun ${plat.name} Aktif!`, body: `Kamu mulai dengan 120 pengikut awal. Unggah konten rutin agar pengikut berkembang!`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
}

export function postSocialContent(state, platformId, style = 'edukasi') {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa mengakses media sosial selama menjalani masa tahanan.' };
  const fin = ensureCreditState(state);
  const sm = syncSocialMediaState(state);
  const acc = sm.accounts.find((a) => a.id === platformId || a.platform === platformId || a.name === platformId);
  if (!acc) return { ok: false, msg: 'Akun belum dibuat.' };
  if (getQuotaCount(state.quotas.act, `post_${acc.id}`) >= 2) return { ok: false, msg: `Batas unggah konten ${acc.name} 2× per tahun sudah habis.` };
  bumpQuota(state.quotas.act, `post_${acc.id}`);
  const rng = getRng(state);

  const prevTotal = Math.max(sm.followers || 0, sm.accounts.reduce((s, a) => s + (a.followers || 0), 0));
  const hasFlagship = fin.possessions.some((p) => p.itemId === 'gd_hp_flag' || p.itemId === 'gd_kamera');
  const gearMult = hasFlagship ? 1.55 : 1.0;
  const baseGain = style === 'kontroversi' ? rng.int(-150, 2600) : style === 'vlog' ? rng.int(180, 1400) : rng.int(120, 950);
  const gain = Math.round(baseGain * gearMult * (1 + (state.char.hidden.ketenaran || 0) * 0.02));
  const prevAcc = acc.followers || 0;
  acc.followers = Math.max(0, prevAcc + gain);
  const delta = acc.followers - prevAcc;
  if (acc.followers >= 50000) acc.verified = true;
  sm.followers = Math.max(0, prevTotal + delta, sm.accounts.reduce((s, a) => s + (a.followers || 0), 0));

  if (style === 'kontroversi' && gain < 0) {
    applyStatDelta(state, { stres: 6, repKampung: -5 });
    addLog(state, `Unggahan sensasionalku di ${acc.name} justru menuai hujatan warganet (${gain} pengikut).`, { tone: 'warn' });
    return { ok: true, resultCard: { title: 'Kena Hujatan!', ribbonTone: 'red', body: `Kontenmu memicu pro-kontra dan kehilangan ${Math.abs(gain)} pengikut.`, barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  const fameAdd = gain >= 1200 ? 4 : gain >= 500 ? 2 : 1;
  applyStatDelta(state, { kebahagiaan: 3, ketenaran: fameAdd });
  addLog(state, `Unggahan ${style} di ${acc.name} menarik +${gain.toLocaleString('id-ID')} pengikut baru${hasFlagship ? ' (terbantu kamera/HP flagship)' : ''}!`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Konten Ramai!', ribbonTone: 'mint', body: `+${gain.toLocaleString('id-ID')} pengikut baru di ${acc.name} (total ${acc.followers.toLocaleString('id-ID')}).`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
}

export function monetizeSocial(state) {
  if (isInPrison(state)) return { ok: false, msg: 'Tidak bisa menerima endorse selama menjalani masa tahanan.' };
  ensureCreditState(state);
  const sm = syncSocialMediaState(state);
  const year = currentYear(state);
  const total = Math.max(sm.followers || 0, sm.accounts.reduce((s, a) => s + (a.followers || 0), 0));
  if (total < 1000) return { ok: false, msg: 'Butuh minimal 1.000 total pengikut untuk mulai menerima endorse / monetisasi.' };
  if (getQuotaCount(state.quotas.act, 'social_endorse') >= 1) return { ok: false, msg: 'Kontrak endorse sudah diambil tahun ini (1/1).' };
  bumpQuota(state.quotas.act, 'social_endorse');
  const cap = eraCost(250000000, year);
  const pay = Math.round(Math.min(cap, eraCost(total * 450, year)));
  addIncome(state, 'Gaji', `Endorse & monetisasi media sosial (${total.toLocaleString('id-ID')} pengikut)`, pay);
  applyStatDelta(state, { kebahagiaan: 5 });
  addLog(state, `Aku menerima bayaran endorse & monetisasi media sosial sebesar ${rp(pay)}!`, { tone: 'good' });
  return { ok: true, resultCard: { title: 'Endorse Cair!', ribbonTone: 'mint', body: `Kamu menerima ${rp(pay)} dari kerja sama konten digital.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}

// ===== 7. PROSES TAHUNAN ASET, KONDISI, SBN, VIP & ASET PREMIUM =====
export function processAnnualAssetsAndPremium(state, closedYear) {
  const fin = ensureCreditState(state);
  const rng = getRng(state);

  // SBN / ORI kupon tetap ~6.5%/th
  if ((fin.investments.sbn || 0) > 0) {
    fin.investments.sbn = Math.round(fin.investments.sbn * 1.065);
  }
  // Bonus deposito +1.5% jika punya Nasabah Prioritas Bank
  if (fin.vipPerks.includes('vip_prioritas')) {
    if ((fin.investments.deposito || 0) > 0) {
      fin.investments.deposito = Math.round(fin.investments.deposito * 1.015);
    }
    applyStatDelta(state, { kebahagiaan: 3 });
  }
  if (fin.vipPerks.includes('vip_medis')) {
    applyStatDelta(state, { kesehatan: 4 });
  }

  // Penurunan kondisi kendaraan, properti, dan barang koleksi tiap tahun
  fin.vehicles.forEach((v) => {
    v.condition = clamp((v.condition ?? 95) - rng.int(4, 8), 10, 100);
  });
  fin.properties.forEach((p) => {
    p.condition = clamp((p.condition ?? 95) - rng.int(2, 5), 20, 100);
  });
  fin.possessions.forEach((item) => {
    const wear = item.category === 'antik' || item.category === 'perhiasan' ? rng.int(1, 3) : rng.int(3, 6);
    item.condition = clamp((item.condition ?? 95) - wear, 15, 100);
    // Barang antik asli & emas/berlian nilainya perlahan naik bila kondisi terawat
    if (!item.isFake && (item.category === 'antik' || item.category === 'perhiasan') && item.condition >= 65) {
      item.value = Math.round((item.value || 0) * (item.category === 'antik' ? 1.06 : 1.04));
    }
  });

  // Pemasukan & perawatan Aset Premium Nusantara
  for (const key of ['resort', 'museum', 'garage', 'zoo']) {
    const asset = fin.premiumAssets?.[key];
    if (!asset) continue;
    let annualRev = asset.annualIncome || 0;
    if (key === 'museum') {
      const displayed = fin.possessions.filter((p) => p.inMuseum && !p.isFake);
      const exhibitUnit = eraCost(1500000, closedYear);
      const exhibitBonus = displayed.reduce((sum, p) => sum + Math.round((p.value || 0) * 0.08 + (p.prestige || 5) * exhibitUnit), 0);
      annualRev += exhibitBonus;
    }
    if (annualRev > 0) {
      const revFinal = Math.round(annualRev * (rng.int(85, 118) / 100));
      addIncome(state, 'Lainnya', `Pendapatan tahunan ${asset.name}`, revFinal, { year: closedYear });
    }
    if ((asset.annualUpkeep || 0) > 0) {
      spendMoney(state, 'Properti dan KPR', `Operasional & perawatan ${asset.name}`, asset.annualUpkeep, { mandatory: true, year: closedYear });
    }
    asset.value = Math.round(asset.value * 1.03);
  }
}

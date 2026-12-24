import test from 'node:test';
import assert from 'node:assert/strict';

import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../data/finance-data.js?v=v13';
import { ONLINE_SHOP_CATALOG } from '../data/phone-apps-data.js?v=v18';
import { createNewGame } from '../engine/state.js?v=v13';
import { currentYear } from '../engine/rules.js?v=v13';
import { ensureFinanceState, addIncome, openBankAccount, ensureYearLedger } from '../engine/finance-engine.js?v=v13';
import { createInstallmentLoan } from '../engine/credit-pinjol-engine.js?v=v13';
import { sellPossession, pawnPossession, giftPossessionToNpc } from '../engine/assets-shop-engine.js?v=v13';
import {
  ensurePhoneState,
  getPhonePendingBills,
  payBillViaPhone,
  buyOnlineShopItem,
  buyInternetQuota,
  orderFoodDelivery,
  orderRide,
  runOjolDriverShift,
  transferViaMbanking,
  generateIncomingMessages,
  getLokerListings
} from '../engine/phone-engine.js?v=v18';

function makePhoneAdult({
  birthYear = 1998,
  age = 26,
  cash = 5_000_000,
  bankBalance = 20_000_000,
  eWallet = 2_000_000,
  internetActive = true,
  country = 'Indonesia'
} = {}) {
  const s = createNewGame({
    name: 'Nadia Kusuma',
    gender: 'P',
    birthYear,
    cityId: 'jakarta',
    strata: 'menengah',
    mode: 'santai',
    seed: 77
  });
  s.char.age = age; // 2024
  s.char.country = country;
  s.char.licenses.ktp = true;
  s.char.skckClean = true;
  ensureFinanceState(s);
  const need = Math.max(0, (cash + bankBalance) - s.finance.cash);
  if (need > 0) addIncome(s, 'Gaji', 'Modal awal uji Batch 4', need);
  if (bankBalance > 0) {
    const opened = openBankAccount(s, { bankName: 'Bank Nusantara', initialDeposit: bankBalance, type: 'reguler' });
    assert.equal(opened.ok, true, opened.msg);
  }
  s.finance.possessions.push({
    id: 'pos_init_hp',
    itemId: 'gd_hp_mid',
    name: 'Smartphone Harian',
    category: 'gadget',
    value: 3_200_000,
    condition: 100
  });
  const p = ensurePhoneState(s);
  p.eWalletBalance = eWallet;
  p.internetActive = internetActive;
  return s;
}

function assertLedgerInvariant(s) {
  const y = currentYear(s);
  const l = ensureYearLedger(s, y);
  assert.equal(l.openingBalance + l.totalIn - l.totalOut, l.closingBalance);
  assert.equal(l.closingBalance, s.finance.cash);
}

test('Batch 4 (a): payBillViaPhone tidak menghapus fin.debt gratis saat rollback & tidak menarik kelebihan cicilan terakhir', () => {
  const s = makePhoneAdult({ cash: 100_000, bankBalance: 10_000_000 });
  s.finance.debt = 5_000_000;
  const loan = createInstallmentLoan(s, {
    kind: 'pinjol_legal',
    label: 'Cicilan Uji Terakhir',
    principal: 2_000_000,
    rate: 0.1,
    tenorYears: 2
  });
  // Simulasikan sisa utang lebih kecil dari annualInstallment & sudah paidThisYear agar runner() gagal (memicu rollback)
  loan.annualInstallment = 1_500_000;
  loan.amount = 400_000;
  loan.paidThisYear = true;

  const pending = getPhonePendingBills(s).find((b) => b.kind === 'loan' && b.refId === loan.id);
  assert.ok(pending);
  assert.equal(pending.amount, 400_000, 'Tagihan cicilan terakhir harus dibatasi sisa loan.amount');

  // Trigger rollback nyata: tagihan PBB dibaca 500rb di settleWithBankOrCash lalu 0 di dalam payPropertyPbb
  let pbbReads = 0;
  const flakyProp = { id: 'prop_rollback', name: 'Rumah Rollback', value: 250_000_000 };
  Object.defineProperty(flakyProp, 'pbbArrears', {
    configurable: true,
    enumerable: true,
    get() {
      pbbReads += 1;
      return pbbReads === 1 ? 500_000 : 0;
    },
    set() {}
  });
  s.finance.properties.push(flakyProp);

  const bankBefore = s.finance.bankAccount.balance;
  const debtBefore = s.finance.debt;
  const cashBefore = s.finance.cash;
  const failRes = payBillViaPhone(s, 'pbb', flakyProp.id, 'mbanking');
  assert.equal(failRes.ok, false);
  assert.equal(s.finance.debt, debtBefore, 'Rollback tidak boleh menghapus fin.debt secara gratis');
  assert.equal(s.finance.bankAccount.balance, bankBefore, 'Rollback harus mengembalikan saldo bank utuh');
  assert.equal(s.finance.cash, cashBefore, 'Rollback harus mengembalikan kas utuh');
  assertLedgerInvariant(s);

  // Cicilan terakhir hanya menarik Rp 400.000 (bukan Rp 1.500.000) dan tidak memotong fin.debt lain
  const okRes = payBillViaPhone(s, 'loan', loan.id, 'mbanking');
  assert.equal(okRes.ok, true, okRes.msg);
  assert.equal(bankBefore - s.finance.bankAccount.balance, 400_000);
  assert.equal(s.finance.debt, debtBefore, 'Bayar loan via M-Banking tidak boleh memotong fin.debt lain');
  assertLedgerInvariant(s);
});

test('Batch 4 (b): shop_buku menaikkan kecerdasan & getLokerListings membaca kecerdasan + languages.inggris + pensiunan swasta', () => {
  const buku = ONLINE_SHOP_CATALOG.find((x) => x.id === 'shop_buku');
  assert.equal(buku.effect.kecerdasan, 3);
  assert.equal(buku.effect.kepintaran, undefined);

  const s = makePhoneAdult({ cash: 5_000_000, bankBalance: 10_000_000, eWallet: 2_000_000 });
  s.char.stats.kecerdasan = 50;
  const buyRes = buyOnlineShopItem(s, 'shop_buku', 'ewallet', { forceZonk: false });
  assert.equal(buyRes.ok, true, buyRes.msg);
  assert.equal(s.char.stats.kecerdasan, 53);

  // Cek getLokerListings membaca kecerdasan, languages.inggris, pensiunan swasta vs ASN, dan doxxedWarning
  s.edu.ijazahTertinggi = 'S1';
  s.char.languages = { inggris: 45 };
  s.char.stats.kecerdasan = 80;
  s.char.retired = true;
  s.career.retired = true;
  s.finance.socialMedia = { active: true, doxxed: true, doxxedUntilYear: currentYear(s) + 1 };

  const jobs = getLokerListings(s);
  assert.ok(jobs.length > 0);
  assert.ok(jobs.every((j) => j.doxxedWarning.length > 0));
  const blockedAsn = jobs.find((j) => j.isAsn || j.isMil);
  if (blockedAsn) {
    assert.equal(blockedAsn.eligible, false);
    assert.match(blockedAsn.reason, /Pensiunan/i);
  }
  const privateJob = jobs.find((j) => !j.isAsn && !j.isMil && !j.reqCert && !j.reqSim && !j.reqMotor && !j.minAtlet);
  if (privateJob) {
    assert.equal(privateJob.eligible, true, privateJob.reason);
  }

  // Jika languages.inggris rendah & bukan ABROAD / Wawasan Global, lowongan reqEnglish ditolak
  s.char.languages = { inggris: 10 };
  s.char.traits = [];
  s.edu.region = 'ID';
  const jobsNoEng = getLokerListings(s);
  const engJob = jobsNoEng.find((j) => j.reqEnglish);
  if (engJob) {
    assert.equal(engJob.eligible, false);
  }
});

test('Batch 4 (c): gadget BelanjaAja via PayLater menautkan linkedAssetId & memblokir jual/gadai/hadiah sebelum lunas', () => {
  const s = makePhoneAdult({ cash: 5_000_000, bankBalance: 10_000_000 });
  const buy = buyOnlineShopItem(s, 'shop_hp_flag', 'paylater', { forceZonk: false });
  assert.equal(buy.ok, true, buy.msg);
  assert.ok(buy.loan);

  const pos = s.finance.possessions.find((x) => x.itemId === 'gd_hp_flag');
  assert.ok(pos);
  assert.equal(buy.loan.linkedAssetId, pos.id);
  assert.equal(buy.loan.linkedAssetType, 'possession');
  assert.equal(buy.loan.linkedAssetName, pos.name);

  const npc = s.npcs.find((n) => n.alive);
  assert.equal(sellPossession(s, pos.id).ok, false);
  assert.equal(pawnPossession(s, pos.id).ok, false);
  assert.equal(giftPossessionToNpc(s, pos.id, npc.id).ok, false);

  // Setelah lunas, barang bebas dijual
  buy.loan.amount = 0;
  assert.equal(sellPossession(s, pos.id).ok, true);
});

test('Batch 4 (d): pre-validasi BelanjaAja menolak HP duplikat, kado ortu tanpa ortu, & kado pasangan tanpa pasangan', () => {
  const s = makePhoneAdult({ eWallet: 5_000_000 });
  const ewBefore = s.phone.eWalletBalance;

  const dupHp = buyOnlineShopItem(s, 'shop_hp_mid', 'ewallet', { forceZonk: false });
  assert.equal(dupHp.ok, false);
  assert.equal(s.phone.eWalletBalance, ewBefore);

  // Hapus pasangan aktif
  s.npcs = s.npcs.filter((n) => n.group !== 'partner');
  const noPartner = buyOnlineShopItem(s, 'shop_kado_pasangan', 'ewallet', { forceZonk: false });
  assert.equal(noPartner.ok, false);
  assert.equal(s.phone.eWalletBalance, ewBefore);

  // Nonaktifkan semua orang tua
  s.npcs.filter((n) => n.group === 'parents').forEach((n) => { n.alive = false; });
  const noParent = buyOnlineShopItem(s, 'shop_kado_ortu', 'ewallet', { forceZonk: false });
  assert.equal(noParent.ok, false);
  assert.equal(s.phone.eWalletBalance, ewBefore);
});

test('Batch 4 (e): pesan atasan ChatAja muncul dari career.coworkers meski orang tua & pasangan sama-sama hidup', () => {
  const s = makePhoneAdult();
  // Pastikan ada orang tua, pasangan, teman, dan atasan di career.coworkers
  s.npcs.push({ id: 'npc_partner_b4', name: 'Raka', role: 'Pasangan', group: 'partner', gender: 'L', age: 27, alive: true, closeness: 80 });
  s.npcs.push({ id: 'npc_friend_b4', name: 'Sinta', role: 'Teman', group: 'friends', gender: 'P', age: 26, alive: true, closeness: 75 });
  s.career.jobId = 'admin_swasta';
  s.career.coworkers = [{ id: 'cw_boss_b4', name: 'Pak Hendra', role: 'Direktur', isBoss: true, alive: true, closeness: 60 }];

  const allMsgs = [];
  for (let offset = 0; offset < 4; offset++) {
    const msgs = generateIncomingMessages(s, currentYear(s) + offset);
    allMsgs.push(...msgs);
  }
  assert.ok(
    allMsgs.some((m) => m.npcId === 'cw_boss_b4' && /Pak Hendra/.test(m.sender)),
    'Pesan atasan dari state.career.coworkers harus muncul lewat rotasi ChatAja'
  );
});

test('Batch 4 (f): layanan lokal Indonesia (Ngojek, Ojol, BelanjaAja, LokerKu) diblokir saat di luar negeri & kuota/internet/bankTxLog aktif', () => {
  const sAbroad = makePhoneAdult({ country: 'Japan' });
  assert.equal(orderFoodDelivery(sAbroad, 'food_geprek', 'ewallet').ok, false);
  assert.equal(orderRide(sAbroad, 'ride_motor', 'ewallet').ok, false);
  assert.equal(runOjolDriverShift(sAbroad).ok, false);
  assert.equal(buyOnlineShopItem(sAbroad, 'shop_sembako', 'ewallet', { forceZonk: false }).ok, false);
  assert.equal(getLokerListings(sAbroad).every((j) => !j.eligible), true);

  // Internet quota check
  const sNet = makePhoneAdult({ internetActive: false, eWallet: 2_000_000 });
  assert.equal(orderFoodDelivery(sNet, 'food_geprek', 'ewallet').ok, false);
  assert.equal(buyInternetQuota(sNet).ok, true);
  assert.equal(sNet.phone.internetActive, true);
  assert.equal(orderFoodDelivery(sNet, 'food_geprek', 'ewallet').ok, true);

  // Transfer M-Banking menambah savings & mengurangi stress NPC + mencatat bankTxLog
  const parent = sNet.npcs.find((n) => n.group === 'parents' && n.alive);
  const savBefore = parent.savings || 0;
  parent.stress = 50;
  const xfer = transferViaMbanking(sNet, 'parents', 500_000);
  assert.equal(xfer.ok, true, xfer.msg);
  assert.ok(parent.savings > savBefore);
  assert.ok(parent.stress < 50);
  assert.ok(sNet.phone.bankTxLog.length >= 2);

  // Cek kategori keuangan sudah terdaftar
  assert.ok(INCOME_CATEGORIES.includes('Kerja Sampingan'));
  assert.ok(EXPENSE_CATEGORIES.includes('Transportasi'));
  assert.ok(EXPENSE_CATEGORIES.includes('Belanja Online'));
});

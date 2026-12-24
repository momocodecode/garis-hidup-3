import test from 'node:test';
import assert from 'node:assert/strict';

import { getEraInfo, eraCost } from '../data/eras.js?v=v13';
import { createNewGame } from '../engine/state.js?v=v13';
import { currentYear, evaluateRestu } from '../engine/rules.js?v=v13';
import { ensureFinanceState, addIncome, openBankAccount, getFinanceSnapshot } from '../engine/finance-engine.js?v=v13';
import { buyShopItem } from '../engine/assets-shop-engine.js?v=v13';
import { createInstallmentLoan } from '../engine/credit-pinjol-engine.js?v=v13';
import {
  ensurePhoneState,
  getPhoneAccessStatus,
  getAvailablePhoneApps,
  getPhoneBadgeCount,
  payPhoneOrder,
  orderFoodDelivery,
  runOjolDriverShift,
  buyOnlineShopItem,
  topUpEwallet,
  transferViaMbanking,
  payBillViaPhone,
  generateIncomingMessages,
  replyChatMessage,
  handleApkScam
} from '../engine/phone-engine.js?v=v18';

function makeModernAdult({ birthYear = 1998, age = 26, cash = 20_000_000, bankBalance = 15_000_000, eWallet = 500_000, phoneId = 'gd_hp_mid' } = {}) {
  const s = createNewGame({ name: 'Bima', gender: 'L', birthYear, cityId: 'jakarta', strata: 'menengah', mode: 'santai', seed: 42 });
  s.char.age = age; // year = 1998 + 26 = 2024
  s.char.licenses.ktp = true;
  s.char.skckClean = true;
  ensureFinanceState(s);
  const need = Math.max(0, (cash + bankBalance) - s.finance.cash);
  if (need > 0) addIncome(s, 'Gaji', 'Modal awal uji', need);
  if (bankBalance > 0) {
    const res = openBankAccount(s, { bankName: 'Bank Nusantara', initialDeposit: bankBalance, type: 'reguler' });
    assert.equal(res.ok, true, res.msg);
  }
  s.finance.possessions.push({ id: phoneId, name: 'Smartphone Harian', category: 'gadget', value: 3_200_000, condition: 100 });
  const p = ensurePhoneState(s);
  p.eWalletBalance = eWallet;
  p.internetActive = true;
  return s;
}

test('Kloter 3: Era flags modern tepat pada rentang tahun', () => {
  const e1995 = getEraInfo(1995);
  assert.equal(e1995.featurePhone, false);
  assert.equal(e1995.smartphone, false);
  assert.equal(e1995.onlineShop, false);

  const e2005 = getEraInfo(2005);
  assert.equal(e2005.featurePhone, true);
  assert.equal(e2005.smartphone, false);
  assert.equal(e2005.foodDelivery, false);

  const e2013 = getEraInfo(2013);
  assert.equal(e2013.smartphone, true);
  assert.equal(e2013.onlineShop, true);
  assert.equal(e2013.mbanking, true);
  assert.equal(e2013.foodDelivery, false);
  assert.equal(e2013.ewallet, false);

  const e2016 = getEraInfo(2016);
  assert.equal(e2016.foodDelivery, true);
  assert.equal(e2016.ewallet, true);
});

test('Kloter 3: Era-gating & kepemilikan HP mengunci aplikasi sesuai era', () => {
  const sOld = createNewGame({ name: 'Raka', gender: 'L', birthYear: 1988, cityId: 'bandung', strata: 'menengah', mode: 'santai', seed: 11 });
  sOld.char.age = 17; // 2005
  ensureFinanceState(sOld);
  sOld.finance.possessions = sOld.finance.possessions || [];
  sOld.finance.possessions.push({ id: 'gd_hp_jadul', name: 'HP Jadul Monokrom', category: 'gadget', value: 450000, condition: 100 });
  ensurePhoneState(sOld);

  const accOld = getPhoneAccessStatus(sOld);
  assert.equal(accOld.allowed, true);
  assert.equal(accOld.isSmartphone, false);
  const appsOld = getAvailablePhoneApps(sOld);
  const chatajaOld = appsOld.find((a) => a.id === 'chataja');
  assert.equal(chatajaOld.unlocked, true);
  assert.equal(chatajaOld.displayName, 'SMS & Telepon');
  assert.equal(appsOld.some((a) => a.id === 'ngojek' && a.unlocked), false);

  const sMod = makeModernAdult();
  const appsMod = getAvailablePhoneApps(sMod);
  assert.equal(appsMod.find((a) => a.id === 'ngojek')?.unlocked, true);
  assert.equal(appsMod.find((a) => a.id === 'belanjaaja')?.unlocked, true);
  assert.equal(appsMod.find((a) => a.id === 'mbanking')?.unlocked, true);
  assert.equal(appsMod.find((a) => a.id === 'pinjol')?.unlocked, true);
});

test('Kloter 3: Validasi transaksi ketat (anti-minus) untuk E-Wallet, M-Banking, COD, & PayLater', () => {
  const s = makeModernAdult({ cash: 10_000, bankBalance: 250_000, eWallet: 5_000 });
  // E-wallet kurang
  const rEw = payPhoneOrder(s, { itemPrice: 100_000, method: 'ewallet' });
  assert.equal(rEw.ok, false);
  assert.equal(s.phone.eWalletBalance, 5_000);

  // M-banking kurang
  const rMb = payPhoneOrder(s, { itemPrice: 500_000, method: 'mbanking' });
  assert.equal(rMb.ok, false);
  assert.equal(s.finance.bankAccount.balance, 250_000);

  // COD kurang
  const rCod = payPhoneOrder(s, { itemPrice: 50_000, method: 'cod' });
  assert.equal(rCod.ok, false);
  assert.equal(s.finance.cash, 10_000);

  // PayLater gagal jika SLIK >= 4
  s.finance.slikCol = 4;
  const rPlFail = payPhoneOrder(s, { itemPrice: 500_000, method: 'paylater', allowPaylater: true });
  assert.equal(rPlFail.ok, false);

  // PayLater berhasil jika SLIK sehat & era >= 2018 (upgrade ke Flagship karena sudah punya gd_hp_mid)
  s.finance.slikCol = 1;
  const rPlOk = buyOnlineShopItem(s, 'shop_hp_flag', 'paylater', { forceZonk: false });
  assert.equal(rPlOk.ok, true, rPlOk.msg);
  assert.equal(s.finance.loans.some((l) => l.kind === 'paylater'), true);
});

test('Kloter 3: Penjara mengunci akses HP & transaksi sepenuhnya', () => {
  const s = makeModernAdult();
  s.char.inPrison = 2;
  const acc = getPhoneAccessStatus(s);
  assert.equal(acc.allowed, false);
  assert.equal(acc.reason, 'prison');
  assert.equal(getPhoneBadgeCount(s), 0);
  const foodRes = orderFoodDelivery(s, 'food_geprek', 'ewallet');
  assert.equal(foodRes.ok, false);
});

test('Kloter 3: M-Banking terkunci tanpa rekening bank reguler dewasa', () => {
  const s = makeModernAdult({ cash: 5_000_000, bankBalance: 0, eWallet: 200_000 });
  s.finance.bankAccount = { opened: false, type: 'none', bankName: '', balance: 0, openedYear: null, dormantYears: 0 };
  const xfer = transferViaMbanking(s, 'parents', 100_000);
  assert.equal(xfer.ok, false);
  const tu = topUpEwallet(s, 100_000, 'bank');
  assert.equal(tu.ok, false);

  // Buka rekening SimPel pelajar -> tetap ditolak untuk M-Banking dewasa
  s.finance.bankAccount = { opened: true, type: 'simpel', bankName: 'Bank Pelajar', balance: 500_000, openedYear: 2020, dormantYears: 0 };
  assert.equal(transferViaMbanking(s, 'parents', 100_000).ok, false);
});

test('Kloter 3: ChatAja memperbarui lastContactAge NPC & scam Undangan_Nikah.apk menguras saldo', () => {
  const s = makeModernAdult({ cash: 5_000_000, bankBalance: 10_000_000, eWallet: 1_000_000 });
  const parent = s.npcs.find((n) => n.group === 'parents' && n.alive);
  assert.ok(parent);
  parent.lastContactAge = 18;
  s.char.country = 'Japan'; // Simulasi sedang di luar negeri

  const created = generateIncomingMessages(s, currentYear(s));
  const parentMsg = created.find((m) => m.kind === 'npc' && m.npcId === parent.id);
  assert.ok(parentMsg);
  const rep = replyChatMessage(s, parentMsg.id);
  assert.equal(rep.ok, true);
  assert.equal(parent.lastContactAge, s.char.age);

  // Uji blokir vs klik scam Undangan_Nikah.apk
  s.phone.messages.unshift({
    id: 'scam_test_1',
    year: currentYear(s),
    kind: 'scam_apk',
    sender: 'Nomor Tidak Dikenal',
    title: 'Undangan_Nikah.apk',
    text: 'Buka undangan',
    read: false,
    resolved: false
  });
  const bankBefore = s.finance.bankAccount.balance;
  const ewBefore = s.phone.eWalletBalance;
  const stressBefore = s.char.hidden.stres;
  const clickRes = handleApkScam(s, 'scam_test_1', 'click');
  assert.equal(clickRes.ok, true);
  assert.equal(clickRes.safe, false);
  assert.ok(clickRes.drained > 0);
  assert.ok(s.finance.bankAccount.balance < bankBefore);
  assert.ok(s.phone.eWalletBalance < ewBefore);
  assert.ok(s.char.hidden.stres > stressBefore);

  // Blokir aman
  s.phone.messages.unshift({
    id: 'scam_test_2',
    year: currentYear(s),
    kind: 'scam_apk',
    sender: 'Nomor Tidak Dikenal',
    title: 'Undangan_Nikah.apk',
    text: 'Buka undangan',
    read: false,
    resolved: false
  });
  const bankAfterClick = s.finance.bankAccount.balance;
  const blkRes = handleApkScam(s, 'scam_test_2', 'block');
  assert.equal(blkRes.ok, true);
  assert.equal(blkRes.safe, true);
  assert.equal(s.finance.bankAccount.balance, bankAfterClick);
});

test('Kloter 3: Mitra Driver Ngojek & bayar tagihan PBB/BPJS/loan via M-Banking jaga invariant ledger', () => {
  const s = makeModernAdult({ cash: 5_000_000, bankBalance: 10_000_000, eWallet: 200_000 });
  s.char.licenses.sims = { C: { issuedYear: 2020 } };
  s.finance.vehicles.push({ id: 'v_motor_1', name: 'Motor Matic Harian', type: 'motor', value: 16_000_000, condition: 90 });

  const shift = runOjolDriverShift(s);
  assert.equal(shift.ok, true, shift.msg);
  assert.ok(shift.earned > 0);

  // Tambahkan properti bertunggakan PBB, tunggakan BPJS, dan cicilan
  s.finance.properties.push({ id: 'prop_test', name: 'Rumah Uji', value: 250_000_000, pbbArrears: 400_000 });
  s.char.bpjsArrears = 350_000;
  s.char.bpjsStatus = 'menunggak';
  const loan = createInstallmentLoan(s, { kind: 'pinjol_legal', label: 'Cicilan Uji', principal: 2_000_000, rate: 0.15, tenorYears: 2 });

  assert.equal(payBillViaPhone(s, 'pbb', 'prop_test', 'mbanking').ok, true);
  assert.equal(payBillViaPhone(s, 'bpjs', null, 'mbanking').ok, true);
  assert.equal(payBillViaPhone(s, 'loan', loan.id, 'mbanking').ok, true);
  assert.equal(s.finance.properties[0].pbbArrears, 0);
  assert.equal(s.char.bpjsArrears, 0);

  // Cek invariant ledger
  const snap = getFinanceSnapshot(s);
  const yearEntry = s.finance.ledger[String(currentYear(s))];
  assert.equal(yearEntry.openingBalance + yearEntry.totalIn - yearEntry.totalOut, s.finance.cash);
  assert.equal(snap.cash, s.finance.cash);
});

test('Kloter 3: evaluateRestu memberi penalti SLIK Kol 4+, pinjol ilegal, dan SKCK kotor', () => {
  const s = makeModernAdult();
  const parents = s.npcs.filter((n) => n.group === 'parents' && n.alive);
  parents.forEach((p) => { p.openMinded = 75; p.religiosity = 30; p.trait = 'sabar'; });
  const partner = { religion: s.char.religion, caste: s.char.caste, strata: 'menengah' };

  assert.equal(evaluateRestu(s, partner).approved, true);

  s.finance.slikCol = 4;
  s.finance.loans.push({ kind: 'pinjol_ilegal', amount: 5_000_000 });
  s.char.skckClean = false;
  const bad = evaluateRestu(s, partner);
  assert.equal(bad.approved, false);
  assert.match(bad.reason, /SLIK OJK/i);
  assert.match(bad.reason, /pinjol ilegal/i);
  assert.match(bad.reason, /SKCK/i);
});

test('Kloter 3: Beli HP lewat Sentra Elektronik (itemId) langsung mengaktifkan Menu HP', () => {
  const s = createNewGame({ name: 'Dina', gender: 'P', birthYear: 2002, cityId: 'bandung', strata: 'menengah', mode: 'santai', seed: 99 });
  s.char.age = 22; // 2024
  ensureFinanceState(s);
  addIncome(s, 'Gaji', 'Modal beli HP', 25_000_000);

  assert.equal(getPhoneAccessStatus(s).allowed, false);
  const buy = buyShopItem(s, 'toko_elektronik', 'gd_hp_mid', { payMode: 'cash' });
  assert.equal(buy.ok, true, buy.msg);
  const pos = s.finance.possessions.find((x) => x.itemId === 'gd_hp_mid');
  assert.ok(pos, 'HP harus tersimpan dengan itemId gd_hp_mid');
  assert.notEqual(pos.id, 'gd_hp_mid', 'id instance berbeda dari itemId katalog');

  const acc = getPhoneAccessStatus(s);
  assert.equal(acc.allowed, true, acc.msg);
  assert.equal(acc.tier, 'smartphone');
  assert.equal(acc.isSmartphone, true);
  assert.ok(getAvailablePhoneApps(s).some((a) => a.id === 'ngojek' && a.unlocked));

  // Upgrade ke flagship lewat toko
  const buyFlag = buyShopItem(s, 'toko_elektronik', 'gd_hp_flag', { payMode: 'cash' });
  assert.equal(buyFlag.ok, true, buyFlag.msg);
  assert.equal(getPhoneAccessStatus(s).tier, 'flagship');
});

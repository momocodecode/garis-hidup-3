import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js?v=v13';
import { ensureYearLedger } from '../engine/finance-engine.js?v=v13';
import {
  ensureFinanceState, openBankAccount, depositToBank, withdrawFromBank,
  processAnnualBankAccount, getLiquidFunds, getYearBreakdown
} from '../engine/finance-engine.js?v=v13';
import {
  ensureLicenseState, issueKtp, startSimExam
} from '../engine/license-engine.js?v=v13';
import {
  ensureWniAdultState, isKrisEraActive, processAnnualBpjs,
  resolveDtsenMisclassification, claimJhtBalance, accrueAnnualJht,
  syncSocialMediaState, isFormalJobForBpjsTk, canApplyFlpp
} from '../engine/wni-adult-engine.js?v=v13';
import {
  ensureCreditState, canApproveOfficialCredit, takeLoanProduct,
  processAnnualLoansAndCredit
} from '../engine/credit-pinjol-engine.js?v=v13';
import {
  buyShopItem, toggleRentProperty, payPropertyPbb, buyVipPerk,
  cookRecipe, createSocialAccount, postSocialContent, monetizeSocial
} from '../engine/assets-shop-engine.js?v=v13';
import {
  initiateJobApplication, finalizeJobApplication, workAction,
  interactCoworker, firePlayer, begJobBack, sellVehicle,
  tradeGold, investMoney
} from '../engine/career-assets-engine.js?v=v13';
import { evaluateLifestyleDecay } from '../engine/lifestyle-decay.js?v=v13';
import { currentYear } from '../engine/rules.js?v=v13';

function makeChar({ birthYear = 2000, age = 26, cash = 20_000_000, bpjs = 'mandiri_aktif', strata = 'menengah' } = {}) {
  const s = createNewGame({
    name: 'Raka Pratama',
    gender: 'L',
    birthYear,
    cityId: 'jakarta',
    religion: 'Islam',
    mode: 'santai'
  });
  s.char.age = age;
  s.char.strata = strata;
  s.char.bpjsStatus = bpjs;
  s.char.country = 'Indonesia';
  s.finance.cash = cash;
  ensureLicenseState(s);
  ensureFinanceState(s);
  ensureCreditState(s);
  ensureWniAdultState(s);
  const y = currentYear(s);
  s.finance.ledger = {};
  ensureYearLedger(s, y);
  return s;
}

function assertLedgerInvariant(s, year = currentYear(s)) {
  const l = ensureYearLedger(s, year);
  assert.equal(
    l.openingBalance + l.totalIn - l.totalOut,
    l.closingBalance,
    `Ledger math mismatch in ${year}`
  );
  assert.equal(
    l.closingBalance,
    s.finance.cash,
    `Ledger closingBalance must match cash in ${year}`
  );
}

test('Batch 3 (a): strata menengah_bawah dipetakan ke DTSEN Desil 4 pada init dan sanggahan', () => {
  const s = makeChar({ birthYear: 2000, age: 22, strata: 'menengah_bawah' });
  delete s.char.dtsen;
  ensureWniAdultState(s);
  assert.equal(s.char.dtsen.desil, 4);
  assert.ok(s.char.dtsen.desil <= 4);

  s.char.dtsen.desil = 8;
  s.char.dtsen.misclassified = true;
  s.char.dtsen.disputePending = true;
  const res = resolveDtsenMisclassification(s, 'sanggah');
  assert.equal(res.ok, true);
  assert.equal(s.char.dtsen.desil, 4);
});

test('Batch 3 (b): followers viral 24.000 dari twist_viral_mendadak terjaga lintas sync, create, post, dan monetisasi', () => {
  const s = makeChar({ birthYear: 2000, age: 24, cash: 5_000_000 });
  s.char.socialMedia = {
    hasAccount: true,
    platform: 'tiktok',
    followers: 24_000,
    accounts: []
  };

  const sm = syncSocialMediaState(s);
  assert.ok(sm.followers >= 24_000);
  assert.strictEqual(s.char.socialMedia, s.finance.socialMedia);

  const created = createSocialAccount(s, 'ig');
  assert.equal(created.ok, true);
  assert.ok(s.finance.socialMedia.followers >= 24_000);

  const posted = postSocialContent(s, 'ig', 'edukasi');
  assert.equal(posted.ok, true);
  assert.ok(s.finance.socialMedia.followers >= 24_000);

  const followersBeforeMonetize = s.finance.socialMedia.followers;
  const cashBefore = s.finance.cash;
  const mon = monetizeSocial(s);
  assert.equal(mon.ok, true);
  assert.ok(s.finance.cash > cashBefore);
  assert.ok(s.finance.socialMedia.followers >= followersBeforeMonetize);
  assert.ok((mon.payout || (s.finance.cash - cashBefore)) >= Math.round(24_000 * 15));
});

test('Batch 3 (c): openBankAccount validasi parentConsent untuk SimPel & pesan e-KTP jelas untuk 17+', () => {
  const kid = makeChar({ birthYear: 2014, age: 12, cash: 500_000 });
  const noConsent = openBankAccount(kid, { type: 'simpel' });
  assert.equal(noConsent.ok, false);
  assert.equal(kid.finance.bankAccount.type, 'none');

  // kkStatus dicoret tanpa izin ortu tetap ditolak
  kid.char.kkStatus = 'dicoret';
  const dicoretFail = openBankAccount(kid, { type: 'simpel', parentConsent: false });
  assert.equal(dicoretFail.ok, false);

  kid.char.kkStatus = 'aktif';
  const okKid = openBankAccount(kid, { type: 'simpel', parentConsent: true });
  assert.equal(okKid.ok, true);
  assert.equal(kid.finance.bankAccount.type, 'simpel');

  const adult = makeChar({ birthYear: 2005, age: 21, cash: 5_000_000 });
  adult.char.licenses.ktp = false;
  const noKtp = openBankAccount(adult, { type: 'reguler', initialDeposit: 500_000 });
  assert.equal(noKtp.ok, false);
  assert.match(noKtp.msg, /e-KTP/i);
});

test('Batch 3 (d): saldo bank reguler dewasa mencegah gagal bayar BPJS, cicilan, dan PBB sambil menjaga invarian ledger', () => {
  const s = makeChar({ birthYear: 2000, age: 26, cash: 25_000_000, bpjs: 'mandiri_aktif' });
  const y = currentYear(s);
  s.char.licenses.ktp = true;
  assert.equal(openBankAccount(s, { bankName: 'Bank Nusantara', initialDeposit: 25_000_000 }).ok, true);
  assert.equal(s.finance.cash, 0);
  assert.equal(getLiquidFunds(s).bank, 25_000_000);
  assert.equal(getLiquidFunds(s).total, 25_000_000);

  // BPJS tahunan tetap aktif dibayar dari rekening bank meski cash 0
  const bpjsRes = processAnnualBpjs(s, y);
  assert.equal(bpjsRes.status, 'mandiri_aktif');
  assert.equal(s.char.bpjsStatus, 'mandiri_aktif');
  assert.equal(s.char.bpjsArrears, 0);
  assertLedgerInvariant(s, y);

  // Pinjaman aktif tidak gagal bayar meski cash 0
  const loanRes = takeLoanProduct(s, 'pinjol_legal');
  assert.equal(loanRes.ok, true);
  // Tarik seluruh kas pencairan ke bank agar cash kembali 0
  if (s.finance.cash > 0) {
    assert.equal(depositToBank(s, s.finance.cash).ok, true);
  }
  assert.equal(s.finance.cash, 0);
  const beforeBank = s.finance.bankAccount.balance;
  processAnnualLoansAndCredit(s, y);
  assert.ok(s.finance.bankAccount.balance < beforeBank);
  assert.equal(loanRes.loan.missedCount || 0, 0);
  assertLedgerInvariant(s, y);

  // PBB properti bisa dibayar dari saldo bank reguler meski cash 0
  s.finance.properties.push({
    id: 'prop_pbb_test',
    name: 'Rumah Sederhana',
    value: 300_000_000,
    pbbArrears: 350_000
  });
  const pbbRes = payPropertyPbb(s, 'prop_pbb_test');
  assert.equal(pbbRes.ok, true);
  assert.equal(s.finance.properties[0].pbbArrears, 0);
  assertLedgerInvariant(s, y);
});

test('Batch 3 (e): interactCoworker befriend & cinlok menjaga referensi objek tunggal yang sama di state.npcs', () => {
  const s = makeChar({ birthYear: 1998, age: 28, cash: 5_000_000 });
  const cw1 = { id: 'cw_ref_1', name: 'Dina', role: 'Rekan', closeness: 60, age: 27, gender: 'P', alive: true };
  const cw2 = { id: 'cw_ref_2', name: 'Tio', role: 'Rekan', closeness: 75, age: 29, gender: 'P', alive: true };
  s.career.coworkers = [cw1, cw2];

  let b;
  for (let i = 0; i < 15; i++) {
    cw1.closeness = 60;
    s.quotas = {};
    b = interactCoworker(s, cw1.id, 'befriend');
    if (b.ok) break;
  }
  assert.equal(b.ok, true);
  const npc1 = s.npcs.find((n) => n.id === cw1.id);
  assert.strictEqual(npc1, cw1);

  let c;
  for (let i = 0; i < 15; i++) {
    cw2.closeness = 75;
    s.quotas = {};
    c = interactCoworker(s, cw2.id, 'cinlok');
    if (s.npcs.some((n) => n.id === cw2.id)) break;
  }
  assert.equal(c.ok, true);
  const npc2 = s.npcs.find((n) => n.id === cw2.id);
  assert.strictEqual(npc2, cw2);
});

test('Batch 3 (f): legacy sellVehicle memblokir penjualan kendaraan dengan linkedLoan aktif', () => {
  const s = makeChar({ birthYear: 1998, age: 28, cash: 5_000_000 });
  const veh = { id: 'veh_credit_1', name: 'Motor Matic', value: 18_000_000, condition: 85 };
  s.finance.vehicles.push(veh);
  s.finance.loans.push({
    id: 'loan_veh_1',
    label: 'Leasing Motor Matic',
    kind: 'leasing',
    linkedAssetId: veh.id,
    amount: 10_000_000,
    principal: 15_000_000,
    tenorLeft: 2,
    annualInstallment: 5_000_000,
    reportsSlik: true
  });

  const sellBlocked = sellVehicle(s, veh.id);
  assert.equal(sellBlocked.ok, false);
  assert.ok(s.finance.vehicles.some((v) => v.id === veh.id));

  // Setelah lunas, penjualan diperbolehkan
  s.finance.loans[0].amount = 0;
  const sellOk = sellVehicle(s, veh.id);
  assert.equal(sellOk.ok, true);
  assert.ok(!s.finance.vehicles.some((v) => v.id === veh.id));
});

test('Batch 3 (g): pensiun mencairkan JHT sekali (anti double claim) & mengubah BPJS ppu -> mandiri_aktif', () => {
  const s = makeChar({ birthYear: 1966, age: 60, cash: 10_000_000, bpjs: 'ppu' });
  s.career.jobId = 'staf_admin';
  s.career.title = 'Manajer Senior';
  s.career.company = 'PT Nusantara';
  s.career.salary = 12_000_000;
  s.career.years = 20;
  s.career.bup = 58;
  accrueAnnualJht(s, 144_000_000);
  const initialJht = s.finance.jhtBalance;
  assert.ok(initialJht > 0);

  const ret = workAction(s, 'retire');
  assert.equal(ret.ok, true);
  assert.ok(ret.pesangon > 0);
  assert.equal(ret.jhtClaimed, initialJht);
  assert.equal(s.finance.jhtBalance, 0);
  assert.equal(s.char.bpjsStatus, 'mandiri_aktif');

  const secondClaim = claimJhtBalance(s, 'pensiun');
  assert.equal(secondClaim.ok, false);
});

test('Batch 3 (pendukung): KRIS 2026 tahunan, menunggak BPJS, bond_penalty, dormant, internal transfer, FLPP, karier, & penjara', () => {
  // isKrisEraActive mode tahunan & bulan eksplisit
  assert.equal(isKrisEraActive(2025), false);
  assert.equal(isKrisEraActive(2026), true);
  assert.equal(isKrisEraActive(2026, 10), false);
  assert.equal(isKrisEraActive(2026, 11), true);

  // BPJS menunggak + bpjsArrears > 0 tidak memotong diam-diam sambil tetap menunggak
  const sBpjs = makeChar({ birthYear: 2000, age: 26, cash: 200_000, bpjs: 'menunggak' });
  sBpjs.char.bpjsArrears = 1_000_000;
  const beforeArrears = sBpjs.char.bpjsArrears;
  const beforeCash = sBpjs.finance.cash;
  const rBpjs = processAnnualBpjs(sBpjs, 2026);
  assert.equal(rBpjs.status, 'menunggak');
  assert.equal(sBpjs.finance.cash, beforeCash);
  assert.ok(sBpjs.char.bpjsArrears > beforeArrears);

  // isBondPenalty dikecualikan dari batas 3 pinjaman konsumtif
  const sLoan = makeChar({ birthYear: 2000, age: 26, cash: 10_000_000 });
  sLoan.char.licenses.ktp = true;
  assert.equal(openBankAccount(sLoan, { initialDeposit: 1_000_000 }).ok, true);
  sLoan.finance.loans = [
    { id: 'b1', kind: 'bond_penalty', isBondPenalty: true, amount: 50_000_000, reportsSlik: true },
    { id: 'c1', kind: 'bank', amount: 1_000_000, reportsSlik: true },
    { id: 'c2', kind: 'leasing', amount: 1_000_000, reportsSlik: true }
  ];
  assert.equal(canApproveOfficialCredit(sLoan, 3).ok, true);

  // Bank dormant setelah 5 tahun saldo 0
  const sDormant = makeChar({ birthYear: 2000, age: 26, cash: 1_000_000 });
  sDormant.char.licenses.ktp = true;
  assert.equal(openBankAccount(sDormant, { initialDeposit: 500_000 }).ok, true);
  sDormant.finance.bankAccount.balance = 0;
  sDormant.finance.bankAccount.dormantYears = 4;
  processAnnualBankAccount(sDormant, 2026);
  assert.equal(sDormant.finance.bankAccount.dormant, true);

  // isInternalTransfer pada deposit/withdraw dikecualikan dari savingRate breakdown
  const sTrf = makeChar({ birthYear: 2000, age: 26, cash: 10_000_000 });
  sTrf.char.licenses.ktp = true;
  const y = currentYear(sTrf);
  assert.equal(openBankAccount(sTrf, { initialDeposit: 500_000 }).ok, true);
  assert.equal(depositToBank(sTrf, 4_000_000).ok, true);
  assert.equal(withdrawFromBank(sTrf, 1_000_000).ok, true);
  const trfTxs = sTrf.finance.ledger[y].entries.filter((t) => t.isInternalTransfer);
  assert.ok(trfTxs.length >= 2);
  const brk = getYearBreakdown(sTrf, y);
  assert.equal(brk.savingRate, null);
  assertLedgerInvariant(sTrf, y);

  // toggleRentProperty FLPP mengubah occupied = false dan memberi flppWarning
  const sFlpp = makeChar({ birthYear: 1998, age: 28, cash: 10_000_000 });
  sFlpp.finance.properties.push({ id: 'p_flpp', name: 'Rumah Subsidi', value: 185_000_000, isFlpp: true, rented: false, occupied: true });
  const rentRes = toggleRentProperty(sFlpp, 'p_flpp');
  assert.equal(rentRes.ok, true);
  assert.equal(rentRes.flppWarning, true);
  assert.equal(sFlpp.finance.properties[0].occupied, false);

  // canApplyFlpp menolak di luar Indonesia
  sFlpp.char.country = 'Jepang';
  assert.equal(canApplyFlpp(sFlpp, 'Jawa').ok, false);

  // tradeGold & investMoney wajib e-KTP dan bank reguler
  const sInv = makeChar({ birthYear: 2000, age: 26, cash: 10_000_000 });
  assert.equal(tradeGold(sInv, 1).ok, false);
  assert.equal(investMoney(sInv, 'reksadana', 1_000_000).ok, false);
  sInv.char.licenses.ktp = true;
  assert.equal(tradeGold(sInv, 1).ok, false);
  assert.equal(openBankAccount(sInv, { initialDeposit: 500_000 }).ok, true);
  assert.equal(tradeGold(sInv, 1).ok, true);

  // Karier: luar negeri diblokir untuk kerja domestik, auto NPWP Coretax & ppu, fire/begJobBack simpan kontrak/bpjs
  const sJob = makeChar({ birthYear: 1998, age: 28, cash: 5_000_000, bpjs: 'mandiri_aktif' });
  sJob.char.licenses.ktp = true;
  sJob.char.licenses.npwp = false;
  sJob.char.country = 'Singapura';
  assert.equal(initiateJobApplication(sJob, 'admin_swasta').ok, false);
  sJob.char.country = 'Indonesia';
  assert.equal(isFormalJobForBpjsTk({ jobId: 'admin_swasta', sector: 'korporat', title: 'Staf Administrasi', salary: 5_000_000 }), true);
  assert.equal(isFormalJobForBpjsTk({ jobId: 'kasir', sector: 'kuliner', title: 'Kasir / Barista Ritel', salary: 3_500_000 }), false);
  const finRes = finalizeJobApplication(sJob, 'admin_swasta', true);
  assert.ok(finRes);
  assert.equal(sJob.char.licenses.npwp, true);
  assert.equal(sJob.char.bpjsStatus, 'ppu');
  sJob.career.contractLeft = 2;
  firePlayer(sJob, 'uji');
  assert.equal(sJob.char.bpjsStatus, 'mandiri_aktif');
  assert.equal(sJob.career.firedLastJob.contractLeft, 2);
  begJobBack(sJob, sJob.career.firedLastJob);

  // Prison guards lintas modul
  const sPris = makeChar({ birthYear: 2000, age: 26, cash: 10_000_000 });
  sPris.char.inPrison = 2;
  sPris.char.licenses.ktp = false;
  sPris.career.coworkers = [{ id: 'cw_p', name: 'Budi', role: 'Rekan', closeness: 50, age: 28, alive: true }];
  assert.equal(issueKtp(sPris).ok, false);
  assert.equal(startSimExam(sPris, 'C').ok, false);
  assert.equal(takeLoanProduct(sPris, 'pinjol_legal').ok, false);
  assert.equal(buyVipPerk(sPris, 'private_jet').ok, false);
  assert.equal(cookRecipe(sPris, 'nasi_goreng').ok, false);
  assert.equal(createSocialAccount(sPris, 'ig').ok, false);
  assert.equal(postSocialContent(sPris, 'ig', 'edukasi').ok, false);
  assert.equal(workAction(sPris, 'work_hard').ok, false);
  assert.equal(interactCoworker(sPris, 'cw_p', 'lunch').ok, false);

  // Alkohol & Judi Online tidak mengurangi kas saat di penjara
  sPris.char.addictions = ['Alkohol', 'Judi Online'];
  const prisCash = sPris.finance.cash;
  evaluateLifestyleDecay(sPris);
  assert.equal(sPris.finance.cash, prisCash);
});

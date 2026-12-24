import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js?v=v13';
import {
  ensureLicenseState, issueKia, issueKtp, activateIkd, switchPhoneDevice,
  checkSkckEligibility, getSimEligibility
} from '../engine/license-engine.js?v=v13';
import {
  ensureFinanceState, openBankAccount, depositToBank, withdrawFromBank,
  processAnnualBankAccount, getFinanceSnapshot
} from '../engine/finance-engine.js?v=v13';
import {
  isKrisEraActive, getBpjsSchemeMeta, switchBpjsSegment, payBpjsArrears,
  processAnnualBpjs, isEligibleDtsenAid, resolveDtsenMisclassification,
  getJpPensionAge, accrueAnnualJht, claimJhtBalance, registerNpwpCoretax,
  computeAnnualPph21, computeAnnualPbb, canApplyFlpp, syncSocialMediaState, isDoxxedActive
} from '../engine/wni-adult-engine.js?v=v13';
import {
  ensureCreditState, canApproveOfficialCredit, takeLoanProduct, payLoanInstallment, processAnnualLoansAndCredit
} from '../engine/credit-pinjol-engine.js?v=v13';
import {
  buyShopItem, payPropertyPbb, sellPropertyItem, sellPossession, pawnPossession, giftPossessionToNpc
} from '../engine/assets-shop-engine.js?v=v13';
import {
  initiateJobApplication, interactCoworker, firePlayer, begJobBack
} from '../engine/career-assets-engine.js?v=v13';
import { performUniversalRelAction, performRoleRelAction } from '../engine/relationship-engine.js?v=v13';
import { runActivityOption } from '../engine/activity-engine.js?v=v13';

function makeChar({ birthYear = 2000, age = 25, cash = 20_000_000, bpjs = 'mandiri_aktif' } = {}) {
  const s = createNewGame({
    name: 'Bima Nusantara',
    gender: 'L',
    birthYear,
    cityId: 'jakarta',
    religion: 'Islam',
    mode: 'santai'
  });
  s.char.age = age;
  s.char.bpjsStatus = bpjs;
  s.finance.cash = cash;
  ensureLicenseState(s);
  ensureFinanceState(s);
  ensureCreditState(s);
  return s;
}

test('KIA (<17), e-KTP (17+), IKD (scan QR fisik Dukcapil & verifikasi ulang saat ganti HP)', () => {
  const minor = makeChar({ birthYear: 2012, age: 12 });
  assert.equal(issueKia(minor).ok, true);
  assert.equal(minor.char.licenses.kia, true);
  assert.equal(activateIkd(minor, { scannedAtDukcapil: true }).ok, false);

  const adult = makeChar({ birthYear: 2006, age: 18 });
  assert.equal(issueKia(adult).ok, false);
  assert.equal(issueKtp(adult).ok, true);
  assert.equal(activateIkd(adult, { scannedAtDukcapil: false }).ok, false);
  assert.equal(activateIkd(adult, { scannedAtDukcapil: true }).ok, true);
  assert.equal(adult.char.licenses.ikdQrVerified, true);

  const sw = switchPhoneDevice(adult, 'hp_baru_2026');
  assert.equal(sw.needsReverify, true);
  assert.equal(adult.char.licenses.ikdQrVerified, false);
  assert.equal(adult.char.licenses.ikdNeedsReverify, true);
});

test('Rekening Bank bertahap (SimPel 6–16 vs Reguler 17+ e-KTP) & Net Worth menghitung saldo bank + JHT', () => {
  const kid = makeChar({ birthYear: 2012, age: 12, cash: 500_000 });
  assert.equal(openBankAccount(kid, { type: 'reguler', parentConsent: true }).ok, true); // fallback SimPel otomatis karena <17 dengan izin ortu
  assert.equal(kid.finance.bankAccount.type, 'simpel');

  const adult = makeChar({ birthYear: 2004, age: 21, cash: 10_000_000 });
  // Belum punya e-KTP -> tidak bisa buka reguler
  const noKtpRes = openBankAccount(adult, { type: 'reguler', initialDeposit: 500_000 });
  assert.equal(adult.finance.bankAccount.type, 'none');
  assert.equal(noKtpRes.ok, false);

  adult.char.licenses.ktp = true;
  assert.equal(openBankAccount(adult, { bankName: 'Bank Mandiri', initialDeposit: 1_000_000 }).ok, true);
  assert.equal(adult.finance.bankAccount.type, 'reguler');
  assert.equal(depositToBank(adult, 2_000_000).ok, true);
  assert.equal(withdrawFromBank(adult, 500_000).ok, true);
  assert.equal(adult.finance.bankAccount.balance, 2_500_000);

  const annual = processAnnualBankAccount(adult, 2025);
  assert.ok(annual.interest > 0);
  accrueAnnualJht(adult, 120_000_000);
  const snap = getFinanceSnapshot(adult);
  assert.equal(snap.bankBalance, adult.finance.bankAccount.balance);
  assert.ok(snap.jhtBalance > 0);
  assert.equal(snap.netWorth, snap.totalAssets - snap.totalLiabilities);
});

test('BPJS Kesehatan KRIS 2026 (Des 2026+) & gerbang birokrasi SKCK/SIM 2024+', () => {
  assert.equal(isKrisEraActive(2026, 10), false);
  assert.equal(isKrisEraActive(2026, 11), true);
  assert.equal(getBpjsSchemeMeta(2025, 5).system, 'KELAS');
  assert.equal(getBpjsSchemeMeta(2027, 0).system, 'KRIS');
  assert.equal(getBpjsSchemeMeta(2027, 0).tiers.KRIS_C.total, 42000);

  const s = makeChar({ birthYear: 2000, age: 26, cash: 0, bpjs: 'mandiri_aktif' });
  s.char.ageMonths = 11; // Des 2026
  s.char.licenses.ktp = true;
  const r = processAnnualBpjs(s, 2026);
  assert.equal(r.status, 'menunggak');
  assert.equal(s.char.bpjsPartialRestriction, true);
  assert.equal(checkSkckEligibility(s).ok, false);
  assert.equal(getSimEligibility(s, { id: 'C', label: 'SIM C', minAge: 17 }).ok, false);

  s.finance.cash = 10_000_000;
  assert.equal(payBpjsArrears(s, 2026).ok, true);
  assert.equal(s.char.bpjsStatus, 'mandiri_aktif');
  assert.equal(checkSkckEligibility(s).ok, true);
  switchBpjsSegment(s, 'ppu', 'KRIS_A');
  assert.equal(s.char.bpjsTier, 'KRIS_A');
});

test('DTSEN Desil 1-10, Coretax/NPWP 2025+, PPh 21 progresif, JHT claim, & JP BPJS TK 57/58/59', () => {
  assert.equal(getJpPensionAge(2020), 57);
  assert.equal(getJpPensionAge(2023), 58);
  assert.equal(getJpPensionAge(2025), 59);

  const s = makeChar({ birthYear: 2000, age: 25, cash: 10_000_000 });
  s.char.strata = 'miskin';
  s.char.dtsen = { desil: 7, misclassified: true, disputePending: true, verifiedYear: 2025 };
  assert.equal(isEligibleDtsenAid(s, 'kipk'), false);
  resolveDtsenMisclassification(s, 'sanggah');
  assert.ok(s.char.dtsen.desil <= 4);
  assert.equal(isEligibleDtsenAid(s, 'kipk'), true);

  s.char.licenses.ktp = true;
  const npwp = registerNpwpCoretax(s);
  assert.equal(npwp.ok, true);
  assert.equal(npwp.mode, 'nik_coretax');
  assert.equal(computeAnnualPph21(40_000_000, 2025), 0);
  assert.ok(computeAnnualPph21(200_000_000, 2025) > 0);

  accrueAnnualJht(s, 100_000_000);
  const claim = claimJhtBalance(s, 'resign');
  assert.equal(claim.ok, true);
  assert.equal(s.finance.jhtBalance, 0);
});

test('Kredit wajib e-KTP & bank reguler, PayLater >=2018, maks 3 pinjaman, maks 1 pinjol/th, & paidThisYear skip', () => {
  const pre = makeChar({ birthYear: 1995, age: 21, cash: 50_000_000 }); // tahun 2016
  pre.char.licenses.ktp = true;
  openBankAccount(pre, { initialDeposit: 500_000 });
  assert.equal(canApproveOfficialCredit(pre, 3, { kind: 'paylater' }).ok, false);

  const s = makeChar({ birthYear: 1998, age: 24, cash: 50_000_000 }); // tahun 2022
  assert.equal(takeLoanProduct(s, 'pinjol_legal').ok, false); // tanpa e-KTP
  s.char.licenses.ktp = true;
  assert.equal(takeLoanProduct(s, 'pinjol_legal').ok, false); // tanpa bank reguler
  openBankAccount(s, { initialDeposit: 500_000 });

  const p1 = takeLoanProduct(s, 'pinjol_legal');
  assert.equal(p1.ok, true);
  assert.equal(takeLoanProduct(s, 'pinjol_ilegal').ok, false); // maks 1 pinjol/th

  const pay = payLoanInstallment(s, p1.loan.id, 'installment');
  assert.equal(pay.ok, true);
  assert.equal(p1.loan.paidThisYear, true);
  const afterManual = p1.loan.amount;
  processAnnualLoansAndCredit(s, 2022);
  assert.equal(p1.loan.amount, afterManual, 'Cicilan yang sudah dibayar manual tidak boleh ditagih ganda');
  assert.equal(p1.loan.paidThisYear, false);

  // Max 3 pinjaman aktif
  s.finance.loans.push({ id: 'x1', kind: 'bank', amount: 1_000_000, reportsSlik: true });
  s.finance.loans.push({ id: 'x2', kind: 'leasing', amount: 1_000_000, reportsSlik: true });
  assert.equal(canApproveOfficialCredit(s, 3).ok, false);
});

test('PBB menghalangi jual properti, KPR Subsidi FLPP pembeli rumah pertama, & blokir jual/gadai/hadiah barang cicilan', () => {
  const s = makeChar({ birthYear: 1998, age: 26, cash: 100_000_000 }); // tahun 2024
  s.char.licenses.ktp = true;
  openBankAccount(s, { initialDeposit: 1_000_000 });
  s.career.salary = 5_000_000;
  assert.equal(canApplyFlpp(s, 'Jawa').ok, true);
  const flppBuy = buyShopItem(s, 'agen_rumah_kpr', 'rumah_kpr', { payMode: 'installment', useFlpp: true });
  assert.equal(flppBuy.ok, true);
  assert.equal(s.finance.everOwnedHouse, true);
  assert.equal(canApplyFlpp(s, 'Jawa').ok, false);

  // Lunasi KPR FLPP, beri tunggakan PBB -> jual harus tertahan sampai PBB lunas
  const prop = s.finance.properties[0];
  s.finance.loans = [];
  prop.pbbArrears = computeAnnualPbb(prop);
  assert.equal(sellPropertyItem(s, prop.id).ok, false);
  assert.equal(payPropertyPbb(s, prop.id).ok, true);
  assert.equal(sellPropertyItem(s, prop.id).ok, true);

  // Barang cicilan diblokir untuk dijual/digadaikan/dihadiahkan
  const buy = buyShopItem(s, 'toko_musik', 'mus_keyboard', { payMode: 'installment' });
  assert.equal(buy.ok, true);
  const posId = s.finance.possessions[0].id;
  const npc = s.npcs.find((n) => n.alive);
  assert.equal(sellPossession(s, posId).ok, false);
  assert.equal(pawnPossession(s, posId).ok, false);
  assert.equal(giftPossessionToNpc(s, posId, npc.id).ok, false);
});

test('Eksploit tertutup: lamaran ditolak simpan cincin, makan siang kantor tidak gratis, kuota minta uang ortu 2x/th, pensiunan PNS diblokir ASN, & socialMedia tunggal', () => {
  const s = makeChar({ birthYear: 1998, age: 26, cash: 0 });
  s.char.licenses.ktp = true;

  // Social media tunggal & doxxed aktif
  const sm = syncSocialMediaState(s);
  assert.strictEqual(s.char.socialMedia, s.finance.socialMedia);
  sm.doxxed = true;
  sm.doxxedUntilYear = 2025;
  assert.equal(isDoxxedActive(s), true);

  // Makan siang kantor tanpa kas ditolak (ada opsi gratis bring_lunch)
  s.career.coworkers = [{ id: 'cw_1', name: 'Andi', role: 'Rekan', closeness: 50, age: 27, alive: true }];
  const lunchFail = interactCoworker(s, 'cw_1', 'lunch');
  assert.equal(lunchFail.ok, false);
  assert.equal(lunchFail.freeAlternative, 'bring_lunch');
  assert.equal(interactCoworker(s, 'cw_1', 'bring_lunch').ok, true);

  // Pensiunan PNS diblokir dari ASN/TNI/Polri
  s.career.retired = true;
  const asnRetry = initiateJobApplication(s, 'cpns_umum');
  assert.equal(asnRetry.ok, false);

  // firedLastJob preserve metadata
  s.career.jobId = 'dosen';
  s.career.title = 'Dosen';
  s.career.company = 'UI';
  s.career.salary = 8_000_000;
  s.career.isAsn = 'cpns';
  s.career.golongan = 'III/b';
  s.career.bup = 65;
  firePlayer(s, 'uji');
  assert.equal(s.career.firedLastJob.isAsn, 'cpns');
  assert.equal(s.career.firedLastJob.bup, 65);
  assert.equal(typeof begJobBack, 'function');

  // Proposal rejected keeps ring in possessions
  s.finance.cash = 20_000_000;
  const pacar = { id: 'npc_pacar_test', name: 'Sinta', role: 'Pacar', group: 'partner', gender: 'P', age: 24, alive: true, closeness: 45, cityId: s.char.cityId };
  s.npcs.push(pacar);
  const propRes = performRoleRelAction(s, pacar.id, 'propose');
  assert.equal(propRes.ok, false);
  assert.ok(s.finance.possessions.some((x) => x.name === 'Cincin Lamaran'));

  // Kuota minta uang ke orang tua maks 2x/th
  const parents = s.npcs.filter((n) => n.group === 'parents' && n.alive);
  if (parents.length) {
    parents[0].closeness = 90;
    parents[0].trait = 'dermawan';
    s.quotas.askMoney = {};
    performRoleRelAction(s, parents[0].id, 'ask_money');
    s.quotas.npcActionMap = {};
    performRoleRelAction(s, parents[0].id, 'ask_money');
    s.quotas.npcActionMap = {};
    const third = performRoleRelAction(s, parents[0].id, 'ask_money');
    assert.equal(third.ok, false);
  }

  // IVF tanpa pasangan sah tidak memotong uang
  s.finance.cash = 100_000_000;
  const beforeCash = s.finance.cash;
  const ivfFail = runActivityOption(s, 'fertility', 'ivf');
  assert.equal(ivfFail.ok, false);
  assert.equal(s.finance.cash, beforeCash);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../engine/state.js?v=v13';
import { ACTIVITIES_32 } from '../data/activities-data.js?v=v13';
import { SHOP_STORES } from '../data/assets-shop-data.js?v=v13';
import {
  ensureCreditState, takeLoanProduct, payLoanInstallment,
  restructureLoan, reportIllegalPinjol, processAnnualLoansAndCredit, resolveCreditIncident
} from '../engine/credit-pinjol-engine.js?v=v13';
import {
  buyShopItem, serviceVehicle, sellVehicleItem,
  giftPossessionToNpc, buyPremiumAsset, toggleMuseumDisplay,
  cookRecipe, createSocialAccount, postSocialContent, processAnnualAssetsAndPremium
} from '../engine/assets-shop-engine.js?v=v13';
import { getFinanceSnapshot, openBankAccount } from '../engine/finance-engine.js?v=v13';

function makeAdultState(overrides = {}) {
  const s = createNewGame({
    name: 'Raka Pratama',
    gender: 'L',
    birthYear: 1998,
    cityId: 'jakarta',
    religion: 'Islam',
    mode: 'santai'
  });
  s.char.age = 24; // Tahun 2022 -> era pinjol & medsos aktif
  s.char.licenses.ktp = true;
  s.finance.cash = 100_500_000;
  openBankAccount(s, { bankName: 'Bank Nusantara', initialDeposit: 500_000 });
  ensureCreditState(s);
  return Object.assign(s, overrides);
}

test('Belanja duplikat sudah dihapus dari Tab Aktivitas dan pindah penuh ke Pusat Belanja', () => {
  assert.equal(ACTIVITIES_32.some((a) => a.id === 'shopping'), false, 'Aktivitas shopping lama harus dihapus');
  assert.ok(SHOP_STORES.length >= 14, 'Minimal 14 toko & dealer tersedia di Pusat Belanja');
});

test('Beli tunai dan beli cicilan (Leasing) menghasilkan aset + pinjaman terhubung & menjaga buku kas', () => {
  const s = makeAdultState();
  const resCash = buyShopItem(s, 'toko_musik', 'mus_bass', { payMode: 'cash' });
  assert.equal(resCash.ok, true);
  assert.equal(s.finance.possessions.length, 1);
  assert.equal(s.finance.possessions[0].condition, 100);

  const resLease = buyShopItem(s, 'dealer_motor', 'motor_maxi', { payMode: 'installment' });
  assert.equal(resLease.ok, true);
  assert.equal(s.finance.vehicles.length, 1);
  assert.equal(s.finance.loans.length, 1);
  assert.equal(s.finance.loans[0].kind, 'leasing');
  assert.equal(s.finance.loans[0].linkedAssetId, s.finance.vehicles[0].id);

  // Kendaraan masih dalam cicilan leasing tidak boleh langsung dijual sebelum lunas
  const blockedSell = sellVehicleItem(s, s.finance.vehicles[0].id);
  assert.equal(blockedSell.ok, false);
});

test('Pinjol Legal OJK: bunga/denda dibatasi maks 100% pokok, merusak SLIK OJK saat telat, & Kol 4-5 memblokir kredit resmi', () => {
  const s = makeAdultState();
  const take = takeLoanProduct(s, 'pinjol_legal');
  assert.equal(take.ok, true);
  const ln = take.loan;
  const principal = ln.principal;
  assert.equal(ln.reportsSlik, true);
  assert.equal(ln.ojkCapped, true);

  // Kosongkan kas lalu lewati beberapa tahun gagal bayar
  s.finance.cash = 0;
  for (let i = 0; i < 6; i++) {
    processAnnualLoansAndCredit(s, 2022 + i);
  }
  // Total kewajiban Pinjol Legal OJK tidak boleh melebihi 2x pokok (bunga + denda <= 100% pokok)
  assert.ok(ln.amount <= principal * 2, `Sisa ${ln.amount} tidak boleh melebihi 2x pokok (${principal * 2})`);
  assert.ok(s.finance.slikCol >= 4, `SLIK OJK harus turun ke Kol 4/5 saat telat berkali-kali (dapat Kol ${s.finance.slikCol})`);
  assert.ok(s.modalQueue.some((m) => m.type === 'debt_collector_incident'), 'Harus memicu insiden DC resmi AFPI');

  // SLIK Kol 4/5 harus memblokir cicilan resmi baru & pinjol legal baru
  s.finance.cash = 50_000_000;
  const blockedLease = buyShopItem(s, 'dealer_motor', 'motor_bebek', { payMode: 'installment' });
  assert.equal(blockedLease.ok, false);
  const blockedLegal = takeLoanProduct(s, 'pinjol_legal');
  assert.equal(blockedLegal.ok, false);

  // Restrukturisasi OJK berhasil menurunkan cicilan tahunan
  const oldInst = ln.annualInstallment;
  const rest = restructureLoan(s, ln.id);
  assert.equal(rest.ok, true);
  assert.ok(ln.annualInstallment < oldInst);
});

test('Pinjol Ilegal: lolos meski SLIK Kol 5, tidak lapor SLIK, bunga liar, sebar data ke ortu & bos, bisa lapor Satgas Pasti OJK', () => {
  const s = makeAdultState();
  s.finance.slikCol = 5; // Blacklist SLIK
  s.career.jobId = 'staff_admin';
  s.career.title = 'Staf Admin';
  s.career.spKantor = 0;
  const parent = s.npcs.find((n) => n.group === 'parents' && n.alive);
  const startParentClose = parent ? parent.closeness : 80;

  const take = takeLoanProduct(s, 'pinjol_ilegal');
  assert.equal(take.ok, true, 'Pinjol ilegal tetap cair walau SLIK Kol 5');
  const ln = take.loan;
  assert.equal(ln.reportsSlik, false);
  assert.equal(ln.ojkCapped, false);

  // Telat bayar -> bunga liar melewati 2x pokok & memicu teror sebar data
  s.finance.cash = 0;
  processAnnualLoansAndCredit(s, 2022);
  assert.ok(ln.amount > ln.principal * 2, 'Bunga & denda pinjol ilegal harus membengkak melampaui 2x pokok');
  assert.ok(s.modalQueue.some((m) => m.type === 'pinjol_illegal_doxxing'), 'Harus memicu modal teror sebar data pinjol ilegal');
  assert.equal(s.career.spKantor, 1, 'Sebar data ke kantor harus menambah SP kantor');
  if (parent) {
    assert.ok(parent.closeness < startParentClose, 'Kedekatan orang tua harus turun akibat teror kontak');
  }

  // Lapor Satgas Pasti OJK menghentikan bunga liar & teror tahun depan
  s.modalQueue = [];
  const rep = reportIllegalPinjol(s, ln.id);
  assert.equal(rep.ok, true);
  assert.equal(ln.reportedOjk, true);
  const amtAfterReport = ln.amount;
  processAnnualLoansAndCredit(s, 2023);
  assert.equal(ln.amount, amtAfterReport);
  assert.equal(s.modalQueue.some((m) => m.type === 'pinjol_illegal_doxxing'), false);
});

test('Leasing menunggak 2x memicu Mata Elang dan menarik kendaraan bila tidak bisa bayar', () => {
  const s = makeAdultState();
  const buy = buyShopItem(s, 'dealer_motor', 'motor_bebek', { payMode: 'installment' });
  assert.equal(buy.ok, true);
  const loanId = buy.loan.id;
  s.finance.cash = 0;

  processAnnualLoansAndCredit(s, 2022); // miss 1 -> DC resmi
  s.modalQueue = [];
  processAnnualLoansAndCredit(s, 2023); // miss 2 -> Mata Elang repo!
  const repoModal = s.modalQueue.find((m) => m.type === 'leasing_repo_incident');
  assert.ok(repoModal, 'Tunggakan leasing ke-2 harus memicu insiden Mata Elang');

  const res = resolveCreditIncident(s, 'leasing_repo_incident', loanId, 'surrender');
  assert.equal(res.ok, true);
  assert.equal(s.finance.vehicles.length, 0, 'Kendaraan harus ditarik & dihapus dari daftar');
  assert.equal(s.finance.loans.length, 0, 'Pinjaman leasing ditutup setelah penarikan');
});

test('Aset Premium (Museum), Buku Resep Nusantara, Media Sosial, Servis Kondisi, dan Net Worth berjalan utuh', () => {
  const s = makeAdultState();
  s.finance.cash = 5_000_000_000;

  // Beli Galeri / Museum Pribadi & perhiasan asli -> pajang di Museum
  const buyMus = buyPremiumAsset(s, 'museum');
  assert.equal(buyMus.ok, true);
  const buyJwl = buyShopItem(s, 'toko_emas_asli', 'jwl_cincin_berlian', { payMode: 'cash' });
  assert.equal(buyJwl.ok, true);
  const disp = toggleMuseumDisplay(s, buyJwl.assetId);
  assert.equal(disp.ok, true);
  assert.equal(s.finance.possessions[0].inMuseum, true);

  // Beli paket buku resep -> buka resep baru & masak
  const beforeRecipes = s.finance.cookbook.length;
  const buyRec = buyShopItem(s, 'toko_elektronik', 'bk_resep_nusantara', { payMode: 'cash' });
  assert.equal(buyRec.ok, true);
  assert.equal(s.finance.cookbook.length, beforeRecipes + 1);
  const cook = cookRecipe(s, s.finance.cookbook[0]);
  assert.equal(cook.ok, true);

  // Media sosial: buat akun & unggah konten
  const acc = createSocialAccount(s, 'ig');
  assert.equal(acc.ok, true);
  const post = postSocialContent(s, 'ig', 'edukasi');
  assert.equal(post.ok, true);
  assert.ok(s.finance.socialMedia.followers > 120);

  // Kondisi berkurang tahunan & bisa diservis kembali 100%
  const buyVeh = buyShopItem(s, 'toko_sepeda', 'sp_mtb', { payMode: 'cash' });
  assert.equal(buyVeh.ok, true);
  processAnnualAssetsAndPremium(s, 2022);
  assert.ok(s.finance.vehicles[0].condition < 100);
  const srv = serviceVehicle(s, buyVeh.assetId);
  assert.equal(srv.ok, true);
  assert.equal(s.finance.vehicles[0].condition, 100);

  // Snapshot keuangan mencakup possessions & premiumAssets
  const snap = getFinanceSnapshot(s);
  assert.ok(snap.possessionsTotal > 0);
  assert.ok(snap.premiumAssetsTotal > 0);

  // Hadiahkan barang asli ke orang tua meningkatkan kedekatan
  const parent = s.npcs.find((n) => n.group === 'parents' && n.alive);
  if (parent) {
    parent.closeness = 50;
    const gift = giftPossessionToNpc(s, buyJwl.assetId, parent.id);
    assert.equal(gift.ok, true);
    assert.equal(gift.detectedFake, false);
    assert.ok(parent.closeness > 50);
  }
});

import {
  SHOP_GROUPS, SHOP_STORES, AUCTION_CATALOG, PREMIUM_ASSETS_CATALOG,
  VIP_PERKS_CATALOG, RECIPES_CATALOG, SOCIAL_PLATFORMS, LOAN_PRODUCTS, getSlikMeta
} from '../data/assets-shop-data.js?v=v13';
import { LIFESTYLE_TIERS, getLifestyleById } from '../data/finance-data.js?v=v13';
import { eraCost, rp, getEraInfo } from '../data/eras.js?v=v13';
import { currentYear, getParents } from '../engine/rules.js?v=v13';
import { ensureFinanceState, getFinanceSnapshot, getLiquidFunds, isLivingWithParents, setLifestyle, openBankAccount, depositToBank, withdrawFromBank } from '../engine/finance-engine.js?v=v13';
import { claimJhtBalance } from '../engine/wni-adult-engine.js?v=v13';
import {
  ensureCreditState, canApproveOfficialCredit, takeLoanProduct,
  payLoanInstallment, restructureLoan, reportIllegalPinjol, resolveCreditIncident
} from '../engine/credit-pinjol-engine.js?v=v13';
import {
  getStoreById, getShopItem, getInstallmentPreview, buyShopItem,
  serviceVehicle, driveVehicle, sellVehicleItem,
  renovateProperty, toggleRentProperty, sellPropertyItem,
  usePossession, maintainPossession, toggleMuseumDisplay, giftPossessionToNpc,
  pawnPossession, sellPossession, bidAuctionItem,
  buyPremiumAsset, managePremiumAsset, buyVipPerk,
  cookRecipe, createSocialAccount, postSocialContent, monetizeSocial
} from '../engine/assets-shop-engine.js?v=v13';
import { tradeGold, investMoney } from '../engine/career-assets-engine.js?v=v13';
import { pxIcon, vehicleIcon, propertyIcon } from './pixel-icons.js?v=v13';

function condColor(val) {
  const n = Math.max(0, Math.min(100, Math.round(val ?? 95)));
  return n >= 65 ? 'var(--stat-green)' : n >= 35 ? 'var(--stat-amber)' : 'var(--stat-red)';
}

function handleResult(res, ctx, nextModal = null) {
  if (!res) return;
  if (!res.ok) {
    ctx.toast(res.msg || 'Aksi tidak dapat dilakukan.');
    if (res.resultCard || res.parentRefusal) {
      ctx.showActionOutcome(res);
    }
    return;
  }
  if (nextModal) {
    ctx.tempModal = nextModal;
  } else {
    ctx.tempModal = null;
  }
  ctx.showActionOutcome(res);
}

export function renderAssetsModal(root, modal, state, ctx, nav) {
  if (!modal || !state) return false;
  const { closeTemp, closeTempAndRefresh, closeQueue } = nav;
  const year = currentYear(state);
  const age = state.char.age;
  ensureFinanceState(state);
  ensureCreditState(state);
  const fin = state.finance;
  const liquid = getLiquidFunds(state).total;

  // ===== 0. REKENING BANK & JHT =====
  if (modal.type === 'bank_account_modal') {
    const snap = getFinanceSnapshot(state);
    const acc = fin.bankAccount || {};
    const opened = Boolean(acc.opened);
    const isReg = opened && acc.type === 'reguler';
    const isSimpel = opened && acc.type === 'simpel';
    const hasKtp = Boolean(state.char.licenses?.ktp);
    const defaultDep = eraCost(age < 17 ? 50000 : 250000, year);
    const statusLabel = !opened
      ? 'Belum Memiliki Rekening'
      : acc.dormant
        ? `${acc.bankName || 'Bank'} (${isReg ? 'Reguler' : 'SimPel'}) · Dormant`
        : `${acc.bankName || 'Bank'} (${isReg ? 'Reguler Dewasa' : 'SimPel Pelajar'})`;
    const canClaimJht = snap.jhtBalance > 0 && (!state.career?.jobId || state.career?.retired);
    const p250 = eraCost(250000, year);
    const p1m = eraCost(1000000, year);
    const p5m = eraCost(5000000, year);

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('bank', 15)} REKENING BANK & JHT</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="margin:0 0 10px;">
              <div class="fin-row"><span>Status Rekening</span><strong>${statusLabel}</strong></div>
              <div class="fin-row"><span>Kas Tunai</span><strong style="color:var(--mint);">${rp(fin.cash)}</strong></div>
              <div class="fin-row"><span>Saldo Rekening Bank</span><strong>${rp(snap.bankBalance)}</strong></div>
              ${year >= 2016 ? `<div class="fin-row"><span>Saldo E-Wallet</span><strong>${rp(snap.eWalletBalance)}</strong></div>` : ''}
              ${snap.jhtBalance > 0 ? `<div class="fin-row"><span>Saldo JHT BPJS TK</span><strong>${rp(snap.jhtBalance)}</strong></div>` : ''}
            </div>

            ${snap.jhtBalance > 0 ? `
              <div class="panel-card" style="margin:0 0 10px;">
                <div style="font-size:12px;font-weight:800;margin-bottom:4px;">Klaim JHT BPJS Ketenagakerjaan</div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">
                  ${canClaimJht ? 'Kamu berhak mencairkan seluruh saldo JHT ke kas tunai.' : 'Klaim JHT penuh baru terbuka setelah resign, PHK, atau pensiun.'}
                </div>
                <button class="btn-sec" id="btn-claim-jht" style="width:100%;" ${canClaimJht ? '' : 'disabled'}>Klaim JHT (${rp(snap.jhtBalance)})</button>
              </div>
            ` : ''}

            ${(!opened || (isSimpel && age >= 17)) ? `
              <div class="panel-card" style="margin:0 0 10px;">
                <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">
                  ${isSimpel ? 'Upgrade ke Rekening Bank Reguler' : age >= 17 ? 'Buka Rekening Bank Reguler Dewasa' : 'Buka Tabungan Pelajar (SimPel)'}
                </div>
                ${age < 6 ? `
                  <div style="font-size:12px;color:var(--text-muted);">Tabungan Pelajar (SimPel) baru terbuka mulai usia 6 tahun.</div>
                ` : (age >= 17 && !hasKtp) ? `
                  <div style="font-size:12px;color:var(--danger);margin-bottom:8px;">
                    Wajib memiliki ${year >= 2011 ? 'e-KTP' : 'KTP'} terlebih dahulu untuk membuka rekening bank reguler dewasa.
                  </div>
                  <button class="btn-primary" id="btn-goto-ktp" style="width:100%;">Urus ${year >= 2011 ? 'e-KTP' : 'KTP'} di Lisensi & Dokumen →</button>
                ` : `
                  <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px;">
                    ${age >= 17
                      ? 'Rekening reguler membuka akses M-Banking, Emas, Deposito, Investasi, dan Kredit/Cicilan resmi.'
                      : 'Tabungan Pelajar (SimPel) bebas biaya admin tahunan dan memerlukan izin orang tua/wali.'}
                  </div>
                  <div class="form-row" style="margin-bottom:8px;">
                    <label class="form-label" for="bank-name-sel">Pilih Bank</label>
                    <select class="select-input" id="bank-name-sel">
                      ${['Bank Nusantara', 'Bank Mandiri', 'BRI', 'BCA', 'BNI', 'BSI'].map((b) => `<option value="${b}">${b}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-row" style="margin-bottom:8px;">
                    <label class="form-label" for="bank-init-dep">Setoran Awal (min ${rp(defaultDep)})</label>
                    <input class="text-input" id="bank-init-dep" type="number" min="${defaultDep}" value="${defaultDep}" />
                  </div>
                  ${age < 17
                    ? `<button class="btn-primary" id="btn-open-simpel" style="width:100%;">Buka Tabungan Pelajar (SimPel)</button>`
                    : `<button class="btn-primary" id="btn-open-reguler" style="width:100%;">${isSimpel ? 'Upgrade ke Rekening Reguler' : 'Buka Rekening Bank Reguler'}</button>`}
                `}
              </div>
            ` : ''}

            ${opened ? `
              <div class="panel-card" style="margin:0 0 10px;">
                <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">Setor & Tarik Tunai</div>
                <div class="form-row" style="margin-bottom:8px;">
                  <label class="form-label" for="bank-tx-amt">Nominal Transaksi</label>
                  <input class="text-input" id="bank-tx-amt" type="number" min="1000" value="${Math.min(Math.max(0, fin.cash), p250) || p250}" />
                </div>
                <div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Setor Tunai ke Rekening</div>
                <div class="seg-row" style="margin-bottom:6px;flex-wrap:wrap;">
                  <button class="btn-sec" data-bank-dep="${p250}">${rp(p250)}</button>
                  <button class="btn-sec" data-bank-dep="${p1m}">${rp(p1m)}</button>
                  <button class="btn-sec" data-bank-dep="${p5m}">${rp(p5m)}</button>
                  <button class="btn-sec" data-bank-dep="${Math.floor(fin.cash * 0.5)}" ${fin.cash <= 0 ? 'disabled' : ''}>50% Kas</button>
                </div>
                <button class="btn-primary" id="btn-bank-deposit" style="width:100%;margin-bottom:10px;" ${fin.cash <= 0 ? 'disabled' : ''}>Setor Sesuai Nominal</button>

                <div style="font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Tarik Tunai ke Kas</div>
                <div class="seg-row" style="margin-bottom:6px;flex-wrap:wrap;">
                  <button class="btn-sec" data-bank-wd="${p250}" ${snap.bankBalance <= 0 ? 'disabled' : ''}>${rp(p250)}</button>
                  <button class="btn-sec" data-bank-wd="${p1m}" ${snap.bankBalance <= 0 ? 'disabled' : ''}>${rp(p1m)}</button>
                  <button class="btn-sec" data-bank-wd="${p5m}" ${snap.bankBalance <= 0 ? 'disabled' : ''}>${rp(p5m)}</button>
                  <button class="btn-sec" data-bank-wd="${snap.bankBalance}" ${snap.bankBalance <= 0 ? 'disabled' : ''}>Tarik Semua</button>
                </div>
                <button class="btn-sec" id="btn-bank-withdraw" style="width:100%;" ${snap.bankBalance <= 0 ? 'disabled' : ''}>Tarik Sesuai Nominal</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>`;

    const rerenderBank = (res) => {
      if (!res) return;
      ctx.toast(res.msg || (res.ok ? 'Berhasil.' : 'Gagal.'));
      if (res.ok) {
        ctx.save();
        ctx.openModal({ type: 'bank_account_modal' }, { replace: true });
        ctx.refresh();
      }
    };
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#btn-goto-ktp')?.addEventListener('click', () => ctx.navigateTo({ tab: 'act', actCat: 'hukum' }));
    root.querySelector('#btn-claim-jht')?.addEventListener('click', () => {
      const res = claimJhtBalance(state, state.career?.retired ? 'pensiun' : 'resign');
      rerenderBank({ ok: res.ok, msg: res.ok ? `Klaim JHT ${rp(res.amount)} berhasil cair!` : res.msg });
    });
    root.querySelector('#btn-open-simpel')?.addEventListener('click', () => {
      const bankName = root.querySelector('#bank-name-sel')?.value || 'Bank Nusantara';
      const initialDeposit = Number(root.querySelector('#bank-init-dep')?.value) || defaultDep;
      const parents = getParents(state);
      const parentConsent = state.char.kkStatus !== 'dicoret' && parents.every((p) => (p.closeness ?? 50) >= 25);
      rerenderBank(openBankAccount(state, { bankName, initialDeposit, type: 'simpel', parentConsent }));
    });
    root.querySelector('#btn-open-reguler')?.addEventListener('click', () => {
      const bankName = root.querySelector('#bank-name-sel')?.value || 'Bank Nusantara';
      const initialDeposit = Number(root.querySelector('#bank-init-dep')?.value) || defaultDep;
      rerenderBank(openBankAccount(state, { bankName, initialDeposit, type: 'reguler' }));
    });
    root.querySelector('#btn-bank-deposit')?.addEventListener('click', () => {
      const amt = Number(root.querySelector('#bank-tx-amt')?.value) || 0;
      rerenderBank(depositToBank(state, amt));
    });
    root.querySelector('#btn-bank-withdraw')?.addEventListener('click', () => {
      const amt = Number(root.querySelector('#bank-tx-amt')?.value) || 0;
      rerenderBank(withdrawFromBank(state, amt));
    });
    root.querySelectorAll('[data-bank-dep]').forEach((b) => b.addEventListener('click', () => {
      rerenderBank(depositToBank(state, Number(b.dataset.bankDep)));
    }));
    root.querySelectorAll('[data-bank-wd]').forEach((b) => b.addEventListener('click', () => {
      rerenderBank(withdrawFromBank(state, Number(b.dataset.bankWd)));
    }));
    return true;
  }

  // ===== 1. PUSAT BELANJA (SHOPPING HUB) =====
  if (modal.type === 'shopping_hub') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('shop', 15)} BELANJA & PASAR</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;color:var(--text-muted);">
            <span>Kas tunai: <strong style="color:var(--mint);">${rp(fin.cash)}</strong></span>
            <span>${age >= 18 ? `SLIK: <strong>${getSlikMeta(fin.slikCol).label}</strong>` : age >= 17 ? 'Belanja tunai mandiri' : 'Usia 6–16: bisa patungan/ortu'}</span>
          </div>
          <div class="modal-scroll">
            ${SHOP_GROUPS.map((grp) => {
              const stores = SHOP_STORES.filter((s) => s.group === grp.id);
              return `
                <div class="section-bar" style="margin-top:8px;"><span class="section-title">${grp.title}</span></div>
                <div class="menu-list">
                  ${stores.map((st) => `
                    <button class="menu-row assets-row" data-open-store="${st.id}">
                      <div class="menu-left">
                        <span class="menu-ico">${pxIcon(st.ico, 18)}</span>
                        <div class="assets-row-text">
                          <div class="menu-label">${st.name}</div>
                          <div class="assets-row-sub">${st.sub}</div>
                        </div>
                      </div>
                      <span class="chev">${pxIcon('chev', 12)}</span>
                    </button>
                  `).join('')}
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-open-store]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'shop_store', storeId: b.dataset.openStore });
    }));
    return true;
  }

  // ===== 2. ETALASE TOKO / DEALER =====
  if (modal.type === 'shop_store') {
    const store = getStoreById(modal.storeId);
    if (!store) { closeTemp(); return true; }

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <button class="modal-back-btn" id="am-back">${pxIcon('back', 12)} Pasar</button>
            <div class="modal-title" style="font-size:10.5px;">${store.name}</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Kas: <strong style="color:var(--mint);">${rp(fin.cash)}</strong> · ${store.sub}
          </div>
          <div class="modal-scroll">
            <div class="menu-list">
              ${store.items.map((it) => {
                const fullPrice = eraCost(it.price, year);
                const minAge = it.minAge ?? (store.itemType === 'property' ? 18 : 6);
                const ageLocked = age < minAge;
                const eraLocked = Boolean(it.minYear && year < it.minYear);
                const locked = ageLocked || eraLocked;
                const plan = getInstallmentPreview(it, year, store.itemType);
                const subInfo = eraLocked
                  ? `Baru tersedia era ${it.minYear}+`
                  : ageLocked
                    ? `Minimal usia ${minAge}+ tahun`
                    : (it.desc || (store.itemType === 'property'
                      ? (it.isLand ? 'Lahan investasi jangka panjang' : `Potensi sewa ${rp(eraCost(it.monthlyRent || 0, year))}/bln`)
                      : `Perawatan ${rp(eraCost(it.upkeep || 0, year))}/th${it.reqSim ? ` · SIM ${it.reqSim}` : ''}`));
                return `
                  <button class="menu-row assets-row ${locked ? 'locked' : ''}" data-pick-item="${it.id}" ${locked ? 'disabled' : ''}>
                    <div class="menu-left" style="flex:1;min-width:0;">
                      <span class="menu-ico">${store.itemType === 'vehicle' ? vehicleIcon(it.vehicleClass || it.type, 18) : store.itemType === 'property' ? propertyIcon(it, 18) : pxIcon(it.ico || store.ico, 18)}</span>
                      <div class="assets-row-text" style="flex:1;min-width:0;">
                        <div class="menu-label">${it.name}</div>
                        <div class="assets-row-sub">${subInfo}</div>
                      </div>
                    </div>
                    <div class="shop-price-col">
                      <span class="shop-price-main">${rp(fullPrice)}</span>
                      ${plan && age >= 18 && !locked ? `<span class="shop-price-sub">Bisa Cicil</span>` : ''}
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#am-back')?.addEventListener('click', () => ctx.openModal({ type: 'shopping_hub' }));
    root.querySelectorAll('[data-pick-item]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'shop_buy_confirm', storeId: store.id, itemId: b.dataset.pickItem });
    }));
    return true;
  }

  // ===== 3. KONFIRMASI BELI (TUNAI VS CICIL / MINTA ORTU) =====
  if (modal.type === 'shop_buy_confirm') {
    const found = getShopItem(modal.storeId, modal.itemId);
    if (!found) { closeTemp(); return true; }
    const { store, item } = found;
    const fullPrice = eraCost(item.price, year);
    const plan = getInstallmentPreview(item, year, store.itemType);
    const creditCheck = plan ? canApproveOfficialCredit(state, 3) : { ok: false, reason: 'Hanya tersedia tunai.' };
    const hasParents = getParents(state).length > 0 && state.char.kkStatus !== 'dicoret';
    const isMinor = age >= 6 && age <= 16;

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="modal-back-btn" id="am-back" style="background:rgba(255,255,255,0.2);color:inherit;border-color:rgba(255,255,255,0.45);">← Toko</button>
            <span class="bl-ribbon-title">KONFIRMASI BELI</span>
            <button class="bl-close-x" id="am-close">×</button>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">
              ${store.itemType === 'vehicle' ? vehicleIcon(item.vehicleClass || item.type, 20) : store.itemType === 'property' ? propertyIcon(item, 20) : pxIcon(item.ico || store.ico, 20)}
              <span>${item.name}</span>
            </div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Harga Tunai</span><strong>${rp(fullPrice)}</strong></div>
              <div class="fin-row"><span>${age >= 17 && fin.bankAccount?.opened && fin.bankAccount?.type === 'reguler' ? 'Kas + Rekening' : 'Kas Tunai Kamu'}</span><strong style="color:${(age >= 17 ? liquid : fin.cash) >= fullPrice ? 'var(--mint)' : 'var(--danger)'};">${rp(age >= 17 ? liquid : fin.cash)}</strong></div>
              ${item.upkeep ? `<div class="fin-row"><span>Biaya Rawat/Th</span><strong>${rp(eraCost(item.upkeep, year))}</strong></div>` : ''}
              ${item.reqSim ? `<div class="fin-row"><span>Syarat Mengemudi</span><strong>SIM ${item.reqSim}</strong></div>` : ''}
              ${item.isFake ? `<div style="margin-top:6px;font-size:11.5px;color:var(--amber);font-weight:700;">Catatan: Barang imitasi (KW) — rawan ketahuan jika dihadiahkan ke orang lain.</div>` : ''}
            </div>

            ${plan && age >= 18 ? `
              <div class="bl-cost-box" style="border-color:${creditCheck.ok ? 'var(--mint)' : 'var(--danger)'};">
                <div style="font-size:11px;font-weight:800;color:${creditCheck.ok ? 'var(--mint)' : 'var(--danger)'};margin-bottom:4px;">
                  OPSI CICILAN (${plan.kindLabel.toUpperCase()})
                </div>
                <div class="fin-row"><span>Uang Muka (DP)</span><strong>${rp(plan.dp)}</strong></div>
                <div class="fin-row"><span>Cicilan Tahunan</span><strong>±${rp(plan.annualInstallment)}/th × ${plan.tenorYears} th</strong></div>
                <div class="fin-row"><span>Status SLIK OJK</span><strong>${getSlikMeta(fin.slikCol).label}</strong></div>
                ${!creditCheck.ok ? `<div style="margin-top:5px;font-size:11.5px;color:var(--danger);">${creditCheck.reason}</div>` : `<div style="margin-top:5px;font-size:11px;color:var(--text-muted);">Telat bayar akan menurunkan SLIK OJK${plan.kind === 'leasing' ? ' & kendaraan bisa ditarik Mata Elang' : plan.kind === 'kpr' ? ' & properti bisa disita bank' : ''}.</div>`}
              </div>
            ` : ''}

            <div class="choice-stack">
              <button class="btn-primary" id="buy-cash-self" ${(age >= 17 ? liquid : fin.cash) < fullPrice ? 'disabled' : ''}>
                Beli Tunai (${rp(fullPrice)})
              </button>
              ${isMinor && hasParents ? `
                <button class="choice-btn" id="buy-parent">Minta Dibelikan Orang Tua (${rp(fullPrice)})</button>
                ${fin.cash > 0 && fin.cash < fullPrice ? `<button class="choice-btn" id="buy-split">Patungan (Uangku ${rp(fin.cash)} + Ortu ${rp(fullPrice - fin.cash)})</button>` : ''}
              ` : ''}
              ${plan && age >= 18 ? `
                <button class="choice-btn" id="buy-installment" ${!creditCheck.ok || liquid < plan.dp ? 'disabled' : ''}>
                  Beli Cicil (${plan.kindLabel} · DP ${rp(plan.dp)})
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>`;

    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#am-back')?.addEventListener('click', () => ctx.openModal({ type: 'shop_store', storeId: store.id }));
    root.querySelector('#buy-cash-self')?.addEventListener('click', () => {
      handleResult(buyShopItem(state, store.id, item.id, { payMode: 'cash', fundingMode: 'self' }), ctx);
    });
    root.querySelector('#buy-parent')?.addEventListener('click', () => {
      handleResult(buyShopItem(state, store.id, item.id, { payMode: 'cash', fundingMode: 'parent' }), ctx);
    });
    root.querySelector('#buy-split')?.addEventListener('click', () => {
      handleResult(buyShopItem(state, store.id, item.id, { payMode: 'cash', fundingMode: 'split', selfAmount: fin.cash }), ctx);
    });
    root.querySelector('#buy-installment')?.addEventListener('click', () => {
      handleResult(buyShopItem(state, store.id, item.id, { payMode: 'installment' }), ctx);
    });
    return true;
  }

  // ===== 4. INVESTASI & EMAS =====
  if (modal.type === 'investments_modal') {
    const snap = getFinanceSnapshot(state);
    const invRows = [
      { id: 'deposito', name: 'Deposito Bank', rate: '+5%/th (aman)', ico: 'bank', minYear: 1970, val: snap.investments.deposito },
      { id: 'sbn', name: 'SBN / ORI Negara', rate: '+6,5%/th (dijamin negara)', ico: 'shield', minYear: 2006, val: snap.investments.sbn },
      { id: 'reksadana', name: 'Reksadana', rate: '−3% s/d +12%/th', ico: 'chart', minYear: 1995, val: snap.investments.reksadana },
      { id: 'saham', name: 'Saham IDX', rate: '−16% s/d +26%/th (volatil)', ico: 'chart', minYear: 1990, val: snap.investments.saham }
    ];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('chart', 15)} INVESTASI & EMAS</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Kas: <strong style="color:var(--mint);">${rp(fin.cash)}</strong> · Total Investasi: <strong>${rp(snap.investmentsTotal + snap.goldValue)}</strong>
          </div>
          ${age < 18 ? `
            <div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">${pxIcon('lock', 14)} Investasi emas & pasar modal terbuka mulai usia 18+ tahun.</div>
          ` : `
            <div class="modal-scroll">
              <div class="panel-card" style="margin:0 0 8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="menu-ico">${pxIcon('gold', 17)}</span>
                    <div>
                      <strong>Emas Batangan (${fin.goldGrams}g)</strong>
                      <div style="font-size:11.5px;color:var(--text-muted);">Harga ${rp(snap.goldUnitPrice)}/g · Total ${rp(snap.goldValue)}</div>
                    </div>
                  </div>
                </div>
                <div class="seg-row" style="margin-top:8px;">
                  <button class="btn-sec" data-gold="1">Beli +1g</button>
                  <button class="btn-sec" data-gold="5">Beli +5g</button>
                  <button class="btn-sec" data-gold="-1" ${fin.goldGrams <= 0 ? 'disabled' : ''}>Jual 1g</button>
                </div>
              </div>
              ${invRows.map((row) => {
                const eraLocked = year < row.minYear;
                return `
                  <div class="panel-card" style="margin:0 0 8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <div style="display:flex;align-items:center;gap:8px;">
                        <span class="menu-ico">${pxIcon(row.ico, 17)}</span>
                        <div>
                          <strong>${row.name}</strong>
                          <div style="font-size:11.5px;color:var(--text-muted);">${eraLocked ? `Tersedia era ${row.minYear}+` : `${row.rate} · Saldo `} ${!eraLocked ? `<strong style="color:var(--mint);">${rp(row.val)}</strong>` : ''}</div>
                        </div>
                      </div>
                    </div>
                    <div class="seg-row" style="margin-top:8px;">
                      <button class="btn-sec" data-inv="${row.id}" data-amt="2000000" ${eraLocked ? 'disabled' : ''}>Setor ${rp(eraCost(2000000, year))}</button>
                      <button class="btn-sec" data-inv="${row.id}" data-amt="10000000" ${eraLocked ? 'disabled' : ''}>Setor ${rp(eraCost(10000000, year))}</button>
                      <button class="btn-sec" data-inv="${row.id}" data-amt="-1" ${eraLocked || row.val <= 0 ? 'disabled' : ''}>Cairkan</button>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          `}
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-gold]').forEach((b) => b.addEventListener('click', () => {
      const res = tradeGold(state, Number(b.dataset.gold));
      ctx.toast(res.ok ? res.resultCard?.title : res.msg);
      ctx.save(); ctx.refresh();
    }));
    root.querySelectorAll('[data-inv]').forEach((b) => b.addEventListener('click', () => {
      const res = investMoney(state, b.dataset.inv, Number(b.dataset.amt));
      ctx.toast(res.ok ? res.resultCard?.title : res.msg);
      ctx.save(); ctx.refresh();
    }));
    return true;
  }

  // ===== 5. GAYA HIDUP & KLUB VIP =====
  if (modal.type === 'luxury_vip_modal') {
    const withParents = isLivingWithParents(state);
    const curLife = getLifestyleById(fin.lifestyle);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('diamond', 15)} GAYA HIDUP & KLUB VIP</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div class="modal-scroll">
            <div class="section-bar" style="margin-top:0;"><span class="section-title">Tingkat Gaya Hidup</span><span class="tag-pill">${withParents ? 'Ikut Ortu' : curLife.name}</span></div>
            ${withParents ? `
              <div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">${pxIcon('lock', 14)} Gaya hidup masih ditanggung orang tua (Rp 0/th). Pisah rumah di usia 18+ untuk mengatur sendiri.</div>
            ` : `
              <div class="menu-list">
                ${LIFESTYLE_TIERS.map((t) => {
                  const active = fin.lifestyle === t.id;
                  return `
                    <button class="menu-row assets-row" data-set-life="${t.id}" style="${active ? 'border-color:var(--mint);background:var(--mint-soft);' : ''}">
                      <div class="menu-left">
                        <span class="menu-ico">${pxIcon(t.id === 'hemat' ? 'gold' : t.id === 'sederhana' ? 'rumah' : 'crown', 16)}</span>
                        <div class="assets-row-text">
                          <div class="menu-label">${t.name} (${rp(t.cost)}/th)</div>
                          <div class="assets-row-sub">${t.desc}</div>
                        </div>
                      </div>
                      <span class="tag-pill ${active ? 'mint' : ''}">${active ? 'Aktif' : 'Pilih'}</span>
                    </button>`;
                }).join('')}
              </div>
            `}

            <div class="section-bar"><span class="section-title">Keanggotaan Klub VIP</span></div>
            <div class="menu-list">
              ${VIP_PERKS_CATALOG.map((p) => {
                const owned = fin.vipPerks.includes(p.id);
                const cost = eraCost(p.cost, year);
                const locked = age < p.minAge;
                return `
                  <button class="menu-row assets-row ${locked ? 'locked' : ''}" data-buy-vip="${p.id}" ${owned || locked ? 'disabled' : ''}>
                    <div class="menu-left" style="flex:1;min-width:0;">
                      <span class="menu-ico">${pxIcon('crown', 16)}</span>
                      <div class="assets-row-text" style="flex:1;min-width:0;">
                        <div class="menu-label">${p.name}</div>
                        <div class="assets-row-sub">${locked ? `Usia ${p.minAge}+ tahun` : p.desc}</div>
                      </div>
                    </div>
                    <span class="tag-pill ${owned ? 'mint' : ''}">${owned ? 'Aktif' : rp(cost)}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-set-life]').forEach((b) => b.addEventListener('click', () => {
      const res = setLifestyle(state, b.dataset.setLife);
      ctx.toast(res.msg);
      ctx.save(); ctx.refresh();
    }));
    root.querySelectorAll('[data-buy-vip]').forEach((b) => b.addEventListener('click', () => {
      handleResult(buyVipPerk(state, b.dataset.buyVip), ctx, { type: 'luxury_vip_modal' });
    }));
    return true;
  }

  // ===== 6. PINJAMAN, CICILAN & SLIK OJK =====
  if (modal.type === 'loans_slik_modal') {
    const slik = getSlikMeta(fin.slikCol);
    const era = getEraInfo(year);
    const colTone = fin.slikCol <= 1 ? 'ok' : fin.slikCol <= 3 ? 'warn' : 'danger';

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('card', 15)} PINJAMAN & SLIK OJK</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="margin:0 0 10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:12.5px;">Kolektibilitas SLIK OJK</strong>
                <span class="tag-pill ${colTone === 'ok' ? 'mint' : colTone === 'warn' ? 'amber' : 'red'}">${slik.label}</span>
              </div>
              <div class="slik-meter">
                ${[1, 2, 3, 4, 5].map((c) => {
                  const t = c <= 1 ? 'ok' : c <= 3 ? 'warn' : 'danger';
                  return `<div class="slik-step ${c === fin.slikCol ? `active ${t}` : ''}">Kol ${c}</div>`;
                }).join('')}
              </div>
              <div style="font-size:11.5px;color:var(--text-muted);line-height:1.4;">${slik.desc}</div>
            </div>

            <div class="section-bar" style="margin-top:4px;"><span class="section-title">Cicilan & Pinjaman Aktif (${fin.loans.length})</span></div>
            ${fin.loans.length ? `
              <div class="menu-list" style="margin-bottom:10px;">
                ${fin.loans.map((ln) => {
                  const isIllegal = ln.kind === 'pinjol_ilegal';
                  return `
                    <div class="panel-card" style="margin:0;border-color:${isIllegal ? 'var(--danger)' : (ln.missedCount > 0 ? 'var(--amber)' : 'var(--border)')};">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                        <div>
                          <strong>${ln.label}</strong>
                          <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                            Sisa: <strong style="color:var(--danger);">${rp(ln.amount)}</strong> · Cicilan: ${rp(ln.annualInstallment || ln.amount)}/th
                          </div>
                          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                            ${isIllegal
                              ? (ln.reportedOjk ? 'Sudah dilaporkan ke Satgas Pasti OJK (teror dihentikan).' : 'Tanpa izin OJK · Bunga liar & risiko sebar data kontak!')
                              : (ln.ojkCapped ? `Berizin OJK · Batas total maks ${rp((ln.principal || ln.amount) * 2)} (100% pokok)` : 'Tercatat SLIK OJK')}
                            ${ln.missedCount > 0 ? ` · <strong style="color:var(--danger);white-space:nowrap;">Menunggak ${ln.missedCount}×</strong>` : ''}
                          </div>
                        </div>
                      </div>
                      <div class="seg-row" style="margin-top:8px;">
                        <button class="btn-sec" data-pay-loan="${ln.id}" data-mode="installment" ${liquid <= 0 ? 'disabled' : ''}>Bayar Cicilan</button>
                        <button class="btn-sec" data-pay-loan="${ln.id}" data-mode="full" ${liquid <= 0 ? 'disabled' : ''}>Lunasi</button>
                        ${ln.reportsSlik && !ln.restructured ? `<button class="btn-sec" data-restruct="${ln.id}">Restrukturisasi</button>` : ''}
                        ${isIllegal && !ln.reportedOjk ? `<button class="btn-danger" data-report-ojk="${ln.id}">Lapor OJK</button>` : ''}
                      </div>
                    </div>`;
                }).join('')}
              </div>
            ` : `<div class="panel-card" style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">Tidak ada cicilan atau pinjaman aktif.</div>`}

            <div class="section-bar"><span class="section-title">Ajukan Pinjaman Baru</span></div>
            ${age < 18 ? `
              <div class="panel-card" style="font-size:12px;color:var(--text-muted);">${pxIcon('lock', 14)} Pinjaman hanya tersedia mulai usia 18+ tahun.</div>
            ` : `
              <div class="menu-list">
                ${['bank', 'pinjol_legal', 'pinjol_ilegal'].map((pid) => {
                  const p = LOAN_PRODUCTS[pid];
                  const amt = eraCost(p.amount, year);
                  const eraBlocked = (pid !== 'bank') && !era.pinjol && year < (p.minYear || 2018);
                  return `
                    <div class="panel-card" style="margin:0;border-color:${pid === 'pinjol_ilegal' ? 'var(--danger)' : 'var(--border)'};">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <div style="display:flex;align-items:center;gap:8px;">
                          <span class="menu-ico">${pxIcon(p.ico, 17)}</span>
                          <div>
                            <strong>${p.name}</strong>
                            <div style="font-size:11.5px;color:var(--mint);font-weight:700;">Plafon ${rp(amt)} · Bunga ${Math.round(p.rate * 100)}%/th</div>
                          </div>
                        </div>
                      </div>
                      <div style="font-size:11.5px;color:var(--text-muted);margin:6px 0 8px;line-height:1.4;">${eraBlocked ? 'Baru tersedia mulai era 2018+.' : p.desc}</div>
                      <button class="${pid === 'pinjol_ilegal' ? 'btn-danger' : 'btn-sec'}" style="width:100%;" data-take-loan="${pid}" ${eraBlocked ? 'disabled' : ''}>
                        Ajukan ${p.name}
                      </button>
                    </div>`;
                }).join('')}
              </div>
            `}
          </div>
        </div>
      </div>`;

    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-take-loan]').forEach((b) => b.addEventListener('click', () => {
      handleResult(takeLoanProduct(state, b.dataset.takeLoan), ctx, { type: 'loans_slik_modal' });
    }));
    root.querySelectorAll('[data-pay-loan]').forEach((b) => b.addEventListener('click', () => {
      handleResult(payLoanInstallment(state, b.dataset.payLoan, b.dataset.mode), ctx, { type: 'loans_slik_modal' });
    }));
    root.querySelectorAll('[data-restruct]').forEach((b) => b.addEventListener('click', () => {
      handleResult(restructureLoan(state, b.dataset.restruct), ctx, { type: 'loans_slik_modal' });
    }));
    root.querySelectorAll('[data-report-ojk]').forEach((b) => b.addEventListener('click', () => {
      handleResult(reportIllegalPinjol(state, b.dataset.reportOjk), ctx, { type: 'loans_slik_modal' });
    }));
    return true;
  }

  // ===== 7. TAS BARANG PRIBADI (BELONGINGS) =====
  if (modal.type === 'belongings_modal') {
    const snap = getFinanceSnapshot(state);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('bag', 15)} TAS BARANG PRIBADI</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div class="modal-scroll">
            <div class="panel-card" style="margin:0 0 8px;">
              <div class="fin-row"><span>Kendaraan (${fin.vehicles.length})</span><strong>${rp(snap.vehiclesTotal)}</strong></div>
              <div class="fin-row"><span>Properti (${fin.properties.length})</span><strong>${rp(snap.propertiesTotal)}</strong></div>
              <div class="fin-row"><span>Barang Berharga & Koleksi (${fin.possessions.length})</span><strong>${rp(snap.possessionsTotal)}</strong></div>
              <div class="fin-row"><span>Aset Premium</span><strong>${rp(snap.premiumAssetsTotal)}</strong></div>
            </div>
            ${fin.possessions.length ? `
              <div class="section-bar"><span class="section-title">Isi Tas & Koleksi</span></div>
              <div class="menu-list">
                ${fin.possessions.map((it) => `
                  <button class="menu-row assets-row" data-open-pos="${it.id}">
                    <div class="menu-left">
                      <span class="menu-ico">${pxIcon(it.ico || 'diamond', 16)}</span>
                      <div class="assets-row-text">
                        <div class="menu-label">${it.name}</div>
                        <div class="assets-row-sub">Nilai ${rp(it.value)} · Kondisi ${it.condition ?? 95}%</div>
                      </div>
                    </div>
                    <span class="chev">${pxIcon('chev', 12)}</span>
                  </button>`).join('')}
              </div>
            ` : `<div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">Belum ada barang koleksi. Kunjungi Belanja & Pasar atau Balai Lelang Nusantara!</div>`}
            <button class="btn-primary" id="am-go-shop" style="margin-top:10px;width:100%;" ${age < 6 ? 'disabled' : ''}>Buka Belanja & Pasar</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#am-go-shop')?.addEventListener('click', () => ctx.openModal({ type: 'shopping_hub' }));
    root.querySelectorAll('[data-open-pos]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'possession_detail_modal', itemId: b.dataset.openPos });
    }));
    return true;
  }

  // ===== 8. DAFTAR PROPERTI =====
  if (modal.type === 'properties_modal') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('rumah', 15)} PROPERTI & KOS-KOSAN</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div class="modal-scroll">
            ${fin.properties.length ? `
              <div class="menu-list" style="margin-bottom:10px;">
                ${fin.properties.map((p) => `
                  <button class="menu-row assets-row" data-open-prop="${p.id}">
                    <div class="menu-left" style="flex:1;min-width:0;">
                      <span class="menu-ico">${propertyIcon(p, 18)}</span>
                      <div class="assets-row-text" style="flex:1;min-width:0;">
                        <div class="menu-label">${p.name}</div>
                        <div class="assets-row-sub">Nilai ${rp(p.value)} · ${p.isLand ? 'Lahan' : p.rented ? `Disewakan ${rp(p.monthlyRent || 0)}/bln` : 'Dipakai sendiri'} · Kondisi ${p.condition ?? 95}%</div>
                      </div>
                    </div>
                    <span class="chev">${pxIcon('chev', 12)}</span>
                  </button>`).join('')}
              </div>
            ` : `<div class="panel-card" style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px;">Kamu belum memiliki properti. Beli rumah, ruko, kos-kosan, atau vila melalui Agen Properti!</div>`}
            <div class="seg-row">
              <button class="btn-sec" id="am-agen-kpr">Developer Rumah & KPR</button>
              <button class="btn-sec" id="am-agen-vila">Properti Komersial & Vila</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-open-prop]').forEach((b) => b.addEventListener('click', () => {
      ctx.openModal({ type: 'property_detail_modal', propId: b.dataset.openProp });
    }));
    root.querySelector('#am-agen-kpr')?.addEventListener('click', () => ctx.openModal({ type: 'shop_store', storeId: 'agen_rumah_kpr' }));
    root.querySelector('#am-agen-vila')?.addEventListener('click', () => ctx.openModal({ type: 'shop_store', storeId: 'agen_komersial_vila' }));
    return true;
  }

  // ===== 9. DETAIL PROPERTI =====
  if (modal.type === 'property_detail_modal') {
    const p = fin.properties.find((x) => x.id === modal.propId);
    if (!p) { closeTempAndRefresh(); return true; }
    const linkedLoan = fin.loans.find((l) => l.linkedAssetId === p.id);
    const cond = Math.round(p.condition ?? 95);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <button class="modal-back-btn" id="am-back" style="background:rgba(255,255,255,0.2);color:inherit;border-color:rgba(255,255,255,0.45);">← Properti</button>
            <span class="bl-ribbon-title">KELOLA PROPERTI</span>
            <button class="bl-close-x" id="am-close">×</button>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${propertyIcon(p, 20)}<span>${p.name}</span></div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Nilai Pasar</span><strong>${rp(p.value)}</strong></div>
              <div class="fin-row"><span>Kondisi Bangunan</span><strong style="color:${condColor(cond)};">${cond}%</strong></div>
              <div class="fin-row"><span>Perawatan & PBB/Th</span><strong>${rp(p.upkeep || 0)}</strong></div>
              ${!p.isLand ? `<div class="fin-row"><span>Status Sewa</span><strong>${p.rented ? `Disewakan (${rp(p.monthlyRent || 0)}/bln)` : 'Dipakai Sendiri'}</strong></div>` : ''}
              ${linkedLoan ? `<div class="fin-row"><span>Sisa KPR</span><strong style="color:var(--danger);">${rp(linkedLoan.amount)}</strong></div>` : ''}
            </div>
            <div class="choice-stack">
              <button class="choice-btn" id="prop-renov">Renovasi & Perbaiki Kondisi (ke 100%)</button>
              ${!p.isLand ? `<button class="choice-btn" id="prop-rent">${p.rented ? 'Hentikan Sewa (Pakai Sendiri)' : `Sewakan (${rp(p.monthlyRent || 0)}/bln)`}</button>` : ''}
              <button class="btn-danger" id="prop-sell">Jual Properti</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#am-back')?.addEventListener('click', () => ctx.openModal({ type: 'properties_modal' }));
    root.querySelector('#prop-renov')?.addEventListener('click', () => handleResult(renovateProperty(state, p.id), ctx));
    root.querySelector('#prop-rent')?.addEventListener('click', () => handleResult(toggleRentProperty(state, p.id), ctx));
    root.querySelector('#prop-sell')?.addEventListener('click', () => handleResult(sellPropertyItem(state, p.id), ctx));
    return true;
  }

  // ===== 10. DETAIL KENDARAAN =====
  if (modal.type === 'vehicle_detail_modal') {
    const v = fin.vehicles.find((x) => x.id === modal.vehicleId);
    if (!v) { closeTempAndRefresh(); return true; }
    const linkedLoan = fin.loans.find((l) => l.linkedAssetId === v.id);
    const cond = Math.round(v.condition ?? 95);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">DETAIL KENDARAAN</span>
            <button class="bl-close-x" id="am-close">×</button>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${vehicleIcon(v.vehicleClass || v.type, 20)}<span>${v.name}</span></div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Nilai Pasar</span><strong>${rp(v.value)}</strong></div>
              <div class="fin-row"><span>Kondisi</span><strong style="color:${condColor(cond)};">${cond}%</strong></div>
              <div class="fin-row"><span>Pajak & Servis/Th</span><strong>${rp(v.upkeep || 0)}</strong></div>
              ${v.reqSim ? `<div class="fin-row"><span>Syarat SIM</span><strong>SIM ${v.reqSim}</strong></div>` : ''}
              ${linkedLoan ? `<div class="fin-row"><span>Cicilan Leasing</span><strong style="color:var(--danger);">Sisa ${rp(linkedLoan.amount)}</strong></div>` : ''}
            </div>
            <div class="choice-stack">
              <button class="choice-btn" id="veh-drive">Bawa Jalan-Jalan / Nikmati Perjalanan</button>
              <button class="choice-btn" id="veh-service">Servis & Perawatan Bengkel (Pulihkan 100%)</button>
              ${linkedLoan ? `<button class="choice-btn" id="veh-loan">Kelola Cicilan Leasing →</button>` : ''}
              ${age >= 17 ? `<button class="btn-danger" id="veh-sell">Jual Kendaraan</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#veh-drive')?.addEventListener('click', () => handleResult(driveVehicle(state, v.id), ctx));
    root.querySelector('#veh-service')?.addEventListener('click', () => handleResult(serviceVehicle(state, v.id), ctx));
    root.querySelector('#veh-loan')?.addEventListener('click', () => ctx.openModal({ type: 'loans_slik_modal' }));
    root.querySelector('#veh-sell')?.addEventListener('click', () => handleResult(sellVehicleItem(state, v.id), ctx));
    return true;
  }

  // ===== 11. DETAIL BARANG BERHARGA & KOLEKSI =====
  if (modal.type === 'possession_detail_modal') {
    const item = fin.possessions.find((x) => x.id === modal.itemId);
    if (!item) { closeTempAndRefresh(); return true; }
    const cond = Math.round(item.condition ?? 95);
    const hasMuseum = Boolean(fin.premiumAssets?.museum);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">BARANG BERHARGA</span>
            <button class="bl-close-x" id="am-close">×</button>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon(item.ico || 'diamond', 20)}<span>${item.name}</span></div>
            ${item.desc ? `<div class="bl-prompt" style="text-align:left;margin-bottom:8px;">${item.desc}</div>` : ''}
            <div class="bl-cost-box">
              <div class="fin-row"><span>Nilai Taksiran</span><strong>${rp(item.value)}</strong></div>
              <div class="fin-row"><span>Kondisi</span><strong style="color:${condColor(cond)};">${cond}%</strong></div>
              <div class="fin-row"><span>Keaslian</span><strong>${item.isFake ? 'Imitasi (KW)' : 'Asli / Bersertifikat'}</strong></div>
              ${item.inMuseum ? `<div class="fin-row"><span>Status Galeri</span><strong style="color:var(--mint);">Sedang Dipajang</strong></div>` : ''}
            </div>
            <div class="choice-stack">
              ${(String(item.itemId || '').startsWith('gd_hp_') || String(item.id || '').startsWith('gd_hp_'))
                ? `<button class="choice-btn" id="pos-open-phone">Buka Menu HP</button>`
                : ''}
              <button class="choice-btn" id="pos-use">${item.category === 'musik' ? 'Mainkan Alat Musik' : item.category === 'perhiasan' || item.category === 'imitasi' ? 'Kenakan Perhiasan' : 'Gunakan / Nikmati Barang'}</button>
              <button class="choice-btn" id="pos-clean">Rawat & Poles (Pulihkan 100%)</button>
              ${hasMuseum ? `<button class="choice-btn" id="pos-museum">${item.inMuseum ? 'Turunkan dari Galeri Pribadi' : 'Pajang di Galeri / Museum Pribadi'}</button>` : ''}
              <button class="choice-btn" id="pos-gift">Hadiahkan ke Orang Tua / Pasangan / Teman →</button>
              ${age >= 17 ? `<button class="choice-btn" id="pos-pawn">Gadai / Lepas Cepat di Pegadaian</button>` : ''}
              ${age >= 17 ? `<button class="btn-danger" id="pos-sell">Jual Barang</button>` : ''}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#pos-open-phone')?.addEventListener('click', () => ctx.openModal({ type: 'phone_home' }));
    root.querySelector('#pos-use')?.addEventListener('click', () => handleResult(usePossession(state, item.id), ctx));
    root.querySelector('#pos-clean')?.addEventListener('click', () => handleResult(maintainPossession(state, item.id), ctx));
    root.querySelector('#pos-museum')?.addEventListener('click', () => handleResult(toggleMuseumDisplay(state, item.id), ctx));
    root.querySelector('#pos-gift')?.addEventListener('click', () => ctx.openModal({ type: 'gift_possession_npc', itemId: item.id }));
    root.querySelector('#pos-pawn')?.addEventListener('click', () => handleResult(pawnPossession(state, item.id), ctx));
    root.querySelector('#pos-sell')?.addEventListener('click', () => handleResult(sellPossession(state, item.id), ctx));
    return true;
  }

  // ===== 12. PILIH PENERIMA HADIAH BARANG =====
  if (modal.type === 'gift_possession_npc') {
    const item = fin.possessions.find((x) => x.id === modal.itemId);
    if (!item) { closeTemp(); return true; }
    const candidates = (state.npcs || []).filter((n) => n.alive && !['late', 'pets', 'exes'].includes(n.group));
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <button class="modal-back-btn" id="am-back">← Kembali</button>
            <div class="modal-title">HADIAHKAN KE SIAPA?</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Barang: <strong>${item.name}</strong>${item.isFake ? ' · <span style="color:var(--danger);">Awas ketahuan KW!</span>' : ''}
          </div>
          <div class="modal-scroll">
            ${candidates.length ? `
              <div class="menu-list">
                ${candidates.map((n) => `
                  <button class="menu-row assets-row" data-gift-to="${n.id}">
                    <div class="menu-left">
                      <span class="menu-ico">${pxIcon('gift', 16)}</span>
                      <div class="assets-row-text">
                        <div class="menu-label">${n.name} (${n.role})</div>
                        <div class="assets-row-sub">Kedekatan ${n.closeness}%</div>
                      </div>
                    </div>
                    <span class="tag-pill">Kirim</span>
                  </button>`).join('')}
              </div>
            ` : `<div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">Belum ada relasi aktif yang bisa diberi hadiah.</div>`}
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#am-back')?.addEventListener('click', () => ctx.openModal({ type: 'possession_detail_modal', itemId: item.id }));
    root.querySelectorAll('[data-gift-to]').forEach((b) => b.addEventListener('click', () => {
      handleResult(giftPossessionToNpc(state, item.id, b.dataset.giftTo), ctx);
    }));
    return true;
  }

  // ===== 13. BALAI LELANG NUSANTARA =====
  if (modal.type === 'auction_modal') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('scale', 15)} BALAI LELANG NUSANTARA</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Kas: <strong style="color:var(--mint);">${rp(fin.cash)}</strong> · Menangkan artefak langka untuk koleksi atau pajangan Galeri Pribadi (maks 2×/th).
          </div>
          ${age < 18 ? `
            <div class="panel-card" style="font-size:12.5px;color:var(--text-muted);">${pxIcon('lock', 14)} Balai Lelang Nusantara terbuka mulai usia 18+ tahun.</div>
          ` : `
            <div class="modal-scroll">
              ${AUCTION_CATALOG.map((auc) => {
                const base = eraCost(auc.basePrice, year);
                return `
                  <div class="panel-card" style="margin:0 0 8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span class="menu-ico">${pxIcon(auc.ico, 17)}</span>
                      <div>
                        <strong>${auc.name}</strong>
                        <div style="font-size:11.5px;color:var(--text-muted);">${auc.desc}</div>
                      </div>
                    </div>
                    <div class="seg-row" style="margin-top:8px;">
                      <button class="btn-sec" data-bid="${auc.id}" data-mult="1.0">Hemat (${rp(base)})</button>
                      <button class="btn-sec" data-bid="${auc.id}" data-mult="1.15">Standar (${rp(Math.round(base * 1.15))})</button>
                      <button class="btn-sec" data-bid="${auc.id}" data-mult="1.35">Agresif (${rp(Math.round(base * 1.35))})</button>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          `}
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelectorAll('[data-bid]').forEach((b) => b.addEventListener('click', () => {
      handleResult(bidAuctionItem(state, b.dataset.bid, Number(b.dataset.mult)), ctx);
    }));
    return true;
  }

  // ===== 14. ASET PREMIUM (RESOR, MUSEUM, GARASI BALAP, TAMAN SATWA) =====
  if (modal.type === 'premium_asset_modal') {
    const key = modal.assetKey;
    const spec = PREMIUM_ASSETS_CATALOG[key];
    if (!spec) { closeTemp(); return true; }
    const owned = fin.premiumAssets?.[key];
    const buyCost = eraCost(spec.cost, year);
    const exhibited = key === 'museum' ? fin.possessions.filter((p) => p.inMuseum && !p.isFake) : [];
    const raceCars = key === 'garage' ? fin.vehicles.filter((v) => v.vehicleClass === 'balap' || v.type === 'mobil') : [];

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">ASET PREMIUM</span>
            <button class="bl-close-x" id="am-close">×</button>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon(spec.ico, 20)}<span>${spec.name}</span></div>
            <div class="bl-prompt" style="text-align:left;margin-bottom:8px;">${spec.desc}</div>
            ${!owned ? `
              <div class="bl-cost-box">
                <div class="fin-row"><span>Harga Akuisisi</span><strong>${rp(buyCost)}</strong></div>
                <div class="fin-row"><span>Estimasi Pendapatan/Th</span><strong style="color:var(--mint);">${spec.annualIncome ? rp(eraCost(spec.annualIncome, year)) : 'Hadiah Balap Sirkuit'}</strong></div>
                <div class="fin-row"><span>Biaya Operasional/Th</span><strong>${rp(eraCost(spec.annualUpkeep, year))}</strong></div>
                <div class="fin-row"><span>Syarat Usia</span><strong>${spec.minAge}+ tahun</strong></div>
              </div>
              <button class="btn-primary" id="prem-buy" style="width:100%;" ${age < spec.minAge || liquid < buyCost ? 'disabled' : ''}>
                ${age < spec.minAge ? `Terbuka Usia ${spec.minAge}+` : `Beli ${spec.name} (${rp(buyCost)})`}
              </button>
            ` : `
              <div class="bl-cost-box">
                <div class="fin-row"><span>Level Fasilitas</span><strong>Level ${owned.level} / 5</strong></div>
                <div class="fin-row"><span>Nilai Aset</span><strong>${rp(owned.value)}</strong></div>
                <div class="fin-row"><span>Operasional/Th</span><strong>${rp(owned.annualUpkeep)}</strong></div>
                ${key === 'museum' ? `<div class="fin-row"><span>Koleksi Dipajang</span><strong style="color:var(--mint);">${exhibited.length} barang asli</strong></div>` : ''}
                ${key === 'garage' ? `<div class="fin-row"><span>Mobil Siap Balap</span><strong>${raceCars.length} unit · ${owned.trophies || 0} Trofi</strong></div>` : ''}
              </div>
              <div class="choice-stack">
                ${key === 'garage' ? `<button class="btn-primary" id="prem-race">Ikut Kejuaraan Balap Sirkuit Nusantara</button>` : ''}
                ${key === 'garage' ? `<button class="choice-btn" id="prem-shop-race">Belanja Mobil Balap Sentul →</button>` : ''}
                ${key === 'museum' ? `<button class="choice-btn" id="prem-open-bag">Pilih Koleksi untuk Dipajang →</button>` : ''}
                <button class="choice-btn" id="prem-promote">Gelar Acara Promosi Spesial</button>
                <button class="choice-btn" id="prem-upgrade" ${owned.level >= 5 ? 'disabled' : ''}>Ekspansi ke Level ${owned.level + 1} (${rp(Math.round(owned.value * 0.22))})</button>
                <button class="btn-danger" id="prem-sell">Jual ${spec.name}</button>
              </div>
            `}
          </div>
        </div>
      </div>`;

    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#prem-buy')?.addEventListener('click', () => handleResult(buyPremiumAsset(state, key), ctx, { type: 'premium_asset_modal', assetKey: key }));
    root.querySelector('#prem-race')?.addEventListener('click', () => handleResult(managePremiumAsset(state, key, 'race_event'), ctx));
    root.querySelector('#prem-shop-race')?.addEventListener('click', () => ctx.openModal({ type: 'shop_store', storeId: 'dealer_balap' }));
    root.querySelector('#prem-open-bag')?.addEventListener('click', () => ctx.openModal({ type: 'belongings_modal' }));
    root.querySelector('#prem-promote')?.addEventListener('click', () => handleResult(managePremiumAsset(state, key, 'promote'), ctx));
    root.querySelector('#prem-upgrade')?.addEventListener('click', () => handleResult(managePremiumAsset(state, key, 'upgrade'), ctx));
    root.querySelector('#prem-sell')?.addEventListener('click', () => handleResult(managePremiumAsset(state, key, 'sell'), ctx));
    return true;
  }

  // ===== 15. BUKU RESEP NUSANTARA =====
  if (modal.type === 'cookbook_modal') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('cook', 15)} BUKU RESEP NUSANTARA</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Terbuka ${fin.cookbook.length}/${RECIPES_CATALOG.length} resep · Masak untuk bonus kesehatan & kebahagiaan (maks 2×/th). Buka resep baru di Sentra Elektronik & Buku Resep!
          </div>
          <div class="modal-scroll">
            <div class="menu-list">
              ${RECIPES_CATALOG.map((r) => {
                const unlocked = fin.cookbook.includes(r.id);
                return `
                  <button class="menu-row assets-row ${unlocked ? '' : 'locked'}" data-cook="${r.id}" ${unlocked ? '' : 'disabled'}>
                    <div class="menu-left" style="flex:1;min-width:0;">
                      <span class="menu-ico">${pxIcon(unlocked ? 'cook' : 'lock', 16)}</span>
                      <div class="assets-row-text" style="flex:1;min-width:0;">
                        <div class="menu-label">${r.name}</div>
                        <div class="assets-row-sub">${r.origin} · ${unlocked ? r.effect : 'Terkunci (beli Paket Buku Resep di Pasar)'}</div>
                      </div>
                    </div>
                    <span class="tag-pill ${unlocked ? 'mint' : ''}">${unlocked ? 'Masak' : 'Kunci'}</span>
                  </button>`;
              }).join('')}
            </div>
            <button class="btn-sec" id="cb-buy-more" style="width:100%;margin-top:10px;" ${age < 8 ? 'disabled' : ''}>Beli Paket Buku Resep Baru →</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#cb-buy-more')?.addEventListener('click', () => ctx.openModal({ type: 'shop_store', storeId: 'toko_elektronik' }));
    root.querySelectorAll('[data-cook]').forEach((b) => b.addEventListener('click', () => {
      handleResult(cookRecipe(state, b.dataset.cook), ctx);
    }));
    return true;
  }

  // ===== 16. MEDIA SOSIAL =====
  if (modal.type === 'social_media_modal') {
    const accounts = fin.socialMedia.accounts || [];
    const totalFol = accounts.reduce((s, a) => s + (a.followers || 0), 0);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div class="modal-head">
            <div class="modal-title">${pxIcon('people', 15)} MEDIA SOSIAL</div>
            <button class="bl-close-x" id="am-close" style="color:var(--text-main);border-color:var(--border);background:var(--bg-card-2);">×</button>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
            Total Pengikut: <strong style="color:var(--accent);">${totalFol.toLocaleString('id-ID')}</strong> · Punya HP Flagship / Kamera Mirrorless mempercepat pertumbuhan konten!
          </div>
          <div class="modal-scroll">
            ${accounts.length ? `
              <div class="section-bar" style="margin-top:0;"><span class="section-title">Akun Aktifmu</span></div>
              ${accounts.map((acc) => `
                <div class="panel-card" style="margin:0 0 8px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>${acc.name} ${acc.verified ? '<span class="tag-pill cyan">Centang Biru</span>' : ''}</strong>
                    <span style="font-family:var(--font-mono);font-size:12px;font-weight:800;">${acc.followers.toLocaleString('id-ID')} pengikut</span>
                  </div>
                  <div class="seg-row" style="margin-top:8px;">
                    <button class="btn-sec" data-post-plat="${acc.id}" data-style="edukasi">Konten Edukasi</button>
                    <button class="btn-sec" data-post-plat="${acc.id}" data-style="vlog">Vlog Harian</button>
                    <button class="btn-sec" data-post-plat="${acc.id}" data-style="kontroversi">Kontroversi</button>
                  </div>
                </div>
              `).join('')}
              <button class="btn-primary" id="sm-endorse" style="width:100%;margin-bottom:10px;" ${totalFol < 1000 ? 'disabled' : ''}>
                ${totalFol < 1000 ? 'Endorse Terbuka di 1.000+ Pengikut' : 'Terima Kontrak Endorse & Monetisasi'}
              </button>
            ` : ''}

            <div class="section-bar"><span class="section-title">Buat Akun Baru</span></div>
            <div class="menu-list">
              ${SOCIAL_PLATFORMS.map((pl) => {
                const hasAcc = accounts.some((a) => a.id === pl.id);
                const locked = age < pl.minAge || year < pl.minYear;
                return `
                  <button class="menu-row assets-row ${locked || hasAcc ? 'locked' : ''}" data-create-sm="${pl.id}" ${locked || hasAcc ? 'disabled' : ''}>
                    <div class="menu-left">
                      <span class="menu-ico">${pxIcon('globe', 16)}</span>
                      <div class="assets-row-text">
                        <div class="menu-label">${pl.name}</div>
                        <div class="assets-row-sub">${year < pl.minYear ? `Hadir era ${pl.minYear}+` : age < pl.minAge ? `Minimal usia ${pl.minAge}+` : hasAcc ? 'Sudah aktif' : 'Daftar gratis'}</div>
                      </div>
                    </div>
                    <span class="tag-pill ${hasAcc ? 'mint' : ''}">${hasAcc ? 'Aktif' : 'Buat'}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelector('#am-close')?.addEventListener('click', closeTemp);
    root.querySelector('#sm-endorse')?.addEventListener('click', () => handleResult(monetizeSocial(state), ctx));
    root.querySelectorAll('[data-create-sm]').forEach((b) => b.addEventListener('click', () => {
      handleResult(createSocialAccount(state, b.dataset.createSm), ctx, { type: 'social_media_modal' });
    }));
    root.querySelectorAll('[data-post-plat]').forEach((b) => b.addEventListener('click', () => {
      handleResult(postSocialContent(state, b.dataset.postPlat, b.dataset.style), ctx);
    }));
    return true;
  }

  // ===== 17A. INSIDEN DC RESMI AFPI / BANK (PINJOL LEGAL OJK / PAYLATER) =====
  if (modal.type === 'debt_collector_incident') {
    const slik = getSlikMeta(modal.slikCol || fin.slikCol);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon amber">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">PENAGIHAN RESMI OJK</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon('shield', 20)}<span>Kunjungan DC Resmi (AFPI)</span></div>
            <div class="bl-prompt" style="text-align:left;color:var(--text-main);">
              Petugas penagihan bersertifikat AFPI datang sopan pada jam kerja membawa surat tugas resmi untuk tunggakan <strong>${modal.loanLabel}</strong>. Status SLIK OJK-mu kini <strong>${slik.label}</strong>.
            </div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Tunggakan Tahun Ini</span><strong style="color:var(--danger);">${rp(modal.due || 0)}</strong></div>
              <div class="fin-row"><span>Total Sisa Pinjaman</span><strong>${rp(modal.remaining || 0)}</strong></div>
              <div class="fin-row"><span>Kas + Rekening Tersedia</span><strong>${rp(liquid)}</strong></div>
            </div>
            <div class="choice-stack">
              <button class="choice-btn" data-dc-choice="pay_partial" ${liquid <= 0 ? 'disabled' : ''}>Bayar Sebagian dengan Dana Tersedia</button>
              ${modal.canRestructure ? `<button class="choice-btn" data-dc-choice="restructure">Ajukan Restrukturisasi Resmi (Cicilan −35%)</button>` : ''}
              <button class="btn-danger" data-dc-choice="ignore">Abaikan Tagihan (SLIK Makin Turun)</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-dc-choice]').forEach((b) => b.addEventListener('click', () => {
      const res = resolveCreditIncident(state, 'debt_collector_incident', modal.loanId, b.dataset.dcChoice);
      if (!res.ok) { ctx.toast(res.msg); return; }
      ctx.toast(res.msg || 'Ditangani.');
      closeQueue();
    }));
    return true;
  }

  // ===== 17B. INSIDEN MATA ELANG (TARIK KENDARAAN LEASING) =====
  if (modal.type === 'leasing_repo_incident') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">PENARIKAN LEASING</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon('warn', 20)}<span>Kendaraan Dihadang Mata Elang!</span></div>
            <div class="bl-prompt" style="text-align:left;color:var(--text-main);">
              Karena cicilan <strong>${modal.assetName}</strong> menunggak 2 tahun berturut-turut, pihak leasing mendatangi rumahmu membawa surat fidusia untuk menarik kendaraan!
            </div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Tunggakan Wajib Dibayar</span><strong style="color:var(--danger);">${rp(modal.due || 0)}</strong></div>
              <div class="fin-row"><span>Kas + Rekening Kamu</span><strong>${rp(liquid)}</strong></div>
            </div>
            <div class="choice-stack">
              <button class="btn-primary" data-repo="pay_arrears" ${liquid < (modal.due || 0) ? 'disabled' : ''}>Lunasi Tunggakan Sekarang (${rp(modal.due || 0)})</button>
              <button class="btn-danger" data-repo="surrender">Serahkan Kendaraan ke Leasing (Aset Hilang)</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-repo]').forEach((b) => b.addEventListener('click', () => {
      const res = resolveCreditIncident(state, 'leasing_repo_incident', modal.loanId, b.dataset.repo);
      if (!res.ok) { ctx.toast(res.msg); return; }
      ctx.toast(res.msg);
      closeQueue();
    }));
    return true;
  }

  // ===== 17C. INSIDEN SITA LELANG KPR =====
  if (modal.type === 'kpr_foreclosure_incident') {
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">SITA LELANG KPR</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon('rumah', 20)}<span>Peringatan Akhir Bank KPR</span></div>
            <div class="bl-prompt" style="text-align:left;color:var(--text-main);">
              Cicilan KPR untuk <strong>${modal.assetName}</strong> macet 3 tahun. Bank siap menyita & melelang properti ini bila tunggakan tidak dibayar hari ini!
            </div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Tunggakan Minimal</span><strong style="color:var(--danger);">${rp(modal.due || 0)}</strong></div>
              <div class="fin-row"><span>Kas + Rekening Kamu</span><strong>${rp(liquid)}</strong></div>
            </div>
            <div class="choice-stack">
              <button class="btn-primary" data-kpr-inc="pay_arrears" ${liquid < (modal.due || 0) ? 'disabled' : ''}>Lunasi Tunggakan (${rp(modal.due || 0)})</button>
              <button class="btn-danger" data-kpr-inc="surrender">Relakan Properti Disita Bank (SLIK Kol 5)</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-kpr-inc]').forEach((b) => b.addEventListener('click', () => {
      const res = resolveCreditIncident(state, 'kpr_foreclosure_incident', modal.loanId, b.dataset.kprInc);
      if (!res.ok) { ctx.toast(res.msg); return; }
      ctx.toast(res.msg);
      closeQueue();
    }));
    return true;
  }

  // ===== 17D. INSIDEN TEROR & SEBAR DATA PINJOL ILEGAL =====
  if (modal.type === 'pinjol_illegal_doxxing') {
    const names = modal.affectedNames || [];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon red">
            <span style="width:26px;"></span>
            <span class="bl-ribbon-title">TEROR PINJOL ILEGAL</span>
            <span style="width:26px;"></span>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="bl-item-head" style="justify-content:flex-start;">${pxIcon('warn', 20)}<span>Data Kontakmu Disebar!</span></div>
            <div class="bl-prompt" style="text-align:left;color:var(--text-main);">
              Penagih <strong>${modal.loanLabel}</strong> mengirim pesan ancaman & fotomu ke ${names.length ? `<strong>${names.join(', ')}</strong>` : 'daftar kontak ponselmu'}!${modal.bossWarn || ''}
            </div>
            <div class="bl-cost-box">
              <div class="fin-row"><span>Pokok Awal</span><strong>${rp(modal.principal || 0)}</strong></div>
              <div class="fin-row"><span>Tagihan Liar Saat Ini</span><strong style="color:var(--danger);">${rp(modal.remaining || 0)}</strong></div>
              <div class="fin-row"><span>Dampak SLIK OJK</span><strong>Tidak Masuk SLIK (Ilegal)</strong></div>
            </div>
            <div class="choice-stack">
              <button class="btn-primary" data-ill="report_ojk">Lapor Satgas Pasti OJK & Polisi (Hentikan Teror)</button>
              <button class="choice-btn" data-ill="pay_principal" ${liquid < (modal.principal || 0) ? 'disabled' : ''}>Negosiasi Bayar Pokok Saja (${rp(modal.principal || 0)})</button>
              <button class="btn-danger" data-ill="ignore">Ganti Nomor & Diamkan (Bunga Terus Membengkak)</button>
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-ill]').forEach((b) => b.addEventListener('click', () => {
      const res = resolveCreditIncident(state, 'pinjol_illegal_doxxing', modal.loanId, b.dataset.ill);
      if (!res.ok) { ctx.toast(res.msg); return; }
      ctx.toast(res.msg || res.resultCard?.title || 'Ditangani.');
      closeQueue();
    }));
    return true;
  }

  return false;
}

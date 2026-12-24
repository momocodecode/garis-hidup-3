import { rp } from '../../data/eras.js?v=v13';
import { getLifestyleById } from '../../data/finance-data.js?v=v13';
import { getSlikMeta, PREMIUM_ASSETS_CATALOG, RECIPES_CATALOG } from '../../data/assets-shop-data.js?v=v13';
import { ensureFinanceState, getFinanceSnapshot, isLivingWithParents, payAutoDebt } from '../../engine/finance-engine.js?v=v13';
import { ensureCreditState } from '../../engine/credit-pinjol-engine.js?v=v13';
import { askParentVehicle } from '../../engine/career-assets-engine.js?v=v13';
import { renderFocusHintStripHtml, bindFocusHintLinks } from './plans-tab.js?v=v13';
import { pxIcon, vehicleIcon } from '../pixel-icons.js?v=v13';

function condColor(val) {
  const n = Math.max(0, Math.min(100, Math.round(val ?? 95)));
  if (n >= 65) return 'var(--stat-green)';
  if (n >= 35) return 'var(--stat-amber)';
  return 'var(--stat-red)';
}

function renderConditionBar(val) {
  const n = Math.max(0, Math.min(100, Math.round(val ?? 95)));
  return `
    <div class="cond-row">
      <span class="cond-lbl">Kondisi</span>
      <div class="cond-bar"><div class="cond-fill" style="width:${n}%;background:${condColor(n)};"></div></div>
      <span class="cond-num">${n}%</span>
    </div>`;
}

function rowRight(kind = 'chev') {
  if (kind === 'dots') return `<span class="row-dots" aria-hidden="true">•••</span>`;
  return `<span class="chev">${pxIcon('chev', 12)}</span>`;
}

export function renderAssetsTabScreen(el, state, ctx) {
  ensureFinanceState(state);
  ensureCreditState(state);
  const age = state.char.age;
  const fin = state.finance;
  const snap = getFinanceSnapshot(state);
  const slik = getSlikMeta(fin.slikCol);
  const withParents = isLivingWithParents(state);
  const curLife = getLifestyleById(fin.lifestyle);
  const hasMotor = fin.vehicles.some((v) => v.type === 'motor');
  const totalLoanCount = fin.loans.length;
  const overdueCount = fin.loans.filter((l) => (l.missedCount || 0) > 0).length;
  const totalFollowers = (fin.socialMedia?.accounts || []).reduce((s, a) => s + (a.followers || 0), 0);
  const totalItemsCount = fin.vehicles.length + fin.properties.length + fin.possessions.length;

  el.innerHTML = `
    <div class="panel-card assets-hero-card">
      <div class="kv-grid">
        <div class="kv-box clickable" data-open-modal="finance_detail">
          <div class="kv-k">Kas Tunai ▸ Rincian</div>
          <div class="kv-v" style="color:var(--mint);">${rp(snap.cash)}</div>
        </div>
        <div class="kv-box clickable" data-open-modal="finance_detail">
          <div class="kv-k">Kekayaan Bersih ▸</div>
          <div class="kv-v" style="color:${snap.netWorth < 0 ? 'var(--danger)' : 'var(--text-main)'};">${rp(snap.netWorth)}</div>
        </div>
      </div>

      ${age >= 18 || totalLoanCount > 0 || fin.slikCol > 1 ? `
        <button class="slik-strip ${fin.slikCol >= 4 ? 'danger' : fin.slikCol >= 2 ? 'warn' : 'ok'}" data-open-modal="loans_slik_modal">
          <div class="slik-strip-left">
            ${pxIcon(fin.slikCol >= 4 ? 'warn' : 'shield', 14)}
            <span>SLIK OJK: <strong>${slik.label}</strong></span>
          </div>
          <span class="slik-strip-right">${totalLoanCount ? `${totalLoanCount} cicilan${overdueCount ? ` · ${overdueCount} telat` : ''}` : 'Bersih'}</span>
        </button>
      ` : ''}

      ${fin.debt > 0 ? `
        <div class="assets-debt-alert">
          <div>
            <div style="font-size:10.5px;font-weight:800;color:var(--danger);letter-spacing:0.4px;">UTANG OTOMATIS AKTIF</div>
            <div style="font-size:13.5px;font-weight:800;color:var(--text-main);font-variant-numeric:tabular-nums;">${rp(fin.debt)}</div>
          </div>
          <button class="btn-sec" id="btn-pay-debt" ${fin.cash <= 0 ? 'disabled' : ''}>Bayar</button>
        </div>
      ` : ''}
    </div>

    ${renderFocusHintStripHtml(state, 'aset')}

    <div class="section-bar"><span class="section-title">Keuangan</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="bank_account_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('bank', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Rekening Bank & JHT</div>
            <div class="assets-row-sub">${fin.bankAccount?.opened
              ? fin.bankAccount.type === 'reguler'
                ? `${fin.bankAccount.bankName || 'Bank'} (Reguler) · Saldo ${rp(snap.bankBalance)}`
                : `${fin.bankAccount.bankName || 'Bank'} (SimPel) · Saldo ${rp(snap.bankBalance)}${age >= 17 ? ' · Siap upgrade Reguler' : ''}`
              : age >= 17
                ? 'Buka Rekening Reguler (butuh e-KTP) untuk M-Banking, Emas & Kredit'
                : age >= 6
                  ? 'Buka Tabungan Pelajar (SimPel) usia 6–16 th'
                  : 'Terbuka mulai usia 6 tahun'}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>

      <button class="menu-row assets-row" data-open-modal="finance_detail">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('assets', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Keuangan & Arus Kas</div>
            <div class="assets-row-sub">Lihat buku kas, neraca, & tren tahunan</div>
          </div>
        </div>
        ${rowRight('dots')}
      </button>

      <button class="menu-row assets-row" data-open-modal="investments_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('chart', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Investasi & Emas</div>
            <div class="assets-row-sub">${snap.investmentsTotal + snap.goldValue > 0 ? `Portofolio ${rp(snap.investmentsTotal + snap.goldValue)}` : 'Emas, Deposito, Reksadana, Saham, SBN/ORI'}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>

      <button class="menu-row assets-row" data-open-modal="luxury_vip_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('diamond', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Gaya Hidup & Klub VIP</div>
            <div class="assets-row-sub">${withParents ? 'Gaya hidup ikut orang tua' : `${curLife.name} · ${fin.vipPerks.length} kartu VIP`}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>

      <button class="menu-row assets-row" data-open-modal="loans_slik_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('card', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Pinjaman, Cicilan & SLIK OJK</div>
            <div class="assets-row-sub">${totalLoanCount ? `${totalLoanCount} aktif · Total ${rp(snap.loansTotal)}` : 'Kredit Bank, Pinjol Legal OJK, & Pinjol Ilegal'}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>
    </div>

    <div class="section-bar"><span class="section-title">Aset Premium</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="auction_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('scale', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Balai Lelang Nusantara</div>
            <div class="assets-row-sub">Buru barang antik & koleksi langka</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>

      ${['resort', 'museum', 'garage', 'zoo'].map((key) => {
        const spec = PREMIUM_ASSETS_CATALOG[key];
        const owned = fin.premiumAssets?.[key];
        const rightKind = (key === 'museum' || key === 'zoo') ? 'dots' : 'chev';
        const subText = owned
          ? `Milikmu (Lv ${owned.level}) · Nilai ${rp(owned.value)}`
          : spec.sub;
        return `
          <button class="menu-row assets-row" data-open-premium="${key}">
            <div class="menu-left">
              <span class="menu-ico">${pxIcon(spec.ico, 18)}</span>
              <div class="assets-row-text">
                <div class="menu-label">${spec.name}</div>
                <div class="assets-row-sub">${subText}</div>
              </div>
            </div>
            ${rowRight(rightKind)}
          </button>`;
      }).join('')}
    </div>

    <div class="section-bar"><span class="section-title">Koleksi</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="cookbook_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('cook', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Buku Resep Nusantara</div>
            <div class="assets-row-sub">${fin.cookbook.length}/${RECIPES_CATALOG.length} resep daerah terbuka</div>
          </div>
        </div>
        ${rowRight('dots')}
      </button>
    </div>

    ${age >= 6 && age <= 14 ? `
      <div class="section-bar"><span class="section-title">Keinginan Anak</span></div>
      <div class="menu-list">
        <button class="menu-row assets-row" data-askv="sepeda">
          <div class="menu-left">
            <span class="menu-ico">${pxIcon('sepeda', 18)}</span>
            <div class="assets-row-text">
              <div class="menu-label">Minta Sepeda ke Orang Tua</div>
              <div class="assets-row-sub">Khusus usia 6–14 tahun · butuh izin orang tua</div>
            </div>
          </div>
          ${rowRight('chev')}
        </button>
      </div>
    ` : ''}

    ${age >= 15 && age <= 16 ? `
      <div class="section-bar"><span class="section-title">Kendaraan Remaja</span></div>
      <div class="menu-list">
        <button class="menu-row assets-row" data-askv="motor_15">
          <div class="menu-left">
            <span class="menu-ico">${pxIcon('motor', 18)}</span>
            <div class="assets-row-text">
              <div class="menu-label">Minta Motor ke Orang Tua</div>
              <div class="assets-row-sub">${hasMotor ? 'Sudah punya motor' : 'Khusus usia 15–16 tahun'}</div>
            </div>
          </div>
          ${rowRight('chev')}
        </button>
        ${hasMotor && !state.char.licenses?.simC ? `
          <button class="menu-row assets-row" data-askv="nembak_sim">
            <div class="menu-left">
              <span class="menu-ico">${pxIcon('idcard', 18)}</span>
              <div class="assets-row-text">
                <div class="menu-label">Minta Izin Nembak SIM C</div>
                <div class="assets-row-sub">Jalur calo (berisiko menurunkan integritas)</div>
              </div>
            </div>
            ${rowRight('chev')}
          </button>
        ` : ''}
      </div>
    ` : ''}

    <div class="section-bar"><span class="section-title">Barang & Harta</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="belongings_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('bag', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Tas Barang Pribadi</div>
            <div class="assets-row-sub">${totalItemsCount ? `${totalItemsCount} total aset & barang dimiliki` : 'Lihat ringkasan semua kepemilikanmu'}</div>
          </div>
        </div>
        ${rowRight('dots')}
      </button>
    </div>

    <div class="section-bar"><span class="section-title">Properti</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="properties_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('rumah', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Properti & Kos-kosan</div>
            <div class="assets-row-sub">${fin.properties.length ? `${fin.properties.length} properti · Nilai ${rp(snap.propertiesTotal)}` : 'Kelola rumah, kontrakan, ruko & vila'}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>
    </div>

    ${fin.vehicles.length ? `
      <div class="section-bar"><span class="section-title">Kendaraan</span></div>
      <div class="menu-list">
        ${fin.vehicles.map((v) => {
          const linkedLoan = fin.loans.find((l) => l.linkedAssetId === v.id);
          return `
            <button class="menu-row assets-row" data-open-vehicle="${v.id}">
              <div class="menu-left" style="flex:1;min-width:0;">
                <span class="menu-ico">${vehicleIcon(v.vehicleClass || v.type, 18)}</span>
                <div class="assets-row-text" style="flex:1;min-width:0;">
                  <div class="menu-label">${v.name}${linkedLoan ? ' <span class="assets-loan-flag">Cicil</span>' : ''}</div>
                  ${renderConditionBar(v.condition)}
                </div>
              </div>
              ${rowRight('chev')}
            </button>`;
        }).join('')}
      </div>
    ` : ''}

    ${fin.possessions.length ? `
      <div class="section-bar"><span class="section-title">Barang Berharga</span></div>
      <div class="menu-list">
        ${fin.possessions.map((item) => `
          <button class="menu-row assets-row" data-open-pos="${item.id}">
            <div class="menu-left" style="flex:1;min-width:0;">
              <span class="menu-ico">${pxIcon(item.ico || 'diamond', 18)}</span>
              <div class="assets-row-text" style="flex:1;min-width:0;">
                <div class="menu-label">${item.name}${item.inMuseum ? ' <span class="assets-loan-flag ok">Galeri</span>' : ''}</div>
                ${renderConditionBar(item.condition)}
              </div>
            </div>
            ${rowRight('chev')}
          </button>
        `).join('')}
      </div>
    ` : ''}

    <div class="section-bar"><span class="section-title">Lain-lain</span></div>
    <div class="menu-list">
      <button class="menu-row assets-row" data-open-modal="social_media_modal">
        <div class="menu-left">
          <span class="menu-ico">${pxIcon('people', 18)}</span>
          <div class="assets-row-text">
            <div class="menu-label">Media Sosial</div>
            <div class="assets-row-sub">${fin.socialMedia.accounts.length ? `${fin.socialMedia.accounts.length} akun · ${totalFollowers.toLocaleString('id-ID')} pengikut` : 'Kelola identitas & konten digitalmu'}</div>
          </div>
        </div>
        ${rowRight('chev')}
      </button>
    </div>

    <div class="shop-cta-wrap">
      <button class="shop-cta-btn" id="btn-go-shopping" ${age < 6 ? 'disabled' : ''}>
        ${pxIcon('shop', 18)}
        <span>${age < 6 ? 'Belanja & Pasar (Terbuka Usia 6+)' : 'Belanja & Pasar...'}</span>
      </button>
    </div>
  `;

  bindFocusHintLinks(el, ctx);
  el.querySelectorAll('[data-open-modal]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.openModal({ type: btn.dataset.openModal });
  }));
  el.querySelectorAll('[data-open-premium]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.openModal({ type: 'premium_asset_modal', assetKey: btn.dataset.openPremium });
  }));
  el.querySelectorAll('[data-open-vehicle]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.openModal({ type: 'vehicle_detail_modal', vehicleId: btn.dataset.openVehicle });
  }));
  el.querySelectorAll('[data-open-pos]').forEach((btn) => btn.addEventListener('click', () => {
    ctx.openModal({ type: 'possession_detail_modal', itemId: btn.dataset.openPos });
  }));
  el.querySelector('#btn-go-shopping')?.addEventListener('click', () => {
    ctx.openModal({ type: 'shopping_hub' });
  });
  el.querySelector('#btn-pay-debt')?.addEventListener('click', () => {
    ctx.showActionOutcome(payAutoDebt(state));
  });
  el.querySelectorAll('[data-askv]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.askv;
    const lbl = k === 'sepeda' ? 'Minta Sepeda' : k === 'motor_15' ? 'Minta Motor' : 'Minta Izin Nembak SIM C';
    ctx.confirmAction({
      category: 'ORANG TUA',
      ico: k === 'sepeda' ? 'sepeda' : k === 'motor_15' ? 'motor' : 'idcard',
      title: lbl,
      prompt: `Ajukan permintaan "${lbl}" ke orang tua?`,
      cost: 0,
      cta: 'Minta ke Orang Tua',
      onConfirm: () => askParentVehicle(state, k)
    });
  }));
}

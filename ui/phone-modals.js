// UI Menu HP Modular bergaya buku/album (Kloter 3)
import { eraCost, rp } from '../data/eras.js?v=v13';
import { currentYear } from '../engine/rules.js?v=v13';
import { doodleIcon } from './doodle-icons.js?v=v15';
import {
  FOOD_DELIVERY_MENU, RIDE_OPTIONS, ONLINE_SHOP_CATALOG
} from '../data/phone-apps-data.js?v=v18';
import {
  ensurePhoneState,
  getPhoneAccessStatus,
  getAvailablePhoneApps,
  getPhonePendingBills,
  getPhoneBadgeCount,
  isBigSaleActive,
  buyInternetQuota,
  orderFoodDelivery,
  orderRide,
  runOjolDriverShift,
  buyOnlineShopItem,
  topUpEwallet,
  transferViaMbanking,
  payBillViaPhone,
  replyChatMessage,
  handleApkScam,
  getLokerListings,
  getMedsosSummary
} from '../engine/phone-engine.js?v=v18';
import { ensureCreditState, takeLoanProduct, payLoanInstallment } from '../engine/credit-pinjol-engine.js?v=v13';
import { getSlikMeta } from '../data/assets-shop-data.js?v=v13';
import { initiateJobApplication } from '../engine/career-assets-engine.js?v=v13';

function esc(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function shellHtml({ title, subtitle = '', body, backToHome = false, year, badge = 0, deviceLabel = 'Ponsel', statusLabel = null }) {
  const computedStatus = statusLabel || (
    deviceLabel === 'Offline' || year < 1995
      ? 'Offline'
      : year < 2010
        ? '2G / GSM'
        : year < 2015
          ? '3G / Siap'
          : '4G / Siap'
  );
  return `
    <div class="modal-backdrop phone-backdrop" id="phone-backdrop">
      <div class="phone-shell" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="phone-notch-bar">
          <span class="phone-status-meta">${esc(deviceLabel)} · ${year}</span>
          <span class="phone-notch-pill" aria-hidden="true"></span>
          <span class="phone-status-meta">${badge > 0 ? `${badge} notif` : esc(computedStatus)}</span>
        </div>
        <div class="phone-screen-head">
          <div class="phone-head-left">
            ${backToHome
              ? `<button class="phone-nav-btn" id="phone-back-home" aria-label="Kembali ke beranda HP">← Beranda</button>`
              : `<span class="phone-head-tag">MENU HP</span>`}
          </div>
          <div class="phone-head-title-wrap">
            <h3 class="phone-head-title">${esc(title)}</h3>
            ${subtitle ? `<p class="phone-head-sub">${esc(subtitle)}</p>` : ''}
          </div>
          <button class="phone-close-btn" id="phone-close" aria-label="Tutup Menu HP">×</button>
        </div>
        <div class="phone-screen-body">${body}</div>
      </div>
    </div>
  `;
}

function paymentSelectHtml(state, { includePaylater = false } = {}) {
  const year = currentYear(state);
  const p = ensurePhoneState(state);
  const hasBank = Boolean(state.finance?.bankAccount?.opened && state.finance?.bankAccount?.type === 'reguler');
  const bankBal = Math.max(0, Math.round(state.finance?.bankAccount?.balance || 0));
  const defaultMethod = (year >= 2016 && (p.eWalletBalance || 0) > 0)
    ? 'ewallet'
    : (year >= 2012 && hasBank && bankBal > 0)
      ? 'mbanking'
      : 'cod';
  const opts = [];
  if (year >= 2016) opts.push(`<option value="ewallet"${defaultMethod === 'ewallet' ? ' selected' : ''}>E-Wallet (${esc(rp(p.eWalletBalance))})</option>`);
  if (year >= 2012 && hasBank) opts.push(`<option value="mbanking"${defaultMethod === 'mbanking' ? ' selected' : ''}>M-Banking (${esc(rp(bankBal))})</option>`);
  opts.push(`<option value="cod"${defaultMethod === 'cod' ? ' selected' : ''}>Tunai / COD (${esc(rp(state.finance?.cash || 0))})</option>`);
  if (includePaylater && year >= 2018) opts.push(`<option value="paylater">PayLater (Cicilan 1 th)</option>`);
  return `<select class="phone-select" id="phone-pay-method" aria-label="Metode pembayaran">${opts.join('')}</select>`;
}

export function renderPhoneModal(modalRoot, state, ctx) {
  const modal = ctx.tempModal;
  if (!modal || !String(modal.type || '').startsWith('phone_')) return false;

  const year = currentYear(state);
  const p = ensurePhoneState(state);
  const access = getPhoneAccessStatus(state);
  const badge = getPhoneBadgeCount(state);

  const finishAction = (res, stayType = modal.type) => {
    ctx.save();
    const feedback = res?.resultCard?.body || res?.resultCard?.title || res?.msg;
    if (feedback) ctx.toast(feedback);
    if (res?.openModal) {
      ctx.showActionOutcome(res);
      return;
    }
    ctx.tempModal = { type: stayType };
    ctx.refresh();
  };

  if (!access.allowed || modal.type === 'phone_locked') {
    const body = `
      <div class="phone-lock-card">
        <div class="phone-lock-ico">${doodleIcon(access.reason === 'prison' ? 'lock' : 'chat', 30)}</div>
        <h4>${access.reason === 'prison' ? 'Akses HP Disita' : access.reason === 'era' ? 'Belum Era Ponsel' : 'Belum Memiliki HP'}</h4>
        <p>${esc(access.msg || 'Menu HP tidak tersedia saat ini.')}</p>
        ${access.reason === 'no_phone'
          ? `<button class="phone-btn phone-btn-primary" id="phone-go-shop">Buka Tab Aset / Toko</button>`
          : ''}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({
      title: 'Ponsel Tidak Tersedia',
      body,
      year,
      badge: 0,
      deviceLabel: 'Offline'
    });
    modalRoot.querySelector('#phone-close')?.addEventListener('click', () => {
      if (ctx.closeAllModals) ctx.closeAllModals();
      else { ctx.tempModal = null; ctx.renderModalOnly(); }
    });
    modalRoot.querySelector('#phone-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'phone-backdrop') {
        if (ctx.closeAllModals) ctx.closeAllModals();
        else { ctx.tempModal = null; ctx.renderModalOnly(); }
      }
    });
    modalRoot.querySelector('#phone-go-shop')?.addEventListener('click', () => {
      ctx.navigateTo({ tab: 'assets' });
    });
    return true;
  }

  const deviceLabel = p.deviceName || (access.isSmartphone ? 'Smartphone' : 'HP Jadul');
  const bindCommon = () => {
    modalRoot.querySelector('#phone-close')?.addEventListener('click', () => {
      if (ctx.closeAllModals) ctx.closeAllModals();
      else { ctx.tempModal = null; ctx.renderModalOnly(); }
    });
    modalRoot.querySelector('#phone-back-home')?.addEventListener('click', () => {
      if (ctx.modalStack?.length && ctx.modalStack[ctx.modalStack.length - 1]?.type === 'phone_home') {
        ctx.goBack();
      } else {
        ctx.openModal({ type: 'phone_home' }, { replace: true });
      }
    });
    modalRoot.querySelector('#phone-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'phone-backdrop') {
        if (ctx.closeAllModals) ctx.closeAllModals();
        else { ctx.tempModal = null; ctx.renderModalOnly(); }
      }
    });
  };

  // === BERANDA HP ===
  if (modal.type === 'phone_home') {
    const apps = getAvailablePhoneApps(state);
    const bills = getPhonePendingBills(state);
    const unread = p.messages.filter((m) => !m.read && !m.resolved).length;
    const quotaCost = eraCost(access.isSmartphone ? 360000 : 120000, year);

    const body = `
      <div class="phone-wallet-strip">
        <div>
          <span class="phone-mini-lbl">Tunai</span>
          <strong>${esc(rp(state.finance?.cash || 0))}</strong>
        </div>
        ${year >= 2016 && access.isSmartphone ? `
        <div>
          <span class="phone-mini-lbl">E-Wallet</span>
          <strong>${esc(rp(p.eWalletBalance))}</strong>
        </div>` : ''}
        <div>
          <span class="phone-mini-lbl">${access.isSmartphone ? 'Kuota' : 'Pulsa'}</span>
          <strong class="${p.internetActive ? 'is-ok' : 'is-warn'}">${p.internetActive ? 'Aktif' : 'Belum'}</strong>
        </div>
      </div>

      ${!p.internetActive ? `
        <div class="phone-inline-banner">
          <span>${access.isSmartphone ? 'Paket data internet' : 'Pulsa SMS/telepon'} belum aktif tahun ini.</span>
          <button class="phone-btn phone-btn-sm" id="phone-buy-quota">Isi ${esc(rp(quotaCost))}</button>
        </div>
      ` : ''}

      <div class="phone-app-grid">
        ${apps.map((app) => {
          const appBadge = app.id === 'chataja' ? unread : app.id === 'mbanking' ? bills.filter((b) => b.kind !== 'loan').length : 0;
          return `
            <button class="phone-app-tile ${app.unlocked ? '' : 'is-locked'}" data-app-modal="${esc(app.modalType)}" ${app.unlocked ? '' : `title="${esc(app.lockReason)}" disabled`}>
              <span class="phone-app-ico" style="background:${esc(app.color)};">${doodleIcon(app.ico, 22)}</span>
              <span class="phone-app-name">${esc(app.displayName)}</span>
              ${!app.unlocked ? `<span class="phone-app-lock">${esc(app.lockReason)}</span>` : ''}
              ${appBadge > 0 ? `<span class="phone-tile-badge">${appBadge}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
      <div class="phone-home-note">
        ${bills.length > 0 ? `Ada ${bills.length} tagihan/cicilan aktif (${esc(bills[0].label)}) yang dapat dipantau di M-Banking atau Pinjol & SLIK.` : 'Semua tagihan terpantau rapi.'}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({ title: access.isSmartphone ? 'Layar Utama' : 'Menu Ponsel', subtitle: deviceLabel, body, year, badge, deviceLabel });
    bindCommon();
    modalRoot.querySelector('#phone-buy-quota')?.addEventListener('click', () => finishAction(buyInternetQuota(state), 'phone_home'));
    modalRoot.querySelectorAll('[data-app-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.disabled) ctx.openModal({ type: btn.dataset.appModal });
      });
    });
    return true;
  }

  // === NGOJEK ===
  if (modal.type === 'phone_ngojek') {
    const inIndonesia = !state.char?.country || state.char.country === 'Indonesia';
    const body = `
      ${!inIndonesia ? `<div class="phone-scam-card"><p>Kamu sedang berada di ${esc(state.char.country)}. Layanan lokal Ngojek hanya beroperasi di Indonesia.</p></div>` : ''}
      <div class="phone-section-bar">
        <span>Pembayaran:</span>
        ${paymentSelectHtml(state)}
      </div>
      <div class="phone-card">
        <div class="phone-card-title">Mode Mitra Driver</div>
        <p class="phone-card-sub">Syarat: 17+, e-KTP, SIM C, motor pribadi, smartphone. Sisa kuota tahun ini: ${Math.max(0, 3 - (state.quotas?.phone?.ojolShift || 0))}x.</p>
        <button class="phone-btn phone-btn-primary" id="phone-ojol-shift" ${inIndonesia ? '' : 'disabled'}>Mulai Narik (Cari Penghasilan)</button>
      </div>
      <div class="phone-section-title">PesanMakan</div>
      <div class="phone-list">
        ${FOOD_DELIVERY_MENU.map((m) => {
          const total = eraCost(m.basePrice + m.shippingFee + m.serviceFee, year);
          return `
            <div class="phone-item-row">
              <div>
                <strong>${esc(m.name)}</strong>
                <div class="phone-item-meta">${esc(rp(total))} · Sehat ${m.health >= 0 ? `+${m.health}` : m.health}, Bahagia +${m.happy}</div>
              </div>
              <button class="phone-btn phone-btn-sm" data-food-id="${esc(m.id)}">Pesan</button>
            </div>
          `;
        }).join('')}
      </div>
      <div class="phone-section-title">Perjalanan Cepat</div>
      <div class="phone-list">
        ${RIDE_OPTIONS.map((r) => {
          const total = eraCost(r.basePrice + r.serviceFee, year);
          return `
            <div class="phone-item-row">
              <div>
                <strong>${esc(r.name)}</strong>
                <div class="phone-item-meta">${esc(rp(total))} · Stres ${r.stress}</div>
              </div>
              <button class="phone-btn phone-btn-sm" data-ride-id="${esc(r.id)}">Naik</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({ title: 'Ngojek', subtitle: 'PesanMakan, Ojek & Mitra Driver', body, backToHome: true, year, badge, deviceLabel });
    bindCommon();
    const getMethod = () => modalRoot.querySelector('#phone-pay-method')?.value || 'cod';
    modalRoot.querySelector('#phone-ojol-shift')?.addEventListener('click', () => finishAction(runOjolDriverShift(state)));
    modalRoot.querySelectorAll('[data-food-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(orderFoodDelivery(state, b.dataset.foodId, getMethod())));
    });
    modalRoot.querySelectorAll('[data-ride-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(orderRide(state, b.dataset.rideId, getMethod())));
    });
    return true;
  }

  // === BELANJAAJA ===
  if (modal.type === 'phone_belanjaaja') {
    const promo = isBigSaleActive(state);
    const inIndonesia = !state.char?.country || state.char.country === 'Indonesia';
    const body = `
      ${!inIndonesia ? `<div class="phone-scam-card"><p>Kamu sedang berada di ${esc(state.char.country)}. Pengiriman BelanjaAja hanya melayani wilayah Indonesia.</p></div>` : ''}
      ${promo ? `<div class="phone-promo-banner">${esc(promo.label)} aktif! Diskon ${Math.round(promo.discount * 100)}% semua harga barang.</div>` : ''}
      <div class="phone-section-bar">
        <span>Pembayaran:</span>
        ${paymentSelectHtml(state, { includePaylater: true })}
      </div>
      <div class="phone-list">
        ${ONLINE_SHOP_CATALOG.filter((it) => year >= it.minYear).map((it) => {
          const base = promo ? Math.round(it.basePrice * (1 - promo.discount)) : it.basePrice;
          const total = eraCost(base + it.shippingFee + it.serviceFee, year);
          return `
            <div class="phone-item-row">
              <div>
                <strong>${esc(it.name)}</strong>
                <div class="phone-item-meta">${esc(it.desc)}</div>
                <div class="phone-item-price">${esc(rp(total))}${it.paylaterEligible && year >= 2018 ? ' · Bisa PayLater' : ''}</div>
              </div>
              <button class="phone-btn phone-btn-sm" data-shop-id="${esc(it.id)}">Beli</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({ title: 'BelanjaAja', subtitle: 'Belanja Online & Kado', body, backToHome: true, year, badge, deviceLabel });
    bindCommon();
    const getMethod = () => modalRoot.querySelector('#phone-pay-method')?.value || 'cod';
    modalRoot.querySelectorAll('[data-shop-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(buyOnlineShopItem(state, b.dataset.shopId, getMethod())));
    });
    return true;
  }

  // === M-BANKING ===
  if (modal.type === 'phone_mbanking') {
    const acc = state.finance?.bankAccount;
    const isAdultReg = Boolean(acc?.opened && acc.type === 'reguler');
    const bills = getPhonePendingBills(state);
    const body = !isAdultReg ? `
      <div class="phone-lock-card">
        <h4>Butuh Rekening Reguler Dewasa</h4>
        <p>M-Banking hanya aktif jika kamu sudah memiliki e-KTP (17+) dan rekening bank bertipe reguler. Buka rekening di Tab Aset → Keuangan.</p>
        <button class="phone-btn phone-btn-primary" id="phone-open-fin">Buka Tab Keuangan</button>
      </div>
    ` : `
      <div class="phone-wallet-strip">
        <div>
          <span class="phone-mini-lbl">${esc(acc.bankName || 'Bank')}</span>
          <strong>${esc(rp(acc.balance || 0))}</strong>
        </div>
        ${year >= 2016 ? `
        <div>
          <span class="phone-mini-lbl">E-Wallet</span>
          <strong>${esc(rp(p.eWalletBalance))}</strong>
        </div>` : ''}
      </div>
      ${year >= 2016 ? `
      <div class="phone-card">
        <div class="phone-card-title">Top-Up E-Wallet</div>
        <div class="phone-btn-row">
          <button class="phone-btn phone-btn-sm" data-topup="100000">100rb</button>
          <button class="phone-btn phone-btn-sm" data-topup="250000">250rb</button>
          <button class="phone-btn phone-btn-sm" data-topup="500000">500rb</button>
        </div>
      </div>` : ''}
      <div class="phone-card">
        <div class="phone-card-title">Transfer Keluarga</div>
        <div class="phone-btn-row">
          <button class="phone-btn phone-btn-sm" data-xfer="parents" data-amt="500000">Ortu 500rb</button>
          <button class="phone-btn phone-btn-sm" data-xfer="partner" data-amt="500000">Pasangan 500rb</button>
        </div>
      </div>
      <div class="phone-section-title">Bayar Tagihan</div>
      ${bills.length === 0 ? `<div class="phone-empty">Tidak ada tagihan atau cicilan aktif saat ini.</div>` : `
        <div class="phone-list">
          ${bills.map((b) => `
            <div class="phone-item-row">
              <div>
                <strong>${esc(b.label)}</strong>
                <div class="phone-item-meta">${esc(rp(b.amount))}</div>
              </div>
              <button class="phone-btn phone-btn-sm" data-bill-kind="${esc(b.kind)}" data-bill-ref="${esc(b.refId)}">Bayar</button>
            </div>
          `).join('')}
        </div>
      `}
      <div class="phone-section-title">Mutasi Terakhir</div>
      ${(p.bankTxLog || []).length === 0 ? `<div class="phone-empty">Belum ada mutasi digital tercatat.</div>` : `
        <div class="phone-list">
          ${(p.bankTxLog || []).slice(0, 6).map((tx) => `
            <div class="phone-item-row">
              <div>
                <strong>${esc(tx.desc)}</strong>
                <div class="phone-item-meta">${esc(String(tx.channel || '').toUpperCase())} · ${tx.year}</div>
              </div>
              <span class="${tx.dir === 'in' ? 'is-ok' : 'is-bad'}">${tx.dir === 'in' ? '+' : '−'}${esc(rp(tx.amount))}</span>
            </div>
          `).join('')}
        </div>
      `}
    `;
    modalRoot.innerHTML = shellHtml({ title: 'M-Banking', subtitle: isAdultReg ? 'Rekening Reguler Aktif' : 'Terkunci', body, backToHome: true, year, badge, deviceLabel });
    bindCommon();
    modalRoot.querySelector('#phone-open-fin')?.addEventListener('click', () => ctx.navigateTo({ tab: 'assets', openModal: { type: 'bank_account_modal' } }));
    modalRoot.querySelectorAll('[data-topup]').forEach((b) => {
      b.addEventListener('click', () => finishAction(topUpEwallet(state, eraCost(Number(b.dataset.topup), year), 'bank')));
    });
    modalRoot.querySelectorAll('[data-xfer]').forEach((b) => {
      b.addEventListener('click', () => finishAction(transferViaMbanking(state, b.dataset.xfer, eraCost(Number(b.dataset.amt), year))));
    });
    modalRoot.querySelectorAll('[data-bill-kind]').forEach((b) => {
      b.addEventListener('click', () => finishAction(payBillViaPhone(state, b.dataset.billKind, b.dataset.billRef, 'mbanking')));
    });
    return true;
  }

  // === CHATAJA / SMS ===
  if (modal.type === 'phone_chataja') {
    const msgs = p.messages || [];
    const body = msgs.length === 0 ? `
      <div class="phone-empty">Belum ada pesan masuk tahun ini. Pesan baru akan datang setiap pergantian tahun.</div>
    ` : `
      <div class="phone-list">
        ${msgs.map((m) => {
          if (m.kind === 'scam_apk') {
            return `
              <div class="phone-scam-card ${m.resolved ? 'is-done' : ''}">
                <div class="phone-item-meta">${esc(m.sender)} · <strong>${esc(m.title)}</strong></div>
                <p class="phone-chat-bubble is-scam">${esc(m.text)}</p>
                ${m.resolved ? `<span class="phone-resolved-tag">Sudah ditangani</span>` : `
                  <div class="phone-btn-row">
                    <button class="phone-btn phone-btn-primary phone-btn-sm" data-scam-id="${esc(m.id)}" data-scam-act="block">Blokir Nomor</button>
                    <button class="phone-btn phone-btn-danger phone-btn-sm" data-scam-id="${esc(m.id)}" data-scam-act="click">Buka File .apk</button>
                  </div>
                `}
              </div>
            `;
          }
          return `
            <div class="phone-item-row is-col">
              <div class="phone-item-meta"><strong>${esc(m.sender)}</strong> · ${m.year}</div>
              <p class="phone-chat-bubble">${esc(m.text)}</p>
              ${m.replied ? `<span class="phone-resolved-tag">Dibalas ✓</span>` : `
                <button class="phone-btn phone-btn-sm" data-reply-id="${esc(m.id)}">Balas Pesan</button>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({
      title: access.isSmartphone ? 'ChatAja' : 'SMS & Telepon',
      subtitle: 'Jaga komunikasi agar hubungan tetap hangat',
      body,
      backToHome: true,
      year,
      badge,
      deviceLabel
    });
    bindCommon();
    modalRoot.querySelectorAll('[data-reply-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(replyChatMessage(state, b.dataset.replyId)));
    });
    modalRoot.querySelectorAll('[data-scam-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(handleApkScam(state, b.dataset.scamId, b.dataset.scamAct)));
    });
    return true;
  }

  // === MEDSOS ===
  if (modal.type === 'phone_medsos') {
    const sm = getMedsosSummary(state);
    const body = `
      <div class="phone-wallet-strip">
        <div>
          <span class="phone-mini-lbl">Followers</span>
          <strong>${esc(sm.followers || 0)}</strong>
        </div>
        <div>
          <span class="phone-mini-lbl">Akun</span>
          <strong>${sm.active ? 'Aktif' : 'Belum'}</strong>
        </div>
        <div>
          <span class="phone-mini-lbl">Keamanan</span>
          <strong class="${sm.doxxed ? 'is-bad' : 'is-ok'}">${sm.doxxed ? 'Doxxed!' : 'Aman'}</strong>
        </div>
      </div>
      ${sm.doxxed ? `<div class="phone-scam-card"><p>Akunmu sedang terdampak doxxing! Jaga privasi dan reputasi di menu Aktivitas.</p></div>` : ''}
      <div class="phone-card">
        <div class="phone-card-title">Kelola Konten & Akun</div>
        <p class="phone-card-sub">Buka menu Aset / Medsos untuk unggah konten, monetisasi, dan kelola reputasi digital.</p>
        <button class="phone-btn phone-btn-primary" id="phone-open-medsos">Buka Halaman Medsos</button>
      </div>
    `;
    modalRoot.innerHTML = shellHtml({ title: 'Medsos', subtitle: 'Terhubung dengan state sosial media', body, backToHome: true, year, badge, deviceLabel });
    bindCommon();
    modalRoot.querySelector('#phone-open-medsos')?.addEventListener('click', () => ctx.navigateTo({ tab: 'assets', openModal: { type: 'social_media_modal' } }));
    return true;
  }

  // === LOKERKU ===
  if (modal.type === 'phone_lokerku') {
    const jobs = getLokerListings(state);
    const doxxedNote = jobs.find((j) => j.doxxedWarning)?.doxxedWarning || '';
    const abroadNow = Boolean(state.char?.country && state.char.country !== 'Indonesia');
    const visaText = state.char?.visaStatus === 'pr'
      ? 'Permanent Resident (PR)'
      : state.char?.visaStatus === 'work'
        ? 'Visa Kerja'
        : state.char?.visaStatus === 'post_study'
          ? `Post-Study (${state.char.visaYearsLeft || 0} th)`
          : state.char?.visaStatus === 'student'
            ? 'Visa Pelajar'
            : 'Tanpa Visa';
    const body = `
      ${abroadNow ? `
        <div class="phone-wallet-strip">
          <div>
            <span class="phone-mini-lbl">Lokasi Global</span>
            <strong>${esc(state.char.country)}</strong>
          </div>
          <div>
            <span class="phone-mini-lbl">Status Visa</span>
            <strong>${esc(visaText)}</strong>
          </div>
        </div>
      ` : ''}
      ${doxxedNote ? `<div class="phone-scam-card"><p>${esc(doxxedNote)}</p></div>` : ''}
      <div class="phone-list">
        ${jobs.map((j) => `
          <div class="phone-item-row">
            <div>
              <strong>${esc(j.title)}</strong>
              <div class="phone-item-meta">${esc(j.company)} · ${esc(rp(j.estSalary))}/bln${j.isRemote ? ' · Remote' : ''}${j.lpdpExemptEligible ? ' · Bebas LPDP' : ''}</div>
              ${!j.eligible ? `<div class="phone-item-lock">${esc(j.reason)}</div>` : ''}
            </div>
            <button class="phone-btn phone-btn-sm ${j.eligible ? 'phone-btn-primary' : ''}" data-loker-id="${esc(j.id)}" ${j.eligible ? '' : 'disabled'}>Lamar</button>
          </div>
        `).join('')}
      </div>
    `;
    modalRoot.innerHTML = shellHtml({
      title: 'LokerKu',
      subtitle: abroadNow ? `Lowongan global aktif di ${state.char.country}` : 'Lowongan sesuai ijazah, SKCK & status kerja',
      body, backToHome: true, year, badge, deviceLabel
    });
    bindCommon();
    modalRoot.querySelectorAll('[data-loker-id]').forEach((b) => {
      b.addEventListener('click', () => finishAction(initiateJobApplication(state, b.dataset.lokerId)));
    });
    return true;
  }

  // === PINJOL & SLIK ===
  if (modal.type === 'phone_pinjol') {
    const fin = ensureCreditState(state);
    const slik = getSlikMeta(fin.slikCol || 1);
    const loans = fin.loans || [];
    const inIndonesia = !state.char?.country || state.char.country === 'Indonesia';
    const body = `
      ${!inIndonesia ? `<div class="phone-scam-card"><p>Pinjol lokal hanya tersedia saat berdomisili di Indonesia.</p></div>` : ''}
      <div class="phone-wallet-strip">
        <div>
          <span class="phone-mini-lbl">SLIK OJK</span>
          <strong>Kol ${esc(fin.slikCol || 1)}</strong>
        </div>
        <div>
          <span class="phone-mini-lbl">Status</span>
          <strong>${esc(slik.label)}</strong>
        </div>
      </div>
      <div class="phone-card">
        <div class="phone-card-title">Ajukan Dana Cepat</div>
        <div class="phone-btn-row">
          <button class="phone-btn phone-btn-sm" data-loan-prod="pinjol_legal" ${inIndonesia ? '' : 'disabled'}>Pinjol Legal OJK</button>
          <button class="phone-btn phone-btn-danger phone-btn-sm" data-loan-prod="pinjol_ilegal" ${inIndonesia ? '' : 'disabled'}>Pinjol Ilegal</button>
        </div>
      </div>
      <div class="phone-section-title">Cicilan & Pinjaman Aktif</div>
      ${loans.length === 0 ? `<div class="phone-empty">Tidak ada pinjaman aktif. Pertahankan catatan SLIK Kol 1!</div>` : `
        <div class="phone-list">
          ${loans.map((l) => `
            <div class="phone-item-row">
              <div>
                <strong>${esc(l.label || l.kind)}</strong>
                <div class="phone-item-meta">Sisa ${esc(rp(l.amount || l.principal || 0))} · Cicilan ${esc(rp(l.annualInstallment || 0))}/th</div>
              </div>
              <button class="phone-btn phone-btn-sm" data-pay-loan="${esc(l.id)}">Bayar</button>
            </div>
          `).join('')}
        </div>
      `}
    `;
    modalRoot.innerHTML = shellHtml({ title: 'Pinjol & SLIK', subtitle: 'Pengawasan OJK & kewajiban kredit', body, backToHome: true, year, badge, deviceLabel });
    bindCommon();
    modalRoot.querySelectorAll('[data-loan-prod]').forEach((b) => {
      b.addEventListener('click', () => finishAction(takeLoanProduct(state, b.dataset.loanProd)));
    });
    modalRoot.querySelectorAll('[data-pay-loan]').forEach((b) => {
      b.addEventListener('click', () => finishAction(payLoanInstallment(state, b.dataset.payLoan, 'installment')));
    });
    return true;
  }

  return false;
}

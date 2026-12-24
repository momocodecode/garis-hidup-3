// Blok Status Sticky Ringkas (Maksimal 1/4 tinggi layar)
// Digunakan di bagian paling atas layar utama maupun di semua modal yang bisa di-scroll.

import { ageLabel, rp } from '../data/eras.js?v=v13';
import { getLifeStageInfo, renderPolaroidCard } from './polaroid-portrait.js?v=v15';

export function statBarColor(v, invert = false) {
  if (invert) return v >= 70 ? 'var(--red)' : v >= 36 ? 'var(--highlighter)' : 'var(--green)';
  return v <= 25 ? 'var(--red)' : v <= 55 ? 'var(--highlighter)' : 'var(--green)';
}

export function getCompactStatItems(state) {
  const c = state?.char;
  if (!c) return [];
  const items = [
    { key: 'bahagia', lbl: 'Bahagia', short: 'Bhg', val: Math.round(c.stats?.kebahagiaan ?? 0), inv: false },
    { key: 'sehat', lbl: 'Sehat', short: 'Sht', val: Math.round(c.stats?.kesehatan ?? 0), inv: false },
    { key: 'cerdas', lbl: 'Cerdas', short: 'Crd', val: Math.round(c.stats?.kecerdasan ?? 0), inv: false },
    { key: 'penampilan', lbl: 'Penampilan', short: 'Tmp', val: Math.round(c.stats?.penampilan ?? 0), inv: false }
  ];
  if ((c.age || 0) >= 6) {
    items.push({ key: 'stres', lbl: 'Stres', short: 'Str', val: Math.round(c.hidden?.stres ?? 0), inv: true });
  }
  return items;
}

/**
 * Merender blok stat sticky ringkas untuk modal yang dapat digulir.
 * Tinggi terjaga sangat padat (~68-78px) sehingga bersama judul modal tetap <= 1/4 tinggi layar.
 */
export function renderModalStickyStatusHtml(state) {
  if (!state?.char) return '';
  const c = state.char;
  const year = (c.birthYear || 2000) + (c.age || 0);
  const stageInfo = getLifeStageInfo(state);
  const stats = getCompactStatItems(state);
  const miniPortrait = renderPolaroidCard(c, {
    size: 'xs',
    stageKey: stageInfo.key,
    isAsn: Boolean(state.career?.isAsn),
    jobCat: state.career?.cat,
    jobTitle: state.career?.title,
    tape: false
  });

  return `
    <div class="modal-sticky-status" data-sticky-status="1">
      <div class="mss-top">
        <div class="mss-id">
          <div class="mss-pic">${miniPortrait}</div>
          <div class="mss-txt">
            <span class="mss-name">${c.name}</span>
            <span class="mss-age">${c.age < 1 ? ageLabel(c.age, c.ageMonths) : `${c.age} th`} · ${year}</span>
          </div>
        </div>
        <div class="mss-cash">${rp(state.finance?.cash || 0)}</div>
      </div>
      <div class="mss-stats" aria-label="Ringkasan Stat Karakter">
        ${stats.map((st) => `
          <div class="mss-stat" data-stat-key="${st.key}">
            <div class="mss-stat-head">
              <span>${st.lbl}</span>
              <strong>${st.val}</strong>
            </div>
            <div class="mss-track"><div class="mss-fill" style="width:${st.val}%;background:${statBarColor(st.val, st.inv)};"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/**
 * Otomatis menyematkan blok status sticky di semua `.modal-box` yang belum memiliki sticky status
 * dan memastikan hanya isi di bawah header yang menggulir (scroll).
 */
export function enhanceModalWithStickyBar(root, state) {
  if (!root || !state?.char) return;
  const box = root.querySelector('.modal-box');
  if (!box) return;
  if (box.dataset.stickyApplied === '1' || box.querySelector('[data-sticky-status="1"]')) return;
  box.dataset.stickyApplied = '1';

  // Pastikan semua konten di bawah `.modal-head` berada dalam `.modal-scroll` agar blok atas diam
  if (!box.querySelector('.modal-scroll')) {
    const head = box.querySelector(':scope > .modal-head');
    const scrollWrap = document.createElement('div');
    scrollWrap.className = 'modal-scroll';
    const children = Array.from(box.children);
    for (const ch of children) {
      if (ch === head) continue;
      scrollWrap.appendChild(ch);
    }
    if (scrollWrap.children.length > 0) {
      box.appendChild(scrollWrap);
    }
  }

  const tpl = document.createElement('template');
  tpl.innerHTML = renderModalStickyStatusHtml(state).trim();
  const stickyNode = tpl.content.firstElementChild;
  if (stickyNode) {
    box.insertBefore(stickyNode, box.firstChild);
  }
}

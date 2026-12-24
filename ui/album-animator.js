// Pengendali Animasi Album Kenangan (Tahap 2)
// Menangani: balik halaman 500ms + stagger catatan, geser tab 250ms,
// tekan tombol mengecil + getar, delta stat melayang + bar isi halus,
// counter uang bergulir, stempel menghantam + getar layar, dan tap untuk skip.

import { rp } from '../data/eras.js?v=v13';
import { playClick, playTabSlide, playPageFlip, playStamp } from './sound-engine.js?v=v15';

const TAB_ORDER = ['journal', 'school', 'assets', 'rel', 'act'];

const STAT_META = [
  { key: 'bahagia', lbl: 'Bahagia', invert: false },
  { key: 'sehat', lbl: 'Sehat', invert: false },
  { key: 'cerdas', lbl: 'Cerdas', invert: false },
  { key: 'penampilan', lbl: 'Penampilan', invert: false },
  { key: 'stres', lbl: 'Stres', invert: true }
];

export function captureVisualSnapshot(state) {
  if (!state?.char) return null;
  const c = state.char;
  const journal = state.journal || [];
  const totalEntries = journal.reduce((acc, g) => acc + (g.entries?.length || 0), 0);
  const lastGroup = journal[journal.length - 1];
  return {
    age: c.age,
    cash: Number(state.finance?.cash || 0),
    stats: {
      bahagia: Number(c.stats?.kebahagiaan ?? 0),
      sehat: Number(c.stats?.kesehatan ?? 0),
      cerdas: Number(c.stats?.kecerdasan ?? 0),
      penampilan: Number(c.stats?.penampilan ?? 0),
      stres: Number(c.hidden?.stres ?? 0)
    },
    totalEntries,
    lastAgeKey: lastGroup ? String(lastGroup.ageKey) : '',
    lastGroupEntryCount: lastGroup?.entries?.length || 0
  };
}

/**
 * Menghitung perubahan stat, uang, dan jumlah catatan baru antara snapshot sebelum & sesudah render.
 */
export function computeVisualDeltas(prev, next) {
  if (!prev || !next) {
    return { statDeltas: [], cashDelta: 0, ageAdvanced: false, newEntryCount: 0 };
  }
  const statDeltas = [];
  for (const m of STAT_META) {
    const before = prev.stats[m.key] ?? 0;
    const after = next.stats[m.key] ?? 0;
    const diff = Math.round(after - before);
    if (diff !== 0) {
      const isGood = m.invert ? diff < 0 : diff > 0;
      statDeltas.push({
        key: m.key,
        lbl: m.lbl,
        before,
        after,
        diff,
        text: `${diff > 0 ? '+' : ''}${diff} ${m.lbl}`,
        isGood
      });
    }
  }
  const cashDelta = Math.round((next.cash || 0) - (prev.cash || 0));
  const ageAdvanced = next.age > prev.age;
  const newEntryCount = Math.max(0, (next.totalEntries || 0) - (prev.totalEntries || 0));
  return { statDeltas, cashDelta, ageAdvanced, newEntryCount };
}

/**
 * Menentukan arah geser halaman saat berpindah pembatas buku (250ms).
 */
export function getTabSlideDirection(fromTab, toTab) {
  if (!fromTab || !toTab || fromTab === toTab) return null;
  const i1 = TAB_ORDER.indexOf(fromTab);
  const i2 = TAB_ORDER.indexOf(toTab);
  if (i1 < 0 || i2 < 0) return 'right';
  return i2 > i1 ? 'right' : 'left';
}

/**
 * Sesi animasi yang dapat dilewati seketika dengan satu ketukan (tap-to-skip).
 */
export function createAnimationSession() {
  const timers = new Set();
  const rafs = new Set();
  const finishCallbacks = new Set();
  let active = false;

  const markActive = () => { active = true; };

  const schedule = (fn, ms) => {
    markActive();
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
      if (timers.size === 0 && rafs.size === 0) active = false;
    }, ms);
    timers.add(id);
    return id;
  };

  const trackRaf = (id) => {
    markActive();
    rafs.add(id);
    return id;
  };

  const untrackRaf = (id) => {
    rafs.delete(id);
    if (timers.size === 0 && rafs.size === 0) active = false;
  };

  const onFinish = (fn) => {
    markActive();
    finishCallbacks.add(fn);
    return () => finishCallbacks.delete(fn);
  };

  const skipAll = () => {
    const hadActive = active || timers.size > 0 || rafs.size > 0 || finishCallbacks.size > 0;
    for (const id of timers) clearTimeout(id);
    timers.clear();
    for (const id of rafs) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
    }
    rafs.clear();
    const cbs = [...finishCallbacks];
    finishCallbacks.clear();
    active = false;
    for (const cb of cbs) {
      try { cb(); } catch { /* ignore */ }
    }
    return hadActive;
  };

  return {
    schedule,
    trackRaf,
    untrackRaf,
    onFinish,
    skipAll,
    isActive: () => active || timers.size > 0 || rafs.size > 0 || finishCallbacks.size > 0
  };
}

function prefersReducedMotion() {
  if (typeof document !== 'undefined' && document.documentElement?.getAttribute('data-reduce-motion') === '1') {
    return true;
  }
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Memicu animasi angka uang berhitung naik/turun pada tombol kas di header.
 */
export function animateCashRoll(el, fromVal, toVal, session, durationMs = 600) {
  if (!el || fromVal === toVal) return;
  const finish = () => {
    el.textContent = rp(toVal);
    el.classList.remove('cash-roll-up', 'cash-roll-down');
  };
  if (prefersReducedMotion()) { finish(); return; }

  const cls = toVal > fromVal ? 'cash-roll-up' : 'cash-roll-down';
  el.classList.add(cls);
  el.textContent = rp(fromVal);

  const removeFinish = session.onFinish(finish);
  const start = performance.now();
  let curRaf = 0;

  const tick = (now) => {
    session.untrackRaf(curRaf);
    const t = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = Math.round(fromVal + (toVal - fromVal) * eased);
    el.textContent = rp(cur);
    if (t < 1) {
      curRaf = requestAnimationFrame(tick);
      session.trackRaf(curRaf);
    } else {
      removeFinish();
      finish();
    }
  };
  curRaf = requestAnimationFrame(tick);
  session.trackRaf(curRaf);
}

function getFxLayer() {
  if (typeof document === 'undefined') return null;
  let layer = document.getElementById('album-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'album-fx-layer';
    layer.className = 'album-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

/**
 * Memicu animasi pengisian bar stat halus + teks melayang ("+3 Cerdas") di atas bar terkait.
 */
export function animateStatDeltas(rootEl, statDeltas, session) {
  if (!rootEl || !statDeltas || !statDeltas.length) return;
  const reduced = prefersReducedMotion();
  const fxLayer = reduced ? null : getFxLayer();

  statDeltas.forEach((d, idx) => {
    const row = rootEl.querySelector(`.album-stat-row[data-stat-key="${d.key}"]`);
    if (!row) return;
    const fill = row.querySelector('.album-stat-fill');

    if (fill && !reduced) {
      fill.style.transition = 'none';
      fill.style.width = `${Math.max(0, Math.min(100, d.before))}%`;
      // Paksa reflow ringan agar transisi mulai dari nilai sebelumnya
      void fill.offsetWidth;
      const finishBar = () => {
        fill.style.transition = '';
        fill.style.width = `${Math.max(0, Math.min(100, d.after))}%`;
      };
      const removeFinish = session.onFinish(finishBar);
      const rafId = requestAnimationFrame(() => {
        session.untrackRaf(rafId);
        fill.style.transition = 'width 520ms cubic-bezier(0.22, 1, 0.36, 1)';
        fill.style.width = `${Math.max(0, Math.min(100, d.after))}%`;
        session.schedule(() => {
          removeFinish();
          finishBar();
        }, 560);
      });
      session.trackRaf(rafId);
    }

    // Teks delta melayang ("+3 Cerdas", "-5 Stres") pada layer tetap agar tidak pernah terpotong
    if (!reduced && fxLayer) {
      const rect = row.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const floater = document.createElement('span');
        floater.className = `stat-float-delta ${d.isGood ? 'is-good' : 'is-bad'}`;
        floater.textContent = d.text;
        floater.setAttribute('aria-hidden', 'true');
        const rightPx = Math.max(8, Math.round(window.innerWidth - rect.right));
        const topPx = Math.max(16, Math.round(rect.top - 10));
        floater.style.right = `${rightPx}px`;
        floater.style.top = `${topPx}px`;
        fxLayer.appendChild(floater);

        const removeFloater = () => floater.remove();
        const removeFinish = session.onFinish(removeFloater);
        session.schedule(() => {
          floater.classList.add('is-flying');
        }, idx * 70);
        session.schedule(() => {
          removeFinish();
          removeFloater();
        }, 1150 + idx * 70);
      }
    }
  });
}

/**
 * Memicu animasi balik halaman (500ms) saat +1 Tahun, lalu memunculkan catatan tahun terbaru
 * satu per satu, dan menghantamkan stempel + getar layar bila ada momen besar!
 */
export function runYearTurnAnimation(appEl, vpEl, newEntryCount, session) {
  if (!appEl || !vpEl) return;
  const reduced = prefersReducedMotion();
  const latestSection = vpEl.querySelector('.notebook-age-section.is-latest');
  const entries = latestSection ? Array.from(latestSection.querySelectorAll('.notebook-entry')) : [];
  const revealTargets = newEntryCount > 0 ? entries.slice(-Math.min(entries.length, Math.max(1, newEntryCount))) : entries;
  const stamps = latestSection ? Array.from(latestSection.querySelectorAll('.ink-stamp')) : [];

  const finishAll = () => {
    vpEl.classList.remove('anim-page-flip');
    appEl.classList.remove('anim-screen-shake');
    revealTargets.forEach((el) => {
      el.classList.remove('entry-reveal-pending', 'entry-reveal-in');
    });
    stamps.forEach((st) => {
      st.classList.remove('stamp-slam-pending', 'stamp-slam-hit');
    });
    vpEl.scrollTop = vpEl.scrollHeight;
  };

  if (reduced) { finishAll(); return; }

  const removeFinish = session.onFinish(finishAll);

  // Sembunyikan sementara catatan baru & stempel baru agar muncul berurutan setelah halaman dibalik
  revealTargets.forEach((el) => el.classList.add('entry-reveal-pending'));
  stamps.forEach((st) => st.classList.add('stamp-slam-pending'));

  // 1. Balik halaman 500ms + bunyi kertas
  playPageFlip();
  vpEl.classList.add('anim-page-flip');
  session.schedule(() => {
    vpEl.classList.remove('anim-page-flip');
  }, 500);

  // 2. Kejadian muncul satu per satu (stagger 180ms dimulai tepat saat halaman hampir mendarat)
  const baseDelay = 340;
  const stepMs = 180;
  revealTargets.forEach((el, idx) => {
    session.schedule(() => {
      el.classList.remove('entry-reveal-pending');
      el.classList.add('entry-reveal-in');
      vpEl.scrollTop = vpEl.scrollHeight;
    }, baseDelay + idx * stepMs);
  });

  // 3. Stempel momen besar menghantam + getar layar
  const stampDelay = baseDelay + Math.max(1, revealTargets.length) * stepMs + 40;
  if (stamps.length > 0) {
    session.schedule(() => {
      stamps.forEach((st) => {
        st.classList.remove('stamp-slam-pending');
        st.classList.add('stamp-slam-hit');
      });
      playStamp();
      appEl.classList.add('anim-screen-shake');
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate([18, 25, 18]); } catch { /* ignore */ }
      }
    }, stampDelay);
    session.schedule(() => {
      appEl.classList.remove('anim-screen-shake');
    }, stampDelay + 340);
  }

  // Bersihkan sesi setelah semua animasi selesai alami
  const totalMs = stampDelay + (stamps.length > 0 ? 420 : 280);
  session.schedule(() => {
    removeFinish();
    finishAll();
  }, totalMs);
}

/**
 * Memicu animasi geser halus 250ms saat berpindah pembatas buku/menu.
 */
export function runTabSlideAnimation(vpEl, direction, session) {
  playTabSlide();
  if (!vpEl || !direction || prefersReducedMotion()) return;
  const cls = direction === 'right' ? 'anim-tab-slide-right' : 'anim-tab-slide-left';
  const finish = () => vpEl.classList.remove('anim-tab-slide-right', 'anim-tab-slide-left');
  const removeFinish = session.onFinish(finish);
  vpEl.classList.add(cls);
  session.schedule(() => {
    removeFinish();
    finish();
  }, 260);
}

/**
 * Memasang umpan balik taktil global (mengecil sedikit + getar halus) saat tombol ditekan,
 * serta tap-to-skip animasi di seluruh area buku.
 */
export function bindGlobalTactileAndSkip(appEl, getSession) {
  if (!appEl || appEl.dataset.albumAnimBound === '1') return;
  appEl.dataset.albumAnimBound = '1';

  // Taktil tekan tombol (mengecil + getar ringan)
  appEl.addEventListener('pointerdown', (ev) => {
    const btn = ev.target?.closest?.('button:not(:disabled)');
    if (!btn) return;
    playClick();
    if (!prefersReducedMotion()) {
      btn.classList.remove('anim-btn-jiggle');
      void btn.offsetWidth;
      btn.classList.add('anim-btn-jiggle');
      setTimeout(() => btn.classList.remove('anim-btn-jiggle'), 210);
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(10); } catch { /* ignore */ }
    }
  }, { passive: true });

  // Tap di mana saja pada halaman saat animasi berlangsung untuk langsung melewati (skip)
  appEl.addEventListener('click', (ev) => {
    const session = getSession();
    if (!session || !session.isActive()) return;
    // Jangan lewati saat klik tombol pemicu +1 Tahun atau tab itu sendiri yang baru memulai animasi
    if (ev.target?.closest?.('#btn-age, [data-tab]')) return;
    session.skipAll();
  }, true);
}

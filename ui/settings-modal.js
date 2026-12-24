// Menu Pengaturan & Arsip ala BitLife (dibuka dari tombol ≡ kanan atas)
// Mempertahankan seluruh menu lama (3 Slot, Pemakaman, Dev) + 5 bagian Pengaturan lengkap:
// 1. Suara (SFX + Musik on/off & volume via Web Audio API)
// 2. Tampilan (Tema terang/gelap/ikut sistem, ukuran teks, kurangi animasi)
// 3. Permainan (Konfirmasi +1 Tahun, petunjuk risiko pilihan)
// 4. Data (Auto-save, 3 slot kehidupan, ekspor/impor save, mulai hidup baru, hapus data + konfirmasi wajib)
// 5. Bantuan (Cara main, arti tiap stat, versi, kredit)

import { rp } from '../data/eras.js?v=v13';
import {
  listSlots, getCemetery, deleteSlot, saveSlot, SLOT_KEYS, CEMETERY_KEY, THEME_KEY, SafeStorage, migrateState
} from '../engine/storage.js?v=v13';
import {
  loadSettings, updateSettings, validateImportedSave, SETTINGS_KEY
} from '../engine/settings-engine.js?v=v15';
import { addIncome } from '../engine/finance-engine.js?v=v13';
import { renderModalStickyStatusHtml } from './sticky-bar.js?v=v15';
import { playClick, playGood, syncMusicPlayback, stopMusic } from './sound-engine.js?v=v15';

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function renderConfirmBanner(confirmObj) {
  if (!confirmObj) return '';
  return `
    <div class="settings-confirm-box" role="alertdialog" aria-label="Konfirmasi Tindakan">
      <div class="settings-confirm-title">${esc(confirmObj.title)}</div>
      <p class="settings-confirm-desc">${esc(confirmObj.body)}</p>
      <div class="settings-confirm-actions">
        <button class="album-btn-danger" id="set-confirm-yes">${esc(confirmObj.confirmLabel || 'Ya, Lanjutkan')}</button>
        <button class="album-btn-sec" id="set-confirm-no">Batal</button>
      </div>
    </div>
  `;
}

export function renderSettingsAndMenuModal(root, state, ctx, modal, { closeTemp, rerender }) {
  const settings = loadSettings();
  const slots = listSlots();
  const cem = getCemetery();
  const tab = modal._tab || 'settings'; // 'settings' | 'slots' | 'cem' | 'help' | 'dev'
  const confirmPending = modal._confirm || null;

  const setAndApply = (patch, { playTestSfx = false, syncMusic = false } = {}) => {
    const next = updateSettings(patch);
    if (ctx.applySettingsToApp) ctx.applySettingsToApp(next);
    if (syncMusic) syncMusicPlayback();
    if (playTestSfx) playClick();
    rerender();
  };

  const renderSettingsTab = () => `
    <div class="settings-stack">
      ${renderConfirmBanner(confirmPending)}

      <!-- 1. SUARA -->
      <section class="settings-group">
        <h3 class="settings-group-title">1. Suara</h3>
        <div class="settings-row">
          <div>
            <div class="settings-label">Efek Suara</div>
            <div class="settings-sub">Bunyi kertas dibalik, stempel, dan tombol</div>
          </div>
          <button class="album-toggle-btn ${settings.sfxEnabled ? 'is-on' : ''}" id="set-sfx-toggle" aria-pressed="${settings.sfxEnabled}">
            ${settings.sfxEnabled ? 'Aktif' : 'Mati'}
          </button>
        </div>
        <div class="settings-slider-row">
          <label for="set-sfx-vol">Volume Efek (${Math.round(settings.sfxVolume * 100)}%)</label>
          <input type="range" id="set-sfx-vol" min="0" max="100" step="5" value="${Math.round(settings.sfxVolume * 100)}" ${settings.sfxEnabled ? '' : 'disabled'} />
        </div>

        <div class="settings-row" style="margin-top:8px;">
          <div>
            <div class="settings-label">Musik Latar</div>
            <div class="settings-sub">Alunan nada pentatonis lembut (Web Audio)</div>
          </div>
          <button class="album-toggle-btn ${settings.musicEnabled ? 'is-on' : ''}" id="set-mus-toggle" aria-pressed="${settings.musicEnabled}">
            ${settings.musicEnabled ? 'Aktif' : 'Mati'}
          </button>
        </div>
        <div class="settings-slider-row">
          <label for="set-mus-vol">Volume Musik (${Math.round(settings.musicVolume * 100)}%)</label>
          <input type="range" id="set-mus-vol" min="0" max="100" step="5" value="${Math.round(settings.musicVolume * 100)}" ${settings.musicEnabled ? '' : 'disabled'} />
        </div>
      </section>

      <!-- 2. TAMPILAN -->
      <section class="settings-group">
        <h3 class="settings-group-title">2. Tampilan</h3>
        <div class="settings-col-row">
          <div class="settings-label">Tema Buku</div>
          <div class="settings-seg-group" role="group" aria-label="Pilih tema buku">
            <button class="settings-seg-btn ${settings.themeMode === 'light' ? 'active' : ''}" data-set-theme="light">Terang</button>
            <button class="settings-seg-btn ${settings.themeMode === 'dark' ? 'active' : ''}" data-set-theme="dark">Gelap</button>
            <button class="settings-seg-btn ${settings.themeMode === 'system' ? 'active' : ''}" data-set-theme="system">Ikut Sistem</button>
          </div>
        </div>
        <div class="settings-col-row">
          <div class="settings-label">Ukuran Teks</div>
          <div class="settings-seg-group" role="group" aria-label="Pilih ukuran teks">
            <button class="settings-seg-btn ${settings.textSize === 'kecil' ? 'active' : ''}" data-set-text="kecil">Kecil</button>
            <button class="settings-seg-btn ${settings.textSize === 'normal' ? 'active' : ''}" data-set-text="normal">Normal</button>
            <button class="settings-seg-btn ${settings.textSize === 'besar' ? 'active' : ''}" data-set-text="besar">Besar</button>
          </div>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Kurangi Animasi</div>
            <div class="settings-sub">Langsung tampilkan halaman tanpa balik kertas</div>
          </div>
          <button class="album-toggle-btn ${settings.reduceMotion ? 'is-on' : ''}" id="set-motion-toggle" aria-pressed="${settings.reduceMotion}">
            ${settings.reduceMotion ? 'Aktif' : 'Mati'}
          </button>
        </div>
      </section>

      <!-- 3. PERMAINAN -->
      <section class="settings-group">
        <h3 class="settings-group-title">3. Permainan</h3>
        <div class="settings-row">
          <div>
            <div class="settings-label">Konfirmasi Sebelum +1 Tahun</div>
            <div class="settings-sub">Minta persetujuan sebelum tahun berganti</div>
          </div>
          <button class="album-toggle-btn ${settings.confirmAgeUp ? 'is-on' : ''}" id="set-confirm-age" aria-pressed="${settings.confirmAgeUp}">
            ${settings.confirmAgeUp ? 'Aktif' : 'Mati'}
          </button>
        </div>
        <div class="settings-row">
          <div>
            <div class="settings-label">Petunjuk Risiko Pilihan</div>
            <div class="settings-sub">Tampilkan biaya &amp; risiko tiap pilihan kejadian</div>
          </div>
          <button class="album-toggle-btn ${settings.showChoiceHints ? 'is-on' : ''}" id="set-hints-toggle" aria-pressed="${settings.showChoiceHints}">
            ${settings.showChoiceHints ? 'Aktif' : 'Mati'}
          </button>
        </div>
      </section>

      <!-- 4. DATA & SIMPANAN -->
      <section class="settings-group">
        <h3 class="settings-group-title">4. Data &amp; Simpanan</h3>
        <div class="settings-row">
          <div>
            <div class="settings-label">Auto-Save</div>
            <div class="settings-sub">Simpan otomatis tiap aksi &amp; pergantian tahun</div>
          </div>
          <button class="album-toggle-btn ${settings.autoSave ? 'is-on' : ''}" id="set-autosave-toggle" aria-pressed="${settings.autoSave}">
            ${settings.autoSave ? 'Aktif' : 'Mati'}
          </button>
        </div>

        <div class="settings-btn-grid">
          <button class="album-btn-sec" id="set-save-now">Simpan Manual</button>
          <button class="album-btn-sec" id="set-open-slots">Kelola 3 Slot</button>
          <button class="album-btn-sec" id="set-export-file">Ekspor Save (.json)</button>
          <button class="album-btn-sec" id="set-export-copy">Salin Teks Save</button>
        </div>

        <div class="settings-import-box">
          <div class="settings-label" style="margin-bottom:4px;">Impor Save ke Slot Aktif (${ctx.activeSlot.replace('gh_slot_', 'Slot ')})</div>
          <div class="settings-import-controls">
            <label class="album-btn-sec settings-file-lbl" for="set-import-file">Pilih File .json</label>
            <input type="file" id="set-import-file" accept=".json,application/json" style="display:none;" />
          </div>
          <textarea id="set-import-text" class="settings-textarea" rows="2" placeholder="Atau tempel teks JSON simpanan di sini...">${esc(modal._importDraft || '')}</textarea>
          <button class="album-btn-sec" id="set-import-btn" style="width:100%;margin-top:6px;">Impor ke Slot Aktif</button>
        </div>

        <div class="settings-danger-row">
          <button class="album-btn-sec" id="set-new-life">Mulai Hidup Baru</button>
          <button class="album-btn-danger" id="set-wipe-all">Hapus Semua Data</button>
        </div>
      </section>
    </div>
  `;

  const renderSlotsTab = () => `
    <div class="settings-stack">
      ${renderConfirmBanner(confirmPending)}
      <div class="prof-note-box is-good">
        Save lama otomatis masuk ke <strong>Slot 1</strong> dan tetap bisa dibuka kapan saja.
      </div>
      ${slots.map((sl) => {
        const isActive = sl.key === ctx.activeSlot;
        return `
          <div class="settings-slot-card ${isActive ? 'is-active' : ''}">
            <div class="settings-slot-info">
              <div class="settings-label">Slot ${sl.index}${isActive ? ' · Aktif' : ''}</div>
              <div class="settings-sub">${sl.data ? `${esc(sl.data.char.name)} · ${sl.data.char.age} th · ${rp(sl.data.finance?.cash || 0)}` : 'Slot kosong'}</div>
            </div>
            <div class="settings-slot-actions">
              <button class="album-btn-sm" data-slot-load="${sl.key}">${sl.data ? 'Buka' : 'Buat'}</button>
              ${!isActive && state ? `<button class="album-btn-sm" data-slot-copy="${sl.key}" title="Salin hidup aktif ke Slot ${sl.index}">Timpa</button>` : ''}
              ${sl.data ? `<button class="album-btn-danger-sm" data-slot-del="${sl.key}" aria-label="Hapus Slot ${sl.index}">Hapus</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}
      <button class="album-btn-primary" id="slot-new-here">Mulai Hidup Baru di Slot Aktif</button>
    </div>
  `;

  const renderCemeteryTab = () => `
    <div class="settings-stack">
      ${cem.length ? cem.map((c) => `
        <div class="settings-slot-card">
          <div class="settings-slot-info">
            <div class="settings-label">${esc(c.name)} · ${esc(c.ribbon || 'Arsip')}</div>
            <div class="settings-sub">${c.birthYear}–${c.deathYear} (${c.age} th) · ${esc(c.ijazah || '-')} · ${rp(c.netWorth || 0)}</div>
          </div>
        </div>
      `).join('') : '<div class="prof-empty">Belum ada riwayat karakter di pemakaman.</div>'}
    </div>
  `;

  const renderHelpTab = () => `
    <div class="settings-stack">
      <section class="settings-group">
        <h3 class="settings-group-title">Cara Bermain</h3>
        <ol class="help-steps">
          <li>Tekan tombol merah <strong>+1 Tahun</strong> di bawah untuk melangkah ke tahun berikutnya.</li>
          <li>Jawab 1–3 kejadian buku harian tiap tahun. Pilihanmu memengaruhi stat, uang, relasi, sifat, dan bisa memicu akibat beberapa tahun kemudian.</li>
          <li>Gunakan pembatas buku warna-warni (<strong>Sekolah/Karir, Aset, Relasi, Aktivitas</strong>) untuk menyusun jadwal, ikut les, menjaga relasi, dan meraih Rencana Masa Depan.</li>
          <li>Ketuk foto Polaroid di kiri atas kapan saja untuk membuka <strong>Profil Karakter</strong> lengkap.</li>
        </ol>
      </section>

      <section class="settings-group">
        <h3 class="settings-group-title">Arti Tiap Stat</h3>
        <div class="prof-kv-list">
          <div class="prof-kv"><span>Bahagia</span><strong>Suasana hati &amp; kepuasan hidup; rendah memicu jenuh.</strong></div>
          <div class="prof-kv"><span>Sehat</span><strong>Daya tahan tubuh &amp; harapan hidup; jaga dengan olahraga &amp; tidur cukup.</strong></div>
          <div class="prof-kv"><span>Cerdas</span><strong>Nalar belajar, nilai rapor, peluang beasiswa &amp; karier tinggi.</strong></div>
          <div class="prof-kv"><span>Penampilan</span><strong>Rasa percaya diri, pergaulan, dan daya tarik sosial.</strong></div>
          <div class="prof-kv"><span>Stres</span><strong>Beban mental (kebalikan stat lain: makin kecil makin baik).</strong></div>
          <div class="prof-kv"><span>Disiplin &amp; Integritas</span><strong>Membentuk sifat jangka panjang &amp; kepercayaan orang sekitar.</strong></div>
        </div>
      </section>

      <section class="settings-group">
        <h3 class="settings-group-title">Versi &amp; Kredit</h3>
        <div class="prof-kv-list">
          <div class="prof-kv"><span>Versi</span><strong>GARIS HIDUP · Album Kenangan v2.0</strong></div>
          <div class="prof-kv"><span>Konsep Visual</span><strong>Buku Tulis Bergaris, Foto Polaroid &amp; Coretan Pulpen</strong></div>
          <div class="prof-kv"><span>Audio</span><strong>Synthesizer Web Audio Lokal</strong></div>
          <div class="prof-kv"><span>Penyimpanan</span><strong>3 Slot Lokal + Ekspor/Impor JSON</strong></div>
        </div>
      </section>
    </div>
  `;

  const renderDevTab = () => {
    const isIronman = state?.meta?.mode === 'ironman';
    return `
      <div class="settings-stack">
        <div class="prof-note-box is-warn">${isIronman
          ? 'Alat pengujian cepat dinonaktifkan pada mode Realistis (Ironman).'
          : 'Alat pengujian cepat untuk mengecek ekonomi, usia, dan stat.'}</div>
        <button class="album-btn-sec" id="dev-cash" ${isIronman ? 'disabled' : ''}>+ Rp 100 Juta (Tes Ekonomi)</button>
        <button class="album-btn-sec" id="dev-age5" ${isIronman ? 'disabled' : ''}>Lompat +5 Tahun</button>
        <button class="album-btn-sec" id="dev-heal" ${isIronman ? 'disabled' : ''}>Pulihkan Semua Stat 100%</button>
        <button class="album-btn-sec" id="dev-export">Salin JSON State</button>
      </div>
    `;
  };

  root.innerHTML = `
    <div class="modal-backdrop" id="set-bd">
      <div class="modal-box album-modal-sheet settings-modal" data-sticky-applied="1">
        ${state ? renderModalStickyStatusHtml(state) : ''}
        <div class="modal-head album-modal-head">
          <div class="modal-title album-modal-title">Pengaturan &amp; Menu</div>
          <button class="album-btn-sm" id="m-close" aria-label="Tutup Menu">Tutup</button>
        </div>

        <div class="settings-tab-bar" role="tablist" aria-label="Kategori Menu">
          <button class="settings-tab-btn ${tab === 'settings' ? 'active' : ''}" data-mt="settings" role="tab">Pengaturan</button>
          <button class="settings-tab-btn ${tab === 'slots' ? 'active' : ''}" data-mt="slots" role="tab">3 Slot</button>
          <button class="settings-tab-btn ${tab === 'cem' ? 'active' : ''}" data-mt="cem" role="tab">Pemakaman (${cem.length})</button>
          <button class="settings-tab-btn ${tab === 'help' ? 'active' : ''}" data-mt="help" role="tab">Bantuan</button>
          <button class="settings-tab-btn ${tab === 'dev' ? 'active' : ''}" data-mt="dev" role="tab">Dev</button>
        </div>

        <div class="modal-scroll settings-scroll-body">
          ${tab === 'settings' ? renderSettingsTab()
            : tab === 'slots' ? renderSlotsTab()
            : tab === 'cem' ? renderCemeteryTab()
            : tab === 'help' ? renderHelpTab()
            : renderDevTab()}
        </div>
      </div>
    </div>
  `;

  root.querySelector('#m-close').addEventListener('click', closeTemp);
  root.querySelector('#set-bd').addEventListener('click', (e) => { if (e.target.id === 'set-bd') closeTemp(); });
  root.querySelectorAll('[data-mt]').forEach((b) => b.addEventListener('click', () => {
    modal._tab = b.dataset.mt;
    modal._confirm = null;
    playClick();
    rerender();
  }));

  // Handler Konfirmasi Wajib
  root.querySelector('#set-confirm-no')?.addEventListener('click', () => {
    modal._confirm = null;
    rerender();
  });
  root.querySelector('#set-confirm-yes')?.addEventListener('click', () => {
    const fn = modal._confirm?.onConfirm;
    modal._confirm = null;
    if (typeof fn === 'function') fn();
  });

  // 1. Suara
  root.querySelector('#set-sfx-toggle')?.addEventListener('click', () => {
    setAndApply({ sfxEnabled: !settings.sfxEnabled }, { playTestSfx: !settings.sfxEnabled });
  });
  root.querySelector('#set-sfx-vol')?.addEventListener('input', (e) => {
    const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    updateSettings({ sfxVolume: v });
    const lbl = root.querySelector('label[for="set-sfx-vol"]');
    if (lbl) lbl.textContent = `Volume Efek (${Math.round(v * 100)}%)`;
  });
  root.querySelector('#set-sfx-vol')?.addEventListener('change', () => {
    playClick();
  });
  root.querySelector('#set-mus-toggle')?.addEventListener('click', () => {
    setAndApply({ musicEnabled: !settings.musicEnabled }, { syncMusic: true, playTestSfx: true });
  });
  root.querySelector('#set-mus-vol')?.addEventListener('input', (e) => {
    const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
    updateSettings({ musicVolume: v });
    const lbl = root.querySelector('label[for="set-mus-vol"]');
    if (lbl) lbl.textContent = `Volume Musik (${Math.round(v * 100)}%)`;
    syncMusicPlayback();
  });

  // 2. Tampilan
  root.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => {
    setAndApply({ themeMode: b.dataset.setTheme }, { playTestSfx: true });
  }));
  root.querySelectorAll('[data-set-text]').forEach((b) => b.addEventListener('click', () => {
    setAndApply({ textSize: b.dataset.setText }, { playTestSfx: true });
  }));
  root.querySelector('#set-motion-toggle')?.addEventListener('click', () => {
    setAndApply({ reduceMotion: !settings.reduceMotion }, { playTestSfx: true });
  });

  // 3. Permainan
  root.querySelector('#set-confirm-age')?.addEventListener('click', () => {
    setAndApply({ confirmAgeUp: !settings.confirmAgeUp }, { playTestSfx: true });
  });
  root.querySelector('#set-hints-toggle')?.addEventListener('click', () => {
    setAndApply({ showChoiceHints: !settings.showChoiceHints }, { playTestSfx: true });
  });

  // 4. Data
  root.querySelector('#set-autosave-toggle')?.addEventListener('click', () => {
    setAndApply({ autoSave: !settings.autoSave }, { playTestSfx: true });
  });
  root.querySelector('#set-save-now')?.addEventListener('click', () => {
    ctx.save(true);
    playGood();
    ctx.toast(`Tersimpan ke ${ctx.activeSlot.replace('gh_slot_', 'Slot ')}!`);
  });
  root.querySelector('#set-open-slots')?.addEventListener('click', () => {
    modal._tab = 'slots';
    modal._confirm = null;
    rerender();
  });
  root.querySelector('#set-export-file')?.addEventListener('click', () => {
    if (!state) return;
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `garis-hidup-${(state.char?.name || 'save').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      playGood();
      ctx.toast('File simpanan JSON diunduh!');
    } catch {
      ctx.toast('Gagal mengunduh file simpanan.');
    }
  });
  root.querySelector('#set-export-copy')?.addEventListener('click', () => {
    if (!state) return;
    try {
      navigator.clipboard.writeText(JSON.stringify(state));
      playGood();
      ctx.toast('Teks JSON simpanan disalin!');
    } catch {
      ctx.toast('Clipboard diblokir browser. Gunakan Ekspor Save (.json).');
    }
  });

  const importTa = root.querySelector('#set-import-text');
  importTa?.addEventListener('input', () => {
    modal._importDraft = importTa.value;
  });

  const triggerImportConfirm = (rawText) => {
    const check = validateImportedSave(rawText);
    if (!check.ok) {
      ctx.toast(check.error);
      return;
    }
    const charName = check.data.char.name;
    const charAge = check.data.char.age ?? 0;
    modal._confirm = {
      title: 'Konfirmasi Impor Save',
      body: `Impor data "${charName} (${charAge} th)" akan menimpa isi ${ctx.activeSlot.replace('gh_slot_', 'Slot ')} saat ini. Lanjutkan?`,
      confirmLabel: 'Ya, Timpa & Impor',
      onConfirm: () => {
        const migrated = migrateState(check.data);
        saveSlot(ctx.activeSlot, migrated);
        ctx.state = migrated;
        ctx.screen = 'play';
        ctx.tab = 'journal';
        ctx.tempModal = null;
        playGood();
        ctx.toast(`Simpanan "${migrated.char.name}" berhasil dimuat!`);
        ctx.refresh();
      }
    };
    rerender();
  };

  root.querySelector('#set-import-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      modal._importDraft = txt;
      triggerImportConfirm(txt);
    };
    reader.readAsText(file);
  });

  root.querySelector('#set-import-btn')?.addEventListener('click', () => {
    triggerImportConfirm(importTa?.value || modal._importDraft || '');
  });

  const askStartNewLife = () => {
    modal._confirm = {
      title: 'Konfirmasi Mulai Hidup Baru',
      body: `Memulai hidup baru akan mengganti karakter aktif di ${ctx.activeSlot.replace('gh_slot_', 'Slot ')}. Pastikan kamu sudah menyimpan atau menyalin ke slot lain bila perlu.`,
      confirmLabel: 'Ya, Mulai Hidup Baru',
      onConfirm: () => {
        ctx.tempModal = null;
        ctx.openBirthScreen();
      }
    };
    rerender();
  };

  root.querySelector('#set-new-life')?.addEventListener('click', askStartNewLife);
  root.querySelector('#slot-new-here')?.addEventListener('click', askStartNewLife);

  root.querySelector('#set-wipe-all')?.addEventListener('click', () => {
    modal._confirm = {
      title: 'Hapus Semua Data Permainan?',
      body: 'Seluruh 3 slot kehidupan, arsip pemakaman, dan pengaturan akan dihapus permanen dari perangkat ini.',
      confirmLabel: 'Ya, Hapus Semua',
      onConfirm: () => {
        stopMusic();
        for (const k of SLOT_KEYS) deleteSlot(k);
        SafeStorage.remove(CEMETERY_KEY);
        SafeStorage.remove(THEME_KEY);
        SafeStorage.remove(SETTINGS_KEY);
        ctx.activeSlot = SLOT_KEYS[0];
        ctx.state = null;
        ctx.tempModal = null;
        if (ctx.applySettingsToApp) ctx.applySettingsToApp(loadSettings());
        ctx.toast('Seluruh data berhasil dihapus.');
        ctx.openBirthScreen();
      }
    };
    rerender();
  });

  // Tab 3 Slot
  root.querySelectorAll('[data-slot-load]').forEach((b) => b.addEventListener('click', () => {
    playClick();
    ctx.switchSlot(b.dataset.slotLoad);
  }));
  root.querySelectorAll('[data-slot-copy]').forEach((b) => b.addEventListener('click', () => {
    const targetKey = b.dataset.slotCopy;
    const targetIdx = SLOT_KEYS.indexOf(targetKey) + 1;
    const existing = slots.find((x) => x.key === targetKey)?.data;
    modal._confirm = {
      title: `Timpa Slot ${targetIdx}?`,
      body: existing
        ? `Slot ${targetIdx} saat ini berisi "${existing.char.name} (${existing.char.age} th)". Timpa dengan hidup aktif "${state?.char?.name || ''}"?`
        : `Salin hidup aktif "${state?.char?.name || ''}" ke Slot ${targetIdx}?`,
      confirmLabel: `Ya, Simpan ke Slot ${targetIdx}`,
      onConfirm: () => {
        if (!state) return;
        const clone = JSON.parse(JSON.stringify(state));
        saveSlot(targetKey, clone);
        playGood();
        ctx.toast(`Tersalin ke Slot ${targetIdx}!`);
        rerender();
      }
    };
    rerender();
  }));
  root.querySelectorAll('[data-slot-del]').forEach((b) => b.addEventListener('click', () => {
    const targetKey = b.dataset.slotDel;
    const targetIdx = SLOT_KEYS.indexOf(targetKey) + 1;
    const existing = slots.find((x) => x.key === targetKey)?.data;
    modal._confirm = {
      title: `Hapus Slot ${targetIdx}?`,
      body: `Data "${existing?.char?.name || 'Slot ini'}" akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmLabel: `Ya, Hapus Slot ${targetIdx}`,
      onConfirm: () => {
        deleteSlot(targetKey);
        ctx.toast(`Slot ${targetIdx} dihapus.`);
        if (targetKey === ctx.activeSlot) {
          ctx.state = null;
          ctx.tempModal = null;
          ctx.openBirthScreen();
        } else {
          rerender();
        }
      }
    };
    rerender();
  }));

  // Tab Dev (diblokir di mode Realistis/Ironman)
  const finishDev = () => {
    ctx.tempModal = null;
    ctx.modalStack = [];
    ctx.refresh();
  };
  root.querySelector('#dev-cash')?.addEventListener('click', () => {
    if (!state || state.meta?.mode === 'ironman') return;
    addIncome(state, 'Lainnya', 'Dev Console (+Rp 100 jt)', 100000000);
    ctx.save(true);
    ctx.toast('+Rp 100 jt');
    finishDev();
  });
  root.querySelector('#dev-age5')?.addEventListener('click', () => {
    if (!state || state.meta?.mode === 'ironman') return;
    const criticalTypes = new Set(['edu_transition', 'edu_quiz', 'ktp_mandatory', 'living_choice', 'tuition_arrears', 'abroad_grad_decision', 'death_summary']);
    for (let i = 0; i < 5; i++) {
      state.modalQueue = [];
      ctx.stepTurn();
      if (!state.char.alive || (state.modalQueue || []).some((m) => criticalTypes.has(m?.type))) {
        break;
      }
    }
    finishDev();
  });
  root.querySelector('#dev-heal')?.addEventListener('click', () => {
    if (!state || state.meta?.mode === 'ironman') return;
    state.char.stats = { kebahagiaan: 100, kesehatan: 100, kecerdasan: 100, penampilan: 100 };
    state.char.hidden.stres = 0;
    state.char.illnesses = [];
    ctx.save(true);
    ctx.toast('Stat 100%!');
    finishDev();
  });
  root.querySelector('#dev-export')?.addEventListener('click', () => {
    try {
      navigator.clipboard.writeText(JSON.stringify(state));
      ctx.toast('JSON disalin!');
    } catch {
      ctx.toast('Gagal salin otomatis.');
    }
  });
}

import { CITIES, RELIGIONS, STRATA, getCity, rp } from '../../data/eras.js?v=v13';
import { pickRandomName, SKIN_TONES, HAIR_COLORS } from '../../data/names.js?v=v13';
import { pickBirthQuiz, evaluateBirthQuiz } from '../../data/birth-quiz-data.js?v=v13';
import { SeededRNG } from '../../engine/rng.js?v=v13';
import { getIqProfile, DEFAULT_IQ_MIN, DEFAULT_IQ_MAX } from '../../engine/quiz-assist.js?v=v13';
import { drawPixelAvatar } from '../pixel-avatar.js?v=v13';
import { pxIcon } from '../pixel-icons.js?v=v13';

function renderCityCardHtml(city) {
  if (!city) return '';
  const pros = Array.isArray(city.pros) ? city.pros : [];
  const cons = Array.isArray(city.cons) ? city.cons : [];
  const costLabel = city.costIdx >= 1.15 ? 'Biaya Tinggi' : city.costIdx >= 0.95 ? 'Biaya Sedang' : 'Biaya Hemat';
  return `
    <div class="city-card-head">
      <div class="city-card-title">${city.name}</div>
      <div class="city-card-meta">${city.region} · UMK ${rp(city.umk)} · ${costLabel}</div>
    </div>
    ${city.summary ? `<div class="city-card-summary">${city.summary}</div>` : ''}
    <div class="city-card-cols">
      <div>
        <div class="city-col-label good">Kelebihan (+)</div>
        <ul class="city-perk-list">
          ${pros.map((p) => `<li>${p}</li>`).join('')}
        </ul>
      </div>
      <div>
        <div class="city-col-label warn">Kekurangan (−)</div>
        <ul class="city-perk-list">
          ${cons.map((c) => `<li>${c}</li>`).join('')}
        </ul>
      </div>
    </div>`;
}

export function renderBirthScreen(container, draft, onStart, onCancel) {
  const rng = new SeededRNG(Date.now());
  if (!draft.cityId) draft.cityId = CITIES[0]?.id || 'jakarta';
  if (!draft.name) draft.name = pickRandomName(rng, draft.gender, draft.birthYear, { cityId: draft.cityId, religion: draft.religion || undefined });

  if (draft._quiz) {
    const qz = draft._quiz;
    if (qz.done) {
      const res = qz.result;
      const iqProf = getIqProfile(res.iq);
      container.innerHTML = `
        <div class="top-bar">
          <div class="pixel-title" style="font-size:14px;">Hasil Tes Awal</div>
          <button class="btn-sec" id="q-back">Ubah Data</button>
        </div>
        <div class="birth-wrap">
          <div class="panel-card" style="text-align:center;padding:18px 14px;">
            <div style="font-size:12px;font-weight:700;color:var(--accent);letter-spacing:.04em;margin-bottom:6px;">${iqProf.label}</div>
            <div style="font-size:32px;font-weight:800;color:var(--mint);font-family:var(--font-mono);">IQ ${res.iq}</div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-top:6px;line-height:1.5;">
              Skor nalar: ${qz.iqCorrect}/5 benar · Kecerdasan awal: ${res.smarts}
            </div>
            <div style="font-size:12.5px;color:var(--text-main);margin-top:10px;padding-top:10px;border-top:1px solid var(--border);line-height:1.5;">
              ${iqProf.summary}
            </div>
          </div>
          <div class="panel-card" style="font-size:13px;line-height:1.5;">
            <strong>Bakat masih tersimpan</strong><br/>
            Potensi bakat yang terbentuk dari tes insting akan terbuka seiring sekolah, les, dan kegiatanmu nanti.
          </div>
          <button class="btn-primary" id="q-launch">Mulai Hidup sebagai ${draft.name}</button>
        </div>`;
      container.querySelector('#q-back').addEventListener('click', () => { draft._quiz = null; renderBirthScreen(container, draft, onStart, onCancel); });
      container.querySelector('#q-launch').addEventListener('click', () => {
        const finalCfg = { ...draft, quizResult: res };
        draft._quiz = null;
        onStart(finalCfg);
      });
      return;
    }

    const cur = qz.items[qz.idx];
    const isIq = cur.kind === 'iq';
    container.innerHTML = `
      <div class="top-bar">
        <div class="pixel-title" style="font-size:13px;">${isIq ? 'Tes Nalar' : 'Tes Insting'}</div>
        <span class="meta-inline">${qz.idx + 1} / ${qz.items.length}</span>
      </div>
      <div class="birth-wrap">
        <div class="panel-card" style="font-size:14px;font-weight:700;margin-bottom:12px;line-height:1.5;">${cur.q}</div>
        <div class="choice-stack">
          ${isIq
            ? cur.opts.map((o, i) => `<button class="choice-btn" data-qa="${i}">${o}</button>`).join('')
            : cur.opts.map((o, i) => `<button class="choice-btn" data-qa="${i}">${o.text}</button>`).join('')
          }
        </div>
        <div style="margin-top:14px;text-align:center;">
          <button class="btn-sec" id="q-cancel">Batal &amp; Kembali</button>
        </div>
      </div>`;
    container.querySelector('#q-cancel').addEventListener('click', () => { draft._quiz = null; renderBirthScreen(container, draft, onStart, onCancel); });
    container.querySelectorAll('[data-qa]').forEach((b) => b.addEventListener('click', () => {
      const pick = Number(b.dataset.qa);
      if (isIq) {
        if (pick === cur.a) qz.iqCorrect += 1;
      } else {
        const bonus = cur.opts[pick]?.bonus || {};
        for (const [k, v] of Object.entries(bonus)) {
          qz.talentBonus[k] = (qz.talentBonus[k] || 0) + v;
        }
      }
      qz.idx += 1;
      if (qz.idx >= qz.items.length) {
        qz.done = true;
        qz.result = evaluateBirthQuiz(new SeededRNG(Date.now()), qz.iqCorrect, qz.talentBonus);
      }
      renderBirthScreen(container, draft, onStart, onCancel);
    }));
    return;
  }

  const selectedCity = getCity(draft.cityId);

  container.innerHTML = `
    <div class="top-bar">
      <div class="pixel-title" style="font-size:14px;">Catatan Kelahiran</div>
      ${onCancel ? `<button class="btn-sec" id="b-cancel">Kembali</button>` : ''}
    </div>
    <div class="birth-wrap">
      <div class="birth-card-inner">
        <div class="panel-card" style="display:flex;gap:12px;align-items:center;">
          <div class="avatar-frame lg"><canvas id="birth-av"></canvas></div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:14px;">Penampilan Awal</div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">Warna kulit &amp; rambut bayi</div>
            <div class="swatch-row" style="margin-top:6px;">
              ${SKIN_TONES.map((s) => `<button class="swatch ${draft.avatar.skin === s.id ? 'active' : ''}" style="background:${s.base}" data-bskin="${s.id}" aria-label="Kulit ${s.id}"></button>`).join('')}
            </div>
            <div class="swatch-row" style="margin-top:6px;">
              ${HAIR_COLORS.slice(0, 4).map((h) => `<button class="swatch ${draft.avatar.hairColor === h.id ? 'active' : ''}" style="background:${h.c}" data-bhc="${h.id}" aria-label="Rambut ${h.id}"></button>`).join('')}
            </div>
          </div>
        </div>

        <div class="form-row">
          <label class="form-label" for="b-name">Nama Bayi</label>
          <div class="input-group">
            <input class="text-input" id="b-name" value="${draft.name}" placeholder="Ketik nama bayi..." />
            <button class="btn-sec" id="b-rand-name">${pxIcon('dice', 14)} Acak</button>
          </div>
        </div>

        <div class="form-row">
          <label class="form-label">Jenis Kelamin</label>
          <div class="seg-row">
            <button class="seg-btn ${draft.gender === 'L' ? 'active' : ''}" data-bg="L">Laki-laki</button>
            <button class="seg-btn ${draft.gender === 'P' ? 'active' : ''}" data-bg="P">Perempuan</button>
          </div>
        </div>

        <div class="kv-grid" style="margin-bottom:8px;">
          <div>
            <label class="form-label" for="b-year">Tahun Lahir (1970–2015)</label>
            <input class="text-input" id="b-year" type="number" min="1970" max="2015" value="${draft.birthYear}" />
          </div>
          <div>
            <label class="form-label" for="b-city">Kota / Desa Lahir</label>
            <select class="select-input" id="b-city">
              ${CITIES.map((c) => `<option value="${c.id}" ${c.id === draft.cityId ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="city-card" id="b-city-card">${renderCityCardHtml(selectedCity)}</div>

        <div class="kv-grid" style="margin-bottom:10px;">
          <div>
            <label class="form-label" for="b-strata">Strata Ekonomi</label>
            <select class="select-input" id="b-strata">
              <option value="">Acak</option>
              ${STRATA.map((s) => `<option value="${s.id}" ${s.id === draft.strata ? 'selected' : ''}>${s.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label" for="b-rel">Agama Keluarga</label>
            <select class="select-input" id="b-rel">
              <option value="">Acak</option>
              ${RELIGIONS.map((r) => `<option value="${r}" ${r === draft.religion ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="kv-grid" style="margin-bottom:12px;">
          <div>
            <label class="form-label" for="b-mode">Mode Main</label>
            <select class="select-input" id="b-mode">
              <option value="santai" ${draft.mode === 'santai' ? 'selected' : ''}>Santai (3× Putar Waktu)</option>
              <option value="ironman" ${draft.mode === 'ironman' ? 'selected' : ''}>Realistis (Tanpa Ulang)</option>
            </select>
          </div>
          <div>
            <label class="form-label" for="b-ori">Orientasi</label>
            <select class="select-input" id="b-ori">
              <option value="alami" ${draft.orientation === 'alami' ? 'selected' : ''}>Alami (Pubertas)</option>
              <option value="Heteroseksual" ${draft.orientation === 'Heteroseksual' ? 'selected' : ''}>Heteroseksual</option>
              <option value="Gay/Lesbian" ${draft.orientation === 'Gay/Lesbian' ? 'selected' : ''}>Gay / Lesbian</option>
              <option value="Biseksual" ${draft.orientation === 'Biseksual' ? 'selected' : ''}>Biseksual</option>
            </select>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="btn-sec" id="b-quiz" style="width:100%;border-color:var(--accent);color:var(--accent);">${pxIcon('brain', 15)} Tes IQ &amp; Bakat Awal</button>
          <div class="seg-row">
            <button class="btn-sec" id="b-rand-all">${pxIcon('dice', 14)} Acak Semua</button>
            <button class="btn-primary" id="b-start">Mulai Langsung</button>
          </div>
          <div class="birth-iq-note">
            Tanpa tes awal, IQ dimulai pada kisaran standar ${DEFAULT_IQ_MIN}–${DEFAULT_IQ_MAX}. Jika IQ tinggi dari hasil tes, ujian memberi waktu ekstra dan petunjuk logika singkat.
          </div>
        </div>
      </div>
    </div>`;

  drawPixelAvatar(container.querySelector('#birth-av'), { age: 0, gender: draft.gender, avatar: draft.avatar });

  const syncInputs = () => {
    draft.name = container.querySelector('#b-name').value;
    draft.birthYear = Number(container.querySelector('#b-year').value) || 2000;
    draft.cityId = container.querySelector('#b-city').value;
    draft.strata = container.querySelector('#b-strata').value;
    draft.religion = container.querySelector('#b-rel').value;
    draft.mode = container.querySelector('#b-mode').value;
    draft.orientation = container.querySelector('#b-ori').value;
  };

  container.querySelector('#b-city').addEventListener('change', (e) => {
    draft.cityId = e.target.value;
    const card = container.querySelector('#b-city-card');
    if (card) card.innerHTML = renderCityCardHtml(getCity(draft.cityId));
  });

  container.querySelector('#b-cancel')?.addEventListener('click', onCancel);
  container.querySelector('#b-rand-name').addEventListener('click', () => {
    syncInputs();
    draft.name = pickRandomName(new SeededRNG(Date.now() + Math.random() * 9999), draft.gender, draft.birthYear, { cityId: draft.cityId, religion: draft.religion || undefined });
    renderBirthScreen(container, draft, onStart, onCancel);
  });
  container.querySelectorAll('[data-bg]').forEach((b) => b.addEventListener('click', () => {
    syncInputs(); draft.gender = b.dataset.bg; renderBirthScreen(container, draft, onStart, onCancel);
  }));
  container.querySelectorAll('[data-bskin]').forEach((b) => b.addEventListener('click', () => {
    syncInputs(); draft.avatar.skin = b.dataset.bskin; renderBirthScreen(container, draft, onStart, onCancel);
  }));
  container.querySelectorAll('[data-bhc]').forEach((b) => b.addEventListener('click', () => {
    syncInputs(); draft.avatar.hairColor = b.dataset.bhc; renderBirthScreen(container, draft, onStart, onCancel);
  }));
  container.querySelector('#b-rand-all').addEventListener('click', () => {
    const r = new SeededRNG(Date.now() + Math.random() * 99999);
    draft.gender = r.chance(0.5) ? 'L' : 'P';
    draft.birthYear = r.int(1975, 2012);
    draft.cityId = r.pick(CITIES).id;
    draft.name = pickRandomName(r, draft.gender, draft.birthYear, { cityId: draft.cityId });
    draft.strata = ''; draft.religion = '';
    draft.avatar.skin = r.pick(SKIN_TONES).id;
    draft.avatar.hairColor = r.pick(HAIR_COLORS.slice(0, 3)).id;
    renderBirthScreen(container, draft, onStart, onCancel);
  });
  container.querySelector('#b-quiz').addEventListener('click', () => {
    syncInputs();
    const r = new SeededRNG(Date.now() + Math.random() * 9999);
    draft._quiz = { items: pickBirthQuiz(r), idx: 0, iqCorrect: 0, talentBonus: {}, done: false, result: null };
    renderBirthScreen(container, draft, onStart, onCancel);
  });
  container.querySelector('#b-start').addEventListener('click', () => {
    syncInputs();
    onStart({ ...draft });
  });
}

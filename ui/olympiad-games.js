import { pxIcon, iconFor } from './pixel-icons.js?v=v13';
import {
  OLYMPIAD_STAGES, OLYMPIAD_LIST, ROBOT_PUZZLES, ECO_NEWS_POOL, DEBATE_MOTIONS
} from '../data/olympiad-data.js?v=v13';
import { rp } from '../data/eras.js?v=v13';
import { getRng, clamp } from '../engine/rng.js?v=v13';
import { snapshotMetrics } from '../engine/rules.js?v=v13';
import { actionStartOlympiad, resolveOlympiadStage } from '../engine/education-engine.js?v=v13';

let activeTimerId = null;
let activeRafId = null;

export function stopOlympiadLoops() {
  if (activeTimerId) { clearInterval(activeTimerId); activeTimerId = null; }
  if (activeRafId) { cancelAnimationFrame(activeRafId); activeRafId = null; }
}

function playGamelanTone(freq = 392) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ac = new AudioCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.14, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.3);
  } catch {}
}

export function renderOlympiadModal(root, state, modal, ctx) {
  stopOlympiadLoops();

  // ===== RESULT MODAL =====
  if (modal.type === 'olympiad_result') {
    const medalIco = modal.medal === 'Emas' ? pxIcon('medal', 34) : modal.medal === 'Perak' ? pxIcon('medal_silver', 34) : modal.medal === 'Perunggu' ? pxIcon('medal_bronze', 34) : modal.won ? pxIcon('shield', 34) : pxIcon('scroll', 34);
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card result-card">
          <div style="font-size:34px;margin-bottom:4px;">${medalIco}</div>
          <div style="font-family:var(--font-pixel);font-size:13px;color:${modal.won ? 'var(--mint)' : 'var(--amber)'};margin-bottom:4px;">${modal.resultLabel}</div>
          <div style="font-size:12px;color:var(--accent);font-weight:700;margin-bottom:8px;">${modal.compName} · Jenjang ${modal.stageName}</div>
          <div style="font-size:13px;color:var(--text-main);line-height:1.5;margin-bottom:14px;">${modal.body}</div>
          <div class="choice-stack">
            ${modal.canAdvance && modal.nextStageName ? `<button class="btn-primary" id="oly-next">Lanjut ke Jenjang ${modal.nextStageName} →</button>` : ''}
            <button class="${modal.canAdvance ? 'btn-sec' : 'btn-primary'}" id="oly-done" style="width:100%;">${modal.canAdvance ? 'Cukup Sampai Sini' : 'OK'}</button>
          </div>
        </div>
      </div>`;
    root.querySelector('#oly-next')?.addEventListener('click', () => {
      ctx.tempModal = null;
      const nxt = actionStartOlympiad(state, modal.compId, modal.stageIdx + 1);
      ctx.showActionOutcome(nxt);
    });
    root.querySelector('#oly-done').addEventListener('click', () => {
      ctx.tempModal = null;
      ctx.save();
      ctx.refresh();
    });
    return true;
  }

  if (modal.type !== 'olympiad_game') return false;

  const comp = OLYMPIAD_LIST.find((c) => c.id === modal.compId) || OLYMPIAD_LIST[0];
  const stageIdx = modal.stageIdx || 0;
  const stage = OLYMPIAD_STAGES[stageIdx] || OLYMPIAD_STAGES[0];
  const diff = stage.difficulty; // 1..5
  const snap = modal._snap || (modal._snap = snapshotMetrics(state));

  const finishGame = (perfScore) => {
    stopOlympiadLoops();
    ctx.tempModal = null;
    const res = resolveOlympiadStage(state, comp.id, stageIdx, clamp(perfScore, 0, 100));
    ctx.showActionOutcome(res, snap);
  };

  // =========================================================================
  // 1. OSN MATEMATIKA — Hitung Cepat & Pola Angka dengan Timer
  // =========================================================================
  if (comp.game === 'math_timer') {
    if (!modal._init) {
      modal._init = true;
      const rng = getRng(state);
      const qCount = 4 + Math.min(2, Math.floor(diff / 2)); // 4..6 questions
      const totalSec = Math.max(18, 36 - diff * 3); // 33s down to 21s
      modal._timeLeft = totalSec;
      modal._idx = 0;
      modal._ok = 0;
      modal._qs = [];
      for (let i = 0; i < qCount; i++) {
        if (i % 2 === 0) {
          // Mental math scaled by difficulty
          const a = rng.int(4 * diff, 12 * diff + 8);
          const b = rng.int(3 * diff, 8 * diff + 5);
          const op = diff >= 3 ? rng.pick(['+', '−', '×']) : rng.pick(['+', '−', '×']);
          const ma = op === '×' ? rng.int(3 + diff, 8 + diff * 2) : a;
          const mb = op === '×' ? rng.int(2 + diff, 6 + diff) : b;
          const ans = op === '+' ? ma + mb : op === '−' ? ma - mb : ma * mb;
          const set = new Set([ans]);
          while (set.size < 4) set.add(ans + rng.pick([-10, -5, -3, -2, -1, 1, 2, 3, 5, 10]));
          const opts = [...set].sort(() => rng.next() - 0.5);
          modal._qs.push({ q: `Hitung cepat: ${ma} ${op} ${mb} = ?`, opts, a: opts.indexOf(ans) });
        } else {
          // Number pattern
          const start = rng.int(2, 6 + diff * 2);
          const step = rng.int(2, 4 + diff * 2);
          let seq, ans;
          if (diff >= 3 && rng.chance(0.5)) {
            const inc = rng.int(1, 3);
            seq = [start, start + step, start + step * 2 + inc, start + step * 3 + inc * 3];
            ans = start + step * 4 + inc * 6;
          } else {
            seq = [start, start + step, start + step * 2, start + step * 3];
            ans = start + step * 4;
          }
          const set = new Set([ans]);
          while (set.size < 4) set.add(ans + rng.pick([-6, -4, -2, -1, 1, 2, 4, 6]));
          const opts = [...set].sort(() => rng.next() - 0.5);
          modal._qs.push({ q: `Lanjutkan pola: ${seq.join(', ')}, ...`, opts, a: opts.indexOf(ans) });
        }
      }
    }

    const q = modal._qs[modal._idx];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <span class="tag-pill red" id="oly-timer">⏱ ${modal._timeLeft}s</span>
            <span class="bl-ribbon-title">OSN MATEMATIKA · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill">${modal._idx + 1}/${modal._qs.length}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:16px;font-weight:800;color:var(--accent);margin:10px 0 14px;">${q.q}</div>
            <div class="kv-grid">
              ${q.opts.map((o, i) => `<button class="choice-btn" style="text-align:center;font-size:15px;" data-mq="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;

    activeTimerId = setInterval(() => {
      modal._timeLeft -= 1;
      const el = root.querySelector('#oly-timer');
      if (el) el.textContent = `⏱ ${modal._timeLeft}s`;
      if (modal._timeLeft <= 0) {
        finishGame(Math.round((modal._ok / modal._qs.length) * 100));
      }
    }, 1000);

    root.querySelectorAll('[data-mq]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.mq) === q.a) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= modal._qs.length) {
        const timeBonus = Math.min(10, Math.floor(modal._timeLeft / 3));
        finishGame(Math.round((modal._ok / modal._qs.length) * 95) + (modal._ok === modal._qs.length ? timeBonus : 0));
      } else {
        renderOlympiadModal(root, state, modal, ctx);
      }
    }));
    return true;
  }

  // =========================================================================
  // 2. OSN FISIKA — Tembak Target (Atur Sudut & Tenaga Lintasan Parabola)
  // =========================================================================
  if (comp.game === 'physics_cannon') {
    if (!modal._init) {
      modal._init = true;
      const rng = getRng(state);
      modal._targetX = rng.int(170, 295);
      modal._targetR = Math.max(11, 24 - diff * 2.5);
      modal._wind = diff >= 2 ? rng.int(-diff * 3, diff * 3) : 0;
      modal._angle = 45;
      modal._power = 65;
      modal._shotsLeft = 3;
      modal._bestScore = 0;
      modal._lastPath = [];
      modal._msg = 'Atur sudut & tenaga, lalu tekan TEMBAK!';
    }

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span class="tag-pill amber">Sisa ${modal._shotsLeft} Tembakan</span>
            <span class="bl-ribbon-title">OSN FISIKA · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill cyan">Angin ${modal._wind > 0 ? '+' : ''}${modal._wind}</span>
          </div>
          <div class="bl-body">
            <canvas id="fis-cv" width="340" height="160" style="width:100%;height:150px;background:#080F1D;border:1.5px solid var(--border);border-radius:8px;display:block;margin-bottom:8px;"></canvas>
            <div style="font-size:12px;color:var(--amber);font-weight:700;margin-bottom:8px;">${modal._msg}</div>
            <div class="form-row" style="text-align:left;margin-bottom:6px;">
              <label class="form-label">Sudut Peluncuran: <strong id="ang-v">${modal._angle}°</strong></label>
              <input type="range" id="fis-ang" min="15" max="75" value="${modal._angle}" style="width:100%;" />
            </div>
            <div class="form-row" style="text-align:left;margin-bottom:10px;">
              <label class="form-label">Tenaga Dorong: <strong id="pow-v">${modal._power}%</strong></label>
              <input type="range" id="fis-pow" min="25" max="100" value="${modal._power}" style="width:100%;" />
            </div>
            <button class="btn-primary" id="fis-fire">${pxIcon('target', 15)} TEMBAK TARGET</button>
          </div>
        </div>
      </div>`;

    const cv = root.querySelector('#fis-cv');
    const drawScene = () => {
      const c = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      c.clearRect(0, 0, W, H);
      // Ground
      c.fillStyle = '#332E26'; c.fillRect(0, H - 18, W, 18);
      // Target zone
      c.fillStyle = '#A12E2E';
      c.fillRect(modal._targetX - modal._targetR, H - 22, modal._targetR * 2, 8);
      c.fillStyle = '#D4A537';
      c.fillRect(modal._targetX - 4, H - 24, 8, 10);
      // Cannon
      const rad = (modal._angle * Math.PI) / 180;
      c.strokeStyle = '#2C4F6E'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(26, H - 18); c.lineTo(26 + Math.cos(rad) * 26, H - 18 - Math.sin(rad) * 26); c.stroke();
      c.fillStyle = '#2D6F51'; c.fillRect(16, H - 24, 18, 10);
      // Last trajectory
      if (modal._lastPath.length > 1) {
        c.strokeStyle = '#FFB84D'; c.lineWidth = 2; c.setLineDash([4, 3]);
        c.beginPath();
        modal._lastPath.forEach(([x, y], i) => { if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
        c.stroke(); c.setLineDash([]);
      }
    };
    drawScene();

    root.querySelector('#fis-ang').addEventListener('input', (e) => {
      modal._angle = Number(e.target.value);
      root.querySelector('#ang-v').textContent = `${modal._angle}°`;
      drawScene();
    });
    root.querySelector('#fis-pow').addEventListener('input', (e) => {
      modal._power = Number(e.target.value);
      root.querySelector('#pow-v').textContent = `${modal._power}%`;
      drawScene();
    });
    root.querySelector('#fis-fire').addEventListener('click', () => {
      const rad = (modal._angle * Math.PI) / 180;
      const v0 = 26 + modal._power * 0.56;
      const g = 9.8;
      const windAx = modal._wind * 0.14;
      const H = cv.height;
      const path = [];
      let landX = 26;
      for (let t = 0; t <= 16; t += 0.12) {
        const x = 26 + v0 * Math.cos(rad) * t + 0.5 * windAx * t * t;
        const y = (H - 18) - (v0 * Math.sin(rad) * t - 0.5 * g * t * t);
        path.push([x, Math.min(H - 18, y)]);
        if (t > 0.2 && y >= H - 18) { landX = x; break; }
      }
      modal._lastPath = path;
      modal._shotsLeft -= 1;
      const dist = Math.abs(landX - modal._targetX);
      let shotScore = 0;
      if (dist <= 6) shotScore = 100;
      else if (dist <= modal._targetR) shotScore = 82;
      else if (dist <= modal._targetR * 1.9) shotScore = 58;
      else shotScore = Math.max(0, Math.round(45 - dist * 0.35));
      modal._bestScore = Math.max(modal._bestScore, shotScore);

      if (shotScore >= 82 || modal._shotsLeft <= 0) {
        finishGame(modal._bestScore);
        return;
      }
      modal._msg = landX < modal._targetX ? `Jatuh terlalu pendek (${Math.round(dist)}px)! Tambah tenaga/sudut.` : `Kelewatan (${Math.round(dist)}px)! Kurangi tenaga.`;
      renderOlympiadModal(root, state, modal, ctx);
    });
    return true;
  }

  // =========================================================================
  // 3. OSN INFORMATIKA — Susun Perintah Robot ke Tujuan
  // =========================================================================
  if (comp.game === 'robot_code') {
    const puz = ROBOT_PUZZLES[Math.min(ROBOT_PUZZLES.length - 1, stageIdx)];
    if (!modal._init) {
      modal._init = true;
      modal._cmds = [];
      modal._tries = 2;
      modal._msg = `Susun maks ${puz.maxSteps} perintah untuk mengantar Robot ke Finis.`;
    }
    const wallSet = new Set(puz.walls.map(([x, y]) => `${x},${y}`));
    const symMap = { U: '↑', D: '↓', L: '←', R: '→' };

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span class="tag-pill amber">Coba: ${modal._tries}</span>
            <span class="bl-ribbon-title">OSN INFORMATIKA · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill cyan">${modal._cmds.length}/${puz.maxSteps}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">${modal._msg}</div>
            <div class="robot-grid" style="grid-template-columns:repeat(${puz.size},1fr);">
              ${Array.from({ length: puz.size * puz.size }).map((_, idx) => {
                const x = idx % puz.size;
                const y = Math.floor(idx / puz.size);
                const isStart = x === puz.start[0] && y === puz.start[1];
                const isGoal = x === puz.goal[0] && y === puz.goal[1];
                const isWall = wallSet.has(`${x},${y}`);
                return `<div class="rob-cell ${isWall ? 'wall' : isGoal ? 'goal' : isStart ? 'start' : ''}">${isStart ? pxIcon('robot', 18) : isGoal ? pxIcon('finish', 18) : isWall ? pxIcon('wall', 18) : ''}</div>`;
              }).join('')}
            </div>
            <div class="panel-card" style="min-height:36px;font-family:var(--font-mono);font-size:15px;letter-spacing:3px;margin:8px 0;">
              ${modal._cmds.length ? modal._cmds.map((c) => symMap[c]).join(' ') : '<span style="font-size:11.5px;letter-spacing:0;color:var(--text-dim);">Belum ada perintah...</span>'}
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
              <button class="btn-sec" data-rc="U">↑ Atas</button>
              <button class="btn-sec" data-rc="D">↓ Bawah</button>
              <button class="btn-sec" data-rc="L">← Kiri</button>
              <button class="btn-sec" data-rc="R">→ Kanan</button>
            </div>
            <div class="seg-row">
              <button class="btn-sec" id="rob-pop">⌫ Hapus</button>
              <button class="btn-sec" id="rob-clr">Reset</button>
              <button class="btn-primary" id="rob-run">▶ JALANKAN</button>
            </div>
          </div>
        </div>
      </div>`;

    root.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
      if (modal._cmds.length >= puz.maxSteps) return;
      modal._cmds.push(b.dataset.rc);
      renderOlympiadModal(root, state, modal, ctx);
    }));
    root.querySelector('#rob-pop').addEventListener('click', () => { modal._cmds.pop(); renderOlympiadModal(root, state, modal, ctx); });
    root.querySelector('#rob-clr').addEventListener('click', () => { modal._cmds = []; renderOlympiadModal(root, state, modal, ctx); });
    root.querySelector('#rob-run').addEventListener('click', () => {
      let [x, y] = puz.start;
      let crashed = false;
      let reached = false;
      for (const cmd of modal._cmds) {
        if (cmd === 'U') y -= 1;
        else if (cmd === 'D') y += 1;
        else if (cmd === 'L') x -= 1;
        else if (cmd === 'R') x += 1;
        if (x < 0 || y < 0 || x >= puz.size || y >= puz.size || wallSet.has(`${x},${y}`)) {
          crashed = true; break;
        }
        if (x === puz.goal[0] && y === puz.goal[1]) {
          reached = true; break;
        }
      }
      if (reached) {
        const effScore = modal._cmds.length <= puz.maxSteps - 2 ? 96 : 78;
        finishGame(effScore);
        return;
      }
      modal._tries -= 1;
      if (modal._tries <= 0) {
        const dist = Math.abs(x - puz.goal[0]) + Math.abs(y - puz.goal[1]);
        finishGame(crashed ? 25 : Math.max(20, 62 - dist * 12));
        return;
      }
      modal._msg = crashed ? 'Robot menabrak tembok/batas! Perbaiki urutan perintah (1 kesempatan lagi).' : 'Robot belum sampai garis finis! Perbaiki perintahmu (1 kesempatan lagi).';
      renderOlympiadModal(root, state, modal, ctx);
    });
    return true;
  }

  // =========================================================================
  // 4. OSN EKONOMI — Jual Beli Berdasarkan Berita Harga (5 Ronde)
  // =========================================================================
  if (comp.game === 'eco_trade') {
    if (!modal._init) {
      modal._init = true;
      const rng = getRng(state);
      modal._round = 0;
      modal._maxRounds = 5;
      modal._cash = 1000000;
      modal._units = 0;
      modal._price = 100000;
      modal._target = 1000000 + diff * 220000;
      const pool = [...ECO_NEWS_POOL];
      modal._news = [];
      while (modal._news.length < 5 && pool.length) {
        modal._news.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
      }
    }
    const curNews = modal._news[modal._round];
    const totalWealth = modal._cash + modal._units * modal._price;

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon amber">
            <span class="tag-pill">Ronde ${modal._round + 1}/5</span>
            <span class="bl-ribbon-title">OSN EKONOMI · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill mint">Target ${rp(modal._target)}</span>
          </div>
          <div class="bl-body">
            <div class="kv-grid" style="margin-bottom:8px;">
              <div class="kv-box"><div class="kv-k">Modal Kas / Barang</div><div class="kv-v">${rp(modal._cash)} / ${modal._units} unit</div></div>
              <div class="kv-box"><div class="kv-k">Harga Saat Ini</div><div class="kv-v" style="color:var(--accent);">${rp(modal._price)}/unit</div></div>
            </div>
            <div class="panel-card" style="text-align:left;border-color:var(--amber);margin-bottom:10px;">
              <div style="font-size:10.5px;font-weight:800;color:var(--amber);">BERITA PASAR RONDE INI:</div>
              <div style="font-size:13px;margin-top:3px;">"${curNews.headline}"</div>
            </div>
            <div class="choice-stack">
              <button class="choice-btn" id="eco-buy" ${modal._cash < modal._price ? 'disabled' : ''}>${pxIcon('chart', 14)} Beli Semua (Borong Komoditas) & Lanjut Ronde</button>
              <button class="choice-btn" id="eco-sell" ${modal._units <= 0 ? 'disabled' : ''}>${pxIcon('chart_down', 14)} Jual Semua Komoditas & Lanjut Ronde</button>
              <button class="choice-btn" id="eco-hold">⏸ Tahan Posisi & Lanjut Ronde</button>
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px;">Total Kekayaan Simulasi: <strong>${rp(totalWealth)}</strong></div>
          </div>
        </div>
      </div>`;

    const nextRound = (act) => {
      if (act === 'buy') {
        const qty = Math.floor(modal._cash / modal._price);
        modal._units += qty;
        modal._cash -= qty * modal._price;
      } else if (act === 'sell') {
        modal._cash += modal._units * modal._price;
        modal._units = 0;
      }
      // Apply news price shock!
      modal._price = Math.max(35000, Math.round((modal._price * (1 + curNews.effect)) / 1000) * 1000);
      modal._round += 1;
      if (modal._round >= modal._maxRounds) {
        const finalWealth = modal._cash + modal._units * modal._price;
        const pct = (finalWealth / modal._target) * 90;
        finishGame(clamp(Math.round(pct), 10, 100));
      } else {
        renderOlympiadModal(root, state, modal, ctx);
      }
    };
    root.querySelector('#eco-buy').addEventListener('click', () => nextRound('buy'));
    root.querySelector('#eco-sell').addEventListener('click', () => nextRound('sell'));
    root.querySelector('#eco-hold').addEventListener('click', () => nextRound('hold'));
    return true;
  }

  // =========================================================================
  // 5. FLS2N SENI — Tap Sesuai Irama Gamelan
  // =========================================================================
  if (comp.game === 'gamelan_rhythm') {
    const totalBeats = 6 + diff; // 7..11 beats
    const speed = 1.45 + diff * 0.32;
    const hitWindow = Math.max(10, 20 - diff * 2);
    if (!modal._init) {
      modal._init = true;
      modal._beat = 0;
      modal._hits = 0;
      modal._pos = 0;
      modal._dir = 1;
      modal._feedback = 'Ketuk tombol GONG tepat saat kursor masuk zona emas!';
    }

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon amber">
            <span class="tag-pill">Ketukan ${modal._beat}/${totalBeats}</span>
            <span class="bl-ribbon-title">FLS2N GAMELAN · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill mint">Pas: ${modal._hits}</span>
          </div>
          <div class="bl-body">
            <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px;" id="gam-fb">${modal._feedback}</div>
            <div class="rhythm-track">
              <div class="rhythm-zone" style="left:${50 - hitWindow}%;width:${hitWindow * 2}%;"></div>
              <div class="rhythm-cursor" id="gam-cur" style="left:0%;"></div>
            </div>
            <button class="btn-primary" id="gam-tap" style="margin-top:14px;padding:15px;font-size:14px;">${pxIcon('drum', 16)} TABUH GAMELAN!</button>
          </div>
        </div>
      </div>`;

    const curEl = root.querySelector('#gam-cur');
    const tick = () => {
      modal._pos += modal._dir * speed;
      if (modal._pos >= 98) { modal._pos = 98; modal._dir = -1; }
      else if (modal._pos <= 2) { modal._pos = 2; modal._dir = 1; }
      if (curEl) curEl.style.left = `${modal._pos}%`;
      activeRafId = requestAnimationFrame(tick);
    };
    activeRafId = requestAnimationFrame(tick);

    root.querySelector('#gam-tap').addEventListener('click', () => {
      const dist = Math.abs(modal._pos - 50);
      modal._beat += 1;
      const notes = [293.6, 329.6, 392.0, 440.0, 523.2];
      if (dist <= hitWindow) {
        modal._hits += 1;
        playGamelanTone(notes[modal._beat % notes.length]);
        modal._feedback = 'TEPAT IRAMA! Harmoni gamelan mengalun merdu.';
      } else {
        playGamelanTone(165);
        modal._feedback = 'Terlalu cepat/lambat! Ikuti ritme zona tengah.';
      }
      if (modal._beat >= totalBeats) {
        finishGame(Math.round((modal._hits / totalBeats) * 100));
        return;
      }
      renderOlympiadModal(root, state, modal, ctx);
    });
    return true;
  }

  // =========================================================================
  // 6. O2SN OLAHRAGA — Lari Sprint (Tap Kiri & Kanan Bergantian + Lompat!)
  // =========================================================================
  if (comp.game === 'sprint_jump') {
    const targetDist = 100;
    const hurdleAt = 68;
    const totalSec = Math.max(10, 17 - diff); // 16s down to 12s
    if (!modal._init) {
      modal._init = true;
      modal._dist = 0;
      modal._lastSide = null;
      modal._jumped = false;
      modal._stumbled = false;
      modal._timeLeft = totalSec;
      modal._msg = 'Tap KIRI dan KANAN bergantian secepatnya! Lalu tekan LOMPAT di zona rintangan (60–76m)!';
    }

    const inJumpZone = modal._dist >= hurdleAt - 8 && modal._dist <= hurdleAt + 8 && !modal._jumped;

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon mint">
            <span class="tag-pill red" id="sp-timer">⏱ ${modal._timeLeft}s</span>
            <span class="bl-ribbon-title">O2SN SPRINT · ${stage.name.toUpperCase()}</span>
            <span class="tag-pill cyan" id="sp-dist">${Math.round(modal._dist)}/100m</span>
          </div>
          <div class="bl-body">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;" id="sp-msg">${modal._msg}</div>
            <div class="sprint-track">
              <div class="sprint-hurdle" style="left:${hurdleAt}%;">${pxIcon('hurdle', 20)}</div>
              <div class="sprint-runner" id="sp-run" style="left:${Math.min(92, modal._dist * 0.9)}%;">${pxIcon('run', 24)}</div>
              <div class="sprint-finish">${pxIcon('finish', 22)}</div>
            </div>
            <div class="seg-row" style="margin-top:12px;">
              <button class="btn-sec" id="sp-left" style="padding:16px 8px;font-size:14px;border-color:${modal._lastSide === 'R' || !modal._lastSide ? 'var(--accent)' : 'var(--border)'};">‹ KIRI</button>
              <button class="btn-primary" id="sp-jump" style="flex:1;padding:16px 8px;${inJumpZone ? 'background:var(--amber);border-color:var(--amber);' : 'opacity:0.65;'}">LOMPAT</button>
              <button class="btn-sec" id="sp-right" style="padding:16px 8px;font-size:14px;border-color:${modal._lastSide === 'L' ? 'var(--accent)' : 'var(--border)'};">KANAN ›</button>
            </div>
          </div>
        </div>
      </div>`;

    const updateTrack = () => {
      const dEl = root.querySelector('#sp-dist');
      const rEl = root.querySelector('#sp-run');
      const mEl = root.querySelector('#sp-msg');
      const jBtn = root.querySelector('#sp-jump');
      const lBtn = root.querySelector('#sp-left');
      const rrBtn = root.querySelector('#sp-right');
      if (dEl) dEl.textContent = `${Math.min(100, Math.round(modal._dist))}/100m`;
      if (rEl) rEl.style.left = `${Math.min(92, modal._dist * 0.9)}%`;
      if (mEl) mEl.textContent = modal._msg;
      const inZ = modal._dist >= hurdleAt - 8 && modal._dist <= hurdleAt + 8 && !modal._jumped;
      if (jBtn) {
        jBtn.style.background = inZ ? 'var(--amber)' : '';
        jBtn.style.borderColor = inZ ? 'var(--amber)' : '';
        jBtn.style.opacity = inZ ? '1' : '0.65';
      }
      if (lBtn) lBtn.style.borderColor = modal._lastSide === 'R' ? 'var(--accent)' : 'var(--border)';
      if (rrBtn) rrBtn.style.borderColor = modal._lastSide === 'L' ? 'var(--accent)' : 'var(--border)';
    };

    const stepSprint = (side) => {
      if (modal._lastSide === side) {
        modal._msg = 'Tap KIRI dan KANAN secara bergantian!';
        updateTrack();
        return;
      }
      modal._lastSide = side;
      const stepSize = Math.max(3.6, 5.4 - diff * 0.28) + (state.char.hidden.atletisme / 140);
      modal._dist += stepSize;
      if (modal._dist > hurdleAt + 6 && !modal._jumped && !modal._stumbled) {
        modal._stumbled = true;
        modal._dist -= 12;
        modal._msg = 'Tersandung rintangan karena lupa melompat! Terus lari!';
      } else if (modal._dist >= hurdleAt - 8 && modal._dist <= hurdleAt + 8 && !modal._jumped) {
        modal._msg = 'TEKAN LOMPAT SEKARANG!';
      } else {
        modal._msg = 'Terus pacu langkahmu!';
      }
      if (modal._dist >= targetDist) {
        const score = clamp(Math.round(58 + modal._timeLeft * 4.5 + (modal._jumped ? 14 : -12)), 20, 100);
        finishGame(score);
        return;
      }
      updateTrack();
    };

    activeTimerId = setInterval(() => {
      modal._timeLeft -= 1;
      const tEl = root.querySelector('#sp-timer');
      if (tEl) tEl.textContent = `⏱ ${modal._timeLeft}s`;
      if (modal._timeLeft <= 0) {
        finishGame(Math.round((modal._dist / targetDist) * 72));
      }
    }, 1000);

    root.querySelector('#sp-left').addEventListener('click', () => stepSprint('L'));
    root.querySelector('#sp-right').addEventListener('click', () => stepSprint('R'));
    root.querySelector('#sp-jump').addEventListener('click', () => {
      if (modal._dist >= hurdleAt - 10 && modal._dist <= hurdleAt + 10 && !modal._jumped) {
        modal._jumped = true;
        modal._dist += 9;
        modal._msg = 'Lompatan sempurna melewati rintangan! Sprint ke garis finis!';
        if (modal._dist >= targetDist) {
          finishGame(clamp(Math.round(72 + modal._timeLeft * 4.5), 40, 100));
          return;
        }
      } else {
        modal._msg = 'Lompat terlalu dini! Tunggu mendekati rintangan.';
      }
      updateTrack();
    });
    return true;
  }

  // =========================================================================
  // 7. LDBI DEBAT — Pilih Bantahan yang Paling Logis
  // =========================================================================
  if (comp.game === 'debate_logic') {
    if (!modal._init) {
      modal._init = true;
      const rng = getRng(state);
      const cnt = Math.min(5, 2 + Math.ceil(diff / 2)); // 3..5 rounds
      const pool = [...DEBATE_MOTIONS];
      modal._rounds = [];
      while (modal._rounds.length < cnt && pool.length) {
        modal._rounds.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
      }
      modal._idx = 0;
      modal._ok = 0;
    }
    const cur = modal._rounds[modal._idx];
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="bl-card">
          <div class="bl-ribbon">
            <span class="tag-pill cyan">Mosi ${modal._idx + 1}/${modal._rounds.length}</span>
            <span class="bl-ribbon-title">LDBI DEBAT · ${stage.name.toUpperCase()}</span>
            <span style="width:20px;"></span>
          </div>
          <div class="bl-body" style="text-align:left;">
            <div class="panel-card" style="border-color:var(--accent);font-size:12.5px;margin-bottom:8px;">
              <strong>Mosi:</strong> ${cur.motion}<br/>
              <span style="color:var(--amber);display:block;margin-top:4px;">${cur.opponent}</span>
            </div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">Pilih bantahan yang paling logis & bebas sesat pikir:</div>
            <div class="choice-stack">
              ${cur.opts.map((o, i) => `<button class="choice-btn" style="font-size:12.5px;" data-db="${i}">${o}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    root.querySelectorAll('[data-db]').forEach((b) => b.addEventListener('click', () => {
      if (Number(b.dataset.db) === cur.a) modal._ok += 1;
      modal._idx += 1;
      if (modal._idx >= modal._rounds.length) {
        finishGame(Math.round((modal._ok / modal._rounds.length) * 100));
      } else {
        renderOlympiadModal(root, state, modal, ctx);
      }
    }));
    return true;
  }

  return false;
}

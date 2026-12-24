import { SCHEDULE_CONSTANTS, SCHEDULE_CATEGORIES, SCHEDULE_ACTIVITIES } from '../data/schedule-data.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { applyStatDelta } from './rules.js?v=v13';
import { hasActiveScheduleGroup, getActiveKursusTargets, getActiveLesEntries, addSkillScore, getSkillTierLabel } from './les-engine.js?v=v13';
import { markActivityDone } from './lifestyle-decay.js?v=v13';
import { spendMoney } from './finance-engine.js?v=v13';
import { getSideJobWeeklyHours } from './systemic-logic.js?v=v13';
import { addHabitSignal } from './causal-engine.js?v=v13';

const LANG_LABEL_MAP = {
  inggris: 'Bahasa Inggris',
  jepang: 'Bahasa Jepang',
  korea: 'Bahasa Korea',
  mandarin: 'Bahasa Mandarin',
  jerman_arab: 'Bahasa Jerman / Arab'
};

export function getScheduleStatusContext(state) {
  if (state.edu?.statusAktif === 'aktif_sekolah') {
    return {
      status: 'siswa',
      label: 'Siswa',
      mandatoryLabel: 'Sekolah',
      mandatoryHours: SCHEDULE_CONSTANTS.MANDATORY_SISWA,
      hasEkskul: true,
      ekskulLabel: 'Ekskul'
    };
  }
  if (state.edu?.statusAktif === 'aktif_kuliah') {
    return {
      status: 'mahasiswa',
      label: 'Mahasiswa',
      mandatoryLabel: 'Kuliah',
      mandatoryHours: SCHEDULE_CONSTANTS.MANDATORY_MAHASISWA,
      hasEkskul: true,
      ekskulLabel: 'UKM'
    };
  }
  if (state.career?.jobId) {
    return {
      status: 'bekerja',
      label: 'Bekerja',
      mandatoryLabel: 'Kerja',
      mandatoryHours: SCHEDULE_CONSTANTS.MANDATORY_BEKERJA,
      hasEkskul: false,
      ekskulLabel: null
    };
  }
  return {
    status: 'bebas',
    label: 'Tidak Sekolah & Tidak Bekerja',
    mandatoryLabel: null,
    mandatoryHours: 0,
    hasEkskul: false,
    ekskulLabel: null
  };
}

export function ensureWeeklySchedule(state) {
  if (!state.weeklySchedule || state.weeklySchedule.version !== 2) {
    const ctx = getScheduleStatusContext(state);
    state.weeklySchedule = {
      version: 2,
      tidur: 56,
      belajar_mandiri: ctx.status === 'siswa' || ctx.status === 'mahasiswa' ? 10 : 0,
      les: 0,
      ekskul: ctx.hasEkskul ? 5 : 0,
      keluarga: 7,
      teman: 7,
      ibadah: 5,
      olahraga: 5,
      hobi: 5,
      kursus: 0,
      kerja_sampingan: 0,
      kursusTarget: null
    };
  }
  const ws = state.weeklySchedule;
  const ctx = getScheduleStatusContext(state);
  const hasLes = hasActiveScheduleGroup(state, 'les');
  const kursusTargets = getActiveKursusTargets(state);
  const hasKursus = kursusTargets.length > 0;

  if (!ctx.hasEkskul) ws.ekskul = 0;
  if (!hasLes) ws.les = 0;
  if (!hasKursus) {
    ws.kursus = 0;
    ws.kursusTarget = null;
  } else if (!ws.kursusTarget || !kursusTargets.some((k) => k.skillKey === ws.kursusTarget)) {
    ws.kursusTarget = kursusTargets[0].skillKey;
  }

  // Bersihkan field legacy kerja_sampingan (kini diambil otomatis dari Kerja Sampingan bulanan aktif)
  ws.kerja_sampingan = 0;

  // Clamp every activity to its spec maximum
  for (const act of SCHEDULE_ACTIVITIES) {
    if (act.mandatory) continue;
    ws[act.id] = clamp(Math.round(Number(ws[act.id]) || 0), 0, act.max);
  }

  // Ensure total <= 168 hours/week (wajib + kerja sampingan bulanan tidak boleh dipangkas otomatis)
  const sideJobHours = getSideJobWeeklyHours(state);
  const editableKeys = ['kursus', 'hobi', 'olahraga', 'teman', 'keluarga', 'ibadah', 'ekskul', 'les', 'belajar_mandiri', 'tidur'];
  let total = ctx.mandatoryHours + sideJobHours + editableKeys.reduce((a, k) => a + (ws[k] || 0), 0);
  let guard = 0;
  while (total > SCHEDULE_CONSTANTS.TOTAL_WEEKLY_HOURS && guard < 200) {
    for (const k of editableKeys) {
      if (total <= SCHEDULE_CONSTANTS.TOTAL_WEEKLY_HOURS) break;
      if (ws[k] > 0) { ws[k] -= 1; total -= 1; }
    }
    guard++;
  }
  return ws;
}

export function getWeeklySummary(state) {
  const ws = ensureWeeklySchedule(state);
  const ctx = getScheduleStatusContext(state);
  const hasLes = hasActiveScheduleGroup(state, 'les');
  const kursusTargets = getActiveKursusTargets(state);
  const hasKursus = kursusTargets.length > 0;

  const sideJob = state.career?.partTime || null;
  const sideJobHours = getSideJobWeeklyHours(state);

  const nonSleepEditable =
    (ws.belajar_mandiri || 0) + (ws.les || 0) + (ws.ekskul || 0) +
    (ws.keluarga || 0) + (ws.teman || 0) + (ws.ibadah || 0) +
    (ws.olahraga || 0) + (ws.hobi || 0) + (ws.kursus || 0);

  const busyHours = ctx.mandatoryHours + sideJobHours + nonSleepEditable;
  const sleepHours = ws.tidur || 0;
  const totalHours = busyHours + sleepHours;
  const remainingHours = Math.max(0, SCHEDULE_CONSTANTS.TOTAL_WEEKLY_HOURS - totalHours);

  let statusText = 'Santai';
  let statusTone = 'mint';
  let needsConfirm = false;
  if (busyHours > SCHEDULE_CONSTANTS.BUSY_PADAT_MAX) {
    statusText = 'Terlalu Padat';
    statusTone = 'red';
    needsConfirm = true;
  } else if (busyHours > SCHEDULE_CONSTANTS.BUSY_NORMAL_MAX) {
    statusText = 'Padat';
    statusTone = 'amber';
  } else if (busyHours > SCHEDULE_CONSTANTS.BUSY_SANTAI_MAX) {
    statusText = 'Normal';
    statusTone = 'cyan';
  }

  let sleepStatus = 'Normal';
  let sleepTone = 'mint';
  if (sleepHours < SCHEDULE_CONSTANTS.SLEEP_LOW_MIN) {
    sleepStatus = 'Kurang Tidur Berat (Stres +15, Sehat -15, Cerdas -5)';
    sleepTone = 'red';
  } else if (sleepHours < SCHEDULE_CONSTANTS.SLEEP_NORMAL_MIN) {
    sleepStatus = 'Kurang Tidur (Stres +5, Sehat -5)';
    sleepTone = 'amber';
  }

  return {
    ws,
    ctx,
    sideJob,
    sideJobHours,
    totalHours,
    maxTotal: SCHEDULE_CONSTANTS.TOTAL_WEEKLY_HOURS,
    remainingHours,
    busyHours,
    sleepHours,
    statusText,
    statusTone,
    needsConfirm,
    sleepStatus,
    sleepTone,
    hasLes,
    hasKursus,
    kursusTargets
  };
}

export function getActivitiesInCategory(state, catId) {
  const sum = getWeeklySummary(state);
  const { ws, ctx, hasLes, hasKursus } = sum;
  const out = [];

  for (const act of SCHEDULE_ACTIVITIES) {
    if (act.cat !== catId) continue;
    if (act.mandatory) {
      if (!ctx.mandatoryLabel) continue;
      out.push({
        ...act,
        displayName: ctx.mandatoryLabel,
        hours: ctx.mandatoryHours,
        max: ctx.mandatoryHours,
        locked: false,
        lockReason: null
      });
      continue;
    }
    if (act.requiresStudent) {
      if (!ctx.hasEkskul) continue;
      out.push({
        ...act,
        displayName: ctx.ekskulLabel || 'Ekskul',
        hours: ws.ekskul || 0,
        locked: false,
        lockReason: null
      });
      continue;
    }
    if (act.requiresLes) {
      out.push({
        ...act,
        displayName: 'Les',
        hours: ws.les || 0,
        locked: !hasLes,
        lockReason: !hasLes ? 'Daftar Bimbel / Akademik Dasar / Bahasa dulu di menu Les' : null
      });
      continue;
    }
    if (act.requiresKursus) {
      out.push({
        ...act,
        displayName: 'Kursus',
        hours: ws.kursus || 0,
        locked: !hasKursus,
        lockReason: !hasKursus ? 'Daftar Musik / Seni / Keterampilan / Memasak / Olahraga / Bela Diri dulu di menu Les' : null
      });
      continue;
    }
    out.push({
      ...act,
      displayName: act.name,
      hours: ws[act.id] || 0,
      locked: false,
      lockReason: null
    });
  }
  return out;
}

export function getMaxAllowedForActivity(state, actId) {
  const act = SCHEDULE_ACTIVITIES.find((a) => a.id === actId);
  if (!act) return 0;
  const sum = getWeeklySummary(state);
  if (act.mandatory) return sum.ctx.mandatoryHours;
  const cur = sum.ws[actId] || 0;
  return Math.min(act.max, cur + sum.remainingHours);
}

export function previewActivityEffect(actId, hours, state) {
  const h = Math.max(0, Math.round(Number(hours) || 0));
  if (actId === 'tidur') {
    if (h >= SCHEDULE_CONSTANTS.SLEEP_NORMAL_MIN) return 'Normal (istirahat cukup)';
    if (h >= SCHEDULE_CONSTANTS.SLEEP_LOW_MIN) return 'Stres +5, Sehat −5 per tahun';
    return 'Stres +15, Sehat −15, Cerdas −5 per tahun';
  }
  if (actId === 'wajib') return 'Kegiatan wajib — tidak bisa dihapus';
  if (h === 0) return 'Tidak ada efek (0 jam/minggu)';
  if (actId === 'belajar_mandiri') {
    const c = Math.floor(h / 10) * 3;
    return c > 0 ? `Cerdas +${c} per tahun (tiap 10 jam: +3)` : 'Belum mencapai 10 jam (tiap 10 jam: Cerdas +3)';
  }
  if (actId === 'les') {
    const c = Math.floor(h / 4) * 2;
    return c > 0 ? `Cerdas +${c} per tahun (tiap 4 jam: +2)` : 'Belum mencapai 4 jam (tiap 4 jam: Cerdas +2)';
  }
  if (actId === 'ekskul') {
    const d = Math.floor(h / 5) * 3;
    return d > 0 ? `Disiplin +${d} per tahun (tiap 5 jam: +3)` : 'Belum mencapai 5 jam (tiap 5 jam: Disiplin +3)';
  }
  if (actId === 'keluarga') {
    const b = Math.floor(h / 7) * 2;
    return b > 0 ? `Bahagia +${b}, Reputasi Keluarga +${b} per tahun` : 'Belum mencapai 7 jam (tiap 7 jam: Bahagia +2, Rep. Kel +2)';
  }
  if (actId === 'teman') {
    const b = Math.floor(h / 7) * 3;
    return b > 0 ? `Bahagia +${b} per tahun (tiap 7 jam: +3)` : 'Belum mencapai 7 jam (tiap 7 jam: Bahagia +3)';
  }
  if (actId === 'ibadah') {
    const u = Math.floor(h / 5);
    return u > 0 ? `Keimanan +${u * 3}, Stres −${u * 2} per tahun` : 'Belum mencapai 5 jam (tiap 5 jam: Keimanan +3, Stres −2)';
  }
  if (actId === 'olahraga') {
    const u = Math.floor(h / 5);
    return u > 0 ? `Sehat +${u * 3}, Penampilan +${u * 2} per tahun` : 'Belum mencapai 5 jam (tiap 5 jam: Sehat +3, Penampilan +2)';
  }
  if (actId === 'hobi') {
    const u = Math.floor(h / 5);
    return u > 0 ? `Kreativitas +${u * 3}, Stres −${u * 2} per tahun` : 'Belum mencapai 5 jam (tiap 5 jam: Kreativitas +3, Stres −2)';
  }
  if (actId === 'kursus') {
    const u = Math.floor(h / 4) * 2;
    return u > 0 ? `Skill kursus terpilih +${u} per tahun (tiap 4 jam: +2)` : 'Belum mencapai 4 jam (tiap 4 jam: skill +2)';
  }
  if (actId === 'kerja_sampingan') {
    const u = Math.floor(h / 10) * 2;
    return u > 0 ? `Disiplin +${u}, Stres +${u} per tahun` : 'Belum mencapai 10 jam (tiap 10 jam: Disiplin +2, Stres +2)';
  }
  return '';
}

export function setScheduleHours(state, actId, hours, kursusTarget = null) {
  const ws = ensureWeeklySchedule(state);
  const act = SCHEDULE_ACTIVITIES.find((a) => a.id === actId);
  if (!act || act.mandatory) return { ok: false, msg: 'Kegiatan wajib tidak bisa diubah.' };
  const maxAllowed = getMaxAllowedForActivity(state, actId);
  ws[actId] = clamp(Math.round(Number(hours) || 0), 0, maxAllowed);
  if (actId === 'kursus' && kursusTarget) ws.kursusTarget = kursusTarget;
  return { ok: true, msg: 'Jadwal mingguan disimpan.' };
}

export function autoArrangeSchedule(state) {
  const ws = ensureWeeklySchedule(state);
  const ctx = getScheduleStatusContext(state);
  const hasLes = hasActiveScheduleGroup(state, 'les');
  const kursusTargets = getActiveKursusTargets(state);
  const hasKursus = kursusTargets.length > 0;

  ws.tidur = 56;
  ws.belajar_mandiri = (ctx.status === 'siswa' || ctx.status === 'mahasiswa') ? 10 : 0;
  ws.les = hasLes ? 4 : 0;
  ws.ekskul = ctx.hasEkskul ? 5 : 0;
  ws.keluarga = 7;
  ws.teman = 7;
  ws.ibadah = 5;
  ws.olahraga = 5;
  ws.hobi = 5;
  ws.kursus = hasKursus ? 4 : 0;
  ws.kerja_sampingan = 0;
  if (hasKursus && !ws.kursusTarget) ws.kursusTarget = kursusTargets[0].skillKey;

  // Keep busyHours comfortably <= 80 (Normal)
  let sum = getWeeklySummary(state);
  const trim = ['hobi', 'teman', 'keluarga', 'belajar_mandiri', 'ekskul', 'ibadah', 'olahraga'];
  let guard = 0;
  while (sum.busyHours > SCHEDULE_CONSTANTS.BUSY_NORMAL_MAX && guard < 40) {
    for (const k of trim) {
      if (sum.busyHours <= SCHEDULE_CONSTANTS.BUSY_NORMAL_MAX) break;
      if (ws[k] > 0) { ws[k] -= 1; sum = getWeeklySummary(state); }
    }
    guard++;
  }
  return getWeeklySummary(state);
}

// 2B.5 Hitung semua efek jadwal setiap klik +1 TH (TANPA memengaruhi uang!)
export function applyWeeklyScheduleOnNewYear(state) {
  if (state.char.age < 6) return;
  const sum = getWeeklySummary(state);
  const ws = sum.ws;
  const rng = getRng(state);

  // 1. Tidur
  if (sum.sleepHours < SCHEDULE_CONSTANTS.SLEEP_LOW_MIN) {
    state.char.habits.begadang = (state.char.habits.begadang || 0) + 1;
    applyStatDelta(state, {
      stres: SCHEDULE_CONSTANTS.SLEEP_LOW_STRESS,
      kesehatan: SCHEDULE_CONSTANTS.SLEEP_LOW_HEALTH,
      kecerdasan: SCHEDULE_CONSTANTS.SLEEP_LOW_SMARTS
    });
    addLog(state, `Jadwal tidurku hanya ${sum.sleepHours} jam/minggu (<42 jam). Stres +15, Sehat −15, Cerdas −5.`, { tone: 'bad' });
  } else if (sum.sleepHours < SCHEDULE_CONSTANTS.SLEEP_NORMAL_MIN) {
    state.char.habits.begadang = (state.char.habits.begadang || 0) + 1;
    applyStatDelta(state, {
      stres: SCHEDULE_CONSTANTS.SLEEP_MID_STRESS,
      kesehatan: SCHEDULE_CONSTANTS.SLEEP_MID_HEALTH
    });
    addLog(state, `Tidurku kurang ideal (${sum.sleepHours} jam/minggu). Stres +5 dan Sehat −5.`, { tone: 'warn' });
  } else {
    state.char.habits.begadang = Math.max(0, (state.char.habits.begadang || 0) - 1);
  }

  // 2. Belajar
  const bmHours = ws.belajar_mandiri || 0;
  const bmGain = Math.floor(bmHours / 10) * 3;
  if (bmGain > 0) {
    applyStatDelta(state, { kecerdasan: bmGain });
    markActivityDone(state, 'studyOrRead');
    state.char.habits.belajar = (state.char.habits.belajar || 0) + 1;
    if (state.char.habits.belajar === 3 && !state.char.traits.includes('Kutu Buku')) {
      state.char.traits.push('Kutu Buku');
      addLog(state, 'Konsistensi belajar mandiriku 3 tahun berturut-turut membentuk sifat: Kutu Buku.', { tone: 'good' });
    }
  }
  // Fokus Bahasa Ekstra di Belajar Mandiri (terhubung ke Rencana Masa Depan!)
  const extraLang = state.plans?.extraLangFocus || null;
  if (extraLang && bmHours >= 4) {
    const langGain = Math.min(12, Math.max(4, Math.floor(bmHours / 3) * 2));
    const nextLang = addSkillScore(state, 'languages', extraLang, langGain);
    markActivityDone(state, 'studyOrRead');
    addLog(state, `Jam belajar mandiriku (${bmHours} jam/mgg) untuk fokus ${LANG_LABEL_MAP[extraLang] || extraLang} menaikkan kemahiran +${langGain} (kini ${nextLang}/100).`, { tone: 'good' });
  }
  if (sum.hasLes && (ws.les || 0) >= 4) {
    applyStatDelta(state, { kecerdasan: Math.floor(ws.les / 4) * 2 });
    markActivityDone(state, 'studyOrRead');
    // Jika sedang ikut Les Bahasa aktif, jam Les juga mendongkrak skor bahasa terkait
    const langLes = getActiveLesEntries(state).filter((l) => l.skillGroup === 'languages' && l.skillId);
    if (langLes.length) {
      const lGain = Math.floor(ws.les / 4) * 4;
      for (const ll of langLes) {
        const nextL = addSkillScore(state, 'languages', ll.skillId, lGain);
        addLog(state, `Rutin mengikuti jadwal ${ll.rawName || ll.name} (${ws.les} jam/mgg) menaikkan kemahiran +${lGain} → ${nextL}/100.`, { tone: 'good' });
      }
    }
  }
  // Sekolah aktif (SMP/SMA/SMK/Kuliah) memberi pertumbuhan organik Bahasa Inggris
  if (['aktif_sekolah', 'aktif_kuliah'].includes(state.edu?.statusAktif) && state.char.age >= 10) {
    const raporEng = state.edu?.lastReportCard?.avg || state.edu?.nilaiRapor || 70;
    const organicEng = raporEng >= 85 ? 5 : raporEng >= 72 ? 3 : 2;
    addSkillScore(state, 'languages', 'inggris', organicEng);
  }
  if (sum.ctx.hasEkskul && (ws.ekskul || 0) >= 5) {
    applyStatDelta(state, { disiplin: Math.floor(ws.ekskul / 5) * 3 });
  }

  // 3. Sosial
  const kelUnits = Math.floor((ws.keluarga || 0) / 7);
  if (kelUnits > 0) {
    applyStatDelta(state, { kebahagiaan: kelUnits * 2, repKeluarga: kelUnits * 2 });
  } else if ((ws.keluarga || 0) === 0) {
    state.npcs.filter((n) => ['parents', 'siblings', 'partner', 'children'].includes(n.group) && n.alive)
      .forEach((n) => { n.closeness = clamp(n.closeness - 3); });
  }
  const temUnits = Math.floor((ws.teman || 0) / 7);
  if (temUnits > 0) {
    applyStatDelta(state, { kebahagiaan: temUnits * 3 });
    markActivityDone(state, 'social');
  } else if ((ws.teman || 0) === 0) {
    state.npcs.filter((n) => n.group === 'friends' && n.alive)
      .forEach((n) => { n.closeness = clamp(n.closeness - 3); });
  }
  const ibUnits = Math.floor((ws.ibadah || 0) / 5);
  if (ibUnits > 0) {
    applyStatDelta(state, { keimanan: ibUnits * 3, stres: -(ibUnits * 2) });
    markActivityDone(state, 'worship');
  }

  // 4. Keahlian
  const olUnits = Math.floor((ws.olahraga || 0) / 5);
  if (olUnits > 0) {
    applyStatDelta(state, { kesehatan: olUnits * 3, penampilan: olUnits * 2 });
    markActivityDone(state, 'exercise');
    state.char.habits.olahraga = (state.char.habits.olahraga || 0) + 1;
    if (state.char.habits.olahraga === 3 && !state.char.traits.includes('Bugar')) {
      state.char.traits.push('Bugar');
      addLog(state, 'Rutin berolahraga 3 tahun berturut-turut memberiku sifat: Bugar.', { tone: 'good' });
    }
  }
  const hobUnits = Math.floor((ws.hobi || 0) / 5);
  if (hobUnits > 0) {
    applyStatDelta(state, { kreativitas: hobUnits * 3, stres: -(hobUnits * 2) });
    markActivityDone(state, 'leisure');
  }
  if (sum.hasKursus && (ws.kursus || 0) >= 4) {
    const kGain = Math.floor(ws.kursus / 4) * 2;
    const target = sum.kursusTargets.find((k) => k.skillKey === ws.kursusTarget) || sum.kursusTargets[0];
    if (target) {
      const nextScore = addSkillScore(state, target.skillGroup, target.skillId, kGain);
      const tLabel = getSkillTierLabel(target.skillGroup, target.skillId, nextScore);
      addLog(state, `Latihan rutin ${ws.kursus} jam/minggu di jadwal menaikkan skill ${target.rawName || target.name} (+${kGain} → ${nextScore}, ${tLabel}).`, { tone: 'good' });
    }
  }
  if (sum.sideJob && sum.sideJobHours > 0) {
    const ksUnits = Math.max(1, Math.floor(sum.sideJobHours / 8));
    applyStatDelta(state, { disiplin: ksUnits * 2, stres: ksUnits * 2 });
    state.career.sideJobYears = (state.career.sideJobYears || 0) + 1;
    addHabitSignal(state, 'mandiri', 1);
  }

  // 5. Status Jam Sibuk (2B.4)
  if (sum.busyHours <= SCHEDULE_CONSTANTS.BUSY_SANTAI_MAX) {
    applyStatDelta(state, { stres: SCHEDULE_CONSTANTS.BUSY_SANTAI_STRESS });
  } else if (sum.busyHours > SCHEDULE_CONSTANTS.BUSY_PADAT_MAX) {
    applyStatDelta(state, {
      stres: SCHEDULE_CONSTANTS.BUSY_OVER_STRESS,
      kesehatan: SCHEDULE_CONSTANTS.BUSY_OVER_HEALTH
    });
    addLog(state, `Jadwal mingguanku Terlalu Padat (${sum.busyHours} jam sibuk)! Stres +20 dan Sehat −10.`, { tone: 'bad' });
  } else if (sum.busyHours > SCHEDULE_CONSTANTS.BUSY_NORMAL_MAX) {
    applyStatDelta(state, { stres: SCHEDULE_CONSTANTS.BUSY_PADAT_STRESS });
    addLog(state, `Jadwal mingguanku cukup Padat (${sum.busyHours} jam sibuk) sehingga Stres +10.`, { tone: 'warn' });
  }

  // 6. Kejadian Acak jika Stres >= 80 (2B.5)
  if (state.char.hidden.stres >= SCHEDULE_CONSTANTS.STRESS_CRISIS_THRESHOLD) {
    const incidents = [
      { id: 'sakit', title: 'Stres Memicu Kelelahan & Sakit', body: 'Stresmu mencapai tingkat tinggi (≥80). Kepalamu pusing berat dan badan mulai demam karena terlalu tertekan.' },
      { id: 'nilai_turun', title: 'Fokus Buyar & Prestasi Menurun', body: 'Tekanan stres yang tinggi (≥80) membuat konsentrasimu buyar dan performa belajar/kerjamu merosot.' },
      { id: 'bolos', title: 'Dorongan Membolos Karena Burnout', body: 'Kamu merasa kehabisan tenaga (Stres ≥80) dan nyaris tidak sanggup bangun menghadapi rutinitas.' },
      { id: 'bertengkar', title: 'Emosi Meledak & Bertengkar', body: 'Akibat stres menumpuk (≥80), kamu sempat terpancing emosi dan bertengkar dengan orang terdekat.' }
    ];
    const inc = rng.pick(incidents);
    if (inc.id === 'nilai_turun' && state.edu?.statusAktif === 'aktif_sekolah') {
      state.edu.nilaiRapor = clamp((state.edu.nilaiRapor || 70) - 6, 0, 100);
    }
    state.modalQueue.unshift({ type: 'stress_crisis', incident: inc });
  }
}

export function resolveStressCrisis(state, choice) {
  if (choice === 'istirahat') {
    applyStatDelta(state, { stres: SCHEDULE_CONSTANTS.STRESS_CRISIS_REST_STRESS });
    addLog(state, 'Aku memilih mengambil waktu istirahat penuh untuk meredakan stres (Stres −15).', { tone: 'good' });
    return { ok: true, msg: 'Istirahat membantu meredakan stres (−15).' };
  }
  if (choice === 'berobat') {
    const cost = SCHEDULE_CONSTANTS.STRESS_CRISIS_MED_COST;
    spendMoney(state, 'Kesehatan', 'Berobat akibat stres berat', cost, { mandatory: true });
    applyStatDelta(state, {
      stres: SCHEDULE_CONSTANTS.STRESS_CRISIS_MED_STRESS,
      kesehatan: SCHEDULE_CONSTANTS.STRESS_CRISIS_MED_HEALTH
    });
    markActivityDone(state, 'healthCheck');
    addLog(state, 'Aku memutuskan berobat dan memulihkan diri (Biaya Rp 500 rb, Stres −10, Sehat +10).', { tone: 'good' });
    return { ok: true, msg: 'Berobat selesai (Stres −10, Sehat +10).' };
  }
  // paksakan
  applyStatDelta(state, {
    stres: SCHEDULE_CONSTANTS.STRESS_CRISIS_PUSH_STRESS,
    kesehatan: SCHEDULE_CONSTANTS.STRESS_CRISIS_PUSH_HEALTH
  });
  addLog(state, 'Aku tetap memaksakan diri melanjutkan rutinitas meski stres berat (Stres +5, Sehat −10).', { tone: 'bad' });
  return { ok: true, msg: 'Memaksakan diri memperburuk kondisi (Stres +5, Sehat −10).' };
}

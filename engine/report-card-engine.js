import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, applyStatDelta } from './rules.js?v=v13';
import { RAPOR_CONSTANTS } from '../data/career-edu-config.js?v=v13';

export const YEARLY_STUDY_FOCUS = [
  {
    id: 'kejar_ranking',
    label: 'Kejar Ranking',
    shortDesc: '+Nilai, +Stres, -Teman',
    scoreBonus: 7,
    weakBonus: 2,
    stressDelta: 6,
    happyDelta: -3,
    clubDelta: -4,
    friendDelta: -4,
    discDelta: 3
  },
  {
    id: 'fokus_ekskul',
    label: 'Fokus Ekskul',
    shortDesc: '+Klub & Teman, -Sedikit Nilai',
    scoreBonus: -3,
    weakBonus: 0,
    stressDelta: 1,
    happyDelta: 4,
    clubDelta: 12,
    friendDelta: 5,
    discDelta: 1
  },
  {
    id: 'santai',
    label: 'Santai',
    shortDesc: '-Stres, +Bahagia & Teman',
    scoreBonus: -1,
    weakBonus: 0,
    stressDelta: -7,
    happyDelta: 6,
    clubDelta: 0,
    friendDelta: 4,
    discDelta: -2
  },
  {
    id: 'perbaiki_lemah',
    label: 'Perbaiki Lemah',
    shortDesc: '+Mapel Terendah, +Disiplin',
    scoreBonus: 1,
    weakBonus: 12,
    stressDelta: 3,
    happyDelta: 0,
    clubDelta: 0,
    friendDelta: -1,
    discDelta: 4
  }
];

export const SD_CLASS_ROLES = [
  'Teman Sebangku',
  'Ketua Kelas',
  'Rival Akademik',
  'Populer',
  'Kutu Buku',
  'Bendahara Kelas',
  'Jagoan Olahraga',
  'Teman Diskusi',
  'Anak Rajin',
  'Suka Gambar'
];

export const CLASS_ROLES = [
  'Teman Sebangku',
  'Ketua Kelas',
  'Rival Akademik',
  'Kapten Ekskul',
  'Populer',
  'Tukang Nongkrong',
  'Kutu Buku',
  'Bendahara Kelas',
  'Anak OSIS',
  'Jagoan Olahraga',
  'Kreator Kelas',
  'Teman Diskusi'
];

export const UNI_CLASS_ROLES = [
  'Teman Seangkatan',
  'Ketua Himpunan',
  'Rival Akademik',
  'Kapten UKM',
  'Asisten Dosen',
  'Tukang Nongkrong',
  'Kutu Buku',
  'Bendahara Angkatan',
  'Partner Tugas Besar',
  'Anak Mapala',
  'Aktivis Kampus',
  'Anak Perpus'
];

export function getYearlyFocusMeta(focusId) {
  return YEARLY_STUDY_FOCUS.find((f) => f.id === focusId) || null;
}

export function setYearlyFocus(state, focusId) {
  if (!state?.edu) return { ok: false, msg: 'Data pendidikan tidak tersedia.' };
  if (focusId === null || focusId === '') {
    state.edu.yearlyFocus = null;
    return { ok: true, msg: 'Fokus tahunan direset ke seimbang.' };
  }
  const meta = getYearlyFocusMeta(focusId);
  if (!meta) return { ok: false, msg: 'Pilihan fokus tidak dikenal.' };
  state.edu.yearlyFocus = meta.id;
  addLog(state, `Tahun ini aku menetapkan fokus belajarku: ${meta.label} (${meta.shortDesc}).`);
  return { ok: true, focus: meta, msg: `Fokus tahunan diatur: ${meta.label}.` };
}

export function computeRealisticClassSize(rng, edu) {
  const isUni = edu?.statusAktif === 'aktif_kuliah';
  if (isUni) return rng.int(40, 80);
  const instType = String(edu?.institusi?.jenis || edu?.institusi?.type || '').toLowerCase();
  const isSwasta = instType.includes('swasta') || String(edu?.institusi?.name || '').toLowerCase().includes('swasta') || String(edu?.institusi?.name || '').toLowerCase().includes('internasional');
  if (isSwasta) return rng.int(18, 24);
  return rng.int(28, 36);
}

export function getTeacherReportInfluence(state) {
  const teachers = state?.edu?.teachers || [];
  const homeroom = teachers[0] || null;
  if (!homeroom) return { teacher: null, strictBias: 0, styleLabel: 'netral' };
  const prof = homeroom.professionalism ?? 65;
  const trait = String(homeroom.trait || 'suportif').toLowerCase();
  let strictBias = 0;
  let styleLabel = 'netral';
  if (prof >= 82 || trait === 'keras kepala') {
    strictBias = -2;
    styleLabel = 'ketat';
  } else if (trait === 'suportif' || trait === 'hangat' || trait === 'humoris') {
    strictBias = 2;
    styleLabel = 'hangat';
  } else if (trait === 'pelit' || trait === 'gengsian') {
    strictBias = -1;
    styleLabel = 'pelit';
  } else if (trait === 'emosional') {
    strictBias = prof < 60 ? -2 : 0;
    styleLabel = 'kritis';
  }
  return { teacher: homeroom, strictBias, styleLabel };
}

export function buildTeacherComment(state, avg, isUni, isAbroad, wsSum, teacherInfo) {
  const teacher = teacherInfo?.teacher;
  const tName = teacher?.nickname || teacher?.name?.split(' ')[0] || (isUni ? 'Dosen' : 'Wali Kelas');
  const trait = String(teacher?.trait || 'suportif').toLowerCase();
  const prof = teacher?.professionalism ?? 65;

  if (isAbroad) {
    if (avg >= 88) return `${tName}: Outstanding seminar participation and analytical rigor this term.`;
    if (avg >= 78) return `${tName}: Solid coursework and steady academic progress. Keep it up.`;
    if (avg >= 68) return `${tName}: Satisfactory work, though several assignments could use deeper revision.`;
    return `${tName}: Academic advising recommended. Please schedule office hours early next term.`;
  }

  if (wsSum && wsSum.sleepHours < 56) {
    return `${tName}: Kurangi begadang. Tidur cukup penting agar fokus di kelas tetap terjaga.`;
  }
  if (wsSum && wsSum.busyHours > 98) {
    return `${tName}: Jadwal kegiatanmu terlalu padat; atur ulang waktu istirahat dan belajar.`;
  }
  if ((state.edu?.poinBK || 0) >= 25) {
    return `${tName}: Perbaiki kedisiplinan dan patuhi tata tertib ${isUni ? 'kampus' : 'sekolah'} sebelum berdampak lebih jauh.`;
  }

  if (avg >= 88) {
    if (trait === 'keras kepala' || prof >= 85) return `${tName}: Nilaimu sangat baik, jangan cepat puas—standar tahun depan lebih berat.`;
    if (trait === 'humoris') return `${tName}: Luar biasa! Kalau begini terus, kursi juara kelas bisa ada namamu.`;
    return `${tName}: Prestasi yang membanggakan! Pertahankan semangat dan tetap rendah hati.`;
  }
  if (avg >= 76) {
    if (trait === 'suportif' || trait === 'hangat') return `${tName}: Perkembanganmu sangat positif dan stabil. Sedikit lagi bisa tembus papan atas!`;
    if (trait === 'pelit' || trait === 'gengsian') return `${tName}: Cukup rapi, tapi masih ada celah kecil yang seharusnya bisa lebih maksimal.`;
    return `${tName}: Perkembangan belajarmu baik. Tingkatkan konsistensi pada mapel yang masih tanggung.`;
  }
  if (avg >= 65) {
    if (trait === 'hangat') return `${tName}: Aku tahu potensimu lebih besar dari angka ini. Yuk pelan-pelan benahi jadwal belajar.`;
    return `${tName}: Nilai masih di batas aman, tetapi perlu latihan rutin agar tidak tertinggal.`;
  }
  if (trait === 'keras kepala' || trait === 'emosional') {
    return `${tName}: Hasil ini sangat mengkhawatirkan. Wajib evaluasi serius dan perbanyak latihan sebelum terlambat!`;
  }
  return `${tName}: Perlu pendampingan belajar lebih serius dan kurangi distraksi di luar jam pelajaran.`;
}

export function buildRankAndRival(state, rng, playerAvg, classSize, isAbroad) {
  if (isAbroad) {
    return { rank: null, classSize: classSize || 48, rival: null };
  }
  const classmates = (state.edu?.classmates || []).filter((c) => c && c.alive !== false);
  const totalSize = Math.max(classmates.length + 1, classSize || 30);

  // Simulasikan skor seluruh teman sekelas secara stabil per tahun
  const peerScores = classmates.map((c) => {
    const logicGene = c.genes?.logika ?? 55;
    let base = 58 + Math.round((logicGene - 45) * 0.48);
    if (c.classRole === 'Rival Akademik') base = Math.max(base, playerAvg + rng.int(-4, 6));
    else if (c.classRole === 'Kutu Buku' || c.classRole === 'Asisten Dosen') base += rng.int(8, 16);
    else if (c.classRole === 'Ketua Kelas' || c.classRole === 'Ketua Himpunan') base += rng.int(4, 11);
    else if (c.classRole === 'Tukang Nongkrong') base -= rng.int(4, 12);
    else base += rng.int(-6, 9);
    const sc = clamp(base, 48, 97);
    c.simulatedScore = sc;
    return { npc: c, score: sc };
  });

  // Tambahkan populasi kelas lainnya (virtual) untuk menghitung posisi peringkat realistis
  let higherCount = peerScores.filter((p) => p.score > playerAvg).length;
  const virtualCount = Math.max(0, totalSize - 1 - peerScores.length);
  for (let i = 0; i < virtualCount; i++) {
    const vScore = clamp(Math.round(71 + (rng.next() + rng.next() - 1) * 19), 46, 96);
    if (vScore > playerAvg) higherCount += 1;
  }
  const rank = clamp(higherCount + 1, 1, totalSize);

  const explicitRival = peerScores.find((p) => p.npc.classRole === 'Rival Akademik');
  const sortedPeers = [...peerScores].sort((a, b) => Math.abs(a.score - playerAvg) - Math.abs(b.score - playerAvg));
  const picked = explicitRival || sortedPeers[0] || null;
  const rival = picked
    ? {
      id: picked.npc.id,
      name: picked.npc.name,
      nickname: picked.npc.nickname || picked.npc.name.split(' ')[0],
      classRole: picked.npc.classRole || 'Rival Akademik',
      score: picked.score,
      diff: playerAvg - picked.score
    }
    : null;

  return { rank, classSize: totalSize, rival };
}

export function computeGpaStanding(gpa) {
  const g = Number(gpa) || 0;
  if (g >= 3.5) return "Dean's List";
  if (g >= 2.2) return 'Good Standing';
  return 'Academic Probation';
}

export function buildReportBadges(state, rows, avg, rank, classSize, isAbroad, gpa) {
  const badges = [];
  if (isAbroad) {
    const standing = computeGpaStanding(gpa);
    if (standing === "Dean's List") badges.push("Dean's List");
    else if (standing === 'Academic Probation') badges.push('Academic Probation');
    else badges.push('Good Standing');
    if ((state.edu?.ekskulAktif?.length || 0) >= 1) badges.push('Aktif Organisasi');
    return badges;
  }

  if (rank !== null && rank <= 3) badges.push('Bintang Kelas');
  const maxJump = rows.reduce((best, r) => Math.max(best, r.trend || 0), 0);
  const totalTrend = rows.reduce((sum, r) => sum + (r.trend || 0), 0);
  if (maxJump >= 8 && avg >= 65 && totalTrend >= 0 && (rank === null || rank < classSize)) badges.push('Paling Melonjak');
  const hasHighPractical = rows.some((r) => /Olahraga|PJOK|Seni|Prakarya|Kejuruan|Praktik|Lab/i.test(r.name) && r.score >= 82);
  if (hasHighPractical) badges.push('Jagoan Praktik');
  if ((state.edu?.ekskulAktif?.length || 0) >= 1 || state.edu?.kaderisasiAlumni?.aktif) badges.push('Aktif Organisasi');
  const belowKkm = rows.filter((r) => r.score < 70).length;
  if (belowKkm >= 1) badges.push('Rawan Remedial');
  return badges.slice(0, 3);
}

export function buildParentReportMoment(state, avg, isAbroad) {
  if (isAbroad) return null;
  const parents = (state.npcs || []).filter((n) => n.alive && n.group === 'parents');
  if (!parents.length) return null;
  const parent = parents.find((p) => p.gender === 'P') || parents[0];
  const trait = String(parent.trait || 'suportif').toLowerCase();
  const label = parent.role || 'Orang Tua';
  const tier = avg >= 84 ? 'high' : avg >= 68 ? 'mid' : 'low';

  let text = '';
  if (tier === 'high') {
    if (trait === 'keras kepala' || trait === 'gengsian') text = `${label} mengangguk puas, "Bagus. Pertahankan, jangan lengah semester depan."`;
    else if (trait === 'pelit') text = `${label} tersenyum tipis, "Keren juga nilaimu. Minggu depan makan enak di rumah ya."`;
    else text = `${label} memelukmu bangga melihat rapor bagusmu!`;
  } else if (tier === 'mid') {
    if (trait === 'keras kepala' || trait === 'emosional') text = `${label} melirik nilai yang sedang, "Ini belum maksimal. Tahun depan harus lebih rajin."`;
    else text = `${label} menanggapi tenang, "Lumayan stabil, tinggal dorong sedikit lagi mapel yang kurang."`;
  } else {
    if (trait === 'emosional' || trait === 'keras kepala') text = `${label} langsung mengerutkan dahi melihat nilai rapormu yang anjlok!`;
    else if (trait === 'hangat' || trait === 'suportif') text = `${label} menghela napas pelan, "Nilaimu lagi turun ya. Kamu ada kesulitan di kelas?"`;
    else text = `${label} menatap rapormu lama dan menunggu penjelasanmu.`;
  }

  return {
    parentId: parent.id,
    parentName: parent.nickname || parent.name,
    parentRole: label,
    parentTrait: parent.trait,
    tier,
    text,
    needsChoice: tier === 'low',
    resolved: tier !== 'low',
    resolvedText: null,
    choices: tier === 'low' ? [
      { id: 'honest_improve', label: 'Jujur & janji perbaiki', hint: '+Hormat ortu, +Disiplin' },
      { id: 'ask_tutor', label: 'Minta dibiayai les tambahan', hint: 'Bantu nilai, tergantung watak ortu' },
      { id: 'hide_report', label: 'Sembunyikan rapor', hint: 'Risiko ketahuan tinggi (-Kepercayaan)' }
    ] : []
  };
}

export function resolveReportParentChoice(state, choiceId) {
  const r = state?.edu?.lastReportCard;
  const pm = r?.parentMoment;
  if (!pm || pm.resolved) return { ok: false, msg: 'Momen bagi rapor sudah diselesaikan.' };
  const parent = (state.npcs || []).find((n) => n.id === pm.parentId && n.alive)
    || (state.npcs || []).find((n) => n.group === 'parents' && n.alive);
  const rng = getRng(state);

  pm.resolved = true;
  if (choiceId === 'honest_improve') {
    applyStatDelta(state, { disiplin: 4, integritas: 4, stres: 2 });
    if (parent) {
      parent.trust = clamp((parent.trust ?? 60) + 5);
      parent.respect = clamp((parent.respect ?? 60) + 4);
      parent.closeness = clamp((parent.closeness ?? 60) + 2);
    }
    pm.resolvedText = 'Kamu mengakui kekuranganmu dan berjanji memperbaiki cara belajar. Orang tua menghargai kejujuranmu.';
    addLog(state, `Saat bagi rapor, aku jujur mengakui nilai yang turun kepada ${pm.parentRole}. Mereka menghargai sikapku.`, { tone: 'good' });
    return { ok: true, msg: pm.resolvedText };
  }

  if (choiceId === 'ask_tutor') {
    const stingy = parent && ['pelit', 'keras kepala'].includes(String(parent.trait || '').toLowerCase());
    if (!stingy || rng.chance(0.45)) {
      applyStatDelta(state, { kecerdasan: 2, kebahagiaan: 2, disiplin: 2 });
      if (parent) parent.closeness = clamp((parent.closeness ?? 60) + 3);
      state.edu.attitudeTracker = state.edu.attitudeTracker || { disiplin: 0, tanggungJawab: 0, kejujuran: 0, sopanSantun: 0, kerjaSama: 0 };
      state.edu.attitudeTracker.tanggungJawab += 4;
      pm.resolvedText = `${pm.parentRole} setuju mencarikan tambahan belajar agar tahun depan nilaimu melonjak!`;
      addLog(state, `${pm.parentRole} bersedia mendukung les tambahan setelah melihat raporku.`, { tone: 'good' });
      return { ok: true, msg: pm.resolvedText };
    }
    applyStatDelta(state, { stres: 5, kebahagiaan: -3 });
    if (parent) parent.closeness = clamp((parent.closeness ?? 60) - 2);
    pm.resolvedText = `${pm.parentRole} belum menyanggupi biaya les dan memintamu belajar lebih disiplin sendiri dulu.`;
    addLog(state, `Permintaan les tambahanku ditolak ${pm.parentRole}; aku harus mengejar ketertinggalan secara mandiri.`, { tone: 'warn' });
    return { ok: true, msg: pm.resolvedText };
  }

  // hide_report
  const caught = rng.chance(0.68);
  if (caught) {
    applyStatDelta(state, { stres: 9, integritas: -7, repKeluarga: -6, kebahagiaan: -6 });
    if (parent) {
      parent.trust = clamp((parent.trust ?? 60) - 12);
      parent.closeness = clamp((parent.closeness ?? 60) - 8);
      parent.memories = parent.memories || [];
      parent.memories.unshift(`Marah karena rapor disembunyikan (${currentYear(state)})`);
    }
    pm.resolvedText = `Ketahuan! ${pm.parentRole} menemukan rapormu di dasar tas. Kepercayaan mereka turun drastis.`;
    addLog(state, `Aku nekat menyembunyikan rapor, tetapi ketahuan oleh ${pm.parentRole}. Rumah jadi tegang.`, { tone: 'bad' });
    return { ok: true, caught: true, msg: pm.resolvedText };
  }
  applyStatDelta(state, { stres: 4, integritas: -4 });
  pm.resolvedText = 'Untuk sementara rapor berhasil lolos dari pandangan rumah, tapi rasa waswas tetap menghantuimu.';
  addLog(state, 'Aku menyembunyikan raporku rapat-rapat agar tidak dimarahi di rumah.', { tone: 'warn' });
  return { ok: true, caught: false, msg: pm.resolvedText };
}

export function applyReportRemedial(state, subjectName) {
  const r = state?.edu?.lastReportCard;
  if (!r || !Array.isArray(r.rows)) return { ok: false, msg: 'Rapor tidak ditemukan.' };
  const row = r.rows.find((x) => x.name === subjectName);
  if (!row) return { ok: false, msg: 'Mata pelajaran tidak ditemukan.' };
  if (row.score >= 70) return { ok: false, msg: 'Nilai mapel ini sudah memenuhi KKM (≥ 70).' };
  if (row.remedialDone) return { ok: false, msg: 'Remedial untuk mapel ini sudah diambil.' };

  const rng = getRng(state);
  const targetMin = 70;
  const newScore = clamp(Math.max(targetMin, row.score + rng.int(7, 14)), RAPOR_CONSTANTS.SCORE_MIN, 76);
  const gain = newScore - row.score;
  row.score = newScore;
  row.remedialDone = true;
  if (r.isUni || r.isTranscript) {
    row.grade = newScore >= 75 ? 'B+' : 'B';
  }

  state.edu.prevSubjectScores = state.edu.prevSubjectScores || {};
  state.edu.prevSubjectScores[row.name] = newScore;
  r.avg = Math.round(r.rows.reduce((a, x) => a + x.score, 0) / Math.max(1, r.rows.length));
  if (r.isUni || r.isTranscript) {
    state.edu.ipk = Math.min(4.0, Math.max(1.0, +(1.2 + (r.avg / 100) * 2.85).toFixed(2)));
    r.ipk = state.edu.ipk.toFixed(2);
    r.gpa = r.ipk;
    r.standing = computeGpaStanding(state.edu.ipk);
  } else {
    state.edu.nilaiRapor = r.avg;
  }
  r.remedialSubjects = r.rows.filter((x) => x.score < 70 && !x.remedialDone).map((x) => x.name);
  r.badges = buildReportBadges(state, r.rows, r.avg, r.rank, r.classSize, Boolean(r.isTranscript), r.gpa);

  applyStatDelta(state, { stres: 3, disiplin: 3, kecerdasan: 1 });
  addLog(state, `Aku mengikuti remedial / tugas tambahan ${row.name} sehingga nilaiku naik +${gain} menjadi ${newScore} (lulus KKM).`, { tone: 'good' });
  return { ok: true, newScore, gain, msg: `Remedial ${row.name} tuntas! Nilai naik menjadi ${newScore}.` };
}

// Mesin Sebab-Akibat, Sifat Karakter, Kebiasaan, dan Dampak Kota Tahunan.
import { getCity } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, applyStatDelta } from './rules.js?v=v13';

export const TRAIT_CATALOG = {
  jujur: {
    id: 'jujur', label: 'Jujur', tone: 'good', opposite: 'licik',
    desc: 'Terbiasa berkata apa adanya dan menolak jalan pintas curang.',
    impact: 'Kepercayaan keluarga/kantor lebih cepat naik, lebih aman dari audit & skandal.',
    shadowSide: 'Tidak menikmati keuntungan dari jalan pintas tidak etis (ordal curang atau kompromi amplop).'
  },
  licik: {
    id: 'licik', label: 'Suka Berkelit', tone: 'warn', opposite: 'jujur',
    desc: 'Sering memilih cara pintas, menyontek, atau menutupi kesalahan.',
    impact: 'Lebih rawan terkena bumerang ujian, audit, atau hilangnya kepercayaan.'
  },
  disiplin: {
    id: 'disiplin', label: 'Disiplin', tone: 'good', opposite: 'penunda',
    desc: 'Konsisten menata jadwal, belajar, dan tanggung jawab harian.',
    impact: 'Performa sekolah/kerja lebih stabil dan tahan terhadap stres rutinitas.'
  },
  penunda: {
    id: 'penunda', label: 'Suka Menunda', tone: 'warn', opposite: 'disiplin',
    desc: 'Kerap mengulur kewajiban penting sampai mendekati batas.',
    impact: 'Lebih rentan memicu kejadian lanjutan seperti sakit parah atau teguran.'
  },
  hemat: {
    id: 'hemat', label: 'Hemat', tone: 'good', opposite: 'boros',
    desc: 'Terbiasa menahan keinginan sesaat dan menyiapkan dana cadangan.',
    impact: 'Tahan banting saat krisis ekonomi dan lebih siap menabung masa depan.',
    shadowSide: 'Berisiko memicu gesekan sosial saat patungan/kondangan atau menunda biaya kesehatan ringan.'
  },
  boros: {
    id: 'boros', label: 'Boros', tone: 'warn', opposite: 'hemat',
    desc: 'Mudah tergoda belanja tren dan pengeluaran impulsif.',
    impact: 'Kas lebih cepat menipis dan rawan terseret utang saat ada kebutuhan mendadak.'
  },
  peduli: {
    id: 'peduli', label: 'Empati Tinggi', tone: 'good', opposite: 'cuek',
    desc: 'Peka pada kesulitan orang di rumah maupun lingkungan sekitar.',
    impact: 'Hubungan sosial lebih hangat dan memperbesar peluang bantuan tak terduga.',
    shadowSide: 'Rentan sungkan dan lebih sering dimintai pinjaman teman, saudara, atau sumbangan.'
  },
  cuek: {
    id: 'cuek', label: 'Kurang Peka', tone: 'warn', opposite: 'peduli',
    desc: 'Cenderung menutup mata dari kesulitan orang di sekitarnya.',
    impact: 'Relasi lebih mudah renggang saat terjadi masalah keluarga atau teman.'
  },
  berbakti: {
    id: 'berbakti', label: 'Berbakti', tone: 'good', opposite: null,
    desc: 'Sering mengutamakan keluarga dan menjaga hati orang tua.',
    impact: 'Restu keluarga dan dukungan moral di masa sulit jauh lebih kuat.',
    shadowSide: 'Rawan beban Sandwich Generation & rasa bersalah saat menolak bantuan uang penuh.'
  },
  mandiri: {
    id: 'mandiri', label: 'Mandiri', tone: 'good', opposite: null,
    desc: 'Berani mengambil tanggung jawab dan mencari solusi sendiri.',
    impact: 'Lebih cepat beradaptasi saat merantau atau berganti fase hidup.',
    shadowSide: 'Enggan meminta pertolongan meski stres tinggi sehingga krisis berat terasa lebih menekan.'
  },
  gengsian: {
    id: 'gengsian', label: 'Gengsian', tone: 'warn', opposite: null,
    desc: 'Sulit menolak ajakan demi menjaga citra di mata orang lain.',
    impact: 'Stres batin dan pengeluaran sosial cenderung lebih tinggi.'
  },
  tangguh: {
    id: 'tangguh', label: 'Tangguh', tone: 'good', opposite: null,
    desc: 'Terlatih menghadapi tekanan, keterbatasan, dan cobaan hidup.',
    impact: 'Kenaikan stres berkurang saat terjadi musibah atau perubahan besar.'
  },
  cerdas_nalar: {
    id: 'cerdas_nalar', label: 'Tajam Nalar', tone: 'good', opposite: null,
    desc: 'Memiliki daya analisis tinggi (IQ >= 115) dalam membaca pola masalah.',
    impact: 'Waktu ujian lebih longgar dan petunjuk logika terbuka saat kuis.'
  },
  anak_rantau: {
    id: 'anak_rantau', label: 'Anak Rantau', tone: 'neutral', opposite: null,
    desc: 'Berani hidup terpisah dari keluarga atau kota kelahiran demi peluang.',
    impact: 'Menambah ketangguhan dan peluang karier luar daerah, namun rindu rumah terasa.'
  },
  wawasan_global: {
    id: 'wawasan_global', label: 'Wawasan Global', tone: 'good', opposite: null,
    desc: 'Memiliki pengalaman studi atau karier lintas negara.',
    impact: 'Membuka peluang karier internasional dan menaikkan nilai tawar profesional.'
  },
  pelanggar_ikatan: {
    id: 'pelanggar_ikatan', label: 'Pelanggar Ikatan', tone: 'bad', opposite: null,
    desc: 'Tercatat melanggar kewajiban pulang beasiswa ikatan dinas.',
    impact: 'Masuk daftar hitam ASN/BUMN, reputasi keluarga/sosial turun, dan stres meningkat.'
  }
};

export function ensureCausalState(state) {
  if (!state?.char) return;
  if (!Array.isArray(state.char.traits)) state.char.traits = [];
  if (!Array.isArray(state.char.flags)) state.char.flags = [];
  if (!Array.isArray(state.char.traitLog)) state.char.traitLog = [];
  if (!Array.isArray(state.char.decisionLog)) state.char.decisionLog = [];
  if (!state.char.habitScore || typeof state.char.habitScore !== 'object') {
    state.char.habitScore = {
      jujur: 0, licik: 0, disiplin: 0, penunda: 0,
      hemat: 0, boros: 0, peduli: 0, cuek: 0,
      berbakti: 0, mandiri: 0, gengsian: 0, tangguh: 0
    };
  }
  if (typeof state.char.healthyBoundaryCount !== 'number') {
    state.char.healthyBoundaryCount = 0;
  }
}

export function recordHealthyBoundary(state, opts = {}) {
  ensureCausalState(state);
  const traits = state.char.traits || [];
  const hasDebtForFamily = Boolean(opts.tookDebt);
  if (hasDebtForFamily) return { unlocked: false, count: state.char.healthyBoundaryCount };
  state.char.healthyBoundaryCount += 1;
  const already = state.char.flags.includes('berbatas_sehat');
  if (!already && traits.includes('Berbakti') && state.char.healthyBoundaryCount >= 2) {
    state.char.flags.push('berbatas_sehat');
    addLog(
      state,
      'Aku belajar tetap berbakti pada keluarga dengan batas sehat — membantu semampunya tanpa mengorbankan kestabilan keuanganku sendiri.',
      { tone: 'good', originSummary: opts.originSummary || 'Konsisten menjaga batas finansial keluarga' }
    );
    return { unlocked: true, count: state.char.healthyBoundaryCount };
  }
  return { unlocked: false, count: state.char.healthyBoundaryCount };
}

export function getTraitMetaByLabel(label) {
  const low = String(label || '').toLowerCase();
  return Object.values(TRAIT_CATALOG).find((t) => t.label.toLowerCase() === low || t.id === low) || null;
}

export function grantTrait(state, traitId, opts = {}) {
  ensureCausalState(state);
  const meta = TRAIT_CATALOG[traitId];
  if (!meta) return null;

  const year = currentYear(state);
  const age = state.char.age || 0;
  let flippedFrom = null;

  if (meta.opposite) {
    const opp = TRAIT_CATALOG[meta.opposite];
    if (opp && state.char.traits.includes(opp.label)) {
      state.char.traits = state.char.traits.filter((x) => x !== opp.label);
      flippedFrom = opp.label;
    }
  }

  if (state.char.traits.includes(meta.label)) return null;

  state.char.traits.push(meta.label);
  const logEntry = {
    id: meta.id,
    label: meta.label,
    tone: meta.tone,
    desc: meta.desc,
    impact: meta.impact,
    age,
    year,
    reason: opts.reason || 'Terbentuk dari rangkaian pilihan hidupmu.',
    originId: opts.originId || null,
    originSummary: opts.originSummary || null,
    flippedFrom
  };
  state.char.traitLog.unshift(logEntry);
  state.char.traitLog = state.char.traitLog.slice(0, 24);

  if (!opts.silent) {
    const msg = flippedFrom
      ? `Sifatmu berubah dari "${flippedFrom}" menjadi "${meta.label}" karena kebiasaan barumu.`
      : `Sifat baru terbentuk: "${meta.label}" — ${meta.desc}`;
    addLog(state, msg, {
      tone: meta.tone === 'bad' ? 'bad' : meta.tone === 'warn' ? 'warn' : 'good',
      originId: opts.originId || null,
      originSummary: opts.originSummary || `${opts.reason || 'Perubahan kebiasaan'}`
    });
  }
  return logEntry;
}

export function recordDecisionTurnpoint(state, { title, choiceLabel, age, year, originId, impact }) {
  ensureCausalState(state);
  state.char.decisionLog.unshift({
    title,
    choiceLabel,
    age: age ?? state.char.age,
    year: year ?? currentYear(state),
    originId: originId || null,
    impact: impact || ''
  });
  state.char.decisionLog = state.char.decisionLog.slice(0, 18);
}

export function addHabitSignals(state, signals = {}, originMeta = {}) {
  ensureCausalState(state);
  const hs = state.char.habitScore;
  const newlyFormed = [];
  const THRESHOLD = 3;
  const year = currentYear(state);
  if (!state.char.traitFlipYear || typeof state.char.traitFlipYear !== 'object') {
    state.char.traitFlipYear = {};
  }

  for (const [k, delta] of Object.entries(signals)) {
    if (!delta || !(k in hs)) continue;
    hs[k] = clamp((hs[k] || 0) + delta, 0, 20);

    // Kurangi sifat berlawanan secara alami bila ada
    const opp = TRAIT_CATALOG[k]?.opposite;
    if (opp && opp in hs && delta > 0) {
      hs[opp] = Math.max(0, (hs[opp] || 0) - Math.max(1, Math.floor(delta / 2)));
    }

    if (hs[k] >= THRESHOLD && TRAIT_CATALOG[k]) {
      const oppLabel = opp ? TRAIT_CATALOG[opp]?.label : null;
      const hasOpp = Boolean(oppLabel && state.char.traits.includes(oppLabel));
      const pairKey = opp ? [k, opp].sort().join(':') : null;
      if (hasOpp) {
        const diff = (hs[k] || 0) - (hs[opp] || 0);
        const lastFlip = pairKey ? state.char.traitFlipYear[pairKey] : undefined;
        const onCooldown = lastFlip !== undefined && (year - lastFlip) < 2;
        if (diff < 2 || (onCooldown && diff < 5)) continue;
      }
      const formed = grantTrait(state, k, {
        reason: originMeta.reason || originMeta.originSummary || 'Pola pilihan yang berulang.',
        originId: originMeta.originId || null,
        originSummary: originMeta.originSummary || null
      });
      if (formed) {
        if (hasOpp && opp) {
          hs[opp] = Math.min(hs[opp] || 0, 1);
          if (pairKey) state.char.traitFlipYear[pairKey] = year;
        }
        newlyFormed.push(formed);
      }
    }
  }
  return newlyFormed;
}

export function addHabitSignal(state, key, delta = 1, originMeta = {}) {
  if (!key || !delta) return [];
  return addHabitSignals(state, { [key]: delta }, originMeta);
}

// Menarik sinyal sifat otomatis dari efek statistik & teks pilihan pertanyaan
export function inferSignalsFromOutcome(title = '', choiceLabel = '', eff = {}) {
  const sig = {};
  const txt = `${title} ${choiceLabel}`.toLowerCase();
  const st = eff.stats || {};

  if ((st.integritas || 0) >= 4 || /(jujur|kembalikan|tolak.*nyontek|tolak.*joki|serahkan ke guru|akui)/.test(txt)) sig.jujur = 2;
  if ((st.integritas || 0) <= -4 || /(nyontek|contek|joki|curang|tiru tanda tangan|sembunyikan|bohong|amplop|suap|hoaks|gosip)/.test(txt)) sig.licik = 2;

  if ((st.disiplin || 0) >= 4 || /(jadwal|latihan|rutin|servis|sikat gigi|rapikan|riset|olahraga)/.test(txt)) sig.disiplin = 1;
  if ((st.disiplin || 0) <= -3 || /(abaikan|tunda|bolos|begadang|nanti saja|malas|pura-pura)/.test(txt)) sig.penunda = 2;

  if ((eff.cash || 0) > 0 && /(celengan|tabung|hemat|dana darurat|simpan|sisihkan)/.test(txt)) sig.hemat = 2;
  if ((eff.cash || 0) < 0 && /(tren|borong|habiskan|impulsif|traktir|gaya hidup|jajan borongan)/.test(txt)) sig.boros = 2;
  if (/(gengsi|pamer|tidak ketinggalan|biar kelihatan keren|ikut semua)/.test(txt)) sig.gengsian = 2;

  if ((st.empati || 0) >= 4 || /(bela|bagi|bantu|donasi|menolong|dengarkan|maaf|damai|rawat)/.test(txt)) sig.peduli = 2;
  if ((st.empati || 0) <= -3 || /(ejek|tertawakan|diam menghindar|makan.*sendiri|menjauh|tolak bantu)/.test(txt)) sig.cuek = 2;

  if ((eff.relGroup === 'parents' && (eff.relDelta || 0) >= 5) || /(orang tua|ibu|ayah|bantu.*rumah|pulang|menelepon)/.test(txt)) sig.berbakti = 1;
  if (/(merantau|mandiri|cari uang sendiri|paruh waktu|solusi sendiri|pisah rumah|tanggung jawab)/.test(txt)) sig.mandiri = 1;
  if (/(tahan sakit|bertahan|tegar|sabar|hadap|perjuangkan)/.test(txt)) sig.tangguh = 1;

  return sig;
}

export function getActiveTraitEffects(state) {
  const traits = state?.char?.traits || [];
  const flags = state?.char?.flags || [];
  const isBerbakti = traits.includes('Berbakti');
  const isPeduli = traits.includes('Empati Tinggi');
  const isMandiri = traits.includes('Mandiri');
  const isHemat = traits.includes('Hemat');
  const isJujur = traits.includes('Jujur');
  const hasHealthyBoundary = flags.includes('berbatas_sehat');

  const shadowEffects = [];
  for (const label of traits) {
    const meta = getTraitMetaByLabel(label);
    if (meta?.shadowSide) {
      shadowEffects.push({ id: meta.id, label: meta.label, shadowSide: meta.shadowSide });
    }
  }

  return {
    stressMult: traits.includes('Tangguh') ? 0.78 : traits.includes('Gengsian') ? 1.15 : 1.0,
    crisisStressMult: isMandiri ? 1.18 : 1.0,
    examBonus: (traits.includes('Disiplin') ? 4 : 0) + (traits.includes('Tajam Nalar') ? 3 : 0) - (traits.includes('Suka Menunda') ? 3 : 0),
    jobBonus: (traits.includes('Disiplin') ? 6 : 0) + (isMandiri ? 5 : 0) + (isJujur ? 4 : 0) - (traits.includes('Suka Berkelit') ? 6 : 0),
    relBonus: (isPeduli ? 2 : 0) + (isBerbakti ? 2 : 0) - (traits.includes('Kurang Peka') ? 2 : 0),
    saveBonus: isHemat ? 0.08 : traits.includes('Boros') ? -0.06 : 0,
    hasRiskFlag: traits.includes('Suka Menunda') || traits.includes('Suka Berkelit') || traits.includes('Boros'),
    sandwichRisk: isBerbakti,
    guiltPenaltyMult: isBerbakti ? (hasHealthyBoundary ? 0.45 : 1.0) : 0,
    empathyRequestRisk: isPeduli,
    sungkanBorrowRisk: isPeduli,
    reluctantToAskHelp: isMandiri,
    frugalSocialFriction: isHemat,
    honestNoShortcut: isJujur,
    hasHealthyBoundary,
    shadowEffects
  };
}

// Efek tahunan kota kelahiran / tempat tinggal saat ini (plus & minus nyata di setiap umur)
export function applyAnnualCityEffect(state) {
  if (Number(state?.char?.inPrison) > 0) return;
  if (state?.char?.country && state.char.country !== 'Indonesia') return;
  const city = getCity(state.char.cityId);
  if (!city) return;
  const rng = getRng(state);
  const delta = {};

  if (city.healthDelta) {
    const hShift = city.healthDelta > 0
      ? (rng.chance(0.75) ? Math.ceil(city.healthDelta) : 0)
      : (rng.chance(0.7) ? Math.floor(city.healthDelta) : 0);
    if (hShift) delta.kesehatan = hShift;
  }

  if (city.stressDelta) {
    const sShift = city.stressDelta > 0
      ? Math.round(city.stressDelta)
      : Math.round(city.stressDelta);
    if (sShift && state.char.age >= 6) delta.stres = sShift;
  }

  if (city.communityBonus && state.char.age >= 6) {
    if (city.communityBonus >= 2 && rng.chance(0.45)) delta.repKampung = 2;
    else if (city.communityBonus < 0 && rng.chance(0.35)) delta.repKampung = -1;
  }

  if (city.eduBonus && (state.edu?.statusAktif === 'aktif_sekolah' || state.edu?.statusAktif === 'aktif_kuliah')) {
    if (city.eduBonus >= 6 && rng.chance(0.45)) delta.kecerdasan = 1;
    else if (city.eduBonus <= -5 && rng.chance(0.35)) delta.disiplin = 1; // perjuangan akses terbatas melatih daya juang
  }

  if (Object.keys(delta).length) applyStatDelta(state, delta);
}

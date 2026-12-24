import { GAMEPLAY_CONSTANTS, SIM_GOLONGAN, SIM_EXAMS } from '../data/sim-data.js?v=v13';
import { eraCost, rp } from '../data/eras.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { currentYear, applyStatDelta, getParents, isInPrison } from './rules.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { spendMoney } from './finance-engine.js?v=v13';
import { LIFESTYLE_DEFAULT_ID, getLifestyleById } from '../data/finance-data.js?v=v13';
import { ensureWniAdultState, isBpjsActive } from './wni-adult-engine.js?v=v13';

export function ensureLicenseState(state) {
  if (!state.char.licenses) {
    state.char.licenses = { ktp: false, ktpYear: null, ktpMissed: false, kia: false, ikd: false, ikdQrVerified: false, ikdNeedsReverify: false, ikdDeviceId: 'hp_utama', npwp: false, npwpMode: 'nik_coretax', simC: false, simCTembak: false, simA: false, paspor: false, sims: {}, simFailedYear: {} };
  }
  const lic = state.char.licenses;
  if (!lic.sims) lic.sims = {};
  if (!lic.simFailedYear) lic.simFailedYear = {};
  if (typeof lic.kia !== 'boolean') lic.kia = false;
  if (typeof lic.ikd !== 'boolean') lic.ikd = false;
  if (typeof lic.ikdQrVerified !== 'boolean') lic.ikdQrVerified = false;
  if (typeof lic.ikdNeedsReverify !== 'boolean') lic.ikdNeedsReverify = false;
  if (typeof lic.ikdDeviceId !== 'string') lic.ikdDeviceId = 'hp_utama';
  if (typeof lic.npwp !== 'boolean') lic.npwp = false;
  if (!lic.npwpMode) lic.npwpMode = currentYear(state) >= 2025 ? 'nik_coretax' : 'kartu_npwp';
  // Backward sync with legacy simC / simA flags
  if (lic.simC && !lic.sims.C) lic.sims.C = { obtainedYear: currentYear(state) - 1, obtainedAge: Math.max(15, state.char.age - 1) };
  if (lic.simA && !lic.sims.A) lic.sims.A = { obtainedYear: currentYear(state) - 1, obtainedAge: Math.max(17, state.char.age - 1) };
  return lic;
}

export function issueKia(state) {
  const lic = ensureLicenseState(state);
  if (state.char.age >= GAMEPLAY_CONSTANTS.KTP_MIN_AGE) {
    return { ok: false, msg: 'KIA (Kartu Identitas Anak) hanya untuk usia di bawah 17 tahun. Gunakan e-KTP.' };
  }
  if (lic.kia) return { ok: false, msg: 'Kamu sudah memiliki KIA.' };
  lic.kia = true;
  lic.kiaYear = currentYear(state);
  addLog(state, 'Orang tuaku membantuku mengurus Kartu Identitas Anak (KIA) di Dukcapil.', { tone: 'good' });
  return { ok: true, msg: 'KIA resmi terbit!' };
}

export function activateIkd(state, { scannedAtDukcapil = false } = {}) {
  const lic = ensureLicenseState(state);
  ensureWniAdultState(state);
  if (!lic.ktp) {
    return { ok: false, msg: 'Wajib memiliki e-KTP terlebih dahulu sebelum mengaktifkan IKD.' };
  }
  if (!scannedAtDukcapil) {
    return { ok: false, msg: 'Aktivasi IKD tetap mewajibkan scan QR fisik bersama petugas Dukcapil/MPP.' };
  }
  lic.ikd = true;
  lic.ikdQrVerified = true;
  lic.ikdNeedsReverify = false;
  lic.ikdYear = currentYear(state);
  addLog(state, 'Aku melakukan scan QR fisik di Dukcapil/MPP dan berhasil mengaktifkan Identitas Kependudukan Digital (IKD) di ponsel.', { tone: 'good' });
  return { ok: true, msg: 'IKD aktif & terverifikasi QR Dukcapil!' };
}

export function switchPhoneDevice(state, newDeviceId = `hp_${Date.now()}`) {
  const lic = ensureLicenseState(state);
  lic.ikdDeviceId = newDeviceId;
  if (lic.ikd) {
    lic.ikdNeedsReverify = true;
    lic.ikdQrVerified = false;
    addLog(state, 'Karena ganti ponsel, aplikasi IKD perlu verifikasi ulang scan QR fisik ke Dukcapil/MPP.', { tone: 'warn' });
    return { ok: true, needsReverify: true, msg: 'Ganti HP terdeteksi: IKD wajib verifikasi ulang di Dukcapil/MPP.' };
  }
  return { ok: true, needsReverify: false, msg: 'Perangkat ponsel diperbarui.' };
}

export function checkSkckEligibility(state) {
  const year = currentYear(state);
  if (state.char.country && state.char.country !== 'Indonesia') {
    return { ok: false, reason: 'Pengurusan SKCK kepolisian RI hanya untuk domisili di Indonesia.' };
  }
  if (year >= 2024 && !isBpjsActive(state)) {
    return { ok: false, reason: 'Mulai 2024, penerbitan SKCK mewajibkan kepesertaan BPJS Kesehatan aktif.' };
  }
  return { ok: true };
}

export function hasSim(state, simId) {
  if (!simId) return true;
  const lic = ensureLicenseState(state);
  if (lic.sims[simId]) return true;
  if (simId === 'C' && lic.simC) return true;
  if (simId === 'A' && lic.simA) return true;
  return false;
}

export function simHeldYears(state, simId) {
  const lic = ensureLicenseState(state);
  const rec = lic.sims[simId];
  if (!rec) return 0;
  return Math.max(0, currentYear(state) - (rec.obtainedYear ?? currentYear(state)));
}

export function getSimMeta(simId) {
  return SIM_GOLONGAN.find((g) => g.id === simId) || null;
}

export function getSimEligibility(state, simObj) {
  const lic = ensureLicenseState(state);
  const year = currentYear(state);
  const age = state.char.age;

  if (lic.sims[simObj.id]) {
    return { ok: false, owned: true, obtainedYear: lic.sims[simObj.id].obtainedYear, reason: `Dimiliki (${lic.sims[simObj.id].obtainedYear})` };
  }
  if (!lic.ktp) {
    return { ok: false, owned: false, reason: 'Wajib punya KTP terlebih dahulu' };
  }
  if (year >= 2024 && (!state.char.country || state.char.country === 'Indonesia') && !isBpjsActive(state)) {
    return { ok: false, owned: false, reason: 'Mulai 2024, pembuatan SIM modern mewajibkan BPJS Kesehatan aktif' };
  }
  if (age < simObj.minAge) {
    return { ok: false, owned: false, reason: `Umur minimal ${simObj.minAge} tahun` };
  }
  if (simObj.reqAny && simObj.reqAny.length) {
    const met = simObj.reqAny.some((reqId) => hasSim(state, reqId) && simHeldYears(state, reqId) >= (simObj.reqYears || 1));
    if (!met) {
      const names = simObj.reqAny.map((id) => getSimMeta(id)?.label || id).join(' atau ');
      return { ok: false, owned: false, reason: `Wajib punya ${names} minimal ${simObj.reqYears || 1} tahun` };
    }
  }
  if (lic.simFailedYear[simObj.id] === year) {
    return { ok: false, owned: false, reason: 'Gagal ujian tahun ini — ulang tahun depan' };
  }
  return { ok: true, owned: false, reason: null };
}

export function issueKtp(state, viaActivity = false) {
  if (isInPrison(state)) {
    return { ok: false, msg: 'Tidak bisa mengurus e-KTP selama menjalani masa tahanan.' };
  }
  const lic = ensureLicenseState(state);
  const year = currentYear(state);
  if (state.char.age < GAMEPLAY_CONSTANTS.KTP_MIN_AGE) {
    return { ok: false, msg: `KTP baru bisa dibuat saat berumur ${GAMEPLAY_CONSTANTS.KTP_MIN_AGE} tahun.` };
  }
  if (lic.ktp) {
    return { ok: false, msg: 'Kamu sudah memiliki KTP.' };
  }

  const wasLate = Boolean(viaActivity && (state.char.age > GAMEPLAY_CONSTANTS.KTP_MIN_AGE || lic.ktpMissed));
  lic.ktp = true;
  lic.ktpYear = year;
  lic.ktpMissed = false;

  const ktpLabel = year >= 2011 ? 'e-KTP' : 'KTP';
  if (wasLate) {
    applyStatDelta(state, {
      stres: GAMEPLAY_CONSTANTS.KTP_MISSED_STRESS,
      kebahagiaan: GAMEPLAY_CONSTANTS.KTP_MISSED_HAPPY
    });
    addLog(
      state,
      `Aku akhirnya mengurus ${ktpLabel} terlambat di kantor Dukcapil. Petugas Dukcapil sempat memarahiku cukup keras karena baru mengurusnya sekarang, tapi akhirnya ${ktpLabel}-ku terbit juga!`,
      { tone: 'warn' }
    );
    return {
      ok: true,
      late: true,
      msg: `${ktpLabel} terbit setelah dimarahi petugas Dukcapil!`,
      openSimAfter: true
    };
  }

  addLog(state, `Aku melakukan perekaman di kantor Dukcapil tepat di umur 17 tahun dan resmi memiliki ${ktpLabel}! Sekarang aku memenuhi syarat melamar pekerjaan, membuka Rekening Bank reguler, dan membuat SIM.`, { tone: 'good' });
  return {
    ok: true,
    late: false,
    msg: `${ktpLabel} resmi terbit! Akses Buka Rekening Bank reguler, melamar kerja, & SIM kini terbuka.`,
    openSimAfter: true
  };
}

export function startSimExam(state, simId, payment = {}) {
  if (isInPrison(state)) {
    return { ok: false, msg: 'Tidak bisa mengikuti ujian SIM selama menjalani masa tahanan.' };
  }
  const simObj = getSimMeta(simId);
  if (!simObj) return { ok: false, msg: 'Golongan SIM tidak ditemukan.' };
  const elig = getSimEligibility(state, simObj);
  if (!elig.ok) return { ok: false, msg: elig.reason };

  const cost = eraCost(simObj.cost, currentYear(state));
  const pay = processPayment(state, cost, payment.mode || 'self', payment.selfAmount || 0, `Ujian ${simObj.label}`);
  if (!pay.ok) return pay;

  const qs = SIM_EXAMS[simObj.id] || SIM_EXAMS.C;
  return {
    ok: true,
    openModal: 'sim_exam_modal',
    simId: simObj.id,
    simLabel: simObj.label,
    vehicle: simObj.vehicle,
    questions: qs
  };
}

export function completeSimExam(state, simId, correct, total) {
  const lic = ensureLicenseState(state);
  const simObj = getSimMeta(simId);
  const year = currentYear(state);
  const passed = correct >= GAMEPLAY_CONSTANTS.SIM_PASS_MIN;

  if (passed) {
    lic.sims[simId] = { obtainedYear: year, obtainedAge: state.char.age };
    if (simId === 'C') lic.simC = true;
    if (simId === 'A') lic.simA = true;
    delete lic.simFailedYear[simId];
    applyStatDelta(state, { kebahagiaan: 6, disiplin: 2 });
    addLog(state, `Aku lulus ujian ${simObj.label} (${simObj.vehicle}) dengan skor ${correct}/${total}! ${simObj.label} resmi tercetak.`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: `LULUS! ${simObj.label} Terbit`,
        body: `Skor ujianmu ${correct}/${total} (minimal ${GAMEPLAY_CONSTANTS.SIM_PASS_MIN}). Kamu sekarang sah mengemudikan ${simObj.vehicle.toLowerCase()}.`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  lic.simFailedYear[simId] = year;
  applyStatDelta(state, { stres: 5, kebahagiaan: -4 });
  addLog(state, `Aku gagal ujian ${simObj.label} (benar ${correct}/${total}, minimal ${GAMEPLAY_CONSTANTS.SIM_PASS_MIN}). Aku bisa mengulang di tahun depan.`, { tone: 'warn' });
  return {
    ok: false,
    resultCard: {
      title: `Belum Lulus ${simObj.label}`,
      body: `Skormu ${correct}/${total} (syarat lulus minimal ${GAMEPLAY_CONSTANTS.SIM_PASS_MIN}/${total}). Kamu boleh mengulang ujian di tahun berikutnya.`,
      barLabel: 'Stres',
      barValue: state.char.hidden.stres
    }
  };
}

export function getRequiredSimForVehicle(v) {
  if (!v) return null;
  if (v.reqSim !== undefined) return v.reqSim;
  if (v.type === 'sepeda') return null;
  if (v.type === 'motor') return 'C';
  if (v.type === 'mobil') return 'A';
  if (v.type === 'truk' || v.type === 'bus') return 'BI';
  return null;
}

export function checkAnnualTilang(state) {
  if (isInPrison(state)) return false;
  if (state?.char?.country && state.char.country !== 'Indonesia') return false;
  const rng = getRng(state);
  const vehicles = state.finance.vehicles || [];
  const unlicensed = vehicles.find((v) => {
    const req = getRequiredSimForVehicle(v);
    return req && !hasSim(state, req);
  });
  if (!unlicensed) return false;

  if (rng.chance(GAMEPLAY_CONSTANTS.TILANG_CHANCE)) {
    const reqId = getRequiredSimForVehicle(unlicensed);
    const reqLabel = getSimMeta(reqId)?.label || `SIM ${reqId}`;
    const fine = eraCost(GAMEPLAY_CONSTANTS.TILANG_FINE, currentYear(state));
    spendMoney(state, 'Tilang', `Denda tilang ${unlicensed.name} tanpa ${reqLabel}`, fine, { mandatory: true });
    applyStatDelta(state, { stres: GAMEPLAY_CONSTANTS.TILANG_STRESS, kebahagiaan: -4 });
    addLog(
      state,
      `Kena tilang! Aku terjaring razia lalu lintas saat mengemudikan ${unlicensed.name} tanpa ${reqLabel}. Aku dikenai denda ${rp(fine)} dan stresku naik (+${GAMEPLAY_CONSTANTS.TILANG_STRESS}).`,
      { tone: 'bad' }
    );
    return true;
  }
  return false;
}

export function setLivingArrangement(state, withParents) {
  const parents = getParents(state);
  if (state.char.age < 18) return { ok: false, msg: 'Pilihan pisah rumah mulai terbuka di umur 18 tahun.' };
  if (withParents && !parents.length) return { ok: false, msg: 'Orang tua sudah tiada.' };
  if (withParents && state.char.kkStatus === 'dicoret') return { ok: false, msg: 'Tidak bisa tinggal bersama orang tua saat status masih dicoret dari KK.' };

  const wasWithParents = state.char.livingWithParents;
  state.char.livingWithParents = Boolean(withParents);
  state.char.livingChoicePrompted = true;
  if (wasWithParents && !withParents) {
    state.finance.lifestyle = LIFESTYLE_DEFAULT_ID;
  }
  if (withParents) {
    addLog(state, 'Aku memutuskan tetap tinggal bersama orang tua untuk menjaga kedekatan keluarga (+3 hubungan/tahun).', { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Tinggal Bersama Orang Tua',
        body: 'Kamu tinggal satu rumah dengan orang tua. Hubungan dengan keluarga bertambah +3 setiap tahun.',
        barLabel: 'Reputasi Keluarga',
        barValue: state.char.reputation.keluarga
      }
    };
  }
  const defTier = getLifestyleById(LIFESTYLE_DEFAULT_ID);
  const scaledDefCost = eraCost(defTier.cost, currentYear(state));
  addLog(state, 'Aku memutuskan pisah rumah dan hidup mandiri di tempat tinggalku sendiri (−3 hubungan keluarga/tahun jika jarang berkunjung).');
  return {
    ok: true,
    resultCard: {
      title: 'Pisah Rumah (Mandiri)',
      body: `Kamu resmi tinggal terpisah dari orang tua. Pilihan Gaya Hidup di menu Aset kini terbuka (awal: ${defTier.name}, ${rp(scaledDefCost)}/th).`,
      barLabel: 'Kebahagiaan',
      barValue: state.char.stats.kebahagiaan
    }
  };
}

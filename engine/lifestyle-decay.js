import { eraCost, rp } from '../data/eras.js?v=v13';
import { getAbroadEconomyProfile } from '../data/abroad-jobs-data.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog } from './journal.js?v=v13';
import { applyStatDelta, currentYear, normalizeIllnesses, hasIllness, addIllness, isInPrison } from './rules.js?v=v13';
import { spendMoney } from './finance-engine.js?v=v13';

export function ensureLifestyleState(state) {
  if (!state.char.lastDone) {
    const a = state.char.age || 0;
    state.char.lastDone = {
      exercise: a,
      studyOrRead: a,
      grooming: a,
      leisure: a,
      worship: a,
      social: a,
      healthCheck: a
    };
  }
  if (!Array.isArray(state.char.ownedBooks)) state.char.ownedBooks = [];
  normalizeIllnesses(state);
}

export function markActivityDone(state, key) {
  ensureLifestyleState(state);
  state.char.lastDone[key] = state.char.age;
}

export function evaluateLifestyleDecay(state) {
  ensureLifestyleState(state);
  const age = state.char.age;
  const year = currentYear(state);
  const rng = getRng(state);
  const ld = state.char.lastDone;
  const ws = state.weeklySchedule || {};

  // Sync from Jadwal Mingguan (168 jam)
  if (age >= 6) {
    if ((ws.olahraga || 0) >= 5) ld.exercise = age;
    if ((ws.belajar_mandiri || 0) >= 5 || (ws.les || 0) >= 4 || ['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif)) ld.studyOrRead = age;
    if ((ws.ibadah || 0) >= 5) ld.worship = age;
    if ((ws.teman || 0) >= 7) ld.social = age;
    if ((ws.hobi || 0) >= 5) ld.leisure = age;
  }

  // 1. Lama tidak olahraga (usia 10+) -> kesehatan & atletisme turun
  const noEx = age - (ld.exercise ?? age);
  if (age >= 10 && noEx >= 2) {
    const drop = Math.min(8, 2 + noEx);
    applyStatDelta(state, { kesehatan: -drop, atletisme: -4, stres: 2 });
    if (noEx === 2 || noEx % 3 === 0) {
      addLog(state, `Tubuhku terasa kaku dan mudah lelah karena sudah ${noEx} tahun tidak pernah berolahraga.`, { tone: 'warn' });
    }
  }

  // 2. Lama tidak membaca / mengasah otak (usia 8+) -> kecerdasan turun
  const noRead = age - (ld.studyOrRead ?? age);
  if (age >= 8 && noRead >= 2) {
    const drop = Math.min(6, 1 + noRead);
    applyStatDelta(state, { kecerdasan: -drop });
    if (noRead === 2 || noRead % 3 === 0) {
      addLog(state, `Pikiranku terasa agak tumpul karena sudah ${noRead} tahun tidak membaca buku atau mempelajari hal baru.`, { tone: 'warn' });
    }
  }

  // 3. Lama tidak merawat diri / cukur / salon (usia 13+) -> penampilan turun
  const noGroom = age - (ld.grooming ?? age);
  if (age >= 13 && noGroom >= 3) {
    const drop = Math.min(7, 2 + Math.floor(noGroom / 2));
    applyStatDelta(state, { penampilan: -drop });
    if (noGroom === 3 || noGroom % 4 === 0) {
      addLog(state, `Penampilanku tampak kurang terawat karena sudah ${noGroom} tahun tidak potong rambut atau merawat diri.`, { tone: 'warn' });
    }
  }

  // 4. Lama tidak hiburan / rekreasi (usia 6+) -> kebahagiaan turun, stres naik
  const noFun = age - (ld.leisure ?? age);
  if (age >= 6 && noFun >= 2) {
    const drop = Math.min(9, 3 + noFun);
    applyStatDelta(state, { kebahagiaan: -drop, stres: 6 });
    if (noFun === 2 || noFun % 3 === 0) {
      addLog(state, `Hari-hariku terasa jenuh dan kering karena sudah ${noFun} tahun tidak pernah rekreasi atau bersantai.`, { tone: 'warn' });
    }
  }

  // 5. Lama tidak ibadah / spiritual (usia 12+) -> keimanan turun
  const noPray = age - (ld.worship ?? age);
  if (age >= 12 && noPray >= 2) {
    applyStatDelta(state, { keimanan: -Math.min(10, 3 + noPray * 2), stres: 2 });
  }

  // 6. Lama mengisolasi diri dari pergaulan (usia 10+) -> bahagia & reputasi turun
  const noSoc = age - (ld.social ?? age);
  if (age >= 10 && noSoc >= 2) {
    applyStatDelta(state, { kebahagiaan: -4, repKampung: -3 });
  }

  // 7. Lama tidak periksa kesehatan di usia 35+ -> risiko penyakit diam-diam + biaya rawat sesuai status BPJS
  const noCheck = age - (ld.healthCheck ?? age);
  if (age >= 35 && noCheck >= 4) {
    applyStatDelta(state, { kesehatan: -4 });
    if (rng.chance(0.22) && state.char.illnesses.length < 2) {
      const hiddenIll = rng.pick(['Hipertensi', 'Kolesterol Tinggi', 'Diabetes Ringan']);
      if (!hasIllness(state, hiddenIll)) {
        addIllness(state, hiddenIll, { diagnosedYear: year, severity: 'sedang' });
        const abroadNow = Boolean(state.char.country && state.char.country !== 'Indonesia');
        const bpjsSt = state.char.bpjsStatus || 'tidak_punya';
        const isActiveBpjs = ['ppu', 'mandiri_aktif', 'pbi_aktif'].includes(bpjsSt) && !abroadNow;
        const hasAbroadEmployerIns = abroadNow && Boolean(state.career?.jobId && state.career?.isAbroadJob);
        const needsInpatient = rng.chance(0.45);
        const partialRestricted = Boolean(state.char.bpjsPartialRestriction);
        let medCost = 0;
        let medNote = '';
        if (hasAbroadEmployerIns) {
          const econ = getAbroadEconomyProfile(state.char.country);
          const rawAbroad = eraCost(needsInpatient ? 6500000 : 1400000, year) * (econ.livingCostMult || 1.8);
          medCost = Math.round(rawAbroad * (1 - (econ.healthInsuranceDiscount || 0.78)));
          medNote = `Biaya ringan ${rp(medCost)} karena ditanggung asuransi kesehatan kantor di ${state.char.country}.`;
        } else if (isActiveBpjs && (!needsInpatient || !partialRestricted)) {
          medCost = eraCost(needsInpatient ? 450000 : 120000, year);
          medNote = `Biaya ringan ${rp(medCost)} karena ditanggung BPJS aktif.`;
        } else if (isActiveBpjs && needsInpatient && partialRestricted) {
          medCost = eraCost(5200000, year);
          medNote = `Rawat inap tidak ditanggung (pembatasan KRIS akibat tunggakan): biaya ${rp(medCost)}.`;
        } else if (abroadNow) {
          const econ = getAbroadEconomyProfile(state.char.country);
          medCost = Math.round(eraCost(needsInpatient ? 6500000 : 1400000, year) * (econ.livingCostMult || 1.8));
          medNote = `Tanpa asuransi kantor aktif di ${state.char.country}, biaya ${needsInpatient ? 'rawat inap' : 'berobat'} membengkak menjadi ${rp(medCost)}.`;
        } else {
          medCost = eraCost(needsInpatient ? 6500000 : 1400000, year);
          medNote = `Tanpa BPJS aktif (${bpjsSt}), biaya ${needsInpatient ? 'rawat inap' : 'berobat'} membengkak menjadi ${rp(medCost)}.`;
        }
        spendMoney(state, 'Kesehatan', `Penanganan awal ${hiddenIll}`, medCost, { mandatory: true, year });
        addLog(state, `Karena sudah ${noCheck} tahun tidak pernah periksa kesehatan, tubuhku mendadak drop dengan gejala ${hiddenIll}. ${medNote}`, { tone: 'bad' });
      }
    }
  }

  // 8. Kebiasaan buruk aktif: Merokok, Alkohol, Judi Online, Begadang kronis
  const imprisoned = isInPrison(state);
  if (state.char.addictions.includes('Rokok')) {
    const cigCost = eraCost(3200000, year);
    if (!imprisoned) {
      spendMoney(state, 'Gaya Hidup', 'Pengeluaran kebiasaan merokok tahunan', cigCost, { mandatory: true });
    }
    applyStatDelta(state, { kesehatan: -6, penampilan: -2, atletisme: -4 });
    if (!imprisoned && rng.chance(0.28)) {
      addLog(state, `Kebiasaan merokokku mulai menggerogoti napas dan menghabiskan sekitar ${rp(cigCost)} setahun.`, { tone: 'warn' });
    }
    if (age >= 38 && rng.chance(0.14) && !hasIllness(state, 'Gangguan Paru Kronis')) {
      addIllness(state, 'Gangguan Paru Kronis', { diagnosedYear: year, severity: 'berat' });
      addLog(state, 'Batuk menahun akibat merokok tak kunjung reda—dokter mendiagnosis Gangguan Paru Kronis.', { tone: 'bad' });
    }
  }

  if (!imprisoned && state.char.addictions.includes('Alkohol')) {
    const alcCost = eraCost(2400000, year);
    spendMoney(state, 'Gaya Hidup', 'Pengeluaran kebiasaan alkohol tahunan', alcCost, { mandatory: true });
    applyStatDelta(state, { kesehatan: -5, stres: 4, keimanan: -4 });
  }

  if (!imprisoned && state.char.addictions.includes('Judi Online')) {
    const drain = Math.min(Math.max(0, state.finance.cash), eraCost(4500000, year));
    if (drain > 0) spendMoney(state, 'Lainnya', 'Kekalahan kecanduan judi online', drain, { mandatory: false });
    applyStatDelta(state, { stres: 10, kebahagiaan: -6, keimanan: -5 });
    if (drain > 0) {
      addLog(state, `Kecanduan judi online membuatku kembali khilaf menghabiskan ${rp(drain)} tahun ini.`, { tone: 'bad' });
    }
  }

  if (age >= 12 && (ws.tidur ?? 56) < 56 && (state.char.habits?.begadang || 0) >= 2) {
    applyStatDelta(state, { kesehatan: -4, penampilan: -3, stres: 5 });
    if (state.char.habits.begadang === 2 || state.char.habits.begadang % 3 === 0) {
      addLog(state, 'Begadang terus-menerus membuat kantung mataku menghitam dan daya tahan tubuhku menurun.', { tone: 'warn' });
    }
  }
}

export function getLifestyleWarnings(state) {
  ensureLifestyleState(state);
  const age = state.char.age;
  const ld = state.char.lastDone;
  const warns = [];
  if (age >= 10 && age - (ld.exercise ?? age) >= 2) warns.push(`Lama tidak olahraga (${age - ld.exercise} th)`);
  if (age >= 8 && age - (ld.studyOrRead ?? age) >= 2) warns.push(`Lama tidak membaca/belajar (${age - ld.studyOrRead} th)`);
  if (age >= 13 && age - (ld.grooming ?? age) >= 3) warns.push(`Lama tidak merawat diri (${age - ld.grooming} th)`);
  if (age >= 6 && age - (ld.leisure ?? age) >= 2) warns.push(`Butuh hiburan/rekreasi (${age - ld.leisure} th)`);
  if (age >= 12 && age - (ld.worship ?? age) >= 2) warns.push(`Jarang beribadah (${age - ld.worship} th)`);
  if (state.char.addictions.length) warns.push(`Kecanduan aktif: ${state.char.addictions.join(', ')}`);
  return warns;
}

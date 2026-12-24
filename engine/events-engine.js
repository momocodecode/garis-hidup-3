import { eraCost, getEraInfo, rp, getCity } from '../data/eras.js?v=v13';
import { GAMEPLAY_B2_CONSTANTS, getAgeGroupId } from '../data/gameplay-config.js?v=v13';
import { RANDOM_ANNUAL_EVENTS } from '../data/random-events-data.js?v=v13';
import { PRE_TURN_QUESTIONS } from '../data/preturn-questions-data.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import { isCharacterAbroad, isInAbroadCollege, isInDomesticCollege } from './abroad-engine.js?v=v13';
import {
  currentYear, applyStatDelta, getParents, getPartner,
  isInPrison, applyPrisonConsequences, hasIllness, addIllness, removeIllness
} from './rules.js?v=v13';
import { createNpc } from './state.js?v=v13';
import { addIncome, spendMoney, withdrawFromBank } from './finance-engine.js?v=v13';
import { createInstallmentLoan } from './credit-pinjol-engine.js?v=v13';
import { syncSocialMediaState } from './wni-adult-engine.js?v=v13';
import {
  addHabitSignals, inferSignalsFromOutcome, recordDecisionTurnpoint,
  grantTrait, getActiveTraitEffects, recordHealthyBoundary
} from './causal-engine.js?v=v13';

function getMother(state) {
  return state.npcs.find((n) => n.group === 'parents' && n.gender === 'P' && n.alive) || null;
}

function getFather(state) {
  return state.npcs.find((n) => n.group === 'parents' && n.gender === 'L' && n.alive) || null;
}

function evalSocialHelpResponse(npc, kind = 'tenaga') {
  const trait = String(npc?.trait || '').toLowerCase();
  const close = Number(npc?.closeness ?? 50);
  const strictTraits = ['pelit', 'sombong', 'gengsian', 'keras kepala', 'cuek'];
  const warmTraits = ['hangat', 'suportif', 'setia', 'humoris'];
  const threshold = strictTraits.includes(trait)
    ? (kind === 'tenaga' ? 68 : 62)
    : warmTraits.includes(trait)
      ? (kind === 'tenaga' ? 28 : 22)
      : (kind === 'tenaga' ? 46 : 40);
  return close >= threshold;
}

function isNpcAliveById(state, id) {
  return Boolean((state.npcs || []).some((n) => n.id === id && n.alive));
}

function isCallbackNpcValid(state, eventId) {
  if (['cb_rudi_pinjam_modal', 'cb_rudi_hasil_usaha', 'cb_rudi_atasan_kantor'].includes(eventId)) {
    const rudi = (state.npcs || []).find((n) => n.id === 'npc_rudi');
    if (rudi && !rudi.alive) return false;
  }
  if (eventId === 'cb_warisan_kejujuran' && !getFather(state)) return false;
  if (['cb_ketahuan_merokok', 'cb_panggilan_bk_bolos'].includes(eventId) && !getMother(state)) return false;
  if (eventId === 'cb_audit_titipan' && !state.career?.jobId) return false;
  return true;
}

function isStoryEventContextValid(state, eventId) {
  const isAbroad = isCharacterAbroad(state);
  const domesticOnlyIds = [
    'bayi_imunisasi', 'bayi_tedak_siten', 'balita_tantrum_pasar',
    'sd_lomba_17', 'smp_tawuran', 'dewasa_tawaran_merantau',
    'dewasa_pertanyaan_lebaran', 'twist_tanah_tol', 'twist_motor_hilang',
    'proc_keluarga_waktu'
  ];
  if (isAbroad && domesticOnlyIds.includes(eventId)) return false;
  if (['bayi_imunisasi', 'balita_hp_diam', 'balita_tantrum_pasar', 'paruh_ortu_sakit'].includes(eventId) && !getMother(state)) return false;
  if (eventId === 'sd_uang_ayah' && !getFather(state)) return false;
  if (['bayi_tedak_siten', 'bayi_demam_malam', 'sd_ortu_ribut_dapur', 'sma_ortu_paksa_jurusan', 'twist_phk_ortu'].includes(eventId) && getParents(state).length === 0) return false;
  if (eventId === 'twist_saudara_rahasia' && !getFather(state)) return false;
  if (eventId === 'dewasa_sandwich_adik' && !findSandwichDependent(state)) return false;
  if (eventId === 'twist_pasangan_pinjol' && !getPartner(state)) return false;
  return true;
}

// Mengecek apakah pemain benar-benar memiliki tanggungan keluarga nyata (Kloter 3.5)
export function findSandwichDependent(state) {
  if (!state?.npcs) return null;
  const year = currentYear(state);
  const lowParentCap = eraCost(3000000, year);
  const lowSibCap = eraCost(2500000, year);

  const needySibling = state.npcs.find((n) => {
    if (!n.alive || n.group !== 'siblings') return false;
    const jobTxt = String(n.job || '').toLowerCase();
    const isUnemployedOrStudent = !jobTxt || /(pelajar|mahasiswa|pengangguran|tidak bekerja|anak-anak|belum bekerja)/.test(jobTxt);
    const lowIncome = (n.monthlySalary || 0) < lowSibCap;
    return Boolean(n.illness || (n.age >= 15 && (isUnemployedOrStudent || lowIncome)));
  });

  const needyParent = state.npcs.find((n) => {
    if (!n.alive || n.group !== 'parents') return false;
    const jobTxt = String(n.job || '').toLowerCase();
    const retired = (n.age || 0) >= 56 || /(pensiun|tidak bekerja|rumah tangga)/.test(jobTxt);
    const lowIncome = (n.monthlySalary || 0) < lowParentCap;
    return Boolean(n.illness || retired || lowIncome);
  });

  if (needySibling) return { npc: needySibling, kind: 'sibling', parent: needyParent || getMother(state) };
  if (needyParent) return { npc: needyParent, kind: 'parent', parent: needyParent };
  return null;
}

export function getSandwichTriggerChance(state) {
  const dep = findSandwichDependent(state);
  if (!dep) return 0;
  const traits = state?.char?.traits || [];
  let chance = 0.18;
  if (traits.includes('Berbakti')) chance += 0.20;
  if (traits.includes('Empati Tinggi')) chance += 0.12;
  const riskyNpcTraits = new Set(['gengsian', 'cuek', 'boros', 'pemalas']);
  if (riskyNpcTraits.has(String(dep.npc?.trait || '').toLowerCase()) || riskyNpcTraits.has(String(dep.parent?.trait || '').toLowerCase())) {
    chance += 0.12;
  }
  if ((dep.npc?.stress || 0) >= 65 || (dep.parent?.stress || 0) >= 65) chance += 0.10;
  const enablingCount = Math.min(3, dep.npc?.dependentCount || 0);
  chance += enablingCount * 0.08;
  return Math.min(0.78, Number(chance.toFixed(3)));
}

function adjustNpc(npc, delta = {}, memoryText = null, year = null) {
  if (!npc) return;
  if (delta.closeness) npc.closeness = clamp(npc.closeness + delta.closeness);
  if (delta.trust) npc.trust = clamp((npc.trust ?? 60) + delta.trust);
  if (delta.respect) npc.respect = clamp((npc.respect ?? 60) + delta.respect);
  if (delta.stress) npc.stress = clamp((npc.stress ?? 30) + delta.stress);
  if (delta.utangBudi) npc.utangBudi = clamp((npc.utangBudi ?? 0) + delta.utangBudi);
  if (memoryText) {
    npc.memories = npc.memories || [];
    npc.memories.unshift(year ? `${memoryText} (${year})` : memoryText);
  }
}

export function scheduleDelayed(state, eventId, yearsLater, originId, originSummary, chance = 1.0) {
  const rng = getRng(state);
  if (!rng.chance(chance)) return;
  if (!Array.isArray(state.delayedQueue)) state.delayedQueue = [];
  if (state.delayedQueue.some((d) => d.eventId === eventId)) return;
  state.delayedQueue.push({
    eventId,
    triggerAge: state.char.age + Math.max(1, yearsLater),
    originId,
    originSummary
  });
}

export function popDueDelayedEvents(state) {
  if (!Array.isArray(state.delayedQueue) || !state.delayedQueue.length) return [];
  const age = state.char?.age || 0;
  const dueIdx = state.delayedQueue.findIndex((item) => item.triggerAge <= age);
  if (dueIdx < 0) return [];
  const [picked] = state.delayedQueue.splice(dueIdx, 1);
  return picked ? [picked] : [];
}

function fmt(str, state) {
  const ibu = getMother(state)?.name || 'Ibu';
  const ayah = getFather(state)?.name || 'Ayah';
  const partner = getPartner(state)?.name || 'pasanganmu';
  const sibling = state.npcs.find((n) => n.group === 'siblings' && n.alive)?.name || 'saudaramu';
  const friend = state.npcs.find((n) => n.group === 'friends' && n.alive && !n.isEnemy)?.name || 'temanmu';
  const city = getCity(state.char.cityId)?.name || 'kotamu';
  return String(str)
    .replace(/\{ibu\}/g, ibu)
    .replace(/\{ayah\}/g, ayah)
    .replace(/\{partner\}/g, partner)
    .replace(/\{saudara\}/g, sibling)
    .replace(/\{teman\}/g, friend)
    .replace(/\{kota\}/g, city);
}

// =====================================================================
// BANK EVENT KRUSIAL + CALLBACK SEBAB-AKIBAT + RANDOM PLOT TWIST
// Semua event bersifat data-driven & serializable via eventId!
// =====================================================================

const STORY_EVENTS = {
  // ---------- BAYI (0-2 TH) ----------
  bayi_tedak_siten: {
    kind: 'crucial', minAge: 0, maxAge: 1, once: true,
    title: 'Acara Tedak Siten',
    body: 'Keluarga menggelar tedak siten dan menaruh beberapa barang di dalam kurungan bambu. {ibu} dan {ayah} menanti barang pertama yang kuraih.',
    choices: [
      {
        label: 'Pegang buku dan pulpen',
        run: (s) => {
          s.char.talents.logika.potential = clamp(s.char.talents.logika.potential + 8);
          s.char.talents.logika.revealed = true;
          adjustNpc(getMother(s), { closeness: 4 }, 'Tedak siten memilih buku', currentYear(s));
          adjustNpc(getFather(s), { closeness: 4 }, 'Tedak siten memilih buku', currentYear(s));
          addLog(s, 'Saat tedak siten aku langsung menggenggam buku dan pulpen. Keluargaku bersorak yakin aku kelak suka belajar.', { tone: 'good' });
        }
      },
      {
        label: 'Pegang mainan gitar',
        run: (s) => {
          s.char.talents.musik.potential = clamp(s.char.talents.musik.potential + 10);
          s.char.talents.musik.revealed = true;
          adjustNpc(getMother(s), { closeness: 4 }, 'Tedak siten memilih musik', currentYear(s));
          addLog(s, 'Saat tedak siten aku memetik senar gitar mainan sambil tertawa. Mereka bilang bakat seniku sudah tampak.', { tone: 'good' });
        }
      },
      {
        label: 'Pegang bola plastik',
        run: (s) => {
          s.char.talents.olahraga.potential = clamp(s.char.talents.olahraga.potential + 10);
          s.char.talents.olahraga.revealed = true;
          adjustNpc(getFather(s), { closeness: 5 }, 'Tedak siten memilih bola', currentYear(s));
          addLog(s, 'Saat tedak siten aku langsung merangkak mengejar bola plastik warna-warni.', { tone: 'good' });
        }
      },
      {
        label: 'Pegang uang mainan',
        run: (s) => {
          s.char.talents.sosial.potential = clamp(s.char.talents.sosial.potential + 8);
          s.char.talents.sosial.revealed = true;
          adjustNpc(getMother(s), { closeness: 3 }, 'Tedak siten memilih uang', currentYear(s));
          addLog(s, 'Saat tedak siten tanganku langsung menyambar uang mainan. Semua keluarga tertawa paling keras di pojok tikar.', { tone: 'good' });
        }
      }
    ]
  },

  bayi_imunisasi: {
    kind: 'crucial', minAge: 1, maxAge: 2, once: true,
    title: 'Jarum Imunisasi di Posyandu',
    body: 'Di posyandu, bidan menyiapkan jarum imunisasi di hadapanku. {ibu} memelukku erat sambil menenangkan.',
    choices: [
      {
        label: 'Menangis kencang sambil meronta',
        run: (s) => {
          adjustNpc(getMother(s), { stress: 7, closeness: 1 }, 'Menangis hebat saat imunisasi', currentYear(s));
          applyStatDelta(s, { kesehatan: 5, kebahagiaan: -3, stres: 3 });
          addLog(s, 'Tangisku memecah ruangan posyandu, tapi {ibu} memelukku erat sampai imunisasi selesai.'.replace('{ibu}', getMother(s)?.name || 'Ibu'));
        }
      },
      {
        label: 'Tahan sakit dan diam di pelukan',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 6, stress: -3 }, 'Tenang saat disuntik imunisasi', currentYear(s));
          applyStatDelta(s, { kesehatan: 6, kebahagiaan: 4, disiplin: 4 });
          addLog(s, 'Aku menahan rasa perih jarum imunisasi tanpa meronta. Ibu-ibu di antrean memujiku dan wajah ibuku berbinar bangga.', { tone: 'good' });
        }
      },
      {
        label: 'Coba kabur turun dari pangkuan',
        run: (s) => {
          adjustNpc(getFather(s), { stress: 6, closeness: 2 }, 'Sempat kabur di posyandu', currentYear(s));
          applyStatDelta(s, { kesehatan: 3, atletisme: 4 });
          addLog(s, 'Aku sempat merosot mencoba kabur sebelum langsung ditangkap lagi. Petugas tertawa melihat tenagaku yang aktif.');
        }
      }
    ]
  },

  bayi_demam_malam: {
    kind: 'crucial', minAge: 1, maxAge: 2, once: true,
    title: 'Demam Tinggi Tengah Malam',
    body: 'Jam dua dini hari badanku panas tinggi. {ibu} dan {ayah} tampak panik bergantian mengambil baskom kompres.',
    choices: [
      {
        label: 'Nempel terus ke Ibu sampai subuh',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 7, stress: 10 }, 'Berjaga semalaman saat demam', currentYear(s));
          adjustNpc(getFather(s), { stress: 5 }, null);
          applyStatDelta(s, { kesehatan: 2, kelekatan: 6 });
          addLog(s, 'Aku menempel erat di pelukan ibuku semalaman. Meski matanya sembab kurang tidur, demamku perlahan turun menjelang pagi.');
        }
      },
      {
        label: 'Mau ditenangkan Ayah juga',
        run: (s) => {
          adjustNpc(getFather(s), { closeness: 8, stress: 6 }, 'Menemani saat demam tinggi', currentYear(s));
          adjustNpc(getMother(s), { closeness: 3, stress: -2 }, null);
          applyStatDelta(s, { kesehatan: 4, kelekatan: 6 });
          addLog(s, 'Ayah menggendongku berkeliling ruang tengah sambil bersenandung pelan sampai aku tertidur nyenyak.', { tone: 'good' });
        }
      }
    ]
  },

  // ---------- BALITA (3-5 TH) ----------
  balita_hp_diam: {
    kind: 'crucial', minAge: 3, maxAge: 5, minYear: 2008, once: true,
    title: 'Layar Ponsel di Meja Makan',
    body: 'Rumah sedang sangat sibuk. {ibu} menyodorkan ponsel menyala agar aku duduk tenang menonton video.',
    choices: [
      {
        label: 'Tonton terus sampai baterai habis',
        run: (s) => {
          adjustNpc(getMother(s), { stress: -6, closeness: -2 }, 'Sering diam saat dikasih HP', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 6, disiplin: -4 });
          s.char.talents.logika.potential = clamp(s.char.talents.logika.potential + 5);
          const lid = addLog(s, 'Aku betah menatap layar ponsel berjam-jam tanpa rewel. Rumah tenang, tapi aku mulai susah lepas dari layar.', { tone: 'twist' });
          scheduleDelayed(s, 'cb_kacamata_hp', 5, lid, 'Kebiasaan menatap layar HP sejak balita', 0.85);
        }
      },
      {
        label: 'Tolak dan ajak main balok bareng',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 6, stress: 3 }, 'Lebih suka main bareng daripada HP', currentYear(s));
          applyStatDelta(s, { disiplin: 4, kesehatan: 2, kecerdasan: 2 });
          s.char.talents.keterampilan.skill = clamp(s.char.talents.keterampilan.skill + 4);
          addLog(s, 'Aku mendorong ponsel itu pelan dan menarik tangan ibuku untuk menyusun balok bersama di karpet.', { tone: 'good' });
        }
      }
    ]
  },

  balita_tantrum_pasar: {
    kind: 'crucial', minAge: 3, maxAge: 5, once: true,
    title: 'Mainan Mengkilap di Pasar',
    body: 'Saat ikut {ibu} belanja ke pasar, aku melihat mainan baru di kios pinggir jalan. Banyak orang melirik ke arah kami.',
    choices: [
      {
        label: 'Guling-guling menangis keras',
        run: (s) => {
          const ibu = getMother(s);
          adjustNpc(ibu, { closeness: -6, stress: 12, respect: -3 }, 'Pernah tantrum parah di pasar', currentYear(s));
          applyStatDelta(s, { disiplin: -4, kebahagiaan: -4, repKeluarga: -4 });
          addLog(s, 'Aku menangis keras di depan kios sampai orang-orang menoleh. Wajah ibuku memerah menahan malu dan kami langsung pulang.', { tone: 'warn' });
        }
      },
      {
        label: 'Minta baik-baik dan tunggu gajian',
        run: (s) => {
          const ibu = getMother(s);
          adjustNpc(ibu, { closeness: 7, trust: 5, stress: -3 }, 'Anak yang sabar saat di pasar', currentYear(s));
          applyStatDelta(s, { disiplin: 5, empati: 4, kebahagiaan: 4 });
          addLog(s, 'Aku mengangguk pelan saat ibu menjelaskan uang belanja sedang pas-pasan. Ibu membelikanku es lilin sebagai hadiah kesabaranku.', { tone: 'good' });
        }
      }
    ]
  },

  // ---------- SD (6-12 TH) ----------
  sd_uang_ayah: {
    kind: 'crucial', minAge: 6, maxAge: 9, once: true,
    title: 'Selembar Uang Jatuh di Kursi',
    body: 'Saat merapikan ruang tamu, aku menemukan selembar uang cukup besar jatuh dari saku celana {ayah}. Tidak ada siapa pun di ruangan.',
    choices: [
      {
        label: 'Kembalikan langsung ke Ayah',
        run: (s) => {
          const ayah = getFather(s);
          adjustNpc(ayah, { closeness: 8, trust: 10, respect: 8 }, 'Mengembalikan uang jatuh dengan jujur', currentYear(s));
          const bonus = eraCost(20000, currentYear(s));
          addIncome(s, 'Pemberian Keluarga', 'Hadiah kejujuran dari Ayah', bonus);
          applyStatDelta(s, { integritas: 8, disiplin: 4, kebahagiaan: 6, repKeluarga: 6 });
          const lid = addLog(s, `Aku mengembalikan uang jatuh itu ke ${ayah?.name || 'Ayah'}. Ia tersenyum bangga dan memberiku ${rp(bonus)} untuk ditabung.`, { tone: 'good' });
          scheduleDelayed(s, 'cb_warisan_kejujuran', 14, lid, 'Mengembalikan uang ayah dengan jujur saat kecil', 0.9);
        }
      },
      {
        label: 'Simpan diam-diam di celengan',
        run: (s) => {
          const rng = getRng(s);
          const amt = eraCost(50000, currentYear(s));
          if (rng.chance(0.55)) {
            addIncome(s, 'Lainnya', 'Uang jatuh yang disimpan di celengan', amt);
            applyStatDelta(s, { integritas: -7, stres: 5 });
            addLog(s, `Uang ${rp(amt)} aman di celenganku, tapi jantungku berdebar setiap kali ayah mencari dompetnya.`, { tone: 'twist' });
          } else {
            adjustNpc(getMother(s), { trust: -12, closeness: -6 }, 'Pernah menyembunyikan uang ayah', currentYear(s));
            adjustNpc(getFather(s), { trust: -12, closeness: -6 }, 'Pernah mengambil uang jatuh tanpa izin', currentYear(s));
            applyStatDelta(s, { integritas: -8, kebahagiaan: -8, repKeluarga: -8 });
            addLog(s, 'Ibu menemukan uang asing itu saat merapikan kamarku. Aku dinasihati panjang lebar dan kepercayaan orang tua sempat turun.', { tone: 'bad' });
          }
        }
      },
      {
        label: 'Pakai traktir teman di warung',
        run: (s) => {
          adjustNpc(getMother(s), { trust: -10, closeness: -5 }, 'Ketahuan jajan pakai uang ayah', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 4, integritas: -8, disiplin: -5 });
          s.edu.popularitas = clamp(s.edu.popularitas + 6);
          addLog(s, 'Aku mentraktir teman-teman satu gang, tapi pemilik warung curiga lalu melapor ke ibuku.', { tone: 'warn' });
        }
      }
    ]
  },

  sd_sepatu_rudi: {
    kind: 'crucial', minAge: 8, maxAge: 11, once: true,
    title: 'Sepatu Rudi Robek di Kantin',
    body: 'Beberapa anak sekelas menertawakan sepatu Rudi yang solnya menganga di depan kantin. Rudi hanya menunduk diam.',
    choices: [
      {
        label: 'Maju membela Rudi',
        run: (s) => {
          const rng = getRng(s);
          const rudi = createNpc(rng, {
            id: 'npc_rudi', name: 'Rudi Santoso', gender: 'L', role: 'Teman', group: 'friends',
            age: s.char.age, birthYear: s.char.birthYear, cityId: s.char.cityId, religion: s.char.religion,
            job: 'Pelajar SD',
            trait: 'setia', closeness: 84, trust: 88, utangBudi: 25,
            memories: [`Dibela saat sepatuku robek (${currentYear(s)})`]
          });
          if (!s.npcs.some((n) => n.id === 'npc_rudi')) s.npcs.push(rudi);
          applyStatDelta(s, { empati: 9, integritas: 6, kebahagiaan: 7, repSekolah: 6 });
          const lid = addLog(s, 'Aku maju menegur anak-anak yang mengejek sepatu Rudi. Sejak hari itu Rudi menjadi teman setiaku.', { tone: 'good' });
          scheduleDelayed(s, 'cb_rudi_pinjam_modal', 11, lid, 'Membela Rudi saat sepatunya diejek di SD', 0.9);
        }
      },
      {
        label: 'Diam menghindar ke kelas',
        run: (s) => {
          applyStatDelta(s, { empati: -3, stres: 4, kebahagiaan: -3 });
          addLog(s, 'Aku memilih menghindar masuk kelas dan berpura-pura tidak melihat, meski rasa bersalah masih menempel.');
        }
      },
      {
        label: 'Ikut tertawa agar diterima kelompok',
        run: (s) => {
          s.edu.popularitas = clamp(s.edu.popularitas + 5);
          applyStatDelta(s, { empati: -9, integritas: -7, repSekolah: -5 });
          const lid = addLog(s, 'Aku ikut menertawakan sepatu Rudi demi diterima kelompok populer. Rudi menatapku lama sebelum berlari pergi.', { tone: 'bad' });
          scheduleDelayed(s, 'cb_rudi_atasan_kantor', 16, lid, 'Ikut mengejek Rudi saat SD', 0.85);
        }
      }
    ]
  },

  sd_lomba_17: {
    kind: 'crucial', minAge: 7, maxAge: 12, once: true,
    title: 'Lomba Makan Kerupuk 17 Agustus',
    body: 'Warga RT menggelar lomba 17 Agustus di lapangan. {ayah} dan {ibu} bersorak menyemangatiku dari pinggir garis.',
    choices: [
      {
        label: 'Ikut serius dan sportif',
        run: (s) => {
          const prize = eraCost(50000, currentYear(s));
          addIncome(s, 'Hadiah Lomba', 'Juara lomba 17 Agustus', prize);
          adjustNpc(getFather(s), { closeness: 5 }, 'Menang lomba 17-an sportif', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 10, atletisme: 4, repKampung: 5 });
          addLog(s, `Aku berjuang penuh semangat hingga juara dua dan membawa pulang hadiah ${rp(prize)} serta buku tulis!`, { tone: 'good' });
        }
      },
      {
        label: 'Curi pegang tali kerupuk diam-diam',
        run: (s) => {
          if (getRng(s).chance(0.45)) {
            const prize = eraCost(75000, currentYear(s));
            addIncome(s, 'Hadiah Lomba', 'Hadiah lomba 17 Agustus', prize);
            applyStatDelta(s, { integritas: -6, kebahagiaan: 3 });
            addLog(s, `Panitia tidak melihat tanganku menarik tali. Aku menang ${rp(prize)}, meski sedikit merasa curang.`, { tone: 'twist' });
          } else {
            adjustNpc(getMother(s), { closeness: -4 }, 'Didiskualifikasi lomba 17-an', currentYear(s));
            applyStatDelta(s, { kebahagiaan: -8, repKampung: -7 });
            addLog(s, 'Peluit panitia langsung berbunyi keras dan aku didiskualifikasi di depan seluruh warga gang!', { tone: 'bad' });
          }
        }
      },
      {
        label: 'Menonton saja sambil makan es',
        run: (s) => {
          applyStatDelta(s, { kebahagiaan: 4, stres: -4 });
          addLog(s, 'Aku memilih duduk santai menonton teman-teman berlomba sambil menikmati es potong.');
        }
      }
    ]
  },

  sd_ortu_ribut_dapur: {
    kind: 'crucial', minAge: 8, maxAge: 12, once: true,
    title: 'Suara Pelan di Dapur Malam Hari',
    body: 'Malam itu terdengar {ayah} dan {ibu} berdebat pelan soal tagihan listrik dan biaya kebutuhan bulanan.',
    choices: [
      {
        label: 'Berhenti minta jajan lebih & bantu beres rumah',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 7, respect: 6, stress: -5 }, 'Pengertian saat rumah tangga ketat', currentYear(s));
          adjustNpc(getFather(s), { closeness: 6, respect: 6, stress: -5 }, 'Pengertian saat keuangan sulit', currentYear(s));
          applyStatDelta(s, { empati: 7, disiplin: 6, repKeluarga: 6 });
          addLog(s, 'Sejak malam itu aku mulai membawa bekal dari rumah tanpa mengeluh. Ibu memelukku haru saat tahu alasannya.', { tone: 'good' });
        }
      },
      {
        label: 'Tetap menuntut dibelikan mainan baru',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: -6, stress: 8 }, 'Menuntut saat keuangan sulit', currentYear(s));
          adjustNpc(getFather(s), { closeness: -6, stress: 8 }, 'Tidak peka saat ekonomi ketat', currentYear(s));
          applyStatDelta(s, { empati: -5, kebahagiaan: -6, repKeluarga: -6 });
          addLog(s, 'Permintaanku memicu suasana tegang di meja makan. Rumah menjadi dingin selama beberapa hari.', { tone: 'warn' });
        }
      }
    ]
  },

  // ---------- SMP (13-15 TH) ----------
  smp_bolos_dimas: {
    kind: 'crucial', minAge: 13, maxAge: 15, once: true,
    title: 'Ajakan Bolos ke Tempat Main',
    body: 'Teman sekelas mengajakku loncat pagar jam pelajaran terakhir untuk main game bareng di luar sekolah.',
    choices: [
      {
        label: 'Ikut loncat pagar bolos',
        run: (s) => {
          s.edu.nilaiRapor = clamp(s.edu.nilaiRapor - 4);
          s.edu.popularitas = clamp(s.edu.popularitas + 6);
          applyStatDelta(s, { kebahagiaan: 7, disiplin: -6, repSekolah: -5 });
          adjustNpc(getMother(s), { trust: -6 }, 'Pernah membohongi soal jam pulang sekolah', currentYear(s));
          const lid = addLog(s, 'Aku ikut bolos jam pelajaran terakhir ke tempat main. Rasanya seru, tapi daftar absensiku mulai tercoreng.', { tone: 'twist' });
          scheduleDelayed(s, 'cb_panggilan_bk_bolos', 1, lid, 'Bolos jam pelajaran bersama teman', 0.85);
        }
      },
      {
        label: 'Tolak dan tetap di kelas',
        run: (s) => {
          applyStatDelta(s, { disiplin: 5, kecerdasan: 3, stres: 2 });
          s.edu.popularitas = clamp(s.edu.popularitas - 3);
          addLog(s, 'Mereka sempat menyindirku terlalu patuh aturan, tapi aku tetap bertahan di kelas mencatat materi.', { tone: 'good' });
        }
      }
    ]
  },

  smp_contekan_ujian: {
    kind: 'crucial', minAge: 13, maxAge: 16, once: true,
    title: 'Lembar Contekan di Bawah Meja',
    body: 'Soal ujian semester kali ini terasa sangat rumit. Teman sebangku membuka lipatan kertas contekan dan menawarkannya padaku.',
    choices: [
      {
        label: 'Salin jawabannya diam-diam',
        run: (s) => {
          if (getRng(s).chance(0.72)) {
            s.edu.nilaiRapor = clamp(s.edu.nilaiRapor + 7);
            applyStatDelta(s, { integritas: -9, kecerdasan: -2, kebahagiaan: 4 });
            s.char.flags.push('kebiasaan_nyontek');
            const lid = addLog(s, 'Pengawas tidak melihat. Nilaimu mendongkrak rapor semester ini, tapi diam-diam kebiasaan menyontek mulai terbentuk.', { tone: 'twist' });
            scheduleDelayed(s, 'cb_snbt_jeblok_nyontek', 4, lid, 'Terbiasa menyontek saat ujian sekolah', 0.85);
          } else {
            s.edu.poinBK = clamp(s.edu.poinBK + 35);
            adjustNpc(getMother(s), { closeness: -7, trust: -10 }, 'Dipanggil sekolah karena menyontek', currentYear(s));
            applyStatDelta(s, { kebahagiaan: -10, repSekolah: -12, integritas: -10 });
            addLog(s, 'Pengawas memergokiku! Lembar ujian dicoret dan orang tuaku dipanggil menghadap wali kelas.', { tone: 'bad' });
          }
        }
      },
      {
        label: 'Tolak dan kerjakan sebisanya',
        run: (s) => {
          applyStatDelta(s, { integritas: 8, kecerdasan: 4, disiplin: 4 });
          addLog(s, 'Nilaimu mungkin tidak sempurna, tetapi kamu tidur nyenyak malam itu tanpa rasa takut.', { tone: 'good' });
        }
      }
    ]
  },


  smp_tawaran_rokok: {
    kind: 'crucial', minAge: 13, maxAge: 17, once: true,
    title: 'Tawaran Rokok di Belakang Warung',
    body: 'Sepulang sekolah, beberapa teman tongkrongan menyodorkan sebatang rokok sambil tertawa: "Cuma nyoba sekali biar kelihatan keren."',
    choices: [
      {
        label: 'Coba hisap biar diterima geng',
        run: (s) => {
          s.edu.popularitas = clamp(s.edu.popularitas + 6);
          applyStatDelta(s, { kesehatan: -5, disiplin: -4 });
          if (!s.char.addictions.includes('Rokok')) s.char.addictions.push('Rokok');
          const lid = addLog(s, 'Aku mencoba menghisap rokok bersama mereka. Awalnya batuk, tapi lama-lama malah jadi kebiasaan merokok yang menggerogoti kesehatanku.', { tone: 'bad' });
          scheduleDelayed(s, 'cb_ketahuan_merokok', 2, lid, 'Mulai merokok di belakang warung saat remaja', 0.8);
        }
      },
      {
        label: 'Tolak santai dengan alasan olahraga/kesehatan',
        run: (s) => {
          applyStatDelta(s, { kesehatan: 3, disiplin: 5, integritas: 4 });
          addLog(s, 'Aku menolak tawaran rokok itu dengan santai. Mereka sempat meledek sebentar, lalu kembali ngobrol biasa.', { tone: 'good' });
        }
      }
    ]
  },

  cb_ketahuan_merokok: {
    kind: 'callback',
    title: 'Bau Asap Rokok di Jaket Sekolah',
    body: '{ibu} mencium bau asap rokok tajam saat hendak mencuci jaketmu. Tatapannya langsung serius.',
    choices: [
      {
        label: 'Akui jujur & janji berhenti merokok',
        run: (s, meta) => {
          adjustNpc(getMother(s), { closeness: -3, stress: 8, trust: 2 }, 'Mengakui pernah merokok dan berusaha berhenti', currentYear(s));
          s.char.addictions = s.char.addictions.filter((a) => a !== 'Rokok');
          applyStatDelta(s, { kesehatan: 4, disiplin: 5 });
          addLog(s, 'Aku mengakui kesalahanku pada ibu dan membuang bungkus rokokku. Kesehatan napasku mulai membaik.', { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Beralasan cuma kena asap teman',
        run: (s, meta) => {
          adjustNpc(getMother(s), { closeness: -6, trust: -10, stress: 8 }, 'Berbohong soal bau rokok', currentYear(s));
          applyStatDelta(s, { integritas: -6, stres: 4 });
          addLog(s, 'Ibu tidak sepenuhnya percaya alasanku, sementara kebiasaan merokokku masih terus berjalan.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  smp_tawuran: {
    kind: 'crucial', minAge: 14, maxAge: 17, once: true,
    title: 'Ajakan Mencegat Sekolah Sebelah',
    body: 'Sepulang sekolah beberapa kakak kelas mengajak ikut rombongan ke jembatan menghadang siswa sekolah lain. Suasana memanas.',
    choices: [
      {
        label: 'Tolak tegas dan pulang lewat gang lain',
        run: (s) => {
          applyStatDelta(s, { disiplin: 7, integritas: 5, stres: 2 });
          addLog(s, 'Aku memilih pulang lewat gang belakang meski sempat diejek penakut. Yang penting sampai rumah selamat.', { tone: 'good' });
        }
      },
      {
        label: 'Ikut rombongan di barisan belakang',
        run: (s) => {
          s.edu.poinBK = clamp(s.edu.poinBK + 40);
          adjustNpc(getFather(s), { closeness: -12, trust: -14, stress: 14 }, 'Terlibat rombongan tawuran sekolah', currentYear(s));
          applyStatDelta(s, { kesehatan: -6, repSekolah: -14, repKeluarga: -12 });
          const lid = addLog(s, 'Patroli membubarkan kerumunan dan namaku sempat dicatat di kantor pembinaan serta sekolah!', { tone: 'bad' });
          scheduleDelayed(s, 'cb_skck_tawuran', 5, lid, 'Namaku tercatat saat insiden tawuran remaja', 0.9);
        }
      },
      {
        label: 'Lapor diam-diam ke guru piket',
        run: (s) => {
          applyStatDelta(s, { integritas: 9, repSekolah: 10, kebahagiaan: 5 });
          addLog(s, 'Guru piket segera turun mencegah bentrokan sebelum terjadi korban. Lingkungan sekolah aman.', { tone: 'good' });
        }
      }
    ]
  },

  // ---------- SMA / SMK (16-18 TH) ----------
  sma_ortu_paksa_jurusan: {
    kind: 'crucial', minAge: 16, maxAge: 17, once: true,
    title: 'Perdebatan Masa Depan di Ruang Tamu',
    body: '{ayah} dan {ibu} berharap keras aku mengambil jalur profesi bergengsi (Kedokteran / ASN), sementara aku punya rencana berbeda.',
    choices: [
      {
        label: 'Turuti keinginan orang tua',
        run: (s) => {
          adjustNpc(getFather(s), { closeness: 9, respect: 8, stress: -5 }, 'Menuruti arahan masa depan keluarga', currentYear(s));
          adjustNpc(getMother(s), { closeness: 9, respect: 8 }, 'Anak penurut', currentYear(s));
          applyStatDelta(s, { kecerdasan: 4, disiplin: 6, stres: 10, kebahagiaan: -4, repKeluarga: 10 });
          addLog(s, 'Orang tuaku tampak lega sekali mendengar persetujuanku, meski beban ekspektasi di pundakku terasa makin berat.');
        }
      },
      {
        label: 'Diskusi tenang cari jalan tengah',
        run: (s) => {
          adjustNpc(getFather(s), { closeness: 4, respect: 7 }, 'Berani berdiskusi dewasa soal kuliah', currentYear(s));
          adjustNpc(getMother(s), { closeness: 5, respect: 6 }, null);
          applyStatDelta(s, { kebahagiaan: 6, disiplin: 4, kecerdasan: 3 });
          addLog(s, 'Setelah obrolan panjang ditemani teh hangat, kami sepakat aku boleh memilih jurusan sendiri asal sungguh-sungguh.', { tone: 'good' });
        }
      },
      {
        label: 'Bersikeras pilih jalan sendiri',
        run: (s) => {
          adjustNpc(getFather(s), { closeness: -10, stress: 10 }, 'Membantah rencana kuliah keluarga', currentYear(s));
          adjustNpc(getMother(s), { closeness: -7, stress: 8 }, null);
          applyStatDelta(s, { kebahagiaan: 8, repKeluarga: -8, stres: 4 });
          addLog(s, 'Suasana rumah dingin beberapa minggu, tetapi aku merasa bebas menentukan arah hidupku sendiri.', { tone: 'twist' });
        }
      }
    ]
  },

  sma_guru_honorer: {
    kind: 'crucial', minAge: 16, maxAge: 18, once: true,
    title: 'Tambahan Sore Gratis dari Pak Arif',
    body: 'Pak Arif, guru honorer yang tulus, menawarkan bimbingan sore gratis sebelum ujian meski motor tuanya sering mogok.',
    choices: [
      {
        label: 'Ikut tekun dan bantu rapikan kelas',
        run: (s) => {
          applyStatDelta(s, { kecerdasan: 7, empati: 7, disiplin: 5 });
          s.edu.nilaiRapor = clamp(s.edu.nilaiRapor + 6);
          const lid = addLog(s, 'Aku mengikuti bimbingan sore Pak Arif dengan tekun dan selalu membantu merapikan papan tulis setelah selesai.', { tone: 'good' });
          scheduleDelayed(s, 'cb_honorer_ketemu', 20, lid, 'Pernah dibimbing gratis oleh Pak Arif saat SMA', 0.9);
        }
      },
      {
        label: 'Pulang lebih awal untuk istirahat',
        run: (s) => {
          applyStatDelta(s, { kesehatan: 3, stres: -5 });
          addLog(s, 'Aku memilih pulang lebih awal untuk menjaga tenaga.');
        }
      }
    ]
  },

  // ---------- DEWASA MUDA (19-25 TH) ----------
  dewasa_gaji_pertama: {
    kind: 'crucial', minAge: 19, maxAge: 26, once: true,
    title: 'Rezeki Pertama di Tangan Sendiri',
    body: 'Uang hasil jerih payah pertamaku akhirnya masuk ke tangan. Nominalnya belum besar, tapi rasanya benar-benar berbeda.',
    choices: [
      {
        label: 'Beri sebagian besar ke orang tua',
        run: (s) => {
          const gift = Math.min(Math.max(0, s.finance.cash), eraCost(1200000, currentYear(s)));
          if (gift > 0) spendMoney(s, 'Lainnya', 'Berbakti memberi hasil kerja pertama ke orang tua', gift, { mandatory: false });
          adjustNpc(getMother(s), { closeness: 14, respect: 12, stress: -8 }, 'Memberikan hasil kerja pertama', currentYear(s));
          adjustNpc(getFather(s), { closeness: 12, respect: 12, stress: -6 }, 'Berbakti dari penghasilan pertama', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 14, repKeluarga: 12, keimanan: 5 });
          addLog(s, `Aku menyerahkan ${rp(gift)} dari hasil pertamaku kepada orang tua. Ibuku menelepon sambil terharu.`, { tone: 'good' });
        }
      },
      {
        label: 'Simpan seluruhnya sebagai dana darurat',
        run: (s) => {
          const bonus = eraCost(1500000, currentYear(s));
          addIncome(s, 'Gaji', 'Rezeki pertama & dana darurat awal', bonus);
          applyStatDelta(s, { disiplin: 8, stres: -6, kebahagiaan: 5 });
          addLog(s, `Aku menyisihkan seluruh dana pertamaku plus tabungan awal (${rp(bonus)}) ke pos darurat agar hidup lebih tenang.`, { tone: 'good' });
        }
      },
      {
        label: 'Belikan barang impian masa kecil',
        run: (s) => {
          const spend = Math.min(Math.max(0, s.finance.cash), eraCost(1800000, currentYear(s)));
          if (spend > 0) spendMoney(s, 'Gaya Hidup', 'Membeli barang impian masa kecil', spend, { mandatory: false });
          applyStatDelta(s, { kebahagiaan: 12, penampilan: 5, disiplin: -3 });
          addLog(s, 'Akhirnya aku bisa membeli barang impianku sendiri tanpa minta uang rumah!');
        }
      }
    ]
  },

  dewasa_tawaran_merantau: {
    kind: 'crucial', minAge: 21, maxAge: 34, once: true,
    title: 'Tawaran Proyek / Kerja Luar Kota',
    body: 'Ada tawaran posisi dengan kenaikan penghasilan signifikan di luar kota, namun aku harus jarang pulang menemui keluarga.',
    choices: [
      {
        label: 'Ambil peluang dan terima tantangan',
        run: (s) => {
          const gain = eraCost(18000000, currentYear(s));
          addIncome(s, 'Gaji', 'Bonus proyek luar kota', gain);
          adjustNpc(getMother(s), { closeness: -5, stress: 4 }, 'Jarang pulang karena merantau', currentYear(s));
          applyStatDelta(s, { kecerdasan: 5, stres: 7, kebahagiaan: 6, repSekolah: 8 });
          addLog(s, `Aku mengambil tawaran luar kota dan mengantongi tambahan ${rp(gain)}, meski rasa rindu rumah mulai terasa.`, { tone: 'good' });
        }
      },
      {
        label: 'Tolak demi tetap dekat keluarga',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 8 }, 'Memilih tetap dekat keluarga', currentYear(s));
          adjustNpc(getFather(s), { closeness: 7 }, null);
          applyStatDelta(s, { kebahagiaan: 5, stres: -6, repKeluarga: 8 });
          addLog(s, 'Aku menolak tawaran itu demi tetap dekat menjaga ritme hidup bersama orang rumah.');
        }
      }
    ]
  },

  // ---------- MEMBANGUN HIDUP (26-40 TH) ----------
  dewasa_pertanyaan_lebaran: {
    kind: 'crucial', minAge: 24, maxAge: 34, once: true,
    title: 'Meja Opor Saat Kumpul Lebaran',
    body: 'Di ruang tamu yang penuh kerabat, seorang saudara jauh bertanya lantang: "Kapan menyusul naik pelaminan?" Semua mata menoleh.',
    choices: [
      {
        label: 'Tersenyum santai dan minta didoakan',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 5, respect: 4 }, 'Menjawab santun saat kumpul keluarga', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 4, stres: -3, repKeluarga: 5 });
          addLog(s, 'Jawaban santaimu mencairkan ruang tamu dan kamu bisa melanjutkan makan opor dengan damai.', { tone: 'good' });
        }
      },
      {
        label: 'Balas dengan sindiran agak tajam',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: -6, stress: 8 }, 'Berdebat dengan kerabat saat Lebaran', currentYear(s));
          applyStatDelta(s, { repKeluarga: -8, kebahagiaan: 2, stres: 4 });
          addLog(s, 'Ruang tamu sempat hening lima detik dan ibuku menyikut lenganku pelan meminta menahan diri.', { tone: 'warn' });
        }
      }
    ]
  },

  dewasa_sandwich_adik: {
    kind: 'crucial', minAge: 23, maxAge: 52, once: false, cooldownYears: 3,
    title: 'Beban Generasi Sandwich',
    body: 'Di bulan yang sama saat tagihan pribadi menumpuk, keluarga terdekat membutuhkan bantuan biaya hidup mendesak.',
    choices: [
      {
        label: 'Bantu penuh dari kas / rekening',
        run: (s) => {
          const need = eraCost(9000000, currentYear(s));
          const cashAvail = Math.max(0, s.finance.cash || 0);
          const cashUsed = Math.min(cashAvail, need);
          let paid = 0;
          if (cashUsed > 0) {
            spendMoney(s, 'Lainnya', 'Bantu penuh keluarga (generasi sandwich)', cashUsed, { mandatory: false });
            paid += cashUsed;
          }
          const remain = need - paid;
          if (remain > 0 && s.finance.bankAccount?.opened && s.finance.bankAccount.type === 'reguler' && (s.finance.bankAccount.balance || 0) > 0) {
            const bankUsed = Math.min(s.finance.bankAccount.balance, remain);
            const wd = withdrawFromBank(s, bankUsed);
            if (wd.ok) {
              spendMoney(s, 'Lainnya', 'Bantu penuh keluarga (dari rekening bank)', bankUsed, { mandatory: false });
              paid += bankUsed;
            }
          }
          const dep = findSandwichDependent(s);
          const target = dep?.npc || getMother(s);
          const parentRef = dep?.parent && dep.parent.id !== target?.id ? dep.parent : null;
          // Efek enabling: jika terus menolong penuh saudara/kerabat yang mampu bekerja
          if (target && target.group === 'siblings' && (target.age || 0) >= 18 && !target.illness) {
            target.dependentCount = (target.dependentCount || 0) + 1;
          }
          adjustNpc(target, { closeness: 12, utangBudi: 14, respect: 8 }, 'Dibantu penuh biaya saat sulit', currentYear(s));
          if (parentRef) adjustNpc(parentRef, { closeness: 10, stress: -8 }, 'Menolong keluarga di saat genting', currentYear(s));
          applyStatDelta(s, { empati: 8, repKeluarga: 10, stres: 10 });
          const targetLabel = target?.name || 'keluarga';
          const enableNote = (target?.dependentCount || 0) >= 2 ? ' Ia mulai terbiasa mengandalkan bantuan penuhmu.' : '';
          addLog(s, `Aku mengeluarkan ${rp(paid)} untuk membantu penuh ${targetLabel}.${enableNote}`, { tone: 'good' });
        }
      },
      {
        label: 'Bantu semampunya sesuai budget aman',
        run: (s) => {
          const safeCap = Math.min(eraCost(4500000, currentYear(s)), Math.max(0, Math.round((s.finance.cash || 0) * 0.4)));
          if (safeCap > 0) spendMoney(s, 'Lainnya', 'Bantu semampunya sesuai budget aman', safeCap, { mandatory: false });
          const dep = findSandwichDependent(s);
          const target = dep?.npc || getMother(s);
          const accepted = evalSocialHelpResponse(target, 'semampunya');
          const boundary = recordHealthyBoundary(s, { originSummary: 'Bantu keluarga sesuai budget aman tanpa berutang' });
          const targetLabel = target?.name || 'keluarga';
          if (accepted || boundary.unlocked) {
            adjustNpc(target, { closeness: 5, respect: 4 }, 'Membantu sesuai batas aman keuangan', currentYear(s));
            applyStatDelta(s, { empati: 4, disiplin: 5, stres: 3 });
            addLog(s, `Aku membantu ${targetLabel} sebesar ${rp(safeCap)} sesuai budget aman tanpa mengganggu dana daruratku.`, { tone: 'good' });
          } else {
            adjustNpc(target, { closeness: -3 }, 'Bantuan dinilai terlalu kecil', currentYear(s));
            applyStatDelta(s, { disiplin: 4, stres: 5, kebahagiaan: -2 });
            addLog(s, `Aku membantu ${targetLabel} semampunya (${rp(safeCap)}), namun mereka berharap jumlah yang lebih besar.`, { tone: 'warn' });
          }
        }
      },
      {
        label: 'Bantu tenaga / waktu (urus keperluan keluarga)',
        run: (s) => {
          const dep = findSandwichDependent(s);
          const target = dep?.npc || getMother(s);
          const parentRef = dep?.parent && dep.parent.id !== target?.id ? dep.parent : null;
          const accepted = evalSocialHelpResponse(target, 'tenaga');
          recordHealthyBoundary(s, { originSummary: 'Bantu tenaga & waktu tanpa menguras tabungan' });
          const targetLabel = target?.name || 'keluarga';
          if (accepted) {
            adjustNpc(target, { closeness: 6, stress: -4 }, 'Membantu tenaga saat kas terbatas', currentYear(s));
            if (parentRef) adjustNpc(parentRef, { closeness: 4, stress: -4 }, null);
            applyStatDelta(s, { empati: 5, stres: 5, kesehatan: -2 });
            addLog(s, `Aku turun tangan membantu tenaga mengurus keperluan ${targetLabel} tanpa mengorbankan tabungan. Mereka menghargai usahaku.`, { tone: 'good' });
          } else {
            adjustNpc(target, { closeness: -4, stress: 2 }, 'Bantuan tenaga kurang diharapkan saat butuh dana', currentYear(s));
            applyStatDelta(s, { stres: 6, kebahagiaan: -3 });
            addLog(s, `Aku menawarkan bantuan tenaga untuk ${targetLabel} karena menjaga anggaran, tetapi mereka masih berharap dana tunai.`, { tone: 'warn' });
          }
        }
      },
      {
        label: 'Tolak tegas demi keuangan sendiri',
        run: (s) => {
          const fx = getActiveTraitEffects(s);
          const dep = findSandwichDependent(s);
          const target = dep?.npc || getMother(s);
          const parentRef = dep?.parent && dep.parent.id !== target?.id ? dep.parent : null;
          adjustNpc(target, { closeness: -12, trust: -8 }, 'Menolak membantu biaya saat butuh', currentYear(s));
          if (parentRef) adjustNpc(parentRef, { closeness: -8, stress: 6 }, null);
          const guiltStress = Math.round(8 * (fx.guiltPenaltyMult || 0));
          const guiltHappy = -Math.round(6 * (fx.guiltPenaltyMult || 0));
          applyStatDelta(s, {
            repKeluarga: -10,
            stres: fx.sandwichRisk ? guiltStress : -4,
            kebahagiaan: fx.sandwichRisk ? guiltHappy : 0
          });
          const guiltNote = fx.sandwichRisk
            ? (fx.hasHealthyBoundary ? ' Ada sedikit rasa tak tega, namun batas sehat membantuku tetap tenang.' : ' Sebagai anak yang berbakti, rasa bersalah cukup membebani pikiranku.')
            : '';
          addLog(s, `Tabunganku aman, tetapi suasana dengan ${target?.name || 'keluarga'} menjadi lebih dingin.${guiltNote}`, { tone: 'warn' });
        }
      }
    ]
  },

  kantor_amplop_titipan: {
    kind: 'crucial', minAge: 26, maxAge: 52, requireJob: true, once: true,
    title: 'Amplop Titipan di Meja Kerja',
    body: 'Seorang rekan menaruh amplop tebal di dekat map berkasku sambil berbisik agar dokumennya diprioritaskan lebih dulu.',
    choices: [
      {
        label: 'Kembalikan dengan sopan dan tegas',
        run: (s) => {
          applyStatDelta(s, { integritas: 12, repSekolah: 6, stres: -3 });
          addLog(s, 'Aku mengembalikan amplop titipan itu dengan sopan. Reputasiku terjaga bersih dan tidurku tetap nyenyak.', { tone: 'good' });
        }
      },
      {
        label: 'Terima diam-diam dan rapikan berkas',
        run: (s) => {
          const fx = getActiveTraitEffects(s);
          const baseGain = eraCost(20000000, currentYear(s));
          const gain = fx.honestNoShortcut ? Math.round(baseGain * 0.5) : baseGain;
          addIncome(s, 'Lainnya', 'Amplop titipan di meja kerja', gain);
          applyStatDelta(s, { integritas: -18, stres: fx.honestNoShortcut ? 20 : 14, keimanan: -8 });
          s.char.flags.push('terima_titipan');
          const lid = addLog(s, `Aku menerima amplop titipan senilai ${rp(gain)}. Kas bertambah, namun setiap mendengar kata audit dadaku berdebar.`, { tone: 'twist' });
          scheduleDelayed(s, 'cb_audit_titipan', 6, lid, 'Menerima amplop titipan berkas di kantor', 0.85);
        }
      }
    ]
  },

  keuangan_investasi_bodong: {
    kind: 'crucial', minAge: 22, maxAge: 55, once: true,
    title: 'Godaan Investasi 10% per Pekan',
    body: 'Kenalan jauh menawarkan grup investasi dengan janji untung 10% per minggu lengkap dengan bukti transfer.',
    choices: [
      {
        label: 'Tolak tegas dan ingatkan kerabat',
        run: (s) => {
          applyStatDelta(s, { kecerdasan: 4, repKampung: 6, kebahagiaan: 5 });
          addLog(s, 'Sebulan kemudian grup investasi itu benar-benar kabur! Beberapa teman berterima kasih karena sudah kuingatkan.', { tone: 'good' });
        }
      },
      {
        label: 'Coba setor modal dulu',
        run: (s) => {
          const loss = Math.min(Math.max(0, s.finance.cash), eraCost(6000000, currentYear(s)));
          if (loss > 0) spendMoney(s, 'Lainnya', 'Kerugian tertipu investasi bodong', loss, { mandatory: false });
          const p = getPartner(s);
          adjustNpc(p, { closeness: -10, trust: -12, stress: 10 }, 'Tertipu investasi bodong', currentYear(s));
          applyStatDelta(s, { stres: 14, kebahagiaan: -12 });
          addLog(s, `Fitur penarikan langsung dibekukan dan uangku sebesar ${rp(loss)} melayang tak kembali!`, { tone: 'bad' });
        }
      }
    ]
  },

  // ---------- PARUH BAYA (41-57 TH) ----------
  paruh_mcu_gula: {
    kind: 'crucial', minAge: 41, maxAge: 58, once: true,
    title: 'Hasil Cek Kesehatan Rutin',
    body: 'Hasil laboratorium menunjukkan kadar gula darah dan tekananku mulai melewati batas normal.',
    choices: [
      {
        label: 'Ubah pola makan & rutin jalan pagi',
        run: (s) => {
          applyStatDelta(s, { kesehatan: 12, disiplin: 8, kebahagiaan: 4, stres: -6 });
          adjustNpc(getPartner(s), { closeness: 5, stress: -4 }, 'Mulai disiplin menjaga kesehatan', currentYear(s));
          addLog(s, 'Mengurangi minuman manis dan rutin jalan pagi menstabilkan kesehatanku kembali.', { tone: 'good' });
        }
      },
      {
        label: 'Abaikan dulu karena sibuk bekerja',
        run: (s) => {
          applyStatDelta(s, { kesehatan: -12, stres: 8 });
          if (!hasIllness(s, 'Hipertensi')) addIllness(s, 'Hipertensi', { diagnosedYear: currentYear(s), severity: 'berat' });
          addLog(s, 'Aku mengabaikan hasil lab hingga beberapa bulan kemudian sering pusing dan didiagnosis Hipertensi.', { tone: 'bad' });
        }
      }
    ]
  },

  paruh_ortu_sakit: {
    kind: 'crucial', minAge: 42, maxAge: 60, once: true,
    title: 'Orang Tua Butuh Pendampingan',
    body: 'Kesehatan {ibu} menurun drastis di usia senja dan memerlukan perawatan harian beberapa bulan ke depan.',
    choices: [
      {
        label: 'Rawat sendiri meski waktu tersita',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: 18, stress: -12 }, 'Dirawat penuh kasih saat sakit', currentYear(s));
          applyStatDelta(s, { repKeluarga: 14, empati: 8, kesehatan: -4, stres: 10, keimanan: 6 });
          addLog(s, 'Waktuku sangat tersita merawat ibu, namun kebersamaan di masa senjanya terasa begitu berharga.', { tone: 'good' });
        }
      },
      {
        label: 'Gaji perawat rumah profesional',
        run: (s) => {
          const cost = eraCost(18000000, currentYear(s));
          spendMoney(s, 'Kesehatan', 'Gaji perawat profesional untuk orang tua', cost, { mandatory: true });
          adjustNpc(getMother(s), { closeness: 8, stress: -8 }, 'Disediakan perawat saat sakit', currentYear(s));
          applyStatDelta(s, { repKeluarga: 8, stres: 3 });
          addLog(s, `Aku mengeluarkan ${rp(cost)} untuk menyewa perawat profesional agar perawatan ibu tetap optimal.`, { tone: 'good' });
        }
      },
      {
        label: 'Minta saudara lain yang mengurus penuh',
        run: (s) => {
          adjustNpc(getMother(s), { closeness: -12 }, 'Jarang menjenguk saat sakit', currentYear(s));
          applyStatDelta(s, { repKeluarga: -12, stres: -3 });
          addLog(s, 'Saudaraku akhirnya yang banyak berkorban, sementara hubungan keluargaku jadi sedikit canggung.', { tone: 'warn' });
        }
      }
    ]
  },

  // ---------- LANSIA (58+ TH) ----------
  lansia_post_power: {
    kind: 'crucial', minAge: 58, maxAge: 66, once: true,
    title: 'Pagi Pertama Tanpa Jadwal Kantor',
    body: 'Ritme hidup berubah drastis di usia senja. Ponsel kerja mendadak sunyi dan penghasilan jauh berkurang.',
    choices: [
      {
        label: 'Ikut kegiatan warga & berkebun di teras',
        run: (s) => {
          applyStatDelta(s, { kebahagiaan: 12, kesehatan: 6, stres: -14, repKampung: 10 });
          addLog(s, 'Aku menemukan kebahagiaan baru merawat tanaman dan aktif di kegiatan warga sekitar.', { tone: 'good' });
        }
      },
      {
        label: 'Sulit melepas masa kejayaan dulu',
        run: (s) => {
          applyStatDelta(s, { kebahagiaan: -8, kesehatan: -4, stres: 12 });
          addLog(s, 'Hari-hari terasa hampa dan aku kerap merindukan kesibukan masa muda.', { tone: 'warn' });
        }
      }
    ]
  },

  lansia_cucu_penyesalan: {
    kind: 'crucial', minAge: 67, maxAge: 95, once: true,
    title: 'Pertanyaan Polos di Beranda Sore',
    body: 'Di beranda sore hari, seorang anak muda keluarga bertanya: "Penyesalan terbesar selama hidup dulu apa?"',
    choices: [
      {
        label: 'Ceritakan jujur pelajaran hidupmu',
        run: (s) => {
          s.npcs.filter((n) => ['children', 'grandchildren'].includes(n.group) && n.alive)
            .forEach((n) => adjustNpc(n, { closeness: 10, respect: 10 }, 'Berbagi cerita hidup dengan jujur', currentYear(s)));
          applyStatDelta(s, { kebahagiaan: 12, stres: -10, repKeluarga: 8 });
          addLog(s, 'Cerita jujurku tentang jatuh bangun hidup didengarkan dengan takzim hingga senja turun.', { tone: 'good' });
        }
      },
      {
        label: 'Balas dengan canda ringan',
        run: (s) => {
          applyStatDelta(s, { kebahagiaan: 9, stres: -8 });
          addLog(s, 'Aku tertawa menjawab penyesalan terbesarku cuma tidak membeli tanah waktu harganya masih murah dulu!');
        }
      }
    ]
  },

  // =====================================================================
  // CALLBACK SEBAB-AKIBAT (DIPICU DARI delayedQueue BERTAHUN-TAHUN KEMUDIAN!)
  // =====================================================================
  cb_panggilan_bk_bolos: {
    kind: 'callback',
    title: 'Surat Panggilan Guru BK',
    body: 'Wali kelas menyerahkan amplop tertutup untuk ditandatangani {ibu} terkait absensi bolosku sebelumnya.',
    choices: [
      {
        label: 'Serahkan jujur ke orang tua',
        run: (s, meta) => {
          adjustNpc(getMother(s), { closeness: -4, stress: 9, trust: 2 }, 'Menghadap guru BK karena bolos', currentYear(s));
          applyStatDelta(s, { integritas: 5, disiplin: 4, stres: 6 });
          addLog(s, 'Aku menyerahkan surat panggilan BK dengan jujur. Ibu kecewa, tapi menghargai keterusteranganku.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Tiru tanda tangan sendiri',
        run: (s, meta) => {
          if (getRng(s).chance(0.5)) {
            applyStatDelta(s, { integritas: -10, stres: 8 });
            addLog(s, 'Surat palsuku lolos tanpa diteliti lebih jauh, tapi rasa gelisah terus menghantui.', { tone: 'twist', originId: meta.originId, originSummary: meta.originSummary });
          } else {
            s.edu.poinBK = clamp(s.edu.poinBK + 40);
            adjustNpc(getMother(s), { closeness: -14, trust: -18, stress: 15 }, 'Memalsukan tanda tangan surat BK', currentYear(s));
            applyStatDelta(s, { integritas: -14, repSekolah: -14, repKeluarga: -14, kebahagiaan: -10 });
            addLog(s, 'Guru BK mengenali tanda tangan palsuku dan langsung menelepon rumah! Aku mendapat SP keras.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
          }
        }
      }
    ]
  },

  cb_kacamata_hp: {
    kind: 'callback',
    title: 'Papan Tulis Mulai Kabur',
    body: 'Dari bangku tengah kelas, tulisan di papan mulai tampak berbayang. Dokter mata menyebut ini dampak kebiasaan menatap layar sejak kecil.',
    choices: [
      {
        label: 'Pakai kacamata & tekuni dunia komputer',
        run: (s, meta) => {
          s.char.avatar.glasses = true;
          s.char.talents.logika.skill = clamp(s.char.talents.logika.skill + 8);
          s.char.talents.logika.revealed = true;
          applyStatDelta(s, { kecerdasan: 5 });
          addLog(s, 'Aku mulai mengenakan kacamata minus, namun keakrabanku dengan teknologi sejak kecil malah mengasah bakat logika digitalku.', { tone: 'twist', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Malas pakai kacamata',
        run: (s, meta) => {
          applyStatDelta(s, { kesehatan: -4, stres: 5 });
          addLog(s, 'Aku menyipitkan mata tiap mencatat di kelas hingga sering pusing.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_snbt_jeblok_nyontek: {
    kind: 'callback',
    title: 'Soal Ujian Terasa Asing',
    body: 'Di ruang ujian seleksi penting, soal penalaran tidak bisa disontek lagi. Kebiasaan menyalin dulu kini menagih harganya.',
    choices: [
      {
        label: 'Akui kelemahan & belajar sungguhan dari nol',
        run: (s, meta) => {
          s.edu.nilaiRapor = clamp(s.edu.nilaiRapor - 10);
          applyStatDelta(s, { kecerdasan: 5, disiplin: 8, stres: 8 });
          addLog(s, 'Skor ujianku anjlok cukup dalam karena dulu sering menyontek. Ini jadi titik balik untuk belajar sungguhan.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Tetap coba cari celah curang',
        run: (s, meta) => {
          s.edu.nilaiRapor = clamp(s.edu.nilaiRapor - 18);
          applyStatDelta(s, { integritas: -10, kebahagiaan: -10, stres: 12 });
          addLog(s, 'Pengawasan ketat membuatku panik dan hasilnya hancur berantakan.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_rudi_pinjam_modal: {
    kind: 'callback',
    title: 'Pesan dari Rudi Sahabat SD',
    body: 'Rudi, teman yang dulu kubela saat sepatunya robek di SD, menghubungiku untuk meminjam modal merintis usaha kecil.',
    choices: [
      {
        label: 'Pinjamkan modal dari tabungan',
        run: (s, meta) => {
          const loan = Math.min(Math.max(0, s.finance.cash), eraCost(5000000, currentYear(s)));
          if (loan > 0) spendMoney(s, 'Lainnya', 'Pinjamkan modal usaha ke Rudi', loan, { mandatory: false });
          const rudi = s.npcs.find((n) => n.id === 'npc_rudi');
          adjustNpc(rudi, { closeness: 15, trust: 15, utangBudi: 30 }, 'Dipinjami modal rintis usaha', currentYear(s));
          const lid = addLog(s, `Aku meminjamkan ${rp(loan)} ke Rudi untuk merintis usahanya. Semoga langkahnya lancar.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
          scheduleDelayed(s, 'cb_rudi_hasil_usaha', 7, lid, 'Meminjami modal awal usaha Rudi', 0.95);
        }
      },
      {
        label: 'Bantu tenaga (ikut merintis & promosi usaha Rudi)',
        showIf: (s) => s.finance.cash < eraCost(5000000, currentYear(s)),
        run: (s, meta) => {
          const rudi = s.npcs.find((n) => n.id === 'npc_rudi' && n.alive);
          const accepted = evalSocialHelpResponse(rudi, 'tenaga');
          if (accepted) {
            adjustNpc(rudi, { closeness: 6, trust: 5, utangBudi: 10 }, 'Membantu tenaga merintis usaha', currentYear(s));
            applyStatDelta(s, { empati: 4, stres: 4 });
            addLog(s, 'Uangku sedang pas-pasan, jadi aku membantu tenaga merapikan tempat & mempromosikan usaha Rudi. Ia sangat menghargainya.', { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
          } else {
            adjustNpc(rudi, { closeness: -5 }, 'Menawarkan tenaga saat Rudi butuh modal', currentYear(s));
            addLog(s, 'Rudi menghargai niatku membantu tenaga, tapi tampak kecewa karena ia benar-benar butuh modal tunai.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
          }
        }
      },
      {
        label: 'Bantu semampunya (pinjamkan seadanya)',
        showIf: (s) => s.finance.cash < eraCost(5000000, currentYear(s)),
        run: (s, meta) => {
          const loan = Math.max(0, Math.round(s.finance.cash * 0.5));
          if (loan > 0) spendMoney(s, 'Lainnya', 'Bantu modal semampunya ke Rudi', loan, { mandatory: false });
          const rudi = s.npcs.find((n) => n.id === 'npc_rudi' && n.alive);
          const accepted = evalSocialHelpResponse(rudi, 'semampunya');
          if (accepted) {
            adjustNpc(rudi, { closeness: 5, trust: 4, utangBudi: 8 }, 'Dipinjami modal semampunya', currentYear(s));
            addLog(s, `Aku meminjamkan semampunya sebesar ${rp(loan)} kepada Rudi. Ia berterima kasih atas kepercayaanku.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
          } else {
            adjustNpc(rudi, { closeness: -4 }, 'Pinjaman modal dinilai kurang', currentYear(s));
            addLog(s, `Aku hanya mampu membantu ${rp(loan)} untuk usaha Rudi. Obrolan kami sempat terasa canggung.`, { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
          }
        }
      },
      {
        label: 'Tolak halus karena uang pas-pasan',
        run: (s, meta) => {
          const rudi = s.npcs.find((n) => n.id === 'npc_rudi');
          adjustNpc(rudi, { closeness: -10 }, 'Menolak pinjaman modal usaha', currentYear(s));
          addLog(s, 'Aku menolak halus permintaan Rudi demi menjaga tabunganku. Obrolan kami perlahan merenggang.', { tone: 'normal', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_rudi_hasil_usaha: {
    kind: 'callback',
    title: 'Kabar Usaha Rudi',
    body: 'Tujuh tahun berselang, Rudi mengajak bertemu di warung kopi untuk membahas modal yang dulu kupinjamkan.',
    choices: [
      {
        label: 'Temui Rudi dan dengar kabarnya',
        run: (s, meta) => {
          const rudi = s.npcs.find((n) => n.id === 'npc_rudi');
          if (getRng(s).chance(0.68)) {
            const gain = eraCost(45000000, currentYear(s));
            addIncome(s, 'Lainnya', 'Bagi hasil usaha dari Rudi', gain);
            adjustNpc(rudi, { closeness: 15, respect: 15 }, 'Mengembalikan modal plus bagi hasil', currentYear(s));
            applyStatDelta(s, { kebahagiaan: 16, repKampung: 8 });
            addLog(s, `Usaha Rudi melesat besar! Ia mengembalikan modalku beserta bagi hasil ${rp(gain)} sambil berterima kasih atas bantuanku sejak SD.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
          } else {
            adjustNpc(rudi, { closeness: -15, trust: -20 }, 'Usaha bangkrut, modal tak kembali', currentYear(s));
            applyStatDelta(s, { kebahagiaan: -8, stres: 10 });
            addLog(s, 'Rudi menunduk lesu—usahanya gulung tikar dan modalku dulu tidak bisa kembali utuh.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
          }
        }
      }
    ]
  },

  cb_rudi_atasan_kantor: {
    kind: 'callback',
    title: 'Wajah Tak Asing di Ruang Wawancara',
    body: 'Saat melangkah masuk ruang pertemuan penting, pewawancara yang menatap berkasku ternyata Rudi—teman SD yang sepatunya dulu kuejek.',
    choices: [
      {
        label: 'Minta maaf tulus atas masa lalu',
        run: (s, meta) => {
          applyStatDelta(s, { empati: 6, integritas: 6, stres: -4 });
          addLog(s, 'Aku meminta maaf dengan tulus atas sikap kekanak-kanakanku dulu. Suasana mencair dan ia menghargai kedewasaanku.', { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Pura-pura tidak ingat',
        run: (s, meta) => {
          applyStatDelta(s, { stres: 12, kebahagiaan: -8, repSekolah: -8 });
          addLog(s, 'Ruangan mendadak membeku sepanjang sesi dan peluang besarku melayang begitu saja.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_audit_ikatan_dinas: {
    kind: 'callback',
    title: 'Surat Audit & Sorotan Publik Ikatan Dinas',
    body: 'Namamu masuk pemberitaan terkait kewajiban pulang beasiswa yang belum dituntaskan. Pihak pemberi beasiswa meminta klarifikasi resmi segera.',
    choices: [
      {
        label: 'Cicil sebagian tagihan ganti rugi dengan itikad baik',
        run: (s, meta) => {
          const pay = Math.min(Math.max(0, s.finance?.cash || 0), eraCost(25000000, currentYear(s)));
          if (pay > 0) spendMoney(s, 'Pendidikan', 'Cicilan ganti rugi ikatan dinas', pay, { mandatory: true });
          applyStatDelta(s, { stres: -4, integritas: 5, repKeluarga: 4 });
          addLog(s, `Aku menunjukkan itikad baik dengan mencicil ganti rugi ikatan dinas (${rp(pay)}). Tekanan publik perlahan mereda.`, { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Abaikan surat panggilan resmi',
        run: (s, meta) => {
          applyStatDelta(s, { stres: 12, repKeluarga: -10, repKampung: -10, integritas: -8 });
          addLog(s, 'Pengabaian surat resmi membuat sorotan publik terhadap pelanggaran ikatan dinasku makin meluas.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_audit_titipan: {
    kind: 'callback',
    title: 'Tim Audit Membuka Arsip Lama',
    body: 'Inspektorat dan tim audit mendadak membuka ulang berkas yang dulu kutandatangani pasca-menerima amplop titipan!',
    choices: [
      {
        label: 'Kooperatif buka fakta dan kembalikan dana',
        run: (s, meta) => {
          const fine = eraCost(25000000, currentYear(s));
          spendMoney(s, 'Lainnya', 'Pengembalian dana sanksi audit', fine, { mandatory: true });
          applyStatDelta(s, { stres: -6, repSekolah: -12, kebahagiaan: -8 });
          addLog(s, `Sikap kooperatif meringankan sanksi menjadi pengembalian dana ${rp(fine)} dan teguran tertulis.`, { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Sangkali semuanya habis-habisan',
        run: (s, meta) => {
          const fine = eraCost(45000000, currentYear(s));
          spendMoney(s, 'Lainnya', 'Denda berat hasil audit', fine, { mandatory: true });
          applyPrisonConsequences(s, 2, 'audit korupsi');
          setStage(s, 'penjara', 'crime', 'Audit Korupsi');
          applyStatDelta(s, { repSekolah: -30, repKeluarga: -20, kebahagiaan: -18 });
          addLog(s, `Bukti arsip membuktikan keterlibatanku! Aku dipecat, didenda ${rp(fine)}, dan divonis 2 tahun tahanan.`, { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_skck_tawuran: {
    kind: 'callback',
    title: 'Arsip Lama Saat Urus Dokumen',
    body: 'Petugas administrasi menemukan catatan pembinaan insiden tawuran masa sekolah saat aku mengurus berkas lamaran.',
    choices: [
      {
        label: 'Jelaskan jujur sudah berubah & urus surat kelurahan',
        run: (s, meta) => {
          const fee = eraCost(350000, currentYear(s));
          spendMoney(s, 'Lainnya', 'Administrasi surat kelurahan pemutihan catatan', fee, { mandatory: true });
          applyStatDelta(s, { stres: -5, integritas: 5 });
          addLog(s, 'Setelah mengurus surat keterangan berkelakuan baik tambahan, catatan masa remajaku akhirnya diputihkan.', { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Batalkan pengurusan berkas',
        run: (s, meta) => {
          s.char.skckClean = false;
          applyStatDelta(s, { kebahagiaan: -6, stres: 6 });
          addLog(s, 'Aku mundur karena malu catatan lamaku terbaca petugas. Catatan SKCK sementara tertahan kotor sampai diputihkan.', { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_honorer_ketemu: {
    kind: 'callback',
    title: 'Bertemu Pak Arif di Persimpangan',
    body: 'Di pinggir jalan aku berjumpa Pak Arif, guru honorer yang dulu membimbingku gratis di SMA. Rambutnya kini memutih dan statusnya masih honorer.',
    choices: [
      {
        label: 'Traktir makan & beri bantuan dana tulus',
        run: (s, meta) => {
          const gift = Math.min(Math.max(0, s.finance.cash), eraCost(2000000, currentYear(s)));
          if (gift > 0) spendMoney(s, 'Lainnya', 'Bantuan tulus untuk Pak Arif guru honorer', gift, { mandatory: false });
          applyStatDelta(s, { empati: 12, kebahagiaan: 12, keimanan: 8, repKampung: 6 });
          addLog(s, `Aku mengajak Pak Arif makan hangat dan menyelipkan ${rp(gift)} sebagai tanda terima kasih. Matanya berkaca-kaca.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Sapa singkat lalu buru-buru pamit',
        run: (s, meta) => {
          applyStatDelta(s, { empati: -4, stres: 3 });
          addLog(s, 'Aku hanya menyapa singkat karena mengejar jadwal, menyisakan rasa mengganjal di dada.', { tone: 'normal', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_warisan_kejujuran: {
    kind: 'callback',
    title: 'Catatan Lama di Lemari Orang Tua',
    body: '{ayah} mengeluarkan amplop tabungan khusus sambil tersenyum: "Ayah masih ingat waktu kamu kecil mengembalikan uang jatuh di kursi."',
    choices: [
      {
        label: 'Terima dengan haru & peluk orang tua',
        run: (s, meta) => {
          const gift = eraCost(12000000, currentYear(s));
          addIncome(s, 'Pemberian Keluarga', 'Hadiah dana modal dari orang tua', gift);
          adjustNpc(getFather(s), { closeness: 12 }, 'Memberikan hadiah atas kejujuran masa kecil', currentYear(s));
          applyStatDelta(s, { kebahagiaan: 14, repKeluarga: 8 });
          addLog(s, `Kejujuranku di masa kecil ternyata selalu diingat! Orang tuaku menghadiahi dana modal ${rp(gift)}.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_tunda_sehat: {
    kind: 'callback',
    title: 'Kebiasaan Menunda Mulai Menagih',
    body: 'Keluhan kecil yang dulu sering kutunda kini berubah menjadi rasa lelah berat dan demam berkepanjangan hingga aktivitas terganggu.',
    choices: [
      {
        label: 'Periksa serius & ubah rutinitas mulai sekarang',
        run: (s, meta) => {
          const fee = Math.min(Math.max(0, s.finance.cash), eraCost(450000, currentYear(s)));
          if (fee > 0) spendMoney(s, 'Kesehatan', 'Pemeriksaan menyeluruh akibat kebiasaan menunda', fee, { mandatory: false });
          applyStatDelta(s, { kesehatan: 5, disiplin: 6, stres: -4 });
          addHabitSignals(s, { disiplin: 2 }, { originId: meta.originId, originSummary: meta.originSummary });
          addLog(s, 'Aku sadar menunda urusan penting hanya memperberat keadaan. Kali ini aku berobat tuntas dan mulai menata jadwal.', { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Cuma minum obat warung dan lanjutkan aktivitas',
        run: (s, meta) => {
          applyStatDelta(s, { kesehatan: -10, stres: 8 });
          addLog(s, 'Aku tetap memaksakan diri meski tubuh memberi peringatan keras. Pemulihanku jadi jauh lebih lambat.', { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_boros_tagihan: {
    kind: 'callback',
    title: 'Tagihan Tak Terduga di Akhir Bulan',
    body: 'Kebiasaan belanja impulsif belakangan ini membuat tabungan menipis tepat saat muncul kebutuhan mendesak di rumah.',
    choices: [
      {
        label: 'Potong gaya hidup & bereskan dari kas sekarang',
        run: (s, meta) => {
          const bill = Math.min(Math.max(0, s.finance.cash), eraCost(1200000, currentYear(s)));
          if (bill > 0) spendMoney(s, 'Lainnya', 'Menutup kebutuhan mendadak karena minim cadangan', bill, { mandatory: true });
          applyStatDelta(s, { disiplin: 6, stres: 4 });
          addHabitSignals(s, { hemat: 2 }, { originId: meta.originId, originSummary: meta.originSummary });
          addLog(s, `Kebutuhan mendadak memaksaku mengeluarkan ${rp(bill)}. Pelajaran mahal untuk mulai menyisihkan dana cadangan.`, { tone: 'warn', originId: meta.originId, originSummary: meta.originSummary });
        }
      },
      {
        label: 'Tutup sementara dengan utang berbunga',
        run: (s, meta) => {
          const amt = eraCost(1800000, currentYear(s));
          createInstallmentLoan(s, {
            kind: currentYear(s) >= 2018 ? 'pinjol_legal' : 'bank',
            label: 'Utang Tagihan Mendesak',
            principal: amt,
            rate: 0.14,
            tenorYears: 2
          });
          applyStatDelta(s, { stres: 10, kebahagiaan: -6 });
          addHabitSignals(s, { boros: 1 }, { originId: meta.originId, originSummary: meta.originSummary });
          addLog(s, `Karena tidak punya cadangan, aku terpaksa mengambil utang berbunga ${rp(amt)} yang membuat pikiranku makin tegang.`, { tone: 'bad', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  cb_reputasi_jujur: {
    kind: 'callback',
    title: 'Buah dari Reputasi yang Bersih',
    body: 'Seseorang yang pernah melihat kejujuranmu di masa lalu diam-diam merekomendasikan namamu untuk sebuah kesempatan berharga.',
    choices: [
      {
        label: 'Terima amanah ini dengan sepenuh hati',
        run: (s, meta) => {
          const gain = eraCost(3200000, currentYear(s));
          addIncome(s, 'Lainnya', 'Apresiasi & proyek berkat reputasi jujur', gain);
          applyStatDelta(s, { kebahagiaan: 10, repSekolah: 8, repKampung: 8 });
          addLog(s, `Jejak kejujuran di masa lalu akhirnya berbuah manis. Aku memperoleh kepercayaan baru sekaligus tambahan ${rp(gain)}.`, { tone: 'good', originId: meta.originId, originSummary: meta.originSummary });
        }
      }
    ]
  },

  // =====================================================================
  // KEJUTAN HIDUP TAK TERDUGA
  // =====================================================================
  twist_phk_ortu: {
    kind: 'twist', minAge: 7, maxAge: 17, once: true,
    title: 'Orang Tua Kena PHK Mendadak',
    body: 'Kabar menyentak datang sore ini: perusahaan tempat {ayah} bekerja melakukan pemangkasan massal. Pemasukan keluarga merosot tajam!',
    choices: [
      {
        label: 'Ikut berhemat & tenangkan orang tua',
        run: (s) => {
          s.finance.parentBudgetYearly = Math.round(s.finance.parentBudgetYearly * 0.45);
          adjustNpc(getFather(s), { closeness: 10, stress: 15 }, 'Menguatkan ayah saat kena PHK', currentYear(s));
          adjustNpc(getMother(s), { closeness: 8, stress: 12 }, null);
          applyStatDelta(s, { empati: 8, disiplin: 7, stres: 8, repKeluarga: 8 });
          addLog(s, 'Ekonomi keluarga berubah drastis pasca-PHK ayah. Aku berusaha tetap tegar dan mengurangi semua pengeluaran tidak penting.', { tone: 'twist' });
        }
      },
      {
        label: 'Kesal karena jatah jajan & les dipotong',
        run: (s) => {
          s.finance.parentBudgetYearly = Math.round(s.finance.parentBudgetYearly * 0.45);
          adjustNpc(getFather(s), { closeness: -12, stress: 22 }, 'Mengeluh saat ayah kena PHK', currentYear(s));
          applyStatDelta(s, { kebahagiaan: -8, repKeluarga: -10, stres: 10 });
          addLog(s, 'Suasana rumah makin berat setelah aku sempat meluapkan kekesalanku saat ayah kehilangan pekerjaan.', { tone: 'bad' });
        }
      }
    ]
  },

  twist_saudara_rahasia: {
    kind: 'twist', minAge: 13, maxAge: 45, once: true,
    title: 'Tamu Rahasia Mengetuk Pintu',
    body: 'Seseorang seusiamu datang membawa foto lama. Terungkap rahasia keluarga: ternyata dia adalah saudara tiri dari masa lalu {ayah}!',
    choices: [
      {
        label: 'Sambut dengan lapang dada sebagai saudara',
        run: (s) => {
          const rng = getRng(s);
          const g = rng.chance(0.5) ? 'L' : 'P';
          const sib = createNpc(rng, {
            role: g === 'L' ? 'Saudara Tiri Laki-laki' : 'Saudara Tiri Perempuan',
            group: 'step_siblings', gender: g, age: Math.max(10, s.char.age + rng.int(-3, 4)),
            birthYear: s.char.birthYear, cityId: s.char.cityId, religion: s.char.religion,
            closeness: 64, memories: [`Diterima dengan hangat saat rahasia keluarga terbongkar (${currentYear(s)})`]
          });
          s.npcs.push(sib);
          adjustNpc(getFather(s), { closeness: 6, stress: -6 }, 'Memaafkan rahasia masa lalu', currentYear(s));
          applyStatDelta(s, { empati: 10, kebahagiaan: 4, stres: 6 });
          addLog(s, `Kejutan besar dalam keluarga! Aku memilih menyambut ${sib.name} sebagai saudara tiriku dan ia kini masuk ke daftar relasi keluargaku.`, { tone: 'twist' });
        }
      },
      {
        label: 'Tolak keras dan marah pada keluarga',
        run: (s) => {
          adjustNpc(getFather(s), { closeness: -20, trust: -15, stress: 15 }, 'Marah besar soal saudara rahasia', currentYear(s));
          applyStatDelta(s, { stres: 14, kebahagiaan: -10, repKeluarga: -10 });
          addLog(s, 'Rahasia keluarga yang tiba-tiba terbongkar membuat hubunganku dengan ayah retak parah.', { tone: 'bad' });
        }
      }
    ]
  },

  twist_tanah_tol: {
    kind: 'twist', minAge: 18, maxAge: 72, once: true,
    title: 'Tanah Keluarga Kena Proyek Tol',
    body: 'Sebidang lahan warisan keluarga yang selama ini sepi mendadak masuk jalur proyek tol dengan ganti rugi resmi yang besar!',
    choices: [
      {
        label: 'Bagi rata dengan seluruh keluarga',
        run: (s) => {
          const gain = eraCost(75000000, currentYear(s));
          addIncome(s, 'Pemberian Keluarga', 'Bagi rata ganti rugi tanah tol keluarga', gain);
          s.npcs.filter((n) => ['parents', 'siblings'].includes(n.group) && n.alive)
            .forEach((n) => adjustNpc(n, { closeness: 14, respect: 12 }, 'Membagi rata dana proyek tol', currentYear(s)));
          applyStatDelta(s, { kebahagiaan: 14, repKeluarga: 15, stres: -10 });
          addLog(s, `Rezeki tak terduga! Aku menerima bagian ${rp(gain)} dari ganti rugi tol dan seluruh keluarga tetap rukun.`, { tone: 'good' });
        }
      },
      {
        label: 'Perjuangkan porsi lebih besar untuk diri sendiri',
        run: (s) => {
          const gain = eraCost(150000000, currentYear(s));
          addIncome(s, 'Pemberian Keluarga', 'Ganti rugi tanah proyek tol', gain);
          s.npcs.filter((n) => ['siblings'].includes(n.group) && n.alive)
            .forEach((n) => adjustNpc(n, { closeness: -24, trust: -20 }, 'Konflik pembagian uang tanah tol', currentYear(s)));
          applyStatDelta(s, { kebahagiaan: 6, repKeluarga: -18, stres: 8 });
          addLog(s, `Aku mengantongi ${rp(gain)} dari proyek jalan tol, tapi saudara-saudaraku marah besar karena merasa pembagiannya tidak adil.`, { tone: 'twist' });
        }
      }
    ]
  },

  twist_viral_mendadak: {
    kind: 'twist', minAge: 14, maxAge: 55, minYear: 2012, once: true,
    title: 'Videomu Viral 2 Juta Tayangan',
    body: 'Rekaman singkat dirimu yang diambil warga tanpa sengaja meledak viral di media sosial semalam suntuk. Ponselmu berdering tanpa henti!',
    choices: [
      {
        label: 'Manfaatkan momentum jadi konten & endorse',
        run: (s) => {
          const sm = syncSocialMediaState(s);
          const plat = sm.platform || 'TikTok';
          sm.active = true;
          sm.platform = plat;
          sm.followers = (sm.followers || 0) + 24000;
          if (!sm.accounts.some((a) => a.name === plat || a.platform === plat)) {
            sm.accounts.push({ id: plat.toLowerCase().slice(0, 3), name: plat, platform: plat, followers: sm.followers, verified: false });
          } else {
            const acc = sm.accounts.find((a) => a.name === plat || a.platform === plat);
            if (acc) acc.followers = sm.followers;
          }
          const pay = eraCost(14000000, currentYear(s));
          addIncome(s, 'Lainnya', 'Honor endorse video viral', pay);
          applyStatDelta(s, { ketenaran: 28, kebahagiaan: 10, stres: 6 });
          addLog(s, `Momen viral tak terduga itu langsung mendatangkan 24.000 pengikut baru dan honor endorse ${rp(pay)}!`, { tone: 'good' });
        }
      },
      {
        label: 'Kunci akun dan hindari sorotan',
        run: (s) => {
          applyStatDelta(s, { stres: -8, kebahagiaan: 4 });
          addLog(s, 'Aku memilih mengunci akun dan menunggu tren berlalu demi menjaga privasi hidupku.');
        }
      }
    ]
  },

  twist_tolong_pengusaha: {
    kind: 'twist', minAge: 18, maxAge: 58, once: true,
    title: 'Pria Pingsan di Pinggir Jalan',
    body: 'Saat hujan rintik, seorang pria paruh baya jatuh pingsan di trotoar. Orang-orang ragu mendekat.',
    choices: [
      {
        label: 'Segera bantu bawa ke klinik terdekat',
        run: (s) => {
          const gain = eraCost(25000000, currentYear(s));
          addIncome(s, 'Lainnya', 'Hadiah terima kasih dari keluarga pengusaha', gain);
          applyStatDelta(s, { empati: 12, kebahagiaan: 14, repKampung: 12 });
          addLog(s, `Ternyata pria yang kutolong adalah pengusaha besar! Keluarganya datang mengucapkan terima kasih dan memberi hadiah ${rp(gain)}.`, { tone: 'good' });
        }
      },
      {
        label: 'Cuma lapor satpam sekitar lalu pergi',
        run: (s) => {
          applyStatDelta(s, { empati: 1 });
          addLog(s, 'Aku memanggil satpam terdekat untuk membantu lalu melanjutkan perjalananku.');
        }
      }
    ]
  },

  twist_motor_hilang: {
    kind: 'twist', minAge: 16, maxAge: 55, requireMotor: true, once: true,
    title: 'Motor Raib di Parkiran',
    body: 'Begitu keluar dari minimarket malam hari, motormu sudah tidak ada di parkiran. Hanya tersisa helm tergantung di pagar.',
    choices: [
      {
        label: 'Lapor polisi & cek rekaman CCTV',
        run: (s) => {
          if (getRng(s).chance(0.45)) {
            applyStatDelta(s, { kebahagiaan: 10, stres: -4 });
            addLog(s, 'Syukurlah! Rekaman CCTV jelas dan tiga pekan kemudian polisi berhasil menemukan motorku kembali.', { tone: 'good' });
          } else {
            const idx = s.finance.vehicles.findIndex((v) => v.type === 'motor');
            if (idx >= 0) s.finance.vehicles.splice(idx, 1);
            applyStatDelta(s, { kebahagiaan: -14, stres: 12 });
            addLog(s, 'Meski sudah melapor ke polisi, motorku tidak kunjung ditemukan dan harus kuikhlaskan.', { tone: 'bad' });
          }
        }
      },
      {
        label: 'Sebar info lewat komunitas warga',
        run: (s) => {
          if (getRng(s).chance(0.5)) {
            applyStatDelta(s, { kebahagiaan: 12, repKampung: 6 });
            addLog(s, 'Berkat solidaritas komunitas warga, motorku berhasil dicegat sebelum sempat dibawa kabur jauh!', { tone: 'good' });
          } else {
            const idx = s.finance.vehicles.findIndex((v) => v.type === 'motor');
            if (idx >= 0) s.finance.vehicles.splice(idx, 1);
            applyStatDelta(s, { kebahagiaan: -12, stres: 10 });
            addLog(s, 'Pencarian keliling sampai dini hari belum membuahkan hasil; motorku benar-benar hilang.', { tone: 'bad' });
          }
        }
      }
    ]
  },

  twist_pasangan_pinjol: {
    kind: 'twist', minAge: 20, maxAge: 55, minYear: 2018, requirePartner: true, once: true,
    title: 'Tagihan Pinjol Rahasia Pasangan',
    body: 'Tanpa sengaja aku melihat pesan teror penagih pinjol di ponsel {partner}. Ternyata ada utang diam-diam yang membengkak!',
    choices: [
      {
        label: 'Hadapi jujur dan bantu bereskan bersama',
        run: (s) => {
          const p = getPartner(s);
          const help = Math.min(Math.max(0, s.finance.cash), eraCost(10000000, currentYear(s)));
          if (help > 0) spendMoney(s, 'Lainnya', 'Bantu lunasi pinjol rahasia pasangan', help, { mandatory: false });
          adjustNpc(p, { closeness: 10, trust: -5, stress: -15, utangBudi: 20 }, 'Dibantu melunasi pinjol rahasia', currentYear(s));
          applyStatDelta(s, { stres: 10, empati: 8 });
          addLog(s, `Setelah pertengkaran panjang, aku membantu menutup ${rp(help)} pinjol ${p?.name || 'pasanganku'} dengan janji keterbukaan penuh.`, { tone: 'twist' });
        }
      },
      {
        label: 'Marah besar & bekukan kepercayaan',
        run: (s) => {
          const p = getPartner(s);
          adjustNpc(p, { closeness: -28, trust: -30, stress: 15 }, 'Ketahuan utang pinjol diam-diam', currentYear(s));
          applyStatDelta(s, { kebahagiaan: -12, stres: 14 });
          addLog(s, `Kepercayaanku pada ${p?.name || 'pasanganku'} anjlok drastis akibat utang pinjol yang disembunyikan.`, { tone: 'bad' });
        }
      }
    ]
  }
};

function getVisibleChoices(ev, state) {
  return (ev?.choices || []).filter((c) => !c.showIf || c.showIf(state));
}

export function getStoryEventView(state, eventId) {
  const ev = STORY_EVENTS[eventId];
  if (!ev) return null;
  const visible = getVisibleChoices(ev, state);
  return {
    id: eventId,
    kind: ev.kind,
    title: fmt(ev.title, state),
    body: fmt(ev.body, state),
    choices: visible.map((c) => ({ label: fmt(c.label, state) }))
  };
}

export function resolveStoryChoice(state, eventId, choiceIdx, meta = {}) {
  const ev = STORY_EVENTS[eventId];
  if (!ev) return;
  const visible = getVisibleChoices(ev, state);
  const ch = visible[choiceIdx] || ev.choices[choiceIdx];
  if (!ch) return;
  if (!Array.isArray(state.char.usedEvents)) state.char.usedEvents = [];
  if (!state.char.usedEvents.includes(eventId)) state.char.usedEvents.push(eventId);
  if (ev.cooldownYears) {
    if (!state.char.eventCooldowns || typeof state.char.eventCooldowns !== 'object') state.char.eventCooldowns = {};
    state.char.eventCooldowns[eventId] = currentYear(state);
  }

  const lastLogId = (s) => {
    const g = s.journal?.[s.journal.length - 1];
    return g?.entries?.[g.entries.length - 1]?.id || null;
  };
  const prevLastId = lastLogId(state);
  ch.run(state, meta);
  const newLastId = lastLogId(state);
  const originId = newLastId !== prevLastId ? newLastId : (meta.originId || null);

  const cleanTitle = fmt(ev.title, state);
  const cleanChoice = fmt(ch.label, state);
  const sig = inferSignalsFromOutcome(cleanTitle, cleanChoice, {});
  if (ev.kind === 'twist' || ev.kind === 'crucial') {
    recordDecisionTurnpoint(state, {
      title: cleanTitle,
      choiceLabel: cleanChoice,
      age: state.char.age,
      year: currentYear(state),
      originId,
      impact: ev.kind === 'twist' ? 'Titik balik dari kejadian tak terduga.' : 'Pilihan penting yang membentuk jalan hidup.'
    });
  }
  if (eventId === 'dewasa_tawaran_merantau' && choiceIdx === 0) {
    grantTrait(state, 'anak_rantau', {
      reason: 'Memilih berangkat merantau demi peluang baru.',
      originId,
      originSummary: `${cleanTitle}: ${cleanChoice}`
    });
    sig.mandiri = (sig.mandiri || 0) + 2;
  }
  if (Object.keys(sig).length) {
    addHabitSignals(state, sig, {
      originId,
      originSummary: `${cleanTitle}: ${cleanChoice}`,
      reason: `Dipicu oleh pilihan: ${cleanChoice}`
    });
  }
}

export function pickAnnualEventsForTurn(state) {
  if (isInPrison(state)) return [];
  const age = state.char.age;
  const year = currentYear(state);
  const rng = getRng(state);
  const traitFx = getActiveTraitEffects(state);
  const traits = state.char.traits || [];
  if (!Array.isArray(state.char.usedEvents)) state.char.usedEvents = [];
  const used = state.char.usedEvents;
  const queued = [];

  // 1. Due delayed causal consequences FIRST (lewati item tak valid agar callback valid berikutnya tidak terbuang)
  const ageNow = state.char?.age || 0;
  if (Array.isArray(state.delayedQueue) && state.delayedQueue.length) {
    let pickedValid = null;
    while (!pickedValid) {
      const dueIdx = state.delayedQueue.findIndex((item) => item.triggerAge <= ageNow);
      if (dueIdx < 0) break;
      const [cand] = state.delayedQueue.splice(dueIdx, 1);
      if (cand && STORY_EVENTS[cand.eventId] && !used.includes(cand.eventId) && isCallbackNpcValid(state, cand.eventId)) {
        pickedValid = cand;
      }
    }
    if (pickedValid) {
      queued.push({
        type: 'story_event',
        eventId: pickedValid.eventId,
        isCallback: true,
        originId: pickedValid.originId,
        originSummary: pickedValid.originSummary
      });
    }
  }

  // Helper to check eligibility
  const eligible = (kind) => Object.entries(STORY_EVENTS).filter(([id, ev]) => {
    if (ev.kind !== kind) return false;
    if (ev.once && used.includes(id)) return false;
    if (ev.minAge !== undefined && age < ev.minAge) return false;
    if (ev.maxAge !== undefined && age > ev.maxAge) return false;
    if (ev.minYear !== undefined && year < ev.minYear) return false;
    if (ev.requireJob && !state.career.jobId) return false;
    if (ev.requireMotor && !state.finance.vehicles.some((v) => v.type === 'motor')) return false;
    if (ev.requirePartner && !getPartner(state)) return false;
    if (!isStoryEventContextValid(state, id)) return false;
    return true;
  }).map(([id]) => id);

  // 2. Adaptive Plot Twist (peluang naik jika punya sifat berisiko atau stres tinggi)
  const lastTwist = state.char.lastTwistAge ?? -10;
  const twistChance = traitFx.hasRiskFlag ? 0.30 : (traits.includes('Jujur') || traits.includes('Empati Tinggi')) ? 0.24 : 0.20;
  if (age >= 7 && (age - lastTwist) >= 3 && rng.chance(twistChance)) {
    const twists = eligible('twist');
    if (twists.length) {
      let preferred = twists;
      if (traits.includes('Jujur') || traits.includes('Empati Tinggi')) {
        const karmaPool = twists.filter((id) => ['twist_tolong_pengusaha', 'twist_tanah_tol', 'twist_viral_mendadak'].includes(id));
        if (karmaPool.length && rng.chance(0.55)) preferred = karmaPool;
      } else if (traitFx.hasRiskFlag) {
        const riskPool = twists.filter((id) => ['twist_motor_hilang', 'twist_pasangan_pinjol', 'twist_phk_ortu'].includes(id));
        if (riskPool.length && rng.chance(0.55)) preferred = riskPool;
      }
      const tid = rng.pick(preferred);
      state.char.lastTwistAge = age;
      queued.push({ type: 'story_event', eventId: tid, isTwist: true });
    }
  }

  // 2.5 Dinamika Berulang Generasi Sandwich berbasis tanggungan nyata & sifat (Kloter 3.5)
  const sandwichEv = STORY_EVENTS.dewasa_sandwich_adik;
  const lastSandwichYr = state.char.eventCooldowns?.dewasa_sandwich_adik;
  const sandwichReady = age >= (sandwichEv.minAge || 23)
    && age <= (sandwichEv.maxAge || 52)
    && (lastSandwichYr === undefined || (year - lastSandwichYr) >= (sandwichEv.cooldownYears || 3))
    && Boolean(findSandwichDependent(state));
  if (queued.length < 1 && sandwichReady && rng.chance(getSandwichTriggerChance(state))) {
    queued.push({ type: 'story_event', eventId: 'dewasa_sandwich_adik', isSandwich: true });
    return queued;
  }

  // 3. One-off Crucial Story Dilemma
  if (age >= 2 && queued.length < 1 && rng.chance(0.35)) {
    const crucials = eligible('crucial').filter((id) => id !== 'bayi_tedak_siten' && id !== 'dewasa_sandwich_adik');
    if (crucials.length) {
      queued.push({ type: 'story_event', eventId: rng.pick(crucials) });
    }
  }

  return queued;
}

// Procedural repeatable yearly dilemmas (so no year ever feels empty even after one-off stories finish)
STORY_EVENTS.proc_keluarga_waktu = {
  kind: 'procedural',
  title: 'Momen Keluarga Tahun Ini',
  body: 'Keluarga merencanakan kumpul makan bersama di rumah {ibu}, bertepatan dengan rencanamu mengejar target pribadi.',
  choices: [
    {
      label: 'Utamakan hadir bersama keluarga',
      run: (s) => {
        s.npcs.filter((n) => ['parents', 'siblings', 'partner', 'children'].includes(n.group) && n.alive)
          .forEach((n) => adjustNpc(n, { closeness: 6, respect: 3 }, 'Menyempatkan kumpul keluarga', currentYear(s)));
        applyStatDelta(s, { kebahagiaan: 6, repKeluarga: 6, stres: -4 });
        addLog(s, 'Aku memilih meluangkan waktu berkumpul bersama keluarga. Tawa di meja makan membuat lelahku hilang.', { tone: 'good' });
      }
    },
    {
      label: 'Minta izin fokus mengejar target pribadi',
      run: (s) => {
        adjustNpc(getMother(s), { closeness: -4 }, 'Tidak sempat hadir acara keluarga', currentYear(s));
        applyStatDelta(s, { kecerdasan: 3, disiplin: 4, stres: 3 });
        if (s.career.jobId) s.career.performance = clamp(s.career.performance + 6);
        addLog(s, 'Aku meminta maaf tidak bisa hadir demi menuntaskan target pribadi. Progresku maju, meski keluarga agak kecewa.');
      }
    }
  ]
};

STORY_EVENTS.proc_keuangan_gaya = {
  kind: 'procedural',
  title: 'Dilema Pengeluaran Tahunan',
  body: 'Menjelang akhir tahun, teman-teman mengajak patungan acara besar dan liburan singkat. Bagaimana sikapmu?',
  choices: [
    {
      label: 'Ikut meramaikan demi pergaulan',
      run: (s) => {
        const spend = Math.min(Math.max(0, s.finance.cash), eraCost(650000, currentYear(s)));
        if (spend > 0) spendMoney(s, 'Gaya Hidup', 'Patungan acara akhir tahun bersama teman', spend, { mandatory: false });
        s.npcs.filter((n) => n.group === 'friends' && n.alive).forEach((n) => adjustNpc(n, { closeness: 7 }));
        applyStatDelta(s, { kebahagiaan: 8, stres: -5 });
        addLog(s, `Aku ikut patungan acara akhir tahun (${rp(spend)}) bersama teman-teman. Hubungan pertemanan makin akrab.`, { tone: 'good' });
      }
    },
    {
      label: 'Tahan diri dan simpan uangnya',
      run: (s) => {
        const fx = getActiveTraitEffects(s);
        const bonus = eraCost(450000, currentYear(s));
        addIncome(s, 'Lainnya', 'Hasil berhemat & menabung akhir tahun', bonus);
        applyStatDelta(s, { disiplin: 5, stres: -2 });
        if (fx.frugalSocialFriction) {
          s.npcs.filter((n) => n.group === 'friends' && n.alive).slice(0, 2).forEach((n) => adjustNpc(n, { closeness: -2 }));
          addLog(s, `Aku menahan pengeluaran dan menabung ${rp(bonus)}, meski beberapa teman sempat menyindirku terlalu irit.`, { tone: 'warn' });
        } else {
          addLog(s, `Aku memilih menahan pengeluaran tahun ini dan berhasil menyisihkan tabungan tambahan ${rp(bonus)}.`, { tone: 'good' });
        }
      }
    }
  ]
};

STORY_EVENTS.proc_kesehatan_rutin = {
  kind: 'procedural',
  title: 'Sinyal Kelelahan Tubuh',
  body: 'Belakangan tidurku sering tidak teratur dan punggung terasa pegal setelah beraktivitas panjang.',
  choices: [
    {
      label: 'Disiplin perbaiki jam tidur & olahraga',
      run: (s) => {
        applyStatDelta(s, { kesehatan: 7, stres: -7, disiplin: 4 });
        addLog(s, 'Aku menata ulang jam tidur dan mulai rutin bergerak setiap pagi. Tubuhku terasa jauh lebih bugar.', { tone: 'good' });
      }
    },
    {
      label: 'Tahan dulu pakai kopi dan lanjut kerja/belajar',
      run: (s) => {
        applyStatDelta(s, { kesehatan: -5, stres: 7, kecerdasan: 3 });
        if (s.edu.statusAktif === 'aktif_sekolah') s.edu.nilaiRapor = clamp(s.edu.nilaiRapor + 4);
        addLog(s, 'Aku memaksakan diri tetap produktif meski kurang tidur. Hasilnya lumayan, tapi badan mulai protes.', { tone: 'warn' });
      }
    }
  ]
};

function pickProceduralYearlyDilemmaId(state, rng) {
  if (state.char.age < 6) return 'proc_keluarga_waktu';
  return rng.pick(['proc_keluarga_waktu', 'proc_keuangan_gaya', 'proc_kesehatan_rutin']);
}

// =====================================================================
// BAGIAN 2.3 (180 KEJADIAN ACAK + COOLDOWN 5 TH) & 2.4 (PERTANYAAN WAJIB)
// =====================================================================

export function matchesScenarioCondition(state, cond) {
  if (!cond) return true;
  const c = state.char;
  const age = c.age || 0;
  const year = currentYear(state);
  const fin = state.finance || {};
  const npcs = state.npcs || [];
  const vehicles = fin.vehicles || [];
  const props = fin.properties || [];
  const partner = getPartner(state);
  const isMarried = Boolean(partner && (partner.role === 'Suami' || partner.role === 'Istri'));

  if (cond.minAge !== undefined && age < cond.minAge) return false;
  if (cond.maxAge !== undefined && age > cond.maxAge) return false;
  if (cond.minYear !== undefined && year < cond.minYear) return false;
  if (cond.maxYear !== undefined && year > cond.maxYear) return false;
  if (cond.religion && c.religion !== cond.religion) return false;
  if (Array.isArray(cond.religions) && !cond.religions.includes(c.religion)) return false;
  if (cond.hasMotor && !vehicles.some((v) => v.type === 'motor')) return false;
  if (cond.hasCar && !vehicles.some((v) => v.type === 'mobil')) return false;
  if (cond.hasBike && !vehicles.some((v) => v.type === 'sepeda')) return false;
  if (cond.hasVehicle && vehicles.length === 0) return false;
  if (cond.hasProperty && props.length === 0) return false;
  if (cond.hasParents && getParents(state).length === 0) return false;
  if (cond.hasSibling && !npcs.some((n) => n.group === 'siblings' && n.alive)) return false;
  if (cond.hasFriend && !npcs.some((n) => n.group === 'friends' && n.alive && !n.isEnemy)) return false;
  if (cond.hasPartner && !partner) return false;
  if (cond.married && !isMarried) return false;
  if (cond.unmarried && isMarried) return false;
  if (cond.hasChildren && !npcs.some((n) => n.group === 'children' && n.alive)) return false;
  if (cond.hasGrandchildren && !npcs.some((n) => n.group === 'grandchildren' && n.alive)) return false;
  if (cond.inPaud && state.edu?.statusAktif !== 'paud_tk') return false;
  if (cond.inSchool && state.edu?.statusAktif !== 'aktif_sekolah') return false;
  if (cond.inCollege && state.edu?.statusAktif !== 'aktif_kuliah') return false;
  if (cond.inDomesticCollege && !isInDomesticCollege(state)) return false;
  if (cond.inAbroadCollege && !isInAbroadCollege(state)) return false;
  if (cond.inIndonesia && isCharacterAbroad(state)) return false;
  if (cond.isAbroad && !isCharacterAbroad(state)) return false;
  if (cond.hasJob && !state.career?.jobId) return false;
  if (cond.hasPartTime && !state.career?.partTime) return false;
  if (cond.unemployed && (state.career?.jobId || state.career?.businesses?.length > 0)) return false;
  if (cond.hasBusiness && !(state.career?.businesses?.length > 0)) return false;
  if (cond.livingWithParents && !c.livingWithParents) return false;
  if (cond.livingAlone && c.livingWithParents) return false;
  if (cond.minCash !== undefined && (fin.cash || 0) < eraCost(cond.minCash, year)) return false;
  if (cond.maxCash !== undefined && (fin.cash || 0) > eraCost(cond.maxCash, year)) return false;
  if (cond.minStress !== undefined && (c.hidden?.stres || 0) < cond.minStress) return false;
  if (cond.maxHealth !== undefined && (c.stats?.kesehatan ?? 100) > cond.maxHealth) return false;
  if (cond.hasIllness && !(c.illnesses?.length > 0)) return false;
  if (cond.sickOrWeak && !(c.illnesses?.length > 0 || (c.stats?.kesehatan ?? 100) < 55)) return false;
  return true;
}

function applyDataEffects(state, eff = {}, reasonLabel = 'Kejadian tahunan') {
  const year = currentYear(state);
  if (eff.stats) applyStatDelta(state, eff.stats);

  if (eff.cash) {
    const scaled = eraCost(Math.abs(eff.cash), year);
    if (eff.cash > 0) {
      addIncome(state, eff.cashCat || 'Lainnya', reasonLabel, scaled);
    } else {
      const actualSpend = Math.min(Math.max(0, state.finance.cash || 0), scaled);
      if (actualSpend > 0) {
        spendMoney(state, eff.cashCat || 'Lainnya', reasonLabel, actualSpend, { mandatory: false });
      }
    }
  }

  if (eff.relGroup && eff.relDelta) {
    const targets = (state.npcs || []).filter((n) => n.alive && n.group === eff.relGroup);
    targets.forEach((n) => adjustNpc(n, { closeness: eff.relDelta }));
  }

  if (eff.addIllness && !hasIllness(state, eff.addIllness)) {
    addIllness(state, eff.addIllness, { diagnosedYear: year, severity: 'sedang' });
  }
  if (eff.cureIllness && state.char.illnesses.length > 0) {
    removeIllness(state, 0);
  }
}

// 2.3: Ambil & jalankan 1 kejadian acak sesuai kelompok umur, kondisi, dan jeda 5 tahun [default]
export function triggerRandomAnnualScenario(state) {
  if (!state?.char?.alive || state.char.age < 1 || isInPrison(state)) return null;
  if (!state.char.eventCooldowns || typeof state.char.eventCooldowns !== 'object') {
    state.char.eventCooldowns = {};
  }
  const year = currentYear(state);
  const groupId = getAgeGroupId(state.char.age);
  const cooldown = GAMEPLAY_B2_CONSTANTS.RANDOM_EVENT_COOLDOWN_YEARS; // 5 [default]
  const rng = getRng(state);

  const pool = RANDOM_ANNUAL_EVENTS.filter((sc) => {
    if (sc.group !== groupId) return false;
    const lastYr = state.char.eventCooldowns[sc.id];
    if (lastYr !== undefined && (year - lastYr) < cooldown) return false;
    return matchesScenarioCondition(state, sc.cond);
  });

  if (!pool.length) return null;
  const picked = rng.pick(pool);
  state.char.eventCooldowns[picked.id] = year;

  const title = fmt(picked.title, state);
  const text = fmt(picked.text, state);
  applyDataEffects(state, picked, title);
  addLog(state, `${title}: ${text}`, { tone: picked.tone || 'normal' });

  return {
    id: picked.id,
    theme: picked.theme,
    title,
    text,
    tone: picked.tone || 'normal'
  };
}

// 2.4: Pilih 1 sampai 4 [default] pertanyaan wajib sebelum tambah tahun
export function pickPreTurnQuestions(state) {
  if (!state?.char?.alive || isInPrison(state)) return [];
  if (!state.char.questionCooldowns || typeof state.char.questionCooldowns !== 'object') {
    state.char.questionCooldowns = {};
  }
  const year = currentYear(state);
  const groupId = getAgeGroupId(Math.max(1, state.char.age));
  const cooldown = GAMEPLAY_B2_CONSTANTS.PRE_TURN_QUESTION_COOLDOWN_YEARS; // 5 [default]
  const rng = getRng(state);
  const count = rng.int(
    GAMEPLAY_B2_CONSTANTS.PRE_TURN_QUESTIONS_MIN,
    GAMEPLAY_B2_CONSTANTS.PRE_TURN_QUESTIONS_MAX
  ); // 1..4 [default]

  let eligible = PRE_TURN_QUESTIONS.filter((q) => {
    if (!q.groups.includes(groupId)) return false;
    const lastYr = state.char.questionCooldowns[q.id];
    if (lastYr !== undefined && (year - lastYr) < cooldown) return false;
    return matchesScenarioCondition(state, q.cond);
  });

  // Fallback jika hampir semua sudah kena cooldown
  if (eligible.length < count) {
    const extra = PRE_TURN_QUESTIONS.filter((q) =>
      q.groups.includes(groupId)
      && !eligible.some((e) => e.id === q.id)
      && matchesScenarioCondition(state, q.cond)
    );
    eligible = [...eligible, ...extra];
  }

  // Pisahkan pertanyaan prioritas tinggi (termasuk yang cocok dengan sifat, stres, kesehatan, atau kota)
  const traits = state.char.traits || [];
  const city = getCity(state.char.cityId);
  const scoreQ = (q) => {
    let sc = (q.priority || 0) * 10;
    const blob = `${q.title} ${q.prompt}`.toLowerCase();
    if (traits.includes('Boros') && /(uang|belanja|jajan|tabung|harga|utang)/.test(blob)) sc += 5;
    if (traits.includes('Suka Menunda') && /(tugas|ujian|dokter|servis|tidur|jadwal)/.test(blob)) sc += 5;
    if (traits.includes('Gengsian') && /(teman|pamer|traktir|gaya|tren)/.test(blob)) sc += 5;
    if ((state.char.hidden?.stres || 0) >= 65 && /(stres|lelah|tidur|libur|istirahat)/.test(blob)) sc += 6;
    if ((city?.stressDelta || 0) >= 2 && /(macet|kerja|lembur|stres|kota)/.test(blob)) sc += 3;
    return sc;
  };

  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const sorted = shuffle(eligible).sort((a, b) => scoreQ(b) - scoreQ(a));
  const chosen = sorted.slice(0, count);
  return chosen.map((q) => ({
    id: q.id,
    title: fmt(q.title, state),
    prompt: fmt(q.prompt, state),
    choices: q.choices.map((c) => ({ label: fmt(c.label, state) }))
  }));
}

// 2.4: Terapkan akibat jawaban SETELAH tahun bertambah (+1 tahun)
export function applyPendingPreTurnConsequences(state) {
  if (isInPrison(state)) {
    state.pendingPreTurnAnswers = [];
    return [];
  }
  const pending = Array.isArray(state.pendingPreTurnAnswers) ? state.pendingPreTurnAnswers : [];
  state.pendingPreTurnAnswers = [];
  if (!pending.length) return [];

  if (!state.char.questionCooldowns || typeof state.char.questionCooldowns !== 'object') {
    state.char.questionCooldowns = {};
  }
  const year = currentYear(state);
  const rng = getRng(state);
  const outcomes = [];

  for (const ans of pending) {
    const qObj = PRE_TURN_QUESTIONS.find((x) => x.id === ans.questionId);
    if (!qObj) continue;
    const choice = qObj.choices[ans.choiceIdx];
    if (!choice) continue;

    state.char.questionCooldowns[qObj.id] = year;
    const qTitle = fmt(qObj.title, state);
    const chLabel = fmt(choice.label, state);
    const outText = fmt(choice.outcomeText, state);

    applyDataEffects(state, choice, qTitle);
    const originId = addLog(state, `${qTitle} — ${outText}`, { tone: choice.tone || 'normal' });
    outcomes.push({
      title: qTitle,
      text: outText,
      tone: choice.tone || 'normal',
      isFollowup: false
    });

    // Setiap jawaban pertanyaan membentuk kebiasaan & sifat karakter
    const sig = inferSignalsFromOutcome(qTitle, chLabel, choice);
    const formedTraits = Object.keys(sig).length
      ? addHabitSignals(state, sig, {
        originId,
        originSummary: `${qTitle}: ${chLabel}`,
        reason: `Pilihan saat menghadapi "${qTitle}".`
      })
      : [];

    if (formedTraits.length || choice.followup || Math.abs(choice.cash || 0) >= 1000000) {
      recordDecisionTurnpoint(state, {
        title: qTitle,
        choiceLabel: chLabel,
        age: state.char.age,
        year,
        originId,
        impact: formedTraits.length
          ? `Membentuk sifat: ${formedTraits.map((t) => t.label).join(', ')}.`
          : choice.followup
            ? 'Berpotensi memicu dampak lanjutan.'
            : 'Berpengaruh pada kondisi tahun ini.'
      });
    }

    // Jadwalkan efek bumerang/karma jangka panjang bila sinyal kuat
    if (sig.penunda >= 2 && !state.char.usedEvents?.includes('cb_tunda_sehat') && state.char.age >= 10) {
      scheduleDelayed(state, 'cb_tunda_sehat', rng.int(1, 3), originId, `${qTitle}: ${chLabel}`, 0.35);
    } else if (sig.boros >= 2 && !state.char.usedEvents?.includes('cb_boros_tagihan') && state.char.age >= 16) {
      scheduleDelayed(state, 'cb_boros_tagihan', rng.int(1, 2), originId, `${qTitle}: ${chLabel}`, 0.4);
    } else if (sig.jujur >= 2 && !state.char.usedEvents?.includes('cb_reputasi_jujur') && state.char.age >= 14) {
      scheduleDelayed(state, 'cb_reputasi_jujur', rng.int(2, 4), originId, `${qTitle}: ${chLabel}`, 0.35);
    }

    // Kejadian lanjutan dari jawaban (mis. tidak periksa saat sakit -> sakit parah di tahun baru)
    if (choice.followup && rng.chance(choice.followup.chance ?? 0.5)) {
      const fu = choice.followup;
      const fuText = fmt(fu.text, state);
      applyDataEffects(state, fu, `${qTitle} (Akibat Lanjutan)`);
      addLog(state, fuText, {
        tone: fu.tone || 'warn',
        originId,
        originSummary: `${qTitle}: ${chLabel}`
      });
      outcomes.push({
        title: `Akibat Lanjutan: ${qTitle}`,
        text: fuText,
        tone: fu.tone || 'warn',
        isFollowup: true
      });
    }
  }

  return outcomes;
}


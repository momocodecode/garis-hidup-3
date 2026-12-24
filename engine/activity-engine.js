import { CITIES, RELIGIONS, eraCost, getEraInfo, rp } from '../data/eras.js?v=v13';
import { EMIGRATION_COUNTRIES, BOOK_CATALOG } from '../data/activities-data.js?v=v13';
import {
  getSkillLevel, JOGGING_PACES, JOGGING_DURATIONS, CFD_OPTIONS,
  MARTIAL_ARTS, getMartialBelt, INSTRUMENTS_24, GYM_TIERS,
  COOKING_LESSONS, MEDITATION_OPTIONS
} from '../data/skills-data.js?v=v13';
import { clamp, getRng } from './rng.js?v=v13';
import { addLog, setStage } from './journal.js?v=v13';
import {
  currentYear, getQuotaCount, bumpQuota, evaluateHealthcareAccess,
  requestBpjsOrSktm, applyStatDelta, getParents, getPartner,
  isInPrison, applyPrisonConsequences, hasIllness, addIllness, removeIllness, getIllnessNames
} from './rules.js?v=v13';
import { processPayment } from './funding.js?v=v13';
import { addIncome } from './finance-engine.js?v=v13';
import {
  relocateCharacterAbroad, returnCharacterToIndonesia, triggerBondBreachPenalty,
  isCharacterAbroad, isInAbroadCollege, startAusbildungGermany, startWhvAustralia,
  extendWhvAustralia, ensureAbroadEduFields
} from './abroad-engine.js?v=v13';
import { getAbroadEconomyProfile } from '../data/abroad-jobs-data.js?v=v13';
import { getCountryRule } from '../data/visa-rules-data.js?v=v13';
import { markActivityDone, ensureLifestyleState } from './lifestyle-decay.js?v=v13';
import { createNpc } from './state.js?v=v13';
import { issueKtp, issueKia, activateIkd } from './license-engine.js?v=v13';
import {
  syncSocialMediaState, registerNpwpCoretax, switchBpjsSegment, resolveDtsenMisclassification
} from './wni-adult-engine.js?v=v13';


function ensureSkills(state) {
  if (!state.char.skills) {
    state.char.skills = { jogging: 0, gym: 0, meditation: 0, gardening: 0, martial: {}, instruments: {}, cooking: {} };
  }
  const sk = state.char.skills;
  if (!sk.martial) sk.martial = {};
  if (!sk.instruments) sk.instruments = {};
  if (!sk.cooking) sk.cooking = {};
  return sk;
}

export function getActivitySubOptions(state, actId) {
  ensureLifestyleState(state);
  const age = state.char.age;
  const year = currentYear(state);
  const era = getEraInfo(year);
  const bpjsMap = {
    ppu: 'Aktif (PPU/Askes)', mandiri_aktif: 'Aktif (Mandiri)',
    pbi_aktif: 'Aktif (PBI/SKTM)', menunggak: 'Menunggak', tidak_punya: 'Tidak Punya',
    nonaktif_ln: 'Nonaktif (Di Luar Negeri)'
  };
  const abroadNow = isCharacterAbroad(state);
  const hasBpjs = !abroadNow && ((era.bpjs && ['ppu', 'mandiri_aktif', 'pbi_aktif'].includes(state.char.bpjsStatus)) || (!era.bpjs && state.char.bpjsStatus === 'ppu'));

  switch (actId) {
    case 'doctor': {
      const needMed = state.char.illnesses.length > 0 || state.char.stats.kesehatan < 65;
      const needPsych = state.char.hidden.stres >= 40 || state.char.stats.kebahagiaan < 45;
      return [
        { id: 'mcu', label: 'Medical Check Up (Periksa Rutin)', tag: rp(eraCost(350000, year)), cost: eraCost(350000, year), isMedical: true },
        { id: 'puskesmas', label: 'Puskesmas / Dokter Umum', tag: !needMed ? 'Sehat' : (bpjsMap[state.char.bpjsStatus] || 'Tidak Punya'), cost: hasBpjs ? 0 : eraCost(160000, year), isMedical: true },
        { id: 'swasta', label: 'Dokter Spesialis & RS Swasta', tag: !needMed ? 'Sehat' : rp(eraCost(950000, year)), cost: eraCost(950000, year), isMedical: true },
        { id: 'igd', label: 'Instalasi Gawat Darurat (IGD)', tag: state.char.stats.kesehatan < 35 || state.char.illnesses.length > 0 ? (hasBpjs ? 'BPJS' : rp(eraCost(1400000, year))) : 'Darurat Saja', cost: hasBpjs ? 0 : eraCost(1400000, year), isMedical: true },
        { id: 'optik', label: 'Dokter Mata & Optik', tag: age < 6 ? 'Min 6 th' : rp(eraCost(450000, year)), cost: eraCost(450000, year), locked: age < 6 },
        { id: 'psikolog', label: 'Psikolog / Psikiater', tag: age < 13 ? 'Min 13 th' : !needPsych ? 'Mental Stabil' : rp(eraCost(400000, year)), cost: eraCost(400000, year), locked: age < 13 },
        { id: 'donor_pmi', label: 'Donor Darah PMI', tag: age < 17 || age > 60 ? '17–60 th' : 'Gratis', cost: 0, locked: age < 17 || age > 60 },
        { id: 'alternatif', label: 'Pengobatan Alternatif / Urut', tag: !needMed ? 'Sehat' : rp(eraCost(120000, year)), cost: eraCost(120000, year) },
        { id: 'dukun', label: 'Orang Pintar / Dukun', tag: age < 18 ? 'Min 18 th' : !needMed ? 'Sehat' : rp(eraCost(600000, year)), cost: eraCost(600000, year), locked: age < 18 },
        { id: 'urus_bpjs', label: age < 17 ? 'Minta Ortu Urus BPJS / Bantuan Kemiskinan' : 'Aktifkan BPJS Mandiri / Urus PBI', tag: abroadNow ? 'Di Luar Negeri' : (bpjsMap[state.char.bpjsStatus] || 'Tidak Punya'), cost: 0, locked: abroadNow },
        ...(!abroadNow && (state.char.dtsen?.misclassified || state.char.dtsen?.disputePending) ? [
          { id: 'sanggah_dtsen', label: `Sanggah Desil ${year >= 2025 ? 'DTSEN' : 'DTKS'} di Kelurahan`, tag: `Desil ${state.char.dtsen?.desil || 6}`, cost: 0 }
        ] : []),
        ...(!abroadNow && age >= 17 && ['mandiri_aktif', 'pbi_aktif'].includes(state.char.bpjsStatus) ? [
          { id: 'ganti_kelas_bpjs', label: 'Ubah Kelas / Segmen BPJS Kesehatan', tag: state.char.bpjsTier || 'Aktif', cost: 0 }
        ] : [])
      ];
    }
    case 'fertility':
      return [
        { id: 'toggle_kb', label: state.char.birthControl ? 'Hentikan Program KB' : 'Gunakan Kontrasepsi / KB', tag: state.char.birthControl ? 'Aktif' : 'Nonaktif', cost: 0 },
        { id: 'ivf', label: 'Program Hamil / Bayi Tabung (IVF)', tag: age < 20 ? 'Min 20 th' : rp(eraCost(65000000, year)), cost: eraCost(65000000, year), locked: age < 20 },
        { id: 'steril', label: 'Sterilisasi KB (MOW / MOP)', tag: age < 25 ? 'Min 25 th' : rp(eraCost(4500000, year)), cost: eraCost(4500000, year), locked: age < 25 }
      ];
    case 'rehab':
      return [
        { id: 'konseling', label: 'Konseling Lepas Rokok / Judol', tag: rp(eraCost(350000, year)), cost: eraCost(350000, year) },
        { id: 'bnn', label: 'Rehabilitasi Medis BNN / RSKO', tag: year < 2002 ? 'Era 2002+' : 'Gratis', cost: 0, locked: year < 2002 },
        { id: 'pesantren_rehab', label: 'Pesantren / Panti Rehabilitasi', tag: rp(eraCost(3200000, year)), cost: eraCost(3200000, year) }
      ];
    case 'identity':
      return [
        { id: 'coming_out', label: 'Terbuka soal Orientasi Seksual (Coming Out)', tag: state.char.outStatus, cost: 0, locked: age < 13 },
        { id: 'gender_expr', label: 'Sesuaikan Ekspresi Gender', tag: state.char.genderIdentity, cost: 0, locked: age < 12 },
        { id: 'ganti_nama', label: 'Ganti Nama Resmi (Pengadilan Negeri)', tag: age < 18 ? 'Min 18 th' : rp(eraCost(2500000, year)), cost: 0, directModal: true, locked: age < 18 },
        { id: 'pindah_agama', label: 'Pindah Agama Resmi (Konversi)', tag: age < 17 ? 'Min 17 th' : state.char.religion, cost: 0, directModal: true, locked: age < 17 }
      ];
    case 'pray':
      return [
        { id: 'ibadah_harian', label: 'Ibadah & Doa Pribadi', tag: `Iman ${state.char.hidden.keimanan}%`, cost: 0 },
        { id: 'rumah_ibadah', label: 'Ke Rumah Ibadah / Kajian / Komunitas', tag: state.char.religion, cost: 0 },
        { id: 'sedekah', label: 'Sedekah / Zakat / Persembahan', tag: age < 15 ? 'Min 15 th' : rp(eraCost(200000, year)), cost: eraCost(200000, year), locked: age < 15 },
        { id: 'ziarah', label: 'Wisata Religi / Umrah / Tirta Yatra', tag: age < 18 ? 'Min 18 th' : rp(eraCost(28000000, year)), cost: eraCost(28000000, year), locked: age < 18 }
      ];
    case 'accessories':
      return [{ id: 'open_studio', label: 'Buka Studio Aksesoris & Avatar Pixel', tag: 'Kustomisasi', cost: 0, directModal: true }];
    case 'mind_body': {
      const ownedCount = (state.char.ownedBooks || []).length;
      const sk = ensureSkills(state);
      const gardLv = getSkillLevel(sk.gardening).short;
      return [
        { id: 'bookstore', label: 'Toko Buku & Koleksi Bacaan', tag: `Koleksi ${ownedCount}/${BOOK_CATALOG.length}`, cost: 0, directModal: true },
        { id: 'perpus', label: 'Ke Perpustakaan (Baca Buku Gratis)', tag: 'Gratis', cost: 0, directModal: true },
        { id: 'memory_game', label: 'Tes Daya Ingat & Asah Otak (Mini-Game)', tag: 'Gratis', cost: 0, directModal: true },
        { id: 'berkebun', label: 'Berkebun & Tanaman Hias', tag: age < 12 ? 'Min 12 th' : `${gardLv}`, cost: 0, locked: age < 12 },
        { id: 'diet', label: 'Atur Pola Makan Gizi Seimbang', tag: age < 16 ? 'Min 16 th' : rp(eraCost(400000, year)), cost: eraCost(400000, year), locked: age < 16 }
      ];
    }
    case 'jogging': {
      const sk = ensureSkills(state);
      return [
        { id: 'open_jogging', label: 'Atur Pace & Waktu Jogging', tag: getSkillLevel(sk.jogging).short, cost: 0, directModal: true }
      ];
    }
    case 'cfd':
      return CFD_OPTIONS.map((c) => ({
        id: c.id,
        label: c.label,
        ico: c.ico,
        tag: c.cost > 0 ? rp(eraCost(c.cost, year)) : 'Gratis',
        cost: c.cost > 0 ? eraCost(c.cost, year) : 0
      }));
    case 'gym': {
      const sk = ensureSkills(state);
      const gymLv = getSkillLevel(sk.gym).short;
      return GYM_TIERS.map((g) => {
        const c = g.cost > 0 ? eraCost(g.cost, year) : 0;
        return {
          id: g.id,
          label: `${g.ico} ${g.name}`,
          tag: c > 0 ? `${rp(c)} · ${gymLv}` : `Gratis · ${gymLv}`,
          cost: c
        };
      });
    }
    case 'meditation': {
      const sk = ensureSkills(state);
      const medLv = getSkillLevel(sk.meditation).short;
      return MEDITATION_OPTIONS.map((m) => {
        const c = m.cost > 0 ? eraCost(m.cost, year) : 0;
        const locked = Boolean(m.minAge && age < m.minAge);
        return {
          id: m.id,
          label: `${m.ico} ${m.name}`,
          tag: locked ? `Min ${m.minAge} th` : c > 0 ? `${rp(c)} · ${medLv}` : `Gratis · ${medLv}`,
          cost: c,
          locked
        };
      });
    }
    case 'salon':
      return [
        { id: 'pangkas', label: 'Pangkas Rambut / Barbershop', tag: rp(eraCost(45000, year)), cost: eraCost(45000, year) },
        { id: 'creambath', label: 'Creambath / Perawatan Kuku', tag: age < 14 ? 'Min 14 th' : rp(eraCost(180000, year)), cost: eraCost(180000, year), locked: age < 14 },
        { id: 'cat_rambut', label: 'Cat Rambut Berwarna', tag: age < 15 ? 'Min 15 th' : rp(eraCost(250000, year)), cost: eraCost(250000, year), locked: age < 15 },
        { id: 'pijat_spa', label: 'Pijat Tradisional / Refleksi / Spa', tag: age < 16 ? 'Min 16 th' : rp(eraCost(220000, year)), cost: eraCost(220000, year), locked: age < 16 }
      ];
    case 'plastic_surgery':
      return [
        { id: 'skincare_klinik', label: 'Laser / Filler Klinik Kecantikan', tag: year < 2005 ? 'Era 2005+' : rp(eraCost(4500000, year)), cost: eraCost(4500000, year), locked: year < 2005 },
        { id: 'bedah_plastik', label: 'Bedah Plastik Estetika', tag: age < 21 ? 'Min 21 th' : rp(eraCost(45000000, year)), cost: eraCost(45000000, year), locked: age < 21 }
      ];
    case 'love':
      return [
        { id: 'cari_pacar', label: age < 18 ? 'PDKT & Cari Pacar Sebaya' : 'PDKT & Cari Pasangan Sekitar', tag: age < 18 ? 'Sekolah' : 'Gratis', cost: 0 },
        { id: 'taaruf', label: "Ta'aruf / Perjodohan Keluarga", tag: age < 19 ? 'Min 19 th' : 'Keluarga', cost: 0, locked: age < 19 },
        { id: 'dating_app', label: 'Aplikasi Kencan Daring', tag: age < 18 || !era.datingApp ? '18+ / 2014+' : 'Online', cost: 0, locked: age < 18 || !era.datingApp },
        { id: 'hookup', label: 'Hubungan Singkat (Risiko Tinggi)', tag: age < 18 ? 'Min 18 th' : 'Risiko', cost: 0, locked: age < 18 }
      ];
    case 'adoption':
      return [
        { id: 'adopsi_kerabat', label: 'Angkat Anak Kerabat', tag: rp(eraCost(2500000, year)), cost: eraCost(2500000, year) },
        { id: 'adopsi_resmi', label: 'Adopsi Resmi via Dinas Sosial', tag: age < 30 ? 'Min 30 th' : rp(eraCost(12000000, year)), cost: eraCost(12000000, year), locked: age < 30 }
      ];
    case 'social_media':
      return [
        { id: 'buat_akun', label: state.char.socialMedia.active ? `Akun Aktif (${state.char.socialMedia.followers.toLocaleString('id-ID')} pengikut)` : 'Buat Akun Media Sosial', tag: year < 2010 ? 'Friendster/FB' : year < 2018 ? 'IG/YouTube' : 'TikTok/IG', cost: 0 },
        { id: 'post_edukasi', label: 'Unggah Konten Edukasi / Keseharian', tag: 'Aman', cost: 0, locked: !state.char.socialMedia.active },
        { id: 'post_kontroversi', label: 'Unggah Konten Viral / Kontroversi', tag: 'Risiko ITE', cost: 0, locked: !state.char.socialMedia.active },
        { id: 'endorse', label: 'Ambil Tawaran Endorsement', tag: state.char.socialMedia.followers < 5000 ? 'Min 5.000' : 'Cuan', cost: 0, locked: !state.char.socialMedia.active || state.char.socialMedia.followers < 5000 }
      ];
    case 'fame':
      return [
        { id: 'iklan_ba', label: 'Bintang Iklan / Brand Ambassador', tag: 'Bayaran Tinggi', cost: 0 },
        { id: 'talkshow', label: 'Bintang Tamu Talkshow / Podcast', tag: 'Popularitas+', cost: 0 },
        { id: 'tulis_buku', label: 'Tulis Buku Memoar', tag: 'Royalti', cost: 0 }
      ];
    case 'royalty':
      return [
        { id: 'kirab', label: 'Ikut Kirab Budaya & Pengabdian Warga', tag: 'Reputasi+', cost: 0 },
        { id: 'lepas_gelar', label: 'Lepas Gelar Adat (Hidup Warga Biasa)', tag: age < 18 ? 'Min 18 th' : 'Permanen', cost: 0, locked: age < 18 }
      ];
    case 'movie':
      return [
        { id: 'film_keluarga', label: year < 1995 ? 'Nonton Layar Tancap / Bioskop' : 'Nonton Film Keluarga (XXI/CGV)', tag: rp(eraCost(55000, year)), cost: eraCost(55000, year) },
        { id: 'film_horor', label: 'Nonton Film Horor / Thriller', tag: age < 17 ? 'Min 17 th' : rp(eraCost(65000, year)), cost: eraCost(65000, year), locked: age < 17 }
      ];
    case 'zoo':
      return [
        { id: 'ragunan', label: 'Wisata Kebun Binatang / Taman Safari', tag: rp(eraCost(180000, year)), cost: eraCost(180000, year) }
      ];
    case 'nightlife':
      return [
        { id: 'warkop', label: 'Nongkrong di Warkop / Angkringan', tag: rp(eraCost(45000, year)), cost: eraCost(45000, year) },
        { id: 'merokok', label: 'Beli & Merokok di Tongkrongan', tag: rp(eraCost(35000, year)), cost: eraCost(35000, year) },
        { id: 'karaoke', label: 'Karaoke Keluarga / Live Music', tag: age < 18 ? 'Min 18 th' : rp(eraCost(250000, year)), cost: eraCost(250000, year), locked: age < 18 },
        { id: 'klub_malam', label: 'Klub Malam / Diskotek', tag: age < 21 ? 'Min 21 th' : rp(eraCost(1200000, year)), cost: eraCost(1200000, year), locked: age < 21 }
      ];
    case 'vacation':
      return [
        { id: 'libur_domestik', label: 'Liburan Domestik (Bali / Jogja / Malang)', tag: rp(eraCost(4500000, year)), cost: eraCost(4500000, year) },
        { id: 'libur_ln', label: 'Liburan Luar Negeri (Wajib Paspor)', tag: !state.char.licenses.paspor ? 'Butuh Paspor' : rp(eraCost(19000000, year)), cost: eraCost(19000000, year), locked: age < 18 || !state.char.licenses.paspor }
      ];
    case 'pets':
      return [
        { id: 'adopsi_kucing', label: 'Adopsi Kucing Kampung', tag: 'Gratis', cost: 0 },
        { id: 'beli_burung', label: 'Beli Burung Kicau (Kenari / Murai)', tag: rp(eraCost(650000, year)), cost: eraCost(650000, year) },
        { id: 'beli_ras', label: 'Beli Kucing Ras di Pet Shop', tag: age < 15 ? 'Min 15 th' : rp(eraCost(2800000, year)), cost: eraCost(2800000, year), locked: age < 15 }
      ];
    case 'race':
      return [
        { id: 'balap_liar', label: 'Balap Liar Jalanan (Ilegal)', tag: 'Risiko Tinggi', cost: 0 },
        { id: 'sirkuit_resmi', label: 'Track Day Sirkuit Sentul / Mandalika', tag: age < 18 ? 'Min 18 th' : rp(eraCost(2500000, year)), cost: eraCost(2500000, year), locked: age < 18 }
      ];
    case 'shopping':
      return [
        { id: 'beli_baju', label: 'Belanja Pakaian & Perawatan', tag: rp(eraCost(280000, year)), cost: eraCost(280000, year) },
        { id: 'beli_buku_toko', label: 'Beli Buku Bacaan di Toko Buku', tag: rp(eraCost(95000, year)), cost: eraCost(95000, year) },
        { id: 'beli_hobi', label: 'Beli Mainan / Perlengkapan Hobi', tag: rp(eraCost(450000, year)), cost: eraCost(450000, year) },
        { id: 'beli_gawai', label: year < 2000 ? 'Beli Walkman / Radio' : 'Beli Smartphone / Gadget', tag: age < 10 ? 'Min 10 th' : rp(eraCost(3200000, year)), cost: eraCost(3200000, year), locked: age < 10 }
      ];
    case 'licences': {
      const lic = state.char.licenses || {};
      const ownedSimsCount = Object.keys(lic.sims || {}).length;
      const ktpLabel = year >= 2011 ? 'e-KTP' : 'KTP';
      const pasporLocked = Boolean(lic.paspor) || age < 17 || !lic.ktp;
      const pasporTag = lic.paspor
        ? 'Sudah Punya'
        : age < 17 || !lic.ktp
          ? `17+ & ${ktpLabel}`
          : rp(eraCost(650000, year));
      const ikdLocked = !lic.ktp || year < 2022 || (lic.ikd && !lic.ikdNeedsReverify);
      const ikdTag = year < 2022
        ? 'Era 2022+'
        : !lic.ktp
          ? `Wajib ${ktpLabel}`
          : lic.ikdNeedsReverify
            ? 'Perlu Scan Ulang'
            : lic.ikd
              ? 'Aktif'
              : 'Gratis';
      const npwpLocked = !lic.ktp || Boolean(lic.npwp);
      const npwpTag = lic.npwp
        ? (lic.npwpMode === 'nik_coretax' ? 'NIK=NPWP' : 'Aktif')
        : (!lic.ktp ? `Wajib ${ktpLabel}` : 'Gratis');
      return [
        { id: 'kia', label: 'Buat KIA (Kartu Identitas Anak)', tag: age >= 17 ? 'Khusus <17 th' : (lic.kia ? 'Sudah Punya' : 'Gratis'), cost: 0, locked: age >= 17 || Boolean(lic.kia) },
        { id: 'ktp', label: year >= 2011 ? 'Buat KTP Elektronik (Dukcapil)' : 'Buat KTP (Dukcapil)', tag: lic.ktp ? 'Sudah Punya' : 'Wajib 17+', cost: 0, locked: Boolean(lic.ktp) || age < 17 },
        { id: 'ikd', label: lic.ikdNeedsReverify ? 'Verifikasi Ulang QR IKD (Dukcapil/MPP)' : 'Aktivasi IKD Digital (Scan QR Dukcapil)', tag: ikdTag, cost: 0, locked: ikdLocked },
        { id: 'npwp', label: year >= 2025 ? 'Aktivasi NIK = NPWP (Coretax DJP)' : 'Buat Kartu NPWP Fisik DJP', tag: npwpTag, cost: 0, locked: npwpLocked },
        { id: 'open_sim_hub', label: 'Buat & Kelola SIM (11 Golongan)', tag: `${ownedSimsCount}/11 Dimiliki`, cost: 0, directModal: true, locked: age < 17 },
        { id: 'paspor', label: 'Buat Paspor Imigrasi', tag: pasporTag, cost: eraCost(650000, year), locked: pasporLocked }
      ];
    }
    case 'lawsuit':
      return [
        { id: 'gugat_lbh', label: 'Lapor / Gugat via Bantuan Hukum (LBH)', tag: rp(eraCost(500000, year)), cost: eraCost(500000, year) },
        { id: 'gugat_kondang', label: 'Sewa Pengacara Kondang', tag: rp(eraCost(25000000, year)), cost: eraCost(25000000, year) }
      ];
    case 'will':
      return [
        { id: 'bagi_rata', label: 'Bagi Rata ke Keluarga Inti', tag: state.char.willType === 'bagi_rata' ? 'Aktif' : 'Pilih', cost: 0 },
        { id: 'faraid', label: 'Hukum Waris Agama / Adat', tag: state.char.willType === 'faraid' ? 'Aktif' : 'Pilih', cost: 0 },
        { id: 'satu_ahli', label: 'Hibah Penuh ke Anak Tertua', tag: state.char.willType === 'satu_ahli' ? 'Aktif' : 'Pilih', cost: 0 },
        { id: 'wakaf', label: 'Wakaf / Donasi Panti Asuhan', tag: state.char.willType === 'wakaf' ? 'Aktif' : 'Pilih', cost: 0 }
      ];
    case 'emigrate': {
      ensureAbroadEduFields(state);
      const curVisa = state.char.visa || {};
      const maxPtHrs = curVisa.maxPartTimeHours || getCountryRule(state.char.country)?.maxPartTimeHours || 20;
      const ptBaseEarn = eraCost(Math.round(2500000 * (maxPtHrs / 20)), year);
      const overEarn = eraCost(Math.round(4100000 * (maxPtHrs / 20)), year);
      const canPartTime = isInAbroadCollege(state) || ['post_study_open', 'post_study_limited', 'grace_period', 'student'].includes(curVisa.category) || state.char.visaStatus === 'post_study';
      const inPrison = isInPrison(state);
      const langDe = Number(state.char.languages?.jerman_arab || 0);
      const langEn = Number(state.char.languages?.inggris || 0);
      const ausCost = eraCost(32000000, year);
      const whvCost = eraCost(42000000, year);

      return [
        ...(isCharacterAbroad(state) ? [
          { id: 'abroad_ppi', label: `Kumpul Komunitas PPI (${state.char.country})`, tag: 'Obati Homesick', cost: 0, section: 'abroad_now' },
          ...(canPartTime ? [
            { id: 'abroad_parttime_visa', label: `Kerja Part-Time Legal (≤${maxPtHrs} jam/mgg)`, tag: `+${rp(ptBaseEarn)}`, cost: 0, section: 'abroad_now' },
            { id: 'abroad_parttime_overtime', label: `Lembur Melebihi Batas Visa (Ilegal)`, tag: `+${rp(overEarn)} · Risiko`, cost: 0, section: 'abroad_now' }
          ] : []),
          ...(curVisa.category === 'whv' && !curVisa.whvExtended ? [
            { id: 'extend_whv_au', label: 'Perpanjang WHV 462 (+1 th)', tag: state.career?.abroadGroup === 'layanan' ? 'Siap Ajukan' : 'Kerja Layanan', cost: 0, section: 'abroad_now' }
          ] : []),
          ...(isInAbroadCollege(state) ? [
            { id: 'abroad_internship', label: 'Magang / Riset Internasional', tag: '+Cerdas & Karier', cost: 0, section: 'abroad_now' }
          ] : [])
        ] : []),
        // Program Khusus Luar Negeri (Ausbildung Jerman & WHV 462 Australia)
        {
          id: 'prog_ausbildung_de',
          label: 'Ausbildung Jerman (Vokasi 3 th, Digaji)',
          tag: inPrison ? 'Ditahan' : (langDe < 35 ? `Jerman/Arab ≥35` : rp(ausCost)),
          cost: 0,
          locked: inPrison || age < 17 || !state.char.skckClean,
          section: 'special',
          regionTab: 'eropa'
        },
        {
          id: 'prog_whv_au',
          label: 'WHV 462 Australia (Usia 18–30, 1+1 th)',
          tag: inPrison ? 'Ditahan' : ((age < 18 || age > 30) ? 'Usia 18–30' : (langEn < 35 ? 'Inggris ≥35' : rp(whvCost))),
          cost: 0,
          locked: inPrison || age < 18 || age > 30 || !state.char.skckClean,
          section: 'special',
          regionTab: 'amerika_oseania'
        },
        ...CITIES.filter((c) => c.id !== state.char.cityId).slice(0, 5).map((c) => ({
          id: `move_${c.id}`, label: `Merantau ke ${c.name}`, tag: rp(eraCost(1800000, year)), cost: eraCost(1800000, year), section: 'domestic'
        })),
        ...EMIGRATION_COUNTRIES.map((co) => ({
          id: `emi_${co.id}`,
          label: `Emigrasi ke ${co.name}`,
          tag: !state.char.licenses.paspor
            ? 'Butuh Paspor'
            : (co.taxRate === 0 ? `${rp(eraCost(co.cost, year))} · Pajak 0%` : rp(eraCost(co.cost, year))),
          cost: eraCost(co.cost, year),
          locked: age < 18 || !state.char.licenses.paspor,
          section: 'country',
          countryId: co.id,
          countryName: co.name,
          region: co.region,
          regionTab: co.regionTab,
          visaArchetype: co.visaArchetype,
          prAllowed: co.prAllowed,
          taxRate: co.taxRate,
          visaSummary: co.visaSummary
        }))
      ];
    }
    case 'gamble':
      return [
        { id: 'gaple', label: 'Judi Kartu / Gaple Pos Ronda (Ilegal)', tag: age < 18 ? 'Min 18 th' : rp(eraCost(250000, year)), cost: eraCost(250000, year), locked: age < 18 },
        { id: 'slot_judol', label: 'Slot Judi Online / Judol (Mini-Game)', tag: !era.judol ? 'Era 2016+' : 'Risiko Candu', cost: 0, directModal: true, locked: !era.judol },
        { id: 'kasino_ln', label: 'Kasino Legal Genting / MBS', tag: age < 21 || !state.char.licenses.paspor ? '21+ & Paspor' : rp(eraCost(8000000, year)), cost: eraCost(8000000, year), locked: age < 21 || !state.char.licenses.paspor }
      ];
    case 'animal_race':
      return [
        { id: 'lomba_kicau', label: 'Kontes Burung Kicau / Karapan (Legal)', tag: rp(eraCost(120000, year)), cost: eraCost(120000, year) },
        { id: 'sabung_ayam', label: 'Taruhan Sabung Ayam (Ilegal)', tag: age < 17 ? 'Min 17 th' : rp(eraCost(500000, year)), cost: eraCost(500000, year), locked: age < 17 }
      ];
    case 'lottery':
      return [
        { id: 'undian_bank', label: 'Ikut Undian Tabungan Bank (Legal)', tag: 'Legal', cost: 0 },
        { id: 'togel', label: era.sdsb ? 'Beli Kupon SDSB' : 'Pasang Togel Gelap (Ilegal)', tag: age < 18 ? 'Min 18 th' : rp(eraCost(100000, year)), cost: eraCost(100000, year), locked: age < 18 }
      ];
    case 'sweepstakes':
      return [
        { id: 'doorprize', label: 'Kupon Doorprize 17-an / Jalan Sehat', tag: rp(eraCost(25000, year)), cost: eraCost(25000, year) },
        { id: 'giveaway', label: era.medsos ? 'Ikut Giveaway Media Sosial' : 'Kirim Bungkus Undian via Pos', tag: age < 15 ? 'Min 15 th' : 'Gratis', cost: 0, locked: age < 15 }
      ];
    case 'crime':
      return [
        { id: 'mengutil', label: 'Mengutil di Warung / Minimarket', tag: '8+ th', cost: 0 },
        { id: 'copet', label: 'Mencopet di Pasar / Terminal', tag: age < 13 ? 'Min 13 th' : '13+ th', cost: 0, locked: age < 13 },
        { id: 'curanmor', label: 'Curanmor (Curi Motor)', tag: age < 15 ? 'Min 15 th' : '15+ th', cost: 0, locked: age < 15 },
        { id: 'korupsi', label: 'Penggelapan Kas / Korupsi', tag: age < 18 || !state.career.jobId ? '18+ & Kerja' : 'Berat', cost: 0, locked: age < 18 || !state.career.jobId }
      ];
    case 'time_machine':
      return [
        { id: 'tm_1', label: 'Mundur 1 Tahun', tag: state.meta.mode === 'santai' ? `Sisa ${state.meta.timeMachineLeft}` : 'Ironman', cost: 0, locked: state.meta.mode !== 'santai' || state.meta.timeMachineLeft <= 0 || state.snapshots.length < 1 },
        { id: 'tm_3', label: 'Mundur 3 Tahun', tag: state.meta.mode === 'santai' ? `Sisa ${state.meta.timeMachineLeft}` : 'Ironman', cost: 0, locked: state.meta.mode !== 'santai' || state.meta.timeMachineLeft <= 0 || state.snapshots.length < 3 }
      ];
    case 'surrender':
      return [{ id: 'confirm_surrender', label: 'Konfirmasi Akhiri Kehidupan Ini', tag: 'Permanen', cost: 0, directModal: true }];
    default:
      return [];
  }
}

export function runActivityOption(state, actId, optId, payment = {}) {
  ensureLifestyleState(state);
  const PRISON_BLOCKED_ACTIVITIES = new Set([
    'shopping', 'vacation', 'movie', 'zoo', 'nightlife', 'salon', 'plastic_surgery',
    'race', 'cfd', 'gym', 'pets', 'emigrate', 'gamble', 'animal_race', 'lottery',
    'sweepstakes', 'love', 'adoption', 'social_media', 'fame', 'royalty', 'crime', 'licences'
  ]);
  if (isInPrison(state) && PRISON_BLOCKED_ACTIVITIES.has(actId)) {
    return { ok: false, msg: 'Aktivitas ini tidak tersedia selama menjalani masa tahanan di lapas.' };
  }
  const rng = getRng(state);
  const year = currentYear(state);
  const era = getEraInfo(year);
  const opts = getActivitySubOptions(state, actId);
  let metaOpt = opts.find((o) => o.id === optId);
  if (!metaOpt && actId === 'emigrate' && optId.startsWith('emi_')) {
    const rAlias = getCountryRule(optId.replace('emi_', ''));
    if (rAlias) metaOpt = opts.find((o) => o.id === `emi_${rAlias.id}`);
  }
  metaOpt = metaOpt || { label: optId, cost: 0 };

  // Special direct modal triggers
  if (actId === 'accessories' && optId === 'open_studio') return { ok: true, openModal: 'avatar_studio' };
  if (actId === 'mind_body' && optId === 'memory_game') return { ok: true, openModal: 'minigame_memory' };
  if (actId === 'mind_body' && optId === 'perpus') return { ok: true, openModal: 'library_picker' };
  if (actId === 'mind_body' && optId === 'bookstore') return { ok: true, openModal: 'bookstore_picker' };
  if (actId === 'jogging' && optId === 'open_jogging') return { ok: true, openModal: 'jogging_modal' };
  if (actId === 'licences' && optId === 'open_sim_hub') return { ok: true, openModal: 'sim_hub' };
  if (actId === 'gamble' && optId === 'slot_judol') return { ok: true, openModal: 'minigame_judol' };
  if (actId === 'identity' && optId === 'pindah_agama') return { ok: true, openModal: 'convert_religion' };
  if (actId === 'identity' && optId === 'ganti_nama') return { ok: true, openModal: 'change_name' };
  if (actId === 'surrender' && optId === 'confirm_surrender') return { ok: true, openModal: 'confirm_surrender' };

  // Healthcare (BPJS / PBI / SKTM aware + KTP funding for non-covered!)
  if (actId === 'doctor') {
    setStage(state, 'puskesmas', 'doctor', 'Layanan Kesehatan');
    if (optId === 'urus_bpjs') {
      const r = requestBpjsOrSktm(state);
      if (r.ok) r.resultCard = { title: 'Kepesertaan Aktif!', body: r.msg, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan };
      return r;
    }
    if (optId === 'sanggah_dtsen') {
      const r = resolveDtsenMisclassification(state, 'sanggah');
      if (r.ok) r.resultCard = { title: 'Sanggahan Disetujui!', body: r.msg, barLabel: 'Stres', barValue: state.char.hidden.stres };
      return r;
    }
    if (optId === 'ganti_kelas_bpjs') {
      const isKris = year > 2026 || (year === 2026 && (state.char.ageMonths || 0) >= 6);
      const curTier = state.char.bpjsTier || (isKris ? 'KRIS_B' : 'K3');
      const nextTier = isKris
        ? (curTier === 'KRIS_A' ? 'KRIS_B' : 'KRIS_A')
        : (curTier === 'K3' ? 'K2' : curTier === 'K2' ? 'K1' : 'K3');
      const r = switchBpjsSegment(state, 'mandiri_aktif', nextTier);
      if (r.ok) r.resultCard = { title: 'Kelas BPJS Diperbarui', body: r.msg || `Kepesertaan BPJS beralih ke ${nextTier}.`, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan };
      return r;
    }

    const hasIllnessIndication = state.char.illnesses.length > 0 || state.char.stats.kesehatan < 65;
    const hasMentalIndication = state.char.hidden.stres >= 40 || state.char.stats.kebahagiaan < 45;

    // Poin 7: Tidak bisa berobat jika tidak ada indikasi sakit!
    if (['puskesmas', 'swasta', 'alternatif', 'dukun'].includes(optId) && !hasIllnessIndication) {
      return {
        ok: false,
        msg: 'Kamu sedang sehat (Kesehatan ≥ 65% dan tidak ada penyakit aktif). Tidak ada indikasi sakit untuk berobat—gunakan Medical Check Up (MCU) jika ingin pemeriksaan rutin.'
      };
    }
    if (optId === 'igd' && state.char.stats.kesehatan >= 35 && state.char.illnesses.length === 0) {
      return {
        ok: false,
        msg: 'IGD khusus kondisi gawat darurat atau saat ada keluhan penyakit aktif. Saat ini kamu dalam kondisi sehat.'
      };
    }
    if (optId === 'psikolog' && !hasMentalIndication) {
      return {
        ok: false,
        msg: 'Kondisi mental dan stresmu saat ini stabil (Stres < 40%). Belum ada indikasi klinis untuk konsultasi.'
      };
    }

    if (optId === 'mcu') {
      if (getQuotaCount(state.quotas.act, 'mcu') >= 1) return { ok: false, msg: 'Medical Check Up cukup dilakukan 1× per tahun.' };
      const mcuCost = eraCost(350000, year);
      const payM = processPayment(state, mcuCost, payment.mode, payment.selfAmount, 'Medical Check Up');
      if (!payM.ok) return payM;
      bumpQuota(state.quotas.act, 'mcu');
      markActivityDone(state, 'healthCheck');
      applyStatDelta(state, { kesehatan: 3, stres: -3 });
      const statusTxt = state.char.illnesses.length ? `Terdeteksi keluhan aktif: ${getIllnessNames(state).join(', ')}.` : 'Seluruh indikator tekanan darah dan gula darahmu dalam batas normal.';
      addLog(state, `Aku menjalani Medical Check Up rutin (${payM.label}). ${statusTxt}`, { tone: 'good' });
      return {
        ok: true,
        msg: 'MCU selesai.',
        resultCard: { title: 'Hasil Medical Check Up', body: `${statusTxt} (${payM.label})`, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan }
      };
    }

    const isSick = state.char.illnesses.length > 0 || state.char.stats.kesehatan < 35;
    if (!isSick && optId !== 'donor_pmi' && getQuotaCount(state.quotas.act, 'doctor') >= 2) {
      return { ok: false, msg: 'Sudah cukup berobat tahun ini (2/2).' };
    }

    if (optId === 'donor_pmi') {
      if (getQuotaCount(state.quotas.act, 'donor') >= 2) return { ok: false, msg: 'Maksimal donor darah 2x/tahun.' };
      if (state.char.stats.kesehatan < 55) return { ok: false, msg: 'Kesehatan minimal 55 untuk donor darah.' };
      bumpQuota(state.quotas.act, 'donor');
      markActivityDone(state, 'healthCheck');
      applyStatDelta(state, { kebahagiaan: 6, kesehatan: 2, repKampung: 6 });
      addLog(state, 'Aku mendonorkan darah di kantor PMI setempat dan pulang membawa susu serta sepotong roti hangat.', { tone: 'good' });
      return { ok: true, msg: 'Donor darah berhasil!', resultCard: { title: 'Donor Darah PMI', body: 'Kamu mendonorkan darah di PMI dan menerima susu serta roti hangat.', barLabel: 'Reputasi Sosial', barValue: state.char.reputation.kampung } };
    }

    const baseCost = optId === 'swasta' ? 950000 : optId === 'igd' ? 1400000 : optId === 'optik' ? 450000 : optId === 'psikolog' ? 400000 : optId === 'alternatif' ? 120000 : optId === 'dukun' ? 600000 : 160000;
    const mode = optId === 'swasta' || optId === 'optik' || optId === 'psikolog' ? 'swasta' : optId === 'alternatif' ? 'alternatif' : optId === 'dukun' ? 'dukun' : 'puskesmas';

    let coveredLabel = '';
    const abroadNowHealth = isCharacterAbroad(state);
    const hasAbroadEmployerIns = abroadNowHealth && Boolean(state.career?.jobId && state.career?.isAbroadJob);
    const hasBpjsCov = !abroadNowHealth && mode === 'puskesmas' && ((era.bpjs && ['ppu', 'mandiri_aktif', 'pbi_aktif'].includes(state.char.bpjsStatus)) || (!era.bpjs && state.char.bpjsStatus === 'ppu'));
    if (hasBpjsCov) {
      coveredLabel = era.bpjs ? 'BPJS Aktif' : 'Askes Aktif';
    } else {
      let costNow = eraCost(baseCost, year);
      let insNote = '';
      if (abroadNowHealth) {
        const econ = getAbroadEconomyProfile(state.char.country);
        costNow = Math.round(costNow * (econ.livingCostMult || 1.8));
        if (hasAbroadEmployerIns) {
          costNow = Math.round(costNow * (1 - (econ.healthInsuranceDiscount || 0.78)));
          insNote = ' (Asuransi Kantor LN)';
        }
      }
      const pay = processPayment(state, costNow, payment.mode, payment.selfAmount, metaOpt.label);
      if (!pay.ok) {
        const bpjsNote = abroadNowHealth
          ? (hasAbroadEmployerIns ? 'Asuransi kantor LN tidak menutup sisa biaya. ' : `Tanpa asuransi kantor di ${state.char.country}. `)
          : (mode === 'puskesmas' ? (state.char.bpjsStatus === 'menunggak' ? 'BPJS menunggak. ' : 'Belum punya BPJS/SKTM aktif. ') : '');
        addLog(state, `Aku berniat berobat (${metaOpt.label}), tetapi gagal karena ${bpjsNote}${pay.msg.toLowerCase()}`, { tone: 'warn' });
        if (pay.parentRefusal) pay.parentRefusal.reason = bpjsNote + pay.parentRefusal.reason;
        return pay;
      }
      coveredLabel = `${pay.label}${insNote}`;
    }

    bumpQuota(state.quotas.act, 'doctor');
    markActivityDone(state, 'healthCheck');

    if (optId === 'optik') {
      state.char.avatar.glasses = true;
      applyStatDelta(state, { kecerdasan: 2, kesehatan: 3 });
      addLog(state, `Aku memeriksakan mata di optik (${coveredLabel}) dan memilih bingkai kacamata baru.`, { tone: 'good' });
      return { ok: true, msg: 'Kacamata terpasang!', resultCard: { title: 'Kacamata Baru', body: `Pemeriksaan mata selesai (${coveredLabel}) dan kacamata langsung terpasang di avatarmu.`, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    if (optId === 'psikolog') {
      applyStatDelta(state, { stres: -22, kebahagiaan: 10 });
      addLog(state, `Sesi konseling bersama psikolog (${coveredLabel}) membuat beban di dadaku terasa jauh lebih ringan.`, { tone: 'good' });
      return { ok: true, msg: 'Stres menurun drastis!', resultCard: { title: 'Pikiran Lebih Tenang', body: `Sesi konseling psikolog selesai (${coveredLabel}).`, barLabel: 'Efektivitas', barValue: rng.int(72, 95) } };
    }
    if (optId === 'dukun') {
      applyStatDelta(state, { keimanan: -14, repKeluarga: -6 });
      const okD = rng.chance(0.18);
      if (okD) {
        state.char.illnesses = [];
        applyStatDelta(state, { kesehatan: 10 });
        addLog(state, 'Entah kebetulan atau sugesti, keluhanku mereda setelah meminum ramuan dari orang pintar.', { tone: 'twist' });
      } else {
        applyStatDelta(state, { kesehatan: -12 });
        addLog(state, 'Ramuan aneh dari dukun itu malah membuat perutku melilit parah dan uangku melayang percuma.', { tone: 'bad' });
      }
      return { ok: true, msg: 'Kunjungan selesai.', resultCard: { title: okD ? 'Sugesti Berhasil?' : 'Ramuan Mencurigakan', body: okD ? 'Keluhanmu mereda setelah minum ramuan.' : 'Perutmu malah melilit setelah minum ramuan orang pintar.', barLabel: 'Efektivitas', barValue: okD ? 70 : 12 } };
    }
    if (optId === 'alternatif') {
      const okHeal = rng.chance(0.5);
      applyStatDelta(state, { kesehatan: okHeal ? 9 : -4, stres: -4 });
      addLog(state, okHeal ? `Badanku terasa lebih enteng setelah pengobatan alternatif (${coveredLabel}).` : 'Pengobatan alternatif belum banyak membantu keluhanku.');
      return { ok: true, msg: okHeal ? 'Kondisi membaik.' : 'Belum banyak berubah.', resultCard: { title: okHeal ? 'Badan Lebih Enteng' : 'Kurang Manjur', body: okHeal ? 'Pijatan dan jamu tradisional membuat badanmu terasa segar.' : 'Keluhanmu belum banyak berubah.', barLabel: 'Efektivitas', barValue: okHeal ? rng.int(65, 85) : rng.int(18, 38) } };
    }

    const cureRate = optId === 'swasta' || optId === 'igd' ? 0.92 : 0.68;
    const gain = optId === 'igd' ? 24 : optId === 'swasta' ? 16 : 10;
    const eff = optId === 'swasta' ? rng.int(78, 96) : optId === 'igd' ? rng.int(65, 92) : rng.int(55, 80);
    applyStatDelta(state, { kesehatan: gain });
    let curedText = '';
    if (state.char.illnesses.length && rng.chance(cureRate)) {
      const cured = removeIllness(state, 0);
      curedText = ` Penyakit ${cured?.name || 'keluhan'}-ku dinyatakan sembuh!`;
    }
    addLog(state, `Aku ditangani di ${metaOpt.label} (${coveredLabel}).${curedText}`, { tone: 'good' });
    return {
      ok: true,
      msg: `Berobat berhasil (${coveredLabel}).`,
      resultCard: {
        title: curedText ? 'Sembuh Total!' : 'Penanganan Medis Selesai',
        body: `Kamu telah ditangani di ${metaOpt.label} (${coveredLabel}).${curedText}`,
        barLabel: 'Efektivitas',
        barValue: eff
      }
    };
  }

  // Quota guard for general repeatable activities
  const qLimit = actId === 'will' || actId === 'shopping' ? 5 : 2;
  if (getQuotaCount(state.quotas.act, actId) >= qLimit) {
    return { ok: false, msg: `Batas efektif aktivitas ini tahun ini sudah tercapai (${qLimit}/${qLimit}).` };
  }

  // Pre-validate requirements BEFORE deducting payment or consuming quota!
  if (actId === 'fertility' && optId === 'ivf') {
    if (state.char.pregnant) {
      return { ok: false, msg: 'Saat ini sedang dalam masa kehamilan aktif.' };
    }
    const partnerPre = getPartner(state);
    if (!partnerPre || (partnerPre.role !== 'Suami' && partnerPre.role !== 'Istri')) {
      return { ok: false, msg: 'Sesuai hukum RI, IVF hanya untuk pasangan menikah sah.' };
    }
  }
  if (actId === 'licences' && optId === 'paspor') {
    if (state.char.age < 17 || !state.char.licenses?.ktp) {
      return { ok: false, msg: 'Pembuatan Paspor RI mewajibkan usia 17+ tahun dan sudah memiliki e-KTP.' };
    }
  }
  if (actId === 'emigrate' && optId.startsWith('emi_')) {
    const coIdPre = optId.replace('emi_', '');
    const rulePre = getCountryRule(coIdPre);
    const coPre = EMIGRATION_COUNTRIES.find((x) => x.id === coIdPre || (rulePre && x.id === rulePre.id));
    if (!coPre) return { ok: false, msg: 'Negara tidak ditemukan.' };
    if (!state.char.skckClean) return { ok: false, msg: 'Visa ditolak karena catatan SKCK kotor.' };
    if (coPre.id === 'us' && state.char.visa?.homeResidency2Y) {
      return { ok: false, msg: `Terblokir kewajiban pulang J-1 Fulbright (${state.char.visa.homeResidencyYearsLeft || 2} th tersisa di Indonesia).` };
    }
  }

  // Unified KTP payment check BEFORE consuming quota!
  const itemCost = metaOpt.cost || 0;
  let payRes = { ok: true, paidSelf: 0, paidParent: 0, label: 'Gratis' };
  if (itemCost > 0) {
    payRes = processPayment(state, itemCost, payment.mode, payment.selfAmount, metaOpt.label);
    if (!payRes.ok) {
      addLog(state, `Aku ingin melakukan ${metaOpt.label}, tetapi ${payRes.msg.toLowerCase()}`, { tone: 'warn' });
      return payRes;
    }
  }
  bumpQuota(state.quotas.act, actId);

  if (actId === 'fertility') {
    if (optId === 'toggle_kb') {
      if (state.char.sterilized) {
        return { ok: false, msg: 'Sterilisasi KB bersifat permanen dan tidak bisa dibatalkan.' };
      }
      state.char.birthControl = !state.char.birthControl;
      const t = state.char.birthControl ? 'Aku mulai menggunakan alat kontrasepsi / program KB.' : 'Aku menghentikan penggunaan kontrasepsi / KB.';
      addLog(state, t);
      return { ok: true, msg: t, resultCard: { title: 'Status KB Diperbarui', body: t, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    if (optId === 'ivf') {
      const partner = getPartner(state);
      if (!partner || (partner.role !== 'Suami' && partner.role !== 'Istri')) return { ok: false, msg: 'Sesuai hukum RI, IVF hanya untuk pasangan menikah sah.' };
      state.char.pregnant = true;
      state.char.pregnantPartnerId = partner.id;
      addLog(state, `Program bayi tabung (IVF) kami berhasil (${payRes.label})! Dokter mengonfirmasi kehamilan.`, { tone: 'good' });
      return { ok: true, msg: 'Program IVF berhasil!', resultCard: { title: 'Program Hamil Berhasil!', body: 'Dokter mengonfirmasi kabar bahagia kehamilan.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'steril') {
      state.char.birthControl = true;
      state.char.sterilized = true;
      addLog(state, `Aku menjalani prosedur sterilisasi KB permanen (${payRes.label}).`);
      return { ok: true, msg: 'Sterilisasi selesai.', resultCard: { title: 'Sterilisasi Selesai', body: 'Prosedur KB permanen berjalan lancar.', barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
  }

  if (actId === 'rehab') {
    markActivityDone(state, 'healthCheck');
    if (state.char.addictions.length) {
      const cured = state.char.addictions.shift();
      applyStatDelta(state, { kesehatan: 10, kebahagiaan: 8, stres: -10, keimanan: optId === 'pesantren_rehab' ? 12 : 2 });
      addLog(state, `Aku menjalani rehabilitasi (${payRes.label}) dan berhasil lepas dari kecanduan ${cured}.`, { tone: 'good' });
      return { ok: true, msg: `Sembuh dari ${cured}!`, resultCard: { title: 'Bebas Kecanduan!', body: `Kamu berhasil lepas dari kecanduan ${cured}.`, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    applyStatDelta(state, { stres: -6, keimanan: optId === 'pesantren_rehab' ? 8 : 0 });
    addLog(state, 'Aku mengikuti sesi konseling pencegahan kecanduan.');
    return { ok: true, msg: 'Sesi selesai.', resultCard: { title: 'Konseling Selesai', body: 'Mentalmu terasa jauh lebih jernih.', barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  if (actId === 'identity') {
    if (optId === 'coming_out') {
      state.char.orientationRevealed = true;
      state.char.outStatus = 'penuh';
      const parents = getParents(state);
      const openAvg = parents.length ? parents.reduce((a, b) => a + b.openMinded, 0) / parents.length : 60;
      if (state.char.orientation === 'Heteroseksual' || openAvg >= 58) {
        applyStatDelta(state, { stres: -15, kebahagiaan: 12 });
        addLog(state, `Aku berbicara jujur soal jati diri dan orientasiku (${state.char.orientation}). Keluargaku berusaha menerima dengan lapang dada.`, { tone: 'good' });
        return { ok: true, msg: 'Keluarga menerima!', resultCard: { title: 'Lega & Diterima', body: 'Keluargamu berusaha memahami dan mendukung jati dirimu.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
      }
      parents.forEach((p) => { p.closeness = clamp(p.closeness - 25); });
      applyStatDelta(state, { stres: 12, repKeluarga: -18 });
      addLog(state, `Aku terbuka soal orientasiku (${state.char.orientation}), tetapi keluargaku yang konservatif menentang keras.`, { tone: 'bad' });
      return { ok: true, msg: 'Konflik keluarga.', resultCard: { title: 'Penolakan Keluarga', body: 'Keluargamu yang konservatif menentang keras pengakuanmu.', barLabel: 'Reputasi Keluarga', barValue: state.char.reputation.keluarga } };
    }
    if (optId === 'gender_expr') {
      state.char.genderIdentity = state.char.genderIdentity === 'Non-Biner' ? (state.char.gender === 'L' ? 'Laki-laki' : 'Perempuan') : 'Non-Biner';
      applyStatDelta(state, { kebahagiaan: 5, stres: -4 });
      addLog(state, `Aku menyesuaikan ekspresi genderku (${state.char.genderIdentity}).`);
      return { ok: true, msg: `Ekspresi: ${state.char.genderIdentity}`, resultCard: { title: 'Identitas Diperbarui', body: `Ekspresi gendermu kini tercatat sebagai ${state.char.genderIdentity}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
  }

  if (actId === 'pray') {
    setStage(state, 'ibadah', 'pray', 'Ibadah & Doa');
    markActivityDone(state, 'worship');
    if (optId === 'sedekah' || optId === 'ziarah') {
      applyStatDelta(state, { keimanan: optId === 'ziarah' ? 24 : 8, kebahagiaan: optId === 'ziarah' ? 16 : 6, empati: 5, stres: -10, repKampung: 5 });
      const t = optId === 'ziarah' ? `Aku menunaikan perjalanan ibadah/ziarah suci (${payRes.label}). Hatiku sangat damai.` : `Aku bersedekah (${payRes.label}) kepada yang membutuhkan.`;
      addLog(state, t, { tone: 'good' });
      return { ok: true, msg: 'Keimanan meningkat!', resultCard: { title: 'Hati Penuh Syukur', body: t, barLabel: 'Keimanan', barValue: state.char.hidden.keimanan } };
    }
    applyStatDelta(state, { keimanan: 7, stres: -7, kebahagiaan: 4, repKampung: optId === 'rumah_ibadah' ? 3 : 0 });
    const t = optId === 'rumah_ibadah' ? `Aku mengikuti kegiatan ibadah bersama warga (${state.char.religion}).` : 'Aku meluangkan waktu beribadah dan berdoa dengan khusyuk.';
    addLog(state, t);
    return { ok: true, msg: 'Hati lebih tenang.', resultCard: { title: 'Ketenangan Batin', body: t, barLabel: 'Keimanan', barValue: state.char.hidden.keimanan } };
  }

  if (actId === 'mind_body') {
    setStage(state, optId === 'gym' || optId === 'jalan_pagi' ? 'alun_alun' : 'rumah_pagi', 'happy', 'Pengembangan Diri');
    // Beli / Baca Buku (Fiksi -> Kreativitas via Kuis, Non-Fiksi -> Kecerdasan via Kuis, Komik/Brainrot -> 0 / penalti 2 th berturut!)
    if (optId.startsWith('book_')) {
      const bkid = optId.replace('book_', '');
      const bk = BOOK_CATALOG.find((b) => b.id === bkid) || BOOK_CATALOG[0];
      const newlyBought = !state.char.ownedBooks.includes(bk.id);
      if (newlyBought) state.char.ownedBooks.push(bk.id);
      return startReadingBook(state, bk, newlyBought ? payRes.label : 'Dari Rak Bukumu');
    }
    if (optId === 'perpus') {
      markActivityDone(state, 'studyOrRead');
      applyStatDelta(state, { kecerdasan: 5, disiplin: 4, stres: -4 });
      addLog(state, 'Aku mengunjungi perpustakaan daerah secara gratis dan menamatkan buku bacaan di sudut yang tenang.', { tone: 'good' });
      return { ok: true, msg: 'Baca gratis di perpustakaan!', resultCard: { title: 'Kunjungan Perpustakaan', body: 'Membaca gratis di perpustakaan menambah wawasan dan disiplinmu.', barLabel: 'Kecerdasan', barValue: state.char.stats.kecerdasan } };
    }
    if (optId === 'berkebun') {
      const sk = ensureSkills(state);
      markActivityDone(state, 'leisure');
      sk.gardening = clamp((sk.gardening || 0) + rng.int(6, 11));
      const lv = getSkillLevel(sk.gardening);
      applyStatDelta(state, { kebahagiaan: 6, stres: -8, kesehatan: 2, kreativitas: 2 });
      addLog(state, `Aku merawat tanaman di pekarangan. Skill berkebunku kini ${lv.short} (${sk.gardening}%).`, { tone: 'good' });
      return { ok: true, resultCard: { title: `Berkebun (${lv.short})`, body: 'Merawat tanaman membuat pikiranmu terasa jauh lebih tenang.', barLabel: 'Skill Berkebun', barValue: sk.gardening } };
    }
    applyStatDelta(state, { kesehatan: 6, penampilan: 4, stres: -5, kebahagiaan: 3 });
    const txt = `Aku mengatur pola makan gizi seimbang (${payRes.label}).`;
    addLog(state, txt, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Pola Makan Sehat', body: txt, barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
  }

  // ===== CAR FREE DAY (CFD) =====
  if (actId === 'cfd') {
    setStage(state, 'alun_alun', 'happy', 'Car Free Day');
    const sk = ensureSkills(state);
    markActivityDone(state, 'leisure');
    if (optId === 'cfd_olahraga') {
      markActivityDone(state, 'exercise');
      sk.jogging = clamp((sk.jogging || 0) + 4);
      applyStatDelta(state, { kesehatan: 7, atletisme: 5, kebahagiaan: 5, stres: -8 });
      addLog(state, `Aku bangun pagi ikut olahraga di Car Free Day (${getSkillLevel(sk.jogging).short}). Badan terasa segar bugar!`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Olahraga Pagi di CFD!', body: 'Berlari santai di jalanan bebas kendaraan menyegarkan tubuh dan pikiranmu.', barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    if (optId === 'cfd_main') {
      markActivityDone(state, 'social');
      applyStatDelta(state, { kebahagiaan: 10, stres: -10, repKampung: 3 });
      addLog(state, `Aku jalan-jalan, berfoto, dan nongkrong seru di keramaian Car Free Day (${payRes.label}).`, { tone: 'good' });
      return { ok: true, resultCard: { title: 'Main Seru di CFD!', body: `Suasana Minggu pagi di CFD bikin mood-mu melonjak (${payRes.label}).`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    // cfd_ngemil
    const snackCount = bumpQuota(state.quotas.act, 'cfd_ngemil_cnt');
    applyStatDelta(state, { kebahagiaan: 11, stres: -6, kesehatan: snackCount >= 2 ? -3 : -1 });
    addLog(state, `Aku berburu jajanan kaki lima di Car Free Day (${payRes.label}). Perut kenyang dan hati senang!`, { tone: 'good' });
    return { ok: true, resultCard: { title: 'Ngemil Kuliner CFD!', body: `Kamu puas menyantap jajanan favorit di CFD (${payRes.label}).`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  // ===== GYM (4 TIER + RISIKO CIDERA & PENYAKIT ALAT KOTOR + SKILL GYM) =====
  if (actId === 'gym') {
    const tier = GYM_TIERS.find((g) => g.id === optId);
    if (!tier) return { ok: false, msg: 'Gym tidak ditemukan.' };
    setStage(state, 'alun_alun', 'happy', tier.name);
    const sk = ensureSkills(state);
    markActivityDone(state, 'exercise');

    const gymSkill = sk.gym || 0;
    // Skill tinggi sedikit menekan risiko cidera, tapi alat murah/gratis tetap rawan
    const injProb = Math.max(0.01, tier.injuryChance - (gymSkill / 400));
    const illProb = tier.illnessChance;

    const injured = rng.chance(injProb);
    const gotIll = rng.chance(illProb);

    if (injured) {
      applyStatDelta(state, { kesehatan: -10, kebahagiaan: -6, stres: 6 });
      sk.gym = clamp(gymSkill + 2);
      addLog(state, `Sial! Saat berlatih di ${tier.name} (${payRes.label}), alat yang kurang stabil membuat ototku terkilir dan cidera.`, { tone: 'bad' });
      return {
        ok: true,
        resultCard: {
          title: `Cidera di ${tier.name}!`,
          body: `Latihan di ${tier.name} berujung keseleo/cidera otot karena alat kurang aman atau teknik belum matang.`,
          barLabel: 'Kesehatan',
          barValue: state.char.stats.kesehatan
        }
      };
    }

    sk.gym = clamp(gymSkill + tier.skillGain);
    const lv = getSkillLevel(sk.gym);
    applyStatDelta(state, { kesehatan: tier.health, penampilan: tier.looks, atletisme: tier.atlet, stres: -6, kebahagiaan: 4 });

    let illMsg = '';
    if (gotIll) {
      const ill = rng.pick(tier.illnesses);
      if (!hasIllness(state, ill)) addIllness(state, ill, { diagnosedYear: year, severity: 'ringan' });
      applyStatDelta(state, { kesehatan: -6, stres: 4 });
      illMsg = ` Namun karena alatnya kurang higienis, kamu tertular ${ill}!`;
    }

    addLog(state, `Aku berlatih beban dan kardio di ${tier.name} (${payRes.label}). Skill Gym-ku kini ${lv.short}.${illMsg}`, { tone: gotIll ? 'warn' : 'good' });
    return {
      ok: true,
      resultCard: {
        title: gotIll ? `${tier.name} — Tertular Penyakit!` : `${tier.name} (${lv.short})`,
        body: `Sesi fitness selesai (${payRes.label}). Tubuh terasa makin terbentuk!${illMsg}`,
        barLabel: `Skill Gym (${lv.short})`,
        barValue: sk.gym
      }
    };
  }

  // ===== MEDITASI (5 CABANG + SKILL MEDITASI) =====
  if (actId === 'meditation') {
    const m = MEDITATION_OPTIONS.find((x) => x.id === optId);
    if (!m) return { ok: false, msg: 'Jenis meditasi tidak ditemukan.' };
    setStage(state, 'ibadah', 'pray', m.name);
    const sk = ensureSkills(state);
    markActivityDone(state, 'leisure');
    if (m.faith > 0) markActivityDone(state, 'worship');
    sk.meditation = clamp((sk.meditation || 0) + m.skillGain);
    const lv = getSkillLevel(sk.meditation);
    const lvBonus = Math.floor(lv.lv * 1.5);
    applyStatDelta(state, {
      stres: m.stress - lvBonus,
      kebahagiaan: m.happy,
      keimanan: m.faith || 0,
      kesehatan: m.health || 0,
      disiplin: m.disiplin || 0
    });
    addLog(state, `Aku menjalani sesi ${m.name} (${payRes.label}). Batin terasa jauh lebih tenang (${lv.short}).`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: `${m.ico} ${m.name}`,
        body: `Pikiranmu terasa jernih dan beban stres jauh berkurang (${lv.short}).`,
        barLabel: `Skill Meditasi (${lv.short})`,
        barValue: sk.meditation
      }
    };
  }

  if (actId === 'salon') {
    markActivityDone(state, 'grooming');
    if (optId === 'cat_rambut' && state.edu.statusAktif === 'aktif_sekolah') {
      state.edu.poinBK = clamp(state.edu.poinBK + 25);
      addLog(state, `Aku mengecat rambut (${payRes.label}) saat masih berseragam sekolah dan langsung kena razia guru BK!`, { tone: 'warn' });
      return { ok: true, msg: 'Kena razia BK!', resultCard: { title: 'Kena Razia Guru BK!', body: 'Rambut barumu langsung dicatat poin pelanggaran BK di gerbang sekolah.', barLabel: 'Poin Pelanggaran BK', barValue: state.edu.poinBK } };
    }
    applyStatDelta(state, { penampilan: 8, kebahagiaan: 5, stres: -5 });
    addLog(state, `Aku merawat diri lewat ${metaOpt.label} (${payRes.label}) dan tampil jauh lebih segar.`, { tone: 'good' });
    return { ok: true, msg: 'Penampilan meningkat!', resultCard: { title: 'Tampil Lebih Segar!', body: `Sesi ${metaOpt.label} selesai (${payRes.label}).`, barLabel: 'Penampilan', barValue: state.char.stats.penampilan } };
  }

  if (actId === 'plastic_surgery') {
    markActivityDone(state, 'grooming');
    if (rng.chance(0.84)) {
      applyStatDelta(state, { penampilan: optId === 'bedah_plastik' ? 22 : 10, kebahagiaan: 10 });
      addLog(state, `Perawatan estetika (${payRes.label}) berjalan mulus dan membuatku makin percaya diri.`, { tone: 'good' });
      return { ok: true, msg: 'Perawatan berhasil!', resultCard: { title: 'Hasil Memuaskan!', body: `Prosedur estetika berjalan lancar (${payRes.label}).`, barLabel: 'Penampilan', barValue: state.char.stats.penampilan } };
    }
    applyStatDelta(state, { penampilan: -16, kesehatan: -12, stres: 15 });
    addLog(state, 'Tindakan estetika mengalami komplikasi (botched)!', { tone: 'bad' });
    return { ok: true, msg: 'Komplikasi!', resultCard: { title: 'Prosedur Gagal (Botched)!', body: 'Terjadi komplikasi pada prosedur estetikamu.', barLabel: 'Penampilan', barValue: state.char.stats.penampilan } };
  }

  if (actId === 'love') {
    const pAge = Number(state.char.age) || 0;
    const isTeen = pAge < 18;
    if (pAge < 13) return { ok: false, msg: 'PDKT remaja baru terbuka mulai usia 13 tahun.' };
    if (isTeen && optId !== 'cari_pacar') {
      return { ok: false, msg: 'Interaksi romantis dewasa dan intim hanya tersedia untuk usia 18 tahun ke atas.' };
    }
    if (optId === 'taaruf' && pAge < 19) {
      return { ok: false, msg: "Ta'aruf hanya tersedia mulai usia 19 tahun." };
    }
    markActivityDone(state, 'social');
    if (optId === 'hookup') {
      applyStatDelta(state, { kebahagiaan: 6, keimanan: -8 });
      const canGetPregnant = state.char.orientation !== 'Gay/Lesbian'
        && !state.char.sterilized
        && !(state.char.gender === 'P' && state.char.age >= 50);
      if (canGetPregnant && rng.chance(0.25) && !state.char.birthControl && !state.char.pregnant) {
        state.char.pregnant = true;
        const msg = state.char.gender === 'L'
          ? 'Hubungan singkat tanpa pengaman itu membuat pasangan kencanku hamil!'
          : 'Hubungan singkat tanpa pengaman itu berujung garis dua positif!';
        addLog(state, msg, { tone: 'twist' });
        return { ok: true, msg: 'Kehamilan di luar nikah!', resultCard: { title: 'Kabar Mengejutkan!', body: msg, barLabel: 'Stres', barValue: state.char.hidden.stres } };
      }
      addLog(state, 'Aku menjalani kencan singkat malam ini tanpa ikatan.');
      return { ok: true, msg: 'Kencan singkat selesai.', resultCard: { title: 'Kencan Singkat', body: 'Kamu melewatkan malam singkat tanpa komitmen.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (getPartner(state)) return { ok: false, msg: 'Kamu sudah memiliki pasangan aktif.' };
    const pGender = state.char.orientation === 'Gay/Lesbian' ? state.char.gender : (state.char.gender === 'L' ? 'P' : 'L');
    const diffRel = rng.chance(0.22);
    const partnerRel = diffRel ? rng.pick(RELIGIONS.filter((r) => r !== state.char.religion)) : state.char.religion;
    const candAge = isTeen
      ? clamp(pAge + rng.int(-2, 2), Math.max(13, pAge - 2), Math.min(17, pAge + 2))
      : clamp(pAge + rng.int(-2, 3), 18, 65);
    const candJob = isTeen
      ? 'Pelajar'
      : (candAge <= 22 && rng.chance(0.45)
        ? 'Mahasiswa'
        : rng.pick(['Karyawan Swasta', 'Staf Kantor', 'Guru', 'Wiraswasta', 'Perawat', 'Desainer', 'Teknisi']));
    const cand = createNpc(rng, {
      gender: pGender,
      role: optId === 'taaruf' ? 'Calon Taaruf' : (isTeen ? 'Pacar Sekolah' : 'Pacar'),
      group: 'partner',
      age: candAge,
      birthYear: year - candAge,
      cityId: state.char.cityId,
      religion: partnerRel,
      job: candJob,
      strata: rng.pick(['miskin', 'menengah_bawah', 'menengah', 'atas']),
      closeness: rng.int(60, 82)
    });
    state.npcs.push(cand);
    setStage(state, isTeen ? 'alun_alun' : 'angkringan_malam', 'love', `Bersama ${cand.name}`, cand.id);
    if (isTeen) {
      addLog(state, `Aku kenalan dengan ${cand.name} (${cand.age} th), teman sebaya yang asyik diajak ngobrol, belajar bareng, dan nonton bioskop. Kami resmi jadi pacar sekolah!`, { tone: 'good' });
      return { ok: true, msg: `Berkenalan dengan ${cand.name}!`, resultCard: { title: 'Pacar Sekolah Baru!', body: `Kamu dan ${cand.name} (${cand.age} th) cocok mengobrol dan sepakat jadi pacar sekolah.`, barLabel: 'Kedekatan', barValue: cand.closeness } };
    }
    addLog(state, `Aku berkenalan dengan ${cand.name} (${cand.age} th, ${cand.religion}). Kami langsung cocok!`, { tone: 'good' });
    return { ok: true, msg: `Berkenalan dengan ${cand.name}!`, resultCard: { title: 'Bertemu Seseorang!', body: `Kamu resmi menjalin kedekatan dengan ${cand.name} (${cand.age} th, ${cand.religion}).`, barLabel: 'Kedekatan', barValue: cand.closeness } };
  }

  if (actId === 'adoption') {
    const adoptAge = rng.int(1, 5);
    const child = createNpc(rng, {
      role: 'Anak Angkat', group: 'children', age: adoptAge, birthYear: year - adoptAge,
      cityId: state.char.cityId, religion: state.char.religion, job: 'Anak-anak', closeness: 78
    });
    state.npcs.push(child);
    applyStatDelta(state, { kebahagiaan: 14, repKampung: 6 });
    addLog(state, `Aku resmi mengadopsi anak bernama ${child.name} (${child.age} th) (${payRes.label}).`, { tone: 'good' });
    return { ok: true, msg: `Mengadopsi ${child.name}!`, resultCard: { title: 'Anggota Keluarga Baru!', body: `${child.name} (${child.age} th) resmi masuk ke keluargamu.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  if (actId === 'social_media') {
    markActivityDone(state, 'social');
    markActivityDone(state, 'leisure');
    setStage(state, year < 2012 ? 'warnet' : 'rumah_pagi', 'happy', 'Media Sosial');
    const sm = syncSocialMediaState(state);
    if (optId === 'buat_akun') {
      const plat = year < 2010 ? 'Friendster' : year < 2018 ? 'Instagram' : 'TikTok';
      sm.active = true;
      sm.platform = plat;
      sm.followers = Math.max(sm.followers || 0, rng.int(40, 220));
      if (!sm.accounts.some((a) => a.name === plat || a.platform === plat)) {
        sm.accounts.push({ id: plat.toLowerCase().slice(0, 3), name: plat, platform: plat, followers: sm.followers, verified: false });
      }
      addLog(state, `Aku membuat akun ${sm.platform} pertamaku.`);
      return { ok: true, msg: 'Akun dibuat!', resultCard: { title: `Akun ${sm.platform} Aktif`, body: `Pengikut awalmu: ${sm.followers} orang.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'endorse') {
      const rawPay = eraCost(Math.round((sm.followers || 0) * 120), year);
      const pay = Math.min(eraCost(250000000, year), rawPay);
      addIncome(state, 'Lainnya', `Endorsement ${sm.platform}`, pay);
      addLog(state, `Aku menerima endorsement di ${sm.platform} dan dibayar ${rp(pay)}.`, { tone: 'good' });
      return { ok: true, msg: `+${rp(pay)}!`, resultCard: { title: 'Cuan Endorsement!', body: `Kamu menerima bayaran ${rp(pay)} dari kerja sama merek.`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
    }
    const viral = optId === 'post_kontroversi' ? rng.chance(0.45) : rng.chance(0.28);
    const gain = viral ? rng.int(1800, 9500) : rng.int(40, 420);
    sm.followers = (sm.followers || 0) + gain;
    if (sm.followers >= 15000) state.char.hidden.ketenaran = clamp(state.char.hidden.ketenaran + 18);
    const badViral = optId === 'post_kontroversi' && rng.chance(0.28);
    if (badViral) applyStatDelta(state, { stres: 12, repKampung: -10 });
    const msg = badViral
      ? `Unggahan kontroversialku viral (+${gain} pengikut), tapi kolom komentar penuh hujatan dan ancaman UU ITE!`
      : `Unggahanku di ${sm.platform} mendapat +${gain.toLocaleString('id-ID')} pengikut baru!`;
    addLog(state, msg, { tone: badViral ? 'bad' : 'good' });
    return { ok: true, msg, resultCard: { title: badViral ? 'Viral Negatif!' : 'Konten Diunggah!', body: msg, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
  }

  if (actId === 'fame') {
    const pay = eraCost(optId === 'iklan_ba' ? 32000000 : optId === 'tulis_buku' ? 18000000 : 8000000, year);
    addIncome(state, 'Gaji', `Honor publik (${metaOpt.label})`, pay);
    applyStatDelta(state, { ketenaran: 10, kebahagiaan: 8 });
    addLog(state, `Aku tampil di ${metaOpt.label} dan mengantongi honor ${rp(pay)}.`, { tone: 'good' });
    return { ok: true, msg: `+${rp(pay)}!`, resultCard: { title: 'Sorotan Publik!', body: `Kamu mengantongi honor ${rp(pay)}.`, barLabel: 'Ketenaran', barValue: state.char.hidden.ketenaran } };
  }

  if (actId === 'royalty') {
    if (optId === 'lepas_gelar') {
      state.char.isRoyal = false;
      applyStatDelta(state, { kebahagiaan: 12, repKeluarga: -20 });
      addLog(state, 'Aku melepas gelar adat keraton agar bebas menentukan jalan hidup sendiri.', { tone: 'twist' });
      return { ok: true, msg: 'Gelar dilepas.', resultCard: { title: 'Gelar Adat Dilepas', body: 'Kamu resmi menjalani hidup sebagai warga biasa.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    applyStatDelta(state, { repKampung: 10, kebahagiaan: 6 });
    addLog(state, 'Aku menghadiri kirab budaya dan menyapa warga.');
    return { ok: true, msg: 'Kirab selesai.', resultCard: { title: 'Kirab Budaya', body: 'Warga menyambut kehadiranmu dengan hormat.', barLabel: 'Reputasi Kampung', barValue: state.char.reputation.kampung } };
  }

  if (actId === 'movie' || actId === 'zoo' || actId === 'nightlife' || actId === 'vacation' || actId === 'shopping') {
    markActivityDone(state, 'leisure');
    if (actId === 'nightlife') markActivityDone(state, 'social');
    if (optId === 'beli_baju') markActivityDone(state, 'grooming');
    if (optId === 'beli_buku_toko') {
      markActivityDone(state, 'studyOrRead');
      applyStatDelta(state, { kecerdasan: 5, kebahagiaan: 5 });
      addLog(state, `Aku mampir ke toko buku dan membeli buku bacaan baru (${payRes.label}).`, { tone: 'good' });
      return { ok: true, msg: 'Buku dibeli!', resultCard: { title: 'Buku Baru di Tangan!', body: `Kamu membeli buku bacaan (${payRes.label}) dan membacanya di rumah.`, barLabel: 'Kecerdasan', barValue: state.char.stats.kecerdasan } };
    }
    if (optId === 'merokok') {
      applyStatDelta(state, { kesehatan: -6, stres: -4, penampilan: -2 });
      if (!state.char.addictions.includes('Rokok') && rng.chance(0.55)) {
        state.char.addictions.push('Rokok');
        addLog(state, `Aku merokok di tongkrongan (${payRes.label}) dan kini mulai kecanduan Rokok!`, { tone: 'bad' });
      } else {
        addLog(state, `Aku menghabiskan beberapa batang rokok di tongkrongan (${payRes.label}).`, { tone: 'warn' });
      }
      return { ok: true, msg: 'Merokok menurunkan kesehatan.', resultCard: { title: 'Asap Rokok', body: 'Stres sesaat mereda, namun paru-paru dan kesehatanmu mulai menurun.', barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    setStage(state, optId === 'warkop' || optId === 'klub_malam' ? 'angkringan_malam' : 'alun_alun', 'happy', metaOpt.label);
    if (optId === 'klub_malam') {
      applyStatDelta(state, { kebahagiaan: 10, keimanan: -8, kesehatan: -4 });
      if (rng.chance(0.24) && !state.char.addictions.includes('Alkohol')) state.char.addictions.push('Alkohol');
      addLog(state, `Aku berpesta sampai larut di klub malam (${payRes.label}).`, { tone: 'warn' });
    } else {
      applyStatDelta(state, { kebahagiaan: optId.startsWith('libur') ? 16 : 9, penampilan: optId === 'beli_baju' ? 5 : 0, stres: -10 });
      addLog(state, `Aku menikmati ${metaOpt.label} (${payRes.label}). Pikiran terasa segar kembali.`, { tone: 'good' });
    }
    return { ok: true, msg: 'Menyenangkan!', resultCard: { title: metaOpt.label, body: `Aktivitas selesai (${payRes.label}). Suasana hatimu membaik!`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  if (actId === 'pets') {
    markActivityDone(state, 'leisure');
    const sp = optId === 'beli_burung' ? 'Burung Kicau' : optId === 'beli_ras' ? 'Kucing Ras' : 'Kucing Kampung';
    const petName = rng.pick(['Milo', 'Bubu', 'Kiko', 'Cimeng', 'Oyen', 'Neko']);
    state.npcs.push(createNpc(rng, { name: petName, role: sp, group: 'pets', age: 1, petSpecies: sp, isFamilyPet: false, closeness: 76 }));
    applyStatDelta(state, { kebahagiaan: 10 });
    addLog(state, `Aku membawa pulang seekor ${sp.toLowerCase()} lucu bernama ${petName} (${payRes.label}).`, { tone: 'good' });
    return { ok: true, msg: `${petName} jadi peliharaanmu!`, resultCard: { title: `Halo, ${petName}!`, body: `Seekor ${sp} resmi menemani hari-harimu (${payRes.label}).`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  if (actId === 'race') {
    markActivityDone(state, 'leisure');
    if (optId === 'balap_liar') {
      if (!state.finance.vehicles.some((v) => v.type === 'motor')) return { ok: false, msg: 'Butuh sepeda motor untuk balap liar.' };
      if (rng.chance(0.42)) {
        const win = eraCost(1500000, year);
        addIncome(state, 'Lainnya', 'Menang taruhan balap liar', win);
        addLog(state, `Aku menang taruhan balap liar malam ini dan mengantongi ${rp(win)}!`, { tone: 'twist' });
        return { ok: true, msg: `Menang +${rp(win)}!`, resultCard: { title: 'Menang Balap Liar!', body: `Kamu mengantongi ${rp(win)}, namun risikonya tetap besar.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
      }
      applyStatDelta(state, { kesehatan: -18 });
      state.char.skckClean = false;
      addLog(state, 'Balap liar berakhir kacau! Aku terjatuh lalu kena razia polisi.', { tone: 'bad' });
      return { ok: true, msg: 'Kecelakaan & razia!', resultCard: { title: 'Kecelakaan & Razia!', body: 'Kamu terjatuh dan diamankan polisi (SKCK kotor).', barLabel: 'Kesehatan', barValue: state.char.stats.kesehatan } };
    }
    applyStatDelta(state, { kebahagiaan: 12, atletisme: 5 });
    addLog(state, `Aku memacu kendaraan di lintasan sirkuit resmi (${payRes.label}).`, { tone: 'good' });
    return { ok: true, msg: 'Sesi sirkuit selesai!', resultCard: { title: 'Sirkuit Resmi!', body: `Sesi lintasan berjalan seru dan aman (${payRes.label}).`, barLabel: 'Atletisme', barValue: state.char.hidden.atletisme } };
  }

  if (actId === 'licences') {
    if (optId === 'kia') {
      const r = issueKia(state);
      if (!r.ok) return r;
      return { ok: true, msg: r.msg, resultCard: { title: 'KIA Terbit!', body: 'Kartu Identitas Anak (KIA) resmi diterbitkan oleh Dukcapil.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'ktp') {
      const r = issueKtp(state, true);
      if (!r.ok) return r;
      if (r.openSimAfter) state.modalQueue.push({ type: 'sim_hub', afterKtp: true });
      return {
        ok: true,
        resultCard: {
          title: r.late ? 'Dimarahi Petugas Dukcapil!' : `${year >= 2011 ? 'e-KTP' : 'KTP'} Resmi Terbit!`,
          body: r.late
            ? `Petugas Dukcapil memarahimu karena terlambat mengurus ${year >= 2011 ? 'e-KTP' : 'KTP'} (Stres +10, Bahagia -5), namun akhirnya jadi! Setelah ini kamu bisa langsung membuat SIM dan membuka rekening bank reguler.`
            : `${year >= 2011 ? 'e-KTP' : 'KTP'} resmimu terbit! Sekarang kamu bisa membuka Rekening Bank reguler, melamar pekerjaan, dan membuat SIM.`,
          barLabel: r.late ? 'Stres' : 'Kebahagiaan',
          barValue: r.late ? state.char.hidden.stres : state.char.stats.kebahagiaan
        }
      };
    }
    if (optId === 'ikd') {
      const r = activateIkd(state, { scannedAtDukcapil: true });
      if (!r.ok) return r;
      return { ok: true, msg: r.msg, resultCard: { title: 'IKD Aktif!', body: r.msg, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'npwp') {
      const r = registerNpwpCoretax(state);
      if (!r.ok) return r;
      return { ok: true, msg: `Pajak terdaftar: ${r.label}.`, resultCard: { title: 'NPWP / Coretax Aktif!', body: r.label, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
    }
    if (optId === 'paspor') {
      state.char.licenses.paspor = true;
      addLog(state, `Aku mengurus wawancara imigrasi (${payRes.label}) dan resmi mengantongi Paspor RI.`, { tone: 'good' });
      return { ok: true, msg: 'Paspor terbit!', resultCard: { title: 'Paspor RI Terbit!', body: 'Pintu liburan luar negeri dan emigrasi kini terbuka.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
  }

  if (actId === 'lawsuit') {
    if (rng.chance(optId === 'gugat_kondang' ? 0.68 : 0.35)) {
      const won = eraCost(optId === 'gugat_kondang' ? 75000000 : 12000000, year);
      addIncome(state, 'Lainnya', 'Ganti rugi gugatan hukum', won);
      addLog(state, `Gugatan hukumku dikabulkan! Aku menerima ganti rugi ${rp(won)}.`, { tone: 'good' });
      return { ok: true, msg: `Menang +${rp(won)}!`, resultCard: { title: 'Gugatan Menang!', body: `Pengadilan mengabulkan gugatanmu dengan ganti rugi ${rp(won)}.`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    addLog(state, 'Gugatan hukumku ditolak majelis hakim.', { tone: 'warn' });
    return { ok: true, msg: 'Gugatan kalah.', resultCard: { title: 'Gugatan Ditolak', body: 'Majelis hakim menolak gugatanmu kali ini.', barLabel: 'Stres', barValue: state.char.hidden.stres } };
  }

  if (actId === 'will') {
    state.char.willType = optId;
    addLog(state, `Aku memperbarui surat wasiat (${metaOpt.label}).`);
    return { ok: true, msg: 'Wasiat diperbarui.', resultCard: { title: 'Surat Wasiat Tercatat', body: `Skema aktif: ${metaOpt.label}.`, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
  }

  if (actId === 'emigrate') {
    if (optId.startsWith('move_')) {
      const cid = optId.replace('move_', '');
      const wasAbroad = isCharacterAbroad(state);
      state.char.cityId = cid;
      if (wasAbroad) {
        returnCharacterToIndonesia(state, { tone: 'good' });
      } else {
        state.char.country = 'Indonesia';
      }
      const c = CITIES.find((x) => x.id === cid);
      setStage(state, 'alun_alun', 'happy', `Merantau ke ${c?.name}`);
      addLog(state, wasAbroad
        ? `Aku pulang dari luar negeri dan menetap di ${c?.name} (${payRes.label}).`
        : `Aku merantau ke ${c?.name} (${payRes.label}).`, { tone: 'good' });
      return { ok: true, msg: `Pindah ke ${c?.name}!`, resultCard: { title: `Selamat Datang di ${c?.name}!`, body: `Perjalanan ${wasAbroad ? 'kepulanganmu' : 'merantaumu'} resmi dimulai (${payRes.label}).`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'abroad_ppi') {
      if (state.edu) state.edu.homesick = Math.max(0, (state.edu.homesick || 0) - 25);
      applyStatDelta(state, { kebahagiaan: 8, stres: -6 });
      addLog(state, `Aku ikut kumpul komunitas PPI di ${state.char.country}; suasana hangat mengobati rasa rindu Indonesia.`, { tone: 'good' });
      return { ok: true, msg: 'Rindu rumah terobati di komunitas PPI.', resultCard: { title: 'Kumpul PPI', body: 'Kebahagiaan naik dan stres turun berkat komunitas perantau Indonesia.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (optId === 'abroad_parttime_visa') {
      ensureAbroadEduFields(state);
      const maxPtHrs = state.char.visa?.maxPartTimeHours || getCountryRule(state.char.country)?.maxPartTimeHours || 20;
      const earn = eraCost(Math.round(2500000 * (maxPtHrs / 20)), year);
      const visaKind = state.char.visaStatus === 'post_study' ? 'post-study' : 'pelajar';
      addIncome(state, 'Gaji', `Kerja part-time legal ${maxPtHrs} jam/mgg (${state.char.country})`, earn);
      applyStatDelta(state, { stres: 4, disiplin: 4 });
      addLog(state, `Aku menjalani kerja paruh waktu sesuai batas jam visa ${visaKind} (≤${maxPtHrs} jam/mgg) di ${state.char.country} dan menerima ${rp(earn)}.`, { tone: 'good' });
      return { ok: true, msg: `Dapat ${rp(earn)} dari kerja part-time legal.`, resultCard: { title: 'Part-Time Visa Aman', body: `Kamu memperoleh ${rp(earn)} tanpa melanggar batas ${maxPtHrs} jam/mgg.`, barLabel: 'Disiplin', barValue: state.char.hidden.disiplin } };
    }
    if (optId === 'abroad_parttime_overtime') {
      ensureAbroadEduFields(state);
      const maxPtHrs = state.char.visa?.maxPartTimeHours || getCountryRule(state.char.country)?.maxPartTimeHours || 20;
      const earn = eraCost(Math.round(4100000 * (maxPtHrs / 20)), year);
      addIncome(state, 'Gaji', `Lembur melebihi jam visa (${state.char.country})`, earn);
      state.char.visa.violationCount = (state.char.visa.violationCount || 0) + 1;
      applyStatDelta(state, { stres: 9, integritas: -6 });
      const vCount = state.char.visa.violationCount;
      addLog(state, `Aku menerima ${rp(earn)} dari lembur ilegal melebihi batas ${maxPtHrs} jam/mgg di ${state.char.country}. Catatan pelanggaran visa bertambah (${vCount}×).`, { tone: 'bad' });
      return {
        ok: true,
        violationCount: vCount,
        msg: `Dapat ${rp(earn)}, tapi pelanggaran visa tercatat (${vCount}×)!`,
        resultCard: {
          title: 'Pelanggaran Jam Kerja Visa!',
          ribbonTone: 'red',
          body: `Kamu memperoleh ${rp(earn)}, namun melanggar batas ${maxPtHrs} jam/mgg. Total pelanggaran visa: ${vCount}× (memperberat peluang sponsor kerja & PR).`,
          barLabel: 'Integritas',
          barValue: state.char.hidden.integritas
        }
      };
    }
    if (optId === 'prog_ausbildung_de') {
      const res = startAusbildungGermany(state);
      if (!res.ok) return res;
      return {
        ok: true,
        msg: res.msg,
        resultCard: {
          title: 'Ausbildung Jerman Dimulai!',
          ribbonTone: 'mint',
          body: 'Kamu berangkat ke Jerman mengikuti pendidikan vokasi 3 tahun dengan uang saku bulanan. Setelah lulus akan lanjut Job-Seeker 2 tahun.',
          barLabel: 'Kebahagiaan',
          barValue: state.char.stats.kebahagiaan
        }
      };
    }
    if (optId === 'prog_whv_au') {
      const res = startWhvAustralia(state);
      if (!res.ok) return res;
      return {
        ok: true,
        msg: res.msg,
        resultCard: {
          title: 'WHV 462 Australia Aktif!',
          ribbonTone: 'mint',
          body: 'Kamu tiba di Australia dengan WHV 462 (1 tahun). Bekerja di sektor layanan membuka peluang perpanjangan +1 tahun.',
          barLabel: 'Kebahagiaan',
          barValue: state.char.stats.kebahagiaan
        }
      };
    }
    if (optId === 'extend_whv_au') {
      const res = extendWhvAustralia(state);
      if (!res.ok) return res;
      return {
        ok: true,
        msg: res.msg,
        resultCard: {
          title: 'WHV 462 Diperpanjang!',
          ribbonTone: 'mint',
          body: 'Masa tinggal Working Holiday Visa 462 Australia bertambah +1 tahun.',
          barLabel: 'Kebahagiaan',
          barValue: state.char.stats.kebahagiaan
        }
      };
    }
    if (optId === 'abroad_internship') {
      applyStatDelta(state, { kecerdasan: 6, repSekolah: 6, kebahagiaan: 5, stres: 4 });
      addLog(state, `Aku menyelesaikan program magang/riset internasional di ${state.char.country}.`, { tone: 'good' });
      return { ok: true, msg: 'Magang internasional selesai!', resultCard: { title: 'Magang Internasional', body: 'Portofolio globalmu makin kuat!', barLabel: 'Kecerdasan', barValue: state.char.stats.kecerdasan } };
    }
    if (optId.startsWith('emi_')) {
      const coId = optId.replace('emi_', '');
      const ruleHit = getCountryRule(coId);
      const co = EMIGRATION_COUNTRIES.find((x) => x.id === coId || (ruleHit && x.id === ruleHit.id));
      if (!co) return { ok: false, msg: 'Negara tidak ditemukan.' };
      if (!state.char.skckClean) return { ok: false, msg: 'Visa ditolak karena catatan SKCK kotor.' };
      const edu = state.edu || {};
      const hasActiveBond = Boolean(
        edu.bondRule
        && !['none', 'bebas'].includes(edu.bondRule)
        && ['active', 'pending'].includes(edu.bondStatus)
      );
      let bondPenalty = null;
      if (hasActiveBond) {
        bondPenalty = triggerBondBreachPenalty(state, `beremigrasi ke ${co.name} saat masih terikat kewajiban pulang beasiswa`);
      }
      const reloc = relocateCharacterAbroad(state, {
        country: co.name,
        abroadCity: co.abroadCity || co.name,
        preserveSchool: false,
        reason: 'emigrasi'
      });
      const vObj = state.char.visa || {};
      const notes = [];
      if (reloc.terminatedJob) notes.push(`pekerjaan lokal (${reloc.terminatedJob}) berakhir`);
      if (reloc.terminatedSchool) notes.push(`studi lokal (${reloc.terminatedSchool}) dihentikan`);
      if (bondPenalty?.breached) notes.push(`kena sanksi pelanggaran ikatan dinas (${rp(bondPenalty.penaltyDebt)})`);
      const extraNote = notes.length ? ` (${notes.join(', ')})` : '';
      const visaNote = vObj.label ? ` dengan ${vObj.label} (${vObj.yearsLeft} th)` : '';
      addLog(state, `Aku resmi beremigrasi ke ${co.name} — ${reloc.abroadCity}${visaNote} (${payRes.label})${extraNote}. Segera cari pekerjaan di tab Karir atau LokerKu untuk naik ke sponsor kerja.`, { tone: bondPenalty?.breached ? 'bad' : 'good' });
      return {
        ok: true,
        bondBreached: Boolean(bondPenalty?.breached),
        penaltyDebt: bondPenalty?.penaltyDebt || 0,
        msg: `Emigrasi ke ${co.name}!`,
        resultCard: {
          title: `Resmi di ${co.name}!`,
          ribbonTone: bondPenalty?.breached ? 'red' : 'mint',
          body: `Babak baru kehidupanmu di ${reloc.abroadCity} dimulai${visaNote}${extraNote}.`,
          barLabel: 'Kebahagiaan',
          barValue: state.char.stats.kebahagiaan
        }
      };
    }
  }

  if (actId === 'gamble' || actId === 'animal_race' || actId === 'lottery' || actId === 'sweepstakes') {
    const illegal = ['gaple', 'sabung_ayam', 'togel'].includes(optId);
    if (illegal && rng.chance(0.16)) {
      state.char.skckClean = false;
      applyStatDelta(state, { repKampung: -15, keimanan: -8 });
      addLog(state, 'Arena taruhan digerebek aparat! Aku diamankan dan catatan SKCK-ku kotor.', { tone: 'bad' });
      return { ok: true, msg: 'Digerebek polisi!', resultCard: { title: 'Digerebek Aparat!', body: 'Catatan SKCK-mu kini tercoreng.', barLabel: 'Reputasi Kampung', barValue: state.char.reputation.kampung } };
    }
    const winProb = optId === 'togel' ? 0.08 : optId === 'giveaway' || optId === 'doorprize' ? 0.18 : 0.36;
    if (rng.chance(winProb)) {
      const mult = optId === 'togel' ? 30 : optId === 'kasino_ln' ? 2.5 : 3;
      const prize = itemCost > 0 ? Math.round(itemCost * mult) : eraCost(1500000, year);
      addIncome(state, 'Hadiah Lomba', `Hadiah ${metaOpt.label}`, prize);
      applyStatDelta(state, { kebahagiaan: 12 });
      addLog(state, `Keberuntungan memihakku! Aku memenangkan hadiah ${rp(prize)} dari ${metaOpt.label}.`, { tone: 'good' });
      return { ok: true, msg: `Menang ${rp(prize)}!`, resultCard: { title: 'Menang Undian / Taruhan!', body: `Kamu mengantongi hadiah ${rp(prize)}!`, barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
    }
    if (illegal) applyStatDelta(state, { keimanan: -5, stres: 4 });
    addLog(state, `Belum beruntung pada ${metaOpt.label} kali ini.`);
    return { ok: true, msg: 'Belum beruntung.', resultCard: { title: 'Belum Beruntung', body: 'Keberuntungan belum memihakmu kali ini.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
  }

  if (actId === 'crime') {
    const risk = optId === 'korupsi' ? 0.45 : optId === 'curanmor' ? 0.48 : 0.34;
    const lootMap = { mengutil: 150000, copet: 650000, curanmor: 9500000, korupsi: 65000000 };
    if (rng.chance(risk)) {
      const yrs = optId === 'korupsi' ? 4 : optId === 'curanmor' ? 2 : 1;
      applyPrisonConsequences(state, yrs, optId);
      applyStatDelta(state, { kebahagiaan: -22, repKeluarga: -20, repKampung: -25 });
      setStage(state, 'penjara', 'crime', `Ditahan ${yrs} Tahun`);
      addLog(state, `Aksi ${optId}-ku ketahuan! Aku divonis ${yrs} tahun kurungan dan SKCK kotor permanen.`, { tone: 'bad' });
      return { ok: true, msg: `Ditahan ${yrs} tahun!`, resultCard: { title: 'Tertangkap Polisi!', body: `Kamu divonis ${yrs} tahun kurungan dan catatan SKCK kotor.`, barLabel: 'Reputasi Keluarga', barValue: state.char.reputation.keluarga } };
    }
    const loot = eraCost(lootMap[optId] || 200000, year);
    addIncome(state, 'Lainnya', `Hasil aksi ${optId}`, loot);
    applyStatDelta(state, { integritas: -15, keimanan: -8, stres: 8 });
    addLog(state, `Aku lolos dari aksi ${optId} dan mengantongi ${rp(loot)}.`, { tone: 'twist' });
    return { ok: true, msg: `Lolos (+${rp(loot)}).`, resultCard: { title: 'Lolos dari Pengawasan', body: `Kamu mengantongi ${rp(loot)}, namun rasa was-was terus membayangi.`, barLabel: 'Integritas', barValue: state.char.hidden.integritas } };
  }

  if (actId === 'time_machine') {
    const steps = optId === 'tm_3' ? 3 : 1;
    if (state.meta.mode !== 'santai' || state.meta.timeMachineLeft <= 0 || state.snapshots.length < steps) {
      return { ok: false, msg: 'Putar balik waktu tidak tersedia.' };
    }
    return { ok: true, rewindSteps: steps };
  }

  return { ok: true, msg: 'Aksi selesai.', resultCard: { title: metaOpt.label, body: 'Kegiatan telah diselesaikan.', barLabel: 'Kebahagiaan', barValue: state.char.stats.kebahagiaan } };
}


export function startReadingBook(state, bk, sourceLabel = 'Perpustakaan (Gratis)') {
  ensureLifestyleState(state);
  markActivityDone(state, 'leisure');

  if (bk.genre === 'brainrot') {
    const alreadyCounted = state.char.brainrotReadThisYear;
    state.char.brainrotReadThisYear = true;
    if (!alreadyCounted) {
      state.char.brainrotStreak = (state.char.brainrotStreak || 0) + 1;
    }
    applyStatDelta(state, { kebahagiaan: bk.happy });
    if (state.char.brainrotStreak >= 2) {
      applyStatDelta(state, { kecerdasan: -5 });
      addLog(state, `Aku kembali membaca ${bk.name} (${sourceLabel}) selama ${state.char.brainrotStreak} tahun berturut-turut. Fokus dan kecerdasanku malah menurun (-5)!`, { tone: 'bad' });
      return {
        ok: true,
        resultCard: {
          title: 'Kebanyakan Konten Brainrot!',
          body: `Kamu membaca komik/buku brainrot ${state.char.brainrotStreak} tahun berturut-turut! Tidak menambah ilmu dan kecerdasanmu justru berkurang.`,
          barLabel: 'Kecerdasan',
          barValue: state.char.stats.kecerdasan
        }
      };
    }
    addLog(state, `Aku membaca ${bk.name} (${sourceLabel}). Cukup menghibur sejenak, tapi tidak menambah kecerdasan maupun kreativitas.`);
    return {
      ok: true,
      resultCard: {
        title: bk.name,
        body: `Bacaan ringan (${sourceLabel}). Tidak menambah Kecerdasan atau Kreativitas. Hati-hati jika dibaca 2 tahun berturut-turut!`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  // Fiksi atau Non-Fiksi -> Wajib selesaikan Kuis Buku untuk mendapat Kreativitas / Kecerdasan!
  return {
    ok: true,
    openModal: 'minigame_book_quiz',
    bookId: bk.id,
    sourceLabel
  };
}

export function completeBookQuiz(state, bookId, correct, total, sourceLabel = '') {
  const bk = BOOK_CATALOG.find((b) => b.id === bookId);
  if (!bk) return { ok: false, msg: 'Buku tidak ditemukan.' };
  markActivityDone(state, 'studyOrRead');
  markActivityDone(state, 'leisure');
  const passed = correct >= Math.ceil(total / 2);

  if (bk.genre === 'fiksi') {
    if (passed) {
      const gain = correct === total ? bk.gain : Math.max(2, Math.round(bk.gain * 0.6));
      applyStatDelta(state, { kreativitas: gain, kebahagiaan: bk.happy, stres: -4 });
      if (state.char.talents.seni) state.char.talents.seni.skill = clamp(state.char.talents.seni.skill + 3);
      addLog(state, `Aku menamatkan buku fiksi "${bk.name}" (${sourceLabel}) dan lolos kuis pemahaman (${correct}/${total}). Kreativitasku meningkat (+${gain})!`, { tone: 'good' });
      return {
        ok: true,
        resultCard: {
          title: 'Kreativitas Meningkat!',
          body: `Kamu memahami isi buku fiksi "${bk.name}" (${correct}/${total} benar).`,
          barLabel: 'Kreativitas',
          barValue: state.char.hidden.kreativitas
        }
      };
    }
    applyStatDelta(state, { kebahagiaan: 1 });
    addLog(state, `Aku membaca "${bk.name}", tetapi gagal menjawab kuis pemahamannya (${correct}/${total}) sehingga kreativitasku belum bertambah.`, { tone: 'warn' });
    return {
      ok: true,
      resultCard: {
        title: 'Kurang Fokus Membaca',
        body: `Skor kuismu (${correct}/${total}) belum cukup untuk menambah Kreativitas.`,
        barLabel: 'Kreativitas',
        barValue: state.char.hidden.kreativitas
      }
    };
  }

  // Non-Fiksi -> Kecerdasan (+ dorongan bahasa asing)
  if (passed) {
    const gain = correct === total ? bk.gain : Math.max(2, Math.round(bk.gain * 0.6));
    applyStatDelta(state, { kecerdasan: gain, disiplin: 2, stres: -2 });
    if (!state.char.languages) state.char.languages = { inggris: 8, jepang: 0, korea: 0, mandarin: 0, jerman_arab: 0 };
    const focusLang = state.plans?.extraLangFocus || 'inggris';
    const langGain = correct === total ? 3 : 2;
    state.char.languages[focusLang] = clamp((state.char.languages[focusLang] || 0) + langGain);
    addLog(state, `Aku menamatkan buku non-fiksi "${bk.name}" (${sourceLabel}) dan lolos kuis (${correct}/${total}). Kecerdasanku bertambah (+${gain})!`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Kecerdasan Bertambah!',
        body: `Kamu menuntaskan kuis buku non-fiksi "${bk.name}" (${correct}/${total} benar). Wawasan bahasamu juga ikut terasah (+${langGain}).`,
        barLabel: 'Kecerdasan',
        barValue: state.char.stats.kecerdasan
      }
    };
  }
  addLog(state, `Aku membaca "${bk.name}", tetapi keliru menjawab kuis (${correct}/${total}) sehingga kecerdasanku tidak bertambah.`, { tone: 'warn' });
  return {
    ok: true,
    resultCard: {
      title: 'Belum Memahami Materi',
      body: `Skor kuis (${correct}/${total}) belum memenuhi syarat untuk menambah Kecerdasan.`,
      barLabel: 'Kecerdasan',
      barValue: state.char.stats.kecerdasan
    }
  };
}


export function runJoggingSession(state, paceId, durationId) {
  if (getQuotaCount(state.quotas.act, 'jogging') >= 2) {
    return { ok: false, msg: 'Batas efektif Jogging tahun ini sudah tercapai (2/2).' };
  }
  const pace = JOGGING_PACES.find((p) => p.id === paceId) || JOGGING_PACES[0];
  const dur = JOGGING_DURATIONS.find((d) => d.id === durationId) || JOGGING_DURATIONS[0];
  const sk = ensureSkills(state);
  const rng = getRng(state);
  const curSkill = sk.jogging || 0;

  bumpQuota(state.quotas.act, 'jogging');
  markActivityDone(state, 'exercise');
  setStage(state, 'alun_alun', 'happy', `Jogging ${pace.label}`);

  // Risiko cidera besar jika masih pemula/amatir (< riskMinSkill) langsung lari kencang / durasi lama!
  let injuryProb = pace.baseRisk + dur.riskAdd;
  if (curSkill < pace.riskMinSkill) {
    injuryProb += (pace.riskMinSkill - curSkill) * 0.015;
  } else {
    injuryProb = Math.max(0.01, injuryProb - (curSkill - pace.riskMinSkill) * 0.005);
  }

  if (rng.chance(Math.min(0.88, injuryProb))) {
    const dmg = pace.intensity >= 4 ? rng.int(10, 16) : rng.int(5, 10);
    applyStatDelta(state, { kesehatan: -dmg, kebahagiaan: -5, stres: 6 });
    sk.jogging = clamp(curSkill + 2);
    const lv = getSkillLevel(sk.jogging);
    const bodyTxt = curSkill < 25 && pace.intensity >= 3
      ? `Karena masih ${lv.label.toLowerCase()} (${curSkill}%) lalu langsung memaksakan ${pace.label} selama ${dur.label}, otot kakimu kram dan keseleo!`
      : `Saat ${pace.label} selama ${dur.label}, kakimu sempat salah tumpuan dan mengalami cidera ringan.`;
    addLog(state, `Cidera Jogging! ${bodyTxt}`, { tone: 'bad' });
    return {
      ok: true,
      resultCard: {
        title: 'Cidera Saat Jogging!',
        body: bodyTxt,
        barLabel: `Skill Jogging (${lv.short})`,
        barValue: sk.jogging
      }
    };
  }

  const gainSkill = Math.max(2, Math.round(pace.skillGain * dur.mult));
  sk.jogging = clamp(curSkill + gainSkill);
  const lv = getSkillLevel(sk.jogging);
  applyStatDelta(state, {
    kesehatan: Math.round(pace.health * dur.mult),
    atletisme: Math.round(pace.atlet * dur.mult),
    stres: -Math.round(5 * dur.mult),
    kebahagiaan: 4
  });
  addLog(state, `Aku selesai jogging (${pace.label}, ${dur.label}). Staminaku makin kuat (${lv.short} · ${sk.jogging}%).`, { tone: 'good' });
  return {
    ok: true,
    resultCard: {
      title: `Jogging Selesai (${lv.short})`,
      body: `Sesi ${pace.label} selama ${dur.label} berjalan lancar tanpa cidera!`,
      barLabel: `Skill Jogging (${lv.short})`,
      barValue: sk.jogging
    }
  };
}

export function runInstrumentSession(state, instId, payment = {}) {
  const used = state.quotas.musicPractice || 0;
  if (used >= 3) {
    return { ok: false, msg: 'Batas latihan alat musik maksimal 3 kali per tahun sudah tercapai (3/3).' };
  }
  const inst = INSTRUMENTS_24.find((x) => x.id === instId);
  if (!inst) return { ok: false, msg: 'Alat musik tidak ditemukan.' };
  const year = currentYear(state);
  if (inst.minYear && year < inst.minYear) return { ok: false, msg: `Baru tersedia mulai era ${inst.minYear}+.` };

  const cost = eraCost(inst.cost, year);
  const pay = processPayment(state, cost, payment.mode, payment.selfAmount, `Latihan ${inst.name}`);
  if (!pay.ok) {
    addLog(state, `Aku ingin berlatih ${inst.name}, tetapi ${pay.msg.toLowerCase()}`, { tone: 'warn' });
    return pay;
  }

  state.quotas.musicPractice = used + 1;
  const sk = ensureSkills(state);
  const rng = getRng(state);
  markActivityDone(state, 'leisure');
  setStage(state, 'rumah_pagi', 'happy', `Latihan ${inst.name}`);

  const cur = sk.instruments[inst.id] || 0;
  const tPot = state.char.talents?.musik?.potential ?? 50;
  if (state.char.talents?.musik) state.char.talents.musik.revealed = true;

  // Gaya BitLife: bisa bertambah, bisa tidak bertambah (+0)!
  const improveChance = clamp(45 + Math.round((tPot - 40) * 0.65) + Math.round((state.char.hidden.disiplin - 50) * 0.25), 25, 88) / 100;
  if (rng.chance(improveChance)) {
    const gain = Math.round(rng.int(6, 13) * (tPot >= 75 ? 1.35 : tPot <= 35 ? 0.75 : 1.0));
    const next = clamp(cur + gain);
    sk.instruments[inst.id] = next;
    if (state.char.talents?.musik) state.char.talents.musik.skill = clamp(Math.max(state.char.talents.musik.skill, next));
    const lv = getSkillLevel(next);
    applyStatDelta(state, { kebahagiaan: 5, kreativitas: 4, stres: -4 });
    addLog(state, `Sesi latihan ${inst.name} (${pay.label}) berjalan mulus! Kemahiranku naik menjadi ${next}% (${lv.short}).`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: `Skill ${inst.name} Naik!`,
        body: `Latihanmu membuahkan hasil (+${next - cur}% · ${lv.short}). Sisa latihan musik tahun ini: ${3 - state.quotas.musicPractice}/3.`,
        barLabel: `${inst.name} (${lv.short})`,
        barValue: next
      }
    };
  }

  const lv = getSkillLevel(cur);
  applyStatDelta(state, { stres: 2 });
  addLog(state, `Aku berlatih ${inst.name} (${pay.label}), tapi hari ini temponya sering meleset sehingga skill-ku belum bertambah (+0%).`, { tone: 'warn' });
  return {
    ok: true,
    resultCard: {
      title: `Belum Ada Kemajuan (+0%)`,
      body: `Jari dan fokusmu kurang pas saat latihan ${inst.name} hari ini sehingga skill tetap ${cur}% (${lv.short}). Sisa latihan tahun ini: ${3 - state.quotas.musicPractice}/3.`,
      barLabel: `${inst.name} (${lv.short})`,
      barValue: cur
    }
  };
}

export const PRISON_ACTIONS = [
  { id: 'lapas_olahraga', label: 'Olahraga Lapas', ico: 'bolt', desc: 'Senam & latihan fisik di halaman blok (Sehat+, Atletisme+, Stres−)', limit: 2 },
  { id: 'lapas_baca', label: 'Baca Buku Perpustakaan Lapas', ico: 'school', desc: 'Mengisi waktu dengan buku di perpustakaan lapas (Cerdas+, Disiplin+, Stres−)', limit: 2 },
  { id: 'lapas_jenguk', label: 'Jenguk Keluarga', ico: 'rel', desc: 'Menerima kunjungan keluarga/pasangan di ruang besuk (Relasi+, Bahagia+, Stres−)', limit: 2 },
  { id: 'lapas_remisi', label: 'Ajukan Remisi Berkelakuan Baik', ico: 'scroll', desc: 'Permohonan pengurangan masa tahanan 1 tahun (1×/tahun)', limit: 1 }
];

export function runPrisonAction(state, actionId) {
  if (!isInPrison(state)) {
    return { ok: false, msg: 'Aksi ini hanya tersedia saat sedang menjalani masa tahanan.' };
  }
  const meta = PRISON_ACTIONS.find((a) => a.id === actionId);
  if (!meta) return { ok: false, msg: 'Aksi lapas tidak dikenali.' };

  const used = getQuotaCount(state.quotas.act, actionId);
  if (used >= meta.limit) {
    return { ok: false, msg: `Batas "${meta.label}" tahun ini sudah habis (${used}/${meta.limit}).` };
  }
  bumpQuota(state.quotas.act, actionId);
  const rng = getRng(state);

  if (actionId === 'lapas_olahraga') {
    applyStatDelta(state, { kesehatan: 6, atletisme: 5, stres: -6, disiplin: 2 });
    addLog(state, 'Aku rutin ikut senam dan olahraga pagi di halaman lapas agar tubuh tetap bugar.', { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Olahraga Lapas',
        ribbonTone: 'mint',
        body: 'Tubuh terasa lebih bugar dan pikiran lebih lapang di balik jeruji.',
        barLabel: 'Kesehatan',
        barValue: state.char.stats.kesehatan
      }
    };
  }

  if (actionId === 'lapas_baca') {
    applyStatDelta(state, { kecerdasan: 5, disiplin: 5, stres: -5 });
    addLog(state, 'Aku menghabiskan waktu di perpustakaan lapas membaca buku untuk menata ulang masa depan.', { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Perpustakaan Lapas',
        ribbonTone: 'mint',
        body: 'Wawasan dan kedisiplinanmu bertambah selama masa pembinaan.',
        barLabel: 'Kecerdasan',
        barValue: state.char.stats.kecerdasan
      }
    };
  }

  if (actionId === 'lapas_jenguk') {
    const family = (state.npcs || []).filter((n) => n.alive && ['parents', 'siblings', 'partner', 'children'].includes(n.group));
    family.forEach((n) => {
      n.closeness = clamp((n.closeness ?? 50) + 6);
    });
    applyStatDelta(state, { kebahagiaan: 10, stres: -8 });
    const names = family.length ? family.slice(0, 2).map((n) => n.name).join(' dan ') : 'keluarga jauh';
    addLog(state, `Aku dikunjungi ${names} di ruang besuk lapas. Kehadiran mereka menguatkan tekadku.`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Kunjungan Keluarga',
        ribbonTone: 'mint',
        body: `Pertemuan di ruang besuk dengan ${names} menghangatkan hatimu dan menjaga kedekatan keluarga.`,
        barLabel: 'Kebahagiaan',
        barValue: state.char.stats.kebahagiaan
      }
    };
  }

  // lapas_remisi
  const disiplin = state.char.hidden?.disiplin ?? 50;
  const chance = disiplin >= 50 ? 0.72 : 0.3;
  if (rng.chance(chance)) {
    state.char.inPrison = Math.max(0, (Number(state.char.inPrison) || 0) - 1);
    applyStatDelta(state, { kebahagiaan: 12, stres: -10, disiplin: 4 });
    if (state.char.inPrison === 0) {
      setStage(state, 'rumah_pagi', 'happy', 'Bebas Bersyarat');
      addLog(state, 'Permohonan remisi berkelakuan baikku dikabulkan! Aku resmi bebas lebih cepat dari lapas.', { tone: 'good' });
      return {
        ok: true,
        resultCard: {
          title: 'Remisi Dikabulkan — Bebas!',
          ribbonTone: 'mint',
          body: 'Sisa masa tahananmu habis berkat remisi berkelakuan baik. Kamu kembali menghirup udara bebas!',
          barLabel: 'Kebahagiaan',
          barValue: state.char.stats.kebahagiaan
        }
      };
    }
    addLog(state, `Remisi berkelakuan baikku dikabulkan! Sisa masa tahananku berkurang menjadi ${state.char.inPrison} tahun.`, { tone: 'good' });
    return {
      ok: true,
      resultCard: {
        title: 'Remisi Dikabulkan!',
        ribbonTone: 'mint',
        body: `Masa tahananmu dipotong 1 tahun (sisa ${state.char.inPrison} tahun).`,
        barLabel: 'Disiplin',
        barValue: state.char.hidden.disiplin
      }
    };
  }

  applyStatDelta(state, { stres: 4, kebahagiaan: -4 });
  addLog(state, 'Pengajuan remisi berkelakuan baikku belum disetujui tahun ini. Aku harus menjaga kedisiplinan di lapas.', { tone: 'warn' });
  return {
    ok: true,
    resultCard: {
      title: 'Remisi Belum Disetujui',
      ribbonTone: 'amber',
      body: 'Catatan kedisiplinan dinilai belum cukup. Tingkatkan disiplin lewat olahraga atau membaca di lapas.',
      barLabel: 'Disiplin',
      barValue: state.char.hidden.disiplin
    }
  };
}

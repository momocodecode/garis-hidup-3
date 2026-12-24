// Daftar sekolah asli berdasarkan kota/desa domisili pemain (cities: [...] atau ['all']).
// Untuk SMA/SMK di Desa Kalibening (desa_jateng), tidak ada SMAN/SMKN negeri di dalam kecamatan -> tab Negeri otomatis tersembunyi.
// Biaya, batas nilai/umur/cerdas, dan jalur beasiswa merupakan parameter keseimbangan [default].

export const SCHOOLS_SD = [
  // Surabaya
  { id: 'sd_sby_ketabang', name: 'SDN Ketabang Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri rujukan pusat kota Surabaya.', altTracks: [] },
  { id: 'sd_sby_kaliasin', name: 'SDN Kaliasin I Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 48, minRapor: 0, note: 'SD negeri unggulan di pusat Surabaya.', altTracks: [] },
  { id: 'sd_sby_mudipat', name: 'SD Muhammadiyah 4 Surabaya', cities: ['surabaya'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 9000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta unggulan berbasis karakter.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqIntel: 72, desc: 'Bebas SPP untuk calon siswa dengan Kecerdasan ≥ 72.' }] },
  { id: 'sd_sby_petra', name: 'SD Kristen Petra Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD swasta dengan fasilitas akademik lengkap.', altTracks: [{ id: 'beasiswa_prestasi', label: 'Daftar Beasiswa Bakat', kind: 'beasiswa', freeTuition: true, reqIntel: 82, desc: 'Bebas SPP untuk calon siswa dengan Kecerdasan ≥ 82.' }] },
  { id: 'sd_sby_alhikmah', name: 'SD Al Hikmah Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 16000000, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD Islam terpadu favorit di Surabaya.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqIntel: 80, desc: 'Bebas SPP untuk calon siswa dengan Kecerdasan ≥ 80.' }] },

  // Jakarta
  { id: 'sd_jkt_menteng01', name: 'SDN Menteng 01 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 50, minRapor: 0, note: 'SD negeri bersejarah di Jakarta Pusat.', altTracks: [] },
  { id: 'sd_jkt_labschool', name: 'SD Labschool Kebayoran', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 24000000, minAge: 6, minIntel: 48, minRapor: 0, note: 'SD swasta favorit Jakarta Selatan.', altTracks: [{ id: 'beasiswa_prestasi', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqIntel: 84, desc: 'Bebas SPP dengan Kecerdasan ≥ 84.' }] },
  { id: 'sd_jkt_alazhar', name: 'SD Islam Al-Azhar Jakarta', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 22000000, minAge: 6, minIntel: 42, minRapor: 0, note: 'SD Islam swasta terkemuka di Jakarta.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqIntel: 80, desc: 'Bebas SPP dengan Kecerdasan ≥ 80.' }] },

  // Bandung
  { id: 'sd_bdg_merdeka001', name: 'SDN 001 Merdeka Bandung', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri rujukan di pusat Kota Bandung.', altTracks: [] },
  { id: 'sd_bdg_banjarsari', name: 'SDN 113 Banjarsari Bandung', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 48, minRapor: 0, note: 'SD negeri favorit kawasan Sumur Bandung.', altTracks: [] },
  { id: 'sd_bdg_darulhikam', name: 'SD Darul Hikam Bandung', cities: ['bandung'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 6, minIntel: 40, minRapor: 0, note: 'SD Islam swasta unggulan di Bandung.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqIntel: 78, desc: 'Bebas SPP dengan Kecerdasan ≥ 78.' }] },
  { id: 'sd_bdg_alazhar3', name: 'SD Islam Al-Azhar 3 Bandung', cities: ['bandung'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 15000000, minAge: 6, minIntel: 40, minRapor: 0, note: 'SD swasta unggulan di Kota Bandung.', altTracks: [] },
  { id: 'sd_bdg_borromeus', name: 'SD Santo Borromeus Bandung', cities: ['bandung'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 13000000, minAge: 6, minIntel: 38, minRapor: 0, note: 'SD Katolik bereputasi baik di Bandung.', altTracks: [] },

  // Yogyakarta
  { id: 'sd_yg_ungaran1', name: 'SDN Ungaran 1 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD negeri favorit di Kotabaru Yogyakarta.', altTracks: [] },
  { id: 'sd_yg_sagan', name: 'SDN Sagan Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri dekat kawasan kampus Yogyakarta.', altTracks: [] },
  { id: 'sd_yg_sapen', name: 'SD Muhammadiyah Sapen Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 11000000, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD swasta berprestasi di Yogyakarta.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqIntel: 80, desc: 'Bebas SPP dengan Kecerdasan ≥ 80.' }] },
  { id: 'sd_yg_condongcatur', name: 'SD Muhammadiyah Condongcatur', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 9000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta besar di Sleman/Yogyakarta.', altTracks: [] },
  { id: 'sd_yg_alazhar31', name: 'SD Islam Al Azhar 31 Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 17000000, minAge: 6, minIntel: 42, minRapor: 0, note: 'SD Islam swasta modern di Yogyakarta.', altTracks: [] },
  { id: 'sd_yg_kanisius', name: 'SD Kanisius Demangan Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 7500000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta berkarakter di Yogyakarta.', altTracks: [] },

  // Semarang
  { id: 'sd_smg_mugassari', name: 'SDN Mugassari Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri rujukan di Semarang.', altTracks: [] },
  { id: 'sd_smg_pekunden', name: 'SDN Pekunden Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD negeri favorit pusat kota Semarang.', altTracks: [] },
  { id: 'sd_smg_alazhar29', name: 'SD Islam Al-Azhar 29 Semarang', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 6, minIntel: 40, minRapor: 0, note: 'SD Islam swasta di Semarang.', altTracks: [] },
  { id: 'sd_smg_pl', name: 'SD Pangudi Luhur Santo Vincentius', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta klasik di Semarang.', altTracks: [] },

  // Madiun
  { id: 'sd_mdn_klegen01', name: 'SDN 01 Klegen Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri dekat pusat Kota Madiun.', altTracks: [] },
  { id: 'sd_mdn_pandean01', name: 'SDN 01 Pandean Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri favorit di Kota Madiun.', altTracks: [] },
  { id: 'sd_mdn_madiunlor01', name: 'SDN 01 Madiun Lor', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD negeri rujukan di Madiun Lor.', altTracks: [] },
  { id: 'sd_mdn_mitraharapan', name: 'SD Nasional Tiga Bahasa Mitra Harapan', cities: ['madiun'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 6, minIntel: 40, minRapor: 0, note: 'SD tiga bahasa unggulan di Kota Madiun.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqIntel: 78, desc: 'Bebas SPP dengan Kecerdasan ≥ 78.' }] },

  // Denpasar
  { id: 'sd_dps_dauhpuri1', name: 'SDN 1 Dauh Puri Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri favorit pusat Kota Denpasar.', altTracks: [] },
  { id: 'sd_dps_dauhpuri7', name: 'SDN 7 Dauh Puri Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri berprestasi di Denpasar.', altTracks: [] },
  { id: 'sd_dps_saraswati1', name: 'SD Saraswati 1 Denpasar', cities: ['denpasar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 8500000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta unggulan di Denpasar.', altTracks: [] },
  { id: 'sd_dps_stjoseph', name: 'SD Saint Joseph Denpasar', cities: ['denpasar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 16000000, minAge: 6, minIntel: 42, minRapor: 0, note: 'SD swasta bilingual di Denpasar.', altTracks: [] },

  // Medan
  { id: 'sd_md_060811', name: 'SDN 060811 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri di pusat Kota Medan.', altTracks: [] },
  { id: 'sd_md_060833', name: 'SDN 060833 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri rujukan di Kota Medan.', altTracks: [] },
  { id: 'sd_md_sutomo1', name: 'SD Sutomo 1 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 15000000, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD swasta terkenal berprestasi di Medan.', altTracks: [{ id: 'beasiswa_prestasi', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqIntel: 82, desc: 'Bebas SPP dengan Kecerdasan ≥ 82.' }] },
  { id: 'sd_md_methodist2', name: 'SD Methodist 2 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 13000000, minAge: 6, minIntel: 42, minRapor: 0, note: 'SD swasta favorit di Medan.', altTracks: [] },
  { id: 'sd_md_stthomas', name: 'SD Santo Thomas Medan', cities: ['medan'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta unggulan di Medan.', altTracks: [] },

  // Makassar
  { id: 'sd_mks_mangkura', name: 'SDN Mangkura Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 45, minRapor: 0, note: 'SD negeri favorit di Kota Makassar.', altTracks: [] },
  { id: 'sd_mks_ikip', name: 'SDN Kompleks IKIP Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri rujukan di Makassar.', altTracks: [] },
  { id: 'sd_mks_athirah', name: 'SD Islam Athirah Makassar', cities: ['makassar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 16000000, minAge: 6, minIntel: 42, minRapor: 0, note: 'SD Islam unggulan di Makassar.', altTracks: [] },
  { id: 'sd_mks_telkom', name: 'SD Telkom Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta berbasis teknologi di Makassar.', altTracks: [] },
  { id: 'sd_mks_zion', name: 'SD Zion Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 11000000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta favorit di Makassar.', altTracks: [] },

  // Desa Sumberrejo (Bojonegoro, Jawa Timur)
  { id: 'sd_srj_sumberrejo1', name: 'SDN Sumberrejo I', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri di pusat Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'sd_srj_pekuwon1', name: 'SDN Pekuwon I Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri desa di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'sd_srj_prayungan1', name: 'SDN Prayungan I Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri desa di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'sd_srj_sdm3icp', name: 'SD Muhammadiyah 3 ICP Sumberrejo', cities: ['desa_jatim'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 3600000, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD swasta unggulan di Sumberrejo.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Prasejahtera', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqIntel: 65, desc: 'Bebas biaya bagi keluarga prasejahtera dengan Kecerdasan ≥ 65.' }] },
  { id: 'sd_srj_mim18', name: 'MI Muhammadiyah 18 Sumberrejo', cities: ['desa_jatim'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'A', biaya: 1800000, minAge: 6, minIntel: 0, minRapor: 0, note: 'Madrasah ibtidaiyah lokal di Sumberrejo.', altTracks: [] },

  // Desa Kalibening (Banjarnegara, Jawa Tengah)
  { id: 'sd_klb_kalibening1', name: 'SDN 1 Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri di pusat Kecamatan Kalibening.', altTracks: [] },
  { id: 'sd_klb_majatengah1', name: 'SDN 1 Majatengah Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri desa di Kalibening.', altTracks: [] },
  { id: 'sd_klb_sembawa1', name: 'SDN 1 Sembawa Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 6, minIntel: 0, minRapor: 0, note: 'SD negeri desa di Kalibening.', altTracks: [] },
  { id: 'sd_klb_mim', name: 'MI Muhammadiyah Kalibening', cities: ['desa_jateng'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 1500000, minAge: 6, minIntel: 0, minRapor: 0, note: 'Madrasah ibtidaiyah di Kalibening.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Prasejahtera', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqIntel: 65, desc: 'Bebas biaya bagi keluarga prasejahtera.' }] }
];

export const SCHOOLS_SMP = [
  // Surabaya
  { id: 'smp_sby_1', name: 'SMPN 1 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 58, minRapor: 82, note: 'SMP negeri favorit di Surabaya.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi / Olimpiade', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 86, desc: 'Masuk lewat medali lomba atau rapor ≥ 86.' }] },
  { id: 'smp_sby_6', name: 'SMPN 6 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 45, minRapor: 72, note: 'SMP negeri favorit di Surabaya.', altTracks: [] },
  { id: 'smp_sby_mtsn1', name: 'MTsN 1 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'Madrasah tsanawiyah negeri di Surabaya.', altTracks: [] },
  { id: 'smp_sby_alhikmah', name: 'SMP Al Hikmah Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 12, minIntel: 48, minRapor: 72, note: 'SMP Islam unggulan di Surabaya.', altTracks: [{ id: 'beasiswa_prestasi', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 88, desc: 'Bebas SPP dengan medali atau rapor ≥ 88.' }] },
  { id: 'smp_sby_st_maria', name: 'SMP Santa Maria Surabaya', cities: ['surabaya'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP swasta bersejarah di Surabaya.', altTracks: [] },
  { id: 'smp_sby_petra1', name: 'SMP Kristen Petra 1 Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 12, minIntel: 50, minRapor: 74, note: 'SMP swasta unggulan di Surabaya.', altTracks: [] },

  // Jakarta
  { id: 'smp_jkt_1', name: 'SMPN 1 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 58, minRapor: 82, note: 'SMP negeri rujukan di Jakarta Pusat.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 86, desc: 'Masuk lewat medali atau rapor ≥ 86.' }] },
  { id: 'smp_jkt_19', name: 'SMPN 19 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri populer di Jakarta Selatan.', altTracks: [] },
  { id: 'smp_jkt_labschool', name: 'SMP Labschool Kebayoran', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 26000000, minAge: 12, minIntel: 52, minRapor: 76, note: 'SMP swasta favorit di Jakarta Selatan.', altTracks: [{ id: 'beasiswa_prestasi', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 90, desc: 'Bebas SPP dengan medali atau rapor ≥ 90.' }] },
  { id: 'smp_jkt_bpk1', name: 'SMPK 1 BPK Penabur Jakarta', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 24000000, minAge: 12, minIntel: 52, minRapor: 76, note: 'SMP swasta unggulan olimpiade di Jakarta.', altTracks: [] },

  // Bandung
  { id: 'smp_bdg_2', name: 'SMPN 2 Bandung', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 56, minRapor: 80, note: 'SMP negeri favorit di Bandung.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 85, desc: 'Masuk lewat medali atau rapor ≥ 85.' }] },
  { id: 'smp_bdg_5', name: 'SMPN 5 Bandung', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 52, minRapor: 76, note: 'SMP negeri unggulan di Bandung.', altTracks: [] },
  { id: 'smp_bdg_1', name: 'SMPN 1 Bandung', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri rujukan di Bandung.', altTracks: [] },
  { id: 'smp_bdg_aloysius', name: 'SMP Aloysius Bandung', cities: ['bandung'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 12, minIntel: 48, minRapor: 72, note: 'SMP swasta favorit di Bandung.', altTracks: [] },

  // Yogyakarta
  { id: 'smp_yg_1', name: 'SMPN 1 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 56, minRapor: 80, note: 'SMP negeri favorit di Yogyakarta.', altTracks: [] },
  { id: 'smp_yg_5', name: 'SMPN 5 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 52, minRapor: 76, note: 'SMP negeri unggulan di Yogyakarta.', altTracks: [] },
  { id: 'smp_yg_8', name: 'SMPN 8 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri unggulan di Yogyakarta.', altTracks: [] },
  { id: 'smp_yg_muh1', name: 'SMP Muhammadiyah 1 Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 12, minIntel: 42, minRapor: 68, note: 'SMP swasta favorit di Yogyakarta.', altTracks: [] },

  // Semarang
  { id: 'smp_smg_1', name: 'SMPN 1 Semarang', cities: ['semarang'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 55, minRapor: 78, note: 'SMP negeri favorit di Semarang.', altTracks: [] },
  { id: 'smp_smg_2', name: 'SMPN 2 Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 48, minRapor: 72, note: 'SMP negeri unggulan di Semarang.', altTracks: [] },
  { id: 'smp_smg_5', name: 'SMPN 5 Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri rujukan di Semarang.', altTracks: [] },
  { id: 'smp_smg_domsav', name: 'SMP Dominico Savio Semarang', cities: ['semarang'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 12, minIntel: 46, minRapor: 72, note: 'SMP swasta berprestasi di Semarang.', altTracks: [] },

  // Madiun
  { id: 'smp_mdn_1', name: 'SMPN 1 Madiun', cities: ['madiun'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 52, minRapor: 76, note: 'SMP negeri favorit di Kota Madiun.', altTracks: [] },
  { id: 'smp_mdn_2', name: 'SMPN 2 Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP negeri unggulan di Kota Madiun.', altTracks: [] },
  { id: 'smp_mdn_4', name: 'SMPN 4 Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri zonasi di Kota Madiun.', altTracks: [] },
  { id: 'smp_mdn_bernardus', name: 'SMP Katolik Santo Bernardus Madiun', cities: ['madiun'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 12, minIntel: 42, minRapor: 68, note: 'SMP swasta favorit di Kota Madiun.', altTracks: [] },
  { id: 'smp_mdn_muh1', name: 'SMP Muhammadiyah 1 Madiun', cities: ['madiun'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 6000000, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP swasta Islam di Kota Madiun.', altTracks: [] },

  // Denpasar
  { id: 'smp_dps_1', name: 'SMPN 1 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 54, minRapor: 78, note: 'SMP negeri favorit di Denpasar.', altTracks: [] },
  { id: 'smp_dps_3', name: 'SMPN 3 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP negeri unggulan di Denpasar.', altTracks: [] },
  { id: 'smp_dps_10', name: 'SMPN 10 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri rujukan di Denpasar.', altTracks: [] },
  { id: 'smp_dps_tamanrama', name: 'SMP Taman Rama Denpasar', cities: ['denpasar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP swasta bilingual di Denpasar.', altTracks: [] },
  { id: 'smp_dps_tunasdaud', name: 'SMP Tunas Daud Denpasar', cities: ['denpasar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP swasta unggulan di Denpasar.', altTracks: [] },

  // Medan
  { id: 'smp_md_1', name: 'SMPN 1 Medan', cities: ['medan'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 54, minRapor: 76, note: 'SMP negeri favorit di Medan.', altTracks: [] },
  { id: 'smp_md_3', name: 'SMPN 3 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri unggulan di Medan.', altTracks: [] },
  { id: 'smp_md_sutomo1', name: 'SMP Sutomo 1 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 16000000, minAge: 12, minIntel: 48, minRapor: 74, note: 'SMP swasta unggulan sains di Medan.', altTracks: [] },
  { id: 'smp_md_methodist2', name: 'SMP Methodist 2 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 12, minIntel: 46, minRapor: 72, note: 'SMP swasta favorit di Medan.', altTracks: [] },
  { id: 'smp_md_stthomas1', name: 'SMP Santo Thomas 1 Medan', cities: ['medan'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 12, minIntel: 42, minRapor: 68, note: 'SMP swasta unggulan di Medan.', altTracks: [] },

  // Makassar
  { id: 'smp_mks_6', name: 'SMPN 6 Makassar', cities: ['makassar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 54, minRapor: 78, note: 'SMP negeri favorit di Makassar.', altTracks: [] },
  { id: 'smp_mks_5', name: 'SMPN 5 Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP negeri unggulan di Makassar.', altTracks: [] },
  { id: 'smp_mks_1', name: 'SMPN 1 Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri rujukan di Makassar.', altTracks: [] },
  { id: 'smp_mks_athirah', name: 'SMP Islam Athirah Makassar', cities: ['makassar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 12, minIntel: 45, minRapor: 70, note: 'SMP Islam unggulan di Makassar.', altTracks: [] },
  { id: 'smp_mks_telkom', name: 'SMP Telkom Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 13000000, minAge: 12, minIntel: 42, minRapor: 68, note: 'SMP swasta teknologi di Makassar.', altTracks: [] },
  { id: 'smp_mks_zion', name: 'SMP Zion Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP swasta favorit di Makassar.', altTracks: [] },

  // Desa Sumberrejo
  { id: 'smp_srj_1', name: 'SMPN 1 Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri utama di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'smp_srj_2', name: 'SMPN 2 Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'smp_srj_3', name: 'SMPN 3 Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'smp_srj_mtsmuh3', name: 'MTs Muhammadiyah 3 Sumberrejo', cities: ['desa_jatim'], group: 'swasta', tier: 3, jenis: 'pesantren', akreditasi: 'A', biaya: 2500000, minAge: 12, minIntel: 0, minRapor: 0, note: 'MTs swasta di Sumberrejo.', altTracks: [{ id: 'beasiswa_santri', label: 'Daftar Beasiswa Santri', kind: 'beasiswa', freeTuition: true, reqRapor: 80, desc: 'Bebas SPP untuk rapor ≥ 80.' }] },

  // Desa Kalibening
  { id: 'smp_klb_1', name: 'SMPN 1 Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri utama di Kecamatan Kalibening.', altTracks: [] },
  { id: 'smp_klb_2', name: 'SMPN 2 Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri di Kecamatan Kalibening.', altTracks: [] },
  { id: 'smp_klb_3', name: 'SMPN 3 Kalibening', cities: ['desa_jateng'], group: 'negeri', tier: 3, jenis: 'negeri', akreditasi: 'B', biaya: 0, minAge: 12, minIntel: 0, minRapor: 0, note: 'SMP negeri di Kecamatan Kalibening.', altTracks: [] },
  { id: 'smp_klb_mtsmuh1', name: 'MTs Muhammadiyah 1 Kalibening', cities: ['desa_jateng'], group: 'swasta', tier: 3, jenis: 'pesantren', akreditasi: 'B', biaya: 2200000, minAge: 12, minIntel: 0, minRapor: 0, note: 'MTs swasta di Kalibening.', altTracks: [{ id: 'beasiswa_santri', label: 'Daftar Beasiswa Santri', kind: 'beasiswa', freeTuition: true, reqRapor: 80, desc: 'Bebas SPP untuk rapor ≥ 80.' }] }
];

export const SCHOOLS_SMA = [
  // Surabaya
  { id: 'sma_sby_2', name: 'SMAN 2 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 45, note: 'SMA negeri favorit Surabaya.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 85, desc: 'Jalur prestasi medali atau rapor ≥ 85.' }] },
  { id: 'sma_sby_5', name: 'SMAN 5 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 65, minRapor: 84, kuotaEligible: 55, note: 'SMA negeri papan atas Surabaya.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 88, desc: 'Jalur prestasi medali atau rapor ≥ 88.' }] },
  { id: 'sma_sby_15', name: 'SMAN 15 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 35, note: 'SMA negeri unggulan Surabaya.', altTracks: [] },
  { id: 'smk_sby_1', name: 'SMKN 1 Surabaya', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 25, note: 'SMK negeri favorit siap kerja di Surabaya.', altTracks: [] },
  { id: 'sma_sby_stlouis1', name: 'SMAK St. Louis 1 Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 15, minIntel: 62, minRapor: 80, kuotaEligible: 58, note: 'SMA swasta unggulan nasional di Surabaya.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 90, desc: 'Bebas SPP dengan medali atau rapor ≥ 90.' }] },
  { id: 'sma_sby_petra1', name: 'SMA Kristen Petra 1 Surabaya', cities: ['surabaya'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 15, minIntel: 58, minRapor: 78, kuotaEligible: 52, note: 'SMA swasta unggulan di Surabaya.', altTracks: [] },
  { id: 'sma_sby_smamda', name: 'SMA Muhammadiyah 2 Surabaya', cities: ['surabaya'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 15, minIntel: 48, minRapor: 70, kuotaEligible: 35, note: 'SMA swasta favorit di Surabaya.', altTracks: [] },

  // Jakarta
  { id: 'sma_jkt_8', name: 'SMAN 8 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 70, minRapor: 86, kuotaEligible: 65, note: 'SMA negeri papan atas DKI Jakarta.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 90, desc: 'Jalur prestasi medali atau rapor ≥ 90.' }] },
  { id: 'sma_jkt_68', name: 'SMAN 68 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 64, minRapor: 82, kuotaEligible: 52, note: 'SMA negeri unggulan Jakarta Pusat.', altTracks: [] },
  { id: 'sma_jkt_28', name: 'SMAN 28 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 42, note: 'SMA negeri unggulan Jakarta Selatan.', altTracks: [] },
  { id: 'smk_jkt_1', name: 'SMKN 1 Jakarta', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 28, note: 'SMK negeri teknologi di Jakarta Pusat.', altTracks: [] },
  { id: 'sma_jkt_kanisius', name: 'SMA Kanisius Jakarta', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 26000000, minAge: 15, minIntel: 66, minRapor: 82, kuotaEligible: 62, note: 'SMA swasta legendaris di Jakarta Pusat.', altTracks: [{ id: 'beasiswa_yayasan', label: 'Daftar Beasiswa Yayasan', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 90, desc: 'Bebas SPP dengan medali atau rapor ≥ 90.' }] },
  { id: 'sma_jkt_labschool', name: 'SMA Labschool Kebayoran', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 28000000, minAge: 15, minIntel: 60, minRapor: 78, kuotaEligible: 55, note: 'SMA swasta favorit Jakarta Selatan.', altTracks: [] },

  // Bandung
  { id: 'sma_bdg_3', name: 'SMAN 3 Bandung', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 66, minRapor: 84, kuotaEligible: 60, note: 'SMA negeri favorit Kota Bandung.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 88, desc: 'Jalur prestasi medali atau rapor ≥ 88.' }] },
  { id: 'sma_bdg_5', name: 'SMAN 5 Bandung', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 62, minRapor: 80, kuotaEligible: 50, note: 'SMA negeri unggulan Kota Bandung.', altTracks: [] },
  { id: 'sma_bdg_2', name: 'SMAN 2 Bandung', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 40, note: 'SMA negeri rujukan Kota Bandung.', altTracks: [] },
  { id: 'smk_bdg_1', name: 'SMKN 1 Bandung', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 25, note: 'SMK negeri favorit di Bandung.', altTracks: [] },
  { id: 'sma_bdg_penabur1', name: 'SMA BPK 1 Penabur Bandung', cities: ['bandung'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 22000000, minAge: 15, minIntel: 62, minRapor: 80, kuotaEligible: 58, note: 'SMA swasta unggulan sains di Bandung.', altTracks: [] },
  { id: 'sma_bdg_aloysius1', name: 'SMA Aloysius 1 Bandung', cities: ['bandung'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 15, minIntel: 56, minRapor: 76, kuotaEligible: 48, note: 'SMA swasta favorit di Bandung.', altTracks: [] },

  // Yogyakarta
  { id: 'sma_yg_3', name: 'SMAN 3 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 66, minRapor: 84, kuotaEligible: 58, note: 'SMA negeri unggulan di Yogyakarta.', altTracks: [] },
  { id: 'sma_yg_1', name: 'SMAN 1 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 64, minRapor: 82, kuotaEligible: 55, note: 'SMA negeri favorit di Yogyakarta.', altTracks: [] },
  { id: 'sma_yg_8', name: 'SMAN 8 Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 42, note: 'SMA negeri rujukan di Yogyakarta.', altTracks: [] },
  { id: 'smk_yg_2depok', name: 'SMKN 2 Depok Sleman', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 28, note: 'SMK negeri favorit di DIY.', altTracks: [] },
  { id: 'sma_yg_debritto', name: 'SMA Kolese De Britto Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 15, minIntel: 56, minRapor: 76, kuotaEligible: 48, note: 'SMA swasta berkarakter di Yogyakarta.', altTracks: [] },
  { id: 'sma_yg_stmaria', name: 'SMA Santa Maria Yogyakarta', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 11000000, minAge: 15, minIntel: 48, minRapor: 70, kuotaEligible: 36, note: 'SMA swasta unggulan di Yogyakarta.', altTracks: [] },

  // Semarang
  { id: 'sma_smg_3', name: 'SMAN 3 Semarang', cities: ['semarang'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 64, minRapor: 82, kuotaEligible: 55, note: 'SMA negeri favorit di Semarang.', altTracks: [] },
  { id: 'sma_smg_1', name: 'SMAN 1 Semarang', cities: ['semarang'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 58, minRapor: 78, kuotaEligible: 48, note: 'SMA negeri unggulan di Semarang.', altTracks: [] },
  { id: 'sma_smg_5', name: 'SMAN 5 Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 36, note: 'SMA negeri rujukan di Semarang.', altTracks: [] },
  { id: 'smk_smg_7', name: 'SMKN 7 Semarang', cities: ['semarang'], group: 'negeri', tier: 1, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 48, minRapor: 72, kuotaEligible: 30, note: 'SMK negeri favorit teknik di Semarang.', altTracks: [] },
  { id: 'sma_smg_loyola', name: 'SMAS Kolese Loyola Semarang', cities: ['semarang'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 55, note: 'SMA swasta unggulan di Semarang.', altTracks: [] },
  { id: 'sma_smg_sedes', name: 'SMA Sedes Sapientiae Semarang', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 15, minIntel: 48, minRapor: 70, kuotaEligible: 38, note: 'SMA swasta favorit di Semarang.', altTracks: [] },

  // Madiun
  { id: 'sma_mdn_1', name: 'SMAN 1 Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 56, minRapor: 78, kuotaEligible: 42, note: 'SMA negeri favorit Kota Madiun.', altTracks: [] },
  { id: 'sma_mdn_2', name: 'SMAN 2 Madiun', cities: ['madiun'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 50, note: 'SMA negeri unggulan Kota Madiun.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 84, desc: 'Jalur prestasi medali atau rapor ≥ 84.' }] },
  { id: 'sma_mdn_5', name: 'SMAN 5 Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 30, note: 'SMA negeri zonasi Kota Madiun.', altTracks: [] },
  { id: 'smk_mdn_1', name: 'SMKN 1 Madiun', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 22, note: 'SMK negeri favorit Kota Madiun.', altTracks: [] },
  { id: 'smk_mdn_2', name: 'SMKN 2 Madiun', cities: ['madiun'], group: 'negeri', tier: 3, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'SMK negeri kejuruan Kota Madiun.', altTracks: [] },
  { id: 'sma_mdn_bernardus', name: 'SMAK Santo Bernardus Madiun', cities: ['madiun'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 11000000, minAge: 15, minIntel: 45, minRapor: 70, kuotaEligible: 36, note: 'SMA swasta unggulan di Kota Madiun.', altTracks: [] },
  { id: 'smk_mdn_yadika', name: 'SMKS Yadika Madiun', cities: ['madiun'], group: 'swasta', tier: 3, jenis: 'smk', akreditasi: 'B', biaya: 5500000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 18, note: 'SMK swasta siap kerja di Kota Madiun.', altTracks: [] },

  // Denpasar
  { id: 'sma_dps_1', name: 'SMAN 1 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 50, note: 'SMA negeri favorit di Denpasar.', altTracks: [] },
  { id: 'sma_dps_3', name: 'SMAN 3 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 52, minRapor: 74, kuotaEligible: 42, note: 'SMA negeri unggulan di Denpasar.', altTracks: [] },
  { id: 'sma_dps_4', name: 'SMAN 4 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 38, note: 'SMA negeri rujukan di Denpasar.', altTracks: [] },
  { id: 'smk_dps_1', name: 'SMKN 1 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 25, note: 'SMK negeri teknologi di Denpasar.', altTracks: [] },
  { id: 'smk_dps_2', name: 'SMKN 2 Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 22, note: 'SMK negeri bisnis di Denpasar.', altTracks: [] },
  { id: 'sma_dps_saraswati1', name: 'SMA Saraswati 1 Denpasar', cities: ['denpasar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 15, minIntel: 42, minRapor: 68, kuotaEligible: 32, note: 'SMA swasta favorit di Denpasar.', altTracks: [] },
  { id: 'sma_dps_tamanrama', name: 'SMA Taman Rama Denpasar', cities: ['denpasar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 15, minIntel: 52, minRapor: 74, kuotaEligible: 45, note: 'SMA swasta bilingual di Denpasar.', altTracks: [] },
  { id: 'smk_dps_baliglobal', name: 'SMK TI Bali Global Denpasar', cities: ['denpasar'], group: 'swasta', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 9500000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 24, note: 'SMK swasta teknologi informasi di Denpasar.', altTracks: [] },

  // Medan
  { id: 'sma_md_1', name: 'SMAN 1 Medan', cities: ['medan'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 48, note: 'SMA negeri favorit di Medan.', altTracks: [] },
  { id: 'sma_md_3', name: 'SMAN 3 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 52, minRapor: 74, kuotaEligible: 40, note: 'SMA negeri unggulan di Medan.', altTracks: [] },
  { id: 'sma_md_2', name: 'SMAN 2 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 35, note: 'SMA negeri rujukan di Medan.', altTracks: [] },
  { id: 'smk_md_1', name: 'SMKN 1 Medan', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 22, note: 'SMK negeri favorit di Medan.', altTracks: [] },
  { id: 'sma_md_sutomo1', name: 'SMA Sutomo 1 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 15, minIntel: 60, minRapor: 80, kuotaEligible: 55, note: 'SMA swasta unggulan sains di Medan.', altTracks: [] },
  { id: 'sma_md_methodist2', name: 'SMA Methodist 2 Medan', cities: ['medan'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 16000000, minAge: 15, minIntel: 56, minRapor: 76, kuotaEligible: 48, note: 'SMA swasta favorit di Medan.', altTracks: [] },
  { id: 'sma_md_stthomas1', name: 'SMA Santo Thomas 1 Medan', cities: ['medan'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 15, minIntel: 48, minRapor: 70, kuotaEligible: 38, note: 'SMA swasta unggulan di Medan.', altTracks: [] },

  // Makassar
  { id: 'sma_mks_1', name: 'SMAN 1 Makassar', cities: ['makassar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 58, minRapor: 78, kuotaEligible: 46, note: 'SMA negeri favorit di Makassar.', altTracks: [] },
  { id: 'sma_mks_2', name: 'SMAN 2 Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 36, note: 'SMA negeri unggulan di Makassar.', altTracks: [] },
  { id: 'sma_mks_17', name: 'SMAN 17 Makassar', cities: ['makassar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 64, minRapor: 82, kuotaEligible: 55, note: 'SMA negeri unggulan sains di Makassar.', altTracks: [] },
  { id: 'smk_mks_1', name: 'SMKN 1 Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 22, note: 'SMK negeri favorit di Makassar.', altTracks: [] },
  { id: 'smk_mks_2', name: 'SMKN 2 Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'SMK negeri teknologi di Makassar.', altTracks: [] },
  { id: 'sma_mks_athirah', name: 'SMA Islam Athirah Makassar', cities: ['makassar'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 19000000, minAge: 15, minIntel: 54, minRapor: 74, kuotaEligible: 46, note: 'SMA Islam unggulan di Makassar.', altTracks: [] },
  { id: 'sma_mks_zion', name: 'SMA Zion Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 15, minIntel: 48, minRapor: 70, kuotaEligible: 36, note: 'SMA swasta favorit di Makassar.', altTracks: [] },
  { id: 'sma_mks_rajawali', name: 'SMA Katolik Rajawali Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 13000000, minAge: 15, minIntel: 46, minRapor: 70, kuotaEligible: 36, note: 'SMA swasta unggulan di Makassar.', altTracks: [] },
  { id: 'smk_mks_telkom', name: 'SMK Telkom Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'smk', akreditasi: 'A', biaya: 12000000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 28, note: 'SMK swasta telekomunikasi di Makassar.', altTracks: [] },

  // Desa Sumberrejo
  { id: 'sma_srj_1', name: 'SMAN 1 Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 30, note: 'SMA negeri di Kecamatan Sumberrejo.', altTracks: [] },
  { id: 'smk_srj_1', name: 'SMKN Sumberrejo', cities: ['desa_jatim'], group: 'negeri', tier: 3, jenis: 'smk', akreditasi: 'A', biaya: 0, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'SMK negeri sekitar batas Sumberrejo–Balen.', altTracks: [] },
  { id: 'ma_srj_muh1', name: 'MA Muhammadiyah 1 Sumberrejo', cities: ['desa_jatim'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'A', biaya: 3000000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'Madrasah aliyah swasta di Sumberrejo.', altTracks: [] },

  // Desa Kalibening (TIDAK ADA SMAN/SMKN di dalam kecamatan -> hanya Swasta + Luar Negeri)
  { id: 'sma_klb_muh4', name: 'SMAS Muhammadiyah 4 Banjarnegara', cities: ['desa_jateng'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 3200000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'SMA swasta rujukan terdekat kawasan Kalibening.', altTracks: [] },
  { id: 'smk_klb_maarif', name: "SMK Ma'arif NU 01 Al Mubarok", cities: ['desa_jateng'], group: 'swasta', tier: 3, jenis: 'smk', akreditasi: 'B', biaya: 3400000, minAge: 15, minIntel: 0, minRapor: 0, kuotaEligible: 20, note: 'SMK swasta rujukan di Kalibening.', altTracks: [] },

  // Luar Negeri (semua kota)
  { id: 'sma_sg_raffles', name: 'Raffles Institution (Singapura)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A', isAbroad: true, country: 'Singapura', abroadCity: 'Singapura', langReq: { inggris: 55 }, livingCostYearly: 135000000, biaya: 140000000, minAge: 15, minIntel: 80, minRapor: 88, kuotaEligible: 85, note: 'Sekolah menengah papan atas di Singapura.', altTracks: [{ id: 'beasiswa_asean', label: 'Daftar ASEAN Scholarship (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, livingAllowanceRatio: 0.7, reqMedalOrRapor: 92, desc: 'Beasiswa penuh untuk peraih medali atau rapor ≥ 92 (tanpa ikatan pulang).' }] },
  { id: 'sma_sg_hwachong', name: 'Hwa Chong Institution (Singapura)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A', isAbroad: true, country: 'Singapura', abroadCity: 'Singapura', langReq: { inggris: 52 }, livingCostYearly: 135000000, biaya: 135000000, minAge: 15, minIntel: 76, minRapor: 86, kuotaEligible: 82, note: 'Sekolah menengah unggulan di Singapura.', altTracks: [{ id: 'beasiswa_asean', label: 'Daftar ASEAN Scholarship (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, livingAllowanceRatio: 0.7, reqMedalOrRapor: 91, desc: 'Beasiswa penuh untuk peraih medali atau rapor ≥ 91 (tanpa ikatan pulang).' }] }
];

export const UNIVERSITIES = [
  // Surabaya
  { id: 'pt_its', name: 'ITS (Institut Teknologi Sepuluh Nopember)', cities: ['surabaya', 'desa_jatim'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 11500000, minAge: 18, minIntel: 76, minRapor: 85, note: 'PTN teknik dan sains unggulan di Surabaya.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah (Gratis UKT)', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 82, desc: 'Bebas UKT untuk keluarga prasejahtera.' }, { id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi / Olimpiade', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 90, desc: 'Lolos lewat medali atau rapor ≥ 90.' }] },
  { id: 'pt_unair', name: 'Universitas Airlangga (Unair)', cities: ['surabaya', 'desa_jatim'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 11000000, minAge: 18, minIntel: 74, minRapor: 84, note: 'PTN papan atas di Surabaya.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah (Gratis UKT)', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 80, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_unesa', name: 'Universitas Negeri Surabaya (Unesa)', cities: ['surabaya', 'desa_jatim'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6500000, minAge: 18, minIntel: 56, minRapor: 74, note: 'PTN pendidikan dan olahraga di Surabaya.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 74, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_upnjatim', name: 'UPN Veteran Jawa Timur', cities: ['surabaya'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6000000, minAge: 18, minIntel: 52, minRapor: 70, note: 'PTN bela negara di Surabaya.', altTracks: [] },
  { id: 'pt_ubaya', name: 'Universitas Surabaya (Ubaya)', cities: ['surabaya'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 18000000, minAge: 18, minIntel: 45, minRapor: 66, note: 'PTS unggulan di Surabaya.', altTracks: [{ id: 'beasiswa_pts', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 86, desc: 'Bebas biaya dengan medali atau rapor ≥ 86.' }] },
  { id: 'pt_ukpetra', name: 'Universitas Kristen Petra Surabaya', cities: ['surabaya'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 21000000, minAge: 18, minIntel: 48, minRapor: 68, note: 'PTS arsitektur, teknik, dan bisnis di Surabaya.', altTracks: [] },
  { id: 'pt_umsby', name: 'Universitas Muhammadiyah Surabaya', cities: ['surabaya'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'A', biaya: 11000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS Islam di Surabaya.', altTracks: [] },

  // Jakarta
  { id: 'pt_ui', name: 'Universitas Indonesia (UI)', cities: ['jakarta'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 11000000, minAge: 18, minIntel: 76, minRapor: 86, note: 'PTN papan atas nasional.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah (Gratis UKT)', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 82, desc: 'Bebas UKT untuk keluarga prasejahtera.' }, { id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi / Olimpiade', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 90, desc: 'Lolos lewat medali atau rapor ≥ 90.' }] },
  { id: 'pt_unj', name: 'Universitas Negeri Jakarta (UNJ)', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6800000, minAge: 18, minIntel: 56, minRapor: 74, note: 'PTN pendidikan dan sains di Jakarta.', altTracks: [] },
  { id: 'pt_upnjkt', name: 'UPN Veteran Jakarta', cities: ['jakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6500000, minAge: 18, minIntel: 54, minRapor: 72, note: 'PTN unggulan di Jakarta Selatan.', altTracks: [] },
  { id: 'pt_binus', name: 'Binus University', cities: ['jakarta'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 26000000, minAge: 18, minIntel: 50, minRapor: 70, note: 'PTS unggulan teknologi dan bisnis.', altTracks: [{ id: 'beasiswa_pts', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 88, desc: 'Bebas biaya kuliah dengan medali atau rapor ≥ 88.' }] },
  { id: 'pt_trisakti', name: 'Universitas Trisakti', cities: ['jakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 18, minIntel: 42, minRapor: 64, note: 'PTS terkemuka di Jakarta Barat.', altTracks: [] },
  { id: 'pt_uaj', name: 'Unika Atma Jaya Jakarta', cities: ['jakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 21000000, minAge: 18, minIntel: 45, minRapor: 66, note: 'PTS unggulan kedokteran dan ekonomi di Jakarta.', altTracks: [] },

  // Bandung
  { id: 'pt_itb', name: 'Institut Teknologi Bandung (ITB)', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 12500000, minAge: 18, minIntel: 78, minRapor: 87, note: 'PTN teknik, sains, dan desain terkemuka.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah (Gratis UKT)', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 83, desc: 'Bebas UKT untuk keluarga prasejahtera.' }, { id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi / Olimpiade', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 90, desc: 'Lolos lewat medali atau rapor ≥ 90.' }] },
  { id: 'pt_unpad', name: 'Universitas Padjadjaran (Unpad)', cities: ['bandung'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 10000000, minAge: 18, minIntel: 70, minRapor: 82, note: 'PTN unggulan di Bandung/Jatinangor.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 78, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_upi', name: 'Universitas Pendidikan Indonesia (UPI)', cities: ['bandung'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6800000, minAge: 18, minIntel: 56, minRapor: 74, note: 'PTN pendidikan unggulan di Bandung.', altTracks: [] },
  { id: 'pt_telkom', name: 'Telkom University', cities: ['bandung'], group: 'swasta', tier: 1, jenis: 'swasta', akreditasi: 'A', biaya: 20000000, minAge: 18, minIntel: 48, minRapor: 68, note: 'PTS teknologi dan komunikasi di Bandung.', altTracks: [{ id: 'beasiswa_pts', label: 'Daftar Beasiswa Prestasi', kind: 'beasiswa', freeTuition: true, reqMedalOrRapor: 88, desc: 'Bebas biaya kuliah dengan medali atau rapor ≥ 88.' }] },
  { id: 'pt_unpar', name: 'Universitas Katolik Parahyangan (Unpar)', cities: ['bandung'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 21000000, minAge: 18, minIntel: 46, minRapor: 68, note: 'PTS favorit di Bandung.', altTracks: [] },
  { id: 'pt_maranatha', name: 'Universitas Kristen Maranatha', cities: ['bandung'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 19000000, minAge: 18, minIntel: 40, minRapor: 62, note: 'PTS kedokteran dan teknik di Bandung.', altTracks: [] },

  // Yogyakarta
  { id: 'pt_ugm', name: 'Universitas Gadjah Mada (UGM)', cities: ['yogyakarta', 'desa_jateng'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 10500000, minAge: 18, minIntel: 76, minRapor: 85, note: 'PTN kerakyatan bereputasi tinggi di Yogyakarta.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah (Gratis UKT)', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 82, desc: 'Bebas UKT untuk keluarga prasejahtera.' }, { id: 'jalur_prestasi', label: 'Daftar Jalur Prestasi / Olimpiade', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 89, desc: 'Lolos lewat medali atau rapor ≥ 89.' }] },
  { id: 'pt_uny', name: 'Universitas Negeri Yogyakarta (UNY)', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6200000, minAge: 18, minIntel: 56, minRapor: 74, note: 'PTN pendidikan terkemuka di Yogyakarta.', altTracks: [] },
  { id: 'pt_uinsuka', name: 'UIN Sunan Kalijaga Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 5000000, minAge: 18, minIntel: 50, minRapor: 70, note: 'PTKIN unggulan di Yogyakarta.', altTracks: [] },
  { id: 'pt_upnyg', name: 'UPN Veteran Yogyakarta', cities: ['yogyakarta'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6400000, minAge: 18, minIntel: 56, minRapor: 74, note: 'PTN favorit teknik dan geologi di Yogyakarta.', altTracks: [] },
  { id: 'pt_uii', name: 'Universitas Islam Indonesia (UII)', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 15000000, minAge: 18, minIntel: 45, minRapor: 66, note: 'PTS tertua unggulan di Yogyakarta.', altTracks: [] },
  { id: 'pt_umy', name: 'Universitas Muhammadiyah Yogyakarta (UMY)', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 18, minIntel: 42, minRapor: 64, note: 'PTS terkemuka di Yogyakarta.', altTracks: [] },
  { id: 'pt_uajy', name: 'Universitas Atma Jaya Yogyakarta (UAJY)', cities: ['yogyakarta'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 15000000, minAge: 18, minIntel: 42, minRapor: 64, note: 'PTS favorit di Yogyakarta.', altTracks: [] },

  // Semarang
  { id: 'pt_undip', name: 'Universitas Diponegoro (Undip)', cities: ['semarang', 'desa_jateng'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 8500000, minAge: 18, minIntel: 68, minRapor: 80, note: 'PTN unggulan Jawa Tengah di Semarang.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 78, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_unnes', name: 'Universitas Negeri Semarang (Unnes)', cities: ['semarang', 'desa_jateng'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 6000000, minAge: 18, minIntel: 52, minRapor: 72, note: 'PTN konservasi dan pendidikan di Semarang.', altTracks: [] },
  { id: 'pt_walisongo', name: 'UIN Walisongo Semarang', cities: ['semarang'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 4800000, minAge: 18, minIntel: 46, minRapor: 68, note: 'PTKIN unggulan di Semarang.', altTracks: [] },
  { id: 'pt_unika_smg', name: 'Unika Soegijapranata Semarang', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 14000000, minAge: 18, minIntel: 40, minRapor: 64, note: 'PTS favorit di Semarang.', altTracks: [] },
  { id: 'pt_udinus', name: 'Universitas Dian Nuswantoro (Udinus)', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 13000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS teknologi dan komputer di Semarang.', altTracks: [] },
  { id: 'pt_unissula', name: 'Universitas Islam Sultan Agung (Unissula)', cities: ['semarang'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 12000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS Islam di Semarang.', altTracks: [] },

  // Madiun
  { id: 'pt_pnm', name: 'Politeknik Negeri Madiun (PNM)', cities: ['madiun'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'B', biaya: 5000000, minAge: 18, minIntel: 44, minRapor: 68, note: 'Perguruan tinggi vokasi negeri di Madiun.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 70, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_unipma', name: 'Universitas PGRI Madiun (UNIPMA)', cities: ['madiun'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 7000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS terbesar di Kota Madiun.', altTracks: [] },
  { id: 'pt_ukwm_mdn', name: 'Unika Widya Mandala Kampus Madiun', cities: ['madiun'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 8500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'Kampus cabang UKWM di Madiun.', altTracks: [] },
  { id: 'pt_unmer_mdn', name: 'Universitas Merdeka Madiun', cities: ['madiun'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 6500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS lokal di Kota Madiun.', altTracks: [] },

  // Denpasar
  { id: 'pt_unud', name: 'Universitas Udayana (Unud)', cities: ['denpasar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 7500000, minAge: 18, minIntel: 60, minRapor: 78, note: 'PTN utama di Bali.', altTracks: [] },
  { id: 'pt_isi_dps', name: 'ISI Denpasar', cities: ['denpasar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 5200000, minAge: 18, minIntel: 42, minRapor: 66, note: 'PTN seni dan budaya di Denpasar.', altTracks: [] },
  { id: 'pt_unmas', name: 'Universitas Mahasaraswati Denpasar', cities: ['denpasar'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 10000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS favorit di Denpasar.', altTracks: [] },
  { id: 'pt_warmadewa', name: 'Universitas Warmadewa Denpasar', cities: ['denpasar'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 11000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS unggulan di Denpasar.', altTracks: [] },

  // Medan
  { id: 'pt_usu', name: 'Universitas Sumatera Utara (USU)', cities: ['medan'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 7500000, minAge: 18, minIntel: 60, minRapor: 78, note: 'PTN utama di Sumatera Utara.', altTracks: [] },
  { id: 'pt_unimed', name: 'Universitas Negeri Medan (Unimed)', cities: ['medan'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 5500000, minAge: 18, minIntel: 48, minRapor: 70, note: 'PTN pendidikan di Medan.', altTracks: [] },
  { id: 'pt_umsu', name: 'Universitas Muhammadiyah Sumatera Utara (UMSU)', cities: ['medan'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 9500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS unggulan di Medan.', altTracks: [] },
  { id: 'pt_umi_mdn', name: 'Universitas Methodist Indonesia (UMI) Medan', cities: ['medan'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 10500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS kedokteran dan ekonomi di Medan.', altTracks: [] },
  { id: 'pt_nommensen', name: 'Universitas HKBP Nommensen Medan', cities: ['medan'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 9000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS bersejarah di Medan.', altTracks: [] },

  // Makassar
  { id: 'pt_unhas', name: 'Universitas Hasanuddin (Unhas)', cities: ['makassar'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 7500000, minAge: 18, minIntel: 64, minRapor: 80, note: 'PTN papan atas kawasan timur Indonesia.', altTracks: [] },
  { id: 'pt_unm', name: 'Universitas Negeri Makassar (UNM)', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 5500000, minAge: 18, minIntel: 48, minRapor: 70, note: 'PTN pendidikan unggulan di Makassar.', altTracks: [] },
  { id: 'pt_uin_mks', name: 'UIN Alauddin Makassar', cities: ['makassar'], group: 'negeri', tier: 2, jenis: 'negeri', akreditasi: 'A', biaya: 4800000, minAge: 18, minIntel: 44, minRapor: 66, note: 'PTKIN unggulan di Makassar.', altTracks: [] },
  { id: 'pt_umi_mks', name: 'Universitas Muslim Indonesia (UMI) Makassar', cities: ['makassar'], group: 'swasta', tier: 2, jenis: 'swasta', akreditasi: 'A', biaya: 10000000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS besar di Makassar.', altTracks: [] },
  { id: 'pt_bosowa', name: 'Universitas Bosowa Makassar', cities: ['makassar'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 9500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS favorit di Makassar.', altTracks: [] },
  { id: 'pt_uajm', name: 'Universitas Atma Jaya Makassar', cities: ['makassar'], group: 'swasta', tier: 3, jenis: 'swasta', akreditasi: 'B', biaya: 10500000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTS berprestasi di Makassar.', altTracks: [] },

  // PT Regional tambahan untuk Desa Sumberrejo & Umum (UT tersedia di semua kota!)
  { id: 'pt_ub', name: 'Universitas Brawijaya (UB)', cities: ['desa_jatim'], group: 'negeri', tier: 1, jenis: 'negeri', akreditasi: 'A', biaya: 7500000, minAge: 18, minIntel: 64, minRapor: 78, note: 'PTN unggulan Jawa Timur.', altTracks: [{ id: 'kip_kuliah', label: 'Daftar KIP-Kuliah', kind: 'beasiswa', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah'], reqRapor: 76, desc: 'Bebas UKT untuk keluarga prasejahtera.' }] },
  { id: 'pt_ut', name: 'Universitas Terbuka (UT)', cities: ['all'], group: 'negeri', tier: 4, jenis: 'ut', akreditasi: 'A', biaya: 2600000, minAge: 18, minIntel: 0, minRapor: 0, note: 'PTN jarak jauh fleksibel dan hemat biaya.', altTracks: [] },

  // Ikatan Dinas (Nasional — semua kota; prodi asli sesuai institusi, tanpa Kedokteran/umum)
  { id: 'kd_stan', name: 'PKN STAN (Kemenkeu)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 21, minIntel: 76, minRapor: 84, allowedMajors: ['stan_akuntansi', 'stan_keuangan'], note: 'Gratis biaya kuliah · Maks 21 th.', altTracks: [{ id: 'jalur_prestasi', label: 'Daftar Jalur Pembibitan / Prestasi', kind: 'prestasi', waiveAcademic: true, reqMedalOrRapor: 88, desc: 'Medali atau rapor ≥ 88.' }] },
  { id: 'kd_ipdn', name: 'IPDN (Kemendagri)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 21, minIntel: 70, minRapor: 80, allowedMajors: ['ipdn_pemerintahan', 'administrasi'], note: 'Berasrama gratis · Maks 21 th.', altTracks: [] },
  { id: 'kd_stis', name: 'Politeknik Statistika STIS (BPS)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 78, minRapor: 85, allowedMajors: ['stis_statistika', 'informatika'], note: 'Statistika & komputasi gratis · Maks 22 th.', altTracks: [] },
  { id: 'kd_stin', name: 'STIN (BIN)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 21, minIntel: 74, minRapor: 82, allowedMajors: ['stin_intelijen', 'ssn_siber'], note: 'Sekolah kedinasan intelijen gratis.', altTracks: [] },
  { id: 'kd_stmkg', name: 'STMKG (BMKG)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 23, minIntel: 72, minRapor: 80, allowedMajors: ['stmkg_mkg'], note: 'Meteorologi, klimatologi, geofisika.', altTracks: [] },
  { id: 'kd_poltekssn', name: 'Politeknik Siber dan Sandi Negara (BSSN)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 21, minIntel: 74, minRapor: 82, allowedMajors: ['ssn_siber', 'informatika'], note: 'Keamanan siber & kriptografi gratis.', altTracks: [] },
  { id: 'kd_poltekimipas', name: 'Poltekimipas (Imigrasi & Pemasyarakatan)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 68, minRapor: 78, allowedMajors: ['imigrasi_hukum', 'administrasi'], note: 'Sekolah kedinasan imigrasi & pemasyarakatan.', altTracks: [] },
  { id: 'kd_pengayoman', name: 'Politeknik Pengayoman Indonesia', cities: ['all'], group: 'ikatan_dinas', tier: 2, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 68, minRapor: 78, allowedMajors: ['imigrasi_hukum', 'hukum'], note: 'Kedinasan hukum & pengayoman.', altTracks: [] },
  { id: 'kd_stip', name: 'STIP Jakarta (Kemenhub)', cities: ['all'], group: 'ikatan_dinas', tier: 2, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 23, minIntel: 66, minRapor: 76, allowedMajors: ['pelayaran_nautika'], note: 'Sekolah tinggi ilmu pelayaran.', altTracks: [] },
  { id: 'kd_ppicurug', name: 'PPI Curug (Kemenhub)', cities: ['all'], group: 'ikatan_dinas', tier: 2, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 23, minIntel: 68, minRapor: 78, allowedMajors: ['penerbangan_atc'], note: 'Politeknik penerbangan Indonesia.', altTracks: [] },
  { id: 'kd_akmil', name: 'Akademi Militer (Akmil)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 68, minRapor: 78, allowedMajors: ['pertahanan_darat'], note: 'Pendidikan perwira TNI AD.', altTracks: [] },
  { id: 'kd_aal', name: 'Akademi Angkatan Laut (AAL)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 68, minRapor: 78, allowedMajors: ['pertahanan_laut'], note: 'Pendidikan perwira TNI AL.', altTracks: [] },
  { id: 'kd_aau', name: 'Akademi Angkatan Udara (AAU)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 22, minIntel: 70, minRapor: 80, allowedMajors: ['pertahanan_udara'], note: 'Pendidikan perwira TNI AU.', altTracks: [] },
  { id: 'kd_akpol', name: 'Akademi Kepolisian (Akpol)', cities: ['all'], group: 'ikatan_dinas', tier: 1, jenis: 'kedinasan', akreditasi: 'A', biaya: 0, minAge: 18, maxAge: 21, minIntel: 70, minRapor: 80, allowedMajors: ['ilmu_kepolisian'], note: 'Pendidikan perwira Polri.', altTracks: [] },

  // Luar Negeri (semua kota)
  {
    id: 'ln_nus', name: 'National University of Singapore (NUS)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Singapura', abroadCity: 'Singapura', langReq: { inggris: 60 }, livingCostYearly: 165000000,
    biaya: 190000000, minAge: 18, minIntel: 82, minRapor: 88, note: 'Universitas papan atas Asia di Singapura.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 60 }, reqMedalOrRapor: 90, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_kampus_nus', label: 'Daftar Beasiswa Parsial Kampus NUS', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 92, desc: 'Bebas kuliah dari kampus, tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_ntu', name: 'Nanyang Technological University (NTU)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Singapura', abroadCity: 'Singapura', langReq: { inggris: 58 }, livingCostYearly: 160000000,
    biaya: 185000000, minAge: 18, minIntel: 80, minRapor: 87, note: 'Universitas riset teknik unggulan Singapura.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 58 }, reqMedalOrRapor: 89, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_kampus_ntu', label: 'Daftar Beasiswa Kampus NTU', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 91, desc: 'Bebas kuliah dari kampus, tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_unimelb', name: 'University of Melbourne (Australia)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Australia', abroadCity: 'Melbourne', langReq: { inggris: 58 }, livingCostYearly: 220000000,
    biaya: 260000000, minAge: 18, minIntel: 74, minRapor: 82, note: 'Kampus riset internasional di Australia.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 58 }, reqMedalOrRapor: 88, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_kampus_melb', label: 'Daftar Melbourne International Scholarship', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 91, desc: 'Beasiswa kampus tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_utokyo', name: 'University of Tokyo (Jepang)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Jepang', abroadCity: 'Tokyo', langReq: { inggris: 50 }, livingCostYearly: 130000000,
    biaya: 145000000, minAge: 18, minIntel: 80, minRapor: 86, note: 'Universitas riset terkemuka Jepang.',
    altTracks: [
      { id: 'beasiswa_mext', label: 'Daftar Beasiswa MEXT Jepang (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 88, desc: 'Penuh pemerintah Jepang, bebas ikatan pulang.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqMedalOrRapor: 90, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'ln_snu', name: 'Seoul National University (Korea Selatan)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Korea Selatan', abroadCity: 'Seoul', langReq: { inggris: 50 }, livingCostYearly: 125000000,
    biaya: 135000000, minAge: 18, minIntel: 78, minRapor: 85, note: 'Universitas riset papan atas Korea Selatan.',
    altTracks: [
      { id: 'beasiswa_gks', label: 'Daftar Beasiswa GKS Korea (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 88, desc: 'Penuh pemerintah Korea Selatan, tanpa ikatan pulang.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqMedalOrRapor: 89, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'ln_kaist', name: 'KAIST (Korea Selatan)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Korea Selatan', abroadCity: 'Daejeon', langReq: { inggris: 55 }, livingCostYearly: 115000000,
    biaya: 140000000, minAge: 18, minIntel: 80, minRapor: 86, allowedMajors: ['informatika', 'teknik_sipil', 'manajemen'], note: 'Institut sains dan teknologi unggulan Korea Selatan.',
    altTracks: [
      { id: 'beasiswa_gks', label: 'Daftar Beasiswa GKS Korea (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 89, desc: 'Penuh pemerintah Korea Selatan, tanpa ikatan pulang.' },
      { id: 'beasiswa_kampus_kaist', label: 'Daftar Beasiswa Kampus KAIST', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 87, desc: 'Bebas kuliah dari kampus, tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_oxford', name: 'University of Oxford (Inggris)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Inggris', abroadCity: 'Oxford', langReq: { inggris: 72 }, livingCostYearly: 260000000,
    biaya: 420000000, minAge: 18, minIntel: 88, minRapor: 92, note: 'Universitas tertua berbahasa Inggris di dunia.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 72 }, reqMedalOrRapor: 92, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_chevening', label: 'Daftar Beasiswa Chevening (UK · Khusus S2)', kind: 'beasiswa', fundingType: 'beasiswa_lain', degreeScope: 'S2', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 70 }, reqWorkYears: 2, reqPostS1: true, reqMedalOrRapor: 84, desc: 'Khusus S2: wajib ≥ 2 th pengalaman kerja pasca-S1 (~2.800 jam) & wajib pulang 2 th.' }
    ]
  },
  {
    id: 'ln_harvard', name: 'Harvard University (Amerika Serikat)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Amerika Serikat', abroadCity: 'Cambridge, MA', langReq: { inggris: 75 }, livingCostYearly: 310000000,
    biaya: 540000000, minAge: 18, minIntel: 90, minRapor: 93, note: 'Universitas riset Ivy League terkemuka di Amerika Serikat.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 75 }, reqMedalOrRapor: 92, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_fulbright', label: 'Daftar Beasiswa Fulbright (AS)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 72 }, reqMedalOrRapor: 88, desc: 'Penuh pemerintah AS + wajib pulang 2 tahun.' },
      { id: 'beasiswa_kampus_harvard', label: 'Daftar Harvard Financial Aid', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqStrata: ['miskin', 'menengah_bawah', 'menengah'], reqMedalOrRapor: 94, desc: 'Bantuan penuh kampus tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_mit', name: 'Massachusetts Institute of Technology (MIT)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Amerika Serikat', abroadCity: 'Cambridge, MA', langReq: { inggris: 75 }, livingCostYearly: 300000000,
    biaya: 520000000, minAge: 18, minIntel: 92, minRapor: 93, allowedMajors: ['informatika', 'teknik_sipil', 'manajemen'], note: 'Institut sains & teknologi papan atas dunia di AS.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 75 }, reqMedalOrRapor: 92, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_fulbright', label: 'Daftar Beasiswa Fulbright (AS)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 72 }, reqMedalOrRapor: 89, desc: 'Penuh pemerintah AS (Visa J-1) + wajib pulang 2 tahun.' }
    ]
  },
  // Tambahan 11 negara agar genap 17 negara tujuan nyata WNI
  {
    id: 'ln_um', name: 'Universiti Malaya (Malaysia)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Malaysia', abroadCity: 'Kuala Lumpur', langReq: { inggris: 40 }, livingCostYearly: 65000000,
    biaya: 55000000, minAge: 18, minIntel: 68, minRapor: 78, note: 'Universitas negeri tertua & terbaik Malaysia dengan biaya ramah.',
    altTracks: [
      { id: 'beasiswa_kampus_um', label: 'Daftar Beasiswa Yayasan UM', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 86, desc: 'Bebas biaya kuliah tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_ntu_tw', name: 'National Taiwan University (Taiwan)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Taiwan', abroadCity: 'Taipei', langReq: { mandarin: 40 }, livingCostYearly: 85000000,
    biaya: 65000000, minAge: 18, minIntel: 74, minRapor: 82, note: 'Pusat riset semikonduktor & teknologi unggulan di Taiwan.',
    altTracks: [
      { id: 'beasiswa_moe_tw', label: 'Daftar Beasiswa MOE Taiwan', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 85, desc: 'Beasiswa pemerintah Taiwan tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_tsinghua', name: 'Tsinghua University (Tiongkok)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Tiongkok', abroadCity: 'Beijing', langReq: { mandarin: 45 }, livingCostYearly: 78000000,
    biaya: 75000000, minAge: 18, minIntel: 82, minRapor: 88, note: 'Universitas teknik & riset papan atas Tiongkok.',
    altTracks: [
      { id: 'beasiswa_csc', label: 'Daftar Beasiswa CSC Tiongkok (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 86, desc: 'Penuh pemerintah Tiongkok (Visa X1), bebas ikatan pulang.' }
    ]
  },
  {
    id: 'ln_alazhar', name: 'Universitas Al-Azhar (Mesir)', cities: ['all'], group: 'luar_negeri', tier: 2, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Mesir', abroadCity: 'Kairo', langReq: { jerman_arab: 40 }, livingCostYearly: 28000000,
    biaya: 12000000, minAge: 18, minIntel: 64, minRapor: 75, note: 'Kampus rujukan bersejarah di Kairo dengan biaya hidup sangat terjangkau.',
    altTracks: [
      { id: 'beasiswa_alazhar', label: 'Daftar Beasiswa Al-Azhar / Kemenag', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 80, desc: 'Bebas kuliah & tunjangan hidup sederhana di Kairo.' }
    ]
  },
  {
    id: 'ln_khalifa', name: 'Khalifa University (UEA)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'UEA (Dubai)', abroadCity: 'Dubai', langReq: { inggris: 55 }, livingCostYearly: 145000000,
    biaya: 185000000, minAge: 18, minIntel: 76, minRapor: 84, note: 'Universitas riset teknik & energi di kawasan bebas pajak UEA.',
    altTracks: [
      { id: 'beasiswa_kampus_uae', label: 'Daftar Beasiswa Riset Khalifa Univ.', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 88, desc: 'Bebas biaya kuliah tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_kaust', name: 'Universitas Islam Madinah / KAUST (Arab Saudi)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Arab Saudi', abroadCity: 'Riyadh', langReq: { jerman_arab: 40 }, livingCostYearly: 72000000,
    biaya: 60000000, minAge: 18, minIntel: 70, minRapor: 80, note: 'Kampus unggulan Arab Saudi dengan lingkungan bebas pajak penghasilan.',
    altTracks: [
      { id: 'beasiswa_saudi', label: 'Daftar Beasiswa Penuh Kerajaan Arab Saudi', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 82, desc: 'Penuh bebas kuliah + tunjangan hidup.' }
    ]
  },
  {
    id: 'ln_istanbul', name: 'Istanbul University (Turki)', cities: ['all'], group: 'luar_negeri', tier: 2, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Turki', abroadCity: 'Istanbul', langReq: { inggris: 45 }, livingCostYearly: 56000000,
    biaya: 38000000, minAge: 18, minIntel: 68, minRapor: 78, note: 'Kampus bersejarah di jembatan Eropa–Asia dengan beasiswa YTB.',
    altTracks: [
      { id: 'beasiswa_ytb', label: 'Daftar Beasiswa YTB Turkiye Burslari', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 82, desc: 'Penuh pemerintah Turki, tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_tum', name: 'Technical University of Munich / TUM (Jerman)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Jerman', abroadCity: 'Berlin', langReq: { jerman_arab: 45 }, livingCostYearly: 155000000,
    biaya: 24000000, minAge: 18, minIntel: 78, minRapor: 85, note: 'UKT sangat murah di Jerman; jalur mandiri wajib deposit Blocked Account (~Rp 205 jt).',
    altTracks: [
      { id: 'beasiswa_daad', label: 'Daftar Beasiswa DAAD Jerman (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqMedalOrRapor: 88, desc: 'Penuh + tunjangan hidup (bebas syarat deposit Blocked Account).' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { jerman_arab: 45 }, reqMedalOrRapor: 89, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'ln_tudelft', name: 'TU Delft (Belanda)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Belanda', abroadCity: 'Amsterdam', langReq: { inggris: 60 }, livingCostYearly: 175000000,
    biaya: 245000000, minAge: 18, minIntel: 80, minRapor: 86, note: 'Universitas teknik top Eropa dengan izin kerja pasca-studi Zoekjaar (1 th).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 60 }, reqMedalOrRapor: 89, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' },
      { id: 'beasiswa_kampus_tudelft', label: 'Daftar Justus & Louise Scholarship', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqMedalOrRapor: 91, desc: 'Bebas kuliah dari TU Delft tanpa ikatan pulang.' }
    ]
  },
  {
    id: 'ln_uoft', name: 'University of Toronto (Kanada)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Kanada', abroadCity: 'Toronto', langReq: { inggris: 60 }, livingCostYearly: 185000000,
    biaya: 360000000, minAge: 18, minIntel: 82, minRapor: 88, note: 'Kampus top Kanada dengan PGWP 3 th & jalur PR cepat (3 th kerja!).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 60 }, reqMedalOrRapor: 90, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'ln_auckland', name: 'University of Auckland (Selandia Baru)', cities: ['all'], group: 'luar_negeri', tier: 1, jenis: 'luar_negeri', akreditasi: 'A',
    isAbroad: true, country: 'Selandia Baru', abroadCity: 'Auckland', langReq: { inggris: 55 }, livingCostYearly: 160000000,
    biaya: 270000000, minAge: 18, minIntel: 74, minRapor: 82, note: 'Kampus unggulan Selandia Baru dengan Post-Study Work Visa 3 th.',
    altTracks: [
      { id: 'beasiswa_manaaki', label: 'Daftar Manaaki NZ Scholarship (Penuh)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqMedalOrRapor: 85, desc: 'Beasiswa pemerintah Selandia Baru + wajib pulang 2 th.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP (Penuh)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqMedalOrRapor: 88, desc: 'Penuh + biaya hidup. Ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  }
];

// Kampus spesialis non-kedokteran agar tidak menampilkan jurusan yang tidak ada di kampus aslinya
export const CAMPUS_ALLOWED_MAJORS = {
  pt_its: ['informatika', 'teknik_sipil', 'manajemen', 'komunikasi'],
  pt_itb: ['informatika', 'teknik_sipil', 'farmasi', 'manajemen', 'komunikasi'],
  pt_isi_dps: ['komunikasi'],
  pt_pnm: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'administrasi'],
  pt_ut: ['akuntansi', 'manajemen', 'hukum', 'administrasi', 'pgsd', 'komunikasi', 'informatika'],
  pt_binus: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'psikologi', 'komunikasi', 'hukum'],
  pt_telkom: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'komunikasi', 'administrasi'],
  pt_ukpetra: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_udinus: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_unpar: ['teknik_sipil', 'informatika', 'akuntansi', 'manajemen', 'hukum', 'administrasi'],
  pt_uajy: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'hukum', 'komunikasi'],
  pt_upnyg: ['informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'administrasi', 'komunikasi'],
  pt_unesa: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'hukum', 'administrasi', 'komunikasi'],
  pt_unj: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_upi: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_uny: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'administrasi', 'komunikasi'],
  pt_unnes: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'hukum', 'komunikasi'],
  pt_unimed: ['pgsd', 'akuntansi', 'manajemen', 'teknik_sipil', 'komunikasi'],
  pt_unm: ['pgsd', 'psikologi', 'informatika', 'teknik_sipil', 'akuntansi', 'manajemen', 'administrasi', 'komunikasi'],
  pt_uinsuka: ['hukum', 'psikologi', 'pgsd', 'informatika', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_walisongo: ['hukum', 'psikologi', 'pgsd', 'informatika', 'akuntansi', 'manajemen', 'komunikasi'],
  pt_uin_mks: ['hukum', 'pgsd', 'informatika', 'akuntansi', 'manajemen', 'farmasi', 'keperawatan', 'komunikasi'],
  pt_unipma: ['pgsd', 'informatika', 'akuntansi', 'manajemen', 'hukum', 'farmasi'],
  pt_ukwm_mdn: ['akuntansi', 'manajemen', 'pgsd', 'psikologi', 'komunikasi'],
  pt_unmer_mdn: ['hukum', 'manajemen', 'akuntansi', 'teknik_sipil', 'administrasi']
};

export const MAJORS = [
  { id: 'kedokteran', name: 'Kedokteran Umum', rumpun: 'medis', gelar: 'S.Ked.', profesi: 'Koas Dokter (dr.)' },
  { id: 'farmasi', name: 'Farmasi', rumpun: 'medis', gelar: 'S.Farm.', profesi: 'Apoteker (apt.)' },
  { id: 'keperawatan', name: 'Keperawatan', rumpun: 'medis', gelar: 'S.Kep.', profesi: 'Profesi Ners (Ns.)' },
  { id: 'informatika', name: 'Teknik Informatika / Ilmu Komputer', rumpun: 'teknik', gelar: 'S.Kom.' },
  { id: 'teknik_sipil', name: 'Teknik Sipil / Industri', rumpun: 'teknik', gelar: 'S.T.' },
  { id: 'akuntansi', name: 'Akuntansi', rumpun: 'ekonomi', gelar: 'S.Ak.' },
  { id: 'manajemen', name: 'Manajemen & Bisnis', rumpun: 'ekonomi', gelar: 'S.E.' },
  { id: 'hukum', name: 'Ilmu Hukum', rumpun: 'hukum', gelar: 'S.H.', profesi: 'PKPA Advokat' },
  { id: 'administrasi', name: 'Ilmu Pemerintahan / Administrasi Publik', rumpun: 'hukum', gelar: 'S.Sos.' },
  { id: 'psikologi', name: 'Psikologi', rumpun: 'pendidikan', gelar: 'S.Psi.' },
  { id: 'pgsd', name: 'Pendidikan Guru / PGSD', rumpun: 'pendidikan', gelar: 'S.Pd.', profesi: 'PPG Guru (Gr.)' },
  { id: 'komunikasi', name: 'Ilmu Komunikasi / DKV', rumpun: 'seni', gelar: 'S.I.Kom.' },
  // Program Studi khusus Sekolah Kedinasan (Ikatan Dinas)
  { id: 'stan_akuntansi', name: 'Akuntansi Sektor Publik', rumpun: 'ekonomi', gelar: 'S.Tr.Ak.', kedinasanOnly: true },
  { id: 'stan_keuangan', name: 'Manajemen Keuangan Negara', rumpun: 'ekonomi', gelar: 'S.Tr.M.', kedinasanOnly: true },
  { id: 'ipdn_pemerintahan', name: 'Ilmu Pemerintahan & Kepamongprajaan', rumpun: 'hukum', gelar: 'S.Tr.IP.', kedinasanOnly: true },
  { id: 'stis_statistika', name: 'Statistika & Komputasi Statistik', rumpun: 'teknik', gelar: 'S.Tr.Stat.', kedinasanOnly: true },
  { id: 'stin_intelijen', name: 'Ilmu & Teknologi Intelijen', rumpun: 'hukum', gelar: 'S.Tr.In.', kedinasanOnly: true },
  { id: 'stmkg_mkg', name: 'Meteorologi, Klimatologi & Geofisika', rumpun: 'teknik', gelar: 'S.Tr.Met.', kedinasanOnly: true },
  { id: 'ssn_siber', name: 'Rekayasa Keamanan Siber & Kriptografi', rumpun: 'teknik', gelar: 'S.Tr.T.', kedinasanOnly: true },
  { id: 'imigrasi_hukum', name: 'Hukum Keimigrasian & Pemasyarakatan', rumpun: 'hukum', gelar: 'S.Tr.Im.', kedinasanOnly: true },
  { id: 'pelayaran_nautika', name: 'Nautika & Teknika Pelayaran', rumpun: 'teknik', gelar: 'S.Tr.Pel.', kedinasanOnly: true },
  { id: 'penerbangan_atc', name: 'Penerbang & Lalu Lintas Udara', rumpun: 'teknik', gelar: 'S.Tr.T.', kedinasanOnly: true },
  { id: 'pertahanan_darat', name: 'Manajemen Pertahanan Matra Darat', rumpun: 'hukum', gelar: 'S.Tr.(Han)', kedinasanOnly: true },
  { id: 'pertahanan_laut', name: 'Manajemen Pertahanan Matra Laut', rumpun: 'teknik', gelar: 'S.Tr.(Han)', kedinasanOnly: true },
  { id: 'pertahanan_udara', name: 'Teknik Aeronautika Pertahanan', rumpun: 'teknik', gelar: 'S.Tr.(Han)', kedinasanOnly: true },
  { id: 'ilmu_kepolisian', name: 'Ilmu Kepolisian', rumpun: 'hukum', gelar: 'S.Tr.K.', kedinasanOnly: true }
];

export function getAllowedMajorsForUniversity(school) {
  if (!school) return MAJORS.filter((m) => !m.kedinasanOnly);
  const explicitIds = Array.isArray(school.allowedMajors)
    ? school.allowedMajors
    : (CAMPUS_ALLOWED_MAJORS[school.id] || null);
  if (explicitIds && explicitIds.length) {
    const filtered = explicitIds
      .map((id) => MAJORS.find((m) => m.id === id))
      .filter(Boolean);
    if (filtered.length) return filtered;
  }
  if (school.group === 'ikatan_dinas' || school.jenis === 'kedinasan') {
    return MAJORS.filter((m) => m.id === 'administrasi' || m.id === 'stan_akuntansi');
  }
  return MAJORS.filter((m) => !m.kedinasanOnly);
}

export const LES_CATALOG = [
  { id: 'les_tetangga', name: 'Privat Guru Tetangga', jenis: 'akademik', biaya: 1200000, bonusNilai: 4, ptnBonus: 4, stres: 1, minAge: 7, maxAge: 21 },
  { id: 'les_go', name: 'Bimbel Primagama / GO / Neutron', jenis: 'akademik', biaya: 4200000, bonusNilai: 8, ptnBonus: 12, stres: 2, minAge: 10, maxAge: 21 },
  { id: 'les_inten', name: 'Prosus Inten / BTA Intensif', jenis: 'akademik', biaya: 9500000, bonusNilai: 13, ptnBonus: 24, stres: 5, minAge: 14, maxAge: 21 },
  { id: 'les_daring', name: 'Ruangguru / Zenius', jenis: 'akademik', biaya: 1400000, bonusNilai: 6, ptnBonus: 8, stres: 1, minAge: 8, maxAge: 21, minYear: 2018 },
  { id: 'les_musik', name: 'Les Musik (Yamaha / Sanggar)', jenis: 'bakat', talentKey: 'musik', biaya: 3600000, minAge: 5, maxAge: 60 },
  { id: 'les_seni', name: 'Sanggar Lukis & Desain', jenis: 'bakat', talentKey: 'seni', biaya: 2800000, minAge: 5, maxAge: 60 },
  { id: 'les_olahraga', name: 'Klub Olahraga / SSB / Silat', jenis: 'bakat', talentKey: 'olahraga', biaya: 2400000, minAge: 6, maxAge: 45 },
  { id: 'les_bahasa', name: 'Kursus Bahasa (LIA / EF / Jepang)', jenis: 'bakat', talentKey: 'bahasa', biaya: 4500000, minAge: 7, maxAge: 60 },
  { id: 'les_tech', name: 'Kursus Keterampilan / Coding', jenis: 'bakat', talentKey: 'keterampilan', biaya: 4800000, minAge: 12, maxAge: 55 }
];

export const EKSKUL_CATALOG = [
  { id: 'osis', name: 'OSIS / BEM', cat: 'organisasi', talentKey: 'sosial', costPts: 2, minPop: 45, careerBonus: 'asn_korporat' },
  { id: 'paskibra', name: 'Paskibra / Pramuka', cat: 'organisasi', talentKey: 'olahraga', costPts: 1, minPop: 0, careerBonus: 'tni_asn' },
  { id: 'kir', name: 'KIR / Klub Sains OSN', cat: 'sains', talentKey: 'logika', costPts: 1, minPop: 0, careerBonus: 'riset_ptn' },
  { id: 'komputer', name: 'Klub Komputer / Robotika', cat: 'teknologi', talentKey: 'logika', costPts: 1, minPop: 0, careerBonus: 'it_startup' },
  { id: 'olahraga', name: 'Futsal / Basket / Bulutangkis', cat: 'olahraga', talentKey: 'olahraga', costPts: 2, minPop: 35, careerBonus: 'atlet_tni' },
  { id: 'musik', name: 'Band / Paduan Suara / Gamelan', cat: 'musik', talentKey: 'musik', costPts: 1, minPop: 0, careerBonus: 'hiburan' },
  { id: 'jurnalistik', name: 'Jurnalistik / Fotografi', cat: 'seni', talentKey: 'seni', costPts: 1, minPop: 0, careerBonus: 'media' },
  { id: 'pmr', name: 'PMR / Mapala', cat: 'pmr', talentKey: 'keterampilan', costPts: 1, minPop: 0, careerBonus: 'medis' },
  { id: 'rohis', name: 'Rohis / Rohkris / Kerohanian', cat: 'rohani', talentKey: 'sosial', costPts: 1, minPop: 0, careerBonus: 'sosial' }
];

export const CLIQUES = [
  { id: 'ambis', name: 'Anak Ambis', reqStat: 'kecerdasan', minVal: 70 },
  { id: 'band', name: 'Anak Band / Musik', reqStat: 'penampilan', minVal: 45 },
  { id: 'seni', name: 'Anak Seni', reqStat: 'kecerdasan', minVal: 45 },
  { id: 'teater', name: 'Anak Teater', reqStat: 'kebahagiaan', minVal: 50 },
  { id: 'atlet', name: 'Anak Futsal / Atlet', reqStat: 'atletisme', minVal: 60 },
  { id: 'sosialita', name: 'Geng Sosialita', reqStat: 'popularitas', minVal: 72 },
  { id: 'kutu_buku', name: 'Anak Kutu Buku', reqStat: 'kecerdasan', minVal: 65 },
  { id: 'mabar', name: 'Anak Warnet / Mabar', reqStat: 'kebahagiaan', minVal: 30, minYear: 1995 },
  { id: 'punk', name: 'Anak Punk / Alt', reqStat: 'kebahagiaan', minVal: 20 },
  { id: 'indie', name: 'Anak Indie', reqStat: 'penampilan', minVal: 45 },
  { id: 'hits', name: 'Anak Hits', reqStat: 'popularitas', minVal: 65 },
  { id: 'motor', name: 'Anak Motor / Skate', reqStat: 'atletisme', minVal: 45 },
  { id: 'supel', name: 'Anak Supel', reqStat: 'popularitas', minVal: 50 },
  { id: 'multi', name: 'Anak Multitalenta', reqStat: 'kecerdasan', minVal: 75 },
  { id: 'tongkrongan', name: 'Geng Tongkrongan', reqStat: 'popularitas', minVal: 35 },
  { id: 'wibu', name: 'Wibu / K-Popers', reqStat: 'kebahagiaan', minVal: 35, minYear: 2005 },
  { id: 'biasa', name: 'Anak Biasa', reqStat: 'kebahagiaan', minVal: 0 },
  { id: 'penyendiri', name: 'Penyendiri', reqStat: 'kebahagiaan', minVal: 0 }
];

export const OLYMPIAD_BRANCHES = {
  sd: ['OSN Matematika', 'OSN IPA', 'FLS2N Seni', 'O2SN Olahraga'],
  smp: ['OSN Matematika', 'OSN IPA', 'OSN IPS', 'FLS2N Seni', 'O2SN Olahraga'],
  sma: ['OSN Matematika', 'OSN Fisika', 'OSN Informatika', 'OSN Ekonomi', 'FLS2N Seni', 'O2SN Olahraga', 'LDBI Debat'],
  smk: ['LKS IT / Jaringan', 'LKS Akuntansi', 'LKS Otomotif', 'LKS Desain Grafis'],
  kuliah: ['ON-MIPA', 'GEMASTIK IT', 'PIMNAS Riset', 'Business Case']
};

export const QUIZ_BANK = {
  sd: [
    { id: 'sd1', q: 'Ibu kota negara Indonesia sejak proklamasi kemerdekaan adalah...', opts: ['Jakarta', 'Surabaya', 'Bandung', 'Medan'], a: 0 },
    { id: 'sd2', q: 'Hasil dari 7 × 8 adalah...', opts: ['54', '56', '64', '48'], a: 1 },
    { id: 'sd3', q: 'Lambang sila pertama Pancasila adalah...', opts: ['Pohon Beringin', 'Rantai Emas', 'Bintang', 'Kepala Banteng'], a: 2 },
    { id: 'sd4', q: 'Hewan yang bernapas menggunakan insang adalah...', opts: ['Kucing', 'Ikan Gurame', 'Burung', 'Katak Dewasa'], a: 1 },
    { id: 'sd5', q: 'Matahari terbit dari arah...', opts: ['Barat', 'Utara', 'Timur', 'Selatan'], a: 2 },
    { id: 'sd6', q: '1 jam sama dengan berapa menit?', opts: ['30 menit', '45 menit', '60 menit', '100 menit'], a: 2 },
    { id: 'sd7', q: 'Lagu kebangsaan Indonesia berjudul...', opts: ['Garuda Pancasila', 'Indonesia Raya', 'Tanah Airku', 'Bagimu Negeri'], a: 1 },
    { id: 'sd8', q: 'Tumbuhan membuat makanannya sendiri melalui proses...', opts: ['Respirasi', 'Fotosintesis', 'Penguapan', 'Pencernaan'], a: 1 },
    { id: 'sd9', q: 'Hasil dari 144 dibagi 12 adalah...', opts: ['11', '12', '13', '14'], a: 1 },
    { id: 'sd10', q: 'Pulau terbesar yang seluruh wilayahnya berada di Indonesia adalah...', opts: ['Jawa', 'Sumatra', 'Bali', 'Madura'], a: 1 },
    { id: 'sd11', q: 'Alat musik angklung berasal dari daerah...', opts: ['Jawa Barat', 'Aceh', 'Papua', 'Maluku'], a: 0 },
    { id: 'sd12', q: 'Bangun datar yang memiliki 3 sisi disebut...', opts: ['Persegi', 'Trapesium', 'Segitiga', 'Lingkaran'], a: 2 },
    { id: 'sd13', q: 'Bagian tumbuhan yang menyerap air dari dalam tanah adalah...', opts: ['Daun', 'Bunga', 'Akar', 'Buah'], a: 2 },
    { id: 'sd14', q: 'Hasil dari 25 + 37 adalah...', opts: ['52', '62', '63', '72'], a: 1 },
    { id: 'sd15', q: 'Tari Kecak adalah tarian tradisional yang terkenal dari...', opts: ['Bali', 'Lampung', 'Riau', 'Banten'], a: 0 },
    { id: 'sd16', q: 'Benda cair yang berubah menjadi padat saat didinginkan disebut...', opts: ['Mencair', 'Membeku', 'Menguap', 'Menyublim'], a: 1 },
    { id: 'sd17', q: 'Semboyan negara Indonesia adalah...', opts: ['Tut Wuri Handayani', 'Bhinneka Tunggal Ika', 'Sekali Merdeka Tetap Merdeka', 'Maju Tak Gentar'], a: 1 },
    { id: 'sd18', q: 'Pecahan 1/2 jika diubah ke bentuk desimal adalah...', opts: ['0,2', '0,25', '0,5', '0,75'], a: 2 },
    { id: 'sd19', q: 'Hewan pemakan daging disebut...', opts: ['Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'], a: 1 },
    { id: 'sd20', q: 'Rumah adat Tongkonan berasal dari provinsi...', opts: ['Sulawesi Selatan', 'Kalimantan Timur', 'Jawa Tengah', 'Jambi'], a: 0 },
    { id: 'sd21', q: 'Hasil dari 9 × 9 dikurangi 11 adalah...', opts: ['68', '70', '72', '80'], a: 1 },
    { id: 'sd22', q: 'Pencipta lagu Indonesia Raya adalah...', opts: ['Ismail Marzuki', 'W.R. Supratman', 'Ibu Sud', 'Kusbini'], a: 1 },
    { id: 'sd23', q: 'Jumlah hari dalam 1 minggu adalah...', opts: ['5 hari', '6 hari', '7 hari', '8 hari'], a: 2 },
    { id: 'sd24', q: 'Gunung tertinggi di Pulau Jawa adalah...', opts: ['Gunung Bromo', 'Gunung Semeru', 'Gunung Merapi', 'Gunung Lawu'], a: 1 }
  ],
  smp: [
    { id: 'smp1', q: 'Teks Proklamasi Kemerdekaan RI dibacakan pada tanggal...', opts: ['17 Agustus 1945', '10 November 1945', '28 Oktober 1928', '1 Juni 1945'], a: 0 },
    { id: 'smp2', q: 'Jika 3x + 6 = 21, maka nilai x adalah...', opts: ['3', '4', '5', '6'], a: 2 },
    { id: 'smp3', q: 'Rumus kimia air adalah...', opts: ['CO2', 'H2O', 'NaCl', 'O2'], a: 1 },
    { id: 'smp4', q: 'Organ tubuh manusia yang berfungsi memompa darah adalah...', opts: ['Paru-paru', 'Ginjal', 'Jantung', 'Hati'], a: 2 },
    { id: 'smp5', q: 'Sumpah Pemuda diikrarkan pada tahun...', opts: ['1908', '1928', '1945', '1965'], a: 1 },
    { id: 'smp6', q: 'Satuan SI untuk gaya dalam fisika adalah...', opts: ['Joule', 'Watt', 'Newton', 'Volt'], a: 2 },
    { id: 'smp7', q: 'Selat yang memisahkan Pulau Jawa dan Pulau Sumatra adalah...', opts: ['Selat Bali', 'Selat Sunda', 'Selat Malaka', 'Selat Makassar'], a: 1 },
    { id: 'smp8', q: 'Luas segitiga dengan alas 12 cm dan tinggi 8 cm adalah...', opts: ['48 cm²', '96 cm²', '20 cm²', '40 cm²'], a: 0 },
    { id: 'smp9', q: 'Organisasi pergerakan nasional pertama yang berdiri tahun 1908 adalah...', opts: ['Sarekat Islam', 'Budi Utomo', 'Indische Partij', 'Perhimpunan Indonesia'], a: 1 },
    { id: 'smp10', q: 'Zat hijau daun yang membantu fotosintesis disebut...', opts: ['Stomata', 'Klorofil', 'Xilem', 'Floem'], a: 1 },
    { id: 'smp11', q: 'Akar kuadrat dari 225 adalah...', opts: ['13', '14', '15', '16'], a: 2 },
    { id: 'smp12', q: 'Lapisan atmosfer tempat terjadinya cuaca seperti hujan dan awan adalah...', opts: ['Troposfer', 'Stratosfer', 'Mesosfer', 'Eksosfer'], a: 0 },
    { id: 'smp13', q: 'Majas yang membandingkan benda mati seolah hidup seperti manusia disebut...', opts: ['Hiperbola', 'Personifikasi', 'Ironi', 'Litotes'], a: 1 },
    { id: 'smp14', q: 'Kerajaan Hindu tertua di Indonesia yang terletak di Kalimantan Timur adalah...', opts: ['Majapahit', 'Kutai', 'Mataram', 'Kediri'], a: 1 },
    { id: 'smp15', q: 'Besar sudut lurus adalah...', opts: ['90°', '120°', '180°', '360°'], a: 2 },
    { id: 'smp16', q: 'Enzim ptialin yang mengubah amilum menjadi gula terdapat pada...', opts: ['Lambung', 'Air liur', 'Usus besar', 'Empedu'], a: 1 },
    { id: 'smp17', q: 'Perpindahan kalor tanpa melalui zat perantara disebut...', opts: ['Konduksi', 'Konveksi', 'Radiasi', 'Isolasi'], a: 2 },
    { id: 'smp18', q: 'ASEAN resmi didirikan melalui Deklarasi Bangkok pada tahun...', opts: ['1955', '1967', '1975', '1984'], a: 1 },
    { id: 'smp19', q: 'Jika sebuah mobil menempuh 180 km dalam 3 jam, kecepatan rata-ratanya adalah...', opts: ['50 km/jam', '60 km/jam', '65 km/jam', '90 km/jam'], a: 1 },
    { id: 'smp20', q: 'Garis khayal yang membagi Bumi menjadi belahan utara dan selatan adalah...', opts: ['Garis Bujur', 'Garis Khatulistiwa', 'Garis Wallace', 'Garis Weber'], a: 1 },
    { id: 'smp21', q: 'Rumus kimia garam dapur adalah...', opts: ['HCl', 'NaCl', 'H2SO4', 'CaCO3'], a: 1 },
    { id: 'smp22', q: 'Bagian sel darah yang berperan membekukan darah saat luka adalah...', opts: ['Eritrosit', 'Leukosit', 'Trombosit', 'Plasma'], a: 2 },
    { id: 'smp23', q: 'Sinonim dari kata "akselerasi" adalah...', opts: ['Perlambatan', 'Percepatan', 'Penghentian', 'Perubahan'], a: 1 },
    { id: 'smp24', q: 'Konferensi Asia Afrika tahun 1955 diselenggarakan di kota...', opts: ['Jakarta', 'Yogyakarta', 'Bandung', 'Bogor'], a: 2 }
  ],
  sma: [
    { id: 'sma1', q: 'Turunan pertama dari f(x) = 4x³ adalah...', opts: ['12x²', '4x²', '12x', '3x²'], a: 0 },
    { id: 'sma2', q: 'Hukum II Newton dirumuskan dengan persamaan...', opts: ['E = mc²', 'F = m × a', 'V = I × R', 'P = F / A'], a: 1 },
    { id: 'sma3', q: 'Inflasi yang terjadi karena naiknya biaya produksi disebut...', opts: ['Demand-pull inflation', 'Cost-push inflation', 'Deflasi', 'Stagflasi'], a: 1 },
    { id: 'sma4', q: 'Organel sel yang berfungsi sebagai pusat respirasi seluler (penghasil ATP) adalah...', opts: ['Ribosom', 'Mitokondria', 'Lisosom', 'Vakuola'], a: 1 },
    { id: 'sma5', q: 'Lembaga negara Indonesia yang berwenang menguji undang-undang terhadap UUD 1945 adalah...', opts: ['Mahkamah Agung', 'Mahkamah Konstitusi', 'Komisi Yudisial', 'DPR'], a: 1 },
    { id: 'sma6', q: 'Nilai dari sin 30° adalah...', opts: ['1', '0', '1/2', '√3/2'], a: 2 },
    { id: 'sma7', q: 'Pasar di mana hanya terdapat satu penjual dominan disebut...', opts: ['Oligopoli', 'Monopoli', 'Persaingan Sempurna', 'Monopsoni'], a: 1 },
    { id: 'sma8', q: 'pH larutan yang bersifat netral pada suhu 25°C adalah...', opts: ['1', '5', '7', '14'], a: 2 },
    { id: 'sma9', q: 'Dalam hukum Ohm, jika tegangan 12 V mengalir pada hambatan 4 Ohm, arus listriknya adalah...', opts: ['2 A', '3 A', '4 A', '48 A'], a: 1 },
    { id: 'sma10', q: 'Nilai logaritma dari ²log 32 adalah...', opts: ['4', '5', '6', '8'], a: 1 },
    { id: 'sma11', q: 'Proses pembelahan sel yang menghasilkan dua sel anak identik disebut...', opts: ['Meiosis', 'Mitosis', 'Osmosis', 'Difusi'], a: 1 },
    { id: 'sma12', q: 'Peristiwa Rengasdengklok terjadi pada tanggal...', opts: ['15 Agustus 1945', '16 Agustus 1945', '17 Agustus 1945', '18 Agustus 1945'], a: 1 },
    { id: 'sma13', q: 'Kebijakan pemerintah mengatur penerimaan dan belanja negara disebut kebijakan...', opts: ['Moneter', 'Fiskal', 'Diskonto', 'Devisa'], a: 1 },
    { id: 'sma14', q: 'Basa nitrogen yang hanya terdapat pada RNA (tidak ada pada DNA) adalah...', opts: ['Adenin', 'Guanin', 'Urasil', 'Sitosin'], a: 2 },
    { id: 'sma15', q: 'Jika a = 3 dan beda b = 4 pada barisan aritmetika, suku ke-5 adalah...', opts: ['15', '17', '19', '21'], a: 2 },
    { id: 'sma16', q: 'Energi yang dimiliki benda karena ketinggiannya disebut energi...', opts: ['Kinetik', 'Potensial', 'Kimia', 'Pegas'], a: 1 },
    { id: 'sma17', q: 'Ikatan kimia yang terbentuk akibat pemakaian bersama pasangan elektron adalah ikatan...', opts: ['Ion', 'Kovalen', 'Logam', 'Hidrogen'], a: 1 },
    { id: 'sma18', q: 'Lembaga yang menetapkan kebijakan moneter dan menjaga stabilitas Rupiah adalah...', opts: ['OJK', 'Bank Indonesia', 'Kementerian Keuangan', 'BPK'], a: 1 },
    { id: 'sma19', q: 'Pelapukan batuan akibat perubahan suhu dan air tanpa mengubah komposisi kimianya disebut pelapukan...', opts: ['Biologis', 'Fisik / Mekanik', 'Kimiawi', 'Organik'], a: 1 },
    { id: 'sma20', q: 'Integral tak tentu dari ∫ 2x dx adalah...', opts: ['x² + C', '2x² + C', 'x + C', '4x + C'], a: 0 },
    { id: 'sma21', q: 'Perpindahan penduduk dari desa ke kota disebut...', opts: ['Transmigrasi', 'Urbanisasi', 'Emigrasi', 'Remigrasi'], a: 1 },
    { id: 'sma22', q: 'Sistem tanam paksa pada masa kolonial Belanda dikenal dengan nama...', opts: ['Politik Etis', 'Cultuurstelsel', 'Devide et Impera', 'Landrent'], a: 1 },
    { id: 'sma23', q: 'Suhu 0°C pada termometer Celcius setara dengan skala Kelvin sebesar...', opts: ['100 K', '212 K', '273 K', '373 K'], a: 2 },
    { id: 'sma24', q: 'Nilai dari cos 60° + sin 30° adalah...', opts: ['0', '0,5', '1', '1,5'], a: 2 }
  ],
  kuliah: [
    { id: 'kul1', q: 'Dalam metodologi penelitian, hipotesis yang menyatakan tidak ada pengaruh antar variabel disebut...', opts: ['Hipotesis Alternatif (Ha)', 'Hipotesis Nol (H0)', 'Variabel Dependen', 'Galat Tipe II'], a: 1 },
    { id: 'kul2', q: 'Asas hukum "Lex specialis derogat legi generali" bermakna...', opts: ['Hukum baru mengalahkan lama', 'Aturan khusus mengesampingkan aturan umum', 'Semua orang sama di muka hukum', 'Tidak ada pidana tanpa aturan'], a: 1 },
    { id: 'kul3', q: 'Struktur data yang menganut prinsip LIFO (Last In, First Out) adalah...', opts: ['Queue', 'Stack', 'Linked List', 'Hash Table'], a: 1 },
    { id: 'kul4', q: 'Dalam akuntansi dasar, persamaan neraca yang tepat adalah...', opts: ['Aset = Kewajiban + Ekuitas', 'Aset = Pendapatan - Beban', 'Ekuitas = Aset + Kewajiban', 'Laba = Kas + Piutang'], a: 0 },
    { id: 'kul5', q: 'Tahap pengabdian masyarakat mahasiswa perguruan tinggi di desa umumnya dikenal sebagai...', opts: ['KKN', 'OSPEK', 'Yudisium', 'Sidang Senat'], a: 0 },
    { id: 'kul6', q: 'Rasio keuangan untuk mengukur kemampuan perusahaan melunasi utang jangka pendek adalah...', opts: ['Current Ratio', 'Debt to Equity', 'Return on Equity', 'Price to Book'], a: 0 },
    { id: 'kul7', q: 'Batas usia pensiun jabatan administrasi/pelaksana ASN di Indonesia umumnya adalah...', opts: ['55 tahun', '58 tahun', '62 tahun', '65 tahun'], a: 1 },
    { id: 'kul8', q: 'Kompleksitas waktu pencarian biner (Binary Search) pada array terurut adalah...', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 1 },
    { id: 'kul9', q: 'Tindakan menyalin karya ilmiah orang lain tanpa mencantumkan sumber disebut...', opts: ['Sitasi', 'Plagiarisme', 'Parafrase', 'Abstraksi'], a: 1 },
    { id: 'kul10', q: 'Dalam analisis manajemen strategi, huruf "O" pada SWOT berarti...', opts: ['Operations', 'Opportunities', 'Objectives', 'Outcomes'], a: 1 },
    { id: 'kul11', q: 'Uji statistik parametrik untuk membandingkan rata-rata dua kelompok independen adalah...', opts: ['Chi-Square', 'Independent Sample t-test', 'Kruskal-Wallis', 'Regresi Logistik'], a: 1 },
    { id: 'kul12', q: 'Dalam hukum perdata, perjanjian sah menurut Pasal 1320 KUHPerdata salah satunya mensyaratkan...', opts: ['Sepakat mereka yang mengikatkan diri', 'Harus dicetak di koran', 'Wajib memakai materai 10 lembar', 'Disetujui tetangga'], a: 0 },
    { id: 'kul13', q: 'Konsep "Time Value of Money" dalam manajemen keuangan menyatakan bahwa...', opts: ['Uang sekarang lebih bernilai daripada nominal sama di masa depan', 'Uang di masa depan selalu lebih bernilai', 'Inflasi tidak memengaruhi nilai uang', 'Bunga majemuk lebih kecil dari bunga tunggal'], a: 0 },
    { id: 'kul14', q: 'Metode penelitian yang menggabungkan data numerik dan wawancara mendalam disebut...', opts: ['Eksperimental murni', 'Mixed Methods', 'Etnografi tunggal', 'Meta-analisis'], a: 1 },
    { id: 'kul15', q: 'Dalam sistem basis data relasional, kunci unik yang mengidentifikasi setiap baris tabel disebut...', opts: ['Foreign Key', 'Primary Key', 'Index Key', 'Join Key'], a: 1 },
    { id: 'kul16', q: 'Pemberian suara kelulusan mahasiswa tingkat fakultas sebelum wisuda disebut...', opts: ['Yudisium', 'Matrikulasi', 'Remedial', 'KRS'], a: 0 },
    { id: 'kul17', q: 'Prinsip "Praduga Tak Bersalah" dalam hukum pidana artinya...', opts: ['Tersangka langsung dianggap bersalah', 'Seseorang dianggap tidak bersalah sampai ada putusan berkekuatan hukum tetap', 'Polisi berhak memvonis langsung', 'Saksi tidak diperlukan'], a: 1 },
    { id: 'kul18', q: 'Dalam ilmu kesehatan masyarakat, pencegahan penyakit melalui imunisasi termasuk pencegahan...', opts: ['Primer', 'Sekunder', 'Tersier', 'Paliatif'], a: 0 },
    { id: 'kul19', q: 'Tingkat signifikansi (alpha) yang paling umum dipakai pada penelitian sosial adalah...', opts: ['0,05 (5%)', '0,50 (50%)', '0,25 (25%)', '0,95 (95%)'], a: 0 },
    { id: 'kul20', q: 'Beban studi mahasiswa dalam satu mata kuliah di Indonesia diukur dalam satuan...', opts: ['SKS', 'SKK', 'SKP', 'SKU'], a: 0 },
    { id: 'kul21', q: 'Dalam pemasaran, bauran 4P klasik meliputi Product, Price, Place, dan...', opts: ['Profit', 'Promotion', 'People', 'Process'], a: 1 },
    { id: 'kul22', q: 'Laporan keuangan yang menunjukkan pendapatan dan beban selama satu periode adalah...', opts: ['Neraca', 'Laporan Laba Rugi', 'Laporan Perubahan Ekuitas', 'Catatan Kaki'], a: 1 },
    { id: 'kul23', q: 'Istilah untuk kondisi saat perusahaan tidak mampu lagi membayar kewajiban jatuh tempo adalah...', opts: ['Likuid', 'Insolvensi / Pailit', 'Dividen', 'Afiliasi'], a: 1 },
    { id: 'kul24', q: 'Dalam komunikasi massa, fungsi menyaring berita sebelum diterbitkan oleh redaksi disebut...', opts: ['Gatekeeping', 'Brainstorming', 'Crowdfunding', 'Networking'], a: 0 }
  ]
};


export const REPORT_SUBJECTS = {
  sd: [
    { name: 'Matematika', talent: 'logika' },
    { name: 'Bahasa Indonesia', talent: 'bahasa' },
    { name: 'IPA', talent: 'logika' },
    { name: 'IPS', talent: 'sosial' },
    { name: 'Pendidikan Pancasila', talent: 'sosial' },
    { name: 'Seni Budaya', talent: 'seni' },
    { name: 'PJOK', talent: 'olahraga' }
  ],
  smp: [
    { name: 'Matematika', talent: 'logika' },
    { name: 'Bahasa Indonesia', talent: 'bahasa' },
    { name: 'Bahasa Inggris', talent: 'bahasa' },
    { name: 'IPA', talent: 'logika' },
    { name: 'IPS', talent: 'sosial' },
    { name: 'Informatika', talent: 'keterampilan' },
    { name: 'Seni Budaya', talent: 'seni' },
    { name: 'PJOK', talent: 'olahraga' }
  ],
  sma: [
    { name: 'Matematika', talent: 'logika' },
    { name: 'Bahasa Indonesia', talent: 'bahasa' },
    { name: 'Bahasa Inggris', talent: 'bahasa' },
    { name: 'Fisika', talent: 'logika' },
    { name: 'Ekonomi', talent: 'logika' },
    { name: 'Informatika', talent: 'keterampilan' },
    { name: 'Seni Budaya', talent: 'seni' },
    { name: 'PJOK', talent: 'olahraga' }
  ],
  smk: [
    { name: 'Matematika', talent: 'logika' },
    { name: 'Bahasa Indonesia', talent: 'bahasa' },
    { name: 'Bahasa Inggris', talent: 'bahasa' },
    { name: 'Praktik Kejuruan', talent: 'keterampilan' },
    { name: 'Ekonomi', talent: 'logika' },
    { name: 'Informatika', talent: 'keterampilan' },
    { name: 'Seni Budaya', talent: 'seni' },
    { name: 'PJOK', talent: 'olahraga' }
  ],
  kuliah_medis: [
    { name: 'Anatomi & Fisiologi', talent: 'logika' },
    { name: 'Biokimia Klinik', talent: 'logika' },
    { name: 'Farmakologi Dasar', talent: 'logika' },
    { name: 'Keterampilan Klinis', talent: 'keterampilan' },
    { name: 'Etika Kedokteran', talent: 'sosial' }
  ],
  kuliah_teknik: [
    { name: 'Algoritma & Pemrograman', talent: 'logika' },
    { name: 'Basis Data & Sistem', talent: 'logika' },
    { name: 'Kalkulus & Aljabar', talent: 'logika' },
    { name: 'Rekayasa Proyek', talent: 'keterampilan' },
    { name: 'Bahasa Inggris Teknik', talent: 'bahasa' }
  ],
  kuliah_ekonomi: [
    { name: 'Akuntansi Keuangan', talent: 'logika' },
    { name: 'Ekonomi Mikro & Makro', talent: 'logika' },
    { name: 'Manajemen Strategi', talent: 'sosial' },
    { name: 'Statistika Bisnis', talent: 'logika' },
    { name: 'Komunikasi Bisnis', talent: 'bahasa' }
  ],
  kuliah_hukum: [
    { name: 'Hukum Perdata', talent: 'bahasa' },
    { name: 'Hukum Pidana', talent: 'logika' },
    { name: 'Hukum Tata Negara', talent: 'sosial' },
    { name: 'Metodologi Riset Hukum', talent: 'logika' },
    { name: 'Etika & Praktik Peradilan', talent: 'sosial' }
  ],
  kuliah_pendidikan: [
    { name: 'Psikologi Perkembangan', talent: 'sosial' },
    { name: 'Metodologi Pembelajaran', talent: 'bahasa' },
    { name: 'Evaluasi Pendidikan', talent: 'logika' },
    { name: 'Komunikasi & Konseling', talent: 'sosial' },
    { name: 'Praktik Mengajar', talent: 'keterampilan' }
  ],
  kuliah_seni: [
    { name: 'Teori Komunikasi & Media', talent: 'bahasa' },
    { name: 'Estetika & Desain Visual', talent: 'seni' },
    { name: 'Produksi Konten Kreatif', talent: 'keterampilan' },
    { name: 'Jurnalistik & Penulisan', talent: 'bahasa' },
    { name: 'Kajian Budaya Nusantara', talent: 'sosial' }
  ]
};

// Katalog Program Pendidikan Lanjutan: Profesi (1–2 th), S2 Magister (2 th), dan S3 Doktor (3–4 th)
export const GRAD_PROGRAMS = [
  // ===== PROGRAM PROFESI (SETELAH S1 / KEDINASAN SESUAI RUMPUN) =====
  {
    id: 'prof_dokter',
    degreeLevel: 'Profesi',
    name: 'Profesi Dokter (Koas — FK UI / UGM)',
    instName: 'Fakultas Kedokteran (Koas)',
    majorId: 'kedokteran',
    majorLabel: 'Profesi Dokter (dr.)',
    rumpunMatch: ['medis'],
    majorMatch: ['kedokteran'],
    durationYears: 2,
    biaya: 24000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 68,
    minIpk: 2.75,
    allowWorkWhileStudy: false,
    gelar: 'dr.',
    note: 'Pendidikan klinik (koas) 2 tahun untuk meraih gelar Dokter.',
    altTracks: [
      { id: 'beasiswa_lpdp_prof', label: 'Beasiswa Kementerian Kesehatan / LPDP', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.2, desc: 'Gratis biaya koas dengan ikatan pulang 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'prof_apoteker',
    degreeLevel: 'Profesi',
    name: 'Profesi Apoteker (PSPA — ITB / UI / UGM)',
    instName: 'Program Studi Profesi Apoteker',
    majorId: 'farmasi',
    majorLabel: 'Profesi Apoteker (Apt.)',
    rumpunMatch: ['medis'],
    majorMatch: ['farmasi'],
    durationYears: 1,
    biaya: 18000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 64,
    minIpk: 2.75,
    allowWorkWhileStudy: false,
    gelar: 'Apt.',
    note: 'Program 1 tahun untuk meraih Surat Tanda Registrasi Apoteker.',
    altTracks: []
  },
  {
    id: 'prof_psikolog',
    degreeLevel: 'Profesi',
    name: 'Magister Profesi Psikologi (MPsi — UI / UGM)',
    instName: 'Program Profesi Psikologi',
    majorId: 'psikologi',
    majorLabel: 'Psikolog Klinis (Psi.)',
    rumpunMatch: ['medis', 'pendidikan'],
    majorMatch: ['psikologi'],
    durationYears: 2,
    biaya: 22000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 66,
    minIpk: 3.0,
    allowWorkWhileStudy: false,
    gelar: 'M.Psi., Psikolog',
    note: 'Pendidikan profesi psikolog praktik klinis / industri selama 2 tahun.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Beasiswa LPDP Dalam Negeri', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.25, desc: 'Gratis kuliah dengan ikatan pengabdian 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 'prof_ppak',
    degreeLevel: 'Profesi',
    name: 'Pendidikan Profesi Akuntansi (PPAk — UI / UGM / STAN)',
    instName: 'Program Profesi Akuntansi (PPAk)',
    majorId: 'akuntansi',
    majorLabel: 'Akuntan Register (Ak.)',
    rumpunMatch: ['ekonomi'],
    majorMatch: ['akuntansi', 'stan_akuntansi', 'manajemen'],
    durationYears: 1,
    biaya: 16000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 62,
    minIpk: 2.75,
    allowWorkWhileStudy: true,
    gelar: 'Ak., CA',
    note: 'Jalur 1 tahun untuk lisensi Akuntan Register; mendukung kelas malam.',
    altTracks: []
  },
  {
    id: 'prof_pkpa',
    degreeLevel: 'Profesi',
    name: 'Pendidikan Khusus Profesi Advokat (PKPA — PERADI)',
    instName: 'Lembaga PKPA / Fakultas Hukum',
    majorId: 'hukum',
    majorLabel: 'Advokat / Pengacara (S.H., C.L.A.)',
    rumpunMatch: ['hukum'],
    majorMatch: ['hukum'],
    durationYears: 1,
    biaya: 12000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 60,
    minIpk: 2.5,
    allowWorkWhileStudy: true,
    gelar: 'Advokat',
    note: 'Program 1 tahun menuju ujian advokat PERADI; bisa sambil bekerja.',
    altTracks: []
  },
  {
    id: 'prof_ppg',
    degreeLevel: 'Profesi',
    name: 'Pendidikan Profesi Guru (PPG — Kemendikbud)',
    instName: 'LPTK Penyelenggara PPG',
    majorId: 'pgsd',
    majorLabel: 'Guru Profesional (Gr.)',
    rumpunMatch: ['pendidikan', 'seni', 'ekonomi', 'teknik', 'hukum', 'medis'],
    majorMatch: [],
    durationYears: 1,
    biaya: 8000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 56,
    minIpk: 2.75,
    allowWorkWhileStudy: true,
    gelar: 'Gr.',
    note: 'Sertifikasi pendidik profesional 1 tahun untuk semua lulusan S1.',
    altTracks: [
      { id: 'beasiswa_ppg', label: 'Beasiswa PPG Prajabatan Pemerintah', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, reqIpk: 3.0, desc: 'Bebas biaya kuliah dari pemerintah tanpa ikatan pulang LN.' }
    ]
  },

  // ===== PROGRAM S2 (MAGISTER — 2 TAHUN) =====
  {
    id: 's2_ui_dn',
    degreeLevel: 'S2',
    name: 'S2 Magister — Universitas Indonesia (UI)',
    instName: 'Universitas Indonesia (Pascasarjana)',
    majorId: 'manajemen',
    majorLabel: 'Magister (S2 Dalam Negeri)',
    durationYears: 2,
    biaya: 24000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 66,
    minIpk: 2.85,
    allowWorkWhileStudy: true,
    gelar: 'M.Si. / M.M.',
    note: 'Program Magister 2 tahun (tersedia kelas reguler & kelas malam/eksekutif).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Dalam Negeri', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.0, desc: 'Penuh bebas UKT. Ikatan pengabdian 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 's2_itb_ugm_dn',
    degreeLevel: 'S2',
    name: 'S2 Magister — ITB / UGM',
    instName: 'Institut Teknologi Bandung / UGM (S2)',
    majorId: 'informatika',
    majorLabel: 'Magister Sains & Teknologi',
    durationYears: 2,
    biaya: 22000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 68,
    minIpk: 2.9,
    allowWorkWhileStudy: true,
    gelar: 'M.T. / M.Sc.',
    note: 'Riset & terapan 2 tahun di PTN papan atas Indonesia.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Dalam Negeri', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.0, desc: 'Penuh bebas UKT. Ikatan pengabdian 2N (≥2026) / 2N+1 (<2026).' }
    ]
  },
  {
    id: 's2_ut_malam',
    degreeLevel: 'S2',
    name: 'S2 Magister Terbuka — Universitas Terbuka (UT)',
    instName: 'Universitas Terbuka (Pascasarjana)',
    majorId: 'administrasi',
    majorLabel: 'Magister Fleksibel (PJJ / Kelas Malam)',
    durationYears: 2,
    biaya: 12000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 56,
    minIpk: 2.5,
    allowWorkWhileStudy: true,
    gelar: 'M.M. / M.AP.',
    note: 'Kuliah jarak jauh fleksibel 2 tahun, cocok bagi pekerja penuh waktu.',
    altTracks: []
  },
  {
    id: 's2_ln_oxford',
    degreeLevel: 'S2',
    name: 'S2 Master — University of Oxford (Inggris)',
    instName: 'University of Oxford (Postgraduate)',
    majorId: 'ekonomi',
    majorLabel: 'MSc / MPhil (UK)',
    durationYears: 2,
    biaya: 460000000,
    isAbroad: true,
    country: 'Inggris',
    abroadCity: 'Oxford',
    livingCostYearly: 260000000,
    langReq: { inggris: 70 },
    minIntel: 82,
    minIpk: 3.25,
    allowWorkWhileStudy: false,
    gelar: 'M.Sc. (Oxon)',
    note: 'Program Magister riset & kelas dunia di Inggris (2 tahun).',
    altTracks: [
      { id: 'beasiswa_chevening', label: 'Daftar Beasiswa Chevening (UK · S2)', kind: 'beasiswa', fundingType: 'beasiswa_lain', degreeScope: 'S2', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 70 }, reqWorkYears: 2, reqPostS1: true, reqIpk: 3.0, desc: 'Wajib ≥ 2 th pengalaman kerja pasca-S1 (~2.800 jam) & wajib pulang 2 th.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Luar Negeri (S2)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 70 }, reqIpk: 3.2, desc: 'Penuh + biaya hidup. Ikatan pulang 2N = 4 th (≥2026) / 2N+1 = 5 th (<2026).' }
    ]
  },
  {
    id: 's2_ln_nus',
    degreeLevel: 'S2',
    name: 'S2 Master — NUS (Singapura)',
    instName: 'National University of Singapore (Master)',
    majorId: 'informatika',
    majorLabel: 'MSc / MBA (Singapura)',
    durationYears: 2,
    biaya: 280000000,
    isAbroad: true,
    country: 'Singapura',
    abroadCity: 'Singapura',
    livingCostYearly: 160000000,
    langReq: { inggris: 65 },
    minIntel: 78,
    minIpk: 3.1,
    allowWorkWhileStudy: false,
    gelar: 'M.Sc.',
    note: 'Program Magister unggulan Asia di Singapura (2 tahun).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Luar Negeri (S2)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 65 }, reqIpk: 3.1, desc: 'Penuh + biaya hidup. Ikatan pulang 2N = 4 th (≥2026) / 2N+1 = 5 th (<2026).' }
    ]
  },
  {
    id: 's2_ln_utokyo',
    degreeLevel: 'S2',
    name: 'S2 Master — University of Tokyo (Jepang)',
    instName: 'University of Tokyo (Graduate School)',
    majorId: 'informatika',
    majorLabel: 'Master of Engineering / Science',
    durationYears: 2,
    biaya: 160000000,
    isAbroad: true,
    country: 'Jepang',
    abroadCity: 'Tokyo',
    livingCostYearly: 130000000,
    langReq: { inggris: 55 },
    minIntel: 78,
    minIpk: 3.1,
    allowWorkWhileStudy: false,
    gelar: 'M.Eng.',
    note: 'Program Magister riset di Tokyo (2 tahun).',
    altTracks: [
      { id: 'beasiswa_mext', label: 'Daftar Beasiswa MEXT Jepang (S2)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqIpk: 3.1, desc: 'Penuh pemerintah Jepang, bebas ikatan pulang.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Luar Negeri (S2)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqIpk: 3.1, desc: 'Penuh + biaya hidup. Ikatan pulang 2N = 4 th (≥2026) / 2N+1 = 5 th (<2026).' }
    ]
  },
  {
    id: 's2_ln_tum',
    degreeLevel: 'S2',
    name: 'S2 Master — TU Munich (Jerman)',
    instName: 'Technical University of Munich (Master)',
    majorId: 'informatika',
    majorLabel: 'M.Sc. Engineering / CS (Jerman)',
    durationYears: 2,
    biaya: 28000000,
    isAbroad: true,
    country: 'Jerman',
    abroadCity: 'Berlin',
    livingCostYearly: 155000000,
    langReq: { jerman_arab: 45 },
    minIntel: 76,
    minIpk: 3.1,
    allowWorkWhileStudy: false,
    gelar: 'M.Sc.',
    note: 'UKT sangat hemat; jalur mandiri wajib deposit Blocked Account (~Rp 205 jt). Job-Seeker 2 th.',
    altTracks: [
      { id: 'beasiswa_daad', label: 'Daftar Beasiswa DAAD Jerman (S2)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqIpk: 3.1, desc: 'Penuh tanpa syarat Blocked Account & bebas ikatan pulang.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Luar Negeri (S2)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { jerman_arab: 45 }, reqIpk: 3.1, desc: 'Penuh + biaya hidup.' }
    ]
  },
  {
    id: 's2_ln_uoft',
    degreeLevel: 'S2',
    name: 'S2 Master — University of Toronto (Kanada)',
    instName: 'University of Toronto (Graduate School)',
    majorId: 'manajemen',
    majorLabel: 'M.Sc. / MBA (Kanada)',
    durationYears: 2,
    biaya: 380000000,
    isAbroad: true,
    country: 'Kanada',
    abroadCity: 'Toronto',
    livingCostYearly: 185000000,
    langReq: { inggris: 60 },
    minIntel: 78,
    minIpk: 3.15,
    allowWorkWhileStudy: false,
    gelar: 'M.Sc.',
    note: 'PGWP terbuka 3 th & jalur PR cepat (3 th kerja!).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Luar Negeri (S2)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 60 }, reqIpk: 3.15, desc: 'Penuh + biaya hidup.' }
    ]
  },
  {
    id: 's2_ln_auckland',
    degreeLevel: 'S2',
    name: 'S2 Master — Univ. of Auckland (Selandia Baru)',
    instName: 'University of Auckland (Postgraduate)',
    majorId: 'manajemen',
    majorLabel: 'Master (NZ)',
    durationYears: 2,
    biaya: 290000000,
    isAbroad: true,
    country: 'Selandia Baru',
    abroadCity: 'Auckland',
    livingCostYearly: 160000000,
    langReq: { inggris: 55 },
    minIntel: 72,
    minIpk: 3.0,
    allowWorkWhileStudy: false,
    gelar: 'M.Sc.',
    note: 'Post-Study Work Visa terbuka 3 th di Selandia Baru.',
    altTracks: [
      { id: 'beasiswa_manaaki', label: 'Daftar Manaaki NZ Scholarship (S2)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 55 }, reqIpk: 3.0, desc: 'Penuh pemerintah NZ + wajib pulang 2 th.' }
    ]
  },

  // ===== PROGRAM S3 (DOKTOR — 3–4 TAHUN) =====
  {
    id: 's3_ui_dn',
    degreeLevel: 'S3',
    name: 'S3 Doktor — Universitas Indonesia / UGM',
    instName: 'Sekolah Pascasarjana Doktor (UI / UGM)',
    majorId: 'manajemen',
    majorLabel: 'Doktor (Ph.D. / Dr.)',
    durationYears: 3,
    biaya: 30000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 76,
    minIpk: 3.25,
    allowWorkWhileStudy: true,
    gelar: 'Dr.',
    note: 'Program riset doktoral 3 tahun (termasuk jalur riset bagi dosen/pekerja).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Doktor (DN)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.25, desc: 'Penuh bebas UKT. Ikatan pengabdian 2N = 6 th (≥2026) / 2N+1 = 7 th (<2026).' }
    ]
  },
  {
    id: 's3_itb_dn',
    degreeLevel: 'S3',
    name: 'S3 Doktor Sains & Rekayasa — ITB',
    instName: 'Institut Teknologi Bandung (Doktor)',
    majorId: 'informatika',
    majorLabel: 'Doktor Sains & Teknologi',
    durationYears: 3,
    biaya: 28000000,
    isAbroad: false,
    country: 'Indonesia',
    minIntel: 78,
    minIpk: 3.25,
    allowWorkWhileStudy: true,
    gelar: 'Dr.',
    note: 'Program doktoral riset laboratorium & publikasi internasional (3 tahun).',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Doktor (DN)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: false, reqIpk: 3.25, desc: 'Penuh bebas UKT. Ikatan pengabdian 2N = 6 th (≥2026) / 2N+1 = 7 th (<2026).' }
    ]
  },
  {
    id: 's3_ln_harvard',
    degreeLevel: 'S3',
    name: 'S3 Ph.D. — Harvard University (Amerika Serikat)',
    instName: 'Harvard Graduate School of Arts & Sciences',
    majorId: 'ekonomi',
    majorLabel: 'Doctor of Philosophy (Ph.D.)',
    durationYears: 4,
    biaya: 520000000,
    isAbroad: true,
    country: 'Amerika Serikat',
    abroadCity: 'Cambridge, MA',
    livingCostYearly: 310000000,
    langReq: { inggris: 78 },
    minIntel: 88,
    minIpk: 3.5,
    allowWorkWhileStudy: false,
    gelar: 'Ph.D.',
    note: 'Program riset doktoral penuh 4 tahun di Ivy League AS.',
    altTracks: [
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Doktor (LN)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 75 }, reqIpk: 3.4, desc: 'Penuh + biaya hidup. Ikatan pulang 2N = 8 th (≥2026) / 2N+1 = 9 th (<2026).' },
      { id: 'beasiswa_fulbright', label: 'Daftar Beasiswa Fulbright Ph.D. (AS)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'wajib_pulang_2th', freeTuition: true, coversLiving: true, reqLang: { inggris: 75 }, reqIpk: 3.35, desc: 'Penuh pemerintah AS + wajib pulang 2 tahun.' }
    ]
  },
  {
    id: 's3_ln_utokyo',
    degreeLevel: 'S3',
    name: 'S3 Ph.D. — University of Tokyo (Jepang)',
    instName: 'University of Tokyo (Doctoral Program)',
    majorId: 'informatika',
    majorLabel: 'Doctor of Philosophy (Ph.D.)',
    durationYears: 3,
    biaya: 170000000,
    isAbroad: true,
    country: 'Jepang',
    abroadCity: 'Tokyo',
    livingCostYearly: 130000000,
    langReq: { inggris: 60 },
    minIntel: 82,
    minIpk: 3.3,
    allowWorkWhileStudy: false,
    gelar: 'Ph.D.',
    note: 'Program doktoral riset 3 tahun di Jepang.',
    altTracks: [
      { id: 'beasiswa_mext', label: 'Daftar Beasiswa MEXT Doktor (Jepang)', kind: 'beasiswa', fundingType: 'beasiswa_lain', bondRule: 'bebas', freeTuition: true, coversLiving: true, reqIpk: 3.25, desc: 'Penuh pemerintah Jepang, bebas ikatan pulang.' },
      { id: 'beasiswa_lpdp', label: 'Daftar Beasiswa LPDP Doktor (LN)', kind: 'beasiswa', fundingType: 'lpdp', freeTuition: true, coversLiving: true, reqLang: { inggris: 60 }, reqIpk: 3.3, desc: 'Penuh + biaya hidup. Ikatan pulang 2N = 6 th (≥2026) / 2N+1 = 7 th (<2026).' }
    ]
  }
];

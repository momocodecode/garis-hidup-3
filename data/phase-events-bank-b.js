// Bank Kejadian Interaktif Fase Kuliah (32), Dewasa (32), Lansia (32)
// + 18 Kejadian Rantai Dampak Lanjutan ("Gara-gara keputusanmu di umur X...")

function ev(id, phase, category, title, prompt, choices, cond = null, priority = 0) {
  return { id, phase, category, title, prompt, choices, cond, priority };
}

function ch(label, hint, outcomeText, opts = {}) {
  return {
    label,
    hint,
    outcomeText,
    tone: opts.tone || 'normal',
    stats: opts.stats || {},
    cash: opts.cash || 0,
    cashCat: opts.cashCat || 'Lainnya',
    relGroup: opts.relGroup || null,
    relDelta: opts.relDelta || 0,
    addFlag: opts.addFlag || null,
    chain: opts.chain || null
  };
}

export const PHASE_EVENTS_B = [
  // =========================================================================
  // FASE 5: KULIAH / DEWASA MUDA (19–23 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('kul_01', 'kuliah', 'sekolah', 'Tawaran Asisten Dosen / Praktikum',
    'Dosen mata kuliah inti menawariku menjadi asisten praktikum semester ini. Honornya sederhana, tapi pengalamannya sangat dihargai.',
    [
      ch('Terima dan atur jadwal kuliah dengan ketat', 'Gratis · Risiko padat · +Cerdas besar, +Honor',
        'Mengajar adik tingkat mengasah pemahamanku dan namaku makin dikenal para dosen!',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 6, stres: 5, kebahagiaan: 6 }, cash: 1200000, cashCat: 'Gaji', addFlag: 'kuliah_asdos',
          chain: { eventId: 'chain_asdos_rekomendasi_kerja', delayYears: 3, summary: 'menjadi asisten praktikum yang tekun saat kuliah' } }),
      ch('Tolak sopan demi menjaga fokus nilai & istirahat', 'Gratis · Aman · -Stres',
        'Jadwalku tetap longgar dan kesehatanku terjaga tanpa begadang koreksi laporan.',
        { tone: 'normal', stats: { stres: -5, kesehatan: 3 } })
    ]),
  ev('kul_02', 'kuliah', 'keuangan', 'Akhir Bulan Anak Kos',
    'Kiriman atau gajian masih seminggu lagi, sementara saldo dompet menipis dan teman mengajak makan di restoran.',
    [
      ch('Masak telur dan sayur di kos sambil hemat ketat', 'Biaya sangat kecil · +Disiplin, +Sehat',
        'Aku berhasil melewati akhir bulan tanpa berutang sepeser pun dan makin jago memasak hemat.',
        { tone: 'good', stats: { disiplin: 7, kesehatan: 3 }, cash: -40000, cashCat: 'Gaya Hidup' }),
      ch('Ikut makan mahal pakai dana talangan teman', 'Biaya sedang · Risiko utang & stres',
        'Makanannya memang lezat, tapi awal bulan depan langsung terpotong bayar utang.',
        { tone: 'warn', stats: { kebahagiaan: 4, stres: 5, disiplin: -4 }, cash: -220000, cashCat: 'Gaya Hidup' })
    ]),
  ev('kul_03', 'kuliah', 'karier', 'Program Magang Industri 3 Bulan',
    'Ada lowongan magang di perusahaan ternama yang sangat kompetitif. Jam kerjanya penuh tapi ilmunya nyata.',
    [
      ch('Lamar dengan portofolio terbaik dan jalani serius', 'Biaya transport · Risiko lelah · +Cerdas, +Uang saku',
        'Atasan memuji kecepatan belajarku dan memberi surat referensi kuat untuk melamar kerja!',
        { tone: 'good', stats: { kecerdasan: 7, disiplin: 7, stres: 6, kebahagiaan: 6 }, cash: 2500000, cashCat: 'Gaji', addFlag: 'kuliah_magang_top',
          chain: { eventId: 'chain_magang_tawaran_kerja', delayYears: 2, summary: 'menunjukkan kinerja magang gemilang di usia muda' } }),
      ch('Nikmati liburan semester dulu di rumah', 'Gratis · -Stres besar, +Relasi keluarga',
        'Liburan bersama keluarga mengisi ulang energiku sepenuhnya.',
        { tone: 'good', stats: { stres: -9, kebahagiaan: 7 }, relGroup: 'parents', relDelta: 6 })
    ]),
  ev('kul_04', 'kuliah', 'pertemanan', 'Rekan Kerja Kelompok Pasif',
    'Dua hari sebelum presentasi besar, satu anggota kelompokku belum mengirim bagiannya sama sekali.',
    [
      ch('Hubungi tegas, bagi ulang bagian kritis, lalu presentasikan rapi', 'Gratis · Risiko stres · +Cerdas, +Disiplin',
        'Presentasi tetap berjalan gemilang dan dosen menghargai kepemimpinanku.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, stres: 5 } }),
      ch('Biarkan bagiannya kosong biar dinilai apa adanya', 'Gratis · Risiko nilai kelompok anjlok',
        'Dosen kecewa karena presentasi tidak utuh dan nilai satu tim ikut terpangkas.',
        { tone: 'warn', stats: { stres: 4, kebahagiaan: -4 } })
    ]),
  ev('kul_05', 'kuliah', 'asmara', 'Kenalan Akrab di Organisasi / Komunitas',
    'Setelah beberapa bulan bekerja sama di kepanitiaan, ada seseorang yang selalu nyaman diajak bertukar pikiran hingga larut.',
    [
      ch('Ajak ngopi berdua dan kenali lebih dekat dengan jujur', 'Biaya kecil · +Bahagia besar, -Stres',
        'Obrolan kami mengalir hangat tanpa canggung, memberi semangat baru setiap hari.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -6, penampilan: 3 }, cash: -90000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 8 }),
      ch('Jaga batas profesional sebagai rekan kegiatan saja', 'Gratis · Aman · Fokus target',
        'Kerja sama kami tetap solid tanpa potensi drama pribadi.',
        { tone: 'normal', stats: { disiplin: 4 } })
    ]),
  ev('kul_06', 'kuliah', 'kesehatan', 'Begadang Menjelang Tenggat Proyek',
    'Laporan akhir harus dikumpulkan besok pagi, tapi masih ada beberapa halaman analisis tersisa.',
    [
      ch('Kerjakan terstruktur dari sore lalu tidur minimal 6 jam', 'Gratis · Risiko rendah · +Sehat, +Cerdas',
        'Tugas selesai rapi tanpa salah ketik dan badanku tetap bugar keesokan harinya.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, kesehatan: 3 } }),
      ch('Begadang total sampai subuh ditemani mi instan', 'Biaya kecil · Risiko sakit/stres',
        'Laporan selesai tepat waktu, tapi esok sore aku demam kelelahan.',
        { tone: 'warn', stats: { kecerdasan: 4, kesehatan: -7, stres: 8 }, cash: -25000, cashCat: 'Gaya Hidup' })
    ]),
  ev('kul_07', 'kuliah', 'keuangan', 'Ajakan Bisnis Patungan Teman Kos',
    'Teman mengajak patungan membuka kedai minuman kekinian di dekat gerbang kampus.',
    [
      ch('Hitung modal matang dan ikut porsi kecil yang aman', 'Modal sedang · Peluang untung/rugi · +Pengalaman',
        'Bulan-bulan pertama ramai mahasiswa! Aku belajar pembukuan nyata dan memetik laba lumayan.',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 6, stres: 4 }, cash: 1800000, cashCat: 'Lainnya', addFlag: 'kuliah_bisnis_kecil' }),
      ch('Tolak sopan karena modal daruratku belum cukup', 'Gratis · Aman · Kas terlindungi',
        'Aku memilih menjaga dana darurat dan fokus menyelesaikan studi tepat waktu.',
        { tone: 'normal', stats: { disiplin: 5, stres: -2 } })
    ]),
  ev('kul_08', 'kuliah', 'lingkungan', 'KKN / Pengabdian Masyarakat di Desa',
    'Selama sebulan aku tinggal di desa mendampingi warga mengelola pemasaran produk UMKM lokal.',
    [
      ch('Turun aktif bantu foto produk dan pembukuan warga', 'Biaya kecil · Risiko lelah · +Empati besar, +Cerdas',
        'Warga desa sangat terharu saat pesanan keripik mereka mulai berdatangan. Pengalaman tak terlupakan!',
        { tone: 'good', stats: { empati: 10, kecerdasan: 6, kebahagiaan: 9 }, cash: -150000, cashCat: 'Lainnya', addFlag: 'kuliah_kkn_sukses',
          chain: { eventId: 'chain_kkn_relasi_desa', delayYears: 8, summary: 'membantu warga desa mengembangkan UMKM saat KKN' } }),
      ch('Jalani tugas standar kelompok sesuai jadwal saja', 'Gratis · Aman · Cukup baik',
        'Program berjalan lancar dan aku pulang membawa banyak cerita seru.',
        { tone: 'normal', stats: { kebahagiaan: 5, empati: 3 } })
    ]),
  ev('kul_09', 'kuliah', 'sekolah', 'Lomba Kompetisi Nasional / Hackathon',
    'Ada lomba inovasi tingkat nasional berhadiah jutaan rupiah dan sertifikat prestasi.',
    [
      ch('Bentuk tim solid dan persiapkan prototipe serius', 'Biaya pendaftaran · Risiko stres · +Hadiah, +Cerdas',
        'Presentasi kami memukau dewan juri! Tim kami membawa pulang juara dan hadiah uang.',
        { tone: 'good', stats: { kecerdasan: 9, kreativitas: 7, kebahagiaan: 9, stres: 5 }, cash: 3000000, cashCat: 'Hadiah Lomba', addFlag: 'kuliah_juara_nasional' }),
      ch('Datang menonton finalnya saja buat belajar', 'Gratis · Santai · +Wawasan',
        'Aku mencatat banyak ide segar tanpa tertekan tenggat lomba.',
        { tone: 'normal', stats: { kecerdasan: 3, kreativitas: 3 } })
    ]),
  ev('kul_10', 'kuliah', 'keluarga', 'Rindu Rumah di Tengah Semester',
    'Sudah berbulan-bulan sibuk hingga jarang menelepon {ibu} dan {ayah}. Malam ini suasana kamar terasa sepi.',
    [
      ch('Telepon video panjang dan rencanakan pulang saat libur', 'Gratis · Risiko rendah · +Bahagia, +Relasi besar',
        'Mendengar suara tawa orang tua langsung mengobati rasa rinduku.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -7 }, relGroup: 'parents', relDelta: 9 }),
      ch('Kirim pesan singkat saja karena masih banyak tugas', 'Gratis · Singkat · Fokus',
        'Ibu membalas doa singkat agar aku selalu menjaga kesehatan.',
        { tone: 'normal', stats: { stres: -1 }, relGroup: 'parents', relDelta: 2 })
    ]),
  ev('kul_11', 'kuliah', 'karier', 'Kursus Sertifikasi Keahlian Tambahan',
    'Ada kelas sertifikasi keterampilan digital/bahasa yang banyak dicari perusahaan besar.',
    [
      ch('Ikut kelasnya sampai lulus ujian sertifikat', 'Biaya sedang · +Cerdas besar, +Peluang karier',
        'Sertifikat baruku langsung mempercantik CV dan meningkatkan rasa percaya diriku.',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 6 }, cash: -650000, cashCat: 'Pendidikan', addFlag: 'kuliah_sertifikasi' }),
      ch('Belajar gratis dari video dan artikel internet saja', 'Gratis · Hemat · +Cerdas sedang',
        'Meski tanpa sertifikat resmi, keterampilanku tetap bertambah tanpa keluar biaya.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 4 } })
    ]),
  ev('kul_12', 'kuliah', 'kesehatan', 'Olahraga Rutin di Tengah Kesibukan',
    'Berat badan dan stamina mulai terasa berubah karena terlalu sering duduk di depan meja.',
    [
      ch('Rutin lari sore atau bulu tangkis dua kali seminggu', 'Biaya kecil · +Sehat besar, -Stres, +Penampilan',
        'Tidurku jauh lebih nyenyak dan badanku kembali bugar bertenaga.',
        { tone: 'good', stats: { kesehatan: 8, penampilan: 5, stres: -7 }, cash: -80000, cashCat: 'Kesehatan' }),
      ch('Nanti saja setelah semester ini selesai', 'Gratis · Risiko stamina turun',
        'Menjelang akhir tahun aku lebih gampang masuk angin saat cuaca berubah.',
        { tone: 'warn', stats: { kesehatan: -5, stres: 3 } })
    ]),
  ev('kul_13', 'kuliah', 'keuangan', 'Mulai Mengenal Investasi Reksadana / SBN',
    'Setelah menyisihkan sebagian pemasukan, aku tertarik memutar dana agar tidak tergerus inflasi.',
    [
      ch('Pelajari risikonya dulu lalu mulai dari instrumen aman', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'Kebiasaan menyisihkan sebagian dana sejak awal usia 20-an menjadi fondasi keuanganku.',
        { tone: 'good', stats: { kecerdasan: 6, disiplin: 7, stres: -3 }, addFlag: 'kuliah_investasi_dini' }),
      ch('Tergiur ikut koin/saham gorengan demi untung kilat', 'Biaya berisiko tinggi · Rawan rugi besar',
        'Harganya anjlok tajam dalam seminggu! Pelajaran mahal agar tidak berinvestasi karena ikut-ikutan.',
        { tone: 'bad', stats: { stres: 10, kebahagiaan: -8, kecerdasan: 2 }, cash: -1200000, cashCat: 'Lainnya' })
    ]),
  ev('kul_14', 'kuliah', 'pertemanan', 'Teman Meminjam Uang Darurat',
    'Teman dekatku sedang kehabisan uang untuk membayar sewa kos dan memohon pinjaman sementara.',
    [
      ch('Pinjamkan jumlah yang sanggup kuikhlaskan dengan jelas', 'Biaya sedang · Risiko telat kembali · +Empati, +Relasi',
        'Ia sangat terharu atas bantuanku dan beberapa bulan kemudian melunasinya tepat waktu.',
        { tone: 'good', stats: { empati: 8, kebahagiaan: 5 }, cash: -350000, cashCat: 'Lainnya', relGroup: 'friends', relDelta: 12,
          chain: { eventId: 'chain_teman_utang_balas_budi', delayYears: 5, summary: 'menolong teman membayar kos saat kesulitan di usia muda' } }),
      ch('Tolak halus karena danaku juga pas-pasan', 'Gratis · Aman · Kas utuh',
        'Ia memahami kondisiku meski tampak masih bingung mencari solusi lain.',
        { tone: 'normal', stats: { disiplin: 4 }, relGroup: 'friends', relDelta: -2 })
    ], { minCash: 500000 }),
  ev('kul_15', 'kuliah', 'sekolah', 'Seminar Internasional / Kuliah Tamu',
    'Seorang praktisi kelas dunia datang menjadi pembicara di auditorium utama.',
    [
      ch('Datang lebih awal dan catat poin penting karier', 'Gratis · Risiko rendah · +Cerdas, +Inspirasi',
        'Wawasanku terbuka lebar tentang standar kerja global dan peluang beasiswa.',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 5 } }),
      ch('Pilih istirahat siang di kamar', 'Gratis · Santai · -Stres',
        'Tenagaku pulih kembali untuk menghadapi kelas sore.',
        { tone: 'normal', stats: { stres: -4, kesehatan: 2 } })
    ]),
  ev('kul_16', 'kuliah', 'karier', 'Merapikan CV dan Profil Profesional',
    'Banyak teman seangkatan mulai melamar magang dan pekerjaan pertama. CV-ku masih sangat sederhana.',
    [
      ch('Rombak CV, minta ulasan senior, dan latihan wawancara', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'CV-ku terlihat jauh lebih profesional dan langsung menarik beberapa panggilan wawancara.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, penampilan: 3 }, addFlag: 'cv_siap_kerja' }),
      ch('Pakai template standar saja asal cepat kirim', 'Gratis · Cepat · Hasil biasa',
        'Lumayan menghemat waktu, meski tingkat respons lamaran belum tinggi.',
        { tone: 'normal', stats: { stres: -1 } })
    ]),
  ev('kul_17', 'kuliah', 'lingkungan', 'Menjadi Relawan Bencana / Donor Darah',
    'PMI dan komunitas pemuda membuka posko donor darah serta penggalangan bantuan sosial.',
    [
      ch('Ikut donor darah dan bantu logistik setengah hari', 'Gratis · Risiko lemas sebentar · +Empati besar, +Sehat',
        'Hati terasa damai mengetahui setetes darahku bisa menyelamatkan nyawa orang lain.',
        { tone: 'good', stats: { empati: 9, kebahagiaan: 8, kesehatan: 3 } }),
      ch('Bagikan infonya ke grup teman saja', 'Gratis · Aman · Ringan',
        'Beberapa temanku ikut tergerak datang mendonor.',
        { tone: 'normal', stats: { empati: 3 } })
    ]),
  ev('kul_18', 'kuliah', 'keluarga', 'Adik / Keluarga Meminta Saran Pendidikan',
    'Anggota keluarga yang lebih muda menelponku meminta masukan soal jurusan sekolah dan cara belajar.',
    [
      ch('Luangkan waktu berdiskusi panjang dan kirim bahan belajar', 'Gratis · +Relasi besar, +Bahagia',
        'Mereka merasa sangat terbantu dan bangga menjadikanku panutan keluarga.',
        { tone: 'good', stats: { kebahagiaan: 7, empati: 6 }, relGroup: 'parents', relDelta: 7 }),
      ch('Kirim saran ringkas lewat pesan teks', 'Gratis · Praktis',
        'Saran singkatku tetap menjadi pegangan awal bagi mereka.',
        { tone: 'normal', stats: { empati: 2 }, relGroup: 'parents', relDelta: 2 })
    ]),
  ev('kul_19', 'kuliah', 'kesehatan', 'Pola Makan Tidak Teratur Karena Sibuk',
    'Sering melewatkan sarapan dan makan tengah malam membuat perutku mulai terasa perih.',
    [
      ch('Perbaiki jam makan dan siapkan stok buah/oat di kamar', 'Biaya kecil · +Sehat besar, +Disiplin',
        'Asam lambungku reda dan aku tidak lagi lemas di tengah jam padat.',
        { tone: 'good', stats: { kesehatan: 7, disiplin: 5, stres: -3 }, cash: -120000, cashCat: 'Kesehatan' }),
      ch('Minum obat maag warung saja tiap kambuh', 'Biaya kecil · Risiko makin parah',
        'Rasa perihnya hilang sebentar lalu kembali muncul setiap kali aku telat makan.',
        { tone: 'warn', stats: { kesehatan: -5, stres: 4 }, cash: -35000, cashCat: 'Kesehatan' })
    ]),
  ev('kul_20', 'kuliah', 'keuangan', 'Kerja Lepas Akhir Pekan',
    'Ada pekerjaan lepas akhir pekan menjaga pameran/mengajar privat selama dua hari.',
    [
      ch('Ambil demi menambah kas dan melatih komunikasi', 'Gratis · Risiko capek · +Uang, +Percaya diri',
        'Kakiku pegal, tapi pulang membawa honor bersih yang sangat membantu biaya hidup!',
        { tone: 'good', stats: { kebahagiaan: 6, disiplin: 4, stres: 3 }, cash: 650000, cashCat: 'Gaji' }),
      ch('Gunakan akhir pekan untuk istirahat total', 'Gratis · -Stres besar, +Sehat',
        'Senin pagi aku kembali beraktivitas dengan pikiran jernih.',
        { tone: 'normal', stats: { stres: -7, kesehatan: 4 } })
    ]),
  ev('kul_21', 'kuliah', 'pertemanan', 'Perjalanan Singkat Bareng Sahabat',
    'Mumpung libur panjang, sahabat-sahabat mengajak jalan hemat naik kereta ke kota wisata terdekat.',
    [
      ch('Ikut dengan anggaran patungan hemat', 'Biaya sedang · +Bahagia besar, -Stres, +Relasi',
        'Tawa di gerbong kereta dan foto matahari terbit bersama menjadi kenangan paling indah di masa mudaku.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -10 }, cash: -450000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 10 }),
      ch('Tidak ikut karena sedang menabung target besar', 'Gratis · +Disiplin, kas utuh',
        'Tabunganku tetap aman sesuai rencana jangka panjang.',
        { tone: 'normal', stats: { disiplin: 6, kebahagiaan: -1 } })
    ]),
  ev('kul_22', 'kuliah', 'sekolah', 'Skripsi / Tugas Akhir Mulai Dikerjakan',
    'Dosen pembimbing menyetujui topik awal penelitianku namun meminta revisi kerangka teori yang cukup detail.',
    [
      ch('Kerjakan konsisten 1 halaman per hari tanpa menunda', 'Gratis · Risiko stres ringan · +Cerdas besar, +Disiplin',
        'Bimbingan berjalan mulus! Dosen pembimbing memuji ketekunanku.',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 8, stres: 3 } }),
      ch('Tunda dulu sampai mendekati tenggat', 'Gratis · Risiko stres berat di akhir',
        'Aku sempat panik mengejar revisi beruntun di minggu-minggu terakhir.',
        { tone: 'warn', stats: { stres: 10, kesehatan: -4, disiplin: -4 } })
    ]),
  ev('kul_23', 'kuliah', 'karier', 'Panggilan Wawancara Pertama',
    'Sebuah perusahaan mengundangku wawancara kerja awal. Aku sedikit gugup namun bersemangat.',
    [
      ch('Riset profil perusahaan dan latihan menjawab kasus nyata', 'Gratis · Risiko deg-degan · +Cerdas, +Peluang',
        'Pewawancara terkesan dengan kesiapanku dan memberikan umpan balik sangat positif!',
        { tone: 'good', stats: { kecerdasan: 6, penampilan: 4, kebahagiaan: 7 } }),
      ch('Datang santai mengandalkan improvisasi', 'Gratis · Risiko kurang siap',
        'Beberapa pertanyaan teknis sempat membuatku terbata, jadi pelajaran berharga untuk wawancara berikutnya.',
        { tone: 'normal', stats: { kecerdasan: 2, stres: 4 } })
    ]),
  ev('kul_24', 'kuliah', 'keuangan', 'Laptop Mulai Lemot Saat Dibutuhkan',
    'Perangkat kerja/belajarku sering hang saat membuka banyak dokumen sekaligus.',
    [
      ch('Servis bersih dan tambah RAM secukupnya', 'Biaya sedang · Hemat · +Produktivitas',
        'Performa kembali ngebut tanpa harus membeli perangkat baru yang mahal!',
        { tone: 'good', stats: { kecerdasan: 3, stres: -5, disiplin: 4 }, cash: -550000, cashCat: 'Gaya Hidup' }),
      ch('Tahan dulu sambil rajin mencadangkan berkas', 'Gratis · Risiko agak lambat',
        'Kas tetap aman walau sesekali harus bersabar menunggu layar terbuka.',
        { tone: 'normal', stats: { stres: 3, disiplin: 2 } })
    ]),
  ev('kul_25', 'kuliah', 'lingkungan', 'Komunitas Bahasa Asing Akhir Pekan',
    'Di taman kota ada klub percakapan Bahasa Inggris/Jepang gratis tiap Minggu pagi.',
    [
      ch('Beranikan diri gabung dan berbicara meski terbata', 'Gratis · Risiko malu awal · +Cerdas besar, +Relasi',
        'Setelah tiga pertemuan, lidahku jauh lebih luwes dan aku dapat banyak teman baru!',
        { tone: 'good', stats: { kecerdasan: 7, kebahagiaan: 6 }, relGroup: 'friends', relDelta: 6 }),
      ch('Dengarkan dari jauh dulu lain kali baru ikut', 'Gratis · Aman',
        'Aku menyimak suasana hangat mereka dari kejauhan.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ]),
  ev('kul_26', 'kuliah', 'asmara', 'Pertanyaan Arah Masa Depan Bersama',
    'Obrolan hangat malam ini tiba-tiba mengarah pada rencana karier dan tempat tinggal lima tahun ke depan.',
    [
      ch('Bicarakan jujur impian dan batas kemampuan masing-masing', 'Gratis · Risiko serius · +Relasi, -Stres',
        'Keterbukaan membuat hati jauh lebih tenang dan saling mendukung.',
        { tone: 'good', stats: { kebahagiaan: 6, stres: -5, integritas: 5 }, relGroup: 'partner', relDelta: 9 }),
      ch('Alihkan dengan candaan karena belum siap bicara serius', 'Gratis · Santai · Risiko ragu',
        'Suasana kembali cair walau pertanyaan itu masih mengambang.',
        { tone: 'normal', stats: { stres: 2 }, relGroup: 'partner', relDelta: -2 })
    ], { hasPartner: true }),
  ev('kul_27', 'kuliah', 'kesehatan', 'Cek Kesehatan Gigi & Mata Tahunan',
    'Sudah lama aku tidak memeriksakan kesehatan gigi dan mata karena merasa baik-baik saja.',
    [
      ch('Periksa rutin untuk pencegahan dini', 'Biaya kecil · +Sehat, +Penampilan',
        'Karang gigi dibersihkan dan kondisi kesehatanku dinyatakan sangat baik.',
        { tone: 'good', stats: { kesehatan: 6, penampilan: 5 }, cash: -180000, cashCat: 'Kesehatan' }),
      ch('Tunda dulu selama belum ada keluhan', 'Gratis · Hemat · Risiko terlambat',
        'Uang tetap utuh untuk kebutuhan bulanan lainnya.',
        { tone: 'normal', stats: { kesehatan: -1 } })
    ]),
  ev('kul_28', 'kuliah', 'keluarga', 'Mengirim Oleh-Oleh Kecil untuk Orang Tua',
    'Aku baru mendapat honor kecil dan melihat makanan khas kesukaan {ibu} di jalan.',
    [
      ch('Beli dan kirimkan ke rumah dengan pesan manis', 'Biaya kecil · +Relasi besar, +Bahagia',
        'Ibu langsung menelepon sambil tertawa haru. Rasanya hangat sekali bisa mulai membahagiakan mereka.',
        { tone: 'good', stats: { kebahagiaan: 9, empati: 6 }, cash: -120000, cashCat: 'Lainnya', relGroup: 'parents', relDelta: 10 }),
      ch('Simpan uangnya dulu untuk kebutuhan darurat', 'Gratis · +Disiplin',
        'Aku tetap menelepon menanyakan kabar mereka malam itu.',
        { tone: 'normal', stats: { disiplin: 4 }, relGroup: 'parents', relDelta: 3 })
    ]),
  ev('kul_29', 'kuliah', 'pertemanan', 'Reuni Kecil Teman SMA',
    'Teman-teman SMA mengajak buka bersama atau makan siang reuni saat liburan tiba.',
    [
      ch('Hadir apa adanya tanpa gengsi dan saling menyemangati', 'Biaya kecil · +Bahagia besar, -Stres',
        'Menyenangkan sekali melihat semua teman bertumbuh di jalur masing-masing.',
        { tone: 'good', stats: { kebahagiaan: 9, stres: -7 }, cash: -110000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 8 }),
      ch('Titip salam di grup karena sedang mengejar target', 'Gratis · Hemat · Fokus',
        'Mereka tetap mengirim foto bersama yang membuatku ikut tersenyum.',
        { tone: 'normal', stats: { disiplin: 4 } })
    ]),
  ev('kul_30', 'kuliah', 'karier', 'Membuat Portofolio Publik Daring',
    'Banyak rekruter kini melihat hasil karya nyata, tulisan, atau proyek yang dipublikasikan secara terbuka.',
    [
      ch('Rangkum tiga karya terbaikku dengan penjelasan rapi', 'Gratis · Risiko waktu tersita · +Cerdas, +Kreatif',
        'Portofolioku langsung mendapat pujian dari beberapa profesional di bidang yang kuminati!',
        { tone: 'good', stats: { kecerdasan: 6, kreativitas: 7, disiplin: 5 }, addFlag: 'portofolio_kuat' }),
      ch('Simpan saja di folder pribadi dulu', 'Gratis · Aman · Cepat',
        'Arsip karyaku tetap rapi tersimpan di komputer.',
        { tone: 'normal', stats: { disiplin: 2 } })
    ]),
  ev('kul_31', 'kuliah', 'keuangan', 'Menolak Ajakan Gaya Hidup di Luar Kemampuan',
    'Lingkungan pergaulan baru sering memamerkan pakaian dan gawai mahal.',
    [
      ch('Tetap tampil rapi sederhana sesuai kemampuan sendiri', 'Gratis · +Integritas, +Disiplin, -Stres',
        'Aku merasa jauh lebih bebas dan percaya diri tanpa terbebani gengsi.',
        { tone: 'good', stats: { disiplin: 7, integritas: 6, stres: -5, kebahagiaan: 5 } }),
      ch('Beli barang mahal biar setara dengan mereka', 'Biaya besar · Risiko kas jebol',
        'Pujiannya cuma bertahan dua hari, sedangkan tagihannya terasa berat berbulan-bulan.',
        { tone: 'warn', stats: { penampilan: 5, stres: 8, kebahagiaan: -4 }, cash: -1500000, cashCat: 'Gaya Hidup' })
    ]),
  ev('kul_32', 'kuliah', 'prestasi', 'Momen Kelulusan / Transisi ke Dunia Kerja',
    'Satu babak besar selesai! Foto bersama keluarga dan sahabat terasa begitu mengharukan.',
    [
      ch('Rayakan syukur sederhana dan susun rencana 3 tahun ke depan', 'Biaya kecil · +Bahagia besar, +Disiplin',
        'Aku melangkah ke fase dewasa dengan kepala tegak dan peta jalan yang jelas.',
        { tone: 'good', stats: { kebahagiaan: 10, disiplin: 6, stres: -5 }, cash: -200000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: 8 }),
      ch('Ambil jeda istirahat penuh sebelum mulai berlari lagi', 'Gratis · -Stres besar, +Sehat',
        'Jeda singkat ini menyegarkan fisik dan pikiranku.',
        { tone: 'good', stats: { stres: -10, kesehatan: 6, kebahagiaan: 7 } })
    ]),

  // =========================================================================
  // FASE 6: DEWASA (24–57 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('dew_01', 'dewasa', 'karier', 'Tawaran Proyek Besar dengan Tenggat Ketat',
    'Atasan/klien menawarkan proyek strategis bernilai besar yang menuntut lembur beberapa pekan.',
    [
      ch('Ambil tantangan dan kelola tim dengan disiplin', 'Gratis · Risiko stres tinggi · +Bonus besar, +Karier',
        'Proyek selesai memuaskan! Aku menerima bonus besar dan reputasi kerjaku melesat.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, stres: 9, kebahagiaan: 6 }, cash: 8500000, cashCat: 'Gaji', addFlag: 'dewasa_proyek_sukses',
          chain: { eventId: 'chain_proyek_sukses_promosi', delayYears: 3, summary: 'menuntaskan proyek strategis dengan hasil gemilang' } }),
      ch('Negosiasikan tenggat realistis demi menjaga kualitas', 'Gratis · Risiko rendah · Seimbang',
        'Klien menghargai kejujuranku dan proyek berjalan lancar tanpa mengorbankan kesehatan.',
        { tone: 'good', stats: { kecerdasan: 4, integritas: 5, stres: -2 }, cash: 4000000, cashCat: 'Gaji' })
    ]),
  ev('dew_02', 'dewasa', 'keuangan', 'Evaluasi Dana Darurat Keluarga',
    'Harga kebutuhan pokok tahun ini kembali naik. Aku meninjau kembali tabungan darurat dan pengeluaran rutin.',
    [
      ch('Pangkas langganan tak terpakai dan kunci pos tabungan', 'Gratis · +Disiplin besar, -Stres, +Kas',
        'Arus kasku jauh lebih sehat! Aku berhasil menyisihkan cadangan aman untuk kondisi tak terduga.',
        { tone: 'good', stats: { disiplin: 7, stres: -6, kebahagiaan: 4 }, cash: 2500000, cashCat: 'Lainnya', addFlag: 'dana_darurat_aman' }),
      ch('Biarkan berjalan seperti biasa selama masih cukup', 'Gratis · Santai · Risiko tipis',
        'Hidup tetap nyaman, walau ruang tabungan belum banyak bertambah.',
        { tone: 'normal', stats: { stres: -1 } })
    ]),
  ev('dew_03', 'dewasa', 'kesehatan', 'Medical Check-Up Tahunan',
    'Di usia produktif, kelelahan kerja sering menyamarkan tanda kolesterol atau tekanan darah.',
    [
      ch('Lakukan pemeriksaan menyeluruh dan ikuti saran dokter', 'Biaya sedang · +Sehat besar, -Stres',
        'Semua angka penting terpantau rapi dan dokter memberiku panduan pola makan yang mudah diikuti.',
        { tone: 'good', stats: { kesehatan: 9, stres: -5, disiplin: 4 }, cash: -950000, cashCat: 'Kesehatan', addFlag: 'dewasa_rajin_mcu' }),
      ch('Tunda tahun depan karena merasa masih kuat', 'Gratis · Hemat · Risiko tersembunyi',
        'Uangnya bisa dipakai kebutuhan lain, meski aku tetap perlu waspada menjaga stamina.',
        { tone: 'warn', stats: { kesehatan: -3 } })
    ]),
  ev('dew_04', 'dewasa', 'keluarga', 'Mudik / Kumpul Besar Keluarga',
    'Hari raya semakin dekat. Tiket perjalanan dan oleh-oleh untuk keluarga besar memerlukan anggaran tersendiri.',
    [
      ch('Rencanakan mudik nyaman sesuai anggaran dan bawa buah tangan', 'Biaya sedang · +Bahagia besar, +Relasi',
        'Pelukan orang tua dan tawa di ruang tamu kampung halaman meluruhkan seluruh penat setahun penuh.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -9 }, cash: -1800000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: 12 }),
      ch('Kirim parsel dan sambung silaturahmi lewat panggilan video', 'Biaya kecil · Hemat · +Relasi',
        'Keluarga mengerti kesibukanku dan sangat senang menerima kiriman dari jauh.',
        { tone: 'good', stats: { kebahagiaan: 5, disiplin: 4 }, cash: -550000, cashCat: 'Lainnya', relGroup: 'parents', relDelta: 6 })
    ]),
  ev('dew_05', 'dewasa', 'karier', 'Rekan Kerja Mengambil Kredit Hasil Kerjaku',
    'Di rapat evaluasi, seorang rekan mempresentasikan gagasan yang sebenarnya kususun berhari-hari tanpa menyebut namaku.',
    [
      ch('Tunjukkan catatan data pendukung secara tenang & profesional', 'Gratis · Risiko tegang · +Integritas, +Karier',
        'Atasan langsung paham siapa penyusun aslinya dan memujiku karena tetap elegan tanpa emosi.',
        { tone: 'good', stats: { integritas: 8, kecerdasan: 5, kebahagiaan: 5 } }),
      ch('Biarkan saja demi menghindari konflik kantor', 'Gratis · Risiko stres & kurang dihargai',
        'Rapat selesai tenang, tapi hatiku mengganjal sepanjang pekan.',
        { tone: 'warn', stats: { stres: 7, kebahagiaan: -5 } })
    ], { hasJob: true }),
  ev('dew_06', 'dewasa', 'keuangan', 'Peluang Investasi Properti / Usaha Sampingan',
    'Ada kenalan terpercaya menawarkan kerja sama membuka kontrakan kecil atau usaha kuliner rumahan.',
    [
      ch('Periksa kontrak hukumnya lalu ikut porsi terukur', 'Modal besar · Risiko sedang · Peluang hasil besar',
        'Setelah dicek teliti, arus kasnya sehat dan mulai memberi tambahan pendapatan rutin!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 7, stres: 3 }, cash: 6500000, cashCat: 'Lainnya', addFlag: 'dewasa_usaha_sampingan',
          chain: { eventId: 'chain_usaha_sampingan_panen', delayYears: 5, summary: 'membangun usaha sampingan dengan kontrak transparan' } }),
      ch('Fokus perkuat simpanan aman dulu', 'Gratis · Aman · Bebas risiko',
        'Likuiditas tabunganku tetap kuat dan pikiranku bebas dari beban mengurus usaha.',
        { tone: 'normal', stats: { disiplin: 5, stres: -4 } })
    ], { minCash: 10000000 }),
  ev('dew_07', 'dewasa', 'asmara', 'Malam Kencan / Waktu Berkualitas Berdua',
    'Kesibukan harian membuat obrolan dengan pasangan akhir-akhir ini hanya seputar tagihan dan jadwal.',
    [
      ch('Luangkan malam khusus makan tenang tanpa gawai', 'Biaya sedang · +Bahagia besar, +Relasi pasangan',
        'Kami tertawa mengingat masa-masa awal bertemu. Kehangatan rumah tangga kembali menyala.',
        { tone: 'good', stats: { kebahagiaan: 11, stres: -8 }, cash: -450000, cashCat: 'Hiburan', relGroup: 'partner', relDelta: 12 }),
      ch('Masak menu favorit bersama di dapur rumah', 'Biaya kecil · +Bahagia, +Relasi, hemat',
        'Dapur penuh tawa dan obrolan hangat sampai larut tanpa perlu keluar biaya besar.',
        { tone: 'good', stats: { kebahagiaan: 9, stres: -7 }, cash: -120000, cashCat: 'Gaya Hidup', relGroup: 'partner', relDelta: 10 })
    ], { hasPartner: true }),
  ev('dew_08', 'dewasa', 'lingkungan', 'Pemilihan Pengurus RT / Komunitas Warga',
    'Tetangga satu blok mengusulkan namaku menjadi bendahara atau koordinator kegiatan lingkungan.',
    [
      ch('Terima dengan amanah dan buat laporan kas transparan', 'Gratis · Risiko sibuk sedikit · +Integritas, +Reputasi',
        'Warga sangat menghormati ketelitianku dan lingkungan komplek makin guyub aman.',
        { tone: 'good', stats: { integritas: 8, empati: 6, kebahagiaan: 6 }, addFlag: 'dewasa_pengurus_rt',
          chain: { eventId: 'chain_rt_dibantu_warga', delayYears: 6, summary: 'mengurus lingkungan RT dengan jujur dan transparan' } }),
      ch('Minta maaf belum bisa karena jam kerja padat', 'Gratis · Aman · Waktu terjaga',
        'Tetangga mengerti dan aku tetap ikut menyumbang tiap acara warga.',
        { tone: 'normal', stats: { stres: -3 } })
    ]),
  ev('dew_09', 'dewasa', 'kesehatan', 'Gejala Burnout di Tengah Tahun',
    'Sudah berbulan-bulan aku bangun dengan rasa letih dan sulit menikmati hal-hal kecil.',
    [
      ch('Ambil cuti 3 hari, jauhkan gawai, dan tidur cukup', 'Biaya kecil · -Stres besar, +Sehat, +Bahagia',
        'Jeda singkat ini menyelamatkan kesehatan mentalku. Aku kembali dengan energi baru.',
        { tone: 'good', stats: { stres: -16, kesehatan: 8, kebahagiaan: 9 }, cash: -350000, cashCat: 'Hiburan' }),
      ch('Paksakan terus kerja demi mengejar target tahunan', 'Gratis · Risiko kesehatan merosot',
        'Pekerjaan memang terus jalan, tapi tubuhku akhirnya drop dan butuh istirahat lebih panjang.',
        { tone: 'bad', stats: { stres: 10, kesehatan: -9, kebahagiaan: -6 } })
    ], { minStress: 45 }),
  ev('dew_10', 'dewasa', 'pertemanan', 'Teman Lama Mengajak Kolaborasi',
    'Seorang teman lama menghubungiku mengajak berkolaborasi mengerjakan proyek atau acara sosial bersama.',
    [
      ch('Sambut baik dan susun pembagian kerja jelas', 'Gratis · +Relasi, +Pemasukan, +Bahagia',
        'Kolaborasi berjalan lancar sekali dan membuka jejaring profesional baru bagi kami berdua.',
        { tone: 'good', stats: { kebahagiaan: 7, kecerdasan: 4 }, cash: 2800000, cashCat: 'Gaji', relGroup: 'friends', relDelta: 10 }),
      ch('Ngopi reuni saja dulu tanpa ikatan proyek', 'Biaya kecil · Santai · +Relasi',
        'Kami melepas rindu berjam-jam tanpa risiko konflik urusan uang.',
        { tone: 'good', stats: { kebahagiaan: 6, stres: -5 }, cash: -120000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 6 })
    ]),
  ev('dew_11', 'dewasa', 'keluarga', 'Mendampingi Anak Belajar & Bermain',
    'Di tengah kesibukan minggu ini, anakku mengajak bermain dan bercerita tentang harinya di sekolah.',
    [
      ch('Tinggalkan layar kerja dan hadir penuh sepanjang sore', 'Gratis · +Relasi anak besar, +Bahagia',
        'Tawanya yang lepas mengingatkanku alasan sebenarnya aku bekerja keras setiap hari.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -8, empati: 6 }, relGroup: 'children', relDelta: 14 }),
      ch('Berikan waktu singkat lalu lanjut selesaikan pekerjaan', 'Gratis · Produktif · Relasi sedang',
        'Pekerjaanku tuntas, tapi aku berjanji menebusnya dengan jalan-jalan akhir pekan.',
        { tone: 'normal', stats: { disiplin: 3 }, relGroup: 'children', relDelta: 3 })
    ], { hasChildren: true }),
  ev('dew_12', 'dewasa', 'keuangan', 'Godaan Ganti Kendaraan / Gawai Baru',
    'Promo kredit nol persen untuk gawai dan kendaraan model terbaru muncul di mana-mana.',
    [
      ch('Rawat barang yang ada selama masih berfungsi baik', 'Biaya servis kecil · +Disiplin besar, hemat',
        'Aku menghemat jutaan rupiah yang langsung menambah tabungan masa depan.',
        { tone: 'good', stats: { disiplin: 8, stres: -4 }, cash: -250000, cashCat: 'Kendaraan' }),
      ch('Tukar baru demi kenyamanan dan tampilan segar', 'Biaya besar · +Bahagia, +Penampilan, -Kas',
        'Barang barunya terasa mewah, meski saldo tabunganku langsung berkurang cukup banyak.',
        { tone: 'normal', stats: { kebahagiaan: 8, penampilan: 6, disiplin: -3 }, cash: -4500000, cashCat: 'Gaya Hidup' })
    ]),
  ev('dew_13', 'dewasa', 'karier', 'Pelatihan Kepemimpinan / Upgrade Skill',
    'Industri berubah cepat. Ada lokakarya intensif keterampilan baru akhir pekan ini.',
    [
      ch('Ikut pelatihan penuh dan terapkan langsung di pekerjaan', 'Biaya sedang · +Cerdas besar, +Karier',
        'Kemampuan baruku langsung jadi nilai tambah besar saat penilaian tahunan!',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 5, kebahagiaan: 4 }, cash: -1200000, cashCat: 'Pendidikan' }),
      ch('Pelajari ringkasannya dari buku dan artikel saja', 'Gratis · Hemat · +Cerdas sedang',
        'Wawasanku tetap terbarui tanpa perlu mengeluarkan biaya besar.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 3 } })
    ]),
  ev('dew_14', 'dewasa', 'kesehatan', 'Mengurangi Gula dan Makanan Olahan',
    'Aku mulai sadar badan cepat mengantuk sehabis makan siang tinggi gula.',
    [
      ch('Ganti minuman manis dengan air putih & perbanyak sayur', 'Gratis · +Sehat besar, +Penampilan',
        'Dalam dua bulan tenagaku stabil sepanjang hari dan kulit tampak lebih segar!',
        { tone: 'good', stats: { kesehatan: 8, penampilan: 5, disiplin: 5 } }),
      ch('Kurangi pelan-pelan di hari kerja saja', 'Gratis · Seimbang · +Sehat ringan',
        'Perubahan bertahap terasa lebih mudah dijalani tanpa tersiksa.',
        { tone: 'normal', stats: { kesehatan: 3, kebahagiaan: 2 } })
    ]),
  ev('dew_15', 'dewasa', 'lingkungan', 'Menolong Pengendara Mogok di Hujan',
    'Saat perjalanan pulang, seorang pengendara motor kebingungan mendorong kendaraannya di pinggir jalan yang sepi.',
    [
      ch('Berhenti sebentar bantu dorong ke bengkel terdekat', 'Gratis · Risiko basah · +Empati besar, +Bahagia',
        'Ia berterima kasih berkali-kali dengan wajah lega. Hatiku terasa hangat sepanjang perjalanan pulang.',
        { tone: 'good', stats: { empati: 9, kebahagiaan: 7, integritas: 4 }, addFlag: 'dewasa_penolong_jalan' }),
      ch('Bantu pesankan bantuan daring dari tempat teduh', 'Gratis · Aman · +Empati',
        'Bantuan datang 10 menit kemudian tanpa aku harus kehujanan.',
        { tone: 'good', stats: { empati: 5, kebahagiaan: 4 } })
    ]),
  ev('dew_16', 'dewasa', 'keuangan', 'Pajak Tahunan & Audit Pribadi',
    'Musim pelaporan SPT tahunan tiba. Semua bukti potong dan catatan aset perlu dirapikan.',
    [
      ch('Laporkan tertib lebih awal dan rapikan arsip keuangan', 'Gratis · +Integritas, +Disiplin, -Stres',
        'Semua beres tanpa denda dan aku tahu persis perkembangan kekayaan bersihku tahun ini.',
        { tone: 'good', stats: { integritas: 6, disiplin: 6, stres: -4 } }),
      ch('Kerjakan terburu-buru di hari terakhir batas waktu', 'Gratis · Risiko stres & salah catat',
        'Untung sempat terkirim tepat sebelum tengah malam meski jantung berdebar kencang.',
        { tone: 'warn', stats: { stres: 6, disiplin: -2 } })
    ]),
  ev('dew_17', 'dewasa', 'keluarga', 'Renovasi Kecil Rumah / Tempat Tinggal',
    'Atap bocor kecil dan cat dinding yang mulai kusam membutuhkan perhatian sebelum musim hujan puncak.',
    [
      ch('Perbaiki tuntas sekarang agar tidak makin parah', 'Biaya sedang · +Bahagia, -Stres jangka panjang',
        'Rumah kembali cerah, kering, dan jauh lebih nyaman ditinggali.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -6 }, cash: -2200000, cashCat: 'Properti dan KPR' }),
      ch('Tambal sementara dulu sambil kumpulkan dana', 'Biaya kecil · Hemat · Solusi sementara',
        'Cukup menahan hujan musim ini sambil menjaga tabungan tetap aman.',
        { tone: 'normal', stats: { disiplin: 3 }, cash: -350000, cashCat: 'Properti dan KPR' })
    ]),
  ev('dew_18', 'dewasa', 'karier', 'Membimbing Pegawai / Junior Baru',
    'Ada anak baru yang tampak canggung dan sering membuat kesalahan kecil di pekan pertamanya.',
    [
      ch('Bimbing dengan sabar dan bagikan catatan alur kerja', 'Gratis · Risiko waktu tersita · +Empati, +Relasi',
        'Ia cepat berkembang menjadi rekan andalan yang sangat menghormatiku.',
        { tone: 'good', stats: { empati: 7, kebahagiaan: 6, kecerdasan: 3 }, relGroup: 'friends', relDelta: 8, addFlag: 'dewasa_mentor_baik',
          chain: { eventId: 'chain_junior_jadi_bos', delayYears: 6, summary: 'membimbing rekan junior dengan tulus di kantor' } }),
      ch('Biarkan ia belajar mandiri dari buku panduan', 'Gratis · Fokus kerja sendiri',
        'Target pribadiku selesai lebih cepat tanpa gangguan.',
        { tone: 'normal', stats: { disiplin: 3 } })
    ], { hasJob: true }),
  ev('dew_19', 'dewasa', 'pertemanan', 'Undangan Pernikahan Sahabat',
    'Sahabat dekatku akhirnya melangsungkan pernikahan akhir pekan ini dengan pesta adat meriah.',
    [
      ch('Datang rapi memberi doa dan amplop pantas', 'Biaya sedang · +Bahagia besar, +Relasi',
        'Melihat sahabatku tersenyum bahagia di pelaminan membuatku ikut terharu.',
        { tone: 'good', stats: { kebahagiaan: 9, stres: -5 }, cash: -400000, cashCat: 'Lainnya', relGroup: 'friends', relDelta: 9 }),
      ch('Kirim karangan ucapan & transfer hadiah karena sibuk', 'Biaya sedang · Praktis · +Relasi',
        'Ia tetap berterima kasih hangat atas perhatianku.',
        { tone: 'good', stats: { kebahagiaan: 4 }, cash: -300000, cashCat: 'Lainnya', relGroup: 'friends', relDelta: 4 })
    ]),
  ev('dew_20', 'dewasa', 'kesehatan', 'Hobi Baru Pelepas Penat',
    'Aku ingin punya kegiatan rutin di luar pekerjaan agar hidup tidak terasa monoton.',
    [
      ch('Mulai berkebun hidroponik / memelihara tanaman di teras', 'Biaya kecil · -Stres besar, +Bahagia',
        'Memanen selada dan cabai sendiri di pagi hari membawa ketenangan luar biasa.',
        { tone: 'good', stats: { stres: -10, kebahagiaan: 8, kesehatan: 4 }, cash: -250000, cashCat: 'Hiburan' }),
      ch('Ikut klub lari / bersepeda akhir pekan', 'Biaya kecil · +Sehat besar, +Relasi',
        'Selain badan makin bugar, aku juga berkenalan dengan banyak teman baru lintas profesi.',
        { tone: 'good', stats: { kesehatan: 9, stres: -8, kebahagiaan: 7 }, cash: -200000, cashCat: 'Kesehatan', relGroup: 'friends', relDelta: 6 })
    ]),
  ev('dew_21', 'dewasa', 'keuangan', 'Tawaran Asuransi & Dana Pendidikan',
    'Memikirkan risiko masa depan, aku menimbang untuk menyiapkan proteksi kesehatan dan dana pendidikan.',
    [
      ch('Pilih produk proteksi dasar yang jelas dan terjangkau', 'Biaya sedang · -Stres, +Disiplin',
        'Hati terasa jauh lebih tenteram menghadapi ketidakpastian hidup.',
        { tone: 'good', stats: { stres: -6, disiplin: 6, kecerdasan: 3 }, cash: -1500000, cashCat: 'Kesehatan' }),
      ch('Kelola sendiri dalam tabungan terpisah dulu', 'Gratis · Fleksibel · +Disiplin',
        'Aku menyisihkan pos dana proteksi secara mandiri di rekening khusus.',
        { tone: 'normal', stats: { disiplin: 5 } })
    ]),
  ev('dew_22', 'dewasa', 'keluarga', 'Mengajak Orang Tua Jalan-Jalan Santai',
    'Rambut {ibu} dan {ayah} makin banyak memutih. Sudah lama mereka tidak keluar menikmati udara sejuk.',
    [
      ch('Ajak makan siang di tempat favorit mereka akhir pekan', 'Biaya sedang · +Relasi besar, +Bahagia besar',
        'Senyum lebar mereka saat berfoto bersama menjadi salah satu potret terindah di album kenanganku.',
        { tone: 'good', stats: { kebahagiaan: 12, empati: 7, stres: -6 }, cash: -650000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: 14 }),
      ch('Datang membawa buah segar dan memasak di rumah mereka', 'Biaya kecil · +Relasi besar, hemat',
        'Suasana rumah orang tua kembali ramai penuh obrolan hangat sampai sore.',
        { tone: 'good', stats: { kebahagiaan: 10, empati: 6, stres: -5 }, cash: -180000, cashCat: 'Gaya Hidup', relGroup: 'parents', relDelta: 12 })
    ], { hasParents: true }),
  ev('dew_23', 'dewasa', 'karier', 'Mencoba Melamar Posisi Lebih Tinggi',
    'Ada lowongan posisi manajerial/senior yang syaratnya sedikit di atas pengalamanku sekarang.',
    [
      ch('Beranikan diri melamar dengan rencana kerja 90 hari', 'Gratis · Risiko ditolak · +Cerdas, +Peluang',
        'Keberanianku membuahkan hasil! Pengalaman proses seleksinya menaikkan kepercayaan diri dan nilai tawarku.',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 6, disiplin: 5 } }),
      ch('Matangkan pengalaman di posisi sekarang setahun lagi', 'Gratis · Aman · Stabil',
        'Aku memanfaatkan tahun ini untuk memperkuat rekam jejak kerja.',
        { tone: 'normal', stats: { disiplin: 4, stres: -3 } })
    ]),
  ev('dew_24', 'dewasa', 'lingkungan', 'Donasi Rutin Pendidikan Anak Sekitar',
    'Komunitas lokal membuka program orang tua asuh untuk membantu seragam dan buku anak-anak kurang mampu.',
    [
      ch('Ikut berdonasi rutin sesuai kemampuan', 'Biaya sedang · +Empati besar, +Bahagia',
        'Menerima kartu ucapan gambar tangan dari anak-anak penerima bantuan membuat hatiku meluap syukur.',
        { tone: 'good', stats: { empati: 10, kebahagiaan: 9, integritas: 5 }, cash: -500000, cashCat: 'Lainnya' }),
      ch('Bantu sebarkan kampanye dan sumbang buku layak baca', 'Gratis · +Empati, kas aman',
        'Puluhan buku dari rak rumahku kini dibaca anak-anak taman bacaan.',
        { tone: 'good', stats: { empati: 6, kebahagiaan: 5 } })
    ]),
  ev('dew_25', 'dewasa', 'kesehatan', 'Tidur Berkualitas Tanpa Gawai di Kasur',
    'Kebiasaan memeriksa pesan kerja pukul 11 malam membuat pikiranku tak pernah benar-benar istirahat.',
    [
      ch('Tetapkan batas tanpa layar kerja setelah pukul 9 malam', 'Gratis · -Stres besar, +Sehat besar',
        'Kualitas tidurku membaik drastis dan emosiku jauh lebih stabil menghadapi masalah.',
        { tone: 'good', stats: { kesehatan: 8, stres: -10, kebahagiaan: 6 } }),
      ch('Tetap siaga membalas pesan demi respons cepat', 'Gratis · Risiko kelelahan kronis',
        'Atasan senang dengan respons cepatku, tapi kepalaku makin sering berdenyut.',
        { tone: 'warn', stats: { stres: 8, kesehatan: -5 } })
    ]),
  ev('dew_26', 'dewasa', 'keuangan', 'Bonus / THR Akhir Tahun',
    'Tambahan pemasukan akhir tahun akhirnya cair di rekening. Banyak godaan promo belanja menanti.',
    [
      ch('Bagi adil: 50% tabungan/investasi, 30% keluarga, 20% nikmati', 'Gratis · +Disiplin, +Bahagia, +Kas',
        'Pembagian bijak ini membuat keluarga senang, diri sendiri puas, dan aset masa depan tetap bertumbuh.',
        { tone: 'good', stats: { disiplin: 7, kebahagiaan: 8, stres: -5 }, cash: 3200000, cashCat: 'Gaji', relGroup: 'parents', relDelta: 5 }),
      ch('Gunakan seluruhnya untuk liburan mewah sekeluarga', 'Gratis · +Bahagia sangat tinggi, tabungan tidak naik',
        'Liburannya luar biasa berkesan dan menjadi cerita hangat sepanjang tahun!',
        { tone: 'good', stats: { kebahagiaan: 14, stres: -10 }, cash: 500000, cashCat: 'Gaji' })
    ]),
  ev('dew_27', 'dewasa', 'pertemanan', 'Menyaring Lingkaran Pertemanan Dewasa',
    'Ada kenalan yang selalu datang hanya saat butuh sesuatu dan sering memicu gosip melelahkan.',
    [
      ch('Jaga jarak sopan dan fokus pada sahabat yang tulus', 'Gratis · -Stres besar, +Bahagia',
        'Lingkunganku terasa jauh lebih sehat dan suportif.',
        { tone: 'good', stats: { stres: -8, kebahagiaan: 6, disiplin: 4 } }),
      ch('Tetap layani semua agar tidak dibilang sombong', 'Gratis · Risiko energi terkuras',
        'Aku sering merasa lelah secara emosional setiap habis bertemu dengannya.',
        { tone: 'warn', stats: { stres: 7, kebahagiaan: -4 } })
    ]),
  ev('dew_28', 'dewasa', 'karier', 'Menulis / Berbagi Ilmu di Bidang Sendiri',
    'Pengalaman kerjaku selama beberapa tahun ternyata banyak dicari pemula yang baru merintis.',
    [
      ch('Bagikan panduan praktis dan terima undangan jadi pembicara', 'Gratis · +Cerdas, +Honor, +Reputasi',
        'Namaku makin dikenal di komunitas profesi dan aku mendapat honor narasumber yang manis!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 8, penampilan: 3 }, cash: 2200000, cashCat: 'Gaji' }),
      ch('Simpan sebagai catatan internal saja', 'Gratis · Aman · Tenang',
        'Catatanku tetap berguna sebagai panduan kerja pribadi.',
        { tone: 'normal', stats: { disiplin: 3 } })
    ]),
  ev('dew_29', 'dewasa', 'keluarga', 'Merapikan Surat-Surat Penting Rumah Tangga',
    'Ijazah, akta, polis, dan dokumen aset tersimpan tersebar di beberapa laci.',
    [
      ch('Susun dalam map tahan air dan buat salinan digital', 'Biaya kecil · +Disiplin, -Stres',
        'Saat sewaktu-waktu diperlukan, semua dokumen rapi tersedia dalam hitungan detik.',
        { tone: 'good', stats: { disiplin: 6, stres: -5 }, cash: -100000, cashCat: 'Lainnya' }),
      ch('Biarkan di laci dulu selama masih ingat tempatnya', 'Gratis · Cepat · Risiko lupa',
        'Semoga tidak ada berkas penting yang terselip nanti.',
        { tone: 'normal', stats: { stres: 1 } })
    ]),
  ev('dew_30', 'dewasa', 'kesehatan', 'Belajar Memasak Menu Sehat Nusantara',
    'Daripada terus-terusan membeli makanan berminyak di luar, aku mencoba memasak pecel, pepes, dan sup sendiri.',
    [
      ch('Rutin masak bekal sehat tiga hari seminggu', 'Biaya kecil · +Sehat, +Hemat, +Bahagia',
        'Badanku lebih ringan, kolesterol terjaga, dan pengeluaran makan siang turun drastis!',
        { tone: 'good', stats: { kesehatan: 8, disiplin: 6, kebahagiaan: 5 }, cash: 900000, cashCat: 'Lainnya' }),
      ch('Masak di akhir pekan saja biar tidak repot', 'Gratis · Seimbang · +Bahagia',
        'Akhir pekan terasa lebih hangat dengan aroma masakan rumah.',
        { tone: 'good', stats: { kesehatan: 3, kebahagiaan: 4 } })
    ]),
  ev('dew_31', 'dewasa', 'lingkungan', 'Menjaga Kesabaran di Kemacetan Kota',
    'Hujan deras membuat lalu lintas macet total hampir dua jam dan beberapa pengendara saling membunyikan klakson keras.',
    [
      ch('Putar musik tenang dan dengarkan siniar bermanfaat', 'Gratis · -Stres, +Cerdas',
        'Waktu macet berubah jadi sesi belajar santai dan aku sampai rumah tanpa emosi.',
        { tone: 'good', stats: { stres: -6, kecerdasan: 4, disiplin: 4 } }),
      ch('Ikut terpancing emosi dan terburu-buru menyalip', 'Gratis · Risiko stres & bahaya jalan',
        'Jantungku berdebar kencang sepanjang jalan dan sampai rumah masih merasa kesal.',
        { tone: 'warn', stats: { stres: 8, kesehatan: -2, kebahagiaan: -4 } })
    ]),
  ev('dew_32', 'dewasa', 'keuangan', 'Persiapan Dana Pensiun Sejak Dini',
    'Melihat para senior yang hidup tenang di masa tua, aku mulai menghitung kecukupan dana hari tuaku.',
    [
      ch('Sisihkan porsi khusus dana pensiun secara otomatis', 'Biaya sedang · +Disiplin besar, -Stres masa depan',
        'Langkah disiplin ini membuat masa depanku terasa jauh lebih kokoh dan terencana.',
        { tone: 'good', stats: { disiplin: 8, stres: -6, kebahagiaan: 5 }, cash: -1500000, cashCat: 'Lainnya', addFlag: 'siap_pensiun',
          chain: { eventId: 'chain_pensiun_tenang_lansia', delayYears: 15, summary: 'disiplin menyiapkan dana hari tua sejak dewasa' } }),
      ch('Fokus dulu memenuhi kebutuhan tahun ini', 'Gratis · Praktis · Kas lega',
        'Arus kas bulananku tetap lega untuk kebutuhan keluarga saat ini.',
        { tone: 'normal', stats: { stres: -1 } })
    ], { minAge: 32 }),

  // =========================================================================
  // FASE 7: LANSIA (58+ TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('lan_01', 'lansia', 'kesehatan', 'Senam Pagi Lansia di Taman RW',
    'Setiap pagi pukul enam, rombongan bapak dan ibu lansia melakukan senam pernapasan dan jalan sehat bersama.',
    [
      ch('Ikut rutin senam dan ngobrol hangat sesudahnya', 'Gratis · +Sehat besar, +Bahagia, -Stres',
        'Sendi-sendiku terasa jauh lebih lentur dan pagi hariku selalu dipenuhi tawa teman sebaya.',
        { tone: 'good', stats: { kesehatan: 9, kebahagiaan: 9, stres: -8 }, relGroup: 'friends', relDelta: 8 }),
      ch('Jalan pelan sendiri keliling halaman saja', 'Gratis · Aman · +Sehat sedang',
        'Udara pagi tetap menyegarkan paru-paruku dengan ritme santai.',
        { tone: 'good', stats: { kesehatan: 5, stres: -4 } })
    ]),
  ev('lan_02', 'lansia', 'keluarga', 'Menulis Buku Memoar & Album Foto',
    'Kotak-kotak foto lama dari masa SD hingga berkeluarga tersimpan rapi di lemari kayu.',
    [
      ch('Susun ulang menjadi album kenangan lengkap dengan catatan', 'Biaya kecil · +Bahagia besar, +Cerdas',
        'Setiap lembar foto membawa kembali senyum lama. Anak dan cucuku sangat menyukai kisah yang kutulis!',
        { tone: 'good', stats: { kebahagiaan: 12, kecerdasan: 5, stres: -8 }, cash: -150000, cashCat: 'Hiburan', relGroup: 'children', relDelta: 10 }),
      ch('Lihat-lihat santai ditemani teh melati hangat', 'Gratis · +Bahagia, -Stres',
        'Sore yang syahdu mengenang perjalanan panjang hidupku.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -6 } })
    ]),
  ev('lan_03', 'lansia', 'kesehatan', 'Kontrol Rutin Tekanan Darah & Gula',
    'Jadwal pemeriksaan rutin di klinik/puskesmas bulan ini sudah tiba.',
    [
      ch('Datang teratur dan patuhi anjuran pola makan dokter', 'Biaya kecil · +Sehat besar, tenang',
        'Kondisi jantung dan gula darahku stabil prima sehingga aku bebas menikmati masa senja.',
        { tone: 'good', stats: { kesehatan: 10, disiplin: 5, stres: -5 }, cash: -250000, cashCat: 'Kesehatan' }),
      ch('Tunda dulu karena badan masih terasa enak', 'Gratis · Risiko gangguan mendadak',
        'Beberapa pekan kemudian aku sempat merasa pusing saat bangun tidur terlalu cepat.',
        { tone: 'warn', stats: { kesehatan: -7, stres: 4 } })
    ]),
  ev('lan_04', 'lansia', 'keluarga', 'Mengajarkan Resep Warisan Keluarga',
    'Anak atau menantuku penasaran bagaimana caraku memasak rendang/soto keluarga yang selalu jadi favorit saat lebaran.',
    [
      ch('Ajak masak bersama di dapur dan catatkan takarannya', 'Biaya kecil · +Relasi besar, +Bahagia',
        'Dapur penuh aroma rempah dan tawa. Resep keluarga kami kini terjaga ke generasi berikutnya.',
        { tone: 'good', stats: { kebahagiaan: 11, empati: 6, stres: -6 }, cash: -180000, cashCat: 'Gaya Hidup', relGroup: 'children', relDelta: 12 }),
      ch('Masakkan satu panci besar untuk mereka bawa pulang', 'Biaya kecil · +Relasi, +Bahagia',
        'Mereka pulang dengan wajah berseri membawa rantang hangat.',
        { tone: 'good', stats: { kebahagiaan: 9, empati: 5 }, cash: -180000, cashCat: 'Gaya Hidup', relGroup: 'children', relDelta: 9 })
    ]),
  ev('lan_05', 'lansia', 'lingkungan', 'Menjadi Penasihat Kegiatan Pemuda Kampung',
    'Karang taruna setempat meminta masukanku untuk merancang acara peringatan 17 Agustus yang guyub.',
    [
      ch('Berikan masukan hangat dan ikut hadir membuka acara', 'Gratis · +Bahagia, +Reputasi, +Empati',
        'Anak-anak muda sangat menghormati pengalamanku dan acara warga berlangsung meriah.',
        { tone: 'good', stats: { kebahagiaan: 9, empati: 7, stres: -5 } }),
      ch('Beri dukungan doa dan sedikit sumbangan konsumsi', 'Biaya kecil · Praktis · +Reputasi',
        'Panitia sangat berterima kasih atas dukungan tulusku.',
        { tone: 'good', stats: { kebahagiaan: 6, empati: 5 }, cash: -200000, cashCat: 'Lainnya' })
    ]),
  ev('lan_06', 'lansia', 'keuangan', 'Waspada Penipuan Pesan Undian / Telepon',
    'Ada penelepon tak dikenal mengaku dari bank dan meminta kode rahasia untuk mencairkan hadiah besar.',
    [
      ch('Tutup langsung dan ingatkan keluarga di grup', 'Gratis · +Cerdas, +Keamanan aset',
        'Tabungan hari tuaku tetap aman sepenuhnya dan kerabatku jadi ikut waspada.',
        { tone: 'good', stats: { kecerdasan: 5, stres: -3, integritas: 4 } }),
      ch('Sempat percaya dan mentransfer biaya administrasi', 'Risiko kerugian uang & stres',
        'Untung aku segera melapor sebelum kerugian makin besar, tapi cukup membuat jantung berdebar.',
        { tone: 'bad', stats: { stres: 12, kebahagiaan: -8 }, cash: -1800000, cashCat: 'Lainnya' })
    ]),
  ev('lan_07', 'lansia', 'kesehatan', 'Mengasah Ingatan dengan Teka-Teki & Membaca',
    'Di teras pagi ada koran dengan halaman teka-teki silang serta buku sejarah yang baru kubeli.',
    [
      ch('Rutin mengisi teka-teki silang dan membaca tiap pagi', 'Gratis · +Cerdas besar, -Stres',
        'Daya ingatku tetap tajam dan wawasanku terus hidup.',
        { tone: 'good', stats: { kecerdasan: 8, kebahagiaan: 7, stres: -6 } }),
      ch('Nikmati duduk santai mendengarkan kicau burung', 'Gratis · -Stres besar, +Bahagia',
        'Hati terasa damai sekali menyambut sinar matahari pagi.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -8 } })
    ]),
  ev('lan_08', 'lansia', 'keluarga', 'Bermain Bersama Cucu / Kerabat Kecil',
    'Hari Minggu rumah terasa hidup dengan suara riang anak-anak kecil yang berkunjung.',
    [
      ch('Bacakan dongeng dan buat mainan kertas bersama mereka', 'Gratis · +Bahagia sangat tinggi, -Stres',
        'Tawa polos mereka membuatku merasa kembali muda dua puluh tahun!',
        { tone: 'good', stats: { kebahagiaan: 14, stres: -10, empati: 6 }, relGroup: 'grandchildren', relDelta: 14 }),
      ch('Beri uang jajan kecil dan lihat mereka bermain dari kursi', 'Biaya kecil · +Bahagia, hemat tenaga',
        'Mereka bersorak gembira dan mencium tanganku sebelum berlarian di halaman.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -6 }, cash: -100000, cashCat: 'Lainnya', relGroup: 'grandchildren', relDelta: 9 })
    ]),
  ev('lan_09', 'lansia', 'pertemanan', 'Reuni Emas Teman Sekolah Lama',
    'Sahabat-sahabat seperjuangan masa muda mengadakan pertemuan santai di rumah makan bernuansa taman.',
    [
      ch('Hadir mengenakan baju terbaik dan tertawa mengenang masa lalu', 'Biaya sedang · +Bahagia besar, +Relasi',
        'Meski rambut semua sudah memutih, candaan kami tetap persis seperti puluhan tahun silam.',
        { tone: 'good', stats: { kebahagiaan: 13, stres: -9, penampilan: 3 }, cash: -350000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 12 }),
      ch('Kirim video salam hangat karena sedang menjaga kondisi', 'Gratis · Aman · +Relasi',
        'Mereka membalas dengan foto bersama bertuliskan namaku di kertas.',
        { tone: 'good', stats: { kebahagiaan: 6, kesehatan: 2 }, relGroup: 'friends', relDelta: 5 })
    ]),
  ev('lan_10', 'lansia', 'keuangan', 'Menata Pembagian Warisan & Wasiat Rapi',
    'Selagi pikiran masih jernih dan sehat, aku mempertimbangkan mencatat aset dan pesan keluarga dengan rapi.',
    [
      ch('Catat transparan bersama keluarga agar tetap rukun', 'Gratis · +Integritas, -Stres, +Relasi keluarga',
        'Semua pihak merasa tenang dan dihargai; tidak ada celah salah paham di masa depan.',
        { tone: 'good', stats: { integritas: 8, stres: -9, kebahagiaan: 6 }, relGroup: 'children', relDelta: 8 }),
      ch('Simpan saja dulu dalam catatan pribadi', 'Gratis · Privasi terjaga',
        'Catatan pribadiku kusimpan rapi di map khusus.',
        { tone: 'normal', stats: { disiplin: 3 } })
    ]),
  ev('lan_11', 'lansia', 'kesehatan', 'Merawat Kebun Buah dan Tanaman Obat',
    'Halaman rumah masih menyisakan tanah subur untuk menanam jahe, kunyit, dan pohon jambu.',
    [
      ch('Berkebun pelan setiap pagi dan bagikan panennya ke tetangga', 'Biaya kecil · +Sehat, +Bahagia, +Reputasi',
        'Selain tubuh terus bergerak sehat, teras rumahku rindang dan tetangga senang menerima hasil panen.',
        { tone: 'good', stats: { kesehatan: 8, kebahagiaan: 10, stres: -8, empati: 5 }, cash: -120000, cashCat: 'Hiburan' }),
      ch('Rawat beberapa pot kecil saja di teras', 'Gratis · Ringan · +Bahagia',
        'Teras tampak hijau asri tanpa membuat pinggang lelah.',
        { tone: 'good', stats: { kesehatan: 4, kebahagiaan: 6, stres: -5 } })
    ]),
  ev('lan_12', 'lansia', 'lingkungan', 'Aktif di Pengajian / Kegiatan Ibadah Lingkungan',
    'Suasana tenang kegiatan keagamaan dan sosial lingkungan selalu menyejukkan hati.',
    [
      ch('Rutin hadir dan ikut berbagi santunan sosial', 'Biaya kecil · +Bahagia besar, -Stres, +Keimanan',
        'Batinku terasa begitu lapang, damai, dan dikelilingi banyak saudara seiman.',
        { tone: 'good', stats: { kebahagiaan: 11, stres: -10, empati: 7 }, cash: -150000, cashCat: 'Lainnya' }),
      ch('Beribadah khusyuk dan berdoa dari rumah', 'Gratis · Damai · -Stres',
        'Ketenangan batin tetap kurasakan setiap pagi dan petang.',
        { tone: 'good', stats: { kebahagiaan: 7, stres: -7 } })
    ]),
  ev('lan_13', 'lansia', 'kesehatan', 'Belajar Menggunakan Aplikasi Kesehatan / Video Call',
    'Keluarga mengajariku memakai panggilan video dan pengingat jadwal minum vitamin di ponsel.',
    [
      ch('Pelajari pelan-pelan dan catat langkahnya di buku kecil', 'Gratis · +Cerdas, +Relasi keluarga',
        'Kini aku bisa menelepon anak dan cucu kapan saja melihat wajah mereka dengan jelas!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 9 }, relGroup: 'children', relDelta: 8 }),
      ch('Cukup pakai telepon suara biasa yang sudah kukenal', 'Gratis · Praktis · Nyaman',
        'Yang penting suaranya tetap jernih terdengar setiap malam.',
        { tone: 'normal', stats: { kebahagiaan: 4 } })
    ]),
  ev('lan_14', 'lansia', 'keuangan', 'Mengajar / Konsultasi Paruh Waktu Santai',
    'Pengalaman puluhan tahunku masih dicari! Seorang kenalan memintaku jadi penasihat/pengajar tamu sesekali.',
    [
      ch('Terima secukupnya untuk tetap aktif dan berbagi ilmu', 'Gratis · +Cerdas, +Honor, +Bahagia',
        'Rasanya luar biasa masih bisa memberi manfaat nyata sekaligus menambah uang saku cucu!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 10, stres: -3 }, cash: 2500000, cashCat: 'Gaji' }),
      ch('Tolak halus demi menikmati masa purna tugas sepenuhnya', 'Gratis · -Stres besar, +Sehat',
        'Aku sudah bekerja keras sepanjang hidup; kini waktunya bersantai sepenuhnya.',
        { tone: 'good', stats: { stres: -9, kesehatan: 5, kebahagiaan: 7 } })
    ]),
  ev('lan_15', 'lansia', 'keluarga', 'Perjalanan Wisata Santai Masa Senja',
    'Ada paket wisata santai ramah lansia menuju kota sejuk pegunungan atau ziarah budaya.',
    [
      ch('Ikut perjalanan santai bersama pasangan/keluarga', 'Biaya sedang · +Bahagia besar, -Stres',
        'Udara pegunungan yang dingin dan pemandangan hijau membuat hatiku penuh syukur.',
        { tone: 'good', stats: { kebahagiaan: 13, stres: -10, kesehatan: 4 }, cash: -1600000, cashCat: 'Hiburan', relGroup: 'partner', relDelta: 9 }),
      ch('Piknik sore dekat kota saja yang tidak melelahkan', 'Biaya kecil · Nyaman · +Bahagia',
        'Tidak perlu perjalanan jauh untuk menikmati teh hangat bersama orang tersayang.',
        { tone: 'good', stats: { kebahagiaan: 9, stres: -7, kesehatan: 3 }, cash: -250000, cashCat: 'Hiburan' })
    ]),
  ev('lan_16', 'lansia', 'kesehatan', 'Menjaga Keselamatan Lantai Kamar Mandi',
    'Lantai kamar mandi mulai terasa agak licin saat basah, cukup berisiko bagi lutut di usia lanjut.',
    [
      ch('Pasang keset anti-slip dan pegangan dinding aman', 'Biaya kecil · +Sehat besar, pencegahan',
        'Aktivitas harian jauh lebih aman dan keluarga tidak lagi cemas.',
        { tone: 'good', stats: { kesehatan: 6, stres: -5 }, cash: -320000, cashCat: 'Kesehatan' }),
      ch('Jalan hati-hati saja seperti biasa', 'Gratis · Risiko terpeleset kecil',
        'Aku sempat hampir terpeleset sekali, untung refleks cepat berpegangan.',
        { tone: 'warn', stats: { kesehatan: -4, stres: 3 } })
    ]),
  ev('lan_17', 'lansia', 'pertemanan', 'Minum Kopi / Teh Sore Bersama Tetangga',
    'Tetangga lama mampir membawa pisang goreng hangat ke teras depan rumahku.',
    [
      ch('Sajikan teh tubruk dan mengobrol hangat sampai petang', 'Gratis · +Bahagia besar, -Stres',
        'Persahabatan tetangga yang rukun membuat hari tua tak pernah terasa sepi.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -8, empati: 4 }, relGroup: 'friends', relDelta: 8 }),
      ch('Ngobrol singkat lalu lanjut istirahat sore', 'Gratis · Nyaman · +Sehat',
        'Tetap ramah tanpa mengganggu jadwal tidur soreku.',
        { tone: 'normal', stats: { kebahagiaan: 5, kesehatan: 3 } })
    ]),
  ev('lan_18', 'lansia', 'lingkungan', 'Menyumbangkan Koleksi Buku Lama',
    'Rak bukuku penuh dengan puluhan buku pelajaran, novel, dan ensiklopedia yang masih bagus.',
    [
      ch('Hibahkan ke taman bacaan anak-anak di kampung', 'Gratis · +Empati besar, +Bahagia besar',
        'Anak-anak langsung berebut membaca buku-buku kesayanganku. Ilmu terus mengalir melampaui usiaku.',
        { tone: 'good', stats: { empati: 10, kebahagiaan: 11, stres: -5 } }),
      ch('Wariskan di ruang baca keluarga untuk cucu', 'Gratis · +Relasi keluarga, +Bahagia',
        'Rak buku keluarga tetap terawat menjadi sudut favorit di rumah.',
        { tone: 'good', stats: { kebahagiaan: 8 }, relGroup: 'children', relDelta: 6 })
    ]),
  ev('lan_19', 'lansia', 'kesehatan', 'Kualitas Tidur di Usia Senja',
    'Belakangan aku sering terbangun pukul tiga dini hari dan sulit tidur lagi.',
    [
      ch('Kurangi minum kafein sore dan perbanyak jalan pagi kena sinar matahari', 'Gratis · +Sehat besar, -Stres',
        'Irama tidurku kembali teratur dan tubuh terasa segar setiap bangun pagi.',
        { tone: 'good', stats: { kesehatan: 8, stres: -7, kebahagiaan: 5 } }),
      ch('Isi waktu subuh dengan berdoa dan membaca pelan', 'Gratis · Damai · +Cerdas',
        'Suasana hening dini hari justru menjadi momen paling tenteram dalam hariku.',
        { tone: 'good', stats: { kebahagiaan: 6, stres: -5, kecerdasan: 3 } })
    ]),
  ev('lan_20', 'lansia', 'keluarga', 'Perayaan Ulang Tahun Sederhana di Rumah',
    'Anak-anak diam-diam menyiapkan tumpeng kecil dan nasi kuning di meja ruang tamu.',
    [
      ch('Potong tumpeng penuh haru dan doakan seluruh keluarga', 'Gratis · +Bahagia sangat tinggi, +Relasi',
        'Dikelilingi orang-orang tercinta di usia senja adalah kekayaan terbesar dalam hidupku.',
        { tone: 'good', stats: { kebahagiaan: 14, stres: -10 }, relGroup: 'children', relDelta: 12 }),
      ch('Ajak juga tetangga sebelah ikut menikmati tumpeng', 'Gratis · +Bahagia, +Empati, +Reputasi',
        'Rumah penuh canda tawa dari keluarga dan tetangga sekaligus.',
        { tone: 'good', stats: { kebahagiaan: 13, empati: 7, stres: -9 }, relGroup: 'children', relDelta: 10 })
    ]),
  ev('lan_21', 'lansia', 'keuangan', 'Menyederhanakan Barang di Rumah',
    'Banyak perabotan dan barang lama menumpuk di gudang dan mulai jarang dipakai.',
    [
      ch('Rapikan bersama keluarga, sumbangkan yang masih layak', 'Gratis · -Stres, +Empati, rumah lega',
        'Rumah terasa jauh lebih luas, terang, dan mudah dibersihkan.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -7, empati: 6 } }),
      ch('Simpan barang penuh kenangan saja di satu peti khusus', 'Gratis · +Bahagia nostalgia',
        'Barang-barang paling bermakna tetap aman dalam satu kotak kenangan rapi.',
        { tone: 'good', stats: { kebahagiaan: 7, disiplin: 4 } })
    ]),
  ev('lan_22', 'lansia', 'kesehatan', 'Menjaga Kesehatan Mata & Kacamata Baca',
    'Huruf di buku dan ponsel mulai terasa perlu kacamata baca baru yang lebih nyaman.',
    [
      ch('Ganti lensa baca sesuai pemeriksaan optik', 'Biaya sedang · +Sehat, +Bahagia',
        'Membaca koran dan pesan keluarga kembali jernih tanpa pusing!',
        { tone: 'good', stats: { kesehatan: 6, kebahagiaan: 6 }, cash: -450000, cashCat: 'Kesehatan' }),
      ch('Perbesar ukuran huruf di ponsel saja dulu', 'Gratis · Praktis · Hemat',
        'Teks besar di layar cukup membantu membaca pesan sehari-hari.',
        { tone: 'normal', stats: { kebahagiaan: 3 } })
    ]),
  ev('lan_23', 'lansia', 'pertemanan', 'Memaafkan Perselisihan Masa Lalu',
    'Seorang kenalan lama yang dulu sempat berselisih paham mengirim pesan menanyakan kabarku.',
    [
      ch('Balas hangat dan maafkan sepenuhnya dengan lapang dada', 'Gratis · -Stres besar, +Bahagia, +Integritas',
        'Beban lama yang mengendap bertahun-tahun akhirnya lepas. Hatiku terasa sangat ringan.',
        { tone: 'good', stats: { kebahagiaan: 11, stres: -12, empati: 8 } }),
      ch('Balas sopan secukupnya tanpa mengungkit masa lalu', 'Gratis · Tenang · Damai',
        'Hubungan kembali netral dan tenteram.',
        { tone: 'normal', stats: { stres: -4, kebahagiaan: 4 } })
    ]),
  ev('lan_24', 'lansia', 'lingkungan', 'Hobi Melukis / Bermusik Santai di Teras',
    'Waktu luang yang melimpah membangkitkan kembali ketertarikanku pada seni yang dulu sempat tertunda.',
    [
      ch('Beli peralatan sederhana dan berkarya tiap sore', 'Biaya kecil · +Kreatif besar, +Bahagia besar',
        'Tidak ada kata terlambat untuk berkarya! Lukisan/laguku membuat keluarga terkagum-kagum.',
        { tone: 'good', stats: { kreativitas: 10, kebahagiaan: 11, stres: -9 }, cash: -280000, cashCat: 'Hiburan' }),
      ch('Nikmati musik klasik/keroncong dari radio saja', 'Gratis · Damai · -Stres',
        'Alunan keroncong sore hari membawa ketenangan khas masa lalu.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -8 } })
    ]),
  ev('lan_25', 'lansia', 'kesehatan', 'Minum Jamu Tradisional & Air Hangat',
    'Beras kencur dan kunyit asam hangat terasa nikmat diminum di pagi yang mendung.',
    [
      ch('Rutin minum racikan herbal ringan dan jaga makan', 'Biaya sangat kecil · +Sehat, +Bahagia',
        'Badanku terasa hangat, pencernaan lancar, dan tidak mudah masuk angin.',
        { tone: 'good', stats: { kesehatan: 7, kebahagiaan: 5 }, cash: -60000, cashCat: 'Kesehatan' }),
      ch('Cukup air putih hangat dan buah segar', 'Gratis · +Sehat',
        'Kebiasaan sederhana yang selalu menjaga tubuhku bugar.',
        { tone: 'good', stats: { kesehatan: 5 } })
    ]),
  ev('lan_26', 'lansia', 'keluarga', 'Menjadi Pendengar Setia Bagi Anak Dewasa',
    'Anakku datang bercerita tentang tekanan pekerjaannya yang mengingatkan pada masa mudaku dulu.',
    [
      ch('Dengarkan penuh kasih tanpa menggurui lalu beri pelukan', 'Gratis · +Relasi besar, +Empati, +Bahagia',
        'Wajahnya langsung jauh lebih lega. Ia bersyukur selalu punya rumah untuk pulang.',
        { tone: 'good', stats: { empati: 8, kebahagiaan: 10, stres: -5 }, relGroup: 'children', relDelta: 12 }),
      ch('Bagikan pengalaman nyata dulu saat menghadapi masalah serupa', 'Gratis · +Relasi, +Cerdas',
        'Ceritaku memberinya sudut pandang baru yang menenangkan.',
        { tone: 'good', stats: { kebahagiaan: 7, kecerdasan: 3 }, relGroup: 'children', relDelta: 8 })
    ], { hasChildren: true }),
  ev('lan_27', 'lansia', 'keuangan', 'Berbagi Rezeki ke Pekerja Jalanan & Tetangga',
    'Pagi ini aku melihat petugas kebersihan jalan beristirahat di bawah pohon dekat gang.',
    [
      ch('Antarkan nasi bungkus hangat dan minuman segar', 'Biaya kecil · +Empati besar, +Bahagia besar',
        'Senyum tulus dan doa panjangnya membuat seluruh hariku terasa diberkahi.',
        { tone: 'good', stats: { empati: 10, kebahagiaan: 11, stres: -6 }, cash: -100000, cashCat: 'Lainnya' }),
      ch('Sapa ramah dan ucapkan terima kasih atas jasanya', 'Gratis · +Bahagia, +Empati',
        'Sapaan hangat di pagi hari selalu mencerahkan suasana.',
        { tone: 'good', stats: { empati: 4, kebahagiaan: 5 } })
    ]),
  ev('lan_28', 'lansia', 'kesehatan', 'Latihan Keseimbangan & Jalan Kaki Ringan',
    'Fisioterapis menyarankan latihan peregangan ringan agar lutut tetap kuat menopang aktivitas.',
    [
      ch('Lakukan 15 menit setiap pagi dengan teratur', 'Gratis · +Sehat besar, +Disiplin',
        'Langkahku tetap mantap naik-turun teras tanpa nyeri sendi.',
        { tone: 'good', stats: { kesehatan: 8, disiplin: 5, stres: -4 } }),
      ch('Lakukan sesekali saat terasa pegal saja', 'Gratis · Ringan',
        'Cukup membantu melemaskan otot meski belum rutin.',
        { tone: 'normal', stats: { kesehatan: 2 } })
    ]),
  ev('lan_29', 'lansia', 'keluarga', 'Menyaksikan Pencapaian Generasi Muda',
    'Salah satu anggota keluarga muda meraih kelulusan atau pekerjaan barunya tahun ini.',
    [
      ch('Datang memberi selamat dan hadiah kecil penuh doa', 'Biaya kecil · +Bahagia besar, +Relasi',
        'Melihat generasi penerus tumbuh mekar membawa kebanggaan yang tak ternilai.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -6 }, cash: -250000, cashCat: 'Lainnya', relGroup: 'children', relDelta: 10 }),
      ch('Kirim doa hangat dan pelukan erat di rumah', 'Gratis · +Bahagia besar, +Relasi',
        'Kehadiran dan doaku sudah menjadi hadiah terindah bagi mereka.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -6 }, relGroup: 'children', relDelta: 8 })
    ]),
  ev('lan_30', 'lansia', 'lingkungan', 'Menulis Pesan Kebijaksanaan di Halaman Terakhir',
    'Sore tenang di beranda, aku membuka buku harian yang telah menemaniku sejak kecil.',
    [
      ch('Tulis pesan harapan dan terima kasih untuk hidup yang kujalani', 'Gratis · +Bahagia besar, -Stres besar',
        'Membaca ulang jejak langkah dari masa kecil hingga hari ini membuat air mata syukur menetes pelan.',
        { tone: 'good', stats: { kebahagiaan: 13, stres: -10, empati: 6 } }),
      ch('Tambahkan foto polaroid terbaru bersama keluarga', 'Gratis · +Bahagia besar',
        'Wajah-wajah tersenyum di foto terbaru melengkapi keindahan album hidupku.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -8 } })
    ]),
  ev('lan_31', 'lansia', 'pertemanan', 'Berbagi Cerita Sejarah Kota dengan Anak Muda',
    'Seorang pelajar tetangga datang mewawancaraiku untuk tugas sekolah tentang suasana kota puluhan tahun lalu.',
    [
      ch('Ceritakan dengan antusias lengkap dengan foto lama', 'Gratis · +Bahagia besar, +Cerdas',
        'Ia kagum sekali mendengar kisahku dan hasil tugasnya mendapat nilai sempurna!',
        { tone: 'good', stats: { kebahagiaan: 10, kecerdasan: 5, empati: 5 } }),
      ch('Jawab singkat pertanyaan utamanya dengan ramah', 'Gratis · Ramah · +Bahagia',
        'Aku senang masih bisa membantu tugas sekolah anak zaman sekarang.',
        { tone: 'good', stats: { kebahagiaan: 6 } })
    ]),
  ev('lan_32', 'lansia', 'kesehatan', 'Menyambut Pagi dengan Rasa Syukur',
    'Setiap tambahan tahun di usia senja terasa seperti bonus berharga yang patut dirayakan dengan tenang.',
    [
      ch('Nikmati sarapan hangat bersama orang tersayang', 'Gratis · +Bahagia besar, +Sehat, -Stres',
        'Tidak ada yang lebih indah selain pagi yang tenang, sehat, dan dikelilingi kasih sayang.',
        { tone: 'good', stats: { kebahagiaan: 12, kesehatan: 6, stres: -9 } }),
      ch('Luangkan waktu berjalan pagi menghirup udara segar', 'Gratis · +Sehat besar, -Stres',
        'Langkah pelanku di bawah sinar matahari pagi terasa penuh kedamaian.',
        { tone: 'good', stats: { kesehatan: 8, kebahagiaan: 9, stres: -8 } })
    ])
];

// =========================================================================
// BANK KEJADIAN RANTAI DAMPAK (DIPICU BERTAHUN-TAHUN KEMUDIAN!)
// Setiap kejadian selalu menampilkan: "Gara-gara keputusanmu di umur X..."
// =========================================================================
export const CHAIN_FOLLOWUP_EVENTS = {
  chain_balita_rakit_sd: ev('chain_balita_rakit_sd', 'chain', 'prestasi', 'Bakat Merakit di Lomba Prakarya SD',
    'Di kelas prakarya, tanganku langsung cekatan menyusun jembatan stik es krim terkuat hingga semua teman kagum.',
    [
      ch('Ikutkan karyaku ke pameran sekolah', 'Gratis · +Cerdas, +Kreatif, +Hadiah',
        'Karyaku memenangkan juara prakarya dan memicu ketertarikanku pada dunia teknik!',
        { tone: 'good', stats: { kecerdasan: 6, kreativitas: 7, kebahagiaan: 8 }, cash: 75000, cashCat: 'Hadiah Lomba' }),
      ch('Hadiahkan miniatur itu untuk orang tua', 'Gratis · +Relasi besar, +Bahagia',
        'Ayah memajangnya di lemari ruang tamu sambil mengenang betapa tekunnya aku sejak kecil.',
        { tone: 'good', stats: { kebahagiaan: 8, empati: 4 }, relGroup: 'parents', relDelta: 8 })
    ]),
  chain_teman_taman_sd: ev('chain_teman_taman_sd', 'chain', 'pertemanan', 'Bertemu Lagi Teman Taman di Sekolah',
    'Ternyata anak yang dulu kuberi giliran main ayunan di taman kini menjadi teman satu kelasku di SD! Ibunya langsung mengenaliku.',
    [
      ch('Duduk sebangku dan jadi sahabat akrab', 'Gratis · +Bahagia besar, +Relasi',
        'Persahabatan kecil dari taman berlanjut hangat di bangku sekolah dasar!',
        { tone: 'good', stats: { kebahagiaan: 9, empati: 5 }, relGroup: 'friends', relDelta: 12 }),
      ch('Sapa ramah dan main bersama saat istirahat', 'Gratis · +Bahagia, +Relasi',
        'Kami tertawa mengingat kenangan masa balita dulu.',
        { tone: 'good', stats: { kebahagiaan: 6 }, relGroup: 'friends', relDelta: 6 })
    ]),
  chain_suka_baca_sd: ev('chain_suka_baca_sd', 'chain', 'sekolah', 'Lancar Membaca Lebih Cepat dari Teman',
    'Kebiasaan dibacakan cerita sejak kecil membuatku membaca buku pelajaran dan cerita dengan sangat cepat dan paham.',
    [
      ch('Bantu teman yang masih mengeja di kelas', 'Gratis · +Cerdas, +Empati besar',
        'Wali kelas memujiku dan mengangkatku menjadi duta baca kelas!',
        { tone: 'good', stats: { kecerdasan: 7, empati: 7, kebahagiaan: 7 } }),
      ch('Habiskan koleksi buku cerita di perpustakaan', 'Gratis · +Cerdas besar, +Kreatif',
        'Kosakata dan imajinasiku melesat jauh melampaui usiaku.',
        { tone: 'good', stats: { kecerdasan: 8, kreativitas: 6 } })
    ]),
  chain_celengan_penuh_sd: ev('chain_celengan_penuh_sd', 'chain', 'keuangan', 'Celengan Ayam Akhirnya Penuh!',
    'Celengan tanah liat yang kurajin isi sejak balita kini sangat berat dan tak muat lagi dimasuki koin.',
    [
      ch('Pecahkan dan simpan hasilnya di tabungan resmi', 'Gratis · +Kas lumayan, +Disiplin besar',
        'Ternyata koin demi koin yang kusimpan bertahun-tahun terkumpul cukup besar!',
        { tone: 'good', stats: { disiplin: 8, kebahagiaan: 8 }, cash: 350000, cashCat: 'Lainnya' }),
      ch('Belikan buku dan perlengkapan sekolah baru sendiri', 'Gratis · +Bahagia, +Cerdas, +Kas',
        'Orang tuaku bangga melihatku bisa membeli kebutuhan sekolah dari hasil menabung sendiri.',
        { tone: 'good', stats: { kecerdasan: 4, kebahagiaan: 9, disiplin: 6 }, cash: 200000, cashCat: 'Lainnya', relGroup: 'parents', relDelta: 6 })
    ]),
  chain_sd_ketua_kelas_smp: ev('chain_sd_ketua_kelas_smp', 'chain', 'sekolah', 'Dipercaya Memimpin Regu di SMP',
    'Kedisiplinanku sejak piket SD terbawa rapi sampai SMP. Guru langsung menunjukku menjadi pemimpin regu upacara dan kegiatan kelas.',
    [
      ch('Terima amanah dengan penuh tanggung jawab', 'Gratis · +Disiplin besar, +Cerdas, +Reputasi',
        'Kepemimpinanku diakui banyak guru dan teman seangkatan.',
        { tone: 'good', stats: { disiplin: 8, kecerdasan: 4, kebahagiaan: 7 } }),
      ch('Bagikan peran secara bergilir dengan teman', 'Gratis · +Empati, +Relasi',
        'Semua teman merasa dilibatkan dan kelas kami makin kompak.',
        { tone: 'good', stats: { empati: 6, kebahagiaan: 6 }, relGroup: 'friends', relDelta: 8 })
    ]),
  chain_teman_sd_reuni: ev('chain_teman_sd_reuni', 'chain', 'karier', 'Teman Sebangku SD Muncul Lagi!',
    'Tak disangka, teman sebangku yang dulu kupinjami pensil saat ulangan SD kini bekerja di perusahaan besar dan langsung mengenaliku!',
    [
      ch('Sambut hangat dan terima rekomendasi proyek darinya', 'Gratis · +Kas besar, +Relasi, +Bahagia',
        'Kebaikan kecil masa kanak-kanak berbuah peluang kerja sama bernilai besar di masa dewasa!',
        { tone: 'good', stats: { kebahagiaan: 11, stres: -5 }, cash: 5500000, cashCat: 'Gaji', relGroup: 'friends', relDelta: 12 }),
      ch('Ajak makan siang reuni mengenang bangku SD', 'Biaya kecil · +Bahagia besar, +Relasi',
        'Kami tertawa mengingat kotak pensil yang tertinggal dulu. Sahabat sejati kembali terhubung.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -6 }, cash: -150000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 14 })
    ]),
  chain_sd_panggung_sma: ev('chain_sd_panggung_sma', 'chain', 'prestasi', 'Terpilih Jadi MC Acara Besar SMA',
    'Keberanianku tampil sejak membaca puisi di SD membuat suaraku paling percaya diri saat audisi pembawa acara pentas SMA.',
    [
      ch('Tampil memukau memandu seluruh rangkaian acara', 'Gratis · +Penampilan, +Cerdas, +Bahagia',
        'Semua penonton terhibur dan beberapa panitia luar sekolah mulai melirik kemampuanku!',
        { tone: 'good', stats: { penampilan: 7, kecerdasan: 5, kebahagiaan: 9 }, cash: 300000, cashCat: 'Gaji' }),
      ch('Ajak teman pemalu jadi pasangan MC', 'Gratis · +Empati, +Relasi besar',
        'Kami tampil kompak dan temanku berterima kasih karena akhirnya berani bicara di panggung.',
        { tone: 'good', stats: { empati: 7, kebahagiaan: 8 }, relGroup: 'friends', relDelta: 10 })
    ]),
  chain_dompet_kebaikan_dewasa: ev('chain_dompet_kebaikan_dewasa', 'chain', 'keuangan', 'Keluarga Pemilik Dompet Mengingatmu',
    'Bertahun-tahun setelah aku mengembalikan dompet yang jatuh waktu SD, anak dari pemilik dompet itu bertemu denganku di kota dan langsung menawarkan peluang besar.',
    [
      ch('Terima tawaran kerja sama dengan profesional', 'Gratis · +Kas besar, +Integritas, +Bahagia',
        'Kejujuran masa kecilku sungguh membawa berkah besar di usia dewasa!',
        { tone: 'good', stats: { kebahagiaan: 12, integritas: 6 }, cash: 9000000, cashCat: 'Lainnya' }),
      ch('Ucapkan terima kasih dan jalin silaturahmi baik', 'Gratis · +Bahagia, +Relasi',
        'Kebaikan selalu menemukan jalannya sendiri untuk kembali.',
        { tone: 'good', stats: { kebahagiaan: 9, empati: 6 } })
    ]),
  chain_dagang_kecil_kuliah: ev('chain_dagang_kecil_kuliah', 'chain', 'keuangan', 'Naluri Dagang Sejak Bazar SD',
    'Pengalaman berjualan sejak bazar SD membuatku peka melihat peluang usaha kecil-kecilan di lingkungan mahasiswa/kantor.',
    [
      ch('Buka pre-order camilan / barang kebutuhan harian', 'Modal kecil · +Kas besar, +Cerdas',
        'Pelanggan terus berdatangan dan aku menikmati arus kas tambahan yang stabil!',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 8, disiplin: 5 }, cash: 2400000, cashCat: 'Lainnya' }),
      ch('Bantu teman menghitung harga jual usahanya', 'Gratis · +Relasi, +Empati',
        'Usaha temanku selamat dari rugi dan ia memberiku traktiran besar.',
        { tone: 'good', stats: { empati: 6, kebahagiaan: 6 }, relGroup: 'friends', relDelta: 9 })
    ]),
  chain_osis_smp_sma: ev('chain_osis_smp_sma', 'chain', 'sekolah', 'Direkrut Langsung ke Inti Organisasi SMA',
    'Rekam jejak aktif di OSIS SMP membuat kakak kelas SMA langsung menawariku posisi strategis tanpa ragu.',
    [
      ch('Terima dan bawa program kegiatan yang lebih segar', 'Gratis · +Disiplin, +Cerdas, +Relasi',
        'Kepemimpinanku makin terasah dan sangat membantu pengisian portofolio beasiswa!',
        { tone: 'good', stats: { disiplin: 7, kecerdasan: 5, kebahagiaan: 7 } }),
      ch('Pilih posisi penasihat agar fokus nilai ujian', 'Gratis · Seimbang · -Stres',
        'Aku tetap berkontribusi tanpa mengorbankan persiapan masa depan.',
        { tone: 'good', stats: { kecerdasan: 4, stres: -3 } })
    ]),
  chain_smp_bela_teman_kerja: ev('chain_smp_bela_teman_kerja', 'chain', 'karier', 'Teman yang Pernah Kubela Kini Jadi Mitra',
    'Teman SMP yang dulu kubela dari perundungan grup kelas ternyata kini menjadi manajer rekrutmen/mitra bisnis. Ia tidak pernah melupakan pembelaanku!',
    [
      ch('Sambut kolaborasi dan terima dukungan kariernya', 'Gratis · +Kas besar, +Bahagia, +Relasi',
        'Ia mempercayaiku penuh karena tahu watak asliku sejak remaja!',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -6 }, cash: 7500000, cashCat: 'Gaji', relGroup: 'friends', relDelta: 14 }),
      ch('Cukup bersyukur melihatnya sukses dan makan bersama', 'Biaya kecil · +Bahagia sangat tinggi',
        'Melihat sahabat lama tumbuh kuat dan sukses adalah hadiah paling mengharukan.',
        { tone: 'good', stats: { kebahagiaan: 12, empati: 7 }, cash: -180000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 12 })
    ]),
  chain_smp_karya_beasiswa: ev('chain_smp_karya_beasiswa', 'chain', 'prestasi', 'Jejak Karya Ilmiah Buka Pintu Beasiswa',
    'Piagam karya penyaring air waktu SMP ternyata jadi pembuka obrolan paling memukau saat wawancara seleksi beasiswa!',
    [
      ch('Paparkan perkembangan ide proyeknya dengan mantap', 'Gratis · +Cerdas, +Dana Apresiasi',
        'Penguji sangat terkesan dengan konsistensiku dan memberikan hibah dana pendidikan!',
        { tone: 'good', stats: { kecerdasan: 7, kebahagiaan: 10 }, cash: 3500000, cashCat: 'Beasiswa' }),
      ch('Jadikan motivasi membuat karya lebih besar lagi', 'Gratis · +Kreatif, +Disiplin',
        'Semangat inovasiku menyala lebih terang dari sebelumnya.',
        { tone: 'good', stats: { kreativitas: 8, disiplin: 6 } })
    ]),
  chain_wirausaha_smp_dewasa: ev('chain_wirausaha_smp_dewasa', 'chain', 'keuangan', 'Pelanggan Lama Jadi Investor Pertama',
    'Kebiasaan berdagang jujur sejak SMP membuat banyak teman lama percaya penuh saat mendengar rencana usahaku.',
    [
      ch('Terima suntikan modal kecil untuk ekspansi terukur', 'Gratis · +Kas besar, +Karier',
        'Modal kerja bertambah dan usahaku naik kelas jauh lebih cepat!',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 9 }, cash: 10000000, cashCat: 'Lainnya' }),
      ch('Tetap jalan dengan modal sendiri dulu biar bebas', 'Gratis · +Disiplin, -Stres',
        'Aku menghargai kepercayaan mereka sambil menjaga kemandirian finansial.',
        { tone: 'good', stats: { disiplin: 6, stres: -4 } })
    ]),
  chain_sma_pensi_karier: ev('chain_sma_pensi_karier', 'chain', 'karier', 'Jejaring Panitia Pensi Membawa Proyek',
    'Salah satu sponsor yang dulu pernah kuajak kerja sama saat pensi SMA kini menghubungi lagi untuk proyek acara profesional!',
    [
      ch('Tangani proyeknya dengan standar profesional', 'Gratis · +Kas besar, +Cerdas',
        'Pengalaman organisasi masa SMA benar-benar terbayar lunas di dunia kerja!',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 9, disiplin: 5 }, cash: 6000000, cashCat: 'Gaji' }),
      ch('Rekomendasikan ke sahabat yang sedang butuh proyek', 'Gratis · +Empati besar, +Relasi',
        'Sahabatku sangat berterima kasih atas peluang emas itu.',
        { tone: 'good', stats: { empati: 8, kebahagiaan: 8 }, relGroup: 'friends', relDelta: 12 })
    ]),
  chain_joki_ketahuan_kuliah: ev('chain_joki_ketahuan_kuliah', 'chain', 'kejutan', 'Godaan Jalan Pintas Berbalik Menjadi Masalah',
    'Kenalan lama dari masa joki tugas SMA kembali muncul dan mengancam menyebarkan cerita lama jika aku tidak membantunya curang lagi.',
    [
      ch('Tolak tegas dan akui kesalahan masa lalu jika perlu', 'Gratis · Risiko stres awal · +Integritas besar',
        'Aku memutus rantai kebiasaan buruk itu selamanya. Dadaku akhirnya lega tanpa bayang-bayang rahasia.',
        { tone: 'good', stats: { integritas: 10, stres: 4, kebahagiaan: 4 } }),
      ch('Bayar uang diam agar ia tidak bicara', 'Biaya besar · Risiko stres & integritas turun',
        'Masalah reda sementara, tapi aku menyesali keputusan jalan pintas masa lalu.',
        { tone: 'bad', stats: { integritas: -8, stres: 10, kebahagiaan: -6 }, cash: -1200000, cashCat: 'Lainnya' })
    ]),
  chain_sma_freelance_klien: ev('chain_sma_freelance_klien', 'chain', 'karier', 'Klien Masa SMA Kembali Membawa Kontrak',
    'Komunitas yang dulu pernah kubantu desain/fotonya saat SMA kini tumbuh besar dan langsung mencariku untuk kontrak tahunan!',
    [
      ch('Ambil kontraknya dengan tarif profesional', 'Gratis · +Kas besar, +Bahagia',
        'Kualitas kerja sejak muda benar-benar membuka pintu rezeki bertahun-tahun kemudian.',
        { tone: 'good', stats: { kebahagiaan: 9, kreativitas: 5 }, cash: 5000000, cashCat: 'Gaji' }),
      ch('Kerjakan bersama tim kecil agar tidak kelelahan', 'Gratis · Seimbang · +Kas, +Relasi',
        'Proyek sukses tanpa membuatku kewalahan.',
        { tone: 'good', stats: { kebahagiaan: 7, stres: -3 }, cash: 2800000, cashCat: 'Gaji' })
    ]),
  chain_alumni_sma_rekomendasi: ev('chain_alumni_sma_rekomendasi', 'chain', 'karier', 'Pesan Tak Terduga dari Senior Alumni',
    'Alumni yang dulu kuajak berdiskusi saat seminar SMA mengirim pesan tentang posisi bagus yang cocok dengan latar belakangku.',
    [
      ch('Segera tanggapi dan ikuti arahannya', 'Gratis · +Cerdas, +Bonus/Peluang',
        'Bimbingan senior itu membantuku melompati banyak hambatan karier di usia muda!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 9 }, cash: 3000000, cashCat: 'Gaji' }),
      ch('Ucapkan terima kasih dan simpan untuk rencana berikutnya', 'Gratis · +Relasi baik',
        'Jejaring baik tetap terjaga hangat untuk masa depan.',
        { tone: 'good', stats: { kebahagiaan: 5 } })
    ]),
  chain_melek_finansial_dewasa: ev('chain_melek_finansial_dewasa', 'chain', 'keuangan', 'Buah Manis Kebiasaan Catat Keuangan',
    'Kebiasaan mencatat arus kas sejak SMA membuat tabunganku tumbuh jauh lebih cepat dari perkiraan dan terhindar dari kebocoran halus.',
    [
      ch('Alokasikan sebagian hasil hemat ke instrumen produktif', 'Gratis · +Kas besar, +Disiplin, -Stres',
        'Disiplin finansial kecil yang dijaga bertahun-tahun menghasilkan rasa aman luar biasa!',
        { tone: 'good', stats: { disiplin: 8, stres: -8, kebahagiaan: 9 }, cash: 6500000, cashCat: 'Lainnya' }),
      ch('Rayakan pencapaian kecil bersama keluarga tercinta', 'Biaya kecil · +Bahagia besar, +Relasi',
        'Makan malam hangat bersama keluarga dari hasil ketekunan sendiri terasa begitu nikmat.',
        { tone: 'good', stats: { kebahagiaan: 11, stres: -6 }, cash: 4000000, cashCat: 'Lainnya', relGroup: 'parents', relDelta: 8 })
    ]),
  chain_sahabat_sma_rantau: ev('chain_sahabat_sma_rantau', 'chain', 'pertemanan', 'Reuni Haru dengan Sahabat Rantau',
    'Sahabat SMA yang dulu pindah kota akhirnya berkunjung ke kotaku! Ia masih menyimpan foto lama kami di dompetnya.',
    [
      ch('Ajak keliling tempat kenangan lama seharian', 'Biaya kecil · +Bahagia sangat tinggi, +Relasi',
        'Rasanya waktu tak pernah berubah! Kami tertawa hingga lupa usia.',
        { tone: 'good', stats: { kebahagiaan: 14, stres: -10 }, cash: -250000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 15 }),
      ch('Jamuan makan malam hangat di rumahku', 'Biaya kecil · +Bahagia besar, +Relasi',
        'Obrolan hangat di ruang tamu berlangsung hingga tengah malam.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -8 }, cash: -150000, cashCat: 'Gaya Hidup', relGroup: 'friends', relDelta: 14 })
    ]),
  chain_asdos_rekomendasi_kerja: ev('chain_asdos_rekomendasi_kerja', 'chain', 'karier', 'Surat Rekomendasi Emas dari Dosen',
    'Dosen pembimbing praktikum yang dulu kubantu dengan tekun merekomendasikan namaku langsung ke mitra industri besar!',
    [
      ch('Ambil kesempatan wawancara khusus tersebut', 'Gratis · +Kas besar, +Cerdas, +Bahagia',
        'Rekomendasi itu langsung mempercepat langkah karierku dan memberi bonus sambutan!',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 10 }, cash: 6000000, cashCat: 'Gaji' }),
      ch('Kunjungi beliau membawa buah tangan terima kasih', 'Biaya kecil · +Empati, +Bahagia',
        'Silaturahmi dengan guru dan dosen selalu membuka keberkahan baru.',
        { tone: 'good', stats: { empati: 7, kebahagiaan: 9 }, cash: -150000, cashCat: 'Lainnya' })
    ]),
  chain_magang_tawaran_kerja: ev('chain_magang_tawaran_kerja', 'chain', 'karier', 'Panggilan Kembali dari Tempat Magang',
    'Manajer tempatku magang dulu menghubungi kembali! Mereka sangat puas pada hasil kerjaku dan menawarkan proyek penuh.',
    [
      ch('Terima tawaran dengan penuh semangat', 'Gratis · +Kas besar, +Bahagia, +Karier',
        'Kerja keras saat magang benar-benar terbayar manis!',
        { tone: 'good', stats: { kebahagiaan: 11, disiplin: 5 }, cash: 7000000, cashCat: 'Gaji' }),
      ch('Jadikan mitra sampingan di akhir pekan', 'Gratis · +Kas sedang, fleksibel',
        'Tambahan penghasilan masuk tanpa mengganggu agenda utamaku.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: 2 }, cash: 3500000, cashCat: 'Gaji' })
    ]),
  chain_kkn_relasi_desa: ev('chain_kkn_relasi_desa', 'chain', 'lingkungan', 'Kiriman Hasil Panen dari Warga Desa KKN',
    'Warga desa yang dulu kubantu memasarkan UMKM saat KKN mengirim kabar gembira: usaha mereka kini maju pesat dan mengirim bingkisan hasil bumi!',
    [
      ch('Sambut hangat dan kunjungi mereka saat libur nanti', 'Gratis · +Bahagia besar, +Empati besar',
        'Mengetahui bantuanku dulu mengubah ekonomi banyak keluarga membuat hatiku haru luar biasa.',
        { tone: 'good', stats: { kebahagiaan: 13, empati: 9, stres: -8 } }),
      ch('Bantu hubungkan produk mereka ke pembeli kota', 'Gratis · +Kas, +Empati, +Reputasi',
        'Pesanan mereka makin melejit dan mereka memberiku komisi sukarela.',
        { tone: 'good', stats: { kebahagiaan: 10, empati: 8 }, cash: 2500000, cashCat: 'Lainnya' })
    ]),
  chain_teman_utang_balas_budi: ev('chain_teman_utang_balas_budi', 'chain', 'keuangan', 'Balas Budi Teman Lama di Saat Tepat',
    'Teman yang dulu kubantu membayar sewa kos saat masa kuliah kini sukses besar dan menghadiahkanku peluang sekaligus bingkisan terima kasih.',
    [
      ch('Terima dengan penuh syukur dan jaga persahabatan', 'Gratis · +Kas besar, +Bahagia besar',
        'Ia berkata tidak akan pernah melupakan siapa yang menolongnya saat sedang di titik terendah.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -6 }, cash: 4500000, cashCat: 'Lainnya', relGroup: 'friends', relDelta: 12 }),
      ch('Cukup terima traktiran makan malam hangatnya', 'Gratis · +Bahagia, +Relasi sangat kuat',
        'Persahabatan tulus lebih berharga dari nominal apa pun.',
        { tone: 'good', stats: { kebahagiaan: 11, empati: 7 }, relGroup: 'friends', relDelta: 15 })
    ]),
  chain_proyek_sukses_promosi: ev('chain_proyek_sukses_promosi', 'chain', 'karier', 'Apresiasi Manajemen atas Proyek Strategis',
    'Hasil proyek strategis yang dulu kutuntaskan dengan gemilang masih terus menghasilkan dampak besar bagi perusahaan.',
    [
      ch('Ajukan kenaikan tunjangan dan terima bonus kinerja', 'Gratis · +Kas besar, +Bahagia',
        'Manajemen langsung menyetujui bonus apresiasi besar untuk dedikasiku!',
        { tone: 'good', stats: { kebahagiaan: 11, disiplin: 4 }, cash: 12000000, cashCat: 'Gaji' }),
      ch('Bagikan sebagian bonus syukuran dengan tim', 'Gratis · +Relasi besar, +Kas, +Bahagia',
        'Seluruh tim bersorak kompak dan dukungan kerja di kantor makin solid.',
        { tone: 'good', stats: { kebahagiaan: 12, empati: 7 }, cash: 8500000, cashCat: 'Gaji', relGroup: 'friends', relDelta: 10 })
    ]),
  chain_usaha_sampingan_panen: ev('chain_usaha_sampingan_panen', 'chain', 'keuangan', 'Dividen Usaha Sampingan Mencair',
    'Usaha sampingan yang dulu kurintis dengan kontrak rapi kini balik modal penuh dan membagikan keuntungan besar!',
    [
      ch('Ambil hasil keuntungan untuk memperkuat tabungan keluarga', 'Gratis · +Kas sangat besar, -Stres',
        'Kesabaran dan ketelitian membaca kontrak benar-benar membuahkan hasil manis!',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -9 }, cash: 18000000, cashCat: 'Lainnya' }),
      ch('Putar separuhnya kembali untuk memperbesar usaha', 'Gratis · +Kas besar, +Cerdas',
        'Aset produktifku makin kuat bertumbuh untuk masa depan.',
        { tone: 'good', stats: { kebahagiaan: 10, kecerdasan: 5 }, cash: 10000000, cashCat: 'Lainnya' })
    ]),
  chain_rt_dibantu_warga: ev('chain_rt_dibantu_warga', 'chain', 'lingkungan', 'Warga RT Sigap Membantu Saat Butuh',
    'Saat rumahku mengalami gangguan listrik/atap di malam hujan, para tetangga yang dulu kurawat kerukunannya langsung datang bergotong royong membantu!',
    [
      ch('Ucapkan terima kasih dan buatkan kopi hangat untuk semua', 'Gratis · +Bahagia besar, +Empati, -Stres',
        'Betapa berharganya hidup bertetangga yang rukun dan saling menjaga.',
        { tone: 'good', stats: { kebahagiaan: 12, stres: -9, empati: 8 } }),
      ch('Berikan bingkisan kecil keesokan harinya', 'Biaya kecil · +Reputasi, +Bahagia',
        'Suasana lingkungan makin hangat seperti keluarga besar sendiri.',
        { tone: 'good', stats: { kebahagiaan: 10, empati: 6 }, cash: -250000, cashCat: 'Lainnya' })
    ]),
  chain_junior_jadi_bos: ev('chain_junior_jadi_bos', 'chain', 'karier', 'Junior Bimbinganku Kini Jadi Pemimpin Divisi',
    'Anak baru yang dulu kubimbing sabar di kantor kini sukses memimpin proyek besar dan langsung mengundangku sebagai penasihat terhormat.',
    [
      ch('Terima undangan sebagai penasihat dengan bangga', 'Gratis · +Kas besar, +Bahagia besar',
        'Ia berkata semua standar kerja baiknya berawal dari kesabaranku membimbing dulu.',
        { tone: 'good', stats: { kebahagiaan: 13, empati: 6 }, cash: 9500000, cashCat: 'Gaji' }),
      ch('Dukung dari jauh dan doakan kesuksesannya', 'Gratis · +Bahagia, +Empati',
        'Melihat orang yang kubantu tumbuh lebih tinggi adalah kebanggaan tersendiri.',
        { tone: 'good', stats: { kebahagiaan: 10, empati: 8 } })
    ]),
  chain_pensiun_tenang_lansia: ev('chain_pensiun_tenang_lansia', 'chain', 'keuangan', 'Hasil Dana Pensiun Matang di Hari Tua',
    'Tabungan hari tua yang kurajin sisihkan secara disiplin sejak usia dewasa kini jatuh tempo dengan hasil yang sangat menenangkan!',
    [
      ch('Cairkan untuk menikmati masa senja yang nyaman & berbagi', 'Gratis · +Kas sangat besar, +Bahagia, -Stres',
        'Keputusan bijak bertahun-tahun lalu membuat masa tuaku benar-benar merdeka dan bahagia!',
        { tone: 'good', stats: { kebahagiaan: 15, stres: -12, kesehatan: 4 }, cash: 25000000, cashCat: 'Lainnya' }),
      ch('Sisihkan sebagian untuk bekal pendidikan cucu', 'Gratis · +Bahagia, +Relasi keluarga besar',
        'Anak dan cucuku sangat terharu atas perhatian dan perencanaanku yang jauh ke depan.',
        { tone: 'good', stats: { kebahagiaan: 14, empati: 8, stres: -10 }, cash: 15000000, cashCat: 'Lainnya', relGroup: 'children', relDelta: 14 })
    ])
};

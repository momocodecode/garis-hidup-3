export const BASE_SEKOLAH_BANK = {
  // ===== SD (6 MAPEL) =====
  'Matematika': [
    // SD Kelas 1 (Tier 1)
    { id: 'mat_sd1_1', tier: 1, grade: 'SD 1', q: 'Hasil dari 4 + 3 adalah...', opts: ['6', '7', '8', '9'], a: 1 },
    { id: 'mat_sd1_2', tier: 1, grade: 'SD 1', q: 'Ibu punya 9 apel lalu dimakan 4. Sisa apel Ibu adalah...', opts: ['4', '6', '5', '3'], a: 2 },
    { id: 'mat_sd1_3', tier: 1, grade: 'SD 1', q: 'Angka yang terletak tepat setelah 19 adalah...', opts: ['18', '20', '21', '10'], a: 1 },
    // SD Kelas 2 (Tier 1)
    { id: 'mat_sd2_1', tier: 1, grade: 'SD 2', q: 'Bangun datar yang memiliki 3 sisi adalah...', opts: ['Persegi', 'Lingkaran', 'Segitiga', 'Trapesium'], a: 2 },
    { id: 'mat_sd2_2', tier: 1, grade: 'SD 2', q: 'Hasil dari 15 + 12 adalah...', opts: ['27', '25', '28', '26'], a: 0 },
    { id: 'mat_sd2_3', tier: 1, grade: 'SD 2', q: 'Hasil dari 4 × 3 adalah...', opts: ['7', '10', '12', '16'], a: 2 },
    // SD Kelas 3 (Tier 2)
    { id: 'mat1', tier: 2, grade: 'SD 3', q: 'Hasil dari 7 × 8 adalah...', opts: ['54', '56', '64', '48'], a: 1 },
    { id: 'mat_sd3_1', tier: 2, grade: 'SD 3', q: '1 jam sama dengan ... menit.', opts: ['30', '45', '60', '100'], a: 2 },
    { id: 'mat_sd3_2', tier: 2, grade: 'SD 3', q: 'Keliling persegi dengan panjang sisi 6 cm adalah...', opts: ['12 cm', '18 cm', '36 cm', '24 cm'], a: 3 },
    // SD Kelas 4 (Tier 2)
    { id: 'mat_sd4_1', tier: 2, grade: 'SD 4', q: 'Pecahan yang senilai dengan 1/2 adalah...', opts: ['2/3', '3/5', '2/4', '1/4'], a: 2 },
    { id: 'mat_sd4_2', tier: 2, grade: 'SD 4', q: 'Sudut yang besarnya tepat 90° disebut sudut...', opts: ['Lancip', 'Siku-siku', 'Tumpul', 'Lurus'], a: 1 },
    // SD Kelas 5 (Tier 3)
    { id: 'mat2', tier: 3, grade: 'SD 5', q: 'Hasil dari 144 dibagi 12 adalah...', opts: ['11', '12', '13', '14'], a: 1 },
    { id: 'mat4', tier: 3, grade: 'SD 5', q: 'Luas segitiga dengan alas 12 cm dan tinggi 8 cm adalah...', opts: ['48 cm²', '96 cm²', '20 cm²', '40 cm²'], a: 0 },
    { id: 'mat_sd5_1', tier: 3, grade: 'SD 5', q: 'KPK dari 6 dan 8 adalah...', opts: ['12', '18', '24', '48'], a: 2 },
    // SD Kelas 6 (Tier 3)
    { id: 'mat8', tier: 3, grade: 'SD 6', q: 'Akar kuadrat dari 225 adalah...', opts: ['13', '14', '15', '16'], a: 2 },
    { id: 'mat_sd6_1', tier: 3, grade: 'SD 6', q: 'Volume kubus dengan panjang rusuk 5 cm adalah...', opts: ['25 cm³', '75 cm³', '100 cm³', '125 cm³'], a: 3 },
    // SMP (Kelas 7–9)
    { id: 'mat3', tier: 2, grade: 'SMP 7-9', q: 'Jika 3x + 6 = 21, maka nilai x adalah...', opts: ['3', '4', '5', '6'], a: 2 },
    { id: 'mat_smp1', tier: 2, grade: 'SMP 7-9', q: 'Segitiga siku-siku dengan sisi tegak 6 cm dan 8 cm memiliki sisi miring...', opts: ['9 cm', '10 cm', '12 cm', '14 cm'], a: 1 },
    { id: 'mat_smp2', tier: 3, grade: 'SMP 7-9', q: 'Gradien garis dengan persamaan y = 4x - 7 adalah...', opts: ['-7', '4', '7', '-4'], a: 1 },
    // SMA (Kelas 10–12)
    { id: 'mat6', tier: 3, grade: 'SMA 10-12', q: 'Nilai dari sin 30° adalah...', opts: ['1', '0', '1/2', '√3/2'], a: 2 },
    { id: 'mat7', tier: 3, grade: 'SMA 10-12', q: 'Nilai logaritma dari ²log 32 adalah...', opts: ['4', '5', '6', '8'], a: 1 },
    { id: 'mat5', tier: 3, grade: 'SMA 10-12', q: 'Turunan pertama dari f(x) = 4x³ adalah...', opts: ['12x²', '4x²', '12x', '3x²'], a: 0 }
  ],

  'Bahasa Indonesia': [
    // SD Kelas 1–2 (Tier 1)
    { id: 'bin_sd1_1', tier: 1, grade: 'SD 1', q: 'Huruf vokal dalam abjad adalah...', opts: ['a, i, u, e, o', 'b, c, d, f, g', 'm, n, p, q, r', 's, t, v, w, x'], a: 0 },
    { id: 'bin_sd1_2', tier: 1, grade: 'SD 1', q: 'Lawan kata dari "besar" adalah...', opts: ['Panjang', 'Tinggi', 'Kecil', 'Berat'], a: 2 },
    { id: 'bin_sd2_1', tier: 1, grade: 'SD 2', q: 'Tanda baca di akhir kalimat tanya adalah...', opts: ['Titik (.)', 'Koma (,)', 'Tanda seru (!)', 'Tanda tanya (?)'], a: 3 },
    { id: 'bin_sd2_2', tier: 1, grade: 'SD 2', q: 'Kata "ibu" terdiri dari berapa suku kata?', opts: ['1', '2', '3', '4'], a: 1 },
    // SD Kelas 3–4 (Tier 2)
    { id: 'bin_sd3_1', tier: 2, grade: 'SD 3', q: 'Persamaan kata (sinonim) dari "pandai" adalah...', opts: ['Malas', 'Pintar', 'Lambat', 'Sedih'], a: 1 },
    { id: 'bin_sd3_2', tier: 2, grade: 'SD 3', q: 'Penulisan huruf kapital yang benar terdapat pada kalimat...', opts: ['ani pergi ke bali.', 'Ani pergi ke bali.', 'Ani pergi ke Bali.', 'ani Pergi ke Bali.'], a: 2 },
    { id: 'bin_sd4_1', tier: 2, grade: 'SD 4', q: 'Kata dasar dari "menulis" adalah...', opts: ['Nulis', 'Tulis', 'Ulis', 'Menul'], a: 1 },
    { id: 'bin_sd4_2', tier: 2, grade: 'SD 4', q: 'Tokoh yang memiliki watak jahat dalam sebuah cerita disebut tokoh...', opts: ['Protagonis', 'Antagonis', 'Figuran', 'Narator'], a: 1 },
    // SD Kelas 5–6 (Tier 3)
    { id: 'bin4', tier: 3, grade: 'SD 5', q: 'Kalimat utama dalam sebuah paragraf memuat...', opts: ['Gagasan pokok', 'Daftar pustaka', 'Catatan kaki', 'Judul bab'], a: 0 },
    { id: 'bin5', tier: 3, grade: 'SD 5', q: 'Pesan moral yang ingin disampaikan pengarang dalam cerita disebut...', opts: ['Alur', 'Latar', 'Amanat', 'Sudut pandang'], a: 2 },
    { id: 'bin_sd6_1', tier: 3, grade: 'SD 6', q: 'Pantun dalam satu bait terdiri dari ... baris.', opts: ['2', '3', '4', '6'], a: 2 },
    { id: 'bin_sd6_2', tier: 3, grade: 'SD 6', q: 'Ungkapan "buah tangan" memiliki arti...', opts: ['Anak kandung', 'Oleh-oleh', 'Hasil kebun', 'Tangan kanan'], a: 1 },
    // SMP & SMA
    { id: 'bin1', tier: 2, grade: 'SMP 7-9', q: 'Penulisan kata baku yang tepat menurut KBBI adalah...', opts: ['Apotik', 'Apotek', 'Praktek', 'Aktifitas'], a: 1 },
    { id: 'bin2', tier: 2, grade: 'SMP 7-9', q: 'Majas yang menggambarkan benda mati seolah hidup disebut...', opts: ['Hiperbola', 'Personifikasi', 'Ironi', 'Litotes'], a: 1 },
    { id: 'bin3', tier: 3, grade: 'SMA 10-12', q: 'Sinonim dari kata "akselerasi" adalah...', opts: ['Perlambatan', 'Percepatan', 'Penghentian', 'Pengurangan'], a: 1 },
    { id: 'bin_sma1', tier: 3, grade: 'SMA 10-12', q: 'Paragraf yang kalimat utamanya terletak di akhir disebut paragraf...', opts: ['Deduktif', 'Induktif', 'Campuran', 'Deskriptif'], a: 1 }
  ],

  'IPAS (Sains & Sosial)': [
    // SD Kelas 1–2 (Tier 1)
    { id: 'ipas_sd1_1', tier: 1, grade: 'SD 1', q: 'Matahari terbit dari arah...', opts: ['Barat', 'Utara', 'Timur', 'Selatan'], a: 2 },
    { id: 'ipas_sd1_2', tier: 1, grade: 'SD 1', q: 'Indra pada tubuh manusia yang digunakan untuk mendengar adalah...', opts: ['Mata', 'Hidung', 'Telinga', 'Kulit'], a: 2 },
    { id: 'ipas_sd2_1', tier: 1, grade: 'SD 2', q: 'Hewan yang berkembang biak dengan cara bertelur adalah...', opts: ['Kucing', 'Ayam', 'Kambing', 'Sapi'], a: 1 },
    { id: 'ipas_sd2_2', tier: 1, grade: 'SD 2', q: 'Benda yang bentuknya selalu mengikuti wadahnya adalah benda...', opts: ['Padat', 'Cair', 'Kayu', 'Batu'], a: 1 },
    // SD Kelas 3–4 (Tier 2)
    { id: 'ipas2', tier: 2, grade: 'SD 3', q: 'Hewan yang bernapas menggunakan insang adalah...', opts: ['Kucing', 'Ikan Gurame', 'Burung', 'Kambing'], a: 1 },
    { id: 'ipas3', tier: 2, grade: 'SD 3', q: 'Benda cair yang berubah menjadi padat saat didinginkan disebut...', opts: ['Mencair', 'Membeku', 'Menguap', 'Menyublim'], a: 1 },
    { id: 'ipas5', tier: 2, grade: 'SD 4', q: 'Bagian tumbuhan yang berfungsi menyerap air dari dalam tanah adalah...', opts: ['Daun', 'Bunga', 'Akar', 'Batang'], a: 2 },
    { id: 'ipas_sd4_1', tier: 2, grade: 'SD 4', q: 'Hewan pemakan daging disebut...', opts: ['Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'], a: 1 },
    // SD Kelas 5–6 (Tier 3)
    { id: 'ipas1', tier: 3, grade: 'SD 5', q: 'Tumbuhan membuat makanannya sendiri melalui proses...', opts: ['Respirasi', 'Fotosintesis', 'Penguapan', 'Pencernaan'], a: 1 },
    { id: 'ipas4', tier: 3, grade: 'SD 5', q: 'Pulau terbesar yang seluruh wilayahnya berada di Indonesia adalah...', opts: ['Jawa', 'Sumatra', 'Bali', 'Madura'], a: 1 },
    { id: 'ipas_sd6_1', tier: 3, grade: 'SD 6', q: 'Planet terdekat dengan Matahari dalam tata surya kita adalah...', opts: ['Venus', 'Mars', 'Merkurius', 'Bumi'], a: 2 },
    { id: 'ipas_sd6_2', tier: 3, grade: 'SD 6', q: 'Kegiatan menyalurkan barang dari produsen ke konsumen disebut...', opts: ['Produksi', 'Konsumsi', 'Distribusi', 'Investasi'], a: 2 }
  ],

  'Pendidikan Pancasila': [
    // SD Kelas 1–2 (Tier 1)
    { id: 'pkn_sd1_1', tier: 1, grade: 'SD 1', q: 'Warna bendera negara Indonesia adalah...', opts: ['Merah Putih', 'Putih Biru', 'Merah Kuning', 'Hijau Putih'], a: 0 },
    { id: 'pkn_sd1_2', tier: 1, grade: 'SD 1', q: 'Lagu kebangsaan Indonesia berjudul...', opts: ['Garuda Pancasila', 'Indonesia Raya', 'Halo-Halo Bandung', 'Satu Nusa Satu Bangsa'], a: 1 },
    { id: 'pkn_sd2_1', tier: 1, grade: 'SD 2', q: 'Jumlah sila dalam Pancasila adalah...', opts: ['3', '4', '5', '6'], a: 2 },
    { id: 'pkn_sd2_2', tier: 1, grade: 'SD 2', q: 'Membersihkan kelas bersama-sama mencerminkan sikap...', opts: ['Gotong royong', 'Egois', 'Malas', 'Sombong'], a: 0 },
    // SD Kelas 3–4 (Tier 2)
    { id: 'pkn1', tier: 2, grade: 'SD 3', q: 'Lambang sila pertama Pancasila adalah...', opts: ['Pohon Beringin', 'Rantai Emas', 'Bintang', 'Kepala Banteng'], a: 2 },
    { id: 'pkn2', tier: 2, grade: 'SD 3', q: 'Semboyan negara Indonesia adalah...', opts: ['Tut Wuri Handayani', 'Bhinneka Tunggal Ika', 'Maju Tak Gentar', 'Bersatu Kita Teguh'], a: 1 },
    { id: 'pkn_sd4_1', tier: 2, grade: 'SD 4', q: 'Padi dan kapas merupakan lambang Pancasila sila ke-...', opts: ['Dua', 'Tiga', 'Empat', 'Lima'], a: 3 },
    { id: 'pkn_sd4_2', tier: 2, grade: 'SD 4', q: 'Pohon Beringin adalah lambang Pancasila sila ke-...', opts: ['Satu', 'Dua', 'Tiga', 'Empat'], a: 2 },
    // SD Kelas 5–6 (Tier 3)
    { id: 'pkn3', tier: 3, grade: 'SD 5', q: 'Sikap menghormati perbedaan agama dan suku mencerminkan nilai...', opts: ['Toleransi', 'Egoisme', 'Individualisme', 'Monopoli'], a: 0 },
    { id: 'pkn4', tier: 3, grade: 'SD 5', q: 'Musyawarah untuk mencapai mufakat sesuai dengan sila ke-...', opts: ['Dua', 'Tiga', 'Empat', 'Lima'], a: 2 },
    { id: 'pkn_sd6_1', tier: 3, grade: 'SD 6', q: 'Tanggal 1 Juni setiap tahunnya diperingati sebagai Hari...', opts: ['Kemerdekaan RI', 'Lahir Pancasila', 'Sumpah Pemuda', 'Pahlawan'], a: 1 },
    { id: 'pkn_sd6_2', tier: 3, grade: 'SD 6', q: 'Sesuatu yang mutlak harus kita terima sebagai warga negara disebut...', opts: ['Kewajiban', 'Hak', 'Sanksi', 'Aturan'], a: 1 }
  ],

  'Seni Budaya & Prakarya': [
    // SD Kelas 1–2 (Tier 1)
    { id: 'sbp_sd1_1', tier: 1, grade: 'SD 1', q: 'Warna primer (dasar) terdiri dari merah, kuning, dan...', opts: ['Hijau', 'Biru', 'Ungu', 'Hitam'], a: 1 },
    { id: 'sbp_sd1_2', tier: 1, grade: 'SD 1', q: 'Alat musik gitar dimainkan dengan cara...', opts: ['Ditiup', 'Dipukul', 'Dipetik', 'Digesek'], a: 2 },
    { id: 'sbp_sd2_1', tier: 1, grade: 'SD 2', q: 'Lagu "Balonku" diciptakan untuk anak-anak dengan tempo...', opts: ['Sedih dan lambat', 'Ceria dan riang', 'Menyeramkan', 'Sangat pelan'], a: 1 },
    { id: 'sbp_sd2_2', tier: 1, grade: 'SD 2', q: 'Alat musik seruling dimainkan dengan cara...', opts: ['Dipukul', 'Ditiup', 'Dipetik', 'Digoyang'], a: 1 },
    // SD Kelas 3–4 (Tier 2)
    { id: 'sbp3', tier: 2, grade: 'SD 3', q: 'Campuran warna primer biru dan kuning akan menghasilkan warna...', opts: ['Ungu', 'Hijau', 'Oranye', 'Cokelat'], a: 1 },
    { id: 'sbp1', tier: 2, grade: 'SD 3', q: 'Alat musik tradisional angklung berasal dari daerah...', opts: ['Jawa Barat', 'Aceh', 'Papua', 'Maluku'], a: 0 },
    { id: 'sbp2', tier: 2, grade: 'SD 4', q: 'Tari Kecak adalah tarian tradisional yang terkenal dari...', opts: ['Bali', 'Lampung', 'Riau', 'Banten'], a: 0 },
    { id: 'sbp_sd4_1', tier: 2, grade: 'SD 4', q: 'Campuran warna merah dan biru akan menghasilkan warna...', opts: ['Hijau', 'Oranye', 'Ungu', 'Kuning'], a: 2 },
    // SD Kelas 5–6 (Tier 3)
    { id: 'sbp4', tier: 3, grade: 'SD 5', q: 'Rumah adat Tongkonan berasal dari provinsi...', opts: ['Sulawesi Selatan', 'Kalimantan Timur', 'Jawa Tengah', 'Jambi'], a: 0 },
    { id: 'sbp_sd5_1', tier: 3, grade: 'SD 5', q: 'Seni melipat kertas yang berasal dari Jepang disebut...', opts: ['Kaligrafi', 'Origami', 'Mozaik', 'Kolase'], a: 1 },
    { id: 'sbp_sd6_1', tier: 3, grade: 'SD 6', q: 'Alat musik Sasando yang berbentuk seperti daun lontar berasal dari...', opts: ['Nusa Tenggara Timur', 'Sumatra Barat', 'Kalimantan Barat', 'Gorontalo'], a: 0 },
    { id: 'sbp_sd6_2', tier: 3, grade: 'SD 6', q: 'Tari Saman yang terkenal dengan gerakan tepuk tangan kompak berasal dari...', opts: ['Aceh', 'Bali', 'Papua', 'Jawa Timur'], a: 0 }
  ],

  'PJOK (Olahraga)': [
    // SD Kelas 1–2 (Tier 1)
    { id: 'pjok_sd1_1', tier: 1, grade: 'SD 1', q: 'Berjalan, berlari, dan melompat termasuk gerak dasar...', opts: ['Lokomotor', 'Diam di tempat', 'Tidur', 'Duduk'], a: 0 },
    { id: 'pjok_sd1_2', tier: 1, grade: 'SD 1', q: 'Agar badan tetap sehat dan bersih, kita sebaiknya mandi sehari...', opts: ['1 kali seminggu', '2 kali sehari', 'Sebulan sekali', 'Tidak pernah'], a: 1 },
    { id: 'pjok_sd2_1', tier: 1, grade: 'SD 2', q: 'Olahraga sepak bola dimainkan dengan cara menendang bola menggunakan...', opts: ['Tangan', 'Kaki', 'Siku', 'Bahu'], a: 1 },
    { id: 'pjok_sd2_2', tier: 1, grade: 'SD 2', q: 'Olahraga renang dilakukan di...', opts: ['Lapangan rumput', 'Kolam air', 'Lintasan aspal', 'Gedung bioskop'], a: 1 },
    // SD Kelas 3–4 (Tier 2)
    { id: 'pjok1', tier: 2, grade: 'SD 3', q: 'Sebelum berolahraga berat, gerakan awal untuk mencegah cedera otot adalah...', opts: ['Pemanasan', 'Langsung sprint', 'Duduk diam', 'Makan berat'], a: 0 },
    { id: 'pjok4', tier: 2, grade: 'SD 3', q: 'Gerakan merenggangkan otot setelah selesai berolahraga disebut...', opts: ['Pendinginan', 'Lompat jauh', 'Lari cepat', 'Tarik tambang'], a: 0 },
    { id: 'pjok_sd4_1', tier: 2, grade: 'SD 4', q: 'Alat yang digunakan untuk memukul kok pada permainan bulu tangkis adalah...', opts: ['Bet', 'Raket', 'Tongkat', 'Stik'], a: 1 },
    { id: 'pjok_sd4_2', tier: 2, grade: 'SD 4', q: 'Latihan push-up bermanfaat untuk melatih kekuatan otot...', opts: ['Lengan dan dada', 'Leher', 'Jari kaki', 'Telinga'], a: 0 },
    // SD Kelas 5–6 (Tier 3)
    { id: 'pjok2', tier: 3, grade: 'SD 5', q: 'Jumlah pemain inti satu tim sepak bola di lapangan adalah...', opts: ['7 orang', '9 orang', '11 orang', '15 orang'], a: 2 },
    { id: 'pjok3', tier: 3, grade: 'SD 5', q: 'Induk olahraga bulu tangkis di Indonesia adalah...', opts: ['PSSI', 'PBSI', 'PBVSI', 'PERBASI'], a: 1 },
    { id: 'pjok_sd6_1', tier: 3, grade: 'SD 6', q: 'Jumlah pemain inti dalam satu tim bola basket di lapangan adalah...', opts: ['5 orang', '6 orang', '9 orang', '11 orang'], a: 0 },
    { id: 'pjok_sd6_2', tier: 3, grade: 'SD 6', q: 'Jumlah pemain inti dalam satu tim bola voli di lapangan adalah...', opts: ['4 orang', '5 orang', '6 orang', '11 orang'], a: 2 }
  ],

  // ===== SMP (4 MAPEL) =====
  'IPA (Fisika & Biologi)': [
    // SMP Kelas 7 (Tier 1)
    { id: 'ipa1', tier: 1, grade: 'SMP 7', q: 'Rumus kimia air adalah...', opts: ['CO2', 'H2O', 'NaCl', 'O2'], a: 1 },
    { id: 'ipa4', tier: 1, grade: 'SMP 7', q: 'Zat hijau daun yang berperan dalam fotosintesis adalah...', opts: ['Stomata', 'Klorofil', 'Xilem', 'Floem'], a: 1 },
    { id: 'ipa_smp7_1', tier: 1, grade: 'SMP 7', q: 'Alat untuk mengukur suhu suatu benda disebut...', opts: ['Barometer', 'Termometer', 'Amperemeter', 'Higrometer'], a: 1 },
    // SMP Kelas 8 (Tier 2)
    { id: 'ipa2', tier: 2, grade: 'SMP 8', q: 'Organ tubuh manusia yang berfungsi memompa darah adalah...', opts: ['Paru-paru', 'Ginjal', 'Jantung', 'Hati'], a: 2 },
    { id: 'ipa3', tier: 2, grade: 'SMP 8', q: 'Satuan SI untuk gaya dalam fisika adalah...', opts: ['Joule', 'Watt', 'Newton', 'Volt'], a: 2 },
    { id: 'ipa_smp8_1', tier: 2, grade: 'SMP 8', q: 'Bunyi tidak dapat merambat melalui...', opts: ['Zat padat', 'Zat cair', 'Udara', 'Ruang hampa'], a: 3 },
    // SMP Kelas 9 (Tier 3)
    { id: 'ipa_smp9_1', tier: 3, grade: 'SMP 9', q: 'Benda bermuatan listrik sejenis jika didekatkan akan saling...', opts: ['Tarik-menarik', 'Tolak-menolak', 'Menempel', 'Netral'], a: 1 },
    { id: 'ipa_smp9_2', tier: 3, grade: 'SMP 9', q: 'Persilangan antara dua individu dengan satu sifat beda disebut...', opts: ['Monohibrid', 'Dihibrid', 'Trihibrid', 'Mutasi'], a: 0 },
    { id: 'ipa_smp9_3', tier: 3, grade: 'SMP 9', q: 'Proses pemecahan amilum oleh enzim amilase pertama kali terjadi di...', opts: ['Lambung', 'Usus halus', 'Mulut', 'Kerongkongan'], a: 2 }
  ],

  'IPS & Sejarah': [
    // SMP Kelas 7 (Tier 1)
    { id: 'ips4', tier: 1, grade: 'SMP 7', q: 'Selat yang memisahkan Pulau Jawa dan Pulau Sumatra adalah...', opts: ['Selat Bali', 'Selat Sunda', 'Selat Malaka', 'Selat Makassar'], a: 1 },
    { id: 'ips_smp7_1', tier: 1, grade: 'SMP 7', q: 'Garis khayal yang membelah bumi menjadi bagian utara dan selatan adalah...', opts: ['Garis Bujur', 'Garis Khatulistiwa', 'Garis Wallace', 'Garis Weber'], a: 1 },
    { id: 'ips_smp7_2', tier: 1, grade: 'SMP 7', q: 'Kebutuhan utama manusia berupa sandang, pangan, dan papan disebut kebutuhan...', opts: ['Sekunder', 'Tersier', 'Primer', 'Mewah'], a: 2 },
    // SMP Kelas 8 (Tier 2)
    { id: 'ips1', tier: 2, grade: 'SMP 8', q: 'Sumpah Pemuda diikrarkan pada tahun...', opts: ['1908', '1928', '1945', '1965'], a: 1 },
    { id: 'ips2', tier: 2, grade: 'SMP 8', q: 'Organisasi pergerakan nasional pertama yang berdiri tahun 1908 adalah...', opts: ['Sarekat Islam', 'Budi Utomo', 'Indische Partij', 'PNI'], a: 1 },
    { id: 'ips3', tier: 2, grade: 'SMP 8', q: 'ASEAN resmi didirikan melalui Deklarasi Bangkok pada tahun...', opts: ['1955', '1967', '1975', '1984'], a: 1 },
    // SMP Kelas 9 (Tier 3)
    { id: 'ips_smp9_1', tier: 3, grade: 'SMP 9', q: 'Benua terluas di permukaan bumi adalah Benua...', opts: ['Afrika', 'Amerika', 'Asia', 'Eropa'], a: 2 },
    { id: 'ips_smp9_2', tier: 3, grade: 'SMP 9', q: 'Proses masuknya pengaruh budaya asing yang tidak menghilangkan budaya asli disebut...', opts: ['Akulturasi', 'Asimilasi', 'Konflik', 'Isolasi'], a: 0 },
    { id: 'ips_smp9_3', tier: 3, grade: 'SMP 9', q: 'Perdagangan antarnegara yang menggunakan mata uang devisa disebut...', opts: ['Barter lokal', 'Perdagangan internasional', 'Koperasi unit desa', 'Pasar kaget'], a: 1 }
  ],

  'Bahasa Inggris': [
    // SMP Kelas 7 (Tier 1)
    { id: 'eng_smp7_1', tier: 1, grade: 'SMP 7', q: 'Lengkapi kalimat: "My brother ___ a student."', opts: ['am', 'is', 'are', 'were'], a: 1 },
    { id: 'eng_smp7_2', tier: 1, grade: 'SMP 7', q: 'Bahasa Inggris dari "perpustakaan" adalah...', opts: ['Bookstore', 'Laboratory', 'Library', 'Canteen'], a: 2 },
    { id: 'eng_smp7_3', tier: 1, grade: 'SMP 7', q: 'Bentuk jamak (plural) yang benar dari kata "child" adalah...', opts: ['Childs', 'Childes', 'Children', 'Childrens'], a: 2 },
    // SMP Kelas 8 (Tier 2)
    { id: 'eng1', tier: 2, grade: 'SMP 8', q: 'Kalimat yang benar dalam bentuk Simple Past Tense adalah...', opts: ['She go to school yesterday', 'She went to school yesterday', 'She going to school yesterday', 'She goes to school yesterday'], a: 1 },
    { id: 'eng2', tier: 2, grade: 'SMP 8', q: 'Antonim (lawan kata) dari "ancient" adalah...', opts: ['Old', 'Modern', 'Rusty', 'Silent'], a: 1 },
    { id: 'eng4', tier: 2, grade: 'SMP 8', q: 'Pilih kata sambung yang tepat: "I studied hard, ___ I passed the exam."', opts: ['but', 'so', 'although', 'unless'], a: 1 },
    // SMP Kelas 9 (Tier 3)
    { id: 'eng3', tier: 3, grade: 'SMP 9', q: 'Arti ungkapan "Break a leg" dalam bahasa Inggris adalah...', opts: ['Semoga berhasil', 'Hati-hati jatuh', 'Berhenti berlari', 'Pergi tidur'], a: 0 },
    { id: 'eng_smp9_1', tier: 3, grade: 'SMP 9', q: 'Bentuk pasif (Passive Voice) dari "Rina writes a letter" adalah...', opts: ['A letter is written by Rina', 'A letter was wrote by Rina', 'A letter writes Rina', 'Rina is written a letter'], a: 0 },
    { id: 'eng_smp9_2', tier: 3, grade: 'SMP 9', q: 'Kalimat pengandaian: "If it rains tomorrow, we ___ at home."', opts: ['stayed', 'will stay', 'would stayed', 'staying'], a: 1 }
  ],

  'Informatika & Prakarya': [
    // SMP Kelas 7 (Tier 1)
    { id: 'inf1', tier: 1, grade: 'SMP 7', q: 'Otak pemrosesan utama pada komputer disebut...', opts: ['CPU', 'Monitor', 'Printer', 'Speaker'], a: 0 },
    { id: 'inf_smp7_1', tier: 1, grade: 'SMP 7', q: 'Perangkat keras yang berfungsi untuk memasukkan teks ke komputer adalah...', opts: ['Monitor', 'Keyboard', 'Proyektor', 'Speaker'], a: 1 },
    { id: 'inf_smp7_2', tier: 1, grade: 'SMP 7', q: 'Aplikasi pengolah angka dalam paket perkantoran disebut...', opts: ['Word Processor', 'Spreadsheet', 'Media Player', 'Antivirus'], a: 1 },
    // SMP Kelas 8 (Tier 2)
    { id: 'inf2', tier: 2, grade: 'SMP 8', q: 'Sistem bilangan yang hanya menggunakan angka 0 dan 1 disebut bilangan...', opts: ['Desimal', 'Biner', 'Oktal', 'Romawi'], a: 1 },
    { id: 'inf3', tier: 2, grade: 'SMP 8', q: 'Urutan langkah logis untuk menyelesaikan suatu masalah pemrograman disebut...', opts: ['Algoritma', 'Wallpaper', 'Kabel LAN', 'Browser'], a: 0 },
    { id: 'inf_smp8_1', tier: 2, grade: 'SMP 8', q: 'Jaringan komputer berskala lokal dalam satu gedung sekolah disebut...', opts: ['WAN', 'LAN', 'MAN', 'VPN'], a: 1 },
    // SMP Kelas 9 (Tier 3)
    { id: 'inf4', tier: 3, grade: 'SMP 9', q: 'Perangkat lunak berbahaya yang mencuri data atau merusak sistem disebut...', opts: ['Malware', 'Firewall', 'Spreadsheet', 'Compiler'], a: 0 },
    { id: 'inf_smp9_1', tier: 3, grade: 'SMP 9', q: 'Teknik penipuan digital lewat tautan palsu untuk mencuri kata sandi disebut...', opts: ['Coding', 'Phishing', 'Rendering', 'Caching'], a: 1 },
    { id: 'inf_smp9_2', tier: 3, grade: 'SMP 9', q: 'Angka desimal 5 jika dikonversi ke dalam bilangan biner adalah...', opts: ['100', '101', '110', '111'], a: 1 }
  ],

  // ===== SMA (3 MAPEL) =====
  'Fisika': [
    // SMA Kelas 10 (Tier 1)
    { id: 'fis1', tier: 1, grade: 'SMA 10', q: 'Hukum II Newton dirumuskan dengan persamaan...', opts: ['E = mc²', 'F = m × a', 'V = I × R', 'P = F / A'], a: 1 },
    { id: 'fis3', tier: 1, grade: 'SMA 10', q: 'Energi yang dimiliki benda karena ketinggiannya disebut energi...', opts: ['Kinetik', 'Potensial', 'Kimia', 'Pegas'], a: 1 },
    { id: 'fis_sma10_1', tier: 1, grade: 'SMA 10', q: 'Besaran yang memiliki nilai sekaligus arah disebut besaran...', opts: ['Skalar', 'Pokok', 'Vektor', 'Satuan'], a: 2 },
    // SMA Kelas 11 (Tier 2)
    { id: 'fis4', tier: 2, grade: 'SMA 11', q: 'Suhu 0°C pada skala Celcius setara dengan skala Kelvin sebesar...', opts: ['100 K', '212 K', '273 K', '373 K'], a: 2 },
    { id: 'fis_sma11_1', tier: 2, grade: 'SMA 11', q: 'Gaya ke atas yang dialami benda saat dicelupkan ke dalam zat cair dijelaskan oleh Hukum...', opts: ['Pascal', 'Archimedes', 'Hooke', 'Boyle'], a: 1 },
    { id: 'fis_sma11_2', tier: 2, grade: 'SMA 11', q: 'Perubahan frekuensi bunyi akibat gerak relatif sumber dan pendengar disebut...', opts: ['Efek Fotolistrik', 'Efek Doppler', 'Interferensi', 'Polarisasi'], a: 1 },
    // SMA Kelas 12 (Tier 3)
    { id: 'fis2', tier: 3, grade: 'SMA 12', q: 'Dalam hukum Ohm, jika tegangan 12 V pada hambatan 4 Ohm, arus listriknya adalah...', opts: ['2 A', '3 A', '4 A', '48 A'], a: 1 },
    { id: 'fis_sma12_1', tier: 3, grade: 'SMA 12', q: 'Rangkaian dua resistor 6 Ohm yang disusun paralel menghasilkan hambatan total...', opts: ['12 Ohm', '6 Ohm', '3 Ohm', '1,5 Ohm'], a: 2 },
    { id: 'fis_sma12_2', tier: 3, grade: 'SMA 12', q: 'Gejala terlepasnya elektron dari permukaan logam saat disinari cahaya disebut...', opts: ['Efek Fotolistrik', 'Induksi Magnet', 'Difraksi', 'Refraksi'], a: 0 }
  ],

  'Biologi': [
    // SMA Kelas 10 (Tier 1)
    { id: 'bio_sma10_1', tier: 1, grade: 'SMA 10', q: 'Urutan takson makhluk hidup dari tingkat tertinggi ke terendah dimulai dari...', opts: ['Spesies', 'Genus', 'Kingdom', 'Famili'], a: 2 },
    { id: 'bio_sma10_2', tier: 1, grade: 'SMA 10', q: 'Organisme parasit obligat yang hanya dapat bereproduksi di dalam sel inang adalah...', opts: ['Jamur', 'Virus', 'Lumut', 'Paku'], a: 1 },
    { id: 'bio_sma10_3', tier: 1, grade: 'SMA 10', q: 'Hubungan saling menguntungkan antara dua spesies berbeda disebut simbiosis...', opts: ['Parasitisme', 'Komensalisme', 'Mutualisme', 'Kompetisi'], a: 2 },
    // SMA Kelas 11 (Tier 2)
    { id: 'bio1', tier: 2, grade: 'SMA 11', q: 'Organel sel yang menjadi pusat respirasi seluler penghasil ATP adalah...', opts: ['Ribosom', 'Mitokondria', 'Lisosom', 'Vakuola'], a: 1 },
    { id: 'bio4', tier: 2, grade: 'SMA 11', q: 'Komponen darah yang berperan dalam proses pembekuan darah saat luka adalah...', opts: ['Eritrosit', 'Leukosit', 'Trombosit', 'Plasma'], a: 2 },
    { id: 'bio_sma11_1', tier: 2, grade: 'SMA 11', q: 'Jaringan tumbuhan yang berfungsi mengangkut air dan mineral dari akar ke daun adalah...', opts: ['Floem', 'Xilem', 'Kambium', 'Epidermis'], a: 1 },
    // SMA Kelas 12 (Tier 3)
    { id: 'bio2', tier: 3, grade: 'SMA 12', q: 'Basa nitrogen yang hanya terdapat pada RNA (tidak ada pada DNA) adalah...', opts: ['Adenin', 'Guanin', 'Urasil', 'Sitosin'], a: 2 },
    { id: 'bio3', tier: 3, grade: 'SMA 12', q: 'Pembelahan sel yang menghasilkan dua sel anak identik disebut...', opts: ['Meiosis', 'Mitosis', 'Osmosis', 'Difusi'], a: 1 },
    { id: 'bio_sma12_1', tier: 3, grade: 'SMA 12', q: 'Enzim bekerja secara spesifik terhadap substrat tertentu, dijelaskan oleh teori...', opts: ['Lock and Key', 'Big Bang', 'Seleksi Alam', 'Abiogenesis'], a: 0 }
  ],

  'Sejarah': [
    // SMA Kelas 10 (Tier 1)
    { id: 'sej4', tier: 1, grade: 'SMA 10', q: 'Kerajaan Hindu tertua di Indonesia yang terletak di Kalimantan Timur adalah...', opts: ['Majapahit', 'Kutai', 'Mataram', 'Singasari'], a: 1 },
    { id: 'sej_sma10_1', tier: 1, grade: 'SMA 10', q: 'Sumpah Palapa yang bertekad menyatukan Nusantara diucapkan oleh...', opts: ['Hayam Wuruk', 'Gajah Mada', 'Ken Arok', 'Raden Wijaya'], a: 1 },
    { id: 'sej_sma10_2', tier: 1, grade: 'SMA 10', q: 'Zaman sebelum manusia mengenal tulisan disebut zaman...', opts: ['Kolonial', 'Praaksara', 'Reformasi', 'Renaissance'], a: 1 },
    // SMA Kelas 11 (Tier 2)
    { id: 'sej2', tier: 2, grade: 'SMA 11', q: 'Sistem tanam paksa pada masa kolonial Belanda dikenal dengan nama...', opts: ['Politik Etis', 'Cultuurstelsel', 'Devide et Impera', 'Landrent'], a: 1 },
    { id: 'sej1', tier: 2, grade: 'SMA 11', q: 'Peristiwa Rengasdengklok terjadi pada tanggal...', opts: ['15 Agustus 1945', '16 Agustus 1945', '17 Agustus 1945', '18 Agustus 1945'], a: 1 },
    { id: 'sej_sma11_1', tier: 2, grade: 'SMA 11', q: 'Kongsi dagang Belanda yang memonopoli rempah-rempah di Nusantara adalah...', opts: ['EIC', 'VOC', 'KNIL', 'BPUPKI'], a: 1 },
    // SMA Kelas 12 (Tier 3)
    { id: 'sej3', tier: 3, grade: 'SMA 12', q: 'Konferensi Asia Afrika tahun 1955 diselenggarakan di kota...', opts: ['Jakarta', 'Yogyakarta', 'Bandung', 'Bogor'], a: 2 },
    { id: 'sej_sma12_1', tier: 3, grade: 'SMA 12', q: 'Dekrit Presiden yang mengembalikan Indonesia ke UUD 1945 dikeluarkan pada tanggal...', opts: ['5 Juli 1959', '11 Maret 1966', '21 Mei 1998', '10 November 1945'], a: 0 },
    { id: 'sej_sma12_2', tier: 3, grade: 'SMA 12', q: 'Perjanjian yang mengakui kedaulatan RI secara resmi oleh Belanda pada akhir 1949 adalah...', opts: ['Perjanjian Linggarjati', 'Perjanjian Renville', 'Konferensi Meja Bundar', 'Perjanjian Roem-Royen'], a: 2 }
  ],

  // ===== SMK (4 MAPEL) =====
  'Matematika Terapan': [
    // SMK Kelas 10 (Tier 1)
    { id: 'mt1', tier: 1, grade: 'SMK 10', q: 'Diskon 20% dari barang seharga Rp 250.000 adalah...', opts: ['Rp 25.000', 'Rp 40.000', 'Rp 50.000', 'Rp 60.000'], a: 2 },
    { id: 'mt_smk10_1', tier: 1, grade: 'SMK 10', q: 'Jika 4 liter bensin cukup untuk 120 km, jarak tempuh untuk 6 liter adalah...', opts: ['150 km', '160 km', '180 km', '200 km'], a: 2 },
    { id: 'mt_smk10_2', tier: 1, grade: 'SMK 10', q: 'Harga baju Rp 100.000 kena PPN 11%. Total yang harus dibayar adalah...', opts: ['Rp 101.000', 'Rp 110.000', 'Rp 111.000', 'Rp 121.000'], a: 2 },
    // SMK Kelas 11 (Tier 2)
    { id: 'mt2', tier: 2, grade: 'SMK 11', q: 'Skala peta 1:100.000 berarti 2 cm di peta sama dengan jarak asli...', opts: ['200 meter', '2 km', '20 km', '200 km'], a: 1 },
    { id: 'mt3', tier: 2, grade: 'SMK 11', q: 'Jika modal Rp 1.000.000 dijual Rp 1.250.000, persentase labanya adalah...', opts: ['20%', '25%', '30%', '15%'], a: 1 },
    { id: 'mt_smk11_1', tier: 2, grade: 'SMK 11', q: 'Sebuah proyek selesai 12 hari oleh 4 pekerja. Jika dikerjakan 6 pekerja, selesai dalam...', opts: ['6 hari', '8 hari', '9 hari', '10 hari'], a: 1 },
    // SMK Kelas 12 (Tier 3)
    { id: 'mt_smk12_1', tier: 3, grade: 'SMK 12', q: 'Tabungan Rp 2.000.000 dengan bunga tunggal 6% per tahun mendapat bunga 1 tahun sebesar...', opts: ['Rp 60.000', 'Rp 100.000', 'Rp 120.000', 'Rp 240.000'], a: 2 },
    { id: 'mt_smk12_2', tier: 3, grade: 'SMK 12', q: 'Mesin seharga Rp 10.000.000 menyusut 10% per tahun. Nilainya setelah 1 tahun adalah...', opts: ['Rp 8.000.000', 'Rp 8.500.000', 'Rp 9.000.000', 'Rp 9.500.000'], a: 2 },
    { id: 'mt_smk12_3', tier: 3, grade: 'SMK 12', q: 'Rata-rata produksi harian selama 5 hari berturut-turut (20, 25, 30, 25, 20 unit) adalah...', opts: ['22 unit', '24 unit', '25 unit', '26 unit'], a: 1 }
  ],

  'Praktik Kejuruan': [
    // SMK Kelas 10 (Tier 1)
    { id: 'pkj1', tier: 1, grade: 'SMK 10', q: 'Standar keselamatan kerja di bengkel atau lab dikenal dengan singkatan...', opts: ['K3', 'KTP', 'SIM', 'PBB'], a: 0 },
    { id: 'pkj_smk10_1', tier: 1, grade: 'SMK 10', q: 'Perlengkapan wajib seperti helm, sarung tangan, dan kacamata pelindung disebut...', opts: ['ATK', 'APD', 'SOP', 'RAB'], a: 1 },
    { id: 'pkj_smk10_2', tier: 1, grade: 'SMK 10', q: 'Warna rambu keselamatan kerja yang menandakan larangan atau bahaya adalah...', opts: ['Hijau', 'Biru', 'Merah', 'Putih'], a: 2 },
    // SMK Kelas 11 (Tier 2)
    { id: 'pkj2', tier: 2, grade: 'SMK 11', q: 'Alat ukur untuk mengecek tegangan dan hambatan listrik adalah...', opts: ['Multimeter', 'Termometer', 'Barometer', 'Jangka sorong'], a: 0 },
    { id: 'pkj_smk11_1', tier: 2, grade: 'SMK 11', q: 'Alat ukur presisi untuk mengukur diameter baut hingga ketelitian 0,05 mm adalah...', opts: ['Penggaris kayu', 'Meteran kain', 'Jangka sorong', 'Busur derajat'], a: 2 },
    { id: 'pkj_smk11_2', tier: 2, grade: 'SMK 11', q: 'Budaya kerja 5R dari Jepang dimulai dari Ringkas, Rapi, Resik, Rawat, dan...', opts: ['Rajin', 'Ramah', 'Rugi', 'Ringan'], a: 0 },
    // SMK Kelas 12 (Tier 3)
    { id: 'pkj3', tier: 3, grade: 'SMK 12', q: 'Perawatan peralatan secara berkala sebelum rusak total disebut...', opts: ['Preventive Maintenance', 'Overclock', 'Shutdown', 'Format'], a: 0 },
    { id: 'pkj_smk12_1', tier: 3, grade: 'SMK 12', q: 'Dokumen langkah kerja standar yang wajib diikuti teknisi agar hasil konsisten disebut...', opts: ['Faktur Pajak', 'SOP (Standard Operating Procedure)', 'Nota Dinas', 'Brosur'], a: 1 },
    { id: 'pkj_smk12_2', tier: 3, grade: 'SMK 12', q: 'Proses memeriksa produk akhir agar memenuhi standar mutu sebelum dikirim disebut...', opts: ['Quality Control (QC)', 'Brainstorming', 'Outsourcing', 'Packaging'], a: 0 }
  ],

  'Produk Kreatif & Kewirausahaan': [
    // SMK Kelas 10 (Tier 1)
    { id: 'pkk3', tier: 1, grade: 'SMK 10', q: 'Model purwarupa awal produk sebelum diproduksi massal disebut...', opts: ['Prototipe', 'Faktur', 'Kuitansi', 'Brosur'], a: 0 },
    { id: 'pkk_smk10_1', tier: 1, grade: 'SMK 10', q: 'Ciri utama wirausahawan sukses saat menghadapi kegagalan adalah...', opts: ['Langsung menyerah', 'Evaluasi dan pantang menyerah', 'Menyalahkan pelanggan', 'Menutup usaha'], a: 1 },
    { id: 'pkk_smk10_2', tier: 1, grade: 'SMK 10', q: 'Kelompok konsumen spesifik yang menjadi sasaran penjualan produk disebut...', opts: ['Target Pasar', 'Kompetitor', 'Supplier', 'Investor'], a: 0 },
    // SMK Kelas 11 (Tier 2)
    { id: 'pkk2', tier: 2, grade: 'SMK 11', q: 'Total biaya yang dikeluarkan untuk memproduksi barang hingga siap dijual disebut...', opts: ['HPP (Harga Pokok Produksi)', 'Pajak Bumi', 'Royalti', 'Bunga Bank'], a: 0 },
    { id: 'pkk_smk11_1', tier: 2, grade: 'SMK 11', q: 'Hak eksklusif yang melindungi merek dagang atau logo usaha agar tidak ditiru disebut...', opts: ['HAKI', 'BPJS', 'NPWP', 'SIUP'], a: 0 },
    { id: 'pkk_smk11_2', tier: 2, grade: 'SMK 11', q: 'Kemasan produk selain melindungi barang juga berfungsi sebagai...', opts: ['Daya tarik promosi', 'Pajak tambahan', 'Utang usaha', 'Surat izin'], a: 0 },
    // SMK Kelas 12 (Tier 3)
    { id: 'pkk1', tier: 3, grade: 'SMK 12', q: 'Titik di mana pendapatan usaha sama persis dengan total biaya disebut...', opts: ['Break-Even Point (BEP)', 'Defisit', 'Inflasi', 'Dividen'], a: 0 },
    { id: 'pkk_smk12_1', tier: 3, grade: 'SMK 12', q: 'Pemasaran produk secara langsung melalui media sosial dan mesin pencari disebut...', opts: ['Door to Door', 'Digital Marketing', 'Barter', 'Lelang'], a: 1 },
    { id: 'pkk_smk12_2', tier: 3, grade: 'SMK 12', q: 'Keunikan produk yang membedakannya dari pesaing di mata pembeli disebut...', opts: ['Unique Selling Proposition (USP)', 'Overhead Cost', 'Fixed Asset', 'Depreciation'], a: 0 }
  ],

  'PPKn': [
    // SMK Kelas 10 (Tier 1)
    { id: 'ppkn2', tier: 1, grade: 'SMK 10', q: 'Dasar hukum tertinggi di Negara Kesatuan Republik Indonesia adalah...', opts: ['Peraturan Daerah', 'UUD 1945', 'Keputusan Menteri', 'Tata Tertib Sekolah'], a: 1 },
    { id: 'ppkn_smk10_1', tier: 1, grade: 'SMK 10', q: 'Hak dasar yang melekat pada diri setiap manusia sejak lahir disebut...', opts: ['HAM', 'HGB', 'HGU', 'HPL'], a: 0 },
    { id: 'ppkn_smk10_2', tier: 1, grade: 'SMK 10', q: 'Bentuk negara Indonesia menurut Pasal 1 ayat (1) UUD 1945 adalah negara...', opts: ['Serikat', 'Kesatuan', 'Monarki', 'Federasi'], a: 1 },
    // SMK Kelas 11 (Tier 2)
    { id: 'ppkn3', tier: 2, grade: 'SMK 11', q: 'Asas pemilu di Indonesia dikenal dengan singkatan...', opts: ['LUBER JURDIL', 'POSYANDU', 'APBN', 'UMKM'], a: 0 },
    { id: 'ppkn_smk11_1', tier: 2, grade: 'SMK 11', q: 'Sistem pemerintahan di mana presiden menjadi kepala negara sekaligus kepala pemerintahan disebut...', opts: ['Parlementer', 'Presidensial', 'Monarki', 'Oligarki'], a: 1 },
    { id: 'ppkn_smk11_2', tier: 2, grade: 'SMK 11', q: 'Lembaga negara yang bertugas memeriksa pengelolaan keuangan negara adalah...', opts: ['BPK', 'KPU', 'KY', 'DPD'], a: 0 },
    // SMK Kelas 12 (Tier 3)
    { id: 'ppkn1', tier: 3, grade: 'SMK 12', q: 'Lembaga negara yang berwenang menguji undang-undang terhadap UUD 1945 adalah...', opts: ['Mahkamah Agung', 'Mahkamah Konstitusi', 'Komisi Yudisial', 'BPK'], a: 1 },
    { id: 'ppkn_smk12_1', tier: 3, grade: 'SMK 12', q: 'Kewenangan pemerintah daerah mengatur urusan rumah tangganya sendiri disebut...', opts: ['Sentralisasi', 'Otonomi Daerah', 'Birokrasi', 'Diplomasi'], a: 1 },
    { id: 'ppkn_smk12_2', tier: 3, grade: 'SMK 12', q: 'Politik luar negeri Indonesia yang tidak memihak blok mana pun bersifat...', opts: ['Bebas Aktif', 'Isolasionis', 'Ekspansionis', 'Netral Pasif'], a: 0 }
  ]
};
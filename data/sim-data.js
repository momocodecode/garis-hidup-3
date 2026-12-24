// Konstanta [default] Bagian 1 agar mudah disesuaikan
export const GAMEPLAY_CONSTANTS = {
  KTP_MIN_AGE: 17,
  KTP_MISSED_STRESS: 10,
  KTP_MISSED_HAPPY: -5,
  SIM_EXAM_QUESTIONS: 5,
  SIM_PASS_MIN: 4,
  TILANG_CHANCE: 0.15,
  TILANG_FINE: 500000,
  TILANG_STRESS: 10,
  LIVING_TOGETHER_REL_DELTA: 3,
  LIVING_SEPARATE_REL_DELTA: -3,
  GRIEF_REL_THRESHOLD: 60,
  GRIEF_FAMILY_HAPPY: -15,
  GRIEF_FRIEND_HAPPY: -10,
  CAMPUS_CLINIC_BASE_COST: 160000,
  CAMPUS_CLINIC_DISCOUNT: 0.5
};

// Seluruh 11 Golongan SIM di Indonesia (lengkap, tidak diringkas)
export const SIM_GOLONGAN = [
  {
    id: 'A', label: 'SIM A', vehicle: 'Mobil pribadi', minAge: 17, cost: 300000,
    reqAny: null, reqYears: 0, reqText: 'Umur min 17 th'
  },
  {
    id: 'C', label: 'SIM C', vehicle: 'Motor sampai 250 cc', minAge: 17, cost: 220000,
    reqAny: null, reqYears: 0, reqText: 'Umur min 17 th'
  },
  {
    id: 'CI', label: 'SIM C I', vehicle: 'Motor di atas 250 sampai 500 cc', minAge: 18, cost: 260000,
    reqAny: ['C'], reqYears: 1, reqText: 'Min 18 th · Punya SIM C min 1 th'
  },
  {
    id: 'CII', label: 'SIM C II', vehicle: 'Motor di atas 500 cc', minAge: 19, cost: 300000,
    reqAny: ['CI'], reqYears: 1, reqText: 'Min 19 th · Punya SIM C I min 1 th'
  },
  {
    id: 'D', label: 'SIM D', vehicle: 'Motor disabilitas', minAge: 17, cost: 150000,
    reqAny: null, reqYears: 0, reqText: 'Umur min 17 th'
  },
  {
    id: 'DI', label: 'SIM D I', vehicle: 'Mobil disabilitas', minAge: 17, cost: 180000,
    reqAny: null, reqYears: 0, reqText: 'Umur min 17 th'
  },
  {
    id: 'A_UMUM', label: 'SIM A Umum', vehicle: 'Angkutan umum kecil', minAge: 20, cost: 350000,
    reqAny: ['A'], reqYears: 1, reqText: 'Min 20 th · Punya SIM A min 1 th'
  },
  {
    id: 'BI', label: 'SIM B I', vehicle: 'Bus atau truk pribadi', minAge: 20, cost: 380000,
    reqAny: ['A'], reqYears: 1, reqText: 'Min 20 th · Punya SIM A min 1 th'
  },
  {
    id: 'BII', label: 'SIM B II', vehicle: 'Truk gandeng atau alat berat', minAge: 21, cost: 420000,
    reqAny: ['BI'], reqYears: 1, reqText: 'Min 21 th · Punya SIM B I min 1 th'
  },
  {
    id: 'BI_UMUM', label: 'SIM B I Umum', vehicle: 'Bus atau truk umum', minAge: 22, cost: 450000,
    reqAny: ['BI', 'A_UMUM'], reqYears: 1, reqText: 'Min 22 th · Punya SIM B I atau A Umum min 1 th'
  },
  {
    id: 'BII_UMUM', label: 'SIM B II Umum', vehicle: 'Truk gandeng umum', minAge: 23, cost: 500000,
    reqAny: ['BII', 'BI_UMUM'], reqYears: 1, reqText: 'Min 23 th · Punya SIM B II atau B I Umum min 1 th'
  }
];

export const SIM_EXAMS = {
  A: [
    { q: 'Saat mengemudikan mobil pribadi di jalan tol, jalur paling kanan digunakan untuk...', opts: ['Mendahului kendaraan lain', 'Berhenti darurat', 'Melaju paling pelan', 'Parkir sebentar'], a: 0 },
    { q: 'Sabuk pengaman (seatbelt) di mobil pribadi wajib dipakai oleh...', opts: ['Pengemudi saja', 'Pengemudi dan penumpang depan', 'Hanya di jalan tol', 'Penumpang belakang saja'], a: 1 },
    { q: 'Rambu lingkaran merah dengan garis putih mendatar di tengah berarti...', opts: ['Dilarang masuk', 'Boleh parkir', 'Jalan dua arah', 'Wajib belok kiri'], a: 0 },
    { q: 'Saat hujan deras mengemudi mobil, tindakan paling aman adalah...', opts: ['Nyalakan lampu hazard terus-menerus', 'Kurangi kecepatan, jaga jarak, nyalakan lampu utama', 'Melaju cepat agar cepat sampai', 'Matikan wiper'], a: 1 },
    { q: 'Jarak aman pengereman mobil pada kecepatan tinggi sebaiknya menggunakan aturan minimal...', opts: ['Setengah detik', 'Tiga detik dari kendaraan depan', 'Menempel bumper depan', 'Satu meter saja'], a: 1 }
  ],
  C: [
    { q: 'Helm berstandar SNI saat mengendarai sepeda motor hingga 250 cc wajib digunakan oleh...', opts: ['Pengendara saja', 'Penumpang saja', 'Pengendara dan penumpang', 'Hanya malam hari'], a: 2 },
    { q: 'Posisi paling aman saat mengerem mendadak di motor adalah menggunakan...', opts: ['Rem depan saja penuh', 'Kombinasi rem depan dan belakang secara halus', 'Rem belakang sampai ban terkunci', 'Mematikan kunci kontak'], a: 1 },
    { q: 'Lampu utama sepeda motor di Indonesia wajib dinyalakan pada...', opts: ['Malam hari saja', 'Siang dan malam hari', 'Saat hujan saja', 'Jalan tol saja'], a: 1 },
    { q: 'Saat melihat lampu lalu lintas menyala kuning, pengendara motor wajib...', opts: ['Tancap gas menerobos', 'Bersiap berhenti dengan aman sebelum garis', 'Membunyikan klakson panjang', 'Naik ke trotoar'], a: 1 },
    { q: 'Titik buta (blind spot) truk besar saat berkendara motor paling berbahaya berada di...', opts: ['Tepat di samping dekat roda dan belakang truk', '50 meter di depan truk', 'Di jalur seberang', 'Di parkiran'], a: 0 }
  ],
  CI: [
    { q: 'Sepeda motor bermesin 250–500 cc memiliki bobot dan torsi lebih besar; teknik menikung aman adalah...', opts: ['Mengurangi kecepatan sebelum tikungan dan counter-steering halus', 'Menarik rem depan penuh di tengah tikungan', 'Menginjak rem belakang mendadak', 'Meluruskan setang di belokan tajam'], a: 0 },
    { q: 'Sebelum memacu motor 250–500 cc di jalan luar kota, komponen paling krusial dicek adalah...', opts: ['Tekanan ban, rem, rantai, dan suspensi', 'Stiker bodi saja', 'Warna helm', 'Suara knalpot'], a: 0 },
    { q: 'Untuk mengendalikan kecepatan saat turunan panjang dengan motor ber-cc menengah, gunakan...', opts: ['Engine brake dengan gigi rendah + rem bertahap', 'Posisi netral sambil rem terus', 'Mematikan mesin', 'Menarik kopling terus'], a: 0 },
    { q: 'Perlengkapan keselamatan tambahan yang disarankan untuk motor 250–500 cc adalah...', opts: ['Helm full-face SNI, sarung tangan, jaket pelindung, dan sepatu tertutup', 'Sandal jepit dan kaus tipis', 'Topi kain', 'Kacamata renang'], a: 0 },
    { q: 'Saat beriringan touring motor menengah, formasi berkendara paling aman adalah...', opts: ['Formasi zig-zag dengan jarak aman antar motor', 'Berjejer 4 motor menutup seluruh jalan', 'Menempel ban belakang teman', 'Saling menyalip dari kiri'], a: 0 }
  ],
  CII: [
    { q: 'Motor gede di atas 500 cc memiliki tenaga sangat besar; buka gas keluar tikungan harus...', opts: ['Progresif dan halus agar ban belakang tidak selip (highside)', 'Diputar penuh mendadak', 'Dilepas total lalu ditarik kopling', 'Sambil menginjak rem'], a: 0 },
    { q: 'Fungsi sistem ABS dan Traction Control pada motor di atas 500 cc adalah...', opts: ['Mencegah roda terkunci saat rem keras dan mencegah selip roda belakang', 'Menambah suara knalpot', 'Menghemat air radiator', 'Mematikan lampu'], a: 0 },
    { q: 'Batas kecepatan dan aturan jalan bagi motor di atas 500 cc di jalan raya umum adalah...', opts: ['Tetap wajib mematuhi rambu kecepatan dan tidak masuk tol non-motor', 'Bebas masuk seluruh jalan tol mobil', 'Boleh melawan arah saat macet', 'Tidak wajib memakai pelat nomor'], a: 0 },
    { q: 'Saat bermanuver putar balik pelan dengan motor berat >500 cc, teknik menjaga keseimbangan terbaik adalah...', opts: ['Gunakan setengah kopling dan rem belakang halus sambil melihat arah tujuan', 'Injak rem depan mendadak', 'Menunduk melihat ban depan', 'Matikan mesin dan dorong di tengah jalan'], a: 0 },
    { q: 'Jarak pandang saat mengendarai motor berkecepatan tinggi harus diarahkan...', opts: ['Jauh ke depan untuk membaca kondisi lalu lintas lebih awal', 'Tepat di depan spakbor', 'Ke spion terus-menerus', 'Ke layar ponsel'], a: 0 }
  ],
  D: [
    { q: 'Kendaraan roda dua atau roda tiga modifikasi untuk penyandang disabilitas wajib...', opts: ['Laik jalan, memiliki rem berfungsi baik, dan lampu lengkap', 'Tidak perlu lampu sein', 'Boleh tanpa pelat nomor', 'Hanya dipakai malam hari'], a: 0 },
    { q: 'Pengemudi motor disabilitas berhak mendapatkan prioritas keselamatan saat...', opts: ['Melintasi persimpangan dan zebra cross sesuai lampu lalu lintas', 'Menerobos lampu merah', 'Melawan arus jalan satu arah', 'Berhenti di tikungan tajam'], a: 0 },
    { q: 'Stiker atau penanda khusus disabilitas pada kendaraan bertujuan untuk...', opts: ['Memberi tahu pengguna jalan lain agar memberi ruang aman dan akses parkir khusus', 'Membebaskan dari seluruh aturan rambu', 'Mempercepat laju mesin', 'Menghindari pajak'], a: 0 },
    { q: 'Saat memarkir motor disabilitas di fasilitas umum, tempat yang paling tepat adalah...', opts: ['Area parkir khusus disabilitas dekat akses landai (ramp)', 'Di tengah jalur keluar', 'Di atas zebra cross', 'Menghalangi pintu darurat'], a: 0 },
    { q: 'Pengecekan rutin paling penting pada motor roda tiga modifikasi adalah...', opts: ['Keseimbangan roda, tuas rem tangan, dan kekencangan sambungan rangka', 'Warna jok saja', 'Klaksom melodi', 'Stiker lampu'], a: 0 }
  ],
  DI: [
    { q: 'Mobil khusus penyandang disabilitas dengan kontrol tangan (hand control) wajib memastikan...', opts: ['Tuas gas dan rem tangan terpasang kokoh dan responsif sebelum jalan', 'Pedal kaki dilepas tanpa pengaman', 'Spion tidak perlu disetel', 'Sabuk pengaman tidak usah dipakai'], a: 0 },
    { q: 'Saat berhenti menaik-turunkan kursi roda dari mobil disabilitas, pengemudi wajib...', opts: ['Memarkir di lokasi datar yang aman dan tidak menghalangi lalu lintas', 'Berhenti mendadak di lajur cepat', 'Memarkir di tanjakan curam tanpa rem tangan', 'Menyalakan klakson panjang'], a: 0 },
    { q: 'Kewajiban mematuhi marka jalan dan batas kecepatan bagi pemegang SIM D I adalah...', opts: ['Sama penuhnya dengan pengemudi kendaraan bermotor lainnya', 'Bebas melanggar rambu parkir', 'Tidak berlaku lampu merah', 'Boleh menggunakan bahu jalan tol untuk menyalip'], a: 0 },
    { q: 'Pengaturan kursi dan kaca spion sebelum mengemudi mobil adaptif bertujuan untuk...', opts: ['Memaksimalkan jangkauan kontrol dan meminimalkan blind spot', 'Sekadar kenyamanan tidur', 'Menghemat bahan bakar 50%', 'Menaikkan kecepatan'], a: 0 },
    { q: 'Jika mengalami kendala teknis mobil di jalan raya, langkah darurat yang benar adalah...', opts: ['Menepi ke bahu aman, nyalakan hazard, dan pasang segitiga pengaman', 'Berhenti di tengah persimpangan', 'Meninggalkan mobil dalam kondisi gigi masuk', 'Mematikan semua lampu malam hari'], a: 0 }
  ],
  A_UMUM: [
    { q: 'Pengemudi angkutan umum kecil (taksi/angkot) wajib menaikkan dan menurunkan penumpang di...', opts: ['Halte atau tempat berhenti aman yang tidak melanggar rambu larangan berhenti', 'Tengah perempatan lampu merah', 'Tikungan sempit', 'Atas jembatan'], a: 0 },
    { q: 'Kapasitas penumpang pada angkutan umum kecil wajib mengikuti...', opts: ['Jumlah tempat duduk resmi pada buku KIR dan STNK', 'Sebanyak mungkin sampai pintu tak tertutup', 'Boleh duduk di atap', 'Bebas selama penumpang mau'], a: 0 },
    { q: 'Selain SIM A Umum dan STNK, kendaraan angkutan umum wajib menjalani pemeriksaan berkala berupa...', opts: ['Uji KIR kelaikan kendaraan', 'Surat izin membangun rumah', 'Kartu perpustakaan', 'Ijazah SD'], a: 0 },
    { q: 'Saat penumpang tertinggal barang di dalam taksi/angkot, etika profesi pengemudi umum adalah...', opts: ['Mengamankan barang dan melapor ke pool/aplikasi agar kembali ke pemilik', 'Langsung menjualnya', 'Membuangnya di pinggir jalan', 'Mengabaikannya'], a: 0 },
    { q: 'Jika pengemudi angkutan umum mulai mengantuk setelah menarik berjam-jam, tindakan wajib adalah...', opts: ['Berhenti istirahat sejenak sebelum melanjutkan perjalanan demi keselamatan penumpang', 'Tetap memacu cepat agar cepat pulang', 'Meminta penumpang menyetir', 'Menutup mata sebentar saat lampu hijau'], a: 0 }
  ],
  BI: [
    { q: 'Karena dimensi bus/truk pribadi panjang dan lebar, saat berbelok di persimpangan pengemudi wajib...', opts: ['Mengambil haluan cukup lebar (wide turn) dan memantau spion blind spot kiri-kanan', 'Berbelok mepet trotoar cepat', 'Tidak perlu lampu sein', 'Menyalip dari bahu jalan'], a: 0 },
    { q: 'Jarak pengereman truk/bus bermuatan penuh dibandingkan mobil kecil adalah...', opts: ['Jauh lebih panjang sehingga wajib menjaga jarak aman ekstra', 'Lebih pendek', 'Sama persis', 'Tidak terpengaruh muatan'], a: 0 },
    { q: 'Pada turunan curam panjang, bahaya "rem blong" pada truk/bus dicegah dengan cara...', opts: ['Gunakan gigi rendah dan exhaust brake sejak awal turunan', 'Injak pedal rem terus-menerus di gigi tinggi', 'Masukkan posisi netral agar irit', 'Matikan mesin'], a: 0 },
    { q: 'Muatan barang pada truk pribadi tidak boleh melebihi batas berat dan dimensi (ODOL) karena...', opts: ['Merusak jalan, memperberat pengereman, dan rawan terguling', 'Membuat ban lebih awet', 'Menghemat solar', 'Mempercepat akselerasi'], a: 0 },
    { q: 'Sebelum berangkat mengemudi bus/truk, pemeriksaan harian wajib meliputi...', opts: ['Tekanan angin rem (air brake), kondisi ban, lampu, dan baut roda', 'Kaset musik kabin saja', 'Warna cat bodi', 'Stiker kaca belakang'], a: 0 }
  ],
  BII: [
    { q: 'Bahaya "jackknife" pada truk gandeng / trailer terjadi ketika...', opts: ['Bagian gandengan melipat menyamping terhadap kepala traktor saat rem mendadak/licin', 'Lampu kabin mati', 'AC tidak dingin', 'Klakson berbunyi terus'], a: 0 },
    { q: 'Saat memundurkan truk gandeng atau mengoperasikan alat berat di area kerja, pengemudi wajib...', opts: ['Menggunakan pemandu (spotter/marshal) dan sinyal suara mundur', 'Langsung mundur cepat tanpa melihat', 'Mengandalkan spion dalam saja', 'Mematikan lampu kerja'], a: 0 },
    { q: 'Pengikatan muatan berat (lashing) di atas trailer wajib diperiksa...', opts: ['Sebelum berangkat dan dicek ulang secara berkala di perjalanan', 'Sekali setahun saja', 'Setelah sampai tujuan', 'Tidak perlu jika jarak dekat'], a: 0 },
    { q: 'Distribusi beban pada truk gandeng yang tidak seimbang berisiko tinggi menyebabkan...', opts: ['Kendaraan oleng dan terguling saat bermanuver atau berbelok', 'Mesin makin dingin', 'Rem lebih pakem', 'Konsumsi bahan bakar nol'], a: 0 },
    { q: 'Kendaraan berat / truk gandeng yang melaju di jalan tol wajib menggunakan...', opts: ['Lajur paling kiri sesuai batas kecepatan minimum-maksimum', 'Lajur paling kanan terus-menerus', 'Bahu jalan', 'Berpindah-pindah lajur cepat'], a: 0 }
  ],
  BI_UMUM: [
    { q: 'Pengemudi bus atau truk umum antar-kota wajib mematuhi batas waktu mengemudi maksimal...', opts: ['Maksimal 8 jam kerja sehari dengan istirahat minimal 30 menit tiap 4 jam', '24 jam nonstop', '18 jam tanpa berhenti', 'Bebas sesuai target setoran'], a: 0 },
    { q: 'Sebelum memberangkatkan bus umum berisi puluhan penumpang, pengemudi wajib memeriksa...', opts: ['Pintu darurat, palu pemecah kaca, APAR, dan fungsi rem angin', 'Daftar lagu karaoke saja', 'Warna gorden jendela', 'Jumlah stiker kaca'], a: 0 },
    { q: 'Saat melintasi perlintasan kereta api sebidang dengan bus/truk umum, tindakan wajib adalah...', opts: ['Berhenti sejenak, pastikan jalur depan tidak macet dan palang terbuka aman sebelum melintas', 'Menerobos saat sirine mulai bunyi', 'Berhenti tepat di atas rel', 'Mematikan lampu'], a: 0 },
    { q: 'Jika terjadi kepulan asap mesin pada bus umum yang penuh penumpang, prioritas pertama pengemudi adalah...', opts: ['Menepi aman, matikan mesin, dan segera evakuasi seluruh penumpang menjauh dari bus', 'Melanjutkan jalan sampai terminal', 'Mengunci pintu bus', 'Meminta penumpang tetap duduk'], a: 0 },
    { q: 'Truk umum pengangkut logistik wajib membawa dokumen operasional lengkap berupa...', opts: ['SIM B I Umum, STNK, buku KIR aktif, dan surat jalan muatan', 'KTP saja', 'Kartu pelajar', 'Kuitansi makan'], a: 0 }
  ],
  BII_UMUM: [
    { q: 'Mengoperasikan truk gandeng / kontainer umum lintas provinsi memerlukan kewaspadaan ekstra pada...', opts: ['Jembatan timbang, tinggi kolong jembatan/kabel, serta kondisi sambungan coupler', 'Kecepatan maksimal menyalip di tikungan', 'Menggunakan bahu jalan tol', 'Mengangkut penumpang di bak kontainer'], a: 0 },
    { q: 'Kunci pengait peti kemas (twist lock) pada truk kontainer umum wajib...', opts: ['Terkunci rapat di keempat sudut sebelum kendaraan bergerak', 'Dikunci satu sisi saja', 'Dibiarkan terbuka agar cepat bongkar', 'Diikat tali rafia'], a: 0 },
    { q: 'Saat truk gandeng umum mengalami pecah ban di jalan bebas hambatan, pengemudi wajib...', opts: ['Pegangi setir kuat, lepas gas bertahap, arahkan ke bahu kiri tanpa banting setir mendadak', 'Banting setir keras ke kanan', 'Injak rem penuh mendadak', 'Lompat dari kabin'], a: 0 },
    { q: 'Jika truk gandeng umum mengangkut barang berbahaya (B3), kendaraan wajib dilengkapi...', opts: ['Plakat tanda bahaya B3, APAR khusus, dan izin rute resmi', 'Tanpa tanda apa pun agar rahasia', 'Bendera hias', 'Lampu strobo warna-warni'], a: 0 },
    { q: 'Etika dan keselamatan berkendara bagi sopir truk gandeng umum di malam hari adalah...', opts: ['Memastikan lampu dimensi/reflektor belakang menyala terang agar terlihat kendaraan lain', 'Mematikan lampu belakang untuk hemat aki', 'Parkir di lajur gelap tanpa segitiga pengaman', 'Menyalakan lampu jauh ke arah lawan terus-menerus'], a: 0 }
  ]
};

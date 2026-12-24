export const OLYMPIAD_STAGES = [
  { id: 'kabupaten', name: 'Kabupaten', hasMedal: true, difficulty: 1, prize: 500000 },
  { id: 'provinsi', name: 'Provinsi', hasMedal: true, difficulty: 2, prize: 1500000 },
  { id: 'nasional', name: 'Nasional', hasMedal: true, difficulty: 3, prize: 5000000 },
  { id: 'pelatnas', name: 'Pelatnas', hasMedal: false, difficulty: 4, prize: 2000000 },
  { id: 'internasional', name: 'Internasional', hasMedal: true, difficulty: 5, prize: 25000000 }
];

export const OLYMPIAD_LIST = [
  { id: 'osn_mat', name: 'OSN Matematika', ico: 'calc', game: 'math_timer', talent: 'logika', allowedLevels: ['SD', 'SMP', 'SMA'] },
  { id: 'osn_fis', name: 'OSN Fisika', ico: 'target', game: 'physics_cannon', talent: 'logika', allowedLevels: ['SMA'] },
  { id: 'osn_inf', name: 'OSN Informatika', ico: 'laptop', game: 'robot_code', talent: 'logika', allowedLevels: ['SMA'] },
  { id: 'osn_eko', name: 'OSN Ekonomi', ico: 'chart', game: 'eco_trade', talent: 'logika', allowedLevels: ['SMA'] },
  { id: 'fls2n_seni', name: 'FLS2N Seni', ico: 'music', game: 'gamelan_rhythm', talent: 'musik', allowedLevels: ['SD', 'SMP', 'SMA'] },
  { id: 'o2sn_olahraga', name: 'O2SN Olahraga', ico: 'run', game: 'sprint_jump', talent: 'olahraga', allowedLevels: ['SD', 'SMP', 'SMA'] },
  { id: 'ldbi_debat', name: 'LDBI Debat', ico: 'chat', game: 'debate_logic', talent: 'bahasa', allowedLevels: ['SMA'] }
];

export function normalizeOlympiadLevel(levelKey) {
  const raw = String(levelKey || '').toUpperCase();
  if (raw.includes('SMA') || raw.includes('SMK') || raw.includes('MA')) return 'SMA';
  if (raw.includes('SMP') || raw.includes('MTS')) return 'SMP';
  if (raw.includes('SD') || raw.includes('MI')) return 'SD';
  return raw;
}

export function getOlympiadsForLevel(levelKey) {
  const norm = normalizeOlympiadLevel(levelKey);
  if (!norm) return [];
  return OLYMPIAD_LIST.filter((comp) => !comp.allowedLevels || comp.allowedLevels.includes(norm));
}

// Robot Code Puzzles (OSN Informatika) — 5 stages escalating in difficulty!
export const ROBOT_PUZZLES = [
  // Stage 0: Kabupaten (4x4)
  { size: 4, start: [0, 0], goal: [3, 2], walls: [[1, 0], [1, 1], [2, 2]], maxSteps: 9 },
  // Stage 1: Provinsi (5x5)
  { size: 5, start: [0, 0], goal: [4, 3], walls: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4]], maxSteps: 12 },
  // Stage 2: Nasional (5x5)
  { size: 5, start: [0, 4], goal: [4, 0], walls: [[0, 2], [1, 2], [2, 2], [2, 0], [3, 3], [4, 3], [3, 1]], maxSteps: 13 },
  // Stage 3: Pelatnas (6x6)
  { size: 6, start: [0, 0], goal: [5, 5], walls: [[1, 0], [1, 1], [1, 2], [1, 3], [3, 5], [3, 4], [3, 3], [3, 2], [4, 2], [5, 3]], maxSteps: 16 },
  // Stage 4: Internasional (6x6)
  { size: 6, start: [0, 5], goal: [5, 0], walls: [[0, 3], [1, 3], [2, 3], [2, 4], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [3, 5]], maxSteps: 16 }
];

// OSN Ekonomi Market News Scenarios (buy low / sell high based on news!)
export const ECO_NEWS_POOL = [
  { headline: 'Panen raya melimpah di seluruh sentra produksi beras dan komoditas.', effect: -0.28, hint: 'Pasokan naik drastis' },
  { headline: 'Gangguan jalur logistik pelabuhan membuat stok barang menipis tajam.', effect: 0.34, hint: 'Kelangkaan pasokan' },
  { headline: 'Pemerintah mengumumkan stimulus belanja besar-besaran menjelang hari raya.', effect: 0.26, hint: 'Permintaan melonjak' },
  { headline: 'Bank sentral menaikkan suku bunga acuan secara mengejutkan.', effect: -0.22, hint: 'Daya beli mengerem' },
  { headline: 'Tren ekspor komoditas Nusantara mencetak rekor tertinggi di pasar global.', effect: 0.32, hint: 'Permintaan ekspor kuat' },
  { headline: 'Produk substitusi impor berharga jauh lebih murah membanjiri pasar.', effect: -0.25, hint: 'Persaingan harga ketat' },
  { headline: 'Musim kemarau panjang menurunkan hasil produksi bahan baku utama.', effect: 0.29, hint: 'Produksi menyusut' },
  { headline: 'Konsumsi rumah tangga melemah sementara gudang distributor penuh.', effect: -0.20, hint: 'Stok berlebih' }
];

// LDBI Debat — Logical Rebuttal Bank (15 motions across difficulties)
export const DEBATE_MOTIONS = [
  {
    motion: 'Dewan ini percaya penggunaan HP di kelas harus dilarang total.',
    opponent: 'Lawan: "HP membantu siswa mencari referensi cepat, jadi larangan total membatasi akses ilmu."',
    opts: [
      'Menyerang lawan secara pribadi karena mereka juga sering main HP.',
      'Referensi tetap dapat diakses lewat perpustakaan/perangkat sekolah yang terawasi, sehingga fokus belajar terjaga tanpa distraksi media sosial.',
      'Semua orang di dunia sepakat HP merusak otak tanpa terkecuali.',
      'Kalau HP dibolehkan hari ini, besok semua sekolah akan tutup.'
    ],
    a: 1
  },
  {
    motion: 'Dewan ini akan mewajibkan transportasi umum listrik di kota besar.',
    opponent: 'Lawan: "Biaya pengadaan armada listrik terlalu mahal untuk anggaran daerah saat ini."',
    opts: [
      'Pemerintah bisa mengalihkan subsidi BBM dan melakukan transisi bertahap yang dalam jangka panjang justru menekan biaya kesehatan akibat polusi udara.',
      'Kalau tidak setuju berarti lawan ingin semua warga sakit paru-paru.',
      'Bus listrik warnanya lebih bagus dan modern dilihat wisatawan.',
      'Negara lain punya bus listrik jadi kita harus langsung beli semua besok.'
    ],
    a: 0
  },
  {
    motion: 'Dewan ini percaya pekerjaan rumah (PR) bagi siswa SD sebaiknya dikurangi.',
    opponent: 'Lawan: "Tanpa PR banyak, anak-anak akan lupa pelajaran dan nilai ujian anjlok."',
    opts: [
      'Guru yang memberi PR banyak biasanya malas mengajar di kelas.',
      'Riset pendidikan menunjukkan di usia SD, latihan terarah di kelas plus waktu istirahat dan bermain jauh lebih efektif membentuk daya serap daripada tumpukan PR malam hari.',
      'Anak-anak memang lebih suka bermain daripada belajar.',
      'Kalau PR ditiadakan, semua anak otomatis jadi juara olimpiade.'
    ],
    a: 1
  },
  {
    motion: 'Dewan ini mendukung pajak lebih tinggi pada minuman berpemanis kemasan.',
    opponent: 'Lawan: "Pajak ini hanya akan membebani konsumen kecil dan merugikan industri minuman."',
    opts: [
      'Industri minuman sudah terlalu kaya sehingga tidak perlu dipikirkan.',
      'Pajak ini mendorong produsen mereformulasi kadar gula sekaligus memberi insentif konsumen beralih ke pilihan sehat, sehingga menekan beban biaya BPJS akibat diabetes.',
      'Minuman manis tidak enak diminum saat siang hari.',
      'Siapa pun yang menolak pajak ini pasti dibayar pabrik gula.'
    ],
    a: 1
  },
  {
    motion: 'Dewan ini percaya sistem zonasi sekolah perlu dievaluasi bersama pemerataan mutu guru.',
    opponent: 'Lawan: "Zonasi sudah cukup menghapus istilah sekolah favorit sehingga tidak perlu dibahas lagi."',
    opts: [
      'Menghapus label favorit tanpa meratakan kualitas guru dan fasilitas hanya memindahkan ketimpangan berdasarkan alamat rumah, bukan menyelesaikannya.',
      'Sekolah dekat rumah selalu lebih buruk kualitasnya daripada sekolah jauh.',
      'Semua orang tua tidak suka zonasi jadi harus dihapus hari ini juga.',
      'Pendidikan tidak membutuhkan fasilitas selama muridnya rajin.'
    ],
    a: 0
  },
  {
    motion: 'Dewan ini akan membatasi jam tayang iklan pinjaman online di media massa.',
    opponent: 'Lawan: "Pembatasan iklan melanggar kebebasan berusaha perusahaan finansial legal."',
    opts: [
      'Semua perusahaan pinjaman pasti menipu masyarakat.',
      'Kebebasan beriklan tetap memiliki batas perlindungan konsumen; pembatasan mencegah masyarakat rentan terjebak utang konsumtif berbunga tinggi tanpa literasi memadai.',
      'Iklan di televisi sekarang terlalu bising dan mengganggu.',
      'Jika iklan dibiarkan, tidak ada lagi orang yang mau bekerja.'
    ],
    a: 1
  },
  {
    motion: 'Dewan ini percaya penilaian kelulusan sebaiknya memadukan portofolio proyek dan ujian tulis.',
    opponent: 'Lawan: "Ujian tulis seragam adalah satu-satunya cara paling adil dan objektif."',
    opts: [
      'Ujian tulis hanya mengukur hafalan sesaat, sedangkan kombinasi dengan proyek terukur menangkap kemampuan analisis, kolaborasi, dan pemecahan masalah nyata.',
      'Ujian tulis membuat siswa stres sehingga semua ujian harus dihapus total.',
      'Lawan hanya pandai menghafal sehingga membela ujian tulis.',
      'Portofolio lebih seru karena bisa dihias dengan gambar warna-warni.'
    ],
    a: 0
  },
  {
    motion: 'Dewan ini mendukung kewajiban label konten buatan AI pada berita dan media publik.',
    opponent: 'Lawan: "Label tersebut memperlambat inovasi kreatif dan menakut-nakuti pembaca."',
    opts: [
      'Teknologi AI berbahaya dan sebaiknya dimatikan di seluruh dunia.',
      'Transparansi label tidak melarang penggunaan AI, melainkan melindungi hak publik membedakan fakta jurnalistik dari simulasi sintetis demi mencegah disinformasi.',
      'Pembaca tidak peduli apakah berita ditulis manusia atau mesin.',
      'Kalau tidak diberi label, besok semua koran akan bangkrut.'
    ],
    a: 1
  }
];

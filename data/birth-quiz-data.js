// Tes Awal Non-Proyektif:
// Bagian 1: 5 soal IQ objektif (pola angka, deduksi, analogi, spasial).
// Bagian 2: 5 soal skenario terselubung (tidak menyebut nama bidang bakat -> hasil 7 bakat jadi kejutan!).

export const IQ_QUESTIONS = [
  {
    q: 'Lanjutkan pola bilangan berikut: 3, 6, 12, 24, ...',
    opts: ['36', '42', '48', '54'],
    a: 2
  },
  {
    q: 'Semua burung memiliki paruh. Bebek adalah burung. Kesimpulan yang pasti benar adalah...',
    opts: ['Semua yang berparuh adalah bebek', 'Bebek memiliki paruh', 'Bebek pasti bisa terbang tinggi', 'Sebagian burung tidak berparuh'],
    a: 1
  },
  {
    q: 'Kertas berhubungan dengan Buku, sebagaimana Batu Bata berhubungan dengan...',
    opts: ['Pasir', 'Tembok', 'Tukang', 'Tanah'],
    a: 1
  },
  {
    q: 'Jika kamu menghadap ke Utara lalu berputar 90° ke kanan, kemudian berbalik 180°, sekarang kamu menghadap ke...',
    opts: ['Timur', 'Selatan', 'Barat', 'Utara'],
    a: 2
  },
  {
    q: 'Lanjutkan pola berikut: 2, 5, 9, 14, 20, ...',
    opts: ['25', '26', '27', '28'],
    a: 2
  },
  {
    q: 'Lima mesin membuat 5 barang dalam 5 menit. Berapa menit yang dibutuhkan 100 mesin untuk membuat 100 barang?',
    opts: ['1 menit', '5 menit', '20 menit', '100 menit'],
    a: 1
  },
  {
    q: 'Dalam sebuah lomba lari, kamu menyalip pelari yang berada di posisi ke-2. Sekarang kamu berada di posisi ke-...',
    opts: ['1', '2', '3', '4'],
    a: 1
  },
  {
    q: 'Manakah kata yang polanya berbeda dari ketiga lainnya?',
    opts: ['Segitiga', 'Persegi', 'Lingkaran', 'Kubus'],
    a: 3
  },
  {
    q: 'Lanjutkan deret huruf: A, C, F, J, O, ...',
    opts: ['T', 'U', 'V', 'S'],
    a: 1
  },
  {
    q: 'A lebih tinggi dari B. C lebih pendek dari B. D lebih tinggi dari A. Siapa yang paling pendek?',
    opts: ['A', 'B', 'C', 'D'],
    a: 2
  }
];

// Soal bakat non-proyektif: tidak menyebutkan kata "musik/seni/olahraga/logika" secara langsung!
export const COVERT_TALENT_QUESTIONS = [
  {
    q: 'Malam hujan dan listrik rumah padam mendadak. Hal pertama yang secara spontan kamu lakukan adalah...',
    opts: [
      { text: 'Menghitung jeda antara kilatan cahaya dan suara guntur', bonus: { logika: 18, keterampilan: 6 } },
      { text: 'Mengetuk-ngetuk pinggir meja dengan irama pelan sambil menunggu', bonus: { musik: 20, seni: 6 } },
      { text: 'Memanggil orang rumah dan mengajak mengobrol biar tidak sunyi', bonus: { sosial: 18, bahasa: 10 } },
      { text: 'Meraba arah tembok dan langsung mencari senter di laci dapur', bonus: { olahraga: 14, keterampilan: 16 } }
    ]
  },
  {
    q: 'Pertama kali masuk ke sebuah rumah tua yang asing, matamu atau perhatianmu langsung tertuju pada...',
    opts: [
      { text: 'Perpaduan warna gorden, bingkai foto, dan cahaya jendela', bonus: { seni: 22, bahasa: 5 } },
      { text: 'Cara sambungan kayu pintu dan engsel tua yang masih kokoh', bonus: { keterampilan: 22, logika: 6 } },
      { text: 'Gema langkah kaki dan perbedaan nada suara orang di ruang sebelah', bonus: { musik: 20, sosial: 6 } },
      { text: 'Posisi lorong untuk menebak denah seluruh bangunan', bonus: { logika: 18, olahraga: 10 } }
    ]
  },
  {
    q: 'Sebuah koper lama terkunci rapat dan kuncinya hilang. Cara mana yang paling mirip dengan instingmu?',
    opts: [
      { text: 'Mencoba kombinasi angka secara runtut dari tanggal penting keluarga', bonus: { logika: 20, bahasa: 5 } },
      { text: 'Mencari penjepit kertas atau obeng kecil untuk mengutak-atik pengaitnya', bonus: { keterampilan: 22, olahraga: 6 } },
      { text: 'Bertanya ke orang sekitar untuk melacak siapa yang terakhir memegangnya', bonus: { sosial: 20, bahasa: 10 } },
      { text: 'Menggoyang koper pelan untuk menebak isi dalamnya dari bunyi pantulan', bonus: { musik: 18, seni: 8 } }
    ]
  },
  {
    q: 'Dua orang asing di persimpangan terlihat bingung membaca arah jalan. Apa reaksimu?',
    opts: [
      { text: 'Menghampiri dan menjelaskan rute lewat cerita patokan yang mudah diingat', bonus: { bahasa: 20, sosial: 14 } },
      { text: 'Menggambar sketsa belokan cepat di secarik kertas nota', bonus: { seni: 20, logika: 8 } },
      { text: 'Langsung berjalan beberapa puluh meter di depan untuk mengantar mereka', bonus: { olahraga: 20, sosial: 8 } },
      { text: 'Mengamati bahasa tubuh mereka dulu untuk memastikan mereka tidak terganggu', bonus: { sosial: 14, seni: 10 } }
    ]
  },
  {
    q: 'Kamu hanya boleh membawa satu benda kecil saat bepergian jauh ke tempat yang baru. Mana yang kamu pilih?',
    opts: [
      { text: 'Buku catatan kosong bersampul tebal dan bolpoin', bonus: { bahasa: 20, seni: 8 } },
      { text: 'Sepatu paling nyaman yang kuat dipakai melangkah jauh', bonus: { olahraga: 22, keterampilan: 6 } },
      { text: 'Radio saku kecil untuk menangkap siaran di perjalanan', bonus: { musik: 22, bahasa: 4 } },
      { text: 'Alat lipat serbaguna untuk berjaga-jaga kalau ada yang rusak', bonus: { keterampilan: 20, logika: 10 } }
    ]
  }
];

export function pickBirthQuiz(rng) {
  const iqPool = [...IQ_QUESTIONS];
  const iqPicked = [];
  while (iqPicked.length < 5 && iqPool.length) {
    const idx = rng.int(0, iqPool.length - 1);
    iqPicked.push({ kind: 'iq', ...iqPool.splice(idx, 1)[0] });
  }
  const talentPicked = COVERT_TALENT_QUESTIONS.map((q) => ({ kind: 'talent', ...q }));
  return [...iqPicked, ...talentPicked];
}

export function evaluateBirthQuiz(rng, iqCorrect, talentBonusMap) {
  // IQ 84 - 144 based on 0..5 objective answers
  const baseIq = 86 + iqCorrect * 10 + rng.int(-2, 6);
  const iq = Math.max(82, Math.min(145, baseIq));
  // Map IQ to initial Kecerdasan stat (38..94)
  const smarts = Math.max(36, Math.min(94, Math.round(38 + iqCorrect * 10 + rng.int(-3, 5))));
  return { iq, smarts, talentBonusMap };
}

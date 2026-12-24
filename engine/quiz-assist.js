// Pengaturan Keuntungan IQ pada Kuis, Ujian Sekolah, Buku, Promosi, dan SIM.
// IQ standar tanpa tes awal mengikuti kisaran survei internasional (88-92).

export const DEFAULT_IQ_MIN = 88;
export const DEFAULT_IQ_MAX = 92;

export function getIqProfile(rawIq) {
  const iq = Number(rawIq) || 90;
  if (iq >= 130) {
    return {
      iq,
      tier: 'istimewa',
      label: 'Nalar Istimewa',
      baseTimeSec: 18,
      bonusSec: 18,
      timeSec: 36,
      hintMode: 'auto',
      hintQuota: 99,
      scoreBoost: 6,
      summary: 'Waktu ujian +18 detik/soal dan petunjuk logika tampil otomatis di setiap soal.'
    };
  }
  if (iq >= 115) {
    return {
      iq,
      tier: 'tinggi',
      label: 'Nalar Tinggi',
      baseTimeSec: 18,
      bonusSec: 12,
      timeSec: 30,
      hintMode: 'manual_all',
      hintQuota: 99,
      scoreBoost: 3,
      summary: 'Waktu ujian +12 detik/soal dan petunjuk logika dapat dibuka di setiap soal.'
    };
  }
  if (iq >= 100) {
    return {
      iq,
      tier: 'tajam',
      label: 'Di Atas Standar',
      baseTimeSec: 18,
      bonusSec: 6,
      timeSec: 24,
      hintMode: 'manual_limited',
      hintQuota: 2,
      scoreBoost: 1,
      summary: 'Waktu ujian +6 detik/soal dan tersedia 2 petunjuk logika per sesi ujian.'
    };
  }
  return {
    iq,
    tier: 'standar',
    label: 'Standar Nasional',
    baseTimeSec: 18,
    bonusSec: 0,
    timeSec: 18,
    hintMode: 'none',
    hintQuota: 0,
    scoreBoost: 0,
    summary: 'Waktu standar 18 detik/soal tanpa petunjuk logika tambahan.'
  };
}

function firstMeaningfulWord(str) {
  const clean = String(str || '').replace(/[^a-zA-Z0-9À-ÿ\s]/g, ' ').trim();
  const stop = new Set(['yang', 'dan', 'atau', 'dari', 'dalam', 'untuk', 'pada', 'dengan', 'adalah', 'bukan', 'saat', 'jika', 'maka', 'agar', 'lebih', 'kurang', 'sebuah', 'salah', 'benar', 'satu', 'dua', 'tiga', 'empat', 'lima', 'bisa', 'akan', 'tidak', 'semua', 'harus', 'wajib', 'dapat', 'karena', 'oleh', 'hasil', 'nilai']);
  const words = clean.split(/\s+/).filter((w) => w.length >= 4 && !stop.has(w.toLowerCase()));
  return words[0] || '';
}

// Menyusun petunjuk logika singkat tanpa langsung membocorkan kunci jawaban
export function generateLogicHint(questionObj, contextLabel = '') {
  if (!questionObj) return 'Fokus pada inti pertanyaan dan singkirkan opsi yang paling bertentangan.';
  if (questionObj.hint) return questionObj.hint;

  const opts = Array.isArray(questionObj.opts) ? questionObj.opts : [];
  const qText = String(questionObj.q || '').toLowerCase();
  const ans = String(opts[questionObj.a] ?? '').trim();
  const subject = String(questionObj.subject || contextLabel || '').trim();

  // Petunjuk pola hitungan / angka
  if (/\d/.test(qText) && /(hasil|nilai|akar|log|sin|luas|hitung|bagi|kali|tambah|kurang|x\s*=|hukum ohm|arus|tegangan)/.test(qText)) {
    const numVal = parseFloat(ans.replace(',', '.'));
    if (Number.isFinite(numVal) && opts.every((o) => /^-?[\d.,]+/.test(String(o).trim()))) {
      const nums = opts.map((o) => parseFloat(String(o).replace(',', '.'))).filter((n) => Number.isFinite(n));
      if (nums.length >= 3) {
        const min = Math.min(...nums);
        const max = Math.max(...nums);
        const mid = (min + max) / 2;
        if (numVal === min || numVal < mid) {
          return 'Cek kembali hitungannya dengan teliti: nilai yang masuk akal cenderung berada di paruh bawah pilihan yang tersedia.';
        }
        if (numVal === max || numVal > mid) {
          return 'Periksa satuan dan besarannya: hasilnya mengarah ke rentang angka yang lebih besar di antara opsi.';
        }
      }
    }
    return 'Uraikan langkah operasi dasarnya satu per satu; jawaban yang tepat menghindari angka jebakan hasil tebakan cepat.';
  }

  // Petunjuk lalu lintas / SIM
  if (/(rambu|lampu|helm|sim|parkir|kecepatan|mendahului|zebra|jalan|lalu lintas)/.test(qText)) {
    return 'Utamakan prinsip keselamatan bersama dan kepatuhan aturan jalan—opsi yang mengedepankan kehati-hatian biasanya paling tepat.';
  }

  // Petunjuk kerja / promosi
  if (/(tim|klien|atasan|proyek|target|konflik|rapat|anggaran|data|laporan|sop)/.test(qText)) {
    return 'Pilih pendekatan yang profesional, transparan, dan terukur untuk jangka panjang, bukan jalan pintas emosional.';
  }

  // Petunjuk umum berbasis makna awal jawaban & konsep mapel
  const ansWords = ans.split(/\s+/).filter(Boolean);
  if (subject && /(indonesia|inggris|bahasa)/i.test(subject)) {
    if (ans.length > 0 && ansWords.length <= 2) {
      return `Perhatikan kaidah baku dan konteks kalimat. Jawaban berupa istilah ringkas yang berawal huruf "${ans[0].toUpperCase()}".`;
    }
    return 'Baca ulang struktur kalimat dan cari makna yang paling selaras dengan konteks utamanya.';
  }

  if (ansWords.length === 1 && ans.length >= 4 && !/^\d+$/.test(ans)) {
    return `Cermati definisi inti${subject ? ` pada materi ${subject}` : ''}. Istilah yang tepat dimulai dengan huruf "${ans[0].toUpperCase()}" (${ans.length} huruf).`;
  }

  if (ansWords.length >= 2) {
    const kw = firstMeaningfulWord(ans);
    if (kw && kw.length >= 4) {
      return `Bandingkan opsi dengan teliti${subject ? ` sesuai konsep ${subject}` : ''}; pilihan yang tepat berkaitan dengan gagasan "${kw.slice(0, 2).toLowerCase()}…".`;
    }
  }

  return `Singkirkan dua pilihan yang terasa ekstrem atau tidak berkaitan langsung dengan inti pertanyaan${subject ? ` ${subject}` : ''}.`;
}

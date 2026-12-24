export const CITIES = [
  {
    id: 'jakarta', name: 'Jakarta', region: 'DKI Jakarta', type: 'metro',
    umk: 5400000, costIdx: 1.35, conservative: 38,
    eduBonus: 8, jobBonus: 14, bizBonus: 10, healthDelta: -1.4, stressDelta: 2.2, communityBonus: -1,
    talentBoost: { key: 'sosial', val: 6 },
    summary: 'Pusat ekonomi dan jaringan nasional dengan ritme cepat dan persaingan ketat.',
    pros: ['Gaji dan UMK tertinggi se-Indonesia', 'Lowongan korporat, media, dan kampus unggulan paling luas', 'Pergaulan terbuka dan cepat mengikuti tren'],
    cons: ['Biaya hidup paling mahal (indeks 1,35×)', 'Polusi udara dan kemacetan menggerus kesehatan & menambah stres', 'Lingkungan lebih individualis, reputasi kampung lambat tumbuh']
  },
  {
    id: 'surabaya', name: 'Surabaya', region: 'Jawa Timur', type: 'metro',
    umk: 4950000, costIdx: 1.2, conservative: 46,
    eduBonus: 6, jobBonus: 10, bizBonus: 12, healthDelta: -1.0, stressDelta: 1.6, communityBonus: 0,
    talentBoost: { key: 'keterampilan', val: 6 },
    summary: 'Kota niaga dan industri terbesar di timur Jawa dengan etos kerja tegas.',
    pros: ['Peluang bisnis, dagang, dan industri sangat kuat', 'UMK tinggi dengan akses kampus negeri top', 'Warga lugas dan jaringan usaha cepat terbentuk'],
    cons: ['Biaya hidup tinggi dan suhu panas cukup melelahkan', 'Persaingan kerja ketat di sektor formal', 'Tekanan stres kerja cukup terasa setiap tahun']
  },
  {
    id: 'bandung', name: 'Bandung', region: 'Jawa Barat', type: 'kota',
    umk: 4480000, costIdx: 1.12, conservative: 48,
    eduBonus: 7, jobBonus: 6, bizBonus: 9, healthDelta: 0.2, stressDelta: 0.6, communityBonus: 1,
    talentBoost: { key: 'seni', val: 8 },
    summary: 'Kota kreatif, mode, dan pendidikan tinggi dengan udara relatif sejuk.',
    pros: ['Lingkungan kreatif kuat (bonus bakat seni & usaha kuliner/desain)', 'Akses kampus ternama dan komunitas anak muda aktif', 'Udara lebih sejuk dari kota pesisir'],
    cons: ['Biaya gaya hidup dan nongkrong mudah membengkak', 'Upah tidak setinggi Jakarta meski persaingan cukup padat', 'Kemacetan akhir pekan perlahan menambah stres']
  },
  {
    id: 'yogyakarta', name: 'Yogyakarta', region: 'DI Yogyakarta', type: 'kota',
    umk: 2650000, costIdx: 0.88, conservative: 52, hasKeraton: true,
    eduBonus: 12, jobBonus: -2, bizBonus: 4, healthDelta: 0.5, stressDelta: -0.6, communityBonus: 2,
    talentBoost: { key: 'bahasa', val: 8 },
    summary: 'Kota pelajar dan budaya keraton yang hangat, hemat, tetapi bergaji kecil.',
    pros: ['Bonus terbesar untuk akses belajar, literasi, dan akademik', 'Biaya makan dan tinggal relatif ramah kantong', 'Kehidupan budaya dan guyub warga menenangkan stres'],
    cons: ['UMK rendah sehingga sulit cepat menabung jika kerja lokal', 'Lowongan korporat besar terbatas, sering memicu merantau', 'Gengsi sosial akademik cukup terasa']
  },
  {
    id: 'semarang', name: 'Semarang', region: 'Jawa Tengah', type: 'kota',
    umk: 3450000, costIdx: 0.98, conservative: 50,
    eduBonus: 5, jobBonus: 5, bizBonus: 6, healthDelta: -0.4, stressDelta: 0.4, communityBonus: 1,
    talentBoost: { key: 'logika', val: 5 },
    summary: 'Ibu kota pesisir yang seimbang antara biaya hidup, stabilitas kerja, dan pelabuhan.',
    pros: ['Biaya hidup seimbang mendekati rata-rata nasional', 'Peluang kerja stabil di jalur industri, logistik, dan ASN', 'Tempo kota tidak seganas Jakarta atau Surabaya'],
    cons: ['Peluang karier bergaji sangat tinggi tidak seluas Jakarta', 'Cuaca panas dan rob musiman sedikit mengganggu kesehatan', 'Pertumbuhan jejaring kreatif cenderung lebih lambat']
  },
  {
    id: 'madiun', name: 'Madiun', region: 'Jawa Timur', type: 'kota_kecil',
    umk: 2420000, costIdx: 0.78, conservative: 58,
    eduBonus: 1, jobBonus: -4, bizBonus: 2, healthDelta: 0.9, stressDelta: -1.4, communityBonus: 3,
    talentBoost: { key: 'olahraga', val: 5 },
    summary: 'Kota kecil tenang dengan biaya hidup hemat dan ikatan tetangga yang akrab.',
    pros: ['Biaya hidup jauh lebih murah (indeks 0,78×)', 'Tingkat stres rendah dan kualitas istirahat lebih baik', 'Lingkungan guyub mendukung reputasi kampung'],
    cons: ['UMK kecil membatasi tabungan awal bila tidak merantau', 'Pilihan kampus top dan karier spesialis terbatas', 'Norma sosial lebih ketat dan cepat jadi bahan perbincangan']
  },
  {
    id: 'denpasar', name: 'Denpasar', region: 'Bali', type: 'kota',
    umk: 3300000, costIdx: 1.08, conservative: 54, isBali: true,
    eduBonus: 3, jobBonus: 4, bizBonus: 11, healthDelta: 0.3, stressDelta: 0.2, communityBonus: 2,
    talentBoost: { key: 'musik', val: 7 },
    summary: 'Kota budaya dan gerbang pariwisata dunia dengan tradisi adat yang kuat.',
    pros: ['Peluang usaha jasa, pariwisata, dan ekonomi kreatif tinggi', 'Eksposur budaya serta seni mendukung bakat musik & tradisi', 'Solidaritas banjar dan lingkungan sosial sangat erat'],
    cons: ['Biaya hidup naik karena arus wisata (indeks 1,08×)', 'Aturan adat dan kasta lokal bisa memperketat restu keluarga', 'Rentan guncangan saat sektor pariwisata lesu']
  },
  {
    id: 'medan', name: 'Medan', region: 'Sumatera Utara', type: 'metro',
    umk: 4000000, costIdx: 1.05, conservative: 56,
    eduBonus: 3, jobBonus: 7, bizBonus: 10, healthDelta: -0.9, stressDelta: 1.4, communityBonus: 1,
    talentBoost: { key: 'sosial', val: 6 },
    summary: 'Kota dagang besar Sumatera dengan karakter tegas dan daya tahan tinggi.',
    pros: ['UMK cukup kuat dengan biaya lebih rendah dari Jakarta', 'Jaringan niaga dan wirausaha lintas daerah berkembang pesat', 'Melatih ketegasan dan keberanian bersosialisasi'],
    cons: ['Kemacetan dan polusi menambah stres & beban kesehatan', 'Persaingan bisnis dan gaya hidup kota cukup keras', 'Akses kampus tier-1 nasional lebih jauh dibanding Jawa']
  },
  {
    id: 'makassar', name: 'Makassar', region: 'Sulawesi Selatan', type: 'kota',
    umk: 3880000, costIdx: 1.02, conservative: 60,
    eduBonus: 4, jobBonus: 5, bizBonus: 9, healthDelta: -0.3, stressDelta: 0.6, communityBonus: 2,
    talentBoost: { key: 'olahraga', val: 6 },
    summary: 'Gerbang timur Indonesia dengan tradisi maritim, dagang, dan rasa harga diri kuat.',
    pros: ['Pusat perdagangan dan peluang karier utama Indonesia timur', 'UMK solid dengan biaya hidup masih masuk akal', 'Ikatan keluarga dan solidaritas kedaerahan sangat kuat'],
    cons: ['Norma keluarga relatif ketat soal pilihan hidup & restu', 'Eksposur industri teknologi besar masih lebih kecil', 'Panas pesisir dan lalu lintas kota sedikit menekan energi']
  },
  {
    id: 'desa_jatim', name: 'Desa Sumberrejo', region: 'Jawa Timur', type: 'desa',
    umk: 2150000, costIdx: 0.65, conservative: 74,
    eduBonus: -6, jobBonus: -10, bizBonus: -3, healthDelta: 1.6, stressDelta: -2.2, communityBonus: 4,
    talentBoost: { key: 'keterampilan', val: 7 },
    summary: 'Desa agraris asri di Jawa Timur dengan biaya super hemat dan udara bersih.',
    pros: ['Biaya hidup sangat murah (indeks 0,65×)', 'Udara bersih, sehat alami, dan stres sangat rendah', 'Gotong royong kuat, cepat dipercaya warga'],
    cons: ['UMK rendah dan lapangan kerja formal sangat jarang', 'Akses les, sekolah favorit, dan fasilitas kesehatan terbatas', 'Lingkungan sangat konservatif dan cepat menilai pilihan berbeda']
  },
  {
    id: 'desa_jateng', name: 'Desa Kalibening', region: 'Jawa Tengah', type: 'desa',
    umk: 2050000, costIdx: 0.62, conservative: 76,
    eduBonus: -7, jobBonus: -11, bizBonus: -4, healthDelta: 1.8, stressDelta: -2.4, communityBonus: 4,
    talentBoost: { key: 'keterampilan', val: 6 },
    summary: 'Desa pegunungan sejuk dengan ritme tenang dan kehangatan kekerabatan.',
    pros: ['Biaya hidup termurah (indeks 0,62×), hemat sejak awal', 'Kesehatan fisik dan ketenangan batin paling terjaga', 'Rasa kekeluargaan erat dan sangat suportif secara moral'],
    cons: ['Gaji lokal paling kecil, hampir wajib merantau untuk karier besar', 'Akses pendidikan tinggi dan pelatihan modern minim', 'Pandangan tradisional kuat dan sering menuntut kepatuhan norma']
  }
];

export const RELIGIONS = [
  'Islam', 'Kristen Protestan', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Penghayat Kepercayaan'
];

export const STRATA = [
  { id: 'miskin', label: 'Miskin', mult: 0.45, startCash: 150000, parentCap: 1500000 },
  { id: 'menengah_bawah', label: 'Menengah Bawah', mult: 0.75, startCash: 450000, parentCap: 4500000 },
  { id: 'menengah', label: 'Menengah', mult: 1.0, startCash: 1200000, parentCap: 15000000 },
  { id: 'atas', label: 'Atas', mult: 1.8, startCash: 4500000, parentCap: 60000000 },
  { id: 'konglomerat', label: 'Konglomerat / Ningrat', mult: 3.2, startCash: 18000000, parentCap: 250000000 }
];

export const BALI_CASTES = ['Sudra', 'Waisya', 'Ksatria', 'Brahmana'];

export function getCity(id) {
  return CITIES.find((c) => c.id === id) || CITIES[5];
}

export function getEraInfo(year) {
  if (year < 1990) {
    return {
      id: '70_80',
      label: 'Era Orde Baru Klasik',
      ptnName: 'SIPENMARU / UMPTN',
      examName: 'EBTANAS',
      zonasi: false,
      kurikulumMerdeka: false,
      bpjs: false,
      ojol: false,
      medsos: false,
      datingApp: false,
      pinjol: false,
      judol: false,
      pppk: false,
      catCpns: false,
      bimbelDaring: false,
      kipk: false,
      lpdp: false,
      sdsb: year >= 1985 && year <= 1993,
      covid: false,
      krismon: false,
      featurePhone: false,
      smartphone: false,
      onlineShop: false,
      foodDelivery: false,
      mbanking: false,
      ewallet: false,
      inflation: 0.14
    };
  }
  if (year < 2000) {
    return {
      id: '90an',
      label: 'Era 90-an',
      ptnName: 'UMPTN',
      examName: 'EBTANAS',
      zonasi: false,
      kurikulumMerdeka: false,
      bpjs: false,
      ojol: false,
      medsos: false,
      datingApp: false,
      pinjol: false,
      judol: false,
      pppk: false,
      catCpns: false,
      bimbelDaring: false,
      kipk: false,
      lpdp: false,
      sdsb: year <= 1993,
      covid: false,
      krismon: year === 1998 || year === 1999,
      featurePhone: false,
      smartphone: false,
      onlineShop: false,
      foodDelivery: false,
      mbanking: false,
      ewallet: false,
      inflation: year >= 1998 ? 0.35 : 0.22
    };
  }
  if (year < 2010) {
    return {
      id: '2000an',
      label: 'Era 2000-an',
      ptnName: year <= 2007 ? 'SPMB' : 'SNMPTN',
      examName: 'UAN / UN',
      zonasi: false,
      kurikulumMerdeka: false,
      bpjs: false,
      ojol: false,
      medsos: year >= 2004,
      datingApp: false,
      pinjol: false,
      judol: false,
      pppk: false,
      catCpns: false,
      bimbelDaring: false,
      kipk: false,
      lpdp: false,
      sdsb: false,
      covid: false,
      krismon: false,
      featurePhone: true,
      smartphone: false,
      onlineShop: false,
      foodDelivery: false,
      mbanking: false,
      ewallet: false,
      inflation: 0.52
    };
  }
  if (year < 2018) {
    return {
      id: '2010an',
      label: 'Era Digital Awal',
      ptnName: 'SNMPTN / SBMPTN',
      examName: 'UN',
      zonasi: year >= 2017,
      kurikulumMerdeka: false,
      bpjs: year >= 2014,
      ojol: year >= 2015,
      medsos: true,
      datingApp: year >= 2014,
      pinjol: false,
      judol: year >= 2016,
      pppk: false,
      catCpns: year >= 2014,
      bimbelDaring: false,
      kipk: year >= 2010,
      lpdp: year >= 2012,
      sdsb: false,
      covid: false,
      krismon: false,
      featurePhone: true,
      smartphone: true,
      onlineShop: true,
      foodDelivery: year >= 2015,
      mbanking: year >= 2012,
      ewallet: year >= 2016,
      inflation: 0.8
    };
  }
  return {
    id: 'modern',
    label: 'Era Modern',
    ptnName: year >= 2023 ? 'SNBP / SNBT' : 'SNMPTN / UTBK',
    examName: year >= 2020 ? 'Ujian Sekolah' : 'UNBK',
    zonasi: true,
    kurikulumMerdeka: year >= 2022,
    bpjs: true,
    ojol: true,
    medsos: true,
    datingApp: true,
    pinjol: true,
    judol: true,
    pppk: year >= 2019,
    catCpns: true,
    bimbelDaring: true,
    kipk: true,
    lpdp: true,
    sdsb: false,
    covid: year >= 2020 && year <= 2022,
    krismon: false,
    featurePhone: true,
    smartphone: true,
    onlineShop: true,
    foodDelivery: true,
    mbanking: true,
    ewallet: true,
    inflation: 1.0 + Math.max(0, year - 2026) * 0.03
  };
}

export function getSeason(year, ageMonths = 0, religion = 'Islam') {
  const idx = Math.abs(Math.round(year || 0)) % 7;
  if (idx === 0) return religion === 'Hindu' ? 'Galungan / Nyepi' : 'Ramadan';
  if (idx === 1) return religion === 'Kristen Protestan' || religion === 'Katolik' ? 'Natal & Tahun Baru' : 'Lebaran';
  if (idx === 2) return 'Tahun Ajaran Baru';
  if (idx === 3) return '17 Agustus';
  if (idx === 4) return 'Musim Hajatan';
  if (idx === 5) return 'Musim Hujan';
  return 'Akhir Tahun';
}

export function eraCost(baseModernRp, year) {
  const inf = getEraInfo(year).inflation;
  const raw = Math.round((baseModernRp * inf) / 1000) * 1000;
  return Math.max(5000, raw);
}

export function rp(n) {
  const num = Math.round(Number(n) || 0);
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2)} M`;
  if (abs >= 10_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1)} jt`;
  return `${sign}Rp ${abs.toLocaleString('id-ID')}`;
}

export function rpFull(n) {
  const num = Math.round(Number(n) || 0);
  return `${num < 0 ? '-' : ''}Rp ${Math.abs(num).toLocaleString('id-ID')}`;
}

export function ageLabel(ageYears, ageMonths = 0) {
  return `${Math.max(0, Math.round(Number(ageYears) || 0))} tahun`;
}

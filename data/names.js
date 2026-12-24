// ===== GENERATOR NAMA NPC INDONESIA 5-DIMENSI =====
// 1. Era / Tahun Lahir (<1985, 1985–1999, 2000–2009, 2010+)
// 2. Wilayah & Budaya (selaras CITIES di data/eras.js)
// 3. Agama (Islam, Kristen/Katolik, Hindu Bali, Buddha/Konghucu/netral)
// 4. Variasi panjang (1/2/3 kata) & nama panggilan (nickname)
// 5. Anti-duplikasi via usedNames Set/Array

export const FIRST_NAMES_M = {
  old: ['Bambang', 'Slamet', 'Hendra', 'Agus', 'Wahyudi', 'Suryo', 'Darmawan', 'Rudi', 'Eko', 'Teguh', 'Sugeng', 'Haryanto', 'Joko', 'Taufik', 'I Made', 'I Wayan'],
  mid: ['Dimas', 'Rizky', 'Bagas', 'Fajar', 'Bayu', 'Aditya', 'Galih', 'Reza', 'Pradika', 'Yoga', 'Ilham', 'Satria', 'Rendra', 'Fauzan', 'Rama', 'Wahyu'],
  new: ['Raka', 'Arka', 'Naufal', 'Kenzo', 'Rafiq', 'Daffa', 'Alvaro', 'Bima', 'Kavin', 'Nando', 'Lingga', 'Danendra', 'Rayyan', 'Gibran', 'Fathan', 'Zidan']
};

export const FIRST_NAMES_F = {
  old: ['Sri', 'Endang', 'Siti', 'Wulandari', 'Ratna', 'Yuni', 'Dewi', 'Lestari', 'Ningsih', 'Hartini', 'Sumiyati', 'Rukmini', 'Ni Luh', 'Ni Putu'],
  mid: ['Aulia', 'Nadia', 'Dinda', 'Putri', 'Rani', 'Salsabila', 'Dhita', 'Fitri', 'Kartika', 'Sekar', 'Intan', 'Amalia', 'Niken', 'Risma', 'Tania', 'Sinta'],
  new: ['Alya', 'Kayla', 'Nayla', 'Kirana', 'Aurelia', 'Safa', 'Zara', 'Keisha', 'Hana', 'Naura', 'Cinta', 'Laras', 'Kalea', 'Shanum', 'Amira', 'Syifa']
};

export const LAST_NAMES = [
  'Pratama', 'Wijaya', 'Saputra', 'Kusuma', 'Santoso', 'Nugroho', 'Hidayat', 'Permana',
  'Mahendra', 'Wibowo', 'Setiawan', 'Rahmawati', 'Puspita', 'Lestari', 'Siregar', 'Nasution',
  'Suryadi', 'Gunawan', 'Utomo', 'Prasetyo', 'Kurniawan', 'Mahardika', 'Hermawan', 'Handoko',
  'Subekti', 'Hartono', 'Syahputra', 'Ramadhan', 'Hakim', 'Mulyadi', 'Susanto', 'Salim'
];

export const NPC_TRAITS = [
  'suportif', 'keras kepala', 'hangat', 'pelit', 'gengsian',
  'posesif', 'setia', 'emosional', 'pengaruh buruk', 'humoris'
];

export const PARENTING_STYLES = ['hangat', 'keras', 'cuek', 'overprotektif'];

export const PARENT_JOBS = {
  miskin: [
    { title: 'Buruh Harian', salary: 1700000 },
    { title: 'Penjual Gorengan', salary: 1850000 },
    { title: 'Tukang Becak', salary: 1500000 },
    { title: 'Petani Penggarap', salary: 1650000 },
    { title: 'Buruh Cuci', salary: 1400000 }
  ],
  menengah_bawah: [
    { title: 'Sopir Angkot', salary: 2800000 },
    { title: 'Penjaga Toko', salary: 2650000 },
    { title: 'Karyawan Pabrik', salary: 3400000 },
    { title: 'Penjahit Rumahan', salary: 2700000 },
    { title: 'Tukang Bangunan', salary: 3100000 }
  ],
  menengah: [
    { title: 'PNS Golongan III', salary: 5800000 },
    { title: 'Guru Negeri', salary: 5200000 },
    { title: 'Staf Bank', salary: 6800000 },
    { title: 'Karyawan Swasta', salary: 5600000 },
    { title: 'Pedagang Pasar', salary: 6200000 }
  ],
  atas: [
    { title: 'Manajer Perusahaan', salary: 16500000 },
    { title: 'Dokter Umum', salary: 18000000 },
    { title: 'Notaris', salary: 21000000 },
    { title: 'Pejabat Eselon', salary: 15500000 },
    { title: 'Pemilik Bengkel Besar', salary: 19000000 }
  ],
  konglomerat: [
    { title: 'Direktur Utama', salary: 52000000 },
    { title: 'Pengusaha Properti', salary: 68000000 },
    { title: 'Komisaris Perusahaan', salary: 60000000 },
    { title: 'Pemilik Pabrik', salary: 75000000 }
  ]
};

export const SKIN_TONES = [
  { id: 'terang', base: '#F5D5B8', shade: '#D9AE8C', hi: '#FFE8D2' },
  { id: 'kuning', base: '#ECC396', shade: '#CA9A6A', hi: '#FAD9B2' },
  { id: 'sawo_muda', base: '#D8A373', shade: '#B27C4E', hi: '#E9BC90' },
  { id: 'sawo_matang', base: '#BC8354', shade: '#925E36', hi: '#D29B6D' },
  { id: 'cokelat', base: '#96603B', shade: '#6F4225', hi: '#B07850' },
  { id: 'gelap', base: '#6E4229', shade: '#4D2B18', hi: '#87573B' }
];

export const HAIR_COLORS = [
  { id: 'hitam', c: '#1A1B24', hi: '#34384A' },
  { id: 'cokelat_tua', c: '#3D281E', hi: '#5F4030' },
  { id: 'cokelat', c: '#6B442A', hi: '#8F6040' },
  { id: 'pirang', c: '#C99746', hi: '#E6BC6E' },
  { id: 'merah', c: '#8F2D34', hi: '#BA474F' },
  { id: 'abu', c: '#8F98A8', hi: '#BDC6D4' }
];

export const HAIR_STYLES = ['cepak', 'lurus', 'ikal', 'panjang', 'keriting', 'sanggul'];
export const HEADGEARS = ['none', 'hijab', 'peci', 'udeng', 'topi'];

// ----- DIMENSI 1: ERA -----
export function getNameEraBucket(birthYear = 2000) {
  const y = Number(birthYear) || 2000;
  if (y < 1985) return 'pre1985';
  if (y < 2000) return 'e1985_1999';
  if (y < 2010) return 'e2000_2009';
  return 'e2010_plus';
}

// ----- DIMENSI 2: WILAYAH & BUDAYA -----
export const BATAK_MARGAS = [
  'Siregar', 'Nasution', 'Lubis', 'Harahap', 'Simanjuntak', 'Hutapea',
  'Ginting', 'Sembiring', 'Sinaga', 'Situmorang', 'Manullang', 'Panjaitan',
  'Sihombing', 'Pasaribu', 'Tampubolon', 'Hasibuan', 'Nainggolan', 'Sitorus',
  'Purba', 'Siahaan', 'Saragih', 'Lumbantobing', 'Matondang', 'Rangkuti'
];

export const BALI_BIRTH_ORDER_M = [
  ['Wayan', 'Putu', 'Gede'],
  ['Made', 'Kadek'],
  ['Nyoman', 'Komang'],
  ['Ketut']
];

export const BALI_BIRTH_ORDER_F = [
  ['Putu', 'Wayan', 'Luh'],
  ['Made', 'Kadek'],
  ['Nyoman', 'Komang'],
  ['Ketut']
];

export const BALI_CASTE_PREFIX = {
  Brahmana: { L: ['Ida Bagus'], P: ['Ida Ayu'] },
  Ksatria: { L: ['Anak Agung', 'Tjokorda', 'Dewa'], P: ['Anak Agung Ayu', 'Desak', 'Dewa Ayu'] },
  Waisya: { L: ['I Gusti Ngurah', 'I Gusti'], P: ['I Gusti Ayu', 'Gusti Ayu'] },
  Sudra: { L: ['I'], P: ['Ni', 'Ni Luh'] }
};

export const CULTURAL_NAME_POOLS = {
  jawa: {
    label: 'Jawa',
    givenM: {
      pre1985: ['Slamet', 'Suyanto', 'Bambang', 'Sugeng', 'Haryanto', 'Joko', 'Suharto', 'Widodo', 'Suparman', 'Sudirman', 'Eko', 'Agus', 'Warsito', 'Mulyono', 'Wagiman', 'Ponimin', 'Sutrisno', 'Parmin'],
      e1985_1999: ['Bagus', 'Arif', 'Wahyudi', 'Dwi', 'Yudi', 'Bayu', 'Dimas', 'Adi', 'Hendra', 'Teguh', 'Pramono', 'Tri', 'Cahyo', 'Kurnia', 'Setyo', 'Jati', 'Rudi', 'Fajar'],
      e2000_2009: ['Bagas', 'Aditya', 'Galih', 'Yoga', 'Bima', 'Danang', 'Gilang', 'Rendra', 'Surya', 'Wisnu', 'Pratama', 'Wahyu', 'Ilham', 'Pandu', 'Ardian', 'Tegar', 'Rama', 'Satria'],
      e2010_plus: ['Raka', 'Arka', 'Danendra', 'Lingga', 'Bintang', 'Pradipta', 'Mahesa', 'Jendra', 'Abimanyu', 'Genta', 'Kala', 'Raditya', 'Baskara', 'Sena', 'Damara', 'Arjuna', 'Nararya', 'Raffi']
    },
    givenF: {
      pre1985: ['Sri', 'Endang', 'Sumiyati', 'Sukarni', 'Hartini', 'Ningsih', 'Wati', 'Rukmini', 'Murni', 'Yati', 'Siti', 'Sulastri', 'Parmi', 'Ngatini', 'Tuminah', 'Darni', 'Suyati', 'Karti'],
      e1985_1999: ['Ratna', 'Dewi', 'Yuni', 'Wulandari', 'Lestari', 'Fitri', 'Indah', 'Rina', 'Retno', 'Eka', 'Dian', 'Tri', 'Rini', 'Siska', 'Niken', 'Ayuning', 'Mita', 'Anik'],
      e2000_2009: ['Kartika', 'Sekar', 'Intan', 'Laras', 'Citra', 'Risma', 'Dinda', 'Putri', 'Nadia', 'Anggi', 'Melati', 'Kirana', 'Puspita', 'Sinta', 'Tania', 'Amalia', 'Vina', 'Nabila'],
      e2010_plus: ['Alya', 'Larasati', 'Kinara', 'Arumi', 'Maharani', 'Candra', 'Saras', 'Gendis', 'Nirmala', 'Rinjani', 'Mentari', 'Anindya', 'Kayla', 'Cinta', 'Lituhayu', 'Ayu', 'Kalea', 'Shinta']
    },
    middle: ['Dwi', 'Tri', 'Wahyu', 'Cahya', 'Eka', 'Adi', 'Sri', 'Nur', 'Bagus', 'Ayu', 'Rini', 'Budi'],
    middleM: ['Dwi', 'Tri', 'Wahyu', 'Cahya', 'Eka', 'Adi', 'Bagus', 'Budi', 'Setyo', 'Pramono'],
    middleF: ['Dwi', 'Tri', 'Cahya', 'Eka', 'Sri', 'Nur', 'Ayu', 'Rini', 'Sekar', 'Puspita'],
    last: ['Santoso', 'Nugroho', 'Wibowo', 'Prasetyo', 'Utomo', 'Subekti', 'Handoko', 'Suryadi', 'Hartono', 'Kurniawan', 'Setiawan', 'Susanto', 'Raharjo', 'Saputro', 'Purwanto', 'Haryono', 'Widodo', 'Kusuma', 'Mulyadi', 'Purnomo', 'Widiyanto', 'Sujatmiko', 'Priyanto', 'Yulianto']
  },
  sunda: {
    label: 'Sunda',
    givenM: {
      pre1985: ['Asep', 'Ujang', 'Dadang', 'Tatang', 'Cecep', 'Ecep', 'Deden', 'Iwan', 'Maman', 'Usep', 'Yayat', 'Enjang', 'Komar', 'Oman', 'Wawan', 'Herman'],
      e1985_1999: ['Rian', 'Arip', 'Deni', 'Roni', 'Gugun', 'Heri', 'Yogi', 'Agung', 'Sandi', 'Reza', 'Ferry', 'Galang', 'Taufik', 'Rizal', 'Andri', 'Angga'],
      e2000_2009: ['Fajar', 'Raka', 'Iqbal', 'Nizar', 'Alif', 'Dzikri', 'Rendi', 'Ilham', 'Daffa', 'Rizki', 'Gibran', 'Fahmi', 'Rafi', 'Surya', 'Miko', 'Arif'],
      e2010_plus: ['Arkan', 'Kavin', 'Naufal', 'Rayyan', 'Athar', 'Zaki', 'Keano', 'Akbar', 'Fathan', 'Azka', 'Alfarizi', 'Rafa', 'Gavriel', 'Malik', 'Bima', 'Kenzie']
    },
    givenF: {
      pre1985: ['Nining', 'Euis', 'Lilis', 'Titi', 'Imas', 'Eneng', 'Neng', 'Ai', 'Cucu', 'Dedeh', 'Iin', 'Yoyoh', 'Tati', 'Mimin', 'Kokom', 'Neneng'],
      e1985_1999: ['Nengsih', 'Rina', 'Wina', 'Santi', 'Devi', 'Rika', 'Gita', 'Mila', 'Nisa', 'Tia', 'Yuli', 'Mega', 'Vina', 'Lia', 'Intan', 'Rani'],
      e2000_2009: ['Nadia', 'Syifa', 'Tiara', 'Aulia', 'Salma', 'Raisa', 'Nabila', 'Dina', 'Putri', 'Cinta', 'Siti', 'Fadhilah', 'Amira', 'Zahra', 'Bella', 'Nayla'],
      e2010_plus: ['Alya', 'Shanum', 'Naura', 'Alea', 'Safa', 'Mikayla', 'Arsyla', 'Qiana', 'Kayla', 'Zara', 'Alisha', 'Keisha', 'Hana', 'Clarissa', 'Laras', 'Raya']
    },
    middle: ['Nur', 'Siti', 'Ahmad', 'Rizal', 'Fauzan', 'Ratu', 'Ayu', 'Surya', 'Darma'],
    middleM: ['Ahmad', 'Rizal', 'Fauzan', 'Surya', 'Darma', 'Galang', 'Miko'],
    middleF: ['Nur', 'Siti', 'Ratu', 'Ayu', 'Gita', 'Mila', 'Cinta'],
    last: ['Permana', 'Hidayat', 'Mulyana', 'Gunawan', 'Nugraha', 'Supriadi', 'Sunandar', 'Kurnia', 'Ramdhani', 'Suherman', 'Lesmana', 'Gumilar', 'Sudrajat', 'Maulana', 'Firdaus', 'Sopian', 'Ruhiyat', 'Suryana']
  },
  batak: {
    label: 'Batak',
    givenM: {
      pre1985: ['Togar', 'Poltak', 'Binsar', 'Mangasi', 'Maruli', 'Saut', 'Parlindungan', 'Sihar', 'Hotman', 'Bangun', 'Syaiful', 'Tumpal', 'Sahat', 'Raja', 'Monang', 'Darwin'],
      e1985_1999: ['Bona', 'Robby', 'Jefri', 'Anton', 'Riko', 'Febri', 'Andi', 'Dedi', 'Goklas', 'Feri', 'Tio', 'Ramon', 'Surya', 'Erik', 'Daniel', 'Irfan'],
      e2000_2009: ['Kevin', 'Christian', 'Yosua', 'Samuel', 'Reza', 'Fauzan', 'Bagas', 'Rivaldi', 'Joel', 'David', 'Darma', 'Rian', 'Jonathan', 'Aldo', 'Nando', 'Mikha'],
      e2010_plus: ['Matthew', 'Nathan', 'Gabriel', 'Rayhan', 'Arkan', 'Rafael', 'Noah', 'Elvano', 'Darren', 'Gideon', 'Joshua', 'Kenzo', 'Evan', 'Alvaro', 'Bintang', 'Zayn']
    },
    givenF: {
      pre1985: ['Tiurma', 'Hotma', 'Rospita', 'Saur', 'Bintari', 'Mariani', 'Rosdiana', 'Nurlina', 'Sondang', 'Murni', 'Elida', 'Tiodor', 'Rina', 'Lasma'],
      e1985_1999: ['Rina', 'Nova', 'Melisa', 'Ester', 'Siska', 'Dewi', 'Lidia', 'Yolanda', 'Novita', 'Ruth', 'Debora', 'Tania', 'Marta', 'Friska'],
      e2000_2009: ['Grace', 'Rona', 'Tesalonika', 'Naomi', 'Nabila', 'Dinda', 'Putri', 'Jessica', 'Clara', 'Sarah', 'Hana', 'Anggi', 'Keisha', 'Risa'],
      e2010_plus: ['Aurelia', 'Mikayla', 'Olivia', 'Evelyn', 'Chloe', 'Alya', 'Sheryl', 'Kayla', 'Rachel', 'Abigail', 'Zara', 'Nayla', 'Syifa', 'Naura']
    },
    middle: ['Raja', 'Martua', 'Surya', 'Indra', 'Ayu', 'Boruna', 'Grace', 'Putra', 'Putri'],
    middleM: ['Raja', 'Martua', 'Surya', 'Indra', 'Putra', 'Darma', 'Saut'],
    middleF: ['Ayu', 'Boruna', 'Grace', 'Putri', 'Rona', 'Marta', 'Naomi'],
    last: BATAK_MARGAS
  },
  bali: {
    label: 'Bali',
    givenM: {
      pre1985: ['Suardana', 'Sutama', 'Merta', 'Darpa', 'Warta', 'Sudarma', 'Sudiarta', 'Kardana', 'Suyasa', 'Astawa', 'Surya', 'Narta', 'Budiarta', 'Raka'],
      e1985_1999: ['Gede', 'Agus', 'Adi', 'Darma', 'Rama', 'Prana', 'Satria', 'Eka', 'Surya', 'Yudi', 'Bayu', 'Arta', 'Wira', 'Putra'],
      e2000_2009: ['Bagus', 'Mahendra', 'Arya', 'Diva', 'Krisna', 'Aditya', 'Raka', 'Pande', 'Wira', 'Yoga', 'Surya', 'Yudha', 'Bima', 'Danu'],
      e2010_plus: ['Arjuna', 'Nararya', 'Danendra', 'Abimanyu', 'Sena', 'Kavin', 'Athar', 'Pradipa', 'Lingga', 'Mahavir', 'Mahesa', 'Kenzo', 'Rama', 'Daksa']
    },
    givenF: {
      pre1985: ['Sri', 'Wati', 'Kerti', 'Sari', 'Suci', 'Merni', 'Rani', 'Tami', 'Darmi', 'Yuli', 'Santi', 'Sudarmi'],
      e1985_1999: ['Dewi', 'Ayu', 'Sari', 'Purnami', 'Laksmi', 'Indah', 'Candra', 'Rina', 'Wulan', 'Utami', 'Pratiwi', 'Yanti'],
      e2000_2009: ['Ayu', 'Puspita', 'Cahya', 'Nadia', 'Bintang', 'Intan', 'Kirana', 'Savita', 'Ratih', 'Anggun', 'Saraswati', 'Tania'],
      e2010_plus: ['Kinara', 'Aurelia', 'Cinta', 'Kalea', 'Laras', 'Gita', 'Anindya', 'Mentari', 'Kayla', 'Nirmala', 'Arumi', 'Maharani']
    },
    middle: ['Adi', 'Sri', 'Ayu', 'Dharma', 'Pande', 'Agus', 'Cahya'],
    middleM: ['Adi', 'Dharma', 'Pande', 'Agus', 'Cahya', 'Wira', 'Satria'],
    middleF: ['Sri', 'Ayu', 'Cahya', 'Sari', 'Dewi', 'Puspita', 'Candra'],
    last: ['Wiguna', 'Pratama', 'Sujana', 'Darmawan', 'Astawa', 'Sudiarsa', 'Purnama', 'Saputra', 'Mahendra', 'Sudarta', 'Suyatna', 'Kertajaya', 'Permana', 'Nata']
  },
  minang_melayu: {
    label: 'Minang / Melayu',
    givenM: {
      pre1985: ['Syamsul', 'Zulkifli', 'Hafiz', 'Baharudin', 'Syarif', 'Azhar', 'Kamarudin', 'Mansur', 'Fadli', 'Rasyid', 'Suhardi', 'Bachtiar'],
      e1985_1999: ['Reza', 'Farhan', 'Arif', 'Rendra', 'Fauzan', 'Rizky', 'Faisal', 'Ilham', 'Irfan', 'Taufik', 'Hendra', 'Zaki'],
      e2000_2009: ['Rafiq', 'Daffa', 'Naufal', 'Hafizh', 'Rayhan', 'Fikri', 'Ghazi', 'Iqbal', 'Rasyid', 'Faris', 'Alif', 'Azzam'],
      e2010_plus: ['Rayyan', 'Fathan', 'Arkan', 'Malik', 'Zidan', 'Uwais', 'Kaisan', 'Athar', 'Raffasya', 'Ibrahim', 'Zhafran', 'Fawwaz']
    },
    givenF: {
      pre1985: ['Rosmina', 'Salma', 'Zainab', 'Halimah', 'Siti', 'Ratih', 'Nurbaya', 'Farida', 'Aisyah', 'Rohani', 'Fatimah', 'Aminah'],
      e1985_1999: ['Yuliana', 'Fitri', 'Rina', 'Lestari', 'Dina', 'Aulia', 'Sari', 'Rahma', 'Fadhilah', 'Nisa', 'Winda', 'Siska'],
      e2000_2009: ['Salsabila', 'Nadia', 'Syifa', 'Zahra', 'Amira', 'Fadhilah', 'Nabila', 'Hana', 'Mutia', 'Aisyah', 'Khansa', 'Raisa'],
      e2010_plus: ['Alya', 'Shanum', 'Safa', 'Naura', 'Zara', 'Alea', 'Qiana', 'Humaira', 'Mikayla', 'Inara', 'Khadijah', 'Alisha']
    },
    middle: ['Nur', 'Siti', 'Ahmad', 'Muhammad', 'Putri', 'Raja', 'Syafiq', 'Al'],
    middleM: ['Ahmad', 'Muhammad', 'Raja', 'Syafiq', 'Al', 'Fadli', 'Farhan'],
    middleF: ['Nur', 'Siti', 'Putri', 'Rahma', 'Aisyah', 'Fadhilah', 'Sari'],
    last: ['Tanjung', 'Chaniago', 'Piliang', 'Koto', 'Sikumbang', 'Haris', 'Ramadhan', 'Hakim', 'Iskandar', 'Rahman', 'Syahputra', 'Fauzi', 'Lubis', 'Hidayat']
  },
  makassar_bugis: {
    label: 'Makassar / Bugis',
    givenM: {
      pre1985: ['Daeng', 'Syahrir', 'Mappiare', 'Basri', 'Suleman', 'Rusdi', 'Burhan', 'Amiruddin', 'Nasir', 'Kahar', 'Hamzah', 'Arsyad'],
      e1985_1999: ['Andi', 'Firman', 'Asrul', 'Fadli', 'Rizki', 'Syahrial', 'Ikhsan', 'Erwin', 'Hendra', 'Zulkarnaen', 'Rusli', 'Bahri'],
      e2000_2009: ['Andi', 'Fajar', 'Reza', 'Ardi', 'Fauzan', 'Rama', 'Alif', 'Farhan', 'Iqbal', 'Haikal', 'Tegar', 'Akbar'],
      e2010_plus: ['Andi', 'Arkan', 'Rayyan', 'Zaki', 'Naufal', 'Athar', 'Daffa', 'Bintang', 'Fathan', 'Raka', 'Malik', 'Gibran']
    },
    givenF: {
      pre1985: ['St.', 'Nuraeni', 'Jumriah', 'Mardiana', 'St. Maryam', 'Halijah', 'Kartini', 'Rosma', 'Sartika', 'Hasnah', 'Besse', 'Fatmawati'],
      e1985_1999: ['Andi', 'Reski', 'Nurul', 'Fitriani', 'Muthia', 'Irma', 'Rahmawati', 'Nita', 'Sriwahyuni', 'Wahyuni', 'Risna', 'Ayu'],
      e2000_2009: ['Andi', 'Aulia', 'Nabila', 'Salsabila', 'Syifa', 'Fadhilah', 'Putri', 'Citra', 'Riska', 'Amira', 'Zahra', 'Dina'],
      e2010_plus: ['Andi', 'Alya', 'Naura', 'Safa', 'Shanum', 'Kayla', 'Nayla', 'Zara', 'Hana', 'Keisha', 'Alea', 'Amira']
    },
    middle: ['Mappatunru', 'Tenri', 'Patta', 'Nur', 'Muhammad', 'Siti', 'Putra', 'Putri'],
    middleM: ['Mappatunru', 'Patta', 'Muhammad', 'Putra', 'Basri', 'Fadli', 'Syahrir'],
    middleF: ['Tenri', 'Nur', 'Siti', 'Putri', 'Ayu', 'Reski', 'Fitriani'],
    last: ['Makmun', 'Mangkona', 'Tadjuddin', 'Dg. Nyikko', 'Mallarangeng', 'Rahman', 'Paturusi', 'Kalla', 'Syarif', 'Arif', 'Hidayat', 'Mappiasse', 'Hasan', 'Sattar']
  },
  metro_tionghoa: {
    label: 'Metro / Tionghoa-ID',
    givenM: {
      pre1985: ['Hengky', 'Harto', 'Jaya', 'Budi', 'Surya', 'Teddy', 'Handoko', 'Rudy', 'Denny', 'Eddy', 'Tommy', 'Ricky'],
      e1985_1999: ['Kevin', 'Steven', 'Jason', 'Michael', 'Andre', 'Felix', 'Ivan', 'William', 'Rendy', 'Bryan', 'Eric', 'Hadi'],
      e2000_2009: ['Kenneth', 'Owen', 'Darren', 'Vincent', 'Matthew', 'Sean', 'Aaron', 'Rafael', 'Jonathan', 'Justin', 'Ryan', 'Gavin'],
      e2010_plus: ['Ethan', 'Liam', 'Kenzo', 'Jayden', 'Lucas', 'Noah', 'Nathan', 'Caleb', 'Elvano', 'Evan', 'Leo', 'Alvaro']
    },
    givenF: {
      pre1985: ['Lina', 'Susi', 'Meiliana', 'Yanti', 'Linda', 'Jenny', 'Fanny', 'Sherly', 'Veronica', 'Anita', 'Lily', 'Siska'],
      e1985_1999: ['Felicia', 'Jessica', 'Melissa', 'Cindy', 'Tiffany', 'Vanessa', 'Angela', 'Grace', 'Evelyn', 'Michelle', 'Natasha', 'Claudya'],
      e2000_2009: ['Chloe', 'Audrey', 'Gabriela', 'Jennifer', 'Patricia', 'Celine', 'Clarissa', 'Sheryl', 'Jocelyn', 'Nicole', 'Amanda', 'Valerie'],
      e2010_plus: ['Kaitlyn', 'Olivia', 'Claire', 'Sophia', 'Giselle', 'Abigail', 'Emma', 'Charlene', 'Brielle', 'Livia', 'Zoey', 'Aurelia']
    },
    middle: ['Jaya', 'Cahya', 'Widjaja', 'Dharma', 'Santosa', 'Grace', 'Marie', 'Michael', 'Setia'],
    middleM: ['Jaya', 'Cahya', 'Widjaja', 'Dharma', 'Santosa', 'Michael', 'Setia'],
    middleF: ['Cahya', 'Grace', 'Marie', 'Setia', 'Claire', 'Mei', 'Lin'],
    last: ['Tan', 'Lim', 'Wijaya', 'Gunawan', 'Hartono', 'Salim', 'Halim', 'Tanuwidjaja', 'Susanto', 'Santoso', 'Kwan', 'Ong', 'Hadinata', 'Suryajaya', 'Kosasih', 'Chandra', 'Tjandra', 'Widjaja', 'Prawira', 'Setiawan']
  }
};

// ----- DIMENSI 3: AGAMA -----
const RELIGION_GIVEN_NAMES = {
  Islam: {
    L: ['Muhammad', 'Ahmad', 'Rizky', 'Fauzan', 'Ilham', 'Naufal', 'Daffa', 'Rafiq', 'Rayyan', 'Fathan', 'Farhan', 'Iqbal', 'Hafizh', 'Akbar', 'Maulana', 'Ramadhan', 'Alif', 'Azzam'],
    P: ['Siti', 'Aisyah', 'Fatimah', 'Fadhilah', 'Salsabila', 'Syifa', 'Zahra', 'Nabila', 'Amira', 'Aulia', 'Khansa', 'Shanum', 'Safa', 'Naura', 'Nur', 'Humaira', 'Rahma', 'Salma']
  },
  'Kristen Protestan': {
    L: ['Daniel', 'Samuel', 'Jonathan', 'Joshua', 'Yosua', 'Christian', 'David', 'Matthew', 'Nathan', 'Gabriel', 'Gideon', 'Mikha', 'Joel', 'Timothy', 'Noah', 'Rafael'],
    P: ['Grace', 'Naomi', 'Ester', 'Debora', 'Ruth', 'Sarah', 'Rachel', 'Clara', 'Jessica', 'Tesalonika', 'Abigail', 'Hana', 'Olivia', 'Evelyn', 'Rebecca', 'Lidia']
  },
  Katolik: {
    L: ['Fransiskus', 'Antonius', 'Yohanes', 'Ignatius', 'Petrus', 'Stefanus', 'Paulus', 'Lukas', 'Gabriel', 'Rafael', 'Bernardus', 'Benediktus', 'Vincent', 'Christian', 'Michael', 'Andreas'],
    P: ['Maria', 'Theresia', 'Clara', 'Veronica', 'Angela', 'Agatha', 'Bernadette', 'Cicilia', 'Monica', 'Patricia', 'Clarissa', 'Gabriela', 'Regina', 'Felicia', 'Celine', 'Katarina']
  },
  Hindu: {
    L: ['Arya', 'Bagus', 'Krisna', 'Mahendra', 'Aditya', 'Darma', 'Rama', 'Surya', 'Wira', 'Pradipa', 'Arjuna', 'Nararya', 'Bima', 'Danu', 'Yoga', 'Satria'],
    P: ['Ayu', 'Dewi', 'Laksmi', 'Saraswati', 'Kirana', 'Puspita', 'Ratih', 'Indah', 'Candra', 'Savita', 'Nirmala', 'Maharani', 'Utami', 'Pratiwi', 'Gita', 'Anindya']
  },
  Buddha: {
    L: ['Dharma', 'Bodhi', 'Surya', 'Kevin', 'Jason', 'Vincent', 'Darren', 'Kenzo', 'Nathan', 'Owen', 'Ivan', 'Eric', 'Hadi', 'Candra'],
    P: ['Metta', 'Karuna', 'Vina', 'Lina', 'Celine', 'Chloe', 'Audrey', 'Sherly', 'Michelle', 'Grace', 'Felicia', 'Livia', 'Clarissa', 'Aurelia']
  },
  Konghucu: {
    L: ['Wei', 'Ming', 'Kenzo', 'Darren', 'Kevin', 'Vincent', 'Owen', 'Bryan', 'Eric', 'Justin', 'Ryan', 'Gavin', 'Hengky', 'Teddy'],
    P: ['Mei', 'Lin', 'Susi', 'Celine', 'Evelyn', 'Tiffany', 'Vanessa', 'Sherly', 'Michelle', 'Brielle', 'Livia', 'Nicole', 'Valerie', 'Giselle']
  }
};

// ----- DIMENSI 4: KAMUS NAMA PANGGILAN (NICKNAME) -----
const NICKNAME_DICT = {
  rizky: 'Iki', rizki: 'Iki', wulandari: 'Wulan', fadhilah: 'Dila', muhammad: 'Mad',
  salsabila: 'Salsa', alexander: 'Alex', cristian: 'Tian', christian: 'Tian',
  jonathan: 'Jo', joshua: 'Josh', matthew: 'Matt', aurelia: 'Aurel', anindya: 'Anin',
  nabila: 'Bila', syifa: 'Ipa', aulia: 'Aul', aditya: 'Adit', pratama: 'Tama',
  maharani: 'Rani', kartika: 'Tika', lestari: 'Tari', puspita: 'Pita', larasati: 'Laras',
  mahendra: 'Hendra', nugroho: 'Nug', prasetyo: 'Tyo', kurniawan: 'Wawan',
  setiawan: 'Iwan', wahyudi: 'Yudi', haryanto: 'Anto', sutrisno: 'Tris',
  suparman: 'Parman', sudirman: 'Dirman', slamet: 'Memet', bambang: 'Beng',
  abimanyu: 'Bima', danendra: 'Danen', pradipta: 'Dipta', kavin: 'Vin',
  fauzan: 'Ozan', rayyan: 'Yan', naufal: 'Nopal', daffa: 'Dap', gibran: 'Gib',
  rais: 'Rais', khansa: 'Ansa', aisyah: 'Icah', fatimah: 'Ima', maryam: 'Yam',
  zahra: 'Ara', amira: 'Mira', shanum: 'Num', nayla: 'Nayla', kayla: 'Kay',
  keisha: 'Eisha', clarissa: 'Cla', jessica: 'Jess', gabriela: 'Gaby',
  tesalonika: 'Tesa', fransiskus: 'Frans', antonius: 'Anton', yohanes: 'Yohan',
  ignatius: 'Igna', benediktus: 'Bene', theresia: 'Tere', veronica: 'Vero',
  patricia: 'Pat', katarina: 'Kat', parlindungan: 'Lindung', tiurma: 'Tiur',
  rospita: 'Pita', suardana: 'Dana', sudiarta: 'Arta', saraswati: 'Saras',
  sukarni: 'Karni', sumiyati: 'Yati', sulastri: 'Lastri', ngatini: 'Tini',
  mulyono: 'Mulyo', wagiman: 'Giman', ponimin: 'Min', rahmawati: 'Rahma',
  fitriani: 'Fitri', sriwahyuni: 'Yuni', jumriah: 'Jum', mardiana: 'Dina'
};

export function getNameNickname(fullName, rng = null) {
  const clean = String(fullName || '').trim();
  if (!clean) return 'Teman';
  const parts = clean.split(/\s+/).filter(Boolean);
  const skipPrefixes = new Set(['i', 'ni', 'luh', 'ida', 'bagus', 'ayu', 'anak', 'agung', 'tjokorda', 'dewa', 'desak', 'gusti', 'i', 'ngurah', 'andi', 'daeng', 'st.', 'muhammad', 'moh.', 'mohammad', 'ahmad', 'siti', 'dr.', 'prof.']);
  const candidate = parts.find((p) => !skipPrefixes.has(p.toLowerCase()) && p.length >= 3) || parts[0];
  const low = candidate.toLowerCase().replace(/[^a-z]/g, '');
  if (NICKNAME_DICT[low]) return NICKNAME_DICT[low];
  if (candidate.length <= 4) return candidate;
  if (candidate.length >= 7) {
    // Sering pakai 4 huruf awal atau 4 huruf akhir khas Indonesia
    const useTail = rng ? rng.chance(0.32) : (low.endsWith('dika') || low.endsWith('dari') || low.endsWith('sari') || low.endsWith('tama') || low.endsWith('fani'));
    if (useTail) {
      const tail = candidate.slice(-4);
      return tail.charAt(0).toUpperCase() + tail.slice(1).toLowerCase();
    }
    return candidate.slice(0, 4);
  }
  return candidate.slice(0, Math.min(4, candidate.length));
}

export function resolveRegionFromCity(cityId) {
  const id = String(cityId || '').toLowerCase();
  if (id === 'denpasar' || id.includes('bali')) return 'bali';
  if (id === 'medan' || id.includes('sumut') || id.includes('batak')) return 'batak';
  if (id === 'makassar' || id.includes('bugis') || id.includes('sulsel')) return 'makassar_bugis';
  if (id === 'bandung' || id.includes('jabar') || id.includes('sunda')) return 'sunda';
  if (id === 'jakarta' || id === 'surabaya') return 'metro';
  if (id.includes('padang') || id.includes('minang') || id.includes('melayu') || id.includes('pekanbaru')) return 'minang_melayu';
  return 'jawa';
}

export function pickDiverseReligionForCity(rng, cityId, isAbroad = false) {
  if (isAbroad) {
    return rng.pick(['Kristen Protestan', 'Katolik', 'Islam', 'Buddha', 'Hindu', 'Penghayat Kepercayaan']);
  }
  const region = resolveRegionFromCity(cityId);
  const r = rng.next();
  if (region === 'bali') {
    if (r < 0.72) return 'Hindu';
    if (r < 0.85) return 'Islam';
    if (r < 0.93) return 'Kristen Protestan';
    if (r < 0.97) return 'Katolik';
    return 'Buddha';
  }
  if (region === 'batak') {
    if (r < 0.44) return 'Islam';
    if (r < 0.74) return 'Kristen Protestan';
    if (r < 0.88) return 'Katolik';
    if (r < 0.96) return 'Buddha';
    return 'Konghucu';
  }
  if (region === 'metro') {
    if (r < 0.62) return 'Islam';
    if (r < 0.76) return 'Kristen Protestan';
    if (r < 0.86) return 'Katolik';
    if (r < 0.93) return 'Buddha';
    if (r < 0.97) return 'Hindu';
    return 'Konghucu';
  }
  if (region === 'makassar_bugis') {
    if (r < 0.78) return 'Islam';
    if (r < 0.90) return 'Kristen Protestan';
    if (r < 0.96) return 'Katolik';
    return 'Buddha';
  }
  if (region === 'sunda') {
    if (r < 0.82) return 'Islam';
    if (r < 0.91) return 'Kristen Protestan';
    if (r < 0.96) return 'Katolik';
    return 'Buddha';
  }
  // jawa / desa
  if (r < 0.84) return 'Islam';
  if (r < 0.91) return 'Kristen Protestan';
  if (r < 0.96) return 'Katolik';
  if (r < 0.985) return 'Hindu';
  return 'Buddha';
}

function chooseCultureForCity(rng, cityId, religion, opts = {}) {
  if (opts.familySurname && BATAK_MARGAS.includes(opts.familySurname)) return 'batak';
  if (religion === 'Hindu' && (cityId === 'denpasar' || rng.chance(0.75))) return 'bali';
  if (religion === 'Konghucu' || (religion === 'Buddha' && rng.chance(0.72))) return 'metro_tionghoa';
  const region = resolveRegionFromCity(cityId);
  if (region === 'bali') return rng.chance(0.78) ? 'bali' : rng.pick(['jawa', 'metro_tionghoa', 'makassar_bugis']);
  if (region === 'batak') return rng.chance(0.68) ? 'batak' : rng.pick(['minang_melayu', 'metro_tionghoa', 'jawa']);
  if (region === 'makassar_bugis') return rng.chance(0.74) ? 'makassar_bugis' : rng.pick(['jawa', 'minang_melayu', 'metro_tionghoa']);
  if (region === 'sunda') return rng.chance(0.68) ? 'sunda' : rng.pick(['jawa', 'minang_melayu', 'batak', 'metro_tionghoa']);
  if (region === 'minang_melayu') return rng.chance(0.68) ? 'minang_melayu' : rng.pick(['batak', 'jawa', 'metro_tionghoa']);
  if (region === 'metro') {
    return rng.pick(['jawa', 'jawa', 'sunda', 'metro_tionghoa', 'batak', 'minang_melayu', 'makassar_bugis', 'bali']);
  }
  // Jawa / kota kecil / desa
  const isDesa = String(cityId || '').startsWith('desa_');
  if (isDesa) return rng.chance(0.9) ? 'jawa' : 'sunda';
  return rng.chance(0.76) ? 'jawa' : rng.pick(['sunda', 'metro_tionghoa', 'batak', 'minang_melayu']);
}

function normalizeUsedSet(usedNames) {
  if (!usedNames) return new Set();
  if (usedNames instanceof Set) return usedNames;
  if (Array.isArray(usedNames)) return new Set(usedNames.map((n) => String(n).toLowerCase()));
  return new Set();
}

function registerUsed(usedNames, fullName) {
  if (!usedNames) return;
  const key = String(fullName).toLowerCase();
  if (usedNames instanceof Set) {
    usedNames.add(key);
    usedNames.add(fullName);
  } else if (Array.isArray(usedNames)) {
    usedNames.push(fullName);
  }
}

function isNameUsed(usedSet, fullName) {
  const low = String(fullName).toLowerCase();
  return usedSet.has(low) || usedSet.has(fullName);
}

// ----- NAMA INTERNASIONAL (untuk Kuliah/Tinggal di Luar Negeri) -----
const INTL_NAME_POOLS = {
  'Singapura': {
    M: ['Wei Jie', 'Jia Hao', 'Ethan', 'Marcus', 'Zhi Wei', 'Jun Kai', 'Ryan', 'Arjun', 'Daniel', 'Darren'],
    F: ['Mei Ling', 'Xin Yi', 'Chloe', 'Rachel', 'Hui Min', 'Jia Xin', 'Priya', 'Ashley', 'Sora', 'Michelle'],
    L: ['Tan', 'Lim', 'Lee', 'Ng', 'Ong', 'Wong', 'Goh', 'Koh', 'Teo', 'Nair', 'Subramaniam', 'Chen']
  },
  'Jepang': {
    M: ['Haruto', 'Ren', 'Sota', 'Kenji', 'Yuto', 'Kaito', 'Takumi', 'Daiki', 'Riku', 'Hayato'],
    F: ['Hana', 'Yui', 'Aoi', 'Sakura', 'Mei', 'Rin', 'Koharu', 'Mio', 'Akari', 'Sora'],
    L: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato']
  },
  'Korea Selatan': {
    M: ['Min-jun', 'Seo-jun', 'Ji-hoon', 'Hyun-woo', 'Do-yun', 'Tae-yang', 'Joon-ho', 'Seung-min', 'Daniel'],
    F: ['Seo-yeon', 'Ha-eun', 'Ji-min', 'Soo-jin', 'Min-ji', 'Ye-jin', 'Yu-na', 'Eun-ji', 'Hannah'],
    L: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Han']
  },
  'Inggris': {
    M: ['Oliver', 'George', 'Harry', 'Noah', 'Arthur', 'Leo', 'Liam', 'Thomas', 'James', 'Ethan'],
    F: ['Olivia', 'Amelia', 'Isla', 'Ava', 'Mia', 'Sophia', 'Charlotte', 'Grace', 'Chloe', 'Freya'],
    L: ['Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Davies', 'Evans', 'Wright', 'Patel']
  },
  'Australia': {
    M: ['Lachlan', 'Jack', 'Noah', 'Liam', 'Oliver', 'Cooper', 'Harrison', 'Lucas', 'Mason', 'Henry'],
    F: ['Charlotte', 'Olivia', 'Isla', 'Mia', 'Ruby', 'Grace', 'Sienna', 'Chloe', 'Ella', 'Zoe'],
    L: ['Smith', 'Jones', 'Williams', 'Brown', 'Wilson', 'Taylor', 'Nguyen', 'Patel', 'Martin', 'Lee']
  },
  'Amerika Serikat': {
    M: ['Liam', 'Noah', 'Lucas', 'Mason', 'Logan', 'Ethan', 'Jacob', 'Daniel', 'Caleb', 'Mateo'],
    F: ['Emma', 'Olivia', 'Sophia', 'Mia', 'Harper', 'Emily', 'Abigail', 'Madison', 'Chloe', 'Maya'],
    L: ['Miller', 'Garcia', 'Johnson', 'Williams', 'Davis', 'Brown', 'Martinez', 'Lopez', 'Chen', 'Kim']
  },
  default: {
    M: ['Alex', 'Kenji', 'Lucas', 'Daniel', 'Noah', 'Liam', 'Mateo', 'Omar', 'Wei', 'Marcus'],
    F: ['Maya', 'Chloe', 'Hana', 'Sora', 'Priya', 'Emma', 'Sofia', 'Mei', 'Leila', 'Grace'],
    L: ['Tan', 'Smith', 'Sato', 'Kim', 'Garcia', 'Miller', 'Wong', 'Patel', 'Lee', 'Martin', 'Park', 'Silva']
  }
};

export function pickInternationalNameProfile(rng, gender = 'L', opts = {}) {
  const country = opts.country || 'default';
  const pool = INTL_NAME_POOLS[country] || INTL_NAME_POOLS.default;
  const g = gender === 'P' ? 'F' : 'M';
  const usedSet = normalizeUsedSet(opts.usedNames);

  let fullName = '';
  let first = '';
  for (let attempt = 0; attempt < 18; attempt++) {
    first = rng.pick(pool[g]);
    const last = rng.pick(pool.L);
    fullName = `${first} ${last}`;
    if (!isNameUsed(usedSet, fullName)) break;
  }
  registerUsed(opts.usedNames, fullName);
  return {
    fullName,
    givenName: first,
    surname: fullName.split(/\s+/).slice(-1)[0],
    nickname: first.split(/[-\s]/)[0],
    culture: 'internasional',
    eraBucket: getNameEraBucket(opts.birthYear || 2005),
    religion: opts.religion || pickDiverseReligionForCity(rng, null, true),
    caste: null
  };
}

// ----- FUNGSI UTAMA 5-DIMENSI -----
export function pickNameProfile(rng, gender, year = 2000, opts = {}) {
  const g = gender === 'P' ? 'P' : 'L';
  const eraBucket = getNameEraBucket(year);
  const cityId = opts.cityId || null;
  const religion = opts.religion || (cityId ? pickDiverseReligionForCity(rng, cityId, false) : 'Islam');
  const culture = opts.culture || chooseCultureForCity(rng, cityId, religion, { familySurname: opts.familySurname });
  const pool = CULTURAL_NAME_POOLS[culture] || CULTURAL_NAME_POOLS.jawa;
  const usedSet = normalizeUsedSet(opts.usedNames);
  const isOld = eraBucket === 'pre1985';

  let fullName = '';
  let givenName = '';
  let surname = opts.familySurname || '';
  let caste = opts.caste || null;

  for (let attempt = 0; attempt < 24; attempt++) {
    // 1. Pilih nama depan dengan perpaduan era + budaya + agama
    const eraPool = (g === 'P' ? pool.givenF[eraBucket] : pool.givenM[eraBucket]) || pool.givenM.e2000_2009;
    const relPool = RELIGION_GIVEN_NAMES[religion]?.[g] || null;
    const useRelName = relPool && rng.chance(religion === 'Islam' ? 0.34 : religion === 'Hindu' ? 0.25 : 0.45);
    const firstCore = useRelName ? rng.pick(relPool) : rng.pick(eraPool);

    // 2. Kasus Khusus: Bali (urutan lahir + kasta opsional)
    if (culture === 'bali') {
      const orderIdx = Number.isInteger(opts.birthOrder) ? Math.max(0, Math.min(3, opts.birthOrder)) : rng.int(0, 3);
      const orderList = g === 'P' ? BALI_BIRTH_ORDER_F[orderIdx] : BALI_BIRTH_ORDER_M[orderIdx];
      const orderTitle = rng.pick(orderList);
      caste = caste || (rng.chance(0.76) ? 'Sudra' : rng.pick(['Waisya', 'Ksatria', 'Brahmana']));
      const prefix = rng.pick(BALI_CASTE_PREFIX[caste]?.[g] || (g === 'P' ? ['Ni'] : ['I']));
      const balLast = surname || rng.pick(pool.last);
      givenName = firstCore;
      fullName = `${prefix} ${orderTitle} ${firstCore}${rng.chance(0.55) ? ` ${balLast}` : ''}`;
      surname = balLast;
    } else {
      // 3. Variasi panjang 1 / 2 / 3 kata
      const wordRoll = rng.next();
      let wordCount = 2;
      if (isOld && culture === 'jawa' && !surname && wordRoll < 0.26) wordCount = 1;
      else if (culture === 'batak') wordCount = wordRoll < 0.22 ? 3 : 2;
      else if (eraBucket === 'e2010_plus') wordCount = wordRoll < 0.42 ? 3 : 2;
      else if (eraBucket === 'e2000_2009') wordCount = wordRoll < 0.30 ? 3 : 2;
      else wordCount = wordRoll < 0.16 ? 3 : 2;

      const lastChosen = surname || rng.pick(pool.last);
      givenName = firstCore;

      if (wordCount === 1) {
        fullName = firstCore;
        surname = firstCore;
      } else if (wordCount === 3) {
        const midPool = (g === 'P' ? pool.middleF : pool.middleM) || pool.middle;
        let mid = rng.pick(midPool);
        if (mid.toLowerCase() === firstCore.toLowerCase()) mid = rng.pick(LAST_NAMES);
        fullName = `${firstCore} ${mid} ${lastChosen}`;
        surname = lastChosen;
      } else {
        fullName = `${firstCore} ${lastChosen}`;
        surname = lastChosen;
      }
    }

    if (!isNameUsed(usedSet, fullName)) break;
    // Jika duplikat, jangan kunci surname kecuali wajib dari keluarga
    if (!opts.familySurname && attempt > 10) surname = '';
  }

  registerUsed(opts.usedNames, fullName);
  const nickname = getNameNickname(givenName || fullName, rng);

  return {
    fullName,
    givenName,
    surname,
    nickname,
    culture,
    eraBucket,
    religion,
    caste
  };
}

// ----- KOMPATIBILITAS EXPORT LAMA (parameter ke-4 opts opsional) -----
export function pickRandomName(rng, gender, year, opts = {}) {
  if (opts && opts.isAbroad) {
    return pickInternationalNameProfile(rng, gender, opts).fullName;
  }
  return pickNameProfile(rng, gender, year, opts).fullName;
}

export function pickGivenName(rng, gender, year, opts = {}) {
  if (opts && opts.isAbroad) {
    return pickInternationalNameProfile(rng, gender, opts).givenName;
  }
  return pickNameProfile(rng, gender, year, opts).givenName;
}

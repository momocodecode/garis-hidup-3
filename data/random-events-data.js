// Data Skenario Kejadian Acak Tahunan (Bagian 2.3)
// Minimal 30 skenario untuk setiap 6 kelompok umur (total 180 skenario suasana Indonesia).
// Disimpan terpisah sebagai data murni agar mudah ditambah atau disesuaikan.

export const RANDOM_ANNUAL_EVENTS = [
  {
    "id": "bal_01",
    "group": "balita",
    "theme": "keluarga",
    "title": "Kue Ulang Tahun Sederhana",
    "text": "{ibu} membuatkan kue bolu kukus dan meniup lilin kecil bersamaku di ruang tengah.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 5
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "bal_02",
    "group": "balita",
    "theme": "tetangga",
    "title": "Tukang Es Dung-Dung Lewat",
    "text": "Suara gong kecil tukang es dung-dung terdengar di depan gang; aku berlari kecil ke pagar sambil menunjuk gerobaknya.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 4
    }
  },
  {
    "id": "bal_03",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Posyandu & Bubur Kacang Hijau",
    "text": "Aku ditimbang di posyandu RT lalu mendapat semangkuk bubur kacang hijau hangat dan vitamin A.",
    "tone": "good",
    "stats": {
      "kesehatan": 4,
      "kebahagiaan": 3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "bal_04",
    "group": "balita",
    "theme": "tetangga",
    "title": "Hujan Deras & Mati Lampu",
    "text": "Listrik padam saat hujan deras malam hari; keluarga menyalakan lilin dan membuat bayangan kelinci di dinding.",
    "tone": "normal",
    "stats": {
      "kebahagiaan": 3,
      "kreativitas": 3
    }
  },
  {
    "id": "bal_05",
    "group": "balita",
    "theme": "keluarga",
    "title": "Mencoret Tembok Ruang Tamu",
    "text": "Aku menggambar bentuk matahari di tembok putih memakai krayon sampai {ibu} terperanjat sambil menahan tawa.",
    "tone": "warn",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kreativitas": 4,
      "disiplin": -2
    },
    "relGroup": "parents",
    "relDelta": -2
  },
  {
    "id": "bal_06",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Batuk Pilek Musim Pancaroba",
    "text": "Peralihan musim hujan membuat hidungku meler beberapa hari hingga harus dibalur minyak telon tiap malam.",
    "tone": "warn",
    "stats": {
      "kesehatan": -4,
      "kebahagiaan": -2
    }
  },
  {
    "id": "bal_07",
    "group": "balita",
    "theme": "pertemanan",
    "title": "Main Pasir di Halaman Tetangga",
    "text": "Aku dan anak-anak balita sebelah rumah asyik membuat istana pasir memakai ember plastik bekas cat.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 5,
      "empati": 2
    }
  },
  {
    "id": "bal_08",
    "group": "balita",
    "theme": "keluarga",
    "title": "Diajak Mudik Naik Kereta",
    "text": "Perjalanan jauh bersama {ayah} dan {ibu} membuatku terpukau melihat sawah hijau dari jendela kereta.",
    "tone": "good",
    "cond": {
      "hasParents": true,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": 6
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "bal_09",
    "group": "balita",
    "theme": "tetangga",
    "title": "Lomba Balita 17 Agustus",
    "text": "Aku ikut lomba memasukkan bendera kecil ke botol di lapangan RT dan mendapat hadiah sekantong snack.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "atletisme": 2,
      "repKampung": 3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "bal_10",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Jatuh di Teras Licin",
    "text": "Saat berlarian mengejar kucing, kakiku terpeleset di teras basah sampai lututku lecet sedikit.",
    "tone": "warn",
    "stats": {
      "kesehatan": -3,
      "kebahagiaan": -3
    }
  },
  {
    "id": "bal_11",
    "group": "balita",
    "theme": "keluarga",
    "title": "Berebut Remote TV dengan Kakak",
    "text": "Aku dan {saudara} sempat berebut saluran kartun pagi sampai akhirnya sepakat menonton bergantian.",
    "tone": "normal",
    "cond": {
      "hasSibling": true
    },
    "stats": {
      "kebahagiaan": 2
    },
    "relGroup": "siblings",
    "relDelta": 2
  },
  {
    "id": "bal_12",
    "group": "balita",
    "theme": "keuangan",
    "title": "Amplop Lebaran Pertama",
    "text": "Saat bersalaman di hari raya, beberapa kerabat menyelipkan uang baru ke sakuku dan langsung masuk celengan.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 5
    },
    "cash": 50000,
    "cashCat": "Pemberian Keluarga",
    "cond": {
      "inIndonesia": true,
      "religion": "Islam"
    }
  },
  {
    "id": "bal_13",
    "group": "balita",
    "theme": "tetangga",
    "title": "Rumah Kebanjiran Semata Kaki",
    "text": "Hujan lebat semalaman membuat air meluap masuk teras; aku digendong ke tempat tidur sambil melihat air surut.",
    "tone": "warn",
    "stats": {
      "stres": 4,
      "kesehatan": -2
    }
  },
  {
    "id": "bal_14",
    "group": "balita",
    "theme": "keluarga",
    "title": "Belajar Naik Sepeda Roda Tiga",
    "text": "Di sore yang teduh, {ayah} mendorong sepeda roda tigaku keliling komplek hingga aku tertawa lepas.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "atletisme": 3,
      "kebahagiaan": 5
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "bal_15",
    "group": "balita",
    "theme": "sekolah",
    "title": "Pentas Menari PAUD/TK",
    "text": "Aku tampil menari mengenakan baju adat daerah di panggung kecil PAUD sambil dilambaikan tangan dari bangku depan.",
    "tone": "good",
    "cond": {
      "inPaud": true
    },
    "stats": {
      "kebahagiaan": 6,
      "penampilan": 2,
      "kreativitas": 3
    }
  },
  {
    "id": "bal_16",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Demam Tumbuh Gigi",
    "text": "Badanku sempat hangat rewel dua malam karena gigi baru mulai tumbuh.",
    "tone": "warn",
    "cond": {
      "maxAge": 3
    },
    "stats": {
      "kesehatan": -3,
      "kebahagiaan": -2
    }
  },
  {
    "id": "bal_17",
    "group": "balita",
    "theme": "tetangga",
    "title": "Kucing Tetangga Masuk Dapur",
    "text": "Seekor kucing oren nyelonong ke dapur dan aku malah tertawa sambil mencoba memberinya kerupuk.",
    "tone": "good",
    "stats": {
      "empati": 3,
      "kebahagiaan": 4
    }
  },
  {
    "id": "bal_18",
    "group": "balita",
    "theme": "keluarga",
    "title": "Dongeng Sebelum Tidur",
    "text": "Lampu kamar diredupkan sementara {ibu} mendongengkan kisah Timun Mas sampai mataku terpejam.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kecerdasan": 3,
      "kebahagiaan": 4
    },
    "relGroup": "parents",
    "relDelta": 3
  },
  {
    "id": "bal_19",
    "group": "balita",
    "theme": "pertemanan",
    "title": "Berbagi Biskuit di Taman",
    "text": "Aku membagi separuh biskuitku kepada teman sebaya yang menangis di ayunan taman.",
    "tone": "good",
    "stats": {
      "empati": 4,
      "kebahagiaan": 4
    }
  },
  {
    "id": "bal_20",
    "group": "balita",
    "theme": "tetangga",
    "title": "Suara Mercon Malam Takbiran",
    "text": "Bunyi kembang api dan petasan dari jalan raya sempat membuatku kaget lalu bersembunyi di balik selimut.",
    "tone": "normal",
    "stats": {
      "stres": 2
    }
  },
  {
    "id": "bal_21",
    "group": "balita",
    "theme": "keuangan",
    "title": "Celengan Ayam Mulai Penuh",
    "text": "Uang receh kembalian warung yang kupungut setahun ini mulai membuat celengan plastikku terasa berat.",
    "tone": "good",
    "stats": {
      "disiplin": 3
    },
    "cash": 35000,
    "cashCat": "Pemberian Keluarga"
  },
  {
    "id": "bal_22",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Alergi Debu Saat Bersih-Bersih",
    "text": "Saat karpet rumah dijemur, aku bersin-bersin terus hingga harus pindah ke teras depan.",
    "tone": "warn",
    "stats": {
      "kesehatan": -2
    }
  },
  {
    "id": "bal_23",
    "group": "balita",
    "theme": "keluarga",
    "title": "Foto Studio Keluarga",
    "text": "Aku sempat cemberut lalu tiba-tiba tersenyum lebar pas lampu kilat studio foto keluarga menyala.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 4,
      "penampilan": 2
    },
    "relGroup": "parents",
    "relDelta": 3
  },
  {
    "id": "bal_24",
    "group": "balita",
    "theme": "tetangga",
    "title": "Pasar Malam & Komidi Putar",
    "text": "Malam Minggu aku naik komidi putar di pasar malam alun-alun sambil memegang gulali merah muda.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6
    }
  },
  {
    "id": "bal_25",
    "group": "balita",
    "theme": "sekolah",
    "title": "Belajar Merangkai Huruf di TK",
    "text": "Bu Guru memujiku karena berhasil menulis namaku sendiri dengan rapi di buku kotak-kotak.",
    "tone": "good",
    "cond": {
      "inPaud": true
    },
    "stats": {
      "kecerdasan": 4,
      "kebahagiaan": 4
    }
  },
  {
    "id": "bal_26",
    "group": "balita",
    "theme": "keluarga",
    "title": "Ikut Siram Tanaman Pagi",
    "text": "Aku membantu menyiram pot melati dengan gayung kecil meski bajuku ikut basah kuyup.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 4,
      "disiplin": 2
    }
  },
  {
    "id": "bal_27",
    "group": "balita",
    "theme": "kesehatan",
    "title": "Sakit Perut Kebanyakan Permen",
    "text": "Diam-diam menghabiskan toples permen membuat perutku melilit sampai harus minum air hangat.",
    "tone": "warn",
    "stats": {
      "kesehatan": -3,
      "disiplin": -1
    }
  },
  {
    "id": "bal_28",
    "group": "balita",
    "theme": "tetangga",
    "title": "Arisan Ibu-Ibu di Ruang Tamu",
    "text": "Rumah ramai tamu arisan RT; aku mendapat banyak cubitan gemas dan sepiring kue lapis.",
    "tone": "normal",
    "stats": {
      "kebahagiaan": 3,
      "repKampung": 2
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "bal_29",
    "group": "balita",
    "theme": "pertemanan",
    "title": "Main Bola Plastik di Gang",
    "text": "Menjelang sore aku menendang-nendang bola plastik bareng anak gang sampai dipanggil mandi.",
    "tone": "good",
    "stats": {
      "atletisme": 3,
      "kebahagiaan": 4
    }
  },
  {
    "id": "bal_30",
    "group": "balita",
    "theme": "keluarga",
    "title": "Ketiduran di Pangkuan Nonton Wayang",
    "text": "Suasana malam desa yang hangat membuatku terlelap di pangkuan keluarga diiringi suara gamelan dari pengeras suara.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 4,
      "stres": -3
    },
    "relGroup": "parents",
    "relDelta": 3
  },
  {
    "id": "ank_01",
    "group": "anak",
    "theme": "tetangga",
    "title": "Lomba 17 Agustus di Lapangan RT",
    "text": "Aku ikut lomba balap karung dan kelereng sendok di lapangan gang; warga bersorak riuh dan aku membawa pulang hadiah buku tulis.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "atletisme": 3,
      "repKampung": 4
    },
    "cash": 40000,
    "cashCat": "Hadiah Lomba",
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ank_02",
    "group": "anak",
    "theme": "sekolah",
    "title": "Upacara Bendera Terik Matahari",
    "text": "Berdiri lama di lapangan sekolah saat upacara Senin membuat kepalaku agak berkunang hingga sempat meneduh di UKS.",
    "tone": "warn",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kesehatan": -3,
      "stres": 2
    }
  },
  {
    "id": "ank_03",
    "group": "anak",
    "theme": "pertemanan",
    "title": "Layangan Putus di Lapangan",
    "text": "Sore berangin kencang, aku dan teman-teman berlarian mengejar layangan putus melintasi gang hingga tertawa kelelahan.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "atletisme": 4
    },
    "relGroup": "friends",
    "relDelta": 4
  },
  {
    "id": "ank_04",
    "group": "anak",
    "theme": "keuangan",
    "title": "Uang Jajan Jatuh di Selokan",
    "text": "Uang sakuku terlepas dari kantong seragam saat berlari ke kantin dan jatuh ke selokan depan gerbang.",
    "tone": "warn",
    "cond": {
      "minCash": 10000,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": -4,
      "stres": 2
    },
    "cash": -10000,
    "cashCat": "Lainnya"
  },
  {
    "id": "ank_05",
    "group": "anak",
    "theme": "keluarga",
    "title": "Mati Lampu & Cerita Horor Keluarga",
    "text": "Saat pemadaman bergilir malam hari, kami sekeluarga duduk di teras sambil bercerita kisah lucu dan sedikit seram.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 5,
      "stres": -3
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "ank_06",
    "group": "anak",
    "theme": "sekolah",
    "title": "PR Matematika Lupa Dikerjakan",
    "text": "Aku baru teringat PR Matematika pagi hari di depan kelas dan terpaksa mengerjakannya terburu-buru sebelum bel masuk.",
    "tone": "warn",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "stres": 5,
      "disiplin": -3
    }
  },
  {
    "id": "ank_07",
    "group": "anak",
    "theme": "tetangga",
    "title": "Rumah Kebanjiran Saat Hujan Lebat",
    "text": "Air hujan meluap dari selokan gang masuk ke ruang tamu; aku ikut membantu mengangkat buku dan sandal ke tempat tinggi.",
    "tone": "warn",
    "stats": {
      "stres": 5,
      "disiplin": 3,
      "kesehatan": -2
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ank_08",
    "group": "anak",
    "theme": "kesehatan",
    "title": "Cacar Air / Demam Sekolah",
    "text": "Bintik gatal dan demam memaksaku istirahat di rumah seminggu penuh sambil menyalin catatan pelajaran dari teman.",
    "tone": "warn",
    "stats": {
      "kesehatan": -6,
      "stres": 3
    },
    "addIllness": "Demam Musiman"
  },
  {
    "id": "ank_09",
    "group": "anak",
    "theme": "pertemanan",
    "title": "Main Petak Umpet Sampai Magrib",
    "text": "Saking asyiknya bersembunyi di balik pos ronda, aku lupa waktu sampai dipanggil pulang saat langit sudah jingga.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "disiplin": -1
    },
    "relGroup": "friends",
    "relDelta": 4,
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ank_10",
    "group": "anak",
    "theme": "keuangan",
    "title": "Menang Undian Kupon Jalan Sehat",
    "text": "Kupon jalan sehat kelurahan yang kuikuti ternyata tembus hadiah hiburan uang tunai dan sekotak mi instan.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7
    },
    "cash": 75000,
    "cashCat": "Hadiah Lomba"
  },
  {
    "id": "ank_11",
    "group": "anak",
    "theme": "sekolah",
    "title": "Ditunjuk Jadi Petugas Piket Teladan",
    "text": "Kelasku meraih predikat terbersih minggu ini berkat kekompakan regu piketku menyapu dan mengepel lantai.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "disiplin": 5,
      "repSekolah": 4,
      "kebahagiaan": 4
    }
  },
  {
    "id": "ank_12",
    "group": "anak",
    "theme": "keluarga",
    "title": "Bantu Ibu Belanja ke Pasar Pagi",
    "text": "Aku menemani {ibu} membawa kantong sayur di pasar tradisional dan diberi uang kembalian untuk beli jajanan pasar.",
    "tone": "good",
    "cond": {
      "hasParents": true,
      "inIndonesia": true
    },
    "stats": {
      "empati": 3,
      "disiplin": 3
    },
    "cash": 15000,
    "cashCat": "Pemberian Keluarga",
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "ank_13",
    "group": "anak",
    "theme": "tetangga",
    "title": "Rantai Sepeda Lepas di Jalan",
    "text": "Saat gowes keliling komplek, rantai sepedaku lepas sampai tanganku belepotan oli sebelum dibantu tukang tambal ban.",
    "tone": "warn",
    "cond": {
      "hasBike": true
    },
    "stats": {
      "stres": 3,
      "keterampilan": 3
    }
  },
  {
    "id": "ank_14",
    "group": "anak",
    "theme": "sekolah",
    "title": "Study Tour ke Museum Daerah",
    "text": "Sekolah mengadakan karyawisata naik bus ke museum dan kebun binatang; aku mencatat banyak hal unik bersama teman sebangku.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kecerdasan": 4,
      "kebahagiaan": 7
    }
  },
  {
    "id": "ank_15",
    "group": "anak",
    "theme": "pertemanan",
    "title": "Salah Paham Rebutan Giliran Main",
    "text": "Aku sempat diam-diaman sehari dengan teman akrab karena berebut giliran main, lalu baikan lagi esoknya.",
    "tone": "normal",
    "cond": {
      "hasFriend": true
    },
    "stats": {
      "empati": 2
    },
    "relGroup": "friends",
    "relDelta": -2
  },
  {
    "id": "ank_16",
    "group": "anak",
    "theme": "kesehatan",
    "title": "Sakit Gigi Gara-Gara Es & Cokelat",
    "text": "Gigi gerahamku mendadak nyut-nyutan malam hari sampai harus diperiksa ke dokter gigi puskesmas.",
    "tone": "warn",
    "stats": {
      "kesehatan": -4,
      "kebahagiaan": -4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ank_17",
    "group": "anak",
    "theme": "tetangga",
    "title": "Kerja Bakti Bersih-Bersih Gang",
    "text": "Minggu pagi aku ikut membagikan air mineral gelas untuk bapak-bapak yang sedang kerja bakti membersihkan selokan RT.",
    "tone": "good",
    "stats": {
      "repKampung": 5,
      "empati": 3,
      "kebahagiaan": 4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ank_18",
    "group": "anak",
    "theme": "keuangan",
    "title": "THR Lebaran dari Kakek-Nenek",
    "text": "Saat sungkem hari raya, keluarga besar memberiku amplop THR yang lumayan tebal untuk ditabung.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7
    },
    "cash": 120000,
    "cashCat": "Pemberian Keluarga",
    "cond": {
      "inIndonesia": true,
      "religion": "Islam"
    }
  },
  {
    "id": "ank_19",
    "group": "anak",
    "theme": "sekolah",
    "title": "Banjir Pujian Saat Membaca Puisi",
    "text": "Di depan kelas aku membacakan puisi bertema pahlawan dengan lantang sampai wali kelas memberi tepuk tangan paling keras.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kecerdasan": 3,
      "repSekolah": 5,
      "kebahagiaan": 5
    }
  },
  {
    "id": "ank_20",
    "group": "anak",
    "theme": "keluarga",
    "title": "Belajar Masak Telur Dadar Pertama",
    "text": "Dengan pengawasan di dapur, aku berhasil menggoreng telur dadar sendiri tanpa gosong untuk makan malam.",
    "tone": "good",
    "stats": {
      "kreativitas": 3,
      "disiplin": 3,
      "kebahagiaan": 4
    }
  },
  {
    "id": "ank_21",
    "group": "anak",
    "theme": "pertemanan",
    "title": "Mabar Rental PS / Warnet Sepulang Sekolah",
    "text": "Aku dan teman sekelas patungan menyewa satu jam main bareng sambil bersorak heboh.",
    "tone": "good",
    "cond": {
      "minYear": 1996,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": 6,
      "stres": -4
    },
    "relGroup": "friends",
    "relDelta": 4
  },
  {
    "id": "ank_22",
    "group": "anak",
    "theme": "tetangga",
    "title": "Bola Pecahkan Pot Bunga Tetangga",
    "text": "Tendangan bolaku melenceng mengenai pot bunga teras tetangga; aku langsung meminta maaf dan membantu menyapunya.",
    "tone": "warn",
    "stats": {
      "integritas": 4,
      "repKampung": -2,
      "stres": 3
    }
  },
  {
    "id": "ank_23",
    "group": "anak",
    "theme": "kesehatan",
    "title": "Imunisasi BIAS di Sekolah",
    "text": "Tim puskesmas datang ke sekolah; meski sempat tegang di antrean, suntikannya ternyata cepat selesai.",
    "tone": "normal",
    "cond": {
      "inSchool": true,
      "inIndonesia": true
    },
    "stats": {
      "kesehatan": 5,
      "stres": 2
    }
  },
  {
    "id": "ank_24",
    "group": "anak",
    "theme": "keluarga",
    "title": "Malam Minggu Makan Bakso Sekeluarga",
    "text": "Sepulang gerimis, keluarga makan bakso urat hangat di warung langganan dekat alun-alun.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 6,
      "stres": -4
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "ank_25",
    "group": "anak",
    "theme": "sekolah",
    "title": "Kapur / Spidol Habis Saat Maju ke Papan",
    "text": "Aku diminta mengerjakan soal di papan tulis; meski sempat gugup, jawabanku benar semua.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kecerdasan": 3,
      "kebahagiaan": 3
    }
  },
  {
    "id": "ank_26",
    "group": "anak",
    "theme": "pertemanan",
    "title": "Tukar-Tukar Komik & Kartu Koleksi",
    "text": "Aku bertukar bacaan komik petualangan dengan teman sebangku sepanjang pekan istirahat.",
    "tone": "good",
    "cond": {
      "hasFriend": true
    },
    "stats": {
      "kebahagiaan": 5,
      "kreativitas": 2
    },
    "relGroup": "friends",
    "relDelta": 3
  },
  {
    "id": "ank_27",
    "group": "anak",
    "theme": "tetangga",
    "title": "Pawai Obor Menyambut Hari Besar",
    "text": "Malam hari aku ikut rombongan pawai obor keliling kampung sambil menyanyikan shalawat dan lagu gembira.",
    "tone": "good",
    "stats": {
      "keimanan": 4,
      "kebahagiaan": 5,
      "repKampung": 3
    },
    "cond": {
      "inIndonesia": true,
      "religion": "Islam"
    }
  },
  {
    "id": "ank_28",
    "group": "anak",
    "theme": "keuangan",
    "title": "Jualan Es Lilin / Gambar Buatan Sendiri",
    "text": "Iseng menitipkan gambar dan jajanan kecil ke teman gang ternyata laku dan memberiku uang tabungan tambahan.",
    "tone": "good",
    "stats": {
      "kreativitas": 4,
      "disiplin": 3
    },
    "cash": 45000,
    "cashCat": "Lainnya"
  },
  {
    "id": "ank_29",
    "group": "anak",
    "theme": "kesehatan",
    "title": "Keracunan Jajanan Saus Sembarangan",
    "text": "Jajan sembarangan di luar gerbang sekolah membuat perutku mulas seharian hingga kapok jajan sembarangan.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5,
      "kebahagiaan": -3
    }
  },
  {
    "id": "ank_30",
    "group": "anak",
    "theme": "keluarga",
    "title": "Bantu Saudara Belajar Membaca",
    "text": "Sore hari aku menemani {saudara} mengulang bacaan dan berhitung di teras rumah.",
    "tone": "good",
    "cond": {
      "hasSibling": true
    },
    "stats": {
      "empati": 4,
      "kecerdasan": 2
    },
    "relGroup": "siblings",
    "relDelta": 5
  },
  {
    "id": "rmj_01",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Motor Mogok Saat Hujan Deras",
    "text": "Di tengah hujan deras pulang sore, motorku mendadak brebet dan mati di pinggir jalan hingga harus kutuntun ke bengkel terdekat.",
    "tone": "warn",
    "cond": {
      "hasMotor": true
    },
    "stats": {
      "stres": 6,
      "kesehatan": -2
    },
    "cash": -65000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "rmj_02",
    "group": "remaja",
    "theme": "sekolah",
    "title": "Classmeeting Antar Kelas",
    "text": "Pekan classmeeting pasca-ujian berlangsung meriah; kelasku bersorak mendukung tim futsal dan lomba poster.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kebahagiaan": 6,
      "stres": -5,
      "repSekolah": 3
    }
  },
  {
    "id": "rmj_03",
    "group": "remaja",
    "theme": "pertemanan",
    "title": "Nongkrong di Angkringan Sepulang Les",
    "text": "Aku dan teman-teman duduk lesehan di angkringan sambil membahas rencana masa depan dan tertawa sampai malam.",
    "tone": "good",
    "cond": {
      "hasFriend": true,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": 6,
      "stres": -5
    },
    "relGroup": "friends",
    "relDelta": 5
  },
  {
    "id": "rmj_04",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Jadi Panitia Lomba 17 Agustus Karang Taruna",
    "text": "Aku dipercaya jadi seksi acara lomba 17-an di RT; capek keliling mencari sponsor, tapi acaranya sukses besar.",
    "tone": "good",
    "stats": {
      "disiplin": 4,
      "repKampung": 6,
      "kebahagiaan": 5
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "rmj_05",
    "group": "remaja",
    "theme": "kesehatan",
    "title": "Begadang Nugas Bikin Masuk Angin",
    "text": "Mengerjakan tugas kelompok sampai dini hari membuat badanku meriang dan kepala berat keesokan harinya.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5,
      "stres": 5
    }
  },
  {
    "id": "rmj_06",
    "group": "remaja",
    "theme": "sekolah",
    "title": "Tugas Kelompok Cuma Dikerjakan Berdua",
    "text": "Anggota kelompok lain sulit dihubungi menjelang tenggat; aku terpaksa merapikan presentasi sampai larut malam.",
    "tone": "warn",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "stres": 6,
      "kecerdasan": 3,
      "disiplin": 3
    }
  },
  {
    "id": "rmj_07",
    "group": "remaja",
    "theme": "keuangan",
    "title": "Uang Saku Menipis di Akhir Bulan",
    "text": "Pengeluaran jajan dan fotokopi tugas yang tidak tercatat membuat dompetku kosong melompong sebelum akhir bulan.",
    "tone": "warn",
    "cond": {
      "minCash": 40000
    },
    "stats": {
      "stres": 4
    },
    "cash": -35000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "rmj_08",
    "group": "remaja",
    "theme": "keluarga",
    "title": "Beda Pendapat Soal Jam Pulang Malam",
    "text": "Pulang terlalu malam sehabis acara sekolah memicu teguran panjang dari {ibu} di ruang tamu.",
    "tone": "warn",
    "cond": {
      "hasParents": true,
      "livingWithParents": true
    },
    "stats": {
      "stres": 4,
      "kebahagiaan": -3
    },
    "relGroup": "parents",
    "relDelta": -4
  },
  {
    "id": "rmj_09",
    "group": "remaja",
    "theme": "pertemanan",
    "title": "Buka Puasa Bersama / Reuni SMP",
    "text": "Kumpul reuni kecil dengan teman lama di warung makan penuh nostalgia dan foto bersama.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "stres": -4
    },
    "relGroup": "friends",
    "relDelta": 4
  },
  {
    "id": "rmj_10",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Rumah Kebanjiran Kiriman Malam Hari",
    "text": "Air selokan meluap deras saat hujan lebat; aku dan warga gang bergotong royong membersihkan sampah penyumbat gorong-gorong.",
    "tone": "warn",
    "stats": {
      "stres": 5,
      "repKampung": 5,
      "kesehatan": -2
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "rmj_11",
    "group": "remaja",
    "theme": "kesehatan",
    "title": "Jerawat Pubertas Bikin Kurang Pede",
    "text": "Jerawat membandel di dahi sempat membuatku canggung saat foto kelas sebelum rutin mencuci muka.",
    "tone": "normal",
    "stats": {
      "penampilan": -3,
      "stres": 2
    }
  },
  {
    "id": "rmj_12",
    "group": "remaja",
    "theme": "sekolah",
    "title": "Kena Razia Kerapian Rambut & Atribut",
    "text": "Di gerbang sekolah pagi ini ada razia mendadak; syukurlah seragamku cukup rapi meski sempat tegang.",
    "tone": "normal",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "disiplin": 3
    }
  },
  {
    "id": "rmj_13",
    "group": "remaja",
    "theme": "keuangan",
    "title": "Dapat Honor Desain Poster / Tugas",
    "text": "Bantuan kecil membuatkan desain selebaran acara tetangga ternyata diapresiasi dengan amplop terima kasih.",
    "tone": "good",
    "cond": {
      "minYear": 2005
    },
    "stats": {
      "kreativitas": 4,
      "kebahagiaan": 5
    },
    "cash": 150000,
    "cashCat": "Lainnya"
  },
  {
    "id": "rmj_14",
    "group": "remaja",
    "theme": "kerja",
    "title": "Shift Ramai Saat Paruh Waktu",
    "text": "Pelanggan membeludak saat akhir pekan di tempat kerja paruh waktuku; lelah sekali, tapi dapat uang tip lumayan.",
    "tone": "good",
    "cond": {
      "hasPartTime": true
    },
    "stats": {
      "disiplin": 4,
      "stres": 4
    },
    "cash": 120000,
    "cashCat": "Gaji"
  },
  {
    "id": "rmj_15",
    "group": "remaja",
    "theme": "keluarga",
    "title": "Diminta Antar Orang Tua ke Puskesmas",
    "text": "Aku meluangkan waktu menemani {ibu} antre periksa rutin dan menebus obat di apotek.",
    "tone": "good",
    "cond": {
      "hasParents": true,
      "inIndonesia": true
    },
    "stats": {
      "empati": 5,
      "repKeluarga": 5
    },
    "relGroup": "parents",
    "relDelta": 5
  },
  {
    "id": "rmj_16",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Ban Motor Bocor di Jalan Sepi",
    "text": "Paku di jalan raya membuat ban belakang motorku kempis tepat saat hari mulai gelap; untung ada bengkel tambal ban buka.",
    "tone": "warn",
    "cond": {
      "hasMotor": true
    },
    "stats": {
      "stres": 5
    },
    "cash": -30000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "rmj_17",
    "group": "remaja",
    "theme": "sekolah",
    "title": "Presentasi Kelas Berjalan Lancar",
    "text": "Paparan kelompok yang kubawakan dipuji guru karena runtut dan mudah dipahami seluruh kelas.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kecerdasan": 4,
      "repSekolah": 5,
      "kebahagiaan": 5
    }
  },
  {
    "id": "rmj_18",
    "group": "remaja",
    "theme": "pertemanan",
    "title": "Teman Curhat Masalah Keluarga",
    "text": "Seorang teman duduk lama bersamaku di bangku taman bercerita soal bebannya; aku mendengarkan tanpa menghakimi.",
    "tone": "good",
    "cond": {
      "hasFriend": true
    },
    "stats": {
      "empati": 5
    },
    "relGroup": "friends",
    "relDelta": 6
  },
  {
    "id": "rmj_19",
    "group": "remaja",
    "theme": "asmara",
    "title": "Cemburu Kecil dengan Pasangan",
    "text": "Salah paham soal balasan pesan yang telat sempat bikin suasana dingin sebelum akhirnya kami bicara baik-baik.",
    "tone": "normal",
    "cond": {
      "hasPartner": true,
      "minAge": 18
    },
    "stats": {
      "stres": 3
    },
    "relGroup": "partner",
    "relDelta": 2
  },
  {
    "id": "rmj_20",
    "group": "remaja",
    "theme": "asmara",
    "title": "Jalan Sore Berdua di Alun-Alun",
    "text": "Menikmati gorengan hangat dan semilir angin sore bersama {partner} membuat minggu yang padat terasa ringan.",
    "tone": "good",
    "cond": {
      "hasPartner": true,
      "minAge": 18
    },
    "stats": {
      "kebahagiaan": 7,
      "stres": -5
    },
    "relGroup": "partner",
    "relDelta": 6
  },
  {
    "id": "rmj_21",
    "group": "remaja",
    "theme": "kesehatan",
    "title": "Cedera Ringan Saat Main Olahraga",
    "text": "Salah mendarat saat main futsal/basket di lapangan sekolah membuat pergelangan kakiku terkilir dan harus dikompres es.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5,
      "atletisme": 2
    }
  },
  {
    "id": "rmj_22",
    "group": "remaja",
    "theme": "keuangan",
    "title": "Menabung Koin & Uang Sisa Jajan",
    "text": "Disiplin menyisihkan sisa uang jajan setahun ini membuat isi celenganku bertambah cukup terasa.",
    "tone": "good",
    "stats": {
      "disiplin": 4,
      "kebahagiaan": 4
    },
    "cash": 180000,
    "cashCat": "Lainnya"
  },
  {
    "id": "rmj_23",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Listrik Padam Saat Malam Ujian",
    "text": "Lampu padam dua jam ketika aku sedang membaca rangkuman materi; terpaksa belajar memakai lampu darurat.",
    "tone": "warn",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "stres": 4,
      "disiplin": 3
    }
  },
  {
    "id": "rmj_24",
    "group": "remaja",
    "theme": "keluarga",
    "title": "Bantu Masak Persiapan Lebaran / Hajatan",
    "text": "Rumah sibuk menyiapkan ketupat dan opor; aku kebagian mengaduk rendang dan menata kue di stoples.",
    "tone": "good",
    "cond": {
      "hasParents": true,
      "inIndonesia": true,
      "religion": "Islam"
    },
    "stats": {
      "kebahagiaan": 5,
      "repKeluarga": 4
    },
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "rmj_25",
    "group": "remaja",
    "theme": "pertemanan",
    "title": "Konvoi Bersepeda Pagi Minggu",
    "text": "Aku dan kawan-kawan gowes pagi menuju pasar sarapan bubur ayam bersama.",
    "tone": "good",
    "cond": {
      "hasBike": true
    },
    "stats": {
      "kesehatan": 4,
      "atletisme": 4,
      "kebahagiaan": 5
    }
  },
  {
    "id": "rmj_26",
    "group": "remaja",
    "theme": "sekolah",
    "title": "Ekskul Tampil di Acara Sekolah",
    "text": "Tampil di panggung pentas seni sekolah membuat rasa percaya diriku meningkat drastis.",
    "tone": "good",
    "cond": {
      "inSchool": true
    },
    "stats": {
      "kebahagiaan": 6,
      "kreativitas": 4,
      "repSekolah": 4
    }
  },
  {
    "id": "rmj_27",
    "group": "remaja",
    "theme": "tetangga",
    "title": "Ikut Ronda Malam Muda-Mudi RT",
    "text": "Malam Minggu aku ikut nimbrung di pos ronda bareng pemuda RT sambil minum wedang jahe dan main catur.",
    "tone": "good",
    "stats": {
      "repKampung": 4,
      "kebahagiaan": 4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "rmj_28",
    "group": "remaja",
    "theme": "kesehatan",
    "title": "Pola Tidur Membaik Setelah Rutin Jogging",
    "text": "Mengurangi begadang dan rajin lari pagi membuat tubuhku jauh lebih bugar di pagi hari.",
    "tone": "good",
    "stats": {
      "kesehatan": 5,
      "stres": -4,
      "atletisme": 3
    }
  },
  {
    "id": "rmj_29",
    "group": "remaja",
    "theme": "keuangan",
    "title": "HP / Buku Rusak Perlu Servis",
    "text": "Barang sekolah/gawai harianku mendadak bermasalah hingga terpaksa menyisihkan uang tabungan untuk perbaikan.",
    "tone": "warn",
    "cond": {
      "minCash": 120000
    },
    "stats": {
      "stres": 4
    },
    "cash": -100000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "rmj_30",
    "group": "remaja",
    "theme": "keluarga",
    "title": "Ngobrol Serius Soal Masa Depan",
    "text": "Malam yang tenang, {ayah} bercerita panjang tentang jatuh bangun hidupnya dulu sebagai bekal bagiku.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kecerdasan": 3,
      "empati": 4
    },
    "relGroup": "parents",
    "relDelta": 5
  },
  {
    "id": "dm_01",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Musim Undangan Kondangan Bertubi-Tubi",
    "text": "Dalam satu bulan saja datang empat undangan pernikahan teman sekolah dan tetangga; amplop kondangan langsung menguras dompet.",
    "tone": "warn",
    "cond": {
      "minCash": 300000,
      "inIndonesia": true
    },
    "stats": {
      "stres": 4,
      "repKampung": 4
    },
    "cash": -250000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dm_02",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Motor Mogok Saat Hujan Deras",
    "text": "Busi motorku kemasukan air saat menerobos genangan hujan deras pulang malam; terpaksa mendorong sampai bengkel.",
    "tone": "warn",
    "cond": {
      "hasMotor": true
    },
    "stats": {
      "stres": 7,
      "kesehatan": -2
    },
    "cash": -120000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "dm_03",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Lembur Mendadak Jelang Tenggat",
    "text": "Proyek mendadak direvisi klien sehari sebelum presentasi; aku lembur hingga larut tapi hasilnya dipuji atasan.",
    "tone": "good",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "stres": 6,
      "repSekolah": 5,
      "disiplin": 4
    },
    "cash": 350000,
    "cashCat": "Gaji"
  },
  {
    "id": "dm_04",
    "group": "dewasa_muda",
    "theme": "sekolah",
    "title": "Begadang Revisi Skripsi / Tugas Kuliah",
    "text": "Catatan revisi dari dosen pembimbing cukup banyak, namun setelah dikebut seminggu akhirnya disetujui lanjut.",
    "tone": "good",
    "cond": {
      "inCollege": true
    },
    "stats": {
      "kecerdasan": 4,
      "stres": 6,
      "disiplin": 4
    }
  },
  {
    "id": "dm_05",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Harga Kos / Kebutuhan Pokok Naik",
    "text": "Tarif kebutuhan harian dan ongkos naik bersamaan di awal tahun sehingga aku harus menata ulang anggaran.",
    "tone": "warn",
    "cond": {
      "minCash": 500000,
      "inIndonesia": true
    },
    "stats": {
      "stres": 5,
      "disiplin": 3
    },
    "cash": -300000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dm_06",
    "group": "dewasa_muda",
    "theme": "keluarga",
    "title": "Giliran Kirim Paket Lebaran ke Rumah",
    "text": "Aku mengirimkan parsel kue dan sedikit uang saku ke rumah {ibu}; wajah mereka berseri saat video call.",
    "tone": "good",
    "cond": {
      "hasParents": true,
      "minCash": 400000,
      "inIndonesia": true,
      "religion": "Islam"
    },
    "stats": {
      "kebahagiaan": 7,
      "repKeluarga": 6
    },
    "cash": -300000,
    "cashCat": "Lainnya",
    "relGroup": "parents",
    "relDelta": 6
  },
  {
    "id": "dm_07",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Rumah / Kos Kebanjiran Hujan Semalaman",
    "text": "Drainase jalan meluap saat hujan lebat; lantai kamar sempat tergenang dan memaksaku bersih-bersih sejak subuh.",
    "tone": "warn",
    "stats": {
      "stres": 6,
      "kesehatan": -3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_08",
    "group": "dewasa_muda",
    "theme": "pertemanan",
    "title": "Reuni Kecil Teman SMA di Kedai Kopi",
    "text": "Lama tak bersua, kami bertukar cerita soal pekerjaan dan merantau sampai kedai hampir tutup.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "stres": -5
    },
    "relGroup": "friends",
    "relDelta": 5
  },
  {
    "id": "dm_09",
    "group": "dewasa_muda",
    "theme": "asmara",
    "title": "Kencan Sederhana di Pasar Malam",
    "text": "Menghabiskan malam minggu makan martabak dan berjalan santai bersama {partner} menghangatkan hubungan kami.",
    "tone": "good",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "kebahagiaan": 7,
      "stres": -5
    },
    "relGroup": "partner",
    "relDelta": 6
  },
  {
    "id": "dm_10",
    "group": "dewasa_muda",
    "theme": "asmara",
    "title": "Beda Pendapat Soal Rencana Masa Depan",
    "text": "Obrolan serius dengan {partner} soal keuangan dan target jangka panjang sempat memanas sebelum sama-sama mendinginkan kepala.",
    "tone": "warn",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "stres": 6
    },
    "relGroup": "partner",
    "relDelta": -4
  },
  {
    "id": "dm_11",
    "group": "dewasa_muda",
    "theme": "kesehatan",
    "title": "Asam Lambung Kambuh Telat Makan",
    "text": "Terlalu sibuk mengejar aktivitas sampai lupa makan siang membuat maag-ku kambuh perih di malam hari.",
    "tone": "warn",
    "stats": {
      "kesehatan": -6,
      "stres": 4
    },
    "addIllness": "Maag / GERD"
  },
  {
    "id": "dm_12",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Dapat Proyek Sampingan Mendadak",
    "text": "Kenalan lama menawarkan pekerjaan lepas akhir pekan yang bayarannya langsung cair tunai.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 5,
      "stres": 3
    },
    "cash": 900000,
    "cashCat": "Gaji"
  },
  {
    "id": "dm_13",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Traktiran Ulang Tahun Rekan Kantor",
    "text": "Suasana ruang kerja jadi hangat saat makan siang tumpeng bersama merayakan ulang tahun rekan satu tim.",
    "tone": "good",
    "cond": {
      "hasJob": true,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": 5,
      "stres": -4,
      "repSekolah": 3
    }
  },
  {
    "id": "dm_14",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Giliran Arisan RT / Pemuda",
    "text": "Namaku keluar saat kocokan arisan lingkungan bulan ini; lumayan untuk tambahan dana cadangan dan ramah-tamah warga.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 5,
      "repKampung": 4
    },
    "cash": 400000,
    "cashCat": "Lainnya",
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_15",
    "group": "dewasa_muda",
    "theme": "kesehatan",
    "title": "Ikut Lari 5K Akhir Pekan",
    "text": "Menyelesaikan lari pagi 5 kilometer bersama komunitas kota membuat badanku jauh lebih bugar dan penuh energi.",
    "tone": "good",
    "stats": {
      "kesehatan": 6,
      "atletisme": 4,
      "stres": -5
    }
  },
  {
    "id": "dm_16",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Macet Parah & Telat Masuk Kantor",
    "text": "Hujan pagi membuat jalan utama macet total sehingga aku tiba terlambat dan mendapat lirikan tajam atasan.",
    "tone": "warn",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "stres": 6,
      "repSekolah": -3
    }
  },
  {
    "id": "dm_17",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Salah Transfer / Belanja Impulsif Diskon",
    "text": "Tergiur promo tanggal kembar, aku menghabiskan lebih banyak uang dari rencana untuk barang yang jarang terpakai.",
    "tone": "warn",
    "cond": {
      "minCash": 450000,
      "minYear": 2016
    },
    "stats": {
      "kebahagiaan": -2,
      "disiplin": -3
    },
    "cash": -350000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dm_18",
    "group": "dewasa_muda",
    "theme": "keluarga",
    "title": "Kumpul Keluarga Besar & Pertanyaan Kapan Nikah",
    "text": "Di meja makan acara keluarga, pertanyaan soal jodoh dan karier kembali terlontar; aku menanggapinya dengan senyum tenang.",
    "tone": "normal",
    "cond": {
      "unmarried": true
    },
    "stats": {
      "stres": 4,
      "repKeluarga": 2
    }
  },
  {
    "id": "dm_19",
    "group": "dewasa_muda",
    "theme": "pertemanan",
    "title": "Bantu Teman Pindahan Kos",
    "text": "Seharian mengangkat lemari dan dus buku membantu teman pindah kos; pegal semua, tapi dibalas traktiran soto.",
    "tone": "good",
    "cond": {
      "hasFriend": true,
      "inIndonesia": true
    },
    "stats": {
      "empati": 4,
      "kebahagiaan": 4
    },
    "relGroup": "friends",
    "relDelta": 6
  },
  {
    "id": "dm_20",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Gotong Royong Pengecatan Gapura 17-an",
    "text": "Malam menjelang 17 Agustus aku ikut mengecat gapura dan memasang umbul-umbul bersama warga setempat.",
    "tone": "good",
    "stats": {
      "repKampung": 6,
      "kebahagiaan": 4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_21",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Cashback & Dividen Kecil Investasi",
    "text": "Disiplin menyisihkan dana perlahan mulai membuahkan hasil tambahan di luar penghasilan utama.",
    "tone": "good",
    "cond": {
      "minCash": 1000000
    },
    "stats": {
      "kebahagiaan": 5,
      "disiplin": 3
    },
    "cash": 300000,
    "cashCat": "Lainnya"
  },
  {
    "id": "dm_22",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Pelatihan Singkat Meningkatkan Skill",
    "text": "Seminar dan lokakarya kerja yang kuikuti membuka banyak wawasan baru yang langsung berguna di lapangan.",
    "tone": "good",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "kecerdasan": 4,
      "repSekolah": 4
    }
  },
  {
    "id": "dm_23",
    "group": "dewasa_muda",
    "theme": "kesehatan",
    "title": "Demam Berdarah di Lingkungan Sekitar",
    "text": "Beberapa warga gang terkena DBD; aku ikut kerja bakti fogging dan rutin menguras bak mandi agar tetap sehat.",
    "tone": "normal",
    "stats": {
      "kesehatan": 3,
      "repKampung": 3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_24",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Mobil Terjebak Macet Mudik Panjang",
    "text": "Perjalanan antar kota dengan mobil memakan waktu dua kali lipat dari biasanya; melelahkan, tapi sampai dengan selamat.",
    "tone": "warn",
    "cond": {
      "hasCar": true,
      "inIndonesia": true
    },
    "stats": {
      "stres": 6,
      "kebahagiaan": -2
    },
    "cash": -250000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "dm_25",
    "group": "dewasa_muda",
    "theme": "keluarga",
    "title": "Saudara Curhat Soal Pekerjaan",
    "text": "Aku meluangkan sore untuk membantu {saudara} merapikan CV dan berlatih wawancara kerja.",
    "tone": "good",
    "cond": {
      "hasSibling": true
    },
    "stats": {
      "empati": 4,
      "repKeluarga": 4
    },
    "relGroup": "siblings",
    "relDelta": 6
  },
  {
    "id": "dm_26",
    "group": "dewasa_muda",
    "theme": "asmara",
    "title": "Masak Makan Malam Bersama Pasangan",
    "text": "Mencoba resep masakan rumahan baru bersama {partner} di dapur berujung tawa dan suasana sangat hangat.",
    "tone": "good",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "kebahagiaan": 7,
      "stres": -4
    },
    "relGroup": "partner",
    "relDelta": 5
  },
  {
    "id": "dm_27",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Pesanan Usaha Naik Saat Musim Ramai",
    "text": "Menjelang hari raya, pelanggan usahaku meningkat tajam sehingga kas operasional bertambah lumayan.",
    "tone": "good",
    "cond": {
      "hasBusiness": true
    },
    "stats": {
      "kebahagiaan": 7,
      "stres": 4
    },
    "cash": 1500000,
    "cashCat": "Gaji"
  },
  {
    "id": "dm_28",
    "group": "dewasa_muda",
    "theme": "tetangga",
    "title": "Tetangga Berbagi Makanan Hajatan",
    "text": "Sore hari tetangga mengantarkan besek nasi berkat syukuran; suasana lingkungan terasa begitu guyub.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 4,
      "repKampung": 2
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_29",
    "group": "dewasa_muda",
    "theme": "kesehatan",
    "title": "Kurang Tidur Bikin Flu Berkepanjangan",
    "text": "Aktivitas padat tanpa cukup istirahat membuatku terserang flu berat beberapa hari.",
    "tone": "warn",
    "stats": {
      "kesehatan": -6,
      "stres": 4
    }
  },
  {
    "id": "dm_30",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Menang Doorprize Acara Komunitas",
    "text": "Nomor undianku dipanggil di acara komunitas akhir pekan dan aku membawa pulang hadiah uang pembinaan.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6
    },
    "cash": 500000,
    "cashCat": "Hadiah Lomba"
  },
  {
    "id": "dws_01",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Giliran Tuan Rumah Arisan RT",
    "text": "Bulan ini rumahku mendapat giliran jadi tuan rumah arisan RT; repot menyiapkan suguhan, tapi silaturahmi warga makin erat.",
    "tone": "good",
    "stats": {
      "repKampung": 7,
      "kebahagiaan": 4,
      "stres": 3
    },
    "cash": -250000,
    "cashCat": "Gaya Hidup",
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dws_02",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Musim Undangan Kondangan Kerabat",
    "text": "Lima undangan hajatan keluarga dan kolega datang beruntun di bulan yang sama; pengeluaran sumbangan terasa cukup besar.",
    "tone": "warn",
    "cond": {
      "minCash": 600000,
      "inIndonesia": true
    },
    "stats": {
      "stres": 4,
      "repKampung": 4
    },
    "cash": -500000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dws_03",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Rumah Kebanjiran & Atap Bocor",
    "text": "Hujan angin kencang membuat talang air meluap dan genteng bocor sehingga terpaksa memanggil tukang darurat.",
    "tone": "warn",
    "cond": {
      "hasProperty": true
    },
    "stats": {
      "stres": 7
    },
    "cash": -950000,
    "cashCat": "Properti dan KPR"
  },
  {
    "id": "dws_04",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Motor Mogok Saat Hujan di Jalan Pulang",
    "text": "Motorku mendadak mogok di tengah hujan deras sepulang beraktivitas; harus masuk bengkel untuk servis kelistrikan.",
    "tone": "warn",
    "cond": {
      "hasMotor": true
    },
    "stats": {
      "stres": 6
    },
    "cash": -180000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "dws_05",
    "group": "dewasa",
    "theme": "kerja",
    "title": "Bonus Kinerja Tahunan Kantor",
    "text": "Target tahunan divisiku tercapai gemilang sehingga perusahaan membagikan bonus kinerja tambahan.",
    "tone": "good",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "kebahagiaan": 8,
      "stres": -4,
      "repSekolah": 6
    },
    "cash": 2500000,
    "cashCat": "Gaji"
  },
  {
    "id": "dws_06",
    "group": "dewasa",
    "theme": "kerja",
    "title": "Pergantian Pimpinan & Restrukturisasi",
    "text": "Struktur kerja kantor berubah cukup drastis; aku harus cepat beradaptasi dengan target baru yang lebih ketat.",
    "tone": "warn",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "stres": 7,
      "disiplin": 3
    }
  },
  {
    "id": "dws_07",
    "group": "dewasa",
    "theme": "keluarga",
    "title": "Menemani Anak Belajar & Ambil Rapor",
    "text": "Aku meluangkan waktu mendampingi anakku belajar di meja makan dan berdiskusi hangat soal cita-citanya.",
    "tone": "good",
    "cond": {
      "hasChildren": true
    },
    "stats": {
      "kebahagiaan": 8,
      "repKeluarga": 6
    },
    "relGroup": "children",
    "relDelta": 6
  },
  {
    "id": "dws_08",
    "group": "dewasa",
    "theme": "keluarga",
    "title": "Liburan Keluarga ke Tempat Wisata Alam",
    "text": "Akhir pekan kami menyempatkan rekreasi bersama keluarga menikmati udara sejuk pegunungan.",
    "tone": "good",
    "cond": {
      "minCash": 800000
    },
    "stats": {
      "kebahagiaan": 9,
      "stres": -8
    },
    "cash": -600000,
    "cashCat": "Gaya Hidup",
    "relGroup": "parents",
    "relDelta": 4
  },
  {
    "id": "dws_09",
    "group": "dewasa",
    "theme": "kesehatan",
    "title": "Cek Kolesterol & Gula Darah Rutin",
    "text": "Hasil pemeriksaan kesehatan mengingatkan agar aku mulai mengurangi gorengan dan memperbanyak jalan pagi.",
    "tone": "normal",
    "stats": {
      "kesehatan": 3,
      "disiplin": 3
    }
  },
  {
    "id": "dws_10",
    "group": "dewasa",
    "theme": "kesehatan",
    "title": "Pegal Punggung & Kelelahan Kerja",
    "text": "Duduk dan bekerja terlalu lama tanpa peregangan membuat pinggangku nyeri hingga butuh terapi pijat.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5,
      "stres": 4
    }
  },
  {
    "id": "dws_11",
    "group": "dewasa",
    "theme": "keuangan",
    "title": "Servis Berkala Mobil Keluarga",
    "text": "Kilometer mobil sudah masuk jadwal ganti oli, kampas rem, dan cek kaki-kaki sebelum dipakai perjalanan jauh.",
    "tone": "normal",
    "cond": {
      "hasCar": true,
      "minCash": 1200000
    },
    "stats": {
      "stres": 2
    },
    "cash": -1000000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "dws_12",
    "group": "dewasa",
    "theme": "keuangan",
    "title": "Pengeluaran Tak Terduga Perabot Rumah",
    "text": "Mesin cuci/kulkas di rumah mendadak rusak bersamaan dan harus segera diperbaiki agar kegiatan harian tidak terganggu.",
    "tone": "warn",
    "cond": {
      "minCash": 900000
    },
    "stats": {
      "stres": 5
    },
    "cash": -750000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dws_13",
    "group": "dewasa",
    "theme": "asmara",
    "title": "Makan Malam Peringatan Bersama Pasangan",
    "text": "Di sela rutinitas padat, aku dan {partner} menyempatkan makan malam berdua mengenang perjalanan kami sejauh ini.",
    "tone": "good",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "kebahagiaan": 8,
      "stres": -6
    },
    "relGroup": "partner",
    "relDelta": 7
  },
  {
    "id": "dws_14",
    "group": "dewasa",
    "theme": "asmara",
    "title": "Perdebatan Pengelolaan Keuangan Rumah",
    "text": "Aku dan {partner} sempat bersitegang soal prioritas pengeluaran bulanan sebelum menyusun pos anggaran baru bersama.",
    "tone": "warn",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "stres": 6,
      "disiplin": 2
    },
    "relGroup": "partner",
    "relDelta": -4
  },
  {
    "id": "dws_15",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Dipercaya Jadi Bendahara / Panitia 17-an RT",
    "text": "Warga mempercayaiku mengelola anggaran dan lomba 17 Agustus komplek; acaranya meriah dan laporan keuangannya dipuji transparan.",
    "tone": "good",
    "stats": {
      "repKampung": 8,
      "integritas": 4,
      "kebahagiaan": 5
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dws_16",
    "group": "dewasa",
    "theme": "pertemanan",
    "title": "Reuni Akbar Alumni Sekolah",
    "text": "Bertemu puluhan sahabat lama setelah bertahun-tahun membawa tawa lepas sekaligus membuka relasi kerja baru.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "stres": -5,
      "repSekolah": 3
    },
    "relGroup": "friends",
    "relDelta": 5
  },
  {
    "id": "dws_17",
    "group": "dewasa",
    "theme": "keluarga",
    "title": "Menjenguk Orang Tua di Akhir Pekan",
    "text": "Aku meluangkan hari Minggu pulang membawa buah tangan untuk {ibu} dan {ayah}, lalu makan siang hangat bersama.",
    "tone": "good",
    "cond": {
      "hasParents": true
    },
    "stats": {
      "kebahagiaan": 6,
      "repKeluarga": 6
    },
    "relGroup": "parents",
    "relDelta": 6
  },
  {
    "id": "dws_18",
    "group": "dewasa",
    "theme": "kerja",
    "title": "Klien Usaha Membayar Tepat Waktu & Repeat Order",
    "text": "Pelayanan konsisten membuat pelanggan tetap kembali memesan dalam jumlah besar.",
    "tone": "good",
    "cond": {
      "hasBusiness": true
    },
    "stats": {
      "kebahagiaan": 7,
      "repSekolah": 4
    },
    "cash": 2800000,
    "cashCat": "Gaji"
  },
  {
    "id": "dws_19",
    "group": "dewasa",
    "theme": "keuangan",
    "title": "Dapat Bagian Arisan Keluarga",
    "text": "Kocokan arisan keluarga besar bulan ini jatuh padaku dan menambah cadangan kas rumah tangga.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6
    },
    "cash": 1200000,
    "cashCat": "Pemberian Keluarga",
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dws_20",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Kerja Bakti Perbaikan Jalan Gang",
    "text": "Minggu pagi warga bergotong royong menambal jalan berlubang dan memangkas dahan pohon sebelum musim hujan.",
    "tone": "good",
    "stats": {
      "repKampung": 6,
      "kesehatan": 2
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dws_21",
    "group": "dewasa",
    "theme": "kesehatan",
    "title": "Rutin Jalan Pagi Bersama Komunitas",
    "text": "Bergabung dengan kelompok jalan sehat subuh membuat stamina dan kualitas tidurku membaik signifikan.",
    "tone": "good",
    "stats": {
      "kesehatan": 6,
      "stres": -6,
      "kebahagiaan": 4
    }
  },
  {
    "id": "dws_22",
    "group": "dewasa",
    "theme": "pertemanan",
    "title": "Menjenguk Sahabat yang Dirawat",
    "text": "Aku meluangkan sore menjenguk teman dekat di rumah sakit sambil membawakan buah segar.",
    "tone": "good",
    "cond": {
      "hasFriend": true
    },
    "stats": {
      "empati": 5
    },
    "relGroup": "friends",
    "relDelta": 7
  },
  {
    "id": "dws_23",
    "group": "dewasa",
    "theme": "keluarga",
    "title": "Bantu Adik / Saudara Acara Lamaran",
    "text": "Aku ikut sibuk menjadi panitia keluarga dalam acara lamaran {saudara} hingga berjalan khidmat.",
    "tone": "good",
    "cond": {
      "hasSibling": true
    },
    "stats": {
      "kebahagiaan": 6,
      "repKeluarga": 6
    },
    "relGroup": "siblings",
    "relDelta": 6
  },
  {
    "id": "dws_24",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Parkir Sembarangan Picu Cekcok Warga",
    "text": "Perselisihan kecil soal parkir di depan gang sempat memanas; aku ikut menengahi agar warga kembali rukun.",
    "tone": "normal",
    "stats": {
      "repKampung": 4,
      "empati": 3
    }
  },
  {
    "id": "dws_25",
    "group": "dewasa",
    "theme": "keuangan",
    "title": "Tagihan Listrik & Air Membengkak",
    "text": "Pemakaian pendingin ruangan saat musim kemarau panjang membuat tagihan bulanan melonjak dari biasanya.",
    "tone": "warn",
    "cond": {
      "minCash": 500000
    },
    "stats": {
      "stres": 4
    },
    "cash": -400000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "dws_26",
    "group": "dewasa",
    "theme": "kerja",
    "title": "Jadi Mentor Karyawan Baru",
    "text": "Membimbing staf baru di kantor membuatku makin dihormati sekaligus menyegarkan ulang pemahamanku.",
    "tone": "good",
    "cond": {
      "hasJob": true
    },
    "stats": {
      "repSekolah": 6,
      "kecerdasan": 2,
      "kebahagiaan": 4
    }
  },
  {
    "id": "dws_27",
    "group": "dewasa",
    "theme": "kesehatan",
    "title": "Terserang Flu Berat Saat Musim Hujan",
    "text": "Daya tahan tubuh menurun karena jadwal padat membuatku harus istirahat total tiga hari.",
    "tone": "warn",
    "stats": {
      "kesehatan": -6,
      "stres": 4
    }
  },
  {
    "id": "dws_28",
    "group": "dewasa",
    "theme": "tetangga",
    "title": "Ikut Kegiatan Sosial & Keagamaan Lingkungan",
    "text": "Menghadiri kegiatan sosial dan santunan warga sekitar memberi ketenangan batin tersendiri.",
    "tone": "good",
    "stats": {
      "keimanan": 5,
      "repKampung": 5,
      "stres": -4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dws_29",
    "group": "dewasa",
    "theme": "keuangan",
    "title": "Menjual Barang Bekas Layak Pakai",
    "text": "Merapikan gudang rumah dan menjual barang lama yang masih bagus mendatangkan pemasukan tambahan tak terduga.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 4,
      "disiplin": 2
    },
    "cash": 650000,
    "cashCat": "Jual Aset"
  },
  {
    "id": "dws_30",
    "group": "dewasa",
    "theme": "keluarga",
    "title": "Bakar-Bakar Tahun Baru di Halaman",
    "text": "Malam pergantian tahun diisi membakar jagung dan ikan bersama keluarga di teras dengan penuh tawa.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "stres": -6,
      "repKeluarga": 4
    }
  },
  {
    "id": "lns_01",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Kunjungan Anak & Cucu di Akhir Pekan",
    "text": "Rumah mendadak riuh penuh tawa saat keluarga datang membawa buah tangan dan makan siang bersama di teras.",
    "tone": "good",
    "cond": {
      "hasChildren": true
    },
    "stats": {
      "kebahagiaan": 10,
      "stres": -8
    },
    "relGroup": "children",
    "relDelta": 7
  },
  {
    "id": "lns_02",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Senam Lansia di Balai RW",
    "text": "Pagi cerah aku ikut senam jantung sehat bersama para sesepuh RW lalu minum teh hangat bersama.",
    "tone": "good",
    "stats": {
      "kesehatan": 6,
      "kebahagiaan": 6,
      "repKampung": 4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_03",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Giliran Arisan & Silaturahmi Sesepuh RT",
    "text": "Pertemuan arisan bulanan di lingkungan berlangsung akrab penuh canda dan cerita tempo dulu.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 6,
      "repKampung": 5
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_04",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Musim Undangan Kondangan Anak Tetangga",
    "text": "Banyak anak-anak tetangga yang dulu kulihat masih kecil kini melangsungkan pernikahan; aku hadir memberi doa restu.",
    "tone": "normal",
    "cond": {
      "minCash": 300000,
      "inIndonesia": true
    },
    "stats": {
      "kebahagiaan": 4,
      "repKampung": 5
    },
    "cash": -250000,
    "cashCat": "Gaya Hidup"
  },
  {
    "id": "lns_05",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Nyeri Sendi Saat Udara Dingin",
    "text": "Musim hujan membuat lutut dan persendianku terasa ngilu sehingga harus banyak istirahat dan kompres hangat.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5,
      "stres": 3
    }
  },
  {
    "id": "lns_06",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Momen Sungkeman Hari Raya",
    "text": "Suasana haru menyelimuti ruang tamu saat anak dan kerabat muda bersimpuh memohon maaf di hari raya.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 9,
      "keimanan": 5,
      "stres": -6
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_07",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Diminta Jadi Sesepuh Acara 17 Agustus",
    "text": "Panitia kampung mengundangku memotong tumpeng pembukaan malam tirakatan 17 Agustus.",
    "tone": "good",
    "stats": {
      "repKampung": 8,
      "kebahagiaan": 7
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_08",
    "group": "lansia",
    "theme": "keuangan",
    "title": "Kiriman Uang Bulanan dari Anak",
    "text": "Anakku mentransfer uang tambahan dan berpesan agar aku tidak terlalu lelah serta membeli vitamin.",
    "tone": "good",
    "cond": {
      "hasChildren": true
    },
    "stats": {
      "kebahagiaan": 7,
      "stres": -5
    },
    "cash": 1200000,
    "cashCat": "Pemberian Keluarga",
    "relGroup": "children",
    "relDelta": 5
  },
  {
    "id": "lns_09",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Kontrol Rutin Puskesmas / Poliklinik Lansia",
    "text": "Tekanan darah dan kadar gulaku diperiksa dokter; hasil kontrol rutin menunjukkan kondisi cukup terkendali.",
    "tone": "good",
    "stats": {
      "kesehatan": 5,
      "stres": -3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_10",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Rumah Kebanjiran & Dibantu Pemuda RT",
    "text": "Saat hujan lebat membuat air masuk halaman, para pemuda RT sigap datang membantu memindahkan barang-barangku.",
    "tone": "normal",
    "stats": {
      "stres": 4,
      "repKampung": 4,
      "empati": 3
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_11",
    "group": "lansia",
    "theme": "asmara",
    "title": "Minum Teh Sore Berdua di Beranda",
    "text": "Duduk berdampingan dengan {partner} menikmati pisang goreng hangat dan semilir angin sore terasa begitu damai.",
    "tone": "good",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "kebahagiaan": 9,
      "stres": -7
    },
    "relGroup": "partner",
    "relDelta": 7
  },
  {
    "id": "lns_12",
    "group": "lansia",
    "theme": "pertemanan",
    "title": "Kumpul Nostalgia Teman Masa Muda",
    "text": "Beberapa sahabat seperjuangan datang berkunjung; kami tertawa mengenang cerita puluhan tahun silam.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 8,
      "stres": -6
    },
    "relGroup": "friends",
    "relDelta": 6
  },
  {
    "id": "lns_13",
    "group": "lansia",
    "theme": "keuangan",
    "title": "Biaya Obat & Vitamin Rutin",
    "text": "Menebus obat rutin dan suplemen kesehatan bulanan menjadi pos pengeluaran penting tahun ini.",
    "tone": "normal",
    "cond": {
      "minCash": 400000
    },
    "stats": {
      "kesehatan": 4
    },
    "cash": -300000,
    "cashCat": "Kesehatan"
  },
  {
    "id": "lns_14",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Panen Mangga / Tanaman Pekarangan",
    "text": "Pohon buah di halaman berbuah lebat; aku membagikannya dalam kantong-kantong kecil kepada tetangga sekitar.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "repKampung": 6,
      "empati": 3
    }
  },
  {
    "id": "lns_15",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Kelelahan Akibat Kurang Tidur",
    "text": "Susah tidur di malam hari sempat membuatku lemas keesokan paginya hingga harus tidur siang lebih lama.",
    "tone": "warn",
    "stats": {
      "kesehatan": -4,
      "stres": 3
    }
  },
  {
    "id": "lns_16",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Membuka Album Foto Lama Keluarga",
    "text": "Menata ulang album foto lama membangkitkan kenangan indah dari masa kecil hingga hari ini.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "stres": -5
    }
  },
  {
    "id": "lns_17",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Aktif di Kegiatan Ibadah Lingkungan",
    "text": "Rutin menghadiri kegiatan keagamaan bersama warga membuat hati terasa jauh lebih lapang dan tenteram.",
    "tone": "good",
    "stats": {
      "keimanan": 7,
      "stres": -6,
      "repKampung": 4
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "lns_18",
    "group": "lansia",
    "theme": "keuangan",
    "title": "Waspada Telepon Penipuan Mengaku Kerabat",
    "text": "Seseorang menelepon mengaku kerabat butuh transfer darurat; untung aku tenang mengonfirmasi dulu dan lolos dari penipuan.",
    "tone": "good",
    "stats": {
      "kecerdasan": 3,
      "kebahagiaan": 3
    }
  },
  {
    "id": "lns_19",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Motor Tua Mogok Saat ke Pasar",
    "text": "Saat berangkat ke pasar pagi, motorku sempat mogok di tengah gerimis dan langsung dibantu montir langganan.",
    "tone": "warn",
    "cond": {
      "hasMotor": true
    },
    "stats": {
      "stres": 4
    },
    "cash": -100000,
    "cashCat": "Kendaraan"
  },
  {
    "id": "lns_20",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Mengajarkan Resep Keluarga ke Generasi Muda",
    "text": "Aku menuliskan resep masakan andalan keluarga dan mempraktikkannya bersama anggota keluarga muda di dapur.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "repKeluarga": 5
    }
  },
  {
    "id": "lns_21",
    "group": "lansia",
    "theme": "kerja",
    "title": "Diminta Jadi Penasihat / Konsultan Lepas",
    "text": "Pengalaman panjangku masih dicari; aku diundang memberi masukan dalam sebuah proyek dan menerima honor kehormatan.",
    "tone": "good",
    "stats": {
      "kebahagiaan": 7,
      "kecerdasan": 3
    },
    "cash": 1500000,
    "cashCat": "Gaji"
  },
  {
    "id": "lns_22",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Mata Mulai Kabur Perlu Ganti Lensa Kacamata",
    "text": "Huruf di koran dan ponsel terasa makin kecil sehingga aku memeriksakan mata dan mengganti lensa baca.",
    "tone": "normal",
    "cond": {
      "minCash": 450000
    },
    "stats": {
      "kesehatan": 3
    },
    "cash": -350000,
    "cashCat": "Kesehatan"
  },
  {
    "id": "lns_23",
    "group": "lansia",
    "theme": "pertemanan",
    "title": "Bermain Catur Sore di Pos Warga",
    "text": "Dua babak catur santai bersama teman sebaya di bawah pohon rindang mengasah ingatan sekaligus menghibur hati.",
    "tone": "good",
    "stats": {
      "kecerdasan": 3,
      "kebahagiaan": 5,
      "stres": -4
    }
  },
  {
    "id": "lns_24",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Video Call Panjang dengan Keluarga di Rantau",
    "text": "Meski terpisah jarak, obrolan video call yang jernih membuat rasa rindu kepada keluarga sedikit terobati.",
    "tone": "good",
    "cond": {
      "minYear": 2014
    },
    "stats": {
      "kebahagiaan": 6,
      "stres": -4
    }
  },
  {
    "id": "lns_25",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Diminta Memberi Nasihat Pernikahan Warga",
    "text": "Warga sekitar menghormati keteladananku dan memintaku menyampaikan sepatah kata nasihat pada syukuran pernikahan.",
    "tone": "good",
    "stats": {
      "repKampung": 7,
      "kebahagiaan": 6
    }
  },
  {
    "id": "lns_26",
    "group": "lansia",
    "theme": "kesehatan",
    "title": "Flu & Batuk Saat Musim Kemarau Berdebu",
    "text": "Debu jalanan membuat tenggorokanku gatal dan batuk beberapa hari sampai rutin minum air hangat dan madu.",
    "tone": "warn",
    "stats": {
      "kesehatan": -5
    }
  },
  {
    "id": "lns_27",
    "group": "lansia",
    "theme": "keuangan",
    "title": "Perbaikan Kecil Rumah untuk Kenyamanan Lansia",
    "text": "Memasang pegangan aman di kamar mandi dan memperbaiki lantai licin agar aktivitas di rumah makin aman.",
    "tone": "good",
    "cond": {
      "hasProperty": true,
      "minCash": 800000
    },
    "stats": {
      "kesehatan": 4,
      "stres": -3
    },
    "cash": -600000,
    "cashCat": "Properti dan KPR"
  },
  {
    "id": "lns_28",
    "group": "lansia",
    "theme": "asmara",
    "title": "Saling Merawat Saat Salah Satu Kurang Enak Badan",
    "text": "Kehadiran {partner} yang telaten menyiapkan bubur hangat saat aku meriang membuat rasa syukurku tak terhingga.",
    "tone": "good",
    "cond": {
      "hasPartner": true
    },
    "stats": {
      "kebahagiaan": 8,
      "kesehatan": 4
    },
    "relGroup": "partner",
    "relDelta": 7
  },
  {
    "id": "lns_29",
    "group": "lansia",
    "theme": "keluarga",
    "title": "Menceritakan Sejarah Keluarga ke Cucu",
    "text": "Cucu-cucuku menyimak penuh rasa ingin tahu ketika aku bercerita tentang masa mudaku di zaman dulu.",
    "tone": "good",
    "cond": {
      "hasGrandchildren": true
    },
    "stats": {
      "kebahagiaan": 10,
      "stres": -6
    },
    "relGroup": "grandchildren",
    "relDelta": 8
  },
  {
    "id": "lns_30",
    "group": "lansia",
    "theme": "tetangga",
    "title": "Jalan Pagi Menikmati Pasar Tradisional",
    "text": "Berjalan santai membeli jajanan pasar dan menyapa pedagang langganan membuat pagi terasa hidup dan hangat.",
    "tone": "good",
    "stats": {
      "kesehatan": 4,
      "kebahagiaan": 6,
      "stres": -5
    },
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "dm_kkn_desa",
    "group": "dewasa_muda",
    "theme": "kuliah",
    "title": "Pelaksanaan KKN di Desa Mitra",
    "text": "Aku bersama kelompok mahasiswa menjalani Kuliah Kerja Nyata (KKN) di desa mitra, membantu program warga sambil belajar hidup bermasyarakat.",
    "tone": "good",
    "cond": {
      "inDomesticCollege": true,
      "inIndonesia": true
    },
    "stats": {
      "empati": 6,
      "repKampung": 5,
      "kebahagiaan": 4,
      "stres": 3
    }
  },
  {
    "id": "dm_ospek_lokal",
    "group": "dewasa_muda",
    "theme": "kuliah",
    "title": "OSPEK & PKKMB Kampus Lokal",
    "text": "Pekan pengenalan kampus lokal berlangsung ramai dengan yel-yel senior dan pengenalan organisasi mahasiswa.",
    "tone": "normal",
    "cond": {
      "inDomesticCollege": true,
      "inIndonesia": true
    },
    "stats": {
      "stres": 4,
      "kebahagiaan": 3,
      "repSekolah": 3
    }
  },
  {
    "id": "dm_ukt_antre",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Antre Verifikasi Banding UKT Kampus",
    "text": "Aku membawa berkas slip gaji dan foto rumah ke bagian kemahasiswaan untuk memastikan golongan UKT tetap sesuai kondisi keluarga.",
    "tone": "normal",
    "cond": {
      "inDomesticCollege": true,
      "inIndonesia": true
    },
    "stats": {
      "disiplin": 3,
      "stres": 3
    }
  },
  {
    "id": "ab_orientation_week",
    "group": "dewasa_muda",
    "theme": "kuliah",
    "title": "Orientation Week Kampus Internasional",
    "text": "Di minggu orientasi kampus luar negeri, aku berkenalan dengan mahasiswa dari belasan negara dan mencoba mencairkan suasana dengan bahasa Inggris.",
    "tone": "good",
    "cond": {
      "inAbroadCollege": true
    },
    "stats": {
      "kebahagiaan": 6,
      "kecerdasan": 3,
      "stres": 2
    }
  },
  {
    "id": "ab_homesick",
    "group": "dewasa_muda",
    "theme": "kesehatan",
    "title": "Homesick & Culture Shock Musim Dingin",
    "text": "Malam terasa panjang di negeri orang; aku mendadak sangat merindukan masakan rumah dan obrolan santai bersama keluarga di Indonesia.",
    "tone": "warn",
    "cond": {
      "isAbroad": true
    },
    "stats": {
      "kebahagiaan": -5,
      "stres": 7
    }
  },
  {
    "id": "ab_ppi_kumpul",
    "group": "dewasa_muda",
    "theme": "pertemanan",
    "title": "Kumpul Hangat Komunitas PPI",
    "text": "Aku hadir di acara makan bersama Perhimpunan Pelajar Indonesia (PPI); suara bahasa Indonesia dan rendang hangat langsung mengobati rasa rindu.",
    "tone": "good",
    "cond": {
      "inAbroadCollege": true
    },
    "stats": {
      "kebahagiaan": 8,
      "stres": -6
    }
  },
  {
    "id": "ab_parttime_visa",
    "group": "dewasa_muda",
    "theme": "keuangan",
    "title": "Kerja Paruh Waktu di Kafe Kampus",
    "text": "Aku menjaga shift kerja paruh waktu sesuai batas jam visa pelajar untuk menambah uang saku dan melatih percakapan lokal.",
    "tone": "good",
    "cond": {
      "inAbroadCollege": true
    },
    "stats": {
      "disiplin": 4,
      "stres": 3
    },
    "cash": 2500000,
    "cashCat": "Gaji"
  },
  {
    "id": "ab_intl_internship",
    "group": "dewasa_muda",
    "theme": "kerja",
    "title": "Tawaran Riset & Magang Internasional",
    "text": "Dosen lab merekomendasikanku mengikuti proyek riset lintas negara yang memperluas portofolio global.",
    "tone": "good",
    "cond": {
      "inAbroadCollege": true
    },
    "stats": {
      "kecerdasan": 6,
      "kebahagiaan": 5,
      "repSekolah": 6
    }
  },
  {
    "id": "ab_expat_networking",
    "group": "dewasa",
    "theme": "kerja",
    "title": "Forum Profesional Diaspora & Ekspat",
    "text": "Aku menghadiri pertemuan profesional diaspora di kota rantau dan bertemu banyak mentor karier lintas negara.",
    "tone": "good",
    "cond": {
      "isAbroad": true
    },
    "stats": {
      "kebahagiaan": 5,
      "kecerdasan": 3,
      "repSekolah": 5
    }
  }
];

// Data Pertanyaan Wajib Sebelum Tambah Tahun (Bagian 2.4)
// Setiap pertanyaan memiliki 2-4 pilihan tanpa menampilkan angka efek sebelum dipilih.

export const PRE_TURN_QUESTIONS = [
  {
    "id": "ptq_sakit_periksa",
    "groups": [
      "anak",
      "remaja",
      "dewasa_muda",
      "dewasa",
      "lansia"
    ],
    "title": "Kondisi Badan Kurang Fit",
    "prompt": "Keluhan kesehatanmu belum juga reda menjelang pergantian tahun. Apa keputusanmu sekarang?",
    "choices": [
      {
        "label": "Segera periksa ke dokter dan tebus obat lengkap",
        "outcomeText": "Karena kamu memilih berobat lebih awal, kondisimu pulih lebih cepat memasuki tahun baru.",
        "tone": "good",
        "stats": {
          "kesehatan": 12,
          "stres": -4
        },
        "cash": -180000,
        "cashCat": "Kesehatan",
        "cureIllness": true
      },
      {
        "label": "Istirahat total di rumah sambil minum air hangat dan ramuan",
        "outcomeText": "Istirahat di rumah cukup meredakan gejala, meski pemulihannya berjalan perlahan.",
        "tone": "normal",
        "stats": {
          "kesehatan": 4,
          "stres": -2
        },
        "followup": {
          "chance": 0.3,
          "text": "Gejala yang sempat tertahan kembali kambuh di awal tahun baru.",
          "tone": "warn",
          "stats": {
            "kesehatan": -5
          }
        }
      },
      {
        "label": "Abaikan saja, nanti juga sembuh sendiri",
        "outcomeText": "Kamu memaksakan diri tanpa berobat sebelum tahun berganti.",
        "tone": "warn",
        "stats": {
          "kesehatan": -6,
          "stres": 4
        },
        "followup": {
          "chance": 0.65,
          "text": "Akibat dibiarkan tanpa pemeriksaan, sakitmu memburuk parah di tahun ini dan menguras tenaga.",
          "tone": "bad",
          "stats": {
            "kesehatan": -14,
            "kebahagiaan": -6
          },
          "addIllness": "Komplikasi Demam Berat"
        }
      }
    ],
    "cond": {
      "sickOrWeak": true
    },
    "priority": 3
  },
  {
    "id": "ptq_stres_tinggi",
    "groups": [
      "remaja",
      "dewasa_muda",
      "dewasa",
      "lansia"
    ],
    "title": "Pikiran Penuh Beban",
    "prompt": "Akhir-akhir ini kepalamu terasa penat dan mudah terpancing emosi. Bagaimana caramu menyikapinya?",
    "choices": [
      {
        "label": "Ambil jeda sejenak dan bercerita ke orang terdekat",
        "outcomeText": "Meluangkan waktu rehat dan berbagi cerita membuat pikiranmu jauh lebih lega di tahun baru.",
        "tone": "good",
        "stats": {
          "stres": -12,
          "kebahagiaan": 6
        },
        "relGroup": "parents",
        "relDelta": 4
      },
      {
        "label": "Alihkan dengan olahraga rutin dan tidur lebih awal",
        "outcomeText": "Menata pola tidur dan bergerak aktif membuat tubuh dan pikiranmu lebih segar.",
        "tone": "good",
        "stats": {
          "stres": -10,
          "kesehatan": 6,
          "disiplin": 3
        }
      },
      {
        "label": "Pendam sendiri dan terus kejar target harian",
        "outcomeText": "Kamu memendam beban pikiran sendiri hingga terbawa ke tahun berikutnya.",
        "tone": "warn",
        "stats": {
          "stres": 7,
          "kebahagiaan": -5
        },
        "followup": {
          "chance": 0.5,
          "text": "Kelelahan mental yang dipendam memicu insomnia berkepanjangan di awal tahun.",
          "tone": "bad",
          "stats": {
            "kesehatan": -8,
            "stres": 6
          }
        }
      }
    ],
    "cond": {
      "minStress": 55
    },
    "priority": 2
  },
  {
    "id": "ptq_motor_servis",
    "groups": [
      "remaja",
      "dewasa_muda",
      "dewasa",
      "lansia"
    ],
    "title": "Suara Mesin Motor Mulai Kasar",
    "prompt": "Belakangan tarikan motormu terasa berat dan rem sedikit berdecit. Apa langkahmu?",
    "choices": [
      {
        "label": "Bawa ke bengkel untuk servis menyeluruh sebelum rusak parah",
        "outcomeText": "Servis rutin membuat motormu kembali halus dan aman dipakai sepanjang tahun.",
        "tone": "good",
        "stats": {
          "disiplin": 3,
          "stres": -3
        },
        "cash": -160000,
        "cashCat": "Kendaraan"
      },
      {
        "label": "Ganti oli seadanya dulu untuk hemat biaya",
        "outcomeText": "Motormu masih bisa jalan meski performanya pas-pasan.",
        "tone": "normal",
        "cash": -65000,
        "cashCat": "Kendaraan"
      },
      {
        "label": "Tunda servis, masih bisa dipakai jalan kok",
        "outcomeText": "Kamu menunda perawatan motor demi menghemat waktu dan biaya.",
        "tone": "warn",
        "followup": {
          "chance": 0.6,
          "text": "Akibat servis ditunda, motormu mogok mendadak di jalan dan ongkos turun mesinnya membengkak!",
          "tone": "bad",
          "stats": {
            "stres": 8
          },
          "cash": -420000,
          "cashCat": "Kendaraan"
        }
      }
    ],
    "cond": {
      "hasMotor": true
    },
    "priority": 2
  },
  {
    "id": "ptq_bal_01",
    "groups": [
      "balita"
    ],
    "title": "Waktunya Makan Sayur",
    "prompt": "Di meja makan, {ibu} menyuapkan semangkuk sup bayam dan wortel hangat. Apa reaksimu?",
    "choices": [
      {
        "label": "Buka mulut lebar dan habiskan semuanya",
        "outcomeText": "Nafsu makanmu yang lahap membuat tubuhmu tumbuh lebih sehat tahun ini.",
        "tone": "good",
        "stats": {
          "kesehatan": 6,
          "kebahagiaan": 3
        },
        "relGroup": "parents",
        "relDelta": 4
      },
      {
        "label": "Pilih wortelnya saja, sayurnya disisihkan",
        "outcomeText": "Kamu makan secukupnya meski sempat dibujuk pelan.",
        "tone": "normal",
        "stats": {
          "kesehatan": 2
        }
      },
      {
        "label": "Tutup mulut rapat dan gelengkan kepala",
        "outcomeText": "Kamu menolak makan sayur sehingga badanmu agak gampang masuk angin.",
        "tone": "warn",
        "stats": {
          "kesehatan": -4,
          "disiplin": -2
        },
        "relGroup": "parents",
        "relDelta": -3
      }
    ]
  },
  {
    "id": "ptq_bal_02",
    "groups": [
      "balita"
    ],
    "title": "Mainan Berserakan di Karpet",
    "prompt": "Setelah puas bermain di ruang tamu, balok dan mobil-mobilan berserakan di lantai. Apa yang kamu lakukan?",
    "choices": [
      {
        "label": "Masukkan pelan-pelan ke keranjang bersama {ibu}",
        "outcomeText": "Kebiasaan merapikan mainan sejak kecil membuatmu makin tertib.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "kebahagiaan": 3
        },
        "relGroup": "parents",
        "relDelta": 5
      },
      {
        "label": "Lari ke kamar pura-pura mengantuk",
        "outcomeText": "Orang tua akhirnya membereskan sendiri sambil menghela napas.",
        "tone": "warn",
        "stats": {
          "disiplin": -3
        },
        "relGroup": "parents",
        "relDelta": -2
      }
    ]
  },
  {
    "id": "ptq_bal_03",
    "groups": [
      "balita"
    ],
    "title": "Hujan Turun di Depan Teras",
    "prompt": "Air hujan mengguyur halaman depan dan genangan air tampak seru untuk diinjak-injak.",
    "choices": [
      {
        "label": "Duduk di teras menonton rintik hujan sambil minum susu hangat",
        "outcomeText": "Sore yang tenang di rumah membuatmu sehat dan ceria.",
        "tone": "good",
        "stats": {
          "kesehatan": 4,
          "kebahagiaan": 4
        }
      },
      {
        "label": "Lari keluar hujan-hujanan di halaman",
        "outcomeText": "Kamu tertawa puas main air hujan sampai basah kuyup.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 7
        },
        "followup": {
          "chance": 0.55,
          "text": "Sehabis hujan-hujanan, kamu terserang flu dan meriang di awal tahun baru.",
          "tone": "warn",
          "stats": {
            "kesehatan": -7
          }
        }
      }
    ]
  },
  {
    "id": "ptq_bal_04",
    "groups": [
      "balita"
    ],
    "title": "Tamu Datang Membawa Kue",
    "prompt": "Tetangga berkunjung membawa sekotak kue manis dan menyapamu ramah di ruang tamu.",
    "choices": [
      {
        "label": "Salaman sopan dan ucapkan terima kasih",
        "outcomeText": "Tamu dan keluarga memuji sopan santunmu.",
        "tone": "good",
        "stats": {
          "repKampung": 5,
          "kebahagiaan": 4
        },
        "relGroup": "parents",
        "relDelta": 4
      },
      {
        "label": "Sembunyi malu-malu di balik kaki {ibu}",
        "outcomeText": "Kamu masih pemalu bertemu orang baru, tapi tetap aman di dekat keluarga.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 1
        }
      },
      {
        "label": "Langsung mengambil kue tanpa salam dulu",
        "outcomeText": "Orang tua mengingatkanmu dengan lembut soal tata krama.",
        "tone": "warn",
        "stats": {
          "disiplin": -3,
          "repKampung": -2
        }
      }
    ]
  },
  {
    "id": "ptq_bal_05",
    "groups": [
      "balita"
    ],
    "title": "Waktu Tidur Siang",
    "prompt": "Siang hari terasa gerah dan matamu sebenarnya mulai berat, tapi mainan barumu masih menarik.",
    "choices": [
      {
        "label": "Ikut tidur siang di kasur dengan tenang",
        "outcomeText": "Tidur siang teratur membuat pertumbuhanmu optimal tahun ini.",
        "tone": "good",
        "stats": {
          "kesehatan": 6,
          "stres": -4
        }
      },
      {
        "label": "Tetap main sampai sore meski mengantuk",
        "outcomeText": "Kamu kelelahan dan sempat rewel menjelang malam.",
        "tone": "warn",
        "stats": {
          "kesehatan": -3,
          "kebahagiaan": -2
        },
        "relGroup": "parents",
        "relDelta": -2
      }
    ]
  },
  {
    "id": "ptq_bal_06",
    "groups": [
      "balita"
    ],
    "title": "Buku Gambar & Krayon Baru",
    "prompt": "Ada buku gambar kosong dan sekotak krayon warna di atas meja kecil.",
    "choices": [
      {
        "label": "Coba menggambar bentuk rumah dan pohon",
        "outcomeText": "Latihan menggambar mengasah imajinasi dan motorik halusmu.",
        "tone": "good",
        "stats": {
          "kreativitas": 6,
          "kecerdasan": 3
        }
      },
      {
        "label": "Coret-coret bebas semaunya di kertas dan pinggiran meja",
        "outcomeText": "Kamu puas berekspresi meski meja harus dilap bersih sesudahnya.",
        "tone": "normal",
        "stats": {
          "kreativitas": 3,
          "kebahagiaan": 4,
          "disiplin": -2
        }
      }
    ]
  },
  {
    "id": "ptq_bal_07",
    "groups": [
      "balita"
    ],
    "title": "Teman Sebaya Menangis di Taman",
    "prompt": "Saat main di taman dekat rumah, seorang anak kecil jatuh dan mulai menangis.",
    "choices": [
      {
        "label": "Dekati dan sodorkan mainanmu agar dia berhenti menangis",
        "outcomeText": "Kepekaan hatimu sejak dini dipuji oleh orang-orang di taman.",
        "tone": "good",
        "stats": {
          "empati": 7,
          "kebahagiaan": 5,
          "repKampung": 4
        }
      },
      {
        "label": "Tetap lanjut bermain ayunan sendiri",
        "outcomeText": "Kamu fokus dengan permainanmu sendiri sampai sore.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 2
        }
      }
    ]
  },
  {
    "id": "ptq_bal_08",
    "groups": [
      "balita"
    ],
    "title": "Diajak Sikat Gigi Sebelum Tidur",
    "prompt": "Malam hari sebelum tidur, {ibu} mengajakmu menyikat gigi di kamar mandi.",
    "choices": [
      {
        "label": "Sikat gigi rapi sampai berbusa",
        "outcomeText": "Gigimu sehat dan bebas keluhan sepanjang tahun.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "penampilan": 3,
          "disiplin": 4
        }
      },
      {
        "label": "Merengek menolak dan langsung naik ke kasur",
        "outcomeText": "Jarang sikat gigi malam membuat gigimu mulai ngilu.",
        "tone": "warn",
        "stats": {
          "kesehatan": -4,
          "disiplin": -2
        },
        "followup": {
          "chance": 0.45,
          "text": "Gigi susumu berlubang kecil dan sempat membuatmu menangis malam hari.",
          "tone": "warn",
          "stats": {
            "kesehatan": -5,
            "kebahagiaan": -4
          }
        }
      }
    ]
  },
  {
    "id": "ptq_bal_09",
    "groups": [
      "balita"
    ],
    "title": "Musik dari Radio Ruang Tengah",
    "prompt": "Lagu anak-anak ceria diputar kencang dari radio ruang tamu.",
    "choices": [
      {
        "label": "Ikut berjoget dan bernyanyi bersama keluarga",
        "outcomeText": "Suasana rumah penuh tawa dan kehangatan.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "atletisme": 3
        },
        "relGroup": "parents",
        "relDelta": 4
      },
      {
        "label": "Dengarkan tenang sambil menyusun balok",
        "outcomeText": "Kamu berlatih berkonsentrasi dengan tenang.",
        "tone": "good",
        "stats": {
          "kecerdasan": 4,
          "disiplin": 2
        }
      }
    ]
  },
  {
    "id": "ptq_bal_10",
    "groups": [
      "balita"
    ],
    "title": "Berbagi Jajanan dengan Keluarga",
    "prompt": "Kamu mendapat dua potong roti cokelat kesukaanmu di sore hari.",
    "choices": [
      {
        "label": "Berikan satu potong untuk keluarga di rumah",
        "outcomeText": "Sikap murah hatimu membuat seisi rumah tersenyum bangga.",
        "tone": "good",
        "stats": {
          "empati": 5,
          "kebahagiaan": 5
        },
        "relGroup": "parents",
        "relDelta": 5
      },
      {
        "label": "Makan sendiri dua-duanya sampai habis",
        "outcomeText": "Perutmu kenyang banget dan hatimu senang.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 4,
          "empati": -2
        }
      }
    ]
  },
  {
    "id": "ptq_ank_01",
    "groups": [
      "anak"
    ],
    "title": "Persiapan Menghadapi Ujian Sekolah",
    "prompt": "Pekan ujian semester tinggal menghitung hari. Bagaimana caramu mengisi sore-sore terakhir sebelum ujian?",
    "choices": [
      {
        "label": "Buat jadwal ulangan latihan soal setiap sore",
        "outcomeText": "Persiapan matang membuatmu lebih siap dan percaya diri menghadapi pelajaran tahun depan.",
        "tone": "good",
        "stats": {
          "kecerdasan": 6,
          "disiplin": 5
        }
      },
      {
        "label": "Belajar sebentar lalu main bersama teman di gang",
        "outcomeText": "Kamu menjaga keseimbangan antara belajar dan bermain.",
        "tone": "normal",
        "stats": {
          "kecerdasan": 2,
          "kebahagiaan": 5
        },
        "relGroup": "friends",
        "relDelta": 3
      },
      {
        "label": "Main game dan nonton kartun sampai malam",
        "outcomeText": "Kamu bersenang-senang, tapi penguasaan materimu tertinggal.",
        "tone": "warn",
        "stats": {
          "kebahagiaan": 5,
          "kecerdasan": -4,
          "disiplin": -4
        }
      }
    ],
    "cond": {
      "inSchool": true
    }
  },
  {
    "id": "ptq_ank_02",
    "groups": [
      "anak"
    ],
    "title": "Sisa Uang Jajan Akhir Tahun",
    "prompt": "Ada sisa uang jajan dari bulan-bulan terakhir yang terkumpul di kotak pensilmu.",
    "choices": [
      {
        "label": "Masukkan seluruhnya ke celengan untuk tabungan",
        "outcomeText": "Kebiasaan menabung sejak kecil mulai membuahkan hasil.",
        "tone": "good",
        "stats": {
          "disiplin": 5
        },
        "cash": 60000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Belikan jajanan dan mainan baru di depan sekolah",
        "outcomeText": "Kamu puas menikmati hasil jajan bersama teman.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 6
        },
        "cash": -25000,
        "cashCat": "Gaya Hidup"
      },
      {
        "label": "Patungan beli kado kecil untuk ulang tahun orang tua",
        "outcomeText": "Orang tuamu terharu menerima kejutan darimu.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "kebahagiaan": 5
        },
        "cash": -20000,
        "cashCat": "Gaya Hidup",
        "relGroup": "parents",
        "relDelta": 6
      }
    ]
  },
  {
    "id": "ptq_ank_03",
    "groups": [
      "anak"
    ],
    "title": "Teman Sebangku Lupa Bawa Bekal",
    "prompt": "Saat jam istirahat, teman sebangkumu duduk diam karena uang jajannya tertinggal di rumah.",
    "choices": [
      {
        "label": "Bagi separuh bekal makan siangmu untuknya",
        "outcomeText": "Kebaikanmu diingat kuat dan mempererat pertemanan kalian.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "kebahagiaan": 5
        },
        "relGroup": "friends",
        "relDelta": 6
      },
      {
        "label": "Pinjamkan sedikit uang jajan supaya dia bisa beli roti",
        "outcomeText": "Dia sangat terbantu dan segera mengembalikannya minggu depan.",
        "tone": "good",
        "stats": {
          "empati": 4,
          "repSekolah": 3
        },
        "relGroup": "friends",
        "relDelta": 4
      },
      {
        "label": "Makan bekal sendiri karena sedang sangat lapar",
        "outcomeText": "Perutmu kenyang, meski temanmu tetap diam sampai bel masuk.",
        "tone": "normal",
        "stats": {
          "empati": -2
        }
      }
    ],
    "cond": {
      "inSchool": true
    }
  },
  {
    "id": "ptq_ank_04",
    "groups": [
      "anak"
    ],
    "title": "Kerja Bakti & Lomba 17 Agustus",
    "prompt": "Pengurus RT mengajak anak-anak gang ikut membantu dekorasi dan lomba 17 Agustus.",
    "choices": [
      {
        "label": "Ikut bantu pasang bendera kertas dan daftar lomba",
        "outcomeText": "Keaktifanmu membuatmu dikenal akrab oleh tetangga satu gang.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "repKampung": 6,
          "atletisme": 3
        }
      },
      {
        "label": "Nonton dari teras rumah saja",
        "outcomeText": "Kamu menikmati suasana ramai dari rumah dengan santai.",
        "tone": "normal",
        "stats": {
          "stres": -3
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_ank_05",
    "groups": [
      "anak"
    ],
    "title": "Pekerjaan Rumah di Akhir Pekan",
    "prompt": "Minggu pagi rumah tampak agak berantakan sementara acara kartun favoritmu sedang tayang.",
    "choices": [
      {
        "label": "Bantu menyapu teras dan merapikan kamar dulu",
        "outcomeText": "Keluarga memuji kemandirianmu yang makin tumbuh.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "repKeluarga": 5
        },
        "relGroup": "parents",
        "relDelta": 5
      },
      {
        "label": "Nonton kartun sampai habis baru membantu seadanya",
        "outcomeText": "Kamu sempat ditegur pelan tapi tetap ikut merapikan kamar.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 3
        }
      },
      {
        "label": "Pura-pura sibuk di kamar agar tidak disuruh",
        "outcomeText": "Orang tua kecewa melihatmu enggan membantu di rumah.",
        "tone": "warn",
        "stats": {
          "disiplin": -4,
          "repKeluarga": -4
        },
        "relGroup": "parents",
        "relDelta": -4
      }
    ]
  },
  {
    "id": "ptq_ank_06",
    "groups": [
      "anak"
    ],
    "title": "Godaan Jajan Pedas & Es di Luar Gerbang",
    "prompt": "Sepulang sekolah, penjual jajanan warna-warni ramai dikerumuni anak-anak.",
    "choices": [
      {
        "label": "Tahan diri dan langsung pulang makan masakan rumah",
        "outcomeText": "Pola makan teratur menjaga daya tahan tubuhmu tetap kuat.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "disiplin": 4
        }
      },
      {
        "label": "Beli seporsi kecil saja sekali-kali",
        "outcomeText": "Rasanya enak dan membuat suasana hatimu ceria.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 4
        }
      },
      {
        "label": "Jajan borongan setiap pulang sekolah",
        "outcomeText": "Perutmu mulai sering bermasalah karena jajanan kurang bersih.",
        "tone": "warn",
        "stats": {
          "kebahagiaan": 4,
          "kesehatan": -5
        },
        "followup": {
          "chance": 0.5,
          "text": "Akibat sering jajan sembarangan, kamu terkena radang dan tipes ringan di tahun baru.",
          "tone": "warn",
          "stats": {
            "kesehatan": -8
          },
          "addIllness": "Tipes Ringan"
        }
      }
    ]
  },
  {
    "id": "ptq_ank_07",
    "groups": [
      "anak"
    ],
    "title": "Menemukan Pensil Bagus di Lantai Kelas",
    "prompt": "Setelah jam pulang, kamu melihat kotak pensil bagus tertinggal di bawah meja belakang.",
    "choices": [
      {
        "label": "Serahkan ke guru piket agar dikembalikan ke pemiliknya",
        "outcomeText": "Kejujuranmu mendapat pujian di depan kelas keesokan harinya.",
        "tone": "good",
        "stats": {
          "integritas": 8,
          "repSekolah": 6,
          "kebahagiaan": 4
        }
      },
      {
        "label": "Biarkan saja di atas meja supaya diambil sendiri",
        "outcomeText": "Keesokan harinya pemiliknya menemukannya kembali.",
        "tone": "normal",
        "stats": {
          "integritas": 1
        }
      },
      {
        "label": "Bawa pulang dan pakai sendiri",
        "outcomeText": "Kamu mendapat barang baru, tapi merasa gelisah setiap ke sekolah.",
        "tone": "warn",
        "stats": {
          "integritas": -8,
          "stres": 4
        }
      }
    ],
    "cond": {
      "inSchool": true
    }
  },
  {
    "id": "ptq_ank_08",
    "groups": [
      "anak"
    ],
    "title": "Ajakan Main Bola / Kejar-Kejaran Sore",
    "prompt": "Teman-teman memanggilmu dari depan pagar mengajak olahraga sore di lapangan.",
    "choices": [
      {
        "label": "Langsung ganti sepatu dan ikut main sampai sore",
        "outcomeText": "Aktif bergerak membuat fisikmu bugar dan pertemanan makin erat.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "atletisme": 6,
          "kebahagiaan": 5
        },
        "relGroup": "friends",
        "relDelta": 4
      },
      {
        "label": "Pilih membaca buku cerita di dalam rumah",
        "outcomeText": "Wawasan dan imajinasimu bertambah dari bacaan sore itu.",
        "tone": "good",
        "stats": {
          "kecerdasan": 4,
          "kreativitas": 4
        }
      }
    ]
  },
  {
    "id": "ptq_ank_09",
    "groups": [
      "anak"
    ],
    "title": "Konflik Kecil dengan Saudara",
    "prompt": "Kamu dan {saudara} berselisih karena barang pribadimu dipinjam tanpa izin.",
    "choices": [
      {
        "label": "Tegur baik-baik dan buat aturan saling izin",
        "outcomeText": "Kalian berdua belajar saling menghargai di rumah.",
        "tone": "good",
        "stats": {
          "empati": 4,
          "disiplin": 3
        },
        "relGroup": "siblings",
        "relDelta": 5
      },
      {
        "label": "Langsung mengadu keras ke orang tua",
        "outcomeText": "Masalah cepat selesai tapi {saudara} sempat cemberut beberapa hari.",
        "tone": "normal",
        "stats": {
          "stres": 2
        },
        "relGroup": "siblings",
        "relDelta": -3
      },
      {
        "label": "Balas menyembunyikan barang miliknya",
        "outcomeText": "Pertengkaran membesar sampai kalian berdua ditegur keluarga.",
        "tone": "warn",
        "stats": {
          "repKeluarga": -4,
          "stres": 4
        },
        "relGroup": "siblings",
        "relDelta": -6
      }
    ],
    "cond": {
      "hasSibling": true
    }
  },
  {
    "id": "ptq_ank_10",
    "groups": [
      "anak"
    ],
    "title": "Banjir Genangan di Jalan Pulang",
    "prompt": "Hujan deras membuat jalan gang depan tergenang air setinggi mata kaki.",
    "choices": [
      {
        "label": "Lepas sepatu, lipat celana, dan jalan hati-hati ke rumah",
        "outcomeText": "Kamu tiba di rumah dengan aman dan sepatumu tetap kering.",
        "tone": "good",
        "stats": {
          "disiplin": 3,
          "kesehatan": 2
        }
      },
      {
        "label": "Main ciprat-cipratan air genangan bareng teman",
        "outcomeText": "Seru sekali bermain hujan, meski badanmu menggigil setibanya di rumah.",
        "tone": "warn",
        "stats": {
          "kebahagiaan": 6,
          "kesehatan": -5
        }
      }
    ]
  },
  {
    "id": "ptq_ank_11",
    "groups": [
      "anak"
    ],
    "title": "Waktu Bermain Layar di Rumah",
    "prompt": "Orang tua mengingatkan agar tidak menatap TV atau gawai terlalu lama di malam hari.",
    "choices": [
      {
        "label": "Patuhi aturan dan tidur tepat waktu",
        "outcomeText": "Bangun pagi terasa segar dan konsentrasimu di kelas tajam.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "disiplin": 5,
          "kecerdasan": 2
        }
      },
      {
        "label": "Diam-diam lanjut menonton setelah lampu dimatikan",
        "outcomeText": "Kurang tidur membuatmu sering mengantuk di pagi hari.",
        "tone": "warn",
        "stats": {
          "kesehatan": -4,
          "disiplin": -3,
          "stres": 3
        }
      }
    ]
  },
  {
    "id": "ptq_rmj_01",
    "groups": [
      "remaja"
    ],
    "title": "Ajakan Nongkrong Hingga Larut",
    "prompt": "Teman-teman sekolah mengajak nongkrong di warkop hingga tengah malam menjelang hari masuk sekolah.",
    "choices": [
      {
        "label": "Ikut sebentar lalu pamit pulang lebih awal",
        "outcomeText": "Kamu tetap menjaga pertemanan sekaligus menjaga jam tidur.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 4,
          "disiplin": 4
        },
        "relGroup": "friends",
        "relDelta": 3
      },
      {
        "label": "Ikut nongkrong sampai larut demi solidaritas",
        "outcomeText": "Malam itu sangat seru, tapi kamu kelelahan keesokan paginya.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 6,
          "kesehatan": -4,
          "stres": 3
        },
        "relGroup": "friends",
        "relDelta": 5,
        "followup": {
          "chance": 0.45,
          "text": "Kebiasaan pulang larut membuatmu ditegur wali kelas karena tertidur di jam pertama.",
          "tone": "warn",
          "stats": {
            "repSekolah": -5
          }
        }
      },
      {
        "label": "Tolak halus dan pilih istirahat di rumah",
        "outcomeText": "Tubuhmu bugar dan orang tuamu senang melihat kedisiplinanmu.",
        "tone": "good",
        "stats": {
          "kesehatan": 4,
          "disiplin": 5
        },
        "relGroup": "parents",
        "relDelta": 3
      }
    ]
  },
  {
    "id": "ptq_rmj_02",
    "groups": [
      "remaja"
    ],
    "title": "Tawaran Joki Tugas dari Teman",
    "prompt": "Menjelang pengumpulan makalah, teman menawarkan jasanya mengerjakan tugasmu dengan imbalan uang jajan.",
    "choices": [
      {
        "label": "Tolak dan kerjakan sendiri meski hasilnya tidak sempurna",
        "outcomeText": "Kemampuanmu terasah nyata dan integritasmu terjaga.",
        "tone": "good",
        "stats": {
          "kecerdasan": 5,
          "integritas": 6,
          "disiplin": 4
        }
      },
      {
        "label": "Minta diajari bagian yang sulit saja, lalu tulis sendiri",
        "outcomeText": "Kamu paham materinya dan pertemanan makin kompak.",
        "tone": "good",
        "stats": {
          "kecerdasan": 6,
          "kebahagiaan": 3
        },
        "relGroup": "friends",
        "relDelta": 4
      },
      {
        "label": "Terima tawaran joki biar cepat selesai",
        "outcomeText": "Tugas beres cepat, tapi kamu tidak menguasai materinya saat ditanya guru.",
        "tone": "warn",
        "stats": {
          "integritas": -7,
          "kecerdasan": -3
        },
        "cash": -40000,
        "cashCat": "Pendidikan",
        "followup": {
          "chance": 0.5,
          "text": "Guru curiga gaya tulisan makalahmu berbeda dan menurunkan nilai sikapmu.",
          "tone": "bad",
          "stats": {
            "repSekolah": -8,
            "stres": 6
          }
        }
      }
    ],
    "cond": {
      "inSchool": true
    }
  },
  {
    "id": "ptq_rmj_03",
    "groups": [
      "remaja"
    ],
    "title": "Mengatur Keuangan Uang Saku",
    "prompt": "Beberapa barang tren sedang ramai dipakai anak-anak seusiamu dan harganya cukup menguras tabungan.",
    "choices": [
      {
        "label": "Tahan gengsi dan fokus sisihkan uang untuk masa depan",
        "outcomeText": "Tabunganmu tetap utuh dan disiplin finansialmu makin matang.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "stres": -3
        },
        "cash": 120000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Beli versi sederhana yang lebih terjangkau",
        "outcomeText": "Penampilanmu tetap rapi tanpa membuat dompet jebol.",
        "tone": "normal",
        "stats": {
          "penampilan": 3,
          "kebahagiaan": 3
        },
        "cash": -75000,
        "cashCat": "Gaya Hidup"
      },
      {
        "label": "Beli barang tren terbaru biar tidak ketinggalan",
        "outcomeText": "Kamu tampil mencolok di pergaulan, meski uang sakumu menipis drastis.",
        "tone": "normal",
        "stats": {
          "penampilan": 6,
          "kebahagiaan": 5,
          "disiplin": -3
        },
        "cash": -250000,
        "cashCat": "Gaya Hidup"
      }
    ]
  },
  {
    "id": "ptq_rmj_04",
    "groups": [
      "remaja"
    ],
    "title": "Kabar Hoaks di Grup Chat",
    "prompt": "Di grup kelas beredar kabar miring tentang seorang teman yang belum jelas kebenarannya.",
    "choices": [
      {
        "label": "Ingatkan grup agar tidak menyebarkan kabar sebelum jelas",
        "outcomeText": "Banyak teman menghargai sikap dewasamu.",
        "tone": "good",
        "stats": {
          "integritas": 7,
          "empati": 5,
          "repSekolah": 5
        }
      },
      {
        "label": "Diam saja dan tidak ikut berkomentar",
        "outcomeText": "Kamu memilih aman dari drama grup.",
        "tone": "normal",
        "stats": {
          "stres": -2
        }
      },
      {
        "label": "Ikut meneruskan dan meramaikan gosipnya",
        "outcomeText": "Ketika kabar itu terbukti salah, beberapa teman mulai menjauh darimu.",
        "tone": "warn",
        "stats": {
          "integritas": -6,
          "repSekolah": -6
        },
        "relGroup": "friends",
        "relDelta": -5
      }
    ]
  },
  {
    "id": "ptq_rmj_05",
    "groups": [
      "remaja"
    ],
    "title": "Kesempatan Ikut Kepanitiaan Sekolah / Kampung",
    "prompt": "Ada ajakan menjadi relawan panitia acara seni sekolah atau Karang Taruna RT.",
    "choices": [
      {
        "label": "Ambil peran aktif di kepanitiaan",
        "outcomeText": "Pengalaman organisasi mengasah kepercayaan diri dan jejaringmu.",
        "tone": "good",
        "stats": {
          "disiplin": 5,
          "repKampung": 5,
          "repSekolah": 5,
          "stres": 3
        }
      },
      {
        "label": "Bantu sebisanya di hari acara saja",
        "outcomeText": "Kamu tetap ikut berkontribusi tanpa mengorbankan waktu belajar.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 4,
          "repKampung": 2
        }
      },
      {
        "label": "Lewatkan agar fokus penuh ke diri sendiri",
        "outcomeText": "Waktumu lebih longgar untuk istirahat dan hobi.",
        "tone": "normal",
        "stats": {
          "stres": -4,
          "kebahagiaan": 2
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_rmj_06",
    "groups": [
      "remaja"
    ],
    "title": "Rutin Merawat Diri & Penampilan",
    "prompt": "Memasuki masa remaja, teman-teman mulai lebih memperhatikan kerapian rambut dan kebersihan diri.",
    "choices": [
      {
        "label": "Mulai rutin olahraga, potong rambut rapi, dan jaga kebersihan",
        "outcomeText": "Penampilan dan kebugaranmu meningkat terasa di tahun baru.",
        "tone": "good",
        "stats": {
          "penampilan": 7,
          "kesehatan": 5,
          "kebahagiaan": 4
        }
      },
      {
        "label": "Biasa saja yang penting nyaman",
        "outcomeText": "Kamu tetap santai dan tidak terbebani urusan tampilan.",
        "tone": "normal",
        "stats": {
          "stres": -2
        }
      }
    ]
  },
  {
    "id": "ptq_rmj_07",
    "groups": [
      "remaja"
    ],
    "title": "Orang Tua Meminta Bantuan di Rumah",
    "prompt": "Di akhir pekan yang sibuk, {ibu} dan {ayah} kerepotan membereskan pekerjaan rumah dan belanja.",
    "choices": [
      {
        "label": "Turun tangan membantu dari pagi sampai beres",
        "outcomeText": "Orang tuamu merasa sangat terbantu dan hubungan keluarga makin hangat.",
        "tone": "good",
        "stats": {
          "empati": 5,
          "repKeluarga": 7
        },
        "relGroup": "parents",
        "relDelta": 6
      },
      {
        "label": "Bantu sebagian kecil lalu pamit main",
        "outcomeText": "Tugas selesai separuh, suasana rumah tetap biasa saja.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 2
        }
      },
      {
        "label": "Beralasan banyak tugas padahal main ponsel di kamar",
        "outcomeText": "Kepercayaan orang tua sempat menurun karena merasa diabaikan.",
        "tone": "warn",
        "stats": {
          "repKeluarga": -5,
          "disiplin": -3
        },
        "relGroup": "parents",
        "relDelta": -5
      }
    ],
    "cond": {
      "hasParents": true
    }
  },
  {
    "id": "ptq_rmj_08",
    "groups": [
      "remaja"
    ],
    "title": "Mencari Penghasilan Tambahan",
    "prompt": "Tetangga sedang mencari tenaga bantu paruh waktu saat musim libur sekolah.",
    "choices": [
      {
        "label": "Ambil kesempatan itu untuk belajar cari uang sendiri",
        "outcomeText": "Kamu mendapat pengalaman kerja nyata sekaligus tabungan sendiri.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "stres": 3
        },
        "cash": 300000,
        "cashCat": "Gaji"
      },
      {
        "label": "Pakai waktu libur untuk istirahat dan menekuni hobi",
        "outcomeText": "Tenagamu pulih penuh dan kreativitasmu ikut terasah.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "stres": -6,
          "kreativitas": 4
        }
      }
    ]
  },
  {
    "id": "ptq_rmj_09",
    "groups": [
      "remaja"
    ],
    "title": "Pola Tidur Menjelang Tahun Baru",
    "prompt": "Akhir-akhir ini kamu sering terjaga sampai lewat tengah malam membaca pesan dan menonton video.",
    "choices": [
      {
        "label": "Disiplinkan jam tidur dan taruh ponsel jauh dari kasur",
        "outcomeText": "Kualitas tidurmu membaik drastis dan otak terasa lebih tajam.",
        "tone": "good",
        "stats": {
          "kesehatan": 6,
          "kecerdasan": 3,
          "stres": -5
        }
      },
      {
        "label": "Biarkan saja, mumpung masih muda",
        "outcomeText": "Begadang berkepanjangan mulai menurunkan fokus dan daya tahan tubuhmu.",
        "tone": "warn",
        "stats": {
          "kesehatan": -5,
          "stres": 5,
          "kecerdasan": -2
        }
      }
    ]
  },
  {
    "id": "ptq_rmj_10",
    "groups": [
      "remaja"
    ],
    "title": "Persiapan Rencana Setelah Lulus",
    "prompt": "Teman-teman mulai ramai membicarakan jurusan kuliah, sekolah lanjutan, dan peluang kerja.",
    "choices": [
      {
        "label": "Riset serius dan diskusikan matang bersama orang tua",
        "outcomeText": "Langkahmu menghadapi tahun depan jauh lebih terarah dan tenang.",
        "tone": "good",
        "stats": {
          "kecerdasan": 4,
          "disiplin": 5,
          "stres": -3
        },
        "relGroup": "parents",
        "relDelta": 4
      },
      {
        "label": "Cari informasi sendiri lewat internet dan alumni",
        "outcomeText": "Wawasanmu terbuka lebar meski masih menimbang beberapa opsi.",
        "tone": "good",
        "stats": {
          "kecerdasan": 5,
          "disiplin": 2
        }
      },
      {
        "label": "Lihat nanti saja saat waktunya tiba",
        "outcomeText": "Kamu santai sekarang, tapi sempat panik saat pendaftaran dibuka.",
        "tone": "warn",
        "stats": {
          "stres": 5
        }
      }
    ]
  },
  {
    "id": "ptq_rmj_11",
    "groups": [
      "remaja"
    ],
    "title": "Pertengkaran di Lingkaran Teman",
    "prompt": "Dua teman dekatmu sedang berselisih paham dan keduanya memintamu memihak.",
    "choices": [
      {
        "label": "Dengarkan keduanya secara adil dan bantu mendamaikan",
        "outcomeText": "Sikap bijakmu membuat keduanya kembali rukun dan makin menghormatimu.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "repSekolah": 5,
          "kebahagiaan": 4
        },
        "relGroup": "friends",
        "relDelta": 6
      },
      {
        "label": "Pilih salah satu yang paling dekat denganmu",
        "outcomeText": "Satu teman makin akrab, tapi suasana lingkaran sempat agak canggung.",
        "tone": "normal",
        "stats": {
          "stres": 3
        }
      },
      {
        "label": "Menjauh dulu sampai mereka reda sendiri",
        "outcomeText": "Kamu terhindar dari drama meski sempat dianggap kurang peduli.",
        "tone": "normal",
        "stats": {
          "stres": -2
        }
      }
    ],
    "cond": {
      "hasFriend": true
    }
  },
  {
    "id": "ptq_dm_01",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Tawaran Proyek Lembur / Sampingan",
    "prompt": "Menjelang tutup tahun ada tawaran proyek tambahan yang menyita akhir pekanmu.",
    "choices": [
      {
        "label": "Ambil proyeknya untuk memperkuat tabungan",
        "outcomeText": "Kerja kerasmu terbayar dengan pemasukan tambahan yang lumayan.",
        "tone": "good",
        "stats": {
          "disiplin": 4,
          "stres": 6
        },
        "cash": 1200000,
        "cashCat": "Gaji"
      },
      {
        "label": "Ambil sebagian saja agar masih ada waktu istirahat",
        "outcomeText": "Penghasilan bertambah tanpa membuat tubuhmu kelelahan.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 3,
          "stres": 2
        },
        "cash": 550000,
        "cashCat": "Gaji"
      },
      {
        "label": "Tolak demi menjaga kesehatan dan waktu bersama orang dekat",
        "outcomeText": "Tenagamu tetap prima memasuki tahun baru.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "stres": -6,
          "kebahagiaan": 5
        }
      }
    ]
  },
  {
    "id": "ptq_dm_02",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Mengelola Dana Darurat",
    "prompt": "Kebutuhan hidup makin dinamis; kamu menimbang cara mengatur sisa uang di akhir tahun ini.",
    "choices": [
      {
        "label": "Sisihkan khusus untuk dana darurat dan hindari belanja impulsif",
        "outcomeText": "Cadangan keuanganmu lebih aman menghadapi kejutan tahun depan.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "stres": -5
        },
        "cash": 600000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Gunakan untuk ikut pelatihan peningkatan keahlian",
        "outcomeText": "Keahlian barumu meningkatkan daya saing di tahun berikutnya.",
        "tone": "good",
        "stats": {
          "kecerdasan": 6,
          "disiplin": 4
        },
        "cash": -450000,
        "cashCat": "Pendidikan"
      },
      {
        "label": "Habiskan untuk liburan singkat dan hadiah diri sendiri",
        "outcomeText": "Suasana hatimu melambung meski tabungan sedikit berkurang.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 9,
          "stres": -7
        },
        "cash": -550000,
        "cashCat": "Gaya Hidup"
      }
    ]
  },
  {
    "id": "ptq_dm_03",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Hubungan dengan Pasangan di Akhir Tahun",
    "prompt": "Kesibukan masing-masing membuat waktumu bersama {partner} akhir-akhir ini berkurang.",
    "choices": [
      {
        "label": "Luangkan akhir pekan khusus untuk bicara dari hati ke hati",
        "outcomeText": "Komunikasi jujur menghangatkan kembali hubungan kalian.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "stres": -4
        },
        "relGroup": "partner",
        "relDelta": 8
      },
      {
        "label": "Beri kejutan kecil dan makan malam sederhana",
        "outcomeText": "Senyum {partner} langsung merekah melihat perhatianmu.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6
        },
        "cash": -200000,
        "cashCat": "Gaya Hidup",
        "relGroup": "partner",
        "relDelta": 6
      },
      {
        "label": "Fokus bereskan target pribadi dulu, nanti menyusul",
        "outcomeText": "Targetmu maju, tapi {partner} merasa sedikit terabaikan.",
        "tone": "warn",
        "stats": {
          "disiplin": 3,
          "stres": 3
        },
        "relGroup": "partner",
        "relDelta": -6
      }
    ],
    "cond": {
      "hasPartner": true
    }
  },
  {
    "id": "ptq_dm_04",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Musim Undangan Kondangan & Reuni",
    "prompt": "Beberapa undangan kondangan dan kumpul teman datang bersamaan di penghujung tahun.",
    "choices": [
      {
        "label": "Hadiri yang paling dekat sambil menjaga silaturahmi",
        "outcomeText": "Pertemanan tetap hangat tanpa membuat pengeluaran membengkak.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 5,
          "repKampung": 4
        },
        "cash": -200000,
        "cashCat": "Gaya Hidup",
        "relGroup": "friends",
        "relDelta": 4
      },
      {
        "label": "Datangi semua acara agar semua pihak senang",
        "outcomeText": "Relasimu meluas, meski fisik cukup lelah dan dompet menipis.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 6,
          "repKampung": 6,
          "stres": 4
        },
        "cash": -500000,
        "cashCat": "Gaya Hidup"
      },
      {
        "label": "Kirim doa dan titip ucapan saja dari jauh",
        "outcomeText": "Uang dan tenagamu aman, walau beberapa kawan sempat menanyakan kabarmu.",
        "tone": "normal",
        "stats": {
          "stres": -3
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_dm_05",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Evaluasi Kinerja di Tempat Kerja",
    "prompt": "Atasan membuka sesi diskusi evaluasi tahunan dan peluang tanggung jawab baru.",
    "choices": [
      {
        "label": "Ajukan inisiatif perbaikan kerja dan minta masukan jujur",
        "outcomeText": "Atasan terkesan dengan kedewasaan dan etos kerjamu.",
        "tone": "good",
        "stats": {
          "repSekolah": 7,
          "disiplin": 5,
          "kecerdasan": 3
        }
      },
      {
        "label": "Jalankan tugas sesuai porsi standar tanpa menambah beban",
        "outcomeText": "Ritme kerjamu tetap stabil dan tidak memicu stres berlebih.",
        "tone": "normal",
        "stats": {
          "stres": -3
        }
      },
      {
        "label": "Keluhkan beban kerja dengan nada tinggi",
        "outcomeText": "Suasana diskusi memanas dan penilaianmu di kantor ikut terpengaruh.",
        "tone": "warn",
        "stats": {
          "repSekolah": -7,
          "stres": 6
        }
      }
    ],
    "cond": {
      "hasJob": true
    }
  },
  {
    "id": "ptq_dm_06",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Kesibukan & Komunikasi dengan Orang Tua",
    "prompt": "Sudah cukup lama kamu hanya berkabar singkat lewat pesan dengan {ibu} dan {ayah}.",
    "choices": [
      {
        "label": "Sempatkan pulang atau menelepon lama menanyakan kabar mereka",
        "outcomeText": "Suara hangat orang tua menenangkan hatimu di penghujung tahun.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "repKeluarga": 7,
          "stres": -4
        },
        "relGroup": "parents",
        "relDelta": 7
      },
      {
        "label": "Kirimkan makanan kesukaan mereka lewat kurir",
        "outcomeText": "Mereka sangat senang dengan perhatian kecilmu.",
        "tone": "good",
        "stats": {
          "repKeluarga": 5,
          "kebahagiaan": 4
        },
        "cash": -180000,
        "cashCat": "Lainnya",
        "relGroup": "parents",
        "relDelta": 5
      },
      {
        "label": "Tunda dulu sampai jadwalmu benar-benar kosong",
        "outcomeText": "Rasa rindu tertunda dan orang tua merasa kamu makin jauh.",
        "tone": "warn",
        "stats": {
          "repKeluarga": -4
        },
        "relGroup": "parents",
        "relDelta": -4
      }
    ],
    "cond": {
      "hasParents": true
    }
  },
  {
    "id": "ptq_dm_07",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Pola Makan & Gaya Hidup Harian",
    "prompt": "Kesibukan membuatmu sering mengandalkan makanan cepat saji dan minuman manis dingin.",
    "choices": [
      {
        "label": "Mulai biasakan masak sendiri dan bawa botol minum",
        "outcomeText": "Pengeluaran lebih hemat dan badanmu jauh lebih bugar.",
        "tone": "good",
        "stats": {
          "kesehatan": 7,
          "disiplin": 5
        },
        "cash": 250000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Kurangi pelan-pelan sambil tambah olahraga ringan",
        "outcomeText": "Staminamu membaik bertahap memasuki tahun baru.",
        "tone": "good",
        "stats": {
          "kesehatan": 4,
          "atletisme": 3
        }
      },
      {
        "label": "Tetap lanjut demi praktis dan hemat waktu",
        "outcomeText": "Gaya hidup kurang sehat mulai terasa dampaknya pada tubuhmu.",
        "tone": "warn",
        "stats": {
          "kesehatan": -6
        },
        "followup": {
          "chance": 0.5,
          "text": "Pola makan serba instan memicu maag dan kelelahan kronis di tahun ini.",
          "tone": "warn",
          "stats": {
            "kesehatan": -7
          },
          "addIllness": "Maag / GERD"
        }
      }
    ]
  },
  {
    "id": "ptq_dm_08",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Godaan Investasi Cepat Kaya",
    "prompt": "Seorang kenalan mengajak patungan di bisnis singkat yang menjanjikan untung besar tanpa kontrak jelas.",
    "choices": [
      {
        "label": "Tolak sopan karena risikonya tidak transparan",
        "outcomeText": "Keputusan hati-hatimu menyelamatkan tabungan dari potensi kerugian.",
        "tone": "good",
        "stats": {
          "kecerdasan": 4,
          "disiplin": 4
        }
      },
      {
        "label": "Pelajari dulu legalitasnya dan minta kontrak tertulis",
        "outcomeText": "Kenalanmu mundur begitu diminta hitam di atas putih—ternyata memang meragukan.",
        "tone": "good",
        "stats": {
          "kecerdasan": 5,
          "integritas": 3
        }
      },
      {
        "label": "Ikut setor modal karena tergiur cerita untung cepat",
        "outcomeText": "Uang yang kamu tanamkan ternyata macet tanpa kejelasan.",
        "tone": "warn",
        "stats": {
          "stres": 8,
          "kebahagiaan": -6
        },
        "cash": -800000,
        "cashCat": "Lainnya",
        "followup": {
          "chance": 0.65,
          "text": "Kenalan itu menghilang tanpa kabar dan modalmu benar-benar tidak kembali.",
          "tone": "bad",
          "stats": {
            "stres": 6,
            "kebahagiaan": -5
          }
        }
      }
    ]
  },
  {
    "id": "ptq_dm_09",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Tinggal di Lingkungan Warga",
    "prompt": "Pengurus RT mengadakan rapat akhir tahun dan kerja bakti membersihkan saluran air sebelum puncak musim hujan.",
    "choices": [
      {
        "label": "Hadir ikut rapat dan turun langsung kerja bakti",
        "outcomeText": "Tetangga mengenalmu sebagai warga muda yang peduli dan ramah.",
        "tone": "good",
        "stats": {
          "repKampung": 7,
          "empati": 4,
          "kesehatan": 2
        }
      },
      {
        "label": "Titip iuran konsumsi karena sedang sibuk",
        "outcomeText": "Warga menghargai kontribusimu meski tidak bisa hadir langsung.",
        "tone": "normal",
        "stats": {
          "repKampung": 2
        },
        "cash": -75000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Tidak hadir dan tidak berkabar",
        "outcomeText": "Beberapa tetangga menganggapmu kurang membaur dengan lingkungan.",
        "tone": "warn",
        "stats": {
          "repKampung": -4
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_dm_10",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Fokus Pengembangan Diri Tahun Depan",
    "prompt": "Menjelang pergantian tahun, bidang apa yang paling ingin kamu perkuat?",
    "choices": [
      {
        "label": "Perbanyak membaca dan mengasah keahlian teknis",
        "outcomeText": "Pikiranmu makin tajam dan siap menghadapi tantangan baru.",
        "tone": "good",
        "stats": {
          "kecerdasan": 6,
          "disiplin": 3
        }
      },
      {
        "label": "Perluas jaringan pertemanan dan kegiatan sosial",
        "outcomeText": "Relasimu makin luas dan membawa banyak energi positif.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "repKampung": 4
        },
        "relGroup": "friends",
        "relDelta": 5
      },
      {
        "label": "Perkuat kesehatan fisik dan penampilan diri",
        "outcomeText": "Kamu tampil lebih segar, bugar, dan percaya diri.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "penampilan": 5,
          "atletisme": 4
        }
      }
    ]
  },
  {
    "id": "ptq_dm_11",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Tantangan Studi Kuliah",
    "prompt": "Tugas akhir semester dan aktivitas kampus menumpuk bersamaan.",
    "choices": [
      {
        "label": "Susun skala prioritas dan kerjakan bertahap dari jauh hari",
        "outcomeText": "Semua mata kuliah tuntas rapi dengan beban stres terjaga.",
        "tone": "good",
        "stats": {
          "kecerdasan": 6,
          "disiplin": 6,
          "stres": -4
        }
      },
      {
        "label": "Kebut sistem kebut semalam bareng teman seangkatan",
        "outcomeText": "Tugas selesai tepat waktu walau fisikmu terkuras.",
        "tone": "normal",
        "stats": {
          "kecerdasan": 3,
          "stres": 6,
          "kesehatan": -4
        },
        "relGroup": "friends",
        "relDelta": 4
      }
    ],
    "cond": {
      "inCollege": true
    }
  },
  {
    "id": "ptq_dws_01",
    "groups": [
      "dewasa"
    ],
    "title": "Keseimbangan Kerja dan Keluarga",
    "prompt": "Tanggung jawab pekerjaan meningkat pesat sementara keluarga juga mengharapkan kehadiranmu di rumah.",
    "choices": [
      {
        "label": "Atur batas jam kerja tegas agar akhir pekan milik keluarga",
        "outcomeText": "Suasana rumah tetap hangat dan stresmu jauh lebih terkendali.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "repKeluarga": 7,
          "stres": -6
        },
        "relGroup": "partner",
        "relDelta": 6
      },
      {
        "label": "Fokus kejar target besar kantor dulu tahun ini",
        "outcomeText": "Posisi dan penghasilanmu terdorong naik, tapi keluarga sedikit merindukan waktumu.",
        "tone": "normal",
        "stats": {
          "repSekolah": 6,
          "stres": 6
        },
        "cash": 1500000,
        "cashCat": "Gaji",
        "relGroup": "partner",
        "relDelta": -4
      },
      {
        "label": "Ajak keluarga berdiskusi mencari ritme terbaik bersama",
        "outcomeText": "Keterbukaan membuat keluarga saling mendukung tanpa salah paham.",
        "tone": "good",
        "stats": {
          "empati": 5,
          "repKeluarga": 6,
          "stres": -3
        },
        "relGroup": "parents",
        "relDelta": 4
      }
    ]
  },
  {
    "id": "ptq_dws_02",
    "groups": [
      "dewasa"
    ],
    "title": "Pemeriksaan Kesehatan Usia Matang",
    "prompt": "Dokter menyarankan pemeriksaan tekanan darah, gula, dan kolesterol secara berkala di usia ini.",
    "choices": [
      {
        "label": "Jalani pemeriksaan lengkap dan mulai jaga pola makan",
        "outcomeText": "Kondisi kesehatanmu terpantau baik dan energi stabil.",
        "tone": "good",
        "stats": {
          "kesehatan": 8,
          "disiplin": 4
        },
        "cash": -350000,
        "cashCat": "Kesehatan"
      },
      {
        "label": "Cukup kurangi makanan berlemak dan perbanyak jalan kaki",
        "outcomeText": "Kebiasaan kecil itu tetap memberi dampak positif bagi tubuhmu.",
        "tone": "good",
        "stats": {
          "kesehatan": 5,
          "stres": -3
        }
      },
      {
        "label": "Merasa masih sehat-sehat saja, tunda pemeriksaan",
        "outcomeText": "Kamu melewatkan pemeriksaan tahunan.",
        "tone": "warn",
        "stats": {
          "kesehatan": -4
        },
        "followup": {
          "chance": 0.55,
          "text": "Keluhan tekanan darah yang tidak terdeteksi sempat membuatmu pusing berat di tahun baru.",
          "tone": "bad",
          "stats": {
            "kesehatan": -10,
            "stres": 6
          },
          "addIllness": "Hipertensi"
        }
      }
    ]
  },
  {
    "id": "ptq_dws_03",
    "groups": [
      "dewasa"
    ],
    "title": "Perencanaan Dana Pendidikan & Masa Tua",
    "prompt": "Ada dana lebih di akhir tahun yang bisa dialokasikan ke beberapa kebutuhan penting.",
    "choices": [
      {
        "label": "Simpan disiplin ke pos cadangan jangka panjang",
        "outcomeText": "Rasa aman finansialmu makin kokoh menghadapi tahun depan.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "stres": -6
        },
        "cash": 900000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Gunakan untuk renovasi kecil dan kenyamanan rumah",
        "outcomeText": "Rumah terasa jauh lebih nyaman untuk ditinggali bersama.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "repKeluarga": 4
        },
        "cash": -800000,
        "cashCat": "Properti dan KPR"
      },
      {
        "label": "Sisihkan sebagian untuk membantu keluarga besar",
        "outcomeText": "Kebersamaan keluarga makin erat berkat kepedulianmu.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "repKeluarga": 8,
          "keimanan": 4
        },
        "cash": -600000,
        "cashCat": "Lainnya",
        "relGroup": "parents",
        "relDelta": 6
      }
    ]
  },
  {
    "id": "ptq_dws_04",
    "groups": [
      "dewasa"
    ],
    "title": "Giliran Kegiatan Sosial RT / RW",
    "prompt": "Warga mengusulkanmu ikut aktif mengurus kegiatan sosial dan arisan lingkungan tahun depan.",
    "choices": [
      {
        "label": "Bersedia ikut pengurus dan bantu kegiatan warga",
        "outcomeText": "Namamu makin dihormati di lingkungan sekitar.",
        "tone": "good",
        "stats": {
          "repKampung": 8,
          "kebahagiaan": 4,
          "stres": 2
        }
      },
      {
        "label": "Dukung lewat donasi rutin tanpa masuk kepengurusan",
        "outcomeText": "Tetangga tetap mengapresiasi dukunganmu.",
        "tone": "normal",
        "stats": {
          "repKampung": 3
        },
        "cash": -200000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Tolak sopan karena jadwal sudah penuh",
        "outcomeText": "Waktumu tetap fokus untuk rumah tangga dan pekerjaan.",
        "tone": "normal",
        "stats": {
          "stres": -3
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_dws_05",
    "groups": [
      "dewasa"
    ],
    "title": "Tawaran Tanggung Jawab Lebih Besar di Kantor",
    "prompt": "Manajemen menawarkanmu memimpin proyek besar yang penuh tekanan namun strategis.",
    "choices": [
      {
        "label": "Terima tantangan dan susun tim kerja yang solid",
        "outcomeText": "Kepemimpinanmu diuji dan membawa reputasi serta insentif bagus.",
        "tone": "good",
        "stats": {
          "repSekolah": 8,
          "disiplin": 5,
          "stres": 7
        },
        "cash": 2000000,
        "cashCat": "Gaji"
      },
      {
        "label": "Negosiasikan pembagian beban agar tetap realistis",
        "outcomeText": "Atasan menghargai ketegasan dan perencanaan matangmu.",
        "tone": "good",
        "stats": {
          "repSekolah": 5,
          "kecerdasan": 4,
          "stres": 2
        }
      },
      {
        "label": "Tolak halus demi ketenangan hidup saat ini",
        "outcomeText": "Stresmu terjaga rendah sepanjang tahun.",
        "tone": "normal",
        "stats": {
          "stres": -5,
          "kebahagiaan": 4
        }
      }
    ],
    "cond": {
      "hasJob": true
    }
  },
  {
    "id": "ptq_dws_06",
    "groups": [
      "dewasa"
    ],
    "title": "Mendampingi Tumbuh Kembang Anak",
    "prompt": "Anakmu mulai punya banyak keinginan dan pendapat sendiri soal sekolah maupun pergaulannya.",
    "choices": [
      {
        "label": "Dengarkan pendapatnya dulu lalu arahkan dengan sabar",
        "outcomeText": "Anakmu merasa dihargai dan makin terbuka bercerita padamu.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "kebahagiaan": 7,
          "repKeluarga": 6
        },
        "relGroup": "children",
        "relDelta": 8
      },
      {
        "label": "Tetapkan aturan tegas agar tetap disiplin",
        "outcomeText": "Anakmu lebih teratur meski sempat merasa sedikit tertekan.",
        "tone": "normal",
        "stats": {
          "disiplin": 5
        },
        "relGroup": "children",
        "relDelta": -3
      },
      {
        "label": "Bebaskan sepenuhnya agar belajar mandiri",
        "outcomeText": "Anakmu tumbuh percaya diri meski sesekali butuh arahan.",
        "tone": "normal",
        "stats": {
          "stres": -3
        },
        "relGroup": "children",
        "relDelta": 2
      }
    ],
    "cond": {
      "hasChildren": true
    }
  },
  {
    "id": "ptq_dws_07",
    "groups": [
      "dewasa"
    ],
    "title": "Persiapan Musim Hujan di Lingkungan",
    "prompt": "Curah hujan tahun ini diprediksi tinggi; beberapa bagian rumah dan selokan sekitar rawan tergenang.",
    "choices": [
      {
        "label": "Periksa atap, bersihkan talang, dan ikut kerja bakti selokan",
        "outcomeText": "Rumahmu aman dari bocor dan banjir saat hujan lebat turun.",
        "tone": "good",
        "stats": {
          "disiplin": 4,
          "repKampung": 5,
          "stres": -3
        },
        "cash": -250000,
        "cashCat": "Properti dan KPR"
      },
      {
        "label": "Biarkan dulu, lihat kondisi saat hujan turun nanti",
        "outcomeText": "Kamu tidak keluar biaya sekarang, tapi rumah rawan terdampak.",
        "tone": "warn",
        "followup": {
          "chance": 0.55,
          "text": "Hujan deras membuat atap bocor dan air menggenangi teras hingga biaya perbaikan melonjak.",
          "tone": "warn",
          "stats": {
            "stres": 7
          },
          "cash": -700000,
          "cashCat": "Properti dan KPR"
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_dws_08",
    "groups": [
      "dewasa"
    ],
    "title": "Menjaga Hubungan dengan Sahabat Lama",
    "prompt": "Kesibukan bertahun-tahun membuat kontak dengan sahabat lama makin jarang.",
    "choices": [
      {
        "label": "Inisiatif ajak makan siang dan bertukar kabar",
        "outcomeText": "Tawa bersama teman lama melepas penat dan menghangatkan hati.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "stres": -6
        },
        "cash": -150000,
        "cashCat": "Gaya Hidup",
        "relGroup": "friends",
        "relDelta": 7
      },
      {
        "label": "Cukup kirim pesan singkat ucapan akhir tahun",
        "outcomeText": "Silaturahmi tetap terjaga dengan cara sederhana.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 2
        },
        "relGroup": "friends",
        "relDelta": 2
      }
    ]
  },
  {
    "id": "ptq_dws_09",
    "groups": [
      "dewasa"
    ],
    "title": "Kualitas Tidur & Olahraga Rutin",
    "prompt": "Badan mulai terasa lebih cepat pegal dibanding sepuluh tahun lalu.",
    "choices": [
      {
        "label": "Jadwalkan olahraga ringan 3 kali seminggu secara konsisten",
        "outcomeText": "Kebugaranmu meningkat terasa dan keluhan pegal berkurang.",
        "tone": "good",
        "stats": {
          "kesehatan": 7,
          "atletisme": 5,
          "stres": -5
        }
      },
      {
        "label": "Cukup kurangi lembur dan perbanyak istirahat",
        "outcomeText": "Tenagamu lebih stabil menghadapi rutinitas harian.",
        "tone": "good",
        "stats": {
          "kesehatan": 4,
          "stres": -4
        }
      },
      {
        "label": "Tetap jalani ritme lama tanpa perubahan",
        "outcomeText": "Kelelahan menumpuk perlahan menurunkan staminamu.",
        "tone": "warn",
        "stats": {
          "kesehatan": -5,
          "stres": 4
        }
      }
    ]
  },
  {
    "id": "ptq_dws_10",
    "groups": [
      "dewasa"
    ],
    "title": "Menyikapi Permintaan Bantuan Kerabat",
    "prompt": "Seorang kerabat dekat sedang mengalami kesulitan ekonomi dan meminta dukunganmu.",
    "choices": [
      {
        "label": "Bantu semampunya tanpa mengorbankan kebutuhan pokok rumah",
        "outcomeText": "Kebaikanmu sangat berarti dan menjaga keharmonisan keluarga.",
        "tone": "good",
        "stats": {
          "empati": 6,
          "repKeluarga": 6,
          "keimanan": 4
        },
        "cash": -450000,
        "cashCat": "Lainnya"
      },
      {
        "label": "Bantu mencarikan informasi peluang kerja atau usaha",
        "outcomeText": "Solusi jangka panjangmu sangat diapresiasi kerabat tersebut.",
        "tone": "good",
        "stats": {
          "kecerdasan": 3,
          "empati": 5,
          "repKeluarga": 4
        }
      },
      {
        "label": "Tolak langsung agar keuangan sendiri tetap aman",
        "outcomeText": "Kasmu aman, walau suasana obrolan keluarga sempat kaku.",
        "tone": "normal",
        "stats": {
          "repKeluarga": -4
        }
      }
    ]
  },
  {
    "id": "ptq_dws_11",
    "groups": [
      "dewasa"
    ],
    "title": "Ketenangan Batin & Refleksi Tahunan",
    "prompt": "Menjelang pergantian tahun, bagaimana caramu mengisi waktu refleksi diri?",
    "choices": [
      {
        "label": "Perbanyak ibadah, syukur, dan berbagi ke sekitar",
        "outcomeText": "Hatimu terasa jauh lebih tenang dan penuh makna.",
        "tone": "good",
        "stats": {
          "keimanan": 7,
          "kebahagiaan": 6,
          "stres": -6
        }
      },
      {
        "label": "Tulis evaluasi target konkret untuk tahun depan",
        "outcomeText": "Rencanamu tahun depan tersusun rapi dan terukur.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "kecerdasan": 3
        }
      }
    ]
  },
  {
    "id": "ptq_lns_01",
    "groups": [
      "lansia"
    ],
    "title": "Menjaga Kebugaran di Usia Senja",
    "prompt": "Pagi-pagi udara komplek terasa sejuk; beberapa tetangga sebaya rutin berjalan pagi bersama.",
    "choices": [
      {
        "label": "Ikut jalan pagi dan senam ringan bersama warga",
        "outcomeText": "Badan terasa jauh lebih enteng dan pikiran selalu gembira.",
        "tone": "good",
        "stats": {
          "kesehatan": 7,
          "kebahagiaan": 6,
          "repKampung": 4
        }
      },
      {
        "label": "Peregangan santai di teras sambil merawat tanaman",
        "outcomeText": "Rutinitas tenang di rumah membuatmu rileks dan bugar.",
        "tone": "good",
        "stats": {
          "kesehatan": 4,
          "stres": -6,
          "kebahagiaan": 5
        }
      },
      {
        "label": "Banyak rebahan di dalam rumah saja",
        "outcomeText": "Kurang bergerak membuat sendimu makin kaku.",
        "tone": "warn",
        "stats": {
          "kesehatan": -6,
          "stres": 2
        }
      }
    ]
  },
  {
    "id": "ptq_lns_02",
    "groups": [
      "lansia"
    ],
    "title": "Jadwal Kontrol Kesehatan Berkala",
    "prompt": "Sudah waktunya kontrol kesehatan rutin di puskesmas atau klinik langganan.",
    "choices": [
      {
        "label": "Datang kontrol tepat waktu dan ikuti anjuran dokter",
        "outcomeText": "Kesehatanmu terjaga stabil memasuki usia baru.",
        "tone": "good",
        "stats": {
          "kesehatan": 8,
          "stres": -4
        },
        "cash": -150000,
        "cashCat": "Kesehatan",
        "cureIllness": true
      },
      {
        "label": "Minum vitamin saja di rumah dulu",
        "outcomeText": "Kondisimu cukup bertahan untuk sementara.",
        "tone": "normal",
        "stats": {
          "kesehatan": 2
        }
      },
      {
        "label": "Malas antre, tunda saja sampai ada keluhan berat",
        "outcomeText": "Penundaan kontrol membuat keluhan diam-diam menumpuk.",
        "tone": "warn",
        "stats": {
          "kesehatan": -5
        },
        "followup": {
          "chance": 0.6,
          "text": "Akibat menunda kontrol rutin, keluhan kesehatanmu kambuh cukup berat di tahun baru.",
          "tone": "bad",
          "stats": {
            "kesehatan": -12,
            "stres": 6
          },
          "addIllness": "Hipertensi"
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_lns_03",
    "groups": [
      "lansia"
    ],
    "title": "Momen Berkumpul dengan Anak & Keluarga",
    "prompt": "Anak-anak dan keluarga besar sibuk dengan urusan masing-masing menjelang liburan.",
    "choices": [
      {
        "label": "Undang mereka makan masakan rumah favorit bersama",
        "outcomeText": "Ruang makan kembali hangat penuh tawa dan cerita.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 9,
          "repKeluarga": 7,
          "stres": -6
        },
        "cash": -300000,
        "cashCat": "Gaya Hidup",
        "relGroup": "children",
        "relDelta": 7
      },
      {
        "label": "Telepon santai menanyakan kabar tanpa membebani mereka",
        "outcomeText": "Keluarga merasa sangat disayangi dan rutin balik menghubungi.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "stres": -4
        },
        "relGroup": "children",
        "relDelta": 5
      },
      {
        "label": "Diam saja menunggu mereka menghubungi lebih dulu",
        "outcomeText": "Rasa sepi sempat menyergap saat rumah terasa terlalu sunyi.",
        "tone": "warn",
        "stats": {
          "kebahagiaan": -5,
          "stres": 4
        }
      }
    ]
  },
  {
    "id": "ptq_lns_04",
    "groups": [
      "lansia"
    ],
    "title": "Mengisi Waktu Luang Harian",
    "prompt": "Waktu senggangmu kini jauh lebih panjang daripada masa muda dulu.",
    "choices": [
      {
        "label": "Tekuni hobi berkebun, membaca, atau menulis catatan hidup",
        "outcomeText": "Hari-harimu terasa hidup dan ingatanmu tetap tajam.",
        "tone": "good",
        "stats": {
          "kecerdasan": 5,
          "kebahagiaan": 7,
          "stres": -6
        }
      },
      {
        "label": "Aktif di kegiatan sosial dan ibadah lingkungan RT",
        "outcomeText": "Kehadiranmu menjadi teladan dan dihormati warga.",
        "tone": "good",
        "stats": {
          "keimanan": 7,
          "repKampung": 7,
          "kebahagiaan": 6
        }
      },
      {
        "label": "Nikmati masa santai menonton acara favorit di rumah",
        "outcomeText": "Hidup terasa tenang tanpa banyak tekanan.",
        "tone": "normal",
        "stats": {
          "stres": -5,
          "kebahagiaan": 4
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_lns_05",
    "groups": [
      "lansia"
    ],
    "title": "Mengatur Aset & Wasiat Keluarga",
    "prompt": "Kamu menimbang pentingnya keterbukaan soal dokumen dan rencana keluarga agar kelak semuanya rukun.",
    "choices": [
      {
        "label": "Rapikan dokumen penting dan bicarakan tenang dengan keluarga",
        "outcomeText": "Semua pihak merasa tenang dan tidak ada kekhawatiran di kemudian hari.",
        "tone": "good",
        "stats": {
          "disiplin": 5,
          "repKeluarga": 6,
          "stres": -5
        }
      },
      {
        "label": "Catat rapi sendiri dulu di buku pribadi",
        "outcomeText": "Segala catatan tersimpan aman di laci rumah.",
        "tone": "normal",
        "stats": {
          "disiplin": 3
        }
      }
    ]
  },
  {
    "id": "ptq_lns_06",
    "groups": [
      "lansia"
    ],
    "title": "Pola Makan di Usia Lanjut",
    "prompt": "Hidangan bersantan dan gorengan di meja acara keluarga tampak sangat menggoda.",
    "choices": [
      {
        "label": "Pilih porsi kecil, perbanyak sayur, buah, dan air putih",
        "outcomeText": "Tubuhmu tetap ringan dan keluhan kesehatan jauh berkurang.",
        "tone": "good",
        "stats": {
          "kesehatan": 7,
          "disiplin": 4
        }
      },
      {
        "label": "Cicipi secukupnya agar tetap menikmati suasana",
        "outcomeText": "Kamu tetap bahagia tanpa berlebihan.",
        "tone": "normal",
        "stats": {
          "kebahagiaan": 4
        }
      },
      {
        "label": "Makan lahap sepuasnya mumpung acara ramai",
        "outcomeText": "Rasanya nikmat sekali, tapi esoknya tengkuk terasa kaku.",
        "tone": "warn",
        "stats": {
          "kebahagiaan": 5,
          "kesehatan": -6
        }
      }
    ]
  },
  {
    "id": "ptq_lns_07",
    "groups": [
      "lansia"
    ],
    "title": "Undangan Reuni & Kumpul Teman Lama",
    "prompt": "Beberapa sahabat lama mengundang ngopi santai di kedai dekat taman kota.",
    "choices": [
      {
        "label": "Datang memenuhi undangan sambil membawa oleh-oleh kecil",
        "outcomeText": "Pertemuan penuh nostalgia menghangatkan hatimu sepanjang bulan.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 9,
          "stres": -7
        },
        "cash": -120000,
        "cashCat": "Gaya Hidup",
        "relGroup": "friends",
        "relDelta": 7
      },
      {
        "label": "Ajak mereka mampir ke rumah saja agar tidak terlalu capek",
        "outcomeText": "Suasana santai di beranda rumah membuat obrolan makin akrab.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "kesehatan": 2
        },
        "relGroup": "friends",
        "relDelta": 5
      }
    ]
  },
  {
    "id": "ptq_lns_08",
    "groups": [
      "lansia"
    ],
    "title": "Belajar Teknologi Baru dari Generasi Muda",
    "prompt": "Anak muda di sekitar menawarkan mengajari fitur ponsel terbaru agar komunikasi makin mudah.",
    "choices": [
      {
        "label": "Antusias belajar pelan-pelan sampai paham",
        "outcomeText": "Kamu makin mandiri dan lancar bertukar kabar dengan keluarga.",
        "tone": "good",
        "stats": {
          "kecerdasan": 5,
          "kebahagiaan": 5
        }
      },
      {
        "label": "Cukup pakai fitur telepon dan pesan dasar saja",
        "outcomeText": "Yang penting tetap bisa berkabar dengan mudah.",
        "tone": "normal",
        "stats": {
          "stres": -2
        }
      }
    ]
  },
  {
    "id": "ptq_lns_09",
    "groups": [
      "lansia"
    ],
    "title": "Menyikapi Masalah Kecil Tetangga",
    "prompt": "Warga muda di sekitar meminta saranmu menengahi perbedaan pendapat soal acara kampung.",
    "choices": [
      {
        "label": "Beri nasihat bijak yang menyejukkan kedua pihak",
        "outcomeText": "Warga sangat menghormati kebijaksanaanmu.",
        "tone": "good",
        "stats": {
          "repKampung": 8,
          "empati": 5,
          "kebahagiaan": 6
        }
      },
      {
        "label": "Dengarkan saja dan serahkan keputusan ke pengurus muda",
        "outcomeText": "Kamu menjaga ketenangan tanpa ikut pusing.",
        "tone": "normal",
        "stats": {
          "stres": -3
        }
      }
    ],
    "cond": {
      "inIndonesia": true
    }
  },
  {
    "id": "ptq_lns_10",
    "groups": [
      "lansia"
    ],
    "title": "Berbagi Cerita & Doa Akhir Tahun",
    "prompt": "Malam pergantian tahun terasa hening dan damai di rumah.",
    "choices": [
      {
        "label": "Isi dengan doa syukur dan menyapa hangat orang-orang tersayang",
        "outcomeText": "Kedamaian batin menyelimuti langkahmu memasuki usia baru.",
        "tone": "good",
        "stats": {
          "keimanan": 7,
          "kebahagiaan": 8,
          "stres": -7
        }
      },
      {
        "label": "Tidur lebih awal agar bangun pagi dalam keadaan bugar",
        "outcomeText": "Kamu menyambut pagi tahun baru dengan tubuh segar.",
        "tone": "good",
        "stats": {
          "kesehatan": 6,
          "stres": -5
        }
      }
    ]
  },
  {
    "id": "ptq_ab_01",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Batas Jam Kerja Visa Pelajar",
    "prompt": "Restoran dekat kampus menawarkan lembur melebihi batas jam kerja visa pelajar minggu ini dengan bayaran lumayan.",
    "cond": {
      "inAbroadCollege": true
    },
    "choices": [
      {
        "label": "Patuhi batas jam visa agar izin tinggal aman",
        "outcomeText": "Status visamu tetap bersih dan kamu masih bisa fokus kuliah.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "integritas": 5,
          "stres": -2
        }
      },
      {
        "label": "Ambil shift ekstra diam-diam demi uang tambahan",
        "outcomeText": "Uang masuk lebih banyak, namun risiko pemeriksaan imigrasi menghantuimu.",
        "tone": "warn",
        "stats": {
          "stres": 8
        },
        "cash": 1800000,
        "cashCat": "Gaji",
        "followup": {
          "chance": 0.4,
          "text": "Inspeksi imigrasi menemukan pelanggaran jam kerja visa; kamu mendapat peringatan keras deportasi dan denda.",
          "tone": "bad",
          "stats": {
            "stres": 14,
            "kebahagiaan": -10
          },
          "cash": -2500000,
          "cashCat": "Tilang"
        }
      }
    ]
  },
  {
    "id": "ptq_ab_02",
    "groups": [
      "dewasa_muda"
    ],
    "title": "Rindu Kampung Halaman & Culture Shock",
    "prompt": "Perbedaan budaya dan cuaca di luar negeri mulai terasa berat sepanjang semester ini.",
    "cond": {
      "inAbroadCollege": true
    },
    "choices": [
      {
        "label": "Aktif di komunitas PPI dan rutin telepon keluarga",
        "outcomeText": "Dukungan sesama perantau membuatmu kembali semangat belajar.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 7,
          "stres": -6,
          "empati": 3
        }
      },
      {
        "label": "Paksakan diri berbaur di Orientation Week & klub lokal",
        "outcomeText": "Awalnya canggung, namun jaringan internasionalmu melebar pesat.",
        "tone": "good",
        "stats": {
          "kecerdasan": 4,
          "kebahagiaan": 4,
          "stres": 2
        }
      }
    ]
  },
  {
    "id": "ptq_ab_03",
    "groups": [
      "dewasa",
      "dewasa_muda"
    ],
    "title": "Adaptasi Hidup sebagai Ekspat",
    "prompt": "Biaya hidup dan aturan pajak negara rantau menuntut pengelolaan uang yang jauh lebih rapi.",
    "cond": {
      "isAbroad": true
    },
    "choices": [
      {
        "label": "Catat anggaran rutin & pelajari aturan izin tinggal setempat",
        "outcomeText": "Keuanganmu di negeri orang tetap stabil dan terkendali.",
        "tone": "good",
        "stats": {
          "disiplin": 6,
          "stres": -4
        }
      },
      {
        "label": "Ikut komunitas diaspora untuk berbagi info kerja & tempat tinggal",
        "outcomeText": "Kamu mendapat banyak tips praktis sekaligus teman baru.",
        "tone": "good",
        "stats": {
          "kebahagiaan": 6,
          "stres": -3
        }
      }
    ]
  }
];

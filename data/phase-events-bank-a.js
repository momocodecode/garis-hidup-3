// Bank Kejadian Interaktif Fase Balita, SD, SMP, SMA (32 kejadian per fase = 128 kejadian)
// Narasi konsisten "aku/-ku", setiap pilihan punya petunjuk biaya/risiko, hasil cerita,
// perubahan stat/uang, kondisi dinamis, dan rantai dampak lintas tahun.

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

export const PHASE_EVENTS_A = [
  // =========================================================================
  // FASE 1: BALITA (0–5 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('bal_01', 'balita', 'keluarga', 'Menara Balok Kayu',
    'Di karpet ruang tengah, balok warna-warniku selalu roboh di susunan kelima. {ayah} duduk memperhatikanku dari sofa.',
    [
      ch('Susun pelan dari dasar yang lebar', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'Aku mencoba lagi dengan sabar sampai menara balokku berdiri tinggi. Ayah bertepuk tangan bangga.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 4, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 4, addFlag: 'balita_tekun',
          chain: { eventId: 'chain_balita_rakit_sd', delayYears: 5, summary: 'rajin menyusun balok tanpa menyerah' } }),
      ch('Lempar baloknya lalu minta gendong', 'Gratis · Risiko disiplin turun',
        'Aku kesal dan melempar balok ke bantal. Ayah memelukku sambil menenangkan pelan.',
        { tone: 'warn', stats: { kebahagiaan: 2, disiplin: -3 }, relGroup: 'parents', relDelta: -1 })
    ]),
  ev('bal_02', 'balita', 'kesehatan', 'Sendok Sayur Bayam',
    'Siang ini {ibu} menyuapiku sayur bayam hangat, tapi aromanya terasa asing di lidahku.',
    [
      ch('Telan pelan sampai mangkuk habis', 'Gratis · Risiko rendah · +Sehat',
        'Meski sempat mengernyit, aku menghabiskan sayurku. Ibu langsung mencium keningku lega.',
        { tone: 'good', stats: { kesehatan: 5, disiplin: 3, kebahagiaan: 2 }, relGroup: 'parents', relDelta: 4, addFlag: 'suka_sayur' }),
      ch('Tutup mulut rapat dan minta kerupuk saja', 'Gratis · Risiko daya tahan turun',
        'Aku menggeleng keras sampai ibu mengalah memberi nasi dan kerupuk. Perutku kenyang, tapi gizinya kurang lengkap.',
        { tone: 'warn', stats: { kesehatan: -3, kebahagiaan: 3, disiplin: -2 } })
    ], { minAge: 2 }),
  ev('bal_03', 'balita', 'pertemanan', 'Rebutan Ayunan Taman',
    'Di taman dekat rumah, ada anak sebaya menatap ayunan yang sedang kunaiki sambil memegang tangan ibunya.',
    [
      ch('Ajak main bergantian dengan ramah', 'Gratis · Risiko rendah · +Bahagia, +Empati',
        'Aku turun sebentar dan memberinya giliran. Kami malah tertawa bareng sampai sore.',
        { tone: 'good', stats: { kebahagiaan: 6, empati: 5 }, addFlag: 'balita_ramah',
          chain: { eventId: 'chain_teman_taman_sd', delayYears: 4, summary: 'mau berbagi ayunan di taman' } }),
      ch('Pegang rantai ayunan erat-erat tak mau turun', 'Gratis · Risiko canggung dengan warga',
        'Aku terus berayun tanpa peduli. Anak itu akhirnya pergi sambil murung.',
        { tone: 'warn', stats: { empati: -4, kebahagiaan: 1 } })
    ], { minAge: 2 }),
  ev('bal_04', 'balita', 'keluarga', 'Lampu Mati Saat Hujan',
    'Petir menyambar keras dan seluruh rumah mendadak gelap gulita. {ibu} menyalakan lilin di meja makan.',
    [
      ch('Main bayangan tangan di dinding bareng keluarga', 'Gratis · Risiko rendah · +Bahagia, +Kreatif',
        'Aku membuat bentuk burung dan kelinci di dinding. Rasa takutku berubah jadi tawa hangat.',
        { tone: 'good', stats: { kebahagiaan: 6, kreativitas: 5 }, relGroup: 'parents', relDelta: 5 }),
      ch('Menangis kencang di balik selimut', 'Gratis · Risiko lelah',
        'Aku terus terisak sampai listrik kembali menyala satu jam kemudian.',
        { tone: 'warn', stats: { kebahagiaan: -4, kesehatan: -1 } })
    ]),
  ev('bal_05', 'balita', 'lingkungan', 'Anak Kucing Basah di Teras',
    'Seekor anak kucing kampung mengeong pelan berteduh di bawah kursi teras rumahku.',
    [
      ch('Minta izin ibu memberi sedikit ikan dan kardus', 'Gratis · Risiko rendah · +Empati',
        'Ibu tersenyum dan membantuku menyiapkan kardus kering. Anak kucing itu mendengkur halus di dekatku.',
        { tone: 'good', stats: { kebahagiaan: 6, empati: 6 }, relGroup: 'parents', relDelta: 3, addFlag: 'sayang_hewan' }),
      ch('Usir pelan karena takut dicakar', 'Gratis · Aman · Tanpa risiko',
        'Aku mundur ke dalam rumah dan menutup pintu kasa agar aman.',
        { tone: 'normal', stats: { kesehatan: 1 } })
    ]),
  ev('bal_06', 'balita', 'keluarga', 'Buku Cerita Sebelum Tidur',
    'Malam sudah larut, tapi mataku belum mengantuk. Ada buku bergambar dongeng Nusantara di rak kecilku.',
    [
      ch('Minta dibacakan sambil ikut mengeja gambar', 'Gratis · Risiko rendah · +Cerdas',
        'Aku mendengarkan kisah Kancil sambil menunjuk huruf-huruf besar hingga terlelap tenang.',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 4, addFlag: 'gemar_baca_dini',
          chain: { eventId: 'chain_suka_baca_sd', delayYears: 4, summary: 'rajin dibacakan buku cerita sebelum tidur' } }),
      ch('Minta digendong keliling ruangan sampai tertidur', 'Gratis · Risiko orang tua lelah',
        'Aku akhirnya tertidur di bahu orang tuaku meski mereka tampak kelelahan.',
        { tone: 'normal', stats: { kebahagiaan: 3 }, relGroup: 'parents', relDelta: 1 })
    ]),
  ev('bal_07', 'balita', 'kesehatan', 'Sikat Gigi Sebelum Tidur',
    'Pasta gigi rasa stroberi sudah siap di wastafel, tapi aku ingin langsung melompat ke kasur.',
    [
      ch('Sikat gigi rapi sendiri sampai berbusa', 'Gratis · Risiko rendah · +Sehat, +Disiplin',
        'Gigiku bersih mengilap dan tidak ada keluhan sakit gigi sepanjang tahun.',
        { tone: 'good', stats: { kesehatan: 4, disiplin: 4, penampilan: 3 } }),
      ch('Pura-pura sudah sikat gigi lalu sembunyi', 'Gratis · Risiko sakit gigi',
        'Beberapa bulan kemudian gigiku sempat ngilu saat makan es krim.',
        { tone: 'bad', stats: { kesehatan: -4, integritas: -3 } })
    ], { minAge: 2 }),
  ev('bal_08', 'balita', 'keluarga', 'Crayon di Dinding Putih',
    'Kertas gambarku sudah penuh coretan, sedangkan dinding ruang tamu tampak luas dan bersih sekali.',
    [
      ch('Minta kertas koran bekas ke ibu untuk menggambar', 'Gratis · Risiko rendah · +Kreatif',
        'Ibu memberiku selembar kertas kalender bekas yang lebar sekali. Aku bebas menggambar sawah dan gunung.',
        { tone: 'good', stats: { kreativitas: 6, disiplin: 3 }, relGroup: 'parents', relDelta: 4 }),
      ch('Gambar matahari raksasa langsung di tembok', 'Gratis · Risiko dimarahi',
        'Hasil gambarku meriah sekali, tapi ayah harus membeli cat putih baru dan aku dinasihati cukup lama.',
        { tone: 'warn', stats: { kreativitas: 4, kebahagiaan: -2 }, relGroup: 'parents', relDelta: -4 })
    ], { minAge: 2 }),
  ev('bal_09', 'balita', 'lingkungan', 'Tukang Es Dung-Dung Lewat',
    'Bunyi gong kecil tukang es dung-dung terdengar di depan gang saat siang terik.',
    [
      ch('Minta satu cup kecil dan berbagi dengan keluarga', 'Biaya kecil · Risiko rendah · +Bahagia',
        'Es kelapa muda terasa dingin manis di lidah. Semua tertawa karena kumisku penuh krim es.',
        { tone: 'good', stats: { kebahagiaan: 6 }, cash: -10000, cashCat: 'Gaya Hidup', relGroup: 'parents', relDelta: 3 }),
      ch('Tahan diri dan minum air dingin di rumah', 'Gratis · Risiko rendah · +Disiplin',
        'Aku ikut ibu membuat teh manis dingin di dapur, ternyata sama segarnya.',
        { tone: 'good', stats: { disiplin: 4, kesehatan: 2 } })
    ], { minAge: 2 }),
  ev('bal_10', 'balita', 'kesehatan', 'Genangan Air Hujan di Halaman',
    'Hujan reda meninggalkan genangan jernih di halaman depan. Sendal karetku sudah menempel di kaki.',
    [
      ch('Main perahu kertas sebentar lalu langsung mandi hangat', 'Gratis · Risiko rendah · +Bahagia',
        'Perahu kertasku berlayar jauh dan setelah mandi hangat badanku tetap segar.',
        { tone: 'good', stats: { kebahagiaan: 6, kreativitas: 3 } }),
      ch('Cebur-ceburan sampai baju basah kuyup', 'Gratis · Risiko flu/masuk angin',
        'Seru sekali melompat di air, tapi malamnya hidungku mampet dan harus dioles minyak telon.',
        { tone: 'warn', stats: { kebahagiaan: 5, kesehatan: -5 } })
    ], { minAge: 2 }),
  ev('bal_11', 'balita', 'keluarga', 'Kue Lebaran di Meja Tamu',
    'Toples nastar baru saja ditata {ibu} untuk tamu besok pagi, aromanya harum mentega memenuhi rumah.',
    [
      ch('Izin dulu sebelum mencicipi satu butir', 'Gratis · Risiko rendah · +Integritas',
        'Ibu tertawa dan memberiku dua butir nastar hangat langsung dari loyang cadangan.',
        { tone: 'good', stats: { integritas: 5, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 4 }),
      ch('Ambil diam-diam sampai setengah toples', 'Gratis · Risiko sakit perut',
        'Perutku begah kekenyangan dan remah nastar di bajuku langsung membongkar rahasiaku.',
        { tone: 'warn', stats: { kesehatan: -3, integritas: -4 }, relGroup: 'parents', relDelta: -3 })
    ], { minAge: 2, religion: 'Islam' }),
  ev('bal_12', 'balita', 'pertemanan', 'Hari Pertama PAUD / TK',
    'Gerbang kelas penuh hiasan kertas warna-warni, tapi saat {ibu} hendak melangkah keluar, dadaku terasa cemas.',
    [
      ch('Lambaikan tangan dan duduk di kursi depan', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'Bu guru langsung memberiku stiker bintang di punggung tangan karena berani mandiri.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 5, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 4 }),
      ch('Pegang baju ibu erat-erat minta ditunggui di pintu', 'Gratis · Aman · Adaptasi lambat',
        'Ibu duduk di bangku luar selama tiga hari pertama sampai akhirnya aku berani bermain sendiri.',
        { tone: 'normal', stats: { kebahagiaan: 2 }, relGroup: 'parents', relDelta: 2 })
    ], { minAge: 3 }),
  ev('bal_13', 'balita', 'keluarga', 'Merapikan Mainan Sore Hari',
    'Ruang keluarga penuh mobil-mobilan dan boneka berserakan tepat sebelum tamu datang.',
    [
      ch('Masukkan semua ke keranjang sambil bernyanyi', 'Gratis · Risiko rendah · +Disiplin',
        'Dalam lima menit lantai kembali rapi. Tamu yang datang memujiku anak yang rajin.',
        { tone: 'good', stats: { disiplin: 5, kebahagiaan: 3 }, relGroup: 'parents', relDelta: 4 }),
      ch('Kabur ke kamar pura-pura tidur siang', 'Gratis · Risiko disiplin turun',
        'Ibu akhirnya membereskannya sendiri sambil menggeleng pelan.',
        { tone: 'warn', stats: { disiplin: -3 }, relGroup: 'parents', relDelta: -2 })
    ], { minAge: 2 }),
  ev('bal_14', 'balita', 'kesehatan', 'Timbang Berat Badan Posyandu',
    'Kader posyandu menyiapkan kain timbangan gantung dan bubur kacang hijau hangat.',
    [
      ch('Duduk tenang di timbangan lalu makan bubur', 'Gratis · Risiko rendah · +Sehat',
        'Grafik pertumbuhanku di buku KMS naik hijau sempurna dan buburnya manis sekali.',
        { tone: 'good', stats: { kesehatan: 5, kebahagiaan: 4 } }),
      ch('Meronta ketakutan melihat kain timbangan', 'Gratis · Risiko cemas',
        'Aku menangis kencang sampai harus ditimbang sambil digendong ibu.',
        { tone: 'normal', stats: { kebahagiaan: -2, kesehatan: 2 } })
    ]),
  ev('bal_15', 'balita', 'keuangan', 'Celengan Ayam Tanah Liat',
    '{ayah} memberiku celengan ayam merah dan beberapa koin receh berkilau.',
    [
      ch('Masukkan semua koin ke celengan setiap hari', 'Gratis · Risiko rendah · +Hemat, +Tabungan',
        'Bunyi koin jatuh di celengan jadi kebiasaan favoritku. Tabungan kecilku mulai terkumpul.',
        { tone: 'good', stats: { disiplin: 5, kebahagiaan: 3 }, cash: 25000, cashCat: 'Pemberian Keluarga', addFlag: 'rajin_celengan',
          chain: { eventId: 'chain_celengan_penuh_sd', delayYears: 5, summary: 'rajin mengisi celengan sejak balita' } }),
      ch('Tukarkan langsung ke warung untuk permen', 'Gratis · +Bahagia sesaat, -Disiplin',
        'Aku senang sekali mengulum permen warna-warni, tapi celenganku masih ringan.',
        { tone: 'normal', stats: { kebahagiaan: 4, disiplin: -2 } })
    ], { minAge: 2 }),
  ev('bal_16', 'balita', 'keluarga', 'Bantu Menyiram Tanaman Pagi',
    'Ember kecil dan gayung plastik sudah disiapkan di teras dekat pot melati dan cabai.',
    [
      ch('Siram tiap pot pelan-pelan', 'Gratis · Risiko rendah · +Sehat, +Empati',
        'Daun melati tampak segar berkilau terkena sinar matahari pagi, dan aku belajar merawat makhluk hidup.',
        { tone: 'good', stats: { kesehatan: 3, empati: 4, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 3 }),
      ch('Semprot-semprot air ke udara seperti hujan buatan', 'Gratis · Risiko basah kuyup',
        'Terasku jadi banjir kecil, tapi tawaku membuat suasana pagi tetap ceria.',
        { tone: 'normal', stats: { kebahagiaan: 5, disiplin: -1 } })
    ], { minAge: 2 }),
  ev('bal_17', 'balita', 'pertemanan', 'Lomba Mewarnai di Kelurahan',
    'Panitia kelurahan mengadakan lomba mewarnai gratis untuk balita dengan hadiah sekotak pensil warna.',
    [
      ch('Ikut duduk rapi dan warnai sampai selesai', 'Gratis · Risiko rendah · +Kreatif, +Bahagia',
        'Meski warnaku sedikit keluar garis, aku pulang membawa piagam kecil dan es krim.',
        { tone: 'good', stats: { kreativitas: 6, kebahagiaan: 6, kecerdasan: 2 } }),
      ch('Malu dan hanya menonton dari pangkuan', 'Gratis · Aman · Tanpa tekanan',
        'Aku menikmati suasana ramai dari pinggir tenda sambil makan pisang goreng.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ], { minAge: 3 }),
  ev('bal_18', 'balita', 'kesehatan', 'Tidur Siang yang Sulit',
    'Jarum jam menunjuk pukul satu siang. Mataku masih segar ingin main mobil-mobilan.',
    [
      ch('Ikut rebahan sebentar sambil memeluk guling', 'Gratis · Risiko rendah · +Sehat',
        'Tidur siang satu jam membuat sore hariku penuh tenaga dan tidak rewel.',
        { tone: 'good', stats: { kesehatan: 4, kebahagiaan: 3, disiplin: 2 } }),
      ch('Lanjut main sampai sore tanpa istirahat', 'Gratis · Risiko rewel malam',
        'Menjelang magrib badanku terlalu lelah hingga mudah menangis.',
        { tone: 'warn', stats: { kesehatan: -2, kebahagiaan: -3 } })
    ]),
  ev('bal_19', 'balita', 'keluarga', 'Foto Studio Keluarga',
    'Keluarga mengajakku berfoto bersama memakai baju batik seragam di studio foto dekat alun-alun.',
    [
      ch('Tersenyum lebar menghadap kamera', 'Gratis · Risiko rendah · +Penampilan, +Bahagia',
        'Jepretan pertama langsung bagus! Foto itu dipajang besar di dinding ruang tamu.',
        { tone: 'good', stats: { kebahagiaan: 6, penampilan: 4 }, relGroup: 'parents', relDelta: 5 }),
      ch('Pasang gaya cemberut lucu', 'Gratis · Risiko foto unik',
        'Semua tertawa setiap melihat foto cemberutku yang tetap ikut dicetak di album.',
        { tone: 'normal', stats: { kebahagiaan: 4 } })
    ]),
  ev('bal_20', 'balita', 'lingkungan', 'Sepeda Roda Tiga di Gang',
    'Sore hari jalan gang cukup sepi dan sepeda roda tigaku sudah menanti di depan pintu.',
    [
      ch('Kayuh pelan mengikuti arahan ayah', 'Gratis · Risiko rendah · +Sehat, +Atletisme',
        'Kakiku makin kuat mengayuh dan aku berhasil memutar balik tanpa jatuh.',
        { tone: 'good', stats: { kesehatan: 5, kebahagiaan: 5 }, relGroup: 'parents', relDelta: 3 }),
      ch('Ngebut menuruni jalan miring kecil', 'Gratis · Risiko lutut lecet',
        'Roda depanku oleng dan lututku sempat lecet sedikit, tapi aku jadi belajar berhati-hati.',
        { tone: 'warn', stats: { kesehatan: -3, kebahagiaan: 2, disiplin: 2 } })
    ], { minAge: 2 }),
  ev('bal_21', 'balita', 'keluarga', 'Mengucapkan Terima Kasih',
    'Tetangga sebelah rumah memberiku dua potong kue pukis hangat lewat pagar.',
    [
      ch('Terima dengan tangan kanan dan ucapkan terima kasih', 'Gratis · Risiko rendah · +Sopan, +Reputasi',
        'Tetanggaku tersenyum lebar memuji sopan santunku pada {ibu}.',
        { tone: 'good', stats: { kebahagiaan: 4, integritas: 4 }, relGroup: 'parents', relDelta: 4 }),
      ch('Langsung ambil lalu lari ke dalam rumah', 'Gratis · Risiko ditegur sopan santun',
        'Ibu mengingatkanku pelan agar selalu mengucapkan terima kasih saat diberi sesuatu.',
        { tone: 'normal', stats: { disiplin: -2 } })
    ], { minAge: 2 }),
  ev('bal_22', 'balita', 'pertemanan', 'Bermain Pasir di Halaman',
    'Ada tumpukan pasir bersih sisa renovasi kecil di halaman belakang. Beberapa anak tetangga mengajak membuat istana.',
    [
      ch('Ikut bangun istana pasir lalu cuci tangan bersih', 'Gratis · Risiko rendah · +Kreatif, +Bahagia',
        'Istana pasir kami jadi paling tinggi dan setelah cuci tangan pakai sabun aku tetap sehat.',
        { tone: 'good', stats: { kebahagiaan: 6, kreativitas: 4 } }),
      ch('Main pasir sambil makan camilan tanpa cuci tangan', 'Gratis · Risiko sakit perut',
        'Malamnya perutku mulas dan ibu harus memberiku oralit.',
        { tone: 'bad', stats: { kesehatan: -5, kebahagiaan: -2 } })
    ], { minAge: 2 }),
  ev('bal_23', 'balita', 'keluarga', 'Lagu Anak di Radio / TV',
    'Lagu anak-anak ceria berkumandang dari ruang keluarga. Iramanya enak sekali diikuti.',
    [
      ch('Ikut bernyanyi dan bertepuk sesuai ketukan', 'Gratis · Risiko rendah · +Bahagia, +Kreatif',
        'Suaraku nyaring penuh semangat, keluarga ikut bertepuk tangan mengikuti irama.',
        { tone: 'good', stats: { kebahagiaan: 6, kreativitas: 5, kecerdasan: 2 } }),
      ch('Duduk tenang mendengarkan sambil menggambar', 'Gratis · Risiko rendah · +Cerdas',
        'Aku menyimak liriknya diam-diam dan cepat menghafal kata-kata baru.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 2 } })
    ]),
  ev('bal_24', 'balita', 'kesehatan', 'Potong Rambut Pertama Kali',
    'Suara mesin cukur di tukang pangkas rambut dekat pasar terdengar berdengung di dekat telingaku.',
    [
      ch('Duduk manis menatap cermin sampai selesai', 'Biaya kecil · Risiko rendah · +Penampilan',
        'Potongan rambutku rapi sekali! Tukang cukur memberiku permen karena tidak menangis.',
        { tone: 'good', stats: { penampilan: 6, disiplin: 3, kebahagiaan: 3 }, cash: -15000, cashCat: 'Gaya Hidup' }),
      ch('Gelisah menoleh ke mana-mana', 'Biaya kecil · Risiko potongan kurang rata',
        'Hasil poniku agak miring sedikit, tapi ibu bilang tetap menggemaskan.',
        { tone: 'normal', stats: { penampilan: -2, kebahagiaan: 1 }, cash: -15000, cashCat: 'Gaya Hidup' })
    ], { minAge: 2 }),
  ev('bal_25', 'balita', 'keluarga', 'Belajar Memakai Sepatu Sendiri',
    'Kami hendak pergi berkunjung ke rumah nenek. Sepatu perekatku sudah tergeletak di dekat pintu.',
    [
      ch('Coba pasang sendiri sampai pas kanan-kirinya', 'Gratis · Risiko rendah · +Disiplin',
        'Meski sempat tertukar sekali, akhirnya aku berhasil memasang sepatuku sendiri dengan bangga.',
        { tone: 'good', stats: { disiplin: 5, kecerdasan: 2, kebahagiaan: 4 } }),
      ch('Sodorkan kaki minta dipasangkan cepat', 'Gratis · Aman · Cepat selesai',
        'Kami berangkat tepat waktu tanpa repot.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ], { minAge: 3 }),
  ev('bal_26', 'balita', 'lingkungan', 'Pasar Malam Dekat Alun-Alun',
    'Lampu warna-warni pasar malam menyala terang. Ada komidi putar kayu dan penjual balon karakter.',
    [
      ch('Naik komidi putar sambil melambai ke ayah dan ibu', 'Biaya kecil · Risiko rendah · +Bahagia',
        'Angin malam dan lampu berkilau membuatku tersenyum lebar sepanjang perjalanan pulang.',
        { tone: 'good', stats: { kebahagiaan: 8 }, cash: -20000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: 4 }),
      ch('Jalan-jalan melihat lampu saja sambil makan jagung bakar', 'Biaya sangat kecil · +Bahagia, +Sehat',
        'Jagung bakar manis hangat dinikmati bersama di bangku alun-alun terasa sangat akrab.',
        { tone: 'good', stats: { kebahagiaan: 6, kesehatan: 2 }, cash: -10000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: 3 })
    ], { minAge: 2 }),
  ev('bal_27', 'balita', 'keluarga', 'Mengenal Huruf dan Angka',
    'Kartu bergambar huruf A sampai Z tersebar di meja rendah ruang tengah.',
    [
      ch('Ikut tebak-tebakan gambar dengan antusias', 'Gratis · Risiko rendah · +Cerdas',
        'Aku cepat mengenali nama buah dan hewan pada kartu huruf itu.',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 3 }, addFlag: 'cepat_baca' }),
      ch('Susun kartunya jadi jalanan mobil-mobilan', 'Gratis · Risiko rendah · +Kreatif',
        'Kartu hurufku berubah jadi jalan tol imajinasi yang panjang sekali.',
        { tone: 'good', stats: { kreativitas: 5, kebahagiaan: 5 } })
    ], { minAge: 3 }),
  ev('bal_28', 'balita', 'kesehatan', 'Minum Air Putih Cukup',
    'Cuaca kemarau cukup panas dan botol minum bergambarku masih penuh di meja.',
    [
      ch('Rajin minum air putih tiap selesai bermain', 'Gratis · Risiko rendah · +Sehat',
        'Tenggorokanku tetap segar dan aku terhindar dari radang panas dalam.',
        { tone: 'good', stats: { kesehatan: 5, disiplin: 2 } }),
      ch('Hanya mau minum sirup manis terus-menerus', 'Gratis · Risiko batuk/radang',
        'Beberapa hari kemudian tenggorokanku gatal dan mulai batuk kering.',
        { tone: 'warn', stats: { kesehatan: -4, kebahagiaan: 2 } })
    ], { minAge: 2 }),
  ev('bal_29', 'balita', 'keluarga', 'Kunjungan Kakek dan Nenek',
    'Kakek dan nenek datang dari kampung membawa oleh-oleh buah rambutan dan keripik singkong.',
    [
      ch('Cium tangan dan duduk mendengarkan cerita zaman dulu', 'Gratis · Risiko rendah · +Bahagia, +Relasi',
        'Kakek tertawa senang dan menyelipkan uang jajan kecil ke sakuku.',
        { tone: 'good', stats: { kebahagiaan: 7, empati: 4 }, cash: 25000, cashCat: 'Pemberian Keluarga', relGroup: 'parents', relDelta: 4 }),
      ch('Malu bersembunyi di belakang pintu dulu', 'Gratis · Aman · Adaptasi pelan',
        'Baru setelah satu jam aku berani ikut makan rambutan bersama di ruang tengah.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ], { minAge: 2 }),
  ev('bal_30', 'balita', 'pertemanan', 'Berbagi Biskuit dengan Teman',
    'Aku membawa sebungkus biskuit cokelat saat bermain sore. Temanku belum sempat makan siang.',
    [
      ch('Bagi separuh bungkus untuk dimakan bersama', 'Gratis · Risiko rendah · +Empati, +Bahagia',
        'Kami duduk berjejer di teras sambil mengunyah biskuit. Rasanya jadi dua kali lebih enak.',
        { tone: 'good', stats: { kebahagiaan: 6, empati: 6 } }),
      ch('Habiskan sendiri di pojokan', 'Gratis · Risiko kurang akrab',
        'Perutku kenyang, tapi teman bermainku cepat pulang lebih awal.',
        { tone: 'normal', stats: { empati: -3 } })
    ], { minAge: 2 }),
  ev('bal_31', 'balita', 'lingkungan', 'Hujan Pertama di Musim Penghujan',
    'Aroma tanah basah menyeruak masuk jendela saat gerimis pertama turun di sore hari.',
    [
      ch('Minum teh hangat dan belajar melipat perahu kertas', 'Gratis · Risiko rendah · +Kreatif, +Sehat',
        'Ibu mengajariku melipat perahu dan burung kertas yang rapi di meja tamu.',
        { tone: 'good', stats: { kreativitas: 5, kebahagiaan: 5, kesehatan: 2 }, relGroup: 'parents', relDelta: 3 }),
      ch('Berlari-lari di teras licin', 'Gratis · Risiko terpeleset',
        'Aku sempat terpeleset kecil di ubin basah, untung hanya memar ringan.',
        { tone: 'warn', stats: { kesehatan: -3, kebahagiaan: 2 } })
    ], { minAge: 2 }),
  ev('bal_32', 'balita', 'keluarga', 'Bantu Ibu Memilih Sayur di Dapur',
    'Di meja dapur ada tumpukan buncis dan wortel yang baru dibeli dari tukang sayur keliling.',
    [
      ch('Ikut memilah daun yang segar bersama ibu', 'Gratis · Risiko rendah · +Cerdas, +Relasi',
        'Ibu mengajariku nama-nama bumbu dapur sambil bercanda. Sore itu sup wortelnya terasa paling nikmat.',
        { tone: 'good', stats: { kecerdasan: 3, kebahagiaan: 5, disiplin: 3 }, relGroup: 'parents', relDelta: 5 }),
      ch('Main sendok panci sampai berisik', 'Gratis · Risiko bikin pusing',
        'Dapur jadi seperti konser drum mini yang membuat ibu tertawa sekaligus geleng kepala.',
        { tone: 'normal', stats: { kreativitas: 3, kebahagiaan: 4 } })
    ], { minAge: 2 }),

  // =========================================================================
  // FASE 2: SD (6–12 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('sd_01', 'sd', 'sekolah', 'Jadwal Piket Kelas Pagi',
    'Hari ini giliranku piket menyapu kelas, tapi teman sekelompokku belum datang sementara bel sudah hampir berbunyi.',
    [
      ch('Sapu kelas dan bersihkan papan tulis sendiri dulu', 'Gratis · Risiko sedikit lelah · +Disiplin',
        'Bu guru memujiku di depan kelas karena kelas sudah bersih dan wangi saat pelajaran dimulai.',
        { tone: 'good', stats: { disiplin: 6, integritas: 4, stres: 2 }, addFlag: 'sd_rajin_piket',
          chain: { eventId: 'chain_sd_ketua_kelas_smp', delayYears: 3, summary: 'selalu bertanggung jawab saat piket SD' } }),
      ch('Tunggu saja sampai teman piket datang', 'Gratis · Risiko ditegur guru',
        'Bel berbunyi saat kelas masih berdebu dan seluruh regu piket mendapat nasihat dari wali kelas.',
        { tone: 'warn', stats: { disiplin: -4, kebahagiaan: -3 } })
    ]),
  ev('sd_02', 'sd', 'pertemanan', 'Teman Lupa Membawa Pensil',
    'Saat ulangan harian Matematika hendak dimulai, teman sebangkuku panik karena kotak pensilnya tertinggal di rumah.',
    [
      ch('Pinjamkan pensil cadanganku dengan senang hati', 'Gratis · Risiko rendah · +Empati, +Relasi',
        'Ia tampak sangat lega dan sepulang sekolah membalasnya dengan berbagi gorengan hangat.',
        { tone: 'good', stats: { empati: 6, kebahagiaan: 5 }, relGroup: 'friends', relDelta: 8, addFlag: 'bantu_teman_sd',
          chain: { eventId: 'chain_teman_sd_reuni', delayYears: 12, summary: 'meminjamkan pensil & menolong teman sebangku di SD' } }),
      ch('Bilang tidak punya cadangan biar fokus sendiri', 'Gratis · Aman · Risiko teman kecewa',
        'Aku mengerjakan ulangan dengan tenang, tapi suasana bangku kami jadi agak kaku.',
        { tone: 'normal', stats: { empati: -3, kecerdasan: 1 } })
    ]),
  ev('sd_03', 'sd', 'keuangan', 'Uang Jajan & Stiker Koleksi',
    'Di depan gerbang SD, pedagang mainan menjual album stiker hologram yang sedang jadi tren satu kelas.',
    [
      ch('Beli satu bungkus saja, sisanya kutabung', 'Biaya kecil · Seimbang · +Bahagia, +Disiplin',
        'Aku tetap ikut seru bertukar stiker dengan teman sambil menjaga tabunganku utuh.',
        { tone: 'good', stats: { kebahagiaan: 5, disiplin: 4 }, cash: -15000, cashCat: 'Gaya Hidup' }),
      ch('Borong banyak bungkus biar cepat lengkap', 'Biaya sedang · Risiko boros',
        'Banyak stiker kembar yang kudapat dan uang sakuku langsung menipis drastis.',
        { tone: 'warn', stats: { kebahagiaan: 4, disiplin: -4 }, cash: -75000, cashCat: 'Gaya Hidup' }),
      ch('Tidak beli, simpan semua uang sakuku', 'Gratis · +Tabungan, -Bahagia sedikit',
        'Celenganku bertambah berat dan aku merasa bangga bisa menahan godaan.',
        { tone: 'good', stats: { disiplin: 6, kebahagiaan: -1 }, cash: 25000, cashCat: 'Lainnya', addFlag: 'sd_hemat' })
    ]),
  ev('sd_04', 'sd', 'sekolah', 'Maju Membaca Puisi di Depan Kelas',
    'Wali kelas mencari sukarelawan untuk membacakan puisi karya sendiri di acara peringatan Hari Pendidikan.',
    [
      ch('Angkat tangan dan berlatih keras di rumah', 'Gratis · Risiko gugup · +Cerdas, +Percaya diri',
        'Suaraku lantang dan penuh penghayatan! Satu sekolah memberi tepuk tangan meriah.',
        { tone: 'good', stats: { kecerdasan: 5, kebahagiaan: 8, penampilan: 4, stres: 3 }, addFlag: 'sd_berani_tampil',
          chain: { eventId: 'chain_sd_panggung_sma', delayYears: 6, summary: 'berani tampil membaca puisi di depan sekolah saat SD' } }),
      ch('Menunduk diam menunggu teman lain maju', 'Gratis · Aman · Tanpa stres',
        'Aku menonton dengan tenang dari bangku tengah tanpa deg-degan.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sd_05', 'sd', 'kesehatan', 'Jajanan Warna Mencolok di Gerbang',
    'Ada minuman serbuk warna neon dan cilok saus merah menyala dijual murah meriah di luar pagar.',
    [
      ch('Pilih makan bekal sehat dari rumah', 'Gratis · Risiko rendah · +Sehat',
        'Perutku kenyang aman dengan nasi goreng buatan ibu dan tidak ikut sakit perut.',
        { tone: 'good', stats: { kesehatan: 5, disiplin: 3 }, relGroup: 'parents', relDelta: 3 }),
      ch('Beli jajanan warna mencolok bareng teman', 'Biaya kecil · Risiko sakit perut/radang',
        'Rasanya pedas gurih, tapi besoknya aku sempat radang tenggorokan dan harus banyak minum air hangat.',
        { tone: 'warn', stats: { kebahagiaan: 4, kesehatan: -6 }, cash: -10000, cashCat: 'Gaya Hidup' })
    ]),
  ev('sd_06', 'sd', 'keluarga', 'PR Matematika yang Rumit',
    'Soal cerita pecahan di buku PR terasa membingungkan. Malam sudah pukul delapan dan acara kartun favoritku mulai.',
    [
      ch('Matikan TV dan tanya pelan ke orang tua', 'Gratis · Risiko lelah sedikit · +Cerdas',
        'Setelah dijelaskan pelan dengan gambar kue yang dipotong, akhirnya aku paham betul konsep pecahan!',
        { tone: 'good', stats: { kecerdasan: 6, disiplin: 5, stres: 2 }, relGroup: 'parents', relDelta: 4 }),
      ch('Tonton TV dulu lalu kerjakan terburu-buru pagi hari', 'Gratis · Risiko nilai kurang',
        'Pagi harinya aku tergesa-gesa menyalin jawaban dan beberapa nomor salah hitung.',
        { tone: 'warn', stats: { kebahagiaan: 3, kecerdasan: -2, disiplin: -4, stres: 4 } })
    ]),
  ev('sd_07', 'sd', 'pertemanan', 'Main Sepak Bola di Lapangan Kampung',
    'Sore hari anak-anak satu RW berkumpul main bola pakai sandal sebagai tiang gawang.',
    [
      ch('Ikut lari habis-habisan sampai magrib', 'Gratis · Risiko pegal · +Sehat, +Bahagia',
        'Bajuku penuh keringat tapi aku berhasil mencetak satu gol indah dan makin akrab dengan teman gang.',
        { tone: 'good', stats: { kesehatan: 6, kebahagiaan: 7, stres: -5 }, relGroup: 'friends', relDelta: 6 }),
      ch('Jadi penjaga skor di pinggir lapangan saja', 'Gratis · Aman · Stres turun',
        'Aku ikut bersorak seru tanpa khawatir baju kotor dimarahi ibu.',
        { tone: 'normal', stats: { kebahagiaan: 4, stres: -3 } })
    ]),
  ev('sd_08', 'sd', 'sekolah', 'Perpustakaan Sekolah yang Sepi',
    'Saat jam istirahat hujan deras, banyak siswa berkerumun di kantin sementara perpustakaan tampak tenang.',
    [
      ch('Pinjam buku ensiklopedia bergambar dan baca', 'Gratis · Risiko rendah · +Cerdas',
        'Aku terpesona membaca tentang planet dan dinosaurus sampai bel masuk berbunyi.',
        { tone: 'good', stats: { kecerdasan: 6, kreativitas: 4, stres: -3 } }),
      ch('Ikut beli mi gelas hangat di kantin', 'Biaya kecil · +Bahagia',
        'Hujan-hujan makan mi hangat sambil mengobrol dengan teman sungguh nikmat.',
        { tone: 'good', stats: { kebahagiaan: 5, stres: -3 }, cash: -10000, cashCat: 'Gaya Hidup', relGroup: 'friends', relDelta: 3 })
    ]),
  ev('sd_09', 'sd', 'keluarga', 'Disuruh Membeli Garam ke Warung',
    '{ibu} sedang memasak di dapur dan memintaku berlari sebentar ke warung ujung gang membeli garam dan kecap.',
    [
      ch('Langsung berangkat dan kembalikan uang kembalian utuh', 'Gratis · Risiko rendah · +Integritas, +Relasi',
        'Ibu memuji kejujuranku dan memberiku sisa recehan untuk ditabung.',
        { tone: 'good', stats: { integritas: 6, disiplin: 4 }, cash: 10000, cashCat: 'Pemberian Keluarga', relGroup: 'parents', relDelta: 5 }),
      ch('Potong diam-diam uang kembalian untuk beli permen', 'Gratis · Risiko ketahuan & turun kepercayaan',
        'Ibu menyadari struknya kurang dan menasihatiku panjang tentang pentingnya jujur sekecil apa pun.',
        { tone: 'bad', stats: { integritas: -7, kebahagiaan: -4 }, relGroup: 'parents', relDelta: -6 })
    ]),
  ev('sd_10', 'sd', 'lingkungan', 'Kerja Bakti Minggu Pagi',
    'Warga RT membersihkan selokan dan mengecat pos ronda pada Minggu pagi. {ayah} mengajakku ikut membantu.',
    [
      ch('Ikut pungut sampah daun dan bagikan air minum', 'Gratis · Risiko lelah ringan · +Empati, +Sehat',
        'Pak RT memujiku anak yang tangkas dan aku mendapat sebungkus nasi uduk hangat.',
        { tone: 'good', stats: { kesehatan: 4, empati: 5, kebahagiaan: 5 }, relGroup: 'parents', relDelta: 5 }),
      ch('Minta izin di rumah saja main gim/gambar', 'Gratis · Stres turun, reputasi stagnan',
        'Aku menikmati Minggu pagi santai di kamar meski ayah berangkat sendiri.',
        { tone: 'normal', stats: { kebahagiaan: 3, stres: -3 } })
    ]),
  ev('sd_11', 'sd', 'sekolah', 'Pemilihan Ketua Kelas',
    'Wali kelas meminta siswa mengusulkan calon ketua kelas semester ini. Beberapa teman menunjuk ke arahku.',
    [
      ch('Terima pencalonan dan siap memimpin dengan adil', 'Gratis · Risiko stres naik · +Disiplin, +Cerdas',
        'Aku terpilih jadi ketua kelas! Tugas mencatat PR dan memimpin doa melatih keberanianku.',
        { tone: 'good', stats: { disiplin: 6, kecerdasan: 4, stres: 4, kebahagiaan: 5 }, addFlag: 'pernah_ketua_kelas_sd' }),
      ch('Tolak sopan dan rekomendasikan teman lain', 'Gratis · Aman · Bebas beban',
        'Aku lebih lega menjadi anggota biasa tanpa pusing menenangkan kelas yang ribut.',
        { tone: 'normal', stats: { stres: -3, kebahagiaan: 2 } })
    ]),
  ev('sd_12', 'sd', 'pertemanan', 'Sepeda Teman Rantainya Lepas',
    'Saat pulang sekolah bersama, rantai sepeda temanku copot di tengah jalan yang panas.',
    [
      ch('Bantu pasangkan rantai walau tangan kena oli', 'Gratis · Risiko tangan kotor · +Empati, +Relasi',
        'Tanganku hitam oleh oli tapi kami berhasil pulang bersama dengan tawa lega.',
        { tone: 'good', stats: { empati: 6, kecerdasan: 2, kebahagiaan: 5 }, relGroup: 'friends', relDelta: 8 }),
      ch('Pamit duluan karena sudah lapar', 'Gratis · Risiko pertemanan renggang',
        'Aku sampai rumah lebih cepat, tapi temanku terlihat kecewa keesokan harinya.',
        { tone: 'warn', stats: { empati: -4 }, relGroup: 'friends', relDelta: -5 })
    ]),
  ev('sd_13', 'sd', 'kesehatan', 'Pelajaran Olahraga Lari Keliling Lapangan',
    'Pak guru olahraga memberi tantangan lari tiga putaran lapangan di pagi yang cerah.',
    [
      ch('Atur napas pelan dan selesaikan semua putaran', 'Gratis · Risiko lelah · +Sehat, +Disiplin',
        'Napasku terengah di garis finis, tapi staminaku terasa makin kuat sepanjang semester.',
        { tone: 'good', stats: { kesehatan: 7, disiplin: 4, stres: -3 } }),
      ch('Jalan santai di belakang sambil mengobrol', 'Gratis · Ringan · +Bahagia',
        'Aku tetap sampai garis akhir sambil tertawa-tawa bersama barisan belakang.',
        { tone: 'normal', stats: { kesehatan: 2, kebahagiaan: 4 } })
    ]),
  ev('sd_14', 'sd', 'keluarga', 'Ulang Tahun Ibu di Rumah',
    'Besok hari ulang tahun {ibu}. Uang sakuku tidak banyak, tapi aku ingin membuatnya tersenyum.',
    [
      ch('Buat kartu ucapan gambar tangan dan bantu cuci piring', 'Gratis · Risiko rendah · +Relasi besar',
        'Mata ibu berkaca-kaca membaca tulisanku dan memajang kartu itu di pintu kulkas.',
        { tone: 'good', stats: { kebahagiaan: 7, empati: 6, kreativitas: 4 }, relGroup: 'parents', relDelta: 9 }),
      ch('Beli kue kecil pakai tabungan sendiri', 'Biaya kecil · +Relasi besar, -Kas',
        'Ibu terkejut bahagia melihat kue mungil dengan satu lilin di meja makan.',
        { tone: 'good', stats: { kebahagiaan: 8, empati: 5 }, cash: -35000, cashCat: 'Lainnya', relGroup: 'parents', relDelta: 10 })
    ]),
  ev('sd_15', 'sd', 'sekolah', 'Kerja Kelompok Membuat Kliping',
    'Guru IPA memberi tugas kelompok membuat kliping tumbuhan Nusantara untuk dikumpulkan pekan depan.',
    [
      ch('Bagi tugas rata dan rajin menggunting di rumah teman', 'Gratis · Risiko rendah · +Cerdas, +Relasi',
        'Kliping kami rapi penuh warna dan mendapat nilai tertinggi di kelas.',
        { tone: 'good', stats: { kecerdasan: 5, kreativitas: 4, kebahagiaan: 5 }, relGroup: 'friends', relDelta: 6 }),
      ch('Kerjakan semua sendiri biar cepat beres', 'Gratis · Risiko stres naik · +Cerdas',
        'Hasilnya memang bagus, tapi aku kelelahan begadang menempel potongan majalah sendirian.',
        { tone: 'normal', stats: { kecerdasan: 5, stres: 6, disiplin: 3 } })
    ]),
  ev('sd_16', 'sd', 'lingkungan', 'Hujan Deras Saat Pulang Sekolah',
    'Tepat saat bel pulang, hujan turun sangat lebat dan aku lupa membawa jas hujan.',
    [
      ch('Tunggu teduh di teras sekolah sampai reda', 'Gratis · Aman · Sedikit lama',
        'Aku mengobrol dengan satpam sekolah sampai hujan mereda dan pulang dengan baju kering.',
        { tone: 'good', stats: { kesehatan: 3, disiplin: 3 } }),
      ch('Terobos hujan lari pulang bersama teman', 'Gratis · Risiko demam/masuk angin · +Bahagia',
        'Rasanya seru sekali menembus hujan, meski besoknya aku sedikit meriang.',
        { tone: 'warn', stats: { kebahagiaan: 6, kesehatan: -6 } })
    ]),
  ev('sd_17', 'sd', 'keuangan', 'Uang Angpao / Salam Tempel Lebaran',
    'Saat silaturahmi ke rumah saudara, beberapa paman dan bibi memberiku amplop lebaran.',
    [
      ch('Simpan 80% di tabungan, pakai sedikit untuk jajan', 'Gratis · +Kas, +Disiplin',
        'Tabunganku melonjak rapi dan orang tuaku memuji kedewasaanku mengatur uang.',
        { tone: 'good', stats: { disiplin: 6, kebahagiaan: 6 }, cash: 150000, cashCat: 'Pemberian Keluarga', relGroup: 'parents', relDelta: 4 }),
      ch('Belikan mainan besar impian seketika', 'Gratis · +Bahagia tinggi, kas habis',
        'Aku senang sekali memeluk mainan baru itu sepanjang libur lebaran!',
        { tone: 'good', stats: { kebahagiaan: 10, disiplin: -2 }, cash: 30000, cashCat: 'Pemberian Keluarga' })
    ], { religion: 'Islam' }),
  ev('sd_18', 'sd', 'sekolah', 'Latihan Upacara Hari Senin',
    'Panas matahari mulai menyengat di lapangan saat latihan pengibaran bendera.',
    [
      ch('Berdiri tegap dan sarapan cukup sebelumnya', 'Gratis · Risiko rendah · +Disiplin, +Sehat',
        'Aku kuat berdiri sampai upacara selesai dan dipuji pembina upacara.',
        { tone: 'good', stats: { disiplin: 6, kesehatan: 3 } }),
      ch('Lupa sarapan lalu pusing dibawa ke UKS', 'Gratis · Risiko kesehatan turun',
        'Pandanganku berkunang-kunang dan aku harus istirahat minum teh manis hangat di UKS.',
        { tone: 'warn', stats: { kesehatan: -4, stres: 2 } })
    ]),
  ev('sd_19', 'sd', 'pertemanan', 'Ulang Tahun Teman Sekelas',
    'Teman sekelasku mengundang makan siang kecil di rumahnya akhir pekan ini.',
    [
      ch('Datang membawa kado buku tulis terbungkus rapi', 'Biaya kecil · +Relasi, +Bahagia',
        'Pesta kecilnya seru sekali dengan lomba tebak kata dan potong kue bersama.',
        { tone: 'good', stats: { kebahagiaan: 7, stres: -4 }, cash: -25000, cashCat: 'Gaya Hidup', relGroup: 'friends', relDelta: 7 }),
      ch('Kirim ucapan selamat saja karena sedang hemat', 'Gratis · Aman · Kas utuh',
        'Ia tetap senang menerima kartu ucapan buatanku di sekolah besoknya.',
        { tone: 'normal', stats: { disiplin: 3 }, relGroup: 'friends', relDelta: 2 })
    ]),
  ev('sd_20', 'sd', 'keluarga', 'Belajar Naik Sepeda Roda Dua',
    'Roda bantu sepedaku baru dilepas {ayah}. Jalanan komplek pagi ini lengang.',
    [
      ch('Terus coba kayuh meski sempat jatuh sekali', 'Gratis · Risiko lecet kecil · +Sehat, +Bahagia',
        'Setelah tiga kali oleng, akhirnya aku meluncur bebas sendiri! Rasanya seperti terbang.',
        { tone: 'good', stats: { kesehatan: 5, kebahagiaan: 9, disiplin: 4 }, relGroup: 'parents', relDelta: 5 }),
      ch('Minta pasang roda bantu lagi sementara', 'Gratis · Aman · Belajar bertahap',
        'Ayah sabar menungguku siap minggu depan tanpa memaksa.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ], { maxAge: 9 }),
  ev('sd_21', 'sd', 'sekolah', 'Lomba Kebersihan Kelas',
    'Sekolah menilai kebersihan dan hiasan mading tiap kelas minggu ini.',
    [
      ch('Sumbang gambar poster buatan sendiri untuk mading', 'Gratis · Risiko rendah · +Kreatif, +Bahagia',
        'Posterkulah yang paling banyak dilihat juri hingga kelas kami meraih juara kebersihan.',
        { tone: 'good', stats: { kreativitas: 6, kebahagiaan: 6, kecerdasan: 2 } }),
      ch('Bantu tata bangku dan bersihkan jendela saja', 'Gratis · Risiko rendah · +Disiplin',
        'Kaca kelas mengilap bening dan guru memuji kekompakan kami.',
        { tone: 'good', stats: { disiplin: 5, kesehatan: 2 } })
    ]),
  ev('sd_22', 'sd', 'kesehatan', 'Pemeriksaan Gigi di Sekolah',
    'Dokter gigi dari puskesmas datang memeriksa seluruh siswa SD secara bergiliran.',
    [
      ch('Maju giliran awal dengan tenang', 'Gratis · Risiko rendah · +Sehat, +Penampilan',
        'Dokter memuji gigiku yang bersih rapi tanpa lubang.',
        { tone: 'good', stats: { kesehatan: 5, penampilan: 4, disiplin: 2 } }),
      ch('Tegang ketakutan sampai berkeringat dingin', 'Gratis · Risiko stres naik',
        'Ternyata pemeriksaannya cuma sebentar dan tidak sakit sama sekali!',
        { tone: 'normal', stats: { kesehatan: 3, stres: 3 } })
    ]),
  ev('sd_23', 'sd', 'pertemanan', 'Berdamai Setelah Salah Paham',
    'Aku dan temanku sempat saling diam dua hari gara-gara salah sangka soal buku pinjaman.',
    [
      ch('Ajak bicara baik-baik dan minta maaf duluan', 'Gratis · Risiko rendah · +Empati, +Relasi',
        'Ternyata bukunya hanya terselip di tasnya. Kami langsung tertawa lega dan baikan.',
        { tone: 'good', stats: { empati: 6, kebahagiaan: 6, stres: -4 }, relGroup: 'friends', relDelta: 8 }),
      ch('Tunggu dia yang minta maaf lebih dulu', 'Gratis · Risiko pertemanan dingin',
        'Kami baru kembali akrab dua minggu kemudian setelah dipasangkan guru.',
        { tone: 'warn', stats: { stres: 3 }, relGroup: 'friends', relDelta: -4 })
    ]),
  ev('sd_24', 'sd', 'keluarga', 'Belajar Memasak Telur Dadar',
    'Minggu pagi aku penasaran melihat {ibu} mengocok telur dengan daun bawang di dapur.',
    [
      ch('Minta diajari mengocok dan membalik telur hati-hati', 'Gratis · Risiko kecil · +Mandiri, +Bahagia',
        'Telur dadar pertamaku agak gosong di pinggir, tapi semua bilang rasanya luar biasa enak!',
        { tone: 'good', stats: { kecerdasan: 3, disiplin: 4, kebahagiaan: 7 }, relGroup: 'parents', relDelta: 5 }),
      ch('Cukup bantu menyiapkan piring dan sendok', 'Gratis · Aman · +Disiplin',
        'Meja sarapan tertata rapi dalam sekejap.',
        { tone: 'good', stats: { disiplin: 3, kebahagiaan: 3 }, relGroup: 'parents', relDelta: 3 })
    ]),
  ev('sd_25', 'sd', 'lingkungan', 'Menemukan Dompet Kecil di Jalan',
    'Saat berjalan pulang dari toko buku, aku melihat dompet kecil berisi uang dan kartu pelajar terjatuh di trotoar.',
    [
      ch('Antarkan bersama orang tua ke alamat pemiliknya', 'Gratis · Risiko rendah · +Integritas besar',
        'Pemilik dompet sangat terharu berterima kasih dan memberiku hadiah uang sebagai ucapan syukur.',
        { tone: 'good', stats: { integritas: 10, kebahagiaan: 8, empati: 5 }, cash: 50000, cashCat: 'Lainnya', addFlag: 'sd_kembalikan_dompet',
          chain: { eventId: 'chain_dompet_kebaikan_dewasa', delayYears: 14, summary: 'mengembalikan dompet hilang dengan jujur saat SD' } }),
      ch('Ambil uangnya lalu tinggalkan dompetnya', 'Gratis · Risiko integritas turun tajam',
        'Aku mengantongi uang itu, tetapi sepanjang minggu merasa gelisah setiap melewati trotoar itu.',
        { tone: 'bad', stats: { integritas: -12, stres: 6 }, cash: 80000, cashCat: 'Lainnya' })
    ]),
  ev('sd_26', 'sd', 'sekolah', 'Ekstrakurikuler Pramuka Hari Sabtu',
    'Kakak pembina Pramuka mengajar simpul tali dan sandi morse di halaman sekolah.',
    [
      ch('Catat semua simpul dan berlatih cepat', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'Reguku menang permainan tebak sandi dan mendapat tepuk Pramuka paling meriah.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 6, kebahagiaan: 5 } }),
      ch('Ikut santai sambil ngobrol di bawah pohon', 'Gratis · Santai · -Stres',
        'Sore Pramuka terasa santai dan menyenangkan bersama teman satu regu.',
        { tone: 'normal', stats: { kebahagiaan: 4, stres: -4 } })
    ]),
  ev('sd_27', 'sd', 'kesehatan', 'Asyik Bermain Gim / TV Sampai Larut',
    'Besok hari sekolah, tapi tahap permainan di layar tinggal sedikit lagi selesai.',
    [
      ch('Matikan tepat pukul 9 malam sesuai janji', 'Gratis · Risiko rendah · +Disiplin, +Sehat',
        'Besok paginya aku bangun segar dan mudah memahami pelajaran di kelas.',
        { tone: 'good', stats: { kesehatan: 4, disiplin: 6, kecerdasan: 2 } }),
      ch('Lanjutkan diam-diam sampai hampir tengah malam', 'Gratis · Risiko mengantuk di kelas',
        'Mataku berat sepanjang jam pelajaran pertama sampai sempat ditegur wali kelas.',
        { tone: 'warn', stats: { kebahagiaan: 3, kesehatan: -4, kecerdasan: -2, stres: 3 } })
    ]),
  ev('sd_28', 'sd', 'keluarga', 'Membantu Adik / Sepupu Belajar',
    'Kerabat kecil di rumah kesulitan mewarnai dan mengeja huruf dari bukunya.',
    [
      ch('Bimbing pelan-pelan dengan sabar', 'Gratis · Risiko rendah · +Empati, +Cerdas',
        'Ia langsung bisa mengeja namanya sendiri dan keluargaku memujiku seperti guru cilik.',
        { tone: 'good', stats: { empati: 6, kecerdasan: 3, kebahagiaan: 5 }, relGroup: 'parents', relDelta: 5 }),
      ch('Bilang sedang sibuk main sendiri', 'Gratis · Aman · Waktu sendiri',
        'Aku melanjutkan permainanku dengan tenang di kamar.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sd_29', 'sd', 'prestasi', 'Tantangan Menghafal Perkalian',
    'Guru Matematika mengadakan kuis cepat perkalian 1 sampai 10 di depan papan tulis.',
    [
      ch('Berlatih setiap malam pakai kartu kecil', 'Gratis · Risiko rendah · +Cerdas besar',
        'Semua pertanyaan kujawab tanpa ragu dalam hitungan detik! Wali kelas memberiku bintang emas.',
        { tone: 'good', stats: { kecerdasan: 7, disiplin: 5, kebahagiaan: 6 } }),
      ch('Hafalkan seingatnya saja', 'Gratis · Risiko salah jawab',
        'Aku sempat tersendat di perkalian 7 dan 8, jadi termotivasi belajar lebih rajin lagi.',
        { tone: 'normal', stats: { kecerdasan: 2, stres: 2 } })
    ]),
  ev('sd_30', 'sd', 'keuangan', 'Bazar Hari Kartini di Sekolah',
    'Sekolah membuka bazar jajanan buatan siswa dan orang tua di halaman.',
    [
      ch('Ikut bantu jualan puding buatan ibu', 'Gratis · Risiko lelah ringan · +Uang, +Cerdas',
        'Dagangan kami laris manis sebelum istirahat kedua! Aku belajar menghitung uang kembalian dengan cekatan.',
        { tone: 'good', stats: { kecerdasan: 4, kebahagiaan: 7, disiplin: 4 }, cash: 65000, cashCat: 'Lainnya', addFlag: 'sd_belajar_dagang',
          chain: { eventId: 'chain_dagang_kecil_kuliah', delayYears: 9, summary: 'belajar berjualan di bazar SD' } }),
      ch('Keliling mencicipi jajanan teman saja', 'Biaya kecil · +Bahagia',
        'Aku mencoba klepon, lemper, dan es cincau buatan kelas sebelah dengan puas.',
        { tone: 'good', stats: { kebahagiaan: 6 }, cash: -20000, cashCat: 'Gaya Hidup' })
    ]),
  ev('sd_31', 'sd', 'lingkungan', 'Layang-Layang Putus di Lapangan',
    'Musim angin kencang! Sebuah layang-layang besar melayang turun ke arah jalan raya.',
    [
      ch('Biarkan saja, jangan lari ke jalan raya', 'Gratis · Aman · +Disiplin, +Sehat',
        'Aku memilih tetap bermain aman di tengah lapangan bersama teman-teman.',
        { tone: 'good', stats: { kesehatan: 3, disiplin: 5 } }),
      ch('Kejar nekat sampai pinggir jalan', 'Gratis · Risiko kecelakaan kecil',
        'Aku hampir terserempet motor dan langsung dinasihati warga agar tidak mengejar layangan ke jalan.',
        { tone: 'bad', stats: { kesehatan: -6, stres: 5, kebahagiaan: -3 } })
    ]),
  ev('sd_32', 'sd', 'keluarga', 'Malam Menjelang Ujian Akhir Semester',
    'Besok ujian dimulai. Buku catatan sudah terbuka di meja belajarku.',
    [
      ch('Ulangi ringkasan utama lalu tidur lebih awal', 'Gratis · Risiko rendah · +Cerdas, +Sehat',
        'Otakku segar keesokan harinya dan semua soal terasa jauh lebih mudah dikerjakan.',
        { tone: 'good', stats: { kecerdasan: 6, kesehatan: 3, stres: -3 } }),
      ch('Begadang menghafal seluruh buku sekaligus', 'Gratis · Risiko stres & lelah',
        'Aku hafal banyak materi, tapi pagi harinya kepalaku sedikit pusing kurang tidur.',
        { tone: 'warn', stats: { kecerdasan: 4, kesehatan: -4, stres: 6 } })
    ]),

  // =========================================================================
  // FASE 3: SMP (13–15 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('smp_01', 'smp', 'sekolah', 'Pendaftaran Pengurus OSIS',
    'Kakak kelas OSIS membuka seleksi pengurus baru untuk siswa kelas 7 dan 8. Kegiatannya padat namun melatih kepemimpinan.',
    [
      ch('Daftar seleksi dan siapkan pidato singkat', 'Gratis · Risiko waktu padat · +Cerdas, +Disiplin',
        'Aku diterima di bidang kegiatan siswa! Pengalaman rapat dan bikin acara membuatku makin dewasa.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, kebahagiaan: 5, stres: 4 }, addFlag: 'smp_osis',
          chain: { eventId: 'chain_osis_smp_sma', delayYears: 3, summary: 'aktif menjadi pengurus OSIS saat SMP' } }),
      ch('Fokus belajar dan ekskul santai saja', 'Gratis · Risiko rendah · -Stres',
        'Jadwalku tetap longgar sehingga aku bisa menjaga nilai rapor dan istirahat cukup.',
        { tone: 'normal', stats: { stres: -4, kesehatan: 3 } })
    ]),
  ev('smp_02', 'smp', 'pertemanan', 'Grup Chat Kelas yang Ramai Gosip',
    'Di grup obrolan kelas, beberapa anak mulai menyebarkan rumor dan mengolok-olok seorang teman yang pendiam.',
    [
      ch('Tegur pelan di grup agar berhenti menghina', 'Gratis · Risiko disindir · +Integritas, +Empati',
        'Obrolan langsung mereda. Teman yang dibela mengirim pesan terima kasih secara pribadi.',
        { tone: 'good', stats: { integritas: 8, empati: 7, kebahagiaan: 5 }, relGroup: 'friends', relDelta: 5, addFlag: 'smp_antibully',
          chain: { eventId: 'chain_smp_bela_teman_kerja', delayYears: 10, summary: 'menghentikan perundungan di grup kelas SMP' } }),
      ch('Bisu saja dan keluar dari percakapan', 'Gratis · Aman · Netral',
        'Aku memilih tidak ikut-ikutan, meski hati kecilku merasa kasihan.',
        { tone: 'normal', stats: { stres: 2 } }),
      ch('Ikut mengirim stiker tawa agar dianggap kompak', 'Gratis · Risiko integritas & reputasi turun',
        'Esoknya guru BK memeriksa tangkapan layar grup dan semua yang ikut mengejek dipanggil.',
        { tone: 'bad', stats: { integritas: -9, empati: -6, stres: 6 } })
    ]),
  ev('smp_03', 'smp', 'kesehatan', 'Jerawat Pertama Masa Pubertas',
    'Menjelang foto kelas, beberapa jerawat muncul di dahiku dan membuatku agak kurang percaya diri.',
    [
      ch('Rutin cuci muka lembut dan kurangi gorengan', 'Biaya kecil · Risiko rendah · +Penampilan, +Sehat',
        'Kulitku berangsur bersih alami dan aku makin percaya diri tersenyum di depan kamera.',
        { tone: 'good', stats: { penampilan: 7, kesehatan: 4, disiplin: 3 }, cash: -45000, cashCat: 'Gaya Hidup' }),
      ch('Pencet sendiri di cermin kamar mandi', 'Gratis · Risiko bekas merah',
        'Dahiku malah memerah bengkak seminggu penuh saat hari pemotretan tiba.',
        { tone: 'warn', stats: { penampilan: -5, kesehatan: -2, kebahagiaan: -3 } })
    ]),
  ev('smp_04', 'smp', 'keuangan', 'Tawaran Patungan Beli Item Gim',
    'Teman mabar mengajak patungan beli paket skin terbatas mumpung sedang diskon akhir pekan.',
    [
      ch('Tolak halus dan tabung uang saku untuk hal berguna', 'Gratis · Risiko dicandai · +Disiplin, +Kas',
        'Uang sakuku aman dan aku tetap asyik main bareng tanpa perlu keluar biaya.',
        { tone: 'good', stats: { disiplin: 6, stres: -2 }, addFlag: 'smp_tahan_fomo' }),
      ch('Ikut beli secukupnya dari tabungan sendiri', 'Biaya sedang · +Bahagia, -Kas',
        'Tampilan karakterku jadi paling keren di mabar malam itu, tapi tabunganku menyusut.',
        { tone: 'normal', stats: { kebahagiaan: 6, disiplin: -2 }, cash: -120000, cashCat: 'Hiburan' })
    ]),
  ev('smp_05', 'smp', 'asmara', 'Surat Kecil di Dalam Laci Meja',
    'Sepulang istirahat, aku menemukan kertas lipat rapi berisi pujian manis dan ajakan pulang bareng dari teman beda kelas.',
    [
      ch('Tanggapi ramah sebagai teman belajar bersama', 'Gratis · Risiko rendah · +Bahagia, +Cerdas',
        'Kami mulai sering belajar bareng di perpustakaan dan nilai kami berdua sama-sama naik.',
        { tone: 'good', stats: { kebahagiaan: 8, kecerdasan: 3, stres: -3 }, relGroup: 'friends', relDelta: 6 }),
      ch('Abaikan karena ingin fokus ke target sekolah dulu', 'Gratis · Aman · +Disiplin',
        'Aku menjaga fokus belajar dengan baik tanpa drama remaja yang mengganggu.',
        { tone: 'normal', stats: { disiplin: 5, kecerdasan: 2 } })
    ]),
  ev('smp_06', 'smp', 'sekolah', 'Proyek Pameran Karya Siswa',
    'Sekolah mengadakan pameran sains dan prakarya. Setiap kelompok bebas menciptakan alat sederhana.',
    [
      ch('Buat alat penyaring air sederhana yang berfungsi nyata', 'Biaya kecil · Risiko waktu tersita · +Cerdas besar',
        'Alat kami berhasil menjernihkan air keruh di depan kepala sekolah dan meraih penghargaan karya terbaik!',
        { tone: 'good', stats: { kecerdasan: 8, kreativitas: 7, kebahagiaan: 7 }, cash: -60000, cashCat: 'Pendidikan', addFlag: 'smp_juara_karya',
          chain: { eventId: 'chain_smp_karya_beasiswa', delayYears: 5, summary: 'membuat karya penyaring air terbaik di SMP' } }),
      ch('Buat poster ringkas yang cepat selesai', 'Biaya sangat kecil · Aman · +Kreatif',
        'Tugas selesai tepat waktu tanpa membuatku stres menjelang ujian.',
        { tone: 'normal', stats: { kreativitas: 3, stres: -2 }, cash: -20000, cashCat: 'Pendidikan' })
    ]),
  ev('smp_07', 'smp', 'keluarga', 'Diminta Menjaga Toko / Rumah Akhir Pekan',
    'Akhir pekan ini {ibu} dan {ayah} ada keperluan keluarga mendadak dan memintaku menjaga rumah sekaligus memasak sederhana.',
    [
      ch('Jalankan dengan rapi dan bereskan ruang tamu', 'Gratis · Risiko batal main · +Relasi, +Disiplin',
        'Saat orang tua pulang, rumah rapi bersih. Mereka sangat percaya padaku dan memberi uang saku tambahan.',
        { tone: 'good', stats: { disiplin: 6, integritas: 4, kebahagiaan: 4 }, cash: 75000, cashCat: 'Pemberian Keluarga', relGroup: 'parents', relDelta: 8 }),
      ch('Izin pergi main sebentar dengan teman', 'Gratis · Risiko orang tua kecewa',
        'Orang tua pulang lebih cepat saat rumah kosong dan menasihatiku soal tanggung jawab.',
        { tone: 'warn', stats: { kebahagiaan: 2, disiplin: -4 }, relGroup: 'parents', relDelta: -6 })
    ]),
  ev('smp_08', 'smp', 'kesehatan', 'Kebiasaan Begadang Menonton Video Pendek',
    'Ponsel di sebelah bantal terus memutar video seru satu demi satu hingga lewat tengah malam.',
    [
      ch('Taruh ponsel di meja luar kamar sebelum tidur', 'Gratis · Risiko rendah · +Sehat, +Cerdas',
        'Tidurku nyenyak 8 jam penuh dan daya konsentrasiku di kelas meningkat tajam.',
        { tone: 'good', stats: { kesehatan: 6, kecerdasan: 4, stres: -5, disiplin: 5 } }),
      ch('Biarkan terus sampai mata terpejam sendiri', 'Gratis · Risiko burnout & nilai turun',
        'Setiap pagi aku bangun tergesa-gesa dengan mata panda dan susah fokus saat ulangan.',
        { tone: 'bad', stats: { kesehatan: -6, kecerdasan: -3, stres: 6, penampilan: -3 } })
    ]),
  ev('smp_09', 'smp', 'pertemanan', 'Diajak Ikut Band / Tim Futsal Sekolah',
    'Beberapa teman sepakat membentuk tim latihan rutin tiap Jumat sore agar bisa ikut turnamen antar-SMP.',
    [
      ch('Gabung latihan rutin dan jaga kekompakan', 'Biaya kecil · Risiko lelah · +Bahagia, +Sehat',
        'Latihan rutin membuatku makin bugar dan punya lingkaran sahabat yang solid.',
        { tone: 'good', stats: { kesehatan: 6, kebahagiaan: 8, stres: -5 }, cash: -40000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 8 }),
      ch('Jadi pendukung di pinggir lapangan saja', 'Gratis · Aman · Santai',
        'Aku tetap datang menyemangati mereka saat bertanding tanpa kelelahan latihan.',
        { tone: 'normal', stats: { kebahagiaan: 4, stres: -2 }, relGroup: 'friends', relDelta: 3 })
    ]),
  ev('smp_10', 'smp', 'sekolah', 'Presentasi Bahasa Inggris Pertama',
    'Guru Bahasa Inggris mewajibkan tiap siswa memperkenalkan budaya daerahnya selama dua menit di depan kelas.',
    [
      ch('Latih pelafalan di depan cermin berulang kali', 'Gratis · Risiko gugup · +Cerdas besar',
        'Suaraku sempat bergetar di awal, lalu mengalir lancar sampai guru memberiku nilai A!',
        { tone: 'good', stats: { kecerdasan: 7, kebahagiaan: 6, disiplin: 4 }, addFlag: 'smp_lancar_inggris' }),
      ch('Baca teks catatan cepat sambil menunduk', 'Gratis · Aman · Nilai standar',
        'Tugas selesai, tapi aku sadar perlu melatih keberanian berbicara di depan umum.',
        { tone: 'normal', stats: { kecerdasan: 2, stres: 2 } })
    ]),
  ev('smp_11', 'smp', 'keuangan', 'Jasa Titip / Jualan Alat Tulis di Kelas',
    'Banyak teman sering lupa membawa pulpen dan tipe-x. Aku terpikir membeli paket grosir untuk dijual eceran.',
    [
      ch('Buka usaha kecil jujur saat jam istirahat', 'Modal kecil · Peluang untung · +Kas, +Cerdas',
        'Dalam sebulan modalku balik dua kali lipat! Teman terbantu dan tabunganku tumbuh cepat.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 5, kebahagiaan: 6 }, cash: 180000, cashCat: 'Lainnya', addFlag: 'smp_wirausaha',
          chain: { eventId: 'chain_wirausaha_smp_dewasa', delayYears: 10, summary: 'merintis jualan alat tulis kecil sejak SMP' } }),
      ch('Fokus sekolah saja tanpa repot membawa dagangan', 'Gratis · Aman · Bebas repot',
        'Tas sekolahku tetap ringan dan waktuku fokus pada pelajaran.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('smp_12', 'smp', 'lingkungan', 'Banjir Kecil di Gang Rumah',
    'Hujan semalaman membuat air setinggi mata kaki masuk ke teras beberapa tetangga lansia.',
    [
      ch('Bantu angkat barang tetangga ke tempat lebih tinggi', 'Gratis · Risiko lelah · +Empati, +Reputasi',
        'Para tetangga sangat berterima kasih dan mendoakan kesuksesanku kelak.',
        { tone: 'good', stats: { empati: 8, kebahagiaan: 6, kesehatan: -1 }, relGroup: 'parents', relDelta: 5 }),
      ch('Bantu amankan rumah sendiri saja dulu', 'Gratis · Aman · +Disiplin',
        'Barang elektronik di rumahku selamat dan lantai cepat dikeringkan.',
        { tone: 'normal', stats: { disiplin: 4 } })
    ]),
  ev('smp_13', 'smp', 'sekolah', 'Teman Menyontek Saat Ulangan',
    'Saat ulangan IPA, teman di sebelahku terus berbisik meminta jawaban nomor esai.',
    [
      ch('Tutup lembar jawaban dan tawari belajar bareng besok', 'Gratis · Risiko ia kesal · +Integritas',
        'Awalnya ia cemberut, tapi minggu berikutnya ia berterima kasih karena mulai paham pelajarannya.',
        { tone: 'good', stats: { integritas: 7, kecerdasan: 3, disiplin: 4 } }),
      ch('Geser sedikit kertas biar dia bisa melihat', 'Gratis · Risiko ketahuan guru',
        'Guru melihat gerak-gerik kami dan nilai kami berdua dipotong separuh!',
        { tone: 'bad', stats: { integritas: -7, stres: 7, kebahagiaan: -5 } })
    ]),
  ev('smp_14', 'smp', 'kesehatan', 'Demam Jajanan Pedas Level Ekstrem',
    'Teman-teman menantangku mencoba mi pedas level maksimal di dekat sekolah.',
    [
      ch('Pesan level sedang yang masih aman di lambung', 'Biaya kecil · Aman · +Bahagia',
        'Aku tetap bisa menikmati rasa pedas gurih sambil tertawa tanpa harus bolak-balik toilet.',
        { tone: 'good', stats: { kebahagiaan: 5, kesehatan: 1 }, cash: -25000, cashCat: 'Gaya Hidup' }),
      ch('Terima tantangan level paling pedas', 'Biaya kecil · Risiko maag/sakit perut',
        'Satu meja bersorak, tapi malamnya perutku perih melilit dan harus minum obat lambung.',
        { tone: 'warn', stats: { kebahagiaan: 4, kesehatan: -7 }, cash: -25000, cashCat: 'Gaya Hidup' })
    ]),
  ev('smp_15', 'smp', 'keluarga', 'Diskusi Pilihan SMA atau SMK',
    'Menjelang kelas 9, {ayah} mengajak bicara santai soal rencana lanjut ke SMA umum atau SMK kejuruan.',
    [
      ch('Riset sungguh-sungguh keunggulan keduanya bareng ayah', 'Gratis · Risiko rendah · +Cerdas, +Relasi',
        'Obrolan kami terasa dewasa dan aku mulai punya gambaran jelas soal masa depanku.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 4, stres: -4 }, relGroup: 'parents', relDelta: 7 }),
      ch('Jawab masih jauh dan ingin santai dulu', 'Gratis · Risiko kurang siap',
        'Aku masih bebas dari tekanan, meski pilihan jurusan nanti jadi agak mendadak.',
        { tone: 'normal', stats: { stres: -2, disiplin: -2 } })
    ], { minAge: 14 }),
  ev('smp_16', 'smp', 'pertemanan', 'Nongkrong di Warung Es Sampai Sore',
    'Ujian tengah semester baru selesai! Teman-teman mengajak merayakan kecil-kecilan di warung es dekat lapangan.',
    [
      ch('Ikut sebentar lalu kabari orang tua tepat waktu', 'Biaya kecil · +Bahagia, -Stres',
        'Penat ujian langsung hilang mendengar candaan teman, dan orang tua tidak khawatir.',
        { tone: 'good', stats: { kebahagiaan: 7, stres: -7 }, cash: -25000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 6 }),
      ch('Pulang tanpa pamit sampai malam', 'Biaya kecil · Risiko orang tua marah',
        'Sesampainya di rumah, {ibu} cemas sekali karena aku tidak memberi kabar.',
        { tone: 'warn', stats: { kebahagiaan: 4, stres: 3 }, cash: -30000, cashCat: 'Hiburan', relGroup: 'parents', relDelta: -7 })
    ]),
  ev('smp_17', 'smp', 'sekolah', 'Lomba Cerdas Cermat Antar-Kelas',
    'Menjelang class meeting, kelas kami kekurangan satu wakil untuk lomba cerdas cermat pengetahuan umum.',
    [
      ch('Ajukan diri dan baca ulang catatan pelajaran', 'Gratis · Risiko deg-degan · +Cerdas, +Hadiah',
        'Jawaban penentuku di babak rebutan mengantarkan kelas menjadi juara satu!',
        { tone: 'good', stats: { kecerdasan: 7, kebahagiaan: 8 }, cash: 75000, cashCat: 'Hadiah Lomba' }),
      ch('Jadi suporter paling semangat di tribun', 'Gratis · Santai · +Bahagia',
        'Sorakan kami membuat suasana aula meriah sekali.',
        { tone: 'normal', stats: { kebahagiaan: 5, stres: -3 } })
    ]),
  ev('smp_18', 'smp', 'kesehatan', 'Postur Duduk Membungkuk Saat Belajar',
    'Berjam-jam menunduk membaca dan menatap layar membuat leher dan bahuku sering terasa kaku.',
    [
      ch('Atur tinggi meja dan biasakan peregangan tiap jam', 'Gratis · Risiko rendah · +Sehat, +Penampilan',
        'Punggungku tegap kembali dan sakit leher menghilang.',
        { tone: 'good', stats: { kesehatan: 5, penampilan: 4, stres: -3 } }),
      ch('Abaikan saja karena sudah terbiasa', 'Gratis · Risiko pegal kronis',
        'Menjelang akhir tahun bahuku sering pegal saat duduk lama di kelas.',
        { tone: 'warn', stats: { kesehatan: -4, penampilan: -2 } })
    ]),
  ev('smp_19', 'smp', 'lingkungan', 'Program Menanam Pohon di Sekolah',
    'Sekolah mengadakan gerakan menanam bibit pohon mangga dan ketapang di halaman belakang.',
    [
      ch('Ikut menggali tanah dan merawat satu bibit pohon', 'Gratis · Risiko kotor · +Empati, +Sehat',
        'Aku memberi tanda kecil di dekat pohonku dan senang melihat daunnya mulai bertunas.',
        { tone: 'good', stats: { kesehatan: 4, empati: 5, kebahagiaan: 5 } }),
      ch('Bantu dokumentasi foto kegiatan saja', 'Gratis · Ringan · +Kreatif',
        'Hasil fotoku dipasang di mading sekolah.',
        { tone: 'good', stats: { kreativitas: 4, kebahagiaan: 3 } })
    ]),
  ev('smp_20', 'smp', 'keuangan', 'Sepatu Sekolah Mulai Sempit',
    'Kakiku tumbuh cepat sekali! Sepatu sekolahku mulai terasa sempit di ujung jari.',
    [
      ch('Beli sepatu lokal awet yang harganya masuk akal', 'Biaya sedang · +Sehat, +Penampilan',
        'Sepatu baruku empuk dipakai jalan kaki dan sisa uangnya masih bisa ditabung.',
        { tone: 'good', stats: { kesehatan: 3, penampilan: 5, disiplin: 3 }, cash: -180000, cashCat: 'Gaya Hidup' }),
      ch('Paksa minta sepatu bermerek mahal biar dipuji', 'Biaya tinggi · Risiko boros/ortu berat',
        'Tampilanku memang keren, tapi dompet keluarga sempat ketat bulan itu.',
        { tone: 'warn', stats: { penampilan: 7, kebahagiaan: 4, disiplin: -3 }, cash: -480000, cashCat: 'Gaya Hidup', relGroup: 'parents', relDelta: -4 })
    ]),
  ev('smp_21', 'smp', 'sekolah', 'Belajar Kelompok Sebelum Ujian Akhir',
    'Beberapa teman mengajak belajar kelompok di rumah salah satu siswa yang pandai Matematika.',
    [
      ch('Ikut serius bawa daftar soal yang belum kupahami', 'Gratis · Risiko rendah · +Cerdas besar',
        'Banyak trik cepat yang akhirnya kupahami berkat diskusi bareng teman.',
        { tone: 'good', stats: { kecerdasan: 7, stres: -3, kebahagiaan: 4 }, relGroup: 'friends', relDelta: 5 }),
      ch('Lebih banyak bercanda daripada membuka buku', 'Gratis · +Bahagia, nilai stagnan',
        'Sorenya menyenangkan sekali, tapi soal latihan belum banyak tersentuh.',
        { tone: 'normal', stats: { kebahagiaan: 5, stres: -4, kecerdasan: -1 }, relGroup: 'friends', relDelta: 4 })
    ]),
  ev('smp_22', 'smp', 'keluarga', 'Belajar Memperbaiki Barang Rusak di Rumah',
    'Kipas angin ruang tengah macet berdebu. {ayah} mengeluarkan obeng untuk membongkarnya.',
    [
      ch('Ikut bantu membersihkan baling-baling dan belajar', 'Gratis · Risiko rendah · +Cerdas, +Relasi',
        'Kipas berputar kencang lagi! Aku jadi mengerti cara kerja alat rumah tangga sederhana.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 4, kebahagiaan: 5 }, relGroup: 'parents', relDelta: 6 }),
      ch('Tetap di kamar mendengarkan musik', 'Gratis · Santai · -Stres',
        'Aku bersantai di kamar sampai kipas selesai diperbaiki.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('smp_23', 'smp', 'pertemanan', 'Teman Curhat Masalah Keluarga',
    'Sahabatku tampak murung seharian di bangku belakang dan akhirnya bercerita orang tuanya sedang kesulitan ekonomi.',
    [
      ch('Dengarkan penuh perhatian dan jaga rahasianya', 'Gratis · Risiko rendah · +Empati besar, +Relasi',
        'Ia merasa jauh lebih kuat karena punya tempat bercerita yang bisa dipercaya.',
        { tone: 'good', stats: { empati: 9, integritas: 5, kebahagiaan: 3 }, relGroup: 'friends', relDelta: 12 }),
      ch('Beri saran singkat lalu ganti topik biar ceria', 'Gratis · Ringan · +Relasi kecil',
        'Candaanku sempat membuatnya tersenyum sebentar meski masalahnya masih berat.',
        { tone: 'normal', stats: { empati: 2 }, relGroup: 'friends', relDelta: 3 })
    ]),
  ev('smp_24', 'smp', 'sekolah', 'Lomba Menulis Cerpen Remaja',
    'Guru Bahasa Indonesia menginformasikan lomba menulis cerpen tingkat kabupaten untuk pelajar SMP.',
    [
      ch('Tulis cerita dari pengalaman hidup sehari-hari', 'Gratis · Risiko waktu tersita · +Kreatif, +Cerdas',
        'Cerpenku terpilih masuk antologi buku sekolah dan membuatku bangga luar biasa!',
        { tone: 'good', stats: { kreativitas: 8, kecerdasan: 5, kebahagiaan: 7 }, addFlag: 'smp_penulis_cerpen' }),
      ch('Lewatkan dulu karena sibuk tugas harian', 'Gratis · Aman · -Stres',
        'Aku tetap menjaga ritme tugas sekolah tanpa beban tambahan.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('smp_25', 'smp', 'kesehatan', 'Rutin Lari Pagi Hari Minggu',
    'Di lapangan kota tiap Minggu pagi banyak pelajar jogging dan senam bersama.',
    [
      ch('Bangun pagi dan ikut lari santai tiga kilometer', 'Gratis · Risiko ngantuk · +Sehat besar',
        'Udara pagi yang segar membuat tubuhku enteng dan mood-ku cerah seharian.',
        { tone: 'good', stats: { kesehatan: 7, stres: -6, penampilan: 3 } }),
      ch('Tarik selimut lagi sampai pukul sembilan', 'Gratis · Santai · +Bahagia ringan',
        'Tidur ekstra di akhir pekan memang nikmat, meski badan sedikit kaku.',
        { tone: 'normal', stats: { kebahagiaan: 3, kesehatan: -1 } })
    ]),
  ev('smp_26', 'smp', 'keuangan', 'Menabung untuk Membeli Buku / Komik',
    'Seri buku petualangan favoritku baru terbit edisi barunya di toko buku kota.',
    [
      ch('Sisihkan uang jajan 3 minggu sampai terkumpul', 'Biaya kecil · +Cerdas, +Disiplin',
        'Membeli buku pertama dari hasil tabunganku sendiri rasanya sangat memuaskan.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 5, kebahagiaan: 6 }, cash: -70000, cashCat: 'Pendidikan' }),
      ch('Pinjam saja di perpustakaan daerah gratis', 'Gratis · Hemat · +Cerdas',
        'Aku tetap bisa membacanya sampai tamat sambil menghemat seluruh tabunganku.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 4 } })
    ]),
  ev('smp_27', 'smp', 'lingkungan', 'Tren Tantangan Media Sosial Berbahaya',
    'Di media sosial sedang ramai tantangan menahan napas dan melompat di tempat berbahaya demi banyak penonton.',
    [
      ch('Tolak mentah-mentah dan ingatkan teman jangan ikut', 'Gratis · Risiko dibilang kaku · +Cerdas, +Sehat',
        'Teman-temanku akhirnya sadar risikonya dan memilih membuat video komedi aman saja.',
        { tone: 'good', stats: { kecerdasan: 5, kesehatan: 4, integritas: 5 } }),
      ch('Coba rekam sebentar biar ikut viral', 'Gratis · Risiko cedera serius',
        'Aku jatuh terkilir cukup parah dan orang tua menyita ponselku dua minggu penuh.',
        { tone: 'bad', stats: { kesehatan: -10, stres: 6, kebahagiaan: -6 }, relGroup: 'parents', relDelta: -6 })
    ], { minYear: 2015 }),
  ev('smp_28', 'smp', 'sekolah', 'Menjaga Ketenangan Saat Ditegur Guru',
    'Guru menegurku cukup keras karena salah memahami instruksi tugas kelompok.',
    [
      ch('Dengarkan tenang, minta maaf, dan perbaiki segera', 'Gratis · Risiko malu sebentar · +Disiplin',
        'Guru menghargai sikap dewasaku dan memberi kesempatan memperbaiki nilai hingga tuntas.',
        { tone: 'good', stats: { disiplin: 6, integritas: 5, kecerdasan: 3 } }),
      ch('Membantah dengan nada tinggi di depan kelas', 'Gratis · Risiko poin BK & stres',
        'Suasana kelas membeku dan aku diminta menemui guru seusai pelajaran.',
        { tone: 'bad', stats: { disiplin: -6, stres: 7, kebahagiaan: -5 } })
    ]),
  ev('smp_29', 'smp', 'keluarga', 'Bantu Memasak Menu Makan Malam',
    '{ibu} pulang cukup lelah sore ini sementara bahan sayur sop dan tempe sudah siap di meja.',
    [
      ch('Ambil alih memasak sederhana sambil bertanya resep', 'Gratis · Risiko sedikit repot · +Relasi besar',
        'Ibu tersenyum haru bisa beristirahat sementara masakan pertamaku disantap habis satu keluarga.',
        { tone: 'good', stats: { kebahagiaan: 7, empati: 6, disiplin: 4 }, relGroup: 'parents', relDelta: 9 }),
      ch('Beli nasi bungkus di warung dekat rumah', 'Biaya kecil · Praktis · +Relasi',
        'Praktis dan cepat, ibu juga tetap senang bisa makan tanpa repot memasak.',
        { tone: 'good', stats: { kebahagiaan: 4 }, cash: -45000, cashCat: 'Gaya Hidup', relGroup: 'parents', relDelta: 4 })
    ]),
  ev('smp_30', 'smp', 'pertemanan', 'Mengundang Teman Belajar ke Rumah',
    'Rumahku cukup sederhana dibandingkan rumah beberapa teman yang lebih besar.',
    [
      ch('Undang dengan percaya diri dan sajikan teh hangat', 'Gratis · Risiko canggung awal · +Relasi, +Percaya diri',
        'Ternyata teman-temanku justru betah sekali karena suasana rumahku hangat dan ramah.',
        { tone: 'good', stats: { kebahagiaan: 8, stres: -4, integritas: 4 }, relGroup: 'friends', relDelta: 8 }),
      ch('Pilih bertemu di taman kota saja', 'Gratis · Aman · Nyaman',
        'Kami belajar santai di bangku taman sambil menikmati angin sore.',
        { tone: 'normal', stats: { kebahagiaan: 4, kecerdasan: 2 } })
    ]),
  ev('smp_31', 'smp', 'kesehatan', 'Cek Mata Karena Sering Menyipit',
    'Tulisan kecil di baris belakang papan tulis mulai terasa kurang tajam di mataku.',
    [
      ch('Periksa ke optik/puskesmas lebih awal', 'Biaya sedang · +Sehat, +Cerdas',
        'Penglihatanku kembali jelas dan kepalaku tak lagi pusing seusai belajar.',
        { tone: 'good', stats: { kesehatan: 5, kecerdasan: 3 }, cash: -150000, cashCat: 'Kesehatan' }),
      ch('Pindah duduk ke bangku depan saja dulu', 'Gratis · Solusi sementara',
        'Sementara membantu, tapi mataku tetap cepat lelah saat membaca malam hari.',
        { tone: 'normal', stats: { kesehatan: -2 } })
    ]),
  ev('smp_32', 'smp', 'prestasi', 'Persiapan Ujian Kelulusan SMP',
    'Tinggal beberapa bulan lagi menuju kelulusan SMP dan pendaftaran sekolah lanjutan.',
    [
      ch('Buat jadwal latihan soal rutin setiap sore', 'Gratis · Risiko stres ringan · +Cerdas besar',
        'Latihan teratur membuatku sangat siap menghadapi ujian dan nilai try-out melonjak.',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 6, stres: 3 } }),
      ch('Belajar secukupnya agar tidak terlalu tertekan', 'Gratis · Seimbang · -Stres',
        'Pikiranku tetap tenang dan kondisi kesehatanku terjaga prima.',
        { tone: 'normal', stats: { kecerdasan: 3, kesehatan: 3, stres: -4 } })
    ], { minAge: 14 }),

  // =========================================================================
  // FASE 4: SMA / SMK (16–18 TAHUN) — 32 KEJADIAN
  // =========================================================================
  ev('sma_01', 'sma', 'sekolah', 'Kepanitiaan Pensi Sekolah',
    'Panitia pensi SMA mencari koordinator sponsor dan acara. Pekerjaannya menantang tapi menambah pengalaman organisasi.',
    [
      ch('Ambil peran koordinator dan susun proposal rapi', 'Gratis · Risiko stres & waktu padat · +Cerdas, +Relasi',
        'Acara pensi berlangsung meriah tanpa defisit! Banyak guru dan siswa kagum pada kerjaku.',
        { tone: 'good', stats: { kecerdasan: 5, disiplin: 6, kebahagiaan: 7, stres: 6 }, relGroup: 'friends', relDelta: 8, addFlag: 'sma_panitia_pensi',
          chain: { eventId: 'chain_sma_pensi_karier', delayYears: 6, summary: 'sukses memimpin kepanitiaan pensi SMA' } }),
      ch('Datang sebagai penonton saja menikmati konser', 'Biaya kecil · Santai · -Stres, +Bahagia',
        'Aku bernyanyi sepuasnya bersama sahabat tanpa pusing urusan panggung.',
        { tone: 'good', stats: { kebahagiaan: 7, stres: -6 }, cash: -50000, cashCat: 'Hiburan' })
    ]),
  ev('sma_02', 'sma', 'keuangan', 'Tawaran Joki Tugas dari Teman',
    'Seorang teman dari kelas lain menawariku uang lumayan besar jika mau mengerjakan makalah dan tugas presentasinya.',
    [
      ch('Tolak tegas, tawari bimbingan belajar saja', 'Gratis · +Integritas besar, tidak dapat uang',
        'Integritasku terjaga. Ia akhirnya mau kubimbing membuat kerangka makalahnya sendiri.',
        { tone: 'good', stats: { integritas: 10, kecerdasan: 3, empati: 4 }, addFlag: 'sma_tolak_joki' }),
      ch('Terima diam-diam demi uang tambahan cepat', 'Gratis · Risiko ketahuan & turun integritas · +Kas',
        'Dompetku mendadak tebal, tapi rasa was-was terus menghantuiku setiap guru memeriksa tugas.',
        { tone: 'twist', stats: { integritas: -10, stres: 6 }, cash: 250000, cashCat: 'Lainnya',
          chain: { eventId: 'chain_joki_ketahuan_kuliah', delayYears: 3, summary: 'terbiasa menerima jasa joki tugas saat SMA' } })
    ]),
  ev('sma_03', 'sma', 'sekolah', 'Simulasi UTBK / Ujian Masuk PTN',
    'Ada try-out nasional akhir pekan ini untuk mengukur kesiapan masuk kampus atau sekolah kedinasan.',
    [
      ch('Ikut serius dan evaluasi semua soal yang salah', 'Biaya kecil · Risiko lelah · +Cerdas besar',
        'Skorku langsung menunjukkan peta kelemahan yang jelas sehingga belajarku makin terarah.',
        { tone: 'good', stats: { kecerdasan: 8, disiplin: 5, stres: 3 }, cash: -50000, cashCat: 'Pendidikan', addFlag: 'sma_rajin_tryout' }),
      ch('Istirahat dulu di rumah memulihkan tenaga', 'Gratis · -Stres, +Sehat',
        'Pikiranku kembali segar setelah pekan ujian sekolah yang melelahkan.',
        { tone: 'normal', stats: { stres: -7, kesehatan: 4 } })
    ]),
  ev('sma_04', 'sma', 'asmara', 'Cinta Monyet di Koridor Sekolah',
    'Ada teman satu angkatan yang selalu membuat jantungku berdebar setiap berpapasan di kantin atau perpustakaan.',
    [
      ch('Dekati pelan dengan tulus tanpa melupakan belajar', 'Gratis · Risiko gugup · +Bahagia besar',
        'Kami jadi saling menyemangati belajar ujian dan masa SMA terasa jauh lebih berwarna.',
        { tone: 'good', stats: { kebahagiaan: 10, stres: -5, penampilan: 3 }, relGroup: 'friends', relDelta: 8 }),
      ch('Simpan saja dalam hati dan fokus target lulus', 'Gratis · Aman · +Disiplin',
        'Kisah diam-diam itu menjadi catatan manis tersendiri di buku harianku.',
        { tone: 'normal', stats: { disiplin: 5, kecerdasan: 2 } })
    ]),
  ev('sma_05', 'sma', 'keluarga', 'Belajar Mengurus Administrasi Sendiri',
    'Menjelang usia 17 tahun, {ayah} memintaku ikut mengurus berkas fotokopi dan antre loket kelurahan sendiri.',
    [
      ch('Urus dengan sabar dan catat semua prosedurnya', 'Gratis · Risiko bosan antre · +Cerdas, +Disiplin',
        'Aku jadi paham alur surat-menyurat warga dan merasa jauh lebih siap memasuki dunia dewasa.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 6, kebahagiaan: 3 }, relGroup: 'parents', relDelta: 6 }),
      ch('Minta ayah yang berbicara di loket', 'Gratis · Cepat selesai · Belajar minimal',
        'Urusan cepat beres, tapi aku masih agak canggung berurusan dengan birokrasi.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sma_06', 'sma', 'pertemanan', 'Diajak Touring Motor Luar Kota Tanpa Izin',
    'Beberapa teman mengajak konvoi motor ke kawasan puncak akhir pekan ini tanpa memberi tahu orang tua.',
    [
      ch('Tolak tegas jika tanpa izin dan perlengkapan lengkap', 'Gratis · Risiko diledek · +Sehat, +Integritas',
        'Ternyata perjalanan mereka diguyur hujan badai dan satu motor mogok di tengah tanjakan. Untung aku tidak ikut nekat.',
        { tone: 'good', stats: { kesehatan: 4, integritas: 7, disiplin: 6 }, relGroup: 'parents', relDelta: 5 }),
      ch('Ikut nekat demi kebersamaan geng', 'Biaya sedang · Risiko tinggi kecelakaan/dimarahi',
        'Pemandangannya indah, tapi ban motorku sempat bocor malam-malam dan orang tuaku marah besar.',
        { tone: 'bad', stats: { kebahagiaan: 4, kesehatan: -5, stres: 8 }, cash: -150000, cashCat: 'Kendaraan', relGroup: 'parents', relDelta: -10 })
    ]),
  ev('sma_07', 'sma', 'keuangan', 'Tawaran Freelance Desain / Foto Acara',
    'Kenalan guru membutuhkan bantuan dokumentasi atau desain poster acara komunitas akhir pekan ini.',
    [
      ch('Terima dan kerjakan profesional tepat waktu', 'Gratis · Risiko lelah · +Uang, +Kreatif',
        'Hasil karyaku dipuji rapi dan aku menerima honor pertamaku sendiri!',
        { tone: 'good', stats: { kreativitas: 6, disiplin: 5, kebahagiaan: 7, stres: 3 }, cash: 350000, cashCat: 'Gaji', addFlag: 'sma_freelance',
          chain: { eventId: 'chain_sma_freelance_klien', delayYears: 5, summary: 'mengerjakan proyek kreatif secara profesional saat SMA' } }),
      ch('Tolak sopan karena sedang minggu ulangan', 'Gratis · Aman · Fokus sekolah',
        'Ulanganku minggu itu berjalan lancar dengan nilai memuaskan.',
        { tone: 'normal', stats: { kecerdasan: 4, stres: -2 } })
    ]),
  ev('sma_08', 'sma', 'kesehatan', 'Kopi Instan Berlebihan Saat Musim Ujian',
    'Tumpukan materi hafalan membuatku tergoda meminum beberapa gelas kopi saset tiap malam.',
    [
      ch('Batasi satu gelas pagi saja dan perbanyak air putih', 'Gratis · Risiko rendah · +Sehat, +Cerdas',
        'Jantungku tidak berdebar gelisah dan tidurku tetap pulas menjelang ujian.',
        { tone: 'good', stats: { kesehatan: 5, stres: -4, kecerdasan: 3 } }),
      ch('Minum terus demi melek sampai subuh', 'Biaya kecil · Risiko asam lambung & burnout',
        'Tanganku gemetar saat menulis jawaban dan lambungku perih beberapa hari.',
        { tone: 'bad', stats: { kesehatan: -7, stres: 8 }, cash: -35000, cashCat: 'Gaya Hidup' })
    ]),
  ev('sma_09', 'sma', 'sekolah', 'Seminar Karier Alumni SMA',
    'Para alumni datang berbagi pengalaman tentang kuliah negeri, kedinasan, beasiswa luar negeri, dan dunia kerja.',
    [
      ch('Duduk di baris depan dan aktif bertanya ke pembicara', 'Gratis · Risiko rendah · +Cerdas, +Relasi',
        'Seorang alumni memberiku kontak dan tips persiapan beasiswa yang sangat berharga!',
        { tone: 'good', stats: { kecerdasan: 6, kebahagiaan: 5, disiplin: 4 }, addFlag: 'sma_jejaring_alumni',
          chain: { eventId: 'chain_alumni_sma_rekomendasi', delayYears: 4, summary: 'aktif bertanya dan membangun kontak alumni saat SMA' } }),
      ch('Dengarkan santai dari kursi belakang', 'Gratis · Santai · Wawasan dasar',
        'Aku mendapat gambaran umum tanpa merasa terlalu terbebani.',
        { tone: 'normal', stats: { kecerdasan: 2 } })
    ]),
  ev('sma_10', 'sma', 'pertemanan', 'Bantu Teman yang Kesulitan Pelajaran',
    'Sahabatku terancam remedial Fisika/Matematika dan meminta tolong diajarkan sebelum ujian susulan.',
    [
      ch('Luangkan dua sore mengajarinya pelan-pelan', 'Gratis · Risiko waktu tersita · +Cerdas, +Relasi besar',
        'Ia lulus remedial dengan lega, dan mengajari orang lain ternyata membuat pemahamanku sendiri makin tajam!',
        { tone: 'good', stats: { kecerdasan: 5, empati: 7, kebahagiaan: 6 }, relGroup: 'friends', relDelta: 10 }),
      ch('Pinjamkan buku catatan lengkapku saja', 'Gratis · Praktis · +Relasi',
        'Catatanku yang rapi tetap sangat membantunya memahami rumus inti.',
        { tone: 'good', stats: { empati: 3 }, relGroup: 'friends', relDelta: 4 })
    ]),
  ev('sma_11', 'sma', 'keuangan', 'Tren Nongkrong Kafe Estetik',
    'Setiap pulang sekolah, lingkaran teman sering pindah nongkrong ke kafe baru yang harga minumannya lumayan mahal.',
    [
      ch('Ikut sekali sebulan saja, selebihnya pilih warung biasa', 'Biaya kecil · Seimbang · +Bahagia, +Disiplin',
        'Aku tetap akrab bergaul tanpa menguras habis uang jajan bulanan.',
        { tone: 'good', stats: { kebahagiaan: 5, disiplin: 5, stres: -3 }, cash: -65000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 4 }),
      ch('Ikut terus tiap pekan biar tidak ketinggalan cerita', 'Biaya tinggi · Risiko boros',
        'Feed fotoku keren, tapi akhir bulan aku kebingungan kehabisan uang jajan.',
        { tone: 'warn', stats: { kebahagiaan: 6, penampilan: 3, disiplin: -5 }, cash: -320000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 6 })
    ]),
  ev('sma_12', 'sma', 'kesehatan', 'Menjaga Kebugaran Jelang Seleksi',
    'Banyak jalur kampus kedinasan dan militer mensyaratkan fisik prima serta lari 12 menit.',
    [
      ch('Jadwalkan lari dan push-up tiga kali seminggu', 'Gratis · Risiko pegal awal · +Sehat besar, +Penampilan',
        'Postur tubuhku makin tegap, napas panjang, dan rasa percaya diriku meningkat drastis.',
        { tone: 'good', stats: { kesehatan: 8, penampilan: 5, disiplin: 5, stres: -4 } }),
      ch('Olahraga seadanya saat jam pelajaran saja', 'Gratis · Santai · Tanpa lelah',
        'Tenagaku aman dipakai fokus belajar teori.',
        { tone: 'normal', stats: { kesehatan: 1 } })
    ]),
  ev('sma_13', 'sma', 'keluarga', 'Konflik Jam Pulang dengan Orang Tua',
    'Kegiatan ekskul dan belajar kelompok membuatku sering pulang lewat magrib. {ibu} tampak mulai khawatir.',
    [
      ch('Selalu kirim kabar lokasi dan kenalkan teman-temanku', 'Gratis · Risiko rendah · +Relasi besar',
        'Setelah mengenal teman-temanku, ibu jauh lebih tenang dan memberi kepercayaan lebih luas.',
        { tone: 'good', stats: { integritas: 5, stres: -4, kebahagiaan: 4 }, relGroup: 'parents', relDelta: 8 }),
      ch('Diam-diam matikan notifikasi biar tidak dicari', 'Gratis · Risiko kepercayaan rusak',
        'Ibu sempat menelepon wali kelasku karena panik dan kami bertengkar cukup hebat malam itu.',
        { tone: 'bad', stats: { stres: 8, kebahagiaan: -6 }, relGroup: 'parents', relDelta: -10 })
    ]),
  ev('sma_14', 'sma', 'sekolah', 'Lomba Debat / Karya Tulis Ilmiah',
    'Guru pembimbing mengajakku menyusun makalah penelitian sederhana tentang sampah plastik di kota kami.',
    [
      ch('Riset lapangan dan kirim naskah ke tingkat provinsi', 'Biaya kecil · Risiko stres · +Cerdas besar, +Prestasi',
        'Makalah kami masuk finalis! Pengalaman riset ini menjadi bekal berharga saat kuliah nanti.',
        { tone: 'good', stats: { kecerdasan: 9, kreativitas: 5, kebahagiaan: 7, stres: 4 }, cash: -50000, cashCat: 'Pendidikan', addFlag: 'sma_peneliti_muda' }),
      ch('Bantu jadi penyunting bahasa untuk tim saja', 'Gratis · Ringan · +Cerdas',
        'Aku tetap belajar struktur penulisan ilmiah tanpa tekanan tampil di panggung.',
        { tone: 'good', stats: { kecerdasan: 4, disiplin: 3 } })
    ]),
  ev('sma_15', 'sma', 'lingkungan', 'Bakti Sosial ke Panti Asuhan',
    'Rohis/OSIS sekolah mengadakan bakti sosial mengajar anak-anak panti asuhan dan menggalang buku bekas.',
    [
      ch('Sumbang buku lama dan ikut mengajar seharian', 'Gratis · Risiko lelah · +Empati besar, +Bahagia',
        'Melihat tawa adik-adik di panti membuatku jauh lebih bersyukur atas hidupku.',
        { tone: 'good', stats: { empati: 9, kebahagiaan: 8, stres: -5 } }),
      ch('Titip donasi uang saku saja', 'Biaya kecil · Praktis · +Empati',
        'Sumbangan kecilku ikut menambah paket alat tulis untuk mereka.',
        { tone: 'good', stats: { empati: 4, kebahagiaan: 3 }, cash: -50000, cashCat: 'Lainnya' })
    ]),
  ev('sma_16', 'sma', 'keuangan', 'Tawaran Cicilan Ponsel / PayLater Remaja',
    'Ponsel keluaran terbaru sedang viral, dan seorang kenalan menawarkan pinjaman talangan agar bisa langsung beli.',
    [
      ch('Tolak utang dan pakai ponsel yang ada dulu', 'Gratis · Aman · +Disiplin besar',
        'Aku terbebas dari cicilan yang mencekik dan tidur jauh lebih tenang.',
        { tone: 'good', stats: { disiplin: 8, stres: -4, integritas: 4 } }),
      ch('Ambil talangan demi gengsi di sekolah', 'Biaya besar · Risiko utang & stres tinggi',
        'Sebulan kemudian aku pusing setengah mati mencari uang untuk menutup cicilan tiap pekan.',
        { tone: 'bad', stats: { penampilan: 3, stres: 12, kebahagiaan: -6 }, cash: -450000, cashCat: 'Gaya Hidup' })
    ], { minYear: 2016 }),
  ev('sma_17', 'sma', 'sekolah', 'Latihan Wawancara Beasiswa / Kedinasan',
    'Guru BK mengadakan simulasi wawancara untuk siswa yang mengincar beasiswa atau sekolah kedinasan.',
    [
      ch('Ikut simulasi dan catat semua masukan perbaikan', 'Gratis · Risiko gugup · +Cerdas, +Penampilan',
        'Cara bicaraku jauh lebih terstruktur, tegas, dan meyakinkan.',
        { tone: 'good', stats: { kecerdasan: 6, penampilan: 5, disiplin: 5 } }),
      ch('Lewatkan dulu karena belum yakin arah tujuan', 'Gratis · Santai · Tanpa tekanan',
        'Aku memilih memikirkan ulang pilihan jurusan dengan tenang di rumah.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sma_18', 'sma', 'pertemanan', 'Beda Pendapat di Organisasi Sekolah',
    'Rapat ekskul memanas karena dua kubu bersikeras soal konsep acara tahunan.',
    [
      ch('Tengahi dengan tenang dan gabungkan ide terbaik keduanya', 'Gratis · Risiko lelah · +Cerdas, +Empati, +Relasi',
        'Kedua pihak sepakat dan rapat selesai dengan senyuman. Banyak teman makin menghormatiku.',
        { tone: 'good', stats: { empati: 6, kecerdasan: 4, kebahagiaan: 5 }, relGroup: 'friends', relDelta: 8 }),
      ch('Pilih ikut suara terbanyak biar cepat pulang', 'Gratis · Aman · Cepat selesai',
        'Rapat cepat bubar tanpa drama tambahan.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sma_19', 'sma', 'kesehatan', 'Merawat Kebersihan dan Gaya Berpakaian',
    'Memasuki masa remaja akhir, aku mulai memperhatikan kerapian seragam, sepatu, dan aroma tubuh.',
    [
      ch('Biasakan menyetrika seragam sendiri dan merawat diri', 'Biaya kecil · +Penampilan besar, +Disiplin',
        'Penampilanku selalu rapi segar setiap pagi, membuatku makin disegani di sekolah.',
        { tone: 'good', stats: { penampilan: 8, disiplin: 5, kebahagiaan: 4 }, cash: -60000, cashCat: 'Gaya Hidup' }),
      ch('Cuek saja yang penting nyaman', 'Gratis · Santai',
        'Aku tetap tampil apa adanya tanpa ribet di pagi hari.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sma_20', 'sma', 'keluarga', 'Mendengarkan Cerita Perjuangan Orang Tua',
    'Suatu malam di teras, {ayah} bercerita bagaimana dulu ia merintis hidup dari nol demi menyekolahkanku.',
    [
      ch('Simak baik-baik dan berjanji tidak menyia-nyiakan usaha mereka', 'Gratis · Risiko rendah · +Relasi besar, +Disiplin',
        'Malam itu menjadi titik balik semangat belajarku. Hubunganku dengan keluarga makin hangat.',
        { tone: 'good', stats: { disiplin: 7, empati: 7, kebahagiaan: 6 }, relGroup: 'parents', relDelta: 10 }),
      ch('Dengarkan sebentar lalu izin masuk belajar', 'Gratis · Sopan · +Cerdas',
        'Ayah mengerti dan menepuk bahuku pelan memberi semangat.',
        { tone: 'normal', stats: { kecerdasan: 2 }, relGroup: 'parents', relDelta: 3 })
    ]),
  ev('sma_21', 'sma', 'sekolah', 'Eksperimen Praktikum Laboratorium',
    'Di lab kimia/biologi, kelompokku diminta menguji larutan dengan teliti sesuai lembar kerja.',
    [
      ch('Ikuti prosedur keselamatan dan catat data akurat', 'Gratis · Risiko rendah · +Cerdas, +Disiplin',
        'Laporan praktikum kami jadi percontohan karena data dan analisisnya sangat rapi.',
        { tone: 'good', stats: { kecerdasan: 6, disiplin: 4 } }),
      ch('Asal mencampur bahan biar cepat melihat warna berubah', 'Gratis · Risiko teguran keras lab',
        'Tabung reaksi meluap berbusa dan kami harus membersihkan meja lab sambil ditegur guru.',
        { tone: 'warn', stats: { disiplin: -4, stres: 5 } })
    ]),
  ev('sma_22', 'sma', 'keuangan', 'Belajar Mencatat Pengeluaran Bulanan',
    'Uang saku SMA mulai lebih besar tapi sering terasa cepat habis entah ke mana.',
    [
      ch('Catat setiap pemasukan dan jajanan di buku kecil', 'Gratis · Risiko rendah · +Disiplin, +Tabungan',
        'Aku terkejut melihat berapa banyak uang jajan yang bisa kuhemat! Akhir tahun tabunganku tebal.',
        { tone: 'good', stats: { disiplin: 7, kecerdasan: 3 }, cash: 200000, cashCat: 'Lainnya', addFlag: 'sma_melek_finansial',
          chain: { eventId: 'chain_melek_finansial_dewasa', delayYears: 8, summary: 'rajin mencatat keuangan sejak SMA' } }),
      ch('Pakai seperlunya saja tanpa dicatat', 'Gratis · Santai',
        'Hidup terasa lebih simpel meski kadang kaget saat dompet menipis.',
        { tone: 'normal', stats: { stres: -2 } })
    ]),
  ev('sma_23', 'sma', 'pertemanan', 'Study Tour / Kunjungan Kampus',
    'Sekolah mengadakan kunjungan ke kampus negeri dan museum sejarah selama dua hari.',
    [
      ch('Ikut dan foto sebanyak mungkin kenangan bersama sahabat', 'Biaya sedang · +Bahagia besar, +Cerdas',
        'Malam keakraban di bus dan berkeliling kampus impian membuat semangatku menyala-nyala!',
        { tone: 'good', stats: { kebahagiaan: 10, kecerdasan: 4, stres: -7 }, cash: -350000, cashCat: 'Pendidikan', relGroup: 'friends', relDelta: 9 }),
      ch('Tidak ikut demi menghemat biaya keluarga', 'Gratis · Hemat · +Empati',
        'Orang tuaku sangat menghargai pengertianku dan aku memakai waktu luang untuk belajar mandiri.',
        { tone: 'good', stats: { disiplin: 5, empati: 5, kecerdasan: 3 }, relGroup: 'parents', relDelta: 6 })
    ]),
  ev('sma_24', 'sma', 'kesehatan', 'Tekanan Nilai Menjelang Kelulusan',
    'Persaingan peringkat paralel dan target kampus membuat dadaku kadang terasa sesak.',
    [
      ch('Curhat ke guru BK / orang tua dan bagi jadwal istirahat', 'Gratis · Risiko rendah · -Stres besar',
        'Beban di kepalaku terurai. Aku sadar kesehatan mental sama pentingnya dengan nilai rapor.',
        { tone: 'good', stats: { stres: -12, kesehatan: 5, kebahagiaan: 6 }, relGroup: 'parents', relDelta: 5 }),
      ch('Paksa belajar nonstop tanpa jeda akhir pekan', 'Gratis · Risiko burnout tinggi · +Cerdas',
        'Materiku memang bertambah, tapi aku sempat jatuh flu karena kelelahan.',
        { tone: 'warn', stats: { kecerdasan: 6, stres: 10, kesehatan: -6 } })
    ], { minStress: 35 }),
  ev('sma_25', 'sma', 'lingkungan', 'Pelatihan Pertolongan Pertama (PMR)',
    'Palang Merah Remaja mengadakan pelatihan singkat penanganan pingsan dan luka ringan terbuka untuk semua siswa.',
    [
      ch('Ikut praktik penuh sampai hafal langkah dasarnya', 'Gratis · Risiko rendah · +Sehat, +Cerdas, +Empati',
        'Ilmu pertolongan pertama ini kelak membuatku sigap saat menghadapi keadaan darurat.',
        { tone: 'good', stats: { kecerdasan: 4, kesehatan: 4, empati: 6 }, addFlag: 'sma_ilmu_p3k' }),
      ch('Lewatkan saja untuk istirahat di kantin', 'Gratis · Santai · -Stres',
        'Aku memilih mengisi perut dan mengobrol santai.',
        { tone: 'normal', stats: { stres: -2, kebahagiaan: 2 } })
    ]),
  ev('sma_26', 'sma', 'sekolah', 'Membuat Buku Tahunan Sekolah',
    'Panitia angkatan mengajak seluruh siswa berfoto tema vintage dan menulis pesan kenangan.',
    [
      ch('Ikut sesi foto dan tulis pesan tulus untuk teman-teman', 'Biaya sedang · +Bahagia besar, +Relasi',
        'Foto polaroid dan tulisan tangan di buku tahunan ini akan selalu kukenang sampai tua!',
        { tone: 'good', stats: { kebahagiaan: 9, penampilan: 3, stres: -5 }, cash: -200000, cashCat: 'Hiburan', relGroup: 'friends', relDelta: 7 }),
      ch('Ikut foto bersama saja tanpa membeli buku cetak', 'Gratis · Hemat · +Bahagia',
        'Aku tetap punya foto digitalnya bersama sahabat tanpa keluar biaya besar.',
        { tone: 'normal', stats: { kebahagiaan: 5, disiplin: 3 } })
    ], { minAge: 17 }),
  ev('sma_27', 'sma', 'keuangan', 'Menjual Buku Pelajaran Bekas Layak Pakai',
    'Buku paket dan latihan soal kelas sebelumnya masih sangat bersih dan tersusun rapi di rak.',
    [
      ch('Hibahkan ke adik kelas yang membutuhkan', 'Gratis · +Empati besar, +Reputasi',
        'Adik kelasku sangat berterima kasih dan berjanji merawat buku penuh catatanku itu.',
        { tone: 'good', stats: { empati: 8, kebahagiaan: 6, integritas: 4 } }),
      ch('Jual murah ke bursa buku bekas sekolah', 'Gratis · +Uang saku',
        'Rak kamarku jadi lega dan aku mendapat tambahan kas untuk membeli buku latihan baru.',
        { tone: 'good', stats: { disiplin: 4 }, cash: 120000, cashCat: 'Lainnya' })
    ]),
  ev('sma_28', 'sma', 'pertemanan', 'Sahabat Berencana Pindah Kota Setelah Lulus',
    'Sahabat karibku bercerita ia harus ikut orang tuanya pindah ke pulau lain selepas SMA.',
    [
      ch('Habiskan sore terakhir berfoto dan tukar alamat/kontak', 'Gratis · +Bahagia haru, +Relasi kuat',
        'Meski sedih, kami berjanji akan tetap saling berkabar dan bertemu lagi saat sukses nanti.',
        { tone: 'good', stats: { kebahagiaan: 5, empati: 7 }, relGroup: 'friends', relDelta: 10, addFlag: 'janji_sahabat_sma',
          chain: { eventId: 'chain_sahabat_sma_rantau', delayYears: 7, summary: 'menjaga janji persahabatan sebelum berpisah lulus SMA' } }),
      ch('Ucapkan selamat jalan singkat di hari perpisahan', 'Gratis · Singkat · Tanpa drama',
        'Kami berjabat tangan hangat sebelum melangkah ke babak hidup masing-masing.',
        { tone: 'normal', stats: { kebahagiaan: 2 } })
    ], { minAge: 17 }),
  ev('sma_29', 'sma', 'kesehatan', 'Belajar Mengatur Pola Makan Mandiri',
    'Jadwal bimbel dan sekolah membuatku sering telat makan siang lalu makan terlalu banyak di malam hari.',
    [
      ch('Siapkan bekal praktis dan buah potong tiap pagi', 'Biaya kecil · +Sehat, +Disiplin',
        'Energi belajarku stabil dari pagi hingga sore dan berat badanku terjaga ideal.',
        { tone: 'good', stats: { kesehatan: 6, penampilan: 4, disiplin: 5 }, cash: -60000, cashCat: 'Gaya Hidup' }),
      ch('Beli makanan cepat saji saja yang praktis', 'Biaya sedang · Cepat tapi kurang sehat',
        'Memang menghemat waktu, tapi lama-lama badanku terasa lebih mudah lelah.',
        { tone: 'warn', stats: { kesehatan: -4, kebahagiaan: 3 }, cash: -140000, cashCat: 'Gaya Hidup' })
    ]),
  ev('sma_30', 'sma', 'sekolah', 'Tawaran Menjadi Asisten Lab / Perpustakaan',
    'Kepala perpustakaan mencari siswa teliti untuk membantu katalog buku setiap pulang sekolah dua kali seminggu.',
    [
      ch('Terima demi pengalaman dan surat rekomendasi', 'Gratis · Risiko waktu tersita · +Cerdas, +Disiplin',
        'Aku bisa membaca banyak buku baru lebih dulu dan mendapat surat keterangan aktif dari sekolah.',
        { tone: 'good', stats: { kecerdasan: 6, disiplin: 6, integritas: 4, stres: 2 } }),
      ch('Tolak sopan karena jadwal les sudah padat', 'Gratis · Aman · Jaga stamina',
        'Aku menjaga fokus utama agar tidak kewalahan.',
        { tone: 'normal', stats: { stres: -3 } })
    ]),
  ev('sma_31', 'sma', 'keluarga', 'Membuat KTP Pertama dan Rekening Bank',
    'Usiaku sudah cukup memiliki identitas resmi dan buku tabungan atas nama sendiri.',
    [
      ch('Buka tabungan pelajar dan mulai pisahkan dana darurat', 'Gratis · +Disiplin, +Cerdas finansial',
        'Melihat namaku tercetak di kartu identitas dan buku tabungan membuatku merasa benar-benar beranjak dewasa.',
        { tone: 'good', stats: { disiplin: 6, kecerdasan: 3, kebahagiaan: 5 } }),
      ch('Simpan tunai saja di dompet seperti biasa', 'Gratis · Praktis · Tanpa bank',
        'Uang mudah diambil kapan saja meski lebih rawan terpakai jajan.',
        { tone: 'normal', stats: { disiplin: -1 } })
    ], { minAge: 17 }),
  ev('sma_32', 'sma', 'prestasi', 'Malam Pengumuman Kelulusan SMA',
    'Suasana tegang menyelimuti angkatan menjelang pengumuman kelulusan. Banyak anak menyiapkan cat semprot untuk corat-coret baju.',
    [
      ch('Sumbangkan seragam bersihku ke adik kelas & syukuran sederhana', 'Gratis · +Integritas, +Empati, +Bahagia',
        'Seragam putih abuku bermanfaat bagi yang membutuhkan, dan aku merayakan kelulusan dengan makan hangat bersama keluarga.',
        { tone: 'good', stats: { integritas: 8, empati: 7, kebahagiaan: 9 }, relGroup: 'parents', relDelta: 8 }),
      ch('Ikut corat-coret seragam dan konvoi keliling kota', 'Gratis · Risiko ditertibkan/celaka · +Bahagia sesaat',
        'Euforianya meriah sekali, tapi sempat terkena teguran petugas lalu lintas di persimpangan.',
        { tone: 'warn', stats: { kebahagiaan: 6, integritas: -4, stres: 4 } })
    ], { minAge: 17 })
];

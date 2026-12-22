/**
 * Seed Data Fase 1 — Katalog Edukasi & Dakwah Fiqh Sakinah Zakat
 * Terdiri dari tepat 5 artikel ensiklopedia + 8 golongan mustahik (total 13 baris di tabel edukasi_zakat)
 * serta 1 akun demo untuk pengujian autentikasi & profil.
 *
 * Acuan Standar Terkunci:
 * - Emas 85 gr x Rp1.400.000/gr = Rp119.000.000/tahun (Rp9.916.667/bulan), kadar 2,5%
 * - Fitrah 2,5 kg (3,5 liter) beras x Rp15.000/kg = Rp37.500/jiwa
 * - Rujukan: Al-Qur'an Terjemahan Kemenag RI, Fatwa MUI No. 3/2003, & BAZNAS RI
 */

export const edukasiZakatData = [
  // =========================================================================
  // 5 ARTIKEL ENSIKLOPEDIA FIQH ZAKAT
  // =========================================================================
  {
    slug: 'pengertian-dan-hikmah-zakat',
    judul: 'Pengertian, Kedudukan, dan Hikmah Zakat dalam Islam',
    kategori: 'Dasar Zakat',
    urutan: 1,
    ringkasan:
      'Memahami hakikat zakat sebagai rukun Islam ketiga yang menyucikan harta dan jiwa serta membangun solidaritas sosial umat.',
    deskripsi:
      'Secara bahasa, zakat berarti tumbuh, berkembang, bersih, dan suci. Secara istilah fiqh, zakat adalah kewajiban mengeluarkan sebagian harta tertentu yang telah memenuhi syarat nisab dan haul untuk disalurkan kepada delapan golongan mustahik. Menunaikan zakat membersihkan jiwa dari sifat kikir, menyucikan harta dari hak orang lain, sekaligus menggerakkan pemerataan ekonomi umat.',
    konten:
      'Zakat merupakan rukun Islam ketiga yang sejajar penyebutannya dengan shalat di puluhan ayat Al-Qur`an. Berbeda dengan infak dan sedekah sunnah, zakat memiliki ketetapan hukum wajib (`fardhu `ain`), kadar tertentu (umumnya 2,5%), batas minimal harta (nisab), dan sasaran penerima yang ditetapkan secara langsung oleh Allah SWT dalam QS. At-Taubah: 60. Hikmah zakat mencakup dimensi spiritual (tazkiyatun nafs), dimensi finansial (keberkahan dan pertumbuhan harta), serta dimensi sosial (mengentaskan kemiskinan dan menjaga martabat kaum dhuafa).',
    isi_dalil_arab:
      'خُذْ مِنْ أَمْوَالِهِمْ صَدَقَةً تُطَهِّرُهُمْ وَتُزَكِّيهِمْ بِهَا وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَهُمْ ۗ وَاللَّهُ سَمِيعٌ عَلِيمٌ',
    dalil_latin:
      'Khudz min amwalihim shadaqatan tuthahhiruhum wa tuzakkihim biha wa shalli `alaihim, inna shalataka sakanul lahum, wallahu sami`un `alim.',
    terjemahan:
      'Ambillah zakat dari harta mereka, guna membersihkan dan menyucikan mereka, dan berdoalah untuk mereka. Sesungguhnya doamu itu (menumbuhkan) ketenteraman jiwa bagi mereka. Allah Maha Mendengar, Maha Mengetahui.',
    sumber_rujukan: 'QS. At-Taubah: 103 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'syarat-wajib-nisab-dan-haul-zakat',
    judul: 'Syarat Wajib Zakat: Kepemilikan Penuh, Nisab, dan Haul',
    kategori: 'Fiqh Zakat',
    urutan: 2,
    ringkasan:
      'Panduan memahami syarat wajib muzaki, batas minimal nisab setara 85 gram emas, dan ketentuan haul satu tahun qamariyah.',
    deskripsi:
      'Seseorang berkewajiban menunaikan zakat maal apabila memenuhi syarat: beragama Islam, merdeka, memiliki harta secara penuh (milkut tam), harta berkembang atau berpotensi berkembang, mencapai batas minimal (nisab) setara 85 gram emas murni (Rp119.000.000 per tahun pada acuan Rp1.400.000/gram), melampaui kebutuhan pokok serta utang jatuh tempo, dan telah mencapai masa kepemilikan satu tahun (haul).',
    konten:
      'Dalam fiqh zakat, nisab berfungsi sebagai indikator kecukupan ekonomi muzaki agar kewajiban zakat hanya dibebankan kepada mereka yang mampu. Standar BAZNAS RI mengacu pada nisab 85 gram emas murni (Rp1.400.000/gram), sehingga nisab tahunan ditetapkan sebesar Rp119.000.000/tahun dan nisab bulanan sebesar Rp9.916.667/bulan. Adapun syarat haul (1 tahun hijriah/qamariyah) berlaku untuk zakat maal seperti tabungan, emas, dan perniagaan, sementara zakat hasil pertanian dan zakat penghasilan dapat ditunaikan saat menerima hasil/gaji tanpa menunggu haul.',
    isi_dalil_arab:
      'وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ وَارْكَعُوا مَعَ الرَّاكِعِينَ',
    dalil_latin:
      'Wa aqimush-shalata wa atuz-zakata warka`u ma`ar-raki`in.',
    terjemahan:
      'Dan laksanakanlah salat, tunaikanlah zakat, dan rukuklah beserta orang yang rukuk.',
    sumber_rujukan: 'QS. Al-Baqarah: 43 (Terjemahan Kemenag RI) & Standar BAZNAS RI',
  },
  {
    slug: 'zakat-penghasilan-dan-profesi',
    judul: 'Zakat Penghasilan dan Profesi Menurut Fatwa MUI & BAZNAS',
    kategori: 'Zakat Penghasilan',
    urutan: 3,
    ringkasan:
      'Penjelasan hukum, dasar dalil, batas nisab bulanan Rp9.916.667, dan cara menghitung zakat profesi sebesar 2,5%.',
    deskripsi:
      'Zakat penghasilan (zakat profesi) adalah zakat yang dikeluarkan dari pendapatan halal hasil pekerjaan, keahlian, gaji rutin, honorarium, atau jasa profesional. Berdasarkan Fatwa MUI No. 3 Tahun 2003 dan BAZNAS RI, seluruh penghasilan halal wajib dizakati sebesar 2,5% apabila telah mencapai nisab setara 85 gram emas per tahun (Rp119.000.000/tahun) atau Rp9.916.667/bulan.',
    konten:
      'Para ulama kontemporer seperti Syaikh Yusuf al-Qaradhawi serta Majelis Ulama Indonesia melalui Fatwa MUI No. 3 Tahun 2003 menganalogikan (qiyas syabah) zakat penghasilan dengan zakat pertanian dari sisi waktu pengeluaran (saat menerima penghasilan) dan dengan zakat emas/perak dari sisi kadar (2,5%) serta nisabnya (85 gram emas). Bila penghasilan bulanan bersih mencapai atau melebihi Rp9.916.667, muzaki menunaikan 2,5% setiap bulan; sedangkan bila belum mencapai nisab, muzaki belum wajib zakat namun tetap dianjurkan berinfak atau bersedekah.',
    isi_dalil_arab:
      'يَا أَيُّهَا الَّذِينَ آمَنُوا أَنْفِقُوا مِنْ طَيِّبَاتِ مَا كَسَبْتُمْ وَمِمَّا أَخْرَجْنَا لَكُمْ مِنَ الْأَرْضِ',
    dalil_latin:
      'Ya ayyuhalladzina amanu anfiqu min thayyibati ma kasabtum wa mimma akhrajna lakum minal-ardh.',
    terjemahan:
      'Wahai orang-orang yang beriman! Infakkanlah sebagian dari hasil usahamu yang baik-baik dan sebagian dari apa yang Kami keluarkan dari bumi untukmu.',
    sumber_rujukan: 'QS. Al-Baqarah: 267 (Terjemahan Kemenag RI) & Fatwa MUI No. 3/2003',
  },
  {
    slug: 'zakat-maal-harta-simpanan-dan-emas',
    judul: 'Zakat Maal: Tabungan, Investasi, dan Kepemilikan Emas 85 Gram',
    kategori: 'Zakat Maal',
    urutan: 4,
    ringkasan:
      'Ketentuan perhitungan zakat atas harta simpanan, deposito, emas batangan, serta pengurangan utang jatuh tempo sebelum zakat.',
    deskripsi:
      'Zakat maal dikenakan atas harta kekayaan yang dimiliki secara penuh dan disimpan selama satu tahun (haul), meliputi tabungan, deposito, logam mulia (emas/perak), saham, reksadana, dan aset perdagangan. Total harta bersih (aset dikurangi utang yang jatuh tempo pada tahun berjalan) wajib dizakati sebesar 2,5% jika mencapai nisab 85 gram emas (Rp119.000.000).',
    konten:
      'Emas murni seberat 20 dinar (setara 85 gram emas 24 karat) menjadi standar baku nisab zakat maal dalam hadis Nabi Muhammad SAW. Pada harga acuan proyek Rp1.400.000 per gram, batas nisabnya adalah Rp119.000.000. Perlu diperhatikan bahwa aset yang digunakan langsung untuk kebutuhan pokok (rumah tinggal utama dan kendaraan operasional harian) tidak masuk objek zakat maal. Sementara simpanan likuid, emas investasi, dan perhiasan simpanan yang melebihi batas wajar digabungkan dalam perhitungan harta wajib zakat.',
    isi_dalil_arab:
      'وَالَّذِينَ يَكْنِزُونَ الذَّهَبَ وَالْفِضَّةَ وَلَا يُنْفِقُونَهَا فِي سَبِيلِ اللَّهِ فَبَشِّرْهُمْ بِعَذَابٍ أَلِيمٍ',
    dalil_latin:
      'Walladzina yaknizunadz-dzahaba wal-fidhdhata wa la yunfiqunaha fi sabilillahi fa basysyirhum bi`adzabin alim.',
    terjemahan:
      'Dan orang-orang yang menyimpan emas dan perak dan tidak menginfakkannya di jalan Allah, maka berikanlah kabar gembira kepada mereka, (bahwa mereka akan mendapat) azab yang pedih.',
    sumber_rujukan: 'QS. At-Taubah: 34 (Terjemahan Kemenag RI) & HR. Abu Dawud No. 1573',
  },
  {
    slug: 'zakat-fitrah-penyucian-jiwa-ramadhan',
    judul: 'Zakat Fitrah: Ketentuan Takaran, Waktu Pelaksanaan, dan Nilai Uang',
    kategori: 'Zakat Fitrah',
    urutan: 5,
    ringkasan:
      'Aturan lengkap zakat fitrah sebesar 2,5 kg / 3,5 liter beras atau setara Rp37.500 per jiwa sebelum shalat Idul Fitri.',
    deskripsi:
      'Zakat fitrah wajib ditunaikan oleh setiap muslim—baik dewasa maupun anak-anak yang masih hidup hingga terbenam matahari akhir Ramadhan—yang memiliki kelebihan kebutuhan pokok pada malam dan hari raya Idul Fitri. Besarannya adalah 1 sha` makanan pokok, yakni 2,5 kg atau 3,5 liter beras per jiwa, atau dapat dikonversi dalam bentuk uang setara Rp37.500/jiwa (acuan beras Rp15.000/kg).',
    konten:
      'Zakat fitrah memiliki dua tujuan utama sebagaimana hadis Ibnu Abbas RA: menyucikan orang yang berpuasa dari perbuatan sia-sia dan perkataan kotor, sekaligus mencukupi kebutuhan pangan kaum fakir miskin di hari raya Idul Fitri agar mereka turut merasakan kebahagiaan. Waktu paling utama (afdal) menunaikan zakat fitrah adalah sejak terbit fajar hari Idul Fitri hingga sebelum pelaksanaan shalat Id, dan boleh pula ditunaikan sejak awal bulan Ramadhan melalui amil resmi.',
    isi_dalil_arab:
      'فَرَضَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ زَكَاةَ الْفِطْرِ صَاعًا مِنْ تَمْرٍ أَوْ صَاعًا مِنْ شَعِيرٍ عَلَى الْعَبْدِ وَالْحُرِّ وَالذَّكَرِ وَالْأُنْثَى وَالصَّغِيرِ وَالْكَبِيرِ مِنَ الْمُسْلِمِينَ',
    dalil_latin:
      'Faradha Rasulullah shallallahu `alaihi wa sallam zakatal-fithri sha`an min tamrin au sha`an min sya`irin `alal-`abdi wal-hurri wadz-dzakari wal-untsa wash-shaghiri wal-kabiri minal-muslimin.',
    terjemahan:
      'Rasulullah SAW mewajibkan zakat fitrah sebesar satu sha` kurma atau satu sha` gandum atas setiap budak maupun orang merdeka, laki-laki maupun perempuan, anak kecil maupun orang dewasa dari kalangan kaum muslimin.',
    sumber_rujukan: 'HR. Bukhari No. 1503 & HR. Muslim No. 984; Standar BAZNAS RI',
  },

  // =========================================================================
  // 8 GOLONGAN MUSTAHIK (ASNAF — QS. AT-TAUBAH: 60)
  // =========================================================================
  {
    slug: 'mustahik-fakir',
    judul: 'Fakir',
    kategori: 'Mustahik',
    urutan: 1,
    ringkasan:
      'Orang yang hampir tidak memiliki harta atau penghasilan sehingga tidak mampu memenuhi kebutuhan pokok sehari-hari.',
    deskripsi:
      'Fakir adalah golongan pertama penerima zakat, yaitu orang yang amat sengsara hidupnya, tidak mempunyai harta dan tenaga, atau penghasilannya kurang dari separuh kebutuhan pokok minimal untuk diri dan tanggungannya.',
    konten:
      'Dalam distribusi zakat, kaum fakir menjadi prioritas utama karena keterbatasan ekstrem dalam memenuhi sandang, pangan, dan papan. Penyaluran zakat kepada fakir dapat berbentuk bantuan konsumtif untuk bertahan hidup maupun modal produktif bagi yang masih memiliki kemampuan berusaha.',
    isi_dalil_arab: 'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ',
    dalil_latin: 'Innamash-shadaqatu lil-fuqara`i',
    terjemahan: 'Sesungguhnya zakat itu hanyalah untuk orang-orang fakir...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'mustahik-miskin',
    judul: 'Miskin',
    kategori: 'Mustahik',
    urutan: 2,
    ringkasan:
      'Orang yang memiliki pekerjaan atau penghasilan, tetapi hasilnya belum mencukupi kebutuhan dasar yang layak.',
    deskripsi:
      'Miskin adalah orang yang memiliki harta atau mata pencaharian tetap maupun tidak tetap, namun penghasilannya hanya mampu menutup sebagian kebutuhan pokok (sekitar separuh atau lebih, tetapi belum mencukupi kebutuhan layak keluarga).',
    konten:
      'Perbedaan utama fakir dan miskin menurut mayoritas ulama Syafi`iyah adalah tingkat kecukupan kebutuhan dasar: fakir jauh di bawah separuh kebutuhan, sedangkan miskin telah memiliki penghasilan namun tetap mengalami defisit untuk hidup layak. Zakat membantu mengangkat kemandirian ekonomi golongan miskin.',
    isi_dalil_arab: 'وَالْمَسَاكِينِ',
    dalil_latin: 'Wal-masakini',
    terjemahan: '...orang-orang miskin...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'mustahik-amil',
    judul: 'Amil',
    kategori: 'Mustahik',
    urutan: 3,
    ringkasan:
      'Pihak atau lembaga resmi yang bertugas menghimpun, mengelola, mencatat, dan menyalurkan dana zakat secara amanah.',
    deskripsi:
      'Amil zakat adalah orang atau badan resmi (seperti BAZNAS dan LAZ terakreditasi) yang diangkat oleh otoritas berwenang untuk melaksanakan operasional pengumpulan, pendataan muzaki-mustahik, pendistribusian, dan pelaporan zakat.',
    konten:
      'Hak amil atas dana zakat dibatasi secara proporsional sesuai ketentuan syariah dan regulasi (maksimal 1/8 atau 12,5% dari dana zakat yang dikelola) agar tata kelola zakat berjalan profesional, transparan, dan akuntabel.',
    isi_dalil_arab: 'وَالْعَامِلِينَ عَلَيْهَا',
    dalil_latin: 'Wal-`amilina `alaiha',
    terjemahan: '...pengurus-pengurus zakat (amil zakat)...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI) & UU No. 23/2011',
  },
  {
    slug: 'mustahik-mualaf',
    judul: 'Mualaf',
    kategori: 'Mustahik',
    urutan: 4,
    ringkasan:
      'Orang yang baru memeluk Islam dan membutuhkan penguatan iman serta dukungan sosial-ekonomi.',
    deskripsi:
      'Mualaf adalah orang yang baru masuk Islam sehingga imannya masih perlu dikuatkan, atau seseorang yang diharapkan kecenderungan hatinya terhadap Islam dan membutuhkan perlindungan sosial karena kehilangan dukungan keluarga/ekonomi.',
    konten:
      'Pemberian zakat kepada mualaf mencerminkan kasih sayang Islam dalam merangkul saudara baru agar terbina keimanannya dan terbantu kebutuhan hidupnya selama masa adaptasi.',
    isi_dalil_arab: 'وَالْمُؤَلَّفَةِ قُلُوبُهُمْ',
    dalil_latin: 'Wal-mu`allafati qulubuhum',
    terjemahan: '...para mualaf yang dibujuk/dilunakkan hatinya...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'mustahik-riqab',
    judul: 'Riqab',
    kategori: 'Mustahik',
    urutan: 5,
    ringkasan:
      'Hamba sahaya atau korban perbudakan modern yang membutuhkan pembebasan untuk mendapatkan kemerdekaan diri.',
    deskripsi:
      'Riqab pada awalnya merujuk pada hamba sahaya yang ingin memerdekakan dirinya (mukatab). Dalam konteks kontemporer menurut kajian fiqh BAZNAS, asnaf riqab dapat diperluas untuk pembebasan korban perdagangan manusia (human trafficking) atau pekerja yang terjerat praktik perbudakan modern.',
    konten:
      'Keberadaan golongan riqab dalam QS. At-Taubah: 60 menunjukkan misi besar Islam dalam menghapus perbudakan dan memuliakan martabat kemanusiaan secara bertahap dan sistemik.',
    isi_dalil_arab: 'وَفِي الرِّقَابِ',
    dalil_latin: 'Wa fir-riqabi',
    terjemahan: '...untuk (memerdekakan) hamba sahaya...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI) & Fiqh Zakat BAZNAS',
  },
  {
    slug: 'mustahik-gharimin',
    judul: 'Gharimin',
    kategori: 'Mustahik',
    urutan: 6,
    ringkasan:
      'Orang yang terlilit utang untuk memenuhi kebutuhan hidup halal atau mendamaikan perselisihan, dan tidak sanggup melunasinya.',
    deskripsi:
      'Gharimin adalah orang yang menanggung beban utang jatuh tempo untuk keperluan yang mubah (kebutuhan pokok, pengobatan, pendidikan, atau mendamaikan sengketa sosial) dan tidak memiliki harta yang cukup untuk melunasinya.',
    konten:
      'Syarat penerima zakat kategori gharimin adalah utang tersebut bukan berasal dari perbuatan maksiat atau gaya hidup berlebih-lebihan, sudah jatuh tempo, dan tidak dapat dilunasi dari aset yang dimiliki.',
    isi_dalil_arab: 'وَالْغَارِمِينَ',
    dalil_latin: 'Wal-gharimina',
    terjemahan: '...untuk (membebaskan) orang yang berutang...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'mustahik-fisabilillah',
    judul: 'Fisabilillah',
    kategori: 'Mustahik',
    urutan: 7,
    ringkasan:
      'Pejuang di jalan Allah, termasuk kegiatan dakwah, pendidikan Islam, dan syiar agama untuk kemaslahatan umat.',
    deskripsi:
      'Fisabilillah adalah orang atau kegiatan yang berjuang menegakkan agama Allah SWT secara tulus tanpa menerima gaji tetap yang mencukupi, mencakup dakwah, pendidikan keislaman, pembinaan guru ngaji/dai di pelosok, serta penguatan syiar Islam.',
    konten:
      'Mayoritas ulama dan lembaga zakat kontemporer memaknai fisabilillah secara terukur untuk program dakwah, beasiswa santri/pelajar kurang mampu, dan pembinaan keagamaan yang berdampak langsung bagi kemaslahatan umat.',
    isi_dalil_arab: 'وَفِي سَبِيلِ اللَّهِ',
    dalil_latin: 'Wa fi sabilillahi',
    terjemahan: '...untuk jalan Allah...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
  {
    slug: 'mustahik-ibnu-sabil',
    judul: 'Ibnu Sabil',
    kategori: 'Mustahik',
    urutan: 8,
    ringkasan:
      'Musafir yang sedang melakukan perjalanan baik (bukan maksiat) dan kehabisan bekal sehingga tidak mampu melanjutkan atau pulang.',
    deskripsi:
      'Ibnu Sabil adalah orang yang sedang dalam perjalanan jauh dengan tujuan yang dibenarkan syariat (seperti menuntut ilmu, bekerja, atau silaturahmi), namun terputus dari akses hartanya dan kehabisan bekal di tengah perjalanan.',
    konten:
      'Zakat diberikan kepada ibnu sabil secukupnya untuk biaya perjalanan pulang atau mencapai tujuan secara aman, meskipun di kampung halamannya ia tergolong orang yang berkecukupan.',
    isi_dalil_arab: 'وَابْنِ السَّبِيلِ',
    dalil_latin: 'Wabnis-sabil',
    terjemahan: '...dan untuk orang yang sedang dalam perjalanan (ibnu sabil)...',
    sumber_rujukan: 'QS. At-Taubah: 60 (Terjemahan Kemenag RI)',
  },
];

export const panduanDoaData = [
  // =========================================================================
  // 4 LANGKAH TATA CARA PENYALURAN ZAKAT (audio_url: null)
  // =========================================================================
  {
    slug: 'tata-cara-niat',
    jenis: 'tata_cara',
    sub_jenis: 'langkah_1',
    urutan: 1,
    judul: 'Niat Ikhlas karena Allah SWT',
    ringkasan:
      'Menghadirkan niat di dalam hati secara ikhlas bahwa harta yang dikeluarkan adalah kewajiban zakat karena Allah Ta`ala.',
    deskripsi:
      'Niat merupakan rukun utama sahnya ibadah zakat. Muzaki membedakan dengan tegas di dalam hati bahwa harta yang dipisahkan adalah zakat wajib (fitrah, maal, atau penghasilan) dan bukan sekadar sedekah biasa atau pemberian sosial.',
    teks_arab: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ',
    latin: 'Innamal-a`malu bin-niyyat',
    terjemahan: 'Sesungguhnya setiap amalan itu tergantung pada niatnya.',
    catatan_adab:
      'Niat tempatnya di dalam hati; melafalkannya dengan lisan dianjurkan untuk membantu kekhusyukan hati sebelum menyerahkan zakat.',
    langkah: [
      'Menentukan jenis zakat yang akan ditunaikan (Zakat Fitrah, Zakat Maal, atau Zakat Penghasilan).',
      'Menghadirkan keikhlasan hati semata-mata mengharap ridha Allah SWT tanpa riya atau menyakiti perasaan penerima.',
      'Membaca lafal niat sesuai peruntukan (diri sendiri, keluarga, istri, maal, atau penghasilan).',
    ],
    audio_url: null,
  },
  {
    slug: 'tata-cara-hitung',
    jenis: 'tata_cara',
    sub_jenis: 'langkah_2',
    urutan: 2,
    judul: 'Hitung Nisab dan Besaran Zakat',
    ringkasan:
      'Memastikan harta telah memenuhi syarat nisab dan haul (atau jumlah jiwa untuk fitrah) lalu menghitung kewajiban zakat secara akurat.',
    deskripsi:
      'Sebelum menunaikan zakat, muzaki menghitung total harta bersih (aset dikurangi utang jatuh tempo) dan membandingkannya dengan standar nisab BAZNAS RI (85 gram emas = Rp119.000.000/tahun atau Rp9.916.667/bulan) dengan kadar 2,5%, atau 2,5 kg / 3,5 liter beras (Rp37.500/jiwa) untuk zakat fitrah.',
    teks_arab: 'وَالَّذِينَ فِي أَمْوَالِهِمْ حَقٌّ مَّعْلُومٌ',
    latin: 'Walladzina fi amwalihim haqqum ma`lum',
    terjemahan: 'Dan orang-orang yang dalam hartanya tersedia bagian tertentu.',
    catatan_adab:
      'Gunakan angka acuan resmi BAZNAS RI dan bulatkan ke bilangan bulat terdekat agar tidak mengurangi hak mustahik.',
    langkah: [
      'Catat seluruh penghasilan atau harta simpanan halal yang dimiliki secara penuh.',
      'Kurangi dengan utang jatuh tempo (untuk zakat maal) atau kebutuhan pokok sesuai ketentuan.',
      'Pastikan nominal mencapai nisab (Rp119.000.000/thn atau Rp9.916.667/bln) lalu kalikan 2,5%; untuk fitrah kalikan jumlah jiwa dengan 2,5 kg beras atau Rp37.500.',
    ],
    audio_url: null,
  },
  {
    slug: 'tata-cara-salurkan',
    jenis: 'tata_cara',
    sub_jenis: 'langkah_3',
    urutan: 3,
    judul: 'Salurkan kepada Mustahik atau Amil Resmi',
    ringkasan:
      'Menyerahkan dana atau beras zakat secara tepat sasaran kepada 8 golongan mustahik atau melalui lembaga amil zakat resmi (BAZNAS/LAZ).',
    deskripsi:
      'Zakat wajib disalurkan hanya kepada 8 golongan yang ditetapkan dalam QS. At-Taubah: 60 (Fakir, Miskin, Amil, Mualaf, Riqab, Gharimin, Fisabilillah, Ibnu Sabil). Penyaluran melalui amil resmi (BAZNAS atau LAZ terakreditasi) sangat dianjurkan agar distribusi lebih merata, tepat sasaran, dan tercatat transparan.',
    teks_arab: 'إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا',
    latin: 'Innamash-shadaqatu lil-fuqara`i wal-masakini wal-`amilina `alaiha',
    terjemahan:
      'Sesungguhnya zakat itu hanyalah untuk orang-orang fakir, orang miskin, dan pengurus-pengurus zakat...',
    catatan_adab:
      'Utamakan mustahik di lingkungan terdekat (kerabat bukan tanggungan wajib dan tetangga), serta jaga kehormatan penerima tanpa merendahkan.',
    langkah: [
      'Pilih saluran penyaluran terpercaya: langsung kepada mustahik yang terverifikasi atau melalui BAZNAS/LAZ resmi.',
      'Pastikan waktu penyaluran tepat (khusus zakat fitrah ditunaikan sebelum pelaksanaan shalat Idul Fitri).',
      'Simpan bukti setor zakat (BSZ) bila menyalurkan lewat amil resmi sebagai dokumentasi ibadah dan administrasi.',
    ],
    audio_url: null,
  },
  {
    slug: 'tata-cara-akad-doa',
    jenis: 'tata_cara',
    sub_jenis: 'langkah_4',
    urutan: 4,
    judul: 'Akad Serah Terima dan Membaca Doa',
    ringkasan:
      'Menyempurnakan penunaian zakat dengan ijab-qabul serah terima yang santun serta saling mendoakan keberkahan antara muzaki dan mustahik/amil.',
    deskripsi:
      'Setelah harta zakat diserahkan, muzaki membaca doa memohon diterimanya amal ibadah, sementara amil atau mustahik dianjurkan mendoakan muzaki agar diberi pahala atas harta yang dikeluarkan dan diberkahi harta yang masih tersisa sesuai tuntunan QS. At-Taubah: 103 dan sunnah Nabi SAW.',
    teks_arab: 'وَصَلِّ عَلَيْهِمْ ۖ إِنَّ صَلَاتَكَ سَكَنٌ لَهُمْ',
    latin: 'Wa shalli `alaihim, inna shalataka sakanul lahum',
    terjemahan:
      'Dan berdoalah untuk mereka. Sesungguhnya doamu itu (menumbuhkan) ketenteraman jiwa bagi mereka.',
    catatan_adab:
      'Sampaikan dengan wajah ramah dan tutur kata lembut; hindari mengungkit-ungkit pemberian (al-mann) agar pahala zakat tetap sempurna.',
    langkah: [
      'Serahkan zakat dengan tangan kanan sambil menyampaikan maksud penunaian zakat secara santun.',
      'Muzaki membaca doa agar amal zakatnya diterima Allah SWT (QS. Al-Baqarah: 127).',
      'Amil atau penerima mendoakan keberkahan dan penyucian harta bagi muzaki.',
    ],
    audio_url: null,
  },

  // =========================================================================
  // 5 BACAAN NIAT ZAKAT (dengan 5 path audio /audio/niat-*.mp3)
  // =========================================================================
  {
    slug: 'niat-zakat-fitrah-diri',
    jenis: 'niat',
    sub_jenis: 'fitrah',
    urutan: 1,
    judul: 'Niat Zakat Fitrah untuk Diri Sendiri',
    ringkasan:
      'Bacaan niat menunaikan zakat fitrah wajib bagi diri sendiri di bulan Ramadhan hingga sebelum shalat Idul Fitri.',
    deskripsi:
      'Dibaca oleh seorang muslim ketika memisahkan atau menyerahkan zakat fitrah sebesar 2,5 kg / 3,5 liter beras (atau setara Rp37.500) untuk kewajiban dirinya sendiri.',
    teks_arab:
      'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِي فَرْضًا لِلَّهِ تَعَالَى',
    latin:
      'Nawaitu an ukhrija zakatal-fithri `an nafsi fardhan lillahi ta`ala.',
    terjemahan:
      'Aku niat mengeluarkan zakat fitrah untuk diriku sendiri, fardhu karena Allah Ta`ala.',
    catatan_adab:
      'Dihadapkan dalam hati saat memisahkan zakat atau tepat saat menyerahkannya kepada amil/mustahik.',
    langkah: [],
    audio_url: '/audio/niat-zakat-fitrah-diri.mp3',
  },
  {
    slug: 'niat-zakat-fitrah-keluarga',
    jenis: 'niat',
    sub_jenis: 'fitrah',
    urutan: 2,
    judul: 'Niat Zakat Fitrah untuk Diri Sendiri dan Seluruh Keluarga',
    ringkasan:
      'Bacaan niat kepala keluarga saat menunaikan zakat fitrah sekaligus untuk dirinya dan seluruh anggota keluarga yang menjadi tanggungannya.',
    deskripsi:
      'Dibaca oleh kepala keluarga yang menunaikan zakat fitrah untuk dirinya sendiri beserta istri, anak-anak, dan anggota keluarga lain yang nafkahnya menjadi tanggung jawabnya.',
    teks_arab:
      'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّي وَعَنْ جَمِيعِ مَا يَلْزَمُنِي نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلَّهِ تَعَالَى',
    latin:
      'Nawaitu an ukhrija zakatal-fithri `anni wa `an jami`i ma yalzamuni nafaqatuhum syar`an fardhan lillahi ta`ala.',
    terjemahan:
      'Aku niat mengeluarkan zakat fitrah untuk diriku dan untuk seluruh orang yang nafkahnya menjadi tanggunganku secara syariat, fardhu karena Allah Ta`ala.',
    catatan_adab:
      'Pastikan jumlah jiwa yang dihitung mencakup seluruh anggota keluarga yang hidup pada malam Idul Fitri.',
    langkah: [],
    audio_url: '/audio/niat-zakat-fitrah-keluarga.mp3',
  },
  {
    slug: 'niat-zakat-fitrah-istri',
    jenis: 'niat',
    sub_jenis: 'fitrah',
    urutan: 3,
    judul: 'Niat Zakat Fitrah untuk Istri',
    ringkasan:
      'Bacaan niat suami ketika menunaikan kewajiban zakat fitrah khusus untuk istrinya.',
    deskripsi:
      'Dibaca oleh suami apabila menunaikan zakat fitrah istrinya secara terpisah dari niat diri sendiri atau anggota keluarga lainnya.',
    teks_arab:
      'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ زَوْجَتِي فَرْضًا لِلَّهِ تَعَالَى',
    latin:
      'Nawaitu an ukhrija zakatal-fithri `an zaujati fardhan lillahi ta`ala.',
    terjemahan:
      'Aku niat mengeluarkan zakat fitrah untuk istriku, fardhu karena Allah Ta`ala.',
    catatan_adab:
      'Suami berkewajiban menanggung nafkah dan zakat fitrah istri selama dalam ikatan pernikahan yang sah.',
    langkah: [],
    audio_url: '/audio/niat-zakat-fitrah-istri.mp3',
  },
  {
    slug: 'niat-zakat-maal',
    jenis: 'niat',
    sub_jenis: 'maal',
    urutan: 4,
    judul: 'Niat Zakat Maal (Harta Simpanan & Emas)',
    ringkasan:
      'Bacaan niat saat mengeluarkan zakat harta (tabungan, emas, investasi, atau perniagaan) sebesar 2,5% yang telah mencapai nisab dan haul.',
    deskripsi:
      'Dibaca oleh muzaki ketika menyisihkan atau menyerahkan zakat maal atas harta yang telah mencapai nisab 85 gram emas (Rp119.000.000) dan tersimpan selama 1 tahun qamariyah (haul).',
    teks_arab:
      'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلَّهِ تَعَالَى',
    latin:
      'Nawaitu an ukhrija zakata mali fardhan lillahi ta`ala.',
    terjemahan:
      'Aku niat mengeluarkan zakat hartaku, fardhu karena Allah Ta`ala.',
    catatan_adab:
      'Sebaiknya disertai pencatatan tanggal haul agar penunaian zakat maal di tahun berikutnya tertib tepat waktu.',
    langkah: [],
    audio_url: '/audio/niat-zakat-maal.mp3',
  },
  {
    slug: 'niat-zakat-penghasilan',
    jenis: 'niat',
    sub_jenis: 'penghasilan',
    urutan: 5,
    judul: 'Niat Zakat Penghasilan / Profesi',
    ringkasan:
      'Bacaan niat menunaikan zakat 2,5% dari penghasilan rutin atau profesi yang telah mencapai nisab bulanan Rp9.916.667.',
    deskripsi:
      'Dibaca oleh pekerja, karyawan, atau profesional saat mengeluarkan zakat penghasilan (profesi) setiap menerima gaji bulanan atau penghasilan tahunan sesuai Fatwa MUI No. 3 Tahun 2003.',
    teks_arab:
      'نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ كَسْبِي وَمَالِي فَرْضًا لِلَّهِ تَعَالَى',
    latin:
      'Nawaitu an ukhrija zakata kasbi wa mali fardhan lillahi ta`ala.',
    terjemahan:
      'Aku niat mengeluarkan zakat penghasilan dan hartaku, fardhu karena Allah Ta`ala.',
    catatan_adab:
      'Dapat ditunaikan setiap bulan saat gajian begitu penghasilan bersih mencapai nisab Rp9.916.667/bulan.',
    langkah: [],
    audio_url: '/audio/niat-zakat-penghasilan.mp3',
  },

  // =========================================================================
  // 3 BACAAN DOA ZAKAT (dengan 3 path audio /audio/doa-*.mp3)
  // =========================================================================
  {
    slug: 'doa-muzaki',
    jenis: 'doa',
    sub_jenis: 'muzaki',
    urutan: 1,
    judul: 'Doa Muzaki Saat Menunaikan Zakat',
    ringkasan:
      'Doa yang dibaca oleh pemberi zakat (muzaki) agar ibadah zakat yang ditunaikan diterima oleh Allah SWT.',
    deskripsi:
      'Doa ma`tsur dari QS. Al-Baqarah: 127 yang dianjurkan dibaca oleh muzaki ketika menyerahkan zakatnya, memohon agar amal ibadahnya diterima dengan penuh keikhlasan.',
    teks_arab:
      'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
    latin:
      'Rabbana taqabbal minna innaka antas-sami`ul-`alim.',
    terjemahan:
      'Ya Tuhan kami, terimalah (amal) dari kami. Sungguh, Engkaulah Yang Maha Mendengar, Maha Mengetahui.',
    catatan_adab:
      'Dibaca dengan penuh kerendahan hati setelah menyerahkan zakat, disertai keyakinan bahwa harta tidak berkurang karena zakat.',
    langkah: [],
    audio_url: '/audio/doa-muzaki.mp3',
  },
  {
    slug: 'doa-mustahik',
    jenis: 'doa',
    sub_jenis: 'penerima_untuk_muzaki',
    urutan: 2,
    judul: 'Doa Penerima Zakat (Mustahik) untuk Muzaki',
    ringkasan:
      'Doa yang dianjurkan dibaca oleh penerima zakat atau amil untuk mendoakan pahala, keberkahan, dan penyucian harta bagi muzaki.',
    deskripsi:
      'Doa populer yang diriwayatkan dalam kitab Al-Adzkar karya Imam An-Nawawi, diucapkan oleh mustahik atau petugas amil saat menerima zakat dari muzaki.',
    teks_arab:
      'آجَرَكَ اللَّهُ فِيمَا أَعْطَيْتَ، وَبَارَكَ فِيمَا أَبْقَيْتَ، وَجَعَلَهُ لَكَ طَهُورًا',
    latin:
      'Ajarakallahu fima a`thaita, wa baraka fima abqaita, wa ja`alahu laka thahura.',
    terjemahan:
      'Semoga Allah memberikan pahala atas apa yang engkau berikan, memberkahi harta yang masih tersisa, dan menjadikannya penyuci bagimu.',
    catatan_adab:
      'Amil atau penerima zakat dianjurkan melafalkan doa ini dengan jelas agar menumbuhkan ketenteraman hati muzaki (QS. At-Taubah: 103).',
    langkah: [],
    audio_url: '/audio/doa-mustahik.mp3',
  },
  {
    slug: 'doa-keberkahan-nabawi',
    jenis: 'doa',
    sub_jenis: 'nabawi',
    urutan: 3,
    judul: 'Doa Keberkahan Nabawi untuk Pemberi Zakat',
    ringkasan:
      'Doa langsung yang dicontohkan Rasulullah SAW (HR. Bukhari & Muslim) ketika menerima zakat dari para sahabat.',
    deskripsi:
      'Ketika Abdullah bin Abi Aufa menyerahkan zakat kaumnya kepada Nabi SAW, beliau mendoakan mereka dengan lafal doa keberkahan dan rahmat bagi keluarga pemberi zakat (HR. Bukhari No. 1497 & Muslim No. 1078).',
    teks_arab:
      'اللَّهُمَّ صَلِّ عَلَى آلِ فُلَانٍ وَبَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ',
    latin:
      'Allahumma shalli `ala ali fulan wa barik lahum fima razaqtahum.',
    terjemahan:
      'Ya Allah, limpahkanlah rahmat (kasih sayang) kepada keluarga Fulan (sebut nama muzaki) dan berkahilah rezeki yang telah Engkau karuniakan kepada mereka.',
    catatan_adab:
      'Ganti kata "Fulan" dengan nama muzaki atau keluarganya saat mendoakan secara langsung.',
    langkah: [],
    audio_url: '/audio/doa-keberkahan-nabawi.mp3',
  },
];

export const masterNisabData = [
  {
    kode: 'harga_emas_per_gram',
    nama: 'Harga Emas Murni 24K per Gram',
    nilai: 1_400_000,
    satuan: 'IDR/gram',
    sumber_acuan: 'SK Ketua BAZNAS RI & Fatwa MUI No. 3 Tahun 2003',
    keterangan:
      'Harga acuan emas murni 24 karat untuk batas nisab 85 gram (Rp119.000.000/tahun atau Rp9.916.667/bulan, kadar 2,5%).',
  },
  {
    kode: 'harga_beras_per_kg',
    nama: 'Harga Beras Standar per Kilogram',
    nilai: 15_000,
    satuan: 'IDR/kg',
    sumber_acuan: 'SK Ketua BAZNAS RI & Fatwa MUI No. 3 Tahun 2003',
    keterangan:
      'Harga acuan beras konsumsi standar untuk zakat fitrah 2,5 kg (3,5 liter) = Rp37.500/jiwa.',
  },
];

export const demoUserData = {
  nama: 'Zahra Sakinah',
  email: 'zahra@sakinahzakat.id',
  password: 'Password123!',
};

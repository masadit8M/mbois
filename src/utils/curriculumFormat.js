/**
 * curriculumFormat.js
 * Standar Kurikulum Merdeka PAUD (Fase Fondasi - Kemendikbudristek)
 * + Konverter Template Excel/CSV <-> Kartu Blok Interaktif (Prota, CP-ATP, KKTP, Indikator)
 * + Mesin Penarik Data Otomatis (Auto-Pull Pipeline) untuk Laporan / e-Rapor Naratif PAUD.
 */

export const CURRICULUM_SECTIONS = [
  {
    key: 'prota',
    step: '1',
    label: 'Prota',
    fullTitle: 'Program Tahunan (Prota)',
    emoji: '📅',
    color: '#7B2FBE',
    bg: '#F3E8FF',
    desc: 'Tema & sub-tema tahunan per bulan/semester sebagai payung kegiatan mingguan (RPM) guru.',
  },
  {
    key: 'cp-atp',
    step: '2',
    label: 'CP-ATP',
    fullTitle: 'Capaian & Alur Tujuan Pembelajaran',
    emoji: '🎯',
    color: '#0284C7',
    bg: '#E0F2FE',
    desc: '3 Elemen Fase Fondasi (Nilai Agama & Budi Pekerti, Jati Diri, Literasi & STEAM) beserta alur TP.',
  },
  {
    key: 'kktp',
    step: '3',
    label: 'KKTP',
    fullTitle: 'Kriteria Ketercapaian Tujuan Pembelajaran',
    emoji: '⭐',
    color: '#D97706',
    bg: '#FEF3C7',
    desc: 'Skala rubrik ketercapaian perkembangan anak yang dipakai guru saat ceklis asesmen & narasi rapor.',
  },
  {
    key: 'indikator',
    step: '4',
    label: 'Indikator',
    fullTitle: 'Indikator Perkembangan Anak',
    emoji: '🧩',
    color: '#059669',
    bg: '#D1FAE5',
    desc: 'Kartu blok perilaku teramati yang tinggal dicentang / di-drag & drop oleh guru ke RPM & Asesmen.',
  },
];

export const AGE_GROUPS = ['KB', 'TK-A', 'TK-B'];
export const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

// ─── 1. PRESET STANDAR DIKNAS: PROTA (Program Tahunan KB-TK) ───
export const DEFAULT_PROTA_ITEMS = [
  {
    id: 'prota-s1-1',
    academicYear: '2026/2027',
    semester: 1,
    month: 'Juli - Agustus',
    weekRange: 'Minggu 1–6',
    theme: 'Aku Istimewa & Cinta Indonesia',
    subThemes: ['Identitas Diriku', 'Tubuhku Sehat & Kuat', 'Keluargaku Sayang', 'Merdeka Indonesiaku'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Masa transisi PAUD menyenangkan (MPLS), pengenalan diri, kemandirian dasar, dan semarak kemerdekaan.',
  },
  {
    id: 'prota-s1-2',
    academicYear: '2026/2027',
    semester: 1,
    month: 'September - Oktober',
    weekRange: 'Minggu 7–12',
    theme: 'Lingkungan & Tanaman Ciptaan Tuhan',
    subThemes: ['Sekolahku Bersih', 'Kebun Mini Sekolah', 'Sayur & Buah Sehat', 'Merawat Bumi Kita'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Eksplorasi halaman sekolah, menanam biji, memilah sampah, dan pengamatan sains sederhana.',
  },
  {
    id: 'prota-s1-3',
    academicYear: '2026/2027',
    semester: 1,
    month: 'November - Desember',
    weekRange: 'Minggu 13–17',
    theme: 'Binatang & Kasih Sayang Sesama',
    subThemes: ['Binatang Peliharaan', 'Serangga di Taman', 'Hewan Laut & Udara', 'Gelar Karya Semester 1'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Mengembangkan empati terhadap makhluk hidup, bercerita buku bergambar, dan pameran karya anak.',
  },
  {
    id: 'prota-s2-1',
    academicYear: '2026/2027',
    semester: 2,
    month: 'Januari - Februari',
    weekRange: 'Minggu 1–6',
    theme: 'Cuaca, Air, Udara & Gejala Alam',
    subThemes: ['Hujan & Pelangi', 'Manfaat Air Bersih', 'Angin & Layang-layang', 'Siaga Bencana Sejak Dini'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Percobaan STEAM sederhana: terapung-tenggelam, pencampuran warna, dan kincir angin.',
  },
  {
    id: 'prota-s2-2',
    academicYear: '2026/2027',
    semester: 2,
    month: 'Maret - April',
    weekRange: 'Minggu 7–12',
    theme: 'Profesi & Alat Transportasi',
    subThemes: ['Cita-citaku Hebat', 'Pahlawan Kesehatan & Pemadam', 'Kendaraan Darat, Laut, Udara', 'Tertib Berlalu Lintas'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Bermain peran makro (roleplay), kunjungan profesi, dan konstruksi balok kendaraan.',
  },
  {
    id: 'prota-s2-3',
    academicYear: '2026/2027',
    semester: 2,
    month: 'Mei - Juni',
    weekRange: 'Minggu 13–17',
    theme: 'Budaya Nusantara & Pentas Apresiasi',
    subThemes: ['Permainan Tradisional', 'Kuliner & Batik Daerah', 'Aku Siap Naik Kelas / SD'],
    ageGroups: ['KB', 'TK-A', 'TK-B'],
    notes: 'Penguatan Profil Pelajar Pancasila, kearifan lokal, dan kesiapan bersekolah jenjang berikutnya.',
  },
];

// ─── 2. PRESET STANDAR DIKNAS: CP-ATP (3 Elemen Fase Fondasi) ───
export const DEFAULT_CP_ELEMENTS = [
  {
    id: 'cp-nabp',
    code: 'NAB',
    shortName: 'Nilai Agama & Budi Pekerti',
    element: 'Nilai Agama dan Budi Pekerti',
    color: '#7B2FBE',
    bg: '#F3E8FF',
    cp: 'Murid percaya kepada Tuhan Yang Maha Esa sebagai pencipta dirinya, makhluk lain dan alam, serta mulai mengenal dan mempraktikkan ajaran pokok sesuai dengan agama dan kepercayaannya; menghargai diri sendiri dan berpartisipasi aktif menjaga kebersihan, kesehatan, dan keselamatan diri; serta menghargai sesama manusia dan alam semesta.',
    tps: [
      { id: 'tp-nabp-1', code: 'ATP.1.1', text: 'Murid dapat menyebutkan nama Tuhannya dan agama yang dipeluknya serta memahami ciptaan Tuhan', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-nabp-2', code: 'ATP.1.2', text: 'Murid dapat menjelaskan simbol-simbol yang merefleksikan praktik agamanya (hari besar, tempat ibadah)', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-nabp-3', code: 'ATP.1.3', text: 'Murid ikut serta dan mempraktikkan kegiatan ibadah (berdoa, wudhu, dzikir, hafalan surat pendek)', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-nabp-4', code: 'ATP.1.4', text: 'Murid berpartisipasi aktif menjaga kebersihan diri (bina diri BAK/BAB, cuci tangan, sikat gigi)', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-nabp-5', code: 'ATP.1.5', text: 'Murid mengekspresikan kebutuhan dasar dan menjaga kesehatan diri sebagai wujud rasa syukur', ageGroup: 'Semua', semester: 2 },
      { id: 'tp-nabp-6', code: 'ATP.1.6', text: 'Murid memilih tindakan yang mendukung keselamatan diri dan menghargai alam serta sesama manusia', ageGroup: 'Semua', semester: 2 },
    ],
  },
  {
    id: 'cp-jd',
    code: 'JD',
    shortName: 'Jati Diri',
    element: 'Jati Diri',
    color: '#0284C7',
    bg: '#E0F2FE',
    cp: 'Murid mengenali identitas dirinya yang terbentuk oleh karakteristik fisik dan gender, minat, kebutuhan, agama, dan sosial budaya; mengenali kebiasaan keluarga dan satuan pendidikan; mengenali, mengekspresikan, dan mengelola emosi diri serta membangun hubungan sosial secara sehat; serta memiliki fungsi gerak motorik kasar, motorik halus, dan taktil.',
    tps: [
      { id: 'tp-jd-1', code: 'ATP.2.1', text: 'Murid memiliki perilaku positif diri, mengenali minat dan kebutuhan diri serta toilet training mandiri', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-jd-2', code: 'ATP.2.2', text: 'Murid mengenali rutinitas sekolah, mematuhi kesepakatan aturan bersama, dan menjaga kebersihan', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-jd-3', code: 'ATP.2.3', text: 'Murid membangun hubungan sosial sehat, bekerjasama, dan mengajak teman melakukan tindakan positif', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-jd-4', code: 'ATP.2.4', text: 'Murid aktif motorik kasar di luar ruangan (melompat, lari, merangkak, keseimbangan)', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-jd-5', code: 'ATP.2.5', text: 'Murid aktif motorik halus dan taktil (menempel, menggunting, mewarnai, kolase, merangkai, mencocokkan)', ageGroup: 'Semua', semester: 2 },
    ],
  },
  {
    id: 'cp-ls',
    code: 'LS',
    shortName: 'Literasi & STEAM',
    element: 'Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni',
    color: '#059669',
    bg: '#D1FAE5',
    cp: 'Murid mengenali dan memahami berbagai informasi, mengomunikasikan perasaan dan pikiran secara lisan maupun tulisan atau berbagai media; menunjukkan kepekaan bilangan, pola, bentuk, kesadaran ruang, ukuran, dan waktu; memecahkan masalah sederhana serta menggunakan teknologi sederhana dan mengeksplorasi proses seni.',
    tps: [
      { id: 'tp-ls-1', code: 'ATP.3.1', text: 'Murid menyimak, menanggapi tuturan kompleks, dan menjawab pertanyaan berdasarkan informasi yang didengar', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-ls-2', code: 'ATP.3.2', text: 'Murid mengenali unsur cerita, membaca kata sederhana, dan memiliki pemahaman bacaan yang baik', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-ls-3', code: 'ATP.3.3', text: 'Murid menuangkan ide kreasinya dalam bentuk coretan dan karya tulisan menggunakan berbagai media/loose parts', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-ls-4', code: 'ATP.3.4', text: 'Murid memiliki kepekaan bilangan 1-10, operasi hitung (+ - =), bentuk geometri, ukuran, waktu, dan pola', ageGroup: 'Semua', semester: 1 },
      { id: 'tp-ls-5', code: 'ATP.3.5', text: 'Murid aktif eksplorasi lingkungan sekitar dan adaptif menyelesaikan masalah sederhana', ageGroup: 'Semua', semester: 2 },
      { id: 'tp-ls-6', code: 'ATP.3.6', text: 'Murid mengoperasikan teknologi sederhana dengan aman dan menciptakan karya seni kreatif', ageGroup: 'Semua', semester: 2 },
    ],
  },
];

// ─── 3. PRESET STANDAR DIKNAS: KKTP (Rubrik Ketercapaian PAUD) ───
export const DEFAULT_KKTP_CRITERIA = [
  {
    id: 'BB',
    code: 'BM',
    label: 'Belum Muncul',
    fullLabel: 'Belum Muncul / Belum Berkembang (BM)',
    stars: 1,
    color: '#DC2626',
    bg: '#FEE2E2',
    description: 'Ananda masih memerlukan contoh langsung dan pendampingan penuh dari guru untuk mencoba kegiatan.',
    reportPhrase: 'mulai dikenalkan dan masih memerlukan pendampingan penuh dari guru saat',
  },
  {
    id: 'MB',
    code: 'MB',
    label: 'Mulai Berkembang',
    fullLabel: 'Mulai Berkembang (MB)',
    stars: 2,
    color: '#D97706',
    bg: '#FEF3C7',
    description: 'Ananda mulai mampu melakukan kegiatan dengan pengingat lisan atau sedikit bantuan dari guru.',
    reportPhrase: 'mulai berkembang dengan baik serta mampu melakukan dengan sedikit pengingat saat',
  },
  {
    id: 'BSH',
    code: 'BSH',
    label: 'Sesuai Harapan',
    fullLabel: 'Berkembang Sesuai Harapan (BSH)',
    stars: 3,
    color: '#059669',
    bg: '#D1FAE5',
    description: 'Ananda mampu melakukan indikator secara mandiri, tertib, dan konsisten sesuai usianya tanpa bantuan.',
    reportPhrase: 'berkembang sesuai harapan, mampu melakukannya secara mandiri dan konsisten dalam',
  },
  {
    id: 'BSB',
    code: 'BSB',
    label: 'Sangat Baik',
    fullLabel: 'Berkembang Sangat Baik (BSB)',
    stars: 4,
    color: '#7B2FBE',
    bg: '#EDE9F8',
    description: 'Ananda melakukannya secara mandiri, penuh inisiatif/kreatif, serta mampu mengajak atau membantu temannya.',
    reportPhrase: 'berkembang sangat baik, penuh percaya diri dan inisiatif, bahkan mampu menjadi teladan bagi teman saat',
  },
];

// ─── 4. PRESET STANDAR DIKNAS: INDIKATOR (Kartu Blok Siap Drag & Centang) ───
// Diadaptasi penuh dari Dokumen Resmi KKTP TK ISLAM PLUS ARJUNA (Semester 1 & 2)
export const DEFAULT_INDICATORS = [
  // ════════════════════════════════════════════════════════════════
  // SEMESTER 1 — TK ISLAM PLUS ARJUNA (27 INDIKATOR / IKTP RESMI)
  // ════════════════════════════════════════════════════════════════
  // 1. Nilai Agama & Budi Pekerti (NAB)
  { id: 'ind-arjuna-s1-01', cpId: 'cp-nabp', tpId: 'tp-nabp-1', code: 'NAB-01', text: 'Dapat menyebutkan nama agama yang dipeluknya', tpText: 'Murid dapat menyebutkan nama Tuhannya dan agama yang dipeluknya.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-02', cpId: 'cp-nabp', tpId: 'tp-nabp-3', code: 'NAB-02', text: 'Dapat melakukan kegiatan ibadah dengan baik (berdoa, wudlu, dzikir, hafalan surat pendek)', tpText: 'Murid dapat melakukan praktik ibadah sesuai agama dan kepercayaanya.', ageGroup: 'Semua', semester: 1 },

  // 2. Jati Diri (JD)
  { id: 'ind-arjuna-s1-03', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-01', text: 'Dapat menunjukkan sikap sopan santun', tpText: 'Murid mempraktikkan perilaku baik.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-04', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-02', text: 'Dapat menceritakan dan menjelaskan hal yang disukainya', tpText: 'Murid mampu memilih hal yang ia suka.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-05', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-03', text: 'Dapat menyampaikan keinginan dirinya saat kegiatan', tpText: 'Murid dapat mengekspresikan kebutuhan dasar diri.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-06', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-04', text: 'Dapat melakukan toilet training sendiri', tpText: 'Murid melakukan kegiatan bina diri.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-07', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-05', text: 'Dapat mengenali ciri-ciri lingkungan disekitarnya', tpText: 'Murid mengenal karakteristik diri, baik karakteristik fisik maupun nonfisik.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-08', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-06', text: 'Dapat menunjukkan sikap menjaga kebersihan baik sebelum dan sesudah kegiatan', tpText: 'Murid berpartisipasi aktif membersihkan diri sendiri dan lingkungan sekitarnya.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-09', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-07', text: 'Dapat memilih dan menjelaskan perilaku yang baik untuk keselamatan diri', tpText: 'Murid dapat memilih tindakan yang mendukung keselamatan diri.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-10', cpId: 'cp-jd', tpId: 'tp-jd-3', code: 'JD-08', text: 'Dapat mengajak temanya untuk melakukan tindakan positif', tpText: 'Murid mampu mengajak teman lainnya untuk melakukan hal baik sederhana di lingkungan.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-11', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-09', text: 'Dapat menjaga dan merawat semua ciptaan Tuhan (tanaman, binatang dll)', tpText: 'Murid merawat alam sebagai bentuk rasa sayang terhadap ciptaan Tuhan.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-12', cpId: 'cp-jd', tpId: 'tp-jd-3', code: 'JD-10', text: 'Dapat diajak untuk bekerjasama dalam melakukan kegiatan', tpText: 'Murid dapat menerima ajakan dan ikut bermain bersama beberapa teman.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-13', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-11', text: 'Dapat membuat dan menyepakati peraturan permainan bersama', tpText: 'Murid dapat mengikuti atau menyepakati aturan bersama dalam konteks bermain bersama teman.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-14', cpId: 'cp-jd', tpId: 'tp-jd-4', code: 'JD-12', text: 'Dapat menggunakan anggota badanya untuk kegiatan diluar ruangan, seperti melompat, lari, merangkak', tpText: 'Murid berpartisipasi aktif dalam kegiatan yang banyak melibatkan gerak motorik kasar.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-15', cpId: 'cp-jd', tpId: 'tp-jd-5', code: 'JD-13', text: 'Dapat menggunakan anggota badanya untuk melakukan kegiatan seperti : menempel, menggunting, mewarnai, kolase, merangkai, mencocokkan dll', tpText: 'Murid berpartisipasi aktif dalam kegiatan yang banyak melibatkan motorik halus dan taktil.', ageGroup: 'Semua', semester: 1 },

  // 3. Literasi dan STEAM (LS)
  { id: 'ind-arjuna-s1-16', cpId: 'cp-ls', tpId: 'tp-ls-1', code: 'LS-01', text: 'Dapat menjawab pertanyaan berdasarkan informasi yang disampaikan', tpText: 'Murid menunjukkan minat terhadap tuturan yang lebih kompleks, termasuk teks naratif atau informasi yang dibacakan.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-17', cpId: 'cp-ls', tpId: 'tp-ls-5', code: 'LS-02', text: 'Dapat melakukan adaptasi dengan lingkunganya', tpText: 'Murid aktif melakukan eksplorasi terhadap lingkungan sekitarnya.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-18', cpId: 'cp-ls', tpId: 'tp-ls-1', code: 'LS-03', text: 'Dapat melakukan suatu kegiatan sesuai dengan intruksi / pesan yang diterima', tpText: 'Murid merespon pesan yang diterima dengan berbagai cara sesuai dengan konteks pesan.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-19', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-04', text: 'Dapat menjelaskan aktifitas yang dilakukan pagi, siang, malam', tpText: 'Mengenal konsep pagi, siang ,dan malam hari.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-20', cpId: 'cp-ls', tpId: 'tp-ls-2', code: 'LS-05', text: 'Dapat menjawab dan menyampaikan pendapatnya berdasarkan cerita yang didengarnya', tpText: 'Murid mengenali beberapa unsur cerita yang telah dibacakan, seperti karakter, seting, alur cerita.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-21', cpId: 'cp-ls', tpId: 'tp-ls-3', code: 'LS-06', text: 'Dapat menuangkan ide kreasinya menggunakan berbagai media yang ada disekitar', tpText: 'Murid menuangkan pikiran dan/ atau perasaan dalam bentuk coretan untuk menyampaikan pesan.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-22', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-07', text: 'Dapat mengenal dan melakukan operasi hitung sederhana (+, -, =)', tpText: 'Murid mengenal simbol operasi hitung +, -, =, dan melakukan penjumlahan sederhana.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-23', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-08', text: 'Dapat melakukan kegiatan kesenian menggunakan geometri', tpText: 'Murid menggabungkan dan mengurai bentuk geometri menjadi bentuk baru.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-24', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-09', text: 'Dapat mengetahui bilangan melalui kegiatan mengukur menggunakan alat ukur baku atau tidak baku', tpText: 'Murid menggunakan bilangan untuk menyatakan ukuran atribut benda baik dengan ukuran baku maupun tidak baku.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-25', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-10', text: 'Dapat melakukan kegiatan sesuai pola yang ditentukan', tpText: 'Murid mengembangkan pola secara mandiri.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-26', cpId: 'cp-ls', tpId: 'tp-ls-6', code: 'LS-11', text: 'Dapat mengoperasikan teknologi sederhana dengan tepat dan aman', tpText: 'Murid menggunakan berbagai teknologi sederhana sehari-hari sesuai fungsinya.', ageGroup: 'Semua', semester: 1 },
  { id: 'ind-arjuna-s1-27', cpId: 'cp-ls', tpId: 'tp-ls-6', code: 'LS-12', text: 'Dapat menciptakan produk / hasil karya sesuai dengan kreatifitas Murid', tpText: 'Murid mengungkapkan pikiran dan perasaannya melalui berbagai media seni (visual, musik, tari, drama, dan digital).', ageGroup: 'Semua', semester: 1 },

  // ════════════════════════════════════════════════════════════════
  // SEMESTER 2 — TK ISLAM PLUS ARJUNA (23 INDIKATOR / IKTP RESMI)
  // ════════════════════════════════════════════════════════════════
  // 1. Nilai Agama & Budi Pekerti (NAB)
  { id: 'ind-arjuna-s2-01', cpId: 'cp-nabp', tpId: 'tp-nabp-2', code: 'NAB-03', text: 'Dapat menyebutkan nama agama, tempat ibadah dan kitab suci sesuai agamanya', tpText: 'Murid dapat menjelaskan simbol-simbol yang merefleksikan praktik agamanya.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-02', cpId: 'cp-nabp', tpId: 'tp-nabp-3', code: 'NAB-04', text: 'Dapat melakukan kegiatan ibadah dengan tertib dan khusyuk', tpText: 'Murid dapat melakukan praktik ibadah sesuai agama dan kepercayaanya.', ageGroup: 'Semua', semester: 2 },

  // 2. Jati Diri (JD)
  { id: 'ind-arjuna-s2-03', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-14', text: 'Dapat menunjukkan sikap menjaga kebersihan baik sebelum dan sesudah kegiatan', tpText: 'Murid berpartisipasi aktif membersihkan diri sendiri dan lingkungan sekitarnya.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-04', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-15', text: 'Dapat memilih dan menjelaskan perilaku yang baik untuk keselamatan diri', tpText: 'Murid dapat memilih tindakan yang mendukung keselamatan diri.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-05', cpId: 'cp-jd', tpId: 'tp-jd-3', code: 'JD-16', text: 'Dapat mengajak temanya untuk melakukan tindakan positif', tpText: 'Murid mampu mengajak teman lainnya untuk melakukan hal baik sederhana di lingkungan.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-06', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-17', text: 'Dapat menjaga dan merawat semua ciptaan Tuhan (tanaman, binatang dll)', tpText: 'Murid merawat alam sebagai bentuk rasa sayang terhadap ciptaan Tuhan.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-07', cpId: 'cp-jd', tpId: 'tp-jd-3', code: 'JD-18', text: 'Dapat mengajak temanya untuk bekerjasama dalam melakukan kegiatan', tpText: 'Murid dapat menginisiasi permainan, meminta terlibat dalam permainan, atau mengajak teman bermain bersama.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-08', cpId: 'cp-jd', tpId: 'tp-jd-1', code: 'JD-19', text: 'Dapat menceritakan dan menjelaskan hal yang disukainya', tpText: 'Murid mampu menceritakan hal yang ia suka.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-09', cpId: 'cp-jd', tpId: 'tp-jd-2', code: 'JD-20', text: 'Dapat membuat dan menyepakati peraturan permainan bersama', tpText: 'Murid dapat mengikuti atau menyepakati aturan bersama dalam konteks bermain bersama teman.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-10', cpId: 'cp-jd', tpId: 'tp-jd-4', code: 'JD-21', text: 'Dapat menggunakan anggota badanya untuk kegiatan diluar ruangan, seperti melompat, lari, merangkak', tpText: 'Murid berpartisipasi aktif dalam kegiatan yang banyak melibatkan gerak motorik kasar.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-11', cpId: 'cp-jd', tpId: 'tp-jd-5', code: 'JD-22', text: 'Dapat menggunakan anggota badanya untuk melakukan kegiatan seperti : menempel, menggunting, mewarnai, kolase, merangkai, mencocokkan dll', tpText: 'Murid berpartisipasi aktif dalam kegiatan yang banyak melibatkan motorik halus dan taktil.', ageGroup: 'Semua', semester: 2 },

  // 3. Literasi dan STEAM (LS)
  { id: 'ind-arjuna-s2-12', cpId: 'cp-ls', tpId: 'tp-ls-1', code: 'LS-13', text: 'Dapat menjawab pertanyaan berdasarkan informasi yang disampaikan', tpText: 'Murid menunjukkan minat terhadap tuturan yang lebih kompleks, termasuk teks naratif atau informasi yang dibacakan.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-13', cpId: 'cp-ls', tpId: 'tp-ls-1', code: 'LS-14', text: 'Dapat melakukan suatu kegiatan sesuai dengan intruksi / pesan yang diterima', tpText: 'Murid merespon pesan yang diterima dengan berbagai cara sesuai dengan konteks pesan.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-14', cpId: 'cp-ls', tpId: 'tp-ls-2', code: 'LS-15', text: 'Dapat menemukan kosa kata baru atau membaca kalimat sederhana', tpText: 'Murid membaca kata-kata sederhana yang bermakna.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-15', cpId: 'cp-ls', tpId: 'tp-ls-2', code: 'LS-16', text: 'Dapat menjawab dan menyampaikan pendapatnya berdasarkan cerita yang didengarnya', tpText: 'Murid mengenali beberapa unsur cerita yang telah dibacakan, seperti karakter, seting, alur cerita.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-16', cpId: 'cp-ls', tpId: 'tp-ls-3', code: 'LS-17', text: 'Dapat menuangkan ide kreasinya menggunakan berbagai media yang ada disekitar', tpText: 'Murid menuliskan ide-ide yang bermakna menggunakan berbagai media (kolase, diorama, maupun loose part).', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-17', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-18', text: 'Dapat melakukan korespondensi angka dengan benda kongkrit', tpText: 'Murid memahami representasi bilangan dalam simbol yang berbeda (termasuk simbol angka).', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-18', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-19', text: 'Dapat mengenal dan melakukan operasi hitung sederhana (+, -, =)', tpText: 'Murid mengenal simbol operasi hitung +, -, =, dan melakukan penjumlahan sederhana.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-19', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-20', text: 'Dapat melakukan kegiatan kesenian menggunakan geometri', tpText: 'Murid menggabungkan dan mengurai bentuk geometri menjadi bentuk baru.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-20', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-21', text: 'Dapat mengetahui bilangan melalui kegiatan mengukur menggunakan alat ukur baku atau tidak baku', tpText: 'Murid menggunakan bilangan untuk menyatakan ukuran atribut benda baik dengan ukuran baku maupun tidak baku.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-21', cpId: 'cp-ls', tpId: 'tp-ls-4', code: 'LS-22', text: 'Dapat melakukan kegiatan sesuai pola yang ditentukan', tpText: 'Murid mengembangkan pola secara mandiri.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-22', cpId: 'cp-ls', tpId: 'tp-ls-6', code: 'LS-23', text: 'Dapat mengoperasikan teknologi sederhana dengan tepat dan aman', tpText: 'Murid menggunakan berbagai teknologi sederhana sehari-hari sesuai fungsinya.', ageGroup: 'Semua', semester: 2 },
  { id: 'ind-arjuna-s2-23', cpId: 'cp-ls', tpId: 'tp-ls-6', code: 'LS-24', text: 'Dapat menciptakan produk sesuai dengan kreatifitas Murid', tpText: 'Murid mengungkapkan pikiran dan perasaannya melalui berbagai media seni (visual, musik, tari, drama, dan digital).', ageGroup: 'Semua', semester: 2 },
];

// ─── HELPER KONVERSI TEMPLATE EXCEL / CSV ───

const CSV_TEMPLATES = {
  prota: {
    filename: 'Template-Prota-MBOIS.csv',
    headers: ['Semester', 'Bulan', 'Minggu', 'Tema', 'SubTema (pisahkan dengan |)', 'Jenjang (KB|TK-A|TK-B)', 'Catatan'],
    rows: [
      ['1', 'Juli - Agustus', 'Minggu 1-4', 'Aku Anak Mandiri', 'Identitas Diriku|Tubuhku Sehat|Keluargaku Tercinta', 'KB|TK-A|TK-B', 'Masa transisi PAUD menyenangkan & kemandirian awal'],
      ['1', 'September - Oktober', 'Minggu 5-8', 'Lingkungan & Tanaman Sekolah', 'Kebun Mini Sekolah|Sayur & Buah Sehat|Merawat Tanaman', 'KB|TK-A|TK-B', 'Eksplorasi tanaman ciptaan Tuhan di halaman sekolah'],
      ['1', 'November - Desember', 'Minggu 9-16', 'Binatang Ciptaan Tuhan', 'Binatang Peliharaan|Hewan Air & Udara|Gelar Karya S1', 'KB|TK-A|TK-B', 'Pengenalan kasih sayang sesama makhluk hidup & pameran karya'],
      ['2', 'Januari - Februari', 'Minggu 1-6', 'Air, Udara & Gejala Alam', 'Manfaat Air Bersih|Pelangi & Hujan|Angin Penyejuk', 'KB|TK-A|TK-B', 'Percobaan sains STEAM sederhana terapung-tenggelam'],
      ['2', 'Maret - April', 'Minggu 7-12', 'Profesi & Cita-citaku', 'Dokter & Pemadam|Petani & Pedagang|Kendaraan Kota', 'KB|TK-A|TK-B', 'Bermain peran makro & pengenalan tertib sosial'],
      ['2', 'Mei - Juni', 'Minggu 13-17', 'Budaya Indonesiaku', 'Permainan Tradisional|Makanan Khas Daerah|Pentas Seni Akhir Tahun', 'KB|TK-A|TK-B', 'Penguatan Profil Pelajar Pancasila & persiapan naik kelas'],
    ],
  },
  'cp-atp': {
    filename: 'Template-CP-ATP-MBOIS.csv',
    headers: ['KodeElemen (NABP/JD/STEAM)', 'KodeATP', 'TujuanPembelajaran', 'Jenjang (Semua/KB/TK-A/TK-B)', 'Semester'],
    rows: [
      ['NABP', 'ATP.1.1', 'Mengenal Tuhan melalui ciptaan-Nya serta terbiasa berdoa sebelum dan sesudah kegiatan', 'Semua', '1'],
      ['NABP', 'ATP.1.2', 'Mempraktikkan adab santun (tolong, maaf, terima kasih, senyum, sapa, salam)', 'Semua', '1'],
      ['JD', 'ATP.2.1', 'Mengenakan dan melepas sepatu serta merapikan perlengkapan main sendiri', 'Semua', '1'],
      ['JD', 'ATP.2.2', 'Sabar menunggu giliran (mengantre) dan mampu mengelola emosi secara wajar', 'TK-A', '1'],
      ['STEAM', 'ATP.3.1', 'Menyimak cerita guru dengan antusias dan berani menceritakan kembali gagasannya', 'Semua', '1'],
      ['STEAM', 'ATP.3.2', 'Mengenal konsep bilangan 1-10 dan membedakan bentuk geometri melalui benda konkret', 'TK-B', '1'],
    ],
  },
  kktp: {
    filename: 'Template-KKTP-MBOIS.csv',
    headers: ['Kode (BB/MB/BSH/BSB)', 'LabelSingkat', 'DeskripsiKriteria', 'KalimatRapor'],
    rows: [
      ['BB', 'Belum Muncul', 'Ananda masih memerlukan contoh langsung dan pendampingan penuh dari guru untuk mencoba kegiatan', 'mulai dikenalkan dan masih memerlukan bimbingan penuh saat'],
      ['MB', 'Mulai Berkembang', 'Ananda mulai mampu melakukan kegiatan dengan pengingat lisan atau sedikit bantuan dari guru', 'mulai berkembang dengan baik serta mampu melakukan dengan sedikit pengingat saat'],
      ['BSH', 'Sesuai Harapan', 'Ananda mampu melakukan indikator secara mandiri, tertib, dan konsisten tanpa bantuan', 'berkembang sesuai harapan, mampu melakukannya secara mandiri dan konsisten dalam'],
      ['BSB', 'Sangat Baik', 'Ananda melakukannya secara mandiri, kreatif, serta mampu mengajak atau membantu teman sekelasnya', 'berkembang sangat baik, penuh inisiatif dan mampu menjadi teladan bagi temannya saat'],
    ],
  },
  indikator: {
    filename: 'Template-Indikator-MBOIS.csv',
    headers: ['KodeElemen (NABP/JD/STEAM)', 'KodeIndikator', 'ButirIndikatorPerilaku', 'Jenjang (Semua/KB/TK-A/TK-B)', 'Semester'],
    rows: [
      ['NABP', 'NABP-01', 'Melafalkan doa sebelum dan sesudah berkegiatan dengan sikap tertib', 'Semua', '1'],
      ['NABP', 'NABP-02', 'Mengucapkan kata santun (tolong, maaf, terima kasih, dan salam)', 'Semua', '1'],
      ['NABP', 'NABP-03', 'Mencuci tangan dengan air mengalir dan membuang sampah pada tempatnya', 'Semua', '1'],
      ['JD', 'JD-01', 'Melepas dan memakai sepatu serta menaruh tas di loker secara mandiri', 'Semua', '1'],
      ['JD', 'JD-02', 'Sabar menunggu giliran (mengantre) dan merapikan mainan ke tempatnya', 'Semua', '1'],
      ['JD', 'JD-03', 'Terampil koordinasi motorik halus (memegang alat tulis, menggunting, meronce)', 'TK-A', '1'],
      ['STEAM', 'STEAM-01', 'Menyimak cerita guru dan berani menceritakan kembali isi cerita dengan ceria', 'Semua', '1'],
      ['STEAM', 'STEAM-02', 'Membilang benda konkret 1-10 dan mengelompokkan bentuk/warna', 'Semua', '1'],
      ['STEAM', 'STEAM-03', 'Berkreasi membuat hasil karya dari bahan alam / loose parts lalu menceritakan karyanya', 'Semua', '1'],
    ],
  },
};

export function downloadCsvTemplate(sectionKey) {
  const tpl = CSV_TEMPLATES[sectionKey];
  if (!tpl) return;
  const escapeCell = (val) => {
    const s = String(val ?? '');
    return s.includes(';') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  // Gunakan titik koma (;) + UTF-8 BOM agar Microsoft Excel regional Indonesia langsung rapi per kolom
  const content = '\uFEFF' + [tpl.headers, ...tpl.rows]
    .map(r => r.map(escapeCell).join(';'))
    .join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = tpl.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function splitCsvLine(line, delimiter) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

export function parseCurriculumSpreadsheet(sectionKey, rawText, cpElements = DEFAULT_CP_ELEMENTS) {
  const lines = String(rawText || '')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  // Deteksi pemisah kolom otomatis: Tab (copy-paste Excel), Titik Koma (;), atau Koma (,)
  const sample = lines[0];
  const delimiter = sample.includes('\t')
    ? '\t'
    : (sample.split(';').length >= sample.split(',').length ? ';' : ',');

  const parsedRows = lines.map(l => splitCsvLine(l, delimiter));

  // Lewati baris header bila terdeteksi kata judul kolom
  const firstCell = (parsedRows[0]?.[0] || '').toLowerCase();
  const hasHeader = ['semester', 'kode', 'kodeelemen', 'bulan', 'elemen', 'no'].some(h => firstCell.includes(h));
  const dataRows = hasHeader ? parsedRows.slice(1) : parsedRows;

  const findCpId = (codeOrName) => {
    const q = String(codeOrName || '').toUpperCase().trim();
    if (q.includes('AGAMA') || q.includes('NAB') || q === '1') return cpElements[0]?.id || 'cp-nabp';
    if (q.includes('JATI') || q.includes('JD') || q === '2') return cpElements[1]?.id || 'cp-jd';
    if (q.includes('LITERASI') || q.includes('SAINS') || q.includes('STEAM') || q.includes('LS') || q === '3') return cpElements[2]?.id || 'cp-ls';
    return cpElements[0]?.id || 'cp-nabp';
  };

  if (sectionKey === 'prota') {
    return dataRows
      .filter(r => r.length >= 2 && (r[3] || r[1]))
      .map((r, idx) => ({
        id: `prota-imp-${Date.now()}-${idx}`,
        academicYear: '2026/2027',
        semester: Number(r[0]) === 2 ? 2 : 1,
        month: r[1] || 'Bulan Berjalan',
        weekRange: r[2] || 'Minggu 1–4',
        theme: r[3] || r[1],
        subThemes: (r[4] || '').split('|').map(s => s.trim()).filter(Boolean),
        ageGroups: (r[5] || 'KB|TK-A|TK-B').split('|').map(s => s.trim()).filter(Boolean),
        notes: r[6] || '',
      }));
  }

  if (sectionKey === 'cp-atp') {
    return dataRows
      .filter(r => r.length >= 2 && (r[2] || r[1]))
      .map((r, idx) => ({
        cpId: findCpId(r[0]),
        id: `tp-imp-${Date.now()}-${idx}`,
        code: r[1] || `ATP.${idx + 1}`,
        text: r[2] || r[1],
        ageGroup: r[3] || 'Semua',
        semester: Number(r[4]) === 2 ? 2 : 1,
      }));
  }

  if (sectionKey === 'kktp') {
    return dataRows
      .filter(r => r.length >= 2 && r[0])
      .map((r, idx) => {
        const rawCode = r[0].toUpperCase().trim();
        const id = rawCode === 'BM' ? 'BB' : rawCode;
        const base = DEFAULT_KKTP_CRITERIA.find(k => k.id === id) || DEFAULT_KKTP_CRITERIA[idx % 4];
        return {
          ...base,
          id: base.id || `KKTP-${idx + 1}`,
          code: rawCode,
          label: r[1] || base.label,
          fullLabel: `${r[1] || base.label} (${rawCode})`,
          description: r[2] || base.description,
          reportPhrase: r[3] || base.reportPhrase,
        };
      });
  }

  if (sectionKey === 'indikator') {
    return dataRows
      .filter(r => r.length >= 2 && (r[3] || r[2] || r[1]))
      .map((r, idx) => {
        // Cek apakah format tabel 4 kolom sekolah: [No, CP, Tujuan Pembelajaran, KKTP/IKTP]
        const isArjunaFormat = !isNaN(Number(r[0])) && r[3] && ['NAB', 'JD', 'LS', 'STEAM', 'AGAMA', 'JATI'].some(k => String(r[1] || '').toUpperCase().includes(k));

        let cpId, code, text, tpText, ageGroup, semester;

        if (isArjunaFormat) {
          cpId = findCpId(r[1]);
          code = `${String(r[1]).toUpperCase().trim()}-${String(r[0]).padStart(2, '0')}`;
          text = r[3]; // KKTP / IKTP adalah indikator perilaku teramati
          tpText = r[2];
          ageGroup = r[4] || 'Semua (3–6 Tahun)';
          semester = Number(r[5]) === 2 ? 2 : 1;
        } else {
          cpId = findCpId(r[0]);
          code = r[1] || `IND-${idx + 1}`;
          text = r[2] || r[1];
          tpText = '';
          ageGroup = r[3] || 'Semua (3–6 Tahun)';
          semester = Number(r[4]) === 2 ? 2 : 1;
        }

        const cpObj = cpElements.find(c => c.id === cpId);
        return {
          id: `ind-imp-${Date.now()}-${idx}`,
          cpId,
          tpId: cpObj?.tps?.[0]?.id || '',
          tpText: tpText || '',
          code,
          text,
          ageGroup,
          semester,
        };
      });
  }

  return [];
}

// ─── MESIN PENARIK DATA OTOMATIS (AUTO-PULL PIPELINE) KE LAPORAN / e-RAPOR ───

const SCORE_RANK = { BB: 1, BM: 1, MB: 2, BSH: 3, BSB: 4 };

export function normalizeScoreId(score) {
  if (!score) return null;
  const s = String(score).toUpperCase();
  if (s === 'BM') return 'BB';
  if (['BB', 'MB', 'BSH', 'BSB'].includes(s)) return s;
  return null;
}

export function buildAutomatedChildReport({
  child,
  cpElements = DEFAULT_CP_ELEMENTS,
  indicators = DEFAULT_INDICATORS,
  kktpCriteria = DEFAULT_KKTP_CRITERIA,
  assessments = [],
  attendances = [],
  parentResponses = [],
  comments = [],
  semesterLabel = 'Semester 1 (Ganjil)',
  academicYear = '2026/2027',
}) {
  if (!child) return null;
  const nick = child.nickname || child.name?.split(' ')[0] || 'Ananda';

  const childAssessments = assessments
    .filter(a => a.childId === child.id)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const indicatorMap = new Map(indicators.map(ind => [ind.id, ind]));
  const kktpMap = new Map(kktpCriteria.map(k => [k.id, k]));

  const elementSummaries = cpElements.map((cp) => {
    const cpIndicatorIds = new Set(
      indicators.filter(i => i.cpId === cp.id).map(i => i.id)
    );
    const cpTpIds = new Set((cp.tps || []).map(t => t.id));

    // Cari semua bukti asesmen yang menyentuh elemen CP ini
    const relevantAssessments = [];
    const indicatorBestScore = new Map();
    const notesCollected = [];

    for (const a of childAssessments) {
      let touched = (a.cpIds || []).includes(cp.id);
      if ((a.tpIds || []).some(id => cpTpIds.has(id))) touched = true;
      if ((a.indicatorIds || []).some(id => cpIndicatorIds.has(id))) touched = true;

      for (const it of (a.items || [])) {
        const indId = it.indicatorId || it.tpId;
        const belongsToCp = cpIndicatorIds.has(indId) || cpTpIds.has(indId) || it.cpId === cp.id;
        if (belongsToCp) {
          touched = true;
          const sc = normalizeScoreId(it.score);
          if (sc) {
            const prev = indicatorBestScore.get(indId);
            if (!prev || SCORE_RANK[sc] >= SCORE_RANK[prev]) {
              indicatorBestScore.set(indId, sc);
            }
          }
        }
      }

      if (touched) {
        relevantAssessments.push(a);
        if (a.score) {
          const sc = normalizeScoreId(a.score);
          const targetKey = (a.indicatorIds || []).find(id => cpIndicatorIds.has(id)) || cp.id;
          const prev = indicatorBestScore.get(targetKey);
          if (sc && (!prev || SCORE_RANK[sc] >= SCORE_RANK[prev])) {
            indicatorBestScore.set(targetKey, sc);
          }
        }
        if (a.notes?.trim()) {
          notesCollected.push(a.notes.trim());
        }
      }
    }

    // Hitung predikat dominan / tertinggi pada elemen ini
    const scores = [...indicatorBestScore.values()];
    let dominantGrade = '—';
    if (scores.length > 0) {
      const avg = scores.reduce((acc, s) => acc + (SCORE_RANK[s] || 3), 0) / scores.length;
      dominantGrade = avg >= 3.5 ? 'BSB' : avg >= 2.5 ? 'BSH' : avg >= 1.6 ? 'MB' : 'BB';
    }

    const kktpObj = dominantGrade !== '—' ? (kktpMap.get(dominantGrade) || DEFAULT_KKTP_CRITERIA[2]) : null;

    const achievedIndicators = [...indicatorBestScore.entries()]
      .map(([id, sc]) => {
        const ind = indicatorMap.get(id);
        return ind ? { text: ind.text.toLowerCase(), score: sc } : null;
      })
      .filter(Boolean);

    let description = '';
    if (relevantAssessments.length === 0) {
      description = `Belum ada rekaman asesmen untuk elemen ${cp.element}. Narasi otomatis akan terbentuk setelah guru mengisi asesmen ananda ${nick}.`;
    } else {
      const indMention = achievedIndicators.length > 0
        ? achievedIndicators.slice(0, 2).map(x => x.text).join(', serta ')
        : (cp.tps?.[0]?.text || 'kegiatan eksplorasi harian').toLowerCase();
      const highlightNote = notesCollected[0]
        ? ` Catatan pengamatan guru: "${notesCollected[0]}"`
        : '';
      description = `Alhamdulillah, pada elemen ${cp.element}, Ananda ${nick} ${kktpObj?.reportPhrase || 'menunjukkan perkembangan baik pada'} ${indMention}.${highlightNote}`;
    }

    return {
      cpId: cp.id,
      code: cp.code,
      element: cp.element,
      shortName: cp.shortName || cp.element,
      color: cp.color,
      bg: cp.bg || '#F8F7FC',
      grade: dominantGrade,
      kktpLabel: kktpObj ? (kktpObj.fullLabel || kktpObj.label) : 'Belum dinilai',
      evidenceCount: relevantAssessments.length,
      achievedCount: achievedIndicators.length,
      description,
    };
  });

  // Foto karya & foto berseri terbaik untuk lampiran portofolio rapor
  const portfolioPhotos = childAssessments
    .flatMap(a => (a.mediaUrls || []).map(url => ({
      id: a.id,
      url,
      date: a.date,
      type: a.type,
      caption: a.notes || 'Dokumentasi kegiatan & karya ananda',
    })))
    .slice(0, 6);

  // Rekap kehadiran siswa (100% riil dari tabel presensi)
  const childAtt = attendances.filter(a => a.childId === child.id);
  const attendanceSummary = {
    hadir: childAtt.filter(a => a.status === 'Hadir').length,
    sakit: childAtt.filter(a => a.status === 'Sakit').length,
    izin: childAtt.filter(a => a.status === 'Izin').length,
    alpa: childAtt.filter(a => a.status === 'Alpa').length,
  };

  // Respon & refleksi orang tua
  const assessmentIds = new Set(childAssessments.map(a => a.id));
  const parentFeedbackList = [
    ...parentResponses.filter(r => r.childId === child.id).map(r => r.text),
    ...comments.filter(c => !c.isReaction && c.userRole === 'parent' && assessmentIds.has(c.targetId)).map(c => c.text),
  ].filter(Boolean);

  return {
    childId: child.id,
    academicYear,
    semester: semesterLabel,
    elementSummaries,
    evaluationsSummary: {
      agamaMoral: {
        grade: elementSummaries[0]?.grade || 'BSH',
        description: elementSummaries[0]?.description || '',
      },
      jatiDiri: {
        grade: elementSummaries[1]?.grade || 'BSH',
        description: elementSummaries[1]?.description || '',
      },
      literasiSteam: {
        grade: elementSummaries[2]?.grade || 'BSH',
        description: elementSummaries[2]?.description || '',
      },
    },
    totalAssessments: childAssessments.length,
    portfolioPhotos,
    attendanceSummary,
    heightWeight: child.heightCm && child.weightKg
      ? `Tinggi: ${child.heightCm} cm • Berat: ${child.weightKg} kg`
      : child.heightCm
        ? `Tinggi: ${child.heightCm} cm`
        : child.weightKg
          ? `Berat: ${child.weightKg} kg`
          : 'Belum diukur',
    parentReflection: parentFeedbackList[0] || '',
    teacherNotes: `Ananda ${nick} menunjukkan perkembangan yang menggembirakan sepanjang ${semesterLabel}. Terus dukung kemandirian dan rasa ingin tahu ${nick} di rumah melalui kegiatan bermain bersama keluarga.`,
  };
}

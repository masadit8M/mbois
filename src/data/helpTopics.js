/**
 * helpTopics.js — Saran pertanyaan kontekstual untuk widget "Bantuan MBOIS".
 *
 * Pertanyaan di bawah ini adalah jalur cepat tanpa LLM: pengguna cukup menekan
 * satu tombol dan jawaban diambil dari `src/data/help/*.json` (hasil
 * `npm run help:kb` dari folder tutorial/).
 *
 * Daftar ini ditulis manual karena harus memakai istilah yang benar-benar
 * tampil di layar (mis. "Menu Cepat", "Halaman Ananda") agar cocok
 * dengan dokumen panduan.
 */

/* Urutan prioritas dokumen saat dimuat untuk pencarian */
export const DOC_ORDER = ['umum', 'guru', 'kepsek', 'ortu', 'admin', 'status', 'demo', 'demo7'];

export const ROLE_LABEL = {
  superadmin: 'Admin Sekolah',
  principal: 'Kepala Sekolah',
  teacher: 'Guru / Wali Kelas',
  parent: 'Orang Tua / Wali',
};

/* Halaman yang dianggap "rumah" untuk tiap peran — dipakai bila potongan
   panduan tidak menyebut alamat halaman secara eksplisit. */
export const ROLE_HOME = {
  superadmin: '/admin/dashboard',
  principal: '/principal/dashboard',
  teacher: '/teacher/dashboard',
  parent: '/parent/dashboard',
};

/* ── Saran pertanyaan per halaman (prefix terpanjang yang cocok akan dipakai) ── */
export const ROUTE_QUESTIONS = [
  {
    path: '/teacher/dashboard',
    label: 'Dashboard Guru & Presensi Siswa',
    questions: [
      'Bagaimana cara mengisi presensi siswa hari ini?',
      'Apa arti pilihan Hadir, Sakit, Izin, dan Alpa?',
      'Bagaimana cara upload kegiatan KBM beserta foto?',
      'Bagaimana cara mengirim laporan harian anak?',
      'Apa arti tombol Belum, Proses, dan Selesai pada tugas dari Kepala Sekolah?',
    ],
  },
  {
    path: '/teacher/planning',
    label: 'Perencanaan (Bank CP/TP, RPPH, P5)',
    questions: [
      'Apa itu Bank CP / TP dan bagaimana cara mengisinya?',
      'Bagaimana cara membuat RPPH / Modul Ajar 4 langkah?',
      'Apa bedanya status draft dan FINAL pada RPPH?',
      'Bagaimana cara membuat tema P5?',
    ],
  },
  {
    path: '/teacher/assessment',
    label: 'Asesmen Harian & Draft e-Rapor',
    questions: [
      'Apa saja 4 asesmen wajib itu?',
      'Bagaimana cara mengisi asesmen harian?',
      'Bagaimana draft e-Rapor dibuat otomatis?',
    ],
  },
  {
    path: '/teacher/journal',
    label: 'Jurnal Mengajar & Jam Kerja',
    questions: [
      'Bagaimana cara mengisi jurnal mengajar?',
      'Bagaimana cara presensi MASUK dan PULANG sebagai guru?',
    ],
  },
  {
    path: '/teacher/child',
    label: 'Halaman Ananda (per anak)',
    questions: [
      'Apa saja yang bisa saya lakukan di Halaman Ananda?',
      'Bagaimana cara mengirim Buku Kenangan untuk beberapa anak sekaligus?',
      'Bagaimana cara mengoreksi atau menghapus kiriman yang salah?',
    ],
  },
  {
    path: '/teacher/curriculum',
    label: 'Program Kurikulum 1 Tahun',
    questions: [
      'Apa fungsi menu Program Kurikulum di aplikasi?',
      'Bagaimana cara mengisi pemetaan tema per semester?',
      'Bagaimana cara mengubah atau menghapus program kurikulum?',
    ],
  },
  {
    path: '/teacher/evaluations',
    label: 'Evaluasi & Rapor Siswa',
    questions: [
      'Bagaimana cara mengisi evaluasi dan rapor siswa?',
      'Apa arti BB, MB, BSH, dan BSB?',
      'Bagaimana cara mencetak rapor?',
      'Bagaimana cara mengoreksi nilai yang sudah tersimpan?',
    ],
  },
  {
    path: '/parent/dashboard',
    label: 'Dashboard Orang Tua',
    questions: [
      'Apa saja isi dashboard orang tua?',
      'Bagaimana cara memberi emoji dan komentar pada laporan guru?',
      'Apa arti ikon mood di laporan harian anak?',
      'Bagaimana cara memilih anak bila saya punya lebih dari satu?',
    ],
  },
  {
    path: '/parent/evaluations',
    label: 'Rapor & Evaluasi Anak',
    questions: [
      'Bagaimana cara melihat rapor anak?',
      'Apa arti BB, MB, BSH, dan BSB?',
      'Bagaimana cara mencetak rapor anak?',
    ],
  },
  {
    path: '/parent/documentation',
    label: 'Buku Kenangan Anak',
    questions: [
      'Apa itu Buku Kenangan?',
      'Bagaimana cara menyimpan atau mengunduh foto anak?',
      'Mengapa ada kategori KBM, Prestasi Anak, dan Event?',
    ],
  },
  {
    path: '/parent/school-info',
    label: 'Info Sekolah',
    questions: [
      'Apa saja informasi yang ada di halaman Info Sekolah?',
      'Di mana saya bisa melihat jadwal harian dan menu snack?',
    ],
  },
  {
    path: '/principal/supervision',
    label: 'Supervisi, PKG & KPI',
    questions: [
      'Bagaimana cara melakukan supervisi dan PKG?',
      'Bagaimana cara melihat KPI guru?',
      'Apa arti skor PKG 1 sampai 4?',
    ],
  },
  {
    path: '/principal/dashboard',
    label: 'Dashboard Kepala Sekolah',
    questions: [
      'Apa saja menu MBOIS untuk Kepala Sekolah?',
      'Bagaimana cara membagikan Prota kepada guru?',
      'Bagaimana cara membagikan Rencana Adaptasi Kurikulum?',
      'Bagaimana cara membuat tugas atau checklist untuk guru?',
      'Bagaimana cara memantau pekerjaan guru 7 hari terakhir?',
    ],
  },
  {
    path: '/admin/dashboard',
    label: 'Dashboard Admin Sekolah',
    questions: [
      'Bagaimana cara membuat akun guru atau Kepala Sekolah baru?',
      'Bagaimana cara membuat akun orang tua dan menautkan anak?',
      'Bagaimana cara mengirim broadcast?',
      'Bagaimana cara mengatur running text pengumuman?',
      'Bagaimana cara menambah jadwal harian dan menu snack?',
      'Bagaimana cara mengubah atau menghapus akun?',
    ],
  },
  {
    path: '/export-center',
    label: 'Ekspor Administrasi, Inventaris & BOP',
    questions: [
      'Bagaimana cara mengekspor data ke CSV?',
      'Bagaimana cara mengisi data inventaris dan BOP?',
    ],
  },
  {
    path: '/messages',
    label: 'Chat / Pesan',
    questions: [
      'Bagaimana cara memulai chat dengan guru?',
      'Mengapa pesan saya belum dibaca?',
    ],
  },
  {
    path: '/chat',
    label: 'Ruang Chat',
    questions: [
      'Bagaimana cara mengirim pesan di ruang chat?',
      'Apakah orang tua bisa chat langsung ke guru kelas?',
    ],
  },
  {
    path: '/gallery',
    label: 'Galeri Cloud Sekolah',
    questions: [
      'Bagaimana cara mengunggah foto ke galeri?',
      'Mengapa foto yang saya unggah ukurannya mengecil?',
      'Siapa saja yang bisa melihat galeri?',
    ],
  },
  {
    path: '/teachers',
    label: 'Daftar Guru & Staf',
    questions: ['Di mana saya bisa melihat daftar guru dan wali kelas?'],
  },
  {
    path: '/login',
    label: 'Halaman Login',
    questions: [
      'Bagaimana cara login ke aplikasi?',
      'Lupa kata sandi, apa yang harus saya lakukan?',
      'Mengapa muncul tulisan "Memeriksa akun…" saat login?',
    ],
  },
];

/* ── Pertanyaan cadangan sesuai peran (bila halaman tidak dikenali) ── */
export const ROLE_QUESTIONS = {
  teacher: [
    'Bagaimana cara mengisi presensi siswa?',
    'Bagaimana cara upload kegiatan KBM?',
    'Bagaimana cara mengisi evaluasi dan rapor siswa?',
    'Bagaimana cara mencetak rapor?',
  ],
  parent: [
    'Bagaimana cara melihat laporan harian anak?',
    'Bagaimana cara memberi komentar pada laporan guru?',
    'Bagaimana cara melihat rapor anak?',
    'Bagaimana cara chat dengan guru?',
  ],
  principal: [
    'Bagaimana cara membagikan Prota ke guru?',
    'Bagaimana cara membuat tugas untuk guru?',
    'Bagaimana cara melakukan supervisi dan PKG?',
    'Bagaimana cara mengekspor data administrasi?',
  ],
  superadmin: [
    'Bagaimana cara membuat akun guru baru?',
    'Bagaimana cara membuat akun orang tua dan menautkan anak?',
    'Bagaimana cara mengirim broadcast?',
    'Bagaimana cara mengunggah foto ke galeri?',
  ],
};

/* ── Pertanyaan umum (istilah & kendala) — selalu tersedia ── */
export const GLOBAL_QUESTIONS = [
  'Apa arti istilah CP, TP, ATP, RPPH, dan P5?',
  'Apakah data yang saya isi tersimpan otomatis?',
  'Mengapa data saya tidak muncul di perangkat lain?',
  'Foto saya tidak mau terkirim, apa penyebabnya?',
  'Mengapa tombol cetak tidak muncul?',
];

/** Saran pertanyaan untuk sebuah halaman (prefix terpanjang yang cocok dipakai). */
export function questionsForPath(pathname) {
  let best = null;
  for (const item of ROUTE_QUESTIONS) {
    if (pathname === item.path || pathname.startsWith(item.path + '/') || pathname.startsWith(item.path)) {
      if (!best || item.path.length > best.path.length) best = item;
    }
  }
  return best;
}

/** Label halaman yang sedang dibuka (untuk kalimat konteks). */
export function pageLabel(pathname) {
  const match = questionsForPath(pathname);
  return match ? match.label : 'Halaman aplikasi';
}
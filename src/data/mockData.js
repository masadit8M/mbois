// Data Mock Komprehensif untuk MBOIS (Kelompok Bermain & Taman Kanak-Kanak)

// ─── CABANG SEKOLAH (Multi-Branch / Multi-Tenant) ───
// Konvensi: item data TANPA branchId dianggap milik cabang default
// (Islam Plus Arjuna). Item milik cabang lain wajib membawa branchId.
export const DEFAULT_BRANCH_ID = 'branch-ip';

export const MOCK_BRANCHES = [
  {
    id: 'branch-ip',
    name: 'KB-TK Islam Plus Arjuna',
    shortName: 'Islam Plus Arjuna',
    color: '#059669',
    address: 'Jl. Arjuna No. 12, Kel. Sukamaju',
    phone: '0812-1111-2200'
  },
  {
    id: 'branch-alam',
    name: 'KB-TK Alam Arjuna',
    shortName: 'Alam Arjuna',
    color: '#d97706',
    address: 'Jl. Arjuna Raya No. 45, Kel. Sukamaju',
    phone: '0812-1111-4400'
  }
];

// ─── KELAS (Per Cabang) ───
// Setiap cabang memiliki 4 kelas resmi: KB Ceria, KB Mandiri, TK-A, dan TK-B.
// Nama kelas boleh sama antar cabang, tetapi ID selalu unik per cabang
// sehingga siswa, wali kelas, kurikulum, dan KBM tetap terisolasi penuh.
export const MOCK_CLASSES = [
  // ── Islam Plus Arjuna (branch-ip) ──
  { id: 'cls-ip-kbceria',    branchId: 'branch-ip', level: 'KB',   name: 'KB Ceria',   homeroomTeacherId: 'teacher-3', color: '#ec4899', ageRange: '2-4 Tahun', schedule: '08.00 - 11.00 WIB', capacity: 12 },
  { id: 'cls-ip-kbmandiri',  branchId: 'branch-ip', level: 'KB',   name: 'KB Mandiri', homeroomTeacherId: 'teacher-7', color: '#f97316', ageRange: '3-4 Tahun', schedule: '08.00 - 11.00 WIB', capacity: 12 },
  { id: 'cls-ip-tka',        branchId: 'branch-ip', level: 'TK-A', name: 'TK-A',       homeroomTeacherId: 'teacher-1', color: '#6366f1', ageRange: '4-5 Tahun', schedule: '07.30 - 11.30 WIB', capacity: 15 },
  { id: 'cls-ip-tkb',        branchId: 'branch-ip', level: 'TK-B', name: 'TK-B',       homeroomTeacherId: 'teacher-2', color: '#10b981', ageRange: '5-6 Tahun', schedule: '07.30 - 11.30 WIB', capacity: 15 },
  // ── Alam Arjuna (branch-alam) ──
  { id: 'cls-alam-kbceria',   branchId: 'branch-alam', level: 'KB',   name: 'KB Ceria',   homeroomTeacherId: 'teacher-6', color: '#ec4899', ageRange: '2-4 Tahun', schedule: '08.00 - 11.00 WIB', capacity: 12 },
  { id: 'cls-alam-kbmandiri', branchId: 'branch-alam', level: 'KB',   name: 'KB Mandiri', homeroomTeacherId: 'teacher-8', color: '#f97316', ageRange: '3-4 Tahun', schedule: '08.00 - 11.00 WIB', capacity: 12 },
  { id: 'cls-alam-tka',       branchId: 'branch-alam', level: 'TK-A', name: 'TK-A',       homeroomTeacherId: 'teacher-5', color: '#0ea5e9', ageRange: '4-5 Tahun', schedule: '07.30 - 11.30 WIB', capacity: 15 },
  { id: 'cls-alam-tkb',       branchId: 'branch-alam', level: 'TK-B', name: 'TK-B',       homeroomTeacherId: 'teacher-9', color: '#10b981', ageRange: '5-6 Tahun', schedule: '07.30 - 11.30 WIB', capacity: 15 }
];

export const MOCK_TEACHERS = [
  {
    id: 'teacher-1',
    name: 'Bunda Sari, S.Pd.AUD',
    roleTitle: 'Wali Kelas TK-A',
    phone: '0812-3456-7890',
    homeroomClassId: 'cls-ip-tka',
    color: '#6366f1',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
    education: 'S1 Pendidikan Anak Usia Dini (UNJ)',
    motto: 'Mendidik dengan kasih sayang, menumbuhkan karakter islami & kreatif.',
    bio: 'Pengalaman 8 tahun mengajar di pendidikan anak usia dini. Spesialisasi pengembangan literasi awal dan metode Montessori.'
  },
  {
    id: 'teacher-2',
    name: 'Bunda Rina, S.Pd',
    roleTitle: 'Wali Kelas TK-B',
    phone: '0813-9876-5432',
    homeroomClassId: 'cls-ip-tkb',
    color: '#10b981',
    photo: 'https://images.unsplash.com/photo-1580894732413-952402131977?w=300&auto=format&fit=crop&q=80',
    education: 'S1 Pendidikan Bahasa (UPI)',
    motto: 'Belajar seru melalui bermain dan eksplorasi lingkungan.',
    bio: 'Fokus pada kesiapan fisik-motorik dan sosialisasi anak menuju jenjang Sekolah Dasar.'
  },
  {
    id: 'teacher-3',
    name: 'Bunda Maya, A.Md.Keb',
    roleTitle: 'Wali Kelas KB Ceria',
    phone: '0815-4567-8901',
    homeroomClassId: 'cls-ip-kbceria',
    color: '#ec4899',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    education: 'D3 Keperawatan & Pelatihan Caregiver PAUD',
    motto: 'Dampingi langkah pertama anak dengan kehangatan & keamanan.',
    bio: 'Menangani kemandirian dasar, motorik kasar, dan kebiasaan hidup bersih sehat untuk anak usia 2-3 tahun.'
  },
  {
    id: 'teacher-4',
    name: 'Ustadz Farhan, S.Ag',
    roleTitle: 'Guru Agama & Tahfidz Cilik',
    phone: '0811-2233-4455',
    homeroomClassId: null, // guru agama lintas kelas
    color: '#8b5cf6',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    education: 'S1 Ilmu Al-Quran & Tafsir',
    motto: 'Menanamkan cinta Al-Quran dan akhlak mulia sejak dini.',
    bio: 'Membimbing doa harian, hadits pilihan, dan hapalan juz 30 dengan metode murrotal bernada ceria.'
  },
  {
    id: 'teacher-5',
    branchId: 'branch-alam',
    name: 'Bunda Laila, S.Pd.AUD',
    roleTitle: 'Wali Kelas TK-A',
    phone: '0812-5555-6600',
    homeroomClassId: 'cls-alam-tka',
    color: '#0ea5e9',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&auto=format&fit=crop&q=80',
    education: 'S1 PG-PAUD (Universitas Pakuan)',
    motto: 'Belajar dari alam, tumbuh bersama alam.',
    bio: 'Penggemar metode outdoor learning. Membimbing anak mengenal alam lewat berkebun dan eksplorasi lingkungan sekolah.'
  },
  {
    id: 'teacher-6',
    branchId: 'branch-alam',
    name: 'Bunda Nining, S.Pd',
    roleTitle: 'Wali Kelas KB Ceria',
    phone: '0812-5555-7700',
    homeroomClassId: 'cls-alam-kbceria',
    color: '#d97706',
    photo: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&auto=format&fit=crop&q=80',
    education: 'S1 PG-PAUD (UPI Kampus Serang)',
    motto: 'Anak kecil karya besar.',
    bio: 'Fokus pada stimulasi motorik dan kemandirian anak usia 2-4 tahun melalui bermain peran dan kegiatan alam terbuka.'
  },
  {
    id: 'teacher-7',
    name: 'Bunda Hesti, S.Pd.AUD',
    roleTitle: 'Wali Kelas KB Mandiri',
    phone: '0812-3456-9900',
    homeroomClassId: 'cls-ip-kbmandiri',
    color: '#f59e0b',
    photo: 'https://images.unsplash.com/photo-1580894732930-0babd100d356?w=300&auto=format&fit=crop&q=80',
    education: 'S1 PG-PAUD (Universitas Negeri Jakarta)',
    motto: 'Tanamkan kemandirian sejak dini dengan penuh kesabaran.',
    bio: 'Pendamping anak usia 3-4 tahun menuju kemandirian: toilet training, makan sendiri, dan merapikan mainan.'
  },
  {
    id: 'teacher-8',
    branchId: 'branch-alam',
    name: 'Bunda Wulan, S.Pd',
    roleTitle: 'Wali Kelas KB Mandiri',
    phone: '0812-5555-8800',
    homeroomClassId: 'cls-alam-kbmandiri',
    color: '#8b5cf6',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    education: 'S1 PG-PAUD (Universitas Pakuan)',
    motto: 'Anak mandiri dimulai dari rasa aman dan nyaman.',
    bio: 'Fokus pada pembiasaan positif dan kemandirian anak usia 3-4 tahun melalui metode bermain sambil belajar.'
  },
  {
    id: 'teacher-9',
    branchId: 'branch-alam',
    name: 'Bunda Rahma, S.Pd.AUD',
    roleTitle: 'Wali Kelas TK-B',
    phone: '0812-5555-9900',
    homeroomClassId: 'cls-alam-tkb',
    color: '#14b8a6',
    photo: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300&auto=format&fit=crop&q=80',
    education: 'S1 PG-PAUD (UPI Kampus Serang)',
    motto: 'Siapkan anak tumbuh cerdas, mandiri, dan berakhlak menuju jenjang SD.',
    bio: 'Membimbing kesiapan bersekolah (school readiness): literasi awal, numerasi dasar, dan sosial emosional.'
  }
];

export const MOCK_PARENTS = [
  {
    id: 'parent-1',
    name: 'Ibu Fatimah Wulandari',
    phone: '0811-0000-0001',
    childIds: ['child-1', 'child-5'],
    color: '#8b5cf6',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    occupation: 'Arsitek'
  },
  {
    id: 'parent-2',
    name: 'Ibu Dewi Maharani',
    phone: '0811-0000-0002',
    childIds: ['child-2'],
    color: '#ec4899',
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    occupation: 'Wirausaha'
  },
  {
    id: 'parent-3',
    name: 'Ibu Ratna Pertiwi',
    phone: '0811-0000-0003',
    childIds: ['child-3'],
    color: '#f97316',
    photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80',
    occupation: 'Dosen'
  },
  {
    id: 'parent-4',
    name: 'Bapak Hendra Wijaya',
    phone: '0811-0000-0004',
    childIds: ['child-4'],
    color: '#10b981',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    occupation: 'Manager IT'
  },
  {
    id: 'parent-5',
    branchId: 'branch-alam',
    name: 'Ibu Mega Puspita',
    phone: '0811-0000-0005',
    childIds: ['child-6'],
    color: '#0ea5e9',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    occupation: 'Apoteker'
  },
  {
    id: 'parent-6',
    branchId: 'branch-alam',
    name: 'Bapak Dedi Kurniawan',
    phone: '0811-0000-0006',
    childIds: ['child-7', 'child-8'],
    color: '#d97706',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    occupation: 'Pegawai Swasta'
  },
  {
    id: 'parent-7',
    name: 'Ibu Larasati Anggraini',
    phone: '0811-0000-0007',
    childIds: ['child-9'],
    color: '#8b5cf6',
    photo: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=150&auto=format&fit=crop&q=80',
    occupation: 'Bidan Praktik Mandiri'
  },
  {
    id: 'parent-8',
    branchId: 'branch-alam',
    name: 'Bapak Fajar Nugraha',
    phone: '0811-0000-0008',
    childIds: ['child-10'],
    color: '#f43f5e',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    occupation: 'PNS'
  },
  {
    id: 'parent-9',
    branchId: 'branch-alam',
    name: 'Ibu Kartika Sari',
    phone: '0811-0000-0009',
    childIds: ['child-11'],
    color: '#14b8a6',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    occupation: 'Guru SD'
  }
];

export const MOCK_CHILDREN = [
  {
    id: 'child-1',
    name: 'Azzam Habibi',
    nickname: 'Azzam',
    age: '4 Tahun 5 Bulan',
    classId: 'cls-ip-tka',
    parentId: 'parent-1',
    teacherId: 'teacher-1',
    color: '#6366f1',
    photo: 'https://images.unsplash.com/photo-1543332164-6e82f355badc?w=300&auto=format&fit=crop&q=80',
    birthDate: '2022-02-14',
    hobby: 'Menggambar & Merangkai Balok'
  },
  {
    id: 'child-2',
    name: 'Nayla Putri Salsabila',
    nickname: 'Nayla',
    age: '4 Tahun 2 Bulan',
    classId: 'cls-ip-tka',
    parentId: 'parent-2',
    teacherId: 'teacher-1',
    color: '#ec4899',
    photo: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=300&auto=format&fit=crop&q=80',
    birthDate: '2022-05-10',
    hobby: 'Menari & Menyanyi'
  },
  {
    id: 'child-3',
    name: 'Rafif Alfarizi',
    nickname: 'Rafif',
    age: '5 Tahun 6 Bulan',
    classId: 'cls-ip-tkb',
    parentId: 'parent-3',
    teacherId: 'teacher-2',
    color: '#f97316',
    photo: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=80',
    birthDate: '2021-01-20',
    hobby: 'Membaca Buku Cerita & Sepeda'
  },
  {
    id: 'child-4',
    name: 'Salma Zahra Nurramadhani',
    nickname: 'Salma',
    age: '5 Tahun 1 Bulan',
    classId: 'cls-ip-tkb',
    parentId: 'parent-4',
    teacherId: 'teacher-2',
    color: '#10b981',
    photo: 'https://images.unsplash.com/photo-1595454223600-91fbddbbf163?w=300&auto=format&fit=crop&q=80',
    birthDate: '2021-06-15',
    hobby: 'Sains & Origami'
  },
  {
    id: 'child-5',
    name: 'Aisyah Humaira',
    nickname: 'Aisyah',
    age: '3 Tahun 1 Bulan',
    classId: 'cls-ip-kbceria',
    parentId: 'parent-1',
    teacherId: 'teacher-3',
    color: '#f43f5e',
    photo: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=300&auto=format&fit=crop&q=80',
    birthDate: '2023-06-01',
    hobby: 'Bermain Playdough & Puzzle'
  },
  {
    id: 'child-6',
    branchId: 'branch-alam',
    name: 'Bilal Ramadhan',
    nickname: 'Bilal',
    age: '4 Tahun 3 Bulan',
    classId: 'cls-alam-tka',
    parentId: 'parent-5',
    teacherId: 'teacher-5',
    color: '#0ea5e9',
    photo: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=300&auto=format&fit=crop&q=80',
    birthDate: '2022-04-09',
    hobby: 'Berkebun & Menyiram Tanaman'
  },
  {
    id: 'child-7',
    branchId: 'branch-alam',
    name: 'Zahwa Amelia',
    nickname: 'Zahwa',
    age: '3 Tahun 6 Bulan',
    classId: 'cls-alam-kbceria',
    parentId: 'parent-6',
    teacherId: 'teacher-6',
    color: '#d97706',
    photo: 'https://images.unsplash.com/photo-1544005316-9dba0eee60da?w=300&auto=format&fit=crop&q=80',
    birthDate: '2023-01-23',
    hobby: 'Bermain Pasir & Balon Sabun'
  },
  {
    id: 'child-8',
    branchId: 'branch-alam',
    name: 'Fathan Mubarak',
    nickname: 'Fathan',
    age: '3 Tahun 2 Bulan',
    classId: 'cls-alam-kbceria',
    parentId: 'parent-6',
    teacherId: 'teacher-6',
    color: '#10b981',
    photo: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=300&auto=format&fit=crop&q=80',
    birthDate: '2023-05-11',
    hobby: 'Mengagumi Kupu-kupu & Berlari'
  },
  {
    id: 'child-9',
    name: 'Hafiz Arkananta',
    nickname: 'Hafiz',
    age: '3 Tahun 8 Bulan',
    classId: 'cls-ip-kbmandiri',
    parentId: 'parent-7',
    teacherId: 'teacher-7',
    color: '#8b5cf6',
    photo: 'https://images.unsplash.com/photo-1602233158242-3ba0ac4d2167?w=300&auto=format&fit=crop&q=80',
    birthDate: '2022-11-02',
    hobby: 'Bermain Puzzle & Balok'
  },
  {
    id: 'child-10',
    branchId: 'branch-alam',
    name: 'Aqila Zahra Nurjannah',
    nickname: 'Aqila',
    age: '5 Tahun 3 Bulan',
    classId: 'cls-alam-tkb',
    parentId: 'parent-8',
    teacherId: 'teacher-9',
    color: '#f43f5e',
    photo: 'https://images.unsplash.com/photo-1595856619767-ab951ee0ba03?w=300&auto=format&fit=crop&q=80',
    birthDate: '2021-05-19',
    hobby: 'Menyanyi & Bercerita'
  },
  {
    id: 'child-11',
    branchId: 'branch-alam',
    name: 'Ukail Raffasya',
    nickname: 'Ukail',
    age: '3 Tahun 5 Bulan',
    classId: 'cls-alam-kbmandiri',
    parentId: 'parent-9',
    teacherId: 'teacher-8',
    color: '#14b8a6',
    photo: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=300&auto=format&fit=crop&q=80',
    birthDate: '2023-03-08',
    hobby: 'Bermain Air & Pasir'
  }
];

export const MOCK_USER_ACCOUNTS = [
  { id: 'acc-admin', username: 'admin', password: 'admin123', role: 'superadmin', userId: 'admin', isActive: true, name: 'Administrator Sekolah' },
  { id: 'acc-1', username: 'bundasari', password: 'sari123', role: 'teacher', userId: 'teacher-1', isActive: true, name: 'Bunda Sari' },
  { id: 'acc-2', username: 'bundarina', password: 'rina123', role: 'teacher', userId: 'teacher-2', isActive: true, name: 'Bunda Rina' },
  { id: 'acc-3', username: 'bundamaya', password: 'maya123', role: 'teacher', userId: 'teacher-3', isActive: true, name: 'Bunda Maya' },
  { id: 'acc-4', username: 'ibufatimah', password: 'fatimah123', role: 'parent', userId: 'parent-1', isActive: true, name: 'Ibu Fatimah' },
  { id: 'acc-5', username: 'ibudewi', password: 'dewi123', role: 'parent', userId: 'parent-2', isActive: true, name: 'Ibu Dewi' },
  { id: 'acc-6', username: 'iburatna', password: 'ratna123', role: 'parent', userId: 'parent-3', isActive: true, name: 'Ibu Ratna' },
  { id: 'acc-7', username: 'pakhendra', password: 'hendra123', role: 'parent', userId: 'parent-4', isActive: true, name: 'Bapak Hendra' },
  // Cabang Alam Arjuna (branchId eksplisit)
  { id: 'acc-8', username: 'bundalaila', password: 'laila123', role: 'teacher', userId: 'teacher-5', branchId: 'branch-alam', isActive: true, name: 'Bunda Laila' },
  { id: 'acc-9', username: 'bundaning', password: 'nining123', role: 'teacher', userId: 'teacher-6', branchId: 'branch-alam', isActive: true, name: 'Bunda Nining' },
  { id: 'acc-10', username: 'ibumega', password: 'mega123', role: 'parent', userId: 'parent-5', branchId: 'branch-alam', isActive: true, name: 'Ibu Mega' },
  { id: 'acc-11', username: 'pakdedi', password: 'dedi123', role: 'parent', userId: 'parent-6', branchId: 'branch-alam', isActive: true, name: 'Bapak Dedi' },
  // Guru kelas baru (Islam Plus + Alam Arjuna)
  { id: 'acc-12', username: 'bundahesti', password: 'hesti123', role: 'teacher', userId: 'teacher-7', isActive: true, name: 'Bunda Hesti' },
  { id: 'acc-13', username: 'bundawulan', password: 'wulan123', role: 'teacher', userId: 'teacher-8', branchId: 'branch-alam', isActive: true, name: 'Bunda Wulan' },
  { id: 'acc-14', username: 'bundarahma', password: 'rahma123', role: 'teacher', userId: 'teacher-9', branchId: 'branch-alam', isActive: true, name: 'Bunda Rahma' },
  // Orang tua siswa baru
  { id: 'acc-15', username: 'ibularas', password: 'laras123', role: 'parent', userId: 'parent-7', isActive: true, name: 'Ibu Larasati' },
  { id: 'acc-16', username: 'pakfajar', password: 'fajar123', role: 'parent', userId: 'parent-8', branchId: 'branch-alam', isActive: true, name: 'Bapak Fajar' },
  { id: 'acc-17', username: 'ibukartika', password: 'kartika123', role: 'parent', userId: 'parent-9', branchId: 'branch-alam', isActive: true, name: 'Ibu Kartika' },
  // Kepala Sekolah (mengelola Prota / Program Tahunan & broadcast cabangnya)
  { id: 'acc-ks-ip', username: 'kepsek', password: 'kepsek123', role: 'principal', userId: 'principal-branch-ip', branchId: 'branch-ip', isActive: true, name: 'H. Ahmad Fauzi, S.Pd (Kepsek Islam Plus)' },
  { id: 'acc-ks-alam', username: 'kepsek-alam', password: 'kepsek123', role: 'principal', userId: 'principal-branch-alam', branchId: 'branch-alam', isActive: true, name: 'Ibu Ratna Dewi, M.Pd (Kepsek Alam Arjuna)' },

  // ═══ ALIAS DEMO (username pendek & mudah diketik saat trial) ═══
  // Semua akun di bawah sudah terhubung ke data siswa/guru yang ada di mock,
  // jadi begitu login, langsung ada kelas, anak, laporan, dan rapor untuk dicoba.
  // PENTING: username harus UNIK (dipakai sebagai kunci login), karena itu
  // akun Kepala Sekolah memakai id yang sudah ada (acc-ks-ip = 'kepsek',
  // acc-ks-alam = 'kepsek-alam') agar tidak bentrok di cloud.
  { id: 'acc-demo-guru',       username: 'guru',       password: 'guru123',      role: 'teacher',   userId: 'teacher-1', isActive: true, name: 'Bunda Sari, S.Pd.AUD' },
  { id: 'acc-demo-gurub',      username: 'gurub',      password: 'gurub123',     role: 'teacher',   userId: 'teacher-2', isActive: true, name: 'Bunda Rina, S.Pd' },
  { id: 'acc-demo-guruc',      username: 'guruc',      password: 'guruc123',     role: 'teacher',   userId: 'teacher-3', isActive: true, name: 'Bunda Maya, A.Md.Keb' },
  { id: 'acc-demo-guru5',      username: 'guru5',      password: 'guru5pass123', role: 'teacher',   userId: 'teacher-5', branchId: 'branch-alam', isActive: true, name: 'Bunda Laila, S.Pd.AUD' },
  { id: 'acc-demo-ortu',       username: 'ortu',       password: 'ortu123',      role: 'parent',    userId: 'parent-1',  isActive: true, name: 'Ibu Fatimah Wulandari' },
  { id: 'acc-demo-ortu2',      username: 'ortu2',      password: 'ortu123',      role: 'parent',    userId: 'parent-2',  isActive: true, name: 'Ibu Dewi Maharani' },
  { id: 'acc-demo-ortu3',      username: 'ortu3',      password: 'ortu123',      role: 'parent',    userId: 'parent-5',  branchId: 'branch-alam', isActive: true, name: 'Ibu Mega Puspita' }
];

export const MOCK_RUNNING_TEXTS = [
  { id: 'rt-1', text: '🌟 Selamat Datang di MBOIS - Portal Komunikasi & Laporan Belajar Siswa KB & TK Terpadu 🌟', isActive: true, priority: 1 },
  { id: 'rt-2', text: '📢 Pendaftaran Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027 Telah Dibuka! Diskon Gelombang 1 s.d. 31 Agustus.', isActive: true, priority: 2 },
  { id: 'rt-3', text: '🗓️ Pengingat: Hari Jumat Menggunakan Seragam Olahraga & Pengumpulan Tugas Hasil Karya Tema Tanaman.', isActive: true, priority: 3 }
];

export const MOCK_CURRICULUM_PLANS = [
  {
    id: 'curr-1',
    classId: 'cls-ip-tka',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Aku Hamba Allah',
    subTheme: 'Tubuhku Ciptaan Allah & Indraku',
    objectives: [
      'Mengenal anggota tubuh dan fungsinya sebagai rasa syukur kepada Allah.',
      'Melatih motorik halus lewat menggunting & menempel gambar mata/telinga.',
      'Mempraktikkan adab makan dan berdoa sebelum & sesudah aktivitas.',
      'Mengenal huruf vokal (A, I, U, E, O) pada nama bagian tubuh.'
    ],
    outcomes: {
      agamaMoral: 'Terbiasa berdoa dan mengucapkan kata kebaikan (Toyyibah).',
      jatiDiri: 'Menjaga kebersihan diri (cuci tangan & sikat gigi mandiri).',
      literasiSteam: 'Menghitung jumlah organ tubuh (2 mata, 1 hidung, 10 jari).'
    }
  },
  {
    id: 'curr-2',
    classId: 'cls-ip-tka',
    semester: 'Semester 1',
    month: 'September',
    theme: 'Lingkunganku',
    subTheme: 'Sekolahku Ceria & Teman-Temanku',
    objectives: [
      'Mengenal nama guru, teman satu kelas, dan aturan bermain bersama.',
      'Melatih berbagi mainan dan bergantian di area permainan balok.',
      'Membuat maket sekolah dari kardus bekas (Pencapaian STEAM).'
    ],
    outcomes: {
      agamaMoral: 'Menunjukkan empati dan menyayangi sesama teman.',
      jatiDiri: 'Mandiri merapikan alat tulis & mainan setelah dipakai.',
      literasiSteam: 'Mengenal bentuk geometri dasar (Lingkaran, Persegi, Segitiga).'
    }
  },
  {
    id: 'curr-3',
    classId: 'cls-ip-tkb',
    semester: 'Semester 1',
    month: 'Oktober',
    theme: 'Tanaman Karunia Allah',
    subTheme: 'Pohon Buah & Tanaman Hias',
    objectives: [
      'Menanam biji kacang hijau dan mengamati perkembangbiakannya setiap hari.',
      'Menulis kata sederhana berhubungan dengan tanaman (Daun, Bunga, Akar).',
      'Membuat karya kolase dari daun kering yang dikumpulkan di halaman sekolah.'
    ],
    outcomes: {
      agamaMoral: 'Menyiram tanaman dan menjaga kelestarian lingkungan ciptaan-Nya.',
      jatiDiri: 'Bangga dengan hasil karya sendiri dan berani mempresentasikan.',
      literasiSteam: 'Mencatat pertumbuhan tinggi kecambah dengan penggaris sederhana.'
    }
  },
  {
    id: 'curr-4',
    classId: 'cls-ip-kbceria',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Aku Anak Sehat',
    subTheme: 'Makan Makanan Bergizi & Toilet Training',
    objectives: [
      'Mengenal jenis buah dan sayur berwarna-warni.',
      'Mengungkapkan keinginan buang air (Toilet Training awal).',
      'Melompat dengan dua kaki dan merangkak melewati rintangan empuk.'
    ],
    outcomes: {
      agamaMoral: 'Mengucapkan Bismillah sebelum makan.',
      jatiDiri: 'Merasa nyaman di lingkungan kelas bersama teman sebayanya.',
      literasiSteam: 'Mengelompokkan bola plastik sesuai warna dasar.'
    }
  },
  {
    id: 'curr-5',
    branchId: 'branch-alam',
    classId: 'cls-alam-tka',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Alam Itu Keren',
    subTheme: 'Kebun & Tanaman di Sekitarku',
    objectives: [
      'Mengenal bagian tanaman: akar, batang, daun, dan bunga.',
      'Praktik menanam biji kacang hijau di pot mini.',
      'Mengenal makhluk hidup di kebun (semut, cacing, kupu-kupu).'
    ],
    outcomes: {
      agamaMoral: 'Bersyukur atas alam ciptaan Allah dan melestarikannya.',
      jatiDiri: 'Bertanggung jawab merawat tanaman miliknya setiap hari.',
      literasiSteam: 'Mengamati dan mencatat perubahan tanaman dengan gambar.'
    }
  },
  {
    id: 'curr-6',
    branchId: 'branch-alam',
    classId: 'cls-alam-kbceria',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Alam Sehatku',
    subTheme: 'Tubuhku & Kebersihan Diri',
    objectives: [
      'Mengenali anggota tubuh dan fungsinya lewat lagu & permainan.',
      'Membiasakan cuci tangan dengan sabun sebelum dan sesudah kegiatan.',
      'Merangkai gambar anggota tubuh dari kertas warna.'
    ],
    outcomes: {
      agamaMoral: 'Mengucap syukur atas tubuh sehat ciptaan Allah.',
      jatiDiri: 'Mandiri mencuci tangan dan membuang sampah pada tempatnya.',
      literasiSteam: 'Mengenal warna dan bentuk pada tubuh manusia.'
    }
  },
  {
    id: 'curr-7',
    branchId: 'branch-alam',
    classId: 'cls-alam-tkb',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Negeriku Tercinta',
    subTheme: 'Lingkungan Sekitarku',
    objectives: [
      'Mengenal lingkungan sekitar rumah dan sekolah.',
      'Membedakan suara bunyi alam dan benda di sekitar.',
      'Membuat kolase peta sederhana lingkungan sekolah.'
    ],
    outcomes: {
      agamaMoral: 'Bersyukur atas lingkungan yang bersih dan sehat.',
      jatiDiri: 'Percaya diri bercerita di depan teman-temannya.',
      literasiSteam: 'Mengenal huruf awal nama benda di lingkungan sekitar.'
    }
  },
  {
    id: 'curr-8',
    classId: 'cls-ip-kbmandiri',
    semester: 'Semester 1',
    month: 'Agustus',
    theme: 'Aku Anak Mandiri',
    subTheme: 'Kegiatanku di Rumah & Sekolah',
    objectives: [
      'Berlatih memakai baju dan sepatu sendiri.',
      'Makan sendiri dengan sendok tanpa ditemani.',
      'Merapikan mainan ke tempat semula setelah bermain.'
    ],
    outcomes: {
      agamaMoral: 'Membaca doa sebelum dan sesudah kegiatan.',
      jatiDiri: 'Bangga dapat melakukan kegiatan mandiri sendiri.',
      literasiSteam: 'Mengenal urutan kegiatan harian (pagi-siang-malam).'
    }
  }
];

export const MOCK_KBM_ACTIVITIES = [
  {
    id: 'kbm-1',
    title: 'Eksperimen Sains Cilik: Rainbow Water & Pencampuran Warna 🎨',
    teacherId: 'teacher-1',
    classId: 'cls-ip-tka',
    date: '2026-07-22',
    description: 'Hari ini anak-anak kelas TK-A Islam Plus belajar mengenal warna sekunder dengan mencampur warna dasar menggunakan air dan pewarna makanan alami. Azzam dan Nayla sangat antusias saat melihat warna kuning dan biru berubah menjadi hijau!',
    mediaUrls: [
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1587691592099-24045742c181?w=600&auto=format&fit=crop&q=80'
    ],
    likes: 12,
    taggedChildren: ['child-1', 'child-2']
  },
  {
    id: 'kbm-2',
    title: 'Praktek Sholat Dhuha Berjamaah & Murajaah Hafalan Surah 🕌',
    teacherId: 'teacher-4',
    classId: null, // Semua kelas di cabang
    date: '2026-07-21',
    description: 'Alhamdulillah, pembiasaan sholat Dhuha rutin berjalan lancar. Anak-anak memperagakan gerakan wudhu yang benar dan membaca surah Al-Fatihah serta Al-Ikhlas bersama Ustadz Farhan.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=600&auto=format&fit=crop&q=80'
    ],
    likes: 18,
    taggedChildren: ['child-1', 'child-2', 'child-3', 'child-4']
  },
  {
    id: 'kbm-3',
    title: 'Kreasi Kolase Bentuk Masjid dari Biji-bijian Organik 🌾',
    teacherId: 'teacher-2',
    classId: 'cls-ip-tkb',
    date: '2026-07-20',
    description: 'Melatih kerapihan dan ketelitian jemari anak TK-B lewat kegiatan menempel kedelai hitam, jagung, dan kacang hijau pada pola arsitektur masjid. Rafif dan Salma berhasil menyelesaikan karyanya secara mandiri!',
    mediaUrls: [
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&auto=format&fit=crop&q=80'
    ],
    likes: 15,
    taggedChildren: ['child-3', 'child-4']
  },
  {
    id: 'kbm-4',
    branchId: 'branch-alam',
    title: 'Berkebun Mini: Menanam Biji Kacang Hijau di Pot 🌱',
    teacherId: 'teacher-5',
    classId: 'cls-alam-tka',
    date: '2026-07-23',
    description: 'Anak-anak TK-A cabang Alam Arjuna belajar menanam biji kacang hijau. Bilal sangat teliti menuang tanah dengan gayung kecil, sementara teman-temannya antusias menyiram pot masing-masing.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop&q=80'
    ],
    likes: 9,
    taggedChildren: ['child-6']
  }
];

export const MOCK_SCHOOL_EVENTS = [
  {
    id: 'event-1',
    title: 'Manasik Haji Kecil PAUD Terpadu TA 2026/2027 🕋',
    category: 'Kegiatan Keagamaan',
    eventDate: '2026-08-15',
    location: 'Asrama Haji / Halaman Utama Sekolah',
    description: 'Kegiatan tahunan simulasi manasik haji anak untuk mengenalkan rukun islam ke-5 sejak dini. Seluruh murid mengenakan pakaian ihram dan mempraktikkan tawaf, sa\'i, serta melempar jumrah buatan.',
    bannerUrl: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=600&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-2',
    title: 'Outing Class & Field Trip ke Agrowisata Edukasi Kebun Buah 🍓',
    category: 'Eksplorasi Alam',
    eventDate: '2026-09-08',
    location: 'Agrowisata Pasir Mukti',
    description: 'Eksplorasi luar ruangan memperjelas tema tanaman. Murid akan memetik strawberry langsung, memberi makan kelinci, dan belajar menanam bibit sayur.',
    bannerUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19657?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1592417817098-8f3d6eb19657?w=600&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-3',
    title: 'Pentas Seni Cilik & Peringatan Hari Kartini / Busana Adat 🎭',
    category: 'Seni & Budaya',
    eventDate: '2026-04-21',
    location: 'Aula MBOIS',
    description: 'Pertunjukan tari daerah, fashion show baju adat nusantara, dan paduan suara anak untuk memupuk rasa cinta tanah air (P5 Pelajar Pancasila).',
    bannerUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&auto=format&fit=crop&q=80'
    ]
  },
  {
    id: 'event-4',
    branchId: 'branch-alam',
    title: 'Camping Cilik & Piknik Alam di Taman Sekolah ⛺',
    category: 'Eksplorasi Alam',
    eventDate: '2026-09-20',
    location: 'Area Taman Belakang Sekolah Alam Arjuna',
    description: 'Kemah mini di area taman sekolah: memasang tenda bersama, bermain geometri sederhana, memasak roti bakar, dan mengenal alam sekitar.',
    bannerUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop&q=80'
    ]
  }
];

export const MOCK_ACHIEVEMENTS = [
  {
    id: 'ach-1',
    title: 'Juara 1 Lomba Mewarnai Tingkat Kecamatan 🥇',
    category: 'Prestasi Siswa',
    winnerName: 'Nayla Putri Salsabila (TK-A)',
    date: '2026-06-10',
    description: 'Selamat atas keberhasilan ananda Nayla yang meraih Juara I dalam Festival Seni Anak PAUD se-Kecamatan dengan gradasi warna yang sangat rapi dan kreatif!',
    trophyPhoto: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e6?w=400&auto=format&fit=crop&q=80'
  },
  {
    id: 'ach-2',
    title: 'Juara 2 Lomba Tari Tradisional PAUD se-Kabupaten 🥈',
    category: 'Prestasi Kelompok',
    winnerName: 'Tim Tari Cilik MBOIS (TK-B)',
    date: '2026-05-18',
    description: 'Penampilan memukau dari tim tari anak membawakan Tari Zapin Ceria berhasil mengantarkan sekolah meraih piala perak.',
    trophyPhoto: 'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?w=400&auto=format&fit=crop&q=80'
  },
  {
    id: 'ach-3',
    title: 'Akreditasi "A" Unggul dari BAN PAUD & PNF 🏆',
    category: 'Prestasi Sekolah',
    winnerName: 'KB & TK Terpadu MBOIS',
    date: '2026-01-15',
    description: 'Penetapan status Akreditasi A (Sangat Baik) berdasarkan hasil penilaian kelayakan standar sarana, kurikulum, dan kompetensi pendidik.',
    trophyPhoto: 'https://images.unsplash.com/photo-1531545514256-b1400bc00f31?w=400&auto=format&fit=crop&q=80'
  },
  {
    id: 'ach-4',
    branchId: 'branch-alam',
    title: 'Juara 3 Lomba Berkebun Cilik Tingkat Kota 🌱',
    category: 'Prestasi Siswa',
    winnerName: 'Bilal Ramadhan (TK-A Alam Arjuna)',
    date: '2026-06-21',
    description: 'Bilal membawa pulang piala perunggu berkat keberaniannya menceritakan cara merawat tanaman cabai di kebun mini sekolah.',
    trophyPhoto: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e6?w=400&auto=format&fit=crop&q=80'
  }
];

export const MOCK_SCHOOL_GALLERY = [
  { id: 'gal-1', title: 'Ruang Kelas TK-A Bermain Balok & Sentra', category: 'Fasilitas', mediaUrl: 'https://images.unsplash.com/photo-1587691592099-24045742c181?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Sari' },
  { id: 'gal-2', title: 'Halaman Bermain Luar Ruangan & Ayunan', category: 'Fasilitas', mediaUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=80', uploaderName: 'Admin' },
  { id: 'gal-3', title: 'Aktivitas Senam Pagi Bersama Bunda', category: 'KBM', mediaUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Rina' },
  { id: 'gal-4', title: 'Simulasi Pemadam Kebakaran Cilik', category: 'Event', mediaUrl: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Sari' },
  { id: 'gal-5', title: 'Piala Kebanggaan Kejuaraan Anak', category: 'Prestasi', mediaUrl: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e6?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Rina' },
  { id: 'gal-6', branchId: 'branch-alam', title: 'Kebun Edukasi & Area Bermain Alam', category: 'Fasilitas', mediaUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Laila' },
  { id: 'gal-7', branchId: 'branch-alam', title: 'Kegiatan Menyiram Tanaman TK-A Kupu-Kupu', category: 'KBM', mediaUrl: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=600&auto=format&fit=crop&q=80', uploaderName: 'Bunda Laila' }
];

export const MOCK_COMMENTS = [
  {
    id: 'comm-1',
    targetId: 'kbm-1',
    targetType: 'kbm',
    userId: 'parent-1',
    userName: 'Ibu Fatimah',
    userRole: 'parent',
    userPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    text: 'MasyaAllah senangnya melihat Azzam begitu fokus mencampur warna! Di rumah langsung bercerita soal warna hijau baru yang dibuatnya. Terima kasih Bunda Sari! ❤️',
    timestamp: '2026-07-22T14:30:00Z'
  },
  {
    id: 'comm-2',
    targetId: 'kbm-1',
    targetType: 'kbm',
    userId: 'teacher-1',
    userName: 'Bunda Sari',
    userRole: 'teacher',
    userPhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    text: 'Sama-sama Ibu Fatimah! Azzam luar biasa hari ini, koordinasi tangannya juga semakin mantap.',
    timestamp: '2026-07-22T15:10:00Z'
  },
  {
    id: 'comm-3',
    targetId: 'event-1',
    targetType: 'event',
    userId: 'parent-2',
    userName: 'Ibu Dewi',
    userRole: 'parent',
    userPhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    text: 'Semoga kegiatan Manasik Haji nanti berjalan lancar ya. Baju ihramnya dipesan dari sekolah atau beli sendiri Bunda?',
    timestamp: '2026-07-23T09:15:00Z'
  }
];

export const MOCK_CHATS = [
  {
    id: 'chat-1',
    participants: ['parent-1', 'teacher-1'],
    childId: 'child-1',
    childName: 'Azzam Habibi',
    teacherName: 'Bunda Sari',
    parentName: 'Ibu Fatimah',
    lastMessage: 'Bunda, untuk tugas hafalan surah Al-Ikhlas besok apakah ada setoran lewat rekaman audio?',
    lastTime: '2026-07-24T10:15:00Z',
    unreadCount: 1,
    messages: [
      { id: 'm-1', senderId: 'teacher-1', text: 'Assalamu’alaikum Ibu Fatimah, perkembangan Azzam minggu ini di kelas TK-A sangat pesat ya bu.', timestamp: '2026-07-23T16:00:00Z' },
      { id: 'm-2', senderId: 'parent-1', text: 'Wa’alaikumsalam Bunda Sari. Alhamdulillah, terima kasih bimbingannya Bunda.', timestamp: '2026-07-23T16:05:00Z' },
      { id: 'm-3', senderId: 'parent-1', text: 'Bunda, untuk tugas hafalan surah Al-Ikhlas besok apakah ada setoran lewat rekaman audio?', timestamp: '2026-07-24T10:15:00Z' }
    ]
  },
  {
    id: 'chat-2',
    participants: ['parent-3', 'teacher-2'],
    childId: 'child-3',
    childName: 'Rafif Alfarizi',
    teacherName: 'Bunda Rina',
    parentName: 'Ibu Ratna',
    lastMessage: 'Siap Bunda Rina, nanti sore Rafif saya dampingi membaca buku cerita di rumah.',
    lastTime: '2026-07-23T18:20:00Z',
    unreadCount: 0,
    messages: [
      { id: 'm-4', senderId: 'teacher-2', text: 'Halo Ibu Ratna, hari ini Rafif meminjam buku cerita dari perpustakaan kecil kelas ya.', timestamp: '2026-07-23T17:40:00Z' },
      { id: 'm-5', senderId: 'parent-3', text: 'Siap Bunda Rina, nanti sore Rafif saya dampingi membaca buku cerita di rumah.', timestamp: '2026-07-23T18:20:00Z' }
    ]
  },
  {
    id: 'chat-3',
    branchId: 'branch-alam',
    participants: ['parent-5', 'teacher-5'],
    childId: 'child-6',
    childName: 'Bilal Ramadhan',
    teacherName: 'Bunda Laila',
    parentName: 'Ibu Mega',
    lastMessage: 'InsyaAllah Bunda, nanti Bilal ceritakan perkembangan kacang hijau di rumah ya.',
    lastTime: '2026-07-24T09:05:00Z',
    unreadCount: 1,
    messages: [
      { id: 'm-6', senderId: 'teacher-5', text: 'Assalamu\u2019alaikum Ibu Mega, hari ini Bilal sangat teliti menanam biji kacang hijau di kelas.', timestamp: '2026-07-24T08:55:00Z' },
      { id: 'm-7', senderId: 'parent-5', text: 'Wa\u2019alaikumsalam Bunda Laila. Terima kasih informasinya Bunda.', timestamp: '2026-07-24T09:00:00Z' },
      { id: 'm-8', senderId: 'teacher-5', text: 'InsyaAllah Bunda, nanti Bilal ceritakan perkembangan kacang hijau di rumah ya.', timestamp: '2026-07-24T09:05:00Z' }
    ]
  }
];

export const MOCK_EVALUATIONS = [
  {
    id: 'eval-1',
    childId: 'child-1',
    teacherId: 'teacher-1',
    date: '2026-07-22',
    type: 'Evaluasi Mingguan PAUD',
    domainScores: {
      agamaMoral: 'BSB', // Berkembang Sangat Baik
      jatiDiri: 'BSH',  // Berkembang Sesuai Harapan
      literasiSteam: 'BSB',
      fisikMotorik: 'BSH',
      sosialEmosional: 'BSH'
    },
    anecdotalNotes: 'Azzam mampu menolong temannya saat krayon terjatuh tanpa diminta. Menunjukkan rasa empati yang baik.',
    artworkNotes: 'Menyelesaikan puzzle 16 keping dalam waktu kurang dari 3 menit dengan penuh percaya diri.',
    recommendation: 'Lanjutkan pembiasaan membaca cerita bergambar sebelum tidur untuk memperkaya kosa kata.'
  },
  {
    id: 'eval-2',
    childId: 'child-2',
    teacherId: 'teacher-1',
    date: '2026-07-22',
    type: 'Evaluasi Mingguan PAUD',
    domainScores: {
      agamaMoral: 'BSH',
      jatiDiri: 'BSB',
      literasiSteam: 'BSB',
      fisikMotorik: 'BSB',
      sosialEmosional: 'BSH'
    },
    anecdotalNotes: 'Nayla tampil percaya diri memimpin senam pagi di depan teman-temannya.',
    artworkNotes: 'Gradasi warna pada lukisan kupu-kupu sangat menarik dan rapi.',
    recommendation: 'Diberikan ruang kreativitas gerak dan lagu di rumah.'
  },
  {
    id: 'eval-3',
    childId: 'child-6',
    teacherId: 'teacher-5',
    date: '2026-07-23',
    type: 'Evaluasi Mingguan PAUD',
    domainScores: {
      agamaMoral: 'BSB',
      jatiDiri: 'BSB',
      literasiSteam: 'BSH',
      fisikMotorik: 'BSH',
      sosialEmosional: 'BSB'
    },
    anecdotalNotes: 'Bilal sabar menunggu giliran menyiram tanaman dan mengingatkan temannya untuk membaca doa.',
    artworkNotes: 'Mewarnai gambar pot dengan gradasi hijau yang rapi.',
    recommendation: 'Diberikan tugas merawat satu tanaman di rumah bersama orang tua.'
  }
];

export const MOCK_SEMESTER_REPORTS = [
  {
    id: 'rep-1',
    childId: 'child-1',
    academicYear: '2025/2026',
    semester: 'Semester Ganjil',
    evaluationsSummary: {
      agamaMoral: { grade: 'BSB', description: 'Terbiasa mengawali kegiatan dengan berdoa, hafal 5 surah pendek (Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas, Al-Kautsar), serta mampu mempraktikkan gerakan wudhu.' },
      jatiDiri: { grade: 'BSH', description: 'Mampu mengurus kebutuhan diri sendiri seperti memakai sepatu mandiri, mencuci tangan sebelum makan, serta mengekspresikan emosi dengan wajar.' },
      literasiSteam: { grade: 'BSB', description: 'Sangat tertarik dengan eksperimen sederhana, mampu membilang 1-20, mengenal huruf awal benda, serta mahir memadukan warna.' },
      fisikMotorik: { grade: 'BSH', description: 'Motorik kasar berkembang baik (melompat, menangkap bola). Motorik halus semakin lentur saat memegang pensil dan menggunting.' }
    },
    teacherNotes: 'Azzam anak yang cerdas, santun, dan penuh rasa ingin tahu. Pertahankan semangat belajarnya ya nak!',
    attendanceSummary: { hadir: 88, sakit: 2, izin: 1, alpa: 0 },
    heightWeight: 'Tinggi: 104 cm | Berat: 16.5 kg'
  },
  {
    id: 'rep-2',
    childId: 'child-6',
    academicYear: '2025/2026',
    semester: 'Semester Ganjil',
    evaluationsSummary: {
      agamaMoral: { grade: 'BSB', description: 'Rajin berdoa sebelum kegiatan dan hafal surah pendek.' },
      jatiDiri: { grade: 'BSB', description: 'Mandiri menyiram tanaman dan merapikan alat berkebun.' },
      literasiSteam: { grade: 'BSH', description: 'Mampu membilang 1-15 dan mengenal huruf awal nama benda di kebun.' },
      fisikMotorik: { grade: 'BSH', description: 'Motorik kasar berkembang baik saat kegiatan luar ruangan.' }
    },
    teacherNotes: 'Bilal anak yang sabar dan penyayang. Pertahankan semangat belajarnya ya nak!',
    attendanceSummary: { hadir: 90, sakit: 1, izin: 0, alpa: 0 },
    heightWeight: 'Tinggi: 102 cm | Berat: 15.8 kg'
  }
];

export const MOCK_ATTENDANCES = [
  { id: 'att-1', childId: 'child-1', date: '2026-07-24', status: 'Hadir', notes: 'Datang tepat waktu pukul 07.30 WIB dengan ceria' },
  { id: 'att-2', childId: 'child-2', date: '2026-07-24', status: 'Hadir', notes: 'Hadir diantarkan Ibu' },
  { id: 'att-3', childId: 'child-3', date: '2026-07-24', status: 'Izin', notes: 'Acara keluarga (Surat izin diajukan via WhatsApp)' },
  { id: 'att-4', childId: 'child-4', date: '2026-07-24', status: 'Hadir', notes: 'Hadir sehat' },
  { id: 'att-5', childId: 'child-5', date: '2026-07-24', status: 'Sakit', notes: 'Demam ringan' },
  { id: 'att-6', childId: 'child-6', date: '2026-07-24', status: 'Hadir', notes: 'Hadir ceria membawa bibit kacang hijau sendiri' },
  { id: 'att-7', childId: 'child-7', date: '2026-07-24', status: 'Hadir', notes: 'Hadir sehat' }
];

export const MOCK_DAILY_SCHEDULES = [
  { time: '07.30 - 08.00', activity: 'Sapa Pagi, Zikir Bersama & Senam Ceria', location: 'Halaman Sekolah' },
  { time: '08.00 - 08.30', activity: 'Praktek Sholat Dhuha & Murajaah Hafalan Surah', location: 'Musholla / Kelas' },
  { time: '08.30 - 09.30', activity: 'Kegiatan Inti Pembelajaran & Sentra (Eksplorasi/STEAM)', location: 'Ruang Kelas' },
  { time: '09.30 - 10.00', activity: 'Istirahat, Sikat Gigi & Snack Sehat Bersama', location: 'Area Makan' },
  { time: '10.00 - 10.45', activity: 'Bermain Bebas Terarah (Motorik Kasar Outdoor)', location: 'Playground' },
  { time: '10.45 - 11.00', activity: 'Refleksi Harian, Doa Pulang & Penjemputan', location: 'Ruang Utama' }
];

export const MOCK_SNACK_MENUS = [
  { day: 'Senin', menu: 'Bubur Kacang Hijau Organik + Buah Pisang', note: 'Kaya akan protein & serat' },
  { day: 'Selasa', menu: 'Pudding Susu Buah Naga + Biskuit Gandum', note: 'Vitamin C & Kalsium' },
  { day: 'Rabu', menu: 'Nasi Tim Ayam Sayur + Jus Jeruk Peras', note: 'Gizi seimbang' },
  { day: 'Kamis', menu: 'Perkedel Kentang Ayam + Buah Apulkat Potong', note: 'Lemak sehat anak' },
  { day: 'Jumat', menu: 'Roti Bakar Keju Meleter + Susu UHT Warm', note: 'Energi akhir pekan' }
];

// ─── LAPORAN HARIAN PER SISWA ───
// Diinput wali kelas setiap hari (mood, makan, tidur siang, toilet, kegiatan, catatan).
// Tampil di dashboard orang tua anak masing-masing — inti fitur "Perjalanan Belajar Ananda".
export const MOCK_DAILY_REPORTS = [
  {
    id: 'dr-1',
    childId: 'child-1',
    teacherId: 'teacher-1',
    date: '2026-07-24',
    mood: 'Senang',
    mealNotes: 'Makan snack & makan siang habis, lahap sekali.',
    sleepNotes: 'Tidak tidur siang, memilih bermain balok.',
    toiletNotes: 'Toilet mandiri, cuci tangan sendiri.',
    activities: 'Sentra balok & eksperimen pencampuran warna.',
    teacherNotes: 'Azzam ceria sepanjang hari dan sangat antusias saat eksperimen sains warna. Pertahankan semangatnya ya!',
    photoUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'dr-2',
    childId: 'child-2',
    teacherId: 'teacher-1',
    date: '2026-07-24',
    mood: 'Senang',
    mealNotes: 'Makan snack habis, makan siang setengah porsi.',
    sleepNotes: 'Tidur siang sekitar 40 menit.',
    toiletNotes: 'Toilet mandiri.',
    activities: 'Senam pagi & latihan menari tema kupu-kupu.',
    teacherNotes: 'Nayla memimpin senam pagi dengan percaya diri hari ini. Luar biasa!',
    photoUrl: null
  },
  {
    id: 'dr-3',
    branchId: 'branch-alam',
    childId: 'child-6',
    teacherId: 'teacher-5',
    date: '2026-07-24',
    mood: 'Senang',
    mealNotes: 'Makan siang habis, tambah nasi satu kali.',
    sleepNotes: 'Tidak tidur siang.',
    toiletNotes: 'Toilet mandiri.',
    activities: 'Berkebun mini: menanam biji kacang hijau di pot.',
    teacherNotes: 'Bilal sangat teliti menuang tanah dan rutin menyiram potnya. Anak bertanggung jawab sekali!',
    photoUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'dr-4',
    branchId: 'branch-alam',
    childId: 'child-7',
    teacherId: 'teacher-6',
    date: '2026-07-23',
    mood: 'Biasa',
    mealNotes: 'Makan snack habis, makan siang setengah porsi.',
    sleepNotes: 'Tidur siang sekitar 1 jam.',
    toiletNotes: 'Sudah bisa bilang mau toilet, sedikit ditemani.',
    activities: 'Bermain pasir & balon sabun di halaman.',
    teacherNotes: 'Zahwa mulai berani bermain bersama teman-temannya. Semangat ya, Sayang!',
    photoUrl: null
  }
];

// ─── DOKUMENTASI KEGIATAN (BUKU KENANGAN ANAK) ───
// Foto/caption kegiatan yang men-tag anak tertentu → tampil di "Buku Kenangan Ananda"
// di dashboard orang tua, sekaligus arsip dokumentasi per kelas untuk guru.
export const MOCK_DOCUMENTATION = [
  {
    id: 'doc-1',
    childIds: ['child-1', 'child-2'],
    classId: 'cls-ip-tka',
    teacherId: 'teacher-1',
    category: 'KBM',
    date: '2026-07-22',
    caption: 'Azzam & Nayla bereksperimen mencampur warna kuning + biru menjadi hijau. Seru sekali!',
    mediaUrl: 'https://images.unsplash.com/photo-1587691592099-24045742c181?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'doc-2',
    childIds: ['child-1'],
    classId: 'cls-ip-tka',
    teacherId: 'teacher-1',
    category: 'Prestasi',
    date: '2026-07-18',
    caption: 'Azzam berhasil menyusun puzzle 16 keping secara mandiri dalam waktu singkat. Hebat!',
    mediaUrl: 'https://images.unsplash.com/photo-1569517282132-25d22f4573e6?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'doc-3',
    childIds: ['child-3', 'child-4'],
    classId: 'cls-ip-tkb',
    teacherId: 'teacher-2',
    category: 'KBM',
    date: '2026-07-20',
    caption: 'Karya kolase bentuk masjid dari biji-bijian organik karya Rafif & Salma.',
    mediaUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'doc-4',
    branchId: 'branch-alam',
    childIds: ['child-6'],
    classId: 'cls-alam-tka',
    teacherId: 'teacher-5',
    category: 'KBM',
    date: '2026-07-23',
    caption: 'Bilal teliti menanam biji kacang hijau di pot mini kebun sekolah.',
    mediaUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'doc-5',
    branchId: 'branch-alam',
    childIds: ['child-7', 'child-8'],
    classId: 'cls-alam-kbceria',
    teacherId: 'teacher-6',
    category: 'Peristiwa',
    date: '2026-07-21',
    caption: 'Zahwa & Fathan bermain pasir sambil belajar mengenal bentuk.',
    mediaUrl: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'doc-6',
    childIds: ['child-9'],
    classId: 'cls-ip-kbmandiri',
    teacherId: 'teacher-7',
    category: 'KBM',
    date: '2026-07-23',
    caption: 'Hafiz berlatih makan sendiri dengan sendok. Kemandirian bertambah hari ini!',
    mediaUrl: 'https://images.unsplash.com/photo-1602052577122-f73b9710adba?w=600&auto=format&fit=crop&q=80'
  }
];

// ─── RESPON & MOTIVASI ORANG TUA ───
// Balasan orang tua terhadap evaluasi berkala / laporan harian, dibaca oleh wali kelas.
export const MOCK_PARENT_RESPONSES = [
  {
    id: 'pr-1',
    targetType: 'evaluation',
    targetId: 'eval-1',
    childId: 'child-1',
    parentId: 'parent-1',
    parentName: 'Ibu Fatimah',
    text: 'Terima kasih Bunda Sari! InsyaAllah di rumah kami lanjutkan pembiasaan membaca cerita bergambar sebelum tidur.',
    timestamp: '2026-07-23T20:10:00Z',
    seenByTeacher: false
  },
  {
    id: 'pr-2',
    branchId: 'branch-alam',
    targetType: 'daily_report',
    targetId: 'dr-3',
    childId: 'child-6',
    parentId: 'parent-5',
    parentName: 'Ibu Mega',
    text: 'Alhamdulillah, Bilal juga bercerita seru tentang kacang hijau di rumah. Terima kasih laporannya, Bunda Laila!',
    timestamp: '2026-07-24T19:30:00Z',
    seenByTeacher: true
  }
];
// ─── BROADCAST PENGUMUMAN & KEGIATAN (dari Admin) ───
// targetBranchId: 'all' = terkirim ke SEMUA cabang, atau id cabang tertentu
// (mis. 'branch-alam') agar hanya tampil di dashboard cabang tersebut.
export const MOCK_BROADCASTS = [
  {
    id: 'bc-1',
    title: 'Parenting Class: "Menemani Ananda Belajar di Rumah"',
    message: 'Diundang seluruh orang tua/wali menghadiri parenting class bersama narasumber Bunda Ratna, M.Psi pada Sabtu, 5 September 2026 pukul 09.00 WIB di Aula Islam Plus Arjuna. Mohon hadir tepat waktu, terima kasih.',
    category: 'Kegiatan',
    targetBranchId: 'all',
    createdAt: '2026-08-28T02:00:00.000Z',
    createdBy: 'Administrator Sekolah'
  },
  {
    id: 'bc-2',
    title: 'Outbound & Gardening Alam Arjuna',
    message: 'Kegiatan outbound dan gardening untuk seluruh siswa KB-TK Alam Arjuna akan dilaksanakan Kamis, 3 September 2026. Ananda dimohon memakai seragam olahraga, topi, dan membawa botol minum sendiri.',
    category: 'Kegiatan',
    targetBranchId: 'branch-alam',
    createdAt: '2026-08-27T02:00:00.000Z',
    createdBy: 'Administrator Sekolah'
  },
  {
    id: 'bc-3',
    title: 'Pengingat Pembayaran SPP Semester Ganjil',
    message: 'Pembayaran SPP semester ganjil TA 2026/2027 mohon diselesaikan paling lambat tanggal 10 setiap bulannya. Pembayaran dapat dilakukan di kantor cabang masing-masing.',
    category: 'Pengumuman',
    targetBranchId: 'all',
    createdAt: '2026-08-26T02:00:00.000Z',
    createdBy: 'Administrator Sekolah'
  }
];

// ─── DOKUMEN KURIKULUM KEPALA SEKOLAH (Prota / ATP-CP / KSP) ───
// Satu baris = satu dokumen. Dibedakan oleh `docType`:
//   'prota'  -> Program Tahunan
//   'atp-cp' -> Alur Tujuan Pembelajaran & Capaian Pembelajaran
//   'ksp'    -> Kurikulum Satuan Pendidikan
// Dokumen dibuat di Word/PDF lalu diunggah lewat tombol "📤 Upload Prota /
// Upload ATP-CP / Upload KSP" di dashboard Kepala Sekolah, lalu dibagikan
// ke guru cabangnya (lihat src/utils/docTypes.js).
export const MOCK_ANNUAL_PROGRAMS = [
  {
    id: 'doc-prota-1',
    branchId: 'branch-ip',
    docType: 'prota',
    title: 'Program Tahunan (Prota) KB-TK TA 2026/2027',
    academicYear: 'TA 2026/2027',
    description: 'Kalender tema & sub-tema tahunan Semester 1 dan Semester 2 untuk jenjang KB, TK-A, dan TK-B.',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: '1-Prota-KBTK-TA-2026-2027.pdf',
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepala Sekolah)',
    createdAt: '2026-08-01T02:00:00.000Z'
  },
  {
    id: 'doc-cpatp-1',
    branchId: 'branch-ip',
    docType: 'cp-atp',
    title: 'CP-ATP Kurikulum Merdeka PAUD (Fase Fondasi)',
    academicYear: 'TA 2026/2027',
    description: 'Capaian Pembelajaran 3 Elemen (Nilai Agama & Budi Pekerti, Jati Diri, Literasi & STEAM) beserta Alur Tujuan Pembelajaran.',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: '2-CP-ATP-Fase-Fondasi-PAUD.pdf',
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepala Sekolah)',
    createdAt: '2026-08-02T02:00:00.000Z'
  },
  {
    id: 'doc-kktp-1',
    branchId: 'branch-ip',
    docType: 'kktp',
    title: 'Pedoman Rubrik KKTP Perkembangan Anak',
    academicYear: 'TA 2026/2027',
    description: 'Standar Kriteria Ketercapaian Tujuan Pembelajaran (Belum Muncul, Mulai Berkembang, Sesuai Harapan, Sangat Baik).',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: '3-Pedoman-KKTP-PAUD.pdf',
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepala Sekolah)',
    createdAt: '2026-08-03T02:00:00.000Z'
  },
  {
    id: 'doc-indikator-1',
    branchId: 'branch-ip',
    docType: 'indikator',
    title: 'Bank Indikator Perilaku Teramati KB, TK-A & TK-B',
    academicYear: 'TA 2026/2027',
    description: 'Butir indikator operasional harian yang siap dipakai guru pada RPM dan instrumen ceklis asesmen.',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: '4-Bank-Indikator-PAUD.pdf',
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepala Sekolah)',
    createdAt: '2026-08-04T02:00:00.000Z'
  }
];

// ─── KALENDER TAHUN AJARAN (agenda sekolah per cabang) ───
// Menjadi panduan guru saat menyusun jadwal harian 1 minggu/1 bulan ke depan.
// Tipe: 'Kegiatan' | 'Penilaian' | 'Libur' | 'Lainnya' — bisa diedit guru dari dashboard.
export const MOCK_ACADEMIC_CALENDAR = [
  { id: 'cal-1',  branchId: 'branch-ip', title: 'MPLS — Hari Pertama Masuk', type: 'Kegiatan', startDate: '2026-07-13', endDate: null, notes: 'Penyambutan murid baru, perkenalan kelas.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-2',  branchId: 'branch-ip', title: 'Peringatan Kemerdekaan RI ke-81', type: 'Kegiatan', startDate: '2026-08-17', endDate: null, notes: 'Lomba antar kelas, seragam bebas atribut merah-putih.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-3',  branchId: 'branch-ip', title: 'Parenting Class: Menemani Ananda Belajar', type: 'Kegiatan', startDate: '2026-09-05', endDate: null, notes: 'Aula Islam Plus Arjuna, 09.00 WIB.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-4',  branchId: 'branch-ip', title: 'Penilaian Tengah Semester (PTS) 1', type: 'Penilaian', startDate: '2026-09-28', endDate: '2026-10-02', notes: 'Observasi & unjuk kerja per tema.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-4b', branchId: 'branch-alam', title: 'Outbound & Gardening Alam Arjuna', type: 'Kegiatan', startDate: '2026-09-03', endDate: null, notes: 'Seragam olahraga, topi, botol minum sendiri.', createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-5',  branchId: 'branch-alam', title: 'Penilaian Tengah Semester (PTS) 1', type: 'Penilaian', startDate: '2026-09-28', endDate: '2026-10-02', notes: 'Observasi & unjuk kerja per tema.', createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-6',  branchId: 'branch-alam', title: 'Maulid Nabi Muhammad SAW', type: 'Libur', startDate: '2026-08-26', endDate: null, notes: null, createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-6b', branchId: 'branch-ip', title: 'Peringatan Maulid Nabi Muhammad SAW', type: 'Kegiatan', startDate: '2026-08-26', endDate: null, notes: 'Pesantren kilat & tausiyah keluarga.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-7',  branchId: 'branch-ip', title: 'Penilaian Akhir Semester (PAS) 1', type: 'Penilaian', startDate: '2026-12-14', endDate: '2026-12-19', notes: null, createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-7b', branchId: 'branch-alam', title: 'Penilaian Akhir Semester (PAS) 1', type: 'Penilaian', startDate: '2026-12-14', endDate: '2026-12-19', notes: null, createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-8',  branchId: 'branch-ip', title: 'Libur Semester 1', type: 'Libur', startDate: '2026-12-21', endDate: '2027-01-01', notes: 'Pembagian rapor semester 1 pada tanggal terakhir masuk.', createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-8b', branchId: 'branch-alam', title: 'Libur Semester 1', type: 'Libur', startDate: '2026-12-21', endDate: '2027-01-01', notes: 'Pembagian rapor semester 1 pada tanggal terakhir masuk.', createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-9',  branchId: 'branch-ip', title: 'Awal Semester 2', type: 'Kegiatan', startDate: '2027-01-04', endDate: null, notes: null, createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-9b', branchId: 'branch-alam', title: 'Awal Semester 2', type: 'Kegiatan', startDate: '2027-01-04', endDate: null, notes: null, createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-10', branchId: 'branch-ip', title: 'Penilaian Akhir Tahun (PAT)', type: 'Penilaian', startDate: '2027-06-07', endDate: '2027-06-11', notes: null, createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-10b', branchId: 'branch-alam', title: 'Penilaian Akhir Tahun (PAT)', type: 'Penilaian', startDate: '2027-06-07', endDate: '2027-06-11', notes: null, createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-11', branchId: 'branch-ip', title: 'Wisuda & Pelepasan Murid TK-B', type: 'Kegiatan', startDate: '2027-06-19', endDate: null, notes: null, createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-11b', branchId: 'branch-alam', title: 'Wisuda & Pelepasan Murid TK-B', type: 'Kegiatan', startDate: '2027-06-19', endDate: null, notes: null, createdAt: '2026-08-01T03:00:00.000Z' },
  { id: 'cal-12', branchId: 'branch-ip', title: 'Libur Akhir Tahun Ajaran', type: 'Libur', startDate: '2027-06-21', endDate: '2027-07-16', notes: null, createdAt: '2026-08-01T02:00:00.000Z' },
  { id: 'cal-12b', branchId: 'branch-alam', title: 'Libur Akhir Tahun Ajaran', type: 'Libur', startDate: '2027-06-21', endDate: '2027-07-16', notes: null, createdAt: '2026-08-01T03:00:00.000Z' }
];
// ─── SHARING KEPALA SEKOLAH (role: principal) ───
// Kepala Sekolah membagikan 3 jenis konten ke guru cabangnya:
// 1) Prota / Program Tahunan (annualPrograms)
// 2) Rencana Adaptasi Kurikulum (curriculumAdaptations)
// 3) Checklist / Pipeline tugas guru (principalTasks)
// Konvensi target: `targetTeacherIds === null` (atau array kosong) → SEMUA guru
// di cabang tsb; berisi array id guru (mis. ['teacher-2']) → hanya guru tertentu.
// Semua item memakai `branchId` agar ter-isolasi per cabang.

export const MOCK_CURRICULUM_ADAPTATIONS = [
  {
    id: 'adapt-1',
    branchId: 'branch-ip',
    title: 'Adaptasi Kurikulum Tema "Air" — STEAM Outdoor',
    description: 'Mulai Semester 1 bulan September, sentra sains tema "Air" dipindah ke outdoor (playground). Setiap kelas menyiapkan 1 eksperimen sederhana berbasis air dan mendokumentasikannya di KBM mingguan.',
    targetTeacherIds: null, // semua guru Islam Plus Arjuna
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepsek Islam Plus)',
    createdAt: '2026-08-20T02:00:00.000Z'
  },
  {
    id: 'adapt-2',
    branchId: 'branch-ip',
    title: 'Penguatan Literasi Al-Qur\'an untuk TK-B',
    description: 'TK-B fokus menambah sesi murajaah 15 menit tiap hari Selasa & Kamis. Mohon wali kelas TK-B menyesuaikan jadwal KBM dan melaporkan progres hafalan tiap pekan.',
    targetTeacherIds: ['teacher-2'], // hanya wali TK-B Islam Plus
    createdBy: 'H. Ahmad Fauzi, S.Pd (Kepsek Islam Plus)',
    createdAt: '2026-08-25T02:00:00.000Z'
  },
  {
    id: 'adapt-alam-1',
    branchId: 'branch-alam',
    title: 'Adaptasi: Sentra Berkebun Menjadi Kegiatan Inti Harian',
    description: 'Sesuai karakter Alam Arjuna, sentra berkebun naik status menjadi kegiatan inti harian. Rincian alokasi waktu dan rubrik pengamatan menyusul di dokumen terlampir.',
    targetTeacherIds: null, // semua guru Alam Arjuna
    createdBy: 'Ibu Ratna Dewi, M.Pd (Kepsek Alam Arjuna)',
    createdAt: '2026-08-22T03:00:00.000Z'
  }
];

// Checklist / pipeline pekerjaan guru. `status`: 'belum' | 'proses' | 'selesai'.
// Guru mengubah status dari dashboardnya; Kepala Sekolah memantau progresnya.
export const MOCK_PRINCIPAL_TASKS = [
  {
    id: 'task-1',
    branchId: 'branch-ip',
    teacherId: 'teacher-1', // Bunda Sari (wali TK-A)
    title: 'Susun kisi-kisi Penilaian Tengah Semester 1',
    description: 'Kisi-kisi PTS 1 untuk TK-A, mencakup 5 aspek perkembangan. Kirim draft ke kepsek sebelum tanggal 30.',
    category: 'Penilaian',
    dueDate: '2026-09-05',
    status: 'proses',
    createdAt: '2026-08-24T02:00:00.000Z',
    updatedAt: '2026-08-28T02:00:00.000Z'
  },
  {
    id: 'task-2',
    branchId: 'branch-ip',
    teacherId: null, // semua guru Islam Plus Arjuna
    title: 'Lengkapi dokumentasi foto kegiatan tema bulan Agustus',
    description: 'Minimal 5 foto per kelas, unggah via menu Dokumentasi/KBM sebelum akhir bulan.',
    category: 'Dokumentasi',
    dueDate: '2026-08-31',
    status: 'belum',
    createdAt: '2026-08-24T02:30:00.000Z',
    updatedAt: '2026-08-24T02:30:00.000Z'
  },
  {
    id: 'task-3',
    branchId: 'branch-ip',
    teacherId: 'teacher-2', // Bunda Rina (wali TK-B)
    title: 'Siapkan bahan murajaan hafalan surah bulan September',
    description: 'Daftar surah + teknik evaluasi mingguan sesuai arahan adaptasi kurikulum literasi Al-Qur\'an.',
    category: 'Pembelajaran',
    dueDate: '2026-09-01',
    status: 'selesai',
    createdAt: '2026-08-25T02:00:00.000Z',
    updatedAt: '2026-08-29T02:00:00.000Z'
  },
  {
    id: 'task-alam-1',
    branchId: 'branch-alam',
    teacherId: null, // semua guru Alam Arjuna
    title: 'Briefing persiapan Outbound & Gardening 3 September',
    description: 'Cek kelayakan alat kebun, siapkan seri kebun mini per kelompok, dan koordinasi dengan pengurus RLSA.',
    category: 'Kegiatan',
    dueDate: '2026-09-02',
    status: 'proses',
    createdAt: '2026-08-26T03:00:00.000Z',
    updatedAt: '2026-08-27T03:00:00.000Z'
  }
];

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 1: PERENCANAAN PEMBELAJARAN
// Bank Data CP & TP — Kurikulum Merdeka PAUD (Fase Fondasi), 3 elemen.
// Merupakan SEED awal: guru/admin dapat menambah, mengubah, menghapus lewat
// menu Perencanaan (tersinkron ke Supabase: tabel kbtk_cp_elements).
// ═══════════════════════════════════════════════════════════════════════════

export const MOCK_CP_ELEMENTS = [
  {
    id: 'cp-nabp',
    code: 'NABP',
    element: 'Nilai Agama dan Budi Pekerti',
    color: '#7B2FBE',
    cp: 'Anak percaya kepada Tuhan Yang Maha Esa; mulai mengenal dan mempraktikkan ajaran pokok sesuai agama & kepercayaannya; berpartisipasi menjaga kebersihan, kesehatan, dan keselamatan diri sebagai rasa syukur; serta menghargai alam dan sesama sebagai ciptaan Tuhan.',
    tps: [
      { id: 'tp-nabp-1', text: 'Mengucapkan doa harian dan menyebut sifat-sifat Allah melalui lagu/kegiatan bermakna.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-nabp-2', text: 'Menunjukkan rasa syukur dengan merawat tanaman & merapikan mainan setelah digunakan.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-nabp-3', text: 'Mempraktikkan gerakan ibadah sederhana (wudhu/doa) dengan bimbingan dan antusias.', ageGroup: 'TK-A', semester: 1 },
      { id: 'tp-nabp-4', text: 'Berbagi makanan atau mainan dengan teman sebagai wujud akhlak mulia.', ageGroup: 'TK-A', semester: 1 },
      { id: 'tp-nabp-5', text: 'Menjaga kebersihan diri (cuci tangan, buang sampah) secara mandiri.', ageGroup: 'TK-B', semester: 1 },
      { id: 'tp-nabp-6', text: 'Menghargai perbedaan agama & kebiasaan teman dengan sikap sopan dan ramah.', ageGroup: 'TK-B', semester: 2 },
    ],
  },
  {
    id: 'cp-jd',
    code: 'JD',
    element: 'Jati Diri',
    color: '#0ea5e9',
    cp: 'Anak mengenali, mengekspresikan, dan mengelola emosi serta membangun hubungan sosial yang sehat; percaya diri terhadap identitas dan budayanya; serta mampu mengendalikan motorik kasar dan halus dengan koordinasi yang baik.',
    tps: [
      { id: 'tp-jd-1', text: 'Mengenali identitas diri (nama, jenis kelamin, anggota keluarga) dengan percaya diri.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-jd-2', text: 'Mengelola emosi sederhana: menunggu giliran, meminta izin, dan berbagi saat bermain.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-jd-3', text: 'Melakukan gerak lokomotor (berlari, melompat, memanjat) dengan koordinasi yang baik.', ageGroup: 'TK-A', semester: 1 },
      { id: 'tp-jd-4', text: 'Bekerja sama menyelesaikan tugas kelompok (menata balok, merapikan kelas).', ageGroup: 'TK-A', semester: 1 },
      { id: 'tp-jd-5', text: 'Menunjukkan kemandirian dalam kegiatan makan, mandi, dan berpakaian.', ageGroup: 'TK-B', semester: 1 },
      { id: 'tp-jd-6', text: 'Menyelesaikan tantangan motorik halus: menggunting pola, meronce, menjahit sederhana.', ageGroup: 'TK-B', semester: 2 },
    ],
  },
  {
    id: 'cp-ls',
    code: 'LS',
    element: 'Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni (STEAM)',
    color: '#10b981',
    cp: 'Anak menyimak dan menyampaikan gagasan secara lisan/tulisan sederhana; mengenal konsep matematika dasar melalui pengalaman nyata; menunjukkan rasa ingin tahu melalui eksplorasi sains & teknologi sederhana; serta mengekspresikan diri melalui karya seni kreatif.',
    tps: [
      { id: 'tp-ls-1', text: 'Menyimak cerita dan menjawab pertanyaan sederhana tentang isi cerita.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-ls-2', text: 'Mengenal lambang huruf & angka 1–10 melalui permainan sehari-hari.', ageGroup: 'KB', semester: 1 },
      { id: 'tp-ls-3', text: 'Menyusun huruf nama sendiri dan menuliskan angka 1–20 dengan bimbingan.', ageGroup: 'TK-A', semester: 1 },
      { id: 'tp-ls-4', text: 'Melakukan percobaan sains sederhana (mencampur warna, terapung-tenggelam) lalu menyimpulkan.', ageGroup: 'TK-A', semester: 2 },
      { id: 'tp-ls-5', text: 'Membuat karya kreatif dari bahan alam/loose parts dan menceritakan hasilnya.', ageGroup: 'TK-B', semester: 1 },
      { id: 'tp-ls-6', text: 'Mengurutkan pola, membandingkan ukuran, dan menyelesaikan masalah numerasi sederhana.', ageGroup: 'TK-B', semester: 2 },
    ],
  },
];

export const MOCK_P5_DIMENSI = [
  'Beriman, Bertakwa kepada Tuhan YME, dan Berakhlak Mulia',
  'Berkebinekaan Global',
  'Bergotong Royong',
  'Mandiri',
  'Bernalar Kritis',
  'Kreatif',
];

// Tema P5 berbasis kearifan lokal Malang / Jawa Timur — seed awal (bisa diedit).
// Tersinkron ke Supabase: tabel kbtk_p5_themes.
export const MOCK_P5_THEMES = [
  { id: 'p5-ciprat', title: 'Membatik Ciprat Kampung Warna', locus: 'Kampung Warna Jodipan, Malang', description: 'Anak membuat batik ciprat dengan pewarna aman dan mengenal seni kampung tematik.', dimensi: ['Kreatif', 'Bergotong Royong', 'Berkebinekaan Global'], color: '#EE43A6' },
  { id: 'p5-topeng', title: 'Topeng Malangan & Karawitan', locus: 'Kampung Budaya Polowijen / Tumpang', description: 'Mengenal tokoh Topeng Malangan (Panji, Bapang, Klono), mewarnai topeng, dan menari sederhana diiringi karawitan.', dimensi: ['Berkebinekaan Global', 'Kreatif'], color: '#7B2FBE' },
  { id: 'p5-outbound', title: 'Outbound Alam & Gardening', locus: 'Kebun sekolah / RTH Kota Malang', description: 'Outbound lempar bola, jelajah alam, serta menanam & merawat kebun mini sekolah.', dimensi: ['Mandiri', 'Bergotong Royong'], color: '#10b981' },
  { id: 'p5-kuliner', title: 'Apotek Hidup & Jajanan Sehat Malang', locus: 'Dapur sekolah / pasar tradisional', description: 'Mengenal jajanan khas Malang, mengolah apotek hidup menjadi menu sehat, dan belajar jual-beli sederhana.', dimensi: ['Mandiri', 'Bernalar Kritis', 'Bergotong Royong'], color: '#f59e0b' },
  { id: 'p5-permainan', title: 'Permainan Tradisional Jawa', locus: 'Halaman sekolah', description: 'Dakon, engklek, gobak sodor, dan cublak-cublak suweng sebagai sarana sosial & motorik.', dimensi: ['Bergotong Royong', 'Mandiri'], color: '#0ea5e9' },
  { id: 'p5-pasar', title: 'Pasar Mini & Literasi Keuangan', locus: 'Sekolah', description: 'Anak membuat “pasar mini” sehat, mengenal nominal uang, dan belajar menabung.', dimensi: ['Mandiri', 'Bernalar Kritis'], color: '#ec4899' },
];

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 2: ASESMEN HARIAN & e-RAPOR · MODUL 3: SUPERVISI/PKG · MODUL 4: EKSPOR
// ═══════════════════════════════════════════════════════════════════════════

// 4 jenis asesmen wajib PAUD (Permendikbudristek / pedoman Kurikulum Merdeka PAUD)
export const ASSESSMENT_TYPES = [
  { id: 'anekdot',     label: 'Catatan Anekdot', icon: '📝', desc: 'Catatan peristiwa penting/menarik yang dilakukan ananda.', needMedia: false },
  { id: 'ceklis',      label: 'Lembar Ceklis',   icon: '✅', desc: 'Ceklis indikator dengan skala BB / MB / BSH / BSB.',      needMedia: false },
  { id: 'hasil-karya', label: 'Hasil Karya',     icon: '🎨', desc: 'Foto hasil karya anak + narasi (wajib foto).',            needMedia: true },
  { id: 'foto-berseri',label: 'Foto Berseri',    icon: '📸', desc: 'Rangkaian 2–6 foto kegiatan + narasi (wajib foto).',      needMedia: true },
];

// Skala capaian perkembangan PAUD
export const ASSESSMENT_SCORES = [
  { id: 'BB',  label: 'BB',  text: 'Belum Berkembang',               color: '#DC2626', bg: '#FEE2E2' },
  { id: 'MB',  label: 'MB',  text: 'Mulai Berkembang',               color: '#D97706', bg: '#FEF3C7' },
  { id: 'BSH', label: 'BSH', text: 'Berkembang Sesuai Harapan',      color: '#059669', bg: '#D1FAE5' },
  { id: 'BSB', label: 'BSB', text: 'Berkembang Sangat Baik',         color: '#7B2FBE', bg: '#EDE9F8' },
];

// Rubrik Supervisi & PKG (dapat diedit oleh Kepala Sekolah/Admin) — ala instrumen
// observasi kelas & BAN-PAUD: 4 kompetensi × 4 indikator, skor 1–4.
export const MOCK_PKG_RUBRIC = [
  { id: 'rb-1',  category: 'Pedagogik',   indicator: 'Menyusun RPPH/modul ajar sesuai Kurikulum Merdeka (CP–TP).' },
  { id: 'rb-2',  category: 'Pedagogik',   indicator: 'Melaksanakan pembelajaran yang menyenangkan, bermakna, dan berpusat pada anak.' },
  { id: 'rb-3',  category: 'Pedagogik',   indicator: 'Melakukan asesmen autentik harian (anekdot/ceklis/hasil karya/foto berseri).' },
  { id: 'rb-4',  category: 'Pedagogik',   indicator: 'Memanfaatkan media, loose parts, dan teknologi sederhana secara tepat.' },
  { id: 'rb-5',  category: 'Profesional', indicator: 'Menguasai materi pembelajaran dan capaian perkembangan PAUD.' },
  { id: 'rb-6',  category: 'Profesional', indicator: 'Mengikuti pengembangan diri (diklat, KGI, komunitas belajar).' },
  { id: 'rb-7',  category: 'Profesional', indicator: 'Mengintegrasikan kearifan lokal (projek P5) dalam pembelajaran.' },
  { id: 'rb-8',  category: 'Profesional', indicator: 'Mendokumentasikan hasil karya & portofolio ananda dengan rapi.' },
  { id: 'rb-9',  category: 'Sosial',      indicator: 'Berkomunikasi efektif dan santun dengan orang tua/wali.' },
  { id: 'rb-10', category: 'Sosial',      indicator: 'Berkolaborasi dengan rekan guru dan tenaga kependidikan.' },
  { id: 'rb-11', category: 'Sosial',      indicator: 'Bersikap inklusif, ramah anak, dan menghargai keberagaman.' },
  { id: 'rb-12', category: 'Sosial',      indicator: 'Aktif dalam kegiatan sekolah (event, outing class, pentas seni).' },
  { id: 'rb-13', category: 'Kepribadian', indicator: 'Disiplin waktu: presensi kehadiran dan pengisian jurnal mengajar.' },
  { id: 'rb-14', category: 'Kepribadian', indicator: 'Bertanggung jawab pada administrasi kelas & kelengkapan asesmen.' },
  { id: 'rb-15', category: 'Kepribadian', indicator: 'Menjadi teladan akhlak dan kebiasaan baik bagi ananda.' },
  { id: 'rb-16', category: 'Kepribadian', indicator: 'Menjaga etika, kerahasiaan data anak, dan nama baik sekolah.' },
];

// Skala penilaian rubrik supervisi/PKG
export const PKG_SCALE = [
  { score: 1, label: 'Perlu Bimbingan',  color: '#DC2626' },
  { score: 2, label: 'Cukup',            color: '#D97706' },
  { score: 3, label: 'Baik',             color: '#059669' },
  { score: 4, label: 'Sangat Baik',      color: '#7B2FBE' },
];

// Inventaris sekolah (contoh awal, dapat diedit) — dipakai ekspor & rekap BOP.
export const MOCK_INVENTORY = [
  { id: 'inv-ip-1', branchId: 'branch-ip',   name: 'Meja anak',            category: 'Mebel',     qty: 24, unit: 'unit', condition: 'Baik',         year: 2024, source: 'BOP',      price: 185000, note: '' },
  { id: 'inv-ip-2', branchId: 'branch-ip',   name: 'Kursi anak',           category: 'Mebel',     qty: 24, unit: 'unit', condition: 'Baik',         year: 2024, source: 'BOP',      price: 95000,  note: '' },
  { id: 'inv-ip-3', branchId: 'branch-ip',   name: 'Loose parts set',      category: 'APE',       qty: 6,  unit: 'set',  condition: 'Baik',         year: 2025, source: 'BOP',      price: 320000, note: 'Kearifan lokal: balok kayu, kerang, biji' },
  { id: 'inv-ip-4', branchId: 'branch-ip',   name: 'Speaker portable',     category: 'Elektronik', qty: 1, unit: 'unit', condition: 'Rusak Ringan', year: 2023, source: 'Swadaya',  price: 750000, note: 'Untuk senam & karawitan' },
  { id: 'inv-alam-1', branchId: 'branch-alam', name: 'Tenda outbound',     category: 'Outbound',  qty: 2,  unit: 'unit', condition: 'Baik',         year: 2025, source: 'Bantuan',  price: 1200000, note: '' },
  { id: 'inv-alam-2', branchId: 'branch-alam', name: 'Peralatan gardening', category: 'Kebun',    qty: 8,  unit: 'set',  condition: 'Baik',         year: 2025, source: 'BOP',      price: 145000, note: '' },
];

// Contoh penggunaan dana BOP (dapat ditambah/diedit; dipakai rekap & LPJ).
export const MOCK_BOP_ENTRIES = [
  { id: 'bop-1', branchId: 'branch-ip', date: '2026-07-15', category: 'APE & Loose Parts', description: 'Pembelian bahan loose parts kearifan lokal', amount: 1920000, month: 'Juli' },
  { id: 'bop-2', branchId: 'branch-ip', date: '2026-08-10', category: 'Konsumsi',           description: 'Snack sehat & menu gizi seimbang (1 bulan)', amount: 1450000, month: 'Agustus' },
  { id: 'bop-3', branchId: 'branch-alam', date: '2026-08-22', category: 'Kegiatan',          description: 'Transport & konsumsi outbound alam',        amount: 2100000, month: 'Agustus' },
];

// ─── SEED DEMO: RPM (Rencana Pembelajaran Mingguan) & ASESMEN OTENTIK ───
export const MOCK_RPM_PLANS = [
  {
    id: 'rpm-demo-1',
    branchId: 'branch-ip',
    teacherId: 'teacher-1',
    teacherName: 'Bunda Sari, S.Pd.AUD',
    classId: 'cls-ip-tka',
    semester: 1,
    weekNumber: 9,
    weekStart: '2026-10-19',
    protaId: 'prota-s1-2',
    theme: 'Lingkungan & Tanaman Ciptaan Tuhan',
    subTheme: 'Kebun Mini Sekolah',
    cpIds: ['cp-nabp', 'cp-jd', 'cp-ls'],
    tpIds: ['tp-nabp-2', 'tp-jd-2', 'tp-ls-3'],
    indicatorIds: ['ind-nabp-3', 'ind-nabp-4', 'ind-jd-3', 'ind-jd-4', 'ind-ls-2', 'ind-ls-3'],
    dailyMap: {
      Senin: ['ind-nabp-4', 'ind-ls-3'],
      Selasa: ['ind-jd-4', 'ind-ls-2'],
      Rabu: ['ind-nabp-3', 'ind-ls-3'],
      Kamis: ['ind-jd-3', 'ind-jd-4'],
      Jumat: ['ind-nabp-3', 'ind-nabp-4'],
    },
    activities: 'Sentra Alam & Balok: Mengamati pertumbuhan kecambah kacang hijau, membilang daun kering 1-10, serta bekerja sama membuat pagar kebun dari balok kayu.',
    looseParts: 'Biji kacang hijau, pot mini, daun kering, batu kerikil, ranting kayu, balok unit.',
    teacherNotes: 'Kalimat pemantik: "Apa yang terjadi kalau tanaman tidak diberi air dan sinar matahari?"',
    status: 'approved',
    principalFeedback: 'Disetujui 👍 Ragam main sangat kontekstual. Pastikan anak mencuci tangan dengan sabun seusai berkebun ya Bunda Sari.',
    approvedBy: 'H. Ahmad Fauzi, S.Pd',
    createdAt: '2026-10-18T08:00:00.000Z',
    updatedAt: '2026-10-19T07:30:00.000Z',
  },
  {
    id: 'rpm-demo-2',
    branchId: 'branch-ip',
    teacherId: 'teacher-2',
    teacherName: 'Bunda Rina, S.Pd',
    classId: 'cls-ip-tkb',
    semester: 1,
    weekNumber: 10,
    weekStart: '2026-10-26',
    protaId: 'prota-s1-2',
    theme: 'Lingkungan & Tanaman Ciptaan Tuhan',
    subTheme: 'Sayur & Buah Sehat',
    cpIds: ['cp-nabp', 'cp-jd', 'cp-ls'],
    tpIds: ['tp-nabp-1', 'tp-jd-3', 'tp-ls-2'],
    indicatorIds: ['ind-nabp-1', 'ind-jd-5', 'ind-ls-4', 'ind-ls-6'],
    dailyMap: {
      Senin: ['ind-nabp-1', 'ind-ls-6'],
      Selasa: ['ind-jd-5'],
      Rabu: ['ind-ls-4'],
      Kamis: ['ind-ls-6', 'ind-jd-5'],
      Jumat: ['ind-nabp-1', 'ind-ls-4'],
    },
    activities: 'Membuat sate buah sehat, mengurutkan pola warna buah (merah-kuning-hijau), dan kolase keranjang buah dari bahan alam.',
    looseParts: 'Potongan buah segar, tusuk tumpul aman, kertas lipat, daun pisang, biji-bijian.',
    teacherNotes: 'Anak diajak menghitung potongan buah dan berbagi hasil olahan bersama teman.',
    status: 'submitted',
    principalFeedback: '',
    approvedBy: null,
    createdAt: '2026-10-25T09:00:00.000Z',
    updatedAt: '2026-10-25T09:00:00.000Z',
  },
];

export const MOCK_ASSESSMENTS = [
  {
    id: 'as-demo-1',
    branchId: 'branch-ip',
    childId: 'child-1',
    teacherId: 'teacher-1',
    classId: 'cls-ip-tka',
    rpmId: 'rpm-demo-1',
    date: '2026-10-24',
    type: 'hasil-karya',
    score: 'BSB',
    cpIds: ['cp-ls', 'cp-jd'],
    tpIds: ['tp-ls-3', 'tp-jd-2'],
    indicatorIds: ['ind-ls-4', 'ind-jd-4'],
    items: [
      { indicatorId: 'ind-ls-4', cpId: 'cp-ls', score: 'BSB' },
      { indicatorId: 'ind-jd-4', cpId: 'cp-jd', score: 'BSB' },
    ],
    notes: 'Azzam membuat maket "Taman Kebun Mini" dari balok kayu & daun kering secara mandiri, lalu antusias menceritakan fungsi pagar kebun kepada teman-temannya.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1587691592099-24045742c181?w=600&auto=format&fit=crop&q=80',
    ],
    shareToParent: true,
    createdAt: '2026-10-24T10:15:00.000Z',
  },
  {
    id: 'as-demo-2',
    branchId: 'branch-ip',
    childId: 'child-1',
    teacherId: 'teacher-1',
    classId: 'cls-ip-tka',
    rpmId: 'rpm-demo-1',
    date: '2026-10-22',
    type: 'ceklis',
    score: 'BSB',
    cpIds: ['cp-nabp', 'cp-jd', 'cp-ls'],
    tpIds: ['tp-nabp-1', 'tp-nabp-2', 'tp-jd-2', 'tp-ls-2'],
    indicatorIds: ['ind-nabp-1', 'ind-nabp-3', 'ind-jd-3', 'ind-ls-2'],
    items: [
      { indicatorId: 'ind-nabp-1', cpId: 'cp-nabp', score: 'BSB' },
      { indicatorId: 'ind-nabp-3', cpId: 'cp-nabp', score: 'BSH' },
      { indicatorId: 'ind-jd-3', cpId: 'cp-jd', score: 'BSH' },
      { indicatorId: 'ind-ls-2', cpId: 'cp-ls', score: 'BSB' },
    ],
    notes: 'Ceklis mingguan tema Kebun Mini: Azzam tertib berdoa, mencuci tangan mandiri setelah berkebun, dan lancar membilang 10 helai daun.',
    mediaUrls: [],
    shareToParent: true,
    createdAt: '2026-10-22T11:00:00.000Z',
  },
  {
    id: 'as-demo-3',
    branchId: 'branch-ip',
    childId: 'child-1',
    teacherId: 'teacher-1',
    classId: 'cls-ip-tka',
    rpmId: 'rpm-demo-1',
    date: '2026-10-20',
    type: 'anekdot',
    score: 'BSB',
    cpIds: ['cp-nabp'],
    tpIds: ['tp-nabp-3'],
    indicatorIds: ['ind-nabp-5'],
    items: [
      { indicatorId: 'ind-nabp-5', cpId: 'cp-nabp', score: 'BSB' },
    ],
    notes: 'Saat kegiatan menyiram tanaman, gayung kecil milik temannya terjatuh dan kotor. Tanpa diminta, Azzam membantu mengambilkan dan meminjamkan alat siram miliknya bergantian.',
    mediaUrls: [],
    shareToParent: true,
    createdAt: '2026-10-20T09:40:00.000Z',
  },
  {
    id: 'as-demo-4',
    branchId: 'branch-ip',
    childId: 'child-2',
    teacherId: 'teacher-1',
    classId: 'cls-ip-tka',
    rpmId: 'rpm-demo-1',
    date: '2026-10-23',
    type: 'foto-berseri',
    score: 'BSB',
    cpIds: ['cp-ls', 'cp-nabp'],
    tpIds: ['tp-ls-3', 'tp-nabp-3'],
    indicatorIds: ['ind-ls-3', 'ind-nabp-4'],
    items: [
      { indicatorId: 'ind-ls-3', cpId: 'cp-ls', score: 'BSB' },
      { indicatorId: 'ind-nabp-4', cpId: 'cp-nabp', score: 'BSH' },
    ],
    notes: 'Rangkaian kegiatan Nayla menanam biji kacang hijau: (1) menyiapkan media kapas/tanah, (2) menaruh biji sambil membilang, (3) menyiram secukupnya dengan penuh kasih sayang.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80',
    ],
    shareToParent: true,
    createdAt: '2026-10-23T10:30:00.000Z',
  },
  {
    id: 'as-demo-5',
    branchId: 'branch-ip',
    childId: 'child-5',
    teacherId: 'teacher-3',
    classId: 'cls-ip-kbceria',
    rpmId: null,
    date: '2026-10-23',
    type: 'ceklis',
    score: 'BSH',
    cpIds: ['cp-jd', 'cp-nabp'],
    tpIds: ['tp-jd-1', 'tp-nabp-1'],
    indicatorIds: ['ind-jd-1', 'ind-jd-6', 'ind-nabp-1'],
    items: [
      { indicatorId: 'ind-jd-1', cpId: 'cp-jd', score: 'BSH' },
      { indicatorId: 'ind-jd-6', cpId: 'cp-jd', score: 'BSH' },
      { indicatorId: 'ind-nabp-1', cpId: 'cp-nabp', score: 'BSH' },
    ],
    notes: 'Alhamdulillah Aisyah sudah mandiri menaruh tas di loker sendiri dan ceria mengikuti gerak lagu pagi.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=600&auto=format&fit=crop&q=80',
    ],
    shareToParent: true,
    createdAt: '2026-10-23T09:15:00.000Z',
  },
];




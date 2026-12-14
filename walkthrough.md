# 🚶 Walkthrough Proyek MBOIS (KBTKConnect)

> **Dokumen "resume kerja"** — dibuat agar sesi berikutnya cukup membaca file ini
> (plus `SUPABASE_SQL_GUIDE.md`) untuk langsung melanjutkan ke fase berikutnya
> tanpa perlu menelusuri ulang seluruh kode.
>
> Terakhir diperbarui: **2026-09-01** — Fase 3 selesai penuh: Langkah 1–3,
> **Langkah 4 (sinkron PENUH semua fitur ke Supabase)**, Role Kepala Sekolah
> (share Prota/adaptasi/tugas + monitoring + adjustment evaluasi & presensi),
> dan Mode bersih (tanpa data dummy).
>
> **Hotfix 2026-10-09:** perbaikan login — bug *double-hash* password (akun `admin`
> tidak bisa masuk) + catatan status project Supabase (NXDOMAIN). Detail di §7.
>
> **Fase 5 (2026-10-09):** guru memotret kegiatan dari HP → foto dikompresi otomatis →
> tampil di dashboard orang tua → orang tua memberi **emoji + komentar** yang terkirim
> ke dashboard guru pengirim. Lihat §3 & BLOK 11 di `SUPABASE_SQL_GUIDE.md`.
>
> **MBOIS (2026-10-09):** nama tampilan aplikasi → **MBOIS** (Manajemen Belajar &
> Operasional Interaktif Sekolah) + **Modul 1 Perencanaan Pembelajaran** (Bank CP/TP/ATP,
> RPPH/Modul Ajar Builder, Tagging P5 Kearifan Lokal Malang), **Modul 2 Asesmen Harian &
> Auto-draft e-Rapor**, **Modul 3 KPI/Supervisi-PKG/Jurnal & Jam Kerja Guru**, dan
> **Modul 4 Ekspor CSV/Inventaris/BOP**. Lihat §3 & BLOK 12–13.

---

## 1. Apa ini?

**KBTKConnect** — web app manajemen KB-TK (2 cabang: *Islam Plus Arjuna* `branch-ip`
dan *Alam Arjuna* `branch-alam`) dengan 4 peran: **Admin**, **Kepala Sekolah**,
**Guru**, **Orang Tua**.

- **Stack:** React + Vite + Tailwind, state via Context (`AppContext.jsx`),
  persistensi **penuh ke Supabase** — semua fitur tersinkron (merge dua arah saat
  startup + push best-effort pada setiap aksi); localStorage hanya fallback offline.
- **Supabase:** project sudah terhubung via `src/supabaseClient.js` (anon key di `.env`).
- **Skema DB:** `supabase_schema_kbtk.sql` (source of truth, semua blok idempotent).
- **Konvensi SQL wajib:** lihat `SUPABASE_SQL_GUIDE.md` — setiap perubahan DB harus
  disertai blok SQL siap-copas (teks penuh diberikan langsung di chat), idempotent,
  di-append ke file skema, dan riwayatnya di-update di guide.

### Prompt cepat untuk sesi berikutnya
> "Baca walkthrough.md dan SUPABASE_SQL_GUIDE.md, lalu lanjutkan ke **[Fase 4 / …]** sesuai roadmap di walkthrough.md."

---

## 2. Struktur file penting

```
src/
  supabaseClient.js          → inisialisasi Supabase (baca .env)
  context/AppContext.jsx     → "otak" app: semua state, login, sinkronisasi cloud
  utils/cloudAuth.js         → sha256Hex() (Web Crypto) + verifyPassword()
                               (dukung hash 64-hex DAN plaintext lama)
  utils/mediaUtils.js        → compressImage() (kompresi foto di klien) +
                               prepareMediaForUpload() + PLACEHOLDER_MEDIA
  components/MediaPicker.jsx → input 📷 kamera (capture) / 🖼️ galeri + preview
  components/CommentSection.jsx → bar emoji (reaksi) + komentar (respon ortu → guru)
  scripts/test-cloudAuth.mjs → tes regresi auth (npm run test:auth)
  scripts/test-media.mjs     → tes regresi media (npm run test:media)
  pages/Login.jsx            → login async cloud-first + loading state
  pages/admin/
    AdminDashboard.jsx       → shell admin (tab, branch switcher)
    UserManagementTab.jsx    → CRUD akun guru/ortu/anak (segment control)
    BroadcastTab.jsx         → buat/hapus broadcast (all / per cabang)
  pages/teacher/…            → TeacherDashboard (kartu pengumuman), dst.
  pages/principal/…          → PrincipalDashboard (kepsek: share prota/adaptasi/
                               tugas + monitoring guru, jadwal, capaian akademik)
  pages/parent/…             → ParentDashboard (kartu pengumuman), dst.
  data/mockData.js           → seed struktur (cabang, kelas resmi, jadwal, menu
                               snack) + definisi legacy; seed dummy TIDAK dipakai
supabase_schema_kbtk.sql     → SEMUA blok SQL (append-only, idempotent)
SUPABASE_SQL_GUIDE.md        → konvensi SQL + riwayat blok yang sudah diberikan
.env                         → VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
```

### Konvensi kode yang dipakai
- Kolom Supabase: camelCase pakai tanda kutip (`"branchId"`, `"classId"`,
  `"homeroomTeacherId"`), kecuali kolom lama snake_case `branch_id` (sudah berumur,
  ada FK ke `kbtk_branches`) dan `created_at`.
- Mapper data aplikasi ↔ baris DB ada di **module-level AppContext.jsx**:
  `teacherToRow/rowToTeacher`, `parentToRow/rowToParent`, `childToRow/rowToChild`,
  `classToRow/rowToClass`, `broadcastToRow/rowToBroadcast`, plus helper `pushRow()`
  & `deleteRow()`. Langkah 4 menambah 14 pasang mapper: runningText, curriculumPlan,
  kbm, event, achievement, gallery, comment, chat, evaluation, semesterReport,
  attendance, annualProgram, adaptation, task.
- Semua sinkron cloud bersifat **best-effort**: gagal → `console.warn`, data tetap
  aman di localStorage (offline-friendly).
- Toast via `showToast(pesan, tipe)`; warna aksen ungu `#7B2FBE`.

---

## 3. Riwayat fase (apa yang sudah selesai)

### ✅ Fase 1 — Fondasi & dashboard mock
- Login mock (localStorage), 3 dashboard per peran, 2 cabang dengan branch switcher,
  data demo di `mockData.js`, laporan harian, kurikulum, KBM, galeri, chat (semua mock).

### ✅ Fase 2 — Admin: manajemen akun + broadcast
- `UserManagementTab.jsx`: segment Guru/Ortu/Anak, 3 form pendaftaran (mode ortu
  existing/new saat daftar anak), daftar "Akun Terdaftar".
- `BroadcastTab.jsx`: broadcast `all` / per cabang; kartu "Pengumuman & Kegiatan
  Sekolah" muncul di dashboard guru & ortu (isolasi cabang berdasarkan akun).
- Build sukses.

### ✅ Fase 3 — Langkah 1: Auth & akun nyata di Supabase
- `src/utils/cloudAuth.js`: `sha256Hex()` via `crypto.subtle` (butuh localhost/HTTPS);
  `verifyPassword()` mendukung hash **dan** plaintext lama (backward compatible).
- `AppContext.jsx`: `syncAccountToCloud()` (upsert akun, password di-hash dulu);
  `login` kini **async cloud-first** (cek Supabase dulu → fallback lokal);
  `addTeacherAccount`/`addParentAccount` otomatis sync akun ke cloud.
- `Login.jsx`: tombol loading "Memeriksa akun…".
- SQL: kolom `name`/`"branchId"` di `kbtk_user_accounts` + policy select/insert/update.

### ✅ Fase 3 — Langkah 2: Sinkronisasi data lintas perangkat
- Mapper generik + `pushRow()` untuk 5 tabel + akun (lihat §2).
- **Merge dua arah saat startup** (`mergeTable`): cloud diambil → jadi sumber utama;
  data lokal yang belum ada di cloud di-push (seed otomatis pertama kali).
  Broadcast di-sort terbaru-dulu setelah merge.
- CRUD yang kini tersinkron langsung ke Supabase:
  - `addTeacherAccount` → `kbtk_teachers` + update wali kelas di `kbtk_classes`
  - `addParentAccount` → `kbtk_parents` + push ulang anak yang ditautkan (`parentId`)
  - `addChildAccount` → `kbtk_children` + push ulang ortu (`childIds` bertambah)
  - `addBroadcast` / `deleteBroadcast` → `kbtk_broadcasts`
- SQL blok **SINKRONISASI DATA (FASE 3 - LANGKAH 2)**: seed ulang cabang & kelas
  (jaminan FK), kolom `color` di `kbtk_teachers`/`kbtk_children`, policy read
  `kbtk_parents`, policy insert/update/delete untuk teachers/parents/children/
  classes/broadcasts.
- Build sukses (`✓ built in 7.82s`).

### ✅ Fase 3 — Langkah 3: Konten & media nyata
- Mapper baru di module-level `AppContext.jsx`: `dailyReportToRow/rowToDailyReport`,
  `documentationToRow/rowToDocumentation`, `parentResponseToRow/rowToParentResponse`
  (kolom `timestamp` respon ortu ↔ kolom `created_at` DB).
- Helper **`uploadPhoto(file, folder)`** → upload ke Supabase Storage bucket `photos`,
  return URL publik, `null` jika gagal (fallback lokal tetap jalan). Ikut diekspos di
  context value agar UI lain (foto guru/ortu/anak) bisa memakainya.
- **Merge dua arah startup** untuk 3 tabel baru: `kbtk_daily_reports` (sort date desc),
  `kbtk_documentation` (date desc), `kbtk_parent_responses` (timestamp desc).
  Diletakkan SETELAH teachers/parents/children/classes di rantai merge (kebutuhan FK).
- CRUD yang kini tersinkron:
  - `addDailyReport` → `kbtk_daily_reports`, upsert per anak per tanggal
    (id tetap saat update → UNIQUE("childId", date) terjaga)
  - `addDocumentation` → `kbtk_documentation` (dukung `data.mediaFile` → upload Storage)
  - `addParentResponse` → `kbtk_parent_responses`
  - `markResponsesSeen` → update `"seenByTeacher"` di cloud (best-effort)
- SQL blok **KONTEN & MEDIA NYATA (FASE 3 - LANGKAH 3)**: policy insert/update/read
  untuk 3 tabel tsb + bucket Storage publik `photos` + policy `storage.objects`.
- Build sukses.

### ✅ Fase 3 — Tambahan: Edit & hapus akun dari UI admin
- `AppContext.jsx`: `updateUserAccount(accountId, { name, username, password })` —
  edit nama/username/reset password; validasi username duplikat; nama tampilan ikut
  di-update di profil guru/ortu terkait (`kbtk_teachers`/`kbtk_parents`); password baru
  di-hash SHA-256, password kosong = tidak diubah (hash cloud TIDAK di-hash ulang —
  deteksi via regex `/^[a-f0-9]{64}$/`).
- `deleteUserAccount(accountId)`: tolak hapus akun yang sedang login; hapus akun +
  profil guru/ortu terkait; guru → lepas `homeroomTeacherId` kelas yang diampu;
  ortu → lepas `parentId` anak-anaknya. Helper module-level `deleteRow()`.
- `UserManagementTab.jsx`: tombol ✏️/🗑️ per baris di "Akun Terdaftar" + form edit
  inline (nama, username, password baru opsional) + `window.confirm` sebelum hapus.
- SQL blok **EDIT & HAPUS AKUN**: policy DELETE untuk `kbtk_user_accounts`,
  `kbtk_teachers`, `kbtk_parents` (sebelumnya tidak ada → RLS menolak delete).
- **Edit lanjutan** (`updateUserAccount` diperluas):
  - Guru: opsi `homeroomClassId` → pindah kelas tanggung jawaban; lepas dari kelas
    lama, jadi wali kelas baru (menggantikan wali sebelumnya), `teacherId` anak-anak
    kelas baru/lama ikut diperbarui → dashboard guru otomatis mengikuti kelas barunya.
  - Ortu: opsi `childIds` — centang/hilangkan anak di form edit; anak dilepas →
    `parentId` dikosongkan, anak ditambah → `parentId` ditautkan (laporan selalu
    masuk ke ortu yang benar).
  - Form edit inline: dropdown kelas (guru) & checkbox anak (ortu).
- Build sukses.

### ✅ Fase 3 — Tambahan: Role Kepala Sekolah (principal) + sharing & monitoring
- Role baru `'principal'` (akun sudah ada di `MOCK_USER_ACCOUNTS`: `kepsek-ip` /
  `kepsek-alam`, password `kepsek123`) kini ditangani penuh: redirect per role di
  `App.jsx` (`/principal/dashboard`), item nav di `BottomNav`, label `Navbar`,
  tombol demo di `Login.jsx`, badge "Kepsek" di `UserManagementTab`.
- `pages/principal/PrincipalDashboard.jsx` — dashboard kepala sekolah:
  - **Share Prota** (Program Tahunan) + lampiran file via `uploadPhoto()` bucket
    `photos`; **share rencana adaptasi kurikulum**; **checklist/pipeline tugas
    guru** (status belum → proses → selesai, guru memperbarui sendiri).
  - Target **semua guru** (`targetTeacherIds: null` / `teacherId: null`) atau
    **guru tertentu** (checkbox pilih guru di modal).
  - **Monitoring guru** (7 hari): KBM, laporan harian, evaluasi, presensi hari
    ini; **ketepatan jadwal** (presensi & laporan per kelas hari ini); **capaian
    akademik per kelas** (rata-rata BB/MB/BSH/BSB → %).
- Guru melihatnya di **TeacherDashboard**: kartu "Tugas & Checklist dari Kepala
  Sekolah" (klik status untuk update) + kartu "Program & Arahan Kepala Sekolah"
  (Prota + adaptasi yang ditargetkan ke dia / semua guru).
- `AppContext.jsx`: state `annualPrograms`, `curriculumAdaptations`, `principalTasks`
  + aksi `addAnnualProgram`, `addCurriculumAdaptation`, `addPrincipalTask`,
  `updatePrincipalTaskStatus`, `deletePrincipalTask` — persist localStorage
  (`kbtk_db_v1`) & ter-scope per cabang. Belum ada tabel Supabase (jika ingin
  lintas perangkat, buat tabel + merge di Fase 4/5).
- Data demo: `MOCK_CURRICULUM_ADAPTATIONS`, `MOCK_PRINCIPAL_TASKS` di `mockData.js`.
- SQL **BLOK 8**: CHECK constraint `role` di `kbtk_user_accounts` diperluas dengan
  `'principal'` (tanpa ini akun kepsek gagal sync ke cloud).
- Admin dapat membuat akun kepala sekolah dari UI: form pendaftaran di tab "Guru"
  kini punya pilihan role **Guru / Kepala Sekolah** (`addPrincipalAccount` — akun
  principal tanpa profil guru/wali kelas, dibuat di cabang aktif).

### ✅ Fase 3 — Tambahan: Mode bersih (tanpa data dummy)
- Semua seed data dummy dinonaktifkan: state aplikasi mulai KOSONG; data nyata
  diambil dari Supabase (merge dua arah startup) atau dibuat lewat UI.
- Yang TETAP di-seed (struktural — dibutuhkan FK & form pendaftaran, tanpa UI
  pembuatnya): 2 cabang (`MOCK_BRANCHES`), 8 kelas resmi (`MOCK_CLASSES`),
  jadwal harian & menu snack (referensi), dan SATU akun bootstrap `admin/admin123`.
- localStorage key dinaikkan: `kbtk_db_v1` → `kbtk_db_v2`, `kbtk_user` →
  `kbtk_user_v2` — sesi & data lama otomatis diabaikan (tidak perlu hapus manual).
- `Login.jsx`: 6 tombol akun demo diganti 1 tombol bootstrap admin.
- SQL **BLOK 9: RESET DATA DUMMY** — DELETE semua baris dummy di 8 tabel cloud
  (kecuali `kbtk_branches` & `kbtk_classes`) agar merge dua arah tidak menarik
  kembali data lama. **WAJIB di-run** bersama Blok 8.
- Status sinkronisasi saat fase ini: parsial — daftar lengkapnya sudah usang,
  lihat fase Langkah 4 di bawah (sekarang sinkron PENUH).

### ✅ Fase 3 — Langkah 4: Sinkron PENUH semua fitur ke Supabase
- `AppContext.jsx`: 14 pasang mapper baru (running text, kurikulum, KBM, event,
  prestasi, galeri, komentar, chat, evaluasi, rapor semester, presensi, prota,
  adaptasi, tugas) + merge dua arah startup untuk semuanya + `pushRow`/`deleteRow`
  di semua aksi CRUD (termasuk toggle like KBM, status tugas kepsek, kirim chat).
- Semua state kini tersimpan di Supabase — tidak ada lagi data yang hilang saat
  refresh. Kolom baru: classId/branchId/likedByParent/unreadCount/recommendation.
- `sendMessage` kini mem-push seluruh objek chat (messages jsonb) ke `kbtk_chats`.
- SQL **BLOK 10**: kolom tambahan 9 tabel lama + 5 tabel baru (running_texts,
  attendances + UNIQUE(childId,date), annual_programs, curriculum_adaptations,
  principal_tasks) + policy penuh read/insert/update/delete + bucket Storage
  publik `school-gallery`.
- Perbaikan idempotency: `DROP POLICY IF EXISTS` ditambahkan sebelum 11 CREATE
  POLICY awal (penyebab error `42710 policy already exists` saat re-run skema).
- Storage bucket `school-gallery` dibuat via SQL; kalau manual: Storage UI →
  New bucket → `school-gallery` → centang **Public**.
- Penyesuaian Kepala Sekolah (bukan cuma monitoring — bukan lagi one-way):
  - Kartu Pencapaian Akademik per kelas → tombol **"✏️ Input / Edit"** → modal
    evaluasi (pilih anak + tanggal; prefill otomatis bila evaluasi anak+tanggal
    sama sudah ada → mode koreksi). Tersimpan bertipe **"Evaluasi Kepala Sekolah"**
    di `kbtk_evaluations` → % capaian per kelas langsung ter-update.
  - Kartu Ketepatan Jadwal → tombol **"✅ Tandai Hadir"** per kelas yang belum
    lengkap dipresensi (supervisory override massal via `markAttendanceBulk`,
    catatan *"Ditandai oleh Kepala Sekolah"* → `kbtk_attendances`).
  - Pipeline tugas: ubah status, tambah, hapus (sudah ada sejak fitur kepsek).
  - Laporan harian & KBM sengaja read-only bagi kepsek — koreksi lewat tugas
    pipeline atau menu Pesan, bukan menimpa langsung.

---

### ✅ Fase 5 — Media Guru → Orang Tua + Respon Emoji & Komentar (2026-10-09)

**Narasi alur yang kini berjalan:** guru memotret kegiatan dari HP → foto
**dikompresi otomatis** di browser → terunggah ke Supabase Storage → **langsung
tampil di dashboard orang tua** (kartu “Laporan Hari Ini”, feed KBM, Buku Kenangan,
Galeri) → orang tua memberi **respon emoji + komentar** → respon tersinkron ke
**dashboard guru pengirim** (badge “🔔 n respon” per postingan + tombol tandai dibaca).
Orang tua tak perlu lagi membuka WhatsApp, dan foto tidak perlu disimpan di galeri
HP (hemat penyimpanan **dan** kuota karena berkas sudah dikompresi).

- **`src/utils/mediaUtils.js` (baru):** `compressImage()` (canvas, maks 1080px, JPEG 0.82),
  `prepareMediaForUpload()` (cek ukuran 45 MB + kompresi), `PLACEHOLDER_MEDIA` (SVG lokal),
  `formatBytes()`, `isImageFile()` / `isVideoFile()`.
- **`src/components/MediaPicker.jsx` (baru):** tombol **📷 Ambil Foto**
  (`capture="environment"` → kamera HP) + **🖼️ Pilih dari Galeri**, preview + hapus,
  info ukuran per berkas & catatan kompresi.
- **`src/components/CommentSection.jsx` (diperluas):** bar **emoji cepat**
  (`REACTION_EMOJIS` = ❤️ 👍 👏 😍 🎉) + daftar komentar + form komentar.
  Satu reaksi per pengguna per postingan (klik emoji sama = batalkan). Dipakai di
  4 jenis postingan: `kbm`, `documentation`, `dailyReport`, `gallery`.
- **`AppContext.jsx`:** `uploadPhoto()` / `uploadGalleryPhoto()` mengompresi media sebelum
  unggah (bucket `photos` / `school-gallery`); `addDailyReport()` kini **async** +
  `photoFile` → `photoUrl`; `addKbmActivity()` async + `mediaFiles[]` (maks 5);
  `addDocumentation()` menerima `mediaFile`/`mediaFiles`; `addGalleryMedia()` menerima
  File (kamera) atau URL; aksi baru **`toggleReaction()`** dan
  **`markResponsesSeenByTeacher()`**; mapper `kbtk_comments` bertambah
  `isReaction` / `emoji` / `seenByTeacher`.
- **Halaman guru:** `TeacherDashboard.jsx` (modal Upload KBM + Laporan Harian + **modal
  baru “Buku Kenangan”**, kartu KBM menampilkan respon ortu), `TeacherChildDashboard.jsx`
  (form + riwayat laporan harian + foto + respon ortu), `GalleryPage.jsx` dan
  `AdminDashboard.jsx` (unggah galeri dari kamera + modal detail berisi respon).
- **Halaman orang tua:** `ParentDashboard.jsx` (foto laporan harian + emoji/komentar pada
  laporan & KBM), `ParentDocumentation.jsx` (Buku Kenangan + respon di modal detail).
- **Gambar contoh Unsplash dihapus:** postingan tanpa foto menampilkan placeholder lokal
  “Belum ada foto”; semua gambar dimuat `loading="lazy"` + `decoding="async"`.
- **SQL:** **BLOK 11** (lihat `SUPABASE_SQL_GUIDE.md`) — kolom respon/emoji, `mediaUrl`
  nullable, limit media bucket. **WAJIB dijalankan** begitu Supabase aktif.
- **Alur “klik nama anak” (2026-10-09):** di dashboard guru, **foto + nama murid pada
  kartu Presensi kini bisa diklik** (plus tombol **📷 Kirim**) → membuka
  `/teacher/child/:childId`; semua yang dikirim di halaman itu (laporan harian + foto,
  **Buku Kenangan ananda**) otomatis **atas nama anak tersebut** → masuk ke dashboard
  **orang tua anak itu** (halaman anak menampilkan siapa penerimanya).
  Kartu **Ringkasan Admin** kini menampilkan nama **orang tua** di setiap murid
  (atau ⚠️ “belum ditautkan ke ortu”) + tombol **“Kelola Akun”**.
- Validasi: build sukses; `npm run test:media` (11 pass) & `npm run test:auth` (8 pass).

---

### ✅ MBOIS Modul 1 — Perencanaan Pembelajaran (2026-10-09)

> **Nama tampilan aplikasi diganti** dari *KBTKConnect* → **MBOIS**
> (Manajemen Belajar & Operasional Interaktif Sekolah). Nama tabel/Supabase tetap
> `kbtk_*` supaya sinkronisasi data lama tidak rusak. Muncul di: `index.html` (title),
> `Login.jsx`, `Navbar.jsx`, `README.md`.

Adaptasi **Modul 1** dari `Arjuna Connect/rancangan_aplikasi_paud_mbois.md`:

- **`src/data/mockData.js`** — seed baru: `MOCK_CP_ELEMENTS` (3 elemen CP Kurikulum
  Merdeka PAUD: NABP, Jati Diri, Literasi/STEAM — masing-masing 6 TP contoh per
  usia KB/TK-A/TK-B + semester) dan `MOCK_P5_THEMES` (6 tema kearifan lokal Malang/Jatim:
  batik ciprat Kampung Warna, Topeng Malangan, outbound & gardening, apotek hidup &
  jajanan sehat, permainan tradisional Jawa, pasar mini/literasi keuangan) + `MOCK_P5_DIMENSI`.
- **`AppContext.jsx`** — state `cpElements`, `p5Themes`, `rpphPlans` (persist localStorage +
  merge dua arah); mapper `cpElementToRow/rowToCpElement`, `p5ThemeToRow/rowToP5Theme`,
  `rpphToRow/rowToRpph`; aksi `addCpElement/updateCpElement/deleteCpElement`, `addTp/deleteTp`,
  `addP5Theme/updateP5Theme/deleteP5Theme`, `addRpphPlan/updateRpphPlan/deleteRpphPlan`.
- **`src/pages/teacher/TeacherPlanning.jsx` (baru)** — 3 tab:
  1. **Bank CP/TP** — filter usia & semester, tambah/hapus elemen CP & TP, **Cetak ATP**
     (Alur Tujuan Pembelajaran) siap dilampirkan ke KOSP.
  2. **RPPH / Modul Ajar Builder** — harian (RPPH) & mingguan (RPPM); langkah 1 pilih elemen
     CP → langkah 2 pilih TP → langkah 3 tag P5 + dimensi Pancasila → langkah 4 langkah
     kegiatan (pembuka/inti/penutup) + media + rencana asesmen; status **draft/FINAL**,
     daftar RPPH (filter: RPPH saya / kelas / semua cabang), **Cetak RPPH**, edit, hapus.
  3. **P5 & Kearifan Lokal** — kelola tema P5 (lokasi/konteks, deskripsi, dimensi) + jumlah
     RPPH yang memakai tiap tema.
- **Route & akses:** `/teacher/planning` (shared — guru, kepala sekolah, admin) + Menu Cepat
  dashboard guru: **🗂️ Perencanaan**.
- **SQL:** **BLOK 12** (lihat `SUPABASE_SQL_GUIDE.md`) — tabel `kbtk_cp_elements`,
  `kbtk_p5_themes`, `kbtk_rpph_plans` + policy & index. **WAJIB dijalankan** saat Supabase aktif.
- Validasi: `npm run build` ✓ (1857 modul, tanpa error) + HMR dev server bersih.

**Modul MBOIS berikutnya (belum dikerjakan):** Modul 2 (4 asesmen wajib + auto-draft e-Rapor),
Modul 3 (KPI guru, Supervisi & PKG, kehadiran + jurnal mengajar), Modul 4 (ekspor CSV/Excel
siswa/absensi/inventaris + inventaris & BOP).

---

### ✅ MBOIS Modul 2–4 (2026-10-09) — Asesmen/e-Rapor, Supervisi & PKG, Ekspor/Inventaris/BOP

**Modul 2 — Asesmen & Evaluasi Harian (guru)** → halaman `/teacher/assessment`
- Tab **Input Asesmen**: 4 asesmen wajib PAUD — **Catatan Anekdot**, **Lembar Ceklis**
  (skala BB/MB/BSH/BSB per indikator TP), **Hasil Karya** (wajib foto + narasi),
  **Foto Berseri** (2–6 foto + narasi). Foto memakai `MediaPicker` (kamera HP, dikompresi otomatis).
- Tab **Riwayat**: filter anak & jenis asesmen, thumbnail bukti, hapus.
- Tab **Draft e-Rapor**: pilih anak + rentang (default **1 semester**, `defaultSemesterRange()`)
  → `src/utils/eRapor.js` mengompilasi seluruh bukti menjadi **narasi per elemen CP**
  (kata pengantar otomatis: jumlah bukti, skor tertinggi, TP tercapai) + rekap skala ceklis,
  tombol **Salin Semua Narasi** & **Cetak Draft** → siap ditempel ke e-Rapor PAUD resmi.

**Modul 3 — Monitoring, Supervisi & Jam Kerja** → `/principal/supervision` (kepsek/admin)
dan `/teacher/journal` (guru)
- **KPI Dashboard**: 5 indikator per guru (RPPH minggu ini, asesmen min. 5/minggu, jurnal,
  presensi harian, sudah disupervisi) → skor % + badge merah, tombol **🔔 Ingatkan** yang
  otomatis membuat tugas di pipeline `principal_tasks` (tanpa menagih manual) + **Cetak KPI**.
- **Supervisi & PKG digital**: rubrik **16 indikator** (4 kompetensi: Pedagogik, Profesional,
  Sosial, Kepribadian) skor **1–4** (Perlu Bimbingan → Sangat Baik), catatan supervisor,
  riwayat + **Cetak instrumen PKG** (siap visitasi asesor BAN-PAUD).
- **Rubrik editable**: tambah/hapus indikator + kategori (mis. tambah "Manajerial").
- **Kehadiran & jam kerja guru**: guru presensi **MASUK/PULANG** dari `/teacher/journal`;
  kepsek dapat menimpa status (Sakit/Izin/Dinas Luar) dan melihat **rekap jam kerja bulanan**
  (pendukung pencairan tunjangan & pelaporan kinerja ke Diknas).
- **Jurnal Mengajar**: per sesi (tanggal, kelas, jam mulai–selesai, materi, kegiatan,
  catatan siswa, jumlah anak hadir) + rekap **total sesi/jam/hari mengajar** + **Cetak Rekap**.

**Modul 4 — Ekspor Administrasi Terpusat** → `/export-center`
- **10 dataset CSV** siap Excel (BOM UTF-8): siswa (Dapodik), guru, absensi siswa,
  rekap jam mengajar, presensi guru, asesmen, RPPH/Modul Ajar, inventaris, BOP.
  Filter kelas + rentang tanggal, pratinjau 8 baris, **Unduh CSV** / **Unduh Semua**.
- **Inventaris sekolah**: CRUD (kategori, jumlah, satuan, kondisi Baik/Rusak Ringan/Berat,
  tahun, sumber BOP/Bantuan/Swadaya/Hibah, harga) + **total nilai** otomatis + **Cetak**.
- **BOP (LPJ)**: catat penggunaan dana + **rekap per kategori** (bar chart) + total +
  ekspor CSV untuk lampiran LPJ BOP Kota Malang.

**File baru:** `src/utils/eRapor.js`, `src/utils/exportUtils.js`,
`src/pages/teacher/TeacherAssessment.jsx`, `src/pages/teacher/TeacherJournal.jsx`,
`src/pages/principal/PrincipalSupervision.jsx`, `src/pages/shared/ExportCenter.jsx`.
**Seed baru:** `ASSESSMENT_TYPES`, `ASSESSMENT_SCORES`, `MOCK_PKG_RUBRIC` (16 indikator),
`PKG_SCALE`, `MOCK_INVENTORY`, `MOCK_BOP_ENTRIES`.
**Navigasi baru:** Menu Cepat guru (**📝 Asesmen**, **🕒 Jurnal & Jam**), kartu **🧩 Menu MBOIS**
di dashboard Kepala Sekolah & Admin (Supervisi/PKG, Ekspor, CP/TP, Jurnal).
**SQL:** **BLOK 13** (7 tabel) — **WAJIB dijalankan** saat Supabase aktif.
**Validasi:** `npm run build` ✓ tanpa error; dev server HMR bersih.

> Catatan: kualitas/kelengkapan rubrik PKG, data CP/TP, serta format ekspor masih memakai
> default (rubrik editable & CSV murni) — siap dikoreksi/diadaptasi sesuai instrumen resmi
> sekolah & kebutuhan Dinas Pendidikan.

---

## 4. Status database Supabase

Blok SQL yang sudah dibuat (detail & urutan lihat `SUPABASE_SQL_GUIDE.md`):

| # | Blok | Status |
|---|---|---|
| 1 | Setup awal (tabel inti) | ✅ Sudah dijalankan |
| 2 | Struktur kelas resmi + cabang + kolom branch_id/classId | ⚠️ Cek apakah sudah di-run |
| 3 | Broadcast (`kbtk_broadcasts` + RLS read) | ⚠️ Cek apakah sudah di-run |
| 4 | Auth & akun nyata (Fase 3 Langkah 1) | ⚠️ **WAJIB di-run** |
| 5 | Sinkronisasi data (Fase 3 Langkah 2) | ⚠️ **WAJIB di-run** (blok paling bawah skema) |
| 6 | Konten & media nyata (Fase 3 Langkah 3) | ⚠️ **WAJIB di-run** (blok paling bawah skema — policy 3 tabel + bucket Storage `photos`) |
| 7 | Edit & hapus akun (Fase 3 tambahan) | ⚠️ **WAJIB di-run** (blok paling bawah skema — policy DELETE akun/teachers/parents) |
| 8 | Role Kepala Sekolah / principal (Fase 3 tambahan) | ⚠️ **WAJIB di-run** (blok paling bawah skema — CHECK constraint role + 'principal') |
| 9 | Reset data dummy / mode bersih (Fase 3 tambahan) | ⚠️ **WAJIB di-run** (blok paling bawah skema — DELETE baris dummy 8 tabel; branches & classes dipertahankan) |
| 10 | Sinkron penuh semua fitur (Fase 3 Langkah 4) | ⚠️ **WAJIB di-run** (blok paling bawah skema — kolom baru, 5 tabel baru, policy penuh, bucket school-gallery) |
| 11 | Media guru → ortu + respon emoji/komentar (Fase 5) | ⚠️ **WAJIB di-run** (blok paling bawah skema — kolom `isReaction`/`emoji`/`seenByTeacher`, `seenByParentAt`, `mediaUrl` nullable, limit media bucket + index respon) |
| 12 | MBOIS Modul 1 — Perencanaan Pembelajaran | ⚠️ **WAJIB di-run** (3 tabel baru: `kbtk_cp_elements`, `kbtk_p5_themes`, `kbtk_rpph_plans` + policy & index) |
| 13 | MBOIS Modul 2–4 — Asesmen, Supervisi/PKG, Jurnal, Inventaris & BOP | ⚠️ **WAJIB di-run** (7 tabel baru: `kbtk_assessments`, `kbtk_pkg_rubric`, `kbtk_supervisions`, `kbtk_teacher_attendances`, `kbtk_teaching_journals`, `kbtk_inventory`, `kbtk_bop_entries` + policy & index) |

**Setup dari nol:** jalankan seluruh isi `supabase_schema_kbtk.sql` sekali jalan
(semua idempotent). **Setup berjalan:** cukup run blok yang statusnya belum ✅.

---

## 5. Checklist uji end-to-end (mode bersih — setelah Blok SQL 8, 9 & 10 di-run)

1. `npm run dev` → login `admin` / `admin123` (satu-satunya akun bootstrap).
2. Table Editor: `kbtk_user_accounts` hanya berisi admin, password = hash 64 karakter.
3. `kbtk_teachers/parents/children/broadcasts` KOSONG (mode bersih) — semua data
   dibuat via UI; `kbtk_branches` & `kbtk_classes` tetap ter-seed (struktur).
4. Admin buat **akun guru/ortu/anak baru** → baris baru muncul di tabel terkait
   (termasuk wali kelas ikut ter-update di `kbtk_classes`).
5. Admin buat **broadcast** (all & per cabang) → muncul di `kbtk_broadcasts` dan di
   dashboard guru/ortu yang tepat; hapus → hilang juga di Supabase.
6. Buka browser/incognito lain: login akun yang dibuat admin → berhasil; data
   guru/ortu/anak/broadcast **identik** dengan device pertama.
7. Hapus localStorage → refresh → data tetap ada (kini dari cloud).
8. **(Langkah 3)** Guru isi **Laporan Harian** → baris baru muncul di `kbtk_daily_reports`
   (edit laporan tanggal sama untuk anak yang sama → baris ter-update, tidak duplikat).
9. **(Langkah 3)** Ortu kirim **respon/motivasi** di halaman Evaluasi → muncul di
   `kbtk_parent_responses`; guru klik "tandai dibaca" → `"seenByTeacher"` = true di cloud.
10. **(Langkah 3)** Storage: bucket `photos` ada di menu Storage; foto dokumentasi yang
    diunggah sebagai file tersimpan di bucket tsb dan URL publiknya terisi di
    `kbtk_documentation"."mediaUrl"`.
11. **(Kepala Sekolah)** Tombol **"✏️ Input / Edit"** di Pencapaian Akademik →
    evaluasi tersimpan di `kbtk_evaluations` bertipe "Evaluasi Kepala Sekolah";
    tombol **"✅ Tandai Hadir"** di Ketepatan Jadwal → baris baru di
    `kbtk_attendances` (catatan "Ditandai oleh Kepala Sekolah").
12. **(Langkah 4)** Refresh halaman di semua role → semua data tetap ada
    (kurikulum, KBM, galeri, chat, evaluasi, presensi, dst. — sinkron penuh).

> Catatan (mode bersih): satu-satunya akun bawaan adalah **admin/admin123**
> (bootstrap). Semua akun lain dibuat lewat UI admin. Akun demo lama
> (bundasari/kepsek-ip/dll) sudah dihapus dari seed.

---

## 6. Roadmap — langkah berikutnya

### ✅ Fase 3 — SELESAI (Langkah 1–4 + Role Kepala Sekolah + Mode bersih)
Sisa opsional dari Fase 3 (bisa dikerjakan kapan saja):
- Supabase Realtime untuk broadcast & chat agar muncul tanpa refresh.
- Input file foto di form laporan harian guru (`TeacherChildDashboard.jsx` /
  `TeacherDashboard.jsx`) memakai `uploadPhoto()` yang sudah tersedia.

### 🔜 Fase 4 — Keamanan & manajemen akun *(posisi berikutnya)*
- Perketat **RLS**: policy anon terbuka saat ini (sengaja) → berdasarkan role/branch
  (mis. `USING ("branchId" = auth.jwt()->>'branch_id')`), pertimbangkan Supabase Auth
  atau Edge Function untuk verifikasi server-side.
- Ubah/reset password dari UI, aktif/nonaktif akun (`isActive`) dari UI admin.
- Sinkronisasi realtime (menggantikan merge-dua-arah-sekali-di-mount): perubahan
  langsung di Table Editor saat app berjalan belum otomatis tarik — perlu refresh.

### 🚀 Fase 5 — Fitur lanjutan
- ✅ **Media guru → orang tua + respon emoji & komentar** — SELESAI 2026-10-09 (lihat §3).
- Sisa Fase 5:
  - **Video**: unggah berkas video sudah didukung (mime `video/mp4` dll, limit 45 MB),
    tetapi **belum ada player `<video>`** di UI — perlu komponen pemutar + poster.
  - Kompresi video di klien (mis. ffmpeg.wasm) agar tidak cepat kena batas 45 MB.
  - Notifikasi push (Web Push) + badge respon baru realtime (Supabase Realtime).
  - Export rapor semester ke PDF & cetak Buku Kenangan.
  - Chat lintas perangkat dengan lampiran media (`kbtk_chats` sudah ada di skema).

---

## 7. Jebakan & catatan teknis (jangan lupa!)

- `crypto.subtle` hanya jalan di **localhost atau HTTPS** (bukan file:// atau IP http).
- Password **tidak pernah** dikirim plaintext ke cloud; login mock lama tetap jalan
  karena `verifyPassword()` mendukung plaintext.
- FK Supabase aktif: `branch_id` → `kbtk_branches`, `"classId"` → `kbtk_classes`.
  Pastikan seed cabang & kelas ada sebelum push data (blok Langkah 2 sudah menjamin).
- `kbtk_user_accounts` memakai kolom camelCase `"branchId"`, sedangkan tabel data
  lain memakai `branch_id` snake_case — mapper di AppContext sudah menangani keduanya.
- Policy RLS INSERT/UPDATE/DELETE saat ini `TRUE` untuk anon key → **Fase 4 wajib
  memperketat** sebelum deploy publik.
- Merge dua arah hanya jalan sekali di mount (state awal). Perubahan yang dilakukan
  langsung di Table Editor saat app berjalan tidak otomatis tarik — perlu refresh.
- FK Supabase di tabel Langkah 3 (`"childId"` → children, `"teacherId"` → teachers,
  `"parentId"` → parents) DIJAMIN aman karena rantai merge menjalankan
  teachers/parents/children/classes DULU sebelum 3 tabel konten; jika target FK
  belum ada di cloud (mis. DB segar belum pernah dibuka app), push gagal → hanya
  `console.warn`, data tetap aman di localStorage (best-effort).
- Bucket Storage `photos` dibuat via SQL (`INSERT INTO storage.buckets ...`); kalau
  mau manual, lewat Storage UI → New bucket → `photos` → centang **Public**.
- Konvensi SQL: blok baru selalu **append** di bawah `supabase_schema_kbtk.sql`,
  jangan edit blok lama; update riwayat di `SUPABASE_SQL_GUIDE.md`.
- **BUG double-hash password (diperbaiki 2026-10-09):** kode sinkronisasi lama
  meng-hash `password` **tanpa cek** (`syncAccountToCloud()` & mapper
  `kbtk_user_accounts` di merge startup). Jika nilai lokal sudah berupa hash
  (hasil tarikan dari cloud pada sesi sebelumnya — mis. setelah BLOK 9 mengosongkan
  cloud), nilai di-hash **dua kali** (`sha256(sha256(pw))`) lalu ditarik kembali ke
  lokal → **pemilik password asli gagal login** (kasus nyata: akun `admin`).
  Perbaikan: helper **`toStoredPassword()`** (`src/utils/cloudAuth.js`) yang
  melewati hashing bila nilai sudah 64-hex, dipakai di ketiga titik hashing, dan
  `verifyPassword()` kini **mentoleransi** data double-hash lama (password asli
  tetap diverifikasi). Tes regresi: **`npm run test:auth`** (`scripts/test-cloudAuth.mjs`).
- **STATUS SUPABASE (per 2026-10-09): project TIDAK AKTIF / sudah tidak ada.**
  `yoypporcaweqqdfnaneyn.supabase.co` → **NXDOMAIN** (project lain `wthfvgqdthcyuysrmuzp`
  juga NXDOMAIN). DNS umum normal, jadi ini bukan masalah internet — project
  dihapus/paused permanen. Dampak: login cloud-first & merge dua arah tidak jalan;
  app berjalan **offline (localStorage)**. Tindakan: pulihkan project di dashboard
  Supabase → perbarui `.env` (URL + anon key) → jalankan ulang `supabase_schema_kbtk.sql`.
- Alat bantu diagnosa (opsional, boleh dihapus): `public/diag-auth.html` —
  menampilkan origin, `crypto.subtle`, isi `kbtk_db_v2` (username/role/tipe password),
  serta uji koneksi cloud. Ada tombol perbaikan akun bootstrap `admin/admin123`.

# ✅ STATUS FITUR & KELOLA DATA (Audit untuk Trial) — MBOIS

> Diperiksa langsung dari kode: `src/context/AppContext.jsx` (lapisan data + sinkron cloud),
> halaman-halaman UI, serta skema `supabase_schema_kbtk.sql` (tabel & RLS).
> Tanggal audit: 2026-10-09.

## 1. Ringkasan

- **Semua tab/menu yang tampil sudah berfungsi** (tidak ada tombol "hiasan").
- **Setiap tambah/edit/hapus langsung tersimpan** ke **localStorage** (langsung) dan
  **best-effort ke cloud Supabase** (butuh internet; kalau offline, data tetap aman lokal
  lalu dikirim ulang saat tersambung).
- Sejak pembaruan ini, **hampir semua konten punya tombol Hapus/Edit** —
  lihat tabel di bawah.
- Satu langkah wajib agar hapus/koreksi **tersinkron ke cloud**:
  jalankan **`supabase_patch_blok14_kelola_konten.sql`** di Supabase SQL Editor
  (idempotent, aman diulang). Tanpa file ini, penghapusan hanya berlaku di perangkat
  setempat dan bisa muncul kembali setelah sinkronisasi.

> ℹ️ **Catatan untuk fitur Bantuan MBOIS (tombol ❓ di dalam aplikasi):**
> bagian **A. Admin · B. Guru · C. Kepala Sekolah · D. Orang Tua** di bawah ini
> **hanya tampil untuk peran yang bersangkutan**. Jadi Guru tidak akan melihat audit
> Admin/Kepala Sekolah, dan Orang Tua tidak melihat audit Guru/Admin/Kepala Sekolah.
> Aturannya ada di `sectionRoles` pada `scripts/build-help-kb.mjs`.

## 2. Cara kerja penyimpanan (penting untuk ujicoba)

| Lapisan | Perilaku |
|---|---|
| **LocalStorage** (`kbtk_db_v1`) | Semua perubahan langsung tersimpan otomatis. Aplikasi tetap jalan saat offline. |
| **Cloud Supabase** | Setiap aksi `pushRow`, `deleteRow`, `mergeTable` mengirim/menarik data. Bila gagal → hanya muncul peringatan di console, aplikasi tetap normal. |
| **Sinkronisasi saat buka aplikasi** | `mergeTable()` menyatukan data lokal & cloud per tabel (mengisi yang belum ada, memperbarui yang sudah ada). |
| **Isolasi cabang** | Data dipisah per cabang; akun otomatis terikat ke cabangnya. |

## 3. Audit per fitur

Legenda: ✅ tersedia & tersimpan otomatis · ➖ sengaja tidak ada (bukan bug) · 🔄 ditambahkan pada pembaruan ini

### A. Admin
| Fitur | Tambah | Edit | Hapus |
|---|---|---|---|
| Akun guru/kepala sekolah | ✅ | ✅ | ✅ |
| Akun orang tua | ✅ | ✅ | ✅ |
| Data ananda + penautan ortu | ✅ | ✅ (via Edit akun) | ✅ |
| Broadcast | ✅ | ➖ | ✅ |
| Running text / pengumuman | ✅ (on/off) | ➖ | ✅ |
| **Jadwal harian** 🔄 | ✅ | ✅ | ✅ |
| **Menu snack** 🔄 | ✅ | ✅ | ✅ |
| Kegiatan/Event | ✅ | 🔄 | 🔄 |
| Prestasi | ✅ | 🔄 | 🔄 |
| Galeri | ✅ | 🔄 (judul/kategori) | 🔄 |

### B. Guru
| Fitur | Tambah | Edit | Hapus |
|---|---|---|---|
| Presensi siswa (harian) | ✅ (upsert) | ✅ (klik ulang) | ➖ |
| Upload KBM + foto (maks 5) | ✅ | 🔄 (placeholder: judul/deskripsi lewat `updateKbmActivity`) | 🔄 (ikut menghapus komentar) |
| Laporan harian + foto | ✅ (upsert per anak/tanggal) | ✅ (**kirim ulang** = menimpa) | 🔄 |
| Buku kenangan/dokumentasi | ✅ | 🔄 (`updateDocumentation`) | 🔄 |
| Bank CP/TP | ✅ | ✅ | ✅ |
| RPPH/RPPM (draft→FINAL, cetak) | ✅ | ✅ | ✅ |
| Tema P5 | ✅ | ✅ | ✅ |
| Asesmen 4 jenis + foto | ✅ | ➖ (buat ulang) | ✅ |
| Draft e-Rapor (salin/cetak) | ✅ (otomatis) | – | – |
| Jurnal mengajar | ✅ | ✅ | ✅ |
| Presensi guru MASUK/PULANG | ✅ | ✅ | ➖ |
| Program Kurikulum 1 tahun | ✅ | 🔄 | 🔄 |
| Evaluasi & Rapor siswa | ✅ (upsert) | ✅ (tanggal sama = koreksi) | 🔄 (Riwayat di halaman Evaluasi) |
| Komentar & emoji | ✅ | ➖ (emoji bisa diganti) | 🔄 (milik sendiri; Admin semua) |

### C. Kepala Sekolah
| Fitur | Tambah | Edit | Hapus |
|---|---|---|---|
| Bagikan Prota | ✅ | ➖ (bagikan versi baru) | 🔄 |
| Bagikan Adaptasi Kurikulum | ✅ | ➖ | 🔄 |
| Pipeline/checklist tugas | ✅ | ✅ (ubah status) | ✅ |
| Monitoring pekerjaan guru 7 hari | – (otomatis) | – | – |
| Ketepatan jadwal (✅ Tandai Hadir massal) | ✅ | ✅ | ➖ |
| Pencapaian akademik + Input/Edit evaluasi | ✅ | ✅ (tanggal sama) | ➖ (hapus dari halaman guru) |
| KPI guru + 🔔 Ingatkan | ✅ (buat tugas) | – | – |
| Supervisi & PKG (rubrik 16 indikator) | ✅ | ✅ | ✅ |
| Rubrik PKG (indikator) | ✅ | ➖ | ✅ |
| Kehadiran & jam kerja guru | ✅ | ✅ (timpa status) | ➖ |
| Ekspor CSV (9 dataset) | ✅ (unduh) | – | – |
| Inventaris | ✅ | ✅ (kondisi) | ✅ |
| BOP/LPJ | ✅ | ➖ | ✅ |

### D. Orang Tua
| Fitur | Tambah | Hapus |
|---|---|---|
| Emoji + komentar (KBM, kenangan, laporan harian, galeri) | ✅ | 🔄 (milik sendiri) |
| Like/apresiasi KBM | ✅ (toggle) | ✅ (toggle ulang) |
| Motivasi/respon untuk wali kelas | ✅ | ➖ |
| Tanda "sudah dibaca" (guru) | ✅ | – |

## 4. Data yang memang read-only (bukan bug)

| Data | Keterangan |
|---|---|
| Jadwal harian & menu snack (versi lama) | Sebelumnya hanya ada di kode; **kini bisa dikelola Admin** (tab *Jadwal* & *Snack*) 🔄 |
| Direktori guru (`/teachers`) | Profil guru diisi Admin; halaman ini hanya menampilkan |
| Kalender akademik | Bawaan sistem (belum ada UI pengelolaan) |
| Daftar chat | Percakapan ikut data yang ada; belum ada tombol "buat percakapan baru" |
| Presensi siswa (hapus) | Tidak dihapus agar riwayat kehadiran tetap utuh (koreksi cukup ubah status) |

## 5. Cara memverifikasi sendiri setelah deploy (5 menit)

1. Login `guru` → **Upload KBM** 1 postingan → **Hapus** postingan itu → **refresh (F5)** →
   postingan harus **tetap hilang** (bukti sinkron ke cloud; jalankan BLOK 14 lebih dulu).
2. Login `admin` → tab **Jadwal** → tambah 1 kegiatan → **Koreksi** jamnya → **Hapus**.
3. Login `ortu` → beri **emoji + komentar** pada KBM → login `guru` → badge **🔔 respon** →
   **Tandai Dibaca** → refresh → badge tidak kembali.
4. Login `kepsek` → **Bagikan Prota** → dokumen muncul di dashboard `guru` → **Hapus Prota**.
5. Login `guru` → **Evaluasi** anak → cek kartu **Riwayat Evaluasi & Rapor** → coba **🗑️**.

## 6. Catatan sebelum trial dibuka lebih luas

| Hal | Tindakan |
|---|---|
| Policy cloud | Masih `USING (TRUE)` (terbuka) — cukup untuk trial internal; perketat sebelum data nyata |
| Hapus data dummy | Hapus manual dari tab admin, atau jalankan blok reset terpisah |
| Ganti password demo | Tab **Pengguna → ✏️ Edit → Password baru** |
| Backup | Unduh CSV dari **Ekspor** secara berkala (data lokal bisa hilang bila browser dibersihkan) |

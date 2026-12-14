# 👥 DAFTAR AKUN DEMO UNTUK ADMIN — MBOIS (UJICOBA / EVALUASI)

Dokumen ini untuk dibagikan ke admin/guru/kepala sekolah yang akan mencoba aplikasi.
Semua akun di bawah **sudah aktif dan sudah terverifikasi** (hash password cocok, role & cabang benar).

| | |
|---|---|
| Aplikasi (MBOIS) | `http://localhost:5173` (lokal) — atau **isi link hosting di sini:** `https://.........................netlify.app` |
| Tanggal pembagian | .................... |
| Pendamping / PIC | .................... |

> **Cara login:** buka link di atas → isi **Username / ID Akun** + **Kata Sandi** → tekan **Masuk Aplikasi**.
> Username tidak membedakan huruf besar/kecil. Password **harus** sama persis (termasuk angka).

---

## 1. Daftar akun

| Peran | Username | Password | Siapa / keterangan | Cabang |
|---|---|---|---|---|
| **Admin** | `admin` | `admin123` | Administrator Sekolah — kelola akun, broadcast, jadwal, snack, kegiatan, prestasi, galeri | Islam Plus Arjuna |
| **Kepala Sekolah** | `kepsek` | `kepsek123` | H. Ahmad Fauzi, S.Pd — Prota, tugas guru, KPI, supervisi/PKG, ekspor, inventaris/BOP | Islam Plus Arjuna |
| **Kepala Sekolah** | `kepsek-alam` | `kepsek123` | Ibu Ratna Dewi, M.Pd — fungsi sama, cabang berbeda | Alam Arjuna |
| **Guru** (TK-A) | `guru` | `guru123` | Bunda Sari, S.Pd.AUD — wali kelas TK-A, 2 anak | Islam Plus Arjuna |
| **Guru** (TK-B) | `gurub` | `gurub123` | Bunda Rina, S.Pd — wali kelas TK-B | Islam Plus Arjuna |
| **Guru** (KB Ceria) | `guruc` | `guruc123` | Bunda Maya, A.Md.Keb — wali kelas KB Ceria | Islam Plus Arjuna |
| **Guru** (TK-A) | `guru5` | `guru5pass123` | Bunda Laila, S.Pd.AUD — wali kelas TK-A | Alam Arjuna |
| **Orang Tua** | `ortu` | `ortu123` | Ibu Fatimah Wulandari — **2 anak**: Azzam Habibi (TK-A) & Aisyah Humaira (KB Ceria) | Islam Plus Arjuna |
| **Orang Tua** | `ortu2` | `ortu123` | Ibu Dewi Maharani — 1 anak: Nayla Putri Salsabila (TK-A) | Islam Plus Arjuna |
| **Orang Tua** | `ortu3` | `ortu123` | Ibu Mega Puspita — 1 anak: Bilal Ramadhan (TK-A) | Alam Arjuna |

### Anak yang datanya sudah tersedia

| Anak | Panggilan | Kelas | Orang tua (akun) | Wali kelas (akun) |
|---|---|---|---|---|
| Azzam Habibi | Azzam | TK-A | `ortu` | `guru` |
| Aisyah Humaira | Aisyah | KB Ceria | `ortu` | `guruc` |
| Nayla Putri Salsabila | Nayla | TK-A | `ortu2` | `guru` |
| Rafif Alfarizi | Rafif | TK-B | `iburatna` / `ratna123` | `gurub` |
| Salma Zahra Nurramadhani | Salma | TK-B | `pakhendra` / `hendra123` | `gurub` |
| Bilal Ramadhan | Bilal | TK-A (Alam Arjuna) | `ortu3` | `guru5` |

> ℹ️ Aplikasi **tidak** punya login khusus anak. Data anak otomatis menghubungkan akun **guru** dengan akun **orang tua**.

---

## 2. Tugas ujicoba per peran (±15 menit tiap peran)

### A. Admin (`admin`)
1. Tab **Pengguna**: buat 1 akun guru baru + 1 anak baru (uji penautan ke orang tua) → lalu **✏️ Ubah** dan **🗑️ Hapus** untuk memastikan berfungsi.
2. Tab **Jadwal** & **Snack**: tambah 1 baris → **✏️ Ubah** → **🗑️ Hapus**.
3. Tab **Broadcast / Pengumuman (running text) / Kegiatan / Prestasi / Galeri**: tambah satu item di tiap tab, lalu uji **Ubah & Hapus** pada Kegiatan, Prestasi, dan Galeri.
4. Uji tombol **pindah cabang** di navbar (Islam Plus ↔ Alam Arjuna) → data harus terpisah.

### B. Kepala Sekolah (`kepsek` / `kepsek-alam`)
1. **📤 Bagikan Prota** + **🔄 Bagikan Adaptasi Kurikulum** → cek muncul di dashboard guru.
2. **+ Tugas** di Pipeline → ubah status **Belum → Proses → Selesai**.
3. **📊 Supervisi, PKG & KPI**: cek KPI 5 indikator → tekan **🔔 Ingatkan** → isi **Supervisi** (pilih guru, skor 1–4) → **Cetak**.
4. **Ketepatan Jadwal Hari Ini**: tekan **✅ Tandai Hadir** pada kelas yang belum lengkap.
5. **Update Pencapaian Akademik**: **✏️ Input/Edit** evaluasi satu anak.
6. **📤 Ekspor, Inventaris & BOP**: unduh **CSV Data Siswa (Dapodik)** → catat 1 Inventaris + 1 BOP.
7. Kartu **Prota & Adaptasi Kurikulum Terkirim**: uji **🗑️ Hapus**.

### C. Guru (`guru` / `gurub` / `guruc` / `guru5`)
1. Isi **Presensi Siswa** hari ini untuk semua anak.
2. **📸 Upload KBM**: 1 foto + judul + deskripsi.
3. **💌 Laporan Harian** untuk satu anak (mood, makan, tidur, toilet, kegiatan, foto).
4. **📔 Buku Kenangan**: kirim 1 foto momen.
5. **Perencanaan → RPPH**: susun cepat lalu **✅ Tandai FINAL** (uji juga **🖨️ Cetak**).
6. **Asesmen**: simpan 1 catatan anekdot.
7. **Jurnal & Jam**: **Presensi MASUK** → isi 1 sesi jurnal → **Presensi PULANG**.
8. **Evaluasi**: isi indikator + catatan → **Simpan** → cek kartu **Riwayat Evaluasi & Rapor**.
9. Klik **nama anak** di kartu presensi → di halaman ananda uji **🗑️ Hapus** laporan/buku kenangan.

### D. Orang Tua (`ortu` / `ortu2` / `ortu3`)
1. Baca **Laporan Hari Ini** (mood, makan, tidur, toilet, foto) → beri **emoji + komentar**.
2. **Feed KBM**: tekan **❤️ Apresiasi** dan tulis komentar.
3. **Rapor → tab Berkala**: baca evaluasi → tulis **motivasi** → **Kirim**.
4. Buka **Buku Kenangan**, **Info Sekolah** (Kurikulum/Prestasi/Galeri), dan **Chat Guru**.
5. Khusus `ortu` (punya 2 anak): uji **pemilih anak** di navbar.

### E. Uji lintas perangkat (paling penting)
- Login `ortu` di **HP** dan `guru` di **laptop** → laporan & komentar harus saling terlihat.
- Tambah sesuatu (KBM/komentar) lalu **refresh** → data tetap ada.
- Hapus sesuatu lalu **refresh** → harus tetap terhapus (bukti sinkron ke cloud).

---

## 3. Lembar penilaian (isi kolom “Temuan”)

| No | Aspek | Pertanyaan kunci | Temuan / catatan |
|---|---|---|---|
| 1 | Kemudahan login | Apakah login lancar di HP & laptop? | |
| 2 | Kecepatan | Apakah halaman berat/lambat saat banyak foto? | |
| 3 | Kelengkapan fitur | Adakah kebutuhan kerja harian yang belum ada menunya? | |
| 4 | Alur kerja guru | Apakah urutan presensi → KBM → laporan → asesmen sudah masuk akal? | |
| 5 | Data tersimpan | Apakah data aman saat refresh / ganti perangkat? | |
| 6 | Laporan ke orang tua | Apakah informasi untuk orang tua sudah cukup? | |
| 7 | Cetak & ekspor | Apakah RPPH/Rapor/KPI/Inventaris & CSV bisa dicetak/unduh? | |
| 8 | Tampilan (HP) | Apakah tombol & tulisan nyaman dibaca di HP? | |
| 9 | Istilah | Apakah istilah (CP/TP/RPPH/BSB-BSH-MB-BB/PKG) dipahami? | |
| 10 | Keamanan data | Perlukah pembatasan (mis. hanya kepsek yang boleh hapus)? | |

**Cara melaporkan temuan:** tulis **peran + halaman/menu + tombol + apa yang terjadi** (sertakan **tangkapan layar** bila ada) → kirim ke PIC.

---

## 4. Catatan penting (mohon dibaca sebelum mencoba)

1. Ini **data contoh/trial** — semua pengguna melihat data yang sama dan boleh menambah/menghapus untuk uji coba.
2. **Jangan disebar ke publik** (di luar tim evaluasi): link & password demo masih terbuka.
3. **Jangan memasukkan data anak sungguhan** (nama/alamat/foto nyata) sampai keamanan akses (RLS) diperketat.
4. Jangan mengubah password akun orang lain tanpa memberi tahu PIC.
5. Jika situs tidak bisa dibuka karena “tertidur” (paket Free Supabase auto-pause setelah 7 hari tanpa diakses) → hubungi PIC untuk membangunkannya.

---

## 5. Teks siap kirim WhatsApp/Telegram (salin-tempel)

```text
*UJICOBA APLIKASI MBOIS (Manajemen Belajar & Operasional Interaktif Sekolah)*

Link: https://.........................netlify.app

Akun uji coba (pilih sesuai peran Anda):
1) Admin          : admin        / admin123
2) Kepala Sekolah : kepsek       / kepsek123      (cabang 2: kepsek-alam / kepsek123)
3) Guru TK-A      : guru         / guru123        (TK-B: gurub/gurub123, KB Ceria: guruc/guruc123)
4) Orang Tua      : ortu         / ortu123        (ortu2/ortu123, ortu3/ortu123)

Langkah cepat:
- Admin   : tab Pengguna (buat/ubah/hapus akun + anak), Jadwal & Snack, Kegiatan, Prestasi, Galeri
- Kepsek  : Bagikan Prota, +Tugas, KPI & Ingatkan, Supervisi/PKG, Tandai Hadir, Ekspor CSV
- Guru    : Presensi > Upload KBM > Laporan Harian > Buku Kenangan > RPPH > Asesmen > Jurnal & Jam
- Ortu    : baca Laporan Hari Ini, beri emoji/komentar, kirim motivasi di menu Rapor

Mohon catat temuan (peran + menu + tombol + kejadian) dan kirim ke PIC, sertakan tangkapan layar bila ada.
Terima kasih!
```

---

## 6. Setelah masa ujicoba selesai

| Tindakan | Cara |
|---|---|
| Ganti password akun demo | Admin → tab **Pengguna** → **✏️ Ubah** → isi *Password baru* |
| Hapus akun uji coba | Admin → **🗑️** pada baris akun, atau SQL: `DELETE FROM kbtk_user_accounts WHERE id LIKE 'acc-demo-%'` |
| Bersihkan data uji (KBM/laporan contoh) | Hapus lewat tombol **🗑️** di masing-masing menu (tersinkron ke cloud) |
| Perketat keamanan | Ganti policy `USING (TRUE)` menjadi pemeriksaan role — lihat `06-STATUS-FITUR.md` |
| Panduan lebih rinci per peran | `01-PANDUAN-GURU.md`, `02-PANDUAN-KEPALA-SEKOLAH.md`, `03-PANDUAN-ORANGTUA.md`, `04-PANDUAN-ADMIN.md` |



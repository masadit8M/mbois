# 🔑 AKUN DEMO UNTUK TRIAL — MBOIS

> 📤 **Mau dibagikan ke admin/tim?** Pakai versi siap-kirim:
> **`07-AKUN-DEMO-UNTUK-ADMIN.md`** (berisi daftar akun + tugas uji per peran +
> lembar penilaian + teks siap kirim WhatsApp).

> Untuk keperluan ujicoba (trial) di hosting. Semua akun di bawah sudah **terhubung
> ke data contoh** (kelas, anak, laporan harian, KBM, evaluasi) sehingga begitu login
> layar tidak kosong.

## 1. Daftar akun

| Peran | Username | Password | Terhubung ke | Cabang |
|---|---|---|---|---|
| **Admin** | `admin` | `admin123` | Administrator Sekolah | Islam Plus Arjuna |
| **Kepala Sekolah** | `kepsek` | `kepsek123` | H. Ahmad Fauzi, S.Pd | Islam Plus Arjuna |
| **Kepala Sekolah** (cabang 2) | `kepsek-alam` | `kepsek123` | Ibu Ratna Dewi, M.Pd | Alam Arjuna |
| **Guru** (TK-A) | `guru` | `guru123` | Bunda Sari, S.Pd.AUD • 2 anak | Islam Plus Arjuna |
| **Guru** (TK-B) | `gurub` | `gurub123` | Bunda Rina, S.Pd • 2 anak | Islam Plus Arjuna |
| **Guru** (KB Ceria) | `guruc` | `guruc123` | Bunda Maya, A.Md.Keb • 1 anak | Islam Plus Arjuna |
| **Guru** (TK-A cabang 2) | `guru5` | `guru5pass123` | Bunda Laila, S.Pd.AUD • 1 anak | Alam Arjuna |
| **Orang Tua** (2 anak) | `ortu` | `ortu123` | Ibu Fatimah Wulandari | Islam Plus Arjuna |
| **Orang Tua** | `ortu2` | `ortu123` | Ibu Dewi Maharani | Islam Plus Arjuna |
| **Orang Tua** (cabang 2) | `ortu3` | `ortu123` | Ibu Mega Puspita | Alam Arjuna |

### Anak (data, bukan akun login)
| Anak | Panggilan | Kelas | Orang tua | Wali kelas |
|---|---|---|---|---|
| Azzam Habibi | Azzam | TK-A | `ortu` (Ibu Fatimah) | `guru` (Bunda Sari) |
| Aisyah Humaira | Aisyah | KB Ceria | `ortu` (Ibu Fatimah) | `guruc` (Bunda Maya) |
| Nayla Putri Salsabila | Nayla | TK-A | `ortu2` (Ibu Dewi) | `guru` (Bunda Sari) |
| Rafif Alfarizi | Rafif | TK-B | `iburatna`/`ratna123` | `gurub` (Bunda Rina) |
| Salma Zahra Nurramadhani | Salma | TK-B | `pakhendra`/`hendra123` | `gurub` (Bunda Rina) |
| Bilal Ramadhan | Bilal | TK-A (Alam Arjuna) | `ortu3` (Ibu Mega) | `guru5` (Bunda Laila) |

> ℹ️ Aplikasi **tidak** memiliki login untuk anak (peran hanya: Admin, Kepala Sekolah, Guru,
> Orang Tua). Data anak dipakai sebagai penghubung antara akun guru dan orang tua.

### Akun bawaan lain (opsional, username panjang)
`bundasari/sari123` · `bundarina/rina123` · `bundamaya/maya123` · `bundalaila/laila123` ·
`bundaning/nining123` · `bundahesti/hesti123` · `bundawulan/wulan123` · `bundarahma/rahma123` ·
`ibufatimah/fatimah123` · `ibudewi/dewi123` · `iburatna/ratna123` · `pakhendra/hendra123` ·
`ibumega/mega123` · `pakdedi/dedi123` · `ibularas/laras123` · `pakfajar/fajar123` ·
`ibukartika/kartika123` · `kepsek-ip/kepsek123` · `kepsek-alam/kepsek123`

---

## 2. Skenario ujicoba yang disarankan (urut)

1. **Login `guru` / `guru123`**
   - Beranda: isi **Presensi Siswa** (Azzam, Nayla) → **Upload KBM** 1 foto → **Laporan Harian** Azzam.
   - **Perencanaan**: buat RPPH lalu **Tandai FINAL**; **Asesmen**: simpan 1 anekdot.
   - **Jurnal & Jam**: **Presensi MASUK** → isi 1 sesi jurnal → presensi **PULANG**.
   - **Evaluasi**: pilih Azzam → isi 4 indikator → **Simpan Evaluasi & Rapor Siswa**.
2. **Login `ortu` / `ortu123`** (perangkat/browser lain, mis. HP)
   - Dashboard: **Laporan Hari Ini** (mood, makan, tidur, toilet, foto) → beri **emoji + komentar**.
   - **Rapor**: tab *Berkala* → tulis **motivasi** → **Kirim**.
   - **Kenangan**, **Info Sekolah**, **Chat Guru** → kirim 1 pesan.
3. **Login `guru` lagi** → buka kartu KBM/ananda → badge **🔔 respon** → **Tandai Dibaca**.
4. **Login `kepsek` / `kepsek123`**
   - Bagikan **Prota** + **Adaptasi Kurikulum** → cek muncul di dashboard `guru`.
   - **+ Tugas** di Pipeline → ubah status dari sisi guru.
   - **Supervisi, PKG & KPI**: KPI 5 indikator → **🔔 Ingatkan** → isi **Supervisi** (`guru`, skor 1–4) → **Cetak**.
   - **Ekspor**: pilih dataset **Data Siswa (Dapodik)** → **Unduh CSV**; catat 1 **Inventaris** & 1 **BOP**.
   - **Ketepatan Jadwal**: **✅ Tandai Hadir** untuk kelas yang belum lengkap.
5. **Login `admin` / `admin123`**
   - Tab **Pengguna**: tambah 1 akun guru/ortu + 1 **ananda** (uji penautan), lalu **edit** & **hapus**.
   - Tab **Broadcast / Pengumuman / Kegiatan / Prestasi / Galeri** → tambah 1 item tiap tab.
6. **Uji lintas perangkat**: buka dengan browser berbeda/HP → login akun yang sama → data
   harus ikut terlihat (bukti sinkronisasi cloud).

---

## 3. Cara mengisi akun demo ke cloud (opsional)

Aplikasi **sudah otomatis** mengirim akun demo ini ke cloud saat dibuka (sinkron lokal→cloud).
Bila ingin memastikan akun ada di cloud sejak awal:

1. Buka **Supabase → SQL Editor → New query**.
2. Tempel seluruh isi **`supabase_seed_demo.sql`** → **Run** → harus muncul
   *“Success. No rows returned”* (query verifikasi di bagian akhir menampilkan daftar akun).
3. File ini **idempotent & aman** (upsert, tidak menghapus data lain).

> ⚠️ **Penting untuk trial:** jalankan juga **`supabase_patch_blok14_kelola_konten.sql`**
> agar tombol **Hapus/Koreksi** (KBM, Buku Kenangan, Laporan Harian, Event, Prestasi,
> Galeri, Kurikulum, Evaluasi, Prota, Adaptasi) **tersinkron ke cloud**, serta mengaktifkan
> tabel baru **Jadwal Harian** & **Menu Snack**. Detail: `06-STATUS-FITUR.md`.
>
> ⚠️ **Jalankan tiap file SQL secara TERPISAH** (satu file = satu kali Run). Bila dua file
> ditempel dalam satu query dan salah satu gagal, seluruh perintah akan dibatalkan (rollback).

---

## 3b. Jika muncul error “duplicate key … username_key”

Contoh pesan:
```
ERROR: 23505: duplicate key value violates unique constraint "kbtk_user_accounts_username_key"
DETAIL: Key (username)=(kepsek) already exists.
```

**Artinya:** username `kepsek` sudah dipakai baris lain dengan **ID berbeda**
(mis. baris lama `acc-ks-ip` yang usernamenya pernah diubah menjadi `kepsek`).

**Sudah diperbaiki di `supabase_seed_demo.sql` versi terbaru (versi 3)** — file itu kini memakai
perintah sederhana `INSERT ... ON CONFLICT (username) DO UPDATE`, jadi:

- kalau username sudah ada → baris itu **diperbarui** (tidak error);
- kalau belum ada → baris **baru dibuat**.

Versi 3 juga **hanya memakai karakter ASCII** (tanpa garis kotak/em-dash) supaya tidak rusak
saat disalin ke SQL Editor. Cukup **jalankan ulang** file-nya.

Bila masih muncul, cek dulu baris yang bentrok:
```sql
SELECT id, username, role FROM kbtk_user_accounts
WHERE username IN ('admin','kepsek','kepsek-alam','guru','gurub','guruc','guru5','ortu','ortu2','ortu3');
```
Solusi bila ada duplikat: hapus salah satu (mis. `DELETE FROM kbtk_user_accounts WHERE id = 'acc-demo-kepsek';`)
atau ubah usernamenya, lalu jalankan ulang file seed.

### Membuat hash password sendiri (untuk akun tambahan)
```bash
node scripts/hashPassword.mjs            # cetak hash untuk semua akun demo
node scripts/hashPassword.mjs rahasia123 # hash untuk satu password
```

---

## 4. Sebelum trial dibuka ke publik — checklist singkat

| Hal | Tindakan |
|---|---|
| Password demo | Ganti (tab **Pengguna → ✏️ Edit**, kolom *Password baru*) atau hapus akun demo |
| Kebijakan akses cloud (RLS) | Saat ini `USING (TRUE)` (terbuka) — cukup untuk trial internal, **perlu diperketat sebelum data nyata** |
| Kunci anon Supabase | Sudah publik di bundle (wajar untuk anon key), tetapi jangan pernah menaruh *service key* |
| Data dummy | Hapus dari tab admin bila tidak ingin contoh ikut tampil (atau jalankan blok reset terpisah) |
| Free tier | DB 500 MB & Storage 1 GB; aplikasi otomatis mengompres foto (±150 KB) agar hemat |
| Auto-pause | Proyek Free “tidur” bila 7 hari tidak diakses → buka aplikasi sekali agar hidup lagi |

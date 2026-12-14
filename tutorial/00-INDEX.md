# 📚 PANDUAN PEMAKAIAN MBOIS

**MBOIS — Manajemen Belajar & Operasional Interaktif Sekolah**
Aplikasi KB-TK (2 cabang: *Islam Plus Arjuna* & *Alam Arjuna*) berbasis Kurikulum Merdeka PAUD.

| | |
|---|---|
| Versi dokumen | 1.0 (draft untuk dikoreksi) |
| Tanggal | 2026-10-09 |
| Cakupan | Peran **Kepala Sekolah**, **Guru**, **Orang Tua** (+ lampiran Admin) |
| Alamat aplikasi | `http://localhost:5173` (lokal) atau alamat server sekolah |

---

## 📂 Daftar dokumen

| File | Untuk | Isi |
|---|---|---|
| `00-INDEX.md` | semua | Pengantar, cara login, istilah, catatan penting |
| `01-PANDUAN-GURU.md` | Guru / Wali Kelas | Presensi, KBM, laporan harian+foto, buku kenangan, perencanaan (CP/TP/RPPH/P5), asesmen & e-Rapor, jurnal & jam kerja, kurikulum, evaluasi, chat, galeri |
| `02-PANDUAN-KEPALA-SEKOLAH.md` | Kepala Sekolah | Prota, adaptasi kurikulum, pipeline tugas, monitoring guru, ketepatan jadwal, capaian akademik, KPI, supervisi & PKG, kehadiran guru, ekspor/inventaris/BOP |
| `03-PANDUAN-ORANGTUA.md` | Orang Tua / Wali | Laporan harian + emoji/komentar, buku kenangan, KBM feed, rapor & evaluasi, info sekolah, chat guru |
| `04-PANDUAN-ADMIN.md` | Admin Sekolah | Buat akun guru/ortu/anak, tautkan anak↔ortu, broadcast, running text, event, prestasi, galeri |
| `05-AKUN-DEMO.md` | semua (trial) | **Akun demo** siap pakai + skenario ujicoba + checklist sebelum publik |
| `06-STATUS-FITUR.md` | semua | **Audit status** tambah/edit/hapus tiap fitur + cara verifikasi sinkron cloud |
| `07-AKUN-DEMO-UNTUK-ADMIN.md` | tim evaluasi/admin | **Siap dibagikan**: daftar akun demo, tugas uji per peran, lembar penilaian, teks WhatsApp |

---

## 1. Cara Masuk (Login)

1. Buka aplikasi → halaman **Login** muncul otomatis.
2. Isi **Username / ID Akun** dan **Kata Sandi** → tekan **Masuk Aplikasi**.
3. Sistem otomatis mengarahkan ke dashboard **sesuai peran akun** (Admin / Kepala Sekolah / Guru / Orang Tua).
4. Lupa keluar? Tekan ikon ⎋ (panah keluar) di pojok kanan atas navbar.

### Keterangan isian login

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Username / ID Akun** | ✅ | ID unik akun yang dibuat Admin (mis. `bundasari`, `ibufatimah`). Tidak membedakan huruf besar/kecil. |
| **Kata Sandi** | ✅ | Sandi akun. Disimpan berbentuk *hash* (aman), bukan teks biasa. |
| Tombol **Masuk Aplikasi** | – | Memeriksa akun ke cloud (Supabase) lebih dulu; bila jaringan mati otomatis memakai data lokal. Muncul tulisan *“Memeriksa akun…”* saat proses. |

> 💡 **Catatan:** akun paket Free akan otomatis "tidur" bila aplikasi tidak dibuka **7 hari berturut-turut** → pada hari libur panjang, minta Admin/Kepsek membuka aplikasi sekali agar layanan tetap hidup.

---

## 2. Peta Menu per Peran

| Peran | Menu bawah (mobile) | Halaman utama |
|---|---|---|
| **Kepala Sekolah** | Beranda · Pesan · Galeri · Guru | `/principal/dashboard` + kartu **Menu MBOIS** (Supervisi/PKG & KPI, Ekspor & Inventaris/BOP, Bank CP/TP & RPPH, Jurnal & Jam Kerja) |
| **Guru** | Beranda · Kurikulum · Evaluasi · Chat · Galeri | `/teacher/dashboard` (Menu Cepat: Upload KBM, Laporan Harian, Buku Kenangan, Perencanaan, Asesmen, Jurnal & Jam) |
| **Orang Tua** | Beranda · Rapor · Kenangan · Chat · Guru | `/parent/dashboard` |
| **Admin** | Dashboard · Kurikulum · Pesan · Galeri · Guru | `/admin/dashboard` (tab: Ringkasan, Pengguna, Broadcast, Running Text, Event, Prestasi, Galeri) |

Di navbar atas ada **🏫 pemilih cabang** (Admin) dan **pemilih anak** (Orang Tua bila punya lebih dari 1 anak).

---

## 3. Istilah yang dipakai aplikasi

| Istilah | Arti |
|---|---|
| **CP** | Capaian Pembelajaran (dari Kemdikbudristek, 3 elemen: NABP, Jati Diri, Literasi/STEAM) |
| **TP** | Tujuan Pembelajaran — rumusan yang dipilih guru dari CP |
| **ATP** | Alur Tujuan Pembelajaran — susunan TP per semester (bisa dicetak) |
| **RPPH / RPPM** | Rencana Pelaksanaan Pembelajaran Harian / Mingguan (Modul Ajar) |
| **P5** | Projek Penguatan Profil Pelajar Pancasila (di sini diisi tema kearifan lokal Malang) |
| **BB / MB / BSH / BSB** | Belum Berkembang · Mulai Berkembang · Berkembang Sesuai Harapan · Berkembang Sangat Baik |
| **4 asesmen wajib** | Catatan Anekdot · Lembar Ceklis · Hasil Karya · Foto Berseri |
| **PKG** | Penilaian Kinerja Guru (supervisi kepala sekolah, skor 1–4) |

---

## 4. Catatan penting yang berlaku di semua peran

1. **Data tersimpan otomatis** (localStorage + cloud Supabase). Bila internet/cloud tidak aktif, aplikasi tetap jalan dan data dikirim ulang saat tersambung.
2. **Hanya perangkat & cabang yang sama** yang saling melihat data; data dipisah per cabang (Islam Plus / Alam Arjuna).
3. **Foto otomatis dikompresi** (maks 720px, ±150 KB) supaya hemat kuota orang tua & hemat penyimpanan cloud (paket Free 1 GB). Disarankan **foto, bukan video** (1 video 10 MB ≈ 80 foto).
4. **Tombol cetak memakai jendela baru** → jika cetak tidak muncul, izinkan **popup** untuk alamat aplikasi ini.
5. **Beberapa data belum punya tombol hapus** (Event, Prestasi, komentar orang lain). Data bisa dikoreksi dengan menambah ulang / menghubungi Admin. **Dokumen kurikulum** (Prota, **ATP-CP**, **KSP**) dan **Adaptasi Kurikulum** sudah bisa dihapus dari dashboard Kepala Sekolah (**🗑️**).
6. **Emoji + komentar orang tua** hanya ada pada postingan ber-target orang tua: **KBM**, **Buku Kenangan**, **Laporan Harian**, **Galeri**.
7. **Mode 2 bahasa visual**: warna ungu `#7B2FBE` = aksi utama (simpan/kirim/bagikan).

---

## 5. Bantuan cepat (troubleshooting)

| Masalah | Penyebab umum | Solusi |
|---|---|---|
| Login gagal "username/password salah" | Salah ketik / akun belum dibuat Admin | Periksa ejaan; minta Admin membuatkan akun |
| Foto tidak muncul (placeholder "Belum ada foto") | Cloud tidak tersambung saat unggah | Sambungkan internet, ulangi unggah; data teks tetap aman |
| Tombol cetak tidak bereaksi | Popup diblokir browser | Izinkan popup untuk alamat aplikasi, coba lagi |
| Data tidak muncul di perangkat lain | Belum sinkron / beda cabang | Buka ulang aplikasi (refresh) pada kedua perangkat; pastikan cabang sama |
| Halaman putih setelah update | Perlu muat ulang berkas baru | Tekan `Ctrl + Shift + R` |

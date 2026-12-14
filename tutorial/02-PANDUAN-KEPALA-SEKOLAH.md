# 👨‍💼 PANDUAN KEPALA SEKOLAH — MBOIS

> Semua langkah memakai akun **Kepala Sekolah**. Dashboard: `http://localhost:5173/principal/dashboard`
> Lihat juga: `00-INDEX.md` (login, istilah, catatan umum) dan `06-STATUS-FITUR.md` (audit tambah/edit/hapus).
>
> 🆕 **Pembaruan:** kartu **“Prota, ATP-CP & KSP Terkirim”** di dashboard memuat semua dokumen
> yang sudah dibagikan + tombol **🗑️ Hapus Dokumen / Hapus Adaptasi**.
>
> 🆕 **Tiga tombol upload (Blok 15):** header dashboard kini punya **📤 Upload Prota**,
> **📤 Upload ATP-CP**, dan **📤 Upload KSP** — masing-masing membuka form unggah sendiri
> (satu dokumen per form). Guru membacanya di kartu **🎓 Program & Arahan Kepala Sekolah**
> dengan badge jenis dokumennya. Jalankan `supabase_patch_blok15_prota_atp_cp_ksp.sql` sekali
> agar jenis dokumen tersinkron ke cloud.
>
> Admin juga kini dapat mengelola **Jadwal Harian** & **Menu Snack** dari tab admin
> (menggantikan data statis). Jalankan `supabase_patch_blok14_kelola_konten.sql` sekali agar
> penghapusan tersebut tersinkron ke cloud.

## Daftar isi
| Kode | Fitur | Halaman |
|---|---|---|
| A | Dashboard & **Menu MBOIS** | `/principal/dashboard` |
| B | Upload **Prota** · **ATP-CP** · **KSP** | tombol di header dashboard |
| C | Bagikan **Rencana Adaptasi Kurikulum** | modal dashboard |
| D | **Pipeline / Checklist Tugas Guru** | dashboard |
| E | **Pemantauan Pekerjaan Guru 7 Hari** | dashboard |
| F | **Ketepatan Jadwal Hari Ini** per kelas | dashboard |
| G | **Update Pencapaian Akademik** per kelas (+ input/edit evaluasi) | dashboard |
| H | **Monitoring, Supervisi & PKG** (KPI guru, rubrik, kehadiran) | `/principal/supervision` |
| I | **Ekspor Administrasi, Inventaris & BOP** | `/export-center` |
| J | Chat · Galeri · Direktori Guru | `/messages`, `/gallery`, `/teachers` |

---

## A. Dashboard & Menu MBOIS

**Langkah**
1. Login sebagai Kepala Sekolah → masuk `/principal/dashboard`.
2. Bagian atas: kartu statistik cabang (jumlah guru, siswa, kelas, dst.) dan **3 tombol upload**: **📤 Upload Prota**, **📤 Upload ATP-CP**, dan **📤 Upload KSP**.
3. Kartu **🧩 Menu MBOIS** berisi 4 pintasan:

| Tombol | Menuju | Kegunaan |
|---|---|---|
| 📊 **Supervisi, PKG & KPI Guru** | `/principal/supervision` | KPI kelengkapan administrasi guru, rubrik supervisi/PKG, kehadiran & jam kerja |
| 📤 **Ekspor, Inventaris & BOP** | `/export-center` | Unduh CSV (Dapodik), inventaris sekolah, catatan BOP/LPJ |
| 🗂️ **Bank CP/TP & RPPH** | `/teacher/planning` | Membaca/menyusun CP–TP dan RPPH (bisa ikut mengisi) |
| 🕒 **Jurnal & Jam Kerja Guru** | `/teacher/journal` | Melihat/mengisi jurnal mengajar (jam kerja guru) |

4. Di bawahnya berurutan: **Checklist / Pipeline Tugas Guru**, **Pemantauan Pekerjaan Guru — 7 Hari Terakhir**, **Ketepatan Jadwal Hari Ini**, **Update Pencapaian Akademik per Kelas**.

> 💡 Semua data di dashboard **terpisah per cabang**. Tombol pemilih cabang berada di navbar untuk akun yang punya akses lebih dari satu cabang.

---

## B. Upload Prota, ATP-CP & KSP

Dokumen kurikulum diunggah lewat **3 tombol terpisah** di header dashboard (bukan satu modal berisi banyak lampiran):

| Tombol | Dokumen | Folder cloud |
|---|---|---|
| **📤 Upload Prota** | Program Tahunan | `prota` |
| **📤 Upload ATP-CP** | Alur Tujuan Pembelajaran & Capaian Pembelajaran | `atp-cp` |
| **📤 Upload KSP** | Kurikulum Satuan Pendidikan | `ksp` |

**Langkah**
1. Dashboard → tekan salah satu tombol, mis. **📤 Upload Prota** (tombol menyamping ke bawah di kanan header).
2. Judul form ikut berubah mengikuti tombolnya — contoh: *“📤 Upload Prota — Program Tahunan”*.
3. Isi form → tombol **Bagikan** (berubah *“Mengunggah…”* saat file dikirim ke cloud).
4. Dokumen langsung muncul di dashboard **setiap guru** pada kartu **🎓 Program & Arahan Kepala Sekolah**, lengkap dengan badge jenis dokumen dan tautan **📎** untuk membuka file.
5. Tombol **Batal** menutup form tanpa menyimpan.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul Prota / Judul ATP-CP / Judul KSP** | ✅ | Nama dokumen; label & contoh isian menyesuaikan tombol yang ditekan. |
| **Tahun Ajaran** | – | Penanda tahun ajaran, mis. `TA 2026/2027`. |
| **Deskripsi / Ringkasan** | – | Tema bulanan, kalender pendidikan, jadwal kegiatan, dll. |
| **Lampiran (PDF/DOC/Gambar)** | – | Opsional. Diunggah ke folder sesuai jenis dokumen (`prota` / `atp-cp` / `ksp`); bila gagal terunggah, dokumen **tetap dibagikan tanpa lampiran** (muncul pesan peringatan). |
| **Target Guru** | – | Pilih chip nama guru; **kosongkan = dibagikan ke SEMUA guru cabang**. Baris bantuan menampilkan “n guru terpilih” atau “Dibagikan ke SEMUA guru cabang.” |

> ℹ️ Dokumen tidak dapat **diedit** setelah dibagikan, tetapi bisa **dihapus** lewat tombol **🗑️ Hapus Dokumen** pada kartu **📚 Prota, ATP-CP & KSP Terkirim**. Untuk revisi, unggah dokumen baru (mis. beri judul “Revisi 1 …”).

> 🛠️ **Sekali saja:** jalankan `supabase_patch_blok15_prota_atp_cp_ksp.sql` di Supabase SQL Editor agar kolom jenis dokumen (`docType`) tersinkron ke cloud. Tanpa itu, Prota/ATP-CP/KSP tetap tampil di perangkat ini saja.

---

## C. Bagikan Rencana Adaptasi Kurikulum

**Langkah**
1. Pada dashboard → tombol **🔄 Bagikan Adaptasi** (judul form: “🔄 Bagikan Rencana Adaptasi Kurikulum”).
2. Isi form → **Bagikan** → rencana tampil di dashboard setiap guru terpilih.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul Rencana** | ✅ | Nama rencana adaptasi. Contoh pada form: *“Adaptasi sentra sains tema 'Air' ke outdoor”*. |
| **Rincian / Instruksi** | – | Penjelasan perubahan kurikulum, alokasi waktu, dan tindak lanjut yang diharapkan dari guru. |
| **Target Guru** | – | Pilih chip nama guru; **kosongkan = SEMUA guru cabang**. |
| Tombol **Batal** / **Bagikan** | – | Batal menutup form; Bagikan mengirim ke guru. |

> ℹ️ Sama seperti Prota: hanya bisa ditambah, belum ada tombol hapus di UI.

---

## D. Pipeline / Checklist Tugas Guru

Papan tugas untuk mengarahkan pekerjaan guru dan memantau penyelesaiannya. Tugas yang dibuat di sini **otomatis muncul di dashboard guru** (kartu *Tugas & Checklist dari Kepala Sekolah*).

### D.1 Membuat tugas
**Langkah:** tekan **+ Tugas** → isi form → **➕ Tambah ke Pipeline**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul Tugas** | ✅ | Nama tugas singkat. Contoh pada form: *“Susun kisi-kisi PTS 1”*. |
| **Kategori** | – | Pilih salah satu: **Pembelajaran · Penilaian · Dokumentasi · Administrasi · Kegiatan** (tampil sebagai label ungu pada kartu tugas). |
| **Detail / Deskripsi** | – | Rincian hasil yang diharapkan. |
| **Tenggat Waktu** | – | Bila lewat tenggat dan status belum *Selesai*, tanggal berubah **merah**. |
| **Penanggung Jawab** | – | Pilih satu guru → tugas individual; pilih **“— Semua guru cabang —”** → tugas kolektif. Baris bantuan menegaskan pilihannya. |

### D.2 Mengubah status & menghapus
- Setiap kartu punya tiga tombol status: **⏳ Belum** · **🔧 Proses** · **✅ Selesai**. Klik salah satu untuk mengganti (guru juga dapat mengubah dari sisi mereka).
- Ikon 🗑️ pada kartu = **hapus tugas**.
- Ringkasan di atas daftar: “n tugas — n selesai · n proses · n belum dikerjakan”.

---

## E. Pemantauan Pekerjaan Guru — 7 Hari Terakhir

Tabel ringkas aktivitas tiap guru dalam sepekan (data diambil otomatis dari input guru).

| Kolom | Arti |
|---|---|
| **Guru + kelas yang diampu** | Nama wali kelas & kelas yang diampu. |
| **KBM (7 hari)** | Jumlah postingan KBM guru tersebut sepekan. |
| **Laporan (7 hari)** | Jumlah laporan harian anak yang dikirim. |
| **Presensi hari ini** | `x/y` = jumlah anak kelasnya yang sudah dipresensi hari ini dibanding total anak. |
| **Evaluasi (7 hari)** | Jumlah evaluasi yang dibuat guru sepekan. |
| **Tugas (selesai/total)** | Progres tugas dari Pipeline (bagian D). |

**Cara pakai:** guru dengan angka 0 → buka menu **Pesan** untuk mengingatkan, atau tambahkan tugas baru dari Pipeline (bagian D). Angka **👤 Presensi x/y** yang belum penuh berarti wali kelas belum mempresensi hari ini.

---

## F. Ketepatan Jadwal Hari Ini (per kelas)

Kartu **🗓️ Ketepatan Jadwal Hari Ini** menampilkan, per kelas:

| Indikator | Arti warna |
|---|---|
| **Presensi x/y** | 🟢 hijau = semua anak sudah dipresensi hari ini · 🟡 kuning = sebagian · 🔴 merah = belum ada |
| **Laporan x/y** | 🟢 ada laporan harian hari ini · 🔴 belum ada sama sekali |
| Tombol **✅ Tandai Hadir** | Muncul bila presensi belum lengkap. Sekali tekan → **semua anak kelas itu yang belum dipresensi ditandai “Hadir” atas nama Kepala Sekolah**. Bila sudah lengkap muncul pesan “Semua anak kelas ini sudah dipresensi.” |

> 💡 Alat penyelamat saat wali kelas berhalangan: presensi kelas tetap tercatat.

---

## G. Update Pencapaian Akademik per Kelas (+ Input/Edit Evaluasi)

Setiap kelas menampilkan **jumlah evaluasi**, **capaian %** (skor domain BB=1 … BSB=4 yang dikonversi 0–100%) dan bilah warna (≥75% hijau · ≥50% kuning · <50% merah).

**Langkah input/edit**
1. Tekan **✏️ Input / Edit** pada kelas tujuan.
2. Form **“📝 Evaluasi — <nama kelas>”** terbuka.
3. Pilih **Ananda** — bila anak sudah punya evaluasi di tanggal yang sama, isinya **dimuat otomatis untuk dikoreksi** (jadi tombol ini juga berfungsi sebagai *edit*).
4. Tentukan tanggal, skor 5 domain, catatan, rekomendasi → **Simpan Evaluasi**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Ananda** | ✅ | Hanya berisi anak pada kelas yang dipilih. |
| **Tanggal Evaluasi** | – | Menyimpan pada tanggal yang sama = mengoreksi data lama (tidak menumpuk). |
| **Agama & Moral · Jati Diri · Literasi & STEAM · Fisik Motorik · Sosial & Emosional** | – | Lima domain; masing-masing dipilih **BB / MB / BSH / BSB** (bawaan BSH). |
| **Catatan Observasi** | – | Uraian hasil pengamatan Kepala Sekolah. |
| **Rekomendasi Tindak Lanjut** | – | Saran untuk guru / orang tua. |
| Tombol **Batal** / **Simpan Evaluasi** | – | Tersimpan bertanda jenis **“Evaluasi Kepala Sekolah”** dan langsung tampil di halaman rapor orang tua. |

> ℹ️ Bila tertulis “Belum ada evaluasi tercatat untuk kelas ini” → guru kelas belum menginput; Anda dapat menaikkan capaian kelas lewat form ini.

---

## H. Monitoring, Supervisi & PKG (`/principal/supervision`)

Halaman berjudul **“📊 Monitoring, Supervisi & PKG”** dengan 4 tab:

| Tab | Isi |
|---|---|
| **KPI Guru** | Kelengkapan administrasi tiap guru (5 indikator) + tombol **Ingatkan** |
| **Supervisi & PKG** | Form penilaian observasi kelas / PKG tahunan + riwayat & cetak |
| **Rubrik (n)** | Daftar indikator penilaian kinerja guru — **bisa ditambah/dihapus** |
| **Kehadiran & Jam Kerja** | Rekap jam kerja bulanan + penetapan status kehadiran guru |

### H.1 Tab **KPI Guru**
Header menampilkan **rata-rata sekolah** dan badge **“Minggu mulai <tanggal>”**, plus tombol **🖨️ Cetak KPI** (tabel semua guru). Lima indikator yang dinilai:

| Indikator | Dianggap lengkap bila |
|---|---|
| **RPPH minggu ini** | Ada minimal 1 RPPH guru pada minggu berjalan (detail menyebut berapa yang sudah FINAL) |
| **Asesmen minggu ini** | Minimal **5 bukti asesmen** per minggu (detail: hari ini berapa) |
| **Jurnal mengajar** | Ada minimal 1 sesi jurnal pada minggu berjalan |
| **Presensi harian** | Guru sudah presensi masuk hari ini |
| **Sudah disupervisi/PKG** | Guru sudah punya catatan supervisi (rata-rata skor PKG tampil bila ada) |

Setiap kartu guru: **persentase kelengkapan**, bilah warna (≥80% hijau · ≥50% kuning · <50% merah), chip ✓/✗ per indikator, dan tombol:
- **🔔 Ingatkan (n)** → otomatis membuat **tugas di Pipeline guru** untuk indikator yang belum lengkap (tanpa menagih manual), muncul notifikasi.
- **📊 Supervisi / PKG** → membuka tab supervisi dengan guru tersebut sudah terpilih.

### H.2 Tab **Supervisi & PKG**
**Langkah**
1. Pilih **Guru yang disupervisi** (opsi “— pilih guru —”).
2. (Opsional) pilih **Kelas diamati** (“— tidak spesifik —” bila umum) dan ubah **Tanggal**.
3. Pilih **Jenis**: **🔍 Observasi Kelas** atau **📋 PKG Tahunan**.
4. Beri **skor 1–4** pada setiap indikator rubrik (dikelompokkan per kompetensi).
5. Tulis **Catatan / Rekomendasi Supervisor**.
6. Tekan **✅ Simpan Hasil Supervisi** → masuk ke daftar **Riwayat Supervisi & PKG (n)**.
7. Pada riwayat, tekan **🖨️ Cetak** untuk mencetak instrumen PKG (siap untuk visitasi asesor/BAN-PAUD).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Guru yang disupervisi** | ✅ | Guru yang dinilai. |
| **Kelas diamati** | – | Kelas saat observasi; boleh tidak spesifik. |
| **Tanggal** | – | Tanggal pelaksanaan (bawaan hari ini). |
| **Jenis** | ✅ | **Observasi Kelas** (penilaian proses mengajar) atau **PKG Tahunan** (penilaian kinerja setahun). |
| **Skor per indikator (1–4)** | – | **1 = Perlu Bimbingan · 2 = Cukup · 3 = Baik · 4 = Sangat Baik**. |
| **Catatan / Rekomendasi Supervisor** | – | Kekuatan pembelajaran, saran perbaikan, tindak lanjut. |
| Tombol **Simpan Hasil Supervisi** | – | Menyimpan hasil + nama supervisor & tanggal. Ikon 🗑️ pada riwayat = hapus. |

### H.3 Tab **Rubrik**
Menyesuaikan indikator agar cocok dengan instrumen resmi sekolah/Dinas (mis. instrumen akreditasi BAN-PAUD).

1. Pilih **kategori**: Pedagogik · Profesional · Sosial · Kepribadian · Manajerial.
2. Tulis **rumusan indikator penilaian kinerja guru** → **➕ Tambah**.
3. Ikon 🗑️ menghapus indikator. Jumlah indikator tampil pada nama tab **Rubrik (n)** (bawaan sistem: **16 indikator**).

### H.4 Tab **Kehadiran & Jam Kerja**
1. Pilih **bulan** → rekap dihitung ulang.
2. Setiap guru menampilkan **total jam** dan **jumlah hari** ada presensi pada bulan itu.
3. Chip status hari ini: “Hadir • masuk 07:10 • pulang 13:00” atau “belum ada presensi hari ini”.
4. Tombol status **Hadir · Sakit · Izin · Dinas Luar** → menetapkan/menimpa status kehadiran guru hari ini (guru tetap presensi sendiri dari menu Jurnal).
5. Baris chip kecil di bawah = riwayat 8 presensi terakhir (tanggal, jam masuk–pulang, jumlah jam).

> 💡 Guru melakukan presensi **MASUK/PULANG** dari halaman mereka (`/teacher/journal`). Rekap jam kerja di sini mendukung pencairan tunjangan & pelaporan ke Dinas.

---

## I. Ekspor Administrasi, Inventaris & BOP (`/export-center`)

Halaman berjudul **“📤 Ekspor Administrasi, Inventaris & BOP”** dengan **3 tab**.

### I.1 Tab **Ekspor Data**
Menampilkan **“Pusat Ekspor Administrasi — 9 jenis data”**.

**Langkah**
1. Bagian **“1) Pilih jenis data”** → klik kartu dataset (yang aktif ditandai).
2. Bagian **“2) Pratinjau & unduh — <nama dataset> (n baris)”** menampilkan **8 baris pertama** sebagai pratinjau.
3. Tekan **⬇️ Unduh CSV** untuk dataset aktif, atau **⬇️ Unduh Semua** untuk mengunduh seluruh dataset sekaligus (masing-masing satu file CSV, siap dibuka di Excel).
4. Bila tidak ada data, muncul pesan *“Tidak ada data untuk diekspor.”*

**Daftar dataset & kolomnya**

| Dataset | Kolom yang diekspor |
|---|---|
| 👶 **Data Siswa (Dapodik)** | Nama, Panggilan, Kelas, Jenjang, Tanggal Lahir, Usia, Hobi, Nama Orang Tua, No. HP Ortu, Wali Kelas |
| 👩‍🏫 **Data Guru & Staf** | Nama, Jabatan, No. HP, Pendidikan, Wali Kelas |
| 🗓️ **Absensi Siswa** | Tanggal, Nama Anak, Kelas, Status, Catatan |
| ⏱️ **Rekap Jam Mengajar** | Tanggal, Guru, Kelas, Mulai, Selesai, Durasi (jam), Materi, Kegiatan, Anak Hadir |
| 🕒 **Presensi Guru (Jam Kerja)** | Tanggal, Guru, Masuk, Pulang, Durasi (jam), Status, Catatan |
| 📝 **Asesmen Harian (4 jenis)** | Tanggal, Nama Anak, Kelas, Jenis Asesmen, Narasi/Catatan, Indikator & Skor, Jumlah Foto, Guru |
| 🗂️ **RPPH / Modul Ajar** | Tanggal, Minggu, Jenis, Kelas, Tema, Sub-tema, Jumlah TP, Tema P5, Status, Guru |
| 📦 **Inventaris Sekolah** | Nama Barang, Kategori, Jumlah, Satuan, Kondisi, Tahun, Sumber, Harga Satuan, Total Nilai, Keterangan |
| 💰 **Penggunaan Dana BOP (LPJ)** | Tanggal, Bulan, Kategori, Uraian, Jumlah (Rp) |

> 💡 Sesuai kebutuhan Dapodik & LPJ BOP: unduh CSV → buka di Excel → salin-tempel ke aplikasi resmi.

### I.2 Tab **Inventaris (n)**
Header: **total nilai inventaris (Rp)** + tombol **🖨️ Cetak** + **⬇️ CSV**.

**Langkah menambah item**
1. Isi form **Daftar Inventaris** → tekan **➕ Simpan Item**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Nama Barang** | ✅ | Contoh pada form: *“Rak buku rendah”*. |
| **Kategori** | – | Mebel · APE · Elektronik · Outbound · Kebun · Kebersihan · Lainnya |
| **Jumlah** | – | Banyaknya unit (angka). |
| **Satuan** | – | Mis. unit, buah, set, paket. |
| **Kondisi** | – | Baik · Rusak Ringan · Rusak Berat |
| **Tahun** | – | Tahun perolehan. |
| **Sumber Perolehan** | – | BOP · Bantuan · Swadaya · Hibah |
| **Harga Satuan (Rp)** | – | Contoh: 150000 → **Total Nilai dihitung otomatis** (harga × jumlah). |
| **Keterangan** | – | Lokasi penyimpanan / catatan lain. |

**Mengubah & menghapus:** pada kartu item, tombol **Baik / Rusak Ringan / Rusak Berat** langsung mengubah kondisi, dan ikon 🗑️ menghapus item.

### I.3 Tab **BOP (n)**
Header: **total penggunaan** + tombol **⬇️ CSV (LPJ)** + grafik **Rekap per kategori**.

**Langkah mencatat**
1. Isi form **➕ Catat Penggunaan BOP** → **➕ Simpan Catatan BOP**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Tanggal** | – | Tanggal transaksi (bulan ikut tercatat otomatis). |
| **Kategori** | – | APE & Loose Parts · Konsumsi · Kegiatan · ATK & Administrasi · Kebersihan · Perawatan · Lainnya |
| **Uraian** | ✅ | Contoh pada form: *“Pembelian bahan loose parts kearifan lokal”*. |
| **Jumlah (Rp)** | ✅ | Contoh: 1500000. |

2. Riwayat **Penggunaan BOP** tampil di bawah: chip kategori, tanggal, uraian, nominal, dan ikon 🗑️ untuk menghapus.

---

## J. Chat · Galeri · Direktori Guru

| Menu | Fungsi untuk Kepala Sekolah |
|---|---|
| **💬 Pesan / Chat** (`/messages`) | Percakapan dengan orang tua (tampil sebagai “<nama ortu> (<nama anak>)”) dan guru. Ada kotak **🔍 Cari percakapan nama guru/orang tua…** |
| **🖼️ Galeri** (`/gallery`) | Galeri cloud sekolah; dapat mengunggah foto (judul + kategori + foto) dan melihat respon/komentar orang tua |
| **👩‍🏫 Direktori Guru** (`/teachers`) | Profil guru/staf (jabatan, pendidikan, motto, HP) — hanya baca |

---

## ✅ Rutinitas rutin Kepala Sekolah

| Waktu | Kegiatan | Lokasi |
|---|---|---|
| Pagi | Cek **Ketepatan Jadwal Hari Ini** → tekan **✅ Tandai Hadir** untuk kelas yang belum dipresensi | Dashboard |
| Pagi | Cek **KPI Guru** → tekan **🔔 Ingatkan** untuk guru yang administrasinya belum lengkap | `/principal/supervision` |
| Harian | Pantau **Pemantauan Pekerjaan Guru 7 Hari** & **Pipeline Tugas** | Dashboard |
| Mingguan | Lakukan **Observasi Kelas / PKG** minimal untuk guru binaan | `/principal/supervision` |
| Awal tahun | **Bagikan Prota** + **Adaptasi Kurikulum** | Dashboard |
| Bulanan | Periksa **Kehadiran & Jam Kerja**, input **Inventaris** & **BOP** | `/principal/supervision`, `/export-center` |
| Bulanan/akhir semester | **Unduh CSV** untuk Dapodik & LPJ, cetak KPI/PKG | `/export-center` |
| Kapan saja | Input/koreksi **Evaluasi** kelas | Dashboard → Update Pencapaian Akademik |

## 🆘 Troubleshooting Kepala Sekolah

| Gejala | Solusi |
|---|---|
| Guru tidak menerima Prota/Adaptasi | Pastikan **Target Guru** benar (bila dikosongkan → semua guru cabang) dan guru berada di **cabang yang sama**. |
| Angka KPI guru selalu 0% | Guru belum mengisi pada **minggu berjalan** (Senin–hari ini). Tekan **🔔 Ingatkan**. |
| “RPPH minggu ini” bernilai 0 padahal sudah dibuat | Pastikan RPPH guru punya **tanggal/awal minggu dalam minggu berjalan** dan statusnya **FINAL** (untuk hitungan final). |
| Cetak (KPI/PKG/Inventaris) tidak muncul | Izinkan **popup** untuk alamat aplikasi. |
| Tombol **✅ Tandai Hadir** tidak muncul | Berarti semua anak kelas itu sudah dipresensi hari ini. |
| Data antar cabang tercampur/tidak terlihat | Periksa pemilih **cabang** di navbar; data dipisah per cabang. |



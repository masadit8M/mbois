# 👩‍🏫 PANDUAN GURU / WALI KELAS — MBOIS

> Semua langkah di bawah memakai akun **Guru**. Dashboard guru: `http://localhost:5173/teacher/dashboard`
> Lihat juga: `00-INDEX.md` (login, istilah, catatan umum) dan `06-STATUS-FITUR.md` (audit tambah/edit/hapus).
>
> 🆕 **Pembaruan:** banyak data kini punya tombol **Hapus/Koreksi** — KBM (**🗑️** di kartu),
> Buku Kenangan & Laporan Harian (di **Halaman Ananda**), Program Kurikulum (**Ubah/Hapus**),
> Evaluasi & Rapor (**Riwayat Evaluasi & Rapor → 🗑️**), dan komentar sendiri (**🗑️** di panel respon).
> Agar penghapusan ikut tersimpan di cloud, jalankan `supabase_patch_blok14_kelola_konten.sql` (sekali saja).

## Daftar isi
| Kode | Fitur | Halaman |
|---|---|---|
| A | Dashboard & Presensi Siswa | `/teacher/dashboard` |
| B | Upload Kegiatan KBM (+foto) | modal di dashboard |
| C | Laporan Harian + Foto | modal di dashboard |
| D | Buku Kenangan (dokumentasi per anak) | modal di dashboard |
| E | Halaman Ananda (per anak) | `/teacher/child/:id` |
| F | Perencanaan: Bank CP/TP · RPPH · P5 | `/teacher/planning` |
| G | Asesmen Harian & Draft e-Rapor | `/teacher/assessment` |
| H | Jurnal Mengajar & Jam Kerja | `/teacher/journal` |
| I | Program Kurikulum 1 Tahun | `/teacher/curriculum` |
| J | Evaluasi & Rapor Siswa | `/teacher/evaluations` |
| K | Chat dengan Orang Tua | `/messages` → `/chat/:id` |
| L | Galeri Cloud Sekolah | `/gallery` |

---

## A. Dashboard & Presensi Siswa

**Langkah**
1. Login sebagai Guru → otomatis masuk Dashboard.
2. Di bagian atas terlihat: sapaan, tanggal, kartu statistik (**Siswa**, **Hadir Hari Ini**, **Post KBM**).
3. Kartu **📢 Pengumuman & Kegiatan Sekolah** = broadcast dari Admin (hanya baca).
4. Kartu **📋 Tugas & Checklist dari Kepala Sekolah** = tugas untuk Anda; tekan tombol **⏳ Belum / 🔧 Proses / ✅ Selesai** untuk memperbarui status (Kepsek melihatnya langsung).
5. Kartu **🎓 Program & Arahan Kepala Sekolah** = dokumen kurikulum dari Kepala Sekolah — **Prota**, **ATP-CP**, dan **KSP** (masing-masing berbadge warnanya sendiri) — serta rencana adaptasi kurikulum. Tautan **📎** untuk membuka laporan/dokumen yang diunggah (hanya tampil bila ada lampiran).
6. **Menu Cepat** (9 tombol): Upload KBM · Laporan Harian · Buku Kenangan · Perencanaan · Asesmen · Jurnal & Jam · Kurikulum · Evaluasi · Galeri.
7. **Presensi Siswa — Hari Ini**: setiap anak punya tombol pilihan status.

### Keterangan pilihan presensi

| Pilihan | Keterangan |
|---|---|
| ✓ **Hadir** | Status bawaan (jika belum diubah, anak dianggap Hadir). Pilih ini untuk menegaskan kehadiran. |
| 🤒 **Sakit** | Anak tidak masuk karena sakit → muncul di dashboard orang tua. |
| 📝 **Izin** | Anak tidak masuk karena izin (acara keluarga, dll). |
| ✗ **Alpa** | Tanpa keterangan. |
| Foto + **nama anak** (bisa diklik) | Membuka **Halaman Ananda** (kirim laporan/buku kenangan atas nama anak itu). |
| Tombol **📷 Kirim** | Jalan pintas ke Halaman Ananda anak tersebut. |

> 💡 Presensi hari ini juga dipakai Kepala Sekolah untuk memantau **ketepatan jadwal** kelas Anda. Isi setiap hari sebelum pulang.

---

## B. Upload Kegiatan KBM (Kegiatan Belajar Mengajar)

Postingan ini tampil di **feed "Aktivitas Belajar Terbaru"** pada dashboard orang tua (kelas yang dipilih) dan bisa diberi **emoji + komentar + like**.

**Langkah**
1. Menu Cepat → **📸 Upload KBM**.
2. Isi form → tekan **Publikasikan KBM** (tombol berubah *“Mengunggah foto…”* saat mengirim).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul Aktivitas KBM** | ✅ | Nama kegiatan, mis. “Eksperimen Pencampuran Warna”. Muncul sebagai judul kartu di feed orang tua. |
| **Kelas Target** | – | Pilih kelas penerima; **“Semua Kelas (Cabang)”** = tampil untuk seluruh orang tua cabang. |
| **Deskripsi Kegiatan** | ✅ | Penjelasan alur pembelajaran & antusiasme anak. |
| **Foto / Video Kegiatan** (maks 5) | – | Tombol **📷 Ambil Foto** (buka kamera HP) atau **🖼️ Pilih dari Galeri**. Foto dikompresi otomatis. Bila kosong → muncul placeholder “Belum ada foto”. |

**Setelah terbit (di dashboard guru)**
- Kartu KBM menampilkan badge **🔔 n respon** bila ada emoji/komentar orang tua yang belum dibaca → tekan badge untuk menandai **sudah dibaca**.
- Di bawah kartu ada panel **Respon Orang Tua** (emoji ❤️👍👏😍🎉 + komentar). Anda juga bisa ikut berkomentar.

> ⚠️ Belum ada tombol hapus untuk postingan KBM.

---

## C. Laporan Harian + Foto (💌)

Laporan per anak per hari — otomatis tampil pada kartu **“Laporan Hari Ini”** di dashboard orang tua anak tersebut.

**Langkah**
1. Menu Cepat → **💌 Laporan Harian**.
2. Pilih anak & isi form → **Kirim Laporan**.
3. Bila anak yang sama sudah dilaporkan di tanggal yang sama, laporan lama **tertimpa** (bukan menumpuk).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Pilih Ananda** | ✅ | Anak yang dilaporkan (hanya anak kelas Anda). |
| **Mood Hari Ini** | – | 😊 Senang · 😐 Biasa · 😢 Rewel · 🤒 Kurang Sehat. Muncul sebagai ikon di dashboard orang tua. |
| **Makan & Minum** | – | Catatan makan, mis. “Makan siang habis, lahap!” |
| **Tidur Siang** | – | Durasi/kualitas tidur siang. |
| **Toilet** | – | Catatan toilet (mandiri, dibantu, dll). |
| **Kegiatan Hari Ini** | – | Ringkasan kegiatan, mis. “Sentra balok & senam pagi”. |
| **Catatan untuk Orang Tua** | – | Pesan/apresiasi personal (dibaca orang tua). |
| **Foto Kegiatan Hari Ini** (1) | – | Kamera/galeri. Foto tampil di kartu laporan orang tua + bisa diberi emoji/komentar. |

---

## D. Buku Kenangan (📔 Dokumentasi per anak)

Menyimpan foto momen anak ke menu **“Buku Kenangan Ananda”** di dashboard orang tua.

**Langkah**
1. Menu Cepat → **📔 Buku Kenangan**.
2. Pilih ananda (boleh beberapa) → pilih kategori → ambil/pilih foto → tulis keterangan → **Kirim ke Buku Kenangan**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Pilih Ananda (bisa lebih dari satu)** | ✅ | Anak-anak yang muncul di Buku Kenangan mereka masing-masing. Tekan chip nama untuk memilih (tanda ✓). |
| **Kategori** | – | `KBM` (kegiatan belajar) · `Prestasi Anak` · `Peristiwa / Event` → dipakai filter di halaman orang tua. |
| **Foto Momen** (1) | – | Kamera/galeri; dikompresi otomatis. |
| **Keterangan Singkat** | – | Judul/narasi foto, mis. “Ananda antusias menyusun balok warna…”. |

---

## E. Halaman Ananda (semua kiriman atas nama 1 anak)

**Cara masuk:** Dashboard → kartu **Presensi Siswa** → klik **foto/nama anak** atau tombol **📷 Kirim**.
Alamat: `/teacher/child/:childId` (diisi otomatis saat Anda mengklik nama anak)

**Isi halaman & fungsi**
| Bagian | Fungsi |
|---|---|
| **💌 Laporan Harian — <nama anak>** | Form laporan harian + foto (sama seperti bagian C) khusus anak ini. |
| **📔 Buku Kenangan — <nama anak>** | Kirim foto momen atas nama anak ini; di bawah judul tertulis **nama orang tua penerima** (atau ⚠️ peringatan bila anak belum ditautkan ke akun ortu). |
| **📋 Riwayat Laporan Harian** | Daftar laporan terakhir + foto + panel **Respon Orang Tua**; tombol **🔔 respon ortu baru** untuk menandai sudah dibaca. |
| **💬 Respon & Motivasi Orang Tua** | Pesan/motivasi yang dikirim orang tua dari halaman Rapor. Tekan **Tandai Dibaca**. |
| **Kartu Rapor** (StudentReportCard) | Ringkasan rapor semester anak (baca saja). |

> ✅ Praktis: cukup klik nama anak, lalu semua yang Anda input & lampirkan **otomatis terkirim ke dashboard orang tua anak tersebut**.

---

## F. Perencanaan Pembelajaran (`/teacher/planning`)

Ada **3 tab**: **Bank CP/TP** · **RPPH / Modul Ajar** · **P5 & Kearifan Lokal**.

### F.1 Tab **Bank CP / TP**
Bank data Capaian Pembelajaran & Tujuan Pembelajaran (dipakai saat menyusun RPPH).

**Langkah singkat**
1. Filter **usia** (KB/TK-A/TK-B) dan **semester** bila perlu.
2. **Menambah elemen CP baru**: tekan **➕ Elemen CP** → isi → **Simpan Elemen**.
3. **Menambah TP**: isi kolom *“Rumusan TP baru…”* pada kartu elemen → pilih usia & semester → tekan tombol **➕**.
4. **Menghapus**: ikon 🗑️ pada TP atau pada judul elemen.
5. **Cetak ATP**: tekan **🖨️ Cetak ATP** → terbuka jendela cetak (siap dilampirkan ke KOSP).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Kode** | – | Singkatan elemen, mis. `NABP`, `JD`, `LS` (tampil sebagai badge warna). |
| **Nama elemen CP** | ✅ | Nama elemen, mis. “Nilai Agama dan Budi Pekerti”. |
| **Teks Capaian Pembelajaran (CP)** | – | Uraian resmi CP (boleh disalin dari dokumen Kemdikbudristek). |
| 🎨 Pemilih warna | – | Warna badge/penanda elemen. |
| **Rumusan TP baru** | ✅ | Kalimat tujuan pembelajaran yang terukur & bisa diamati. |
| **Usia (KB/TK-A/TK-B)** | – | Sasaran usia TP tersebut. |
| **S1 / S2** | – | Semester pemakaian TP (untuk penyusunan ATP). |

### F.2 Tab **RPPH / Modul Ajar** (Builder 4 langkah)
**Langkah**
1. Pilih **📅 Harian (RPPH)** atau **🗓️ Mingguan (RPPM)**.
2. Isi **Tanggal** (harian) atau **Awal Minggu** (mingguan) + **Kelas** + **Tema** (wajib) + **Sub-tema**.
3. **Langkah 1** → klik chip **Elemen CP** yang relevan.
4. **Langkah 2** → centang **TP** dari elemen yang dipilih.
5. **Langkah 3** → klik **tema P5** yang diangkat (opsional) → centang **Dimensi Profil Pelajar Pancasila** (ada saran otomatis dari tema).
6. **Langkah 4** → tulis **Pembuka / Inti / Penutup**, **Media/Sumber Belajar**, dan **Rencana Asesmen**.
7. Simpan dengan **📝 Simpan Draft** atau **✅ Tandai FINAL** (FINAL = siap disupervisi Kepala Sekolah & dihitung di KPI).
8. Pada daftar RPPH: **🖨️ Cetak** · **✏️ Edit** · **✅ Tandai FINAL** · 🗑️ hapus. Filter daftar: *RPPH saya / Kelas terpilih / Semua cabang*.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Jenis Harian/Mingguan** | ✅ | Menentukan form tanggal atau awal minggu, dan judul cetak (RPPH vs RPPM). |
| **Tanggal / Awal Minggu** | – | Penanda hari/minggu pelaksanaan (dipakai KPI “RPPH minggu ini”). |
| **Kelas** | – | `— Semua kelas —` bila berlaku umum. |
| **Tema** | ✅ | Tema besar pembelajaran. |
| **Sub-tema** | – | Turunan tema yang lebih spesifik. |
| **Elemen CP & TP** | – | Bukti bahwa RPPH mengacu Kurikulum Merdeka (dipakai pada cetak ATP/RPPH). |
| **Tema P5 + Dimensi** | – | Menunjukkan integrasi P5/kearifan lokal (nilai plus saat supervisi/pengawasan). |
| **Pembuka / Inti / Penutup** | – | Langkah kegiatan. Cetak RPPH menampilkan ketiganya dalam tabel. |
| **Media / Sumber Belajar** | – | Alat & bahan (loose parts, buku, dll). |
| **Rencana Asesmen** | – | Instrumen yang akan dipakai (ceklis/anekdot/hasil karya/foto berseri). |

### F.3 Tab **P5 & Kearifan Lokal**
1. Tekan **➕ Tema P5** → isi formulir → **Simpan Tema**.
2. Setiap kartu tema menampilkan **jumlah RPPH yang memakainya** → indikator seberapa sering tema diangkat.
3. 🗑️ untuk menghapus tema.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul tema P5** | ✅ | Nama projek, mis. “Membatik Ciprat Kampung Warna”. |
| **Lokasi / konteks** | – | Konteks lokal (mis. Kampung Warna Jodipan) — memperkuat karakteristik daerah pada KOSP. |
| **Deskripsi kegiatan projek** | – | Ringkasan aktivitas anak. |
| **Dimensi Profil Pelajar Pancasila** | – | Pilih satu/lebih dari 6 dimensi (saran otomatis muncul di tab RPPH). |
| 🎨 Pemilih warna | – | Warna chip tema di RPPH. |

---

## G. Asesmen Harian & Draft e-Rapor (`/teacher/assessment`)

**3 tab**: *Input Asesmen* · *Riwayat* · *Draft e-Rapor*.

### G.1 Tab **Input Asesmen** (4 asesmen wajib PAUD)
**Langkah**
1. Pilih **Ananda** + **Tanggal**.
2. Pilih **jenis asesmen** (4 kartu): 📝 **Catatan Anekdot** · ✅ **Lembar Ceklis** · 🎨 **Hasil Karya** · 📸 **Foto Berseri**.
3. (Opsional) klik chip **Elemen CP** → centang **TP**; untuk **Lembar Ceklis**, pilih **skala BB/MB/BSH/BSB** tiap indikator.
4. Tulis narasi → (khusus Hasil Karya / Foto Berseri) lampirkan foto → **Simpan <jenis asesmen>**.
5. Tekan **Bersihkan** untuk mengosongkan form tanpa menyimpan.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Ananda** | ✅ | Anak yang dinilai (hanya kelas Anda). |
| **Tanggal** | – | Tanggal asesmen (default hari ini) — dipakai saat kompilasi e-Rapor. |
| **Jenis Asesmen** | ✅ | Menentukan form: anekdot (narasi), ceklis (skor per indikator), hasil karya (wajib foto + narasi), foto berseri (**2–6 foto** + narasi). |
| **Elemen CP / TP** | – | Menandai asesmen ini sebagai bukti capaian TP tertentu (untuk pemetaan e-Rapor). |
| **Skala BB/MB/BSH/BSB** | – | Hanya pada Lembar Ceklis. **BB** Belum Berkembang · **MB** Mulai · **BSH** Sesuai Harapan · **BSB** Sangat Baik (default BSH). |
| **Catatan / Narasi** | – | Isi utama anekdot / narasi hasil karya / narasi foto berseri. |
| **Foto** | ✅ untuk Hasil Karya & Foto Berseri | Kamera/galeri; dikompresi otomatis. Foto berseri maks **6 foto**. |

### G.2 Tab **Riwayat**
- Filter **Semua ananda / tertentu** dan **jenis asesmen**; jumlah bukti tampil di kanan.
- Setiap kartu menampilkan jenis asesmen, nama anak, tanggal, jumlah foto, narasi, chip skor ceklis, dan **thumbnail foto**.
- 🗑️ = **hapus asesmen** (ini salah satu fitur yang punya tombol hapus).

### G.3 Tab **Draft e-Rapor** (fitur otomatis)
**Langkah**
1. Pilih **Ananda** + **Dari/Sampai** tanggal (default otomatis **1 semester** berjalan).
2. Sistem menampilkan ringkasan bukti (jumlah asesmen, foto, aneka jenis) dan **narasi capaian per elemen CP** (termasuk TP tercapai & skor tertinggi).
3. Tekan **📄 Salin Semua Narasi** → tempel ke aplikasi e-Rapor PAUD resmi (Kemdikbud).
4. Atau **🖨️ Cetak Draft** untuk arsip/catatan supervisi.

| Isian | Fungsi & keterangan |
|---|---|
| **Ananda** | Anak yang akan dibuatkan draft narasi. |
| **Dari / Sampai** | Rentang periode kompilasi. Bawaan: semester berjalan (Semester 1 = Jul–Des, Semester 2 = Jan–Jun). |
| Kotak teks hasil | Teks narasi lengkap & siap salin (read-only) — bisa juga diblok & disalin manual. |

---

## H. Jurnal Mengajar & Jam Kerja (`/teacher/journal`)

### H.1 Presensi Kehadiran (masuk/pulang)
1. Tekan **Presensi MASUK** saat tiba (jam otomatis tercatat).
2. Tekan **Presensi PULANG** saat selesai → muncul total jam hari itu.
3. Tombol menjadi tidak aktif bila sudah presensi (mencegah dobel).

| Tombol | Fungsi & keterangan |
|---|---|
| **Presensi MASUK** | Mencatat jam kedatangan hari ini. Bila sudah ada, tombol menampilkan jam masuk. |
| **Presensi PULANG** | Mencatat jam pulang & menghitung durasi kerja. |
| Badge status | Menampilkan “Hadir/Sakit/Izin/Dinas Luar • masuk … • pulang …”. Status di luar “Hadir” biasanya diatur Kepala Sekolah. |

### H.2 Isi Jurnal Mengajar
**Langkah:** isi form → **➕ Simpan Jurnal** (durasi sesi dihitung otomatis di samping tombol).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Tanggal** | – | Tanggal pelaksanaan sesi. |
| **Kelas** | – | Kelas yang diajar pada sesi itu. |
| **Jam Mulai / Jam Selesai** | – | Rentang jam sesi → dipakai menghitung **durasi (jam)**. |
| **Anak Hadir** | – | Jumlah anak hadir pada sesi tersebut. |
| **Topik / Materi** | ✅ | Materi pokok sesi, mis. “Konsep panjang–pendek dengan loose parts”. |
| **Kegiatan Pembelajaran** | – | Ringkasan langkah kegiatan & respon anak. |
| **Catatan Siswa / Kendala** | – | Catatan khusus anak atau kendala kelas (tampil dengan ikon 📌). |

### H.3 Rekap Jam Mengajar
1. Pilih **bulan** (input bulan).
2. Kartu statistik: **Total Sesi**, **Total Jam**, **Hari Mengajar**.
3. Bawahnya daftar jurnal bulan itu (bisa dihapus 🗑️ per sesi).
4. **🖨️ Cetak Rekap** → dokumen resmi untuk arsip kinerja/tunjangan.

> 💡 Rekap ini juga muncul di dashboard **Kepala Sekolah** (untuk memantau & menghitung jam kerja guru).

---

## I. Program Kurikulum 1 Tahun Ajaran (`/teacher/curriculum`)

Menu ini memuat **peta tema per bulan** (per kelas, per semester).

**Langkah**
1. Tekan **➕ Tambah** (kanan atas) → isi form → **Simpan Kurikulum**.
2. Kartu kurikulum menampilkan badge `targetGroup • semester • Bulan` lalu **Tema**, **Sub-Tema**, dan daftar **Tujuan & Target Pembelajaran**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Kelas** | ✅ | Kelas sasaran kurikulum (memakai nama & jenjang kelas resmi). |
| **Semester** | – | Semester 1 / Semester 2. |
| **Bulan** | – | Bulan pelaksanaan tema, mis. `Oktober`. |
| **Tema Pembelajaran** | ✅ | Tema besar, mis. “Aku Hamba Allah”. |
| **Sub-Tema** | ✅ | Turunan tema, mis. “Tubuhku Ciptaan Allah”. |
| **Target Pembelajaran (1 per baris)** | ✅ | Tulis tiap target di baris terpisah → otomatis menjadi butir-butir daftar. |

> ℹ️ Orang tua dapat melihat kurikulum ini di menu **Info Sekolah → Kurikulum 1 Tahun**.

---

## J. Evaluasi & Rapor Siswa (`/teacher/evaluations`)

Satu form untuk **dua hal sekaligus**: evaluasi berkala (domain) **dan** catatan rapor semester.

**Langkah**
1. Pilih **Ananda** (dropdown).
2. Pilih **Jenis Evaluasi** (mis. *Evaluasi Mingguan PAUD*, *Evaluasi Bulanan*, dll).
3. Tentukan **indikator 4 domain** (BSB/BSH/MB/BB).
4. Tulis **Catatan Anekdot / Observasi Perilaku** dan **Catatan Hasil Karya & Rapor Semester**.
5. Tekan **💾 Simpan Evaluasi & Rapor Siswa** → muncul notifikasi hijau, dan orang tua dapat melihatnya.
6. Kartu **💬 Respon & Motivasi dari Orang Tua** di bawah form: tekan **Tandai Dibaca** pada respon baru (🆕).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Ananda** | ✅ | Anak yang dievaluasi. |
| **Jenis Evaluasi** | – | Label jenis penilaian (muncul pada rapor/evaluasi orang tua). |
| **Agama & Moral** | – | Skor domain nilai agama & budi pekerti (BSB/BSH/MB/BB). |
| **Jati Diri** | – | Skor domain jati diri (kemandirian, sosial-emosional dasar). |
| **Literasi & STEAM** | – | Skor domain literasi, sains, teknologi, seni. |
| **Fisik Motorik** | – | Skor motorik halus & kasar. |
| **Catatan Anekdot / Observasi Perilaku** | – | Cerita nyata perilaku anak (bukti otentik). |
| **Catatan Hasil Karya & Rapor Semester** | – | Rangkuman/apresiasi yang masuk ke **Rapor Perkembangan** semester. |

> ⚠️ Menyimpan form ini **memperbarui** evaluasi anak pada tanggal hari ini (tidak menumpuk) dan sekaligus memperbarui ringkasan rapor semester.

---

## K. Chat dengan Orang Tua (`/messages`)

1. Menu bawah → **Chat**.
2. Ketik nama guru/orang tua/anak pada kotak **🔍 Cari percakapan…**.
3. Klik percakapan → halaman chat: gelembung ungu = pesan Anda.
4. Tulis pesan di kolom bawah → tekan tombol kirim (ikon ➤).
5. Badge angka pada menu Chat = jumlah pesan belum dibaca.

> 💡 Gunakan chat untuk menindaklanjuti respon orang tua atau mengingatkan hal yang belum lengkap (mis. presensi/laporan).

---

## L. Galeri Cloud Sekolah (`/gallery`)

1. Tekan **➕ Upload** (khusus staf/guru).
2. Isi **Judul/Keterangan Foto** + **Kategori Galeri** + **Foto Galeri** → **Simpan ke Cloud**.
3. Klik kartu galeri → terbuka detail berisi panel **Respon Orang Tua** (emoji + komentar).
4. Filter kategori: **Semua · Fasilitas · KBM · Event · Prestasi**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul / Keterangan Foto** | ✅ | Nama/judul dokumentasi. |
| **Kategori Galeri** | – | Fasilitas Sekolah · Kegiatan Belajar (KBM) · Event Sekolah · Prestasi & Piala. |
| **Foto Galeri** | – | Kamera/galeri (dikompresi otomatis, cache 1 tahun). |

> ⚠️ Belum ada tombol hapus untuk item galeri.

---

## M. Direktori Guru & Staf (`/teachers`)

Hanya menampilkan profil guru/staf (nama, jabatan, pendidikan, motto, nomor HP) — **tanpa form input**. Data diisi Admin.

---

## ✅ Rutinitas harian guru (ringkas)

| Waktu | Kegiatan | Menu |
|---|---|---|
| Pagi | Presensi **MASUK** | Jurnal & Jam |
| Pagi (kelas) | Presensi siswa semua anak | Beranda → Presensi Siswa |
| Saat kegiatan | Ambil foto & **Upload KBM** | Menu Cepat → Upload KBM |
| Selesai kelas | **Jurnal Mengajar** sesi hari ini | Jurnal & Jam |
| Siang/sore | **Laporan Harian** tiap anak (+foto) | Menu Cepat → Laporan Harian |
| Mingguan | **RPPH/RPPM** minggu depan (FINAL) | Perencanaan |
| Harian | **Asesmen** (anekdot/ceklis/hasil karya/foto berseri) | Asesmen |
| Bulanan | **Evaluasi & Rapor**, **Buku Kenangan** | Evaluasi / Buku Kenangan |
| Pulang | Presensi **PULANG** | Jurnal & Jam |

## 🆘 Troubleshooting guru

| Gejala | Solusi |
|---|---|
| Nama anak tidak muncul di daftar | Pastikan anak terdaftar di **kelas Anda** (minta Admin menautkan kelas/anak). |
| Foto gagal terunggah | Cek internet; foto tetap bisa dicoba ulang. Video > 10 MB ditolak (pakai foto). |
| Tombol cetak tidak jalan | Izinkan **popup** di browser. |
| “RPPH minggu ini” di KPI kepsek bernilai 0 | Simpan RPPH dengan **✅ FINAL** dan pastikan tanggal/awal minggu sesuai minggu berjalan. |
| Respon orang tua tidak terlihat | Buka kartu yang bersangkutan (KBM/ananda) → panel **Respon Orang Tua**; tekan **🔔 respon** untuk menandai dibaca. |




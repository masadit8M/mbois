# 👪 PANDUAN ORANG TUA / WALI — MBOIS

> Semua langkah memakai akun **Orang Tua**. Dashboard: `http://localhost:5173/parent/dashboard`
> Lihat juga: `00-INDEX.md` (login, istilah, catatan umum).

## Daftar isi
| Kode | Fitur | Halaman |
|---|---|---|
| A | Login & **pemilih anak** | navbar + `/parent/dashboard` |
| B | Dashboard: pengumuman, **Laporan Hari Ini**, menu cepat, tema bulan ini, buku kenangan, jadwal, menu snack, **feed KBM** | `/parent/dashboard` |
| C | **Rapor & Evaluasi** (3 tab) + kirim motivasi | `/parent/evaluations` |
| D | **Buku Kenangan Ananda** | `/parent/documentation` |
| E | **Info Sekolah** (Kurikulum 1 Tahun, Prestasi, Galeri) | `/parent/school-info` |
| F | **Chat dengan Guru** | `/messages` |
| G | **Galeri Sekolah** | `/gallery` |

---

## A. Login & Memilih Anak

1. Login dengan **Username/ID Akun** + **Kata Sandi** dari Admin → otomatis masuk dashboard orang tua.
2. Bila Anda memiliki **lebih dari satu anak** di sekolah, gunakan **pemilih anak** di navbar untuk berpindah.
3. Seluruh isi dashboard **selalu mengikuti anak yang sedang dipilih** (nama & kelas tampil di header).

**Header dashboard menampilkan:** foto anak, kelas, nama, usia, hobi, lalu 3 kartu statistik:

| Kartu | Arti |
|---|---|
| **Evaluasi** | Jumlah evaluasi anak yang sudah diinput guru/kepala sekolah. |
| **Hadir Hari Ini** | ✓ = Hadir · ! = Sakit (kuning) · ✗ = Izin/Alpa (merah). |
| **Post KBM** | Jumlah kegiatan KBM yang tampil untuk kelas anak. |

Ikon **💬** di kanan header = jalan pintas ke **Chat Guru**.

---

## B. Dashboard Orang Tua (isi dari atas ke bawah)

### B.1 📢 Pengumuman & Kegiatan Sekolah
Broadcast dari Admin. Label ungu = *Pengumuman*, label biru = *Kegiatan*, disertai tanggal. Hanya dibaca (tanpa isian).

### B.2 💌 Laporan Hari Ini (Perjalanan Belajar Ananda)
Kartu terpenting: laporan dari wali kelas. Ikon di judul = **mood anak** (😊 Senang · 😐 Biasa · 😢 Rewel · 🤒 Kurang Sehat).

| Bagian | Isi |
|---|---|
| Badge tanggal | Tanggal laporan. Bila hari ini belum ada, yang tampil adalah laporan terakhir. |
| 🍚 **Makan & Minum** · 😴 **Tidur Siang** · 🚽 **Toilet** · 🎨 **Kegiatan** | Catatan singkat per aspek; tanda “—” = guru belum mengisi. |
| Foto kegiatan | Foto yang diunggah guru hari itu. |
| **Catatan dari guru** | Pesan/apresiasi wali kelas untuk Anda. |
| **Respon** | Emoji + komentar Anda pada laporan tersebut (lihat B.8). |

### B.3 🧭 Menu Cepat (4 tombol bulat)

| Tombol | Menuju |
|---|---|
| 📋 **Rapor** | Rapor digital & evaluasi anak |
| 🏫 **Info Sekolah** | Kurikulum, prestasi, galeri sekolah |
| 💬 **Chat Guru** | Percakapan dengan wali kelas |
| 🖼️ **Galeri** | Galeri cloud sekolah |

### B.4 📚 Tema Belajar Bulan Ini
Menampilkan **tema & sub-tema** kelas anak bulan ini + **3 tujuan pembelajaran** pertama (sumbernya kurikulum yang disusun guru/kepala sekolah).

### B.5 📸 Buku Kenangan <nama panggilan anak>
Gulir foto momen terbaru (maks 6 tampil) + label kategori & tanggal. Tombol **Lihat Semua →** membuka halaman Buku Kenangan. Bila kosong: “Wali kelas akan mengunggah momen kegiatan … di sini.”

### B.6 🕐 Jadwal Hari Ini
Empat kegiatan pertama beserta jamnya (mis. `07:30` Senam pagi).

### B.7 🍽️ Menu Snack Pekan Ini
Kartu per hari (Sen, Sel, …) berisi menu snack pekan ini.

### B.8 📘 Aktivitas Belajar Terbaru (feed KBM)
Satu kartu per kegiatan: foto utama, label **kelas target**, **tanggal**, judul, deskripsi, dan foto tambahan (bila lebih dari satu).

**Yang bisa Anda lakukan pada setiap kartu:**
1. Tekan **❤️ n Apresiasi** → menambah/menarik *like* (ikon jadi merah bila sudah Anda tekan).
2. Beri **emoji** dan tulis **komentar** pada kolom di bawah kartu (petunjuk: *“Tulis komentar untuk guru pengirim…”*) → tekan tombol kirim.
3. Komentar Anda tampil di sisi guru ditandai **🆕 respon** sampai guru menandainya sudah dibaca.

> 💡 Emoji + komentar juga tersedia pada **Buku Kenangan**, **Laporan Harian**, dan **Galeri**.

---

## C. Rapor & Evaluasi (`/parent/evaluations`)

Halaman berjudul **“Rapor Digital & Evaluasi Ananda”** dengan 3 tab:

| Tab | Isi |
|---|---|
| **📋 Rapor Semester** | Kartu resmi *Rapor Perkembangan PAUD* (identitas anak, wali kelas, capaian elemen Kurikulum Merdeka, catatan guru). |
| **📊 Berkala (n)** | Daftar evaluasi berkala + **form motivasi untuk wali kelas**. |
| **📈 Perkembangan** | Tren skor tiap domain (kiri = paling awal, kanan = terbaru). |

### C.1 Tab Rapor Semester
Menampilkan **Rapor Perkembangan** anak: nama anak, label jenjang kelas, judul **“Capaian Elemen Kurikulum Merdeka PAUD”**, nilai per elemen/domain, dan catatan wali kelas. Gunakan tombol cetak pada kartu rapor untuk mencetak/menyimpan PDF (izinkan popup di browser).

### C.2 Tab Berkala — melihat evaluasi & mengirim motivasi
Setiap kartu evaluasi berisi:
- chip **jenis evaluasi** (mis. *Evaluasi Mingguan PAUD* atau *Evaluasi Kepala Sekolah*) + **tanggal**,
- kotak **5 domain**: **Agama & Moral · Jati Diri · Literasi & STEAM · Fisik Motorik · Sosial Emosional**, nilainya berwarna (**BSB** hijau · **BSH** biru · **MB** oranye · **BB** merah),
- **“Catatan Perilaku & Observasi:”** dari guru,
- **“💌 Respon & Motivasi Anda:”** = daftar pesan yang pernah Anda kirim.

**Cara mengirim motivasi/respon:**
1. Ketik pada kolom **“Tulis motivasi / respon untuk wali kelas...”**.
2. Tekan **Kirim**.
3. Pesan muncul di kotak hijau pada kartu evaluasi dan **langsung diterima wali kelas** (di sisi guru muncul di kartu *Respon & Motivasi dari Orang Tua* dengan tombol **Tandai Dibaca**).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Kolom motivasi / respon** | ✅ | Pesan apresiasi/pertanyaan untuk wali kelas terkait evaluasi tersebut. Tombol **Kirim** tidak bekerja bila kolom kosong. |

### C.3 Tab Perkembangan
- Judul **“Tren Kemampuan <nama panggilan>”** (kiri → kanan: dari awal hingga terbaru); tiap domain menampilkan chip riwayat nilai + label **Terbaru:**.
- Keterangan: **BSB** Berkembang Sangat Baik · **BSH** Berkembang Sesuai Harapan · **MB** Mulai Berkembang · **BB** Belum Berkembang.
- Bila belum ada data: “Belum ada data evaluasi untuk melihat tren perkembangan.”

---

## D. Buku Kenangan Ananda (`/parent/documentation`)

Halaman berjudul **“📸 Buku Kenangan Ananda”**, subjudul menunjukkan `Momen kegiatan <nama anak> di <kelas> — n kenangan tercatat`.

**Langkah**
1. Tekan tombol bawah **Kenangan** (atau tombol **Lihat Semua →** di dashboard).
2. Saring dengan chip kategori: **Semua · KBM · Prestasi · Peristiwa** (warna label: KBM ungu, Prestasi hijau, Peristiwa oranye).
3. Klik foto → terbuka **detail** berisi foto besar, badge `KATEGORI • TANGGAL`, keterangan, dan **kolom komentar/emoji**.
4. Tutup dengan tombol **Tutup** atau klik area gelap di luar kartu.

| Bagian | Keterangan |
|---|---|
| Grid foto | 2 kolom; tiap kartu menampilkan foto, label kategori, keterangan, serta **tanggal • nama guru** pengunggah. |
| Bila kosong | “Belum ada dokumentasi … untuk ananda. Wali kelas akan mengunggah momen kegiatan di sini.” |
| Komentar | Anda dapat memberi emoji dan komentar untuk momen tersebut; guru dapat membacanya. |

---

## E. Info Sekolah (`/parent/school-info`)

Halaman berjudul **“Info & Galeri KB-TK”** dengan 3 chip tab di header:

| Tab | Isi |
|---|---|
| **Kurikulum 1 Tahun** | Daftar tema pembelajaran setahun (per kelas & semester) |
| **Prestasi (n)** | Daftar prestasi sekolah/anak |
| **Galeri (n)** | Galeri foto sekolah |

### E.1 Tab Kurikulum 1 Tahun
Setiap kartu menampilkan badge `Kelas • Semester • Bulan <bulan>`, lalu **Tema: <tema>**, **Sub-Tema: <sub-tema>**, dan daftar bertanda ✓ **“Tujuan & Target Pembelajaran:”**. Berguna untuk melihat rencana belajar anak sepanjang tahun (tanpa isian).

### E.2 Tab Prestasi
Kartu berisi **foto piala/penghargaan**, badge `KATEGORI • TANGGAL`, **judul prestasi**, **“Peraih: <nama>”**, deskripsi, serta kolom **komentar/emoji** (beri selamat pada prestasi tersebut).

### E.3 Tab Galeri
Galeri foto sekolah (fasilitas, kegiatan, event, prestasi). Klik item untuk melihat detail dan memberi **komentar/emoji**.

---

## F. Chat dengan Guru (`/messages`)

1. Menu bawah → **Chat** (atau tombol **💬 Chat Guru** / ikon 💬 di header).
2. Daftar percakapan menampilkan **nama wali kelas** (dari sisi orang tua). Cari dengan kotak **🔍 Cari percakapan nama guru/orang tua…**.
3. Klik percakapan → halaman chat; subjudul menampilkan **“Konsultasi • Ananda <nama anak>”** dan pesan Anda tampil di sisi kanan (ungu).
4. Tulis pesan di kolom bawah → kirim.
5. Angka pada menu Chat = jumlah pesan belum dibaca.

> 💡 Etika singkat: gunakan chat untuk hal personal/cepat, gunakan **motivasi di halaman Rapor** untuk apresiasi hasil belajar, dan **komentar pada postingan** untuk hal yang relevan dengan kegiatan tersebut.

---

## G. Galeri Sekolah (`/gallery`)

Galeri cloud sekolah versi penuh: saring dengan chip kategori (**Semua · Fasilitas · KBM · Event · Prestasi**), klik kartu untuk detail + **emoji & komentar**.

---

## ✅ Rutinitas orang tua

| Waktu | Kegiatan |
|---|---|
| Setiap hari (siang/sore) | Buka dashboard → baca **Laporan Hari Ini**, lihat foto, beri emoji/komentar |
| Mingguan | Lihat **feed KBM** & beri **❤️ Apresiasi**; cek **Tema Belajar Bulan Ini** untuk mengajak anak bercerita di rumah |
| Bulanan | Buka **Rapor → tab Berkala**, baca evaluasi & kirim **motivasi untuk wali kelas** |
| Akhir semester | Buka **Rapor Semester**, cetak/simpan PDF rapor, diskusikan dengan wali kelas via **Chat** |
| Kapan saja | Cek **Buku Kenangan Ananda**, **Info Sekolah**, **Galeri** |

## 🆘 Troubleshooting orang tua

| Gejala | Solusi |
|---|---|
| Laporan/foto tidak muncul | Pastikan **anak yang benar** terpilih di navbar; kadang laporan belum diisi wali kelas hari itu (akan tampil laporan terakhir). |
| Foto tampil sebagai gambar abu-abu | Foto belum berhasil diunggah ke cloud (koneksi guru bermasalah) — teks laporan tetap tampil. |
| Komentar/motivasi tidak terkirim | Pastikan kolom tidak kosong; cek koneksi internet. |
| Data anak tidak tampil sama sekali | Lapor Admin: akun orang tua mungkin belum **ditautkan** ke data anak. |
| Rapor belum muncul | Rapor semester diisi setelah guru menyimpan **Evaluasi & Rapor Siswa**. |
| Halaman lambat saat banyak foto | Wajar pada jaringan lambat; foto sudah dikompresi otomatis agar hemat kuota. |



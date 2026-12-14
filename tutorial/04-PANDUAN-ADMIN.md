# 🛠️ LAMPIRAN — PANDUAN ADMIN SEKOLAH (MBOIS)

> Diperlukan untuk **membuat & menautkan akun** sebelum Guru/Orang Tua bisa masuk.
> Halaman: `http://localhost:5173/admin/dashboard`

## Daftar isi
| Kode | Fitur | Tab |
|---|---|---|
| A | Dashboard & tab | `/admin/dashboard` |
| B | **Kelola akun**: Guru/Kepsek, Orang Tua, **Ananda + penautan ortu**, Edit & Hapus | **Pengguna** |
| C | **Broadcast** (pesan untuk dashboard guru/ortu) | **Broadcast** |
| D | **Pengumuman** (running text: aktif/non-aktif) | **Pengumuman** |
| E | **Jadwal Harian** (tampil di beranda orang tua) | **Jadwal** |
| F | **Menu Snack** (tampil di beranda orang tua) | **Snack** |
| G | **Kegiatan** (event sekolah) — kini bisa Ubah/Hapus | **Kegiatan** |
| H | **Prestasi** — kini bisa Ubah/Hapus | **Prestasi** |
| I | **Galeri** — daftar media + Ubah judul/kategori & Hapus | **Galeri** |

---

## A. Dashboard Admin

Tab di halaman admin: **Ringkasan · Pengguna · Broadcast · Pengumuman · Jadwal Harian · Menu Snack · Kegiatan · Prestasi · Galeri**.

- **Ringkasan** menampilkan statistik sekolah + **Menu MBOIS** (pintasan Supervisi/PKG, Ekspor, CP/TP, Jurnal).
- Untuk berpindah cabang: gunakan pemilih **🏫 cabang** di navbar.

---

## B. Tab **Pengguna** — kunci seluruh sistem

Ada 3 panel input + 1 panel **daftar akun**.

### B.1 Panel **🔑 Tambah Username & Password Baru** (Guru / Kepala Sekolah)
1. Pilih **peran** (tombol Guru / Kepala Sekolah).
2. Isi form → tekan tombol simpan akun.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Nama lengkap** | ✅ | Petunjuk form: *“Nama lengkap guru (mis. Bunda Dewi, S.Pd) *”*; untuk Kepala Sekolah: *“Nama lengkap kepala sekolah (mis. Bunda Dewi, M.Pd) *”*. |
| **Jabatan** | – | Contoh: *“Wali Kelas TK-A”*. |
| **No. HP** | – | Kontak yang tampil di direktori guru. |
| **Wali kelas untuk kelas** | – | Pilihan “— Tanpa jadi wali kelas —” atau salah satu kelas. **Penting**: ini menentukan anak mana yang muncul pada akun guru tersebut. |
| **Username** | ✅ | ID untuk login (tanpa spasi). |
| **Password** | ✅ | Sandi awal; sampaikan ke guru. Disimpan sebagai *hash* (aman) dan disinkronkan ke cloud. |

> ⚠️ Bila muncul peringatan “Akun tersimpan lokal, tapi sinkron ke cloud GAGAL” → cek koneksi/konfigurasi; akun tetap bisa dipakai di perangkat itu.

### B.2 Panel akun **Orang Tua**
Isi form → tekan **＋ Buat Akun Orang Tua**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Nama orang tua** | ✅ | Contoh: *“Ibu Nadia”*. |
| **No. HP** | – | Kontak wali murid. |
| **Pekerjaan** | – | Data administrasi. |
| **Username** | ✅ | ID login orang tua (jangan bentrok dengan akun lain). |
| **Password** | ✅ | Sandi awal untuk orang tua. |

### B.3 Panel **Ananda (+ penautan ke orang tua)**
1. Isi identitas anak.
2. Pilih mode penautan: **orang tua yang sudah ada** atau **buat orang tua baru**.
3. Tekan **＋ Daftarkan Ananda**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Nama lengkap ananda** | ✅ | Nama resmi anak. |
| **Nama panggilan** | – | Dipakai pada sapaan dashboard orang tua. |
| **Kelas** | ✅ | “— Pilih kelas (menentukan cabang) * —”. **Kelas menentukan cabang & wali kelas** anak. |
| **Hobby / minat ananda** | – | Tampil di header dashboard orang tua. |
| **Mode penautan** | – | **Pilih orang tua** (daftar menampilkan jumlah anak tiap ortu) **atau** **buat ortu baru** (nama, No. HP, Username, Password). |

> ✅ Setelah ditautkan, orang tua langsung melihat **laporan harian, KBM, buku kenangan, rapor** anaknya; dan guru pemegang kelas itu melihat nama anak di daftar presensinya.

### B.4 Edit & Hapus Akun
- Ikon **✏️** pada baris akun → panel edit: **Nama tampilan · Username · Password baru (kosongkan jika tidak diubah) · Wali kelas untuk kelas** → **Simpan** / **Batal**.
- Ikon **🗑️** pada baris akun → menghapus akun (data anak/guru tetap ada, hanya akses login yang hilang).

---

## C. Tab **Broadcast**
Pesan yang muncul di dashboard **guru** dan **orang tua** (kartu *📢 Pengumuman & Kegiatan Sekolah*).
**Langkah:** isi form Broadcast → kirim. Kategori membedakan warna label (*Pengumuman* ungu / *Kegiatan* biru).

---

## D. Tab **Pengumuman** (running text / teks berjalan)
1. Ketik teks pada kolom **“Tulis pengumuman...”** → tambahkan.
2. Pada daftar pengumuman: tombol **Aktif / Non-Aktif** menyalakan-mematikan tampilnya, dan ikon 🗑️ menghapus.

---

## E. Tab **Jadwal Harian** (baru)
Jadwal ini tampil di beranda orang tua sebagai kartu **“Jadwal Hari Ini”** (4 kegiatan pertama).

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Jam** | – | Rentang waktu, mis. `07.30 - 08.00`. |
| **Nama kegiatan** | ✅ | Petunjuk form: *“Nama kegiatan *”*. |
| **Lokasi** | – | Petunjuk form: *“Lokasi (mis. Halaman Sekolah)”*. |

**Langkah:** isi form → **➕ Tambah Jadwal** → daftar **“Daftar Jadwal (n)”** di bawah; gunakan ikon **✏️** untuk Ubah (form berubah menjadi *Ubah Jadwal Harian* → **Simpan Perubahan**) dan **🗑️** untuk Hapus.

---

## F. Tab **Menu Snack** (baru)
Menu ini tampil di beranda orang tua sebagai kartu **“Menu Snack Pekan Ini”**.

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Hari** | – | Pilihan Senin–Sabtu. |
| **Catatan gizi** | – | Opsional, mis. *“Kaya protein & serat”*. |
| **Menu snack** | ✅ | Petunjuk form: *“Menu snack * (mis. Bubur Kacang Hijau + Pisang)”*. |

**Langkah:** isi form → **➕ Tambah Menu** → daftar **“Daftar Menu (n)”**; ikon **✏️** untuk Ubah, **🗑️** untuk Hapus.

---

## G. Tab **Kegiatan** (event sekolah)

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul kegiatan** | ✅ | Petunjuk form: *“Judul kegiatan...”*. |
| **Kategori** | – | Jenis kegiatan (menentukan label pada kartu). |
| **Tanggal** | – | Bila dikosongkan otomatis memakai tanggal hari ini. |
| **Lokasi** | – | Petunjuk form: *“Lokasi...”*. |
| **Deskripsi** | – | Petunjuk form: *“Deskripsi kegiatan...”*. |

> ℹ️ Belum ada tombol hapus untuk event.

---

## H. Tab **Prestasi**

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul prestasi** | ✅ | Petunjuk form: *“Judul prestasi...”*. |
| **Nama peraih prestasi** | – | Petunjuk form: *“Nama peraih prestasi...”*. |
| **Keterangan** | – | Petunjuk form: *“Keterangan...”*. |

Foto piala memakai gambar bawaan sistem; prestasi tampil di **Info Sekolah → Prestasi** (orang tua dapat memberi komentar/emoji). Pada tiap kartu kini ada tombol **✏️ Ubah** (form berubah menjadi *Ubah Prestasi*) dan **🗑️ Hapus**.

---

## I. Tab **Galeri**

| Isian | Wajib | Fungsi & keterangan |
|---|---|---|
| **Judul foto/dokumentasi** | ✅ | Petunjuk form: *“Judul foto/dokumentasi...”*. |
| **Kategori galeri** | – | Menentukan filter pada halaman Galeri. |
| **Foto** | – | Unggah 1 foto (dikompresi otomatis, cache 1 tahun). |

Di bawah form kini ada **“Daftar Media Galeri (n)”**: ikon **✏️** membuka mode *Koreksi Judul / Kategori Galeri* (foto tetap seperti semula → **Simpan Perubahan**) dan **🗑️** untuk **Hapus media**.

---

## ✅ Urutan onboarding sekolah baru (disarankan)

1. Admin: buat akun **Kepala Sekolah** + akun **Guru** (lengkapi **Wali kelas untuk kelas**).
2. Admin: **Daftarkan Ananda** satu per satu (pilih kelas) + **tautkan ke akun orang tua**.
3. Bagikan **Username & Password** ke setiap guru/orang tua.
4. Kepala Sekolah: bagikan **Prota** & **Adaptasi Kurikulum**; periksa **Rubrik/PKG**.
5. Guru: mulai **Presensi**, **KBM**, **Laporan Harian**, **RPPH**, **Asesmen**.
6. Orang tua: login → cek **Laporan Hari Ini** dan berikan **motivasi/komentar**.

## 🆘 Troubleshooting admin

| Gejala | Solusi |
|---|---|
| Guru login tapi tidak melihat anak | Pastikan **Wali kelas untuk kelas** akun guru tersebut sudah diisi (tab Pengguna). |
| Orang tua login tapi data kosong | Anak belum **ditautkan** ke akun orang tua tersebut (B.3 mode *pilih orang tua*). |
| Username sudah dipakai | Gunakan username lain (mis. tambahkan angka). |
| “Sinkron ke cloud GAGAL” | Periksa koneksi & konfigurasi cloud; akun tetap tersimpan lokal. |
| Foto gagal diunggah | File > 10 MB ditolak; gunakan foto (bukan video) dan koneksi stabil. |


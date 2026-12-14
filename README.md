# MBOIS — Manajemen Belajar &amp; Operasional Interaktif Sekolah

Aplikasi web modern berbasis **React 19**, **Vite**, dan **Supabase JS** untuk sekolah jenjang
**Kelompok Bermain (KB) & Taman Kanak-Kanak (TK)**, mengacu **Kurikulum Merdeka PAUD (Fase Fondasi)**
dan disiapkan untuk kebutuhan administrasi serta **pelaporan ke Dinas Pendidikan** (KOSP, P5,
supervisi/PKG, jurnal mengajar, ekspor Dapodik/BOP).

> ℹ️ **Nama tampilan diganti** dari *KBTKConnect* menjadi **MBOIS** (2026-10-09).
> Struktur data & nama tabel Supabase tetap `kbtk_*` agar sinkronisasi lama tidak rusak.

## 🚀 Fitur Utama MBOIS
1. **Program Kerja Kurikulum 1 Tahun Ajaran**: Pemetaan tema & sub-tema per semester (KB, TK-A, TK-B) serta Capaian Pembelajaran (CP PAUD).
2. **Evaluasi & Rapor Perkembangan Siswa**: Penilaian indikator BSB, BSH, MB, BB, Catatan Anekdot, serta Rapor Perkembangan Semester yang dapat dicetak/PDF.
3. **Upload Kegiatan Belajar Mengajar (KBM)**: Publikasi dokumentasi pembelajaran kelas dengan sistem tanggapan & apresiasi (like).
4. **Upload Kegiatan & Event Sekolah**: Outing Class, Manasik Haji Kecil, Pentas Seni, Kartinian, dll.
5. **Daftar Guru & Staf Pendidik**: Direktori profil Kepala Sekolah, Wali Kelas, & Guru Pengajar.
6. **Daftar Prestasi & Kejuaraan**: Dokumentasi piala kejuaraan siswa & akreditasi sekolah.
7. **Fitur Komentar Orang Tua**: Kolom diskusi interaktif pada KBM, Event, dan Prestasi.
8. **Fitur Chat Direkt 1-on-1**: Obrolan instan antara Wali Murid dan Guru Kelas.
9. **Running Text Pengumuman**: Ticker pengumuman berjalan yang dikelola oleh Admin/Guru.
10. **Galeri Cloud Supabase**: Dokumentasi media terorganisir berbasis Cloud Storage Supabase.
11. **Presensi Online Siswa**: Pencatatan kehadiran harian (Hadir, Sakit, Izin, Alpa).
12. **Jadwal Harian & Menu Snack Sehat**: Informasi jadwal kegiatan kelas & rekomendasi snack gizi seimbang.

---

## 📚 Panduan Pemakaian per Peran

Tutorial langkah-demi-langkah (isian, edit, hapus, dan catatan fungsi tiap kolom) ada di folder **`tutorial/`**:

| Dokumen | Untuk |
|---|---|
| [`tutorial/00-INDEX.md`](tutorial/00-INDEX.md) | Pengantar, cara login, istilah (CP/TP/ATP/RPPH/P5/BB-MB-BSH-BSB), catatan penting & troubleshooting umum |
| [`tutorial/01-PANDUAN-GURU.md`](tutorial/01-PANDUAN-GURU.md) | Guru/Wali Kelas — presensi, KBM, laporan harian, buku kenangan, perencanaan, asesmen & e-Rapor, jurnal, evaluasi, chat |
| [`tutorial/02-PANDUAN-KEPALA-SEKOLAH.md`](tutorial/02-PANDUAN-KEPALA-SEKOLAH.md) | Kepala Sekolah — Prota, adaptasi kurikulum, pipeline tugas, monitoring guru, KPI, supervisi & PKG, inventaris/BOP/ekspor |
| [`tutorial/03-PANDUAN-ORANGTUA.md`](tutorial/03-PANDUAN-ORANGTUA.md) | Orang Tua — laporan harian + emoji/komentar, buku kenangan, KBM, rapor & motivasi, info sekolah, chat |
| [`tutorial/04-PANDUAN-ADMIN.md`](tutorial/04-PANDUAN-ADMIN.md) | Admin — membuat & menautkan akun guru/orang tua/anak, broadcast, running text, event, prestasi, galeri |
| [`tutorial/05-AKUN-DEMO.md`](tutorial/05-AKUN-DEMO.md) | **Akun demo trial**, skenario ujicoba langkah demi langkah, cara seed ke cloud, checklist sebelum publik |
| [`tutorial/06-STATUS-FITUR.md`](tutorial/06-STATUS-FITUR.md) | **Audit status fitur** (tambah/edit/hapus per peran) + cara verifikasi sinkronisasi cloud |
| [`tutorial/07-AKUN-DEMO-UNTUK-ADMIN.md`](tutorial/07-AKUN-DEMO-UNTUK-ADMIN.md) | **Siap dibagikan ke admin/tim**: daftar akun demo, tugas uji per peran, lembar penilaian, teks WhatsApp |

### 📄 Versi PDF (siap cetak / kirim)

Folder **`docs-pdf/`** berisi versi PDF dari semua dokumen di atas:

| PDF | Halaman |
|---|---|
| `docs-pdf/01-PANDUAN-GURU.pdf` | 9 |
| `docs-pdf/02-PANDUAN-KEPALA-SEKOLAH.pdf` | 8 |
| `docs-pdf/03-PANDUAN-ORANGTUA.pdf` | 5 |
| `docs-pdf/04-PANDUAN-ADMIN.pdf` | 4 |
| `docs-pdf/05-AKUN-DEMO.pdf` | 3 |
| `docs-pdf/06-STATUS-FITUR.pdf` | 4 |
| `docs-pdf/07-AKUN-DEMO-UNTUK-ADMIN.pdf` | 4 |

Membuat ulang setelah mengubah file `.md` (tanpa install apa pun — memakai Chrome/Edge headless):

```bash
npm run docs:pdf                                  # konversi dokumen utama (01-04)
node scripts/md-to-pdf.mjs tutorial/05-AKUN-DEMO.md   # konversi file tertentu
```

---

## ❓ Asisten Bantuan "Bantuan MBOIS" (widget di dalam aplikasi)

Tombol **❓ Bantuan** mengambang di semua halaman **setelah login**. Guru, Kepala Sekolah,
Orang Tua, dan Admin bisa mencari cara memakai fitur — jawaban diambil **langsung dari dokumen
`tutorial/*.md`**, sehingga tidak ada halusinasi dan **tanpa biaya API**.

| Bagian | Berkas |
|---|---|
| Penyusun basis pengetahuan (`tutorial/*.md` → JSON) | `scripts/build-help-kb.mjs` |
| Hasil generate (satu berkas per dokumen) | `src/data/help/*.json` + `manifest.json` |
| Saran pertanyaan per halaman | `src/data/helpTopics.js` |
| Mesin pencari (skor kata kunci + sinonim + prioritas tabel Gejala–Solusi) | `src/utils/helpSearch.js` |
| Tampilan widget (panel + tombol) | `src/components/HelpAssistant.jsx` + `HelpAssistant.css` |
| Uji otomatis kualitas pencarian | `scripts/test-help-kb.mjs` |

**Setiap kali isi panduan (`tutorial/*.md`) diubah**, jalankan:

```bash
npm run help:kb      # regenerate src/data/help/*.json
npm run test:help    # pastikan pertanyaan umum tetap menemukan jawaban yang tepat
```

Cara kerja singkat:
1. Widget memuat **hanya dokumen sesuai peran** saat pertama dibuka (Guru ±29 KB, Orang Tua ±19 KB) → hemat kuota HP.
2. **Sebagian dokumen bersifat umum** (Panduan Umum & Status Fitur), tetapi **potongannya bisa dibatasi per peran**:
   audit fitur di `06-STATUS-FITUR.md` dipisah — `A. Admin` hanya untuk Admin Sekolah, `B. Guru` hanya untuk Guru,
   `C. Kepala Sekolah` hanya untuk Kepala Sekolah, `D. Orang Tua` hanya untuk Orang Tua. Aturannya ada di
   `sectionRoles` pada `scripts/build-help-kb.mjs`.
3. Muncul **saran pertanyaan kontekstual** sesuai halaman (mis. di halaman Perencanaan: “Bagaimana cara membuat RPPH 4 langkah?”).
4. Pencarian bebas juga tersedia, lengkap dengan sinonim kata awam (`mengecil` → `kompresi`, `absen` → `presensi`).
5. Jawaban ditampilkan sebagai **langkah bernomor** + tabel isian yang mudah dibaca di HP, ada tombol **Buka halaman** dan **Bacakan** (Web Speech API).
6. Bila belum ada di panduan → muncul “Belum ada di panduan MBOIS”, saran menghubungi Admin/Kepala Sekolah, dan daftar isi panduan.

> ℹ️ Karena tidak ada permintaan jaringan ke layanan AI, fitur ini tetap bekerja walau internet/cloud mati
> dan tidak memerlukan API key. Fase berikutnya (opsional) adalah menjawab pertanyaan lanjutan dengan LLM
> berkonteks terbatas lewat serverless function + kuota per pengguna.

---

## 🔑 Akun Demo Cepat (untuk trial)

| Peran | Username | Password | Catatan |
|---|---|---|---|
| Admin | `admin` | `admin123` | Kelola semua data & akun |
| Kepala Sekolah | `kepsek` | `kepsek123` | Cabang Islam Plus (juga: `kepsekalam` / `kepsek123` untuk Alam Arjuna) |
| Guru | `guru` | `guru123` | Wali Kelas TK-A, 2 anak (juga: `gurub` / `gurub123`, `guruc` / `guruc123`, `guru5` / `guru5pass123`) |
| Orang Tua | `ortu` | `ortu123` | Ibu Fatimah, 2 anak (juga: `ortu2` / `ortu123`, `ortu3` / `ortu123`) |

Akun demo ini **sudah tertanam di aplikasi** (langsung bisa login di hosting) dan otomatis
disinkronkan ke cloud. Bila ingin mengisi ke cloud sejak awal, jalankan
**`supabase_seed_demo.sql`** di Supabase SQL Editor (idempotent & aman).
Daftar lengkap + skenario uji: [`tutorial/05-AKUN-DEMO.md`](tutorial/05-AKUN-DEMO.md).

---

## 🚀 Deploy ke Hosting (trial)

### A. Netlify — cara tercepat (drag & drop, tanpa install apa pun)

1. **Build di komputer** (agar hasil terbaru masuk ke folder `dist`):
   ```powershell
   cd C:\Users\lenovo\KBTKConnect
   npm run build
   ```
   > Build lokal memakai nilai dari `.env` Anda (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`),
   > jadi **tidak perlu** mengisi environment variable di Netlify untuk cara ini.
2. Buka **https://app.netlify.com** → pilih site sekolah → tab **Deploys**.
3. Di kotak *“Need to update your site? Drag and drop your site output folder here”*,
   **seret folder `dist`** (bukan `src`, bukan folder proyek) dari Windows Explorer.
   *Tips Windows:* buka `C:\Users\lenovo\KBTKConnect`, lalu seret folder `dist` ke halaman Netlify.
4. Tunggu ±30 detik sampai status **Published** (opsional: klik deploy → *Rename* → “Tambah fitur Bantuan MBOIS”).
5. Buka alamat site → **hard refresh** `Ctrl + Shift + R`.

### B. Netlify — lewat CLI (bisa “preview dulu”, lalu promosikan)

```powershell
npm install -g netlify-cli      # sekali saja
netlify login                   # buka browser, izinkan akses
cd C:\Users\lenovo\KBTKConnect
npm run build
netlify link                    # kalau belum tertaut: pilih site sekolah yang sudah ada

netlify deploy --dir=dist                 # uji dulu → dapat URL draft (mis. https://xxxx--kbtk.netlify.app)
netlify deploy --dir=dist --prod          # kalau draft sudah OK → naikkan ke produksi
```

### C. Netlify — hubungkan ke Git (deploy otomatis setiap push) *(opsional)*

Project ini **belum** berupa repo Git. Bila ingin otomatis:
```powershell
git init
git add .
git commit -m "MBOIS + fitur Bantuan"
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```
Lalu di Netlify: **Add new site → Import an existing project** → pilih repo →
Build command `npm run build` → Publish directory `dist`.
⚠️ **Wajib** isi juga *Site configuration → Environment variables*: `VITE_SUPABASE_URL` dan
`VITE_SUPABASE_ANON_KEY` (karena build dilakukan di server Netlify, bukan di komputer Anda).
File `.env` tidak ikut ter-push (sudah ada di `.gitignore`) — memang seharusnya begitu.

### Konfigurasi yang sudah disiapkan di repo

| Berkas | Fungsi |
|---|---|
| `netlify.toml` | `npm run build` → publish `dist`, plus rewrite SPA & header keamanan |
| `public/_redirects` | Menyalin aturan `/* /index.html 200` ke `dist/` agar `/parent/evaluations` tidak 404 saat di-refresh |

### Checklist setelah deploy

1. Login `admin` / `admin123` → pastikan data contoh muncul.
2. Klik tombol **❓ Bantuan** (kanan bawah, di atas menu bawah) → coba cari **“cara isi presensi”** →
   pastikan muncul langkah bernomor + tombol **Buka halaman**.
3. Buka tautan dalam secara langsung, mis. `https://<site>/parent/evaluations` lalu refresh → tidak boleh 404.
4. Login `kepsek` dan `guru` → coba ubah data, lalu buka dari perangkat lain untuk memastikan sinkron cloud.
5. Sebelum data nyata: perketat **RLS** Supabase (saat ini `USING (TRUE)`) dan ganti password demo.

### Bila perubahan tidak muncul

- Pastikan yang diseret benar-benar folder **`dist`** hasil `npm run build` terbaru.
- Hard refresh `Ctrl + Shift + R` (nama berkas JS sudah ber-hash, jadi biasanya langsung berubah).
- Untuk site yang terhubung Git: **Deploys → Trigger deploy → Clear cache and deploy site**.



---

## 🔑 Akun Demo Interaktif

| Role | Username | Password | Deskripsi / Penanggung Jawab |
|---|---|---|---|
| **Super Admin** | `admin` | `admin123` | Pengelola Sekolah (Running Text, Events, Prestasi, Cloud Gallery) |
| **Guru (Wali Kelas TK-A)** | `bundasari` | `sari123` | Bunda Sari (Upload KBM, Presensi, Input Evaluasi & Rapor) |
| **Guru (Wali Kelas TK-B)** | `bundarina` | `rina123` | Bunda Rina (Wali Kelas TK-B Pelangi) |
| **Orang Tua / Wali** | `ibufatimah` | `fatimah123` | Ibu Fatimah (Orang Tua Ananda Azzam Habibi & Aisyah) |

---

## 🛠️ Cara Menjalankan Aplikasi di Localhost

1. Pastikan Anda berada di direktori project:
   ```bash
   cd C:\Users\lenovo\KBTKConnect
   ```
2. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
3. Buka browser di alamat `http://localhost:5173`.

---

## 🧩 Roadmap Modul MBOIS (adaptasi rancangan `rancangan_aplikasi_paud_mbois.md`)

| Modul | Untuk | Isi | Status |
|---|---|---|---|
| **1. Perencanaan Pembelajaran** | Guru | Bank Data **CP/TP/ATP** Kurikulum Merdeka (dropdown + cetak ATP) · **Smart RPPH/Modul Ajar Builder** (harian & mingguan, draft→FINAL, cetak) · **Tagging P5 + Kearifan Lokal Malang/Jatim** | ✅ Selesai |
| **2. Asesmen & Evaluasi Harian** | Guru | 4 asesmen wajib (Catatan Anekdot, Lembar Ceklis BB/MB/BSH/BSB, Hasil Karya + foto, Foto Berseri) · **Auto-draft narasi e-Rapor** per elemen CP (salin ke e-Rapor PAUD) | ✅ Selesai |
| **3. Monitoring & Supervisi** | Kepala Sekolah | **KPI Dashboard guru** (kelengkapan RPPH/asesmen/jurnal + tombol "Ingatkan") · **Supervisi & PKG digital** (rubrik 16 indikator skor 1–4, editable, cetak instrumen) · **Kehadiran + Jurnal Mengajar** (rekap jam kerja) | ✅ Selesai |
| **4. Ekspor Administrasi Terpusat** | Operator/Kepsek | **10 dataset Export CSV** (siswa/Dapodik, guru, absensi, jam mengajar, presensi guru, asesmen, RPPH, inventaris, BOP) · **Inventaris** + total nilai · **BOP/LPJ** + rekap kategori | ✅ Selesai |

**Menu akses cepat:**
- **Guru** → dashboard → *Menu Cepat*: 🗂️ Perencanaan · 📝 Asesmen · 🕒 Jurnal & Jam
- **Kepala Sekolah / Admin** → kartu **🧩 Menu MBOIS** di dashboard (Supervisi/PKG & KPI, Ekspor & Inventaris, CP/TP & RPPH, Jurnal)
- URL langsung: `/teacher/planning` · `/teacher/assessment` · `/teacher/journal` · `/principal/supervision` · `/export-center`
- Data tersinkron ke tabel `kbtk_cp_elements`, `kbtk_p5_themes`, `kbtk_rpph_plans`, `kbtk_assessments`,
  `kbtk_pkg_rubric`, `kbtk_supervisions`, `kbtk_teacher_attendances`, `kbtk_teaching_journals`,
  `kbtk_inventory`, `kbtk_bop_entries` (lihat **BLOK 12 & 13** di `SUPABASE_SQL_GUIDE.md`).

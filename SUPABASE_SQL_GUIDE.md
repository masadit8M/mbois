# Panduan SQL Supabase — KBTKConnect

## Konvensi kerja (WAJIB diikuti di setiap sesi)

Setiap kali ada perubahan/tambahan yang menyentuh database Supabase (tabel baru,
kolom baru, policy, index, dsb.), asisten **harus selalu**:

1. Menyertakan **blok SQL siap-copas** langsung di jawaban, dengan format instruksi tetap:

   > **Database (Supabase):** Buka **SQL Editor → New query → copas SQL di bawah → Run**.
   > ```sql
   > -- (blok SQL lengkap, jangan ringkas)
   > ```

2. Membuat blok SQL **idempotent** — aman dijalankan berulang kali:
   - Tabel baru: `CREATE TABLE IF NOT EXISTS ...`
   - Kolom baru: `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...`
   - Policy: `DROP POLICY IF EXISTS ...;` sebelum `CREATE POLICY ...`
   - Index: `CREATE INDEX IF NOT EXISTS ...`
   - Constraint/trigger: pakai `DROP ... IF EXISTS` dulu

3. Menjelaskan statusnya:
   - **Wajib dijalankan sekarang** — jika fitur langsung tergantung tabel/relay Supabase.
   - **Baru wajib nanti** — jika aplikasi masih jalan dengan mock/localStorage dan
     tabel hanya persiapan (sebutkan dengan jelas).

4. Mengupdate file `supabase_schema_kbtk.sql` dengan blok yang sama (append di bawah,
   jangan ubah blok lama), sehingga file itu selalu menjadi "source of truth" lengkap
   untuk setup database dari nol.

5. Mengingatkan pengguna bahwa **user tidak perlu bertanya** bagian mana yang harus
   dicopas — blok yang diberikan di jawaban adalah satu-satunya yang perlu dijalankan.

## Riwayat blok SQL yang sudah diberikan

| Tanggal | Blok | Status | Lokasi di supabase_schema_kbtk.sql |
|---|---|---|---|
| — | Setup awal (tabel inti: siswa, guru, kelas, laporan, dll.) | Sudah dijalankan | Bagian atas file |
| 2026-08-30 | `BLOK: BROADCAST PENGUMUMAN & KEGIATAN (Admin)` — tabel `kbtk_broadcasts` + RLS read + index `targetBranchId` | **Belum dijalankan** — baru wajib saat migrasi dari localStorage ke Supabase | Blok sebelum paling bawah |
| 2026-08-30 | `BLOK: AUTH & AKUN NYATA (FASE 3 - LANGKAH 1)` — kolom `name`/`"branchId"` di `kbtk_user_accounts` + policy RLS select/insert/update | **WAJIB dijalankan sekarang** — dipakai fitur login & akun nyata | Blok sebelum paling bawah |
| 2026-08-30 | `BLOK: SINKRONISASI DATA (FASE 3 - LANGKAH 2)` — kolom `color` di `kbtk_teachers`/`kbtk_children`, policy read `kbtk_parents`, policy insert/update/delete untuk teachers/parents/children/classes/broadcasts, jaminan seed cabang & kelas | **WAJIB dijalankan sekarang** — dipakai sinkronisasi CRUD guru/ortu/anak/kelas/broadcast lintas perangkat | Blok sebelum paling bawah |
| 2026-08-30 | `BLOK: KONTEN & MEDIA NYATA (FASE 3 - LANGKAH 3)` — policy insert/update ( + re-declare read) untuk `kbtk_daily_reports`/`kbtk_documentation`/`kbtk_parent_responses` + Storage bucket publik `photos` + policy `storage.objects` bucket photos | **WAJIB dijalankan sekarang** — dipakai sinkronisasi laporan harian, buku kenangan, respon ortu & upload foto (Storage) | Blok sebelum paling bawah |
| 2026-08-30 | `BLOK: EDIT & HAPUS AKUN (FASE 3 - TAMBAHAN)` — policy DELETE untuk `kbtk_user_accounts`, `kbtk_teachers`, `kbtk_parents` | **WAJIB dijalankan sekarang** — dipakai fitur edit & hapus akun dari UI admin (hapus ikut menghapus profil guru/ortu terkait) | Blok paling bawah |
| 2026-09-01 | `BLOK 8: ROLE KEPALA SEKOLAH / PRINCIPAL (FASE 3 - TAMBAHAN)` — CHECK constraint kolom `role` di `kbtk_user_accounts` diperluas dengan `'principal'` (drop + add constraint, idempotent) | **WAJIB dijalankan sekarang** — tanpa blok ini akun kepsek (kepsek-ip / kepsek-alam, role `principal`) gagal tersinkron ke cloud (login tetap jalan via fallback lokal) | Blok paling bawah |
| 2026-09-01 | `BLOK 9: RESET DATA DUMMY (MODE BERSIH)` — DELETE semua baris dummy di 8 tabel (daily_reports, parent_responses, documentation, broadcasts, children, parents, teachers, user_accounts); `kbtk_branches` & `kbtk_classes` dipertahankan (struktur/FK) | **WAJIB dijalankan sekarang** — app mulai tanpa dummy; tanpa blok ini merge dua arah menarik kembali data lama dari cloud ke app | Blok paling bawah |
| 2026-09-01 | `BLOK 10: SINKRON PENUH SEMUA FITUR (FASE 3 - LANGKAH 4)` — kolom tambahan (classId/branchId/likedByParent/unreadCount/recommendation) di 9 tabel lama; 5 tabel baru (running_texts, attendances + UNIQUE(childId,date), annual_programs, curriculum_adaptations, principal_tasks); policy penuh read/insert/update/delete untuk tabel baru & policy write untuk 9 tabel lama; storage bucket publik `school-gallery` | **WAJIB dijalankan sekarang** — dipakai sinkron penuh semua fitur (kurikulum, KBM, galeri, chat, komentar, evaluasi, rapor, presensi, running text, event, prestasi, prota/adaptasi/tugas kepsek) | Blok paling bawah |
| 2026-10-09 | `BLOK 11: MEDIA GURU → ORANG TUA + RESPON EMOJI & KOMENTAR (FASE 5)` — kolom `isReaction`/`emoji`/`seenByTeacher` di `kbtk_comments`; kolom `seenByParentAt` di `kbtk_daily_reports`; `kbtk_documentation."mediaUrl"` jadi boleh NULL; `file_size_limit` 45 MB + `allowed_mime_types` (gambar & video) untuk bucket `photos` & `school-gallery`; index `idx_kbtk_comments_target` | **WAJIB dijalankan sekarang** — tanpa blok ini: kolom respon emoji/status dibaca tidak tersimpan di cloud, dan unggahan media tanpa foto bisa ditolak (mediaUrl NOT NULL) | Blok paling bawah |
| 2026-10-09 | `BLOK 12: MBOIS MODUL 1 — PERENCANAAN PEMBELAJARAN` — 3 tabel baru: `kbtk_cp_elements` (Bank CP + TP jsonb), `kbtk_p5_themes` (tema P5 kearifan lokal + dimensi), `kbtk_rpph_plans` (RPPH/RPPM: type, date/weekStart, cpIds/tpIds/p5ThemeIds/p5Dimensi, langkah kegiatan, status draft/final) + policy read/insert/update/delete + index | **WAJIB dijalankan sekarang** — dipakai menu 🗂️ Perencanaan guru (`/teacher/planning`): Bank CP/TP/ATP, RPPH/Modul Ajar Builder, tagging P5 | Blok paling bawah |
| 2026-10-09 | `BLOK 13: MBOIS MODUL 2–4 — ASESMEN, SUPERVISI/PKG, JURNAL, INVENTARIS & BOP` — 7 tabel baru: `kbtk_assessments` (4 asesmen harian + items jsonb + mediaUrls), `kbtk_pkg_rubric` (indikator rubrik editable), `kbtk_supervisions` (rubric jsonb skor 1–4), `kbtk_teacher_attendances` (check-in/out + status), `kbtk_teaching_journals` (jurnal per sesi), `kbtk_inventory` (inventaris + nilai), `kbtk_bop_entries` (penggunaan BOP) + policy read/insert/update/delete + index rekap | **WAJIB dijalankan sekarang** — dipakai menu 📝 Asesmen & e-Rapor, 📊 Supervisi/PKG & KPI, 🕒 Jurnal & Jam Kerja, 📤 Ekspor/Inventaris/BOP | Blok paling bawah |




## Cara setup dari nol (kalau database masih kosong)

Jalankan **seluruh isi** `supabase_schema_kbtk.sql` dari atas sampai bawah sekali
jalan di SQL Editor — semua blok di dalamnya sudah idempotent.

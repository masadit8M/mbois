-- =========================================================================
-- MBOIS - BLOK 15: TIGA DOKUMEN KURIKULUM (PROTA, ATP-CP, KSP)
-- =========================================================================
-- Isi:
--   1) Menambah kolom "docType" pada tabel kbtk_annual_programs.
--      Nilai: 'prota' | 'atp-cp' | 'ksp'
--        'prota'  -> Program Tahunan
--        'atp-cp' -> Alur Tujuan Pembelajaran & Capaian Pembelajaran
--        'ksp'    -> Kurikulum Satuan Pendidikan
--   2) Mengisi baris lama dengan 'prota' (dokumen sebelum blok ini = Prota).
--   3) Membersihkan kolom lampiran percobaan yang tidak dipakai lagi
--      ("atpUrl", "atpFileName", "deteksiUrl", "deteksiFileName").
--   4) Memastikan policy read/insert/update/delete tetap ada.
--
-- Cara pakai:
--   1) Supabase -> SQL Editor -> New query
--   2) Tempel SELURUH isi file ini -> Run
--   3) Hasil yang diharapkan: "Success. No rows returned"
--   4) Jalankan file ini SENDIRI (jangan digabung dengan file SQL lain),
--      karena bila satu perintah gagal, semua perintah ikut dibatalkan.
--   5) File ini IDEMPOTENT: aman dijalankan berulang kali.
--
-- Catatan: tanpa blok ini, Prota/ATP-CP/KSP tetap tampil di guru, tetapi
-- jenis dokumennya hanya tersimpan di perangkat Kepala Sekolah
-- (localStorage), tidak ikut tersinkron ke cloud. Seluruh file sengaja hanya
-- memakai karakter ASCII agar tidak rusak saat disalin ke SQL Editor.
-- =========================================================================

-- -------------------------------------------------------------------------
-- BAGIAN 1: KOLOM JENIS DOKUMEN
-- -------------------------------------------------------------------------
ALTER TABLE kbtk_annual_programs ADD COLUMN IF NOT EXISTS "docType" TEXT DEFAULT 'prota';

-- Baris lama (dibuat sebelum ada jenis dokumen) dianggap Prota.
UPDATE kbtk_annual_programs SET "docType" = 'prota' WHERE "docType" IS NULL;

-- -------------------------------------------------------------------------
-- BAGIAN 2: BERSIHKAN KOLOM PERCOBAAN YANG TIDAK DIPAKAI
-- (aman walau kolomnya memang belum pernah dibuat)
-- -------------------------------------------------------------------------
ALTER TABLE kbtk_annual_programs DROP COLUMN IF EXISTS "atpUrl";
ALTER TABLE kbtk_annual_programs DROP COLUMN IF EXISTS "atpFileName";
ALTER TABLE kbtk_annual_programs DROP COLUMN IF EXISTS "deteksiUrl";
ALTER TABLE kbtk_annual_programs DROP COLUMN IF EXISTS "deteksiFileName";

-- -------------------------------------------------------------------------
-- BAGIAN 3: POLICY (dijaga tetap ada, idempotent)
-- -------------------------------------------------------------------------
ALTER TABLE kbtk_annual_programs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mbois_rw_select" ON kbtk_annual_programs;
CREATE POLICY "mbois_rw_select" ON kbtk_annual_programs FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "mbois_rw_insert" ON kbtk_annual_programs;
CREATE POLICY "mbois_rw_insert" ON kbtk_annual_programs FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_update" ON kbtk_annual_programs;
CREATE POLICY "mbois_rw_update" ON kbtk_annual_programs FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_delete" ON kbtk_annual_programs;
CREATE POLICY "mbois_rw_delete" ON kbtk_annual_programs FOR DELETE USING (TRUE);

-- -------------------------------------------------------------------------
-- BAGIAN 4: VERIFIKASI
-- -------------------------------------------------------------------------
-- (a) kolom "docType" harus muncul
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'kbtk_annual_programs'
  AND column_name = 'docType';

-- (b) sebaran jenis dokumen (prota / atp-cp / ksp)
SELECT "docType", COUNT(*) AS jumlah
FROM kbtk_annual_programs
GROUP BY "docType"
ORDER BY "docType";

-- (c) kolom percobaan sudah tidak ada (harus 0 baris)
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'kbtk_annual_programs'
  AND column_name IN ('atpUrl','atpFileName','deteksiUrl','deteksiFileName');

-- (d) policy tabel harus ada 4 baris (select/insert/update/delete)
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename = 'kbtk_annual_programs'
ORDER BY cmd;

-- -------------------------------------------------------------------------
-- BAGIAN 5: CATATAN
-- -------------------------------------------------------------------------
-- * Tiga tombol upload di dashboard Kepala Sekolah (Upload Prota / Upload
--   ATP-CP / Upload KSP) memakai tabel yang sama, dibedakan kolom "docType".
-- * Bila ingin kembali mengizinkan hanya menambah (audit trail), hapus policy
--   DELETE-nya:
--       DROP POLICY "mbois_rw_delete" ON kbtk_annual_programs;
-- * Perketat sebelum data nyata: ganti USING (TRUE) dengan pemeriksaan
--   login/role (mis. hanya kepala sekolah yang boleh INSERT/DELETE).
-- =========================================================================

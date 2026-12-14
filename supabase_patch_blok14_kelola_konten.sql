-- =========================================================================
-- MBOIS - BLOK 14: KELOLA KONTEN (HAPUS/KOREKSI) + JADWAL & MENU SNACK
-- =========================================================================
-- Isi:
--   1) Membuat 2 tabel baru: kbtk_daily_schedules & kbtk_snack_menus
--   2) Menambah policy SELECT/INSERT/UPDATE/DELETE untuk 18 tabel konten
--      agar tombol Hapus/Koreksi di aplikasi ikut tersimpan ke cloud.
--
-- Cara pakai:
--   1) Supabase -> SQL Editor -> New query
--   2) Tempel SELURUH isi file ini -> Run
--   3) Hasil yang diharapkan: "Success. No rows returned"
--   4) Jalankan file ini SENDIRI (jangan digabung dengan file SQL lain),
--      karena bila satu perintah gagal, semua perintah ikut dibatalkan.
--   5) File ini IDEMPOTENT: aman dijalankan berulang kali.
--
-- Catatan: policy di sini masih terbuka (USING (TRUE)) seperti blok-blok
-- sebelumnya, jadi cocok untuk TRIAL internal. Perketat sebelum memuat data
-- nyata (mis. hanya admin/kepala sekolah boleh DELETE).
-- Seluruh file sengaja hanya memakai karakter ASCII agar tidak rusak saat
-- disalin ke SQL Editor.
-- =========================================================================

-- -------------------------------------------------------------------------
-- BAGIAN 1: TABEL BARU (jadwal harian & menu snack, dulu statis di kode)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kbtk_daily_schedules (
  id TEXT PRIMARY KEY,
  time TEXT,
  activity TEXT,
  location TEXT,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kbtk_snack_menus (
  id TEXT PRIMARY KEY,
  day TEXT,
  menu TEXT,
  note TEXT,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE kbtk_daily_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_snack_menus     ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mbois_rw_select" ON kbtk_daily_schedules;
CREATE POLICY "mbois_rw_select" ON kbtk_daily_schedules FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "mbois_rw_insert" ON kbtk_daily_schedules;
CREATE POLICY "mbois_rw_insert" ON kbtk_daily_schedules FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_update" ON kbtk_daily_schedules;
CREATE POLICY "mbois_rw_update" ON kbtk_daily_schedules FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_delete" ON kbtk_daily_schedules;
CREATE POLICY "mbois_rw_delete" ON kbtk_daily_schedules FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "mbois_rw_select" ON kbtk_snack_menus;
CREATE POLICY "mbois_rw_select" ON kbtk_snack_menus FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "mbois_rw_insert" ON kbtk_snack_menus;
CREATE POLICY "mbois_rw_insert" ON kbtk_snack_menus FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_update" ON kbtk_snack_menus;
CREATE POLICY "mbois_rw_update" ON kbtk_snack_menus FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "mbois_rw_delete" ON kbtk_snack_menus;
CREATE POLICY "mbois_rw_delete" ON kbtk_snack_menus FOR DELETE USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_kbtk_schedules_branch ON kbtk_daily_schedules("branchId");
CREATE INDEX IF NOT EXISTS idx_kbtk_snacks_branch    ON kbtk_snack_menus("branchId");

-- -------------------------------------------------------------------------
-- BAGIAN 2: POLICY untuk 18 tabel konten yang sudah ada
-- Nama policy "mbois_rw_*" tidak bentrok dengan policy lama (selalu di-DROP
-- dulu), sehingga aman dijalankan berulang.
-- -------------------------------------------------------------------------
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'kbtk_kbm_activities',
    'kbtk_documentation',
    'kbtk_daily_reports',
    'kbtk_school_events',
    'kbtk_achievements',
    'kbtk_school_gallery',
    'kbtk_comments',
    'kbtk_parent_responses',
    'kbtk_curriculum_plans',
    'kbtk_evaluations',
    'kbtk_semester_reports',
    'kbtk_annual_programs',
    'kbtk_curriculum_adaptations',
    'kbtk_inventory',
    'kbtk_bop_entries',
    'kbtk_attendances',
    'kbtk_running_texts',
    'kbtk_principal_tasks'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "mbois_rw_select" ON %I', t);
    EXECUTE format('CREATE POLICY "mbois_rw_select" ON %I FOR SELECT USING (TRUE)', t);
    EXECUTE format('DROP POLICY IF EXISTS "mbois_rw_insert" ON %I', t);
    EXECUTE format('CREATE POLICY "mbois_rw_insert" ON %I FOR INSERT WITH CHECK (TRUE)', t);
    EXECUTE format('DROP POLICY IF EXISTS "mbois_rw_update" ON %I', t);
    EXECUTE format('CREATE POLICY "mbois_rw_update" ON %I FOR UPDATE USING (TRUE) WITH CHECK (TRUE)', t);
    EXECUTE format('DROP POLICY IF EXISTS "mbois_rw_delete" ON %I', t);
    EXECUTE format('CREATE POLICY "mbois_rw_delete" ON %I FOR DELETE USING (TRUE)', t);
  END LOOP;
END $$;

-- -------------------------------------------------------------------------
-- BAGIAN 3: VERIFIKASI
-- -------------------------------------------------------------------------
-- (a) dua tabel baru sudah ada (harus muncul 2 baris)
SELECT table_name
FROM information_schema.tables
WHERE table_name IN ('kbtk_daily_schedules','kbtk_snack_menus')
ORDER BY table_name;

-- (b) daftar policy baru (harus muncul banyak baris, termasuk DELETE)
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE policyname LIKE 'mbois_rw_%'
ORDER BY tablename, cmd;

-- -------------------------------------------------------------------------
-- BAGIAN 4: CATATAN
-- -------------------------------------------------------------------------
-- * Setelah blok ini dijalankan, tombol Hapus/Koreksi di aplikasi akan
--   tersinkron ke cloud (sebelumnya hanya terhapus di perangkat setempat).
-- * Bila ingin kembali bersikap "hanya boleh menambah" (audit trail), hapus
--   policy DELETE-nya, contoh:
--       DROP POLICY "mbois_rw_delete" ON kbtk_kbm_activities;
-- * Perketat sebelum data nyata: ganti USING (TRUE) dengan pemeriksaan
--   login/role (mis. hanya admin/kepala sekolah yang boleh DELETE).
-- =========================================================================


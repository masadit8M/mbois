-- ============================================================
-- KBTKCONNECT - Supabase Database Schema (KB & TK Terpadu)
-- Jalankan skrip ini di SQL Editor Supabase milik Anda nanti
--
-- CATATAN PENTING:
-- Semua tabel diberi prefix "kbtk_" karena project Supabase ini
-- dipakai bersama oleh beberapa webapp lain. Prefix mencegah
-- bentrok dengan tabel: user_accounts, teachers, parents,
-- children, chats, messages, dll yang sudah ada di project ini.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABEL: kbtk_user_accounts
CREATE TABLE IF NOT EXISTS kbtk_user_accounts (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'teacher', 'parent')),
  "userId" TEXT NOT NULL,
  "isActive" BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL: kbtk_teachers
CREATE TABLE IF NOT EXISTS kbtk_teachers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "roleTitle" TEXT,
  phone TEXT,
  class TEXT,
  education TEXT,
  motto TEXT,
  bio TEXT,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL: kbtk_parents
CREATE TABLE IF NOT EXISTS kbtk_parents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  "childIds" JSONB DEFAULT '[]',
  photo TEXT,
  occupation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL: kbtk_children
CREATE TABLE IF NOT EXISTS kbtk_children (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  age TEXT,
  class TEXT,
  "parentId" TEXT,
  "teacherId" TEXT,
  photo TEXT,
  "birthDate" DATE,
  hobby TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL: kbtk_curriculum_plans (Program Kerja Kurikulum 1 Tahun)
CREATE TABLE IF NOT EXISTS kbtk_curriculum_plans (
  id TEXT PRIMARY KEY,
  "targetGroup" TEXT NOT NULL, -- KB, TK-A, TK-B
  semester TEXT NOT NULL,      -- Semester 1 / 2
  month TEXT NOT NULL,
  theme TEXT NOT NULL,
  "subTheme" TEXT NOT NULL,
  objectives JSONB DEFAULT '[]',
  outcomes JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL: kbtk_kbm_activities (Kegiatan Belajar Mengajar)
CREATE TABLE IF NOT EXISTS kbtk_kbm_activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  "teacherId" TEXT NOT NULL,
  "targetClass" TEXT NOT NULL,
  date DATE NOT NULL,
  description TEXT DEFAULT '',
  "mediaUrls" JSONB DEFAULT '[]',
  likes INTEGER DEFAULT 0,
  "taggedChildren" JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL: kbtk_school_events (Kegiatan & Agenda Sekolah)
CREATE TABLE IF NOT EXISTS kbtk_school_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  "eventDate" DATE NOT NULL,
  location TEXT,
  description TEXT,
  "bannerUrl" TEXT,
  gallery JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABEL: kbtk_achievements (Prestasi & Kejuaraan Sekolah)
CREATE TABLE IF NOT EXISTS kbtk_achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  "winnerName" TEXT,
  date DATE NOT NULL,
  description TEXT,
  "trophyPhoto" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABEL: kbtk_school_gallery (Galeri Sekolah Cloud)
CREATE TABLE IF NOT EXISTS kbtk_school_gallery (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  "mediaUrl" TEXT NOT NULL,
  "uploaderName" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TABEL: kbtk_comments (Komentar Orang Tua & Guru)
CREATE TABLE IF NOT EXISTS kbtk_comments (
  id TEXT PRIMARY KEY,
  "targetId" TEXT NOT NULL,
  "targetType" TEXT NOT NULL, -- kbm, event, achievement
  "userId" TEXT NOT NULL,
  "userName" TEXT NOT NULL,
  "userRole" TEXT NOT NULL,
  "userPhoto" TEXT,
  text TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 11. TABEL: kbtk_chats (Chat Direct 1-on-1)
CREATE TABLE IF NOT EXISTS kbtk_chats (
  id TEXT PRIMARY KEY,
  participants JSONB NOT NULL DEFAULT '[]',
  "childId" TEXT,
  "childName" TEXT,
  "teacherName" TEXT,
  "parentName" TEXT,
  "lastMessage" TEXT,
  "lastTime" TIMESTAMPTZ DEFAULT NOW(),
  messages JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TABEL: kbtk_evaluations & kbtk_semester_reports (BSB/BSH/MB/BB & Rapor PAUD)
CREATE TABLE IF NOT EXISTS kbtk_evaluations (
  id TEXT PRIMARY KEY,
  "childId" TEXT NOT NULL,
  "teacherId" TEXT NOT NULL,
  date DATE NOT NULL,
  type TEXT DEFAULT 'Evaluasi Mingguan PAUD',
  "domainScores" JSONB DEFAULT '{}',
  "anecdotalNotes" TEXT,
  "artworkNotes" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kbtk_semester_reports (
  id TEXT PRIMARY KEY,
  "childId" TEXT NOT NULL,
  "academicYear" TEXT NOT NULL,
  semester TEXT NOT NULL,
  "evaluationsSummary" JSONB DEFAULT '{}',
  "teacherNotes" TEXT,
  "attendanceSummary" JSONB DEFAULT '{}',
  "heightWeight" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Aktifkan RLS untuk semua tabel (KEAMANAN WAJIB)
-- Tanpa policy di bawah ini, semua akses via anon/authenticated key akan DITOLAK.
-- Policy akan ditambahkan bertahap saat integrasi aplikasi berlangsung.
-- CATATAN: Aplikasi masih memakai mock data, jadi tidak ada yang rusak.
ALTER TABLE kbtk_user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_children ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_curriculum_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_kbm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_school_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_school_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_semester_reports ENABLE ROW LEVEL SECURITY;

-- Policy awal: izinkan BACA (SELECT) semua orang via anon key
-- untuk konten yang memang publik (profil guru, kegiatan, galeri, dsb).
-- Tanpa policy SELECT, tampilan publik akan kosong saat integrasi.
-- Policy WRITE masih ditutup; akan dibuka per-tabel sesuai kebutuhan
-- (misal: hanya user login yang boleh berkomentar/chat).
--
-- KHUSUS kbtk_user_accounts: sengaja TIDAK diberi policy read publik,
-- karena isinya berisi password. Login akan ditangani via fungsi RPC
-- aman (atau Supabase Auth) saat integrasi, bukan SELECT langsung.
DROP POLICY IF EXISTS "kbtk_public_read" ON kbtk_teachers;
CREATE POLICY "kbtk_public_read" ON kbtk_teachers FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_children_public_read" ON kbtk_children;
CREATE POLICY "kbtk_children_public_read" ON kbtk_children FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_plans_public_read" ON kbtk_curriculum_plans;
CREATE POLICY "kbtk_curriculum_plans_public_read" ON kbtk_curriculum_plans FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_kbm_activities_public_read" ON kbtk_kbm_activities;
CREATE POLICY "kbtk_kbm_activities_public_read" ON kbtk_kbm_activities FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_school_events_public_read" ON kbtk_school_events;
CREATE POLICY "kbtk_school_events_public_read" ON kbtk_school_events FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_achievements_public_read" ON kbtk_achievements;
CREATE POLICY "kbtk_achievements_public_read" ON kbtk_achievements FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_school_gallery_public_read" ON kbtk_school_gallery;
CREATE POLICY "kbtk_school_gallery_public_read" ON kbtk_school_gallery FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_comments_public_read" ON kbtk_comments;
CREATE POLICY "kbtk_comments_public_read" ON kbtk_comments FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_chats_public_read" ON kbtk_chats;
CREATE POLICY "kbtk_chats_public_read" ON kbtk_chats FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_evaluations_public_read" ON kbtk_evaluations;
CREATE POLICY "kbtk_evaluations_public_read" ON kbtk_evaluations FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_semester_reports_public_read" ON kbtk_semester_reports;
CREATE POLICY "kbtk_semester_reports_public_read" ON kbtk_semester_reports FOR SELECT USING (TRUE);

-- ═══════════════════════════════════════════════════════════════════════
-- MULTI-BRANCH (ISOLASI PER CABANG)
-- 2 cabang: Islam Plus Arjuna (branch-ip) & Alam Arjuna (branch-alam)
-- Jalankan ulang script ini AMAN (idempotent) di Supabase SQL Editor.
-- ═══════════════════════════════════════════════════════════════════════

-- 1) Tabel cabang
CREATE TABLE IF NOT EXISTS kbtk_branches (
  id          TEXT PRIMARY KEY,            -- 'branch-ip' / 'branch-alam'
  name        TEXT NOT NULL,               -- 'KB-TK Islam Plus Arjuna'
  short_name  TEXT NOT NULL,               -- 'Islam Plus Arjuna'
  color       TEXT,                        -- warna identitas cabang
  address     TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE kbtk_branches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_branches_public_read" ON kbtk_branches;
CREATE POLICY "kbtk_branches_public_read" ON kbtk_branches FOR SELECT USING (TRUE);

-- 2) Seed data cabang (aman dijalankan ulang)
INSERT INTO kbtk_branches (id, name, short_name, color, address, phone) VALUES
  ('branch-ip',   'KB-TK Islam Plus Arjuna', 'Islam Plus Arjuna', '#059669', 'Jl. Arjuna No. 12, Kel. Sukamaju',    '0812-1111-2200'),
  ('branch-alam', 'KB-TK Alam Arjuna',       'Alam Arjuna',       '#d97706', 'Jl. Arjuna Raya No. 45, Kel. Sukamaju','0812-1111-4400')
ON CONFLICT (id) DO NOTHING;

-- 3) Kolom branch_id di semua tabel data (NULL / 'branch-ip' = cabang Islam Plus)
ALTER TABLE kbtk_user_accounts     ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_teachers          ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_parents           ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_children          ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_curriculum_plans  ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_kbm_activities    ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_school_events     ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_achievements      ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_school_gallery    ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_comments          ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_chats             ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_evaluations       ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);
ALTER TABLE kbtk_semester_reports  ADD COLUMN IF NOT EXISTS branch_id TEXT REFERENCES kbtk_branches(id);

-- 4) Index untuk filtering per cabang
CREATE INDEX IF NOT EXISTS idx_kbtk_teachers_branch   ON kbtk_teachers (branch_id);
CREATE INDEX IF NOT EXISTS idx_kbtk_children_branch   ON kbtk_children (branch_id);
CREATE INDEX IF NOT EXISTS idx_kbtk_parents_branch    ON kbtk_parents (branch_id);
CREATE INDEX IF NOT EXISTS idx_kbtk_kbm_branch        ON kbtk_kbm_activities (branch_id);
CREATE INDEX IF NOT EXISTS idx_kbtk_chats_branch      ON kbtk_chats (branch_id);
CREATE INDEX IF NOT EXISTS idx_kbtk_comments_branch   ON kbtk_comments (branch_id);

-- CATATAN ISOLASI (RLS per cabang):
-- Saat login Supabase Auth sudah aktif dan JWT membawa branch_id,
-- policy read publik di atas nantinya diperketat menjadi:
--   USING (branch_id = auth.jwt() ->> 'branch_id')
-- sehingga isolasi antar cabang dijamin di level DATABASE, bukan hanya UI.

-- ═══════════════════════════════════════════════════════════════════
-- STRUKTUR KELAS RESMI (KB Ceria, KB Mandiri, TK-A, TK-B per cabang)
-- + FITUR "PERJALANAN BELAJAR ANANDA"
--   (Laporan Harian, Buku Kenangan / Dokumentasi, Respon Orang Tua)
-- Semua statement di bawah IDEMPOTENT — aman dijalankan ulang.
-- ═══════════════════════════════════════════════════════════════════

-- 1) Tabel kelas: setiap cabang memiliki 4 kelas (KB Ceria, KB Mandiri, TK-A, TK-B)
CREATE TABLE IF NOT EXISTS kbtk_classes (
  id TEXT PRIMARY KEY,
  "branchId" TEXT NOT NULL REFERENCES kbtk_branches(id),
  level TEXT NOT NULL,             -- 'KB' | 'TK-A' | 'TK-B'
  name TEXT NOT NULL,              -- 'KB Ceria', 'KB Mandiri', 'TK-A', 'TK-B'
  "homeroomTeacherId" TEXT,        -- tanpa FK: data guru belum di-sync ke DB (Fase 3)
  color TEXT DEFAULT '#7B2FBE',
  "ageRange" TEXT,
  schedule TEXT,
  capacity INTEGER DEFAULT 15
);
-- Hapus FK lama jika tabel sempat dibuat dengan REFERENCES (idempotent)
ALTER TABLE kbtk_classes DROP CONSTRAINT IF EXISTS "kbtk_classes_homeroomTeacherId_fkey";
ALTER TABLE kbtk_classes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_classes_public_read" ON kbtk_classes;
CREATE POLICY "kbtk_classes_public_read" ON kbtk_classes FOR SELECT USING (TRUE);

-- 2) Seed 8 kelas (4 kelas x 2 cabang)
INSERT INTO kbtk_classes (id, "branchId", level, name, "homeroomTeacherId", color, "ageRange", schedule, capacity) VALUES
  ('cls-ip-kbceria',    'branch-ip',   'KB',   'KB Ceria',   'teacher-3', '#ec4899', '2-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-ip-kbmandiri',  'branch-ip',   'KB',   'KB Mandiri', 'teacher-7', '#f97316', '3-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-ip-tka',        'branch-ip',   'TK-A', 'TK-A',       'teacher-1', '#6366f1', '4-5 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-ip-tkb',        'branch-ip',   'TK-B', 'TK-B',       'teacher-2', '#10b981', '5-6 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-alam-kbceria',  'branch-alam', 'KB',   'KB Ceria',   'teacher-6', '#ec4899', '2-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-alam-kbmandiri','branch-alam', 'KB',   'KB Mandiri', 'teacher-8', '#f97316', '3-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-alam-tka',      'branch-alam', 'TK-A', 'TK-A',       'teacher-5', '#0ea5e9', '4-5 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-alam-tkb',      'branch-alam', 'TK-B', 'TK-B',       'teacher-9', '#10b981', '5-6 Tahun', '07.30 - 11.30 WIB', 15)
ON CONFLICT (id) DO NOTHING;

-- 3) Kolom class_id pada tabel yang terikat kelas (NULL = semua kelas di cabang tsb)
ALTER TABLE kbtk_children         ADD COLUMN IF NOT EXISTS "classId" TEXT REFERENCES kbtk_classes(id);
ALTER TABLE kbtk_teachers         ADD COLUMN IF NOT EXISTS "homeroomClassId" TEXT REFERENCES kbtk_classes(id);
ALTER TABLE kbtk_curriculum_plans ADD COLUMN IF NOT EXISTS "classId" TEXT REFERENCES kbtk_classes(id);
ALTER TABLE kbtk_kbm_activities   ADD COLUMN IF NOT EXISTS "classId" TEXT REFERENCES kbtk_classes(id);

CREATE INDEX IF NOT EXISTS idx_kbtk_children_class ON kbtk_children ("classId");
CREATE INDEX IF NOT EXISTS idx_kbtk_kbm_class      ON kbtk_kbm_activities ("classId");

-- 4) Laporan harian per siswa (input wali kelas, dibaca orang tua)
CREATE TABLE IF NOT EXISTS kbtk_daily_reports (
  id TEXT PRIMARY KEY,
  "childId" TEXT NOT NULL REFERENCES kbtk_children(id),
  "teacherId" TEXT NOT NULL REFERENCES kbtk_teachers(id),
  date DATE NOT NULL,
  mood TEXT,                       -- 'Senang' | 'Biasa' | 'Rewel' | 'Kurang Sehat'
  "mealNotes" TEXT DEFAULT '',
  "sleepNotes" TEXT DEFAULT '',
  "toiletNotes" TEXT DEFAULT '',
  activities TEXT DEFAULT '',
  "teacherNotes" TEXT DEFAULT '',
  "photoUrl" TEXT,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE ("childId", date)         -- satu laporan per anak per hari (upsert)
);
ALTER TABLE kbtk_daily_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_daily_reports_read" ON kbtk_daily_reports;
CREATE POLICY "kbtk_daily_reports_read" ON kbtk_daily_reports FOR SELECT USING (TRUE);
-- Nanti diperketat: USING ("branchId" = auth.jwt() ->> 'branch_id'
--   AND "childId" IN (SELECT child_id FROM kbtk_parents_children WHERE parent_id = auth.uid()))

-- 5) Dokumentasi kegiatan per siswa/kelas ("Buku Kenangan Ananda")
CREATE TABLE IF NOT EXISTS kbtk_documentation (
  id TEXT PRIMARY KEY,
  "childIds" JSONB NOT NULL DEFAULT '[]',  -- daftar anak yang di-tag
  "classId" TEXT REFERENCES kbtk_classes(id),
  "teacherId" TEXT NOT NULL REFERENCES kbtk_teachers(id),
  category TEXT DEFAULT 'KBM',     -- 'KBM' | 'Prestasi' | 'Peristiwa'
  date DATE NOT NULL,
  caption TEXT DEFAULT '',
  "mediaUrl" TEXT NOT NULL,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_documentation ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_documentation_read" ON kbtk_documentation;
CREATE POLICY "kbtk_documentation_read" ON kbtk_documentation FOR SELECT USING (TRUE);

-- 6) Respon & motivasi orang tua terhadap evaluasi / laporan harian
CREATE TABLE IF NOT EXISTS kbtk_parent_responses (
  id TEXT PRIMARY KEY,
  "targetType" TEXT NOT NULL,      -- 'evaluation' | 'daily_report'
  "targetId" TEXT NOT NULL,
  "childId" TEXT NOT NULL REFERENCES kbtk_children(id),
  "parentId" TEXT NOT NULL REFERENCES kbtk_parents(id),
  "parentName" TEXT,
  text TEXT NOT NULL,
  "seenByTeacher" BOOLEAN DEFAULT FALSE,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_parent_responses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_parent_responses_read" ON kbtk_parent_responses;
CREATE POLICY "kbtk_parent_responses_read" ON kbtk_parent_responses FOR SELECT USING (TRUE);

-- 7) Tanda evaluasi/laporan sudah dibaca orang tua (read receipt)
ALTER TABLE kbtk_evaluations    ADD COLUMN IF NOT EXISTS "seenByParentAt" TIMESTAMPTZ;
ALTER TABLE kbtk_daily_reports  ADD COLUMN IF NOT EXISTS "seenByParentAt" TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_kbtk_daily_reports_child ON kbtk_daily_reports ("childId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_documentation_class ON kbtk_documentation ("classId");
CREATE INDEX IF NOT EXISTS idx_kbtk_parent_resp_child   ON kbtk_parent_responses ("childId");

-- ============================================================
-- BLOK: BROADCAST PENGUMUMAN & KEGIATAN (Admin)
-- targetBranchId = 'all' (semua cabang) atau id cabang tertentu.
-- Idempotent: aman dijalankan berulang kali.
-- ============================================================

CREATE TABLE IF NOT EXISTS kbtk_broadcasts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'Pengumuman',   -- 'Pengumuman' | 'Kegiatan'
  "targetBranchId" TEXT DEFAULT 'all',  -- 'all' = semua cabang, atau id cabang
  "createdBy" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_broadcasts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_broadcasts_read" ON kbtk_broadcasts;
CREATE POLICY "kbtk_broadcasts_read" ON kbtk_broadcasts FOR SELECT USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_kbtk_broadcasts_branch ON kbtk_broadcasts ("targetBranchId");

-- =====================================================
-- BLOK: AUTH & AKUN NYATA (FASE 3 - LANGKAH 1)
-- Tabel kbtk_user_accounts sudah ada di atas; blok ini HANYA
-- menambah kolom name/branchId & membuka policy RLS supaya
-- aplikasi bisa login + membuat akun via Supabase.
-- Password disimpan sebagai hash SHA-256 (bukan plaintext).
-- Idempotent: aman dijalankan berulang kali.
-- =====================================================

ALTER TABLE kbtk_user_accounts ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE kbtk_user_accounts ADD COLUMN IF NOT EXISTS "branchId" TEXT;

-- RLS sudah ENABLE sebelumnya, tapi belum ada policy → semua akses ditolak.
-- SELECT: dibuka untuk proses login via anon key.
DROP POLICY IF EXISTS "kbtk_accounts_select" ON kbtk_user_accounts;
CREATE POLICY "kbtk_accounts_select" ON kbtk_user_accounts FOR SELECT USING (TRUE);

-- INSERT: dibuka agar admin bisa membuat akun baru dari aplikasi.
DROP POLICY IF EXISTS "kbtk_accounts_insert" ON kbtk_user_accounts;
CREATE POLICY "kbtk_accounts_insert" ON kbtk_user_accounts FOR INSERT WITH CHECK (TRUE);

-- UPDATE: dibuka agar perubahan akun (mis. nonaktifkan akun) tersinkron.
DROP POLICY IF EXISTS "kbtk_accounts_update" ON kbtk_user_accounts;
CREATE POLICY "kbtk_accounts_update" ON kbtk_user_accounts FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

-- =====================================================================
-- BLOK: SINKRONISASI DATA (FASE 3 - LANGKAH 2)
-- Guru, Orang Tua, Anak, Kelas, Broadcast kini CRUD via aplikasi ke Supabase.
-- Kolom branch_id / "classId" / "homeroomClassId" sudah ada dari blok
-- sebelumnya; blok ini hanya menambah kolom color + membuka policy tulis.
-- IDEMPOTENT: aman dijalankan berulang kali.
-- =====================================================================

-- 1) Pastikan seed cabang & kelas ada (target FK) — aman diulang
INSERT INTO kbtk_branches (id, name, short_name, color, address, phone) VALUES
  ('branch-ip',   'KB-TK Islam Plus Arjuna', 'Islam Plus Arjuna', '#059669', 'Jl. Arjuna No. 12, Kel. Sukamaju',     '0812-1111-2200'),
  ('branch-alam', 'KB-TK Alam Arjuna',       'Alam Arjuna',       '#d97706', 'Jl. Arjuna Raya No. 45, Kel. Sukamaju','0812-1111-4400')
ON CONFLICT (id) DO NOTHING;

INSERT INTO kbtk_classes (id, "branchId", level, name, "homeroomTeacherId", color, "ageRange", schedule, capacity) VALUES
  ('cls-ip-kbceria',    'branch-ip',   'KB',   'KB Ceria',   'teacher-3', '#ec4899', '2-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-ip-kbmandiri',  'branch-ip',   'KB',   'KB Mandiri', 'teacher-7', '#f97316', '3-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-ip-tka',        'branch-ip',   'TK-A', 'TK-A',       'teacher-1', '#6366f1', '4-5 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-ip-tkb',        'branch-ip',   'TK-B', 'TK-B',       'teacher-2', '#10b981', '5-6 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-alam-kbceria',  'branch-alam', 'KB',   'KB Ceria',   'teacher-6', '#ec4899', '2-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-alam-kbmandiri','branch-alam', 'KB',   'KB Mandiri', 'teacher-8', '#f97316', '3-4 Tahun', '08.00 - 11.00 WIB', 12),
  ('cls-alam-tka',      'branch-alam', 'TK-A', 'TK-A',       'teacher-5', '#0ea5e9', '4-5 Tahun', '07.30 - 11.30 WIB', 15),
  ('cls-alam-tkb',      'branch-alam', 'TK-B', 'TK-B',       'teacher-9', '#10b981', '5-6 Tahun', '07.30 - 11.30 WIB', 15)
ON CONFLICT (id) DO NOTHING;

-- 2) Kolom tambahan yang belum ada
ALTER TABLE kbtk_teachers ADD COLUMN IF NOT EXISTS color TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS color TEXT;

-- 3) Policy READ yang belum ada (kbtk_parents)
DROP POLICY IF EXISTS "kbtk_parents_public_read" ON kbtk_parents;
CREATE POLICY "kbtk_parents_public_read" ON kbtk_parents FOR SELECT USING (TRUE);

-- 4) Policy WRITE untuk tabel sinkron (anon key — diperketat di Fase 4)
DROP POLICY IF EXISTS "kbtk_teachers_insert" ON kbtk_teachers;
CREATE POLICY "kbtk_teachers_insert" ON kbtk_teachers FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_teachers_update" ON kbtk_teachers;
CREATE POLICY "kbtk_teachers_update" ON kbtk_teachers FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "kbtk_parents_insert" ON kbtk_parents;
CREATE POLICY "kbtk_parents_insert" ON kbtk_parents FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_parents_update" ON kbtk_parents;
CREATE POLICY "kbtk_parents_update" ON kbtk_parents FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "kbtk_children_insert" ON kbtk_children;
CREATE POLICY "kbtk_children_insert" ON kbtk_children FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_children_update" ON kbtk_children;
CREATE POLICY "kbtk_children_update" ON kbtk_children FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "kbtk_classes_insert" ON kbtk_classes;
CREATE POLICY "kbtk_classes_insert" ON kbtk_classes FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_classes_update" ON kbtk_classes;
CREATE POLICY "kbtk_classes_update" ON kbtk_classes FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "kbtk_broadcasts_insert" ON kbtk_broadcasts;
CREATE POLICY "kbtk_broadcasts_insert" ON kbtk_broadcasts FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_broadcasts_update" ON kbtk_broadcasts;
CREATE POLICY "kbtk_broadcasts_update" ON kbtk_broadcasts FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_broadcasts_delete" ON kbtk_broadcasts;
CREATE POLICY "kbtk_broadcasts_delete" ON kbtk_broadcasts FOR DELETE USING (TRUE);

-- =====================================================================
-- BLOK: KONTEN & MEDIA NYATA (FASE 3 - LANGKAH 3)
-- Sinkronisasi Laporan Harian, Buku Kenangan (Dokumentasi) & Respon
-- Orang Tua + Storage bucket "photos" untuk foto guru/ortu/anak/dokumentasi.
-- Tabel kbtk_daily_reports, kbtk_documentation, kbtk_parent_responses
-- sudah dibuat di blok "PERJALANAN BELAJAR ANANDA" di atas; blok ini
-- hanya membuka policy tulis + menyiapkan Storage.
-- IDEMPOTENT: aman dijalankan berulang kali.
-- =====================================================================

-- 1) Policy tulis untuk laporan harian (read sudah ada di blok sebelumnya)
ALTER TABLE kbtk_daily_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_daily_reports_read" ON kbtk_daily_reports;
CREATE POLICY "kbtk_daily_reports_read" ON kbtk_daily_reports FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_daily_reports_insert" ON kbtk_daily_reports;
CREATE POLICY "kbtk_daily_reports_insert" ON kbtk_daily_reports FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_daily_reports_update" ON kbtk_daily_reports;
CREATE POLICY "kbtk_daily_reports_update" ON kbtk_daily_reports FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

-- 2) Policy tulis untuk buku kenangan / dokumentasi
ALTER TABLE kbtk_documentation ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_documentation_read" ON kbtk_documentation;
CREATE POLICY "kbtk_documentation_read" ON kbtk_documentation FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_documentation_insert" ON kbtk_documentation;
CREATE POLICY "kbtk_documentation_insert" ON kbtk_documentation FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_documentation_update" ON kbtk_documentation;
CREATE POLICY "kbtk_documentation_update" ON kbtk_documentation FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

-- 3) Policy tulis untuk respon orang tua
ALTER TABLE kbtk_parent_responses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_parent_responses_read" ON kbtk_parent_responses;
CREATE POLICY "kbtk_parent_responses_read" ON kbtk_parent_responses FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_parent_responses_insert" ON kbtk_parent_responses;
CREATE POLICY "kbtk_parent_responses_insert" ON kbtk_parent_responses FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_parent_responses_update" ON kbtk_parent_responses;
CREATE POLICY "kbtk_parent_responses_update" ON kbtk_parent_responses FOR UPDATE USING (TRUE) WITH CHECK (TRUE);

-- 4) Storage bucket "photos" (publik untuk dibaca <img>; diperketat di Fase 4)
-- Bisa juga dibuat manual via Storage UI → New bucket → nama: photos → Public.
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 5) Policy storage.objects khusus bucket photos
DROP POLICY IF EXISTS "kbtk_photos_read" ON storage.objects;
CREATE POLICY "kbtk_photos_read" ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');
DROP POLICY IF EXISTS "kbtk_photos_insert" ON storage.objects;
CREATE POLICY "kbtk_photos_insert" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'photos');
DROP POLICY IF EXISTS "kbtk_photos_update" ON storage.objects;
CREATE POLICY "kbtk_photos_update" ON storage.objects FOR UPDATE
  USING (bucket_id = 'photos') WITH CHECK (bucket_id = 'photos');
DROP POLICY IF EXISTS "kbtk_photos_delete" ON storage.objects;
CREATE POLICY "kbtk_photos_delete" ON storage.objects FOR DELETE
  USING (bucket_id = 'photos');

-- CATATAN FASE 4:
-- - Policy anon terbuka di atas sengaja untuk memudahkan integrasi; sebelum
--   deploy publik WAJIB diperketat berdasarkan role/branch (auth.jwt()).
-- - FK aktif: kbtk_daily_reports."childId" → kbtk_children,
--   ."teacherId" → kbtk_teachers; kbtk_parent_responses."parentId" → kbtk_parents.
--   Aplikasi menjamin data guru/anak/ortu sudah ter-push (merge Langkah 2)
--   SEBELUM tabel-tabel ini di-merge/di-push.

-- =====================================================================
-- BLOK: EDIT & HAPUS AKUN (FASE 3 - TAMBAHAN)
-- Admin dapat edit (nama/username/password) & hapus akun dari UI.
-- Hapus akun guru/ortu juga menghapus baris profil terkait di
-- kbtk_teachers / kbtk_parents → butuh policy DELETE di 3 tabel ini.
-- IDEMPOTENT: aman dijalankan berulang kali.
-- =====================================================================

DROP POLICY IF EXISTS "kbtk_accounts_delete" ON kbtk_user_accounts;
CREATE POLICY "kbtk_accounts_delete" ON kbtk_user_accounts FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_teachers_delete" ON kbtk_teachers;
CREATE POLICY "kbtk_teachers_delete" ON kbtk_teachers FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_parents_delete" ON kbtk_parents;
CREATE POLICY "kbtk_parents_delete" ON kbtk_parents FOR DELETE USING (TRUE);

-- CATATAN FASE 4: ketiga policy di atas anon-terbuka (konsisten dengan blok
-- sebelumnya) dan WAJIB diperketat bersama policy lain di Fase 4.
-- ============================================================
-- BLOK 8: ROLE KEPALA SEKOLAH / PRINCIPAL (FASE 3 - TAMBAHAN)
-- ============================================================
-- Menambahkan role 'principal' (Kepala Sekolah) pada kbtk_user_accounts.
-- CHECK constraint lama hanya mengizinkan ('superadmin','teacher','parent'),
-- sehingga akun kepsek (role 'principal', mis. kepsek-ip / kepsek-alam)
-- tidak bisa tersimpan di cloud. Blok ini idempotent: constraint lama
-- di-drop (IF EXISTS) lalu dibuat ulang dengan daftar role baru.
ALTER TABLE kbtk_user_accounts
  DROP CONSTRAINT IF EXISTS kbtk_user_accounts_role_check;
ALTER TABLE kbtk_user_accounts
  ADD CONSTRAINT kbtk_user_accounts_role_check
  CHECK (role IN ('superadmin', 'teacher', 'parent', 'principal'));

-- ============================================================
-- BLOK 9: RESET DATA DUMMY (MODE BERSIH)
-- ============================================================
-- Aplikasi kini mulai TANPA data dummy. Blok ini mengosongkan semua
-- baris dummy di cloud supaya merge dua arah saat startup tidak
-- menarik kembali data lama. TIDAK menghapus struktur: kbtk_branches
-- dan kbtk_classes sengaja dipertahankan (FK + form pendaftaran).
-- Urutan delete menaati FK (konten → anak → ortu → guru → akun).
-- Idempotent: dijalankan berulang tetap aman.
DELETE FROM kbtk_daily_reports;
DELETE FROM kbtk_parent_responses;
DELETE FROM kbtk_documentation;
DELETE FROM kbtk_broadcasts;
DELETE FROM kbtk_children;
DELETE FROM kbtk_parents;
DELETE FROM kbtk_teachers;
DELETE FROM kbtk_user_accounts;

-- ============================================================
-- BLOK 10: SINKRON PENUH SEMUA FITUR (FASE 3 - LANGKAH 4)
-- ============================================================
-- Melengkapi cloud agar SEMUA fitur app tersimpan di Supabase:
-- 1) Kolom tambahan tabel lama (classId/branchId/likedByParent/dll)
-- 2) Tabel baru: running_texts, attendances, annual_programs,
--    curriculum_adaptations, principal_tasks
-- 3) RLS + policy penuh (read/insert/update/delete) untuk tabel baru
--    DAN policy write untuk tabel lama yang sebelumnya hanya read
-- 4) Storage bucket publik "school-gallery"
-- Semua blok idempotent — aman dijalankan berulang.

-- ── 1) Kolom tambahan tabel lama ──
ALTER TABLE kbtk_curriculum_plans ADD COLUMN IF NOT EXISTS "classId" TEXT;
ALTER TABLE kbtk_curriculum_plans ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_kbm_activities ADD COLUMN IF NOT EXISTS "classId" TEXT;
ALTER TABLE kbtk_kbm_activities ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_kbm_activities ADD COLUMN IF NOT EXISTS "likedByParent" BOOLEAN DEFAULT FALSE;
ALTER TABLE kbtk_school_events ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_achievements ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_school_gallery ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_chats ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_chats ADD COLUMN IF NOT EXISTS "unreadCount" INTEGER DEFAULT 0;
ALTER TABLE kbtk_evaluations ADD COLUMN IF NOT EXISTS "recommendation" TEXT;
ALTER TABLE kbtk_evaluations ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_semester_reports ADD COLUMN IF NOT EXISTS "branchId" TEXT;

-- ── 2) Tabel baru ──
CREATE TABLE IF NOT EXISTS kbtk_running_texts (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  "isActive" BOOLEAN DEFAULT TRUE,
  priority INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kbtk_attendances (
  id TEXT PRIMARY KEY,
  "childId" TEXT NOT NULL,
  date DATE NOT NULL,
  status TEXT NOT NULL,
  notes TEXT,
  "branchId" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS kbtk_attendances_child_date_idx
  ON kbtk_attendances ("childId", date);

CREATE TABLE IF NOT EXISTS kbtk_annual_programs (
  id TEXT PRIMARY KEY,
  "branchId" TEXT,
  "docType" TEXT DEFAULT 'prota',
  title TEXT NOT NULL,
  "academicYear" TEXT,
  description TEXT,
  "fileUrl" TEXT,
  "fileName" TEXT,
  "targetTeacherIds" JSONB DEFAULT '[]',
  "createdBy" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kbtk_curriculum_adaptations (
  id TEXT PRIMARY KEY,
  "branchId" TEXT,
  title TEXT NOT NULL,
  description TEXT,
  "targetTeacherIds" JSONB DEFAULT '[]',
  "createdBy" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS kbtk_principal_tasks (
  id TEXT PRIMARY KEY,
  "branchId" TEXT,
  "teacherId" TEXT,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'Pembelajaran',
  "dueDate" DATE,
  status TEXT DEFAULT 'belum',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- ── 3a) RLS + policy penuh tabel baru ──
ALTER TABLE kbtk_running_texts ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_annual_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_curriculum_adaptations ENABLE ROW LEVEL SECURITY;
ALTER TABLE kbtk_principal_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbtk_running_texts_read" ON kbtk_running_texts;
CREATE POLICY "kbtk_running_texts_read" ON kbtk_running_texts FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_running_texts_insert" ON kbtk_running_texts;
CREATE POLICY "kbtk_running_texts_insert" ON kbtk_running_texts FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_running_texts_update" ON kbtk_running_texts;
CREATE POLICY "kbtk_running_texts_update" ON kbtk_running_texts FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_running_texts_delete" ON kbtk_running_texts;
CREATE POLICY "kbtk_running_texts_delete" ON kbtk_running_texts FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_attendances_read" ON kbtk_attendances;
CREATE POLICY "kbtk_attendances_read" ON kbtk_attendances FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_attendances_insert" ON kbtk_attendances;
CREATE POLICY "kbtk_attendances_insert" ON kbtk_attendances FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_attendances_update" ON kbtk_attendances;
CREATE POLICY "kbtk_attendances_update" ON kbtk_attendances FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_attendances_delete" ON kbtk_attendances;
CREATE POLICY "kbtk_attendances_delete" ON kbtk_attendances FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_annual_programs_read" ON kbtk_annual_programs;
CREATE POLICY "kbtk_annual_programs_read" ON kbtk_annual_programs FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_annual_programs_insert" ON kbtk_annual_programs;
CREATE POLICY "kbtk_annual_programs_insert" ON kbtk_annual_programs FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_annual_programs_update" ON kbtk_annual_programs;
CREATE POLICY "kbtk_annual_programs_update" ON kbtk_annual_programs FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_annual_programs_delete" ON kbtk_annual_programs;
CREATE POLICY "kbtk_annual_programs_delete" ON kbtk_annual_programs FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_curriculum_adaptations_read" ON kbtk_curriculum_adaptations;
CREATE POLICY "kbtk_curriculum_adaptations_read" ON kbtk_curriculum_adaptations FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_adaptations_insert" ON kbtk_curriculum_adaptations;
CREATE POLICY "kbtk_curriculum_adaptations_insert" ON kbtk_curriculum_adaptations FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_adaptations_update" ON kbtk_curriculum_adaptations;
CREATE POLICY "kbtk_curriculum_adaptations_update" ON kbtk_curriculum_adaptations FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_adaptations_delete" ON kbtk_curriculum_adaptations;
CREATE POLICY "kbtk_curriculum_adaptations_delete" ON kbtk_curriculum_adaptations FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_principal_tasks_read" ON kbtk_principal_tasks;
CREATE POLICY "kbtk_principal_tasks_read" ON kbtk_principal_tasks FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_principal_tasks_insert" ON kbtk_principal_tasks;
CREATE POLICY "kbtk_principal_tasks_insert" ON kbtk_principal_tasks FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_principal_tasks_update" ON kbtk_principal_tasks;
CREATE POLICY "kbtk_principal_tasks_update" ON kbtk_principal_tasks FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_principal_tasks_delete" ON kbtk_principal_tasks;
CREATE POLICY "kbtk_principal_tasks_delete" ON kbtk_principal_tasks FOR DELETE USING (TRUE);
-- ── 3b) Policy WRITE untuk tabel lama yang sebelumnya hanya read ──
DROP POLICY IF EXISTS "kbtk_curriculum_plans_insert" ON kbtk_curriculum_plans;
CREATE POLICY "kbtk_curriculum_plans_insert" ON kbtk_curriculum_plans FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_plans_update" ON kbtk_curriculum_plans;
CREATE POLICY "kbtk_curriculum_plans_update" ON kbtk_curriculum_plans FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_curriculum_plans_delete" ON kbtk_curriculum_plans;
CREATE POLICY "kbtk_curriculum_plans_delete" ON kbtk_curriculum_plans FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_kbm_activities_insert" ON kbtk_kbm_activities;
CREATE POLICY "kbtk_kbm_activities_insert" ON kbtk_kbm_activities FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_kbm_activities_update" ON kbtk_kbm_activities;
CREATE POLICY "kbtk_kbm_activities_update" ON kbtk_kbm_activities FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_kbm_activities_delete" ON kbtk_kbm_activities;
CREATE POLICY "kbtk_kbm_activities_delete" ON kbtk_kbm_activities FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_school_events_insert" ON kbtk_school_events;
CREATE POLICY "kbtk_school_events_insert" ON kbtk_school_events FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_school_events_update" ON kbtk_school_events;
CREATE POLICY "kbtk_school_events_update" ON kbtk_school_events FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_school_events_delete" ON kbtk_school_events;
CREATE POLICY "kbtk_school_events_delete" ON kbtk_school_events FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_achievements_insert" ON kbtk_achievements;
CREATE POLICY "kbtk_achievements_insert" ON kbtk_achievements FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_achievements_update" ON kbtk_achievements;
CREATE POLICY "kbtk_achievements_update" ON kbtk_achievements FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_achievements_delete" ON kbtk_achievements;
CREATE POLICY "kbtk_achievements_delete" ON kbtk_achievements FOR DELETE USING (TRUE);
DROP POLICY IF EXISTS "kbtk_school_gallery_insert" ON kbtk_school_gallery;
CREATE POLICY "kbtk_school_gallery_insert" ON kbtk_school_gallery FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_school_gallery_update" ON kbtk_school_gallery;
CREATE POLICY "kbtk_school_gallery_update" ON kbtk_school_gallery FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_school_gallery_delete" ON kbtk_school_gallery;
CREATE POLICY "kbtk_school_gallery_delete" ON kbtk_school_gallery FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_comments_insert" ON kbtk_comments;
CREATE POLICY "kbtk_comments_insert" ON kbtk_comments FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_comments_update" ON kbtk_comments;
CREATE POLICY "kbtk_comments_update" ON kbtk_comments FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_comments_delete" ON kbtk_comments;
CREATE POLICY "kbtk_comments_delete" ON kbtk_comments FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_chats_insert" ON kbtk_chats;
CREATE POLICY "kbtk_chats_insert" ON kbtk_chats FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_chats_update" ON kbtk_chats;
CREATE POLICY "kbtk_chats_update" ON kbtk_chats FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_chats_delete" ON kbtk_chats;
CREATE POLICY "kbtk_chats_delete" ON kbtk_chats FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_evaluations_insert" ON kbtk_evaluations;
CREATE POLICY "kbtk_evaluations_insert" ON kbtk_evaluations FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_evaluations_update" ON kbtk_evaluations;
CREATE POLICY "kbtk_evaluations_update" ON kbtk_evaluations FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_evaluations_delete" ON kbtk_evaluations;
CREATE POLICY "kbtk_evaluations_delete" ON kbtk_evaluations FOR DELETE USING (TRUE);

DROP POLICY IF EXISTS "kbtk_semester_reports_insert" ON kbtk_semester_reports;
CREATE POLICY "kbtk_semester_reports_insert" ON kbtk_semester_reports FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_semester_reports_update" ON kbtk_semester_reports;
CREATE POLICY "kbtk_semester_reports_update" ON kbtk_semester_reports FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_semester_reports_delete" ON kbtk_semester_reports;
CREATE POLICY "kbtk_semester_reports_delete" ON kbtk_semester_reports FOR DELETE USING (TRUE);

-- ── 4) Storage bucket publik "school-gallery" (dipakai Galeri Sekolah) ──
INSERT INTO storage.buckets (id, name, public)
VALUES ('school-gallery', 'school-gallery', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "kbtk_school_gallery_obj_read" ON storage.objects;
CREATE POLICY "kbtk_school_gallery_obj_read" ON storage.objects FOR SELECT
  USING (bucket_id = 'school-gallery');
DROP POLICY IF EXISTS "kbtk_school_gallery_obj_insert" ON storage.objects;
CREATE POLICY "kbtk_school_gallery_obj_insert" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'school-gallery');
DROP POLICY IF EXISTS "kbtk_school_gallery_obj_update" ON storage.objects;
CREATE POLICY "kbtk_school_gallery_obj_update" ON storage.objects FOR UPDATE
  USING (bucket_id = 'school-gallery') WITH CHECK (bucket_id = 'school-gallery');
DROP POLICY IF EXISTS "kbtk_school_gallery_obj_delete" ON storage.objects;
CREATE POLICY "kbtk_school_gallery_obj_delete" ON storage.objects FOR DELETE
  USING (bucket_id = 'school-gallery');

-- =====================================================
-- BLOK 11: MEDIA GURU -> ORANG TUA + RESPON EMOJI & KOMENTAR (FASE 5)
-- Idempotent — aman dijalankan berulang.
-- Ringkasan:
--   1) kbtk_comments  : kolom isReaction / emoji / seenByTeacher
--      -> orang tua bisa memberi respon EMOJI + KOMENTAR pada setiap postingan
--         media guru (KBM, Buku Kenangan, Laporan Harian, Galeri) dan statusnya
--         terkirim ke dashboard guru pengirim.
--   2) kbtk_daily_reports : kolom seenByParentAt (sudah dipakai mapper aplikasi).
--   3) kbtk_documentation : "mediaUrl" boleh NULL (postingan tanpa foto ->
--      UI menampilkan placeholder lokal "Belum ada foto", bukan gambar contoh).
--   4) Batas ukuran & jenis berkas bucket publik 'photos' & 'school-gallery'
--      (foto dikompresi di sisi klien; video dibatasi 45 MB per berkas).
--   5) Index pencarian respon per postingan.
-- =====================================================

-- 1) Kolom baru pada kbtk_comments (respon emoji & status dibaca guru)
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS "isReaction" BOOLEAN DEFAULT FALSE;
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS emoji TEXT;
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS "seenByTeacher" BOOLEAN DEFAULT FALSE;

-- 2) Kolom baru pada kbtk_daily_reports
ALTER TABLE kbtk_daily_reports ADD COLUMN IF NOT EXISTS "seenByParentAt" TIMESTAMPTZ;

-- 3) Dokumentasi tanpa foto diperbolehkan (mediaUrl NULL)
ALTER TABLE kbtk_documentation ALTER COLUMN "mediaUrl" DROP NOT NULL;

-- 4) Batas unggahan media (45 MB) + jenis berkas yang diizinkan
UPDATE storage.buckets
   SET file_size_limit = 47185920,
       allowed_mime_types = ARRAY[
         'image/jpeg','image/png','image/webp','image/gif',
         'video/mp4','video/quicktime','video/webm'
       ]
 WHERE id IN ('photos','school-gallery');

-- 5) Index respon per postingan
CREATE INDEX IF NOT EXISTS idx_kbtk_comments_target ON kbtk_comments ("targetType","targetId");


-- =====================================================
-- BLOK 12: MBOIS MODUL 1 — PERENCANAAN PEMBELAJARAN
-- Idempotent — aman dijalankan berulang.
--   1) kbtk_cp_elements : Bank Data CP + TP (jsonb) Kurikulum Merdeka PAUD
--   2) kbtk_p5_themes   : Tema P5 / kearifan lokal (Malang–Jatim) + dimensi jsonb
--   3) kbtk_rpph_plans  : RPPH / RPPM (Modul Ajar) harian & mingguan
-- Dipakai halaman guru: /teacher/planning (menu 🗂️ Perencanaan).
-- =====================================================

-- 1) Bank Data CP & TP
CREATE TABLE IF NOT EXISTS kbtk_cp_elements (
  id TEXT PRIMARY KEY,
  code TEXT,
  element TEXT NOT NULL,
  cp TEXT,
  color TEXT,
  tps JSONB NOT NULL DEFAULT '[]',   -- [{ id, text, ageGroup: KB|TK-A|TK-B, semester }]
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_cp_elements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_cp_elements_read" ON kbtk_cp_elements;
CREATE POLICY "kbtk_cp_elements_read" ON kbtk_cp_elements FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_cp_elements_insert" ON kbtk_cp_elements;
CREATE POLICY "kbtk_cp_elements_insert" ON kbtk_cp_elements FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_cp_elements_update" ON kbtk_cp_elements;
CREATE POLICY "kbtk_cp_elements_update" ON kbtk_cp_elements FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_cp_elements_delete" ON kbtk_cp_elements;
CREATE POLICY "kbtk_cp_elements_delete" ON kbtk_cp_elements FOR DELETE USING (TRUE);

-- 2) Tema P5 & Kearifan Lokal
CREATE TABLE IF NOT EXISTS kbtk_p5_themes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  locus TEXT,
  description TEXT,
  dimensi JSONB NOT NULL DEFAULT '[]',
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_p5_themes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_p5_themes_read" ON kbtk_p5_themes;
CREATE POLICY "kbtk_p5_themes_read" ON kbtk_p5_themes FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_p5_themes_insert" ON kbtk_p5_themes;
CREATE POLICY "kbtk_p5_themes_insert" ON kbtk_p5_themes FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_p5_themes_update" ON kbtk_p5_themes;
CREATE POLICY "kbtk_p5_themes_update" ON kbtk_p5_themes FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_p5_themes_delete" ON kbtk_p5_themes;
CREATE POLICY "kbtk_p5_themes_delete" ON kbtk_p5_themes FOR DELETE USING (TRUE);

-- 3) RPPH / RPPM (Modul Ajar)
CREATE TABLE IF NOT EXISTS kbtk_rpph_plans (
  id TEXT PRIMARY KEY,
  "teacherId" TEXT,
  "classId" TEXT REFERENCES kbtk_classes(id),
  "branchId" TEXT REFERENCES kbtk_branches(id),
  type TEXT DEFAULT 'harian',            -- 'harian' (RPPH) | 'mingguan' (RPPM)
  date DATE,
  "weekStart" DATE,
  theme TEXT,
  "subTheme" TEXT,
  "cpIds" JSONB DEFAULT '[]',            -- elemen CP terpilih
  "tpIds" JSONB DEFAULT '[]',            -- TP terpilih (Bank CP/TP)
  "p5ThemeIds" JSONB DEFAULT '[]',       -- tema P5 kearifan lokal
  "p5Dimensi" JSONB DEFAULT '[]',        -- dimensi Profil Pelajar Pancasila
  opening TEXT DEFAULT '',
  core TEXT DEFAULT '',
  closing TEXT DEFAULT '',
  media TEXT DEFAULT '',
  "assessmentPlan" TEXT DEFAULT '',
  status TEXT DEFAULT 'draft',           -- 'draft' | 'final' (siap supervisi/KPI)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_rpph_plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_rpph_plans_read" ON kbtk_rpph_plans;
CREATE POLICY "kbtk_rpph_plans_read" ON kbtk_rpph_plans FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_rpph_plans_insert" ON kbtk_rpph_plans;
CREATE POLICY "kbtk_rpph_plans_insert" ON kbtk_rpph_plans FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_rpph_plans_update" ON kbtk_rpph_plans;
CREATE POLICY "kbtk_rpph_plans_update" ON kbtk_rpph_plans FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_rpph_plans_delete" ON kbtk_rpph_plans;
CREATE POLICY "kbtk_rpph_plans_delete" ON kbtk_rpph_plans FOR DELETE USING (TRUE);

CREATE INDEX IF NOT EXISTS idx_kbtk_rpph_class_date ON kbtk_rpph_plans ("classId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_rpph_teacher ON kbtk_rpph_plans ("teacherId");
CREATE INDEX IF NOT EXISTS idx_kbtk_rpph_status ON kbtk_rpph_plans (status);



-- =====================================================
-- BLOK 13: MBOIS MODUL 2-4 — ASESMEN, SUPERVISI/PKG, JURNAL, INVENTARIS & BOP
-- Idempotent — aman dijalankan berulang.
--   1) kbtk_assessments         : 4 asesmen harian (anekdot/ceklis/hasil karya/foto berseri)
--   2) kbtk_pkg_rubric          : indikator rubrik supervisi/PKG (dapat diedit)
--   3) kbtk_supervisions        : hasil observasi kelas & PKG (skor 1-4)
--   4) kbtk_teacher_attendances : presensi guru (jam kerja / tunjangan)
--   5) kbtk_teaching_journals   : jurnal mengajar per sesi
--   6) kbtk_inventory           : inventaris sekolah
--   7) kbtk_bop_entries         : penggunaan dana BOP (LPJ)
-- =====================================================

-- 1) Asesmen harian (4 jenis)
CREATE TABLE IF NOT EXISTS kbtk_assessments (
  id TEXT PRIMARY KEY,
  "childId" TEXT REFERENCES kbtk_children(id),
  "teacherId" TEXT,
  "classId" TEXT REFERENCES kbtk_classes(id),
  "branchId" TEXT REFERENCES kbtk_branches(id),
  date DATE,
  type TEXT DEFAULT 'anekdot',        -- anekdot | ceklis | hasil-karya | foto-berseri
  notes TEXT DEFAULT '',
  items JSONB DEFAULT '[]',           -- [{ tpId, indicator, score: BB|MB|BSH|BSB }]
  "cpIds" JSONB DEFAULT '[]',
  "tpIds" JSONB DEFAULT '[]',
  "mediaUrls" JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_assessments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_assessments_read" ON kbtk_assessments;
CREATE POLICY "kbtk_assessments_read" ON kbtk_assessments FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_assessments_insert" ON kbtk_assessments;
CREATE POLICY "kbtk_assessments_insert" ON kbtk_assessments FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_assessments_update" ON kbtk_assessments;
CREATE POLICY "kbtk_assessments_update" ON kbtk_assessments FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_assessments_delete" ON kbtk_assessments;
CREATE POLICY "kbtk_assessments_delete" ON kbtk_assessments FOR DELETE USING (TRUE);

-- 2) Rubrik supervisi/PKG (editable)
CREATE TABLE IF NOT EXISTS kbtk_pkg_rubric (
  id TEXT PRIMARY KEY,
  category TEXT DEFAULT 'Pedagogik',
  indicator TEXT NOT NULL
);
ALTER TABLE kbtk_pkg_rubric ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_pkg_rubric_read" ON kbtk_pkg_rubric;
CREATE POLICY "kbtk_pkg_rubric_read" ON kbtk_pkg_rubric FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_pkg_rubric_insert" ON kbtk_pkg_rubric;
CREATE POLICY "kbtk_pkg_rubric_insert" ON kbtk_pkg_rubric FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_pkg_rubric_update" ON kbtk_pkg_rubric;
CREATE POLICY "kbtk_pkg_rubric_update" ON kbtk_pkg_rubric FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_pkg_rubric_delete" ON kbtk_pkg_rubric;
CREATE POLICY "kbtk_pkg_rubric_delete" ON kbtk_pkg_rubric FOR DELETE USING (TRUE);

-- 3) Supervisi kelas & PKG
CREATE TABLE IF NOT EXISTS kbtk_supervisions (
  id TEXT PRIMARY KEY,
  "teacherId" TEXT,
  "classId" TEXT,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  date DATE,
  type TEXT DEFAULT 'observasi',      -- observasi | pkg
  rubric JSONB DEFAULT '[]',          -- [{ rubricId, category, indicator, score }]
  notes TEXT DEFAULT '',
  "supervisorName" TEXT,
  status TEXT DEFAULT 'final',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_supervisions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_supervisions_read" ON kbtk_supervisions;
CREATE POLICY "kbtk_supervisions_read" ON kbtk_supervisions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_supervisions_insert" ON kbtk_supervisions;
CREATE POLICY "kbtk_supervisions_insert" ON kbtk_supervisions FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_supervisions_update" ON kbtk_supervisions;
CREATE POLICY "kbtk_supervisions_update" ON kbtk_supervisions FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_supervisions_delete" ON kbtk_supervisions;
CREATE POLICY "kbtk_supervisions_delete" ON kbtk_supervisions FOR DELETE USING (TRUE);

-- 4) Presensi guru (jam kerja)
CREATE TABLE IF NOT EXISTS kbtk_teacher_attendances (
  id TEXT PRIMARY KEY,
  "teacherId" TEXT,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  date DATE,
  "checkIn" TEXT,
  "checkOut" TEXT,
  status TEXT DEFAULT 'Hadir',        -- Hadir | Sakit | Izin | Dinas Luar
  note TEXT DEFAULT ''
);
ALTER TABLE kbtk_teacher_attendances ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_teacher_att_read" ON kbtk_teacher_attendances;
CREATE POLICY "kbtk_teacher_att_read" ON kbtk_teacher_attendances FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_teacher_att_insert" ON kbtk_teacher_attendances;
CREATE POLICY "kbtk_teacher_att_insert" ON kbtk_teacher_attendances FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_teacher_att_update" ON kbtk_teacher_attendances;
CREATE POLICY "kbtk_teacher_att_update" ON kbtk_teacher_attendances FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_teacher_att_delete" ON kbtk_teacher_attendances;
CREATE POLICY "kbtk_teacher_att_delete" ON kbtk_teacher_attendances FOR DELETE USING (TRUE);

-- 5) Jurnal mengajar
CREATE TABLE IF NOT EXISTS kbtk_teaching_journals (
  id TEXT PRIMARY KEY,
  "teacherId" TEXT,
  "classId" TEXT REFERENCES kbtk_classes(id),
  "branchId" TEXT REFERENCES kbtk_branches(id),
  date DATE,
  "timeStart" TEXT,
  "timeEnd" TEXT,
  topic TEXT DEFAULT '',
  activity TEXT DEFAULT '',
  "studentNotes" TEXT DEFAULT '',
  "presentCount" INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE kbtk_teaching_journals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_journals_read" ON kbtk_teaching_journals;
CREATE POLICY "kbtk_journals_read" ON kbtk_teaching_journals FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_journals_insert" ON kbtk_teaching_journals;
CREATE POLICY "kbtk_journals_insert" ON kbtk_teaching_journals FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_journals_update" ON kbtk_teaching_journals;
CREATE POLICY "kbtk_journals_update" ON kbtk_teaching_journals FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_journals_delete" ON kbtk_teaching_journals;
CREATE POLICY "kbtk_journals_delete" ON kbtk_teaching_journals FOR DELETE USING (TRUE);

-- 6) Inventaris sekolah
CREATE TABLE IF NOT EXISTS kbtk_inventory (
  id TEXT PRIMARY KEY,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  name TEXT NOT NULL,
  category TEXT DEFAULT 'Lainnya',
  qty INTEGER DEFAULT 0,
  unit TEXT DEFAULT 'unit',
  condition TEXT DEFAULT 'Baik',      -- Baik | Rusak Ringan | Rusak Berat
  year INTEGER,
  source TEXT DEFAULT 'BOP',          -- BOP | Bantuan | Swadaya | Hibah
  price NUMERIC DEFAULT 0,
  note TEXT DEFAULT ''
);
ALTER TABLE kbtk_inventory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_inventory_read" ON kbtk_inventory;
CREATE POLICY "kbtk_inventory_read" ON kbtk_inventory FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_inventory_insert" ON kbtk_inventory;
CREATE POLICY "kbtk_inventory_insert" ON kbtk_inventory FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_inventory_update" ON kbtk_inventory;
CREATE POLICY "kbtk_inventory_update" ON kbtk_inventory FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_inventory_delete" ON kbtk_inventory;
CREATE POLICY "kbtk_inventory_delete" ON kbtk_inventory FOR DELETE USING (TRUE);

-- 7) Penggunaan dana BOP (LPJ)
CREATE TABLE IF NOT EXISTS kbtk_bop_entries (
  id TEXT PRIMARY KEY,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  date DATE,
  category TEXT DEFAULT 'Lainnya',
  description TEXT DEFAULT '',
  amount NUMERIC DEFAULT 0,
  month TEXT
);
ALTER TABLE kbtk_bop_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "kbtk_bop_read" ON kbtk_bop_entries;
CREATE POLICY "kbtk_bop_read" ON kbtk_bop_entries FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "kbtk_bop_insert" ON kbtk_bop_entries;
CREATE POLICY "kbtk_bop_insert" ON kbtk_bop_entries FOR INSERT WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_bop_update" ON kbtk_bop_entries;
CREATE POLICY "kbtk_bop_update" ON kbtk_bop_entries FOR UPDATE USING (TRUE) WITH CHECK (TRUE);
DROP POLICY IF EXISTS "kbtk_bop_delete" ON kbtk_bop_entries;
CREATE POLICY "kbtk_bop_delete" ON kbtk_bop_entries FOR DELETE USING (TRUE);

-- Index pendukung KPI & rekap
CREATE INDEX IF NOT EXISTS idx_kbtk_assess_child_date ON kbtk_assessments ("childId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_assess_teacher ON kbtk_assessments ("teacherId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_sup_teacher ON kbtk_supervisions ("teacherId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_teacher_att ON kbtk_teacher_attendances ("teacherId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_journal_teacher ON kbtk_teaching_journals ("teacherId", date);
CREATE INDEX IF NOT EXISTS idx_kbtk_bop_date ON kbtk_bop_entries (date);




-- =====================================================
-- BLOK 16: WORKFLOW RAMPING KURIKULUM MERDEKA PAUD
-- (Prota Items, KKTP Criteria, Bank Indikator, RPM Mingguan,
--  serta kolom tambahan pada Children, Assessments & Semester Reports)
-- Idempotent — aman dijalankan berulang.
-- =====================================================

-- Kolom tambahan untuk profil tumbuh-kembang anak, asesmen RPM/KKTP, dan validasi rapor
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "heightCm" NUMERIC;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "weightKg" NUMERIC;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "healthNotes" TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS nis TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS nisn TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS gender TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "bornPlace" TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "motherName" TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "fatherName" TEXT;
ALTER TABLE kbtk_children ADD COLUMN IF NOT EXISTS "parentPhone" TEXT;

ALTER TABLE kbtk_annual_programs ADD COLUMN IF NOT EXISTS "docType" TEXT DEFAULT 'prota';

ALTER TABLE kbtk_broadcasts ADD COLUMN IF NOT EXISTS "attachmentUrl" TEXT;
ALTER TABLE kbtk_broadcasts ADD COLUMN IF NOT EXISTS "attachmentName" TEXT;

ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS "isReaction" BOOLEAN DEFAULT FALSE;
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS emoji TEXT;
ALTER TABLE kbtk_comments ADD COLUMN IF NOT EXISTS "seenByTeacher" BOOLEAN DEFAULT FALSE;

ALTER TABLE kbtk_assessments ADD COLUMN IF NOT EXISTS "rpmId" TEXT;
ALTER TABLE kbtk_assessments ADD COLUMN IF NOT EXISTS score TEXT;
ALTER TABLE kbtk_assessments ADD COLUMN IF NOT EXISTS "indicatorIds" JSONB DEFAULT '[]';
ALTER TABLE kbtk_assessments ADD COLUMN IF NOT EXISTS "shareToParent" BOOLEAN DEFAULT TRUE;

ALTER TABLE kbtk_semester_reports ADD COLUMN IF NOT EXISTS "validationStatus" TEXT;
ALTER TABLE kbtk_semester_reports ADD COLUMN IF NOT EXISTS "validatedBy" TEXT;
ALTER TABLE kbtk_semester_reports ADD COLUMN IF NOT EXISTS "validatedAt" TIMESTAMPTZ;
ALTER TABLE kbtk_semester_reports ADD COLUMN IF NOT EXISTS "principalNote" TEXT;

-- 1) Prota Items (4 Pilar #1)
CREATE TABLE IF NOT EXISTS kbtk_prota_items (
  id TEXT PRIMARY KEY,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  "academicYear" TEXT DEFAULT '2026/2027',
  semester INTEGER DEFAULT 1,
  month TEXT NOT NULL,
  "weekRange" TEXT DEFAULT '',
  theme TEXT NOT NULL,
  "subThemes" JSONB DEFAULT '[]',
  "ageGroups" JSONB DEFAULT '["KB","TK-A","TK-B"]',
  notes TEXT DEFAULT '',
  "updatedBy" TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2) KKTP Criteria (4 Pilar #3)
CREATE TABLE IF NOT EXISTS kbtk_kktp_criteria (
  id TEXT PRIMARY KEY,
  code TEXT,
  label TEXT NOT NULL,
  "fullLabel" TEXT DEFAULT '',
  stars INTEGER DEFAULT 1,
  color TEXT DEFAULT '#7B2FBE',
  bg TEXT DEFAULT '#F3E8FF',
  description TEXT DEFAULT '',
  "reportPhrase" TEXT DEFAULT ''
);

-- 3) Bank Indikator Kartu Blok (4 Pilar #4)
CREATE TABLE IF NOT EXISTS kbtk_indicators (
  id TEXT PRIMARY KEY,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  "cpId" TEXT NOT NULL,
  "tpId" TEXT DEFAULT '',
  code TEXT DEFAULT '',
  text TEXT NOT NULL,
  "tpText" TEXT DEFAULT '',
  "ageGroup" TEXT DEFAULT 'Semua',
  semester INTEGER DEFAULT 1
);

-- 4) RPM Mingguan Guru (Drag & Drop + Validasi Kepsek)
CREATE TABLE IF NOT EXISTS kbtk_rpm_plans (
  id TEXT PRIMARY KEY,
  "branchId" TEXT REFERENCES kbtk_branches(id),
  "teacherId" TEXT,
  "teacherName" TEXT,
  "classId" TEXT REFERENCES kbtk_classes(id),
  semester INTEGER DEFAULT 1,
  "weekNumber" INTEGER DEFAULT 1,
  "weekStart" DATE,
  "protaId" TEXT,
  theme TEXT NOT NULL,
  "subTheme" TEXT DEFAULT '',
  "cpIds" JSONB DEFAULT '[]',
  "tpIds" JSONB DEFAULT '[]',
  "indicatorIds" JSONB DEFAULT '[]',
  "dailyMap" JSONB DEFAULT '{}',
  activities TEXT DEFAULT '',
  "looseParts" TEXT DEFAULT '',
  "teacherNotes" TEXT DEFAULT '',
  status TEXT DEFAULT 'submitted',
  "principalFeedback" TEXT DEFAULT '',
  "approvedBy" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'kbtk_prota_items',
    'kbtk_kktp_criteria',
    'kbtk_indicators',
    'kbtk_rpm_plans'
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

CREATE INDEX IF NOT EXISTS idx_kbtk_prota_branch_sem ON kbtk_prota_items ("branchId", semester);
CREATE INDEX IF NOT EXISTS idx_kbtk_indicators_cp ON kbtk_indicators ("cpId", semester);
CREATE INDEX IF NOT EXISTS idx_kbtk_rpm_class_week ON kbtk_rpm_plans ("classId", semester, "weekNumber");

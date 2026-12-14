-- =========================================================================
-- MBOIS - SEED AKUN DEMO UNTUK TRIAL          (versi 3 - ASCII only)
-- =========================================================================
-- Cara pakai:
--   1) Supabase -> SQL Editor -> New query
--   2) Tempel SELURUH isi file ini -> Run
--   3) Hasil yang diharapkan: "Success. No rows returned"
--   4) Jalankan file ini SENDIRI (jangan digabung dengan file SQL lain),
--      karena bila satu perintah gagal, semua perintah dalam query itu
--      ikut dibatalkan (rollback).
--
-- Kenapa ada versi 3?
--   v1  INSERT ... ON CONFLICT (id)  --> GAGAL dengan:
--         ERROR: 23505 duplicate key value violates unique constraint
--                "kbtk_user_accounts_username_key"
--         DETAIL: Key (username)=(kepsek) already exists.
--       Sebab: baris dengan username tersebut sudah ada dengan ID berbeda,
--       sehingga konflik pada kolom "username" tidak ditangani.
--   v2  memakai blok DO/PL-pgSQL  --> terlalu rumit, sulit dicek manusia.
--   v3  memakai perintah SEDERHANA: INSERT ... ON CONFLICT (username) DO UPDATE
--       - username sudah ada  --> baris itu DIPERBARUI (tidak error)
--       - username belum ada  --> baris baru DIBUAT
--   Seluruh file ini sengaja hanya memakai karakter ASCII (tanpa garis
--   kotak/em-dash/tanda kutip melengkung) agar tidak rusak saat disalin.
-- =========================================================================

-- -------------------------------------------------------------------------
-- BAGIAN 0: pastikan kolom & aturan role tersedia (aman dijalankan berulang)
-- -------------------------------------------------------------------------
ALTER TABLE kbtk_user_accounts ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE kbtk_user_accounts ADD COLUMN IF NOT EXISTS "branchId" TEXT;
ALTER TABLE kbtk_user_accounts DROP CONSTRAINT IF EXISTS kbtk_user_accounts_role_check;
ALTER TABLE kbtk_user_accounts
  ADD CONSTRAINT kbtk_user_accounts_role_check
  CHECK (role IN ('superadmin', 'teacher', 'parent', 'principal'));

-- -------------------------------------------------------------------------
-- BAGIAN 1: bersihkan sisa baris demo lama yang usernamenya berbeda
-- (hanya menghapus baris dengan ID demo di bawah ini; data lain tidak disentuh)
-- -------------------------------------------------------------------------
DELETE FROM kbtk_user_accounts
WHERE id IN ('acc-demo-guru','acc-demo-gurub','acc-demo-guruc','acc-demo-guru5',
             'acc-demo-ortu','acc-demo-ortu2','acc-demo-ortu3','acc-demo-kepsek',
             'acc-demo-kepsekalam')
  AND username NOT IN ('guru','gurub','guruc','guru5','ortu','ortu2','ortu3','kepsek','kepsek-alam');

-- -------------------------------------------------------------------------
-- BAGIAN 2: 10 AKUN DEMO (password sudah di-hash SHA-256)
-- Password asli: admin123 | kepsek123 | guru123 | gurub123 | guruc123 |
--                guru5pass123 | ortu123 (untuk ortu, ortu2, ortu3)
-- -------------------------------------------------------------------------

-- Admin
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-admin', 'admin',
        '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
        'superadmin', 'admin', TRUE, 'Administrator Sekolah', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Kepala Sekolah - cabang Islam Plus Arjuna
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-ks-ip', 'kepsek',
        'f78817be1857666abaef390a47aa285ad6bb043f3d4a9c08dfa59fb4f03bf76b',
        'principal', 'principal-branch-ip', TRUE, 'H. Ahmad Fauzi, S.Pd (Kepsek)', 'branch-ip')
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Kepala Sekolah - cabang Alam Arjuna
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-ks-alam', 'kepsek-alam',
        'f78817be1857666abaef390a47aa285ad6bb043f3d4a9c08dfa59fb4f03bf76b',
        'principal', 'principal-branch-alam', TRUE, 'Ibu Ratna Dewi, M.Pd (Kepsek)', 'branch-alam')
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Guru TK-A (wali kelas TK-A, 2 anak)
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-guru', 'guru',
        'ae81343369944399b70de862dbe75536faa8e44c50ad0a312e380303173f4756',
        'teacher', 'teacher-1', TRUE, 'Bunda Sari, S.Pd.AUD', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Guru TK-B
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-gurub', 'gurub',
        'eaf257aa17906917e1ffbe5e2abc2b080faf05633d1b96c1b30421158bda7e35',
        'teacher', 'teacher-2', TRUE, 'Bunda Rina, S.Pd', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Guru KB Ceria
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-guruc', 'guruc',
        '6115a6b1f0d13e445ed4928ecb259a720c85f9a88e6dcdd89246507fb2b86d5b',
        'teacher', 'teacher-3', TRUE, 'Bunda Maya, A.Md.Keb', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Guru TK-A cabang Alam Arjuna
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-guru5', 'guru5',
        '596e51f90ebdf0852ac1b2f52f69a1985fc2c99ea856883c7c5406dbc0e01fcd',
        'teacher', 'teacher-5', TRUE, 'Bunda Laila, S.Pd.AUD', 'branch-alam')
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Orang tua (2 anak: Azzam & Aisyah)
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-ortu', 'ortu',
        '0e4602a19e56899972c05905f617fcc60215d2ebec29a2cc59bfc8e3023b3b3c',
        'parent', 'parent-1', TRUE, 'Ibu Fatimah Wulandari', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Orang tua (1 anak: Nayla)
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-ortu2', 'ortu2',
        '0e4602a19e56899972c05905f617fcc60215d2ebec29a2cc59bfc8e3023b3b3c',
        'parent', 'parent-2', TRUE, 'Ibu Dewi Maharani', NULL)
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- Orang tua (1 anak: Bilal, cabang Alam Arjuna)
INSERT INTO kbtk_user_accounts (id, username, password, role, "userId", "isActive", name, "branchId")
VALUES ('acc-demo-ortu3', 'ortu3',
        '0e4602a19e56899972c05905f617fcc60215d2ebec29a2cc59bfc8e3023b3b3c',
        'parent', 'parent-5', TRUE, 'Ibu Mega Puspita', 'branch-alam')
ON CONFLICT (username) DO UPDATE SET
  password = EXCLUDED.password, role = EXCLUDED.role, "userId" = EXCLUDED."userId",
  "isActive" = TRUE, name = EXCLUDED.name, "branchId" = EXCLUDED."branchId";

-- -------------------------------------------------------------------------
-- BAGIAN 3: VERIFIKASI
-- -------------------------------------------------------------------------
SELECT username, role, "userId", "branchId", "isActive"
FROM kbtk_user_accounts
ORDER BY role, username;

SELECT COUNT(*) AS jumlah_akun_demo
FROM kbtk_user_accounts
WHERE username IN ('admin','kepsek','kepsek-alam','guru','gurub','guruc','guru5',
                   'ortu','ortu2','ortu3');

-- -------------------------------------------------------------------------
-- BAGIAN 4: CATATAN & TROUBLESHOOTING (komentar, bukan perintah)
-- -------------------------------------------------------------------------
-- Daftar akun demo (username / password):
--   admin       / admin123        (Admin)
--   kepsek      / kepsek123       (Kepala Sekolah - Islam Plus Arjuna)
--   kepsek-alam / kepsek123       (Kepala Sekolah - Alam Arjuna)
--   guru        / guru123         (Guru TK-A, 2 anak)
--   gurub       / gurub123        (Guru TK-B)
--   guruc       / guruc123        (Guru KB Ceria)
--   guru5       / guru5pass123    (Guru TK-A, cabang Alam Arjuna)
--   ortu        / ortu123         (Ibu Fatimah, 2 anak)
--   ortu2       / ortu123         (Ibu Dewi)
--   ortu3       / ortu123         (Ibu Mega, cabang Alam Arjuna)
--
-- Akun bawaan lain (username panjang, opsional):
--   bundasari/sari123, bundarina/rina123, bundamaya/maya123,
--   bundalaila/laila123, bundaning/nining123, bundahesti/hesti123,
--   bundawulan/wulan123, bundarahma/rahma123, ibufatimah/fatimah123,
--   ibudewi/dewi123, iburatna/ratna123, pakhendra/hendra123,
--   ibumega/mega123, pakdedi/dedi123, ibularas/laras123,
--   pakfajar/fajar123, ibukartika/kartika123
--
-- Jika masih ada error:
-- 1) ERROR duplicate key ... kbtk_user_accounts_username_key
--    -> jalankan query ini, lalu hapus/ganti username baris yang bentrok:
--         SELECT id, username, role FROM kbtk_user_accounts
--         WHERE username IN ('admin','kepsek','kepsek-alam','guru','gurub',
--                            'guruc','guru5','ortu','ortu2','ortu3');
--       Contoh:  DELETE FROM kbtk_user_accounts WHERE id = 'acc-demo-kepsek';
--    -> sesudah itu jalankan ulang seluruh file ini.
--
-- 2) ERROR column ... does not exist
--    -> jalankan lebih dulu BAGIAN 0 (tiga perintah ALTER di bagian atas),
--       lalu ulangi sisa file ini.
--
-- 3) Login gagal padahal akun ada
--    -> kolom password berisi hash (tidak bisa dibaca). Jalankan ulang file ini
--       untuk menormalkan password akun demo.
--
-- 4) Menghapus akun demo
--         DELETE FROM kbtk_user_accounts
--         WHERE id LIKE 'acc-demo-%' OR username IN ('kepsek','kepsek-alam');
--
-- Catatan: data guru/anak/kelas tidak dibuat di file ini. Data contoh sudah
-- tertanam di aplikasi dan otomatis tersinkron ke cloud saat aplikasi dibuka.
-- =========================================================================




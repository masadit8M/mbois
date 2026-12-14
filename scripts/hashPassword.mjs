// ─────────────────────────────────────────────────────────────────────────────
// MBOIS — Util CLI: hitung hash SHA-256 password akun
//
// Dipakai untuk keperluan seed / pemeriksaan data akun:
//   • Cetak hash password untuk disalin ke SQL seed  →  node scripts/hashPassword.mjs
//   • Hash password tertentu saja                    →  node scripts/hashPassword.mjs admin123
//
// Hash-nya SAMA dengan yang dipakai aplikasi (lihat src/utils/cloudAuth.js),
// sehingga hasil tempelan di tabel `kbtk_user_accounts` langsung bisa dipakai login.
// ─────────────────────────────────────────────────────────────────────────────
import { createHash } from 'node:crypto';

// Daftar akun DEMO MBOIS (username, password) — dipakai saat tanpa argumen.
export const DEMO_LOGINS = [
  ['admin', 'admin123'],
  ['kepsek', 'kepsek123'],
  ['kepsekalam', 'kepsek123'],
  ['guru', 'guru123'],
  ['gurub', 'gurub123'],
  ['guruc', 'guruc123'],
  ['guru5', 'guru5pass123'],
  ['ortu', 'ortu123'],
  ['ortu2', 'ortu123'],
  ['ortu3', 'ortu123'],
];

const sha256 = (text) => createHash('sha256').update(String(text)).digest('hex');

const args = process.argv.slice(2);
if (args.length > 0) {
  args.forEach((p) => console.log(`${p}|${sha256(p)}`));
} else {
  DEMO_LOGINS.forEach(([u, p]) => console.log(`${u}|${p}|${sha256(p)}`));
}

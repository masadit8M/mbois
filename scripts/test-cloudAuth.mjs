// Validasi util auth terhadap data nyata hasil diagnosa
import { verifyPassword, toStoredPassword, sha256Hex } from '../src/utils/cloudAuth.js';

const DOUBLE_ADMIN = 'da1a51f975cd750be255d21548eaae1dbaa96ffc997283a6a204f9213a8aca71'; // data Chrome saat ini
const SINGLE_ADMIN = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'; // sha256("admin123")

let pass = 0, fail = 0;
const t = async (name, actual, expected) => {
  const ok = actual === expected;
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  (got=${actual}, expected=${expected})`);
};

console.log('sha256("admin123") = ' + await sha256Hex('admin123'));

await t('login admin/admin123 vs data RUSAK (double hash) — harus DITERIMA', await verifyPassword('admin123', DOUBLE_ADMIN), true);
await t('login admin/admin123 vs hash normal — tetap DITERIMA', await verifyPassword('admin123', SINGLE_ADMIN), true);
await t('login password SALAH vs double hash — harus DITOLAK', await verifyPassword('salahbanget', DOUBLE_ADMIN), false);
await t('login password SALAH vs hash normal — harus DITOLAK', await verifyPassword('salahbanget', SINGLE_ADMIN), false);
await t('akun plaintext lama (admin123) — tetap DITERIMA', await verifyPassword('admin123', 'admin123'), true);
await t('akun plaintext tidak ada password — DITOLAK', await verifyPassword('admin123', null), false);

await t('toStoredPassword(hash) TIDAK di-hash ulang (anti double-hash)', await toStoredPassword(SINGLE_ADMIN), SINGLE_ADMIN);
await t('toStoredPassword(plaintext) -> hash benar', await toStoredPassword('admin123'), SINGLE_ADMIN);

console.log(`\nRINGKASAN: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

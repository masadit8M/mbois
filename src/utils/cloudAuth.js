// Util auth cloud (Fase 3 — Langkah 1)
// Password di-hash SHA-256 via Web Crypto API sebelum dikirim ke Supabase,
// sehingga cloud tidak pernah menyimpan plaintext.
// Catatan: crypto.subtle hanya tersedia di secure context (localhost / HTTPS).

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Normalisasi password untuk DISIMPAN/dikirim ke cloud.
// PENTING: kalau nilai sudah berupa hash 64-hex (mis. hasil tarikan dari cloud
// pada sesi sebelumnya), biarkan apa adanya — jangan di-hash lagi.
// Bug lama: hashing tanpa cek ini menyebabkan "double hash" sehingga pemilik
// password asli tidak bisa login lagi.
export async function toStoredPassword(password) {
  const p = String(password ?? '');
  if (/^[a-f0-9]{64}$/i.test(p)) return p.toLowerCase();
  return sha256Hex(p);
}

// Verifikasi password input terhadap nilai tersimpan.
// Mendukung tiga format:
//  - hash 64 karakter hex  → akun di Supabase (hash SHA-256)
//  - plaintext             → akun mock lokal / akun lama di localStorage
//  - double hash (64-hex)  → toleransi data lama yang sempat rusak akibat bug
//                            sinkronisasi (sha256(sha256(password)))
export async function verifyPassword(input, stored) {
  if (!stored) return false;
  const isHash = /^[a-f0-9]{64}$/i.test(stored);
  if (!isHash) return String(stored) === String(input);
  const hash = await sha256Hex(input);
  if (hash === stored.toLowerCase()) return true;
  // Kompatibilitas data lama (double hash) — password asli tetap diverifikasi.
  const doubleHash = await sha256Hex(hash);
  return doubleHash === stored.toLowerCase();
}


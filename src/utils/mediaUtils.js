// ─── Utilitas media (Fase 5 — Media Guru → Orang Tua) ───
// Kompresi gambar di sisi klien SEBELUM dikirim ke Supabase Storage, supaya:
//  1) upload lebih cepat & stabil di jaringan sekolah,
//  2) kuota orang tua lebih hemat saat memuat galeri/dashboard,
//  3) storage Supabase tidak cepat penuh.
// Semua fungsi bersifat best-effort: jika gagal, file asli tetap dipakai.

// ── Penyetelan khusus paket Supabase FREE (storage 1 GB, egress 5 GB/bln) ──
// Foto dikompres lebih agresif agar kuota Free awet dan kuota ortu lebih hemat.
export const IMAGE_MAX_DIM = 720;      // sisi terpanjang gambar (dari 1080 → hemat ±50% ukuran file)
export const IMAGE_QUALITY = 0.75;     // kualitas JPEG (dari 0.82)
export const MAX_MEDIA_MB = 10;        // batas 1 berkas. ⚠️ 1 video 10 MB ≈ 80 foto dokumentasi!
export const VIDEO_SOFT_LIMIT_MB = 5;  // di atas ini video sangat "memakan" kuota Free → diberi peringatan
export const AVG_PHOTO_KB = 150;       // rata-rata ukuran 1 foto setelah kompresi (untuk estimasi kuota)

// Placeholder lokal (SVG data-URI, tanpa jaringan) — menggantikan gambar contoh
// Unsplash lama saat sebuah postingan tidak punya foto asli.
export const PLACEHOLDER_MEDIA = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240">' +
  '<rect width="320" height="240" fill="#F1F0F9"/>' +
  '<text x="160" y="116" font-family="sans-serif" font-size="15" fill="#94A3B8" text-anchor="middle">Belum ada foto</text>' +
  '<text x="160" y="148" font-family="sans-serif" font-size="22" fill="#C4B5FD" text-anchor="middle">&#128247;</text>' +
  '</svg>'
);

export function isImageFile(file) {
  return !!file && typeof file !== 'string' && /^image\//.test(file.type || '');
}

export function isVideoFile(file) {
  return !!file && typeof file !== 'string' && /^video\//.test(file.type || '');
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// Validasi ukuran file sebelum upload (foto / video). Return pesan error atau null.
export function checkMediaSize(file, maxMB = MAX_MEDIA_MB) {
  if (!file) return null;
  const limit = maxMB * 1024 * 1024;
  if (file.size > limit) {
    return `${file.name || 'Item'} berukuran ${formatBytes(file.size)} — melebihi batas ${maxMB} MB. ` +
      `Paket Supabase FREE hanya 1 GB storage, jadi batas dibuat ketat: pilih foto (bukan video) ` +
      `atau berkas yang lebih kecil.`;
  }
  return null;
}

// Peringatan (non-blocking) untuk berkas yang "mahal" bagi kuota Free.
export function mediaQuotaHint(file) {
  if (!file || !isVideoFile(file)) return null;
  if (file.size > VIDEO_SOFT_LIMIT_MB * 1024 * 1024) {
    const photoCount = Math.round(file.size / (AVG_PHOTO_KB * 1024));
    return `⚠️ Video ${formatBytes(file.size)} setara ±${photoCount} foto dokumentasi. ` +
      `Di paket FREE (1 GB) sebaiknya gunakan foto, bukan video.`;
  }
  return null;
}

// Estimasi pemakaian storage dari daftar URL media (Free tier = 1 GB).
export function estimateStorage(urls = []) {
  const count = urls.filter(Boolean).length;
  const bytes = count * AVG_PHOTO_KB * 1024;
  return { count, bytes, percentOfFree: Math.min(100, (bytes / (1024 * 1024 * 1024)) * 100) };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal membaca gambar')); };
    img.src = url;
  });
}

// Kompres gambar: perkecil dimensi (maks IMAGE_MAX_DIM) + JPEG quality.
// Return File baru (JPEG) — atau file asli bila bukan gambar / gagal / malah membesar.
export async function compressImage(file, { maxDim = IMAGE_MAX_DIM, quality = IMAGE_QUALITY } = {}) {
  if (!isImageFile(file)) return file;
  if (file.type === 'image/gif') return file;              // GIF animasi: jangan dikompres
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return file;
  try {
    const img = await loadImageElement(file);
    const w0 = img.naturalWidth || img.width;
    const h0 = img.naturalHeight || img.height;
    if (!w0 || !h0) return file;
    const scale = Math.min(1, maxDim / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * scale));
    const h = Math.max(1, Math.round(h0 * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) return file;
    const baseName = (file.name || 'foto').replace(/\.[^.]+$/, '');
    const out = new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
    return out.size < file.size ? out : file;
  } catch (err) {
    console.warn('Kompresi gambar dilewati (pakai file asli):', err);
    return file;
  }
}

// Siapkan file untuk diunggah: kompres bila gambar, cek ukuran bila gambar/video.
// Return { file, error, savedBytes }
export async function prepareMediaForUpload(file) {
  if (!file) return { file: null, error: null, savedBytes: 0 };
  const error = checkMediaSize(file);
  if (error) return { file: null, error, savedBytes: 0 };
  const prepared = await compressImage(file);
  return { file: prepared, error: null, savedBytes: Math.max(0, (file.size || 0) - (prepared.size || 0)) };
}

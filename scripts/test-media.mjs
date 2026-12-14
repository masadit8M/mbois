// Validasi util media (Fase 5) — bagian yang tidak butuh DOM.
import {
  isImageFile, isVideoFile, checkMediaSize, formatBytes,
  PLACEHOLDER_MEDIA, prepareMediaForUpload, MAX_MEDIA_MB,
} from '../src/utils/mediaUtils.js';

let pass = 0, fail = 0;
const t = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  (got=${JSON.stringify(actual)})`);
};

const img = (size = 1024) => ({ name: 'foto.jpg', type: 'image/jpeg', size });
const vid = (size) => ({ name: 'kegiatan.mp4', type: 'video/mp4', size });

t('isImageFile(gambar) = true', isImageFile(img()), true);
t('isImageFile(video) = false', isImageFile(vid()), false);
t('isImageFile(string URL) = false', isImageFile('https://x/y.jpg'), false);
t('isVideoFile(video) = true', isVideoFile(vid(10)), true);

t('formatBytes(512) = "512 B"', formatBytes(512), '512 B');
t('formatBytes(2 MB) = "2.0 MB"', formatBytes(2 * 1024 * 1024), '2.0 MB');

t('checkMediaSize(foto kecil) = null', checkMediaSize(img()), null);
t('checkMediaSize(video > 45MB) ada pesan error', typeof checkMediaSize(vid(50 * 1024 * 1024)), 'string');

t('PLACEHOLDER_MEDIA berupa SVG data-URI lokal',
  PLACEHOLDER_MEDIA.startsWith('data:image/svg+xml'), true);

// Di Node tidak ada `document` → kompresi dilewati, file asli dipertahankan.
const okImg = await prepareMediaForUpload(img(500000));
t('prepareMediaForUpload(gambar) → file tetap ada, tanpa error', !!okImg.file && okImg.error === null, true);

const bigVid = await prepareMediaForUpload(vid((MAX_MEDIA_MB + 5) * 1024 * 1024));
t('prepareMediaForUpload(video kelebihan ukuran) → ditolak', bigVid.file === null && !!bigVid.error, true);

console.log(`\nRINGKASAN: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

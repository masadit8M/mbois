/**
 * helpSearch.js — Mesin pencari panduan untuk widget "Bantuan MBOIS" (Fase 1, tanpa LLM).
 *
 * Cara kerja:
 *  1. `src/data/help/manifest.json` (hasil `npm run help:kb`) berisi daftar dokumen + perannya.
 *  2. Dokumen yang relevan untuk peran pengguna dimuat *lazy* lewat `import.meta.glob`,
 *     jadi guru hanya mengunduh Panduan Guru (bukan seluruh panduan) → hemat kuota HP.
 *  3. Pencarian memakai skor kata kunci (judul bagian > kata kunci > isi) dengan
 *     normalisasi + sinonim istilah yang biasa dipakai guru/orang tua.
 *
 * Tidak menambah dependency baru (tanpa Fuse.js dsb), sesuai gaya proyek.
 */
import manifest from '../data/help/manifest.json';
import { DOC_ORDER, ROLE_HOME, questionsForPath, pageLabel, ROLE_QUESTIONS, GLOBAL_QUESTIONS } from '../data/helpTopics';

/* Pemuat lazy semua JSON panduan (Vite mengubah ini menjadi chunk terpisah).
   manifest.json dikecualikan karena sudah diimpor statis di atas. */
const modules = import.meta.glob(['../data/help/*.json', '!../data/help/manifest.json']);

const STOPWORDS = new Set([
  'yang', 'untuk', 'dengan', 'pada', 'dari', 'ini', 'itu', 'dan', 'atau', 'tidak', 'bisa',
  'adalah', 'akan', 'juga', 'sudah', 'belum', 'apa', 'apakah', 'cara', 'gimana', 'bagaimana',
  'kenapa', 'mengapa', 'dimana', 'mana', 'kapan', 'siapa', 'kalau', 'jika', 'bila', 'saya',
  'aku', 'kita', 'kami', 'anda', 'kamu', 'dia', 'mereka', 'ada', 'tolong', 'mohon', 'ya',
  'dong', 'kok', 'sih', 'nya', 'ke', 'di', 'per', 'agar', 'supaya', 'oleh', 'saat', 'ketika',
  'setelah', 'sebelum', 'masih', 'hanya', 'saja', 'pun', 'lah', 'dll', 'the',
  /* kata generik: pertanyaan seperti "fitur ini untuk apa?" lebih baik dijawab
     oleh kartu "panduan halaman ini" daripada hasil pencarian acak */
  'fitur', 'menu', 'halaman', 'pakai', 'gunakan', 'menggunakan', 'fungsi', 'guna', 'tampilan',
]);

/* Istilah sehari-hari → istilah yang dipakai di dokumen */
const SYNONYMS = {
  gimana: 'bagaimana', nggak: 'tidak', ga: 'tidak', gak: 'tidak', udah: 'sudah',
  ortu: 'orang tua', ortua: 'orang tua', kepsek: 'kepala sekolah', kepalasekolah: 'kepala sekolah',
  murid: 'siswa anak', ananda: 'siswa anak', anakku: 'siswa anak',
  pass: 'password sandi', sandi: 'password', pwd: 'password', masuk: 'login masuk',
  keluar: 'logout keluar', absen: 'presensi kehadiran', presensi: 'presensi kehadiran',
  rapor: 'rapor evaluasi', nilai: 'nilai evaluasi rapor', kbm: 'kbm kegiatan upload',
  hapus: 'hapus koreksi', edit: 'ubah koreksi edit', cetak: 'cetak print', print: 'cetak print',
  foto: 'foto gambar', gambar: 'foto gambar', upload: 'unggah upload', unggah: 'unggah upload',
  /* pertanyaan "apa arti / maksud / singkatan ..." → diarahkan ke daftar istilah */
  arti: 'istilah pengertian', maksud: 'istilah pengertian', singkatan: 'istilah pengertian',
  /* kata awam soal foto: dikompresi / mengecil */
  mengecil: 'kompresi ukuran', kecil: 'kompresi ukuran', buram: 'kompresi ukuran',
  kompres: 'kompresi ukuran', kompresi: 'kompresi ukuran', jernih: 'kompresi kualitas',
  /* kendala teknis */
  eror: 'gagal masalah', error: 'gagal masalah', rusak: 'gagal masalah',
  lemot: 'lambat loading', lelet: 'lambat loading', ngeleg: 'lambat loading',
};

/* ── Normalisasi & tokenisasi ── */
export function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandTokens(query) {
  const raw = normalize(query).split(' ').filter(Boolean);
  const out = new Set();
  for (const t of raw) {
    if (t.length < 3 || STOPWORDS.has(t)) continue;
    out.add(t);
    if (SYNONYMS[t]) String(SYNONYMS[t]).split(' ').forEach(s => out.add(s));
  }
  return [...out];
}

function countOccurrences(hay, needle) {
  if (!hay || !needle) return 0;
  let count = 0;
  let from = 0;
  while (count < 3) {
    const at = hay.indexOf(needle, from);
    if (at === -1) break;
    count++;
    from = at + needle.length;
  }
  return count;
}

function blocksToPlain(blocks = []) {
  return blocks
    .map(b => {
      if (b.type === 'table') return [...(b.headers || []), ...(b.rows || []).flat()].join(' · ');
      if (b.type === 'ol' || b.type === 'ul') return (b.items || []).join(' ');
      return b.text || '';
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ── Daftar dokumen yang relevan untuk sebuah peran ── */
export function docsForRole(role) {
  return (manifest.docs || [])
    .filter(d => d.roles.includes(role))
    .sort((a, b) => DOC_ORDER.indexOf(a.id) - DOC_ORDER.indexOf(b.id));
}

export function kbVersion() {
  return manifest.generatedAt;
}

/* Cache indeks per peran (dimuat sekali per sesi) */
const indexCache = new Map();

/**
 * Muat + siapkan indeks pencarian untuk peran tertentu.
 * Dokumen diunduh hanya saat widget pertama kali dibuka.
 */
export async function loadHelpIndex(role) {
  if (indexCache.has(role)) return indexCache.get(role);

  const items = [];
  for (const doc of docsForRole(role)) {
    const loader = modules[`../data/help/${doc.file}`];
    if (!loader) continue;
    let payload;
    try {
      const mod = await loader();
      payload = mod.default || mod;
    } catch (err) {
      console.warn(`Bantuan: gagal memuat ${doc.file}`, err?.message || err);
      continue;
    }
    for (const chunk of payload.chunks || []) {
      /* Sebagian dokumen bersifat umum, tetapi potongannya bisa dibatasi per peran
         (mis. audit fitur "A. Admin" hanya untuk Admin Sekolah). */
      if (chunk.roles && !chunk.roles.includes(role)) continue;

      const plain = blocksToPlain(chunk.blocks);
      items.push({
        ...chunk,
        docShort: doc.short,
        docTitle: doc.title,
        home: ROLE_HOME[role] || '/',
        plain,
        /* Tabel "Gejala → Solusi" (bagian troubleshooting) diprioritaskan
           saat pengguna menuliskan keluhan. */
        troubleshooting: (chunk.blocks || []).some(b => b.type === 'table'
          && (b.headers || []).some(h => /gejala|masalah|solusi|penyebab/i.test(h))),
        titleNorm: normalize(`${chunk.title} ${chunk.section || ''}`),
        keywordNorm: normalize((chunk.keywords || []).join(' ')),
        hay: normalize(`${chunk.title} ${(chunk.keywords || []).join(' ')} ${plain}`),
      });
    }
  }

  indexCache.set(role, items);
  return items;
}

/* ── Cuplikan jawaban untuk daftar hasil ── */
function makeSnippet(item, terms) {
  const candidates = [];
  for (const b of item.blocks || []) {
    if (b.type === 'table') (b.rows || []).forEach(r => candidates.push(r.join(' — ')));
    else if (b.type === 'ol' || b.type === 'ul') (b.items || []).forEach(t => candidates.push(t));
    else if (b.text) candidates.push(b.text);
  }
  const hit = candidates.find(text => {
    const n = normalize(text);
    return terms.some(t => n.includes(t));
  });
  const text = hit || candidates[0] || item.plain;
  return text.length > 180 ? text.slice(0, 177).trimEnd() + '…' : text;
}

/* Penanda kalimat keluhan ("kenapa...", "tidak muncul", "gagal...") */
const PROBLEM_RE = /kenapa|mengapa|tidak|nggak|belum|gagal|error|eror|lambat|rusak|salah|hilang|muncul|kosong|blank/i;

/* Penanda pertanyaan yang menyangkut halaman yang sedang dibuka */
const CONTEXT_RE = /halaman|menu|fitur|fungsi|gunanya|ini|sini|layar/i;

/* ── Pencarian ── */
export function searchHelp(items, query, { pathname = '', limit = 6 } = {}) {
  const terms = expandTokens(query);
  if (!terms.length) return [];

  const phrase = normalize(query);
  const isComplaint = PROBLEM_RE.test(query);
  const hasContext = CONTEXT_RE.test(query);
  const scored = [];

  for (const item of items) {
    let score = 0;

    for (const term of terms) {
      if (item.titleNorm.includes(term)) score += 8;
      if (item.keywordNorm.includes(term)) score += 3;
      score += countOccurrences(item.hay, term);
    }

    /* Tanpa satu pun kata yang cocok, bagian ini tidak relevan — jangan
       dipaksa tampil hanya karena halamannya sedang dibuka. */
    if (score === 0) continue;

    if (phrase.length >= 10 && item.hay.includes(phrase)) score += 10;

    /* Keluhan ("kenapa rapor belum muncul") → tabel Gejala–Solusi lebih relevan */
    if (isComplaint && item.troubleshooting) score += 6;

    /* Pertanyaan umum ("fitur ini untuk apa?") diarahkan ke halaman yang sedang dibuka */
    if (pathname && item.routes?.length) {
      const onPage = item.routes.some(r => pathname === r || pathname.startsWith(r) || r.startsWith(pathname));
      if (onPage) score += hasContext ? 13 : 5;
    }

    if (score > 0) scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));

  return scored.slice(0, limit).map(({ item, score }) => ({
    ...item,
    score,
    snippet: makeSnippet(item, terms),
  }));
}

/* ── Panduan yang paling relevan dengan halaman yang sedang dibuka ── */
export function relatedToPath(items, pathname) {
  if (!pathname) return null;
  let best = null;
  for (const item of items) {
    if (!item.routes?.length) continue;
    const exact = item.routes.includes(pathname);
    const prefix = item.routes.some(r => pathname.startsWith(r) || r.startsWith(pathname));
    if (exact || prefix) {
      const weight = (exact ? 2 : 1) + (item.sub ? 0 : 1);
      if (!best || weight > best.weight) best = { item, weight };
    }
  }
  return best?.item || null;
}

/* ── Daftar isi panduan (dipakai saat pencarian tidak menemukan apa pun) ── */
export function tableOfContents(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.docShort)) groups.set(item.docShort, []);
    groups.get(item.docShort).push({ id: item.id, title: item.section || item.title, sub: item.sub || null, item });
  }
  return [...groups.entries()].map(([docShort, sections]) => ({ docShort, sections }));
}

/* ── Saran pertanyaan untuk halaman aktif ── */
export function suggestionsFor(pathname, role) {
  const ctx = questionsForPath(pathname);
  const base = ctx ? ctx.questions : (ROLE_QUESTIONS[role] || []);
  return {
    label: pageLabel(pathname),
    questions: [...base, ...GLOBAL_QUESTIONS.slice(0, 2)],
  };
}

/* ── Riwayat pencarian (disimpan di perangkat, sama seperti gaya aplikasi) ── */
const HISTORY_KEY = 'mbois_help_history_v1';

export function readHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function pushHistory(query) {
  const q = String(query || '').trim();
  if (q.length < 3) return readHistory();
  const next = [q, ...readHistory().filter(h => h.toLowerCase() !== q.toLowerCase())].slice(0, 6);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* localStorage penuh/matikan mode privat — abaikan */
  }
  return next;
}
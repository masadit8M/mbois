/**
 * build-help-kb.mjs — Generator basis pengetahuan "Bantuan MBOIS".
 *
 * Tujuan: mengubah dokumen panduan di folder `tutorial/*.md` menjadi
 * `src/data/helpKB.json` yang dipakai widget Bantuan (src/components/HelpAssistant.jsx).
 *
 * Tanpa dependency baru (hanya Node fs/path) — sama seperti scripts/md-to-pdf.mjs.
 *
 * Struktur hasil:
 *   { generatedAt, docs: [...], chunks: [ { id, doc, docTitle, docShort, roles,
 *     section, sub, routes[], title, keywords[], plain, blocks[] } ] }
 *
 * blocks[] adalah markdown yang sudah dipecah menjadi blok terstruktur
 * (p / ol / ul / table / quote / h) agar bisa dirender React tanpa library markdown.
 *
 * Jalankan: npm run help:kb
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TUTORIAL_DIR = path.join(ROOT, 'tutorial');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'help');
const OUT_MANIFEST = path.join(OUT_DIR, 'manifest.json');

/* ── Metadata dokumen: siapa saja yang boleh melihat potongan ini ── */
const ALL_ROLES = ['superadmin', 'principal', 'teacher', 'parent'];
const DOCS = [
  { file: '00-INDEX.md',                  id: 'umum',   title: 'Panduan Umum (Login, Istilah & Catatan Penting)', short: 'Panduan Umum',      roles: ALL_ROLES },
  { file: '01-PANDUAN-GURU.md',           id: 'guru',   title: 'Panduan Guru / Wali Kelas',                        short: 'Panduan Guru',      roles: ['teacher'] },
  { file: '02-PANDUAN-KEPALA-SEKOLAH.md', id: 'kepsek', title: 'Panduan Kepala Sekolah',                           short: 'Panduan Kepsek',    roles: ['principal'] },
  { file: '03-PANDUAN-ORANGTUA.md',       id: 'ortu',   title: 'Panduan Orang Tua / Wali',                         short: 'Panduan Orang Tua', roles: ['parent'] },
  { file: '04-PANDUAN-ADMIN.md',          id: 'admin',  title: 'Panduan Admin Sekolah',                            short: 'Panduan Admin',     roles: ['superadmin'] },
  { file: '05-AKUN-DEMO.md',              id: 'demo',   title: 'Akun Demo & Skenario Uji Coba',                    short: 'Akun Demo',         roles: ['superadmin', 'principal'] },
  { file: '06-STATUS-FITUR.md',           id: 'status', title: 'Status Fitur (apa yang bisa / belum bisa)',         short: 'Status Fitur',      roles: ALL_ROLES,
    /* Audit "tambah/edit/hapus" dipisah per peran: tiap peran hanya melihat
       bagiannya sendiri, agar bantuan tidak bercampur antar-peran. */
    sectionRoles: [
      { match: /^a\.\s*admin\b/i,           roles: ['superadmin'] },
      { match: /^b\.\s*guru\b/i,            roles: ['teacher'] },
      { match: /^c\.\s*kepala sekolah\b/i,  roles: ['principal'] },
      { match: /^d\.\s*orang tua\b/i,       roles: ['parent'] },
    ] },
  { file: '07-AKUN-DEMO-UNTUK-ADMIN.md',  id: 'demo7',  title: 'Akun Demo & Tugas Uji untuk Admin/Tim',            short: 'Akun Demo Admin',   roles: ['superadmin'] },
];

/* ── Kata umum yang tidak membantu pencarian ── */
const STOPWORDS = new Set([
  'yang', 'untuk', 'dengan', 'pada', 'dari', 'ini', 'itu', 'dan', 'atau', 'tidak', 'bisa',
  'adalah', 'akan', 'juga', 'sudah', 'belum', 'apa', 'apakah', 'cara', 'gimana', 'bagaimana',
  'kenapa', 'mengapa', 'dimana', 'mana', 'kapan', 'siapa', 'kalau', 'jika', 'bila', 'saya',
  'aku', 'kita', 'kami', 'anda', 'kamu', 'dia', 'mereka', 'ada', 'tolong', 'mohon', 'ya',
  'dong', 'kok', 'sih', 'nya', 'ke', 'di', 'per', 'agar', 'supaya', 'oleh', 'saat', 'ketika',
  'setelah', 'sebelum', 'masih', 'hanya', 'saja', 'pun', 'lah', 'dll',
]);

/* ── Pembersihan inline markdown → teks biasa ── */
function stripInline(s) {
  return String(s)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|\s)\*([^*\n]+)\*/g, '$1$2')
    .replace(/_([^_\n]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function slug(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
}

function splitRow(row) {
  return row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

const isSeparatorRow = (cells) =>
  cells.length > 0 && cells.every(c => c === '' || /^:?-{2,}:?$/.test(c));
/* ── Markdown → blok terstruktur ── */
function parseBlocks(lines) {
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = (lines[i] || '').trim();

    if (!line || /^-{3,}$/.test(line) || /^\*{3,}$/.test(line)) { i++; continue; }

    /* Tabel */
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && (lines[i] || '').trim().startsWith('|')) {
        rows.push(splitRow((lines[i] || '').trim()));
        i++;
      }
      const header = rows[0] || [];
      const body = rows.slice(1).filter(c => !isSeparatorRow(c));
      if (header.some(c => c !== '')) {
        blocks.push({
          type: 'table',
          headers: header.map(stripInline),
          rows: body.map(r => r.map(stripInline)),
        });
      }
      continue;
    }

    /* Kutipan / catatan (💡 ⚠️) */
    if (line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && (lines[i] || '').trim().startsWith('>')) {
        buf.push((lines[i] || '').trim().replace(/^>\s?/, ''));
        i++;
      }
      const text = stripInline(buf.join(' '));
      if (text) blocks.push({ type: 'quote', text });
      continue;
    }

    /* Sub-judul di dalam satu bagian */
    if (/^#{3,6}\s/.test(line)) {
      blocks.push({ type: 'h', level: line.match(/^#+/)[0].length, text: stripInline(line.replace(/^#+\s*/, '')) });
      i++;
      continue;
    }

    /* Daftar berbutir */
    if (/^[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length) {
        const m = (lines[i] || '').trim().match(/^[-*+]\s+(.*)$/);
        if (!m) break;
        items.push(stripInline(m[1]));
        i++;
      }
      blocks.push({ type: 'ul', items: items.filter(Boolean) });
      continue;
    }

    /* Daftar bernomor (langkah-langkah) */
    if (/^\d+[.)]\s+/.test(line)) {
      const items = [];
      while (i < lines.length) {
        const m = (lines[i] || '').trim().match(/^\d+[.)]\s+(.*)$/);
        if (!m) break;
        items.push(stripInline(m[1]));
        i++;
      }
      blocks.push({ type: 'ol', items: items.filter(Boolean) });
      continue;
    }

    /* Paragraf biasa (gabungkan baris berurutan) */
    const buf = [];
    while (i < lines.length) {
      const t = (lines[i] || '').trim();
      if (!t || t.startsWith('|') || t.startsWith('>') || t.startsWith('#')) break;
      if (/^[-*+]\s/.test(t) || /^\d+[.)]\s/.test(t) || /^-{3,}$/.test(t)) break;
      buf.push(t);
      i++;
    }
    const text = stripInline(buf.join(' '));
    if (text) blocks.push({ type: 'p', text });
  }

  return blocks;
}

function blocksToPlain(blocks) {
  return blocks
    .map(b => {
      if (b.type === 'table') return [...b.headers, ...b.rows.flat()].join(' · ');
      if (b.type === 'ol' || b.type === 'ul') return b.items.join(' ');
      return b.text || '';
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ── Kata kunci untuk pencarian ── */
function extractKeywords(title, sub, plain, limit = 24) {
  const counts = new Map();
  const push = (word, weight) => {
    if (!word || word.length < 4 || STOPWORDS.has(word)) return;
    counts.set(word, (counts.get(word) || 0) + weight);
  };

  /* Akronim khas PAUD/administrasi (CP, TP, ATP, P5, BB, MB, BSH, BSB, PKG, KBM, BOP)
     tetap diindeks meski hanya 2–3 huruf — ini istilah yang paling sering ditanyakan. */
  const pushAcronyms = (text, weight) => {
    for (const raw of String(text || '').match(/\b(?:[A-Z]{2,5}|P[0-9])\b/g) || []) {
      const word = raw.toLowerCase();
      if (STOPWORDS.has(word)) continue;
      counts.set(word, (counts.get(word) || 0) + weight);
    }
  };
  pushAcronyms(title, 8);
  pushAcronyms(sub, 7);
  pushAcronyms(plain, 4);

  String(title || '').toLowerCase().split(/[^\w]+/).forEach(w => push(w, 6));
  String(sub || '').toLowerCase().split(/[^\w]+/).forEach(w => push(w, 5));
  String(plain || '').toLowerCase().split(/[^\w]+/).forEach(w => push(w, 1));

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}

/* ── Alamat halaman yang disebut di dalam potongan (tombol "Buka halaman") ── */
const ROUTE_RE = /\/(?:teacher|parent|admin|principal)\/[A-Za-z0-9_:\-]+|\/(?:messages|gallery|teachers|export-center|login)|chat\/[A-Za-z0-9_:\-]+/g;

function extractRoutes(text) {
  const found = String(text || '').match(ROUTE_RE) || [];
  const clean = found
    .map(r => r.replace(/[.,;:)`]+$/, ''))
    .map(r => (r.startsWith('chat/') ? `/${r}` : r))
    .filter(r => r.length > 1);
  return [...new Set(clean)].slice(0, 6);
}

/* ── Peran untuk sebuah potongan ──
   Aturan khusus dokumen (mis. audit per peran di 06-STATUS-FITUR.md) didahulukan
   sebelum peran umum dokumen, sehingga bantuan antar-peran tidak bercampur. */
function rolesForChunk(doc, section, sub) {
  const label = sub || section || '';
  for (const rule of doc.sectionRoles || []) {
    if (rule.match.test(label)) return rule.roles;
  }
  return doc.roles;
}

/* ── Pecah satu dokumen menjadi potongan per bagian (## dan ###) ── */
function splitDoc(markdown, doc) {
  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  const chunks = [];

  let section = null;   // judul bagian (##)
  let sub = null;       // judul sub-bagian (###)
  let buffer = [];

  const flush = () => {
    if (!section) { buffer = []; return; }
    const blocks = parseBlocks(buffer);
    const plain = blocksToPlain(blocks);
    const isToc = /^daftar isi$/i.test((sub || section || '').trim());
    if (!isToc && plain.length >= 60) {
      const title = sub ? `${section} → ${sub}` : section;
      chunks.push({
        id: `${doc.id}-${slug(sub ? `${section}-${sub}` : section)}`,
        doc: doc.id,
        roles: rolesForChunk(doc, section, sub),
        section,
        sub: sub || null,
        title,
        routes: extractRoutes(buffer.join('\n')),
        keywords: extractKeywords(section, sub, plain),
        blocks,
      });
    }
    buffer = [];
  };

  for (const line of lines) {
    const text = line.trim();

    if (/^##\s+/.test(text) && !/^###/.test(text)) {
      flush();
      section = stripInline(text.replace(/^#+\s*/, ''));
      sub = null;
      continue;
    }

    if (/^###\s+/.test(text)) {
      flush();
      sub = stripInline(text.replace(/^#+\s*/, ''));
      continue;
    }

    buffer.push(line);
  }
  flush();

  return chunks;
}

/* ── Eksekusi ── */
function main() {
  if (!fs.existsSync(TUTORIAL_DIR)) {
    console.error(`✗ Folder tidak ditemukan: ${TUTORIAL_DIR}`);
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const generatedAt = new Date().toISOString().slice(0, 10);
  const manifestDocs = [];
  const missing = [];

  // Bersihkan file hasil generate sebelumnya (agar dokumen yang dihapus ikut hilang)
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f !== 'manifest.json' && f.endsWith('.json')) fs.unlinkSync(path.join(OUT_DIR, f));
  }

  for (const doc of DOCS) {
    const filePath = path.join(TUTORIAL_DIR, doc.file);
    if (!fs.existsSync(filePath)) { missing.push(doc.file); continue; }

    const markdown = fs.readFileSync(filePath, 'utf8');
    const chunks = splitDoc(markdown, doc);
    if (!chunks.length) { missing.push(doc.file); continue; }

    const jsonFile = `${doc.id}.json`;
    fs.writeFileSync(
      path.join(OUT_DIR, jsonFile),
      JSON.stringify({ generatedAt, docId: doc.id, chunks }),
      'utf8',
    );

    manifestDocs.push({
      id: doc.id,
      title: doc.title,
      short: doc.short,
      roles: doc.roles,
      file: jsonFile,
      chunks: chunks.length,
    });
  }

  fs.writeFileSync(
    OUT_MANIFEST,
    JSON.stringify({ generatedAt, docs: manifestDocs }, null, 2) + '\n',
    'utf8',
  );

  const kb = (id) => (fs.statSync(path.join(OUT_DIR, `${id}.json`)).size / 1024).toFixed(0);
  const total = manifestDocs.reduce((a, d) => a + d.chunks, 0);
  console.log(`✓ Bantuan MBOIS: ${total} potongan → src/data/help/ (manifest + ${manifestDocs.length} dokumen)`);
  manifestDocs.forEach(d => console.log(`  • ${d.short.padEnd(20)} ${String(d.chunks).padStart(3)} bagian  (${kb(d.id)} KB)`));
  console.log(`  → tiap peran hanya memuat dokumennya sendiri (dimuat saat widget dibuka)`);
  if (missing.length) console.warn(`⚠ Dokumen tidak ditemukan (dilewati): ${missing.join(', ')}`);
}

main();
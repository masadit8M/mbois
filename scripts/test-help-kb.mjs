/**
 * test-help-kb.mjs — Uji cepat basis pengetahuan "Bantuan MBOIS".
 *
 * Memastikan pertanyaan yang wajar benar-benar menemukan bagian panduan
 * yang tepat untuk tiap peran (guru, orang tua, kepsek, admin).
 *
 * Catatan teknis: `src/utils/helpSearch.js` memakai dua fitur khusus Vite
 * (`import.meta.glob` dan impor JSON tanpa atribut). Skrip ini membuat salinan
 * sementara di `src/utils/` dengan dua baris tersebut diganti versi Node,
 * sehingga logika yang diuji tetap sama dengan yang dipakai aplikasi.
 * Salinan dihapus otomatis setelah uji selesai.
 *
 * Jalankan: npm run test:help
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src', 'utils', 'helpSearch.js');
const TMP = path.join(ROOT, 'src', 'utils', '__helpSearch.node.generated.mjs');

/* Pertanyaan contoh per peran + halaman tempat pertanyaan itu muncul */
const CASES = [
  { role: 'teacher', pathname: '/teacher/dashboard', questions: [
    'bagaimana cara mengisi presensi siswa hari ini',
    'cara upload kegiatan kbm',
    'cara kirim laporan harian anak',
    'apa arti BSH dan BSB',
    'cara cetak rapor',
    'cara bikin rpph',
  ] },
  { role: 'parent', pathname: '/parent/dashboard', questions: [
    'cara memberi komentar pada laporan guru',
    'cara lihat rapor anak',
    'apa itu buku kenangan',
    'cara chat dengan guru',
    'kenapa foto saya mengecil',
  ] },
  { role: 'principal', pathname: '/principal/dashboard', questions: [
    'cara membagikan prota ke guru',
    'cara membuat tugas untuk guru',
    'cara supervisi dan pkg',
    'cara ekspor data csv',
  ] },
  { role: 'superadmin', pathname: '/admin/dashboard', questions: [
    'cara membuat akun guru baru',
    'cara menautkan anak ke orang tua',
    'cara mengirim broadcast',
    'cara mengatur running text',
  ] },
];

/* Pertanyaan di luar panduan aplikasi (tidak boleh dipaksa cocok) */
const OFF_TOPIC = ['resep bubur bayi', 'harga tiket kereta jakarta surabaya'];

function buildNodeCopy() {
  const source = fs.readFileSync(SRC, 'utf8');

  const withJsonAttribute = source.replace(
    "import manifest from '../data/help/manifest.json';",
    "import manifest from '../data/help/manifest.json' with { type: 'json' };",
  );

  const withoutGlob = withJsonAttribute.replace(
    "const modules = import.meta.glob(['../data/help/*.json', '!../data/help/manifest.json']);",
    `const modules = (() => {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'help');
  const map = {};
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json') || f === 'manifest.json') continue;
    map['../data/help/' + f] = () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  return map;
})();`,
  );

  if (withoutGlob === source) {
    throw new Error('Gagal membuat salinan uji: pola baris Vite tidak ditemukan di helpSearch.js');
  }

  /* Impor tanpa ekstensi (khas Vite) perlu diberi ekstensi agar bisa dijalankan Node */
  const nodeReady = withoutGlob.replace(
    "from '../data/helpTopics'",
    "from '../data/helpTopics.js'",
  );

  const header = "import fs from 'node:fs';\nimport path from 'node:path';\nimport { fileURLToPath } from 'node:url';\n\n";
  fs.writeFileSync(TMP, header + nodeReady, 'utf8');
}

async function main() {
  buildNodeCopy();
  const mod = await import(pathToFileURL(TMP).href);
  const { loadHelpIndex, searchHelp, suggestionsFor, tableOfContents, relatedToPath } = mod;

  let pass = 0;
  let fail = 0;
  let lowScore = 0;

  for (const testCase of CASES) {
    const items = await loadHelpIndex(testCase.role);
    console.log(`\n── Peran: ${testCase.role} — ${items.length} potongan, ${tableOfContents(items).length} dokumen`);

    const ctx = suggestionsFor(testCase.pathname, testCase.role);
    console.log(`   saran halaman "${ctx.label}": ${ctx.questions.length} pertanyaan`);
    if (ctx.questions.length >= 3) pass++; else { fail++; console.log('   ✗ saran pertanyaan terlalu sedikit'); }

    for (const question of testCase.questions) {
      const results = searchHelp(items, question, { pathname: testCase.pathname, limit: 3 });
      if (results.length === 0) {
        fail++;
        console.log(`   ✗ "${question}" → TIDAK ADA HASIL`);
        continue;
      }
      const top = results[0];
      const strong = top.score >= 8;
      if (strong) pass++; else { fail++; lowScore++; }
      console.log(`   ${strong ? '✓' : '✗'} "${question}" → [${top.score}] ${top.docShort} · ${top.title}`);
      if (!strong) {
        const others = results.slice(1).map(r => `${r.title} (${r.score})`).join(' | ') || '-';
        console.log(`        kandidat lain: ${others}`);
      }
    }

    const related = relatedToPath(items, testCase.pathname);
    console.log(`   · panduan terkait halaman: ${related ? related.title : '(tidak ada — normal untuk sebagian halaman)'}`);
  }

  /* Batas peran: tiap peran hanya boleh menerima dokumennya sendiri */
  const parentItems = await loadHelpIndex('parent');
  const parentLeak = parentItems.filter(i => i.doc === 'admin' || i.doc === 'demo7' || i.doc === 'kepsek');
  if (parentLeak.length) { fail++; console.log(`\n✗ BATAS PERAN BOCOR: ${parentLeak.length} potongan admin/kepsek terlihat oleh orang tua`); }
  else { pass++; console.log('\n✓ Batas peran aman: orang tua tidak menerima potongan admin/kepsek/guru.'); }

  const teacherItems = await loadHelpIndex('teacher');
  const teacherLeak = teacherItems.filter(i => i.doc === 'kepsek' || i.doc === 'admin');
  if (teacherLeak.length) { fail++; console.log(`✗ BATAS PERAN BOCOR: guru melihat ${teacherLeak.length} potongan kepsek/admin`); }
  else { pass++; console.log('✓ Batas peran aman: guru tidak menerima potongan kepsek/admin.'); }

  /* Audit fitur (06-STATUS-FITUR.md) harus terpisah per peran */
  console.log('\n── Pemisahan audit "Status Fitur" per peran');
  const AUDIT_SECTIONS = {
    superadmin: 'A. Admin',
    teacher: 'B. Guru',
    principal: 'C. Kepala Sekolah',
    parent: 'D. Orang Tua',
  };
  for (const [auditRole, ownSection] of Object.entries(AUDIT_SECTIONS)) {
    const items = await loadHelpIndex(auditRole);
    const audit = items.filter(i => i.section === '3. Audit per fitur' && i.sub);
    const hasOwn = audit.some(i => i.sub === ownSection);
    const otherSections = audit.filter(i => i.sub !== ownSection).map(i => i.sub);
    if (hasOwn && otherSections.length === 0) {
      pass++;
      console.log(`   ✓ ${auditRole}: hanya melihat "${ownSection}"`);
    } else {
      fail++;
      console.log(`   ✗ ${auditRole}: melihat ${otherSections.join(' | ') || '(tidak ada audit sendiri!)'} — seharusnya hanya "${ownSection}"`);
    }
  }

  /* Pertanyaan di luar topik aplikasi harus berhenti di skor rendah */
  console.log('\n── Pertanyaan di luar panduan (tidak boleh dipaksa cocok)');
  for (const question of OFF_TOPIC) {
    const results = searchHelp(teacherItems, question, { pathname: '/teacher/dashboard', limit: 2 });
    const topScore = results[0]?.score || 0;
    if (topScore <= 10) { pass++; console.log(`   ✓ "${question}" → skor ${topScore}`); }
    else { fail++; console.log(`   ✗ "${question}" → skor tinggi ${topScore} (${results[0].title})`); }
  }

  /* Kueri tanpa kata bermakna (mis. "tolong", "xyzabc") harus kosong, supaya
     widget menampilkan kartu "panduan halaman ini" — bukan hasil pencarian acak. */
  console.log('\n── Kueri tanpa kata bermakna (harus kosong)');
  for (const question of ['tolong', 'xyzabc', 'ini itu']) {
    const results = searchHelp(teacherItems, question, { pathname: '/teacher/dashboard', limit: 2 });
    if (results.length === 0) { pass++; console.log(`   ✓ "${question}" → kosong`); }
    else { fail++; console.log(`   ✗ "${question}" → ${results.length} hasil tak relevan: ${results.map(r => r.title).join(' | ')}`); }
  }

  console.log(`\n${fail === 0 ? '✓ LULUS' : '✗ ADA MASALAH'} — ${pass} lulus, ${fail} gagal`);
  if (lowScore) console.log(`  (${lowScore} pertanyaan berskor rendah → tambahkan kata kunci di dokumen atau sinonim di helpSearch.js)`);
  return fail === 0;
}

main()
  .then(ok => { fs.rmSync(TMP, { force: true }); process.exit(ok ? 0 : 1); })
  .catch(err => {
    fs.rmSync(TMP, { force: true });
    console.error('Uji gagal dijalankan:', err);
    process.exit(1);
  });
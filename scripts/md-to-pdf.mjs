// ─────────────────────────────────────────────────────────────────────────────
// MBOIS - Konverter Markdown -> PDF (tanpa dependensi tambahan)
//
// Cara kerja:
//   1) File .md diubah menjadi HTML mandiri (tabel, judul, daftar, kutipan, dll.)
//   2) HTML dicetak menjadi PDF memakai Chrome/Edge mode headless (print-to-pdf)
//
// Pemakaian:
//   node scripts/md-to-pdf.mjs                 -> konversi daftar file default
//   node scripts/md-to-pdf.mjs file1.md ...    -> konversi file tertentu
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(process.cwd());
const OUT_DIR = join(ROOT, 'docs-pdf');
const HTML_DIR = join(OUT_DIR, '_html');

// Daftar file default
const DEFAULT_FILES = [
  'tutorial/01-PANDUAN-GURU.md',
  'tutorial/02-PANDUAN-KEPALA-SEKOLAH.md',
  'tutorial/03-PANDUAN-ORANGTUA.md',
  'tutorial/04-PANDUAN-ADMIN.md',
];

// Lokasi browser (Chrome/Edge) untuk print-to-pdf
const BROWSERS = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Format teks dalam satu baris: kode, tebal, miring, tautan
function inline(text) {
  let t = esc(text);
  t = t.replace(/`([^`]+)`/g, (_m, p1) => `<code>${p1}</code>`);
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return t;
}

const splitRow = (line) =>
  line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

const isTableStart = (lines, i) =>
  /^\s*\|/.test(lines[i] || '') && /^\s*\|[\s:\-|]+\|\s*$/.test(lines[i + 1] || '');

const isBlockStart = (l) =>
  /^(#{1,6})\s/.test(l) || /^\s*\|/.test(l) || /^\s*>/.test(l) ||
  /^```/.test(l.trim()) || /^(\s*)([-*+])\s+/.test(l) || /^(\s*)(\d+)[.)]\s+/.test(l) ||
  /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l);

// ── Konverter Markdown -> HTML ──
function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let listType = null;   // 'ul' | 'ol'
  let nested = false;    // daftar sarang 1 tingkat

  const closeList = () => {
    if (nested) { out.push('</ul>'); nested = false; }
    if (listType) { out.push(listType === 'ul' ? '</ul>' : '</ol>'); listType = null; }
  };

  while (i < lines.length) {
    const line = lines[i].replace(/\s+$/, '');

    // 1) blok kode
    if (/^```/.test(line.trim())) {
      closeList();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) { buf.push(lines[i]); i++; }
      i++;
      out.push(`<pre class="code"><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }

    // 2) tabel
    if (isTableStart(lines, i)) {
      closeList();
      const header = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) =>
        c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left');
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
      out.push(
        '<table><thead><tr>' +
        header.map((h, k) => `<th style="text-align:${aligns[k] || 'left'}">${inline(h)}</th>`).join('') +
        '</tr></thead><tbody>' +
        rows.map((r) => '<tr>' +
          header.map((_h, k) => `<td style="text-align:${aligns[k] || 'left'}">${inline(r[k] ?? '')}</td>`).join('') +
          '</tr>').join('') +
        '</tbody></table>');
      continue;
    }

    // 3) judul
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { closeList(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }

    // 4) garis pemisah
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { closeList(); out.push('<hr />'); i++; continue; }

    // 5) kutipan
    if (/^\s*>/.test(line)) {
      closeList();
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${buf.map(inline).join('<br />')}</blockquote>`);
      continue;
    }

    // 6) daftar berbutir
    const ul = line.match(/^(\s*)([-*+])\s+(.*)$/);
    if (ul) {
      const indent = ul[1].length;
      if (indent >= 2 && listType) {
        if (!nested) { out.push('<ul>'); nested = true; }
      } else if (listType !== 'ul') {
        closeList(); out.push('<ul>'); listType = 'ul';
      }
      out.push(`<li>${inline(ul[3])}</li>`);
      i++;
      continue;
    }

    // 7) daftar bernomor
    const ol = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (ol) {
      const indent = ol[1].length;
      if (indent >= 2 && listType) {
        if (!nested) { out.push('<ul>'); nested = true; }
      } else if (listType !== 'ol') {
        closeList(); out.push('<ol>'); listType = 'ol';
      }
      out.push(`<li>${inline(ol[3])}</li>`);
      i++;
      continue;
    }

    // 8) baris kosong
    if (!line.trim()) { closeList(); i++; continue; }

    // 9) paragraf
    closeList();
    const para = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { para.push(lines[i].trim()); i++; }
    out.push(`<p>${para.map(inline).join('<br />')}</p>`);
  }
  closeList();
  return out.join('\n');
}

// ── Template HTML + gaya cetak (A4) ──
function buildHtml(title, bodyHtml, srcFile) {
  const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8" />
<title>${esc(title)}</title>
<style>
  @page { size: A4; margin: 14mm 12mm 16mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', 'Segoe UI Emoji', 'Noto Color Emoji', Arial, sans-serif;
         font-size: 10.5pt; line-height: 1.55; color: #1e1b4b; margin: 0; }
  .cover { border-bottom: 3px solid #7B2FBE; padding-bottom: 8px; margin-bottom: 14px; }
  .cover .brand { font-size: 9pt; font-weight: 700; letter-spacing: .08em;
                  text-transform: uppercase; color: #7B2FBE; }
  .cover h1 { font-size: 17pt; margin: 4px 0 2px; }
  .cover .meta { font-size: 8.5pt; color: #64748b; }
  h1 { font-size: 15pt; margin: 18px 0 6px; color: #7B2FBE; }
  h2 { font-size: 12.5pt; margin: 16px 0 6px; color: #1e1b4b;
       border-left: 4px solid #EE43A6; padding-left: 8px; }
  h3 { font-size: 11pt; margin: 13px 0 4px; color: #1e1b4b; }
  h4, h5, h6 { font-size: 10.5pt; margin: 10px 0 4px; }
  h1, h2, h3, h4 { page-break-after: avoid; }
  p { margin: 5px 0; }
  ul, ol { margin: 5px 0 5px 18px; padding: 0; }
  li { margin: 2px 0; }
  hr { border: 0; border-top: 1px solid #e2e0ed; margin: 12px 0; }
  blockquote { margin: 8px 0; padding: 7px 10px; background: #faf5ff;
               border-left: 4px solid #a855f7; border-radius: 6px; }
  code { background: #f1f0f9; padding: 1px 4px; border-radius: 4px;
         font-family: Consolas, 'Courier New', monospace; font-size: 9pt; }
  pre.code { background: #f8f7fc; border: 1px solid #e2e0ed; border-radius: 6px;
             padding: 8px 10px; white-space: pre-wrap; word-break: break-word; }
  pre.code code { background: none; padding: 0; font-size: 9pt; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 9pt;
          page-break-inside: auto; }
  th, td { border: 1px solid #d8d5e6; padding: 4px 6px; vertical-align: top;
           word-break: break-word; }
  th { background: #ede9f8; font-weight: 700; }
  tr { page-break-inside: avoid; }
  thead { display: table-header-group; }
  a { color: #7B2FBE; text-decoration: none; }
</style></head>
<body>
  <div class="cover">
    <div class="brand">MBOIS - Manajemen Belajar &amp; Operasional Interaktif Sekolah</div>
    <h1>${esc(title)}</h1>
    <div class="meta">Berkas sumber: ${esc(srcFile)} &middot; Dicetak: ${esc(today)}</div>
  </div>
  ${bodyHtml}
</body></html>`;
}

// ── Cari browser yang tersedia ──
function findBrowser() {
  for (const b of BROWSERS) if (existsSync(b)) return b;
  return null;
}

// ── Cetak HTML -> PDF (coba headless baru, lalu headless lama) ──
function printPdf(browser, htmlPath, pdfPath) {
  const url = pathToFileURL(htmlPath).href;
  const common = ['--disable-gpu', '--no-sandbox', '--no-first-run',
    '--virtual-time-budget=4000', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`];
  for (const mode of ['--headless=new', '--headless']) {
    spawnSync(browser, [mode, ...common, url], { stdio: 'ignore', windowsHide: true, timeout: 180000 });
    if (existsSync(pdfPath) && statSync(pdfPath).size > 1000) return { ok: true, mode };
  }
  return { ok: false, mode: null };
}

// ── Program utama ──
function main() {
  const args = process.argv.slice(2);
  const files = args.length ? args : DEFAULT_FILES;

  mkdirSync(HTML_DIR, { recursive: true });

  const browser = findBrowser();
  if (!browser) {
    console.error('Chrome/Edge tidak ditemukan. Pasang Chrome, atau ubah daftar BROWSERS di skrip ini.');
    process.exit(1);
  }
  console.log('Browser :', browser);
  console.log('Output  :', OUT_DIR);
  console.log('-------------------------------------------');

  const results = [];
  for (const rel of files) {
    const src = resolve(ROOT, rel);
    if (!existsSync(src)) { results.push(`[LEWAT] ${rel} (tidak ditemukan)`); continue; }

    const md = readFileSync(src, 'utf8');
    const title = (md.match(/^#\s+(.*)$/m)?.[1] || basename(rel))
      .replace(/[*`]/g, '').trim();
    const body = mdToHtml(md);

    const baseName = basename(rel).replace(/\.md$/i, '');
    const htmlPath = join(HTML_DIR, `${baseName}.html`);
    const pdfPath = join(OUT_DIR, `${baseName}.pdf`);
    writeFileSync(htmlPath, buildHtml(title, body, rel), 'utf8');

    const res = printPdf(browser, htmlPath, pdfPath);
    if (res.ok) {
      const kb = Math.round(statSync(pdfPath).size / 1024);
      results.push(`[OK]    ${baseName}.pdf  (${kb} KB, mode ${res.mode})`);
    } else {
      results.push(`[GAGAL] ${baseName}.pdf`);
    }
  }
  console.log(results.join('\n'));
  console.log('-------------------------------------------');
  console.log('Selesai.');
}

main();



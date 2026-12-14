// ─── MBOIS Modul 4: Utilitas Ekspor (CSV/Excel-friendly) & Cetak ───
// CSV dipilih agar tanpa dependency baru; file sudah memakai BOM UTF-8 sehingga
// langsung rapi saat dibuka di Excel (siap dipakai untuk Dapodik & LPJ BOP).

export function csvEscape(value) {
  if (value === null || value === undefined) return '';
  const s = String(value).replace(/"/g, '""').replace(/\r?\n/g, ' ');
  return /[",;]/.test(s) ? `"${s}"` : s;
}

// headers: [{ key, label }] — rows: array objek
export function toCsv(headers, rows) {
  const head = headers.map(h => csvEscape(h.label)).join(',');
  const body = rows.map(r => headers.map(h => {
    const v = typeof h.value === 'function' ? h.value(r) : r[h.key];
    return csvEscape(Array.isArray(v) ? v.join(' | ') : v);
  }).join(','));
  return [head, ...body].join('\r\n');
}

export function downloadTextFile(filename, text, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\uFEFF' + text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadCsv(filename, headers, rows) {
  downloadTextFile(filename, toCsv(headers, rows));
}

export function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

export function fmtRupiah(n) {
  return 'Rp ' + (Number(n) || 0).toLocaleString('id-ID');
}

// Hitung durasi (jam) dari rentang jam "HH:MM"–"HH:MM"
export function hoursOf(timeStart, timeEnd) {
  if (!timeStart || !timeEnd) return 0;
  const [h1, m1] = String(timeStart).split(':').map(Number);
  const [h2, m2] = String(timeEnd).split(':').map(Number);
  if ([h1, m1, h2, m2].some(n => Number.isNaN(n))) return 0;
  const mins = (h2 * 60 + m2) - (h1 * 60 + m1);
  return mins > 0 ? Math.round((mins / 60) * 100) / 100 : 0;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

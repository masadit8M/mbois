import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Download, Boxes, Wallet, PlusCircle, Trash2, Printer, FileSpreadsheet } from 'lucide-react';
import { downloadCsv, toCsv, downloadTextFile, fmtRupiah, hoursOf, stamp } from '../../utils/exportUtils';
import { ASSESSMENT_TYPES } from '../../data/mockData';

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 4: EKSPOR ADMINISTRASI TERPUSAT (Dapodik & LPJ BOP Ready)
//  • Export CSV (siap Excel): siswa, guru, absensi, jam mengajar, asesmen,
//    RPPH, jurnal, presensi guru, inventaris, BOP
//  • Inventaris sekolah + rekap nilai
//  • Penggunaan dana BOP + rekap per kategori (LPJ)
// ═══════════════════════════════════════════════════════════════════════════

export default function ExportCenter() {
  const {
    childrenList, teachers, parents, classList, attendances, teachingJournals,
    assessments, rpphPlans, teacherAttendances, inventory, addInventoryItem,
    updateInventoryItem, deleteInventoryItem, bopEntries, addBopEntry, deleteBopEntry,
    showToast, currentBranch
  } = useApp();

  const [tab, setTab] = useState('export');
  const [selectedDataset, setSelectedDataset] = useState('siswa');
  const [fClass, setFClass] = useState('Semua');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [inv, setInv] = useState({ name: '', category: 'Mebel', qty: '', unit: 'unit', condition: 'Baik', year: new Date().getFullYear(), source: 'BOP', price: '', note: '' });
  const [bop, setBop] = useState({ date: new Date().toISOString().split('T')[0], category: 'APE & Loose Parts', description: '', amount: '' });

  const inRange = (d) => {
    if (!d) return true;
    const s = String(d).slice(0, 10);
    if (from && s < from) return false;
    if (to && s > to) return false;
    return true;
  };
  const inClass = (cid) => fClass === 'Semua' || cid === fClass;
  const childOf = (id) => childrenList.find(c => c.id === id);
  const childName = (id) => childOf(id)?.name || '';
  const childClass = (id) => childOf(id)?.class || '';
  const teacherName = (id) => teachers.find(t => t.id === id)?.name || '';
  const className = (id) => classList.find(c => c.id === id)?.name || '';

  const datasets = [
    {
      id: 'siswa', label: 'Data Siswa (Dapodik)', icon: '👶',
      headers: [
        { key: 'name', label: 'Nama' }, { key: 'nickname', label: 'Panggilan' },
        { key: 'class', label: 'Kelas' }, { key: 'level', label: 'Jenjang' },
        { key: 'birthDate', label: 'Tanggal Lahir' }, { key: 'age', label: 'Usia' },
        { key: 'hobby', label: 'Hobi' }, { key: 'parent', label: 'Nama Orang Tua' },
        { key: 'parentPhone', label: 'No. HP Ortu' }, { key: 'teacher', label: 'Wali Kelas' },
      ],
      rows: () => childrenList.filter(c => inClass(c.classId)).map(c => {
        const p = parents.find(x => x.id === c.parentId || (x.childIds || []).includes(c.id));
        return {
          ...c, level: classList.find(k => k.id === c.classId)?.level || '',
          parent: p?.name || '', parentPhone: p?.phone || '', teacher: teacherName(c.teacherId),
        };
      }),
    },
    {
      id: 'guru', label: 'Data Guru & Staf', icon: '👩‍🏫',
      headers: [
        { key: 'name', label: 'Nama' }, { key: 'roleTitle', label: 'Jabatan' },
        { key: 'phone', label: 'No. HP' }, { key: 'education', label: 'Pendidikan' },
        { key: 'homeroom', label: 'Wali Kelas' },
      ],
      rows: () => teachers.map(t => ({ ...t, homeroom: className(t.homeroomClassId) })),
    },
    {
      id: 'absensi', label: 'Absensi Siswa', icon: '🗓️',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'child', label: 'Nama Anak' },
        { key: 'class', label: 'Kelas' }, { key: 'status', label: 'Status' }, { key: 'notes', label: 'Catatan' },
      ],
      rows: () => attendances
        .filter(a => inRange(a.date) && inClass(childOf(a.childId)?.classId))
        .map(a => ({ ...a, child: childName(a.childId), class: childClass(a.childId) })),
    },
    {
      id: 'jam-mengajar', label: 'Rekap Jam Mengajar', icon: '⏱️',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'teacher', label: 'Guru' },
        { key: 'class', label: 'Kelas' }, { key: 'timeStart', label: 'Mulai' }, { key: 'timeEnd', label: 'Selesai' },
        { key: 'durasi', label: 'Durasi (jam)' }, { key: 'topic', label: 'Materi' },
        { key: 'activity', label: 'Kegiatan' }, { key: 'presentCount', label: 'Anak Hadir' },
      ],
      rows: () => teachingJournals.filter(j => inRange(j.date) && inClass(j.classId)).map(j => ({
        ...j, teacher: teacherName(j.teacherId), class: className(j.classId), durasi: hoursOf(j.timeStart, j.timeEnd),
      })),
    },
    {
      id: 'presensi-guru', label: 'Presensi Guru (Jam Kerja)', icon: '🕒',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'teacher', label: 'Guru' },
        { key: 'checkIn', label: 'Masuk' }, { key: 'checkOut', label: 'Pulang' },
        { key: 'durasi', label: 'Durasi (jam)' }, { key: 'status', label: 'Status' }, { key: 'note', label: 'Catatan' },
      ],
      rows: () => teacherAttendances.filter(a => inRange(a.date)).map(a => ({
        ...a, teacher: teacherName(a.teacherId), durasi: hoursOf(a.checkIn, a.checkOut),
      })),
    },
    {
      id: 'asesmen', label: 'Asesmen Harian (4 jenis)', icon: '📝',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'child', label: 'Nama Anak' },
        { key: 'class', label: 'Kelas' }, { key: 'typeLabel', label: 'Jenis Asesmen' },
        { key: 'notes', label: 'Narasi / Catatan' }, { key: 'items', label: 'Indikator & Skor' },
        { key: 'media', label: 'Jumlah Foto' }, { key: 'teacher', label: 'Guru' },
      ],
      rows: () => assessments
        .filter(a => inRange(a.date) && inClass(a.classId || childOf(a.childId)?.classId))
        .map(a => ({
          ...a,
          child: childName(a.childId), class: childClass(a.childId),
          typeLabel: ASSESSMENT_TYPES.find(t => t.id === a.type)?.label || a.type,
          items: (a.items || []).map(it => `${it.score} - ${it.indicator}`).join(' | '),
          media: (a.mediaUrls || []).length, teacher: teacherName(a.teacherId),
        })),
    },
    {
      id: 'rpph', label: 'RPPH / Modul Ajar', icon: '🗂️',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'weekStart', label: 'Minggu' },
        { key: 'type', label: 'Jenis' }, { key: 'class', label: 'Kelas' },
        { key: 'theme', label: 'Tema' }, { key: 'subTheme', label: 'Sub-tema' },
        { key: 'tpCount', label: 'Jumlah TP' }, { key: 'p5', label: 'Tema P5' },
        { key: 'status', label: 'Status' }, { key: 'teacher', label: 'Guru' },
      ],
      rows: () => rpphPlans.filter(p => inRange(p.date || p.weekStart) && inClass(p.classId)).map(p => ({
        ...p, class: className(p.classId), tpCount: (p.tpIds || []).length,
        p5: (p.p5ThemeIds || []).join(' | '), teacher: teacherName(p.teacherId),
      })),
    },
    {
      id: 'inventaris', label: 'Inventaris Sekolah', icon: '📦',
      headers: [
        { key: 'name', label: 'Nama Barang' }, { key: 'category', label: 'Kategori' },
        { key: 'qty', label: 'Jumlah' }, { key: 'unit', label: 'Satuan' },
        { key: 'condition', label: 'Kondisi' }, { key: 'year', label: 'Tahun' },
        { key: 'source', label: 'Sumber' }, { key: 'price', label: 'Harga Satuan' },
        { key: 'total', label: 'Total Nilai' }, { key: 'note', label: 'Keterangan' },
      ],
      rows: () => inventory.map(i => ({ ...i, total: (Number(i.qty) || 0) * (Number(i.price) || 0) })),
    },
    {
      id: 'bop', label: 'Penggunaan Dana BOP (LPJ)', icon: '💰',
      headers: [
        { key: 'date', label: 'Tanggal' }, { key: 'month', label: 'Bulan' },
        { key: 'category', label: 'Kategori' }, { key: 'description', label: 'Uraian' },
        { key: 'amount', label: 'Jumlah (Rp)' },
      ],
      rows: () => bopEntries.filter(b => inRange(b.date)),
    },
  ];

  const active = datasets.find(d => d.id === selectedDataset) || datasets[0];
  const activeRows = active.rows();

  const doExport = (ds) => {
    const rows = ds.rows();
    if (!rows.length) { showToast('Tidak ada data untuk diekspor.', 'error'); return; }
    const branch = (currentBranch?.shortName || 'cabang').replace(/\s+/g, '-');
    downloadCsv(`${ds.id}_${branch}_${stamp()}.csv`, ds.headers, rows);
    showToast(`${rows.length} baris ${ds.label} diekspor ke CSV (siap dibuka Excel).`);
  };

  const totalInventaris = inventory.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
  const submitInv = (e) => {
    e.preventDefault();
    if (!inv.name.trim()) { showToast('Nama barang wajib diisi.', 'error'); return; }
    addInventoryItem(inv);
    setInv({ name: '', category: 'Mebel', qty: '', unit: 'unit', condition: 'Baik', year: new Date().getFullYear(), source: 'BOP', price: '', note: '' });
  };

  const totalBop = bopEntries.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const bopByCategory = Object.entries(bopEntries.reduce((acc, b) => {
    acc[b.category] = (acc[b.category] || 0) + (Number(b.amount) || 0);
    return acc;
  }, {})).sort((a, b) => b[1] - a[1]);
  const submitBop = (e) => {
    e.preventDefault();
    if (!bop.description.trim() || !Number(bop.amount)) {
      showToast('Uraian & jumlah wajib diisi.', 'error');
      return;
    }
    addBopEntry(bop);
    setBop({ date: new Date().toISOString().split('T')[0], category: 'APE & Loose Parts', description: '', amount: '' });
  };

  const printInventaris = () => {
    const w = window.open('', '_blank', 'width=880,height=1000');
    if (!w) { showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error'); return; }
    const rows = inventory.map(i => '<tr><td>' + i.name + '</td><td>' + i.category + '</td><td>' + i.qty + ' ' + i.unit +
      '</td><td>' + i.condition + '</td><td>' + (i.year || '-') + '</td><td>' + i.source + '</td><td>' +
      fmtRupiah((Number(i.qty) || 0) * (Number(i.price) || 0)) + '</td></tr>').join('');
    w.document.write('<html><head><title>Inventaris Sekolah</title><style>' +
      'body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1E1B4B}' +
      'h1{font-size:18px;margin:0 0 2px}.muted{color:#64748B;font-size:12px}' +
      'table{width:100%;border-collapse:collapse;font-size:12px}' +
      'td,th{border:1px solid #E2E0ED;padding:6px 8px;text-align:left}' +
      '</style></head><body>' +
      '<h1>Inventaris Sekolah — ' + (currentBranch?.name || '') + '</h1>' +
      '<p class="muted">Total nilai inventaris: ' + fmtRupiah(totalInventaris) + ' • Dicetak ' + new Date().toLocaleString('id-ID') + '</p>' +
      '<table><tr><th>Barang</th><th>Kategori</th><th>Jumlah</th><th>Kondisi</th><th>Tahun</th><th>Sumber</th><th>Nilai</th></tr>' +
      rows + '</table></body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  const card = { background: '#fff', borderRadius: 20, padding: '14px 16px', boxShadow: '0 2px 10px rgba(30,27,75,.06)' };

  return (
    <div className="space-y-4">
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Modul Ekspor & Operasional
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.25rem', lineHeight: 1.2, marginTop: 4 }}>
          📤 Ekspor Administrasi, Inventaris &amp; BOP
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.76rem', fontWeight: 600, marginTop: 4 }}>
          Siap sinkronisasi Dapodik &amp; penyusunan LPJ BOP — unduh CSV, buka langsung di Excel
        </p>
      </div>

      <div className="section-body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'export', label: 'Ekspor Data', icon: <Download size={14} /> },
            { id: 'inventaris', label: `Inventaris (${inventory.length})`, icon: <Boxes size={14} /> },
            { id: 'bop', label: `BOP (${bopEntries.length})`, icon: <Wallet size={14} /> },
          ].map(t => (
            <button
              key={t.id} onClick={() => setTab(t.id)} className="btn-k btn-k-sm"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: tab === t.id ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#fff',
                color: tab === t.id ? '#fff' : '#475569',
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* ═══ TAB: EKSPOR DATA ═══ */}
        {tab === 'export' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <FileSpreadsheet size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Pusat Ekspor Administrasi — {datasets.length} jenis data
                </h2>
                <select value={fClass} onChange={e => setFClass(e.target.value)} className="k-select" style={{ width: 'auto', fontSize: '.72rem' }}>
                  <option value="Semua">Semua kelas</option>
                  {classList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="k-input" style={{ width: 'auto', fontSize: '.72rem' }} title="Dari tanggal" />
                <input type="date" value={to} onChange={e => setTo(e.target.value)} className="k-input" style={{ width: 'auto', fontSize: '.72rem' }} title="Sampai tanggal" />
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                Filter kelas &amp; rentang tanggal berlaku untuk dataset yang punya kolom tanggal/kelas.
                File CSV memakai pemisah koma + BOM UTF-8 sehingga <b>langsung rapi di Excel</b> —
                siap dipakai untuk sinkronisasi Dapodik &amp; LPJ BOP.
              </p>
            </div>

            <div style={card}>
              <h3 style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: 0 }}>1) Pilih jenis data</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 10 }}>
                {datasets.map(d => {
                  const n = d.rows().length;
                  const activeDs = selectedDataset === d.id;
                  return (
                    <button
                      key={d.id} type="button" onClick={() => setSelectedDataset(d.id)}
                      style={{
                        textAlign: 'left', cursor: 'pointer', borderRadius: 16, padding: '10px 12px',
                        border: activeDs ? '2px solid #7B2FBE' : '1px solid #E2E0ED',
                        background: activeDs ? '#EDE9F8' : '#fff',
                      }}
                    >
                      <span style={{ fontSize: '1.05rem' }}>{d.icon}</span>
                      <p style={{ fontWeight: 900, fontSize: '.76rem', color: '#1E1B4B', margin: '4px 0 0' }}>{d.label}</p>
                      <p style={{ fontSize: '.62rem', fontWeight: 800, color: n ? '#059669' : '#DC2626', margin: '2px 0 0' }}>
                        {n} baris siap diekspor
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  2) Pratinjau &amp; unduh — {active.icon} {active.label} ({activeRows.length} baris)
                </h3>
                <button onClick={() => doExport(active)} className="btn-k btn-k-primary btn-k-sm">
                  <Download size={14} /> Unduh CSV
                </button>
                <button onClick={() => datasets.forEach(doExport)} className="btn-k btn-k-ghost btn-k-sm">
                  ⬇️ Unduh Semua
                </button>
              </div>

              {activeRows.length === 0 ? (
                <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: '10px 0 0' }}>
                  Tidak ada data untuk filter ini.
                </p>
              ) : (
                <div style={{ overflowX: 'auto', marginTop: 10 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.68rem' }}>
                    <thead>
                      <tr>
                        {active.headers.map(h => (
                          <th key={h.key} style={{ border: '1px solid #E2E0ED', background: '#F8F7FC', padding: '5px 7px', textAlign: 'left', whiteSpace: 'nowrap' }}>{h.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeRows.slice(0, 8).map((r, i) => (
                        <tr key={i}>
                          {active.headers.map(h => (
                            <td key={h.key} style={{ border: '1px solid #F1F0F9', padding: '5px 7px', whiteSpace: 'nowrap', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {String(r[h.key] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {activeRows.length > 8 && (
                    <p style={{ fontSize: '.64rem', fontWeight: 800, color: '#94A3B8', margin: '6px 0 0' }}>
                      … dan {activeRows.length - 8} baris lainnya di file CSV.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        {/* ═══ TAB: INVENTARIS ═══ */}
        {tab === 'inventaris' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Boxes size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Inventaris Sekolah — {inventory.length} item
                </h2>
                <span style={{ fontSize: '.68rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '3px 10px', borderRadius: 100 }}>
                  total nilai {fmtRupiah(totalInventaris)}
                </span>
                <button onClick={printInventaris} className="btn-k btn-k-ghost btn-k-sm"><Printer size={14} /> Cetak</button>
                <button onClick={() => doExport(datasets.find(d => d.id === 'inventaris'))} className="btn-k btn-k-primary btn-k-sm">
                  <Download size={14} /> CSV
                </button>
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                Kolom <b>total nilai</b> otomatis dihitung pada ekspor CSV — siap dilampirkan ke LPJ BOP
                &amp; inventarisasi aset sekolah.
              </p>
            </div>

            <form onSubmit={submitInv} style={card}>
              <h3 style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: 0 }}>➕ Tambah Item Inventaris</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 8, marginTop: 10 }}>
                <div>
                  <label className="k-label">Nama Barang *</label>
                  <input value={inv.name} onChange={e => setInv({ ...inv, name: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Contoh: Rak buku rendah" required />
                </div>
                <div>
                  <label className="k-label">Kategori</label>
                  <select value={inv.category} onChange={e => setInv({ ...inv, category: e.target.value })} className="k-select" style={{ fontSize: '.78rem' }}>
                    {['Mebel', 'APE', 'Elektronik', 'Outbound', 'Kebun', 'Kebersihan', 'Lainnya'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Jumlah</label>
                  <input type="number" min="0" value={inv.qty} onChange={e => setInv({ ...inv, qty: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} />
                </div>
                <div>
                  <label className="k-label">Satuan</label>
                  <input value={inv.unit} onChange={e => setInv({ ...inv, unit: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} />
                </div>
                <div>
                  <label className="k-label">Kondisi</label>
                  <select value={inv.condition} onChange={e => setInv({ ...inv, condition: e.target.value })} className="k-select" style={{ fontSize: '.78rem' }}>
                    {['Baik', 'Rusak Ringan', 'Rusak Berat'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="k-label">Tahun</label>
                  <input type="number" value={inv.year} onChange={e => setInv({ ...inv, year: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.6fr', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Sumber Perolehan</label>
                  <select value={inv.source} onChange={e => setInv({ ...inv, source: e.target.value })} className="k-select" style={{ fontSize: '.78rem' }}>
                    {['BOP', 'Bantuan', 'Swadaya', 'Hibah'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="k-label">Harga Satuan (Rp)</label>
                  <input type="number" min="0" value={inv.price} onChange={e => setInv({ ...inv, price: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} placeholder="mis. 150000" />
                </div>
                <div>
                  <label className="k-label">Keterangan</label>
                  <input value={inv.note} onChange={e => setInv({ ...inv, note: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Lokasi penyimpanan / catatan" />
                </div>
              </div>
              <button type="submit" className="btn-k btn-k-primary btn-k-sm" style={{ marginTop: 10 }}>
                <PlusCircle size={14} /> Simpan Item
              </button>
            </form>

            <div style={card}>
              <h3 style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0 }}>Daftar Inventaris</h3>
              {inventory.length === 0 ? (
                <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: '8px 0 0' }}>Belum ada data inventaris.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {inventory.map(i => (
                    <div key={i.id} style={{ background: '#F8F7FC', border: '1px solid #EDE9F8', borderRadius: 14, padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '.58rem', fontWeight: 900, color: '#fff', background: '#7B2FBE', padding: '2px 8px', borderRadius: 100 }}>{i.category}</span>
                        <span style={{ fontSize: '.8rem', fontWeight: 900, color: '#1E1B4B', flex: 1 }}>{i.name}</span>
                        <span style={{ fontSize: '.68rem', fontWeight: 800, color: '#64748B' }}>{i.qty} {i.unit}</span>
                        <span style={{
                          fontSize: '.6rem', fontWeight: 900, padding: '2px 8px', borderRadius: 100,
                          background: i.condition === 'Baik' ? '#D1FAE5' : i.condition === 'Rusak Ringan' ? '#FEF3C7' : '#FEE2E2',
                          color: i.condition === 'Baik' ? '#065F46' : i.condition === 'Rusak Ringan' ? '#92400E' : '#991B1B',
                        }}>{i.condition}</span>
                        <span style={{ fontSize: '.68rem', fontWeight: 900, color: '#059669' }}>
                          {fmtRupiah((Number(i.qty) || 0) * (Number(i.price) || 0))}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                        <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#94A3B8' }}>
                          Sumber: {i.source} • Tahun {i.year || '-'}
                        </span>
                        {['Baik', 'Rusak Ringan', 'Rusak Berat'].map(c => (
                          <button
                            key={c} type="button" className="btn-k btn-k-sm"
                            onClick={() => updateInventoryItem(i.id, { condition: c })}
                            style={{
                              fontSize: '.58rem',
                              background: i.condition === c ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#fff',
                              color: i.condition === c ? '#fff' : '#475569',
                            }}
                          >
                            {c}
                          </button>
                        ))}
                        <button
                          onClick={() => deleteInventoryItem(i.id)}
                          className="btn-k btn-k-ghost btn-k-sm" style={{ marginLeft: 'auto', color: '#DC2626' }} title="Hapus item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      {i.note && <p style={{ fontSize: '.66rem', fontWeight: 700, color: '#64748B', margin: '6px 0 0' }}>📌 {i.note}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {/* ═══ TAB: BOP (LPJ) ═══ */}
        {tab === 'bop' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Wallet size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Penggunaan Dana BOP — {bopEntries.length} catatan
                </h2>
                <span style={{ fontSize: '.72rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '3px 12px', borderRadius: 100 }}>
                  total {fmtRupiah(totalBop)}
                </span>
                <button onClick={() => doExport(datasets.find(d => d.id === 'bop'))} className="btn-k btn-k-primary btn-k-sm">
                  <Download size={14} /> CSV (LPJ)
                </button>
              </div>

              {bopByCategory.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <p style={{ fontSize: '.64rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', margin: '0 0 6px' }}>
                    Rekap per kategori
                  </p>
                  {bopByCategory.map(([cat, amt]) => (
                    <div key={cat} style={{ marginBottom: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '.7rem', fontWeight: 800, color: '#334155' }}>{cat}</span>
                        <span style={{ fontSize: '.7rem', fontWeight: 900, color: '#7B2FBE' }}>{fmtRupiah(amt)}</span>
                      </div>
                      <div style={{ height: 6, background: '#F1F0F9', borderRadius: 100, overflow: 'hidden', marginTop: 3 }}>
                        <div style={{ width: Math.round((amt / (totalBop || 1)) * 100) + '%', height: '100%', background: 'linear-gradient(90deg,#EE43A6,#7B2FBE)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={submitBop} style={card}>
              <h3 style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: 0 }}>➕ Catat Penggunaan BOP</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                <div>
                  <label className="k-label">Tanggal</label>
                  <input type="date" value={bop.date} onChange={e => setBop({ ...bop, date: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} />
                </div>
                <div>
                  <label className="k-label">Kategori</label>
                  <select value={bop.category} onChange={e => setBop({ ...bop, category: e.target.value })} className="k-select" style={{ fontSize: '.78rem' }}>
                    {['APE & Loose Parts', 'Konsumsi', 'Kegiatan', 'ATK & Administrasi', 'Kebersihan', 'Perawatan', 'Lainnya'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Uraian *</label>
                  <input value={bop.description} onChange={e => setBop({ ...bop, description: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Contoh: Pembelian bahan loose parts kearifan lokal" required />
                </div>
                <div>
                  <label className="k-label">Jumlah (Rp) *</label>
                  <input type="number" min="0" value={bop.amount} onChange={e => setBop({ ...bop, amount: e.target.value })} className="k-input" style={{ fontSize: '.78rem' }} placeholder="mis. 1500000" required />
                </div>
              </div>
              <button type="submit" className="btn-k btn-k-primary btn-k-sm" style={{ marginTop: 10 }}>
                <PlusCircle size={14} /> Simpan Catatan BOP
              </button>
            </form>

            <div style={card}>
              <h3 style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0 }}>Riwayat Penggunaan BOP</h3>
              {bopEntries.length === 0 ? (
                <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: '8px 0 0' }}>Belum ada catatan BOP.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {bopEntries.map(b => (
                    <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F8F7FC', border: '1px solid #EDE9F8', borderRadius: 14, padding: '10px 12px' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '.58rem', fontWeight: 900, color: '#fff', background: '#7B2FBE', padding: '2px 8px', borderRadius: 100 }}>{b.category}</span>
                          <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#64748B' }}>{b.date} • {b.month}</span>
                        </div>
                        <p style={{ fontSize: '.76rem', fontWeight: 800, color: '#1E1B4B', margin: '5px 0 0' }}>{b.description}</p>
                      </div>
                      <span style={{ fontSize: '.78rem', fontWeight: 900, color: '#059669', flexShrink: 0 }}>{fmtRupiah(b.amount)}</span>
                      <button onClick={() => deleteBopEntry(b.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626', flexShrink: 0 }} title="Hapus">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

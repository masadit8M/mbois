import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen, PlusCircle, Trash2, Printer, Layers, Target, Sparkles, Save, Pencil, CheckCircle2
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 1: PERENCANAAN PEMBELAJARAN (guru)
//  a) Bank Data CP / TP / ATP (Kurikulum Merdeka PAUD, Fase Fondasi)
//  b) Smart RPPH / Modul Ajar Builder (harian & mingguan: draft → final)
//  c) Tagging P5 + Kearifan Lokal Malang/Jawa Timur
// ═══════════════════════════════════════════════════════════════════════════

const AGE_GROUPS = ['KB', 'TK-A', 'TK-B'];

function printWindow(title, bodyHtml) {
  const w = window.open('', '_blank', 'width=840,height=1000');
  if (!w) return false;
  w.document.write('<html><head><title>' + title + '</title><style>' +
    'body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1E1B4B}' +
    'h1{font-size:18px;margin:0 0 2px}h2{font-size:13px;margin:16px 0 4px;color:#7B2FBE}' +
    '.muted{color:#64748B;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}' +
    'td,th{border:1px solid #E2E0ED;padding:6px 8px;text-align:left;vertical-align:top}' +
    'ul{margin:4px 0 0 18px;padding:0}li{font-size:12px;margin:2px 0}' +
    '</style></head><body>' + bodyHtml + '</body></html>');
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 400);
  return true;
}

export default function TeacherPlanning() {
  const {
    currentUser, classList, myClasses, cpElements, p5Themes, p5Dimensi, rpphPlans,
    addCpElement, deleteCpElement, addTp, deleteTp,
    addP5Theme, deleteP5Theme, addRpphPlan, updateRpphPlan, deleteRpphPlan, showToast
  } = useApp();

  const [tab, setTab] = useState('cp');
  const uid = currentUser?.userId || currentUser?.id;

  // ── Bank CP/TP ──
  const [showCpForm, setShowCpForm] = useState(false);
  const [newCp, setNewCp] = useState({ code: '', element: '', cp: '', color: '#7B2FBE' });
  const [tpDraft, setTpDraft] = useState({});
  const [ageFilter, setAgeFilter] = useState('Semua');
  const [semFilter, setSemFilter] = useState('Semua');

  // ── RPPH / Modul Ajar ──
  const [editId, setEditId] = useState(null);
  const [type, setType] = useState('harian');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weekStart, setWeekStart] = useState('');
  const [classId, setClassId] = useState(myClasses[0]?.id || classList[0]?.id || '');
  const [theme, setTheme] = useState('');
  const [subTheme, setSubTheme] = useState('');
  const [cpIds, setCpIds] = useState([]);
  const [tpIds, setTpIds] = useState([]);
  const [p5ThemeIds, setP5ThemeIds] = useState([]);
  const [p5Dims, setP5Dims] = useState([]);
  const [opening, setOpening] = useState('');
  const [core, setCore] = useState('');
  const [closing, setClosing] = useState('');
  const [mediaNote, setMediaNote] = useState('');
  const [assessmentPlan, setAssessmentPlan] = useState('');
  const [status, setStatus] = useState('draft');
  const [listFilter, setListFilter] = useState('mine');

  // ── P5 ──
  const [showP5Form, setShowP5Form] = useState(false);
  const [p5Draft, setP5Draft] = useState({ title: '', locus: '', description: '', dimensi: [], color: '#EE43A6' });

  const card = { background: '#fff', borderRadius: 20, padding: '14px 16px', boxShadow: '0 2px 10px rgba(30,27,75,.06)' };

  // ─── Helper ───
  const tpFiltered = (cp) => (cp.tps || []).filter(x =>
    (ageFilter === 'Semua' || x.ageGroup === ageFilter) &&
    (semFilter === 'Semua' || String(x.semester) === String(semFilter)));
  const tpTextOf = (tpId) => {
    for (const c of cpElements) {
      const t = (c.tps || []).find(x => x.id === tpId);
      if (t) return t.text;
    }
    return tpId;
  };
  const cpCodeOfTp = (tpId) => {
    for (const c of cpElements) if ((c.tps || []).some(t => t.id === tpId)) return c.code || 'CP';
    return 'CP';
  };
  const p5TitleOf = (id) => p5Themes.find(t => t.id === id)?.title || id;
  const classNameOf = (id) => classList.find(c => c.id === id)?.name || '—';
  const toggleIn = (list, setList, id) => setList(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  const myPlans = listFilter === 'mine'
    ? rpphPlans.filter(p => p.teacherId === uid || p.teacherId === currentUser?.id)
    : rpphPlans.filter(p => listFilter === 'all' || !p.classId || p.classId === classId);
  const countRpphByP5 = (themeId) => rpphPlans.filter(p => (p.p5ThemeIds || []).includes(themeId)).length;

  // ═══ Handler: Bank CP/TP ═══
  const submitCp = (e) => {
    e.preventDefault();
    if (!newCp.element.trim()) return;
    addCpElement(newCp);
    setNewCp({ code: '', element: '', cp: '', color: '#7B2FBE' });
    setShowCpForm(false);
  };

  const submitTp = (cpId) => {
    const d = tpDraft[cpId] || {};
    if (!String(d.text || '').trim()) {
      showToast('Tulis rumusan TP terlebih dahulu.', 'error');
      return;
    }
    addTp(cpId, { text: d.text, ageGroup: d.ageGroup || 'TK-A', semester: d.semester || 1 });
    setTpDraft({ ...tpDraft, [cpId]: { text: '', ageGroup: d.ageGroup || 'TK-A', semester: d.semester || 1 } });
  };

  const printAtp = () => {
    const rows = cpElements.map(c =>
      '<tr><td><b>' + (c.code || '') + '</b><br>' + c.element + '</td><td><ul>' +
      (c.tps || []).map(t => '<li>[' + t.ageGroup + ' • Smt ' + t.semester + '] ' + t.text + '</li>').join('') +
      '</ul></td></tr>').join('');
    const ok = printWindow('ATP — Alur Tujuan Pembelajaran',
      '<h1>ATP — Alur Tujuan Pembelajaran</h1>' +
      '<p class="muted">' + (currentUser?.name || 'Guru') + ' • Kurikulum Merdeka PAUD (Fase Fondasi) • ' +
      new Date().toLocaleDateString('id-ID') + '</p>' +
      '<table><tr><th style="width:30%">Elemen CP</th><th>Alur Tujuan Pembelajaran (TP)</th></tr>' + rows + '</table>');
    if (!ok) showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error');
  };

  // ═══ Handler: RPPH / Modul Ajar ═══
  const resetRpph = () => {
    setEditId(null); setType('harian'); setDate(new Date().toISOString().split('T')[0]);
    setWeekStart(''); setTheme(''); setSubTheme(''); setCpIds([]); setTpIds([]);
    setP5ThemeIds([]); setP5Dims([]); setOpening(''); setCore(''); setClosing('');
    setMediaNote(''); setAssessmentPlan(''); setStatus('draft');
  };

  const submitRpph = (e) => {
    e.preventDefault();
    if (!theme.trim()) { showToast('Tema pembelajaran wajib diisi.', 'error'); return; }
    const payload = {
      type,
      date: type === 'harian' ? date : null,
      weekStart: type === 'mingguan' ? weekStart : null,
      classId: classId || null, theme, subTheme, cpIds, tpIds,
      p5ThemeIds, p5Dimensi: p5Dims,
      opening, core, closing, media: mediaNote, assessmentPlan, status
    };
    if (editId) updateRpphPlan(editId, payload);
    else addRpphPlan(payload);
    resetRpph();
  };

  const startEdit = (p) => {
    setTab('rpph'); setEditId(p.id); setType(p.type || 'harian');
    setDate(p.date || new Date().toISOString().split('T')[0]);
    setWeekStart(p.weekStart || ''); setClassId(p.classId || '');
    setTheme(p.theme || ''); setSubTheme(p.subTheme || '');
    setCpIds(p.cpIds || []); setTpIds(p.tpIds || []);
    setP5ThemeIds(p.p5ThemeIds || []); setP5Dims(p.p5Dimensi || []);
    setOpening(p.opening || ''); setCore(p.core || ''); setClosing(p.closing || '');
    setMediaNote(p.media || ''); setAssessmentPlan(p.assessmentPlan || ''); setStatus(p.status || 'draft');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const printRpph = (p) => {
    const nl = (s) => String(s || '-').replace(/\n/g, '<br>');
    const ok = printWindow('RPPH ' + (p.theme || ''),
      '<h1>' + (p.type === 'mingguan'
        ? 'Rencana Pelaksanaan Pembelajaran Mingguan (RPPM)'
        : 'Rencana Pelaksanaan Pembelajaran Harian (RPPH)') + '</h1>' +
      '<p class="muted">' + classNameOf(p.classId) + ' • ' +
      (p.type === 'mingguan' ? 'Minggu: ' + (p.weekStart || '-') : 'Tanggal: ' + (p.date || '-')) +
      ' • Status: ' + String(p.status || 'draft').toUpperCase() + '</p>' +
      '<h2>Tema / Sub-tema</h2><p>' + (p.theme || '-') + ' — ' + (p.subTheme || '-') + '</p>' +
      '<h2>Elemen CP &amp; Tujuan Pembelajaran</h2><ul>' +
      ((p.tpIds || []).map(id => '<li><b>[' + cpCodeOfTp(id) + ']</b> ' + tpTextOf(id) + '</li>').join('') || '<li>-</li>') +
      '</ul>' +
      '<h2>P5 &amp; Kearifan Lokal</h2><ul>' +
      ((p.p5ThemeIds || []).map(id => '<li>' + p5TitleOf(id) + '</li>').join('') || '<li>-</li>') + '</ul>' +
      '<p class="muted">Dimensi: ' + ((p.p5Dimensi || []).join('; ') || '-') + '</p>' +
      '<h2>Langkah Kegiatan</h2><table>' +
      '<tr><th style="width:22%">Pembuka</th><td>' + nl(p.opening) + '</td></tr>' +
      '<tr><th>Inti</th><td>' + nl(p.core) + '</td></tr>' +
      '<tr><th>Penutup</th><td>' + nl(p.closing) + '</td></tr></table>' +
      '<h2>Media / Sumber Belajar</h2><p>' + nl(p.media) + '</p>' +
      '<h2>Rencana Asesmen</h2><p>' + nl(p.assessmentPlan) + '</p>' +
      '<p class="muted" style="margin-top:24px">Guru: ' + (currentUser?.name || '-') +
      ' • Dicetak ' + new Date().toLocaleString('id-ID') + '</p>');
    if (!ok) showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error');
  };

  // ═══ Handler: P5 Kearifan Lokal ═══
  const submitP5 = (e) => {
    e.preventDefault();
    if (!p5Draft.title.trim()) { showToast('Judul tema P5 wajib diisi.', 'error'); return; }
    addP5Theme(p5Draft);
    setP5Draft({ title: '', locus: '', description: '', dimensi: [], color: '#EE43A6' });
    setShowP5Form(false);
  };


  return (
    <div className="space-y-4">
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Modul Perencanaan
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: 4 }}>
          🗂️ Perencanaan Pembelajaran
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: 4 }}>
          Bank CP/TP/ATP Kurikulum Merdeka • RPPH &amp; Modul Ajar • Tagging P5 Kearifan Lokal Malang
        </p>
      </div>

      <div className="section-body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'cp', label: 'Bank CP / TP', icon: <Layers size={14} /> },
            { id: 'rpph', label: 'RPPH / Modul Ajar', icon: <BookOpen size={14} /> },
            { id: 'p5', label: 'P5 & Kearifan Lokal', icon: <Sparkles size={14} /> },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="btn-k btn-k-sm"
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

        {/* ═══ Tab 1: BANK CP / TP / ATP ═══ */}
        {tab === 'cp' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Target size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Bank Data CP &amp; TP — {cpElements.length} elemen
                </h2>
                <select value={ageFilter} onChange={e => setAgeFilter(e.target.value)} className="k-select" style={{ width: 'auto', fontSize: '.72rem' }}>
                  {['Semua', ...AGE_GROUPS].map(g => <option key={g} value={g}>{g === 'Semua' ? 'Semua usia' : g}</option>)}
                </select>
                <select value={semFilter} onChange={e => setSemFilter(e.target.value)} className="k-select" style={{ width: 'auto', fontSize: '.72rem' }}>
                  <option value="Semua">Semua semester</option>
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                </select>
                <button onClick={printAtp} className="btn-k btn-k-ghost btn-k-sm"><Printer size={14} /> Cetak ATP</button>
                <button onClick={() => setShowCpForm(v => !v)} className="btn-k btn-k-primary btn-k-sm">
                  <PlusCircle size={14} /> Elemen CP
                </button>
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                <b>CP</b> = Capaian Pembelajaran (Kemdikbudristek) • <b>TP</b> = Tujuan Pembelajaran pilihan guru →
                otomatis tersusun menjadi <b>ATP</b> (Alur Tujuan Pembelajaran) per semester.
              </p>
            </div>

            {showCpForm && (
              <form onSubmit={submitCp} style={card}>
                <div style={{ display: 'grid', gridTemplateColumns: '92px 1fr', gap: 8 }}>
                  <input className="k-input" style={{ fontSize: '.78rem' }} placeholder="Kode" value={newCp.code} onChange={e => setNewCp({ ...newCp, code: e.target.value })} />
                  <input className="k-input" style={{ fontSize: '.78rem' }} placeholder="Nama elemen CP *" value={newCp.element} onChange={e => setNewCp({ ...newCp, element: e.target.value })} required />
                </div>
                <textarea className="k-input" style={{ fontSize: '.78rem', resize: 'none', marginTop: 8 }} rows={3} placeholder="Teks Capaian Pembelajaran (CP)..." value={newCp.cp} onChange={e => setNewCp({ ...newCp, cp: e.target.value })} />
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                  <input type="color" value={newCp.color} onChange={e => setNewCp({ ...newCp, color: e.target.value })} style={{ width: 44, height: 34, border: 'none', background: 'none' }} />
                  <button type="submit" className="btn-k btn-k-primary btn-k-sm"><Save size={14} /> Simpan Elemen</button>
                </div>
              </form>
            )}

            {cpElements.map(c => (
              <div key={c.id} style={card}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ background: c.color, color: '#fff', fontSize: '.6rem', fontWeight: 900, padding: '3px 9px', borderRadius: 100, flexShrink: 0 }}>
                    {c.code || 'CP'}
                  </span>
                  <h3 style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0, flex: 1 }}>{c.element}</h3>
                  <button onClick={() => deleteCpElement(c.id)} title="Hapus elemen CP" className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626' }}>
                    <Trash2 size={13} />
                  </button>
                </div>

                {c.cp && (
                  <p style={{ fontSize: '.74rem', fontWeight: 600, color: '#475569', margin: '8px 0 0', lineHeight: 1.5, background: '#F8F7FC', padding: '10px 12px', borderRadius: 14 }}>
                    {c.cp}
                  </p>
                )}

                <p style={{ fontSize: '.64rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', margin: '12px 0 6px' }}>
                  Tujuan Pembelajaran ({(c.tps || []).length})
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {tpFiltered(c).map(t => (
                    <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: '#F8F7FC', borderRadius: 12, padding: '8px 10px' }}>
                      <span style={{ fontSize: '.56rem', fontWeight: 900, color: '#7B2FBE', background: '#EDE9F8', padding: '2px 7px', borderRadius: 100, flexShrink: 0 }}>
                        {t.ageGroup} • S{t.semester}
                      </span>
                      <span style={{ fontSize: '.75rem', fontWeight: 600, color: '#334155', flex: 1, lineHeight: 1.45 }}>{t.text}</span>
                      <button onClick={() => deleteTp(c.id, t.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626', padding: 2 }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {tpFiltered(c).length === 0 && (
                    <p style={{ fontSize: '.72rem', color: '#94A3B8', fontWeight: 700, margin: 0 }}>
                      Belum ada TP untuk filter ini — tambahkan di bawah.
                    </p>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 74px 66px 40px', gap: 6, marginTop: 10 }}>
                  <input
                    className="k-input" style={{ fontSize: '.74rem' }} placeholder="Rumusan TP baru..."
                    value={tpDraft[c.id]?.text || ''}
                    onChange={e => setTpDraft({ ...tpDraft, [c.id]: { ...(tpDraft[c.id] || {}), text: e.target.value } })}
                  />
                  <select
                    className="k-select" style={{ fontSize: '.72rem' }}
                    value={tpDraft[c.id]?.ageGroup || 'TK-A'}
                    onChange={e => setTpDraft({ ...tpDraft, [c.id]: { ...(tpDraft[c.id] || {}), ageGroup: e.target.value } })}
                  >
                    {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                  <select
                    className="k-select" style={{ fontSize: '.72rem' }}
                    value={tpDraft[c.id]?.semester || 1}
                    onChange={e => setTpDraft({ ...tpDraft, [c.id]: { ...(tpDraft[c.id] || {}), semester: Number(e.target.value) } })}
                  >
                    <option value={1}>S1</option>
                    <option value={2}>S2</option>
                  </select>
                  <button onClick={() => submitTp(c.id)} className="btn-k btn-k-primary btn-k-sm" style={{ padding: '6px 8px' }} title="Tambah TP">
                    <PlusCircle size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {/* ═══ Tab 2: RPPH / MODUL AJAR ═══ */}
        {tab === 'rpph' && (
          <div className="space-y-3">
            <form onSubmit={submitRpph} style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <BookOpen size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  {editId ? '✏️ Edit RPPH / Modul Ajar' : 'Smart RPPH / Modul Ajar Builder'}
                </h2>
                {editId && (
                  <button type="button" onClick={resetRpph} className="btn-k btn-k-ghost btn-k-sm">Batal Edit</button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                {[{ id: 'harian', label: '📅 Harian (RPPH)' }, { id: 'mingguan', label: '🗓️ Mingguan (RPPM)' }].map(t => (
                  <button
                    key={t.id} type="button" onClick={() => setType(t.id)} className="btn-k btn-k-sm"
                    style={{
                      background: type === t.id ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#F8F7FC',
                      color: type === t.id ? '#fff' : '#475569',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {type === 'harian' ? (
                  <div>
                    <label className="k-label">Tanggal</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
                  </div>
                ) : (
                  <div>
                    <label className="k-label">Awal Minggu</label>
                    <input type="date" value={weekStart} onChange={e => setWeekStart(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
                  </div>
                )}
                <div>
                  <label className="k-label">Kelas</label>
                  <select value={classId} onChange={e => setClassId(e.target.value)} className="k-select" style={{ fontSize: '.78rem' }}>
                    <option value="">— Semua kelas —</option>
                    {classList.map(c => <option key={c.id} value={c.id}>{c.name} — {c.level}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Tema *</label>
                  <input value={theme} onChange={e => setTheme(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Contoh: Aku Sayang Bumi" required />
                </div>
                <div>
                  <label className="k-label">Sub-tema</label>
                  <input value={subTheme} onChange={e => setSubTheme(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Contoh: Sampah & Daur Ulang" />
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <label className="k-label">1) Pilih Elemen CP (klik untuk memilih)</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {cpElements.map(c => {
                    const active = cpIds.includes(c.id);
                    return (
                      <button
                        key={c.id} type="button" onClick={() => toggleIn(cpIds, setCpIds, c.id)}
                        className="btn-k btn-k-sm"
                        style={{
                          background: active ? c.color : '#fff',
                          color: active ? '#fff' : '#475569',
                          border: '1px solid ' + c.color,
                        }}
                      >
                        {active ? '✓ ' : ''}{c.code || c.element}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <label className="k-label">2) Pilih TP untuk RPPH ini — {tpIds.length} dipilih</label>
                {cpIds.length === 0 ? (
                  <p style={{ fontSize: '.72rem', color: '#94A3B8', fontWeight: 700, margin: 0 }}>
                    Pilih elemen CP terlebih dahulu di atas.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                    {cpElements.filter(c => cpIds.includes(c.id)).map(c => (
                      <div key={c.id}>
                        <p style={{ fontSize: '.62rem', fontWeight: 900, color: c.color, margin: '6px 0 4px', textTransform: 'uppercase' }}>
                          {c.code || c.element}
                        </p>
                        {(c.tps || []).map(t => {
                          const active = tpIds.includes(t.id);
                          return (
                            <label key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: active ? '#EDE9F8' : '#F8F7FC', borderRadius: 12, padding: '7px 10px', marginBottom: 4, cursor: 'pointer' }}>
                              <input type="checkbox" checked={active} onChange={() => toggleIn(tpIds, setTpIds, t.id)} className="w-4 h-4 accent-purple-600" style={{ marginTop: 2 }} />
                              <span style={{ fontSize: '.6rem', fontWeight: 900, color: '#7B2FBE', background: '#fff', padding: '1px 6px', borderRadius: 100, flexShrink: 0 }}>
                                {t.ageGroup}
                              </span>
                              <span style={{ fontSize: '.74rem', fontWeight: 600, color: '#334155', flex: 1, lineHeight: 1.4 }}>{t.text}</span>
                            </label>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ marginTop: 12 }}>
                <label className="k-label">3) Tag Projek P5 / Kearifan Lokal (Malang–Jawa Timur)</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {p5Themes.map(t => {
                    const active = p5ThemeIds.includes(t.id);
                    return (
                      <button
                        key={t.id} type="button" onClick={() => toggleIn(p5ThemeIds, setP5ThemeIds, t.id)} className="btn-k btn-k-sm"
                        style={{ background: active ? t.color : '#fff', color: active ? '#fff' : '#475569', border: '1px solid ' + t.color }}
                      >
                        {active ? '✓ ' : ''}{t.title}
                      </button>
                    );
                  })}
                </div>
                {p5ThemeIds.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <label className="k-label">Dimensi Profil Pelajar Pancasila</label>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {p5Dimensi.map(d => {
                        const active = p5Dims.includes(d);
                        return (
                          <button
                            key={d} type="button" onClick={() => toggleIn(p5Dims, setP5Dims, d)} className="btn-k btn-k-sm"
                            style={{ background: active ? '#7B2FBE' : '#F8F7FC', color: active ? '#fff' : '#475569', fontSize: '.62rem' }}
                          >
                            {active ? '✓ ' : ''}{d}
                          </button>
                        );
                      })}
                    </div>
                    <p style={{ fontSize: '.62rem', fontWeight: 700, color: '#94A3B8', margin: '4px 0 0' }}>
                      Saran dimensi dari tema terpilih:{' '}
                      {[...new Set(p5Themes.filter(t => p5ThemeIds.includes(t.id)).flatMap(t => t.dimensi || []))].join(' • ') || '-'}
                    </p>
                  </div>
                )}
              </div>

              <div style={{ marginTop: 12 }}>
                <label className="k-label">4) Langkah Kegiatan</label>
                <textarea rows={2} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Pembuka: salam, doa, apersepsi, lagu pembuka..." value={opening} onChange={e => setOpening(e.target.value)} />
                <textarea rows={3} className="k-input" style={{ fontSize: '.78rem', resize: 'none', marginTop: 6 }} placeholder="Inti: kegiatan main, eksplorasi, pemahaman bermakna, refleksi anak..." value={core} onChange={e => setCore(e.target.value)} />
                <textarea rows={2} className="k-input" style={{ fontSize: '.78rem', resize: 'none', marginTop: 6 }} placeholder="Penutup: recalling, apresiasi, doa, pesan untuk orang tua..." value={closing} onChange={e => setClosing(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Media / Sumber Belajar</label>
                  <textarea rows={2} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Loose parts, pewarna alami, buku cerita..." value={mediaNote} onChange={e => setMediaNote(e.target.value)} />
                </div>
                <div>
                  <label className="k-label">Rencana Asesmen</label>
                  <textarea rows={2} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Ceklis, anekdot, hasil karya, foto berseri..." value={assessmentPlan} onChange={e => setAssessmentPlan(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                {[{ id: 'draft', label: '📝 Simpan Draft' }, { id: 'final', label: '✅ Tandai FINAL' }].map(s => (
                  <button
                    key={s.id} type="submit" onClick={() => setStatus(s.id)} className="btn-k btn-k-sm"
                    style={{
                      background: status === s.id ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#F8F7FC',
                      color: status === s.id ? '#fff' : '#475569',
                    }}
                  >
                    {editId ? 'Perbarui — ' + s.label : s.label}
                  </button>
                ))}
                <span style={{ fontSize: '.64rem', fontWeight: 700, color: '#94A3B8' }}>
                  Status FINAL = siap disupervisi Kepala Sekolah (masuk KPI kelengkapan administrasi).
                </span>
              </div>
            </form>

            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <h2 style={{ fontWeight: 900, fontSize: '.9rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Daftar RPPH / Modul Ajar ({myPlans.length})
                </h2>
                <select value={listFilter} onChange={e => setListFilter(e.target.value)} className="k-select" style={{ width: 'auto', fontSize: '.72rem' }}>
                  <option value="mine">RPPH saya</option>
                  <option value="class">Kelas terpilih</option>
                  <option value="all">Semua (cabang)</option>
                </select>
              </div>

              {myPlans.length === 0 ? (
                <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                  Belum ada RPPH tersimpan. Susun lewat form di atas.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {myPlans.map(p => (
                    <div key={p.id} style={{ background: '#F8F7FC', border: '1px solid #EDE9F8', borderRadius: 16, padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '.58rem', fontWeight: 900, textTransform: 'uppercase', color: '#fff', background: p.type === 'mingguan' ? '#0ea5e9' : '#7B2FBE', padding: '3px 9px', borderRadius: 100 }}>
                          {p.type === 'mingguan' ? 'RPPM Mingguan' : 'RPPH Harian'}
                        </span>
                        <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#64748B' }}>{classNameOf(p.classId)}</span>
                        <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#64748B' }}>
                          {p.type === 'mingguan' ? (p.weekStart || '-') : (p.date || '-')}
                        </span>
                        <span style={{
                          fontSize: '.58rem', fontWeight: 900, padding: '2px 8px', borderRadius: 100,
                          background: p.status === 'final' ? '#D1FAE5' : '#FEF3C7',
                          color: p.status === 'final' ? '#065F46' : '#92400E',
                        }}>
                          {p.status === 'final' ? 'FINAL' : 'DRAFT'}
                        </span>
                      </div>

                      <p style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: '6px 0 0' }}>
                        {p.theme}{p.subTheme ? ' — ' + p.subTheme : ''}
                      </p>
                      <p style={{ fontSize: '.7rem', fontWeight: 700, color: '#7B2FBE', margin: '4px 0 0' }}>
                        {(p.tpIds || []).length} TP • {(p.p5ThemeIds || []).length} tema P5
                        {(p.p5ThemeIds || []).length > 0 ? ' (' + (p.p5ThemeIds || []).map(p5TitleOf).join(', ') + ')' : ''}
                      </p>

                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        <button onClick={() => printRpph(p)} className="btn-k btn-k-ghost btn-k-sm"><Printer size={13} /> Cetak</button>
                        <button onClick={() => startEdit(p)} className="btn-k btn-k-ghost btn-k-sm"><Pencil size={13} /> Edit</button>
                        {p.status !== 'final' && (
                          <button onClick={() => updateRpphPlan(p.id, { status: 'final' })} className="btn-k btn-k-primary btn-k-sm">
                            <CheckCircle2 size={13} /> Tandai FINAL
                          </button>
                        )}
                        <button onClick={() => deleteRpphPlan(p.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626' }} title="Hapus RPPH">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {/* ═══ Tab 3: P5 & KEARIFAN LOKAL ═══ */}
        {tab === 'p5' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Sparkles size={18} color="#EE43A6" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Tema P5 &amp; Kearifan Lokal ({p5Themes.length})
                </h2>
                <button onClick={() => setShowP5Form(v => !v)} className="btn-k btn-k-primary btn-k-sm">
                  <PlusCircle size={14} /> Tema P5
                </button>
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                <b>P5</b> = Projek Penguatan Profil Pelajar Pancasila. Tema berbasis kearifan lokal
                Malang/Jawa Timur membuat <b>KOSP sekolah punya karakteristik daerah</b> saat dinilai Pengawas Dinas Pendidikan.
              </p>
            </div>

            {showP5Form && (
              <form onSubmit={submitP5} style={card}>
                <input
                  className="k-input" style={{ fontSize: '.78rem' }} placeholder="Judul tema P5 *"
                  value={p5Draft.title} onChange={e => setP5Draft({ ...p5Draft, title: e.target.value })} required
                />
                <input
                  className="k-input" style={{ fontSize: '.78rem', marginTop: 8 }} placeholder="Lokasi / konteks (mis. Kampung Warna Jodipan)"
                  value={p5Draft.locus} onChange={e => setP5Draft({ ...p5Draft, locus: e.target.value })}
                />
                <textarea
                  rows={2} className="k-input" style={{ fontSize: '.78rem', resize: 'none', marginTop: 8 }}
                  placeholder="Deskripsi kegiatan projek..." value={p5Draft.description}
                  onChange={e => setP5Draft({ ...p5Draft, description: e.target.value })}
                />
                <div style={{ marginTop: 8 }}>
                  <label className="k-label">Dimensi Profil Pelajar Pancasila</label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {p5Dimensi.map(d => {
                      const active = p5Draft.dimensi.includes(d);
                      return (
                        <button
                          key={d} type="button" className="btn-k btn-k-sm"
                          onClick={() => setP5Draft({
                            ...p5Draft,
                            dimensi: active ? p5Draft.dimensi.filter(x => x !== d) : [...p5Draft.dimensi, d],
                          })}
                          style={{ background: active ? '#7B2FBE' : '#F8F7FC', color: active ? '#fff' : '#475569', fontSize: '.62rem' }}
                        >
                          {active ? '✓ ' : ''}{d}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                  <input type="color" value={p5Draft.color} onChange={e => setP5Draft({ ...p5Draft, color: e.target.value })} style={{ width: 44, height: 34, border: 'none', background: 'none' }} />
                  <button type="submit" className="btn-k btn-k-primary btn-k-sm"><Save size={14} /> Simpan Tema</button>
                </div>
              </form>
            )}

            {p5Themes.map(t => (
              <div key={t.id} style={card}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: t.color, marginTop: 5, flexShrink: 0 }} />
                  <h3 style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0, flex: 1 }}>{t.title}</h3>
                  <span style={{ fontSize: '.58rem', fontWeight: 900, color: '#7B2FBE', background: '#EDE9F8', padding: '3px 9px', borderRadius: 100, flexShrink: 0 }}>
                    {countRpphByP5(t.id)} RPPH
                  </span>
                  <button onClick={() => deleteP5Theme(t.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626' }} title="Hapus tema P5">
                    <Trash2 size={13} />
                  </button>
                </div>
                {t.locus && (
                  <p style={{ fontSize: '.72rem', fontWeight: 800, color: '#EE43A6', margin: '6px 0 0' }}>📍 {t.locus}</p>
                )}
                {t.description && (
                  <p style={{ fontSize: '.74rem', fontWeight: 600, color: '#475569', margin: '6px 0 0', lineHeight: 1.5, background: '#F8F7FC', padding: '10px 12px', borderRadius: 14 }}>
                    {t.description}
                  </p>
                )}
                {(t.dimensi || []).length > 0 && (
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                    {(t.dimensi || []).map(d => (
                      <span key={d} style={{ fontSize: '.56rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '3px 8px', borderRadius: 100 }}>
                        {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

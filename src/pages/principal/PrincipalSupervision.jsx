import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BarChart3, Target, ClipboardCheck, UserCheck, PlusCircle, Trash2, Printer, BellRing, CheckCircle2
} from 'lucide-react';
import { PKG_SCALE } from '../../data/mockData';
import { hoursOf } from '../../utils/exportUtils';

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 3 (sisi Kepala Sekolah)
//  (a) KPI Dashboard kelengkapan administrasi tiap guru (RPPH, asesmen, jurnal)
//  (b) Supervisi & PKG digital — rubrik observasi kelas skor 1–4 (ala BAN-PAUD)
//  (c) Rubrik dapat diedit + rekap skor per guru
//  (d) Kehadiran & jam kerja guru — pendukung tunjangan & pelaporan Diknas
// ═══════════════════════════════════════════════════════════════════════════

const todayStr = () => new Date().toISOString().split('T')[0];
const monthNow = () => new Date().toISOString().slice(0, 7);
function weekStartStr() {
  const d = new Date();
  const day = (d.getDay() + 6) % 7; // Senin = 0
  d.setDate(d.getDate() - day);
  return d.toISOString().split('T')[0];
}

export default function PrincipalSupervision() {
  const {
    teachers, classList, rpphPlans, assessments, teachingJournals,
    teacherAttendances, markTeacherAttendance, supervisions, addSupervision, deleteSupervision,
    pkgRubric, addRubricItem, deleteRubricItem, addPrincipalTask, showToast, currentUser
  } = useApp();

  const [tab, setTab] = useState('kpi');
  const today = todayStr();
  const weekStart = weekStartStr();
  const month = monthNow();

  const [supTeacherId, setSupTeacherId] = useState('');
  const [supClassId, setSupClassId] = useState('');
  const [supDate, setSupDate] = useState(today);
  const [supType, setSupType] = useState('observasi');
  const [scores, setScores] = useState({});
  const [supNotes, setSupNotes] = useState('');

  const [rbCategory, setRbCategory] = useState('Pedagogik');
  const [rbIndicator, setRbIndicator] = useState('');
  const [attMonth, setAttMonth] = useState(month);

  const card = { background: '#fff', borderRadius: 20, padding: '14px 16px', boxShadow: '0 2px 10px rgba(30,27,75,.06)' };

  // ── KPI per guru ──
  const kpiOf = (t) => {
    const tid = t.id;
    const rpphWeek = rpphPlans.filter(p => p.teacherId === tid && String(p.date || p.weekStart || '') >= weekStart);
    const rpphFinal = rpphWeek.filter(p => p.status === 'final');
    const assessToday = assessments.filter(a => a.teacherId === tid && a.date === today);
    const assessWeek = assessments.filter(a => a.teacherId === tid && String(a.date || '') >= weekStart);
    const journalWeek = teachingJournals.filter(j => j.teacherId === tid && String(j.date || '') >= weekStart);
    const attToday = teacherAttendances.find(a => a.teacherId === tid && a.date === today);
    const sups = supervisions.filter(s => s.teacherId === tid);
    const lastSup = sups[0];
    const avg = lastSup?.rubric?.length
      ? Math.round((lastSup.rubric.reduce((sum, r) => sum + (Number(r.score) || 0), 0) / lastSup.rubric.length) * 100) / 100
      : null;
    const checks = [
      { key: 'RPPH minggu ini', ok: rpphWeek.length > 0, detail: rpphWeek.length ? `${rpphWeek.length} RPPH (${rpphFinal.length} final)` : 'belum ada' },
      { key: 'Asesmen minggu ini', ok: assessWeek.length >= 5, detail: `${assessWeek.length} bukti (hari ini ${assessToday.length})` },
      { key: 'Jurnal mengajar', ok: journalWeek.length > 0, detail: journalWeek.length ? `${journalWeek.length} sesi` : 'belum ada' },
      { key: 'Presensi harian', ok: !!attToday, detail: attToday ? (attToday.checkIn ? `masuk ${attToday.checkIn}` : attToday.status) : 'belum presensi' },
      { key: 'Supervisi / PKG', ok: !!lastSup, detail: lastSup ? `${lastSup.date} • rata-rata ${avg}` : 'belum pernah' },
    ];
    const okCount = checks.filter(c => c.ok).length;
    return {
      teacher: t, checks, score: Math.round((okCount / checks.length) * 100),
      missing: checks.filter(c => !c.ok), lastSup, avg,
      rpphWeek: rpphWeek.length, assessWeek: assessWeek.length, journalWeek: journalWeek.length,
    };
  };

  const kpiList = teachers.map(t => kpiOf(t));
  const branchAvg = kpiList.length ? Math.round(kpiList.reduce((s, k) => s + k.score, 0) / kpiList.length) : 0;

  // Kirim tugas pengingat ke guru (masuk pipeline tugas Kepala Sekolah yang sudah ada)
  const remind = (k) => {
    const due = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    addPrincipalTask({
      teacherId: k.teacher.id,
      title: `Lengkapi administrasi: ${k.missing.map(m => m.key).join(', ')}`,
      category: 'Administrasi',
      description: `Mohon melengkapi: ${k.missing.map(m => `${m.key} (${m.detail})`).join('; ')}. Terima kasih.`,
      dueDate: due,
      status: 'belum',
    });
  };

  // ── Supervisi / PKG ──
  const avgOf = (s) => s?.rubric?.length
    ? Math.round((s.rubric.reduce((sum, r) => sum + (Number(r.score) || 0), 0) / s.rubric.length) * 100) / 100
    : 0;

  const submitSupervision = (e) => {
    e.preventDefault();
    if (!supTeacherId) { showToast('Pilih guru yang disupervisi.', 'error'); return; }
    const rubric = pkgRubric.map(r => ({
      rubricId: r.id, category: r.category, indicator: r.indicator, score: Number(scores[r.id]) || 0,
    }));
    const filled = rubric.filter(r => r.score > 0);
    if (!filled.length) { showToast('Isi minimal 1 skor indikator.', 'error'); return; }
    addSupervision({
      teacherId: supTeacherId, classId: supClassId || null, date: supDate,
      type: supType, rubric: filled, notes: supNotes, status: 'final',
    });
    setScores({}); setSupNotes('');
    setTab('kpi');
  };

  const printPkg = (s) => {
    const t = teachers.find(x => x.id === s.teacherId);
    const w = window.open('', '_blank', 'width=840,height=1000');
    if (!w) { showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error'); return; }
    const rows = (s.rubric || []).map(r =>
      '<tr><td>' + r.category + '</td><td>' + r.indicator + '</td><td>' + r.score + '</td><td>' +
      ((PKG_SCALE.find(p => p.score === r.score) || {}).label || '-') + '</td></tr>').join('');
    w.document.write('<html><head><title>Hasil Supervisi/PKG</title><style>' +
      'body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1E1B4B}' +
      'h1{font-size:18px;margin:0 0 2px}.muted{color:#64748B;font-size:12px}' +
      'table{width:100%;border-collapse:collapse;font-size:12px}' +
      'td,th{border:1px solid #E2E0ED;padding:6px 8px;text-align:left;vertical-align:top}' +
      '</style></head><body>' +
      '<h1>Instrumen Supervisi &amp; PKG — ' + (t?.name || '-') + '</h1>' +
      '<p class="muted">Jenis: ' + s.type + ' • Tanggal: ' + s.date + ' • Supervisor: ' + (s.supervisorName || '-') +
      ' • Rata-rata skor: ' + avgOf(s) + ' / 4</p>' +
      '<table><tr><th>Kompetensi</th><th>Indikator</th><th>Skor</th><th>Predikat</th></tr>' + rows + '</table>' +
      (s.notes ? '<h2 style="font-size:13px;margin-top:16px">Catatan Supervisor</h2><p>' + s.notes + '</p>' : '') +
      '</body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  const printKpi = () => {
    const w = window.open('', '_blank', 'width=900,height=1000');
    if (!w) { showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error'); return; }
    const rows = kpiList.map(k => '<tr><td>' + k.teacher.name + '</td><td>' + k.teacher.roleTitle + '</td>' +
      '<td>' + k.rpphWeek + '</td><td>' + k.assessWeek + '</td><td>' + k.journalWeek + '</td>' +
      '<td>' + k.score + '%</td><td>' + (k.avg ?? '-') + '</td></tr>').join('');
    w.document.write('<html><head><title>KPI Kelengkapan Administrasi Guru</title><style>' +
      'body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1E1B4B}' +
      'h1{font-size:18px;margin:0 0 2px}.muted{color:#64748B;font-size:12px}' +
      'table{width:100%;border-collapse:collapse;font-size:12px}' +
      'td,th{border:1px solid #E2E0ED;padding:6px 8px;text-align:left}' +
      '</style></head><body>' +
      '<h1>KPI Kelengkapan Administrasi Guru</h1>' +
      '<p class="muted">Minggu mulai ' + weekStart + ' • Rata-rata sekolah: ' + branchAvg + '% • Dicetak ' +
      new Date().toLocaleString('id-ID') + '</p>' +
      '<table><tr><th>Guru</th><th>Jabatan</th><th>RPPH</th><th>Asesmen</th><th>Jurnal</th><th>Kelengkapan</th><th>Skor PKG</th></tr>' +
      rows + '</table></body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  // ── Kehadiran guru ──
  const monthAtt = teacherAttendances.filter(a => String(a.date).startsWith(attMonth));
  const attOfTeacher = (tid) => monthAtt.filter(a => a.teacherId === tid);
  const hoursOfTeacher = (tid) => attOfTeacher(tid).reduce((sum, a) => sum + hoursOf(a.checkIn, a.checkOut), 0);
  const todayAttOf = (tid) => teacherAttendances.find(a => a.teacherId === tid && a.date === today);

  return (
    <div className="space-y-4">
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Modul Supervisi
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.25rem', lineHeight: 1.2, marginTop: 4 }}>
          📊 Monitoring, Supervisi &amp; PKG
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.76rem', fontWeight: 600, marginTop: 4 }}>
          KPI kelengkapan administrasi • rubrik observasi kelas • kehadiran &amp; jam kerja guru
        </p>
      </div>

      <div className="section-body">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'kpi', label: 'KPI Guru', icon: <BarChart3 size={14} /> },
            { id: 'supervisi', label: 'Supervisi & PKG', icon: <Target size={14} /> },
            { id: 'rubrik', label: `Rubrik (${pkgRubric.length})`, icon: <ClipboardCheck size={14} /> },
            { id: 'hadir', label: 'Kehadiran & Jam Kerja', icon: <UserCheck size={14} /> },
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

        {/* ═══ TAB: KPI GURU ═══ */}
        {tab === 'kpi' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <BarChart3 size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  KPI Kelengkapan Administrasi Guru — rata-rata sekolah {branchAvg}%
                </h2>
                <span style={{ fontSize: '.62rem', fontWeight: 900, color: '#7B2FBE', background: '#EDE9F8', padding: '3px 10px', borderRadius: 100 }}>
                  Minggu mulai {weekStart}
                </span>
                <button onClick={printKpi} className="btn-k btn-k-ghost btn-k-sm"><Printer size={14} /> Cetak KPI</button>
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                5 indikator: RPPH minggu ini · asesmen harian (min. 5/minggu) · jurnal mengajar ·
                presensi harian · sudah disupervisi/PKG. Tombol <b>🔔 Ingatkan</b> mengirim tugas ke pipeline guru
                (tanpa perlu menagih manual).
              </p>
            </div>

            {kpiList.length === 0 && (
              <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600 }}>Belum ada data guru di cabang ini.</p>
            )}

            {kpiList.map(k => (
              <div key={k.teacher.id} style={card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={k.teacher.photo} alt={k.teacher.name} style={{ width: 44, height: 44, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 900, fontSize: '.88rem', color: '#1E1B4B', margin: 0 }}>{k.teacher.name}</p>
                    <p style={{ fontSize: '.68rem', fontWeight: 800, color: '#7B2FBE', margin: '2px 0 0' }}>{k.teacher.roleTitle}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{
                      fontWeight: 900, fontSize: '1.1rem', margin: 0,
                      color: k.score >= 80 ? '#059669' : k.score >= 50 ? '#D97706' : '#DC2626',
                    }}>{k.score}%</p>
                    <p style={{ fontSize: '.58rem', fontWeight: 900, color: '#94A3B8', margin: 0, textTransform: 'uppercase' }}>kelengkapan</p>
                  </div>
                </div>

                <div style={{ height: 8, background: '#F1F0F9', borderRadius: 100, marginTop: 10, overflow: 'hidden' }}>
                  <div style={{
                    width: k.score + '%', height: '100%',
                    background: k.score >= 80 ? '#10b981' : k.score >= 50 ? '#f59e0b' : '#ef4444',
                  }} />
                </div>

                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 10 }}>
                  {k.checks.map(c => (
                    <span
                      key={c.key} title={c.detail}
                      style={{
                        fontSize: '.58rem', fontWeight: 900, padding: '3px 9px', borderRadius: 100,
                        background: c.ok ? '#D1FAE5' : '#FEE2E2', color: c.ok ? '#065F46' : '#991B1B',
                      }}
                    >
                      {c.ok ? '✓' : '✗'} {c.key} — {c.detail}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                  {k.missing.length > 0 && (
                    <button onClick={() => remind(k)} className="btn-k btn-k-primary btn-k-sm">
                      <BellRing size={13} /> Ingatkan ({k.missing.length})
                    </button>
                  )}
                  <button
                    onClick={() => { setSupTeacherId(k.teacher.id); setTab('supervisi'); }}
                    className="btn-k btn-k-ghost btn-k-sm"
                  >
                    <Target size={13} /> Supervisi / PKG
                  </button>
                  {k.avg !== null && (
                    <span style={{ fontSize: '.64rem', fontWeight: 800, color: '#7B2FBE', alignSelf: 'center' }}>
                      Skor PKG terakhir: {k.avg} / 4
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {/* ═══ TAB: SUPERVISI & PKG ═══ */}
        {tab === 'supervisi' && (
          <div className="space-y-3">
            <form onSubmit={submitSupervision} style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Target size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Form Observasi Kelas &amp; Penilaian Kinerja Guru (PKG)
                </h2>
                <span style={{ fontSize: '.62rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '3px 10px', borderRadius: 100 }}>
                  rata-rata terisi: {Object.values(scores).filter(s => s > 0).length
                    ? (Object.values(scores).filter(s => s > 0).reduce((a, b) => a + b, 0) / Object.values(scores).filter(s => s > 0).length).toFixed(2)
                    : '-'} / 4
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                <div>
                  <label className="k-label">Guru yang disupervisi *</label>
                  <select value={supTeacherId} onChange={e => setSupTeacherId(e.target.value)} className="k-select" style={{ fontSize: '.78rem' }} required>
                    <option value="">— pilih guru —</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name} — {t.roleTitle}</option>)}
                  </select>
                </div>
                <div>
                  <label className="k-label">Kelas diamati</label>
                  <select value={supClassId} onChange={e => setSupClassId(e.target.value)} className="k-select" style={{ fontSize: '.78rem' }}>
                    <option value="">— tidak spesifik —</option>
                    {classList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                <div>
                  <label className="k-label">Tanggal</label>
                  <input type="date" value={supDate} onChange={e => setSupDate(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
                </div>
                <div>
                  <label className="k-label">Jenis</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[
                      { id: 'observasi', label: '🔍 Observasi Kelas' },
                      { id: 'pkg', label: '📋 PKG Tahunan' },
                    ].map(x => (
                      <button
                        key={x.id} type="button" onClick={() => setSupType(x.id)} className="btn-k btn-k-sm"
                        style={{
                          background: supType === x.id ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#F8F7FC',
                          color: supType === x.id ? '#fff' : '#475569',
                        }}
                      >
                        {x.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {['Pedagogik', 'Profesional', 'Sosial', 'Kepribadian'].map(cat => {
                const items = pkgRubric.filter(r => r.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat} style={{ marginTop: 12 }}>
                    <label className="k-label">{cat}</label>
                    {items.map(r => (
                      <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F8F7FC', borderRadius: 12, padding: '8px 10px', marginBottom: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '.72rem', fontWeight: 600, color: '#334155', flex: 1, minWidth: 170 }}>{r.indicator}</span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {PKG_SCALE.map(p => {
                            const chosen = Number(scores[r.id]) === p.score;
                            return (
                              <button
                                key={p.score} type="button" title={p.label}
                                onClick={() => setScores({ ...scores, [r.id]: p.score })}
                                style={{
                                  cursor: 'pointer', border: 'none', width: 30, height: 28, borderRadius: 8,
                                  fontSize: '.7rem', fontWeight: 900,
                                  background: chosen ? p.color : '#fff', color: chosen ? '#fff' : '#94A3B8',
                                }}
                              >
                                {p.score}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}

              <div style={{ marginTop: 10 }}>
                <label className="k-label">Catatan / Rekomendasi Supervisor</label>
                <textarea rows={3} value={supNotes} onChange={e => setSupNotes(e.target.value)} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Kekuatan pembelajaran, saran perbaikan, dan tindak lanjut..." />
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn-k btn-k-primary btn-k-sm"><CheckCircle2 size={14} /> Simpan Hasil Supervisi</button>
                <span style={{ fontSize: '.62rem', fontWeight: 700, color: '#94A3B8', alignSelf: 'center' }}>
                  Skala: {PKG_SCALE.map(p => `${p.score}=${p.label}`).join(' • ')}
                </span>
              </div>
            </form>

            {/* ── Riwayat supervisi / PKG ── */}
            <div style={card}>
              <h2 style={{ fontWeight: 900, fontSize: '.9rem', color: '#1E1B4B', margin: 0 }}>
                Riwayat Supervisi &amp; PKG ({supervisions.length})
              </h2>
              {supervisions.length === 0 ? (
                <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: '8px 0 0' }}>
                  Belum ada hasil supervisi pada cabang ini.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                  {supervisions.map(s => {
                    const t = teachers.find(x => x.id === s.teacherId);
                    const avg = avgOf(s);
                    return (
                      <div key={s.id} style={{ background: '#F8F7FC', border: '1px solid #EDE9F8', borderRadius: 14, padding: '10px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '.58rem', fontWeight: 900, color: '#fff', background: s.type === 'pkg' ? '#0ea5e9' : '#7B2FBE', padding: '2px 8px', borderRadius: 100, textTransform: 'uppercase' }}>
                            {s.type === 'pkg' ? 'PKG Tahunan' : 'Observasi'}
                          </span>
                          <span style={{ fontSize: '.78rem', fontWeight: 900, color: '#1E1B4B' }}>{t?.name || 'Guru'}</span>
                          <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#64748B' }}>{s.date}</span>
                          <span style={{
                            fontSize: '.62rem', fontWeight: 900, padding: '2px 8px', borderRadius: 100,
                            background: avg >= 3.5 ? '#D1FAE5' : avg >= 2.5 ? '#FEF3C7' : '#FEE2E2',
                            color: avg >= 3.5 ? '#065F46' : avg >= 2.5 ? '#92400E' : '#991B1B',
                          }}>
                            skor {avg} / 4
                          </span>
                          <button onClick={() => printPkg(s)} className="btn-k btn-k-ghost btn-k-sm" style={{ marginLeft: 'auto' }}>
                            <Printer size={13} /> Cetak
                          </button>
                          <button onClick={() => deleteSupervision(s.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626' }} title="Hapus">
                            <Trash2 size={13} />
                          </button>
                        </div>
                        {s.notes && (
                          <p style={{ fontSize: '.72rem', fontWeight: 600, color: '#475569', margin: '6px 0 0', lineHeight: 1.5 }}>{s.notes}</p>
                        )}
                        <p style={{ fontSize: '.62rem', fontWeight: 800, color: '#94A3B8', margin: '4px 0 0' }}>
                          Supervisor: {s.supervisorName || '-'} • {s.rubric?.length || 0} indikator dinilai
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
        {/* ═══ TAB: RUBRIK PKG (EDITABLE) ═══ */}
        {tab === 'rubrik' && (
          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addRubricItem({ category: rbCategory, indicator: rbIndicator });
                setRbIndicator('');
              }}
              style={card}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <ClipboardCheck size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Rubrik Supervisi/PKG — {pkgRubric.length} indikator
                </h2>
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                Sesuaikan indikator dengan instrumen resmi sekolah/Dinas (mis. instrumen akreditasi BAN-PAUD).
                Skor setiap indikator: {PKG_SCALE.map(p => `${p.score} = ${p.label}`).join(' • ')}.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr auto', gap: 8, marginTop: 10 }}>
                <select value={rbCategory} onChange={e => setRbCategory(e.target.value)} className="k-select" style={{ fontSize: '.76rem' }}>
                  {['Pedagogik', 'Profesional', 'Sosial', 'Kepribadian', 'Manajerial'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input value={rbIndicator} onChange={e => setRbIndicator(e.target.value)} className="k-input" style={{ fontSize: '.76rem' }} placeholder="Rumusan indikator penilaian kinerja guru..." />
                <button type="submit" className="btn-k btn-k-primary btn-k-sm"><PlusCircle size={14} /> Tambah</button>
              </div>
            </form>

            {['Pedagogik', 'Profesional', 'Sosial', 'Kepribadian', 'Manajerial'].map(cat => {
              const items = pkgRubric.filter(r => r.category === cat);
              if (!items.length) return null;
              return (
                <div key={cat} style={card}>
                  <h3 style={{ fontWeight: 900, fontSize: '.85rem', color: '#7B2FBE', margin: 0 }}>{cat} ({items.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                    {items.map((r, i) => (
                      <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: '#F8F7FC', borderRadius: 12, padding: '8px 10px' }}>
                        <span style={{ fontSize: '.58rem', fontWeight: 900, color: '#7B2FBE', background: '#EDE9F8', padding: '2px 7px', borderRadius: 100, flexShrink: 0 }}>
                          #{i + 1}
                        </span>
                        <span style={{ fontSize: '.74rem', fontWeight: 600, color: '#334155', flex: 1, lineHeight: 1.45 }}>{r.indicator}</span>
                        <button onClick={() => deleteRubricItem(r.id)} className="btn-k btn-k-ghost btn-k-sm" style={{ color: '#DC2626', padding: 2 }} title="Hapus indikator">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* ═══ TAB: KEHADIRAN & JAM KERJA GURU ═══ */}
        {tab === 'hadir' && (
          <div className="space-y-3">
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <UserCheck size={18} color="#7B2FBE" />
                <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
                  Kehadiran &amp; Jam Kerja Guru
                </h2>
                <input type="month" value={attMonth} onChange={e => setAttMonth(e.target.value)} className="k-input" style={{ width: 'auto', fontSize: '.74rem' }} />
              </div>
              <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0', lineHeight: 1.5 }}>
                Guru melakukan presensi MASUK/PULANG dari menu <b>🕒 Jurnal Mengajar</b>. Kepala sekolah dapat
                memperbaiki status (Sakit/Izin/Dinas Luar) di sini. Rekap jam kerja = data pendukung pencairan tunjangan.
              </p>
            </div>

            {teachers.map(t => {
              const aToday = todayAttOf(t.id);
              const hours = hoursOfTeacher(t.id);
              const days = attOfTeacher(t.id).length;
              return (
                <div key={t.id} style={card}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={t.photo} alt={t.name} style={{ width: 44, height: 44, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 900, fontSize: '.86rem', color: '#1E1B4B', margin: 0 }}>{t.name}</p>
                      <p style={{ fontSize: '.66rem', fontWeight: 800, color: '#7B2FBE', margin: '2px 0 0' }}>{t.roleTitle}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontWeight: 900, fontSize: '.95rem', color: '#10b981', margin: 0 }}>{hours} jam</p>
                      <p style={{ fontSize: '.56rem', fontWeight: 900, color: '#94A3B8', margin: 0, textTransform: 'uppercase' }}>{days} hari • {attMonth}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                    <span style={{
                      fontSize: '.6rem', fontWeight: 900, padding: '3px 9px', borderRadius: 100,
                      background: aToday ? (aToday.status === 'Hadir' ? '#D1FAE5' : '#FEF3C7') : '#F1F5F9',
                      color: aToday ? (aToday.status === 'Hadir' ? '#065F46' : '#92400E') : '#94A3B8',
                    }}>
                      {aToday
                        ? `${aToday.status}${aToday.checkIn ? ` • masuk ${aToday.checkIn}` : ''}${aToday.checkOut ? ` • pulang ${aToday.checkOut}` : ''}`
                        : 'belum ada presensi hari ini'}
                    </span>
                    {['Hadir', 'Sakit', 'Izin', 'Dinas Luar'].map(st => (
                      <button
                        key={st} type="button" className="btn-k btn-k-sm"
                        onClick={() => markTeacherAttendance(t.id, st, today)}
                        style={{
                          fontSize: '.6rem',
                          background: aToday?.status === st ? 'linear-gradient(135deg,#EE43A6,#7B2FBE)' : '#F8F7FC',
                          color: aToday?.status === st ? '#fff' : '#475569',
                        }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  {attOfTeacher(t.id).length > 0 && (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                      {attOfTeacher(t.id).slice(0, 8).map(a => (
                        <span key={a.id} style={{ fontSize: '.56rem', fontWeight: 800, color: '#475569', background: '#F8F7FC', border: '1px solid #EDE9F8', padding: '2px 8px', borderRadius: 100 }}>
                          {String(a.date).slice(5)} • {a.checkIn || '-'}–{a.checkOut || '-'} ({hoursOf(a.checkIn, a.checkOut)}j)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {teachers.length === 0 && (
              <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600 }}>Belum ada guru di cabang ini.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Clock, PlusCircle, Trash2, Printer, LogIn, LogOut } from 'lucide-react';
import { hoursOf } from '../../utils/exportUtils';

// ═══════════════════════════════════════════════════════════════════════════
// MBOIS — MODUL 3 (sisi guru): KEHADIRAN GURU & JURNAL MENGAJAR
// Jam kerja guru tercatat rapi → pendukung pencairan tunjangan & pelaporan kinerja.
// ═══════════════════════════════════════════════════════════════════════════

const todayStr = () => new Date().toISOString().split('T')[0];
const monthNow = () => new Date().toISOString().slice(0, 7);

export default function TeacherJournal() {
  const {
    currentUser, classList, teachingJournals, addTeachingJournal, deleteTeachingJournal,
    teacherAttendances, teacherCheckIn, teacherCheckOut, showToast
  } = useApp();

  const uid = currentUser?.userId || currentUser?.id;
  const today = todayStr();
  const attToday = teacherAttendances.find(t =>
    (t.teacherId === uid || t.teacherId === currentUser?.id) && t.date === today);
  const myJournals = teachingJournals
    .filter(j => j.teacherId === uid || j.teacherId === currentUser?.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const [month, setMonth] = useState(monthNow());
  const [date, setDate] = useState(today);
  const [classId, setClassId] = useState(classList[0]?.id || '');
  const [timeStart, setTimeStart] = useState('07:30');
  const [timeEnd, setTimeEnd] = useState('09:30');
  const [topic, setTopic] = useState('');
  const [activity, setActivity] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [presentCount, setPresentCount] = useState('');

  const monthJournals = myJournals.filter(j => String(j.date).startsWith(month));
  const totalHours = monthJournals.reduce((sum, j) => sum + hoursOf(j.timeStart, j.timeEnd), 0);
  const monthDays = [...new Set(monthJournals.map(j => j.date))].length;

  const submit = (e) => {
    e.preventDefault();
    if (!topic.trim()) { showToast('Topik/materi wajib diisi.', 'error'); return; }
    addTeachingJournal({
      date, classId, timeStart, timeEnd, topic, activity,
      studentNotes, presentCount: presentCount === '' ? null : Number(presentCount),
    });
    setTopic(''); setActivity(''); setStudentNotes(''); setPresentCount('');
  };

  const printRekap = () => {
    const w = window.open('', '_blank', 'width=840,height=1000');
    if (!w) { showToast('Popup diblokir — izinkan popup untuk mencetak.', 'error'); return; }
    const rows = monthJournals.map(j =>
      '<tr><td>' + j.date + '</td><td>' + (classList.find(c => c.id === j.classId)?.name || '-') + '</td>' +
      '<td>' + j.timeStart + '-' + j.timeEnd + '</td><td>' + hoursOf(j.timeStart, j.timeEnd) + ' jam</td>' +
      '<td>' + (j.topic || '') + '</td><td>' + (j.activity || '') + '</td><td>' + (j.presentCount ?? '-') + '</td></tr>').join('');
    w.document.write('<html><head><title>Rekap Jurnal Mengajar</title><style>' +
      'body{font-family:Nunito,Arial,sans-serif;padding:28px;color:#1E1B4B}' +
      'h1{font-size:18px;margin:0 0 2px}.muted{color:#64748B;font-size:12px}' +
      'table{width:100%;border-collapse:collapse;font-size:11.5px}' +
      'td,th{border:1px solid #E2E0ED;padding:6px 8px;text-align:left;vertical-align:top}' +
      '</style></head><body>' +
      '<h1>Rekap Jurnal Mengajar - ' + (currentUser?.name || '') + '</h1>' +
      '<p class="muted">Periode ' + month + ' - ' + monthJournals.length + ' sesi - total ' + totalHours + ' jam</p>' +
      '<table><tr><th>Tgl</th><th>Kelas</th><th>Jam</th><th>Durasi</th><th>Materi</th><th>Kegiatan</th><th>Hadir</th></tr>' + rows + '</table>' +
      '</body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 400);
  };

  const card = { background: '#fff', borderRadius: 20, padding: '14px 16px', boxShadow: '0 2px 10px rgba(30,27,75,.06)' };

  return (
    <div className="space-y-4">
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Modul Kehadiran &amp; Jurnal
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.25rem', lineHeight: 1.2, marginTop: 4 }}>
          🕒 Jurnal Mengajar &amp; Jam Kerja
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.76rem', fontWeight: 600, marginTop: 4 }}>
          Presensi guru + jurnal per sesi → pendukung tunjangan &amp; pelaporan kinerja ke Diknas
        </p>
      </div>

      <div className="section-body">
        {/* ── Presensi hari ini ── */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Clock size={18} color="#7B2FBE" />
            <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>
              Presensi Kehadiran — {today}
            </h2>
            {attToday?.checkIn && (
              <span style={{ fontSize: '.62rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '3px 10px', borderRadius: 100 }}>
                Masuk {attToday.checkIn}{attToday.checkOut ? ` • Pulang ${attToday.checkOut}` : ''}
                {attToday.checkOut ? ` • ${hoursOf(attToday.checkIn, attToday.checkOut)} jam` : ''}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => teacherCheckIn(uid)} className="btn-k btn-k-primary btn-k-sm"
              disabled={!!attToday?.checkIn}
            >
              <LogIn size={14} /> {attToday?.checkIn ? `Sudah masuk ${attToday.checkIn}` : 'Presensi MASUK'}
            </button>
            <button
              onClick={() => teacherCheckOut(uid)} className="btn-k btn-k-ghost btn-k-sm"
              disabled={!attToday?.checkIn || !!attToday?.checkOut}
            >
              <LogOut size={14} /> {attToday?.checkOut ? `Sudah pulang ${attToday.checkOut}` : 'Presensi PULANG'}
            </button>
            <span style={{ fontSize: '.64rem', fontWeight: 700, color: '#94A3B8' }}>
              {attToday?.status && attToday.status !== 'Hadir'
                ? `Status hari ini: ${attToday.status}`
                : 'Jam kerja otomatis masuk rekap bulanan.'}
            </span>
          </div>
        </div>

        {/* ── Form jurnal ── */}
        <form onSubmit={submit} style={card}>
          <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0 }}>📚 Isi Jurnal Mengajar</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
            <div>
              <label className="k-label">Tanggal</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
            </div>
            <div>
              <label className="k-label">Kelas</label>
              <select value={classId} onChange={e => setClassId(e.target.value)} className="k-select" style={{ fontSize: '.78rem' }}>
                <option value="">— pilih kelas —</option>
                {classList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
            <div>
              <label className="k-label">Jam Mulai</label>
              <input type="time" value={timeStart} onChange={e => setTimeStart(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
            </div>
            <div>
              <label className="k-label">Jam Selesai</label>
              <input type="time" value={timeEnd} onChange={e => setTimeEnd(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} />
            </div>
            <div>
              <label className="k-label">Anak Hadir</label>
              <input type="number" min="0" value={presentCount} onChange={e => setPresentCount(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} placeholder="mis. 18" />
            </div>
          </div>
          <div style={{ marginTop: 8 }}>
            <label className="k-label">Topik / Materi *</label>
            <input value={topic} onChange={e => setTopic(e.target.value)} className="k-input" style={{ fontSize: '.78rem' }} placeholder="Contoh: Konsep panjang–pendek dengan loose parts" required />
          </div>
          <div style={{ marginTop: 8 }}>
            <label className="k-label">Kegiatan Pembelajaran</label>
            <textarea rows={2} value={activity} onChange={e => setActivity(e.target.value)} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Ringkasan langkah kegiatan & respon anak..." />
          </div>
          <div style={{ marginTop: 8 }}>
            <label className="k-label">Catatan Siswa / Kendala</label>
            <textarea rows={2} value={studentNotes} onChange={e => setStudentNotes(e.target.value)} className="k-input" style={{ fontSize: '.78rem', resize: 'none' }} placeholder="Catatan khusus ananda atau kendala kelas..." />
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="submit" className="btn-k btn-k-primary btn-k-sm"><PlusCircle size={14} /> Simpan Jurnal</button>
            <span style={{ fontSize: '.64rem', fontWeight: 800, color: '#7B2FBE' }}>Durasi sesi: {hoursOf(timeStart, timeEnd) || 0} jam</span>
          </div>
        </form>

        {/* ── Rekap bulanan & daftar jurnal ── */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ fontWeight: 900, fontSize: '.95rem', color: '#1E1B4B', margin: 0, flex: 1 }}>📊 Rekap Jam Mengajar</h2>
            <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="k-input" style={{ width: 'auto', fontSize: '.74rem' }} />
            <button onClick={printRekap} className="btn-k btn-k-ghost btn-k-sm"><Printer size={14} /> Cetak Rekap</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 10 }}>
            {[
              { label: 'Total Sesi', val: monthJournals.length, color: '#7B2FBE' },
              { label: 'Total Jam', val: totalHours, color: '#10b981' },
              { label: 'Hari Mengajar', val: monthDays, color: '#0ea5e9' },
            ].map((s, i) => (
              <div key={i} style={{ background: '#F8F7FC', borderRadius: 14, padding: '10px', textAlign: 'center' }}>
                <p style={{ fontSize: '1.25rem', fontWeight: 900, color: s.color, margin: 0 }}>{s.val}</p>
                <p style={{ fontSize: '.6rem', fontWeight: 900, color: '#94A3B8', margin: '2px 0 0', textTransform: 'uppercase' }}>{s.label}</p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {monthJournals.length === 0 ? (
              <p style={{ fontSize: '.78rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                Belum ada jurnal pada periode ini.
              </p>
            ) : monthJournals.map(j => (
              <div key={j.id} style={{ background: '#F8F7FC', borderRadius: 14, padding: '10px 12px', border: '1px solid #EDE9F8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '.6rem', fontWeight: 900, color: '#fff', background: '#7B2FBE', padding: '2px 8px', borderRadius: 100 }}>{j.date}</span>
                  <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#64748B' }}>
                    {j.timeStart}–{j.timeEnd} ({hoursOf(j.timeStart, j.timeEnd)} jam)
                  </span>
                  <span style={{ fontSize: '.62rem', fontWeight: 800, color: '#0ea5e9' }}>
                    {classList.find(c => c.id === j.classId)?.name || '-'}
                  </span>
                  {j.presentCount !== null && j.presentCount !== undefined && (
                    <span style={{ fontSize: '.6rem', fontWeight: 900, color: '#065F46', background: '#D1FAE5', padding: '2px 8px', borderRadius: 100 }}>
                      hadir {j.presentCount}
                    </span>
                  )}
                  <button
                    onClick={() => deleteTeachingJournal(j.id)}
                    className="btn-k btn-k-ghost btn-k-sm" style={{ marginLeft: 'auto', color: '#DC2626' }} title="Hapus jurnal"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <p style={{ fontWeight: 900, fontSize: '.8rem', color: '#1E1B4B', margin: '6px 0 0' }}>{j.topic}</p>
                {j.activity && (
                  <p style={{ fontSize: '.72rem', fontWeight: 600, color: '#475569', margin: '4px 0 0', lineHeight: 1.5 }}>{j.activity}</p>
                )}
                {j.studentNotes && (
                  <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#D97706', margin: '4px 0 0' }}>📌 {j.studentNotes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

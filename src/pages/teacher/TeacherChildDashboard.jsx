import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import StudentReportCard from '../../components/StudentReportCard';
import MediaPicker from '../../components/MediaPicker';
import CommentSection from '../../components/CommentSection';
import { PLACEHOLDER_MEDIA } from '../../utils/mediaUtils';

const MOODS = [['Senang', '😊'], ['Biasa', '😐'], ['Rewel', '😢'], ['Kurang Sehat', '🤒']];

export default function TeacherChildDashboard() {
  const { childId } = useParams();
  const {
    childrenList, semesterReports, teachers, parents,
    dailyReports, addDailyReport, deleteDailyReport, parentResponses, markResponsesSeen,
    documentation, deleteDocumentation,
    comments, markResponsesSeenByTeacher, addDocumentation, showToast
  } = useApp();
  const [mood, setMood] = useState('Senang');
  const [mealNotes, setMealNotes] = useState('');
  const [sleepNotes, setSleepNotes] = useState('');
  const [toiletNotes, setToiletNotes] = useState('');
  const [activities, setActivities] = useState('');
  const [reportNotes, setReportNotes] = useState('');
  const [photoFiles, setPhotoFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  // ── Buku Kenangan atas nama ananda ini ──
  const [docFiles, setDocFiles] = useState([]);
  const [docCategory, setDocCategory] = useState('KBM');
  const [docCaption, setDocCaption] = useState('');
  const [docBusy, setDocBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const child = childrenList.find(c => c.id === childId) || childrenList[0];
  const report = semesterReports.find(r => r.childId === child?.id);
  const teacher = teachers.find(t => t.id === child?.teacherId);
  // Orang tua penerima (untuk konfirmasi ke guru: kiriman ini masuk ke dashboard siapa)
  const parentOfChild = parents.find(p =>
    p.id === child?.parentId || (p.childIds || []).includes(child?.id));

  if (!child) return null;

  const childReportList = dailyReports
    .filter(r => r.childId === child.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const childResponses = parentResponses
    .filter(r => r.childId === child.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await addDailyReport({
      childId: child.id,
      mood,
      mealNotes,
      sleepNotes,
      toiletNotes,
      activities,
      teacherNotes: reportNotes,
      photoFile: photoFiles[0] || null
    });
    setBusy(false);
    setMealNotes(''); setSleepNotes(''); setToiletNotes(''); setActivities(''); setReportNotes('');
    setMood('Senang'); setPhotoFiles([]);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  // Kirim foto momen atas nama ANAK INI → masuk ke Buku Kenangan dashboard orang tuanya
  const handleDocSubmit = async (e) => {
    e.preventDefault();
    if (!docFiles.length) {
      showToast('Ambil/pilih foto momen terlebih dahulu.', 'error');
      return;
    }
    setDocBusy(true);
    await addDocumentation({
      childIds: [child.id],
      classId: child.classId,
      category: docCategory,
      caption: docCaption,
      mediaFile: docFiles[0]
    });
    setDocBusy(false);
    setDocFiles([]); setDocCaption(''); setDocCategory('KBM');
  };

  return (
    <div className="space-y-6">
      <Link to="/teacher/dashboard" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
        <ArrowLeft size={14} /> Kembali ke Dashboard Guru
      </Link>

      {/* ── Laporan Harian Cepat ── */}
      <div className="k-card">
        <div className="k-card-body">
          <h2 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '0 0 4px 0' }}>
            💌 Laporan Harian — {child.name} ({child.class})
          </h2>
          <p style={{ fontSize: '.75rem', fontWeight: 600, color: '#64748B', margin: '0 0 14px 0' }}>
            Terkirim langsung ke dashboard orang tua ananda.
          </p>

          {savedMsg && (
            <div style={{
              background: '#D1FAE5', border: '2px solid #6EE7B7', borderRadius: 16,
              padding: '10px 14px', color: '#065F46', fontWeight: 800, fontSize: '.8rem',
              display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px',
            }}>
              <CheckCircle size={16} color="#059669" />
              <span>Laporan harian terkirim ke orang tua!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label className="k-label">Mood Hari Ini</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {MOODS.map(([label, icon]) => (
                  <button
                    type="button"
                    key={label}
                    onClick={() => setMood(label)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 100,
                      fontSize: '.75rem',
                      fontWeight: 900,
                      border: mood === label ? '2px solid #7B2FBE' : '1px solid #E2E0ED',
                      background: mood === label ? '#EDE9F8' : '#fff',
                      color: mood === label ? '#7B2FBE' : '#64748B',
                      cursor: 'pointer',
                    }}
                  >
                    {icon} {label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              <div>
                <label className="k-label">Makan & Minum</label>
                <input type="text" value={mealNotes} onChange={e => setMealNotes(e.target.value)} className="k-input" placeholder="Makan siang habis..." />
              </div>
              <div>
                <label className="k-label">Tidur Siang</label>
                <input type="text" value={sleepNotes} onChange={e => setSleepNotes(e.target.value)} className="k-input" placeholder="Tidur 45 menit..." />
              </div>
              <div>
                <label className="k-label">Toilet</label>
                <input type="text" value={toiletNotes} onChange={e => setToiletNotes(e.target.value)} className="k-input" placeholder="Toilet mandiri..." />
              </div>
              <div>
                <label className="k-label">Kegiatan</label>
                <input type="text" value={activities} onChange={e => setActivities(e.target.value)} className="k-input" placeholder="Sentra balok & senam..." />
              </div>
            </div>
            <div>
              <label className="k-label">Catatan untuk Orang Tua</label>
              <textarea rows={2} value={reportNotes} onChange={e => setReportNotes(e.target.value)} className="k-input" style={{ resize: 'none' }} placeholder="Apresiasi / pesan singkat..." />
            </div>
            <MediaPicker
              files={photoFiles}
              onChange={setPhotoFiles}
              max={1}
              label="Foto Kegiatan Hari Ini"
              hint="Dikirim langsung ke dashboard orang tua (kuota hemat — foto dikompresi otomatis)."
            />
            <button type="submit" className="btn-k btn-k-primary" disabled={busy}>
              {busy ? 'Mengirim laporan…' : 'Kirim Laporan Harian'}
            </button>
          </form>
        </div>
      </div>

      {/* ── Kirim ke Buku Kenangan ATAS NAMA ananda ini ── */}
      <div className="k-card">
        <div className="k-card-body">
          <h2 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '0 0 4px 0' }}>
            📔 Buku Kenangan — {child.name}
          </h2>
          <p style={{ fontSize: '.75rem', fontWeight: 600, color: '#64748B', margin: '0 0 14px 0' }}>
            Foto momen atas nama ananda ini. Otomatis muncul di menu “Buku Kenangan”
            {parentOfChild ? ` dashboard orang tua: ${parentOfChild.name}.` : ' (⚠️ anak ini belum ditautkan ke akun orang tua — hubungi Admin).'}
          </p>
          <form onSubmit={handleDocSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label className="k-label">Kategori</label>
              <select value={docCategory} onChange={e => setDocCategory(e.target.value)} className="k-select">
                <option value="KBM">KBM — Kegiatan Belajar</option>
                <option value="Prestasi">Prestasi Anak</option>
                <option value="Peristiwa">Peristiwa / Event</option>
              </select>
            </div>
            <MediaPicker
              files={docFiles}
              onChange={setDocFiles}
              max={1}
              label="Foto Momen Ananda"
              hint="Ambil dari kamera atau pilih dari galeri. Foto dikompresi otomatis sebelum dikirim."
            />
            <div>
              <label className="k-label">Keterangan Singkat</label>
              <textarea rows={2} value={docCaption} onChange={e => setDocCaption(e.target.value)} className="k-input" style={{ resize: 'none' }} placeholder="Contoh: Ananda antusias menyusun balok warna..." />
            </div>
            <button type="submit" className="btn-k btn-k-primary" disabled={docBusy}>
              {docBusy ? 'Mengunggah…' : `Kirim ke Buku Kenangan ${child.nickname || child.name}`}
            </button>
          </form>
        </div>
      </div>

      {/* ── Buku Kenangan ananda ini (dapat dikoreksi/dihapus) ── */}
      {(() => {
        const childDocs = documentation
          .filter(d => (d.childIds || []).includes(child.id))
          .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        if (childDocs.length === 0) return null;
        return (
          <div className="k-card">
            <div className="k-card-body">
              <h2 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '0 0 12px 0' }}>
                📔 Buku Kenangan Tersimpan ({childDocs.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {childDocs.map(d => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#F8F7FC', border: '1px solid #EDE9F8', borderRadius: 14, padding: '10px 12px' }}>
                    <img
                      src={d.mediaUrl || PLACEHOLDER_MEDIA}
                      alt={d.caption || 'Momen ananda'}
                      loading="lazy"
                      style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '.74rem', fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
                        {d.caption || '(tanpa keterangan)'}
                      </p>
                      <p style={{ fontSize: '.62rem', fontWeight: 800, color: '#94A3B8', margin: '3px 0 0' }}>
                        {d.category} • {d.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteDocumentation(d.id)}
                      className="btn-k btn-k-ghost btn-k-sm"
                      style={{ color: '#DC2626', flexShrink: 0 }}
                      title="Hapus dokumentasi ini"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── Riwayat Laporan Harian ── */}
      <div className="k-card">
        <div className="k-card-body">
          <h2 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '0 0 12px 0' }}>
            📋 Riwayat Laporan Harian ({childReportList.length})
          </h2>
          {childReportList.length === 0 ? (
            <p style={{ fontSize: '.82rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
              Belum ada laporan harian untuk ananda ini.
            </p>
          ) : (
            childReportList.slice(0, 5).map(r => (
              <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid #F1F0F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1rem' }}>{MOODS.find(m => m[0] === r.mood)?.[1] || '😐'}</span>
                  <span style={{ fontSize: '.72rem', fontWeight: 900, color: '#7B2FBE' }}>{r.date}</span>
                  <span style={{ fontSize: '.7rem', fontWeight: 700, color: '#94A3B8' }}>{r.mood}</span>
                  {comments.filter(c => c.targetId === r.id && c.targetType === 'dailyReport' && c.userRole === 'parent' && !c.seenByTeacher).length > 0 && (
                    <button
                      type="button"
                      onClick={() => markResponsesSeenByTeacher(r.id, 'dailyReport')}
                      className="btn-k btn-k-primary btn-k-sm"
                      style={{ marginLeft: 'auto', fontSize: '.6rem' }}
                    >
                      🔔 respon ortu baru
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteDailyReport(r.id)}
                    className="btn-k btn-k-ghost btn-k-sm"
                    style={{ marginLeft: 'auto', color: '#DC2626', fontSize: '.6rem' }}
                    title="Hapus laporan harian ini"
                  >
                    🗑️ Hapus
                  </button>
                </div>
                {r.photoUrl && (
                  <img
                    src={r.photoUrl || PLACEHOLDER_MEDIA}
                    alt={`Dokumentasi ${child.name}`}
                    loading="lazy"
                    decoding="async"
                    style={{ width: '100%', maxHeight: 190, objectFit: 'cover', borderRadius: 14, marginTop: 8, display: 'block' }}
                  />
                )}
                <p style={{ fontSize: '.78rem', fontWeight: 600, color: '#334155', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  {r.teacherNotes || r.activities || '—'}
                </p>
                {/* Emoji + komentar orang tua atas laporan ini */}
                <CommentSection targetId={r.id} targetType="dailyReport" title="Respon Orang Tua" />
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Respon Orang Tua ── */}
      {childResponses.length > 0 && (
        <div className="k-card">
          <div className="k-card-body">
            <h2 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '0 0 12px 0' }}>
              💬 Respon & Motivasi Orang Tua
            </h2>
            {childResponses.slice(0, 5).map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 0', borderBottom: '1px solid #F1F0F9' }}>
                <span style={{ fontSize: '1rem' }}>{r.seenByTeacher ? '✅' : '🆕'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '.68rem', fontWeight: 900, color: '#7B2FBE', margin: 0 }}>
                    {r.parentName} • {r.targetType === 'evaluation' ? 'Evaluasi' : 'Laporan Harian'} • {new Date(r.timestamp).toLocaleDateString('id-ID')}
                  </p>
                  <p style={{ fontSize: '.8rem', fontWeight: 600, color: '#334155', margin: '4px 0 0 0', lineHeight: 1.5 }}>{r.text}</p>
                </div>
                {!r.seenByTeacher && (
                  <button
                    onClick={() => markResponsesSeen(r.targetId)}
                    className="btn-k btn-k-ghost btn-k-sm"
                    style={{ flexShrink: 0, fontSize: '.68rem' }}
                  >
                    Tandai Dibaca
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <StudentReportCard child={child} report={report} teacher={teacher} />
    </div>
  );
}

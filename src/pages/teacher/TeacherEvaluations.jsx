import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FileText, Save, CheckCircle } from 'lucide-react';

export default function TeacherEvaluations() {
  const { childrenList, addOrUpdateEvaluation, addOrUpdateSemesterReport, deleteEvaluation, deleteSemesterReport, evaluations, semesterReports, parentResponses, markResponsesSeen } = useApp();

  const [selectedChildId, setSelectedChildId] = useState(childrenList[0]?.id || '');
  const [evalType, setEvalType] = useState('Evaluasi Mingguan PAUD');
  const [agamaMoral, setAgamaMoral] = useState('BSB');
  const [jatiDiri, setJatiDiri] = useState('BSH');
  const [literasiSteam, setLiterasiSteam] = useState('BSB');
  const [fisikMotorik, setFisikMotorik] = useState('BSH');
  const [anecdotalNotes, setAnecdotalNotes] = useState('');
  const [teacherNotes, setTeacherNotes] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const selectedChildObj = childrenList.find(c => c.id === selectedChildId);
  const childResponses = parentResponses
    .filter(r => r.childId === selectedChildId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const handleSubmit = (e) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];

    addOrUpdateEvaluation({
      childId: selectedChildId,
      date: today,
      type: evalType,
      domainScores: {
        agamaMoral,
        jatiDiri,
        literasiSteam,
        fisikMotorik
      },
      anecdotalNotes,
    });

    addOrUpdateSemesterReport({
      childId: selectedChildId,
      academicYear: '2025/2026',
      semester: 'Semester Ganjil',
      evaluationsSummary: {
        agamaMoral: { grade: agamaMoral, description: 'Menunjukkan pemahaman nilai keagamaan dan pembiasaan ibadah.' },
        jatiDiri: { grade: jatiDiri, description: 'Menunjukkan kemandirian dan kesiapan sosialisasi.' },
        literasiSteam: { grade: literasiSteam, description: 'Eksplorasi sains dan literasi awal berkembang sangat baik.' },
        fisikMotorik: { grade: fisikMotorik, description: 'Kelenturan motorik halus dan ketangkasan motorik kasar.' }
      },
      teacherNotes: teacherNotes || 'Ananda berkembang dengan sangat baik semester ini.'
    });

    setAnecdotalNotes('');
    setTeacherNotes('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Assessment &amp; Rapor PAUD
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          Form Input Evaluasi & Rapor Siswa
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Input indikator BSB/BSH/MB/BB dan catatan narasi Rapor Semester
        </p>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {savedSuccess && (
          <div style={{
            background: '#D1FAE5',
            border: '2px solid #6EE7B7',
            borderRadius: 16,
            padding: '12px 16px',
            color: '#065F46',
            fontWeight: 800,
            fontSize: '.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <CheckCircle size={18} color="#059669" />
            <span>Evaluasi & Rapor siswa berhasil disimpan!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="k-card">
          <div className="k-card-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Select Child */}
            <div>
              <label className="k-label">Pilih Murid / Siswa</label>
              <select
                value={selectedChildId}
                onChange={(e) => setSelectedChildId(e.target.value)}
                className="k-select"
                style={{ fontWeight: 800 }}
              >
                {childrenList.map(c => (
                  <option key={c.id} value={c.id}>
                    Ananda {c.name} ({c.class})
                  </option>
                ))}
              </select>
            </div>

            {/* Domain Scores */}
            <div>
              <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
                Penilaian 4 Elemen Capaian PAUD
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                {[
                  { label: '1. Nilai Agama & Budi Pekerti', val: agamaMoral, set: setAgamaMoral },
                  { label: '2. Jati Diri & Kemandirian', val: jatiDiri, set: setJatiDiri },
                  { label: '3. Literasi, Matematika & STEAM', val: literasiSteam, set: setLiterasiSteam },
                  { label: '4. Fisik Motorik & Seni', val: fisikMotorik, set: setFisikMotorik },
                ].map((item, idx) => (
                  <div key={idx} style={{ background: '#F8F7FC', padding: '12px', borderRadius: 16, border: '1px solid #EDE9F8' }}>
                    <label style={{ display: 'block', fontSize: '.78rem', fontWeight: 900, color: '#1E1B4B', marginBottom: '6px' }}>
                      {item.label}
                    </label>
                    <select
                      value={item.val}
                      onChange={(e) => item.set(e.target.value)}
                      className="k-select"
                      style={{ fontSize: '.8rem', padding: '8px 36px 8px 12px' }}
                    >
                      <option value="BSB">BSB — Berkembang Sangat Baik</option>
                      <option value="BSH">BSH — Berkembang Sesuai Harapan</option>
                      <option value="MB">MB — Mulai Berkembang</option>
                      <option value="BB">BB — Belum Berkembang</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Anecdotal Notes */}
            <div>
              <label className="k-label">Catatan Anekdot / Observasi Perilaku</label>
              <textarea
                rows={3}
                value={anecdotalNotes}
                onChange={(e) => setAnecdotalNotes(e.target.value)}
                placeholder="Contoh: Ananda mampu menunjukkan sikap empati saat menolong temannya merapikan mainan..."
                className="k-input"
                style={{ resize: 'none' }}
              />
            </div>

            {/* Teacher Narration */}
            <div>
              <label className="k-label">Catatan Hasil Karya & Rapor Semester</label>
              <textarea
                rows={3}
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                placeholder="Rangkuman dan apresiasi untuk dimasukkan ke Rapor Perkembangan Ananda..."
                className="k-input"
                style={{ resize: 'none' }}
              />
            </div>

            <button type="submit" className="btn-k btn-k-primary" style={{ width: '100%', marginTop: '8px' }}>
              <Save size={18} />
              Simpan Evaluasi & Rapor Siswa
            </button>
          </div>
        </form>

        {/* ── Respon & Motivasi dari Orang Tua ── */}
        <div className="k-card">
          <div className="k-card-body">
            <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '14px' }}>
              💬 Respon & Motivasi dari Orang Tua{selectedChildObj ? ` — ${selectedChildObj.name}` : ''}
            </p>
            {childResponses.length === 0 ? (
              <p style={{ fontSize: '.82rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                Belum ada respon orang tua untuk ananda ini.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {childResponses.map(r => (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 0', borderBottom: '1px solid #F1F0F9' }}>
                    <span style={{ fontSize: '1.1rem' }}>{r.seenByTeacher ? '✅' : '🆕'}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#7B2FBE', margin: 0 }}>
                        {r.parentName} • {r.targetType === 'evaluation' ? 'Respon Evaluasi' : 'Respon Laporan Harian'} • {new Date(r.timestamp).toLocaleDateString('id-ID')}
                      </p>
                      <p style={{ fontSize: '.82rem', fontWeight: 600, color: '#334155', margin: '4px 0 0 0', lineHeight: 1.5 }}>
                        {r.text}
                      </p>
                    </div>
                    {!r.seenByTeacher && (
                      <button
                        onClick={() => markResponsesSeen(r.targetId)}
                        className="btn-k btn-k-ghost btn-k-sm"
                        style={{ flexShrink: 0, fontSize: '.7rem' }}
                      >
                        Tandai Dibaca
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Riwayat Evaluasi & Rapor (dapat dihapus bila salah input) ── */}
        <div className="k-card">
          <div className="k-card-body">
            <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '14px' }}>
              📋 Riwayat Evaluasi &amp; Rapor{selectedChildObj ? ` — ${selectedChildObj.name}` : ''}
            </p>
            {(() => {
              const rows = evaluations
                .filter(e => e.childId === selectedChildId)
                .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
              const reports = semesterReports.filter(r => r.childId === selectedChildId);
              if (rows.length === 0 && reports.length === 0) {
                return (
                  <p style={{ fontSize: '.82rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                    Belum ada evaluasi tersimpan untuk ananda ini.
                  </p>
                );
              }
              return (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {rows.map(e => (
                    <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #F1F0F9' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '.72rem', fontWeight: 900, color: '#7B2FBE', margin: 0 }}>
                          {e.date} • {e.type}
                        </p>
                        <p style={{ fontSize: '.68rem', fontWeight: 700, color: '#64748B', margin: '3px 0 0' }}>
                          {['agamaMoral', 'jatiDiri', 'literasiSteam', 'fisikMotorik', 'sosialEmosional']
                            .map(k => (e.domainScores?.[k] ? `${k}: ${e.domainScores[k]}` : null))
                            .filter(Boolean).join(' · ') || '—'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteEvaluation(e.id)}
                        className="btn-k btn-k-ghost btn-k-sm"
                        style={{ flexShrink: 0, color: '#DC2626', fontSize: '.66rem' }}
                        title="Hapus evaluasi ini"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                  {reports.map(r => (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid #F1F0F9' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '.72rem', fontWeight: 900, color: '#059669', margin: 0 }}>
                          🎓 Rapor {r.semester} • {r.academicYear}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteSemesterReport(r.id)}
                        className="btn-k btn-k-ghost btn-k-sm"
                        style={{ flexShrink: 0, color: '#DC2626', fontSize: '.66rem' }}
                        title="Hapus rapor semester ini"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

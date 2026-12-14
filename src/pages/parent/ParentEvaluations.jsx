import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import StudentReportCard from '../../components/StudentReportCard';

const DOMAIN_LABELS = [
  { key: 'agamaMoral', label: 'Agama & Moral' },
  { key: 'jatiDiri', label: 'Jati Diri' },
  { key: 'literasiSteam', label: 'Literasi & STEAM' },
  { key: 'fisikMotorik', label: 'Fisik Motorik' },
  { key: 'sosialEmosional', label: 'Sosial Emosional' },
];
const gradeColor = (g) => ({ BSB: '#10b981', BSH: '#3b82f6', MB: '#f59e0b', BB: '#ef4444' }[g] || '#94A3B8');

export default function ParentEvaluations() {
  const { selectedChild, evaluations, semesterReports, teachers, parentResponses, addParentResponse } = useApp();
  const [activeTab, setActiveTab] = useState('rapor');
  const [responseDrafts, setResponseDrafts] = useState({});

  if (!selectedChild) return null;

  const childEvaluations = evaluations
    .filter(e => e.childId === selectedChild.id)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));
  const childReport = semesterReports.find(r => r.childId === selectedChild.id) || semesterReports[0];
  const teacher = teachers.find(t => t.id === selectedChild.teacherId);
  const childResponses = parentResponses
    .filter(r => r.childId === selectedChild.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const submitResponse = (ev) => {
    const text = (responseDrafts[ev.id] || '').trim();
    if (!text) return;
    addParentResponse('evaluation', ev.id, selectedChild.id, text);
    setResponseDrafts(prev => ({ ...prev, [ev.id]: '' }));
  };

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Laporan Perkembangan Siswa
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          Rapor Digital & Evaluasi Ananda
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Penilaian berkala & Rapor Semester {selectedChild.name}
        </p>

        {/* Tab pills inside header */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
          <button
            onClick={() => setActiveTab('rapor')}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '100px',
              fontSize: '.8rem',
              fontWeight: 900,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'rapor' ? '#fff' : 'rgba(255,255,255,.2)',
              color: activeTab === 'rapor' ? '#7B2FBE' : '#fff',
              boxShadow: activeTab === 'rapor' ? '0 4px 12px rgba(0,0,0,.1)' : 'none',
              transition: 'all .2s',
            }}
          >
            📋 Rapor Semester
          </button>
          <button
            onClick={() => setActiveTab('periodic')}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: '100px',
              fontSize: '.8rem',
              fontWeight: 900,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'periodic' ? '#fff' : 'rgba(255,255,255,.2)',
              color: activeTab === 'periodic' ? '#7B2FBE' : '#fff',
              boxShadow: activeTab === 'periodic' ? '0 4px 12px rgba(0,0,0,.1)' : 'none',
              transition: 'all .2s',
            }}
          >
            📊 Berkala ({childEvaluations.length})
          </button>
          <button
            onClick={() => setActiveTab('perkembangan')}
            style={{
              flex: 1,
              padding: '10px 8px',
              borderRadius: '100px',
              fontSize: '.8rem',
              fontWeight: 900,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'perkembangan' ? '#fff' : 'rgba(255,255,255,.2)',
              color: activeTab === 'perkembangan' ? '#7B2FBE' : '#fff',
              boxShadow: activeTab === 'perkembangan' ? '0 4px 12px rgba(0,0,0,.1)' : 'none',
              transition: 'all .2s',
            }}
          >
            📈 Perkembangan
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {activeTab === 'rapor' && (
          <StudentReportCard
            child={selectedChild}
            report={childReport}
            teacher={teacher}
          />
        )}

        {activeTab === 'periodic' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {childEvaluations.length === 0 ? (
              <div className="k-card">
                <div className="k-card-body" style={{ textAlign: 'center', padding: '32px 16px' }}>
                  <p style={{ fontSize: '.88rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                    Belum ada evaluasi berkala yang diinputkan oleh wali kelas.
                  </p>
                </div>
              </div>
            ) : (
              childEvaluations.slice().reverse().map((ev) => (
                <div key={ev.id} className="k-card">
                  <div className="k-card-body">
                    <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: '12px' }}>
                      <span style={{
                        fontSize: '.68rem',
                        fontWeight: 900,
                        color: '#7B2FBE',
                        background: '#EDE9F8',
                        padding: '4px 10px',
                        borderRadius: 100,
                        textTransform: 'uppercase',
                      }}>
                        {ev.type}
                      </span>
                      <span style={{ fontSize: '.75rem', fontWeight: 700, color: '#94A3B8' }}>
                        {ev.date}
                      </span>
                    </div>

                    {/* Scores Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '12px' }}>
                      {DOMAIN_LABELS.map((s, idx) => (
                        <div key={idx} style={{ background: '#F8F7FC', padding: '10px', borderRadius: 14, textAlign: 'center', border: '1px solid #EDE9F8' }}>
                          <span style={{ display: 'block', fontSize: '.68rem', color: '#64748B', fontWeight: 700 }}>{s.label}</span>
                          <span style={{ display: 'block', fontSize: '1rem', fontWeight: 900, color: gradeColor(ev.domainScores?.[s.key]), marginTop: 2 }}>
                            {ev.domainScores?.[s.key] || '—'}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Anecdotal Notes */}
                    {ev.anecdotalNotes && (
                      <div style={{ background: '#FAF5FF', padding: '12px', borderRadius: 14, border: '1px solid #F3E8FF' }}>
                        <span style={{ fontWeight: 900, fontSize: '.75rem', color: '#7B2FBE', display: 'block', marginBottom: 4 }}>
                          Catatan Perilaku & Observasi:
                        </span>
                        <p style={{ fontSize: '.85rem', color: '#334155', fontWeight: 600, margin: 0, lineHeight: 1.5 }}>
                          {ev.anecdotalNotes}
                        </p>
                      </div>
                    )}

                    {/* ── Respon & Motivasi Orang Tua ── */}
                    {childResponses.filter(r => r.targetId === ev.id).length > 0 && (
                      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <p style={{ fontSize: '.68rem', fontWeight: 900, color: '#059669', margin: 0 }}>
                          💌 Respon & Motivasi Anda:
                        </p>
                        {childResponses.filter(r => r.targetId === ev.id).map(r => (
                          <div key={r.id} style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 14, padding: '10px 12px' }}>
                            <p style={{ fontSize: '.8rem', fontWeight: 600, color: '#334155', margin: 0, lineHeight: 1.5 }}>{r.text}</p>
                            <p style={{ fontSize: '.62rem', fontWeight: 800, color: '#94A3B8', margin: '4px 0 0 0' }}>
                              {r.parentName} • {new Date(r.timestamp).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ marginTop: 12, display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        className="k-input"
                        placeholder="Tulis motivasi / respon untuk wali kelas..."
                        value={responseDrafts[ev.id] || ''}
                        onChange={(e) => setResponseDrafts(prev => ({ ...prev, [ev.id]: e.target.value }))}
                      />
                      <button
                        onClick={() => submitResponse(ev)}
                        className="btn-k btn-k-primary"
                        style={{ flexShrink: 0, padding: '10px 16px', fontSize: '.78rem' }}
                      >
                        Kirim
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Tab Perkembangan: tren per domain ── */}
        {activeTab === 'perkembangan' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {childEvaluations.length === 0 ? (
              <div className="k-card">
                <div className="k-card-body" style={{ textAlign: 'center', padding: '32px 16px' }}>
                  <p style={{ fontSize: '.88rem', color: '#64748B', fontWeight: 600, margin: 0 }}>
                    Belum ada data evaluasi untuk melihat tren perkembangan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="k-card">
                <div className="k-card-body">
                  <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '6px' }}>
                    Tren Kemampuan {selectedChild.nickname || selectedChild.name} (kiri → kanan: dari awal hingga terbaru)
                  </p>
                  {DOMAIN_LABELS.map(dom => {
                    const grades = childEvaluations.map(e => e.domainScores?.[dom.key]).filter(Boolean);
                    const latest = grades[grades.length - 1];
                    if (!latest) return null;
                    return (
                      <div key={dom.key} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 0', borderBottom: '1px solid #F1F0F9' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '.82rem', fontWeight: 900, color: '#1E1B4B', margin: 0 }}>{dom.label}</p>
                          <div style={{ display: 'flex', gap: '4px', marginTop: '6px', flexWrap: 'wrap' }}>
                            {grades.map((g, i) => (
                              <span key={i} style={{ fontSize: '.6rem', fontWeight: 900, color: '#fff', background: gradeColor(g), padding: '3px 8px', borderRadius: 100 }}>
                                {g}
                              </span>
                            ))}
                          </div>
                        </div>
                        <span style={{ fontSize: '.7rem', fontWeight: 800, color: '#64748B' }}>Terbaru:</span>
                        <span style={{ fontSize: '.9rem', fontWeight: 900, color: gradeColor(latest) }}>{latest}</span>
                      </div>
                    );
                  })}
                  <p style={{ fontSize: '.72rem', fontWeight: 600, color: '#64748B', marginTop: '12px', marginBottom: 0, lineHeight: 1.6 }}>
                    💡 <b>BSB</b> = Berkembang Sangat Baik • <b>BSH</b> = Berkembang Sesuai Harapan • <b>MB</b> = Mulai Berkembang • <b>BB</b> = Belum Berkembang
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

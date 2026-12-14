import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen, PlusCircle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';

export default function TeacherCurriculum() {
  const {
    curriculumPlans, addCurriculumPlan, updateCurriculumPlan, deleteCurriculumPlan,
    currentUser, classList, myClasses
  } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [classId, setClassId] = useState(myClasses[0]?.id || classList[0]?.id || '');
  const [semester, setSemester] = useState('Semester 1');
  const [month, setMonth] = useState('Oktober');
  const [theme, setTheme] = useState('');
  const [subTheme, setSubTheme] = useState('');
  const [objectivesText, setObjectivesText] = useState('');

  const resetForm = () => {
    setEditId(null);
    setTheme('');
    setSubTheme('');
    setObjectivesText('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!theme.trim()) return;

    const objectives = objectivesText.split('\n').map(s => s.trim()).filter(Boolean);
    const cls = classList.find(c => c.id === classId);

    const payload = {
      classId,
      targetGroup: cls ? `${cls.name} (${cls.level})` : '',
      semester,
      month,
      theme,
      subTheme,
      objectives,
      outcomes: {
        agamaMoral: 'Mengagungkan ciptaan Allah dan menjaga lingkungan.',
        jatiDiri: 'Percaya diri dan mandiri.',
        literasiSteam: 'Eksplorasi STEAM dan konsep numerasi dasar.'
      }
    };

    if (editId) {
      updateCurriculumPlan(editId, payload);
    } else {
      addCurriculumPlan(payload);
    }

    resetForm();
    setShowModal(false);
  };

  // Buka modal dalam mode koreksi (isi form dari data yang ada)
  const startEdit = (plan) => {
    setEditId(plan.id);
    setClassId(plan.classId || myClasses[0]?.id || classList[0]?.id || '');
    setSemester(plan.semester || 'Semester 1');
    setMonth(plan.month || '');
    setTheme(plan.theme || '');
    setSubTheme(plan.subTheme || '');
    setObjectivesText((plan.objectives || []).join('\n'));
    setShowModal(true);
  };

  const isStaff = currentUser?.role === 'teacher' || currentUser?.role === 'superadmin';

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
              Kurikulum MBOIS
            </span>
            <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
              Program Kerja 1 Tahun Ajaran
            </h1>
            <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
              Rencana Pembelajaran Tematik KB, TK-A, & TK-B
            </p>
          </div>

          {isStaff && (
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="btn-k btn-k-white btn-k-sm"
              style={{ flexShrink: 0 }}
            >
              <PlusCircle size={16} />
              Tambah
            </button>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {curriculumPlans.map((plan) => (
          <div key={plan.id} className="k-card">
            <div className="k-card-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: '10px' }}>
                <span style={{
                  fontSize: '.68rem',
                  fontWeight: 900,
                  color: '#7B2FBE',
                  background: '#EDE9F8',
                  padding: '4px 10px',
                  borderRadius: 100,
                  textTransform: 'uppercase',
                  letterSpacing: '.04em',
                }}>
                  {plan.targetGroup} • {plan.semester} • Bulan {plan.month}
                </span>
              </div>

              <h3 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#1E1B4B', margin: 0 }}>
                Tema: {plan.theme}
              </h3>
              <p style={{ fontSize: '.85rem', color: '#7B2FBE', fontWeight: 800, margin: '4px 0 14px 0' }}>
                Sub-Tema: {plan.subTheme}
              </p>

              <div style={{ borderTop: '1px solid #F1F0F9', paddingTop: '12px' }}>
                <h4 style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '10px' }}>
                  Tujuan & Target Pembelajaran:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {plan.objectives.map((obj, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: '.85rem', fontWeight: 600, color: '#334155', lineHeight: 1.5 }}>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {isStaff && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
                  <button onClick={() => startEdit(plan)} className="btn-k btn-k-ghost btn-k-sm" style={{ flex: 1 }}>
                    <Pencil size={13} /> Ubah
                  </button>
                  <button
                    onClick={() => deleteCurriculumPlan(plan.id)}
                    className="btn-k btn-k-ghost btn-k-sm"
                    style={{ flex: 1, color: '#DC2626' }}
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── Modal Add Curriculum ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: '#E2E0ED', borderRadius: 4, margin: '0 auto 20px' }} />
            <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#1E1B4B', marginBottom: '20px' }}>
              {editId ? 'Ubah Rencana Kurikulum' : 'Tambah Rencana Kurikulum Baru'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                <div>
                  <label className="k-label">Kelas</label>
                  <select value={classId} onChange={(e) => setClassId(e.target.value)} className="k-select" style={{ padding: '8px 24px 8px 10px', fontSize: '.78rem' }}>
                    {classList.map(cls => (
                      <option key={cls.id} value={cls.id}>{cls.name} ({cls.level})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="k-label">Semester</label>
                  <select value={semester} onChange={(e) => setSemester(e.target.value)} className="k-select" style={{ padding: '8px 24px 8px 10px', fontSize: '.78rem' }}>
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                  </select>
                </div>
                <div>
                  <label className="k-label">Bulan</label>
                  <input type="text" value={month} onChange={(e) => setMonth(e.target.value)} className="k-input" style={{ padding: '8px 10px', fontSize: '.78rem' }} />
                </div>
              </div>

              <div>
                <label className="k-label">Tema Pembelajaran</label>
                <input type="text" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Contoh: Aku Hamba Allah" className="k-input" required />
              </div>

              <div>
                <label className="k-label">Sub-Tema</label>
                <input type="text" value={subTheme} onChange={(e) => setSubTheme(e.target.value)} placeholder="Contoh: Tubuhku Ciptaan Allah" className="k-input" required />
              </div>

              <div>
                <label className="k-label">Target Pembelajaran (1 per baris)</label>
                <textarea rows={3} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} placeholder="Mengenal anggota tubuh...&#10;Melatih motorik halus..." className="k-input" style={{ resize: 'none' }} required />
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="btn-k btn-k-ghost" style={{ flex: 1 }}>Batal</button>
                <button type="submit" className="btn-k btn-k-primary" style={{ flex: 1 }}>{editId ? 'Simpan Perubahan' : 'Simpan Kurikulum'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

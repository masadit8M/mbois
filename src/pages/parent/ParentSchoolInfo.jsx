import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BookOpen, CheckCircle2, Award } from 'lucide-react';
import CommentSection from '../../components/CommentSection';

export default function ParentSchoolInfo() {
  const { curriculumPlans, achievements, schoolGallery } = useApp();
  const [activeTab, setActiveTab] = useState('curriculum');

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Pusat Informasi Sekolah
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          Info &amp; Galeri MBOIS
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Program Kerja, Prestasi Sekolah, & Dokumentasi Galeri
        </p>

        {/* Tab Selector Pills */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
          {[
            { id: 'curriculum', label: 'Kurikulum 1 Tahun' },
            { id: 'achievements', label: `Prestasi (${achievements.length})` },
            { id: 'gallery', label: `Galeri (${schoolGallery.length})` },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '8px 14px',
                borderRadius: '100px',
                fontSize: '.75rem',
                fontWeight: 900,
                border: 'none',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                background: activeTab === t.id ? '#fff' : 'rgba(255,255,255,.2)',
                color: activeTab === t.id ? '#7B2FBE' : '#fff',
                boxShadow: activeTab === t.id ? '0 4px 12px rgba(0,0,0,.1)' : 'none',
                transition: 'all .15s',
                flexShrink: 0,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {/* Tab 1: Kurikulum */}
        {activeTab === 'curriculum' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {curriculumPlans.map((plan) => (
              <div key={plan.id} className="k-card">
                <div className="k-card-body">
                  <span style={{
                    fontSize: '.68rem',
                    fontWeight: 900,
                    color: '#7B2FBE',
                    background: '#EDE9F8',
                    padding: '4px 10px',
                    borderRadius: 100,
                    textTransform: 'uppercase',
                  }}>
                    {plan.targetGroup} • {plan.semester} • Bulan {plan.month}
                  </span>
                  <h3 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#1E1B4B', margin: '8px 0 0 0' }}>
                    Tema: {plan.theme}
                  </h3>
                  <p style={{ fontSize: '.85rem', color: '#EE43A6', fontWeight: 800, margin: '2px 0 12px 0' }}>
                    Sub-tema: {plan.subTheme}
                  </p>

                  <div style={{ borderTop: '1px solid #F1F0F9', paddingTop: '12px' }}>
                    <h4 style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '8px' }}>
                      Tujuan & Target Pembelajaran:
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {plan.objectives.map((obj, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span style={{ fontSize: '.85rem', fontWeight: 600, color: '#334155', lineHeight: 1.5 }}>{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Prestasi */}
        {activeTab === 'achievements' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {achievements.map((ach) => (
              <div key={ach.id} className="k-card">
                <div style={{ position: 'relative', overflow: 'hidden', height: '180px' }}>
                  <img src={ach.trophyPhoto} alt={ach.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{
                    position: 'absolute', top: 12, left: 12,
                    background: 'rgba(0,0,0,.5)', backdropFilter: 'blur(4px)',
                    color: '#fff', fontSize: '.65rem', fontWeight: 900,
                    padding: '4px 10px', borderRadius: 100, textTransform: 'uppercase',
                  }}>
                    {ach.category} • {ach.date}
                  </span>
                </div>
                <div className="k-card-body">
                  <h3 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#1E1B4B', margin: 0 }}>{ach.title}</h3>
                  <p style={{ fontSize: '.85rem', color: '#7B2FBE', fontWeight: 800, margin: '4px 0 0 0' }}>Peraih: {ach.winnerName}</p>
                  <p style={{ fontSize: '.88rem', color: '#475569', fontWeight: 600, marginTop: '8px', lineHeight: 1.6 }}>{ach.description}</p>
                  <CommentSection targetId={ach.id} targetType="achievement" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Galeri Cloud */}
        {activeTab === 'gallery' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            {schoolGallery.map((gal) => (
              <div key={gal.id} className="k-card">
                <div style={{ position: 'relative', overflow: 'hidden', height: '130px' }}>
                  <img src={gal.mediaUrl} alt={gal.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{
                    position: 'absolute', top: 8, left: 8,
                    background: 'rgba(0,0,0,.5)', backdropFilter: 'blur(4px)',
                    color: '#fff', fontSize: '.6rem', fontWeight: 900,
                    padding: '3px 8px', borderRadius: 100, textTransform: 'uppercase',
                  }}>
                    {gal.category}
                  </span>
                </div>
                <div style={{ padding: '10px 12px' }}>
                  <p style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {gal.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

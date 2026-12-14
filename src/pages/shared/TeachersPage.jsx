import React from 'react';
import { useApp } from '../../context/AppContext';
import { Users, GraduationCap, Phone } from 'lucide-react';

export default function TeachersPage() {
  const { teachers } = useApp();

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Profil Tim Pendidik
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          Direktori Guru &amp; Staf PAUD MBOIS
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Kepala Sekolah, Wali Kelas, dan Guru Pengajar MBOIS PAUD
        </p>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {teachers.map((t) => (
          <div key={t.id} className="k-card">
            <div className="k-card-body">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <img
                  src={t.photo}
                  alt={t.name}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 18,
                    objectFit: 'cover',
                    border: '2px solid #EDE9F8',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{
                    fontSize: '.65rem',
                    fontWeight: 900,
                    color: '#7B2FBE',
                    background: '#EDE9F8',
                    padding: '3px 8px',
                    borderRadius: 100,
                    textTransform: 'uppercase',
                  }}>
                    {t.class}
                  </span>
                  <h3 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '4px 0 0 0' }}>
                    {t.name}
                  </h3>
                  <p style={{ fontSize: '.78rem', color: '#EE43A6', fontWeight: 800, margin: '2px 0 0 0' }}>
                    {t.roleTitle}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '.72rem', color: '#64748B', fontWeight: 700, marginTop: 4 }}>
                    <GraduationCap size={14} color="#7B2FBE" />
                    <span>{t.education}</span>
                  </div>
                </div>
              </div>

              {/* Motto */}
              <div style={{ background: '#F8F7FC', padding: '12px', borderRadius: 14, marginTop: '12px', border: '1px solid #EDE9F8' }}>
                <span style={{ fontSize: '.68rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                  Motto Pendidik:
                </span>
                <p style={{ fontSize: '.82rem', color: '#334155', fontWeight: 600, fontStyle: 'italic', margin: 0 }}>
                  "{t.motto}"
                </p>
              </div>

              {/* Phone */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '.78rem', color: '#059669', fontWeight: 800, marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #F1F0F9' }}>
                <Phone size={14} />
                <span>{t.phone}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

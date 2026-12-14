import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import CommentSection from '../../components/CommentSection';
import { PLACEHOLDER_MEDIA } from '../../utils/mediaUtils';

const CATEGORIES = ['Semua', 'KBM', 'Prestasi', 'Peristiwa'];
const categoryColor = {
  KBM: { color: '#7B2FBE', bg: '#EDE9F8' },
  Prestasi: { color: '#059669', bg: '#D1FAE5' },
  Peristiwa: { color: '#d97706', bg: '#FEF3C7' },
};

export default function ParentDocumentation() {
  const { selectedChild, documentation, teachers } = useApp();
  const [activeCat, setActiveCat] = useState('Semua');
  const [openDoc, setOpenDoc] = useState(null);

  if (!selectedChild) return null;

  const childDocs = documentation
    .filter(d => (d.childIds || []).includes(selectedChild.id))
    .filter(d => activeCat === 'Semua' || d.category === activeCat)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          MBOIS • Dokumentasi Kegiatan
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          📸 Buku Kenangan Ananda
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Momen kegiatan {selectedChild.name} di {selectedChild.class} — {childDocs.length} kenangan tercatat
        </p>

        {/* Category filter pills */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '16px', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              style={{
                padding: '8px 14px',
                borderRadius: '100px',
                fontSize: '.75rem',
                fontWeight: 900,
                border: 'none',
                cursor: 'pointer',
                background: activeCat === cat ? '#fff' : 'rgba(255,255,255,.2)',
                color: activeCat === cat ? '#7B2FBE' : '#fff',
                boxShadow: activeCat === cat ? '0 4px 12px rgba(0,0,0,.1)' : 'none',
                transition: 'all .2s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Gallery Grid ── */}
      <div className="section-body">
        {childDocs.length === 0 ? (
          <div className="k-card">
            <div className="k-card-body" style={{ textAlign: 'center', padding: '32px 16px' }}>
              <p style={{ fontSize: '2rem', margin: 0 }}>📷</p>
              <p style={{ fontSize: '.88rem', color: '#64748B', fontWeight: 600, marginTop: '8px', marginBottom: 0 }}>
                Belum ada dokumentasi {activeCat !== 'Semua' ? `kategori ${activeCat}` : ''} untuk ananda.
                Wali kelas akan mengunggah momen kegiatan di sini.
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            {childDocs.map(doc => {
              const teacher = teachers.find(t => t.id === doc.teacherId);
              const catStyle = categoryColor[doc.category] || categoryColor.KBM;
              return (
                <div key={doc.id} className="k-card" style={{ overflow: 'hidden' }}>
                  <div onClick={() => setOpenDoc(doc)} style={{ position: 'relative', cursor: 'pointer' }}>
                    <img src={doc.mediaUrl || PLACEHOLDER_MEDIA} alt={doc.caption} loading="lazy" decoding="async" style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />
                    <span style={{
                      position: 'absolute', top: 8, left: 8,
                      background: catStyle.bg, color: catStyle.color,
                      fontSize: '.58rem', fontWeight: 900, padding: '3px 8px', borderRadius: 100, textTransform: 'uppercase',
                    }}>
                      {doc.category}
                    </span>
                  </div>
                  <div className="k-card-body" style={{ padding: '10px 12px' }}>
                    <p style={{ fontSize: '.75rem', fontWeight: 700, color: '#334155', margin: 0, lineHeight: 1.4 }}>
                      {doc.caption}
                    </p>
                    <p style={{ fontSize: '.62rem', fontWeight: 800, color: '#94A3B8', margin: '6px 0 0 0' }}>
                      {doc.date} • {teacher?.name?.split(',')[0] || 'Guru'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Detail Modal (dengan komentar) ── */}
      {openDoc && (
        <div className="modal-overlay" onClick={() => setOpenDoc(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ width: 40, height: 4, background: '#E2E0ED', borderRadius: 4, margin: '0 auto 16px' }} />
            <img src={openDoc.mediaUrl || PLACEHOLDER_MEDIA} alt={openDoc.caption} decoding="async" style={{ width: '100%', borderRadius: 16, objectFit: 'cover', maxHeight: 300 }} />
            <span style={{
              display: 'inline-block', marginTop: 12,
              background: (categoryColor[openDoc.category] || categoryColor.KBM).bg,
              color: (categoryColor[openDoc.category] || categoryColor.KBM).color,
              fontSize: '.65rem', fontWeight: 900, padding: '4px 10px', borderRadius: 100, textTransform: 'uppercase',
            }}>
              {openDoc.category} • {openDoc.date}
            </span>
            <p style={{ fontSize: '.9rem', fontWeight: 600, color: '#334155', marginTop: '8px', lineHeight: 1.5 }}>
              {openDoc.caption}
            </p>
            <CommentSection targetId={openDoc.id} targetType="documentation" />
            <button onClick={() => setOpenDoc(null)} className="btn-k btn-k-ghost" style={{ width: '100%', marginTop: '12px' }}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

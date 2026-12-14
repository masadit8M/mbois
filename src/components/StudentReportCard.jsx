import React from 'react';
import { Printer, Award, BookOpen, Heart, Activity, Star, Sparkles, Sprout } from 'lucide-react';

export default function StudentReportCard({ child, report, teacher }) {
  if (!child) return null;

  const handlePrint = () => {
    window.print();
  };

  const getBadgeInfo = (grade) => {
    switch (grade) {
      case 'BSB': 
        return { label: 'Berkembang Sangat Baik (BSB)', bg: '#D1FAE5', color: '#065F46' };
      case 'BSH': 
        return { label: 'Berkembang Sesuai Harapan (BSH)', bg: '#DBEAFE', color: '#1E40AF' };
      case 'MB':  
        return { label: 'Mulai Berkembang (MB)', bg: '#FEF3C7', color: '#92400E' };
      case 'BB':  
        return { label: 'Belum Berkembang (BB)', bg: '#FEE2E2', color: '#991B1B' };
      default:    
        return { label: grade, bg: '#F1F5F9', color: '#334155' };
    }
  };

  const summary = report?.evaluationsSummary || {
    agamaMoral: { grade: 'BSB', description: 'Mampu berdoa sebelum & sesudah aktivitas, hafal 5 surah pendek, serta mempraktikkan gerakan wudhu yang tertib.' },
    jatiDiri: { grade: 'BSH', description: 'Mandiri memakai sepatu, mencuci tangan sebelum makan, serta bersosialisasi dan berbagi mainan di kelas.' },
    literasiSteam: { grade: 'BSB', description: 'Sangat antusias mengamati percobaan sains sederhana, membilang 1-20, serta mahir berkreasi memadukan warna.' },
    fisikMotorik: { grade: 'BSH', description: 'Motorik halus lentur saat menggunting & menempel. Motorik kasar lincah saat melompat dan senam pagi.' }
  };

  return (
    <div className="k-card">
      <div className="k-card-body">
        {/* Header Rapor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingBottom: '16px', borderBottom: '1px solid #EDE9F8' }}>
          <img
            src={child.photo || 'https://images.unsplash.com/photo-1543332164-6e82f355badc?w=150&auto=format&fit=crop&q=80'}
            alt={child.name}
            style={{ width: 64, height: 64, borderRadius: 20, objectFit: 'cover', border: '2px solid #EDE9F8', flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: '.65rem', fontWeight: 900, color: '#7B2FBE', background: '#EDE9F8', padding: '3px 8px', borderRadius: 100, textTransform: 'uppercase' }}>
              RAPOR PERKEMBANGAN PAUD
            </span>
            <h2 style={{ fontWeight: 900, fontSize: '1.2rem', color: '#1E1B4B', margin: '4px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {child.name}
            </h2>
            <p style={{ fontSize: '.75rem', color: '#64748B', fontWeight: 700, margin: '2px 0 0 0' }}>
              Kelas: {child.class} • Usia: {child.age} • TA {report?.academicYear || '2025/2026'}
            </p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="btn-k btn-k-ghost btn-k-sm"
          style={{ width: '100%', margin: '14px 0' }}
        >
          <Printer size={16} />
          Cetak / Export Rapor PDF
        </button>

        {/* Capaian Pembelajaran Domains */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
          <h3 style={{ fontSize: '.75rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', margin: 0 }}>
            Capaian Elemen Kurikulum Merdeka PAUD
          </h3>

          {[
            { key: 'agamaMoral', title: '1. Nilai Agama & Budi Pekerti', icon: <Heart size={16} color="#EE43A6" /> },
            { key: 'jatiDiri', title: '2. Jati Diri & Kemandirian', icon: <Activity size={16} color="#7B2FBE" /> },
            { key: 'literasiSteam', title: '3. Literasi, Matematika & STEAM', icon: <BookOpen size={16} color="#10b981" /> }
          ].map(({ key, title, icon }) => {
            const item = summary[key];
            const badge = getBadgeInfo(item?.grade || 'BSB');

            return (
              <div key={key} style={{ background: '#F8F7FC', padding: '14px', borderRadius: 16, border: '1px solid #EDE9F8' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {icon}
                    <span style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B' }}>{title}</span>
                  </div>
                </div>
                <span style={{
                  display: 'inline-block',
                  fontSize: '.72rem',
                  fontWeight: 900,
                  padding: '3px 10px',
                  borderRadius: 100,
                  background: badge.bg,
                  color: badge.color,
                  marginBottom: '8px',
                }}>
                  {badge.label}
                </span>
                <p style={{ fontSize: '.82rem', color: '#475569', fontWeight: 600, margin: 0, lineHeight: 1.5 }}>
                  {item?.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Catatan Guru */}
        <div style={{ background: '#FAF5FF', padding: '14px', borderRadius: 16, border: '1px solid #F3E8FF', marginTop: '16px' }}>
          <span style={{ fontSize: '.7rem', fontWeight: 900, color: '#7B2FBE', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
            Catatan Guru & Rekomendasi:
          </span>
          <p style={{ fontSize: '.85rem', color: '#334155', fontWeight: 600, fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
            "{report?.teacherNotes || 'Azzam tumbuh menjadi pribadi yang santun, aktif, dan kritis. Pertahankan semangat belajarnya!'}"
          </p>
        </div>
      </div>
    </div>
  );
}

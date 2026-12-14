import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { buildAutomatedChildReport } from '../../utils/curriculumFormat';
import CommentSection from '../../components/CommentSection';
import {
  Sparkles, FileText, Image as ImageIcon, User, Calendar, Star, ArrowRight, Megaphone
} from 'lucide-react';

export default function ParentDashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    childrenList,
    selectedChild,
    setSelectedChildId,
    cpElements,
    kktpCriteria,
    indicators,
    rpmPlans,
    assessments,
    dailyReports,
    attendances,
    parentResponses,
    comments,
    broadcasts,
  } = useApp();

  const myParentId = currentUser?.userId || currentUser?.id;
  const myChildren = useMemo(() => {
    const ids = currentUser?.childIds || [];
    const list = childrenList.filter(c => ids.includes(c.id) || c.parentId === myParentId);
    return list.length > 0 ? list : (selectedChild ? [selectedChild] : childrenList.slice(0, 1));
  }, [childrenList, currentUser, myParentId, selectedChild]);

  const activeChild = useMemo(() => {
    return myChildren.find(c => c.id === selectedChild?.id) || myChildren[0] || null;
  }, [myChildren, selectedChild]);

  const [feedFilter, setFeedFilter] = useState('ALL'); // 'ALL' | 'karya' | 'ceklis' | 'anekdot'

  const cpMap = useMemo(() => new Map(cpElements.map(c => [c.id, c])), [cpElements]);
  const indicatorMap = useMemo(() => new Map(indicators.map(i => [i.id, i])), [indicators]);
  const kktpMap = useMemo(() => new Map(kktpCriteria.map(k => [k.id, k])), [kktpCriteria]);

  const today = new Date().toISOString().split('T')[0];
  const todayAtt = useMemo(() => {
    if (!activeChild) return null;
    return attendances.find(a => a.childId === activeChild.id && a.date === today);
  }, [attendances, activeChild, today]);

  // RPM Minggu Ini untuk Kelas Ananda
  const activeRpm = useMemo(() => {
    if (!activeChild) return rpmPlans[0] || null;
    return (
      rpmPlans.find(r => r.classId === activeChild.classId && r.status === 'approved') ||
      rpmPlans.find(r => r.classId === activeChild.classId) ||
      rpmPlans[0] ||
      null
    );
  }, [rpmPlans, activeChild]);

  // Ringkasan Capaian Otomatis Ananda
  const liveSummary = useMemo(() => {
    if (!activeChild) return null;
    return buildAutomatedChildReport({
      child: activeChild,
      cpElements,
      indicators,
      kktpCriteria,
      assessments,
      attendances,
      parentResponses,
      comments,
    });
  }, [activeChild, cpElements, indicators, kktpCriteria, assessments, attendances, parentResponses, comments]);

  // Feed Update Perkembangan Anak dari Guru (Hasil Asesmen)
  const childFeed = useMemo(() => {
    if (!activeChild) return [];
    return assessments
      .filter(a => a.childId === activeChild.id && a.shareToParent !== false)
      .filter(a => {
        if (feedFilter === 'ALL') return true;
        if (feedFilter === 'karya') return a.type === 'karya' || a.type === 'foto-berseri';
        return a.type === feedFilter;
      })
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [assessments, activeChild, feedFilter]);

  const childDailyNotes = useMemo(() => {
    if (!activeChild) return [];
    return dailyReports
      .filter(d => d.childId === activeChild.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .slice(0, 2);
  }, [dailyReports, activeChild]);

  if (!activeChild) {
    return (
      <div className="section-body">
        <div className="k-card p-8 text-center text-sm font-bold text-slate-500">
          Data ananda belum ditautkan ke akun Orang Tua ini.
        </div>
      </div>
    );
  }

  const labelInstrument = (type) => {
    if (type === 'karya') return '🎨 Hasil Karya';
    if (type === 'foto-berseri') return '📸 Foto Berseri';
    if (type === 'anekdot') return '📝 Catatan Anekdot';
    return '✅ Ceklis Capaian';
  };

  return (
    <div className="pb-6">
      {/* ── Header Profil Ananda ── */}
      <div className="page-header">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src={activeChild.photo}
              alt={activeChild.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/80 shadow-md flex-shrink-0"
            />
            <div>
              <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
                MBOIS • Dashboard Perkembangan Ananda
              </span>
              <h1 className="text-white font-black text-xl sm:text-2xl leading-tight">
                {activeChild.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-bold text-pink-100">
                <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-white">
                  {activeChild.className || activeChild.class}
                </span>
                <span>• {activeChild.age || '5 Tahun'}</span>
                <span>• TB {activeChild.heightCm || 105} cm / BB {activeChild.weightKg || 17} kg</span>
                <span className="bg-emerald-400/30 border border-emerald-200/40 px-2.5 py-0.5 rounded-full text-white">
                  Hari ini: {todayAtt?.status || 'Hadir'}
                </span>
              </div>
            </div>
          </div>

          {myChildren.length > 1 && (
            <select
              value={activeChild.id}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="k-select bg-white/95 text-xs font-black w-auto py-2"
            >
              {myChildren.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="section-body">
        {/* ── Pintasan Cepat Menu Tetap Orang Tua ── */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/reports?childId=${activeChild.id}`)}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <FileText size={18} className="text-purple-700" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Laporan Rapor</div>
            <div className="text-[10px] font-semibold text-slate-500">Capaian otomatis</div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/students')}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <User size={18} className="text-sky-600" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Data Siswa</div>
            <div className="text-[10px] font-semibold text-slate-500">Profil & TB/BB</div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/gallery')}
            className="k-card p-3 text-left hover:border-purple-300 transition-all"
          >
            <ImageIcon size={18} className="text-pink-600" />
            <div className="font-black text-xs text-slate-900 mt-1.5">Galeri Sekolah</div>
            <div className="text-[10px] font-semibold text-slate-500">Foto kegiatan</div>
          </button>
        </div>

        {/* ── 1. Fokus Belajar Minggu Ini (Terhubung dari RPM Guru) ── */}
        {activeRpm && (
          <div className="k-card p-4 bg-gradient-to-br from-purple-50 via-white to-pink-50 border border-purple-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-purple-800 text-xs font-black uppercase">
                <Calendar size={15} />
                <span>Kegiatan Minggu Ini (Minggu ke-{activeRpm.weekNumber})</span>
              </div>
              <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                RPM Wali Kelas
              </span>
            </div>

            <div>
              <h2 className="font-black text-sm sm:text-base text-slate-900">
                Tema: {activeRpm.theme} {activeRpm.subTheme ? `— ${activeRpm.subTheme}` : ''}
              </h2>
              {activeRpm.activities && (
                <p className="text-xs font-semibold text-slate-600 mt-1 whitespace-pre-line">
                  {activeRpm.activities}
                </p>
              )}
            </div>

            {(activeRpm.indicatorIds || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeRpm.indicatorIds.map((id) => {
                  const ind = indicatorMap.get(id);
                  if (!ind) return null;
                  const cp = cpMap.get(ind.cpId);
                  return (
                    <span
                      key={id}
                      style={{ background: cp?.bg || '#F3E8FF', color: cp?.color || '#7B2FBE' }}
                      className="text-[10px] font-extrabold px-2.5 py-1 rounded-full"
                    >
                      🎯 {ind.text}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── 2. Ringkasan Capaian 3 Elemen Kurikulum Merdeka Ananda ── */}
        {liveSummary && (
          <div className="k-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles size={16} className="text-purple-700" />
                <h2 className="font-black text-sm text-slate-900">
                  Ringkasan Perkembangan {activeChild.nickname || activeChild.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/reports?childId=${activeChild.id}`)}
                className="text-xs font-black text-purple-700 inline-flex items-center gap-1 hover:underline"
              >
                Buka e-Rapor <ArrowRight size={13} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {liveSummary.elementSummaries.map((el) => (
                <div
                  key={el.cpId}
                  style={{ background: el.bg }}
                  className="rounded-2xl p-3 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase" style={{ color: el.color }}>
                      {el.shortName}
                    </span>
                    <span
                      style={{ background: el.color }}
                      className="text-white text-[10px] font-black px-2 py-0.5 rounded-full"
                    >
                      {el.grade === 'BB' ? 'BM' : el.grade}
                    </span>
                  </div>
                  <div className="font-black text-xs text-slate-900">{el.kktpLabel}</div>
                  <div className="text-[10px] font-semibold text-slate-600">
                    {el.evidenceCount} rekaman pengamatan guru
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── 3. Linimasa Update Perkembangan & Hasil Karya dari Guru ── */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-black text-base text-slate-900">
              🌟 Update Perkembangan & Hasil Asesmen Ananda ({childFeed.length})
            </h2>
            <div className="flex gap-1.5 overflow-x-auto">
              {[
                { key: 'ALL', label: 'Semua' },
                { key: 'karya', label: '🎨 Karya & Foto' },
                { key: 'ceklis', label: '✅ Ceklis KKTP' },
                { key: 'anekdot', label: '📝 Anekdot' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFeedFilter(f.key)}
                  className={`px-3 py-1 rounded-full text-xs font-black whitespace-nowrap ${
                    feedFilter === f.key
                      ? 'bg-purple-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {childFeed.length === 0 ? (
            <div className="k-card p-8 text-center text-xs font-bold text-slate-500">
              Belum ada kiriman asesmen pada kategori ini.
            </div>
          ) : (
            childFeed.map((item) => {
              const kktp = kktpMap.get(item.score === 'BM' ? 'BB' : item.score);
              return (
                <div key={item.id} className="k-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-purple-100 text-purple-800">
                        {labelInstrument(item.type)}
                      </span>
                      {kktp && (
                        <span
                          style={{ background: kktp.bg, color: kktp.color }}
                          className="px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1"
                        >
                          <Star size={11} fill="currentColor" /> {kktp.fullLabel || kktp.label}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-400">{item.date}</span>
                  </div>

                  {/* Foto Karya / Foto Berseri */}
                  {item.mediaUrls?.length > 0 && (
                    <div className={`grid gap-2 ${item.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {item.mediaUrls.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Dokumentasi ${activeChild.nickname}`}
                          className="w-full max-h-72 object-cover rounded-2xl border border-slate-100"
                        />
                      ))}
                    </div>
                  )}

                  {/* Indikator yang Dicapai */}
                  {(item.indicatorIds?.length > 0 || item.items?.length > 0) && (
                    <div className="flex flex-wrap gap-1.5">
                      {(item.indicatorIds?.length
                        ? item.indicatorIds
                        : item.items.map(x => x.indicatorId)
                      ).map((indId, idx) => {
                        const ind = indicatorMap.get(indId);
                        if (!ind) return null;
                        const cp = cpMap.get(ind.cpId);
                        return (
                          <span
                            key={`${indId}-${idx}`}
                            style={{ background: cp?.bg || '#F3E8FF', color: cp?.color || '#7B2FBE' }}
                            className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg"
                          >
                            ✓ {ind.text}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Catatan Pengamatan Guru */}
                  {item.notes && (
                    <div className="bg-slate-50 rounded-2xl p-3.5 text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                      “{item.notes}”
                    </div>
                  )}

                  {/* Respon Interaktif Orang Tua (Emoji & Komentar langsung masuk ke Guru & Rapor) */}
                  <CommentSection
                    targetId={item.id}
                    targetType="assessment"
                    title="Beri Apresiasi & Tanggapan Ayah/Bunda"
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Catatan Harian Tambahan (Bila Ada) */}
        {childDailyNotes.length > 0 && (
          <div className="k-card p-4 space-y-2.5">
            <h3 className="font-black text-sm text-slate-900">📒 Catatan Rutinitas Harian</h3>
            {childDailyNotes.map((dr) => (
              <div key={dr.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                <div className="flex items-center justify-between font-black text-slate-800">
                  <span>Mood: {dr.mood}</span>
                  <span className="text-slate-400">{dr.date}</span>
                </div>
                {dr.activities && <p className="font-semibold text-slate-600">{dr.activities}</p>}
                {dr.teacherNotes && <p className="font-bold text-purple-800">Pesan Guru: {dr.teacherNotes}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Pengumuman Sekolah */}
        {broadcasts.length > 0 && (
          <div className="k-card p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Megaphone size={16} className="text-pink-600" />
              <h3 className="font-black text-sm text-slate-900">Info & Pengumuman Sekolah</h3>
            </div>
            {broadcasts.slice(0, 2).map((bc) => (
              <div key={bc.id} className="p-3 rounded-xl bg-pink-50/50 border border-pink-100 text-xs">
                <div className="font-black text-slate-900">{bc.title}</div>
                <p className="font-semibold text-slate-600 mt-0.5">{bc.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

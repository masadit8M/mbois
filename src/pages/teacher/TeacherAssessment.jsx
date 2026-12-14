import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import MediaPicker from '../../components/MediaPicker';
import CommentSection from '../../components/CommentSection';
import {
  CheckCircle2, FileText, Palette, Camera, Users, User, Sparkles,
  Trash2, ArrowRight, CheckSquare, Square, Star
} from 'lucide-react';

const INSTRUMENT_TABS = [
  { key: 'ceklis', label: 'Ceklis KKTP', emoji: '✅', icon: CheckCircle2, desc: '1-Tap skala KKTP per indikator' },
  { key: 'anekdot', label: 'Catatan Anekdot', emoji: '📝', icon: FileText, desc: 'Cerita peristiwa bermakna anak' },
  { key: 'karya', label: 'Hasil Karya', emoji: '🎨', icon: Palette, desc: 'Foto karya anak & celotehnya' },
  { key: 'foto-berseri', label: 'Foto Berseri', emoji: '📸', icon: Camera, desc: 'Rangkaian 2–4 foto proses belajar' },
];

const QUICK_ANECDOTE_PHRASES = [
  'Ananda berinisiatif membantu teman merapikan alat bermain tanpa diminta.',
  'Ananda tekun menyelesaikan projek karya sampai tuntas dan berani menceritakan hasilnya.',
  'Ananda menunjukkan rasa ingin tahu tinggi saat mengamati perubahan warna/benda.',
];

export default function TeacherAssessment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRpmId = searchParams.get('rpmId') || '';
  const initialChildId = searchParams.get('childId') || '';

  const {
    classList,
    myClasses,
    childrenList,
    rpmPlans,
    cpElements,
    kktpCriteria,
    indicators,
    assessments,
    addAssessment,
    saveBulkChecklist,
    deleteAssessment,
  } = useApp();

  const availableClasses = myClasses?.length > 0 ? myClasses : classList;

  const [mainTab, setMainTab] = useState('input'); // 'input' | 'results'
  const [selectedClassId, setSelectedClassId] = useState(availableClasses[0]?.id || 'ALL');
  const [sourceMode, setSourceMode] = useState(initialRpmId || rpmPlans.length > 0 ? 'rpm' : 'all');
  const [selectedRpmId, setSelectedRpmId] = useState(initialRpmId || rpmPlans[0]?.id || '');

  // Instrumen aktif
  const [instrument, setInstrument] = useState('ceklis');
  const [ceklisMode, setCeklisMode] = useState(initialChildId ? 'single' : 'bulk'); // 'bulk' | 'single'
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  // State Siswa & Indikator
  const classStudents = useMemo(() => {
    if (!selectedClassId || selectedClassId === 'ALL') return childrenList;
    return childrenList.filter(c => c.classId === selectedClassId);
  }, [childrenList, selectedClassId]);

  const [childId, setChildId] = useState(initialChildId || '');
  useEffect(() => {
    if (initialChildId) {
      const ch = childrenList.find(c => c.id === initialChildId);
      if (ch?.classId) setSelectedClassId(ch.classId);
      setChildId(initialChildId);
    } else if (!childId && classStudents[0]?.id) {
      setChildId(classStudents[0].id);
    }
  }, [initialChildId, classStudents, childId, childrenList]);

  useEffect(() => {
    if (initialRpmId) {
      const found = rpmPlans.find(r => r.id === initialRpmId);
      if (found) {
        setSelectedRpmId(found.id);
        setSourceMode('rpm');
        if (found.classId) setSelectedClassId(found.classId);
      }
    }
  }, [initialRpmId, rpmPlans]);

  const cpMap = useMemo(() => new Map(cpElements.map(c => [c.id, c])), [cpElements]);
  const indicatorMap = useMemo(() => new Map(indicators.map(i => [i.id, i])), [indicators]);
  const kktpMap = useMemo(() => new Map(kktpCriteria.map(k => [k.id, k])), [kktpCriteria]);

  const activeRpm = useMemo(
    () => rpmPlans.find(r => r.id === selectedRpmId) || null,
    [rpmPlans, selectedRpmId]
  );

  const activeIndicators = useMemo(() => {
    if (sourceMode === 'rpm' && activeRpm?.indicatorIds?.length) {
      return activeRpm.indicatorIds.map(id => indicatorMap.get(id)).filter(Boolean);
    }
    return indicators;
  }, [sourceMode, activeRpm, indicators, indicatorMap]);

  // State Ceklis Massal (1 Indikator -> Semua Siswa)
  const [bulkIndicatorId, setBulkIndicatorId] = useState('');
  const [bulkScores, setBulkScores] = useState({});
  const [bulkNotes, setBulkNotes] = useState({});

  useEffect(() => {
    if (activeIndicators.length > 0 && !activeIndicators.some(i => i.id === bulkIndicatorId)) {
      setBulkIndicatorId(activeIndicators[0].id);
    }
  }, [activeIndicators, bulkIndicatorId]);

  // State Ceklis Per Siswa (1 Siswa -> Banyak Indikator)
  const [singleScores, setSingleScores] = useState({});

  // State Anekdot / Hasil Karya / Foto Berseri
  const [checkedIndIds, setCheckedIndIds] = useState([]);
  const [overallScore, setOverallScore] = useState('BSH');
  const [notes, setNotes] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [shareToParent, setShareToParent] = useState(true);
  const [alsoAddToGallery, setAlsoAddToGallery] = useState(true);
  const [saving, setSaving] = useState(false);

  // State Filter Tab Hasil Asesmen
  const [filterStudentId, setFilterStudentId] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');

  const toggleCheckedInd = (id) => {
    setCheckedIndIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  // Simpan Ceklis Massal Kelas
  const handleSaveBulk = () => {
    const indObj = indicatorMap.get(bulkIndicatorId);
    if (!indObj) return;
    const savedCount = saveBulkChecklist({
      indicator: indObj,
      classId: selectedClassId === 'ALL' ? null : selectedClassId,
      rpmId: sourceMode === 'rpm' ? activeRpm?.id : null,
      date,
      scoresByChildId: bulkScores,
      notesByChildId: bulkNotes,
    });
    if (savedCount > 0) {
      setBulkScores({});
      setBulkNotes({});
      setMainTab('results');
    }
  };

  // Simpan Ceklis Per Siswa
  const handleSaveSingleChecklist = async () => {
    if (!childId) {
      alert('Pilih nama siswa terlebih dahulu.');
      return;
    }
    const entries = Object.entries(singleScores).filter(([, sc]) => !!sc);
    if (entries.length === 0) {
      alert('Klik minimal 1 level KKTP pada indikator di bawah.');
      return;
    }
    setSaving(true);
    const items = entries.map(([indId, score]) => {
      const ind = indicatorMap.get(indId);
      return {
        indicatorId: indId,
        cpId: ind?.cpId || null,
        tpId: ind?.tpId || null,
        score,
      };
    });
    const cpIds = [...new Set(items.map(i => i.cpId).filter(Boolean))];
    const tpIds = [...new Set(items.map(i => i.tpId).filter(Boolean))];
    const indicatorIds = items.map(i => i.indicatorId);
    const rankOrder = { BB: 1, MB: 2, BSH: 3, BSB: 4 };
    const topScore = items.reduce((best, cur) => (rankOrder[cur.score] > (rankOrder[best] || 0) ? cur.score : best), 'BSH');

    const childObj = childrenList.find(c => c.id === childId);
    await addAssessment({
      childId,
      classId: childObj?.classId || (selectedClassId === 'ALL' ? null : selectedClassId),
      rpmId: sourceMode === 'rpm' ? activeRpm?.id : null,
      date,
      type: 'ceklis',
      score: topScore,
      notes: notes.trim() || `Ceklis perkembangan ${items.length} indikator harian.`,
      items,
      cpIds,
      tpIds,
      indicatorIds,
      mediaFiles: [],
      shareToParent,
    });
    setSaving(false);
    setSingleScores({});
    setNotes('');
    setMainTab('results');
  };

  // Simpan Anekdot / Hasil Karya / Foto Berseri
  const handleSaveNarrativeInstrument = async (e) => {
    e.preventDefault();
    if (!childId) {
      alert('Pilih nama siswa terlebih dahulu.');
      return;
    }
    if (checkedIndIds.length === 0 && activeIndicators.length > 0) {
      alert('Centang minimal 1 kartu indikator yang diamati.');
      return;
    }
    if (!notes.trim()) {
      alert('Tuliskan catatan pengamatan / deskripsi karya anak.');
      return;
    }
    setSaving(true);
    const items = checkedIndIds.map(indId => {
      const ind = indicatorMap.get(indId);
      return {
        indicatorId: indId,
        cpId: ind?.cpId || null,
        tpId: ind?.tpId || null,
        score: overallScore,
      };
    });
    const cpIds = [...new Set(items.map(i => i.cpId).filter(Boolean))];
    const tpIds = [...new Set(items.map(i => i.tpId).filter(Boolean))];
    const childObj = childrenList.find(c => c.id === childId);

    await addAssessment({
      childId,
      classId: childObj?.classId || (selectedClassId === 'ALL' ? null : selectedClassId),
      rpmId: sourceMode === 'rpm' ? activeRpm?.id : null,
      date,
      type: instrument,
      score: overallScore,
      notes: notes.trim(),
      items,
      cpIds,
      tpIds,
      indicatorIds: checkedIndIds,
      mediaFiles,
      shareToParent,
      alsoAddToGallery: (instrument === 'karya' || instrument === 'foto-berseri') && alsoAddToGallery,
    });

    setSaving(false);
    setCheckedIndIds([]);
    setNotes('');
    setMediaFiles([]);
    setMainTab('results');
  };

  // Data Hasil Asesmen Terfilter
  const filteredAssessments = useMemo(() => {
    return assessments
      .filter((a) => {
        if (selectedClassId !== 'ALL') {
          const ch = childrenList.find(c => c.id === a.childId);
          if (a.classId && a.classId !== selectedClassId && ch?.classId !== selectedClassId) return false;
        }
        if (filterStudentId !== 'ALL' && a.childId !== filterStudentId) return false;
        if (filterType !== 'ALL' && a.type !== filterType) return false;
        return true;
      })
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [assessments, selectedClassId, filterStudentId, filterType, childrenList]);

  // Statistik Ringkas KKTP pada Hasil Asesmen
  const stats = useMemo(() => {
    const counts = { BSB: 0, BSH: 0, MB: 0, BB: 0 };
    filteredAssessments.forEach((a) => {
      if (a.items?.length) {
        a.items.forEach((it) => {
          const k = it.score === 'BM' ? 'BB' : it.score;
          if (counts[k] !== undefined) counts[k] += 1;
        });
      } else if (a.score) {
        const k = a.score === 'BM' ? 'BB' : a.score;
        if (counts[k] !== undefined) counts[k] += 1;
      }
    });
    return counts;
  }, [filteredAssessments]);

  const typeBadge = (type) => {
    const found = INSTRUMENT_TABS.find(t => t.key === type);
    return found ? `${found.emoji} ${found.label}` : type;
  };

  return (
    <div className="pb-6">
      {/* ── Header Halaman ── */}
      <div className="page-header">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
              Ruang Kerja Guru • Terhubung ke RPM, Ortu & Laporan
            </span>
            <h1 className="text-white font-black text-xl sm:text-2xl leading-tight mt-1">
              2. Asesmen & Hasil Asesmen Siswa
            </h1>
            <p className="text-pink-100 text-xs font-semibold mt-1">
              Ceklis KKTP 1-Tap, Catatan Anekdot, Hasil Karya & Foto Berseri — otomatis ditarik ke Laporan e-Rapor dan Dashboard Orang Tua.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="btn-k btn-k-white btn-k-sm"
          >
            📄 Lihat Tarikan Laporan <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="section-body">
        {/* ── Filter Kelas Global + Switch Tab ── */}
        <div className="k-card p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black text-slate-600">Kelas:</span>
            <select
              value={selectedClassId}
              onChange={(e) => { setSelectedClassId(e.target.value); setFilterStudentId('ALL'); }}
              className="k-select py-1.5 text-xs w-auto"
            >
              <option value="ALL">Semua Kelas Cabang</option>
              {classList.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
              ))}
            </select>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setMainTab('input')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-black transition-all ${
                mainTab === 'input'
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ✍️ Input Asesmen
            </button>
            <button
              type="button"
              onClick={() => setMainTab('results')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-black transition-all ${
                mainTab === 'results'
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              📊 Hasil Asesmen ({filteredAssessments.length})
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            TAB 1: INPUT ASESMEN OTENTIK PAUD
           ══════════════════════════════════════════════════════════════════ */}
        {mainTab === 'input' && (
          <div className="space-y-4">
            {/* Sumber Indikator: Dari RPM Aktif atau Semua Bank Kepsek */}
            <div className="k-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="k-label mb-0">
                  🧩 Sumber Kartu Indikator & KKTP yang Dinilai:
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSourceMode('rpm')}
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      sourceMode === 'rpm'
                        ? 'bg-purple-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Dari RPM Mingguan ({rpmPlans.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceMode('all')}
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      sourceMode === 'all'
                        ? 'bg-purple-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Semua Indikator Kepsek ({indicators.length})
                  </button>
                </div>
              </div>

              {sourceMode === 'rpm' && rpmPlans.length > 0 && (
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-3">
                  <select
                    value={selectedRpmId}
                    onChange={(e) => setSelectedRpmId(e.target.value)}
                    className="k-select bg-white text-xs"
                  >
                    {rpmPlans.map((r) => (
                      <option key={r.id} value={r.id}>
                        Minggu ke-{r.weekNumber}: {r.theme} {r.subTheme ? `(${r.subTheme})` : ''} — {(r.indicatorIds || []).length} Indikator
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Legenda KKTP dari Kepala Sekolah */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {kktpCriteria.map((k) => (
                  <div
                    key={k.id}
                    style={{ background: k.bg, borderColor: `${k.color}33` }}
                    className="rounded-xl p-2 border text-[11px]"
                  >
                    <div className="font-black flex items-center justify-between" style={{ color: k.color }}>
                      <span>{k.code || k.id} — {k.label}</span>
                      <span>{'★'.repeat(k.stars || 1)}</span>
                    </div>
                    <p className="text-[10px] text-slate-600 font-semibold mt-0.5 line-clamp-2">
                      {k.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pilihan 4 Instrumen PAUD */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {INSTRUMENT_TABS.map((tab) => {
                const active = instrument === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setInstrument(tab.key)}
                    className={`p-3 rounded-2xl border-2 text-left transition-all ${
                      active
                        ? 'bg-purple-700 border-purple-700 text-white shadow-md'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-purple-300'
                    }`}
                  >
                    <div className="text-lg">{tab.emoji}</div>
                    <div className="font-black text-xs mt-1">{tab.label}</div>
                    <div className={`text-[10px] font-semibold mt-0.5 ${active ? 'text-purple-100' : 'text-slate-400'}`}>
                      {tab.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── INSTRUMEN 1: CEKLIS KKTP (MATRIKS KELAS 1-TAP / PER SISWA) ── */}
            {instrument === 'ceklis' && (
              <div className="k-card p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCeklisMode('bulk')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black ${
                        ceklisMode === 'bulk'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Users size={14} /> Matriks Sekelas 1-Tap
                    </button>
                    <button
                      type="button"
                      onClick={() => setCeklisMode('single')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black ${
                        ceklisMode === 'single'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <User size={14} /> Ceklis Per Anak
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">Tanggal:</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="k-input py-1.5 text-xs w-auto"
                    />
                  </div>
                </div>

                {ceklisMode === 'bulk' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="k-label">Pilih 1 Indikator yang Dinilai Hari Ini:</label>
                      <select
                        value={bulkIndicatorId}
                        onChange={(e) => setBulkIndicatorId(e.target.value)}
                        className="k-select"
                      >
                        {activeIndicators.map((ind) => (
                          <option key={ind.id} value={ind.id}>
                            [{ind.code}] {ind.text}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-700">
                        Klik KKTP tiap siswa ({classStudents.length} anak):
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const allBsh = {};
                          classStudents.forEach(s => { allBsh[s.id] = 'BSH'; });
                          setBulkScores(allBsh);
                        }}
                        className="text-[11px] font-black text-emerald-700 hover:underline"
                      >
                        ⚡ Set Semua BSH (Sesuai Harapan)
                      </button>
                    </div>

                    <div className="space-y-2">
                      {classStudents.map((stu) => {
                        const chosen = bulkScores[stu.id] || '';
                        return (
                          <div
                            key={stu.id}
                            className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={stu.photo}
                                alt={stu.name}
                                className="w-9 h-9 rounded-full object-cover border border-purple-200 flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-black text-xs text-slate-900 truncate">{stu.name}</div>
                                <div className="text-[11px] font-semibold text-slate-500">{stu.className || stu.class}</div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap">
                              {kktpCriteria.map((k) => {
                                const isSel = chosen === k.id;
                                return (
                                  <button
                                    key={k.id}
                                    type="button"
                                    onClick={() =>
                                      setBulkScores(prev => ({
                                        ...prev,
                                        [stu.id]: prev[stu.id] === k.id ? '' : k.id,
                                      }))
                                    }
                                    style={{
                                      background: isSel ? k.color : '#fff',
                                      color: isSel ? '#fff' : k.color,
                                      borderColor: k.color,
                                    }}
                                    className="px-3 py-1.5 rounded-xl border-2 text-xs font-black transition-all"
                                  >
                                    {k.code || k.id}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveBulk}
                      className="btn-k btn-k-primary w-full"
                    >
                      ✅ Simpan Ceklis Kelas & Kirim ke Laporan / Orang Tua
                    </button>
                  </div>
                ) : (
                  /* Mode Ceklis Per Siswa */
                  <div className="space-y-4">
                    <div>
                      <label className="k-label">Pilih Nama Siswa (Ananda)</label>
                      <select
                        value={childId}
                        onChange={(e) => setChildId(e.target.value)}
                        className="k-select"
                      >
                        {classStudents.map((stu) => (
                          <option key={stu.id} value={stu.id}>
                            {stu.name} ({stu.className || stu.class})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      {activeIndicators.map((ind) => {
                        const cp = cpMap.get(ind.cpId);
                        const chosen = singleScores[ind.id] || '';
                        return (
                          <div key={ind.id} className="p-3 rounded-2xl border border-slate-200 bg-white space-y-2">
                            <div className="flex items-start gap-2">
                              <span
                                style={{ background: cp?.bg || '#F3E8FF', color: cp?.color || '#7B2FBE' }}
                                className="text-[10px] font-black px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5"
                              >
                                {ind.code}
                              </span>
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5">
                                Smt {ind.semester || 1}
                              </span>
                              <p className="text-xs font-bold text-slate-800">{ind.text}</p>
                            </div>
                            <div className="flex gap-1.5 flex-wrap">
                              {kktpCriteria.map((k) => {
                                const isSel = chosen === k.id;
                                return (
                                  <button
                                    key={k.id}
                                    type="button"
                                    onClick={() =>
                                      setSingleScores(prev => ({
                                        ...prev,
                                        [ind.id]: prev[ind.id] === k.id ? '' : k.id,
                                      }))
                                    }
                                    style={{
                                      background: isSel ? k.color : k.bg,
                                      color: isSel ? '#fff' : k.color,
                                    }}
                                    className="px-3 py-1 rounded-xl text-xs font-black transition-all"
                                  >
                                    {k.code || k.id} ({k.label})
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <label className="k-label">Catatan Singkat Guru (Opsional)</label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Contoh: Ananda sangat bersemangat mengikuti kegiatan hari ini..."
                        className="k-input"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shareToParent}
                        onChange={(e) => setShareToParent(e.target.checked)}
                        className="accent-purple-700 w-4 h-4"
                      />
                      Tampilkan update perkembangan ini di Dashboard Orang Tua
                    </label>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveSingleChecklist}
                      className="btn-k btn-k-primary w-full"
                    >
                      {saving ? 'Menyimpan...' : 'Simpan Ceklis Ananda'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── INSTRUMEN 2, 3, 4: ANEKDOT / HASIL KARYA / FOTO BERSERI ── */}
            {instrument !== 'ceklis' && (
              <form onSubmit={handleSaveNarrativeInstrument} className="k-card p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="k-label">Pilih Nama Siswa (Ananda)</label>
                    <select
                      value={childId}
                      onChange={(e) => setChildId(e.target.value)}
                      className="k-select"
                    >
                      {classStudents.map((stu) => (
                        <option key={stu.id} value={stu.id}>
                          {stu.name} ({stu.className || stu.class})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="k-label">Tanggal Pengamatan</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="k-input"
                    />
                  </div>
                </div>

                {/* Centang Kartu Indikator yang Teramati */}
                <div>
                  <label className="k-label">
                    Centang ☑ Indikator Kurikulum yang Teramati ({checkedIndIds.length} dipilih):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                    {activeIndicators.map((ind) => {
                      const isChecked = checkedIndIds.includes(ind.id);
                      const cp = cpMap.get(ind.cpId);
                      return (
                        <div
                          key={ind.id}
                          onClick={() => toggleCheckedInd(ind.id)}
                          className={`p-2.5 rounded-xl border-2 cursor-pointer flex items-start gap-2 transition-all ${
                            isChecked
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-slate-200 bg-white hover:border-purple-300'
                          }`}
                        >
                          {isChecked ? (
                            <CheckSquare size={16} className="text-purple-700 mt-0.5 flex-shrink-0" />
                          ) : (
                            <Square size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
                          )}
                          <div className="text-xs">
                            <span
                              style={{ background: cp?.bg || '#EDE9FE', color: cp?.color || '#6D28D9' }}
                              className="text-[10px] font-black px-1.5 py-0.5 rounded mr-1.5"
                            >
                              {ind.code}
                            </span>
                            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded mr-1.5">
                              Smt {ind.semester || 1}
                            </span>
                            <span className="font-bold text-slate-800">{ind.text}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Pilih Capaian KKTP Dominan */}
                <div>
                  <label className="k-label">Capaian KKTP pada Momen / Karya Ini:</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {kktpCriteria.map((k) => {
                      const isSel = overallScore === k.id;
                      return (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => setOverallScore(k.id)}
                          style={{
                            background: isSel ? k.color : k.bg,
                            color: isSel ? '#fff' : k.color,
                            borderColor: k.color,
                          }}
                          className="p-2.5 rounded-xl border-2 text-left transition-all"
                        >
                          <div className="font-black text-xs">{k.code || k.id} — {k.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Upload Foto untuk Hasil Karya & Foto Berseri */}
                {(instrument === 'karya' || instrument === 'foto-berseri') && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                    <MediaPicker
                      files={mediaFiles}
                      onChange={setMediaFiles}
                      max={instrument === 'foto-berseri' ? 6 : 2}
                      label={instrument === 'foto-berseri' ? 'Unggah 2–6 Foto Berseri Berurutan' : 'Unggah Foto Hasil Karya Ananda'}
                    />
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={alsoAddToGallery}
                        onChange={(e) => setAlsoAddToGallery(e.target.checked)}
                        className="accent-purple-700 w-4 h-4"
                      />
                      Tampilkan juga foto ini di menu Galeri Sekolah
                    </label>
                  </div>
                )}

                {/* Narasi Pengamatan Guru */}
                <div>
                  <label className="k-label">
                    {instrument === 'anekdot'
                      ? 'Cerita Catatan Anekdot (Peristiwa yang Teramati)'
                      : instrument === 'karya'
                        ? 'Deskripsi Hasil Karya & Celoteh Anak'
                        : 'Narasi Rangkaian Proses Belajar (Foto 1 → Selesai)'}
                  </label>
                  {instrument === 'anekdot' && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {QUICK_ANECDOTE_PHRASES.map((ph, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setNotes(ph)}
                          className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100"
                        >
                          + Kalimat Cepat {idx + 1}
                        </button>
                      ))}
                    </div>
                  )}
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tuliskan pengamatan faktual, celoteh anak, atau apresiasi guru..."
                    className="k-textarea"
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareToParent}
                    onChange={(e) => setShareToParent(e.target.checked)}
                    className="accent-purple-700 w-4 h-4"
                  />
                  Bagikan otomatis ke Dashboard Orang Tua & Tarik ke Laporan e-Rapor
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-k btn-k-primary w-full"
                >
                  {saving ? 'Menyimpan Asesmen...' : `Simpan ${INSTRUMENT_TABS.find(t => t.key === instrument)?.label}`}
                </button>
              </form>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 2: HASIL ASESMEN & PORTOFOLIO PERKEMBANGAN SISWA
           ══════════════════════════════════════════════════════════════════ */}
        {mainTab === 'results' && (
          <div className="space-y-4">
            {/* Ringkasan Capaian KKTP */}
            <div className="k-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-black text-sm text-slate-900">
                    📈 Rekap Hasil Asesmen & Portofolio Anak
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold">
                    Seluruh rekaman ini otomatis ditarik menjadi narasi Laporan e-Rapor.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/reports${filterStudentId !== 'ALL' ? `?childId=${filterStudentId}` : ''}`)}
                  className="btn-k btn-k-primary btn-k-sm"
                >
                  <Sparkles size={14} /> Generate Laporan e-Rapor
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {kktpCriteria.map((k) => (
                  <div
                    key={k.id}
                    style={{ background: k.bg }}
                    className="rounded-xl p-2.5 text-center"
                  >
                    <div className="text-lg font-black" style={{ color: k.color }}>
                      {stats[k.id] || 0}
                    </div>
                    <div className="text-[10px] font-black uppercase" style={{ color: k.color }}>
                      {k.code || k.id} ({k.label})
                    </div>
                  </div>
                ))}
              </div>

              {/* Filter Siswa & Jenis Asesmen */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <select
                  value={filterStudentId}
                  onChange={(e) => setFilterStudentId(e.target.value)}
                  className="k-select text-xs"
                >
                  <option value="ALL">👨‍👩‍👧 Semua Siswa ({classStudents.length} anak)</option>
                  {classStudents.map(stu => (
                    <option key={stu.id} value={stu.id}>{stu.name} ({stu.className || stu.class})</option>
                  ))}
                </select>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="k-select text-xs"
                >
                  <option value="ALL">📚 Semua Instrumen Asesmen</option>
                  {INSTRUMENT_TABS.map(t => (
                    <option key={t.key} value={t.key}>{t.emoji} {t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Kartu Rekaman Hasil Asesmen */}
            {filteredAssessments.length === 0 ? (
              <div className="k-card p-8 text-center">
                <p className="text-sm font-black text-slate-600">Belum ada hasil asesmen pada filter ini.</p>
                <button
                  type="button"
                  onClick={() => setMainTab('input')}
                  className="btn-k btn-k-primary btn-k-sm mt-3"
                >
                  + Input Asesmen Sekarang
                </button>
              </div>
            ) : (
              filteredAssessments.map((item) => {
                const stu = childrenList.find(c => c.id === item.childId);
                const kktp = kktpMap.get(item.score === 'BM' ? 'BB' : item.score);
                return (
                  <div key={item.id} className="k-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        {stu?.photo && (
                          <img
                            src={stu.photo}
                            alt={stu.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-purple-200 flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center flex-wrap gap-1.5">
                            <span className="font-black text-sm text-slate-900">
                              {stu?.name || 'Ananda'}
                            </span>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {typeBadge(item.type)}
                            </span>
                            {kktp && (
                              <span
                                style={{ background: kktp.bg, color: kktp.color }}
                                className="text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-0.5"
                              >
                                <Star size={10} fill="currentColor" /> {kktp.code || kktp.id} — {kktp.label}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-400">
                            {stu?.className || stu?.class} • Tanggal: {item.date}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteAssessment(item.id)}
                        className="text-slate-300 hover:text-rose-600 p-1"
                        title="Hapus asesmen"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Foto Hasil Karya / Foto Berseri */}
                    {item.mediaUrls?.length > 0 && (
                      <div className={`grid gap-2 ${item.mediaUrls.length > 1 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
                        {item.mediaUrls.map((url, idx) => (
                          <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200">
                            <img
                              src={url}
                              alt={`Dokumentasi ${idx + 1}`}
                              className="w-full h-44 object-cover"
                            />
                            {item.type === 'foto-berseri' && (
                              <span className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                                Tahap {idx + 1}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Daftar Indikator yang Dicapai */}
                    {(item.indicatorIds?.length > 0 || item.items?.length > 0) && (
                      <div className="flex flex-wrap gap-1.5">
                        {(item.indicatorIds?.length
                          ? item.indicatorIds
                          : item.items.map(x => x.indicatorId || x.tpId)
                        ).map((indId, idx) => {
                          const ind = indicatorMap.get(indId);
                          if (!ind) return null;
                          const cp = cpMap.get(ind.cpId);
                          const itemScore = item.items?.find(x => x.indicatorId === indId)?.score;
                          return (
                            <span
                              key={`${indId}-${idx}`}
                              style={{ background: cp?.bg || '#F3E8FF', color: cp?.color || '#7B2FBE' }}
                              className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg"
                            >
                              {ind.code}: {ind.text} {itemScore ? `(${itemScore})` : ''}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {item.notes && (
                      <p className="text-xs font-semibold text-slate-700 bg-slate-50 rounded-xl p-3 leading-relaxed">
                        “{item.notes}”
                      </p>
                    )}

                    {/* Interaksi Dua Arah Orang Tua <-> Guru */}
                    <CommentSection
                      targetId={item.id}
                      targetType="assessment"
                      title="Apresiasi & Komentar Orang Tua"
                    />
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}

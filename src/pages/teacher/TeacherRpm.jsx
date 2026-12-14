import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DAYS_OF_WEEK } from '../../utils/curriculumFormat';
import {
  GripVertical, CheckSquare, Square, Sparkles, Send, Save, Printer,
  Pencil, Trash2, CheckCircle2, Clock, AlertCircle, FileText, ArrowRight,
  Paperclip, Search, Calendar, Layers, Plus, X
} from 'lucide-react';

const EMPTY_DAILY_MAP = () => ({
  Senin: [],
  Selasa: [],
  Rabu: [],
  Kamis: [],
  Jumat: [],
});

const ACTIVITY_IDEAS = [
  '1. Eksplorasi bahan alam di halaman\n2. Bermain peran mikro/makro\n3. Karya kolase loose parts & bercerita',
  '1. Percobaan sains sederhana warna/air\n2. Konstruksi balok berkelompok\n3. Gerak & lagu motorik kasar',
  '1. Membaca buku cerita bergambar (Read Aloud)\n2. Membilang & menyusun pola benda konkret\n3. Projek seni kreatif mandiri',
];

export default function TeacherRpm() {
  const navigate = useNavigate();
  const {
    currentUser,
    classList,
    myClasses,
    protaItems,
    cpElements,
    indicators,
    annualPrograms,
    rpmPlans,
    addRpmPlan,
    updateRpmPlan,
    deleteRpmPlan,
  } = useApp();

  const availableClasses = myClasses?.length > 0 ? myClasses : classList;
  const defaultClassId = availableClasses[0]?.id || '';

  const [activeTab, setActiveTab] = useState('builder'); // 'builder' | 'list'
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [printRpm, setPrintRpm] = useState(null);

  // Form State RPM
  const [editingId, setEditingId] = useState(null);
  const [classId, setClassId] = useState(defaultClassId);
  const [semester, setSemester] = useState(1);
  const [weekNumber, setWeekNumber] = useState(3);
  const [weekStart, setWeekStart] = useState(() => new Date().toISOString().split('T')[0]);
  const [protaId, setProtaId] = useState(protaItems[0]?.id || '');
  const [theme, setTheme] = useState(protaItems[0]?.theme || '');
  const [subTheme, setSubTheme] = useState(protaItems[0]?.subThemes?.[0] || '');
  const [selectedIndicatorIds, setSelectedIndicatorIds] = useState([]);
  const [selectedTpIds, setSelectedTpIds] = useState([]);
  const [dailyMap, setDailyMap] = useState(EMPTY_DAILY_MAP);
  const [activities, setActivities] = useState('');
  const [looseParts, setLooseParts] = useState('');
  const [teacherNotes, setTeacherNotes] = useState('');

  // Filter Panel Kiri (Bank Indikator Kepala Sekolah)
  const [cpFilter, setCpFilter] = useState('ALL');
  const [ageFilter, setAgeFilter] = useState('Semua');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAtpRef, setShowAtpRef] = useState(false);

  // State visual Drag & Drop
  const [draggingIndId, setDraggingIndId] = useState(null);
  const [overMainZone, setOverMainZone] = useState(false);
  const [overDayZone, setOverDayZone] = useState(null);
  const [dayPickerOpen, setDayPickerOpen] = useState(null);

  const cpMap = useMemo(() => new Map(cpElements.map(c => [c.id, c])), [cpElements]);
  const indicatorMap = useMemo(() => new Map(indicators.map(i => [i.id, i])), [indicators]);

  const selectedProta = useMemo(
    () => protaItems.find(p => p.id === protaId) || null,
    [protaItems, protaId]
  );

  const filteredProta = useMemo(
    () => protaItems.filter(p => Number(p.semester || 1) === Number(semester)),
    [protaItems, semester]
  );

  const filteredIndicators = useMemo(() => {
    return indicators.filter((ind) => {
      if (cpFilter !== 'ALL' && ind.cpId !== cpFilter) return false;
      if (ageFilter !== 'Semua' && ind.ageGroup !== 'Semua' && ind.ageGroup !== ageFilter) return false;
      if (semesterFilter !== 'ALL' && Number(ind.semester || 1) !== Number(semesterFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchText = ind.text?.toLowerCase().includes(q) || ind.code?.toLowerCase().includes(q) || ind.tpText?.toLowerCase().includes(q);
        if (!matchText) return false;
      }
      return true;
    });
  }, [indicators, cpFilter, ageFilter, semesterFilter, searchQuery]);

  // Daftar RPM milik kelas/cabang
  const sortedRpms = useMemo(() => {
    return [...rpmPlans].sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  }, [rpmPlans]);

  const handleSelectProta = (id) => {
    setProtaId(id);
    const found = protaItems.find(p => p.id === id);
    if (found) {
      setTheme(found.theme || '');
      if (found.subThemes?.length) {
        setSubTheme(found.subThemes[0]);
      }
    }
  };

  // Centang / Lepas Kartu Indikator
  const toggleIndicator = (indId) => {
    setSelectedIndicatorIds((prev) => {
      const exists = prev.includes(indId);
      if (exists) {
        // Bersihkan juga dari jadwal harian bila dilepas
        setDailyMap((dm) => {
          const next = { ...dm };
          DAYS_OF_WEEK.forEach((d) => {
            next[d] = (next[d] || []).filter(x => x !== indId);
          });
          return next;
        });
        return prev.filter(x => x !== indId);
      }
      return [...prev, indId];
    });
  };

  const addIndicatorToMain = (indId) => {
    if (!indId || !indicatorMap.has(indId)) return;
    setSelectedIndicatorIds((prev) => (prev.includes(indId) ? prev : [...prev, indId]));
  };

  const addIndicatorToDay = (day, indId) => {
    if (!indId || !indicatorMap.has(indId)) return;
    addIndicatorToMain(indId);
    setDailyMap((prev) => {
      const cur = prev[day] || [];
      if (cur.includes(indId)) return prev;
      return { ...prev, [day]: [...cur, indId] };
    });
  };

  const removeIndicatorFromDay = (day, indId) => {
    setDailyMap((prev) => ({
      ...prev,
      [day]: (prev[day] || []).filter(x => x !== indId),
    }));
  };

  // Handler HTML5 Drag & Drop
  const handleDragStart = (e, indId) => {
    setDraggingIndId(indId);
    e.dataTransfer.setData('text/plain', indId);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragEnd = () => {
    setDraggingIndId(null);
    setOverMainZone(false);
    setOverDayZone(null);
  };

  const handleDropMain = (e) => {
    e.preventDefault();
    setOverMainZone(false);
    const indId = e.dataTransfer.getData('text/plain') || draggingIndId;
    if (indId) addIndicatorToMain(indId);
  };

  const handleDropDay = (e, day) => {
    e.preventDefault();
    e.stopPropagation();
    setOverDayZone(null);
    const indId = e.dataTransfer.getData('text/plain') || draggingIndId;
    if (indId) addIndicatorToDay(day, indId);
  };

  const resetForm = () => {
    setEditingId(null);
    setSelectedIndicatorIds([]);
    setSelectedTpIds([]);
    setDailyMap(EMPTY_DAILY_MAP());
    setActivities('');
    setLooseParts('');
    setTeacherNotes('');
  };

  const handleEditRpm = (rpm) => {
    setEditingId(rpm.id);
    setClassId(rpm.classId || defaultClassId);
    setSemester(rpm.semester || 1);
    setWeekNumber(rpm.weekNumber || 1);
    setWeekStart(rpm.weekStart || new Date().toISOString().split('T')[0]);
    setProtaId(rpm.protaId || '');
    setTheme(rpm.theme || '');
    setSubTheme(rpm.subTheme || '');
    setSelectedIndicatorIds(rpm.indicatorIds || []);
    setSelectedTpIds(rpm.tpIds || []);
    setDailyMap({ ...EMPTY_DAILY_MAP(), ...(rpm.dailyMap || {}) });
    setActivities(rpm.activities || '');
    setLooseParts(rpm.looseParts || '');
    setTeacherNotes(rpm.teacherNotes || '');
    setActiveTab('builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = (targetStatus) => {
    if (!theme.trim()) {
      alert('Pilih atau isi Tema Mingguan terlebih dahulu.');
      return;
    }
    if (selectedIndicatorIds.length === 0) {
      alert('Centang atau seret minimal 1 Kartu Indikator dari panel Kepala Sekolah.');
      return;
    }

    // Hitung otomatis cpIds & tpIds dari indikator yang dipilih + TP manual
    const derivedCpIds = new Set();
    const derivedTpIds = new Set(selectedTpIds);
    selectedIndicatorIds.forEach((id) => {
      const ind = indicatorMap.get(id);
      if (ind?.cpId) derivedCpIds.add(ind.cpId);
      if (ind?.tpId) derivedTpIds.add(ind.tpId);
    });

    const payload = {
      classId: classId || defaultClassId,
      semester: Number(semester),
      weekNumber: Number(weekNumber),
      weekStart,
      protaId: protaId || null,
      theme: theme.trim(),
      subTheme: subTheme.trim(),
      cpIds: [...derivedCpIds],
      tpIds: [...derivedTpIds],
      indicatorIds: selectedIndicatorIds,
      dailyMap,
      activities: activities.trim(),
      looseParts: looseParts.trim(),
      teacherNotes: teacherNotes.trim(),
      status: targetStatus,
    };

    if (editingId) {
      updateRpmPlan(editingId, payload);
    } else {
      addRpmPlan(payload);
    }

    resetForm();
    setActiveTab('list');
  };

  const renderStatusBadge = (status) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-700">
          <CheckCircle2 size={12} /> Disetujui Kepsek 👍
        </span>
      );
    }
    if (status === 'revision') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-100 text-rose-700">
          <AlertCircle size={12} /> Perlu Revisi
        </span>
      );
    }
    if (status === 'submitted') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-100 text-amber-800">
          <Clock size={12} /> Menunggu Validasi Kepsek
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-slate-100 text-slate-600">
        <FileText size={12} /> Draft Guru
      </span>
    );
  };

  return (
    <div className="pb-6">
      {/* ── Header Halaman ── */}
      <div className="page-header">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
              Ruang Kerja Guru • Kurikulum Merdeka PAUD
            </span>
            <h1 className="text-white font-black text-xl sm:text-2xl leading-tight mt-1">
              1. Penyusunan RPM Interaktif
            </h1>
            <p className="text-pink-100 text-xs font-semibold mt-1">
              Tinggal <strong>Centang ☑</strong> atau <strong>Drag & Drop</strong> kartu indikator dari Kepala Sekolah + tulis ragam main kelas.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDocsModal(true)}
            className="btn-k btn-k-white btn-k-sm"
          >
            <Paperclip size={14} />
            Berkas Kepsek ({annualPrograms.length})
          </button>
        </div>

        {/* Ringkasan Bank Data Kepala Sekolah yang sudah masuk */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">1. Prota</div>
            <div className="text-base font-black">{protaItems.length} Tema</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">2. CP-ATP</div>
            <div className="text-base font-black">{cpElements.reduce((s, c) => s + (c.tps?.length || 0), 0)} ATP</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">3. KKTP</div>
            <div className="text-base font-black">4 Level</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">4. Indikator</div>
            <div className="text-base font-black">{indicators.length} Kartu</div>
          </div>
        </div>
      </div>

      <div className="section-body">
        {/* ── Navigasi Tab ── */}
        <div className="k-card p-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('builder')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all ${
              activeTab === 'builder'
                ? 'bg-gradient-to-r from-pink-500 to-purple-700 text-white shadow'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🧩 {editingId ? 'Edit RPM Mingguan' : 'Susun RPM Baru (Drag & Centang)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black transition-all ${
              activeTab === 'list'
                ? 'bg-gradient-to-r from-pink-500 to-purple-700 text-white shadow'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            📋 Daftar RPM & Feedback ({sortedRpms.length})
          </button>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            TAB 1: KANVAS BUILDER RPM (CENTANG + DRAG & DROP + INPUT FORM)
           ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'builder' && (
          <div className="space-y-4">
            {editingId && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-amber-900">
                  ✏️ Sedang mengedit RPM <strong>Minggu ke-{weekNumber} ({theme})</strong>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-black text-amber-800 underline"
                >
                  Batal Edit
                </button>
              </div>
            )}

            {/* Langkah A: Identitas Kelas, Minggu & Payung Tema Prota dari Kepsek */}
            <div className="k-card p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-purple-700" />
                <h2 className="font-black text-sm text-slate-900">
                  Langkah 1 — Pilih Kelas, Minggu & Tema Prota Kepala Sekolah
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="k-label">Kelas Mengajar</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="k-select"
                  >
                    {availableClasses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.level})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="k-label">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="k-select"
                  >
                    <option value={1}>Semester 1 (Ganjil)</option>
                    <option value={2}>Semester 2 (Genap)</option>
                  </select>
                </div>

                <div>
                  <label className="k-label">Minggu Ke-</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(e.target.value)}
                    className="k-input"
                  />
                </div>

                <div>
                  <label className="k-label">Mulai Senin</label>
                  <input
                    type="date"
                    value={weekStart}
                    onChange={(e) => setWeekStart(e.target.value)}
                    className="k-input"
                  />
                </div>
              </div>

              {/* Pilihan Prota dari Kepala Sekolah */}
              <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-3.5 space-y-3">
                <div>
                  <label className="k-label text-purple-900">
                    📅 Ambil Payung Tema dari Prota Kepala Sekolah (Otomatis Isi Tema)
                  </label>
                  <select
                    value={protaId}
                    onChange={(e) => handleSelectProta(e.target.value)}
                    className="k-select bg-white"
                  >
                    <option value="">-- Ketik Tema Manual Sendiri --</option>
                    {(filteredProta.length ? filteredProta : protaItems).map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.month} • {p.weekRange}] {p.theme}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedProta?.subThemes?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-black text-purple-800 block mb-1.5">
                      Klik Sub-Tema rekomendasi Prota (atau ketik bebas di bawah):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProta.subThemes.map((st, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSubTheme(st)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all ${
                            subTheme === st
                              ? 'bg-purple-700 text-white shadow-sm'
                              : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-100'
                          }`}
                        >
                          ✨ {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="k-label">Tema Pembelajaran</label>
                    <input
                      type="text"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      placeholder="Contoh: Lingkungan & Tanaman Ciptaan Tuhan"
                      className="k-input bg-white"
                    />
                  </div>
                  <div>
                    <label className="k-label">Sub-Tema / Topik Minggu Ini</label>
                    <input
                      type="text"
                      value={subTheme}
                      onChange={(e) => setSubTheme(e.target.value)}
                      placeholder="Contoh: Kebun Mini Sekolah"
                      className="k-input bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Langkah B: 2-Panel Drag & Drop + Centang */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* ── PANEL KIRI: BANK KARTU INDIKATOR & CP-ATP KEPALA SEKOLAH ── */}
              <div className="lg:col-span-5 k-card p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Kiriman Kepala Sekolah
                    </span>
                    <h3 className="font-black text-sm text-slate-900 mt-1">
                      Langkah 2 — Centang / Seret Indikator
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAtpRef(!showAtpRef)}
                    className="text-[11px] font-black text-purple-700 hover:underline"
                  >
                    {showAtpRef ? 'Tutup CP-ATP' : 'Lihat CP-ATP'}
                  </button>
                </div>

                {/* Kotak Referensi CP-ATP (Bisa dicentang juga) */}
                {showAtpRef && (
                  <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-2 max-h-56 overflow-y-auto">
                    <div className="text-[11px] font-black text-sky-900">
                      🎯 Acuan CP & Alur Tujuan Pembelajaran (ATP):
                    </div>
                    {cpElements.map((cp) => (
                      <div key={cp.id} className="space-y-1">
                        <div className="text-[11px] font-black" style={{ color: cp.color }}>
                          • {cp.element}
                        </div>
                        {(cp.tps || []).map((tp) => {
                          const checked = selectedTpIds.includes(tp.id);
                          return (
                            <label
                              key={tp.id}
                              className="flex items-start gap-2 bg-white rounded-lg p-2 border border-sky-100 cursor-pointer text-[11px]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedTpIds(prev =>
                                    checked ? prev.filter(x => x !== tp.id) : [...prev, tp.id]
                                  )
                                }
                                className="mt-0.5 accent-sky-600"
                              />
                              <span className="font-semibold text-slate-700">
                                <strong>{tp.code}:</strong> {tp.text}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

                {/* Pencarian & Filter Elemen CP */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kata kunci indikator..."
                    className="k-input pl-8 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCpFilter('ALL')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                      cpFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Semua ({indicators.length})
                  </button>
                  {cpElements.map((cp) => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => setCpFilter(cp.id)}
                      style={{
                        background: cpFilter === cp.id ? cp.color : cp.bg || '#F1F5F9',
                        color: cpFilter === cp.id ? '#fff' : cp.color,
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-black transition-all"
                    >
                      {cp.code}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-extrabold text-slate-500">Jenjang:</span>
                  {['Semua', 'KB', 'TK-A', 'TK-B'].map((ag) => (
                    <button
                      key={ag}
                      type="button"
                      onClick={() => setAgeFilter(ag)}
                      className={`px-2 py-0.5 rounded-md font-black ${
                        ageFilter === ag ? 'bg-purple-100 text-purple-800' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {ag}
                    </button>
                  ))}
                  <span className="font-extrabold text-slate-300">|</span>
                  <span className="font-extrabold text-slate-500">Smt:</span>
                  {[
                    { id: 'ALL', label: 'Semua' },
                    { id: 1, label: 'Smt 1' },
                    { id: 2, label: 'Smt 2' },
                  ].map((sm) => (
                    <button
                      key={sm.id}
                      type="button"
                      onClick={() => setSemesterFilter(sm.id)}
                      className={`px-2 py-0.5 rounded-md font-black ${
                        semesterFilter === sm.id ? 'bg-indigo-100 text-indigo-800' : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {sm.label}
                    </button>
                  ))}
                </div>

                {/* Daftar Kartu Blok Indikator (Draggable + Checkable) */}
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {filteredIndicators.map((ind) => {
                    const cp = cpMap.get(ind.cpId);
                    const isSelected = selectedIndicatorIds.includes(ind.id);
                    return (
                      <div
                        key={ind.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, ind.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => toggleIndicator(ind.id)}
                        className={`group rounded-2xl p-3 border-2 cursor-grab active:cursor-grabbing transition-all select-none ${
                          isSelected
                            ? 'bg-purple-50/90 border-purple-500 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 text-slate-400 group-hover:text-purple-600 flex items-center gap-1">
                            <GripVertical size={15} />
                            {isSelected ? (
                              <CheckSquare size={17} className="text-purple-700" />
                            ) : (
                              <Square size={17} className="text-slate-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-1.5 mb-1">
                              <span
                                style={{ background: cp?.bg || '#EDE9FE', color: cp?.color || '#6D28D9' }}
                                className="text-[10px] font-black px-2 py-0.5 rounded-full"
                              >
                                {ind.code || cp?.code}
                              </span>
                              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                {ind.ageGroup || 'Semua'}
                              </span>
                              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                                Smt {ind.semester || 1}
                              </span>
                            </div>
                            {ind.tpText && (
                              <div className="text-[10px] text-slate-400 font-medium truncate mb-1" title={ind.tpText}>
                                🎯 {ind.tpText}
                              </div>
                            )}
                            <p className="text-xs font-bold text-slate-800 leading-snug">
                              {ind.text}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredIndicators.length === 0 && (
                    <div className="text-center py-8 text-xs font-bold text-slate-400">
                      Tidak ada indikator yang cocok dengan pencarian.
                    </div>
                  )}
                </div>
              </div>

              {/* ── PANEL KANAN: KANVAS DROPZONE RPM & FORM KEGIATAN GURU ── */}
              <div className="lg:col-span-7 space-y-4">
                {/* Dropzone Utama Indikator Terpilih */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setOverMainZone(true); }}
                  onDragLeave={() => setOverMainZone(false)}
                  onDrop={handleDropMain}
                  className={`k-card p-4 border-2 border-dashed transition-all ${
                    overMainZone
                      ? 'border-purple-600 bg-purple-50/80 scale-[1.01]'
                      : 'border-purple-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <Layers size={18} className="text-purple-700" />
                      <h3 className="font-black text-sm text-slate-900">
                        Target Indikator Minggu Ini ({selectedIndicatorIds.length} dipilih)
                      </h3>
                    </div>
                    {selectedIndicatorIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => { setSelectedIndicatorIds([]); setDailyMap(EMPTY_DAILY_MAP()); }}
                        className="text-[11px] font-bold text-rose-600 hover:underline"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {selectedIndicatorIds.length === 0 ? (
                    <div className="py-8 px-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <Sparkles size={24} className="mx-auto text-purple-500 mb-1.5" />
                      <p className="text-xs font-extrabold text-slate-700">
                        Seret (Drag & Drop) kartu indikator ke kotak ini, atau klik Centang ☑ di panel kiri!
                      </p>
                      <p className="text-[11px] font-semibold text-slate-400 mt-1">
                        Indikator yang dipilih otomatis terhubung ke Asesmen Siswa & Laporan e-Rapor.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedIndicatorIds.map((id) => {
                        const ind = indicatorMap.get(id);
                        if (!ind) return null;
                        const cp = cpMap.get(ind.cpId);
                        return (
                          <div
                            key={id}
                            className="flex items-start gap-2 bg-purple-50 border border-purple-200 rounded-xl px-3 py-2 text-xs max-w-full"
                          >
                            <span
                              style={{ background: cp?.color || '#7B2FBE' }}
                              className="text-white text-[10px] font-black px-1.5 py-0.5 rounded mt-0.5 flex-shrink-0"
                            >
                              {ind.code}
                            </span>
                            <span className="font-bold text-slate-800 leading-snug flex-1">
                              {ind.text}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleIndicator(id)}
                              className="text-slate-400 hover:text-rose-600 flex-shrink-0"
                              title="Lepas indikator"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Slot Harian Senin - Jumat (Bisa Drag & Drop per Hari atau Klik +) */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide">
                        📌 Pemetaan Fokus Harian (Opsional — Seret Kartu ke Hari atau Klik +)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                      {DAYS_OF_WEEK.map((day) => {
                        const dayInds = dailyMap[day] || [];
                        const isOver = overDayZone === day;
                        return (
                          <div
                            key={day}
                            onDragOver={(e) => { e.preventDefault(); setOverDayZone(day); }}
                            onDragLeave={() => setOverDayZone(null)}
                            onDrop={(e) => handleDropDay(e, day)}
                            className={`rounded-xl p-2 border transition-all min-h-[82px] flex flex-col justify-between ${
                              isOver
                                ? 'border-emerald-500 bg-emerald-50'
                                : 'border-slate-200 bg-slate-50/70'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[11px] font-black text-slate-800">{day}</span>
                                <button
                                  type="button"
                                  onClick={() => setDayPickerOpen(dayPickerOpen === day ? null : day)}
                                  className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-purple-700 hover:bg-purple-100"
                                  title={`Tambah indikator hari ${day}`}
                                >
                                  <Plus size={11} />
                                </button>
                              </div>

                              <div className="flex flex-wrap gap-1">
                                {dayInds.map((indId) => {
                                  const ind = indicatorMap.get(indId);
                                  if (!ind) return null;
                                  return (
                                    <span
                                      key={indId}
                                      onClick={() => removeIndicatorFromDay(day, indId)}
                                      title={`${ind.text} (klik untuk hapus)`}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-purple-200 text-[10px] font-black text-purple-800 cursor-pointer hover:bg-rose-50 hover:text-rose-700"
                                    >
                                      {ind.code} ×
                                    </span>
                                  );
                                })}
                              </div>
                            </div>

                            {dayInds.length === 0 && (
                              <span className="text-[10px] font-semibold text-slate-400 italic">
                                Drop di sini
                              </span>
                            )}

                            {dayPickerOpen === day && selectedIndicatorIds.length > 0 && (
                              <div className="mt-1.5 pt-1.5 border-t border-slate-200 space-y-1">
                                {selectedIndicatorIds.map((indId) => {
                                  const ind = indicatorMap.get(indId);
                                  if (!ind) return null;
                                  return (
                                    <button
                                      key={indId}
                                      type="button"
                                      onClick={() => { addIndicatorToDay(day, indId); setDayPickerOpen(null); }}
                                      className="block w-full text-left text-[10px] font-bold text-slate-700 hover:text-purple-700 truncate"
                                    >
                                      + {ind.code}: {ind.text}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Form Tulisan / Komentar Ragam Main Guru */}
                <div className="k-card p-4 space-y-3.5">
                  <h3 className="font-black text-sm text-slate-900">
                    Langkah 3 — Tuliskan Ragam Main & Catatan Guru (Bebas / Kustom)
                  </h3>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="k-label mb-0">Ragam Main / Kegiatan Inti Mingguan</label>
                      <div className="flex gap-1">
                        {ACTIVITY_IDEAS.map((idea, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActivities(idea)}
                            className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100"
                          >
                            Contoh {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={activities}
                      onChange={(e) => setActivities(e.target.value)}
                      placeholder="Tuliskan kegiatan pembuka, ragam main inti (sentra/area/projek), dan penutup..."
                      className="k-textarea"
                    />
                  </div>

                  <div>
                    <label className="k-label">Alat, Bahan & Loose Parts</label>
                    <input
                      type="text"
                      value={looseParts}
                      onChange={(e) => setLooseParts(e.target.value)}
                      placeholder="Contoh: Daun kering, ranting, balok kayu, cat air, botol bekas, buku cerita..."
                      className="k-input"
                    />
                  </div>

                  <div>
                    <label className="k-label">Catatan Guru / Kalimat Pemantik / Dukungan Khusus</label>
                    <textarea
                      rows={2}
                      value={teacherNotes}
                      onChange={(e) => setTeacherNotes(e.target.value)}
                      placeholder="Contoh: Pertanyaan pemantik 'Mengapa daun bisa berubah warna?' & pendampingan motorik halus..."
                      className="k-textarea"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSave('draft')}
                      className="btn-k btn-k-ghost flex-1 min-w-[140px]"
                    >
                      <Save size={15} /> Simpan Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('submitted')}
                      className="btn-k btn-k-primary flex-[2] min-w-[200px]"
                    >
                      <Send size={15} /> Simpan & Kirim ke Kepala Sekolah
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            TAB 2: DAFTAR RPM GURU & FEEDBACK VALIDASI KEPALA SEKOLAH
           ══════════════════════════════════════════════════════════════════ */}
        {activeTab === 'list' && (
          <div className="space-y-3">
            {sortedRpms.length === 0 ? (
              <div className="k-card p-8 text-center">
                <p className="text-sm font-black text-slate-700">Belum ada RPM yang tersimpan.</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('builder')}
                  className="btn-k btn-k-primary btn-k-sm mt-3"
                >
                  + Susun RPM Pertama
                </button>
              </div>
            ) : (
              sortedRpms.map((rpm) => {
                const cls = classList.find(c => c.id === rpm.classId);
                return (
                  <div key={rpm.id} className="k-card p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-purple-100 text-purple-800">
                            {cls?.name || 'Kelas KB-TK'}
                          </span>
                          <span className="text-xs font-extrabold text-slate-500">
                            Semester {rpm.semester} • Minggu ke-{rpm.weekNumber} ({rpm.weekStart})
                          </span>
                          {renderStatusBadge(rpm.status)}
                        </div>
                        <h3 className="font-black text-base text-slate-900">
                          {rpm.theme} {rpm.subTheme ? `— ${rpm.subTheme}` : ''}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPrintRpm(rpm)}
                          className="btn-k btn-k-ghost btn-k-sm"
                          title="Cetak RPM"
                        >
                          <Printer size={14} /> Cetak
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditRpm(rpm)}
                          className="btn-k btn-k-ghost btn-k-sm"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRpmPlan(rpm.id)}
                          className="btn-k btn-k-ghost btn-k-sm text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Indikator yang dicakup */}
                    <div className="flex flex-wrap gap-1.5">
                      {(rpm.indicatorIds || []).map((id) => {
                        const ind = indicatorMap.get(id);
                        if (!ind) return null;
                        const cp = cpMap.get(ind.cpId);
                        return (
                          <span
                            key={id}
                            style={{ background: cp?.bg || '#F3E8FF', color: cp?.color || '#7B2FBE' }}
                            className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg"
                          >
                            ✓ {ind.code}: {ind.text}
                          </span>
                        );
                      })}
                    </div>

                    {rpm.activities && (
                      <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 whitespace-pre-line">
                        <strong className="text-slate-900 block mb-0.5">🎨 Ragam Main & Kegiatan Inti:</strong>
                        {rpm.activities}
                        {rpm.looseParts && (
                          <div className="mt-1.5 text-slate-600">
                            <strong>📦 Loose Parts / Alat Bahan:</strong> {rpm.looseParts}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Feedback dari Kepala Sekolah */}
                    {rpm.principalFeedback && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs">
                        <div className="font-black text-emerald-900 mb-0.5">
                          💬 Catatan / Apresiasi Kepala Sekolah {rpm.approvedBy ? `(${rpm.approvedBy})` : ''}:
                        </div>
                        <p className="font-semibold text-emerald-800">{rpm.principalFeedback}</p>
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => navigate(`/teacher/assessment?rpmId=${rpm.id}`)}
                        className="btn-k btn-k-primary btn-k-sm"
                      >
                        Lanjut Input Asesmen dari RPM Ini <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* ── Modal Lampiran Dokumen Resmi dari Kepala Sekolah ── */}
      {showDocsModal && (
        <div className="modal-overlay" onClick={() => setShowDocsModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-black text-base text-slate-900 mb-1">
              📎 Lampiran Dokumen Kurikulum Kepala Sekolah
            </h2>
            <p className="text-xs text-slate-500 font-semibold mb-3">
              Dokumen Prota, CP-ATP, KKTP, dan Indikator resmi yang diunggah Kepala Sekolah.
            </p>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {annualPrograms.map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                      {doc.docType}
                    </span>
                    <h4 className="font-black text-xs text-slate-900 mt-1">{doc.title}</h4>
                    {doc.description && <p className="text-[11px] text-slate-600">{doc.description}</p>}
                  </div>
                  {doc.fileUrl && (
                    <a
                      href={doc.fileUrl}
                      download={doc.fileName || doc.title}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-k btn-k-primary btn-k-sm flex-shrink-0"
                    >
                      Unduh
                    </a>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowDocsModal(false)}
              className="btn-k btn-k-ghost w-full mt-4"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* ── Modal Cetak RPM ── */}
      {printRpm && (
        <div className="modal-overlay" onClick={() => setPrintRpm(null)}>
          <div className="modal-sheet max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-3 text-slate-900">
              <div className="border-b-2 border-slate-800 pb-2 text-center">
                <h2 className="font-black text-base uppercase">
                  RENCANA PEMBELAJARAN MINGGUAN (RPM) KURIKULUM MERDEKA PAUD
                </h2>
                <p className="text-xs font-bold text-slate-600">
                  Semester {printRpm.semester} • Minggu ke-{printRpm.weekNumber} • Mulai {printRpm.weekStart}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><strong>Kelas:</strong> {classList.find(c => c.id === printRpm.classId)?.name || '-'}</div>
                <div><strong>Guru Kelas:</strong> {printRpm.teacherName || currentUser?.name}</div>
                <div><strong>Tema:</strong> {printRpm.theme}</div>
                <div><strong>Sub-Tema:</strong> {printRpm.subTheme || '-'}</div>
              </div>
              <div className="text-xs">
                <strong>Target Indikator Perkembangan:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-0.5">
                  {(printRpm.indicatorIds || []).map((id) => {
                    const ind = indicatorMap.get(id);
                    return ind ? <li key={id}>[{ind.code}] {ind.text}</li> : null;
                  })}
                </ul>
              </div>
              <div className="text-xs whitespace-pre-line">
                <strong>Ragam Main / Kegiatan Inti:</strong>
                <p className="mt-0.5">{printRpm.activities || '-'}</p>
              </div>
              <div className="text-xs">
                <strong>Alat & Bahan (Loose Parts):</strong> {printRpm.looseParts || '-'}
              </div>
              {printRpm.teacherNotes && (
                <div className="text-xs">
                  <strong>Catatan Guru:</strong> {printRpm.teacherNotes}
                </div>
              )}
              <div className="flex gap-2 pt-3 no-print">
                <button type="button" onClick={() => window.print()} className="btn-k btn-k-primary flex-1">
                  <Printer size={15} /> Cetak / Simpan PDF
                </button>
                <button type="button" onClick={() => setPrintRpm(null)} className="btn-k btn-k-ghost flex-1">
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { buildAutomatedChildReport } from '../../utils/curriculumFormat';
import {
  RefreshCw, Printer, Save, CheckCircle2, Sparkles, Pencil, Send, ShieldCheck
} from 'lucide-react';

export default function ReportsPage() {
  const [searchParams] = useSearchParams();
  const queryChildId = searchParams.get('childId') || '';

  const {
    currentUser,
    currentBranch,
    branchPrincipal,
    teachers,
    parents,
    classList,
    childrenList,
    selectedChild,
    setSelectedChildId,
    cpElements,
    indicators,
    kktpCriteria,
    rpmPlans,
    assessments,
    attendances,
    parentResponses,
    comments,
    semesterReports,
    addOrUpdateSemesterReport,
    validateSemesterReport,
    addParentResponse,
  } = useApp();

  const isParent = currentUser?.role === 'parent';
  const isTeacher = currentUser?.role === 'teacher' || currentUser?.role === 'superadmin';
  const isPrincipal = currentUser?.role === 'principal' || currentUser?.role === 'superadmin';

  const myParentId = currentUser?.userId || currentUser?.id;
  const visibleStudents = useMemo(() => {
    if (isParent) {
      const ids = currentUser?.childIds || [];
      return childrenList.filter(c => ids.includes(c.id) || c.parentId === myParentId);
    }
    return childrenList;
  }, [isParent, currentUser, childrenList, myParentId]);

  const [classFilter, setClassFilter] = useState('ALL');
  const filteredStudents = useMemo(() => {
    if (classFilter === 'ALL') return visibleStudents;
    return visibleStudents.filter(s => s.classId === classFilter);
  }, [visibleStudents, classFilter]);

  const [activeChildId, setActiveChildId] = useState(
    queryChildId || selectedChild?.id || visibleStudents[0]?.id || ''
  );
  const [semesterLabel, setSemesterLabel] = useState('Semester 1 (Ganjil)');

  useEffect(() => {
    if (queryChildId && visibleStudents.some(s => s.id === queryChildId)) {
      setActiveChildId(queryChildId);
    } else if (!visibleStudents.some(s => s.id === activeChildId) && visibleStudents[0]?.id) {
      setActiveChildId(visibleStudents[0].id);
    }
  }, [queryChildId, visibleStudents, activeChildId]);

  const childObj = useMemo(
    () => visibleStudents.find(c => c.id === activeChildId) || visibleStudents[0] || null,
    [visibleStudents, activeChildId]
  );

  const childParent = useMemo(() => {
    if (!childObj) return null;
    return parents.find(p => p.id === childObj.parentId || (p.childIds || []).includes(childObj.id)) || null;
  }, [parents, childObj]);

  const childTeacher = useMemo(() => {
    if (!childObj) return null;
    return teachers.find(t => t.id === childObj.teacherId || t.homeroomClassId === childObj.classId) || null;
  }, [teachers, childObj]);

  // Hasil Tarik Data Otomatis dari Kurikulum Kepsek + RPM + Asesmen Guru + Data Siswa + Respon Ortu
  const autoReport = useMemo(() => {
    return buildAutomatedChildReport({
      child: childObj,
      cpElements,
      indicators,
      kktpCriteria,
      assessments,
      attendances,
      parentResponses,
      comments,
      semesterLabel,
      academicYear: '2026/2027',
    });
  }, [childObj, cpElements, indicators, kktpCriteria, assessments, attendances, parentResponses, comments, semesterLabel]);

  // Cek apakah sudah ada laporan tersimpan/diedit guru di semesterReports
  const savedReport = useMemo(() => {
    if (!childObj) return null;
    return semesterReports.find(
      r => r.childId === childObj.id && (r.semester === semesterLabel || !r.semester)
    ) || null;
  }, [semesterReports, childObj, semesterLabel]);

  // Mode edit narasi oleh Guru
  const [editMode, setEditMode] = useState(false);
  const [draftAgama, setDraftAgama] = useState('');
  const [draftJatiDiri, setDraftJatiDiri] = useState('');
  const [draftSteam, setDraftSteam] = useState('');
  const [draftTeacherNotes, setDraftTeacherNotes] = useState('');
  const [principalNote, setPrincipalNote] = useState('');
  const [parentReflectionInput, setParentReflectionInput] = useState('');

  const loadAutoToDraft = () => {
    if (!autoReport) return;
    setDraftAgama(autoReport.elementSummaries[0]?.description || '');
    setDraftJatiDiri(autoReport.elementSummaries[1]?.description || '');
    setDraftSteam(autoReport.elementSummaries[2]?.description || '');
    setDraftTeacherNotes(autoReport.teacherNotes || '');
  };

  useEffect(() => {
    if (!autoReport) return;
    setDraftAgama(
      savedReport?.evaluationsSummary?.agamaMoral?.description ||
      autoReport.elementSummaries[0]?.description || ''
    );
    setDraftJatiDiri(
      savedReport?.evaluationsSummary?.jatiDiri?.description ||
      autoReport.elementSummaries[1]?.description || ''
    );
    setDraftSteam(
      savedReport?.evaluationsSummary?.literasiSteam?.description ||
      autoReport.elementSummaries[2]?.description || ''
    );
    setDraftTeacherNotes(savedReport?.teacherNotes || autoReport.teacherNotes || '');
    setPrincipalNote(savedReport?.principalNote || '');
    setEditMode(false);
  }, [autoReport, savedReport]);

  const handleSaveReport = () => {
    if (!childObj || !autoReport) return;
    addOrUpdateSemesterReport({
      childId: childObj.id,
      academicYear: '2026/2027',
      semester: semesterLabel,
      evaluationsSummary: {
        agamaMoral: {
          grade: autoReport.elementSummaries[0]?.grade || 'BSH',
          description: draftAgama,
        },
        jatiDiri: {
          grade: autoReport.elementSummaries[1]?.grade || 'BSH',
          description: draftJatiDiri,
        },
        literasiSteam: {
          grade: autoReport.elementSummaries[2]?.grade || 'BSH',
          description: draftSteam,
        },
      },
      teacherNotes: draftTeacherNotes,
      attendanceSummary: autoReport.attendanceSummary,
      heightWeight: autoReport.heightWeight,
      validationStatus: savedReport?.validationStatus || 'published',
    });
    setEditMode(false);
  };

  const handlePrincipalValidate = () => {
    if (!childObj || !autoReport) return;
    if (!savedReport) {
      // Pastikan tersimpan dulu sebelum disahkan
      const tempId = `rep-${Date.now()}`;
      addOrUpdateSemesterReport({
        id: tempId,
        childId: childObj.id,
        academicYear: '2026/2027',
        semester: semesterLabel,
        evaluationsSummary: autoReport.evaluationsSummary,
        teacherNotes: draftTeacherNotes,
        attendanceSummary: autoReport.attendanceSummary,
        heightWeight: autoReport.heightWeight,
        validationStatus: 'validated',
        validatedBy: currentUser?.name || 'Kepala Sekolah',
        validatedAt: new Date().toISOString(),
        principalNote,
      });
    } else {
      validateSemesterReport(savedReport.id, {
        status: 'validated',
        principalNote,
      });
    }
  };

  const handleParentReflectionSubmit = (e) => {
    e.preventDefault();
    if (!parentReflectionInput.trim() || !childObj) return;
    addParentResponse('semester-report', savedReport?.id || `auto-${childObj.id}`, childObj.id, parentReflectionInput.trim());
    setParentReflectionInput('');
  };

  const classRpmCount = useMemo(() => {
    if (!childObj) return rpmPlans.length;
    return rpmPlans.filter(r => !r.classId || r.classId === childObj.classId).length;
  }, [rpmPlans, childObj]);

  if (!childObj || !autoReport) {
    return (
      <div className="section-body">
        <div className="k-card p-8 text-center text-sm font-bold text-slate-500">
          Belum ada data siswa terpilih untuk menampilkan Laporan.
        </div>
      </div>
    );
  }

  const descriptions = [draftAgama, draftJatiDiri, draftSteam];
  const setters = [setDraftAgama, setDraftJatiDiri, setDraftSteam];

  return (
    <div className="pb-8">
      {/* ── Header Halaman (Disembunyikan saat Print PDF) ── */}
      <div className="page-header no-print">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-pink-200 text-[11px] font-black uppercase tracking-wider">
              MBOIS • e-Rapor Naratif Kurikulum Merdeka PAUD • Auto-Pull Pipeline
            </span>
            <h1 className="text-white font-black text-xl sm:text-2xl leading-tight mt-1">
              Laporan Capaian Perkembangan Anak
            </h1>
            <p className="text-pink-100 text-xs font-semibold mt-1">
              Hasil tarik otomatis dari CP-ATP & KKTP Kepala Sekolah + RPM & Asesmen Guru + Data Siswa + Refleksi Orang Tua.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="btn-k btn-k-white btn-k-sm"
          >
            <Printer size={15} /> Cetak / PDF
          </button>
        </div>

        {/* Panel Sumber Data Otomatis */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">CP-ATP & KKTP</div>
            <div className="text-sm font-black">{cpElements.length} Elemen</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">RPM Kelas</div>
            <div className="text-sm font-black">{classRpmCount} Minggu</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">Bukti Asesmen</div>
            <div className="text-sm font-black">{autoReport.totalAssessments} Data</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-white">
            <div className="text-[10px] font-bold text-pink-200 uppercase">Status Rapor</div>
            <div className="text-sm font-black">
              {savedReport?.validationStatus === 'validated' ? 'Disahkan ✅' : 'Siap Cetak'}
            </div>
          </div>
        </div>
      </div>

      <div className="section-body">
        {/* ── Filter Pilih Anak & Semester (No-Print) ── */}
        <div className="k-card p-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            {!isParent && (
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="k-select py-2 text-xs w-auto"
              >
                <option value="ALL">Semua Kelas</option>
                {classList.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}

            <select
              value={childObj.id}
              onChange={(e) => {
                setActiveChildId(e.target.value);
                if (isParent) setSelectedChildId(e.target.value);
              }}
              className="k-select py-2 text-xs w-auto font-black"
            >
              {filteredStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  👦 {s.name} ({s.className || s.class})
                </option>
              ))}
            </select>

            <select
              value={semesterLabel}
              onChange={(e) => setSemesterLabel(e.target.value)}
              className="k-select py-2 text-xs w-auto"
            >
              <option value="Semester 1 (Ganjil)">Semester 1 (Ganjil)</option>
              <option value="Semester 2 (Genap)">Semester 2 (Genap)</option>
            </select>
          </div>

          {isTeacher && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { loadAutoToDraft(); setEditMode(true); }}
                className="btn-k btn-k-ghost btn-k-sm"
                title="Tarik ulang narasi terbaru dari hasil asesmen"
              >
                <RefreshCw size={14} /> Tarik Otomatis Asesmen
              </button>
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className="btn-k btn-k-primary btn-k-sm"
              >
                <Pencil size={14} /> {editMode ? 'Tutup Edit' : 'Sesuaikan Narasi'}
              </button>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            LEMBAR DOKUMEN LAPORAN CAPAIAN PERKEMBANGAN ANAK (SIAP CETAK)
           ══════════════════════════════════════════════════════════════════ */}
        <div className="k-card p-5 sm:p-7 space-y-6 print:shadow-none print:border-0">
          {/* Kop Resmi Sekolah */}
          <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-black uppercase tracking-widest text-purple-700">
                LAPORAN CAPAIAN PERKEMBANGAN ANAK USIA DINI (FASE FONDASI)
              </div>
              <h2 className="font-black text-lg sm:text-xl text-slate-900 mt-0.5">
                {currentBranch?.name || 'KB-TK Islam Plus Arjuna'}
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Tahun Ajaran 2026/2027 • {semesterLabel}
              </p>
            </div>

            {savedReport?.validationStatus === 'validated' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black self-start">
                <ShieldCheck size={16} /> Disahkan Kepala Sekolah
              </div>
            )}
          </div>

          {/* Identitas & Data Tumbuh Kembang Siswa (Ditarik dari Data Siswa & Presensi) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs">
            <div className="flex items-center gap-3">
              <img
                src={childObj.photo}
                alt={childObj.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-200 flex-shrink-0"
              />
              <div className="space-y-0.5">
                <div className="font-black text-sm text-slate-900">{childObj.name}</div>
                <div className="font-bold text-slate-600">
                  Panggilan: {childObj.nickname || '-'} • Usia: {childObj.age || '5 Tahun'}
                </div>
                <div className="font-bold text-purple-700">
                  Kelompok: {childObj.className || childObj.class}
                </div>
              </div>
            </div>

            <div className="space-y-1 sm:border-l sm:border-slate-200 sm:pl-4">
              <div>
                <span className="text-slate-500 font-semibold">Tumbuh Kembang: </span>
                <strong className="text-slate-900">{autoReport.heightWeight}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-semibold">Kesehatan: </span>
                <strong className="text-slate-800">{childObj.healthNotes || 'Belum ada catatan'}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-semibold">Rekap Kehadiran: </span>
                <strong className="text-emerald-700">Hadir {autoReport.attendanceSummary.hadir} hr</strong>
                {' • '}Sakit {autoReport.attendanceSummary.sakit} • Izin {autoReport.attendanceSummary.izin}
              </div>
            </div>
          </div>

          {/* 3 Elemen Capaian Pembelajaran (Otomatis Ditarik dari CP-ATP, KKTP, Indikator & Asesmen) */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-purple-700" />
              <h3 className="font-black text-sm text-slate-900 uppercase tracking-wide">
                Capaian Pembelajaran Fase Fondasi (Kurikulum Merdeka)
              </h3>
            </div>

            {autoReport.elementSummaries.map((el, idx) => (
              <div
                key={el.cpId}
                className="rounded-2xl border-2 p-4 space-y-2.5"
                style={{ borderColor: `${el.color}35`, background: '#FFFFFF' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ background: el.color }}
                      className="text-white text-[10px] font-black px-2.5 py-1 rounded-full"
                    >
                      Elemen {idx + 1} • {el.code}
                    </span>
                    <h4 className="font-black text-sm text-slate-900">{el.element}</h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      {el.evidenceCount} bukti asesmen
                    </span>
                    <span
                      style={{ background: el.bg, color: el.color }}
                      className="px-3 py-1 rounded-full text-xs font-black"
                    >
                      KKTP: {el.kktpLabel}
                    </span>
                  </div>
                </div>

                {editMode && isTeacher ? (
                  <textarea
                    rows={3}
                    value={descriptions[idx]}
                    onChange={(e) => setters[idx](e.target.value)}
                    className="k-textarea text-xs"
                  />
                ) : (
                  <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                    {descriptions[idx] || el.description}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Lampiran Portofolio Foto Hasil Karya & Kegiatan Anak */}
          {autoReport.portfolioPhotos.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-black text-sm text-slate-900 uppercase tracking-wide">
                🎨 Portofolio Hasil Karya & Dokumentasi Belajar Ananda
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {autoReport.portfolioPhotos.map((ph, idx) => (
                  <div key={`${ph.id}-${idx}`} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img src={ph.url} alt={ph.caption} className="w-full h-32 object-cover" />
                    <div className="p-2 text-[11px] font-semibold text-slate-600 line-clamp-2">
                      {ph.caption}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pesan Guru & Refleksi Orang Tua */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-purple-50/70 border border-purple-200 p-4 space-y-2">
              <h4 className="font-black text-xs text-purple-900 uppercase">
                💌 Catatan & Rekomendasi Guru Kelas
              </h4>
              {editMode && isTeacher ? (
                <textarea
                  rows={3}
                  value={draftTeacherNotes}
                  onChange={(e) => setDraftTeacherNotes(e.target.value)}
                  className="k-textarea bg-white text-xs"
                />
              ) : (
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  {draftTeacherNotes}
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-pink-50/70 border border-pink-200 p-4 space-y-2">
              <h4 className="font-black text-xs text-pink-900 uppercase">
                👨‍👩‍👧 Refleksi & Apresiasi Orang Tua Siswa
              </h4>
              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                {autoReport.parentReflection
                  ? `“${autoReport.parentReflection}”`
                  : 'Orang tua dapat menuliskan refleksi perkembangan ananda di rumah pada kolom di bawah.'}
              </p>

              {isParent && (
                <form onSubmit={handleParentReflectionSubmit} className="pt-2 flex gap-2 no-print">
                  <input
                    type="text"
                    value={parentReflectionInput}
                    onChange={(e) => setParentReflectionInput(e.target.value)}
                    placeholder="Tulis refleksi ayah/bunda untuk rapor..."
                    className="k-input bg-white text-xs py-2"
                  />
                  <button type="submit" className="btn-k btn-k-primary btn-k-sm flex-shrink-0">
                    <Send size={13} /> Kirim
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Catatan Pengesahan Kepala Sekolah */}
          {(savedReport?.principalNote || isPrincipal) && (
            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-2">
              <h4 className="font-black text-xs text-emerald-900 uppercase">
                🏫 Pengesahan & Catatan Kepala Sekolah
              </h4>
              {isPrincipal ? (
                <div className="space-y-2 no-print">
                  <input
                    type="text"
                    value={principalNote}
                    onChange={(e) => setPrincipalNote(e.target.value)}
                    placeholder="Tambahkan pesan apresiasi Kepala Sekolah pada rapor ini..."
                    className="k-input bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={handlePrincipalValidate}
                    className="btn-k btn-k-primary btn-k-sm"
                  >
                    <CheckCircle2 size={14} /> Sahkan Laporan e-Rapor Siswa ✅
                  </button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-emerald-900">
                  {savedReport?.principalNote}
                </p>
              )}
            </div>
          )}

          {/* Tombol Simpan Guru (Saat Edit Narasi) */}
          {editMode && isTeacher && (
            <div className="pt-2 flex justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setEditMode(false)}
                className="btn-k btn-k-ghost"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveReport}
                className="btn-k btn-k-primary"
              >
                <Save size={15} /> Simpan & Terbitkan Laporan ke Orang Tua
              </button>
            </div>
          )}

          {/* Kolom Tanda Tangan Resmi Cetak */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-center text-xs">
            <div>
              <div className="font-semibold text-slate-500">Orang Tua / Wali</div>
              <div className="h-14" />
              <div className="font-black text-slate-900 underline">
                {childParent?.name || childObj.motherName || 'Wali Murid'}
              </div>
            </div>
            <div>
              <div className="font-semibold text-slate-500">Guru Wali Kelas</div>
              <div className="h-14" />
              <div className="font-black text-slate-900 underline">
                {childTeacher?.name || `Wali Kelas ${childObj.className || ''}`}
              </div>
            </div>
            <div>
              <div className="font-semibold text-slate-500">Mengetahui, Kepala Sekolah</div>
              <div className="h-14 flex items-center justify-center">
                {savedReport?.validationStatus === 'validated' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-black">
                    TERVALIDASI DIGITAL
                  </span>
                )}
              </div>
              <div className="font-black text-slate-900 underline">
                {savedReport?.validatedBy || branchPrincipal?.name || 'Kepala Sekolah'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

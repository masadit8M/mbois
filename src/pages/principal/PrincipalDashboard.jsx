import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  CURRICULUM_SECTIONS,
  AGE_GROUPS,
  downloadCsvTemplate,
  parseCurriculumSpreadsheet,
} from '../../utils/curriculumFormat';
import { getDocType } from '../../utils/docTypes';
import BroadcastTab from '../admin/BroadcastTab';
import {
  Upload, Download, PlusCircle, Trash2, Sparkles, CheckCircle2,
  FileSpreadsheet, FileText, ThumbsUp, MessageSquare, Users, ArrowRight, Pencil, Megaphone
} from 'lucide-react';

export default function PrincipalDashboard() {
  const {
    currentBranch,
    classList,
    teachers,
    childrenList,
    protaItems, addProtaItem, deleteProtaItem, importProtaItems,
    cpElements, addTp, deleteTp, importCpAtpItems,
    kktpCriteria, updateKktpCriterion, importKktpItems,
    indicators, addIndicator, deleteIndicator, importIndicators,
    resetToNationalStandard,
    annualPrograms, addAnnualProgram, deleteAnnualProgram,
    rpmPlans, reviewRpmPlan,
    uploadPhoto, showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('prota'); // 'prota' | 'cp-atp' | 'kktp' | 'indikator' | 'supervisi'

  // ── Modal Upload Dokumen Resmi (PDF/Word/Excel) ──
  const [showDocModal, setShowDocModal] = useState(false);
  const [docTypeKey, setDocTypeKey] = useState('prota');
  const [docTitle, setDocTitle] = useState('');
  const [docYear, setDocYear] = useState('TA 2026/2027');
  const [docDesc, setDocDesc] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [docBusy, setDocBusy] = useState(false);

  // ── Modal Import Excel / CSV / Copy-Paste Spreadsheet ──
  const [showImportModal, setShowImportModal] = useState(false);
  const [importSection, setImportSection] = useState('indikator');
  const [pasteText, setPasteText] = useState('');
  const [previewRows, setPreviewRows] = useState([]);

  // ── Form 1: Prota ──
  const [protaForm, setProtaForm] = useState({
    semester: 1,
    month: '',
    weekRange: 'Minggu 1–4',
    theme: '',
    subThemes: '',
    notes: '',
  });

  // ── Form 2: CP-ATP ──
  const [tpForm, setTpForm] = useState({
    cpId: 'cp-nabp',
    code: '',
    text: '',
    ageGroup: 'Semua',
    semester: 1,
  });

  // ── Form 3: Edit KKTP ──
  const [editingKktpId, setEditingKktpId] = useState(null);
  const [kktpDraft, setKktpDraft] = useState({ label: '', description: '', reportPhrase: '' });

  // ── Form 4: Indikator ──
  const [indForm, setIndForm] = useState({
    cpId: 'cp-nabp',
    tpId: '',
    code: '',
    text: '',
    ageGroup: 'Semua',
    semester: 1,
  });
  const [indFilterCp, setIndFilterCp] = useState('Semua');
  const [indFilterAge, setIndFilterAge] = useState('Semua');
  const [indFilterSemester, setIndFilterSemester] = useState('Semua');

  // ── Catatan Supervisi RPM ──
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  const totalAtp = cpElements.reduce((sum, c) => sum + (c.tps?.length || 0), 0);
  const pendingRpms = rpmPlans.filter(r => r.status === 'submitted');

  const openDocUpload = (sectionKey) => {
    setDocTypeKey(sectionKey);
    const meta = getDocType(sectionKey);
    setDocTitle(`${meta.full} — ${currentBranch?.shortName || 'KB-TK'}`);
    setDocDesc(meta.hint);
    setDocFile(null);
    setShowDocModal(true);
  };

  const handleDocUploadSubmit = async (e) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    setDocBusy(true);
    let fileUrl = null;
    let fileName = null;
    if (docFile) {
      fileUrl = await uploadPhoto(docFile, docTypeKey);
      fileName = docFile.name;
    }
    addAnnualProgram({
      docType: docTypeKey,
      title: docTitle,
      academicYear: docYear,
      description: docDesc,
      fileUrl,
      fileName,
      targetTeacherIds: [],
    });
    setDocBusy(false);
    setShowDocModal(false);
  };

  const openSpreadsheetImport = (sectionKey) => {
    setImportSection(sectionKey);
    setPasteText('');
    setPreviewRows([]);
    setShowImportModal(true);
  };

  const handleSpreadsheetFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPasteText(text);
    const parsed = parseCurriculumSpreadsheet(importSection, text, cpElements);
    setPreviewRows(parsed);
  };

  const handlePasteChange = (val) => {
    setPasteText(val);
    setPreviewRows(parseCurriculumSpreadsheet(importSection, val, cpElements));
  };

  const commitSpreadsheetImport = () => {
    if (!previewRows.length) {
      showToast('Belum ada baris valid untuk diimpor. Cek format kolomnya.', 'error');
      return;
    }
    if (importSection === 'prota') importProtaItems(previewRows);
    else if (importSection === 'cp-atp') importCpAtpItems(previewRows);
    else if (importSection === 'kktp') importKktpItems(previewRows);
    else if (importSection === 'indikator') importIndicators(previewRows);
    setShowImportModal(false);
  };

  const handleAddProta = (e) => {
    e.preventDefault();
    const ok = addProtaItem(protaForm);
    if (ok) {
      setProtaForm({ semester: protaForm.semester, month: '', weekRange: 'Minggu 1–4', theme: '', subThemes: '', notes: '' });
    }
  };

  const handleAddTp = (e) => {
    e.preventDefault();
    if (!tpForm.text.trim()) return;
    addTp(tpForm.cpId, {
      text: tpForm.code.trim() ? `[${tpForm.code.trim()}] ${tpForm.text.trim()}` : tpForm.text.trim(),
      ageGroup: tpForm.ageGroup,
      semester: tpForm.semester,
    });
    setTpForm({ ...tpForm, code: '', text: '' });
  };

  const startEditKktp = (k) => {
    setEditingKktpId(k.id);
    setKktpDraft({
      label: k.label,
      description: k.description,
      reportPhrase: k.reportPhrase,
    });
  };

  const saveEditKktp = (id) => {
    updateKktpCriterion(id, {
      label: kktpDraft.label,
      fullLabel: `${kktpDraft.label} (${id === 'BB' ? 'BM' : id})`,
      description: kktpDraft.description,
      reportPhrase: kktpDraft.reportPhrase,
    });
    setEditingKktpId(null);
  };

  const handleAddIndicator = (e) => {
    e.preventDefault();
    const ok = addIndicator(indForm);
    if (ok) setIndForm({ ...indForm, code: '', text: '' });
  };

  const filteredIndicators = indicators.filter(ind =>
    (indFilterCp === 'Semua' || ind.cpId === indFilterCp) &&
    (indFilterAge === 'Semua' || ind.ageGroup === 'Semua' || ind.ageGroup === indFilterAge) &&
    (indFilterSemester === 'Semua' || String(ind.semester || 1) === String(indFilterSemester))
  );

  const docsOfSection = (key) => annualPrograms.filter(d => getDocType(d.docType).key === key);

  return (
    <div>
      {/* ── Header Kepala Sekolah ── */}
      <div className="page-header">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-pink-200">
              MBOIS • Pusat Kurikulum &amp; Supervisi Kepala Sekolah
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5 leading-tight">
              Master Acuan Kurikulum Merdeka PAUD
            </h1>
            <p className="text-xs text-pink-100 font-semibold mt-1">
              Upload 4 acuan inti (Prota, CP-ATP, KKTP, Indikator) ➔ Otomatis menjadi Kartu Blok siap centang &amp; drag-drop di Dashboard Guru.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Muat ulang Preset Standar Nasional Kurikulum Merdeka PAUD (Prota, CP-ATP, KKTP & 18 Indikator)?')) {
                resetToNationalStandard();
              }
            }}
            className="btn-k btn-k-white btn-k-sm shrink-0"
          >
            <Sparkles size={15} />
            Preset Standar Diknas
          </button>
        </div>

        {/* 4 Stat Ringkas Pipeline */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => setActiveTab('prota')}
            className={`text-left rounded-2xl p-3 transition-all cursor-pointer border ${
              activeTab === 'prota' ? 'bg-white text-purple-900 border-white shadow-lg' : 'bg-white/15 text-white border-white/25'
            }`}
          >
            <div className="text-[10px] font-black uppercase opacity-80">1. PROTA</div>
            <div className="text-xl font-black leading-tight mt-0.5">{protaItems.length} Tema</div>
            <div className="text-[10px] font-bold opacity-80">Program Tahunan</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cp-atp')}
            className={`text-left rounded-2xl p-3 transition-all cursor-pointer border ${
              activeTab === 'cp-atp' ? 'bg-white text-sky-900 border-white shadow-lg' : 'bg-white/15 text-white border-white/25'
            }`}
          >
            <div className="text-[10px] font-black uppercase opacity-80">2. CP-ATP</div>
            <div className="text-xl font-black leading-tight mt-0.5">{totalAtp} ATP</div>
            <div className="text-[10px] font-bold opacity-80">3 Elemen Fondasi</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('kktp')}
            className={`text-left rounded-2xl p-3 transition-all cursor-pointer border ${
              activeTab === 'kktp' ? 'bg-white text-amber-900 border-white shadow-lg' : 'bg-white/15 text-white border-white/25'
            }`}
          >
            <div className="text-[10px] font-black uppercase opacity-80">3. KKTP</div>
            <div className="text-xl font-black leading-tight mt-0.5">{kktpCriteria.length} Level</div>
            <div className="text-[10px] font-bold opacity-80">Rubrik Capaian</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('indikator')}
            className={`text-left rounded-2xl p-3 transition-all cursor-pointer border ${
              activeTab === 'indikator' ? 'bg-white text-emerald-900 border-white shadow-lg' : 'bg-white/15 text-white border-white/25'
            }`}
          >
            <div className="text-[10px] font-black uppercase opacity-80">4. INDIKATOR</div>
            <div className="text-xl font-black leading-tight mt-0.5">{indicators.length} Blok</div>
            <div className="text-[10px] font-bold opacity-80">Siap Drag &amp; Centang</div>
          </button>
        </div>
      </div>

      <div className="section-body">
        {/* Banner Notifikasi Supervisi RPM Guru */}
        <div className="k-card">
          <div className="p-4 flex items-center justify-between gap-3 flex-wrap bg-gradient-to-r from-purple-50 via-pink-50 to-sky-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                {rpmPlans.length}
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  Interaksi Guru: {pendingRpms.length > 0 ? `${pendingRpms.length} RPM Menunggu Persetujuan Anda` : 'Semua RPM Mingguan Guru Terpantau'}
                </h2>
                <p className="text-xs font-semibold text-slate-600">
                  Total {childrenList.length} siswa aktif di {classList.length} kelas • Periksa RPM guru atau buka rekap Laporan Rapor.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('supervisi')}
                className={`btn-k btn-k-sm ${activeTab === 'supervisi' ? 'btn-k-primary' : 'btn-k-ghost'}`}
              >
                <ThumbsUp size={14} />
                Review RPM ({rpmPlans.length})
              </button>
              <Link to="/reports" className="btn-k btn-k-primary btn-k-sm no-underline">
                <FileText size={14} />
                Laporan Rapor
              </Link>
            </div>
          </div>
        </div>

        {/* Navigation Pill Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CURRICULUM_SECTIONS.map(sec => (
            <button
              key={sec.key}
              type="button"
              onClick={() => setActiveTab(sec.key)}
              className={`px-4 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all cursor-pointer border-2 ${
                activeTab === sec.key
                  ? 'bg-purple-700 text-white border-purple-700 shadow-md'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-purple-300'
              }`}
            >
              {sec.emoji} {sec.step}. {sec.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveTab('supervisi')}
            className={`px-4 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all cursor-pointer border-2 ${
              activeTab === 'supervisi'
                ? 'bg-pink-600 text-white border-pink-600 shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:border-pink-300'
            }`}
          >
            👍 Validasi RPM Guru {pendingRpms.length > 0 ? `(${pendingRpms.length})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guru-broadcast')}
            className={`px-4 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all cursor-pointer border-2 ${
              activeTab === 'guru-broadcast'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
            }`}
          >
            👩‍🏫 Guru &amp; Broadcast ({teachers.length})
          </button>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            TAB 1: PROTA (PROGRAM TAHUNAN)
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'prota' && (
          <div className="space-y-4">
            {/* Bar Upload Cepat */}
            <div className="k-card">
              <div className="k-card-body">
                <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase text-purple-700 bg-purple-100 px-2.5 py-1 rounded-full">
                      1. UPLOAD &amp; KELOLA PROTA
                    </span>
                    <h2 className="text-base font-black text-slate-900 mt-2">
                      Program Tahunan (Tema &amp; Kalender Akademik)
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold">
                      Tema Prota yang Anda unggah otomatis muncul sebagai pilihan Tema &amp; Sub-tema saat Guru menyusun RPM.
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => downloadCsvTemplate('prota')}
                      className="btn-k btn-k-ghost btn-k-sm"
                      title="Unduh blanko Excel Prota untuk diisi sekolah"
                    >
                      <Download size={14} />
                      Unduh Template Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => openSpreadsheetImport('prota')}
                      className="btn-k btn-k-primary btn-k-sm"
                    >
                      <FileSpreadsheet size={15} />
                      Upload / Paste Excel Prota
                    </button>
                    <button
                      type="button"
                      onClick={() => openDocUpload('prota')}
                      className="btn-k btn-k-ghost btn-k-sm"
                    >
                      <Upload size={15} />
                      Lampirkan PDF/Word Resmi
                    </button>
                  </div>
                </div>

                {/* Lampiran Dokumen Resmi Prota */}
                {docsOfSection('prota').length > 0 && (
                  <div className="bg-purple-50/70 border border-purple-200 rounded-2xl p-3 mb-4 space-y-2">
                    <div className="text-[11px] font-black text-purple-800 uppercase">
                      📎 Arsip Dokumen Resmi Prota Terkirim ke Guru:
                    </div>
                    {docsOfSection('prota').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-purple-100">
                        <div className="min-w-0">
                          <div className="text-xs font-black text-slate-800 truncate">{doc.title}</div>
                          <div className="text-[11px] text-slate-500 font-semibold">
                            {doc.academicYear || 'TA Aktif'} {doc.fileName ? `• ${doc.fileName}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {doc.fileUrl && (
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-black text-purple-700 hover:underline"
                            >
                              Buka Berkas
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteAnnualProgram(doc.id)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer bg-transparent border-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Form Tambah Tema Prota */}
                <form onSubmit={handleAddProta} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div className="text-xs font-black text-slate-700">➕ Tambah Tema Prota Baru</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="k-label">Semester</label>
                      <select
                        value={protaForm.semester}
                        onChange={e => setProtaForm({ ...protaForm, semester: Number(e.target.value) })}
                        className="k-select"
                      >
                        <option value={1}>Semester 1 (Ganjil)</option>
                        <option value={2}>Semester 2 (Genap)</option>
                      </select>
                    </div>
                    <div>
                      <label className="k-label">Bulan Pelaksanaan</label>
                      <input
                        type="text"
                        value={protaForm.month}
                        onChange={e => setProtaForm({ ...protaForm, month: e.target.value })}
                        placeholder="Mis: September - Oktober"
                        className="k-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="k-label">Alokasi Minggu</label>
                      <input
                        type="text"
                        value={protaForm.weekRange}
                        onChange={e => setProtaForm({ ...protaForm, weekRange: e.target.value })}
                        placeholder="Mis: Minggu 7–12"
                        className="k-input"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="k-label">Tema Utama</label>
                      <input
                        type="text"
                        value={protaForm.theme}
                        onChange={e => setProtaForm({ ...protaForm, theme: e.target.value })}
                        placeholder="Contoh: Lingkungan & Tanaman Ciptaan Tuhan"
                        className="k-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="k-label">Sub-Tema (pisahkan koma)</label>
                      <input
                        type="text"
                        value={protaForm.subThemes}
                        onChange={e => setProtaForm({ ...protaForm, subThemes: e.target.value })}
                        placeholder="Contoh: Kebun Mini, Sayur Sehat, Merawat Bumi"
                        className="k-input"
                      />
                    </div>
                  </div>
                  <div className="flex items-end gap-3 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                      <label className="k-label">Arahan Kegiatan / Fokus</label>
                      <input
                        type="text"
                        value={protaForm.notes}
                        onChange={e => setProtaForm({ ...protaForm, notes: e.target.value })}
                        placeholder="Catatan singkat untuk guru..."
                        className="k-input"
                      />
                    </div>
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm">
                      <PlusCircle size={15} />
                      Simpan ke Prota
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Daftar Prota Semester 1 & 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map(sem => (
                <div key={sem} className="k-card">
                  <div className="k-card-body">
                    <h3 className="text-sm font-black text-purple-800 mb-3">
                      📅 Daftar Tema Semester {sem} ({protaItems.filter(p => Number(p.semester) === sem).length} Tema)
                    </h3>
                    <div className="space-y-3">
                      {protaItems.filter(p => Number(p.semester) === sem).map(item => (
                        <div key={item.id} className="rounded-2xl border border-slate-200 p-3.5 bg-slate-50/60">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                                {item.month} • {item.weekRange}
                              </span>
                              <h4 className="text-sm font-black text-slate-900 mt-1.5">{item.theme}</h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteProtaItem(item.id)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer bg-transparent border-0"
                              title="Hapus tema"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          {item.subThemes?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {item.subThemes.map((st, idx) => (
                                <span key={idx} className="text-[11px] font-bold bg-white border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                                  • {st}
                                </span>
                              ))}
                            </div>
                          )}
                          {item.notes && (
                            <p className="text-xs text-slate-500 font-semibold mt-2 mb-0">{item.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            TAB 2: CP-ATP (3 ELEMEN FASE FONDASI)
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'cp-atp' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase text-sky-700 bg-sky-100 px-2.5 py-1 rounded-full">
                      2. UPLOAD &amp; KELOLA CP-ATP
                    </span>
                    <h2 className="text-base font-black text-slate-900 mt-2">
                      Capaian Pembelajaran (CP) &amp; Alur Tujuan Pembelajaran (ATP)
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold">
                      Sesuai Kurikulum Merdeka PAUD Diknas (3 Elemen Fase Fondasi). Guru menggunakan ATP ini sebagai acuan RPM &amp; Laporan Rapor.
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => downloadCsvTemplate('cp-atp')}
                      className="btn-k btn-k-ghost btn-k-sm"
                      title="Unduh blanko Excel CP-ATP untuk diisi sekolah"
                    >
                      <Download size={14} />
                      Unduh Template Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => openSpreadsheetImport('cp-atp')}
                      className="btn-k btn-k-primary btn-k-sm"
                    >
                      <FileSpreadsheet size={15} />
                      Upload / Paste Excel ATP
                    </button>
                    <button
                      type="button"
                      onClick={() => openDocUpload('cp-atp')}
                      className="btn-k btn-k-ghost btn-k-sm"
                    >
                      <Upload size={15} />
                      Lampirkan PDF/Word
                    </button>
                  </div>
                </div>

                {docsOfSection('cp-atp').length > 0 && (
                  <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 mb-4 space-y-2">
                    <div className="text-[11px] font-black text-sky-800 uppercase">
                      📎 Dokumen Resmi CP-ATP Terkirim:
                    </div>
                    {docsOfSection('cp-atp').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-sky-100">
                        <span className="text-xs font-black text-slate-800 truncate">{doc.title}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {doc.fileUrl && (
                            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-xs font-black text-sky-700 hover:underline">
                              Buka Berkas
                            </a>
                          )}
                          <button type="button" onClick={() => deleteAnnualProgram(doc.id)} className="text-slate-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Form Tambah ATP */}
                <form onSubmit={handleAddTp} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div className="text-xs font-black text-slate-700">➕ Tambah Alur Tujuan Pembelajaran (ATP)</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="k-label">Elemen CP</label>
                      <select
                        value={tpForm.cpId}
                        onChange={e => setTpForm({ ...tpForm, cpId: e.target.value })}
                        className="k-select"
                      >
                        {cpElements.map(c => (
                          <option key={c.id} value={c.id}>{c.code} — {c.element}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="k-label">Kelompok Usia</label>
                      <select
                        value={tpForm.ageGroup}
                        onChange={e => setTpForm({ ...tpForm, ageGroup: e.target.value })}
                        className="k-select"
                      >
                        <option value="Semua">Semua Jenjang (KB &amp; TK)</option>
                        {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="k-label">Semester</label>
                      <select
                        value={tpForm.semester}
                        onChange={e => setTpForm({ ...tpForm, semester: Number(e.target.value) })}
                        className="k-select"
                      >
                        <option value={1}>Semester 1</option>
                        <option value={2}>Semester 2</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 flex-wrap items-end">
                    <div className="w-32">
                      <label className="k-label">Kode (Opsional)</label>
                      <input
                        type="text"
                        value={tpForm.code}
                        onChange={e => setTpForm({ ...tpForm, code: e.target.value })}
                        placeholder="ATP.1.4"
                        className="k-input"
                      />
                    </div>
                    <div className="flex-1 min-w-[220px]">
                      <label className="k-label">Rumusan Tujuan Pembelajaran (ATP)</label>
                      <input
                        type="text"
                        value={tpForm.text}
                        onChange={e => setTpForm({ ...tpForm, text: e.target.value })}
                        placeholder="Contoh: Menjaga kebersihan lingkungan kelas bersama teman..."
                        className="k-input"
                        required
                      />
                    </div>
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm">
                      <PlusCircle size={15} />
                      Tambah ATP
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* 3 Kartu Elemen CP & Daftar ATP */}
            <div className="space-y-3">
              {cpElements.map(cp => (
                <div key={cp.id} className="k-card" style={{ borderLeft: `6px solid ${cp.color}` }}>
                  <div className="k-card-body">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        style={{ background: `${cp.color}18`, color: cp.color }}
                        className="text-[11px] font-black px-3 py-0.5 rounded-full uppercase"
                      >
                        Elemen {cp.code}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {(cp.tps || []).length} Tujuan Pembelajaran
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900">{cp.element}</h3>
                    <p className="text-xs text-slate-600 font-semibold mt-1 mb-3 leading-relaxed">
                      {cp.cp}
                    </p>
                    <div className="space-y-2">
                      {(cp.tps || []).map(tp => (
                        <div key={tp.id} className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                          <div className="min-w-0">
                            <span className="text-[10px] font-black text-slate-500 uppercase mr-2">
                              [{tp.ageGroup || 'Semua'} • Sem {tp.semester || 1}]
                            </span>
                            <span className="text-xs font-bold text-slate-800">{tp.text}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteTp(cp.id, tp.id)}
                            className="text-slate-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            TAB 3: KKTP (KRITERIA KETERCAPAIAN TUJUAN PEMBELAJARAN)
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'kktp' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                      3. UPLOAD &amp; ATUR KKTP
                    </span>
                    <h2 className="text-base font-black text-slate-900 mt-2">
                      Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold">
                      Tombol skala 1-Tap yang dipakai Guru saat menilai siswa, sekaligus kalimat penghubung otomatis untuk menyusun narasi Laporan Rapor.
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => downloadCsvTemplate('kktp')}
                      className="btn-k btn-k-ghost btn-k-sm"
                      title="Unduh blanko Excel KKTP untuk diisi sekolah"
                    >
                      <Download size={14} />
                      Unduh Template Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => openSpreadsheetImport('kktp')}
                      className="btn-k btn-k-primary btn-k-sm"
                    >
                      <FileSpreadsheet size={15} />
                      Upload / Paste Excel KKTP
                    </button>
                    <button
                      type="button"
                      onClick={() => openDocUpload('kktp')}
                      className="btn-k btn-k-ghost btn-k-sm"
                    >
                      <Upload size={15} />
                      Lampirkan PDF/Word
                    </button>
                  </div>
                </div>

                {docsOfSection('kktp').length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-4 space-y-2">
                    <div className="text-[11px] font-black text-amber-800 uppercase">📎 Dokumen Resmi KKTP Terkirim:</div>
                    {docsOfSection('kktp').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-amber-100">
                        <span className="text-xs font-black text-slate-800 truncate">{doc.title}</span>
                        <div className="flex items-center gap-2">
                          {doc.fileUrl && (
                            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-xs font-black text-amber-700 hover:underline">
                              Buka Berkas
                            </a>
                          )}
                          <button type="button" onClick={() => deleteAnnualProgram(doc.id)} className="text-slate-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {kktpCriteria.map(k => (
                    <div
                      key={k.id}
                      style={{ borderColor: k.color, background: `${k.bg}55` }}
                      className="rounded-2xl border-2 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ background: k.bg, color: k.color }}
                          className="text-xs font-black px-3 py-1 rounded-full"
                        >
                          {'⭐'.repeat(k.stars || 1)} {k.code || k.id} — {k.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditKktp(k)}
                          className="text-xs font-black text-slate-600 hover:text-purple-700 inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-slate-200 cursor-pointer"
                        >
                          <Pencil size={12} /> Ubah
                        </button>
                      </div>

                      {editingKktpId === k.id ? (
                        <div className="bg-white rounded-xl p-3 space-y-2.5 border border-slate-200 mt-2">
                          <div>
                            <label className="k-label">Nama Kriteria</label>
                            <input
                              type="text"
                              value={kktpDraft.label}
                              onChange={e => setKktpDraft({ ...kktpDraft, label: e.target.value })}
                              className="k-input"
                            />
                          </div>
                          <div>
                            <label className="k-label">Panduan Pengamatan Guru</label>
                            <textarea
                              rows={2}
                              value={kktpDraft.description}
                              onChange={e => setKktpDraft({ ...kktpDraft, description: e.target.value })}
                              className="k-input"
                            />
                          </div>
                          <div>
                            <label className="k-label">Frasa Otomatis di Narasi Rapor</label>
                            <input
                              type="text"
                              value={kktpDraft.reportPhrase}
                              onChange={e => setKktpDraft({ ...kktpDraft, reportPhrase: e.target.value })}
                              className="k-input"
                            />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button type="button" onClick={() => setEditingKktpId(null)} className="btn-k btn-k-ghost btn-k-sm">
                              Batal
                            </button>
                            <button type="button" onClick={() => saveEditKktp(k.id)} className="btn-k btn-k-primary btn-k-sm">
                              Simpan KKTP
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs font-bold text-slate-700 m-0 leading-relaxed">
                            {k.description}
                          </p>
                          <div className="text-[11px] font-semibold text-slate-500 bg-white/80 rounded-xl px-3 py-2 border border-slate-200/80">
                            <span className="font-black text-slate-700">Template Narasi Rapor: </span>
                            <em>&ldquo;Ananda {k.reportPhrase} ...&rdquo;</em>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            TAB 4: INDIKATOR (KARTU BLOK DRAG & DROP GURU)
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'indikator' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                      4. UPLOAD &amp; BANK INDIKATOR
                    </span>
                    <h2 className="text-base font-black text-slate-900 mt-2">
                      Bank Kartu Blok Indikator (Siap Centang &amp; Drag-Drop Guru)
                    </h2>
                    <p className="text-xs text-slate-500 font-semibold">
                      Setiap butir indikator di bawah ini langsung muncul sebagai <strong>Kartu Blok Berwarna</strong> di halaman RPM &amp; Asesmen Guru!
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => downloadCsvTemplate('indikator')}
                      className="btn-k btn-k-ghost btn-k-sm"
                      title="Unduh blanko Excel Kartu Indikator untuk diisi sekolah"
                    >
                      <Download size={14} />
                      Unduh Template Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => openSpreadsheetImport('indikator')}
                      className="btn-k btn-k-primary btn-k-sm"
                    >
                      <FileSpreadsheet size={15} />
                      Upload / Paste Excel Indikator
                    </button>
                    <button
                      type="button"
                      onClick={() => openDocUpload('indikator')}
                      className="btn-k btn-k-ghost btn-k-sm"
                    >
                      <Upload size={15} />
                      Lampirkan PDF/Word
                    </button>
                  </div>
                </div>

                {docsOfSection('indikator').length > 0 && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 mb-4 space-y-2">
                    <div className="text-[11px] font-black text-emerald-800 uppercase">📎 Dokumen Resmi Indikator Terkirim:</div>
                    {docsOfSection('indikator').map(doc => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2 border border-emerald-100">
                        <span className="text-xs font-black text-slate-800 truncate">{doc.title}</span>
                        <div className="flex items-center gap-2">
                          {doc.fileUrl && (
                            <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-xs font-black text-emerald-700 hover:underline">
                              Buka Berkas
                            </a>
                          )}
                          <button type="button" onClick={() => deleteAnnualProgram(doc.id)} className="text-slate-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Form Tambah Kartu Indikator */}
                <form onSubmit={handleAddIndicator} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3 mb-4">
                  <div className="text-xs font-black text-slate-700">➕ Tambah Kartu Blok Indikator Baru</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="k-label">Elemen CP</label>
                      <select
                        value={indForm.cpId}
                        onChange={e => setIndForm({ ...indForm, cpId: e.target.value })}
                        className="k-select"
                      >
                        {cpElements.map(c => (
                          <option key={c.id} value={c.id}>{c.code} — {c.shortName || c.element}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="k-label">Jenjang Usia</label>
                      <select
                        value={indForm.ageGroup}
                        onChange={e => setIndForm({ ...indForm, ageGroup: e.target.value })}
                        className="k-select"
                      >
                        <option value="Semua">Semua Jenjang (KB &amp; TK)</option>
                        {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="k-label">Kode Kartu (Opsional)</label>
                      <input
                        type="text"
                        value={indForm.code}
                        onChange={e => setIndForm({ ...indForm, code: e.target.value })}
                        placeholder="Mis: NABP-07"
                        className="k-input"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 flex-wrap items-end">
                    <div className="flex-1 min-w-[240px]">
                      <label className="k-label">Butir Perilaku / Indikator Teramati</label>
                      <input
                        type="text"
                        value={indForm.text}
                        onChange={e => setIndForm({ ...indForm, text: e.target.value })}
                        placeholder="Contoh: Anak mampu membuang sampah pada tempatnya tanpa diingatkan"
                        className="k-input"
                        required
                      />
                    </div>
                    <button type="submit" className="btn-k btn-k-primary btn-k-sm">
                      <PlusCircle size={15} />
                      Tambah Indikator
                    </button>
                  </div>
                </form>

                {/* Filter Daftar Kartu Indikator */}
                <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                  <div className="flex gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIndFilterCp('Semua')}
                      className={`px-3 py-1 rounded-full text-xs font-black border cursor-pointer ${
                        indFilterCp === 'Semua' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      Semua Elemen ({indicators.length})
                    </button>
                    {cpElements.map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setIndFilterCp(c.id)}
                        style={indFilterCp === c.id ? { background: c.color, borderColor: c.color, color: '#fff' } : {}}
                        className={`px-3 py-1 rounded-full text-xs font-black border cursor-pointer ${
                          indFilterCp === c.id ? '' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {c.code}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={indFilterAge}
                      onChange={e => setIndFilterAge(e.target.value)}
                      className="k-select"
                      style={{ width: 'auto', padding: '6px 34px 6px 12px', fontSize: '.76rem' }}
                    >
                      <option value="Semua">Semua Jenjang</option>
                      {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <select
                      value={indFilterSemester}
                      onChange={e => setIndFilterSemester(e.target.value)}
                      className="k-select"
                      style={{ width: 'auto', padding: '6px 34px 6px 12px', fontSize: '.76rem' }}
                    >
                      <option value="Semua">Semua Semester</option>
                      <option value="1">Semester 1 (Ganjil)</option>
                      <option value="2">Semester 2 (Genap)</option>
                    </select>
                  </div>
                </div>

                {/* Grid Kartu Blok Indikator */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {filteredIndicators.map(ind => {
                    const cp = cpElements.find(c => c.id === ind.cpId) || cpElements[0];
                    return (
                      <div
                        key={ind.id}
                        style={{ borderLeft: `5px solid ${cp?.color || '#7B2FBE'}` }}
                        className="bg-white rounded-2xl border border-slate-200 p-3 flex items-start justify-between gap-2 shadow-sm"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <span
                              style={{ background: `${cp?.color || '#7B2FBE'}18`, color: cp?.color || '#7B2FBE' }}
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
                              🎯 TP: {ind.tpText}
                            </div>
                          )}
                          <p className="text-xs font-bold text-slate-800 m-0 leading-snug">{ind.text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteIndicator(ind.id)}
                          className="text-slate-400 hover:text-rose-600 bg-transparent border-0 cursor-pointer shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            TAB 5: SUPERVISI & VALIDASI RPM MINGGUAN GURU
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'supervisi' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body">
                <span className="text-[11px] font-black uppercase text-pink-700 bg-pink-100 px-2.5 py-1 rounded-full">
                  INTERAKSI KEPSEK ↔ GURU
                </span>
                <h2 className="text-base font-black text-slate-900 mt-2">
                  Review &amp; Persetujuan RPM (Rencana Pembelajaran Mingguan) Guru
                </h2>
                <p className="text-xs text-slate-500 font-semibold">
                  Periksa RPM yang dirakit guru menggunakan indikator Anda. Berikan jempol persetujuan atau catatan masukan.
                </p>

                <div className="space-y-4 mt-4">
                  {rpmPlans.length === 0 ? (
                    <div className="text-center py-8 text-xs font-bold text-slate-400">
                      Belum ada RPM yang dikirim oleh guru.
                    </div>
                  ) : (
                    rpmPlans.map(rpm => {
                      const cls = classList.find(c => c.id === rpm.classId);
                      const statusBadge =
                        rpm.status === 'approved'
                          ? { text: 'Disetujui 👍', bg: '#D1FAE5', color: '#065F46' }
                          : rpm.status === 'revision'
                            ? { text: 'Perlu Revisi', bg: '#FEF3C7', color: '#92400E' }
                            : rpm.status === 'submitted'
                              ? { text: 'Menunggu Validasi', bg: '#FCE7F3', color: '#9D174D' }
                              : { text: 'Draft Guru', bg: '#F1F5F9', color: '#475569' };

                      const rpmIndicators = (rpm.indicatorIds || [])
                        .map(id => indicators.find(i => i.id === id))
                        .filter(Boolean);

                      const draftNote = feedbackDrafts[rpm.id] ?? rpm.principalFeedback ?? '';

                      return (
                        <div key={rpm.id} className="rounded-2xl border-2 border-slate-200 p-4 bg-slate-50/60 space-y-3">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-black text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                                  {cls?.name || 'Kelas'} • Minggu ke-{rpm.weekNumber}
                                </span>
                                <span
                                  style={{ background: statusBadge.bg, color: statusBadge.color }}
                                  className="text-xs font-black px-2.5 py-0.5 rounded-full"
                                >
                                  {statusBadge.text}
                                </span>
                              </div>
                              <h3 className="text-base font-black text-slate-900 mt-1.5">
                                {rpm.theme} {rpm.subTheme ? `— ${rpm.subTheme}` : ''}
                              </h3>
                              <p className="text-xs font-bold text-slate-500 m-0">
                                Oleh: {rpm.teacherName || 'Guru Kelas'} • Mulai {rpm.weekStart}
                              </p>
                            </div>
                          </div>

                          {/* Indikator yang dicentang / di-drag Guru */}
                          <div>
                            <div className="text-[11px] font-black text-slate-500 uppercase mb-1.5">
                              🎯 Indikator Kurikulum Terpilih ({rpmIndicators.length}):
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {rpmIndicators.map(ind => {
                                const cp = cpElements.find(c => c.id === ind.cpId);
                                return (
                                  <span
                                    key={ind.id}
                                    style={{ background: `${cp?.color || '#7B2FBE'}15`, color: cp?.color || '#7B2FBE', borderColor: `${cp?.color || '#7B2FBE'}40` }}
                                    className="text-[11px] font-bold px-2.5 py-1 rounded-xl border"
                                  >
                                    {ind.code}: {ind.text}
                                  </span>
                                );
                              })}
                            </div>
                          </div>

                          {/* Ragam Main & Loose Parts */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
                            <div>
                              <span className="text-[10px] font-black uppercase text-slate-400 block">🎨 Ragam Main / Kegiatan Inti</span>
                              <p className="text-xs font-semibold text-slate-700 m-0 mt-0.5">{rpm.activities || '-'}</p>
                            </div>
                            <div>
                              <span className="text-[10px] font-black uppercase text-slate-400 block">🪵 Alat &amp; Bahan (Loose Parts)</span>
                              <p className="text-xs font-semibold text-slate-700 m-0 mt-0.5">{rpm.looseParts || '-'}</p>
                            </div>
                          </div>

                          {/* Input Feedback Kepala Sekolah */}
                          <div className="bg-white p-3 rounded-xl border border-purple-200 space-y-2">
                            <label className="k-label flex items-center gap-1">
                              <MessageSquare size={12} /> Catatan / Masukan Kepala Sekolah ke Guru
                            </label>
                            <input
                              type="text"
                              value={draftNote}
                              onChange={e => setFeedbackDrafts({ ...feedbackDrafts, [rpm.id]: e.target.value })}
                              placeholder="Contoh: Bagus bu, tambahkan variasi bahan alam daun kering di hari Kamis ya..."
                              className="k-input"
                            />
                            <div className="flex gap-2 justify-end flex-wrap">
                              <button
                                type="button"
                                onClick={() => reviewRpmPlan(rpm.id, { status: 'revision', feedback: draftNote })}
                                className="btn-k btn-k-ghost btn-k-sm"
                              >
                                Minta Penyesuaian
                              </button>
                              <button
                                type="button"
                                onClick={() => reviewRpmPlan(rpm.id, {
                                  status: 'approved',
                                  feedback: draftNote || 'Disetujui 👍 Rencana pembelajaran mingguan sudah selaras dengan Prota & Indikator sekolah.',
                                })}
                                className="btn-k btn-k-primary btn-k-sm"
                              >
                                <CheckCircle2 size={15} />
                                Setujui RPM 👍
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {/* ════════════════════════════════════════════════════════════════
            TAB 6: DAFTAR GURU CABANG & BROADCAST PENGUMUMAN
           ════════════════════════════════════════════════════════════════ */}
        {activeTab === 'guru-broadcast' && (
          <div className="space-y-4">
            <div className="k-card">
              <div className="k-card-body space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Users size={18} className="text-emerald-600" /> Tim Guru &amp; Wali Kelas — {currentBranch?.name} ({teachers.length})
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {teachers.map(t => {
                    const studentCount = childrenList.filter(c => c.classId === t.homeroomClassId).length;
                    const rpmCount = rpmPlans.filter(r => r.teacherId === t.id || r.classId === t.homeroomClassId).length;
                    return (
                      <div key={t.id} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                        <img src={t.photo} alt={t.name} className="w-12 h-12 rounded-2xl object-cover flex-shrink-0 border border-slate-200" />
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-sm text-slate-900 truncate">{t.name}</div>
                          <div className="text-xs font-bold text-purple-700">{t.roleTitle} • {t.class}</div>
                          <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                            {studentCount} siswa • {rpmCount} RPM • {t.phone}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <BroadcastTab />
          </div>
        )}
      </div>

      {/* ═══ MODAL IMPORT EXCEL / CSV / PASTE SPREADSHEET ═══ */}
      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-black text-slate-900 m-0">
              📊 Import Cerdas {getDocType(importSection).label} (Excel / CSV)
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-1 mb-4">
              Unduh template Excel (.csv), isi barisnya, lalu unggah kembali <strong>ATAU copy-paste langsung</strong> sel dari Microsoft Excel / Google Sheets di bawah. Otomatis berubah jadi Kartu Blok Guru!
            </p>

            <div className="flex gap-2 flex-wrap mb-4">
              <button
                type="button"
                onClick={() => downloadCsvTemplate(importSection)}
                className="btn-k btn-k-ghost btn-k-sm"
              >
                <Download size={15} />
                1. Unduh Template Excel (.csv)
              </button>
              <label className="btn-k btn-k-primary btn-k-sm cursor-pointer">
                <Upload size={15} />
                2. Pilih File .CSV / .TSV
                <input
                  type="file"
                  accept=".csv,.tsv,.txt"
                  onChange={handleSpreadsheetFile}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            <div className="mb-3">
              <label className="k-label">Atau Copy-Paste Langsung Tabel dari Excel di Sini:</label>
              <textarea
                rows={5}
                value={pasteText}
                onChange={e => handlePasteChange(e.target.value)}
                placeholder="Paste baris dari Excel di sini..."
                className="k-input font-mono text-xs"
              />
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 mb-4">
              <div className="text-xs font-black text-emerald-800">
                ✅ Terdeteksi {previewRows.length} item siap dikonversi menjadi Kartu Blok Interaktif
              </div>
              {previewRows.slice(0, 3).map((r, i) => (
                <div key={i} className="text-[11px] font-semibold text-emerald-700 mt-1 truncate">
                  • {r.theme || r.text || r.label}
                </div>
              ))}
            </div>

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowImportModal(false)} className="btn-k btn-k-ghost btn-k-sm">
                Batal
              </button>
              <button type="button" onClick={commitSpreadsheetImport} className="btn-k btn-k-primary btn-k-sm">
                Konversi &amp; Kirim ke Dashboard Guru
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL UPLOAD BERKAS DOKUMEN RESMI (PDF/WORD/EXCEL) ═══ */}
      {showDocModal && (
        <div className="modal-overlay" onClick={() => setShowDocModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-black text-slate-900 m-0">
              📤 Upload Berkas Resmi {getDocType(docTypeKey).label}
            </h3>
            <p className="text-xs text-slate-500 font-semibold mt-1 mb-4">
              Unggah dokumen pengesahan PDF/Word/Excel sebagai arsip resmi sekolah yang dapat dilihat dan diunduh oleh seluruh Guru.
            </p>
            <form onSubmit={handleDocUploadSubmit} className="space-y-3">
              <div>
                <label className="k-label">Judul Dokumen</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={e => setDocTitle(e.target.value)}
                  className="k-input"
                  required
                />
              </div>
              <div>
                <label className="k-label">Tahun Ajaran</label>
                <input
                  type="text"
                  value={docYear}
                  onChange={e => setDocYear(e.target.value)}
                  className="k-input"
                />
              </div>
              <div>
                <label className="k-label">Catatan / Keterangan untuk Guru</label>
                <textarea
                  rows={2}
                  value={docDesc}
                  onChange={e => setDocDesc(e.target.value)}
                  className="k-input"
                />
              </div>
              <div>
                <label className="k-label">Pilih Berkas (PDF / DOCX / XLSX / Gambar)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,image/*"
                  onChange={e => setDocFile(e.target.files?.[0] || null)}
                  className="k-input"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowDocModal(false)} className="btn-k btn-k-ghost btn-k-sm">
                  Batal
                </button>
                <button type="submit" disabled={docBusy} className="btn-k btn-k-primary btn-k-sm">
                  {docBusy ? 'Mengunggah…' : 'Bagikan ke Guru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
